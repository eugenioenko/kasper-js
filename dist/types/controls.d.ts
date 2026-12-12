import type { Component } from "./component";
export declare function syncControl(element: Node): void;
export declare function watchControl(element: Node, sync: () => void, fallback?: boolean): void;
export declare function closest(node: Node, tag: string): Element | null;
export declare function optionsChanged(parent: Node, instance: Component): void;
export declare function controlValue(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: unknown): void;
export declare function bindControl(element: Node, read: () => unknown, observe: (fn: () => void) => () => void): void;
