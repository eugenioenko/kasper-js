import { isAlpha, isAlphaNumeric, isDigit } from "./utils";
import { commentEnd } from "./interpolation";
import { definitions, Token, type TokenType as TokenId } from "./types/token";
import * as TokenType from "./types/token-ids";
import * as KErrorCode from "./types/codes";
import { KasperError } from "./types/error";

// Index children by character code. A leaf has length zero.
interface Operator extends Array<Operator> {
  type?: TokenId;
}

// Each prefix of a multi-character operator is itself a valid token.
// Build a prefix tree once to match the longest spelling without making
// temporary substrings on each scan.
function lookupTables() {
  const words: Record<string, TokenId> = Object.create(null);
  const root: Operator = [];
  definitions.forEach(([name, , ...symbols], index) => {
    const type = index as TokenId;
    if (type >= TokenType.And) words[name.toLowerCase()] = type;
    for (const symbol of symbols) {
      let node = root;
      for (const char of symbol) {
        node = node[char.charCodeAt(0)] ??= [];
      }
      node.type = type;
    }
  });
  return { words: words, operators: root };
}
const tables = /* @__PURE__ */ lookupTables();

function numberEnd(source: string, current: number) {
  while (isDigit(source.charAt(current))) current++;
  if (source[current] === "." && isDigit(source.charAt(current + 1))) {
    current++;
    while (isDigit(source.charAt(current))) current++;
  }
  if (source[current] === "e" || source[current] === "E") {
    current++;
    if (source[current] === "-" || source[current] === "+") current++;
    while (isDigit(source.charAt(current))) current++;
  }
  return current;
}

export class Scanner {
  /** Source from the most recent scan. */
  public source: string;
  /** Tokens emitted so far, including a partial result if scanning fails. */
  public tokens: Token[];

  public scan(source: string): Token[] {
    this.source = source;
    const tokens: Token[] = [];
    this.tokens = tokens;
    // Columns count from the most recent newline to the end of each token.
    let current = 0, line = 1, lineStart = 0;

    while (current < source.length) {
      const start = current;
      const char = source[current++];
      if (char === "\n") {
        line++;
        lineStart = current;
        continue;
      }
      if (char === " " || char === "\t" || char === "\r") continue;

      const comment = char === "/" && commentEnd(source, start);
      let type: TokenId, text: string, literal: string | number | null = null;
      if (comment || char === "'" || char === '"' || char === "`") {
        // Only strings and comments can span lines. A missing terminator
        // still advances to EOF so the diagnostic has the right location.
        const end = comment || source.indexOf(char, current);
        while (current < (end < 0 ? source.length : end)) {
          if (source[current++] === "\n") {
            line++;
            lineStart = current;
          }
        }
        if (end < 0) {
          const location = { source: source, line: line, col: current - lineStart + 1 };
          if (comment) throw new KasperError(KErrorCode.UNTERMINATED_COMMENT, {}, location);
          throw new KasperError(KErrorCode.UNTERMINATED_STRING, { quote: char }, location);
        }
        if (comment) continue;
        type = char === "`" ? TokenType.Template : TokenType.String;
        current++;
        text = source.slice(start, current);
        literal = text.slice(1, -1);
      } else if (isAlpha(char)) {
        while (isAlphaNumeric(source.charAt(current))) current++;
        text = source.slice(start, current);
        type = tables.words[text.toLowerCase()] ?? TokenType.Identifier;
        literal = text;
      } else if (isDigit(char)) {
        current = numberEnd(source, current);
        text = source.slice(start, current);
        type = TokenType.Number;
        literal = Number(text);
      } else {
        let op = tables.operators[char.charCodeAt(0)];
        if (!op) {
          throw new KasperError(KErrorCode.UNEXPECTED_CHARACTER, { char: char },
            { source: source, line: line, col: current - lineStart + 1 });
        }
        while (op.length) {
          const longer = op[source.charCodeAt(current)];
          if (!longer) break;
          current++;
          op = longer;
        }
        type = op.type;
        text = source.slice(start, current);
      }
      tokens.push(new Token(type, text, literal, line, current - lineStart + 1));
    }
    tokens.push(new Token(TokenType.Eof, "", null, line, 0));
    return tokens;
  }
}
