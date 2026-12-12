import type { Component } from "./component";
export type ErrorPhase = 'render' | 'watcher' | 'event';
export type ErrorHandlerFn = (error: Error, context: {
    component?: any;
    phase: ErrorPhase;
}) => void;
export declare function setErrorHandler(handler: ErrorHandlerFn | undefined): void;
type Report = (error: unknown) => void;
type Reference<T> = {
    deref(): T | undefined;
};
export declare function weak<T extends object>(owner: T): Reference<T> | false;
export declare function observeResult(result: unknown, owner?: object, report?: Report): void;
export declare function runTask(instance: Component | undefined, task: (() => void) | "onChanges" | "onRender" | "onDestroy"): void;
export declare function handleError(error: unknown, phase: ErrorPhase, component?: any): void;
export {};
