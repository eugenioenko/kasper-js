import type { ExpressionParser, Scanner } from "kasper-js";
type Token = ReturnType<Scanner["scan"]>[number];
type Expr = ReturnType<ExpressionParser["parse"]>[number];
export declare function templateReferences(expressions: Expr[], locals: Set<string>, directive: string): {
    reads: Set<Token>;
    templates: Set<string>[];
};
export {};
