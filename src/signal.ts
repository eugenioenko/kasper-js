import { onAbort } from "./abort";
import * as KErrorCode from "./types/codes";
import { KasperError } from "./types/error";
import { observeResult, handleError } from "./error-handler";

type Listener = () => void;
// The same callable owns its read cursor, dependencies and queue entry.
type Subscriber = Listener & {
  derived?: ComputedSignal<any>;
  // Undefined means idle. Null queues a run with no incoming write.
  cause?: Write | null;
  cursor?: number;
  deps?: Signal<any>[];
  stopped?: boolean;
  running?: boolean;
};

export function isQueued(run?: Subscriber) {
  return run?.cause !== undefined;
}

// The first tracked read always installs a private list. Bindings that
// read only plain values never need to allocate a dependency array.
const emptyDependencies: Signal<any>[] = [];
let activeEffect: Subscriber | undefined;

// A structural render may be canceled. Leave the current binding's
// subscriptions intact until it is actually refreshed or disposed.
export function retainDependencies() {
  if (activeEffect) activeEffect.cursor = activeEffect.deps.length;
}

function trim(observer: Subscriber, length: number) {
  while (observer.deps.length > length) observer.deps.pop()!.unsubscribe(observer);
}

export function untracked<T>(fn: () => T): T {
  const parent = activeEffect;
  activeEffect = undefined;
  try { return fn(); } finally { activeEffect = parent; }
}

let batchDepth = 0;
let flushing = false;
const computedQueue: ComputedSignal<any>[] = [];
let generation = 1;
let markIndex = 0;
// Nonzero while refreshing derived callbacks. Nested reads pull immediately.
let nesting = 0;
let limit: Error | undefined;
let settlement = 0;
// Direct reads can throw immediately. Surface the first queued failure after
// all other subscribers have had a chance to run.
let failure: { error: unknown } | undefined;
const effects: Subscriber[] = [];
const notifications: Listener[] = [];
// Pure computed propagation passes the incoming link through unchanged.
// Count each destination once per run, keeping individual notifications distinct.
type Write = { target: Signal<any>; parent: Write | null; replays?: number };
let cause: Write | null = null;
let destinations: (Write & { others?: Set<Signal<any>> }) | undefined;
type Ancestry = WeakSet<Write>;
let runs: Map<Signal<any>, number | Ancestry> | undefined;
let watcher: Watcher<any> | undefined;
let blocked: Map<Watcher<any>, Write> | undefined;

function firstWrite(target: Signal<any>, link: Write | null, history?: Ancestry) {
  // A miss rules out every ancestor visited. Cache just the midpoint so
  // sibling relays share progress without retaining the entire path.
  let first: Write | undefined;
  let middle = link, step = false;
  for (; link && !history?.has(link); link = link.parent) {
    if (link.target === target) first = link;
    if (step) middle = middle.parent;
    step = !step;
  }
  if (!first) history?.add(middle);
  return first;
}

function traceWrite(target: Signal<any>) {
  if (!flushing && !nesting) return null;
  const link: Write = { target: target, parent: cause };
  if (!cause || destinations?.target === target || destinations?.others?.has(target)) return link;
  runs ??= new Map();
  const history = runs.get(target) ?? 0;
  // Only check ancestry once a signal is written frequently in this flush.
  if (typeof history === "number") {
    runs.set(target, history < 99 ? history + 1 : new WeakSet());
  } else {
    const first = firstWrite(target, cause, history);
    if (first && (first.replays = (first.replays ?? 0) + 1) >= 100) {
      if (watcher) (blocked ??= new Map()).set(watcher, first);
      throw Error("Recursive signal update limit exceeded");
    }
  }
  if (!destinations) destinations = link;
  else (destinations.others ??= new Set()).add(target);
  return link;
}

// Both an effect and the observer behind a computed own their queued write.
// Clear it before dispatch so a subsequent change can enqueue another run.
function dispatch(run: Subscriber) {
  watcher = destinations = undefined;
  cause = run.cause!;
  run.cause = undefined;
  try { run(); } catch (error) {
    failure ??= { error: error };
  }
}

// Pop a single entry so repeated updates can reuse the array storage.
// Larger batches release all entries together.
function clearQueue(queue: Listener[]) {
  if (queue.length === 1) queue.pop();
  else if (queue.length) queue.length = 0;
}

function flush() {
  if (batchDepth || flushing) return;
  flushing = true;
  const parent = activeEffect;
  activeEffect = undefined;
  let effectIndex = 0, index = 0;
  try {
    while (true) {
      if (computedQueue.length) ComputedSignal.settle();
      if (effectIndex < effects.length) {
        dispatch(effects[effectIndex++]);
      } else if (index < notifications.length) {
        try { notifications[index++](); } catch (error) { watcherError(error); }
      } else break;
    }
  } finally {
    cause = null;
    watcher = destinations = runs = blocked = undefined;
    clearQueue(effects);
    clearQueue(notifications);
    activeEffect = parent;
    flushing = false;
  }
  if (failure) {
    const { error } = failure;
    failure = undefined;
    throw error;
  }
}

function watcherError(error: unknown) {
  handleError(error, "watcher");
}

type Watcher<T> = (newValue: T, oldValue: T) => void;

export interface SignalOptions {
  signal?: AbortSignal;
}

function enqueue(sub: Subscriber, index: number, markOnly: boolean, source: Write | null) {
  // During evaluation only the already-read prefix is live. This also
  // applies when a nested observer is running on behalf of its parent.
  if (index >= sub.cursor) return;
  const item = sub.derived;
  if (markOnly) {
    if (!item || item.marked === generation) return;
  } else {
    if (isQueued(sub)) return;
    sub.cause = source;
  }
  if (item) {
    item.marked = generation;
    computedQueue.push(item);
  } else effects.push(sub);
}

export class Signal<T> {
  protected _value: T;
  private subscribers: Subscriber | Map<Subscriber, number> | undefined = undefined;
  private watchers?: Set<Watcher<T>>;

  constructor(initialValue: T) {
    this._value = initialValue;
  }

  private index(observer: Subscriber) {
    const subs = this.subscribers;
    return typeof subs === "function" ? (subs === observer ? 0 : undefined) : subs?.get(observer);
  }

  protected track() {
    const observer = activeEffect;
    if (!observer || observer.stopped) return;
    // Most runs read the same signals in order. Keep that prefix subscribed
    // and only replace the tail when a branch changes.
    if (observer.deps[observer.cursor] !== this) {
      const index = this.index(observer);
      if (index !== undefined && index < observer.cursor) return;
      // A single dependency is common. Start with one slot and reuse the
      // same array when later runs change the first dependency.
      if (!observer.deps.length) observer.deps = [this];
      else {
        trim(observer, observer.cursor);
        observer.deps.push(this);
      }
      // A lone subscriber reading its first dependency needs no index map.
      const subs = this.subscribers;
      if (!subs && !observer.cursor) this.subscribers = observer;
      else {
        const map = subs instanceof Map ? subs : new Map<Subscriber, number>();
        if (typeof subs === "function") map.set(subs, 0);
        this.subscribers = map.set(observer, observer.cursor);
      }
    }
    observer.cursor++;
  }

  get value(): T {
    this.track();
    return this._value;
  }

  protected notify(markOnly = false, source = cause) {
    const subs = this.subscribers;
    if (!subs) return;
    if (typeof subs === "function") enqueue(subs, 0, markOnly, source);
    else for (const [sub, index] of subs) enqueue(sub, index, markOnly, source);
  }

  set value(newValue: T) {
    if (this._value !== newValue) {
      if (!this.subscribers && !this.watchers) {
        this._value = newValue;
        return;
      }
      let source = cause;
      if (this.writable) {
        if (activeEffect?.derived && (this.index(activeEffect) ?? Infinity) < activeEffect.cursor) {
          throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
        }
        source = traceWrite(this);
        if (!source && this.watchers) source = { target: this, parent: null };
      }
      const oldValue = this._value;
      this._value = newValue;
      this.notify(false, source);
      if (this.watchers) for (const fn of this.watchers) {
        notifications.push(() => {
          const loop = blocked?.get(fn);
          if (loop && firstWrite(loop.target, source) === loop) return;
          watcher = fn;
          destinations = undefined;
          cause = source;
          fn(newValue, oldValue);
        });
      }
      flush();
    }
  }

  onChange(fn: Watcher<T>, options?: SignalOptions): () => void {
    let abort = options?.signal;
    // Retaining a stopped handle must not pin the signal or callback.
    // eslint-disable-next-line @typescript-eslint/no-this-alias -- clear the reference on stop
    let source: this | undefined = this;
    const watch: Watcher<T> = (value, old) => {
      // A queued watcher can outlive stop() or run before its abort listener.
      if (source && !abort?.aborted) observeResult(fn(value, old), undefined, watcherError);
    };
    (this.watchers ??= new Set()).add(watch);
    const stop = () => {
      if (!source) return;
      source.watchers!.delete(watch);
      if (!source.watchers!.size) source.watchers = undefined;
      abort?.removeEventListener("abort", stop);
      source = fn = abort = undefined;
    };
    onAbort(abort, stop);
    return stop;
  }

  unsubscribe(fn: Listener) {
    const subs = this.subscribers;
    if (typeof subs === "function" ? subs === fn : subs?.delete(fn) && !subs.size) this.subscribers = undefined;
  }

  get writable(): boolean { return true; }
  toString() { return String(this.value); }
  peek() { return this._value; }
}

class ComputedSignal<T> extends Signal<T> {
  get writable(): boolean { return false; }
  run: Subscriber;
  marked = 0;
  private pass?: number;
  private failure?: { error: unknown; pass: number };

  constructor(fn: () => T, options?: SignalOptions) {
    super(undefined as T);
    observe(fn, options?.signal, this);
  }

  compute(fn: () => T) {
    try {
      const next = fn();
      if (limit) throw limit;
      // A caught recursive read can feed a loop of fallback values.
      // Check the live graph only when a node would publish twice.
      if (this.pass === settlement) this.inputs(true);
      this.pass = settlement;
      // A failed read can recover to its previous value. Retry dependents
      // without fabricating a value change for watchers.
      if (this.failure && next === this._value) this.notify();
      this.failure = undefined;
      super.value = next;
    } catch (error) {
      // Refresh error consumers once per pass, even on consecutive failures.
      if (!limit && this.failure?.pass !== settlement) this.notify();
      this.failure = { error: limit ?? error, pass: limit ? -1 : settlement };
      throw this.failure.error;
    }
  }

  // Pull only marked inputs during a batch. For a cycle check, follow
  // all current reads and ignore the untrimmed tail of older dependencies.
  private inputs(checkCycle?: boolean) {
    const seen = new Set<ComputedSignal<any>>([this]);
    for (const { run } of seen) {
      for (let i = 0; i < run.cursor; i++) {
        const input = run.deps[i];
        if (checkCycle && input === this) throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
        if (input instanceof ComputedSignal && (checkCycle || input.marked === generation)) seen.add(input);
      }
    }
    return seen;
  }

  // Drain only derived values. A read inside a batch must not release pending
  // effects or watchers. Iteration includes new work appended by earlier items.
  static settle(target?: ComputedSignal<any>) {
    while (markIndex < computedQueue.length) computedQueue[markIndex++].notify(true);
    // An explicit read inside a batch should not expose intermediate values
    // from unrelated branches. Walk only the requested inputs, without recursion.
    if (target && target.marked !== generation) return;
    const needed = target?.inputs();
    settlement++;
    for (const item of computedQueue) {
      if (!isQueued(item.run) || (needed && !needed.has(item))) continue;
      item.refresh();
    }
    if (!target) {
      markIndex = computedQueue.length = 0;
      generation++;
    }
  }

  // Walk potentially stale inputs without using the JavaScript call stack.
  // As soon as an input changes, run the callback. Its new branch decides
  // which edges are still live and whether there is a real cycle.
  private validate() {
    const path = [{ node: this as ComputedSignal<any>, index: 0 }];
    while (path.length) {
      const frame = path[path.length - 1];
      const node = frame.node;
      if (!isQueued(node.run) && frame.index < node.run.deps.length) {
        const input = node.run.deps[frame.index++];
        if (input instanceof ComputedSignal) {
          if (input.run.running) node.run.cause = null;
          else if (input.marked === generation) {
            input.marked = 0;
            path.push({ node: input, index: 0 });
          }
        }
        continue;
      }
      path.pop();
      const parent = path[path.length - 1]?.node;
      if (parent && isQueued(node.run)) {
        // The dependent may catch and recover from this failed read.
        node.refresh();
        if (node.failure && !isQueued(parent.run)) parent.run.cause = null;
      }
    }
  }

  refresh() {
    const run = this.run;
    if (!isQueued(run)) {
      this.marked = 0;
      this.validate();
      if (!isQueued(run)) return;
    }
    // New branches can only be discovered inside user callbacks. Keep the
    // next node queued if a nested pull approaches native stack limits.
    if (nesting >= 512) {
      const error = limit = Error("Nested computed read limit exceeded");
      // Retry failed readers even if this input settles to the same value.
      this.failure = { error: error, pass: -1 };
      return;
    }
    this.marked = 0;
    const previous = cause, previousWatcher = watcher;
    const previousDestinations = destinations;
    nesting++;
    try {
      dispatch(run);
    } finally {
      nesting--;
      if (!nesting) limit = undefined;
      cause = previous;
      watcher = previousWatcher;
      destinations = previousDestinations;
    }
  }

  peek(): T {
    if (this.run.running) throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
    if (computedQueue.length) {
      if (!nesting) ComputedSignal.settle(this);
      else if (this.marked === generation) this.refresh();
    }
    if (this.failure) {
      if (nesting && this.failure.pass < 0) limit = this.failure.error as Error;
      throw this.failure.error;
    }
    return this._value;
  }

  get value(): T {
    // Track after pulling, including failed reads that may later recover.
    try { return this.peek(); } finally { this.track(); }
  }

  set value(_v: T) {
    // Computed signals are read-only from outside
  }
}

export function effect(fn: Listener, options?: SignalOptions): () => void {
  return observe(fn, options?.signal);
}

export function observe(fn: Listener, abort?: AbortSignal, derived?: ComputedSignal<any>) {
  const observer: Subscriber = () => {
    // A keyed refresh may request a binding already queued by a new prop.
    // An earlier abort listener may synchronously write to a dependency.
    if (observer.stopped || abort?.aborted || isQueued(observer)) return;
    if (observer.running) throw Error("Recursive effect");
    observer.cursor = 0;
    observer.running = true;
    const parent = activeEffect;
    activeEffect = observer;
    try {
      if (derived) return derived.compute(fn);
      const result: unknown = fn();
      if (result) {
        // A returned thenable's getters are not part of the effect.
        activeEffect = undefined;
        observeResult(result, undefined, watcherError);
      }
    } finally {
      observer.running = false;
      activeEffect = parent;
      trim(observer, observer.cursor);
    }
  };
  observer.deps = emptyDependencies;
  observer.derived = derived;
  if (derived) derived.run = observer;
  const stop = () => {
    observer.stopped = true;
    // A retained computed or disposer must release the owner's callback.
    fn = undefined;
    trim(observer, 0);
    abort?.removeEventListener("abort", stop);
    abort = undefined;
  };
  stop.run = observer;
  onAbort(abort, stop);
  try {
    observer();
  } catch (error) {
    // A failed first run never returns its disposer to the caller.
    stop();
    throw error;
  }
  return stop;
}

export function signal<T>(initialValue: T): Signal<T> {
  return new Signal(initialValue);
}

/**
 * Functional alias for Signal.onChange()
 */
export function watch<T>(sig: Signal<T>, fn: Watcher<T>, options?: SignalOptions): () => void {
  return sig.onChange(fn, options);
}

export function batch(fn: () => void): void {
  batchDepth++;
  try {
    fn();
  } finally {
    batchDepth--;
    flush();
  }
}

export function computed<T>(fn: () => T, options?: SignalOptions): Signal<T> {
  return new ComputedSignal(fn, options);
}
