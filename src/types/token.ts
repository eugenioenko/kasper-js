// Entries give the public token name followed by its operator spellings.
// Order defines the numeric IDs exposed by Scanner. Keep keywords last.
export const definitions = [
  // Parser Tokens
  ["Eof"],
  ["Panic"],

  // Single Character Tokens
  ["Ampersand", "&"],
  ["AtSign"],
  ["Caret", "^"],
  ["Comma", ","],
  ["Dollar"],
  ["Dot", "."],
  ["Hash", "#"],
  ["LeftBrace", "{"],
  ["LeftBracket", "["],
  ["LeftParen", "("],
  ["Percent", "%"],
  ["Pipe", "|"],
  ["RightBrace", "}"],
  ["RightBracket", "]"],
  ["RightParen", ")"],
  ["Semicolon", ";"],
  ["Slash", "/"],
  ["Star", "*"],

  // Operators and their prefixes
  ["Arrow", "=>", ":="],
  ["Bang", "!"],
  ["BangEqual", "!="],
  ["BangEqualEqual", "!=="],
  ["Colon", ":"],
  ["Equal", "="],
  ["EqualEqual", "=="],
  ["EqualEqualEqual", "==="],
  ["Greater", ">"],
  ["GreaterEqual", ">="],
  ["Less", "<"],
  ["LessEqual", "<="],
  ["Minus", "-"],
  ["MinusEqual", "-="],
  ["MinusMinus", "--"],
  ["PercentEqual", "%="],
  ["Plus", "+"],
  ["PlusEqual", "+="],
  ["PlusPlus", "++"],
  ["Question", "?"],
  ["QuestionDot", "?."],
  ["QuestionQuestion", "??"],
  ["SlashEqual", "/="],
  ["StarEqual", "*="],
  ["DotDot", ".."],
  ["DotDotDot", "..."],
  ["LessEqualGreater", "<=>"],

  // Literals
  ["Identifier"],
  ["Template"],
  ["String"],
  ["Number"],

  // Shifts, pipeline and bitwise complement
  ["LeftShift", "<<"],
  ["RightShift", ">>"],
  ["Pipeline", "|>"],
  ["Tilde", "~"],

  // Keywords
  ["And", "&&"],
  ["Const"],
  ["Debug"],
  ["False"],
  ["In"],
  ["Instanceof"],
  ["New"],
  ["Null"],
  ["Undefined"],
  ["Of"],
  ["Or", "||"],
  ["True"],
  ["Typeof"],
  ["Void"],
  ["With"],
] as const;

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
    this.name = TokenType[type];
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
