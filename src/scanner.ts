import { commentEnd } from "./interpolation";
import * as Utils from "./utils";
import { definitions, Token, type TokenType as TokenId } from "./types/token";
import * as TokenType from "./types/token-ids";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";

interface Operator {
  type?: TokenId;
  next: Operator[] | undefined;
}

// Each prefix of a multi-character operator is itself a valid token.
// Build a prefix tree once to match the longest spelling without making
// temporary substrings on each scan.
function lookupTables() {
  const words: Record<string, TokenId> = Object.create(null);
  const root: Operator = { next: undefined };
  for (const [index, [name, , ...symbols]] of definitions.entries()) {
    const type = index as TokenId;
    if (type >= TokenType.And) words[name.toLowerCase()] = type;
    for (const symbol of symbols) {
      let node = root;
      for (const char of symbol) {
        const next = node.next ??= [];
        node = next[char.charCodeAt(0)] ??= { next: undefined };
      }
      node.type = type;
    }
  }
  return { words: words, operators: root.next };
}
const tables = /* @__PURE__ */ lookupTables();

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

  private addToken(tokenType: TokenId, literal: any): void {
    const text = this.source.slice(this.start, this.current);
    this.tokens.push(new Token(tokenType, text, literal, this.line, this.col));
  }

  private peek(offset = 0): string {
    return this.source.charAt(this.current + offset);
  }

  private string(quote: string): void {
    while (this.peek() !== quote && !this.eof()) {
      this.advance();
    }

    if (this.eof()) this.error(KErrorCode.UNTERMINATED_STRING, { quote: quote });
    this.advance();
    const value = this.source.slice(this.start + 1, this.current - 1);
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

    const value = this.source.slice(this.start, this.current);
    this.addToken(TokenType.Number, Number(value));
  }

  private identifier(): void {
    while (Utils.isAlphaNumeric(this.peek())) {
      this.advance();
    }

    const value = this.source.slice(this.start, this.current);
    this.addToken(tables.words[value.toLowerCase()] ?? TokenType.Identifier, value);
  }

  private getToken(): void {
    const char = this.advance();
    if (char === " " || char === "\n" || char === "\t" || char === "\r") return;
    if (Utils.isAlpha(char)) return this.identifier();
    if (Utils.isDigit(char)) return this.number();
    if (char === "'" || char === '"' || char === "`") return this.string(char);
    if (char === "/") {
      const end = commentEnd(this.source, this.start);
      if (end) {
        while (this.current < end || (end < 0 && !this.eof())) this.advance();
        if (end < 0) this.error(KErrorCode.UNTERMINATED_COMMENT);
        return;
      }
    }
    let op = tables.operators[char.charCodeAt(0)];
    if (!op) this.error(KErrorCode.UNEXPECTED_CHARACTER, { char: char });
    while (op.next) {
      const longer = op.next[this.source.charCodeAt(this.current)];
      if (!longer) break;
      this.advance();
      op = longer;
    }
    this.addToken(op.type, null);
  }

  private error(code: KErrorCodeType, args: any = {}): never {
    throw new KasperError(code, args, { line: this.line, col: this.col, source: this.source });
  }
}
