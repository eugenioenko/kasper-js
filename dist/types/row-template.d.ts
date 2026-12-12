import * as KNode from "./types/nodes";
import { type RenderParent } from "./boundary";
import { type BoundNode } from "./dom-lifecycle";
import type { Transpiler } from "./transpiler";
import type { TemplateInterpreter } from "./interpreter";
export declare function rowTemplate(node: KNode.Element, renderer: Transpiler, interpreter: TemplateInterpreter, bind: (node: KNode.Text, text: Text) => void, signal?: AbortSignal): (parent: RenderParent) => HTMLElement & BoundNode;
