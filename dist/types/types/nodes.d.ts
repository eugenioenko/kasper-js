export declare abstract class KNode<Parent = Node> {
    line: number;
    type: string;
    abstract accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
}
export interface KNodeVisitor<R, Parent = Node> {
    visitElementKNode(knode: Element<Parent>, parent?: Parent): R;
    visitAttributeKNode(knode: Attribute<Parent>, parent?: Parent): R;
    visitTextKNode(knode: Text<Parent>, parent?: Parent): R;
    visitCommentKNode(knode: Comment<Parent>, parent?: Parent): R;
    visitDoctypeKNode(knode: Doctype<Parent>, parent?: Parent): R;
}
export declare class Element<Parent = Node> extends KNode<Parent> {
    name: string;
    attributes: KNode[];
    children: KNode[];
    self: boolean;
    constructor(name: string, attributes: KNode[], children: KNode[], self: boolean, line?: number);
    accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
    toString(): string;
}
export declare class Attribute<Parent = Node> extends KNode<Parent> {
    name: string;
    value: string;
    constructor(name: string, value: string, line?: number);
    accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
    toString(): string;
}
export declare class Text<Parent = Node> extends KNode<Parent> {
    value: string;
    constructor(value: string, line?: number);
    accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
    toString(): string;
}
export declare class Comment<Parent = Node> extends KNode<Parent> {
    value: string;
    constructor(value: string, line?: number);
    accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
    toString(): string;
}
export declare class Doctype<Parent = Node> extends KNode<Parent> {
    value: string;
    constructor(value: string, line?: number);
    accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
    toString(): string;
}
