import type { Attribute, Element, KNode } from "./types/nodes";
import type { Scope } from "./scope";
declare class Bindings {
    private tag;
    private source;
    private names;
    constructor(tag: string, attributes: Attribute[]);
    matches(node: Element): boolean;
    plain: Attribute[];
    shorthand: Attribute[];
    events: Attribute[];
    args: Attribute[];
    directives: Record<string, Attribute>;
}
export declare function bindings(node: Element): Bindings;
type Slot = KNode[] & {
    scope: Scope;
};
export declare function captureSlots(children: KNode[], scope: Scope): Record<string, Slot>;
export {};
