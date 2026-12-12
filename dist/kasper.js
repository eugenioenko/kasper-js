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
const locals = /* @__PURE__ */ Object.freeze(/* @__PURE__ */ Object.create(null));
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
  set(name, value) {
    this.values[name] = value;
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
  set(name, value) {
    (assignmentTarget(this, name) ?? this.values)[name] = value;
  }
}
function assignmentTarget(scope, name) {
  for (; scope; scope = scope.parent) {
    const values = scope.values;
    if (name === "__proto__" ? descriptor(values, name) : name in values) return values;
    if (!(scope instanceof LocalScope) && "$instance" in values) break;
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
  member(expr, ref) {
    const receiver = expr.entity instanceof Variable ? this.evaluate(expr.entity) : this.chain(expr.entity);
    if (ref) ref.receiver = receiver;
    if (receiver === skipped || receiver == null && expr.type === QuestionDot) return skipped;
    return receiver[this.evaluate(expr.key)];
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
      return this.evaluate(expr);
    }
    record(this.recordResults, expr, unwrap(value));
    return value;
  }
  invoke({ callee: target, args, optional }, initial) {
    const ref = {};
    const fn = this.chain(target, ref);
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
    const value = this.evaluate(expr.value);
    this.scope.set(expr.name.lexeme, value);
    return value;
  }
  visitKeyExpr(expr) {
    return expr.name.literal;
  }
  visitGetExpr(expr) {
    return unwrap(this.member(expr));
  }
  visitSetExpr(expr) {
    const entity = this.evaluate(expr.entity);
    const key = this.evaluate(expr.key);
    const rhs = expr.value;
    if (rhs instanceof Binary && rhs.left instanceof Get && rhs.left.entity === expr.entity && rhs.left.key === expr.key) {
      const left = record(this.recordResults, rhs.left, entity[key]);
      return entity[key] = record(this.recordResults, rhs, this.binary(rhs, left));
    }
    return entity[key] = this.evaluate(rhs);
  }
  update(target, increment, prefix2) {
    let receiver, key, value;
    if (target instanceof Variable) {
      value = this.evaluate(target);
    } else if (target instanceof Get) {
      receiver = this.evaluate(target.entity);
      key = this.evaluate(target.key);
      value = record(this.recordResults, target, receiver[key]);
    } else if (prefix2) {
      return this.error(INVALID_PREFIX_RVALUE, { right: target }, target.line);
    } else {
      return this.error(INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
    }
    const previous = increment === 1 ? value++ : value--;
    if (target instanceof Variable) this.scope.set(target.name.lexeme, value);
    else receiver[key] = value;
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
    const left = this.evaluate(expr.left);
    return expr.operator.type === Or ? left || this.evaluate(expr.right) : left && this.evaluate(expr.right);
  }
  visitTernaryExpr(expr) {
    return this.evaluate(this.evaluate(expr.condition) ? expr.thenExpr : expr.elseExpr);
  }
  visitNullCoalescingExpr(expr) {
    const left = this.evaluate(expr.left);
    return left == null ? this.evaluate(expr.right) : left;
  }
  visitGroupingExpr(expr) {
    return this.evaluate(expr.expression);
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
  templateParse(source, each = false) {
    const cached = this.expressions.get(source);
    if (cached && cached[0] instanceof Each === each) return cached;
    const expressions = super.templateParse(source, each);
    if (this.expressions.size >= 512) this.expressions.delete(this.expressions.keys().next().value);
    this.expressions.set(source, expressions);
    return expressions;
  }
  execute(source, scope = this.scope, each = false, observe2) {
    const previous = this.scope;
    this.scope = scope;
    try {
      let result;
      for (const expression of this.templateParse(source, each)) {
        result = this.evaluate(expression);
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
const keyedArgs = /* @__PURE__ */ new WeakSet();
function lifetime(owner) {
  const args = owner.args;
  if (keyedArgs.delete(args)) {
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
        interpreter.execute(attr.value, listenerScope, false, (result) => observeResult(result, instance, report));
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
        const [name, indexKey, iterable] = this.interpreter.execute(each.value, originalScope, true);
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
          keyedArgs.add(args);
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
        bindControl(element2, () => this.interpreter.execute(binding.value), (fn) => this.binding(binding, fn));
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
      result[key] = this.interpreter.execute(arg.value);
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvZXJyb3ItaGFuZGxlci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9zaWduYWwudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmNvbnN0IHByZWZpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0PFRva2VuSWQ+KFtcbiAgVG9rZW5UeXBlLlR5cGVvZixcbiAgVG9rZW5UeXBlLk1pbnVzLFxuICBUb2tlblR5cGUuQmFuZyxcbiAgVG9rZW5UeXBlLlRpbGRlLFxuICBUb2tlblR5cGUuRG9sbGFyLFxuICBUb2tlblR5cGUuUGx1c1BsdXMsXG4gIFRva2VuVHlwZS5NaW51c01pbnVzXG5dKTtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0eXBlOiBUb2tlbklkKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBpZiAocHJlZml4Lmhhcyh0aGlzLnBlZWsoKS50eXBlKSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzKSA/PyB0aGlzLm1hdGNoKFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbikge1xuICAgICAgZG8ge1xuICAgICAgICBjb25zdCBwYXJhbSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLklkZW50aWZpZXIpO1xuICAgICAgICBpZiAoIXBhcmFtKSB7XG4gICAgICAgICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHBhcmFtcy5wdXNoKHBhcmFtKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5SaWdodFBhcmVuKSAmJiB0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBwYXJhbXM7XG4gICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gY2xvc2UpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBjb25zdCBkZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY2hhcjogc3RyaW5nKTogYm9vbGVhbiB7XG4gIHJldHVybiBjaGFyID49IFwiMFwiICYmIGNoYXIgPD0gXCI5XCI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNoYXI6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gKFxuICAgIChjaGFyID49IFwiYVwiICYmIGNoYXIgPD0gXCJ6XCIpIHx8IChjaGFyID49IFwiQVwiICYmIGNoYXIgPD0gXCJaXCIpIHx8IGNoYXIgPT09IFwiJFwiIHx8IGNoYXIgPT09IFwiX1wiXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhTnVtZXJpYyhjaGFyOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGlzQWxwaGEoY2hhcikgfHwgaXNEaWdpdChjaGFyKTtcbn1cbiIsImltcG9ydCB7IGlzQWxwaGEsIGlzQWxwaGFOdW1lcmljLCBpc0RpZ2l0IH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGNvbW1lbnRFbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgeyBkZWZpbml0aW9ucywgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBJbmRleCBjaGlsZHJlbiBieSBjaGFyYWN0ZXIgY29kZS4gQSBsZWFmIGhhcyBsZW5ndGggemVyby5cbmludGVyZmFjZSBPcGVyYXRvciBleHRlbmRzIEFycmF5PE9wZXJhdG9yPiB7XG4gIHR5cGU/OiBUb2tlbklkO1xufVxuXG4vLyBFYWNoIHByZWZpeCBvZiBhIG11bHRpLWNoYXJhY3RlciBvcGVyYXRvciBpcyBpdHNlbGYgYSB2YWxpZCB0b2tlbi5cbi8vIEJ1aWxkIGEgcHJlZml4IHRyZWUgb25jZSB0byBtYXRjaCB0aGUgbG9uZ2VzdCBzcGVsbGluZyB3aXRob3V0IG1ha2luZ1xuLy8gdGVtcG9yYXJ5IHN1YnN0cmluZ3Mgb24gZWFjaCBzY2FuLlxuZnVuY3Rpb24gbG9va3VwVGFibGVzKCkge1xuICBjb25zdCB3b3JkczogUmVjb3JkPHN0cmluZywgVG9rZW5JZD4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBjb25zdCByb290OiBPcGVyYXRvciA9IFtdO1xuICBkZWZpbml0aW9ucy5mb3JFYWNoKChbbmFtZSwgLCAuLi5zeW1ib2xzXSwgaW5kZXgpID0+IHtcbiAgICBjb25zdCB0eXBlID0gaW5kZXggYXMgVG9rZW5JZDtcbiAgICBpZiAodHlwZSA+PSBUb2tlblR5cGUuQW5kKSB3b3Jkc1tuYW1lLnRvTG93ZXJDYXNlKCldID0gdHlwZTtcbiAgICBmb3IgKGNvbnN0IHN5bWJvbCBvZiBzeW1ib2xzKSB7XG4gICAgICBsZXQgbm9kZSA9IHJvb3Q7XG4gICAgICBmb3IgKGNvbnN0IGNoYXIgb2Ygc3ltYm9sKSB7XG4gICAgICAgIG5vZGUgPSBub2RlW2NoYXIuY2hhckNvZGVBdCgwKV0gPz89IFtdO1xuICAgICAgfVxuICAgICAgbm9kZS50eXBlID0gdHlwZTtcbiAgICB9XG4gIH0pO1xuICByZXR1cm4geyB3b3Jkczogd29yZHMsIG9wZXJhdG9yczogcm9vdCB9O1xufVxuY29uc3QgdGFibGVzID0gLyogQF9fUFVSRV9fICovIGxvb2t1cFRhYmxlcygpO1xuXG4vLyBTdGlja3kgbWF0Y2hpbmcgc3RhcnRzIGF0IHRoZSBkaWdpdCBhbHJlYWR5IHJlY29nbml6ZWQgYnkgdGhlIHNjYW5uZXIuXG4vLyBLZWVwIHRoZSBmdWxsIHNwZWxsaW5nLCBpbmNsdWRpbmcgYW55IGluY29tcGxldGUgZXhwb25lbnQsIGluIG9uZSB0b2tlbi5cbmNvbnN0IG51bWJlciA9IC9cXGQrKD86XFwuXFxkKyk/KD86W2VFXVsrLV0/XFxkKik/L3k7XG5cbmV4cG9ydCBjbGFzcyBTY2FubmVyIHtcbiAgLyoqIFNvdXJjZSBmcm9tIHRoZSBtb3N0IHJlY2VudCBzY2FuLiAqL1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIC8qKiBUb2tlbnMgZW1pdHRlZCBzbyBmYXIsIGluY2x1ZGluZyBhIHBhcnRpYWwgcmVzdWx0IGlmIHNjYW5uaW5nIGZhaWxzLiAqL1xuICBwdWJsaWMgdG9rZW5zOiBUb2tlbltdO1xuXG4gIHB1YmxpYyBzY2FuKHNvdXJjZTogc3RyaW5nKTogVG9rZW5bXSB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgY29uc3QgdG9rZW5zOiBUb2tlbltdID0gW107XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgLy8gQ29sdW1ucyBjb3VudCBmcm9tIHRoZSBtb3N0IHJlY2VudCBuZXdsaW5lIHRvIHRoZSBlbmQgb2YgZWFjaCB0b2tlbi5cbiAgICBsZXQgY3VycmVudCA9IDAsIGxpbmUgPSAxLCBsaW5lU3RhcnQgPSAwO1xuXG4gICAgd2hpbGUgKGN1cnJlbnQgPCBzb3VyY2UubGVuZ3RoKSB7XG4gICAgICBjb25zdCBzdGFydCA9IGN1cnJlbnQ7XG4gICAgICBjb25zdCBjaGFyID0gc291cmNlW2N1cnJlbnQrK107XG4gICAgICBpZiAoY2hhciA9PT0gXCJcXG5cIikge1xuICAgICAgICBsaW5lKys7XG4gICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgaWYgKGNoYXIgPT09IFwiIFwiIHx8IGNoYXIgPT09IFwiXFx0XCIgfHwgY2hhciA9PT0gXCJcXHJcIikgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNvbW1lbnQgPSBjaGFyID09PSBcIi9cIiAmJiBjb21tZW50RW5kKHNvdXJjZSwgc3RhcnQpO1xuICAgICAgbGV0IHR5cGU6IFRva2VuSWQsIHRleHQ6IHN0cmluZywgbGl0ZXJhbDogc3RyaW5nIHwgbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBpZiAoY29tbWVudCB8fCBjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSB7XG4gICAgICAgIC8vIE9ubHkgc3RyaW5ncyBhbmQgY29tbWVudHMgY2FuIHNwYW4gbGluZXMuIEEgbWlzc2luZyB0ZXJtaW5hdG9yXG4gICAgICAgIC8vIHN0aWxsIGFkdmFuY2VzIHRvIEVPRiBzbyB0aGUgZGlhZ25vc3RpYyBoYXMgdGhlIHJpZ2h0IGxvY2F0aW9uLlxuICAgICAgICBjb25zdCBlbmQgPSBjb21tZW50IHx8IHNvdXJjZS5pbmRleE9mKGNoYXIsIGN1cnJlbnQpO1xuICAgICAgICB3aGlsZSAoY3VycmVudCA8IChlbmQgPCAwID8gc291cmNlLmxlbmd0aCA6IGVuZCkpIHtcbiAgICAgICAgICBpZiAoc291cmNlW2N1cnJlbnQrK10gPT09IFwiXFxuXCIpIHtcbiAgICAgICAgICAgIGxpbmUrKztcbiAgICAgICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChlbmQgPCAwKSB7XG4gICAgICAgICAgY29uc3QgbG9jYXRpb24gPSB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH07XG4gICAgICAgICAgaWYgKGNvbW1lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgbG9jYXRpb24pO1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IGNoYXIgfSwgbG9jYXRpb24pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjb21tZW50KSBjb250aW51ZTtcbiAgICAgICAgdHlwZSA9IGNoYXIgPT09IFwiYFwiID8gVG9rZW5UeXBlLlRlbXBsYXRlIDogVG9rZW5UeXBlLlN0cmluZztcbiAgICAgICAgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQuc2xpY2UoMSwgLTEpO1xuICAgICAgfSBlbHNlIGlmIChpc0FscGhhKGNoYXIpKSB7XG4gICAgICAgIHdoaWxlIChpc0FscGhhTnVtZXJpYyhzb3VyY2UuY2hhckF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjaGFyKSkge1xuICAgICAgICBudW1iZXIubGFzdEluZGV4ID0gc3RhcnQ7XG4gICAgICAgIG51bWJlci50ZXN0KHNvdXJjZSk7XG4gICAgICAgIGN1cnJlbnQgPSBudW1iZXIubGFzdEluZGV4O1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NoYXIuY2hhckNvZGVBdCgwKV07XG4gICAgICAgIGlmICghb3ApIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiwgeyBjaGFyOiBjaGFyIH0sXG4gICAgICAgICAgICB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH0pO1xuICAgICAgICB9XG4gICAgICAgIHdoaWxlIChvcC5sZW5ndGgpIHtcbiAgICAgICAgICBjb25zdCBsb25nZXIgPSBvcFtzb3VyY2UuY2hhckNvZGVBdChjdXJyZW50KV07XG4gICAgICAgICAgaWYgKCFsb25nZXIpIGJyZWFrO1xuICAgICAgICAgIGN1cnJlbnQrKztcbiAgICAgICAgICBvcCA9IGxvbmdlcjtcbiAgICAgICAgfVxuICAgICAgICB0eXBlID0gb3AudHlwZTtcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICB9XG4gICAgICB0b2tlbnMucHVzaChuZXcgVG9rZW4odHlwZSwgdGV4dCwgbGl0ZXJhbCwgbGluZSwgY3VycmVudCAtIGxpbmVTdGFydCArIDEpKTtcbiAgICB9XG4gICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKFRva2VuVHlwZS5Fb2YsIFwiXCIsIG51bGwsIGxpbmUsIDApKTtcbiAgICByZXR1cm4gdG9rZW5zO1xuICB9XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcblxuLy8gSW5oZXJpdCBubyBuYW1lcyBvciBzZXR0ZXJzLiBTaGFyaW5nIGFuIGVtcHR5IHByb3RvdHlwZSBrZWVwcyByb3dcbi8vIG9iamVjdHMgY29tcGFjdCBpbiBlbmdpbmVzIHRoYXQgc3RvcmUgbnVsbC1wcm90b3R5cGUgb2JqZWN0cyBhcyBtYXBzLlxuY29uc3QgbG9jYWxzID0gLyogQF9fUFVSRV9fICovIE9iamVjdC5mcmVlemUoT2JqZWN0LmNyZWF0ZShudWxsKSk7XG5cbmV4cG9ydCBjbGFzcyBTY29wZSB7XG4gIHB1YmxpYyB2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIGFueT47XG4gIHB1YmxpYyBwYXJlbnQ6IFNjb3BlO1xuICAvLyBQcm9qZWN0aW9uIGJlbG9uZ3MgdG8gdGhlIGxpdmUgcmVuZGVyLCBuZXZlciB0byByZXRhaW5lZCBzbG90IGFycmF5cy5cbiAgcHVibGljIGNhbGxlcj86IFNjb3BlO1xuXG4gIGNvbnN0cnVjdG9yKHBhcmVudD86IFNjb3BlLCBlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBwdWJsaWMga2V5ZWQ6IGJvb2xlYW4gPSBwYXJlbnQ/LmtleWVkID8/IGZhbHNlKSB7XG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnQgPz8gbnVsbDtcbiAgICB0aGlzLmNhbGxlciA9IHBhcmVudD8uY2FsbGVyO1xuICAgIHRoaXMuaW5pdChlbnRpdHkpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55Pik6IHZvaWQge1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/ICh0aGlzLnBhcmVudCA/IE9iamVjdC5jcmVhdGUobG9jYWxzKSA6IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgdGhpcy52YWx1ZXNbbmFtZV0gPSB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy52YWx1ZXNba2V5XTtcbiAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHZhbHVlO1xuXG4gICAgY29uc3QgaW1wb3J0ZWQgPSAodGhpcy52YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM/LltrZXldO1xuICAgIGlmIChpbXBvcnRlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gaW1wb3J0ZWQ7XG5cbiAgICByZXR1cm4gdGhpcy5wYXJlbnQgPyB0aGlzLnBhcmVudC5nZXQoa2V5KSA6IHdpbmRvd1trZXkgYXMga2V5b2YgdHlwZW9mIHdpbmRvd107XG4gIH1cbn1cblxuLy8gQW4gdW5kZWZpbmVkIGJpbmRpbmcgc3RpbGwgc2hhZG93cyB0aGUgb3V0ZXIgbmFtZS5cbmV4cG9ydCBjbGFzcyBMb2NhbFNjb3BlIGV4dGVuZHMgU2NvcGUge1xuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICByZXR1cm4ga2V5IGluIHRoaXMudmFsdWVzID8gdGhpcy52YWx1ZXNba2V5XSA6IHRoaXMucGFyZW50LmdldChrZXkpO1xuICB9XG59XG5cbi8vIEV2ZW50cyBhbmQgYXJyb3dzIGludHJvZHVjZSB0ZW1wb3JhcnkgYmluZGluZ3MuIEV4aXN0aW5nIG5hbWVzIGJlbG9uZyB0b1xuLy8gdGhlaXIgbmVhcmVzdCBsZXhpY2FsIHNjb3BlLiBOZXZlciBhc3NpZ24gdGhyb3VnaCBhIGNvbXBvbmVudCBib3VuZGFyeS5cbmV4cG9ydCBjbGFzcyBDYWxsYmFja1Njb3BlIGV4dGVuZHMgTG9jYWxTY29wZSB7XG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgKGFzc2lnbm1lbnRUYXJnZXQodGhpcywgbmFtZSkgPz8gdGhpcy52YWx1ZXMpW25hbWVdID0gdmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gYXNzaWdubWVudFRhcmdldChzY29wZTogU2NvcGUsIG5hbWU6IHN0cmluZykge1xuICBmb3IgKDsgc2NvcGU7IHNjb3BlID0gc2NvcGUucGFyZW50KSB7XG4gICAgY29uc3QgdmFsdWVzID0gc2NvcGUudmFsdWVzO1xuICAgIC8vIEF2b2lkIGludm9raW5nIHRoZSBpbmhlcml0ZWQgcHJvdG90eXBlIHNldHRlciBvbiBhIGNvbXBvbmVudC5cbiAgICBpZiAobmFtZSA9PT0gXCJfX3Byb3RvX19cIiA/IGRlc2NyaXB0b3IodmFsdWVzLCBuYW1lKSA6IG5hbWUgaW4gdmFsdWVzKSByZXR1cm4gdmFsdWVzO1xuICAgIGlmICghKHNjb3BlIGluc3RhbmNlb2YgTG9jYWxTY29wZSkgJiYgXCIkaW5zdGFuY2VcIiBpbiB2YWx1ZXMpIGJyZWFrO1xuICB9XG59XG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIE9ubHkgYW4gdW5icm9rZW4gbWVtYmVyL2NhbGwgY2hhaW4gcHJvcGFnYXRlcyBhIHNob3J0IGNpcmN1aXQuIEEgbm9ybWFsXG4vLyB1bmRlZmluZWQgcmVzdWx0IChpbmNsdWRpbmcgb25lIGZyb20gYSBtZXRob2QpIHN0aWxsIHJlcXVpcmVzIGEgbmV3ID8uXG5jb25zdCBza2lwcGVkID0gU3ltYm9sKCk7XG5jb25zdCB1bndyYXAgPSAodmFsdWU6IGFueSkgPT4gdmFsdWUgPT09IHNraXBwZWQgPyB1bmRlZmluZWQgOiB2YWx1ZTtcblxuZnVuY3Rpb24gcmVjb3JkKGVuYWJsZWQ6IGJvb2xlYW4sIGV4cHI6IEV4cHIuRXhwciwgcmVzdWx0OiBhbnkpIHtcbiAgaWYgKGVuYWJsZWQpIGV4cHIucmVzdWx0ID0gcmVzdWx0O1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgY2xhc3MgSW50ZXJwcmV0ZXIgaW1wbGVtZW50cyBFeHByLkV4cHJWaXNpdG9yPGFueT4ge1xuICBwdWJsaWMgc2NvcGUgPSBuZXcgU2NvcGUoKTtcbiAgcHJpdmF0ZSBzY2FubmVyID0gbmV3IFNjYW5uZXIoKTtcbiAgcHJpdmF0ZSBwYXJzZXIgPSBuZXcgUGFyc2VyKCk7XG5cbiAgLy8gQ2FjaGVkIHRyZWVzIG11c3QgbmV2ZXIgcmV0YWluIGNvbXBvbmVudCBpbnN0YW5jZXMgb3IgZXZlbnQgb2JqZWN0cy5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByZWNvcmRSZXN1bHRzID0gdHJ1ZSkge31cblxuICAvKiogRXZhbHVhdGUgb25lIGV4cHJlc3Npb24uIEEgY29udGludW91cyBtZW1iZXIvY2FsbCBjaGFpbiByZXNvbHZlcyBhcyBhIHVuaXQuICovXG4gIHB1YmxpYyBldmFsdWF0ZShleHByOiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IGV4cHIuYWNjZXB0KHRoaXMpO1xuICAgIGlmICh0aGlzLnJlY29yZFJlc3VsdHMpIGV4cHIucmVzdWx0ID0gcmVzdWx0O1xuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwcml2YXRlIG1lbWJlcihleHByOiBFeHByLkdldCwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KSB7XG4gICAgY29uc3QgcmVjZWl2ZXIgPSBleHByLmVudGl0eSBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KSA6IHRoaXMuY2hhaW4oZXhwci5lbnRpdHkpO1xuICAgIGlmIChyZWYpIHJlZi5yZWNlaXZlciA9IHJlY2VpdmVyO1xuICAgIGlmIChyZWNlaXZlciA9PT0gc2tpcHBlZCB8fCAocmVjZWl2ZXIgPT0gbnVsbCAmJiBleHByLnR5cGUgPT09IFRva2VuVHlwZS5RdWVzdGlvbkRvdCkpIHJldHVybiBza2lwcGVkO1xuICAgIHJldHVybiByZWNlaXZlclt0aGlzLmV2YWx1YXRlKGV4cHIua2V5KV07XG4gIH1cblxuICBwcml2YXRlIGNoYWluKGV4cHI6IEV4cHIuRXhwciwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KTogYW55IHtcbiAgICBsZXQgdmFsdWU7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgdmFsdWUgPSB0aGlzLm1lbWJlcihleHByLCByZWYpO1xuICAgIH0gZWxzZSBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuQ2FsbCkge1xuICAgICAgdmFsdWUgPSB0aGlzLmludm9rZShleHByKTtcbiAgICB9IGVsc2UgaWYgKHJlZiAmJiBleHByIGluc3RhbmNlb2YgRXhwci5Hcm91cGluZykge1xuICAgICAgLy8gUGFyZW50aGVzZXMgZW5kIG9wdGlvbmFsIGNoYWluaW5nIGJ1dCBwcmVzZXJ2ZSBhIG1ldGhvZCByZWNlaXZlci5cbiAgICAgIHZhbHVlID0gdW53cmFwKHRoaXMuY2hhaW4oZXhwci5leHByZXNzaW9uLCByZWYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwcik7XG4gICAgfVxuICAgIHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIGV4cHIsIHVud3JhcCh2YWx1ZSkpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW52b2tlKHsgY2FsbGVlOiB0YXJnZXQsIGFyZ3MsIG9wdGlvbmFsIH06IFBpY2s8RXhwci5DYWxsLCBcImNhbGxlZVwiIHwgXCJhcmdzXCIgfCBcIm9wdGlvbmFsXCI+LCBpbml0aWFsPzogYW55W10pIHtcbiAgICBjb25zdCByZWY6IHsgcmVjZWl2ZXI/OiBhbnkgfSA9IHt9O1xuICAgIGNvbnN0IGZuID0gdGhpcy5jaGFpbih0YXJnZXQsIHJlZik7XG4gICAgaWYgKGZuID09PSBza2lwcGVkIHx8IChvcHRpb25hbCAmJiBmbiA9PSBudWxsKSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgY29uc3QgdmFsdWVzID0gdGhpcy52YWx1ZXMoYXJncywgaW5pdGlhbCk7XG4gICAgaWYgKHR5cGVvZiBmbiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBjb25zdCBuYW1lID0gdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRhcmdldC5uYW1lLmxleGVtZSA6IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiwgeyBjYWxsZWU6IG5hbWUgPz8gZm4sIG5hbWU6IG5hbWUgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCB2YWx1ZXMpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IEV4cHIuUGlwZWxpbmUpOiBhbnkge1xuICAgIGNvbnN0IGFyZ3MgPSBbdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpXTtcbiAgICBjb25zdCByaWdodCA9IGV4cHIucmlnaHQ7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShyaWdodCBpbnN0YW5jZW9mIEV4cHIuQ2FsbCA/IHJpZ2h0IDogeyBjYWxsZWU6IHJpZ2h0LCBhcmdzOiBbXSwgb3B0aW9uYWw6IGZhbHNlIH0sIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBuZXcgQ2FsbGJhY2tTY29wZShjYXB0dXJlZFNjb3BlKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXhwci5wYXJhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbG9jYWxzLnZhbHVlc1tleHByLnBhcmFtc1tpXS5sZXhlbWVdID0gYXJnc1tpXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcGUgPSBsb2NhbHM7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmJvZHkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30sIGxpbmU/OiBudW1iZXIsIGNvbD86IG51bWJlcik6IHZvaWQge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IGxpbmUsIGNvbDogY29sIH0pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IEV4cHIuVmFyaWFibGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnNjb3BlLmdldChleHByLm5hbWUubGV4ZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFzc2lnbkV4cHIoZXhwcjogRXhwci5Bc3NpZ24pOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICB0aGlzLnNjb3BlLnNldChleHByLm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICBjb25zdCBlbnRpdHkgPSB0aGlzLmV2YWx1YXRlKGV4cHIuZW50aXR5KTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIENvbXBvdW5kIGFzc2lnbm1lbnRzIHNoYXJlIHRoZSBzYW1lIHRhcmdldCBub2RlcyB3aXRoIHRoZSBiaW5hcnlcbiAgICAvLyBleHByZXNzaW9uLiBBbiBpbmRlcGVuZGVudCBSSFMgbXVzdCBzdGlsbCBldmFsdWF0ZSBpdHMgb3duIG9wZXJhbmRzLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiByaHMubGVmdCBpbnN0YW5jZW9mIEV4cHIuR2V0ICYmXG4gICAgICAgIHJocy5sZWZ0LmVudGl0eSA9PT0gZXhwci5lbnRpdHkgJiYgcmhzLmxlZnQua2V5ID09PSBleHByLmtleSkge1xuICAgICAgY29uc3QgbGVmdCA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHJocy5sZWZ0LCBlbnRpdHlba2V5XSk7XG4gICAgICByZXR1cm4gZW50aXR5W2tleV0gPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCByaHMsIHRoaXMuYmluYXJ5KHJocywgbGVmdCkpO1xuICAgIH1cbiAgICByZXR1cm4gZW50aXR5W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGxldCByZWNlaXZlcjogYW55LCBrZXk6IFByb3BlcnR5S2V5LCB2YWx1ZTogYW55O1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0KTtcbiAgICB9IGVsc2UgaWYgKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICByZWNlaXZlciA9IHRoaXMuZXZhbHVhdGUodGFyZ2V0LmVudGl0eSk7XG4gICAgICBrZXkgPSB0aGlzLmV2YWx1YXRlKHRhcmdldC5rZXkpO1xuICAgICAgdmFsdWUgPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCB0YXJnZXQsIHJlY2VpdmVyW2tleV0pO1xuICAgIH0gZWxzZSBpZiAocHJlZml4KSB7XG4gICAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG5cbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIGlmICh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSB0aGlzLnNjb3BlLnNldCh0YXJnZXQubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICBlbHNlIHJlY2VpdmVyW2tleV0gPSB2YWx1ZTtcbiAgICByZXR1cm4gcHJlZml4ID8gdmFsdWUgOiBwcmV2aW91cztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IEV4cHIuUG9zdGZpeCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIuZW50aXR5LCBleHByLmluY3JlbWVudCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB2YWx1ZXMoZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdLCB2YWx1ZXM6IGFueVtdID0gW10pIHtcbiAgICBmb3IgKGNvbnN0IGV4cHIgb2YgZXhwcmVzc2lvbnMpIHtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHZhbHVlcy5wdXNoKC4uLnRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSkpO1xuICAgICAgZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV2YWx1YXRlKGV4cHIpKTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpc3RFeHByKGV4cHI6IEV4cHIuTGlzdCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudmFsdWVzKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U3ByZWFkRXhwcihleHByOiBFeHByLlNwcmVhZCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgdG9rZW5zID0gdGhpcy5zY2FubmVyLnNjYW4oc291cmNlKTtcbiAgICByZXR1cm4gZWFjaCA/IFt0aGlzLnBhcnNlci5mb3JlYWNoKHRva2Vucywgc291cmNlKV0gOiB0aGlzLnBhcnNlci5wYXJzZSh0b2tlbnMsIHNvdXJjZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgc3RhdGljIGludGVycG9sYXRlKHRleHQ6IHN0cmluZywgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nLCBvZmZzZXQ6IG51bWJlcikgPT4gc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpIHtcbiAgICAvLyBJbiBgJHt7bmFtZX19YCB0aGUgZG9sbGFyIGlzIGEgY3VycmVuY3kgcHJlZml4IG9uIGEgbGVnYWN5IHBsYWNlaG9sZGVyLlxuICAgIGNvbnN0IG9wZW4gPSBsaXRlcmFsID8gL1xce1xce3xcXCRcXHsoPyFcXHspL2cgOiAvXFx7XFx7L2c7XG4gICAgbGV0IHJlc3VsdCA9IFwiXCIsIGN1cnNvciA9IDA7XG4gICAgd2hpbGUgKG9wZW4udGVzdCh0ZXh0KSkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBvcGVuLmxhc3RJbmRleDtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQodGV4dCwgc3RhcnQpO1xuICAgICAgaWYgKGVuZCA9PT0gc3RhcnQpIGNvbnRpbnVlO1xuICAgICAgcmVzdWx0ICs9IHRleHQuc2xpY2UoY3Vyc29yLCBzdGFydCAtIDIpICsgcmVzb2x2ZSh0ZXh0LnNsaWNlKHN0YXJ0LCBlbmQpLCBzdGFydCk7XG4gICAgICBjdXJzb3IgPSBvcGVuLmxhc3RJbmRleCA9IGVuZCArICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiID8gMSA6IDIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0ICsgdGV4dC5zbGljZShjdXJzb3IpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGludGVycG9sYXRlVGVtcGxhdGUodGV4dDogc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpOiBzdHJpbmcge1xuICAgIHJldHVybiBJbnRlcnByZXRlci5pbnRlcnBvbGF0ZSh0ZXh0LCBzb3VyY2UgPT4ge1xuICAgICAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSkpIHJlc3VsdCArPSBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKSk7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0sIGxpdGVyYWwpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IEV4cHIuVGVtcGxhdGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUoZXhwci52YWx1ZSwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEV4cHIuQmluYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5iaW5hcnkoZXhwciwgdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluYXJ5KGV4cHI6IEV4cHIuQmluYXJ5LCBsZWZ0OiBhbnkpIHtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG5cbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAtIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2g6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAvIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnQ6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50RXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICUgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCArIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGlwZTpcbiAgICAgICAgcmV0dXJuIGxlZnQgfCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkNhcmV0OlxuICAgICAgICByZXR1cm4gbGVmdCBeIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlcjpcbiAgICAgICAgcmV0dXJuIGxlZnQgPiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzOlxuICAgICAgICByZXR1cm4gbGVmdCA8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzc0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA8PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID09PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAhPT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbnN0YW5jZW9mOlxuICAgICAgICByZXR1cm4gbGVmdCBpbnN0YW5jZW9mIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW46XG4gICAgICAgIHJldHVybiBsZWZ0IGluIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA8PCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlJpZ2h0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0ID4+IHJpZ2h0O1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IEV4cHIuTG9naWNhbCk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KTtcblxuICAgIHJldHVybiBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PclxuICAgICAgPyBsZWZ0IHx8IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodClcbiAgICAgIDogbGVmdCAmJiB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZSh0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKSA/IGV4cHIudGhlbkV4cHIgOiBleHByLmVsc2VFeHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBFeHByLk51bGxDb2FsZXNjaW5nKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpO1xuICAgIHJldHVybiBsZWZ0ID09IG51bGwgPyB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpIDogbGVmdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBFeHByLkdyb3VwaW5nKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmV4cHJlc3Npb24pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogRXhwci5MaXRlcmFsKTogYW55IHtcbiAgICByZXR1cm4gZXhwci52YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFVuYXJ5RXhwcihleHByOiBFeHByLlVuYXJ5KTogYW55IHtcbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICAgIHJldHVybiAtdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICAgIHJldHVybiAhdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRpbGRlOlxuICAgICAgICByZXR1cm4gfnRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzTWludXM6XG4gICAgICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLnJpZ2h0LCBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgdHJ1ZSk7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gc2hvdWxkIGJlIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0Q2FsbEV4cHIoZXhwcjogRXhwci5DYWxsKTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE5ld0V4cHIoZXhwcjogRXhwci5OZXcpOiBhbnkge1xuICAgIGNvbnN0IGNsYXp6ID0gdGhpcy5ldmFsdWF0ZShleHByLmNsYXp6KTtcblxuICAgIGlmICh0eXBlb2YgY2xhenogIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhpcy5lcnJvcihcbiAgICAgICAgS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyxcbiAgICAgICAgeyBjbGF6ejogY2xhenogfSxcbiAgICAgICAgZXhwci5saW5lXG4gICAgICApO1xuICAgIH1cblxuICAgIHJldHVybiBuZXcgY2xhenooLi4udGhpcy52YWx1ZXMoZXhwci5hcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBFeHByLkRpY3Rpb25hcnkpOiBhbnkge1xuICAgIGNvbnN0IGRpY3Q6IGFueSA9IHt9O1xuICAgIGZvciAoY29uc3QgcHJvcGVydHkgb2YgZXhwci5wcm9wZXJ0aWVzKSB7XG4gICAgICBpZiAocHJvcGVydHkgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkge1xuICAgICAgICBPYmplY3QuYXNzaWduKGRpY3QsIHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU3ByZWFkKS52YWx1ZSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLmtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLnZhbHVlKTtcbiAgICAgICAgZGljdFtrZXldID0gdmFsdWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBkaWN0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0VHlwZW9mRXhwcihleHByOiBFeHByLlR5cGVvZik6IGFueSB7XG4gICAgcmV0dXJuIHR5cGVvZiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RWFjaEV4cHIoZXhwcjogRXhwci5FYWNoKTogYW55IHtcbiAgICByZXR1cm4gW1xuICAgICAgZXhwci5uYW1lLmxleGVtZSxcbiAgICAgIGV4cHIua2V5Py5sZXhlbWUgPz8gbnVsbCxcbiAgICAgIHRoaXMuZXZhbHVhdGUoZXhwci5pdGVyYWJsZSksXG4gICAgXTtcbiAgfVxuXG4gIHZpc2l0Vm9pZEV4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG5cbiAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIGNvbnNvbGUubG9nKHJlc3VsdCk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cbn1cblxuLy8gVGhlIHJlbmRlcmVyIHJldXNlcyBzeW50YXggdHJlZXMgYWNyb3NzIHNjb3Blcy4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnNcbi8vIGNhbiByZWNvcmQgcmVzdWx0cyBvbiB0aG9zZSB0cmVlcywgc28gb25seSBjYWNoZSBpbiB0aGlzIGltcGxlbWVudGF0aW9uLlxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlSW50ZXJwcmV0ZXIgZXh0ZW5kcyBJbnRlcnByZXRlciB7XG4gIHByaXZhdGUgZXhwcmVzc2lvbnMgPSBuZXcgTWFwPHN0cmluZywgRXhwci5FeHByW10+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKGZhbHNlKTsgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICAvLyBVc2UgdGhlIHNvdXJjZSBkaXJlY3RseSBvbiBob3QgcmVhZHMuIE9ubHkgZm9yZWFjaCBwcm9kdWNlcyBhbiBFYWNoXG4gICAgLy8gcm9vdCwgc28gdGhlIHNhbWUgdGV4dCBpbiB0aGUgb3RoZXIgZ3JhbW1hciBzdGlsbCBnZXRzIHZhbGlkYXRlZC5cbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChzb3VyY2UpO1xuICAgIGlmIChjYWNoZWQgJiYgKGNhY2hlZFswXSBpbnN0YW5jZW9mIEV4cHIuRWFjaCkgPT09IGVhY2gpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KHNvdXJjZSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIGVhY2ggPSBmYWxzZSwgb2JzZXJ2ZT86ICh2YWx1ZTogdW5rbm93bikgPT4gdm9pZCkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCkpIHtcbiAgICAgICAgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKTtcbiAgICAgICAgLy8gQSBsYXRlciBzdGF0ZW1lbnQgY2FuIHRocm93IGJlZm9yZSB0aGUgZXZlbnQgaGFuZGxlciByZXR1cm5zLlxuICAgICAgICBvYnNlcnZlPy4ocmVzdWx0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHRleHQ6IHN0cmluZykge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUodGV4dCk7XG4gIH1cbn1cbiIsImV4cG9ydCBhYnN0cmFjdCBjbGFzcyBLTm9kZTxQYXJlbnQgPSBOb2RlPiB7XG4gICAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgICBwdWJsaWMgdHlwZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS05vZGVWaXNpdG9yPFIsIFBhcmVudCA9IE5vZGU+IHtcbiAgICB2aXNpdEVsZW1lbnRLTm9kZShrbm9kZTogRWxlbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0QXR0cmlidXRlS05vZGUoa25vZGU6IEF0dHJpYnV0ZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0VGV4dEtOb2RlKGtub2RlOiBUZXh0PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRDb21tZW50S05vZGUoa25vZGU6IENvbW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdERvY3R5cGVLTm9kZShrbm9kZTogRG9jdHlwZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgRWxlbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIGF0dHJpYnV0ZXM6IEtOb2RlW107XG4gICAgcHVibGljIGNoaWxkcmVuOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBzZWxmOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCBhdHRyaWJ1dGVzOiBLTm9kZVtdLCBjaGlsZHJlbjogS05vZGVbXSwgc2VsZjogYm9vbGVhbiwgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZWxlbWVudCc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMuYXR0cmlidXRlcyA9IGF0dHJpYnV0ZXM7XG4gICAgICAgIHRoaXMuY2hpbGRyZW4gPSBjaGlsZHJlbjtcbiAgICAgICAgdGhpcy5zZWxmID0gc2VsZjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFbGVtZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5FbGVtZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdHRyaWJ1dGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdhdHRyaWJ1dGUnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXR0cmlidXRlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5BdHRyaWJ1dGUnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRleHQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ3RleHQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGV4dEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuVGV4dCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ29tbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnY29tbWVudCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDb21tZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Db21tZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEb2N0eXBlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdkb2N0eXBlJztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdERvY3R5cGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkRvY3R5cGUnO1xuICAgIH1cbn1cblxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBTZWxmQ2xvc2luZ1RhZ3MsIFdoaXRlU3BhY2VzIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcblxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlUGFyc2VyIHtcbiAgcHVibGljIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgc291cmNlOiBzdHJpbmc7XG4gIHB1YmxpYyBub2RlczogTm9kZS5LTm9kZVtdO1xuXG4gIHB1YmxpYyBwYXJzZShzb3VyY2U6IHN0cmluZyk6IE5vZGUuS05vZGVbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLmxpbmUgPSAxO1xuICAgIHRoaXMuY29sID0gMTtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLm5vZGVzID0gW107XG5cbiAgICBjaGlsZHJlbih0aGlzLCB0aGlzLm5vZGVzKTtcbiAgICB0aGlzLnNvdXJjZSA9IFwiXCI7XG4gICAgcmV0dXJuIHRoaXMubm9kZXM7XG4gIH1cbn1cblxuZnVuY3Rpb24gbWF0Y2goY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgdGV4dDogc3RyaW5nKTogYm9vbGVhbiB7XG4gIGlmICghY2hlY2soY3Vyc29yLCB0ZXh0KSkgcmV0dXJuIGZhbHNlO1xuICBjdXJzb3IuY3VycmVudCArPSB0ZXh0Lmxlbmd0aDtcbiAgY3Vyc29yLmNvbCArPSB0ZXh0Lmxlbmd0aDtcbiAgcmV0dXJuIHRydWU7XG59XG5cbmZ1bmN0aW9uIGFkdmFuY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZz86IHN0cmluZyB8IHN0cmluZ1tdKTogdm9pZCB7XG4gIGlmIChlb2YoY3Vyc29yKSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG4gIH1cbiAgaWYgKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgY3Vyc29yLmxpbmUgKz0gMTtcbiAgICBjdXJzb3IuY29sID0gMDtcbiAgfVxuICBjdXJzb3IuY3VycmVudCsrO1xuICBjdXJzb3IuY29sKys7XG59XG5cbmZ1bmN0aW9uIGNoZWNrKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zdGFydHNXaXRoKHRleHQsIGN1cnNvci5jdXJyZW50KTtcbn1cblxuZnVuY3Rpb24gZW9mKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5jdXJyZW50ID49IGN1cnNvci5zb3VyY2UubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiBlcnJvcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogdW5rbm93biA9IHt9KTogbmV2ZXIge1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgY3Vyc29yKTtcbn1cblxuZnVuY3Rpb24gY2hpbGRyZW4oY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgbm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICB3aGlsZSAodHJ1ZSkge1xuICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICBpZiAoZW9mKGN1cnNvcikpIGJyZWFrO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPC9cIikpIHtcbiAgICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgbmFtZSkpIHtcbiAgICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgICBpZiAobWF0Y2goY3Vyc29yLCBcIj5cIikpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwhLS1cIikpIHVudGlsKGN1cnNvciwgXCItLT5cIik7XG4gICAgZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjwhZG9jdHlwZVwiKSB8fCBtYXRjaChjdXJzb3IsIFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodW50aWwoY3Vyc29yLCBcIj5cIikudHJpbSgpLCBjdXJzb3IubGluZSkpO1xuICAgIH0gZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjxcIikpIG5vZGVzLnB1c2goZWxlbWVudChjdXJzb3IpKTtcbiAgICBlbHNlIHRleHQoY3Vyc29yLCBub2Rlcyk7XG4gIH1cbiAgaWYgKG5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xufVxuXG5mdW5jdGlvbiBlbGVtZW50KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLktOb2RlIHtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICBjb25zdCBuYW1lID0gaWRlbnRpZmllcihjdXJzb3IsIFwiL1wiLCBcIj5cIik7XG4gIGlmICghbmFtZSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSk7XG4gIH1cblxuICBjb25zdCBhdHRycyA9IGF0dHJpYnV0ZXMoY3Vyc29yKTtcblxuICBjb25zdCBleHBsaWNpdCA9IG1hdGNoKGN1cnNvciwgXCIvPlwiKTtcbiAgY29uc3Qgc2VsZiA9IGV4cGxpY2l0IHx8IFNlbGZDbG9zaW5nVGFncy5pbmNsdWRlcyhuYW1lKTtcbiAgaWYgKCFleHBsaWNpdCAmJiAhbWF0Y2goY3Vyc29yLCBcIj5cIikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgfVxuICBjb25zdCBjb250ZW50czogTm9kZS5LTm9kZVtdID0gW107XG4gIGlmICghc2VsZikgY2hpbGRyZW4oY3Vyc29yLCBjb250ZW50cywgbmFtZSk7XG4gIHJldHVybiBuZXcgTm9kZS5FbGVtZW50KG5hbWUsIGF0dHJzLCBjb250ZW50cywgc2VsZiwgbGluZSk7XG59XG5cbmZ1bmN0aW9uIGF0dHJpYnV0ZXMoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IE5vZGUuQXR0cmlidXRlW10ge1xuICBjb25zdCBhdHRyaWJ1dGVzOiBOb2RlLkF0dHJpYnV0ZVtdID0gW107XG4gIHdoaWxlICghY2hlY2soY3Vyc29yLCBcIj5cIikgJiYgIWNoZWNrKGN1cnNvciwgXCIvPlwiKSAmJiAhZW9mKGN1cnNvcikpIHtcbiAgICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj1cIiwgXCI+XCIsIFwiLz5cIik7XG4gICAgaWYgKCFuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI9XCIpKSB7XG4gICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgICBjb25zdCBxdW90ZSA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCInXCIpIHx8IG1hdGNoKGN1cnNvciwgJ1wiJykpIHZhbHVlID0gdW50aWwoY3Vyc29yLCBxdW90ZSk7XG4gICAgICBlbHNlIHZhbHVlID0gaWRlbnRpZmllcihjdXJzb3IsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgIH1cbiAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIGRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICB9XG4gIHJldHVybiBhdHRyaWJ1dGVzO1xufVxuXG5mdW5jdGlvbiB0ZXh0KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10pIHtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICB3aGlsZSAoIWVvZihjdXJzb3IpICYmICFjaGVjayhjdXJzb3IsIFwiPFwiKSkge1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwie3tcIikpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQoY3Vyc29yLnNvdXJjZSwgY3Vyc29yLmN1cnJlbnQsIGN1cnNvcik7XG4gICAgICB3aGlsZSAoY3Vyc29yLmN1cnJlbnQgPCBlbmQgKyAyKSBhZHZhbmNlKGN1cnNvcik7XG4gICAgfSBlbHNlIGFkdmFuY2UoY3Vyc29yKTtcbiAgfVxuICBjb25zdCByYXcgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICBpZiAocmF3KSBub2Rlcy5wdXNoKG5ldyBOb2RlLlRleHQoZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSkpO1xufVxuXG5mdW5jdGlvbiBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXRleHQuaW5jbHVkZXMoXCImXCIpKSByZXR1cm4gdGV4dDtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgIC5yZXBsYWNlKC8mbHQ7L2csIFwiPFwiKVxuICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAucmVwbGFjZSgvJmFwb3M7L2csIFwiJ1wiKVxuICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2Rpbmdcbn1cblxuZnVuY3Rpb24gaXNTcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKSB7XG4gIHJldHVybiAoV2hpdGVTcGFjZXMgYXMgcmVhZG9ubHkgc3RyaW5nW10pLmluY2x1ZGVzKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdKTtcbn1cblxuZnVuY3Rpb24gd2hpdGVzcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogdm9pZCB7XG4gIHdoaWxlIChpc1NwYWNlKGN1cnNvcikpIGFkdmFuY2UoY3Vyc29yKTtcbn1cblxuLy8gVGhlIGZpcnN0IGRlbGltaXRlciB2YXJpZXMgYnkgY29udGV4dC4gQWxsIGlkZW50aWZpZXJzIGVuZCBhdCA+IG9yIC8+LlxuLy8gS2VlcCB0aGUgZnVsbCBsaXN0IGZvciB1bmZpbmlzaGVkLWlucHV0IGRpYWdub3N0aWNzLlxudHlwZSBEZWxpbWl0ZXJzID0gW1wiL1wiLCBcIj5cIl0gfCBbXCI9XCIsIFwiPlwiLCBcIi8+XCJdIHwgW1wiPlwiLCBcIi8+XCJdO1xuXG5mdW5jdGlvbiBpZGVudGlmaWVyKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIC4uLmNsb3Npbmc6IERlbGltaXRlcnMpOiBzdHJpbmcge1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghaXNTcGFjZShjdXJzb3IpKSB7XG4gICAgY29uc3QgYyA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgIGlmIChjID09PSBcIj5cIiB8fCBjID09PSBjbG9zaW5nWzBdIHx8IChjID09PSBcIi9cIiAmJiBjaGVjayhjdXJzb3IsIFwiLz5cIikpKSBicmVhaztcbiAgICBhZHZhbmNlKGN1cnNvciwgY2xvc2luZyk7XG4gIH1cbiAgY29uc3QgbmFtZSA9IGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50KS50cmltKCk7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgcmV0dXJuIG5hbWU7XG59XG5cbmZ1bmN0aW9uIHVudGlsKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghbWF0Y2goY3Vyc29yLCBjbG9zaW5nKSkgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQgLSBjbG9zaW5nLmxlbmd0aCk7XG59XG4iLCIvLy8gPHJlZmVyZW5jZSBsaWI9XCJlczIwMjEud2Vha3JlZlwiIC8+XG5cbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5cbmV4cG9ydCB0eXBlIEVycm9yUGhhc2UgPSAncmVuZGVyJyB8ICd3YXRjaGVyJyB8ICdldmVudCc7XG5cbmV4cG9ydCB0eXBlIEVycm9ySGFuZGxlckZuID0gKFxuICBlcnJvcjogRXJyb3IsXG4gIGNvbnRleHQ6IHsgY29tcG9uZW50PzogYW55OyBwaGFzZTogRXJyb3JQaGFzZSB9XG4pID0+IHZvaWQ7XG5cbmxldCBnbG9iYWxIYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IG51bGwgPSBudWxsO1xuXG5leHBvcnQgZnVuY3Rpb24gc2V0RXJyb3JIYW5kbGVyKGhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgdW5kZWZpbmVkKTogdm9pZCB7XG4gIGdsb2JhbEhhbmRsZXIgPSBoYW5kbGVyID8/IG51bGw7XG59XG5cbi8vIFRocm93biB2YWx1ZXMgbWF5IGxhY2sgYSBwcm90b3R5cGUgb3IgdGhyb3cgZHVyaW5nIGNvbnZlcnNpb24uXG5mdW5jdGlvbiBub3JtYWxpemUoZXJyb3I6IHVua25vd24pIHtcbiAgdHJ5IHsgcmV0dXJuIGVycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvciA6IG5ldyBFcnJvcihTdHJpbmcoZXJyb3IpKTsgfVxuICBjYXRjaCB7IHJldHVybiBuZXcgRXJyb3IoXCJVbmtub3duIGVycm9yXCIpOyB9XG59XG5cbnR5cGUgUmVwb3J0ID0gKGVycm9yOiB1bmtub3duKSA9PiB2b2lkO1xuLy8gQ29uc3VtZXJzIHRhcmdldGluZyBFUzIwMjAgbmVlZCBubyBhbWJpZW50IFdlYWtSZWYgZGVjbGFyYXRpb24uXG50eXBlIFJlZmVyZW5jZTxUPiA9IHsgZGVyZWYoKTogVCB8IHVuZGVmaW5lZCB9O1xuY29uc3QgaGFuZGxlcnMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtNYXA8b2JqZWN0LCBXZWFrTWFwPFJlZmVyZW5jZTxvYmplY3Q+LCBSZXBvcnQ+PigpO1xuXG5leHBvcnQgZnVuY3Rpb24gd2VhazxUIGV4dGVuZHMgb2JqZWN0Pihvd25lcjogVCk6IFJlZmVyZW5jZTxUPiB8IGZhbHNlIHtcbiAgcmV0dXJuIHR5cGVvZiBXZWFrUmVmICE9PSBcInVuZGVmaW5lZFwiICYmIG5ldyBXZWFrUmVmKG93bmVyKTtcbn1cblxuLy8gQSBwZW5kaW5nIHByb21pc2UgY2FuIG91dGxpdmUgYW4gZW50aXJlIGFwcC4gS2VlcCB0aGUgcmVwb3J0ZXIgYWxpdmUgb25seVxuLy8gd2hpbGUgYm90aCBpdHMgb3duZXIgYW5kIHRoaXMgcGFydGljdWxhciBwcm9taXNlIHJlYWN0aW9uIGFyZSByZWFjaGFibGUuXG5mdW5jdGlvbiByZWplY3QocmVmOiBSZWZlcmVuY2U8b2JqZWN0PiwgZXJyb3I6IHVua25vd24pIHtcbiAgY29uc3Qgb3duZXIgPSByZWYuZGVyZWYoKTtcbiAgaWYgKG93bmVyKSBoYW5kbGVycy5nZXQob3duZXIpPy5nZXQocmVmKT8uKGVycm9yKTtcbn1cblxuLy8gS2VlcCBhd2FpdCBpbiBpdHMgb3duIGZyYW1lIHNvIGEgc3VzcGVuZGVkIGNvbnRpbnVhdGlvbiBjYW5ub3QgcmV0YWluIHRoZVxuLy8gb3duZXIuIE5hdGl2ZSBhc3NpbWlsYXRpb24gYWxzbyBoYW5kbGVzIHRoZW5hYmxlcyB3aXRob3V0IHJlYWRpbmcgdGhlbiB0d2ljZS5cbmFzeW5jIGZ1bmN0aW9uIHNldHRsZShyZXN1bHQ6IHVua25vd24sIHJlcG9ydDogUmVwb3J0KSB7XG4gIHRyeSB7IGF3YWl0IHJlc3VsdDsgfSBjYXRjaCAoZXJyb3IpIHsgcmVwb3J0KGVycm9yKTsgfVxufVxuXG5mdW5jdGlvbiByZW5kZXJGYWlsdXJlKG93bmVyOiBvYmplY3QgfCB1bmRlZmluZWQsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlUmVzdWx0KHJlc3VsdDogdW5rbm93biwgb3duZXI/OiBvYmplY3QsIHJlcG9ydD86IFJlcG9ydCkge1xuICBpZiAoIXJlc3VsdCB8fCAodHlwZW9mIHJlc3VsdCAhPT0gXCJvYmplY3RcIiAmJiB0eXBlb2YgcmVzdWx0ICE9PSBcImZ1bmN0aW9uXCIpKSByZXR1cm47XG4gIC8vIEF2b2lkIHNjaGVkdWxpbmcgd29yayBmb3Igc3luY2hyb25vdXMgb2JqZWN0IHJlc3VsdHMuIEZvciBhIGN1c3RvbVxuICAvLyB0aGVuYWJsZSwgcmVhZCB0aGUgbWV0aG9kIG9uY2UgYW5kIGtlZXAgb25seSBpdHMgYWRvcHRlZCBwcm9taXNlLlxuICB0cnkge1xuICAgIGlmICghKHJlc3VsdCBpbnN0YW5jZW9mIFByb21pc2UpKSB7XG4gICAgICBjb25zdCB0aGVuID0gKHJlc3VsdCBhcyBQcm9taXNlTGlrZTx1bmtub3duPikudGhlbjtcbiAgICAgIGlmICh0eXBlb2YgdGhlbiAhPT0gXCJmdW5jdGlvblwiKSByZXR1cm47XG4gICAgICByZXN1bHQgPSBQcm9taXNlLnJlc29sdmUoeyB0aGVuOiBGdW5jdGlvbi5wcm90b3R5cGUuYmluZC5jYWxsKHRoZW4sIHJlc3VsdCkgfSk7XG4gICAgfVxuICB9IGNhdGNoIChlcnJvcikge1xuICAgIHJlc3VsdCA9IFByb21pc2UucmVqZWN0KGVycm9yKTtcbiAgfVxuICByZXBvcnQgPz89IHJlbmRlckZhaWx1cmUuYmluZChudWxsLCBvd25lcik7XG4gIGNvbnN0IHJlZiA9IG93bmVyICYmIHdlYWsob3duZXIpO1xuICBpZiAocmVmKSB7XG4gICAgbGV0IHBlbmRpbmcgPSBoYW5kbGVycy5nZXQob3duZXIpO1xuICAgIGlmICghcGVuZGluZykgaGFuZGxlcnMuc2V0KG93bmVyLCBwZW5kaW5nID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgcGVuZGluZy5zZXQocmVmLCByZXBvcnQpO1xuICAgIC8vIEEgY2xvc3VyZSBoZXJlIGNhbiBjYXB0dXJlIG93bmVyIGFmdGVyIG1pbmlmaWVyIGlubGluaW5nLlxuICAgIHJlcG9ydCA9IHJlamVjdC5iaW5kKG51bGwsIHJlZik7XG4gIH1cbiAgdm9pZCBzZXR0bGUocmVzdWx0LCByZXBvcnQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcnVuVGFzayhpbnN0YW5jZTogQ29tcG9uZW50IHwgdW5kZWZpbmVkLCB0YXNrOiAoKCkgPT4gdm9pZCkgfCBcIm9uQ2hhbmdlc1wiIHwgXCJvblJlbmRlclwiIHwgXCJvbkRlc3Ryb3lcIikge1xuICB0cnkge1xuICAgIG9ic2VydmVSZXN1bHQodHlwZW9mIHRhc2sgPT09IFwiZnVuY3Rpb25cIiA/IHRhc2soKSA6IGluc3RhbmNlW3Rhc2tdPy4oKSwgaW5zdGFuY2UpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhbmRsZUVycm9yKGVycm9yOiB1bmtub3duLCBwaGFzZTogRXJyb3JQaGFzZSwgY29tcG9uZW50PzogYW55KTogdm9pZCB7XG4gIGNvbnN0IGVyciA9IG5vcm1hbGl6ZShlcnJvcik7XG4gIGNvbnN0IGxvZyA9ICgpID0+IHtcbiAgICB0cnkgeyBjb25zb2xlLmVycm9yKGBbS2FzcGVyXSBFcnJvciBkdXJpbmcgJHtwaGFzZX06YCwgZXJyKTsgfVxuICAgIGNhdGNoIHsgLyogYSBicm9rZW4gbG9nZ2VyIG11c3Qgbm90IGludGVycnVwdCBvdGhlciBhcHBsaWNhdGlvbnMgKi8gfVxuICB9O1xuICBjb25zdCBmYWxsYmFjayA9ICgpID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaGFuZGxlciA9IGNvbXBvbmVudD8udHJhbnNwaWxlcj8ub25FcnJvciA/PyBnbG9iYWxIYW5kbGVyO1xuICAgICAgaWYgKGhhbmRsZXIpIHJldHVybiBvYnNlcnZlUmVzdWx0KGhhbmRsZXIoZXJyLCB7IGNvbXBvbmVudDogY29tcG9uZW50LCBwaGFzZTogcGhhc2UgfSksIGNvbXBvbmVudCwgbG9nKTtcbiAgICB9IGNhdGNoIHsgLyogbG9nIHRoZSBvcmlnaW5hbCBmYWlsdXJlICovIH1cbiAgICBsb2coKTtcbiAgfTtcbiAgdHJ5IHtcbiAgICBjb25zdCBsb2NhbCA9IGNvbXBvbmVudD8ub25FcnJvcjtcbiAgICBpZiAodHlwZW9mIGxvY2FsID09PSBcImZ1bmN0aW9uXCIpIHJldHVybiBvYnNlcnZlUmVzdWx0KFJlZmxlY3QuYXBwbHkobG9jYWwsIGNvbXBvbmVudCwgW2VyciwgcGhhc2VdKSwgY29tcG9uZW50LCBmYWxsYmFjayk7XG4gIH0gY2F0Y2ggeyAvKiB0cnkgdGhlIGFwcGxpY2F0aW9uIGhhbmRsZXIgKi8gfVxuICBmYWxsYmFjaygpO1xufVxuIiwiLy8gVjggbWF5IGtlZXAgZXZlcnkgcmVjZWl2ZXIgb24gdGhlIGNhbGwgc3RhY2sgcmVhY2hhYmxlIHZpYSBzaWduYWwucmVhc29uLlxuLy8gUmVzb2x2ZSB0aGUgbGF6eSBzdGFjayBiZWZvcmUgc2hhcmluZyBhIGZyZXNoIGNhbmNlbGxhdGlvbiB3aXRoIGxpc3RlbmVycy5cbmV4cG9ydCBmdW5jdGlvbiBhYm9ydE93bmVyKG93bmVyPzogQWJvcnRDb250cm9sbGVyKSB7XG4gIGlmICghb3duZXIpIHJldHVybjtcbiAgY29uc3QgcmVhc29uID0gbmV3IERPTUV4Y2VwdGlvbihcIk9wZXJhdGlvbiBhYm9ydGVkXCIsIFwiQWJvcnRFcnJvclwiKTtcbiAgdHJ5IHsgdm9pZCByZWFzb24uc3RhY2s7IH0gY2F0Y2ggeyAvKiBjdXN0b20gc3RhY2sgZm9ybWF0dGVyICovIH1cbiAgb3duZXIuYWJvcnQocmVhc29uKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9uQWJvcnQoc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCwgc3RvcDogKCkgPT4gdm9pZCkge1xuICBpZiAoc2lnbmFsPy5hYm9ydGVkKSBzdG9wKCk7XG4gIGVsc2Ugc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xufVxuIiwiaW1wb3J0IHsgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBMaXN0ZW5lciA9ICgpID0+IHZvaWQ7XG4vLyBUaGUgc2FtZSBjYWxsYWJsZSBvd25zIGl0cyByZWFkIGN1cnNvciwgZGVwZW5kZW5jaWVzIGFuZCBxdWV1ZSBlbnRyeS5cbnR5cGUgU3Vic2NyaWJlciA9IExpc3RlbmVyICYge1xuICBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55PjtcbiAgLy8gVW5kZWZpbmVkIG1lYW5zIGlkbGUuIE51bGwgcXVldWVzIGEgcnVuIHdpdGggbm8gaW5jb21pbmcgd3JpdGUuXG4gIGNhdXNlPzogV3JpdGUgfCBudWxsO1xuICBjdXJzb3I/OiBudW1iZXI7XG4gIGRlcHM/OiBTaWduYWw8YW55PltdO1xuICBzdG9wcGVkPzogYm9vbGVhbjtcbiAgcnVubmluZz86IGJvb2xlYW47XG59O1xuXG5leHBvcnQgZnVuY3Rpb24gaXNRdWV1ZWQocnVuPzogU3Vic2NyaWJlcikge1xuICByZXR1cm4gcnVuPy5jYXVzZSAhPT0gdW5kZWZpbmVkO1xufVxuXG5sZXQgYWN0aXZlRWZmZWN0OiBTdWJzY3JpYmVyIHwgdW5kZWZpbmVkO1xuXG4vLyBBIHN0cnVjdHVyYWwgcmVuZGVyIG1heSBiZSBjYW5jZWxlZC4gTGVhdmUgdGhlIGN1cnJlbnQgYmluZGluZydzXG4vLyBzdWJzY3JpcHRpb25zIGludGFjdCB1bnRpbCBpdCBpcyBhY3R1YWxseSByZWZyZXNoZWQgb3IgZGlzcG9zZWQuXG5leHBvcnQgZnVuY3Rpb24gcmV0YWluRGVwZW5kZW5jaWVzKCkge1xuICBpZiAoYWN0aXZlRWZmZWN0KSBhY3RpdmVFZmZlY3QuY3Vyc29yID0gYWN0aXZlRWZmZWN0LmRlcHMubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiB0cmltKG9ic2VydmVyOiBTdWJzY3JpYmVyLCBsZW5ndGg6IG51bWJlcikge1xuICB3aGlsZSAob2JzZXJ2ZXIuZGVwcy5sZW5ndGggPiBsZW5ndGgpIG9ic2VydmVyLmRlcHMucG9wKCkhLnVuc3Vic2NyaWJlKG9ic2VydmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHVudHJhY2tlZDxUPihmbjogKCkgPT4gVCk6IFQge1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcmV0dXJuIGZuKCk7IH0gZmluYWxseSB7IGFjdGl2ZUVmZmVjdCA9IHBhcmVudDsgfVxufVxuXG5sZXQgYmF0Y2hEZXB0aCA9IDA7XG5sZXQgZmx1c2hpbmcgPSBmYWxzZTtcbmNvbnN0IGNvbXB1dGVkUXVldWU6IENvbXB1dGVkU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGdlbmVyYXRpb24gPSAxO1xubGV0IG1hcmtJbmRleCA9IDA7XG4vLyBOb256ZXJvIHdoaWxlIHJlZnJlc2hpbmcgZGVyaXZlZCBjYWxsYmFja3MuIE5lc3RlZCByZWFkcyBwdWxsIGltbWVkaWF0ZWx5LlxubGV0IG5lc3RpbmcgPSAwO1xubGV0IGxpbWl0OiBFcnJvciB8IHVuZGVmaW5lZDtcbmxldCBzZXR0bGVtZW50ID0gMDtcbi8vIERpcmVjdCByZWFkcyBjYW4gdGhyb3cgaW1tZWRpYXRlbHkuIFN1cmZhY2UgdGhlIGZpcnN0IHF1ZXVlZCBmYWlsdXJlIGFmdGVyXG4vLyBhbGwgb3RoZXIgc3Vic2NyaWJlcnMgaGF2ZSBoYWQgYSBjaGFuY2UgdG8gcnVuLlxubGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbmNvbnN0IGVmZmVjdHM6IFN1YnNjcmliZXJbXSA9IFtdO1xuY29uc3Qgbm90aWZpY2F0aW9uczogTGlzdGVuZXJbXSA9IFtdO1xuLy8gUHVyZSBjb21wdXRlZCBwcm9wYWdhdGlvbiBwYXNzZXMgdGhlIGluY29taW5nIGxpbmsgdGhyb3VnaCB1bmNoYW5nZWQuXG4vLyBDb3VudCBlYWNoIGRlc3RpbmF0aW9uIG9uY2UgcGVyIHJ1biwga2VlcGluZyBpbmRpdmlkdWFsIG5vdGlmaWNhdGlvbnMgZGlzdGluY3QuXG50eXBlIFdyaXRlID0geyB0YXJnZXQ6IFNpZ25hbDxhbnk+OyBwYXJlbnQ6IFdyaXRlIHwgbnVsbDsgcmVwbGF5cz86IG51bWJlciB9O1xubGV0IGNhdXNlOiBXcml0ZSB8IG51bGwgPSBudWxsO1xubGV0IGRlc3RpbmF0aW9uczogKFdyaXRlICYgeyBvdGhlcnM/OiBTZXQ8U2lnbmFsPGFueT4+IH0pIHwgdW5kZWZpbmVkO1xudHlwZSBBbmNlc3RyeSA9IFdlYWtTZXQ8V3JpdGU+O1xubGV0IHJ1bnM6IE1hcDxTaWduYWw8YW55PiwgbnVtYmVyIHwgQW5jZXN0cnk+IHwgdW5kZWZpbmVkO1xubGV0IHdhdGNoZXI6IFdhdGNoZXI8YW55PiB8IHVuZGVmaW5lZDtcbmxldCBibG9ja2VkOiBNYXA8V2F0Y2hlcjxhbnk+LCBXcml0ZT4gfCB1bmRlZmluZWQ7XG5cbmZ1bmN0aW9uIGZpcnN0V3JpdGUodGFyZ2V0OiBTaWduYWw8YW55PiwgbGluazogV3JpdGUgfCBudWxsLCBoaXN0b3J5PzogQW5jZXN0cnkpIHtcbiAgLy8gQSBtaXNzIHJ1bGVzIG91dCBldmVyeSBhbmNlc3RvciB2aXNpdGVkLiBDYWNoZSBqdXN0IHRoZSBtaWRwb2ludCBzb1xuICAvLyBzaWJsaW5nIHJlbGF5cyBzaGFyZSBwcm9ncmVzcyB3aXRob3V0IHJldGFpbmluZyB0aGUgZW50aXJlIHBhdGguXG4gIGxldCBmaXJzdDogV3JpdGUgfCB1bmRlZmluZWQ7XG4gIGxldCBtaWRkbGUgPSBsaW5rLCBzdGVwID0gZmFsc2U7XG4gIGZvciAoOyBsaW5rICYmICFoaXN0b3J5Py5oYXMobGluayk7IGxpbmsgPSBsaW5rLnBhcmVudCkge1xuICAgIGlmIChsaW5rLnRhcmdldCA9PT0gdGFyZ2V0KSBmaXJzdCA9IGxpbms7XG4gICAgaWYgKHN0ZXApIG1pZGRsZSA9IG1pZGRsZS5wYXJlbnQ7XG4gICAgc3RlcCA9ICFzdGVwO1xuICB9XG4gIGlmICghZmlyc3QpIGhpc3Rvcnk/LmFkZChtaWRkbGUpO1xuICByZXR1cm4gZmlyc3Q7XG59XG5cbmZ1bmN0aW9uIHRyYWNlV3JpdGUodGFyZ2V0OiBTaWduYWw8YW55Pikge1xuICBpZiAoIWZsdXNoaW5nICYmICFuZXN0aW5nKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgbGluazogV3JpdGUgPSB7IHRhcmdldDogdGFyZ2V0LCBwYXJlbnQ6IGNhdXNlIH07XG4gIGlmICghY2F1c2UgfHwgZGVzdGluYXRpb25zPy50YXJnZXQgPT09IHRhcmdldCB8fCBkZXN0aW5hdGlvbnM/Lm90aGVycz8uaGFzKHRhcmdldCkpIHJldHVybiBsaW5rO1xuICBydW5zID8/PSBuZXcgTWFwKCk7XG4gIGNvbnN0IGhpc3RvcnkgPSBydW5zLmdldCh0YXJnZXQpID8/IDA7XG4gIC8vIE9ubHkgY2hlY2sgYW5jZXN0cnkgb25jZSBhIHNpZ25hbCBpcyB3cml0dGVuIGZyZXF1ZW50bHkgaW4gdGhpcyBmbHVzaC5cbiAgaWYgKHR5cGVvZiBoaXN0b3J5ID09PSBcIm51bWJlclwiKSB7XG4gICAgcnVucy5zZXQodGFyZ2V0LCBoaXN0b3J5IDwgOTkgPyBoaXN0b3J5ICsgMSA6IG5ldyBXZWFrU2V0KCkpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGZpcnN0ID0gZmlyc3RXcml0ZSh0YXJnZXQsIGNhdXNlLCBoaXN0b3J5KTtcbiAgICBpZiAoZmlyc3QgJiYgKGZpcnN0LnJlcGxheXMgPSAoZmlyc3QucmVwbGF5cyA/PyAwKSArIDEpID49IDEwMCkge1xuICAgICAgaWYgKHdhdGNoZXIpIChibG9ja2VkID8/PSBuZXcgTWFwKCkpLnNldCh3YXRjaGVyLCBmaXJzdCk7XG4gICAgICB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBzaWduYWwgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgIH1cbiAgfVxuICBpZiAoIWRlc3RpbmF0aW9ucykgZGVzdGluYXRpb25zID0gbGluaztcbiAgZWxzZSAoZGVzdGluYXRpb25zLm90aGVycyA/Pz0gbmV3IFNldCgpKS5hZGQodGFyZ2V0KTtcbiAgcmV0dXJuIGxpbms7XG59XG5cbi8vIEJvdGggYW4gZWZmZWN0IGFuZCB0aGUgb2JzZXJ2ZXIgYmVoaW5kIGEgY29tcHV0ZWQgb3duIHRoZWlyIHF1ZXVlZCB3cml0ZS5cbi8vIENsZWFyIGl0IGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN1YnNlcXVlbnQgY2hhbmdlIGNhbiBlbnF1ZXVlIGFub3RoZXIgcnVuLlxuZnVuY3Rpb24gZGlzcGF0Y2gocnVuOiBTdWJzY3JpYmVyKSB7XG4gIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gIGNhdXNlID0gcnVuLmNhdXNlITtcbiAgcnVuLmNhdXNlID0gdW5kZWZpbmVkO1xuICB0cnkgeyBydW4oKTsgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICB9XG59XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICBpZiAoYmF0Y2hEZXB0aCB8fCBmbHVzaGluZykgcmV0dXJuO1xuICBmbHVzaGluZyA9IHRydWU7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICBsZXQgZWZmZWN0SW5kZXggPSAwLCBpbmRleCA9IDA7XG4gIHRyeSB7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkgQ29tcHV0ZWRTaWduYWwuc2V0dGxlKCk7XG4gICAgICBpZiAoZWZmZWN0SW5kZXggPCBlZmZlY3RzLmxlbmd0aCkge1xuICAgICAgICBkaXNwYXRjaChlZmZlY3RzW2VmZmVjdEluZGV4KytdKTtcbiAgICAgIH0gZWxzZSBpZiAoaW5kZXggPCBub3RpZmljYXRpb25zLmxlbmd0aCkge1xuICAgICAgICB0cnkgeyBub3RpZmljYXRpb25zW2luZGV4KytdKCk7IH0gY2F0Y2ggKGVycm9yKSB7IHdhdGNoZXJFcnJvcihlcnJvcik7IH1cbiAgICAgIH0gZWxzZSBicmVhaztcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgY2F1c2UgPSBudWxsO1xuICAgIHdhdGNoZXIgPSBkZXN0aW5hdGlvbnMgPSBydW5zID0gYmxvY2tlZCA9IHVuZGVmaW5lZDtcbiAgICBlZmZlY3RzLmxlbmd0aCA9IG5vdGlmaWNhdGlvbnMubGVuZ3RoID0gMDtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG5mdW5jdGlvbiB3YXRjaGVyRXJyb3IoZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiKTtcbn1cblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxPcHRpb25zIHtcbiAgc2lnbmFsPzogQWJvcnRTaWduYWw7XG59XG5cbmV4cG9ydCBjbGFzcyBTaWduYWw8VD4ge1xuICBwcm90ZWN0ZWQgX3ZhbHVlOiBUO1xuICBwcml2YXRlIHN1YnNjcmliZXJzOiBNYXA8U3Vic2NyaWJlciwgbnVtYmVyPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSB3YXRjaGVycz86IFNldDxXYXRjaGVyPFQ+PjtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsVmFsdWU6IFQpIHtcbiAgICB0aGlzLl92YWx1ZSA9IGluaXRpYWxWYWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0cmFjaygpIHtcbiAgICBjb25zdCBvYnNlcnZlciA9IGFjdGl2ZUVmZmVjdDtcbiAgICBpZiAoIW9ic2VydmVyIHx8IG9ic2VydmVyLnN0b3BwZWQpIHJldHVybjtcbiAgICAvLyBNb3N0IHJ1bnMgcmVhZCB0aGUgc2FtZSBzaWduYWxzIGluIG9yZGVyLiBLZWVwIHRoYXQgcHJlZml4IHN1YnNjcmliZWRcbiAgICAvLyBhbmQgb25seSByZXBsYWNlIHRoZSB0YWlsIHdoZW4gYSBicmFuY2ggY2hhbmdlcy5cbiAgICBpZiAob2JzZXJ2ZXIuZGVwc1tvYnNlcnZlci5jdXJzb3JdICE9PSB0aGlzKSB7XG4gICAgICBjb25zdCBpbmRleCA9IHRoaXMuc3Vic2NyaWJlcnM/LmdldChvYnNlcnZlcik7XG4gICAgICBpZiAoaW5kZXggIT09IHVuZGVmaW5lZCAmJiBpbmRleCA8IG9ic2VydmVyLmN1cnNvcikgcmV0dXJuO1xuICAgICAgLy8gQSBzaW5nbGUgZGVwZW5kZW5jeSBpcyBjb21tb24uIFN0YXJ0IHdpdGggb25lIHNsb3QgYW5kIHJldXNlIHRoZVxuICAgICAgLy8gc2FtZSBhcnJheSB3aGVuIGxhdGVyIHJ1bnMgY2hhbmdlIHRoZSBmaXJzdCBkZXBlbmRlbmN5LlxuICAgICAgaWYgKCFvYnNlcnZlci5kZXBzLmxlbmd0aCkgb2JzZXJ2ZXIuZGVwcyA9IFt0aGlzXTtcbiAgICAgIGVsc2Uge1xuICAgICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgICAgICBvYnNlcnZlci5kZXBzLnB1c2godGhpcyk7XG4gICAgICB9XG4gICAgICAodGhpcy5zdWJzY3JpYmVycyA/Pz0gbmV3IE1hcCgpKS5zZXQob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICAgIG9ic2VydmVyLmN1cnNvcisrO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIHRoaXMudHJhY2soKTtcbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgbm90aWZ5KG1hcmtPbmx5ID0gZmFsc2UsIHNvdXJjZSA9IGNhdXNlKSB7XG4gICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBbc3ViLCBpbmRleF0gb2YgdGhpcy5zdWJzY3JpYmVycykge1xuICAgICAgLy8gRHVyaW5nIGV2YWx1YXRpb24gb25seSB0aGUgYWxyZWFkeS1yZWFkIHByZWZpeCBpcyBsaXZlLiBUaGlzIGFsc29cbiAgICAgIC8vIGFwcGxpZXMgd2hlbiBhIG5lc3RlZCBvYnNlcnZlciBpcyBydW5uaW5nIG9uIGJlaGFsZiBvZiBpdHMgcGFyZW50LlxuICAgICAgaWYgKGluZGV4ID49IHN1Yi5jdXJzb3IpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IHN1Yi5kZXJpdmVkO1xuICAgICAgaWYgKG1hcmtPbmx5KSB7XG4gICAgICAgIGlmICghaXRlbSB8fCBpdGVtLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgY29udGludWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoaXNRdWV1ZWQoc3ViKSkgY29udGludWU7XG4gICAgICAgIHN1Yi5jYXVzZSA9IHNvdXJjZTtcbiAgICAgIH1cbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGVmZmVjdHMucHVzaChzdWIpO1xuICAgIH1cbiAgfVxuXG4gIHNldCB2YWx1ZShuZXdWYWx1ZTogVCkge1xuICAgIGlmICh0aGlzLl92YWx1ZSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgIGlmICghdGhpcy5zdWJzY3JpYmVycyAmJiAhdGhpcy53YXRjaGVycykge1xuICAgICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgc291cmNlID0gY2F1c2U7XG4gICAgICBpZiAodGhpcy53cml0YWJsZSkge1xuICAgICAgICBpZiAoYWN0aXZlRWZmZWN0Py5kZXJpdmVkICYmICh0aGlzLnN1YnNjcmliZXJzPy5nZXQoYWN0aXZlRWZmZWN0KSA/PyBJbmZpbml0eSkgPCBhY3RpdmVFZmZlY3QuY3Vyc29yKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICB9XG4gICAgICAgIHNvdXJjZSA9IHRyYWNlV3JpdGUodGhpcyk7XG4gICAgICAgIGlmICghc291cmNlICYmIHRoaXMud2F0Y2hlcnMpIHNvdXJjZSA9IHsgdGFyZ2V0OiB0aGlzLCBwYXJlbnQ6IG51bGwgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFZhbHVlID0gdGhpcy5fdmFsdWU7XG4gICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgdGhpcy5ub3RpZnkoZmFsc2UsIHNvdXJjZSk7XG4gICAgICBpZiAodGhpcy53YXRjaGVycykgZm9yIChjb25zdCBmbiBvZiB0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIG5vdGlmaWNhdGlvbnMucHVzaCgoKSA9PiB7XG4gICAgICAgICAgY29uc3QgbG9vcCA9IGJsb2NrZWQ/LmdldChmbik7XG4gICAgICAgICAgaWYgKGxvb3AgJiYgZmlyc3RXcml0ZShsb29wLnRhcmdldCwgc291cmNlKSA9PT0gbG9vcCkgcmV0dXJuO1xuICAgICAgICAgIHdhdGNoZXIgPSBmbjtcbiAgICAgICAgICBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgICAgZm4obmV3VmFsdWUsIG9sZFZhbHVlKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmbHVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIG9uQ2hhbmdlKGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICAgIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgICAvLyBSZXRhaW5pbmcgYSBzdG9wcGVkIGhhbmRsZSBtdXN0IG5vdCBwaW4gdGhlIHNpZ25hbCBvciBjYWxsYmFjay5cbiAgICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXRoaXMtYWxpYXMgLS0gY2xlYXIgdGhlIHJlZmVyZW5jZSBvbiBzdG9wXG4gICAgbGV0IHNvdXJjZTogdGhpcyB8IHVuZGVmaW5lZCA9IHRoaXM7XG4gICAgY29uc3Qgd2F0Y2g6IFdhdGNoZXI8VD4gPSAodmFsdWUsIG9sZCkgPT4ge1xuICAgICAgLy8gQSBxdWV1ZWQgd2F0Y2hlciBjYW4gb3V0bGl2ZSBzdG9wKCkgb3IgcnVuIGJlZm9yZSBpdHMgYWJvcnQgbGlzdGVuZXIuXG4gICAgICBpZiAoc291cmNlICYmICFhYm9ydD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChmbih2YWx1ZSwgb2xkKSwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgIH07XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFzb3VyY2UpIHJldHVybjtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgICAgc291cmNlID0gZm4gPSBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgICB9O1xuICAgIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgcnVuOiBTdWJzY3JpYmVyO1xuICBtYXJrZWQgPSAwO1xuICBwcml2YXRlIHBhc3M/OiBudW1iZXI7XG4gIHByaXZhdGUgZmFpbHVyZT86IHsgZXJyb3I6IHVua25vd247IHBhc3M6IG51bWJlciB9O1xuXG4gIGNvbnN0cnVjdG9yKGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICAgIHN1cGVyKHVuZGVmaW5lZCBhcyBUKTtcbiAgICBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwsIHRoaXMpO1xuICB9XG5cbiAgY29tcHV0ZShmbjogKCkgPT4gVCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAvLyBBIGNhdWdodCByZWN1cnNpdmUgcmVhZCBjYW4gZmVlZCBhIGxvb3Agb2YgZmFsbGJhY2sgdmFsdWVzLlxuICAgICAgLy8gQ2hlY2sgdGhlIGxpdmUgZ3JhcGggb25seSB3aGVuIGEgbm9kZSB3b3VsZCBwdWJsaXNoIHR3aWNlLlxuICAgICAgaWYgKHRoaXMucGFzcyA9PT0gc2V0dGxlbWVudCkgdGhpcy5pbnB1dHModHJ1ZSk7XG4gICAgICB0aGlzLnBhc3MgPSBzZXR0bGVtZW50O1xuICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgaWYgKHRoaXMuZmFpbHVyZSAmJiBuZXh0ID09PSB0aGlzLl92YWx1ZSkgdGhpcy5ub3RpZnkoKTtcbiAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgIGlmICghbGltaXQgJiYgdGhpcy5mYWlsdXJlPy5wYXNzICE9PSBzZXR0bGVtZW50KSB0aGlzLm5vdGlmeSgpO1xuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQgPz8gZXJyb3IsIHBhc3M6IGxpbWl0ID8gLTEgOiBzZXR0bGVtZW50IH07XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gUHVsbCBvbmx5IG1hcmtlZCBpbnB1dHMgZHVyaW5nIGEgYmF0Y2guIEZvciBhIGN5Y2xlIGNoZWNrLCBmb2xsb3dcbiAgLy8gYWxsIGN1cnJlbnQgcmVhZHMgYW5kIGlnbm9yZSB0aGUgdW50cmltbWVkIHRhaWwgb2Ygb2xkZXIgZGVwZW5kZW5jaWVzLlxuICBwcml2YXRlIGlucHV0cyhjaGVja0N5Y2xlPzogYm9vbGVhbikge1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+KFt0aGlzXSk7XG4gICAgZm9yIChjb25zdCB7IHJ1biB9IG9mIHNlZW4pIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcnVuLmN1cnNvcjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gcnVuLmRlcHNbaV07XG4gICAgICAgIGlmIChjaGVja0N5Y2xlICYmIGlucHV0ID09PSB0aGlzKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsICYmIChjaGVja0N5Y2xlIHx8IGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikpIHNlZW4uYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHNlZW47XG4gIH1cblxuICAvLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4gIC8vIGVmZmVjdHMgb3Igd2F0Y2hlcnMuIEl0ZXJhdGlvbiBpbmNsdWRlcyBuZXcgd29yayBhcHBlbmRlZCBieSBlYXJsaWVyIGl0ZW1zLlxuICBzdGF0aWMgc2V0dGxlKHRhcmdldD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm5vdGlmeSh0cnVlKTtcbiAgICAvLyBBbiBleHBsaWNpdCByZWFkIGluc2lkZSBhIGJhdGNoIHNob3VsZCBub3QgZXhwb3NlIGludGVybWVkaWF0ZSB2YWx1ZXNcbiAgICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBjb25zdCBuZWVkZWQgPSB0YXJnZXQ/LmlucHV0cygpO1xuICAgIHNldHRsZW1lbnQrKztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgY29tcHV0ZWRRdWV1ZSkge1xuICAgICAgaWYgKCFpc1F1ZXVlZChpdGVtLnJ1bikgfHwgKG5lZWRlZCAmJiAhbmVlZGVkLmhhcyhpdGVtKSkpIGNvbnRpbnVlO1xuICAgICAgaXRlbS5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0KSB7XG4gICAgICBtYXJrSW5kZXggPSBjb21wdXRlZFF1ZXVlLmxlbmd0aCA9IDA7XG4gICAgICBnZW5lcmF0aW9uKys7XG4gICAgfVxuICB9XG5cbiAgLy8gV2FsayBwb3RlbnRpYWxseSBzdGFsZSBpbnB1dHMgd2l0aG91dCB1c2luZyB0aGUgSmF2YVNjcmlwdCBjYWxsIHN0YWNrLlxuICAvLyBBcyBzb29uIGFzIGFuIGlucHV0IGNoYW5nZXMsIHJ1biB0aGUgY2FsbGJhY2suIEl0cyBuZXcgYnJhbmNoIGRlY2lkZXNcbiAgLy8gd2hpY2ggZWRnZXMgYXJlIHN0aWxsIGxpdmUgYW5kIHdoZXRoZXIgdGhlcmUgaXMgYSByZWFsIGN5Y2xlLlxuICBwcml2YXRlIHZhbGlkYXRlKCkge1xuICAgIGNvbnN0IHBhdGggPSBbeyBub2RlOiB0aGlzIGFzIENvbXB1dGVkU2lnbmFsPGFueT4sIGluZGV4OiAwIH1dO1xuICAgIHdoaWxlIChwYXRoLmxlbmd0aCkge1xuICAgICAgY29uc3QgZnJhbWUgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBub2RlID0gZnJhbWUubm9kZTtcbiAgICAgIGlmICghaXNRdWV1ZWQobm9kZS5ydW4pICYmIGZyYW1lLmluZGV4IDwgbm9kZS5ydW4uZGVwcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLnJ1bi5kZXBzW2ZyYW1lLmluZGV4KytdO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCkge1xuICAgICAgICAgIGlmIChpbnB1dC5ydW4ucnVubmluZykgbm9kZS5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgICAgIGVsc2UgaWYgKGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikge1xuICAgICAgICAgICAgaW5wdXQubWFya2VkID0gMDtcbiAgICAgICAgICAgIHBhdGgucHVzaCh7IG5vZGU6IGlucHV0LCBpbmRleDogMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwYXRoLnBvcCgpO1xuICAgICAgY29uc3QgcGFyZW50ID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdPy5ub2RlO1xuICAgICAgaWYgKHBhcmVudCAmJiBpc1F1ZXVlZChub2RlLnJ1bikpIHtcbiAgICAgICAgLy8gVGhlIGRlcGVuZGVudCBtYXkgY2F0Y2ggYW5kIHJlY292ZXIgZnJvbSB0aGlzIGZhaWxlZCByZWFkLlxuICAgICAgICBub2RlLnJlZnJlc2goKTtcbiAgICAgICAgaWYgKG5vZGUuZmFpbHVyZSAmJiAhaXNRdWV1ZWQocGFyZW50LnJ1bikpIHBhcmVudC5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2goKSB7XG4gICAgY29uc3QgcnVuID0gdGhpcy5ydW47XG4gICAgaWYgKCFpc1F1ZXVlZChydW4pKSB7XG4gICAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgICB0aGlzLnZhbGlkYXRlKCk7XG4gICAgICBpZiAoIWlzUXVldWVkKHJ1bikpIHJldHVybjtcbiAgICB9XG4gICAgLy8gTmV3IGJyYW5jaGVzIGNhbiBvbmx5IGJlIGRpc2NvdmVyZWQgaW5zaWRlIHVzZXIgY2FsbGJhY2tzLiBLZWVwIHRoZVxuICAgIC8vIG5leHQgbm9kZSBxdWV1ZWQgaWYgYSBuZXN0ZWQgcHVsbCBhcHByb2FjaGVzIG5hdGl2ZSBzdGFjayBsaW1pdHMuXG4gICAgaWYgKG5lc3RpbmcgPj0gNTEyKSB7XG4gICAgICBjb25zdCBlcnJvciA9IGxpbWl0ID0gRXJyb3IoXCJOZXN0ZWQgY29tcHV0ZWQgcmVhZCBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIC8vIFJldHJ5IGZhaWxlZCByZWFkZXJzIGV2ZW4gaWYgdGhpcyBpbnB1dCBzZXR0bGVzIHRvIHRoZSBzYW1lIHZhbHVlLlxuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IC0xIH07XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubWFya2VkID0gMDtcbiAgICBjb25zdCBwcmV2aW91cyA9IGNhdXNlLCBwcmV2aW91c1dhdGNoZXIgPSB3YXRjaGVyO1xuICAgIGNvbnN0IHByZXZpb3VzRGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xuICAgIG5lc3RpbmcrKztcbiAgICB0cnkge1xuICAgICAgZGlzcGF0Y2gocnVuKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgbmVzdGluZy0tO1xuICAgICAgaWYgKCFuZXN0aW5nKSBsaW1pdCA9IHVuZGVmaW5lZDtcbiAgICAgIGNhdXNlID0gcHJldmlvdXM7XG4gICAgICB3YXRjaGVyID0gcHJldmlvdXNXYXRjaGVyO1xuICAgICAgZGVzdGluYXRpb25zID0gcHJldmlvdXNEZXN0aW5hdGlvbnM7XG4gICAgfVxuICB9XG5cbiAgcGVlaygpOiBUIHtcbiAgICBpZiAodGhpcy5ydW4ucnVubmluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFuZXN0aW5nKSBDb21wdXRlZFNpZ25hbC5zZXR0bGUodGhpcyk7XG4gICAgICBlbHNlIGlmICh0aGlzLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgdGhpcy5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhaWx1cmUpIHtcbiAgICAgIGlmIChuZXN0aW5nICYmIHRoaXMuZmFpbHVyZS5wYXNzIDwgMCkgbGltaXQgPSB0aGlzLmZhaWx1cmUuZXJyb3IgYXMgRXJyb3I7XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICAvLyBUcmFjayBhZnRlciBwdWxsaW5nLCBpbmNsdWRpbmcgZmFpbGVkIHJlYWRzIHRoYXQgbWF5IGxhdGVyIHJlY292ZXIuXG4gICAgdHJ5IHsgcmV0dXJuIHRoaXMucGVlaygpOyB9IGZpbmFsbHkgeyB0aGlzLnRyYWNrKCk7IH1cbiAgfVxuXG4gIHNldCB2YWx1ZShfdjogVCkge1xuICAgIC8vIENvbXB1dGVkIHNpZ25hbHMgYXJlIHJlYWQtb25seSBmcm9tIG91dHNpZGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZWZmZWN0KGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIG9ic2VydmUoZm4sIG9wdGlvbnM/LnNpZ25hbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlKGZuOiBMaXN0ZW5lciwgYWJvcnQ/OiBBYm9ydFNpZ25hbCwgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgY29uc3Qgb2JzZXJ2ZXI6IFN1YnNjcmliZXIgPSAoKSA9PiB7XG4gICAgLy8gQSBrZXllZCByZWZyZXNoIG1heSByZXF1ZXN0IGEgYmluZGluZyBhbHJlYWR5IHF1ZXVlZCBieSBhIG5ldyBwcm9wLlxuICAgIC8vIEFuIGVhcmxpZXIgYWJvcnQgbGlzdGVuZXIgbWF5IHN5bmNocm9ub3VzbHkgd3JpdGUgdG8gYSBkZXBlbmRlbmN5LlxuICAgIGlmIChvYnNlcnZlci5zdG9wcGVkIHx8IGFib3J0Py5hYm9ydGVkIHx8IGlzUXVldWVkKG9ic2VydmVyKSkgcmV0dXJuO1xuICAgIGlmIChvYnNlcnZlci5ydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgb2JzZXJ2ZXIuY3Vyc29yID0gMDtcbiAgICBvYnNlcnZlci5ydW5uaW5nID0gdHJ1ZTtcbiAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgYWN0aXZlRWZmZWN0ID0gb2JzZXJ2ZXI7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChkZXJpdmVkKSByZXR1cm4gZGVyaXZlZC5jb21wdXRlKGZuKTtcbiAgICAgIGNvbnN0IHJlc3VsdDogdW5rbm93biA9IGZuKCk7XG4gICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgIC8vIEEgcmV0dXJuZWQgdGhlbmFibGUncyBnZXR0ZXJzIGFyZSBub3QgcGFydCBvZiB0aGUgZWZmZWN0LlxuICAgICAgICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gICAgICAgIG9ic2VydmVSZXN1bHQocmVzdWx0LCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgICB9XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG9ic2VydmVyLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICB9O1xuICBvYnNlcnZlci5kZXBzID0gW107XG4gIG9ic2VydmVyLmRlcml2ZWQgPSBkZXJpdmVkO1xuICBpZiAoZGVyaXZlZCkgZGVyaXZlZC5ydW4gPSBvYnNlcnZlcjtcbiAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICBvYnNlcnZlci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAvLyBBIHJldGFpbmVkIGNvbXB1dGVkIG9yIGRpc3Bvc2VyIG11c3QgcmVsZWFzZSB0aGUgb3duZXIncyBjYWxsYmFjay5cbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICB0cmltKG9ic2VydmVyLCAwKTtcbiAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgIGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBzdG9wLnJ1biA9IG9ic2VydmVyO1xuICBvbkFib3J0KGFib3J0LCBzdG9wKTtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlcigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEEgZmFpbGVkIGZpcnN0IHJ1biBuZXZlciByZXR1cm5zIGl0cyBkaXNwb3NlciB0byB0aGUgY2FsbGVyLlxuICAgIHN0b3AoKTtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxuICByZXR1cm4gc3RvcDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNpZ25hbDxUPihpbml0aWFsVmFsdWU6IFQpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IFNpZ25hbChpbml0aWFsVmFsdWUpO1xufVxuXG4vKipcbiAqIEZ1bmN0aW9uYWwgYWxpYXMgZm9yIFNpZ25hbC5vbkNoYW5nZSgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBzaWcub25DaGFuZ2UoZm4sIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmF0Y2goZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgYmF0Y2hEZXB0aCsrO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgYmF0Y2hEZXB0aC0tO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgYmF0Y2ggfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gQm90aCBrZXllZCByZWZyZXNoZXMgYW5kIGFzeW5jaHJvbm91cyByZXNvdXJjZXMgcHVibGlzaCBpbnRvIHNoYXJlZFxuLy8gZ3JhcGhzLiBUaGUgZmlyc3QgZmFpbGluZyBjb21wdXRlZCBvd25zIGl0cyBlcnJvci4gQSBiaW5kaW5nIG9yIGVmZmVjdFxuLy8gdGhhdCBhbHJlYWR5IHJlcG9ydGVkIGl0IGxlYXZlcyBhIG51bGwgZW50cnkgdG8gcHJldmVudCBhIHNlY29uZCByZXBvcnQuXG5sZXQgZmFpbHVyZXM6IE1hcDx1bmtub3duLCBDb21wb25lbnQgfCBudWxsPiB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdGYWlsZWQoZXJyb3I6IHVua25vd24pIHtcbiAgZmFpbHVyZXM/LnNldChlcnJvciwgbnVsbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdWJsaXNoKG93bmVyOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHBoYXNlOiBcInJlbmRlclwiIHwgXCJ3YXRjaGVyXCIsIHJlZnJlc2g6ICgpID0+IHZvaWQpIHtcbiAgaWYgKGZhaWx1cmVzKSByZXR1cm4gcmVmcmVzaCgpO1xuICBmYWlsdXJlcyA9IG5ldyBNYXAoKTtcbiAgdHJ5IHsgYmF0Y2gocmVmcmVzaCk7IH1cbiAgY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc3Qgc291cmNlID0gZmFpbHVyZXMuZ2V0KGVycm9yKTtcbiAgICAvLyBBIGhhbmRsZXIgY2FuIHN5bmNocm9ub3VzbHkgc3RhcnQgYW4gaW5kZXBlbmRlbnQgcHVibGljYXRpb24uXG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIHBoYXNlLCBzb3VyY2UgPz8gb3duZXIpO1xuICAgIHJldHVybjtcbiAgfVxuICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG93bmVkQ29tcHV0YXRpb248VD4ob3duZXI6IENvbXBvbmVudCwgZm46ICgpID0+IFQpIHtcbiAgcmV0dXJuICgpID0+IHtcbiAgICB0cnkgeyByZXR1cm4gZm4oKTsgfVxuICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IGFib3J0T3duZXIsIG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHB1Ymxpc2ggfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCBzaWduYWwsIFNpZ25hbE9wdGlvbnMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG50eXBlIFJlc3VsdDxUPiA9IHsgdmFsdWU6IFQgfSB8IHsgZXJyb3I6IHVua25vd24gfTtcblxuLy8gQSBwcm9taXNlIGNhbiBvdXRsaXZlIGV2ZXJ5IGNvbXBvbmVudCB0aGF0IHVzZWQgaXQuIEdpdmUgaXQgb25seSBhXG4vLyBkZXRhY2hhYmxlIGNhbGxiYWNrLCBuZXZlciBhIGNsb3N1cmUgb3ZlciB0aGUgbG9hZGVyIG9yIHByZXZpb3VzIHZhbHVlLlxuY2xhc3MgUmVxdWVzdDxUPiB7XG4gIGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbW1pdD86IChyZXN1bHQ6IFJlc3VsdDxUPikgPT4gdm9pZDtcblxuICBhYm9ydCgpIHtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgICBhYm9ydE93bmVyKHRoaXMuY29udHJvbGxlcik7XG4gICAgdGhpcy5jb250cm9sbGVyID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgbGlzdGVuKHByb21pc2U6IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIGxldCByZXN1bHQ6IFJlc3VsdDxUPjtcbiAgICB0cnkgeyByZXN1bHQgPSB7IHZhbHVlOiBhd2FpdCBwcm9taXNlIH07IH1cbiAgICBjYXRjaCAoZXJyb3IpIHsgcmVzdWx0ID0geyBlcnJvcjogZXJyb3IgfTsgfVxuICAgIHRoaXMuY29tbWl0Py4ocmVzdWx0KTtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG4vKiogRGVwZW5kZW5jaWVzIHJlYWQgc3luY2hyb25vdXNseSBieSBsb2FkIHJlc3RhcnQgdGhlIHJlcXVlc3QuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVSZXNvdXJjZTxUPihcbiAgbG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgb3duZXI/OiBDb21wb25lbnRcbikge1xuICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdXBkYXRlID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4gcHVibGlzaChvd25lciwgXCJ3YXRjaGVyXCIsICgpID0+IHsgc3RhdGUudmFsdWUgPSBuZXh0OyB9KTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSB1cGRhdGUoeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIGxvYWRpbmc6IHRydWUgfSk7XG4gICAgaWYgKCFyZXF1ZXN0LmNvbnRyb2xsZXIpIHJldHVybjtcbiAgICByZXF1ZXN0LmNvbW1pdCA9IHJlc3VsdCA9PiB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIC4uLnJlc3VsdCwgbG9hZGluZzogZmFsc2UgfSk7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcmVxdWVzdC5saXN0ZW4obG9hZChyZXF1ZXN0LmNvbnRyb2xsZXIuc2lnbmFsKSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlcXVlc3QuY29tbWl0Py4oeyBlcnJvcjogZXJyb3IgfSk7XG4gICAgfVxuICB9LCBhYm9ydCk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSk7XG4gICAgc3RvcCgpO1xuICAgIGNhbmNlbCgpO1xuICAgIC8vIEEgcmV0YWluZWQgcmVxdWVzdCBoYW5kbGUgc2hvdWxkIHJlbGVhc2UgaXRzIGxvYWRlciBhbmQgb3duZXIgdG9vLlxuICAgIGxvYWQgPSBvd25lciA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBvbkFib3J0KGFib3J0LCBkaXNwb3NlKTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQsIG93bmVkQ29tcHV0YXRpb24gfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZnVuY3Rpb24gcmVwb3J0V2F0Y2hlcihvd25lcjogQ29tcG9uZW50LCBlcnJvcjogdW5rbm93bikge1xuICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcikpO1xufVxuXG4vLyBTaGFyZWQgc2lnbmFscyBjYW4gYmUgd3JpdHRlbiBieSBhbm90aGVyIGFwcGxpY2F0aW9uLiBSZXBvcnQgZmFpbHVyZXMgdG9cbi8vIHRoZSBvYnNlcnZlcidzIG93bmVyLCBpbmNsdWRpbmcgcmVqZWN0aW9ucyBhZnRlciB0aGUgaW5pdGlhdGluZyBldmVudCBlbmRzLlxuZnVuY3Rpb24gb3duZWRDYWxsYmFjazxBcmdzIGV4dGVuZHMgdW5rbm93bltdPihvd25lcjogQ29tcG9uZW50LCBmbjogKC4uLmFyZ3M6IEFyZ3MpID0+IHVua25vd24pIHtcbiAgY29uc3QgcmVwb3J0ID0gcmVwb3J0V2F0Y2hlci5iaW5kKG51bGwsIG93bmVyKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHJlc3VsdCkgdW50cmFja2VkKCgpID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBvd25lciwgcmVwb3J0KSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICB9XG4gIH07XG59XG5cbi8vIE1vc3QgcHJvcHMgYXJlIHNuYXBzaG90cy4gT25seSByZXVzZWQgaG9zdHMgd2l0aCBjb21wb25lbnQtb3duZWRcbi8vIG9ic2VydmVycyBuZWVkIHRvIHRyYWNrIHJlcGxhY2VtZW50IG9mIGluZGl2aWR1YWwgYXJndW1lbnQgdmFsdWVzLlxuZXhwb3J0IGNvbnN0IGtleWVkQXJncyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha1NldDxvYmplY3Q+KCk7XG5mdW5jdGlvbiBsaWZldGltZShvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGFyZ3MgPSBvd25lci5hcmdzO1xuICBpZiAoa2V5ZWRBcmdzLmRlbGV0ZShhcmdzKSkge1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKGFyZ3MpKSB7XG4gICAgICBjb25zdCBzbG90ID0gc2lnbmFsKGFyZ3Nba2V5XSk7XG4gICAgICBPYmplY3QuZGVmaW5lUHJvcGVydHkoYXJncywga2V5LCB7XG4gICAgICAgIGdldDogKCkgPT4gc2xvdC52YWx1ZSxcbiAgICAgICAgc2V0OiB2YWx1ZSA9PiB7IHNsb3QudmFsdWUgPSB2YWx1ZTsgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3duZXIuJGFib3J0Q29udHJvbGxlcjtcbn1cblxuaW50ZXJmYWNlIENvbXBvbmVudEFyZ3M8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBhcmdzOiBUQXJncztcbiAgJGFib3J0Q29udHJvbGxlcj86IEFib3J0Q29udHJvbGxlcjtcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21wb25lbnQ8VEFyZ3MgZXh0ZW5kcyBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0gUmVjb3JkPHN0cmluZywgYW55Pj4ge1xuICBzdGF0aWMgdGVtcGxhdGU/OiBzdHJpbmc7XG4gIGFyZ3M6IFRBcmdzO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbiAgJGFib3J0Q29udHJvbGxlcjogQWJvcnRDb250cm9sbGVyO1xuICAkcmVuZGVyPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3Rvcihwcm9wcz86IENvbXBvbmVudEFyZ3M8VEFyZ3M+KSB7XG4gICAgdGhpcy4kYWJvcnRDb250cm9sbGVyID0gcHJvcHM/LiRhYm9ydENvbnRyb2xsZXIgPz8gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRoaXMuYXJncyA9IHByb3BzPy5hcmdzID8/IHt9IGFzIFRBcmdzO1xuICAgIGlmIChwcm9wcz8ucmVmKSB7XG4gICAgICB0aGlzLnJlZiA9IHByb3BzLnJlZjtcbiAgICAgIGNvbnN0IHNjb3BlID0gKHRoaXMuY29uc3RydWN0b3IgYXMgYW55KS4kc2NvcGU7XG4gICAgICBpZiAoc2NvcGUgIT09IHVuZGVmaW5lZCAmJiB0aGlzLnJlZiBpbnN0YW5jZW9mIEVsZW1lbnQpIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKHRoaXMucmVmLCBcImRhdGEtay1zY29wZVwiLCBzY29wZSk7XG4gICAgfVxuICAgIGlmIChwcm9wcz8udHJhbnNwaWxlcikge1xuICAgICAgdGhpcy50cmFuc3BpbGVyID0gcHJvcHMudHJhbnNwaWxlcjtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIHJlYWN0aXZlIGVmZmVjdCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFJ1bnMgaW1tZWRpYXRlbHkgYW5kIHJlLXJ1bnMgd2hlbiBhbnkgc2lnbmFsIGRlcGVuZGVuY3kgY2hhbmdlcy5cbiAgICovXG4gIGVmZmVjdChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHJhd0VmZmVjdChvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgLyoqXG4gICAqIFdhdGNoZXMgYSBzcGVjaWZpYyBzaWduYWwgZm9yIGNoYW5nZXMuXG4gICAqIERvZXMgTk9UIHJ1biBpbW1lZGlhdGVseS5cbiAgICovXG4gIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPik6IHZvaWQge1xuICAgIHNpZy5vbkNoYW5nZShvd25lZENhbGxiYWNrKHRoaXMsIGZuKSwgdGhpcy4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgY29tcHV0ZWQgc2lnbmFsIHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogVGhlIGludGVybmFsIGVmZmVjdCBpcyBhdXRvbWF0aWNhbGx5IGNsZWFuZWQgdXAgd2hlbiB0aGUgY29tcG9uZW50IGlzIGRlc3Ryb3llZC5cbiAgICovXG4gIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBUKTogU2lnbmFsPFQ+IHtcbiAgICByZXR1cm4gcmF3Q29tcHV0ZWQob3duZWRDb21wdXRhdGlvbih0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIHJlc291cmNlPFQ+KGxvYWQ6IChhYm9ydDogQWJvcnRTaWduYWwpID0+IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBsaWZldGltZSh0aGlzKSwgdGhpcyk7XG4gIH1cblxuICBvbk1vdW50KCkgeyB9XG4gIG9uUmVuZGVyKCkgeyB9XG4gIG9uQ2hhbmdlcygpIHsgfVxuICBvbkRlc3Ryb3koKSB7IH1cbiAgb25FcnJvcj8oZXJyb3I6IEVycm9yLCBwaGFzZTogc3RyaW5nKTogdm9pZDtcblxuICByZW5kZXIoKSB7XG4gICAgdGhpcy4kcmVuZGVyPy4oKTtcbiAgfVxufVxuXG5leHBvcnQgdHlwZSBLYXNwZXJFbnRpdHkgPSBDb21wb25lbnQgfCBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgbnVsbCB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IHR5cGUgQ29tcG9uZW50Q2xhc3MgPSB7IG5ldyhhcmdzPzogQ29tcG9uZW50QXJnczxhbnk+KTogQ29tcG9uZW50IH07XG5leHBvcnQgaW50ZXJmYWNlIENvbXBvbmVudFJlZ2lzdHJ5IHtcbiAgW3RhZ05hbWU6IHN0cmluZ106IHtcbiAgICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzIHwgKCgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KTtcbiAgICBub2Rlcz86IEtOb2RlW107XG4gICAgbGF6eT86IGJvb2xlYW47XG4gICAgZmFsbGJhY2s/OiBDb21wb25lbnRDbGFzcztcbiAgfTtcbn1cbiIsImltcG9ydCB0eXBlIHsgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyBwdWJsaXNoIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2sgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbi8vIEFuIGluZGVwZW5kZW50bHkgbW91bnRlZCBhcHAgb3ducyBpdHMgY2hpbGRyZW4uIFRoZSBlbmNsb3Npbmcga2V5ZWQgcm93XG4vLyBzdGlsbCBvd25zIGFueSBiaW5kaW5ncyBpdCBpbnN0YWxsZWQgb24gdGhlIGhvc3QgaXRzZWxmLlxuZXhwb3J0IGNvbnN0IG1vdW50cyA9IG5ldyBXZWFrTWFwPFJlbmRlclBhcmVudCwgb2JqZWN0PigpO1xuXG5leHBvcnQgdHlwZSBCaW5kaW5nID0gKCgpID0+IHZvaWQpICYgeyBydW4/OiAoKSA9PiB2b2lkIH07XG5pbnRlcmZhY2UgQmluZGluZ3Mge1xuICAka2FzcGVyRWZmZWN0cz86IEJpbmRpbmdbXSB8IG51bGw7XG4gICRrYXNwZXJSZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgJGthc3BlckVuZD86IENvbW1lbnQ7XG4gICRrYXNwZXJJbnN0YW5jZT86IENvbXBvbmVudDtcbn1cblxuY29uc3QgZm9ybSA9IC8qIEBfX1BVUkVfXyAqLyBTeW1ib2wuZm9yKFwia2FzcGVyLmJpbmRpbmdzXCIpO1xuY29uc3Qgbm9kZU5hbWUgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibm9kZU5hbWVcIik7XG5leHBvcnQgaW50ZXJmYWNlIEJvdW5kTm9kZSBleHRlbmRzIE5vZGUsIEJpbmRpbmdzIHtcbiAgW2Zvcm1dPzogQmluZGluZ3M7XG59XG5cbi8vIEEgbmFtZWQgY29udHJvbCBjYW4gaGlkZSBldmVuIGFuIG93biBwcm9wZXJ0eSBvbiBpdHMgZm9ybS4gT25seSBmb3Jtc1xuLy8gbmVlZCBhIHNlcGFyYXRlIHJlY29yZC4gU2hhcmUgaXRzIGtleSB3aXRoIGhvdCByZWxvYWQgYW5kIG90aGVyIGNvcGllcy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nc0Zvcihub2RlOiBCb3VuZE5vZGUpOiBCaW5kaW5ncyB7XG4gIGlmIChub2RlTmFtZShub2RlKSAhPT0gXCJGT1JNXCIpIHJldHVybiBub2RlO1xuICBpZiAoIW5vZGVbZm9ybV0pIHtcbiAgICAvLyBSZXVzZSBhbiBlYXJsaWVyIHJ1bnRpbWUncyBiaW5kaW5ncy4gV2hlbiBpdCB0ZWFycyBkb3duIGEgbmV3ZXJcbiAgICAvLyBmb3JtIGl0IGNhbiBpbnZva2UgdGhpcyBvbmUgZGlzcG9zZXIgd2l0aG91dCByZXRhaW5pbmcgaXRzIG93bmVyLlxuICAgIGlmIChub2RlLiRrYXNwZXJFZmZlY3RzID09PSBudWxsIHx8IEFycmF5LmlzQXJyYXkobm9kZS4ka2FzcGVyRWZmZWN0cykgfHwgbm9kZS4ka2FzcGVySW5zdGFuY2U/LnJlZiA9PT0gbm9kZSkgcmV0dXJuIG5vZGU7XG4gICAgbm9kZVtmb3JtXSA9IHt9O1xuICAgIGlmICghbm9kZS4ka2FzcGVyRWZmZWN0cykgbm9kZS4ka2FzcGVyRWZmZWN0cyA9IFsoKSA9PiBkZXN0cm95Tm9kZShub2RlKV07XG4gIH1cbiAgcmV0dXJuIG5vZGVbZm9ybV07XG59XG5cbi8vIEEgZm9ybSBjb250cm9sIG5hbWVkIGFmdGVyIGEgRE9NIHByb3BlcnR5IHNoYWRvd3MgdGhlIG5hdGl2ZSBnZXR0ZXIuXG5mdW5jdGlvbiBuYXRpdmU8SyBleHRlbmRzIGtleW9mIE5vZGU+KGtleTogSykge1xuICBsZXQgZ2V0OiAoKSA9PiBOb2RlW0tdO1xuICByZXR1cm4gKG5vZGU6IE5vZGUpOiBOb2RlW0tdID0+IChnZXQgPz89IGRlc2NyaXB0b3IoTm9kZS5wcm90b3R5cGUsIGtleSkuZ2V0KS5jYWxsKG5vZGUpO1xufVxuXG5leHBvcnQgY29uc3QgbmV4dFNpYmxpbmcgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibmV4dFNpYmxpbmdcIik7XG5leHBvcnQgY29uc3QgZmlyc3RDaGlsZCA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJmaXJzdENoaWxkXCIpO1xuZXhwb3J0IGNvbnN0IHBhcmVudE5vZGUgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwicGFyZW50Tm9kZVwiKTtcbmV4cG9ydCBjb25zdCBjaGlsZE5vZGVzID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImNoaWxkTm9kZXNcIik7XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm4gc3RvcCgpO1xuICBpZiAoZWZmZWN0cykgZWZmZWN0cy5wdXNoKHN0b3ApO1xuICBlbHNlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaE5vZGUobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UgJiYgYmluZGluZ3MuJGthc3BlclJlZnJlc2gpIHtcbiAgICBwdWJsaXNoKGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSwgXCJyZW5kZXJcIiwgKCkgPT4gcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSwgYmluZGluZ3MpO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoQmluZGluZ3Mobm9kZTogQm91bmROb2RlLCBiaW5kaW5nczogQmluZGluZ3MpIHtcbiAgYmluZGluZ3MuJGthc3BlclJlZnJlc2g/LigpO1xuICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cz8uZm9yRWFjaChzdG9wID0+IHN0b3AucnVuPy4oKSk7XG4gIGlmICghbW91bnRzLmhhcyhub2RlKSkgcmVmcmVzaENoaWxkcmVuKGZpcnN0Q2hpbGQobm9kZSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENoaWxkcmVuKGNoaWxkOiBCb3VuZE5vZGUgfCBudWxsLCBlbmQ/OiBOb2RlKSB7XG4gIHdoaWxlIChjaGlsZCAmJiBjaGlsZCAhPT0gZW5kKSB7XG4gICAgLy8gVGhlIHN0cnVjdHVyYWwgZWZmZWN0IHJlZnJlc2hlcyBpdHMgb3duIHJhbmdlLiBWaXNpdGluZyBpdCBoZXJlIHRvb1xuICAgIC8vIHdvdWxkIHJ1biBiaW5kaW5ncyB3aXRoIHN0YWxlIGxvb3AgdmFyaWFibGVzIGJlZm9yZSByZWNvbmNpbGlhdGlvbi5cbiAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNoaWxkKTtcbiAgICBjb25zdCBuZXh0ID0gbmV4dFNpYmxpbmcoYmluZGluZ3MuJGthc3BlckVuZCA/PyBjaGlsZCk7XG4gICAgcmVmcmVzaE5vZGUoY2hpbGQsIGJpbmRpbmdzKTtcbiAgICBjaGlsZCA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBCb3VuZE5vZGUsIGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSkpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZTtcbiAgaW5zdGFuY2UuJHJlbmRlciA9IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uRGVzdHJveVwiKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBhYm9ydE93bmVyKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG59XG5cbi8vIE5hbWVkIGZvcm0gY29udHJvbHMgY2FuIHNoYWRvdyBtZXRob2RzIG9uIHRoZWlyIHBhcmVudC5cbmV4cG9ydCBmdW5jdGlvbiBkZXRhY2gobm9kZTogTm9kZSwgZXhwZWN0ZWQ/OiBOb2RlKSB7XG4gIGNvbnN0IHBhcmVudCA9IHBhcmVudE5vZGUobm9kZSk7XG4gIGlmIChwYXJlbnQgJiYgKGV4cGVjdGVkID09PSB1bmRlZmluZWQgfHwgcGFyZW50ID09PSBleHBlY3RlZCkpIE5vZGUucHJvdG90eXBlLnJlbW92ZUNoaWxkLmNhbGwocGFyZW50LCBub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbW92ZU5vZGUobm9kZTogTm9kZSkge1xuICBkZXN0cm95Tm9kZShub2RlKTtcbiAgZGV0YWNoKG5vZGUpO1xufVxuXG4vLyBLZWVwIGRpc3Bvc2VkIG5vZGVzIHJlc2VydmVkIHRocm91Z2ggZXZlcnkgc2libGluZyBob29rLiBBIGNhbGxlciBjYW5cbi8vIGV4cGxpY2l0bHkgcmV1c2UgdGhlIGNvbnRhaW5lciBhZ2FpbiBvbmNlIHRoaXMgdGVhcmRvd24gaGFzIGZpbmlzaGVkLlxuZXhwb3J0IGNvbnN0IHJldGlyaW5nOiBOb2RlW10gPSBbXTtcblxuLy8gU25hcHNob3Qgc2libGluZ3MgYmVmb3JlIGFueSBob29rIGNhbiBtdXRhdGUgdGhlIGxpdmUgTm9kZUxpc3QuIFN0YWNrXG4vLyB0aGVtIGluIHJldmVyc2Ugc28gZGlzcG9zYWwgdmlzaXRzIGVhY2ggc3VidHJlZSBpbiBkb2N1bWVudCBvcmRlci5cbmZ1bmN0aW9uIHB1c2hOb2RlcyhzdGFjazogQm91bmROb2RlW10sIG5vZGVzOiBBcnJheUxpa2U8Qm91bmROb2RlPikge1xuICBmb3IgKGxldCBpID0gbm9kZXMubGVuZ3RoOyBpOykgc3RhY2sucHVzaChub2Rlc1stLWldKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2Rlcyhub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgY29uc3Qgc3RhcnQgPSByZXRpcmluZy5sZW5ndGg7XG4gIGNvbnN0IHN0YWNrOiBCb3VuZE5vZGVbXSA9IFtdO1xuICBwdXNoTm9kZXMoc3RhY2ssIG5vZGVzKTtcbiAgdHJ5IHtcbiAgICB3aGlsZSAoc3RhY2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBub2RlID0gc3RhY2sucG9wKCkhO1xuICAgICAgcmV0aXJpbmcucHVzaChub2RlKTtcbiAgICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSk7XG4gICAgICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gICAgICAvLyBBIGxlZ2FjeSBydW50aW1lIGNsZWFycyB0aGUgc3RyaW5nIG1hcmtlciB3aGVuIGl0IHJlY2xhaW1zIGEgZm9ybS5cbiAgICAgIC8vIEluIHRoYXQgY2FzZSBpdHMgbmV3IGRlc2NlbmRhbnRzIHN0aWxsIG5lZWQgYSB2aXNpdC5cbiAgICAgIGlmIChlZmZlY3RzID09PSBudWxsICYmIG5vZGUuJGthc3BlckVmZmVjdHMgIT09IHVuZGVmaW5lZCkgY29udGludWU7XG4gICAgICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gICAgICAvLyBOYW1lZCBjb250cm9scyBjYW4gc2lsZW50bHkgbWFzayBhIHN1Y2Nlc3NmdWwgd3JpdGUuIEtlZXAgdGhlIHN5bWJvbC5cbiAgICAgIGlmIChiaW5kaW5ncyAhPT0gbm9kZSkgUmVmbGVjdC5zZXQobm9kZSwgXCIka2FzcGVyRWZmZWN0c1wiLCBudWxsKTtcbiAgICAgIGlmIChmaXJzdENoaWxkKG5vZGUpKSBwdXNoTm9kZXMoc3RhY2ssIGNoaWxkTm9kZXMobm9kZSkpO1xuICAgICAgZGVzdHJveUluc3RhbmNlKG5vZGUsIGJpbmRpbmdzKTtcbiAgICAgIGlmIChlZmZlY3RzKSBmb3IgKGNvbnN0IHN0b3Agb2YgZWZmZWN0cykgc3RvcCgpO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSBkZWxldGUgYmluZGluZ3MuJGthc3BlclJlZnJlc2g7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlckVuZCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJFbmQ7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIHJldGlyaW5nLmxlbmd0aCA9IHN0YXJ0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyOiBFbGVtZW50KSB7XG4gIGRlc3Ryb3lOb2RlcyhjaGlsZE5vZGVzKGNvbnRhaW5lcikpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveU5vZGUobm9kZTogQm91bmROb2RlKSB7XG4gIGRlc3Ryb3lOb2Rlcyhbbm9kZV0pO1xufVxuXG4vLyBLZWVwIERvY3VtZW50RnJhZ21lbnQgYW5kIFNoYWRvd1Jvb3QgbWV0aG9kcyBvbiB0aGVpciBvd24gcmVjZWl2ZXIuXG5leHBvcnQgZnVuY3Rpb24gcGFyZW50TWV0aG9kcyhub2RlOiBOb2RlKSB7XG4gIHJldHVybiAoXCJ0YWdOYW1lXCIgaW4gbm9kZSA/IEVsZW1lbnQucHJvdG90eXBlIDogbm9kZSkgYXMgUGFyZW50Tm9kZSAmIHtcbiAgICBtb3ZlQmVmb3JlPyhjaGlsZDogTm9kZSwgYmVmb3JlOiBOb2RlIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyOiBFbGVtZW50LCAuLi5ub2RlczogTm9kZVtdKSB7XG4gIHBhcmVudE1ldGhvZHMoY29udGFpbmVyKS5yZXBsYWNlQ2hpbGRyZW4uYXBwbHkoY29udGFpbmVyLCBub2Rlcyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzaywgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgVGFzayA9ICgpID0+IHZvaWQ7XG5cbnR5cGUgVGFza3MgPSBNYXA8b2JqZWN0LCBUYXNrIHwgbnVsbD47XG5jb25zdCBxdWV1ZSA9IG5ldyBNYXA8Q29tcG9uZW50LCBUYXNrcz4oKTtcbmNvbnN0IG5leHRUaWNrQ2FsbGJhY2tzOiBUYXNrW10gPSBbXTtcbmV4cG9ydCBsZXQgdXBkYXRpbmc6IENvbXBvbmVudCB8IHVuZGVmaW5lZDtcbmxldCBjdXJyZW50VGFza3M6IFRhc2tzIHwgdW5kZWZpbmVkO1xubGV0IGNvbW1pdHM6IE1hcDxvYmplY3QsIFRhc2s+IHwgdW5kZWZpbmVkO1xubGV0IGlzU2NoZWR1bGVkID0gZmFsc2U7XG5leHBvcnQgbGV0IHN5bmNNb3VudDogb2JqZWN0IHwgbnVsbCA9IG51bGw7XG5cbmZ1bmN0aW9uIGZsdXNoKCkge1xuICAvLyBEZWxldGUgZWFjaCBidWNrZXQgYmVmb3JlIHJ1bm5pbmcgaXQuIEEgaG9vayBtYXkgZW5xdWV1ZSBhbm90aGVyIHVwZGF0ZVxuICAvLyBmb3IgdGhpcyBjb21wb25lbnQsIHdoaWNoIG11c3QgZmluaXNoIGJlZm9yZSBuZXh0VGljayByZXNvbHZlcy5cbiAgY29uc3QgcGFzc2VzID0gbmV3IE1hcDxDb21wb25lbnQsIG51bWJlcj4oKTtcbiAgZm9yIChjb25zdCBbaW5zdGFuY2UsIHRhc2tzXSBvZiBxdWV1ZSkge1xuICAgIHF1ZXVlLmRlbGV0ZShpbnN0YW5jZSk7XG4gICAgY29uc3QgY291bnQgPSAocGFzc2VzLmdldChpbnN0YW5jZSkgPz8gMCkgKyAxO1xuICAgIHBhc3Nlcy5zZXQoaW5zdGFuY2UsIGNvdW50KTtcbiAgICBpZiAoY291bnQgPiAxMDApIHtcbiAgICAgIGlmIChjb3VudCA9PT0gMTAxKSBoYW5kbGVFcnJvcihuZXcgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKSwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgY29udGludWU7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGNvbnRpbnVlO1xuICAgICAgdXBkYXRpbmcgPSBpbnN0YW5jZTtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHRhc2tzO1xuICAgICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkNoYW5nZXNcIik7XG4gICAgICBmb3IgKGNvbnN0IFtiaW5kaW5nLCB0YXNrXSBvZiB0YXNrcykge1xuICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAvLyBBIG51bGwgZW50cnkgbWFya3MgYSBjb25zdW1lZCBiaW5kaW5nLiBSZXBsYWNpbmcgYW4gZXhpc3RpbmdcbiAgICAgICAgLy8gTWFwIHZhbHVlIGRvZXMgbm90IGNoYW5nZSBpdGVyYXRpb24gb3JkZXIuXG4gICAgICAgIHRhc2tzLnNldChiaW5kaW5nLCBudWxsKTtcbiAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICB9XG4gICAgICAvLyBBIHByb3BlcnR5IHNldHRlciBjYW4gc2NoZWR1bGUgYW5vdGhlciByZW5kZXIuIFRoZSBjdXJyZW50IHRhc2tcbiAgICAgIC8vIGl0ZXJhdG9yIGlzIGV4aGF1c3RlZCwgc28gc2VuZCBhbnkgbmV3IHdvcmsgdG8gdGhlIG5leHQgcGFzcy5cbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNvbW1pdHMpIHtcbiAgICAgICAgZm9yIChjb25zdCB0YXNrIG9mIGNvbW1pdHMudmFsdWVzKCkpIHtcbiAgICAgICAgICBpZiAoaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIGJyZWFrO1xuICAgICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBpZiAoIWluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBydW5UYXNrKGluc3RhbmNlLCBcIm9uUmVuZGVyXCIpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBFdmVuIGEgdGhyb3dpbmcgbGlmZWN5Y2xlIHByb3BlcnR5IG11c3Qgbm90IHN0cmFuZCB0aGUgcmVzdCBvZiB0aGUgcXVldWUuXG4gICAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBjb21taXRzID0gdW5kZWZpbmVkO1xuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBjdXJyZW50VGFza3MgPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG4gIGlzU2NoZWR1bGVkID0gZmFsc2U7XG5cbiAgZm9yIChjb25zdCBjYiBvZiBuZXh0VGlja0NhbGxiYWNrcy5zcGxpY2UoMCkpIHJ1blRhc2sodW5kZWZpbmVkLCBjYik7XG59XG5cbmZ1bmN0aW9uIHNjaGVkdWxlKCkge1xuICBpZiAoaXNTY2hlZHVsZWQpIHJldHVybjtcbiAgaXNTY2hlZHVsZWQgPSB0cnVlO1xuICBxdWV1ZU1pY3JvdGFzayhmbHVzaCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZVVwZGF0ZShpbnN0YW5jZTogQ29tcG9uZW50LCB0YXNrOiBUYXNrLCBiaW5kaW5nPzogb2JqZWN0KSB7XG4gIC8vIERpcmVjdCB2aXNpdG9yIGNhbGxzIG1heSBoYXZlIG5vIGNvbXBvbmVudCB0byBzY2hlZHVsZS5cbiAgaWYgKHN5bmNNb3VudCB8fCAhaW5zdGFuY2UpIHtcbiAgICB0YXNrKCk7XG4gICAgLy8gRHVyaW5nIHN5bmMgbW91bnQsIHdlIGRvbid0IGNhbGwgb25DaGFuZ2VzIG9yIG9uUmVuZGVyIGhlcmUuXG4gICAgLy8gb25SZW5kZXIgaXMgY2FsbGVkIG1hbnVhbGx5IGF0IHRoZSBlbmQgb2YgdHJhbnNwaWxlL2Jvb3RzdHJhcC5cbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBOZXcgYmluZGluZ3MgY3JlYXRlZCBieSBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlIGJlbG9uZyB0byBpdHMgcmVuZGVyLlxuICBpZiAoYmluZGluZyAmJiB1cGRhdGluZyA9PT0gaW5zdGFuY2UgJiYgY3VycmVudFRhc2tzLmdldChiaW5kaW5nKSAhPT0gbnVsbCkge1xuICAgIGN1cnJlbnRUYXNrcy5zZXQoYmluZGluZywgdGFzayk7XG4gICAgcmV0dXJuO1xuICB9XG4gIGxldCBwZW5kaW5nID0gcXVldWUuZ2V0KGluc3RhbmNlKTtcbiAgaWYgKCFwZW5kaW5nKSBxdWV1ZS5zZXQoaW5zdGFuY2UsIHBlbmRpbmcgPSBuZXcgTWFwKCkpO1xuICBwZW5kaW5nLnNldChiaW5kaW5nID8/IHt9LCB0YXNrKTtcblxuICBzY2hlZHVsZSgpO1xufVxuXG4vLyBET00gd3JpdGVzIHRoYXQgZGVwZW5kIG9uIHRoZSBmaW5hbCBjaGlsZCBsaXN0IChzdWNoIGFzIHNlbGVjdGlvbilcbi8vIG11c3QgZmluaXNoIGJlZm9yZSBvblJlbmRlciwgZXZlbiB3aGVuIG9wdGlvbiB1cGRhdGVzIGVucXVldWUgbW9yZSB3b3JrLlxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlQ29tbWl0KGluc3RhbmNlOiBDb21wb25lbnQsIGtleTogb2JqZWN0LCB0YXNrOiBUYXNrKSB7XG4gIGlmIChzeW5jTW91bnQpIHRhc2soKTtcbiAgZWxzZSBpZiAodXBkYXRpbmcgPT09IGluc3RhbmNlKSAoY29tbWl0cyA/Pz0gbmV3IE1hcCgpKS5zZXQoa2V5LCB0YXNrKTtcbiAgZWxzZSBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4gcXVldWVDb21taXQoaW5zdGFuY2UsIGtleSwgdGFzayksIGtleSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1BlbmRpbmcoaW5zdGFuY2U6IENvbXBvbmVudCwgYmluZGluZzogb2JqZWN0KSB7XG4gIC8vIENvbnN1bHQgdGhlIGFjdHVhbCBxdWV1ZXMgc28gZHJvcHBlZCB3b3JrIGNhbm5vdCBibG9jayBmdXR1cmUgcmVuZGVycy5cbiAgcmV0dXJuICEhKGN1cnJlbnRUYXNrcz8uZ2V0KGJpbmRpbmcpIHx8IHF1ZXVlLmdldChpbnN0YW5jZSk/LmhhcyhiaW5kaW5nKSk7XG59XG5cbi8vIE5lc3RlZCBjb21wb25lbnRzIHNoYXJlIHRoZSBpbml0aWFsIHN5bmNocm9ub3VzIHJlbmRlci4gQSBudWxsIG1vdW50XG4vLyByZXN0b3JlcyBub3JtYWwgc2NoZWR1bGluZyBmb3IgZWZmZWN0cyBjcmVhdGVkIG91dHNpZGUgdGhhdCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gaW5Nb3VudChmbjogKCkgPT4gdm9pZCwgbW91bnQ6IG9iamVjdCB8IG51bGwgPSB7fSkge1xuICBjb25zdCBwcmV2ID0gc3luY01vdW50O1xuICBzeW5jTW91bnQgPSBtb3VudDtcbiAgdHJ5IHsgZm4oKTsgfSBmaW5hbGx5IHsgc3luY01vdW50ID0gcHJldjsgfVxufVxuXG4vKipcbiAqIFJldHVybnMgYSBwcm9taXNlIHRoYXQgcmVzb2x2ZXMgYWZ0ZXIgdGhlIG5leHQgZnJhbWV3b3JrIHVwZGF0ZSBjeWNsZS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKCk6IFByb21pc2U8dm9pZD47XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I6IFRhc2spOiB2b2lkO1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiPzogVGFzayk6IFByb21pc2U8dm9pZD4gfCB2b2lkIHtcbiAgaWYgKCFjYikgcmV0dXJuIG5ldyBQcm9taXNlPHZvaWQ+KHJlc29sdmUgPT4gbmV4dFRpY2socmVzb2x2ZSkpO1xuICBuZXh0VGlja0NhbGxiYWNrcy5wdXNoKGNiKTtcbiAgc2NoZWR1bGUoKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgcXVldWVDb21taXQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5jb25zdCB1cGRhdGVzID0gbmV3IFdlYWtNYXA8Tm9kZSwgKCkgPT4gdm9pZD4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHN5bmNDb250cm9sKGVsZW1lbnQ6IE5vZGUpIHtcbiAgdXBkYXRlcy5nZXQoZWxlbWVudCk/LigpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmFsdWVDaGFuZ2VkKGVsZW1lbnQ6IEVsZW1lbnQsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgZWxzZSBvcHRpb25zQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaENvbnRyb2woZWxlbWVudDogTm9kZSwgc3luYzogKCkgPT4gdm9pZCwgZmFsbGJhY2sgPSBmYWxzZSkge1xuICBpZiAoZmFsbGJhY2sgJiYgdXBkYXRlcy5oYXMoZWxlbWVudCkpIHJldHVybjtcbiAgdXBkYXRlcy5zZXQoZWxlbWVudCwgc3luYyk7XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHVwZGF0ZXMuZGVsZXRlKGVsZW1lbnQpKTtcbn1cblxuLy8gTWFyayBzZWxlY3QgZGVzY2VuZGFudHMgb25jZS4gVW5yZWxhdGVkIHRleHQgYW5kIHN0cnVjdHVyYWwgdXBkYXRlc1xuLy8gc2hvdWxkIG5vdCB3YWxrIHRoZSBlbnRpcmUgRE9NIGFuY2VzdHJ5IGxvb2tpbmcgZm9yIGEgc2VsZWN0LlxuZXhwb3J0IGNvbnN0IHNlbGVjdGlvbiA9IG5ldyBXZWFrU2V0PE5vZGU+KCk7XG5cbi8vIFJlYXBwbHkgdGhlIG1vZGVsIG9uY2UgdGhlIG9wdGlvbiBsaXN0LCBsYWJlbHMgYW5kIHZhbHVlcyBoYXZlIHNldHRsZWQuXG4vLyBJbml0aWFsIG1vdW50aW5nIGFscmVhZHkgc2V0cyB0aGUgdmFsdWUgYWZ0ZXIgcmVuZGVyaW5nIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIG9wdGlvbnNDaGFuZ2VkKHBhcmVudDogTm9kZSwgaW5zdGFuY2U/OiBDb21wb25lbnQpIHtcbiAgaWYgKCFzZWxlY3Rpb24uaGFzKHBhcmVudCkgfHwgKGluc3RhbmNlICYmIHN5bmNNb3VudCkpIHJldHVybjtcbiAgY29uc3Qgc2VsZWN0ID0gRWxlbWVudC5wcm90b3R5cGUuY2xvc2VzdC5jYWxsKHBhcmVudCwgXCJzZWxlY3RcIik7XG4gIGlmICghaW5zdGFuY2UpIHN5bmNDb250cm9sKHNlbGVjdCk7XG4gIGVsc2UgaWYgKHVwZGF0ZXMuaGFzKHNlbGVjdCkpIHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBzZWxlY3QsICgpID0+IHN5bmNDb250cm9sKHNlbGVjdCkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29udHJvbFZhbHVlKGVsZW1lbnQ6IEhUTUxJbnB1dEVsZW1lbnQgfCBIVE1MVGV4dEFyZWFFbGVtZW50IHwgSFRNTFNlbGVjdEVsZW1lbnQsIHZhbHVlOiB1bmtub3duKSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiBBcnJheS5pc0FycmF5KHZhbHVlKSkge1xuICAgIGNvbnN0IHNlbGVjdGVkID0gbmV3IFNldCh2YWx1ZSk7XG4gICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSBvcHRpb24uc2VsZWN0ZWQgPSBzZWxlY3RlZC5oYXMob3B0aW9uLnZhbHVlKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBuZXh0ID0gU3RyaW5nKHZhbHVlID8/IFwiXCIpO1xuICAgIGlmIChlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiICYmIG5leHQpIHJldHVybjtcbiAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IGVsZW1lbnQudmFsdWUgIT09IG5leHQpIGVsZW1lbnQudmFsdWUgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQ29udHJvbChlbGVtZW50OiBOb2RlLCByZWFkOiAoKSA9PiB1bmtub3duLCBvYnNlcnZlOiAoZm46ICgpID0+IHZvaWQpID0+ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5wdXQgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudDtcbiAgY29uc3Qgc2VsZWN0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50O1xuICBpZiAoKCFpbnB1dCAmJiAhc2VsZWN0ICYmICEoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpKSB8fCBlbGVtZW50LnR5cGUgPT09IFwiZmlsZVwiKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgcmVxdWlyZXMgYSBub24tZmlsZSBpbnB1dCwgdGV4dGFyZWEgb3Igc2VsZWN0XCIpO1xuICB9XG4gIGxldCB0YXJnZXQ6IFNpZ25hbDxhbnk+O1xuICBsZXQgY29tcG9zaW5nID0gZmFsc2U7XG4gIGxldCBpbml0aWFsOiBTaWduYWw8dW5rbm93bj4gfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHN5bmMgPSAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIGVsZW1lbnQuY2hlY2tlZCA9ICEhdmFsdWU7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpIGVsZW1lbnQuY2hlY2tlZCA9IGVsZW1lbnQudmFsdWUgPT09IFN0cmluZyh2YWx1ZSk7XG4gICAgZWxzZSBpZiAoIWNvbXBvc2luZykgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdCAmJiBlbGVtZW50Lm11bHRpcGxlICYmICFBcnJheS5pc0FycmF5KHZhbHVlKSA/IFtdIDogdmFsdWUpO1xuICB9O1xuICB0cmFja0VmZmVjdChlbGVtZW50LCBvYnNlcnZlKCgpID0+IHtcbiAgICAvLyBBIGZhaWxlZCBleHByZXNzaW9uIG11c3Qgbm90IGxlYXZlIGEgc3RhbGUgb3Igbm9uLXNpZ25hbCB3cml0ZSB0YXJnZXQuXG4gICAgdGFyZ2V0ID0gdW5kZWZpbmVkO1xuICAgIGNvbnN0IG5leHQgPSByZWFkKCk7XG4gICAgaWYgKCEobmV4dCBpbnN0YW5jZW9mIFNpZ25hbCkgfHwgIW5leHQud3JpdGFibGUpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIGV4cGVjdHMgYSB3cml0YWJsZSBzaWduYWwuIFVzZSBAYmluZD1cXFwibmFtZVxcXCIgaW5zdGVhZCBvZiBuYW1lLnZhbHVlXCIpO1xuICAgIH1cbiAgICB0YXJnZXQgPSBuZXh0O1xuICAgIHN5bmModGFyZ2V0LnZhbHVlKTtcbiAgfSkpO1xuICBpZiAoc2VsZWN0IHx8IChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4geyBpZiAodGFyZ2V0KSBzeW5jKHRhcmdldC5wZWVrKCkpOyB9KTtcbiAgfVxuICBjb25zdCB1cGRhdGUgPSAoZXZlbnQ6IEV2ZW50KSA9PiB7XG4gICAgaWYgKGV2ZW50LnR5cGUgPT09IFwiY29tcG9zaXRpb25zdGFydFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSB0cnVlO1xuICAgICAgaW5pdGlhbCA9IHRhcmdldDtcbiAgICB9XG4gICAgaWYgKGV2ZW50LnR5cGUgPT09IFwiY29tcG9zaXRpb25lbmRcIikge1xuICAgICAgY29tcG9zaW5nID0gZmFsc2U7XG4gICAgICBjb25zdCBjaGFuZ2VkID0gaW5pdGlhbCAhPT0gdGFyZ2V0O1xuICAgICAgaW5pdGlhbCA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjaGFuZ2VkICYmIHRhcmdldCkgcmV0dXJuIHN5bmModGFyZ2V0LnBlZWsoKSk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0IHx8IGNvbXBvc2luZyB8fCAoZXZlbnQgYXMgSW5wdXRFdmVudCkuaXNDb21wb3NpbmcpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIgJiYgIWVsZW1lbnQuY2hlY2tlZCkgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC5jaGVja2VkO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIFtcIm51bWJlclwiLCBcInJhbmdlXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQudmFsdWUgPT09IFwiXCIgPyBudWxsIDogTnVtYmVyKGVsZW1lbnQudmFsdWUpO1xuICAgIGVsc2UgaWYgKHNlbGVjdCAmJiBlbGVtZW50Lm11bHRpcGxlKSB0YXJnZXQudmFsdWUgPSBBcnJheS5mcm9tKGVsZW1lbnQuc2VsZWN0ZWRPcHRpb25zLCBvcHRpb24gPT4gb3B0aW9uLnZhbHVlKTtcbiAgICBlbHNlIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQudmFsdWU7XG4gIH07XG4gIGNvbnN0IGV2ZW50cyA9IHNlbGVjdCB8fCAoaW5wdXQgJiYgW1wiY2hlY2tib3hcIiwgXCJyYWRpb1wiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKVxuICAgID8gW1wiY2hhbmdlXCJdIDogW1wiaW5wdXRcIiwgXCJjb21wb3NpdGlvbnN0YXJ0XCIsIFwiY29tcG9zaXRpb25lbmRcIl07XG4gIGZvciAoY29uc3QgbmFtZSBvZiBldmVudHMpIHtcbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgdXBkYXRlKTtcbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiBlbGVtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIobmFtZSwgdXBkYXRlKSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IG9wdGlvbnNDaGFuZ2VkIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBtb3VudHMsIHJldGlyaW5nLCBkZXN0cm95Q2hpbGRyZW4sIGJpbmRpbmdzRm9yLCByZXBsYWNlQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gRGlmZmVyZW50IGFwcHMgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIHNhbWUgcm9vdCBkdXJpbmcgY29uc3RydWN0aW9uXG4vLyBvciB0ZWFyZG93bi4gT25seSB0aGUgbGF0ZXN0IG1vdW50IG1heSByZXBsYWNlIGl0cyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBjbGFpbShjb250YWluZXI6IEJvdW5kTm9kZSkge1xuICBpZiAocmV0aXJpbmcuaW5jbHVkZXMoY29udGFpbmVyKSkgcmV0dXJuO1xuICBpZiAoY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgY29udGFpbmVyLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNvbnRhaW5lcik7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBjb25zdCB0b2tlbiA9IHt9O1xuICBtb3VudHMuc2V0KGNvbnRhaW5lciwgdG9rZW4pO1xuICByZXR1cm4gdG9rZW47XG59XG5cbi8vIEhvb2tzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBsaXZlIHBhcmVudCB3aGlsZSBjaGlsZHJlbiByZXRpcmUuXG4vLyBPbmx5IGNsZWFyIHRoZSBET00gaWYgdGhlIHNhbWUgbW91bnQgc3RpbGwgb3ducyBpdCBhZnRlciB0ZWFyZG93bi5cbmV4cG9ydCBmdW5jdGlvbiBjbGVhcihyZW5kZXJlcjogVHJhbnNwaWxlciB8IHVuZGVmaW5lZCwgY29udGFpbmVyOiBFbGVtZW50LCBzaWduYWw/OiBBYm9ydFNpZ25hbCwgcmVsZWFzZSA9IGZhbHNlKSB7XG4gIGNvbnN0IG1vdW50ID0gbW91bnRzLmdldChjb250YWluZXIpO1xuICBjb25zdCBvd25lZCA9ICgpID0+IG1vdW50cy5nZXQoY29udGFpbmVyKSA9PT0gbW91bnQgJiYgIXNpZ25hbD8uYWJvcnRlZDtcbiAgaWYgKHJlbGVhc2UpIGRlc3Ryb3lJbnN0YW5jZShjb250YWluZXIpO1xuICBpZiAob3duZWQoKSkge1xuICAgIGlmIChyZW5kZXJlcikgcmVuZGVyZXIuZGVzdHJveShjb250YWluZXIpO1xuICAgIGVsc2UgZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gIH1cbiAgaWYgKG93bmVkKCkpIHtcbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyKTtcbiAgICBvcHRpb25zQ2hhbmdlZChjb250YWluZXIpO1xuICB9XG4gIHJldHVybiBvd25lZCgpO1xufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24sIHRhZz86IHN0cmluZykge1xuICB0cnkge1xuICAgIGlmIChjYXVzZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB7XG4gICAgICAvLyBQcmVzZXJ2ZSBpbm5lciBsb2NhdGlvbnMgd2hpbGUgYW5ub3RhdGluZyBhIGZyZXNoIGNvcHkgb2YgYVxuICAgICAgLy8gc2hhcmVkIGVycm9yLiBGb3JtYXR0aW5nIGl0cyBhcmd1bWVudHMgdHdpY2UgY291bGQgaW52b2tlIGdldHRlcnMuXG4gICAgICBpZiAoY2F1c2UuZGlyZWN0aXZlIHx8ICh0YWcgJiYgY2F1c2UudGFnTmFtZSkpIHJldHVybiBjYXVzZTtcbiAgICAgIGNvbnN0IGNvcHkgPSBuZXcgS2FzcGVyRXJyb3IoY2F1c2UuY29kZSk7XG4gICAgICBjb3B5LmxpbmUgPSBjYXVzZS5saW5lO1xuICAgICAgY29weS5jb2wgPSBjYXVzZS5jb2w7XG4gICAgICBjb3B5LmFyZ3MgPSBjYXVzZS5hcmdzO1xuICAgICAgY29weS50YWdOYW1lID0gY2F1c2UudGFnTmFtZTtcbiAgICAgIGNvcHkubWVzc2FnZSA9IGNhdXNlLm1lc3NhZ2U7XG4gICAgICBjb3B5LmNhdXNlID0gY2F1c2U7XG4gICAgICByZXR1cm4gY29weTtcbiAgICB9XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSwgU3RyaW5nKChjYXVzZSBhcyBFcnJvcik/Lm1lc3NhZ2UgPz8gY2F1c2UpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gIH1cbn1cblxuLy8gRm9ybWF0dGluZywgbWV0YWRhdGEgZ2V0dGVycyBhbmQgZXZlbiBpbnN0YW5jZW9mIGNhbiBmYWlsIGZvciB1c2VyIHZhbHVlcy5cbi8vIEtlZXAgdGhlIG9yaWdpbmFsIGNhdXNlIGFuZCBuZXZlciB0aHJvdyBhIGRpYWdub3N0aWMgaW50byB0aGUgd3JpdGluZyBhcHAuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0Vycm9yKGNhdXNlOiB1bmtub3duLCBpbnN0YW5jZTogYW55LCBub2RlOiBLTm9kZSwgbW9kZTogc3RyaW5nKSB7XG4gIHJldHVybiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IGVyciA9IGRpYWdub3N0aWMoY2F1c2UpO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZXJyLmRpcmVjdGl2ZSkgcmV0dXJuIGVycjtcblxuICAgICAgY29uc3Qgc291cmNlID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy4kc291cmNlO1xuICAgICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICAgIGVyci5maWxlID0gc291cmNlPy5maWxlO1xuICAgICAgZXJyLmxpbmUgPSAoc291cmNlPy5vZmZzZXQgPz8gMCkgKyBub2RlLmxpbmU7XG4gICAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgICAgZXJyLm1lc3NhZ2UgKz0gYFxcbiAgYXQgJHtlcnIuZmlsZSA/PyBlcnIuY29tcG9uZW50ID8/IFwidGVtcGxhdGVcIn06JHtlcnIubGluZX0gKCR7ZXJyLmRpcmVjdGl2ZX0pYDtcblxuICAgICAgY29uc3QgbmFtZSA9IG1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJlxuICAgICAgICBkZXNjcmlwdG9yKGVyci5hcmdzLCBcIm5hbWVcIik/LnZhbHVlO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UpIHtcbiAgICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgICAgY29uc3Qgc2ltaWxhciA9IE9iamVjdC5rZXlzKGluc3RhbmNlKS5maW5kKGtleSA9PiB7XG4gICAgICAgICAgaWYgKGtleSA9PT0gbmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgICAgICAgIGxldCBpID0gMDtcbiAgICAgICAgICB3aGlsZSAoa2V5W2ldID09PSBuYW1lW2ldKSBpKys7XG4gICAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKSAmJlxuICAgICAgICAgICAgdHlwZW9mIGRlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlID09PSBcImZ1bmN0aW9uXCI7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UsIHRhZykud2l0aFRhZyh0YWcpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmZ1bmN0aW9uIHNlZ21lbnRzKHBhdGg6IHN0cmluZykge1xuICByZXR1cm4gcGF0aC5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hQYXRoKHBhdHRlcm46IHN0cmluZywgcGF0aG5hbWU6IHN0cmluZyk6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsIHtcbiAgaWYgKHBhdHRlcm4gPT09IFwiKlwiKSByZXR1cm4ge307XG4gIGNvbnN0IHBhdHRlcm5QYXJ0cyA9IHNlZ21lbnRzKHBhdHRlcm4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBzZWdtZW50cyhwYXRobmFtZSk7XG4gIGlmIChwYXR0ZXJuUGFydHMubGVuZ3RoICE9PSBwYXRoUGFydHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0dGVyblBhcnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcGFydCA9IHBhdHRlcm5QYXJ0c1tpXTtcbiAgICBpZiAocGFydFswXSA9PT0gXCI6XCIpIHBhcmFtc1twYXJ0LnNsaWNlKDEpXSA9IHBhdGhQYXJ0c1tpXTtcbiAgICBlbHNlIGlmIChwYXJ0ICE9PSBwYXRoUGFydHNbaV0pIHJldHVybiBudWxsO1xuICB9XG4gIHJldHVybiBwYXJhbXM7XG59XG5cbi8vIFN0YWxsZWQgZ3VhcmRzIG1heSBvdXRsaXZlIHRoZSByb3V0ZXIuIE9ubHkgdGhpcyBkZXRhY2hlZCB2aXNpdCBzaG91bGRcbi8vIHJlbWFpbiByZWFjaGFibGUgZnJvbSBhIGd1YXJkJ3MgcHJvbWlzZSBhZnRlciBjYW5jZWxsYXRpb24uXG5jbGFzcyBWaXNpdCB7XG4gIHByaXZhdGUgcm91dGU/OiBSb3V0ZUNvbmZpZztcbiAgcHJpdmF0ZSBwYXJlbnRzPzogcmVhZG9ubHkgR3VhcmRbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJvdXRlcjogUm91dGVyLCBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSkge31cblxuICBjYW5jZWwoKSB7XG4gICAgdGhpcy5yb3V0ZXIgPSB0aGlzLnJvdXRlcyA9IHRoaXMucm91dGUgPSB0aGlzLnBhcmVudHMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBmb2xsb3coKSB7XG4gICAgY29uc3QgY3VycmVudCA9ICgpID0+ICEhdGhpcy5yb3V0ZXIgJiYgIXRoaXMucm91dGVyLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhdGhuYW1lID0gd2luZG93LmxvY2F0aW9uLnBhdGhuYW1lO1xuICAgICAgbGV0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcbiAgICAgIHRoaXMucm91dGUgPSB0aGlzLnJvdXRlcy5maW5kKHJvdXRlID0+IChwYXJhbXMgPSBtYXRjaFBhdGgocm91dGUucGF0aCwgcGF0aG5hbWUpKSk7XG4gICAgICBpZiAoIXRoaXMucm91dGUgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5wYXJlbnRzID0gdGhpcy5yb3V0ZS5wYXJlbnRHdWFyZHM7XG4gICAgICBpZiAoIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAodGhpcy5wYXJlbnRzPy5sZW5ndGggPz8gMCk7IGkrKykge1xuICAgICAgICAvLyBLZWVwIHRoZSBndWFyZCBpdHNlbGYgb3V0IG9mIHRoZSBzdXNwZW5kZWQgZnJhbWUsIHRvby5cbiAgICAgICAgaWYgKCFhd2FpdCBSZWZsZWN0LmFwcGx5KHRoaXMucGFyZW50c1tpXSwgdW5kZWZpbmVkLCBbXSkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucm91dGU/Lmd1YXJkICYmICFhd2FpdCB0aGlzLnJvdXRlLmd1YXJkKCkpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50KCkgJiYgdGhpcy5yb3V0ZXIucmVmKSB7XG4gICAgICAgIHRoaXMucm91dGVyLnRyYW5zcGlsZXI/Lm1vdW50Q29tcG9uZW50KHRoaXMucm91dGUuY29tcG9uZW50LCB0aGlzLnJvdXRlci5yZWYgYXMgSFRNTEVsZW1lbnQsIHBhcmFtcywgY3VycmVudCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChjdXJyZW50KCkpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCB0aGlzLnJvdXRlcik7XG4gICAgfSBmaW5hbGx5IHsgdGhpcy5jYW5jZWwoKTsgfVxuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBSb3V0ZXIgZXh0ZW5kcyBDb21wb25lbnQge1xuICBwcml2YXRlIG5hdmlnYXRpb24/OiBWaXNpdDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc2lnbmFsIH0gPSB0aGlzLiRhYm9ydENvbnRyb2xsZXI7XG4gICAgaWYgKHNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgY29uc3QgY2FuY2VsID0gKCkgPT4gdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgICBjb25zdCBnbyA9ICgpID0+IHtcbiAgICAgIGNhbmNlbCgpO1xuICAgICAgLy8gQ2xhaW0gdGhlIHZpc2l0IGJlZm9yZSBhbnkgcm91dGUgZ2V0dGVyIGNhbiByZWRpcmVjdC5cbiAgICAgIHRoaXMubmF2aWdhdGlvbiA9IG5ldyBWaXNpdCh0aGlzLCB0aGlzLnJvdXRlcyk7XG4gICAgICB2b2lkIHRoaXMubmF2aWdhdGlvbi5mb2xsb3coKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgZ28sIHsgc2lnbmFsOiBzaWduYWwgfSk7XG4gICAgc2lnbmFsLmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBjYW5jZWwsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICBnbygpO1xuICB9XG5cbiAgb25EZXN0cm95KCkge1xuICAgIHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHZhbHVlQ2hhbmdlZCwgY29udHJvbFZhbHVlLCB3YXRjaENvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG5mdW5jdGlvbiBzZXQoZWxlbWVudDogSFRNTEVsZW1lbnQsIGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICBpZiAodmFsdWUgPT0gbnVsbCkgRWxlbWVudC5wcm90b3R5cGUucmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgZWxzZSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIHZhbHVlKTtcbn1cblxuLy8gQSB3cml0ZXIgYmVsb25ncyB0byBvbmUgbW91bnRlZCBhdHRyaWJ1dGUuIEtlZXAgdGhlIG9yaWdpbmFsIG1hcmt1cFxuLy8gc2VwYXJhdGUgZnJvbSB0aGUgcHJldmlvdXMgZHluYW1pYyBvdXRwdXQgc28gdXBkYXRlcyBjYW5ub3QgYWNjdW11bGF0ZS5cbmV4cG9ydCBmdW5jdGlvbiBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudDogSFRNTEVsZW1lbnQsIG5hbWU6IHN0cmluZywgb3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBiYXNlcyA9IG5hbWUgPT09IFwiYXR0clwiID8gbmV3IE1hcDxzdHJpbmcsIHN0cmluZyB8IG51bGw+KCkgOiB1bmRlZmluZWQ7XG4gIGNvbnN0IHN0eWxlID0gbmFtZSA9PT0gXCJzdHlsZVwiID8gRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbmFtZSkgOiBudWxsO1xuICAvLyBBIG1pc3Npbmcgb3ZlcnJpZGUgcmVsZWFzZXMgdGhlIHNlbGVjdGlvbi4gQW4gZXhwbGljaXQgbnVsbGlzaFxuICAvLyB2YWx1ZSBzdGlsbCBjb250cm9scyB0aGUgc2VsZWN0IGFuZCB0YXJnZXRzIHRoZSBlbXB0eSBzdHJpbmcuXG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoc2VsZWN0ZWQgIT0gbnVsbCkgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9LCAhIWJhc2VzKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHdyaXRlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93biwgYmFzZT86IHN0cmluZyB8IG51bGwpIHtcbiAgICBpZiAodmFsdWUgPT09IGZhbHNlKSB2YWx1ZSA9IGtleS5zdGFydHNXaXRoKFwiYXJpYS1cIikgPyBcImZhbHNlXCIgOiBudWxsO1xuICAgIGlmIChrZXkgPT09IFwic3R5bGVcIikge1xuICAgICAgaWYgKHZhbHVlID09IG51bGwpIHZhbHVlID0gYmFzZTtcbiAgICAgIGVsc2UgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIikge1xuICAgICAgICBzZXQoZWxlbWVudCwga2V5LCBiYXNlKTtcbiAgICAgICAgY29uc3QgZGVjbGFyYXRpb24gPSBSZWZsZWN0LmdldChIVE1MRWxlbWVudC5wcm90b3R5cGUsIFwic3R5bGVcIiwgZWxlbWVudCk7XG4gICAgICAgIGZvciAoY29uc3QgW3Byb3BlcnR5LCBjc3NdIG9mIE9iamVjdC5lbnRyaWVzKHZhbHVlKSkge1xuICAgICAgICAgIGlmIChjc3MgPT0gbnVsbCB8fCBjc3MgPT09IGZhbHNlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBwcm9wID0gcHJvcGVydHkuc3RhcnRzV2l0aChcIi0tXCIpID8gcHJvcGVydHkgOiBwcm9wZXJ0eS5yZXBsYWNlKC9bQS1aXS9nLCBjID0+IFwiLVwiICsgYy50b0xvd2VyQ2FzZSgpKTtcbiAgICAgICAgICBkZWNsYXJhdGlvbi5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gdmFsdWUgPyBiYXNlICsgXCIgXCIgKyB2YWx1ZSA6IGJhc2U7XG4gICAgfVxuXG4gICAgaWYgKGtleSA9PT0gXCJjaGVja2VkXCIgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIGVsZW1lbnQuY2hlY2tlZCA9IHZhbHVlICE9IG51bGw7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiKSB7XG4gICAgICBzZWxlY3RlZCA9IHZhbHVlID8/IFwiXCI7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHwgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfVxuICAgIGNvbnN0IHRleHQgPSB2YWx1ZSA9PSBudWxsID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHNldChlbGVtZW50LCBrZXksIHRleHQpO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiB8fCBrZXkgPT09IFwibXVsdGlwbGVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbiAgfVxuXG4gIHJldHVybiAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoIWJhc2VzKSByZXR1cm4gd3JpdGUobmFtZSwgdmFsdWUsIHN0eWxlKTtcbiAgICBjb25zdCBhdHRycyA9IHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiA/IHZhbHVlIDoge307XG4gICAgZm9yIChjb25zdCBba2V5LCBiYXNlXSBvZiBiYXNlcykge1xuICAgICAgaWYgKCFkZXNjcmlwdG9yKGF0dHJzLCBrZXkpKSB7XG4gICAgICAgIHdyaXRlKGtleSwgYmFzZSk7XG4gICAgICAgIGJhc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgYmFzZSA9PSBudWxsKSB7XG4gICAgICAgICAgc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBiaW5kaW5nc0ZvciwgcGFyZW50Tm9kZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUsIHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgd2VhaywgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgdHlwZSB7IFJldXNlT3duZXIgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBuZXh0VGljayB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlQ29tcG9uZW50KGNsczogQ29tcG9uZW50Q2xhc3MpIHtcbiAgcmV0dXJuIG5ldyBUZW1wbGF0ZVBhcnNlcigpLnBhcnNlKChjbHMgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGUgPz8gXCJcIik7XG59XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBGaW5pc2ggPSAoY2xzOiBDb21wb25lbnRDbGFzcyB8IHVuZGVmaW5lZCwgZmFpbHVyZTogdW5rbm93biwgc2lsZW50OiBib29sZWFuKSA9PiB2b2lkO1xuY29uc3QgcGVuZGluZyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBBdHRlbXB0PigpO1xuXG4vLyBBIGhhbmRsZXIgY2FuIHJld3JpdGUgdGhlIHNhbWUgbGlzdCBhZnRlciBldmVyeSByZWplY3Rpb24uIENvdW50IGF0dGVtcHRzXG4vLyByYXRoZXIgdGhhbiBob3N0cywgaXNvbGF0aW5nIGRpZmZlcmVudCBhcHBzIGFuZCBkaWZmZXJlbnQgaW1wb3J0cy4gU3RvcFxuLy8gZmVlZGluZyBhIGxvb3AgZm9yIHRoaXMgdHVybiBidXQga2VlcCBlYWNoIHJvdyBlbGlnaWJsZSBmb3IgYSBsYXRlciByZXRyeS5cbmNvbnN0IGZhaWx1cmVzID0gbmV3IFdlYWtNYXA8RW50cnksIFdlYWtNYXA8b2JqZWN0LCBTZXQ8QXR0ZW1wdD4+PigpO1xuZnVuY3Rpb24gcmVwZWF0ZWQoZW50cnk6IEVudHJ5LCBvd25lcjogb2JqZWN0LCBhdHRlbXB0OiBBdHRlbXB0KSB7XG4gIGxldCBhcHBzID0gZmFpbHVyZXMuZ2V0KGVudHJ5KTtcbiAgaWYgKCFhcHBzKSB7XG4gICAgZmFpbHVyZXMuc2V0KGVudHJ5LCBhcHBzID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiBmYWlsdXJlcy5kZWxldGUoZW50cnkpKTtcbiAgfVxuICBsZXQgYXR0ZW1wdHMgPSBhcHBzLmdldChvd25lcik7XG4gIGlmICghYXR0ZW1wdHMpIGFwcHMuc2V0KG93bmVyLCBhdHRlbXB0cyA9IG5ldyBTZXQoKSk7XG4gIHJldHVybiBhdHRlbXB0cy5hZGQoYXR0ZW1wdCkuc2l6ZSA+IDEwMDtcbn1cblxuLy8gQSBwZW5kaW5nIGltcG9ydCBiZWxvbmdzIHRvIHRoZSByZWdpc3RyeSBlbnRyeS4gRGV0YWNoZWQgaG9zdHMgdW5zdWJzY3JpYmVcbi8vIGltbWVkaWF0ZWx5LCBldmVuIHdoZW4gdGhlIGxvYWRlciBuZXZlciBzZXR0bGVzLlxuY2xhc3MgQXR0ZW1wdCBleHRlbmRzIE1hcDxGaW5pc2gsIFRyYW5zcGlsZXI+IHtcbiAgLy8gT25seSBsaXZlIHJlZ2lzdHJ5IGVudHJpZXMgb3IgaG9zdHMga2VlcCB0aGUgc3Vic2NyaWJlciBtYXAgcmVhY2hhYmxlLlxuICAvLyBLZWVwIHRoZSBzdXNwZW5kZWQgZnJhbWUgc2VwYXJhdGUgZnJvbSB0aGUgaG9zdCBhbmQgaXRzIHJlbmRlciBjbG9zdXJlLlxuICBzdGF0aWMgYXN5bmMgbG9hZChlbnRyeTogRW50cnkpIHtcbiAgICBsZXQgY2xzOiBDb21wb25lbnRDbGFzcywgZmFpbHVyZTogdW5rbm93bjtcbiAgICAvLyBUaGUgcHVibGljIHJlZ2lzdHJ5IGNhbiBkcm9wIGl0cyBsYXN0IHJlZmVyZW5jZSB3aGlsZSB0aGUgaW1wb3J0IGlzIHBlbmRpbmcuXG4gICAgY29uc3QgcmVmID0gd2VhayhlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgcGFyZW50Tm9kZShlbGVtZW50KSkgcmV0dXJuIHRydWU7XG4gICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9O1xuICBpZiAoZW50cnkuZmFsbGJhY2spIHJlbmRlcihlbnRyeS5mYWxsYmFjaywgdHJ1ZSwgYXR0YWNoZWQpO1xuICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcblxuICAvLyBBIHF1ZXVlZCBzdHJ1Y3R1cmFsIHVwZGF0ZSBjYW4gcmV0aXJlIHRoaXMgaG9zdCBvciByZXBsYWNlIGl0cyBhcmd1bWVudHMuXG4gIGNvbnN0IGZpbmlzaDogRmluaXNoID0gKGNscywgZXJyb3IsIHNpbGVudCkgPT4ge1xuICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJsb2NrZXIgPSBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXI7XG4gICAgaWYgKGJsb2NrZXIpIHtcbiAgICAgIC8vIEpvaW4gYSByZXRyeSBhbHJlYWR5IHF1ZXVlZCBieSBhbm90aGVyIGhvc3QuIE9uY2UgdGhlIGxvb3AgbGltaXRcbiAgICAgIC8vIHRyaXBzLCB3YWl0IGZvciB0aGF0IHVwZGF0ZSB0byBmaW5pc2ggYmVmb3JlIGFsbG93aW5nIGEgbmV3IHJldHJ5LlxuICAgICAgaWYgKCFjbHMgJiYgIXNpbGVudCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICBpZiAoIWJsb2NrZXIuZGlzcG9zZWQpIG5leHRUaWNrKCgpID0+IGZpbmlzaChjbHMsIGVycm9yLCBzaWxlbnQpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNscykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKCFjbGVhcihvd25lciwgZWxlbWVudCwgdW5kZWZpbmVkLCB0cnVlKSB8fCAhYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICByZW5kZXIoY2xzLCBmYWxzZSwgYXR0YWNoZWQpO1xuICAgICAgICBhdHRhY2hlZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgICBlcnJvciA9IGNhdXNlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYnJhbmNoKSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICBpZiAoIXNpbGVudCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gIH07XG4gIGNvbnN0IGN1cnJlbnQgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gIGNvbnN0IGhvc3RzID0gY3VycmVudCA/PyBuZXcgQXR0ZW1wdCgpO1xuICBob3N0cy5zZXQoZmluaXNoLCBvd25lcik7XG4gIGlmICghY3VycmVudCkge1xuICAgIHBlbmRpbmcuc2V0KGVudHJ5LCBob3N0cyk7XG4gICAgdm9pZCBBdHRlbXB0LmxvYWQoZW50cnkpO1xuICB9XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIGhvc3RzLmRlbGV0ZS5iaW5kKGhvc3RzLCBmaW5pc2gpKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIGlzUGVuZGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgaXNRdWV1ZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IGRldGFjaCwgZGVzdHJveU5vZGVzLCBuZXh0U2libGluZywgdHJhY2tFZmZlY3QsIHR5cGUgQmluZGluZywgdHlwZSBCb3VuZE5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIFN0cnVjdHVyYWwgZGlyZWN0aXZlcyByZW5kZXIgaW50byBhIHJhbmdlIGJldHdlZW4gY29tbWVudHMsIHdoaWxlXG4vLyBvcmRpbmFyeSBjaGlsZHJlbiByZW5kZXIgaW50byBhIERPTSBub2RlLlxuZXhwb3J0IHR5cGUgUmVuZGVyUGFyZW50ID0gTm9kZSB8IEJvdW5kYXJ5O1xuXG4vLyBOYW1lZCBjb250cm9scyBjYW4gc2hhZG93IGFwcGVuZENoaWxkIGFuZCBpbnNlcnRCZWZvcmUgb24gYSBmb3JtLlxuZXhwb3J0IGZ1bmN0aW9uIGFwcGVuZChwYXJlbnQ6IFJlbmRlclBhcmVudCwgbm9kZTogTm9kZSkge1xuICBjb25zdCBib3VuZGFyeSA9IHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5O1xuICBjb25zdCB0YXJnZXQgPSBib3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQ7XG4gIGlmICh0YXJnZXQpIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHRhcmdldCwgbm9kZSwgYm91bmRhcnkgPyBwYXJlbnQuZW5kIDogbnVsbCk7XG59XG5cbmV4cG9ydCBjbGFzcyBCb3VuZGFyeSB7XG4gIHJlYWRvbmx5IHN0YXJ0OiBDb21tZW50ICYgQm91bmROb2RlO1xuICBwcml2YXRlIHJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIGNsZWFyaW5nID0gZmFsc2U7XG4gIHJlYWRvbmx5IGVuZDogQ29tbWVudDtcblxuICBnZXQgZGlzcG9zZWQoKSB7IHJldHVybiB0aGlzLnN0YXJ0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsOyB9XG5cbiAgLy8gQSBjaGlsZCBtb3VudCBjYW4gdGVhciBkb3duIHRoZSBlbnRpcmUgcmFuZ2UgYmVmb3JlIHNldHVwIHJldHVybnMuXG4gIC8vIFVzZSB0aGUgbWFya2VyJ3Mgbm9ybWFsIGJpbmRpbmcgbGlzdCBmb3IgYm90aCByZWZyZXNoIGFuZCBkaXNwb3NhbC5cbiAgdHJhY2soc3RvcDogQmluZGluZykge1xuICAgIGlmICh0aGlzLmRpc3Bvc2VkKSByZXR1cm4gc3RvcCgpO1xuICAgIHRoaXMuc3RhcnQuJGthc3BlckVuZCA9IHRoaXMuZW5kO1xuICAgIHRoaXMucmVmcmVzaCA9IHN0b3AucnVuO1xuICAgIHRyYWNrRWZmZWN0KHRoaXMuc3RhcnQsIHN0b3ApO1xuICB9XG5cbiAgLy8gQSBzdHJ1Y3R1cmFsIHVwZGF0ZSBtYXkgc3RpbGwgYmUgaW4gdGhlIHNpZ25hbCBxdWV1ZSAoaW5jbHVkaW5nIGFuXG4gIC8vIGVhcmxpZXIgd3JpdGUgaW4gdGhlIHNhbWUgYmF0Y2gpIG9yIHdhaXRpbmcgZm9yIGl0cyBET00gY29tbWl0LlxuICBnZXQgYmxvY2tlcigpOiBCb3VuZGFyeSB8IHVuZGVmaW5lZCB7XG4gICAgLy8gQ2hpbGQgbW91bnQgaG9va3MgbmVlZCBhIGNvbXBsZXRlIGZpcnN0IHJlbmRlciwgZXZlbiBpZiBhbiBvdXRlclxuICAgIC8vIHVwZGF0ZSBpcyBhbHJlYWR5IHdhaXRpbmcgdG8gcmVwbGFjZSBpdC5cbiAgICBpZiAodGhpcy5kaXNwb3NlZCB8fCB0aGlzLmNsZWFyaW5nKSByZXR1cm4gdGhpcztcbiAgICBpZiAoc3luY01vdW50KSByZXR1cm47XG4gICAgaWYgKGlzUGVuZGluZyh0aGlzLm93bmVyLCB0aGlzKSB8fCBpc1F1ZXVlZCh0aGlzLnJlZnJlc2gpKSByZXR1cm4gdGhpcztcbiAgICByZXR1cm4gdGhpcy5vdXRlcj8uYmxvY2tlcjtcbiAgfVxuXG4gIGNvbnN0cnVjdG9yKHBhcmVudDogUmVuZGVyUGFyZW50LCBsYWJlbDogc3RyaW5nID0gXCJib3VuZGFyeVwiLCByZWFkb25seSBvdXRlcj86IEJvdW5kYXJ5LCByZWFkb25seSBvd25lcj86IENvbXBvbmVudCkge1xuICAgIHRoaXMuc3RhcnQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1zdGFydGApO1xuICAgIHRoaXMuZW5kID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tZW5kYCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5zdGFydCk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGhpcy5lbmQpO1xuICB9XG5cbiAgLy8gSG9va3MgbWF5IHdyaXRlIHNpZ25hbHMgcmVhZCBieSB0aGUgc3VidHJlZSBiZWluZyByZW1vdmVkLiBLZXllZFxuICAvLyByb3dzIHRoYXQgc3Vydml2ZSB3aWxsIGJlIHJlZnJlc2hlZCBhZnRlciB0aGUgcmVtb3ZhbCBwYXNzLlxuICByZW1vdmluZyhyZW1vdmU6ICgpID0+IHZvaWQpIHtcbiAgICB0aGlzLmNsZWFyaW5nID0gdHJ1ZTtcbiAgICB0cnkgeyByZW1vdmUoKTsgfSBmaW5hbGx5IHsgdGhpcy5jbGVhcmluZyA9IGZhbHNlOyB9XG4gIH1cblxuICBwdWJsaWMgY2xlYXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmluZygoKSA9PiB7XG4gICAgICAvLyBBIGRpc2Nvbm5lY3RlZENhbGxiYWNrIGNhbiByZWluc2VydCBpdHNlbGYgYmVmb3JlIHRoZSBzYW1lIG1hcmtlci5cbiAgICAgIGNvbnN0IG5vZGVzID0gdGhpcy5ub2RlcygpO1xuICAgICAgY29uc3QgcGFyZW50ID0gdGhpcy5wYXJlbnQ7XG4gICAgICBkZXN0cm95Tm9kZXMobm9kZXMpO1xuICAgICAgZm9yIChjb25zdCBjaGlsZCBvZiBub2RlcykgZGV0YWNoKGNoaWxkLCBwYXJlbnQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIG5vZGVzKCk6IE5vZGVbXSB7XG4gICAgY29uc3QgcmVzdWx0OiBOb2RlW10gPSBbXTtcbiAgICBsZXQgY3VycmVudCA9IHRoaXMuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgd2hpbGUgKGN1cnJlbnQgJiYgY3VycmVudCAhPT0gdGhpcy5lbmQpIHtcbiAgICAgIHJlc3VsdC5wdXNoKGN1cnJlbnQpO1xuICAgICAgY3VycmVudCA9IG5leHRTaWJsaW5nKGN1cnJlbnQpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHVibGljIGdldCBwYXJlbnQoKTogTm9kZSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLnN0YXJ0LnBhcmVudE5vZGU7XG4gIH1cbn1cbiIsImltcG9ydCB7IHN5bmNNb3VudCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgbmV4dFNpYmxpbmcsIHBhcmVudE5vZGUsIHBhcmVudE1ldGhvZHMsIHJlbW92ZU5vZGUsIHJlZnJlc2hOb2RlLCByZWZyZXNoQ2hpbGRyZW4gfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcblxuLy8gVGhlIG5lYXJlc3QgcmV1c2FibGUgcm93IG9yIGNvbmRpdGlvbmFsIG93bnMgcmV0cmllcyBvZiBsYXp5IGRlc2NlbmRhbnRzLlxuZXhwb3J0IHR5cGUgUmV1c2VPd25lciA9IHsgYm91bmRhcnk6IEJvdW5kYXJ5OyBmYWlsZWQ/OiBib29sZWFuIH07XG5leHBvcnQgdHlwZSBSb3cgPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IGNvbnRlbnQ6IE5vZGUgfCBCb3VuZGFyeSB9O1xuXG4vLyBOYXRpdmUgbW92ZXMgcHJlc2VydmUgbGl2ZSBpbnB1dCBmb2N1cyBhbmQgaWZyYW1lIHN0YXRlIG9uIHJlb3JkZXIuXG5mdW5jdGlvbiBtb3ZlKHBhcmVudDogTm9kZSwgbm9kZTogTm9kZSwgYmVmb3JlOiBOb2RlKSB7XG4gIGNvbnN0IG1vdmVCZWZvcmUgPSBwYXJlbnRNZXRob2RzKHBhcmVudCkubW92ZUJlZm9yZTtcbiAgaWYgKHBhcmVudE5vZGUobm9kZSkgPT09IHBhcmVudCAmJiB0eXBlb2YgbW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgbW92ZUJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFwYXJlbnROb2RlKHJvdy5jb250ZW50KSkpIHtcbiAgICAgICAgbW91bnRlZC5kZWxldGUoa2V5KTtcbiAgICAgICAgcmVtb3ZlKHJvdy5jb250ZW50KTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIGxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG4gIGxldCBjdXJzb3I6IE5vZGUgPSBib3VuZGFyeS5zdGFydDtcbiAgZm9yIChjb25zdCBba2V5LCBzY29wZV0gb2YgcGVuZGluZykge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgIGxldCByb3cgPSBtb3VudGVkLmdldChrZXkpO1xuICAgIGlmIChyb3cpIHtcbiAgICAgIE9iamVjdC5hc3NpZ24ocm93LnNjb3BlLnZhbHVlcywgc2NvcGUudmFsdWVzKTtcbiAgICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICAgIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHJlZnJlc2hDaGlsZHJlbihjb250ZW50LnN0YXJ0Lm5leHRTaWJsaW5nLCBjb250ZW50LmVuZCk7XG4gICAgICBlbHNlIHJlZnJlc2hOb2RlKGNvbnRlbnQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBncm91cGVkID8gbmV3IEJvdW5kYXJ5KGJvdW5kYXJ5LCBcInJvd1wiKSA6IGJvdW5kYXJ5O1xuICAgICAgdHJ5IHtcbiAgICAgICAgcm93ID0geyBzY29wZTogc2NvcGUsIGNvbnRlbnQ6IHRhcmdldCwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIGNvbnN0IG5vZGUgPSByZW5kZXIoc2NvcGUsIHRhcmdldCwgcm93KTtcbiAgICAgICAgaWYgKCFncm91cGVkKSByb3cuY29udGVudCA9IG5vZGU7XG4gICAgICAgIG1vdW50ZWQuc2V0KGtleSwgcm93KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChncm91cGVkKSByZW1vdmUodGFyZ2V0KTtcbiAgICAgICAgaWYgKHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJldHJ5IG11c3Qgbm90IHN0cmFuZCBsYXRlciByb3dzIHdpdGggc3RhbGUgc2NvcGVzLlxuICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgY29uc3QgYmVmb3JlID0gbmV4dFNpYmxpbmcoY3Vyc29yKTtcbiAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50LnN0YXJ0KSB7XG4gICAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiBbY29udGVudC5zdGFydCwgLi4uY29udGVudC5ub2RlcygpLCBjb250ZW50LmVuZF0pIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3Vyc29yID0gY29udGVudC5lbmQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQpIG1vdmUoYm91bmRhcnkucGFyZW50LCBjb250ZW50LCBiZWZvcmUpO1xuICAgICAgY3Vyc29yID0gY29udGVudDtcbiAgICB9XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHRocm93IGZhaWx1cmUuZXJyb3I7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHR5cGUgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yLCBvYnNlcnZlUmVzdWx0IH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIExpdGVyYWwga2V5IG1hdGNoaW5nIGFscmVhZHkgY292ZXJzIGFsaWFzZXMgc3VjaCBhcyBVcCBhbmQgRXNjLlxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgRXNjYXBlOiBcImVzY1wiLCBFc2M6IFwiZXNjYXBlXCIsIFwiIFwiOiBcInNwYWNlXCIsIFNwYWNlYmFyOiBcInNwYWNlXCIsXG4gIEFycm93VXA6IFwidXBcIiwgQXJyb3dEb3duOiBcImRvd25cIiwgQXJyb3dMZWZ0OiBcImxlZnRcIiwgQXJyb3dSaWdodDogXCJyaWdodFwiLFxuICBEZWxldGU6IFwiZGVsXCIsIERlbDogXCJkZWxldGVcIiwgSW5zZXJ0OiBcImluc1wiLFxuICBcIi5cIjogXCJkb3RcIiwgXCIsXCI6IFwiY29tbWFcIiwgXCIvXCI6IFwic2xhc2hcIiwgXCJcXFxcXCI6IFwiYmFja3NsYXNoXCIsXG4gIFwiK1wiOiBcInBsdXNcIiwgXCItXCI6IFwibWludXNcIiwgXCI9XCI6IFwiZXF1YWxcIixcbn07XG5cbmNvbnN0IHN5c3RlbSA9IFtcImN0cmxcIiwgXCJzaGlmdFwiLCBcImFsdFwiLCBcIm1ldGFcIl0gYXMgY29uc3Q7XG5cbi8vIFBhcnNlIG1vZGlmaWVycyBvbmNlIHBlciB0ZW1wbGF0ZSBhdHRyaWJ1dGUuIE9ubHkgdGhlIHJldHVybmVkIGxpc3RlbmVyXG4vLyBpbnN0YWxsZXIgcmVjZWl2ZXMgYSBjb25jcmV0ZSBub2RlLCBpdHMgc2NvcGUgYW5kIHJlbmRlcmluZyBjb250ZXh0LlxuZXhwb3J0IGZ1bmN0aW9uIGV2ZW50QmluZGluZyhhdHRyOiBBdHRyaWJ1dGUpIHtcbiAgY29uc3QgW25hbWUsIC4uLmZsYWdzXSA9IGF0dHIubmFtZS5zbGljZSg0KS5zcGxpdChcIi5cIik7XG4gIC8vIENvbnN1bWUga25vd24gZmxhZ3MsIGxlYXZpbmcganVzdCB0aGUgYWNjZXB0ZWQga2V5IG5hbWVzLlxuICBjb25zdCBrZXlzID0gbmV3IFNldChmbGFncy5tYXAobSA9PiBtLnRvTG93ZXJDYXNlKCkpKTtcbiAgY29uc3QgY2FwdHVyZSA9IGtleXMuZGVsZXRlKFwiY2FwdHVyZVwiKTtcbiAgY29uc3Qgb25jZSA9IGtleXMuZGVsZXRlKFwib25jZVwiKTtcbiAgY29uc3QgcHJldmVudCA9IGtleXMuZGVsZXRlKFwicHJldmVudFwiKTtcbiAgY29uc3Qgc3RvcCA9IGtleXMuZGVsZXRlKFwic3RvcFwiKTtcbiAgY29uc3QgcGFzc2l2ZSA9IGtleXMuZGVsZXRlKFwicGFzc2l2ZVwiKTtcbiAgY29uc3QgcmVxdWlyZWQgPSBzeXN0ZW0uZmlsdGVyKG0gPT4ga2V5cy5kZWxldGUobSkpLm1hcChtID0+IGAke219S2V5YCBhcyBjb25zdCk7XG5cbiAgcmV0dXJuIChlbGVtZW50OiBOb2RlLCBpbnRlcnByZXRlcjogVGVtcGxhdGVJbnRlcnByZXRlciwgcmVuZGVyZXI6IFRyYW5zcGlsZXIpID0+IHtcbiAgICBjb25zdCBvd25lciA9IGludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGluc3RhbmNlID0gb3duZXIuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgICBpZiAoa2V5cy5zaXplICYmICFrZXlzLmhhcyhldmVudC5rZXk/LnRvTG93ZXJDYXNlKCkpICYmICFrZXlzLmhhcyhLRVlfTUFQW2V2ZW50LmtleV0pKSByZXR1cm47XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiByZXF1aXJlZCkgaWYgKCFldmVudFtrZXldKSByZXR1cm47XG5cbiAgICAgIC8vIE5hdGl2ZSBvbmNlIHdvdWxkIGNvbnN1bWUgdGhlIGxpc3RlbmVyIG9uIHRoZSBmaXJzdCB1bm1hdGNoZWQga2V5LlxuICAgICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgICBpZiAob25jZSkgcmVtb3ZlKCk7XG4gICAgICBpZiAocHJldmVudCkgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzdG9wKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNvbnN0IGxpc3RlbmVyU2NvcGUgPSBuZXcgQ2FsbGJhY2tTY29wZShvd25lcik7XG4gICAgICBsaXN0ZW5lclNjb3BlLnZhbHVlcy4kZXZlbnQgPSBldmVudDtcbiAgICAgIGNvbnN0IHJlcG9ydCA9IHJlcG9ydEV2ZW50LmJpbmQobnVsbCwgcmVuZGVyZXIsIGluc3RhbmNlLCBhdHRyKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgbGlzdGVuZXJTY29wZSwgZmFsc2UsIHJlc3VsdCA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgaW5zdGFuY2UsIHJlcG9ydCkpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICAgIGNhcHR1cmU6IGNhcHR1cmUsXG4gICAgICBwYXNzaXZlOiBwYXNzaXZlLFxuICAgICAgc2lnbmFsOiBpbnN0YW5jZT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLFxuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHJlbW92ZSk7XG4gIH07XG59XG5cbi8vIEJpbmQgb25seSB0aGUgZGlhZ25vc3RpYyBjb250ZXh0LiBBbiBpbmxpbmVkIGNsb3N1cmUgY2FuIGtlZXAgdGhlXG4vLyBsaXN0ZW5lciAoaW5jbHVkaW5nIGEgcmVtb3ZlZCByb3cgYW5kIGl0cyBET00gbm9kZSkgdW50aWwgc2V0dGxlbWVudC5cbmZ1bmN0aW9uIHJlcG9ydEV2ZW50KHJlbmRlcmVyOiBUcmFuc3BpbGVyLCBpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBBdHRyaWJ1dGUsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGJpbmRpbmdFcnJvcihlcnJvciwgaW5zdGFuY2UsIGF0dHIsIHJlbmRlcmVyLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IGV2ZW50QmluZGluZyB9IGZyb20gXCIuL2V2ZW50c1wiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY29uc3Qgc3RydWN0dXJhbCA9IFtcIkBpZlwiLCBcIkBlbHNlaWZcIiwgXCJAZWxzZVwiLCBcIkBlYWNoXCJdO1xuY29uc3QgcmVzZXJ2ZWQgPSBbXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdO1xuXG5jbGFzcyBCaW5kaW5ncyB7XG4gIHN0cnVjdHVyZXM6IEF0dHJpYnV0ZVtdID0gW107XG4gIHByaXZhdGUgc291cmNlOiBBdHRyaWJ1dGVbXTtcbiAgcHJpdmF0ZSBuYW1lczogc3RyaW5nW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSB0YWc6IHN0cmluZywgYXR0cmlidXRlczogQXR0cmlidXRlW10pIHtcbiAgICB0aGlzLnNvdXJjZSA9IGF0dHJpYnV0ZXMuc2xpY2UoKTtcbiAgICB0aGlzLm5hbWVzID0gYXR0cmlidXRlcy5tYXAoYXR0ciA9PiB7XG4gICAgICBjb25zdCBuYW1lID0gYXR0ci5uYW1lO1xuICAgICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSB0aGlzLnBsYWluLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSB0aGlzLmV2ZW50cy5wdXNoKGV2ZW50QmluZGluZyhhdHRyKSk7XG4gICAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAOlwiKSkgdGhpcy5hcmdzLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChzdHJ1Y3R1cmFsLmluY2x1ZGVzKG5hbWUpKSB0aGlzLnN0cnVjdHVyZXMucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKHJlc2VydmVkLmluY2x1ZGVzKG5hbWUpIHx8ICh0YWcgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgICAgdGhpcy5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgICAgfSBlbHNlIHRoaXMuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gICAgICByZXR1cm4gbmFtZTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogUmV0dXJuVHlwZTx0eXBlb2YgZXZlbnRCaW5kaW5nPltdID0gW107XG4gIGFyZ3M6IEF0dHJpYnV0ZVtdID0gW107XG4gIGRpcmVjdGl2ZXM6IFJlY29yZDxzdHJpbmcsIEF0dHJpYnV0ZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xufVxuXG5jb25zdCBlbXB0eSA9IG5ldyBCaW5kaW5ncyhcIlwiLCBbXSk7XG5jb25zdCBjYWNoZSA9IG5ldyBXZWFrTWFwPEVsZW1lbnQsIEJpbmRpbmdzPigpO1xuXG4vLyBUZW1wbGF0ZSBub2RlcyBhcmUgc2hhcmVkIGFjcm9zcyByb3dzIGFuZCBpbnN0YW5jZXMuIE9ubHkgY2xhc3NpZnkgc3ludGF4XG4vLyBoZXJlLiBTY29wZXMsIGV4cHJlc3Npb24gcmVzdWx0cyBhbmQgZGlzcG9zZXJzIGJlbG9uZyB0byBpbmRpdmlkdWFsIG1vdW50cy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5ncyhub2RlOiBFbGVtZW50LCByZW5kZXJlcj86IFRyYW5zcGlsZXIpIHtcbiAgaWYgKCFub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZW1wdHk7XG4gIGxldCByZXN1bHQgPSBjYWNoZS5nZXQobm9kZSk7XG4gIGlmICghcmVzdWx0Py5tYXRjaGVzKG5vZGUpKSB7XG4gICAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgICBjYWNoZS5zZXQobm9kZSwgcmVzdWx0KTtcbiAgfVxuICBpZiAocmVzdWx0LnN0cnVjdHVyZXMubGVuZ3RoID4gMSAmJiByZW5kZXJlcj8ubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgcmVuZGVyZXIuZXJyb3IoS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMsIHt9LCBub2RlLm5hbWUpO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGNsYWltLCBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBtb3VudHMsIGRlc3Ryb3lDaGlsZHJlbiwgYmluZGluZ3NGb3IsIHJlcGxhY2VDaGlsZHJlbiwgZmlyc3RDaGlsZCwgZGV0YWNoLCB0cmFja0VmZmVjdCwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IGtleWVkQXJncywgdHlwZSBDb21wb25lbnQsIHR5cGUgQ29tcG9uZW50Q2xhc3MsIHR5cGUgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHsgUm91dGVyLCBSb3V0ZUNvbmZpZywgdGVtcGxhdGVSb3V0ZXMgfSBmcm9tIFwiLi9yb3V0ZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBMb2NhbFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGF0dHJpYnV0ZVdyaXRlciB9IGZyb20gXCIuL2F0dHJpYnV0ZXNcIjtcbmltcG9ydCB7IGJpbmRDb250cm9sLCBzZWxlY3Rpb24sIG9wdGlvbnNDaGFuZ2VkLCBzeW5jQ29udHJvbCwgdmFsdWVDaGFuZ2VkIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcbmltcG9ydCB7IGVmZmVjdCwgcmV0YWluRGVwZW5kZW5jaWVzLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IHBhcnNlQ29tcG9uZW50LCBtb3VudExhenkgfSBmcm9tIFwiLi9sYXp5XCI7XG5pbXBvcnQgeyByZWNvbmNpbGUsIHR5cGUgUmV1c2VPd25lciwgdHlwZSBSb3cgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHsgYXBwZW5kLCBCb3VuZGFyeSwgdHlwZSBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgYmluZGluZ3MsIGNhcHR1cmVTbG90cyB9IGZyb20gXCIuL3RlbXBsYXRlLWJpbmRpbmdzXCI7XG5pbXBvcnQgeyBxdWV1ZVVwZGF0ZSwgaW5Nb3VudCwgc3luY01vdW50LCB1cGRhdGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yLCB0eXBlIEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuZnVuY3Rpb24gaW5zdGFuY2VTY29wZShlbnRpdHk6IG9iamVjdCwgcGFyZW50PzogU2NvcGUpIHtcbiAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUocGFyZW50LCBlbnRpdHkpO1xuICBzY29wZS5jYWxsZXIgPSBwYXJlbnQ7XG4gIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBlbnRpdHkpO1xuICByZXR1cm4gc2NvcGU7XG59XG5cbmZ1bmN0aW9uIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5OiBCb3VuZGFyeSwgdGFzazogKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJvdW5kYXJ5Lm93bmVyO1xuICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCB8fCBib3VuZGFyeS5vdXRlcj8uYmxvY2tlcikgcmV0dXJuO1xuICAgIHRhc2soKTtcbiAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBvcHRpb25zQ2hhbmdlZChib3VuZGFyeS5wYXJlbnQsIGluc3RhbmNlKTtcbiAgfSwgYm91bmRhcnkpO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSwgbW91bnQ/OiBvYmplY3QpIHtcbiAgcmV0dXJuIChwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5kaXNwb3NlZCA6IHBhcmVudCAmJiBiaW5kaW5nc0ZvcihwYXJlbnQpLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSB8fFxuICAgIChtb3VudCAhPT0gdW5kZWZpbmVkICYmIG1vdW50cy5nZXQocGFyZW50KSAhPT0gbW91bnQpO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50LCB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGFwcGVuZChwYXJlbnQsIGNoaWxkKTtcbiAgcmV0dXJuIGJpbmRpbmdzRm9yKGNoaWxkKS4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbDtcbn1cblxudHlwZSBJZkVsc2VOb2RlID0gW0tOb2RlLkVsZW1lbnQ8UmVuZGVyUGFyZW50PiwgS05vZGUuQXR0cmlidXRlLCBLTm9kZS5BdHRyaWJ1dGU/XTtcbnR5cGUgQnJhbmNoID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBtYXRjaDogSWZFbHNlTm9kZSB9O1xuXG5leHBvcnQgY2xhc3MgVHJhbnNwaWxlciBpbXBsZW1lbnRzIEtOb2RlLktOb2RlVmlzaXRvcjx2b2lkLCBSZW5kZXJQYXJlbnQ+IHtcbiAgcHJpdmF0ZSBicmFuY2g/OiBSZXVzZU93bmVyO1xuICBwcml2YXRlIGludGVycHJldGVyID0gbmV3IFRlbXBsYXRlSW50ZXJwcmV0ZXIoKTtcbiAgcHVibGljIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgcHVibGljIG1vZGU6IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiID0gXCJkZXZlbG9wbWVudFwiO1xuXG4gIHJlYWRvbmx5IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcblxuICBjb25zdHJ1Y3RvcihvcHRpb25zPzogeyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbiB9KSB7XG4gICAgdGhpcy5vbkVycm9yID0gb3B0aW9ucz8ub25FcnJvcjtcbiAgICB0aGlzLnJlZ2lzdHJ5ID0geyByb3V0ZXI6IHsgY29tcG9uZW50OiBSb3V0ZXIgfSwgLi4ub3B0aW9ucz8ucmVnaXN0cnkgfTtcbiAgfVxuXG4gIC8vIEFsbCBtb3VudCBwYXRocywgaW5jbHVkaW5nIGRldiBob3QgcmVwbGFjZW1lbnQsIGVudGVyIGhlcmUuIFRoZSBsZXhpY2FsXG4gIC8vIHBhcmVudCBjYW4gZGlmZmVyIGZyb20gdGhlIGFjdGl2ZSBzY29wZSB3aGVuIGEgbGF6eSBpbXBvcnQgcmVzb2x2ZXMuXG4gIHByaXZhdGUgcmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoXG4gICAgaW5zdGFuY2U6IENvbXBvbmVudCAmIHsgJHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfSxcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbGVtZW50OiBIVE1MRWxlbWVudCxcbiAgICBwYXJlbnQ/OiBTY29wZSxcbiAgICBzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+LFxuICAgIGJyYW5jaCA9IHRoaXMuYnJhbmNoXG4gICk6IHZvaWQge1xuICAgIGxldCByZW5kZXJpbmcgPSBmYWxzZSwgcGVuZGluZyA9IGZhbHNlO1xuICAgIC8vIEEgcGFnZSBtYXkgbW91bnQgZHVyaW5nIGEga2V5ZWQgcm93J3MgcmVuZGVyLiBPbmx5IGxleGljYWwgY2hpbGRyZW5cbiAgICAvLyBpbmhlcml0IHRoYXQgcm93J3MgYmxvY2tlcnMgYW5kIGl0cyBzeW5jaHJvbm91cyBtb3VudC5cbiAgICBjb25zdCBjcmVhdGVkSW4gPSBwYXJlbnQgJiYgc3luY01vdW50O1xuICAgIGNvbnN0IHJlbmRlciA9IChpbml0aWFsOiBib29sZWFuKSA9PiB1bnRyYWNrZWQoKCkgPT4gdGhpcy5yZW5kZXJJbih0aGlzLmludGVycHJldGVyLnNjb3BlLCBwYXJlbnQgJiYgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChsZXQgcGFzcyA9IDA7ICFzaWduYWw/LmFib3J0ZWQ7IHBhc3MrKykge1xuICAgICAgICAgIGlmIChwYXNzID09PSAxMDApIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAgICAgaWYgKCghaW5pdGlhbCB8fCBwYXNzKSAmJiAhY2xlYXIodGhpcywgZWxlbWVudCwgc2lnbmFsKSkgcmV0dXJuO1xuICAgICAgICAgIC8vIFJlcXVlc3RzIGZyb20gb25EZXN0cm95IGFyZSBzYXRpc2ZpZWQgYnkgdGhlIHJlbmRlciBhYm91dCB0byBydW4uXG4gICAgICAgICAgcGVuZGluZyA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzbG90cykgaW5zdGFuY2UuJHNsb3RzID0gc2xvdHM7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluc3RhbmNlU2NvcGUoaW5zdGFuY2UsIHBhcmVudCk7XG4gICAgICAgICAgLy8gQSBzaWJsaW5nIGNhbiByZXF1ZXN0IHJlbmRlcigpIGR1cmluZyBzZXR1cC4gU2hhcmUgaXRzIG1vdW50XG4gICAgICAgICAgLy8gb25seSB3aGlsZSB0aGF0IG9yaWdpbmFsIHJlbmRlciBpcyBzdGlsbCBpbiBwcm9ncmVzcy5cbiAgICAgICAgICBjb25zdCBtb3VudCA9IGNyZWF0ZWRJbiAmJiBjcmVhdGVkSW4gPT09IHN5bmNNb3VudCA/IGNyZWF0ZWRJbiA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGVsZW1lbnQpLCBtb3VudCk7XG4gICAgICAgICAgLy8gQSBsYXp5IG9yIG1hbnVhbCByZW5kZXIgY2FuIGNoYW5nZSB0aGUgdGV4dCBvZiBhbiBvcHRpb24uXG4gICAgICAgICAgaWYgKCFtb3VudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCk7XG4gICAgICAgICAgaWYgKGluaXRpYWwgJiYgIXBhc3MgJiYgIXNpZ25hbD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vbk1vdW50Py4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIGlmICghcGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkICYmIHVwZGF0aW5nICE9PSBpbnN0YW5jZSkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vblJlbmRlcj8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgY2xlYXIodGhpcywgZWxlbWVudCwgdW5kZWZpbmVkLCBpbml0aWFsKTtcbiAgICAgICAgfVxuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHJlbmRlcmluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pKTtcbiAgICBpbnN0YW5jZS4kcmVuZGVyID0gKCkgPT4gcmVuZGVyKGZhbHNlKTtcbiAgICByZW5kZXIodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZU5vZGVzKHRhZzogc3RyaW5nKTogS05vZGUuS05vZGVbXSB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W3RhZ107XG4gICAgcmV0dXJuIGVudHJ5Lm5vZGVzID8/PSBwYXJzZUNvbXBvbmVudChlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MpO1xuICB9XG5cbiAgLy8gQSBuZWFyZXIgYWNjZXNzb3Igb3IgZmllbGQgbWFza3MgYW4gaW5oZXJpdGVkIG1ldGhvZCB3aXRob3V0IHJlYWRpbmcgaXQuXG4gIHByaXZhdGUgYmluZE1ldGhvZHMoZW50aXR5OiBhbnkpOiB2b2lkIHtcbiAgICBjb25zdCBzZWVuID0gbmV3IFNldChbXCJjb25zdHJ1Y3RvclwiXSk7XG4gICAgZm9yIChsZXQgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZW50aXR5KTsgcHJvdG8gJiYgcHJvdG8gIT09IE9iamVjdC5wcm90b3R5cGU7IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKSkge1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMocHJvdG8pKSB7XG4gICAgICAgIGlmIChzZWVuLmhhcyhrZXkpIHx8IGRlc2NyaXB0b3IoZW50aXR5LCBrZXkpKSBjb250aW51ZTtcbiAgICAgICAgc2Vlbi5hZGQoa2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAhZGVzY3JpcHRvcihwcm90bywga2V5KT8uZ2V0ICYmIGVudGl0eVtrZXldO1xuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSBcImZ1bmN0aW9uXCIpIGVudGl0eVtrZXldID0gdmFsdWUuYmluZChlbnRpdHkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIENhcHR1cmUgc2NvcGUgYW5kIGJyYW5jaCBmb3IgcXVldWVkIGVmZmVjdHMgYW5kIGRpcmVjdCBrZXllZCByZWZyZXNoZXMuXG4gIC8vIFBhc3NpbmcgYSB0ZW1wbGF0ZSBub2RlIGluc3RhbGxzIGFuIGVmZmVjdCB3aXRoIHNvdXJjZSBkaWFnbm9zdGljcy5cbiAgcHJpdmF0ZSBiaW5kaW5nKG5vZGU6IEtOb2RlLktOb2RlIHwgdW5kZWZpbmVkLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICByZXR1cm4gbm9kZSA/IGVmZmVjdChyZWZyZXNoKSA6IHJlZnJlc2g7XG4gIH1cblxuICBwdWJsaWMgdHJhbnNwaWxlKFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVudGl0eTogYW55LFxuICAgIGNvbnRhaW5lcjogRWxlbWVudFxuICApOiBOb2RlIHtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgaWYgKCFtb3VudCB8fCAhY2xlYXIodGhpcywgY29udGFpbmVyKSkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICBpZiAoZW50aXR5ICYmIHR5cGVvZiBlbnRpdHkgPT09IFwib2JqZWN0XCIpIHRoaXMuYmluZE1ldGhvZHMoZW50aXR5KTtcbiAgICBjb25zdCBzY29wZSA9IGluc3RhbmNlU2NvcGUoZW50aXR5KTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgdW5kZWZpbmVkLCAoKSA9PiBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGNvbnRhaW5lciwgbW91bnQpLCBtb3VudCkpO1xuICAgICAgb3B0aW9uc0NoYW5nZWQoY29udGFpbmVyKTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSBjbGVhcih0aGlzLCBjb250YWluZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gS2VlcCB0aGUgcHVibGljIERPTSB2aXNpdG9yIHNpZ25hdHVyZXMuIEludGVybmFsIHZpc2l0cyBjYW4gYWxzb1xuICAvLyB0YXJnZXQgdGhlIGNvbW1lbnQgcmFuZ2Ugb2YgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZS5cbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHBhcmVudCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBkeW5hbWljID0gbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpO1xuICAgIGNvbnN0IHRleHQgPSBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkeW5hbWljID8gXCJcIiA6IG5vZGUudmFsdWUpO1xuICAgIGlmICghaW5zZXJ0KHBhcmVudCwgdGV4dCkgfHwgIWR5bmFtaWMpIHJldHVybjtcbiAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICBjb25zdCBzdG9wID0gdGhpcy5iaW5kaW5nKG5vZGUsICgpID0+IHtcbiAgICAgIGNvbnN0IG5ld1ZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSk7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgaWYgKCFkaXNwb3NlZCh0ZXh0KSAmJiAhYm91bmRhcnk/LmJsb2NrZXIgJiYgdGV4dC5kYXRhICE9PSBuZXdWYWx1ZSkge1xuICAgICAgICAgIHRleHQuZGF0YSA9IG5ld1ZhbHVlO1xuICAgICAgICAgIG9wdGlvbnNDaGFuZ2VkKHRleHQucGFyZW50Tm9kZSwgaW5zdGFuY2UpO1xuICAgICAgICB9XG4gICAgICB9LCB0ZXh0KTtcbiAgICB9KTtcbiAgICB0cmFja0VmZmVjdCh0ZXh0LCBzdG9wKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEF0dHJpYnV0ZUtOb2RlKG5vZGU6IEtOb2RlLkF0dHJpYnV0ZSwgcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIGlmICghcGFyZW50KSByZXR1cm47XG4gICAgY29uc3QgZWxlbWVudCA9IHBhcmVudCBhcyBFbGVtZW50O1xuICAgIGlmICghbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpKSB7XG4gICAgICBlbGVtZW50LnNldEF0dHJpYnV0ZShub2RlLm5hbWUsIG5vZGUudmFsdWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBBdHRyaWJ1dGVzIGNhbiBiZSByZXBsYWNlZCBpbmRlcGVuZGVudGx5IG9mIHRoZWlyIGVsZW1lbnQuXG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5iaW5kaW5nKG5vZGUsICgpID0+IHtcbiAgICAgIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5vZGUubmFtZSwgdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZS52YWx1ZSkpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2YWx1ZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIH0pKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENvbW1lbnRLTm9kZShfbm9kZTogS05vZGUuQ29tbWVudCwgX3BhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICAvLyB0ZW1wbGF0ZSBjb21tZW50cyBhcmUgc3RyaXBwZWQgZnJvbSBET00gb3V0cHV0XG4gIH1cblxuICAvLyBTbG90IGNvbnRlbnRzIGhhdmUgdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUgYnV0IGJlbG9uZyB0byB0aGUgYnJhbmNoXG4gIC8vIHRoYXQgcmVuZGVyZWQgdGhlbS4gQ2FycnkgYm90aCB0aHJvdWdoIG5lc3RlZCBzdHJ1Y3R1cmFsIHVwZGF0ZXMuXG4gIHByaXZhdGUgcmVuZGVySW48VD4oc2NvcGU6IFNjb3BlLCBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHJlbmRlcjogKCkgPT4gVCk6IFQge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBlbmNsb3NpbmcgPSB0aGlzLmJyYW5jaDtcbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gc2NvcGU7XG4gICAgdGhpcy5icmFuY2ggPSBicmFuY2g7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiByZW5kZXIoKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5icmFuY2ggPSBlbmNsb3Npbmc7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkb0lmKGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10sIHBhcmVudDogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImlmXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGxldCBhY3RpdmU6IEJyYW5jaCB8IHVuZGVmaW5lZDtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuYmluZGluZyhleHByZXNzaW9uc1swXVsxXSwgKCkgPT4ge1xuICAgICAgY29uc3QgcGFyZW50ID0gbmV3IFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgbGV0IHNjb3BlID0gcGFyZW50O1xuICAgICAgbGV0IG1hdGNoOiBJZkVsc2VOb2RlIHwgdW5kZWZpbmVkO1xuICAgICAgbGV0IHNvdXJjZTogS05vZGUuQXR0cmlidXRlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgLy8gQWx0ZXJuYXRlIGRlY2xhcmF0aW9ucyBhcmUgbG9jYWwgdG8gdGhlaXIgb3duIGNvbmRpdGlvbiBhbmQgYm9keS5cbiAgICAgICAgbWF0Y2ggPSBleHByZXNzaW9ucy5maW5kKChbLCBhdHRyLCBsb2NhbF0pID0+IHtcbiAgICAgICAgICBzY29wZSA9IGxvY2FsID8gbmV3IExvY2FsU2NvcGUocGFyZW50KSA6IHBhcmVudDtcbiAgICAgICAgICBpZiAobG9jYWwpIHtcbiAgICAgICAgICAgIHNvdXJjZSA9IGxvY2FsO1xuICAgICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGxvY2FsLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgfVxuICAgICAgICAgIHNvdXJjZSA9IGF0dHI7XG4gICAgICAgICAgcmV0dXJuIGF0dHIubmFtZSA9PT0gXCJAZWxzZVwiIHx8IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgLy8gQSBmYWlsZWQgYnJhbmNoIG11c3Qgbm90IGxlYXZlIGNvbnRyb2xzIGJvdW5kIHRvIGEgcHJldmlvdXMgaXRlbS5cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgICB0aHJvdyBiaW5kaW5nRXJyb3IoZXJyb3IsIGJvdW5kYXJ5Lm93bmVyLCBzb3VyY2UsIHRoaXMubW9kZSk7XG4gICAgICB9XG4gICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICBjb25zdCBmaXJzdCA9IGJvdW5kYXJ5LnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgICAgICBpZiAoYWN0aXZlICYmIGFjdGl2ZS5tYXRjaCA9PT0gbWF0Y2ggJiYgIWFjdGl2ZS5mYWlsZWQpIHtcbiAgICAgICAgICAvLyBSZWZyZXNoIGNvbmRpdGlvbiBhc3NpZ25tZW50cyB3aXRob3V0IGxvc2luZyB0aGUgbW91bnRlZCByZWZlcmVuY2UuXG4gICAgICAgICAgc2NvcGUuc2V0KFwiJHJlZlwiLCBhY3RpdmUuc2NvcGUudmFsdWVzLiRyZWYpO1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5wYXJlbnQgPSBzY29wZS5wYXJlbnQ7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLmluaXQoc2NvcGUudmFsdWVzKTtcbiAgICAgICAgICByZWZyZXNoQ2hpbGRyZW4oZmlyc3QsIGJvdW5kYXJ5LmVuZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgaWYgKCFtYXRjaCB8fCBib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBicmFuY2ggPSB7IG1hdGNoOiBtYXRjaCwgc2NvcGU6IHNjb3BlLCBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsICgpID0+IG1hdGNoWzBdLmFjY2VwdCh0aGlzLCBib3VuZGFyeSkpO1xuICAgICAgICAgIGlmIChzY29wZS5rZXllZCkgYWN0aXZlID0gYnJhbmNoO1xuICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgIC8vIEEgZnJhZ21lbnQgbWF5IGFscmVhZHkgaGF2ZSBtb3VudGVkIHNpYmxpbmdzIGJlZm9yZSBhIGNoaWxkIGZhaWxlZC5cbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGRvRWFjaChlYWNoOiBLTm9kZS5BdHRyaWJ1dGUsIG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudDogUmVuZGVyUGFyZW50LCBrZXlBdHRyPzogS05vZGUuQXR0cmlidXRlKSB7XG4gICAgY29uc3Qgb3JpZ2luYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgYm91bmRhcnkgPSBuZXcgQm91bmRhcnkocGFyZW50LCBcImVhY2hcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCBvcmlnaW5hbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgY29uc3QgbW91bnRlZCA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBSb3c+KCk7XG5cbiAgICBjb25zdCBicmFuY2ggPSB7IGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgIGNvbnN0IHJlbmRlciA9IChzY29wZTogU2NvcGUsIHRhcmdldDogQm91bmRhcnksIG93bmVyID0gYnJhbmNoKSA9PlxuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgb3duZXIsICgpID0+IHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCB0YXJnZXQpKTtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuYmluZGluZyhlYWNoLCAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBbbmFtZSwgaW5kZXhLZXksIGl0ZXJhYmxlXSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShlYWNoLnZhbHVlLCBvcmlnaW5hbFNjb3BlLCB0cnVlKTtcbiAgICAgICAgLy8gQm90aCBpdGVyYXRvcnMgYW5kIGtleXMgbWF5IHJlYWQgc2lnbmFscy4gUmVzb2x2ZSB0aGVtIHVuZGVyXG4gICAgICAgIC8vIHRoZSBsb29wIGVmZmVjdCBiZWZvcmUgc2NoZWR1bGluZyBhbnkgRE9NIGNoYW5nZXMuXG4gICAgICAgIGNvbnN0IHBlbmRpbmcgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgIGNvbnN0IGl0ZW1zOiB1bmtub3duW10gPSBbXTtcbiAgICAgICAgbGV0IGluZGV4ID0gMDtcbiAgICAgICAgY29uc3Qgcm93U2NvcGUgPSAoaXRlbTogdW5rbm93bikgPT4ge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gbmV3IExvY2FsU2NvcGUob3JpZ2luYWxTY29wZSwgdW5kZWZpbmVkLCAhIWtleUF0dHIpO1xuICAgICAgICAgIHNjb3BlLnNldChuYW1lLCBpdGVtKTtcbiAgICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgICB9O1xuICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAoa2V5QXR0cikge1xuICAgICAgICAgICAgY29uc3Qgc2NvcGUgPSByb3dTY29wZShpdGVtKTtcbiAgICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShrZXlBdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgcGVuZGluZy5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIER1cGxpY2F0ZSBrZXkgZGV0ZWN0ZWQgaW4gQGVhY2g6IFwiJHtrZXl9XCIuIFVzZSB1bmlxdWUga2V5cy5gKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHBlbmRpbmcuc2V0KGtleSwgc2NvcGUpO1xuICAgICAgICAgIH0gZWxzZSBpdGVtcy5wdXNoKGl0ZW0pO1xuICAgICAgICB9XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHBlbmRpbmcpIHJldHVybiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVtcykge1xuICAgICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSBicmVhaztcbiAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIG1vdW50ZWQ/LmNsZWFyKCk7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50LCBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKGVsLCB0aGlzKTtcbiAgICAgICAgY29uc3QgYXR0ciA9IGF0dHJzLnN0cnVjdHVyZXNbMF07XG4gICAgICAgIGlmIChhdHRyPy5uYW1lLnN0YXJ0c1dpdGgoXCJAZWxzZVwiKSkge1xuICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwsIHsgbmFtZTogYXR0ci5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQGxldCBhcHBsaWVzIHRvIHRoaXMgZWxlbWVudCBhbmQgbGF0ZXIgc2libGluZ3MuXG4gICAgICAgIGNvbnN0ICRsZXQgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGxldFwiXTtcbiAgICAgICAgaWYgKCRsZXQpIHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBuZXcgTG9jYWxTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgICAgICBpZiAoaW5pdGlhbFNjb3BlLmtleWVkKSB7XG4gICAgICAgICAgICAvLyBBIGRlY2xhcmF0aW9uIGNhbiBwcmVjZWRlIGEgZnJhZ21lbnQgb3IgYW4gZW1wdHkgY29uZGl0aW9uYWwuXG4gICAgICAgICAgICAvLyBLZWVwIGl0cyByZWZyZXNoIGluIGRvY3VtZW50IG9yZGVyIGJlZm9yZSBhbnkgZGVwZW5kZW50IGJpbmRpbmcuXG4gICAgICAgICAgICBjb25zdCBtYXJrZXI6IEJvdW5kTm9kZSA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoXCJsZXRcIik7XG4gICAgICAgICAgICBtYXJrZXIuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChhdHRyPy5uYW1lID09PSBcIkBlYWNoXCIpIHtcbiAgICAgICAgICB0aGlzLmRvRWFjaChhdHRyLCBlbCwgcGFyZW50LCBhdHRycy5kaXJlY3RpdmVzW1wiQGtleVwiXSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgYXR0cl1dO1xuICAgICAgICAgIHdoaWxlIChub2Rlc1tjdXJyZW50XT8udHlwZSA9PT0gXCJlbGVtZW50XCIpIHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSBub2Rlc1tjdXJyZW50XSBhcyBLTm9kZS5FbGVtZW50O1xuICAgICAgICAgICAgY29uc3QgcGxhbiA9IGJpbmRpbmdzKG5leHQsIHRoaXMpO1xuICAgICAgICAgICAgY29uc3QgYnJhbmNoID0gcGxhbi5zdHJ1Y3R1cmVzWzBdO1xuICAgICAgICAgICAgaWYgKCFicmFuY2g/Lm5hbWUuc3RhcnRzV2l0aChcIkBlbHNlXCIpKSBicmVhaztcbiAgICAgICAgICAgIGV4cHJlc3Npb25zLnB1c2goW25leHQsIGJyYW5jaCwgcGxhbi5kaXJlY3RpdmVzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgY3VycmVudCsrO1xuICAgICAgICAgICAgaWYgKGJyYW5jaC5uYW1lID09PSBcIkBlbHNlXCIpIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYWNjZXB0KHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluaXRpYWxTY29wZTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5zdGFuY2UoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBob3N0OiBOb2RlLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikge1xuICAgIC8vIEZpZWxkIGluaXRpYWxpemVycyBjYW4gc3Vic2NyaWJlIGJlZm9yZSB0aGUgY29uc3RydWN0b3IgcmV0dXJucy5cbiAgICBjb25zdCBvd25lciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB1bnRyYWNrZWQoKCkgPT4gbmV3IENsYXNzKHtcbiAgICAgICAgYXJnczogYXJncywgcmVmOiBob3N0LCB0cmFuc3BpbGVyOiB0aGlzLCAkYWJvcnRDb250cm9sbGVyOiBvd25lcixcbiAgICAgIH0pKTtcbiAgICAgIHRoaXMuYmluZE1ldGhvZHMoaW5zdGFuY2UpO1xuICAgICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihob3N0KTtcbiAgICAgIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSA9IGluc3RhbmNlO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGFib3J0T3duZXIob3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBlbGVtZW50OiBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgLy8gUHJvamVjdCBpbiB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZS4gVGhlIHNhbWUgZmluYWxseSBibG9ja1xuICAgICAgICAvLyByZXN0b3JlcyBvdXIgc2NvcGUgZm9yIHNsb3RzLCBlbGVtZW50cyBhbmQgY29tcG9uZW50cy5cbiAgICAgICAgY29uc3QgbmFtZSA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbmFtZVwiXT8udmFsdWUgPz8gXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3QgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJHNsb3RzXCIpPy5bbmFtZV07XG4gICAgICAgIGlmIChzbG90KSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZS5jYWxsZXIgPz8gcmVzdG9yZVNjb3BlO1xuICAgICAgICAgIHRoaXMuY3JlYXRlU2libGluZ3Moc2xvdCwgcGFyZW50KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZvaWRcIikge1xuICAgICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBwYXJlbnQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IHNlbGVjdGlvbi5oYXMocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50KSkge1xuICAgICAgICBzZWxlY3Rpb24uYWRkKGVsZW1lbnQpO1xuICAgICAgfVxuICAgICAgcmVzdG9yZVNjb3BlLnNldChcIiRyZWZcIiwgZWxlbWVudCk7XG5cbiAgICAgIC8vIENvbXBhcmUgYWdhaW5zdCBhbiBlbXB0eSByZWdpc3RyeSB3aXRob3V0IHJlYWRpbmcgYSBsYXp5IGNvbXBvbmVudCBnZXR0ZXIuXG4gICAgICBjb25zdCBjYW5kaWRhdGUgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICBpZiAoY2FuZGlkYXRlICYmIGNhbmRpZGF0ZSAhPT0gKHt9IGFzIENvbXBvbmVudFJlZ2lzdHJ5KVtub2RlLm5hbWVdKSB7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbik7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5hZGQoYXJncyk7XG4gICAgICAgICAgYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkgeyBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpOyB9XG4gICAgICAgICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgLy8gS2VlcCB0aGUgaG9zdCBpbiB0aGUgbGlzdCB1bnRpbCByZXRyeSwgYnV0IHJldGlyZSBjb250cm9sc1xuICAgICAgICAgICAgICAvLyBhbmQgaGFuZGxlcnMgYmVmb3JlIHRoZXkgY2FuIHdyaXRlIHRvIHRoZSBwcmV2aW91cyByZWNvcmQuXG4gICAgICAgICAgICAgIGlmICh0aGlzLmJyYW5jaCkgdGhpcy5icmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgICAgICAgICAgIHJlcGxhY2VDaGlsZHJlbihlbGVtZW50KTtcbiAgICAgICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgaWYgKGVudHJ5Py5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgICAgICAgbW91bnRMYXp5KHRoaXMsIGVsZW1lbnQsIGVudHJ5LCByZXN0b3JlU2NvcGUsIGJyYW5jaCwgKGNscywgZmFsbGJhY2ssIGF0dGFjaGVkKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBub2RlcyA9IGZhbGxiYWNrID8gcGFyc2VDb21wb25lbnQoY2xzKSA6IGVudHJ5Lm5vZGVzO1xuICAgICAgICAgICAgY29uc3Qgb3duZXIgPSBmYWxsYmFjayAmJiBicmFuY2ggPyB7IGJvdW5kYXJ5OiBicmFuY2guYm91bmRhcnkgfSA6IGJyYW5jaDtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIGZhbGxiYWNrID8ge30gOiBhcmdzKTtcbiAgICAgICAgICAgIGlmIChhdHRhY2hlZCgpKSB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cywgb3duZXIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGxpc3RlbiBvZiBhdHRycy5ldmVudHMpIGxpc3RlbihlbGVtZW50LCB0aGlzLmludGVycHJldGVyLCB0aGlzKTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXN0b3JlU2NvcGUuc2V0KHByb3BOYW1lLCBlbGVtZW50KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBlbGVtZW50KTtcbiAgICAgIGNvbnN0IGJpbmRpbmcgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGJpbmRcIl07XG4gICAgICBpZiAoYmluZGluZykge1xuICAgICAgICBiaW5kQ29udHJvbChlbGVtZW50LCAoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYmluZGluZy52YWx1ZSksIGZuID0+IHRoaXMuYmluZGluZyhiaW5kaW5nLCBmbikpO1xuICAgICAgfSBlbHNlIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gQXR0cmlidXRlIGJpbmRpbmdzIG1heSBhbHJlYWR5IGV4aXN0IGJlZm9yZSB0aGUgZWxlbWVudCBpcyBpbnNlcnRlZC5cbiAgICAgIGlmIChlbGVtZW50KSByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgdGhyb3cgZWxlbWVudEVycm9yKGUsIG5vZGUubmFtZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb21wb25lbnRBcmdzKGFyZ3M6IEtOb2RlLkF0dHJpYnV0ZVtdKTogUmVjb3JkPHN0cmluZywgYW55PiB7XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIC9eb24vaS50ZXN0KGtleSkgJiZcbiAgICAgICAgICAvXlxccypbXFx3JC5dK1xccypcXCguKlxcKVxccyokLy50ZXN0KGFyZy52YWx1ZSkgJiYgIWFyZy52YWx1ZS5pbmNsdWRlcyhcIj0+XCIpKSB7XG4gICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFBhc3MgYSBoYW5kbGVyLmApO1xuICAgICAgfVxuICAgICAgcmVzdWx0W2tleV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXJnLnZhbHVlKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIC8vIFRoZSBkZXZlbG9wbWVudCBob3QtcmVwbGFjZW1lbnQgZW5naW5lIGRpc3Bvc2VzIGEgaG9zdCBpbmRlcGVuZGVudGx5LlxuICBwcml2YXRlIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBOb2RlKSB7IGRlc3Ryb3lJbnN0YW5jZShub2RlKTsgfVxuXG4gIHB1YmxpYyBkZXN0cm95KGNvbnRhaW5lcjogRWxlbWVudCk6IHZvaWQge1xuICAgIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXIpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Um9vdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KSB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnJlc29sdmVOb2Rlcyh0YWcpO1xuICAgIGNvbnN0IENsYXNzID0gdGhpcy5yZWdpc3RyeVt0YWddLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcztcbiAgICByZXR1cm4gdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCB0YWcsIENsYXNzLCBhcmdzLCBub2Rlcyk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRDb21wb25lbnQoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlQ29tcG9uZW50KENsYXNzKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGlmICghbW91bnQpIHJldHVybjtcbiAgICBjb25zdCBzdGFsZSA9ICgpID0+IG1vdW50cy5nZXQoY29udGFpbmVyKSAhPT0gbW91bnQgfHwgKGN1cnJlbnQgJiYgIWN1cnJlbnQoKSk7XG4gICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKENsYXNzLCBob3N0LCBhcmdzKTtcbiAgICAvLyBBIGNvbnN0cnVjdG9yIG9yIG9uRGVzdHJveSBob29rIGNhbiBzeW5jaHJvbm91c2x5IG5hdmlnYXRlIGFnYWluLlxuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcHJldmlvdXMgPSBmaXJzdENoaWxkKGNvbnRhaW5lcik7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cykgZGV0YWNoKHByZXZpb3VzLCBjb250YWluZXIpO1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXIsIGhvc3QpO1xuICAgIGlmIChzdGFsZSgpKSB7IHJlbW92ZU5vZGUoaG9zdCk7IHJldHVybjsgfVxuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlbW92ZU5vZGUoaG9zdCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZnVuY3Rpb24gaW1wb3J0ZWQobTogUmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+KSB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKG0pWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF6eShcbiAgaW1wb3J0ZXI6ICgpID0+IFByb21pc2U8UmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+PlxuKTogeyBjb21wb25lbnQ6ICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+OyBsYXp5OiB0cnVlIH0ge1xuICByZXR1cm4ge1xuICAgIGxhenk6IHRydWUsXG4gICAgY29tcG9uZW50OiAoKSA9PiBpbXBvcnRlcigpLnRoZW4oaW1wb3J0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZShzb3VyY2U6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICB0cnkge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KG5vZGVzKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShbZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpXSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zcGlsZShcbiAgc291cmNlOiBzdHJpbmcsXG4gIGVudGl0eT86IHsgW2tleTogc3RyaW5nXTogYW55IH0sXG4gIGNvbnRhaW5lcj86IEhUTUxFbGVtZW50LFxuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5XG4pOiBOb2RlIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiByZWdpc3RyeSB9KTtcbiAgY29uc3QgcmVzdWx0ID0gdHJhbnNwaWxlci50cmFuc3BpbGUobm9kZXMsIGVudGl0eSB8fCB7fSwgY29udGFpbmVyKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJDb25maWcge1xuICByb290Pzogc3RyaW5nIHwgSFRNTEVsZW1lbnQ7XG4gIGVudHJ5Pzogc3RyaW5nO1xuICBhcmdzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xuICBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBib290c3RyYXAoY29uZmlnOiBLYXNwZXJDb25maWcpIHtcbiAgY29uc3Qgcm9vdCA9XG4gICAgdHlwZW9mIGNvbmZpZy5yb290ID09PSBcInN0cmluZ1wiXG4gICAgICA/IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoY29uZmlnLnJvb3QpXG4gICAgICA6IGNvbmZpZy5yb290O1xuXG4gIGlmICghcm9vdCkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgICAgIHsgcm9vdDogY29uZmlnLnJvb3QgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCBlbnRyeVRhZyA9IGNvbmZpZy5lbnRyeSB8fCBcImthc3Blci1hcHBcIjtcbiAgY29uc3Qgc2VsZWN0ZWQgPSBjb25maWcucmVnaXN0cnlbZW50cnlUYWddO1xuICBpZiAoIXNlbGVjdGVkIHx8IHNlbGVjdGVkID09PSAoe30gYXMgQ29tcG9uZW50UmVnaXN0cnkpW2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcihjb25maWcpO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyByZXRpcmluZyB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGJvb3RzdHJhcCB9IGZyb20gXCIuL2thc3BlclwiO1xuaW1wb3J0IHsgc2lnbmFsLCB0eXBlIFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVsZW1lbnRPcHRpb25zIHtcbiAgYXR0cmlidXRlcz86IHJlYWRvbmx5IHN0cmluZ1tdO1xuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG59XG5cbi8qKiBBZGFwdCBhIGNvbXBvbmVudCB0byB0aGUgbmF0aXZlIEN1c3RvbSBFbGVtZW50cyByZWdpc3RyeSBpbiBhIGJyb3dzZXIuICovXG5leHBvcnQgZnVuY3Rpb24ga2FzcGVyRWxlbWVudChjb21wb25lbnQ6IENvbXBvbmVudENsYXNzLCBvcHRpb25zOiBFbGVtZW50T3B0aW9ucyA9IHt9KTogdHlwZW9mIEhUTUxFbGVtZW50IHtcbiAgY29uc3QgbmFtZXMgPSBbLi4ubmV3IFNldChvcHRpb25zLmF0dHJpYnV0ZXMpXTtcbiAgcmV0dXJuIGNsYXNzIGV4dGVuZHMgSFRNTEVsZW1lbnQge1xuICAgIHN0YXRpYyBvYnNlcnZlZEF0dHJpYnV0ZXMgPSBuYW1lcztcbiAgICBwcml2YXRlIGFwcD86IENvbXBvbmVudDtcbiAgICBwcml2YXRlIHJldHJ5aW5nPzogYm9vbGVhbjtcbiAgICBwcml2YXRlIGlucHV0cz86IFJlY29yZDxzdHJpbmcsIFNpZ25hbDxzdHJpbmcgfCBudWxsPj47XG5cbiAgICBjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIGlmICghdGhpcy5pc0Nvbm5lY3RlZCkgcmV0dXJuO1xuICAgICAgLy8gQW4gZW5jbG9zaW5nIGFwcCBjYW4gdGVhciBkb3duIG91ciBob3N0IGJlZm9yZSBkaXNjb25uZWN0IHNldHRsZXMuXG4gICAgICAvLyBBbiBpbnB1dCBtYXAgd2l0aCBubyBhcHAgbWVhbnMgc2V0dXAgb3IgdGVhcmRvd24gaXMgaW4gcHJvZ3Jlc3MuXG4gICAgICBpZiAodGhpcy5pbnB1dHMgJiYgIXRoaXMuYXBwPy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmV0aXJpbmcuaW5jbHVkZXModGhpcykpIHJldHVybiBxdWV1ZU1pY3JvdGFzaygoKSA9PiB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCkpO1xuICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbmFtZXMpIHRoaXMuaW5wdXRzW25hbWVdID0gc2lnbmFsKHRoaXMuZ2V0QXR0cmlidXRlKG5hbWUpKTtcbiAgICAgICAgdGhpcy5hcHAgPSBib290c3RyYXAoe1xuICAgICAgICAgIHJvb3Q6IHRoaXMsXG4gICAgICAgICAgZW50cnk6IFwia2FzcGVyXCIsXG4gICAgICAgICAgcmVnaXN0cnk6IHsgLi4ub3B0aW9ucy5yZWdpc3RyeSwga2FzcGVyOiB7IGNvbXBvbmVudDogY29tcG9uZW50IH0gfSxcbiAgICAgICAgICBhcmdzOiB0aGlzLmlucHV0cyxcbiAgICAgICAgICBtb2RlOiBvcHRpb25zLm1vZGUsXG4gICAgICAgIH0pO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgaWYgKCF0aGlzLmFwcCkgdGhpcy5pbnB1dHMgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYXR0cmlidXRlQ2hhbmdlZENhbGxiYWNrKG5hbWU6IHN0cmluZywgX29sZFZhbHVlOiBzdHJpbmcgfCBudWxsLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgY29uc3QgaW5wdXQgPSB0aGlzLmlucHV0cz8uW25hbWVdO1xuICAgICAgaWYgKGlucHV0KSBpbnB1dC52YWx1ZSA9IHZhbHVlO1xuICAgIH1cblxuICAgIGRpc2Nvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyBET00gbW92ZSBhbHNvIHRyaWdnZXJzIGRpc2Nvbm5lY3QgYW5kIHJlY29ubmVjdC5cbiAgICAgIC8vIElucHV0cyBleGlzdCBiZWZvcmUgYm9vdHN0cmFwIHJldHVybnMsIGV2ZW4gZHVyaW5nIG9uTW91bnQuXG4gICAgICAvLyBBIHJldHJ5IHRoYXQgcmV0aXJlcyBpdHNlbGYgYWdhaW4gbXVzdCBub3QgbG9vcCBpbiBtaWNyb3Rhc2tzLlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmlucHV0cztcbiAgICAgIGNvbnN0IHJldHJ5ID0gIXRoaXMucmV0cnlpbmc7XG4gICAgICBxdWV1ZU1pY3JvdGFzaygoKSA9PiB7XG4gICAgICAgIGNvbnN0IGFwcCA9IHRoaXMuYXBwO1xuICAgICAgICBpZiAoIWFwcCB8fCBwcmV2aW91cyAhPT0gdGhpcy5pbnB1dHMpIHJldHVybjtcbiAgICAgICAgaWYgKCF0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCBhdHRyaWJ1dGUgd3JpdGVycyBiZWZvcmUgdGVhcmRvd24uIEEgc3luY2hyb25vdXMgbW92ZVxuICAgICAgICAgIC8vIGZyb20gb25EZXN0cm95IHdpbGwgYmUgaGFuZGxlZCBieSB0aGUgc2FtZSByZXRyeSBiZWxvdy5cbiAgICAgICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGlmICghY2xlYXIoYXBwLnRyYW5zcGlsZXIsIHRoaXMpKSByZXR1cm47XG4gICAgICAgICAgfSBmaW5hbGx5IHsgdGhpcy5pbnB1dHMgPSB1bmRlZmluZWQ7IH1cbiAgICAgICAgfVxuICAgICAgICBpZiAocmV0cnkgJiYgdGhpcy5pc0Nvbm5lY3RlZCAmJiBhcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkge1xuICAgICAgICAgIHRoaXMucmV0cnlpbmcgPSB0cnVlO1xuICAgICAgICAgIHRyeSB7IHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTsgfSBmaW5hbGx5IHsgdGhpcy5yZXRyeWluZyA9IGZhbHNlOyB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcbn1cbiJdLCJuYW1lcyI6WyJ0ZXh0IiwiU2V0IiwiVGVtcGxhdGUiLCJTdHJpbmciLCJOdW1iZXIiLCJQaXBlbGluZSIsIkRlYnVnIiwiTmV3IiwiVHlwZW9mIiwiVm9pZCIsIlRva2VuVHlwZS5UeXBlb2YiLCJUb2tlblR5cGUuTWludXMiLCJUb2tlblR5cGUuQmFuZyIsIlRva2VuVHlwZS5UaWxkZSIsIlRva2VuVHlwZS5Eb2xsYXIiLCJUb2tlblR5cGUuUGx1c1BsdXMiLCJUb2tlblR5cGUuTWludXNNaW51cyIsIlRva2VuVHlwZS5Fb2YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4iLCJUb2tlblR5cGUuSWRlbnRpZmllciIsIlRva2VuVHlwZS5XaXRoIiwiVG9rZW5UeXBlLk9mIiwiRXhwci5FYWNoIiwiVG9rZW5UeXBlLlNlbWljb2xvbiIsIlRva2VuVHlwZS5FcXVhbCIsIkV4cHIuQmluYXJ5IiwiRXhwci5WYXJpYWJsZSIsIkV4cHIuQXNzaWduIiwiRXhwci5HZXQiLCJFeHByLlNldCIsIktFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUiLCJUb2tlblR5cGUuUGlwZWxpbmUiLCJFeHByLlBpcGVsaW5lIiwiVG9rZW5UeXBlLlF1ZXN0aW9uIiwiVG9rZW5UeXBlLkNvbG9uIiwiRXhwci5UZXJuYXJ5IiwiVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24iLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIlRva2VuVHlwZS5BbmQiLCJUb2tlblR5cGUuT3IiLCJFeHByLkxvZ2ljYWwiLCJFeHByLlR5cGVvZiIsIkV4cHIuVW5hcnkiLCJFeHByLlBvc3RmaXgiLCJUb2tlblR5cGUuTmV3IiwiVG9rZW5UeXBlLlF1ZXN0aW9uRG90IiwiVG9rZW5UeXBlLkxlZnRQYXJlbiIsIlRva2VuVHlwZS5SaWdodFBhcmVuIiwiRXhwci5OZXciLCJFeHByLkNhbGwiLCJUb2tlblR5cGUuTGVmdEJyYWNrZXQiLCJUb2tlblR5cGUuUmlnaHRCcmFja2V0IiwiVG9rZW5UeXBlLkRvdCIsIkV4cHIuS2V5IiwiVG9rZW5UeXBlLkNvbW1hIiwiVG9rZW5UeXBlLkFycm93IiwiVG9rZW5UeXBlLkRvdERvdERvdCIsIkV4cHIuU3ByZWFkIiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2UiLCJUb2tlblR5cGUuRmFsc2UiLCJFeHByLkxpdGVyYWwiLCJUb2tlblR5cGUuVHJ1ZSIsIlRva2VuVHlwZS5OdWxsIiwiVG9rZW5UeXBlLlVuZGVmaW5lZCIsIlRva2VuVHlwZS5OdW1iZXIiLCJUb2tlblR5cGUuU3RyaW5nIiwiVG9rZW5UeXBlLlRlbXBsYXRlIiwiRXhwci5UZW1wbGF0ZSIsIkV4cHIuQXJyb3dGdW5jdGlvbiIsIkV4cHIuR3JvdXBpbmciLCJUb2tlblR5cGUuTGVmdEJyYWNlIiwiRXhwci5MaXN0IiwiVG9rZW5UeXBlLlZvaWQiLCJFeHByLlZvaWQiLCJUb2tlblR5cGUuRGVidWciLCJFeHByLkRlYnVnIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OIiwiRXhwci5EaWN0aW9uYXJ5IiwiS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfQ09NTUVOVCIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIiLCJpbXBvcnRlZCIsIlBhcnNlciIsIktFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04iLCJsb2NhbHMiLCJwcmVmaXgiLCJLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSIsIktFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSIsIlRva2VuVHlwZS5NaW51c0VxdWFsIiwiVG9rZW5UeXBlLlNsYXNoIiwiVG9rZW5UeXBlLlNsYXNoRXF1YWwiLCJUb2tlblR5cGUuU3RhciIsIlRva2VuVHlwZS5TdGFyRXF1YWwiLCJUb2tlblR5cGUuUGVyY2VudCIsIlRva2VuVHlwZS5QZXJjZW50RXF1YWwiLCJUb2tlblR5cGUuUGx1cyIsIlRva2VuVHlwZS5QbHVzRXF1YWwiLCJUb2tlblR5cGUuUGlwZSIsIlRva2VuVHlwZS5DYXJldCIsIlRva2VuVHlwZS5HcmVhdGVyIiwiVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbCIsIlRva2VuVHlwZS5MZXNzIiwiVG9rZW5UeXBlLkxlc3NFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWwiLCJUb2tlblR5cGUuSW5zdGFuY2VvZiIsIlRva2VuVHlwZS5JbiIsIlRva2VuVHlwZS5MZWZ0U2hpZnQiLCJUb2tlblR5cGUuUmlnaHRTaGlmdCIsIktFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLk5PVF9BX0NMQVNTIiwib2JzZXJ2ZSIsIkVsZW1lbnQiLCJhdHRyaWJ1dGVzIiwiY2hpbGRyZW4iLCJLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiTm9kZS5Eb2N0eXBlIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIktFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCIsIk5vZGUuRWxlbWVudCIsIktFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUiLCJOb2RlLkF0dHJpYnV0ZSIsIk5vZGUuVGV4dCIsImVycm9yIiwicGVuZGluZyIsInNpZ25hbCIsImhpc3RvcnkiLCJmbHVzaCIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImZhaWx1cmVzIiwiZGlzcG9zZWQiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsImJpbmRpbmdzIiwiZWZmZWN0cyIsImVsZW1lbnQiLCJjYXVzZSIsIktFcnJvckNvZGUuUlVOVElNRV9FUlJPUiIsImNoZWNrIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJmYWlsdXJlIiwicmVtb3ZlIiwiY29udGVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwicGFyZW50IiwibWF0Y2giLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCJdLCJtYXBwaW5ncyI6IkFBQ08sTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSw0QkFBNEI7QUFDbEMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSxvQkFBb0I7QUFDMUIsTUFBTSwyQkFBMkI7QUFDakMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSx3QkFBd0I7QUFFOUIsTUFBTSxpQ0FBaUM7QUFDdkMsTUFBTSxtQkFBbUI7QUFDekIsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSwwQkFBMEI7QUFDaEMsTUFBTSx3QkFBd0I7QUFDOUIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0sb0JBQW9CO0FBQzFCLE1BQU0sZ0JBQWdCO0FBQ3RCLE1BQU0sd0JBQXdCO0FDMUI5QixNQUFNLGFBQWE7QUFBQTtBQUFBLEVBRXhCLHdCQUF3QjtBQUFBLEVBQ3hCLDJCQUEyQjtBQUFBO0FBQUEsRUFFM0Isc0JBQXNCO0FBQUEsRUFDdEIscUJBQXFCO0FBQUEsRUFDckIsc0JBQXNCO0FBQUE7QUFBQSxFQUV0QixnQkFBZ0I7QUFBQSxFQUNoQix3QkFBd0I7QUFBQSxFQUN4QixtQkFBbUI7QUFBQSxFQUNuQiwwQkFBMEI7QUFBQSxFQUMxQixzQkFBc0I7QUFBQSxFQUN0QixzQkFBc0I7QUFBQSxFQUN0Qix1QkFBdUI7QUFBQSxFQUN2QixjQUFjO0FBQUEsRUFDZCxnQ0FBZ0M7QUFBQTtBQUFBLEVBRWhDLGtCQUFrQjtBQUFBLEVBQ2xCLGdCQUFnQjtBQUFBLEVBQ2hCLHFCQUFxQjtBQUFBLEVBQ3JCLHdCQUF3QjtBQUFBO0FBQUEsRUFFeEIsd0JBQXdCO0FBQUEsRUFDeEIseUJBQXlCO0FBQUEsRUFDekIsdUJBQXVCO0FBQUEsRUFDdkIsd0JBQXdCO0FBQUEsRUFDeEIsZ0JBQWdCO0FBQUEsRUFDaEIsYUFBYTtBQUFBO0FBQUEsRUFFYixtQkFBbUI7QUFBQTtBQUFBLEVBRW5CLGVBQWU7QUFBQSxFQUNmLHVCQUF1QjtBQUN6QjtBQy9CTyxNQUFNLGlCQUFnRTtBQUFBLEVBQzNFLFVBQVUsQ0FBQyxNQUFNLDJCQUEyQixFQUFFLElBQUk7QUFBQSxFQUNsRCxVQUFVLENBQUMsTUFBTSxvQkFBb0IsRUFBRSxHQUFHO0FBQUEsRUFFMUMsVUFBVSxNQUFNO0FBQUEsRUFDaEIsVUFBVSxDQUFDLE1BQU0saUNBQWlDLEVBQUUsS0FBSztBQUFBLEVBQ3pELFVBQVUsQ0FBQyxNQUFNLHlCQUF5QixFQUFFLElBQUk7QUFBQSxFQUVoRCxVQUFVLENBQUMsTUFBTSwyQkFBMkIsRUFBRSxRQUFRO0FBQUEsRUFDdEQsVUFBVSxNQUFNO0FBQUEsRUFDaEIsVUFBVSxNQUFNO0FBQUEsRUFDaEIsVUFBVSxNQUFNO0FBQUEsRUFDaEIsVUFBVSxDQUFDLE1BQU0sY0FBYyxFQUFFLElBQUk7QUFBQSxFQUNyQyxVQUFVLE1BQU07QUFBQSxFQUNoQixVQUFVLENBQUMsTUFBTSxJQUFJLEVBQUUsSUFBSTtBQUFBLEVBQzNCLFVBQVUsTUFBTTtBQUFBLEVBQ2hCLFVBQVUsTUFBTTtBQUFBLEVBRWhCLFVBQVUsQ0FBQyxNQUFNLEdBQUcsRUFBRSxPQUFPLHVCQUF1QixFQUFFLEtBQUs7QUFBQSxFQUMzRCxVQUFVLE1BQU07QUFBQSxFQUNoQixVQUFVLENBQUMsTUFBTSwwQ0FBMEMsRUFBRSxLQUFLO0FBQUEsRUFDbEUsVUFBVSxDQUFDLE1BQU0sb0VBQW9FLEVBQUUsS0FBSztBQUFBLEVBRTVGLFVBQVUsQ0FBQyxNQUFNLDJCQUEyQixFQUFFLE1BQU07QUFBQSxFQUNwRCxVQUFVLENBQUMsTUFBTSwyQkFBMkIsRUFBRSxRQUFRO0FBQUEsRUFDdEQsVUFBVSxDQUFDLE1BQU0sMEJBQTBCLEVBQUUsS0FBSztBQUFBLEVBQ2xELFVBQVUsQ0FBQyxNQUFNLDBCQUEwQixFQUFFLFFBQVE7QUFBQSxFQUNyRCxVQUFVLENBQUMsTUFBTSxHQUFHLEVBQUUsTUFBTTtBQUFBLEVBQzVCLFVBQVUsQ0FBQyxNQUFNLElBQUksRUFBRSxLQUFLO0FBQUEsRUFFNUIsVUFBVSxNQUFNO0FBQUEsRUFFaEIsVUFBVSxDQUFDLE1BQU0sRUFBRTtBQUFBLEVBQ25CLFVBQVUsQ0FBQyxNQUFNLEVBQUU7QUFDckI7QUFFQSxTQUFTLFlBQVksUUFBZ0IsTUFBYyxLQUFzQjtBQUN2RSxRQUFNLFFBQVEsT0FBTyxNQUFNLE1BQU0sS0FBSyxJQUFJLEdBQUcsT0FBTyxDQUFDLENBQUM7QUFDdEQsUUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLE9BQU8sQ0FBQztBQUVsQyxNQUFJLFNBQVM7QUFDYixXQUFTLElBQUksT0FBTyxLQUFLLE1BQU0sUUFBUSxLQUFLO0FBQzFDLGNBQVU7QUFBQSxJQUFPLE1BQU0sT0FBTyxNQUFNLEdBQUcsTUFBTSxNQUFNLElBQUksQ0FBQyxDQUFDO0FBQ3pELFFBQUksTUFBTSxRQUFRLE1BQU0sRUFBRyxXQUFVLE9BQU8sSUFBSSxPQUFPLElBQUksR0FBRyxJQUFJO0FBQUEsRUFDcEU7QUFDQSxTQUFPO0FBQ1Q7QUFxQk8sTUFBTSxvQkFBb0IsTUFBTTtBQUFBLEVBVXJDLFlBQ1MsTUFDQSxPQUFZLENBQUEsR0FDbkIsVUFBOEIsQ0FBQSxHQUM5QjtBQUNBLFVBQU0sRUFBRSxNQUFNLEtBQUssS0FBSyxXQUFXO0FBRW5DLFVBQU0sUUFFSCxPQUFPLFlBQVksZUFBZSxRQUFRLEtBQUssYUFBYTtBQUUvRCxVQUFNLFdBQVcsZUFBZSxJQUFJO0FBQ3BDLFVBQU0sVUFBVSxXQUNaLFNBQVMsSUFBSSxJQUNaLE9BQU8sU0FBUyxXQUFXLE9BQU87QUFFdkMsUUFBSUEsUUFBTyxJQUFJLElBQUksS0FBSyxPQUFPO0FBQy9CLFFBQUksSUFBSyxDQUFBQSxTQUFRO0FBQUEsUUFBVyxHQUFHO0FBQy9CLFFBQUksU0FBUyxVQUFhLGlCQUFnQixZQUFZLFFBQVEsTUFBTSxHQUFHO0FBQ3ZFLFFBQUksTUFBTyxDQUFBQSxTQUFRO0FBQUE7QUFBQSw2Q0FBa0QsS0FBSyxZQUFBLEVBQWMsUUFBUSxLQUFLLEVBQUUsQ0FBQztBQUFBO0FBQ3hHLFVBQU1BLEtBQUk7QUFuQkgsU0FBQSxPQUFBO0FBQ0EsU0FBQSxPQUFBO0FBbUJQLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUNaLFNBQUssTUFBTTtBQUNYLFNBQUssVUFBVTtBQUFBLEVBQ2pCO0FBQUEsRUFFTyxTQUEyQjtBQUNoQyxVQUFNLEVBQUUsTUFBTSxTQUFTLE1BQU0sTUFBTSxLQUFLLFdBQVcsU0FBUyxXQUFXLEtBQUEsSUFBUztBQUVoRixXQUFPO0FBQUEsTUFBRTtBQUFBLE1BQVk7QUFBQSxNQUFrQjtBQUFBLE1BQVk7QUFBQSxNQUFZLFFBQVE7QUFBQSxNQUNyRTtBQUFBLE1BQXNCLEtBQUs7QUFBQSxNQUFTO0FBQUEsTUFBc0I7QUFBQSxJQUFBO0FBQUEsRUFDOUQ7QUFBQSxFQUVPLFFBQVEsU0FBdUI7QUFDcEMsUUFBSSxDQUFDLEtBQUssU0FBUztBQUNqQixXQUFLLFVBQVU7QUFDZixXQUFLLFdBQVc7QUFBQSxRQUFXLE9BQU87QUFBQSxJQUNwQztBQUNBLFdBQU87QUFBQSxFQUNUO0FBQ0Y7QUN6SE8sTUFBZSxLQUFLO0FBQUE7QUFBQSxFQUl6QixjQUFjO0FBQUEsRUFBRTtBQUVsQjtBQStCTyxNQUFNLHNCQUFzQixLQUFLO0FBQUEsRUFJcEMsWUFBWSxRQUFpQixNQUFZLE1BQWM7QUFDbkQsVUFBQTtBQUNBLFNBQUssU0FBUztBQUNkLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSx1QkFBdUIsSUFBSTtBQUFBLEVBQzlDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxlQUFlLEtBQUs7QUFBQSxFQUk3QixZQUFZLE1BQWEsT0FBYSxNQUFjO0FBQ2hELFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsZ0JBQWdCLElBQUk7QUFBQSxFQUN2QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sZUFBZSxLQUFLO0FBQUEsRUFLN0IsWUFBWSxNQUFZLFVBQWlCLE9BQWEsTUFBYztBQUNoRSxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxXQUFXO0FBQ2hCLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxnQkFBZ0IsSUFBSTtBQUFBLEVBQ3ZDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxhQUFhLEtBQUs7QUFBQSxFQU0zQixZQUFZLFFBQWMsT0FBYyxNQUFjLE1BQWMsV0FBVyxPQUFPO0FBQ2xGLFVBQUE7QUFDQSxTQUFLLFNBQVM7QUFDZCxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFDWixTQUFLLE9BQU87QUFDWixTQUFLLFdBQVc7QUFBQSxFQUNwQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsY0FBYyxJQUFJO0FBQUEsRUFDckM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7Y0FFTyxNQUFNLGNBQWMsS0FBSztBQUFBLEVBRzVCLFlBQVksT0FBYSxNQUFjO0FBQ25DLFVBQUE7QUFDQSxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsZUFBZSxJQUFJO0FBQUEsRUFDdEM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLG1CQUFtQixLQUFLO0FBQUEsRUFHakMsWUFBWSxZQUFvQixNQUFjO0FBQzFDLFVBQUE7QUFDQSxTQUFLLGFBQWE7QUFDbEIsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLG9CQUFvQixJQUFJO0FBQUEsRUFDM0M7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGFBQWEsS0FBSztBQUFBLEVBSzNCLFlBQVksTUFBYSxLQUFZLFVBQWdCLE1BQWM7QUFDL0QsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssTUFBTTtBQUNYLFNBQUssV0FBVztBQUNoQixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsY0FBYyxJQUFJO0FBQUEsRUFDckM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLFlBQVksS0FBSztBQUFBLEVBSzFCLFlBQVksUUFBYyxLQUFXLE1BQWlCLE1BQWM7QUFDaEUsVUFBQTtBQUNBLFNBQUssU0FBUztBQUNkLFNBQUssTUFBTTtBQUNYLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxhQUFhLElBQUk7QUFBQSxFQUNwQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0saUJBQWlCLEtBQUs7QUFBQSxFQUcvQixZQUFZLFlBQWtCLE1BQWM7QUFDeEMsVUFBQTtBQUNBLFNBQUssYUFBYTtBQUNsQixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsa0JBQWtCLElBQUk7QUFBQSxFQUN6QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sWUFBWSxLQUFLO0FBQUEsRUFHMUIsWUFBWSxNQUFhLE1BQWM7QUFDbkMsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxhQUFhLElBQUk7QUFBQSxFQUNwQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sZ0JBQWdCLEtBQUs7QUFBQSxFQUs5QixZQUFZLE1BQVksVUFBaUIsT0FBYSxNQUFjO0FBQ2hFLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFdBQVc7QUFDaEIsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGlCQUFpQixJQUFJO0FBQUEsRUFDeEM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGFBQWEsS0FBSztBQUFBLEVBRzNCLFlBQVksT0FBZSxNQUFjO0FBQ3JDLFVBQUE7QUFDQSxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsY0FBYyxJQUFJO0FBQUEsRUFDckM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGdCQUFnQixLQUFLO0FBQUEsRUFHOUIsWUFBWSxPQUFZLE1BQWM7QUFDbEMsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxpQkFBaUIsSUFBSTtBQUFBLEVBQ3hDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO1lBRU8sTUFBTSxZQUFZLEtBQUs7QUFBQSxFQUkxQixZQUFZLE9BQWEsTUFBYyxNQUFjO0FBQ2pELFVBQUE7QUFDQSxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFDWixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsYUFBYSxJQUFJO0FBQUEsRUFDcEM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLHVCQUF1QixLQUFLO0FBQUEsRUFJckMsWUFBWSxNQUFZLE9BQWEsTUFBYztBQUMvQyxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLHdCQUF3QixJQUFJO0FBQUEsRUFDL0M7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGdCQUFnQixLQUFLO0FBQUEsRUFJOUIsWUFBWSxRQUFjLFdBQW1CLE1BQWM7QUFDdkQsVUFBQTtBQUNBLFNBQUssU0FBUztBQUNkLFNBQUssWUFBWTtBQUNqQixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsaUJBQWlCLElBQUk7QUFBQSxFQUN4QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtZQUVPLE1BQU1DLGFBQVksS0FBSztBQUFBLEVBSzFCLFlBQVksUUFBYyxLQUFXLE9BQWEsTUFBYztBQUM1RCxVQUFBO0FBQ0EsU0FBSyxTQUFTO0FBQ2QsU0FBSyxNQUFNO0FBQ1gsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGFBQWEsSUFBSTtBQUFBLEVBQ3BDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO2lCQUVPLE1BQU0saUJBQWlCLEtBQUs7QUFBQSxFQUkvQixZQUFZLE1BQVksT0FBYSxNQUFjO0FBQy9DLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsa0JBQWtCLElBQUk7QUFBQSxFQUN6QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sZUFBZSxLQUFLO0FBQUEsRUFHN0IsWUFBWSxPQUFhLE1BQWM7QUFDbkMsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxnQkFBZ0IsSUFBSTtBQUFBLEVBQ3ZDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO2lCQUVPLE1BQU0saUJBQWlCLEtBQUs7QUFBQSxFQUcvQixZQUFZLE9BQWUsTUFBYztBQUNyQyxVQUFBO0FBQ0EsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGtCQUFrQixJQUFJO0FBQUEsRUFDekM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGdCQUFnQixLQUFLO0FBQUEsRUFLOUIsWUFBWSxXQUFpQixVQUFnQixVQUFnQixNQUFjO0FBQ3ZFLFVBQUE7QUFDQSxTQUFLLFlBQVk7QUFDakIsU0FBSyxXQUFXO0FBQ2hCLFNBQUssV0FBVztBQUNoQixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsaUJBQWlCLElBQUk7QUFBQSxFQUN4QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtlQUVPLE1BQU0sZUFBZSxLQUFLO0FBQUEsRUFHN0IsWUFBWSxPQUFhLE1BQWM7QUFDbkMsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxnQkFBZ0IsSUFBSTtBQUFBLEVBQ3ZDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxjQUFjLEtBQUs7QUFBQSxFQUk1QixZQUFZLFVBQWlCLE9BQWEsTUFBYztBQUNwRCxVQUFBO0FBQ0EsU0FBSyxXQUFXO0FBQ2hCLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxlQUFlLElBQUk7QUFBQSxFQUN0QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0saUJBQWlCLEtBQUs7QUFBQSxFQUcvQixZQUFZLE1BQWEsTUFBYztBQUNuQyxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGtCQUFrQixJQUFJO0FBQUEsRUFDekM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7YUFFTyxNQUFNLGFBQWEsS0FBSztBQUFBLEVBRzNCLFlBQVksT0FBYSxNQUFjO0FBQ25DLFVBQUE7QUFDQSxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsY0FBYyxJQUFJO0FBQUEsRUFDckM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUNqaEJPLE1BQU0sYUFBYTtBQUMxQixNQUFNLGFBQWE7QUFDbkIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0sYUFBYTtBQUNuQixNQUFNLGNBQWM7QUFDcEIsTUFBTSxXQUFXO0FBQ2pCLE1BQU0sYUFBYTtBQUNuQixNQUFNLFFBQVE7QUFDZCxNQUFNLFdBQVc7QUFDakIsTUFBTSxpQkFBaUI7QUFJaEIsTUFBTSxjQUFjO0FBQUE7QUFBQSxFQUV6QixDQUFDLEtBQUs7QUFBQSxFQUNOLENBQUMsT0FBTztBQUFBO0FBQUEsRUFHUixDQUFDLGFBQWEsR0FBRyxHQUFHO0FBQUEsRUFDcEIsQ0FBQyxRQUFRO0FBQUEsRUFDVCxDQUFDLFNBQVMsYUFBYSxHQUFHO0FBQUEsRUFDMUIsQ0FBQyxTQUFTLEdBQUcsR0FBRztBQUFBLEVBQ2hCLENBQUMsUUFBUTtBQUFBLEVBQ1QsQ0FBQyxPQUFPLEdBQUcsR0FBRztBQUFBLEVBQ2QsQ0FBQyxRQUFRLEdBQUcsR0FBRztBQUFBLEVBQ2YsQ0FBQyxhQUFhLEdBQUcsR0FBRztBQUFBLEVBQ3BCLENBQUMsZUFBZSxHQUFHLEdBQUc7QUFBQSxFQUN0QixDQUFDLGFBQWEsR0FBRyxHQUFHO0FBQUEsRUFDcEIsQ0FBQyxXQUFXLGdCQUFnQixHQUFHO0FBQUEsRUFDL0IsQ0FBQyxRQUFRLFlBQVksR0FBRztBQUFBLEVBQ3hCLENBQUMsY0FBYyxHQUFHLEdBQUc7QUFBQSxFQUNyQixDQUFDLGdCQUFnQixHQUFHLEdBQUc7QUFBQSxFQUN2QixDQUFDLGNBQWMsR0FBRyxHQUFHO0FBQUEsRUFDckIsQ0FBQyxhQUFhLEdBQUcsR0FBRztBQUFBLEVBQ3BCLENBQUMsU0FBUyxnQkFBZ0IsR0FBRztBQUFBLEVBQzdCLENBQUMsUUFBUSxnQkFBZ0IsR0FBRztBQUFBO0FBQUEsRUFHNUIsQ0FBQyxTQUFTLEdBQUcsTUFBTSxJQUFJO0FBQUEsRUFDdkIsQ0FBQyxRQUFRLEdBQUcsR0FBRztBQUFBLEVBQ2YsQ0FBQyxhQUFhLFVBQVUsSUFBSTtBQUFBLEVBQzVCLENBQUMsa0JBQWtCLFVBQVUsS0FBSztBQUFBLEVBQ2xDLENBQUMsU0FBUyxHQUFHLEdBQUc7QUFBQSxFQUNoQixDQUFDLFNBQVMsWUFBWSxHQUFHO0FBQUEsRUFDekIsQ0FBQyxjQUFjLFVBQVUsSUFBSTtBQUFBLEVBQzdCLENBQUMsbUJBQW1CLFVBQVUsS0FBSztBQUFBLEVBQ25DLENBQUMsV0FBVyxZQUFZLEdBQUc7QUFBQSxFQUMzQixDQUFDLGdCQUFnQixZQUFZLElBQUk7QUFBQSxFQUNqQyxDQUFDLFFBQVEsWUFBWSxHQUFHO0FBQUEsRUFDeEIsQ0FBQyxhQUFhLFlBQVksSUFBSTtBQUFBLEVBQzlCLENBQUMsU0FBUyxVQUFVLEdBQUc7QUFBQSxFQUN2QixDQUFDLGNBQWMsWUFBWSxJQUFJO0FBQUEsRUFDL0IsQ0FBQyxjQUFjLEdBQUcsSUFBSTtBQUFBLEVBQ3RCLENBQUMsZ0JBQWdCLFlBQVksSUFBSTtBQUFBLEVBQ2pDLENBQUMsUUFBUSxVQUFVLEdBQUc7QUFBQSxFQUN0QixDQUFDLGFBQWEsWUFBWSxJQUFJO0FBQUEsRUFDOUIsQ0FBQyxZQUFZLEdBQUcsSUFBSTtBQUFBLEVBQ3BCLENBQUMsWUFBWSxHQUFHLEdBQUc7QUFBQSxFQUNuQixDQUFDLGVBQWUsR0FBRyxJQUFJO0FBQUEsRUFDdkIsQ0FBQyxvQkFBb0IsR0FBRyxJQUFJO0FBQUEsRUFDNUIsQ0FBQyxjQUFjLFlBQVksSUFBSTtBQUFBLEVBQy9CLENBQUMsYUFBYSxZQUFZLElBQUk7QUFBQSxFQUM5QixDQUFDLFVBQVUsR0FBRyxJQUFJO0FBQUEsRUFDbEIsQ0FBQyxhQUFhLEdBQUcsS0FBSztBQUFBLEVBQ3RCLENBQUMsb0JBQW9CLEdBQUcsS0FBSztBQUFBO0FBQUEsRUFHN0IsQ0FBQyxZQUFZO0FBQUEsRUFDYixDQUFDLFVBQVU7QUFBQSxFQUNYLENBQUMsUUFBUTtBQUFBLEVBQ1QsQ0FBQyxRQUFRO0FBQUE7QUFBQSxFQUdULENBQUMsYUFBYSxPQUFPLElBQUk7QUFBQSxFQUN6QixDQUFDLGNBQWMsT0FBTyxJQUFJO0FBQUEsRUFDMUIsQ0FBQyxZQUFZLEdBQUcsSUFBSTtBQUFBLEVBQ3BCLENBQUMsU0FBUyxHQUFHLEdBQUc7QUFBQTtBQUFBLEVBR2hCLENBQUMsT0FBTyxhQUFhLElBQUk7QUFBQSxFQUN6QixDQUFDLE9BQU87QUFBQSxFQUNSLENBQUMsT0FBTztBQUFBLEVBQ1IsQ0FBQyxPQUFPO0FBQUEsRUFDUixDQUFDLE1BQU0sVUFBVTtBQUFBLEVBQ2pCLENBQUMsY0FBYyxVQUFVO0FBQUEsRUFDekIsQ0FBQyxLQUFLO0FBQUEsRUFDTixDQUFDLE1BQU07QUFBQSxFQUNQLENBQUMsV0FBVztBQUFBLEVBQ1osQ0FBQyxJQUFJO0FBQUEsRUFDTCxDQUFDLE1BQU0sWUFBWSxJQUFJO0FBQUEsRUFDdkIsQ0FBQyxNQUFNO0FBQUEsRUFDUCxDQUFDLFFBQVE7QUFBQSxFQUNULENBQUMsTUFBTTtBQUFBLEVBQ1AsQ0FBQyxNQUFNO0FBQ1Q7QUFFTyxTQUFTLFdBQVcsTUFBaUI7QUFDMUMsU0FBTyxZQUFZLElBQUksSUFBSSxDQUFDLEtBQUs7QUFDbkM7QUFvQk8sTUFBTSxNQUFNO0FBQUEsRUFRakIsWUFDRSxNQUNBLFFBQ0EsU0FDQSxNQUNBLEtBQ0E7QUFDQSxTQUFLLE9BQU8sWUFBWSxJQUFJLElBQUksQ0FBQztBQUNqQyxTQUFLLE9BQU87QUFDWixTQUFLLFNBQVM7QUFDZCxTQUFLLFVBQVU7QUFDZixTQUFLLE9BQU87QUFDWixTQUFLLE1BQU07QUFBQSxFQUNiO0FBQUEsRUFFTyxXQUFXO0FBQ2hCLFdBQU8sS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLLE1BQU07QUFBQSxFQUN4QztBQUNGO0FBRU8sTUFBTSxjQUFjLENBQUMsS0FBSyxNQUFNLEtBQU0sSUFBSTtBQUUxQyxNQUFNLGtCQUFrQjtBQUFBLEVBQzdCO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUNGO0FDcktPLE1BQU0sTUFBTTtBQUlaLE1BQU0sUUFBUTtBQUNkLE1BQU0sUUFBUTtBQUNkLE1BQU0sU0FBUztBQUNmLE1BQU0sTUFBTTtBQUVaLE1BQU0sWUFBWTtBQUNsQixNQUFNLGNBQWM7QUFDcEIsTUFBTSxZQUFZO0FBQ2xCLE1BQU0sVUFBVTtBQUNoQixNQUFNLE9BQU87QUFDYixNQUFNLGFBQWE7QUFDbkIsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sYUFBYTtBQUNuQixNQUFNLFlBQVk7QUFDbEIsTUFBTSxRQUFRO0FBQ2QsTUFBTSxPQUFPO0FBQ2IsTUFBTSxRQUFRO0FBQ2QsTUFBTSxPQUFPO0FBQ2IsTUFBTSxZQUFZO0FBQ2xCLE1BQU0saUJBQWlCO0FBQ3ZCLE1BQU0sUUFBUTtBQUNkLE1BQU0sUUFBUTtBQUNkLE1BQU0sYUFBYTtBQUNuQixNQUFNLGtCQUFrQjtBQUN4QixNQUFNLFVBQVU7QUFDaEIsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sT0FBTztBQUNiLE1BQU0sWUFBWTtBQUNsQixNQUFNLFFBQVE7QUFDZCxNQUFNLGFBQWE7QUFDbkIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sZUFBZTtBQUNyQixNQUFNLE9BQU87QUFDYixNQUFNLFlBQVk7QUFDbEIsTUFBTSxXQUFXO0FBQ2pCLE1BQU0sV0FBVztBQUNqQixNQUFNLGNBQWM7QUFDcEIsTUFBTSxtQkFBbUI7QUFDekIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sWUFBWTtBQUVsQixNQUFNLFlBQVk7QUFFbEIsTUFBTSxhQUFhO0FBQ25CLE1BQU1DLFlBQVc7QUFDakIsTUFBTUMsV0FBUztBQUNmLE1BQU1DLFdBQVM7QUFDZixNQUFNLFlBQVk7QUFDbEIsTUFBTSxhQUFhO0FBQ25CLE1BQU1DLFlBQVc7QUFDakIsTUFBTSxRQUFRO0FBQ2QsTUFBTSxNQUFNO0FBRVosTUFBTUMsU0FBUTtBQUNkLE1BQU0sUUFBUTtBQUNkLE1BQU0sS0FBSztBQUNYLE1BQU0sYUFBYTtBQUNuQixNQUFNQyxPQUFNO0FBQ1osTUFBTSxPQUFPO0FBQ2IsTUFBTSxZQUFZO0FBQ2xCLE1BQU0sS0FBSztBQUNYLE1BQU0sS0FBSztBQUNYLE1BQU0sT0FBTztBQUNiLE1BQU1DLFVBQVM7QUFDZixNQUFNQyxRQUFPO0FBQ2IsTUFBTSxPQUFPO0FDaEVwQixNQUFNLDZCQUE2QixJQUFhO0FBQUEsRUFDOUNDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQUFBLEVBQ0FDO0FBQ0YsQ0FBQztBQUVNLE1BQU0saUJBQWlCO0FBQUEsRUFLckIsTUFBTSxRQUFpQixTQUFTLElBQWlCO0FBQ3RELFNBQUssVUFBVTtBQUNmLFNBQUssU0FBUztBQUNkLFNBQUssU0FBUztBQUNkLFVBQU0sY0FBMkIsQ0FBQTtBQUNqQyxXQUFPLEtBQUssT0FBTyxTQUFTQyxLQUFlO0FBQ3pDLGtCQUFZLEtBQUssS0FBSyxZQUFZO0FBQUEsSUFDcEM7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRVEsTUFBTSxNQUFrQztBQUM5QyxRQUFJLEtBQUssT0FBTyxTQUFTLEtBQU0sUUFBTyxLQUFLLFFBQUE7QUFBQSxFQUM3QztBQUFBLEVBRVEsVUFBaUI7QUFDdkIsVUFBTSxRQUFRLEtBQUssS0FBQTtBQUNuQixRQUFJLE1BQU0sU0FBU0EsSUFBZSxNQUFLO0FBQ3ZDLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxPQUFjO0FBQ3BCLFdBQU8sS0FBSyxPQUFPLEtBQUssT0FBTztBQUFBLEVBQ2pDO0FBQUEsRUFFUSxXQUFrQjtBQUN4QixXQUFPLEtBQUssT0FBTyxLQUFLLFVBQVUsQ0FBQztBQUFBLEVBQ3JDO0FBQUEsRUFFUSxRQUFRLE1BQWUsU0FBd0I7QUFDckQsVUFBTSxRQUFRLEtBQUssS0FBQTtBQUNuQixRQUFJLE1BQU0sU0FBUyxLQUFNLFFBQU8sS0FBSyxRQUFBO0FBQ3JDLFdBQU8sS0FBSyxNQUFNQyxrQkFBNkIsT0FBTyxFQUFFLFNBQWtCLE9BQU8sTUFBTSxRQUFRO0FBQUEsRUFDakc7QUFBQSxFQUVRLE1BQU0sTUFBc0IsT0FBYyxPQUFZLENBQUEsR0FBUztBQUNyRSxVQUFNLElBQUksWUFBWSxNQUFNLE1BQU0sRUFBRSxNQUFNLE1BQU0sTUFBTSxLQUFLLE1BQU0sS0FBSyxRQUFRLEtBQUssUUFBUTtBQUFBLEVBQzdGO0FBQUEsRUFFTyxRQUFRLFFBQWlCLFNBQVMsSUFBZTtBQUN0RCxTQUFLLFNBQVM7QUFDZCxTQUFLLFVBQVU7QUFDZixTQUFLLFNBQVM7QUFFZCxVQUFNLE9BQU8sS0FBSyxRQUFRQyxZQUFzQiw0QkFBNEI7QUFDNUUsVUFBTSxNQUFNLEtBQUssTUFBTUMsSUFBYyxJQUNqQyxLQUFLLFFBQVFELFlBQXNCLDhCQUE4QixJQUFJO0FBQ3pFLFNBQUssUUFBUUUsSUFBYyx3QkFBd0I7QUFDbkQsVUFBTSxXQUFXLEtBQUssV0FBQTtBQUN0QixTQUFLLFFBQVFKLEtBQWUsdUJBQXVCO0FBRW5ELFdBQU8sSUFBSUssS0FBVSxNQUFNLEtBQUssVUFBVSxLQUFLLElBQUk7QUFBQSxFQUNyRDtBQUFBLEVBRVEsYUFBd0I7QUFDOUIsVUFBTSxhQUFhLEtBQUssV0FBQTtBQUN4QixXQUFPLEtBQUssTUFBTUMsU0FBbUIsR0FBRztBQUFBLElBQXdCO0FBQ2hFLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxhQUF3QjtBQUM5QixVQUFNLE9BQWtCLEtBQUssU0FBQTtBQUM3QixRQUFJLFdBQVcsS0FBSyxLQUFBLEVBQU8sSUFBSSxNQUFNLFlBQVk7QUFDL0MsWUFBTSxXQUFXLEtBQUssUUFBQTtBQUN0QixZQUFNLFFBQVEsS0FBSyxXQUFBO0FBR25CLFlBQU0sUUFBUSxTQUFTLFNBQVNDLFFBQzVCLFFBQVEsSUFBSUMsT0FBWSxNQUFNLFVBQVUsT0FBTyxTQUFTLElBQUk7QUFDaEUsVUFBSSxnQkFBZ0JDLFNBQWUsUUFBTyxJQUFJQyxPQUFZLEtBQUssTUFBTSxPQUFPLEtBQUssSUFBSTtBQUNyRixVQUFJLGdCQUFnQkMsSUFBVSxRQUFPLElBQUlDLE1BQVMsS0FBSyxRQUFRLEtBQUssS0FBSyxPQUFPLEtBQUssSUFBSTtBQUN6RixXQUFLLE1BQU1DLGdCQUEyQixRQUFRO0FBQUEsSUFDaEQ7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRVEsV0FBc0I7QUFDNUIsUUFBSSxPQUFPLEtBQUssUUFBQTtBQUNoQixXQUFPLEtBQUssTUFBTUMsU0FBa0IsR0FBRztBQUNyQyxZQUFNLFFBQVEsS0FBSyxRQUFBO0FBQ25CLGFBQU8sSUFBSUMsV0FBYyxNQUFNLE9BQU8sS0FBSyxJQUFJO0FBQUEsSUFDakQ7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRVEsVUFBcUI7QUFDM0IsVUFBTSxPQUFPLEtBQUssZUFBQTtBQUNsQixRQUFJLEtBQUssTUFBTUMsUUFBa0IsR0FBRztBQUNsQyxZQUFNLFdBQXNCLEtBQUssUUFBQTtBQUNqQyxXQUFLLFFBQVFDLE9BQWlCLHlDQUF5QztBQUN2RSxZQUFNLFdBQXNCLEtBQUssUUFBQTtBQUNqQyxhQUFPLElBQUlDLFFBQWEsTUFBTSxVQUFVLFVBQVUsS0FBSyxJQUFJO0FBQUEsSUFDN0Q7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRVEsaUJBQTRCO0FBQ2xDLFVBQU0sT0FBTyxLQUFLLE9BQUE7QUFDbEIsUUFBSSxLQUFLLE1BQU1DLGdCQUEwQixHQUFHO0FBQzFDLFlBQU0sWUFBdUIsS0FBSyxlQUFBO0FBQ2xDLGFBQU8sSUFBSUMsZUFBb0IsTUFBTSxXQUFXLEtBQUssSUFBSTtBQUFBLElBQzNEO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFBQTtBQUFBLEVBR1EsT0FBTyxNQUFNLGFBQWEsR0FBYztBQUM5QyxRQUFJLE9BQU8sS0FBSyxNQUFBO0FBQ2hCLFdBQU8sTUFBTTtBQUNYLFlBQU0sT0FBTyxXQUFXLEtBQUssS0FBQSxFQUFPLElBQUk7QUFDeEMsVUFBSSxPQUFPLElBQUssUUFBTztBQUN2QixZQUFNLFdBQVcsS0FBSyxRQUFBO0FBQ3RCLFlBQU0sUUFBUSxLQUFLLE9BQU8sT0FBTyxDQUFDO0FBQ2xDLFlBQU1DLFFBQU8sU0FBUyxTQUFTQyxPQUFpQixTQUFTLFNBQVNDLEtBQzlEQyxVQUFlaEI7QUFDbkIsYUFBTyxJQUFJYSxNQUFLLE1BQU0sVUFBVSxPQUFPLFNBQVMsSUFBSTtBQUFBLElBQ3REO0FBQUEsRUFDRjtBQUFBLEVBRVEsUUFBbUI7QUFDekIsUUFBSSxPQUFPLElBQUksS0FBSyxLQUFBLEVBQU8sSUFBSSxHQUFHO0FBQ2hDLFlBQU0sV0FBVyxLQUFLLFFBQUE7QUFDdEIsWUFBTSxRQUFtQixLQUFLLE1BQUE7QUFDOUIsYUFBTyxTQUFTLFNBQVM1QixVQUNyQixJQUFJZ0MsU0FBWSxPQUFPLFNBQVMsSUFBSSxJQUFJLElBQUlDLE1BQVcsVUFBVSxPQUFPLFNBQVMsSUFBSTtBQUFBLElBQzNGO0FBQ0EsVUFBTSxPQUFPLEtBQUssS0FBQTtBQUNsQixVQUFNLFVBQVUsS0FBSyxNQUFNNUIsUUFBa0IsS0FBSyxLQUFLLE1BQU1DLFVBQW9CO0FBQ2pGLFdBQU8sVUFDSCxJQUFJNEIsUUFBYSxNQUFNLFFBQVEsU0FBUzdCLFdBQXFCLElBQUksSUFBSSxLQUFLLElBQUksSUFBSTtBQUFBLEVBQ3hGO0FBQUEsRUFFUSxPQUFrQjtBQUN4QixRQUFJLFlBQVksS0FBSyxNQUFNOEIsSUFBYTtBQUN4QyxRQUFJLE9BQU8sS0FBSyxRQUFBO0FBQ2hCLFdBQU8sTUFBTTtBQUNYLFlBQU0sV0FBVyxLQUFLLE1BQU1DLFdBQXFCO0FBQ2pELFVBQUksS0FBSyxNQUFNQyxTQUFtQixHQUFHO0FBRW5DLGNBQU0sT0FBTyxLQUFLLFFBQVFDLFlBQXNCLDhCQUE4QjtBQUM5RSxjQUFNLFFBQVEsS0FBSyxTQUFBO0FBQ25CLGVBQU8sWUFBWSxJQUFJQyxNQUFTLE1BQU0sTUFBTSxVQUFVLElBQUksSUFDdEQsSUFBSUMsS0FBVSxNQUFNLE9BQU8sTUFBTSxNQUFNLE1BQU0sQ0FBQyxDQUFDLFFBQVE7QUFDM0Qsb0JBQVk7QUFBQSxNQUNkLFdBQVcsS0FBSyxNQUFNQyxXQUFxQixHQUFHO0FBQzVDLGNBQU0sV0FBVyxZQUFZLEtBQUssU0FBQTtBQUNsQyxjQUFNLE1BQU0sS0FBSyxXQUFBO0FBQ2pCLGFBQUssUUFBUUMsY0FBd0IsNkJBQTZCO0FBQ2xFLGVBQU8sSUFBSXhCLElBQVMsTUFBTSxLQUFLLFNBQVMsTUFBTSxTQUFTLElBQUk7QUFBQSxNQUM3RCxXQUFXLFlBQVksS0FBSyxNQUFNeUIsR0FBYSxHQUFHO0FBQ2hELGNBQU0sV0FBVyxLQUFLLFNBQUE7QUFDdEIsY0FBTSxPQUFPLEtBQUssYUFBQSxJQUFpQixLQUFLLFFBQUEsSUFDcEMsS0FBSyxRQUFRbEMsWUFBc0IsZ0NBQWdDO0FBQ3ZFLGVBQU8sSUFBSVMsSUFBUyxNQUFNLElBQUkwQixJQUFTLE1BQU0sS0FBSyxJQUFJLEdBQUcsU0FBUyxNQUFNLEtBQUssSUFBSTtBQUFBLE1BQ25GLE9BQU87QUFDTCxlQUFPLFlBQVksSUFBSUwsTUFBUyxNQUFNLENBQUEsR0FBSSxVQUFVLElBQUksSUFBSTtBQUFBLE1BQzlEO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQTtBQUFBLEVBR1EsY0FBbUM7QUFDekMsVUFBTSxRQUFRLEtBQUs7QUFDbkIsVUFBTSxTQUFrQixDQUFBO0FBQ3hCLFFBQUksS0FBSyxPQUFPLFNBQVNELFlBQXNCO0FBQzdDLFNBQUc7QUFDRCxjQUFNLFFBQVEsS0FBSyxNQUFNN0IsVUFBb0I7QUFDN0MsWUFBSSxDQUFDLE9BQU87QUFDVixlQUFLLFVBQVU7QUFDZjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLEtBQUssS0FBSztBQUFBLE1BQ25CLFNBQVMsS0FBSyxNQUFNb0MsS0FBZTtBQUFBLElBQ3JDO0FBQ0EsUUFBSSxLQUFLLE1BQU1QLFVBQW9CLEtBQUssS0FBSyxNQUFNUSxLQUFlLEVBQUcsUUFBTztBQUM1RSxTQUFLLFVBQVU7QUFBQSxFQUNqQjtBQUFBO0FBQUEsRUFHUSxRQUFRLE9BQWdCLFNBQThCO0FBQzVELFVBQU0sU0FBc0IsQ0FBQTtBQUM1QixRQUFJLEtBQUssT0FBTyxTQUFTLE9BQU87QUFDOUIsU0FBRztBQUNELFlBQUksS0FBSyxNQUFNQyxTQUFtQixHQUFHO0FBQ25DLGlCQUFPLEtBQUssSUFBSUMsT0FBWSxLQUFLLFdBQUEsR0FBYyxLQUFLLFdBQVcsSUFBSSxDQUFDO0FBQUEsUUFDdEUsV0FBVyxVQUFVQyxZQUFzQjtBQUN6QyxnQkFBTSxNQUFNLEtBQUssWUFBQTtBQUNqQixnQkFBTSxRQUFRLEtBQUssTUFBTXpCLEtBQWUsSUFBSSxLQUFLLFdBQUEsSUFBZSxJQUFJUixTQUFjLEtBQUssSUFBSSxJQUFJO0FBQy9GLGlCQUFPLEtBQUssSUFBSUcsTUFBUyxNQUFNLElBQUl5QixJQUFTLEtBQUssSUFBSSxJQUFJLEdBQUcsT0FBTyxJQUFJLElBQUksQ0FBQztBQUFBLFFBQzlFLE1BQU8sUUFBTyxLQUFLLEtBQUssWUFBWTtBQUFBLE1BQ3RDLFNBQVMsS0FBSyxNQUFNQyxLQUFlO0FBQUEsSUFDckM7QUFDQSxTQUFLLFFBQVEsT0FBTyxPQUFPO0FBQzNCLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxlQUFlO0FBQ3JCLFVBQU0sUUFBUSxLQUFLLEtBQUE7QUFFbkIsV0FBTyxNQUFNLFNBQVNwQyxjQUF5QixNQUFNLFFBQVFvQixPQUFpQixNQUFNLFdBQVc7QUFBQSxFQUNqRztBQUFBLEVBRVEsVUFBcUI7QUFDM0IsVUFBTSxRQUFRLEtBQUssUUFBQTtBQUNuQixVQUFNLE9BQU8sTUFBTTtBQUNuQixZQUFRLE1BQU0sTUFBQTtBQUFBLE1BQ1osS0FBS3FCO0FBQWlCLGVBQU8sSUFBSUMsUUFBYSxPQUFPLElBQUk7QUFBQSxNQUN6RCxLQUFLQztBQUFnQixlQUFPLElBQUlELFFBQWEsTUFBTSxJQUFJO0FBQUEsTUFDdkQsS0FBS0U7QUFBZ0IsZUFBTyxJQUFJRixRQUFhLE1BQU0sSUFBSTtBQUFBLE1BQ3ZELEtBQUtHO0FBQXFCLGVBQU8sSUFBSUgsUUFBYSxRQUFXLElBQUk7QUFBQSxNQUNqRSxLQUFLSTtBQUFBQSxNQUNMLEtBQUtDO0FBQWtCLGVBQU8sSUFBSUwsUUFBYSxNQUFNLFNBQVMsSUFBSTtBQUFBLE1BQ2xFLEtBQUtNO0FBQW9CLGVBQU8sSUFBSUMsV0FBYyxNQUFNLFNBQVMsSUFBSTtBQUFBLE1BQ3JFLEtBQUtqRDtBQUNILFlBQUksS0FBSyxNQUFNcUMsS0FBZSxFQUFHLFFBQU8sSUFBSWEsY0FBbUIsQ0FBQyxLQUFLLEdBQUcsS0FBSyxXQUFBLEdBQWMsSUFBSTtBQUMvRixlQUFPLElBQUkzQyxTQUFjLE9BQU8sSUFBSTtBQUFBLE1BQ3RDLEtBQUtxQixXQUFxQjtBQUN4QixjQUFNLFNBQVMsS0FBSyxZQUFBO0FBQ3BCLFlBQUksT0FBUSxRQUFPLElBQUlzQixjQUFtQixRQUFRLEtBQUssV0FBQSxHQUFjLEtBQUssU0FBQSxFQUFXLElBQUk7QUFDekYsY0FBTSxPQUFPLEtBQUssV0FBQTtBQUNsQixhQUFLLFFBQVFyQixZQUFzQiwrQkFBK0I7QUFDbEUsZUFBTyxJQUFJc0IsU0FBYyxNQUFNLEtBQUssSUFBSTtBQUFBLE1BQzFDO0FBQUEsTUFDQSxLQUFLQztBQUFxQixlQUFPLEtBQUssV0FBQTtBQUFBLE1BQ3RDLEtBQUtwQixhQUF1QjtBQUMxQixjQUFNLFNBQVMsS0FBSyxRQUFRQyxjQUF3QiwwQkFBMEI7QUFDOUUsZUFBTyxJQUFJb0IsS0FBVSxRQUFRLE9BQU8sU0FBUyxPQUFPLEtBQUssU0FBQSxFQUFXLElBQUk7QUFBQSxNQUMxRTtBQUFBLE1BQ0EsS0FBS0M7QUFBZ0IsZUFBTyxJQUFJQyxPQUFVLEtBQUssY0FBYyxLQUFLLFNBQUEsRUFBVyxJQUFJO0FBQUEsTUFDakYsS0FBS0M7QUFBaUIsZUFBTyxJQUFJQyxRQUFXLEtBQUssY0FBYyxLQUFLLFNBQUEsRUFBVyxJQUFJO0FBQUEsTUFDbkY7QUFBUyxlQUFPLEtBQUssTUFBTUMscUJBQWdDLE9BQU8sRUFBRSxPQUFPLE1BQU0sUUFBUTtBQUFBLElBQUE7QUFBQSxFQUU3RjtBQUFBLEVBRU8sYUFBd0I7QUFDN0IsVUFBTSxPQUFPLEtBQUssU0FBQSxFQUFXO0FBQzdCLFVBQU0sYUFBYSxLQUFLLFFBQVFsQixZQUFzQiwyQkFBMkI7QUFDakYsV0FBTyxJQUFJbUIsV0FBZ0IsWUFBWSxXQUFXLFNBQVMsT0FBTyxLQUFLLFNBQUEsRUFBVyxJQUFJO0FBQUEsRUFDeEY7QUFBQSxFQUVRLGNBQXFCO0FBQzNCLFVBQU0sTUFBTSxLQUFLLEtBQUE7QUFDakIsVUFBTSxRQUFRLEtBQUssYUFBQSxLQUFrQixLQUFLLE9BQU8sS0FBSyxVQUFVLENBQUMsRUFBRSxTQUFTNUM7QUFDNUUsUUFBSSxDQUFDLFNBQVMsSUFBSSxTQUFTZixjQUF3QixJQUFJLFNBQVMrQyxZQUFvQixJQUFJLFNBQVNELFVBQWtCO0FBQ2pILFdBQUssTUFBTWMsd0JBQW1DLEtBQUssRUFBRSxPQUFPLElBQUksUUFBUTtBQUFBLElBQzFFO0FBQ0EsV0FBTyxLQUFLLFFBQUE7QUFBQSxFQUNkO0FBQ0Y7QUN4UU8sU0FBUyxXQUFXL0UsT0FBYyxPQUFlO0FBQ3RELFFBQU0sT0FBT0EsTUFBSyxRQUFRLENBQUM7QUFDM0IsTUFBSSxTQUFTLE9BQU8sU0FBUyxJQUFLLFFBQU87QUFDekMsUUFBTSxPQUFPLFNBQVM7QUFDdEIsUUFBTSxNQUFNQSxNQUFLLFFBQVEsT0FBTyxPQUFPLE1BQU0sUUFBUSxDQUFDO0FBQ3RELFNBQU8sTUFBTSxJQUFLLE9BQU9BLE1BQUssU0FBUyxLQUFNLE9BQU8sT0FBTyxJQUFJO0FBQ2pFO0FBSU8sU0FBUyxpQkFBaUJBLE9BQWMsT0FBZSxLQUEwQjtBQUN0RixNQUFJLFFBQVEsR0FBRyxRQUFRO0FBQ3ZCLFdBQVMsSUFBSSxPQUFPLElBQUlBLE1BQUssUUFBUSxLQUFLO0FBQ3hDLFFBQUksSUFBSUEsTUFBSyxDQUFDO0FBQ2QsUUFBSSxPQUFPLE1BQU0sS0FBSztBQUNwQixVQUFJQSxNQUFLLFdBQVcsVUFBVSxDQUFDLEVBQUcsS0FBSTtBQUN0QyxVQUFJQSxNQUFLLFdBQVcsVUFBVSxDQUFDLEVBQUcsS0FBSTtBQUFBLElBQ3hDO0FBQ0EsUUFBSSxPQUFPO0FBQ1QsVUFBSSxNQUFNLE1BQU8sU0FBUTtBQUFBLElBQzNCLFdBQVcsTUFBTSxPQUFPLE1BQU0sT0FBTyxNQUFNLElBQUssU0FBUTtBQUFBLGFBQy9DLE1BQU0sSUFBSztBQUFBLGFBQ1gsTUFBTSxLQUFLO0FBQ2xCLFVBQUksTUFBTztBQUFBLGVBQ0ZBLE1BQUssUUFBUSxDQUFDLE1BQU0sT0FBT0EsTUFBSyxJQUFJLENBQUMsTUFBTSxJQUFLLFFBQU87QUFBQSxJQUNsRSxXQUFXLE1BQU0sS0FBSztBQUNwQixZQUFNLE1BQU0sV0FBV0EsT0FBTSxDQUFDO0FBQzlCLFVBQUksTUFBTSxFQUFHLE9BQU0sSUFBSSxZQUFZLHNCQUFzQixDQUFBLEdBQUksR0FBRztBQUNoRSxVQUFJLFNBQVMsTUFBTTtBQUFBLElBQ3JCO0FBQUEsRUFDRjtBQUNBLE1BQUksYUFBYSxJQUFJLFlBQVkscUJBQXFCLEVBQUUsTUFBQSxHQUFnQixHQUFHO0FBQzNFLFFBQU0sSUFBSSxZQUFZLGdCQUFnQixFQUFFLFVBQVUseUJBQUEsR0FBNEIsR0FBRztBQUNuRjtBQ3RDTyxNQUFNLGFBQWEsT0FBTztBQUUxQixTQUFTLFFBQVEsTUFBdUI7QUFDN0MsU0FBTyxRQUFRLE9BQU8sUUFBUTtBQUNoQztBQUVPLFNBQVMsUUFBUSxNQUF1QjtBQUM3QyxTQUNHLFFBQVEsT0FBTyxRQUFRLE9BQVMsUUFBUSxPQUFPLFFBQVEsT0FBUSxTQUFTLE9BQU8sU0FBUztBQUU3RjtBQUVPLFNBQVMsZUFBZSxNQUF1QjtBQUNwRCxTQUFPLFFBQVEsSUFBSSxLQUFLLFFBQVEsSUFBSTtBQUN0QztBQ0NBLFNBQVMsZUFBZTtBQUN0QixRQUFNLFFBQWlDLHVCQUFPLE9BQU8sSUFBSTtBQUN6RCxRQUFNLE9BQWlCLENBQUE7QUFDdkIsY0FBWSxRQUFRLENBQUMsQ0FBQyxRQUFXLFVBQU8sR0FBRyxVQUFVO0FUakJoRDtBU2tCSCxVQUFNLE9BQU87QUFDYixRQUFJLFFBQVF1QyxXQUFxQixLQUFLLFlBQUEsQ0FBYSxJQUFJO0FBQ3ZELGVBQVcsVUFBVSxTQUFTO0FBQzVCLFVBQUksT0FBTztBQUNYLGlCQUFXLFFBQVEsUUFBUTtBQUN6QixlQUFPLFVBQUssS0FBSyxXQUFXLENBQUMsT0FBdEIsV0FBNkIsQ0FBQTtBQUFBLE1BQ3RDO0FBQ0EsV0FBSyxPQUFPO0FBQUEsSUFDZDtBQUFBLEVBQ0YsQ0FBQztBQUNELFNBQU8sRUFBRSxPQUFjLFdBQVcsS0FBQTtBQUNwQztBQUNBLE1BQU0sU0FBeUIsNkJBQUE7QUFJL0IsTUFBTSxTQUFTO0FBRVIsTUFBTSxRQUFRO0FBQUEsRUFNWixLQUFLLFFBQXlCO0FBQ25DLFNBQUssU0FBUztBQUNkLFVBQU0sU0FBa0IsQ0FBQTtBQUN4QixTQUFLLFNBQVM7QUFFZCxRQUFJLFVBQVUsR0FBRyxPQUFPLEdBQUcsWUFBWTtBQUV2QyxXQUFPLFVBQVUsT0FBTyxRQUFRO0FBQzlCLFlBQU0sUUFBUTtBQUNkLFlBQU0sT0FBTyxPQUFPLFNBQVM7QUFDN0IsVUFBSSxTQUFTLE1BQU07QUFDakI7QUFDQSxvQkFBWTtBQUNaO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxPQUFPLFNBQVMsT0FBUSxTQUFTLEtBQU07QUFFcEQsWUFBTSxVQUFVLFNBQVMsT0FBTyxXQUFXLFFBQVEsS0FBSztBQUN4RCxVQUFJLE1BQWV2QyxPQUFjLFVBQWtDO0FBQ25FLFVBQUksV0FBVyxTQUFTLE9BQU8sU0FBUyxPQUFPLFNBQVMsS0FBSztBQUczRCxjQUFNLE1BQU0sV0FBVyxPQUFPLFFBQVEsTUFBTSxPQUFPO0FBQ25ELGVBQU8sV0FBVyxNQUFNLElBQUksT0FBTyxTQUFTLE1BQU07QUFDaEQsY0FBSSxPQUFPLFNBQVMsTUFBTSxNQUFNO0FBQzlCO0FBQ0Esd0JBQVk7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQUNBLFlBQUksTUFBTSxHQUFHO0FBQ1gsZ0JBQU0sV0FBVyxFQUFFLFFBQWdCLE1BQVksS0FBSyxVQUFVLFlBQVksRUFBQTtBQUMxRSxjQUFJLGVBQWUsSUFBSSxZQUFZZ0Ysc0JBQWlDLENBQUEsR0FBSSxRQUFRO0FBQ2hGLGdCQUFNLElBQUksWUFBWUMscUJBQWdDLEVBQUUsT0FBTyxLQUFBLEdBQVEsUUFBUTtBQUFBLFFBQ2pGO0FBQ0EsWUFBSSxRQUFTO0FBQ2IsZUFBTyxTQUFTLE1BQU1kLFlBQXFCRDtBQUMzQztBQUNBLFFBQUFsRSxRQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFDbEMsa0JBQVVBLE1BQUssTUFBTSxHQUFHLEVBQUU7QUFBQSxNQUM1QixXQUFXLFFBQVEsSUFBSSxHQUFHO0FBQ3hCLGVBQU8sZUFBZSxPQUFPLE9BQU8sT0FBTyxDQUFDLEVBQUc7QUFDL0MsUUFBQUEsUUFBTyxPQUFPLE1BQU0sT0FBTyxPQUFPO0FBQ2xDLGVBQU8sT0FBTyxNQUFNQSxNQUFLLFlBQUEsQ0FBYSxLQUFLbUI7QUFDM0Msa0JBQVVuQjtBQUFBLE1BQ1osV0FBVyxRQUFRLElBQUksR0FBRztBQUN4QixlQUFPLFlBQVk7QUFDbkIsZUFBTyxLQUFLLE1BQU07QUFDbEIsa0JBQVUsT0FBTztBQUNqQixRQUFBQSxRQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFDbEMsZUFBT2lFO0FBQ1Asa0JBQVUsT0FBT2pFLEtBQUk7QUFBQSxNQUN2QixPQUFPO0FBQ0wsWUFBSSxLQUFLLE9BQU8sVUFBVSxLQUFLLFdBQVcsQ0FBQyxDQUFDO0FBQzVDLFlBQUksQ0FBQyxJQUFJO0FBQ1AsZ0JBQU0sSUFBSTtBQUFBLFlBQVlrRjtBQUFBQSxZQUFpQyxFQUFFLEtBQUE7QUFBQSxZQUN2RCxFQUFFLFFBQWdCLE1BQVksS0FBSyxVQUFVLFlBQVksRUFBQTtBQUFBLFVBQUU7QUFBQSxRQUMvRDtBQUNBLGVBQU8sR0FBRyxRQUFRO0FBQ2hCLGdCQUFNLFNBQVMsR0FBRyxPQUFPLFdBQVcsT0FBTyxDQUFDO0FBQzVDLGNBQUksQ0FBQyxPQUFRO0FBQ2I7QUFDQSxlQUFLO0FBQUEsUUFDUDtBQUNBLGVBQU8sR0FBRztBQUNWLFFBQUFsRixRQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFBQSxNQUNwQztBQUNBLGFBQU8sS0FBSyxJQUFJLE1BQU0sTUFBTUEsT0FBTSxTQUFTLE1BQU0sVUFBVSxZQUFZLENBQUMsQ0FBQztBQUFBLElBQzNFO0FBQ0EsV0FBTyxLQUFLLElBQUksTUFBTWlCLEtBQWUsSUFBSSxNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3ZELFdBQU87QUFBQSxFQUNUO0FBQ0Y7QUM5R0EsTUFBTSxTQUF5Qix1QkFBTyxPQUFPLHVCQUFPLE9BQU8sSUFBSSxDQUFDO0FBRXpELE1BQU0sTUFBTTtBQUFBLEVBTWpCLFlBQVksUUFBZ0IsUUFBcUMsUUFBaUIsUUFBUSxTQUFTLE9BQU87QUFBekMsU0FBQSxRQUFBO0FBQy9ELFNBQUssU0FBUyxVQUFVO0FBQ3hCLFNBQUssU0FBUyxRQUFRO0FBQ3RCLFNBQUssS0FBSyxNQUFNO0FBQUEsRUFDbEI7QUFBQSxFQUVPLEtBQUssUUFBb0M7QUFDOUMsU0FBSyxTQUFTLFdBQVcsS0FBSyxTQUFTLE9BQU8sT0FBTyxNQUFNLElBQUk7RUFDakU7QUFBQSxFQUVPLElBQUksTUFBYyxPQUFZO0FBQ25DLFNBQUssT0FBTyxJQUFJLElBQUk7QUFBQSxFQUN0QjtBQUFBLEVBRU8sSUFBSSxLQUFrQjtBQUMzQixVQUFNLFFBQVEsS0FBSyxPQUFPLEdBQUc7QUFDN0IsUUFBSSxVQUFVLE9BQVcsUUFBTztBQUVoQyxVQUFNa0UsWUFBWSxLQUFLLE9BQU8sYUFBcUIsV0FBVyxHQUFHO0FBQ2pFLFFBQUlBLGNBQWEsT0FBVyxRQUFPQTtBQUVuQyxXQUFPLEtBQUssU0FBUyxLQUFLLE9BQU8sSUFBSSxHQUFHLElBQUksT0FBTyxHQUEwQjtBQUFBLEVBQy9FO0FBQ0Y7QUFHTyxNQUFNLG1CQUFtQixNQUFNO0FBQUEsRUFDN0IsSUFBSSxLQUFrQjtBQUMzQixXQUFPLE9BQU8sS0FBSyxTQUFTLEtBQUssT0FBTyxHQUFHLElBQUksS0FBSyxPQUFPLElBQUksR0FBRztBQUFBLEVBQ3BFO0FBQ0Y7QUFJTyxNQUFNLHNCQUFzQixXQUFXO0FBQUEsRUFDckMsSUFBSSxNQUFjLE9BQVk7QUFDbkMsS0FBQyxpQkFBaUIsTUFBTSxJQUFJLEtBQUssS0FBSyxRQUFRLElBQUksSUFBSTtBQUFBLEVBQ3hEO0FBQ0Y7QUFFQSxTQUFTLGlCQUFpQixPQUFjLE1BQWM7QUFDcEQsU0FBTyxPQUFPLFFBQVEsTUFBTSxRQUFRO0FBQ2xDLFVBQU0sU0FBUyxNQUFNO0FBRXJCLFFBQUksU0FBUyxjQUFjLFdBQVcsUUFBUSxJQUFJLElBQUksUUFBUSxPQUFRLFFBQU87QUFDN0UsUUFBSSxFQUFFLGlCQUFpQixlQUFlLGVBQWUsT0FBUTtBQUFBLEVBQy9EO0FBQ0Y7QUNoREEsTUFBTSxVQUFVLE9BQUE7QUFDaEIsTUFBTSxTQUFTLENBQUMsVUFBZSxVQUFVLFVBQVUsU0FBWTtBQUUvRCxTQUFTLE9BQU8sU0FBa0IsTUFBaUIsUUFBYTtBQUM5RCxNQUFJLGNBQWMsU0FBUztBQUMzQixTQUFPO0FBQ1Q7QUFFTyxNQUFNLFlBQTZDO0FBQUE7QUFBQSxFQU14RCxZQUFvQixnQkFBZ0IsTUFBTTtBQUF0QixTQUFBLGdCQUFBO0FBTHBCLFNBQU8sUUFBUSxJQUFJLE1BQUE7QUFDbkIsU0FBUSxVQUFVLElBQUksUUFBQTtBQUN0QixTQUFRLFNBQVMsSUFBSUMsaUJBQUE7QUFBQSxFQUdzQjtBQUFBO0FBQUEsRUFHcEMsU0FBUyxNQUFzQjtBQUNwQyxVQUFNLFNBQVMsS0FBSyxPQUFPLElBQUk7QUFDL0IsUUFBSSxLQUFLLGNBQWUsTUFBSyxTQUFTO0FBQ3RDLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxPQUFPLE1BQWdCLEtBQTBCO0FBQ3ZELFVBQU0sV0FBVyxLQUFLLGtCQUFrQjFELFdBQWdCLEtBQUssU0FBUyxLQUFLLE1BQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQzNHLFFBQUksU0FBUyxXQUFXO0FBQ3hCLFFBQUksYUFBYSxXQUFZLFlBQVksUUFBUSxLQUFLLFNBQVNvQixZQUF3QixRQUFPO0FBQzlGLFdBQU8sU0FBUyxLQUFLLFNBQVMsS0FBSyxHQUFHLENBQUM7QUFBQSxFQUN6QztBQUFBLEVBRVEsTUFBTSxNQUFpQixLQUErQjtBQUM1RCxRQUFJO0FBQ0osUUFBSSxnQkFBZ0JsQixLQUFVO0FBQzVCLGNBQVEsS0FBSyxPQUFPLE1BQU0sR0FBRztBQUFBLElBQy9CLFdBQVcsZ0JBQWdCc0IsTUFBVztBQUNwQyxjQUFRLEtBQUssT0FBTyxJQUFJO0FBQUEsSUFDMUIsV0FBVyxPQUFPLGdCQUFnQm9CLFVBQWU7QUFFL0MsY0FBUSxPQUFPLEtBQUssTUFBTSxLQUFLLFlBQVksR0FBRyxDQUFDO0FBQUEsSUFDakQsT0FBTztBQUNMLGFBQU8sS0FBSyxTQUFTLElBQUk7QUFBQSxJQUMzQjtBQUNBLFdBQU8sS0FBSyxlQUFlLE1BQU0sT0FBTyxLQUFLLENBQUM7QUFDOUMsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVRLE9BQU8sRUFBRSxRQUFRLFFBQVEsTUFBTSxTQUFBLEdBQTZELFNBQWlCO0FBQ25ILFVBQU0sTUFBMEIsQ0FBQTtBQUNoQyxVQUFNLEtBQUssS0FBSyxNQUFNLFFBQVEsR0FBRztBQUNqQyxRQUFJLE9BQU8sV0FBWSxZQUFZLE1BQU0sS0FBTyxRQUFPO0FBQ3ZELFVBQU0sU0FBUyxLQUFLLE9BQU8sTUFBTSxPQUFPO0FBQ3hDLFFBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsWUFBTSxPQUFPLGtCQUFrQjVDLFdBQWdCLE9BQU8sS0FBSyxTQUFTO0FBQ3BFLFdBQUssTUFBTTJELGdCQUEyQixFQUFFLFFBQVEsUUFBUSxJQUFJLEtBQUEsR0FBYyxPQUFPLElBQUk7QUFBQSxJQUN2RjtBQUNBLFdBQU8sUUFBUSxNQUFNLElBQUksSUFBSSxVQUFVLE1BQU07QUFBQSxFQUMvQztBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFVBQU0sT0FBTyxDQUFDLEtBQUssU0FBUyxLQUFLLElBQUksQ0FBQztBQUN0QyxVQUFNLFFBQVEsS0FBSztBQUNuQixXQUFPLE9BQU8sS0FBSyxPQUFPLGlCQUFpQm5DLE9BQVksUUFBUSxFQUFFLFFBQVEsT0FBTyxNQUFNLENBQUEsR0FBSSxVQUFVLE1BQUEsR0FBUyxJQUFJLENBQUM7QUFBQSxFQUNwSDtBQUFBLEVBRU8sdUJBQXVCLE1BQStCO0FBQzNELFVBQU0sZ0JBQWdCLEtBQUs7QUFDM0IsV0FBTyxJQUFJLFNBQWdCO0FBQ3pCLFlBQU0sT0FBTyxLQUFLO0FBQ2xCLFlBQU1vQyxVQUFTLElBQUksY0FBYyxhQUFhO0FBQzlDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSztBQUMzQyxRQUFBQSxRQUFPLE9BQU8sS0FBSyxPQUFPLENBQUMsRUFBRSxNQUFNLElBQUksS0FBSyxDQUFDO0FBQUEsTUFDL0M7QUFDQSxXQUFLLFFBQVFBO0FBQ2IsVUFBSTtBQUNGLGVBQU8sS0FBSyxTQUFTLEtBQUssSUFBSTtBQUFBLE1BQ2hDLFVBQUE7QUFDRSxhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVPLE1BQU0sTUFBc0IsT0FBWSxDQUFBLEdBQUksTUFBZSxLQUFvQjtBQUNwRixVQUFNLElBQUksWUFBWSxNQUFNLE1BQU0sRUFBRSxNQUFZLEtBQVU7QUFBQSxFQUM1RDtBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFdBQU8sS0FBSyxNQUFNLElBQUksS0FBSyxLQUFLLE1BQU07QUFBQSxFQUN4QztBQUFBLEVBRU8sZ0JBQWdCLE1BQXdCO0FBQzdDLFVBQU0sUUFBUSxLQUFLLFNBQVMsS0FBSyxLQUFLO0FBQ3RDLFNBQUssTUFBTSxJQUFJLEtBQUssS0FBSyxRQUFRLEtBQUs7QUFDdEMsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVPLGFBQWEsTUFBcUI7QUFDdkMsV0FBTyxLQUFLLEtBQUs7QUFBQSxFQUNuQjtBQUFBLEVBRU8sYUFBYSxNQUFxQjtBQUN2QyxXQUFPLE9BQU8sS0FBSyxPQUFPLElBQUksQ0FBQztBQUFBLEVBQ2pDO0FBQUEsRUFFTyxhQUFhLE1BQXFCO0FBQ3ZDLFVBQU0sU0FBUyxLQUFLLFNBQVMsS0FBSyxNQUFNO0FBQ3hDLFVBQU0sTUFBTSxLQUFLLFNBQVMsS0FBSyxHQUFHO0FBQ2xDLFVBQU0sTUFBTSxLQUFLO0FBR2pCLFFBQUksZUFBZTdELFVBQWUsSUFBSSxnQkFBZ0JHLE9BQ2xELElBQUksS0FBSyxXQUFXLEtBQUssVUFBVSxJQUFJLEtBQUssUUFBUSxLQUFLLEtBQUs7QUFDaEUsWUFBTSxPQUFPLE9BQU8sS0FBSyxlQUFlLElBQUksTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUM3RCxhQUFPLE9BQU8sR0FBRyxJQUFJLE9BQU8sS0FBSyxlQUFlLEtBQUssS0FBSyxPQUFPLEtBQUssSUFBSSxDQUFDO0FBQUEsSUFDN0U7QUFDQSxXQUFPLE9BQU8sR0FBRyxJQUFJLEtBQUssU0FBUyxHQUFHO0FBQUEsRUFDeEM7QUFBQSxFQUVRLE9BQU8sUUFBbUIsV0FBbUIyRCxTQUFpQjtBQUNwRSxRQUFJLFVBQWUsS0FBa0I7QUFDckMsUUFBSSxrQkFBa0I3RCxVQUFlO0FBQ25DLGNBQVEsS0FBSyxTQUFTLE1BQU07QUFBQSxJQUM5QixXQUFXLGtCQUFrQkUsS0FBVTtBQUNyQyxpQkFBVyxLQUFLLFNBQVMsT0FBTyxNQUFNO0FBQ3RDLFlBQU0sS0FBSyxTQUFTLE9BQU8sR0FBRztBQUM5QixjQUFRLE9BQU8sS0FBSyxlQUFlLFFBQVEsU0FBUyxHQUFHLENBQUM7QUFBQSxJQUMxRCxXQUFXMkQsU0FBUTtBQUNqQixhQUFPLEtBQUssTUFBTUMsdUJBQWtDLEVBQUUsT0FBTyxPQUFBLEdBQVUsT0FBTyxJQUFJO0FBQUEsSUFDcEYsT0FBTztBQUNMLGFBQU8sS0FBSyxNQUFNQyx3QkFBbUMsRUFBRSxRQUFRLE9BQUEsR0FBVSxPQUFPLElBQUk7QUFBQSxJQUN0RjtBQUVBLFVBQU0sV0FBVyxjQUFjLElBQUksVUFBVTtBQUM3QyxRQUFJLGtCQUFrQi9ELFNBQWUsTUFBSyxNQUFNLElBQUksT0FBTyxLQUFLLFFBQVEsS0FBSztBQUFBLFFBQ3hFLFVBQVMsR0FBRyxJQUFJO0FBQ3JCLFdBQU82RCxVQUFTLFFBQVE7QUFBQSxFQUMxQjtBQUFBLEVBRU8saUJBQWlCLE1BQXlCO0FBQy9DLFdBQU8sS0FBSyxPQUFPLEtBQUssUUFBUSxLQUFLLFdBQVcsS0FBSztBQUFBLEVBQ3ZEO0FBQUEsRUFFUSxPQUFPLGFBQTBCLFNBQWdCLElBQUk7QUFDM0QsZUFBVyxRQUFRLGFBQWE7QUFDOUIsVUFBSSxnQkFBZ0I3QixPQUFhLFFBQU8sS0FBSyxHQUFHLEtBQUssU0FBUyxLQUFLLEtBQUssQ0FBQztBQUFBLFVBQ3BFLFFBQU8sS0FBSyxLQUFLLFNBQVMsSUFBSSxDQUFDO0FBQUEsSUFDdEM7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRU8sY0FBYyxNQUFzQjtBQUN6QyxXQUFPLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFBQSxFQUMvQjtBQUFBLEVBRU8sZ0JBQWdCLE1BQXdCO0FBQzdDLFdBQU8sS0FBSyxTQUFTLEtBQUssS0FBSztBQUFBLEVBQ2pDO0FBQUEsRUFFVSxjQUFjLFFBQWdCLE9BQU8sT0FBTztBQUNwRCxVQUFNLFNBQVMsS0FBSyxRQUFRLEtBQUssTUFBTTtBQUN2QyxXQUFPLE9BQU8sQ0FBQyxLQUFLLE9BQU8sUUFBUSxRQUFRLE1BQU0sQ0FBQyxJQUFJLEtBQUssT0FBTyxNQUFNLFFBQVEsTUFBTTtBQUFBLEVBQ3hGO0FBQUEsRUFFQSxPQUFpQixZQUFZMUQsT0FBYyxTQUFxRCxVQUFVLE9BQU87QUFFL0csVUFBTSxPQUFPLFVBQVUscUJBQXFCO0FBQzVDLFFBQUksU0FBUyxJQUFJLFNBQVM7QUFDMUIsV0FBTyxLQUFLLEtBQUtBLEtBQUksR0FBRztBQUN0QixZQUFNLFFBQVEsS0FBSztBQUNuQixZQUFNLE1BQU0saUJBQWlCQSxPQUFNLEtBQUs7QUFDeEMsVUFBSSxRQUFRLE1BQU87QUFDbkIsZ0JBQVVBLE1BQUssTUFBTSxRQUFRLFFBQVEsQ0FBQyxJQUFJLFFBQVFBLE1BQUssTUFBTSxPQUFPLEdBQUcsR0FBRyxLQUFLO0FBQy9FLGVBQVMsS0FBSyxZQUFZLE9BQU9BLE1BQUssUUFBUSxDQUFDLE1BQU0sTUFBTSxJQUFJO0FBQUEsSUFDakU7QUFDQSxXQUFPLFNBQVNBLE1BQUssTUFBTSxNQUFNO0FBQUEsRUFDbkM7QUFBQSxFQUVVLG9CQUFvQkEsT0FBYyxVQUFVLE9BQWU7QUFDbkUsV0FBTyxZQUFZLFlBQVlBLE9BQU0sQ0FBQSxXQUFVO0FBQzdDLFVBQUksU0FBUztBQUNiLGlCQUFXLGNBQWMsS0FBSyxjQUFjLE1BQU0sYUFBYSxPQUFPLEtBQUssU0FBUyxVQUFVLENBQUM7QUFDL0YsYUFBTztBQUFBLElBQ1QsR0FBRyxPQUFPO0FBQUEsRUFDWjtBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFdBQU8sS0FBSyxvQkFBb0IsS0FBSyxPQUFPLElBQUk7QUFBQSxFQUNsRDtBQUFBLEVBRU8sZ0JBQWdCLE1BQXdCO0FBQzdDLFdBQU8sS0FBSyxPQUFPLE1BQU0sS0FBSyxTQUFTLEtBQUssSUFBSSxDQUFDO0FBQUEsRUFDbkQ7QUFBQSxFQUVRLE9BQU8sTUFBbUIsTUFBVztBQUMzQyxVQUFNLFFBQVEsS0FBSyxTQUFTLEtBQUssS0FBSztBQUV0QyxZQUFRLEtBQUssU0FBUyxNQUFBO0FBQUEsTUFDcEIsS0FBS1c7QUFBQUEsTUFDTCxLQUFLK0U7QUFDSCxlQUFPLE9BQU87QUFBQSxNQUNoQixLQUFLQztBQUFBQSxNQUNMLEtBQUtDO0FBQ0gsZUFBTyxPQUFPO0FBQUEsTUFDaEIsS0FBS0M7QUFBQUEsTUFDTCxLQUFLQztBQUNILGVBQU8sT0FBTztBQUFBLE1BQ2hCLEtBQUtDO0FBQUFBLE1BQ0wsS0FBS0M7QUFDSCxlQUFPLE9BQU87QUFBQSxNQUNoQixLQUFLQztBQUFBQSxNQUNMLEtBQUtDO0FBQ0gsZUFBTyxPQUFPO0FBQUEsTUFDaEIsS0FBS0M7QUFDSCxlQUFPLE9BQU87QUFBQSxNQUNoQixLQUFLQztBQUNILGVBQU8sT0FBTztBQUFBLE1BQ2hCLEtBQUtDO0FBQ0gsZUFBTyxPQUFPO0FBQUEsTUFDaEIsS0FBS0M7QUFDSCxlQUFPLFFBQVE7QUFBQSxNQUNqQixLQUFLQztBQUNILGVBQU8sT0FBTztBQUFBLE1BQ2hCLEtBQUtDO0FBQ0gsZUFBTyxRQUFRO0FBQUEsTUFDakIsS0FBS0M7QUFBQUEsTUFDTCxLQUFLQztBQUNILGVBQU8sU0FBUztBQUFBLE1BQ2xCLEtBQUtDO0FBQUFBLE1BQ0wsS0FBS0M7QUFDSCxlQUFPLFNBQVM7QUFBQSxNQUNsQixLQUFLQztBQUNILGVBQU8sZ0JBQWdCO0FBQUEsTUFDekIsS0FBS0M7QUFDSCxlQUFPLFFBQVE7QUFBQSxNQUNqQixLQUFLQztBQUNILGVBQU8sUUFBUTtBQUFBLE1BQ2pCLEtBQUtDO0FBQ0gsZUFBTyxRQUFRO0FBQUEsTUFDakI7QUFDRSxhQUFLLE1BQU1DLHlCQUFvQyxFQUFFLFVBQVUsS0FBSyxTQUFBLEdBQVksS0FBSyxJQUFJO0FBQ3JGLGVBQU87QUFBQSxJQUFBO0FBQUEsRUFFYjtBQUFBLEVBRU8saUJBQWlCLE1BQXlCO0FBQy9DLFVBQU0sT0FBTyxLQUFLLFNBQVMsS0FBSyxJQUFJO0FBRXBDLFdBQU8sS0FBSyxTQUFTLFNBQVN6RSxLQUMxQixRQUFRLEtBQUssU0FBUyxLQUFLLEtBQUssSUFDaEMsUUFBUSxLQUFLLFNBQVMsS0FBSyxLQUFLO0FBQUEsRUFDdEM7QUFBQSxFQUVPLGlCQUFpQixNQUF5QjtBQUMvQyxXQUFPLEtBQUssU0FBUyxLQUFLLFNBQVMsS0FBSyxTQUFTLElBQUksS0FBSyxXQUFXLEtBQUssUUFBUTtBQUFBLEVBQ3BGO0FBQUEsRUFFTyx3QkFBd0IsTUFBZ0M7QUFDN0QsVUFBTSxPQUFPLEtBQUssU0FBUyxLQUFLLElBQUk7QUFDcEMsV0FBTyxRQUFRLE9BQU8sS0FBSyxTQUFTLEtBQUssS0FBSyxJQUFJO0FBQUEsRUFDcEQ7QUFBQSxFQUVPLGtCQUFrQixNQUEwQjtBQUNqRCxXQUFPLEtBQUssU0FBUyxLQUFLLFVBQVU7QUFBQSxFQUN0QztBQUFBLEVBRU8saUJBQWlCLE1BQXlCO0FBQy9DLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFBQSxFQUVPLGVBQWUsTUFBdUI7QUFDM0MsWUFBUSxLQUFLLFNBQVMsTUFBQTtBQUFBLE1BQ3BCLEtBQUs3QjtBQUNILGVBQU8sQ0FBQyxLQUFLLFNBQVMsS0FBSyxLQUFLO0FBQUEsTUFDbEMsS0FBS0M7QUFDSCxlQUFPLENBQUMsS0FBSyxTQUFTLEtBQUssS0FBSztBQUFBLE1BQ2xDLEtBQUtDO0FBQ0gsZUFBTyxDQUFDLEtBQUssU0FBUyxLQUFLLEtBQUs7QUFBQSxNQUNsQyxLQUFLRTtBQUFBQSxNQUNMLEtBQUtDO0FBQ0gsZUFBTyxLQUFLLE9BQU8sS0FBSyxPQUFPLEtBQUssU0FBUyxTQUFTRCxXQUFxQixJQUFJLElBQUksSUFBSTtBQUFBLE1BQ3pGO0FBQ0UsYUFBSyxNQUFNbUcsd0JBQW1DLEVBQUUsVUFBVSxLQUFLLFNBQUEsR0FBWSxLQUFLLElBQUk7QUFDcEYsZUFBTztBQUFBLElBQUE7QUFBQSxFQUViO0FBQUEsRUFFTyxjQUFjLE1BQXNCO0FBQ3pDLFdBQU8sT0FBTyxLQUFLLE9BQU8sSUFBSSxDQUFDO0FBQUEsRUFDakM7QUFBQSxFQUVPLGFBQWEsTUFBcUI7QUFDdkMsVUFBTSxRQUFRLEtBQUssU0FBUyxLQUFLLEtBQUs7QUFFdEMsUUFBSSxPQUFPLFVBQVUsWUFBWTtBQUMvQixXQUFLO0FBQUEsUUFDSEM7QUFBQUEsUUFDQSxFQUFFLE1BQUE7QUFBQSxRQUNGLEtBQUs7QUFBQSxNQUFBO0FBQUEsSUFFVDtBQUVBLFdBQU8sSUFBSSxNQUFNLEdBQUcsS0FBSyxPQUFPLEtBQUssSUFBSSxDQUFDO0FBQUEsRUFDNUM7QUFBQSxFQUVPLG9CQUFvQixNQUE0QjtBQUNyRCxVQUFNLE9BQVksQ0FBQTtBQUNsQixlQUFXLFlBQVksS0FBSyxZQUFZO0FBQ3RDLFVBQUksb0JBQW9CekQsUUFBYTtBQUNuQyxlQUFPLE9BQU8sTUFBTSxLQUFLLFNBQVUsU0FBeUIsS0FBSyxDQUFDO0FBQUEsTUFDcEUsT0FBTztBQUNMLGNBQU0sTUFBTSxLQUFLLFNBQVUsU0FBc0IsR0FBRztBQUNwRCxjQUFNLFFBQVEsS0FBSyxTQUFVLFNBQXNCLEtBQUs7QUFDeEQsYUFBSyxHQUFHLElBQUk7QUFBQSxNQUNkO0FBQUEsSUFDRjtBQUNBLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFTyxnQkFBZ0IsTUFBd0I7QUFDN0MsV0FBTyxPQUFPLEtBQUssU0FBUyxLQUFLLEtBQUs7QUFBQSxFQUN4QztBQUFBLEVBRU8sY0FBYyxNQUFzQjtBQUN6QyxXQUFPO0FBQUEsTUFDTCxLQUFLLEtBQUs7QUFBQSxNQUNWLEtBQUssS0FBSyxVQUFVO0FBQUEsTUFDcEIsS0FBSyxTQUFTLEtBQUssUUFBUTtBQUFBLElBQUE7QUFBQSxFQUUvQjtBQUFBLEVBRUEsY0FBYyxNQUFzQjtBQUNsQyxTQUFLLFNBQVMsS0FBSyxLQUFLO0FBQ3hCLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFQSxlQUFlLE1BQXNCO0FBQ25DLFVBQU0sU0FBUyxLQUFLLFNBQVMsS0FBSyxLQUFLO0FBQ3ZDLFlBQVEsSUFBSSxNQUFNO0FBQ2xCLFdBQU87QUFBQSxFQUNUO0FBQ0Y7QUFJTyxNQUFNLDRCQUE0QixZQUFZO0FBQUEsRUFHbkQsY0FBYztBQUFFLFVBQU0sS0FBSztBQUYzQixTQUFRLGtDQUFrQixJQUFBO0FBQUEsRUFFSTtBQUFBLEVBRXBCLGNBQWMsUUFBZ0IsT0FBTyxPQUFPO0FBR3BELFVBQU0sU0FBUyxLQUFLLFlBQVksSUFBSSxNQUFNO0FBQzFDLFFBQUksVUFBVyxPQUFPLENBQUMsYUFBYXBDLFNBQWUsS0FBTSxRQUFPO0FBQ2hFLFVBQU0sY0FBYyxNQUFNLGNBQWMsUUFBUSxJQUFJO0FBQ3BELFFBQUksS0FBSyxZQUFZLFFBQVEsSUFBSyxNQUFLLFlBQVksT0FBTyxLQUFLLFlBQVksS0FBQSxFQUFPLEtBQUEsRUFBTyxLQUFNO0FBQy9GLFNBQUssWUFBWSxJQUFJLFFBQVEsV0FBVztBQUN4QyxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRU8sUUFBUSxRQUFnQixRQUFRLEtBQUssT0FBTyxPQUFPLE9BQU84RixVQUFvQztBQUNuRyxVQUFNLFdBQVcsS0FBSztBQUN0QixTQUFLLFFBQVE7QUFDYixRQUFJO0FBQ0YsVUFBSTtBQUNKLGlCQUFXLGNBQWMsS0FBSyxjQUFjLFFBQVEsSUFBSSxHQUFHO0FBQ3pELGlCQUFTLEtBQUssU0FBUyxVQUFVO0FBRWpDLFFBQUFBLFdBQVUsTUFBTTtBQUFBLE1BQ2xCO0FBQ0EsYUFBTztBQUFBLElBQ1QsVUFBQTtBQUNFLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBQUEsRUFFTyxPQUFPcEgsT0FBYztBQUMxQixXQUFPLEtBQUssb0JBQW9CQSxLQUFJO0FBQUEsRUFDdEM7QUFDRjtBQ3JZTyxNQUFlLE1BQXFCO0FBSTNDO2dCQVVPLE1BQU1xSCxpQkFBK0IsTUFBYztBQUFBLEVBTXRELFlBQVksTUFBY0MsYUFBcUJDLFdBQW1CLE1BQWUsT0FBZSxHQUFHO0FBQy9GLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLE9BQU87QUFDWixTQUFLLGFBQWFEO0FBQ2xCLFNBQUssV0FBV0M7QUFDaEIsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVPLE9BQVUsU0FBa0MsUUFBb0I7QUFDbkUsV0FBTyxRQUFRLGtCQUFrQixNQUFNLE1BQU07QUFBQSxFQUNqRDtBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDSjtBQUVPLE1BQU0sa0JBQWlDLE1BQWM7QUFBQSxFQUl4RCxZQUFZLE1BQWMsT0FBZSxPQUFlLEdBQUc7QUFDdkQsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUNaLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFTyxPQUFVLFNBQWtDLFFBQW9CO0FBQ25FLFdBQU8sUUFBUSxvQkFBb0IsTUFBTSxNQUFNO0FBQUEsRUFDbkQ7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0o7QUFFTyxNQUFNLGFBQTRCLE1BQWM7QUFBQSxFQUduRCxZQUFZLE9BQWUsT0FBZSxHQUFHO0FBQ3pDLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRU8sT0FBVSxTQUFrQyxRQUFvQjtBQUNuRSxXQUFPLFFBQVEsZUFBZSxNQUFNLE1BQU07QUFBQSxFQUM5QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDSjtBQXFCTyxNQUFNLGdCQUErQixNQUFjO0FBQUEsRUFHdEQsWUFBWSxPQUFlLE9BQWUsR0FBRztBQUN6QyxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVPLE9BQVUsU0FBa0MsUUFBb0I7QUFDbkUsV0FBTyxRQUFRLGtCQUFrQixNQUFNLE1BQU07QUFBQSxFQUNqRDtBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDSjtBQzdHTyxNQUFNLGVBQWU7QUFBQSxFQU9uQixNQUFNLFFBQThCO0FBQ3pDLFNBQUssVUFBVTtBQUNmLFNBQUssT0FBTztBQUNaLFNBQUssTUFBTTtBQUNYLFNBQUssU0FBUztBQUNkLFNBQUssUUFBUSxDQUFBO0FBRWIsYUFBUyxNQUFNLEtBQUssS0FBSztBQUN6QixTQUFLLFNBQVM7QUFDZCxXQUFPLEtBQUs7QUFBQSxFQUNkO0FBQ0Y7QUFFQSxTQUFTLE1BQU0sUUFBd0J2SCxPQUF1QjtBQUM1RCxNQUFJLENBQUMsTUFBTSxRQUFRQSxLQUFJLEVBQUcsUUFBTztBQUNqQyxTQUFPLFdBQVdBLE1BQUs7QUFDdkIsU0FBTyxPQUFPQSxNQUFLO0FBQ25CLFNBQU87QUFDVDtBQUVBLFNBQVMsUUFBUSxRQUF3QixTQUFtQztBQUMxRSxNQUFJLElBQUksTUFBTSxHQUFHO0FBQ2YsVUFBTSxRQUFRd0gsZ0JBQTJCLEVBQUUsVUFBVSxvQkFBb0IsT0FBTyxJQUFJO0FBQUEsRUFDdEY7QUFDQSxNQUFJLE9BQU8sT0FBTyxPQUFPLE9BQU8sTUFBTSxNQUFNO0FBQzFDLFdBQU8sUUFBUTtBQUNmLFdBQU8sTUFBTTtBQUFBLEVBQ2Y7QUFDQSxTQUFPO0FBQ1AsU0FBTztBQUNUO0FBRUEsU0FBUyxNQUFNLFFBQXdCeEgsT0FBdUI7QUFDNUQsU0FBTyxPQUFPLE9BQU8sV0FBV0EsT0FBTSxPQUFPLE9BQU87QUFDdEQ7QUFFQSxTQUFTLElBQUksUUFBaUM7QUFDNUMsU0FBTyxPQUFPLFdBQVcsT0FBTyxPQUFPO0FBQ3pDO0FBRUEsU0FBUyxNQUFNLFFBQXdCLE1BQXNCLE9BQWdCLENBQUEsR0FBVztBQUN0RixRQUFNLElBQUksWUFBWSxNQUFNLE1BQU0sTUFBTTtBQUMxQztBQUVBLFNBQVMsU0FBUyxRQUF3QixPQUFxQixNQUFlO0FBQzVFLFNBQU8sTUFBTTtBQUNYLGVBQVcsTUFBTTtBQUNqQixRQUFJLElBQUksTUFBTSxFQUFHO0FBQ2pCLFFBQUksTUFBTSxRQUFRLElBQUksR0FBRztBQUN2QixVQUFJLENBQUMsS0FBTSxPQUFNLFFBQVF5SCxzQkFBaUM7QUFDMUQsVUFBSSxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQ3ZCLG1CQUFXLE1BQU07QUFDakIsWUFBSSxNQUFNLFFBQVEsR0FBRyxFQUFHO0FBQUEsTUFDMUI7QUFDQTtBQUFBLElBQ0Y7QUFDQSxRQUFJLE1BQU0sUUFBUSxNQUFNLEVBQUcsT0FBTSxRQUFRLEtBQUs7QUFBQSxhQUNyQyxNQUFNLFFBQVEsV0FBVyxLQUFLLE1BQU0sUUFBUSxXQUFXLEdBQUc7QUFDakUsWUFBTSxLQUFLLElBQUlDLFFBQWEsTUFBTSxRQUFRLEdBQUcsRUFBRSxLQUFBLEdBQVEsT0FBTyxJQUFJLENBQUM7QUFBQSxJQUNyRSxXQUFXLE1BQU0sUUFBUSxHQUFHLEVBQUcsT0FBTSxLQUFLLFFBQVEsTUFBTSxDQUFDO0FBQUEsUUFDcEQsTUFBSyxRQUFRLEtBQUs7QUFBQSxFQUN6QjtBQUNBLE1BQUksS0FBTSxPQUFNLFFBQVFDLHNCQUFpQyxFQUFFLE1BQVk7QUFDekU7QUFFQSxTQUFTLFFBQVEsUUFBb0M7QUFDbkQsUUFBTSxPQUFPLE9BQU87QUFDcEIsUUFBTSxPQUFPLFdBQVcsUUFBUSxLQUFLLEdBQUc7QUFDeEMsTUFBSSxDQUFDLE1BQU07QUFDVCxVQUFNLFFBQVFDLGlCQUE0QjtBQUFBLEVBQzVDO0FBRUEsUUFBTSxRQUFRLFdBQVcsTUFBTTtBQUUvQixRQUFNLFdBQVcsTUFBTSxRQUFRLElBQUk7QUFDbkMsUUFBTSxPQUFPLFlBQVksZ0JBQWdCLFNBQVMsSUFBSTtBQUN0RCxNQUFJLENBQUMsWUFBWSxDQUFDLE1BQU0sUUFBUSxHQUFHLEdBQUc7QUFDcEMsVUFBTSxRQUFRQyx3QkFBbUM7QUFBQSxFQUNuRDtBQUNBLFFBQU0sV0FBeUIsQ0FBQTtBQUMvQixNQUFJLENBQUMsS0FBTSxVQUFTLFFBQVEsVUFBVSxJQUFJO0FBQzFDLFNBQU8sSUFBSUMsVUFBYSxNQUFNLE9BQU8sVUFBVSxNQUFNLElBQUk7QUFDM0Q7QUFFQSxTQUFTLFdBQVcsUUFBMEM7QUFDNUQsUUFBTVIsY0FBK0IsQ0FBQTtBQUNyQyxTQUFPLENBQUMsTUFBTSxRQUFRLEdBQUcsS0FBSyxDQUFDLE1BQU0sUUFBUSxJQUFJLEtBQUssQ0FBQyxJQUFJLE1BQU0sR0FBRztBQUNsRSxVQUFNLE9BQU8sT0FBTztBQUNwQixVQUFNLE9BQU8sV0FBVyxRQUFRLEtBQUssS0FBSyxJQUFJO0FBQzlDLFFBQUksQ0FBQyxLQUFNLE9BQU0sUUFBUVMsb0JBQStCO0FBQ3hELFFBQUksUUFBUTtBQUNaLFFBQUksTUFBTSxRQUFRLEdBQUcsR0FBRztBQUN0QixpQkFBVyxNQUFNO0FBQ2pCLFlBQU0sUUFBUSxPQUFPLE9BQU8sT0FBTyxPQUFPO0FBQzFDLFVBQUksTUFBTSxRQUFRLEdBQUcsS0FBSyxNQUFNLFFBQVEsR0FBRyxFQUFHLFNBQVEsTUFBTSxRQUFRLEtBQUs7QUFBQSxVQUNwRSxTQUFRLFdBQVcsUUFBUSxLQUFLLElBQUk7QUFDekMsaUJBQVcsTUFBTTtBQUFBLElBQ25CO0FBQ0FULGdCQUFXLEtBQUssSUFBSVUsVUFBZSxNQUFNLGVBQWUsS0FBSyxHQUFHLElBQUksQ0FBQztBQUFBLEVBQ3ZFO0FBQ0EsU0FBT1Y7QUFDVDtBQUVBLFNBQVMsS0FBSyxRQUF3QixPQUFxQjtBQUN6RCxRQUFNLFFBQVEsT0FBTztBQUNyQixRQUFNLE9BQU8sT0FBTztBQUNwQixTQUFPLENBQUMsSUFBSSxNQUFNLEtBQUssQ0FBQyxNQUFNLFFBQVEsR0FBRyxHQUFHO0FBQzFDLFFBQUksTUFBTSxRQUFRLElBQUksR0FBRztBQUN2QixZQUFNLE1BQU0saUJBQWlCLE9BQU8sUUFBUSxPQUFPLFNBQVMsTUFBTTtBQUNsRSxhQUFPLE9BQU8sVUFBVSxNQUFNLFdBQVcsTUFBTTtBQUFBLElBQ2pELGVBQWUsTUFBTTtBQUFBLEVBQ3ZCO0FBQ0EsUUFBTSxNQUFNLE9BQU8sT0FBTyxNQUFNLE9BQU8sT0FBTyxPQUFPLEVBQUUsS0FBQTtBQUN2RCxNQUFJLElBQUssT0FBTSxLQUFLLElBQUlXLEtBQVUsZUFBZSxHQUFHLEdBQUcsSUFBSSxDQUFDO0FBQzlEO0FBRUEsU0FBUyxlQUFlakksT0FBc0I7QUFDNUMsTUFBSSxDQUFDQSxNQUFLLFNBQVMsR0FBRyxFQUFHLFFBQU9BO0FBQ2hDLFNBQU9BLE1BQ0osUUFBUSxXQUFXLEdBQVEsRUFDM0IsUUFBUSxTQUFTLEdBQUcsRUFDcEIsUUFBUSxTQUFTLEdBQUcsRUFDcEIsUUFBUSxXQUFXLEdBQUcsRUFDdEIsUUFBUSxXQUFXLEdBQUcsRUFDdEIsUUFBUSxVQUFVLEdBQUc7QUFDMUI7QUFFQSxTQUFTLFFBQVEsUUFBd0I7QUFDdkMsU0FBUSxZQUFrQyxTQUFTLE9BQU8sT0FBTyxPQUFPLE9BQU8sQ0FBQztBQUNsRjtBQUVBLFNBQVMsV0FBVyxRQUE4QjtBQUNoRCxTQUFPLFFBQVEsTUFBTSxFQUFHLFNBQVEsTUFBTTtBQUN4QztBQU1BLFNBQVMsV0FBVyxXQUEyQixTQUE2QjtBQUMxRSxhQUFXLE1BQU07QUFDakIsUUFBTSxRQUFRLE9BQU87QUFDckIsU0FBTyxDQUFDLFFBQVEsTUFBTSxHQUFHO0FBQ3ZCLFVBQU0sSUFBSSxPQUFPLE9BQU8sT0FBTyxPQUFPO0FBQ3RDLFFBQUksTUFBTSxPQUFPLE1BQU0sUUFBUSxDQUFDLEtBQU0sTUFBTSxPQUFPLE1BQU0sUUFBUSxJQUFJLEVBQUk7QUFDekUsWUFBUSxRQUFRLE9BQU87QUFBQSxFQUN6QjtBQUNBLFFBQU0sT0FBTyxPQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU8sT0FBTyxFQUFFLEtBQUE7QUFDeEQsYUFBVyxNQUFNO0FBQ2pCLFNBQU87QUFDVDtBQUVBLFNBQVMsTUFBTSxRQUF3QixTQUF5QjtBQUM5RCxRQUFNLFFBQVEsT0FBTztBQUNyQixTQUFPLENBQUMsTUFBTSxRQUFRLE9BQU8sRUFBRyxTQUFRLFFBQVEsT0FBTztBQUN2RCxTQUFPLE9BQU8sT0FBTyxNQUFNLE9BQU8sT0FBTyxVQUFVLFFBQVEsTUFBTTtBQUNuRTtBQzlKQSxJQUFJLGdCQUF1QztBQU8zQyxTQUFTLFVBQVVrSSxRQUFnQjtBQUNqQyxNQUFJO0FBQUUsV0FBT0Esa0JBQWlCLFFBQVFBLFNBQVEsSUFBSSxNQUFNLE9BQU9BLE1BQUssQ0FBQztBQUFBLEVBQUcsUUFDbEU7QUFBRSxXQUFPLElBQUksTUFBTSxlQUFlO0FBQUEsRUFBRztBQUM3QztBQUtBLE1BQU0sK0JBQStCLFFBQUE7QUFFOUIsU0FBUyxLQUF1QixPQUFnQztBQUNyRSxTQUFPLE9BQU8sWUFBWSxlQUFlLElBQUksUUFBUSxLQUFLO0FBQzVEO0FBSUEsU0FBUyxPQUFPLEtBQXdCQSxRQUFnQjtBQUN0RCxRQUFNLFFBQVEsSUFBSSxNQUFBO0FBQ2xCLE1BQUksZ0JBQWdCLElBQUksS0FBSyxHQUFHLElBQUksR0FBRyxJQUFJQSxNQUFLO0FBQ2xEO0FBSUEsZUFBZSxPQUFPLFFBQWlCLFFBQWdCO0FBQ3JELE1BQUk7QUFBRSxVQUFNO0FBQUEsRUFBUSxTQUFTQSxRQUFPO0FBQUUsV0FBT0EsTUFBSztBQUFBLEVBQUc7QUFDdkQ7QUFFQSxTQUFTLGNBQWMsT0FBMkJBLFFBQWdCO0FBQ2hFLGNBQVlBLFFBQU8sVUFBVSxLQUFLO0FBQ3BDO0FBRU8sU0FBUyxjQUFjLFFBQWlCLE9BQWdCLFFBQWlCO0FBQzlFLE1BQUksQ0FBQyxVQUFXLE9BQU8sV0FBVyxZQUFZLE9BQU8sV0FBVyxXQUFhO0FBRzdFLE1BQUk7QUFDRixRQUFJLEVBQUUsa0JBQWtCLFVBQVU7QUFDaEMsWUFBTSxPQUFRLE9BQWdDO0FBQzlDLFVBQUksT0FBTyxTQUFTLFdBQVk7QUFDaEMsZUFBUyxRQUFRLFFBQVEsRUFBRSxNQUFNLFNBQVMsVUFBVSxLQUFLLEtBQUssTUFBTSxNQUFNLEVBQUEsQ0FBRztBQUFBLElBQy9FO0FBQUEsRUFDRixTQUFTQSxRQUFPO0FBQ2QsYUFBUyxRQUFRLE9BQU9BLE1BQUs7QUFBQSxFQUMvQjtBQUNBLHNCQUFXLGNBQWMsS0FBSyxNQUFNLEtBQUs7QUFDekMsUUFBTSxNQUFNLFNBQVMsS0FBSyxLQUFLO0FBQy9CLE1BQUksS0FBSztBQUNQLFFBQUlDLFdBQVUsU0FBUyxJQUFJLEtBQUs7QUFDaEMsUUFBSSxDQUFDQSxTQUFTLFVBQVMsSUFBSSxPQUFPQSxXQUFVLG9CQUFJLFNBQVM7QUFDekQsSUFBQUEsU0FBUSxJQUFJLEtBQUssTUFBTTtBQUV2QixhQUFTLE9BQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxFQUNoQztBQUNBLE9BQUssT0FBTyxRQUFRLE1BQU07QUFDNUI7QUFFTyxTQUFTLFFBQVEsVUFBaUMsTUFBNkQ7QUFDcEgsTUFBSTtBQUNGLGtCQUFjLE9BQU8sU0FBUyxhQUFhLEtBQUEsSUFBUyxTQUFTLElBQUksSUFBQSxHQUFPLFFBQVE7QUFBQSxFQUNsRixTQUFTRCxRQUFPO0FBQ2QsZ0JBQVlBLFFBQU8sVUFBVSxRQUFRO0FBQUEsRUFDdkM7QUFDRjtBQUVPLFNBQVMsWUFBWUEsUUFBZ0IsT0FBbUIsV0FBdUI7QUFDcEYsUUFBTSxNQUFNLFVBQVVBLE1BQUs7QUFDM0IsUUFBTSxNQUFNLE1BQU07QUFDaEIsUUFBSTtBQUFFLGNBQVEsTUFBTSx5QkFBeUIsS0FBSyxLQUFLLEdBQUc7QUFBQSxJQUFHLFFBQ3ZEO0FBQUEsSUFBOEQ7QUFBQSxFQUN0RTtBQUNBLFFBQU0sV0FBVyxNQUFNO0FBQ3JCLFFBQUk7QUFDRixZQUFNLFVBQVUsV0FBVyxZQUFZLFdBQVc7QUFDbEQsVUFBSSxRQUFTLFFBQU8sY0FBYyxRQUFRLEtBQUssRUFBRSxXQUFzQixNQUFBLENBQWMsR0FBRyxXQUFXLEdBQUc7QUFBQSxJQUN4RyxRQUFRO0FBQUEsSUFBaUM7QUFDekMsUUFBQTtBQUFBLEVBQ0Y7QUFDQSxNQUFJO0FBQ0YsVUFBTSxRQUFRLFdBQVc7QUFDekIsUUFBSSxPQUFPLFVBQVUsV0FBWSxRQUFPLGNBQWMsUUFBUSxNQUFNLE9BQU8sV0FBVyxDQUFDLEtBQUssS0FBSyxDQUFDLEdBQUcsV0FBVyxRQUFRO0FBQUEsRUFDMUgsUUFBUTtBQUFBLEVBQW9DO0FBQzVDLFdBQUE7QUFDRjtBQ2xHTyxTQUFTLFdBQVcsT0FBeUI7QUFDbEQsTUFBSSxDQUFDLE1BQU87QUFDWixRQUFNLFNBQVMsSUFBSSxhQUFhLHFCQUFxQixZQUFZO0FBQ2pFLE1BQUk7QUFBRSxTQUFLLE9BQU87QUFBQSxFQUFPLFFBQVE7QUFBQSxFQUErQjtBQUNoRSxRQUFNLE1BQU0sTUFBTTtBQUNwQjtBQUVPLFNBQVMsUUFBUUUsU0FBaUMsTUFBa0I7QUFDekUsTUFBSUEsU0FBUSxRQUFTLE1BQUE7QUFBQSxnQkFDUixpQkFBaUIsU0FBUyxNQUFNLEVBQUUsTUFBTSxNQUFNO0FBQzdEO0FDS08sU0FBUyxTQUFTLEtBQWtCO0FBQ3pDLFNBQU8sS0FBSyxVQUFVO0FBQ3hCO0FBRUEsSUFBSTtBQUlHLFNBQVMscUJBQXFCO0FBQ25DLE1BQUksYUFBYyxjQUFhLFNBQVMsYUFBYSxLQUFLO0FBQzVEO0FBRUEsU0FBUyxLQUFLLFVBQXNCLFFBQWdCO0FBQ2xELFNBQU8sU0FBUyxLQUFLLFNBQVMsaUJBQWlCLEtBQUssSUFBQSxFQUFPLFlBQVksUUFBUTtBQUNqRjtBQUVPLFNBQVMsVUFBYSxJQUFnQjtBQUMzQyxRQUFNLFNBQVM7QUFDZixpQkFBZTtBQUNmLE1BQUk7QUFBRSxXQUFPLEdBQUE7QUFBQSxFQUFNLFVBQUE7QUFBWSxtQkFBZTtBQUFBLEVBQVE7QUFDeEQ7QUFFQSxJQUFJLGFBQWE7QUFDakIsSUFBSSxXQUFXO0FBQ2YsTUFBTSxnQkFBdUMsQ0FBQTtBQUM3QyxJQUFJLGFBQWE7QUFDakIsSUFBSSxZQUFZO0FBRWhCLElBQUksVUFBVTtBQUNkLElBQUk7QUFDSixJQUFJLGFBQWE7QUFHakIsSUFBSTtBQUNKLE1BQU0sVUFBd0IsQ0FBQTtBQUM5QixNQUFNLGdCQUE0QixDQUFBO0FBSWxDLElBQUksUUFBc0I7QUFDMUIsSUFBSTtBQUVKLElBQUk7QUFDSixJQUFJO0FBQ0osSUFBSTtBQUVKLFNBQVMsV0FBVyxRQUFxQixNQUFvQkMsVUFBb0I7QUFHL0UsTUFBSTtBQUNKLE1BQUksU0FBUyxNQUFNLE9BQU87QUFDMUIsU0FBTyxRQUFRLENBQUNBLFVBQVMsSUFBSSxJQUFJLEdBQUcsT0FBTyxLQUFLLFFBQVE7QUFDdEQsUUFBSSxLQUFLLFdBQVcsT0FBUSxTQUFRO0FBQ3BDLFFBQUksZUFBZSxPQUFPO0FBQzFCLFdBQU8sQ0FBQztBQUFBLEVBQ1Y7QUFDQSxNQUFJLENBQUMsTUFBTyxDQUFBQSxVQUFTLElBQUksTUFBTTtBQUMvQixTQUFPO0FBQ1Q7QUFFQSxTQUFTLFdBQVcsUUFBcUI7QUFDdkMsTUFBSSxDQUFDLFlBQVksQ0FBQyxRQUFTLFFBQU87QUFDbEMsUUFBTSxPQUFjLEVBQUUsUUFBZ0IsUUFBUSxNQUFBO0FBQzlDLE1BQUksQ0FBQyxTQUFTLGNBQWMsV0FBVyxVQUFVLGNBQWMsUUFBUSxJQUFJLE1BQU0sRUFBRyxRQUFPO0FBQzNGLHNDQUFhLElBQUE7QUFDYixRQUFNQSxXQUFVLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFFcEMsTUFBSSxPQUFPQSxhQUFZLFVBQVU7QUFDL0IsU0FBSyxJQUFJLFFBQVFBLFdBQVUsS0FBS0EsV0FBVSxJQUFJLG9CQUFJLFNBQVM7QUFBQSxFQUM3RCxPQUFPO0FBQ0wsVUFBTSxRQUFRLFdBQVcsUUFBUSxPQUFPQSxRQUFPO0FBQy9DLFFBQUksVUFBVSxNQUFNLFdBQVcsTUFBTSxXQUFXLEtBQUssTUFBTSxLQUFLO0FBQzlELFVBQUksVUFBVSxzQkFBWSxvQkFBSSxRQUFPLElBQUksU0FBUyxLQUFLO0FBQ3ZELFlBQU0sTUFBTSx3Q0FBd0M7QUFBQSxJQUN0RDtBQUFBLEVBQ0Y7QUFDQSxNQUFJLENBQUMsYUFBYyxnQkFBZTtBQUFBLFFBQzVCLGFBQWEsV0FBYixhQUFhLDZCQUFlLElBQUEsSUFBTyxJQUFJLE1BQU07QUFDbkQsU0FBTztBQUNUO0FBSUEsU0FBUyxTQUFTLEtBQWlCO0FBQ2pDLFlBQVUsZUFBZTtBQUN6QixVQUFRLElBQUk7QUFDWixNQUFJLFFBQVE7QUFDWixNQUFJO0FBQUUsUUFBQTtBQUFBLEVBQU8sU0FBU0gsUUFBTztBQUMzQiwwQkFBWSxFQUFFLE9BQUFBLE9BQUE7QUFBQSxFQUNoQjtBQUNGO0FBRUEsU0FBU0ksVUFBUTtBQUNmLE1BQUksY0FBYyxTQUFVO0FBQzVCLGFBQVc7QUFDWCxRQUFNLFNBQVM7QUFDZixpQkFBZTtBQUNmLE1BQUksY0FBYyxHQUFHLFFBQVE7QUFDN0IsTUFBSTtBQUNGLFdBQU8sTUFBTTtBQUNYLFVBQUksY0FBYyxPQUFRLGdCQUFlLE9BQUE7QUFDekMsVUFBSSxjQUFjLFFBQVEsUUFBUTtBQUNoQyxpQkFBUyxRQUFRLGFBQWEsQ0FBQztBQUFBLE1BQ2pDLFdBQVcsUUFBUSxjQUFjLFFBQVE7QUFDdkMsWUFBSTtBQUFFLHdCQUFjLE9BQU8sRUFBQTtBQUFBLFFBQUssU0FBU0osUUFBTztBQUFFLHVCQUFhQSxNQUFLO0FBQUEsUUFBRztBQUFBLE1BQ3pFLE1BQU87QUFBQSxJQUNUO0FBQUEsRUFDRixVQUFBO0FBQ0UsWUFBUTtBQUNSLGNBQVUsZUFBZSxPQUFPLFVBQVU7QUFDMUMsWUFBUSxTQUFTLGNBQWMsU0FBUztBQUN4QyxtQkFBZTtBQUNmLGVBQVc7QUFBQSxFQUNiO0FBQ0EsTUFBSSxTQUFTO0FBQ1gsVUFBTSxFQUFFLE9BQUFBLFdBQVU7QUFDbEIsY0FBVTtBQUNWLFVBQU1BO0FBQUEsRUFDUjtBQUNGO0FBRUEsU0FBUyxhQUFhQSxRQUFnQjtBQUNwQyxjQUFZQSxRQUFPLFNBQVM7QUFDOUI7QUFRTyxNQUFNLE9BQVU7QUFBQSxFQUtyQixZQUFZLGNBQWlCO0FBSDdCLFNBQVEsY0FBbUQ7QUFJekQsU0FBSyxTQUFTO0FBQUEsRUFDaEI7QUFBQSxFQUVVLFFBQVE7QUFDaEIsVUFBTSxXQUFXO0FBQ2pCLFFBQUksQ0FBQyxZQUFZLFNBQVMsUUFBUztBQUduQyxRQUFJLFNBQVMsS0FBSyxTQUFTLE1BQU0sTUFBTSxNQUFNO0FBQzNDLFlBQU0sUUFBUSxLQUFLLGFBQWEsSUFBSSxRQUFRO0FBQzVDLFVBQUksVUFBVSxVQUFhLFFBQVEsU0FBUyxPQUFRO0FBR3BELFVBQUksQ0FBQyxTQUFTLEtBQUssT0FBUSxVQUFTLE9BQU8sQ0FBQyxJQUFJO0FBQUEsV0FDM0M7QUFDSCxhQUFLLFVBQVUsU0FBUyxNQUFNO0FBQzlCLGlCQUFTLEtBQUssS0FBSyxJQUFJO0FBQUEsTUFDekI7QUFDQSxPQUFDLEtBQUssZ0JBQUwsS0FBSyxjQUFnQixvQkFBSSxJQUFBLElBQU8sSUFBSSxVQUFVLFNBQVMsTUFBTTtBQUFBLElBQ2hFO0FBQ0EsYUFBUztBQUFBLEVBQ1g7QUFBQSxFQUVBLElBQUksUUFBVztBQUNiLFNBQUssTUFBQTtBQUNMLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFBQSxFQUVVLE9BQU8sV0FBVyxPQUFPLFNBQVMsT0FBTztBQUNqRCxRQUFJLENBQUMsS0FBSyxZQUFhO0FBQ3ZCLGVBQVcsQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLGFBQWE7QUFHM0MsVUFBSSxTQUFTLElBQUksT0FBUTtBQUN6QixZQUFNLE9BQU8sSUFBSTtBQUNqQixVQUFJLFVBQVU7QUFDWixZQUFJLENBQUMsUUFBUSxLQUFLLFdBQVcsV0FBWTtBQUFBLE1BQzNDLE9BQU87QUFDTCxZQUFJLFNBQVMsR0FBRyxFQUFHO0FBQ25CLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFDQSxVQUFJLE1BQU07QUFDUixhQUFLLFNBQVM7QUFDZCxzQkFBYyxLQUFLLElBQUk7QUFBQSxNQUN6QixNQUFPLFNBQVEsS0FBSyxHQUFHO0FBQUEsSUFDekI7QUFBQSxFQUNGO0FBQUEsRUFFQSxJQUFJLE1BQU0sVUFBYTtBQUNyQixRQUFJLEtBQUssV0FBVyxVQUFVO0FBQzVCLFVBQUksQ0FBQyxLQUFLLGVBQWUsQ0FBQyxLQUFLLFVBQVU7QUFDdkMsYUFBSyxTQUFTO0FBQ2Q7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTO0FBQ2IsVUFBSSxLQUFLLFVBQVU7QUFDakIsWUFBSSxjQUFjLFlBQVksS0FBSyxhQUFhLElBQUksWUFBWSxLQUFLLFlBQVksYUFBYSxRQUFRO0FBQ3BHLGdCQUFNLElBQUksWUFBWUssaUJBQTRCO0FBQUEsUUFDcEQ7QUFDQSxpQkFBUyxXQUFXLElBQUk7QUFDeEIsWUFBSSxDQUFDLFVBQVUsS0FBSyxtQkFBbUIsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFBO0FBQUEsTUFDakU7QUFDQSxZQUFNLFdBQVcsS0FBSztBQUN0QixXQUFLLFNBQVM7QUFDZCxXQUFLLE9BQU8sT0FBTyxNQUFNO0FBQ3pCLFVBQUksS0FBSyxTQUFVLFlBQVcsTUFBTSxLQUFLLFVBQVU7QUFDakQsc0JBQWMsS0FBSyxNQUFNO0FBQ3ZCLGdCQUFNLE9BQU8sU0FBUyxJQUFJLEVBQUU7QUFDNUIsY0FBSSxRQUFRLFdBQVcsS0FBSyxRQUFRLE1BQU0sTUFBTSxLQUFNO0FBQ3RELG9CQUFVO0FBQ1YseUJBQWU7QUFDZixrQkFBUTtBQUNSLGFBQUcsVUFBVSxRQUFRO0FBQUEsUUFDdkIsQ0FBQztBQUFBLE1BQ0g7QUFDQUQsY0FBQTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxTQUFTLElBQWdCLFNBQXFDO0FBQzVELFFBQUksUUFBUSxTQUFTO0FBR3JCLFFBQUksU0FBMkI7QUFDL0IsVUFBTUUsU0FBb0IsQ0FBQyxPQUFPLFFBQVE7QUFFeEMsVUFBSSxVQUFVLENBQUMsT0FBTyxRQUFTLGVBQWMsR0FBRyxPQUFPLEdBQUcsR0FBRyxRQUFXLFlBQVk7QUFBQSxJQUN0RjtBQUNBLEtBQUMsS0FBSyxhQUFMLEtBQUssV0FBYSxvQkFBSSxJQUFBLElBQU8sSUFBSUEsTUFBSztBQUN2QyxVQUFNLE9BQU8sTUFBTTtBQUNqQixVQUFJLENBQUMsT0FBUTtBQUNiLGFBQU8sU0FBVSxPQUFPQSxNQUFLO0FBQzdCLFVBQUksQ0FBQyxPQUFPLFNBQVUsYUFBYSxXQUFXO0FBQzlDLGFBQU8sb0JBQW9CLFNBQVMsSUFBSTtBQUN4QyxlQUFTLEtBQUssUUFBUTtBQUFBLElBQ3hCO0FBQ0EsWUFBUSxPQUFPLElBQUk7QUFDbkIsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVBLFlBQVksSUFBYztBQUN4QixRQUFJLEtBQUssYUFBYSxPQUFPLEVBQUUsS0FBSyxDQUFDLEtBQUssWUFBWSxLQUFNLE1BQUssY0FBYztBQUFBLEVBQ2pGO0FBQUEsRUFFQSxJQUFJLFdBQW9CO0FBQUUsV0FBTztBQUFBLEVBQU07QUFBQSxFQUN2QyxXQUFXO0FBQUUsV0FBTyxPQUFPLEtBQUssS0FBSztBQUFBLEVBQUc7QUFBQSxFQUN4QyxPQUFPO0FBQUUsV0FBTyxLQUFLO0FBQUEsRUFBUTtBQUMvQjtBQUVBLE1BQU0sdUJBQTBCLE9BQVU7QUFBQSxFQU94QyxZQUFZLElBQWEsU0FBeUI7QUFDaEQsVUFBTSxNQUFjO0FBTHRCLFNBQUEsU0FBUztBQU1QLFlBQVEsSUFBSSxTQUFTLFFBQVEsSUFBSTtBQUFBLEVBQ25DO0FBQUEsRUFUQSxJQUFJLFdBQW9CO0FBQUUsV0FBTztBQUFBLEVBQU87QUFBQSxFQVd4QyxRQUFRLElBQWE7QUFDbkIsUUFBSTtBQUNGLFlBQU0sT0FBTyxHQUFBO0FBQ2IsVUFBSSxNQUFPLE9BQU07QUFHakIsVUFBSSxLQUFLLFNBQVMsV0FBWSxNQUFLLE9BQU8sSUFBSTtBQUM5QyxXQUFLLE9BQU87QUFHWixVQUFJLEtBQUssV0FBVyxTQUFTLEtBQUssYUFBYSxPQUFBO0FBQy9DLFdBQUssVUFBVTtBQUNmLFlBQU0sUUFBUTtBQUFBLElBQ2hCLFNBQVNOLFFBQU87QUFFZCxVQUFJLENBQUMsU0FBUyxLQUFLLFNBQVMsU0FBUyxpQkFBaUIsT0FBQTtBQUN0RCxXQUFLLFVBQVUsRUFBRSxPQUFPLFNBQVNBLFFBQU8sTUFBTSxRQUFRLEtBQUssV0FBQTtBQUMzRCxZQUFNLEtBQUssUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjtBQUFBO0FBQUE7QUFBQSxFQUlRLE9BQU8sWUFBc0I7QUFDbkMsVUFBTSxPQUFPLG9CQUFJLElBQXlCLENBQUMsSUFBSSxDQUFDO0FBQ2hELGVBQVcsRUFBRSxJQUFBLEtBQVMsTUFBTTtBQUMxQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksUUFBUSxLQUFLO0FBQ25DLGNBQU0sUUFBUSxJQUFJLEtBQUssQ0FBQztBQUN4QixZQUFJLGNBQWMsVUFBVSxZQUFZLElBQUksWUFBWUssaUJBQTRCO0FBQ3BGLFlBQUksaUJBQWlCLG1CQUFtQixjQUFjLE1BQU0sV0FBVyxZQUFhLE1BQUssSUFBSSxLQUFLO0FBQUEsTUFDcEc7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFBQTtBQUFBO0FBQUEsRUFJQSxPQUFPLE9BQU8sUUFBOEI7QUFDMUMsV0FBTyxZQUFZLGNBQWMsc0JBQXNCLFdBQVcsRUFBRSxPQUFPLElBQUk7QUFHL0UsUUFBSSxVQUFVLE9BQU8sV0FBVyxXQUFZO0FBQzVDLFVBQU0sU0FBUyxRQUFRLE9BQUE7QUFDdkI7QUFDQSxlQUFXLFFBQVEsZUFBZTtBQUNoQyxVQUFJLENBQUMsU0FBUyxLQUFLLEdBQUcsS0FBTSxVQUFVLENBQUMsT0FBTyxJQUFJLElBQUksRUFBSTtBQUMxRCxXQUFLLFFBQUE7QUFBQSxJQUNQO0FBQ0EsUUFBSSxDQUFDLFFBQVE7QUFDWCxrQkFBWSxjQUFjLFNBQVM7QUFDbkM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBLEVBS1EsV0FBVztBQUNqQixVQUFNLE9BQU8sQ0FBQyxFQUFFLE1BQU0sTUFBNkIsT0FBTyxHQUFHO0FBQzdELFdBQU8sS0FBSyxRQUFRO0FBQ2xCLFlBQU0sUUFBUSxLQUFLLEtBQUssU0FBUyxDQUFDO0FBQ2xDLFlBQU0sT0FBTyxNQUFNO0FBQ25CLFVBQUksQ0FBQyxTQUFTLEtBQUssR0FBRyxLQUFLLE1BQU0sUUFBUSxLQUFLLElBQUksS0FBSyxRQUFRO0FBQzdELGNBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxNQUFNLE9BQU87QUFDekMsWUFBSSxpQkFBaUIsZ0JBQWdCO0FBQ25DLGNBQUksTUFBTSxJQUFJLFFBQVMsTUFBSyxJQUFJLFFBQVE7QUFBQSxtQkFDL0IsTUFBTSxXQUFXLFlBQVk7QUFDcEMsa0JBQU0sU0FBUztBQUNmLGlCQUFLLEtBQUssRUFBRSxNQUFNLE9BQU8sT0FBTyxHQUFHO0FBQUEsVUFDckM7QUFBQSxRQUNGO0FBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxJQUFBO0FBQ0wsWUFBTSxTQUFTLEtBQUssS0FBSyxTQUFTLENBQUMsR0FBRztBQUN0QyxVQUFJLFVBQVUsU0FBUyxLQUFLLEdBQUcsR0FBRztBQUVoQyxhQUFLLFFBQUE7QUFDTCxZQUFJLEtBQUssV0FBVyxDQUFDLFNBQVMsT0FBTyxHQUFHLEVBQUcsUUFBTyxJQUFJLFFBQVE7QUFBQSxNQUNoRTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxVQUFVO0FBQ1IsVUFBTSxNQUFNLEtBQUs7QUFDakIsUUFBSSxDQUFDLFNBQVMsR0FBRyxHQUFHO0FBQ2xCLFdBQUssU0FBUztBQUNkLFdBQUssU0FBQTtBQUNMLFVBQUksQ0FBQyxTQUFTLEdBQUcsRUFBRztBQUFBLElBQ3RCO0FBR0EsUUFBSSxXQUFXLEtBQUs7QUFDbEIsWUFBTUwsU0FBUSxRQUFRLE1BQU0scUNBQXFDO0FBRWpFLFdBQUssVUFBVSxFQUFFLE9BQUFBLFFBQWMsTUFBTSxHQUFBO0FBQ3JDO0FBQUEsSUFDRjtBQUNBLFNBQUssU0FBUztBQUNkLFVBQU0sV0FBVyxPQUFPLGtCQUFrQjtBQUMxQyxVQUFNLHVCQUF1QjtBQUM3QjtBQUNBLFFBQUk7QUFDRixlQUFTLEdBQUc7QUFBQSxJQUNkLFVBQUE7QUFDRTtBQUNBLFVBQUksQ0FBQyxRQUFTLFNBQVE7QUFDdEIsY0FBUTtBQUNSLGdCQUFVO0FBQ1YscUJBQWU7QUFBQSxJQUNqQjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLE9BQVU7QUFDUixRQUFJLEtBQUssSUFBSSxlQUFlLElBQUksWUFBWUssaUJBQTRCO0FBQ3hFLFFBQUksY0FBYyxRQUFRO0FBQ3hCLFVBQUksQ0FBQyxRQUFTLGdCQUFlLE9BQU8sSUFBSTtBQUFBLGVBQy9CLEtBQUssV0FBVyxXQUFZLE1BQUssUUFBQTtBQUFBLElBQzVDO0FBQ0EsUUFBSSxLQUFLLFNBQVM7QUFDaEIsVUFBSSxXQUFXLEtBQUssUUFBUSxPQUFPLEVBQUcsU0FBUSxLQUFLLFFBQVE7QUFDM0QsWUFBTSxLQUFLLFFBQVE7QUFBQSxJQUNyQjtBQUNBLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFBQSxFQUVBLElBQUksUUFBVztBQUViLFFBQUk7QUFBRSxhQUFPLEtBQUssS0FBQTtBQUFBLElBQVEsVUFBQTtBQUFZLFdBQUssTUFBQTtBQUFBLElBQVM7QUFBQSxFQUN0RDtBQUFBLEVBRUEsSUFBSSxNQUFNLElBQU87QUFBQSxFQUVqQjtBQUNGO0FBRU8sU0FBUyxPQUFPLElBQWMsU0FBcUM7QUFDeEUsU0FBTyxRQUFRLElBQUksU0FBUyxNQUFNO0FBQ3BDO0FBRU8sU0FBUyxRQUFRLElBQWMsT0FBcUIsU0FBK0I7QUFDeEYsUUFBTSxXQUF1QixNQUFNO0FBR2pDLFFBQUksU0FBUyxXQUFXLE9BQU8sV0FBVyxTQUFTLFFBQVEsRUFBRztBQUM5RCxRQUFJLFNBQVMsUUFBUyxPQUFNLE1BQU0sa0JBQWtCO0FBQ3BELGFBQVMsU0FBUztBQUNsQixhQUFTLFVBQVU7QUFDbkIsVUFBTSxTQUFTO0FBQ2YsbUJBQWU7QUFDZixRQUFJO0FBQ0YsVUFBSSxRQUFTLFFBQU8sUUFBUSxRQUFRLEVBQUU7QUFDdEMsWUFBTSxTQUFrQixHQUFBO0FBQ3hCLFVBQUksUUFBUTtBQUVWLHVCQUFlO0FBQ2Ysc0JBQWMsUUFBUSxRQUFXLFlBQVk7QUFBQSxNQUMvQztBQUFBLElBQ0YsVUFBQTtBQUNFLGVBQVMsVUFBVTtBQUNuQixxQkFBZTtBQUNmLFdBQUssVUFBVSxTQUFTLE1BQU07QUFBQSxJQUNoQztBQUFBLEVBQ0Y7QUFDQSxXQUFTLE9BQU8sQ0FBQTtBQUNoQixXQUFTLFVBQVU7QUFDbkIsTUFBSSxpQkFBaUIsTUFBTTtBQUMzQixRQUFNLE9BQU8sTUFBTTtBQUNqQixhQUFTLFVBQVU7QUFFbkIsU0FBSztBQUNMLFNBQUssVUFBVSxDQUFDO0FBQ2hCLFdBQU8sb0JBQW9CLFNBQVMsSUFBSTtBQUN4QyxZQUFRO0FBQUEsRUFDVjtBQUNBLE9BQUssTUFBTTtBQUNYLFVBQVEsT0FBTyxJQUFJO0FBQ25CLE1BQUk7QUFDRixhQUFBO0FBQUEsRUFDRixTQUFTTCxRQUFPO0FBRWQsU0FBQTtBQUNBLFVBQU1BO0FBQUEsRUFDUjtBQUNBLFNBQU87QUFDVDtBQUVPLFNBQVMsT0FBVSxjQUE0QjtBQUNwRCxTQUFPLElBQUksT0FBTyxZQUFZO0FBQ2hDO0FBS08sU0FBUyxNQUFTLEtBQWdCLElBQWdCLFNBQXFDO0FBQzVGLFNBQU8sSUFBSSxTQUFTLElBQUksT0FBTztBQUNqQztBQUVPLFNBQVMsTUFBTSxJQUFzQjtBQUMxQztBQUNBLE1BQUk7QUFDRixPQUFBO0FBQUEsRUFDRixVQUFBO0FBQ0U7QUFDQUksWUFBQTtBQUFBLEVBQ0Y7QUFDRjtBQUVPLFNBQVMsU0FBWSxJQUFhLFNBQW9DO0FBQzNFLFNBQU8sSUFBSSxlQUFlLElBQUksT0FBTztBQUN2QztBQzlkQSxJQUFJRztBQUVHLFNBQVMsY0FBY1AsUUFBZ0I7QUFDNUNPLGNBQVUsSUFBSVAsUUFBTyxJQUFJO0FBQzNCO0FBRU8sU0FBUyxRQUFRLE9BQThCLE9BQTZCLFNBQXFCO0FBQ3RHLE1BQUlPLG1CQUFpQixRQUFBO0FBQ3JCQSxtQ0FBZSxJQUFBO0FBQ2YsTUFBSTtBQUFFLFVBQU0sT0FBTztBQUFBLEVBQUcsU0FDZlAsUUFBTztBQUNaLFVBQU0sU0FBU08sV0FBUyxJQUFJUCxNQUFLO0FBRWpDTyxpQkFBVztBQUNYLFFBQUksV0FBVyxLQUFNLGFBQVlQLFFBQU8sT0FBTyxVQUFVLEtBQUs7QUFDOUQ7QUFBQSxFQUNGO0FBQ0FPLGVBQVc7QUFDYjtBQUVPLFNBQVMsaUJBQW9CLE9BQWtCLElBQWE7QUFDakUsU0FBTyxNQUFNO0FBQ1gsUUFBSTtBQUFFLGFBQU8sR0FBQTtBQUFBLElBQU0sU0FDWlAsUUFBTztBQUNaLFVBQUlPLGNBQVksQ0FBQ0EsV0FBUyxJQUFJUCxNQUFLLEVBQUdPLFlBQVMsSUFBSVAsUUFBTyxLQUFLO0FBQy9ELFlBQU1BO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFDRjtBQzFCQSxNQUFNLFFBQVc7QUFBQSxFQUFqQixjQUFBO0FBQ0UsU0FBQSxhQUFhLElBQUksZ0JBQUE7QUFBQSxFQUFnQjtBQUFBLEVBR2pDLFFBQVE7QUFDTixTQUFLLFNBQVM7QUFDZCxlQUFXLEtBQUssVUFBVTtBQUMxQixTQUFLLGFBQWE7QUFBQSxFQUNwQjtBQUFBLEVBRUEsTUFBTSxPQUFPLFNBQTZCO0FBQ3hDLFFBQUk7QUFDSixRQUFJO0FBQUUsZUFBUyxFQUFFLE9BQU8sTUFBTSxRQUFBO0FBQUEsSUFBVyxTQUNsQ0EsUUFBTztBQUFFLGVBQVMsRUFBRSxPQUFBQSxPQUFBO0FBQUEsSUFBZ0I7QUFDM0MsU0FBSyxTQUFTLE1BQU07QUFDcEIsU0FBSyxTQUFTO0FBQUEsRUFDaEI7QUFDRjtBQUdPLFNBQVMsU0FBWSxNQUFrRCxTQUF5QjtBQUNyRyxTQUFPLGVBQWUsTUFBTSxPQUFPO0FBQ3JDO0FBRU8sU0FBUyxlQUNkLE1BQWtELFNBQXlCLE9BQzNFO0FBQ0EsTUFBSSxRQUFRLFNBQVM7QUFDckIsUUFBTSxXQUFXLE9BQU8sQ0FBQztBQUN6QixNQUFJUSxZQUFXO0FBQ2YsUUFBTSxRQUFRLE9BQXlELEVBQUUsU0FBUyxPQUFPO0FBQ3pGLE1BQUk7QUFDSixRQUFNLFNBQVMsQ0FBQyxTQUE2QixRQUFRLE9BQU8sV0FBVyxNQUFNO0FBQUUsVUFBTSxRQUFRO0FBQUEsRUFBTSxDQUFDO0FBQ3BHLFFBQU0sU0FBUyxNQUFNLFVBQVUsTUFBTTtBQUNuQyxVQUFNLFVBQVU7QUFDaEIsYUFBUyxNQUFBO0FBQ1QsUUFBSSxZQUFZLFdBQVcsTUFBTSxLQUFBLEVBQU8sUUFBUyxRQUFPLEVBQUUsT0FBTyxNQUFNLEtBQUEsRUFBTyxPQUFPLFNBQVMsT0FBTztBQUFBLEVBQ3ZHLENBQUM7QUFDRCxRQUFNLE9BQU8sUUFBUSxNQUFNO0FBQ3pCLFNBQUssU0FBUztBQUNkLFVBQU0sUUFBUTtBQUdkLFFBQUksTUFBTyxXQUFVLE1BQU0sTUFBTSxPQUFPO0FBQ3hDLFFBQUlBLFVBQVU7QUFDZCxVQUFNLFVBQVUsVUFBVSxJQUFJLFFBQUE7QUFDOUIsVUFBTSxXQUFXLE1BQU0sS0FBQSxFQUFPO0FBQzlCLFdBQU8sRUFBRSxPQUFPLFVBQVUsU0FBUyxNQUFNO0FBQ3pDLFFBQUksQ0FBQyxRQUFRLFdBQVk7QUFDekIsWUFBUSxTQUFTLENBQUEsV0FBVSxPQUFPLEVBQUUsT0FBTyxVQUFVLEdBQUcsUUFBUSxTQUFTLE1BQUEsQ0FBTztBQUNoRixRQUFJO0FBQ0YsV0FBSyxRQUFRLE9BQU8sS0FBSyxRQUFRLFdBQVcsTUFBTSxDQUFDO0FBQUEsSUFDckQsU0FBU1IsUUFBTztBQUNkLGNBQVEsU0FBUyxFQUFFLE9BQUFBLFFBQWM7QUFBQSxJQUNuQztBQUFBLEVBQ0YsR0FBRyxLQUFLO0FBQ1IsUUFBTSxVQUFVLE1BQU07QUFDcEIsSUFBQVEsWUFBVztBQUNYLFdBQU8sb0JBQW9CLFNBQVMsT0FBTztBQUMzQyxTQUFBO0FBQ0EsV0FBQTtBQUVBLFdBQU8sUUFBUSxRQUFRO0FBQUEsRUFDekI7QUFDQSxVQUFRLE9BQU8sT0FBTztBQUN0QixRQUFNLFVBQVUsTUFBTTtBQUFFLGFBQVMsUUFBUSxTQUFTLEtBQUEsSUFBUztBQUFBLEVBQUc7QUFDOUQsU0FBTztBQUFBLElBQ0wsSUFBSSxRQUFRO0FBQUUsYUFBTyxNQUFNLE1BQU07QUFBQSxJQUFPO0FBQUEsSUFDeEMsSUFBSSxVQUFVO0FBQUUsYUFBTyxNQUFNLE1BQU07QUFBQSxJQUFTO0FBQUEsSUFDNUMsSUFBSSxRQUFRO0FBQUUsYUFBTyxNQUFNLE1BQU07QUFBQSxJQUFPO0FBQUEsSUFDeEM7QUFBQSxJQUFnQjtBQUFBLElBQWtCLE9BQU87QUFBQSxJQUFTO0FBQUEsRUFBQTtBQUV0RDtBQ3hFQSxTQUFTLGNBQWMsT0FBa0JSLFFBQWdCO0FBQ3ZELFlBQVUsTUFBTSxZQUFZQSxRQUFPLFdBQVcsS0FBSyxDQUFDO0FBQ3REO0FBSUEsU0FBUyxjQUFzQyxPQUFrQixJQUFnQztBQUMvRixRQUFNLFNBQVMsY0FBYyxLQUFLLE1BQU0sS0FBSztBQUM3QyxTQUFPLElBQUksU0FBZTtBQUN4QixRQUFJO0FBQ0YsWUFBTSxTQUFTLEdBQUcsR0FBRyxJQUFJO0FBQ3pCLFVBQUksT0FBUSxXQUFVLE1BQU0sY0FBYyxRQUFRLE9BQU8sTUFBTSxDQUFDO0FBQUEsSUFDbEUsU0FBU0EsUUFBTztBQUNkLG9CQUFjQSxNQUFLO0FBQ25CLGFBQU9BLE1BQUs7QUFBQSxJQUNkO0FBQUEsRUFDRjtBQUNGO0FBSU8sTUFBTSxnQ0FBZ0MsUUFBQTtBQUM3QyxTQUFTLFNBQVMsT0FBa0I7QUFDbEMsUUFBTSxPQUFPLE1BQU07QUFDbkIsTUFBSSxVQUFVLE9BQU8sSUFBSSxHQUFHO0FBQzFCLGVBQVcsT0FBTyxPQUFPLEtBQUssSUFBSSxHQUFHO0FBQ25DLFlBQU0sT0FBTyxPQUFPLEtBQUssR0FBRyxDQUFDO0FBQzdCLGFBQU8sZUFBZSxNQUFNLEtBQUs7QUFBQSxRQUMvQixLQUFLLE1BQU0sS0FBSztBQUFBLFFBQ2hCLEtBQUssQ0FBQSxVQUFTO0FBQUUsZUFBSyxRQUFRO0FBQUEsUUFBTztBQUFBLE1BQUEsQ0FDckM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUNBLFNBQU8sTUFBTTtBQUNmO0FBU08sTUFBTSxVQUFtRTtBQUFBLEVBUTlFLFlBQVksT0FBOEI7QUFDeEMsU0FBSyxtQkFBbUIsT0FBTyxvQkFBb0IsSUFBSSxnQkFBQTtBQUN2RCxTQUFLLE9BQU8sT0FBTyxRQUFRLENBQUE7QUFDM0IsUUFBSSxPQUFPLEtBQUs7QUFDZCxXQUFLLE1BQU0sTUFBTTtBQUNqQixZQUFNLFFBQVMsS0FBSyxZQUFvQjtBQUN4QyxVQUFJLFVBQVUsVUFBYSxLQUFLLGVBQWUsUUFBUyxTQUFRLFVBQVUsYUFBYSxLQUFLLEtBQUssS0FBSyxnQkFBZ0IsS0FBSztBQUFBLElBQzdIO0FBQ0EsUUFBSSxPQUFPLFlBQVk7QUFDckIsV0FBSyxhQUFhLE1BQU07QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEVBTUEsT0FBTyxJQUFzQjtBQUMzQlMsV0FBVSxjQUFjLE1BQU0sRUFBRSxHQUFHLFNBQVMsSUFBSSxDQUFDO0FBQUEsRUFDbkQ7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEVBTUEsTUFBUyxLQUFnQixJQUFzQjtBQUM3QyxRQUFJLFNBQVMsY0FBYyxNQUFNLEVBQUUsR0FBRyxLQUFLLGdCQUFnQjtBQUFBLEVBQzdEO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxFQU1BLFNBQVksSUFBd0I7QUFDbEMsV0FBT0MsU0FBWSxpQkFBaUIsTUFBTSxFQUFFLEdBQUcsU0FBUyxJQUFJLENBQUM7QUFBQSxFQUMvRDtBQUFBLEVBRUEsU0FBWSxNQUFrRDtBQUM1RCxXQUFPLGVBQWUsTUFBTSxTQUFTLElBQUksR0FBRyxJQUFJO0FBQUEsRUFDbEQ7QUFBQSxFQUVBLFVBQVU7QUFBQSxFQUFFO0FBQUEsRUFDWixXQUFXO0FBQUEsRUFBRTtBQUFBLEVBQ2IsWUFBWTtBQUFBLEVBQUU7QUFBQSxFQUNkLFlBQVk7QUFBQSxFQUFFO0FBQUEsRUFHZCxTQUFTO0FBQ1AsU0FBSyxVQUFBO0FBQUEsRUFDUDtBQUNGO0FDckdPLE1BQU0sNkJBQWEsUUFBQTtBQVUxQixNQUFNLE9BQXVCLHVCQUFPLElBQUksaUJBQWlCO0FBQ3pELE1BQU0sa0NBQWtDLFVBQVU7QUFPM0MsU0FBUyxZQUFZLE1BQTJCO0FBQ3JELE1BQUksU0FBUyxJQUFJLE1BQU0sT0FBUSxRQUFPO0FBQ3RDLE1BQUksQ0FBQyxLQUFLLElBQUksR0FBRztBQUdmLFFBQUksS0FBSyxtQkFBbUIsUUFBUSxNQUFNLFFBQVEsS0FBSyxjQUFjLEtBQUssS0FBSyxpQkFBaUIsUUFBUSxLQUFNLFFBQU87QUFDckgsU0FBSyxJQUFJLElBQUksQ0FBQTtBQUNiLFFBQUksQ0FBQyxLQUFLLGVBQWdCLE1BQUssaUJBQWlCLENBQUMsTUFBTSxZQUFZLElBQUksQ0FBQztBQUFBLEVBQzFFO0FBQ0EsU0FBTyxLQUFLLElBQUk7QUFDbEI7QUFHQSxTQUFTLE9BQTZCLEtBQVE7QUFDNUMsTUFBSTtBQUNKLFNBQU8sQ0FBQyxVQUF5QixjQUFRLFdBQVcsS0FBSyxXQUFXLEdBQUcsRUFBRSxNQUFLLEtBQUssSUFBSTtBQUN6RjtBQUVPLE1BQU0scUNBQXFDLGFBQWE7QUFDeEQsTUFBTSxvQ0FBb0MsWUFBWTtBQUN0RCxNQUFNLG9DQUFvQyxZQUFZO0FBQ3RELE1BQU0sb0NBQW9DLFlBQVk7QUFFdEQsU0FBUyxZQUFZLE1BQWlCLE1BQWU7QUFFMUQsUUFBTUMsWUFBVyxZQUFZLElBQUk7QUFDakMsUUFBTUMsV0FBVUQsVUFBUztBQUN6QixNQUFJQyxhQUFZLEtBQU0sUUFBTyxLQUFBO0FBQzdCLE1BQUlBLFNBQVMsQ0FBQUEsU0FBUSxLQUFLLElBQUk7QUFBQSxNQUN6QixDQUFBRCxVQUFTLGlCQUFpQixDQUFDLElBQUk7QUFDdEM7QUFFTyxTQUFTLFlBQVksTUFBaUJBLFlBQVcsWUFBWSxJQUFJLEdBQUc7QUFDekUsTUFBSUEsVUFBUyxtQkFBbUJBLFVBQVMsZ0JBQWdCO0FBQ3ZELFlBQVFBLFVBQVMsaUJBQWlCLFVBQVUsTUFBTSxnQkFBZ0IsTUFBTUEsU0FBUSxDQUFDO0FBQUEsRUFDbkYsTUFBTyxpQkFBZ0IsTUFBTUEsU0FBUTtBQUN2QztBQUVBLFNBQVMsZ0JBQWdCLE1BQWlCQSxXQUFvQjtBQUM1RCxFQUFBQSxVQUFTLGlCQUFBO0FBQ1QsRUFBQUEsVUFBUyxnQkFBZ0IsUUFBUSxDQUFBLFNBQVEsS0FBSyxPQUFPO0FBQ3JELE1BQUksQ0FBQyxPQUFPLElBQUksSUFBSSxFQUFHLGlCQUFnQixXQUFXLElBQUksQ0FBQztBQUN6RDtBQUVPLFNBQVMsZ0JBQWdCLE9BQXlCLEtBQVk7QUFDbkUsU0FBTyxTQUFTLFVBQVUsS0FBSztBQUc3QixVQUFNQSxZQUFXLFlBQVksS0FBSztBQUNsQyxVQUFNLE9BQU8sWUFBWUEsVUFBUyxjQUFjLEtBQUs7QUFDckQsZ0JBQVksT0FBT0EsU0FBUTtBQUMzQixZQUFRO0FBQUEsRUFDVjtBQUNGO0FBRU8sU0FBUyxnQkFBZ0IsTUFBaUJBLFlBQVcsWUFBWSxJQUFJLEdBQUc7QUFDN0UsUUFBTSxXQUFXQSxVQUFTO0FBQzFCLE1BQUksQ0FBQyxTQUFVO0FBQ2YsU0FBT0EsVUFBUztBQUNoQixXQUFTLFVBQVU7QUFDbkIsTUFBSTtBQUNGLFlBQVEsVUFBVSxXQUFXO0FBQUEsRUFDL0IsVUFBQTtBQUNFLGVBQVcsU0FBUyxnQkFBZ0I7QUFBQSxFQUN0QztBQUNGO0FBR08sU0FBUyxPQUFPLE1BQVksVUFBaUI7QUFDbEQsUUFBTSxTQUFTLFdBQVcsSUFBSTtBQUM5QixNQUFJLFdBQVcsYUFBYSxVQUFhLFdBQVcsZ0JBQWdCLFVBQVUsWUFBWSxLQUFLLFFBQVEsSUFBSTtBQUM3RztBQUVPLFNBQVMsV0FBVyxNQUFZO0FBQ3JDLGNBQVksSUFBSTtBQUNoQixTQUFPLElBQUk7QUFDYjtBQUlPLE1BQU0sV0FBbUIsQ0FBQTtBQUloQyxTQUFTLFVBQVUsT0FBb0IsT0FBNkI7QUFDbEUsV0FBUyxJQUFJLE1BQU0sUUFBUSxXQUFVLEtBQUssTUFBTSxFQUFFLENBQUMsQ0FBQztBQUN0RDtBQUVPLFNBQVMsYUFBYSxPQUE2QjtBQUN4RCxRQUFNLFFBQVEsU0FBUztBQUN2QixRQUFNLFFBQXFCLENBQUE7QUFDM0IsWUFBVSxPQUFPLEtBQUs7QUFDdEIsTUFBSTtBQUNGLFdBQU8sTUFBTSxRQUFRO0FBQ25CLFlBQU0sT0FBTyxNQUFNLElBQUE7QUFDbkIsZUFBUyxLQUFLLElBQUk7QUFDbEIsWUFBTUEsWUFBVyxZQUFZLElBQUk7QUFDakMsWUFBTUMsV0FBVUQsVUFBUztBQUd6QixVQUFJQyxhQUFZLFFBQVEsS0FBSyxtQkFBbUIsT0FBVztBQUMzRCxNQUFBRCxVQUFTLGlCQUFpQjtBQUUxQixVQUFJQSxjQUFhLEtBQU0sU0FBUSxJQUFJLE1BQU0sa0JBQWtCLElBQUk7QUFDL0QsVUFBSSxXQUFXLElBQUksYUFBYSxPQUFPLFdBQVcsSUFBSSxDQUFDO0FBQ3ZELHNCQUFnQixNQUFNQSxTQUFRO0FBQzlCLFVBQUlDLFNBQVMsWUFBVyxRQUFRQSxTQUFTLE1BQUE7QUFDekMsVUFBSUQsVUFBUyxlQUFnQixRQUFPQSxVQUFTO0FBQzdDLFVBQUlBLFVBQVMsV0FBWSxRQUFPQSxVQUFTO0FBQUEsSUFDM0M7QUFBQSxFQUNGLFVBQUE7QUFDRSxhQUFTLFNBQVM7QUFBQSxFQUNwQjtBQUNGO0FBRU8sU0FBUyxnQkFBZ0IsV0FBb0I7QUFDbEQsZUFBYSxXQUFXLFNBQVMsQ0FBQztBQUNwQztBQUVPLFNBQVMsWUFBWSxNQUFpQjtBQUMzQyxlQUFhLENBQUMsSUFBSSxDQUFDO0FBQ3JCO0FBR08sU0FBUyxjQUFjLE1BQVk7QUFDeEMsU0FBUSxhQUFhLE9BQU8sUUFBUSxZQUFZO0FBR2xEO0FBRU8sU0FBUyxnQkFBZ0IsY0FBdUIsT0FBZTtBQUNwRSxnQkFBYyxTQUFTLEVBQUUsZ0JBQWdCLE1BQU0sV0FBVyxLQUFLO0FBQ2pFO0FDekpBLE1BQU0sNEJBQVksSUFBQTtBQUNsQixNQUFNLG9CQUE0QixDQUFBO0FBQzNCLElBQUk7QUFDWCxJQUFJO0FBQ0osSUFBSTtBQUNKLElBQUksY0FBYztBQUNYLElBQUksWUFBMkI7QUFFdEMsU0FBUyxRQUFRO0FBR2YsUUFBTSw2QkFBYSxJQUFBO0FBQ25CLGFBQVcsQ0FBQyxVQUFVLEtBQUssS0FBSyxPQUFPO0FBQ3JDLFVBQU0sT0FBTyxRQUFRO0FBQ3JCLFVBQU0sU0FBUyxPQUFPLElBQUksUUFBUSxLQUFLLEtBQUs7QUFDNUMsV0FBTyxJQUFJLFVBQVUsS0FBSztBQUMxQixRQUFJLFFBQVEsS0FBSztBQUNmLFVBQUksVUFBVSxJQUFLLGFBQVksSUFBSSxNQUFNLDJDQUEyQyxHQUFHLFVBQVUsUUFBUTtBQUN6RztBQUFBLElBQ0Y7QUFDQSxRQUFJO0FBQ0YsVUFBSSxTQUFTLGtCQUFrQixPQUFPLFFBQVM7QUFDL0MsaUJBQVc7QUFDWCxxQkFBZTtBQUNmLGNBQVEsVUFBVSxXQUFXO0FBQzdCLGlCQUFXLENBQUMsU0FBUyxJQUFJLEtBQUssT0FBTztBQUNuQyxZQUFJLFNBQVMsa0JBQWtCLE9BQU8sUUFBUztBQUcvQyxjQUFNLElBQUksU0FBUyxJQUFJO0FBQ3ZCLGdCQUFRLFVBQVUsSUFBSTtBQUFBLE1BQ3hCO0FBR0EsaUJBQVc7QUFDWCxVQUFJLFNBQVM7QUFDWCxtQkFBVyxRQUFRLFFBQVEsVUFBVTtBQUNuQyxjQUFJLFNBQVMsa0JBQWtCLE9BQU8sUUFBUztBQUMvQyxrQkFBUSxVQUFVLElBQUk7QUFBQSxRQUN4QjtBQUFBLE1BQ0Y7QUFDQSxVQUFJLENBQUMsU0FBUyxrQkFBa0IsT0FBTyxRQUFTLFNBQVEsVUFBVSxVQUFVO0FBQUEsSUFDOUUsU0FBU1gsUUFBTztBQUVkLGtCQUFZQSxRQUFPLFVBQVUsUUFBUTtBQUFBLElBQ3ZDLFVBQUE7QUFDRSxnQkFBVTtBQUNWLGlCQUFXO0FBQ1gscUJBQWU7QUFBQSxJQUNqQjtBQUFBLEVBQ0Y7QUFDQSxnQkFBYztBQUVkLGFBQVcsTUFBTSxrQkFBa0IsT0FBTyxDQUFDLEVBQUcsU0FBUSxRQUFXLEVBQUU7QUFDckU7QUFFQSxTQUFTLFdBQVc7QUFDbEIsTUFBSSxZQUFhO0FBQ2pCLGdCQUFjO0FBQ2QsaUJBQWUsS0FBSztBQUN0QjtBQUVPLFNBQVMsWUFBWSxVQUFxQixNQUFZLFNBQWtCO0FBRTdFLE1BQUksYUFBYSxDQUFDLFVBQVU7QUFDMUIsU0FBQTtBQUdBO0FBQUEsRUFDRjtBQUdBLE1BQUksV0FBVyxhQUFhLFlBQVksYUFBYSxJQUFJLE9BQU8sTUFBTSxNQUFNO0FBQzFFLGlCQUFhLElBQUksU0FBUyxJQUFJO0FBQzlCO0FBQUEsRUFDRjtBQUNBLE1BQUlDLFdBQVUsTUFBTSxJQUFJLFFBQVE7QUFDaEMsTUFBSSxDQUFDQSxTQUFTLE9BQU0sSUFBSSxVQUFVQSxXQUFVLG9CQUFJLEtBQUs7QUFDckQsRUFBQUEsU0FBUSxJQUFJLFdBQVcsQ0FBQSxHQUFJLElBQUk7QUFFL0IsV0FBQTtBQUNGO0FBSU8sU0FBUyxZQUFZLFVBQXFCLEtBQWEsTUFBWTtBQUN4RSxNQUFJLFVBQVcsTUFBQTtBQUFBLFdBQ04sYUFBYSxTQUFVLEVBQUMsMENBQWdCLFFBQU8sSUFBSSxLQUFLLElBQUk7QUFBQSxNQUNoRSxhQUFZLFVBQVUsTUFBTSxZQUFZLFVBQVUsS0FBSyxJQUFJLEdBQUcsR0FBRztBQUN4RTtBQUVPLFNBQVMsVUFBVSxVQUFxQixTQUFpQjtBQUU5RCxTQUFPLENBQUMsRUFBRSxjQUFjLElBQUksT0FBTyxLQUFLLE1BQU0sSUFBSSxRQUFRLEdBQUcsSUFBSSxPQUFPO0FBQzFFO0FBSU8sU0FBUyxRQUFRLElBQWdCLFFBQXVCLElBQUk7QUFDakUsUUFBTSxPQUFPO0FBQ2IsY0FBWTtBQUNaLE1BQUk7QUFBRSxPQUFBO0FBQUEsRUFBTSxVQUFBO0FBQVksZ0JBQVk7QUFBQSxFQUFNO0FBQzVDO0FBT08sU0FBUyxTQUFTLElBQWlDO0FBQ3hELE1BQUksQ0FBQyxHQUFJLFFBQU8sSUFBSSxRQUFjLENBQUEsWUFBVyxTQUFTLE9BQU8sQ0FBQztBQUM5RCxvQkFBa0IsS0FBSyxFQUFFO0FBQ3pCLFdBQUE7QUFDRjtBQ2xIQSxNQUFNLDhCQUFjLFFBQUE7QUFFYixTQUFTLFlBQVlZLFVBQWU7QUFDekMsVUFBUSxJQUFJQSxRQUFPLElBQUE7QUFDckI7QUFFTyxTQUFTLGFBQWFBLFVBQWtCLE9BQWtCO0FBQy9ELE1BQUlBLG9CQUFtQixpQkFBa0IsYUFBWUEsUUFBTztBQUFBLE1BQ3ZELGdCQUFlQSxVQUFTLEtBQUs7QUFDcEM7QUFFTyxTQUFTLGFBQWFBLFVBQWUsTUFBa0IsV0FBVyxPQUFPO0FBQzlFLE1BQUksWUFBWSxRQUFRLElBQUlBLFFBQU8sRUFBRztBQUN0QyxVQUFRLElBQUlBLFVBQVMsSUFBSTtBQUN6QixjQUFZQSxVQUFTLE1BQU0sUUFBUSxPQUFPQSxRQUFPLENBQUM7QUFDcEQ7QUFJTyxNQUFNLGdDQUFnQixRQUFBO0FBSXRCLFNBQVMsZUFBZSxRQUFjLFVBQXNCO0FBQ2pFLE1BQUksQ0FBQyxVQUFVLElBQUksTUFBTSxLQUFNLFlBQVksVUFBWTtBQUN2RCxRQUFNLFNBQVMsUUFBUSxVQUFVLFFBQVEsS0FBSyxRQUFRLFFBQVE7QUFDOUQsTUFBSSxDQUFDLFNBQVUsYUFBWSxNQUFNO0FBQUEsV0FDeEIsUUFBUSxJQUFJLE1BQU0sRUFBRyxhQUFZLFVBQVUsUUFBUSxNQUFNLFlBQVksTUFBTSxDQUFDO0FBQ3ZGO0FBRU8sU0FBUyxhQUFhQSxVQUFxRSxPQUFnQjtBQUNoSCxNQUFJQSxvQkFBbUIscUJBQXFCQSxTQUFRLFlBQVksTUFBTSxRQUFRLEtBQUssR0FBRztBQUNwRixVQUFNLFdBQVcsSUFBSSxJQUFJLEtBQUs7QUFDOUIsZUFBVyxVQUFVLE1BQU0sS0FBS0EsU0FBUSxPQUFPLEVBQUcsUUFBTyxXQUFXLFNBQVMsSUFBSSxPQUFPLEtBQUs7QUFBQSxFQUMvRixPQUFPO0FBQ0wsVUFBTSxPQUFPLE9BQU8sU0FBUyxFQUFFO0FBQy9CLFFBQUlBLFNBQVEsU0FBUyxVQUFVLEtBQU07QUFDckMsUUFBSUEsb0JBQW1CLHFCQUFxQkEsU0FBUSxVQUFVLGVBQWMsUUFBUTtBQUFBLEVBQ3RGO0FBQ0Y7QUFFTyxTQUFTLFlBQVlBLFVBQWUsTUFBcUIzQixVQUF5QztBQUN2RyxRQUFNLFFBQVEyQixvQkFBbUI7QUFDakMsUUFBTSxTQUFTQSxvQkFBbUI7QUFDbEMsTUFBSyxDQUFDLFNBQVMsQ0FBQyxVQUFVLEVBQUVBLG9CQUFtQix3QkFBeUJBLFNBQVEsU0FBUyxRQUFRO0FBQy9GLFVBQU0sSUFBSSxNQUFNLHFEQUFxRDtBQUFBLEVBQ3ZFO0FBQ0EsTUFBSTtBQUNKLE1BQUksWUFBWTtBQUNoQixNQUFJO0FBQ0osUUFBTSxPQUFPLENBQUMsVUFBbUI7QUFDL0IsUUFBSSxTQUFTQSxTQUFRLFNBQVMsV0FBWSxDQUFBQSxTQUFRLFVBQVUsQ0FBQyxDQUFDO0FBQUEsYUFDckQsU0FBU0EsU0FBUSxTQUFTLGtCQUFpQixVQUFVQSxTQUFRLFVBQVUsT0FBTyxLQUFLO0FBQUEsYUFDbkYsQ0FBQyxVQUFXLGNBQWFBLFVBQVMsVUFBVUEsU0FBUSxZQUFZLENBQUMsTUFBTSxRQUFRLEtBQUssSUFBSSxDQUFBLElBQUssS0FBSztBQUFBLEVBQzdHO0FBQ0EsY0FBWUEsVUFBUzNCLFNBQVEsTUFBTTtBQUVqQyxhQUFTO0FBQ1QsVUFBTSxPQUFPLEtBQUE7QUFDYixRQUFJLEVBQUUsZ0JBQWdCLFdBQVcsQ0FBQyxLQUFLLFVBQVU7QUFDL0MsWUFBTSxJQUFJLE1BQU0seUVBQTJFO0FBQUEsSUFDN0Y7QUFDQSxhQUFTO0FBQ1QsU0FBSyxPQUFPLEtBQUs7QUFBQSxFQUNuQixDQUFDLENBQUM7QUFDRixNQUFJLFVBQVcsU0FBUzJCLFNBQVEsU0FBUyxTQUFVO0FBQ2pELGlCQUFhQSxVQUFTLE1BQU07QUFBRSxVQUFJLE9BQVEsTUFBSyxPQUFPLEtBQUEsQ0FBTTtBQUFBLElBQUcsQ0FBQztBQUFBLEVBQ2xFO0FBQ0EsUUFBTSxTQUFTLENBQUMsVUFBaUI7QUFDL0IsUUFBSSxNQUFNLFNBQVMsb0JBQW9CO0FBQ3JDLGtCQUFZO0FBQ1osZ0JBQVU7QUFBQSxJQUNaO0FBQ0EsUUFBSSxNQUFNLFNBQVMsa0JBQWtCO0FBQ25DLGtCQUFZO0FBQ1osWUFBTSxVQUFVLFlBQVk7QUFDNUIsZ0JBQVU7QUFDVixVQUFJLFdBQVcsT0FBUSxRQUFPLEtBQUssT0FBTyxNQUFNO0FBQUEsSUFDbEQ7QUFDQSxRQUFJLENBQUMsVUFBVSxhQUFjLE1BQXFCLFlBQWE7QUFDL0QsUUFBSSxTQUFTQSxTQUFRLFNBQVMsV0FBVyxDQUFDQSxTQUFRLFFBQVM7QUFDM0QsUUFBSSxTQUFTQSxTQUFRLFNBQVMsV0FBWSxRQUFPLFFBQVFBLFNBQVE7QUFBQSxhQUN4RCxTQUFTLENBQUMsVUFBVSxPQUFPLEVBQUUsU0FBU0EsU0FBUSxJQUFJLEVBQUcsUUFBTyxRQUFRQSxTQUFRLFVBQVUsS0FBSyxPQUFPLE9BQU9BLFNBQVEsS0FBSztBQUFBLGFBQ3RILFVBQVVBLFNBQVEsU0FBVSxRQUFPLFFBQVEsTUFBTSxLQUFLQSxTQUFRLGlCQUFpQixDQUFBLFdBQVUsT0FBTyxLQUFLO0FBQUEsUUFDekcsUUFBTyxRQUFRQSxTQUFRO0FBQUEsRUFDOUI7QUFDQSxRQUFNLFNBQVMsVUFBVyxTQUFTLENBQUMsWUFBWSxPQUFPLEVBQUUsU0FBU0EsU0FBUSxJQUFJLElBQzFFLENBQUMsUUFBUSxJQUFJLENBQUMsU0FBUyxvQkFBb0IsZ0JBQWdCO0FBQy9ELGFBQVcsUUFBUSxRQUFRO0FBQ3pCLElBQUFBLFNBQVEsaUJBQWlCLE1BQU0sTUFBTTtBQUNyQyxnQkFBWUEsVUFBUyxNQUFNQSxTQUFRLG9CQUFvQixNQUFNLE1BQU0sQ0FBQztBQUFBLEVBQ3RFO0FBQ0Y7QUMzRk8sU0FBUyxNQUFNLFdBQXNCO0FBQzFDLE1BQUksU0FBUyxTQUFTLFNBQVMsRUFBRztBQUNsQyxNQUFJLFVBQVUsbUJBQW1CLEtBQU0sUUFBTyxVQUFVO0FBQ3hELFFBQU1GLFlBQVcsWUFBWSxTQUFTO0FBQ3RDLE1BQUlBLFVBQVMsbUJBQW1CLEtBQU0sUUFBT0EsVUFBUztBQUN0RCxRQUFNLFFBQVEsQ0FBQTtBQUNkLFNBQU8sSUFBSSxXQUFXLEtBQUs7QUFDM0IsU0FBTztBQUNUO0FBSU8sU0FBUyxNQUFNLFVBQWtDLFdBQW9CVCxTQUFzQixVQUFVLE9BQU87QUFDakgsUUFBTSxRQUFRLE9BQU8sSUFBSSxTQUFTO0FBQ2xDLFFBQU0sUUFBUSxNQUFNLE9BQU8sSUFBSSxTQUFTLE1BQU0sU0FBUyxDQUFDQSxTQUFRO0FBQ2hFLE1BQUkseUJBQXlCLFNBQVM7QUFDdEMsTUFBSSxTQUFTO0FBQ1gsUUFBSSxTQUFVLFVBQVMsUUFBUSxTQUFTO0FBQUEseUJBQ25CLFNBQVM7QUFBQSxFQUNoQztBQUNBLE1BQUksU0FBUztBQUNYLG9CQUFnQixTQUFTO0FBQ3pCLG1CQUFlLFNBQVM7QUFBQSxFQUMxQjtBQUNBLFNBQU8sTUFBQTtBQUNUO0FDekJBLFNBQVMsYUFBYVksUUFBZ0IsVUFBVSxpQkFBaUI7QUFDL0QsUUFBTWQsU0FBUSxJQUFJLFlBQVllLGVBQTBCLEVBQUUsU0FBa0I7QUFDNUUsRUFBQWYsT0FBTSxRQUFRYztBQUNkLFNBQU9kO0FBQ1Q7QUFFQSxTQUFTLFdBQVdjLFFBQWdCLEtBQWM7QUFDaEQsTUFBSTtBQUNGLFFBQUlBLGtCQUFpQixhQUFhO0FBR2hDLFVBQUlBLE9BQU0sYUFBYyxPQUFPQSxPQUFNLFFBQVUsUUFBT0E7QUFDdEQsWUFBTSxPQUFPLElBQUksWUFBWUEsT0FBTSxJQUFJO0FBQ3ZDLFdBQUssT0FBT0EsT0FBTTtBQUNsQixXQUFLLE1BQU1BLE9BQU07QUFDakIsV0FBSyxPQUFPQSxPQUFNO0FBQ2xCLFdBQUssVUFBVUEsT0FBTTtBQUNyQixXQUFLLFVBQVVBLE9BQU07QUFDckIsV0FBSyxRQUFRQTtBQUNiLGFBQU87QUFBQSxJQUNUO0FBQ0EsV0FBTyxhQUFhQSxRQUFPLE9BQVFBLFFBQWlCLFdBQVdBLE1BQUssQ0FBQztBQUFBLEVBQ3ZFLFFBQVE7QUFDTixXQUFPLGFBQWFBLE1BQUs7QUFBQSxFQUMzQjtBQUNGO0FBSU8sU0FBUyxhQUFhQSxRQUFnQixVQUFlLE1BQWEsTUFBYztBQUNyRixTQUFPLFVBQVUsTUFBTTtBQUNyQixVQUFNLE1BQU0sV0FBV0EsTUFBSztBQUM1QixRQUFJO0FBQ0YsVUFBSSxJQUFJLFVBQVcsUUFBTztBQUUxQixZQUFNLFNBQVMsVUFBVSxhQUFhO0FBQ3RDLFVBQUksWUFBWSxVQUFVLGFBQWE7QUFDdkMsVUFBSSxPQUFPLFFBQVE7QUFDbkIsVUFBSSxRQUFRLFFBQVEsVUFBVSxLQUFLLEtBQUs7QUFDeEMsVUFBSSxZQUFZLEtBQUssU0FBUyxjQUFlLEtBQW1CLE9BQU87QUFDdkUsVUFBSSxXQUFXO0FBQUEsT0FBVSxJQUFJLFFBQVEsSUFBSSxhQUFhLFVBQVUsSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLFNBQVM7QUFFOUYsWUFBTSxPQUFPLFNBQVMsaUJBQWlCLElBQUksU0FBUzNELGtCQUNsRCxXQUFXLElBQUksTUFBTSxNQUFNLEdBQUc7QUFDaEMsVUFBSSxPQUFPLFNBQVMsWUFBWSxRQUFRLFVBQVU7QUFFaEQsY0FBTSxVQUFVLE9BQU8sS0FBSyxRQUFRLEVBQUUsS0FBSyxDQUFBLFFBQU87QUFDaEQsY0FBSSxRQUFRLEtBQU0sUUFBTztBQUN6QixjQUFJLElBQUk7QUFDUixpQkFBTyxJQUFJLENBQUMsTUFBTSxLQUFLLENBQUMsRUFBRztBQUMzQixpQkFBTyxJQUFJLE1BQU0sSUFBSSxPQUFPLElBQUksVUFBVSxLQUFLLE1BQU0sQ0FBQyxNQUFNLEtBQUssTUFBTSxJQUFJLE9BQU8sS0FBSyxVQUFVLElBQUksTUFBTSxDQUFDLEtBQzFHLE9BQU8sV0FBVyxVQUFVLEdBQUcsR0FBRyxVQUFVO0FBQUEsUUFDaEQsQ0FBQztBQUNELFlBQUksT0FBTyxVQUFVLGlCQUFpQixPQUFPLE9BQU87QUFDcEQsWUFBSSxXQUFXLFNBQVMsSUFBSTtBQUFBLE1BQzlCO0FBQ0EsYUFBTztBQUFBLElBQ1QsUUFBUTtBQUNOLGFBQU8sYUFBYTJELE1BQUs7QUFBQSxJQUMzQjtBQUFBLEVBQ0YsQ0FBQztBQUNIO0FBRU8sU0FBUyxhQUFhQSxRQUFnQixLQUFhO0FBQ3hELE1BQUk7QUFBRSxXQUFPLFdBQVdBLFFBQU8sR0FBRyxFQUFFLFFBQVEsR0FBRztBQUFBLEVBQUcsUUFDNUM7QUFBRSxXQUFPLGFBQWFBLE1BQUssRUFBRSxRQUFRLEdBQUc7QUFBQSxFQUFHO0FBQ25EO0FDekRPLFNBQVMsZUFBZXpCLFdBQW1CLFNBQWtDLFVBQW1CLENBQUEsR0FBbUI7QUFDeEgsUUFBTSxTQUF3QixDQUFBO0FBQzlCLFFBQU0sV0FBVyxDQUFDLFNBQTJCO0FBQzNDLFVBQU0sUUFBUSxRQUFRLEtBQUssS0FBSztBQUNoQyxRQUFJLE9BQU8sVUFBVSxZQUFZO0FBQy9CLFlBQU0sSUFBSSxZQUFZMEIsZUFBMEIsRUFBRSxTQUFTLDJCQUEyQixLQUFLLElBQUksS0FBSyxLQUFLLEtBQUssS0FBSztBQUFBLElBQ3JIO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFDQSxhQUFXLFNBQVMxQixXQUFVO0FBQzVCLFFBQUksTUFBTSxTQUFTLFVBQVc7QUFDOUIsVUFBTSxPQUFPO0FBQ2IsVUFBTSxPQUFPLENBQUMsU0FBa0IsS0FBSyxXQUEyQixLQUFLLENBQUEsTUFBSyxFQUFFLFNBQVMsSUFBSTtBQUN6RixRQUFJLEtBQUssU0FBUyxTQUFTO0FBQ3pCLFlBQU0yQixTQUFRLEtBQUssUUFBUTtBQUMzQixVQUFJLENBQUNBLE9BQU8sT0FBTSxJQUFJLFlBQVlDLHVCQUFrQyxFQUFFLFNBQVMsc0NBQXNDO0FBQ3JILGFBQU8sS0FBSyxHQUFHLGVBQWUsS0FBSyxVQUFVLFNBQVMsQ0FBQyxHQUFHLFNBQVMsU0FBU0QsTUFBSyxDQUFDLENBQUMsQ0FBQztBQUFBLElBQ3RGLFdBQVcsS0FBSyxTQUFTLFNBQVM7QUFDaEMsWUFBTSxPQUFPLEtBQUssT0FBTyxHQUFHLFlBQVksS0FBSyxZQUFZLEdBQUcsUUFBUSxLQUFLLFFBQVE7QUFDakYsVUFBSSxDQUFDLFFBQVEsQ0FBQyxVQUFXLE9BQU0sSUFBSSxZQUFZQyx1QkFBa0MsRUFBRSxTQUFTLHFEQUFxRDtBQUNqSixhQUFPLEtBQUs7QUFBQSxRQUNWLE1BQU0sS0FBSztBQUFBLFFBQU8sV0FBVyxRQUFRLFVBQVUsS0FBSztBQUFBLFFBQ3BELGNBQWMsUUFBUSxVQUFVLFFBQVEsTUFBTSxHQUFHLEVBQUU7QUFBQSxRQUNuRCxPQUFPLFFBQVEsU0FBUyxLQUFLLElBQUksUUFBUSxRQUFRLFNBQVMsQ0FBQztBQUFBLE1BQUEsQ0FDNUQ7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUNBLFNBQU87QUFDVDtBQUVPLFNBQVMsU0FBUyxNQUFvQjtBQUMzQyxVQUFRLFVBQVUsTUFBTSxJQUFJLElBQUk7QUFDaEMsU0FBTyxjQUFjLElBQUksY0FBYyxVQUFVLENBQUM7QUFDcEQ7QUFFQSxTQUFTLFNBQVMsTUFBYztBQUM5QixTQUFPLEtBQUssTUFBTSxHQUFHLEVBQUUsT0FBTyxPQUFPO0FBQ3ZDO0FBRU8sU0FBUyxVQUFVLFNBQWlCLFVBQWlEO0FBQzFGLE1BQUksWUFBWSxJQUFLLFFBQU8sQ0FBQTtBQUM1QixRQUFNLGVBQWUsU0FBUyxPQUFPO0FBQ3JDLFFBQU0sWUFBWSxTQUFTLFFBQVE7QUFDbkMsTUFBSSxhQUFhLFdBQVcsVUFBVSxPQUFRLFFBQU87QUFDckQsUUFBTSxTQUFpQyxDQUFBO0FBQ3ZDLFdBQVMsSUFBSSxHQUFHLElBQUksYUFBYSxRQUFRLEtBQUs7QUFDNUMsVUFBTSxPQUFPLGFBQWEsQ0FBQztBQUMzQixRQUFJLEtBQUssQ0FBQyxNQUFNLElBQUssUUFBTyxLQUFLLE1BQU0sQ0FBQyxDQUFDLElBQUksVUFBVSxDQUFDO0FBQUEsYUFDL0MsU0FBUyxVQUFVLENBQUMsRUFBRyxRQUFPO0FBQUEsRUFDekM7QUFDQSxTQUFPO0FBQ1Q7QUFJQSxNQUFNLE1BQU07QUFBQSxFQUlWLFlBQW9CLFFBQXdCLFFBQXVCO0FBQS9DLFNBQUEsU0FBQTtBQUF3QixTQUFBLFNBQUE7QUFBQSxFQUF3QjtBQUFBLEVBRXBFLFNBQVM7QUFDUCxTQUFLLFNBQVMsS0FBSyxTQUFTLEtBQUssUUFBUSxLQUFLLFVBQVU7QUFBQSxFQUMxRDtBQUFBLEVBRUEsTUFBTSxTQUFTO0FBQ2IsVUFBTSxVQUFVLE1BQU0sQ0FBQyxDQUFDLEtBQUssVUFBVSxDQUFDLEtBQUssT0FBTyxpQkFBaUIsT0FBTztBQUM1RSxRQUFJO0FBQ0YsWUFBTSxXQUFXLE9BQU8sU0FBUztBQUNqQyxVQUFJO0FBQ0osV0FBSyxRQUFRLEtBQUssT0FBTyxLQUFLLENBQUEsVUFBVSxTQUFTLFVBQVUsTUFBTSxNQUFNLFFBQVEsQ0FBRTtBQUNqRixVQUFJLENBQUMsS0FBSyxTQUFTLENBQUMsVUFBVztBQUMvQixXQUFLLFVBQVUsS0FBSyxNQUFNO0FBQzFCLFVBQUksQ0FBQyxVQUFXO0FBQ2hCLGVBQVMsSUFBSSxHQUFHLEtBQUssS0FBSyxTQUFTLFVBQVUsSUFBSSxLQUFLO0FBRXBELFlBQUksQ0FBQyxNQUFNLFFBQVEsTUFBTSxLQUFLLFFBQVEsQ0FBQyxHQUFHLFFBQVcsQ0FBQSxDQUFFLEtBQUssQ0FBQyxVQUFXO0FBQUEsTUFDMUU7QUFDQSxVQUFJLEtBQUssT0FBTyxTQUFTLENBQUMsTUFBTSxLQUFLLE1BQU0sUUFBUztBQUNwRCxVQUFJLFFBQUEsS0FBYSxLQUFLLE9BQU8sS0FBSztBQUNoQyxhQUFLLE9BQU8sWUFBWSxlQUFlLEtBQUssTUFBTSxXQUFXLEtBQUssT0FBTyxLQUFvQixRQUFRLE9BQU87QUFBQSxNQUM5RztBQUFBLElBQ0YsU0FBU2pCLFFBQU87QUFDZCxVQUFJLFVBQVcsYUFBWUEsUUFBTyxVQUFVLEtBQUssTUFBTTtBQUFBLElBQ3pELFVBQUE7QUFBWSxXQUFLLE9BQUE7QUFBQSxJQUFVO0FBQUEsRUFDN0I7QUFDRjtBQUVPLE1BQU0sZUFBZSxVQUFVO0FBQUEsRUFBL0IsY0FBQTtBQUFBLFVBQUEsR0FBQSxTQUFBO0FBRUwsU0FBUSxTQUF3QixDQUFBO0FBQUEsRUFBQztBQUFBLEVBRWpDLFVBQVUsUUFBNkI7QUFDckMsU0FBSyxTQUFTO0FBQUEsRUFDaEI7QUFBQSxFQUVBLFVBQWdCO0FBQ2QsVUFBTSxFQUFFLFFBQUFFLFlBQVcsS0FBSztBQUN4QixRQUFJQSxRQUFPLFFBQVM7QUFDcEIsVUFBTSxTQUFTLE1BQU0sS0FBSyxZQUFZLE9BQUE7QUFDdEMsVUFBTSxLQUFLLE1BQU07QUFDZixhQUFBO0FBRUEsV0FBSyxhQUFhLElBQUksTUFBTSxNQUFNLEtBQUssTUFBTTtBQUM3QyxXQUFLLEtBQUssV0FBVyxPQUFBO0FBQUEsSUFDdkI7QUFDQSxXQUFPLGlCQUFpQixZQUFZLElBQUksRUFBRSxRQUFBQSxTQUFnQjtBQUMxRCxJQUFBQSxRQUFPLGlCQUFpQixTQUFTLFFBQVEsRUFBRSxNQUFNLE1BQU07QUFDdkQsT0FBQTtBQUFBLEVBQ0Y7QUFBQSxFQUVBLFlBQVk7QUFDVixTQUFLLFlBQVksT0FBQTtBQUFBLEVBQ25CO0FBQ0Y7QUM3SEEsU0FBUyxJQUFJVyxVQUFzQixLQUFhLE9BQXNCO0FBQ3BFLE1BQUksU0FBUyxLQUFNLFNBQVEsVUFBVSxnQkFBZ0IsS0FBS0EsVUFBUyxHQUFHO0FBQUEsZUFDekQsVUFBVSxhQUFhLEtBQUtBLFVBQVMsS0FBSyxLQUFLO0FBQzlEO0FBSU8sU0FBUyxnQkFBZ0JBLFVBQXNCLE1BQWMsT0FBa0I7QUFDcEYsUUFBTSxRQUFRLFNBQVMsU0FBUyxvQkFBSSxRQUErQjtBQUNuRSxRQUFNLFFBQVEsU0FBUyxVQUFVLFFBQVEsVUFBVSxhQUFhLEtBQUtBLFVBQVMsSUFBSSxJQUFJO0FBR3RGLE1BQUk7QUFDSixPQUFLLFNBQVMsV0FBVyxVQUFVQSxvQkFBbUIsbUJBQW1CO0FBQ3ZFLGlCQUFhQSxVQUFTLE1BQU07QUFDMUIsVUFBSSxZQUFZLEtBQU0sY0FBYUEsVUFBUyxRQUFRO0FBQUEsSUFDdEQsR0FBRyxDQUFDLENBQUMsS0FBSztBQUFBLEVBQ1o7QUFFQSxXQUFTLE1BQU0sS0FBYSxPQUFnQixNQUFzQjtBQUNoRSxRQUFJLFVBQVUsTUFBTyxTQUFRLElBQUksV0FBVyxPQUFPLElBQUksVUFBVTtBQUNqRSxRQUFJLFFBQVEsU0FBUztBQUNuQixVQUFJLFNBQVMsS0FBTSxTQUFRO0FBQUEsZUFDbEIsT0FBTyxVQUFVLFVBQVU7QUFDbEMsWUFBSUEsVUFBUyxLQUFLLElBQUk7QUFDdEIsY0FBTSxjQUFjLFFBQVEsSUFBSSxZQUFZLFdBQVcsU0FBU0EsUUFBTztBQUN2RSxtQkFBVyxDQUFDLFVBQVUsR0FBRyxLQUFLLE9BQU8sUUFBUSxLQUFLLEdBQUc7QUFDbkQsY0FBSSxPQUFPLFFBQVEsUUFBUSxNQUFPO0FBQ2xDLGdCQUFNLE9BQU8sU0FBUyxXQUFXLElBQUksSUFBSSxXQUFXLFNBQVMsUUFBUSxVQUFVLENBQUEsTUFBSyxNQUFNLEVBQUUsYUFBYTtBQUN6RyxzQkFBWSxZQUFZLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUMzQztBQUNBO0FBQUEsTUFDRixXQUFXLEtBQU0sU0FBUSxPQUFPLE9BQU87QUFBQSxJQUN6QyxXQUFXLFFBQVEsV0FBVyxNQUFNO0FBQ2xDLGNBQVEsUUFBUSxPQUFPLE1BQU0sUUFBUTtBQUFBLElBQ3ZDO0FBRUEsUUFBSSxRQUFRLGFBQWFBLG9CQUFtQixpQkFBa0IsQ0FBQUEsU0FBUSxVQUFVLFNBQVM7QUFDekYsUUFBSSxRQUFRLFNBQVM7QUFDbkIsaUJBQVcsU0FBUztBQUNwQixVQUFJQSxvQkFBbUIsb0JBQW9CQSxvQkFBbUIsb0JBQXFCLGNBQWFBLFVBQVMsUUFBUTtBQUFBLElBQ25IO0FBQ0EsVUFBTS9JLFFBQU8sU0FBUyxPQUFPLE9BQU8sT0FBTyxLQUFLO0FBQ2hELFFBQUksUUFBUSxVQUFVLGFBQWEsS0FBSytJLFVBQVMsR0FBRyxNQUFNL0ksTUFBTSxLQUFJK0ksVUFBUyxLQUFLL0ksS0FBSTtBQUN0RixRQUFJLFFBQVEsV0FBVyxRQUFRLFdBQVksY0FBYStJLFVBQVMsS0FBSztBQUFBLEVBQ3hFO0FBRUEsU0FBTyxDQUFDLFVBQW1CO0FBQ3pCLFFBQUksQ0FBQyxNQUFPLFFBQU8sTUFBTSxNQUFNLE9BQU8sS0FBSztBQUMzQyxVQUFNLFFBQVEsU0FBUyxPQUFPLFVBQVUsV0FBVyxRQUFRLENBQUE7QUFDM0QsZUFBVyxDQUFDLEtBQUssSUFBSSxLQUFLLE9BQU87QUFDL0IsVUFBSSxDQUFDLFdBQVcsT0FBTyxHQUFHLEdBQUc7QUFDM0IsY0FBTSxLQUFLLElBQUk7QUFDZixjQUFNLE9BQU8sR0FBRztBQUNoQixZQUFJLFFBQVEsV0FBVyxRQUFRLE1BQU07QUFDbkMscUJBQVc7QUFDWCxjQUFJQSxvQkFBbUIsb0JBQXFCLENBQUFBLFNBQVEsUUFBUUEsU0FBUTtBQUNwRSxjQUFJQSxvQkFBbUIsbUJBQW1CO0FBQ3hDLFlBQUFBLFNBQVEsZ0JBQWdCO0FBQ3hCLHVCQUFXLFVBQVUsTUFBTSxLQUFLQSxTQUFRLE9BQU8sR0FBRztBQUNoRCxrQkFBSSxPQUFPLG1CQUFvQixDQUFDQSxTQUFRLFlBQVlBLFNBQVEsUUFBUSxLQUNoRUEsU0FBUSxnQkFBZ0IsS0FBSyxDQUFDLE9BQU8sWUFBWSxDQUFDLE9BQU8sUUFBUSxvQkFBb0IsR0FBSTtBQUMzRix1QkFBTyxXQUFXO0FBQUEsY0FDcEI7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUNBLGVBQVcsQ0FBQyxLQUFLLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSyxHQUFHO0FBQy9DLFVBQUksT0FBTyxLQUFLLEdBQUcsRUFBRztBQUN0QixVQUFJLENBQUMsTUFBTSxJQUFJLEdBQUcsRUFBRyxPQUFNLElBQUksS0FBSyxRQUFRLFVBQVUsYUFBYSxLQUFLQSxVQUFTLEdBQUcsQ0FBQztBQUNyRixZQUFNLEtBQUssTUFBTSxNQUFNLElBQUksR0FBRyxDQUFDO0FBQUEsSUFDakM7QUFBQSxFQUNGO0FBQ0Y7QUNyRU8sU0FBUyxlQUFlLEtBQXFCO0FBQ2xELFNBQU8sSUFBSSxlQUFBLEVBQWlCLE1BQU8sSUFBeUIsWUFBWSxFQUFFO0FBQzVFO0FBSUEsTUFBTSw4QkFBYyxRQUFBO0FBS3BCLE1BQU0sK0JBQWUsUUFBQTtBQUNyQixTQUFTLFNBQVMsT0FBYyxPQUFlLFNBQWtCO0FBQy9ELE1BQUksT0FBTyxTQUFTLElBQUksS0FBSztBQUM3QixNQUFJLENBQUMsTUFBTTtBQUNULGFBQVMsSUFBSSxPQUFPLE9BQU8sb0JBQUksU0FBUztBQUN4QyxlQUFXLE1BQU0sU0FBUyxPQUFPLEtBQUssQ0FBQztBQUFBLEVBQ3pDO0FBQ0EsTUFBSSxXQUFXLEtBQUssSUFBSSxLQUFLO0FBQzdCLE1BQUksQ0FBQyxTQUFVLE1BQUssSUFBSSxPQUFPLFdBQVcsb0JBQUksS0FBSztBQUNuRCxTQUFPLFNBQVMsSUFBSSxPQUFPLEVBQUUsT0FBTztBQUN0QztBQUlBLE1BQU0sZ0JBQWdCLElBQXdCO0FBQUE7QUFBQTtBQUFBLEVBRzVDLGFBQWEsS0FBSyxPQUFjO0FBQzlCLFFBQUksS0FBcUJLO0FBRXpCLFVBQU0sTUFBTSxLQUFLLEtBQUs7QUFDdEIsUUFBSTtBQUNGLFlBQU0sVUFBVyxNQUFNLFVBQUE7QUFDdkIsVUFBSSxJQUFLLFNBQVE7QUFDakIsWUFBTSxTQUFTLE1BQU07QUFDckIsVUFBSSxJQUFLLFNBQVEsSUFBSSxNQUFBO0FBQ3JCLFVBQUksQ0FBQyxNQUFPO0FBQ1osWUFBTSxRQUFRLGVBQWUsTUFBTTtBQUNuQyxZQUFNLFlBQVk7QUFDbEIsYUFBTyxNQUFNO0FBQ2IsWUFBTTtBQUFBLElBQ1IsU0FBU2xCLFFBQU87QUFDZCxVQUFJLElBQUssU0FBUSxJQUFJLE1BQUE7QUFDckIsVUFBSSxDQUFDLE1BQU87QUFFWixZQUFNO0FBQ04sTUFBQWtCLFdBQVVsQjtBQUFBLElBQ1o7QUFFQSxVQUFNLFFBQVEsUUFBUSxJQUFJLEtBQUs7QUFDL0IsWUFBUSxPQUFPLEtBQUs7QUFDcEIsZUFBVyxDQUFDLFFBQVEsS0FBSyxLQUFLLE1BQU8sUUFBTyxLQUFLa0IsVUFBUyxDQUFDLE9BQU8sU0FBUyxPQUFPLE9BQU8sS0FBSyxDQUFDO0FBQy9GLFVBQU0sTUFBQTtBQUFBLEVBQ1I7QUFDRjtBQUlPLFNBQVMsVUFDZCxPQUFtQkwsVUFBa0MsT0FBYyxPQUNuRSxRQUNBLFFBQ0E7QUFDQSxRQUFNLFdBQVcsTUFBTTtBQUNyQixRQUFJLFlBQVlBLFFBQU8sRUFBRSxtQkFBbUIsUUFBUSxXQUFXQSxRQUFPLEVBQUcsUUFBTztBQUNoRixnQkFBWUEsUUFBTztBQUNuQixXQUFPO0FBQUEsRUFDVDtBQUNBLE1BQUksTUFBTSxTQUFVLFFBQU8sTUFBTSxVQUFVLE1BQU0sUUFBUTtBQUN6RCxNQUFJLENBQUMsV0FBWTtBQUdqQixRQUFNLFNBQWlCLENBQUMsS0FBS2IsUUFBTyxXQUFXO0FBQzdDLFFBQUksQ0FBQyxXQUFZO0FBQ2pCLFVBQU0sVUFBVSxRQUFRLFNBQVM7QUFDakMsUUFBSSxTQUFTO0FBR1gsVUFBSSxDQUFDLE9BQU8sQ0FBQyxlQUFlLFNBQVM7QUFDckMsVUFBSSxDQUFDLFFBQVEsU0FBVSxVQUFTLE1BQU0sT0FBTyxLQUFLQSxRQUFPLE1BQU0sQ0FBQztBQUNoRTtBQUFBLElBQ0Y7QUFDQSxRQUFJLEtBQUs7QUFDUCxVQUFJO0FBQ0YsWUFBSSxDQUFDLE1BQU0sT0FBT2EsVUFBUyxRQUFXLElBQUksS0FBSyxDQUFDLFdBQVk7QUFDNUQsZUFBTyxLQUFLLE9BQU8sUUFBUTtBQUMzQixpQkFBQTtBQUNBO0FBQUEsTUFDRixTQUFTQyxRQUFPO0FBQ2QsbUJBQVdELFFBQU87QUFDbEIsUUFBQWIsU0FBUWM7QUFBQSxNQUNWO0FBQUEsSUFDRjtBQUNBLFFBQUksZUFBZSxTQUFTO0FBQzVCLFFBQUksQ0FBQyxPQUFRLGFBQVlkLFFBQU8sVUFBVSxNQUFNLElBQUksV0FBVyxDQUFDO0FBQUEsRUFDbEU7QUFDQSxRQUFNLFVBQVUsUUFBUSxJQUFJLEtBQUs7QUFDakMsUUFBTSxRQUFRLFdBQVcsSUFBSSxRQUFBO0FBQzdCLFFBQU0sSUFBSSxRQUFRLEtBQUs7QUFDdkIsTUFBSSxDQUFDLFNBQVM7QUFDWixZQUFRLElBQUksT0FBTyxLQUFLO0FBQ3hCLFNBQUssUUFBUSxLQUFLLEtBQUs7QUFBQSxFQUN6QjtBQUNBLGNBQVlhLFVBQVMsTUFBTSxPQUFPLEtBQUssT0FBTyxNQUFNLENBQUM7QUFDdkQ7QUN6R08sU0FBUyxPQUFPLFFBQXNCLE1BQVk7QUFDdkQsUUFBTSxXQUFXLGtCQUFrQjtBQUNuQyxRQUFNLFNBQVMsV0FBVyxPQUFPLFNBQVM7QUFDMUMsTUFBSSxPQUFRLE1BQUssVUFBVSxhQUFhLEtBQUssUUFBUSxNQUFNLFdBQVcsT0FBTyxNQUFNLElBQUk7QUFDekY7QUFFTyxNQUFNLFNBQVM7QUFBQSxFQTRCcEIsWUFBWSxRQUFzQixRQUFnQixZQUFxQixPQUEyQixPQUFtQjtBQUE5QyxTQUFBLFFBQUE7QUFBMkIsU0FBQSxRQUFBO0FBekJsRyxTQUFRLFdBQVc7QUEwQmpCLFNBQUssUUFBUSxTQUFTLGNBQWMsR0FBRyxLQUFLLFFBQVE7QUFDcEQsU0FBSyxNQUFNLFNBQVMsY0FBYyxHQUFHLEtBQUssTUFBTTtBQUNoRCxXQUFPLFFBQVEsS0FBSyxLQUFLO0FBQ3pCLFdBQU8sUUFBUSxLQUFLLEdBQUc7QUFBQSxFQUN6QjtBQUFBLEVBM0JBLElBQUksV0FBVztBQUFFLFdBQU8sS0FBSyxNQUFNLG1CQUFtQjtBQUFBLEVBQU07QUFBQTtBQUFBO0FBQUEsRUFJNUQsTUFBTSxNQUFlO0FBQ25CLFFBQUksS0FBSyxTQUFVLFFBQU8sS0FBQTtBQUMxQixTQUFLLE1BQU0sYUFBYSxLQUFLO0FBQzdCLFNBQUssVUFBVSxLQUFLO0FBQ3BCLGdCQUFZLEtBQUssT0FBTyxJQUFJO0FBQUEsRUFDOUI7QUFBQTtBQUFBO0FBQUEsRUFJQSxJQUFJLFVBQWdDO0FBR2xDLFFBQUksS0FBSyxZQUFZLEtBQUssU0FBVSxRQUFPO0FBQzNDLFFBQUksVUFBVztBQUNmLFFBQUksVUFBVSxLQUFLLE9BQU8sSUFBSSxLQUFLLFNBQVMsS0FBSyxPQUFPLEVBQUcsUUFBTztBQUNsRSxXQUFPLEtBQUssT0FBTztBQUFBLEVBQ3JCO0FBQUE7QUFBQTtBQUFBLEVBV0EsU0FBU00sU0FBb0I7QUFDM0IsU0FBSyxXQUFXO0FBQ2hCLFFBQUk7QUFBRSxNQUFBQSxRQUFBO0FBQUEsSUFBVSxVQUFBO0FBQVksV0FBSyxXQUFXO0FBQUEsSUFBTztBQUFBLEVBQ3JEO0FBQUEsRUFFTyxRQUFjO0FBQ25CLFNBQUssU0FBUyxNQUFNO0FBRWxCLFlBQU0sUUFBUSxLQUFLLE1BQUE7QUFDbkIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsbUJBQWEsS0FBSztBQUNsQixpQkFBVyxTQUFTLE1BQU8sUUFBTyxPQUFPLE1BQU07QUFBQSxJQUNqRCxDQUFDO0FBQUEsRUFDSDtBQUFBLEVBRU8sUUFBZ0I7QUFDckIsVUFBTSxTQUFpQixDQUFBO0FBQ3ZCLFFBQUksVUFBVSxLQUFLLE1BQU07QUFDekIsV0FBTyxXQUFXLFlBQVksS0FBSyxLQUFLO0FBQ3RDLGFBQU8sS0FBSyxPQUFPO0FBQ25CLGdCQUFVLFlBQVksT0FBTztBQUFBLElBQy9CO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVBLElBQVcsU0FBc0I7QUFDL0IsV0FBTyxLQUFLLE1BQU07QUFBQSxFQUNwQjtBQUNGO0FDdkVBLFNBQVMsS0FBSyxRQUFjLE1BQVksUUFBYztBQUNwRCxRQUFNLGFBQWEsY0FBYyxNQUFNLEVBQUU7QUFDekMsTUFBSSxXQUFXLElBQUksTUFBTSxVQUFVLE9BQU8sZUFBZSxZQUFZO0FBQ25FLGVBQVcsS0FBSyxRQUFRLE1BQU0sTUFBTTtBQUFBLEVBQ3RDLE1BQU8sTUFBSyxVQUFVLGFBQWEsS0FBSyxRQUFRLE1BQU0sTUFBTTtBQUM5RDtBQUVBLFNBQVMsT0FBTyxTQUF5QjtBQUN2QyxNQUFJLG1CQUFtQixVQUFVO0FBQy9CLFlBQVEsTUFBQTtBQUNSLFlBQVEsTUFBTSxPQUFBO0FBQ2QsWUFBUSxJQUFJLE9BQUE7QUFBQSxFQUNkLGtCQUFrQixPQUFPO0FBQzNCO0FBSU8sU0FBUyxVQUNkLFVBQ0EsU0FDQWxCLFVBQ0EsU0FDQSxRQUNBO0FBQ0EsV0FBUyxTQUFTLE1BQU07QUFDdEIsZUFBVyxDQUFDLEtBQUssR0FBRyxLQUFLLFNBQVM7QUFDaEMsVUFBSSxTQUFTLFNBQVU7QUFFdkIsVUFBSSxJQUFJLFVBQVUsQ0FBQ0EsU0FBUSxJQUFJLEdBQUcsS0FBTSxFQUFFLElBQUksbUJBQW1CLGFBQWEsQ0FBQyxXQUFXLElBQUksT0FBTyxHQUFJO0FBQ3ZHLGdCQUFRLE9BQU8sR0FBRztBQUNsQixlQUFPLElBQUksT0FBTztBQUFBLE1BQ3BCO0FBQUEsSUFDRjtBQUFBLEVBQ0YsQ0FBQztBQUVELE1BQUlpQjtBQUNKLE1BQUksU0FBZSxTQUFTO0FBQzVCLGFBQVcsQ0FBQyxLQUFLLEtBQUssS0FBS2pCLFVBQVM7QUFDbEMsUUFBSSxTQUFTLFNBQVU7QUFDdkIsUUFBSSxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQ3pCLFFBQUksS0FBSztBQUNQLGFBQU8sT0FBTyxJQUFJLE1BQU0sUUFBUSxNQUFNLE1BQU07QUFDNUMsWUFBTW1CLFdBQVUsSUFBSTtBQUNwQixVQUFJQSxvQkFBbUIsU0FBVSxpQkFBZ0JBLFNBQVEsTUFBTSxhQUFhQSxTQUFRLEdBQUc7QUFBQSx1QkFDdEVBLFFBQU87QUFBQSxJQUMxQixPQUFPO0FBQ0wsWUFBTSxTQUFTLFVBQVUsSUFBSSxTQUFTLFVBQVUsS0FBSyxJQUFJO0FBQ3pELFVBQUk7QUFDRixjQUFNLEVBQUUsT0FBYyxTQUFTLFFBQVEsU0FBQTtBQUN2QyxjQUFNLE9BQU8sT0FBTyxPQUFPLFFBQVEsR0FBRztBQUN0QyxZQUFJLENBQUMsUUFBUyxLQUFJLFVBQVU7QUFDNUIsZ0JBQVEsSUFBSSxLQUFLLEdBQUc7QUFBQSxNQUN0QixTQUFTcEIsUUFBTztBQUNkLFlBQUksZ0JBQWdCLE1BQU07QUFDMUIsWUFBSSxVQUFXLE9BQU1BO0FBRXJCLFFBQUFrQix3QkFBWSxFQUFFLE9BQUFsQixPQUFBO0FBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUNBLFFBQUksU0FBUyxTQUFVO0FBRXZCLFVBQU0sVUFBVSxJQUFJO0FBQ3BCLFVBQU0sU0FBUyxZQUFZLE1BQU07QUFDakMsUUFBSSxtQkFBbUIsVUFBVTtBQUMvQixVQUFJLFdBQVcsUUFBUSxPQUFPO0FBQzVCLG1CQUFXLFFBQVEsQ0FBQyxRQUFRLE9BQU8sR0FBRyxRQUFRLE1BQUEsR0FBUyxRQUFRLEdBQUcsR0FBRztBQUNuRSxjQUFJLFNBQVMsU0FBVTtBQUN2QixlQUFLLFNBQVMsUUFBUSxNQUFNLE1BQU07QUFBQSxRQUNwQztBQUFBLE1BQ0Y7QUFDQSxlQUFTLFFBQVE7QUFBQSxJQUNuQixPQUFPO0FBQ0wsVUFBSSxXQUFXLFFBQVMsTUFBSyxTQUFTLFFBQVEsU0FBUyxNQUFNO0FBQzdELGVBQVM7QUFBQSxJQUNYO0FBQUEsRUFDRjtBQUNBLE1BQUlrQixnQkFBZUEsU0FBUTtBQUM3QjtBQzlFQSxNQUFNLFVBQWtDO0FBQUEsRUFDdEMsUUFBUTtBQUFBLEVBQU8sS0FBSztBQUFBLEVBQVUsS0FBSztBQUFBLEVBQVMsVUFBVTtBQUFBLEVBQ3RELFNBQVM7QUFBQSxFQUFNLFdBQVc7QUFBQSxFQUFRLFdBQVc7QUFBQSxFQUFRLFlBQVk7QUFBQSxFQUNqRSxRQUFRO0FBQUEsRUFBTyxLQUFLO0FBQUEsRUFBVSxRQUFRO0FBQUEsRUFDdEMsS0FBSztBQUFBLEVBQU8sS0FBSztBQUFBLEVBQVMsS0FBSztBQUFBLEVBQVMsTUFBTTtBQUFBLEVBQzlDLEtBQUs7QUFBQSxFQUFRLEtBQUs7QUFBQSxFQUFTLEtBQUs7QUFDbEM7QUFFQSxNQUFNLFNBQVMsQ0FBQyxRQUFRLFNBQVMsT0FBTyxNQUFNO0FBSXZDLFNBQVMsYUFBYSxNQUFpQjtBQUM1QyxRQUFNLENBQUMsTUFBTSxHQUFHLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxDQUFDLEVBQUUsTUFBTSxHQUFHO0FBRXJELFFBQU0sT0FBTyxJQUFJLElBQUksTUFBTSxJQUFJLENBQUEsTUFBSyxFQUFFLFlBQUEsQ0FBYSxDQUFDO0FBQ3BELFFBQU0sVUFBVSxLQUFLLE9BQU8sU0FBUztBQUNyQyxRQUFNLE9BQU8sS0FBSyxPQUFPLE1BQU07QUFDL0IsUUFBTSxVQUFVLEtBQUssT0FBTyxTQUFTO0FBQ3JDLFFBQU0sT0FBTyxLQUFLLE9BQU8sTUFBTTtBQUMvQixRQUFNLFVBQVUsS0FBSyxPQUFPLFNBQVM7QUFDckMsUUFBTSxXQUFXLE9BQU8sT0FBTyxDQUFBLE1BQUssS0FBSyxPQUFPLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQSxNQUFLLEdBQUcsQ0FBQyxLQUFjO0FBRS9FLFNBQU8sQ0FBQ0wsVUFBZSxhQUFrQyxhQUF5QjtBQUNoRixVQUFNLFFBQVEsWUFBWTtBQUMxQixVQUFNLFdBQVcsTUFBTSxJQUFJLFdBQVc7QUFDdEMsVUFBTU0sVUFBUyxNQUFNLEtBQUssVUFBVSxvQkFBb0IsS0FBS04sVUFBUyxNQUFNLFVBQVUsT0FBTztBQUU3RixhQUFTLFNBQVMsT0FBdUM7QUFDdkQsVUFBSSxLQUFLLFFBQVEsQ0FBQyxLQUFLLElBQUksTUFBTSxLQUFLLFlBQUEsQ0FBYSxLQUFLLENBQUMsS0FBSyxJQUFJLFFBQVEsTUFBTSxHQUFHLENBQUMsRUFBRztBQUN2RixpQkFBVyxPQUFPLFNBQVUsS0FBSSxDQUFDLE1BQU0sR0FBRyxFQUFHO0FBSTdDLFVBQUksS0FBTSxDQUFBTSxRQUFBO0FBQ1YsVUFBSSxlQUFlLGVBQUE7QUFDbkIsVUFBSSxZQUFZLGdCQUFBO0FBQ2hCLFlBQU0sZ0JBQWdCLElBQUksY0FBYyxLQUFLO0FBQzdDLG9CQUFjLE9BQU8sU0FBUztBQUM5QixZQUFNLFNBQVMsWUFBWSxLQUFLLE1BQU0sVUFBVSxVQUFVLElBQUk7QUFDOUQsVUFBSTtBQUNGLG9CQUFZLFFBQVEsS0FBSyxPQUFPLGVBQWUsT0FBTyxZQUFVLGNBQWMsUUFBUSxVQUFVLE1BQU0sQ0FBQztBQUFBLE1BQ3pHLFNBQVNuQixRQUFPO0FBQ2QsZUFBT0EsTUFBSztBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBRUEsSUFBQWEsU0FBUSxpQkFBaUIsTUFBTSxVQUFVO0FBQUEsTUFDdkM7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsa0JBQWtCO0FBQUEsSUFBQSxDQUNyQztBQUNELGdCQUFZQSxVQUFTTSxPQUFNO0FBQUEsRUFDN0I7QUFDRjtBQUlBLFNBQVMsWUFBWSxVQUFzQixVQUFxQixNQUFpQm5CLFFBQWdCO0FBQy9GLGNBQVksYUFBYUEsUUFBTyxVQUFVLE1BQU0sU0FBUyxJQUFJLEdBQUcsU0FBUyxRQUFRO0FBQ25GO0FDakVBLE1BQU0sYUFBYSxDQUFDLE9BQU8sV0FBVyxTQUFTLE9BQU87QUFDdEQsTUFBTSxXQUFXLENBQUMsUUFBUSxRQUFRLFFBQVEsU0FBUyxPQUFPO0FBRTFELE1BQU0sU0FBUztBQUFBLEVBS2IsWUFBb0IsS0FBYVosYUFBeUI7QUFBdEMsU0FBQSxNQUFBO0FBSnBCLFNBQUEsYUFBMEIsQ0FBQTtBQTZCMUIsU0FBQSxRQUFxQixDQUFBO0FBQ3JCLFNBQUEsWUFBeUIsQ0FBQTtBQUN6QixTQUFBLFNBQTRDLENBQUE7QUFDNUMsU0FBQSxPQUFvQixDQUFBO0FBQ3BCLFNBQUEsYUFBd0MsdUJBQU8sT0FBTyxJQUFJO0FBNUJ4RCxTQUFLLFNBQVNBLFlBQVcsTUFBQTtBQUN6QixTQUFLLFFBQVFBLFlBQVcsSUFBSSxDQUFBLFNBQVE7QS9CZGpDO0ErQmVELFlBQU0sT0FBTyxLQUFLO0FBQ2xCLFVBQUksQ0FBQyxLQUFLLFdBQVcsR0FBRyxFQUFHLE1BQUssTUFBTSxLQUFLLElBQUk7QUFBQSxlQUN0QyxLQUFLLFdBQVcsTUFBTSxRQUFRLE9BQU8sS0FBSyxhQUFhLElBQUksQ0FBQztBQUFBLGVBQzVELEtBQUssV0FBVyxJQUFJLEVBQUcsTUFBSyxLQUFLLEtBQUssSUFBSTtBQUFBLGVBQzFDLFdBQVcsU0FBUyxJQUFJLEVBQUcsTUFBSyxXQUFXLEtBQUssSUFBSTtBQUFBLGVBQ3BELFNBQVMsU0FBUyxJQUFJLEtBQU0sUUFBUSxVQUFVLFNBQVMsU0FBVTtBQUN4RSxtQkFBSyxZQUFMLHFCQUEwQjtBQUFBLE1BQzVCLE1BQU8sTUFBSyxVQUFVLEtBQUssSUFBSTtBQUMvQixhQUFPO0FBQUEsSUFDVCxDQUFDO0FBQUEsRUFDSDtBQUFBO0FBQUE7QUFBQSxFQUlBLFFBQVEsTUFBZTtBQUNyQixRQUFJLEtBQUssU0FBUyxLQUFLLE9BQU8sS0FBSyxPQUFPLFdBQVcsS0FBSyxXQUFXLE9BQVEsUUFBTztBQUNwRixhQUFTLElBQUksR0FBRyxJQUFJLEtBQUssT0FBTyxRQUFRLEtBQUs7QUFDM0MsVUFBSSxLQUFLLE9BQU8sQ0FBQyxNQUFNLEtBQUssV0FBVyxDQUFDLEtBQUssS0FBSyxNQUFNLENBQUMsTUFBTSxLQUFLLE9BQU8sQ0FBQyxFQUFFLEtBQU0sUUFBTztBQUFBLElBQzdGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFPRjtBQUVBLE1BQU0sUUFBUSxJQUFJLFNBQVMsSUFBSSxFQUFFO0FBQ2pDLE1BQU0sNEJBQVksUUFBQTtBQUlYLFNBQVMsU0FBUyxNQUFlLFVBQXVCO0FBQzdELE1BQUksQ0FBQyxLQUFLLFdBQVcsT0FBUSxRQUFPO0FBQ3BDLE1BQUksU0FBUyxNQUFNLElBQUksSUFBSTtBQUMzQixNQUFJLENBQUMsUUFBUSxRQUFRLElBQUksR0FBRztBQUMxQixhQUFTLElBQUksU0FBUyxLQUFLLE1BQU0sS0FBSyxVQUF5QjtBQUMvRCxVQUFNLElBQUksTUFBTSxNQUFNO0FBQUEsRUFDeEI7QUFDQSxNQUFJLE9BQU8sV0FBVyxTQUFTLEtBQUssVUFBVSxTQUFTLGVBQWU7QUFDcEUsYUFBUyxNQUFNaUMsZ0NBQTJDLENBQUEsR0FBSSxLQUFLLElBQUk7QUFBQSxFQUN6RTtBQUNBLFNBQU87QUFDVDtBQUVPLFNBQVMsYUFBYWhDLFdBQW1CO0FBQzlDLFFBQU0sUUFBaUMsdUJBQU8sT0FBTyxJQUFJO0FBQ3pELFFBQU0sVUFBVSxDQUFBO0FBQ2hCLGFBQVcsU0FBU0EsV0FBVTtBQUM1QixVQUFNLE9BQU8sTUFBTSxTQUFTLGFBQWEsU0FBUyxLQUFnQixFQUFFLFdBQVcsT0FBTztBQUN0RixVQUFNLE9BQU8sT0FBTyxLQUFLLFFBQVE7QUFDakMsS0FBQyw4QkFBZ0IsQ0FBQSxJQUFJLEtBQUssS0FBSztBQUFBLEVBQ2pDO0FBQ0EsU0FBTztBQUNUO0FDakRBLFNBQVMsY0FBYyxRQUFnQixRQUFnQjtBQUNyRCxRQUFNLFFBQVEsSUFBSSxNQUFNLFFBQVEsTUFBTTtBQUN0QyxRQUFNLFNBQVM7QUFDZixRQUFNLElBQUksYUFBYSxNQUFNO0FBQzdCLFNBQU87QUFDVDtBQUVBLFNBQVMsZUFBZSxVQUFvQixNQUFrQjtBQUM1RCxRQUFNLFdBQVcsU0FBUztBQUMxQixjQUFZLFVBQVUsTUFBTTtBQUMxQixRQUFJLFNBQVMsWUFBWSxTQUFTLE9BQU8sUUFBUztBQUNsRCxTQUFBO0FBQ0EsUUFBSSxDQUFDLFNBQVMsU0FBVSxnQkFBZSxTQUFTLFFBQVEsUUFBUTtBQUFBLEVBQ2xFLEdBQUcsUUFBUTtBQUNiO0FBRUEsU0FBUyxTQUFTLFFBQStCLE9BQWdCO0FBQy9ELFVBQVEsa0JBQWtCLFdBQVcsT0FBTyxXQUFXLFVBQVUsWUFBWSxNQUFNLEVBQUUsbUJBQW1CLFNBQ3JHLFVBQVUsVUFBYSxPQUFPLElBQUksTUFBTSxNQUFNO0FBQ25EO0FBRUEsU0FBUyxPQUFPLFFBQXNCLE9BQWtCLE9BQWdCO0FBR3RFLE1BQUksU0FBUyxRQUFRLEtBQUssR0FBRztBQUMzQixnQkFBWSxLQUFLO0FBQ2pCLFdBQU87QUFBQSxFQUNUO0FBQ0EsU0FBTyxRQUFRLEtBQUs7QUFDcEIsU0FBTyxZQUFZLEtBQUssRUFBRSxtQkFBbUI7QUFDL0M7QUFLTyxNQUFNLFdBQTZEO0FBQUEsRUFReEUsWUFBWSxTQUFxRTtBQU5qRixTQUFRLGNBQWMsSUFBSSxvQkFBQTtBQUUxQixTQUFPLE9BQXFDO0FBSzFDLFNBQUssVUFBVSxTQUFTO0FBQ3hCLFNBQUssV0FBVyxFQUFFLFFBQVEsRUFBRSxXQUFXLE9BQUEsR0FBVSxHQUFHLFNBQVMsU0FBQTtBQUFBLEVBQy9EO0FBQUE7QUFBQTtBQUFBLEVBSVEsd0JBQ04sVUFDQSxPQUNBd0IsVUFDQSxRQUNBLE9BQ0EsU0FBUyxLQUFLLFFBQ1I7QUFDTixRQUFJLFlBQVksT0FBT1osV0FBVTtBQUdqQyxVQUFNLFlBQVksVUFBVTtBQUM1QixVQUFNLFNBQVMsQ0FBQyxZQUFxQixVQUFVLE1BQU0sS0FBSyxTQUFTLEtBQUssWUFBWSxPQUFPLFVBQVUsUUFBUSxNQUFNO0FBQ2pILFlBQU1DLFVBQVMsU0FBUyxrQkFBa0I7QUFDMUMsVUFBSSxXQUFXO0FBQ2IsUUFBQUQsV0FBVTtBQUNWO0FBQUEsTUFDRjtBQUNBLGtCQUFZO0FBQ1osVUFBSTtBQUNGLGlCQUFTLE9BQU8sR0FBRyxDQUFDQyxTQUFRLFNBQVMsUUFBUTtBQUMzQyxjQUFJLFNBQVMsSUFBSyxPQUFNLE1BQU0sMkNBQTJDO0FBQ3pFLGVBQUssQ0FBQyxXQUFXLFNBQVMsQ0FBQyxNQUFNLE1BQU1XLFVBQVNYLE9BQU0sRUFBRztBQUV6RCxVQUFBRCxXQUFVO0FBQ1YsY0FBSSxnQkFBZ0IsU0FBUztBQUM3QixlQUFLLFlBQVksUUFBUSxjQUFjLFVBQVUsTUFBTTtBQUd2RCxnQkFBTSxRQUFRLGFBQWEsY0FBYyxZQUFZLFlBQVk7QUFDakUsa0JBQVEsTUFBTSxLQUFLLGVBQWUsT0FBT1ksUUFBTyxHQUFHLEtBQUs7QUFFeEQsY0FBSSxDQUFDLE1BQU8sZ0JBQWVBLFFBQU87QUFDbEMsY0FBSSxXQUFXLENBQUMsUUFBUSxDQUFDWCxTQUFRLFFBQVMsZUFBYyxTQUFTLFVBQUEsR0FBYSxRQUFRO0FBQ3RGLGNBQUksQ0FBQ0QsWUFBVyxDQUFDQyxTQUFRLFdBQVcsYUFBYSxTQUFVLGVBQWMsU0FBUyxXQUFBLEdBQWMsUUFBUTtBQUN4RyxjQUFJLENBQUNELFNBQVM7QUFBQSxRQUNoQjtBQUFBLE1BQ0YsU0FBU0QsUUFBTztBQUNkLFlBQUksWUFBWWEsUUFBTyxFQUFFLG9CQUFvQixVQUFVO0FBR3JELGdCQUFNLE1BQU1BLFVBQVMsUUFBVyxPQUFPO0FBQUEsUUFDekM7QUFDQSxjQUFNYjtBQUFBLE1BQ1IsVUFBQTtBQUNFLG9CQUFZO0FBQUEsTUFDZDtBQUFBLElBQ0YsQ0FBQyxDQUFDO0FBQ0YsYUFBUyxVQUFVLE1BQU0sT0FBTyxLQUFLO0FBQ3JDLFdBQU8sSUFBSTtBQUFBLEVBQ2I7QUFBQSxFQUVPLGFBQWEsS0FBNEI7QUFDOUMsVUFBTSxRQUFRLEtBQUssU0FBUyxHQUFHO0FBQy9CLFdBQU8sTUFBTSxVQUFOLE1BQU0sUUFBVSxlQUFlLE1BQU0sU0FBMkI7QUFBQSxFQUN6RTtBQUFBO0FBQUEsRUFHUSxZQUFZLFFBQW1CO0FBQ3JDLFVBQU0sT0FBTyxvQkFBSSxJQUFJLENBQUMsYUFBYSxDQUFDO0FBQ3BDLGFBQVMsUUFBUSxPQUFPLGVBQWUsTUFBTSxHQUFHLFNBQVMsVUFBVSxPQUFPLFdBQVcsUUFBUSxPQUFPLGVBQWUsS0FBSyxHQUFHO0FBQ3pILGlCQUFXLE9BQU8sT0FBTyxvQkFBb0IsS0FBSyxHQUFHO0FBQ25ELFlBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLFFBQVEsR0FBRyxFQUFHO0FBQzlDLGFBQUssSUFBSSxHQUFHO0FBQ1osY0FBTSxRQUFRLENBQUMsV0FBVyxPQUFPLEdBQUcsR0FBRyxPQUFPLE9BQU8sR0FBRztBQUN4RCxZQUFJLE9BQU8sVUFBVSxXQUFZLFFBQU8sR0FBRyxJQUFJLE1BQU0sS0FBSyxNQUFNO0FBQUEsTUFDbEU7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBO0FBQUE7QUFBQSxFQUlRLFFBQVEsTUFBK0IsSUFBNEI7QUFDekUsVUFBTSxRQUFRLEtBQUssWUFBWTtBQUMvQixVQUFNLFFBQVE7QUFDZCxVQUFNLFNBQVMsS0FBSztBQUNwQixVQUFNLFVBQVUsTUFBWTtBQUcxQixVQUFJLGFBQWEsY0FBYyxNQUFPLFFBQU8sUUFBUSxTQUFTLElBQUk7QUFDbEUsVUFBSSxRQUFRLFFBQVEsU0FBUyxnQkFBZ0IsbUJBQUE7QUFDN0MsVUFBSTtBQUNGLGFBQUssU0FBUyxPQUFPLFFBQVEsRUFBRTtBQUFBLE1BQ2pDLFNBQVNjLFFBQU87QUFDZCxjQUFNLFdBQVcsTUFBTSxJQUFJLFdBQVc7QUFDdEMsY0FBTWQsU0FBUSxPQUFPLGFBQWFjLFFBQU8sVUFBVSxNQUFNLEtBQUssSUFBSSxJQUFJQTtBQUN0RSxZQUFJLFFBQVEsVUFBVyxPQUFNZDtBQUM3QixzQkFBY2MsTUFBSztBQUNuQixrQkFBVSxNQUFNLFlBQVlkLFFBQU8sVUFBVSxRQUFRLENBQUM7QUFBQSxNQUN4RDtBQUFBLElBQ0Y7QUFDQSxXQUFPLE9BQU8sT0FBTyxPQUFPLElBQUk7QUFBQSxFQUNsQztBQUFBLEVBRU8sVUFDTCxPQUNBLFFBQ0EsV0FDTTtBQUNOLFVBQU0sUUFBUSxNQUFNLFNBQVM7QUFDN0IsUUFBSSxDQUFDLFNBQVMsQ0FBQyxNQUFNLE1BQU0sU0FBUyxFQUFHLFFBQU87QUFDOUMsUUFBSSxVQUFVLE9BQU8sV0FBVyxTQUFVLE1BQUssWUFBWSxNQUFNO0FBQ2pFLFVBQU0sUUFBUSxjQUFjLE1BQU07QUFDbEMsUUFBSTtBQUNGLFdBQUssU0FBUyxPQUFPLFFBQVcsTUFBTSxRQUFRLE1BQU0sS0FBSyxlQUFlLE9BQU8sV0FBVyxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ3hHLHFCQUFlLFNBQVM7QUFDeEIsYUFBTztBQUFBLElBQ1QsU0FBU0EsUUFBTztBQUNkLFVBQUksT0FBTyxJQUFJLFNBQVMsTUFBTSxNQUFPLE9BQU0sTUFBTSxTQUFTO0FBQzFELFlBQU1BO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFBQSxFQUtPLGtCQUFrQixNQUFxQixRQUE2QjtBQUN6RSxTQUFLLGNBQWMsTUFBTSxNQUFNO0FBQUEsRUFDakM7QUFBQSxFQUdPLGVBQWUsTUFBa0IsUUFBNkI7QUFDbkUsVUFBTSxVQUFVLEtBQUssTUFBTSxTQUFTLElBQUk7QUFDeEMsVUFBTWxJLFFBQU8sU0FBUyxlQUFlLFVBQVUsS0FBSyxLQUFLLEtBQUs7QUFDOUQsUUFBSSxDQUFDLE9BQU8sUUFBUUEsS0FBSSxLQUFLLENBQUMsUUFBUztBQUN2QyxVQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLFVBQU0sT0FBTyxLQUFLLFFBQVEsTUFBTSxNQUFNO0FBQ3BDLFlBQU0sV0FBVyxLQUFLLFlBQVksT0FBTyxLQUFLLEtBQUs7QUFDbkQsWUFBTSxXQUFXLEtBQUssWUFBWSxNQUFNLElBQUksV0FBVztBQUN2RCxrQkFBWSxVQUFVLE1BQU07QUFDMUIsWUFBSSxDQUFDLFNBQVNBLEtBQUksS0FBSyxDQUFDLFVBQVUsV0FBV0EsTUFBSyxTQUFTLFVBQVU7QUFDbkUsVUFBQUEsTUFBSyxPQUFPO0FBQ1oseUJBQWVBLE1BQUssWUFBWSxRQUFRO0FBQUEsUUFDMUM7QUFBQSxNQUNGLEdBQUdBLEtBQUk7QUFBQSxJQUNULENBQUM7QUFDRCxnQkFBWUEsT0FBTSxJQUFJO0FBQUEsRUFDeEI7QUFBQSxFQUVPLG9CQUFvQixNQUF1QixRQUFxQjtBQUNyRSxRQUFJLENBQUMsT0FBUTtBQUNiLFVBQU0rSSxXQUFVO0FBQ2hCLFFBQUksQ0FBQyxLQUFLLE1BQU0sU0FBUyxJQUFJLEdBQUc7QUFDOUIsTUFBQUEsU0FBUSxhQUFhLEtBQUssTUFBTSxLQUFLLEtBQUs7QUFDMUM7QUFBQSxJQUNGO0FBRUEsZ0JBQVlBLFVBQVMsS0FBSyxRQUFRLE1BQU0sTUFBTTtBQUM1QyxjQUFRLFVBQVUsYUFBYSxLQUFLQSxVQUFTLEtBQUssTUFBTSxLQUFLLFlBQVksT0FBTyxLQUFLLEtBQUssQ0FBQztBQUMzRixVQUFJLEtBQUssU0FBUyxRQUFTLGNBQWFBLFVBQVMsS0FBSyxZQUFZLE1BQU0sSUFBSSxXQUFXLENBQUM7QUFBQSxJQUMxRixDQUFDLENBQUM7QUFBQSxFQUNKO0FBQUEsRUFFTyxrQkFBa0IsT0FBc0IsU0FBc0I7QUFBQSxFQUVyRTtBQUFBO0FBQUE7QUFBQSxFQUlRLFNBQVksT0FBYyxRQUFnQyxRQUFvQjtBQUNwRixVQUFNLFdBQVcsS0FBSyxZQUFZO0FBQ2xDLFVBQU0sWUFBWSxLQUFLO0FBQ3ZCLFNBQUssWUFBWSxRQUFRO0FBQ3pCLFNBQUssU0FBUztBQUNkLFFBQUk7QUFDRixhQUFPLE9BQUE7QUFBQSxJQUNULFVBQUE7QUFDRSxXQUFLLFNBQVM7QUFDZCxXQUFLLFlBQVksUUFBUTtBQUFBLElBQzNCO0FBQUEsRUFDRjtBQUFBLEVBRVEsS0FBSyxhQUEyQixRQUE0QjtBQUNsRSxVQUFNLFdBQVcsSUFBSSxTQUFTLFFBQVEsTUFBTSxLQUFLLFFBQVEsVUFBVSxLQUFLLFlBQVksTUFBTSxJQUFJLFdBQVcsQ0FBQztBQUMxRyxRQUFJO0FBRUosYUFBUyxNQUFNLEtBQUssUUFBUSxZQUFZLENBQUMsRUFBRSxDQUFDLEdBQUcsTUFBTTtBQUNuRCxZQUFNUyxVQUFTLElBQUksTUFBTSxLQUFLLFlBQVksS0FBSztBQUMvQyxVQUFJLFFBQVFBO0FBQ1osVUFBSUM7QUFDSixVQUFJO0FBQ0osVUFBSTtBQUVGLFFBQUFBLFNBQVEsWUFBWSxLQUFLLENBQUMsQ0FBQSxFQUFHLE1BQU0sS0FBSyxNQUFNO0FBQzVDLGtCQUFRLFFBQVEsSUFBSSxXQUFXRCxPQUFNLElBQUlBO0FBQ3pDLGNBQUksT0FBTztBQUNULHFCQUFTO0FBQ1QsaUJBQUssWUFBWSxRQUFRLE1BQU0sT0FBTyxLQUFLO0FBQUEsVUFDN0M7QUFDQSxtQkFBUztBQUNULGlCQUFPLEtBQUssU0FBUyxXQUFXLEtBQUssWUFBWSxRQUFRLEtBQUssT0FBTyxLQUFLO0FBQUEsUUFDNUUsQ0FBQztBQUFBLE1BQ0gsU0FBU3RCLFFBQU87QUFFZCx1QkFBZSxVQUFVLE1BQU07QUFDN0IsbUJBQVM7QUFDVCxtQkFBUyxNQUFBO0FBQUEsUUFDWCxDQUFDO0FBQ0Qsc0JBQWNBLE1BQUs7QUFDbkIsY0FBTSxhQUFhQSxRQUFPLFNBQVMsT0FBTyxRQUFRLEtBQUssSUFBSTtBQUFBLE1BQzdEO0FBQ0EscUJBQWUsVUFBVSxNQUFNO0FBQzdCLGNBQU0sUUFBUSxTQUFTLE1BQU07QUFDN0IsWUFBSSxVQUFVLE9BQU8sVUFBVXVCLFVBQVMsQ0FBQyxPQUFPLFFBQVE7QUFFdEQsZ0JBQU0sSUFBSSxRQUFRLE9BQU8sTUFBTSxPQUFPLElBQUk7QUFDMUMsaUJBQU8sTUFBTSxTQUFTLE1BQU07QUFDNUIsaUJBQU8sTUFBTSxLQUFLLE1BQU0sTUFBTTtBQUM5QiwwQkFBZ0IsT0FBTyxTQUFTLEdBQUc7QUFDbkM7QUFBQSxRQUNGO0FBQ0EsaUJBQVM7QUFDVCxpQkFBUyxNQUFBO0FBQ1QsWUFBSSxDQUFDQSxVQUFTLFNBQVMsU0FBVTtBQUNqQyxjQUFNLFNBQVMsRUFBRSxPQUFBQSxRQUFjLE9BQWMsU0FBQTtBQUM3QyxZQUFJO0FBQ0YsZUFBSyxTQUFTLE9BQU8sUUFBUSxNQUFNQSxPQUFNLENBQUMsRUFBRSxPQUFPLE1BQU0sUUFBUSxDQUFDO0FBQ2xFLGNBQUksTUFBTSxNQUFPLFVBQVM7QUFBQSxRQUM1QixTQUFTdkIsUUFBTztBQUVkLG1CQUFTLE1BQUE7QUFDVCxnQkFBTUE7QUFBQSxRQUNSO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSCxDQUFDLENBQUM7QUFBQSxFQUNKO0FBQUEsRUFFUSxPQUFPLE1BQXVCLE1BQXFCLFFBQXNCLFNBQTJCO0FBQzFHLFVBQU0sZ0JBQWdCLEtBQUssWUFBWTtBQUN2QyxVQUFNLFdBQVcsSUFBSSxTQUFTLFFBQVEsUUFBUSxLQUFLLFFBQVEsVUFBVSxjQUFjLElBQUksV0FBVyxDQUFDO0FBQ25HLFVBQU0sVUFBVSxXQUFXLG9CQUFJLElBQUE7QUFFL0IsVUFBTSxTQUFTLEVBQUUsU0FBQTtBQUNqQixVQUFNLFNBQVMsQ0FBQyxPQUFjLFFBQWtCLFFBQVEsV0FDdEQsS0FBSyxTQUFTLE9BQU8sT0FBTyxNQUFNLEtBQUssY0FBYyxNQUFNLE1BQU0sQ0FBQztBQUVwRSxhQUFTLE1BQU0sS0FBSyxRQUFRLE1BQU0sTUFBTTtBQUN0QyxVQUFJO0FBQ0YsY0FBTSxDQUFDLE1BQU0sVUFBVSxRQUFRLElBQUksS0FBSyxZQUFZLFFBQVEsS0FBSyxPQUFPLGVBQWUsSUFBSTtBQUczRixjQUFNQyxXQUFVLFdBQVcsb0JBQUksSUFBQTtBQUMvQixjQUFNLFFBQW1CLENBQUE7QUFDekIsWUFBSSxRQUFRO0FBQ1osY0FBTSxXQUFXLENBQUMsU0FBa0I7QUFDbEMsZ0JBQU0sUUFBUSxJQUFJLFdBQVcsZUFBZSxRQUFXLENBQUMsQ0FBQyxPQUFPO0FBQ2hFLGdCQUFNLElBQUksTUFBTSxJQUFJO0FBQ3BCLGNBQUksU0FBVSxPQUFNLElBQUksVUFBVSxPQUFPO0FBQ3pDLGlCQUFPO0FBQUEsUUFDVDtBQUNBLG1CQUFXLFFBQVEsVUFBVTtBQUMzQixjQUFJLFNBQVMsU0FBVTtBQUN2QixjQUFJLFNBQVM7QUFDWCxrQkFBTSxRQUFRLFNBQVMsSUFBSTtBQUMzQixrQkFBTSxNQUFNLEtBQUssWUFBWSxRQUFRLFFBQVEsT0FBTyxLQUFLO0FBQ3pELGdCQUFJLEtBQUssU0FBUyxpQkFBaUJBLFNBQVEsSUFBSSxHQUFHLEdBQUc7QUFDbkQsc0JBQVEsS0FBSyw4Q0FBOEMsR0FBRyxxQkFBcUI7QUFBQSxZQUNyRjtBQUNBLFlBQUFBLFNBQVEsSUFBSSxLQUFLLEtBQUs7QUFBQSxVQUN4QixNQUFPLE9BQU0sS0FBSyxJQUFJO0FBQUEsUUFDeEI7QUFDQSx1QkFBZSxVQUFVLE1BQU07QUFDN0IsY0FBSUEsU0FBUyxRQUFPLFVBQVUsVUFBVSxTQUFTQSxVQUFTLEtBQUssU0FBUyxVQUFVLEtBQUssU0FBUyxRQUFRLE1BQU07QUFDOUcsbUJBQVMsTUFBQTtBQUNULHFCQUFXLFFBQVEsT0FBTztBQUN4QixnQkFBSSxTQUFTLFNBQVU7QUFDdkIsbUJBQU8sU0FBUyxJQUFJLEdBQUcsUUFBUTtBQUFBLFVBQ2pDO0FBQUEsUUFDRixDQUFDO0FBQUEsTUFDSCxTQUFTRCxRQUFPO0FBQ2QsdUJBQWUsVUFBVSxNQUFNO0FBQzdCLG1CQUFTLE1BQUE7QUFDVCxtQkFBUyxNQUFBO0FBQUEsUUFDWCxDQUFDO0FBQ0QsY0FBTUE7QUFBQSxNQUNSO0FBQUEsSUFDRixDQUFDLENBQUM7QUFBQSxFQUNKO0FBQUEsRUFFUSxlQUFlLE9BQW9DLFFBQXVCLFFBQVEsT0FBTyxJQUFJLE1BQU0sR0FBUztBQUNsSCxRQUFJLFVBQVU7QUFDZCxVQUFNLGVBQWUsS0FBSyxZQUFZO0FBRXRDLFVBQU0sUUFBUSxhQUFhLElBQUksV0FBVyxHQUFHLGtCQUFrQjtBQUMvRCxXQUFPLFVBQVUsTUFBTSxVQUFVLENBQUMsT0FBTyxTQUFTO0FBQ2hELFVBQUksU0FBUyxRQUFRLEtBQUssRUFBRztBQUM3QixZQUFNLE9BQU8sTUFBTSxTQUFTO0FBQzVCLFVBQUksS0FBSyxTQUFTLFdBQVc7QUFDM0IsY0FBTSxLQUFLO0FBRVgsY0FBTSxRQUFRLFNBQVMsSUFBSSxJQUFJO0FBQy9CLGNBQU0sT0FBTyxNQUFNLFdBQVcsQ0FBQztBQUMvQixZQUFJLE1BQU0sS0FBSyxXQUFXLE9BQU8sR0FBRztBQUNsQyxlQUFLLE1BQU13Qix1QkFBa0MsRUFBRSxNQUFNLEtBQUssS0FBSyxNQUFNLENBQUMsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNwRjtBQUdBLGNBQU0sT0FBTyxNQUFNLFdBQVcsTUFBTTtBQUNwQyxZQUFJLE1BQU07QUFDUixnQkFBTSxRQUFRLEtBQUssWUFBWSxRQUFRLElBQUksV0FBVyxLQUFLLFlBQVksS0FBSztBQUM1RSxjQUFJLGFBQWEsT0FBTztBQUd0QixrQkFBTSxTQUFvQixTQUFTLGNBQWMsS0FBSztBQUN0RCxtQkFBTyxpQkFBaUIsS0FBSyxRQUFRLFFBQVcsTUFBTTtBQUNwRCxvQkFBTSxNQUFNLE1BQU07QUFDbEIsb0JBQU0sS0FBQTtBQUNOLGtCQUFJO0FBQUUscUJBQUssWUFBWSxRQUFRLEtBQUssS0FBSztBQUFBLGNBQUcsVUFBQTtBQUkxQywyQkFBVyxPQUFPLE9BQU8sS0FBSyxHQUFHLEdBQUc7QUFDbEMsc0JBQUksRUFBRSxPQUFPLE1BQU0sUUFBUyxPQUFNLElBQUksS0FBSyxRQUFRLFNBQVMsSUFBSSxHQUFHLElBQUksTUFBUztBQUFBLGdCQUNsRjtBQUFBLGNBQ0Y7QUFBQSxZQUNGLENBQUM7QUFDRCxnQkFBSSxDQUFDLE9BQU8sUUFBUSxRQUFRLEtBQUssRUFBRztBQUNwQyxzQkFBVSxNQUFNLEtBQUssWUFBWSxRQUFRLEtBQUssS0FBSyxDQUFDO0FBQUEsVUFDdEQsTUFBTyxNQUFLLFlBQVksUUFBUSxLQUFLLEtBQUs7QUFBQSxRQUM1QztBQUVBLFlBQUksTUFBTSxTQUFTLFNBQVM7QUFDMUIsZUFBSyxPQUFPLE1BQU0sSUFBSSxRQUFRLE1BQU0sV0FBVyxNQUFNLENBQUM7QUFDdEQ7QUFBQSxRQUNGO0FBQ0EsWUFBSSxNQUFNO0FBQ1IsZ0JBQU0sY0FBNEIsQ0FBQyxDQUFDLElBQUksSUFBSSxDQUFDO0FBQzdDLGlCQUFPLE1BQU0sT0FBTyxHQUFHLFNBQVMsV0FBVztBQUN6QyxrQkFBTSxPQUFPLE1BQU0sT0FBTztBQUMxQixrQkFBTSxPQUFPLFNBQVMsTUFBTSxJQUFJO0FBQ2hDLGtCQUFNLFNBQVMsS0FBSyxXQUFXLENBQUM7QUFDaEMsZ0JBQUksQ0FBQyxRQUFRLEtBQUssV0FBVyxPQUFPLEVBQUc7QUFDdkMsd0JBQVksS0FBSyxDQUFDLE1BQU0sUUFBUSxLQUFLLFdBQVcsTUFBTSxDQUFDLENBQUM7QUFDeEQ7QUFDQSxnQkFBSSxPQUFPLFNBQVMsUUFBUztBQUFBLFVBQy9CO0FBQ0EsZUFBSyxLQUFLLGFBQWEsTUFBTTtBQUM3QjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsV0FBSyxPQUFPLE1BQU0sTUFBTTtBQUFBLElBQzFCO0FBRUEsU0FBSyxZQUFZLFFBQVE7QUFBQSxFQUMzQjtBQUFBLEVBRVEsZUFBZSxPQUF1QixNQUFZLE1BQStCO0FBRXZGLFVBQU0sUUFBUSxJQUFJLGdCQUFBO0FBQ2xCLFFBQUk7QUFDRixZQUFNLFdBQVcsVUFBVSxNQUFNLElBQUksTUFBTTtBQUFBLFFBQ3pDO0FBQUEsUUFBWSxLQUFLO0FBQUEsUUFBTSxZQUFZO0FBQUEsUUFBTSxrQkFBa0I7QUFBQSxNQUFBLENBQzVELENBQUM7QUFDRixXQUFLLFlBQVksUUFBUTtBQUN6QixZQUFNYixZQUFXLFlBQVksSUFBSTtBQUNqQ0EsZ0JBQVMsa0JBQWtCO0FBQzNCLFVBQUlBLFVBQVMsbUJBQW1CLEtBQU0saUJBQWdCLElBQUk7QUFDMUQsYUFBTztBQUFBLElBQ1QsU0FBU1gsUUFBTztBQUNkLGlCQUFXLEtBQUs7QUFDaEIsWUFBTUE7QUFBQSxJQUNSO0FBQUEsRUFDRjtBQUFBLEVBRVEsY0FBYyxNQUFxQixRQUF5QztBQUNsRixRQUFJYTtBQUNKLFVBQU0sUUFBUSxPQUFPLElBQUksTUFBTTtBQUMvQixVQUFNLGVBQWUsS0FBSyxZQUFZO0FBQ3RDLFFBQUk7QUFDRixZQUFNLFFBQVEsU0FBUyxJQUFJO0FBQzNCLFVBQUksS0FBSyxTQUFTLFFBQVE7QUFHeEIsY0FBTSxPQUFPLE1BQU0sV0FBVyxPQUFPLEdBQUcsU0FBUztBQUNqRCxjQUFNLE9BQU8sYUFBYSxJQUFJLFFBQVEsSUFBSSxJQUFJO0FBQzlDLFlBQUksTUFBTTtBQUNSLGVBQUssWUFBWSxRQUFRLGFBQWEsVUFBVTtBQUNoRCxlQUFLLGVBQWUsTUFBTSxNQUFNO0FBQUEsUUFDbEM7QUFDQSxlQUFPO0FBQUEsTUFDVDtBQUVBLFVBQUksS0FBSyxTQUFTLFFBQVE7QUFDeEIsWUFBSSxDQUFDLEtBQUssV0FBVyxlQUFlLEtBQUssVUFBVSxNQUFNO0FBQ3pEO0FBQUEsTUFDRjtBQUVBLE1BQUFBLFdBQVUsU0FBUyxjQUFjLEtBQUssSUFBSTtBQUMxQyxVQUFJQSxvQkFBbUIscUJBQXFCLFVBQVUsSUFBSSxrQkFBa0IsV0FBVyxPQUFPLFNBQVMsTUFBTSxHQUFHO0FBQzlHLGtCQUFVLElBQUlBLFFBQU87QUFBQSxNQUN2QjtBQUNBLG1CQUFhLElBQUksUUFBUUEsUUFBTztBQUdoQyxZQUFNLFlBQVksS0FBSyxTQUFTLEtBQUssSUFBSTtBQUN6QyxVQUFJLGFBQWEsY0FBZSxDQUFBLEVBQXlCLEtBQUssSUFBSSxHQUFHO0FBQ25FLGNBQU0sV0FBVyxNQUFNO0FBQ3ZCLGNBQU0sT0FBTyxVQUFVLE1BQU0sS0FBSyxvQkFBb0IsUUFBUSxDQUFDO0FBQy9ELGNBQU0sUUFBUSxhQUFhLEtBQUssUUFBUTtBQUV4QyxZQUFJLENBQUMsT0FBTyxRQUFRQSxVQUFTLEtBQUssRUFBRztBQUVyQyxZQUFJLFNBQVMsVUFBVSxhQUFhLE9BQU87QUFDekMsb0JBQVUsSUFBSSxJQUFJO0FBQ2xCLHNCQUFZQSxRQUFPLEVBQUUsaUJBQWlCLEtBQUssUUFBUSxRQUFXLE1BQU07QUFDbEUsZ0JBQUk7QUFBRSxxQkFBTyxPQUFPLE1BQU0sS0FBSyxvQkFBb0IsUUFBUSxDQUFDO0FBQUEsWUFBRyxTQUN4RGIsUUFBTztBQUdaLGtCQUFJLEtBQUssT0FBUSxNQUFLLE9BQU8sU0FBUztBQUN0QywwQkFBWWEsUUFBTztBQUNuQiw4QkFBZ0JBLFFBQU87QUFDdkIsb0JBQU1iO0FBQUEsWUFDUjtBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0g7QUFFQSxjQUFNLFFBQVEsS0FBSyxTQUFTLEtBQUssSUFBSTtBQUNyQyxZQUFJLE9BQU8sTUFBTTtBQUNmLGdCQUFNLFNBQVMsS0FBSztBQUNwQixvQkFBVSxNQUFNYSxVQUFTLE9BQU8sY0FBYyxRQUFRLENBQUMsS0FBSyxVQUFVLGFBQWE7QUFDakYsa0JBQU0sUUFBUSxXQUFXLGVBQWUsR0FBRyxJQUFJLE1BQU07QUFDckQsa0JBQU0sUUFBUSxZQUFZLFNBQVMsRUFBRSxVQUFVLE9BQU8sYUFBYTtBQUNuRSxrQkFBTSxXQUFXLEtBQUssZUFBZSxLQUFLQSxVQUFTLFdBQVcsQ0FBQSxJQUFLLElBQUk7QUFDdkUsZ0JBQUksU0FBQSxFQUFZLE1BQUssd0JBQXdCLFVBQVUsT0FBT0EsVUFBUyxjQUFjLE9BQU8sS0FBSztBQUFBLFVBQ25HLENBQUM7QUFDRCxpQkFBT0E7QUFBQSxRQUNUO0FBRUEsWUFBSSxPQUFPLFdBQVc7QUFDcEIsZ0JBQU0sWUFBWSxLQUFLLGVBQWUsTUFBTSxXQUE2QkEsVUFBUyxJQUFJO0FBQ3RGLGNBQUksS0FBSyxTQUFTLFlBQVkscUJBQXFCLFFBQVE7QUFDekQsa0JBQU0sYUFBYSxJQUFJLE1BQU0sY0FBYyxTQUFTO0FBQ3BELHNCQUFVLFVBQVUsS0FBSyxjQUFjLEtBQUssVUFBVSxRQUFXLFVBQVUsQ0FBQztBQUFBLFVBQzlFO0FBRUEsZUFBSyx3QkFBd0IsV0FBVyxLQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUdBLFVBQVMsY0FBYyxLQUFLO0FBQUEsUUFDcEc7QUFDQSxlQUFPQTtBQUFBLE1BQ1Q7QUFFQSxpQkFBVyxVQUFVLE1BQU0sZUFBZUEsVUFBUyxLQUFLLGFBQWEsSUFBSTtBQUN6RSxpQkFBVyxRQUFRLE1BQU0sTUFBTyxNQUFLLE9BQU8sTUFBTUEsUUFBTztBQUN6RCxpQkFBVyxRQUFRLE1BQU0sV0FBVztBQUNsQyxjQUFNLFdBQVcsYUFBYSxJQUFJLFdBQVc7QUFDN0MsY0FBTSxXQUFXLEtBQUssUUFBUTtBQUM5QixjQUFNLFFBQVEsZ0JBQWdCQSxVQUFTLEtBQUssS0FBSyxNQUFNLENBQUMsR0FBRyxRQUFRO0FBQ25FLG9CQUFZQSxVQUFTLEtBQUssUUFBUSxNQUFNLE1BQU07QUFDNUMsZ0JBQU0sUUFBUSxLQUFLLFlBQVksUUFBUSxLQUFLLEtBQUs7QUFDakQsc0JBQVksVUFBVSxNQUFNO0FBQzFCLGdCQUFJLENBQUMsU0FBU0EsUUFBTyxLQUFLLENBQUMsVUFBVSxlQUFlLEtBQUs7QUFBQSxVQUMzRCxHQUFHLEtBQUs7QUFBQSxRQUNWLENBQUMsQ0FBQztBQUFBLE1BQ0o7QUFFQSxVQUFJLENBQUMsT0FBTyxRQUFRQSxVQUFTLEtBQUssRUFBRztBQUVyQyxZQUFNLFVBQVUsTUFBTSxXQUFXLE1BQU07QUFDdkMsVUFBSSxTQUFTO0FBQ1gsY0FBTSxXQUFXLFFBQVEsTUFBTSxLQUFBO0FBQy9CLGNBQU0sV0FBVyxhQUFhLElBQUksV0FBVztBQUM3QyxZQUFJLFVBQVU7QUFDWixtQkFBUyxRQUFRLElBQUlBO0FBQ3JCLHNCQUFZQSxVQUFTLE1BQU07QUFDekIsZ0JBQUk7QUFDRixrQkFBSSxTQUFTLFFBQVEsTUFBTUEsU0FBUyxVQUFTLFFBQVEsSUFBSTtBQUFBLFlBQzNELFNBQVNiLFFBQU87QUFDZCwwQkFBWUEsUUFBTyxVQUFVLFFBQVE7QUFBQSxZQUN2QztBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMLHVCQUFhLElBQUksVUFBVWEsUUFBTztBQUFBLFFBQ3BDO0FBQUEsTUFDRjtBQUVBLFVBQUksQ0FBQyxLQUFLLFdBQVcsZUFBZSxLQUFLLFVBQVVBLFFBQU87QUFDMUQsWUFBTSxVQUFVLE1BQU0sV0FBVyxPQUFPO0FBQ3hDLFVBQUksU0FBUztBQUNYLG9CQUFZQSxVQUFTLE1BQU0sS0FBSyxZQUFZLFFBQVEsUUFBUSxLQUFLLEdBQUcsQ0FBQSxPQUFNLEtBQUssUUFBUSxTQUFTLEVBQUUsQ0FBQztBQUFBLE1BQ3JHLG1CQUFtQkEsUUFBTztBQUMxQixhQUFPQTtBQUFBLElBQ1QsU0FBUyxHQUFHO0FBRVYsVUFBSUEscUJBQW9CQSxRQUFPO0FBQy9CLFlBQU0sYUFBYSxHQUFHLEtBQUssSUFBSTtBQUFBLElBQ2pDLFVBQUE7QUFDRSxXQUFLLFlBQVksUUFBUTtBQUFBLElBQzNCO0FBQUEsRUFDRjtBQUFBLEVBRVEsb0JBQW9CLE1BQThDO0FBQ3hFLFVBQU0sU0FBOEIsQ0FBQTtBQUNwQyxlQUFXLE9BQU8sTUFBTTtBQUN0QixZQUFNLE1BQU0sSUFBSSxLQUFLLE1BQU0sR0FBRyxFQUFFLENBQUM7QUFDakMsVUFBSSxLQUFLLFNBQVMsaUJBQWlCLE9BQU8sS0FBSyxHQUFHLEtBQzlDLDJCQUEyQixLQUFLLElBQUksS0FBSyxLQUFLLENBQUMsSUFBSSxNQUFNLFNBQVMsSUFBSSxHQUFHO0FBQzNFLGdCQUFRLEtBQUssY0FBYyxHQUFHLEtBQUssSUFBSSxLQUFLLHVDQUF1QztBQUFBLE1BQ3JGO0FBQ0EsYUFBTyxHQUFHLElBQUksS0FBSyxZQUFZLFFBQVEsSUFBSSxLQUFLO0FBQUEsSUFDbEQ7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBO0FBQUEsRUFHUSxnQkFBZ0IsTUFBWTtBQUFFLG9CQUFnQixJQUFJO0FBQUEsRUFBRztBQUFBLEVBRXRELFFBQVEsV0FBMEI7QUFDdkMsb0JBQWdCLFNBQVM7QUFBQSxFQUMzQjtBQUFBLEVBRU8sVUFBVSxXQUFvQixLQUFhLE9BQWdDLENBQUEsR0FBSTtBQUNwRixVQUFNLFFBQVEsS0FBSyxhQUFhLEdBQUc7QUFDbkMsVUFBTSxRQUFRLEtBQUssU0FBUyxHQUFHLEVBQUU7QUFDakMsV0FBTyxLQUFLLFVBQVUsV0FBVyxLQUFLLE9BQU8sTUFBTSxLQUFLO0FBQUEsRUFDMUQ7QUFBQSxFQUVPLGVBQWUsT0FBdUIsV0FBd0IsU0FBaUMsQ0FBQSxHQUFJLFNBQStCO0FBQ3ZJLFVBQU0sUUFBUSxlQUFlLEtBQUs7QUFDbEMsU0FBSyxVQUFVLFdBQVcsT0FBTyxPQUFPLEVBQUUsT0FBQSxHQUFrQixPQUFPLE9BQU87QUFBQSxFQUM1RTtBQUFBLEVBRVEsVUFBVSxXQUFvQixLQUFhLE9BQXVCLE1BQStCLE9BQXNCLFNBQXlCO0FBQ3RKLFVBQU0sT0FBTyxTQUFTLGNBQWMsR0FBRztBQUN2QyxVQUFNLFFBQVEsTUFBTSxTQUFTO0FBQzdCLFFBQUksQ0FBQyxNQUFPO0FBQ1osVUFBTSxRQUFRLE1BQU0sT0FBTyxJQUFJLFNBQVMsTUFBTSxTQUFVLFdBQVcsQ0FBQyxRQUFBO0FBQ3BFLFVBQU0sV0FBVyxLQUFLLGVBQWUsT0FBTyxNQUFNLElBQUk7QUFFdEQsUUFBSSxTQUFTO0FBQ1gsV0FBSyxnQkFBZ0IsSUFBSTtBQUN6QjtBQUFBLElBQ0Y7QUFDQSxVQUFNLFdBQVcsV0FBVyxTQUFTO0FBQ3JDLFNBQUssUUFBUSxTQUFTO0FBQ3RCLFFBQUksU0FBUztBQUNYLFVBQUksU0FBVSxRQUFPLFVBQVUsU0FBUztBQUN4QyxXQUFLLGdCQUFnQixJQUFJO0FBQ3pCO0FBQUEsSUFDRjtBQUNBLG9CQUFnQixXQUFXLElBQUk7QUFDL0IsUUFBSSxTQUFTO0FBQUUsaUJBQVcsSUFBSTtBQUFHO0FBQUEsSUFBUTtBQUN6QyxRQUFJO0FBQ0YsV0FBSyx3QkFBd0IsVUFBVSxPQUFPLElBQUk7QUFDbEQsYUFBTztBQUFBLElBQ1QsU0FBU2IsUUFBTztBQUNkLGlCQUFXLElBQUk7QUFDZixZQUFNQTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBQUEsRUFFTyxjQUFjWCxXQUF5QixhQUFzQyxPQUE4QjtBQUNoSCxXQUFPLGVBQWVBLFdBQVUsQ0FBQSxXQUFVLEtBQUssWUFBWSxRQUFRLFFBQVEsS0FBSyxHQUFHLGNBQWMsQ0FBQyxXQUFXLElBQUksQ0FBQSxDQUFFO0FBQUEsRUFDckg7QUFBQSxFQUVPLGtCQUFrQixPQUE0QjtBQUNuRDtBQUFBLEVBRUY7QUFBQSxFQUVPLE1BQU0sTUFBc0IsTUFBVyxTQUF3QjtBQUNwRSxRQUFJLE9BQU8sU0FBUyxTQUFVLFFBQU8sRUFBRSxTQUFTLEtBQUssUUFBUSxtQkFBbUIsRUFBRSxFQUFBO0FBQ2xGLFVBQU0sSUFBSSxZQUFZLE1BQU0sTUFBTSxFQUFFLEtBQUssU0FBUztBQUFBLEVBQ3BEO0FBQ0Y7QUNybkJBLFNBQVMsU0FBUyxHQUFtQztBQUNuRCxTQUFPLE9BQU8sT0FBTyxDQUFDLEVBQUUsQ0FBQztBQUMzQjtBQUVPLFNBQVMsS0FDZCxVQUMwRDtBQUMxRCxTQUFPO0FBQUEsSUFDTCxNQUFNO0FBQUEsSUFDTixXQUFXLE1BQU0sV0FBVyxLQUFLLFFBQVE7QUFBQSxFQUFBO0FBRTdDO0FBRU8sU0FBUyxRQUFRLFFBQXdCO0FBQzlDLFFBQU0sU0FBUyxJQUFJLGVBQUE7QUFDbkIsTUFBSTtBQUNGLFVBQU0sUUFBUSxPQUFPLE1BQU0sTUFBTTtBQUNqQyxXQUFPLEtBQUssVUFBVSxLQUFLO0FBQUEsRUFDN0IsU0FBUyxHQUFHO0FBQ1YsV0FBTyxLQUFLLFVBQVUsQ0FBQyxhQUFhLFFBQVEsRUFBRSxVQUFVLE9BQU8sQ0FBQyxDQUFDLENBQUM7QUFBQSxFQUNwRTtBQUNGO0FBRU8sU0FBUyxVQUNkLFFBQ0EsUUFDQSxXQUNBLFVBQ007QUFDTixRQUFNLFNBQVMsSUFBSSxlQUFBO0FBQ25CLFFBQU0sUUFBUSxPQUFPLE1BQU0sTUFBTTtBQUNqQyxRQUFNLGFBQWEsSUFBSSxXQUFXLEVBQUUsVUFBb0I7QUFDeEQsUUFBTSxTQUFTLFdBQVcsVUFBVSxPQUFPLFVBQVUsQ0FBQSxHQUFJLFNBQVM7QUFDbEUsU0FBTztBQUNUO0FBV08sU0FBUyxVQUFVLFFBQXNCO0FBQzlDLFFBQU0sT0FDSixPQUFPLE9BQU8sU0FBUyxXQUNuQixTQUFTLGNBQWMsT0FBTyxJQUFJLElBQ2xDLE9BQU87QUFFYixNQUFJLENBQUMsTUFBTTtBQUNULFVBQU0sSUFBSTtBQUFBLE1BQ1JvQztBQUFBQSxNQUNBLEVBQUUsTUFBTSxPQUFPLEtBQUE7QUFBQSxJQUFLO0FBQUEsRUFFeEI7QUFFQSxRQUFNLFdBQVcsT0FBTyxTQUFTO0FBQ2pDLFFBQU0sV0FBVyxPQUFPLFNBQVMsUUFBUTtBQUN6QyxNQUFJLENBQUMsWUFBWSxhQUFjLENBQUEsRUFBeUIsUUFBUSxHQUFHO0FBQ2pFLFVBQU0sSUFBSTtBQUFBLE1BQ1JDO0FBQUFBLE1BQ0EsRUFBRSxLQUFLLFNBQUE7QUFBQSxJQUFTO0FBQUEsRUFFcEI7QUFFQSxRQUFNLGFBQWEsSUFBSSxXQUFXLE1BQU07QUFFeEMsTUFBSSxPQUFPLE1BQU07QUFDZixlQUFXLE9BQU8sT0FBTztBQUFBLEVBQzNCO0FBRUEsU0FBTyxXQUFXLFVBQVUsTUFBTSxVQUFVLE9BQU8sSUFBSTtBQUN6RDtBQ3BFTyxTQUFTLGNBQWMsV0FBMkIsVUFBMEIsSUFBd0I7QWxDWnBHO0FrQ2FMLFFBQU0sUUFBUSxDQUFDLEdBQUcsSUFBSSxJQUFJLFFBQVEsVUFBVSxDQUFDO0FBQzdDLFNBQU8sbUJBQWMsWUFBWTtBQUFBLElBTS9CLG9CQUFvQjtBQUNsQixVQUFJLENBQUMsS0FBSyxZQUFhO0FBR3ZCLFVBQUksS0FBSyxVQUFVLENBQUMsS0FBSyxLQUFLLGlCQUFpQixPQUFPLFFBQVM7QUFDL0QsVUFBSSxTQUFTLFNBQVMsSUFBSSxVQUFVLGVBQWUsTUFBTSxLQUFLLG1CQUFtQjtBQUNqRixXQUFLLE1BQU07QUFDWCxXQUFLLFNBQVMsdUJBQU8sT0FBTyxJQUFJO0FBQ2hDLFVBQUk7QUFDRixtQkFBVyxRQUFRLE1BQU8sTUFBSyxPQUFPLElBQUksSUFBSSxPQUFPLEtBQUssYUFBYSxJQUFJLENBQUM7QUFDNUUsYUFBSyxNQUFNLFVBQVU7QUFBQSxVQUNuQixNQUFNO0FBQUEsVUFDTixPQUFPO0FBQUEsVUFDUCxVQUFVLEVBQUUsR0FBRyxRQUFRLFVBQVUsUUFBUSxFQUFFLFlBQXFCO0FBQUEsVUFDaEUsTUFBTSxLQUFLO0FBQUEsVUFDWCxNQUFNLFFBQVE7QUFBQSxRQUFBLENBQ2Y7QUFBQSxNQUNILFVBQUE7QUFDRSxZQUFJLENBQUMsS0FBSyxJQUFLLE1BQUssU0FBUztBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLElBRUEseUJBQXlCLE1BQWMsV0FBMEIsT0FBc0I7QUFDckYsWUFBTSxRQUFRLEtBQUssU0FBUyxJQUFJO0FBQ2hDLFVBQUksYUFBYSxRQUFRO0FBQUEsSUFDM0I7QUFBQSxJQUVBLHVCQUF1QjtBQUlyQixZQUFNLFdBQVcsS0FBSztBQUN0QixZQUFNLFFBQVEsQ0FBQyxLQUFLO0FBQ3BCLHFCQUFlLE1BQU07QUFDbkIsY0FBTSxNQUFNLEtBQUs7QUFDakIsWUFBSSxDQUFDLE9BQU8sYUFBYSxLQUFLLE9BQVE7QUFDdEMsWUFBSSxDQUFDLEtBQUssYUFBYTtBQUdyQixlQUFLLE1BQU07QUFDWCxlQUFLLFNBQVMsdUJBQU8sT0FBTyxJQUFJO0FBQ2hDLGNBQUk7QUFDRixnQkFBSSxDQUFDLE1BQU0sSUFBSSxZQUFZLElBQUksRUFBRztBQUFBLFVBQ3BDLFVBQUE7QUFBWSxpQkFBSyxTQUFTO0FBQUEsVUFBVztBQUFBLFFBQ3ZDO0FBQ0EsWUFBSSxTQUFTLEtBQUssZUFBZSxJQUFJLGlCQUFpQixPQUFPLFNBQVM7QUFDcEUsZUFBSyxXQUFXO0FBQ2hCLGNBQUk7QUFBRSxpQkFBSyxrQkFBQTtBQUFBLFVBQXFCLFVBQUE7QUFBWSxpQkFBSyxXQUFXO0FBQUEsVUFBTztBQUFBLFFBQ3JFO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQUEsR0F2REEsR0FBTyxxQkFBcUIsT0FEdkI7QUEwRFQ7In0=
