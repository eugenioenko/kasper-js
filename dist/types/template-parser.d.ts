import * as Node from "./types/nodes";
export declare class TemplateParser {
    current: number;
    line: number;
    col: number;
    source: string;
    nodes: Node.KNode[];
    parse(source: string): Node.KNode[];
    private match;
    private advance;
    private check;
    private eof;
    private error;
    private children;
    private element;
    private attributes;
    private text;
    private decodeEntities;
    private whitespace;
    private identifier;
    private until;
}
