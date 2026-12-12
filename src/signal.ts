import { KasperError, KErrorCode } from "./types/error";
import { handleError } from "./error-handler";

type Listener = () => void;

interface Observer {
  fn: Listener;
  deps: Set<Signal<any>>;
  stopped: boolean;
}
let activeEffect: Observer | undefined;

export function untracked<T>(fn: () => T): T {
  const parent = activeEffect;
  activeEffect = undefined;
  try { return fn(); } finally { activeEffect = parent; }
}

let batching = false;
const pendingSubscribers = new Set<Listener>();
const pendingWatchers: Array<() => void> = [];

type Watcher<T> = (newValue: T, oldValue: T) => void;

export interface SignalOptions {
  signal?: AbortSignal;
}

export class Signal<T> {
  protected _value: T;
  private subscribers = new Set<Listener>();
  private watchers = new Set<Watcher<T>>();

  constructor(initialValue: T) {
    this._value = initialValue;
  }

  get value(): T {
    if (activeEffect && !activeEffect.stopped) {
      this.subscribers.add(activeEffect.fn);
      activeEffect.deps.add(this);
    }
    return this._value;
  }

  set value(newValue: T) {
    if (this._value !== newValue) {
      const oldValue = this._value;
      this._value = newValue;
      if (batching) {
        for (const sub of this.subscribers) pendingSubscribers.add(sub);
        for (const watcher of this.watchers) {
          pendingWatchers.push(() => {
            if (this.watchers.has(watcher)) watcher(newValue, oldValue);
          });
        }
      } else {
        const subs = Array.from(this.subscribers);
        for (const sub of subs) {
          sub();
        }
        for (const watcher of this.watchers) {
          try { watcher(newValue, oldValue); } catch (e) { handleError(e, 'watcher'); }
        }
      }
    }
  }

  onChange(fn: Watcher<T>, options?: SignalOptions): () => void {
    if (options?.signal?.aborted) return () => {};
    this.watchers.add(fn);
    const stop = () => {
      this.watchers.delete(fn);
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
  private fn: () => T;
  private computing = false;

  constructor(fn: () => T, options?: SignalOptions) {
    super(undefined as any);
    this.fn = fn;

    effect(() => {
      if (this.computing) {
        throw new KasperError(KErrorCode.CIRCULAR_COMPUTED);
      }

      this.computing = true;
      try {
        // Eagerly update the value so subscribers are notified immediately
        super.value = this.fn();
      } finally {
        this.computing = false;
      }
    }, options);
  }

  get value(): T {
    return super.value;
  }

  set value(_v: T) {
    // Computed signals are read-only from outside
  }
}

export function effect(fn: Listener, options?: SignalOptions) {
  if (options?.signal?.aborted) return () => {};
  const clear = () => {
    for (const dep of observer.deps) dep.unsubscribe(observer.fn);
    observer.deps.clear();
  };
  const observer: Observer = {
    stopped: false,
    deps: new Set(),
    fn: () => {
      if (observer.stopped) return;
      clear();
      const parent = activeEffect;
      activeEffect = observer;
      try { fn(); } finally { activeEffect = parent; }
    },
  };
  const stop = () => {
    observer.stopped = true;
    clear();
    options?.signal?.removeEventListener("abort", stop);
  };
  stop.run = observer.fn;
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
    const subs = Array.from(pendingSubscribers);
    pendingSubscribers.clear();
    const watchers = pendingWatchers.splice(0);
    for (const sub of subs) {
      sub();
    }
    for (const watcher of watchers) {
      try { watcher(); } catch (e) { handleError(e, 'watcher'); }
    }
  }
}

export function computed<T>(fn: () => T, options?: SignalOptions): Signal<T> {
  return new ComputedSignal(fn, options);
}
