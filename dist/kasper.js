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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmNvbnN0IHByZWZpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0PFRva2VuSWQ+KFtcbiAgVG9rZW5UeXBlLlR5cGVvZixcbiAgVG9rZW5UeXBlLk1pbnVzLFxuICBUb2tlblR5cGUuQmFuZyxcbiAgVG9rZW5UeXBlLlRpbGRlLFxuICBUb2tlblR5cGUuRG9sbGFyLFxuICBUb2tlblR5cGUuUGx1c1BsdXMsXG4gIFRva2VuVHlwZS5NaW51c01pbnVzXG5dKTtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0eXBlOiBUb2tlbklkKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBpZiAocHJlZml4Lmhhcyh0aGlzLnBlZWsoKS50eXBlKSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzKSA/PyB0aGlzLm1hdGNoKFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbikge1xuICAgICAgZG8ge1xuICAgICAgICBjb25zdCBwYXJhbSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLklkZW50aWZpZXIpO1xuICAgICAgICBpZiAoIXBhcmFtKSB7XG4gICAgICAgICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHBhcmFtcy5wdXNoKHBhcmFtKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5SaWdodFBhcmVuKSAmJiB0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBwYXJhbXM7XG4gICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gY2xvc2UpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBjb25zdCBkZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjb2RlID49IDQ4ICYmIGNvZGUgPD0gNTc7XG59XG5cbi8vIEFTQ0lJIGxldHRlcnMsIGRvbGxhciBzaWduIGFuZCB1bmRlcnNjb3JlIGFyZSB2YWxpZCBpZGVudGlmaWVyIHN0YXJ0cy5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gKGNvZGUgPj0gOTcgJiYgY29kZSA8PSAxMjIpIHx8IChjb2RlID49IDY1ICYmIGNvZGUgPD0gOTApIHx8IGNvZGUgPT09IDM2IHx8IGNvZGUgPT09IDk1O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNvZGUpIHx8IGlzRGlnaXQoY29kZSk7XG59XG4iLCJpbXBvcnQgeyBpc0FscGhhLCBpc0FscGhhTnVtZXJpYywgaXNEaWdpdCB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjb21tZW50RW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gSW5kZXggY2hpbGRyZW4gYnkgY2hhcmFjdGVyIGNvZGUuIEEgbGVhZiBoYXMgbGVuZ3RoIHplcm8uXG5pbnRlcmZhY2UgT3BlcmF0b3IgZXh0ZW5kcyBBcnJheTxPcGVyYXRvcj4ge1xuICB0eXBlPzogVG9rZW5JZDtcbn1cblxuLy8gRWFjaCBwcmVmaXggb2YgYSBtdWx0aS1jaGFyYWN0ZXIgb3BlcmF0b3IgaXMgaXRzZWxmIGEgdmFsaWQgdG9rZW4uXG4vLyBCdWlsZCBhIHByZWZpeCB0cmVlIG9uY2UgdG8gbWF0Y2ggdGhlIGxvbmdlc3Qgc3BlbGxpbmcgd2l0aG91dCBtYWtpbmdcbi8vIHRlbXBvcmFyeSBzdWJzdHJpbmdzIG9uIGVhY2ggc2Nhbi5cbmZ1bmN0aW9uIGxvb2t1cFRhYmxlcygpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuSWQ+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgY29uc3Qgcm9vdDogT3BlcmF0b3IgPSBbXTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWUsICwgLi4uc3ltYm9sc10sIGluZGV4KSA9PiB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBub2RlID0gbm9kZVtjaGFyLmNoYXJDb2RlQXQoMCldID8/PSBbXTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHsgd29yZHM6IHdvcmRzLCBvcGVyYXRvcnM6IHJvb3QgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuLy8gU3RpY2t5IG1hdGNoaW5nIHN0YXJ0cyBhdCB0aGUgZGlnaXQgYWxyZWFkeSByZWNvZ25pemVkIGJ5IHRoZSBzY2FubmVyLlxuLy8gS2VlcCB0aGUgZnVsbCBzcGVsbGluZywgaW5jbHVkaW5nIGFueSBpbmNvbXBsZXRlIGV4cG9uZW50LCBpbiBvbmUgdG9rZW4uXG5jb25zdCBudW1iZXIgPSAvXFxkKyg/OlxcLlxcZCspPyg/OltlRV1bKy1dP1xcZCopPy95O1xuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBTb3VyY2UgZnJvbSB0aGUgbW9zdCByZWNlbnQgc2Nhbi4gKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogVG9rZW5zIGVtaXR0ZWQgc28gZmFyLCBpbmNsdWRpbmcgYSBwYXJ0aWFsIHJlc3VsdCBpZiBzY2FubmluZyBmYWlscy4gKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IHRva2VuczogVG9rZW5bXSA9IFtdO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIC8vIENvbHVtbnMgY291bnQgZnJvbSB0aGUgbW9zdCByZWNlbnQgbmV3bGluZSB0byB0aGUgZW5kIG9mIGVhY2ggdG9rZW4uXG4gICAgbGV0IGN1cnJlbnQgPSAwLCBsaW5lID0gMSwgbGluZVN0YXJ0ID0gMDtcblxuICAgIHdoaWxlIChjdXJyZW50IDwgc291cmNlLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBjdXJyZW50O1xuICAgICAgY29uc3QgY2hhciA9IHNvdXJjZVtjdXJyZW50KytdO1xuICAgICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgICAgbGluZSsrO1xuICAgICAgICBsaW5lU3RhcnQgPSBjdXJyZW50O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcdFwiIHx8IGNoYXIgPT09IFwiXFxyXCIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBjb2RlID0gc291cmNlLmNoYXJDb2RlQXQoc3RhcnQpO1xuICAgICAgY29uc3QgY29tbWVudCA9IGNoYXIgPT09IFwiL1wiICYmIGNvbW1lbnRFbmQoc291cmNlLCBzdGFydCk7XG4gICAgICBsZXQgdHlwZTogVG9rZW5JZCwgdGV4dDogc3RyaW5nLCBsaXRlcmFsOiBzdHJpbmcgfCBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICAgIGlmIChjb21tZW50IHx8IGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHtcbiAgICAgICAgLy8gT25seSBzdHJpbmdzIGFuZCBjb21tZW50cyBjYW4gc3BhbiBsaW5lcy4gQSBtaXNzaW5nIHRlcm1pbmF0b3JcbiAgICAgICAgLy8gc3RpbGwgYWR2YW5jZXMgdG8gRU9GIHNvIHRoZSBkaWFnbm9zdGljIGhhcyB0aGUgcmlnaHQgbG9jYXRpb24uXG4gICAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnQgfHwgc291cmNlLmluZGV4T2YoY2hhciwgY3VycmVudCk7XG4gICAgICAgIHdoaWxlIChjdXJyZW50IDwgKGVuZCA8IDAgPyBzb3VyY2UubGVuZ3RoIDogZW5kKSkge1xuICAgICAgICAgIGlmIChzb3VyY2VbY3VycmVudCsrXSA9PT0gXCJcXG5cIikge1xuICAgICAgICAgICAgbGluZSsrO1xuICAgICAgICAgICAgbGluZVN0YXJ0ID0gY3VycmVudDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGVuZCA8IDApIHtcbiAgICAgICAgICBjb25zdCBsb2NhdGlvbiA9IHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfTtcbiAgICAgICAgICBpZiAoY29tbWVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCBsb2NhdGlvbik7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogY2hhciB9LCBsb2NhdGlvbik7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbW1lbnQpIGNvbnRpbnVlO1xuICAgICAgICB0eXBlID0gY2hhciA9PT0gXCJgXCIgPyBUb2tlblR5cGUuVGVtcGxhdGUgOiBUb2tlblR5cGUuU3RyaW5nO1xuICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgICBsaXRlcmFsID0gdGV4dC5zbGljZSgxLCAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzQWxwaGEoY29kZSkpIHtcbiAgICAgICAgd2hpbGUgKGlzQWxwaGFOdW1lcmljKHNvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjb2RlKSkge1xuICAgICAgICBudW1iZXIubGFzdEluZGV4ID0gc3RhcnQ7XG4gICAgICAgIG51bWJlci50ZXN0KHNvdXJjZSk7XG4gICAgICAgIGN1cnJlbnQgPSBudW1iZXIubGFzdEluZGV4O1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NvZGVdO1xuICAgICAgICBpZiAoIW9wKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIsIHsgY2hhcjogY2hhciB9LFxuICAgICAgICAgICAgeyBzb3VyY2U6IHNvdXJjZSwgbGluZTogbGluZSwgY29sOiBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSB9KTtcbiAgICAgICAgfVxuICAgICAgICB3aGlsZSAob3AubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgbG9uZ2VyID0gb3Bbc291cmNlLmNoYXJDb2RlQXQoY3VycmVudCldO1xuICAgICAgICAgIGlmICghbG9uZ2VyKSBicmVhaztcbiAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgb3AgPSBsb25nZXI7XG4gICAgICAgIH1cbiAgICAgICAgdHlwZSA9IG9wLnR5cGU7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKHR5cGUsIHRleHQsIGxpdGVyYWwsIGxpbmUsIGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxKSk7XG4gICAgfVxuICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCBsaW5lLCAwKSk7XG4gICAgcmV0dXJuIHRva2VucztcbiAgfVxufVxuIiwiLy8gVjggbWF5IGtlZXAgZXZlcnkgcmVjZWl2ZXIgb24gdGhlIGNhbGwgc3RhY2sgcmVhY2hhYmxlIHZpYSBzaWduYWwucmVhc29uLlxuLy8gUmVzb2x2ZSB0aGUgbGF6eSBzdGFjayBiZWZvcmUgc2hhcmluZyBhIGZyZXNoIGNhbmNlbGxhdGlvbiB3aXRoIGxpc3RlbmVycy5cbmV4cG9ydCBmdW5jdGlvbiBhYm9ydE93bmVyKG93bmVyPzogQWJvcnRDb250cm9sbGVyKSB7XG4gIGlmICghb3duZXIpIHJldHVybjtcbiAgY29uc3QgcmVhc29uID0gbmV3IERPTUV4Y2VwdGlvbihcIk9wZXJhdGlvbiBhYm9ydGVkXCIsIFwiQWJvcnRFcnJvclwiKTtcbiAgdHJ5IHsgdm9pZCByZWFzb24uc3RhY2s7IH0gY2F0Y2ggeyAvKiBjdXN0b20gc3RhY2sgZm9ybWF0dGVyICovIH1cbiAgb3duZXIuYWJvcnQocmVhc29uKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9uQWJvcnQoc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCwgc3RvcDogKCkgPT4gdm9pZCkge1xuICBpZiAoc2lnbmFsPy5hYm9ydGVkKSBzdG9wKCk7XG4gIGVsc2Ugc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xufVxuIiwiLy8vIDxyZWZlcmVuY2UgbGliPVwiZXMyMDIxLndlYWtyZWZcIiAvPlxuXG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuXG5leHBvcnQgdHlwZSBFcnJvclBoYXNlID0gJ3JlbmRlcicgfCAnd2F0Y2hlcicgfCAnZXZlbnQnO1xuXG5leHBvcnQgdHlwZSBFcnJvckhhbmRsZXJGbiA9IChcbiAgZXJyb3I6IEVycm9yLFxuICBjb250ZXh0OiB7IGNvbXBvbmVudD86IGFueTsgcGhhc2U6IEVycm9yUGhhc2UgfVxuKSA9PiB2b2lkO1xuXG5sZXQgZ2xvYmFsSGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCBudWxsID0gbnVsbDtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldEVycm9ySGFuZGxlcihoYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICBnbG9iYWxIYW5kbGVyID0gaGFuZGxlciA/PyBudWxsO1xufVxuXG4vLyBUaHJvd24gdmFsdWVzIG1heSBsYWNrIGEgcHJvdG90eXBlIG9yIHRocm93IGR1cmluZyBjb252ZXJzaW9uLlxuZnVuY3Rpb24gbm9ybWFsaXplKGVycm9yOiB1bmtub3duKSB7XG4gIHRyeSB7IHJldHVybiBlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IgOiBuZXcgRXJyb3IoU3RyaW5nKGVycm9yKSk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gbmV3IEVycm9yKFwiVW5rbm93biBlcnJvclwiKTsgfVxufVxuXG50eXBlIFJlcG9ydCA9IChlcnJvcjogdW5rbm93bikgPT4gdm9pZDtcbi8vIENvbnN1bWVycyB0YXJnZXRpbmcgRVMyMDIwIG5lZWQgbm8gYW1iaWVudCBXZWFrUmVmIGRlY2xhcmF0aW9uLlxudHlwZSBSZWZlcmVuY2U8VD4gPSB7IGRlcmVmKCk6IFQgfCB1bmRlZmluZWQgfTtcbmNvbnN0IGhhbmRsZXJzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgV2Vha01hcDxSZWZlcmVuY2U8b2JqZWN0PiwgUmVwb3J0Pj4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHdlYWs8VCBleHRlbmRzIG9iamVjdD4ob3duZXI6IFQpOiBSZWZlcmVuY2U8VD4gfCBmYWxzZSB7XG4gIHJldHVybiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihvd25lcik7XG59XG5cbi8vIEEgcGVuZGluZyBwcm9taXNlIGNhbiBvdXRsaXZlIGFuIGVudGlyZSBhcHAuIEtlZXAgdGhlIHJlcG9ydGVyIGFsaXZlIG9ubHlcbi8vIHdoaWxlIGJvdGggaXRzIG93bmVyIGFuZCB0aGlzIHBhcnRpY3VsYXIgcHJvbWlzZSByZWFjdGlvbiBhcmUgcmVhY2hhYmxlLlxuZnVuY3Rpb24gcmVqZWN0KHJlZjogUmVmZXJlbmNlPG9iamVjdD4sIGVycm9yOiB1bmtub3duKSB7XG4gIGNvbnN0IG93bmVyID0gcmVmLmRlcmVmKCk7XG4gIGlmIChvd25lcikgaGFuZGxlcnMuZ2V0KG93bmVyKT8uZ2V0KHJlZik/LihlcnJvcik7XG59XG5cbi8vIEtlZXAgYXdhaXQgaW4gaXRzIG93biBmcmFtZSBzbyBhIHN1c3BlbmRlZCBjb250aW51YXRpb24gY2Fubm90IHJldGFpbiB0aGVcbi8vIG93bmVyLiBOYXRpdmUgYXNzaW1pbGF0aW9uIGFsc28gaGFuZGxlcyB0aGVuYWJsZXMgd2l0aG91dCByZWFkaW5nIHRoZW4gdHdpY2UuXG5hc3luYyBmdW5jdGlvbiBzZXR0bGUocmVzdWx0OiB1bmtub3duLCByZXBvcnQ6IFJlcG9ydCkge1xuICB0cnkgeyBhd2FpdCByZXN1bHQ7IH0gY2F0Y2ggKGVycm9yKSB7IHJlcG9ydChlcnJvcik7IH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyRmFpbHVyZShvd25lcjogb2JqZWN0IHwgdW5kZWZpbmVkLCBlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZVJlc3VsdChyZXN1bHQ6IHVua25vd24sIG93bmVyPzogb2JqZWN0LCByZXBvcnQ/OiBSZXBvcnQpIHtcbiAgaWYgKCFyZXN1bHQgfHwgKHR5cGVvZiByZXN1bHQgIT09IFwib2JqZWN0XCIgJiYgdHlwZW9mIHJlc3VsdCAhPT0gXCJmdW5jdGlvblwiKSkgcmV0dXJuO1xuICAvLyBBdm9pZCBzY2hlZHVsaW5nIHdvcmsgZm9yIHN5bmNocm9ub3VzIG9iamVjdCByZXN1bHRzLiBGb3IgYSBjdXN0b21cbiAgLy8gdGhlbmFibGUsIHJlYWQgdGhlIG1ldGhvZCBvbmNlIGFuZCBrZWVwIG9ubHkgaXRzIGFkb3B0ZWQgcHJvbWlzZS5cbiAgdHJ5IHtcbiAgICBpZiAoIShyZXN1bHQgaW5zdGFuY2VvZiBQcm9taXNlKSkge1xuICAgICAgY29uc3QgdGhlbiA9IChyZXN1bHQgYXMgUHJvbWlzZUxpa2U8dW5rbm93bj4pLnRoZW47XG4gICAgICBpZiAodHlwZW9mIHRoZW4gIT09IFwiZnVuY3Rpb25cIikgcmV0dXJuO1xuICAgICAgcmVzdWx0ID0gUHJvbWlzZS5yZXNvbHZlKHsgdGhlbjogRnVuY3Rpb24ucHJvdG90eXBlLmJpbmQuY2FsbCh0aGVuLCByZXN1bHQpIH0pO1xuICAgIH1cbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICByZXN1bHQgPSBQcm9taXNlLnJlamVjdChlcnJvcik7XG4gIH1cbiAgcmVwb3J0ID8/PSByZW5kZXJGYWlsdXJlLmJpbmQobnVsbCwgb3duZXIpO1xuICBjb25zdCByZWYgPSBvd25lciAmJiB3ZWFrKG93bmVyKTtcbiAgaWYgKHJlZikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHBlbmRpbmcuc2V0KHJlZiwgcmVwb3J0KTtcbiAgICAvLyBBIGNsb3N1cmUgaGVyZSBjYW4gY2FwdHVyZSBvd25lciBhZnRlciBtaW5pZmllciBpbmxpbmluZy5cbiAgICByZXBvcnQgPSByZWplY3QuYmluZChudWxsLCByZWYpO1xuICB9XG4gIHZvaWQgc2V0dGxlKHJlc3VsdCwgcmVwb3J0KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJ1blRhc2soaW5zdGFuY2U6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgdGFzazogKCgpID0+IHZvaWQpIHwgXCJvbkNoYW5nZXNcIiB8IFwib25SZW5kZXJcIiB8IFwib25EZXN0cm95XCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBub3JtYWxpemUoZXJyb3IpO1xuICBjb25zdCBsb2cgPSAoKSA9PiB7XG4gICAgdHJ5IHsgY29uc29sZS5lcnJvcihgW0thc3Blcl0gRXJyb3IgZHVyaW5nICR7cGhhc2V9OmAsIGVycik7IH1cbiAgICBjYXRjaCB7IC8qIGEgYnJva2VuIGxvZ2dlciBtdXN0IG5vdCBpbnRlcnJ1cHQgb3RoZXIgYXBwbGljYXRpb25zICovIH1cbiAgfTtcbiAgY29uc3QgZmFsbGJhY2sgPSAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgICAgIGlmIChoYW5kbGVyKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChoYW5kbGVyKGVyciwgeyBjb21wb25lbnQ6IGNvbXBvbmVudCwgcGhhc2U6IHBoYXNlIH0pLCBjb21wb25lbnQsIGxvZyk7XG4gICAgfSBjYXRjaCB7IC8qIGxvZyB0aGUgb3JpZ2luYWwgZmFpbHVyZSAqLyB9XG4gICAgbG9nKCk7XG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSBjb21wb25lbnQ/Lm9uRXJyb3I7XG4gICAgaWYgKHR5cGVvZiBsb2NhbCA9PT0gXCJmdW5jdGlvblwiKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChSZWZsZWN0LmFwcGx5KGxvY2FsLCBjb21wb25lbnQsIFtlcnIsIHBoYXNlXSksIGNvbXBvbmVudCwgZmFsbGJhY2spO1xuICB9IGNhdGNoIHsgLyogdHJ5IHRoZSBhcHBsaWNhdGlvbiBoYW5kbGVyICovIH1cbiAgZmFsbGJhY2soKTtcbn1cbiIsImltcG9ydCB7IG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgTGlzdGVuZXIgPSAoKSA9PiB2b2lkO1xuLy8gVGhlIHNhbWUgY2FsbGFibGUgb3ducyBpdHMgcmVhZCBjdXJzb3IsIGRlcGVuZGVuY2llcyBhbmQgcXVldWUgZW50cnkuXG50eXBlIFN1YnNjcmliZXIgPSBMaXN0ZW5lciAmIHtcbiAgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT47XG4gIC8vIFVuZGVmaW5lZCBtZWFucyBpZGxlLiBOdWxsIHF1ZXVlcyBhIHJ1biB3aXRoIG5vIGluY29taW5nIHdyaXRlLlxuICBjYXVzZT86IFdyaXRlIHwgbnVsbDtcbiAgY3Vyc29yPzogbnVtYmVyO1xuICBkZXBzPzogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZD86IGJvb2xlYW47XG4gIHJ1bm5pbmc/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxuLy8gVGhlIGZpcnN0IHRyYWNrZWQgcmVhZCBhbHdheXMgaW5zdGFsbHMgYSBwcml2YXRlIGxpc3QuIEJpbmRpbmdzIHRoYXRcbi8vIHJlYWQgb25seSBwbGFpbiB2YWx1ZXMgbmV2ZXIgbmVlZCB0byBhbGxvY2F0ZSBhIGRlcGVuZGVuY3kgYXJyYXkuXG5jb25zdCBlbXB0eURlcGVuZGVuY2llczogU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoRGVwdGggPSAwO1xubGV0IGZsdXNoaW5nID0gZmFsc2U7XG5jb25zdCBjb21wdXRlZFF1ZXVlOiBDb21wdXRlZFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBnZW5lcmF0aW9uID0gMTtcbmxldCBtYXJrSW5kZXggPSAwO1xuLy8gTm9uemVybyB3aGlsZSByZWZyZXNoaW5nIGRlcml2ZWQgY2FsbGJhY2tzLiBOZXN0ZWQgcmVhZHMgcHVsbCBpbW1lZGlhdGVseS5cbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhbmVzdGluZykgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGxpbms6IFdyaXRlID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoIWNhdXNlIHx8IGRlc3RpbmF0aW9ucz8udGFyZ2V0ID09PSB0YXJnZXQgfHwgZGVzdGluYXRpb25zPy5vdGhlcnM/Lmhhcyh0YXJnZXQpKSByZXR1cm4gbGluaztcbiAgcnVucyA/Pz0gbmV3IE1hcCgpO1xuICBjb25zdCBoaXN0b3J5ID0gcnVucy5nZXQodGFyZ2V0KSA/PyAwO1xuICAvLyBPbmx5IGNoZWNrIGFuY2VzdHJ5IG9uY2UgYSBzaWduYWwgaXMgd3JpdHRlbiBmcmVxdWVudGx5IGluIHRoaXMgZmx1c2guXG4gIGlmICh0eXBlb2YgaGlzdG9yeSA9PT0gXCJudW1iZXJcIikge1xuICAgIHJ1bnMuc2V0KHRhcmdldCwgaGlzdG9yeSA8IDk5ID8gaGlzdG9yeSArIDEgOiBuZXcgV2Vha1NldCgpKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBmaXJzdCA9IGZpcnN0V3JpdGUodGFyZ2V0LCBjYXVzZSwgaGlzdG9yeSk7XG4gICAgaWYgKGZpcnN0ICYmIChmaXJzdC5yZXBsYXlzID0gKGZpcnN0LnJlcGxheXMgPz8gMCkgKyAxKSA+PSAxMDApIHtcbiAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgc2lnbmFsIHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICB9XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBCb3RoIGFuIGVmZmVjdCBhbmQgdGhlIG9ic2VydmVyIGJlaGluZCBhIGNvbXB1dGVkIG93biB0aGVpciBxdWV1ZWQgd3JpdGUuXG4vLyBDbGVhciBpdCBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzdWJzZXF1ZW50IGNoYW5nZSBjYW4gZW5xdWV1ZSBhbm90aGVyIHJ1bi5cbmZ1bmN0aW9uIGRpc3BhdGNoKHJ1bjogU3Vic2NyaWJlcikge1xuICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICBjYXVzZSA9IHJ1bi5jYXVzZSE7XG4gIHJ1bi5jYXVzZSA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcnVuKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoRGVwdGggfHwgZmx1c2hpbmcpIHJldHVybjtcbiAgZmx1c2hpbmcgPSB0cnVlO1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgbGV0IGVmZmVjdEluZGV4ID0gMCwgaW5kZXggPSAwO1xuICB0cnkge1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIENvbXB1dGVkU2lnbmFsLnNldHRsZSgpO1xuICAgICAgaWYgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgZGlzcGF0Y2goZWZmZWN0c1tlZmZlY3RJbmRleCsrXSk7XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgaWYgKG9ic2VydmVyLmRlcHNbb2JzZXJ2ZXIuY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQob2JzZXJ2ZXIpO1xuICAgICAgaWYgKGluZGV4ICE9PSB1bmRlZmluZWQgJiYgaW5kZXggPCBvYnNlcnZlci5jdXJzb3IpIHJldHVybjtcbiAgICAgIC8vIEEgc2luZ2xlIGRlcGVuZGVuY3kgaXMgY29tbW9uLiBTdGFydCB3aXRoIG9uZSBzbG90IGFuZCByZXVzZSB0aGVcbiAgICAgIC8vIHNhbWUgYXJyYXkgd2hlbiBsYXRlciBydW5zIGNoYW5nZSB0aGUgZmlyc3QgZGVwZW5kZW5jeS5cbiAgICAgIGlmICghb2JzZXJ2ZXIuZGVwcy5sZW5ndGgpIG9ic2VydmVyLmRlcHMgPSBbdGhpc107XG4gICAgICBlbHNlIHtcbiAgICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICAgICAgb2JzZXJ2ZXIuZGVwcy5wdXNoKHRoaXMpO1xuICAgICAgfVxuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgICBvYnNlcnZlci5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChtYXJrT25seSkge1xuICAgICAgICBpZiAoIWl0ZW0gfHwgaXRlbS5tYXJrZWQgPT09IGdlbmVyYXRpb24pIGNvbnRpbnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKGlzUXVldWVkKHN1YikpIGNvbnRpbnVlO1xuICAgICAgICBzdWIuY2F1c2UgPSBzb3VyY2U7XG4gICAgICB9XG4gICAgICBpZiAoaXRlbSkge1xuICAgICAgICBpdGVtLm1hcmtlZCA9IGdlbmVyYXRpb247XG4gICAgICAgIGNvbXB1dGVkUXVldWUucHVzaChpdGVtKTtcbiAgICAgIH0gZWxzZSBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdCkgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby10aGlzLWFsaWFzIC0tIGNsZWFyIHRoZSByZWZlcmVuY2Ugb24gc3RvcFxuICAgIGxldCBzb3VyY2U6IHRoaXMgfCB1bmRlZmluZWQgPSB0aGlzO1xuICAgIGNvbnN0IHdhdGNoOiBXYXRjaGVyPFQ+ID0gKHZhbHVlLCBvbGQpID0+IHtcbiAgICAgIC8vIEEgcXVldWVkIHdhdGNoZXIgY2FuIG91dGxpdmUgc3RvcCgpIG9yIHJ1biBiZWZvcmUgaXRzIGFib3J0IGxpc3RlbmVyLlxuICAgICAgaWYgKHNvdXJjZSAmJiAhYWJvcnQ/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoZm4odmFsdWUsIG9sZCksIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICB9O1xuICAgICh0aGlzLndhdGNoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh3YXRjaCk7XG4gICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgIGlmICghc291cmNlKSByZXR1cm47XG4gICAgICBzb3VyY2Uud2F0Y2hlcnMhLmRlbGV0ZSh3YXRjaCk7XG4gICAgICBpZiAoIXNvdXJjZS53YXRjaGVycyEuc2l6ZSkgc291cmNlLndhdGNoZXJzID0gdW5kZWZpbmVkO1xuICAgICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICAgIHNvdXJjZSA9IGZuID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gICAgfTtcbiAgICBvbkFib3J0KGFib3J0LCBzdG9wKTtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuXG4gIHVuc3Vic2NyaWJlKGZuOiBMaXN0ZW5lcikge1xuICAgIGlmICh0aGlzLnN1YnNjcmliZXJzPy5kZWxldGUoZm4pICYmICF0aGlzLnN1YnNjcmliZXJzLnNpemUpIHRoaXMuc3Vic2NyaWJlcnMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiB0cnVlOyB9XG4gIHRvU3RyaW5nKCkgeyByZXR1cm4gU3RyaW5nKHRoaXMudmFsdWUpOyB9XG4gIHBlZWsoKSB7IHJldHVybiB0aGlzLl92YWx1ZTsgfVxufVxuXG5jbGFzcyBDb21wdXRlZFNpZ25hbDxUPiBleHRlbmRzIFNpZ25hbDxUPiB7XG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIGZhbHNlOyB9XG4gIHJ1bjogU3Vic2NyaWJlcjtcbiAgbWFya2VkID0gMDtcbiAgcHJpdmF0ZSBwYXNzPzogbnVtYmVyO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgb2JzZXJ2ZShmbiwgb3B0aW9ucz8uc2lnbmFsLCB0aGlzKTtcbiAgfVxuXG4gIGNvbXB1dGUoZm46ICgpID0+IFQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbmV4dCA9IGZuKCk7XG4gICAgICBpZiAobGltaXQpIHRocm93IGxpbWl0O1xuICAgICAgLy8gQSBjYXVnaHQgcmVjdXJzaXZlIHJlYWQgY2FuIGZlZWQgYSBsb29wIG9mIGZhbGxiYWNrIHZhbHVlcy5cbiAgICAgIC8vIENoZWNrIHRoZSBsaXZlIGdyYXBoIG9ubHkgd2hlbiBhIG5vZGUgd291bGQgcHVibGlzaCB0d2ljZS5cbiAgICAgIGlmICh0aGlzLnBhc3MgPT09IHNldHRsZW1lbnQpIHRoaXMuaW5wdXRzKHRydWUpO1xuICAgICAgdGhpcy5wYXNzID0gc2V0dGxlbWVudDtcbiAgICAgIC8vIEEgZmFpbGVkIHJlYWQgY2FuIHJlY292ZXIgdG8gaXRzIHByZXZpb3VzIHZhbHVlLiBSZXRyeSBkZXBlbmRlbnRzXG4gICAgICAvLyB3aXRob3V0IGZhYnJpY2F0aW5nIGEgdmFsdWUgY2hhbmdlIGZvciB3YXRjaGVycy5cbiAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICB0aGlzLmZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgICBzdXBlci52YWx1ZSA9IG5leHQ7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIFJlZnJlc2ggZXJyb3IgY29uc3VtZXJzIG9uY2UgcGVyIHBhc3MsIGV2ZW4gb24gY29uc2VjdXRpdmUgZmFpbHVyZXMuXG4gICAgICBpZiAoIWxpbWl0ICYmIHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGxpbWl0ID8/IGVycm9yLCBwYXNzOiBsaW1pdCA/IC0xIDogc2V0dGxlbWVudCB9O1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgfVxuXG4gIC8vIFB1bGwgb25seSBtYXJrZWQgaW5wdXRzIGR1cmluZyBhIGJhdGNoLiBGb3IgYSBjeWNsZSBjaGVjaywgZm9sbG93XG4gIC8vIGFsbCBjdXJyZW50IHJlYWRzIGFuZCBpZ25vcmUgdGhlIHVudHJpbW1lZCB0YWlsIG9mIG9sZGVyIGRlcGVuZGVuY2llcy5cbiAgcHJpdmF0ZSBpbnB1dHMoY2hlY2tDeWNsZT86IGJvb2xlYW4pIHtcbiAgICBjb25zdCBzZWVuID0gbmV3IFNldDxDb21wdXRlZFNpZ25hbDxhbnk+PihbdGhpc10pO1xuICAgIGZvciAoY29uc3QgeyBydW4gfSBvZiBzZWVuKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJ1bi5jdXJzb3I7IGkrKykge1xuICAgICAgICBjb25zdCBpbnB1dCA9IHJ1bi5kZXBzW2ldO1xuICAgICAgICBpZiAoY2hlY2tDeWNsZSAmJiBpbnB1dCA9PT0gdGhpcykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCAmJiAoY2hlY2tDeWNsZSB8fCBpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pKSBzZWVuLmFkZChpbnB1dCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBzZWVuO1xuICB9XG5cbiAgLy8gRHJhaW4gb25seSBkZXJpdmVkIHZhbHVlcy4gQSByZWFkIGluc2lkZSBhIGJhdGNoIG11c3Qgbm90IHJlbGVhc2UgcGVuZGluZ1xuICAvLyBlZmZlY3RzIG9yIHdhdGNoZXJzLiBJdGVyYXRpb24gaW5jbHVkZXMgbmV3IHdvcmsgYXBwZW5kZWQgYnkgZWFybGllciBpdGVtcy5cbiAgc3RhdGljIHNldHRsZSh0YXJnZXQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gICAgd2hpbGUgKG1hcmtJbmRleCA8IGNvbXB1dGVkUXVldWUubGVuZ3RoKSBjb21wdXRlZFF1ZXVlW21hcmtJbmRleCsrXS5ub3RpZnkodHJ1ZSk7XG4gICAgLy8gQW4gZXhwbGljaXQgcmVhZCBpbnNpZGUgYSBiYXRjaCBzaG91bGQgbm90IGV4cG9zZSBpbnRlcm1lZGlhdGUgdmFsdWVzXG4gICAgLy8gZnJvbSB1bnJlbGF0ZWQgYnJhbmNoZXMuIFdhbGsgb25seSB0aGUgcmVxdWVzdGVkIGlucHV0cywgd2l0aG91dCByZWN1cnNpb24uXG4gICAgaWYgKHRhcmdldCAmJiB0YXJnZXQubWFya2VkICE9PSBnZW5lcmF0aW9uKSByZXR1cm47XG4gICAgY29uc3QgbmVlZGVkID0gdGFyZ2V0Py5pbnB1dHMoKTtcbiAgICBzZXR0bGVtZW50Kys7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGNvbXB1dGVkUXVldWUpIHtcbiAgICAgIGlmICghaXNRdWV1ZWQoaXRlbS5ydW4pIHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICAgIGl0ZW0ucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCkge1xuICAgICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgICAgZ2VuZXJhdGlvbisrO1xuICAgIH1cbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIWlzUXVldWVkKG5vZGUucnVuKSAmJiBmcmFtZS5pbmRleCA8IG5vZGUucnVuLmRlcHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gbm9kZS5ydW4uZGVwc1tmcmFtZS5pbmRleCsrXTtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwpIHtcbiAgICAgICAgICBpZiAoaW5wdXQucnVuLnJ1bm5pbmcpIG5vZGUucnVuLmNhdXNlID0gbnVsbDtcbiAgICAgICAgICBlbHNlIGlmIChpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHtcbiAgICAgICAgICAgIGlucHV0Lm1hcmtlZCA9IDA7XG4gICAgICAgICAgICBwYXRoLnB1c2goeyBub2RlOiBpbnB1dCwgaW5kZXg6IDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcGF0aC5wb3AoKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXT8ubm9kZTtcbiAgICAgIGlmIChwYXJlbnQgJiYgaXNRdWV1ZWQobm9kZS5ydW4pKSB7XG4gICAgICAgIC8vIFRoZSBkZXBlbmRlbnQgbWF5IGNhdGNoIGFuZCByZWNvdmVyIGZyb20gdGhpcyBmYWlsZWQgcmVhZC5cbiAgICAgICAgbm9kZS5yZWZyZXNoKCk7XG4gICAgICAgIGlmIChub2RlLmZhaWx1cmUgJiYgIWlzUXVldWVkKHBhcmVudC5ydW4pKSBwYXJlbnQucnVuLmNhdXNlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZWZyZXNoKCkge1xuICAgIGNvbnN0IHJ1biA9IHRoaXMucnVuO1xuICAgIGlmICghaXNRdWV1ZWQocnVuKSkge1xuICAgICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgICAgdGhpcy52YWxpZGF0ZSgpO1xuICAgICAgaWYgKCFpc1F1ZXVlZChydW4pKSByZXR1cm47XG4gICAgfVxuICAgIC8vIE5ldyBicmFuY2hlcyBjYW4gb25seSBiZSBkaXNjb3ZlcmVkIGluc2lkZSB1c2VyIGNhbGxiYWNrcy4gS2VlcCB0aGVcbiAgICAvLyBuZXh0IG5vZGUgcXVldWVkIGlmIGEgbmVzdGVkIHB1bGwgYXBwcm9hY2hlcyBuYXRpdmUgc3RhY2sgbGltaXRzLlxuICAgIGlmIChuZXN0aW5nID49IDUxMikge1xuICAgICAgY29uc3QgZXJyb3IgPSBsaW1pdCA9IEVycm9yKFwiTmVzdGVkIGNvbXB1dGVkIHJlYWQgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAvLyBSZXRyeSBmYWlsZWQgcmVhZGVycyBldmVuIGlmIHRoaXMgaW5wdXQgc2V0dGxlcyB0byB0aGUgc2FtZSB2YWx1ZS5cbiAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiAtMSB9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgY29uc3QgcHJldmlvdXMgPSBjYXVzZSwgcHJldmlvdXNXYXRjaGVyID0gd2F0Y2hlcjtcbiAgICBjb25zdCBwcmV2aW91c0Rlc3RpbmF0aW9ucyA9IGRlc3RpbmF0aW9ucztcbiAgICBuZXN0aW5nKys7XG4gICAgdHJ5IHtcbiAgICAgIGRpc3BhdGNoKHJ1bik7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG5lc3RpbmctLTtcbiAgICAgIGlmICghbmVzdGluZykgbGltaXQgPSB1bmRlZmluZWQ7XG4gICAgICBjYXVzZSA9IHByZXZpb3VzO1xuICAgICAgd2F0Y2hlciA9IHByZXZpb3VzV2F0Y2hlcjtcbiAgICAgIGRlc3RpbmF0aW9ucyA9IHByZXZpb3VzRGVzdGluYXRpb25zO1xuICAgIH1cbiAgfVxuXG4gIHBlZWsoKTogVCB7XG4gICAgaWYgKHRoaXMucnVuLnJ1bm5pbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHtcbiAgICAgIGlmICghbmVzdGluZykgQ29tcHV0ZWRTaWduYWwuc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIGFib3J0PzogQWJvcnRTaWduYWwsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGNvbnN0IG9ic2VydmVyOiBTdWJzY3JpYmVyID0gKCkgPT4ge1xuICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICAvLyBBbiBlYXJsaWVyIGFib3J0IGxpc3RlbmVyIG1heSBzeW5jaHJvbm91c2x5IHdyaXRlIHRvIGEgZGVwZW5kZW5jeS5cbiAgICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCB8fCBhYm9ydD8uYWJvcnRlZCB8fCBpc1F1ZXVlZChvYnNlcnZlcikpIHJldHVybjtcbiAgICBpZiAob2JzZXJ2ZXIucnVubmluZykgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgZWZmZWN0XCIpO1xuICAgIG9ic2VydmVyLmN1cnNvciA9IDA7XG4gICAgb2JzZXJ2ZXIucnVubmluZyA9IHRydWU7XG4gICAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICAgIGFjdGl2ZUVmZmVjdCA9IG9ic2VydmVyO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZGVyaXZlZCkgcmV0dXJuIGRlcml2ZWQuY29tcHV0ZShmbik7XG4gICAgICBjb25zdCByZXN1bHQ6IHVua25vd24gPSBmbigpO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICAgICAgICBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICAgfVxuICAgIH0gZmluYWxseSB7XG4gICAgICBvYnNlcnZlci5ydW5uaW5nID0gZmFsc2U7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgfTtcbiAgb2JzZXJ2ZXIuZGVwcyA9IGVtcHR5RGVwZW5kZW5jaWVzO1xuICBvYnNlcnZlci5kZXJpdmVkID0gZGVyaXZlZDtcbiAgaWYgKGRlcml2ZWQpIGRlcml2ZWQucnVuID0gb2JzZXJ2ZXI7XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlcjtcbiAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIoKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGJhdGNoRGVwdGgrKztcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoRGVwdGgtLTtcbiAgICBmbHVzaCgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlZDxUPihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IENvbXB1dGVkU2lnbmFsKGZuLCBvcHRpb25zKTtcbn1cbiIsImltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5cbi8vIEluaGVyaXQgbm8gbmFtZXMgb3Igc2V0dGVycy4gU2hhcmluZyBhbiBlbXB0eSBwcm90b3R5cGUga2VlcHMgcm93XG4vLyBvYmplY3RzIGNvbXBhY3QgaW4gZW5naW5lcyB0aGF0IHN0b3JlIG51bGwtcHJvdG90eXBlIG9iamVjdHMgYXMgbWFwcy5cbmNvbnN0IGxvY2FscyA9IC8qIEBfX1BVUkVfXyAqLyBPYmplY3QuZnJlZXplKE9iamVjdC5jcmVhdGUobnVsbCkpO1xuXG4vLyBBIGtleWVkIGFyZ3VtZW50IHJlY29yZCBzdGFydHMgd2l0aCBvcmRpbmFyeSBmaWVsZHMuIEl0cyBmaXJzdCBvd25lZFxuLy8gb2JzZXJ2ZXIgdXBncmFkZXMgdGhlbSB0byBhY2Nlc3NvcnMgdGhhdCB0cmFjayByZXBsYWNlbWVudCBvZiBlYWNoIHByb3AuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgYm9vbGVhbj4oKTtcblxuZXhwb3J0IGNsYXNzIFNjb3BlIHtcbiAgcHVibGljIHZhbHVlczogUmVjb3JkPHN0cmluZywgYW55PjtcbiAgcHVibGljIHBhcmVudDogU2NvcGU7XG4gIC8vIFByb2plY3Rpb24gYmVsb25ncyB0byB0aGUgbGl2ZSByZW5kZXIsIG5ldmVyIHRvIHJldGFpbmVkIHNsb3QgYXJyYXlzLlxuICBwdWJsaWMgY2FsbGVyPzogU2NvcGU7XG5cbiAgY29uc3RydWN0b3IocGFyZW50PzogU2NvcGUsIGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4sIHB1YmxpYyBrZXllZDogYm9vbGVhbiA9IHBhcmVudD8ua2V5ZWQgPz8gZmFsc2UpIHtcbiAgICB0aGlzLnBhcmVudCA9IHBhcmVudCA/PyBudWxsO1xuICAgIHRoaXMuY2FsbGVyID0gcGFyZW50Py5jYWxsZXI7XG4gICAgdGhpcy5pbml0KGVudGl0eSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+KTogdm9pZCB7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPz8gKHRoaXMucGFyZW50ID8gT2JqZWN0LmNyZWF0ZShsb2NhbHMpIDoge30pO1xuICB9XG5cbiAgcHVibGljIHRhcmdldChfbmFtZTogc3RyaW5nKSB7IHJldHVybiB0aGlzLnZhbHVlczsgfVxuXG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgdGhpcy50YXJnZXQobmFtZSlbbmFtZV0gPSB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy52YWx1ZXNba2V5XTtcbiAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHZhbHVlO1xuXG4gICAgY29uc3QgaW1wb3J0ZWQgPSAodGhpcy52YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM/LltrZXldO1xuICAgIGlmIChpbXBvcnRlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gaW1wb3J0ZWQ7XG5cbiAgICByZXR1cm4gdGhpcy5wYXJlbnQgPyB0aGlzLnBhcmVudC5nZXQoa2V5KSA6IHdpbmRvd1trZXkgYXMga2V5b2YgdHlwZW9mIHdpbmRvd107XG4gIH1cbn1cblxuLy8gQW4gdW5kZWZpbmVkIGJpbmRpbmcgc3RpbGwgc2hhZG93cyB0aGUgb3V0ZXIgbmFtZS5cbmV4cG9ydCBjbGFzcyBMb2NhbFNjb3BlIGV4dGVuZHMgU2NvcGUge1xuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICByZXR1cm4ga2V5IGluIHRoaXMudmFsdWVzID8gdGhpcy52YWx1ZXNba2V5XSA6IHRoaXMucGFyZW50LmdldChrZXkpO1xuICB9XG59XG5cbi8vIEV2ZW50cyBhbmQgYXJyb3dzIGludHJvZHVjZSB0ZW1wb3JhcnkgYmluZGluZ3MuIEV4aXN0aW5nIG5hbWVzIGJlbG9uZyB0b1xuLy8gdGhlaXIgbmVhcmVzdCBsZXhpY2FsIHNjb3BlLiBOZXZlciBhc3NpZ24gdGhyb3VnaCBhIGNvbXBvbmVudCBib3VuZGFyeS5cbmV4cG9ydCBjbGFzcyBDYWxsYmFja1Njb3BlIGV4dGVuZHMgTG9jYWxTY29wZSB7XG4gIHB1YmxpYyB0YXJnZXQobmFtZTogc3RyaW5nKSB7XG4gICAgcmV0dXJuIGFzc2lnbm1lbnRUYXJnZXQodGhpcywgbmFtZSkgPz8gdGhpcy52YWx1ZXM7XG4gIH1cbn1cblxuZnVuY3Rpb24gYXNzaWdubWVudFRhcmdldChzY29wZTogU2NvcGUsIG5hbWU6IHN0cmluZykge1xuICBmb3IgKDsgc2NvcGU7IHNjb3BlID0gc2NvcGUucGFyZW50KSB7XG4gICAgY29uc3QgdmFsdWVzID0gc2NvcGUudmFsdWVzO1xuICAgIC8vIEF2b2lkIGludm9raW5nIHRoZSBpbmhlcml0ZWQgcHJvdG90eXBlIHNldHRlciBvbiBhIGNvbXBvbmVudC5cbiAgICBpZiAobmFtZSA9PT0gXCJfX3Byb3RvX19cIiA/IGRlc2NyaXB0b3IodmFsdWVzLCBuYW1lKSA6IG5hbWUgaW4gdmFsdWVzKSByZXR1cm4gdmFsdWVzO1xuICAgIGlmICghKHNjb3BlIGluc3RhbmNlb2YgTG9jYWxTY29wZSkgJiYgXCIkaW5zdGFuY2VcIiBpbiB2YWx1ZXMpIHtcbiAgICAgIGNvbnN0IGltcG9ydHMgPSAodmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzO1xuICAgICAgaWYgKGltcG9ydHMgJiYgZGVzY3JpcHRvcihpbXBvcnRzLCBuYW1lKT8udmFsdWUgaW5zdGFuY2VvZiBTaWduYWwpIHJldHVybiBpbXBvcnRzO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG59XG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlLCBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0IHsgQVNTSUdOTUVOVCwgcHJlY2VkZW5jZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gT25seSBhbiB1bmJyb2tlbiBtZW1iZXIvY2FsbCBjaGFpbiBwcm9wYWdhdGVzIGEgc2hvcnQgY2lyY3VpdC4gQSBub3JtYWxcbi8vIHVuZGVmaW5lZCByZXN1bHQgKGluY2x1ZGluZyBvbmUgZnJvbSBhIG1ldGhvZCkgc3RpbGwgcmVxdWlyZXMgYSBuZXcgPy5cbmNvbnN0IHNraXBwZWQgPSBTeW1ib2woKTtcbmNvbnN0IHVud3JhcCA9ICh2YWx1ZTogYW55KSA9PiB2YWx1ZSA9PT0gc2tpcHBlZCA/IHVuZGVmaW5lZCA6IHZhbHVlO1xuXG5mdW5jdGlvbiByZWNvcmQoZW5hYmxlZDogYm9vbGVhbiwgZXhwcjogRXhwci5FeHByLCByZXN1bHQ6IGFueSkge1xuICBpZiAoZW5hYmxlZCkgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBJbnRlcnByZXRlciBpbXBsZW1lbnRzIEV4cHIuRXhwclZpc2l0b3I8YW55PiB7XG4gIHB1YmxpYyBzY29wZSA9IG5ldyBTY29wZSgpO1xuICBwcml2YXRlIHNjYW5uZXIgPSBuZXcgU2Nhbm5lcigpO1xuICBwcml2YXRlIHBhcnNlciA9IG5ldyBQYXJzZXIoKTtcblxuICAvLyBDYWNoZWQgdHJlZXMgbXVzdCBuZXZlciByZXRhaW4gY29tcG9uZW50IGluc3RhbmNlcyBvciBldmVudCBvYmplY3RzLlxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJlY29yZFJlc3VsdHMgPSB0cnVlKSB7fVxuXG4gIC8qKiBFdmFsdWF0ZSBvbmUgZXhwcmVzc2lvbi4gQSBjb250aW51b3VzIG1lbWJlci9jYWxsIGNoYWluIHJlc29sdmVzIGFzIGEgdW5pdC4gKi9cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gZXhwci5hY2NlcHQodGhpcyk7XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByb3RlY3RlZCByZWFkKHZhbHVlOiBhbnksIF9rZXk/OiBFeHByLkV4cHIpOiBhbnkgeyByZXR1cm4gdmFsdWU7IH1cblxuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiBwYXNzIGEgbGl2ZSByZWZlcmVuY2UuIE9wZXJhdG9yc1xuICAvLyBjb25zdW1lIGl0cyB2YWx1ZSBpbnN0ZWFkLiBTdGFuZGFsb25lIGludGVycHJldGVycyBrZWVwIG9yZGluYXJ5IEpTIHJlYWRzLlxuICBwcm90ZWN0ZWQgcmF3KGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwcik7XG4gIH1cblxuICBwcml2YXRlIG1lbWJlcihleHByOiBFeHByLkdldCwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KSB7XG4gICAgY29uc3QgcmVjZWl2ZXIgPSB0aGlzLnJlY2VpdmVyKGV4cHIpO1xuICAgIGlmIChyZWNlaXZlciA9PT0gc2tpcHBlZCB8fCAocmVjZWl2ZXIgPT0gbnVsbCAmJiBleHByLnR5cGUgPT09IFRva2VuVHlwZS5RdWVzdGlvbkRvdCkpIHJldHVybiBza2lwcGVkO1xuICAgIGlmIChyZWYpIHJlZi5yZWNlaXZlciA9IHJlY2VpdmVyO1xuICAgIHJldHVybiByZWNlaXZlclt0aGlzLm1lbWJlcktleShleHByLmtleSldO1xuICB9XG5cbiAgcHJvdGVjdGVkIG1lbWJlcktleShrZXk6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGtleSk7XG4gIH1cblxuICAvLyBSZXNvbHZlIGJlZm9yZSBldmFsdWF0aW5nIGEgY29tcHV0ZWQga2V5IHNvIG9wdGlvbmFsIGFjY2VzcyBjYW4gc2tpcCBpdC5cbiAgcHJpdmF0ZSByZWNlaXZlcihleHByOiBFeHByLkdldCB8IEV4cHIuU2V0KSB7XG4gICAgY29uc3Qgb2JqZWN0ID0gZXhwci5lbnRpdHkgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGhpcy5yYXcoZXhwci5lbnRpdHkpIDogdGhpcy5jaGFpbihleHByLmVudGl0eSk7XG4gICAgcmV0dXJuIHRoaXMucmVhZChvYmplY3QsIGV4cHIua2V5KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hhaW4oZXhwcjogRXhwci5FeHByLCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pOiBhbnkge1xuICAgIGxldCB2YWx1ZTtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICB2YWx1ZSA9IHRoaXMubWVtYmVyKGV4cHIsIHJlZik7XG4gICAgfSBlbHNlIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5DYWxsKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuaW52b2tlKGV4cHIpO1xuICAgIH0gZWxzZSBpZiAocmVmICYmIGV4cHIgaW5zdGFuY2VvZiBFeHByLkdyb3VwaW5nKSB7XG4gICAgICAvLyBQYXJlbnRoZXNlcyBlbmQgb3B0aW9uYWwgY2hhaW5pbmcgYnV0IHByZXNlcnZlIGEgbWV0aG9kIHJlY2VpdmVyLlxuICAgICAgdmFsdWUgPSB1bndyYXAodGhpcy5jaGFpbihleHByLmV4cHJlc3Npb24sIHJlZikpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5yYXcoZXhwcik7XG4gICAgfVxuICAgIHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIGV4cHIsIHVud3JhcCh2YWx1ZSkpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW52b2tlKHsgY2FsbGVlOiB0YXJnZXQsIGFyZ3MsIG9wdGlvbmFsIH06IFBpY2s8RXhwci5DYWxsLCBcImNhbGxlZVwiIHwgXCJhcmdzXCIgfCBcIm9wdGlvbmFsXCI+LCBpbml0aWFsPzogYW55W10pIHtcbiAgICBjb25zdCByZWY6IHsgcmVjZWl2ZXI/OiBhbnkgfSA9IHt9O1xuICAgIGNvbnN0IGZuID0gdGhpcy5yZWFkKHRoaXMuY2hhaW4odGFyZ2V0LCByZWYpKTtcbiAgICBpZiAoZm4gPT09IHNraXBwZWQgfHwgKG9wdGlvbmFsICYmIGZuID09IG51bGwpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLnZhbHVlcyhhcmdzLCBpbml0aWFsKTtcbiAgICBpZiAodHlwZW9mIGZuICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGFyZ2V0Lm5hbWUubGV4ZW1lIDogdW5kZWZpbmVkO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OLCB7IGNhbGxlZTogbmFtZSA/PyBmbiwgbmFtZTogbmFtZSB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIHZhbHVlcyk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogRXhwci5QaXBlbGluZSk6IGFueSB7XG4gICAgY29uc3QgYXJncyA9IFt0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCldO1xuICAgIGNvbnN0IHJpZ2h0ID0gZXhwci5yaWdodDtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKHJpZ2h0IGluc3RhbmNlb2YgRXhwci5DYWxsID8gcmlnaHQgOiB7IGNhbGxlZTogcmlnaHQsIGFyZ3M6IFtdLCBvcHRpb25hbDogZmFsc2UgfSwgYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogRXhwci5BcnJvd0Z1bmN0aW9uKTogYW55IHtcbiAgICBjb25zdCBjYXB0dXJlZFNjb3BlID0gdGhpcy5zY29wZTtcbiAgICByZXR1cm4gKC4uLmFyZ3M6IGFueVtdKSA9PiB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5zY29wZTtcbiAgICAgIGNvbnN0IGxvY2FscyA9IG5ldyBDYWxsYmFja1Njb3BlKGNhcHR1cmVkU2NvcGUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHByLnBhcmFtcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBsb2NhbHMudmFsdWVzW2V4cHIucGFyYW1zW2ldLmxleGVtZV0gPSBhcmdzW2ldO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29wZSA9IGxvY2FscztcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuYm9keSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLnNjb3BlID0gcHJldjtcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSwgbGluZT86IG51bWJlciwgY29sPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogbGluZSwgY29sOiBjb2wgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogRXhwci5WYXJpYWJsZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcGUuZ2V0KGV4cHIubmFtZS5sZXhlbWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXNzaWduRXhwcihleHByOiBFeHByLkFzc2lnbik6IGFueSB7XG4gICAgLy8gQSBsb2NhbCBkZWNsYXJhdGlvbiBjYW4gbmFtZSBhIHNpZ25hbCBmb3IgYSBsYXRlciBAYmluZC5cbiAgICBpZiAoISh0aGlzLnNjb3BlIGluc3RhbmNlb2YgQ2FsbGJhY2tTY29wZSkpIHtcbiAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5yYXcoZXhwci52YWx1ZSk7XG4gICAgICB0aGlzLnNjb3BlLnNldChleHByLm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgICByZXR1cm4gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFzc2lnbihleHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEtleUV4cHIoZXhwcjogRXhwci5LZXkpOiBhbnkge1xuICAgIHJldHVybiBleHByLm5hbWUubGl0ZXJhbDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdldEV4cHIoZXhwcjogRXhwci5HZXQpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5tZW1iZXIoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U2V0RXhwcihleHByOiBFeHByLlNldCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYXNzaWduKGV4cHIpO1xuICB9XG5cbiAgLy8gUmVzb2x2ZSB0aGUgdGFyZ2V0IG9uY2UsIGV2ZW4gZm9yIGl0ZW1zW2N1cnNvcisrXSArPSBuLiBBIHBsYWluXG4gIC8vIGFzc2lnbm1lbnQgbXVzdCBub3QgaW52b2tlIGFuIGFyYml0cmFyeSBnZXR0ZXIgdG8gZGlzY292ZXIgaXRzIHR5cGUuXG4gIHByaXZhdGUgdGFyZ2V0KGV4cHI6IEV4cHIuQXNzaWduIHwgRXhwci5TZXQgfCBFeHByLlZhcmlhYmxlIHwgRXhwci5HZXQpIHtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgfHwgZXhwciBpbnN0YW5jZW9mIEV4cHIuQXNzaWduKSB7XG4gICAgICBjb25zdCBrZXkgPSBleHByLm5hbWUubGV4ZW1lO1xuICAgICAgcmV0dXJuIHRoaXMuZGVzdGluYXRpb24odGhpcy5zY29wZS50YXJnZXQoa2V5KSwga2V5KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuZGVzdGluYXRpb24odGhpcy5yZWNlaXZlcihleHByKSwgdGhpcy5ldmFsdWF0ZShleHByLmtleSkpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGRlc3RpbmF0aW9uKG9iamVjdDogYW55LCBrZXk6IFByb3BlcnR5S2V5KSB7XG4gICAgcmV0dXJuIHsgb2JqZWN0OiBvYmplY3QsIGtleToga2V5IH07XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbihleHByOiBFeHByLkFzc2lnbiB8IEV4cHIuU2V0KSB7XG4gICAgY29uc3QgeyBvYmplY3QsIGtleSB9ID0gdGhpcy50YXJnZXQoZXhwcik7XG4gICAgY29uc3QgcmhzID0gZXhwci52YWx1ZTtcbiAgICAvLyBPbmx5IGNvbXBvdW5kIGFzc2lnbm1lbnRzIGhhdmUgYSBiaW5hcnkgUkhTIHdpdGggYW4gYXNzaWdubWVudCBvcGVyYXRvci5cbiAgICBpZiAocmhzIGluc3RhbmNlb2YgRXhwci5CaW5hcnkgJiYgcHJlY2VkZW5jZShyaHMub3BlcmF0b3IudHlwZSkgPT09IEFTU0lHTk1FTlQpIHtcbiAgICAgIGNvbnN0IGxlZnQgPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCByaHMubGVmdCwgb2JqZWN0W2tleV0pO1xuICAgICAgcmV0dXJuIG9iamVjdFtrZXldID0gcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgcmhzLCB0aGlzLmJpbmFyeShyaHMsIGxlZnQpKTtcbiAgICB9XG4gICAgcmV0dXJuIG9iamVjdFtrZXldID0gdGhpcy5ldmFsdWF0ZShyaHMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGUodGFyZ2V0OiBFeHByLkV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBwcmVmaXg6IGJvb2xlYW4pIHtcbiAgICBpZiAoISh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlIHx8IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuR2V0KSkge1xuICAgICAgcmV0dXJuIHByZWZpeFxuICAgICAgICA/IHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUsIHsgcmlnaHQ6IHRhcmdldCB9LCB0YXJnZXQubGluZSlcbiAgICAgICAgOiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSwgeyBlbnRpdHk6IHRhcmdldCB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIGNvbnN0IHsgb2JqZWN0LCBrZXkgfSA9IHRoaXMudGFyZ2V0KHRhcmdldCk7XG4gICAgbGV0IHZhbHVlID0gcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgdGFyZ2V0LCBvYmplY3Rba2V5XSk7XG4gICAgY29uc3QgcHJldmlvdXMgPSBpbmNyZW1lbnQgPT09IDEgPyB2YWx1ZSsrIDogdmFsdWUtLTtcbiAgICBvYmplY3Rba2V5XSA9IHZhbHVlO1xuICAgIHJldHVybiBwcmVmaXggPyB2YWx1ZSA6IHByZXZpb3VzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogRXhwci5Qb3N0Zml4KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5lbnRpdHksIGV4cHIuaW5jcmVtZW50LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHZhbHVlcyhleHByZXNzaW9uczogRXhwci5FeHByW10sIHZhbHVlczogYW55W10gPSBbXSkge1xuICAgIGZvciAoY29uc3QgZXhwciBvZiBleHByZXNzaW9ucykge1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkgdmFsdWVzLnB1c2goLi4udGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKSk7XG4gICAgICBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXZhbHVhdGUoZXhwcikpO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGlzdEV4cHIoZXhwcjogRXhwci5MaXN0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy52YWx1ZXMoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTcHJlYWRFeHByKGV4cHI6IEV4cHIuU3ByZWFkKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCB0b2tlbnMgPSB0aGlzLnNjYW5uZXIuc2Nhbihzb3VyY2UpO1xuICAgIHJldHVybiBlYWNoID8gW3RoaXMucGFyc2VyLmZvcmVhY2godG9rZW5zLCBzb3VyY2UpXSA6IHRoaXMucGFyc2VyLnBhcnNlKHRva2Vucywgc291cmNlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBzdGF0aWMgaW50ZXJwb2xhdGUodGV4dDogc3RyaW5nLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcsIG9mZnNldDogbnVtYmVyKSA9PiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSkge1xuICAgIC8vIEluIGAke3tuYW1lfX1gIHRoZSBkb2xsYXIgaXMgYSBjdXJyZW5jeSBwcmVmaXggb24gYSBsZWdhY3kgcGxhY2Vob2xkZXIuXG4gICAgY29uc3Qgb3BlbiA9IGxpdGVyYWwgPyAvXFx7XFx7fFxcJFxceyg/IVxceykvZyA6IC9cXHtcXHsvZztcbiAgICBsZXQgcmVzdWx0ID0gXCJcIiwgY3Vyc29yID0gMDtcbiAgICB3aGlsZSAob3Blbi50ZXN0KHRleHQpKSB7XG4gICAgICBjb25zdCBzdGFydCA9IG9wZW4ubGFzdEluZGV4O1xuICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCBzdGFydCk7XG4gICAgICBpZiAoZW5kID09PSBzdGFydCkgY29udGludWU7XG4gICAgICByZXN1bHQgKz0gdGV4dC5zbGljZShjdXJzb3IsIHN0YXJ0IC0gMikgKyByZXNvbHZlKHRleHQuc2xpY2Uoc3RhcnQsIGVuZCksIHN0YXJ0KTtcbiAgICAgIGN1cnNvciA9IG9wZW4ubGFzdEluZGV4ID0gZW5kICsgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgPyAxIDogMik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQgKyB0ZXh0LnNsaWNlKGN1cnNvcik7XG4gIH1cblxuICBwcm90ZWN0ZWQgaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0OiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIEludGVycHJldGVyLmludGVycG9sYXRlKHRleHQsIHNvdXJjZSA9PiB7XG4gICAgICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkgcmVzdWx0ICs9IFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSwgbGl0ZXJhbCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogRXhwci5UZW1wbGF0ZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZShleHByLnZhbHVlLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEJpbmFyeUV4cHIoZXhwcjogRXhwci5CaW5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmJpbmFyeShleHByLCB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkoZXhwcjogRXhwci5CaW5hcnksIGxlZnQ6IGFueSkge1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcblxuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC8gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAqIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnRFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgJSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICsgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QaXBlOlxuICAgICAgICByZXR1cm4gbGVmdCB8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQ2FyZXQ6XG4gICAgICAgIHJldHVybiBsZWZ0IF4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyOlxuICAgICAgICByZXR1cm4gbGVmdCA+IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA+PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3M6XG4gICAgICAgIHJldHVybiBsZWZ0IDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IDw9IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICE9PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluc3RhbmNlb2Y6XG4gICAgICAgIHJldHVybiBsZWZ0IGluc3RhbmNlb2YgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0IDw8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUmlnaHRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj4gcmlnaHQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogRXhwci5Mb2dpY2FsKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5yYXcoZXhwci5sZWZ0KTtcbiAgICBjb25zdCB1c2VMZWZ0ID0gZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3IgPyB0aGlzLnJlYWQobGVmdCkgOiAhdGhpcy5yZWFkKGxlZnQpO1xuICAgIHJldHVybiB1c2VMZWZ0ID8gbGVmdCA6IHRoaXMucmF3KGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5yYXcodGhpcy5ldmFsdWF0ZShleHByLmNvbmRpdGlvbikgPyBleHByLnRoZW5FeHByIDogZXhwci5lbHNlRXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogRXhwci5OdWxsQ29hbGVzY2luZyk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMucmF3KGV4cHIubGVmdCk7XG4gICAgcmV0dXJuIHRoaXMucmVhZChsZWZ0KSA9PSBudWxsID8gdGhpcy5yYXcoZXhwci5yaWdodCkgOiBsZWZ0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEV4cHIuR3JvdXBpbmcpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnJhdyhleHByLmV4cHJlc3Npb24pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogRXhwci5MaXRlcmFsKTogYW55IHtcbiAgICByZXR1cm4gZXhwci52YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFVuYXJ5RXhwcihleHByOiBFeHByLlVuYXJ5KTogYW55IHtcbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICAgIHJldHVybiAtdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICAgIHJldHVybiAhdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRpbGRlOlxuICAgICAgICByZXR1cm4gfnRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzTWludXM6XG4gICAgICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLnJpZ2h0LCBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgdHJ1ZSk7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gc2hvdWxkIGJlIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0Q2FsbEV4cHIoZXhwcjogRXhwci5DYWxsKTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE5ld0V4cHIoZXhwcjogRXhwci5OZXcpOiBhbnkge1xuICAgIGNvbnN0IGNsYXp6ID0gdGhpcy5ldmFsdWF0ZShleHByLmNsYXp6KTtcblxuICAgIGlmICh0eXBlb2YgY2xhenogIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhpcy5lcnJvcihcbiAgICAgICAgS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyxcbiAgICAgICAgeyBjbGF6ejogY2xhenogfSxcbiAgICAgICAgZXhwci5saW5lXG4gICAgICApO1xuICAgIH1cblxuICAgIHJldHVybiBuZXcgY2xhenooLi4udGhpcy52YWx1ZXMoZXhwci5hcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBFeHByLkRpY3Rpb25hcnkpOiBhbnkge1xuICAgIGNvbnN0IGRpY3Q6IGFueSA9IHt9O1xuICAgIGZvciAoY29uc3QgcHJvcGVydHkgb2YgZXhwci5wcm9wZXJ0aWVzKSB7XG4gICAgICBpZiAocHJvcGVydHkgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkge1xuICAgICAgICBPYmplY3QuYXNzaWduKGRpY3QsIHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU3ByZWFkKS52YWx1ZSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLmtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLnZhbHVlKTtcbiAgICAgICAgZGljdFtrZXldID0gdmFsdWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBkaWN0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0VHlwZW9mRXhwcihleHByOiBFeHByLlR5cGVvZik6IGFueSB7XG4gICAgcmV0dXJuIHR5cGVvZiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RWFjaEV4cHIoZXhwcjogRXhwci5FYWNoKTogYW55IHtcbiAgICByZXR1cm4gW1xuICAgICAgZXhwci5uYW1lLmxleGVtZSxcbiAgICAgIGV4cHIua2V5Py5sZXhlbWUgPz8gbnVsbCxcbiAgICAgIHRoaXMuZXZhbHVhdGUoZXhwci5pdGVyYWJsZSksXG4gICAgXTtcbiAgfVxuXG4gIHZpc2l0Vm9pZEV4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG5cbiAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIGNvbnNvbGUubG9nKHJlc3VsdCk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cbn1cblxuLy8gVGhlIHJlbmRlcmVyIHJldXNlcyBzeW50YXggdHJlZXMgYWNyb3NzIHNjb3Blcy4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnNcbi8vIGNhbiByZWNvcmQgcmVzdWx0cyBvbiB0aG9zZSB0cmVlcywgc28gb25seSBjYWNoZSBpbiB0aGlzIGltcGxlbWVudGF0aW9uLlxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlSW50ZXJwcmV0ZXIgZXh0ZW5kcyBJbnRlcnByZXRlciB7XG4gIHByaXZhdGUgZXhwcmVzc2lvbnMgPSBuZXcgTWFwPHN0cmluZywgRXhwci5FeHByW10+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKGZhbHNlKTsgfVxuXG4gIHB1YmxpYyBldmFsdWF0ZShleHByOiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4gdGhpcy5yZWFkKGV4cHIuYWNjZXB0KHRoaXMpKTtcbiAgfVxuXG4gIHByb3RlY3RlZCByYXcoZXhwcjogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIGV4cHIuYWNjZXB0KHRoaXMpO1xuICB9XG5cbiAgLy8gRG90dGVkIHRlbXBsYXRlIHByb3BlcnRpZXMgaGF2ZSBhIGZpeGVkIHN0cmluZyBrZXkuIENvbXB1dGVkIGtleXNcbiAgLy8gc3RpbGwgZXZhbHVhdGUgaW4gc2NvcGUsIG9ubHkgYWZ0ZXIgdGhlIG9wdGlvbmFsIHJlY2VpdmVyIGNoZWNrLlxuICBwcm90ZWN0ZWQgbWVtYmVyS2V5KGtleTogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIGtleSBpbnN0YW5jZW9mIEV4cHIuS2V5ID8ga2V5Lm5hbWUubGl0ZXJhbCA6IHRoaXMuZXZhbHVhdGUoa2V5KTtcbiAgfVxuXG4gIHByb3RlY3RlZCByZWFkKHZhbHVlOiBhbnksIGtleT86IEV4cHIuRXhwcik6IGFueSB7XG4gICAgaWYgKCEodmFsdWUgaW5zdGFuY2VvZiBTaWduYWwpKSByZXR1cm4gdmFsdWU7XG4gICAgLy8gS2VlcCBleHBsaWNpdCAudmFsdWUgYW5kIG1ldGhvZHMgc3VjaCBhcyAucGVlaygpIG9uIHRoZSBzaWduYWwuXG4gICAgaWYgKGtleSBpbnN0YW5jZW9mIEV4cHIuS2V5IHx8IGtleSBpbnN0YW5jZW9mIEV4cHIuTGl0ZXJhbCkge1xuICAgICAgY29uc3QgbmFtZSA9IGtleSBpbnN0YW5jZW9mIEV4cHIuS2V5ID8ga2V5Lm5hbWUubGV4ZW1lIDoga2V5LnZhbHVlO1xuICAgICAgaWYgKG5hbWUgPT09IFwidmFsdWVcIiB8fCBuYW1lID09PSBcInBlZWtcIiB8fCBuYW1lID09PSBcIm9uQ2hhbmdlXCIgfHxcbiAgICAgICAgICBuYW1lID09PSBcIndyaXRhYmxlXCIgfHwgbmFtZSA9PT0gXCJ1bnN1YnNjcmliZVwiKSByZXR1cm4gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZS52YWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCBkZXN0aW5hdGlvbihvYmplY3Q6IGFueSwga2V5OiBQcm9wZXJ0eUtleSkge1xuICAgIC8vIEtleWVkIGNvbXBvbmVudCBwcm9wcyBjYW4gYmUgc3RvcmVkIGJlaGluZCBmcmFtZXdvcmstb3duZWQgYWNjZXNzb3JzLlxuICAgIGNvbnN0IGZpZWxkID0ga2V5ZWRBcmdzLmdldChvYmplY3QpID8gb2JqZWN0W2tleV0gOiBkZXNjcmlwdG9yKG9iamVjdCwga2V5KT8udmFsdWU7XG4gICAgcmV0dXJuIGZpZWxkIGluc3RhbmNlb2YgU2lnbmFsID8geyBvYmplY3Q6IGZpZWxkLCBrZXk6IFwidmFsdWVcIiB9IDogeyBvYmplY3Q6IG9iamVjdCwga2V5OiBrZXkgfTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICAvLyBVc2UgdGhlIHNvdXJjZSBkaXJlY3RseSBvbiBob3QgcmVhZHMuIE9ubHkgZm9yZWFjaCBwcm9kdWNlcyBhbiBFYWNoXG4gICAgLy8gcm9vdCwgc28gdGhlIHNhbWUgdGV4dCBpbiB0aGUgb3RoZXIgZ3JhbW1hciBzdGlsbCBnZXRzIHZhbGlkYXRlZC5cbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChzb3VyY2UpO1xuICAgIGlmIChjYWNoZWQgJiYgKGNhY2hlZFswXSBpbnN0YW5jZW9mIEV4cHIuRWFjaCkgPT09IGVhY2gpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KHNvdXJjZSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIG1vZGU/OiBcImVhY2hcIiB8IFwicmVmZXJlbmNlXCIsIG9ic2VydmU/OiAodmFsdWU6IHVua25vd24pID0+IHZvaWQpIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuc2NvcGU7XG4gICAgdGhpcy5zY29wZSA9IHNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBsZXQgcmVzdWx0O1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UsIG1vZGUgPT09IFwiZWFjaFwiKSkge1xuICAgICAgICByZXN1bHQgPSBtb2RlID09PSBcInJlZmVyZW5jZVwiID8gdGhpcy5yYXcoZXhwcmVzc2lvbikgOiB0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pO1xuICAgICAgICAvLyBBIGxhdGVyIHN0YXRlbWVudCBjYW4gdGhyb3cgYmVmb3JlIHRoZSBldmVudCBoYW5kbGVyIHJldHVybnMuXG4gICAgICAgIG9ic2VydmU/LihyZXN1bHQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIC8vIFJvd3Mgc2hhcmUgc3ludGF4LCBuZXZlciB2YWx1ZXMuIEEgc2luZ2xlIGludGVycG9sYXRpb24gbmVlZHMgbmVpdGhlclxuICAvLyBhIG5ldyBkZWxpbWl0ZXIgc2NhbiBub3IgYW4gaW50ZXJtZWRpYXRlIHN0cmluZyBvbiBzdWJzZXF1ZW50IHJlYWRzLlxuICBwcml2YXRlIHBsYWNlaG9sZGVycyA9IG5ldyBXZWFrTWFwPG9iamVjdCwgeyB0ZXh0OiBzdHJpbmc7IGV4cHJlc3Npb246IEV4cHIuRXhwciB9PigpO1xuXG4gIHB1YmxpYyByZW5kZXIobm9kZTogeyB2YWx1ZTogc3RyaW5nIH0pIHtcbiAgICBjb25zdCB0ZXh0ID0gbm9kZS52YWx1ZTtcbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLnBsYWNlaG9sZGVycy5nZXQobm9kZSk7XG4gICAgaWYgKGNhY2hlZD8udGV4dCA9PT0gdGV4dCkgcmV0dXJuIFN0cmluZyh0aGlzLmV2YWx1YXRlKGNhY2hlZC5leHByZXNzaW9uKSk7XG4gICAgaWYgKHRleHQubGVuZ3RoID4gNCAmJiB0ZXh0LnN0YXJ0c1dpdGgoXCJ7e1wiKSAmJiBpbnRlcnBvbGF0aW9uRW5kKHRleHQsIDIpID09PSB0ZXh0Lmxlbmd0aCAtIDIpIHtcbiAgICAgIGNvbnN0IGV4cHJlc3Npb25zID0gdGhpcy50ZW1wbGF0ZVBhcnNlKHRleHQuc2xpY2UoMiwgLTIpKTtcbiAgICAgIGlmIChleHByZXNzaW9ucy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgdGhpcy5wbGFjZWhvbGRlcnMuc2V0KG5vZGUsIHsgdGV4dDogdGV4dCwgZXhwcmVzc2lvbjogZXhwcmVzc2lvbnNbMF0gfSk7XG4gICAgICAgIHJldHVybiBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uc1swXSkpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGU8UGFyZW50ID0gTm9kZT4ge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQgPSBOb2RlPiB7XG4gICAgdmlzaXRFbGVtZW50S05vZGUoa25vZGU6IEVsZW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0Q29tbWVudEtOb2RlKGtub2RlOiBDb21tZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgU2VsZkNsb3NpbmdUYWdzIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlUGFyc2VyIHtcbiAgcHVibGljIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIHB1YmxpYyBub2RlczogTm9kZS5LTm9kZVtdO1xuXG4gIHB1YmxpYyBwYXJzZShzb3VyY2U6IHN0cmluZyk6IE5vZGUuS05vZGVbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLm5vZGVzID0gW107XG5cbiAgICBjaGlsZHJlbih0aGlzLCB0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cbn1cblxuZnVuY3Rpb24gbWF0Y2goY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgdGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghY2hlY2soY3Vyc29yLCB0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICBjdXJzb3IuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgY3Vyc29yLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmZ1bmN0aW9uIHVuZXhwZWN0ZWRFbmQoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZz86IHN0cmluZyB8IHN0cmluZ1tdKTogbmV2ZXIge1xuICByZXR1cm4gZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBgRXhwZWN0ZWQgY2xvc2luZyAke2Nsb3Npbmd9YCB9KTtcbn1cblxuZnVuY3Rpb24gYWR2YW5jZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nPzogc3RyaW5nKTogdm9pZCB7XG4gIGlmIChlb2YoY3Vyc29yKSkgdW5leHBlY3RlZEVuZChjdXJzb3IsIGNsb3NpbmcpO1xuICBpZiAoY3Vyc29yLnNvdXJjZVtjdXJzb3IuY3VycmVudF0gPT09IFwiXFxuXCIpIHtcbiAgICBjdXJzb3IubGluZSArPSAxO1xuICAgIGN1cnNvci5jb2wgPSAwO1xuICB9XG4gIGN1cnNvci5jdXJyZW50Kys7XG4gIGN1cnNvci5jb2wrKztcbn1cblxuZnVuY3Rpb24gY2hlY2soY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgdGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjdXJzb3Iuc291cmNlLnN0YXJ0c1dpdGgodGV4dCwgY3Vyc29yLmN1cnJlbnQpO1xufVxuXG5mdW5jdGlvbiBlb2YoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gY3Vyc29yLmN1cnJlbnQgPj0gY3Vyc29yLnNvdXJjZS5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIGVycm9yKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiB1bmtub3duID0ge30pOiBuZXZlciB7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCBjdXJzb3IpO1xufVxuXG5mdW5jdGlvbiBjaGlsZHJlbihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBub2RlczogTm9kZS5LTm9kZVtdLCBuYW1lPzogc3RyaW5nKSB7XG4gIHdoaWxlICh0cnVlKSB7XG4gICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgIGlmIChlb2YoY3Vyc29yKSkgYnJlYWs7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI8L1wiKSkge1xuICAgICAgaWYgKCFuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyk7XG4gICAgICBpZiAobWF0Y2goY3Vyc29yLCBuYW1lKSkge1xuICAgICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPlwiKSkgcmV0dXJuO1xuICAgICAgfVxuICAgICAgYnJlYWs7XG4gICAgfVxuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPCEtLVwiKSkgdW50aWwoY3Vyc29yLCBcIi0tPlwiKTtcbiAgICBlbHNlIGlmIChtYXRjaChjdXJzb3IsIFwiPCFkb2N0eXBlXCIpIHx8IG1hdGNoKGN1cnNvciwgXCI8IURPQ1RZUEVcIikpIHtcbiAgICAgIG5vZGVzLnB1c2gobmV3IE5vZGUuRG9jdHlwZSh1bnRpbChjdXJzb3IsIFwiPlwiKS50cmltKCksIGN1cnNvci5saW5lKSk7XG4gICAgfSBlbHNlIGlmIChtYXRjaChjdXJzb3IsIFwiPFwiKSkgbm9kZXMucHVzaChlbGVtZW50KGN1cnNvcikpO1xuICAgIGVsc2UgdGV4dChjdXJzb3IsIG5vZGVzKTtcbiAgfVxuICBpZiAobmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHLCB7IG5hbWU6IG5hbWUgfSk7XG59XG5cbmZ1bmN0aW9uIGVsZW1lbnQoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IE5vZGUuS05vZGUge1xuICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gIGNvbnN0IG5hbWUgPSBpZGVudGlmaWVyKGN1cnNvciwgXCIvXCIsIFwiPlwiKTtcbiAgaWYgKCFuYW1lKSB7XG4gICAgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FKTtcbiAgfVxuXG4gIGNvbnN0IGF0dHJzID0gYXR0cmlidXRlcyhjdXJzb3IpO1xuXG4gIGNvbnN0IGV4cGxpY2l0ID0gbWF0Y2goY3Vyc29yLCBcIi8+XCIpO1xuICBjb25zdCBzZWxmID0gZXhwbGljaXQgfHwgU2VsZkNsb3NpbmdUYWdzLmluY2x1ZGVzKG5hbWUpO1xuICBpZiAoIWV4cGxpY2l0ICYmICFtYXRjaChjdXJzb3IsIFwiPlwiKSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQpO1xuICB9XG4gIGNvbnN0IGNvbnRlbnRzOiBOb2RlLktOb2RlW10gPSBbXTtcbiAgaWYgKCFzZWxmKSBjaGlsZHJlbihjdXJzb3IsIGNvbnRlbnRzLCBuYW1lKTtcbiAgcmV0dXJuIG5ldyBOb2RlLkVsZW1lbnQobmFtZSwgYXR0cnMsIGNvbnRlbnRzLCBzZWxmLCBsaW5lKTtcbn1cblxuZnVuY3Rpb24gYXR0cmlidXRlcyhjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogTm9kZS5BdHRyaWJ1dGVbXSB7XG4gIGNvbnN0IGF0dHJpYnV0ZXM6IE5vZGUuQXR0cmlidXRlW10gPSBbXTtcbiAgd2hpbGUgKCFjaGVjayhjdXJzb3IsIFwiPlwiKSAmJiAhY2hlY2soY3Vyc29yLCBcIi8+XCIpICYmICFlb2YoY3Vyc29yKSkge1xuICAgIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgICBjb25zdCBuYW1lID0gaWRlbnRpZmllcihjdXJzb3IsIFwiPVwiLCBcIj5cIiwgXCIvPlwiKTtcbiAgICBpZiAoIW5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSk7XG4gICAgbGV0IHZhbHVlID0gXCJcIjtcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIj1cIikpIHtcbiAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICAgIGNvbnN0IHF1b3RlID0gY3Vyc29yLnNvdXJjZVtjdXJzb3IuY3VycmVudF07XG4gICAgICBpZiAobWF0Y2goY3Vyc29yLCBcIidcIikgfHwgbWF0Y2goY3Vyc29yLCAnXCInKSkgdmFsdWUgPSB1bnRpbChjdXJzb3IsIHF1b3RlKTtcbiAgICAgIGVsc2UgdmFsdWUgPSBpZGVudGlmaWVyKGN1cnNvciwgXCI+XCIsIFwiLz5cIik7XG4gICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgfVxuICAgIGF0dHJpYnV0ZXMucHVzaChuZXcgTm9kZS5BdHRyaWJ1dGUobmFtZSwgZGVjb2RlRW50aXRpZXModmFsdWUpLCBsaW5lKSk7XG4gIH1cbiAgcmV0dXJuIGF0dHJpYnV0ZXM7XG59XG5cbmZ1bmN0aW9uIHRleHQoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgbm9kZXM6IE5vZGUuS05vZGVbXSkge1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gIHdoaWxlICghZW9mKGN1cnNvcikgJiYgIWNoZWNrKGN1cnNvciwgXCI8XCIpKSB7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCJ7e1wiKSkge1xuICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZChjdXJzb3Iuc291cmNlLCBjdXJzb3IuY3VycmVudCwgY3Vyc29yKTtcbiAgICAgIHdoaWxlIChjdXJzb3IuY3VycmVudCA8IGVuZCArIDIpIGFkdmFuY2UoY3Vyc29yKTtcbiAgICB9IGVsc2UgYWR2YW5jZShjdXJzb3IpO1xuICB9XG4gIGNvbnN0IHJhdyA9IGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50KS50cmltKCk7XG4gIGlmIChyYXcpIG5vZGVzLnB1c2gobmV3IE5vZGUuVGV4dChkZWNvZGVFbnRpdGllcyhyYXcpLCBsaW5lKSk7XG59XG5cbmZ1bmN0aW9uIGRlY29kZUVudGl0aWVzKHRleHQ6IHN0cmluZyk6IHN0cmluZyB7XG4gIGlmICghdGV4dC5pbmNsdWRlcyhcIiZcIikpIHJldHVybiB0ZXh0O1xuICByZXR1cm4gdGV4dFxuICAgIC5yZXBsYWNlKC8mbmJzcDsvZywgXCJcXHUwMGEwXCIpXG4gICAgLnJlcGxhY2UoLyZsdDsvZywgXCI8XCIpXG4gICAgLnJlcGxhY2UoLyZndDsvZywgXCI+XCIpXG4gICAgLnJlcGxhY2UoLyZxdW90Oy9nLCAnXCInKVxuICAgIC5yZXBsYWNlKC8mYXBvczsvZywgXCInXCIpXG4gICAgLnJlcGxhY2UoLyZhbXA7L2csIFwiJlwiKTsgLy8gbXVzdCBiZSBsYXN0IHRvIGF2b2lkIGRvdWJsZS1kZWNvZGluZ1xufVxuXG5mdW5jdGlvbiBpc1NwYWNlKGM6IHN0cmluZykge1xuICByZXR1cm4gYyA9PT0gXCIgXCIgfHwgYyA9PT0gXCJcXG5cIiB8fCBjID09PSBcIlxcdFwiIHx8IGMgPT09IFwiXFxyXCI7XG59XG5cbmZ1bmN0aW9uIHdoaXRlc3BhY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IHZvaWQge1xuICB3aGlsZSAoaXNTcGFjZShjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSkpIGFkdmFuY2UoY3Vyc29yKTtcbn1cblxuLy8gVGhlIGZpcnN0IGRlbGltaXRlciB2YXJpZXMgYnkgY29udGV4dC4gQWxsIGlkZW50aWZpZXJzIGVuZCBhdCA+IG9yIC8+LlxuLy8gS2VlcCB0aGUgZnVsbCBsaXN0IGZvciB1bmZpbmlzaGVkLWlucHV0IGRpYWdub3N0aWNzLlxudHlwZSBEZWxpbWl0ZXJzID0gW1wiL1wiLCBcIj5cIl0gfCBbXCI9XCIsIFwiPlwiLCBcIi8+XCJdIHwgW1wiPlwiLCBcIi8+XCJdO1xuXG5mdW5jdGlvbiBpZGVudGlmaWVyKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIC4uLmNsb3Npbmc6IERlbGltaXRlcnMpOiBzdHJpbmcge1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIC8vIE5hbWVzIGNhbm5vdCBzcGFuIGxpbmVzLiBBZHZhbmNlIHRoZSBjb2x1bW4gb25jZSBmb3IgdGhlIGVudGlyZSBuYW1lLlxuICBjb25zdCBzb3VyY2UgPSBjdXJzb3Iuc291cmNlO1xuICBsZXQgZW5kID0gc3RhcnQ7XG4gIHdoaWxlIChlbmQgPCBzb3VyY2UubGVuZ3RoKSB7XG4gICAgY29uc3QgYyA9IHNvdXJjZVtlbmRdO1xuICAgIGlmIChpc1NwYWNlKGMpIHx8IGMgPT09IFwiPlwiIHx8IGMgPT09IGNsb3NpbmdbMF0gfHwgKGMgPT09IFwiL1wiICYmIHNvdXJjZVtlbmQgKyAxXSA9PT0gXCI+XCIpKSBicmVhaztcbiAgICBlbmQrKztcbiAgfVxuICBjdXJzb3IuY3VycmVudCA9IGVuZDtcbiAgY3Vyc29yLmNvbCArPSBlbmQgLSBzdGFydDtcbiAgaWYgKGVuZCA9PT0gc291cmNlLmxlbmd0aCkgdW5leHBlY3RlZEVuZChjdXJzb3IsIGNsb3NpbmcpO1xuICBjb25zdCBuYW1lID0gc291cmNlLnNsaWNlKHN0YXJ0LCBlbmQpLnRyaW0oKTtcbiAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICByZXR1cm4gbmFtZTtcbn1cblxuZnVuY3Rpb24gdW50aWwoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZzogc3RyaW5nKTogc3RyaW5nIHtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgd2hpbGUgKCFtYXRjaChjdXJzb3IsIGNsb3NpbmcpKSBhZHZhbmNlKGN1cnNvciwgY2xvc2luZyk7XG4gIHJldHVybiBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCAtIGNsb3NpbmcubGVuZ3RoKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGJhdGNoIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbi8vIEJvdGgga2V5ZWQgcmVmcmVzaGVzIGFuZCBhc3luY2hyb25vdXMgcmVzb3VyY2VzIHB1Ymxpc2ggaW50byBzaGFyZWRcbi8vIGdyYXBocy4gVGhlIGZpcnN0IGZhaWxpbmcgY29tcHV0ZWQgb3ducyBpdHMgZXJyb3IuIEEgYmluZGluZyBvciBlZmZlY3Rcbi8vIHRoYXQgYWxyZWFkeSByZXBvcnRlZCBpdCBsZWF2ZXMgYSBudWxsIGVudHJ5IHRvIHByZXZlbnQgYSBzZWNvbmQgcmVwb3J0LlxubGV0IGZhaWx1cmVzOiBNYXA8dW5rbm93biwgQ29tcG9uZW50IHwgbnVsbD4gfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRmFpbGVkKGVycm9yOiB1bmtub3duKSB7XG4gIGZhaWx1cmVzPy5zZXQoZXJyb3IsIG51bGwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcHVibGlzaChvd25lcjogQ29tcG9uZW50IHwgdW5kZWZpbmVkLCBwaGFzZTogXCJyZW5kZXJcIiB8IFwid2F0Y2hlclwiLCByZWZyZXNoOiAoKSA9PiB2b2lkKSB7XG4gIGlmIChmYWlsdXJlcykgcmV0dXJuIHJlZnJlc2goKTtcbiAgZmFpbHVyZXMgPSBuZXcgTWFwKCk7XG4gIHRyeSB7IGJhdGNoKHJlZnJlc2gpOyB9XG4gIGNhdGNoIChlcnJvcikge1xuICAgIGNvbnN0IHNvdXJjZSA9IGZhaWx1cmVzLmdldChlcnJvcik7XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBzeW5jaHJvbm91c2x5IHN0YXJ0IGFuIGluZGVwZW5kZW50IHB1YmxpY2F0aW9uLlxuICAgIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xuICAgIGlmIChzb3VyY2UgIT09IG51bGwpIGhhbmRsZUVycm9yKGVycm9yLCBwaGFzZSwgc291cmNlID8/IG93bmVyKTtcbiAgICByZXR1cm47XG4gIH1cbiAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvd25lZENvbXB1dGF0aW9uPFQ+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoKSA9PiBUKSB7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgdHJ5IHsgcmV0dXJuIGZuKCk7IH1cbiAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChmYWlsdXJlcyAmJiAhZmFpbHVyZXMuaGFzKGVycm9yKSkgZmFpbHVyZXMuc2V0KGVycm9yLCBvd25lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyBhYm9ydE93bmVyLCBvbkFib3J0IH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBwdWJsaXNoIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHsgb2JzZXJ2ZSwgc2lnbmFsLCBTaWduYWxPcHRpb25zLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxudHlwZSBSZXN1bHQ8VD4gPSB7IHZhbHVlOiBUIH0gfCB7IGVycm9yOiB1bmtub3duIH07XG5cbi8vIEEgcHJvbWlzZSBjYW4gb3V0bGl2ZSBldmVyeSBjb21wb25lbnQgdGhhdCB1c2VkIGl0LiBHaXZlIGl0IG9ubHkgYVxuLy8gZGV0YWNoYWJsZSBjYWxsYmFjaywgbmV2ZXIgYSBjbG9zdXJlIG92ZXIgdGhlIGxvYWRlciBvciBwcmV2aW91cyB2YWx1ZS5cbmNsYXNzIFJlcXVlc3Q8VD4ge1xuICBjb250cm9sbGVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb21taXQ/OiAocmVzdWx0OiBSZXN1bHQ8VD4pID0+IHZvaWQ7XG5cbiAgYWJvcnQoKSB7XG4gICAgdGhpcy5jb21taXQgPSB1bmRlZmluZWQ7XG4gICAgYWJvcnRPd25lcih0aGlzLmNvbnRyb2xsZXIpO1xuICAgIHRoaXMuY29udHJvbGxlciA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGxpc3Rlbihwcm9taXNlOiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICBsZXQgcmVzdWx0OiBSZXN1bHQ8VD47XG4gICAgdHJ5IHsgcmVzdWx0ID0geyB2YWx1ZTogYXdhaXQgcHJvbWlzZSB9OyB9XG4gICAgY2F0Y2ggKGVycm9yKSB7IHJlc3VsdCA9IHsgZXJyb3I6IGVycm9yIH07IH1cbiAgICB0aGlzLmNvbW1pdD8uKHJlc3VsdCk7XG4gICAgdGhpcy5jb21taXQgPSB1bmRlZmluZWQ7XG4gIH1cbn1cblxuLyoqIERlcGVuZGVuY2llcyByZWFkIHN5bmNocm9ub3VzbHkgYnkgbG9hZCByZXN0YXJ0IHRoZSByZXF1ZXN0LiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlUmVzb3VyY2U8VD4oXG4gIGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMsIG93bmVyPzogQ29tcG9uZW50XG4pIHtcbiAgbGV0IGFib3J0ID0gb3B0aW9ucz8uc2lnbmFsO1xuICBjb25zdCByZXZpc2lvbiA9IHNpZ25hbCgwKTtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHN0YXRlID0gc2lnbmFsPHsgdmFsdWU/OiBUOyBsb2FkaW5nOiBib29sZWFuOyBlcnJvcj86IHVua25vd24gfT4oeyBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgbGV0IGN1cnJlbnQ6IFJlcXVlc3Q8VD4gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHVwZGF0ZSA9IChuZXh0OiB0eXBlb2Ygc3RhdGUudmFsdWUpID0+IHB1Ymxpc2gob3duZXIsIFwid2F0Y2hlclwiLCAoKSA9PiB7IHN0YXRlLnZhbHVlID0gbmV4dDsgfSk7XG4gIGNvbnN0IGNhbmNlbCA9ICgpID0+IHVudHJhY2tlZCgoKSA9PiB7XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQ7XG4gICAgcmVxdWVzdD8uYWJvcnQoKTtcbiAgICBpZiAocmVxdWVzdCA9PT0gY3VycmVudCAmJiBzdGF0ZS5wZWVrKCkubG9hZGluZykgdXBkYXRlKHsgdmFsdWU6IHN0YXRlLnBlZWsoKS52YWx1ZSwgbG9hZGluZzogZmFsc2UgfSk7XG4gIH0pO1xuICBjb25zdCBzdG9wID0gb2JzZXJ2ZSgoKSA9PiB7XG4gICAgdm9pZCByZXZpc2lvbi52YWx1ZTtcbiAgICBjb25zdCBwcmlvciA9IGN1cnJlbnQ7XG4gICAgLy8gRHVyaW5nIGFib3J0IGNhbGxiYWNrcyBjYW5jZWwoKSBzdGlsbCByZWZlcnMgdG8gdGhlIG9sZCByZXF1ZXN0LiBJZlxuICAgIC8vIGl0IGFib3J0ZWQgdGhlIHJlcGxhY2VtZW50LCBsb2FkIHdvdWxkIG5ldmVyIHJlLXJlYWQgaXRzIGRlcGVuZGVuY2llcy5cbiAgICBpZiAocHJpb3IpIHVudHJhY2tlZCgoKSA9PiBwcmlvci5hYm9ydCgpKTtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudCA9IG5ldyBSZXF1ZXN0PFQ+KCk7XG4gICAgY29uc3QgcHJldmlvdXMgPSBzdGF0ZS5wZWVrKCkudmFsdWU7XG4gICAgdXBkYXRlKHsgdmFsdWU6IHByZXZpb3VzLCBsb2FkaW5nOiB0cnVlIH0pO1xuICAgIGlmICghcmVxdWVzdC5jb250cm9sbGVyKSByZXR1cm47XG4gICAgcmVxdWVzdC5jb21taXQgPSByZXN1bHQgPT4gdXBkYXRlKHsgdmFsdWU6IHByZXZpb3VzLCAuLi5yZXN1bHQsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICAgIHRyeSB7XG4gICAgICB2b2lkIHJlcXVlc3QubGlzdGVuKGxvYWQocmVxdWVzdC5jb250cm9sbGVyLnNpZ25hbCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICByZXF1ZXN0LmNvbW1pdD8uKHsgZXJyb3I6IGVycm9yIH0pO1xuICAgIH1cbiAgfSwgYWJvcnQpO1xuICBjb25zdCBkaXNwb3NlID0gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGRpc3Bvc2UpO1xuICAgIHN0b3AoKTtcbiAgICBjYW5jZWwoKTtcbiAgICAvLyBBIHJldGFpbmVkIHJlcXVlc3QgaGFuZGxlIHNob3VsZCByZWxlYXNlIGl0cyBsb2FkZXIgYW5kIG93bmVyIHRvby5cbiAgICBsb2FkID0gb3duZXIgPSBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgb25BYm9ydChhYm9ydCwgZGlzcG9zZSk7XG4gIGNvbnN0IHJlZmV0Y2ggPSAoKSA9PiB7IHJldmlzaW9uLnZhbHVlID0gcmV2aXNpb24ucGVlaygpICsgMTsgfTtcbiAgcmV0dXJuIHtcbiAgICBnZXQgdmFsdWUoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS52YWx1ZTsgfSxcbiAgICBnZXQgbG9hZGluZygpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmxvYWRpbmc7IH0sXG4gICAgZ2V0IGVycm9yKCkgeyByZXR1cm4gc3RhdGUudmFsdWUuZXJyb3I7IH0sXG4gICAgY2FuY2VsOiBjYW5jZWwsIHJlZmV0Y2g6IHJlZmV0Y2gsIHJldHJ5OiByZWZldGNoLCBkaXNwb3NlOiBkaXNwb3NlLFxuICB9O1xufVxuIiwiaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBjcmVhdGVSZXNvdXJjZSB9IGZyb20gXCIuL3Jlc291cmNlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkLCBvd25lZENvbXB1dGF0aW9uIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHsgc2lnbmFsLCBTaWduYWwsIGVmZmVjdCBhcyByYXdFZmZlY3QsIGNvbXB1dGVkIGFzIHJhd0NvbXB1dGVkLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5mdW5jdGlvbiByZXBvcnRXYXRjaGVyKG93bmVyOiBDb21wb25lbnQsIGVycm9yOiB1bmtub3duKSB7XG4gIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIsIG93bmVyKSk7XG59XG5cbi8vIFNoYXJlZCBzaWduYWxzIGNhbiBiZSB3cml0dGVuIGJ5IGFub3RoZXIgYXBwbGljYXRpb24uIFJlcG9ydCBmYWlsdXJlcyB0b1xuLy8gdGhlIG9ic2VydmVyJ3Mgb3duZXIsIGluY2x1ZGluZyByZWplY3Rpb25zIGFmdGVyIHRoZSBpbml0aWF0aW5nIGV2ZW50IGVuZHMuXG5mdW5jdGlvbiBvd25lZENhbGxiYWNrPEFyZ3MgZXh0ZW5kcyB1bmtub3duW10+KG93bmVyOiBDb21wb25lbnQsIGZuOiAoLi4uYXJnczogQXJncykgPT4gdW5rbm93bikge1xuICBjb25zdCByZXBvcnQgPSByZXBvcnRXYXRjaGVyLmJpbmQobnVsbCwgb3duZXIpO1xuICByZXR1cm4gKC4uLmFyZ3M6IEFyZ3MpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gZm4oLi4uYXJncyk7XG4gICAgICBpZiAocmVzdWx0KSB1bnRyYWNrZWQoKCkgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIG93bmVyLCByZXBvcnQpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICByZXBvcnQoZXJyb3IpO1xuICAgIH1cbiAgfTtcbn1cblxuLy8gTW9zdCBwcm9wcyBhcmUgc25hcHNob3RzLiBPbmx5IHJldXNlZCBob3N0cyB3aXRoIGNvbXBvbmVudC1vd25lZFxuLy8gb2JzZXJ2ZXJzIG5lZWQgdG8gdHJhY2sgcmVwbGFjZW1lbnQgb2YgaW5kaXZpZHVhbCBhcmd1bWVudCB2YWx1ZXMuXG5mdW5jdGlvbiBsaWZldGltZShvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGFyZ3MgPSBvd25lci5hcmdzO1xuICBpZiAoa2V5ZWRBcmdzLmdldChhcmdzKSA9PT0gZmFsc2UpIHtcbiAgICBrZXllZEFyZ3Muc2V0KGFyZ3MsIHRydWUpO1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKGFyZ3MpKSB7XG4gICAgICBjb25zdCBzbG90ID0gc2lnbmFsKGFyZ3Nba2V5XSk7XG4gICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoYXJncywga2V5LCB7XG4gICAgICAgIGdldDogKCkgPT4gc2xvdC52YWx1ZSxcbiAgICAgICAgc2V0OiB2YWx1ZSA9PiB7IHNsb3QudmFsdWUgPSB2YWx1ZTsgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3duZXIuJGFib3J0Q29udHJvbGxlcjtcbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbiAgJGFib3J0Q29udHJvbGxlcjogQWJvcnRDb250cm9sbGVyO1xuICAkcmVuZGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcm9wcz86IENvbXBvbmVudEFyZ3M8VEFyZ3M+KSB7XG4gICAgdGhpcy4kYWJvcnRDb250cm9sbGVyID0gcHJvcHM/LiRhYm9ydENvbnRyb2xsZXIgPz8gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRoaXMuYXJncyA9IHByb3BzPy5hcmdzID8/IHt9IGFzIFRBcmdzO1xuICAgIGlmIChwcm9wcz8ucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKHRoaXMucmVmLCBcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcz8udHJhbnNwaWxlcikge1xuICAgICAgdGhpcy50cmFuc3BpbGVyID0gcHJvcHMudHJhbnNwaWxlcjtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIHJlYWN0aXZlIGVmZmVjdCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFJ1bnMgaW1tZWRpYXRlbHkgYW5kIHJlLXJ1bnMgd2hlbiBhbnkgc2lnbmFsIGRlcGVuZGVuY3kgY2hhbmdlcy5cbiAgICovXG4gIGVmZmVjdChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHJhd0VmZmVjdChvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgLyoqXG4gICAqIFdhdGNoZXMgYSBzcGVjaWZpYyBzaWduYWwgZm9yIGNoYW5nZXMuXG4gICAqIERvZXMgTk9UIHJ1biBpbW1lZGlhdGVseS5cbiAgICovXG4gIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPik6IHZvaWQge1xuICAgIHNpZy5vbkNoYW5nZShvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgdGhpcy4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgY29tcHV0ZWQgc2lnbmFsIHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogVGhlIGludGVybmFsIGVmZmVjdCBpcyBhdXRvbWF0aWNhbGx5IGNsZWFuZWQgdXAgd2hlbiB0aGUgY29tcG9uZW50IGlzIGRlc3Ryb3llZC5cbiAgICovXG4gIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBUKTogU2lnbmFsPFQ+IHtcbiAgICByZXR1cm4gcmF3Q29tcHV0ZWQob3duZWRDb21wdXRhdGlvbih0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBsaWZldGltZSh0aGlzKSwgdGhpcyk7XG4gIH1cblxuICBvbk1vdW50KCkgeyB9XG4gIG9uUmVuZGVyKCkgeyB9XG4gIG9uQ2hhbmdlcygpIHsgfVxuICBvbkRlc3Ryb3koKSB7IH1cbiAgb25FcnJvcj8oZXJyb3I6IEVycm9yLCBwaGFzZTogc3RyaW5nKTogdm9pZDtcblxuICByZW5kZXIoKSB7XG4gICAgdGhpcy4kcmVuZGVyPy4oKTtcbiAgfVxufVxuXG5leHBvcnQgdHlwZSBLYXNwZXJFbnRpdHkgPSBDb21wb25lbnQgfCBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IHR5cGUgQ29tcG9uZW50Q2xhc3MgPSB7IG5ldyhhcmdzPzogQ29tcG9uZW50QXJnczxhbnk+KTogQ29tcG9uZW50IH07XG5leHBvcnQgaW50ZXJmYWNlIENvbXBvbmVudFJlZ2lzdHJ5IHtcbiAgW3RhZ05hbWU6IHN0cmluZ106IHtcbiAgICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzIHwgKCgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KTtcbiAgICBub2Rlcz86IEtOb2RlW107XG4gICAgbGF6eT86IGJvb2xlYW47XG4gICAgZmFsbGJhY2s/OiBDb21wb25lbnRDbGFzcztcbiAgfTtcbn1cbiIsImltcG9ydCB0eXBlIHsgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyBwdWJsaXNoIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2sgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbi8vIEFuIGluZGVwZW5kZW50bHkgbW91bnRlZCBhcHAgb3ducyBpdHMgY2hpbGRyZW4uIFRoZSBlbmNsb3Npbmcga2V5ZWQgcm93XG4vLyBzdGlsbCBvd25zIGFueSBiaW5kaW5ncyBpdCBpbnN0YWxsZWQgb24gdGhlIGhvc3QgaXRzZWxmLlxuZXhwb3J0IGNvbnN0IG1vdW50cyA9IG5ldyBXZWFrTWFwPFJlbmRlclBhcmVudCwgb2JqZWN0PigpO1xuXG5leHBvcnQgdHlwZSBCaW5kaW5nID0gKCgpID0+IHZvaWQpICYgeyBydW4/OiAoKSA9PiB2b2lkIH07XG5pbnRlcmZhY2UgQmluZGluZ3Mge1xuICAka2FzcGVyRWZmZWN0cz86IEJpbmRpbmdbXSB8IG51bGw7XG4gICRrYXNwZXJSZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgJGthc3BlckVuZD86IENvbW1lbnQ7XG4gICRrYXNwZXJJbnN0YW5jZT86IENvbXBvbmVudDtcbn1cblxuY29uc3QgZm9ybSA9IC8qIEBfX1BVUkVfXyAqLyBTeW1ib2wuZm9yKFwia2FzcGVyLmJpbmRpbmdzXCIpO1xuY29uc3Qgbm9kZU5hbWUgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibm9kZU5hbWVcIik7XG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kTm9kZSBleHRlbmRzIE5vZGUsIEJpbmRpbmdzIHtcbiAgW2Zvcm1dPzogQmluZGluZ3M7XG59XG5cbi8vIEEgbmFtZWQgY29udHJvbCBjYW4gaGlkZSBldmVuIGFuIG93biBwcm9wZXJ0eSBvbiBpdHMgZm9ybS4gT25seSBmb3Jtc1xuLy8gbmVlZCBhIHNlcGFyYXRlIHJlY29yZC4gU2hhcmUgaXRzIGtleSB3aXRoIGhvdCByZWxvYWQgYW5kIG90aGVyIGNvcGllcy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nc0Zvcihub2RlOiBCb3VuZE5vZGUpOiBCaW5kaW5ncyB7XG4gIGlmIChub2RlTmFtZShub2RlKSAhPT0gXCJGT1JNXCIpIHJldHVybiBub2RlO1xuICBpZiAoIW5vZGVbZm9ybV0pIHtcbiAgICAvLyBSZXVzZSBhbiBlYXJsaWVyIHJ1bnRpbWUncyBiaW5kaW5ncy4gV2hlbiBpdCB0ZWFycyBkb3duIGEgbmV3ZXJcbiAgICAvLyBmb3JtIGl0IGNhbiBpbnZva2UgdGhpcyBvbmUgZGlzcG9zZXIgd2l0aG91dCByZXRhaW5pbmcgaXRzIG93bmVyLlxuICAgIGlmIChub2RlLiRrYXNwZXJFZmZlY3RzID09PSBudWxsIHx8IEFycmF5LmlzQXJyYXkobm9kZS4ka2FzcGVyRWZmZWN0cykgfHwgbm9kZS4ka2FzcGVySW5zdGFuY2U/LnJlZiA9PT0gbm9kZSkgcmV0dXJuIG5vZGU7XG4gICAgbm9kZVtmb3JtXSA9IHt9O1xuICAgIGlmICghbm9kZS4ka2FzcGVyRWZmZWN0cykgbm9kZS4ka2FzcGVyRWZmZWN0cyA9IFsoKSA9PiBkZXN0cm95Tm9kZShub2RlKV07XG4gIH1cbiAgcmV0dXJuIG5vZGVbZm9ybV07XG59XG5cbi8vIEEgZm9ybSBjb250cm9sIG5hbWVkIGFmdGVyIGEgRE9NIHByb3BlcnR5IHNoYWRvd3MgdGhlIG5hdGl2ZSBnZXR0ZXIuXG5mdW5jdGlvbiBuYXRpdmU8SyBleHRlbmRzIGtleW9mIE5vZGU+KGtleTogSykge1xuICBsZXQgZ2V0OiAoKSA9PiBOb2RlW0tdO1xuICByZXR1cm4gKG5vZGU6IE5vZGUpOiBOb2RlW0tdID0+IChnZXQgPz89IGRlc2NyaXB0b3IoTm9kZS5wcm90b3R5cGUsIGtleSkuZ2V0KS5jYWxsKG5vZGUpO1xufVxuXG5leHBvcnQgY29uc3QgbmV4dFNpYmxpbmcgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibmV4dFNpYmxpbmdcIik7XG5leHBvcnQgY29uc3QgZmlyc3RDaGlsZCA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJmaXJzdENoaWxkXCIpO1xuZXhwb3J0IGNvbnN0IHBhcmVudE5vZGUgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwicGFyZW50Tm9kZVwiKTtcbmNvbnN0IGxhc3RDaGlsZCA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJsYXN0Q2hpbGRcIik7XG5jb25zdCBwcmV2aW91c1NpYmxpbmcgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwicHJldmlvdXNTaWJsaW5nXCIpO1xuZXhwb3J0IGNvbnN0IGNoaWxkTm9kZXMgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiY2hpbGROb2Rlc1wiKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrRWZmZWN0KG5vZGU6IEJvdW5kTm9kZSwgc3RvcDogQmluZGluZykge1xuICAvLyBJbml0aWFsIGV2YWx1YXRpb24gY2FuIHN5bmNocm9ub3VzbHkgcmVwbGFjZSB0aGUgY29udGFpbmluZyBhcHAuXG4gIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSk7XG4gIGNvbnN0IGVmZmVjdHMgPSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cztcbiAgaWYgKGVmZmVjdHMgPT09IG51bGwpIHJldHVybiBzdG9wKCk7XG4gIGlmIChlZmZlY3RzKSBlZmZlY3RzLnB1c2goc3RvcCk7XG4gIGVsc2UgYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPSBbc3RvcF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoTm9kZShub2RlOiBCb3VuZE5vZGUsIGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSkpIHtcbiAgaWYgKGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSAmJiBiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaCkge1xuICAgIHB1Ymxpc2goYmluZGluZ3MuJGthc3Blckluc3RhbmNlLCBcInJlbmRlclwiLCAoKSA9PiByZWZyZXNoQmluZGluZ3Mobm9kZSwgYmluZGluZ3MpKTtcbiAgfSBlbHNlIHJlZnJlc2hCaW5kaW5ncyhub2RlLCBiaW5kaW5ncyk7XG59XG5cbmZ1bmN0aW9uIHJlZnJlc2hCaW5kaW5ncyhub2RlOiBCb3VuZE5vZGUsIGJpbmRpbmdzOiBCaW5kaW5ncykge1xuICBiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaD8uKCk7XG4gIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzPy5mb3JFYWNoKHN0b3AgPT4gc3RvcC5ydW4/LigpKTtcbiAgaWYgKCFtb3VudHMuaGFzKG5vZGUpKSByZWZyZXNoQ2hpbGRyZW4oZmlyc3RDaGlsZChub2RlKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWZyZXNoQ2hpbGRyZW4oY2hpbGQ6IEJvdW5kTm9kZSB8IG51bGwsIGVuZD86IE5vZGUpIHtcbiAgd2hpbGUgKGNoaWxkICYmIGNoaWxkICE9PSBlbmQpIHtcbiAgICAvLyBUaGUgc3RydWN0dXJhbCBlZmZlY3QgcmVmcmVzaGVzIGl0cyBvd24gcmFuZ2UuIFZpc2l0aW5nIGl0IGhlcmUgdG9vXG4gICAgLy8gd291bGQgcnVuIGJpbmRpbmdzIHdpdGggc3RhbGUgbG9vcCB2YXJpYWJsZXMgYmVmb3JlIHJlY29uY2lsaWF0aW9uLlxuICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoY2hpbGQpO1xuICAgIGNvbnN0IG5leHQgPSBuZXh0U2libGluZyhiaW5kaW5ncy4ka2FzcGVyRW5kID8/IGNoaWxkKTtcbiAgICByZWZyZXNoTm9kZShjaGlsZCwgYmluZGluZ3MpO1xuICAgIGNoaWxkID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUluc3RhbmNlKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKSkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZTtcbiAgaWYgKCFpbnN0YW5jZSkgcmV0dXJuO1xuICBkZWxldGUgYmluZGluZ3MuJGthc3Blckluc3RhbmNlO1xuICBpbnN0YW5jZS4kcmVuZGVyID0gdW5kZWZpbmVkO1xuICB0cnkge1xuICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25EZXN0cm95XCIpO1xuICB9IGZpbmFsbHkge1xuICAgIGFib3J0T3duZXIoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cbn1cblxuLy8gTmFtZWQgZm9ybSBjb250cm9scyBjYW4gc2hhZG93IG1ldGhvZHMgb24gdGhlaXIgcGFyZW50LlxuZXhwb3J0IGZ1bmN0aW9uIGRldGFjaChub2RlOiBOb2RlLCBleHBlY3RlZD86IE5vZGUpIHtcbiAgY29uc3QgcGFyZW50ID0gcGFyZW50Tm9kZShub2RlKTtcbiAgaWYgKHBhcmVudCAmJiAoZXhwZWN0ZWQgPT09IHVuZGVmaW5lZCB8fCBwYXJlbnQgPT09IGV4cGVjdGVkKSkgTm9kZS5wcm90b3R5cGUucmVtb3ZlQ2hpbGQuY2FsbChwYXJlbnQsIG5vZGUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVtb3ZlTm9kZShub2RlOiBOb2RlKSB7XG4gIGRlc3Ryb3lOb2RlKG5vZGUpO1xuICBkZXRhY2gobm9kZSk7XG59XG5cbi8vIEtlZXAgZGlzcG9zZWQgbm9kZXMgcmVzZXJ2ZWQgdGhyb3VnaCBldmVyeSBzaWJsaW5nIGhvb2suIEEgY2FsbGVyIGNhblxuLy8gZXhwbGljaXRseSByZXVzZSB0aGUgY29udGFpbmVyIGFnYWluIG9uY2UgdGhpcyB0ZWFyZG93biBoYXMgZmluaXNoZWQuXG5leHBvcnQgY29uc3QgcmV0aXJpbmc6IE5vZGVbXSA9IFtdO1xuXG4vLyBTbmFwc2hvdCBzaWJsaW5ncyBiZWZvcmUgYW55IGhvb2sgY2FuIG11dGF0ZSB0aGUgbGl2ZSBOb2RlTGlzdC4gU3RhY2tcbi8vIHRoZW0gaW4gcmV2ZXJzZSBzbyBkaXNwb3NhbCB2aXNpdHMgZWFjaCBzdWJ0cmVlIGluIGRvY3VtZW50IG9yZGVyLlxuZnVuY3Rpb24gcHVzaE5vZGVzKHN0YWNrOiBCb3VuZE5vZGVbXSwgbm9kZXM6IEFycmF5TGlrZTxCb3VuZE5vZGU+KSB7XG4gIGZvciAobGV0IGkgPSBub2Rlcy5sZW5ndGg7IGk7KSBzdGFjay5wdXNoKG5vZGVzWy0taV0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveU5vZGVzKG5vZGVzOiBBcnJheUxpa2U8Qm91bmROb2RlPikge1xuICBjb25zdCBzdGFydCA9IHJldGlyaW5nLmxlbmd0aDtcbiAgY29uc3Qgc3RhY2s6IEJvdW5kTm9kZVtdID0gW107XG4gIHB1c2hOb2RlcyhzdGFjaywgbm9kZXMpO1xuICB0cnkge1xuICAgIHdoaWxlIChzdGFjay5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IG5vZGUgPSBzdGFjay5wb3AoKSE7XG4gICAgICByZXRpcmluZy5wdXNoKG5vZGUpO1xuICAgICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKTtcbiAgICAgIGNvbnN0IGVmZmVjdHMgPSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cztcbiAgICAgIC8vIEEgbGVnYWN5IHJ1bnRpbWUgY2xlYXJzIHRoZSBzdHJpbmcgbWFya2VyIHdoZW4gaXQgcmVjbGFpbXMgYSBmb3JtLlxuICAgICAgLy8gSW4gdGhhdCBjYXNlIGl0cyBuZXcgZGVzY2VuZGFudHMgc3RpbGwgbmVlZCBhIHZpc2l0LlxuICAgICAgaWYgKGVmZmVjdHMgPT09IG51bGwgJiYgbm9kZS4ka2FzcGVyRWZmZWN0cyAhPT0gdW5kZWZpbmVkKSBjb250aW51ZTtcbiAgICAgIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID0gbnVsbDtcbiAgICAgIC8vIE5hbWVkIGNvbnRyb2xzIGNhbiBzaWxlbnRseSBtYXNrIGEgc3VjY2Vzc2Z1bCB3cml0ZS4gS2VlcCB0aGUgc3ltYm9sLlxuICAgICAgaWYgKGJpbmRpbmdzICE9PSBub2RlKSBSZWZsZWN0LnNldChub2RlLCBcIiRrYXNwZXJFZmZlY3RzXCIsIG51bGwpO1xuICAgICAgLy8gU25hcHNob3QgZGVzY2VuZGFudHMgYmVmb3JlIGludm9raW5nIGhvb2tzLCB3aXRob3V0IG1hdGVyaWFsaXppbmcgYVxuICAgICAgLy8gbGl2ZSBOb2RlTGlzdCBmb3IgZWFjaCBlbGVtZW50IGluIHRoZSByZXRpcmluZyBzdWJ0cmVlLlxuICAgICAgZm9yIChsZXQgY2hpbGQgPSBsYXN0Q2hpbGQobm9kZSk7IGNoaWxkOyBjaGlsZCA9IHByZXZpb3VzU2libGluZyhjaGlsZCkpIHN0YWNrLnB1c2goY2hpbGQpO1xuICAgICAgZGVzdHJveUluc3RhbmNlKG5vZGUsIGJpbmRpbmdzKTtcbiAgICAgIGlmIChlZmZlY3RzKSBmb3IgKGNvbnN0IHN0b3Agb2YgZWZmZWN0cykgc3RvcCgpO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSBkZWxldGUgYmluZGluZ3MuJGthc3BlclJlZnJlc2g7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlckVuZCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJFbmQ7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIHJldGlyaW5nLmxlbmd0aCA9IHN0YXJ0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyOiBFbGVtZW50KSB7XG4gIGRlc3Ryb3lOb2RlcyhjaGlsZE5vZGVzKGNvbnRhaW5lcikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveU5vZGUobm9kZTogQm91bmROb2RlKSB7XG4gIGRlc3Ryb3lOb2Rlcyhbbm9kZV0pO1xufVxuXG4vLyBLZWVwIERvY3VtZW50RnJhZ21lbnQgYW5kIFNoYWRvd1Jvb3QgbWV0aG9kcyBvbiB0aGVpciBvd24gcmVjZWl2ZXIuXG5leHBvcnQgZnVuY3Rpb24gcGFyZW50TWV0aG9kcyhub2RlOiBOb2RlKSB7XG4gIHJldHVybiAoXCJ0YWdOYW1lXCIgaW4gbm9kZSA/IEVsZW1lbnQucHJvdG90eXBlIDogbm9kZSkgYXMgUGFyZW50Tm9kZSAmIHtcbiAgICBtb3ZlQmVmb3JlPyhjaGlsZDogTm9kZSwgYmVmb3JlOiBOb2RlIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyOiBFbGVtZW50LCAuLi5ub2RlczogTm9kZVtdKSB7XG4gIHBhcmVudE1ldGhvZHMoY29udGFpbmVyKS5yZXBsYWNlQ2hpbGRyZW4uYXBwbHkoY29udGFpbmVyLCBub2Rlcyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzaywgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgVGFzayA9ICgpID0+IHZvaWQ7XG5cbnR5cGUgVGFza3MgPSBNYXA8b2JqZWN0LCBUYXNrIHwgbnVsbD47XG5jb25zdCBxdWV1ZSA9IG5ldyBNYXA8Q29tcG9uZW50LCBUYXNrcz4oKTtcbmNvbnN0IG5leHRUaWNrQ2FsbGJhY2tzOiBUYXNrW10gPSBbXTtcbmV4cG9ydCBsZXQgdXBkYXRpbmc6IENvbXBvbmVudCB8IHVuZGVmaW5lZDtcbmxldCBjdXJyZW50VGFza3M6IFRhc2tzIHwgdW5kZWZpbmVkO1xubGV0IGNvbW1pdHM6IE1hcDxvYmplY3QsIFRhc2s+IHwgdW5kZWZpbmVkO1xubGV0IGlzU2NoZWR1bGVkID0gZmFsc2U7XG5leHBvcnQgbGV0IHN5bmNNb3VudDogb2JqZWN0IHwgbnVsbCA9IG51bGw7XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICAvLyBEZWxldGUgZWFjaCBidWNrZXQgYmVmb3JlIHJ1bm5pbmcgaXQuIEEgaG9vayBtYXkgZW5xdWV1ZSBhbm90aGVyIHVwZGF0ZVxuICAvLyBmb3IgdGhpcyBjb21wb25lbnQsIHdoaWNoIG11c3QgZmluaXNoIGJlZm9yZSBuZXh0VGljayByZXNvbHZlcy5cbiAgY29uc3QgcGFzc2VzID0gbmV3IE1hcDxDb21wb25lbnQsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBbaW5zdGFuY2UsIHRhc2tzXSBvZiBxdWV1ZSkge1xuICAgIHF1ZXVlLmRlbGV0ZShpbnN0YW5jZSk7XG4gICAgY29uc3QgY291bnQgPSAocGFzc2VzLmdldChpbnN0YW5jZSkgPz8gMCkgKyAxO1xuICAgIHBhc3Nlcy5zZXQoaW5zdGFuY2UsIGNvdW50KTtcbiAgICBpZiAoY291bnQgPiAxMDApIHtcbiAgICAgIGlmIChjb3VudCA9PT0gMTAxKSBoYW5kbGVFcnJvcihuZXcgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKSwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgICAgdXBkYXRpbmcgPSBpbnN0YW5jZTtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkNoYW5nZXNcIik7XG4gICAgICBmb3IgKGNvbnN0IFtiaW5kaW5nLCB0YXNrXSBvZiB0YXNrcykge1xuICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAvLyBBIG51bGwgZW50cnkgbWFya3MgYSBjb25zdW1lZCBiaW5kaW5nLiBSZXBsYWNpbmcgYW4gZXhpc3RpbmdcbiAgICAgICAgLy8gTWFwIHZhbHVlIGRvZXMgbm90IGNoYW5nZSBpdGVyYXRpb24gb3JkZXIuXG4gICAgICAgIHRhc2tzLnNldChiaW5kaW5nLCBudWxsKTtcbiAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICB9XG4gICAgICAvLyBBIHByb3BlcnR5IHNldHRlciBjYW4gc2NoZWR1bGUgYW5vdGhlciByZW5kZXIuIFRoZSBjdXJyZW50IHRhc2tcbiAgICAgIC8vIGl0ZXJhdG9yIGlzIGV4aGF1c3RlZCwgc28gc2VuZCBhbnkgbmV3IHdvcmsgdG8gdGhlIG5leHQgcGFzcy5cbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNvbW1pdHMpIHtcbiAgICAgICAgZm9yIChjb25zdCB0YXNrIG9mIGNvbW1pdHMudmFsdWVzKCkpIHtcbiAgICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBydW5UYXNrKGluc3RhbmNlLCBcIm9uUmVuZGVyXCIpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBFdmVuIGEgdGhyb3dpbmcgbGlmZWN5Y2xlIHByb3BlcnR5IG11c3Qgbm90IHN0cmFuZCB0aGUgcmVzdCBvZiB0aGUgcXVldWUuXG4gICAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBjb21taXRzID0gdW5kZWZpbmVkO1xuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBjdXJyZW50VGFza3MgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG4gIGlzU2NoZWR1bGVkID0gZmFsc2U7XG5cbiAgZm9yIChjb25zdCBjYiBvZiBuZXh0VGlja0NhbGxiYWNrcy5zcGxpY2UoMCkpIHJ1blRhc2sodW5kZWZpbmVkLCBjYik7XG59XG5cbmZ1bmN0aW9uIHNjaGVkdWxlKCkge1xuICBpZiAoaXNTY2hlZHVsZWQpIHJldHVybjtcbiAgaXNTY2hlZHVsZWQgPSB0cnVlO1xuICBxdWV1ZU1pY3JvdGFzayhmbHVzaCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZVVwZGF0ZShpbnN0YW5jZTogQ29tcG9uZW50LCB0YXNrOiBUYXNrLCBiaW5kaW5nPzogb2JqZWN0KSB7XG4gIC8vIERpcmVjdCB2aXNpdG9yIGNhbGxzIG1heSBoYXZlIG5vIGNvbXBvbmVudCB0byBzY2hlZHVsZS5cbiAgaWYgKHN5bmNNb3VudCB8fCAhaW5zdGFuY2UpIHtcbiAgICB0YXNrKCk7XG4gICAgLy8gRHVyaW5nIHN5bmMgbW91bnQsIHdlIGRvbid0IGNhbGwgb25DaGFuZ2VzIG9yIG9uUmVuZGVyIGhlcmUuXG4gICAgLy8gb25SZW5kZXIgaXMgY2FsbGVkIG1hbnVhbGx5IGF0IHRoZSBlbmQgb2YgdHJhbnNwaWxlL2Jvb3RzdHJhcC5cbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBOZXcgYmluZGluZ3MgY3JlYXRlZCBieSBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlIGJlbG9uZyB0byBpdHMgcmVuZGVyLlxuICBpZiAoYmluZGluZyAmJiB1cGRhdGluZyA9PT0gaW5zdGFuY2UgJiYgY3VycmVudFRhc2tzLmdldChiaW5kaW5nKSAhPT0gbnVsbCkge1xuICAgIGN1cnJlbnRUYXNrcy5zZXQoYmluZGluZywgdGFzayk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGxldCBwZW5kaW5nID0gcXVldWUuZ2V0KGluc3RhbmNlKTtcbiAgaWYgKCFwZW5kaW5nKSBxdWV1ZS5zZXQoaW5zdGFuY2UsIHBlbmRpbmcgPSBuZXcgTWFwKCkpO1xuICBwZW5kaW5nLnNldChiaW5kaW5nID8/IHt9LCB0YXNrKTtcblxuICBzY2hlZHVsZSgpO1xufVxuXG4vLyBET00gd3JpdGVzIHRoYXQgZGVwZW5kIG9uIHRoZSBmaW5hbCBjaGlsZCBsaXN0IChzdWNoIGFzIHNlbGVjdGlvbilcbi8vIG11c3QgZmluaXNoIGJlZm9yZSBvblJlbmRlciwgZXZlbiB3aGVuIG9wdGlvbiB1cGRhdGVzIGVucXVldWUgbW9yZSB3b3JrLlxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlQ29tbWl0KGluc3RhbmNlOiBDb21wb25lbnQsIGtleTogb2JqZWN0LCB0YXNrOiBUYXNrKSB7XG4gIGlmIChzeW5jTW91bnQpIHRhc2soKTtcbiAgZWxzZSBpZiAodXBkYXRpbmcgPT09IGluc3RhbmNlKSAoY29tbWl0cyA/Pz0gbmV3IE1hcCgpKS5zZXQoa2V5LCB0YXNrKTtcbiAgZWxzZSBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4gcXVldWVDb21taXQoaW5zdGFuY2UsIGtleSwgdGFzayksIGtleSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1BlbmRpbmcoaW5zdGFuY2U6IENvbXBvbmVudCwgYmluZGluZzogb2JqZWN0KSB7XG4gIC8vIENvbnN1bHQgdGhlIGFjdHVhbCBxdWV1ZXMgc28gZHJvcHBlZCB3b3JrIGNhbm5vdCBibG9jayBmdXR1cmUgcmVuZGVycy5cbiAgcmV0dXJuICEhKGN1cnJlbnRUYXNrcz8uZ2V0KGJpbmRpbmcpIHx8IHF1ZXVlLmdldChpbnN0YW5jZSk/LmhhcyhiaW5kaW5nKSk7XG59XG5cbi8vIE5lc3RlZCBjb21wb25lbnRzIHNoYXJlIHRoZSBpbml0aWFsIHN5bmNocm9ub3VzIHJlbmRlci4gQSBudWxsIG1vdW50XG4vLyByZXN0b3JlcyBub3JtYWwgc2NoZWR1bGluZyBmb3IgZWZmZWN0cyBjcmVhdGVkIG91dHNpZGUgdGhhdCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gaW5Nb3VudChmbjogKCkgPT4gdm9pZCwgbW91bnQ6IG9iamVjdCB8IG51bGwgPSB7fSkge1xuICBjb25zdCBwcmV2ID0gc3luY01vdW50O1xuICBzeW5jTW91bnQgPSBtb3VudDtcbiAgdHJ5IHsgZm4oKTsgfSBmaW5hbGx5IHsgc3luY01vdW50ID0gcHJldjsgfVxufVxuXG4vKipcbiAqIFJldHVybnMgYSBwcm9taXNlIHRoYXQgcmVzb2x2ZXMgYWZ0ZXIgdGhlIG5leHQgZnJhbWV3b3JrIHVwZGF0ZSBjeWNsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKCk6IFByb21pc2U8dm9pZD47XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I6IFRhc2spOiB2b2lkO1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiPzogVGFzayk6IFByb21pc2U8dm9pZD4gfCB2b2lkIHtcbiAgaWYgKCFjYikgcmV0dXJuIG5ldyBQcm9taXNlPHZvaWQ+KHJlc29sdmUgPT4gbmV4dFRpY2socmVzb2x2ZSkpO1xuICBuZXh0VGlja0NhbGxiYWNrcy5wdXNoKGNiKTtcbiAgc2NoZWR1bGUoKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgcXVldWVDb21taXQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5jb25zdCB1cGRhdGVzID0gbmV3IFdlYWtNYXA8Tm9kZSwgKCkgPT4gdm9pZD4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHN5bmNDb250cm9sKGVsZW1lbnQ6IE5vZGUpIHtcbiAgdXBkYXRlcy5nZXQoZWxlbWVudCk/LigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmFsdWVDaGFuZ2VkKGVsZW1lbnQ6IEVsZW1lbnQsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgZWxzZSBvcHRpb25zQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaENvbnRyb2woZWxlbWVudDogTm9kZSwgc3luYzogKCkgPT4gdm9pZCwgZmFsbGJhY2sgPSBmYWxzZSkge1xuICBpZiAoZmFsbGJhY2sgJiYgdXBkYXRlcy5oYXMoZWxlbWVudCkpIHJldHVybjtcbiAgdXBkYXRlcy5zZXQoZWxlbWVudCwgc3luYyk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHVwZGF0ZXMuZGVsZXRlKGVsZW1lbnQpKTtcbn1cblxuLy8gTWFyayBzZWxlY3QgZGVzY2VuZGFudHMgb25jZS4gVW5yZWxhdGVkIHRleHQgYW5kIHN0cnVjdHVyYWwgdXBkYXRlc1xuLy8gc2hvdWxkIG5vdCB3YWxrIHRoZSBlbnRpcmUgRE9NIGFuY2VzdHJ5IGxvb2tpbmcgZm9yIGEgc2VsZWN0LlxuZXhwb3J0IGNvbnN0IHNlbGVjdGlvbiA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U/OiBDb21wb25lbnQpIHtcbiAgaWYgKCFzZWxlY3Rpb24uaGFzKHBhcmVudCkgfHwgKGluc3RhbmNlICYmIHN5bmNNb3VudCkpIHJldHVybjtcbiAgY29uc3Qgc2VsZWN0ID0gRWxlbWVudC5wcm90b3R5cGUuY2xvc2VzdC5jYWxsKHBhcmVudCwgXCJzZWxlY3RcIik7XG4gIGlmICghaW5zdGFuY2UpIHN5bmNDb250cm9sKHNlbGVjdCk7XG4gIGVsc2UgaWYgKHVwZGF0ZXMuaGFzKHNlbGVjdCkpIHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBzZWxlY3QsICgpID0+IHN5bmNDb250cm9sKHNlbGVjdCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29udHJvbFZhbHVlKGVsZW1lbnQ6IEhUTUxJbnB1dEVsZW1lbnQgfCBIVE1MVGV4dEFyZWFFbGVtZW50IHwgSFRNTFNlbGVjdEVsZW1lbnQsIHZhbHVlOiB1bmtub3duKSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiBBcnJheS5pc0FycmF5KHZhbHVlKSkge1xuICAgIGNvbnN0IHNlbGVjdGVkID0gbmV3IFNldCh2YWx1ZSk7XG4gICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSBvcHRpb24uc2VsZWN0ZWQgPSBzZWxlY3RlZC5oYXMob3B0aW9uLnZhbHVlKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBuZXh0ID0gU3RyaW5nKHZhbHVlID8/IFwiXCIpO1xuICAgIGlmIChlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpIHJldHVybjtcbiAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IGVsZW1lbnQudmFsdWUgIT09IG5leHQpIGVsZW1lbnQudmFsdWUgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQ29udHJvbChlbGVtZW50OiBOb2RlLCByZWFkOiAoKSA9PiB1bmtub3duLCBvYnNlcnZlOiAoZm46ICgpID0+IHZvaWQpID0+ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5wdXQgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudDtcbiAgY29uc3Qgc2VsZWN0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50O1xuICBpZiAoKCFpbnB1dCAmJiAhc2VsZWN0ICYmICEoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpKSB8fCBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgcmVxdWlyZXMgYSBub24tZmlsZSBpbnB1dCwgdGV4dGFyZWEgb3Igc2VsZWN0XCIpO1xuICB9XG4gIGxldCB0YXJnZXQ6IFNpZ25hbDxhbnk+O1xuICBsZXQgY29tcG9zaW5nID0gZmFsc2U7XG4gIGxldCBpbml0aWFsOiBTaWduYWw8dW5rbm93bj4gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHN5bmMgPSAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIGVsZW1lbnQuY2hlY2tlZCA9ICEhdmFsdWU7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpIGVsZW1lbnQuY2hlY2tlZCA9IGVsZW1lbnQudmFsdWUgPT09IFN0cmluZyh2YWx1ZSk7XG4gICAgZWxzZSBpZiAoIWNvbXBvc2luZykgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdCAmJiBlbGVtZW50Lm11bHRpcGxlICYmICFBcnJheS5pc0FycmF5KHZhbHVlKSA/IFtdIDogdmFsdWUpO1xuICB9O1xuICB0cmFja0VmZmVjdChlbGVtZW50LCBvYnNlcnZlKCgpID0+IHtcbiAgICAvLyBBIGZhaWxlZCBleHByZXNzaW9uIG11c3Qgbm90IGxlYXZlIGEgc3RhbGUgb3Igbm9uLXNpZ25hbCB3cml0ZSB0YXJnZXQuXG4gICAgdGFyZ2V0ID0gdW5kZWZpbmVkO1xuICAgIGNvbnN0IG5leHQgPSByZWFkKCk7XG4gICAgaWYgKCEobmV4dCBpbnN0YW5jZW9mIFNpZ25hbCkgfHwgIW5leHQud3JpdGFibGUpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIGV4cGVjdHMgYSB3cml0YWJsZSBzaWduYWwuIFVzZSBAYmluZD1cXFwibmFtZVxcXCIgaW5zdGVhZCBvZiBuYW1lLnZhbHVlXCIpO1xuICAgIH1cbiAgICB0YXJnZXQgPSBuZXh0O1xuICAgIHN5bmModGFyZ2V0LnZhbHVlKTtcbiAgfSkpO1xuICBpZiAoc2VsZWN0IHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4geyBpZiAodGFyZ2V0KSBzeW5jKHRhcmdldC5wZWVrKCkpOyB9KTtcbiAgfVxuICBjb25zdCB1cGRhdGUgPSAoZXZlbnQ6IEV2ZW50KSA9PiB7XG4gICAgaWYgKGV2ZW50LnR5cGUgPT09IFwiY29tcG9zaXRpb25zdGFydFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSB0cnVlO1xuICAgICAgaW5pdGlhbCA9IHRhcmdldDtcbiAgICB9XG4gICAgaWYgKGV2ZW50LnR5cGUgPT09IFwiY29tcG9zaXRpb25lbmRcIikge1xuICAgICAgY29tcG9zaW5nID0gZmFsc2U7XG4gICAgICBjb25zdCBjaGFuZ2VkID0gaW5pdGlhbCAhPT0gdGFyZ2V0O1xuICAgICAgaW5pdGlhbCA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjaGFuZ2VkICYmIHRhcmdldCkgcmV0dXJuIHN5bmModGFyZ2V0LnBlZWsoKSk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0IHx8IGNvbXBvc2luZyB8fCAoZXZlbnQgYXMgSW5wdXRFdmVudCkuaXNDb21wb3NpbmcpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIgJiYgIWVsZW1lbnQuY2hlY2tlZCkgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC5jaGVja2VkO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIFtcIm51bWJlclwiLCBcInJhbmdlXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQudmFsdWUgPT09IFwiXCIgPyBudWxsIDogTnVtYmVyKGVsZW1lbnQudmFsdWUpO1xuICAgIGVsc2UgaWYgKHNlbGVjdCAmJiBlbGVtZW50Lm11bHRpcGxlKSB0YXJnZXQudmFsdWUgPSBBcnJheS5mcm9tKGVsZW1lbnQuc2VsZWN0ZWRPcHRpb25zLCBvcHRpb24gPT4gb3B0aW9uLnZhbHVlKTtcbiAgICBlbHNlIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQudmFsdWU7XG4gIH07XG4gIGNvbnN0IGV2ZW50cyA9IHNlbGVjdCB8fCAoaW5wdXQgJiYgW1wiY2hlY2tib3hcIiwgXCJyYWRpb1wiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKVxuICAgID8gW1wiY2hhbmdlXCJdIDogW1wiaW5wdXRcIiwgXCJjb21wb3NpdGlvbnN0YXJ0XCIsIFwiY29tcG9zaXRpb25lbmRcIl07XG4gIGZvciAoY29uc3QgbmFtZSBvZiBldmVudHMpIHtcbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgdXBkYXRlKTtcbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiBlbGVtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIobmFtZSwgdXBkYXRlKSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBtb3VudHMsIHJldGlyaW5nLCBkZXN0cm95Q2hpbGRyZW4sIGJpbmRpbmdzRm9yLCByZXBsYWNlQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gRGlmZmVyZW50IGFwcHMgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIHNhbWUgcm9vdCBkdXJpbmcgY29uc3RydWN0aW9uXG4vLyBvciB0ZWFyZG93bi4gT25seSB0aGUgbGF0ZXN0IG1vdW50IG1heSByZXBsYWNlIGl0cyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBjbGFpbShjb250YWluZXI6IEJvdW5kTm9kZSkge1xuICBpZiAocmV0aXJpbmcuaW5jbHVkZXMoY29udGFpbmVyKSkgcmV0dXJuO1xuICBpZiAoY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNvbnRhaW5lcik7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCB0b2tlbiA9IHt9O1xuICBtb3VudHMuc2V0KGNvbnRhaW5lciwgdG9rZW4pO1xuICByZXR1cm4gdG9rZW47XG59XG5cbi8vIEhvb2tzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBsaXZlIHBhcmVudCB3aGlsZSBjaGlsZHJlbiByZXRpcmUuXG4vLyBPbmx5IGNsZWFyIHRoZSBET00gaWYgdGhlIHNhbWUgbW91bnQgc3RpbGwgb3ducyBpdCBhZnRlciB0ZWFyZG93bi5cbmV4cG9ydCBmdW5jdGlvbiBjbGVhcihyZW5kZXJlcjogVHJhbnNwaWxlciB8IHVuZGVmaW5lZCwgY29udGFpbmVyOiBFbGVtZW50LCBzaWduYWw/OiBBYm9ydFNpZ25hbCwgcmVsZWFzZSA9IGZhbHNlKSB7XG4gIGNvbnN0IG1vdW50ID0gbW91bnRzLmdldChjb250YWluZXIpO1xuICBjb25zdCBvd25lZCA9ICgpID0+IG1vdW50cy5nZXQoY29udGFpbmVyKSA9PT0gbW91bnQgJiYgIXNpZ25hbD8uYWJvcnRlZDtcbiAgaWYgKHJlbGVhc2UpIGRlc3Ryb3lJbnN0YW5jZShjb250YWluZXIpO1xuICBpZiAob3duZWQoKSkge1xuICAgIGlmIChyZW5kZXJlcikgcmVuZGVyZXIuZGVzdHJveShjb250YWluZXIpO1xuICAgIGVsc2UgZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gIH1cbiAgaWYgKG93bmVkKCkpIHtcbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyKTtcbiAgICBvcHRpb25zQ2hhbmdlZChjb250YWluZXIpO1xuICB9XG4gIHJldHVybiBvd25lZCgpO1xufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24sIHRhZz86IHN0cmluZykge1xuICB0cnkge1xuICAgIGlmIChjYXVzZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB7XG4gICAgICAvLyBQcmVzZXJ2ZSBpbm5lciBsb2NhdGlvbnMgd2hpbGUgYW5ub3RhdGluZyBhIGZyZXNoIGNvcHkgb2YgYVxuICAgICAgLy8gc2hhcmVkIGVycm9yLiBGb3JtYXR0aW5nIGl0cyBhcmd1bWVudHMgdHdpY2UgY291bGQgaW52b2tlIGdldHRlcnMuXG4gICAgICBpZiAoY2F1c2UuZGlyZWN0aXZlIHx8ICh0YWcgJiYgY2F1c2UudGFnTmFtZSkpIHJldHVybiBjYXVzZTtcbiAgICAgIGNvbnN0IGNvcHkgPSBuZXcgS2FzcGVyRXJyb3IoY2F1c2UuY29kZSk7XG4gICAgICBjb3B5LmxpbmUgPSBjYXVzZS5saW5lO1xuICAgICAgY29weS5jb2wgPSBjYXVzZS5jb2w7XG4gICAgICBjb3B5LmFyZ3MgPSBjYXVzZS5hcmdzO1xuICAgICAgY29weS50YWdOYW1lID0gY2F1c2UudGFnTmFtZTtcbiAgICAgIGNvcHkubWVzc2FnZSA9IGNhdXNlLm1lc3NhZ2U7XG4gICAgICBjb3B5LmNhdXNlID0gY2F1c2U7XG4gICAgICByZXR1cm4gY29weTtcbiAgICB9XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSwgU3RyaW5nKChjYXVzZSBhcyBFcnJvcik/Lm1lc3NhZ2UgPz8gY2F1c2UpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gIH1cbn1cblxuLy8gRm9ybWF0dGluZywgbWV0YWRhdGEgZ2V0dGVycyBhbmQgZXZlbiBpbnN0YW5jZW9mIGNhbiBmYWlsIGZvciB1c2VyIHZhbHVlcy5cbi8vIEtlZXAgdGhlIG9yaWdpbmFsIGNhdXNlIGFuZCBuZXZlciB0aHJvdyBhIGRpYWdub3N0aWMgaW50byB0aGUgd3JpdGluZyBhcHAuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0Vycm9yKGNhdXNlOiB1bmtub3duLCBpbnN0YW5jZTogYW55LCBub2RlOiBLTm9kZSwgbW9kZTogc3RyaW5nKSB7XG4gIHJldHVybiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IGVyciA9IGRpYWdub3N0aWMoY2F1c2UpO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZXJyLmRpcmVjdGl2ZSkgcmV0dXJuIGVycjtcblxuICAgICAgY29uc3Qgc291cmNlID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy4kc291cmNlO1xuICAgICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICAgIGVyci5maWxlID0gc291cmNlPy5maWxlO1xuICAgICAgZXJyLmxpbmUgPSAoc291cmNlPy5vZmZzZXQgPz8gMCkgKyBub2RlLmxpbmU7XG4gICAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgICAgZXJyLm1lc3NhZ2UgKz0gYFxcbiAgYXQgJHtlcnIuZmlsZSA/PyBlcnIuY29tcG9uZW50ID8/IFwidGVtcGxhdGVcIn06JHtlcnIubGluZX0gKCR7ZXJyLmRpcmVjdGl2ZX0pYDtcblxuICAgICAgY29uc3QgbmFtZSA9IG1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJlxuICAgICAgICBkZXNjcmlwdG9yKGVyci5hcmdzLCBcIm5hbWVcIik/LnZhbHVlO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UpIHtcbiAgICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgICAgY29uc3Qgc2ltaWxhciA9IE9iamVjdC5rZXlzKGluc3RhbmNlKS5maW5kKGtleSA9PiB7XG4gICAgICAgICAgaWYgKGtleSA9PT0gbmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgICAgICAgIGxldCBpID0gMDtcbiAgICAgICAgICB3aGlsZSAoa2V5W2ldID09PSBuYW1lW2ldKSBpKys7XG4gICAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKSAmJlxuICAgICAgICAgICAgdHlwZW9mIGRlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlID09PSBcImZ1bmN0aW9uXCI7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UsIHRhZykud2l0aFRhZyh0YWcpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmZ1bmN0aW9uIHNlZ21lbnRzKHBhdGg6IHN0cmluZykge1xuICByZXR1cm4gcGF0aC5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hQYXRoKHBhdHRlcm46IHN0cmluZywgcGF0aG5hbWU6IHN0cmluZyk6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsIHtcbiAgaWYgKHBhdHRlcm4gPT09IFwiKlwiKSByZXR1cm4ge307XG4gIGNvbnN0IHBhdHRlcm5QYXJ0cyA9IHNlZ21lbnRzKHBhdHRlcm4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBzZWdtZW50cyhwYXRobmFtZSk7XG4gIGlmIChwYXR0ZXJuUGFydHMubGVuZ3RoICE9PSBwYXRoUGFydHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0dGVyblBhcnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcGFydCA9IHBhdHRlcm5QYXJ0c1tpXTtcbiAgICBpZiAocGFydFswXSA9PT0gXCI6XCIpIHBhcmFtc1twYXJ0LnNsaWNlKDEpXSA9IHBhdGhQYXJ0c1tpXTtcbiAgICBlbHNlIGlmIChwYXJ0ICE9PSBwYXRoUGFydHNbaV0pIHJldHVybiBudWxsO1xuICB9XG4gIHJldHVybiBwYXJhbXM7XG59XG5cbi8vIFN0YWxsZWQgZ3VhcmRzIG1heSBvdXRsaXZlIHRoZSByb3V0ZXIuIE9ubHkgdGhpcyBkZXRhY2hlZCB2aXNpdCBzaG91bGRcbi8vIHJlbWFpbiByZWFjaGFibGUgZnJvbSBhIGd1YXJkJ3MgcHJvbWlzZSBhZnRlciBjYW5jZWxsYXRpb24uXG5jbGFzcyBWaXNpdCB7XG4gIHByaXZhdGUgcm91dGU/OiBSb3V0ZUNvbmZpZztcbiAgcHJpdmF0ZSBwYXJlbnRzPzogcmVhZG9ubHkgR3VhcmRbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJvdXRlcjogUm91dGVyLCBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSkge31cblxuICBjYW5jZWwoKSB7XG4gICAgdGhpcy5yb3V0ZXIgPSB0aGlzLnJvdXRlcyA9IHRoaXMucm91dGUgPSB0aGlzLnBhcmVudHMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBmb2xsb3coKSB7XG4gICAgY29uc3QgY3VycmVudCA9ICgpID0+ICEhdGhpcy5yb3V0ZXIgJiYgIXRoaXMucm91dGVyLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhdGhuYW1lID0gd2luZG93LmxvY2F0aW9uLnBhdGhuYW1lO1xuICAgICAgbGV0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcbiAgICAgIHRoaXMucm91dGUgPSB0aGlzLnJvdXRlcy5maW5kKHJvdXRlID0+IChwYXJhbXMgPSBtYXRjaFBhdGgocm91dGUucGF0aCwgcGF0aG5hbWUpKSk7XG4gICAgICBpZiAoIXRoaXMucm91dGUgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5wYXJlbnRzID0gdGhpcy5yb3V0ZS5wYXJlbnRHdWFyZHM7XG4gICAgICBpZiAoIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAodGhpcy5wYXJlbnRzPy5sZW5ndGggPz8gMCk7IGkrKykge1xuICAgICAgICAvLyBLZWVwIHRoZSBndWFyZCBpdHNlbGYgb3V0IG9mIHRoZSBzdXNwZW5kZWQgZnJhbWUsIHRvby5cbiAgICAgICAgaWYgKCFhd2FpdCBSZWZsZWN0LmFwcGx5KHRoaXMucGFyZW50c1tpXSwgdW5kZWZpbmVkLCBbXSkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucm91dGU/Lmd1YXJkICYmICFhd2FpdCB0aGlzLnJvdXRlLmd1YXJkKCkpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50KCkgJiYgdGhpcy5yb3V0ZXIucmVmKSB7XG4gICAgICAgIHRoaXMucm91dGVyLnRyYW5zcGlsZXI/Lm1vdW50Q29tcG9uZW50KHRoaXMucm91dGUuY29tcG9uZW50LCB0aGlzLnJvdXRlci5yZWYgYXMgSFRNTEVsZW1lbnQsIHBhcmFtcywgY3VycmVudCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChjdXJyZW50KCkpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCB0aGlzLnJvdXRlcik7XG4gICAgfSBmaW5hbGx5IHsgdGhpcy5jYW5jZWwoKTsgfVxuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBSb3V0ZXIgZXh0ZW5kcyBDb21wb25lbnQge1xuICBwcml2YXRlIG5hdmlnYXRpb24/OiBWaXNpdDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc2lnbmFsIH0gPSB0aGlzLiRhYm9ydENvbnRyb2xsZXI7XG4gICAgaWYgKHNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgY29uc3QgY2FuY2VsID0gKCkgPT4gdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgICBjb25zdCBnbyA9ICgpID0+IHtcbiAgICAgIGNhbmNlbCgpO1xuICAgICAgLy8gQ2xhaW0gdGhlIHZpc2l0IGJlZm9yZSBhbnkgcm91dGUgZ2V0dGVyIGNhbiByZWRpcmVjdC5cbiAgICAgIHRoaXMubmF2aWdhdGlvbiA9IG5ldyBWaXNpdCh0aGlzLCB0aGlzLnJvdXRlcyk7XG4gICAgICB2b2lkIHRoaXMubmF2aWdhdGlvbi5mb2xsb3coKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgZ28sIHsgc2lnbmFsOiBzaWduYWwgfSk7XG4gICAgc2lnbmFsLmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBjYW5jZWwsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICBnbygpO1xuICB9XG5cbiAgb25EZXN0cm95KCkge1xuICAgIHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHZhbHVlQ2hhbmdlZCwgY29udHJvbFZhbHVlLCB3YXRjaENvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG5mdW5jdGlvbiBzZXQoZWxlbWVudDogSFRNTEVsZW1lbnQsIGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICBpZiAodmFsdWUgPT0gbnVsbCkgRWxlbWVudC5wcm90b3R5cGUucmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgZWxzZSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIHZhbHVlKTtcbn1cblxuLy8gQSB3cml0ZXIgYmVsb25ncyB0byBvbmUgbW91bnRlZCBhdHRyaWJ1dGUuIEtlZXAgdGhlIG9yaWdpbmFsIG1hcmt1cFxuLy8gc2VwYXJhdGUgZnJvbSB0aGUgcHJldmlvdXMgZHluYW1pYyBvdXRwdXQgc28gdXBkYXRlcyBjYW5ub3QgYWNjdW11bGF0ZS5cbmV4cG9ydCBmdW5jdGlvbiBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudDogSFRNTEVsZW1lbnQsIG5hbWU6IHN0cmluZywgb3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBiYXNlcyA9IG5hbWUgPT09IFwiYXR0clwiID8gbmV3IE1hcDxzdHJpbmcsIHN0cmluZyB8IG51bGw+KCkgOiB1bmRlZmluZWQ7XG4gIGNvbnN0IHN0eWxlID0gbmFtZSA9PT0gXCJzdHlsZVwiID8gRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbmFtZSkgOiBudWxsO1xuICAvLyBBIG1pc3Npbmcgb3ZlcnJpZGUgcmVsZWFzZXMgdGhlIHNlbGVjdGlvbi4gQW4gZXhwbGljaXQgbnVsbGlzaFxuICAvLyB2YWx1ZSBzdGlsbCBjb250cm9scyB0aGUgc2VsZWN0IGFuZCB0YXJnZXRzIHRoZSBlbXB0eSBzdHJpbmcuXG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoc2VsZWN0ZWQgIT0gbnVsbCkgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9LCAhIWJhc2VzKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHdyaXRlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93biwgYmFzZT86IHN0cmluZyB8IG51bGwpIHtcbiAgICBpZiAodmFsdWUgPT09IGZhbHNlKSB2YWx1ZSA9IGtleS5zdGFydHNXaXRoKFwiYXJpYS1cIikgPyBcImZhbHNlXCIgOiBudWxsO1xuICAgIGlmIChrZXkgPT09IFwic3R5bGVcIikge1xuICAgICAgaWYgKHZhbHVlID09IG51bGwpIHZhbHVlID0gYmFzZTtcbiAgICAgIGVsc2UgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIikge1xuICAgICAgICBzZXQoZWxlbWVudCwga2V5LCBiYXNlKTtcbiAgICAgICAgY29uc3QgZGVjbGFyYXRpb24gPSBSZWZsZWN0LmdldChIVE1MRWxlbWVudC5wcm90b3R5cGUsIFwic3R5bGVcIiwgZWxlbWVudCk7XG4gICAgICAgIGZvciAoY29uc3QgW3Byb3BlcnR5LCBjc3NdIG9mIE9iamVjdC5lbnRyaWVzKHZhbHVlKSkge1xuICAgICAgICAgIGlmIChjc3MgPT0gbnVsbCB8fCBjc3MgPT09IGZhbHNlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBwcm9wID0gcHJvcGVydHkuc3RhcnRzV2l0aChcIi0tXCIpID8gcHJvcGVydHkgOiBwcm9wZXJ0eS5yZXBsYWNlKC9bQS1aXS9nLCBjID0+IFwiLVwiICsgYy50b0xvd2VyQ2FzZSgpKTtcbiAgICAgICAgICBkZWNsYXJhdGlvbi5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gdmFsdWUgPyBiYXNlICsgXCIgXCIgKyB2YWx1ZSA6IGJhc2U7XG4gICAgfVxuXG4gICAgaWYgKGtleSA9PT0gXCJjaGVja2VkXCIgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIGVsZW1lbnQuY2hlY2tlZCA9IHZhbHVlICE9IG51bGw7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiKSB7XG4gICAgICBzZWxlY3RlZCA9IHZhbHVlID8/IFwiXCI7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHwgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfVxuICAgIGNvbnN0IHRleHQgPSB2YWx1ZSA9PSBudWxsID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHNldChlbGVtZW50LCBrZXksIHRleHQpO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiB8fCBrZXkgPT09IFwibXVsdGlwbGVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbiAgfVxuXG4gIHJldHVybiAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoIWJhc2VzKSByZXR1cm4gd3JpdGUobmFtZSwgdmFsdWUsIHN0eWxlKTtcbiAgICBjb25zdCBhdHRycyA9IHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiA/IHZhbHVlIDoge307XG4gICAgZm9yIChjb25zdCBba2V5LCBiYXNlXSBvZiBiYXNlcykge1xuICAgICAgaWYgKCFkZXNjcmlwdG9yKGF0dHJzLCBrZXkpKSB7XG4gICAgICAgIHdyaXRlKGtleSwgYmFzZSk7XG4gICAgICAgIGJhc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgYmFzZSA9PSBudWxsKSB7XG4gICAgICAgICAgc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBiaW5kaW5nc0ZvciwgcGFyZW50Tm9kZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUsIHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgd2VhaywgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgdHlwZSB7IFJldXNlT3duZXIgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBuZXh0VGljayB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlQ29tcG9uZW50KGNsczogQ29tcG9uZW50Q2xhc3MpIHtcbiAgcmV0dXJuIG5ldyBUZW1wbGF0ZVBhcnNlcigpLnBhcnNlKChjbHMgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGUgPz8gXCJcIik7XG59XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBGaW5pc2ggPSAoY2xzOiBDb21wb25lbnRDbGFzcyB8IHVuZGVmaW5lZCwgZmFpbHVyZTogdW5rbm93biwgc2lsZW50OiBib29sZWFuKSA9PiB2b2lkO1xuY29uc3QgcGVuZGluZyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBBdHRlbXB0PigpO1xuXG4vLyBBIGhhbmRsZXIgY2FuIHJld3JpdGUgdGhlIHNhbWUgbGlzdCBhZnRlciBldmVyeSByZWplY3Rpb24uIENvdW50IGF0dGVtcHRzXG4vLyByYXRoZXIgdGhhbiBob3N0cywgaXNvbGF0aW5nIGRpZmZlcmVudCBhcHBzIGFuZCBkaWZmZXJlbnQgaW1wb3J0cy4gU3RvcFxuLy8gZmVlZGluZyBhIGxvb3AgZm9yIHRoaXMgdHVybiBidXQga2VlcCBlYWNoIHJvdyBlbGlnaWJsZSBmb3IgYSBsYXRlciByZXRyeS5cbmNvbnN0IGZhaWx1cmVzID0gbmV3IFdlYWtNYXA8RW50cnksIFdlYWtNYXA8b2JqZWN0LCBTZXQ8QXR0ZW1wdD4+PigpO1xuZnVuY3Rpb24gcmVwZWF0ZWQoZW50cnk6IEVudHJ5LCBvd25lcjogb2JqZWN0LCBhdHRlbXB0OiBBdHRlbXB0KSB7XG4gIGxldCBhcHBzID0gZmFpbHVyZXMuZ2V0KGVudHJ5KTtcbiAgaWYgKCFhcHBzKSB7XG4gICAgZmFpbHVyZXMuc2V0KGVudHJ5LCBhcHBzID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiBmYWlsdXJlcy5kZWxldGUoZW50cnkpKTtcbiAgfVxuICBsZXQgYXR0ZW1wdHMgPSBhcHBzLmdldChvd25lcik7XG4gIGlmICghYXR0ZW1wdHMpIGFwcHMuc2V0KG93bmVyLCBhdHRlbXB0cyA9IG5ldyBTZXQoKSk7XG4gIHJldHVybiBhdHRlbXB0cy5hZGQoYXR0ZW1wdCkuc2l6ZSA+IDEwMDtcbn1cblxuLy8gQSBwZW5kaW5nIGltcG9ydCBiZWxvbmdzIHRvIHRoZSByZWdpc3RyeSBlbnRyeS4gRGV0YWNoZWQgaG9zdHMgdW5zdWJzY3JpYmVcbi8vIGltbWVkaWF0ZWx5LCBldmVuIHdoZW4gdGhlIGxvYWRlciBuZXZlciBzZXR0bGVzLlxuY2xhc3MgQXR0ZW1wdCBleHRlbmRzIE1hcDxGaW5pc2gsIFRyYW5zcGlsZXI+IHtcbiAgLy8gT25seSBsaXZlIHJlZ2lzdHJ5IGVudHJpZXMgb3IgaG9zdHMga2VlcCB0aGUgc3Vic2NyaWJlciBtYXAgcmVhY2hhYmxlLlxuICAvLyBLZWVwIHRoZSBzdXNwZW5kZWQgZnJhbWUgc2VwYXJhdGUgZnJvbSB0aGUgaG9zdCBhbmQgaXRzIHJlbmRlciBjbG9zdXJlLlxuICBzdGF0aWMgYXN5bmMgbG9hZChlbnRyeTogRW50cnkpIHtcbiAgICBsZXQgY2xzOiBDb21wb25lbnRDbGFzcywgZmFpbHVyZTogdW5rbm93bjtcbiAgICAvLyBUaGUgcHVibGljIHJlZ2lzdHJ5IGNhbiBkcm9wIGl0cyBsYXN0IHJlZmVyZW5jZSB3aGlsZSB0aGUgaW1wb3J0IGlzIHBlbmRpbmcuXG4gICAgY29uc3QgcmVmID0gd2VhayhlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgcGFyZW50Tm9kZShlbGVtZW50KSkgcmV0dXJuIHRydWU7XG4gICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9O1xuICBpZiAoZW50cnkuZmFsbGJhY2spIHJlbmRlcihlbnRyeS5mYWxsYmFjaywgdHJ1ZSwgYXR0YWNoZWQpO1xuICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcblxuICAvLyBBIHF1ZXVlZCBzdHJ1Y3R1cmFsIHVwZGF0ZSBjYW4gcmV0aXJlIHRoaXMgaG9zdCBvciByZXBsYWNlIGl0cyBhcmd1bWVudHMuXG4gIGNvbnN0IGZpbmlzaDogRmluaXNoID0gKGNscywgZXJyb3IsIHNpbGVudCkgPT4ge1xuICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJsb2NrZXIgPSBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXI7XG4gICAgaWYgKGJsb2NrZXIpIHtcbiAgICAgIC8vIEpvaW4gYSByZXRyeSBhbHJlYWR5IHF1ZXVlZCBieSBhbm90aGVyIGhvc3QuIE9uY2UgdGhlIGxvb3AgbGltaXRcbiAgICAgIC8vIHRyaXBzLCB3YWl0IGZvciB0aGF0IHVwZGF0ZSB0byBmaW5pc2ggYmVmb3JlIGFsbG93aW5nIGEgbmV3IHJldHJ5LlxuICAgICAgaWYgKCFjbHMgJiYgIXNpbGVudCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICBpZiAoIWJsb2NrZXIuZGlzcG9zZWQpIG5leHRUaWNrKCgpID0+IGZpbmlzaChjbHMsIGVycm9yLCBzaWxlbnQpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNscykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKCFjbGVhcihvd25lciwgZWxlbWVudCwgdW5kZWZpbmVkLCB0cnVlKSB8fCAhYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICByZW5kZXIoY2xzLCBmYWxzZSwgYXR0YWNoZWQpO1xuICAgICAgICBhdHRhY2hlZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgICBlcnJvciA9IGNhdXNlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYnJhbmNoKSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICBpZiAoIXNpbGVudCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gIH07XG4gIGNvbnN0IGN1cnJlbnQgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gIGNvbnN0IGhvc3RzID0gY3VycmVudCA/PyBuZXcgQXR0ZW1wdCgpO1xuICBob3N0cy5zZXQoZmluaXNoLCBvd25lcik7XG4gIGlmICghY3VycmVudCkge1xuICAgIHBlbmRpbmcuc2V0KGVudHJ5LCBob3N0cyk7XG4gICAgdm9pZCBBdHRlbXB0LmxvYWQoZW50cnkpO1xuICB9XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIGhvc3RzLmRlbGV0ZS5iaW5kKGhvc3RzLCBmaW5pc2gpKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIGlzUGVuZGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgaXNRdWV1ZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IGRldGFjaCwgZGVzdHJveU5vZGVzLCBuZXh0U2libGluZywgdHJhY2tFZmZlY3QsIHR5cGUgQmluZGluZywgdHlwZSBCb3VuZE5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIFN0cnVjdHVyYWwgZGlyZWN0aXZlcyByZW5kZXIgaW50byBhIHJhbmdlIGJldHdlZW4gY29tbWVudHMsIHdoaWxlXG4vLyBvcmRpbmFyeSBjaGlsZHJlbiByZW5kZXIgaW50byBhIERPTSBub2RlLlxuZXhwb3J0IHR5cGUgUmVuZGVyUGFyZW50ID0gTm9kZSB8IEJvdW5kYXJ5O1xuXG4vLyBOYW1lZCBjb250cm9scyBjYW4gc2hhZG93IGFwcGVuZENoaWxkIGFuZCBpbnNlcnRCZWZvcmUgb24gYSBmb3JtLlxuZXhwb3J0IGZ1bmN0aW9uIGFwcGVuZChwYXJlbnQ6IFJlbmRlclBhcmVudCwgbm9kZTogTm9kZSkge1xuICBjb25zdCBib3VuZGFyeSA9IHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5O1xuICBjb25zdCB0YXJnZXQgPSBib3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQ7XG4gIGlmICh0YXJnZXQpIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHRhcmdldCwgbm9kZSwgYm91bmRhcnkgPyBwYXJlbnQuZW5kIDogbnVsbCk7XG59XG5cbmV4cG9ydCBjbGFzcyBCb3VuZGFyeSB7XG4gIHJlYWRvbmx5IHN0YXJ0OiBDb21tZW50ICYgQm91bmROb2RlO1xuICBwcml2YXRlIHJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGNsZWFyaW5nID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBnZXQgZGlzcG9zZWQoKSB7IHJldHVybiB0aGlzLnN0YXJ0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsOyB9XG5cbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gdGVhciBkb3duIHRoZSBlbnRpcmUgcmFuZ2UgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIC8vIFVzZSB0aGUgbWFya2VyJ3Mgbm9ybWFsIGJpbmRpbmcgbGlzdCBmb3IgYm90aCByZWZyZXNoIGFuZCBkaXNwb3NhbC5cbiAgdHJhY2soc3RvcDogQmluZGluZykge1xuICAgIGlmICh0aGlzLmRpc3Bvc2VkKSByZXR1cm4gc3RvcCgpO1xuICAgIHRoaXMuc3RhcnQuJGthc3BlckVuZCA9IHRoaXMuZW5kO1xuICAgIHRoaXMucmVmcmVzaCA9IHN0b3AucnVuO1xuICAgIHRyYWNrRWZmZWN0KHRoaXMuc3RhcnQsIHN0b3ApO1xuICB9XG5cbiAgLy8gQSBzdHJ1Y3R1cmFsIHVwZGF0ZSBtYXkgc3RpbGwgYmUgaW4gdGhlIHNpZ25hbCBxdWV1ZSAoaW5jbHVkaW5nIGFuXG4gIC8vIGVhcmxpZXIgd3JpdGUgaW4gdGhlIHNhbWUgYmF0Y2gpIG9yIHdhaXRpbmcgZm9yIGl0cyBET00gY29tbWl0LlxuICBnZXQgYmxvY2tlcigpOiBCb3VuZGFyeSB8IHVuZGVmaW5lZCB7XG4gICAgLy8gQ2hpbGQgbW91bnQgaG9va3MgbmVlZCBhIGNvbXBsZXRlIGZpcnN0IHJlbmRlciwgZXZlbiBpZiBhbiBvdXRlclxuICAgIC8vIHVwZGF0ZSBpcyBhbHJlYWR5IHdhaXRpbmcgdG8gcmVwbGFjZSBpdC5cbiAgICBpZiAodGhpcy5kaXNwb3NlZCB8fCB0aGlzLmNsZWFyaW5nKSByZXR1cm4gdGhpcztcbiAgICBpZiAoc3luY01vdW50KSByZXR1cm47XG4gICAgaWYgKGlzUGVuZGluZyh0aGlzLm93bmVyLCB0aGlzKSB8fCBpc1F1ZXVlZCh0aGlzLnJlZnJlc2gpKSByZXR1cm4gdGhpcztcbiAgICByZXR1cm4gdGhpcy5vdXRlcj8uYmxvY2tlcjtcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHBhcmVudDogUmVuZGVyUGFyZW50LCBsYWJlbDogc3RyaW5nID0gXCJib3VuZGFyeVwiLCByZWFkb25seSBvdXRlcj86IEJvdW5kYXJ5LCByZWFkb25seSBvd25lcj86IENvbXBvbmVudCkge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5zdGFydCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5lbmQpO1xuICB9XG5cbiAgLy8gSG9va3MgbWF5IHdyaXRlIHNpZ25hbHMgcmVhZCBieSB0aGUgc3VidHJlZSBiZWluZyByZW1vdmVkLiBLZXllZFxuICAvLyByb3dzIHRoYXQgc3Vydml2ZSB3aWxsIGJlIHJlZnJlc2hlZCBhZnRlciB0aGUgcmVtb3ZhbCBwYXNzLlxuICByZW1vdmluZyhyZW1vdmU6ICgpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNsZWFyaW5nID0gdHJ1ZTtcbiAgICB0cnkgeyByZW1vdmUoKTsgfSBmaW5hbGx5IHsgdGhpcy5jbGVhcmluZyA9IGZhbHNlOyB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmluZygoKSA9PiB7XG4gICAgICAvLyBBIGRpc2Nvbm5lY3RlZENhbGxiYWNrIGNhbiByZWluc2VydCBpdHNlbGYgYmVmb3JlIHRoZSBzYW1lIG1hcmtlci5cbiAgICAgIGNvbnN0IG5vZGVzID0gdGhpcy5ub2RlcygpO1xuICAgICAgY29uc3QgcGFyZW50ID0gdGhpcy5wYXJlbnQ7XG4gICAgICBkZXN0cm95Tm9kZXMobm9kZXMpO1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBub2RlcykgZGV0YWNoKGNoaWxkLCBwYXJlbnQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG5vZGVzKCk6IE5vZGVbXSB7XG4gICAgY29uc3QgcmVzdWx0OiBOb2RlW10gPSBbXTtcbiAgICBsZXQgY3VycmVudCA9IHRoaXMuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgY3VycmVudCAhPT0gdGhpcy5lbmQpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGN1cnJlbnQpO1xuICAgICAgY3VycmVudCA9IG5leHRTaWJsaW5nKGN1cnJlbnQpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldCBwYXJlbnQoKTogTm9kZSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0LnBhcmVudE5vZGU7XG4gIH1cbn1cbiIsImltcG9ydCB7IHN5bmNNb3VudCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgbmV4dFNpYmxpbmcsIHBhcmVudE5vZGUsIHBhcmVudE1ldGhvZHMsIHJlbW92ZU5vZGUsIHJlZnJlc2hOb2RlLCByZWZyZXNoQ2hpbGRyZW4gfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcblxudHlwZSBSb3dCaW5kaW5nID0geyBydW46ICgpID0+IHZvaWQ7IG5leHRJblJvdz86IFJvd0JpbmRpbmcgfTtcblxuLy8gVGhlIG5lYXJlc3QgcmV1c2FibGUgcm93IG9yIGNvbmRpdGlvbmFsIG93bnMgcmV0cmllcyBvZiBsYXp5IGRlc2NlbmRhbnRzLlxuZXhwb3J0IHR5cGUgUmV1c2VPd25lciA9IHtcbiAgYm91bmRhcnk6IEJvdW5kYXJ5O1xuICBmYWlsZWQ/OiBib29sZWFuO1xuICAvLyBudWxsIHN0YXJ0cyBhbiBlbXB0eSBsaXN0LiBBbiBhYnNlbnQgbGlzdCB1c2VzIHRoZSBsaXZlIERPTS5cbiAgZmlyc3Q/OiBSb3dCaW5kaW5nIHwgbnVsbDtcbiAgbGFzdD86IFJvd0JpbmRpbmc7XG59O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gUGxhaW4gcm93cyBoYXZlIGEgZml4ZWQgYmluZGluZyBvcmRlci4gTGluayB0aGUgZXhpc3RpbmcgZGlzcG9zZXJzIGluXG4vLyB0aGF0IG9yZGVyIHNvIGEgcmVmcmVzaCBuZWVkcyBuZWl0aGVyIGEgRE9NIHdhbGsgbm9yIGFub3RoZXIgYXJyYXkuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tSb3dCaW5kaW5nKG93bmVyOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCBzdG9wOiBSb3dCaW5kaW5nKSB7XG4gIGlmIChvd25lcj8uZmlyc3QgPT09IHVuZGVmaW5lZCkgcmV0dXJuO1xuICBpZiAob3duZXIubGFzdCkgb3duZXIubGFzdC5uZXh0SW5Sb3cgPSBzdG9wO1xuICBlbHNlIG93bmVyLmZpcnN0ID0gc3RvcDtcbiAgb3duZXIubGFzdCA9IHN0b3A7XG59XG5cbi8vIE5lc3RlZCBzdHJ1Y3R1cmVzIGFuZCBjb21wb25lbnRzIG93biB0aGVpciBvd24gcmVmcmVzaCBvcmRlciBhbmQgbGlmZXRpbWUuXG5leHBvcnQgZnVuY3Rpb24gdXNlRE9NUmVmcmVzaChvd25lcj86IFJldXNlT3duZXIpIHtcbiAgaWYgKG93bmVyKSBvd25lci5maXJzdCA9IG93bmVyLmxhc3QgPSB1bmRlZmluZWQ7XG59XG5cbi8vIE5hdGl2ZSBtb3ZlcyBwcmVzZXJ2ZSBsaXZlIGlucHV0IGZvY3VzIGFuZCBpZnJhbWUgc3RhdGUgb24gcmVvcmRlci5cbmZ1bmN0aW9uIG1vdmUocGFyZW50OiBOb2RlLCBub2RlOiBOb2RlLCBiZWZvcmU6IE5vZGUpIHtcbiAgY29uc3QgbW92ZUJlZm9yZSA9IHBhcmVudE1ldGhvZHMocGFyZW50KS5tb3ZlQmVmb3JlO1xuICBpZiAocGFyZW50Tm9kZShub2RlKSA9PT0gcGFyZW50ICYmIHR5cGVvZiBtb3ZlQmVmb3JlID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICBtb3ZlQmVmb3JlLmNhbGwocGFyZW50LCBub2RlLCBiZWZvcmUpO1xuICB9IGVsc2UgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwocGFyZW50LCBub2RlLCBiZWZvcmUpO1xufVxuXG5mdW5jdGlvbiByZW1vdmUoY29udGVudDogUm93W1wiY29udGVudFwiXSkge1xuICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgY29udGVudC5jbGVhcigpO1xuICAgIGNvbnRlbnQuc3RhcnQucmVtb3ZlKCk7XG4gICAgY29udGVudC5lbmQucmVtb3ZlKCk7XG4gIH0gZWxzZSByZW1vdmVOb2RlKGNvbnRlbnQpO1xufVxuXG4vLyBBIG5vcm1hbCByb3cgb3ducyBvbmUgbm9kZS4gV3JhcHBlcmxlc3Mgcm93cyBvd24gYSByYW5nZSwgaW5jbHVkaW5nIGFueVxuLy8gbWFya2VycyBhZGRlZCBieSBuZXN0ZWQgc3RydWN0dXJhbCBkaXJlY3RpdmVzIGFmdGVyIHRoZSBpbml0aWFsIHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiByZWNvbmNpbGUoXG4gIGJvdW5kYXJ5OiBCb3VuZGFyeSxcbiAgbW91bnRlZDogTWFwPHVua25vd24sIFJvdz4sXG4gIHBlbmRpbmc6IE1hcDx1bmtub3duLCBTY29wZT4sXG4gIGdyb3VwZWQ6IGJvb2xlYW4sXG4gIHJlbmRlcjogKHNjb3BlOiBTY29wZSwgcGFyZW50OiBCb3VuZGFyeSwgcm93OiBSb3cpID0+IE5vZGVcbikge1xuICBib3VuZGFyeS5yZW1vdmluZygoKSA9PiB7XG4gICAgZm9yIChjb25zdCBba2V5LCByb3ddIG9mIG1vdW50ZWQpIHtcbiAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgLy8gQSByZWplY3RlZCBsYXp5IG1vdW50IGNhbiByZW1vdmUgYSBob3N0IGJldHdlZW4gbGlzdCB1cGRhdGVzLlxuICAgICAgaWYgKHJvdy5mYWlsZWQgfHwgIXBlbmRpbmcuaGFzKGtleSkgfHwgKCEocm93LmNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgJiYgIXBhcmVudE5vZGUocm93LmNvbnRlbnQpKSkge1xuICAgICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgICByZW1vdmUocm93LmNvbnRlbnQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgY29uc3QgcmV1c2VkID0gISFyb3c7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKHJvdy5maXJzdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGZvciAobGV0IHN0b3AgPSByb3cuZmlyc3Q7IHN0b3A7IHN0b3AgPSBzdG9wLm5leHRJblJvdykgc3RvcC5ydW4oKTtcbiAgICAgIH0gZWxzZSBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSByZWZyZXNoQ2hpbGRyZW4oY29udGVudC5zdGFydC5uZXh0U2libGluZywgY29udGVudC5lbmQpO1xuICAgICAgZWxzZSByZWZyZXNoTm9kZShjb250ZW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZ3JvdXBlZCA/IG5ldyBCb3VuZGFyeShib3VuZGFyeSwgXCJyb3dcIikgOiBib3VuZGFyeTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJvdyA9IHsgc2NvcGU6IHNjb3BlLCBjb250ZW50OiB0YXJnZXQsIGJvdW5kYXJ5OiBib3VuZGFyeSwgZmlyc3Q6IGdyb3VwZWQgPyB1bmRlZmluZWQgOiBudWxsLCBsYXN0OiB1bmRlZmluZWQgfTtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHJlbmRlcihzY29wZSwgdGFyZ2V0LCByb3cpO1xuICAgICAgICBpZiAoIWdyb3VwZWQpIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwZWQpIHJlbW92ZSh0YXJnZXQpO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBuZXh0U2libGluZyhjdXJzb3IpO1xuICAgIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQuc3RhcnQpIHtcbiAgICAgICAgZm9yIChjb25zdCBub2RlIG9mIFtjb250ZW50LnN0YXJ0LCAuLi5jb250ZW50Lm5vZGVzKCksIGNvbnRlbnQuZW5kXSkge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIG1vdmUoYm91bmRhcnkucGFyZW50LCBub2RlLCBiZWZvcmUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdXJzb3IgPSBjb250ZW50LmVuZDtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gT25lIGRpc3BsYWNlZCByb3cgbWF5IHByZWNlZGUgYW4gb3RoZXJ3aXNlIGNvcnJlY3RseSBvcmRlcmVkIHJ1bi5cbiAgICAgIC8vIExlYXZlIHRoZSBydW4gaW4gcGxhY2UgYW5kIG1vdmUgdGhhdCByb3cgd2hlbiBpdHMga2V5IGlzIHZpc2l0ZWQuXG4gICAgICAvLyBOZXcgcm93cyBtdXN0IHN0aWxsIGJlIGluc2VydGVkIGJlZm9yZSBzdGFibGUgc2libGluZ3MuXG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50ICYmICEocmV1c2VkICYmIGJlZm9yZSAmJiBiZWZvcmUgIT09IGJvdW5kYXJ5LmVuZCAmJiBuZXh0U2libGluZyhiZWZvcmUpID09PSBjb250ZW50KSkge1xuICAgICAgICBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB0eXBlIHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciB9IGZyb20gXCIuL2RpYWdub3N0aWNzXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciwgb2JzZXJ2ZVJlc3VsdCB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBMaXRlcmFsIGtleSBtYXRjaGluZyBhbHJlYWR5IGNvdmVycyBhbGlhc2VzIHN1Y2ggYXMgVXAgYW5kIEVzYy5cbmNvbnN0IEtFWV9NQVA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIEVzY2FwZTogXCJlc2NcIiwgRXNjOiBcImVzY2FwZVwiLCBcIiBcIjogXCJzcGFjZVwiLCBTcGFjZWJhcjogXCJzcGFjZVwiLFxuICBBcnJvd1VwOiBcInVwXCIsIEFycm93RG93bjogXCJkb3duXCIsIEFycm93TGVmdDogXCJsZWZ0XCIsIEFycm93UmlnaHQ6IFwicmlnaHRcIixcbiAgRGVsZXRlOiBcImRlbFwiLCBEZWw6IFwiZGVsZXRlXCIsIEluc2VydDogXCJpbnNcIixcbiAgXCIuXCI6IFwiZG90XCIsIFwiLFwiOiBcImNvbW1hXCIsIFwiL1wiOiBcInNsYXNoXCIsIFwiXFxcXFwiOiBcImJhY2tzbGFzaFwiLFxuICBcIitcIjogXCJwbHVzXCIsIFwiLVwiOiBcIm1pbnVzXCIsIFwiPVwiOiBcImVxdWFsXCIsXG59O1xuXG5jb25zdCBzeXN0ZW0gPSBbXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdIGFzIGNvbnN0O1xuXG4vLyBQYXJzZSBtb2RpZmllcnMgb25jZSBwZXIgdGVtcGxhdGUgYXR0cmlidXRlLiBPbmx5IHRoZSByZXR1cm5lZCBsaXN0ZW5lclxuLy8gaW5zdGFsbGVyIHJlY2VpdmVzIGEgY29uY3JldGUgbm9kZSwgaXRzIHNjb3BlIGFuZCByZW5kZXJpbmcgY29udGV4dC5cbmV4cG9ydCBmdW5jdGlvbiBldmVudEJpbmRpbmcoYXR0cjogQXR0cmlidXRlKSB7XG4gIGNvbnN0IFtuYW1lLCAuLi5mbGFnc10gPSBhdHRyLm5hbWUuc2xpY2UoNCkuc3BsaXQoXCIuXCIpO1xuICAvLyBDb25zdW1lIGtub3duIGZsYWdzLCBsZWF2aW5nIGp1c3QgdGhlIGFjY2VwdGVkIGtleSBuYW1lcy5cbiAgY29uc3Qga2V5cyA9IG5ldyBTZXQoZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKSk7XG4gIGNvbnN0IGNhcHR1cmUgPSBrZXlzLmRlbGV0ZShcImNhcHR1cmVcIik7XG4gIGNvbnN0IG9uY2UgPSBrZXlzLmRlbGV0ZShcIm9uY2VcIik7XG4gIGNvbnN0IHByZXZlbnQgPSBrZXlzLmRlbGV0ZShcInByZXZlbnRcIik7XG4gIGNvbnN0IHN0b3AgPSBrZXlzLmRlbGV0ZShcInN0b3BcIik7XG4gIGNvbnN0IHBhc3NpdmUgPSBrZXlzLmRlbGV0ZShcInBhc3NpdmVcIik7XG4gIGNvbnN0IHJlcXVpcmVkID0gc3lzdGVtLmZpbHRlcihtID0+IGtleXMuZGVsZXRlKG0pKS5tYXAobSA9PiBgJHttfUtleWAgYXMgY29uc3QpO1xuXG4gIHJldHVybiAoZWxlbWVudDogTm9kZSwgaW50ZXJwcmV0ZXI6IFRlbXBsYXRlSW50ZXJwcmV0ZXIsIHJlbmRlcmVyOiBUcmFuc3BpbGVyKSA9PiB7XG4gICAgY29uc3Qgb3duZXIgPSBpbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IG93bmVyLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBjb25zdCByZW1vdmUgPSAoKSA9PiBOb2RlLnByb3RvdHlwZS5yZW1vdmVFdmVudExpc3RlbmVyLmNhbGwoZWxlbWVudCwgbmFtZSwgbGlzdGVuZXIsIGNhcHR1cmUpO1xuXG4gICAgZnVuY3Rpb24gbGlzdGVuZXIoZXZlbnQ6IEV2ZW50ICYgUGFydGlhbDxLZXlib2FyZEV2ZW50Pikge1xuICAgICAgaWYgKGtleXMuc2l6ZSAmJiAha2V5cy5oYXMoZXZlbnQua2V5Py50b0xvd2VyQ2FzZSgpKSAmJiAha2V5cy5oYXMoS0VZX01BUFtldmVudC5rZXldKSkgcmV0dXJuO1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgcmVxdWlyZWQpIGlmICghZXZlbnRba2V5XSkgcmV0dXJuO1xuXG4gICAgICAvLyBOYXRpdmUgb25jZSB3b3VsZCBjb25zdW1lIHRoZSBsaXN0ZW5lciBvbiB0aGUgZmlyc3QgdW5tYXRjaGVkIGtleS5cbiAgICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgICAgaWYgKG9uY2UpIHJlbW92ZSgpO1xuICAgICAgaWYgKHByZXZlbnQpIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAoc3RvcCkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBsaXN0ZW5lclNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUob3duZXIpO1xuICAgICAgbGlzdGVuZXJTY29wZS52YWx1ZXMuJGV2ZW50ID0gZXZlbnQ7XG4gICAgICBjb25zdCByZXBvcnQgPSByZXBvcnRFdmVudC5iaW5kKG51bGwsIHJlbmRlcmVyLCBpbnN0YW5jZSwgYXR0cik7XG4gICAgICB0cnkge1xuICAgICAgICBpbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUsIHVuZGVmaW5lZCwgcmVzdWx0ID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBpbnN0YW5jZSwgcmVwb3J0KSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICByZXBvcnQoZXJyb3IpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCBsaXN0ZW5lciwge1xuICAgICAgY2FwdHVyZTogY2FwdHVyZSxcbiAgICAgIHBhc3NpdmU6IHBhc3NpdmUsXG4gICAgICBzaWduYWw6IGluc3RhbmNlPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwsXG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgcmVtb3ZlKTtcbiAgfTtcbn1cblxuLy8gQmluZCBvbmx5IHRoZSBkaWFnbm9zdGljIGNvbnRleHQuIEFuIGlubGluZWQgY2xvc3VyZSBjYW4ga2VlcCB0aGVcbi8vIGxpc3RlbmVyIChpbmNsdWRpbmcgYSByZW1vdmVkIHJvdyBhbmQgaXRzIERPTSBub2RlKSB1bnRpbCBzZXR0bGVtZW50LlxuZnVuY3Rpb24gcmVwb3J0RXZlbnQocmVuZGVyZXI6IFRyYW5zcGlsZXIsIGluc3RhbmNlOiBDb21wb25lbnQsIGF0dHI6IEF0dHJpYnV0ZSwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoYmluZGluZ0Vycm9yKGVycm9yLCBpbnN0YW5jZSwgYXR0ciwgcmVuZGVyZXIubW9kZSksIFwiZXZlbnRcIiwgaW5zdGFuY2UpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgZXZlbnRCaW5kaW5nIH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgRWxlbWVudCwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5jb25zdCBzdHJ1Y3R1cmFsID0gW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIl07XG5jb25zdCByZXNlcnZlZCA9IFtcIkBsZXRcIiwgXCJAa2V5XCIsIFwiQHJlZlwiLCBcIkBiaW5kXCIsIFwiQHNsb3RcIl07XG5cbmNsYXNzIEJpbmRpbmdzIHtcbiAgc3RydWN0dXJlczogQXR0cmlidXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IEF0dHJpYnV0ZVtdO1xuICBwcml2YXRlIG5hbWVzOiBzdHJpbmdbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHRhZzogc3RyaW5nLCBhdHRyaWJ1dGVzOiBBdHRyaWJ1dGVbXSkge1xuICAgIHRoaXMuc291cmNlID0gYXR0cmlidXRlcy5zbGljZSgpO1xuICAgIHRoaXMubmFtZXMgPSBhdHRyaWJ1dGVzLm1hcChhdHRyID0+IHtcbiAgICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgICBpZiAoIW5hbWUuc3RhcnRzV2l0aChcIkBcIikpIHRoaXMucGxhaW4ucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkBvbjpcIikpIHRoaXMuZXZlbnRzLnB1c2goZXZlbnRCaW5kaW5nKGF0dHIpKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkA6XCIpKSB0aGlzLmFyZ3MucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKHN0cnVjdHVyYWwuaW5jbHVkZXMobmFtZSkpIHRoaXMuc3RydWN0dXJlcy5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAocmVzZXJ2ZWQuaW5jbHVkZXMobmFtZSkgfHwgKHRhZyA9PT0gXCJzbG90XCIgJiYgbmFtZSA9PT0gXCJAbmFtZVwiKSkge1xuICAgICAgICB0aGlzLmRpcmVjdGl2ZXNbbmFtZV0gPz89IGF0dHI7XG4gICAgICB9IGVsc2UgdGhpcy5zaG9ydGhhbmQucHVzaChhdHRyKTtcbiAgICAgIHJldHVybiBuYW1lO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gVGVtcGxhdGVQYXJzZXIgZXhwb3NlcyBtdXRhYmxlIG5vZGVzLiBWYWx1ZXMgY2FuIGNoYW5nZSBpbiBwbGFjZSwgYnV0XG4gIC8vIGNoYW5naW5nIGEgZGlyZWN0aXZlIG5hbWUgb3IgcmVwbGFjaW5nIGFuIGF0dHJpYnV0ZSBuZWVkcyBhIG5ldyBwbGFuLlxuICBtYXRjaGVzKG5vZGU6IEVsZW1lbnQpIHtcbiAgICBpZiAobm9kZS5uYW1lICE9PSB0aGlzLnRhZyB8fCB0aGlzLnNvdXJjZS5sZW5ndGggIT09IG5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc291cmNlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zb3VyY2VbaV0gIT09IG5vZGUuYXR0cmlidXRlc1tpXSB8fCB0aGlzLm5hbWVzW2ldICE9PSB0aGlzLnNvdXJjZVtpXS5uYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcGxhaW46IEF0dHJpYnV0ZVtdID0gW107XG4gIHNob3J0aGFuZDogQXR0cmlidXRlW10gPSBbXTtcbiAgZXZlbnRzOiBSZXR1cm5UeXBlPHR5cGVvZiBldmVudEJpbmRpbmc+W10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5cbi8vIFRlbXBsYXRlIG5vZGVzIGFyZSBzaGFyZWQgYWNyb3NzIHJvd3MgYW5kIGluc3RhbmNlcy4gT25seSBjbGFzc2lmeSBzeW50YXhcbi8vIGhlcmUuIFNjb3BlcywgZXhwcmVzc2lvbiByZXN1bHRzIGFuZCBkaXNwb3NlcnMgYmVsb25nIHRvIGluZGl2aWR1YWwgbW91bnRzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzKG5vZGU6IEVsZW1lbnQsIHJlbmRlcmVyPzogVHJhbnNwaWxlcikge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKCFyZXN1bHQ/Lm1hdGNoZXMobm9kZSkpIHtcbiAgICByZXN1bHQgPSBuZXcgQmluZGluZ3Mobm9kZS5uYW1lLCBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pO1xuICAgIGNhY2hlLnNldChub2RlLCByZXN1bHQpO1xuICB9XG4gIGlmIChyZXN1bHQuc3RydWN0dXJlcy5sZW5ndGggPiAxICYmIHJlbmRlcmVyPy5tb2RlID09PSBcImRldmVsb3BtZW50XCIpIHtcbiAgICByZW5kZXJlci5lcnJvcihLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUywge30sIG5vZGUubmFtZSk7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhcHR1cmVTbG90cyhjaGlsZHJlbjogS05vZGVbXSkge1xuICBjb25zdCBzbG90czogUmVjb3JkPHN0cmluZywgS05vZGVbXT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBzbG90cy5kZWZhdWx0ID0gW107XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBjb25zdCBhdHRyID0gY2hpbGQudHlwZSA9PT0gXCJlbGVtZW50XCIgJiYgYmluZGluZ3MoY2hpbGQgYXMgRWxlbWVudCkuZGlyZWN0aXZlc1tcIkBzbG90XCJdO1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyID8gYXR0ci52YWx1ZSA6IFwiZGVmYXVsdFwiO1xuICAgIChzbG90c1tuYW1lXSA/Pz0gW10pLnB1c2goY2hpbGQpO1xuICB9XG4gIHJldHVybiBzbG90cztcbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgY2xhaW0sIGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yLCBlbGVtZW50RXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIG1vdW50cywgZGVzdHJveUNoaWxkcmVuLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBmaXJzdENoaWxkLCBkZXRhY2gsIHRyYWNrRWZmZWN0LCByZWZyZXNoQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIExvY2FsU2NvcGUsIGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wsIHZhbHVlQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCByZXRhaW5EZXBlbmRlbmNpZXMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgcGFyc2VDb21wb25lbnQsIG1vdW50TGF6eSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHJhY2tSb3dCaW5kaW5nLCB1c2VET01SZWZyZXNoLCB0eXBlIFJldXNlT3duZXIsIHR5cGUgUm93IH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB7IGFwcGVuZCwgQm91bmRhcnksIHR5cGUgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGJpbmRpbmdzLCBjYXB0dXJlU2xvdHMgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGluTW91bnQsIHN5bmNNb3VudCwgdXBkYXRpbmcsIGlzUGVuZGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yLCB0eXBlIEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuZnVuY3Rpb24gaW5zdGFuY2VTY29wZShlbnRpdHk6IG9iamVjdCwgcGFyZW50PzogU2NvcGUpIHtcbiAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUocGFyZW50LCBlbnRpdHkpO1xuICBzY29wZS5jYWxsZXIgPSBwYXJlbnQ7XG4gIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBlbnRpdHkpO1xuICByZXR1cm4gc2NvcGU7XG59XG5cbmZ1bmN0aW9uIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5OiBCb3VuZGFyeSwgdGFzazogKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJvdW5kYXJ5Lm93bmVyO1xuICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCB8fCBib3VuZGFyeS5vdXRlcj8uYmxvY2tlcikgcmV0dXJuO1xuICAgIHRhc2soKTtcbiAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBvcHRpb25zQ2hhbmdlZChib3VuZGFyeS5wYXJlbnQsIGluc3RhbmNlKTtcbiAgfSwgYm91bmRhcnkpO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSwgbW91bnQ/OiBvYmplY3QpIHtcbiAgcmV0dXJuIChwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5kaXNwb3NlZCA6IHBhcmVudCAmJiBiaW5kaW5nc0ZvcihwYXJlbnQpLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSB8fFxuICAgIChtb3VudCAhPT0gdW5kZWZpbmVkICYmIG1vdW50cy5nZXQocGFyZW50KSAhPT0gbW91bnQpO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50LCB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGFwcGVuZChwYXJlbnQsIGNoaWxkKTtcbiAgcmV0dXJuIGJpbmRpbmdzRm9yKGNoaWxkKS4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbDtcbn1cblxudHlwZSBJZkVsc2VOb2RlID0gW0tOb2RlLkVsZW1lbnQ8UmVuZGVyUGFyZW50PiwgS05vZGUuQXR0cmlidXRlLCBLTm9kZS5BdHRyaWJ1dGU/XTtcbnR5cGUgQnJhbmNoID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBtYXRjaDogSWZFbHNlTm9kZSB9O1xuXG5leHBvcnQgY2xhc3MgVHJhbnNwaWxlciBpbXBsZW1lbnRzIEtOb2RlLktOb2RlVmlzaXRvcjx2b2lkLCBSZW5kZXJQYXJlbnQ+IHtcbiAgcHJpdmF0ZSBicmFuY2g/OiBSZXVzZU93bmVyO1xuICBwcml2YXRlIGludGVycHJldGVyID0gbmV3IFRlbXBsYXRlSW50ZXJwcmV0ZXIoKTtcbiAgcHVibGljIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgcHVibGljIG1vZGU6IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiID0gXCJkZXZlbG9wbWVudFwiO1xuXG4gIHJlYWRvbmx5IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcblxuICBjb25zdHJ1Y3RvcihvcHRpb25zPzogeyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbiB9KSB7XG4gICAgdGhpcy5vbkVycm9yID0gb3B0aW9ucz8ub25FcnJvcjtcbiAgICB0aGlzLnJlZ2lzdHJ5ID0geyByb3V0ZXI6IHsgY29tcG9uZW50OiBSb3V0ZXIgfSwgLi4ub3B0aW9ucz8ucmVnaXN0cnkgfTtcbiAgfVxuXG4gIC8vIEFsbCBtb3VudCBwYXRocywgaW5jbHVkaW5nIGRldiBob3QgcmVwbGFjZW1lbnQsIGVudGVyIGhlcmUuIFRoZSBsZXhpY2FsXG4gIC8vIHBhcmVudCBjYW4gZGlmZmVyIGZyb20gdGhlIGFjdGl2ZSBzY29wZSB3aGVuIGEgbGF6eSBpbXBvcnQgcmVzb2x2ZXMuXG4gIHByaXZhdGUgcmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoXG4gICAgaW5zdGFuY2U6IENvbXBvbmVudCAmIHsgJHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfSxcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbGVtZW50OiBIVE1MRWxlbWVudCxcbiAgICBwYXJlbnQ/OiBTY29wZSxcbiAgICBzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+LFxuICAgIGJyYW5jaCA9IHRoaXMuYnJhbmNoXG4gICk6IHZvaWQge1xuICAgIGxldCByZW5kZXJpbmcgPSBmYWxzZSwgcGVuZGluZyA9IGZhbHNlO1xuICAgIC8vIEEgcGFnZSBtYXkgbW91bnQgZHVyaW5nIGEga2V5ZWQgcm93J3MgcmVuZGVyLiBPbmx5IGxleGljYWwgY2hpbGRyZW5cbiAgICAvLyBpbmhlcml0IHRoYXQgcm93J3MgYmxvY2tlcnMgYW5kIGl0cyBzeW5jaHJvbm91cyBtb3VudC5cbiAgICBjb25zdCBjcmVhdGVkSW4gPSBwYXJlbnQgJiYgc3luY01vdW50O1xuICAgIGNvbnN0IHJlbmRlciA9IChpbml0aWFsOiBib29sZWFuKSA9PiB1bnRyYWNrZWQoKCkgPT4gdGhpcy5yZW5kZXJJbih0aGlzLmludGVycHJldGVyLnNjb3BlLCBwYXJlbnQgJiYgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChsZXQgcGFzcyA9IDA7ICFzaWduYWw/LmFib3J0ZWQ7IHBhc3MrKykge1xuICAgICAgICAgIGlmIChwYXNzID09PSAxMDApIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAgICAgaWYgKCghaW5pdGlhbCB8fCBwYXNzKSAmJiAhY2xlYXIodGhpcywgZWxlbWVudCwgc2lnbmFsKSkgcmV0dXJuO1xuICAgICAgICAgIC8vIFJlcXVlc3RzIGZyb20gb25EZXN0cm95IGFyZSBzYXRpc2ZpZWQgYnkgdGhlIHJlbmRlciBhYm91dCB0byBydW4uXG4gICAgICAgICAgcGVuZGluZyA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzbG90cykgaW5zdGFuY2UuJHNsb3RzID0gc2xvdHM7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluc3RhbmNlU2NvcGUoaW5zdGFuY2UsIHBhcmVudCk7XG4gICAgICAgICAgLy8gQSBzaWJsaW5nIGNhbiByZXF1ZXN0IHJlbmRlcigpIGR1cmluZyBzZXR1cC4gU2hhcmUgaXRzIG1vdW50XG4gICAgICAgICAgLy8gb25seSB3aGlsZSB0aGF0IG9yaWdpbmFsIHJlbmRlciBpcyBzdGlsbCBpbiBwcm9ncmVzcy5cbiAgICAgICAgICBjb25zdCBtb3VudCA9IGNyZWF0ZWRJbiAmJiBjcmVhdGVkSW4gPT09IHN5bmNNb3VudCA/IGNyZWF0ZWRJbiA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGVsZW1lbnQpLCBtb3VudCk7XG4gICAgICAgICAgLy8gQSBsYXp5IG9yIG1hbnVhbCByZW5kZXIgY2FuIGNoYW5nZSB0aGUgdGV4dCBvZiBhbiBvcHRpb24uXG4gICAgICAgICAgaWYgKCFtb3VudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCk7XG4gICAgICAgICAgaWYgKGluaXRpYWwgJiYgIXBhc3MgJiYgIXNpZ25hbD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vbk1vdW50Py4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIGlmICghcGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkICYmIHVwZGF0aW5nICE9PSBpbnN0YW5jZSkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vblJlbmRlcj8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgY2xlYXIodGhpcywgZWxlbWVudCwgdW5kZWZpbmVkLCBpbml0aWFsKTtcbiAgICAgICAgfVxuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHJlbmRlcmluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pKTtcbiAgICBpbnN0YW5jZS4kcmVuZGVyID0gKCkgPT4gcmVuZGVyKGZhbHNlKTtcbiAgICByZW5kZXIodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZU5vZGVzKHRhZzogc3RyaW5nKTogS05vZGUuS05vZGVbXSB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W3RhZ107XG4gICAgcmV0dXJuIGVudHJ5Lm5vZGVzID8/PSBwYXJzZUNvbXBvbmVudChlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MpO1xuICB9XG5cbiAgLy8gQSBuZWFyZXIgYWNjZXNzb3Igb3IgZmllbGQgbWFza3MgYW4gaW5oZXJpdGVkIG1ldGhvZCB3aXRob3V0IHJlYWRpbmcgaXQuXG4gIHByaXZhdGUgYmluZE1ldGhvZHMoZW50aXR5OiBhbnkpOiB2b2lkIHtcbiAgICBjb25zdCBzZWVuID0gbmV3IFNldChbXCJjb25zdHJ1Y3RvclwiXSk7XG4gICAgZm9yIChsZXQgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZW50aXR5KTsgcHJvdG8gJiYgcHJvdG8gIT09IE9iamVjdC5wcm90b3R5cGU7IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKSkge1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMocHJvdG8pKSB7XG4gICAgICAgIGlmIChzZWVuLmhhcyhrZXkpIHx8IGRlc2NyaXB0b3IoZW50aXR5LCBrZXkpKSBjb250aW51ZTtcbiAgICAgICAgc2Vlbi5hZGQoa2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAhZGVzY3JpcHRvcihwcm90bywga2V5KT8uZ2V0ICYmIGVudGl0eVtrZXldO1xuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSBcImZ1bmN0aW9uXCIpIGVudGl0eVtrZXldID0gdmFsdWUuYmluZChlbnRpdHkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIENhcHR1cmUgc2NvcGUgYW5kIGJyYW5jaCBmb3IgcXVldWVkIGVmZmVjdHMgYW5kIGRpcmVjdCBrZXllZCByZWZyZXNoZXMuXG4gIC8vIFBhc3NpbmcgYSB0ZW1wbGF0ZSBub2RlIGluc3RhbGxzIGFuIGVmZmVjdCB3aXRoIHNvdXJjZSBkaWFnbm9zdGljcy5cbiAgcHJpdmF0ZSBiaW5kaW5nKG5vZGU6IEtOb2RlLktOb2RlIHwgdW5kZWZpbmVkLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICBpZiAoIW5vZGUpIHJldHVybiByZWZyZXNoO1xuICAgIGNvbnN0IHN0b3AgPSBvYnNlcnZlKHJlZnJlc2gpO1xuICAgIHRyYWNrUm93QmluZGluZyhicmFuY2gsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgcHVibGljIHRyYW5zcGlsZShcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbnRpdHk6IGFueSxcbiAgICBjb250YWluZXI6IEVsZW1lbnRcbiAgKTogTm9kZSB7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGlmICghbW91bnQgfHwgIWNsZWFyKHRoaXMsIGNvbnRhaW5lcikpIHJldHVybiBjb250YWluZXI7XG4gICAgaWYgKGVudGl0eSAmJiB0eXBlb2YgZW50aXR5ID09PSBcIm9iamVjdFwiKSB0aGlzLmJpbmRNZXRob2RzKGVudGl0eSk7XG4gICAgY29uc3Qgc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGVudGl0eSk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIHVuZGVmaW5lZCwgKCkgPT4gaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBjb250YWluZXIsIG1vdW50KSwgbW91bnQpKTtcbiAgICAgIG9wdGlvbnNDaGFuZ2VkKGNvbnRhaW5lcik7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgY2xlYXIodGhpcywgY29udGFpbmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIC8vIEtlZXAgdGhlIHB1YmxpYyBET00gdmlzaXRvciBzaWduYXR1cmVzLiBJbnRlcm5hbCB2aXNpdHMgY2FuIGFsc29cbiAgLy8gdGFyZ2V0IHRoZSBjb21tZW50IHJhbmdlIG9mIGEgc3RydWN0dXJhbCBkaXJlY3RpdmUuXG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCBwYXJlbnQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgZHluYW1pYyA9IG5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKTtcbiAgICBpZiAoZGlzcG9zZWQocGFyZW50KSkgcmV0dXJuO1xuICAgIGNvbnN0IHRleHQ6IFRleHQgJiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkeW5hbWljID8gXCJcIiA6IG5vZGUudmFsdWUpO1xuICAgIGFwcGVuZChwYXJlbnQsIHRleHQpO1xuICAgIGlmICghZHluYW1pYyB8fCB0ZXh0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgY29uc3Qgc3RvcCA9IHRoaXMuYmluZGluZyhub2RlLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXdWYWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUpO1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgIC8vIFN0cnVjdHVyYWwgcmVmcmVzaCBtdXN0IHJlLXJlYWQgbXV0YWJsZSByb3dzLCBidXQgdW5jaGFuZ2VkIHRleHRcbiAgICAgIC8vIG5lZWRzIG5vIG5ldyBjb21taXQuIEFsd2F5cyBzdXBlcnNlZGUgYW4gZWFybGllciBwZW5kaW5nIHdyaXRlLlxuICAgICAgaWYgKHVwZGF0aW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiB0ZXh0LmRhdGEgPT09IG5ld1ZhbHVlICYmICFpc1BlbmRpbmcoaW5zdGFuY2UsIHRleHQpKSByZXR1cm47XG4gICAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgICBpZiAodGV4dC4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiAhYm91bmRhcnk/LmJsb2NrZXIgJiYgdGV4dC5kYXRhICE9PSBuZXdWYWx1ZSkge1xuICAgICAgICAgIHRleHQuZGF0YSA9IG5ld1ZhbHVlO1xuICAgICAgICAgIG9wdGlvbnNDaGFuZ2VkKHRleHQucGFyZW50Tm9kZSwgaW5zdGFuY2UpO1xuICAgICAgICB9XG4gICAgICB9LCB0ZXh0KTtcbiAgICB9KTtcbiAgICAvLyBUZXh0IGNhbm5vdCBoYXZlIG5hbWVkIGZvcm0gY29udHJvbHMgYW5kIG93bnMgb25seSB0aGlzIGJpbmRpbmcuXG4gICAgLy8gRXZhbHVhdGlvbiBpdHNlbGYgY2FuIHVubW91bnQgdGhlIHRleHQgYmVmb3JlIHRoZSBkaXNwb3NlciBpcyByZWFkeS5cbiAgICBpZiAodGV4dC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgc3RvcCgpO1xuICAgIGVsc2UgdGV4dC4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEF0dHJpYnV0ZUtOb2RlKG5vZGU6IEtOb2RlLkF0dHJpYnV0ZSwgcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIGlmICghcGFyZW50KSByZXR1cm47XG4gICAgY29uc3QgZWxlbWVudCA9IHBhcmVudCBhcyBFbGVtZW50O1xuICAgIGlmICghbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpKSB7XG4gICAgICBlbGVtZW50LnNldEF0dHJpYnV0ZShub2RlLm5hbWUsIG5vZGUudmFsdWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBBdHRyaWJ1dGVzIGNhbiBiZSByZXBsYWNlZCBpbmRlcGVuZGVudGx5IG9mIHRoZWlyIGVsZW1lbnQuXG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5iaW5kaW5nKG5vZGUsICgpID0+IHtcbiAgICAgIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5vZGUubmFtZSwgdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZSkpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2YWx1ZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENvbW1lbnRLTm9kZShfbm9kZTogS05vZGUuQ29tbWVudCwgX3BhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICAvLyB0ZW1wbGF0ZSBjb21tZW50cyBhcmUgc3RyaXBwZWQgZnJvbSBET00gb3V0cHV0XG4gIH1cblxuICAvLyBTbG90IGNvbnRlbnRzIGhhdmUgdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUgYnV0IGJlbG9uZyB0byB0aGUgYnJhbmNoXG4gIC8vIHRoYXQgcmVuZGVyZWQgdGhlbS4gQ2FycnkgYm90aCB0aHJvdWdoIG5lc3RlZCBzdHJ1Y3R1cmFsIHVwZGF0ZXMuXG4gIHByaXZhdGUgcmVuZGVySW48VD4oc2NvcGU6IFNjb3BlLCBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHJlbmRlcjogKCkgPT4gVCk6IFQge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBlbmNsb3NpbmcgPSB0aGlzLmJyYW5jaDtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiByZW5kZXIoKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb0lmKGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10sIHBhcmVudDogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImlmXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGxldCBhY3RpdmU6IEJyYW5jaCB8IHVuZGVmaW5lZDtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuYmluZGluZyhleHByZXNzaW9uc1swXVsxXSwgKCkgPT4ge1xuICAgICAgY29uc3QgcGFyZW50ID0gbmV3IFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgbGV0IHNjb3BlID0gcGFyZW50O1xuICAgICAgbGV0IG1hdGNoOiBJZkVsc2VOb2RlIHwgdW5kZWZpbmVkO1xuICAgICAgbGV0IHNvdXJjZTogS05vZGUuQXR0cmlidXRlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgLy8gQWx0ZXJuYXRlIGRlY2xhcmF0aW9ucyBhcmUgbG9jYWwgdG8gdGhlaXIgb3duIGNvbmRpdGlvbiBhbmQgYm9keS5cbiAgICAgICAgbWF0Y2ggPSBleHByZXNzaW9ucy5maW5kKChbLCBhdHRyLCBsb2NhbF0pID0+IHtcbiAgICAgICAgICBzY29wZSA9IGxvY2FsID8gbmV3IExvY2FsU2NvcGUocGFyZW50KSA6IHBhcmVudDtcbiAgICAgICAgICBpZiAobG9jYWwpIHtcbiAgICAgICAgICAgIHNvdXJjZSA9IGxvY2FsO1xuICAgICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGxvY2FsLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHNvdXJjZSA9IGF0dHI7XG4gICAgICAgICAgcmV0dXJuIGF0dHIubmFtZSA9PT0gXCJAZWxzZVwiIHx8IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgLy8gQSBmYWlsZWQgYnJhbmNoIG11c3Qgbm90IGxlYXZlIGNvbnRyb2xzIGJvdW5kIHRvIGEgcHJldmlvdXMgaXRlbS5cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgICB0aHJvdyBiaW5kaW5nRXJyb3IoZXJyb3IsIGJvdW5kYXJ5Lm93bmVyLCBzb3VyY2UsIHRoaXMubW9kZSk7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICBjb25zdCBmaXJzdCA9IGJvdW5kYXJ5LnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgICAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5tYXRjaCA9PT0gbWF0Y2ggJiYgIWFjdGl2ZS5mYWlsZWQpIHtcbiAgICAgICAgICAvLyBSZWZyZXNoIGNvbmRpdGlvbiBhc3NpZ25tZW50cyB3aXRob3V0IGxvc2luZyB0aGUgbW91bnRlZCByZWZlcmVuY2UuXG4gICAgICAgICAgc2NvcGUuc2V0KFwiJHJlZlwiLCBhY3RpdmUuc2NvcGUudmFsdWVzLiRyZWYpO1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5wYXJlbnQgPSBzY29wZS5wYXJlbnQ7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLmluaXQoc2NvcGUudmFsdWVzKTtcbiAgICAgICAgICByZWZyZXNoQ2hpbGRyZW4oZmlyc3QsIGJvdW5kYXJ5LmVuZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgaWYgKCFtYXRjaCB8fCBib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBicmFuY2ggPSB7IG1hdGNoOiBtYXRjaCwgc2NvcGU6IHNjb3BlLCBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsICgpID0+IG1hdGNoWzBdLmFjY2VwdCh0aGlzLCBib3VuZGFyeSkpO1xuICAgICAgICAgIGlmIChzY29wZS5rZXllZCkgYWN0aXZlID0gYnJhbmNoO1xuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIC8vIEEgZnJhZ21lbnQgbWF5IGFscmVhZHkgaGF2ZSBtb3VudGVkIHNpYmxpbmdzIGJlZm9yZSBhIGNoaWxkIGZhaWxlZC5cbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGRvRWFjaChlYWNoOiBLTm9kZS5BdHRyaWJ1dGUsIG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudDogUmVuZGVyUGFyZW50LCBrZXlBdHRyPzogS05vZGUuQXR0cmlidXRlKSB7XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgY29uc3QgbW91bnRlZCA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBSb3c+KCk7XG5cbiAgICBjb25zdCBicmFuY2ggPSB7IGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnksIG93bmVyID0gYnJhbmNoKSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgb3duZXIsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQpKTtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuYmluZGluZyhlYWNoLCAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBbbmFtZSwgaW5kZXhLZXksIGl0ZXJhYmxlXSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShlYWNoLnZhbHVlLCBvcmlnaW5hbFNjb3BlLCBcImVhY2hcIik7XG4gICAgICAgIC8vIEJvdGggaXRlcmF0b3JzIGFuZCBrZXlzIG1heSByZWFkIHNpZ25hbHMuIFJlc29sdmUgdGhlbSB1bmRlclxuICAgICAgICAvLyB0aGUgbG9vcCBlZmZlY3QgYmVmb3JlIHNjaGVkdWxpbmcgYW55IERPTSBjaGFuZ2VzLlxuICAgICAgICBjb25zdCBwZW5kaW5nID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFNjb3BlPigpO1xuICAgICAgICBjb25zdCBpdGVtczogdW5rbm93bltdID0gW107XG4gICAgICAgIGxldCBpbmRleCA9IDA7XG4gICAgICAgIGNvbnN0IHJvd1Njb3BlID0gKGl0ZW06IHVua25vd24pID0+IHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IG5ldyBMb2NhbFNjb3BlKG9yaWdpbmFsU2NvcGUsIHVuZGVmaW5lZCwgISFrZXlBdHRyKTtcbiAgICAgICAgICBzY29wZS5zZXQobmFtZSwgaXRlbSk7XG4gICAgICAgICAgaWYgKGluZGV4S2V5KSBzY29wZS5zZXQoaW5kZXhLZXksIGluZGV4KyspO1xuICAgICAgICAgIHJldHVybiBzY29wZTtcbiAgICAgICAgfTtcbiAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgaWYgKGtleUF0dHIpIHtcbiAgICAgICAgICAgIGNvbnN0IHNjb3BlID0gcm93U2NvcGUoaXRlbSk7XG4gICAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoa2V5QXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIHBlbmRpbmcuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBEdXBsaWNhdGUga2V5IGRldGVjdGVkIGluIEBlYWNoOiBcIiR7a2V5fVwiLiBVc2UgdW5pcXVlIGtleXMuYCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwZW5kaW5nLnNldChrZXksIHNjb3BlKTtcbiAgICAgICAgICB9IGVsc2UgaXRlbXMucHVzaChpdGVtKTtcbiAgICAgICAgfVxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGlmIChwZW5kaW5nKSByZXR1cm4gcmVjb25jaWxlKGJvdW5kYXJ5LCBtb3VudGVkLCBwZW5kaW5nLCBub2RlLm5hbWUgPT09IFwidm9pZFwiIHx8IG5vZGUubmFtZSA9PT0gXCJzbG90XCIsIHJlbmRlcik7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMpIHtcbiAgICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgYnJlYWs7XG4gICAgICAgICAgICByZW5kZXIocm93U2NvcGUoaXRlbSksIGJvdW5kYXJ5KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBtb3VudGVkPy5jbGVhcigpO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH1cbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNpYmxpbmdzKG5vZGVzOiBLTm9kZS5LTm9kZTxSZW5kZXJQYXJlbnQ+W10sIHBhcmVudD86IFJlbmRlclBhcmVudCwgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCkpOiB2b2lkIHtcbiAgICBsZXQgY3VycmVudCA9IDA7XG4gICAgY29uc3QgaW5pdGlhbFNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcblxuICAgIGNvbnN0IG93bmVyID0gaW5pdGlhbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgIHdoaWxlIChjdXJyZW50IDwgbm9kZXMubGVuZ3RoICYmICFvd25lcj8uYWJvcnRlZCkge1xuICAgICAgaWYgKGRpc3Bvc2VkKHBhcmVudCwgbW91bnQpKSBicmVhaztcbiAgICAgIGNvbnN0IG5vZGUgPSBub2Rlc1tjdXJyZW50KytdO1xuICAgICAgaWYgKG5vZGUudHlwZSA9PT0gXCJlbGVtZW50XCIpIHtcbiAgICAgICAgY29uc3QgZWwgPSBub2RlIGFzIEtOb2RlLkVsZW1lbnQ7XG5cbiAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhlbCwgdGhpcyk7XG4gICAgICAgIGNvbnN0IGF0dHIgPSBhdHRycy5zdHJ1Y3R1cmVzWzBdO1xuICAgICAgICBpZiAoYXR0ciB8fCBhdHRycy5kaXJlY3RpdmVzW1wiQGxldFwiXSkgdXNlRE9NUmVmcmVzaCh0aGlzLmJyYW5jaCk7XG4gICAgICAgIGlmIChhdHRyPy5uYW1lLnN0YXJ0c1dpdGgoXCJAZWxzZVwiKSkge1xuICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwsIHsgbmFtZTogYXR0ci5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQGxldCBhcHBsaWVzIHRvIHRoaXMgZWxlbWVudCBhbmQgbGF0ZXIgc2libGluZ3MuXG4gICAgICAgIGNvbnN0ICRsZXQgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGxldFwiXTtcbiAgICAgICAgaWYgKCRsZXQpIHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBuZXcgTG9jYWxTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgICAgICBpZiAoaW5pdGlhbFNjb3BlLmtleWVkKSB7XG4gICAgICAgICAgICAvLyBBIGRlY2xhcmF0aW9uIGNhbiBwcmVjZWRlIGEgZnJhZ21lbnQgb3IgYW4gZW1wdHkgY29uZGl0aW9uYWwuXG4gICAgICAgICAgICAvLyBLZWVwIGl0cyByZWZyZXNoIGluIGRvY3VtZW50IG9yZGVyIGJlZm9yZSBhbnkgZGVwZW5kZW50IGJpbmRpbmcuXG4gICAgICAgICAgICBjb25zdCBtYXJrZXI6IEJvdW5kTm9kZSA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoXCJsZXRcIik7XG4gICAgICAgICAgICBtYXJrZXIuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChhdHRyPy5uYW1lID09PSBcIkBlYWNoXCIpIHtcbiAgICAgICAgICB0aGlzLmRvRWFjaChhdHRyLCBlbCwgcGFyZW50LCBhdHRycy5kaXJlY3RpdmVzW1wiQGtleVwiXSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgYXR0cl1dO1xuICAgICAgICAgIHdoaWxlIChub2Rlc1tjdXJyZW50XT8udHlwZSA9PT0gXCJlbGVtZW50XCIpIHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSBub2Rlc1tjdXJyZW50XSBhcyBLTm9kZS5FbGVtZW50O1xuICAgICAgICAgICAgY29uc3QgcGxhbiA9IGJpbmRpbmdzKG5leHQsIHRoaXMpO1xuICAgICAgICAgICAgY29uc3QgYnJhbmNoID0gcGxhbi5zdHJ1Y3R1cmVzWzBdO1xuICAgICAgICAgICAgaWYgKCFicmFuY2g/Lm5hbWUuc3RhcnRzV2l0aChcIkBlbHNlXCIpKSBicmVhaztcbiAgICAgICAgICAgIGV4cHJlc3Npb25zLnB1c2goW25leHQsIGJyYW5jaCwgcGxhbi5kaXJlY3RpdmVzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgY3VycmVudCsrO1xuICAgICAgICAgICAgaWYgKGJyYW5jaC5uYW1lID09PSBcIkBlbHNlXCIpIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYWNjZXB0KHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluaXRpYWxTY29wZTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5zdGFuY2UoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBob3N0OiBOb2RlLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikge1xuICAgIC8vIEZpZWxkIGluaXRpYWxpemVycyBjYW4gc3Vic2NyaWJlIGJlZm9yZSB0aGUgY29uc3RydWN0b3IgcmV0dXJucy5cbiAgICBjb25zdCBvd25lciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB1bnRyYWNrZWQoKCkgPT4gbmV3IENsYXNzKHtcbiAgICAgICAgYXJnczogYXJncywgcmVmOiBob3N0LCB0cmFuc3BpbGVyOiB0aGlzLCAkYWJvcnRDb250cm9sbGVyOiBvd25lcixcbiAgICAgIH0pKTtcbiAgICAgIHRoaXMuYmluZE1ldGhvZHMoaW5zdGFuY2UpO1xuICAgICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihob3N0KTtcbiAgICAgIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSA9IGluc3RhbmNlO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGFib3J0T3duZXIob3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBlbGVtZW50OiBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIgfHwgYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdIHx8IG5vZGUubmFtZS5pbmNsdWRlcyhcIi1cIikpIHVzZURPTVJlZnJlc2godGhpcy5icmFuY2gpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgLy8gUHJvamVjdCBpbiB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZS4gVGhlIHNhbWUgZmluYWxseSBibG9ja1xuICAgICAgICAvLyByZXN0b3JlcyBvdXIgc2NvcGUgZm9yIHNsb3RzLCBlbGVtZW50cyBhbmQgY29tcG9uZW50cy5cbiAgICAgICAgY29uc3QgbmFtZSA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbmFtZVwiXT8udmFsdWUgPz8gXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3QgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJHNsb3RzXCIpPy5bbmFtZV07XG4gICAgICAgIGlmIChzbG90KSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZS5jYWxsZXIgPz8gcmVzdG9yZVNjb3BlO1xuICAgICAgICAgIHRoaXMuY3JlYXRlU2libGluZ3Moc2xvdCwgcGFyZW50KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZvaWRcIikge1xuICAgICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBwYXJlbnQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IHNlbGVjdGlvbi5oYXMocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50KSkge1xuICAgICAgICBzZWxlY3Rpb24uYWRkKGVsZW1lbnQpO1xuICAgICAgfVxuICAgICAgcmVzdG9yZVNjb3BlLnNldChcIiRyZWZcIiwgZWxlbWVudCk7XG5cbiAgICAgIC8vIENvbXBhcmUgYWdhaW5zdCBhbiBlbXB0eSByZWdpc3RyeSB3aXRob3V0IHJlYWRpbmcgYSBsYXp5IGNvbXBvbmVudCBnZXR0ZXIuXG4gICAgICBjb25zdCBjYW5kaWRhdGUgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICBpZiAoY2FuZGlkYXRlICYmIGNhbmRpZGF0ZSAhPT0gKHt9IGFzIENvbXBvbmVudFJlZ2lzdHJ5KVtub2RlLm5hbWVdKSB7XG4gICAgICAgIHVzZURPTVJlZnJlc2godGhpcy5icmFuY2gpO1xuICAgICAgICBjb25zdCBhcmdzQXR0ciA9IGF0dHJzLmFyZ3M7XG4gICAgICAgIGNvbnN0IGFyZ3MgPSB1bnRyYWNrZWQoKCkgPT4gdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgIGNvbnN0IHNsb3RzID0gY2FwdHVyZVNsb3RzKG5vZGUuY2hpbGRyZW4pO1xuXG4gICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgICAgaWYgKGFyZ3NBdHRyLmxlbmd0aCAmJiByZXN0b3JlU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICBrZXllZEFyZ3Muc2V0KGFyZ3MsIGZhbHNlKTtcbiAgICAgICAgICBiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuYmluZGluZyh1bmRlZmluZWQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7IE9iamVjdC5hc3NpZ24oYXJncywgdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7IH1cbiAgICAgICAgICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgICAgICAgICAvLyBLZWVwIHRoZSBob3N0IGluIHRoZSBsaXN0IHVudGlsIHJldHJ5LCBidXQgcmV0aXJlIGNvbnRyb2xzXG4gICAgICAgICAgICAgIC8vIGFuZCBoYW5kbGVycyBiZWZvcmUgdGhleSBjYW4gd3JpdGUgdG8gdGhlIHByZXZpb3VzIHJlY29yZC5cbiAgICAgICAgICAgICAgaWYgKHRoaXMuYnJhbmNoKSB0aGlzLmJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgICAgICAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICAgICAgICAgICAgcmVwbGFjZUNoaWxkcmVuKGVsZW1lbnQpO1xuICAgICAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdO1xuICAgICAgICBpZiAoZW50cnk/LmxhenkpIHtcbiAgICAgICAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICAgICAgICBtb3VudExhenkodGhpcywgZWxlbWVudCwgZW50cnksIHJlc3RvcmVTY29wZSwgYnJhbmNoLCAoY2xzLCBmYWxsYmFjaywgYXR0YWNoZWQpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IG5vZGVzID0gZmFsbGJhY2sgPyBwYXJzZUNvbXBvbmVudChjbHMpIDogZW50cnkubm9kZXM7XG4gICAgICAgICAgICBjb25zdCBvd25lciA9IGZhbGxiYWNrICYmIGJyYW5jaCA/IHsgYm91bmRhcnk6IGJyYW5jaC5ib3VuZGFyeSB9IDogYnJhbmNoO1xuICAgICAgICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGNscywgZWxlbWVudCwgZmFsbGJhY2sgPyB7fSA6IGFyZ3MpO1xuICAgICAgICAgICAgaWYgKGF0dGFjaGVkKCkpIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzLCBvd25lcik7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZW50cnk/LmNvbXBvbmVudCkge1xuICAgICAgICAgIGNvbnN0IGNvbXBvbmVudCA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzLCBlbGVtZW50LCBhcmdzKTtcbiAgICAgICAgICBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlclwiICYmIGNvbXBvbmVudCBpbnN0YW5jZW9mIFJvdXRlcikge1xuICAgICAgICAgICAgY29uc3Qgcm91dGVTY29wZSA9IG5ldyBTY29wZShyZXN0b3JlU2NvcGUsIGNvbXBvbmVudCk7XG4gICAgICAgICAgICBjb21wb25lbnQuc2V0Um91dGVzKHRoaXMuZXh0cmFjdFJvdXRlcyhub2RlLmNoaWxkcmVuLCB1bmRlZmluZWQsIHJvdXRlU2NvcGUpKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGNvbXBvbmVudCwgdGhpcy5yZXNvbHZlTm9kZXMobm9kZS5uYW1lKSwgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgbGlzdGVuIG9mIGF0dHJzLmV2ZW50cykgbGlzdGVuKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIsIHRoaXMpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnBsYWluKSBhdHRyLmFjY2VwdCh0aGlzLCBlbGVtZW50KTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5zaG9ydGhhbmQpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICAgICAgY29uc3Qgd3JpdGUgPSBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudCwgYXR0ci5uYW1lLnNsaWNlKDEpLCBpbnN0YW5jZSk7XG4gICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhhdHRyLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSk7XG4gICAgICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgICAgIGlmICghZGlzcG9zZWQoZWxlbWVudCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyKSB3cml0ZSh2YWx1ZSk7XG4gICAgICAgICAgfSwgd3JpdGUpO1xuICAgICAgICB9KSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHJlZkF0dHIgPSBhdHRycy5kaXJlY3RpdmVzW1wiQHJlZlwiXTtcbiAgICAgIGlmIChyZWZBdHRyKSB7XG4gICAgICAgIGNvbnN0IHByb3BOYW1lID0gcmVmQXR0ci52YWx1ZS50cmltKCk7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgaWYgKGluc3RhbmNlKSB7XG4gICAgICAgICAgaW5zdGFuY2VbcHJvcE5hbWVdID0gZWxlbWVudDtcbiAgICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICBpZiAoaW5zdGFuY2VbcHJvcE5hbWVdID09PSBlbGVtZW50KSBpbnN0YW5jZVtwcm9wTmFtZV0gPSB1bmRlZmluZWQ7XG4gICAgICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgICAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJlc3RvcmVTY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nKSB7XG4gICAgICAgIGJpbmRDb250cm9sKGVsZW1lbnQsICgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShiaW5kaW5nLnZhbHVlLCB1bmRlZmluZWQsIFwicmVmZXJlbmNlXCIpLCBmbiA9PiB0aGlzLmJpbmRpbmcoYmluZGluZywgZm4pKTtcbiAgICAgIH0gZWxzZSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xuICAgIGZvciAoY29uc3QgYXJnIG9mIGFyZ3MpIHtcbiAgICAgIGNvbnN0IGtleSA9IGFyZy5uYW1lLnNwbGl0KFwiOlwiKVsxXTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiAvXm9uL2kudGVzdChrZXkpICYmXG4gICAgICAgICAgL15cXHMqW1xcdyQuXStcXHMqXFwoLipcXClcXHMqJC8udGVzdChhcmcudmFsdWUpICYmICFhcmcudmFsdWUuaW5jbHVkZXMoXCI9PlwiKSkge1xuICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIEA6JHtrZXl9PVwiJHthcmcudmFsdWV9XCIgcnVucyBkdXJpbmcgcmVuZGVyLiBQYXNzIGEgaGFuZGxlci5gKTtcbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSwgdW5kZWZpbmVkLCBcInJlZmVyZW5jZVwiKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIC8vIFRoZSBkZXZlbG9wbWVudCBob3QtcmVwbGFjZW1lbnQgZW5naW5lIGRpc3Bvc2VzIGEgaG9zdCBpbmRlcGVuZGVudGx5LlxuICBwcml2YXRlIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBOb2RlKSB7IGRlc3Ryb3lJbnN0YW5jZShub2RlKTsgfVxuXG4gIHB1YmxpYyBkZXN0cm95KGNvbnRhaW5lcjogRWxlbWVudCk6IHZvaWQge1xuICAgIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXIpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Um9vdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KSB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnJlc29sdmVOb2Rlcyh0YWcpO1xuICAgIGNvbnN0IENsYXNzID0gdGhpcy5yZWdpc3RyeVt0YWddLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcztcbiAgICByZXR1cm4gdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCB0YWcsIENsYXNzLCBhcmdzLCBub2Rlcyk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRDb21wb25lbnQoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlQ29tcG9uZW50KENsYXNzKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGlmICghbW91bnQpIHJldHVybjtcbiAgICBjb25zdCBzdGFsZSA9ICgpID0+IG1vdW50cy5nZXQoY29udGFpbmVyKSAhPT0gbW91bnQgfHwgKGN1cnJlbnQgJiYgIWN1cnJlbnQoKSk7XG4gICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKENsYXNzLCBob3N0LCBhcmdzKTtcbiAgICAvLyBBIGNvbnN0cnVjdG9yIG9yIG9uRGVzdHJveSBob29rIGNhbiBzeW5jaHJvbm91c2x5IG5hdmlnYXRlIGFnYWluLlxuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcHJldmlvdXMgPSBmaXJzdENoaWxkKGNvbnRhaW5lcik7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cykgZGV0YWNoKHByZXZpb3VzLCBjb250YWluZXIpO1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXIsIGhvc3QpO1xuICAgIGlmIChzdGFsZSgpKSB7IHJlbW92ZU5vZGUoaG9zdCk7IHJldHVybjsgfVxuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlbW92ZU5vZGUoaG9zdCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZnVuY3Rpb24gaW1wb3J0ZWQobTogUmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+KSB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKG0pWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF6eShcbiAgaW1wb3J0ZXI6ICgpID0+IFByb21pc2U8UmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+PlxuKTogeyBjb21wb25lbnQ6ICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+OyBsYXp5OiB0cnVlIH0ge1xuICByZXR1cm4ge1xuICAgIGxhenk6IHRydWUsXG4gICAgY29tcG9uZW50OiAoKSA9PiBpbXBvcnRlcigpLnRoZW4oaW1wb3J0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZShzb3VyY2U6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICB0cnkge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KG5vZGVzKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShbZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpXSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zcGlsZShcbiAgc291cmNlOiBzdHJpbmcsXG4gIGVudGl0eT86IHsgW2tleTogc3RyaW5nXTogYW55IH0sXG4gIGNvbnRhaW5lcj86IEhUTUxFbGVtZW50LFxuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5XG4pOiBOb2RlIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiByZWdpc3RyeSB9KTtcbiAgY29uc3QgcmVzdWx0ID0gdHJhbnNwaWxlci50cmFuc3BpbGUobm9kZXMsIGVudGl0eSB8fCB7fSwgY29udGFpbmVyKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJDb25maWcge1xuICByb290Pzogc3RyaW5nIHwgSFRNTEVsZW1lbnQ7XG4gIGVudHJ5Pzogc3RyaW5nO1xuICBhcmdzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xuICBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBib290c3RyYXAoY29uZmlnOiBLYXNwZXJDb25maWcpIHtcbiAgY29uc3Qgcm9vdCA9XG4gICAgdHlwZW9mIGNvbmZpZy5yb290ID09PSBcInN0cmluZ1wiXG4gICAgICA/IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoY29uZmlnLnJvb3QpXG4gICAgICA6IGNvbmZpZy5yb290O1xuXG4gIGlmICghcm9vdCkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgICAgIHsgcm9vdDogY29uZmlnLnJvb3QgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCBlbnRyeVRhZyA9IGNvbmZpZy5lbnRyeSB8fCBcImthc3Blci1hcHBcIjtcbiAgY29uc3Qgc2VsZWN0ZWQgPSBjb25maWcucmVnaXN0cnlbZW50cnlUYWddO1xuICBpZiAoIXNlbGVjdGVkIHx8IHNlbGVjdGVkID09PSAoe30gYXMgQ29tcG9uZW50UmVnaXN0cnkpW2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcihjb25maWcpO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyByZXRpcmluZyB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGJvb3RzdHJhcCB9IGZyb20gXCIuL2thc3BlclwiO1xuaW1wb3J0IHsgc2lnbmFsLCB0eXBlIFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVsZW1lbnRPcHRpb25zIHtcbiAgYXR0cmlidXRlcz86IHJlYWRvbmx5IHN0cmluZ1tdO1xuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG59XG5cbi8qKiBBZGFwdCBhIGNvbXBvbmVudCB0byB0aGUgbmF0aXZlIEN1c3RvbSBFbGVtZW50cyByZWdpc3RyeSBpbiBhIGJyb3dzZXIuICovXG5leHBvcnQgZnVuY3Rpb24ga2FzcGVyRWxlbWVudChjb21wb25lbnQ6IENvbXBvbmVudENsYXNzLCBvcHRpb25zOiBFbGVtZW50T3B0aW9ucyA9IHt9KTogdHlwZW9mIEhUTUxFbGVtZW50IHtcbiAgY29uc3QgbmFtZXMgPSBbLi4ubmV3IFNldChvcHRpb25zLmF0dHJpYnV0ZXMpXTtcbiAgcmV0dXJuIGNsYXNzIGV4dGVuZHMgSFRNTEVsZW1lbnQge1xuICAgIHN0YXRpYyBvYnNlcnZlZEF0dHJpYnV0ZXMgPSBuYW1lcztcbiAgICBwcml2YXRlIGFwcD86IENvbXBvbmVudDtcbiAgICBwcml2YXRlIHJldHJ5aW5nPzogYm9vbGVhbjtcbiAgICBwcml2YXRlIGlucHV0cz86IFJlY29yZDxzdHJpbmcsIFNpZ25hbDxzdHJpbmcgfCBudWxsPj47XG5cbiAgICBjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIGlmICghdGhpcy5pc0Nvbm5lY3RlZCkgcmV0dXJuO1xuICAgICAgLy8gQW4gZW5jbG9zaW5nIGFwcCBjYW4gdGVhciBkb3duIG91ciBob3N0IGJlZm9yZSBkaXNjb25uZWN0IHNldHRsZXMuXG4gICAgICAvLyBBbiBpbnB1dCBtYXAgd2l0aCBubyBhcHAgbWVhbnMgc2V0dXAgb3IgdGVhcmRvd24gaXMgaW4gcHJvZ3Jlc3MuXG4gICAgICBpZiAodGhpcy5pbnB1dHMgJiYgIXRoaXMuYXBwPy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmV0aXJpbmcuaW5jbHVkZXModGhpcykpIHJldHVybiBxdWV1ZU1pY3JvdGFzaygoKSA9PiB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCkpO1xuICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbmFtZXMpIHRoaXMuaW5wdXRzW25hbWVdID0gc2lnbmFsKHRoaXMuZ2V0QXR0cmlidXRlKG5hbWUpKTtcbiAgICAgICAgdGhpcy5hcHAgPSBib290c3RyYXAoe1xuICAgICAgICAgIHJvb3Q6IHRoaXMsXG4gICAgICAgICAgZW50cnk6IFwia2FzcGVyXCIsXG4gICAgICAgICAgcmVnaXN0cnk6IHsgLi4ub3B0aW9ucy5yZWdpc3RyeSwga2FzcGVyOiB7IGNvbXBvbmVudDogY29tcG9uZW50IH0gfSxcbiAgICAgICAgICBhcmdzOiB0aGlzLmlucHV0cyxcbiAgICAgICAgICBtb2RlOiBvcHRpb25zLm1vZGUsXG4gICAgICAgIH0pO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgaWYgKCF0aGlzLmFwcCkgdGhpcy5pbnB1dHMgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYXR0cmlidXRlQ2hhbmdlZENhbGxiYWNrKG5hbWU6IHN0cmluZywgX29sZFZhbHVlOiBzdHJpbmcgfCBudWxsLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgY29uc3QgaW5wdXQgPSB0aGlzLmlucHV0cz8uW25hbWVdO1xuICAgICAgaWYgKGlucHV0KSBpbnB1dC52YWx1ZSA9IHZhbHVlO1xuICAgIH1cblxuICAgIGRpc2Nvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyBET00gbW92ZSBhbHNvIHRyaWdnZXJzIGRpc2Nvbm5lY3QgYW5kIHJlY29ubmVjdC5cbiAgICAgIC8vIElucHV0cyBleGlzdCBiZWZvcmUgYm9vdHN0cmFwIHJldHVybnMsIGV2ZW4gZHVyaW5nIG9uTW91bnQuXG4gICAgICAvLyBBIHJldHJ5IHRoYXQgcmV0aXJlcyBpdHNlbGYgYWdhaW4gbXVzdCBub3QgbG9vcCBpbiBtaWNyb3Rhc2tzLlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmlucHV0cztcbiAgICAgIGNvbnN0IHJldHJ5ID0gIXRoaXMucmV0cnlpbmc7XG4gICAgICBxdWV1ZU1pY3JvdGFzaygoKSA9PiB7XG4gICAgICAgIGNvbnN0IGFwcCA9IHRoaXMuYXBwO1xuICAgICAgICBpZiAoIWFwcCB8fCBwcmV2aW91cyAhPT0gdGhpcy5pbnB1dHMpIHJldHVybjtcbiAgICAgICAgaWYgKCF0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCBhdHRyaWJ1dGUgd3JpdGVycyBiZWZvcmUgdGVhcmRvd24uIEEgc3luY2hyb25vdXMgbW92ZVxuICAgICAgICAgIC8vIGZyb20gb25EZXN0cm95IHdpbGwgYmUgaGFuZGxlZCBieSB0aGUgc2FtZSByZXRyeSBiZWxvdy5cbiAgICAgICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGlmICghY2xlYXIoYXBwLnRyYW5zcGlsZXIsIHRoaXMpKSByZXR1cm47XG4gICAgICAgICAgfSBmaW5hbGx5IHsgdGhpcy5pbnB1dHMgPSB1bmRlZmluZWQ7IH1cbiAgICAgICAgfVxuICAgICAgICBpZiAocmV0cnkgJiYgdGhpcy5pc0Nvbm5lY3RlZCAmJiBhcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkge1xuICAgICAgICAgIHRoaXMucmV0cnlpbmcgPSB0cnVlO1xuICAgICAgICAgIHRyeSB7IHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTsgfSBmaW5hbGx5IHsgdGhpcy5yZXRyeWluZyA9IGZhbHNlOyB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcbn1cbiJdLCJuYW1lcyI6WyJ0ZXh0IiwiU2V0IiwiVGVtcGxhdGUiLCJTdHJpbmciLCJOdW1iZXIiLCJQaXBlbGluZSIsIkRlYnVnIiwiTmV3IiwiVHlwZW9mIiwiVm9pZCIsIlRva2VuVHlwZS5UeXBlb2YiLCJUb2tlblR5cGUuTWludXMiLCJUb2tlblR5cGUuQmFuZyIsIlRva2VuVHlwZS5UaWxkZSIsIlRva2VuVHlwZS5Eb2xsYXIiLCJUb2tlblR5cGUuUGx1c1BsdXMiLCJUb2tlblR5cGUuTWludXNNaW51cyIsIlRva2VuVHlwZS5Fb2YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4iLCJUb2tlblR5cGUuSWRlbnRpZmllciIsIlRva2VuVHlwZS5XaXRoIiwiVG9rZW5UeXBlLk9mIiwiRXhwci5FYWNoIiwiVG9rZW5UeXBlLlNlbWljb2xvbiIsIlRva2VuVHlwZS5FcXVhbCIsIkV4cHIuQmluYXJ5IiwiRXhwci5WYXJpYWJsZSIsIkV4cHIuQXNzaWduIiwiRXhwci5HZXQiLCJFeHByLlNldCIsIktFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUiLCJUb2tlblR5cGUuUGlwZWxpbmUiLCJFeHByLlBpcGVsaW5lIiwiVG9rZW5UeXBlLlF1ZXN0aW9uIiwiVG9rZW5UeXBlLkNvbG9uIiwiRXhwci5UZXJuYXJ5IiwiVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24iLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIlRva2VuVHlwZS5BbmQiLCJUb2tlblR5cGUuT3IiLCJFeHByLkxvZ2ljYWwiLCJFeHByLlR5cGVvZiIsIkV4cHIuVW5hcnkiLCJFeHByLlBvc3RmaXgiLCJUb2tlblR5cGUuTmV3IiwiVG9rZW5UeXBlLlF1ZXN0aW9uRG90IiwiVG9rZW5UeXBlLkxlZnRQYXJlbiIsIlRva2VuVHlwZS5SaWdodFBhcmVuIiwiRXhwci5OZXciLCJFeHByLkNhbGwiLCJUb2tlblR5cGUuTGVmdEJyYWNrZXQiLCJUb2tlblR5cGUuUmlnaHRCcmFja2V0IiwiVG9rZW5UeXBlLkRvdCIsIkV4cHIuS2V5IiwiVG9rZW5UeXBlLkNvbW1hIiwiVG9rZW5UeXBlLkFycm93IiwiVG9rZW5UeXBlLkRvdERvdERvdCIsIkV4cHIuU3ByZWFkIiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2UiLCJUb2tlblR5cGUuRmFsc2UiLCJFeHByLkxpdGVyYWwiLCJUb2tlblR5cGUuVHJ1ZSIsIlRva2VuVHlwZS5OdWxsIiwiVG9rZW5UeXBlLlVuZGVmaW5lZCIsIlRva2VuVHlwZS5OdW1iZXIiLCJUb2tlblR5cGUuU3RyaW5nIiwiVG9rZW5UeXBlLlRlbXBsYXRlIiwiRXhwci5UZW1wbGF0ZSIsIkV4cHIuQXJyb3dGdW5jdGlvbiIsIkV4cHIuR3JvdXBpbmciLCJUb2tlblR5cGUuTGVmdEJyYWNlIiwiRXhwci5MaXN0IiwiVG9rZW5UeXBlLlZvaWQiLCJFeHByLlZvaWQiLCJUb2tlblR5cGUuRGVidWciLCJFeHByLkRlYnVnIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OIiwiRXhwci5EaWN0aW9uYXJ5IiwiS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfQ09NTUVOVCIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIiLCJzaWduYWwiLCJlcnJvciIsInBlbmRpbmciLCJoaXN0b3J5IiwiZmx1c2giLCJLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEIiwid2F0Y2giLCJpbXBvcnRlZCIsIlBhcnNlciIsIktFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04iLCJsb2NhbHMiLCJwcmVmaXgiLCJLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSIsIktFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSIsIlRva2VuVHlwZS5NaW51c0VxdWFsIiwiVG9rZW5UeXBlLlNsYXNoIiwiVG9rZW5UeXBlLlNsYXNoRXF1YWwiLCJUb2tlblR5cGUuU3RhciIsIlRva2VuVHlwZS5TdGFyRXF1YWwiLCJUb2tlblR5cGUuUGVyY2VudCIsIlRva2VuVHlwZS5QZXJjZW50RXF1YWwiLCJUb2tlblR5cGUuUGx1cyIsIlRva2VuVHlwZS5QbHVzRXF1YWwiLCJUb2tlblR5cGUuUGlwZSIsIlRva2VuVHlwZS5DYXJldCIsIlRva2VuVHlwZS5HcmVhdGVyIiwiVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbCIsIlRva2VuVHlwZS5MZXNzIiwiVG9rZW5UeXBlLkxlc3NFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWwiLCJUb2tlblR5cGUuSW5zdGFuY2VvZiIsIlRva2VuVHlwZS5JbiIsIlRva2VuVHlwZS5MZWZ0U2hpZnQiLCJUb2tlblR5cGUuUmlnaHRTaGlmdCIsIktFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLk5PVF9BX0NMQVNTIiwib2JzZXJ2ZSIsIkVsZW1lbnQiLCJhdHRyaWJ1dGVzIiwiY2hpbGRyZW4iLCJLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiTm9kZS5Eb2N0eXBlIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIktFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCIsIk5vZGUuRWxlbWVudCIsIktFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUiLCJOb2RlLkF0dHJpYnV0ZSIsIk5vZGUuVGV4dCIsImZhaWx1cmVzIiwiZGlzcG9zZWQiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsImJpbmRpbmdzIiwiZWZmZWN0cyIsImVsZW1lbnQiLCJjYXVzZSIsIktFcnJvckNvZGUuUlVOVElNRV9FUlJPUiIsImNoZWNrIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJmYWlsdXJlIiwicmVtb3ZlIiwiY29udGVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwicGFyZW50IiwibWF0Y2giLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCJdLCJtYXBwaW5ncyI6IkFBQ08sTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSw0QkFBNEI7QUFDbEMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSx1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
