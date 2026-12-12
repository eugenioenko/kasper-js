import * as Expr from "./types/expressions";
import { Token } from "./types/token";
export declare class ExpressionParser {
    private current;
    private tokens;
    private source;
    parse(tokens: Token[], source?: string): Expr.Expr[];
    private match;
    private advance;
    private peek;
    private previous;
    private consume;
    private error;
    foreach(tokens: Token[], source?: string): Expr.Expr;
    private expression;
    private assignment;
    private pipeline;
    private ternary;
    private nullCoalescing;
    private binary;
    private unary;
    private call;
    private arrowParams;
    private entries;
    private propertyName;
    private primary;
    dictionary(): Expr.Expr;
    private propertyKey;
}
