import { interpolationEnd } from "./interpolation";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";
import * as Node from "./types/nodes";
import { SelfClosingTags } from "./types/token";

export class TemplateParser {
  public current: number;
  public line: number;
  public col: number;
  public source: string;
  public nodes: Node.KNode[];

  public parse(source: string): Node.KNode[] {
    this.current = 0;
    this.line = 1;
    this.col = 1;
    this.source = source;
    this.nodes = [];

    children(this, this.nodes);
    this.source = "";
    return this.nodes;
  }
}

function match(cursor: TemplateParser, text: string): boolean {
  if (!check(cursor, text)) return false;
  cursor.current += text.length;
  cursor.col += text.length;
  return true;
}

function unexpectedEnd(cursor: TemplateParser, closing?: string | string[]): never {
  return error(cursor, KErrorCode.UNEXPECTED_EOF, { eofError: `Expected closing ${closing}` });
}

function advance(cursor: TemplateParser, closing?: string): void {
  if (eof(cursor)) unexpectedEnd(cursor, closing);
  if (cursor.source[cursor.current] === "\n") {
    cursor.line += 1;
    cursor.col = 0;
  }
  cursor.current++;
  cursor.col++;
}

function check(cursor: TemplateParser, text: string): boolean {
  return cursor.source.startsWith(text, cursor.current);
}

function eof(cursor: TemplateParser): boolean {
  return cursor.current >= cursor.source.length;
}

function error(cursor: TemplateParser, code: KErrorCodeType, args: unknown = {}): never {
  throw new KasperError(code, args, cursor);
}

function children(cursor: TemplateParser, nodes: Node.KNode[], name?: string) {
  while (true) {
    whitespace(cursor);
    if (eof(cursor)) break;
    if (match(cursor, "</")) {
      if (!name) error(cursor, KErrorCode.UNEXPECTED_CLOSING_TAG);
      if (match(cursor, name)) {
        whitespace(cursor);
        if (match(cursor, ">")) return;
      }
      break;
    }
    if (match(cursor, "<!--")) until(cursor, "-->");
    else if (match(cursor, "<!doctype") || match(cursor, "<!DOCTYPE")) {
      nodes.push(new Node.Doctype(until(cursor, ">").trim(), cursor.line));
    } else if (match(cursor, "<")) nodes.push(element(cursor));
    else text(cursor, nodes);
  }
  if (name) error(cursor, KErrorCode.EXPECTED_CLOSING_TAG, { name: name });
}

function element(cursor: TemplateParser): Node.KNode {
  const line = cursor.line;
  const name = identifier(cursor, "/", ">");
  if (!name) {
    error(cursor, KErrorCode.EXPECTED_TAG_NAME);
  }

  const attrs = attributes(cursor);

  const explicit = match(cursor, "/>");
  const self = explicit || SelfClosingTags.includes(name);
  if (!explicit && !match(cursor, ">")) {
    error(cursor, KErrorCode.EXPECTED_CLOSING_BRACKET);
  }
  const contents: Node.KNode[] = [];
  if (!self) children(cursor, contents, name);
  return new Node.Element(name, attrs, contents, self, line);
}

function attributes(cursor: TemplateParser): Node.Attribute[] {
  const attributes: Node.Attribute[] = [];
  while (!check(cursor, ">") && !check(cursor, "/>") && !eof(cursor)) {
    const line = cursor.line;
    const name = identifier(cursor, "=", ">", "/>");
    if (!name) error(cursor, KErrorCode.BLANK_ATTRIBUTE_NAME);
    let value = "";
    if (match(cursor, "=")) {
      whitespace(cursor);
      const quote = cursor.source[cursor.current];
      if (match(cursor, "'") || match(cursor, '"')) value = until(cursor, quote);
      else value = identifier(cursor, ">", "/>");
      whitespace(cursor);
    }
    attributes.push(new Node.Attribute(name, decodeEntities(value), line));
  }
  return attributes;
}

function text(cursor: TemplateParser, nodes: Node.KNode[]) {
  const start = cursor.current;
  const line = cursor.line;
  while (!eof(cursor) && !check(cursor, "<")) {
    if (match(cursor, "{{")) {
      const end = interpolationEnd(cursor.source, cursor.current, cursor);
      while (cursor.current < end + 2) advance(cursor);
    } else advance(cursor);
  }
  const raw = cursor.source.slice(start, cursor.current).trim();
  if (raw) nodes.push(new Node.Text(decodeEntities(raw), line));
}

function decodeEntities(text: string): string {
  if (!text.includes("&")) return text;
  return text
    .replace(/&nbsp;/g, "\u00a0")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&"); // must be last to avoid double-decoding
}

function isSpace(c: string) {
  return c === " " || c === "\n" || c === "\t" || c === "\r";
}

function whitespace(cursor: TemplateParser): void {
  while (isSpace(cursor.source[cursor.current])) advance(cursor);
}

// The first delimiter varies by context. All identifiers end at > or />.
// Keep the full list for unfinished-input diagnostics.
type Delimiters = ["/", ">"] | ["=", ">", "/>"] | [">", "/>"];

function identifier(cursor: TemplateParser, ...closing: Delimiters): string {
  whitespace(cursor);
  const start = cursor.current;
  // Names cannot span lines. Advance the column once for the entire name.
  const source = cursor.source;
  let end = start;
  while (end < source.length) {
    const c = source[end];
    if (isSpace(c) || c === ">" || c === closing[0] || (c === "/" && source[end + 1] === ">")) break;
    end++;
  }
  cursor.current = end;
  cursor.col += end - start;
  if (end === source.length) unexpectedEnd(cursor, closing);
  const name = source.slice(start, end).trim();
  whitespace(cursor);
  return name;
}

function until(cursor: TemplateParser, closing: string): string {
  const start = cursor.current;
  while (!match(cursor, closing)) advance(cursor, closing);
  return cursor.source.slice(start, cursor.current - closing.length);
}
