import type { Transpiler } from "./transpiler";
import type { RenderParent } from "./boundary";
import { type BoundNode } from "./dom-lifecycle";
export declare const mounts: WeakMap<RenderParent, object>;
export declare function claim(container: BoundNode): {};
export declare function clear(renderer: Transpiler | undefined, container: Element, signal?: AbortSignal, release?: boolean): boolean;
