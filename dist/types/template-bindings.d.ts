import type { Transpiler } from "./transpiler";
import { eventBinding } from "./events";
import type { Attribute, Element, KNode } from "./types/nodes";
declare class Bindings {
    private tag;
    structures: Attribute[];
    private source;
    private names;
    constructor(tag: string, attributes: Attribute[]);
    matches(node: Element): boolean;
    plain: Attribute[];
    shorthand: Attribute[];
    events: ReturnType<typeof eventBinding>[];
    args: Attribute[];
    directives: Record<string, Attribute>;
}
export declare function bindings(node: Element, renderer?: Transpiler): Bindings;
export declare function captureSlots(children: KNode[]): Record<string, KNode<Node>[]>;
export {};
