import type { KErrorCode } from "./error-codes";
export { KErrorCode } from "./error-codes";

export type KErrorCodeType = (typeof KErrorCode)[keyof typeof KErrorCode];

export const ErrorTemplates: Record<KErrorCodeType, (args: any) => string> = {
  "K001-1": (a) => `Root element not found: ${a.root}`,
  "K001-2": (a) => `Entry component <${a.tag}> not found in registry.`,
  
  "K002-1": () => 'Unterminated comment. Expected "*/"',
  "K002-2": (a) => `Unterminated string. Expected ${a.quote}`,
  "K002-3": (a) => `Unexpected character '${a.char}'`,

  "K003-1": (a) => `Unexpected end of file. ${a.eofError}`,
  "K003-2": () => "Unexpected closing tag",
  "K003-3": () => "Expected a tag name",
  "K003-4": () => "Expected closing tag >",
  "K003-5": (a) => `Expected </${a.name}>`,
  "K003-6": () => "Blank attribute name",
  "K003-7": (a) => `@${a.name} must be preceded by an @if or @elseif block.`,
  "K003-8": () => "Use only one of @if, @elseif or @else per element.",
  "K003-9": () => "Multiple structural directives. Nest @if and @each using <void>.",

  "K004-1": (a) => `${a.message}, unexpected token "${a.token}"`,
  "K004-2": () => "Invalid assignment target.",
  "K004-3": (a) => `Expected expression, unexpected token "${a.token}"`,
  "K004-4": (a) => `Expected a string, number or identifier as key, unexpected token ${a.token}`,

  "K005-1": (a) => `Invalid postfix target: ${a.entity}`,
  "K005-2": (a) => `Unknown binary operator ${a.operator}`,
  "K005-3": (a) => `Invalid prefix target: ${a.right}`,
  "K005-4": (a) => `Unknown unary operator ${a.operator}`,
  "K005-5": (a) => `${a.callee} is not a function`,
  "K005-6": (a) => `'${a.clazz}' is not a constructor.`,

  "K006-1": () => "Circular dependency detected in computed signal",

  "K007-1": (a) => a.message,
  "K007-2": (a) => a.message,
};

function codeSnippet(source: string, line: number, col: number): string {
  const lines = source.split("\n");
  const errorLine = line - 1;
  const start = Math.max(0, errorLine - 2);

  let result = "";
  for (let i = start; i < lines.length && i <= errorLine + 2; i++) {
    result += `\n  ${i === errorLine ? ">" : " "} | ${lines[i]}`;
    if (i === errorLine && col > 0) result += "\n" + " ".repeat(5 + col) + "^";
  }
  return result;
}

export interface KasperErrorOptions {
  line?: number;
  col?: number;
  tag?: string;
  source?: string;
}

export interface KasperDiagnostic {
  code: KErrorCodeType;
  message: string;
  file?: string;
  line?: number;
  column?: number;
  component?: string;
  tag?: string;
  directive?: string;
  hint?: string;
}

export class KasperError extends Error {
  public line?: number;
  public col?: number;
  public tagName?: string;
  public file?: string;
  public component?: string;
  public directive?: string;
  public hint?: string;
  public cause?: unknown;

  constructor(
    public code: KErrorCodeType,
    public args: any = {},
    options: KasperErrorOptions = {}
  ) {
    const { line, col, tag, source } = options;

    const isDev =
      typeof process !== "undefined"
        ? process.env.NODE_ENV !== "production"
        : (import.meta as any).env?.MODE !== "production";

    const template = ErrorTemplates[code];
    const message = template
      ? template(args)
      : (typeof args === 'string' ? args : "Unknown error");

    let text = `[${code}] ${message}`;
    if (tag) text += `\n  at <${tag}>`;
    if (line !== undefined && source) text += codeSnippet(source, line, col ?? 0);
    if (isDev) text += `\n\nSee: https://kasperjs.top/reference/errors#${code.toLowerCase().replace(".", "")}\n`;
    super(text);
    this.name = "KasperError";
    this.line = line;
    this.col = col;
    this.tagName = tag;
  }

  public toJSON(): KasperDiagnostic {
    const { code, message, file, line, col, component, tagName, directive, hint } = this;
    // Do not serialize user arguments, DOM objects or circular error causes.
    return { code: code, message: message, file: file, line: line, column: col,
      component: component, tag: tagName, directive: directive, hint: hint };
  }

  public withTag(tagName: string): this {
    if (!this.tagName) {
      this.tagName = tagName;
      this.message += `\n  at <${tagName}>`;
    }
    return this;
  }
}
