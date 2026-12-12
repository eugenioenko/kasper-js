import { type Component } from "./component";
import type { Boundary } from "./boundary";
type Binding = (() => void) & {
    run?: () => void;
};
export interface BoundNode extends Node {
    $kasperEffects?: Binding[] | null;
    $kasperRefresh?: () => void;
    $kasperEnd?: Comment;
    $kasperInstance?: Component;
}
export declare function trackEffect(node: BoundNode, stop: Binding): void;
export declare function trackBoundary(boundary: Boundary, setup: () => Binding): void;
export declare function refreshNode(node: BoundNode): void;
export declare function refreshChildren(child: BoundNode | null, end?: Node): void;
export declare function abortOwner(owner?: AbortController): void;
export declare function destroyInstance(node: BoundNode): void;
export declare function clearBoundary(boundary: Boundary): void;
export declare function removeNode(node: Node): void;
export declare function destroyNode(node: BoundNode): void;
export {};
