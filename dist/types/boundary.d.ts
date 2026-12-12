export type RenderParent = Node | Boundary;
export declare class Boundary {
    readonly start: Comment;
    disposed: boolean;
    readonly end: Comment;
    constructor(parent: RenderParent, label?: string);
    clear(): void;
    insert(node: Node): void;
    nodes(): Node[];
    get parent(): Node | null;
}
