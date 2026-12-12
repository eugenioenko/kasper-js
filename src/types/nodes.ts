export abstract class KNode<Parent = Node> {
    public line: number;
    public type: string;
    public abstract accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R;
}

export interface KNodeVisitor<R, Parent = Node> {
    visitElementKNode(knode: Element<Parent>, parent?: Parent): R;
    visitAttributeKNode(knode: Attribute<Parent>, parent?: Parent): R;
    visitTextKNode(knode: Text<Parent>, parent?: Parent): R;
    visitCommentKNode(knode: Comment<Parent>, parent?: Parent): R;
    visitDoctypeKNode(knode: Doctype<Parent>, parent?: Parent): R;
}

export class Element<Parent = Node> extends KNode<Parent> {
    public name: string;
    public attributes: KNode[];
    public children: KNode[];
    public self: boolean;

    constructor(name: string, attributes: KNode[], children: KNode[], self: boolean, line: number = 0) {
        super();
        this.type = 'element';
        this.name = name;
        this.attributes = attributes;
        this.children = children;
        this.self = self;
        this.line = line;
    }

    public accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R {
        return visitor.visitElementKNode(this, parent);
    }

    public toString(): string {
        return 'KNode.Element';
    }
}

export class Attribute<Parent = Node> extends KNode<Parent> {
    public name: string;
    public value: string;

    constructor(name: string, value: string, line: number = 0) {
        super();
        this.type = 'attribute';
        this.name = name;
        this.value = value;
        this.line = line;
    }

    public accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R {
        return visitor.visitAttributeKNode(this, parent);
    }

    public toString(): string {
        return 'KNode.Attribute';
    }
}

export class Text<Parent = Node> extends KNode<Parent> {
    public value: string;

    constructor(value: string, line: number = 0) {
        super();
        this.type = 'text';
        this.value = value;
        this.line = line;
    }

    public accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R {
        return visitor.visitTextKNode(this, parent);
    }

    public toString(): string {
        return 'KNode.Text';
    }
}

export class Comment<Parent = Node> extends KNode<Parent> {
    public value: string;

    constructor(value: string, line: number = 0) {
        super();
        this.type = 'comment';
        this.value = value;
        this.line = line;
    }

    public accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R {
        return visitor.visitCommentKNode(this, parent);
    }

    public toString(): string {
        return 'KNode.Comment';
    }
}

export class Doctype<Parent = Node> extends KNode<Parent> {
    public value: string;

    constructor(value: string, line: number = 0) {
        super();
        this.type = 'doctype';
        this.value = value;
        this.line = line;
    }

    public accept<R>(visitor: KNodeVisitor<R, Parent>, parent?: Parent): R {
        return visitor.visitDoctypeKNode(this, parent);
    }

    public toString(): string {
        return 'KNode.Doctype';
    }
}

