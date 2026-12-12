import { Token } from "./types/token";
export declare class Scanner {
    /** Source from the most recent scan. */
    source: string;
    /** Tokens emitted so far, including a partial result if scanning fails. */
    tokens: Token[];
    scan(source: string): Token[];
}
