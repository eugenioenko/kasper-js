interface Block {
    text: string;
    offset: number;
    unclosed?: boolean;
}
export declare function blocks(source: string, unclosed?: (start: number, open: string, tag: string) => void): {
    script: {
        text: string;
        offset: number;
    };
    template: {
        text: string;
        offset: number;
    };
    style: {
        text: string;
        offset: number;
    };
    scoped: boolean;
};
export declare function paddedScript(source: string, script: Block): string;
export {};
