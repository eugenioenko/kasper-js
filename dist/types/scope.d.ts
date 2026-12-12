export declare class Scope {
    keyed: boolean;
    values: Record<string, any>;
    parent: Scope;
    constructor(parent?: Scope, entity?: Record<string, any>, keyed?: boolean);
    init(entity?: Record<string, any>): void;
    set(name: string, value: any): void;
    get(key: string): any;
}
export declare class CallbackScope extends Scope {
    get(key: string): any;
    set(name: string, value: any): void;
}
