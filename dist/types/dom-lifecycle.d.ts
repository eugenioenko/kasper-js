import type { Component } from "./component";
import type { Scope } from "./scope";
import type { Boundary } from "./boundary";
type Binding = (() => void) & {
    run?: () => void;
};
export interface BoundNode extends Node {
    $kasperEffects?: Binding[];
    $kasperRefresh?: () => void;
    $kasperScope?: Scope;
    $kasperInstance?: Component;
}
export declare function trackEffect(node: BoundNode, stop: Binding): void;
export declare function trackBoundary(boundary: Boundary, stop: Binding): void;
export declare function refreshNode(node: BoundNode): void;
export declare function destroyInstance(node: BoundNode): void;
export declare function destroyNode(node: BoundNode): void;
export {};
