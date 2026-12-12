import type { TemplateInterpreter } from "./interpreter";
import type { Transpiler } from "./transpiler";
import type { Attribute } from "./types/nodes";
export declare function eventBinding(attr: Attribute): (element: Node, interpreter: TemplateInterpreter, renderer: Transpiler) => void;
