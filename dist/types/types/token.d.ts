export declare const definitions: readonly [readonly ["Eof"], readonly ["Panic"], readonly ["Ampersand", "&"], readonly ["AtSign"], readonly ["Caret", "^"], readonly ["Comma", ","], readonly ["Dollar"], readonly ["Dot", "."], readonly ["Hash", "#"], readonly ["LeftBrace", "{"], readonly ["LeftBracket", "["], readonly ["LeftParen", "("], readonly ["Percent", "%"], readonly ["Pipe", "|"], readonly ["RightBrace", "}"], readonly ["RightBracket", "]"], readonly ["RightParen", ")"], readonly ["Semicolon", ";"], readonly ["Slash", "/"], readonly ["Star", "*"], readonly ["Arrow", "=>", ":="], readonly ["Bang", "!"], readonly ["BangEqual", "!="], readonly ["BangEqualEqual", "!=="], readonly ["Colon", ":"], readonly ["Equal", "="], readonly ["EqualEqual", "=="], readonly ["EqualEqualEqual", "==="], readonly ["Greater", ">"], readonly ["GreaterEqual", ">="], readonly ["Less", "<"], readonly ["LessEqual", "<="], readonly ["Minus", "-"], readonly ["MinusEqual", "-="], readonly ["MinusMinus", "--"], readonly ["PercentEqual", "%="], readonly ["Plus", "+"], readonly ["PlusEqual", "+="], readonly ["PlusPlus", "++"], readonly ["Question", "?"], readonly ["QuestionDot", "?."], readonly ["QuestionQuestion", "??"], readonly ["SlashEqual", "/="], readonly ["StarEqual", "*="], readonly ["DotDot", ".."], readonly ["DotDotDot", "..."], readonly ["LessEqualGreater", "<=>"], readonly ["Identifier"], readonly ["Template"], readonly ["String"], readonly ["Number"], readonly ["LeftShift", "<<"], readonly ["RightShift", ">>"], readonly ["Pipeline", "|>"], readonly ["Tilde", "~"], readonly ["And", "&&"], readonly ["Const"], readonly ["Debug"], readonly ["False"], readonly ["In"], readonly ["Instanceof"], readonly ["New"], readonly ["Null"], readonly ["Undefined"], readonly ["Of"], readonly ["Or", "||"], readonly ["True"], readonly ["Typeof"], readonly ["Void"], readonly ["With"]];
type Index = Extract<keyof typeof definitions, `${number}`>;
type TokenIds = {
    [I in Index as typeof definitions[I][0]]: I extends `${infer N extends number}` ? N : never;
};
export type TokenName = keyof TokenIds;
export type TokenType = TokenIds[TokenName];
export declare const TokenType: TokenIds & Record<number, "Eof" | "Panic" | "Ampersand" | "AtSign" | "Caret" | "Comma" | "Dollar" | "Dot" | "Hash" | "LeftBrace" | "LeftBracket" | "LeftParen" | "Percent" | "Pipe" | "RightBrace" | "RightBracket" | "RightParen" | "Semicolon" | "Slash" | "Star" | "Arrow" | "Bang" | "BangEqual" | "BangEqualEqual" | "Colon" | "Equal" | "EqualEqual" | "EqualEqualEqual" | "Greater" | "GreaterEqual" | "Less" | "LessEqual" | "Minus" | "MinusEqual" | "MinusMinus" | "PercentEqual" | "Plus" | "PlusEqual" | "PlusPlus" | "Question" | "QuestionDot" | "QuestionQuestion" | "SlashEqual" | "StarEqual" | "DotDot" | "DotDotDot" | "LessEqualGreater" | "Identifier" | "Template" | "String" | "Number" | "LeftShift" | "RightShift" | "Pipeline" | "Tilde" | "And" | "Const" | "Debug" | "False" | "In" | "Instanceof" | "New" | "Null" | "Undefined" | "Of" | "Or" | "True" | "Typeof" | "Void" | "With">;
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
