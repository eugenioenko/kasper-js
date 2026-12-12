export declare const ASSIGNMENT = 1;
export declare const definitions: readonly [readonly ["Eof"], readonly ["Panic"], readonly ["Ampersand", 0, "&"], readonly ["AtSign"], readonly ["Caret", 5, "^"], readonly ["Comma", 0, ","], readonly ["Dollar"], readonly ["Dot", 0, "."], readonly ["Hash", 0, "#"], readonly ["LeftBrace", 0, "{"], readonly ["LeftBracket", 0, "["], readonly ["LeftParen", 0, "("], readonly ["Percent", 10, "%"], readonly ["Pipe", 4, "|"], readonly ["RightBrace", 0, "}"], readonly ["RightBracket", 0, "]"], readonly ["RightParen", 0, ")"], readonly ["Semicolon", 0, ";"], readonly ["Slash", 10, "/"], readonly ["Star", 10, "*"], readonly ["Arrow", 0, "=>", ":="], readonly ["Bang", 0, "!"], readonly ["BangEqual", 6, "!="], readonly ["BangEqualEqual", 6, "!=="], readonly ["Colon", 0, ":"], readonly ["Equal", 1, "="], readonly ["EqualEqual", 6, "=="], readonly ["EqualEqualEqual", 6, "==="], readonly ["Greater", 7, ">"], readonly ["GreaterEqual", 7, ">="], readonly ["Less", 7, "<"], readonly ["LessEqual", 7, "<="], readonly ["Minus", 9, "-"], readonly ["MinusEqual", 1, "-="], readonly ["MinusMinus", 0, "--"], readonly ["PercentEqual", 1, "%="], readonly ["Plus", 9, "+"], readonly ["PlusEqual", 1, "+="], readonly ["PlusPlus", 0, "++"], readonly ["Question", 0, "?"], readonly ["QuestionDot", 0, "?."], readonly ["QuestionQuestion", 0, "??"], readonly ["SlashEqual", 1, "/="], readonly ["StarEqual", 1, "*="], readonly ["DotDot", 0, ".."], readonly ["DotDotDot", 0, "..."], readonly ["LessEqualGreater", 0, "<=>"], readonly ["Identifier"], readonly ["Template"], readonly ["String"], readonly ["Number"], readonly ["LeftShift", 8, "<<"], readonly ["RightShift", 8, ">>"], readonly ["Pipeline", 0, "|>"], readonly ["Tilde", 0, "~"], readonly ["And", 3, "&&"], readonly ["Const"], readonly ["Debug"], readonly ["False"], readonly ["In", 7], readonly ["Instanceof", 7], readonly ["New"], readonly ["Null"], readonly ["Undefined"], readonly ["Of"], readonly ["Or", 2, "||"], readonly ["True"], readonly ["Typeof"], readonly ["Void"], readonly ["With"]];
export declare function precedence(type: TokenType): 0 | 2 | 1 | 3 | 4 | 8 | 5 | 6 | 10 | 7 | 9;
type Index = Extract<keyof typeof definitions, `${number}`>;
type TokenIds = {
    [I in Index as typeof definitions[I][0]]: I extends `${infer N extends number}` ? N : never;
};
export type TokenName = keyof TokenIds;
export type TokenType = TokenIds[TokenName];
export declare const TokenType: TokenIds & Record<number, "String" | "Number" | "Eof" | "Panic" | "Ampersand" | "AtSign" | "Caret" | "Comma" | "Dollar" | "Dot" | "Hash" | "LeftBrace" | "LeftBracket" | "LeftParen" | "Percent" | "Pipe" | "RightBrace" | "RightBracket" | "RightParen" | "Semicolon" | "Slash" | "Star" | "Arrow" | "Bang" | "BangEqual" | "BangEqualEqual" | "Colon" | "Equal" | "EqualEqual" | "EqualEqualEqual" | "Greater" | "GreaterEqual" | "Less" | "LessEqual" | "Minus" | "MinusEqual" | "MinusMinus" | "PercentEqual" | "Plus" | "PlusEqual" | "PlusPlus" | "Question" | "QuestionDot" | "QuestionQuestion" | "SlashEqual" | "StarEqual" | "DotDot" | "DotDotDot" | "LessEqualGreater" | "Identifier" | "Template" | "LeftShift" | "RightShift" | "Pipeline" | "Tilde" | "And" | "Const" | "Debug" | "False" | "In" | "Instanceof" | "New" | "Null" | "Undefined" | "Of" | "Or" | "True" | "Typeof" | "Void" | "With">;
export declare class Token {
    name: string;
    line: number;
    col: number;
    type: TokenType;
    literal: any;
    lexeme: string;
    constructor(type: TokenType, lexeme: string, literal: any, line: number, col: number);
    toString(): string;
}
export declare const WhiteSpaces: readonly [" ", "\n", "\t", "\r"];
export declare const SelfClosingTags: string[];
export {};
