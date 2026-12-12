import type { Transpiler } from "./transpiler";
import { type BoundNode } from "./dom-lifecycle";
export declare function claim(container: BoundNode): {};
export declare function clear(renderer: Transpiler | undefined, container: Element, signal?: AbortSignal, release?: boolean): boolean;
