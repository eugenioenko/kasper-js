import { type BoundNode } from "./dom-lifecycle";
import type { ReuseOwner } from "./keyed";
import type { Scope } from "./scope";
import type { Transpiler } from "./transpiler";
import type { ComponentClass, ComponentRegistry } from "./component";
export declare function parseComponent(cls: ComponentClass): import("./types/nodes").KNode<Node>[];
type Entry = ComponentRegistry[string];
export declare function mountLazy(owner: Transpiler, element: HTMLElement & BoundNode, entry: Entry, scope: Scope, branch: ReuseOwner | undefined, render: (cls: ComponentClass, fallback: boolean, attached: () => boolean) => void): void;
export {};
