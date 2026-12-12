import type { Component } from "./component";
import { type Binding, type BoundNode } from "./dom-lifecycle";
export type RenderParent = Node | Boundary;
export declare function append(parent: RenderParent, node: Node): void;
export declare class Boundary {
    readonly outer?: Boundary;
    readonly owner?: Component;
    readonly start: Comment & BoundNode;
    private refresh?;
    private clearing;
    readonly end: Comment;
    get disposed(): boolean;
    track(stop: Binding): void;
    get blocker(): Boundary | undefined;
    constructor(parent: RenderParent, label?: string, outer?: Boundary, owner?: Component);
    removing(remove: () => void): void;
    clear(): void;
    nodes(): Node[];
    get parent(): Node | null;
}
