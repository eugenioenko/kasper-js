import type { Component } from "./component";
export declare function syncControl(element: Node): void;
export declare function valueChanged(element: Element, owner: Component): void;
export declare function watchControl(element: Node, sync: () => void, fallback?: boolean): void;
export declare const selection: WeakSet<Node>;
export declare function optionsChanged(parent: Node, instance?: Component): void;
export declare function controlValue(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: unknown): void;
export declare function bindControl(element: Node, read: () => unknown, observe: (fn: () => void) => () => void): void;
