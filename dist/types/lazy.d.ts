import type { ComponentClass, ComponentRegistry } from "./component";
type Entry = ComponentRegistry[string];
type Host = {
    mount: (cls: ComponentClass) => void;
    report: (error: unknown) => void;
};
export declare function subscribe(entry: Entry, host: Host): () => boolean;
export {};
