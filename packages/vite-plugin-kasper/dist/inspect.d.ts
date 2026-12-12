export interface Diagnostic {
    file: string;
    line: number;
    column: number;
    code: string;
    message: string;
    hint: string;
    excerpt: string;
}
export declare function inspect(source: string, file: string, checkScript?: boolean): {
    className: string;
    exportOffset: number;
    imports: string[];
    diagnostics: Diagnostic[];
    warnings: Diagnostic[];
    origin: {
        file: string | undefined;
        offset: number;
    };
    scope: string;
    template: string;
    style: string;
    script: string;
};
export declare function formatDiagnostic(d: Diagnostic): string;
