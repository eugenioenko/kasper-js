// Assignment is weakest. Binary operators follow in increasing precedence.
// Other tokens, including pipeline, ternary and ??, have their own grammar.
export const ASSIGNMENT = 1;
const LOGICAL_OR = 2;
const LOGICAL_AND = 3;
const BITWISE_OR = 4;
const BITWISE_XOR = 5;
const EQUALITY = 6;
const RELATIONAL = 7;
const SHIFT = 8;
const ADDITIVE = 9;
const MULTIPLICATIVE = 10;

// Entries give the public token name, optional precedence and operator spellings.
// Order defines the numeric IDs exposed by Scanner. Keep keywords last.
export const definitions = [
  // Parser Tokens
  ["Eof"],
  ["Panic"],

  // Single Character Tokens
  ["Ampersand", 0, "&"],
  ["AtSign"],
  ["Caret", BITWISE_XOR, "^"],
  ["Comma", 0, ","],
  ["Dollar"],
  ["Dot", 0, "."],
  ["Hash", 0, "#"],
  ["LeftBrace", 0, "{"],
  ["LeftBracket", 0, "["],
  ["LeftParen", 0, "("],
  ["Percent", MULTIPLICATIVE, "%"],
  ["Pipe", BITWISE_OR, "|"],
  ["RightBrace", 0, "}"],
  ["RightBracket", 0, "]"],
  ["RightParen", 0, ")"],
  ["Semicolon", 0, ";"],
  ["Slash", MULTIPLICATIVE, "/"],
  ["Star", MULTIPLICATIVE, "*"],

  // Operators and their prefixes
  ["Arrow", 0, "=>", ":="],
  ["Bang", 0, "!"],
  ["BangEqual", EQUALITY, "!="],
  ["BangEqualEqual", EQUALITY, "!=="],
  ["Colon", 0, ":"],
  ["Equal", ASSIGNMENT, "="],
  ["EqualEqual", EQUALITY, "=="],
  ["EqualEqualEqual", EQUALITY, "==="],
  ["Greater", RELATIONAL, ">"],
  ["GreaterEqual", RELATIONAL, ">="],
  ["Less", RELATIONAL, "<"],
  ["LessEqual", RELATIONAL, "<="],
  ["Minus", ADDITIVE, "-"],
  ["MinusEqual", ASSIGNMENT, "-="],
  ["MinusMinus", 0, "--"],
  ["PercentEqual", ASSIGNMENT, "%="],
  ["Plus", ADDITIVE, "+"],
  ["PlusEqual", ASSIGNMENT, "+="],
  ["PlusPlus", 0, "++"],
  ["Question", 0, "?"],
  ["QuestionDot", 0, "?."],
  ["QuestionQuestion", 0, "??"],
  ["SlashEqual", ASSIGNMENT, "/="],
  ["StarEqual", ASSIGNMENT, "*="],
  ["DotDot", 0, ".."],
  ["DotDotDot", 0, "..."],
  ["LessEqualGreater", 0, "<=>"],

  // Literals
  ["Identifier"],
  ["Template"],
  ["String"],
  ["Number"],

  // Shifts, pipeline and bitwise complement
  ["LeftShift", SHIFT, "<<"],
  ["RightShift", SHIFT, ">>"],
  ["Pipeline", 0, "|>"],
  ["Tilde", 0, "~"],

  // Keywords
  ["And", LOGICAL_AND, "&&"],
  ["Const"],
  ["Debug"],
  ["False"],
  ["In", RELATIONAL],
  ["Instanceof", RELATIONAL],
  ["New"],
  ["Null"],
  ["Undefined"],
  ["Of"],
  ["Or", LOGICAL_OR, "||"],
  ["True"],
  ["Typeof"],
  ["Void"],
  ["With"],
] as const satisfies readonly (readonly [name: string, rank?: number, ...symbols: string[]])[];

export function precedence(type: TokenType) {
  return definitions[type]?.[1] ?? 0;
}

type Index = Extract<keyof typeof definitions, `${number}`>;
type TokenIds = {
  [I in Index as typeof definitions[I][0]]: I extends `${infer N extends number}` ? N : never;
};
export type TokenName = keyof TokenIds;
export type TokenType = TokenIds[TokenName];

// Keep both enum lookups without emitting a separate assignment per token.
function tokenTable() {
  const table: Record<string, string | number> = {};
  definitions.forEach(([name], i) => {
    table[name] = i;
    table[i] = name;
  });
  return table as TokenIds & Record<number, TokenName>;
}
export const TokenType = /* @__PURE__ */ tokenTable();

export class Token {
  public name: string;
  public line: number;
  public col: number;
  public type: TokenType;
  public literal: any;
  public lexeme: string;

  constructor(
    type: TokenType,
    lexeme: string,
    literal: any,
    line: number,
    col: number
  ) {
    this.name = definitions[type]?.[0];
    this.type = type;
    this.lexeme = lexeme;
    this.literal = literal;
    this.line = line;
    this.col = col;
  }

  public toString() {
    return `[(${this.line}):"${this.lexeme}"]`;
  }
}

export const WhiteSpaces = [" ", "\n", "\t", "\r"] as const;

export const SelfClosingTags = [
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
];
