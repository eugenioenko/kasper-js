export declare const keyedArgs: WeakMap<object, boolean>;
export declare class Scope {
    keyed: boolean;
    values: Record<string, any>;
    parent: Scope;
    caller?: Scope;
    constructor(parent?: Scope, entity?: Record<string, any>, keyed?: boolean);
    init(entity?: Record<string, any>): void;
    target(_name: string): Record<string, any>;
    set(name: string, value: any): void;
    get(key: string): any;
}
export declare class LocalScope extends Scope {
    get(key: string): any;
}
export declare class CallbackScope extends LocalScope {
    target(name: string): any;
}
