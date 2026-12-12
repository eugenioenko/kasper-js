import { SignalOptions } from "./signal";
/** Dependencies read synchronously by load restart the request. */
export declare function resource<T>(load: (abort: AbortSignal) => PromiseLike<T> | T, options?: SignalOptions): {
    readonly value: T;
    readonly loading: boolean;
    readonly error: unknown;
    cancel: () => void;
    refetch: () => void;
    retry: () => void;
    dispose: () => void;
};
