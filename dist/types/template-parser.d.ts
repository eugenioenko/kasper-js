import * as Node from "./types/nodes";
export declare class TemplateParser {
    current: number;
    line: number;
    col: number;
    source: string;
    nodes: Node.KNode[];
    parse(source: string): Node.KNode[];
}
