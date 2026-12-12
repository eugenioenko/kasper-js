import type { ComponentClass, ComponentRegistry } from "./component";
export interface ElementOptions {
    attributes?: readonly string[];
    registry?: ComponentRegistry;
    mode?: "development" | "production";
}
/** Adapt a component to the native Custom Elements registry in a browser. */
export declare function kasperElement(component: ComponentClass, options?: ElementOptions): typeof HTMLElement;
