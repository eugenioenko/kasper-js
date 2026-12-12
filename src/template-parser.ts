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

    while (!this.eof()) {
      const node = this.node();
      if (node === null) {
        continue;
      }
      this.nodes.push(node);
    }
    this.source = "";
    return this.nodes;
  }

  private match(text: string): boolean {
    if (!this.check(text)) return false;
    this.current += text.length;
    this.col += text.length;
    return true;
  }

  private advance(eofError: string = ""): void {
    if (this.eof()) {
      this.error(KErrorCode.UNEXPECTED_EOF, { eofError: eofError });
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
    throw new KasperError(code, args, { line: this.line, col: this.col, source: this.source });
  }

  private node(): Node.KNode {
    this.whitespace();
    let node: Node.KNode;

    if (this.match("</")) {
      this.error(KErrorCode.UNEXPECTED_CLOSING_TAG);
    }

    if (this.match("<!--")) {
      node = this.comment();
    } else if (this.match("<!doctype") || this.match("<!DOCTYPE")) {
      node = this.doctype();
    } else if (this.match("<")) {
      node = this.element();
    } else {
      node = this.text();
    }

    this.whitespace();
    return node;
  }

  private comment(): null {
    while (!this.match("-->")) this.advance("Expected comment closing '-->'");
    return null;
  }

  private doctype(): Node.KNode {
    const start = this.current;
    do {
      this.advance("Expected closing doctype");
    } while (!this.match(`>`));
    const doctype = this.source.slice(start, this.current - 1).trim();
    return new Node.Doctype(doctype, this.line);
  }

  private element(): Node.KNode {
    const line = this.line;
    const name = this.identifier("/", ">");
    if (!name) {
      this.error(KErrorCode.EXPECTED_TAG_NAME);
    }

    const attributes = this.attributes();

    if (
      this.match("/>") ||
      (SelfClosingTags.includes(name) && this.match(">"))
    ) {
      return new Node.Element(name, attributes, [], true, line);
    }

    if (!this.match(">")) {
      this.error(KErrorCode.EXPECTED_CLOSING_BRACKET);
    }

    let children: Node.KNode[] = [];
    this.whitespace();
    if (!this.check("</")) {
      children = this.children(name);
    }

    this.close(name);
    return new Node.Element(name, attributes, children, false, line);
  }

  private close(name: string): void {
    if (!this.match("</")) {
      this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name: name });
    }
    if (!this.match(name)) {
      this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name: name });
    }
    this.whitespace();
    if (!this.match(">")) {
      this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name: name });
    }
  }

  private children(parent: string): Node.KNode[] {
    const children: Node.KNode[] = [];
    do {
      if (this.eof()) {
        this.error(KErrorCode.EXPECTED_CLOSING_TAG, { name: parent });
      }
      const node = this.node();
      if (node === null) {
        continue;
      }
      children.push(node);
    } while (!this.check(`</`));

    return children;
  }

  private attributes(): Node.Attribute[] {
    const attributes: Node.Attribute[] = [];
    while (!this.check(">") && !this.check("/>") && !this.eof()) {
      this.whitespace();
      const line = this.line;
      const name = this.identifier("=", ">", "/>");
      if (!name) {
        this.error(KErrorCode.BLANK_ATTRIBUTE_NAME);
      }
      this.whitespace();
      let value = "";
      if (this.match("=")) {
        this.whitespace();
        if (this.match("'")) {
          value = this.decodeEntities(this.string("'"));
        } else if (this.match('"')) {
          value = this.decodeEntities(this.string('"'));
        } else {
          value = this.decodeEntities(this.identifier(">", "/>"));
        }
      }
      this.whitespace();
      attributes.push(new Node.Attribute(name, value, line));
    }
    return attributes;
  }

  private text(): Node.KNode {
    const start = this.current;
    const line = this.line;
    let depth = 0;
    while (!this.eof()) {
      if (this.match("{{")) { depth++; continue; }
      if (depth > 0 && this.match("}}")) { depth--; continue; }
      if (depth === 0 && this.check("<")) { break; }
      this.advance();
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
    const message = `Expected closing ${closing}`;
    const atDelimiter = (char: string) => this.check(char);
    while (!(WhiteSpaces as readonly string[]).includes(this.source[this.current]) &&
           !closing.some(atDelimiter)) this.advance(message);
    const name = this.source.slice(start, this.current).trim();
    this.whitespace();
    return name;
  }

  private string(closing: string): string {
    const start = this.current;
    const message = `Expected closing ${closing}`;
    while (!this.match(closing)) this.advance(message);
    return this.source.slice(start, this.current - 1);
  }
}
