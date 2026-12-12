import { effect, signal, SignalOptions } from "./signal";

/** Dependencies read synchronously by load restart the request. */
export function resource<T>(load: (abort: AbortSignal) => PromiseLike<T> | T, options?: SignalOptions) {
  const revision = signal(0);
  const state = signal<{ value?: T; loading: boolean; error?: unknown }>({ loading: false });
  let current: AbortController | undefined;
  const cancel = () => {
    current?.abort();
    if (state.peek().loading) state.value = { value: state.peek().value, loading: false };
  };
  const stop = effect(() => {
    void revision.value;
    current?.abort();
    const controller = current = new AbortController();
    const previous = state.peek().value;
    state.value = { value: previous, loading: true };
    const fail = (error: unknown) => {
      if (!controller.signal.aborted) state.value = { value: previous, loading: false, error: error };
    };
    try {
      Promise.resolve(load(controller.signal)).then(value => {
        if (!controller.signal.aborted) state.value = { value: value, loading: false };
      }, fail);
    } catch (error) {
      fail(error);
    }
  }, options);
  const dispose = () => {
    options?.signal?.removeEventListener("abort", dispose);
    stop();
    cancel();
  };
  options?.signal?.addEventListener("abort", dispose, { once: true });
  const refetch = () => { revision.value = revision.peek() + 1; };
  return {
    get value() { return state.value.value; },
    get loading() { return state.value.loading; },
    get error() { return state.value.error; },
    cancel: cancel, refetch: refetch, retry: refetch, dispose: dispose,
  };
}
