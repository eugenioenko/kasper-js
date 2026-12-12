import { interpolationEnd } from "./interpolation";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";
import * as Node from "./types/nodes";
import { SelfClosingTags, WhiteSpaces } from "./types/token";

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

    this.children(this.nodes);
    this.source = "";
    return this.nodes;
  }

  private match(text: string): boolean {
    if (!this.check(text)) return false;
    this.current += text.length;
    this.col += text.length;
    return true;
  }

  private advance(closing?: string | string[]): void {
    if (this.eof()) {
      this.error(KErrorCode.UNEXPECTED_EOF, { eofError: `Expected closing ${closing}` });
    }
    if (this.source[this.current] === "\n") {
      this.line += 1;
      this.col = 0;
    }
    this.current++;
    this.col++;
  }

  private check(text: string): boolean {
    return this.source.startsWith(text, this.current);
  }

  private eof(): boolean {
    return this.current >= this.source.length;
  }

  private error(code: KErrorCodeType, args: any = {}): any {
    throw new KasperError(code, args, this);
  }

  private children(nodes: Node.KNode[], name?: string) {
    this.whitespace();
    while (!this.eof()) {
      if (this.match("</")) {
        if (!name) this.error(KErrorCode.UNEXPECTED_CLOSING_TAG);
        if (this.match(name)) {
          this.whitespace();
          if (this.match(">")) return;
        }
        break;
      }
      if (this.match("<!--")) this.until("-->");
      else if (this.match("<!doctype") || this.match("<!DOCTYPE")) {
        nodes.push(new Node.Doctype(this.until(">").trim(), this.line));
      } else if (this.match("<")) nodes.push(this.element());
      else {
        const text = this.text();
        if (text) nodes.push(text);
      }
      this.whitespace();
    }
    if (name) this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name: name });
  }

  private element(): Node.KNode {
    const line = this.line;
    const name = this.identifier("/", ">");
    if (!name) {
      this.error(KErrorCode.EXPECTED_TAG_NAME);
    }

    const attributes = this.attributes();

    const explicit = this.match("/>");
    const self = explicit || SelfClosingTags.includes(name);
    if (!explicit && !this.match(">")) {
      this.error(KErrorCode.EXPECTED_CLOSING_BRACKET);
    }
    const children: Node.KNode[] = [];
    if (!self) this.children(children, name);
    return new Node.Element(name, attributes, children, self, line);
  }

  private attributes(): Node.Attribute[] {
    const attributes: Node.Attribute[] = [];
    while (!this.check(">") && !this.check("/>") && !this.eof()) {
      const line = this.line;
      const name = this.identifier("=", ">", "/>");
      if (!name) this.error(KErrorCode.BLANK_ATTRIBUTE_NAME);
      let value = "";
      if (this.match("=")) {
        this.whitespace();
        const quote = this.source[this.current];
        if (this.match("'") || this.match('"')) value = this.until(quote);
        else value = this.identifier(">", "/>");
        this.whitespace();
      }
      attributes.push(new Node.Attribute(name, this.decodeEntities(value), line));
    }
    return attributes;
  }

  private text(): Node.KNode {
    const start = this.current;
    const line = this.line;
    while (!this.eof() && !this.check("<")) {
      if (this.match("{{")) {
        const end = interpolationEnd(this.source, this.current, this);
        while (this.current < end + 2) this.advance();
      } else this.advance();
    }
    const raw = this.source.slice(start, this.current).trim();
    if (!raw) {
      return null;
    }
    return new Node.Text(this.decodeEntities(raw), line);
  }

  private decodeEntities(text: string): string {
    if (!text.includes("&")) return text;
    return text
      .replace(/&nbsp;/g, "\u00a0")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&amp;/g, "&"); // must be last to avoid double-decoding
  }

  private whitespace(): void {
    while ((WhiteSpaces as readonly string[]).includes(this.source[this.current])) this.advance();
  }

  private identifier(...closing: string[]): string {
    this.whitespace();
    const start = this.current;
    const atDelimiter = (char: string) => this.check(char);
    while (!(WhiteSpaces as readonly string[]).includes(this.source[this.current]) &&
           !closing.some(atDelimiter)) this.advance(closing);
    const name = this.source.slice(start, this.current).trim();
    this.whitespace();
    return name;
  }

  private until(closing: string): string {
    const start = this.current;
    while (!this.match(closing)) this.advance(closing);
    return this.source.slice(start, this.current - closing.length);
  }
}
