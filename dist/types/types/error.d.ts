import type { KErrorCode } from "./error-codes";
export { KErrorCode } from "./error-codes";
export type KErrorCodeType = (typeof KErrorCode)[keyof typeof KErrorCode];
export declare const ErrorTemplates: Record<KErrorCodeType, (args: any) => string>;
export interface KasperErrorOptions {
    line?: number;
    col?: number;
    tag?: string;
    source?: string;
}
export interface KasperDiagnostic {
    code: KErrorCodeType;
    message: string;
    file?: string;
    line?: number;
    column?: number;
    component?: string;
    tag?: string;
    directive?: string;
    hint?: string;
}
export declare class KasperError extends Error {
    code: KErrorCodeType;
    args: any;
    line?: number;
    col?: number;
    tagName?: string;
    file?: string;
    component?: string;
    directive?: string;
    hint?: string;
    cause?: unknown;
    constructor(code: KErrorCodeType, args?: any, options?: KasperErrorOptions);
    toJSON(): KasperDiagnostic;
    withTag(tagName: string): this;
}
