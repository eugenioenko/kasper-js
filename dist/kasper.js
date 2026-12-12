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
    if (this.peek().type === Eof) return [];
    const expressions = [this.expression()];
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
function isDigit(code) {
  return code >= 48 && code <= 57;
}
function isAlpha(code) {
  return code >= 97 && code <= 122 || code >= 65 && code <= 90 || code === 36 || code === 95;
}
function isAlphaNumeric(code) {
  return isAlpha(code) || isDigit(code);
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
      const code = source.charCodeAt(start);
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
      } else if (isAlpha(code)) {
        while (isAlphaNumeric(source.charCodeAt(current))) current++;
        text2 = source.slice(start, current);
        type = tables.words[text2.toLowerCase()] ?? Identifier;
        literal = text2;
      } else if (isDigit(code)) {
        number.lastIndex = start;
        number.test(source);
        current = number.lastIndex;
        text2 = source.slice(start, current);
        type = Number$1;
        literal = Number(text2);
      } else {
        let op = tables.operators[code];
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
const emptyDependencies = [];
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
function clearQueue(queue2) {
  if (queue2.length === 1) queue2.pop();
  else if (queue2.length) queue2.length = 0;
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
    clearQueue(effects);
    clearQueue(notifications);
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
  observer.deps = emptyDependencies;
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
    return receiver[this.memberKey(expr.key)];
  }
  memberKey(key) {
    return this.evaluate(key);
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
    this.placeholders = /* @__PURE__ */ new WeakMap();
  }
  evaluate(expr) {
    return this.read(expr.accept(this));
  }
  raw(expr) {
    return expr.accept(this);
  }
  // Dotted template properties have a fixed string key. Computed keys
  // still evaluate in scope, only after the optional receiver check.
  memberKey(key) {
    return key instanceof Key ? key.name.literal : this.evaluate(key);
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
  render(node) {
    const text2 = node.value;
    const cached = this.placeholders.get(node);
    if (cached?.text === text2) return String(this.evaluate(cached.expression));
    if (text2.length > 4 && text2.startsWith("{{") && interpolationEnd(text2, 2) === text2.length - 2) {
      const expressions = this.templateParse(text2.slice(2, -2));
      if (expressions.length === 1) {
        this.placeholders.set(node, { text: text2, expression: expressions[0] });
        return String(this.evaluate(expressions[0]));
      }
    }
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
function unexpectedEnd(cursor, closing) {
  return error(cursor, UNEXPECTED_EOF, { eofError: `Expected closing ${closing}` });
}
function advance(cursor, closing) {
  if (eof(cursor)) unexpectedEnd(cursor, closing);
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
function isSpace(c) {
  return c === " " || c === "\n" || c === "	" || c === "\r";
}
function whitespace(cursor) {
  while (isSpace(cursor.source[cursor.current])) advance(cursor);
}
function identifier(cursor, ...closing) {
  whitespace(cursor);
  const start = cursor.current;
  const source = cursor.source;
  let end = start;
  while (end < source.length) {
    const c = source[end];
    if (isSpace(c) || c === ">" || c === closing[0] || c === "/" && source[end + 1] === ">") break;
    end++;
  }
  cursor.current = end;
  cursor.col += end - start;
  if (end === source.length) unexpectedEnd(cursor, closing);
  const name = source.slice(start, end).trim();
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
const lastChild = /* @__PURE__ */ native("lastChild");
const previousSibling = /* @__PURE__ */ native("previousSibling");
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
      for (let child = lastChild(node); child; child = previousSibling(child)) stack.push(child);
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
function trackRowBinding(owner, stop) {
  if (owner?.first === void 0) return;
  if (owner.last) owner.last.nextInRow = stop;
  else owner.first = stop;
  owner.last = stop;
}
function useDOMRefresh(owner) {
  if (owner) owner.first = owner.last = void 0;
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
    const reused = !!row;
    if (row) {
      Object.assign(row.scope.values, scope.values);
      const content2 = row.content;
      if (row.first !== void 0) {
        for (let stop = row.first; stop; stop = stop.nextInRow) stop.run();
      } else if (content2 instanceof Boundary) refreshChildren(content2.start.nextSibling, content2.end);
      else refreshNode(content2);
    } else {
      const target = grouped ? new Boundary(boundary, "row") : boundary;
      try {
        row = { scope, content: target, boundary, first: grouped ? void 0 : null, last: void 0 };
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
      if (before !== content && !(reused && before && before !== boundary.end && nextSibling(before) === content)) {
        move(boundary.parent, content, before);
      }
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
    if (!node) return refresh;
    const stop = observe(refresh);
    trackRowBinding(branch, stop);
    return stop;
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
    if (disposed(parent)) return;
    const text2 = document.createTextNode(dynamic ? "" : node.value);
    append(parent, text2);
    if (!dynamic || text2.$kasperEffects === null) return;
    const boundary = this.branch?.boundary;
    const stop = this.binding(node, () => {
      const newValue = this.interpreter.render(node);
      const instance = this.interpreter.scope.get("$instance");
      if (updating && updating === instance && text2.data === newValue && !isPending(instance, text2)) return;
      queueUpdate(instance, () => {
        if (text2.$kasperEffects !== null && !boundary?.blocker && text2.data !== newValue) {
          text2.data = newValue;
          optionsChanged(text2.parentNode, instance);
        }
      }, text2);
    });
    if (text2.$kasperEffects === null) stop();
    else text2.$kasperEffects = [stop];
  }
  visitAttributeKNode(node, parent) {
    if (!parent) return;
    const element2 = parent;
    if (!node.value.includes("{{")) {
      element2.setAttribute(node.name, node.value);
      return;
    }
    trackEffect(element2, this.binding(node, () => {
      Element.prototype.setAttribute.call(element2, node.name, this.interpreter.render(node));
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
        if (attr || attrs.directives["@let"]) useDOMRefresh(this.branch);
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
      if (node.name === "slot" || attrs.directives["@bind"] || node.name.includes("-")) useDOMRefresh(this.branch);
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
        useDOMRefresh(this.branch);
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmNvbnN0IHByZWZpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0PFRva2VuSWQ+KFtcbiAgVG9rZW5UeXBlLlR5cGVvZixcbiAgVG9rZW5UeXBlLk1pbnVzLFxuICBUb2tlblR5cGUuQmFuZyxcbiAgVG9rZW5UeXBlLlRpbGRlLFxuICBUb2tlblR5cGUuRG9sbGFyLFxuICBUb2tlblR5cGUuUGx1c1BsdXMsXG4gIFRva2VuVHlwZS5NaW51c01pbnVzXG5dKTtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlID09PSBUb2tlblR5cGUuRW9mKSByZXR1cm4gW107XG4gICAgLy8gTW9zdCBiaW5kaW5ncyBob2xkIG9uZSBleHByZXNzaW9uLiBHcm93IHRoZSBhcnJheSBvbmx5IGZvciBhZGRpdGlvbmFsIHN0YXRlbWVudHMuXG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBbdGhpcy5leHByZXNzaW9uKCldO1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0eXBlOiBUb2tlbklkKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBpZiAocHJlZml4Lmhhcyh0aGlzLnBlZWsoKS50eXBlKSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzKSA/PyB0aGlzLm1hdGNoKFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbikge1xuICAgICAgZG8ge1xuICAgICAgICBjb25zdCBwYXJhbSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLklkZW50aWZpZXIpO1xuICAgICAgICBpZiAoIXBhcmFtKSB7XG4gICAgICAgICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHBhcmFtcy5wdXNoKHBhcmFtKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5SaWdodFBhcmVuKSAmJiB0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBwYXJhbXM7XG4gICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gY2xvc2UpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBjb25zdCBkZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjb2RlID49IDQ4ICYmIGNvZGUgPD0gNTc7XG59XG5cbi8vIEFTQ0lJIGxldHRlcnMsIGRvbGxhciBzaWduIGFuZCB1bmRlcnNjb3JlIGFyZSB2YWxpZCBpZGVudGlmaWVyIHN0YXJ0cy5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gKGNvZGUgPj0gOTcgJiYgY29kZSA8PSAxMjIpIHx8IChjb2RlID49IDY1ICYmIGNvZGUgPD0gOTApIHx8IGNvZGUgPT09IDM2IHx8IGNvZGUgPT09IDk1O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNvZGUpIHx8IGlzRGlnaXQoY29kZSk7XG59XG4iLCJpbXBvcnQgeyBpc0FscGhhLCBpc0FscGhhTnVtZXJpYywgaXNEaWdpdCB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjb21tZW50RW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gSW5kZXggY2hpbGRyZW4gYnkgY2hhcmFjdGVyIGNvZGUuIEEgbGVhZiBoYXMgbGVuZ3RoIHplcm8uXG5pbnRlcmZhY2UgT3BlcmF0b3IgZXh0ZW5kcyBBcnJheTxPcGVyYXRvcj4ge1xuICB0eXBlPzogVG9rZW5JZDtcbn1cblxuLy8gRWFjaCBwcmVmaXggb2YgYSBtdWx0aS1jaGFyYWN0ZXIgb3BlcmF0b3IgaXMgaXRzZWxmIGEgdmFsaWQgdG9rZW4uXG4vLyBCdWlsZCBhIHByZWZpeCB0cmVlIG9uY2UgdG8gbWF0Y2ggdGhlIGxvbmdlc3Qgc3BlbGxpbmcgd2l0aG91dCBtYWtpbmdcbi8vIHRlbXBvcmFyeSBzdWJzdHJpbmdzIG9uIGVhY2ggc2Nhbi5cbmZ1bmN0aW9uIGxvb2t1cFRhYmxlcygpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuSWQ+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgY29uc3Qgcm9vdDogT3BlcmF0b3IgPSBbXTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWUsICwgLi4uc3ltYm9sc10sIGluZGV4KSA9PiB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBub2RlID0gbm9kZVtjaGFyLmNoYXJDb2RlQXQoMCldID8/PSBbXTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHsgd29yZHM6IHdvcmRzLCBvcGVyYXRvcnM6IHJvb3QgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuLy8gU3RpY2t5IG1hdGNoaW5nIHN0YXJ0cyBhdCB0aGUgZGlnaXQgYWxyZWFkeSByZWNvZ25pemVkIGJ5IHRoZSBzY2FubmVyLlxuLy8gS2VlcCB0aGUgZnVsbCBzcGVsbGluZywgaW5jbHVkaW5nIGFueSBpbmNvbXBsZXRlIGV4cG9uZW50LCBpbiBvbmUgdG9rZW4uXG5jb25zdCBudW1iZXIgPSAvXFxkKyg/OlxcLlxcZCspPyg/OltlRV1bKy1dP1xcZCopPy95O1xuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBTb3VyY2UgZnJvbSB0aGUgbW9zdCByZWNlbnQgc2Nhbi4gKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogVG9rZW5zIGVtaXR0ZWQgc28gZmFyLCBpbmNsdWRpbmcgYSBwYXJ0aWFsIHJlc3VsdCBpZiBzY2FubmluZyBmYWlscy4gKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IHRva2VuczogVG9rZW5bXSA9IFtdO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIC8vIENvbHVtbnMgY291bnQgZnJvbSB0aGUgbW9zdCByZWNlbnQgbmV3bGluZSB0byB0aGUgZW5kIG9mIGVhY2ggdG9rZW4uXG4gICAgbGV0IGN1cnJlbnQgPSAwLCBsaW5lID0gMSwgbGluZVN0YXJ0ID0gMDtcblxuICAgIHdoaWxlIChjdXJyZW50IDwgc291cmNlLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBjdXJyZW50O1xuICAgICAgY29uc3QgY2hhciA9IHNvdXJjZVtjdXJyZW50KytdO1xuICAgICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgICAgbGluZSsrO1xuICAgICAgICBsaW5lU3RhcnQgPSBjdXJyZW50O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcdFwiIHx8IGNoYXIgPT09IFwiXFxyXCIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBjb2RlID0gc291cmNlLmNoYXJDb2RlQXQoc3RhcnQpO1xuICAgICAgY29uc3QgY29tbWVudCA9IGNoYXIgPT09IFwiL1wiICYmIGNvbW1lbnRFbmQoc291cmNlLCBzdGFydCk7XG4gICAgICBsZXQgdHlwZTogVG9rZW5JZCwgdGV4dDogc3RyaW5nLCBsaXRlcmFsOiBzdHJpbmcgfCBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICAgIGlmIChjb21tZW50IHx8IGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHtcbiAgICAgICAgLy8gT25seSBzdHJpbmdzIGFuZCBjb21tZW50cyBjYW4gc3BhbiBsaW5lcy4gQSBtaXNzaW5nIHRlcm1pbmF0b3JcbiAgICAgICAgLy8gc3RpbGwgYWR2YW5jZXMgdG8gRU9GIHNvIHRoZSBkaWFnbm9zdGljIGhhcyB0aGUgcmlnaHQgbG9jYXRpb24uXG4gICAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnQgfHwgc291cmNlLmluZGV4T2YoY2hhciwgY3VycmVudCk7XG4gICAgICAgIHdoaWxlIChjdXJyZW50IDwgKGVuZCA8IDAgPyBzb3VyY2UubGVuZ3RoIDogZW5kKSkge1xuICAgICAgICAgIGlmIChzb3VyY2VbY3VycmVudCsrXSA9PT0gXCJcXG5cIikge1xuICAgICAgICAgICAgbGluZSsrO1xuICAgICAgICAgICAgbGluZVN0YXJ0ID0gY3VycmVudDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGVuZCA8IDApIHtcbiAgICAgICAgICBjb25zdCBsb2NhdGlvbiA9IHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfTtcbiAgICAgICAgICBpZiAoY29tbWVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCBsb2NhdGlvbik7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogY2hhciB9LCBsb2NhdGlvbik7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbW1lbnQpIGNvbnRpbnVlO1xuICAgICAgICB0eXBlID0gY2hhciA9PT0gXCJgXCIgPyBUb2tlblR5cGUuVGVtcGxhdGUgOiBUb2tlblR5cGUuU3RyaW5nO1xuICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgICBsaXRlcmFsID0gdGV4dC5zbGljZSgxLCAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzQWxwaGEoY29kZSkpIHtcbiAgICAgICAgd2hpbGUgKGlzQWxwaGFOdW1lcmljKHNvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjb2RlKSkge1xuICAgICAgICBudW1iZXIubGFzdEluZGV4ID0gc3RhcnQ7XG4gICAgICAgIG51bWJlci50ZXN0KHNvdXJjZSk7XG4gICAgICAgIGN1cnJlbnQgPSBudW1iZXIubGFzdEluZGV4O1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NvZGVdO1xuICAgICAgICBpZiAoIW9wKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIsIHsgY2hhcjogY2hhciB9LFxuICAgICAgICAgICAgeyBzb3VyY2U6IHNvdXJjZSwgbGluZTogbGluZSwgY29sOiBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSB9KTtcbiAgICAgICAgfVxuICAgICAgICB3aGlsZSAob3AubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgbG9uZ2VyID0gb3Bbc291cmNlLmNoYXJDb2RlQXQoY3VycmVudCldO1xuICAgICAgICAgIGlmICghbG9uZ2VyKSBicmVhaztcbiAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgb3AgPSBsb25nZXI7XG4gICAgICAgIH1cbiAgICAgICAgdHlwZSA9IG9wLnR5cGU7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKHR5cGUsIHRleHQsIGxpdGVyYWwsIGxpbmUsIGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxKSk7XG4gICAgfVxuICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCBsaW5lLCAwKSk7XG4gICAgcmV0dXJuIHRva2VucztcbiAgfVxufVxuIiwiLy8gVjggbWF5IGtlZXAgZXZlcnkgcmVjZWl2ZXIgb24gdGhlIGNhbGwgc3RhY2sgcmVhY2hhYmxlIHZpYSBzaWduYWwucmVhc29uLlxuLy8gUmVzb2x2ZSB0aGUgbGF6eSBzdGFjayBiZWZvcmUgc2hhcmluZyBhIGZyZXNoIGNhbmNlbGxhdGlvbiB3aXRoIGxpc3RlbmVycy5cbmV4cG9ydCBmdW5jdGlvbiBhYm9ydE93bmVyKG93bmVyPzogQWJvcnRDb250cm9sbGVyKSB7XG4gIGlmICghb3duZXIpIHJldHVybjtcbiAgY29uc3QgcmVhc29uID0gbmV3IERPTUV4Y2VwdGlvbihcIk9wZXJhdGlvbiBhYm9ydGVkXCIsIFwiQWJvcnRFcnJvclwiKTtcbiAgdHJ5IHsgdm9pZCByZWFzb24uc3RhY2s7IH0gY2F0Y2ggeyAvKiBjdXN0b20gc3RhY2sgZm9ybWF0dGVyICovIH1cbiAgb3duZXIuYWJvcnQocmVhc29uKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9uQWJvcnQoc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCwgc3RvcDogKCkgPT4gdm9pZCkge1xuICBpZiAoc2lnbmFsPy5hYm9ydGVkKSBzdG9wKCk7XG4gIGVsc2Ugc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xufVxuIiwiLy8vIDxyZWZlcmVuY2UgbGliPVwiZXMyMDIxLndlYWtyZWZcIiAvPlxuXG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuXG5leHBvcnQgdHlwZSBFcnJvclBoYXNlID0gJ3JlbmRlcicgfCAnd2F0Y2hlcicgfCAnZXZlbnQnO1xuXG5leHBvcnQgdHlwZSBFcnJvckhhbmRsZXJGbiA9IChcbiAgZXJyb3I6IEVycm9yLFxuICBjb250ZXh0OiB7IGNvbXBvbmVudD86IGFueTsgcGhhc2U6IEVycm9yUGhhc2UgfVxuKSA9PiB2b2lkO1xuXG5sZXQgZ2xvYmFsSGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCBudWxsID0gbnVsbDtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldEVycm9ySGFuZGxlcihoYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICBnbG9iYWxIYW5kbGVyID0gaGFuZGxlciA/PyBudWxsO1xufVxuXG4vLyBUaHJvd24gdmFsdWVzIG1heSBsYWNrIGEgcHJvdG90eXBlIG9yIHRocm93IGR1cmluZyBjb252ZXJzaW9uLlxuZnVuY3Rpb24gbm9ybWFsaXplKGVycm9yOiB1bmtub3duKSB7XG4gIHRyeSB7IHJldHVybiBlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IgOiBuZXcgRXJyb3IoU3RyaW5nKGVycm9yKSk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gbmV3IEVycm9yKFwiVW5rbm93biBlcnJvclwiKTsgfVxufVxuXG50eXBlIFJlcG9ydCA9IChlcnJvcjogdW5rbm93bikgPT4gdm9pZDtcbi8vIENvbnN1bWVycyB0YXJnZXRpbmcgRVMyMDIwIG5lZWQgbm8gYW1iaWVudCBXZWFrUmVmIGRlY2xhcmF0aW9uLlxudHlwZSBSZWZlcmVuY2U8VD4gPSB7IGRlcmVmKCk6IFQgfCB1bmRlZmluZWQgfTtcbmNvbnN0IGhhbmRsZXJzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgV2Vha01hcDxSZWZlcmVuY2U8b2JqZWN0PiwgUmVwb3J0Pj4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHdlYWs8VCBleHRlbmRzIG9iamVjdD4ob3duZXI6IFQpOiBSZWZlcmVuY2U8VD4gfCBmYWxzZSB7XG4gIHJldHVybiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihvd25lcik7XG59XG5cbi8vIEEgcGVuZGluZyBwcm9taXNlIGNhbiBvdXRsaXZlIGFuIGVudGlyZSBhcHAuIEtlZXAgdGhlIHJlcG9ydGVyIGFsaXZlIG9ubHlcbi8vIHdoaWxlIGJvdGggaXRzIG93bmVyIGFuZCB0aGlzIHBhcnRpY3VsYXIgcHJvbWlzZSByZWFjdGlvbiBhcmUgcmVhY2hhYmxlLlxuZnVuY3Rpb24gcmVqZWN0KHJlZjogUmVmZXJlbmNlPG9iamVjdD4sIGVycm9yOiB1bmtub3duKSB7XG4gIGNvbnN0IG93bmVyID0gcmVmLmRlcmVmKCk7XG4gIGlmIChvd25lcikgaGFuZGxlcnMuZ2V0KG93bmVyKT8uZ2V0KHJlZik/LihlcnJvcik7XG59XG5cbi8vIEtlZXAgYXdhaXQgaW4gaXRzIG93biBmcmFtZSBzbyBhIHN1c3BlbmRlZCBjb250aW51YXRpb24gY2Fubm90IHJldGFpbiB0aGVcbi8vIG93bmVyLiBOYXRpdmUgYXNzaW1pbGF0aW9uIGFsc28gaGFuZGxlcyB0aGVuYWJsZXMgd2l0aG91dCByZWFkaW5nIHRoZW4gdHdpY2UuXG5hc3luYyBmdW5jdGlvbiBzZXR0bGUocmVzdWx0OiB1bmtub3duLCByZXBvcnQ6IFJlcG9ydCkge1xuICB0cnkgeyBhd2FpdCByZXN1bHQ7IH0gY2F0Y2ggKGVycm9yKSB7IHJlcG9ydChlcnJvcik7IH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyRmFpbHVyZShvd25lcjogb2JqZWN0IHwgdW5kZWZpbmVkLCBlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZVJlc3VsdChyZXN1bHQ6IHVua25vd24sIG93bmVyPzogb2JqZWN0LCByZXBvcnQ/OiBSZXBvcnQpIHtcbiAgaWYgKCFyZXN1bHQgfHwgKHR5cGVvZiByZXN1bHQgIT09IFwib2JqZWN0XCIgJiYgdHlwZW9mIHJlc3VsdCAhPT0gXCJmdW5jdGlvblwiKSkgcmV0dXJuO1xuICAvLyBBdm9pZCBzY2hlZHVsaW5nIHdvcmsgZm9yIHN5bmNocm9ub3VzIG9iamVjdCByZXN1bHRzLiBGb3IgYSBjdXN0b21cbiAgLy8gdGhlbmFibGUsIHJlYWQgdGhlIG1ldGhvZCBvbmNlIGFuZCBrZWVwIG9ubHkgaXRzIGFkb3B0ZWQgcHJvbWlzZS5cbiAgdHJ5IHtcbiAgICBpZiAoIShyZXN1bHQgaW5zdGFuY2VvZiBQcm9taXNlKSkge1xuICAgICAgY29uc3QgdGhlbiA9IChyZXN1bHQgYXMgUHJvbWlzZUxpa2U8dW5rbm93bj4pLnRoZW47XG4gICAgICBpZiAodHlwZW9mIHRoZW4gIT09IFwiZnVuY3Rpb25cIikgcmV0dXJuO1xuICAgICAgcmVzdWx0ID0gUHJvbWlzZS5yZXNvbHZlKHsgdGhlbjogRnVuY3Rpb24ucHJvdG90eXBlLmJpbmQuY2FsbCh0aGVuLCByZXN1bHQpIH0pO1xuICAgIH1cbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICByZXN1bHQgPSBQcm9taXNlLnJlamVjdChlcnJvcik7XG4gIH1cbiAgcmVwb3J0ID8/PSByZW5kZXJGYWlsdXJlLmJpbmQobnVsbCwgb3duZXIpO1xuICBjb25zdCByZWYgPSBvd25lciAmJiB3ZWFrKG93bmVyKTtcbiAgaWYgKHJlZikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHBlbmRpbmcuc2V0KHJlZiwgcmVwb3J0KTtcbiAgICAvLyBBIGNsb3N1cmUgaGVyZSBjYW4gY2FwdHVyZSBvd25lciBhZnRlciBtaW5pZmllciBpbmxpbmluZy5cbiAgICByZXBvcnQgPSByZWplY3QuYmluZChudWxsLCByZWYpO1xuICB9XG4gIHZvaWQgc2V0dGxlKHJlc3VsdCwgcmVwb3J0KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJ1blRhc2soaW5zdGFuY2U6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgdGFzazogKCgpID0+IHZvaWQpIHwgXCJvbkNoYW5nZXNcIiB8IFwib25SZW5kZXJcIiB8IFwib25EZXN0cm95XCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBub3JtYWxpemUoZXJyb3IpO1xuICBjb25zdCBsb2cgPSAoKSA9PiB7XG4gICAgdHJ5IHsgY29uc29sZS5lcnJvcihgW0thc3Blcl0gRXJyb3IgZHVyaW5nICR7cGhhc2V9OmAsIGVycik7IH1cbiAgICBjYXRjaCB7IC8qIGEgYnJva2VuIGxvZ2dlciBtdXN0IG5vdCBpbnRlcnJ1cHQgb3RoZXIgYXBwbGljYXRpb25zICovIH1cbiAgfTtcbiAgY29uc3QgZmFsbGJhY2sgPSAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgICAgIGlmIChoYW5kbGVyKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChoYW5kbGVyKGVyciwgeyBjb21wb25lbnQ6IGNvbXBvbmVudCwgcGhhc2U6IHBoYXNlIH0pLCBjb21wb25lbnQsIGxvZyk7XG4gICAgfSBjYXRjaCB7IC8qIGxvZyB0aGUgb3JpZ2luYWwgZmFpbHVyZSAqLyB9XG4gICAgbG9nKCk7XG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSBjb21wb25lbnQ/Lm9uRXJyb3I7XG4gICAgaWYgKHR5cGVvZiBsb2NhbCA9PT0gXCJmdW5jdGlvblwiKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChSZWZsZWN0LmFwcGx5KGxvY2FsLCBjb21wb25lbnQsIFtlcnIsIHBoYXNlXSksIGNvbXBvbmVudCwgZmFsbGJhY2spO1xuICB9IGNhdGNoIHsgLyogdHJ5IHRoZSBhcHBsaWNhdGlvbiBoYW5kbGVyICovIH1cbiAgZmFsbGJhY2soKTtcbn1cbiIsImltcG9ydCB7IG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgTGlzdGVuZXIgPSAoKSA9PiB2b2lkO1xuLy8gVGhlIHNhbWUgY2FsbGFibGUgb3ducyBpdHMgcmVhZCBjdXJzb3IsIGRlcGVuZGVuY2llcyBhbmQgcXVldWUgZW50cnkuXG50eXBlIFN1YnNjcmliZXIgPSBMaXN0ZW5lciAmIHtcbiAgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT47XG4gIC8vIFVuZGVmaW5lZCBtZWFucyBpZGxlLiBOdWxsIHF1ZXVlcyBhIHJ1biB3aXRoIG5vIGluY29taW5nIHdyaXRlLlxuICBjYXVzZT86IFdyaXRlIHwgbnVsbDtcbiAgY3Vyc29yPzogbnVtYmVyO1xuICBkZXBzPzogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZD86IGJvb2xlYW47XG4gIHJ1bm5pbmc/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxuLy8gVGhlIGZpcnN0IHRyYWNrZWQgcmVhZCBhbHdheXMgaW5zdGFsbHMgYSBwcml2YXRlIGxpc3QuIEJpbmRpbmdzIHRoYXRcbi8vIHJlYWQgb25seSBwbGFpbiB2YWx1ZXMgbmV2ZXIgbmVlZCB0byBhbGxvY2F0ZSBhIGRlcGVuZGVuY3kgYXJyYXkuXG5jb25zdCBlbXB0eURlcGVuZGVuY2llczogU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoRGVwdGggPSAwO1xubGV0IGZsdXNoaW5nID0gZmFsc2U7XG5jb25zdCBjb21wdXRlZFF1ZXVlOiBDb21wdXRlZFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBnZW5lcmF0aW9uID0gMTtcbmxldCBtYXJrSW5kZXggPSAwO1xuLy8gTm9uemVybyB3aGlsZSByZWZyZXNoaW5nIGRlcml2ZWQgY2FsbGJhY2tzLiBOZXN0ZWQgcmVhZHMgcHVsbCBpbW1lZGlhdGVseS5cbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhbmVzdGluZykgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGxpbms6IFdyaXRlID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoIWNhdXNlIHx8IGRlc3RpbmF0aW9ucz8udGFyZ2V0ID09PSB0YXJnZXQgfHwgZGVzdGluYXRpb25zPy5vdGhlcnM/Lmhhcyh0YXJnZXQpKSByZXR1cm4gbGluaztcbiAgcnVucyA/Pz0gbmV3IE1hcCgpO1xuICBjb25zdCBoaXN0b3J5ID0gcnVucy5nZXQodGFyZ2V0KSA/PyAwO1xuICAvLyBPbmx5IGNoZWNrIGFuY2VzdHJ5IG9uY2UgYSBzaWduYWwgaXMgd3JpdHRlbiBmcmVxdWVudGx5IGluIHRoaXMgZmx1c2guXG4gIGlmICh0eXBlb2YgaGlzdG9yeSA9PT0gXCJudW1iZXJcIikge1xuICAgIHJ1bnMuc2V0KHRhcmdldCwgaGlzdG9yeSA8IDk5ID8gaGlzdG9yeSArIDEgOiBuZXcgV2Vha1NldCgpKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBmaXJzdCA9IGZpcnN0V3JpdGUodGFyZ2V0LCBjYXVzZSwgaGlzdG9yeSk7XG4gICAgaWYgKGZpcnN0ICYmIChmaXJzdC5yZXBsYXlzID0gKGZpcnN0LnJlcGxheXMgPz8gMCkgKyAxKSA+PSAxMDApIHtcbiAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgc2lnbmFsIHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICB9XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBCb3RoIGFuIGVmZmVjdCBhbmQgdGhlIG9ic2VydmVyIGJlaGluZCBhIGNvbXB1dGVkIG93biB0aGVpciBxdWV1ZWQgd3JpdGUuXG4vLyBDbGVhciBpdCBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzdWJzZXF1ZW50IGNoYW5nZSBjYW4gZW5xdWV1ZSBhbm90aGVyIHJ1bi5cbmZ1bmN0aW9uIGRpc3BhdGNoKHJ1bjogU3Vic2NyaWJlcikge1xuICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICBjYXVzZSA9IHJ1bi5jYXVzZSE7XG4gIHJ1bi5jYXVzZSA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcnVuKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgfVxufVxuXG4vLyBQb3AgYSBzaW5nbGUgZW50cnkgc28gcmVwZWF0ZWQgdXBkYXRlcyBjYW4gcmV1c2UgdGhlIGFycmF5IHN0b3JhZ2UuXG4vLyBMYXJnZXIgYmF0Y2hlcyByZWxlYXNlIGFsbCBlbnRyaWVzIHRvZ2V0aGVyLlxuZnVuY3Rpb24gY2xlYXJRdWV1ZShxdWV1ZTogTGlzdGVuZXJbXSkge1xuICBpZiAocXVldWUubGVuZ3RoID09PSAxKSBxdWV1ZS5wb3AoKTtcbiAgZWxzZSBpZiAocXVldWUubGVuZ3RoKSBxdWV1ZS5sZW5ndGggPSAwO1xufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoRGVwdGggfHwgZmx1c2hpbmcpIHJldHVybjtcbiAgZmx1c2hpbmcgPSB0cnVlO1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgbGV0IGVmZmVjdEluZGV4ID0gMCwgaW5kZXggPSAwO1xuICB0cnkge1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIENvbXB1dGVkU2lnbmFsLnNldHRsZSgpO1xuICAgICAgaWYgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgZGlzcGF0Y2goZWZmZWN0c1tlZmZlY3RJbmRleCsrXSk7XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgY2xlYXJRdWV1ZShlZmZlY3RzKTtcbiAgICBjbGVhclF1ZXVlKG5vdGlmaWNhdGlvbnMpO1xuICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICBmbHVzaGluZyA9IGZhbHNlO1xuICB9XG4gIGlmIChmYWlsdXJlKSB7XG4gICAgY29uc3QgeyBlcnJvciB9ID0gZmFpbHVyZTtcbiAgICBmYWlsdXJlID0gdW5kZWZpbmVkO1xuICAgIHRocm93IGVycm9yO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdhdGNoZXJFcnJvcihlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIpO1xufVxuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpZ25hbE9wdGlvbnMge1xuICBzaWduYWw/OiBBYm9ydFNpZ25hbDtcbn1cblxuZXhwb3J0IGNsYXNzIFNpZ25hbDxUPiB7XG4gIHByb3RlY3RlZCBfdmFsdWU6IFQ7XG4gIHByaXZhdGUgc3Vic2NyaWJlcnM6IE1hcDxTdWJzY3JpYmVyLCBudW1iZXI+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICBwcml2YXRlIHdhdGNoZXJzPzogU2V0PFdhdGNoZXI8VD4+O1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxWYWx1ZTogVCkge1xuICAgIHRoaXMuX3ZhbHVlID0gaW5pdGlhbFZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRyYWNrKCkge1xuICAgIGNvbnN0IG9ic2VydmVyID0gYWN0aXZlRWZmZWN0O1xuICAgIGlmICghb2JzZXJ2ZXIgfHwgb2JzZXJ2ZXIuc3RvcHBlZCkgcmV0dXJuO1xuICAgIC8vIE1vc3QgcnVucyByZWFkIHRoZSBzYW1lIHNpZ25hbHMgaW4gb3JkZXIuIEtlZXAgdGhhdCBwcmVmaXggc3Vic2NyaWJlZFxuICAgIC8vIGFuZCBvbmx5IHJlcGxhY2UgdGhlIHRhaWwgd2hlbiBhIGJyYW5jaCBjaGFuZ2VzLlxuICAgIGlmIChvYnNlcnZlci5kZXBzW29ic2VydmVyLmN1cnNvcl0gIT09IHRoaXMpIHtcbiAgICAgIGNvbnN0IGluZGV4ID0gdGhpcy5zdWJzY3JpYmVycz8uZ2V0KG9ic2VydmVyKTtcbiAgICAgIGlmIChpbmRleCAhPT0gdW5kZWZpbmVkICYmIGluZGV4IDwgb2JzZXJ2ZXIuY3Vyc29yKSByZXR1cm47XG4gICAgICAvLyBBIHNpbmdsZSBkZXBlbmRlbmN5IGlzIGNvbW1vbi4gU3RhcnQgd2l0aCBvbmUgc2xvdCBhbmQgcmV1c2UgdGhlXG4gICAgICAvLyBzYW1lIGFycmF5IHdoZW4gbGF0ZXIgcnVucyBjaGFuZ2UgdGhlIGZpcnN0IGRlcGVuZGVuY3kuXG4gICAgICBpZiAoIW9ic2VydmVyLmRlcHMubGVuZ3RoKSBvYnNlcnZlci5kZXBzID0gW3RoaXNdO1xuICAgICAgZWxzZSB7XG4gICAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgICAgIG9ic2VydmVyLmRlcHMucHVzaCh0aGlzKTtcbiAgICAgIH1cbiAgICAgICh0aGlzLnN1YnNjcmliZXJzID8/PSBuZXcgTWFwKCkpLnNldChvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICB9XG4gICAgb2JzZXJ2ZXIuY3Vyc29yKys7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgdGhpcy50cmFjaygpO1xuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCBub3RpZnkobWFya09ubHkgPSBmYWxzZSwgc291cmNlID0gY2F1c2UpIHtcbiAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IFtzdWIsIGluZGV4XSBvZiB0aGlzLnN1YnNjcmliZXJzKSB7XG4gICAgICAvLyBEdXJpbmcgZXZhbHVhdGlvbiBvbmx5IHRoZSBhbHJlYWR5LXJlYWQgcHJlZml4IGlzIGxpdmUuIFRoaXMgYWxzb1xuICAgICAgLy8gYXBwbGllcyB3aGVuIGEgbmVzdGVkIG9ic2VydmVyIGlzIHJ1bm5pbmcgb24gYmVoYWxmIG9mIGl0cyBwYXJlbnQuXG4gICAgICBpZiAoaW5kZXggPj0gc3ViLmN1cnNvcikgY29udGludWU7XG4gICAgICBjb25zdCBpdGVtID0gc3ViLmRlcml2ZWQ7XG4gICAgICBpZiAobWFya09ubHkpIHtcbiAgICAgICAgaWYgKCFpdGVtIHx8IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uKSBjb250aW51ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChpc1F1ZXVlZChzdWIpKSBjb250aW51ZTtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgfVxuICAgICAgaWYgKGl0ZW0pIHtcbiAgICAgICAgaXRlbS5tYXJrZWQgPSBnZW5lcmF0aW9uO1xuICAgICAgICBjb21wdXRlZFF1ZXVlLnB1c2goaXRlbSk7XG4gICAgICB9IGVsc2UgZWZmZWN0cy5wdXNoKHN1Yik7XG4gICAgfVxuICB9XG5cbiAgc2V0IHZhbHVlKG5ld1ZhbHVlOiBUKSB7XG4gICAgaWYgKHRoaXMuX3ZhbHVlICE9PSBuZXdWYWx1ZSkge1xuICAgICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzICYmICF0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxldCBzb3VyY2UgPSBjYXVzZTtcbiAgICAgIGlmICh0aGlzLndyaXRhYmxlKSB7XG4gICAgICAgIGlmIChhY3RpdmVFZmZlY3Q/LmRlcml2ZWQgJiYgKHRoaXMuc3Vic2NyaWJlcnM/LmdldChhY3RpdmVFZmZlY3QpID8/IEluZmluaXR5KSA8IGFjdGl2ZUVmZmVjdC5jdXJzb3IpIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIH1cbiAgICAgICAgc291cmNlID0gdHJhY2VXcml0ZSh0aGlzKTtcbiAgICAgICAgaWYgKCFzb3VyY2UgJiYgdGhpcy53YXRjaGVycykgc291cmNlID0geyB0YXJnZXQ6IHRoaXMsIHBhcmVudDogbnVsbCB9O1xuICAgICAgfVxuICAgICAgY29uc3Qgb2xkVmFsdWUgPSB0aGlzLl92YWx1ZTtcbiAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICB0aGlzLm5vdGlmeShmYWxzZSwgc291cmNlKTtcbiAgICAgIGlmICh0aGlzLndhdGNoZXJzKSBmb3IgKGNvbnN0IGZuIG9mIHRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgbm90aWZpY2F0aW9ucy5wdXNoKCgpID0+IHtcbiAgICAgICAgICBjb25zdCBsb29wID0gYmxvY2tlZD8uZ2V0KGZuKTtcbiAgICAgICAgICBpZiAobG9vcCAmJiBmaXJzdFdyaXRlKGxvb3AudGFyZ2V0LCBzb3VyY2UpID09PSBsb29wKSByZXR1cm47XG4gICAgICAgICAgd2F0Y2hlciA9IGZuO1xuICAgICAgICAgIGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBjYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgICBmbihuZXdWYWx1ZSwgb2xkVmFsdWUpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGZsdXNoKCk7XG4gICAgfVxuICB9XG5cbiAgb25DaGFuZ2UoZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gICAgbGV0IGFib3J0ID0gb3B0aW9ucz8uc2lnbmFsO1xuICAgIC8vIFJldGFpbmluZyBhIHN0b3BwZWQgaGFuZGxlIG11c3Qgbm90IHBpbiB0aGUgc2lnbmFsIG9yIGNhbGxiYWNrLlxuICAgIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tdGhpcy1hbGlhcyAtLSBjbGVhciB0aGUgcmVmZXJlbmNlIG9uIHN0b3BcbiAgICBsZXQgc291cmNlOiB0aGlzIHwgdW5kZWZpbmVkID0gdGhpcztcbiAgICBjb25zdCB3YXRjaDogV2F0Y2hlcjxUPiA9ICh2YWx1ZSwgb2xkKSA9PiB7XG4gICAgICAvLyBBIHF1ZXVlZCB3YXRjaGVyIGNhbiBvdXRsaXZlIHN0b3AoKSBvciBydW4gYmVmb3JlIGl0cyBhYm9ydCBsaXN0ZW5lci5cbiAgICAgIGlmIChzb3VyY2UgJiYgIWFib3J0Py5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGZuKHZhbHVlLCBvbGQpLCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgfTtcbiAgICAodGhpcy53YXRjaGVycyA/Pz0gbmV3IFNldCgpKS5hZGQod2F0Y2gpO1xuICAgIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgICBpZiAoIXNvdXJjZSkgcmV0dXJuO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgICBzb3VyY2UgPSBmbiA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICAgIH07XG4gICAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBydW46IFN1YnNjcmliZXI7XG4gIG1hcmtlZCA9IDA7XG4gIHByaXZhdGUgcGFzcz86IG51bWJlcjtcbiAgcHJpdmF0ZSBmYWlsdXJlPzogeyBlcnJvcjogdW5rbm93bjsgcGFzczogbnVtYmVyIH07XG5cbiAgY29uc3RydWN0b3IoZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gICAgc3VwZXIodW5kZWZpbmVkIGFzIFQpO1xuICAgIG9ic2VydmUoZm4sIG9wdGlvbnM/LnNpZ25hbCwgdGhpcyk7XG4gIH1cblxuICBjb21wdXRlKGZuOiAoKSA9PiBUKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG5leHQgPSBmbigpO1xuICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgIC8vIEEgY2F1Z2h0IHJlY3Vyc2l2ZSByZWFkIGNhbiBmZWVkIGEgbG9vcCBvZiBmYWxsYmFjayB2YWx1ZXMuXG4gICAgICAvLyBDaGVjayB0aGUgbGl2ZSBncmFwaCBvbmx5IHdoZW4gYSBub2RlIHdvdWxkIHB1Ymxpc2ggdHdpY2UuXG4gICAgICBpZiAodGhpcy5wYXNzID09PSBzZXR0bGVtZW50KSB0aGlzLmlucHV0cyh0cnVlKTtcbiAgICAgIHRoaXMucGFzcyA9IHNldHRsZW1lbnQ7XG4gICAgICAvLyBBIGZhaWxlZCByZWFkIGNhbiByZWNvdmVyIHRvIGl0cyBwcmV2aW91cyB2YWx1ZS4gUmV0cnkgZGVwZW5kZW50c1xuICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICBpZiAodGhpcy5mYWlsdXJlICYmIG5leHQgPT09IHRoaXMuX3ZhbHVlKSB0aGlzLm5vdGlmeSgpO1xuICAgICAgdGhpcy5mYWlsdXJlID0gdW5kZWZpbmVkO1xuICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBSZWZyZXNoIGVycm9yIGNvbnN1bWVycyBvbmNlIHBlciBwYXNzLCBldmVuIG9uIGNvbnNlY3V0aXZlIGZhaWx1cmVzLlxuICAgICAgaWYgKCFsaW1pdCAmJiB0aGlzLmZhaWx1cmU/LnBhc3MgIT09IHNldHRsZW1lbnQpIHRoaXMubm90aWZ5KCk7XG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBsaW1pdCA/PyBlcnJvciwgcGFzczogbGltaXQgPyAtMSA6IHNldHRsZW1lbnQgfTtcbiAgICAgIHRocm93IHRoaXMuZmFpbHVyZS5lcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBQdWxsIG9ubHkgbWFya2VkIGlucHV0cyBkdXJpbmcgYSBiYXRjaC4gRm9yIGEgY3ljbGUgY2hlY2ssIGZvbGxvd1xuICAvLyBhbGwgY3VycmVudCByZWFkcyBhbmQgaWdub3JlIHRoZSB1bnRyaW1tZWQgdGFpbCBvZiBvbGRlciBkZXBlbmRlbmNpZXMuXG4gIHByaXZhdGUgaW5wdXRzKGNoZWNrQ3ljbGU/OiBib29sZWFuKSB7XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8Q29tcHV0ZWRTaWduYWw8YW55Pj4oW3RoaXNdKTtcbiAgICBmb3IgKGNvbnN0IHsgcnVuIH0gb2Ygc2Vlbikge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBydW4uY3Vyc29yOyBpKyspIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBydW4uZGVwc1tpXTtcbiAgICAgICAgaWYgKGNoZWNrQ3ljbGUgJiYgaW5wdXQgPT09IHRoaXMpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgKGNoZWNrQ3ljbGUgfHwgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSkgc2Vlbi5hZGQoaW5wdXQpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gc2VlbjtcbiAgfVxuXG4gIC8vIERyYWluIG9ubHkgZGVyaXZlZCB2YWx1ZXMuIEEgcmVhZCBpbnNpZGUgYSBiYXRjaCBtdXN0IG5vdCByZWxlYXNlIHBlbmRpbmdcbiAgLy8gZWZmZWN0cyBvciB3YXRjaGVycy4gSXRlcmF0aW9uIGluY2x1ZGVzIG5ldyB3b3JrIGFwcGVuZGVkIGJ5IGVhcmxpZXIgaXRlbXMuXG4gIHN0YXRpYyBzZXR0bGUodGFyZ2V0PzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICAgIHdoaWxlIChtYXJrSW5kZXggPCBjb21wdXRlZFF1ZXVlLmxlbmd0aCkgY29tcHV0ZWRRdWV1ZVttYXJrSW5kZXgrK10ubm90aWZ5KHRydWUpO1xuICAgIC8vIEFuIGV4cGxpY2l0IHJlYWQgaW5zaWRlIGEgYmF0Y2ggc2hvdWxkIG5vdCBleHBvc2UgaW50ZXJtZWRpYXRlIHZhbHVlc1xuICAgIC8vIGZyb20gdW5yZWxhdGVkIGJyYW5jaGVzLiBXYWxrIG9ubHkgdGhlIHJlcXVlc3RlZCBpbnB1dHMsIHdpdGhvdXQgcmVjdXJzaW9uLlxuICAgIGlmICh0YXJnZXQgJiYgdGFyZ2V0Lm1hcmtlZCAhPT0gZ2VuZXJhdGlvbikgcmV0dXJuO1xuICAgIGNvbnN0IG5lZWRlZCA9IHRhcmdldD8uaW5wdXRzKCk7XG4gICAgc2V0dGxlbWVudCsrO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgICBpZiAoIWlzUXVldWVkKGl0ZW0ucnVuKSB8fCAobmVlZGVkICYmICFuZWVkZWQuaGFzKGl0ZW0pKSkgY29udGludWU7XG4gICAgICBpdGVtLnJlZnJlc2goKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQpIHtcbiAgICAgIG1hcmtJbmRleCA9IGNvbXB1dGVkUXVldWUubGVuZ3RoID0gMDtcbiAgICAgIGdlbmVyYXRpb24rKztcbiAgICB9XG4gIH1cblxuICAvLyBXYWxrIHBvdGVudGlhbGx5IHN0YWxlIGlucHV0cyB3aXRob3V0IHVzaW5nIHRoZSBKYXZhU2NyaXB0IGNhbGwgc3RhY2suXG4gIC8vIEFzIHNvb24gYXMgYW4gaW5wdXQgY2hhbmdlcywgcnVuIHRoZSBjYWxsYmFjay4gSXRzIG5ldyBicmFuY2ggZGVjaWRlc1xuICAvLyB3aGljaCBlZGdlcyBhcmUgc3RpbGwgbGl2ZSBhbmQgd2hldGhlciB0aGVyZSBpcyBhIHJlYWwgY3ljbGUuXG4gIHByaXZhdGUgdmFsaWRhdGUoKSB7XG4gICAgY29uc3QgcGF0aCA9IFt7IG5vZGU6IHRoaXMgYXMgQ29tcHV0ZWRTaWduYWw8YW55PiwgaW5kZXg6IDAgfV07XG4gICAgd2hpbGUgKHBhdGgubGVuZ3RoKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IG5vZGUgPSBmcmFtZS5ub2RlO1xuICAgICAgaWYgKCFpc1F1ZXVlZChub2RlLnJ1bikgJiYgZnJhbWUuaW5kZXggPCBub2RlLnJ1bi5kZXBzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBpbnB1dCA9IG5vZGUucnVuLmRlcHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LnJ1bi5ydW5uaW5nKSBub2RlLnJ1bi5jYXVzZSA9IG51bGw7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV0/Lm5vZGU7XG4gICAgICBpZiAocGFyZW50ICYmIGlzUXVldWVkKG5vZGUucnVuKSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIG5vZGUucmVmcmVzaCgpO1xuICAgICAgICBpZiAobm9kZS5mYWlsdXJlICYmICFpc1F1ZXVlZChwYXJlbnQucnVuKSkgcGFyZW50LnJ1bi5jYXVzZSA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBjb25zdCBydW4gPSB0aGlzLnJ1bjtcbiAgICBpZiAoIWlzUXVldWVkKHJ1bikpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghaXNRdWV1ZWQocnVuKSkgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICBkaXNwYXRjaChydW4pO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLnJ1bi5ydW5uaW5nKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSB7XG4gICAgICBpZiAoIW5lc3RpbmcpIENvbXB1dGVkU2lnbmFsLnNldHRsZSh0aGlzKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMubWFya2VkID09PSBnZW5lcmF0aW9uKSB0aGlzLnJlZnJlc2goKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZmFpbHVyZSkge1xuICAgICAgaWYgKG5lc3RpbmcgJiYgdGhpcy5mYWlsdXJlLnBhc3MgPCAwKSBsaW1pdCA9IHRoaXMuZmFpbHVyZS5lcnJvciBhcyBFcnJvcjtcbiAgICAgIHRocm93IHRoaXMuZmFpbHVyZS5lcnJvcjtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIC8vIFRyYWNrIGFmdGVyIHB1bGxpbmcsIGluY2x1ZGluZyBmYWlsZWQgcmVhZHMgdGhhdCBtYXkgbGF0ZXIgcmVjb3Zlci5cbiAgICB0cnkgeyByZXR1cm4gdGhpcy5wZWVrKCk7IH0gZmluYWxseSB7IHRoaXMudHJhY2soKTsgfVxuICB9XG5cbiAgc2V0IHZhbHVlKF92OiBUKSB7XG4gICAgLy8gQ29tcHV0ZWQgc2lnbmFscyBhcmUgcmVhZC1vbmx5IGZyb20gb3V0c2lkZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlZmZlY3QoZm46IExpc3RlbmVyLCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gb2JzZXJ2ZShmbiwgb3B0aW9ucz8uc2lnbmFsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmUoZm46IExpc3RlbmVyLCBhYm9ydD86IEFib3J0U2lnbmFsLCBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICBjb25zdCBvYnNlcnZlcjogU3Vic2NyaWJlciA9ICgpID0+IHtcbiAgICAvLyBBIGtleWVkIHJlZnJlc2ggbWF5IHJlcXVlc3QgYSBiaW5kaW5nIGFscmVhZHkgcXVldWVkIGJ5IGEgbmV3IHByb3AuXG4gICAgLy8gQW4gZWFybGllciBhYm9ydCBsaXN0ZW5lciBtYXkgc3luY2hyb25vdXNseSB3cml0ZSB0byBhIGRlcGVuZGVuY3kuXG4gICAgaWYgKG9ic2VydmVyLnN0b3BwZWQgfHwgYWJvcnQ/LmFib3J0ZWQgfHwgaXNRdWV1ZWQob2JzZXJ2ZXIpKSByZXR1cm47XG4gICAgaWYgKG9ic2VydmVyLnJ1bm5pbmcpIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGVmZmVjdFwiKTtcbiAgICBvYnNlcnZlci5jdXJzb3IgPSAwO1xuICAgIG9ic2VydmVyLnJ1bm5pbmcgPSB0cnVlO1xuICAgIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgICBhY3RpdmVFZmZlY3QgPSBvYnNlcnZlcjtcbiAgICB0cnkge1xuICAgICAgaWYgKGRlcml2ZWQpIHJldHVybiBkZXJpdmVkLmNvbXB1dGUoZm4pO1xuICAgICAgY29uc3QgcmVzdWx0OiB1bmtub3duID0gZm4oKTtcbiAgICAgIGlmIChyZXN1bHQpIHtcbiAgICAgICAgLy8gQSByZXR1cm5lZCB0aGVuYWJsZSdzIGdldHRlcnMgYXJlIG5vdCBwYXJ0IG9mIHRoZSBlZmZlY3QuXG4gICAgICAgIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgICAgICAgb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAgIH1cbiAgICB9IGZpbmFsbHkge1xuICAgICAgb2JzZXJ2ZXIucnVubmluZyA9IGZhbHNlO1xuICAgICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICB9XG4gIH07XG4gIG9ic2VydmVyLmRlcHMgPSBlbXB0eURlcGVuZGVuY2llcztcbiAgb2JzZXJ2ZXIuZGVyaXZlZCA9IGRlcml2ZWQ7XG4gIGlmIChkZXJpdmVkKSBkZXJpdmVkLnJ1biA9IG9ic2VydmVyO1xuICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgIG9ic2VydmVyLnN0b3BwZWQgPSB0cnVlO1xuICAgIC8vIEEgcmV0YWluZWQgY29tcHV0ZWQgb3IgZGlzcG9zZXIgbXVzdCByZWxlYXNlIHRoZSBvd25lcidzIGNhbGxiYWNrLlxuICAgIGZuID0gdW5kZWZpbmVkO1xuICAgIHRyaW0ob2JzZXJ2ZXIsIDApO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIHN0b3AucnVuID0gb2JzZXJ2ZXI7XG4gIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICB0cnkge1xuICAgIG9ic2VydmVyKCk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgLy8gQSBmYWlsZWQgZmlyc3QgcnVuIG5ldmVyIHJldHVybnMgaXRzIGRpc3Bvc2VyIHRvIHRoZSBjYWxsZXIuXG4gICAgc3RvcCgpO1xuICAgIHRocm93IGVycm9yO1xuICB9XG4gIHJldHVybiBzdG9wO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2lnbmFsPFQ+KGluaXRpYWxWYWx1ZTogVCk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgU2lnbmFsKGluaXRpYWxWYWx1ZSk7XG59XG5cbi8qKlxuICogRnVuY3Rpb25hbCBhbGlhcyBmb3IgU2lnbmFsLm9uQ2hhbmdlKClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHNpZy5vbkNoYW5nZShmbiwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiYXRjaChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICBiYXRjaERlcHRoKys7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBiYXRjaERlcHRoLS07XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuXG4vLyBJbmhlcml0IG5vIG5hbWVzIG9yIHNldHRlcnMuIFNoYXJpbmcgYW4gZW1wdHkgcHJvdG90eXBlIGtlZXBzIHJvd1xuLy8gb2JqZWN0cyBjb21wYWN0IGluIGVuZ2luZXMgdGhhdCBzdG9yZSBudWxsLXByb3RvdHlwZSBvYmplY3RzIGFzIG1hcHMuXG5jb25zdCBsb2NhbHMgPSAvKiBAX19QVVJFX18gKi8gT2JqZWN0LmZyZWV6ZShPYmplY3QuY3JlYXRlKG51bGwpKTtcblxuLy8gQSBrZXllZCBhcmd1bWVudCByZWNvcmQgc3RhcnRzIHdpdGggb3JkaW5hcnkgZmllbGRzLiBJdHMgZmlyc3Qgb3duZWRcbi8vIG9ic2VydmVyIHVwZ3JhZGVzIHRoZW0gdG8gYWNjZXNzb3JzIHRoYXQgdHJhY2sgcmVwbGFjZW1lbnQgb2YgZWFjaCBwcm9wLlxuZXhwb3J0IGNvbnN0IGtleWVkQXJncyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIGJvb2xlYW4+KCk7XG5cbmV4cG9ydCBjbGFzcyBTY29wZSB7XG4gIHB1YmxpYyB2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIGFueT47XG4gIHB1YmxpYyBwYXJlbnQ6IFNjb3BlO1xuICAvLyBQcm9qZWN0aW9uIGJlbG9uZ3MgdG8gdGhlIGxpdmUgcmVuZGVyLCBuZXZlciB0byByZXRhaW5lZCBzbG90IGFycmF5cy5cbiAgcHVibGljIGNhbGxlcj86IFNjb3BlO1xuXG4gIGNvbnN0cnVjdG9yKHBhcmVudD86IFNjb3BlLCBlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBwdWJsaWMga2V5ZWQ6IGJvb2xlYW4gPSBwYXJlbnQ/LmtleWVkID8/IGZhbHNlKSB7XG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnQgPz8gbnVsbDtcbiAgICB0aGlzLmNhbGxlciA9IHBhcmVudD8uY2FsbGVyO1xuICAgIHRoaXMuaW5pdChlbnRpdHkpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55Pik6IHZvaWQge1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/ICh0aGlzLnBhcmVudCA/IE9iamVjdC5jcmVhdGUobG9jYWxzKSA6IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyB0YXJnZXQoX25hbWU6IHN0cmluZykgeyByZXR1cm4gdGhpcy52YWx1ZXM7IH1cblxuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIHRoaXMudGFyZ2V0KG5hbWUpW25hbWVdID0gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMudmFsdWVzW2tleV07XG4gICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHJldHVybiB2YWx1ZTtcblxuICAgIGNvbnN0IGltcG9ydGVkID0gKHRoaXMudmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzPy5ba2V5XTtcbiAgICBpZiAoaW1wb3J0ZWQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIGltcG9ydGVkO1xuXG4gICAgcmV0dXJuIHRoaXMucGFyZW50ID8gdGhpcy5wYXJlbnQuZ2V0KGtleSkgOiB3aW5kb3dba2V5IGFzIGtleW9mIHR5cGVvZiB3aW5kb3ddO1xuICB9XG59XG5cbi8vIEFuIHVuZGVmaW5lZCBiaW5kaW5nIHN0aWxsIHNoYWRvd3MgdGhlIG91dGVyIG5hbWUuXG5leHBvcnQgY2xhc3MgTG9jYWxTY29wZSBleHRlbmRzIFNjb3BlIHtcbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgcmV0dXJuIGtleSBpbiB0aGlzLnZhbHVlcyA/IHRoaXMudmFsdWVzW2tleV0gOiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgfVxufVxuXG4vLyBFdmVudHMgYW5kIGFycm93cyBpbnRyb2R1Y2UgdGVtcG9yYXJ5IGJpbmRpbmdzLiBFeGlzdGluZyBuYW1lcyBiZWxvbmcgdG9cbi8vIHRoZWlyIG5lYXJlc3QgbGV4aWNhbCBzY29wZS4gTmV2ZXIgYXNzaWduIHRocm91Z2ggYSBjb21wb25lbnQgYm91bmRhcnkuXG5leHBvcnQgY2xhc3MgQ2FsbGJhY2tTY29wZSBleHRlbmRzIExvY2FsU2NvcGUge1xuICBwdWJsaWMgdGFyZ2V0KG5hbWU6IHN0cmluZykge1xuICAgIHJldHVybiBhc3NpZ25tZW50VGFyZ2V0KHRoaXMsIG5hbWUpID8/IHRoaXMudmFsdWVzO1xuICB9XG59XG5cbmZ1bmN0aW9uIGFzc2lnbm1lbnRUYXJnZXQoc2NvcGU6IFNjb3BlLCBuYW1lOiBzdHJpbmcpIHtcbiAgZm9yICg7IHNjb3BlOyBzY29wZSA9IHNjb3BlLnBhcmVudCkge1xuICAgIGNvbnN0IHZhbHVlcyA9IHNjb3BlLnZhbHVlcztcbiAgICAvLyBBdm9pZCBpbnZva2luZyB0aGUgaW5oZXJpdGVkIHByb3RvdHlwZSBzZXR0ZXIgb24gYSBjb21wb25lbnQuXG4gICAgaWYgKG5hbWUgPT09IFwiX19wcm90b19fXCIgPyBkZXNjcmlwdG9yKHZhbHVlcywgbmFtZSkgOiBuYW1lIGluIHZhbHVlcykgcmV0dXJuIHZhbHVlcztcbiAgICBpZiAoIShzY29wZSBpbnN0YW5jZW9mIExvY2FsU2NvcGUpICYmIFwiJGluc3RhbmNlXCIgaW4gdmFsdWVzKSB7XG4gICAgICBjb25zdCBpbXBvcnRzID0gKHZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cztcbiAgICAgIGlmIChpbXBvcnRzICYmIGRlc2NyaXB0b3IoaW1wb3J0cywgbmFtZSk/LnZhbHVlIGluc3RhbmNlb2YgU2lnbmFsKSByZXR1cm4gaW1wb3J0cztcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxufVxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEV4cHIgZnJvbSBcIi4vdHlwZXMvZXhwcmVzc2lvbnNcIjtcbmltcG9ydCB7IFNjYW5uZXIgfSBmcm9tIFwiLi9zY2FubmVyXCI7XG5pbXBvcnQgeyBFeHByZXNzaW9uUGFyc2VyIGFzIFBhcnNlciB9IGZyb20gXCIuL2V4cHJlc3Npb24tcGFyc2VyXCI7XG5pbXBvcnQgeyBTY29wZSwgQ2FsbGJhY2tTY29wZSwga2V5ZWRBcmdzIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCB7IEFTU0lHTk1FTlQsIHByZWNlZGVuY2UgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbi8vIE9ubHkgYW4gdW5icm9rZW4gbWVtYmVyL2NhbGwgY2hhaW4gcHJvcGFnYXRlcyBhIHNob3J0IGNpcmN1aXQuIEEgbm9ybWFsXG4vLyB1bmRlZmluZWQgcmVzdWx0IChpbmNsdWRpbmcgb25lIGZyb20gYSBtZXRob2QpIHN0aWxsIHJlcXVpcmVzIGEgbmV3ID8uXG5jb25zdCBza2lwcGVkID0gU3ltYm9sKCk7XG5jb25zdCB1bndyYXAgPSAodmFsdWU6IGFueSkgPT4gdmFsdWUgPT09IHNraXBwZWQgPyB1bmRlZmluZWQgOiB2YWx1ZTtcblxuZnVuY3Rpb24gcmVjb3JkKGVuYWJsZWQ6IGJvb2xlYW4sIGV4cHI6IEV4cHIuRXhwciwgcmVzdWx0OiBhbnkpIHtcbiAgaWYgKGVuYWJsZWQpIGV4cHIucmVzdWx0ID0gcmVzdWx0O1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgY2xhc3MgSW50ZXJwcmV0ZXIgaW1wbGVtZW50cyBFeHByLkV4cHJWaXNpdG9yPGFueT4ge1xuICBwdWJsaWMgc2NvcGUgPSBuZXcgU2NvcGUoKTtcbiAgcHJpdmF0ZSBzY2FubmVyID0gbmV3IFNjYW5uZXIoKTtcbiAgcHJpdmF0ZSBwYXJzZXIgPSBuZXcgUGFyc2VyKCk7XG5cbiAgLy8gQ2FjaGVkIHRyZWVzIG11c3QgbmV2ZXIgcmV0YWluIGNvbXBvbmVudCBpbnN0YW5jZXMgb3IgZXZlbnQgb2JqZWN0cy5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByZWNvcmRSZXN1bHRzID0gdHJ1ZSkge31cblxuICAvKiogRXZhbHVhdGUgb25lIGV4cHJlc3Npb24uIEEgY29udGludW91cyBtZW1iZXIvY2FsbCBjaGFpbiByZXNvbHZlcyBhcyBhIHVuaXQuICovXG4gIHB1YmxpYyBldmFsdWF0ZShleHByOiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IGV4cHIuYWNjZXB0KHRoaXMpO1xuICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIGV4cHIucmVzdWx0ID0gcmVzdWx0O1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwcm90ZWN0ZWQgcmVhZCh2YWx1ZTogYW55LCBfa2V5PzogRXhwci5FeHByKTogYW55IHsgcmV0dXJuIHZhbHVlOyB9XG5cbiAgLy8gQSBiaW5kaW5nIG9yIGNvbXBvbmVudCBhcmd1bWVudCBjYW4gcGFzcyBhIGxpdmUgcmVmZXJlbmNlLiBPcGVyYXRvcnNcbiAgLy8gY29uc3VtZSBpdHMgdmFsdWUgaW5zdGVhZC4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnMga2VlcCBvcmRpbmFyeSBKUyByZWFkcy5cbiAgcHJvdGVjdGVkIHJhdyhleHByOiBFeHByLkV4cHIpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBtZW1iZXIoZXhwcjogRXhwci5HZXQsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSkge1xuICAgIGNvbnN0IHJlY2VpdmVyID0gdGhpcy5yZWNlaXZlcihleHByKTtcbiAgICBpZiAocmVjZWl2ZXIgPT09IHNraXBwZWQgfHwgKHJlY2VpdmVyID09IG51bGwgJiYgZXhwci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3QpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBpZiAocmVmKSByZWYucmVjZWl2ZXIgPSByZWNlaXZlcjtcbiAgICByZXR1cm4gcmVjZWl2ZXJbdGhpcy5tZW1iZXJLZXkoZXhwci5rZXkpXTtcbiAgfVxuXG4gIHByb3RlY3RlZCBtZW1iZXJLZXkoa2V5OiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShrZXkpO1xuICB9XG5cbiAgLy8gUmVzb2x2ZSBiZWZvcmUgZXZhbHVhdGluZyBhIGNvbXB1dGVkIGtleSBzbyBvcHRpb25hbCBhY2Nlc3MgY2FuIHNraXAgaXQuXG4gIHByaXZhdGUgcmVjZWl2ZXIoZXhwcjogRXhwci5HZXQgfCBFeHByLlNldCkge1xuICAgIGNvbnN0IG9iamVjdCA9IGV4cHIuZW50aXR5IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRoaXMucmF3KGV4cHIuZW50aXR5KSA6IHRoaXMuY2hhaW4oZXhwci5lbnRpdHkpO1xuICAgIHJldHVybiB0aGlzLnJlYWQob2JqZWN0LCBleHByLmtleSk7XG4gIH1cblxuICBwcml2YXRlIGNoYWluKGV4cHI6IEV4cHIuRXhwciwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KTogYW55IHtcbiAgICBsZXQgdmFsdWU7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgdmFsdWUgPSB0aGlzLm1lbWJlcihleHByLCByZWYpO1xuICAgIH0gZWxzZSBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuQ2FsbCkge1xuICAgICAgdmFsdWUgPSB0aGlzLmludm9rZShleHByKTtcbiAgICB9IGVsc2UgaWYgKHJlZiAmJiBleHByIGluc3RhbmNlb2YgRXhwci5Hcm91cGluZykge1xuICAgICAgLy8gUGFyZW50aGVzZXMgZW5kIG9wdGlvbmFsIGNoYWluaW5nIGJ1dCBwcmVzZXJ2ZSBhIG1ldGhvZCByZWNlaXZlci5cbiAgICAgIHZhbHVlID0gdW53cmFwKHRoaXMuY2hhaW4oZXhwci5leHByZXNzaW9uLCByZWYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMucmF3KGV4cHIpO1xuICAgIH1cbiAgICByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCBleHByLCB1bndyYXAodmFsdWUpKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwcml2YXRlIGludm9rZSh7IGNhbGxlZTogdGFyZ2V0LCBhcmdzLCBvcHRpb25hbCB9OiBQaWNrPEV4cHIuQ2FsbCwgXCJjYWxsZWVcIiB8IFwiYXJnc1wiIHwgXCJvcHRpb25hbFwiPiwgaW5pdGlhbD86IGFueVtdKSB7XG4gICAgY29uc3QgcmVmOiB7IHJlY2VpdmVyPzogYW55IH0gPSB7fTtcbiAgICBjb25zdCBmbiA9IHRoaXMucmVhZCh0aGlzLmNoYWluKHRhcmdldCwgcmVmKSk7XG4gICAgaWYgKGZuID09PSBza2lwcGVkIHx8IChvcHRpb25hbCAmJiBmbiA9PSBudWxsKSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgY29uc3QgdmFsdWVzID0gdGhpcy52YWx1ZXMoYXJncywgaW5pdGlhbCk7XG4gICAgaWYgKHR5cGVvZiBmbiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBjb25zdCBuYW1lID0gdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRhcmdldC5uYW1lLmxleGVtZSA6IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiwgeyBjYWxsZWU6IG5hbWUgPz8gZm4sIG5hbWU6IG5hbWUgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCB2YWx1ZXMpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IEV4cHIuUGlwZWxpbmUpOiBhbnkge1xuICAgIGNvbnN0IGFyZ3MgPSBbdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpXTtcbiAgICBjb25zdCByaWdodCA9IGV4cHIucmlnaHQ7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShyaWdodCBpbnN0YW5jZW9mIEV4cHIuQ2FsbCA/IHJpZ2h0IDogeyBjYWxsZWU6IHJpZ2h0LCBhcmdzOiBbXSwgb3B0aW9uYWw6IGZhbHNlIH0sIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBuZXcgQ2FsbGJhY2tTY29wZShjYXB0dXJlZFNjb3BlKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXhwci5wYXJhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbG9jYWxzLnZhbHVlc1tleHByLnBhcmFtc1tpXS5sZXhlbWVdID0gYXJnc1tpXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcGUgPSBsb2NhbHM7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmJvZHkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30sIGxpbmU/OiBudW1iZXIsIGNvbD86IG51bWJlcik6IHZvaWQge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IGxpbmUsIGNvbDogY29sIH0pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IEV4cHIuVmFyaWFibGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnNjb3BlLmdldChleHByLm5hbWUubGV4ZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFzc2lnbkV4cHIoZXhwcjogRXhwci5Bc3NpZ24pOiBhbnkge1xuICAgIC8vIEEgbG9jYWwgZGVjbGFyYXRpb24gY2FuIG5hbWUgYSBzaWduYWwgZm9yIGEgbGF0ZXIgQGJpbmQuXG4gICAgaWYgKCEodGhpcy5zY29wZSBpbnN0YW5jZW9mIENhbGxiYWNrU2NvcGUpKSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IHRoaXMucmF3KGV4cHIudmFsdWUpO1xuICAgICAgdGhpcy5zY29wZS5zZXQoZXhwci5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgICAgcmV0dXJuIHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hc3NpZ24oZXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRLZXlFeHByKGV4cHI6IEV4cHIuS2V5KTogYW55IHtcbiAgICByZXR1cm4gZXhwci5uYW1lLmxpdGVyYWw7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHZXRFeHByKGV4cHI6IEV4cHIuR2V0KTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMubWVtYmVyKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNldEV4cHIoZXhwcjogRXhwci5TZXQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmFzc2lnbihleHByKTtcbiAgfVxuXG4gIC8vIFJlc29sdmUgdGhlIHRhcmdldCBvbmNlLCBldmVuIGZvciBpdGVtc1tjdXJzb3IrK10gKz0gbi4gQSBwbGFpblxuICAvLyBhc3NpZ25tZW50IG11c3Qgbm90IGludm9rZSBhbiBhcmJpdHJhcnkgZ2V0dGVyIHRvIGRpc2NvdmVyIGl0cyB0eXBlLlxuICBwcml2YXRlIHRhcmdldChleHByOiBFeHByLkFzc2lnbiB8IEV4cHIuU2V0IHwgRXhwci5WYXJpYWJsZSB8IEV4cHIuR2V0KSB7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlIHx8IGV4cHIgaW5zdGFuY2VvZiBFeHByLkFzc2lnbikge1xuICAgICAgY29uc3Qga2V5ID0gZXhwci5uYW1lLmxleGVtZTtcbiAgICAgIHJldHVybiB0aGlzLmRlc3RpbmF0aW9uKHRoaXMuc2NvcGUudGFyZ2V0KGtleSksIGtleSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmRlc3RpbmF0aW9uKHRoaXMucmVjZWl2ZXIoZXhwciksIHRoaXMuZXZhbHVhdGUoZXhwci5rZXkpKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBkZXN0aW5hdGlvbihvYmplY3Q6IGFueSwga2V5OiBQcm9wZXJ0eUtleSkge1xuICAgIHJldHVybiB7IG9iamVjdDogb2JqZWN0LCBrZXk6IGtleSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ24oZXhwcjogRXhwci5Bc3NpZ24gfCBFeHByLlNldCkge1xuICAgIGNvbnN0IHsgb2JqZWN0LCBrZXkgfSA9IHRoaXMudGFyZ2V0KGV4cHIpO1xuICAgIGNvbnN0IHJocyA9IGV4cHIudmFsdWU7XG4gICAgLy8gT25seSBjb21wb3VuZCBhc3NpZ25tZW50cyBoYXZlIGEgYmluYXJ5IFJIUyB3aXRoIGFuIGFzc2lnbm1lbnQgb3BlcmF0b3IuXG4gICAgaWYgKHJocyBpbnN0YW5jZW9mIEV4cHIuQmluYXJ5ICYmIHByZWNlZGVuY2UocmhzLm9wZXJhdG9yLnR5cGUpID09PSBBU1NJR05NRU5UKSB7XG4gICAgICBjb25zdCBsZWZ0ID0gcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgcmhzLmxlZnQsIG9iamVjdFtrZXldKTtcbiAgICAgIHJldHVybiBvYmplY3Rba2V5XSA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHJocywgdGhpcy5iaW5hcnkocmhzLCBsZWZ0KSk7XG4gICAgfVxuICAgIHJldHVybiBvYmplY3Rba2V5XSA9IHRoaXMuZXZhbHVhdGUocmhzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKHRhcmdldDogRXhwci5FeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgcHJlZml4OiBib29sZWFuKSB7XG4gICAgaWYgKCEodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSB8fCB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLkdldCkpIHtcbiAgICAgIHJldHVybiBwcmVmaXhcbiAgICAgICAgPyB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLCB7IHJpZ2h0OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpXG4gICAgICAgIDogdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUsIHsgZW50aXR5OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCB7IG9iamVjdCwga2V5IH0gPSB0aGlzLnRhcmdldCh0YXJnZXQpO1xuICAgIGxldCB2YWx1ZSA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHRhcmdldCwgb2JqZWN0W2tleV0pO1xuICAgIGNvbnN0IHByZXZpb3VzID0gaW5jcmVtZW50ID09PSAxID8gdmFsdWUrKyA6IHZhbHVlLS07XG4gICAgb2JqZWN0W2tleV0gPSB2YWx1ZTtcbiAgICByZXR1cm4gcHJlZml4ID8gdmFsdWUgOiBwcmV2aW91cztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IEV4cHIuUG9zdGZpeCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIuZW50aXR5LCBleHByLmluY3JlbWVudCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB2YWx1ZXMoZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdLCB2YWx1ZXM6IGFueVtdID0gW10pIHtcbiAgICBmb3IgKGNvbnN0IGV4cHIgb2YgZXhwcmVzc2lvbnMpIHtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHZhbHVlcy5wdXNoKC4uLnRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSkpO1xuICAgICAgZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV2YWx1YXRlKGV4cHIpKTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpc3RFeHByKGV4cHI6IEV4cHIuTGlzdCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudmFsdWVzKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U3ByZWFkRXhwcihleHByOiBFeHByLlNwcmVhZCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgdG9rZW5zID0gdGhpcy5zY2FubmVyLnNjYW4oc291cmNlKTtcbiAgICByZXR1cm4gZWFjaCA/IFt0aGlzLnBhcnNlci5mb3JlYWNoKHRva2Vucywgc291cmNlKV0gOiB0aGlzLnBhcnNlci5wYXJzZSh0b2tlbnMsIHNvdXJjZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgc3RhdGljIGludGVycG9sYXRlKHRleHQ6IHN0cmluZywgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nLCBvZmZzZXQ6IG51bWJlcikgPT4gc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpIHtcbiAgICAvLyBJbiBgJHt7bmFtZX19YCB0aGUgZG9sbGFyIGlzIGEgY3VycmVuY3kgcHJlZml4IG9uIGEgbGVnYWN5IHBsYWNlaG9sZGVyLlxuICAgIGNvbnN0IG9wZW4gPSBsaXRlcmFsID8gL1xce1xce3xcXCRcXHsoPyFcXHspL2cgOiAvXFx7XFx7L2c7XG4gICAgbGV0IHJlc3VsdCA9IFwiXCIsIGN1cnNvciA9IDA7XG4gICAgd2hpbGUgKG9wZW4udGVzdCh0ZXh0KSkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBvcGVuLmxhc3RJbmRleDtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQodGV4dCwgc3RhcnQpO1xuICAgICAgaWYgKGVuZCA9PT0gc3RhcnQpIGNvbnRpbnVlO1xuICAgICAgcmVzdWx0ICs9IHRleHQuc2xpY2UoY3Vyc29yLCBzdGFydCAtIDIpICsgcmVzb2x2ZSh0ZXh0LnNsaWNlKHN0YXJ0LCBlbmQpLCBzdGFydCk7XG4gICAgICBjdXJzb3IgPSBvcGVuLmxhc3RJbmRleCA9IGVuZCArICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiID8gMSA6IDIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0ICsgdGV4dC5zbGljZShjdXJzb3IpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGludGVycG9sYXRlVGVtcGxhdGUodGV4dDogc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpOiBzdHJpbmcge1xuICAgIHJldHVybiBJbnRlcnByZXRlci5pbnRlcnBvbGF0ZSh0ZXh0LCBzb3VyY2UgPT4ge1xuICAgICAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSkpIHJlc3VsdCArPSBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKSk7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0sIGxpdGVyYWwpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IEV4cHIuVGVtcGxhdGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUoZXhwci52YWx1ZSwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEV4cHIuQmluYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5iaW5hcnkoZXhwciwgdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluYXJ5KGV4cHI6IEV4cHIuQmluYXJ5LCBsZWZ0OiBhbnkpIHtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG5cbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAtIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2g6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAvIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnQ6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50RXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICUgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCArIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGlwZTpcbiAgICAgICAgcmV0dXJuIGxlZnQgfCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkNhcmV0OlxuICAgICAgICByZXR1cm4gbGVmdCBeIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlcjpcbiAgICAgICAgcmV0dXJuIGxlZnQgPiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzOlxuICAgICAgICByZXR1cm4gbGVmdCA8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzc0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA8PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID09PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAhPT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbnN0YW5jZW9mOlxuICAgICAgICByZXR1cm4gbGVmdCBpbnN0YW5jZW9mIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW46XG4gICAgICAgIHJldHVybiBsZWZ0IGluIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA8PCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlJpZ2h0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0ID4+IHJpZ2h0O1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IEV4cHIuTG9naWNhbCk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMucmF3KGV4cHIubGVmdCk7XG4gICAgY29uc3QgdXNlTGVmdCA9IGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yID8gdGhpcy5yZWFkKGxlZnQpIDogIXRoaXMucmVhZChsZWZ0KTtcbiAgICByZXR1cm4gdXNlTGVmdCA/IGxlZnQgOiB0aGlzLnJhdyhleHByLnJpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IEV4cHIuVGVybmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMucmF3KHRoaXMuZXZhbHVhdGUoZXhwci5jb25kaXRpb24pID8gZXhwci50aGVuRXhwciA6IGV4cHIuZWxzZUV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IEV4cHIuTnVsbENvYWxlc2NpbmcpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLnJhdyhleHByLmxlZnQpO1xuICAgIHJldHVybiB0aGlzLnJlYWQobGVmdCkgPT0gbnVsbCA/IHRoaXMucmF3KGV4cHIucmlnaHQpIDogbGVmdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBFeHByLkdyb3VwaW5nKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5yYXcoZXhwci5leHByZXNzaW9uKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpdGVyYWxFeHByKGV4cHI6IEV4cHIuTGl0ZXJhbCk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIudmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRVbmFyeUV4cHIoZXhwcjogRXhwci5VbmFyeSk6IGFueSB7XG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgICByZXR1cm4gLXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nOlxuICAgICAgICByZXR1cm4gIXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgICAgcmV0dXJuIH50aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c1BsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c01pbnVzOlxuICAgICAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5yaWdodCwgZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIHRydWUpO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHNob3VsZCBiZSB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENhbGxFeHByKGV4cHI6IEV4cHIuQ2FsbCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROZXdFeHByKGV4cHI6IEV4cHIuTmV3KTogYW55IHtcbiAgICBjb25zdCBjbGF6eiA9IHRoaXMuZXZhbHVhdGUoZXhwci5jbGF6eik7XG5cbiAgICBpZiAodHlwZW9mIGNsYXp6ICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRoaXMuZXJyb3IoXG4gICAgICAgIEtFcnJvckNvZGUuTk9UX0FfQ0xBU1MsXG4gICAgICAgIHsgY2xheno6IGNsYXp6IH0sXG4gICAgICAgIGV4cHIubGluZVxuICAgICAgKTtcbiAgICB9XG5cbiAgICByZXR1cm4gbmV3IGNsYXp6KC4uLnRoaXMudmFsdWVzKGV4cHIuYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRXhwci5EaWN0aW9uYXJ5KTogYW55IHtcbiAgICBjb25zdCBkaWN0OiBhbnkgPSB7fTtcbiAgICBmb3IgKGNvbnN0IHByb3BlcnR5IG9mIGV4cHIucHJvcGVydGllcykge1xuICAgICAgaWYgKHByb3BlcnR5IGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHtcbiAgICAgICAgT2JqZWN0LmFzc2lnbihkaWN0LCB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNwcmVhZCkudmFsdWUpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS5rZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS52YWx1ZSk7XG4gICAgICAgIGRpY3Rba2V5XSA9IHZhbHVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZGljdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFR5cGVvZkV4cHIoZXhwcjogRXhwci5UeXBlb2YpOiBhbnkge1xuICAgIHJldHVybiB0eXBlb2YgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEVhY2hFeHByKGV4cHI6IEV4cHIuRWFjaCk6IGFueSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIGV4cHIubmFtZS5sZXhlbWUsXG4gICAgICBleHByLmtleT8ubGV4ZW1lID8/IG51bGwsXG4gICAgICB0aGlzLmV2YWx1YXRlKGV4cHIuaXRlcmFibGUpLFxuICAgIF07XG4gIH1cblxuICB2aXNpdFZvaWRFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxuXG4gIHZpc2l0RGVidWdFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICBjb25zb2xlLmxvZyhyZXN1bHQpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG59XG5cbi8vIFRoZSByZW5kZXJlciByZXVzZXMgc3ludGF4IHRyZWVzIGFjcm9zcyBzY29wZXMuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzXG4vLyBjYW4gcmVjb3JkIHJlc3VsdHMgb24gdGhvc2UgdHJlZXMsIHNvIG9ubHkgY2FjaGUgaW4gdGhpcyBpbXBsZW1lbnRhdGlvbi5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZUludGVycHJldGVyIGV4dGVuZHMgSW50ZXJwcmV0ZXIge1xuICBwcml2YXRlIGV4cHJlc3Npb25zID0gbmV3IE1hcDxzdHJpbmcsIEV4cHIuRXhwcltdPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkgeyBzdXBlcihmYWxzZSk7IH1cblxuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIHRoaXMucmVhZChleHByLmFjY2VwdCh0aGlzKSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgcmF3KGV4cHI6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiBleHByLmFjY2VwdCh0aGlzKTtcbiAgfVxuXG4gIC8vIERvdHRlZCB0ZW1wbGF0ZSBwcm9wZXJ0aWVzIGhhdmUgYSBmaXhlZCBzdHJpbmcga2V5LiBDb21wdXRlZCBrZXlzXG4gIC8vIHN0aWxsIGV2YWx1YXRlIGluIHNjb3BlLCBvbmx5IGFmdGVyIHRoZSBvcHRpb25hbCByZWNlaXZlciBjaGVjay5cbiAgcHJvdGVjdGVkIG1lbWJlcktleShrZXk6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiBrZXkgaW5zdGFuY2VvZiBFeHByLktleSA/IGtleS5uYW1lLmxpdGVyYWwgOiB0aGlzLmV2YWx1YXRlKGtleSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgcmVhZCh2YWx1ZTogYW55LCBrZXk/OiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGlmICghKHZhbHVlIGluc3RhbmNlb2YgU2lnbmFsKSkgcmV0dXJuIHZhbHVlO1xuICAgIC8vIEtlZXAgZXhwbGljaXQgLnZhbHVlIGFuZCBtZXRob2RzIHN1Y2ggYXMgLnBlZWsoKSBvbiB0aGUgc2lnbmFsLlxuICAgIGlmIChrZXkgaW5zdGFuY2VvZiBFeHByLktleSB8fCBrZXkgaW5zdGFuY2VvZiBFeHByLkxpdGVyYWwpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSBrZXkgaW5zdGFuY2VvZiBFeHByLktleSA/IGtleS5uYW1lLmxleGVtZSA6IGtleS52YWx1ZTtcbiAgICAgIGlmIChuYW1lID09PSBcInZhbHVlXCIgfHwgbmFtZSA9PT0gXCJwZWVrXCIgfHwgbmFtZSA9PT0gXCJvbkNoYW5nZVwiIHx8XG4gICAgICAgICAgbmFtZSA9PT0gXCJ3cml0YWJsZVwiIHx8IG5hbWUgPT09IFwidW5zdWJzY3JpYmVcIikgcmV0dXJuIHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWUudmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgZGVzdGluYXRpb24ob2JqZWN0OiBhbnksIGtleTogUHJvcGVydHlLZXkpIHtcbiAgICAvLyBLZXllZCBjb21wb25lbnQgcHJvcHMgY2FuIGJlIHN0b3JlZCBiZWhpbmQgZnJhbWV3b3JrLW93bmVkIGFjY2Vzc29ycy5cbiAgICBjb25zdCBmaWVsZCA9IGtleWVkQXJncy5nZXQob2JqZWN0KSA/IG9iamVjdFtrZXldIDogZGVzY3JpcHRvcihvYmplY3QsIGtleSk/LnZhbHVlO1xuICAgIHJldHVybiBmaWVsZCBpbnN0YW5jZW9mIFNpZ25hbCA/IHsgb2JqZWN0OiBmaWVsZCwga2V5OiBcInZhbHVlXCIgfSA6IHsgb2JqZWN0OiBvYmplY3QsIGtleToga2V5IH07XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgLy8gVXNlIHRoZSBzb3VyY2UgZGlyZWN0bHkgb24gaG90IHJlYWRzLiBPbmx5IGZvcmVhY2ggcHJvZHVjZXMgYW4gRWFjaFxuICAgIC8vIHJvb3QsIHNvIHRoZSBzYW1lIHRleHQgaW4gdGhlIG90aGVyIGdyYW1tYXIgc3RpbGwgZ2V0cyB2YWxpZGF0ZWQuXG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5leHByZXNzaW9ucy5nZXQoc291cmNlKTtcbiAgICBpZiAoY2FjaGVkICYmIChjYWNoZWRbMF0gaW5zdGFuY2VvZiBFeHByLkVhY2gpID09PSBlYWNoKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gc3VwZXIudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpO1xuICAgIGlmICh0aGlzLmV4cHJlc3Npb25zLnNpemUgPj0gNTEyKSB0aGlzLmV4cHJlc3Npb25zLmRlbGV0ZSh0aGlzLmV4cHJlc3Npb25zLmtleXMoKS5uZXh0KCkudmFsdWUhKTtcbiAgICB0aGlzLmV4cHJlc3Npb25zLnNldChzb3VyY2UsIGV4cHJlc3Npb25zKTtcbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZShzb3VyY2U6IHN0cmluZywgc2NvcGUgPSB0aGlzLnNjb3BlLCBtb2RlPzogXCJlYWNoXCIgfCBcInJlZmVyZW5jZVwiLCBvYnNlcnZlPzogKHZhbHVlOiB1bmtub3duKSA9PiB2b2lkKSB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLnNjb3BlO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICB0cnkge1xuICAgICAgbGV0IHJlc3VsdDtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBtb2RlID09PSBcImVhY2hcIikpIHtcbiAgICAgICAgcmVzdWx0ID0gbW9kZSA9PT0gXCJyZWZlcmVuY2VcIiA/IHRoaXMucmF3KGV4cHJlc3Npb24pIDogdGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKTtcbiAgICAgICAgLy8gQSBsYXRlciBzdGF0ZW1lbnQgY2FuIHRocm93IGJlZm9yZSB0aGUgZXZlbnQgaGFuZGxlciByZXR1cm5zLlxuICAgICAgICBvYnNlcnZlPy4ocmVzdWx0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICAvLyBSb3dzIHNoYXJlIHN5bnRheCwgbmV2ZXIgdmFsdWVzLiBBIHNpbmdsZSBpbnRlcnBvbGF0aW9uIG5lZWRzIG5laXRoZXJcbiAgLy8gYSBuZXcgZGVsaW1pdGVyIHNjYW4gbm9yIGFuIGludGVybWVkaWF0ZSBzdHJpbmcgb24gc3Vic2VxdWVudCByZWFkcy5cbiAgcHJpdmF0ZSBwbGFjZWhvbGRlcnMgPSBuZXcgV2Vha01hcDxvYmplY3QsIHsgdGV4dDogc3RyaW5nOyBleHByZXNzaW9uOiBFeHByLkV4cHIgfT4oKTtcblxuICBwdWJsaWMgcmVuZGVyKG5vZGU6IHsgdmFsdWU6IHN0cmluZyB9KSB7XG4gICAgY29uc3QgdGV4dCA9IG5vZGUudmFsdWU7XG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5wbGFjZWhvbGRlcnMuZ2V0KG5vZGUpO1xuICAgIGlmIChjYWNoZWQ/LnRleHQgPT09IHRleHQpIHJldHVybiBTdHJpbmcodGhpcy5ldmFsdWF0ZShjYWNoZWQuZXhwcmVzc2lvbikpO1xuICAgIGlmICh0ZXh0Lmxlbmd0aCA+IDQgJiYgdGV4dC5zdGFydHNXaXRoKFwie3tcIikgJiYgaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCAyKSA9PT0gdGV4dC5sZW5ndGggLSAyKSB7XG4gICAgICBjb25zdCBleHByZXNzaW9ucyA9IHRoaXMudGVtcGxhdGVQYXJzZSh0ZXh0LnNsaWNlKDIsIC0yKSk7XG4gICAgICBpZiAoZXhwcmVzc2lvbnMubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIHRoaXMucGxhY2Vob2xkZXJzLnNldChub2RlLCB7IHRleHQ6IHRleHQsIGV4cHJlc3Npb246IGV4cHJlc3Npb25zWzBdIH0pO1xuICAgICAgICByZXR1cm4gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbnNbMF0pKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0KTtcbiAgfVxufVxuIiwiZXhwb3J0IGFic3RyYWN0IGNsYXNzIEtOb2RlPFBhcmVudCA9IE5vZGU+IHtcbiAgICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAgIHB1YmxpYyB0eXBlOiBzdHJpbmc7XG4gICAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLTm9kZVZpc2l0b3I8UiwgUGFyZW50ID0gTm9kZT4ge1xuICAgIHZpc2l0RWxlbWVudEtOb2RlKGtub2RlOiBFbGVtZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRBdHRyaWJ1dGVLTm9kZShrbm9kZTogQXR0cmlidXRlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRUZXh0S05vZGUoa25vZGU6IFRleHQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdENvbW1lbnRLTm9kZShrbm9kZTogQ29tbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0RG9jdHlwZUtOb2RlKGtub2RlOiBEb2N0eXBlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBFbGVtZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgYXR0cmlidXRlczogS05vZGVbXTtcbiAgICBwdWJsaWMgY2hpbGRyZW46IEtOb2RlW107XG4gICAgcHVibGljIHNlbGY6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEtOb2RlW10sIGNoaWxkcmVuOiBLTm9kZVtdLCBzZWxmOiBib29sZWFuLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdlbGVtZW50JztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5hdHRyaWJ1dGVzID0gYXR0cmlidXRlcztcbiAgICAgICAgdGhpcy5jaGlsZHJlbiA9IGNoaWxkcmVuO1xuICAgICAgICB0aGlzLnNlbGYgPSBzZWxmO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVsZW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkVsZW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIEF0dHJpYnV0ZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2F0dHJpYnV0ZSc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBdHRyaWJ1dGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkF0dHJpYnV0ZSc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGV4dDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAndGV4dCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXh0S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5UZXh0JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDb21tZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdjb21tZW50JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdENvbW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkNvbW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIERvY3R5cGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2RvY3R5cGUnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RG9jdHlwZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRG9jdHlwZSc7XG4gICAgfVxufVxuXG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIE5vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IFNlbGZDbG9zaW5nVGFncyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgY2hpbGRyZW4odGhpcywgdGhpcy5ub2Rlcyk7XG4gICAgdGhpcy5zb3VyY2UgPSBcIlwiO1xuICAgIHJldHVybiB0aGlzLm5vZGVzO1xuICB9XG59XG5cbmZ1bmN0aW9uIG1hdGNoKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICBpZiAoIWNoZWNrKGN1cnNvciwgdGV4dCkpIHJldHVybiBmYWxzZTtcbiAgY3Vyc29yLmN1cnJlbnQgKz0gdGV4dC5sZW5ndGg7XG4gIGN1cnNvci5jb2wgKz0gdGV4dC5sZW5ndGg7XG4gIHJldHVybiB0cnVlO1xufVxuXG5mdW5jdGlvbiB1bmV4cGVjdGVkRW5kKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc/OiBzdHJpbmcgfCBzdHJpbmdbXSk6IG5ldmVyIHtcbiAgcmV0dXJuIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG59XG5cbmZ1bmN0aW9uIGFkdmFuY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZz86IHN0cmluZyk6IHZvaWQge1xuICBpZiAoZW9mKGN1cnNvcikpIHVuZXhwZWN0ZWRFbmQoY3Vyc29yLCBjbG9zaW5nKTtcbiAgaWYgKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgY3Vyc29yLmxpbmUgKz0gMTtcbiAgICBjdXJzb3IuY29sID0gMDtcbiAgfVxuICBjdXJzb3IuY3VycmVudCsrO1xuICBjdXJzb3IuY29sKys7XG59XG5cbmZ1bmN0aW9uIGNoZWNrKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zdGFydHNXaXRoKHRleHQsIGN1cnNvci5jdXJyZW50KTtcbn1cblxuZnVuY3Rpb24gZW9mKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5jdXJyZW50ID49IGN1cnNvci5zb3VyY2UubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiBlcnJvcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogdW5rbm93biA9IHt9KTogbmV2ZXIge1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgY3Vyc29yKTtcbn1cblxuZnVuY3Rpb24gY2hpbGRyZW4oY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgbm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICB3aGlsZSAodHJ1ZSkge1xuICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICBpZiAoZW9mKGN1cnNvcikpIGJyZWFrO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPC9cIikpIHtcbiAgICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgbmFtZSkpIHtcbiAgICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgICBpZiAobWF0Y2goY3Vyc29yLCBcIj5cIikpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwhLS1cIikpIHVudGlsKGN1cnNvciwgXCItLT5cIik7XG4gICAgZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjwhZG9jdHlwZVwiKSB8fCBtYXRjaChjdXJzb3IsIFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodW50aWwoY3Vyc29yLCBcIj5cIikudHJpbSgpLCBjdXJzb3IubGluZSkpO1xuICAgIH0gZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjxcIikpIG5vZGVzLnB1c2goZWxlbWVudChjdXJzb3IpKTtcbiAgICBlbHNlIHRleHQoY3Vyc29yLCBub2Rlcyk7XG4gIH1cbiAgaWYgKG5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xufVxuXG5mdW5jdGlvbiBlbGVtZW50KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLktOb2RlIHtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICBjb25zdCBuYW1lID0gaWRlbnRpZmllcihjdXJzb3IsIFwiL1wiLCBcIj5cIik7XG4gIGlmICghbmFtZSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSk7XG4gIH1cblxuICBjb25zdCBhdHRycyA9IGF0dHJpYnV0ZXMoY3Vyc29yKTtcblxuICBjb25zdCBleHBsaWNpdCA9IG1hdGNoKGN1cnNvciwgXCIvPlwiKTtcbiAgY29uc3Qgc2VsZiA9IGV4cGxpY2l0IHx8IFNlbGZDbG9zaW5nVGFncy5pbmNsdWRlcyhuYW1lKTtcbiAgaWYgKCFleHBsaWNpdCAmJiAhbWF0Y2goY3Vyc29yLCBcIj5cIikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgfVxuICBjb25zdCBjb250ZW50czogTm9kZS5LTm9kZVtdID0gW107XG4gIGlmICghc2VsZikgY2hpbGRyZW4oY3Vyc29yLCBjb250ZW50cywgbmFtZSk7XG4gIHJldHVybiBuZXcgTm9kZS5FbGVtZW50KG5hbWUsIGF0dHJzLCBjb250ZW50cywgc2VsZiwgbGluZSk7XG59XG5cbmZ1bmN0aW9uIGF0dHJpYnV0ZXMoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IE5vZGUuQXR0cmlidXRlW10ge1xuICBjb25zdCBhdHRyaWJ1dGVzOiBOb2RlLkF0dHJpYnV0ZVtdID0gW107XG4gIHdoaWxlICghY2hlY2soY3Vyc29yLCBcIj5cIikgJiYgIWNoZWNrKGN1cnNvciwgXCIvPlwiKSAmJiAhZW9mKGN1cnNvcikpIHtcbiAgICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj1cIiwgXCI+XCIsIFwiLz5cIik7XG4gICAgaWYgKCFuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI9XCIpKSB7XG4gICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgICBjb25zdCBxdW90ZSA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCInXCIpIHx8IG1hdGNoKGN1cnNvciwgJ1wiJykpIHZhbHVlID0gdW50aWwoY3Vyc29yLCBxdW90ZSk7XG4gICAgICBlbHNlIHZhbHVlID0gaWRlbnRpZmllcihjdXJzb3IsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgIH1cbiAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIGRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICB9XG4gIHJldHVybiBhdHRyaWJ1dGVzO1xufVxuXG5mdW5jdGlvbiB0ZXh0KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10pIHtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICB3aGlsZSAoIWVvZihjdXJzb3IpICYmICFjaGVjayhjdXJzb3IsIFwiPFwiKSkge1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwie3tcIikpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQoY3Vyc29yLnNvdXJjZSwgY3Vyc29yLmN1cnJlbnQsIGN1cnNvcik7XG4gICAgICB3aGlsZSAoY3Vyc29yLmN1cnJlbnQgPCBlbmQgKyAyKSBhZHZhbmNlKGN1cnNvcik7XG4gICAgfSBlbHNlIGFkdmFuY2UoY3Vyc29yKTtcbiAgfVxuICBjb25zdCByYXcgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICBpZiAocmF3KSBub2Rlcy5wdXNoKG5ldyBOb2RlLlRleHQoZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSkpO1xufVxuXG5mdW5jdGlvbiBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXRleHQuaW5jbHVkZXMoXCImXCIpKSByZXR1cm4gdGV4dDtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgIC5yZXBsYWNlKC8mbHQ7L2csIFwiPFwiKVxuICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAucmVwbGFjZSgvJmFwb3M7L2csIFwiJ1wiKVxuICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2Rpbmdcbn1cblxuZnVuY3Rpb24gaXNTcGFjZShjOiBzdHJpbmcpIHtcbiAgcmV0dXJuIGMgPT09IFwiIFwiIHx8IGMgPT09IFwiXFxuXCIgfHwgYyA9PT0gXCJcXHRcIiB8fCBjID09PSBcIlxcclwiO1xufVxuXG5mdW5jdGlvbiB3aGl0ZXNwYWNlKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiB2b2lkIHtcbiAgd2hpbGUgKGlzU3BhY2UoY3Vyc29yLnNvdXJjZVtjdXJzb3IuY3VycmVudF0pKSBhZHZhbmNlKGN1cnNvcik7XG59XG5cbi8vIFRoZSBmaXJzdCBkZWxpbWl0ZXIgdmFyaWVzIGJ5IGNvbnRleHQuIEFsbCBpZGVudGlmaWVycyBlbmQgYXQgPiBvciAvPi5cbi8vIEtlZXAgdGhlIGZ1bGwgbGlzdCBmb3IgdW5maW5pc2hlZC1pbnB1dCBkaWFnbm9zdGljcy5cbnR5cGUgRGVsaW1pdGVycyA9IFtcIi9cIiwgXCI+XCJdIHwgW1wiPVwiLCBcIj5cIiwgXCIvPlwiXSB8IFtcIj5cIiwgXCIvPlwiXTtcblxuZnVuY3Rpb24gaWRlbnRpZmllcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCAuLi5jbG9zaW5nOiBEZWxpbWl0ZXJzKTogc3RyaW5nIHtcbiAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICAvLyBOYW1lcyBjYW5ub3Qgc3BhbiBsaW5lcy4gQWR2YW5jZSB0aGUgY29sdW1uIG9uY2UgZm9yIHRoZSBlbnRpcmUgbmFtZS5cbiAgY29uc3Qgc291cmNlID0gY3Vyc29yLnNvdXJjZTtcbiAgbGV0IGVuZCA9IHN0YXJ0O1xuICB3aGlsZSAoZW5kIDwgc291cmNlLmxlbmd0aCkge1xuICAgIGNvbnN0IGMgPSBzb3VyY2VbZW5kXTtcbiAgICBpZiAoaXNTcGFjZShjKSB8fCBjID09PSBcIj5cIiB8fCBjID09PSBjbG9zaW5nWzBdIHx8IChjID09PSBcIi9cIiAmJiBzb3VyY2VbZW5kICsgMV0gPT09IFwiPlwiKSkgYnJlYWs7XG4gICAgZW5kKys7XG4gIH1cbiAgY3Vyc29yLmN1cnJlbnQgPSBlbmQ7XG4gIGN1cnNvci5jb2wgKz0gZW5kIC0gc3RhcnQ7XG4gIGlmIChlbmQgPT09IHNvdXJjZS5sZW5ndGgpIHVuZXhwZWN0ZWRFbmQoY3Vyc29yLCBjbG9zaW5nKTtcbiAgY29uc3QgbmFtZSA9IHNvdXJjZS5zbGljZShzdGFydCwgZW5kKS50cmltKCk7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgcmV0dXJuIG5hbWU7XG59XG5cbmZ1bmN0aW9uIHVudGlsKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghbWF0Y2goY3Vyc29yLCBjbG9zaW5nKSkgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQgLSBjbG9zaW5nLmxlbmd0aCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBiYXRjaCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG4vLyBCb3RoIGtleWVkIHJlZnJlc2hlcyBhbmQgYXN5bmNocm9ub3VzIHJlc291cmNlcyBwdWJsaXNoIGludG8gc2hhcmVkXG4vLyBncmFwaHMuIFRoZSBmaXJzdCBmYWlsaW5nIGNvbXB1dGVkIG93bnMgaXRzIGVycm9yLiBBIGJpbmRpbmcgb3IgZWZmZWN0XG4vLyB0aGF0IGFscmVhZHkgcmVwb3J0ZWQgaXQgbGVhdmVzIGEgbnVsbCBlbnRyeSB0byBwcmV2ZW50IGEgc2Vjb25kIHJlcG9ydC5cbmxldCBmYWlsdXJlczogTWFwPHVua25vd24sIENvbXBvbmVudCB8IG51bGw+IHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0ZhaWxlZChlcnJvcjogdW5rbm93bikge1xuICBmYWlsdXJlcz8uc2V0KGVycm9yLCBudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHB1Ymxpc2gob3duZXI6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgcGhhc2U6IFwicmVuZGVyXCIgfCBcIndhdGNoZXJcIiwgcmVmcmVzaDogKCkgPT4gdm9pZCkge1xuICBpZiAoZmFpbHVyZXMpIHJldHVybiByZWZyZXNoKCk7XG4gIGZhaWx1cmVzID0gbmV3IE1hcCgpO1xuICB0cnkgeyBiYXRjaChyZWZyZXNoKTsgfVxuICBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBmYWlsdXJlcy5nZXQoZXJyb3IpO1xuICAgIC8vIEEgaGFuZGxlciBjYW4gc3luY2hyb25vdXNseSBzdGFydCBhbiBpbmRlcGVuZGVudCBwdWJsaWNhdGlvbi5cbiAgICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbiAgICBpZiAoc291cmNlICE9PSBudWxsKSBoYW5kbGVFcnJvcihlcnJvciwgcGhhc2UsIHNvdXJjZSA/PyBvd25lcik7XG4gICAgcmV0dXJuO1xuICB9XG4gIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb3duZWRDb21wdXRhdGlvbjxUPihvd25lcjogQ29tcG9uZW50LCBmbjogKCkgPT4gVCkge1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoZmFpbHVyZXMgJiYgIWZhaWx1cmVzLmhhcyhlcnJvcikpIGZhaWx1cmVzLnNldChlcnJvciwgb3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9O1xufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciwgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IG9ic2VydmUsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCB1cGRhdGUgPSAobmV4dDogdHlwZW9mIHN0YXRlLnZhbHVlKSA9PiBwdWJsaXNoKG93bmVyLCBcIndhdGNoZXJcIiwgKCkgPT4geyBzdGF0ZS52YWx1ZSA9IG5leHQ7IH0pO1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHVwZGF0ZSh7IHZhbHVlOiBzdGF0ZS5wZWVrKCkudmFsdWUsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICB9KTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIHZvaWQgcmV2aXNpb24udmFsdWU7XG4gICAgY29uc3QgcHJpb3IgPSBjdXJyZW50O1xuICAgIC8vIER1cmluZyBhYm9ydCBjYWxsYmFja3MgY2FuY2VsKCkgc3RpbGwgcmVmZXJzIHRvIHRoZSBvbGQgcmVxdWVzdC4gSWZcbiAgICAvLyBpdCBhYm9ydGVkIHRoZSByZXBsYWNlbWVudCwgbG9hZCB3b3VsZCBuZXZlciByZS1yZWFkIGl0cyBkZXBlbmRlbmNpZXMuXG4gICAgaWYgKHByaW9yKSB1bnRyYWNrZWQoKCkgPT4gcHJpb3IuYWJvcnQoKSk7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQgPSBuZXcgUmVxdWVzdDxUPigpO1xuICAgIGNvbnN0IHByZXZpb3VzID0gc3RhdGUucGVlaygpLnZhbHVlO1xuICAgIHVwZGF0ZSh7IHZhbHVlOiBwcmV2aW91cywgbG9hZGluZzogdHJ1ZSB9KTtcbiAgICBpZiAoIXJlcXVlc3QuY29udHJvbGxlcikgcmV0dXJuO1xuICAgIHJlcXVlc3QuY29tbWl0ID0gcmVzdWx0ID0+IHVwZGF0ZSh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIGFib3J0KTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIG9uQWJvcnQoYWJvcnQsIGRpc3Bvc2UpO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwgb3duZWRDb21wdXRhdGlvbiB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZnVuY3Rpb24gcmVwb3J0V2F0Y2hlcihvd25lcjogQ29tcG9uZW50LCBlcnJvcjogdW5rbm93bikge1xuICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcikpO1xufVxuXG4vLyBTaGFyZWQgc2lnbmFscyBjYW4gYmUgd3JpdHRlbiBieSBhbm90aGVyIGFwcGxpY2F0aW9uLiBSZXBvcnQgZmFpbHVyZXMgdG9cbi8vIHRoZSBvYnNlcnZlcidzIG93bmVyLCBpbmNsdWRpbmcgcmVqZWN0aW9ucyBhZnRlciB0aGUgaW5pdGlhdGluZyBldmVudCBlbmRzLlxuZnVuY3Rpb24gb3duZWRDYWxsYmFjazxBcmdzIGV4dGVuZHMgdW5rbm93bltdPihvd25lcjogQ29tcG9uZW50LCBmbjogKC4uLmFyZ3M6IEFyZ3MpID0+IHVua25vd24pIHtcbiAgY29uc3QgcmVwb3J0ID0gcmVwb3J0V2F0Y2hlci5iaW5kKG51bGwsIG93bmVyKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHJlc3VsdCkgdW50cmFja2VkKCgpID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBvd25lciwgcmVwb3J0KSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICB9XG4gIH07XG59XG5cbi8vIE1vc3QgcHJvcHMgYXJlIHNuYXBzaG90cy4gT25seSByZXVzZWQgaG9zdHMgd2l0aCBjb21wb25lbnQtb3duZWRcbi8vIG9ic2VydmVycyBuZWVkIHRvIHRyYWNrIHJlcGxhY2VtZW50IG9mIGluZGl2aWR1YWwgYXJndW1lbnQgdmFsdWVzLlxuZnVuY3Rpb24gbGlmZXRpbWUob3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBhcmdzID0gb3duZXIuYXJncztcbiAgaWYgKGtleWVkQXJncy5nZXQoYXJncykgPT09IGZhbHNlKSB7XG4gICAga2V5ZWRBcmdzLnNldChhcmdzLCB0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhhcmdzKSkge1xuICAgICAgY29uc3Qgc2xvdCA9IHNpZ25hbChhcmdzW2tleV0pO1xuICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFyZ3MsIGtleSwge1xuICAgICAgICBnZXQ6ICgpID0+IHNsb3QudmFsdWUsXG4gICAgICAgIHNldDogdmFsdWUgPT4geyBzbG90LnZhbHVlID0gdmFsdWU7IH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG93bmVyLiRhYm9ydENvbnRyb2xsZXI7XG59XG5cbmludGVyZmFjZSBDb21wb25lbnRBcmdzPFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgYXJnczogVEFyZ3M7XG4gICRhYm9ydENvbnRyb2xsZXI/OiBBYm9ydENvbnRyb2xsZXI7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29tcG9uZW50PFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgc3RhdGljIHRlbXBsYXRlPzogc3RyaW5nO1xuICBhcmdzOiBUQXJncztcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG4gICRhYm9ydENvbnRyb2xsZXI6IEFib3J0Q29udHJvbGxlcjtcbiAgJHJlbmRlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJvcHM/OiBDb21wb25lbnRBcmdzPFRBcmdzPikge1xuICAgIHRoaXMuJGFib3J0Q29udHJvbGxlciA9IHByb3BzPy4kYWJvcnRDb250cm9sbGVyID8/IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0aGlzLmFyZ3MgPSBwcm9wcz8uYXJncyA/PyB7fSBhcyBUQXJncztcbiAgICBpZiAocHJvcHM/LnJlZikge1xuICAgICAgdGhpcy5yZWYgPSBwcm9wcy5yZWY7XG4gICAgICBjb25zdCBzY29wZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIGFueSkuJHNjb3BlO1xuICAgICAgaWYgKHNjb3BlICE9PSB1bmRlZmluZWQgJiYgdGhpcy5yZWYgaW5zdGFuY2VvZiBFbGVtZW50KSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbCh0aGlzLnJlZiwgXCJkYXRhLWstc2NvcGVcIiwgc2NvcGUpO1xuICAgIH1cbiAgICBpZiAocHJvcHM/LnRyYW5zcGlsZXIpIHtcbiAgICAgIHRoaXMudHJhbnNwaWxlciA9IHByb3BzLnRyYW5zcGlsZXI7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSByZWFjdGl2ZSBlZmZlY3QgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBSdW5zIGltbWVkaWF0ZWx5IGFuZCByZS1ydW5zIHdoZW4gYW55IHNpZ25hbCBkZXBlbmRlbmN5IGNoYW5nZXMuXG4gICAqL1xuICBlZmZlY3QoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICByYXdFZmZlY3Qob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBXYXRjaGVzIGEgc3BlY2lmaWMgc2lnbmFsIGZvciBjaGFuZ2VzLlxuICAgKiBEb2VzIE5PVCBydW4gaW1tZWRpYXRlbHkuXG4gICAqL1xuICB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4pOiB2b2lkIHtcbiAgICBzaWcub25DaGFuZ2Uob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIHRoaXMuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKG93bmVkQ29tcHV0YXRpb24odGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgdHlwZSB7IFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG4vLyBBbiBpbmRlcGVuZGVudGx5IG1vdW50ZWQgYXBwIG93bnMgaXRzIGNoaWxkcmVuLiBUaGUgZW5jbG9zaW5nIGtleWVkIHJvd1xuLy8gc3RpbGwgb3ducyBhbnkgYmluZGluZ3MgaXQgaW5zdGFsbGVkIG9uIHRoZSBob3N0IGl0c2VsZi5cbmV4cG9ydCBjb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuaW50ZXJmYWNlIEJpbmRpbmdzIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmNvbnN0IGZvcm0gPSAvKiBAX19QVVJFX18gKi8gU3ltYm9sLmZvcihcImthc3Blci5iaW5kaW5nc1wiKTtcbmNvbnN0IG5vZGVOYW1lID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5vZGVOYW1lXCIpO1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlLCBCaW5kaW5ncyB7XG4gIFtmb3JtXT86IEJpbmRpbmdzO1xufVxuXG4vLyBBIG5hbWVkIGNvbnRyb2wgY2FuIGhpZGUgZXZlbiBhbiBvd24gcHJvcGVydHkgb24gaXRzIGZvcm0uIE9ubHkgZm9ybXNcbi8vIG5lZWQgYSBzZXBhcmF0ZSByZWNvcmQuIFNoYXJlIGl0cyBrZXkgd2l0aCBob3QgcmVsb2FkIGFuZCBvdGhlciBjb3BpZXMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3NGb3Iobm9kZTogQm91bmROb2RlKTogQmluZGluZ3Mge1xuICBpZiAobm9kZU5hbWUobm9kZSkgIT09IFwiRk9STVwiKSByZXR1cm4gbm9kZTtcbiAgaWYgKCFub2RlW2Zvcm1dKSB7XG4gICAgLy8gUmV1c2UgYW4gZWFybGllciBydW50aW1lJ3MgYmluZGluZ3MuIFdoZW4gaXQgdGVhcnMgZG93biBhIG5ld2VyXG4gICAgLy8gZm9ybSBpdCBjYW4gaW52b2tlIHRoaXMgb25lIGRpc3Bvc2VyIHdpdGhvdXQgcmV0YWluaW5nIGl0cyBvd25lci5cbiAgICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCB8fCBBcnJheS5pc0FycmF5KG5vZGUuJGthc3BlckVmZmVjdHMpIHx8IG5vZGUuJGthc3Blckluc3RhbmNlPy5yZWYgPT09IG5vZGUpIHJldHVybiBub2RlO1xuICAgIG5vZGVbZm9ybV0gPSB7fTtcbiAgICBpZiAoIW5vZGUuJGthc3BlckVmZmVjdHMpIG5vZGUuJGthc3BlckVmZmVjdHMgPSBbKCkgPT4gZGVzdHJveU5vZGUobm9kZSldO1xuICB9XG4gIHJldHVybiBub2RlW2Zvcm1dO1xufVxuXG4vLyBBIGZvcm0gY29udHJvbCBuYW1lZCBhZnRlciBhIERPTSBwcm9wZXJ0eSBzaGFkb3dzIHRoZSBuYXRpdmUgZ2V0dGVyLlxuZnVuY3Rpb24gbmF0aXZlPEsgZXh0ZW5kcyBrZXlvZiBOb2RlPihrZXk6IEspIHtcbiAgbGV0IGdldDogKCkgPT4gTm9kZVtLXTtcbiAgcmV0dXJuIChub2RlOiBOb2RlKTogTm9kZVtLXSA9PiAoZ2V0ID8/PSBkZXNjcmlwdG9yKE5vZGUucHJvdG90eXBlLCBrZXkpLmdldCkuY2FsbChub2RlKTtcbn1cblxuZXhwb3J0IGNvbnN0IG5leHRTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5leHRTaWJsaW5nXCIpO1xuZXhwb3J0IGNvbnN0IGZpcnN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiZmlyc3RDaGlsZFwiKTtcbmV4cG9ydCBjb25zdCBwYXJlbnROb2RlID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInBhcmVudE5vZGVcIik7XG5jb25zdCBsYXN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibGFzdENoaWxkXCIpO1xuY29uc3QgcHJldmlvdXNTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInByZXZpb3VzU2libGluZ1wiKTtcbmV4cG9ydCBjb25zdCBjaGlsZE5vZGVzID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImNoaWxkTm9kZXNcIik7XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm4gc3RvcCgpO1xuICBpZiAoZWZmZWN0cykgZWZmZWN0cy5wdXNoKHN0b3ApO1xuICBlbHNlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaE5vZGUobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UgJiYgYmluZGluZ3MuJGthc3BlclJlZnJlc2gpIHtcbiAgICBwdWJsaXNoKGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSwgXCJyZW5kZXJcIiwgKCkgPT4gcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSwgYmluZGluZ3MpO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoQmluZGluZ3Mobm9kZTogQm91bmROb2RlLCBiaW5kaW5nczogQmluZGluZ3MpIHtcbiAgYmluZGluZ3MuJGthc3BlclJlZnJlc2g/LigpO1xuICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cz8uZm9yRWFjaChzdG9wID0+IHN0b3AucnVuPy4oKSk7XG4gIGlmICghbW91bnRzLmhhcyhub2RlKSkgcmVmcmVzaENoaWxkcmVuKGZpcnN0Q2hpbGQobm9kZSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENoaWxkcmVuKGNoaWxkOiBCb3VuZE5vZGUgfCBudWxsLCBlbmQ/OiBOb2RlKSB7XG4gIHdoaWxlIChjaGlsZCAmJiBjaGlsZCAhPT0gZW5kKSB7XG4gICAgLy8gVGhlIHN0cnVjdHVyYWwgZWZmZWN0IHJlZnJlc2hlcyBpdHMgb3duIHJhbmdlLiBWaXNpdGluZyBpdCBoZXJlIHRvb1xuICAgIC8vIHdvdWxkIHJ1biBiaW5kaW5ncyB3aXRoIHN0YWxlIGxvb3AgdmFyaWFibGVzIGJlZm9yZSByZWNvbmNpbGlhdGlvbi5cbiAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNoaWxkKTtcbiAgICBjb25zdCBuZXh0ID0gbmV4dFNpYmxpbmcoYmluZGluZ3MuJGthc3BlckVuZCA/PyBjaGlsZCk7XG4gICAgcmVmcmVzaE5vZGUoY2hpbGQsIGJpbmRpbmdzKTtcbiAgICBjaGlsZCA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBCb3VuZE5vZGUsIGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSkpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZTtcbiAgaW5zdGFuY2UuJHJlbmRlciA9IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uRGVzdHJveVwiKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBhYm9ydE93bmVyKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG59XG5cbi8vIE5hbWVkIGZvcm0gY29udHJvbHMgY2FuIHNoYWRvdyBtZXRob2RzIG9uIHRoZWlyIHBhcmVudC5cbmV4cG9ydCBmdW5jdGlvbiBkZXRhY2gobm9kZTogTm9kZSwgZXhwZWN0ZWQ/OiBOb2RlKSB7XG4gIGNvbnN0IHBhcmVudCA9IHBhcmVudE5vZGUobm9kZSk7XG4gIGlmIChwYXJlbnQgJiYgKGV4cGVjdGVkID09PSB1bmRlZmluZWQgfHwgcGFyZW50ID09PSBleHBlY3RlZCkpIE5vZGUucHJvdG90eXBlLnJlbW92ZUNoaWxkLmNhbGwocGFyZW50LCBub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbW92ZU5vZGUobm9kZTogTm9kZSkge1xuICBkZXN0cm95Tm9kZShub2RlKTtcbiAgZGV0YWNoKG5vZGUpO1xufVxuXG4vLyBLZWVwIGRpc3Bvc2VkIG5vZGVzIHJlc2VydmVkIHRocm91Z2ggZXZlcnkgc2libGluZyBob29rLiBBIGNhbGxlciBjYW5cbi8vIGV4cGxpY2l0bHkgcmV1c2UgdGhlIGNvbnRhaW5lciBhZ2FpbiBvbmNlIHRoaXMgdGVhcmRvd24gaGFzIGZpbmlzaGVkLlxuZXhwb3J0IGNvbnN0IHJldGlyaW5nOiBOb2RlW10gPSBbXTtcblxuLy8gU25hcHNob3Qgc2libGluZ3MgYmVmb3JlIGFueSBob29rIGNhbiBtdXRhdGUgdGhlIGxpdmUgTm9kZUxpc3QuIFN0YWNrXG4vLyB0aGVtIGluIHJldmVyc2Ugc28gZGlzcG9zYWwgdmlzaXRzIGVhY2ggc3VidHJlZSBpbiBkb2N1bWVudCBvcmRlci5cbmZ1bmN0aW9uIHB1c2hOb2RlcyhzdGFjazogQm91bmROb2RlW10sIG5vZGVzOiBBcnJheUxpa2U8Qm91bmROb2RlPikge1xuICBmb3IgKGxldCBpID0gbm9kZXMubGVuZ3RoOyBpOykgc3RhY2sucHVzaChub2Rlc1stLWldKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2Rlcyhub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgY29uc3Qgc3RhcnQgPSByZXRpcmluZy5sZW5ndGg7XG4gIGNvbnN0IHN0YWNrOiBCb3VuZE5vZGVbXSA9IFtdO1xuICBwdXNoTm9kZXMoc3RhY2ssIG5vZGVzKTtcbiAgdHJ5IHtcbiAgICB3aGlsZSAoc3RhY2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBub2RlID0gc3RhY2sucG9wKCkhO1xuICAgICAgcmV0aXJpbmcucHVzaChub2RlKTtcbiAgICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSk7XG4gICAgICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gICAgICAvLyBBIGxlZ2FjeSBydW50aW1lIGNsZWFycyB0aGUgc3RyaW5nIG1hcmtlciB3aGVuIGl0IHJlY2xhaW1zIGEgZm9ybS5cbiAgICAgIC8vIEluIHRoYXQgY2FzZSBpdHMgbmV3IGRlc2NlbmRhbnRzIHN0aWxsIG5lZWQgYSB2aXNpdC5cbiAgICAgIGlmIChlZmZlY3RzID09PSBudWxsICYmIG5vZGUuJGthc3BlckVmZmVjdHMgIT09IHVuZGVmaW5lZCkgY29udGludWU7XG4gICAgICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gICAgICAvLyBOYW1lZCBjb250cm9scyBjYW4gc2lsZW50bHkgbWFzayBhIHN1Y2Nlc3NmdWwgd3JpdGUuIEtlZXAgdGhlIHN5bWJvbC5cbiAgICAgIGlmIChiaW5kaW5ncyAhPT0gbm9kZSkgUmVmbGVjdC5zZXQobm9kZSwgXCIka2FzcGVyRWZmZWN0c1wiLCBudWxsKTtcbiAgICAgIC8vIFNuYXBzaG90IGRlc2NlbmRhbnRzIGJlZm9yZSBpbnZva2luZyBob29rcywgd2l0aG91dCBtYXRlcmlhbGl6aW5nIGFcbiAgICAgIC8vIGxpdmUgTm9kZUxpc3QgZm9yIGVhY2ggZWxlbWVudCBpbiB0aGUgcmV0aXJpbmcgc3VidHJlZS5cbiAgICAgIGZvciAobGV0IGNoaWxkID0gbGFzdENoaWxkKG5vZGUpOyBjaGlsZDsgY2hpbGQgPSBwcmV2aW91c1NpYmxpbmcoY2hpbGQpKSBzdGFjay5wdXNoKGNoaWxkKTtcbiAgICAgIGRlc3Ryb3lJbnN0YW5jZShub2RlLCBiaW5kaW5ncyk7XG4gICAgICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFbmQpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRW5kO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICByZXRpcmluZy5sZW5ndGggPSBzdGFydDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCkge1xuICBkZXN0cm95Tm9kZXMoY2hpbGROb2Rlcyhjb250YWluZXIpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBkZXN0cm95Tm9kZXMoW25vZGVdKTtcbn1cblxuLy8gS2VlcCBEb2N1bWVudEZyYWdtZW50IGFuZCBTaGFkb3dSb290IG1ldGhvZHMgb24gdGhlaXIgb3duIHJlY2VpdmVyLlxuZXhwb3J0IGZ1bmN0aW9uIHBhcmVudE1ldGhvZHMobm9kZTogTm9kZSkge1xuICByZXR1cm4gKFwidGFnTmFtZVwiIGluIG5vZGUgPyBFbGVtZW50LnByb3RvdHlwZSA6IG5vZGUpIGFzIFBhcmVudE5vZGUgJiB7XG4gICAgbW92ZUJlZm9yZT8oY2hpbGQ6IE5vZGUsIGJlZm9yZTogTm9kZSB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCwgLi4ubm9kZXM6IE5vZGVbXSkge1xuICBwYXJlbnRNZXRob2RzKGNvbnRhaW5lcikucmVwbGFjZUNoaWxkcmVuLmFwcGx5KGNvbnRhaW5lciwgbm9kZXMpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2ssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIFRhc2sgPSAoKSA9PiB2b2lkO1xuXG50eXBlIFRhc2tzID0gTWFwPG9iamVjdCwgVGFzayB8IG51bGw+O1xuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgVGFza3M+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5leHBvcnQgbGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgLy8gRGVsZXRlIGVhY2ggYnVja2V0IGJlZm9yZSBydW5uaW5nIGl0LiBBIGhvb2sgbWF5IGVucXVldWUgYW5vdGhlciB1cGRhdGVcbiAgLy8gZm9yIHRoaXMgY29tcG9uZW50LCB3aGljaCBtdXN0IGZpbmlzaCBiZWZvcmUgbmV4dFRpY2sgcmVzb2x2ZXMuXG4gIGNvbnN0IHBhc3NlcyA9IG5ldyBNYXA8Q29tcG9uZW50LCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgW2luc3RhbmNlLCB0YXNrc10gb2YgcXVldWUpIHtcbiAgICBxdWV1ZS5kZWxldGUoaW5zdGFuY2UpO1xuICAgIGNvbnN0IGNvdW50ID0gKHBhc3Nlcy5nZXQoaW5zdGFuY2UpID8/IDApICsgMTtcbiAgICBwYXNzZXMuc2V0KGluc3RhbmNlLCBjb3VudCk7XG4gICAgaWYgKGNvdW50ID4gMTAwKSB7XG4gICAgICBpZiAoY291bnQgPT09IDEwMSkgaGFuZGxlRXJyb3IobmV3IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIiksIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBjb250aW51ZTtcbiAgICAgIHVwZGF0aW5nID0gaW5zdGFuY2U7XG4gICAgICBjdXJyZW50VGFza3MgPSB0YXNrcztcbiAgICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25DaGFuZ2VzXCIpO1xuICAgICAgZm9yIChjb25zdCBbYmluZGluZywgdGFza10gb2YgdGFza3MpIHtcbiAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgLy8gQSBudWxsIGVudHJ5IG1hcmtzIGEgY29uc3VtZWQgYmluZGluZy4gUmVwbGFjaW5nIGFuIGV4aXN0aW5nXG4gICAgICAgIC8vIE1hcCB2YWx1ZSBkb2VzIG5vdCBjaGFuZ2UgaXRlcmF0aW9uIG9yZGVyLlxuICAgICAgICB0YXNrcy5zZXQoYmluZGluZywgbnVsbCk7XG4gICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgcnVuVGFzayhpbnN0YW5jZSwgXCJvblJlbmRlclwiKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gRXZlbiBhIHRocm93aW5nIGxpZmVjeWNsZSBwcm9wZXJ0eSBtdXN0IG5vdCBzdHJhbmQgdGhlIHJlc3Qgb2YgdGhlIHF1ZXVlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuICBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuXG4gIGZvciAoY29uc3QgY2Igb2YgbmV4dFRpY2tDYWxsYmFja3Muc3BsaWNlKDApKSBydW5UYXNrKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICAvLyBEaXJlY3QgdmlzaXRvciBjYWxscyBtYXkgaGF2ZSBubyBjb21wb25lbnQgdG8gc2NoZWR1bGUuXG4gIGlmIChzeW5jTW91bnQgfHwgIWluc3RhbmNlKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIGN1cnJlbnRUYXNrcy5nZXQoYmluZGluZykgIT09IG51bGwpIHtcbiAgICBjdXJyZW50VGFza3Muc2V0KGJpbmRpbmcsIHRhc2spO1xuICAgIHJldHVybjtcbiAgfVxuICBsZXQgcGVuZGluZyA9IHF1ZXVlLmdldChpbnN0YW5jZSk7XG4gIGlmICghcGVuZGluZykgcXVldWUuc2V0KGluc3RhbmNlLCBwZW5kaW5nID0gbmV3IE1hcCgpKTtcbiAgcGVuZGluZy5zZXQoYmluZGluZyA/PyB7fSwgdGFzayk7XG5cbiAgc2NoZWR1bGUoKTtcbn1cblxuLy8gRE9NIHdyaXRlcyB0aGF0IGRlcGVuZCBvbiB0aGUgZmluYWwgY2hpbGQgbGlzdCAoc3VjaCBhcyBzZWxlY3Rpb24pXG4vLyBtdXN0IGZpbmlzaCBiZWZvcmUgb25SZW5kZXIsIGV2ZW4gd2hlbiBvcHRpb24gdXBkYXRlcyBlbnF1ZXVlIG1vcmUgd29yay5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZUNvbW1pdChpbnN0YW5jZTogQ29tcG9uZW50LCBrZXk6IG9iamVjdCwgdGFzazogVGFzaykge1xuICBpZiAoc3luY01vdW50KSB0YXNrKCk7XG4gIGVsc2UgaWYgKHVwZGF0aW5nID09PSBpbnN0YW5jZSkgKGNvbW1pdHMgPz89IG5ldyBNYXAoKSkuc2V0KGtleSwgdGFzayk7XG4gIGVsc2UgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBrZXksIHRhc2spLCBrZXkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQZW5kaW5nKGluc3RhbmNlOiBDb21wb25lbnQsIGJpbmRpbmc6IG9iamVjdCkge1xuICAvLyBDb25zdWx0IHRoZSBhY3R1YWwgcXVldWVzIHNvIGRyb3BwZWQgd29yayBjYW5ub3QgYmxvY2sgZnV0dXJlIHJlbmRlcnMuXG4gIHJldHVybiAhIShjdXJyZW50VGFza3M/LmdldChiaW5kaW5nKSB8fCBxdWV1ZS5nZXQoaW5zdGFuY2UpPy5oYXMoYmluZGluZykpO1xufVxuXG4vLyBOZXN0ZWQgY29tcG9uZW50cyBzaGFyZSB0aGUgaW5pdGlhbCBzeW5jaHJvbm91cyByZW5kZXIuIEEgbnVsbCBtb3VudFxuLy8gcmVzdG9yZXMgbm9ybWFsIHNjaGVkdWxpbmcgZm9yIGVmZmVjdHMgY3JlYXRlZCBvdXRzaWRlIHRoYXQgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIGluTW91bnQoZm46ICgpID0+IHZvaWQsIG1vdW50OiBvYmplY3QgfCBudWxsID0ge30pIHtcbiAgY29uc3QgcHJldiA9IHN5bmNNb3VudDtcbiAgc3luY01vdW50ID0gbW91bnQ7XG4gIHRyeSB7IGZuKCk7IH0gZmluYWxseSB7IHN5bmNNb3VudCA9IHByZXY7IH1cbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgcHJvbWlzZSB0aGF0IHJlc29sdmVzIGFmdGVyIHRoZSBuZXh0IGZyYW1ld29yayB1cGRhdGUgY3ljbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljaygpOiBQcm9taXNlPHZvaWQ+O1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiOiBUYXNrKTogdm9pZDtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYj86IFRhc2spOiBQcm9taXNlPHZvaWQ+IHwgdm9pZCB7XG4gIGlmICghY2IpIHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPihyZXNvbHZlID0+IG5leHRUaWNrKHJlc29sdmUpKTtcbiAgbmV4dFRpY2tDYWxsYmFja3MucHVzaChjYik7XG4gIHNjaGVkdWxlKCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIHF1ZXVlQ29tbWl0IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuY29uc3QgdXBkYXRlcyA9IG5ldyBXZWFrTWFwPE5vZGUsICgpID0+IHZvaWQ+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jQ29udHJvbChlbGVtZW50OiBOb2RlKSB7XG4gIHVwZGF0ZXMuZ2V0KGVsZW1lbnQpPy4oKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZhbHVlQ2hhbmdlZChlbGVtZW50OiBFbGVtZW50LCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gIGVsc2Ugb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2hDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHN5bmM6ICgpID0+IHZvaWQsIGZhbGxiYWNrID0gZmFsc2UpIHtcbiAgaWYgKGZhbGxiYWNrICYmIHVwZGF0ZXMuaGFzKGVsZW1lbnQpKSByZXR1cm47XG4gIHVwZGF0ZXMuc2V0KGVsZW1lbnQsIHN5bmMpO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB1cGRhdGVzLmRlbGV0ZShlbGVtZW50KSk7XG59XG5cbi8vIE1hcmsgc2VsZWN0IGRlc2NlbmRhbnRzIG9uY2UuIFVucmVsYXRlZCB0ZXh0IGFuZCBzdHJ1Y3R1cmFsIHVwZGF0ZXNcbi8vIHNob3VsZCBub3Qgd2FsayB0aGUgZW50aXJlIERPTSBhbmNlc3RyeSBsb29raW5nIGZvciBhIHNlbGVjdC5cbmV4cG9ydCBjb25zdCBzZWxlY3Rpb24gPSBuZXcgV2Vha1NldDxOb2RlPigpO1xuXG4vLyBSZWFwcGx5IHRoZSBtb2RlbCBvbmNlIHRoZSBvcHRpb24gbGlzdCwgbGFiZWxzIGFuZCB2YWx1ZXMgaGF2ZSBzZXR0bGVkLlxuLy8gSW5pdGlhbCBtb3VudGluZyBhbHJlYWR5IHNldHMgdGhlIHZhbHVlIGFmdGVyIHJlbmRlcmluZyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBvcHRpb25zQ2hhbmdlZChwYXJlbnQ6IE5vZGUsIGluc3RhbmNlPzogQ29tcG9uZW50KSB7XG4gIGlmICghc2VsZWN0aW9uLmhhcyhwYXJlbnQpIHx8IChpbnN0YW5jZSAmJiBzeW5jTW91bnQpKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAoIWluc3RhbmNlKSBzeW5jQ29udHJvbChzZWxlY3QpO1xuICBlbHNlIGlmICh1cGRhdGVzLmhhcyhzZWxlY3QpKSBxdWV1ZUNvbW1pdChpbnN0YW5jZSwgc2VsZWN0LCAoKSA9PiBzeW5jQ29udHJvbChzZWxlY3QpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbnRyb2xWYWx1ZShlbGVtZW50OiBIVE1MSW5wdXRFbGVtZW50IHwgSFRNTFRleHRBcmVhRWxlbWVudCB8IEhUTUxTZWxlY3RFbGVtZW50LCB2YWx1ZTogdW5rbm93bikge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcbiAgICBjb25zdCBzZWxlY3RlZCA9IG5ldyBTZXQodmFsdWUpO1xuICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkgb3B0aW9uLnNlbGVjdGVkID0gc2VsZWN0ZWQuaGFzKG9wdGlvbi52YWx1ZSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgbmV4dCA9IFN0cmluZyh2YWx1ZSA/PyBcIlwiKTtcbiAgICBpZiAoZWxlbWVudC50eXBlID09PSBcImZpbGVcIiAmJiBuZXh0KSByZXR1cm47XG4gICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBlbGVtZW50LnZhbHVlICE9PSBuZXh0KSBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZENvbnRyb2woZWxlbWVudDogTm9kZSwgcmVhZDogKCkgPT4gdW5rbm93biwgb2JzZXJ2ZTogKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGlucHV0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGNvbnN0IHNlbGVjdCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudDtcbiAgaWYgKCghaW5wdXQgJiYgIXNlbGVjdCAmJiAhKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSkgfHwgZWxlbWVudC50eXBlID09PSBcImZpbGVcIikge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgb2JzZXJ2ZSgoKSA9PiB7XG4gICAgLy8gQSBmYWlsZWQgZXhwcmVzc2lvbiBtdXN0IG5vdCBsZWF2ZSBhIHN0YWxlIG9yIG5vbi1zaWduYWwgd3JpdGUgdGFyZ2V0LlxuICAgIHRhcmdldCA9IHVuZGVmaW5lZDtcbiAgICBjb25zdCBuZXh0ID0gcmVhZCgpO1xuICAgIGlmICghKG5leHQgaW5zdGFuY2VvZiBTaWduYWwpIHx8ICFuZXh0LndyaXRhYmxlKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCBleHBlY3RzIGEgd3JpdGFibGUgc2lnbmFsLiBVc2UgQGJpbmQ9XFxcIm5hbWVcXFwiIGluc3RlYWQgb2YgbmFtZS52YWx1ZVwiKTtcbiAgICB9XG4gICAgdGFyZ2V0ID0gbmV4dDtcbiAgICBzeW5jKHRhcmdldC52YWx1ZSk7XG4gIH0pKTtcbiAgaWYgKHNlbGVjdCB8fCAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpKSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHsgaWYgKHRhcmdldCkgc3luYyh0YXJnZXQucGVlaygpKTsgfSk7XG4gIH1cbiAgY29uc3QgdXBkYXRlID0gKGV2ZW50OiBFdmVudCkgPT4ge1xuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uc3RhcnRcIikge1xuICAgICAgY29tcG9zaW5nID0gdHJ1ZTtcbiAgICAgIGluaXRpYWwgPSB0YXJnZXQ7XG4gICAgfVxuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uZW5kXCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IGZhbHNlO1xuICAgICAgY29uc3QgY2hhbmdlZCA9IGluaXRpYWwgIT09IHRhcmdldDtcbiAgICAgIGluaXRpYWwgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY2hhbmdlZCAmJiB0YXJnZXQpIHJldHVybiBzeW5jKHRhcmdldC5wZWVrKCkpO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCB8fCBjb21wb3NpbmcgfHwgKGV2ZW50IGFzIElucHV0RXZlbnQpLmlzQ29tcG9zaW5nKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiICYmICFlbGVtZW50LmNoZWNrZWQpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQuY2hlY2tlZDtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBbXCJudW1iZXJcIiwgXCJyYW5nZVwiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlID09PSBcIlwiID8gbnVsbCA6IE51bWJlcihlbGVtZW50LnZhbHVlKTtcbiAgICBlbHNlIGlmIChzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSkgdGFyZ2V0LnZhbHVlID0gQXJyYXkuZnJvbShlbGVtZW50LnNlbGVjdGVkT3B0aW9ucywgb3B0aW9uID0+IG9wdGlvbi52YWx1ZSk7XG4gICAgZWxzZSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlO1xuICB9O1xuICBjb25zdCBldmVudHMgPSBzZWxlY3QgfHwgKGlucHV0ICYmIFtcImNoZWNrYm94XCIsIFwicmFkaW9cIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSlcbiAgICA/IFtcImNoYW5nZVwiXSA6IFtcImlucHV0XCIsIFwiY29tcG9zaXRpb25zdGFydFwiLCBcImNvbXBvc2l0aW9uZW5kXCJdO1xuICBmb3IgKGNvbnN0IG5hbWUgb2YgZXZlbnRzKSB7XG4gICAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gZWxlbWVudC5yZW1vdmVFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSkpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBvcHRpb25zQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgbW91bnRzLCByZXRpcmluZywgZGVzdHJveUNoaWxkcmVuLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIERpZmZlcmVudCBhcHBzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBzYW1lIHJvb3QgZHVyaW5nIGNvbnN0cnVjdGlvblxuLy8gb3IgdGVhcmRvd24uIE9ubHkgdGhlIGxhdGVzdCBtb3VudCBtYXkgcmVwbGFjZSBpdHMgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKHJldGlyaW5nLmluY2x1ZGVzKGNvbnRhaW5lcikpIHJldHVybjtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihjb250YWluZXIpO1xuICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG4vLyBIb29rcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgbGl2ZSBwYXJlbnQgd2hpbGUgY2hpbGRyZW4gcmV0aXJlLlxuLy8gT25seSBjbGVhciB0aGUgRE9NIGlmIHRoZSBzYW1lIG1vdW50IHN0aWxsIG93bnMgaXQgYWZ0ZXIgdGVhcmRvd24uXG5leHBvcnQgZnVuY3Rpb24gY2xlYXIocmVuZGVyZXI6IFRyYW5zcGlsZXIgfCB1bmRlZmluZWQsIGNvbnRhaW5lcjogRWxlbWVudCwgc2lnbmFsPzogQWJvcnRTaWduYWwsIHJlbGVhc2UgPSBmYWxzZSkge1xuICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQoY29udGFpbmVyKTtcbiAgY29uc3Qgb3duZWQgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50ICYmICFzaWduYWw/LmFib3J0ZWQ7XG4gIGlmIChyZWxlYXNlKSBkZXN0cm95SW5zdGFuY2UoY29udGFpbmVyKTtcbiAgaWYgKG93bmVkKCkpIHtcbiAgICBpZiAocmVuZGVyZXIpIHJlbmRlcmVyLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBlbHNlIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXIpO1xuICB9XG4gIGlmIChvd25lZCgpKSB7XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgb3B0aW9uc0NoYW5nZWQoY29udGFpbmVyKTtcbiAgfVxuICByZXR1cm4gb3duZWQoKTtcbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBydW50aW1lRXJyb3IoY2F1c2U6IHVua25vd24sIG1lc3NhZ2UgPSBcIlVua25vd24gZXJyb3JcIikge1xuICBjb25zdCBlcnJvciA9IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogbWVzc2FnZSB9KTtcbiAgZXJyb3IuY2F1c2UgPSBjYXVzZTtcbiAgcmV0dXJuIGVycm9yO1xufVxuXG5mdW5jdGlvbiBkaWFnbm9zdGljKGNhdXNlOiB1bmtub3duLCB0YWc/OiBzdHJpbmcpIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgLy8gUHJlc2VydmUgaW5uZXIgbG9jYXRpb25zIHdoaWxlIGFubm90YXRpbmcgYSBmcmVzaCBjb3B5IG9mIGFcbiAgICAgIC8vIHNoYXJlZCBlcnJvci4gRm9ybWF0dGluZyBpdHMgYXJndW1lbnRzIHR3aWNlIGNvdWxkIGludm9rZSBnZXR0ZXJzLlxuICAgICAgaWYgKGNhdXNlLmRpcmVjdGl2ZSB8fCAodGFnICYmIGNhdXNlLnRhZ05hbWUpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUpO1xuICAgICAgY29weS5saW5lID0gY2F1c2UubGluZTtcbiAgICAgIGNvcHkuY29sID0gY2F1c2UuY29sO1xuICAgICAgY29weS5hcmdzID0gY2F1c2UuYXJncztcbiAgICAgIGNvcHkudGFnTmFtZSA9IGNhdXNlLnRhZ05hbWU7XG4gICAgICBjb3B5Lm1lc3NhZ2UgPSBjYXVzZS5tZXNzYWdlO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBtb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiZcbiAgICAgICAgZGVzY3JpcHRvcihlcnIuYXJncywgXCJuYW1lXCIpPy52YWx1ZTtcbiAgICAgIGlmICh0eXBlb2YgbmFtZSA9PT0gXCJzdHJpbmdcIiAmJiBuYW1lICYmIGluc3RhbmNlKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSkgJiZcbiAgICAgICAgICAgIHR5cGVvZiBkZXNjcmlwdG9yKGluc3RhbmNlLCBrZXkpPy52YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xuICAgICAgICB9KTtcbiAgICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICAgIGVyci5tZXNzYWdlICs9IFwiXFxuICBcIiArIGVyci5oaW50O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGVycjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICAgIH1cbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlbGVtZW50RXJyb3IoY2F1c2U6IHVua25vd24sIHRhZzogc3RyaW5nKSB7XG4gIHRyeSB7IHJldHVybiBkaWFnbm9zdGljKGNhdXNlLCB0YWcpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcyB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEtOb2RlLCBFbGVtZW50LCBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIEd1YXJkID0gKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcblxuZXhwb3J0IGludGVyZmFjZSBSb3V0ZUNvbmZpZyB7XG4gIHBhdGg6IHN0cmluZztcbiAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcztcbiAgZ3VhcmQ/OiBHdWFyZDtcbiAgcGFyZW50R3VhcmRzPzogcmVhZG9ubHkgR3VhcmRbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuOiBLTm9kZVtdLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcpID0+IGFueSwgcGFyZW50czogR3VhcmRbXSA9IFtdKTogUm91dGVDb25maWdbXSB7XG4gIGNvbnN0IHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuICBjb25zdCBndWFyZEZvciA9IChhdHRyOiBBdHRyaWJ1dGUpOiBHdWFyZCA9PiB7XG4gICAgY29uc3QgZ3VhcmQgPSByZXNvbHZlKGF0dHIudmFsdWUpO1xuICAgIGlmICh0eXBlb2YgZ3VhcmQgIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBgRXhwZWN0ZWQgYSBmdW5jdGlvbiBmb3IgJHthdHRyLm5hbWV9PVwiJHthdHRyLnZhbHVlfVwiYCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGd1YXJkO1xuICB9O1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgaWYgKGNoaWxkLnR5cGUgIT09IFwiZWxlbWVudFwiKSBjb250aW51ZTtcbiAgICBjb25zdCBub2RlID0gY2hpbGQgYXMgRWxlbWVudDtcbiAgICBjb25zdCBhdHRyID0gKG5hbWU6IHN0cmluZykgPT4gKG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkuZmluZChhID0+IGEubmFtZSA9PT0gbmFtZSk7XG4gICAgaWYgKG5vZGUubmFtZSA9PT0gXCJndWFyZFwiKSB7XG4gICAgICBjb25zdCBjaGVjayA9IGF0dHIoXCJAY2hlY2tcIik7XG4gICAgICBpZiAoIWNoZWNrKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8Z3VhcmQ+IHJlcXVpcmVzIEBjaGVjayBhdHRyaWJ1dGUuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCguLi50ZW1wbGF0ZVJvdXRlcyhub2RlLmNoaWxkcmVuLCByZXNvbHZlLCBbLi4ucGFyZW50cywgZ3VhcmRGb3IoY2hlY2spXSkpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlXCIpIHtcbiAgICAgIGNvbnN0IHBhdGggPSBhdHRyKFwiQHBhdGhcIiksIGNvbXBvbmVudCA9IGF0dHIoXCJAY29tcG9uZW50XCIpLCBndWFyZCA9IGF0dHIoXCJAZ3VhcmRcIik7XG4gICAgICBpZiAoIXBhdGggfHwgIWNvbXBvbmVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPHJvdXRlPiByZXF1aXJlcyBAcGF0aCBhbmQgQGNvbXBvbmVudCBhdHRyaWJ1dGVzLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goe1xuICAgICAgICBwYXRoOiBwYXRoLnZhbHVlLCBjb21wb25lbnQ6IHJlc29sdmUoY29tcG9uZW50LnZhbHVlKSxcbiAgICAgICAgcGFyZW50R3VhcmRzOiBndWFyZCA/IHBhcmVudHMgOiBwYXJlbnRzLnNsaWNlKDAsIC0xKSxcbiAgICAgICAgZ3VhcmQ6IGd1YXJkID8gZ3VhcmRGb3IoZ3VhcmQpIDogcGFyZW50c1twYXJlbnRzLmxlbmd0aCAtIDFdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiByb3V0ZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuYXZpZ2F0ZShwYXRoOiBzdHJpbmcpOiB2b2lkIHtcbiAgaGlzdG9yeS5wdXNoU3RhdGUobnVsbCwgXCJcIiwgcGF0aCk7XG4gIHdpbmRvdy5kaXNwYXRjaEV2ZW50KG5ldyBQb3BTdGF0ZUV2ZW50KFwicG9wc3RhdGVcIikpO1xufVxuXG5mdW5jdGlvbiBzZWdtZW50cyhwYXRoOiBzdHJpbmcpIHtcbiAgcmV0dXJuIHBhdGguc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1hdGNoUGF0aChwYXR0ZXJuOiBzdHJpbmcsIHBhdGhuYW1lOiBzdHJpbmcpOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IHwgbnVsbCB7XG4gIGlmIChwYXR0ZXJuID09PSBcIipcIikgcmV0dXJuIHt9O1xuICBjb25zdCBwYXR0ZXJuUGFydHMgPSBzZWdtZW50cyhwYXR0ZXJuKTtcbiAgY29uc3QgcGF0aFBhcnRzID0gc2VnbWVudHMocGF0aG5hbWUpO1xuICBpZiAocGF0dGVyblBhcnRzLmxlbmd0aCAhPT0gcGF0aFBhcnRzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdHRlcm5QYXJ0cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHBhcnQgPSBwYXR0ZXJuUGFydHNbaV07XG4gICAgaWYgKHBhcnRbMF0gPT09IFwiOlwiKSBwYXJhbXNbcGFydC5zbGljZSgxKV0gPSBwYXRoUGFydHNbaV07XG4gICAgZWxzZSBpZiAocGFydCAhPT0gcGF0aFBhcnRzW2ldKSByZXR1cm4gbnVsbDtcbiAgfVxuICByZXR1cm4gcGFyYW1zO1xufVxuXG4vLyBTdGFsbGVkIGd1YXJkcyBtYXkgb3V0bGl2ZSB0aGUgcm91dGVyLiBPbmx5IHRoaXMgZGV0YWNoZWQgdmlzaXQgc2hvdWxkXG4vLyByZW1haW4gcmVhY2hhYmxlIGZyb20gYSBndWFyZCdzIHByb21pc2UgYWZ0ZXIgY2FuY2VsbGF0aW9uLlxuY2xhc3MgVmlzaXQge1xuICBwcml2YXRlIHJvdXRlPzogUm91dGVDb25maWc7XG4gIHByaXZhdGUgcGFyZW50cz86IHJlYWRvbmx5IEd1YXJkW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByb3V0ZXI6IFJvdXRlciwgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10pIHt9XG5cbiAgY2FuY2VsKCkge1xuICAgIHRoaXMucm91dGVyID0gdGhpcy5yb3V0ZXMgPSB0aGlzLnJvdXRlID0gdGhpcy5wYXJlbnRzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgZm9sbG93KCkge1xuICAgIGNvbnN0IGN1cnJlbnQgPSAoKSA9PiAhIXRoaXMucm91dGVyICYmICF0aGlzLnJvdXRlci4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYXRobmFtZSA9IHdpbmRvdy5sb2NhdGlvbi5wYXRobmFtZTtcbiAgICAgIGxldCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz47XG4gICAgICB0aGlzLnJvdXRlID0gdGhpcy5yb3V0ZXMuZmluZChyb3V0ZSA9PiAocGFyYW1zID0gbWF0Y2hQYXRoKHJvdXRlLnBhdGgsIHBhdGhuYW1lKSkpO1xuICAgICAgaWYgKCF0aGlzLnJvdXRlIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIHRoaXMucGFyZW50cyA9IHRoaXMucm91dGUucGFyZW50R3VhcmRzO1xuICAgICAgaWYgKCFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgKHRoaXMucGFyZW50cz8ubGVuZ3RoID8/IDApOyBpKyspIHtcbiAgICAgICAgLy8gS2VlcCB0aGUgZ3VhcmQgaXRzZWxmIG91dCBvZiB0aGUgc3VzcGVuZGVkIGZyYW1lLCB0b28uXG4gICAgICAgIGlmICghYXdhaXQgUmVmbGVjdC5hcHBseSh0aGlzLnBhcmVudHNbaV0sIHVuZGVmaW5lZCwgW10pIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJvdXRlPy5ndWFyZCAmJiAhYXdhaXQgdGhpcy5yb3V0ZS5ndWFyZCgpKSByZXR1cm47XG4gICAgICBpZiAoY3VycmVudCgpICYmIHRoaXMucm91dGVyLnJlZikge1xuICAgICAgICB0aGlzLnJvdXRlci50cmFuc3BpbGVyPy5tb3VudENvbXBvbmVudCh0aGlzLnJvdXRlLmNvbXBvbmVudCwgdGhpcy5yb3V0ZXIucmVmIGFzIEhUTUxFbGVtZW50LCBwYXJhbXMsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoY3VycmVudCgpKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgdGhpcy5yb3V0ZXIpO1xuICAgIH0gZmluYWxseSB7IHRoaXMuY2FuY2VsKCk7IH1cbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUm91dGVyIGV4dGVuZHMgQ29tcG9uZW50IHtcbiAgcHJpdmF0ZSBuYXZpZ2F0aW9uPzogVmlzaXQ7XG4gIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG5cbiAgc2V0Um91dGVzKHJvdXRlczogUm91dGVDb25maWdbXSk6IHZvaWQge1xuICAgIHRoaXMucm91dGVzID0gcm91dGVzO1xuICB9XG5cbiAgb25Nb3VudCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHNpZ25hbCB9ID0gdGhpcy4kYWJvcnRDb250cm9sbGVyO1xuICAgIGlmIChzaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbmNlbCA9ICgpID0+IHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gICAgY29uc3QgZ28gPSAoKSA9PiB7XG4gICAgICBjYW5jZWwoKTtcbiAgICAgIC8vIENsYWltIHRoZSB2aXNpdCBiZWZvcmUgYW55IHJvdXRlIGdldHRlciBjYW4gcmVkaXJlY3QuXG4gICAgICB0aGlzLm5hdmlnYXRpb24gPSBuZXcgVmlzaXQodGhpcywgdGhpcy5yb3V0ZXMpO1xuICAgICAgdm9pZCB0aGlzLm5hdmlnYXRpb24uZm9sbG93KCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcInBvcHN0YXRlXCIsIGdvLCB7IHNpZ25hbDogc2lnbmFsIH0pO1xuICAgIHNpZ25hbC5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgY2FuY2VsLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgZ28oKTtcbiAgfVxuXG4gIG9uRGVzdHJveSgpIHtcbiAgICB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB2YWx1ZUNoYW5nZWQsIGNvbnRyb2xWYWx1ZSwgd2F0Y2hDb250cm9sIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcblxuZnVuY3Rpb24gc2V0KGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgaWYgKHZhbHVlID09IG51bGwpIEVsZW1lbnQucHJvdG90eXBlLnJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gIGVsc2UgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5LCB2YWx1ZSk7XG59XG5cbi8vIEEgd3JpdGVyIGJlbG9uZ3MgdG8gb25lIG1vdW50ZWQgYXR0cmlidXRlLiBLZWVwIHRoZSBvcmlnaW5hbCBtYXJrdXBcbi8vIHNlcGFyYXRlIGZyb20gdGhlIHByZXZpb3VzIGR5bmFtaWMgb3V0cHV0IHNvIHVwZGF0ZXMgY2Fubm90IGFjY3VtdWxhdGUuXG5leHBvcnQgZnVuY3Rpb24gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBuYW1lOiBzdHJpbmcsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYmFzZXMgPSBuYW1lID09PSBcImF0dHJcIiA/IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmcgfCBudWxsPigpIDogdW5kZWZpbmVkO1xuICBjb25zdCBzdHlsZSA9IG5hbWUgPT09IFwic3R5bGVcIiA/IEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5hbWUpIDogbnVsbDtcbiAgLy8gQSBtaXNzaW5nIG92ZXJyaWRlIHJlbGVhc2VzIHRoZSBzZWxlY3Rpb24uIEFuIGV4cGxpY2l0IG51bGxpc2hcbiAgLy8gdmFsdWUgc3RpbGwgY29udHJvbHMgdGhlIHNlbGVjdCBhbmQgdGFyZ2V0cyB0aGUgZW1wdHkgc3RyaW5nLlxuICBsZXQgc2VsZWN0ZWQ6IHVua25vd247XG4gIGlmICgobmFtZSA9PT0gXCJ2YWx1ZVwiIHx8IGJhc2VzKSAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4ge1xuICAgICAgaWYgKHNlbGVjdGVkICE9IG51bGwpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfSwgISFiYXNlcyk7XG4gIH1cblxuICBmdW5jdGlvbiB3cml0ZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24sIGJhc2U/OiBzdHJpbmcgfCBudWxsKSB7XG4gICAgaWYgKHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpID8gXCJmYWxzZVwiIDogbnVsbDtcbiAgICBpZiAoa2V5ID09PSBcInN0eWxlXCIpIHtcbiAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgc2V0KGVsZW1lbnQsIGtleSwgYmFzZSk7XG4gICAgICAgIGNvbnN0IGRlY2xhcmF0aW9uID0gUmVmbGVjdC5nZXQoSFRNTEVsZW1lbnQucHJvdG90eXBlLCBcInN0eWxlXCIsIGVsZW1lbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZGVjbGFyYXRpb24uc2V0UHJvcGVydHkocHJvcCwgU3RyaW5nKGNzcykpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSBpZiAoYmFzZSkgdmFsdWUgPSBiYXNlICsgXCI7IFwiICsgdmFsdWU7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09IFwiY2xhc3NcIiAmJiBiYXNlKSB7XG4gICAgICB2YWx1ZSA9IHZhbHVlID8gYmFzZSArIFwiIFwiICsgdmFsdWUgOiBiYXNlO1xuICAgIH1cblxuICAgIGlmIChrZXkgPT09IFwiY2hlY2tlZFwiICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBlbGVtZW50LmNoZWNrZWQgPSB2YWx1ZSAhPSBudWxsO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgc2VsZWN0ZWQgPSB2YWx1ZSA/PyBcIlwiO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH1cbiAgICBjb25zdCB0ZXh0ID0gdmFsdWUgPT0gbnVsbCA/IG51bGwgOiBTdHJpbmcodmFsdWUpO1xuICAgIGlmIChFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpICE9PSB0ZXh0KSBzZXQoZWxlbWVudCwga2V5LCB0ZXh0KTtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgfHwga2V5ID09PSBcIm11bHRpcGxlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG4gIH1cblxuICByZXR1cm4gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKCFiYXNlcykgcmV0dXJuIHdyaXRlKG5hbWUsIHZhbHVlLCBzdHlsZSk7XG4gICAgY29uc3QgYXR0cnMgPSB2YWx1ZSAmJiB0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIgPyB2YWx1ZSA6IHt9O1xuICAgIGZvciAoY29uc3QgW2tleSwgYmFzZV0gb2YgYmFzZXMpIHtcbiAgICAgIGlmICghZGVzY3JpcHRvcihhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIHNlbGVjdGVkID0gbnVsbDtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGVsZW1lbnQudmFsdWUgPSBlbGVtZW50LmRlZmF1bHRWYWx1ZTtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPSAtMTtcbiAgICAgICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkge1xuICAgICAgICAgICAgICBpZiAob3B0aW9uLmRlZmF1bHRTZWxlY3RlZCB8fCAoIWVsZW1lbnQubXVsdGlwbGUgJiYgZWxlbWVudC5zaXplIDw9IDEgJiZcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA8IDAgJiYgIW9wdGlvbi5kaXNhYmxlZCAmJiAhb3B0aW9uLmNsb3Nlc3QoXCJvcHRncm91cFtkaXNhYmxlZF1cIikpKSB7XG4gICAgICAgICAgICAgICAgb3B0aW9uLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrZXksIG5leHRdIG9mIE9iamVjdC5lbnRyaWVzKGF0dHJzKSkge1xuICAgICAgaWYgKC9eb24vaS50ZXN0KGtleSkpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFiYXNlcy5oYXMoa2V5KSkgYmFzZXMuc2V0KGtleSwgRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSk7XG4gICAgICB3cml0ZShrZXksIG5leHQsIGJhc2VzLmdldChrZXkpKTtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgYmluZGluZ3NGb3IsIHBhcmVudE5vZGUsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlLCB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IHdlYWssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHR5cGUgeyBSZXVzZU93bmVyIH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgbmV4dFRpY2sgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUNvbXBvbmVudChjbHM6IENvbXBvbmVudENsYXNzKSB7XG4gIHJldHVybiBuZXcgVGVtcGxhdGVQYXJzZXIoKS5wYXJzZSgoY2xzIGFzIHR5cGVvZiBDb21wb25lbnQpLnRlbXBsYXRlID8/IFwiXCIpO1xufVxuXG50eXBlIEVudHJ5ID0gQ29tcG9uZW50UmVnaXN0cnlbc3RyaW5nXTtcbnR5cGUgRmluaXNoID0gKGNsczogQ29tcG9uZW50Q2xhc3MgfCB1bmRlZmluZWQsIGZhaWx1cmU6IHVua25vd24sIHNpbGVudDogYm9vbGVhbikgPT4gdm9pZDtcbmNvbnN0IHBlbmRpbmcgPSBuZXcgV2Vha01hcDxFbnRyeSwgQXR0ZW1wdD4oKTtcblxuLy8gQSBoYW5kbGVyIGNhbiByZXdyaXRlIHRoZSBzYW1lIGxpc3QgYWZ0ZXIgZXZlcnkgcmVqZWN0aW9uLiBDb3VudCBhdHRlbXB0c1xuLy8gcmF0aGVyIHRoYW4gaG9zdHMsIGlzb2xhdGluZyBkaWZmZXJlbnQgYXBwcyBhbmQgZGlmZmVyZW50IGltcG9ydHMuIFN0b3Bcbi8vIGZlZWRpbmcgYSBsb29wIGZvciB0aGlzIHR1cm4gYnV0IGtlZXAgZWFjaCByb3cgZWxpZ2libGUgZm9yIGEgbGF0ZXIgcmV0cnkuXG5jb25zdCBmYWlsdXJlcyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBXZWFrTWFwPG9iamVjdCwgU2V0PEF0dGVtcHQ+Pj4oKTtcbmZ1bmN0aW9uIHJlcGVhdGVkKGVudHJ5OiBFbnRyeSwgb3duZXI6IG9iamVjdCwgYXR0ZW1wdDogQXR0ZW1wdCkge1xuICBsZXQgYXBwcyA9IGZhaWx1cmVzLmdldChlbnRyeSk7XG4gIGlmICghYXBwcykge1xuICAgIGZhaWx1cmVzLnNldChlbnRyeSwgYXBwcyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gZmFpbHVyZXMuZGVsZXRlKGVudHJ5KSk7XG4gIH1cbiAgbGV0IGF0dGVtcHRzID0gYXBwcy5nZXQob3duZXIpO1xuICBpZiAoIWF0dGVtcHRzKSBhcHBzLnNldChvd25lciwgYXR0ZW1wdHMgPSBuZXcgU2V0KCkpO1xuICByZXR1cm4gYXR0ZW1wdHMuYWRkKGF0dGVtcHQpLnNpemUgPiAxMDA7XG59XG5cbi8vIEEgcGVuZGluZyBpbXBvcnQgYmVsb25ncyB0byB0aGUgcmVnaXN0cnkgZW50cnkuIERldGFjaGVkIGhvc3RzIHVuc3Vic2NyaWJlXG4vLyBpbW1lZGlhdGVseSwgZXZlbiB3aGVuIHRoZSBsb2FkZXIgbmV2ZXIgc2V0dGxlcy5cbmNsYXNzIEF0dGVtcHQgZXh0ZW5kcyBNYXA8RmluaXNoLCBUcmFuc3BpbGVyPiB7XG4gIC8vIE9ubHkgbGl2ZSByZWdpc3RyeSBlbnRyaWVzIG9yIGhvc3RzIGtlZXAgdGhlIHN1YnNjcmliZXIgbWFwIHJlYWNoYWJsZS5cbiAgLy8gS2VlcCB0aGUgc3VzcGVuZGVkIGZyYW1lIHNlcGFyYXRlIGZyb20gdGhlIGhvc3QgYW5kIGl0cyByZW5kZXIgY2xvc3VyZS5cbiAgc3RhdGljIGFzeW5jIGxvYWQoZW50cnk6IEVudHJ5KSB7XG4gICAgbGV0IGNsczogQ29tcG9uZW50Q2xhc3MsIGZhaWx1cmU6IHVua25vd247XG4gICAgLy8gVGhlIHB1YmxpYyByZWdpc3RyeSBjYW4gZHJvcCBpdHMgbGFzdCByZWZlcmVuY2Ugd2hpbGUgdGhlIGltcG9ydCBpcyBwZW5kaW5nLlxuICAgIGNvbnN0IHJlZiA9IHdlYWsoZW50cnkpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXF1ZXN0ID0gKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gdW5kZWZpbmVkO1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgcmVxdWVzdDtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBlbnRyeS5ub2RlcyA9IHBhcnNlQ29tcG9uZW50KGxvYWRlZCk7XG4gICAgICBlbnRyeS5jb21wb25lbnQgPSBsb2FkZWQ7XG4gICAgICBkZWxldGUgZW50cnkubGF6eTtcbiAgICAgIGNscyA9IGxvYWRlZDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgdGhyb3cgbXVzdCBzdGlsbCBsZXQgdGhlIHBhcmVudCBmaW5pc2ggbW91bnRpbmcgZmlyc3QuXG4gICAgICBhd2FpdCB1bmRlZmluZWQ7XG4gICAgICBmYWlsdXJlID0gZXJyb3I7XG4gICAgfVxuICAgIC8vIEEgaGFuZGxlciBjYW4gbm93IHN0YXJ0IGEgbmV3IGF0dGVtcHQgd2l0aCBhIGZyZXNoIHNldCBvZiBob3N0cy5cbiAgICBjb25zdCBob3N0cyA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gICAgZm9yIChjb25zdCBbZmluaXNoLCBvd25lcl0gb2YgaG9zdHMpIGZpbmlzaChjbHMsIGZhaWx1cmUsICFjbHMgJiYgcmVwZWF0ZWQoZW50cnksIG93bmVyLCBob3N0cykpO1xuICAgIGhvc3RzLmNsZWFyKCk7XG4gIH1cbn1cblxuLy8gQSBmYWxsYmFjayBhbmQgaXRzIHJlcGxhY2VtZW50IHNoYXJlIG9uZSBob3N0LCBidXQgb25seSB0aGUgcmVzb2x2ZWRcbi8vIGNvbXBvbmVudCBjYW4gaW52YWxpZGF0ZSB0aGUgb3duaW5nIHJvdyBvbiBhIGZhaWxlZCBtb3VudC5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudExhenkoXG4gIG93bmVyOiBUcmFuc3BpbGVyLCBlbGVtZW50OiBIVE1MRWxlbWVudCAmIEJvdW5kTm9kZSwgZW50cnk6IEVudHJ5LCBzY29wZTogU2NvcGUsXG4gIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCxcbiAgcmVuZGVyOiAoY2xzOiBDb21wb25lbnRDbGFzcywgZmFsbGJhY2s6IGJvb2xlYW4sIGF0dGFjaGVkOiAoKSA9PiBib29sZWFuKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsICYmIHBhcmVudE5vZGUoZWxlbWVudCkpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICghY2xlYXIob3duZXIsIGVsZW1lbnQsIHVuZGVmaW5lZCwgdHJ1ZSkgfHwgIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgcmVuZGVyKGNscywgZmFsc2UsIGF0dGFjaGVkKTtcbiAgICAgICAgYXR0YWNoZWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgICAgZXJyb3IgPSBjYXVzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJyYW5jaCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgaWYgKCFzaWxlbnQpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICB9O1xuICBjb25zdCBjdXJyZW50ID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICBjb25zdCBob3N0cyA9IGN1cnJlbnQgPz8gbmV3IEF0dGVtcHQoKTtcbiAgaG9zdHMuc2V0KGZpbmlzaCwgb3duZXIpO1xuICBpZiAoIWN1cnJlbnQpIHtcbiAgICBwZW5kaW5nLnNldChlbnRyeSwgaG9zdHMpO1xuICAgIHZvaWQgQXR0ZW1wdC5sb2FkKGVudHJ5KTtcbiAgfVxuICB0cmFja0VmZmVjdChlbGVtZW50LCBob3N0cy5kZWxldGUuYmluZChob3N0cywgZmluaXNoKSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBpc1BlbmRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IGlzUXVldWVkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXRhY2gsIGRlc3Ryb3lOb2RlcywgbmV4dFNpYmxpbmcsIHRyYWNrRWZmZWN0LCB0eXBlIEJpbmRpbmcsIHR5cGUgQm91bmROb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgcmVuZGVyIGludG8gYSByYW5nZSBiZXR3ZWVuIGNvbW1lbnRzLCB3aGlsZVxuLy8gb3JkaW5hcnkgY2hpbGRyZW4gcmVuZGVyIGludG8gYSBET00gbm9kZS5cbmV4cG9ydCB0eXBlIFJlbmRlclBhcmVudCA9IE5vZGUgfCBCb3VuZGFyeTtcblxuLy8gTmFtZWQgY29udHJvbHMgY2FuIHNoYWRvdyBhcHBlbmRDaGlsZCBhbmQgaW5zZXJ0QmVmb3JlIG9uIGEgZm9ybS5cbmV4cG9ydCBmdW5jdGlvbiBhcHBlbmQocGFyZW50OiBSZW5kZXJQYXJlbnQsIG5vZGU6IE5vZGUpIHtcbiAgY29uc3QgYm91bmRhcnkgPSBwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeTtcbiAgY29uc3QgdGFyZ2V0ID0gYm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50O1xuICBpZiAodGFyZ2V0KSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbCh0YXJnZXQsIG5vZGUsIGJvdW5kYXJ5ID8gcGFyZW50LmVuZCA6IG51bGwpO1xufVxuXG5leHBvcnQgY2xhc3MgQm91bmRhcnkge1xuICByZWFkb25seSBzdGFydDogQ29tbWVudCAmIEJvdW5kTm9kZTtcbiAgcHJpdmF0ZSByZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBjbGVhcmluZyA9IGZhbHNlO1xuICByZWFkb25seSBlbmQ6IENvbW1lbnQ7XG5cbiAgZ2V0IGRpc3Bvc2VkKCkgeyByZXR1cm4gdGhpcy5zdGFydC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbDsgfVxuXG4gIC8vIEEgY2hpbGQgbW91bnQgY2FuIHRlYXIgZG93biB0aGUgZW50aXJlIHJhbmdlIGJlZm9yZSBzZXR1cCByZXR1cm5zLlxuICAvLyBVc2UgdGhlIG1hcmtlcidzIG5vcm1hbCBiaW5kaW5nIGxpc3QgZm9yIGJvdGggcmVmcmVzaCBhbmQgZGlzcG9zYWwuXG4gIHRyYWNrKHN0b3A6IEJpbmRpbmcpIHtcbiAgICBpZiAodGhpcy5kaXNwb3NlZCkgcmV0dXJuIHN0b3AoKTtcbiAgICB0aGlzLnN0YXJ0LiRrYXNwZXJFbmQgPSB0aGlzLmVuZDtcbiAgICB0aGlzLnJlZnJlc2ggPSBzdG9wLnJ1bjtcbiAgICB0cmFja0VmZmVjdCh0aGlzLnN0YXJ0LCBzdG9wKTtcbiAgfVxuXG4gIC8vIEEgc3RydWN0dXJhbCB1cGRhdGUgbWF5IHN0aWxsIGJlIGluIHRoZSBzaWduYWwgcXVldWUgKGluY2x1ZGluZyBhblxuICAvLyBlYXJsaWVyIHdyaXRlIGluIHRoZSBzYW1lIGJhdGNoKSBvciB3YWl0aW5nIGZvciBpdHMgRE9NIGNvbW1pdC5cbiAgZ2V0IGJsb2NrZXIoKTogQm91bmRhcnkgfCB1bmRlZmluZWQge1xuICAgIC8vIENoaWxkIG1vdW50IGhvb2tzIG5lZWQgYSBjb21wbGV0ZSBmaXJzdCByZW5kZXIsIGV2ZW4gaWYgYW4gb3V0ZXJcbiAgICAvLyB1cGRhdGUgaXMgYWxyZWFkeSB3YWl0aW5nIHRvIHJlcGxhY2UgaXQuXG4gICAgaWYgKHRoaXMuZGlzcG9zZWQgfHwgdGhpcy5jbGVhcmluZykgcmV0dXJuIHRoaXM7XG4gICAgaWYgKHN5bmNNb3VudCkgcmV0dXJuO1xuICAgIGlmIChpc1BlbmRpbmcodGhpcy5vd25lciwgdGhpcykgfHwgaXNRdWV1ZWQodGhpcy5yZWZyZXNoKSkgcmV0dXJuIHRoaXM7XG4gICAgcmV0dXJuIHRoaXMub3V0ZXI/LmJsb2NrZXI7XG4gIH1cblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IFJlbmRlclBhcmVudCwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIiwgcmVhZG9ubHkgb3V0ZXI/OiBCb3VuZGFyeSwgcmVhZG9ubHkgb3duZXI/OiBDb21wb25lbnQpIHtcbiAgICB0aGlzLnN0YXJ0ID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tc3RhcnRgKTtcbiAgICB0aGlzLmVuZCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LWVuZGApO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuc3RhcnQpO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIC8vIEhvb2tzIG1heSB3cml0ZSBzaWduYWxzIHJlYWQgYnkgdGhlIHN1YnRyZWUgYmVpbmcgcmVtb3ZlZC4gS2V5ZWRcbiAgLy8gcm93cyB0aGF0IHN1cnZpdmUgd2lsbCBiZSByZWZyZXNoZWQgYWZ0ZXIgdGhlIHJlbW92YWwgcGFzcy5cbiAgcmVtb3ZpbmcocmVtb3ZlOiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jbGVhcmluZyA9IHRydWU7XG4gICAgdHJ5IHsgcmVtb3ZlKCk7IH0gZmluYWxseSB7IHRoaXMuY2xlYXJpbmcgPSBmYWxzZTsgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZpbmcoKCkgPT4ge1xuICAgICAgLy8gQSBkaXNjb25uZWN0ZWRDYWxsYmFjayBjYW4gcmVpbnNlcnQgaXRzZWxmIGJlZm9yZSB0aGUgc2FtZSBtYXJrZXIuXG4gICAgICBjb25zdCBub2RlcyA9IHRoaXMubm9kZXMoKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHRoaXMucGFyZW50O1xuICAgICAgZGVzdHJveU5vZGVzKG5vZGVzKTtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGRldGFjaChjaGlsZCwgcGFyZW50KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBuZXh0U2libGluZyhjdXJyZW50KTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgcGFyZW50KCk6IE5vZGUgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5zdGFydC5wYXJlbnROb2RlO1xuICB9XG59XG4iLCJpbXBvcnQgeyBzeW5jTW91bnQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IEJvdW5kYXJ5IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IG5leHRTaWJsaW5nLCBwYXJlbnROb2RlLCBwYXJlbnRNZXRob2RzLCByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbnR5cGUgUm93QmluZGluZyA9IHsgcnVuOiAoKSA9PiB2b2lkOyBuZXh0SW5Sb3c/OiBSb3dCaW5kaW5nIH07XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7XG4gIGJvdW5kYXJ5OiBCb3VuZGFyeTtcbiAgZmFpbGVkPzogYm9vbGVhbjtcbiAgLy8gbnVsbCBzdGFydHMgYW4gZW1wdHkgbGlzdC4gQW4gYWJzZW50IGxpc3QgdXNlcyB0aGUgbGl2ZSBET00uXG4gIGZpcnN0PzogUm93QmluZGluZyB8IG51bGw7XG4gIGxhc3Q/OiBSb3dCaW5kaW5nO1xufTtcbmV4cG9ydCB0eXBlIFJvdyA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgY29udGVudDogTm9kZSB8IEJvdW5kYXJ5IH07XG5cbi8vIFBsYWluIHJvd3MgaGF2ZSBhIGZpeGVkIGJpbmRpbmcgb3JkZXIuIExpbmsgdGhlIGV4aXN0aW5nIGRpc3Bvc2VycyBpblxuLy8gdGhhdCBvcmRlciBzbyBhIHJlZnJlc2ggbmVlZHMgbmVpdGhlciBhIERPTSB3YWxrIG5vciBhbm90aGVyIGFycmF5LlxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrUm93QmluZGluZyhvd25lcjogUmV1c2VPd25lciB8IHVuZGVmaW5lZCwgc3RvcDogUm93QmluZGluZykge1xuICBpZiAob3duZXI/LmZpcnN0ID09PSB1bmRlZmluZWQpIHJldHVybjtcbiAgaWYgKG93bmVyLmxhc3QpIG93bmVyLmxhc3QubmV4dEluUm93ID0gc3RvcDtcbiAgZWxzZSBvd25lci5maXJzdCA9IHN0b3A7XG4gIG93bmVyLmxhc3QgPSBzdG9wO1xufVxuXG4vLyBOZXN0ZWQgc3RydWN0dXJlcyBhbmQgY29tcG9uZW50cyBvd24gdGhlaXIgb3duIHJlZnJlc2ggb3JkZXIgYW5kIGxpZmV0aW1lLlxuZXhwb3J0IGZ1bmN0aW9uIHVzZURPTVJlZnJlc2gob3duZXI/OiBSZXVzZU93bmVyKSB7XG4gIGlmIChvd25lcikgb3duZXIuZmlyc3QgPSBvd25lci5sYXN0ID0gdW5kZWZpbmVkO1xufVxuXG4vLyBOYXRpdmUgbW92ZXMgcHJlc2VydmUgbGl2ZSBpbnB1dCBmb2N1cyBhbmQgaWZyYW1lIHN0YXRlIG9uIHJlb3JkZXIuXG5mdW5jdGlvbiBtb3ZlKHBhcmVudDogTm9kZSwgbm9kZTogTm9kZSwgYmVmb3JlOiBOb2RlKSB7XG4gIGNvbnN0IG1vdmVCZWZvcmUgPSBwYXJlbnRNZXRob2RzKHBhcmVudCkubW92ZUJlZm9yZTtcbiAgaWYgKHBhcmVudE5vZGUobm9kZSkgPT09IHBhcmVudCAmJiB0eXBlb2YgbW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgbW92ZUJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFwYXJlbnROb2RlKHJvdy5jb250ZW50KSkpIHtcbiAgICAgICAgbW91bnRlZC5kZWxldGUoa2V5KTtcbiAgICAgICAgcmVtb3ZlKHJvdy5jb250ZW50KTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIGxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG4gIGxldCBjdXJzb3I6IE5vZGUgPSBib3VuZGFyeS5zdGFydDtcbiAgZm9yIChjb25zdCBba2V5LCBzY29wZV0gb2YgcGVuZGluZykge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgIGxldCByb3cgPSBtb3VudGVkLmdldChrZXkpO1xuICAgIGNvbnN0IHJldXNlZCA9ICEhcm93O1xuICAgIGlmIChyb3cpIHtcbiAgICAgIE9iamVjdC5hc3NpZ24ocm93LnNjb3BlLnZhbHVlcywgc2NvcGUudmFsdWVzKTtcbiAgICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICAgIGlmIChyb3cuZmlyc3QgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICBmb3IgKGxldCBzdG9wID0gcm93LmZpcnN0OyBzdG9wOyBzdG9wID0gc3RvcC5uZXh0SW5Sb3cpIHN0b3AucnVuKCk7XG4gICAgICB9IGVsc2UgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGdyb3VwZWQgPyBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpIDogYm91bmRhcnk7XG4gICAgICB0cnkge1xuICAgICAgICByb3cgPSB7IHNjb3BlOiBzY29wZSwgY29udGVudDogdGFyZ2V0LCBib3VuZGFyeTogYm91bmRhcnksIGZpcnN0OiBncm91cGVkID8gdW5kZWZpbmVkIDogbnVsbCwgbGFzdDogdW5kZWZpbmVkIH07XG4gICAgICAgIGNvbnN0IG5vZGUgPSByZW5kZXIoc2NvcGUsIHRhcmdldCwgcm93KTtcbiAgICAgICAgaWYgKCFncm91cGVkKSByb3cuY29udGVudCA9IG5vZGU7XG4gICAgICAgIG1vdW50ZWQuc2V0KGtleSwgcm93KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChncm91cGVkKSByZW1vdmUodGFyZ2V0KTtcbiAgICAgICAgaWYgKHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJldHJ5IG11c3Qgbm90IHN0cmFuZCBsYXRlciByb3dzIHdpdGggc3RhbGUgc2NvcGVzLlxuICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgY29uc3QgYmVmb3JlID0gbmV4dFNpYmxpbmcoY3Vyc29yKTtcbiAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50LnN0YXJ0KSB7XG4gICAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiBbY29udGVudC5zdGFydCwgLi4uY29udGVudC5ub2RlcygpLCBjb250ZW50LmVuZF0pIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3Vyc29yID0gY29udGVudC5lbmQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE9uZSBkaXNwbGFjZWQgcm93IG1heSBwcmVjZWRlIGFuIG90aGVyd2lzZSBjb3JyZWN0bHkgb3JkZXJlZCBydW4uXG4gICAgICAvLyBMZWF2ZSB0aGUgcnVuIGluIHBsYWNlIGFuZCBtb3ZlIHRoYXQgcm93IHdoZW4gaXRzIGtleSBpcyB2aXNpdGVkLlxuICAgICAgLy8gTmV3IHJvd3MgbXVzdCBzdGlsbCBiZSBpbnNlcnRlZCBiZWZvcmUgc3RhYmxlIHNpYmxpbmdzLlxuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudCAmJiAhKHJldXNlZCAmJiBiZWZvcmUgJiYgYmVmb3JlICE9PSBib3VuZGFyeS5lbmQgJiYgbmV4dFNpYmxpbmcoYmVmb3JlKSA9PT0gY29udGVudCkpIHtcbiAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIGNvbnRlbnQsIGJlZm9yZSk7XG4gICAgICB9XG4gICAgICBjdXJzb3IgPSBjb250ZW50O1xuICAgIH1cbiAgfVxuICBpZiAoZmFpbHVyZSkgdGhyb3cgZmFpbHVyZS5lcnJvcjtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgdHlwZSB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgQ2FsbGJhY2tTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IsIG9ic2VydmVSZXN1bHQgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gTGl0ZXJhbCBrZXkgbWF0Y2hpbmcgYWxyZWFkeSBjb3ZlcnMgYWxpYXNlcyBzdWNoIGFzIFVwIGFuZCBFc2MuXG5jb25zdCBLRVlfTUFQOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBFc2NhcGU6IFwiZXNjXCIsIEVzYzogXCJlc2NhcGVcIiwgXCIgXCI6IFwic3BhY2VcIiwgU3BhY2ViYXI6IFwic3BhY2VcIixcbiAgQXJyb3dVcDogXCJ1cFwiLCBBcnJvd0Rvd246IFwiZG93blwiLCBBcnJvd0xlZnQ6IFwibGVmdFwiLCBBcnJvd1JpZ2h0OiBcInJpZ2h0XCIsXG4gIERlbGV0ZTogXCJkZWxcIiwgRGVsOiBcImRlbGV0ZVwiLCBJbnNlcnQ6IFwiaW5zXCIsXG4gIFwiLlwiOiBcImRvdFwiLCBcIixcIjogXCJjb21tYVwiLCBcIi9cIjogXCJzbGFzaFwiLCBcIlxcXFxcIjogXCJiYWNrc2xhc2hcIixcbiAgXCIrXCI6IFwicGx1c1wiLCBcIi1cIjogXCJtaW51c1wiLCBcIj1cIjogXCJlcXVhbFwiLFxufTtcblxuY29uc3Qgc3lzdGVtID0gW1wiY3RybFwiLCBcInNoaWZ0XCIsIFwiYWx0XCIsIFwibWV0YVwiXSBhcyBjb25zdDtcblxuLy8gUGFyc2UgbW9kaWZpZXJzIG9uY2UgcGVyIHRlbXBsYXRlIGF0dHJpYnV0ZS4gT25seSB0aGUgcmV0dXJuZWQgbGlzdGVuZXJcbi8vIGluc3RhbGxlciByZWNlaXZlcyBhIGNvbmNyZXRlIG5vZGUsIGl0cyBzY29wZSBhbmQgcmVuZGVyaW5nIGNvbnRleHQuXG5leHBvcnQgZnVuY3Rpb24gZXZlbnRCaW5kaW5nKGF0dHI6IEF0dHJpYnV0ZSkge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gYXR0ci5uYW1lLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgLy8gQ29uc3VtZSBrbm93biBmbGFncywgbGVhdmluZyBqdXN0IHRoZSBhY2NlcHRlZCBrZXkgbmFtZXMuXG4gIGNvbnN0IGtleXMgPSBuZXcgU2V0KGZsYWdzLm1hcChtID0+IG0udG9Mb3dlckNhc2UoKSkpO1xuICBjb25zdCBjYXB0dXJlID0ga2V5cy5kZWxldGUoXCJjYXB0dXJlXCIpO1xuICBjb25zdCBvbmNlID0ga2V5cy5kZWxldGUoXCJvbmNlXCIpO1xuICBjb25zdCBwcmV2ZW50ID0ga2V5cy5kZWxldGUoXCJwcmV2ZW50XCIpO1xuICBjb25zdCBzdG9wID0ga2V5cy5kZWxldGUoXCJzdG9wXCIpO1xuICBjb25zdCBwYXNzaXZlID0ga2V5cy5kZWxldGUoXCJwYXNzaXZlXCIpO1xuICBjb25zdCByZXF1aXJlZCA9IHN5c3RlbS5maWx0ZXIobSA9PiBrZXlzLmRlbGV0ZShtKSkubWFwKG0gPT4gYCR7bX1LZXlgIGFzIGNvbnN0KTtcblxuICByZXR1cm4gKGVsZW1lbnQ6IE5vZGUsIGludGVycHJldGVyOiBUZW1wbGF0ZUludGVycHJldGVyLCByZW5kZXJlcjogVHJhbnNwaWxlcikgPT4ge1xuICAgIGNvbnN0IG93bmVyID0gaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgY29uc3QgcmVtb3ZlID0gKCkgPT4gTm9kZS5wcm90b3R5cGUucmVtb3ZlRXZlbnRMaXN0ZW5lci5jYWxsKGVsZW1lbnQsIG5hbWUsIGxpc3RlbmVyLCBjYXB0dXJlKTtcblxuICAgIGZ1bmN0aW9uIGxpc3RlbmVyKGV2ZW50OiBFdmVudCAmIFBhcnRpYWw8S2V5Ym9hcmRFdmVudD4pIHtcbiAgICAgIGlmIChrZXlzLnNpemUgJiYgIWtleXMuaGFzKGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSkgJiYgIWtleXMuaGFzKEtFWV9NQVBbZXZlbnQua2V5XSkpIHJldHVybjtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIHJlcXVpcmVkKSBpZiAoIWV2ZW50W2tleV0pIHJldHVybjtcblxuICAgICAgLy8gTmF0aXZlIG9uY2Ugd291bGQgY29uc3VtZSB0aGUgbGlzdGVuZXIgb24gdGhlIGZpcnN0IHVubWF0Y2hlZCBrZXkuXG4gICAgICAvLyBSZW1vdmUgYmVmb3JlIGRpc3BhdGNoIHNvIGEgc3luY2hyb25vdXMgbmVzdGVkIGV2ZW50IGNhbm5vdCByZS1lbnRlci5cbiAgICAgIGlmIChvbmNlKSByZW1vdmUoKTtcbiAgICAgIGlmIChwcmV2ZW50KSBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHN0b3ApIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyKTtcbiAgICAgIGxpc3RlbmVyU2NvcGUudmFsdWVzLiRldmVudCA9IGV2ZW50O1xuICAgICAgY29uc3QgcmVwb3J0ID0gcmVwb3J0RXZlbnQuYmluZChudWxsLCByZW5kZXJlciwgaW5zdGFuY2UsIGF0dHIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBsaXN0ZW5lclNjb3BlLCB1bmRlZmluZWQsIHJlc3VsdCA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgaW5zdGFuY2UsIHJlcG9ydCkpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICAgIGNhcHR1cmU6IGNhcHR1cmUsXG4gICAgICBwYXNzaXZlOiBwYXNzaXZlLFxuICAgICAgc2lnbmFsOiBpbnN0YW5jZT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLFxuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHJlbW92ZSk7XG4gIH07XG59XG5cbi8vIEJpbmQgb25seSB0aGUgZGlhZ25vc3RpYyBjb250ZXh0LiBBbiBpbmxpbmVkIGNsb3N1cmUgY2FuIGtlZXAgdGhlXG4vLyBsaXN0ZW5lciAoaW5jbHVkaW5nIGEgcmVtb3ZlZCByb3cgYW5kIGl0cyBET00gbm9kZSkgdW50aWwgc2V0dGxlbWVudC5cbmZ1bmN0aW9uIHJlcG9ydEV2ZW50KHJlbmRlcmVyOiBUcmFuc3BpbGVyLCBpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBBdHRyaWJ1dGUsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGJpbmRpbmdFcnJvcihlcnJvciwgaW5zdGFuY2UsIGF0dHIsIHJlbmRlcmVyLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IGV2ZW50QmluZGluZyB9IGZyb20gXCIuL2V2ZW50c1wiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY29uc3Qgc3RydWN0dXJhbCA9IFtcIkBpZlwiLCBcIkBlbHNlaWZcIiwgXCJAZWxzZVwiLCBcIkBlYWNoXCJdO1xuY29uc3QgcmVzZXJ2ZWQgPSBbXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdO1xuXG5jbGFzcyBCaW5kaW5ncyB7XG4gIHN0cnVjdHVyZXM6IEF0dHJpYnV0ZVtdID0gW107XG4gIHByaXZhdGUgc291cmNlOiBBdHRyaWJ1dGVbXTtcbiAgcHJpdmF0ZSBuYW1lczogc3RyaW5nW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSB0YWc6IHN0cmluZywgYXR0cmlidXRlczogQXR0cmlidXRlW10pIHtcbiAgICB0aGlzLnNvdXJjZSA9IGF0dHJpYnV0ZXMuc2xpY2UoKTtcbiAgICB0aGlzLm5hbWVzID0gYXR0cmlidXRlcy5tYXAoYXR0ciA9PiB7XG4gICAgICBjb25zdCBuYW1lID0gYXR0ci5uYW1lO1xuICAgICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSB0aGlzLnBsYWluLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSB0aGlzLmV2ZW50cy5wdXNoKGV2ZW50QmluZGluZyhhdHRyKSk7XG4gICAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAOlwiKSkgdGhpcy5hcmdzLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChzdHJ1Y3R1cmFsLmluY2x1ZGVzKG5hbWUpKSB0aGlzLnN0cnVjdHVyZXMucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKHJlc2VydmVkLmluY2x1ZGVzKG5hbWUpIHx8ICh0YWcgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgICAgdGhpcy5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgICAgfSBlbHNlIHRoaXMuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gICAgICByZXR1cm4gbmFtZTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogUmV0dXJuVHlwZTx0eXBlb2YgZXZlbnRCaW5kaW5nPltdID0gW107XG4gIGFyZ3M6IEF0dHJpYnV0ZVtdID0gW107XG4gIGRpcmVjdGl2ZXM6IFJlY29yZDxzdHJpbmcsIEF0dHJpYnV0ZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xufVxuXG5jb25zdCBlbXB0eSA9IG5ldyBCaW5kaW5ncyhcIlwiLCBbXSk7XG5jb25zdCBjYWNoZSA9IG5ldyBXZWFrTWFwPEVsZW1lbnQsIEJpbmRpbmdzPigpO1xuXG4vLyBUZW1wbGF0ZSBub2RlcyBhcmUgc2hhcmVkIGFjcm9zcyByb3dzIGFuZCBpbnN0YW5jZXMuIE9ubHkgY2xhc3NpZnkgc3ludGF4XG4vLyBoZXJlLiBTY29wZXMsIGV4cHJlc3Npb24gcmVzdWx0cyBhbmQgZGlzcG9zZXJzIGJlbG9uZyB0byBpbmRpdmlkdWFsIG1vdW50cy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5ncyhub2RlOiBFbGVtZW50LCByZW5kZXJlcj86IFRyYW5zcGlsZXIpIHtcbiAgaWYgKCFub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZW1wdHk7XG4gIGxldCByZXN1bHQgPSBjYWNoZS5nZXQobm9kZSk7XG4gIGlmICghcmVzdWx0Py5tYXRjaGVzKG5vZGUpKSB7XG4gICAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgICBjYWNoZS5zZXQobm9kZSwgcmVzdWx0KTtcbiAgfVxuICBpZiAocmVzdWx0LnN0cnVjdHVyZXMubGVuZ3RoID4gMSAmJiByZW5kZXJlcj8ubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgcmVuZGVyZXIuZXJyb3IoS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMsIHt9LCBub2RlLm5hbWUpO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGNsYWltLCBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBtb3VudHMsIGRlc3Ryb3lDaGlsZHJlbiwgYmluZGluZ3NGb3IsIHJlcGxhY2VDaGlsZHJlbiwgZmlyc3RDaGlsZCwgZGV0YWNoLCB0cmFja0VmZmVjdCwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHsgUm91dGVyLCBSb3V0ZUNvbmZpZywgdGVtcGxhdGVSb3V0ZXMgfSBmcm9tIFwiLi9yb3V0ZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBMb2NhbFNjb3BlLCBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYXR0cmlidXRlV3JpdGVyIH0gZnJvbSBcIi4vYXR0cmlidXRlc1wiO1xuaW1wb3J0IHsgYmluZENvbnRyb2wsIHNlbGVjdGlvbiwgb3B0aW9uc0NoYW5nZWQsIHN5bmNDb250cm9sLCB2YWx1ZUNoYW5nZWQgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgb2JzZXJ2ZSwgcmV0YWluRGVwZW5kZW5jaWVzLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IHBhcnNlQ29tcG9uZW50LCBtb3VudExhenkgfSBmcm9tIFwiLi9sYXp5XCI7XG5pbXBvcnQgeyByZWNvbmNpbGUsIHRyYWNrUm93QmluZGluZywgdXNlRE9NUmVmcmVzaCwgdHlwZSBSZXVzZU93bmVyLCB0eXBlIFJvdyB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgeyBhcHBlbmQsIEJvdW5kYXJ5LCB0eXBlIFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBiaW5kaW5ncywgY2FwdHVyZVNsb3RzIH0gZnJvbSBcIi4vdGVtcGxhdGUtYmluZGluZ3NcIjtcbmltcG9ydCB7IHF1ZXVlVXBkYXRlLCBpbk1vdW50LCBzeW5jTW91bnQsIHVwZGF0aW5nLCBpc1BlbmRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciwgdHlwZSBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIGluc3RhbmNlU2NvcGUoZW50aXR5OiBvYmplY3QsIHBhcmVudD86IFNjb3BlKSB7XG4gIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgZW50aXR5KTtcbiAgc2NvcGUuY2FsbGVyID0gcGFyZW50O1xuICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgcmV0dXJuIHNjb3BlO1xufVxuXG5mdW5jdGlvbiBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBib3VuZGFyeS5vd25lcjtcbiAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQgfHwgYm91bmRhcnkub3V0ZXI/LmJsb2NrZXIpIHJldHVybjtcbiAgICB0YXNrKCk7XG4gICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gIH0sIGJvdW5kYXJ5KTtcbn1cblxuZnVuY3Rpb24gZGlzcG9zZWQocGFyZW50PzogQm91bmROb2RlIHwgQm91bmRhcnksIG1vdW50Pzogb2JqZWN0KSB7XG4gIHJldHVybiAocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQgJiYgYmluZGluZ3NGb3IocGFyZW50KS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgfHxcbiAgICAobW91bnQgIT09IHVuZGVmaW5lZCAmJiBtb3VudHMuZ2V0KHBhcmVudCkgIT09IG1vdW50KTtcbn1cblxuZnVuY3Rpb24gaW5zZXJ0KHBhcmVudDogUmVuZGVyUGFyZW50LCBjaGlsZDogQm91bmROb2RlLCB0b2tlbj86IG9iamVjdCkge1xuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiByZXBsYWNlIGl0cyBvd24gbW91bnQgYmVmb3JlIHRoZVxuICAvLyBuZXcgY2hpbGQgaGFzIGJlZW4gaW5zZXJ0ZWQgYW5kIGJlY29tZSB2aXNpYmxlIHRvIG5vcm1hbCB0ZWFyZG93bi5cbiAgaWYgKGRpc3Bvc2VkKHBhcmVudCwgdG9rZW4pKSB7XG4gICAgZGVzdHJveU5vZGUoY2hpbGQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBhcHBlbmQocGFyZW50LCBjaGlsZCk7XG4gIHJldHVybiBiaW5kaW5nc0ZvcihjaGlsZCkuJGthc3BlckVmZmVjdHMgIT09IG51bGw7XG59XG5cbnR5cGUgSWZFbHNlTm9kZSA9IFtLTm9kZS5FbGVtZW50PFJlbmRlclBhcmVudD4sIEtOb2RlLkF0dHJpYnV0ZSwgS05vZGUuQXR0cmlidXRlP107XG50eXBlIEJyYW5jaCA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgbWF0Y2g6IElmRWxzZU5vZGUgfTtcblxuZXhwb3J0IGNsYXNzIFRyYW5zcGlsZXIgaW1wbGVtZW50cyBLTm9kZS5LTm9kZVZpc2l0b3I8dm9pZCwgUmVuZGVyUGFyZW50PiB7XG4gIHByaXZhdGUgYnJhbmNoPzogUmV1c2VPd25lcjtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIHB1YmxpYyBtb2RlOiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIiA9IFwiZGV2ZWxvcG1lbnRcIjtcblxuICByZWFkb25seSBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG5cbiAgY29uc3RydWN0b3Iob3B0aW9ucz86IHsgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5OyBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm4gfSkge1xuICAgIHRoaXMub25FcnJvciA9IG9wdGlvbnM/Lm9uRXJyb3I7XG4gICAgdGhpcy5yZWdpc3RyeSA9IHsgcm91dGVyOiB7IGNvbXBvbmVudDogUm91dGVyIH0sIC4uLm9wdGlvbnM/LnJlZ2lzdHJ5IH07XG4gIH1cblxuICAvLyBBbGwgbW91bnQgcGF0aHMsIGluY2x1ZGluZyBkZXYgaG90IHJlcGxhY2VtZW50LCBlbnRlciBoZXJlLiBUaGUgbGV4aWNhbFxuICAvLyBwYXJlbnQgY2FuIGRpZmZlciBmcm9tIHRoZSBhY3RpdmUgc2NvcGUgd2hlbiBhIGxhenkgaW1wb3J0IHJlc29sdmVzLlxuICBwcml2YXRlIHJlbmRlckNvbXBvbmVudEluc3RhbmNlKFxuICAgIGluc3RhbmNlOiBDb21wb25lbnQgJiB7ICRzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0sXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZWxlbWVudDogSFRNTEVsZW1lbnQsXG4gICAgcGFyZW50PzogU2NvcGUsXG4gICAgc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICBicmFuY2ggPSB0aGlzLmJyYW5jaFxuICApOiB2b2lkIHtcbiAgICBsZXQgcmVuZGVyaW5nID0gZmFsc2UsIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAvLyBBIHBhZ2UgbWF5IG1vdW50IGR1cmluZyBhIGtleWVkIHJvdydzIHJlbmRlci4gT25seSBsZXhpY2FsIGNoaWxkcmVuXG4gICAgLy8gaW5oZXJpdCB0aGF0IHJvdydzIGJsb2NrZXJzIGFuZCBpdHMgc3luY2hyb25vdXMgbW91bnQuXG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgcGFyZW50ICYmIGJyYW5jaCwgKCkgPT4ge1xuICAgICAgY29uc3Qgc2lnbmFsID0gaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgICAgaWYgKHJlbmRlcmluZykge1xuICAgICAgICBwZW5kaW5nID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgcmVuZGVyaW5nID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAobGV0IHBhc3MgPSAwOyAhc2lnbmFsPy5hYm9ydGVkOyBwYXNzKyspIHtcbiAgICAgICAgICBpZiAocGFzcyA9PT0gMTAwKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgICAgIGlmICgoIWluaXRpYWwgfHwgcGFzcykgJiYgIWNsZWFyKHRoaXMsIGVsZW1lbnQsIHNpZ25hbCkpIHJldHVybjtcbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGluc3RhbmNlLCBwYXJlbnQpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIC8vIEEgbGF6eSBvciBtYW51YWwgcmVuZGVyIGNhbiBjaGFuZ2UgdGhlIHRleHQgb2YgYW4gb3B0aW9uLlxuICAgICAgICAgIGlmICghbW91bnQpIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiB1cGRhdGluZyAhPT0gaW5zdGFuY2UpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nKSByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVySW5zdGFuY2UgPT09IGluc3RhbmNlKSB7XG4gICAgICAgICAgLy8gVGhlIGNhbGxlciBvd25zIHRoZSBob3N0LiBIb3QgcmVwbGFjZW1lbnQgY2FuIHJldXNlIGl0IGFmdGVyXG4gICAgICAgICAgLy8gYSBmYWlsZWQgZWRpdDsgbWFudWFsIHJlbmRlcigpIGNhbiByZXRyeSB3aXRoIHRoZSBzYW1lIGluc3RhbmNlLlxuICAgICAgICAgIGNsZWFyKHRoaXMsIGVsZW1lbnQsIHVuZGVmaW5lZCwgaW5pdGlhbCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICByZW5kZXJpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KSk7XG4gICAgaW5zdGFuY2UuJHJlbmRlciA9ICgpID0+IHJlbmRlcihmYWxzZSk7XG4gICAgcmVuZGVyKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVOb2Rlcyh0YWc6IHN0cmluZyk6IEtOb2RlLktOb2RlW10ge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVt0YWddO1xuICAgIHJldHVybiBlbnRyeS5ub2RlcyA/Pz0gcGFyc2VDb21wb25lbnQoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzKTtcbiAgfVxuXG4gIC8vIEEgbmVhcmVyIGFjY2Vzc29yIG9yIGZpZWxkIG1hc2tzIGFuIGluaGVyaXRlZCBtZXRob2Qgd2l0aG91dCByZWFkaW5nIGl0LlxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQoW1wiY29uc3RydWN0b3JcIl0pO1xuICAgIGZvciAobGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7IHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlOyBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihwcm90bykpIHtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHByb3RvKSkge1xuICAgICAgICBpZiAoc2Vlbi5oYXMoa2V5KSB8fCBkZXNjcmlwdG9yKGVudGl0eSwga2V5KSkgY29udGludWU7XG4gICAgICAgIHNlZW4uYWRkKGtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gIWRlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCAmJiBlbnRpdHlba2V5XTtcbiAgICAgICAgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gXCJmdW5jdGlvblwiKSBlbnRpdHlba2V5XSA9IHZhbHVlLmJpbmQoZW50aXR5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBDYXB0dXJlIHNjb3BlIGFuZCBicmFuY2ggZm9yIHF1ZXVlZCBlZmZlY3RzIGFuZCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzLlxuICAvLyBQYXNzaW5nIGEgdGVtcGxhdGUgbm9kZSBpbnN0YWxscyBhbiBlZmZlY3Qgd2l0aCBzb3VyY2UgZGlhZ25vc3RpY3MuXG4gIHByaXZhdGUgYmluZGluZyhub2RlOiBLTm9kZS5LTm9kZSB8IHVuZGVmaW5lZCwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgbW91bnQgPSBzeW5jTW91bnQ7XG4gICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgY29uc3QgcmVmcmVzaCA9ICgpOiB2b2lkID0+IHtcbiAgICAgIC8vIEEgaG9vayBpbiBhbm90aGVyIG1vdW50IG1heSB3cml0ZSBvbmUgb2Ygb3VyIHNpZ25hbHMuIFByZXNlcnZlXG4gICAgICAvLyB0aGlzIGJpbmRpbmcncyBxdWV1ZWQgdXBkYXRlIG9yZGVyIGFuZCBpdHMgb3duIGVycm9yIGhhbmRsaW5nLlxuICAgICAgaWYgKHN5bmNNb3VudCAmJiBzeW5jTW91bnQgIT09IG1vdW50KSByZXR1cm4gaW5Nb3VudChyZWZyZXNoLCBudWxsKTtcbiAgICAgIGlmIChub2RlICYmIGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcikgcmV0dXJuIHJldGFpbkRlcGVuZGVuY2llcygpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCBmbik7XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgZXJyb3IgPSBub2RlID8gYmluZGluZ0Vycm9yKGNhdXNlLCBpbnN0YW5jZSwgbm9kZSwgdGhpcy5tb2RlKSA6IGNhdXNlO1xuICAgICAgICBpZiAobm9kZSAmJiBzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGNhdXNlKTtcbiAgICAgICAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSkpO1xuICAgICAgfVxuICAgIH07XG4gICAgaWYgKCFub2RlKSByZXR1cm4gcmVmcmVzaDtcbiAgICBjb25zdCBzdG9wID0gb2JzZXJ2ZShyZWZyZXNoKTtcbiAgICB0cmFja1Jvd0JpbmRpbmcoYnJhbmNoLCBzdG9wKTtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuXG4gIHB1YmxpYyB0cmFuc3BpbGUoXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZW50aXR5OiBhbnksXG4gICAgY29udGFpbmVyOiBFbGVtZW50XG4gICk6IE5vZGUge1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICBpZiAoIW1vdW50IHx8ICFjbGVhcih0aGlzLCBjb250YWluZXIpKSByZXR1cm4gY29udGFpbmVyO1xuICAgIGlmIChlbnRpdHkgJiYgdHlwZW9mIGVudGl0eSA9PT0gXCJvYmplY3RcIikgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIGNvbnN0IHNjb3BlID0gaW5zdGFuY2VTY29wZShlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCB1bmRlZmluZWQsICgpID0+IGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KSk7XG4gICAgICBvcHRpb25zQ2hhbmdlZChjb250YWluZXIpO1xuICAgICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSA9PT0gbW91bnQpIGNsZWFyKHRoaXMsIGNvbnRhaW5lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIHRoZSBwdWJsaWMgRE9NIHZpc2l0b3Igc2lnbmF0dXJlcy4gSW50ZXJuYWwgdmlzaXRzIGNhbiBhbHNvXG4gIC8vIHRhcmdldCB0aGUgY29tbWVudCByYW5nZSBvZiBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlLlxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgcGFyZW50KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgaWYgKGRpc3Bvc2VkKHBhcmVudCkpIHJldHVybjtcbiAgICBjb25zdCB0ZXh0OiBUZXh0ICYgQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoZHluYW1pYyA/IFwiXCIgOiBub2RlLnZhbHVlKTtcbiAgICBhcHBlbmQocGFyZW50LCB0ZXh0KTtcbiAgICBpZiAoIWR5bmFtaWMgfHwgdGV4dC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAvLyBTdHJ1Y3R1cmFsIHJlZnJlc2ggbXVzdCByZS1yZWFkIG11dGFibGUgcm93cywgYnV0IHVuY2hhbmdlZCB0ZXh0XG4gICAgICAvLyBuZWVkcyBubyBuZXcgY29tbWl0LiBBbHdheXMgc3VwZXJzZWRlIGFuIGVhcmxpZXIgcGVuZGluZyB3cml0ZS5cbiAgICAgIGlmICh1cGRhdGluZyAmJiB1cGRhdGluZyA9PT0gaW5zdGFuY2UgJiYgdGV4dC5kYXRhID09PSBuZXdWYWx1ZSAmJiAhaXNQZW5kaW5nKGluc3RhbmNlLCB0ZXh0KSkgcmV0dXJuO1xuICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgaWYgKHRleHQuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyICYmIHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICB0ZXh0LmRhdGEgPSBuZXdWYWx1ZTtcbiAgICAgICAgICBvcHRpb25zQ2hhbmdlZCh0ZXh0LnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgfVxuICAgICAgfSwgdGV4dCk7XG4gICAgfSk7XG4gICAgLy8gVGV4dCBjYW5ub3QgaGF2ZSBuYW1lZCBmb3JtIGNvbnRyb2xzIGFuZCBvd25zIG9ubHkgdGhpcyBiaW5kaW5nLlxuICAgIC8vIEV2YWx1YXRpb24gaXRzZWxmIGNhbiB1bm1vdW50IHRoZSB0ZXh0IGJlZm9yZSB0aGUgZGlzcG9zZXIgaXMgcmVhZHkuXG4gICAgaWYgKHRleHQuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHN0b3AoKTtcbiAgICBlbHNlIHRleHQuJGthc3BlckVmZmVjdHMgPSBbc3RvcF07XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZXhwcmVzc2lvbnNbMF1bMV0sICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcmVudCA9IG5ldyBTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgIGxldCBzY29wZSA9IHBhcmVudDtcbiAgICAgIGxldCBtYXRjaDogSWZFbHNlTm9kZSB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBzb3VyY2U6IEtOb2RlLkF0dHJpYnV0ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBkZWNsYXJhdGlvbnMgYXJlIGxvY2FsIHRvIHRoZWlyIG93biBjb25kaXRpb24gYW5kIGJvZHkuXG4gICAgICAgIG1hdGNoID0gZXhwcmVzc2lvbnMuZmluZCgoWywgYXR0ciwgbG9jYWxdKSA9PiB7XG4gICAgICAgICAgc2NvcGUgPSBsb2NhbCA/IG5ldyBMb2NhbFNjb3BlKHBhcmVudCkgOiBwYXJlbnQ7XG4gICAgICAgICAgaWYgKGxvY2FsKSB7XG4gICAgICAgICAgICBzb3VyY2UgPSBsb2NhbDtcbiAgICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShsb2NhbC52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzb3VyY2UgPSBhdHRyO1xuICAgICAgICAgIHJldHVybiBhdHRyLm5hbWUgPT09IFwiQGVsc2VcIiB8fCB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIC8vIEEgZmFpbGVkIGJyYW5jaCBtdXN0IG5vdCBsZWF2ZSBjb250cm9scyBib3VuZCB0byBhIHByZXZpb3VzIGl0ZW0uXG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgICAgdGhyb3cgYmluZGluZ0Vycm9yKGVycm9yLCBib3VuZGFyeS5vd25lciwgc291cmNlLCB0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgY29uc3QgZmlyc3QgPSBib3VuZGFyeS5zdGFydC5uZXh0U2libGluZztcbiAgICAgICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUubWF0Y2ggPT09IG1hdGNoICYmICFhY3RpdmUuZmFpbGVkKSB7XG4gICAgICAgICAgLy8gUmVmcmVzaCBjb25kaXRpb24gYXNzaWdubWVudHMgd2l0aG91dCBsb3NpbmcgdGhlIG1vdW50ZWQgcmVmZXJlbmNlLlxuICAgICAgICAgIHNjb3BlLnNldChcIiRyZWZcIiwgYWN0aXZlLnNjb3BlLnZhbHVlcy4kcmVmKTtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUucGFyZW50ID0gc2NvcGUucGFyZW50O1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5pbml0KHNjb3BlLnZhbHVlcyk7XG4gICAgICAgICAgcmVmcmVzaENoaWxkcmVuKGZpcnN0LCBib3VuZGFyeS5lbmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIGlmICghbWF0Y2ggfHwgYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgYnJhbmNoID0geyBtYXRjaDogbWF0Y2gsIHNjb3BlOiBzY29wZSwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiBtYXRjaFswXS5hY2NlcHQodGhpcywgYm91bmRhcnkpKTtcbiAgICAgICAgICBpZiAoc2NvcGUua2V5ZWQpIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb0VhY2goZWFjaDogS05vZGUuQXR0cmlidXRlLCBub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ6IFJlbmRlclBhcmVudCwga2V5QXR0cj86IEtOb2RlLkF0dHJpYnV0ZSkge1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGNvbnN0IG1vdW50ZWQgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgUm93PigpO1xuXG4gICAgY29uc3QgYnJhbmNoID0geyBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICBjb25zdCByZW5kZXIgPSAoc2NvcGU6IFNjb3BlLCB0YXJnZXQ6IEJvdW5kYXJ5LCBvd25lciA9IGJyYW5jaCkgPT5cbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIG93bmVyLCAoKSA9PiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0KSk7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZWFjaCwgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgW25hbWUsIGluZGV4S2V5LCBpdGVyYWJsZV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoZWFjaC52YWx1ZSwgb3JpZ2luYWxTY29wZSwgXCJlYWNoXCIpO1xuICAgICAgICAvLyBCb3RoIGl0ZXJhdG9ycyBhbmQga2V5cyBtYXkgcmVhZCBzaWduYWxzLiBSZXNvbHZlIHRoZW0gdW5kZXJcbiAgICAgICAgLy8gdGhlIGxvb3AgZWZmZWN0IGJlZm9yZSBzY2hlZHVsaW5nIGFueSBET00gY2hhbmdlcy5cbiAgICAgICAgY29uc3QgcGVuZGluZyA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgY29uc3QgaXRlbXM6IHVua25vd25bXSA9IFtdO1xuICAgICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgTG9jYWxTY29wZShvcmlnaW5hbFNjb3BlLCB1bmRlZmluZWQsICEha2V5QXR0cik7XG4gICAgICAgICAgc2NvcGUuc2V0KG5hbWUsIGl0ZW0pO1xuICAgICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICAgIH07XG4gICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gVXNlIHVuaXF1ZSBrZXlzLmApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgICAgfSBlbHNlIGl0ZW1zLnB1c2goaXRlbSk7XG4gICAgICAgIH1cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBpZiAocGVuZGluZykgcmV0dXJuIHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgcmVuZGVyKHJvd1Njb3BlKGl0ZW0pLCBib3VuZGFyeSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgbW91bnRlZD8uY2xlYXIoKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGU8UmVuZGVyUGFyZW50PltdLCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQsIG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpKTogdm9pZCB7XG4gICAgbGV0IGN1cnJlbnQgPSAwO1xuICAgIGNvbnN0IGluaXRpYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG5cbiAgICBjb25zdCBvd25lciA9IGluaXRpYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCAmJiAhb3duZXI/LmFib3J0ZWQpIHtcbiAgICAgIGlmIChkaXNwb3NlZChwYXJlbnQsIG1vdW50KSkgYnJlYWs7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbY3VycmVudCsrXTtcbiAgICAgIGlmIChub2RlLnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBLTm9kZS5FbGVtZW50O1xuXG4gICAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3MoZWwsIHRoaXMpO1xuICAgICAgICBjb25zdCBhdHRyID0gYXR0cnMuc3RydWN0dXJlc1swXTtcbiAgICAgICAgaWYgKGF0dHIgfHwgYXR0cnMuZGlyZWN0aXZlc1tcIkBsZXRcIl0pIHVzZURPTVJlZnJlc2godGhpcy5icmFuY2gpO1xuICAgICAgICBpZiAoYXR0cj8ubmFtZS5zdGFydHNXaXRoKFwiQGVsc2VcIikpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IGF0dHIubmFtZS5zbGljZSgxKSB9LCBlbC5uYW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEBsZXQgYXBwbGllcyB0byB0aGlzIGVsZW1lbnQgYW5kIGxhdGVyIHNpYmxpbmdzLlxuICAgICAgICBjb25zdCAkbGV0ID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBsZXRcIl07XG4gICAgICAgIGlmICgkbGV0KSB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IExvY2FsU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICAgICAgaWYgKGluaXRpYWxTY29wZS5rZXllZCkge1xuICAgICAgICAgICAgLy8gQSBkZWNsYXJhdGlvbiBjYW4gcHJlY2VkZSBhIGZyYWdtZW50IG9yIGFuIGVtcHR5IGNvbmRpdGlvbmFsLlxuICAgICAgICAgICAgLy8gS2VlcCBpdHMgcmVmcmVzaCBpbiBkb2N1bWVudCBvcmRlciBiZWZvcmUgYW55IGRlcGVuZGVudCBiaW5kaW5nLlxuICAgICAgICAgICAgY29uc3QgbWFya2VyOiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwibGV0XCIpO1xuICAgICAgICAgICAgbWFya2VyLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5iaW5kaW5nKHVuZGVmaW5lZCwgKCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBvbGQgPSBzY29wZS52YWx1ZXM7XG4gICAgICAgICAgICAgIHNjb3BlLmluaXQoKTtcbiAgICAgICAgICAgICAgdHJ5IHsgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpOyB9XG4gICAgICAgICAgICAgIGZpbmFsbHkge1xuICAgICAgICAgICAgICAgIC8vIEEgZmFpbGVkIGluaXRpYWxpemVyIG11c3Qgbm90IGV4cG9zZSBhIHNhbWUtbmFtZWQgcGFyZW50XG4gICAgICAgICAgICAgICAgLy8gYmluZGluZyB0byBhbiBpbnB1dC4gUHJlc2VydmUgdGhlIGVsZW1lbnQncyBvd24gcmVmZXJlbmNlLlxuICAgICAgICAgICAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKG9sZCkpIHtcbiAgICAgICAgICAgICAgICAgIGlmICghKGtleSBpbiBzY29wZS52YWx1ZXMpKSBzY29wZS5zZXQoa2V5LCBrZXkgPT09IFwiJHJlZlwiID8gb2xkW2tleV0gOiB1bmRlZmluZWQpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIG1hcmtlciwgbW91bnQpKSBicmVhaztcbiAgICAgICAgICAgIHVudHJhY2tlZCgoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSkpO1xuICAgICAgICAgIH0gZWxzZSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYXR0cj8ubmFtZSA9PT0gXCJAZWFjaFwiKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goYXR0ciwgZWwsIHBhcmVudCwgYXR0cnMuZGlyZWN0aXZlc1tcIkBrZXlcIl0pO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGlmIChhdHRyKSB7XG4gICAgICAgICAgY29uc3QgZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSA9IFtbZWwsIGF0dHJdXTtcbiAgICAgICAgICB3aGlsZSAobm9kZXNbY3VycmVudF0/LnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgICAgICBjb25zdCBuZXh0ID0gbm9kZXNbY3VycmVudF0gYXMgS05vZGUuRWxlbWVudDtcbiAgICAgICAgICAgIGNvbnN0IHBsYW4gPSBiaW5kaW5ncyhuZXh0LCB0aGlzKTtcbiAgICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHBsYW4uc3RydWN0dXJlc1swXTtcbiAgICAgICAgICAgIGlmICghYnJhbmNoPy5uYW1lLnN0YXJ0c1dpdGgoXCJAZWxzZVwiKSkgYnJlYWs7XG4gICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0LCBicmFuY2gsIHBsYW4uZGlyZWN0aXZlc1tcIkBsZXRcIl1dKTtcbiAgICAgICAgICAgIGN1cnJlbnQrKztcbiAgICAgICAgICAgIGlmIChicmFuY2gubmFtZSA9PT0gXCJAZWxzZVwiKSBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5kb0lmKGV4cHJlc3Npb25zLCBwYXJlbnQpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoaG9zdCk7XG4gICAgICBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UgPSBpbnN0YW5jZTtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBhYm9ydE93bmVyKG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRWxlbWVudChub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiBOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgZWxlbWVudDogSFRNTEVsZW1lbnQ7XG4gICAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCk7XG4gICAgY29uc3QgcmVzdG9yZVNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhub2RlKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiIHx8IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXSB8fCBub2RlLm5hbWUuaW5jbHVkZXMoXCItXCIpKSB1c2VET01SZWZyZXNoKHRoaXMuYnJhbmNoKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiKSB7XG4gICAgICAgIC8vIFByb2plY3QgaW4gdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUuIFRoZSBzYW1lIGZpbmFsbHkgYmxvY2tcbiAgICAgICAgLy8gcmVzdG9yZXMgb3VyIHNjb3BlIGZvciBzbG90cywgZWxlbWVudHMgYW5kIGNvbXBvbmVudHMuXG4gICAgICAgIGNvbnN0IG5hbWUgPSBhdHRycy5kaXJlY3RpdmVzW1wiQG5hbWVcIl0/LnZhbHVlID8/IFwiZGVmYXVsdFwiO1xuICAgICAgICBjb25zdCBzbG90ID0gcmVzdG9yZVNjb3BlLmdldChcIiRzbG90c1wiKT8uW25hbWVdO1xuICAgICAgICBpZiAoc2xvdCkge1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGUuY2FsbGVyID8/IHJlc3RvcmVTY29wZTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNpYmxpbmdzKHNsb3QsIHBhcmVudCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIpIHtcbiAgICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgcGFyZW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBlbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChub2RlLm5hbWUpO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBzZWxlY3Rpb24uaGFzKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudCkpIHtcbiAgICAgICAgc2VsZWN0aW9uLmFkZChlbGVtZW50KTtcbiAgICAgIH1cbiAgICAgIHJlc3RvcmVTY29wZS5zZXQoXCIkcmVmXCIsIGVsZW1lbnQpO1xuXG4gICAgICAvLyBDb21wYXJlIGFnYWluc3QgYW4gZW1wdHkgcmVnaXN0cnkgd2l0aG91dCByZWFkaW5nIGEgbGF6eSBjb21wb25lbnQgZ2V0dGVyLlxuICAgICAgY29uc3QgY2FuZGlkYXRlID0gdGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdO1xuICAgICAgaWYgKGNhbmRpZGF0ZSAmJiBjYW5kaWRhdGUgIT09ICh7fSBhcyBDb21wb25lbnRSZWdpc3RyeSlbbm9kZS5uYW1lXSkge1xuICAgICAgICB1c2VET01SZWZyZXNoKHRoaXMuYnJhbmNoKTtcbiAgICAgICAgY29uc3QgYXJnc0F0dHIgPSBhdHRycy5hcmdzO1xuICAgICAgICBjb25zdCBhcmdzID0gdW50cmFja2VkKCgpID0+IHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICBjb25zdCBzbG90cyA9IGNhcHR1cmVTbG90cyhub2RlLmNoaWxkcmVuKTtcblxuICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChhcmdzQXR0ci5sZW5ndGggJiYgcmVzdG9yZVNjb3BlLmtleWVkKSB7XG4gICAgICAgICAga2V5ZWRBcmdzLnNldChhcmdzLCBmYWxzZSk7XG4gICAgICAgICAgYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkgeyBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpOyB9XG4gICAgICAgICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgLy8gS2VlcCB0aGUgaG9zdCBpbiB0aGUgbGlzdCB1bnRpbCByZXRyeSwgYnV0IHJldGlyZSBjb250cm9sc1xuICAgICAgICAgICAgICAvLyBhbmQgaGFuZGxlcnMgYmVmb3JlIHRoZXkgY2FuIHdyaXRlIHRvIHRoZSBwcmV2aW91cyByZWNvcmQuXG4gICAgICAgICAgICAgIGlmICh0aGlzLmJyYW5jaCkgdGhpcy5icmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgICAgICAgICAgIHJlcGxhY2VDaGlsZHJlbihlbGVtZW50KTtcbiAgICAgICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgaWYgKGVudHJ5Py5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgICAgICAgbW91bnRMYXp5KHRoaXMsIGVsZW1lbnQsIGVudHJ5LCByZXN0b3JlU2NvcGUsIGJyYW5jaCwgKGNscywgZmFsbGJhY2ssIGF0dGFjaGVkKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBub2RlcyA9IGZhbGxiYWNrID8gcGFyc2VDb21wb25lbnQoY2xzKSA6IGVudHJ5Lm5vZGVzO1xuICAgICAgICAgICAgY29uc3Qgb3duZXIgPSBmYWxsYmFjayAmJiBicmFuY2ggPyB7IGJvdW5kYXJ5OiBicmFuY2guYm91bmRhcnkgfSA6IGJyYW5jaDtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIGZhbGxiYWNrID8ge30gOiBhcmdzKTtcbiAgICAgICAgICAgIGlmIChhdHRhY2hlZCgpKSB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cywgb3duZXIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGxpc3RlbiBvZiBhdHRycy5ldmVudHMpIGxpc3RlbihlbGVtZW50LCB0aGlzLmludGVycHJldGVyLCB0aGlzKTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXN0b3JlU2NvcGUuc2V0KHByb3BOYW1lLCBlbGVtZW50KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBlbGVtZW50KTtcbiAgICAgIGNvbnN0IGJpbmRpbmcgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGJpbmRcIl07XG4gICAgICBpZiAoYmluZGluZykge1xuICAgICAgICBiaW5kQ29udHJvbChlbGVtZW50LCAoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYmluZGluZy52YWx1ZSwgdW5kZWZpbmVkLCBcInJlZmVyZW5jZVwiKSwgZm4gPT4gdGhpcy5iaW5kaW5nKGJpbmRpbmcsIGZuKSk7XG4gICAgICB9IGVsc2Ugc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgICByZXR1cm4gZWxlbWVudDtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICAvLyBBdHRyaWJ1dGUgYmluZGluZ3MgbWF5IGFscmVhZHkgZXhpc3QgYmVmb3JlIHRoZSBlbGVtZW50IGlzIGluc2VydGVkLlxuICAgICAgaWYgKGVsZW1lbnQpIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICB0aHJvdyBlbGVtZW50RXJyb3IoZSwgbm9kZS5uYW1lKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnczogS05vZGUuQXR0cmlidXRlW10pOiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHtcbiAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIGFueT4gPSB7fTtcbiAgICBmb3IgKGNvbnN0IGFyZyBvZiBhcmdzKSB7XG4gICAgICBjb25zdCBrZXkgPSBhcmcubmFtZS5zcGxpdChcIjpcIilbMV07XG4gICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgL15vbi9pLnRlc3Qoa2V5KSAmJlxuICAgICAgICAgIC9eXFxzKltcXHckLl0rXFxzKlxcKC4qXFwpXFxzKiQvLnRlc3QoYXJnLnZhbHVlKSAmJiAhYXJnLnZhbHVlLmluY2x1ZGVzKFwiPT5cIikpIHtcbiAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBAOiR7a2V5fT1cIiR7YXJnLnZhbHVlfVwiIHJ1bnMgZHVyaW5nIHJlbmRlci4gUGFzcyBhIGhhbmRsZXIuYCk7XG4gICAgICB9XG4gICAgICByZXN1bHRba2V5XSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhcmcudmFsdWUsIHVuZGVmaW5lZCwgXCJyZWZlcmVuY2VcIik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudFJvb3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSkge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5yZXNvbHZlTm9kZXModGFnKTtcbiAgICBjb25zdCBDbGFzcyA9IHRoaXMucmVnaXN0cnlbdGFnXS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3M7XG4gICAgcmV0dXJuIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgdGFnLCBDbGFzcywgYXJncywgbm9kZXMpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Q29tcG9uZW50KENsYXNzOiBDb21wb25lbnRDbGFzcywgY29udGFpbmVyOiBIVE1MRWxlbWVudCwgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge30sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSBwYXJzZUNvbXBvbmVudChDbGFzcyk7XG4gICAgdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCBcImRpdlwiLCBDbGFzcywgeyBwYXJhbXM6IHBhcmFtcyB9LCBub2RlcywgY3VycmVudCk7XG4gIH1cblxuICBwcml2YXRlIG1vdW50SG9zdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBDbGFzczogQ29tcG9uZW50Q2xhc3MsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+LCBub2RlczogS05vZGUuS05vZGVbXSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pIHtcbiAgICBjb25zdCBob3N0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCh0YWcpO1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICBpZiAoIW1vdW50KSByZXR1cm47XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gZmlyc3RDaGlsZChjb250YWluZXIpO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICBpZiAocHJldmlvdXMpIGRldGFjaChwcmV2aW91cywgY29udGFpbmVyKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyLCBob3N0KTtcbiAgICBpZiAoc3RhbGUoKSkgeyByZW1vdmVOb2RlKGhvc3QpOyByZXR1cm47IH1cbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICByZW1vdmVOb2RlKGhvc3QpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmZ1bmN0aW9uIGltcG9ydGVkKG06IFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPikge1xuICByZXR1cm4gT2JqZWN0LnZhbHVlcyhtKVswXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKGltcG9ydGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGNvbnN0IHNlbGVjdGVkID0gY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXTtcbiAgaWYgKCFzZWxlY3RlZCB8fCBzZWxlY3RlZCA9PT0gKHt9IGFzIENvbXBvbmVudFJlZ2lzdHJ5KVtlbnRyeVRhZ10pIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHRhZzogZW50cnlUYWcgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoY29uZmlnKTtcblxuICBpZiAoY29uZmlnLm1vZGUpIHtcbiAgICB0cmFuc3BpbGVyLm1vZGUgPSBjb25maWcubW9kZTtcbiAgfVxuXG4gIHJldHVybiB0cmFuc3BpbGVyLm1vdW50Um9vdChyb290LCBlbnRyeVRhZywgY29uZmlnLmFyZ3MpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgcmV0aXJpbmcgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSByZXRyeWluZz86IGJvb2xlYW47XG4gICAgcHJpdmF0ZSBpbnB1dHM/OiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+O1xuXG4gICAgY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICBpZiAoIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgLy8gQW4gaW5wdXQgbWFwIHdpdGggbm8gYXBwIG1lYW5zIHNldHVwIG9yIHRlYXJkb3duIGlzIGluIHByb2dyZXNzLlxuICAgICAgaWYgKHRoaXMuaW5wdXRzICYmICF0aGlzLmFwcD8uJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgaWYgKHJldGlyaW5nLmluY2x1ZGVzKHRoaXMpKSByZXR1cm4gcXVldWVNaWNyb3Rhc2soKCkgPT4gdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpKTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIGlmICghdGhpcy5hcHApIHRoaXMuaW5wdXRzID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH1cblxuICAgIGF0dHJpYnV0ZUNoYW5nZWRDYWxsYmFjayhuYW1lOiBzdHJpbmcsIF9vbGRWYWx1ZTogc3RyaW5nIHwgbnVsbCwgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGNvbnN0IGlucHV0ID0gdGhpcy5pbnB1dHM/LltuYW1lXTtcbiAgICAgIGlmIChpbnB1dCkgaW5wdXQudmFsdWUgPSB2YWx1ZTtcbiAgICB9XG5cbiAgICBkaXNjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgRE9NIG1vdmUgYWxzbyB0cmlnZ2VycyBkaXNjb25uZWN0IGFuZCByZWNvbm5lY3QuXG4gICAgICAvLyBJbnB1dHMgZXhpc3QgYmVmb3JlIGJvb3RzdHJhcCByZXR1cm5zLCBldmVuIGR1cmluZyBvbk1vdW50LlxuICAgICAgLy8gQSByZXRyeSB0aGF0IHJldGlyZXMgaXRzZWxmIGFnYWluIG11c3Qgbm90IGxvb3AgaW4gbWljcm90YXNrcy5cbiAgICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnB1dHM7XG4gICAgICBjb25zdCByZXRyeSA9ICF0aGlzLnJldHJ5aW5nO1xuICAgICAgcXVldWVNaWNyb3Rhc2soKCkgPT4ge1xuICAgICAgICBjb25zdCBhcHAgPSB0aGlzLmFwcDtcbiAgICAgICAgaWYgKCFhcHAgfHwgcHJldmlvdXMgIT09IHRoaXMuaW5wdXRzKSByZXR1cm47XG4gICAgICAgIGlmICghdGhpcy5pc0Nvbm5lY3RlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgYXR0cmlidXRlIHdyaXRlcnMgYmVmb3JlIHRlYXJkb3duLiBBIHN5bmNocm9ub3VzIG1vdmVcbiAgICAgICAgICAvLyBmcm9tIG9uRGVzdHJveSB3aWxsIGJlIGhhbmRsZWQgYnkgdGhlIHNhbWUgcmV0cnkgYmVsb3cuXG4gICAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBpZiAoIWNsZWFyKGFwcC50cmFuc3BpbGVyLCB0aGlzKSkgcmV0dXJuO1xuICAgICAgICAgIH0gZmluYWxseSB7IHRoaXMuaW5wdXRzID0gdW5kZWZpbmVkOyB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHJldHJ5ICYmIHRoaXMuaXNDb25uZWN0ZWQgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHtcbiAgICAgICAgICB0aGlzLnJldHJ5aW5nID0gdHJ1ZTtcbiAgICAgICAgICB0cnkgeyB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCk7IH0gZmluYWxseSB7IHRoaXMucmV0cnlpbmcgPSBmYWxzZTsgfVxuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iXSwibmFtZXMiOlsidGV4dCIsIlNldCIsIlRlbXBsYXRlIiwiU3RyaW5nIiwiTnVtYmVyIiwiUGlwZWxpbmUiLCJEZWJ1ZyIsIk5ldyIsIlR5cGVvZiIsIlZvaWQiLCJUb2tlblR5cGUuVHlwZW9mIiwiVG9rZW5UeXBlLk1pbnVzIiwiVG9rZW5UeXBlLkJhbmciLCJUb2tlblR5cGUuVGlsZGUiLCJUb2tlblR5cGUuRG9sbGFyIiwiVG9rZW5UeXBlLlBsdXNQbHVzIiwiVG9rZW5UeXBlLk1pbnVzTWludXMiLCJUb2tlblR5cGUuRW9mIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiVG9rZW5UeXBlLklkZW50aWZpZXIiLCJUb2tlblR5cGUuV2l0aCIsIlRva2VuVHlwZS5PZiIsIkV4cHIuRWFjaCIsIlRva2VuVHlwZS5TZW1pY29sb24iLCJUb2tlblR5cGUuRXF1YWwiLCJFeHByLkJpbmFyeSIsIkV4cHIuVmFyaWFibGUiLCJFeHByLkFzc2lnbiIsIkV4cHIuR2V0IiwiRXhwci5TZXQiLCJLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFIiwiVG9rZW5UeXBlLlBpcGVsaW5lIiwiRXhwci5QaXBlbGluZSIsIlRva2VuVHlwZS5RdWVzdGlvbiIsIlRva2VuVHlwZS5Db2xvbiIsIkV4cHIuVGVybmFyeSIsIlRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uIiwiRXhwci5OdWxsQ29hbGVzY2luZyIsIk5vZGUiLCJUb2tlblR5cGUuQW5kIiwiVG9rZW5UeXBlLk9yIiwiRXhwci5Mb2dpY2FsIiwiRXhwci5UeXBlb2YiLCJFeHByLlVuYXJ5IiwiRXhwci5Qb3N0Zml4IiwiVG9rZW5UeXBlLk5ldyIsIlRva2VuVHlwZS5RdWVzdGlvbkRvdCIsIlRva2VuVHlwZS5MZWZ0UGFyZW4iLCJUb2tlblR5cGUuUmlnaHRQYXJlbiIsIkV4cHIuTmV3IiwiRXhwci5DYWxsIiwiVG9rZW5UeXBlLkxlZnRCcmFja2V0IiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCIsIlRva2VuVHlwZS5Eb3QiLCJFeHByLktleSIsIlRva2VuVHlwZS5Db21tYSIsIlRva2VuVHlwZS5BcnJvdyIsIlRva2VuVHlwZS5Eb3REb3REb3QiLCJFeHByLlNwcmVhZCIsIlRva2VuVHlwZS5SaWdodEJyYWNlIiwiVG9rZW5UeXBlLkZhbHNlIiwiRXhwci5MaXRlcmFsIiwiVG9rZW5UeXBlLlRydWUiLCJUb2tlblR5cGUuTnVsbCIsIlRva2VuVHlwZS5VbmRlZmluZWQiLCJUb2tlblR5cGUuTnVtYmVyIiwiVG9rZW5UeXBlLlN0cmluZyIsIlRva2VuVHlwZS5UZW1wbGF0ZSIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiVG9rZW5UeXBlLkxlZnRCcmFjZSIsIkV4cHIuTGlzdCIsIlRva2VuVHlwZS5Wb2lkIiwiRXhwci5Wb2lkIiwiVG9rZW5UeXBlLkRlYnVnIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkciLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSIiwic2lnbmFsIiwiZXJyb3IiLCJwZW5kaW5nIiwiaGlzdG9yeSIsInF1ZXVlIiwiZmx1c2giLCJLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEIiwid2F0Y2giLCJpbXBvcnRlZCIsIlBhcnNlciIsIktFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04iLCJsb2NhbHMiLCJwcmVmaXgiLCJLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSIsIktFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSIsIlRva2VuVHlwZS5NaW51c0VxdWFsIiwiVG9rZW5UeXBlLlNsYXNoIiwiVG9rZW5UeXBlLlNsYXNoRXF1YWwiLCJUb2tlblR5cGUuU3RhciIsIlRva2VuVHlwZS5TdGFyRXF1YWwiLCJUb2tlblR5cGUuUGVyY2VudCIsIlRva2VuVHlwZS5QZXJjZW50RXF1YWwiLCJUb2tlblR5cGUuUGx1cyIsIlRva2VuVHlwZS5QbHVzRXF1YWwiLCJUb2tlblR5cGUuUGlwZSIsIlRva2VuVHlwZS5DYXJldCIsIlRva2VuVHlwZS5HcmVhdGVyIiwiVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbCIsIlRva2VuVHlwZS5MZXNzIiwiVG9rZW5UeXBlLkxlc3NFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWwiLCJUb2tlblR5cGUuSW5zdGFuY2VvZiIsIlRva2VuVHlwZS5JbiIsIlRva2VuVHlwZS5MZWZ0U2hpZnQiLCJUb2tlblR5cGUuUmlnaHRTaGlmdCIsIktFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLk5PVF9BX0NMQVNTIiwib2JzZXJ2ZSIsIkVsZW1lbnQiLCJhdHRyaWJ1dGVzIiwiY2hpbGRyZW4iLCJLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiTm9kZS5Eb2N0eXBlIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIktFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCIsIk5vZGUuRWxlbWVudCIsIktFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUiLCJOb2RlLkF0dHJpYnV0ZSIsIk5vZGUuVGV4dCIsImZhaWx1cmVzIiwiZGlzcG9zZWQiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsImJpbmRpbmdzIiwiZWZmZWN0cyIsImVsZW1lbnQiLCJjYXVzZSIsIktFcnJvckNvZGUuUlVOVElNRV9FUlJPUiIsImNoZWNrIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJmYWlsdXJlIiwicmVtb3ZlIiwiY29udGVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwicGFyZW50IiwibWF0Y2giLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCJdLCJtYXBwaW5ncyI6IkFBQ08sTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSw0QkFBNEI7QUFDbEMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSxvQkFBb0I7QUFDMUIsTUFBTSwyQkFBMkI7QUFDakMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSx3QkFBd0I7QUFFOUIsTUFBTSxpQ0FBaUM7QUFDdkMsTUFBTSxtQkFBbUI7QUFDekIsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSwwQkFBMEI7QUFDaEMsTUFBTSx3QkFBd0I7QUFDOUIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0sb0JBQW9CO0FBQzFCLE1BQU0sZ0JBQWdCO0FBQ3RCLE1BQU0sd0JBQXdCO0FDMUI5QixNQUFNLGFBQWE7QUFBQTtBQUFBLEVBRXhCLHdCQUF3QjtBQUFBLEVBQ3hCLDJCQUEyQjtBQUFBO0FBQUEsRUFFM0Isc0JBQXNCO0FBQUEsRUFDdEIscUJBQXFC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
