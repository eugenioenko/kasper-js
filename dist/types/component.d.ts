import { Signal } from "./signal";
import { Transpiler } from "./transpiler";
import { KNode } from "./types/nodes";
type Watcher<T> = (newValue: T, oldValue: T) => void;
export declare const keyedArgs: WeakSet<object>;
export declare function bindingFailed(error: unknown): void;
export declare function refreshComponent(owner: Component, refresh: () => void): void;
interface ComponentArgs<TArgs extends Record<string, any> = Record<string, any>> {
    args: TArgs;
    $abortController?: AbortController;
    ref?: Node;
    transpiler?: Transpiler;
}
export declare class Component<TArgs extends Record<string, any> = Record<string, any>> {
    static template?: string;
    args: TArgs;
    ref?: Node;
    transpiler?: Transpiler;
    $abortController: AbortController;
    $render?: () => void;
    constructor(props?: ComponentArgs<TArgs>);
    /**
     * Creates a reactive effect tied to the component's lifecycle.
     * Runs immediately and re-runs when any signal dependency changes.
     */
    effect(fn: () => void): void;
    /**
     * Watches a specific signal for changes.
     * Does NOT run immediately.
     */
    watch<T>(sig: Signal<T>, fn: Watcher<T>): void;
    /**
     * Creates a computed signal tied to the component's lifecycle.
     * The internal effect is automatically cleaned up when the component is destroyed.
     */
    computed<T>(fn: () => T): Signal<T>;
    resource<T>(load: (abort: AbortSignal) => PromiseLike<T> | T): {
        readonly value: T;
        readonly loading: boolean;
        readonly error: unknown;
        cancel: () => void;
        refetch: () => void;
        retry: () => void;
        dispose: () => void;
    };
    onMount(): void;
    onRender(): void;
    onChanges(): void;
    onDestroy(): void;
    onError?(error: Error, phase: string): void;
    render(): void;
}
export type KasperEntity = Component | Record<string, any> | null | undefined;
export type ComponentClass = {
    new (args?: ComponentArgs<any>): Component;
};
export interface ComponentRegistry {
    [tagName: string]: {
        component: ComponentClass | (() => Promise<ComponentClass>);
        nodes?: KNode[];
        lazy?: boolean;
        fallback?: ComponentClass;
    };
}
export {};
