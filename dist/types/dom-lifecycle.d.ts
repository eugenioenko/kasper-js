import { type Component } from "./component";
export type Binding = (() => void) & {
    run?: () => void;
};
export interface BoundNode extends Node {
    $kasperEffects?: Binding[] | null;
    $kasperRefresh?: () => void;
    $kasperEnd?: Comment;
    $kasperInstance?: Component;
}
export declare const nextSibling: (node: Node) => ChildNode;
export declare const firstChild: (node: Node) => ChildNode;
export declare const parentNode: (node: Node) => ParentNode;
export declare const childNodes: (node: Node) => NodeListOf<ChildNode>;
export declare function trackEffect(node: BoundNode, stop: Binding): void;
export declare function refreshNode(node: BoundNode): void;
export declare function refreshChildren(child: BoundNode | null, end?: Node): void;
export declare function destroyInstance(node: BoundNode): void;
export declare function detach(node: Node, expected?: Node): void;
export declare function removeNode(node: Node): void;
export declare function destroyNode(node: BoundNode): void;
export declare function parentMethods(node: Node): ParentNode & {
    moveBefore?(child: Node, before: Node | null): void;
};
export declare function replaceChildren(container: Element, ...nodes: Node[]): void;
