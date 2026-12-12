import type { ComponentClass, ComponentRegistry } from "./component";
export declare function parseComponent(cls: ComponentClass): import("./types/nodes").KNode<Node>[];
type Entry = ComponentRegistry[string];
type Host = {
    owner: object;
    mount: (cls: ComponentClass) => void;
    report: (error: unknown, silent?: boolean) => void;
};
export declare function subscribe(entry: Entry, host: Host): () => boolean;
export {};
