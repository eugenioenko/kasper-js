import * as Utils from "./utils";
import { Token, TokenType } from "./types/token";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";

function keywordTable() {
  const words: Record<string, TokenType> = Object.create(null);
  for (let i = TokenType.And; TokenType[i]; i++) words[TokenType[i].toLowerCase()] = i;
  return words;
}
const keywords = /* @__PURE__ */ keywordTable();

export class Scanner {
  /** scripts source code */
  public source: string;
  /** contains the source code represented as list of tokens */
  public tokens: Token[];
  /** points to the current character being tokenized */
  private current: number;
  /** points to the start of the token  */
  private start: number;
  /** current line of source code being tokenized */
  private line: number;
  /** current column of the character being tokenized */
  private col: number;

  public scan(source: string): Token[] {
    this.source = source;
    this.tokens = [];
    this.current = 0;
    this.start = 0;
    this.line = 1;
    this.col = 1;

    while (!this.eof()) {
      this.start = this.current;
      this.getToken();
    }
    this.tokens.push(new Token(TokenType.Eof, "", null, this.line, 0));
    return this.tokens;
  }

  private eof(): boolean {
    return this.current >= this.source.length;
  }

  private advance(): string {
    const char = this.source[this.current++];
    if (char === "\n") {
      this.line++;
      this.col = 1;
    } else this.col++;
    return char;
  }

  private addToken(tokenType: TokenType, literal: any): void {
    const text = this.source.substring(this.start, this.current);
    this.tokens.push(new Token(tokenType, text, literal, this.line, this.col));
  }

  private match(expected: string): boolean {
    if (this.source[this.current] !== expected) return false;
    this.advance();
    return true;
  }

  private peek(offset = 0): string {
    return this.source.charAt(this.current + offset);
  }

  private comment(): void {
    while (this.peek() !== "\n" && !this.eof()) {
      this.advance();
    }
  }

  private multilineComment(): void {
    while (!this.eof() && !(this.peek() === "*" && this.peek(1) === "/")) {
      this.advance();
    }
    if (this.eof()) this.error(KErrorCode.UNTERMINATED_COMMENT);
    this.advance();
    this.advance();
  }

  private string(quote: string): void {
    while (this.peek() !== quote && !this.eof()) {
      this.advance();
    }

    if (this.eof()) this.error(KErrorCode.UNTERMINATED_STRING, { quote: quote });
    this.advance();
    const value = this.source.substring(this.start + 1, this.current - 1);
    this.addToken(quote !== "`" ? TokenType.String : TokenType.Template, value);
  }

  private number(): void {
    while (Utils.isDigit(this.peek())) this.advance();
    if (this.peek() === "." && Utils.isDigit(this.peek(1))) {
      this.advance();
      while (Utils.isDigit(this.peek())) this.advance();
    }
    if (this.peek() === "e" || this.peek() === "E") {
      this.advance();
      if (this.peek() === "-" || this.peek() === "+") this.advance();
      while (Utils.isDigit(this.peek())) this.advance();
    }

    const value = this.source.substring(this.start, this.current);
    this.addToken(TokenType.Number, Number(value));
  }

  private identifier(): void {
    while (Utils.isAlphaNumeric(this.peek())) {
      this.advance();
    }

    const value = this.source.substring(this.start, this.current);
    this.addToken(keywords[value.toLowerCase()] ?? TokenType.Identifier, value);
  }

  private getToken(): void {
    const char = this.advance();
    if (char === " " || char === "\n" || char === "\t" || char === "\r") return;
    if (Utils.isAlpha(char)) return this.identifier();
    if (Utils.isDigit(char)) return this.number();
    if (char === "'" || char === '"' || char === "`") return this.string(char);
    if (char === "/") {
      if (this.match("/")) return this.comment();
      if (this.match("*")) return this.multilineComment();
    }
    this.addToken(this.operator(char), null);
  }

  private operator(char: string): TokenType {
    switch (char) {
      case "(": return TokenType.LeftParen;
      case ")": return TokenType.RightParen;
      case "[": return TokenType.LeftBracket;
      case "]": return TokenType.RightBracket;
      case "{": return TokenType.LeftBrace;
      case "}": return TokenType.RightBrace;
      case ",": return TokenType.Comma;
      case ";": return TokenType.Semicolon;
      case "~": return TokenType.Tilde;
      case "^": return TokenType.Caret;
      case "#": return TokenType.Hash;
      case ":": return this.match("=") ? TokenType.Arrow : TokenType.Colon;
      case "*": return this.match("=") ? TokenType.StarEqual : TokenType.Star;
      case "%": return this.match("=") ? TokenType.PercentEqual : TokenType.Percent;
      case "/": return this.match("=") ? TokenType.SlashEqual : TokenType.Slash;
      case "&": return this.match("&") ? TokenType.And : TokenType.Ampersand;
      case "|":
        if (this.match("|")) return TokenType.Or;
        return this.match(">") ? TokenType.Pipeline : TokenType.Pipe;
      case ">":
        if (this.match(">")) return TokenType.RightShift;
        return this.match("=") ? TokenType.GreaterEqual : TokenType.Greater;
      case "!":
        if (!this.match("=")) return TokenType.Bang;
        return this.match("=") ? TokenType.BangEqualEqual : TokenType.BangEqual;
      case "?":
        if (this.match("?")) return TokenType.QuestionQuestion;
        return this.match(".") ? TokenType.QuestionDot : TokenType.Question;
      case "=":
        if (this.match("=")) return this.match("=") ? TokenType.EqualEqualEqual : TokenType.EqualEqual;
        return this.match(">") ? TokenType.Arrow : TokenType.Equal;
      case "+":
        if (this.match("+")) return TokenType.PlusPlus;
        return this.match("=") ? TokenType.PlusEqual : TokenType.Plus;
      case "-":
        if (this.match("-")) return TokenType.MinusMinus;
        return this.match("=") ? TokenType.MinusEqual : TokenType.Minus;
      case "<":
        if (this.match("<")) return TokenType.LeftShift;
        if (!this.match("=")) return TokenType.Less;
        return this.match(">") ? TokenType.LessEqualGreater : TokenType.LessEqual;
      case ".":
        if (!this.match(".")) return TokenType.Dot;
        return this.match(".") ? TokenType.DotDotDot : TokenType.DotDot;
      default: return this.error(KErrorCode.UNEXPECTED_CHARACTER, { char: char });
    }
  }

  private error(code: KErrorCodeType, args: any = {}): never {
    throw new KasperError(code, args, { line: this.line, col: this.col, source: this.source });
  }
}
