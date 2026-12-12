import { abortOwner } from "./abort";
import type { Component } from "./component";
import { handleError } from "./error-handler";
import { effect, signal, SignalOptions, untracked } from "./signal";

type Result<T> = { value: T } | { error: unknown };

// A promise can outlive every component that used it. Give it only a
// detachable callback, never a closure over the loader or previous value.
class Request<T> {
  controller = new AbortController();
  commit?: (result: Result<T>) => void;

  abort() {
    this.commit = undefined;
    abortOwner(this.controller);
    this.controller = undefined;
  }

  async listen(promise: PromiseLike<T> | T) {
    let result: Result<T>;
    try { result = { value: await promise }; }
    catch (error) { result = { error: error }; }
    this.commit?.(result);
    this.commit = undefined;
  }
}

/** Dependencies read synchronously by load restart the request. */
export function resource<T>(load: (abort: AbortSignal) => PromiseLike<T> | T, options?: SignalOptions) {
  return createResource(load, options);
}

export function createResource<T>(
  load: (abort: AbortSignal) => PromiseLike<T> | T, options?: SignalOptions, owner?: Component
) {
  const revision = signal(0);
  let disposed = false;
  const state = signal<{ value?: T; loading: boolean; error?: unknown }>({ loading: false });
  let current: Request<T> | undefined;
  const publish = (next: typeof state.value) => {
    try { state.value = next; } catch (error) {
      // An observer failure should not turn a successful load into a failure.
      handleError(error, "watcher", owner);
    }
  };
  const cancel = () => untracked(() => {
    const request = current;
    request?.abort();
    if (request === current && state.peek().loading) publish({ value: state.peek().value, loading: false });
  });
  const stop = effect(() => {
    void revision.value;
    const prior = current;
    // During abort callbacks cancel() still refers to the old request. If
    // it aborted the replacement, load would never re-read its dependencies.
    if (prior) untracked(() => prior.abort());
    if (disposed) return;
    const request = current = new Request<T>();
    const previous = state.peek().value;
    publish({ value: previous, loading: true });
    if (!request.controller) return;
    request.commit = result => publish({ value: previous, ...result, loading: false });
    try {
      void request.listen(load(request.controller.signal));
    } catch (error) {
      request.commit?.({ error: error });
    }
  }, options);
  const dispose = () => {
    disposed = true;
    options?.signal?.removeEventListener("abort", dispose);
    stop();
    cancel();
    // A retained request handle should release its loader and owner too.
    load = owner = options = undefined;
  };
  if (options?.signal?.aborted) dispose();
  else options?.signal?.addEventListener("abort", dispose, { once: true });
  const refetch = () => { revision.value = revision.peek() + 1; };
  return {
    get value() { return state.value.value; },
    get loading() { return state.value.loading; },
    get error() { return state.value.error; },
    cancel: cancel, refetch: refetch, retry: refetch, dispose: dispose,
  };
}
