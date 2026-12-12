import { KasperError } from "./types/error";
import type { KNode } from "./types/nodes";
export declare function bindingError(cause: unknown, instance: any, node: KNode, mode: string): KasperError;
export declare function elementError(cause: unknown, tag: string): KasperError;
