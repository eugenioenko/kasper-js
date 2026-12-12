import { KasperError, KErrorCode } from "./types/error";
import { handleError } from "./error-handler";

type Listener = () => void;
type Subscriber = Listener & { derived?: ComputedSignal<any>; level?: number };

interface Observer {
  fn: Subscriber;
  deps: Signal<any>[];
  cursor: number;
  stopped: boolean;
}
let activeEffect: Observer | undefined;

function trim(observer: Observer, length: number) {
  while (observer.deps.length > length) observer.deps.pop()!.unsubscribe(observer.fn);
}

export function untracked<T>(fn: () => T): T {
  const parent = activeEffect;
  activeEffect = undefined;
  try { return fn(); } finally { activeEffect = parent; }
}

let batching = false;
let flushing = false;
const computedQueue = new Set<ComputedSignal<any>>();
const effects: Subscriber[] = [];
const notifications: Listener[] = [];
// Bound causal chains of writes, independent of batch size and fan-out.
let depth = 0;

// Set iteration visits newly appended entries. Mark descendants before running
// user code so an out-of-order read can pull a longer branch up to date.
function markDependents() {
  for (const item of computedQueue) item.markDependents();
}

function flush() {
  if (batching || flushing) return;
  flushing = true;
  const parent = activeEffect;
  activeEffect = undefined;
  let failure: { error: unknown } | undefined;
  let effectIndex = 0, index = 0;
  try {
    while (computedQueue.size || effectIndex < effects.length || index < notifications.length) {
      if (computedQueue.size) {
        markDependents();
        for (const item of computedQueue) {
          try { item.refresh(); } catch (error) {
            failure ??= { error: error };
          }
        }
      }
      while (effectIndex < effects.length) {
        const run = effects[effectIndex++];
        depth = run.level!;
        run.level = 0;
        try { run(); } catch (error) {
          failure ??= { error: error };
        }
        if (computedQueue.size) break;
      }
      if (!computedQueue.size && index < notifications.length) {
        try { notifications[index++](); } catch (error) { handleError(error, "watcher"); }
      }
    }
  } finally {
    depth = 0;
    effects.length = notifications.length = 0;
    activeEffect = parent;
    flushing = false;
  }
  if (failure) throw failure.error;
}

type Watcher<T> = (newValue: T, oldValue: T) => void;

export interface SignalOptions {
  signal?: AbortSignal;
}

export class Signal<T> {
  protected _value: T;
  private subscribers = new Set<Subscriber>();
  private watchers = new Set<Watcher<T>>();

  constructor(initialValue: T) {
    this._value = initialValue;
  }

  protected track() {
    const observer = activeEffect;
    if (!observer || observer.stopped) return;
    // Most runs read the same signals in order. Keep that prefix subscribed
    // and only replace the tail when a branch changes.
    if (observer.deps[observer.cursor] !== this) {
      if (this.subscribers.has(observer.fn) && observer.deps.indexOf(this) < observer.cursor) return;
      trim(observer, observer.cursor);
      this.subscribers.add(observer.fn);
      observer.deps.push(this);
    }
    observer.cursor++;
  }

  get value(): T {
    this.track();
    return this._value;
  }

  protected notify(markOnly = false) {
    for (const sub of this.subscribers) {
      if (sub.derived) {
        if (!markOnly) {
          sub.derived.dirty = true;
          // Pure edges do not add depth, even in long computed chains.
          sub.derived.level = depth + Number(this.writable && !!activeEffect?.fn.derived);
        }
        computedQueue.add(sub.derived);
      } else if (!markOnly && !sub.level) {
        sub.level = depth + 1;
        effects.push(sub);
      }
    }
  }

  set value(newValue: T) {
    if (this._value !== newValue) {
      if (!this.subscribers.size && !this.watchers.size) {
        this._value = newValue;
        return;
      }
      if (this.writable) {
        if (depth > 100) throw Error("Recursive signal update limit exceeded");
        if (activeEffect?.fn.derived && this.subscribers.has(activeEffect.fn)) {
          throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
        }
      }
      const oldValue = this._value;
      this._value = newValue;
      this.notify();
      const level = depth;
      for (const watcher of this.watchers) {
        notifications.push(() => {
          depth = level + 1;
          if (this.watchers.has(watcher)) watcher(newValue, oldValue);
        });
      }
      flush();
    }
  }

  onChange(fn: Watcher<T>, options?: SignalOptions): () => void {
    if (options?.signal?.aborted) return () => {};
    const watch: Watcher<T> = (value, old) => fn(value, old);
    this.watchers.add(watch);
    const stop = () => {
      this.watchers.delete(watch);
      options?.signal?.removeEventListener("abort", stop);
    };
    if (options?.signal) {
      options.signal.addEventListener("abort", stop, { once: true });
    }
    return stop;
  }

  unsubscribe(fn: Listener) {
    this.subscribers.delete(fn);
  }

  get writable(): boolean { return true; }
  toString() { return String(this.value); }
  peek() { return this._value; }
}

class ComputedSignal<T> extends Signal<T> {
  get writable(): boolean { return false; }
  dirty = false;
  level = 0;
  private computing = false;
  private failure?: { error: unknown };
  private run: Listener;

  constructor(fn: () => T, options?: SignalOptions) {
    super(undefined as T);
    const stop = observe(() => {
      this.computing = true;
      try {
        const next = fn();
        // A failed read can recover to its previous value. Retry dependents
        // without fabricating a value change for watchers.
        if (this.failure && next === this._value) this.notify();
        this.failure = undefined;
        super.value = next;
      } catch (error) {
        if (!this.failure) this.notify();
        this.failure = { error: error };
        throw error;
      } finally {
        this.computing = false;
      }
    }, options, this);
    this.run = stop.run;
  }

  markDependents() {
    this.notify(true);
  }

  refresh(pull = false) {
    computedQueue.delete(this);
    if (this.dirty || pull) {
      this.dirty = false;
      if (this.computing) throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
      const previous = depth;
      depth = this.level;
      try { this.run(); } finally { depth = previous; }
    }
  }

  peek(): T {
    if (this.computing) throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
    if (computedQueue.size) {
      // An explicit read inside a batch can precede the normal flush.
      if (!activeEffect?.fn.derived) markDependents();
      if (computedQueue.has(this)) this.refresh(true);
    }
    if (this.failure) throw this.failure.error;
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
  return observe(fn, options);
}

function observe(fn: Listener, options?: SignalOptions, derived?: ComputedSignal<any>) {
  let running = false;
  const observer: Observer = {
    stopped: !!options?.signal?.aborted,
    deps: [],
    cursor: 0,
    fn: () => {
      if (observer.stopped) return;
      if (running) throw Error("Recursive effect");
      observer.cursor = 0;
      running = true;
      const parent = activeEffect;
      activeEffect = observer;
      try { fn(); } finally {
        trim(observer, observer.cursor);
        running = false;
        activeEffect = parent;
      }
    },
  };
  if (derived) observer.fn.derived = derived;
  const stop = () => {
    observer.stopped = true;
    trim(observer, 0);
    options?.signal?.removeEventListener("abort", stop);
  };
  stop.run = observer.fn;
  if (observer.stopped) return stop;
  options?.signal?.addEventListener("abort", stop, { once: true });
  try {
    observer.fn();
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
  if (batching) {
    fn();
    return;
  }
  batching = true;
  try {
    fn();
  } finally {
    batching = false;
    flush();
  }
}

export function computed<T>(fn: () => T, options?: SignalOptions): Signal<T> {
  return new ComputedSignal(fn, options);
}
