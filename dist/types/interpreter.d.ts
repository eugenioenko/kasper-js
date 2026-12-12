import * as Expr from "./types/expressions";
import { Scope } from "./scope";
import { KErrorCodeType } from "./types/error";
export declare class Interpreter implements Expr.ExprVisitor<any> {
    private recordResults;
    scope: Scope;
    private scanner;
    private parser;
    constructor(recordResults?: boolean);
    /** Evaluate one expression. A continuous member/call chain resolves as a unit. */
    evaluate(expr: Expr.Expr): any;
    protected read(value: any, _key?: Expr.Expr): any;
    protected raw(expr: Expr.Expr): any;
    private member;
    protected memberKey(key: Expr.Expr): any;
    private receiver;
    private chain;
    private invoke;
    visitPipelineExpr(expr: Expr.Pipeline): any;
    visitArrowFunctionExpr(expr: Expr.ArrowFunction): any;
    error(code: KErrorCodeType, args?: any, line?: number, col?: number): void;
    visitVariableExpr(expr: Expr.Variable): any;
    visitAssignExpr(expr: Expr.Assign): any;
    visitKeyExpr(expr: Expr.Key): any;
    visitGetExpr(expr: Expr.Get): any;
    visitSetExpr(expr: Expr.Set): any;
    private target;
    protected destination(object: any, key: PropertyKey): {
        object: any;
        key: PropertyKey;
    };
    private assign;
    private update;
    visitPostfixExpr(expr: Expr.Postfix): any;
    private values;
    visitListExpr(expr: Expr.List): any;
    visitSpreadExpr(expr: Expr.Spread): any;
    protected templateParse(source: string, each?: boolean): Expr.Expr[];
    protected static interpolate(text: string, resolve: (source: string, offset: number) => string, literal?: boolean): string;
    protected interpolateTemplate(text: string, literal?: boolean): string;
    visitTemplateExpr(expr: Expr.Template): any;
    visitBinaryExpr(expr: Expr.Binary): any;
    private binary;
    visitLogicalExpr(expr: Expr.Logical): any;
    visitTernaryExpr(expr: Expr.Ternary): any;
    visitNullCoalescingExpr(expr: Expr.NullCoalescing): any;
    visitGroupingExpr(expr: Expr.Grouping): any;
    visitLiteralExpr(expr: Expr.Literal): any;
    visitUnaryExpr(expr: Expr.Unary): any;
    visitCallExpr(expr: Expr.Call): any;
    visitNewExpr(expr: Expr.New): any;
    visitDictionaryExpr(expr: Expr.Dictionary): any;
    visitTypeofExpr(expr: Expr.Typeof): any;
    visitEachExpr(expr: Expr.Each): any;
    visitVoidExpr(expr: Expr.Void): any;
    visitDebugExpr(expr: Expr.Void): any;
}
export declare class TemplateInterpreter extends Interpreter {
    private syntax;
    constructor();
    evaluate(expr: Expr.Expr): any;
    protected raw(expr: Expr.Expr): any;
    protected memberKey(key: Expr.Expr): any;
    protected read(value: any, key?: Expr.Expr): any;
    protected destination(object: any, key: PropertyKey): {
        object: any;
        key: PropertyKey;
    };
    protected templateParse(source: string, each?: boolean): Expr.Expr[];
    execute(source: string, scope?: Scope, mode?: "each" | "reference", observe?: (value: unknown) => void): any;
    private placeholders;
    render(node: {
        value: string;
    }): string;
    visitTemplateExpr(expr: Expr.Template): string;
    private mixed;
    private prepare;
}
