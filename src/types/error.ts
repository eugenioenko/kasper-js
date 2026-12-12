import * as codes from "./codes";

// Internal call sites import the codes directly. Signal-only consumers can
// drop this public lookup table while retaining its literal types.
export const KErrorCode = {
  ROOT_ELEMENT_NOT_FOUND: codes.ROOT_ELEMENT_NOT_FOUND,
  ENTRY_COMPONENT_NOT_FOUND: codes.ENTRY_COMPONENT_NOT_FOUND,
  UNTERMINATED_COMMENT: codes.UNTERMINATED_COMMENT,
  UNTERMINATED_STRING: codes.UNTERMINATED_STRING,
  UNEXPECTED_CHARACTER: codes.UNEXPECTED_CHARACTER,
  UNEXPECTED_EOF: codes.UNEXPECTED_EOF,
  UNEXPECTED_CLOSING_TAG: codes.UNEXPECTED_CLOSING_TAG,
  EXPECTED_TAG_NAME: codes.EXPECTED_TAG_NAME,
  EXPECTED_CLOSING_BRACKET: codes.EXPECTED_CLOSING_BRACKET,
  EXPECTED_CLOSING_TAG: codes.EXPECTED_CLOSING_TAG,
  BLANK_ATTRIBUTE_NAME: codes.BLANK_ATTRIBUTE_NAME,
  MISPLACED_CONDITIONAL: codes.MISPLACED_CONDITIONAL,
  DUPLICATE_IF: codes.DUPLICATE_IF,
  MULTIPLE_STRUCTURAL_DIRECTIVES: codes.MULTIPLE_STRUCTURAL_DIRECTIVES,
  UNEXPECTED_TOKEN: codes.UNEXPECTED_TOKEN,
  INVALID_LVALUE: codes.INVALID_LVALUE,
  EXPECTED_EXPRESSION: codes.EXPECTED_EXPRESSION,
  INVALID_DICTIONARY_KEY: codes.INVALID_DICTIONARY_KEY,
  INVALID_POSTFIX_LVALUE: codes.INVALID_POSTFIX_LVALUE,
  UNKNOWN_BINARY_OPERATOR: codes.UNKNOWN_BINARY_OPERATOR,
  INVALID_PREFIX_RVALUE: codes.INVALID_PREFIX_RVALUE,
  UNKNOWN_UNARY_OPERATOR: codes.UNKNOWN_UNARY_OPERATOR,
  NOT_A_FUNCTION: codes.NOT_A_FUNCTION,
  NOT_A_CLASS: codes.NOT_A_CLASS,
  CIRCULAR_COMPUTED: codes.CIRCULAR_COMPUTED,
  RUNTIME_ERROR: codes.RUNTIME_ERROR,
  MISSING_REQUIRED_ATTR: codes.MISSING_REQUIRED_ATTR,
} as const satisfies typeof codes;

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

function codeSnippet(source: string, line: number, col: number, context = 2): string {
  const lines = source.split("\n");
  const errorLine = line - 1;
  const start = Math.max(0, errorLine - context);
  const end = Math.min(lines.length - 1, errorLine + context);

  let result = "";
  for (let i = start; i <= end; i++) {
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

    const tagInfo = tag ? `\n  at <${tag}>` : "";
    const snippet = line !== undefined && source ? codeSnippet(source, line, col ?? 0) : "";
    const link = isDev
      ? `\n\nSee: https://kasperjs.top/reference/errors#${code.toLowerCase().replace(".", "")}\n`
      : "";

    super(`[${code}] ${message}${tagInfo}${snippet}${link}`);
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
