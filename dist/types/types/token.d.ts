declare const names: readonly ["Eof", "Panic", "Ampersand", "AtSign", "Caret", "Comma", "Dollar", "Dot", "Hash", "LeftBrace", "LeftBracket", "LeftParen", "Percent", "Pipe", "RightBrace", "RightBracket", "RightParen", "Semicolon", "Slash", "Star", "Arrow", "Bang", "BangEqual", "BangEqualEqual", "Colon", "Equal", "EqualEqual", "EqualEqualEqual", "Greater", "GreaterEqual", "Less", "LessEqual", "Minus", "MinusEqual", "MinusMinus", "PercentEqual", "Plus", "PlusEqual", "PlusPlus", "Question", "QuestionDot", "QuestionQuestion", "SlashEqual", "StarEqual", "DotDot", "DotDotDot", "LessEqualGreater", "Identifier", "Template", "String", "Number", "LeftShift", "RightShift", "Pipeline", "Tilde", "And", "Const", "Debug", "False", "In", "Instanceof", "New", "Null", "Undefined", "Of", "Or", "True", "Typeof", "Void", "With"];
type Index = Extract<keyof typeof names, `${number}`>;
type TokenIds = {
    [I in Index as typeof names[I]]: I extends `${infer N extends number}` ? N : never;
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
