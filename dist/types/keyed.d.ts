import { Boundary } from "./boundary";
import type { Scope } from "./scope";
type RowBinding = {
    run: () => void;
    nextInRow?: RowBinding;
};
export type ReuseOwner = {
    boundary: Boundary;
    failed?: boolean;
    first?: RowBinding | null;
    last?: RowBinding;
};
export type Row = ReuseOwner & {
    scope: Scope;
    content: Node | Boundary;
};
export declare function trackRowBinding(owner: ReuseOwner | undefined, stop: RowBinding): void;
export declare function useDOMRefresh(owner?: ReuseOwner): void;
export declare function reconcile(boundary: Boundary, mounted: Map<unknown, Row>, pending: Map<unknown, Scope>, grouped: boolean, render: (scope: Scope, parent: Boundary, row: Row) => Node): void;
export {};
