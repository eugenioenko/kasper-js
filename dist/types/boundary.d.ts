import type { Component } from "./component";
import { type BoundNode } from "./dom-lifecycle";
export type RenderParent = Node | Boundary;
export declare class Boundary {
    readonly outer?: Boundary;
    readonly owner?: Component;
    readonly start: Comment & BoundNode;
    disposed: boolean;
    private clearing;
    readonly end: Comment;
    get blocker(): Boundary | undefined;
    constructor(parent: RenderParent, label?: string, outer?: Boundary, owner?: Component);
    removing(remove: () => void): void;
    clear(): void;
    insert(node: Node): void;
    nodes(): Node[];
    get parent(): Node | null;
}
