const ROOT_ELEMENT_NOT_FOUND = "K001-1";
const ENTRY_COMPONENT_NOT_FOUND = "K001-2";
const UNTERMINATED_COMMENT = "K002-1";
const UNTERMINATED_STRING = "K002-2";
const UNEXPECTED_CHARACTER = "K002-3";
const UNEXPECTED_EOF = "K003-1";
const UNEXPECTED_CLOSING_TAG = "K003-2";
const EXPECTED_TAG_NAME = "K003-3";
const EXPECTED_CLOSING_BRACKET = "K003-4";
const EXPECTED_CLOSING_TAG = "K003-5";
const BLANK_ATTRIBUTE_NAME = "K003-6";
const MISPLACED_CONDITIONAL = "K003-7";
const MULTIPLE_STRUCTURAL_DIRECTIVES = "K003-9";
const UNEXPECTED_TOKEN = "K004-1";
const INVALID_LVALUE = "K004-2";
const EXPECTED_EXPRESSION = "K004-3";
const INVALID_DICTIONARY_KEY = "K004-4";
const INVALID_POSTFIX_LVALUE = "K005-1";
const UNKNOWN_BINARY_OPERATOR = "K005-2";
const INVALID_PREFIX_RVALUE = "K005-3";
const UNKNOWN_UNARY_OPERATOR = "K005-4";
const NOT_A_FUNCTION = "K005-5";
const NOT_A_CLASS = "K005-6";
const CIRCULAR_COMPUTED = "K006-1";
const RUNTIME_ERROR = "K007-1";
const MISSING_REQUIRED_ATTR = "K007-2";
const KErrorCode = {
  // Bootstrap
  ROOT_ELEMENT_NOT_FOUND: "K001-1",
  ENTRY_COMPONENT_NOT_FOUND: "K001-2",
  // Scanner
  UNTERMINATED_COMMENT: "K002-1",
  UNTERMINATED_STRING: "K002-2",
  UNEXPECTED_CHARACTER: "K002-3",
  // Template Parser
  UNEXPECTED_EOF: "K003-1",
  UNEXPECTED_CLOSING_TAG: "K003-2",
  EXPECTED_TAG_NAME: "K003-3",
  EXPECTED_CLOSING_BRACKET: "K003-4",
  EXPECTED_CLOSING_TAG: "K003-5",
  BLANK_ATTRIBUTE_NAME: "K003-6",
  MISPLACED_CONDITIONAL: "K003-7",
  DUPLICATE_IF: "K003-8",
  MULTIPLE_STRUCTURAL_DIRECTIVES: "K003-9",
  // Expression Parser
  UNEXPECTED_TOKEN: "K004-1",
  INVALID_LVALUE: "K004-2",
  EXPECTED_EXPRESSION: "K004-3",
  INVALID_DICTIONARY_KEY: "K004-4",
  // Interpreter
  INVALID_POSTFIX_LVALUE: "K005-1",
  UNKNOWN_BINARY_OPERATOR: "K005-2",
  INVALID_PREFIX_RVALUE: "K005-3",
  UNKNOWN_UNARY_OPERATOR: "K005-4",
  NOT_A_FUNCTION: "K005-5",
  NOT_A_CLASS: "K005-6",
  // Reactivity
  CIRCULAR_COMPUTED: "K006-1",
  // Runtime
  RUNTIME_ERROR: "K007-1",
  MISSING_REQUIRED_ATTR: "K007-2"
};
const ErrorTemplates = {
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
  "K007-2": (a) => a.message
};
function codeSnippet(source, line, col) {
  const lines = source.split("\n", Math.max(0, line + 2));
  const start = Math.max(1, line - 2);
  let result = "";
  for (let i = start; i <= lines.length; i++) {
    result += `
  ${i === line ? ">" : " "} | ${lines[i - 1]}`;
    if (i === line && col > 0) result += "\n" + " ".repeat(5 + col) + "^";
  }
  return result;
}
class KasperError extends Error {
  constructor(code, args = {}, options = {}) {
    const { line, col, tag, source } = options;
    const isDev = typeof process === "undefined" || process.env?.NODE_ENV !== "production";
    const template = ErrorTemplates[code];
    const message = template ? template(args) : typeof args === "string" ? args : "Unknown error";
    let text2 = `[${code}] ${message}`;
    if (tag) text2 += `
  at <${tag}>`;
    if (line !== void 0 && source) text2 += codeSnippet(source, line, col);
    if (isDev) text2 += `

See: https://kasperjs.top/reference/errors#${code.toLowerCase().replace(".", "")}
`;
    super(text2);
    this.code = code;
    this.args = args;
    this.name = "KasperError";
    this.line = line;
    this.col = col;
    this.tagName = tag;
  }
  toJSON() {
    const { code, message, file, line, col, component, tagName, directive, hint } = this;
    return {
      code,
      message,
      file,
      line,
      column: col,
      component,
      tag: tagName,
      directive,
      hint
    };
  }
  withTag(tagName) {
    if (!this.tagName) {
      this.tagName = tagName;
      this.message += `
  at <${tagName}>`;
    }
    return this;
  }
}
class Expr {
  // tslint:disable-next-line
  constructor() {
  }
}
class ArrowFunction extends Expr {
  constructor(params, body, line) {
    super();
    this.params = params;
    this.body = body;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitArrowFunctionExpr(this);
  }
  toString() {
    return "Expr.ArrowFunction";
  }
}
class Assign extends Expr {
  constructor(name, value, line) {
    super();
    this.name = name;
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitAssignExpr(this);
  }
  toString() {
    return "Expr.Assign";
  }
}
class Binary extends Expr {
  constructor(left, operator, right, line) {
    super();
    this.left = left;
    this.operator = operator;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitBinaryExpr(this);
  }
  toString() {
    return "Expr.Binary";
  }
}
class Call extends Expr {
  constructor(callee, paren, args, line, optional = false) {
    super();
    this.callee = callee;
    this.paren = paren;
    this.args = args;
    this.line = line;
    this.optional = optional;
  }
  accept(visitor) {
    return visitor.visitCallExpr(this);
  }
  toString() {
    return "Expr.Call";
  }
}
let Debug$1 = class Debug extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitDebugExpr(this);
  }
  toString() {
    return "Expr.Debug";
  }
};
class Dictionary extends Expr {
  constructor(properties, line) {
    super();
    this.properties = properties;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitDictionaryExpr(this);
  }
  toString() {
    return "Expr.Dictionary";
  }
}
class Each extends Expr {
  constructor(name, key, iterable, line) {
    super();
    this.name = name;
    this.key = key;
    this.iterable = iterable;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitEachExpr(this);
  }
  toString() {
    return "Expr.Each";
  }
}
class Get extends Expr {
  constructor(entity, key, type, line) {
    super();
    this.entity = entity;
    this.key = key;
    this.type = type;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitGetExpr(this);
  }
  toString() {
    return "Expr.Get";
  }
}
class Grouping extends Expr {
  constructor(expression, line) {
    super();
    this.expression = expression;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitGroupingExpr(this);
  }
  toString() {
    return "Expr.Grouping";
  }
}
class Key extends Expr {
  constructor(name, line) {
    super();
    this.name = name;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitKeyExpr(this);
  }
  toString() {
    return "Expr.Key";
  }
}
class Logical extends Expr {
  constructor(left, operator, right, line) {
    super();
    this.left = left;
    this.operator = operator;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitLogicalExpr(this);
  }
  toString() {
    return "Expr.Logical";
  }
}
class List extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitListExpr(this);
  }
  toString() {
    return "Expr.List";
  }
}
class Literal extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitLiteralExpr(this);
  }
  toString() {
    return "Expr.Literal";
  }
}
let New$1 = class New extends Expr {
  constructor(clazz, args, line) {
    super();
    this.clazz = clazz;
    this.args = args;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitNewExpr(this);
  }
  toString() {
    return "Expr.New";
  }
};
class NullCoalescing extends Expr {
  constructor(left, right, line) {
    super();
    this.left = left;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitNullCoalescingExpr(this);
  }
  toString() {
    return "Expr.NullCoalescing";
  }
}
class Postfix extends Expr {
  constructor(entity, increment, line) {
    super();
    this.entity = entity;
    this.increment = increment;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitPostfixExpr(this);
  }
  toString() {
    return "Expr.Postfix";
  }
}
let Set$1 = class Set2 extends Expr {
  constructor(entity, key, value, line) {
    super();
    this.entity = entity;
    this.key = key;
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitSetExpr(this);
  }
  toString() {
    return "Expr.Set";
  }
};
let Pipeline$1 = class Pipeline extends Expr {
  constructor(left, right, line) {
    super();
    this.left = left;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitPipelineExpr(this);
  }
  toString() {
    return "Expr.Pipeline";
  }
};
class Spread extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitSpreadExpr(this);
  }
  toString() {
    return "Expr.Spread";
  }
}
let Template$1 = class Template extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitTemplateExpr(this);
  }
  toString() {
    return "Expr.Template";
  }
};
class Ternary extends Expr {
  constructor(condition, thenExpr, elseExpr, line) {
    super();
    this.condition = condition;
    this.thenExpr = thenExpr;
    this.elseExpr = elseExpr;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitTernaryExpr(this);
  }
  toString() {
    return "Expr.Ternary";
  }
}
let Typeof$1 = class Typeof extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitTypeofExpr(this);
  }
  toString() {
    return "Expr.Typeof";
  }
};
class Unary extends Expr {
  constructor(operator, right, line) {
    super();
    this.operator = operator;
    this.right = right;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitUnaryExpr(this);
  }
  toString() {
    return "Expr.Unary";
  }
}
class Variable extends Expr {
  constructor(name, line) {
    super();
    this.name = name;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitVariableExpr(this);
  }
  toString() {
    return "Expr.Variable";
  }
}
let Void$1 = class Void extends Expr {
  constructor(value, line) {
    super();
    this.value = value;
    this.line = line;
  }
  accept(visitor) {
    return visitor.visitVoidExpr(this);
  }
  toString() {
    return "Expr.Void";
  }
};
const ASSIGNMENT = 1;
const LOGICAL_OR = 2;
const LOGICAL_AND = 3;
const BITWISE_OR = 4;
const BITWISE_XOR = 5;
const EQUALITY = 6;
const RELATIONAL = 7;
const SHIFT = 8;
const ADDITIVE = 9;
const MULTIPLICATIVE = 10;
const definitions = [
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
  ["With"]
];
function precedence(type) {
  return definitions[type]?.[1] ?? 0;
}
class Token {
  constructor(type, lexeme, literal, line, col) {
    this.name = definitions[type]?.[0];
    this.type = type;
    this.lexeme = lexeme;
    this.literal = literal;
    this.line = line;
    this.col = col;
  }
  toString() {
    return `[(${this.line}):"${this.lexeme}"]`;
  }
}
const WhiteSpaces = [" ", "\n", "	", "\r"];
const SelfClosingTags = [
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
  "wbr"
];
const Eof = 0;
const Caret = 4;
const Comma = 5;
const Dollar = 6;
const Dot = 7;
const LeftBrace = 9;
const LeftBracket = 10;
const LeftParen = 11;
const Percent = 12;
const Pipe = 13;
const RightBrace = 14;
const RightBracket = 15;
const RightParen = 16;
const Semicolon = 17;
const Slash = 18;
const Star = 19;
const Arrow = 20;
const Bang = 21;
const BangEqual = 22;
const BangEqualEqual = 23;
const Colon = 24;
const Equal = 25;
const EqualEqual = 26;
const EqualEqualEqual = 27;
const Greater = 28;
const GreaterEqual = 29;
const Less = 30;
const LessEqual = 31;
const Minus = 32;
const MinusEqual = 33;
const MinusMinus = 34;
const PercentEqual = 35;
const Plus = 36;
const PlusEqual = 37;
const PlusPlus = 38;
const Question = 39;
const QuestionDot = 40;
const QuestionQuestion = 41;
const SlashEqual = 42;
const StarEqual = 43;
const DotDotDot = 45;
const Identifier = 47;
const Template2 = 48;
const String$1 = 49;
const Number$1 = 50;
const LeftShift = 51;
const RightShift = 52;
const Pipeline2 = 53;
const Tilde = 54;
const And = 55;
const Debug2 = 57;
const False = 58;
const In = 59;
const Instanceof = 60;
const New2 = 61;
const Null = 62;
const Undefined = 63;
const Of = 64;
const Or = 65;
const True = 66;
const Typeof2 = 67;
const Void2 = 68;
const With = 69;
const prefix = /* @__PURE__ */ new Set([
  Typeof2,
  Minus,
  Bang,
  Tilde,
  Dollar,
  PlusPlus,
  MinusMinus
]);
class ExpressionParser {
  parse(tokens, source = "") {
    this.current = 0;
    this.tokens = tokens;
    this.source = source;
    const expressions = [];
    while (this.peek().type !== Eof) {
      expressions.push(this.expression());
    }
    return expressions;
  }
  match(type) {
    if (this.peek().type === type) return this.advance();
  }
  advance() {
    const token = this.peek();
    if (token.type !== Eof) this.current++;
    return token;
  }
  peek() {
    return this.tokens[this.current];
  }
  previous() {
    return this.tokens[this.current - 1];
  }
  consume(type, message) {
    const token = this.peek();
    if (token.type === type) return this.advance();
    return this.error(UNEXPECTED_TOKEN, token, { message, token: token.lexeme });
  }
  error(code, token, args = {}) {
    throw new KasperError(code, args, { line: token.line, col: token.col, source: this.source });
  }
  foreach(tokens, source = "") {
    this.source = source;
    this.current = 0;
    this.tokens = tokens;
    const name = this.consume(Identifier, "Expected an @each variable");
    const key = this.match(With) ? this.consume(Identifier, 'Expected a name after "with"') : null;
    this.consume(Of, 'Expected "of" in @each');
    const iterable = this.expression();
    this.consume(Eof, "Expected end of @each");
    return new Each(name, key, iterable, name.line);
  }
  expression() {
    const expression = this.assignment();
    while (this.match(Semicolon)) {
    }
    return expression;
  }
  assignment() {
    const expr = this.pipeline();
    if (precedence(this.peek().type) === ASSIGNMENT) {
      const operator = this.advance();
      const right = this.assignment();
      const value = operator.type === Equal ? right : new Binary(expr, operator, right, operator.line);
      if (expr instanceof Variable) return new Assign(expr.name, value, expr.line);
      if (expr instanceof Get) return new Set$1(expr.entity, expr.key, value, expr.line);
      this.error(INVALID_LVALUE, operator);
    }
    return expr;
  }
  pipeline() {
    let expr = this.ternary();
    while (this.match(Pipeline2)) {
      const right = this.ternary();
      expr = new Pipeline$1(expr, right, expr.line);
    }
    return expr;
  }
  ternary() {
    const expr = this.nullCoalescing();
    if (this.match(Question)) {
      const thenExpr = this.ternary();
      this.consume(Colon, `Expected ":" after ternary ? expression`);
      const elseExpr = this.ternary();
      return new Ternary(expr, thenExpr, elseExpr, expr.line);
    }
    return expr;
  }
  nullCoalescing() {
    const expr = this.binary();
    if (this.match(QuestionQuestion)) {
      const rightExpr = this.nullCoalescing();
      return new NullCoalescing(expr, rightExpr, expr.line);
    }
    return expr;
  }
  // Binary operators associate to the left.
  binary(min = ASSIGNMENT + 1) {
    let left = this.unary();
    while (true) {
      const rank = precedence(this.peek().type);
      if (rank < min) return left;
      const operator = this.advance();
      const right = this.binary(rank + 1);
      const Node2 = operator.type === And || operator.type === Or ? Logical : Binary;
      left = new Node2(left, operator, right, operator.line);
    }
  }
  unary() {
    if (prefix.has(this.peek().type)) {
      const operator = this.advance();
      const right = this.unary();
      return operator.type === Typeof2 ? new Typeof$1(right, operator.line) : new Unary(operator, right, operator.line);
    }
    const expr = this.call();
    const postfix = this.match(PlusPlus) ?? this.match(MinusMinus);
    return postfix ? new Postfix(expr, postfix.type === PlusPlus ? 1 : -1, expr.line) : expr;
  }
  call() {
    let construct = this.match(New2);
    let expr = this.primary();
    while (true) {
      const optional = this.match(QuestionDot);
      if (this.match(LeftParen)) {
        const args = this.entries(RightParen, 'Expected ")" after arguments');
        const close = this.previous();
        expr = construct ? new New$1(expr, args, construct.line) : new Call(expr, close, args, close.line, !!optional);
        construct = void 0;
      } else if (this.match(LeftBracket)) {
        const operator = optional ?? this.previous();
        const key = this.expression();
        this.consume(RightBracket, 'Expected "]" after an index');
        expr = new Get(expr, key, operator.type, operator.line);
      } else if (optional || this.match(Dot)) {
        const operator = this.previous();
        const name = this.propertyName() ? this.advance() : this.consume(Identifier, "Expect property name after '.'");
        expr = new Get(expr, new Key(name, name.line), operator.type, name.line);
      } else {
        return construct ? new New$1(expr, [], construct.line) : expr;
      }
    }
  }
  // Restore the opening position when the parentheses are a grouping.
  arrowParams() {
    const start = this.current;
    const params = [];
    if (this.peek().type !== RightParen) {
      do {
        const param = this.match(Identifier);
        if (!param) {
          this.current = start;
          return;
        }
        params.push(param);
      } while (this.match(Comma));
    }
    if (this.match(RightParen) && this.match(Arrow)) return params;
    this.current = start;
  }
  // Calls, lists and dictionaries share separator and spread syntax.
  entries(close, message) {
    const values = [];
    if (this.peek().type !== close) {
      do {
        if (this.match(DotDotDot)) {
          values.push(new Spread(this.expression(), this.previous().line));
        } else if (close === RightBrace) {
          const key = this.propertyKey();
          const value = this.match(Colon) ? this.expression() : new Variable(key, key.line);
          values.push(new Set$1(null, new Key(key, key.line), value, key.line));
        } else values.push(this.expression());
      } while (this.match(Comma));
    }
    this.consume(close, message);
    return values;
  }
  propertyName() {
    const token = this.peek();
    return token.type === Identifier || token.type >= And && token.literal != null;
  }
  primary() {
    const token = this.advance();
    const line = token.line;
    switch (token.type) {
      case False:
        return new Literal(false, line);
      case True:
        return new Literal(true, line);
      case Null:
        return new Literal(null, line);
      case Undefined:
        return new Literal(void 0, line);
      case Number$1:
      case String$1:
        return new Literal(token.literal, line);
      case Template2:
        return new Template$1(token.literal, line);
      case Identifier:
        if (this.match(Arrow)) return new ArrowFunction([token], this.expression(), line);
        return new Variable(token, line);
      case LeftParen: {
        const params = this.arrowParams();
        if (params) return new ArrowFunction(params, this.expression(), this.previous().line);
        const expr = this.expression();
        this.consume(RightParen, 'Expected ")" after expression');
        return new Grouping(expr, expr.line);
      }
      case LeftBrace:
        return this.dictionary();
      case LeftBracket: {
        const values = this.entries(RightBracket, 'Expected "]" after array');
        return new List(values, values.length ? line : this.previous().line);
      }
      case Void2:
        return new Void$1(this.expression(), this.previous().line);
      case Debug2:
        return new Debug$1(this.expression(), this.previous().line);
      default:
        return this.error(EXPECTED_EXPRESSION, token, { token: token.lexeme });
    }
  }
  dictionary() {
    const line = this.previous().line;
    const properties = this.entries(RightBrace, 'Expected "}" after object');
    return new Dictionary(properties, properties.length ? line : this.previous().line);
  }
  propertyKey() {
    const key = this.peek();
    const named = this.propertyName() && this.tokens[this.current + 1].type === Colon;
    if (!named && key.type !== Identifier && key.type !== String$1 && key.type !== Number$1) {
      this.error(INVALID_DICTIONARY_KEY, key, { token: key.lexeme });
    }
    return this.advance();
  }
}
function commentEnd(text2, slash) {
  const kind = text2[slash + 1];
  if (kind !== "/" && kind !== "*") return 0;
  const line = kind === "/";
  const end = text2.indexOf(line ? "\n" : "*/", slash + 2);
  return end < 0 ? line ? text2.length : -1 : end + (line ? 1 : 2);
}
function interpolationEnd(text2, start, raw) {
  let depth = 0, quote = "";
  for (let i = start; i < text2.length; i++) {
    let c = text2[i];
    if (raw && c === "&") {
      if (text2.startsWith("&quot;", i)) c = '"';
      if (text2.startsWith("&apos;", i)) c = "'";
    }
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'" || c === "`") quote = c;
    else if (c === "{") depth++;
    else if (c === "}") {
      if (depth) depth--;
      else if (text2[start - 2] === "$" || text2[i + 1] === "}") return i;
    } else if (c === "/") {
      const end = commentEnd(text2, i);
      if (end < 0) throw new KasperError(UNTERMINATED_COMMENT, {}, raw);
      if (end) i = end - 1;
    }
  }
  if (quote) throw new KasperError(UNTERMINATED_STRING, { quote }, raw);
  throw new KasperError(UNEXPECTED_EOF, { eofError: "Unclosed interpolation" }, raw);
}
const descriptor = Object.getOwnPropertyDescriptor;
function isDigit(char) {
  return char >= "0" && char <= "9";
}
function isAlpha(char) {
  return char >= "a" && char <= "z" || char >= "A" && char <= "Z" || char === "$" || char === "_";
}
function isAlphaNumeric(char) {
  return isAlpha(char) || isDigit(char);
}
function lookupTables() {
  const words = /* @__PURE__ */ Object.create(null);
  const root = [];
  definitions.forEach(([name, , ...symbols], index) => {
    var _a;
    const type = index;
    if (type >= And) words[name.toLowerCase()] = type;
    for (const symbol of symbols) {
      let node = root;
      for (const char of symbol) {
        node = node[_a = char.charCodeAt(0)] ?? (node[_a] = []);
      }
      node.type = type;
    }
  });
  return { words, operators: root };
}
const tables = /* @__PURE__ */ lookupTables();
const number = /\d+(?:\.\d+)?(?:[eE][+-]?\d*)?/y;
class Scanner {
  scan(source) {
    this.source = source;
    const tokens = [];
    this.tokens = tokens;
    let current = 0, line = 1, lineStart = 0;
    while (current < source.length) {
      const start = current;
      const char = source[current++];
      if (char === "\n") {
        line++;
        lineStart = current;
        continue;
      }
      if (char === " " || char === "	" || char === "\r") continue;
      const comment = char === "/" && commentEnd(source, start);
      let type, text2, literal = null;
      if (comment || char === "'" || char === '"' || char === "`") {
        const end = comment || source.indexOf(char, current);
        while (current < (end < 0 ? source.length : end)) {
          if (source[current++] === "\n") {
            line++;
            lineStart = current;
          }
        }
        if (end < 0) {
          const location = { source, line, col: current - lineStart + 1 };
          if (comment) throw new KasperError(UNTERMINATED_COMMENT, {}, location);
          throw new KasperError(UNTERMINATED_STRING, { quote: char }, location);
        }
        if (comment) continue;
        type = char === "`" ? Template2 : String$1;
        current++;
        text2 = source.slice(start, current);
        literal = text2.slice(1, -1);
      } else if (isAlpha(char)) {
        while (isAlphaNumeric(source.charAt(current))) current++;
        text2 = source.slice(start, current);
        type = tables.words[text2.toLowerCase()] ?? Identifier;
        literal = text2;
      } else if (isDigit(char)) {
        number.lastIndex = start;
        number.test(source);
        current = number.lastIndex;
        text2 = source.slice(start, current);
        type = Number$1;
        literal = Number(text2);
      } else {
        let op = tables.operators[char.charCodeAt(0)];
        if (!op) {
          throw new KasperError(
            UNEXPECTED_CHARACTER,
            { char },
            { source, line, col: current - lineStart + 1 }
          );
        }
        while (op.length) {
          const longer = op[source.charCodeAt(current)];
          if (!longer) break;
          current++;
          op = longer;
        }
        type = op.type;
        text2 = source.slice(start, current);
      }
      tokens.push(new Token(type, text2, literal, line, current - lineStart + 1));
    }
    tokens.push(new Token(Eof, "", null, line, 0));
    return tokens;
  }
}
function abortOwner(owner) {
  if (!owner) return;
  const reason = new DOMException("Operation aborted", "AbortError");
  try {
    void reason.stack;
  } catch {
  }
  owner.abort(reason);
}
function onAbort(signal2, stop) {
  if (signal2?.aborted) stop();
  else signal2?.addEventListener("abort", stop, { once: true });
}
let globalHandler = null;
function normalize(error2) {
  try {
    return error2 instanceof Error ? error2 : new Error(String(error2));
  } catch {
    return new Error("Unknown error");
  }
}
const handlers = /* @__PURE__ */ new WeakMap();
function weak(owner) {
  return typeof WeakRef !== "undefined" && new WeakRef(owner);
}
function reject(ref, error2) {
  const owner = ref.deref();
  if (owner) handlers.get(owner)?.get(ref)?.(error2);
}
async function settle(result, report) {
  try {
    await result;
  } catch (error2) {
    report(error2);
  }
}
function renderFailure(owner, error2) {
  handleError(error2, "render", owner);
}
function observeResult(result, owner, report) {
  if (!result || typeof result !== "object" && typeof result !== "function") return;
  try {
    if (!(result instanceof Promise)) {
      const then = result.then;
      if (typeof then !== "function") return;
      result = Promise.resolve({ then: Function.prototype.bind.call(then, result) });
    }
  } catch (error2) {
    result = Promise.reject(error2);
  }
  report ?? (report = renderFailure.bind(null, owner));
  const ref = owner && weak(owner);
  if (ref) {
    let pending2 = handlers.get(owner);
    if (!pending2) handlers.set(owner, pending2 = /* @__PURE__ */ new WeakMap());
    pending2.set(ref, report);
    report = reject.bind(null, ref);
  }
  void settle(result, report);
}
function runTask(instance, task) {
  try {
    observeResult(typeof task === "function" ? task() : instance[task]?.(), instance);
  } catch (error2) {
    handleError(error2, "render", instance);
  }
}
function handleError(error2, phase, component) {
  const err = normalize(error2);
  const log = () => {
    try {
      console.error(`[Kasper] Error during ${phase}:`, err);
    } catch {
    }
  };
  const fallback = () => {
    try {
      const handler = component?.transpiler?.onError ?? globalHandler;
      if (handler) return observeResult(handler(err, { component, phase }), component, log);
    } catch {
    }
    log();
  };
  try {
    const local = component?.onError;
    if (typeof local === "function") return observeResult(Reflect.apply(local, component, [err, phase]), component, fallback);
  } catch {
  }
  fallback();
}
function isQueued(run) {
  return run?.cause !== void 0;
}
let activeEffect;
function retainDependencies() {
  if (activeEffect) activeEffect.cursor = activeEffect.deps.length;
}
function trim(observer, length) {
  while (observer.deps.length > length) observer.deps.pop().unsubscribe(observer);
}
function untracked(fn) {
  const parent = activeEffect;
  activeEffect = void 0;
  try {
    return fn();
  } finally {
    activeEffect = parent;
  }
}
let batchDepth = 0;
let flushing = false;
const computedQueue = [];
let generation = 1;
let markIndex = 0;
let nesting = 0;
let limit;
let settlement = 0;
let failure;
const effects = [];
const notifications = [];
let cause = null;
let destinations;
let runs;
let watcher;
let blocked;
function firstWrite(target, link, history2) {
  let first;
  let middle = link, step = false;
  for (; link && !history2?.has(link); link = link.parent) {
    if (link.target === target) first = link;
    if (step) middle = middle.parent;
    step = !step;
  }
  if (!first) history2?.add(middle);
  return first;
}
function traceWrite(target) {
  if (!flushing && !nesting) return null;
  const link = { target, parent: cause };
  if (!cause || destinations?.target === target || destinations?.others?.has(target)) return link;
  runs ?? (runs = /* @__PURE__ */ new Map());
  const history2 = runs.get(target) ?? 0;
  if (typeof history2 === "number") {
    runs.set(target, history2 < 99 ? history2 + 1 : /* @__PURE__ */ new WeakSet());
  } else {
    const first = firstWrite(target, cause, history2);
    if (first && (first.replays = (first.replays ?? 0) + 1) >= 100) {
      if (watcher) (blocked ?? (blocked = /* @__PURE__ */ new Map())).set(watcher, first);
      throw Error("Recursive signal update limit exceeded");
    }
  }
  if (!destinations) destinations = link;
  else (destinations.others ?? (destinations.others = /* @__PURE__ */ new Set())).add(target);
  return link;
}
function dispatch(run) {
  watcher = destinations = void 0;
  cause = run.cause;
  run.cause = void 0;
  try {
    run();
  } catch (error2) {
    failure ?? (failure = { error: error2 });
  }
}
function flush$1() {
  if (batchDepth || flushing) return;
  flushing = true;
  const parent = activeEffect;
  activeEffect = void 0;
  let effectIndex = 0, index = 0;
  try {
    while (true) {
      if (computedQueue.length) ComputedSignal.settle();
      if (effectIndex < effects.length) {
        dispatch(effects[effectIndex++]);
      } else if (index < notifications.length) {
        try {
          notifications[index++]();
        } catch (error2) {
          watcherError(error2);
        }
      } else break;
    }
  } finally {
    cause = null;
    watcher = destinations = runs = blocked = void 0;
    effects.length = notifications.length = 0;
    activeEffect = parent;
    flushing = false;
  }
  if (failure) {
    const { error: error2 } = failure;
    failure = void 0;
    throw error2;
  }
}
function watcherError(error2) {
  handleError(error2, "watcher");
}
class Signal {
  constructor(initialValue) {
    this.subscribers = void 0;
    this._value = initialValue;
  }
  track() {
    const observer = activeEffect;
    if (!observer || observer.stopped) return;
    if (observer.deps[observer.cursor] !== this) {
      const index = this.subscribers?.get(observer);
      if (index !== void 0 && index < observer.cursor) return;
      if (!observer.deps.length) observer.deps = [this];
      else {
        trim(observer, observer.cursor);
        observer.deps.push(this);
      }
      (this.subscribers ?? (this.subscribers = /* @__PURE__ */ new Map())).set(observer, observer.cursor);
    }
    observer.cursor++;
  }
  get value() {
    this.track();
    return this._value;
  }
  notify(markOnly = false, source = cause) {
    if (!this.subscribers) return;
    for (const [sub, index] of this.subscribers) {
      if (index >= sub.cursor) continue;
      const item = sub.derived;
      if (markOnly) {
        if (!item || item.marked === generation) continue;
      } else {
        if (isQueued(sub)) continue;
        sub.cause = source;
      }
      if (item) {
        item.marked = generation;
        computedQueue.push(item);
      } else effects.push(sub);
    }
  }
  set value(newValue) {
    if (this._value !== newValue) {
      if (!this.subscribers && !this.watchers) {
        this._value = newValue;
        return;
      }
      let source = cause;
      if (this.writable) {
        if (activeEffect?.derived && (this.subscribers?.get(activeEffect) ?? Infinity) < activeEffect.cursor) {
          throw new KasperError(CIRCULAR_COMPUTED);
        }
        source = traceWrite(this);
        if (!source && this.watchers) source = { target: this, parent: null };
      }
      const oldValue = this._value;
      this._value = newValue;
      this.notify(false, source);
      if (this.watchers) for (const fn of this.watchers) {
        notifications.push(() => {
          const loop = blocked?.get(fn);
          if (loop && firstWrite(loop.target, source) === loop) return;
          watcher = fn;
          destinations = void 0;
          cause = source;
          fn(newValue, oldValue);
        });
      }
      flush$1();
    }
  }
  onChange(fn, options) {
    let abort = options?.signal;
    let source = this;
    const watch2 = (value, old) => {
      if (source && !abort?.aborted) observeResult(fn(value, old), void 0, watcherError);
    };
    (this.watchers ?? (this.watchers = /* @__PURE__ */ new Set())).add(watch2);
    const stop = () => {
      if (!source) return;
      source.watchers.delete(watch2);
      if (!source.watchers.size) source.watchers = void 0;
      abort?.removeEventListener("abort", stop);
      source = fn = abort = void 0;
    };
    onAbort(abort, stop);
    return stop;
  }
  unsubscribe(fn) {
    if (this.subscribers?.delete(fn) && !this.subscribers.size) this.subscribers = void 0;
  }
  get writable() {
    return true;
  }
  toString() {
    return String(this.value);
  }
  peek() {
    return this._value;
  }
}
class ComputedSignal extends Signal {
  constructor(fn, options) {
    super(void 0);
    this.marked = 0;
    observe(fn, options?.signal, this);
  }
  get writable() {
    return false;
  }
  compute(fn) {
    try {
      const next = fn();
      if (limit) throw limit;
      if (this.pass === settlement) this.inputs(true);
      this.pass = settlement;
      if (this.failure && next === this._value) this.notify();
      this.failure = void 0;
      super.value = next;
    } catch (error2) {
      if (!limit && this.failure?.pass !== settlement) this.notify();
      this.failure = { error: limit ?? error2, pass: limit ? -1 : settlement };
      throw this.failure.error;
    }
  }
  // Pull only marked inputs during a batch. For a cycle check, follow
  // all current reads and ignore the untrimmed tail of older dependencies.
  inputs(checkCycle) {
    const seen = /* @__PURE__ */ new Set([this]);
    for (const { run } of seen) {
      for (let i = 0; i < run.cursor; i++) {
        const input = run.deps[i];
        if (checkCycle && input === this) throw new KasperError(CIRCULAR_COMPUTED);
        if (input instanceof ComputedSignal && (checkCycle || input.marked === generation)) seen.add(input);
      }
    }
    return seen;
  }
  // Drain only derived values. A read inside a batch must not release pending
  // effects or watchers. Iteration includes new work appended by earlier items.
  static settle(target) {
    while (markIndex < computedQueue.length) computedQueue[markIndex++].notify(true);
    if (target && target.marked !== generation) return;
    const needed = target?.inputs();
    settlement++;
    for (const item of computedQueue) {
      if (!isQueued(item.run) || needed && !needed.has(item)) continue;
      item.refresh();
    }
    if (!target) {
      markIndex = computedQueue.length = 0;
      generation++;
    }
  }
  // Walk potentially stale inputs without using the JavaScript call stack.
  // As soon as an input changes, run the callback. Its new branch decides
  // which edges are still live and whether there is a real cycle.
  validate() {
    const path = [{ node: this, index: 0 }];
    while (path.length) {
      const frame = path[path.length - 1];
      const node = frame.node;
      if (!isQueued(node.run) && frame.index < node.run.deps.length) {
        const input = node.run.deps[frame.index++];
        if (input instanceof ComputedSignal) {
          if (input.run.running) node.run.cause = null;
          else if (input.marked === generation) {
            input.marked = 0;
            path.push({ node: input, index: 0 });
          }
        }
        continue;
      }
      path.pop();
      const parent = path[path.length - 1]?.node;
      if (parent && isQueued(node.run)) {
        node.refresh();
        if (node.failure && !isQueued(parent.run)) parent.run.cause = null;
      }
    }
  }
  refresh() {
    const run = this.run;
    if (!isQueued(run)) {
      this.marked = 0;
      this.validate();
      if (!isQueued(run)) return;
    }
    if (nesting >= 512) {
      const error2 = limit = Error("Nested computed read limit exceeded");
      this.failure = { error: error2, pass: -1 };
      return;
    }
    this.marked = 0;
    const previous = cause, previousWatcher = watcher;
    const previousDestinations = destinations;
    nesting++;
    try {
      dispatch(run);
    } finally {
      nesting--;
      if (!nesting) limit = void 0;
      cause = previous;
      watcher = previousWatcher;
      destinations = previousDestinations;
    }
  }
  peek() {
    if (this.run.running) throw new KasperError(CIRCULAR_COMPUTED);
    if (computedQueue.length) {
      if (!nesting) ComputedSignal.settle(this);
      else if (this.marked === generation) this.refresh();
    }
    if (this.failure) {
      if (nesting && this.failure.pass < 0) limit = this.failure.error;
      throw this.failure.error;
    }
    return this._value;
  }
  get value() {
    try {
      return this.peek();
    } finally {
      this.track();
    }
  }
  set value(_v) {
  }
}
function effect(fn, options) {
  return observe(fn, options?.signal);
}
function observe(fn, abort, derived) {
  const observer = () => {
    if (observer.stopped || abort?.aborted || isQueued(observer)) return;
    if (observer.running) throw Error("Recursive effect");
    observer.cursor = 0;
    observer.running = true;
    const parent = activeEffect;
    activeEffect = observer;
    try {
      if (derived) return derived.compute(fn);
      const result = fn();
      if (result) {
        activeEffect = void 0;
        observeResult(result, void 0, watcherError);
      }
    } finally {
      observer.running = false;
      activeEffect = parent;
      trim(observer, observer.cursor);
    }
  };
  observer.deps = [];
  observer.derived = derived;
  if (derived) derived.run = observer;
  const stop = () => {
    observer.stopped = true;
    fn = void 0;
    trim(observer, 0);
    abort?.removeEventListener("abort", stop);
    abort = void 0;
  };
  stop.run = observer;
  onAbort(abort, stop);
  try {
    observer();
  } catch (error2) {
    stop();
    throw error2;
  }
  return stop;
}
function signal(initialValue) {
  return new Signal(initialValue);
}
function watch(sig, fn, options) {
  return sig.onChange(fn, options);
}
function batch(fn) {
  batchDepth++;
  try {
    fn();
  } finally {
    batchDepth--;
    flush$1();
  }
}
function computed(fn, options) {
  return new ComputedSignal(fn, options);
}
const locals = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.create(null));
const keyedArgs = /* @__PURE__ */ new WeakMap();
class Scope {
  constructor(parent, entity, keyed = parent?.keyed ?? false) {
    this.keyed = keyed;
    this.parent = parent ?? null;
    this.caller = parent?.caller;
    this.init(entity);
  }
  init(entity) {
    this.values = entity ?? (this.parent ? Object.create(locals) : {});
  }
  target(_name) {
    return this.values;
  }
  set(name, value) {
    this.target(name)[name] = value;
  }
  get(key) {
    const value = this.values[key];
    if (value !== void 0) return value;
    const imported2 = this.values.constructor?.$imports?.[key];
    if (imported2 !== void 0) return imported2;
    return this.parent ? this.parent.get(key) : window[key];
  }
}
class LocalScope extends Scope {
  get(key) {
    return key in this.values ? this.values[key] : this.parent.get(key);
  }
}
class CallbackScope extends LocalScope {
  target(name) {
    return assignmentTarget(this, name) ?? this.values;
  }
}
function assignmentTarget(scope, name) {
  for (; scope; scope = scope.parent) {
    const values = scope.values;
    if (name === "__proto__" ? descriptor(values, name) : name in values) return values;
    if (!(scope instanceof LocalScope) && "$instance" in values) {
      const imports = values.constructor?.$imports;
      if (imports && descriptor(imports, name)?.value instanceof Signal) return imports;
      break;
    }
  }
}
const skipped = Symbol();
const unwrap = (value) => value === skipped ? void 0 : value;
function record(enabled, expr, result) {
  if (enabled) expr.result = result;
  return result;
}
class Interpreter {
  // Cached trees must never retain component instances or event objects.
  constructor(recordResults = true) {
    this.recordResults = recordResults;
    this.scope = new Scope();
    this.scanner = new Scanner();
    this.parser = new ExpressionParser();
  }
  /** Evaluate one expression. A continuous member/call chain resolves as a unit. */
  evaluate(expr) {
    const result = expr.accept(this);
    if (this.recordResults) expr.result = result;
    return result;
  }
  read(value, _key) {
    return value;
  }
  // A binding or component argument can pass a live reference. Operators
  // consume its value instead. Standalone interpreters keep ordinary JS reads.
  raw(expr) {
    return this.evaluate(expr);
  }
  member(expr, ref) {
    const receiver = this.receiver(expr);
    if (receiver === skipped || receiver == null && expr.type === QuestionDot) return skipped;
    if (ref) ref.receiver = receiver;
    return receiver[this.evaluate(expr.key)];
  }
  // Resolve before evaluating a computed key so optional access can skip it.
  receiver(expr) {
    const object = expr.entity instanceof Variable ? this.raw(expr.entity) : this.chain(expr.entity);
    return this.read(object, expr.key);
  }
  chain(expr, ref) {
    let value;
    if (expr instanceof Get) {
      value = this.member(expr, ref);
    } else if (expr instanceof Call) {
      value = this.invoke(expr);
    } else if (ref && expr instanceof Grouping) {
      value = unwrap(this.chain(expr.expression, ref));
    } else {
      return this.raw(expr);
    }
    record(this.recordResults, expr, unwrap(value));
    return value;
  }
  invoke({ callee: target, args, optional }, initial) {
    const ref = {};
    const fn = this.read(this.chain(target, ref));
    if (fn === skipped || optional && fn == null) return skipped;
    const values = this.values(args, initial);
    if (typeof fn !== "function") {
      const name = target instanceof Variable ? target.name.lexeme : void 0;
      this.error(NOT_A_FUNCTION, { callee: name ?? fn, name }, target.line);
    }
    return Reflect.apply(fn, ref.receiver, values);
  }
  visitPipelineExpr(expr) {
    const args = [this.evaluate(expr.left)];
    const right = expr.right;
    return unwrap(this.invoke(right instanceof Call ? right : { callee: right, args: [], optional: false }, args));
  }
  visitArrowFunctionExpr(expr) {
    const capturedScope = this.scope;
    return (...args) => {
      const prev = this.scope;
      const locals2 = new CallbackScope(capturedScope);
      for (let i = 0; i < expr.params.length; i++) {
        locals2.values[expr.params[i].lexeme] = args[i];
      }
      this.scope = locals2;
      try {
        return this.evaluate(expr.body);
      } finally {
        this.scope = prev;
      }
    };
  }
  error(code, args = {}, line, col) {
    throw new KasperError(code, args, { line, col });
  }
  visitVariableExpr(expr) {
    return this.scope.get(expr.name.lexeme);
  }
  visitAssignExpr(expr) {
    if (!(this.scope instanceof CallbackScope)) {
      const value = this.raw(expr.value);
      this.scope.set(expr.name.lexeme, value);
      return value;
    }
    return this.assign(expr);
  }
  visitKeyExpr(expr) {
    return expr.name.literal;
  }
  visitGetExpr(expr) {
    return unwrap(this.member(expr));
  }
  visitSetExpr(expr) {
    return this.assign(expr);
  }
  // Resolve the target once, even for items[cursor++] += n. A plain
  // assignment must not invoke an arbitrary getter to discover its type.
  target(expr) {
    if (expr instanceof Variable || expr instanceof Assign) {
      const key = expr.name.lexeme;
      return this.destination(this.scope.target(key), key);
    }
    return this.destination(this.receiver(expr), this.evaluate(expr.key));
  }
  destination(object, key) {
    return { object, key };
  }
  assign(expr) {
    const { object, key } = this.target(expr);
    const rhs = expr.value;
    if (rhs instanceof Binary && precedence(rhs.operator.type) === ASSIGNMENT) {
      const left = record(this.recordResults, rhs.left, object[key]);
      return object[key] = record(this.recordResults, rhs, this.binary(rhs, left));
    }
    return object[key] = this.evaluate(rhs);
  }
  update(target, increment, prefix2) {
    if (!(target instanceof Variable || target instanceof Get)) {
      return prefix2 ? this.error(INVALID_PREFIX_RVALUE, { right: target }, target.line) : this.error(INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
    }
    const { object, key } = this.target(target);
    let value = record(this.recordResults, target, object[key]);
    const previous = increment === 1 ? value++ : value--;
    object[key] = value;
    return prefix2 ? value : previous;
  }
  visitPostfixExpr(expr) {
    return this.update(expr.entity, expr.increment, false);
  }
  values(expressions, values = []) {
    for (const expr of expressions) {
      if (expr instanceof Spread) values.push(...this.evaluate(expr.value));
      else values.push(this.evaluate(expr));
    }
    return values;
  }
  visitListExpr(expr) {
    return this.values(expr.value);
  }
  visitSpreadExpr(expr) {
    return this.evaluate(expr.value);
  }
  templateParse(source, each = false) {
    const tokens = this.scanner.scan(source);
    return each ? [this.parser.foreach(tokens, source)] : this.parser.parse(tokens, source);
  }
  static interpolate(text2, resolve, literal = false) {
    const open = literal ? /\{\{|\$\{(?!\{)/g : /\{\{/g;
    let result = "", cursor = 0;
    while (open.test(text2)) {
      const start = open.lastIndex;
      const end = interpolationEnd(text2, start);
      if (end === start) continue;
      result += text2.slice(cursor, start - 2) + resolve(text2.slice(start, end), start);
      cursor = open.lastIndex = end + (text2[start - 2] === "$" ? 1 : 2);
    }
    return result + text2.slice(cursor);
  }
  interpolateTemplate(text2, literal = false) {
    return Interpreter.interpolate(text2, (source) => {
      let result = "";
      for (const expression of this.templateParse(source)) result += String(this.evaluate(expression));
      return result;
    }, literal);
  }
  visitTemplateExpr(expr) {
    return this.interpolateTemplate(expr.value, true);
  }
  visitBinaryExpr(expr) {
    return this.binary(expr, this.evaluate(expr.left));
  }
  binary(expr, left) {
    const right = this.evaluate(expr.right);
    switch (expr.operator.type) {
      case Minus:
      case MinusEqual:
        return left - right;
      case Slash:
      case SlashEqual:
        return left / right;
      case Star:
      case StarEqual:
        return left * right;
      case Percent:
      case PercentEqual:
        return left % right;
      case Plus:
      case PlusEqual:
        return left + right;
      case Pipe:
        return left | right;
      case Caret:
        return left ^ right;
      case Greater:
        return left > right;
      case GreaterEqual:
        return left >= right;
      case Less:
        return left < right;
      case LessEqual:
        return left <= right;
      case EqualEqual:
      case EqualEqualEqual:
        return left === right;
      case BangEqual:
      case BangEqualEqual:
        return left !== right;
      case Instanceof:
        return left instanceof right;
      case In:
        return left in right;
      case LeftShift:
        return left << right;
      case RightShift:
        return left >> right;
      default:
        this.error(UNKNOWN_BINARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null;
    }
  }
  visitLogicalExpr(expr) {
    const left = this.raw(expr.left);
    const useLeft = expr.operator.type === Or ? this.read(left) : !this.read(left);
    return useLeft ? left : this.raw(expr.right);
  }
  visitTernaryExpr(expr) {
    return this.raw(this.evaluate(expr.condition) ? expr.thenExpr : expr.elseExpr);
  }
  visitNullCoalescingExpr(expr) {
    const left = this.raw(expr.left);
    return this.read(left) == null ? this.raw(expr.right) : left;
  }
  visitGroupingExpr(expr) {
    return this.raw(expr.expression);
  }
  visitLiteralExpr(expr) {
    return expr.value;
  }
  visitUnaryExpr(expr) {
    switch (expr.operator.type) {
      case Minus:
        return -this.evaluate(expr.right);
      case Bang:
        return !this.evaluate(expr.right);
      case Tilde:
        return ~this.evaluate(expr.right);
      case PlusPlus:
      case MinusMinus:
        return this.update(expr.right, expr.operator.type === PlusPlus ? 1 : -1, true);
      default:
        this.error(UNKNOWN_UNARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null;
    }
  }
  visitCallExpr(expr) {
    return unwrap(this.invoke(expr));
  }
  visitNewExpr(expr) {
    const clazz = this.evaluate(expr.clazz);
    if (typeof clazz !== "function") {
      this.error(
        NOT_A_CLASS,
        { clazz },
        expr.line
      );
    }
    return new clazz(...this.values(expr.args));
  }
  visitDictionaryExpr(expr) {
    const dict = {};
    for (const property of expr.properties) {
      if (property instanceof Spread) {
        Object.assign(dict, this.evaluate(property.value));
      } else {
        const key = this.evaluate(property.key);
        const value = this.evaluate(property.value);
        dict[key] = value;
      }
    }
    return dict;
  }
  visitTypeofExpr(expr) {
    return typeof this.evaluate(expr.value);
  }
  visitEachExpr(expr) {
    return [
      expr.name.lexeme,
      expr.key?.lexeme ?? null,
      this.evaluate(expr.iterable)
    ];
  }
  visitVoidExpr(expr) {
    this.evaluate(expr.value);
    return "";
  }
  visitDebugExpr(expr) {
    const result = this.evaluate(expr.value);
    console.log(result);
    return "";
  }
}
class TemplateInterpreter extends Interpreter {
  constructor() {
    super(false);
    this.expressions = /* @__PURE__ */ new Map();
  }
  evaluate(expr) {
    return this.read(expr.accept(this));
  }
  raw(expr) {
    return expr.accept(this);
  }
  read(value, key) {
    if (!(value instanceof Signal)) return value;
    if (key instanceof Key || key instanceof Literal) {
      const name = key instanceof Key ? key.name.lexeme : key.value;
      if (name === "value" || name === "peek" || name === "onChange" || name === "writable" || name === "unsubscribe") return value;
    }
    return value.value;
  }
  destination(object, key) {
    const field = keyedArgs.get(object) ? object[key] : descriptor(object, key)?.value;
    return field instanceof Signal ? { object: field, key: "value" } : { object, key };
  }
  templateParse(source, each = false) {
    const cached = this.expressions.get(source);
    if (cached && cached[0] instanceof Each === each) return cached;
    const expressions = super.templateParse(source, each);
    if (this.expressions.size >= 512) this.expressions.delete(this.expressions.keys().next().value);
    this.expressions.set(source, expressions);
    return expressions;
  }
  execute(source, scope = this.scope, mode, observe2) {
    const previous = this.scope;
    this.scope = scope;
    try {
      let result;
      for (const expression of this.templateParse(source, mode === "each")) {
        result = mode === "reference" ? this.raw(expression) : this.evaluate(expression);
        observe2?.(result);
      }
      return result;
    } finally {
      this.scope = previous;
    }
  }
  render(text2) {
    return this.interpolateTemplate(text2);
  }
}
class KNode {
}
let Element$1 = class Element2 extends KNode {
  constructor(name, attributes2, children2, self, line = 0) {
    super();
    this.type = "element";
    this.name = name;
    this.attributes = attributes2;
    this.children = children2;
    this.self = self;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitElementKNode(this, parent);
  }
  toString() {
    return "KNode.Element";
  }
};
class Attribute extends KNode {
  constructor(name, value, line = 0) {
    super();
    this.type = "attribute";
    this.name = name;
    this.value = value;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitAttributeKNode(this, parent);
  }
  toString() {
    return "KNode.Attribute";
  }
}
class Text extends KNode {
  constructor(value, line = 0) {
    super();
    this.type = "text";
    this.value = value;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitTextKNode(this, parent);
  }
  toString() {
    return "KNode.Text";
  }
}
class Doctype extends KNode {
  constructor(value, line = 0) {
    super();
    this.type = "doctype";
    this.value = value;
    this.line = line;
  }
  accept(visitor, parent) {
    return visitor.visitDoctypeKNode(this, parent);
  }
  toString() {
    return "KNode.Doctype";
  }
}
class TemplateParser {
  parse(source) {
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
function match(cursor, text2) {
  if (!check(cursor, text2)) return false;
  cursor.current += text2.length;
  cursor.col += text2.length;
  return true;
}
function advance(cursor, closing) {
  if (eof(cursor)) {
    error(cursor, UNEXPECTED_EOF, { eofError: `Expected closing ${closing}` });
  }
  if (cursor.source[cursor.current] === "\n") {
    cursor.line += 1;
    cursor.col = 0;
  }
  cursor.current++;
  cursor.col++;
}
function check(cursor, text2) {
  return cursor.source.startsWith(text2, cursor.current);
}
function eof(cursor) {
  return cursor.current >= cursor.source.length;
}
function error(cursor, code, args = {}) {
  throw new KasperError(code, args, cursor);
}
function children(cursor, nodes, name) {
  while (true) {
    whitespace(cursor);
    if (eof(cursor)) break;
    if (match(cursor, "</")) {
      if (!name) error(cursor, UNEXPECTED_CLOSING_TAG);
      if (match(cursor, name)) {
        whitespace(cursor);
        if (match(cursor, ">")) return;
      }
      break;
    }
    if (match(cursor, "<!--")) until(cursor, "-->");
    else if (match(cursor, "<!doctype") || match(cursor, "<!DOCTYPE")) {
      nodes.push(new Doctype(until(cursor, ">").trim(), cursor.line));
    } else if (match(cursor, "<")) nodes.push(element(cursor));
    else text(cursor, nodes);
  }
  if (name) error(cursor, EXPECTED_CLOSING_TAG, { name });
}
function element(cursor) {
  const line = cursor.line;
  const name = identifier(cursor, "/", ">");
  if (!name) {
    error(cursor, EXPECTED_TAG_NAME);
  }
  const attrs = attributes(cursor);
  const explicit = match(cursor, "/>");
  const self = explicit || SelfClosingTags.includes(name);
  if (!explicit && !match(cursor, ">")) {
    error(cursor, EXPECTED_CLOSING_BRACKET);
  }
  const contents = [];
  if (!self) children(cursor, contents, name);
  return new Element$1(name, attrs, contents, self, line);
}
function attributes(cursor) {
  const attributes2 = [];
  while (!check(cursor, ">") && !check(cursor, "/>") && !eof(cursor)) {
    const line = cursor.line;
    const name = identifier(cursor, "=", ">", "/>");
    if (!name) error(cursor, BLANK_ATTRIBUTE_NAME);
    let value = "";
    if (match(cursor, "=")) {
      whitespace(cursor);
      const quote = cursor.source[cursor.current];
      if (match(cursor, "'") || match(cursor, '"')) value = until(cursor, quote);
      else value = identifier(cursor, ">", "/>");
      whitespace(cursor);
    }
    attributes2.push(new Attribute(name, decodeEntities(value), line));
  }
  return attributes2;
}
function text(cursor, nodes) {
  const start = cursor.current;
  const line = cursor.line;
  while (!eof(cursor) && !check(cursor, "<")) {
    if (match(cursor, "{{")) {
      const end = interpolationEnd(cursor.source, cursor.current, cursor);
      while (cursor.current < end + 2) advance(cursor);
    } else advance(cursor);
  }
  const raw = cursor.source.slice(start, cursor.current).trim();
  if (raw) nodes.push(new Text(decodeEntities(raw), line));
}
function decodeEntities(text2) {
  if (!text2.includes("&")) return text2;
  return text2.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
}
function isSpace(cursor) {
  return WhiteSpaces.includes(cursor.source[cursor.current]);
}
function whitespace(cursor) {
  while (isSpace(cursor)) advance(cursor);
}
function identifier(cursor, ...closing) {
  whitespace(cursor);
  const start = cursor.current;
  while (!isSpace(cursor)) {
    const c = cursor.source[cursor.current];
    if (c === ">" || c === closing[0] || c === "/" && check(cursor, "/>")) break;
    advance(cursor, closing);
  }
  const name = cursor.source.slice(start, cursor.current).trim();
  whitespace(cursor);
  return name;
}
function until(cursor, closing) {
  const start = cursor.current;
  while (!match(cursor, closing)) advance(cursor, closing);
  return cursor.source.slice(start, cursor.current - closing.length);
}
let failures$1;
function bindingFailed(error2) {
  failures$1?.set(error2, null);
}
function publish(owner, phase, refresh) {
  if (failures$1) return refresh();
  failures$1 = /* @__PURE__ */ new Map();
  try {
    batch(refresh);
  } catch (error2) {
    const source = failures$1.get(error2);
    failures$1 = void 0;
    if (source !== null) handleError(error2, phase, source ?? owner);
    return;
  }
  failures$1 = void 0;
}
function ownedComputation(owner, fn) {
  return () => {
    try {
      return fn();
    } catch (error2) {
      if (failures$1 && !failures$1.has(error2)) failures$1.set(error2, owner);
      throw error2;
    }
  };
}
class Request {
  constructor() {
    this.controller = new AbortController();
  }
  abort() {
    this.commit = void 0;
    abortOwner(this.controller);
    this.controller = void 0;
  }
  async listen(promise) {
    let result;
    try {
      result = { value: await promise };
    } catch (error2) {
      result = { error: error2 };
    }
    this.commit?.(result);
    this.commit = void 0;
  }
}
function resource(load, options) {
  return createResource(load, options);
}
function createResource(load, options, owner) {
  let abort = options?.signal;
  const revision = signal(0);
  let disposed2 = false;
  const state = signal({ loading: false });
  let current;
  const update = (next) => publish(owner, "watcher", () => {
    state.value = next;
  });
  const cancel = () => untracked(() => {
    const request = current;
    request?.abort();
    if (request === current && state.peek().loading) update({ value: state.peek().value, loading: false });
  });
  const stop = observe(() => {
    void revision.value;
    const prior = current;
    if (prior) untracked(() => prior.abort());
    if (disposed2) return;
    const request = current = new Request();
    const previous = state.peek().value;
    update({ value: previous, loading: true });
    if (!request.controller) return;
    request.commit = (result) => update({ value: previous, ...result, loading: false });
    try {
      void request.listen(load(request.controller.signal));
    } catch (error2) {
      request.commit?.({ error: error2 });
    }
  }, abort);
  const dispose = () => {
    disposed2 = true;
    abort?.removeEventListener("abort", dispose);
    stop();
    cancel();
    load = owner = abort = void 0;
  };
  onAbort(abort, dispose);
  const refetch = () => {
    revision.value = revision.peek() + 1;
  };
  return {
    get value() {
      return state.value.value;
    },
    get loading() {
      return state.value.loading;
    },
    get error() {
      return state.value.error;
    },
    cancel,
    refetch,
    retry: refetch,
    dispose
  };
}
function reportWatcher(owner, error2) {
  untracked(() => handleError(error2, "watcher", owner));
}
function ownedCallback(owner, fn) {
  const report = reportWatcher.bind(null, owner);
  return (...args) => {
    try {
      const result = fn(...args);
      if (result) untracked(() => observeResult(result, owner, report));
    } catch (error2) {
      bindingFailed(error2);
      report(error2);
    }
  };
}
function lifetime(owner) {
  const args = owner.args;
  if (keyedArgs.get(args) === false) {
    keyedArgs.set(args, true);
    for (const key of Object.keys(args)) {
      const slot = signal(args[key]);
      Object.defineProperty(args, key, {
        get: () => slot.value,
        set: (value) => {
          slot.value = value;
        }
      });
    }
  }
  return owner.$abortController;
}
class Component {
  constructor(props) {
    this.$abortController = props?.$abortController ?? new AbortController();
    this.args = props?.args ?? {};
    if (props?.ref) {
      this.ref = props.ref;
      const scope = this.constructor.$scope;
      if (scope !== void 0 && this.ref instanceof Element) Element.prototype.setAttribute.call(this.ref, "data-k-scope", scope);
    }
    if (props?.transpiler) {
      this.transpiler = props.transpiler;
    }
  }
  /**
   * Creates a reactive effect tied to the component's lifecycle.
   * Runs immediately and re-runs when any signal dependency changes.
   */
  effect(fn) {
    effect(ownedCallback(this, fn), lifetime(this));
  }
  /**
   * Watches a specific signal for changes.
   * Does NOT run immediately.
   */
  watch(sig, fn) {
    sig.onChange(ownedCallback(this, fn), this.$abortController);
  }
  /**
   * Creates a computed signal tied to the component's lifecycle.
   * The internal effect is automatically cleaned up when the component is destroyed.
   */
  computed(fn) {
    return computed(ownedComputation(this, fn), lifetime(this));
  }
  resource(load) {
    return createResource(load, lifetime(this), this);
  }
  onMount() {
  }
  onRender() {
  }
  onChanges() {
  }
  onDestroy() {
  }
  render() {
    this.$render?.();
  }
}
const mounts = /* @__PURE__ */ new WeakMap();
const form = /* @__PURE__ */ Symbol.for("kasper.bindings");
const nodeName = /* @__PURE__ */ native("nodeName");
function bindingsFor(node) {
  if (nodeName(node) !== "FORM") return node;
  if (!node[form]) {
    if (node.$kasperEffects === null || Array.isArray(node.$kasperEffects) || node.$kasperInstance?.ref === node) return node;
    node[form] = {};
    if (!node.$kasperEffects) node.$kasperEffects = [() => destroyNode(node)];
  }
  return node[form];
}
function native(key) {
  let get;
  return (node) => (get ?? (get = descriptor(Node.prototype, key).get)).call(node);
}
const nextSibling = /* @__PURE__ */ native("nextSibling");
const firstChild = /* @__PURE__ */ native("firstChild");
const parentNode = /* @__PURE__ */ native("parentNode");
const childNodes = /* @__PURE__ */ native("childNodes");
function trackEffect(node, stop) {
  const bindings2 = bindingsFor(node);
  const effects2 = bindings2.$kasperEffects;
  if (effects2 === null) return stop();
  if (effects2) effects2.push(stop);
  else bindings2.$kasperEffects = [stop];
}
function refreshNode(node, bindings2 = bindingsFor(node)) {
  if (bindings2.$kasperInstance && bindings2.$kasperRefresh) {
    publish(bindings2.$kasperInstance, "render", () => refreshBindings(node, bindings2));
  } else refreshBindings(node, bindings2);
}
function refreshBindings(node, bindings2) {
  bindings2.$kasperRefresh?.();
  bindings2.$kasperEffects?.forEach((stop) => stop.run?.());
  if (!mounts.has(node)) refreshChildren(firstChild(node));
}
function refreshChildren(child, end) {
  while (child && child !== end) {
    const bindings2 = bindingsFor(child);
    const next = nextSibling(bindings2.$kasperEnd ?? child);
    refreshNode(child, bindings2);
    child = next;
  }
}
function destroyInstance(node, bindings2 = bindingsFor(node)) {
  const instance = bindings2.$kasperInstance;
  if (!instance) return;
  delete bindings2.$kasperInstance;
  instance.$render = void 0;
  try {
    runTask(instance, "onDestroy");
  } finally {
    abortOwner(instance.$abortController);
  }
}
function detach(node, expected) {
  const parent = parentNode(node);
  if (parent && (expected === void 0 || parent === expected)) Node.prototype.removeChild.call(parent, node);
}
function removeNode(node) {
  destroyNode(node);
  detach(node);
}
const retiring = [];
function pushNodes(stack, nodes) {
  for (let i = nodes.length; i; ) stack.push(nodes[--i]);
}
function destroyNodes(nodes) {
  const start = retiring.length;
  const stack = [];
  pushNodes(stack, nodes);
  try {
    while (stack.length) {
      const node = stack.pop();
      retiring.push(node);
      const bindings2 = bindingsFor(node);
      const effects2 = bindings2.$kasperEffects;
      if (effects2 === null && node.$kasperEffects !== void 0) continue;
      bindings2.$kasperEffects = null;
      if (bindings2 !== node) Reflect.set(node, "$kasperEffects", null);
      if (firstChild(node)) pushNodes(stack, childNodes(node));
      destroyInstance(node, bindings2);
      if (effects2) for (const stop of effects2) stop();
      if (bindings2.$kasperRefresh) delete bindings2.$kasperRefresh;
      if (bindings2.$kasperEnd) delete bindings2.$kasperEnd;
    }
  } finally {
    retiring.length = start;
  }
}
function destroyChildren(container) {
  destroyNodes(childNodes(container));
}
function destroyNode(node) {
  destroyNodes([node]);
}
function parentMethods(node) {
  return "tagName" in node ? Element.prototype : node;
}
function replaceChildren(container, ...nodes) {
  parentMethods(container).replaceChildren.apply(container, nodes);
}
const queue = /* @__PURE__ */ new Map();
const nextTickCallbacks = [];
let updating;
let currentTasks;
let commits;
let isScheduled = false;
let syncMount = null;
function flush() {
  const passes = /* @__PURE__ */ new Map();
  for (const [instance, tasks] of queue) {
    queue.delete(instance);
    const count = (passes.get(instance) ?? 0) + 1;
    passes.set(instance, count);
    if (count > 100) {
      if (count === 101) handleError(new Error("Recursive component update limit exceeded"), "render", instance);
      continue;
    }
    try {
      if (instance.$abortController?.signal.aborted) continue;
      updating = instance;
      currentTasks = tasks;
      runTask(instance, "onChanges");
      for (const [binding, task] of tasks) {
        if (instance.$abortController?.signal.aborted) break;
        tasks.set(binding, null);
        runTask(instance, task);
      }
      updating = void 0;
      if (commits) {
        for (const task of commits.values()) {
          if (instance.$abortController?.signal.aborted) break;
          runTask(instance, task);
        }
      }
      if (!instance.$abortController?.signal.aborted) runTask(instance, "onRender");
    } catch (error2) {
      handleError(error2, "render", instance);
    } finally {
      commits = void 0;
      updating = void 0;
      currentTasks = void 0;
    }
  }
  isScheduled = false;
  for (const cb of nextTickCallbacks.splice(0)) runTask(void 0, cb);
}
function schedule() {
  if (isScheduled) return;
  isScheduled = true;
  queueMicrotask(flush);
}
function queueUpdate(instance, task, binding) {
  if (syncMount || !instance) {
    task();
    return;
  }
  if (binding && updating === instance && currentTasks.get(binding) !== null) {
    currentTasks.set(binding, task);
    return;
  }
  let pending2 = queue.get(instance);
  if (!pending2) queue.set(instance, pending2 = /* @__PURE__ */ new Map());
  pending2.set(binding ?? {}, task);
  schedule();
}
function queueCommit(instance, key, task) {
  if (syncMount) task();
  else if (updating === instance) (commits ?? (commits = /* @__PURE__ */ new Map())).set(key, task);
  else queueUpdate(instance, () => queueCommit(instance, key, task), key);
}
function isPending(instance, binding) {
  return !!(currentTasks?.get(binding) || queue.get(instance)?.has(binding));
}
function inMount(fn, mount = {}) {
  const prev = syncMount;
  syncMount = mount;
  try {
    fn();
  } finally {
    syncMount = prev;
  }
}
function nextTick(cb) {
  if (!cb) return new Promise((resolve) => nextTick(resolve));
  nextTickCallbacks.push(cb);
  schedule();
}
const updates = /* @__PURE__ */ new WeakMap();
function syncControl(element2) {
  updates.get(element2)?.();
}
function valueChanged(element2, owner) {
  if (element2 instanceof HTMLInputElement) syncControl(element2);
  else optionsChanged(element2, owner);
}
function watchControl(element2, sync, fallback = false) {
  if (fallback && updates.has(element2)) return;
  updates.set(element2, sync);
  trackEffect(element2, () => updates.delete(element2));
}
const selection = /* @__PURE__ */ new WeakSet();
function optionsChanged(parent, instance) {
  if (!selection.has(parent) || instance && syncMount) return;
  const select = Element.prototype.closest.call(parent, "select");
  if (!instance) syncControl(select);
  else if (updates.has(select)) queueCommit(instance, select, () => syncControl(select));
}
function controlValue(element2, value) {
  if (element2 instanceof HTMLSelectElement && element2.multiple && Array.isArray(value)) {
    const selected = new Set(value);
    for (const option of Array.from(element2.options)) option.selected = selected.has(option.value);
  } else {
    const next = String(value ?? "");
    if (element2.type === "file" && next) return;
    if (element2 instanceof HTMLSelectElement || element2.value !== next) element2.value = next;
  }
}
function bindControl(element2, read, observe2) {
  const input = element2 instanceof HTMLInputElement;
  const select = element2 instanceof HTMLSelectElement;
  if (!input && !select && !(element2 instanceof HTMLTextAreaElement) || element2.type === "file") {
    throw new Error("@bind requires a non-file input, textarea or select");
  }
  let target;
  let composing = false;
  let initial;
  const sync = (value) => {
    if (input && element2.type === "checkbox") element2.checked = !!value;
    else if (input && element2.type === "radio") element2.checked = element2.value === String(value);
    else if (!composing) controlValue(element2, select && element2.multiple && !Array.isArray(value) ? [] : value);
  };
  trackEffect(element2, observe2(() => {
    target = void 0;
    const next = read();
    if (!(next instanceof Signal) || !next.writable) {
      throw new Error('@bind expects a writable signal. Use @bind="name" instead of name.value');
    }
    target = next;
    sync(target.value);
  }));
  if (select || input && element2.type === "radio") {
    watchControl(element2, () => {
      if (target) sync(target.peek());
    });
  }
  const update = (event) => {
    if (event.type === "compositionstart") {
      composing = true;
      initial = target;
    }
    if (event.type === "compositionend") {
      composing = false;
      const changed = initial !== target;
      initial = void 0;
      if (changed && target) return sync(target.peek());
    }
    if (!target || composing || event.isComposing) return;
    if (input && element2.type === "radio" && !element2.checked) return;
    if (input && element2.type === "checkbox") target.value = element2.checked;
    else if (input && ["number", "range"].includes(element2.type)) target.value = element2.value === "" ? null : Number(element2.value);
    else if (select && element2.multiple) target.value = Array.from(element2.selectedOptions, (option) => option.value);
    else target.value = element2.value;
  };
  const events = select || input && ["checkbox", "radio"].includes(element2.type) ? ["change"] : ["input", "compositionstart", "compositionend"];
  for (const name of events) {
    element2.addEventListener(name, update);
    trackEffect(element2, () => element2.removeEventListener(name, update));
  }
}
function claim(container) {
  if (retiring.includes(container)) return;
  if (container.$kasperEffects === null) delete container.$kasperEffects;
  const bindings2 = bindingsFor(container);
  if (bindings2.$kasperEffects === null) delete bindings2.$kasperEffects;
  const token = {};
  mounts.set(container, token);
  return token;
}
function clear(renderer, container, signal2, release = false) {
  const mount = mounts.get(container);
  const owned = () => mounts.get(container) === mount && !signal2?.aborted;
  if (release) destroyInstance(container);
  if (owned()) {
    if (renderer) renderer.destroy(container);
    else destroyChildren(container);
  }
  if (owned()) {
    replaceChildren(container);
    optionsChanged(container);
  }
  return owned();
}
function runtimeError(cause2, message = "Unknown error") {
  const error2 = new KasperError(RUNTIME_ERROR, { message });
  error2.cause = cause2;
  return error2;
}
function diagnostic(cause2, tag) {
  try {
    if (cause2 instanceof KasperError) {
      if (cause2.directive || tag && cause2.tagName) return cause2;
      const copy = new KasperError(cause2.code);
      copy.line = cause2.line;
      copy.col = cause2.col;
      copy.args = cause2.args;
      copy.tagName = cause2.tagName;
      copy.message = cause2.message;
      copy.cause = cause2;
      return copy;
    }
    return runtimeError(cause2, String(cause2?.message ?? cause2));
  } catch {
    return runtimeError(cause2);
  }
}
function bindingError(cause2, instance, node, mode) {
  return untracked(() => {
    const err = diagnostic(cause2);
    try {
      if (err.directive) return err;
      const source = instance?.constructor?.$source;
      err.component = instance?.constructor?.name;
      err.file = source?.file;
      err.line = (source?.offset ?? 0) + node.line;
      err.directive = node.type === "attribute" ? node.name : "{{ }}";
      err.message += `
  at ${err.file ?? err.component ?? "template"}:${err.line} (${err.directive})`;
      const name = mode === "development" && err.code === NOT_A_FUNCTION && descriptor(err.args, "name")?.value;
      if (typeof name === "string" && name && instance) {
        const similar = Object.keys(instance).find((key) => {
          if (key === name) return false;
          let i = 0;
          while (key[i] === name[i]) i++;
          return key.slice(i + Number(key.length >= name.length)) === name.slice(i + Number(name.length >= key.length)) && typeof descriptor(instance, key)?.value === "function";
        });
        err.hint = similar ? `Did you mean "${similar}"?` : "Check the method name and template imports.";
        err.message += "\n  " + err.hint;
      }
      return err;
    } catch {
      return runtimeError(cause2);
    }
  });
}
function elementError(cause2, tag) {
  try {
    return diagnostic(cause2, tag).withTag(tag);
  } catch {
    return runtimeError(cause2).withTag(tag);
  }
}
function templateRoutes(children2, resolve, parents = []) {
  const routes = [];
  const guardFor = (attr) => {
    const guard = resolve(attr.value);
    if (typeof guard !== "function") {
      throw new KasperError(RUNTIME_ERROR, { message: `Expected a function for ${attr.name}="${attr.value}"` });
    }
    return guard;
  };
  for (const child of children2) {
    if (child.type !== "element") continue;
    const node = child;
    const attr = (name) => node.attributes.find((a) => a.name === name);
    if (node.name === "guard") {
      const check2 = attr("@check");
      if (!check2) throw new KasperError(MISSING_REQUIRED_ATTR, { message: "<guard> requires @check attribute." });
      routes.push(...templateRoutes(node.children, resolve, [...parents, guardFor(check2)]));
    } else if (node.name === "route") {
      const path = attr("@path"), component = attr("@component"), guard = attr("@guard");
      if (!path || !component) throw new KasperError(MISSING_REQUIRED_ATTR, { message: "<route> requires @path and @component attributes." });
      routes.push({
        path: path.value,
        component: resolve(component.value),
        parentGuards: guard ? parents : parents.slice(0, -1),
        guard: guard ? guardFor(guard) : parents[parents.length - 1]
      });
    }
  }
  return routes;
}
function navigate(path) {
  history.pushState(null, "", path);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
function segments(path) {
  return path.split("/").filter(Boolean);
}
function matchPath(pattern, pathname) {
  if (pattern === "*") return {};
  const patternParts = segments(pattern);
  const pathParts = segments(pathname);
  if (patternParts.length !== pathParts.length) return null;
  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    const part = patternParts[i];
    if (part[0] === ":") params[part.slice(1)] = pathParts[i];
    else if (part !== pathParts[i]) return null;
  }
  return params;
}
class Visit {
  constructor(router, routes) {
    this.router = router;
    this.routes = routes;
  }
  cancel() {
    this.router = this.routes = this.route = this.parents = void 0;
  }
  async follow() {
    const current = () => !!this.router && !this.router.$abortController.signal.aborted;
    try {
      const pathname = window.location.pathname;
      let params;
      this.route = this.routes.find((route) => params = matchPath(route.path, pathname));
      if (!this.route || !current()) return;
      this.parents = this.route.parentGuards;
      if (!current()) return;
      for (let i = 0; i < (this.parents?.length ?? 0); i++) {
        if (!await Reflect.apply(this.parents[i], void 0, []) || !current()) return;
      }
      if (this.route?.guard && !await this.route.guard()) return;
      if (current() && this.router.ref) {
        this.router.transpiler?.mountComponent(this.route.component, this.router.ref, params, current);
      }
    } catch (error2) {
      if (current()) handleError(error2, "render", this.router);
    } finally {
      this.cancel();
    }
  }
}
class Router extends Component {
  constructor() {
    super(...arguments);
    this.routes = [];
  }
  setRoutes(routes) {
    this.routes = routes;
  }
  onMount() {
    const { signal: signal2 } = this.$abortController;
    if (signal2.aborted) return;
    const cancel = () => this.navigation?.cancel();
    const go = () => {
      cancel();
      this.navigation = new Visit(this, this.routes);
      void this.navigation.follow();
    };
    window.addEventListener("popstate", go, { signal: signal2 });
    signal2.addEventListener("abort", cancel, { once: true });
    go();
  }
  onDestroy() {
    this.navigation?.cancel();
  }
}
function set(element2, key, value) {
  if (value == null) Element.prototype.removeAttribute.call(element2, key);
  else Element.prototype.setAttribute.call(element2, key, value);
}
function attributeWriter(element2, name, owner) {
  const bases = name === "attr" ? /* @__PURE__ */ new Map() : void 0;
  const style = name === "style" ? Element.prototype.getAttribute.call(element2, name) : null;
  let selected;
  if ((name === "value" || bases) && element2 instanceof HTMLSelectElement) {
    watchControl(element2, () => {
      if (selected != null) controlValue(element2, selected);
    }, !!bases);
  }
  function write(key, value, base) {
    if (value === false) value = key.startsWith("aria-") ? "false" : null;
    if (key === "style") {
      if (value == null) value = base;
      else if (typeof value === "object") {
        set(element2, key, base);
        const declaration = Reflect.get(HTMLElement.prototype, "style", element2);
        for (const [property, css] of Object.entries(value)) {
          if (css == null || css === false) continue;
          const prop = property.startsWith("--") ? property : property.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
          declaration.setProperty(prop, String(css));
        }
        return;
      } else if (base) value = base + "; " + value;
    } else if (key === "class" && base) {
      value = value ? base + " " + value : base;
    }
    if (key === "checked" && element2 instanceof HTMLInputElement) element2.checked = value != null;
    if (key === "value") {
      selected = value ?? "";
      if (element2 instanceof HTMLInputElement || element2 instanceof HTMLTextAreaElement) controlValue(element2, selected);
    }
    const text2 = value == null ? null : String(value);
    if (Element.prototype.getAttribute.call(element2, key) !== text2) set(element2, key, text2);
    if (key === "value" || key === "multiple") valueChanged(element2, owner);
  }
  return (value) => {
    if (!bases) return write(name, value, style);
    const attrs = value && typeof value === "object" ? value : {};
    for (const [key, base] of bases) {
      if (!descriptor(attrs, key)) {
        write(key, base);
        bases.delete(key);
        if (key === "value" && base == null) {
          selected = null;
          if (element2 instanceof HTMLTextAreaElement) element2.value = element2.defaultValue;
          if (element2 instanceof HTMLSelectElement) {
            element2.selectedIndex = -1;
            for (const option of Array.from(element2.options)) {
              if (option.defaultSelected || !element2.multiple && element2.size <= 1 && element2.selectedIndex < 0 && !option.disabled && !option.closest("optgroup[disabled]")) {
                option.selected = true;
              }
            }
          }
        }
      }
    }
    for (const [key, next] of Object.entries(attrs)) {
      if (/^on/i.test(key)) continue;
      if (!bases.has(key)) bases.set(key, Element.prototype.getAttribute.call(element2, key));
      write(key, next, bases.get(key));
    }
  };
}
function parseComponent(cls) {
  return new TemplateParser().parse(cls.template ?? "");
}
const pending = /* @__PURE__ */ new WeakMap();
const failures = /* @__PURE__ */ new WeakMap();
function repeated(entry, owner, attempt) {
  let apps = failures.get(entry);
  if (!apps) {
    failures.set(entry, apps = /* @__PURE__ */ new WeakMap());
    setTimeout(() => failures.delete(entry));
  }
  let attempts = apps.get(owner);
  if (!attempts) apps.set(owner, attempts = /* @__PURE__ */ new Set());
  return attempts.add(attempt).size > 100;
}
class Attempt extends Map {
  // Only live registry entries or hosts keep the subscriber map reachable.
  // Keep the suspended frame separate from the host and its render closure.
  static async load(entry) {
    let cls, failure2;
    const ref = weak(entry);
    try {
      const request = entry.component();
      if (ref) entry = void 0;
      const loaded = await request;
      if (ref) entry = ref.deref();
      if (!entry) return;
      entry.nodes = parseComponent(loaded);
      entry.component = loaded;
      delete entry.lazy;
      cls = loaded;
    } catch (error2) {
      if (ref) entry = ref.deref();
      if (!entry) return;
      await void 0;
      failure2 = error2;
    }
    const hosts = pending.get(entry);
    pending.delete(entry);
    for (const [finish, owner] of hosts) finish(cls, failure2, !cls && repeated(entry, owner, hosts));
    hosts.clear();
  }
}
function mountLazy(owner, element2, entry, scope, branch, render) {
  const attached = () => {
    if (bindingsFor(element2).$kasperEffects !== null && parentNode(element2)) return true;
    destroyNode(element2);
    return false;
  };
  if (entry.fallback) render(entry.fallback, true, attached);
  if (!attached()) return;
  const finish = (cls, error2, silent) => {
    if (!attached()) return;
    const blocker = branch?.boundary.blocker;
    if (blocker) {
      if (!cls && !silent) branch.failed = true;
      if (!blocker.disposed) nextTick(() => finish(cls, error2, silent));
      return;
    }
    if (cls) {
      try {
        if (!clear(owner, element2, void 0, true) || !attached()) return;
        render(cls, false, attached);
        attached();
        return;
      } catch (cause2) {
        removeNode(element2);
        error2 = cause2;
      }
    }
    if (branch) branch.failed = true;
    if (!silent) handleError(error2, "render", scope.get("$instance"));
  };
  const current = pending.get(entry);
  const hosts = current ?? new Attempt();
  hosts.set(finish, owner);
  if (!current) {
    pending.set(entry, hosts);
    void Attempt.load(entry);
  }
  trackEffect(element2, hosts.delete.bind(hosts, finish));
}
function append(parent, node) {
  const boundary = parent instanceof Boundary;
  const target = boundary ? parent.parent : parent;
  if (target) Node.prototype.insertBefore.call(target, node, boundary ? parent.end : null);
}
class Boundary {
  constructor(parent, label = "boundary", outer, owner) {
    this.outer = outer;
    this.owner = owner;
    this.clearing = false;
    this.start = document.createComment(`${label}-start`);
    this.end = document.createComment(`${label}-end`);
    append(parent, this.start);
    append(parent, this.end);
  }
  get disposed() {
    return this.start.$kasperEffects === null;
  }
  // A child mount can tear down the entire range before setup returns.
  // Use the marker's normal binding list for both refresh and disposal.
  track(stop) {
    if (this.disposed) return stop();
    this.start.$kasperEnd = this.end;
    this.refresh = stop.run;
    trackEffect(this.start, stop);
  }
  // A structural update may still be in the signal queue (including an
  // earlier write in the same batch) or waiting for its DOM commit.
  get blocker() {
    if (this.disposed || this.clearing) return this;
    if (syncMount) return;
    if (isPending(this.owner, this) || isQueued(this.refresh)) return this;
    return this.outer?.blocker;
  }
  // Hooks may write signals read by the subtree being removed. Keyed
  // rows that survive will be refreshed after the removal pass.
  removing(remove2) {
    this.clearing = true;
    try {
      remove2();
    } finally {
      this.clearing = false;
    }
  }
  clear() {
    this.removing(() => {
      const nodes = this.nodes();
      const parent = this.parent;
      destroyNodes(nodes);
      for (const child of nodes) detach(child, parent);
    });
  }
  nodes() {
    const result = [];
    let current = this.start.nextSibling;
    while (current && current !== this.end) {
      result.push(current);
      current = nextSibling(current);
    }
    return result;
  }
  get parent() {
    return this.start.parentNode;
  }
}
function move(parent, node, before) {
  const moveBefore = parentMethods(parent).moveBefore;
  if (parentNode(node) === parent && typeof moveBefore === "function") {
    moveBefore.call(parent, node, before);
  } else Node.prototype.insertBefore.call(parent, node, before);
}
function remove(content) {
  if (content instanceof Boundary) {
    content.clear();
    content.start.remove();
    content.end.remove();
  } else removeNode(content);
}
function reconcile(boundary, mounted, pending2, grouped, render) {
  boundary.removing(() => {
    for (const [key, row] of mounted) {
      if (boundary.disposed) return;
      if (row.failed || !pending2.has(key) || !(row.content instanceof Boundary) && !parentNode(row.content)) {
        mounted.delete(key);
        remove(row.content);
      }
    }
  });
  let failure2;
  let cursor = boundary.start;
  for (const [key, scope] of pending2) {
    if (boundary.disposed) return;
    let row = mounted.get(key);
    if (row) {
      Object.assign(row.scope.values, scope.values);
      const content2 = row.content;
      if (content2 instanceof Boundary) refreshChildren(content2.start.nextSibling, content2.end);
      else refreshNode(content2);
    } else {
      const target = grouped ? new Boundary(boundary, "row") : boundary;
      try {
        row = { scope, content: target, boundary };
        const node = render(scope, target, row);
        if (!grouped) row.content = node;
        mounted.set(key, row);
      } catch (error2) {
        if (grouped) remove(target);
        if (syncMount) throw error2;
        failure2 ?? (failure2 = { error: error2 });
        continue;
      }
    }
    if (boundary.disposed) return;
    const content = row.content;
    const before = nextSibling(cursor);
    if (content instanceof Boundary) {
      if (before !== content.start) {
        for (const node of [content.start, ...content.nodes(), content.end]) {
          if (boundary.disposed) return;
          move(boundary.parent, node, before);
        }
      }
      cursor = content.end;
    } else {
      if (before !== content) move(boundary.parent, content, before);
      cursor = content;
    }
  }
  if (failure2) throw failure2.error;
}
const KEY_MAP = {
  Escape: "esc",
  Esc: "escape",
  " ": "space",
  Spacebar: "space",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  Delete: "del",
  Del: "delete",
  Insert: "ins",
  ".": "dot",
  ",": "comma",
  "/": "slash",
  "\\": "backslash",
  "+": "plus",
  "-": "minus",
  "=": "equal"
};
const system = ["ctrl", "shift", "alt", "meta"];
function eventBinding(attr) {
  const [name, ...flags] = attr.name.slice(4).split(".");
  const keys = new Set(flags.map((m) => m.toLowerCase()));
  const capture = keys.delete("capture");
  const once = keys.delete("once");
  const prevent = keys.delete("prevent");
  const stop = keys.delete("stop");
  const passive = keys.delete("passive");
  const required = system.filter((m) => keys.delete(m)).map((m) => `${m}Key`);
  return (element2, interpreter, renderer) => {
    const owner = interpreter.scope;
    const instance = owner.get("$instance");
    const remove2 = () => Node.prototype.removeEventListener.call(element2, name, listener, capture);
    function listener(event) {
      if (keys.size && !keys.has(event.key?.toLowerCase()) && !keys.has(KEY_MAP[event.key])) return;
      for (const key of required) if (!event[key]) return;
      if (once) remove2();
      if (prevent) event.preventDefault();
      if (stop) event.stopPropagation();
      const listenerScope = new CallbackScope(owner);
      listenerScope.values.$event = event;
      const report = reportEvent.bind(null, renderer, instance, attr);
      try {
        interpreter.execute(attr.value, listenerScope, void 0, (result) => observeResult(result, instance, report));
      } catch (error2) {
        report(error2);
      }
    }
    element2.addEventListener(name, listener, {
      capture,
      passive,
      signal: instance?.$abortController?.signal
    });
    trackEffect(element2, remove2);
  };
}
function reportEvent(renderer, instance, attr, error2) {
  handleError(bindingError(error2, instance, attr, renderer.mode), "event", instance);
}
const structural = ["@if", "@elseif", "@else", "@each"];
const reserved = ["@let", "@key", "@ref", "@bind", "@slot"];
class Bindings {
  constructor(tag, attributes2) {
    this.tag = tag;
    this.structures = [];
    this.plain = [];
    this.shorthand = [];
    this.events = [];
    this.args = [];
    this.directives = /* @__PURE__ */ Object.create(null);
    this.source = attributes2.slice();
    this.names = attributes2.map((attr) => {
      var _a;
      const name = attr.name;
      if (!name.startsWith("@")) this.plain.push(attr);
      else if (name.startsWith("@on:")) this.events.push(eventBinding(attr));
      else if (name.startsWith("@:")) this.args.push(attr);
      else if (structural.includes(name)) this.structures.push(attr);
      else if (reserved.includes(name) || tag === "slot" && name === "@name") {
        (_a = this.directives)[name] ?? (_a[name] = attr);
      } else this.shorthand.push(attr);
      return name;
    });
  }
  // TemplateParser exposes mutable nodes. Values can change in place, but
  // changing a directive name or replacing an attribute needs a new plan.
  matches(node) {
    if (node.name !== this.tag || this.source.length !== node.attributes.length) return false;
    for (let i = 0; i < this.source.length; i++) {
      if (this.source[i] !== node.attributes[i] || this.names[i] !== this.source[i].name) return false;
    }
    return true;
  }
}
const empty = new Bindings("", []);
const cache = /* @__PURE__ */ new WeakMap();
function bindings(node, renderer) {
  if (!node.attributes.length) return empty;
  let result = cache.get(node);
  if (!result?.matches(node)) {
    result = new Bindings(node.name, node.attributes);
    cache.set(node, result);
  }
  if (result.structures.length > 1 && renderer?.mode === "development") {
    renderer.error(MULTIPLE_STRUCTURAL_DIRECTIVES, {}, node.name);
  }
  return result;
}
function captureSlots(children2) {
  const slots = /* @__PURE__ */ Object.create(null);
  slots.default = [];
  for (const child of children2) {
    const attr = child.type === "element" && bindings(child).directives["@slot"];
    const name = attr ? attr.value : "default";
    (slots[name] ?? (slots[name] = [])).push(child);
  }
  return slots;
}
function instanceScope(entity, parent) {
  const scope = new Scope(parent, entity);
  scope.caller = parent;
  scope.set("$instance", entity);
  return scope;
}
function queueStructure(boundary, task) {
  const instance = boundary.owner;
  queueUpdate(instance, () => {
    if (boundary.disposed || boundary.outer?.blocker) return;
    task();
    if (!boundary.disposed) optionsChanged(boundary.parent, instance);
  }, boundary);
}
function disposed(parent, mount) {
  return (parent instanceof Boundary ? parent.disposed : parent && bindingsFor(parent).$kasperEffects === null) || mount !== void 0 && mounts.get(parent) !== mount;
}
function insert(parent, child, token) {
  if (disposed(parent, token)) {
    destroyNode(child);
    return false;
  }
  append(parent, child);
  return bindingsFor(child).$kasperEffects !== null;
}
class Transpiler {
  constructor(options) {
    this.interpreter = new TemplateInterpreter();
    this.mode = "development";
    this.onError = options?.onError;
    this.registry = { router: { component: Router }, ...options?.registry };
  }
  // All mount paths, including dev hot replacement, enter here. The lexical
  // parent can differ from the active scope when a lazy import resolves.
  renderComponentInstance(instance, nodes, element2, parent, slots, branch = this.branch) {
    let rendering = false, pending2 = false;
    const createdIn = parent && syncMount;
    const render = (initial) => untracked(() => this.renderIn(this.interpreter.scope, parent && branch, () => {
      const signal2 = instance.$abortController?.signal;
      if (rendering) {
        pending2 = true;
        return;
      }
      rendering = true;
      try {
        for (let pass = 0; !signal2?.aborted; pass++) {
          if (pass === 100) throw Error("Recursive component update limit exceeded");
          if ((!initial || pass) && !clear(this, element2, signal2)) return;
          pending2 = false;
          if (slots) instance.$slots = slots;
          this.interpreter.scope = instanceScope(instance, parent);
          const mount = createdIn && createdIn === syncMount ? createdIn : void 0;
          inMount(() => this.createSiblings(nodes, element2), mount);
          if (!mount) optionsChanged(element2);
          if (initial && !pass && !signal2?.aborted) observeResult(instance.onMount?.(), instance);
          if (!pending2 && !signal2?.aborted && updating !== instance) observeResult(instance.onRender?.(), instance);
          if (!pending2) return;
        }
      } catch (error2) {
        if (bindingsFor(element2).$kasperInstance === instance) {
          clear(this, element2, void 0, initial);
        }
        throw error2;
      } finally {
        rendering = false;
      }
    }));
    instance.$render = () => render(false);
    render(true);
  }
  resolveNodes(tag) {
    const entry = this.registry[tag];
    return entry.nodes ?? (entry.nodes = parseComponent(entry.component));
  }
  // A nearer accessor or field masks an inherited method without reading it.
  bindMethods(entity) {
    const seen = /* @__PURE__ */ new Set(["constructor"]);
    for (let proto = Object.getPrototypeOf(entity); proto && proto !== Object.prototype; proto = Object.getPrototypeOf(proto)) {
      for (const key of Object.getOwnPropertyNames(proto)) {
        if (seen.has(key) || descriptor(entity, key)) continue;
        seen.add(key);
        const value = !descriptor(proto, key)?.get && entity[key];
        if (typeof value === "function") entity[key] = value.bind(entity);
      }
    }
  }
  // Capture scope and branch for queued effects and direct keyed refreshes.
  // Passing a template node installs an effect with source diagnostics.
  binding(node, fn) {
    const scope = this.interpreter.scope;
    const mount = syncMount;
    const branch = this.branch;
    const refresh = () => {
      if (syncMount && syncMount !== mount) return inMount(refresh, null);
      if (node && branch?.boundary.blocker) return retainDependencies();
      try {
        this.renderIn(scope, branch, fn);
      } catch (cause2) {
        const instance = scope.get("$instance");
        const error2 = node ? bindingError(cause2, instance, node, this.mode) : cause2;
        if (node && syncMount) throw error2;
        bindingFailed(cause2);
        untracked(() => handleError(error2, "render", instance));
      }
    };
    return node ? effect(refresh) : refresh;
  }
  transpile(nodes, entity, container) {
    const mount = claim(container);
    if (!mount || !clear(this, container)) return container;
    if (entity && typeof entity === "object") this.bindMethods(entity);
    const scope = instanceScope(entity);
    try {
      this.renderIn(scope, void 0, () => inMount(() => this.createSiblings(nodes, container, mount), mount));
      optionsChanged(container);
      return container;
    } catch (error2) {
      if (mounts.get(container) === mount) clear(this, container);
      throw error2;
    }
  }
  visitElementKNode(node, parent) {
    this.createElement(node, parent);
  }
  visitTextKNode(node, parent) {
    const dynamic = node.value.includes("{{");
    const text2 = document.createTextNode(dynamic ? "" : node.value);
    if (!insert(parent, text2) || !dynamic) return;
    const boundary = this.branch?.boundary;
    const stop = this.binding(node, () => {
      const newValue = this.interpreter.render(node.value);
      const instance = this.interpreter.scope.get("$instance");
      queueUpdate(instance, () => {
        if (!disposed(text2) && !boundary?.blocker && text2.data !== newValue) {
          text2.data = newValue;
          optionsChanged(text2.parentNode, instance);
        }
      }, text2);
    });
    trackEffect(text2, stop);
  }
  visitAttributeKNode(node, parent) {
    if (!parent) return;
    const element2 = parent;
    if (!node.value.includes("{{")) {
      element2.setAttribute(node.name, node.value);
      return;
    }
    trackEffect(element2, this.binding(node, () => {
      Element.prototype.setAttribute.call(element2, node.name, this.interpreter.render(node.value));
      if (node.name === "value") valueChanged(element2, this.interpreter.scope.get("$instance"));
    }));
  }
  visitCommentKNode(_node, _parent) {
  }
  // Slot contents have the caller's lexical scope but belong to the branch
  // that rendered them. Carry both through nested structural updates.
  renderIn(scope, branch, render) {
    const previous = this.interpreter.scope;
    const enclosing = this.branch;
    this.interpreter.scope = scope;
    this.branch = branch;
    try {
      return render();
    } finally {
      this.branch = enclosing;
      this.interpreter.scope = previous;
    }
  }
  doIf(expressions, parent) {
    const boundary = new Boundary(parent, "if", this.branch?.boundary, this.interpreter.scope.get("$instance"));
    let active;
    boundary.track(this.binding(expressions[0][1], () => {
      const parent2 = new Scope(this.interpreter.scope);
      let scope = parent2;
      let match2;
      let source;
      try {
        match2 = expressions.find(([, attr, local]) => {
          scope = local ? new LocalScope(parent2) : parent2;
          if (local) {
            source = local;
            this.interpreter.execute(local.value, scope);
          }
          source = attr;
          return attr.name === "@else" || this.interpreter.execute(attr.value, scope);
        });
      } catch (error2) {
        queueStructure(boundary, () => {
          active = void 0;
          boundary.clear();
        });
        bindingFailed(error2);
        throw bindingError(error2, boundary.owner, source, this.mode);
      }
      queueStructure(boundary, () => {
        const first = boundary.start.nextSibling;
        if (active && active.match === match2 && !active.failed) {
          scope.set("$ref", active.scope.values.$ref);
          active.scope.parent = scope.parent;
          active.scope.init(scope.values);
          refreshChildren(first, boundary.end);
          return;
        }
        active = void 0;
        boundary.clear();
        if (!match2 || boundary.disposed) return;
        const branch = { match: match2, scope, boundary };
        try {
          this.renderIn(scope, branch, () => match2[0].accept(this, boundary));
          if (scope.keyed) active = branch;
        } catch (error2) {
          boundary.clear();
          throw error2;
        }
      });
    }));
  }
  doEach(each, node, parent, keyAttr) {
    const originalScope = this.interpreter.scope;
    const boundary = new Boundary(parent, "each", this.branch?.boundary, originalScope.get("$instance"));
    const mounted = keyAttr && /* @__PURE__ */ new Map();
    const branch = { boundary };
    const render = (scope, target, owner = branch) => this.renderIn(scope, owner, () => this.createElement(node, target));
    boundary.track(this.binding(each, () => {
      try {
        const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, "each");
        const pending2 = keyAttr && /* @__PURE__ */ new Map();
        const items = [];
        let index = 0;
        const rowScope = (item) => {
          const scope = new LocalScope(originalScope, void 0, !!keyAttr);
          scope.set(name, item);
          if (indexKey) scope.set(indexKey, index++);
          return scope;
        };
        for (const item of iterable) {
          if (boundary.disposed) return;
          if (keyAttr) {
            const scope = rowScope(item);
            const key = this.interpreter.execute(keyAttr.value, scope);
            if (this.mode === "development" && pending2.has(key)) {
              console.warn(`[Kasper] Duplicate key detected in @each: "${key}". Use unique keys.`);
            }
            pending2.set(key, scope);
          } else items.push(item);
        }
        queueStructure(boundary, () => {
          if (pending2) return reconcile(boundary, mounted, pending2, node.name === "void" || node.name === "slot", render);
          boundary.clear();
          for (const item of items) {
            if (boundary.disposed) break;
            render(rowScope(item), boundary);
          }
        });
      } catch (error2) {
        queueStructure(boundary, () => {
          mounted?.clear();
          boundary.clear();
        });
        throw error2;
      }
    }));
  }
  createSiblings(nodes, parent, mount = mounts.get(parent)) {
    let current = 0;
    const initialScope = this.interpreter.scope;
    const owner = initialScope.get("$instance")?.$abortController?.signal;
    while (current < nodes.length && !owner?.aborted) {
      if (disposed(parent, mount)) break;
      const node = nodes[current++];
      if (node.type === "element") {
        const el = node;
        const attrs = bindings(el, this);
        const attr = attrs.structures[0];
        if (attr?.name.startsWith("@else")) {
          this.error(MISPLACED_CONDITIONAL, { name: attr.name.slice(1) }, el.name);
        }
        const $let = attrs.directives["@let"];
        if ($let) {
          const scope = this.interpreter.scope = new LocalScope(this.interpreter.scope);
          if (initialScope.keyed) {
            const marker = document.createComment("let");
            marker.$kasperRefresh = this.binding(void 0, () => {
              const old = scope.values;
              scope.init();
              try {
                this.interpreter.execute($let.value);
              } finally {
                for (const key of Object.keys(old)) {
                  if (!(key in scope.values)) scope.set(key, key === "$ref" ? old[key] : void 0);
                }
              }
            });
            if (!insert(parent, marker, mount)) break;
            untracked(() => this.interpreter.execute($let.value));
          } else this.interpreter.execute($let.value);
        }
        if (attr?.name === "@each") {
          this.doEach(attr, el, parent, attrs.directives["@key"]);
          continue;
        }
        if (attr) {
          const expressions = [[el, attr]];
          while (nodes[current]?.type === "element") {
            const next = nodes[current];
            const plan = bindings(next, this);
            const branch = plan.structures[0];
            if (!branch?.name.startsWith("@else")) break;
            expressions.push([next, branch, plan.directives["@let"]]);
            current++;
            if (branch.name === "@else") break;
          }
          this.doIf(expressions, parent);
          continue;
        }
      }
      node.accept(this, parent);
    }
    this.interpreter.scope = initialScope;
  }
  createInstance(Class, host, args) {
    const owner = new AbortController();
    try {
      const instance = untracked(() => new Class({
        args,
        ref: host,
        transpiler: this,
        $abortController: owner
      }));
      this.bindMethods(instance);
      const bindings2 = bindingsFor(host);
      bindings2.$kasperInstance = instance;
      if (bindings2.$kasperEffects === null) destroyInstance(host);
      return instance;
    } catch (error2) {
      abortOwner(owner);
      throw error2;
    }
  }
  createElement(node, parent) {
    let element2;
    const mount = mounts.get(parent);
    const restoreScope = this.interpreter.scope;
    try {
      const attrs = bindings(node);
      if (node.name === "slot") {
        const name = attrs.directives["@name"]?.value ?? "default";
        const slot = restoreScope.get("$slots")?.[name];
        if (slot) {
          this.interpreter.scope = restoreScope.caller ?? restoreScope;
          this.createSiblings(slot, parent);
        }
        return void 0;
      }
      if (node.name === "void") {
        if (!node.self) this.createSiblings(node.children, parent);
        return;
      }
      element2 = document.createElement(node.name);
      if (element2 instanceof HTMLSelectElement || selection.has(parent instanceof Boundary ? parent.parent : parent)) {
        selection.add(element2);
      }
      restoreScope.set("$ref", element2);
      const candidate = this.registry[node.name];
      if (candidate && candidate !== {}[node.name]) {
        const argsAttr = attrs.args;
        const args = untracked(() => this.createComponentArgs(argsAttr));
        const slots = captureSlots(node.children);
        if (!insert(parent, element2, mount)) return;
        if (argsAttr.length && restoreScope.keyed) {
          keyedArgs.set(args, false);
          bindingsFor(element2).$kasperRefresh = this.binding(void 0, () => {
            try {
              Object.assign(args, this.createComponentArgs(argsAttr));
            } catch (error2) {
              if (this.branch) this.branch.failed = true;
              destroyNode(element2);
              replaceChildren(element2);
              throw error2;
            }
          });
        }
        const entry = this.registry[node.name];
        if (entry?.lazy) {
          const branch = this.branch;
          mountLazy(this, element2, entry, restoreScope, branch, (cls, fallback, attached) => {
            const nodes = fallback ? parseComponent(cls) : entry.nodes;
            const owner = fallback && branch ? { boundary: branch.boundary } : branch;
            const instance = this.createInstance(cls, element2, fallback ? {} : args);
            if (attached()) this.renderComponentInstance(instance, nodes, element2, restoreScope, slots, owner);
          });
          return element2;
        }
        if (entry?.component) {
          const component = this.createInstance(entry.component, element2, args);
          if (node.name === "router" && component instanceof Router) {
            const routeScope = new Scope(restoreScope, component);
            component.setRoutes(this.extractRoutes(node.children, void 0, routeScope));
          }
          this.renderComponentInstance(component, this.resolveNodes(node.name), element2, restoreScope, slots);
        }
        return element2;
      }
      for (const listen of attrs.events) listen(element2, this.interpreter, this);
      for (const attr of attrs.plain) attr.accept(this, element2);
      for (const attr of attrs.shorthand) {
        const instance = restoreScope.get("$instance");
        const boundary = this.branch?.boundary;
        const write = attributeWriter(element2, attr.name.slice(1), instance);
        trackEffect(element2, this.binding(attr, () => {
          const value = this.interpreter.execute(attr.value);
          queueUpdate(instance, () => {
            if (!disposed(element2) && !boundary?.blocker) write(value);
          }, write);
        }));
      }
      if (!insert(parent, element2, mount)) return;
      const refAttr = attrs.directives["@ref"];
      if (refAttr) {
        const propName = refAttr.value.trim();
        const instance = restoreScope.get("$instance");
        if (instance) {
          instance[propName] = element2;
          trackEffect(element2, () => {
            try {
              if (instance[propName] === element2) instance[propName] = void 0;
            } catch (error2) {
              handleError(error2, "render", instance);
            }
          });
        } else {
          restoreScope.set(propName, element2);
        }
      }
      if (!node.self) this.createSiblings(node.children, element2);
      const binding = attrs.directives["@bind"];
      if (binding) {
        bindControl(element2, () => this.interpreter.execute(binding.value, void 0, "reference"), (fn) => this.binding(binding, fn));
      } else syncControl(element2);
      return element2;
    } catch (e) {
      if (element2) removeNode(element2);
      throw elementError(e, node.name);
    } finally {
      this.interpreter.scope = restoreScope;
    }
  }
  createComponentArgs(args) {
    const result = {};
    for (const arg of args) {
      const key = arg.name.split(":")[1];
      if (this.mode === "development" && /^on/i.test(key) && /^\s*[\w$.]+\s*\(.*\)\s*$/.test(arg.value) && !arg.value.includes("=>")) {
        console.warn(`[Kasper] @:${key}="${arg.value}" runs during render. Pass a handler.`);
      }
      result[key] = this.interpreter.execute(arg.value, void 0, "reference");
    }
    return result;
  }
  // The development hot-replacement engine disposes a host independently.
  destroyInstance(node) {
    destroyInstance(node);
  }
  destroy(container) {
    destroyChildren(container);
  }
  mountRoot(container, tag, args = {}) {
    const nodes = this.resolveNodes(tag);
    const Class = this.registry[tag].component;
    return this.mountHost(container, tag, Class, args, nodes);
  }
  mountComponent(Class, container, params = {}, current) {
    const nodes = parseComponent(Class);
    this.mountHost(container, "div", Class, { params }, nodes, current);
  }
  mountHost(container, tag, Class, args, nodes, current) {
    const host = document.createElement(tag);
    const mount = claim(container);
    if (!mount) return;
    const stale = () => mounts.get(container) !== mount || current && !current();
    const instance = this.createInstance(Class, host, args);
    if (stale()) {
      this.destroyInstance(host);
      return;
    }
    const previous = firstChild(container);
    this.destroy(container);
    if (stale()) {
      if (previous) detach(previous, container);
      this.destroyInstance(host);
      return;
    }
    replaceChildren(container, host);
    if (stale()) {
      removeNode(host);
      return;
    }
    try {
      this.renderComponentInstance(instance, nodes, host);
      return instance;
    } catch (error2) {
      removeNode(host);
      throw error2;
    }
  }
  extractRoutes(children2, parentGuard, scope) {
    return templateRoutes(children2, (source) => this.interpreter.execute(source, scope), parentGuard ? [parentGuard] : []);
  }
  visitDoctypeKNode(_node) {
    return;
  }
  error(code, args, tagName) {
    if (typeof args === "string") args = { message: args.replace("Runtime Error: ", "") };
    throw new KasperError(code, args, { tag: tagName });
  }
}
function imported(m) {
  return Object.values(m)[0];
}
function lazy(importer) {
  return {
    lazy: true,
    component: () => importer().then(imported)
  };
}
function execute(source) {
  const parser = new TemplateParser();
  try {
    const nodes = parser.parse(source);
    return JSON.stringify(nodes);
  } catch (e) {
    return JSON.stringify([e instanceof Error ? e.message : String(e)]);
  }
}
function transpile(source, entity, container, registry) {
  const parser = new TemplateParser();
  const nodes = parser.parse(source);
  const transpiler = new Transpiler({ registry });
  const result = transpiler.transpile(nodes, entity || {}, container);
  return result;
}
function bootstrap(config) {
  const root = typeof config.root === "string" ? document.querySelector(config.root) : config.root;
  if (!root) {
    throw new KasperError(
      ROOT_ELEMENT_NOT_FOUND,
      { root: config.root }
    );
  }
  const entryTag = config.entry || "kasper-app";
  const selected = config.registry[entryTag];
  if (!selected || selected === {}[entryTag]) {
    throw new KasperError(
      ENTRY_COMPONENT_NOT_FOUND,
      { tag: entryTag }
    );
  }
  const transpiler = new Transpiler(config);
  if (config.mode) {
    transpiler.mode = config.mode;
  }
  return transpiler.mountRoot(root, entryTag, config.args);
}
function kasperElement(component, options = {}) {
  var _a;
  const names = [...new Set(options.attributes)];
  return _a = class extends HTMLElement {
    connectedCallback() {
      if (!this.isConnected) return;
      if (this.inputs && !this.app?.$abortController.signal.aborted) return;
      if (retiring.includes(this)) return queueMicrotask(() => this.connectedCallback());
      this.app = void 0;
      this.inputs = /* @__PURE__ */ Object.create(null);
      try {
        for (const name of names) this.inputs[name] = signal(this.getAttribute(name));
        this.app = bootstrap({
          root: this,
          entry: "kasper",
          registry: { ...options.registry, kasper: { component } },
          args: this.inputs,
          mode: options.mode
        });
      } finally {
        if (!this.app) this.inputs = void 0;
      }
    }
    attributeChangedCallback(name, _oldValue, value) {
      const input = this.inputs?.[name];
      if (input) input.value = value;
    }
    disconnectedCallback() {
      const previous = this.inputs;
      const retry = !this.retrying;
      queueMicrotask(() => {
        const app = this.app;
        if (!app || previous !== this.inputs) return;
        if (!this.isConnected) {
          this.app = void 0;
          this.inputs = /* @__PURE__ */ Object.create(null);
          try {
            if (!clear(app.transpiler, this)) return;
          } finally {
            this.inputs = void 0;
          }
        }
        if (retry && this.isConnected && app.$abortController.signal.aborted) {
          this.retrying = true;
          try {
            this.connectedCallback();
          } finally {
            this.retrying = false;
          }
        }
      });
    }
  }, _a.observedAttributes = names, _a;
}
export {
  bootstrap as App,
  Component,
  ExpressionParser,
  Interpreter,
  KErrorCode,
  KasperError,
  Router,
  Scanner,
  Signal,
  TemplateParser,
  Transpiler,
  batch,
  computed,
  effect,
  execute,
  kasperElement,
  lazy,
  navigate,
  nextTick,
  resource,
  signal,
  transpile,
  watch
};
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmNvbnN0IHByZWZpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0PFRva2VuSWQ+KFtcbiAgVG9rZW5UeXBlLlR5cGVvZixcbiAgVG9rZW5UeXBlLk1pbnVzLFxuICBUb2tlblR5cGUuQmFuZyxcbiAgVG9rZW5UeXBlLlRpbGRlLFxuICBUb2tlblR5cGUuRG9sbGFyLFxuICBUb2tlblR5cGUuUGx1c1BsdXMsXG4gIFRva2VuVHlwZS5NaW51c01pbnVzXG5dKTtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0eXBlOiBUb2tlbklkKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBpZiAocHJlZml4Lmhhcyh0aGlzLnBlZWsoKS50eXBlKSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzKSA/PyB0aGlzLm1hdGNoKFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbikge1xuICAgICAgZG8ge1xuICAgICAgICBjb25zdCBwYXJhbSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLklkZW50aWZpZXIpO1xuICAgICAgICBpZiAoIXBhcmFtKSB7XG4gICAgICAgICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHBhcmFtcy5wdXNoKHBhcmFtKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5SaWdodFBhcmVuKSAmJiB0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBwYXJhbXM7XG4gICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gY2xvc2UpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBjb25zdCBkZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjaGFyID49IFwiMFwiICYmIGNoYXIgPD0gXCI5XCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIChjaGFyID49IFwiYVwiICYmIGNoYXIgPD0gXCJ6XCIpIHx8IChjaGFyID49IFwiQVwiICYmIGNoYXIgPD0gXCJaXCIpIHx8IGNoYXIgPT09IFwiJFwiIHx8IGNoYXIgPT09IFwiX1wiXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhTnVtZXJpYyhjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGlzQWxwaGEoY2hhcikgfHwgaXNEaWdpdChjaGFyKTtcbn1cbiIsImltcG9ydCB7IGlzQWxwaGEsIGlzQWxwaGFOdW1lcmljLCBpc0RpZ2l0IH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGNvbW1lbnRFbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgeyBkZWZpbml0aW9ucywgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBJbmRleCBjaGlsZHJlbiBieSBjaGFyYWN0ZXIgY29kZS4gQSBsZWFmIGhhcyBsZW5ndGggemVyby5cbmludGVyZmFjZSBPcGVyYXRvciBleHRlbmRzIEFycmF5PE9wZXJhdG9yPiB7XG4gIHR5cGU/OiBUb2tlbklkO1xufVxuXG4vLyBFYWNoIHByZWZpeCBvZiBhIG11bHRpLWNoYXJhY3RlciBvcGVyYXRvciBpcyBpdHNlbGYgYSB2YWxpZCB0b2tlbi5cbi8vIEJ1aWxkIGEgcHJlZml4IHRyZWUgb25jZSB0byBtYXRjaCB0aGUgbG9uZ2VzdCBzcGVsbGluZyB3aXRob3V0IG1ha2luZ1xuLy8gdGVtcG9yYXJ5IHN1YnN0cmluZ3Mgb24gZWFjaCBzY2FuLlxuZnVuY3Rpb24gbG9va3VwVGFibGVzKCkge1xuICBjb25zdCB3b3JkczogUmVjb3JkPHN0cmluZywgVG9rZW5JZD4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBjb25zdCByb290OiBPcGVyYXRvciA9IFtdO1xuICBkZWZpbml0aW9ucy5mb3JFYWNoKChbbmFtZSwgLCAuLi5zeW1ib2xzXSwgaW5kZXgpID0+IHtcbiAgICBjb25zdCB0eXBlID0gaW5kZXggYXMgVG9rZW5JZDtcbiAgICBpZiAodHlwZSA+PSBUb2tlblR5cGUuQW5kKSB3b3Jkc1tuYW1lLnRvTG93ZXJDYXNlKCldID0gdHlwZTtcbiAgICBmb3IgKGNvbnN0IHN5bWJvbCBvZiBzeW1ib2xzKSB7XG4gICAgICBsZXQgbm9kZSA9IHJvb3Q7XG4gICAgICBmb3IgKGNvbnN0IGNoYXIgb2Ygc3ltYm9sKSB7XG4gICAgICAgIG5vZGUgPSBub2RlW2NoYXIuY2hhckNvZGVBdCgwKV0gPz89IFtdO1xuICAgICAgfVxuICAgICAgbm9kZS50eXBlID0gdHlwZTtcbiAgICB9XG4gIH0pO1xuICByZXR1cm4geyB3b3Jkczogd29yZHMsIG9wZXJhdG9yczogcm9vdCB9O1xufVxuY29uc3QgdGFibGVzID0gLyogQF9fUFVSRV9fICovIGxvb2t1cFRhYmxlcygpO1xuXG4vLyBTdGlja3kgbWF0Y2hpbmcgc3RhcnRzIGF0IHRoZSBkaWdpdCBhbHJlYWR5IHJlY29nbml6ZWQgYnkgdGhlIHNjYW5uZXIuXG4vLyBLZWVwIHRoZSBmdWxsIHNwZWxsaW5nLCBpbmNsdWRpbmcgYW55IGluY29tcGxldGUgZXhwb25lbnQsIGluIG9uZSB0b2tlbi5cbmNvbnN0IG51bWJlciA9IC9cXGQrKD86XFwuXFxkKyk/KD86W2VFXVsrLV0/XFxkKik/L3k7XG5cbmV4cG9ydCBjbGFzcyBTY2FubmVyIHtcbiAgLyoqIFNvdXJjZSBmcm9tIHRoZSBtb3N0IHJlY2VudCBzY2FuLiAqL1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIC8qKiBUb2tlbnMgZW1pdHRlZCBzbyBmYXIsIGluY2x1ZGluZyBhIHBhcnRpYWwgcmVzdWx0IGlmIHNjYW5uaW5nIGZhaWxzLiAqL1xuICBwdWJsaWMgdG9rZW5zOiBUb2tlbltdO1xuXG4gIHB1YmxpYyBzY2FuKHNvdXJjZTogc3RyaW5nKTogVG9rZW5bXSB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgY29uc3QgdG9rZW5zOiBUb2tlbltdID0gW107XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgLy8gQ29sdW1ucyBjb3VudCBmcm9tIHRoZSBtb3N0IHJlY2VudCBuZXdsaW5lIHRvIHRoZSBlbmQgb2YgZWFjaCB0b2tlbi5cbiAgICBsZXQgY3VycmVudCA9IDAsIGxpbmUgPSAxLCBsaW5lU3RhcnQgPSAwO1xuXG4gICAgd2hpbGUgKGN1cnJlbnQgPCBzb3VyY2UubGVuZ3RoKSB7XG4gICAgICBjb25zdCBzdGFydCA9IGN1cnJlbnQ7XG4gICAgICBjb25zdCBjaGFyID0gc291cmNlW2N1cnJlbnQrK107XG4gICAgICBpZiAoY2hhciA9PT0gXCJcXG5cIikge1xuICAgICAgICBsaW5lKys7XG4gICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgaWYgKGNoYXIgPT09IFwiIFwiIHx8IGNoYXIgPT09IFwiXFx0XCIgfHwgY2hhciA9PT0gXCJcXHJcIikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNvbW1lbnQgPSBjaGFyID09PSBcIi9cIiAmJiBjb21tZW50RW5kKHNvdXJjZSwgc3RhcnQpO1xuICAgICAgbGV0IHR5cGU6IFRva2VuSWQsIHRleHQ6IHN0cmluZywgbGl0ZXJhbDogc3RyaW5nIHwgbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBpZiAoY29tbWVudCB8fCBjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSB7XG4gICAgICAgIC8vIE9ubHkgc3RyaW5ncyBhbmQgY29tbWVudHMgY2FuIHNwYW4gbGluZXMuIEEgbWlzc2luZyB0ZXJtaW5hdG9yXG4gICAgICAgIC8vIHN0aWxsIGFkdmFuY2VzIHRvIEVPRiBzbyB0aGUgZGlhZ25vc3RpYyBoYXMgdGhlIHJpZ2h0IGxvY2F0aW9uLlxuICAgICAgICBjb25zdCBlbmQgPSBjb21tZW50IHx8IHNvdXJjZS5pbmRleE9mKGNoYXIsIGN1cnJlbnQpO1xuICAgICAgICB3aGlsZSAoY3VycmVudCA8IChlbmQgPCAwID8gc291cmNlLmxlbmd0aCA6IGVuZCkpIHtcbiAgICAgICAgICBpZiAoc291cmNlW2N1cnJlbnQrK10gPT09IFwiXFxuXCIpIHtcbiAgICAgICAgICAgIGxpbmUrKztcbiAgICAgICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChlbmQgPCAwKSB7XG4gICAgICAgICAgY29uc3QgbG9jYXRpb24gPSB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH07XG4gICAgICAgICAgaWYgKGNvbW1lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgbG9jYXRpb24pO1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IGNoYXIgfSwgbG9jYXRpb24pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjb21tZW50KSBjb250aW51ZTtcbiAgICAgICAgdHlwZSA9IGNoYXIgPT09IFwiYFwiID8gVG9rZW5UeXBlLlRlbXBsYXRlIDogVG9rZW5UeXBlLlN0cmluZztcbiAgICAgICAgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQuc2xpY2UoMSwgLTEpO1xuICAgICAgfSBlbHNlIGlmIChpc0FscGhhKGNoYXIpKSB7XG4gICAgICAgIHdoaWxlIChpc0FscGhhTnVtZXJpYyhzb3VyY2UuY2hhckF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjaGFyKSkge1xuICAgICAgICBudW1iZXIubGFzdEluZGV4ID0gc3RhcnQ7XG4gICAgICAgIG51bWJlci50ZXN0KHNvdXJjZSk7XG4gICAgICAgIGN1cnJlbnQgPSBudW1iZXIubGFzdEluZGV4O1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NoYXIuY2hhckNvZGVBdCgwKV07XG4gICAgICAgIGlmICghb3ApIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiwgeyBjaGFyOiBjaGFyIH0sXG4gICAgICAgICAgICB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH0pO1xuICAgICAgICB9XG4gICAgICAgIHdoaWxlIChvcC5sZW5ndGgpIHtcbiAgICAgICAgICBjb25zdCBsb25nZXIgPSBvcFtzb3VyY2UuY2hhckNvZGVBdChjdXJyZW50KV07XG4gICAgICAgICAgaWYgKCFsb25nZXIpIGJyZWFrO1xuICAgICAgICAgIGN1cnJlbnQrKztcbiAgICAgICAgICBvcCA9IGxvbmdlcjtcbiAgICAgICAgfVxuICAgICAgICB0eXBlID0gb3AudHlwZTtcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICB9XG4gICAgICB0b2tlbnMucHVzaChuZXcgVG9rZW4odHlwZSwgdGV4dCwgbGl0ZXJhbCwgbGluZSwgY3VycmVudCAtIGxpbmVTdGFydCArIDEpKTtcbiAgICB9XG4gICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKFRva2VuVHlwZS5Fb2YsIFwiXCIsIG51bGwsIGxpbmUsIDApKTtcbiAgICByZXR1cm4gdG9rZW5zO1xuICB9XG59XG4iLCIvLyBWOCBtYXkga2VlcCBldmVyeSByZWNlaXZlciBvbiB0aGUgY2FsbCBzdGFjayByZWFjaGFibGUgdmlhIHNpZ25hbC5yZWFzb24uXG4vLyBSZXNvbHZlIHRoZSBsYXp5IHN0YWNrIGJlZm9yZSBzaGFyaW5nIGEgZnJlc2ggY2FuY2VsbGF0aW9uIHdpdGggbGlzdGVuZXJzLlxuZXhwb3J0IGZ1bmN0aW9uIGFib3J0T3duZXIob3duZXI/OiBBYm9ydENvbnRyb2xsZXIpIHtcbiAgaWYgKCFvd25lcikgcmV0dXJuO1xuICBjb25zdCByZWFzb24gPSBuZXcgRE9NRXhjZXB0aW9uKFwiT3BlcmF0aW9uIGFib3J0ZWRcIiwgXCJBYm9ydEVycm9yXCIpO1xuICB0cnkgeyB2b2lkIHJlYXNvbi5zdGFjazsgfSBjYXRjaCB7IC8qIGN1c3RvbSBzdGFjayBmb3JtYXR0ZXIgKi8gfVxuICBvd25lci5hYm9ydChyZWFzb24pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb25BYm9ydChzaWduYWw6IEFib3J0U2lnbmFsIHwgdW5kZWZpbmVkLCBzdG9wOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChzaWduYWw/LmFib3J0ZWQpIHN0b3AoKTtcbiAgZWxzZSBzaWduYWw/LmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wLCB7IG9uY2U6IHRydWUgfSk7XG59XG4iLCIvLy8gPHJlZmVyZW5jZSBsaWI9XCJlczIwMjEud2Vha3JlZlwiIC8+XG5cbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5cbmV4cG9ydCB0eXBlIEVycm9yUGhhc2UgPSAncmVuZGVyJyB8ICd3YXRjaGVyJyB8ICdldmVudCc7XG5cbmV4cG9ydCB0eXBlIEVycm9ySGFuZGxlckZuID0gKFxuICBlcnJvcjogRXJyb3IsXG4gIGNvbnRleHQ6IHsgY29tcG9uZW50PzogYW55OyBwaGFzZTogRXJyb3JQaGFzZSB9XG4pID0+IHZvaWQ7XG5cbmxldCBnbG9iYWxIYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IG51bGwgPSBudWxsO1xuXG5leHBvcnQgZnVuY3Rpb24gc2V0RXJyb3JIYW5kbGVyKGhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgdW5kZWZpbmVkKTogdm9pZCB7XG4gIGdsb2JhbEhhbmRsZXIgPSBoYW5kbGVyID8/IG51bGw7XG59XG5cbi8vIFRocm93biB2YWx1ZXMgbWF5IGxhY2sgYSBwcm90b3R5cGUgb3IgdGhyb3cgZHVyaW5nIGNvbnZlcnNpb24uXG5mdW5jdGlvbiBub3JtYWxpemUoZXJyb3I6IHVua25vd24pIHtcbiAgdHJ5IHsgcmV0dXJuIGVycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvciA6IG5ldyBFcnJvcihTdHJpbmcoZXJyb3IpKTsgfVxuICBjYXRjaCB7IHJldHVybiBuZXcgRXJyb3IoXCJVbmtub3duIGVycm9yXCIpOyB9XG59XG5cbnR5cGUgUmVwb3J0ID0gKGVycm9yOiB1bmtub3duKSA9PiB2b2lkO1xuLy8gQ29uc3VtZXJzIHRhcmdldGluZyBFUzIwMjAgbmVlZCBubyBhbWJpZW50IFdlYWtSZWYgZGVjbGFyYXRpb24uXG50eXBlIFJlZmVyZW5jZTxUPiA9IHsgZGVyZWYoKTogVCB8IHVuZGVmaW5lZCB9O1xuY29uc3QgaGFuZGxlcnMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtNYXA8b2JqZWN0LCBXZWFrTWFwPFJlZmVyZW5jZTxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG5leHBvcnQgZnVuY3Rpb24gd2VhazxUIGV4dGVuZHMgb2JqZWN0Pihvd25lcjogVCk6IFJlZmVyZW5jZTxUPiB8IGZhbHNlIHtcbiAgcmV0dXJuIHR5cGVvZiBXZWFrUmVmICE9PSBcInVuZGVmaW5lZFwiICYmIG5ldyBXZWFrUmVmKG93bmVyKTtcbn1cblxuLy8gQSBwZW5kaW5nIHByb21pc2UgY2FuIG91dGxpdmUgYW4gZW50aXJlIGFwcC4gS2VlcCB0aGUgcmVwb3J0ZXIgYWxpdmUgb25seVxuLy8gd2hpbGUgYm90aCBpdHMgb3duZXIgYW5kIHRoaXMgcGFydGljdWxhciBwcm9taXNlIHJlYWN0aW9uIGFyZSByZWFjaGFibGUuXG5mdW5jdGlvbiByZWplY3QocmVmOiBSZWZlcmVuY2U8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGNvbnN0IHJlZiA9IG93bmVyICYmIHdlYWsob3duZXIpO1xuICBpZiAocmVmKSB7XG4gICAgbGV0IHBlbmRpbmcgPSBoYW5kbGVycy5nZXQob3duZXIpO1xuICAgIGlmICghcGVuZGluZykgaGFuZGxlcnMuc2V0KG93bmVyLCBwZW5kaW5nID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgcGVuZGluZy5zZXQocmVmLCByZXBvcnQpO1xuICAgIC8vIEEgY2xvc3VyZSBoZXJlIGNhbiBjYXB0dXJlIG93bmVyIGFmdGVyIG1pbmlmaWVyIGlubGluaW5nLlxuICAgIHJlcG9ydCA9IHJlamVjdC5iaW5kKG51bGwsIHJlZik7XG4gIH1cbiAgdm9pZCBzZXR0bGUocmVzdWx0LCByZXBvcnQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcnVuVGFzayhpbnN0YW5jZTogQ29tcG9uZW50IHwgdW5kZWZpbmVkLCB0YXNrOiAoKCkgPT4gdm9pZCkgfCBcIm9uQ2hhbmdlc1wiIHwgXCJvblJlbmRlclwiIHwgXCJvbkRlc3Ryb3lcIikge1xuICB0cnkge1xuICAgIG9ic2VydmVSZXN1bHQodHlwZW9mIHRhc2sgPT09IFwiZnVuY3Rpb25cIiA/IHRhc2soKSA6IGluc3RhbmNlW3Rhc2tdPy4oKSwgaW5zdGFuY2UpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZUVycm9yKGVycm9yOiB1bmtub3duLCBwaGFzZTogRXJyb3JQaGFzZSwgY29tcG9uZW50PzogYW55KTogdm9pZCB7XG4gIGNvbnN0IGVyciA9IG5vcm1hbGl6ZShlcnJvcik7XG4gIGNvbnN0IGxvZyA9ICgpID0+IHtcbiAgICB0cnkgeyBjb25zb2xlLmVycm9yKGBbS2FzcGVyXSBFcnJvciBkdXJpbmcgJHtwaGFzZX06YCwgZXJyKTsgfVxuICAgIGNhdGNoIHsgLyogYSBicm9rZW4gbG9nZ2VyIG11c3Qgbm90IGludGVycnVwdCBvdGhlciBhcHBsaWNhdGlvbnMgKi8gfVxuICB9O1xuICBjb25zdCBmYWxsYmFjayA9ICgpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaGFuZGxlciA9IGNvbXBvbmVudD8udHJhbnNwaWxlcj8ub25FcnJvciA/PyBnbG9iYWxIYW5kbGVyO1xuICAgICAgaWYgKGhhbmRsZXIpIHJldHVybiBvYnNlcnZlUmVzdWx0KGhhbmRsZXIoZXJyLCB7IGNvbXBvbmVudDogY29tcG9uZW50LCBwaGFzZTogcGhhc2UgfSksIGNvbXBvbmVudCwgbG9nKTtcbiAgICB9IGNhdGNoIHsgLyogbG9nIHRoZSBvcmlnaW5hbCBmYWlsdXJlICovIH1cbiAgICBsb2coKTtcbiAgfTtcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2NhbCA9IGNvbXBvbmVudD8ub25FcnJvcjtcbiAgICBpZiAodHlwZW9mIGxvY2FsID09PSBcImZ1bmN0aW9uXCIpIHJldHVybiBvYnNlcnZlUmVzdWx0KFJlZmxlY3QuYXBwbHkobG9jYWwsIGNvbXBvbmVudCwgW2VyciwgcGhhc2VdKSwgY29tcG9uZW50LCBmYWxsYmFjayk7XG4gIH0gY2F0Y2ggeyAvKiB0cnkgdGhlIGFwcGxpY2F0aW9uIGhhbmRsZXIgKi8gfVxuICBmYWxsYmFjaygpO1xufVxuIiwiaW1wb3J0IHsgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBMaXN0ZW5lciA9ICgpID0+IHZvaWQ7XG4vLyBUaGUgc2FtZSBjYWxsYWJsZSBvd25zIGl0cyByZWFkIGN1cnNvciwgZGVwZW5kZW5jaWVzIGFuZCBxdWV1ZSBlbnRyeS5cbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYge1xuICBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjtcbiAgLy8gVW5kZWZpbmVkIG1lYW5zIGlkbGUuIE51bGwgcXVldWVzIGEgcnVuIHdpdGggbm8gaW5jb21pbmcgd3JpdGUuXG4gIGNhdXNlPzogV3JpdGUgfCBudWxsO1xuICBjdXJzb3I/OiBudW1iZXI7XG4gIGRlcHM/OiBTaWduYWw8YW55PltdO1xuICBzdG9wcGVkPzogYm9vbGVhbjtcbiAgcnVubmluZz86IGJvb2xlYW47XG59O1xuXG5leHBvcnQgZnVuY3Rpb24gaXNRdWV1ZWQocnVuPzogU3Vic2NyaWJlcikge1xuICByZXR1cm4gcnVuPy5jYXVzZSAhPT0gdW5kZWZpbmVkO1xufVxuXG5sZXQgYWN0aXZlRWZmZWN0OiBTdWJzY3JpYmVyIHwgdW5kZWZpbmVkO1xuXG4vLyBBIHN0cnVjdHVyYWwgcmVuZGVyIG1heSBiZSBjYW5jZWxlZC4gTGVhdmUgdGhlIGN1cnJlbnQgYmluZGluZydzXG4vLyBzdWJzY3JpcHRpb25zIGludGFjdCB1bnRpbCBpdCBpcyBhY3R1YWxseSByZWZyZXNoZWQgb3IgZGlzcG9zZWQuXG5leHBvcnQgZnVuY3Rpb24gcmV0YWluRGVwZW5kZW5jaWVzKCkge1xuICBpZiAoYWN0aXZlRWZmZWN0KSBhY3RpdmVFZmZlY3QuY3Vyc29yID0gYWN0aXZlRWZmZWN0LmRlcHMubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiB0cmltKG9ic2VydmVyOiBTdWJzY3JpYmVyLCBsZW5ndGg6IG51bWJlcikge1xuICB3aGlsZSAob2JzZXJ2ZXIuZGVwcy5sZW5ndGggPiBsZW5ndGgpIG9ic2VydmVyLmRlcHMucG9wKCkhLnVuc3Vic2NyaWJlKG9ic2VydmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVudHJhY2tlZDxUPihmbjogKCkgPT4gVCk6IFQge1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcmV0dXJuIGZuKCk7IH0gZmluYWxseSB7IGFjdGl2ZUVmZmVjdCA9IHBhcmVudDsgfVxufVxuXG5sZXQgYmF0Y2hEZXB0aCA9IDA7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG4vLyBOb256ZXJvIHdoaWxlIHJlZnJlc2hpbmcgZGVyaXZlZCBjYWxsYmFja3MuIE5lc3RlZCByZWFkcyBwdWxsIGltbWVkaWF0ZWx5LlxubGV0IG5lc3RpbmcgPSAwO1xubGV0IGxpbWl0OiBFcnJvciB8IHVuZGVmaW5lZDtcbmxldCBzZXR0bGVtZW50ID0gMDtcbi8vIERpcmVjdCByZWFkcyBjYW4gdGhyb3cgaW1tZWRpYXRlbHkuIFN1cmZhY2UgdGhlIGZpcnN0IHF1ZXVlZCBmYWlsdXJlIGFmdGVyXG4vLyBhbGwgb3RoZXIgc3Vic2NyaWJlcnMgaGF2ZSBoYWQgYSBjaGFuY2UgdG8gcnVuLlxubGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbmNvbnN0IGVmZmVjdHM6IFN1YnNjcmliZXJbXSA9IFtdO1xuY29uc3Qgbm90aWZpY2F0aW9uczogTGlzdGVuZXJbXSA9IFtdO1xuLy8gUHVyZSBjb21wdXRlZCBwcm9wYWdhdGlvbiBwYXNzZXMgdGhlIGluY29taW5nIGxpbmsgdGhyb3VnaCB1bmNoYW5nZWQuXG4vLyBDb3VudCBlYWNoIGRlc3RpbmF0aW9uIG9uY2UgcGVyIHJ1biwga2VlcGluZyBpbmRpdmlkdWFsIG5vdGlmaWNhdGlvbnMgZGlzdGluY3QuXG50eXBlIFdyaXRlID0geyB0YXJnZXQ6IFNpZ25hbDxhbnk+OyBwYXJlbnQ6IFdyaXRlIHwgbnVsbDsgcmVwbGF5cz86IG51bWJlciB9O1xubGV0IGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xubGV0IGRlc3RpbmF0aW9uczogKFdyaXRlICYgeyBvdGhlcnM/OiBTZXQ8U2lnbmFsPGFueT4+IH0pIHwgdW5kZWZpbmVkO1xudHlwZSBBbmNlc3RyeSA9IFdlYWtTZXQ8V3JpdGU+O1xubGV0IHJ1bnM6IE1hcDxTaWduYWw8YW55PiwgbnVtYmVyIHwgQW5jZXN0cnk+IHwgdW5kZWZpbmVkO1xubGV0IHdhdGNoZXI6IFdhdGNoZXI8YW55PiB8IHVuZGVmaW5lZDtcbmxldCBibG9ja2VkOiBNYXA8V2F0Y2hlcjxhbnk+LCBXcml0ZT4gfCB1bmRlZmluZWQ7XG5cbmZ1bmN0aW9uIGZpcnN0V3JpdGUodGFyZ2V0OiBTaWduYWw8YW55PiwgbGluazogV3JpdGUgfCBudWxsLCBoaXN0b3J5PzogQW5jZXN0cnkpIHtcbiAgLy8gQSBtaXNzIHJ1bGVzIG91dCBldmVyeSBhbmNlc3RvciB2aXNpdGVkLiBDYWNoZSBqdXN0IHRoZSBtaWRwb2ludCBzb1xuICAvLyBzaWJsaW5nIHJlbGF5cyBzaGFyZSBwcm9ncmVzcyB3aXRob3V0IHJldGFpbmluZyB0aGUgZW50aXJlIHBhdGguXG4gIGxldCBmaXJzdDogV3JpdGUgfCB1bmRlZmluZWQ7XG4gIGxldCBtaWRkbGUgPSBsaW5rLCBzdGVwID0gZmFsc2U7XG4gIGZvciAoOyBsaW5rICYmICFoaXN0b3J5Py5oYXMobGluayk7IGxpbmsgPSBsaW5rLnBhcmVudCkge1xuICAgIGlmIChsaW5rLnRhcmdldCA9PT0gdGFyZ2V0KSBmaXJzdCA9IGxpbms7XG4gICAgaWYgKHN0ZXApIG1pZGRsZSA9IG1pZGRsZS5wYXJlbnQ7XG4gICAgc3RlcCA9ICFzdGVwO1xuICB9XG4gIGlmICghZmlyc3QpIGhpc3Rvcnk/LmFkZChtaWRkbGUpO1xuICByZXR1cm4gZmlyc3Q7XG59XG5cbmZ1bmN0aW9uIHRyYWNlV3JpdGUodGFyZ2V0OiBTaWduYWw8YW55Pikge1xuICBpZiAoIWZsdXNoaW5nICYmICFuZXN0aW5nKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgbGluazogV3JpdGUgPSB7IHRhcmdldDogdGFyZ2V0LCBwYXJlbnQ6IGNhdXNlIH07XG4gIGlmICghY2F1c2UgfHwgZGVzdGluYXRpb25zPy50YXJnZXQgPT09IHRhcmdldCB8fCBkZXN0aW5hdGlvbnM/Lm90aGVycz8uaGFzKHRhcmdldCkpIHJldHVybiBsaW5rO1xuICBydW5zID8/PSBuZXcgTWFwKCk7XG4gIGNvbnN0IGhpc3RvcnkgPSBydW5zLmdldCh0YXJnZXQpID8/IDA7XG4gIC8vIE9ubHkgY2hlY2sgYW5jZXN0cnkgb25jZSBhIHNpZ25hbCBpcyB3cml0dGVuIGZyZXF1ZW50bHkgaW4gdGhpcyBmbHVzaC5cbiAgaWYgKHR5cGVvZiBoaXN0b3J5ID09PSBcIm51bWJlclwiKSB7XG4gICAgcnVucy5zZXQodGFyZ2V0LCBoaXN0b3J5IDwgOTkgPyBoaXN0b3J5ICsgMSA6IG5ldyBXZWFrU2V0KCkpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGZpcnN0ID0gZmlyc3RXcml0ZSh0YXJnZXQsIGNhdXNlLCBoaXN0b3J5KTtcbiAgICBpZiAoZmlyc3QgJiYgKGZpcnN0LnJlcGxheXMgPSAoZmlyc3QucmVwbGF5cyA/PyAwKSArIDEpID49IDEwMCkge1xuICAgICAgaWYgKHdhdGNoZXIpIChibG9ja2VkID8/PSBuZXcgTWFwKCkpLnNldCh3YXRjaGVyLCBmaXJzdCk7XG4gICAgICB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBzaWduYWwgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgIH1cbiAgfVxuICBpZiAoIWRlc3RpbmF0aW9ucykgZGVzdGluYXRpb25zID0gbGluaztcbiAgZWxzZSAoZGVzdGluYXRpb25zLm90aGVycyA/Pz0gbmV3IFNldCgpKS5hZGQodGFyZ2V0KTtcbiAgcmV0dXJuIGxpbms7XG59XG5cbi8vIEJvdGggYW4gZWZmZWN0IGFuZCB0aGUgb2JzZXJ2ZXIgYmVoaW5kIGEgY29tcHV0ZWQgb3duIHRoZWlyIHF1ZXVlZCB3cml0ZS5cbi8vIENsZWFyIGl0IGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN1YnNlcXVlbnQgY2hhbmdlIGNhbiBlbnF1ZXVlIGFub3RoZXIgcnVuLlxuZnVuY3Rpb24gZGlzcGF0Y2gocnVuOiBTdWJzY3JpYmVyKSB7XG4gIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICBpZiAoYmF0Y2hEZXB0aCB8fCBmbHVzaGluZykgcmV0dXJuO1xuICBmbHVzaGluZyA9IHRydWU7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICBsZXQgZWZmZWN0SW5kZXggPSAwLCBpbmRleCA9IDA7XG4gIHRyeSB7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkgQ29tcHV0ZWRTaWduYWwuc2V0dGxlKCk7XG4gICAgICBpZiAoZWZmZWN0SW5kZXggPCBlZmZlY3RzLmxlbmd0aCkge1xuICAgICAgICBkaXNwYXRjaChlZmZlY3RzW2VmZmVjdEluZGV4KytdKTtcbiAgICAgIH0gZWxzZSBpZiAoaW5kZXggPCBub3RpZmljYXRpb25zLmxlbmd0aCkge1xuICAgICAgICB0cnkgeyBub3RpZmljYXRpb25zW2luZGV4KytdKCk7IH0gY2F0Y2ggKGVycm9yKSB7IHdhdGNoZXJFcnJvcihlcnJvcik7IH1cbiAgICAgIH0gZWxzZSBicmVhaztcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgY2F1c2UgPSBudWxsO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSBydW5zID0gYmxvY2tlZCA9IHVuZGVmaW5lZDtcbiAgICBlZmZlY3RzLmxlbmd0aCA9IG5vdGlmaWNhdGlvbnMubGVuZ3RoID0gMDtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG5mdW5jdGlvbiB3YXRjaGVyRXJyb3IoZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiKTtcbn1cblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxPcHRpb25zIHtcbiAgc2lnbmFsPzogQWJvcnRTaWduYWw7XG59XG5cbmV4cG9ydCBjbGFzcyBTaWduYWw8VD4ge1xuICBwcm90ZWN0ZWQgX3ZhbHVlOiBUO1xuICBwcml2YXRlIHN1YnNjcmliZXJzOiBNYXA8U3Vic2NyaWJlciwgbnVtYmVyPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSB3YXRjaGVycz86IFNldDxXYXRjaGVyPFQ+PjtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsVmFsdWU6IFQpIHtcbiAgICB0aGlzLl92YWx1ZSA9IGluaXRpYWxWYWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0cmFjaygpIHtcbiAgICBjb25zdCBvYnNlcnZlciA9IGFjdGl2ZUVmZmVjdDtcbiAgICBpZiAoIW9ic2VydmVyIHx8IG9ic2VydmVyLnN0b3BwZWQpIHJldHVybjtcbiAgICAvLyBNb3N0IHJ1bnMgcmVhZCB0aGUgc2FtZSBzaWduYWxzIGluIG9yZGVyLiBLZWVwIHRoYXQgcHJlZml4IHN1YnNjcmliZWRcbiAgICAvLyBhbmQgb25seSByZXBsYWNlIHRoZSB0YWlsIHdoZW4gYSBicmFuY2ggY2hhbmdlcy5cbiAgICBpZiAob2JzZXJ2ZXIuZGVwc1tvYnNlcnZlci5jdXJzb3JdICE9PSB0aGlzKSB7XG4gICAgICBjb25zdCBpbmRleCA9IHRoaXMuc3Vic2NyaWJlcnM/LmdldChvYnNlcnZlcik7XG4gICAgICBpZiAoaW5kZXggIT09IHVuZGVmaW5lZCAmJiBpbmRleCA8IG9ic2VydmVyLmN1cnNvcikgcmV0dXJuO1xuICAgICAgLy8gQSBzaW5nbGUgZGVwZW5kZW5jeSBpcyBjb21tb24uIFN0YXJ0IHdpdGggb25lIHNsb3QgYW5kIHJldXNlIHRoZVxuICAgICAgLy8gc2FtZSBhcnJheSB3aGVuIGxhdGVyIHJ1bnMgY2hhbmdlIHRoZSBmaXJzdCBkZXBlbmRlbmN5LlxuICAgICAgaWYgKCFvYnNlcnZlci5kZXBzLmxlbmd0aCkgb2JzZXJ2ZXIuZGVwcyA9IFt0aGlzXTtcbiAgICAgIGVsc2Uge1xuICAgICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgICAgICBvYnNlcnZlci5kZXBzLnB1c2godGhpcyk7XG4gICAgICB9XG4gICAgICAodGhpcy5zdWJzY3JpYmVycyA/Pz0gbmV3IE1hcCgpKS5zZXQob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICAgIG9ic2VydmVyLmN1cnNvcisrO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIHRoaXMudHJhY2soKTtcbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgbm90aWZ5KG1hcmtPbmx5ID0gZmFsc2UsIHNvdXJjZSA9IGNhdXNlKSB7XG4gICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBbc3ViLCBpbmRleF0gb2YgdGhpcy5zdWJzY3JpYmVycykge1xuICAgICAgLy8gRHVyaW5nIGV2YWx1YXRpb24gb25seSB0aGUgYWxyZWFkeS1yZWFkIHByZWZpeCBpcyBsaXZlLiBUaGlzIGFsc29cbiAgICAgIC8vIGFwcGxpZXMgd2hlbiBhIG5lc3RlZCBvYnNlcnZlciBpcyBydW5uaW5nIG9uIGJlaGFsZiBvZiBpdHMgcGFyZW50LlxuICAgICAgaWYgKGluZGV4ID49IHN1Yi5jdXJzb3IpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IHN1Yi5kZXJpdmVkO1xuICAgICAgaWYgKG1hcmtPbmx5KSB7XG4gICAgICAgIGlmICghaXRlbSB8fCBpdGVtLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgY29udGludWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoaXNRdWV1ZWQoc3ViKSkgY29udGludWU7XG4gICAgICAgIHN1Yi5jYXVzZSA9IHNvdXJjZTtcbiAgICAgIH1cbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGVmZmVjdHMucHVzaChzdWIpO1xuICAgIH1cbiAgfVxuXG4gIHNldCB2YWx1ZShuZXdWYWx1ZTogVCkge1xuICAgIGlmICh0aGlzLl92YWx1ZSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgIGlmICghdGhpcy5zdWJzY3JpYmVycyAmJiAhdGhpcy53YXRjaGVycykge1xuICAgICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgc291cmNlID0gY2F1c2U7XG4gICAgICBpZiAodGhpcy53cml0YWJsZSkge1xuICAgICAgICBpZiAoYWN0aXZlRWZmZWN0Py5kZXJpdmVkICYmICh0aGlzLnN1YnNjcmliZXJzPy5nZXQoYWN0aXZlRWZmZWN0KSA/PyBJbmZpbml0eSkgPCBhY3RpdmVFZmZlY3QuY3Vyc29yKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICB9XG4gICAgICAgIHNvdXJjZSA9IHRyYWNlV3JpdGUodGhpcyk7XG4gICAgICAgIGlmICghc291cmNlICYmIHRoaXMud2F0Y2hlcnMpIHNvdXJjZSA9IHsgdGFyZ2V0OiB0aGlzLCBwYXJlbnQ6IG51bGwgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFZhbHVlID0gdGhpcy5fdmFsdWU7XG4gICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgdGhpcy5ub3RpZnkoZmFsc2UsIHNvdXJjZSk7XG4gICAgICBpZiAodGhpcy53YXRjaGVycykgZm9yIChjb25zdCBmbiBvZiB0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIG5vdGlmaWNhdGlvbnMucHVzaCgoKSA9PiB7XG4gICAgICAgICAgY29uc3QgbG9vcCA9IGJsb2NrZWQ/LmdldChmbik7XG4gICAgICAgICAgaWYgKGxvb3AgJiYgZmlyc3RXcml0ZShsb29wLnRhcmdldCwgc291cmNlKSA9PT0gbG9vcCkgcmV0dXJuO1xuICAgICAgICAgIHdhdGNoZXIgPSBmbjtcbiAgICAgICAgICBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgICAgZm4obmV3VmFsdWUsIG9sZFZhbHVlKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmbHVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIG9uQ2hhbmdlKGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICAgIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgICAvLyBSZXRhaW5pbmcgYSBzdG9wcGVkIGhhbmRsZSBtdXN0IG5vdCBwaW4gdGhlIHNpZ25hbCBvciBjYWxsYmFjay5cbiAgICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXRoaXMtYWxpYXMgLS0gY2xlYXIgdGhlIHJlZmVyZW5jZSBvbiBzdG9wXG4gICAgbGV0IHNvdXJjZTogdGhpcyB8IHVuZGVmaW5lZCA9IHRoaXM7XG4gICAgY29uc3Qgd2F0Y2g6IFdhdGNoZXI8VD4gPSAodmFsdWUsIG9sZCkgPT4ge1xuICAgICAgLy8gQSBxdWV1ZWQgd2F0Y2hlciBjYW4gb3V0bGl2ZSBzdG9wKCkgb3IgcnVuIGJlZm9yZSBpdHMgYWJvcnQgbGlzdGVuZXIuXG4gICAgICBpZiAoc291cmNlICYmICFhYm9ydD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChmbih2YWx1ZSwgb2xkKSwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgIH07XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFzb3VyY2UpIHJldHVybjtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgICAgc291cmNlID0gZm4gPSBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgICB9O1xuICAgIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgcnVuOiBTdWJzY3JpYmVyO1xuICBtYXJrZWQgPSAwO1xuICBwcml2YXRlIHBhc3M/OiBudW1iZXI7XG4gIHByaXZhdGUgZmFpbHVyZT86IHsgZXJyb3I6IHVua25vd247IHBhc3M6IG51bWJlciB9O1xuXG4gIGNvbnN0cnVjdG9yKGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICAgIHN1cGVyKHVuZGVmaW5lZCBhcyBUKTtcbiAgICBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwsIHRoaXMpO1xuICB9XG5cbiAgY29tcHV0ZShmbjogKCkgPT4gVCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAvLyBBIGNhdWdodCByZWN1cnNpdmUgcmVhZCBjYW4gZmVlZCBhIGxvb3Agb2YgZmFsbGJhY2sgdmFsdWVzLlxuICAgICAgLy8gQ2hlY2sgdGhlIGxpdmUgZ3JhcGggb25seSB3aGVuIGEgbm9kZSB3b3VsZCBwdWJsaXNoIHR3aWNlLlxuICAgICAgaWYgKHRoaXMucGFzcyA9PT0gc2V0dGxlbWVudCkgdGhpcy5pbnB1dHModHJ1ZSk7XG4gICAgICB0aGlzLnBhc3MgPSBzZXR0bGVtZW50O1xuICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgaWYgKHRoaXMuZmFpbHVyZSAmJiBuZXh0ID09PSB0aGlzLl92YWx1ZSkgdGhpcy5ub3RpZnkoKTtcbiAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgIGlmICghbGltaXQgJiYgdGhpcy5mYWlsdXJlPy5wYXNzICE9PSBzZXR0bGVtZW50KSB0aGlzLm5vdGlmeSgpO1xuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQgPz8gZXJyb3IsIHBhc3M6IGxpbWl0ID8gLTEgOiBzZXR0bGVtZW50IH07XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gUHVsbCBvbmx5IG1hcmtlZCBpbnB1dHMgZHVyaW5nIGEgYmF0Y2guIEZvciBhIGN5Y2xlIGNoZWNrLCBmb2xsb3dcbiAgLy8gYWxsIGN1cnJlbnQgcmVhZHMgYW5kIGlnbm9yZSB0aGUgdW50cmltbWVkIHRhaWwgb2Ygb2xkZXIgZGVwZW5kZW5jaWVzLlxuICBwcml2YXRlIGlucHV0cyhjaGVja0N5Y2xlPzogYm9vbGVhbikge1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+KFt0aGlzXSk7XG4gICAgZm9yIChjb25zdCB7IHJ1biB9IG9mIHNlZW4pIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcnVuLmN1cnNvcjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gcnVuLmRlcHNbaV07XG4gICAgICAgIGlmIChjaGVja0N5Y2xlICYmIGlucHV0ID09PSB0aGlzKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsICYmIChjaGVja0N5Y2xlIHx8IGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikpIHNlZW4uYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHNlZW47XG4gIH1cblxuICAvLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4gIC8vIGVmZmVjdHMgb3Igd2F0Y2hlcnMuIEl0ZXJhdGlvbiBpbmNsdWRlcyBuZXcgd29yayBhcHBlbmRlZCBieSBlYXJsaWVyIGl0ZW1zLlxuICBzdGF0aWMgc2V0dGxlKHRhcmdldD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm5vdGlmeSh0cnVlKTtcbiAgICAvLyBBbiBleHBsaWNpdCByZWFkIGluc2lkZSBhIGJhdGNoIHNob3VsZCBub3QgZXhwb3NlIGludGVybWVkaWF0ZSB2YWx1ZXNcbiAgICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBjb25zdCBuZWVkZWQgPSB0YXJnZXQ/LmlucHV0cygpO1xuICAgIHNldHRsZW1lbnQrKztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgY29tcHV0ZWRRdWV1ZSkge1xuICAgICAgaWYgKCFpc1F1ZXVlZChpdGVtLnJ1bikgfHwgKG5lZWRlZCAmJiAhbmVlZGVkLmhhcyhpdGVtKSkpIGNvbnRpbnVlO1xuICAgICAgaXRlbS5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0KSB7XG4gICAgICBtYXJrSW5kZXggPSBjb21wdXRlZFF1ZXVlLmxlbmd0aCA9IDA7XG4gICAgICBnZW5lcmF0aW9uKys7XG4gICAgfVxuICB9XG5cbiAgLy8gV2FsayBwb3RlbnRpYWxseSBzdGFsZSBpbnB1dHMgd2l0aG91dCB1c2luZyB0aGUgSmF2YVNjcmlwdCBjYWxsIHN0YWNrLlxuICAvLyBBcyBzb29uIGFzIGFuIGlucHV0IGNoYW5nZXMsIHJ1biB0aGUgY2FsbGJhY2suIEl0cyBuZXcgYnJhbmNoIGRlY2lkZXNcbiAgLy8gd2hpY2ggZWRnZXMgYXJlIHN0aWxsIGxpdmUgYW5kIHdoZXRoZXIgdGhlcmUgaXMgYSByZWFsIGN5Y2xlLlxuICBwcml2YXRlIHZhbGlkYXRlKCkge1xuICAgIGNvbnN0IHBhdGggPSBbeyBub2RlOiB0aGlzIGFzIENvbXB1dGVkU2lnbmFsPGFueT4sIGluZGV4OiAwIH1dO1xuICAgIHdoaWxlIChwYXRoLmxlbmd0aCkge1xuICAgICAgY29uc3QgZnJhbWUgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBub2RlID0gZnJhbWUubm9kZTtcbiAgICAgIGlmICghaXNRdWV1ZWQobm9kZS5ydW4pICYmIGZyYW1lLmluZGV4IDwgbm9kZS5ydW4uZGVwcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLnJ1bi5kZXBzW2ZyYW1lLmluZGV4KytdO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCkge1xuICAgICAgICAgIGlmIChpbnB1dC5ydW4ucnVubmluZykgbm9kZS5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgICAgIGVsc2UgaWYgKGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikge1xuICAgICAgICAgICAgaW5wdXQubWFya2VkID0gMDtcbiAgICAgICAgICAgIHBhdGgucHVzaCh7IG5vZGU6IGlucHV0LCBpbmRleDogMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwYXRoLnBvcCgpO1xuICAgICAgY29uc3QgcGFyZW50ID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdPy5ub2RlO1xuICAgICAgaWYgKHBhcmVudCAmJiBpc1F1ZXVlZChub2RlLnJ1bikpIHtcbiAgICAgICAgLy8gVGhlIGRlcGVuZGVudCBtYXkgY2F0Y2ggYW5kIHJlY292ZXIgZnJvbSB0aGlzIGZhaWxlZCByZWFkLlxuICAgICAgICBub2RlLnJlZnJlc2goKTtcbiAgICAgICAgaWYgKG5vZGUuZmFpbHVyZSAmJiAhaXNRdWV1ZWQocGFyZW50LnJ1bikpIHBhcmVudC5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2goKSB7XG4gICAgY29uc3QgcnVuID0gdGhpcy5ydW47XG4gICAgaWYgKCFpc1F1ZXVlZChydW4pKSB7XG4gICAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgICB0aGlzLnZhbGlkYXRlKCk7XG4gICAgICBpZiAoIWlzUXVldWVkKHJ1bikpIHJldHVybjtcbiAgICB9XG4gICAgLy8gTmV3IGJyYW5jaGVzIGNhbiBvbmx5IGJlIGRpc2NvdmVyZWQgaW5zaWRlIHVzZXIgY2FsbGJhY2tzLiBLZWVwIHRoZVxuICAgIC8vIG5leHQgbm9kZSBxdWV1ZWQgaWYgYSBuZXN0ZWQgcHVsbCBhcHByb2FjaGVzIG5hdGl2ZSBzdGFjayBsaW1pdHMuXG4gICAgaWYgKG5lc3RpbmcgPj0gNTEyKSB7XG4gICAgICBjb25zdCBlcnJvciA9IGxpbWl0ID0gRXJyb3IoXCJOZXN0ZWQgY29tcHV0ZWQgcmVhZCBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIC8vIFJldHJ5IGZhaWxlZCByZWFkZXJzIGV2ZW4gaWYgdGhpcyBpbnB1dCBzZXR0bGVzIHRvIHRoZSBzYW1lIHZhbHVlLlxuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IC0xIH07XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubWFya2VkID0gMDtcbiAgICBjb25zdCBwcmV2aW91cyA9IGNhdXNlLCBwcmV2aW91c1dhdGNoZXIgPSB3YXRjaGVyO1xuICAgIGNvbnN0IHByZXZpb3VzRGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xuICAgIG5lc3RpbmcrKztcbiAgICB0cnkge1xuICAgICAgZGlzcGF0Y2gocnVuKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgbmVzdGluZy0tO1xuICAgICAgaWYgKCFuZXN0aW5nKSBsaW1pdCA9IHVuZGVmaW5lZDtcbiAgICAgIGNhdXNlID0gcHJldmlvdXM7XG4gICAgICB3YXRjaGVyID0gcHJldmlvdXNXYXRjaGVyO1xuICAgICAgZGVzdGluYXRpb25zID0gcHJldmlvdXNEZXN0aW5hdGlvbnM7XG4gICAgfVxuICB9XG5cbiAgcGVlaygpOiBUIHtcbiAgICBpZiAodGhpcy5ydW4ucnVubmluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFuZXN0aW5nKSBDb21wdXRlZFNpZ25hbC5zZXR0bGUodGhpcyk7XG4gICAgICBlbHNlIGlmICh0aGlzLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgdGhpcy5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhaWx1cmUpIHtcbiAgICAgIGlmIChuZXN0aW5nICYmIHRoaXMuZmFpbHVyZS5wYXNzIDwgMCkgbGltaXQgPSB0aGlzLmZhaWx1cmUuZXJyb3IgYXMgRXJyb3I7XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICAvLyBUcmFjayBhZnRlciBwdWxsaW5nLCBpbmNsdWRpbmcgZmFpbGVkIHJlYWRzIHRoYXQgbWF5IGxhdGVyIHJlY292ZXIuXG4gICAgdHJ5IHsgcmV0dXJuIHRoaXMucGVlaygpOyB9IGZpbmFsbHkgeyB0aGlzLnRyYWNrKCk7IH1cbiAgfVxuXG4gIHNldCB2YWx1ZShfdjogVCkge1xuICAgIC8vIENvbXB1dGVkIHNpZ25hbHMgYXJlIHJlYWQtb25seSBmcm9tIG91dHNpZGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZWZmZWN0KGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIG9ic2VydmUoZm4sIG9wdGlvbnM/LnNpZ25hbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlKGZuOiBMaXN0ZW5lciwgYWJvcnQ/OiBBYm9ydFNpZ25hbCwgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgY29uc3Qgb2JzZXJ2ZXI6IFN1YnNjcmliZXIgPSAoKSA9PiB7XG4gICAgLy8gQSBrZXllZCByZWZyZXNoIG1heSByZXF1ZXN0IGEgYmluZGluZyBhbHJlYWR5IHF1ZXVlZCBieSBhIG5ldyBwcm9wLlxuICAgIC8vIEFuIGVhcmxpZXIgYWJvcnQgbGlzdGVuZXIgbWF5IHN5bmNocm9ub3VzbHkgd3JpdGUgdG8gYSBkZXBlbmRlbmN5LlxuICAgIGlmIChvYnNlcnZlci5zdG9wcGVkIHx8IGFib3J0Py5hYm9ydGVkIHx8IGlzUXVldWVkKG9ic2VydmVyKSkgcmV0dXJuO1xuICAgIGlmIChvYnNlcnZlci5ydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgb2JzZXJ2ZXIuY3Vyc29yID0gMDtcbiAgICBvYnNlcnZlci5ydW5uaW5nID0gdHJ1ZTtcbiAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgYWN0aXZlRWZmZWN0ID0gb2JzZXJ2ZXI7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChkZXJpdmVkKSByZXR1cm4gZGVyaXZlZC5jb21wdXRlKGZuKTtcbiAgICAgIGNvbnN0IHJlc3VsdDogdW5rbm93biA9IGZuKCk7XG4gICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgIC8vIEEgcmV0dXJuZWQgdGhlbmFibGUncyBnZXR0ZXJzIGFyZSBub3QgcGFydCBvZiB0aGUgZWZmZWN0LlxuICAgICAgICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gICAgICAgIG9ic2VydmVSZXN1bHQocmVzdWx0LCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgICB9XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG9ic2VydmVyLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICB9O1xuICBvYnNlcnZlci5kZXBzID0gW107XG4gIG9ic2VydmVyLmRlcml2ZWQgPSBkZXJpdmVkO1xuICBpZiAoZGVyaXZlZCkgZGVyaXZlZC5ydW4gPSBvYnNlcnZlcjtcbiAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICBvYnNlcnZlci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAvLyBBIHJldGFpbmVkIGNvbXB1dGVkIG9yIGRpc3Bvc2VyIG11c3QgcmVsZWFzZSB0aGUgb3duZXIncyBjYWxsYmFjay5cbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICB0cmltKG9ic2VydmVyLCAwKTtcbiAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgIGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBzdG9wLnJ1biA9IG9ic2VydmVyO1xuICBvbkFib3J0KGFib3J0LCBzdG9wKTtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlcigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEEgZmFpbGVkIGZpcnN0IHJ1biBuZXZlciByZXR1cm5zIGl0cyBkaXNwb3NlciB0byB0aGUgY2FsbGVyLlxuICAgIHN0b3AoKTtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxuICByZXR1cm4gc3RvcDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNpZ25hbDxUPihpbml0aWFsVmFsdWU6IFQpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IFNpZ25hbChpbml0aWFsVmFsdWUpO1xufVxuXG4vKipcbiAqIEZ1bmN0aW9uYWwgYWxpYXMgZm9yIFNpZ25hbC5vbkNoYW5nZSgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBzaWcub25DaGFuZ2UoZm4sIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmF0Y2goZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgYmF0Y2hEZXB0aCsrO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgYmF0Y2hEZXB0aC0tO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcblxuLy8gSW5oZXJpdCBubyBuYW1lcyBvciBzZXR0ZXJzLiBTaGFyaW5nIGFuIGVtcHR5IHByb3RvdHlwZSBrZWVwcyByb3dcbi8vIG9iamVjdHMgY29tcGFjdCBpbiBlbmdpbmVzIHRoYXQgc3RvcmUgbnVsbC1wcm90b3R5cGUgb2JqZWN0cyBhcyBtYXBzLlxuY29uc3QgbG9jYWxzID0gLyogQF9fUFVSRV9fICovIE9iamVjdC5mcmVlemUoT2JqZWN0LmNyZWF0ZShudWxsKSk7XG5cbi8vIEEga2V5ZWQgYXJndW1lbnQgcmVjb3JkIHN0YXJ0cyB3aXRoIG9yZGluYXJ5IGZpZWxkcy4gSXRzIGZpcnN0IG93bmVkXG4vLyBvYnNlcnZlciB1cGdyYWRlcyB0aGVtIHRvIGFjY2Vzc29ycyB0aGF0IHRyYWNrIHJlcGxhY2VtZW50IG9mIGVhY2ggcHJvcC5cbmV4cG9ydCBjb25zdCBrZXllZEFyZ3MgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtNYXA8b2JqZWN0LCBib29sZWFuPigpO1xuXG5leHBvcnQgY2xhc3MgU2NvcGUge1xuICBwdWJsaWMgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuICBwdWJsaWMgcGFyZW50OiBTY29wZTtcbiAgLy8gUHJvamVjdGlvbiBiZWxvbmdzIHRvIHRoZSBsaXZlIHJlbmRlciwgbmV2ZXIgdG8gcmV0YWluZWQgc2xvdCBhcnJheXMuXG4gIHB1YmxpYyBjYWxsZXI/OiBTY29wZTtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ/OiBTY29wZSwgZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55PiwgcHVibGljIGtleWVkOiBib29sZWFuID0gcGFyZW50Py5rZXllZCA/PyBmYWxzZSkge1xuICAgIHRoaXMucGFyZW50ID0gcGFyZW50ID8/IG51bGw7XG4gICAgdGhpcy5jYWxsZXIgPSBwYXJlbnQ/LmNhbGxlcjtcbiAgICB0aGlzLmluaXQoZW50aXR5KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4pOiB2b2lkIHtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyAodGhpcy5wYXJlbnQgPyBPYmplY3QuY3JlYXRlKGxvY2FscykgOiB7fSk7XG4gIH1cblxuICBwdWJsaWMgdGFyZ2V0KF9uYW1lOiBzdHJpbmcpIHsgcmV0dXJuIHRoaXMudmFsdWVzOyB9XG5cbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICB0aGlzLnRhcmdldChuYW1lKVtuYW1lXSA9IHZhbHVlO1xuICB9XG5cbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnZhbHVlc1trZXldO1xuICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSByZXR1cm4gdmFsdWU7XG5cbiAgICBjb25zdCBpbXBvcnRlZCA9ICh0aGlzLnZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cz8uW2tleV07XG4gICAgaWYgKGltcG9ydGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBpbXBvcnRlZDtcblxuICAgIHJldHVybiB0aGlzLnBhcmVudCA/IHRoaXMucGFyZW50LmdldChrZXkpIDogd2luZG93W2tleSBhcyBrZXlvZiB0eXBlb2Ygd2luZG93XTtcbiAgfVxufVxuXG4vLyBBbiB1bmRlZmluZWQgYmluZGluZyBzdGlsbCBzaGFkb3dzIHRoZSBvdXRlciBuYW1lLlxuZXhwb3J0IGNsYXNzIExvY2FsU2NvcGUgZXh0ZW5kcyBTY29wZSB7XG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIHJldHVybiBrZXkgaW4gdGhpcy52YWx1ZXMgPyB0aGlzLnZhbHVlc1trZXldIDogdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gIH1cbn1cblxuLy8gRXZlbnRzIGFuZCBhcnJvd3MgaW50cm9kdWNlIHRlbXBvcmFyeSBiaW5kaW5ncy4gRXhpc3RpbmcgbmFtZXMgYmVsb25nIHRvXG4vLyB0aGVpciBuZWFyZXN0IGxleGljYWwgc2NvcGUuIE5ldmVyIGFzc2lnbiB0aHJvdWdoIGEgY29tcG9uZW50IGJvdW5kYXJ5LlxuZXhwb3J0IGNsYXNzIENhbGxiYWNrU2NvcGUgZXh0ZW5kcyBMb2NhbFNjb3BlIHtcbiAgcHVibGljIHRhcmdldChuYW1lOiBzdHJpbmcpIHtcbiAgICByZXR1cm4gYXNzaWdubWVudFRhcmdldCh0aGlzLCBuYW1lKSA/PyB0aGlzLnZhbHVlcztcbiAgfVxufVxuXG5mdW5jdGlvbiBhc3NpZ25tZW50VGFyZ2V0KHNjb3BlOiBTY29wZSwgbmFtZTogc3RyaW5nKSB7XG4gIGZvciAoOyBzY29wZTsgc2NvcGUgPSBzY29wZS5wYXJlbnQpIHtcbiAgICBjb25zdCB2YWx1ZXMgPSBzY29wZS52YWx1ZXM7XG4gICAgLy8gQXZvaWQgaW52b2tpbmcgdGhlIGluaGVyaXRlZCBwcm90b3R5cGUgc2V0dGVyIG9uIGEgY29tcG9uZW50LlxuICAgIGlmIChuYW1lID09PSBcIl9fcHJvdG9fX1wiID8gZGVzY3JpcHRvcih2YWx1ZXMsIG5hbWUpIDogbmFtZSBpbiB2YWx1ZXMpIHJldHVybiB2YWx1ZXM7XG4gICAgaWYgKCEoc2NvcGUgaW5zdGFuY2VvZiBMb2NhbFNjb3BlKSAmJiBcIiRpbnN0YW5jZVwiIGluIHZhbHVlcykge1xuICAgICAgY29uc3QgaW1wb3J0cyA9ICh2YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM7XG4gICAgICBpZiAoaW1wb3J0cyAmJiBkZXNjcmlwdG9yKGltcG9ydHMsIG5hbWUpPy52YWx1ZSBpbnN0YW5jZW9mIFNpZ25hbCkgcmV0dXJuIGltcG9ydHM7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG4vLyBPbmx5IGFuIHVuYnJva2VuIG1lbWJlci9jYWxsIGNoYWluIHByb3BhZ2F0ZXMgYSBzaG9ydCBjaXJjdWl0LiBBIG5vcm1hbFxuLy8gdW5kZWZpbmVkIHJlc3VsdCAoaW5jbHVkaW5nIG9uZSBmcm9tIGEgbWV0aG9kKSBzdGlsbCByZXF1aXJlcyBhIG5ldyA/LlxuY29uc3Qgc2tpcHBlZCA9IFN5bWJvbCgpO1xuY29uc3QgdW53cmFwID0gKHZhbHVlOiBhbnkpID0+IHZhbHVlID09PSBza2lwcGVkID8gdW5kZWZpbmVkIDogdmFsdWU7XG5cbmZ1bmN0aW9uIHJlY29yZChlbmFibGVkOiBib29sZWFuLCBleHByOiBFeHByLkV4cHIsIHJlc3VsdDogYW55KSB7XG4gIGlmIChlbmFibGVkKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJvdGVjdGVkIHJlYWQodmFsdWU6IGFueSwgX2tleT86IEV4cHIuRXhwcik6IGFueSB7IHJldHVybiB2YWx1ZTsgfVxuXG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHBhc3MgYSBsaXZlIHJlZmVyZW5jZS4gT3BlcmF0b3JzXG4gIC8vIGNvbnN1bWUgaXRzIHZhbHVlIGluc3RlYWQuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzIGtlZXAgb3JkaW5hcnkgSlMgcmVhZHMuXG4gIHByb3RlY3RlZCByYXcoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByKTtcbiAgfVxuXG4gIHByaXZhdGUgbWVtYmVyKGV4cHI6IEV4cHIuR2V0LCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pIHtcbiAgICBjb25zdCByZWNlaXZlciA9IHRoaXMucmVjZWl2ZXIoZXhwcik7XG4gICAgaWYgKHJlY2VpdmVyID09PSBza2lwcGVkIHx8IChyZWNlaXZlciA9PSBudWxsICYmIGV4cHIudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90KSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgaWYgKHJlZikgcmVmLnJlY2VpdmVyID0gcmVjZWl2ZXI7XG4gICAgcmV0dXJuIHJlY2VpdmVyW3RoaXMuZXZhbHVhdGUoZXhwci5rZXkpXTtcbiAgfVxuXG4gIC8vIFJlc29sdmUgYmVmb3JlIGV2YWx1YXRpbmcgYSBjb21wdXRlZCBrZXkgc28gb3B0aW9uYWwgYWNjZXNzIGNhbiBza2lwIGl0LlxuICBwcml2YXRlIHJlY2VpdmVyKGV4cHI6IEV4cHIuR2V0IHwgRXhwci5TZXQpIHtcbiAgICBjb25zdCBvYmplY3QgPSBleHByLmVudGl0eSBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0aGlzLnJhdyhleHByLmVudGl0eSkgOiB0aGlzLmNoYWluKGV4cHIuZW50aXR5KTtcbiAgICByZXR1cm4gdGhpcy5yZWFkKG9iamVjdCwgZXhwci5rZXkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwcik7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLnJhdyhleHByKTtcbiAgICB9XG4gICAgcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgZXhwciwgdW53cmFwKHZhbHVlKSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UoeyBjYWxsZWU6IHRhcmdldCwgYXJncywgb3B0aW9uYWwgfTogUGljazxFeHByLkNhbGwsIFwiY2FsbGVlXCIgfCBcImFyZ3NcIiB8IFwib3B0aW9uYWxcIj4sIGluaXRpYWw/OiBhbnlbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcj86IGFueSB9ID0ge307XG4gICAgY29uc3QgZm4gPSB0aGlzLnJlYWQodGhpcy5jaGFpbih0YXJnZXQsIHJlZikpO1xuICAgIGlmIChmbiA9PT0gc2tpcHBlZCB8fCAob3B0aW9uYWwgJiYgZm4gPT0gbnVsbCkpIHJldHVybiBza2lwcGVkO1xuICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMudmFsdWVzKGFyZ3MsIGluaXRpYWwpO1xuICAgIGlmICh0eXBlb2YgZm4gIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgY29uc3QgbmFtZSA9IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0YXJnZXQubmFtZS5sZXhlbWUgOiB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04sIHsgY2FsbGVlOiBuYW1lID8/IGZuLCBuYW1lOiBuYW1lIH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIFJlZmxlY3QuYXBwbHkoZm4sIHJlZi5yZWNlaXZlciwgdmFsdWVzKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBFeHByLlBpcGVsaW5lKTogYW55IHtcbiAgICBjb25zdCBhcmdzID0gW3RoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KV07XG4gICAgY29uc3QgcmlnaHQgPSBleHByLnJpZ2h0O1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UocmlnaHQgaW5zdGFuY2VvZiBFeHByLkNhbGwgPyByaWdodCA6IHsgY2FsbGVlOiByaWdodCwgYXJnczogW10sIG9wdGlvbmFsOiBmYWxzZSB9LCBhcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBFeHByLkFycm93RnVuY3Rpb24pOiBhbnkge1xuICAgIGNvbnN0IGNhcHR1cmVkU2NvcGUgPSB0aGlzLnNjb3BlO1xuICAgIHJldHVybiAoLi4uYXJnczogYW55W10pID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNjb3BlO1xuICAgICAgY29uc3QgbG9jYWxzID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV4cHIucGFyYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGxvY2Fscy52YWx1ZXNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbG9jYWxzO1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5ib2R5KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuc2NvcGUgPSBwcmV2O1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9LCBsaW5lPzogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiBsaW5lLCBjb2w6IGNvbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBFeHByLlZhcmlhYmxlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5zY29wZS5nZXQoZXhwci5uYW1lLmxleGVtZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEV4cHIuQXNzaWduKTogYW55IHtcbiAgICAvLyBBIGxvY2FsIGRlY2xhcmF0aW9uIGNhbiBuYW1lIGEgc2lnbmFsIGZvciBhIGxhdGVyIEBiaW5kLlxuICAgIGlmICghKHRoaXMuc2NvcGUgaW5zdGFuY2VvZiBDYWxsYmFja1Njb3BlKSkge1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLnJhdyhleHByLnZhbHVlKTtcbiAgICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICAgIHJldHVybiB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYXNzaWduKGV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5hc3NpZ24oZXhwcik7XG4gIH1cblxuICAvLyBSZXNvbHZlIHRoZSB0YXJnZXQgb25jZSwgZXZlbiBmb3IgaXRlbXNbY3Vyc29yKytdICs9IG4uIEEgcGxhaW5cbiAgLy8gYXNzaWdubWVudCBtdXN0IG5vdCBpbnZva2UgYW4gYXJiaXRyYXJ5IGdldHRlciB0byBkaXNjb3ZlciBpdHMgdHlwZS5cbiAgcHJpdmF0ZSB0YXJnZXQoZXhwcjogRXhwci5Bc3NpZ24gfCBFeHByLlNldCB8IEV4cHIuVmFyaWFibGUgfCBFeHByLkdldCkge1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSB8fCBleHByIGluc3RhbmNlb2YgRXhwci5Bc3NpZ24pIHtcbiAgICAgIGNvbnN0IGtleSA9IGV4cHIubmFtZS5sZXhlbWU7XG4gICAgICByZXR1cm4gdGhpcy5kZXN0aW5hdGlvbih0aGlzLnNjb3BlLnRhcmdldChrZXkpLCBrZXkpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5kZXN0aW5hdGlvbih0aGlzLnJlY2VpdmVyKGV4cHIpLCB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgZGVzdGluYXRpb24ob2JqZWN0OiBhbnksIGtleTogUHJvcGVydHlLZXkpIHtcbiAgICByZXR1cm4geyBvYmplY3Q6IG9iamVjdCwga2V5OiBrZXkgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWduKGV4cHI6IEV4cHIuQXNzaWduIHwgRXhwci5TZXQpIHtcbiAgICBjb25zdCB7IG9iamVjdCwga2V5IH0gPSB0aGlzLnRhcmdldChleHByKTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIE9ubHkgY29tcG91bmQgYXNzaWdubWVudHMgaGF2ZSBhIGJpbmFyeSBSSFMgd2l0aCBhbiBhc3NpZ25tZW50IG9wZXJhdG9yLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiBwcmVjZWRlbmNlKHJocy5vcGVyYXRvci50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3QgbGVmdCA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHJocy5sZWZ0LCBvYmplY3Rba2V5XSk7XG4gICAgICByZXR1cm4gb2JqZWN0W2tleV0gPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCByaHMsIHRoaXMuYmluYXJ5KHJocywgbGVmdCkpO1xuICAgIH1cbiAgICByZXR1cm4gb2JqZWN0W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGlmICghKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgfHwgdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpKSB7XG4gICAgICByZXR1cm4gcHJlZml4XG4gICAgICAgID8gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKVxuICAgICAgICA6IHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgY29uc3QgeyBvYmplY3QsIGtleSB9ID0gdGhpcy50YXJnZXQodGFyZ2V0KTtcbiAgICBsZXQgdmFsdWUgPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCB0YXJnZXQsIG9iamVjdFtrZXldKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIG9iamVjdFtrZXldID0gdmFsdWU7XG4gICAgcmV0dXJuIHByZWZpeCA/IHZhbHVlIDogcHJldmlvdXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQb3N0Zml4RXhwcihleHByOiBFeHByLlBvc3RmaXgpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLmVudGl0eSwgZXhwci5pbmNyZW1lbnQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdmFsdWVzKGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSwgdmFsdWVzOiBhbnlbXSA9IFtdKSB7XG4gICAgZm9yIChjb25zdCBleHByIG9mIGV4cHJlc3Npb25zKSB7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB2YWx1ZXMucHVzaCguLi50aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpKTtcbiAgICAgIGVsc2UgdmFsdWVzLnB1c2godGhpcy5ldmFsdWF0ZShleHByKSk7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXN0RXhwcihleHByOiBFeHByLkxpc3QpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnZhbHVlcyhleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNwcmVhZEV4cHIoZXhwcjogRXhwci5TcHJlYWQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHRva2VucyA9IHRoaXMuc2Nhbm5lci5zY2FuKHNvdXJjZSk7XG4gICAgcmV0dXJuIGVhY2ggPyBbdGhpcy5wYXJzZXIuZm9yZWFjaCh0b2tlbnMsIHNvdXJjZSldIDogdGhpcy5wYXJzZXIucGFyc2UodG9rZW5zLCBzb3VyY2UpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHN0YXRpYyBpbnRlcnBvbGF0ZSh0ZXh0OiBzdHJpbmcsIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZywgb2Zmc2V0OiBudW1iZXIpID0+IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKSB7XG4gICAgLy8gSW4gYCR7e25hbWV9fWAgdGhlIGRvbGxhciBpcyBhIGN1cnJlbmN5IHByZWZpeCBvbiBhIGxlZ2FjeSBwbGFjZWhvbGRlci5cbiAgICBjb25zdCBvcGVuID0gbGl0ZXJhbCA/IC9cXHtcXHt8XFwkXFx7KD8hXFx7KS9nIDogL1xce1xcey9nO1xuICAgIGxldCByZXN1bHQgPSBcIlwiLCBjdXJzb3IgPSAwO1xuICAgIHdoaWxlIChvcGVuLnRlc3QodGV4dCkpIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gb3Blbi5sYXN0SW5kZXg7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRleHQsIHN0YXJ0KTtcbiAgICAgIGlmIChlbmQgPT09IHN0YXJ0KSBjb250aW51ZTtcbiAgICAgIHJlc3VsdCArPSB0ZXh0LnNsaWNlKGN1cnNvciwgc3RhcnQgLSAyKSArIHJlc29sdmUodGV4dC5zbGljZShzdGFydCwgZW5kKSwgc3RhcnQpO1xuICAgICAgY3Vyc29yID0gb3Blbi5sYXN0SW5kZXggPSBlbmQgKyAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiA/IDEgOiAyKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdCArIHRleHQuc2xpY2UoY3Vyc29yKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBpbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQ6IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gSW50ZXJwcmV0ZXIuaW50ZXJwb2xhdGUodGV4dCwgc291cmNlID0+IHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UpKSByZXN1bHQgKz0gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbikpO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9LCBsaXRlcmFsKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKGV4cHIudmFsdWUsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QmluYXJ5RXhwcihleHByOiBFeHByLkJpbmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYmluYXJ5KGV4cHIsIHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShleHByOiBFeHByLkJpbmFyeSwgbGVmdDogYW55KSB7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuXG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2hFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICogcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50OlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAlIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBpcGU6XG4gICAgICAgIHJldHVybiBsZWZ0IHwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5DYXJldDpcbiAgICAgICAgcmV0dXJuIGxlZnQgXiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXI6XG4gICAgICAgIHJldHVybiBsZWZ0ID4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID49IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzczpcbiAgICAgICAgcmV0dXJuIGxlZnQgPCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3NFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPD0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA9PT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgIT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW5zdGFuY2VvZjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW5zdGFuY2VvZiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluOlxuICAgICAgICByZXR1cm4gbGVmdCBpbiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5SaWdodFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA+PiByaWdodDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMb2dpY2FsRXhwcihleHByOiBFeHByLkxvZ2ljYWwpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLnJhdyhleHByLmxlZnQpO1xuICAgIGNvbnN0IHVzZUxlZnQgPSBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PciA/IHRoaXMucmVhZChsZWZ0KSA6ICF0aGlzLnJlYWQobGVmdCk7XG4gICAgcmV0dXJuIHVzZUxlZnQgPyBsZWZ0IDogdGhpcy5yYXcoZXhwci5yaWdodCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBFeHByLlRlcm5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnJhdyh0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKSA/IGV4cHIudGhlbkV4cHIgOiBleHByLmVsc2VFeHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBFeHByLk51bGxDb2FsZXNjaW5nKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5yYXcoZXhwci5sZWZ0KTtcbiAgICByZXR1cm4gdGhpcy5yZWFkKGxlZnQpID09IG51bGwgPyB0aGlzLnJhdyhleHByLnJpZ2h0KSA6IGxlZnQ7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogRXhwci5Hcm91cGluZyk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMucmF3KGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXk/LmxleGVtZSA/PyBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG4vLyBUaGUgcmVuZGVyZXIgcmV1c2VzIHN5bnRheCB0cmVlcyBhY3Jvc3Mgc2NvcGVzLiBTdGFuZGFsb25lIGludGVycHJldGVyc1xuLy8gY2FuIHJlY29yZCByZXN1bHRzIG9uIHRob3NlIHRyZWVzLCBzbyBvbmx5IGNhY2hlIGluIHRoaXMgaW1wbGVtZW50YXRpb24uXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVJbnRlcnByZXRlciBleHRlbmRzIEludGVycHJldGVyIHtcbiAgcHJpdmF0ZSBleHByZXNzaW9ucyA9IG5ldyBNYXA8c3RyaW5nLCBFeHByLkV4cHJbXT4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiB0aGlzLnJlYWQoZXhwci5hY2NlcHQodGhpcykpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHJhdyhleHByOiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4gZXhwci5hY2NlcHQodGhpcyk7XG4gIH1cblxuICBwcm90ZWN0ZWQgcmVhZCh2YWx1ZTogYW55LCBrZXk/OiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGlmICghKHZhbHVlIGluc3RhbmNlb2YgU2lnbmFsKSkgcmV0dXJuIHZhbHVlO1xuICAgIC8vIEtlZXAgZXhwbGljaXQgLnZhbHVlIGFuZCBtZXRob2RzIHN1Y2ggYXMgLnBlZWsoKSBvbiB0aGUgc2lnbmFsLlxuICAgIGlmIChrZXkgaW5zdGFuY2VvZiBFeHByLktleSB8fCBrZXkgaW5zdGFuY2VvZiBFeHByLkxpdGVyYWwpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSBrZXkgaW5zdGFuY2VvZiBFeHByLktleSA/IGtleS5uYW1lLmxleGVtZSA6IGtleS52YWx1ZTtcbiAgICAgIGlmIChuYW1lID09PSBcInZhbHVlXCIgfHwgbmFtZSA9PT0gXCJwZWVrXCIgfHwgbmFtZSA9PT0gXCJvbkNoYW5nZVwiIHx8XG4gICAgICAgICAgbmFtZSA9PT0gXCJ3cml0YWJsZVwiIHx8IG5hbWUgPT09IFwidW5zdWJzY3JpYmVcIikgcmV0dXJuIHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWUudmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgZGVzdGluYXRpb24ob2JqZWN0OiBhbnksIGtleTogUHJvcGVydHlLZXkpIHtcbiAgICAvLyBLZXllZCBjb21wb25lbnQgcHJvcHMgY2FuIGJlIHN0b3JlZCBiZWhpbmQgZnJhbWV3b3JrLW93bmVkIGFjY2Vzc29ycy5cbiAgICBjb25zdCBmaWVsZCA9IGtleWVkQXJncy5nZXQob2JqZWN0KSA/IG9iamVjdFtrZXldIDogZGVzY3JpcHRvcihvYmplY3QsIGtleSk/LnZhbHVlO1xuICAgIHJldHVybiBmaWVsZCBpbnN0YW5jZW9mIFNpZ25hbCA/IHsgb2JqZWN0OiBmaWVsZCwga2V5OiBcInZhbHVlXCIgfSA6IHsgb2JqZWN0OiBvYmplY3QsIGtleToga2V5IH07XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgLy8gVXNlIHRoZSBzb3VyY2UgZGlyZWN0bHkgb24gaG90IHJlYWRzLiBPbmx5IGZvcmVhY2ggcHJvZHVjZXMgYW4gRWFjaFxuICAgIC8vIHJvb3QsIHNvIHRoZSBzYW1lIHRleHQgaW4gdGhlIG90aGVyIGdyYW1tYXIgc3RpbGwgZ2V0cyB2YWxpZGF0ZWQuXG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5leHByZXNzaW9ucy5nZXQoc291cmNlKTtcbiAgICBpZiAoY2FjaGVkICYmIChjYWNoZWRbMF0gaW5zdGFuY2VvZiBFeHByLkVhY2gpID09PSBlYWNoKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gc3VwZXIudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpO1xuICAgIGlmICh0aGlzLmV4cHJlc3Npb25zLnNpemUgPj0gNTEyKSB0aGlzLmV4cHJlc3Npb25zLmRlbGV0ZSh0aGlzLmV4cHJlc3Npb25zLmtleXMoKS5uZXh0KCkudmFsdWUhKTtcbiAgICB0aGlzLmV4cHJlc3Npb25zLnNldChzb3VyY2UsIGV4cHJlc3Npb25zKTtcbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZShzb3VyY2U6IHN0cmluZywgc2NvcGUgPSB0aGlzLnNjb3BlLCBtb2RlPzogXCJlYWNoXCIgfCBcInJlZmVyZW5jZVwiLCBvYnNlcnZlPzogKHZhbHVlOiB1bmtub3duKSA9PiB2b2lkKSB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLnNjb3BlO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICB0cnkge1xuICAgICAgbGV0IHJlc3VsdDtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBtb2RlID09PSBcImVhY2hcIikpIHtcbiAgICAgICAgcmVzdWx0ID0gbW9kZSA9PT0gXCJyZWZlcmVuY2VcIiA/IHRoaXMucmF3KGV4cHJlc3Npb24pIDogdGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKTtcbiAgICAgICAgLy8gQSBsYXRlciBzdGF0ZW1lbnQgY2FuIHRocm93IGJlZm9yZSB0aGUgZXZlbnQgaGFuZGxlciByZXR1cm5zLlxuICAgICAgICBvYnNlcnZlPy4ocmVzdWx0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHRleHQ6IHN0cmluZykge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUodGV4dCk7XG4gIH1cbn1cbiIsImV4cG9ydCBhYnN0cmFjdCBjbGFzcyBLTm9kZTxQYXJlbnQgPSBOb2RlPiB7XG4gICAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgICBwdWJsaWMgdHlwZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS05vZGVWaXNpdG9yPFIsIFBhcmVudCA9IE5vZGU+IHtcbiAgICB2aXNpdEVsZW1lbnRLTm9kZShrbm9kZTogRWxlbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0QXR0cmlidXRlS05vZGUoa25vZGU6IEF0dHJpYnV0ZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0VGV4dEtOb2RlKGtub2RlOiBUZXh0PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRDb21tZW50S05vZGUoa25vZGU6IENvbW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdERvY3R5cGVLTm9kZShrbm9kZTogRG9jdHlwZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgRWxlbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIGF0dHJpYnV0ZXM6IEtOb2RlW107XG4gICAgcHVibGljIGNoaWxkcmVuOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBzZWxmOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCBhdHRyaWJ1dGVzOiBLTm9kZVtdLCBjaGlsZHJlbjogS05vZGVbXSwgc2VsZjogYm9vbGVhbiwgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZWxlbWVudCc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMuYXR0cmlidXRlcyA9IGF0dHJpYnV0ZXM7XG4gICAgICAgIHRoaXMuY2hpbGRyZW4gPSBjaGlsZHJlbjtcbiAgICAgICAgdGhpcy5zZWxmID0gc2VsZjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFbGVtZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5FbGVtZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdHRyaWJ1dGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdhdHRyaWJ1dGUnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXR0cmlidXRlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5BdHRyaWJ1dGUnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRleHQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ3RleHQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGV4dEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuVGV4dCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ29tbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnY29tbWVudCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDb21tZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Db21tZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEb2N0eXBlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdkb2N0eXBlJztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdERvY3R5cGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkRvY3R5cGUnO1xuICAgIH1cbn1cblxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBTZWxmQ2xvc2luZ1RhZ3MsIFdoaXRlU3BhY2VzIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlUGFyc2VyIHtcbiAgcHVibGljIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIHB1YmxpYyBub2RlczogTm9kZS5LTm9kZVtdO1xuXG4gIHB1YmxpYyBwYXJzZShzb3VyY2U6IHN0cmluZyk6IE5vZGUuS05vZGVbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLm5vZGVzID0gW107XG5cbiAgICBjaGlsZHJlbih0aGlzLCB0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cbn1cblxuZnVuY3Rpb24gbWF0Y2goY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgdGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghY2hlY2soY3Vyc29yLCB0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICBjdXJzb3IuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgY3Vyc29yLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmZ1bmN0aW9uIGFkdmFuY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZz86IHN0cmluZyB8IHN0cmluZ1tdKTogdm9pZCB7XG4gIGlmIChlb2YoY3Vyc29yKSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG4gIH1cbiAgaWYgKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgY3Vyc29yLmxpbmUgKz0gMTtcbiAgICBjdXJzb3IuY29sID0gMDtcbiAgfVxuICBjdXJzb3IuY3VycmVudCsrO1xuICBjdXJzb3IuY29sKys7XG59XG5cbmZ1bmN0aW9uIGNoZWNrKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zdGFydHNXaXRoKHRleHQsIGN1cnNvci5jdXJyZW50KTtcbn1cblxuZnVuY3Rpb24gZW9mKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5jdXJyZW50ID49IGN1cnNvci5zb3VyY2UubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiBlcnJvcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogdW5rbm93biA9IHt9KTogbmV2ZXIge1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgY3Vyc29yKTtcbn1cblxuZnVuY3Rpb24gY2hpbGRyZW4oY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgbm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICB3aGlsZSAodHJ1ZSkge1xuICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICBpZiAoZW9mKGN1cnNvcikpIGJyZWFrO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPC9cIikpIHtcbiAgICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgbmFtZSkpIHtcbiAgICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgICBpZiAobWF0Y2goY3Vyc29yLCBcIj5cIikpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwhLS1cIikpIHVudGlsKGN1cnNvciwgXCItLT5cIik7XG4gICAgZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjwhZG9jdHlwZVwiKSB8fCBtYXRjaChjdXJzb3IsIFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodW50aWwoY3Vyc29yLCBcIj5cIikudHJpbSgpLCBjdXJzb3IubGluZSkpO1xuICAgIH0gZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjxcIikpIG5vZGVzLnB1c2goZWxlbWVudChjdXJzb3IpKTtcbiAgICBlbHNlIHRleHQoY3Vyc29yLCBub2Rlcyk7XG4gIH1cbiAgaWYgKG5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xufVxuXG5mdW5jdGlvbiBlbGVtZW50KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLktOb2RlIHtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICBjb25zdCBuYW1lID0gaWRlbnRpZmllcihjdXJzb3IsIFwiL1wiLCBcIj5cIik7XG4gIGlmICghbmFtZSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSk7XG4gIH1cblxuICBjb25zdCBhdHRycyA9IGF0dHJpYnV0ZXMoY3Vyc29yKTtcblxuICBjb25zdCBleHBsaWNpdCA9IG1hdGNoKGN1cnNvciwgXCIvPlwiKTtcbiAgY29uc3Qgc2VsZiA9IGV4cGxpY2l0IHx8IFNlbGZDbG9zaW5nVGFncy5pbmNsdWRlcyhuYW1lKTtcbiAgaWYgKCFleHBsaWNpdCAmJiAhbWF0Y2goY3Vyc29yLCBcIj5cIikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgfVxuICBjb25zdCBjb250ZW50czogTm9kZS5LTm9kZVtdID0gW107XG4gIGlmICghc2VsZikgY2hpbGRyZW4oY3Vyc29yLCBjb250ZW50cywgbmFtZSk7XG4gIHJldHVybiBuZXcgTm9kZS5FbGVtZW50KG5hbWUsIGF0dHJzLCBjb250ZW50cywgc2VsZiwgbGluZSk7XG59XG5cbmZ1bmN0aW9uIGF0dHJpYnV0ZXMoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IE5vZGUuQXR0cmlidXRlW10ge1xuICBjb25zdCBhdHRyaWJ1dGVzOiBOb2RlLkF0dHJpYnV0ZVtdID0gW107XG4gIHdoaWxlICghY2hlY2soY3Vyc29yLCBcIj5cIikgJiYgIWNoZWNrKGN1cnNvciwgXCIvPlwiKSAmJiAhZW9mKGN1cnNvcikpIHtcbiAgICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj1cIiwgXCI+XCIsIFwiLz5cIik7XG4gICAgaWYgKCFuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI9XCIpKSB7XG4gICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgICBjb25zdCBxdW90ZSA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCInXCIpIHx8IG1hdGNoKGN1cnNvciwgJ1wiJykpIHZhbHVlID0gdW50aWwoY3Vyc29yLCBxdW90ZSk7XG4gICAgICBlbHNlIHZhbHVlID0gaWRlbnRpZmllcihjdXJzb3IsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgIH1cbiAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIGRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICB9XG4gIHJldHVybiBhdHRyaWJ1dGVzO1xufVxuXG5mdW5jdGlvbiB0ZXh0KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10pIHtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICB3aGlsZSAoIWVvZihjdXJzb3IpICYmICFjaGVjayhjdXJzb3IsIFwiPFwiKSkge1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwie3tcIikpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQoY3Vyc29yLnNvdXJjZSwgY3Vyc29yLmN1cnJlbnQsIGN1cnNvcik7XG4gICAgICB3aGlsZSAoY3Vyc29yLmN1cnJlbnQgPCBlbmQgKyAyKSBhZHZhbmNlKGN1cnNvcik7XG4gICAgfSBlbHNlIGFkdmFuY2UoY3Vyc29yKTtcbiAgfVxuICBjb25zdCByYXcgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICBpZiAocmF3KSBub2Rlcy5wdXNoKG5ldyBOb2RlLlRleHQoZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSkpO1xufVxuXG5mdW5jdGlvbiBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXRleHQuaW5jbHVkZXMoXCImXCIpKSByZXR1cm4gdGV4dDtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgIC5yZXBsYWNlKC8mbHQ7L2csIFwiPFwiKVxuICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAucmVwbGFjZSgvJmFwb3M7L2csIFwiJ1wiKVxuICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2Rpbmdcbn1cblxuZnVuY3Rpb24gaXNTcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKSB7XG4gIHJldHVybiAoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdKTtcbn1cblxuZnVuY3Rpb24gd2hpdGVzcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogdm9pZCB7XG4gIHdoaWxlIChpc1NwYWNlKGN1cnNvcikpIGFkdmFuY2UoY3Vyc29yKTtcbn1cblxuLy8gVGhlIGZpcnN0IGRlbGltaXRlciB2YXJpZXMgYnkgY29udGV4dC4gQWxsIGlkZW50aWZpZXJzIGVuZCBhdCA+IG9yIC8+LlxuLy8gS2VlcCB0aGUgZnVsbCBsaXN0IGZvciB1bmZpbmlzaGVkLWlucHV0IGRpYWdub3N0aWNzLlxudHlwZSBEZWxpbWl0ZXJzID0gW1wiL1wiLCBcIj5cIl0gfCBbXCI9XCIsIFwiPlwiLCBcIi8+XCJdIHwgW1wiPlwiLCBcIi8+XCJdO1xuXG5mdW5jdGlvbiBpZGVudGlmaWVyKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIC4uLmNsb3Npbmc6IERlbGltaXRlcnMpOiBzdHJpbmcge1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghaXNTcGFjZShjdXJzb3IpKSB7XG4gICAgY29uc3QgYyA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgIGlmIChjID09PSBcIj5cIiB8fCBjID09PSBjbG9zaW5nWzBdIHx8IChjID09PSBcIi9cIiAmJiBjaGVjayhjdXJzb3IsIFwiLz5cIikpKSBicmVhaztcbiAgICBhZHZhbmNlKGN1cnNvciwgY2xvc2luZyk7XG4gIH1cbiAgY29uc3QgbmFtZSA9IGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50KS50cmltKCk7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgcmV0dXJuIG5hbWU7XG59XG5cbmZ1bmN0aW9uIHVudGlsKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghbWF0Y2goY3Vyc29yLCBjbG9zaW5nKSkgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQgLSBjbG9zaW5nLmxlbmd0aCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBiYXRjaCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG4vLyBCb3RoIGtleWVkIHJlZnJlc2hlcyBhbmQgYXN5bmNocm9ub3VzIHJlc291cmNlcyBwdWJsaXNoIGludG8gc2hhcmVkXG4vLyBncmFwaHMuIFRoZSBmaXJzdCBmYWlsaW5nIGNvbXB1dGVkIG93bnMgaXRzIGVycm9yLiBBIGJpbmRpbmcgb3IgZWZmZWN0XG4vLyB0aGF0IGFscmVhZHkgcmVwb3J0ZWQgaXQgbGVhdmVzIGEgbnVsbCBlbnRyeSB0byBwcmV2ZW50IGEgc2Vjb25kIHJlcG9ydC5cbmxldCBmYWlsdXJlczogTWFwPHVua25vd24sIENvbXBvbmVudCB8IG51bGw+IHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0ZhaWxlZChlcnJvcjogdW5rbm93bikge1xuICBmYWlsdXJlcz8uc2V0KGVycm9yLCBudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHB1Ymxpc2gob3duZXI6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgcGhhc2U6IFwicmVuZGVyXCIgfCBcIndhdGNoZXJcIiwgcmVmcmVzaDogKCkgPT4gdm9pZCkge1xuICBpZiAoZmFpbHVyZXMpIHJldHVybiByZWZyZXNoKCk7XG4gIGZhaWx1cmVzID0gbmV3IE1hcCgpO1xuICB0cnkgeyBiYXRjaChyZWZyZXNoKTsgfVxuICBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBmYWlsdXJlcy5nZXQoZXJyb3IpO1xuICAgIC8vIEEgaGFuZGxlciBjYW4gc3luY2hyb25vdXNseSBzdGFydCBhbiBpbmRlcGVuZGVudCBwdWJsaWNhdGlvbi5cbiAgICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbiAgICBpZiAoc291cmNlICE9PSBudWxsKSBoYW5kbGVFcnJvcihlcnJvciwgcGhhc2UsIHNvdXJjZSA/PyBvd25lcik7XG4gICAgcmV0dXJuO1xuICB9XG4gIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb3duZWRDb21wdXRhdGlvbjxUPihvd25lcjogQ29tcG9uZW50LCBmbjogKCkgPT4gVCkge1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoZmFpbHVyZXMgJiYgIWZhaWx1cmVzLmhhcyhlcnJvcikpIGZhaWx1cmVzLnNldChlcnJvciwgb3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9O1xufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciwgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IG9ic2VydmUsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCB1cGRhdGUgPSAobmV4dDogdHlwZW9mIHN0YXRlLnZhbHVlKSA9PiBwdWJsaXNoKG93bmVyLCBcIndhdGNoZXJcIiwgKCkgPT4geyBzdGF0ZS52YWx1ZSA9IG5leHQ7IH0pO1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHVwZGF0ZSh7IHZhbHVlOiBzdGF0ZS5wZWVrKCkudmFsdWUsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICB9KTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIHZvaWQgcmV2aXNpb24udmFsdWU7XG4gICAgY29uc3QgcHJpb3IgPSBjdXJyZW50O1xuICAgIC8vIER1cmluZyBhYm9ydCBjYWxsYmFja3MgY2FuY2VsKCkgc3RpbGwgcmVmZXJzIHRvIHRoZSBvbGQgcmVxdWVzdC4gSWZcbiAgICAvLyBpdCBhYm9ydGVkIHRoZSByZXBsYWNlbWVudCwgbG9hZCB3b3VsZCBuZXZlciByZS1yZWFkIGl0cyBkZXBlbmRlbmNpZXMuXG4gICAgaWYgKHByaW9yKSB1bnRyYWNrZWQoKCkgPT4gcHJpb3IuYWJvcnQoKSk7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQgPSBuZXcgUmVxdWVzdDxUPigpO1xuICAgIGNvbnN0IHByZXZpb3VzID0gc3RhdGUucGVlaygpLnZhbHVlO1xuICAgIHVwZGF0ZSh7IHZhbHVlOiBwcmV2aW91cywgbG9hZGluZzogdHJ1ZSB9KTtcbiAgICBpZiAoIXJlcXVlc3QuY29udHJvbGxlcikgcmV0dXJuO1xuICAgIHJlcXVlc3QuY29tbWl0ID0gcmVzdWx0ID0+IHVwZGF0ZSh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIGFib3J0KTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIG9uQWJvcnQoYWJvcnQsIGRpc3Bvc2UpO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwgb3duZWRDb21wdXRhdGlvbiB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZnVuY3Rpb24gcmVwb3J0V2F0Y2hlcihvd25lcjogQ29tcG9uZW50LCBlcnJvcjogdW5rbm93bikge1xuICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcikpO1xufVxuXG4vLyBTaGFyZWQgc2lnbmFscyBjYW4gYmUgd3JpdHRlbiBieSBhbm90aGVyIGFwcGxpY2F0aW9uLiBSZXBvcnQgZmFpbHVyZXMgdG9cbi8vIHRoZSBvYnNlcnZlcidzIG93bmVyLCBpbmNsdWRpbmcgcmVqZWN0aW9ucyBhZnRlciB0aGUgaW5pdGlhdGluZyBldmVudCBlbmRzLlxuZnVuY3Rpb24gb3duZWRDYWxsYmFjazxBcmdzIGV4dGVuZHMgdW5rbm93bltdPihvd25lcjogQ29tcG9uZW50LCBmbjogKC4uLmFyZ3M6IEFyZ3MpID0+IHVua25vd24pIHtcbiAgY29uc3QgcmVwb3J0ID0gcmVwb3J0V2F0Y2hlci5iaW5kKG51bGwsIG93bmVyKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHJlc3VsdCkgdW50cmFja2VkKCgpID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBvd25lciwgcmVwb3J0KSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICB9XG4gIH07XG59XG5cbi8vIE1vc3QgcHJvcHMgYXJlIHNuYXBzaG90cy4gT25seSByZXVzZWQgaG9zdHMgd2l0aCBjb21wb25lbnQtb3duZWRcbi8vIG9ic2VydmVycyBuZWVkIHRvIHRyYWNrIHJlcGxhY2VtZW50IG9mIGluZGl2aWR1YWwgYXJndW1lbnQgdmFsdWVzLlxuZnVuY3Rpb24gbGlmZXRpbWUob3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBhcmdzID0gb3duZXIuYXJncztcbiAgaWYgKGtleWVkQXJncy5nZXQoYXJncykgPT09IGZhbHNlKSB7XG4gICAga2V5ZWRBcmdzLnNldChhcmdzLCB0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhhcmdzKSkge1xuICAgICAgY29uc3Qgc2xvdCA9IHNpZ25hbChhcmdzW2tleV0pO1xuICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFyZ3MsIGtleSwge1xuICAgICAgICBnZXQ6ICgpID0+IHNsb3QudmFsdWUsXG4gICAgICAgIHNldDogdmFsdWUgPT4geyBzbG90LnZhbHVlID0gdmFsdWU7IH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG93bmVyLiRhYm9ydENvbnRyb2xsZXI7XG59XG5cbmludGVyZmFjZSBDb21wb25lbnRBcmdzPFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgYXJnczogVEFyZ3M7XG4gICRhYm9ydENvbnRyb2xsZXI/OiBBYm9ydENvbnRyb2xsZXI7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29tcG9uZW50PFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgc3RhdGljIHRlbXBsYXRlPzogc3RyaW5nO1xuICBhcmdzOiBUQXJncztcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG4gICRhYm9ydENvbnRyb2xsZXI6IEFib3J0Q29udHJvbGxlcjtcbiAgJHJlbmRlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJvcHM/OiBDb21wb25lbnRBcmdzPFRBcmdzPikge1xuICAgIHRoaXMuJGFib3J0Q29udHJvbGxlciA9IHByb3BzPy4kYWJvcnRDb250cm9sbGVyID8/IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0aGlzLmFyZ3MgPSBwcm9wcz8uYXJncyA/PyB7fSBhcyBUQXJncztcbiAgICBpZiAocHJvcHM/LnJlZikge1xuICAgICAgdGhpcy5yZWYgPSBwcm9wcy5yZWY7XG4gICAgICBjb25zdCBzY29wZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIGFueSkuJHNjb3BlO1xuICAgICAgaWYgKHNjb3BlICE9PSB1bmRlZmluZWQgJiYgdGhpcy5yZWYgaW5zdGFuY2VvZiBFbGVtZW50KSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbCh0aGlzLnJlZiwgXCJkYXRhLWstc2NvcGVcIiwgc2NvcGUpO1xuICAgIH1cbiAgICBpZiAocHJvcHM/LnRyYW5zcGlsZXIpIHtcbiAgICAgIHRoaXMudHJhbnNwaWxlciA9IHByb3BzLnRyYW5zcGlsZXI7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSByZWFjdGl2ZSBlZmZlY3QgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBSdW5zIGltbWVkaWF0ZWx5IGFuZCByZS1ydW5zIHdoZW4gYW55IHNpZ25hbCBkZXBlbmRlbmN5IGNoYW5nZXMuXG4gICAqL1xuICBlZmZlY3QoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICByYXdFZmZlY3Qob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBXYXRjaGVzIGEgc3BlY2lmaWMgc2lnbmFsIGZvciBjaGFuZ2VzLlxuICAgKiBEb2VzIE5PVCBydW4gaW1tZWRpYXRlbHkuXG4gICAqL1xuICB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4pOiB2b2lkIHtcbiAgICBzaWcub25DaGFuZ2Uob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIHRoaXMuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKG93bmVkQ29tcHV0YXRpb24odGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgdHlwZSB7IFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG4vLyBBbiBpbmRlcGVuZGVudGx5IG1vdW50ZWQgYXBwIG93bnMgaXRzIGNoaWxkcmVuLiBUaGUgZW5jbG9zaW5nIGtleWVkIHJvd1xuLy8gc3RpbGwgb3ducyBhbnkgYmluZGluZ3MgaXQgaW5zdGFsbGVkIG9uIHRoZSBob3N0IGl0c2VsZi5cbmV4cG9ydCBjb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuaW50ZXJmYWNlIEJpbmRpbmdzIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmNvbnN0IGZvcm0gPSAvKiBAX19QVVJFX18gKi8gU3ltYm9sLmZvcihcImthc3Blci5iaW5kaW5nc1wiKTtcbmNvbnN0IG5vZGVOYW1lID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5vZGVOYW1lXCIpO1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlLCBCaW5kaW5ncyB7XG4gIFtmb3JtXT86IEJpbmRpbmdzO1xufVxuXG4vLyBBIG5hbWVkIGNvbnRyb2wgY2FuIGhpZGUgZXZlbiBhbiBvd24gcHJvcGVydHkgb24gaXRzIGZvcm0uIE9ubHkgZm9ybXNcbi8vIG5lZWQgYSBzZXBhcmF0ZSByZWNvcmQuIFNoYXJlIGl0cyBrZXkgd2l0aCBob3QgcmVsb2FkIGFuZCBvdGhlciBjb3BpZXMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3NGb3Iobm9kZTogQm91bmROb2RlKTogQmluZGluZ3Mge1xuICBpZiAobm9kZU5hbWUobm9kZSkgIT09IFwiRk9STVwiKSByZXR1cm4gbm9kZTtcbiAgaWYgKCFub2RlW2Zvcm1dKSB7XG4gICAgLy8gUmV1c2UgYW4gZWFybGllciBydW50aW1lJ3MgYmluZGluZ3MuIFdoZW4gaXQgdGVhcnMgZG93biBhIG5ld2VyXG4gICAgLy8gZm9ybSBpdCBjYW4gaW52b2tlIHRoaXMgb25lIGRpc3Bvc2VyIHdpdGhvdXQgcmV0YWluaW5nIGl0cyBvd25lci5cbiAgICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCB8fCBBcnJheS5pc0FycmF5KG5vZGUuJGthc3BlckVmZmVjdHMpIHx8IG5vZGUuJGthc3Blckluc3RhbmNlPy5yZWYgPT09IG5vZGUpIHJldHVybiBub2RlO1xuICAgIG5vZGVbZm9ybV0gPSB7fTtcbiAgICBpZiAoIW5vZGUuJGthc3BlckVmZmVjdHMpIG5vZGUuJGthc3BlckVmZmVjdHMgPSBbKCkgPT4gZGVzdHJveU5vZGUobm9kZSldO1xuICB9XG4gIHJldHVybiBub2RlW2Zvcm1dO1xufVxuXG4vLyBBIGZvcm0gY29udHJvbCBuYW1lZCBhZnRlciBhIERPTSBwcm9wZXJ0eSBzaGFkb3dzIHRoZSBuYXRpdmUgZ2V0dGVyLlxuZnVuY3Rpb24gbmF0aXZlPEsgZXh0ZW5kcyBrZXlvZiBOb2RlPihrZXk6IEspIHtcbiAgbGV0IGdldDogKCkgPT4gTm9kZVtLXTtcbiAgcmV0dXJuIChub2RlOiBOb2RlKTogTm9kZVtLXSA9PiAoZ2V0ID8/PSBkZXNjcmlwdG9yKE5vZGUucHJvdG90eXBlLCBrZXkpLmdldCkuY2FsbChub2RlKTtcbn1cblxuZXhwb3J0IGNvbnN0IG5leHRTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5leHRTaWJsaW5nXCIpO1xuZXhwb3J0IGNvbnN0IGZpcnN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiZmlyc3RDaGlsZFwiKTtcbmV4cG9ydCBjb25zdCBwYXJlbnROb2RlID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInBhcmVudE5vZGVcIik7XG5leHBvcnQgY29uc3QgY2hpbGROb2RlcyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJjaGlsZE5vZGVzXCIpO1xuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tFZmZlY3Qobm9kZTogQm91bmROb2RlLCBzdG9wOiBCaW5kaW5nKSB7XG4gIC8vIEluaXRpYWwgZXZhbHVhdGlvbiBjYW4gc3luY2hyb25vdXNseSByZXBsYWNlIHRoZSBjb250YWluaW5nIGFwcC5cbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKTtcbiAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgaWYgKGVmZmVjdHMpIGVmZmVjdHMucHVzaChzdG9wKTtcbiAgZWxzZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKSkge1xuICBpZiAoYmluZGluZ3MuJGthc3Blckluc3RhbmNlICYmIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSB7XG4gICAgcHVibGlzaChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UsIFwicmVuZGVyXCIsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlLCBiaW5kaW5ncykpO1xuICB9IGVsc2UgcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKTtcbn1cblxuZnVuY3Rpb24gcmVmcmVzaEJpbmRpbmdzKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3M6IEJpbmRpbmdzKSB7XG4gIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoPy4oKTtcbiAgYmluZGluZ3MuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICBpZiAoIW1vdW50cy5oYXMobm9kZSkpIHJlZnJlc2hDaGlsZHJlbihmaXJzdENoaWxkKG5vZGUpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0ZvcihjaGlsZCk7XG4gICAgY29uc3QgbmV4dCA9IG5leHRTaWJsaW5nKGJpbmRpbmdzLiRrYXNwZXJFbmQgPz8gY2hpbGQpO1xuICAgIHJlZnJlc2hOb2RlKGNoaWxkLCBiaW5kaW5ncyk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gYmluZGluZ3MuJGthc3Blckluc3RhbmNlO1xuICBpZiAoIWluc3RhbmNlKSByZXR1cm47XG4gIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGluc3RhbmNlLiRyZW5kZXIgPSB1bmRlZmluZWQ7XG4gIHRyeSB7XG4gICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkRlc3Ryb3lcIik7XG4gIH0gZmluYWxseSB7XG4gICAgYWJvcnRPd25lcihpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxufVxuXG4vLyBOYW1lZCBmb3JtIGNvbnRyb2xzIGNhbiBzaGFkb3cgbWV0aG9kcyBvbiB0aGVpciBwYXJlbnQuXG5leHBvcnQgZnVuY3Rpb24gZGV0YWNoKG5vZGU6IE5vZGUsIGV4cGVjdGVkPzogTm9kZSkge1xuICBjb25zdCBwYXJlbnQgPSBwYXJlbnROb2RlKG5vZGUpO1xuICBpZiAocGFyZW50ICYmIChleHBlY3RlZCA9PT0gdW5kZWZpbmVkIHx8IHBhcmVudCA9PT0gZXhwZWN0ZWQpKSBOb2RlLnByb3RvdHlwZS5yZW1vdmVDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVOb2RlKG5vZGU6IE5vZGUpIHtcbiAgZGVzdHJveU5vZGUobm9kZSk7XG4gIGRldGFjaChub2RlKTtcbn1cblxuLy8gS2VlcCBkaXNwb3NlZCBub2RlcyByZXNlcnZlZCB0aHJvdWdoIGV2ZXJ5IHNpYmxpbmcgaG9vay4gQSBjYWxsZXIgY2FuXG4vLyBleHBsaWNpdGx5IHJldXNlIHRoZSBjb250YWluZXIgYWdhaW4gb25jZSB0aGlzIHRlYXJkb3duIGhhcyBmaW5pc2hlZC5cbmV4cG9ydCBjb25zdCByZXRpcmluZzogTm9kZVtdID0gW107XG5cbi8vIFNuYXBzaG90IHNpYmxpbmdzIGJlZm9yZSBhbnkgaG9vayBjYW4gbXV0YXRlIHRoZSBsaXZlIE5vZGVMaXN0LiBTdGFja1xuLy8gdGhlbSBpbiByZXZlcnNlIHNvIGRpc3Bvc2FsIHZpc2l0cyBlYWNoIHN1YnRyZWUgaW4gZG9jdW1lbnQgb3JkZXIuXG5mdW5jdGlvbiBwdXNoTm9kZXMoc3RhY2s6IEJvdW5kTm9kZVtdLCBub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgZm9yIChsZXQgaSA9IG5vZGVzLmxlbmd0aDsgaTspIHN0YWNrLnB1c2gobm9kZXNbLS1pXSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZXMobm9kZXM6IEFycmF5TGlrZTxCb3VuZE5vZGU+KSB7XG4gIGNvbnN0IHN0YXJ0ID0gcmV0aXJpbmcubGVuZ3RoO1xuICBjb25zdCBzdGFjazogQm91bmROb2RlW10gPSBbXTtcbiAgcHVzaE5vZGVzKHN0YWNrLCBub2Rlcyk7XG4gIHRyeSB7XG4gICAgd2hpbGUgKHN0YWNrLmxlbmd0aCkge1xuICAgICAgY29uc3Qgbm9kZSA9IHN0YWNrLnBvcCgpITtcbiAgICAgIHJldGlyaW5nLnB1c2gobm9kZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICAgICAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICAgICAgLy8gQSBsZWdhY3kgcnVudGltZSBjbGVhcnMgdGhlIHN0cmluZyBtYXJrZXIgd2hlbiBpdCByZWNsYWltcyBhIGZvcm0uXG4gICAgICAvLyBJbiB0aGF0IGNhc2UgaXRzIG5ldyBkZXNjZW5kYW50cyBzdGlsbCBuZWVkIGEgdmlzaXQuXG4gICAgICBpZiAoZWZmZWN0cyA9PT0gbnVsbCAmJiBub2RlLiRrYXNwZXJFZmZlY3RzICE9PSB1bmRlZmluZWQpIGNvbnRpbnVlO1xuICAgICAgYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAgICAgLy8gTmFtZWQgY29udHJvbHMgY2FuIHNpbGVudGx5IG1hc2sgYSBzdWNjZXNzZnVsIHdyaXRlLiBLZWVwIHRoZSBzeW1ib2wuXG4gICAgICBpZiAoYmluZGluZ3MgIT09IG5vZGUpIFJlZmxlY3Quc2V0KG5vZGUsIFwiJGthc3BlckVmZmVjdHNcIiwgbnVsbCk7XG4gICAgICBpZiAoZmlyc3RDaGlsZChub2RlKSkgcHVzaE5vZGVzKHN0YWNrLCBjaGlsZE5vZGVzKG5vZGUpKTtcbiAgICAgIGRlc3Ryb3lJbnN0YW5jZShub2RlLCBiaW5kaW5ncyk7XG4gICAgICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFbmQpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRW5kO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICByZXRpcmluZy5sZW5ndGggPSBzdGFydDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCkge1xuICBkZXN0cm95Tm9kZXMoY2hpbGROb2Rlcyhjb250YWluZXIpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBkZXN0cm95Tm9kZXMoW25vZGVdKTtcbn1cblxuLy8gS2VlcCBEb2N1bWVudEZyYWdtZW50IGFuZCBTaGFkb3dSb290IG1ldGhvZHMgb24gdGhlaXIgb3duIHJlY2VpdmVyLlxuZXhwb3J0IGZ1bmN0aW9uIHBhcmVudE1ldGhvZHMobm9kZTogTm9kZSkge1xuICByZXR1cm4gKFwidGFnTmFtZVwiIGluIG5vZGUgPyBFbGVtZW50LnByb3RvdHlwZSA6IG5vZGUpIGFzIFBhcmVudE5vZGUgJiB7XG4gICAgbW92ZUJlZm9yZT8oY2hpbGQ6IE5vZGUsIGJlZm9yZTogTm9kZSB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCwgLi4ubm9kZXM6IE5vZGVbXSkge1xuICBwYXJlbnRNZXRob2RzKGNvbnRhaW5lcikucmVwbGFjZUNoaWxkcmVuLmFwcGx5KGNvbnRhaW5lciwgbm9kZXMpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2ssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIFRhc2sgPSAoKSA9PiB2b2lkO1xuXG50eXBlIFRhc2tzID0gTWFwPG9iamVjdCwgVGFzayB8IG51bGw+O1xuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgVGFza3M+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5leHBvcnQgbGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgLy8gRGVsZXRlIGVhY2ggYnVja2V0IGJlZm9yZSBydW5uaW5nIGl0LiBBIGhvb2sgbWF5IGVucXVldWUgYW5vdGhlciB1cGRhdGVcbiAgLy8gZm9yIHRoaXMgY29tcG9uZW50LCB3aGljaCBtdXN0IGZpbmlzaCBiZWZvcmUgbmV4dFRpY2sgcmVzb2x2ZXMuXG4gIGNvbnN0IHBhc3NlcyA9IG5ldyBNYXA8Q29tcG9uZW50LCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgW2luc3RhbmNlLCB0YXNrc10gb2YgcXVldWUpIHtcbiAgICBxdWV1ZS5kZWxldGUoaW5zdGFuY2UpO1xuICAgIGNvbnN0IGNvdW50ID0gKHBhc3Nlcy5nZXQoaW5zdGFuY2UpID8/IDApICsgMTtcbiAgICBwYXNzZXMuc2V0KGluc3RhbmNlLCBjb3VudCk7XG4gICAgaWYgKGNvdW50ID4gMTAwKSB7XG4gICAgICBpZiAoY291bnQgPT09IDEwMSkgaGFuZGxlRXJyb3IobmV3IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIiksIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBjb250aW51ZTtcbiAgICAgIHVwZGF0aW5nID0gaW5zdGFuY2U7XG4gICAgICBjdXJyZW50VGFza3MgPSB0YXNrcztcbiAgICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25DaGFuZ2VzXCIpO1xuICAgICAgZm9yIChjb25zdCBbYmluZGluZywgdGFza10gb2YgdGFza3MpIHtcbiAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgLy8gQSBudWxsIGVudHJ5IG1hcmtzIGEgY29uc3VtZWQgYmluZGluZy4gUmVwbGFjaW5nIGFuIGV4aXN0aW5nXG4gICAgICAgIC8vIE1hcCB2YWx1ZSBkb2VzIG5vdCBjaGFuZ2UgaXRlcmF0aW9uIG9yZGVyLlxuICAgICAgICB0YXNrcy5zZXQoYmluZGluZywgbnVsbCk7XG4gICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgcnVuVGFzayhpbnN0YW5jZSwgXCJvblJlbmRlclwiKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gRXZlbiBhIHRocm93aW5nIGxpZmVjeWNsZSBwcm9wZXJ0eSBtdXN0IG5vdCBzdHJhbmQgdGhlIHJlc3Qgb2YgdGhlIHF1ZXVlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuICBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuXG4gIGZvciAoY29uc3QgY2Igb2YgbmV4dFRpY2tDYWxsYmFja3Muc3BsaWNlKDApKSBydW5UYXNrKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICAvLyBEaXJlY3QgdmlzaXRvciBjYWxscyBtYXkgaGF2ZSBubyBjb21wb25lbnQgdG8gc2NoZWR1bGUuXG4gIGlmIChzeW5jTW91bnQgfHwgIWluc3RhbmNlKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIGN1cnJlbnRUYXNrcy5nZXQoYmluZGluZykgIT09IG51bGwpIHtcbiAgICBjdXJyZW50VGFza3Muc2V0KGJpbmRpbmcsIHRhc2spO1xuICAgIHJldHVybjtcbiAgfVxuICBsZXQgcGVuZGluZyA9IHF1ZXVlLmdldChpbnN0YW5jZSk7XG4gIGlmICghcGVuZGluZykgcXVldWUuc2V0KGluc3RhbmNlLCBwZW5kaW5nID0gbmV3IE1hcCgpKTtcbiAgcGVuZGluZy5zZXQoYmluZGluZyA/PyB7fSwgdGFzayk7XG5cbiAgc2NoZWR1bGUoKTtcbn1cblxuLy8gRE9NIHdyaXRlcyB0aGF0IGRlcGVuZCBvbiB0aGUgZmluYWwgY2hpbGQgbGlzdCAoc3VjaCBhcyBzZWxlY3Rpb24pXG4vLyBtdXN0IGZpbmlzaCBiZWZvcmUgb25SZW5kZXIsIGV2ZW4gd2hlbiBvcHRpb24gdXBkYXRlcyBlbnF1ZXVlIG1vcmUgd29yay5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZUNvbW1pdChpbnN0YW5jZTogQ29tcG9uZW50LCBrZXk6IG9iamVjdCwgdGFzazogVGFzaykge1xuICBpZiAoc3luY01vdW50KSB0YXNrKCk7XG4gIGVsc2UgaWYgKHVwZGF0aW5nID09PSBpbnN0YW5jZSkgKGNvbW1pdHMgPz89IG5ldyBNYXAoKSkuc2V0KGtleSwgdGFzayk7XG4gIGVsc2UgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBrZXksIHRhc2spLCBrZXkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQZW5kaW5nKGluc3RhbmNlOiBDb21wb25lbnQsIGJpbmRpbmc6IG9iamVjdCkge1xuICAvLyBDb25zdWx0IHRoZSBhY3R1YWwgcXVldWVzIHNvIGRyb3BwZWQgd29yayBjYW5ub3QgYmxvY2sgZnV0dXJlIHJlbmRlcnMuXG4gIHJldHVybiAhIShjdXJyZW50VGFza3M/LmdldChiaW5kaW5nKSB8fCBxdWV1ZS5nZXQoaW5zdGFuY2UpPy5oYXMoYmluZGluZykpO1xufVxuXG4vLyBOZXN0ZWQgY29tcG9uZW50cyBzaGFyZSB0aGUgaW5pdGlhbCBzeW5jaHJvbm91cyByZW5kZXIuIEEgbnVsbCBtb3VudFxuLy8gcmVzdG9yZXMgbm9ybWFsIHNjaGVkdWxpbmcgZm9yIGVmZmVjdHMgY3JlYXRlZCBvdXRzaWRlIHRoYXQgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIGluTW91bnQoZm46ICgpID0+IHZvaWQsIG1vdW50OiBvYmplY3QgfCBudWxsID0ge30pIHtcbiAgY29uc3QgcHJldiA9IHN5bmNNb3VudDtcbiAgc3luY01vdW50ID0gbW91bnQ7XG4gIHRyeSB7IGZuKCk7IH0gZmluYWxseSB7IHN5bmNNb3VudCA9IHByZXY7IH1cbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgcHJvbWlzZSB0aGF0IHJlc29sdmVzIGFmdGVyIHRoZSBuZXh0IGZyYW1ld29yayB1cGRhdGUgY3ljbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljaygpOiBQcm9taXNlPHZvaWQ+O1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiOiBUYXNrKTogdm9pZDtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYj86IFRhc2spOiBQcm9taXNlPHZvaWQ+IHwgdm9pZCB7XG4gIGlmICghY2IpIHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPihyZXNvbHZlID0+IG5leHRUaWNrKHJlc29sdmUpKTtcbiAgbmV4dFRpY2tDYWxsYmFja3MucHVzaChjYik7XG4gIHNjaGVkdWxlKCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIHF1ZXVlQ29tbWl0IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuY29uc3QgdXBkYXRlcyA9IG5ldyBXZWFrTWFwPE5vZGUsICgpID0+IHZvaWQ+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jQ29udHJvbChlbGVtZW50OiBOb2RlKSB7XG4gIHVwZGF0ZXMuZ2V0KGVsZW1lbnQpPy4oKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZhbHVlQ2hhbmdlZChlbGVtZW50OiBFbGVtZW50LCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gIGVsc2Ugb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2hDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHN5bmM6ICgpID0+IHZvaWQsIGZhbGxiYWNrID0gZmFsc2UpIHtcbiAgaWYgKGZhbGxiYWNrICYmIHVwZGF0ZXMuaGFzKGVsZW1lbnQpKSByZXR1cm47XG4gIHVwZGF0ZXMuc2V0KGVsZW1lbnQsIHN5bmMpO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB1cGRhdGVzLmRlbGV0ZShlbGVtZW50KSk7XG59XG5cbi8vIE1hcmsgc2VsZWN0IGRlc2NlbmRhbnRzIG9uY2UuIFVucmVsYXRlZCB0ZXh0IGFuZCBzdHJ1Y3R1cmFsIHVwZGF0ZXNcbi8vIHNob3VsZCBub3Qgd2FsayB0aGUgZW50aXJlIERPTSBhbmNlc3RyeSBsb29raW5nIGZvciBhIHNlbGVjdC5cbmV4cG9ydCBjb25zdCBzZWxlY3Rpb24gPSBuZXcgV2Vha1NldDxOb2RlPigpO1xuXG4vLyBSZWFwcGx5IHRoZSBtb2RlbCBvbmNlIHRoZSBvcHRpb24gbGlzdCwgbGFiZWxzIGFuZCB2YWx1ZXMgaGF2ZSBzZXR0bGVkLlxuLy8gSW5pdGlhbCBtb3VudGluZyBhbHJlYWR5IHNldHMgdGhlIHZhbHVlIGFmdGVyIHJlbmRlcmluZyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBvcHRpb25zQ2hhbmdlZChwYXJlbnQ6IE5vZGUsIGluc3RhbmNlPzogQ29tcG9uZW50KSB7XG4gIGlmICghc2VsZWN0aW9uLmhhcyhwYXJlbnQpIHx8IChpbnN0YW5jZSAmJiBzeW5jTW91bnQpKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAoIWluc3RhbmNlKSBzeW5jQ29udHJvbChzZWxlY3QpO1xuICBlbHNlIGlmICh1cGRhdGVzLmhhcyhzZWxlY3QpKSBxdWV1ZUNvbW1pdChpbnN0YW5jZSwgc2VsZWN0LCAoKSA9PiBzeW5jQ29udHJvbChzZWxlY3QpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbnRyb2xWYWx1ZShlbGVtZW50OiBIVE1MSW5wdXRFbGVtZW50IHwgSFRNTFRleHRBcmVhRWxlbWVudCB8IEhUTUxTZWxlY3RFbGVtZW50LCB2YWx1ZTogdW5rbm93bikge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcbiAgICBjb25zdCBzZWxlY3RlZCA9IG5ldyBTZXQodmFsdWUpO1xuICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkgb3B0aW9uLnNlbGVjdGVkID0gc2VsZWN0ZWQuaGFzKG9wdGlvbi52YWx1ZSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgbmV4dCA9IFN0cmluZyh2YWx1ZSA/PyBcIlwiKTtcbiAgICBpZiAoZWxlbWVudC50eXBlID09PSBcImZpbGVcIiAmJiBuZXh0KSByZXR1cm47XG4gICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBlbGVtZW50LnZhbHVlICE9PSBuZXh0KSBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZENvbnRyb2woZWxlbWVudDogTm9kZSwgcmVhZDogKCkgPT4gdW5rbm93biwgb2JzZXJ2ZTogKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGlucHV0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGNvbnN0IHNlbGVjdCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudDtcbiAgaWYgKCghaW5wdXQgJiYgIXNlbGVjdCAmJiAhKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSkgfHwgZWxlbWVudC50eXBlID09PSBcImZpbGVcIikge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgb2JzZXJ2ZSgoKSA9PiB7XG4gICAgLy8gQSBmYWlsZWQgZXhwcmVzc2lvbiBtdXN0IG5vdCBsZWF2ZSBhIHN0YWxlIG9yIG5vbi1zaWduYWwgd3JpdGUgdGFyZ2V0LlxuICAgIHRhcmdldCA9IHVuZGVmaW5lZDtcbiAgICBjb25zdCBuZXh0ID0gcmVhZCgpO1xuICAgIGlmICghKG5leHQgaW5zdGFuY2VvZiBTaWduYWwpIHx8ICFuZXh0LndyaXRhYmxlKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCBleHBlY3RzIGEgd3JpdGFibGUgc2lnbmFsLiBVc2UgQGJpbmQ9XFxcIm5hbWVcXFwiIGluc3RlYWQgb2YgbmFtZS52YWx1ZVwiKTtcbiAgICB9XG4gICAgdGFyZ2V0ID0gbmV4dDtcbiAgICBzeW5jKHRhcmdldC52YWx1ZSk7XG4gIH0pKTtcbiAgaWYgKHNlbGVjdCB8fCAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpKSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHsgaWYgKHRhcmdldCkgc3luYyh0YXJnZXQucGVlaygpKTsgfSk7XG4gIH1cbiAgY29uc3QgdXBkYXRlID0gKGV2ZW50OiBFdmVudCkgPT4ge1xuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uc3RhcnRcIikge1xuICAgICAgY29tcG9zaW5nID0gdHJ1ZTtcbiAgICAgIGluaXRpYWwgPSB0YXJnZXQ7XG4gICAgfVxuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uZW5kXCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IGZhbHNlO1xuICAgICAgY29uc3QgY2hhbmdlZCA9IGluaXRpYWwgIT09IHRhcmdldDtcbiAgICAgIGluaXRpYWwgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY2hhbmdlZCAmJiB0YXJnZXQpIHJldHVybiBzeW5jKHRhcmdldC5wZWVrKCkpO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCB8fCBjb21wb3NpbmcgfHwgKGV2ZW50IGFzIElucHV0RXZlbnQpLmlzQ29tcG9zaW5nKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiICYmICFlbGVtZW50LmNoZWNrZWQpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQuY2hlY2tlZDtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBbXCJudW1iZXJcIiwgXCJyYW5nZVwiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlID09PSBcIlwiID8gbnVsbCA6IE51bWJlcihlbGVtZW50LnZhbHVlKTtcbiAgICBlbHNlIGlmIChzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSkgdGFyZ2V0LnZhbHVlID0gQXJyYXkuZnJvbShlbGVtZW50LnNlbGVjdGVkT3B0aW9ucywgb3B0aW9uID0+IG9wdGlvbi52YWx1ZSk7XG4gICAgZWxzZSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlO1xuICB9O1xuICBjb25zdCBldmVudHMgPSBzZWxlY3QgfHwgKGlucHV0ICYmIFtcImNoZWNrYm94XCIsIFwicmFkaW9cIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSlcbiAgICA/IFtcImNoYW5nZVwiXSA6IFtcImlucHV0XCIsIFwiY29tcG9zaXRpb25zdGFydFwiLCBcImNvbXBvc2l0aW9uZW5kXCJdO1xuICBmb3IgKGNvbnN0IG5hbWUgb2YgZXZlbnRzKSB7XG4gICAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gZWxlbWVudC5yZW1vdmVFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSkpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBvcHRpb25zQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgbW91bnRzLCByZXRpcmluZywgZGVzdHJveUNoaWxkcmVuLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIERpZmZlcmVudCBhcHBzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBzYW1lIHJvb3QgZHVyaW5nIGNvbnN0cnVjdGlvblxuLy8gb3IgdGVhcmRvd24uIE9ubHkgdGhlIGxhdGVzdCBtb3VudCBtYXkgcmVwbGFjZSBpdHMgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKHJldGlyaW5nLmluY2x1ZGVzKGNvbnRhaW5lcikpIHJldHVybjtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihjb250YWluZXIpO1xuICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG4vLyBIb29rcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgbGl2ZSBwYXJlbnQgd2hpbGUgY2hpbGRyZW4gcmV0aXJlLlxuLy8gT25seSBjbGVhciB0aGUgRE9NIGlmIHRoZSBzYW1lIG1vdW50IHN0aWxsIG93bnMgaXQgYWZ0ZXIgdGVhcmRvd24uXG5leHBvcnQgZnVuY3Rpb24gY2xlYXIocmVuZGVyZXI6IFRyYW5zcGlsZXIgfCB1bmRlZmluZWQsIGNvbnRhaW5lcjogRWxlbWVudCwgc2lnbmFsPzogQWJvcnRTaWduYWwsIHJlbGVhc2UgPSBmYWxzZSkge1xuICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQoY29udGFpbmVyKTtcbiAgY29uc3Qgb3duZWQgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50ICYmICFzaWduYWw/LmFib3J0ZWQ7XG4gIGlmIChyZWxlYXNlKSBkZXN0cm95SW5zdGFuY2UoY29udGFpbmVyKTtcbiAgaWYgKG93bmVkKCkpIHtcbiAgICBpZiAocmVuZGVyZXIpIHJlbmRlcmVyLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBlbHNlIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXIpO1xuICB9XG4gIGlmIChvd25lZCgpKSB7XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgb3B0aW9uc0NoYW5nZWQoY29udGFpbmVyKTtcbiAgfVxuICByZXR1cm4gb3duZWQoKTtcbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBydW50aW1lRXJyb3IoY2F1c2U6IHVua25vd24sIG1lc3NhZ2UgPSBcIlVua25vd24gZXJyb3JcIikge1xuICBjb25zdCBlcnJvciA9IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogbWVzc2FnZSB9KTtcbiAgZXJyb3IuY2F1c2UgPSBjYXVzZTtcbiAgcmV0dXJuIGVycm9yO1xufVxuXG5mdW5jdGlvbiBkaWFnbm9zdGljKGNhdXNlOiB1bmtub3duLCB0YWc/OiBzdHJpbmcpIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgLy8gUHJlc2VydmUgaW5uZXIgbG9jYXRpb25zIHdoaWxlIGFubm90YXRpbmcgYSBmcmVzaCBjb3B5IG9mIGFcbiAgICAgIC8vIHNoYXJlZCBlcnJvci4gRm9ybWF0dGluZyBpdHMgYXJndW1lbnRzIHR3aWNlIGNvdWxkIGludm9rZSBnZXR0ZXJzLlxuICAgICAgaWYgKGNhdXNlLmRpcmVjdGl2ZSB8fCAodGFnICYmIGNhdXNlLnRhZ05hbWUpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUpO1xuICAgICAgY29weS5saW5lID0gY2F1c2UubGluZTtcbiAgICAgIGNvcHkuY29sID0gY2F1c2UuY29sO1xuICAgICAgY29weS5hcmdzID0gY2F1c2UuYXJncztcbiAgICAgIGNvcHkudGFnTmFtZSA9IGNhdXNlLnRhZ05hbWU7XG4gICAgICBjb3B5Lm1lc3NhZ2UgPSBjYXVzZS5tZXNzYWdlO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBtb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiZcbiAgICAgICAgZGVzY3JpcHRvcihlcnIuYXJncywgXCJuYW1lXCIpPy52YWx1ZTtcbiAgICAgIGlmICh0eXBlb2YgbmFtZSA9PT0gXCJzdHJpbmdcIiAmJiBuYW1lICYmIGluc3RhbmNlKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSkgJiZcbiAgICAgICAgICAgIHR5cGVvZiBkZXNjcmlwdG9yKGluc3RhbmNlLCBrZXkpPy52YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xuICAgICAgICB9KTtcbiAgICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICAgIGVyci5tZXNzYWdlICs9IFwiXFxuICBcIiArIGVyci5oaW50O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGVycjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICAgIH1cbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlbGVtZW50RXJyb3IoY2F1c2U6IHVua25vd24sIHRhZzogc3RyaW5nKSB7XG4gIHRyeSB7IHJldHVybiBkaWFnbm9zdGljKGNhdXNlLCB0YWcpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcyB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEtOb2RlLCBFbGVtZW50LCBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIEd1YXJkID0gKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcblxuZXhwb3J0IGludGVyZmFjZSBSb3V0ZUNvbmZpZyB7XG4gIHBhdGg6IHN0cmluZztcbiAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcztcbiAgZ3VhcmQ/OiBHdWFyZDtcbiAgcGFyZW50R3VhcmRzPzogcmVhZG9ubHkgR3VhcmRbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuOiBLTm9kZVtdLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcpID0+IGFueSwgcGFyZW50czogR3VhcmRbXSA9IFtdKTogUm91dGVDb25maWdbXSB7XG4gIGNvbnN0IHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuICBjb25zdCBndWFyZEZvciA9IChhdHRyOiBBdHRyaWJ1dGUpOiBHdWFyZCA9PiB7XG4gICAgY29uc3QgZ3VhcmQgPSByZXNvbHZlKGF0dHIudmFsdWUpO1xuICAgIGlmICh0eXBlb2YgZ3VhcmQgIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBgRXhwZWN0ZWQgYSBmdW5jdGlvbiBmb3IgJHthdHRyLm5hbWV9PVwiJHthdHRyLnZhbHVlfVwiYCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGd1YXJkO1xuICB9O1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgaWYgKGNoaWxkLnR5cGUgIT09IFwiZWxlbWVudFwiKSBjb250aW51ZTtcbiAgICBjb25zdCBub2RlID0gY2hpbGQgYXMgRWxlbWVudDtcbiAgICBjb25zdCBhdHRyID0gKG5hbWU6IHN0cmluZykgPT4gKG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkuZmluZChhID0+IGEubmFtZSA9PT0gbmFtZSk7XG4gICAgaWYgKG5vZGUubmFtZSA9PT0gXCJndWFyZFwiKSB7XG4gICAgICBjb25zdCBjaGVjayA9IGF0dHIoXCJAY2hlY2tcIik7XG4gICAgICBpZiAoIWNoZWNrKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8Z3VhcmQ+IHJlcXVpcmVzIEBjaGVjayBhdHRyaWJ1dGUuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCguLi50ZW1wbGF0ZVJvdXRlcyhub2RlLmNoaWxkcmVuLCByZXNvbHZlLCBbLi4ucGFyZW50cywgZ3VhcmRGb3IoY2hlY2spXSkpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlXCIpIHtcbiAgICAgIGNvbnN0IHBhdGggPSBhdHRyKFwiQHBhdGhcIiksIGNvbXBvbmVudCA9IGF0dHIoXCJAY29tcG9uZW50XCIpLCBndWFyZCA9IGF0dHIoXCJAZ3VhcmRcIik7XG4gICAgICBpZiAoIXBhdGggfHwgIWNvbXBvbmVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPHJvdXRlPiByZXF1aXJlcyBAcGF0aCBhbmQgQGNvbXBvbmVudCBhdHRyaWJ1dGVzLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goe1xuICAgICAgICBwYXRoOiBwYXRoLnZhbHVlLCBjb21wb25lbnQ6IHJlc29sdmUoY29tcG9uZW50LnZhbHVlKSxcbiAgICAgICAgcGFyZW50R3VhcmRzOiBndWFyZCA/IHBhcmVudHMgOiBwYXJlbnRzLnNsaWNlKDAsIC0xKSxcbiAgICAgICAgZ3VhcmQ6IGd1YXJkID8gZ3VhcmRGb3IoZ3VhcmQpIDogcGFyZW50c1twYXJlbnRzLmxlbmd0aCAtIDFdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiByb3V0ZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuYXZpZ2F0ZShwYXRoOiBzdHJpbmcpOiB2b2lkIHtcbiAgaGlzdG9yeS5wdXNoU3RhdGUobnVsbCwgXCJcIiwgcGF0aCk7XG4gIHdpbmRvdy5kaXNwYXRjaEV2ZW50KG5ldyBQb3BTdGF0ZUV2ZW50KFwicG9wc3RhdGVcIikpO1xufVxuXG5mdW5jdGlvbiBzZWdtZW50cyhwYXRoOiBzdHJpbmcpIHtcbiAgcmV0dXJuIHBhdGguc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1hdGNoUGF0aChwYXR0ZXJuOiBzdHJpbmcsIHBhdGhuYW1lOiBzdHJpbmcpOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IHwgbnVsbCB7XG4gIGlmIChwYXR0ZXJuID09PSBcIipcIikgcmV0dXJuIHt9O1xuICBjb25zdCBwYXR0ZXJuUGFydHMgPSBzZWdtZW50cyhwYXR0ZXJuKTtcbiAgY29uc3QgcGF0aFBhcnRzID0gc2VnbWVudHMocGF0aG5hbWUpO1xuICBpZiAocGF0dGVyblBhcnRzLmxlbmd0aCAhPT0gcGF0aFBhcnRzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdHRlcm5QYXJ0cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHBhcnQgPSBwYXR0ZXJuUGFydHNbaV07XG4gICAgaWYgKHBhcnRbMF0gPT09IFwiOlwiKSBwYXJhbXNbcGFydC5zbGljZSgxKV0gPSBwYXRoUGFydHNbaV07XG4gICAgZWxzZSBpZiAocGFydCAhPT0gcGF0aFBhcnRzW2ldKSByZXR1cm4gbnVsbDtcbiAgfVxuICByZXR1cm4gcGFyYW1zO1xufVxuXG4vLyBTdGFsbGVkIGd1YXJkcyBtYXkgb3V0bGl2ZSB0aGUgcm91dGVyLiBPbmx5IHRoaXMgZGV0YWNoZWQgdmlzaXQgc2hvdWxkXG4vLyByZW1haW4gcmVhY2hhYmxlIGZyb20gYSBndWFyZCdzIHByb21pc2UgYWZ0ZXIgY2FuY2VsbGF0aW9uLlxuY2xhc3MgVmlzaXQge1xuICBwcml2YXRlIHJvdXRlPzogUm91dGVDb25maWc7XG4gIHByaXZhdGUgcGFyZW50cz86IHJlYWRvbmx5IEd1YXJkW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByb3V0ZXI6IFJvdXRlciwgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10pIHt9XG5cbiAgY2FuY2VsKCkge1xuICAgIHRoaXMucm91dGVyID0gdGhpcy5yb3V0ZXMgPSB0aGlzLnJvdXRlID0gdGhpcy5wYXJlbnRzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgZm9sbG93KCkge1xuICAgIGNvbnN0IGN1cnJlbnQgPSAoKSA9PiAhIXRoaXMucm91dGVyICYmICF0aGlzLnJvdXRlci4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYXRobmFtZSA9IHdpbmRvdy5sb2NhdGlvbi5wYXRobmFtZTtcbiAgICAgIGxldCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz47XG4gICAgICB0aGlzLnJvdXRlID0gdGhpcy5yb3V0ZXMuZmluZChyb3V0ZSA9PiAocGFyYW1zID0gbWF0Y2hQYXRoKHJvdXRlLnBhdGgsIHBhdGhuYW1lKSkpO1xuICAgICAgaWYgKCF0aGlzLnJvdXRlIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIHRoaXMucGFyZW50cyA9IHRoaXMucm91dGUucGFyZW50R3VhcmRzO1xuICAgICAgaWYgKCFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgKHRoaXMucGFyZW50cz8ubGVuZ3RoID8/IDApOyBpKyspIHtcbiAgICAgICAgLy8gS2VlcCB0aGUgZ3VhcmQgaXRzZWxmIG91dCBvZiB0aGUgc3VzcGVuZGVkIGZyYW1lLCB0b28uXG4gICAgICAgIGlmICghYXdhaXQgUmVmbGVjdC5hcHBseSh0aGlzLnBhcmVudHNbaV0sIHVuZGVmaW5lZCwgW10pIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJvdXRlPy5ndWFyZCAmJiAhYXdhaXQgdGhpcy5yb3V0ZS5ndWFyZCgpKSByZXR1cm47XG4gICAgICBpZiAoY3VycmVudCgpICYmIHRoaXMucm91dGVyLnJlZikge1xuICAgICAgICB0aGlzLnJvdXRlci50cmFuc3BpbGVyPy5tb3VudENvbXBvbmVudCh0aGlzLnJvdXRlLmNvbXBvbmVudCwgdGhpcy5yb3V0ZXIucmVmIGFzIEhUTUxFbGVtZW50LCBwYXJhbXMsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoY3VycmVudCgpKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgdGhpcy5yb3V0ZXIpO1xuICAgIH0gZmluYWxseSB7IHRoaXMuY2FuY2VsKCk7IH1cbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUm91dGVyIGV4dGVuZHMgQ29tcG9uZW50IHtcbiAgcHJpdmF0ZSBuYXZpZ2F0aW9uPzogVmlzaXQ7XG4gIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG5cbiAgc2V0Um91dGVzKHJvdXRlczogUm91dGVDb25maWdbXSk6IHZvaWQge1xuICAgIHRoaXMucm91dGVzID0gcm91dGVzO1xuICB9XG5cbiAgb25Nb3VudCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHNpZ25hbCB9ID0gdGhpcy4kYWJvcnRDb250cm9sbGVyO1xuICAgIGlmIChzaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbmNlbCA9ICgpID0+IHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gICAgY29uc3QgZ28gPSAoKSA9PiB7XG4gICAgICBjYW5jZWwoKTtcbiAgICAgIC8vIENsYWltIHRoZSB2aXNpdCBiZWZvcmUgYW55IHJvdXRlIGdldHRlciBjYW4gcmVkaXJlY3QuXG4gICAgICB0aGlzLm5hdmlnYXRpb24gPSBuZXcgVmlzaXQodGhpcywgdGhpcy5yb3V0ZXMpO1xuICAgICAgdm9pZCB0aGlzLm5hdmlnYXRpb24uZm9sbG93KCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcInBvcHN0YXRlXCIsIGdvLCB7IHNpZ25hbDogc2lnbmFsIH0pO1xuICAgIHNpZ25hbC5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgY2FuY2VsLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgZ28oKTtcbiAgfVxuXG4gIG9uRGVzdHJveSgpIHtcbiAgICB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB2YWx1ZUNoYW5nZWQsIGNvbnRyb2xWYWx1ZSwgd2F0Y2hDb250cm9sIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcblxuZnVuY3Rpb24gc2V0KGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgaWYgKHZhbHVlID09IG51bGwpIEVsZW1lbnQucHJvdG90eXBlLnJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gIGVsc2UgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5LCB2YWx1ZSk7XG59XG5cbi8vIEEgd3JpdGVyIGJlbG9uZ3MgdG8gb25lIG1vdW50ZWQgYXR0cmlidXRlLiBLZWVwIHRoZSBvcmlnaW5hbCBtYXJrdXBcbi8vIHNlcGFyYXRlIGZyb20gdGhlIHByZXZpb3VzIGR5bmFtaWMgb3V0cHV0IHNvIHVwZGF0ZXMgY2Fubm90IGFjY3VtdWxhdGUuXG5leHBvcnQgZnVuY3Rpb24gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBuYW1lOiBzdHJpbmcsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYmFzZXMgPSBuYW1lID09PSBcImF0dHJcIiA/IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmcgfCBudWxsPigpIDogdW5kZWZpbmVkO1xuICBjb25zdCBzdHlsZSA9IG5hbWUgPT09IFwic3R5bGVcIiA/IEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5hbWUpIDogbnVsbDtcbiAgLy8gQSBtaXNzaW5nIG92ZXJyaWRlIHJlbGVhc2VzIHRoZSBzZWxlY3Rpb24uIEFuIGV4cGxpY2l0IG51bGxpc2hcbiAgLy8gdmFsdWUgc3RpbGwgY29udHJvbHMgdGhlIHNlbGVjdCBhbmQgdGFyZ2V0cyB0aGUgZW1wdHkgc3RyaW5nLlxuICBsZXQgc2VsZWN0ZWQ6IHVua25vd247XG4gIGlmICgobmFtZSA9PT0gXCJ2YWx1ZVwiIHx8IGJhc2VzKSAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4ge1xuICAgICAgaWYgKHNlbGVjdGVkICE9IG51bGwpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfSwgISFiYXNlcyk7XG4gIH1cblxuICBmdW5jdGlvbiB3cml0ZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24sIGJhc2U/OiBzdHJpbmcgfCBudWxsKSB7XG4gICAgaWYgKHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpID8gXCJmYWxzZVwiIDogbnVsbDtcbiAgICBpZiAoa2V5ID09PSBcInN0eWxlXCIpIHtcbiAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgc2V0KGVsZW1lbnQsIGtleSwgYmFzZSk7XG4gICAgICAgIGNvbnN0IGRlY2xhcmF0aW9uID0gUmVmbGVjdC5nZXQoSFRNTEVsZW1lbnQucHJvdG90eXBlLCBcInN0eWxlXCIsIGVsZW1lbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZGVjbGFyYXRpb24uc2V0UHJvcGVydHkocHJvcCwgU3RyaW5nKGNzcykpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSBpZiAoYmFzZSkgdmFsdWUgPSBiYXNlICsgXCI7IFwiICsgdmFsdWU7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09IFwiY2xhc3NcIiAmJiBiYXNlKSB7XG4gICAgICB2YWx1ZSA9IHZhbHVlID8gYmFzZSArIFwiIFwiICsgdmFsdWUgOiBiYXNlO1xuICAgIH1cblxuICAgIGlmIChrZXkgPT09IFwiY2hlY2tlZFwiICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBlbGVtZW50LmNoZWNrZWQgPSB2YWx1ZSAhPSBudWxsO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgc2VsZWN0ZWQgPSB2YWx1ZSA/PyBcIlwiO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH1cbiAgICBjb25zdCB0ZXh0ID0gdmFsdWUgPT0gbnVsbCA/IG51bGwgOiBTdHJpbmcodmFsdWUpO1xuICAgIGlmIChFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpICE9PSB0ZXh0KSBzZXQoZWxlbWVudCwga2V5LCB0ZXh0KTtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgfHwga2V5ID09PSBcIm11bHRpcGxlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG4gIH1cblxuICByZXR1cm4gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKCFiYXNlcykgcmV0dXJuIHdyaXRlKG5hbWUsIHZhbHVlLCBzdHlsZSk7XG4gICAgY29uc3QgYXR0cnMgPSB2YWx1ZSAmJiB0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIgPyB2YWx1ZSA6IHt9O1xuICAgIGZvciAoY29uc3QgW2tleSwgYmFzZV0gb2YgYmFzZXMpIHtcbiAgICAgIGlmICghZGVzY3JpcHRvcihhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIHNlbGVjdGVkID0gbnVsbDtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGVsZW1lbnQudmFsdWUgPSBlbGVtZW50LmRlZmF1bHRWYWx1ZTtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPSAtMTtcbiAgICAgICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkge1xuICAgICAgICAgICAgICBpZiAob3B0aW9uLmRlZmF1bHRTZWxlY3RlZCB8fCAoIWVsZW1lbnQubXVsdGlwbGUgJiYgZWxlbWVudC5zaXplIDw9IDEgJiZcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA8IDAgJiYgIW9wdGlvbi5kaXNhYmxlZCAmJiAhb3B0aW9uLmNsb3Nlc3QoXCJvcHRncm91cFtkaXNhYmxlZF1cIikpKSB7XG4gICAgICAgICAgICAgICAgb3B0aW9uLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrZXksIG5leHRdIG9mIE9iamVjdC5lbnRyaWVzKGF0dHJzKSkge1xuICAgICAgaWYgKC9eb24vaS50ZXN0KGtleSkpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFiYXNlcy5oYXMoa2V5KSkgYmFzZXMuc2V0KGtleSwgRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSk7XG4gICAgICB3cml0ZShrZXksIG5leHQsIGJhc2VzLmdldChrZXkpKTtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgYmluZGluZ3NGb3IsIHBhcmVudE5vZGUsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlLCB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IHdlYWssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHR5cGUgeyBSZXVzZU93bmVyIH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgbmV4dFRpY2sgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUNvbXBvbmVudChjbHM6IENvbXBvbmVudENsYXNzKSB7XG4gIHJldHVybiBuZXcgVGVtcGxhdGVQYXJzZXIoKS5wYXJzZSgoY2xzIGFzIHR5cGVvZiBDb21wb25lbnQpLnRlbXBsYXRlID8/IFwiXCIpO1xufVxuXG50eXBlIEVudHJ5ID0gQ29tcG9uZW50UmVnaXN0cnlbc3RyaW5nXTtcbnR5cGUgRmluaXNoID0gKGNsczogQ29tcG9uZW50Q2xhc3MgfCB1bmRlZmluZWQsIGZhaWx1cmU6IHVua25vd24sIHNpbGVudDogYm9vbGVhbikgPT4gdm9pZDtcbmNvbnN0IHBlbmRpbmcgPSBuZXcgV2Vha01hcDxFbnRyeSwgQXR0ZW1wdD4oKTtcblxuLy8gQSBoYW5kbGVyIGNhbiByZXdyaXRlIHRoZSBzYW1lIGxpc3QgYWZ0ZXIgZXZlcnkgcmVqZWN0aW9uLiBDb3VudCBhdHRlbXB0c1xuLy8gcmF0aGVyIHRoYW4gaG9zdHMsIGlzb2xhdGluZyBkaWZmZXJlbnQgYXBwcyBhbmQgZGlmZmVyZW50IGltcG9ydHMuIFN0b3Bcbi8vIGZlZWRpbmcgYSBsb29wIGZvciB0aGlzIHR1cm4gYnV0IGtlZXAgZWFjaCByb3cgZWxpZ2libGUgZm9yIGEgbGF0ZXIgcmV0cnkuXG5jb25zdCBmYWlsdXJlcyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBXZWFrTWFwPG9iamVjdCwgU2V0PEF0dGVtcHQ+Pj4oKTtcbmZ1bmN0aW9uIHJlcGVhdGVkKGVudHJ5OiBFbnRyeSwgb3duZXI6IG9iamVjdCwgYXR0ZW1wdDogQXR0ZW1wdCkge1xuICBsZXQgYXBwcyA9IGZhaWx1cmVzLmdldChlbnRyeSk7XG4gIGlmICghYXBwcykge1xuICAgIGZhaWx1cmVzLnNldChlbnRyeSwgYXBwcyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gZmFpbHVyZXMuZGVsZXRlKGVudHJ5KSk7XG4gIH1cbiAgbGV0IGF0dGVtcHRzID0gYXBwcy5nZXQob3duZXIpO1xuICBpZiAoIWF0dGVtcHRzKSBhcHBzLnNldChvd25lciwgYXR0ZW1wdHMgPSBuZXcgU2V0KCkpO1xuICByZXR1cm4gYXR0ZW1wdHMuYWRkKGF0dGVtcHQpLnNpemUgPiAxMDA7XG59XG5cbi8vIEEgcGVuZGluZyBpbXBvcnQgYmVsb25ncyB0byB0aGUgcmVnaXN0cnkgZW50cnkuIERldGFjaGVkIGhvc3RzIHVuc3Vic2NyaWJlXG4vLyBpbW1lZGlhdGVseSwgZXZlbiB3aGVuIHRoZSBsb2FkZXIgbmV2ZXIgc2V0dGxlcy5cbmNsYXNzIEF0dGVtcHQgZXh0ZW5kcyBNYXA8RmluaXNoLCBUcmFuc3BpbGVyPiB7XG4gIC8vIE9ubHkgbGl2ZSByZWdpc3RyeSBlbnRyaWVzIG9yIGhvc3RzIGtlZXAgdGhlIHN1YnNjcmliZXIgbWFwIHJlYWNoYWJsZS5cbiAgLy8gS2VlcCB0aGUgc3VzcGVuZGVkIGZyYW1lIHNlcGFyYXRlIGZyb20gdGhlIGhvc3QgYW5kIGl0cyByZW5kZXIgY2xvc3VyZS5cbiAgc3RhdGljIGFzeW5jIGxvYWQoZW50cnk6IEVudHJ5KSB7XG4gICAgbGV0IGNsczogQ29tcG9uZW50Q2xhc3MsIGZhaWx1cmU6IHVua25vd247XG4gICAgLy8gVGhlIHB1YmxpYyByZWdpc3RyeSBjYW4gZHJvcCBpdHMgbGFzdCByZWZlcmVuY2Ugd2hpbGUgdGhlIGltcG9ydCBpcyBwZW5kaW5nLlxuICAgIGNvbnN0IHJlZiA9IHdlYWsoZW50cnkpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXF1ZXN0ID0gKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gdW5kZWZpbmVkO1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgcmVxdWVzdDtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBlbnRyeS5ub2RlcyA9IHBhcnNlQ29tcG9uZW50KGxvYWRlZCk7XG4gICAgICBlbnRyeS5jb21wb25lbnQgPSBsb2FkZWQ7XG4gICAgICBkZWxldGUgZW50cnkubGF6eTtcbiAgICAgIGNscyA9IGxvYWRlZDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgdGhyb3cgbXVzdCBzdGlsbCBsZXQgdGhlIHBhcmVudCBmaW5pc2ggbW91bnRpbmcgZmlyc3QuXG4gICAgICBhd2FpdCB1bmRlZmluZWQ7XG4gICAgICBmYWlsdXJlID0gZXJyb3I7XG4gICAgfVxuICAgIC8vIEEgaGFuZGxlciBjYW4gbm93IHN0YXJ0IGEgbmV3IGF0dGVtcHQgd2l0aCBhIGZyZXNoIHNldCBvZiBob3N0cy5cbiAgICBjb25zdCBob3N0cyA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gICAgZm9yIChjb25zdCBbZmluaXNoLCBvd25lcl0gb2YgaG9zdHMpIGZpbmlzaChjbHMsIGZhaWx1cmUsICFjbHMgJiYgcmVwZWF0ZWQoZW50cnksIG93bmVyLCBob3N0cykpO1xuICAgIGhvc3RzLmNsZWFyKCk7XG4gIH1cbn1cblxuLy8gQSBmYWxsYmFjayBhbmQgaXRzIHJlcGxhY2VtZW50IHNoYXJlIG9uZSBob3N0LCBidXQgb25seSB0aGUgcmVzb2x2ZWRcbi8vIGNvbXBvbmVudCBjYW4gaW52YWxpZGF0ZSB0aGUgb3duaW5nIHJvdyBvbiBhIGZhaWxlZCBtb3VudC5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudExhenkoXG4gIG93bmVyOiBUcmFuc3BpbGVyLCBlbGVtZW50OiBIVE1MRWxlbWVudCAmIEJvdW5kTm9kZSwgZW50cnk6IEVudHJ5LCBzY29wZTogU2NvcGUsXG4gIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCxcbiAgcmVuZGVyOiAoY2xzOiBDb21wb25lbnRDbGFzcywgZmFsbGJhY2s6IGJvb2xlYW4sIGF0dGFjaGVkOiAoKSA9PiBib29sZWFuKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsICYmIHBhcmVudE5vZGUoZWxlbWVudCkpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICghY2xlYXIob3duZXIsIGVsZW1lbnQsIHVuZGVmaW5lZCwgdHJ1ZSkgfHwgIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgcmVuZGVyKGNscywgZmFsc2UsIGF0dGFjaGVkKTtcbiAgICAgICAgYXR0YWNoZWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgICAgZXJyb3IgPSBjYXVzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJyYW5jaCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgaWYgKCFzaWxlbnQpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICB9O1xuICBjb25zdCBjdXJyZW50ID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICBjb25zdCBob3N0cyA9IGN1cnJlbnQgPz8gbmV3IEF0dGVtcHQoKTtcbiAgaG9zdHMuc2V0KGZpbmlzaCwgb3duZXIpO1xuICBpZiAoIWN1cnJlbnQpIHtcbiAgICBwZW5kaW5nLnNldChlbnRyeSwgaG9zdHMpO1xuICAgIHZvaWQgQXR0ZW1wdC5sb2FkKGVudHJ5KTtcbiAgfVxuICB0cmFja0VmZmVjdChlbGVtZW50LCBob3N0cy5kZWxldGUuYmluZChob3N0cywgZmluaXNoKSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBpc1BlbmRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IGlzUXVldWVkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXRhY2gsIGRlc3Ryb3lOb2RlcywgbmV4dFNpYmxpbmcsIHRyYWNrRWZmZWN0LCB0eXBlIEJpbmRpbmcsIHR5cGUgQm91bmROb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgcmVuZGVyIGludG8gYSByYW5nZSBiZXR3ZWVuIGNvbW1lbnRzLCB3aGlsZVxuLy8gb3JkaW5hcnkgY2hpbGRyZW4gcmVuZGVyIGludG8gYSBET00gbm9kZS5cbmV4cG9ydCB0eXBlIFJlbmRlclBhcmVudCA9IE5vZGUgfCBCb3VuZGFyeTtcblxuLy8gTmFtZWQgY29udHJvbHMgY2FuIHNoYWRvdyBhcHBlbmRDaGlsZCBhbmQgaW5zZXJ0QmVmb3JlIG9uIGEgZm9ybS5cbmV4cG9ydCBmdW5jdGlvbiBhcHBlbmQocGFyZW50OiBSZW5kZXJQYXJlbnQsIG5vZGU6IE5vZGUpIHtcbiAgY29uc3QgYm91bmRhcnkgPSBwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeTtcbiAgY29uc3QgdGFyZ2V0ID0gYm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50O1xuICBpZiAodGFyZ2V0KSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbCh0YXJnZXQsIG5vZGUsIGJvdW5kYXJ5ID8gcGFyZW50LmVuZCA6IG51bGwpO1xufVxuXG5leHBvcnQgY2xhc3MgQm91bmRhcnkge1xuICByZWFkb25seSBzdGFydDogQ29tbWVudCAmIEJvdW5kTm9kZTtcbiAgcHJpdmF0ZSByZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBjbGVhcmluZyA9IGZhbHNlO1xuICByZWFkb25seSBlbmQ6IENvbW1lbnQ7XG5cbiAgZ2V0IGRpc3Bvc2VkKCkgeyByZXR1cm4gdGhpcy5zdGFydC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbDsgfVxuXG4gIC8vIEEgY2hpbGQgbW91bnQgY2FuIHRlYXIgZG93biB0aGUgZW50aXJlIHJhbmdlIGJlZm9yZSBzZXR1cCByZXR1cm5zLlxuICAvLyBVc2UgdGhlIG1hcmtlcidzIG5vcm1hbCBiaW5kaW5nIGxpc3QgZm9yIGJvdGggcmVmcmVzaCBhbmQgZGlzcG9zYWwuXG4gIHRyYWNrKHN0b3A6IEJpbmRpbmcpIHtcbiAgICBpZiAodGhpcy5kaXNwb3NlZCkgcmV0dXJuIHN0b3AoKTtcbiAgICB0aGlzLnN0YXJ0LiRrYXNwZXJFbmQgPSB0aGlzLmVuZDtcbiAgICB0aGlzLnJlZnJlc2ggPSBzdG9wLnJ1bjtcbiAgICB0cmFja0VmZmVjdCh0aGlzLnN0YXJ0LCBzdG9wKTtcbiAgfVxuXG4gIC8vIEEgc3RydWN0dXJhbCB1cGRhdGUgbWF5IHN0aWxsIGJlIGluIHRoZSBzaWduYWwgcXVldWUgKGluY2x1ZGluZyBhblxuICAvLyBlYXJsaWVyIHdyaXRlIGluIHRoZSBzYW1lIGJhdGNoKSBvciB3YWl0aW5nIGZvciBpdHMgRE9NIGNvbW1pdC5cbiAgZ2V0IGJsb2NrZXIoKTogQm91bmRhcnkgfCB1bmRlZmluZWQge1xuICAgIC8vIENoaWxkIG1vdW50IGhvb2tzIG5lZWQgYSBjb21wbGV0ZSBmaXJzdCByZW5kZXIsIGV2ZW4gaWYgYW4gb3V0ZXJcbiAgICAvLyB1cGRhdGUgaXMgYWxyZWFkeSB3YWl0aW5nIHRvIHJlcGxhY2UgaXQuXG4gICAgaWYgKHRoaXMuZGlzcG9zZWQgfHwgdGhpcy5jbGVhcmluZykgcmV0dXJuIHRoaXM7XG4gICAgaWYgKHN5bmNNb3VudCkgcmV0dXJuO1xuICAgIGlmIChpc1BlbmRpbmcodGhpcy5vd25lciwgdGhpcykgfHwgaXNRdWV1ZWQodGhpcy5yZWZyZXNoKSkgcmV0dXJuIHRoaXM7XG4gICAgcmV0dXJuIHRoaXMub3V0ZXI/LmJsb2NrZXI7XG4gIH1cblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IFJlbmRlclBhcmVudCwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIiwgcmVhZG9ubHkgb3V0ZXI/OiBCb3VuZGFyeSwgcmVhZG9ubHkgb3duZXI/OiBDb21wb25lbnQpIHtcbiAgICB0aGlzLnN0YXJ0ID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tc3RhcnRgKTtcbiAgICB0aGlzLmVuZCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LWVuZGApO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuc3RhcnQpO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIC8vIEhvb2tzIG1heSB3cml0ZSBzaWduYWxzIHJlYWQgYnkgdGhlIHN1YnRyZWUgYmVpbmcgcmVtb3ZlZC4gS2V5ZWRcbiAgLy8gcm93cyB0aGF0IHN1cnZpdmUgd2lsbCBiZSByZWZyZXNoZWQgYWZ0ZXIgdGhlIHJlbW92YWwgcGFzcy5cbiAgcmVtb3ZpbmcocmVtb3ZlOiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jbGVhcmluZyA9IHRydWU7XG4gICAgdHJ5IHsgcmVtb3ZlKCk7IH0gZmluYWxseSB7IHRoaXMuY2xlYXJpbmcgPSBmYWxzZTsgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZpbmcoKCkgPT4ge1xuICAgICAgLy8gQSBkaXNjb25uZWN0ZWRDYWxsYmFjayBjYW4gcmVpbnNlcnQgaXRzZWxmIGJlZm9yZSB0aGUgc2FtZSBtYXJrZXIuXG4gICAgICBjb25zdCBub2RlcyA9IHRoaXMubm9kZXMoKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHRoaXMucGFyZW50O1xuICAgICAgZGVzdHJveU5vZGVzKG5vZGVzKTtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGRldGFjaChjaGlsZCwgcGFyZW50KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBuZXh0U2libGluZyhjdXJyZW50KTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgcGFyZW50KCk6IE5vZGUgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5zdGFydC5wYXJlbnROb2RlO1xuICB9XG59XG4iLCJpbXBvcnQgeyBzeW5jTW91bnQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IEJvdW5kYXJ5IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IG5leHRTaWJsaW5nLCBwYXJlbnROb2RlLCBwYXJlbnRNZXRob2RzLCByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7IGJvdW5kYXJ5OiBCb3VuZGFyeTsgZmFpbGVkPzogYm9vbGVhbiB9O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBjb25zdCBtb3ZlQmVmb3JlID0gcGFyZW50TWV0aG9kcyhwYXJlbnQpLm1vdmVCZWZvcmU7XG4gIGlmIChwYXJlbnROb2RlKG5vZGUpID09PSBwYXJlbnQgJiYgdHlwZW9mIG1vdmVCZWZvcmUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgIG1vdmVCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gIH0gZWxzZSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG59XG5cbmZ1bmN0aW9uIHJlbW92ZShjb250ZW50OiBSb3dbXCJjb250ZW50XCJdKSB7XG4gIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICBjb250ZW50LmNsZWFyKCk7XG4gICAgY29udGVudC5zdGFydC5yZW1vdmUoKTtcbiAgICBjb250ZW50LmVuZC5yZW1vdmUoKTtcbiAgfSBlbHNlIHJlbW92ZU5vZGUoY29udGVudCk7XG59XG5cbi8vIEEgbm9ybWFsIHJvdyBvd25zIG9uZSBub2RlLiBXcmFwcGVybGVzcyByb3dzIG93biBhIHJhbmdlLCBpbmNsdWRpbmcgYW55XG4vLyBtYXJrZXJzIGFkZGVkIGJ5IG5lc3RlZCBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYWZ0ZXIgdGhlIGluaXRpYWwgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIHJlY29uY2lsZShcbiAgYm91bmRhcnk6IEJvdW5kYXJ5LFxuICBtb3VudGVkOiBNYXA8dW5rbm93biwgUm93PixcbiAgcGVuZGluZzogTWFwPHVua25vd24sIFNjb3BlPixcbiAgZ3JvdXBlZDogYm9vbGVhbixcbiAgcmVuZGVyOiAoc2NvcGU6IFNjb3BlLCBwYXJlbnQ6IEJvdW5kYXJ5LCByb3c6IFJvdykgPT4gTm9kZVxuKSB7XG4gIGJvdW5kYXJ5LnJlbW92aW5nKCgpID0+IHtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHJvd10gb2YgbW91bnRlZCkge1xuICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgICBpZiAocm93LmZhaWxlZCB8fCAhcGVuZGluZy5oYXMoa2V5KSB8fCAoIShyb3cuY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSAmJiAhcGFyZW50Tm9kZShyb3cuY29udGVudCkpKSB7XG4gICAgICAgIG1vdW50ZWQuZGVsZXRlKGtleSk7XG4gICAgICAgIHJlbW92ZShyb3cuY29udGVudCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICBsZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuICBsZXQgY3Vyc29yOiBOb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGZvciAoY29uc3QgW2tleSwgc2NvcGVdIG9mIHBlbmRpbmcpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICBsZXQgcm93ID0gbW91bnRlZC5nZXQoa2V5KTtcbiAgICBpZiAocm93KSB7XG4gICAgICBPYmplY3QuYXNzaWduKHJvdy5zY29wZS52YWx1ZXMsIHNjb3BlLnZhbHVlcyk7XG4gICAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSByZWZyZXNoQ2hpbGRyZW4oY29udGVudC5zdGFydC5uZXh0U2libGluZywgY29udGVudC5lbmQpO1xuICAgICAgZWxzZSByZWZyZXNoTm9kZShjb250ZW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZ3JvdXBlZCA/IG5ldyBCb3VuZGFyeShib3VuZGFyeSwgXCJyb3dcIikgOiBib3VuZGFyeTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJvdyA9IHsgc2NvcGU6IHNjb3BlLCBjb250ZW50OiB0YXJnZXQsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXBlZCkgcm93LmNvbnRlbnQgPSBub2RlO1xuICAgICAgICBtb3VudGVkLnNldChrZXksIHJvdyk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZ3JvdXBlZCkgcmVtb3ZlKHRhcmdldCk7XG4gICAgICAgIGlmIChzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICAvLyBBIGZhaWxlZCByZXRyeSBtdXN0IG5vdCBzdHJhbmQgbGF0ZXIgcm93cyB3aXRoIHN0YWxlIHNjb3Blcy5cbiAgICAgICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgIGNvbnN0IGJlZm9yZSA9IG5leHRTaWJsaW5nKGN1cnNvcik7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50KSBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB0eXBlIHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciB9IGZyb20gXCIuL2RpYWdub3N0aWNzXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciwgb2JzZXJ2ZVJlc3VsdCB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBMaXRlcmFsIGtleSBtYXRjaGluZyBhbHJlYWR5IGNvdmVycyBhbGlhc2VzIHN1Y2ggYXMgVXAgYW5kIEVzYy5cbmNvbnN0IEtFWV9NQVA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIEVzY2FwZTogXCJlc2NcIiwgRXNjOiBcImVzY2FwZVwiLCBcIiBcIjogXCJzcGFjZVwiLCBTcGFjZWJhcjogXCJzcGFjZVwiLFxuICBBcnJvd1VwOiBcInVwXCIsIEFycm93RG93bjogXCJkb3duXCIsIEFycm93TGVmdDogXCJsZWZ0XCIsIEFycm93UmlnaHQ6IFwicmlnaHRcIixcbiAgRGVsZXRlOiBcImRlbFwiLCBEZWw6IFwiZGVsZXRlXCIsIEluc2VydDogXCJpbnNcIixcbiAgXCIuXCI6IFwiZG90XCIsIFwiLFwiOiBcImNvbW1hXCIsIFwiL1wiOiBcInNsYXNoXCIsIFwiXFxcXFwiOiBcImJhY2tzbGFzaFwiLFxuICBcIitcIjogXCJwbHVzXCIsIFwiLVwiOiBcIm1pbnVzXCIsIFwiPVwiOiBcImVxdWFsXCIsXG59O1xuXG5jb25zdCBzeXN0ZW0gPSBbXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdIGFzIGNvbnN0O1xuXG4vLyBQYXJzZSBtb2RpZmllcnMgb25jZSBwZXIgdGVtcGxhdGUgYXR0cmlidXRlLiBPbmx5IHRoZSByZXR1cm5lZCBsaXN0ZW5lclxuLy8gaW5zdGFsbGVyIHJlY2VpdmVzIGEgY29uY3JldGUgbm9kZSwgaXRzIHNjb3BlIGFuZCByZW5kZXJpbmcgY29udGV4dC5cbmV4cG9ydCBmdW5jdGlvbiBldmVudEJpbmRpbmcoYXR0cjogQXR0cmlidXRlKSB7XG4gIGNvbnN0IFtuYW1lLCAuLi5mbGFnc10gPSBhdHRyLm5hbWUuc2xpY2UoNCkuc3BsaXQoXCIuXCIpO1xuICAvLyBDb25zdW1lIGtub3duIGZsYWdzLCBsZWF2aW5nIGp1c3QgdGhlIGFjY2VwdGVkIGtleSBuYW1lcy5cbiAgY29uc3Qga2V5cyA9IG5ldyBTZXQoZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKSk7XG4gIGNvbnN0IGNhcHR1cmUgPSBrZXlzLmRlbGV0ZShcImNhcHR1cmVcIik7XG4gIGNvbnN0IG9uY2UgPSBrZXlzLmRlbGV0ZShcIm9uY2VcIik7XG4gIGNvbnN0IHByZXZlbnQgPSBrZXlzLmRlbGV0ZShcInByZXZlbnRcIik7XG4gIGNvbnN0IHN0b3AgPSBrZXlzLmRlbGV0ZShcInN0b3BcIik7XG4gIGNvbnN0IHBhc3NpdmUgPSBrZXlzLmRlbGV0ZShcInBhc3NpdmVcIik7XG4gIGNvbnN0IHJlcXVpcmVkID0gc3lzdGVtLmZpbHRlcihtID0+IGtleXMuZGVsZXRlKG0pKS5tYXAobSA9PiBgJHttfUtleWAgYXMgY29uc3QpO1xuXG4gIHJldHVybiAoZWxlbWVudDogTm9kZSwgaW50ZXJwcmV0ZXI6IFRlbXBsYXRlSW50ZXJwcmV0ZXIsIHJlbmRlcmVyOiBUcmFuc3BpbGVyKSA9PiB7XG4gICAgY29uc3Qgb3duZXIgPSBpbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IG93bmVyLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBjb25zdCByZW1vdmUgPSAoKSA9PiBOb2RlLnByb3RvdHlwZS5yZW1vdmVFdmVudExpc3RlbmVyLmNhbGwoZWxlbWVudCwgbmFtZSwgbGlzdGVuZXIsIGNhcHR1cmUpO1xuXG4gICAgZnVuY3Rpb24gbGlzdGVuZXIoZXZlbnQ6IEV2ZW50ICYgUGFydGlhbDxLZXlib2FyZEV2ZW50Pikge1xuICAgICAgaWYgKGtleXMuc2l6ZSAmJiAha2V5cy5oYXMoZXZlbnQua2V5Py50b0xvd2VyQ2FzZSgpKSAmJiAha2V5cy5oYXMoS0VZX01BUFtldmVudC5rZXldKSkgcmV0dXJuO1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgcmVxdWlyZWQpIGlmICghZXZlbnRba2V5XSkgcmV0dXJuO1xuXG4gICAgICAvLyBOYXRpdmUgb25jZSB3b3VsZCBjb25zdW1lIHRoZSBsaXN0ZW5lciBvbiB0aGUgZmlyc3QgdW5tYXRjaGVkIGtleS5cbiAgICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgICAgaWYgKG9uY2UpIHJlbW92ZSgpO1xuICAgICAgaWYgKHByZXZlbnQpIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAoc3RvcCkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBsaXN0ZW5lclNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUob3duZXIpO1xuICAgICAgbGlzdGVuZXJTY29wZS52YWx1ZXMuJGV2ZW50ID0gZXZlbnQ7XG4gICAgICBjb25zdCByZXBvcnQgPSByZXBvcnRFdmVudC5iaW5kKG51bGwsIHJlbmRlcmVyLCBpbnN0YW5jZSwgYXR0cik7XG4gICAgICB0cnkge1xuICAgICAgICBpbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUsIHVuZGVmaW5lZCwgcmVzdWx0ID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBpbnN0YW5jZSwgcmVwb3J0KSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICByZXBvcnQoZXJyb3IpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCBsaXN0ZW5lciwge1xuICAgICAgY2FwdHVyZTogY2FwdHVyZSxcbiAgICAgIHBhc3NpdmU6IHBhc3NpdmUsXG4gICAgICBzaWduYWw6IGluc3RhbmNlPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwsXG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgcmVtb3ZlKTtcbiAgfTtcbn1cblxuLy8gQmluZCBvbmx5IHRoZSBkaWFnbm9zdGljIGNvbnRleHQuIEFuIGlubGluZWQgY2xvc3VyZSBjYW4ga2VlcCB0aGVcbi8vIGxpc3RlbmVyIChpbmNsdWRpbmcgYSByZW1vdmVkIHJvdyBhbmQgaXRzIERPTSBub2RlKSB1bnRpbCBzZXR0bGVtZW50LlxuZnVuY3Rpb24gcmVwb3J0RXZlbnQocmVuZGVyZXI6IFRyYW5zcGlsZXIsIGluc3RhbmNlOiBDb21wb25lbnQsIGF0dHI6IEF0dHJpYnV0ZSwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoYmluZGluZ0Vycm9yKGVycm9yLCBpbnN0YW5jZSwgYXR0ciwgcmVuZGVyZXIubW9kZSksIFwiZXZlbnRcIiwgaW5zdGFuY2UpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgZXZlbnRCaW5kaW5nIH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgRWxlbWVudCwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5jb25zdCBzdHJ1Y3R1cmFsID0gW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIl07XG5jb25zdCByZXNlcnZlZCA9IFtcIkBsZXRcIiwgXCJAa2V5XCIsIFwiQHJlZlwiLCBcIkBiaW5kXCIsIFwiQHNsb3RcIl07XG5cbmNsYXNzIEJpbmRpbmdzIHtcbiAgc3RydWN0dXJlczogQXR0cmlidXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IEF0dHJpYnV0ZVtdO1xuICBwcml2YXRlIG5hbWVzOiBzdHJpbmdbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHRhZzogc3RyaW5nLCBhdHRyaWJ1dGVzOiBBdHRyaWJ1dGVbXSkge1xuICAgIHRoaXMuc291cmNlID0gYXR0cmlidXRlcy5zbGljZSgpO1xuICAgIHRoaXMubmFtZXMgPSBhdHRyaWJ1dGVzLm1hcChhdHRyID0+IHtcbiAgICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgICBpZiAoIW5hbWUuc3RhcnRzV2l0aChcIkBcIikpIHRoaXMucGxhaW4ucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkBvbjpcIikpIHRoaXMuZXZlbnRzLnB1c2goZXZlbnRCaW5kaW5nKGF0dHIpKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkA6XCIpKSB0aGlzLmFyZ3MucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKHN0cnVjdHVyYWwuaW5jbHVkZXMobmFtZSkpIHRoaXMuc3RydWN0dXJlcy5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAocmVzZXJ2ZWQuaW5jbHVkZXMobmFtZSkgfHwgKHRhZyA9PT0gXCJzbG90XCIgJiYgbmFtZSA9PT0gXCJAbmFtZVwiKSkge1xuICAgICAgICB0aGlzLmRpcmVjdGl2ZXNbbmFtZV0gPz89IGF0dHI7XG4gICAgICB9IGVsc2UgdGhpcy5zaG9ydGhhbmQucHVzaChhdHRyKTtcbiAgICAgIHJldHVybiBuYW1lO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gVGVtcGxhdGVQYXJzZXIgZXhwb3NlcyBtdXRhYmxlIG5vZGVzLiBWYWx1ZXMgY2FuIGNoYW5nZSBpbiBwbGFjZSwgYnV0XG4gIC8vIGNoYW5naW5nIGEgZGlyZWN0aXZlIG5hbWUgb3IgcmVwbGFjaW5nIGFuIGF0dHJpYnV0ZSBuZWVkcyBhIG5ldyBwbGFuLlxuICBtYXRjaGVzKG5vZGU6IEVsZW1lbnQpIHtcbiAgICBpZiAobm9kZS5uYW1lICE9PSB0aGlzLnRhZyB8fCB0aGlzLnNvdXJjZS5sZW5ndGggIT09IG5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc291cmNlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zb3VyY2VbaV0gIT09IG5vZGUuYXR0cmlidXRlc1tpXSB8fCB0aGlzLm5hbWVzW2ldICE9PSB0aGlzLnNvdXJjZVtpXS5uYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcGxhaW46IEF0dHJpYnV0ZVtdID0gW107XG4gIHNob3J0aGFuZDogQXR0cmlidXRlW10gPSBbXTtcbiAgZXZlbnRzOiBSZXR1cm5UeXBlPHR5cGVvZiBldmVudEJpbmRpbmc+W10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5cbi8vIFRlbXBsYXRlIG5vZGVzIGFyZSBzaGFyZWQgYWNyb3NzIHJvd3MgYW5kIGluc3RhbmNlcy4gT25seSBjbGFzc2lmeSBzeW50YXhcbi8vIGhlcmUuIFNjb3BlcywgZXhwcmVzc2lvbiByZXN1bHRzIGFuZCBkaXNwb3NlcnMgYmVsb25nIHRvIGluZGl2aWR1YWwgbW91bnRzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzKG5vZGU6IEVsZW1lbnQsIHJlbmRlcmVyPzogVHJhbnNwaWxlcikge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKCFyZXN1bHQ/Lm1hdGNoZXMobm9kZSkpIHtcbiAgICByZXN1bHQgPSBuZXcgQmluZGluZ3Mobm9kZS5uYW1lLCBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pO1xuICAgIGNhY2hlLnNldChub2RlLCByZXN1bHQpO1xuICB9XG4gIGlmIChyZXN1bHQuc3RydWN0dXJlcy5sZW5ndGggPiAxICYmIHJlbmRlcmVyPy5tb2RlID09PSBcImRldmVsb3BtZW50XCIpIHtcbiAgICByZW5kZXJlci5lcnJvcihLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUywge30sIG5vZGUubmFtZSk7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhcHR1cmVTbG90cyhjaGlsZHJlbjogS05vZGVbXSkge1xuICBjb25zdCBzbG90czogUmVjb3JkPHN0cmluZywgS05vZGVbXT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBzbG90cy5kZWZhdWx0ID0gW107XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBjb25zdCBhdHRyID0gY2hpbGQudHlwZSA9PT0gXCJlbGVtZW50XCIgJiYgYmluZGluZ3MoY2hpbGQgYXMgRWxlbWVudCkuZGlyZWN0aXZlc1tcIkBzbG90XCJdO1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyID8gYXR0ci52YWx1ZSA6IFwiZGVmYXVsdFwiO1xuICAgIChzbG90c1tuYW1lXSA/Pz0gW10pLnB1c2goY2hpbGQpO1xuICB9XG4gIHJldHVybiBzbG90cztcbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgY2xhaW0sIGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yLCBlbGVtZW50RXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIG1vdW50cywgZGVzdHJveUNoaWxkcmVuLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBmaXJzdENoaWxkLCBkZXRhY2gsIHRyYWNrRWZmZWN0LCByZWZyZXNoQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIExvY2FsU2NvcGUsIGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wsIHZhbHVlQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgeyBlZmZlY3QsIHJldGFpbkRlcGVuZGVuY2llcywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBwYXJzZUNvbXBvbmVudCwgbW91bnRMYXp5IH0gZnJvbSBcIi4vbGF6eVwiO1xuaW1wb3J0IHsgcmVjb25jaWxlLCB0eXBlIFJldXNlT3duZXIsIHR5cGUgUm93IH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB7IGFwcGVuZCwgQm91bmRhcnksIHR5cGUgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGJpbmRpbmdzLCBjYXB0dXJlU2xvdHMgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGluTW91bnQsIHN5bmNNb3VudCwgdXBkYXRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciwgdHlwZSBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIGluc3RhbmNlU2NvcGUoZW50aXR5OiBvYmplY3QsIHBhcmVudD86IFNjb3BlKSB7XG4gIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgZW50aXR5KTtcbiAgc2NvcGUuY2FsbGVyID0gcGFyZW50O1xuICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgcmV0dXJuIHNjb3BlO1xufVxuXG5mdW5jdGlvbiBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBib3VuZGFyeS5vd25lcjtcbiAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQgfHwgYm91bmRhcnkub3V0ZXI/LmJsb2NrZXIpIHJldHVybjtcbiAgICB0YXNrKCk7XG4gICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gIH0sIGJvdW5kYXJ5KTtcbn1cblxuZnVuY3Rpb24gZGlzcG9zZWQocGFyZW50PzogQm91bmROb2RlIHwgQm91bmRhcnksIG1vdW50Pzogb2JqZWN0KSB7XG4gIHJldHVybiAocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQgJiYgYmluZGluZ3NGb3IocGFyZW50KS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgfHxcbiAgICAobW91bnQgIT09IHVuZGVmaW5lZCAmJiBtb3VudHMuZ2V0KHBhcmVudCkgIT09IG1vdW50KTtcbn1cblxuZnVuY3Rpb24gaW5zZXJ0KHBhcmVudDogUmVuZGVyUGFyZW50LCBjaGlsZDogQm91bmROb2RlLCB0b2tlbj86IG9iamVjdCkge1xuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiByZXBsYWNlIGl0cyBvd24gbW91bnQgYmVmb3JlIHRoZVxuICAvLyBuZXcgY2hpbGQgaGFzIGJlZW4gaW5zZXJ0ZWQgYW5kIGJlY29tZSB2aXNpYmxlIHRvIG5vcm1hbCB0ZWFyZG93bi5cbiAgaWYgKGRpc3Bvc2VkKHBhcmVudCwgdG9rZW4pKSB7XG4gICAgZGVzdHJveU5vZGUoY2hpbGQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBhcHBlbmQocGFyZW50LCBjaGlsZCk7XG4gIHJldHVybiBiaW5kaW5nc0ZvcihjaGlsZCkuJGthc3BlckVmZmVjdHMgIT09IG51bGw7XG59XG5cbnR5cGUgSWZFbHNlTm9kZSA9IFtLTm9kZS5FbGVtZW50PFJlbmRlclBhcmVudD4sIEtOb2RlLkF0dHJpYnV0ZSwgS05vZGUuQXR0cmlidXRlP107XG50eXBlIEJyYW5jaCA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgbWF0Y2g6IElmRWxzZU5vZGUgfTtcblxuZXhwb3J0IGNsYXNzIFRyYW5zcGlsZXIgaW1wbGVtZW50cyBLTm9kZS5LTm9kZVZpc2l0b3I8dm9pZCwgUmVuZGVyUGFyZW50PiB7XG4gIHByaXZhdGUgYnJhbmNoPzogUmV1c2VPd25lcjtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIHB1YmxpYyBtb2RlOiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIiA9IFwiZGV2ZWxvcG1lbnRcIjtcblxuICByZWFkb25seSBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG5cbiAgY29uc3RydWN0b3Iob3B0aW9ucz86IHsgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5OyBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm4gfSkge1xuICAgIHRoaXMub25FcnJvciA9IG9wdGlvbnM/Lm9uRXJyb3I7XG4gICAgdGhpcy5yZWdpc3RyeSA9IHsgcm91dGVyOiB7IGNvbXBvbmVudDogUm91dGVyIH0sIC4uLm9wdGlvbnM/LnJlZ2lzdHJ5IH07XG4gIH1cblxuICAvLyBBbGwgbW91bnQgcGF0aHMsIGluY2x1ZGluZyBkZXYgaG90IHJlcGxhY2VtZW50LCBlbnRlciBoZXJlLiBUaGUgbGV4aWNhbFxuICAvLyBwYXJlbnQgY2FuIGRpZmZlciBmcm9tIHRoZSBhY3RpdmUgc2NvcGUgd2hlbiBhIGxhenkgaW1wb3J0IHJlc29sdmVzLlxuICBwcml2YXRlIHJlbmRlckNvbXBvbmVudEluc3RhbmNlKFxuICAgIGluc3RhbmNlOiBDb21wb25lbnQgJiB7ICRzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0sXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZWxlbWVudDogSFRNTEVsZW1lbnQsXG4gICAgcGFyZW50PzogU2NvcGUsXG4gICAgc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICBicmFuY2ggPSB0aGlzLmJyYW5jaFxuICApOiB2b2lkIHtcbiAgICBsZXQgcmVuZGVyaW5nID0gZmFsc2UsIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAvLyBBIHBhZ2UgbWF5IG1vdW50IGR1cmluZyBhIGtleWVkIHJvdydzIHJlbmRlci4gT25seSBsZXhpY2FsIGNoaWxkcmVuXG4gICAgLy8gaW5oZXJpdCB0aGF0IHJvdydzIGJsb2NrZXJzIGFuZCBpdHMgc3luY2hyb25vdXMgbW91bnQuXG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgcGFyZW50ICYmIGJyYW5jaCwgKCkgPT4ge1xuICAgICAgY29uc3Qgc2lnbmFsID0gaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgICAgaWYgKHJlbmRlcmluZykge1xuICAgICAgICBwZW5kaW5nID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgcmVuZGVyaW5nID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAobGV0IHBhc3MgPSAwOyAhc2lnbmFsPy5hYm9ydGVkOyBwYXNzKyspIHtcbiAgICAgICAgICBpZiAocGFzcyA9PT0gMTAwKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgICAgIGlmICgoIWluaXRpYWwgfHwgcGFzcykgJiYgIWNsZWFyKHRoaXMsIGVsZW1lbnQsIHNpZ25hbCkpIHJldHVybjtcbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGluc3RhbmNlLCBwYXJlbnQpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIC8vIEEgbGF6eSBvciBtYW51YWwgcmVuZGVyIGNhbiBjaGFuZ2UgdGhlIHRleHQgb2YgYW4gb3B0aW9uLlxuICAgICAgICAgIGlmICghbW91bnQpIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiB1cGRhdGluZyAhPT0gaW5zdGFuY2UpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nKSByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVySW5zdGFuY2UgPT09IGluc3RhbmNlKSB7XG4gICAgICAgICAgLy8gVGhlIGNhbGxlciBvd25zIHRoZSBob3N0LiBIb3QgcmVwbGFjZW1lbnQgY2FuIHJldXNlIGl0IGFmdGVyXG4gICAgICAgICAgLy8gYSBmYWlsZWQgZWRpdDsgbWFudWFsIHJlbmRlcigpIGNhbiByZXRyeSB3aXRoIHRoZSBzYW1lIGluc3RhbmNlLlxuICAgICAgICAgIGNsZWFyKHRoaXMsIGVsZW1lbnQsIHVuZGVmaW5lZCwgaW5pdGlhbCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICByZW5kZXJpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KSk7XG4gICAgaW5zdGFuY2UuJHJlbmRlciA9ICgpID0+IHJlbmRlcihmYWxzZSk7XG4gICAgcmVuZGVyKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVOb2Rlcyh0YWc6IHN0cmluZyk6IEtOb2RlLktOb2RlW10ge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVt0YWddO1xuICAgIHJldHVybiBlbnRyeS5ub2RlcyA/Pz0gcGFyc2VDb21wb25lbnQoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzKTtcbiAgfVxuXG4gIC8vIEEgbmVhcmVyIGFjY2Vzc29yIG9yIGZpZWxkIG1hc2tzIGFuIGluaGVyaXRlZCBtZXRob2Qgd2l0aG91dCByZWFkaW5nIGl0LlxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQoW1wiY29uc3RydWN0b3JcIl0pO1xuICAgIGZvciAobGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7IHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlOyBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihwcm90bykpIHtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHByb3RvKSkge1xuICAgICAgICBpZiAoc2Vlbi5oYXMoa2V5KSB8fCBkZXNjcmlwdG9yKGVudGl0eSwga2V5KSkgY29udGludWU7XG4gICAgICAgIHNlZW4uYWRkKGtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gIWRlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCAmJiBlbnRpdHlba2V5XTtcbiAgICAgICAgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gXCJmdW5jdGlvblwiKSBlbnRpdHlba2V5XSA9IHZhbHVlLmJpbmQoZW50aXR5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBDYXB0dXJlIHNjb3BlIGFuZCBicmFuY2ggZm9yIHF1ZXVlZCBlZmZlY3RzIGFuZCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzLlxuICAvLyBQYXNzaW5nIGEgdGVtcGxhdGUgbm9kZSBpbnN0YWxscyBhbiBlZmZlY3Qgd2l0aCBzb3VyY2UgZGlhZ25vc3RpY3MuXG4gIHByaXZhdGUgYmluZGluZyhub2RlOiBLTm9kZS5LTm9kZSB8IHVuZGVmaW5lZCwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgbW91bnQgPSBzeW5jTW91bnQ7XG4gICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgY29uc3QgcmVmcmVzaCA9ICgpOiB2b2lkID0+IHtcbiAgICAgIC8vIEEgaG9vayBpbiBhbm90aGVyIG1vdW50IG1heSB3cml0ZSBvbmUgb2Ygb3VyIHNpZ25hbHMuIFByZXNlcnZlXG4gICAgICAvLyB0aGlzIGJpbmRpbmcncyBxdWV1ZWQgdXBkYXRlIG9yZGVyIGFuZCBpdHMgb3duIGVycm9yIGhhbmRsaW5nLlxuICAgICAgaWYgKHN5bmNNb3VudCAmJiBzeW5jTW91bnQgIT09IG1vdW50KSByZXR1cm4gaW5Nb3VudChyZWZyZXNoLCBudWxsKTtcbiAgICAgIGlmIChub2RlICYmIGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcikgcmV0dXJuIHJldGFpbkRlcGVuZGVuY2llcygpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCBmbik7XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgZXJyb3IgPSBub2RlID8gYmluZGluZ0Vycm9yKGNhdXNlLCBpbnN0YW5jZSwgbm9kZSwgdGhpcy5tb2RlKSA6IGNhdXNlO1xuICAgICAgICBpZiAobm9kZSAmJiBzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGNhdXNlKTtcbiAgICAgICAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSkpO1xuICAgICAgfVxuICAgIH07XG4gICAgcmV0dXJuIG5vZGUgPyBlZmZlY3QocmVmcmVzaCkgOiByZWZyZXNoO1xuICB9XG5cbiAgcHVibGljIHRyYW5zcGlsZShcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbnRpdHk6IGFueSxcbiAgICBjb250YWluZXI6IEVsZW1lbnRcbiAgKTogTm9kZSB7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGlmICghbW91bnQgfHwgIWNsZWFyKHRoaXMsIGNvbnRhaW5lcikpIHJldHVybiBjb250YWluZXI7XG4gICAgaWYgKGVudGl0eSAmJiB0eXBlb2YgZW50aXR5ID09PSBcIm9iamVjdFwiKSB0aGlzLmJpbmRNZXRob2RzKGVudGl0eSk7XG4gICAgY29uc3Qgc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGVudGl0eSk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIHVuZGVmaW5lZCwgKCkgPT4gaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBjb250YWluZXIsIG1vdW50KSwgbW91bnQpKTtcbiAgICAgIG9wdGlvbnNDaGFuZ2VkKGNvbnRhaW5lcik7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgY2xlYXIodGhpcywgY29udGFpbmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIC8vIEtlZXAgdGhlIHB1YmxpYyBET00gdmlzaXRvciBzaWduYXR1cmVzLiBJbnRlcm5hbCB2aXNpdHMgY2FuIGFsc29cbiAgLy8gdGFyZ2V0IHRoZSBjb21tZW50IHJhbmdlIG9mIGEgc3RydWN0dXJhbCBkaXJlY3RpdmUuXG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCBwYXJlbnQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgZHluYW1pYyA9IG5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKTtcbiAgICBjb25zdCB0ZXh0ID0gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoZHluYW1pYyA/IFwiXCIgOiBub2RlLnZhbHVlKTtcbiAgICBpZiAoIWluc2VydChwYXJlbnQsIHRleHQpIHx8ICFkeW5hbWljKSByZXR1cm47XG4gICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgY29uc3Qgc3RvcCA9IHRoaXMuYmluZGluZyhub2RlLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXdWYWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpO1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgIGlmICghZGlzcG9zZWQodGV4dCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyICYmIHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICB0ZXh0LmRhdGEgPSBuZXdWYWx1ZTtcbiAgICAgICAgICBvcHRpb25zQ2hhbmdlZCh0ZXh0LnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgfVxuICAgICAgfSwgdGV4dCk7XG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QodGV4dCwgc3RvcCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUudmFsdWUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZXhwcmVzc2lvbnNbMF1bMV0sICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcmVudCA9IG5ldyBTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgIGxldCBzY29wZSA9IHBhcmVudDtcbiAgICAgIGxldCBtYXRjaDogSWZFbHNlTm9kZSB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBzb3VyY2U6IEtOb2RlLkF0dHJpYnV0ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBkZWNsYXJhdGlvbnMgYXJlIGxvY2FsIHRvIHRoZWlyIG93biBjb25kaXRpb24gYW5kIGJvZHkuXG4gICAgICAgIG1hdGNoID0gZXhwcmVzc2lvbnMuZmluZCgoWywgYXR0ciwgbG9jYWxdKSA9PiB7XG4gICAgICAgICAgc2NvcGUgPSBsb2NhbCA/IG5ldyBMb2NhbFNjb3BlKHBhcmVudCkgOiBwYXJlbnQ7XG4gICAgICAgICAgaWYgKGxvY2FsKSB7XG4gICAgICAgICAgICBzb3VyY2UgPSBsb2NhbDtcbiAgICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShsb2NhbC52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzb3VyY2UgPSBhdHRyO1xuICAgICAgICAgIHJldHVybiBhdHRyLm5hbWUgPT09IFwiQGVsc2VcIiB8fCB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIC8vIEEgZmFpbGVkIGJyYW5jaCBtdXN0IG5vdCBsZWF2ZSBjb250cm9scyBib3VuZCB0byBhIHByZXZpb3VzIGl0ZW0uXG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgICAgdGhyb3cgYmluZGluZ0Vycm9yKGVycm9yLCBib3VuZGFyeS5vd25lciwgc291cmNlLCB0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgY29uc3QgZmlyc3QgPSBib3VuZGFyeS5zdGFydC5uZXh0U2libGluZztcbiAgICAgICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUubWF0Y2ggPT09IG1hdGNoICYmICFhY3RpdmUuZmFpbGVkKSB7XG4gICAgICAgICAgLy8gUmVmcmVzaCBjb25kaXRpb24gYXNzaWdubWVudHMgd2l0aG91dCBsb3NpbmcgdGhlIG1vdW50ZWQgcmVmZXJlbmNlLlxuICAgICAgICAgIHNjb3BlLnNldChcIiRyZWZcIiwgYWN0aXZlLnNjb3BlLnZhbHVlcy4kcmVmKTtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUucGFyZW50ID0gc2NvcGUucGFyZW50O1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5pbml0KHNjb3BlLnZhbHVlcyk7XG4gICAgICAgICAgcmVmcmVzaENoaWxkcmVuKGZpcnN0LCBib3VuZGFyeS5lbmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIGlmICghbWF0Y2ggfHwgYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgYnJhbmNoID0geyBtYXRjaDogbWF0Y2gsIHNjb3BlOiBzY29wZSwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiBtYXRjaFswXS5hY2NlcHQodGhpcywgYm91bmRhcnkpKTtcbiAgICAgICAgICBpZiAoc2NvcGUua2V5ZWQpIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb0VhY2goZWFjaDogS05vZGUuQXR0cmlidXRlLCBub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ6IFJlbmRlclBhcmVudCwga2V5QXR0cj86IEtOb2RlLkF0dHJpYnV0ZSkge1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGNvbnN0IG1vdW50ZWQgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgUm93PigpO1xuXG4gICAgY29uc3QgYnJhbmNoID0geyBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICBjb25zdCByZW5kZXIgPSAoc2NvcGU6IFNjb3BlLCB0YXJnZXQ6IEJvdW5kYXJ5LCBvd25lciA9IGJyYW5jaCkgPT5cbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIG93bmVyLCAoKSA9PiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0KSk7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZWFjaCwgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgW25hbWUsIGluZGV4S2V5LCBpdGVyYWJsZV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoZWFjaC52YWx1ZSwgb3JpZ2luYWxTY29wZSwgXCJlYWNoXCIpO1xuICAgICAgICAvLyBCb3RoIGl0ZXJhdG9ycyBhbmQga2V5cyBtYXkgcmVhZCBzaWduYWxzLiBSZXNvbHZlIHRoZW0gdW5kZXJcbiAgICAgICAgLy8gdGhlIGxvb3AgZWZmZWN0IGJlZm9yZSBzY2hlZHVsaW5nIGFueSBET00gY2hhbmdlcy5cbiAgICAgICAgY29uc3QgcGVuZGluZyA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgY29uc3QgaXRlbXM6IHVua25vd25bXSA9IFtdO1xuICAgICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgTG9jYWxTY29wZShvcmlnaW5hbFNjb3BlLCB1bmRlZmluZWQsICEha2V5QXR0cik7XG4gICAgICAgICAgc2NvcGUuc2V0KG5hbWUsIGl0ZW0pO1xuICAgICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICAgIH07XG4gICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gVXNlIHVuaXF1ZSBrZXlzLmApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgICAgfSBlbHNlIGl0ZW1zLnB1c2goaXRlbSk7XG4gICAgICAgIH1cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBpZiAocGVuZGluZykgcmV0dXJuIHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgcmVuZGVyKHJvd1Njb3BlKGl0ZW0pLCBib3VuZGFyeSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgbW91bnRlZD8uY2xlYXIoKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGU8UmVuZGVyUGFyZW50PltdLCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQsIG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpKTogdm9pZCB7XG4gICAgbGV0IGN1cnJlbnQgPSAwO1xuICAgIGNvbnN0IGluaXRpYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG5cbiAgICBjb25zdCBvd25lciA9IGluaXRpYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCAmJiAhb3duZXI/LmFib3J0ZWQpIHtcbiAgICAgIGlmIChkaXNwb3NlZChwYXJlbnQsIG1vdW50KSkgYnJlYWs7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbY3VycmVudCsrXTtcbiAgICAgIGlmIChub2RlLnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBLTm9kZS5FbGVtZW50O1xuXG4gICAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3MoZWwsIHRoaXMpO1xuICAgICAgICBjb25zdCBhdHRyID0gYXR0cnMuc3RydWN0dXJlc1swXTtcbiAgICAgICAgaWYgKGF0dHI/Lm5hbWUuc3RhcnRzV2l0aChcIkBlbHNlXCIpKSB7XG4gICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCwgeyBuYW1lOiBhdHRyLm5hbWUuc2xpY2UoMSkgfSwgZWwubmFtZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBAbGV0IGFwcGxpZXMgdG8gdGhpcyBlbGVtZW50IGFuZCBsYXRlciBzaWJsaW5ncy5cbiAgICAgICAgY29uc3QgJGxldCA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuYmluZGluZyh1bmRlZmluZWQsICgpID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgb2xkID0gc2NvcGUudmFsdWVzO1xuICAgICAgICAgICAgICBzY29wZS5pbml0KCk7XG4gICAgICAgICAgICAgIHRyeSB7IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTsgfVxuICAgICAgICAgICAgICBmaW5hbGx5IHtcbiAgICAgICAgICAgICAgICAvLyBBIGZhaWxlZCBpbml0aWFsaXplciBtdXN0IG5vdCBleHBvc2UgYSBzYW1lLW5hbWVkIHBhcmVudFxuICAgICAgICAgICAgICAgIC8vIGJpbmRpbmcgdG8gYW4gaW5wdXQuIFByZXNlcnZlIHRoZSBlbGVtZW50J3Mgb3duIHJlZmVyZW5jZS5cbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhvbGQpKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoIShrZXkgaW4gc2NvcGUudmFsdWVzKSkgc2NvcGUuc2V0KGtleSwga2V5ID09PSBcIiRyZWZcIiA/IG9sZFtrZXldIDogdW5kZWZpbmVkKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBtYXJrZXIsIG1vdW50KSkgYnJlYWs7XG4gICAgICAgICAgICB1bnRyYWNrZWQoKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpKTtcbiAgICAgICAgICB9IGVsc2UgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGF0dHI/Lm5hbWUgPT09IFwiQGVhY2hcIikge1xuICAgICAgICAgIHRoaXMuZG9FYWNoKGF0dHIsIGVsLCBwYXJlbnQsIGF0dHJzLmRpcmVjdGl2ZXNbXCJAa2V5XCJdKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgIGNvbnN0IGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10gPSBbW2VsLCBhdHRyXV07XG4gICAgICAgICAgd2hpbGUgKG5vZGVzW2N1cnJlbnRdPy50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdIGFzIEtOb2RlLkVsZW1lbnQ7XG4gICAgICAgICAgICBjb25zdCBwbGFuID0gYmluZGluZ3MobmV4dCwgdGhpcyk7XG4gICAgICAgICAgICBjb25zdCBicmFuY2ggPSBwbGFuLnN0cnVjdHVyZXNbMF07XG4gICAgICAgICAgICBpZiAoIWJyYW5jaD8ubmFtZS5zdGFydHNXaXRoKFwiQGVsc2VcIikpIGJyZWFrO1xuICAgICAgICAgICAgZXhwcmVzc2lvbnMucHVzaChbbmV4dCwgYnJhbmNoLCBwbGFuLmRpcmVjdGl2ZXNbXCJAbGV0XCJdXSk7XG4gICAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgICBpZiAoYnJhbmNoLm5hbWUgPT09IFwiQGVsc2VcIikgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuZG9JZihleHByZXNzaW9ucywgcGFyZW50KTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5hY2NlcHQodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5pdGlhbFNjb3BlO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbnN0YW5jZShDbGFzczogQ29tcG9uZW50Q2xhc3MsIGhvc3Q6IE5vZGUsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSB7XG4gICAgLy8gRmllbGQgaW5pdGlhbGl6ZXJzIGNhbiBzdWJzY3JpYmUgYmVmb3JlIHRoZSBjb25zdHJ1Y3RvciByZXR1cm5zLlxuICAgIGNvbnN0IG93bmVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHVudHJhY2tlZCgoKSA9PiBuZXcgQ2xhc3Moe1xuICAgICAgICBhcmdzOiBhcmdzLCByZWY6IGhvc3QsIHRyYW5zcGlsZXI6IHRoaXMsICRhYm9ydENvbnRyb2xsZXI6IG93bmVyLFxuICAgICAgfSkpO1xuICAgICAgdGhpcy5iaW5kTWV0aG9kcyhpbnN0YW5jZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGhvc3QpO1xuICAgICAgYmluZGluZ3MuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYWJvcnRPd25lcihvd25lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVsZW1lbnQobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogTm9kZSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGVsZW1lbnQ6IEhUTUxFbGVtZW50O1xuICAgIGNvbnN0IG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpO1xuICAgIGNvbnN0IHJlc3RvcmVTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3Mobm9kZSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInNsb3RcIikge1xuICAgICAgICAvLyBQcm9qZWN0IGluIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlLiBUaGUgc2FtZSBmaW5hbGx5IGJsb2NrXG4gICAgICAgIC8vIHJlc3RvcmVzIG91ciBzY29wZSBmb3Igc2xvdHMsIGVsZW1lbnRzIGFuZCBjb21wb25lbnRzLlxuICAgICAgICBjb25zdCBuYW1lID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBuYW1lXCJdPy52YWx1ZSA/PyBcImRlZmF1bHRcIjtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHJlc3RvcmVTY29wZS5nZXQoXCIkc2xvdHNcIik/LltuYW1lXTtcbiAgICAgICAgaWYgKHNsb3QpIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlLmNhbGxlciA/PyByZXN0b3JlU2NvcGU7XG4gICAgICAgICAgdGhpcy5jcmVhdGVTaWJsaW5ncyhzbG90LCBwYXJlbnQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidm9pZFwiKSB7XG4gICAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIHBhcmVudCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgZWxlbWVudCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQobm9kZS5uYW1lKTtcbiAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgc2VsZWN0aW9uLmhhcyhwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQpKSB7XG4gICAgICAgIHNlbGVjdGlvbi5hZGQoZWxlbWVudCk7XG4gICAgICB9XG4gICAgICByZXN0b3JlU2NvcGUuc2V0KFwiJHJlZlwiLCBlbGVtZW50KTtcblxuICAgICAgLy8gQ29tcGFyZSBhZ2FpbnN0IGFuIGVtcHR5IHJlZ2lzdHJ5IHdpdGhvdXQgcmVhZGluZyBhIGxhenkgY29tcG9uZW50IGdldHRlci5cbiAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgIGlmIChjYW5kaWRhdGUgJiYgY2FuZGlkYXRlICE9PSAoe30gYXMgQ29tcG9uZW50UmVnaXN0cnkpW25vZGUubmFtZV0pIHtcbiAgICAgICAgY29uc3QgYXJnc0F0dHIgPSBhdHRycy5hcmdzO1xuICAgICAgICBjb25zdCBhcmdzID0gdW50cmFja2VkKCgpID0+IHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICBjb25zdCBzbG90cyA9IGNhcHR1cmVTbG90cyhub2RlLmNoaWxkcmVuKTtcblxuICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChhcmdzQXR0ci5sZW5ndGggJiYgcmVzdG9yZVNjb3BlLmtleWVkKSB7XG4gICAgICAgICAga2V5ZWRBcmdzLnNldChhcmdzLCBmYWxzZSk7XG4gICAgICAgICAgYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkgeyBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpOyB9XG4gICAgICAgICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgLy8gS2VlcCB0aGUgaG9zdCBpbiB0aGUgbGlzdCB1bnRpbCByZXRyeSwgYnV0IHJldGlyZSBjb250cm9sc1xuICAgICAgICAgICAgICAvLyBhbmQgaGFuZGxlcnMgYmVmb3JlIHRoZXkgY2FuIHdyaXRlIHRvIHRoZSBwcmV2aW91cyByZWNvcmQuXG4gICAgICAgICAgICAgIGlmICh0aGlzLmJyYW5jaCkgdGhpcy5icmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgICAgICAgICAgIHJlcGxhY2VDaGlsZHJlbihlbGVtZW50KTtcbiAgICAgICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgaWYgKGVudHJ5Py5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgICAgICAgbW91bnRMYXp5KHRoaXMsIGVsZW1lbnQsIGVudHJ5LCByZXN0b3JlU2NvcGUsIGJyYW5jaCwgKGNscywgZmFsbGJhY2ssIGF0dGFjaGVkKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBub2RlcyA9IGZhbGxiYWNrID8gcGFyc2VDb21wb25lbnQoY2xzKSA6IGVudHJ5Lm5vZGVzO1xuICAgICAgICAgICAgY29uc3Qgb3duZXIgPSBmYWxsYmFjayAmJiBicmFuY2ggPyB7IGJvdW5kYXJ5OiBicmFuY2guYm91bmRhcnkgfSA6IGJyYW5jaDtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIGZhbGxiYWNrID8ge30gOiBhcmdzKTtcbiAgICAgICAgICAgIGlmIChhdHRhY2hlZCgpKSB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cywgb3duZXIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGxpc3RlbiBvZiBhdHRycy5ldmVudHMpIGxpc3RlbihlbGVtZW50LCB0aGlzLmludGVycHJldGVyLCB0aGlzKTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXN0b3JlU2NvcGUuc2V0KHByb3BOYW1lLCBlbGVtZW50KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBlbGVtZW50KTtcbiAgICAgIGNvbnN0IGJpbmRpbmcgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGJpbmRcIl07XG4gICAgICBpZiAoYmluZGluZykge1xuICAgICAgICBiaW5kQ29udHJvbChlbGVtZW50LCAoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYmluZGluZy52YWx1ZSwgdW5kZWZpbmVkLCBcInJlZmVyZW5jZVwiKSwgZm4gPT4gdGhpcy5iaW5kaW5nKGJpbmRpbmcsIGZuKSk7XG4gICAgICB9IGVsc2Ugc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgICByZXR1cm4gZWxlbWVudDtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICAvLyBBdHRyaWJ1dGUgYmluZGluZ3MgbWF5IGFscmVhZHkgZXhpc3QgYmVmb3JlIHRoZSBlbGVtZW50IGlzIGluc2VydGVkLlxuICAgICAgaWYgKGVsZW1lbnQpIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICB0aHJvdyBlbGVtZW50RXJyb3IoZSwgbm9kZS5uYW1lKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnczogS05vZGUuQXR0cmlidXRlW10pOiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHtcbiAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIGFueT4gPSB7fTtcbiAgICBmb3IgKGNvbnN0IGFyZyBvZiBhcmdzKSB7XG4gICAgICBjb25zdCBrZXkgPSBhcmcubmFtZS5zcGxpdChcIjpcIilbMV07XG4gICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgL15vbi9pLnRlc3Qoa2V5KSAmJlxuICAgICAgICAgIC9eXFxzKltcXHckLl0rXFxzKlxcKC4qXFwpXFxzKiQvLnRlc3QoYXJnLnZhbHVlKSAmJiAhYXJnLnZhbHVlLmluY2x1ZGVzKFwiPT5cIikpIHtcbiAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBAOiR7a2V5fT1cIiR7YXJnLnZhbHVlfVwiIHJ1bnMgZHVyaW5nIHJlbmRlci4gUGFzcyBhIGhhbmRsZXIuYCk7XG4gICAgICB9XG4gICAgICByZXN1bHRba2V5XSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhcmcudmFsdWUsIHVuZGVmaW5lZCwgXCJyZWZlcmVuY2VcIik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudFJvb3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSkge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5yZXNvbHZlTm9kZXModGFnKTtcbiAgICBjb25zdCBDbGFzcyA9IHRoaXMucmVnaXN0cnlbdGFnXS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3M7XG4gICAgcmV0dXJuIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgdGFnLCBDbGFzcywgYXJncywgbm9kZXMpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Q29tcG9uZW50KENsYXNzOiBDb21wb25lbnRDbGFzcywgY29udGFpbmVyOiBIVE1MRWxlbWVudCwgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge30sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSBwYXJzZUNvbXBvbmVudChDbGFzcyk7XG4gICAgdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCBcImRpdlwiLCBDbGFzcywgeyBwYXJhbXM6IHBhcmFtcyB9LCBub2RlcywgY3VycmVudCk7XG4gIH1cblxuICBwcml2YXRlIG1vdW50SG9zdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBDbGFzczogQ29tcG9uZW50Q2xhc3MsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+LCBub2RlczogS05vZGUuS05vZGVbXSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pIHtcbiAgICBjb25zdCBob3N0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCh0YWcpO1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICBpZiAoIW1vdW50KSByZXR1cm47XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gZmlyc3RDaGlsZChjb250YWluZXIpO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICBpZiAocHJldmlvdXMpIGRldGFjaChwcmV2aW91cywgY29udGFpbmVyKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyLCBob3N0KTtcbiAgICBpZiAoc3RhbGUoKSkgeyByZW1vdmVOb2RlKGhvc3QpOyByZXR1cm47IH1cbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICByZW1vdmVOb2RlKGhvc3QpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmZ1bmN0aW9uIGltcG9ydGVkKG06IFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPikge1xuICByZXR1cm4gT2JqZWN0LnZhbHVlcyhtKVswXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKGltcG9ydGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGNvbnN0IHNlbGVjdGVkID0gY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXTtcbiAgaWYgKCFzZWxlY3RlZCB8fCBzZWxlY3RlZCA9PT0gKHt9IGFzIENvbXBvbmVudFJlZ2lzdHJ5KVtlbnRyeVRhZ10pIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHRhZzogZW50cnlUYWcgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoY29uZmlnKTtcblxuICBpZiAoY29uZmlnLm1vZGUpIHtcbiAgICB0cmFuc3BpbGVyLm1vZGUgPSBjb25maWcubW9kZTtcbiAgfVxuXG4gIHJldHVybiB0cmFuc3BpbGVyLm1vdW50Um9vdChyb290LCBlbnRyeVRhZywgY29uZmlnLmFyZ3MpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgcmV0aXJpbmcgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSByZXRyeWluZz86IGJvb2xlYW47XG4gICAgcHJpdmF0ZSBpbnB1dHM/OiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+O1xuXG4gICAgY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICBpZiAoIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgLy8gQW4gaW5wdXQgbWFwIHdpdGggbm8gYXBwIG1lYW5zIHNldHVwIG9yIHRlYXJkb3duIGlzIGluIHByb2dyZXNzLlxuICAgICAgaWYgKHRoaXMuaW5wdXRzICYmICF0aGlzLmFwcD8uJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgaWYgKHJldGlyaW5nLmluY2x1ZGVzKHRoaXMpKSByZXR1cm4gcXVldWVNaWNyb3Rhc2soKCkgPT4gdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpKTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIGlmICghdGhpcy5hcHApIHRoaXMuaW5wdXRzID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH1cblxuICAgIGF0dHJpYnV0ZUNoYW5nZWRDYWxsYmFjayhuYW1lOiBzdHJpbmcsIF9vbGRWYWx1ZTogc3RyaW5nIHwgbnVsbCwgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGNvbnN0IGlucHV0ID0gdGhpcy5pbnB1dHM/LltuYW1lXTtcbiAgICAgIGlmIChpbnB1dCkgaW5wdXQudmFsdWUgPSB2YWx1ZTtcbiAgICB9XG5cbiAgICBkaXNjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgRE9NIG1vdmUgYWxzbyB0cmlnZ2VycyBkaXNjb25uZWN0IGFuZCByZWNvbm5lY3QuXG4gICAgICAvLyBJbnB1dHMgZXhpc3QgYmVmb3JlIGJvb3RzdHJhcCByZXR1cm5zLCBldmVuIGR1cmluZyBvbk1vdW50LlxuICAgICAgLy8gQSByZXRyeSB0aGF0IHJldGlyZXMgaXRzZWxmIGFnYWluIG11c3Qgbm90IGxvb3AgaW4gbWljcm90YXNrcy5cbiAgICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnB1dHM7XG4gICAgICBjb25zdCByZXRyeSA9ICF0aGlzLnJldHJ5aW5nO1xuICAgICAgcXVldWVNaWNyb3Rhc2soKCkgPT4ge1xuICAgICAgICBjb25zdCBhcHAgPSB0aGlzLmFwcDtcbiAgICAgICAgaWYgKCFhcHAgfHwgcHJldmlvdXMgIT09IHRoaXMuaW5wdXRzKSByZXR1cm47XG4gICAgICAgIGlmICghdGhpcy5pc0Nvbm5lY3RlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgYXR0cmlidXRlIHdyaXRlcnMgYmVmb3JlIHRlYXJkb3duLiBBIHN5bmNocm9ub3VzIG1vdmVcbiAgICAgICAgICAvLyBmcm9tIG9uRGVzdHJveSB3aWxsIGJlIGhhbmRsZWQgYnkgdGhlIHNhbWUgcmV0cnkgYmVsb3cuXG4gICAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBpZiAoIWNsZWFyKGFwcC50cmFuc3BpbGVyLCB0aGlzKSkgcmV0dXJuO1xuICAgICAgICAgIH0gZmluYWxseSB7IHRoaXMuaW5wdXRzID0gdW5kZWZpbmVkOyB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHJldHJ5ICYmIHRoaXMuaXNDb25uZWN0ZWQgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHtcbiAgICAgICAgICB0aGlzLnJldHJ5aW5nID0gdHJ1ZTtcbiAgICAgICAgICB0cnkgeyB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCk7IH0gZmluYWxseSB7IHRoaXMucmV0cnlpbmcgPSBmYWxzZTsgfVxuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iXSwibmFtZXMiOlsidGV4dCIsIlNldCIsIlRlbXBsYXRlIiwiU3RyaW5nIiwiTnVtYmVyIiwiUGlwZWxpbmUiLCJEZWJ1ZyIsIk5ldyIsIlR5cGVvZiIsIlZvaWQiLCJUb2tlblR5cGUuVHlwZW9mIiwiVG9rZW5UeXBlLk1pbnVzIiwiVG9rZW5UeXBlLkJhbmciLCJUb2tlblR5cGUuVGlsZGUiLCJUb2tlblR5cGUuRG9sbGFyIiwiVG9rZW5UeXBlLlBsdXNQbHVzIiwiVG9rZW5UeXBlLk1pbnVzTWludXMiLCJUb2tlblR5cGUuRW9mIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiVG9rZW5UeXBlLklkZW50aWZpZXIiLCJUb2tlblR5cGUuV2l0aCIsIlRva2VuVHlwZS5PZiIsIkV4cHIuRWFjaCIsIlRva2VuVHlwZS5TZW1pY29sb24iLCJUb2tlblR5cGUuRXF1YWwiLCJFeHByLkJpbmFyeSIsIkV4cHIuVmFyaWFibGUiLCJFeHByLkFzc2lnbiIsIkV4cHIuR2V0IiwiRXhwci5TZXQiLCJLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFIiwiVG9rZW5UeXBlLlBpcGVsaW5lIiwiRXhwci5QaXBlbGluZSIsIlRva2VuVHlwZS5RdWVzdGlvbiIsIlRva2VuVHlwZS5Db2xvbiIsIkV4cHIuVGVybmFyeSIsIlRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uIiwiRXhwci5OdWxsQ29hbGVzY2luZyIsIk5vZGUiLCJUb2tlblR5cGUuQW5kIiwiVG9rZW5UeXBlLk9yIiwiRXhwci5Mb2dpY2FsIiwiRXhwci5UeXBlb2YiLCJFeHByLlVuYXJ5IiwiRXhwci5Qb3N0Zml4IiwiVG9rZW5UeXBlLk5ldyIsIlRva2VuVHlwZS5RdWVzdGlvbkRvdCIsIlRva2VuVHlwZS5MZWZ0UGFyZW4iLCJUb2tlblR5cGUuUmlnaHRQYXJlbiIsIkV4cHIuTmV3IiwiRXhwci5DYWxsIiwiVG9rZW5UeXBlLkxlZnRCcmFja2V0IiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCIsIlRva2VuVHlwZS5Eb3QiLCJFeHByLktleSIsIlRva2VuVHlwZS5Db21tYSIsIlRva2VuVHlwZS5BcnJvdyIsIlRva2VuVHlwZS5Eb3REb3REb3QiLCJFeHByLlNwcmVhZCIsIlRva2VuVHlwZS5SaWdodEJyYWNlIiwiVG9rZW5UeXBlLkZhbHNlIiwiRXhwci5MaXRlcmFsIiwiVG9rZW5UeXBlLlRydWUiLCJUb2tlblR5cGUuTnVsbCIsIlRva2VuVHlwZS5VbmRlZmluZWQiLCJUb2tlblR5cGUuTnVtYmVyIiwiVG9rZW5UeXBlLlN0cmluZyIsIlRva2VuVHlwZS5UZW1wbGF0ZSIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiVG9rZW5UeXBlLkxlZnRCcmFjZSIsIkV4cHIuTGlzdCIsIlRva2VuVHlwZS5Wb2lkIiwiRXhwci5Wb2lkIiwiVG9rZW5UeXBlLkRlYnVnIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkciLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSIiwic2lnbmFsIiwiZXJyb3IiLCJwZW5kaW5nIiwiaGlzdG9yeSIsImZsdXNoIiwiS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCIsIndhdGNoIiwiaW1wb3J0ZWQiLCJQYXJzZXIiLCJLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OIiwibG9jYWxzIiwicHJlZml4IiwiS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUiLCJLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUiLCJUb2tlblR5cGUuTWludXNFcXVhbCIsIlRva2VuVHlwZS5TbGFzaCIsIlRva2VuVHlwZS5TbGFzaEVxdWFsIiwiVG9rZW5UeXBlLlN0YXIiLCJUb2tlblR5cGUuU3RhckVxdWFsIiwiVG9rZW5UeXBlLlBlcmNlbnQiLCJUb2tlblR5cGUuUGVyY2VudEVxdWFsIiwiVG9rZW5UeXBlLlBsdXMiLCJUb2tlblR5cGUuUGx1c0VxdWFsIiwiVG9rZW5UeXBlLlBpcGUiLCJUb2tlblR5cGUuQ2FyZXQiLCJUb2tlblR5cGUuR3JlYXRlciIsIlRva2VuVHlwZS5HcmVhdGVyRXF1YWwiLCJUb2tlblR5cGUuTGVzcyIsIlRva2VuVHlwZS5MZXNzRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkluc3RhbmNlb2YiLCJUb2tlblR5cGUuSW4iLCJUb2tlblR5cGUuTGVmdFNoaWZ0IiwiVG9rZW5UeXBlLlJpZ2h0U2hpZnQiLCJLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SIiwiS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SIiwiS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyIsIm9ic2VydmUiLCJFbGVtZW50IiwiYXR0cmlidXRlcyIsImNoaWxkcmVuIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIk5vZGUuRG9jdHlwZSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQiLCJOb2RlLkVsZW1lbnQiLCJLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FIiwiTm9kZS5BdHRyaWJ1dGUiLCJOb2RlLlRleHQiLCJmYWlsdXJlcyIsImRpc3Bvc2VkIiwicmF3RWZmZWN0IiwicmF3Q29tcHV0ZWQiLCJiaW5kaW5ncyIsImVmZmVjdHMiLCJlbGVtZW50IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJjaGVjayIsIktFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSIiwiZmFpbHVyZSIsInJlbW92ZSIsImNvbnRlbnQiLCJLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyIsInBhcmVudCIsIm1hdGNoIiwiS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwiLCJLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQiLCJLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQiXSwibWFwcGluZ3MiOiJBQUNPLE1BQU0seUJBQXlCO0FBQy9CLE1BQU0sNEJBQTRCO0FBQ2xDLE1BQU0sdUJBQXVCO0FBQzdCLE1BQU0sc0JBQXNCO0FBQzVCLE1BQU0sdUJBQXVCO0FBQzdCLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0seUJBQXlCO0FBQy9CLE1BQU0sb0JBQW9CO0FBQzFCLE1BQU0sMkJBQTJCO0FBQ2pDLE1BQU0sdUJBQXVCO0FBQzdCLE1BQU0sdUJBQXVCO0FBQzdCLE1BQU0sd0JBQXdCO0FBRTlCLE1BQU0saUNBQWlDO0FBQ3ZDLE1BQU0sbUJBQW1CO0FBQ3pCLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0sc0JBQXNCO0FBQzVCLE1BQU0seUJBQXlCO0FBQy9CLE1BQU0seUJBQXlCO0FBQy9CLE1BQU0sMEJBQTBCO0FBQ2hDLE1BQU0sd0JBQXdCO0FBQzlCLE1BQU0seUJBQXlCO0FBQy9CLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0sY0FBYztBQUNwQixNQUFNLG9CQUFvQjtBQUMxQixNQUFNLGdCQUFnQjtBQUN0QixNQUFNLHdCQUF3QjtBQzFCOUIsTUFBTSxhQUFhO0FBQUE7QUFBQSxFQUV4Qix3QkFBd0I7QUFBQSxFQUN4QiwyQkFBMkI7QUFBQTtBQUFBLEVBRTNCLHNCQUFzQjtBQUFBLEVBQ3RCLHFCQUFxQjtBQUFBLEVBQ3JCLHNCQUFzQjtBQUFBO0FBQUEsRUFFdEIsZ0JBQWdCO0FBQUEsRUFDaEIsd0JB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
