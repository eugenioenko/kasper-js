import { type Component } from "./component";
export type Binding = (() => void) & {
    run?: () => void;
};
export declare const bindingsKey: unique symbol;
export declare const refreshKey: unique symbol;
export declare const endKey: unique symbol;
declare const formInstance: unique symbol;
export declare function instanceKey(node: Node): typeof formInstance | "$kasperInstance";
export interface BoundNode extends Node {
    [bindingsKey]?: Binding[] | null;
    [refreshKey]?: () => void;
    [endKey]?: Comment;
    $kasperInstance?: Component;
    [formInstance]?: Component;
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
export {};
