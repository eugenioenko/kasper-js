import { Boundary } from "./boundary";
import type { Scope } from "./scope";
export type ReuseOwner = {
    scope: Scope;
    failed?: boolean;
};
export type Row = ReuseOwner & {
    content: Node | Boundary;
};
export declare function reconcile(boundary: Boundary, mounted: Map<unknown, Row>, pending: Map<unknown, Scope>, grouped: boolean, render: (scope: Scope, parent: Boundary, row: Row) => Node): void;
