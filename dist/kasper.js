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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgV2hpdGVTcGFjZXMgPSBbXCIgXCIsIFwiXFxuXCIsIFwiXFx0XCIsIFwiXFxyXCJdIGFzIGNvbnN0O1xuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmNvbnN0IHByZWZpeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0PFRva2VuSWQ+KFtcbiAgVG9rZW5UeXBlLlR5cGVvZixcbiAgVG9rZW5UeXBlLk1pbnVzLFxuICBUb2tlblR5cGUuQmFuZyxcbiAgVG9rZW5UeXBlLlRpbGRlLFxuICBUb2tlblR5cGUuRG9sbGFyLFxuICBUb2tlblR5cGUuUGx1c1BsdXMsXG4gIFRva2VuVHlwZS5NaW51c01pbnVzXG5dKTtcblxuZXhwb3J0IGNsYXNzIEV4cHJlc3Npb25QYXJzZXIge1xuICBwcml2YXRlIGN1cnJlbnQ6IG51bWJlcjtcbiAgcHJpdmF0ZSB0b2tlbnM6IFRva2VuW107XG4gIHByaXZhdGUgc291cmNlOiBzdHJpbmc7XG5cbiAgcHVibGljIHBhcnNlKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwcltdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIHdoaWxlICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB7XG4gICAgICBleHByZXNzaW9ucy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXRjaCh0eXBlOiBUb2tlbklkKTogVG9rZW4gfCB1bmRlZmluZWQge1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2UoKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHRoaXMuY3VycmVudCsrO1xuICAgIHJldHVybiB0b2tlbjtcbiAgfVxuXG4gIHByaXZhdGUgcGVlaygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudF07XG4gIH1cblxuICBwcml2YXRlIHByZXZpb3VzKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50IC0gMV07XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWUodHlwZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogVG9rZW4ge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgaWYgKHRva2VuLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4sIHRva2VuLCB7IG1lc3NhZ2U6IG1lc3NhZ2UsIHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gIH1cblxuICBwcml2YXRlIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCB0b2tlbjogVG9rZW4sIGFyZ3M6IGFueSA9IHt9KTogYW55IHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiB0b2tlbi5saW5lLCBjb2w6IHRva2VuLmNvbCwgc291cmNlOiB0aGlzLnNvdXJjZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JlYWNoKHRva2VuczogVG9rZW5bXSwgc291cmNlID0gXCJcIik6IEV4cHIuRXhwciB7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcblxuICAgIGNvbnN0IG5hbWUgPSB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0ZWQgYW4gQGVhY2ggdmFyaWFibGVcIik7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuV2l0aClcbiAgICAgID8gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCAnRXhwZWN0ZWQgYSBuYW1lIGFmdGVyIFwid2l0aFwiJykgOiBudWxsO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuT2YsICdFeHBlY3RlZCBcIm9mXCIgaW4gQGVhY2gnKTtcbiAgICBjb25zdCBpdGVyYWJsZSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuRW9mLCBcIkV4cGVjdGVkIGVuZCBvZiBAZWFjaFwiKTtcblxuICAgIHJldHVybiBuZXcgRXhwci5FYWNoKG5hbWUsIGtleSwgaXRlcmFibGUsIG5hbWUubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGV4cHJlc3Npb24oKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByZXNzaW9uID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlNlbWljb2xvbikpIHsgLyogc2tpcCBzZXBhcmF0b3JzICovIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbjtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWdubWVudCgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHI6IEV4cHIuRXhwciA9IHRoaXMucGlwZWxpbmUoKTtcbiAgICBpZiAocHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5hc3NpZ25tZW50KCk7XG4gICAgICAvLyBLZWVwIHRoZSBvcmlnaW5hbCB0YXJnZXQgaW4gdGhlIGNvbXBvdW5kIG9wZXJhdGlvbi4gVGhlIGludGVycHJldGVyXG4gICAgICAvLyBjYW4gdGhlbiByZXVzZSBpdHMgcmVzb2x2ZWQgcmVjZWl2ZXIgYW5kIGluZGV4IGZvciB0aGUgd3JpdGUuXG4gICAgICBjb25zdCB2YWx1ZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5FcXVhbFxuICAgICAgICA/IHJpZ2h0IDogbmV3IEV4cHIuQmluYXJ5KGV4cHIsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiBuZXcgRXhwci5Bc3NpZ24oZXhwci5uYW1lLCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHJldHVybiBuZXcgRXhwci5TZXQoZXhwci5lbnRpdHksIGV4cHIua2V5LCB2YWx1ZSwgZXhwci5saW5lKTtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSwgb3BlcmF0b3IpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgcGlwZWxpbmUoKTogRXhwci5FeHByIHtcbiAgICBsZXQgZXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5QaXBlbGluZSkpIHtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICBleHByID0gbmV3IEV4cHIuUGlwZWxpbmUoZXhwciwgcmlnaHQsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSB0ZXJuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCB0aGVuRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkNvbG9uLCBgRXhwZWN0ZWQgXCI6XCIgYWZ0ZXIgdGVybmFyeSA/IGV4cHJlc3Npb25gKTtcbiAgICAgIGNvbnN0IGVsc2VFeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5UZXJuYXJ5KGV4cHIsIHRoZW5FeHByLCBlbHNlRXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIG51bGxDb2FsZXNjaW5nKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwciA9IHRoaXMuYmluYXJ5KCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24pKSB7XG4gICAgICBjb25zdCByaWdodEV4cHI6IEV4cHIuRXhwciA9IHRoaXMubnVsbENvYWxlc2NpbmcoKTtcbiAgICAgIHJldHVybiBuZXcgRXhwci5OdWxsQ29hbGVzY2luZyhleHByLCByaWdodEV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgLy8gQmluYXJ5IG9wZXJhdG9ycyBhc3NvY2lhdGUgdG8gdGhlIGxlZnQuXG4gIHByaXZhdGUgYmluYXJ5KG1pbiA9IEFTU0lHTk1FTlQgKyAxKTogRXhwci5FeHByIHtcbiAgICBsZXQgbGVmdCA9IHRoaXMudW5hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgcmFuayA9IHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSk7XG4gICAgICBpZiAocmFuayA8IG1pbikgcmV0dXJuIGxlZnQ7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmJpbmFyeShyYW5rICsgMSk7XG4gICAgICBjb25zdCBOb2RlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkFuZCB8fCBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3JcbiAgICAgICAgPyBFeHByLkxvZ2ljYWwgOiBFeHByLkJpbmFyeTtcbiAgICAgIGxlZnQgPSBuZXcgTm9kZShsZWZ0LCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdW5hcnkoKTogRXhwci5FeHByIHtcbiAgICBpZiAocHJlZml4Lmhhcyh0aGlzLnBlZWsoKS50eXBlKSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0OiBFeHByLkV4cHIgPSB0aGlzLnVuYXJ5KCk7XG4gICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLlBsdXNQbHVzKSA/PyB0aGlzLm1hdGNoKFRva2VuVHlwZS5NaW51c01pbnVzKTtcbiAgICByZXR1cm4gcG9zdGZpeFxuICAgICAgPyBuZXcgRXhwci5Qb3N0Zml4KGV4cHIsIHBvc3RmaXgudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpIDogZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgY2FsbCgpOiBFeHByLkV4cHIge1xuICAgIGxldCBjb25zdHJ1Y3QgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5OZXcpO1xuICAgIGxldCBleHByID0gdGhpcy5wcmltYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gdGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25Eb3QpO1xuICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRQYXJlbikpIHtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsICEhb3B0aW9uYWwpO1xuICAgICAgICBjb25zdHJ1Y3QgPSB1bmRlZmluZWQ7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkxlZnRCcmFja2V0KSkge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IG9wdGlvbmFsID8/IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYW4gaW5kZXgnKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBrZXksIG9wZXJhdG9yLnR5cGUsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfSBlbHNlIGlmIChvcHRpb25hbCB8fCB0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3QpKSB7XG4gICAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5wcmV2aW91cygpO1xuICAgICAgICBjb25zdCBuYW1lID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSA/IHRoaXMuYWR2YW5jZSgpXG4gICAgICAgICAgOiB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsIFwiRXhwZWN0IHByb3BlcnR5IG5hbWUgYWZ0ZXIgJy4nXCIpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIG5ldyBFeHByLktleShuYW1lLCBuYW1lLmxpbmUpLCBvcGVyYXRvci50eXBlLCBuYW1lLmxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBbXSwgY29uc3RydWN0LmxpbmUpIDogZXhwcjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBSZXN0b3JlIHRoZSBvcGVuaW5nIHBvc2l0aW9uIHdoZW4gdGhlIHBhcmVudGhlc2VzIGFyZSBhIGdyb3VwaW5nLlxuICBwcml2YXRlIGFycm93UGFyYW1zKCk6IFRva2VuW10gfCB1bmRlZmluZWQge1xuICAgIGNvbnN0IHN0YXJ0ID0gdGhpcy5jdXJyZW50O1xuICAgIGNvbnN0IHBhcmFtczogVG9rZW5bXSA9IFtdO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlICE9PSBUb2tlblR5cGUuUmlnaHRQYXJlbikge1xuICAgICAgZG8ge1xuICAgICAgICBjb25zdCBwYXJhbSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLklkZW50aWZpZXIpO1xuICAgICAgICBpZiAoIXBhcmFtKSB7XG4gICAgICAgICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHBhcmFtcy5wdXNoKHBhcmFtKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5SaWdodFBhcmVuKSAmJiB0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBwYXJhbXM7XG4gICAgdGhpcy5jdXJyZW50ID0gc3RhcnQ7XG4gIH1cblxuICAvLyBDYWxscywgbGlzdHMgYW5kIGRpY3Rpb25hcmllcyBzaGFyZSBzZXBhcmF0b3IgYW5kIHNwcmVhZCBzeW50YXguXG4gIHByaXZhdGUgZW50cmllcyhjbG9zZTogVG9rZW5JZCwgbWVzc2FnZTogc3RyaW5nKTogRXhwci5FeHByW10ge1xuICAgIGNvbnN0IHZhbHVlczogRXhwci5FeHByW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gY2xvc2UpIHtcbiAgICAgIGRvIHtcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkRvdERvdERvdCkpIHtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TcHJlYWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSBpZiAoY2xvc2UgPT09IFRva2VuVHlwZS5SaWdodEJyYWNlKSB7XG4gICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5wcm9wZXJ0eUtleSgpO1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5tYXRjaChUb2tlblR5cGUuQ29sb24pID8gdGhpcy5leHByZXNzaW9uKCkgOiBuZXcgRXhwci5WYXJpYWJsZShrZXksIGtleS5saW5lKTtcbiAgICAgICAgICB2YWx1ZXMucHVzaChuZXcgRXhwci5TZXQobnVsbCwgbmV3IEV4cHIuS2V5KGtleSwga2V5LmxpbmUpLCB2YWx1ZSwga2V5LmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXhwcmVzc2lvbigpKTtcbiAgICAgIH0gd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbW1hKSk7XG4gICAgfVxuICAgIHRoaXMuY29uc3VtZShjbG9zZSwgbWVzc2FnZSk7XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlOYW1lKCkge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5wZWVrKCk7XG4gICAgLy8gVGhlIHN5bWJvbGljICYmIGFuZCB8fCB0b2tlbnMgc2hhcmUgSURzIHdpdGgga2V5d29yZCBhbGlhc2VzLlxuICAgIHJldHVybiB0b2tlbi50eXBlID09PSBUb2tlblR5cGUuSWRlbnRpZmllciB8fCAodG9rZW4udHlwZSA+PSBUb2tlblR5cGUuQW5kICYmIHRva2VuLmxpdGVyYWwgIT0gbnVsbCk7XG4gIH1cblxuICBwcml2YXRlIHByaW1hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMuYWR2YW5jZSgpO1xuICAgIGNvbnN0IGxpbmUgPSB0b2tlbi5saW5lO1xuICAgIHN3aXRjaCAodG9rZW4udHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuRmFsc2U6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKGZhbHNlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRydWU6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRydWUsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVsbDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwobnVsbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5VbmRlZmluZWQ6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHVuZGVmaW5lZCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdW1iZXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdHJpbmc6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGVtcGxhdGU6IHJldHVybiBuZXcgRXhwci5UZW1wbGF0ZSh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLklkZW50aWZpZXI6XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5BcnJvdykpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKFt0b2tlbl0sIHRoaXMuZXhwcmVzc2lvbigpLCBsaW5lKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLlZhcmlhYmxlKHRva2VuLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRQYXJlbjoge1xuICAgICAgICBjb25zdCBwYXJhbXMgPSB0aGlzLmFycm93UGFyYW1zKCk7XG4gICAgICAgIGlmIChwYXJhbXMpIHJldHVybiBuZXcgRXhwci5BcnJvd0Z1bmN0aW9uKHBhcmFtcywgdGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgICAgY29uc3QgZXhwciA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBleHByZXNzaW9uJyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5Hcm91cGluZyhleHByLCBleHByLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNlOiByZXR1cm4gdGhpcy5kaWN0aW9uYXJ5KCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2tldDoge1xuICAgICAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFycmF5Jyk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5MaXN0KHZhbHVlcywgdmFsdWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5Wb2lkOiByZXR1cm4gbmV3IEV4cHIuVm9pZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuRGVidWc6IHJldHVybiBuZXcgRXhwci5EZWJ1Zyh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgZGVmYXVsdDogcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OLCB0b2tlbiwgeyB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkaWN0aW9uYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgbGluZSA9IHRoaXMucHJldmlvdXMoKS5saW5lO1xuICAgIGNvbnN0IHByb3BlcnRpZXMgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0QnJhY2UsICdFeHBlY3RlZCBcIn1cIiBhZnRlciBvYmplY3QnKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuRGljdGlvbmFyeShwcm9wZXJ0aWVzLCBwcm9wZXJ0aWVzLmxlbmd0aCA/IGxpbmUgOiB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5S2V5KCk6IFRva2VuIHtcbiAgICBjb25zdCBrZXkgPSB0aGlzLnBlZWsoKTtcbiAgICBjb25zdCBuYW1lZCA9IHRoaXMucHJvcGVydHlOYW1lKCkgJiYgdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50ICsgMV0udHlwZSA9PT0gVG9rZW5UeXBlLkNvbG9uO1xuICAgIGlmICghbmFtZWQgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5JZGVudGlmaWVyICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuU3RyaW5nICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuTnVtYmVyKSB7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSwga2V5LCB7IHRva2VuOiBrZXkubGV4ZW1lIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IFVORVhQRUNURURfRU9GLCBVTlRFUk1JTkFURURfQ09NTUVOVCwgVU5URVJNSU5BVEVEX1NUUklORyB9IGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgdHlwZSBLYXNwZXJFcnJvck9wdGlvbnMgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuXG4vLyBFbmQgb2Zmc2V0IGFmdGVyIGEgY29tbWVudCBzdGFydGluZyBhdCB0aGUgc2xhc2gsIHplcm8gZm9yIGRpdmlzaW9uLFxuLy8gb3IgLTEgZm9yIGFuIHVudGVybWluYXRlZCBibG9jay4gTGluZSBjb21tZW50cyBjYW4gZW5kIGF0IEVPRi5cbmV4cG9ydCBmdW5jdGlvbiBjb21tZW50RW5kKHRleHQ6IHN0cmluZywgc2xhc2g6IG51bWJlcikge1xuICBjb25zdCBraW5kID0gdGV4dFtzbGFzaCArIDFdO1xuICBpZiAoa2luZCAhPT0gXCIvXCIgJiYga2luZCAhPT0gXCIqXCIpIHJldHVybiAwO1xuICBjb25zdCBsaW5lID0ga2luZCA9PT0gXCIvXCI7XG4gIGNvbnN0IGVuZCA9IHRleHQuaW5kZXhPZihsaW5lID8gXCJcXG5cIiA6IFwiKi9cIiwgc2xhc2ggKyAyKTtcbiAgcmV0dXJuIGVuZCA8IDAgPyAobGluZSA/IHRleHQubGVuZ3RoIDogLTEpIDogZW5kICsgKGxpbmUgPyAxIDogMik7XG59XG5cbi8vIHN0YXJ0IHBvaW50cyBqdXN0IHBhc3QgdGhlIG9wZW5lci4gQ291bnQgaW5kaXZpZHVhbCBvYmplY3QgYnJhY2VzLCBpZ25vcmluZ1xuLy8gZGVsaW1pdGVycyBpbnNpZGUgdGhlIHN0cmluZyBhbmQgY29tbWVudCBmb3JtcyBhY2NlcHRlZCBieSBTY2FubmVyLlxuZXhwb3J0IGZ1bmN0aW9uIGludGVycG9sYXRpb25FbmQodGV4dDogc3RyaW5nLCBzdGFydDogbnVtYmVyLCByYXc/OiBLYXNwZXJFcnJvck9wdGlvbnMpIHtcbiAgbGV0IGRlcHRoID0gMCwgcXVvdGUgPSBcIlwiO1xuICBmb3IgKGxldCBpID0gc3RhcnQ7IGkgPCB0ZXh0Lmxlbmd0aDsgaSsrKSB7XG4gICAgbGV0IGMgPSB0ZXh0W2ldO1xuICAgIGlmIChyYXcgJiYgYyA9PT0gXCImXCIpIHtcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImcXVvdDtcIiwgaSkpIGMgPSAnXCInO1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZhcG9zO1wiLCBpKSkgYyA9IFwiJ1wiO1xuICAgIH1cbiAgICBpZiAocXVvdGUpIHtcbiAgICAgIGlmIChjID09PSBxdW90ZSkgcXVvdGUgPSBcIlwiO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gJ1wiJyB8fCBjID09PSBcIidcIiB8fCBjID09PSBcImBcIikgcXVvdGUgPSBjO1xuICAgIGVsc2UgaWYgKGMgPT09IFwie1wiKSBkZXB0aCsrO1xuICAgIGVsc2UgaWYgKGMgPT09IFwifVwiKSB7XG4gICAgICBpZiAoZGVwdGgpIGRlcHRoLS07XG4gICAgICBlbHNlIGlmICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiIHx8IHRleHRbaSArIDFdID09PSBcIn1cIikgcmV0dXJuIGk7XG4gICAgfSBlbHNlIGlmIChjID09PSBcIi9cIikge1xuICAgICAgY29uc3QgZW5kID0gY29tbWVudEVuZCh0ZXh0LCBpKTtcbiAgICAgIGlmIChlbmQgPCAwKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCByYXcpO1xuICAgICAgaWYgKGVuZCkgaSA9IGVuZCAtIDE7XG4gICAgfVxuICB9XG4gIGlmIChxdW90ZSkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IHF1b3RlIH0sIHJhdyk7XG4gIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogXCJVbmNsb3NlZCBpbnRlcnBvbGF0aW9uXCIgfSwgcmF3KTtcbn1cbiIsImV4cG9ydCBjb25zdCBkZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjb2RlID49IDQ4ICYmIGNvZGUgPD0gNTc7XG59XG5cbi8vIEFTQ0lJIGxldHRlcnMsIGRvbGxhciBzaWduIGFuZCB1bmRlcnNjb3JlIGFyZSB2YWxpZCBpZGVudGlmaWVyIHN0YXJ0cy5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gKGNvZGUgPj0gOTcgJiYgY29kZSA8PSAxMjIpIHx8IChjb2RlID49IDY1ICYmIGNvZGUgPD0gOTApIHx8IGNvZGUgPT09IDM2IHx8IGNvZGUgPT09IDk1O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNvZGUpIHx8IGlzRGlnaXQoY29kZSk7XG59XG4iLCJpbXBvcnQgeyBpc0FscGhhLCBpc0FscGhhTnVtZXJpYywgaXNEaWdpdCB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjb21tZW50RW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gSW5kZXggY2hpbGRyZW4gYnkgY2hhcmFjdGVyIGNvZGUuIEEgbGVhZiBoYXMgbGVuZ3RoIHplcm8uXG5pbnRlcmZhY2UgT3BlcmF0b3IgZXh0ZW5kcyBBcnJheTxPcGVyYXRvcj4ge1xuICB0eXBlPzogVG9rZW5JZDtcbn1cblxuLy8gRWFjaCBwcmVmaXggb2YgYSBtdWx0aS1jaGFyYWN0ZXIgb3BlcmF0b3IgaXMgaXRzZWxmIGEgdmFsaWQgdG9rZW4uXG4vLyBCdWlsZCBhIHByZWZpeCB0cmVlIG9uY2UgdG8gbWF0Y2ggdGhlIGxvbmdlc3Qgc3BlbGxpbmcgd2l0aG91dCBtYWtpbmdcbi8vIHRlbXBvcmFyeSBzdWJzdHJpbmdzIG9uIGVhY2ggc2Nhbi5cbmZ1bmN0aW9uIGxvb2t1cFRhYmxlcygpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuSWQ+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgY29uc3Qgcm9vdDogT3BlcmF0b3IgPSBbXTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWUsICwgLi4uc3ltYm9sc10sIGluZGV4KSA9PiB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBub2RlID0gbm9kZVtjaGFyLmNoYXJDb2RlQXQoMCldID8/PSBbXTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHsgd29yZHM6IHdvcmRzLCBvcGVyYXRvcnM6IHJvb3QgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuLy8gU3RpY2t5IG1hdGNoaW5nIHN0YXJ0cyBhdCB0aGUgZGlnaXQgYWxyZWFkeSByZWNvZ25pemVkIGJ5IHRoZSBzY2FubmVyLlxuLy8gS2VlcCB0aGUgZnVsbCBzcGVsbGluZywgaW5jbHVkaW5nIGFueSBpbmNvbXBsZXRlIGV4cG9uZW50LCBpbiBvbmUgdG9rZW4uXG5jb25zdCBudW1iZXIgPSAvXFxkKyg/OlxcLlxcZCspPyg/OltlRV1bKy1dP1xcZCopPy95O1xuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBTb3VyY2UgZnJvbSB0aGUgbW9zdCByZWNlbnQgc2Nhbi4gKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogVG9rZW5zIGVtaXR0ZWQgc28gZmFyLCBpbmNsdWRpbmcgYSBwYXJ0aWFsIHJlc3VsdCBpZiBzY2FubmluZyBmYWlscy4gKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IHRva2VuczogVG9rZW5bXSA9IFtdO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIC8vIENvbHVtbnMgY291bnQgZnJvbSB0aGUgbW9zdCByZWNlbnQgbmV3bGluZSB0byB0aGUgZW5kIG9mIGVhY2ggdG9rZW4uXG4gICAgbGV0IGN1cnJlbnQgPSAwLCBsaW5lID0gMSwgbGluZVN0YXJ0ID0gMDtcblxuICAgIHdoaWxlIChjdXJyZW50IDwgc291cmNlLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBjdXJyZW50O1xuICAgICAgY29uc3QgY2hhciA9IHNvdXJjZVtjdXJyZW50KytdO1xuICAgICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgICAgbGluZSsrO1xuICAgICAgICBsaW5lU3RhcnQgPSBjdXJyZW50O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcdFwiIHx8IGNoYXIgPT09IFwiXFxyXCIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBjb2RlID0gc291cmNlLmNoYXJDb2RlQXQoc3RhcnQpO1xuICAgICAgY29uc3QgY29tbWVudCA9IGNoYXIgPT09IFwiL1wiICYmIGNvbW1lbnRFbmQoc291cmNlLCBzdGFydCk7XG4gICAgICBsZXQgdHlwZTogVG9rZW5JZCwgdGV4dDogc3RyaW5nLCBsaXRlcmFsOiBzdHJpbmcgfCBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICAgIGlmIChjb21tZW50IHx8IGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHtcbiAgICAgICAgLy8gT25seSBzdHJpbmdzIGFuZCBjb21tZW50cyBjYW4gc3BhbiBsaW5lcy4gQSBtaXNzaW5nIHRlcm1pbmF0b3JcbiAgICAgICAgLy8gc3RpbGwgYWR2YW5jZXMgdG8gRU9GIHNvIHRoZSBkaWFnbm9zdGljIGhhcyB0aGUgcmlnaHQgbG9jYXRpb24uXG4gICAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnQgfHwgc291cmNlLmluZGV4T2YoY2hhciwgY3VycmVudCk7XG4gICAgICAgIHdoaWxlIChjdXJyZW50IDwgKGVuZCA8IDAgPyBzb3VyY2UubGVuZ3RoIDogZW5kKSkge1xuICAgICAgICAgIGlmIChzb3VyY2VbY3VycmVudCsrXSA9PT0gXCJcXG5cIikge1xuICAgICAgICAgICAgbGluZSsrO1xuICAgICAgICAgICAgbGluZVN0YXJ0ID0gY3VycmVudDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGVuZCA8IDApIHtcbiAgICAgICAgICBjb25zdCBsb2NhdGlvbiA9IHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfTtcbiAgICAgICAgICBpZiAoY29tbWVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCBsb2NhdGlvbik7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogY2hhciB9LCBsb2NhdGlvbik7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbW1lbnQpIGNvbnRpbnVlO1xuICAgICAgICB0eXBlID0gY2hhciA9PT0gXCJgXCIgPyBUb2tlblR5cGUuVGVtcGxhdGUgOiBUb2tlblR5cGUuU3RyaW5nO1xuICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgICBsaXRlcmFsID0gdGV4dC5zbGljZSgxLCAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzQWxwaGEoY29kZSkpIHtcbiAgICAgICAgd2hpbGUgKGlzQWxwaGFOdW1lcmljKHNvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjb2RlKSkge1xuICAgICAgICBudW1iZXIubGFzdEluZGV4ID0gc3RhcnQ7XG4gICAgICAgIG51bWJlci50ZXN0KHNvdXJjZSk7XG4gICAgICAgIGN1cnJlbnQgPSBudW1iZXIubGFzdEluZGV4O1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NvZGVdO1xuICAgICAgICBpZiAoIW9wKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIsIHsgY2hhcjogY2hhciB9LFxuICAgICAgICAgICAgeyBzb3VyY2U6IHNvdXJjZSwgbGluZTogbGluZSwgY29sOiBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSB9KTtcbiAgICAgICAgfVxuICAgICAgICB3aGlsZSAob3AubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgbG9uZ2VyID0gb3Bbc291cmNlLmNoYXJDb2RlQXQoY3VycmVudCldO1xuICAgICAgICAgIGlmICghbG9uZ2VyKSBicmVhaztcbiAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgb3AgPSBsb25nZXI7XG4gICAgICAgIH1cbiAgICAgICAgdHlwZSA9IG9wLnR5cGU7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKHR5cGUsIHRleHQsIGxpdGVyYWwsIGxpbmUsIGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxKSk7XG4gICAgfVxuICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCBsaW5lLCAwKSk7XG4gICAgcmV0dXJuIHRva2VucztcbiAgfVxufVxuIiwiLy8gVjggbWF5IGtlZXAgZXZlcnkgcmVjZWl2ZXIgb24gdGhlIGNhbGwgc3RhY2sgcmVhY2hhYmxlIHZpYSBzaWduYWwucmVhc29uLlxuLy8gUmVzb2x2ZSB0aGUgbGF6eSBzdGFjayBiZWZvcmUgc2hhcmluZyBhIGZyZXNoIGNhbmNlbGxhdGlvbiB3aXRoIGxpc3RlbmVycy5cbmV4cG9ydCBmdW5jdGlvbiBhYm9ydE93bmVyKG93bmVyPzogQWJvcnRDb250cm9sbGVyKSB7XG4gIGlmICghb3duZXIpIHJldHVybjtcbiAgY29uc3QgcmVhc29uID0gbmV3IERPTUV4Y2VwdGlvbihcIk9wZXJhdGlvbiBhYm9ydGVkXCIsIFwiQWJvcnRFcnJvclwiKTtcbiAgdHJ5IHsgdm9pZCByZWFzb24uc3RhY2s7IH0gY2F0Y2ggeyAvKiBjdXN0b20gc3RhY2sgZm9ybWF0dGVyICovIH1cbiAgb3duZXIuYWJvcnQocmVhc29uKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9uQWJvcnQoc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCwgc3RvcDogKCkgPT4gdm9pZCkge1xuICBpZiAoc2lnbmFsPy5hYm9ydGVkKSBzdG9wKCk7XG4gIGVsc2Ugc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xufVxuIiwiLy8vIDxyZWZlcmVuY2UgbGliPVwiZXMyMDIxLndlYWtyZWZcIiAvPlxuXG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuXG5leHBvcnQgdHlwZSBFcnJvclBoYXNlID0gJ3JlbmRlcicgfCAnd2F0Y2hlcicgfCAnZXZlbnQnO1xuXG5leHBvcnQgdHlwZSBFcnJvckhhbmRsZXJGbiA9IChcbiAgZXJyb3I6IEVycm9yLFxuICBjb250ZXh0OiB7IGNvbXBvbmVudD86IGFueTsgcGhhc2U6IEVycm9yUGhhc2UgfVxuKSA9PiB2b2lkO1xuXG5sZXQgZ2xvYmFsSGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCBudWxsID0gbnVsbDtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldEVycm9ySGFuZGxlcihoYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICBnbG9iYWxIYW5kbGVyID0gaGFuZGxlciA/PyBudWxsO1xufVxuXG4vLyBUaHJvd24gdmFsdWVzIG1heSBsYWNrIGEgcHJvdG90eXBlIG9yIHRocm93IGR1cmluZyBjb252ZXJzaW9uLlxuZnVuY3Rpb24gbm9ybWFsaXplKGVycm9yOiB1bmtub3duKSB7XG4gIHRyeSB7IHJldHVybiBlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IgOiBuZXcgRXJyb3IoU3RyaW5nKGVycm9yKSk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gbmV3IEVycm9yKFwiVW5rbm93biBlcnJvclwiKTsgfVxufVxuXG50eXBlIFJlcG9ydCA9IChlcnJvcjogdW5rbm93bikgPT4gdm9pZDtcbi8vIENvbnN1bWVycyB0YXJnZXRpbmcgRVMyMDIwIG5lZWQgbm8gYW1iaWVudCBXZWFrUmVmIGRlY2xhcmF0aW9uLlxudHlwZSBSZWZlcmVuY2U8VD4gPSB7IGRlcmVmKCk6IFQgfCB1bmRlZmluZWQgfTtcbmNvbnN0IGhhbmRsZXJzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgV2Vha01hcDxSZWZlcmVuY2U8b2JqZWN0PiwgUmVwb3J0Pj4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHdlYWs8VCBleHRlbmRzIG9iamVjdD4ob3duZXI6IFQpOiBSZWZlcmVuY2U8VD4gfCBmYWxzZSB7XG4gIHJldHVybiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihvd25lcik7XG59XG5cbi8vIEEgcGVuZGluZyBwcm9taXNlIGNhbiBvdXRsaXZlIGFuIGVudGlyZSBhcHAuIEtlZXAgdGhlIHJlcG9ydGVyIGFsaXZlIG9ubHlcbi8vIHdoaWxlIGJvdGggaXRzIG93bmVyIGFuZCB0aGlzIHBhcnRpY3VsYXIgcHJvbWlzZSByZWFjdGlvbiBhcmUgcmVhY2hhYmxlLlxuZnVuY3Rpb24gcmVqZWN0KHJlZjogUmVmZXJlbmNlPG9iamVjdD4sIGVycm9yOiB1bmtub3duKSB7XG4gIGNvbnN0IG93bmVyID0gcmVmLmRlcmVmKCk7XG4gIGlmIChvd25lcikgaGFuZGxlcnMuZ2V0KG93bmVyKT8uZ2V0KHJlZik/LihlcnJvcik7XG59XG5cbi8vIEtlZXAgYXdhaXQgaW4gaXRzIG93biBmcmFtZSBzbyBhIHN1c3BlbmRlZCBjb250aW51YXRpb24gY2Fubm90IHJldGFpbiB0aGVcbi8vIG93bmVyLiBOYXRpdmUgYXNzaW1pbGF0aW9uIGFsc28gaGFuZGxlcyB0aGVuYWJsZXMgd2l0aG91dCByZWFkaW5nIHRoZW4gdHdpY2UuXG5hc3luYyBmdW5jdGlvbiBzZXR0bGUocmVzdWx0OiB1bmtub3duLCByZXBvcnQ6IFJlcG9ydCkge1xuICB0cnkgeyBhd2FpdCByZXN1bHQ7IH0gY2F0Y2ggKGVycm9yKSB7IHJlcG9ydChlcnJvcik7IH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyRmFpbHVyZShvd25lcjogb2JqZWN0IHwgdW5kZWZpbmVkLCBlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZVJlc3VsdChyZXN1bHQ6IHVua25vd24sIG93bmVyPzogb2JqZWN0LCByZXBvcnQ/OiBSZXBvcnQpIHtcbiAgaWYgKCFyZXN1bHQgfHwgKHR5cGVvZiByZXN1bHQgIT09IFwib2JqZWN0XCIgJiYgdHlwZW9mIHJlc3VsdCAhPT0gXCJmdW5jdGlvblwiKSkgcmV0dXJuO1xuICAvLyBBdm9pZCBzY2hlZHVsaW5nIHdvcmsgZm9yIHN5bmNocm9ub3VzIG9iamVjdCByZXN1bHRzLiBGb3IgYSBjdXN0b21cbiAgLy8gdGhlbmFibGUsIHJlYWQgdGhlIG1ldGhvZCBvbmNlIGFuZCBrZWVwIG9ubHkgaXRzIGFkb3B0ZWQgcHJvbWlzZS5cbiAgdHJ5IHtcbiAgICBpZiAoIShyZXN1bHQgaW5zdGFuY2VvZiBQcm9taXNlKSkge1xuICAgICAgY29uc3QgdGhlbiA9IChyZXN1bHQgYXMgUHJvbWlzZUxpa2U8dW5rbm93bj4pLnRoZW47XG4gICAgICBpZiAodHlwZW9mIHRoZW4gIT09IFwiZnVuY3Rpb25cIikgcmV0dXJuO1xuICAgICAgcmVzdWx0ID0gUHJvbWlzZS5yZXNvbHZlKHsgdGhlbjogRnVuY3Rpb24ucHJvdG90eXBlLmJpbmQuY2FsbCh0aGVuLCByZXN1bHQpIH0pO1xuICAgIH1cbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICByZXN1bHQgPSBQcm9taXNlLnJlamVjdChlcnJvcik7XG4gIH1cbiAgcmVwb3J0ID8/PSByZW5kZXJGYWlsdXJlLmJpbmQobnVsbCwgb3duZXIpO1xuICBjb25zdCByZWYgPSBvd25lciAmJiB3ZWFrKG93bmVyKTtcbiAgaWYgKHJlZikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHBlbmRpbmcuc2V0KHJlZiwgcmVwb3J0KTtcbiAgICAvLyBBIGNsb3N1cmUgaGVyZSBjYW4gY2FwdHVyZSBvd25lciBhZnRlciBtaW5pZmllciBpbmxpbmluZy5cbiAgICByZXBvcnQgPSByZWplY3QuYmluZChudWxsLCByZWYpO1xuICB9XG4gIHZvaWQgc2V0dGxlKHJlc3VsdCwgcmVwb3J0KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJ1blRhc2soaW5zdGFuY2U6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgdGFzazogKCgpID0+IHZvaWQpIHwgXCJvbkNoYW5nZXNcIiB8IFwib25SZW5kZXJcIiB8IFwib25EZXN0cm95XCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBub3JtYWxpemUoZXJyb3IpO1xuICBjb25zdCBsb2cgPSAoKSA9PiB7XG4gICAgdHJ5IHsgY29uc29sZS5lcnJvcihgW0thc3Blcl0gRXJyb3IgZHVyaW5nICR7cGhhc2V9OmAsIGVycik7IH1cbiAgICBjYXRjaCB7IC8qIGEgYnJva2VuIGxvZ2dlciBtdXN0IG5vdCBpbnRlcnJ1cHQgb3RoZXIgYXBwbGljYXRpb25zICovIH1cbiAgfTtcbiAgY29uc3QgZmFsbGJhY2sgPSAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgICAgIGlmIChoYW5kbGVyKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChoYW5kbGVyKGVyciwgeyBjb21wb25lbnQ6IGNvbXBvbmVudCwgcGhhc2U6IHBoYXNlIH0pLCBjb21wb25lbnQsIGxvZyk7XG4gICAgfSBjYXRjaCB7IC8qIGxvZyB0aGUgb3JpZ2luYWwgZmFpbHVyZSAqLyB9XG4gICAgbG9nKCk7XG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSBjb21wb25lbnQ/Lm9uRXJyb3I7XG4gICAgaWYgKHR5cGVvZiBsb2NhbCA9PT0gXCJmdW5jdGlvblwiKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChSZWZsZWN0LmFwcGx5KGxvY2FsLCBjb21wb25lbnQsIFtlcnIsIHBoYXNlXSksIGNvbXBvbmVudCwgZmFsbGJhY2spO1xuICB9IGNhdGNoIHsgLyogdHJ5IHRoZSBhcHBsaWNhdGlvbiBoYW5kbGVyICovIH1cbiAgZmFsbGJhY2soKTtcbn1cbiIsImltcG9ydCB7IG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgTGlzdGVuZXIgPSAoKSA9PiB2b2lkO1xuLy8gVGhlIHNhbWUgY2FsbGFibGUgb3ducyBpdHMgcmVhZCBjdXJzb3IsIGRlcGVuZGVuY2llcyBhbmQgcXVldWUgZW50cnkuXG50eXBlIFN1YnNjcmliZXIgPSBMaXN0ZW5lciAmIHtcbiAgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT47XG4gIC8vIFVuZGVmaW5lZCBtZWFucyBpZGxlLiBOdWxsIHF1ZXVlcyBhIHJ1biB3aXRoIG5vIGluY29taW5nIHdyaXRlLlxuICBjYXVzZT86IFdyaXRlIHwgbnVsbDtcbiAgY3Vyc29yPzogbnVtYmVyO1xuICBkZXBzPzogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZD86IGJvb2xlYW47XG4gIHJ1bm5pbmc/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxuLy8gVGhlIGZpcnN0IHRyYWNrZWQgcmVhZCBhbHdheXMgaW5zdGFsbHMgYSBwcml2YXRlIGxpc3QuIEJpbmRpbmdzIHRoYXRcbi8vIHJlYWQgb25seSBwbGFpbiB2YWx1ZXMgbmV2ZXIgbmVlZCB0byBhbGxvY2F0ZSBhIGRlcGVuZGVuY3kgYXJyYXkuXG5jb25zdCBlbXB0eURlcGVuZGVuY2llczogU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoRGVwdGggPSAwO1xubGV0IGZsdXNoaW5nID0gZmFsc2U7XG5jb25zdCBjb21wdXRlZFF1ZXVlOiBDb21wdXRlZFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBnZW5lcmF0aW9uID0gMTtcbmxldCBtYXJrSW5kZXggPSAwO1xuLy8gTm9uemVybyB3aGlsZSByZWZyZXNoaW5nIGRlcml2ZWQgY2FsbGJhY2tzLiBOZXN0ZWQgcmVhZHMgcHVsbCBpbW1lZGlhdGVseS5cbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhbmVzdGluZykgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGxpbms6IFdyaXRlID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoIWNhdXNlIHx8IGRlc3RpbmF0aW9ucz8udGFyZ2V0ID09PSB0YXJnZXQgfHwgZGVzdGluYXRpb25zPy5vdGhlcnM/Lmhhcyh0YXJnZXQpKSByZXR1cm4gbGluaztcbiAgcnVucyA/Pz0gbmV3IE1hcCgpO1xuICBjb25zdCBoaXN0b3J5ID0gcnVucy5nZXQodGFyZ2V0KSA/PyAwO1xuICAvLyBPbmx5IGNoZWNrIGFuY2VzdHJ5IG9uY2UgYSBzaWduYWwgaXMgd3JpdHRlbiBmcmVxdWVudGx5IGluIHRoaXMgZmx1c2guXG4gIGlmICh0eXBlb2YgaGlzdG9yeSA9PT0gXCJudW1iZXJcIikge1xuICAgIHJ1bnMuc2V0KHRhcmdldCwgaGlzdG9yeSA8IDk5ID8gaGlzdG9yeSArIDEgOiBuZXcgV2Vha1NldCgpKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBmaXJzdCA9IGZpcnN0V3JpdGUodGFyZ2V0LCBjYXVzZSwgaGlzdG9yeSk7XG4gICAgaWYgKGZpcnN0ICYmIChmaXJzdC5yZXBsYXlzID0gKGZpcnN0LnJlcGxheXMgPz8gMCkgKyAxKSA+PSAxMDApIHtcbiAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgc2lnbmFsIHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICB9XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBCb3RoIGFuIGVmZmVjdCBhbmQgdGhlIG9ic2VydmVyIGJlaGluZCBhIGNvbXB1dGVkIG93biB0aGVpciBxdWV1ZWQgd3JpdGUuXG4vLyBDbGVhciBpdCBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzdWJzZXF1ZW50IGNoYW5nZSBjYW4gZW5xdWV1ZSBhbm90aGVyIHJ1bi5cbmZ1bmN0aW9uIGRpc3BhdGNoKHJ1bjogU3Vic2NyaWJlcikge1xuICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICBjYXVzZSA9IHJ1bi5jYXVzZSE7XG4gIHJ1bi5jYXVzZSA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcnVuKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgfVxufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoRGVwdGggfHwgZmx1c2hpbmcpIHJldHVybjtcbiAgZmx1c2hpbmcgPSB0cnVlO1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgbGV0IGVmZmVjdEluZGV4ID0gMCwgaW5kZXggPSAwO1xuICB0cnkge1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIENvbXB1dGVkU2lnbmFsLnNldHRsZSgpO1xuICAgICAgaWYgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgZGlzcGF0Y2goZWZmZWN0c1tlZmZlY3RJbmRleCsrXSk7XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgZWZmZWN0cy5sZW5ndGggPSBub3RpZmljYXRpb25zLmxlbmd0aCA9IDA7XG4gICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgIGZsdXNoaW5nID0gZmFsc2U7XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHtcbiAgICBjb25zdCB7IGVycm9yIH0gPSBmYWlsdXJlO1xuICAgIGZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbn1cblxuZnVuY3Rpb24gd2F0Y2hlckVycm9yKGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIik7XG59XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2lnbmFsT3B0aW9ucyB7XG4gIHNpZ25hbD86IEFib3J0U2lnbmFsO1xufVxuXG5leHBvcnQgY2xhc3MgU2lnbmFsPFQ+IHtcbiAgcHJvdGVjdGVkIF92YWx1ZTogVDtcbiAgcHJpdmF0ZSBzdWJzY3JpYmVyczogTWFwPFN1YnNjcmliZXIsIG51bWJlcj4gfCB1bmRlZmluZWQgPSB1bmRlZmluZWQ7XG4gIHByaXZhdGUgd2F0Y2hlcnM/OiBTZXQ8V2F0Y2hlcjxUPj47XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbFZhbHVlOiBUKSB7XG4gICAgdGhpcy5fdmFsdWUgPSBpbml0aWFsVmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgdHJhY2soKSB7XG4gICAgY29uc3Qgb2JzZXJ2ZXIgPSBhY3RpdmVFZmZlY3Q7XG4gICAgaWYgKCFvYnNlcnZlciB8fCBvYnNlcnZlci5zdG9wcGVkKSByZXR1cm47XG4gICAgLy8gTW9zdCBydW5zIHJlYWQgdGhlIHNhbWUgc2lnbmFscyBpbiBvcmRlci4gS2VlcCB0aGF0IHByZWZpeCBzdWJzY3JpYmVkXG4gICAgLy8gYW5kIG9ubHkgcmVwbGFjZSB0aGUgdGFpbCB3aGVuIGEgYnJhbmNoIGNoYW5nZXMuXG4gICAgaWYgKG9ic2VydmVyLmRlcHNbb2JzZXJ2ZXIuY3Vyc29yXSAhPT0gdGhpcykge1xuICAgICAgY29uc3QgaW5kZXggPSB0aGlzLnN1YnNjcmliZXJzPy5nZXQob2JzZXJ2ZXIpO1xuICAgICAgaWYgKGluZGV4ICE9PSB1bmRlZmluZWQgJiYgaW5kZXggPCBvYnNlcnZlci5jdXJzb3IpIHJldHVybjtcbiAgICAgIC8vIEEgc2luZ2xlIGRlcGVuZGVuY3kgaXMgY29tbW9uLiBTdGFydCB3aXRoIG9uZSBzbG90IGFuZCByZXVzZSB0aGVcbiAgICAgIC8vIHNhbWUgYXJyYXkgd2hlbiBsYXRlciBydW5zIGNoYW5nZSB0aGUgZmlyc3QgZGVwZW5kZW5jeS5cbiAgICAgIGlmICghb2JzZXJ2ZXIuZGVwcy5sZW5ndGgpIG9ic2VydmVyLmRlcHMgPSBbdGhpc107XG4gICAgICBlbHNlIHtcbiAgICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICAgICAgb2JzZXJ2ZXIuZGVwcy5wdXNoKHRoaXMpO1xuICAgICAgfVxuICAgICAgKHRoaXMuc3Vic2NyaWJlcnMgPz89IG5ldyBNYXAoKSkuc2V0KG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgICBvYnNlcnZlci5jdXJzb3IrKztcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICB0aGlzLnRyYWNrKCk7XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIG5vdGlmeShtYXJrT25seSA9IGZhbHNlLCBzb3VyY2UgPSBjYXVzZSkge1xuICAgIGlmICghdGhpcy5zdWJzY3JpYmVycykgcmV0dXJuO1xuICAgIGZvciAoY29uc3QgW3N1YiwgaW5kZXhdIG9mIHRoaXMuc3Vic2NyaWJlcnMpIHtcbiAgICAgIC8vIER1cmluZyBldmFsdWF0aW9uIG9ubHkgdGhlIGFscmVhZHktcmVhZCBwcmVmaXggaXMgbGl2ZS4gVGhpcyBhbHNvXG4gICAgICAvLyBhcHBsaWVzIHdoZW4gYSBuZXN0ZWQgb2JzZXJ2ZXIgaXMgcnVubmluZyBvbiBiZWhhbGYgb2YgaXRzIHBhcmVudC5cbiAgICAgIGlmIChpbmRleCA+PSBzdWIuY3Vyc29yKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGl0ZW0gPSBzdWIuZGVyaXZlZDtcbiAgICAgIGlmIChtYXJrT25seSkge1xuICAgICAgICBpZiAoIWl0ZW0gfHwgaXRlbS5tYXJrZWQgPT09IGdlbmVyYXRpb24pIGNvbnRpbnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgaWYgKGlzUXVldWVkKHN1YikpIGNvbnRpbnVlO1xuICAgICAgICBzdWIuY2F1c2UgPSBzb3VyY2U7XG4gICAgICB9XG4gICAgICBpZiAoaXRlbSkge1xuICAgICAgICBpdGVtLm1hcmtlZCA9IGdlbmVyYXRpb247XG4gICAgICAgIGNvbXB1dGVkUXVldWUucHVzaChpdGVtKTtcbiAgICAgIH0gZWxzZSBlZmZlY3RzLnB1c2goc3ViKTtcbiAgICB9XG4gIH1cblxuICBzZXQgdmFsdWUobmV3VmFsdWU6IFQpIHtcbiAgICBpZiAodGhpcy5fdmFsdWUgIT09IG5ld1ZhbHVlKSB7XG4gICAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMgJiYgIXRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgbGV0IHNvdXJjZSA9IGNhdXNlO1xuICAgICAgaWYgKHRoaXMud3JpdGFibGUpIHtcbiAgICAgICAgaWYgKGFjdGl2ZUVmZmVjdD8uZGVyaXZlZCAmJiAodGhpcy5zdWJzY3JpYmVycz8uZ2V0KGFjdGl2ZUVmZmVjdCkgPz8gSW5maW5pdHkpIDwgYWN0aXZlRWZmZWN0LmN1cnNvcikge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgfVxuICAgICAgICBzb3VyY2UgPSB0cmFjZVdyaXRlKHRoaXMpO1xuICAgICAgICBpZiAoIXNvdXJjZSAmJiB0aGlzLndhdGNoZXJzKSBzb3VyY2UgPSB7IHRhcmdldDogdGhpcywgcGFyZW50OiBudWxsIH07XG4gICAgICB9XG4gICAgICBjb25zdCBvbGRWYWx1ZSA9IHRoaXMuX3ZhbHVlO1xuICAgICAgdGhpcy5fdmFsdWUgPSBuZXdWYWx1ZTtcbiAgICAgIHRoaXMubm90aWZ5KGZhbHNlLCBzb3VyY2UpO1xuICAgICAgaWYgKHRoaXMud2F0Y2hlcnMpIGZvciAoY29uc3QgZm4gb2YgdGhpcy53YXRjaGVycykge1xuICAgICAgICBub3RpZmljYXRpb25zLnB1c2goKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IGxvb3AgPSBibG9ja2VkPy5nZXQoZm4pO1xuICAgICAgICAgIGlmIChsb29wICYmIGZpcnN0V3JpdGUobG9vcC50YXJnZXQsIHNvdXJjZSkgPT09IGxvb3ApIHJldHVybjtcbiAgICAgICAgICB3YXRjaGVyID0gZm47XG4gICAgICAgICAgZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGNhdXNlID0gc291cmNlO1xuICAgICAgICAgIGZuKG5ld1ZhbHVlLCBvbGRWYWx1ZSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgZmx1c2goKTtcbiAgICB9XG4gIH1cblxuICBvbkNoYW5nZShmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gICAgLy8gUmV0YWluaW5nIGEgc3RvcHBlZCBoYW5kbGUgbXVzdCBub3QgcGluIHRoZSBzaWduYWwgb3IgY2FsbGJhY2suXG4gICAgLy8gZXNsaW50LWRpc2FibGUtbmV4dC1saW5lIEB0eXBlc2NyaXB0LWVzbGludC9uby10aGlzLWFsaWFzIC0tIGNsZWFyIHRoZSByZWZlcmVuY2Ugb24gc3RvcFxuICAgIGxldCBzb3VyY2U6IHRoaXMgfCB1bmRlZmluZWQgPSB0aGlzO1xuICAgIGNvbnN0IHdhdGNoOiBXYXRjaGVyPFQ+ID0gKHZhbHVlLCBvbGQpID0+IHtcbiAgICAgIC8vIEEgcXVldWVkIHdhdGNoZXIgY2FuIG91dGxpdmUgc3RvcCgpIG9yIHJ1biBiZWZvcmUgaXRzIGFib3J0IGxpc3RlbmVyLlxuICAgICAgaWYgKHNvdXJjZSAmJiAhYWJvcnQ/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoZm4odmFsdWUsIG9sZCksIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICB9O1xuICAgICh0aGlzLndhdGNoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh3YXRjaCk7XG4gICAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICAgIGlmICghc291cmNlKSByZXR1cm47XG4gICAgICBzb3VyY2Uud2F0Y2hlcnMhLmRlbGV0ZSh3YXRjaCk7XG4gICAgICBpZiAoIXNvdXJjZS53YXRjaGVycyEuc2l6ZSkgc291cmNlLndhdGNoZXJzID0gdW5kZWZpbmVkO1xuICAgICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICAgIHNvdXJjZSA9IGZuID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gICAgfTtcbiAgICBvbkFib3J0KGFib3J0LCBzdG9wKTtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuXG4gIHVuc3Vic2NyaWJlKGZuOiBMaXN0ZW5lcikge1xuICAgIGlmICh0aGlzLnN1YnNjcmliZXJzPy5kZWxldGUoZm4pICYmICF0aGlzLnN1YnNjcmliZXJzLnNpemUpIHRoaXMuc3Vic2NyaWJlcnMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiB0cnVlOyB9XG4gIHRvU3RyaW5nKCkgeyByZXR1cm4gU3RyaW5nKHRoaXMudmFsdWUpOyB9XG4gIHBlZWsoKSB7IHJldHVybiB0aGlzLl92YWx1ZTsgfVxufVxuXG5jbGFzcyBDb21wdXRlZFNpZ25hbDxUPiBleHRlbmRzIFNpZ25hbDxUPiB7XG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIGZhbHNlOyB9XG4gIHJ1bjogU3Vic2NyaWJlcjtcbiAgbWFya2VkID0gMDtcbiAgcHJpdmF0ZSBwYXNzPzogbnVtYmVyO1xuICBwcml2YXRlIGZhaWx1cmU/OiB7IGVycm9yOiB1bmtub3duOyBwYXNzOiBudW1iZXIgfTtcblxuICBjb25zdHJ1Y3RvcihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpIHtcbiAgICBzdXBlcih1bmRlZmluZWQgYXMgVCk7XG4gICAgb2JzZXJ2ZShmbiwgb3B0aW9ucz8uc2lnbmFsLCB0aGlzKTtcbiAgfVxuXG4gIGNvbXB1dGUoZm46ICgpID0+IFQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgbmV4dCA9IGZuKCk7XG4gICAgICBpZiAobGltaXQpIHRocm93IGxpbWl0O1xuICAgICAgLy8gQSBjYXVnaHQgcmVjdXJzaXZlIHJlYWQgY2FuIGZlZWQgYSBsb29wIG9mIGZhbGxiYWNrIHZhbHVlcy5cbiAgICAgIC8vIENoZWNrIHRoZSBsaXZlIGdyYXBoIG9ubHkgd2hlbiBhIG5vZGUgd291bGQgcHVibGlzaCB0d2ljZS5cbiAgICAgIGlmICh0aGlzLnBhc3MgPT09IHNldHRsZW1lbnQpIHRoaXMuaW5wdXRzKHRydWUpO1xuICAgICAgdGhpcy5wYXNzID0gc2V0dGxlbWVudDtcbiAgICAgIC8vIEEgZmFpbGVkIHJlYWQgY2FuIHJlY292ZXIgdG8gaXRzIHByZXZpb3VzIHZhbHVlLiBSZXRyeSBkZXBlbmRlbnRzXG4gICAgICAvLyB3aXRob3V0IGZhYnJpY2F0aW5nIGEgdmFsdWUgY2hhbmdlIGZvciB3YXRjaGVycy5cbiAgICAgIGlmICh0aGlzLmZhaWx1cmUgJiYgbmV4dCA9PT0gdGhpcy5fdmFsdWUpIHRoaXMubm90aWZ5KCk7XG4gICAgICB0aGlzLmZhaWx1cmUgPSB1bmRlZmluZWQ7XG4gICAgICBzdXBlci52YWx1ZSA9IG5leHQ7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIFJlZnJlc2ggZXJyb3IgY29uc3VtZXJzIG9uY2UgcGVyIHBhc3MsIGV2ZW4gb24gY29uc2VjdXRpdmUgZmFpbHVyZXMuXG4gICAgICBpZiAoIWxpbWl0ICYmIHRoaXMuZmFpbHVyZT8ucGFzcyAhPT0gc2V0dGxlbWVudCkgdGhpcy5ub3RpZnkoKTtcbiAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGxpbWl0ID8/IGVycm9yLCBwYXNzOiBsaW1pdCA/IC0xIDogc2V0dGxlbWVudCB9O1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgfVxuXG4gIC8vIFB1bGwgb25seSBtYXJrZWQgaW5wdXRzIGR1cmluZyBhIGJhdGNoLiBGb3IgYSBjeWNsZSBjaGVjaywgZm9sbG93XG4gIC8vIGFsbCBjdXJyZW50IHJlYWRzIGFuZCBpZ25vcmUgdGhlIHVudHJpbW1lZCB0YWlsIG9mIG9sZGVyIGRlcGVuZGVuY2llcy5cbiAgcHJpdmF0ZSBpbnB1dHMoY2hlY2tDeWNsZT86IGJvb2xlYW4pIHtcbiAgICBjb25zdCBzZWVuID0gbmV3IFNldDxDb21wdXRlZFNpZ25hbDxhbnk+PihbdGhpc10pO1xuICAgIGZvciAoY29uc3QgeyBydW4gfSBvZiBzZWVuKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJ1bi5jdXJzb3I7IGkrKykge1xuICAgICAgICBjb25zdCBpbnB1dCA9IHJ1bi5kZXBzW2ldO1xuICAgICAgICBpZiAoY2hlY2tDeWNsZSAmJiBpbnB1dCA9PT0gdGhpcykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCAmJiAoY2hlY2tDeWNsZSB8fCBpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pKSBzZWVuLmFkZChpbnB1dCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBzZWVuO1xuICB9XG5cbiAgLy8gRHJhaW4gb25seSBkZXJpdmVkIHZhbHVlcy4gQSByZWFkIGluc2lkZSBhIGJhdGNoIG11c3Qgbm90IHJlbGVhc2UgcGVuZGluZ1xuICAvLyBlZmZlY3RzIG9yIHdhdGNoZXJzLiBJdGVyYXRpb24gaW5jbHVkZXMgbmV3IHdvcmsgYXBwZW5kZWQgYnkgZWFybGllciBpdGVtcy5cbiAgc3RhdGljIHNldHRsZSh0YXJnZXQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gICAgd2hpbGUgKG1hcmtJbmRleCA8IGNvbXB1dGVkUXVldWUubGVuZ3RoKSBjb21wdXRlZFF1ZXVlW21hcmtJbmRleCsrXS5ub3RpZnkodHJ1ZSk7XG4gICAgLy8gQW4gZXhwbGljaXQgcmVhZCBpbnNpZGUgYSBiYXRjaCBzaG91bGQgbm90IGV4cG9zZSBpbnRlcm1lZGlhdGUgdmFsdWVzXG4gICAgLy8gZnJvbSB1bnJlbGF0ZWQgYnJhbmNoZXMuIFdhbGsgb25seSB0aGUgcmVxdWVzdGVkIGlucHV0cywgd2l0aG91dCByZWN1cnNpb24uXG4gICAgaWYgKHRhcmdldCAmJiB0YXJnZXQubWFya2VkICE9PSBnZW5lcmF0aW9uKSByZXR1cm47XG4gICAgY29uc3QgbmVlZGVkID0gdGFyZ2V0Py5pbnB1dHMoKTtcbiAgICBzZXR0bGVtZW50Kys7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGNvbXB1dGVkUXVldWUpIHtcbiAgICAgIGlmICghaXNRdWV1ZWQoaXRlbS5ydW4pIHx8IChuZWVkZWQgJiYgIW5lZWRlZC5oYXMoaXRlbSkpKSBjb250aW51ZTtcbiAgICAgIGl0ZW0ucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCkge1xuICAgICAgbWFya0luZGV4ID0gY29tcHV0ZWRRdWV1ZS5sZW5ndGggPSAwO1xuICAgICAgZ2VuZXJhdGlvbisrO1xuICAgIH1cbiAgfVxuXG4gIC8vIFdhbGsgcG90ZW50aWFsbHkgc3RhbGUgaW5wdXRzIHdpdGhvdXQgdXNpbmcgdGhlIEphdmFTY3JpcHQgY2FsbCBzdGFjay5cbiAgLy8gQXMgc29vbiBhcyBhbiBpbnB1dCBjaGFuZ2VzLCBydW4gdGhlIGNhbGxiYWNrLiBJdHMgbmV3IGJyYW5jaCBkZWNpZGVzXG4gIC8vIHdoaWNoIGVkZ2VzIGFyZSBzdGlsbCBsaXZlIGFuZCB3aGV0aGVyIHRoZXJlIGlzIGEgcmVhbCBjeWNsZS5cbiAgcHJpdmF0ZSB2YWxpZGF0ZSgpIHtcbiAgICBjb25zdCBwYXRoID0gW3sgbm9kZTogdGhpcyBhcyBDb21wdXRlZFNpZ25hbDxhbnk+LCBpbmRleDogMCB9XTtcbiAgICB3aGlsZSAocGF0aC5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IGZyYW1lID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdO1xuICAgICAgY29uc3Qgbm9kZSA9IGZyYW1lLm5vZGU7XG4gICAgICBpZiAoIWlzUXVldWVkKG5vZGUucnVuKSAmJiBmcmFtZS5pbmRleCA8IG5vZGUucnVuLmRlcHMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gbm9kZS5ydW4uZGVwc1tmcmFtZS5pbmRleCsrXTtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwpIHtcbiAgICAgICAgICBpZiAoaW5wdXQucnVuLnJ1bm5pbmcpIG5vZGUucnVuLmNhdXNlID0gbnVsbDtcbiAgICAgICAgICBlbHNlIGlmIChpbnB1dC5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHtcbiAgICAgICAgICAgIGlucHV0Lm1hcmtlZCA9IDA7XG4gICAgICAgICAgICBwYXRoLnB1c2goeyBub2RlOiBpbnB1dCwgaW5kZXg6IDAgfSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcGF0aC5wb3AoKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXT8ubm9kZTtcbiAgICAgIGlmIChwYXJlbnQgJiYgaXNRdWV1ZWQobm9kZS5ydW4pKSB7XG4gICAgICAgIC8vIFRoZSBkZXBlbmRlbnQgbWF5IGNhdGNoIGFuZCByZWNvdmVyIGZyb20gdGhpcyBmYWlsZWQgcmVhZC5cbiAgICAgICAgbm9kZS5yZWZyZXNoKCk7XG4gICAgICAgIGlmIChub2RlLmZhaWx1cmUgJiYgIWlzUXVldWVkKHBhcmVudC5ydW4pKSBwYXJlbnQucnVuLmNhdXNlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZWZyZXNoKCkge1xuICAgIGNvbnN0IHJ1biA9IHRoaXMucnVuO1xuICAgIGlmICghaXNRdWV1ZWQocnVuKSkge1xuICAgICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgICAgdGhpcy52YWxpZGF0ZSgpO1xuICAgICAgaWYgKCFpc1F1ZXVlZChydW4pKSByZXR1cm47XG4gICAgfVxuICAgIC8vIE5ldyBicmFuY2hlcyBjYW4gb25seSBiZSBkaXNjb3ZlcmVkIGluc2lkZSB1c2VyIGNhbGxiYWNrcy4gS2VlcCB0aGVcbiAgICAvLyBuZXh0IG5vZGUgcXVldWVkIGlmIGEgbmVzdGVkIHB1bGwgYXBwcm9hY2hlcyBuYXRpdmUgc3RhY2sgbGltaXRzLlxuICAgIGlmIChuZXN0aW5nID49IDUxMikge1xuICAgICAgY29uc3QgZXJyb3IgPSBsaW1pdCA9IEVycm9yKFwiTmVzdGVkIGNvbXB1dGVkIHJlYWQgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAvLyBSZXRyeSBmYWlsZWQgcmVhZGVycyBldmVuIGlmIHRoaXMgaW5wdXQgc2V0dGxlcyB0byB0aGUgc2FtZSB2YWx1ZS5cbiAgICAgIHRoaXMuZmFpbHVyZSA9IHsgZXJyb3I6IGVycm9yLCBwYXNzOiAtMSB9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgY29uc3QgcHJldmlvdXMgPSBjYXVzZSwgcHJldmlvdXNXYXRjaGVyID0gd2F0Y2hlcjtcbiAgICBjb25zdCBwcmV2aW91c0Rlc3RpbmF0aW9ucyA9IGRlc3RpbmF0aW9ucztcbiAgICBuZXN0aW5nKys7XG4gICAgdHJ5IHtcbiAgICAgIGRpc3BhdGNoKHJ1bik7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG5lc3RpbmctLTtcbiAgICAgIGlmICghbmVzdGluZykgbGltaXQgPSB1bmRlZmluZWQ7XG4gICAgICBjYXVzZSA9IHByZXZpb3VzO1xuICAgICAgd2F0Y2hlciA9IHByZXZpb3VzV2F0Y2hlcjtcbiAgICAgIGRlc3RpbmF0aW9ucyA9IHByZXZpb3VzRGVzdGluYXRpb25zO1xuICAgIH1cbiAgfVxuXG4gIHBlZWsoKTogVCB7XG4gICAgaWYgKHRoaXMucnVuLnJ1bm5pbmcpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIHtcbiAgICAgIGlmICghbmVzdGluZykgQ29tcHV0ZWRTaWduYWwuc2V0dGxlKHRoaXMpO1xuICAgICAgZWxzZSBpZiAodGhpcy5tYXJrZWQgPT09IGdlbmVyYXRpb24pIHRoaXMucmVmcmVzaCgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5mYWlsdXJlKSB7XG4gICAgICBpZiAobmVzdGluZyAmJiB0aGlzLmZhaWx1cmUucGFzcyA8IDApIGxpbWl0ID0gdGhpcy5mYWlsdXJlLmVycm9yIGFzIEVycm9yO1xuICAgICAgdGhyb3cgdGhpcy5mYWlsdXJlLmVycm9yO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgLy8gVHJhY2sgYWZ0ZXIgcHVsbGluZywgaW5jbHVkaW5nIGZhaWxlZCByZWFkcyB0aGF0IG1heSBsYXRlciByZWNvdmVyLlxuICAgIHRyeSB7IHJldHVybiB0aGlzLnBlZWsoKTsgfSBmaW5hbGx5IHsgdGhpcy50cmFjaygpOyB9XG4gIH1cblxuICBzZXQgdmFsdWUoX3Y6IFQpIHtcbiAgICAvLyBDb21wdXRlZCBzaWduYWxzIGFyZSByZWFkLW9ubHkgZnJvbSBvdXRzaWRlXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVmZmVjdChmbjogTGlzdGVuZXIsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZShmbjogTGlzdGVuZXIsIGFib3J0PzogQWJvcnRTaWduYWwsIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+KSB7XG4gIGNvbnN0IG9ic2VydmVyOiBTdWJzY3JpYmVyID0gKCkgPT4ge1xuICAgIC8vIEEga2V5ZWQgcmVmcmVzaCBtYXkgcmVxdWVzdCBhIGJpbmRpbmcgYWxyZWFkeSBxdWV1ZWQgYnkgYSBuZXcgcHJvcC5cbiAgICAvLyBBbiBlYXJsaWVyIGFib3J0IGxpc3RlbmVyIG1heSBzeW5jaHJvbm91c2x5IHdyaXRlIHRvIGEgZGVwZW5kZW5jeS5cbiAgICBpZiAob2JzZXJ2ZXIuc3RvcHBlZCB8fCBhYm9ydD8uYWJvcnRlZCB8fCBpc1F1ZXVlZChvYnNlcnZlcikpIHJldHVybjtcbiAgICBpZiAob2JzZXJ2ZXIucnVubmluZykgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgZWZmZWN0XCIpO1xuICAgIG9ic2VydmVyLmN1cnNvciA9IDA7XG4gICAgb2JzZXJ2ZXIucnVubmluZyA9IHRydWU7XG4gICAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICAgIGFjdGl2ZUVmZmVjdCA9IG9ic2VydmVyO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZGVyaXZlZCkgcmV0dXJuIGRlcml2ZWQuY29tcHV0ZShmbik7XG4gICAgICBjb25zdCByZXN1bHQ6IHVua25vd24gPSBmbigpO1xuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICAvLyBBIHJldHVybmVkIHRoZW5hYmxlJ3MgZ2V0dGVycyBhcmUgbm90IHBhcnQgb2YgdGhlIGVmZmVjdC5cbiAgICAgICAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICAgICAgICBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgICAgfVxuICAgIH0gZmluYWxseSB7XG4gICAgICBvYnNlcnZlci5ydW5uaW5nID0gZmFsc2U7XG4gICAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgIH1cbiAgfTtcbiAgb2JzZXJ2ZXIuZGVwcyA9IGVtcHR5RGVwZW5kZW5jaWVzO1xuICBvYnNlcnZlci5kZXJpdmVkID0gZGVyaXZlZDtcbiAgaWYgKGRlcml2ZWQpIGRlcml2ZWQucnVuID0gb2JzZXJ2ZXI7XG4gIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgb2JzZXJ2ZXIuc3RvcHBlZCA9IHRydWU7XG4gICAgLy8gQSByZXRhaW5lZCBjb21wdXRlZCBvciBkaXNwb3NlciBtdXN0IHJlbGVhc2UgdGhlIG93bmVyJ3MgY2FsbGJhY2suXG4gICAgZm4gPSB1bmRlZmluZWQ7XG4gICAgdHJpbShvYnNlcnZlciwgMCk7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBzdG9wKTtcbiAgICBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgfTtcbiAgc3RvcC5ydW4gPSBvYnNlcnZlcjtcbiAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZXIoKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAvLyBBIGZhaWxlZCBmaXJzdCBydW4gbmV2ZXIgcmV0dXJucyBpdHMgZGlzcG9zZXIgdG8gdGhlIGNhbGxlci5cbiAgICBzdG9wKCk7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH1cbiAgcmV0dXJuIHN0b3A7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzaWduYWw8VD4oaW5pdGlhbFZhbHVlOiBUKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBTaWduYWwoaW5pdGlhbFZhbHVlKTtcbn1cblxuLyoqXG4gKiBGdW5jdGlvbmFsIGFsaWFzIGZvciBTaWduYWwub25DaGFuZ2UoKVxuICovXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gc2lnLm9uQ2hhbmdlKGZuLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJhdGNoKGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gIGJhdGNoRGVwdGgrKztcbiAgdHJ5IHtcbiAgICBmbigpO1xuICB9IGZpbmFsbHkge1xuICAgIGJhdGNoRGVwdGgtLTtcbiAgICBmbHVzaCgpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlZDxUPihmbjogKCkgPT4gVCwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IENvbXB1dGVkU2lnbmFsKGZuLCBvcHRpb25zKTtcbn1cbiIsImltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5cbi8vIEluaGVyaXQgbm8gbmFtZXMgb3Igc2V0dGVycy4gU2hhcmluZyBhbiBlbXB0eSBwcm90b3R5cGUga2VlcHMgcm93XG4vLyBvYmplY3RzIGNvbXBhY3QgaW4gZW5naW5lcyB0aGF0IHN0b3JlIG51bGwtcHJvdG90eXBlIG9iamVjdHMgYXMgbWFwcy5cbmNvbnN0IGxvY2FscyA9IC8qIEBfX1BVUkVfXyAqLyBPYmplY3QuZnJlZXplKE9iamVjdC5jcmVhdGUobnVsbCkpO1xuXG4vLyBBIGtleWVkIGFyZ3VtZW50IHJlY29yZCBzdGFydHMgd2l0aCBvcmRpbmFyeSBmaWVsZHMuIEl0cyBmaXJzdCBvd25lZFxuLy8gb2JzZXJ2ZXIgdXBncmFkZXMgdGhlbSB0byBhY2Nlc3NvcnMgdGhhdCB0cmFjayByZXBsYWNlbWVudCBvZiBlYWNoIHByb3AuXG5leHBvcnQgY29uc3Qga2V5ZWRBcmdzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgYm9vbGVhbj4oKTtcblxuZXhwb3J0IGNsYXNzIFNjb3BlIHtcbiAgcHVibGljIHZhbHVlczogUmVjb3JkPHN0cmluZywgYW55PjtcbiAgcHVibGljIHBhcmVudDogU2NvcGU7XG4gIC8vIFByb2plY3Rpb24gYmVsb25ncyB0byB0aGUgbGl2ZSByZW5kZXIsIG5ldmVyIHRvIHJldGFpbmVkIHNsb3QgYXJyYXlzLlxuICBwdWJsaWMgY2FsbGVyPzogU2NvcGU7XG5cbiAgY29uc3RydWN0b3IocGFyZW50PzogU2NvcGUsIGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4sIHB1YmxpYyBrZXllZDogYm9vbGVhbiA9IHBhcmVudD8ua2V5ZWQgPz8gZmFsc2UpIHtcbiAgICB0aGlzLnBhcmVudCA9IHBhcmVudCA/PyBudWxsO1xuICAgIHRoaXMuY2FsbGVyID0gcGFyZW50Py5jYWxsZXI7XG4gICAgdGhpcy5pbml0KGVudGl0eSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+KTogdm9pZCB7XG4gICAgdGhpcy52YWx1ZXMgPSBlbnRpdHkgPz8gKHRoaXMucGFyZW50ID8gT2JqZWN0LmNyZWF0ZShsb2NhbHMpIDoge30pO1xuICB9XG5cbiAgcHVibGljIHRhcmdldChfbmFtZTogc3RyaW5nKSB7IHJldHVybiB0aGlzLnZhbHVlczsgfVxuXG4gIHB1YmxpYyBzZXQobmFtZTogc3RyaW5nLCB2YWx1ZTogYW55KSB7XG4gICAgdGhpcy50YXJnZXQobmFtZSlbbmFtZV0gPSB2YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIGNvbnN0IHZhbHVlID0gdGhpcy52YWx1ZXNba2V5XTtcbiAgICBpZiAodmFsdWUgIT09IHVuZGVmaW5lZCkgcmV0dXJuIHZhbHVlO1xuXG4gICAgY29uc3QgaW1wb3J0ZWQgPSAodGhpcy52YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM/LltrZXldO1xuICAgIGlmIChpbXBvcnRlZCAhPT0gdW5kZWZpbmVkKSByZXR1cm4gaW1wb3J0ZWQ7XG5cbiAgICByZXR1cm4gdGhpcy5wYXJlbnQgPyB0aGlzLnBhcmVudC5nZXQoa2V5KSA6IHdpbmRvd1trZXkgYXMga2V5b2YgdHlwZW9mIHdpbmRvd107XG4gIH1cbn1cblxuLy8gQW4gdW5kZWZpbmVkIGJpbmRpbmcgc3RpbGwgc2hhZG93cyB0aGUgb3V0ZXIgbmFtZS5cbmV4cG9ydCBjbGFzcyBMb2NhbFNjb3BlIGV4dGVuZHMgU2NvcGUge1xuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICByZXR1cm4ga2V5IGluIHRoaXMudmFsdWVzID8gdGhpcy52YWx1ZXNba2V5XSA6IHRoaXMucGFyZW50LmdldChrZXkpO1xuICB9XG59XG5cbi8vIEV2ZW50cyBhbmQgYXJyb3dzIGludHJvZHVjZSB0ZW1wb3JhcnkgYmluZGluZ3MuIEV4aXN0aW5nIG5hbWVzIGJlbG9uZyB0b1xuLy8gdGhlaXIgbmVhcmVzdCBsZXhpY2FsIHNjb3BlLiBOZXZlciBhc3NpZ24gdGhyb3VnaCBhIGNvbXBvbmVudCBib3VuZGFyeS5cbmV4cG9ydCBjbGFzcyBDYWxsYmFja1Njb3BlIGV4dGVuZHMgTG9jYWxTY29wZSB7XG4gIHB1YmxpYyB0YXJnZXQobmFtZTogc3RyaW5nKSB7XG4gICAgcmV0dXJuIGFzc2lnbm1lbnRUYXJnZXQodGhpcywgbmFtZSkgPz8gdGhpcy52YWx1ZXM7XG4gIH1cbn1cblxuZnVuY3Rpb24gYXNzaWdubWVudFRhcmdldChzY29wZTogU2NvcGUsIG5hbWU6IHN0cmluZykge1xuICBmb3IgKDsgc2NvcGU7IHNjb3BlID0gc2NvcGUucGFyZW50KSB7XG4gICAgY29uc3QgdmFsdWVzID0gc2NvcGUudmFsdWVzO1xuICAgIC8vIEF2b2lkIGludm9raW5nIHRoZSBpbmhlcml0ZWQgcHJvdG90eXBlIHNldHRlciBvbiBhIGNvbXBvbmVudC5cbiAgICBpZiAobmFtZSA9PT0gXCJfX3Byb3RvX19cIiA/IGRlc2NyaXB0b3IodmFsdWVzLCBuYW1lKSA6IG5hbWUgaW4gdmFsdWVzKSByZXR1cm4gdmFsdWVzO1xuICAgIGlmICghKHNjb3BlIGluc3RhbmNlb2YgTG9jYWxTY29wZSkgJiYgXCIkaW5zdGFuY2VcIiBpbiB2YWx1ZXMpIHtcbiAgICAgIGNvbnN0IGltcG9ydHMgPSAodmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzO1xuICAgICAgaWYgKGltcG9ydHMgJiYgZGVzY3JpcHRvcihpbXBvcnRzLCBuYW1lKT8udmFsdWUgaW5zdGFuY2VvZiBTaWduYWwpIHJldHVybiBpbXBvcnRzO1xuICAgICAgYnJlYWs7XG4gICAgfVxuICB9XG59XG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlLCBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0IHsgQVNTSUdOTUVOVCwgcHJlY2VkZW5jZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gT25seSBhbiB1bmJyb2tlbiBtZW1iZXIvY2FsbCBjaGFpbiBwcm9wYWdhdGVzIGEgc2hvcnQgY2lyY3VpdC4gQSBub3JtYWxcbi8vIHVuZGVmaW5lZCByZXN1bHQgKGluY2x1ZGluZyBvbmUgZnJvbSBhIG1ldGhvZCkgc3RpbGwgcmVxdWlyZXMgYSBuZXcgPy5cbmNvbnN0IHNraXBwZWQgPSBTeW1ib2woKTtcbmNvbnN0IHVud3JhcCA9ICh2YWx1ZTogYW55KSA9PiB2YWx1ZSA9PT0gc2tpcHBlZCA/IHVuZGVmaW5lZCA6IHZhbHVlO1xuXG5mdW5jdGlvbiByZWNvcmQoZW5hYmxlZDogYm9vbGVhbiwgZXhwcjogRXhwci5FeHByLCByZXN1bHQ6IGFueSkge1xuICBpZiAoZW5hYmxlZCkgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBJbnRlcnByZXRlciBpbXBsZW1lbnRzIEV4cHIuRXhwclZpc2l0b3I8YW55PiB7XG4gIHB1YmxpYyBzY29wZSA9IG5ldyBTY29wZSgpO1xuICBwcml2YXRlIHNjYW5uZXIgPSBuZXcgU2Nhbm5lcigpO1xuICBwcml2YXRlIHBhcnNlciA9IG5ldyBQYXJzZXIoKTtcblxuICAvLyBDYWNoZWQgdHJlZXMgbXVzdCBuZXZlciByZXRhaW4gY29tcG9uZW50IGluc3RhbmNlcyBvciBldmVudCBvYmplY3RzLlxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJlY29yZFJlc3VsdHMgPSB0cnVlKSB7fVxuXG4gIC8qKiBFdmFsdWF0ZSBvbmUgZXhwcmVzc2lvbi4gQSBjb250aW51b3VzIG1lbWJlci9jYWxsIGNoYWluIHJlc29sdmVzIGFzIGEgdW5pdC4gKi9cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gZXhwci5hY2NlcHQodGhpcyk7XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByb3RlY3RlZCByZWFkKHZhbHVlOiBhbnksIF9rZXk/OiBFeHByLkV4cHIpOiBhbnkgeyByZXR1cm4gdmFsdWU7IH1cblxuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiBwYXNzIGEgbGl2ZSByZWZlcmVuY2UuIE9wZXJhdG9yc1xuICAvLyBjb25zdW1lIGl0cyB2YWx1ZSBpbnN0ZWFkLiBTdGFuZGFsb25lIGludGVycHJldGVycyBrZWVwIG9yZGluYXJ5IEpTIHJlYWRzLlxuICBwcm90ZWN0ZWQgcmF3KGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwcik7XG4gIH1cblxuICBwcml2YXRlIG1lbWJlcihleHByOiBFeHByLkdldCwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KSB7XG4gICAgY29uc3QgcmVjZWl2ZXIgPSB0aGlzLnJlY2VpdmVyKGV4cHIpO1xuICAgIGlmIChyZWNlaXZlciA9PT0gc2tpcHBlZCB8fCAocmVjZWl2ZXIgPT0gbnVsbCAmJiBleHByLnR5cGUgPT09IFRva2VuVHlwZS5RdWVzdGlvbkRvdCkpIHJldHVybiBza2lwcGVkO1xuICAgIGlmIChyZWYpIHJlZi5yZWNlaXZlciA9IHJlY2VpdmVyO1xuICAgIHJldHVybiByZWNlaXZlclt0aGlzLm1lbWJlcktleShleHByLmtleSldO1xuICB9XG5cbiAgcHJvdGVjdGVkIG1lbWJlcktleShrZXk6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGtleSk7XG4gIH1cblxuICAvLyBSZXNvbHZlIGJlZm9yZSBldmFsdWF0aW5nIGEgY29tcHV0ZWQga2V5IHNvIG9wdGlvbmFsIGFjY2VzcyBjYW4gc2tpcCBpdC5cbiAgcHJpdmF0ZSByZWNlaXZlcihleHByOiBFeHByLkdldCB8IEV4cHIuU2V0KSB7XG4gICAgY29uc3Qgb2JqZWN0ID0gZXhwci5lbnRpdHkgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGhpcy5yYXcoZXhwci5lbnRpdHkpIDogdGhpcy5jaGFpbihleHByLmVudGl0eSk7XG4gICAgcmV0dXJuIHRoaXMucmVhZChvYmplY3QsIGV4cHIua2V5KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hhaW4oZXhwcjogRXhwci5FeHByLCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pOiBhbnkge1xuICAgIGxldCB2YWx1ZTtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSB7XG4gICAgICB2YWx1ZSA9IHRoaXMubWVtYmVyKGV4cHIsIHJlZik7XG4gICAgfSBlbHNlIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5DYWxsKSB7XG4gICAgICB2YWx1ZSA9IHRoaXMuaW52b2tlKGV4cHIpO1xuICAgIH0gZWxzZSBpZiAocmVmICYmIGV4cHIgaW5zdGFuY2VvZiBFeHByLkdyb3VwaW5nKSB7XG4gICAgICAvLyBQYXJlbnRoZXNlcyBlbmQgb3B0aW9uYWwgY2hhaW5pbmcgYnV0IHByZXNlcnZlIGEgbWV0aG9kIHJlY2VpdmVyLlxuICAgICAgdmFsdWUgPSB1bndyYXAodGhpcy5jaGFpbihleHByLmV4cHJlc3Npb24sIHJlZikpO1xuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gdGhpcy5yYXcoZXhwcik7XG4gICAgfVxuICAgIHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIGV4cHIsIHVud3JhcCh2YWx1ZSkpO1xuICAgIHJldHVybiB2YWx1ZTtcbiAgfVxuXG4gIHByaXZhdGUgaW52b2tlKHsgY2FsbGVlOiB0YXJnZXQsIGFyZ3MsIG9wdGlvbmFsIH06IFBpY2s8RXhwci5DYWxsLCBcImNhbGxlZVwiIHwgXCJhcmdzXCIgfCBcIm9wdGlvbmFsXCI+LCBpbml0aWFsPzogYW55W10pIHtcbiAgICBjb25zdCByZWY6IHsgcmVjZWl2ZXI/OiBhbnkgfSA9IHt9O1xuICAgIGNvbnN0IGZuID0gdGhpcy5yZWFkKHRoaXMuY2hhaW4odGFyZ2V0LCByZWYpKTtcbiAgICBpZiAoZm4gPT09IHNraXBwZWQgfHwgKG9wdGlvbmFsICYmIGZuID09IG51bGwpKSByZXR1cm4gc2tpcHBlZDtcbiAgICBjb25zdCB2YWx1ZXMgPSB0aGlzLnZhbHVlcyhhcmdzLCBpbml0aWFsKTtcbiAgICBpZiAodHlwZW9mIGZuICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlID8gdGFyZ2V0Lm5hbWUubGV4ZW1lIDogdW5kZWZpbmVkO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OLCB7IGNhbGxlZTogbmFtZSA/PyBmbiwgbmFtZTogbmFtZSB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIHZhbHVlcyk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQaXBlbGluZUV4cHIoZXhwcjogRXhwci5QaXBlbGluZSk6IGFueSB7XG4gICAgY29uc3QgYXJncyA9IFt0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCldO1xuICAgIGNvbnN0IHJpZ2h0ID0gZXhwci5yaWdodDtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKHJpZ2h0IGluc3RhbmNlb2YgRXhwci5DYWxsID8gcmlnaHQgOiB7IGNhbGxlZTogcmlnaHQsIGFyZ3M6IFtdLCBvcHRpb25hbDogZmFsc2UgfSwgYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogRXhwci5BcnJvd0Z1bmN0aW9uKTogYW55IHtcbiAgICBjb25zdCBjYXB0dXJlZFNjb3BlID0gdGhpcy5zY29wZTtcbiAgICByZXR1cm4gKC4uLmFyZ3M6IGFueVtdKSA9PiB7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5zY29wZTtcbiAgICAgIGNvbnN0IGxvY2FscyA9IG5ldyBDYWxsYmFja1Njb3BlKGNhcHR1cmVkU2NvcGUpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBleHByLnBhcmFtcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBsb2NhbHMudmFsdWVzW2V4cHIucGFyYW1zW2ldLmxleGVtZV0gPSBhcmdzW2ldO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29wZSA9IGxvY2FscztcbiAgICAgIHRyeSB7XG4gICAgICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIuYm9keSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICB0aGlzLnNjb3BlID0gcHJldjtcbiAgICAgIH1cbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnkgPSB7fSwgbGluZT86IG51bWJlciwgY29sPzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogbGluZSwgY29sOiBjb2wgfSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogRXhwci5WYXJpYWJsZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuc2NvcGUuZ2V0KGV4cHIubmFtZS5sZXhlbWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXNzaWduRXhwcihleHByOiBFeHByLkFzc2lnbik6IGFueSB7XG4gICAgLy8gQSBsb2NhbCBkZWNsYXJhdGlvbiBjYW4gbmFtZSBhIHNpZ25hbCBmb3IgYSBsYXRlciBAYmluZC5cbiAgICBpZiAoISh0aGlzLnNjb3BlIGluc3RhbmNlb2YgQ2FsbGJhY2tTY29wZSkpIHtcbiAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5yYXcoZXhwci52YWx1ZSk7XG4gICAgICB0aGlzLnNjb3BlLnNldChleHByLm5hbWUubGV4ZW1lLCB2YWx1ZSk7XG4gICAgICByZXR1cm4gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFzc2lnbihleHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEtleUV4cHIoZXhwcjogRXhwci5LZXkpOiBhbnkge1xuICAgIHJldHVybiBleHByLm5hbWUubGl0ZXJhbDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdldEV4cHIoZXhwcjogRXhwci5HZXQpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5tZW1iZXIoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U2V0RXhwcihleHByOiBFeHByLlNldCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYXNzaWduKGV4cHIpO1xuICB9XG5cbiAgLy8gUmVzb2x2ZSB0aGUgdGFyZ2V0IG9uY2UsIGV2ZW4gZm9yIGl0ZW1zW2N1cnNvcisrXSArPSBuLiBBIHBsYWluXG4gIC8vIGFzc2lnbm1lbnQgbXVzdCBub3QgaW52b2tlIGFuIGFyYml0cmFyeSBnZXR0ZXIgdG8gZGlzY292ZXIgaXRzIHR5cGUuXG4gIHByaXZhdGUgdGFyZ2V0KGV4cHI6IEV4cHIuQXNzaWduIHwgRXhwci5TZXQgfCBFeHByLlZhcmlhYmxlIHwgRXhwci5HZXQpIHtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgfHwgZXhwciBpbnN0YW5jZW9mIEV4cHIuQXNzaWduKSB7XG4gICAgICBjb25zdCBrZXkgPSBleHByLm5hbWUubGV4ZW1lO1xuICAgICAgcmV0dXJuIHRoaXMuZGVzdGluYXRpb24odGhpcy5zY29wZS50YXJnZXQoa2V5KSwga2V5KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuZGVzdGluYXRpb24odGhpcy5yZWNlaXZlcihleHByKSwgdGhpcy5ldmFsdWF0ZShleHByLmtleSkpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGRlc3RpbmF0aW9uKG9iamVjdDogYW55LCBrZXk6IFByb3BlcnR5S2V5KSB7XG4gICAgcmV0dXJuIHsgb2JqZWN0OiBvYmplY3QsIGtleToga2V5IH07XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbihleHByOiBFeHByLkFzc2lnbiB8IEV4cHIuU2V0KSB7XG4gICAgY29uc3QgeyBvYmplY3QsIGtleSB9ID0gdGhpcy50YXJnZXQoZXhwcik7XG4gICAgY29uc3QgcmhzID0gZXhwci52YWx1ZTtcbiAgICAvLyBPbmx5IGNvbXBvdW5kIGFzc2lnbm1lbnRzIGhhdmUgYSBiaW5hcnkgUkhTIHdpdGggYW4gYXNzaWdubWVudCBvcGVyYXRvci5cbiAgICBpZiAocmhzIGluc3RhbmNlb2YgRXhwci5CaW5hcnkgJiYgcHJlY2VkZW5jZShyaHMub3BlcmF0b3IudHlwZSkgPT09IEFTU0lHTk1FTlQpIHtcbiAgICAgIGNvbnN0IGxlZnQgPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCByaHMubGVmdCwgb2JqZWN0W2tleV0pO1xuICAgICAgcmV0dXJuIG9iamVjdFtrZXldID0gcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgcmhzLCB0aGlzLmJpbmFyeShyaHMsIGxlZnQpKTtcbiAgICB9XG4gICAgcmV0dXJuIG9iamVjdFtrZXldID0gdGhpcy5ldmFsdWF0ZShyaHMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGUodGFyZ2V0OiBFeHByLkV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBwcmVmaXg6IGJvb2xlYW4pIHtcbiAgICBpZiAoISh0YXJnZXQgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlIHx8IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuR2V0KSkge1xuICAgICAgcmV0dXJuIHByZWZpeFxuICAgICAgICA/IHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUsIHsgcmlnaHQ6IHRhcmdldCB9LCB0YXJnZXQubGluZSlcbiAgICAgICAgOiB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSwgeyBlbnRpdHk6IHRhcmdldCB9LCB0YXJnZXQubGluZSk7XG4gICAgfVxuICAgIGNvbnN0IHsgb2JqZWN0LCBrZXkgfSA9IHRoaXMudGFyZ2V0KHRhcmdldCk7XG4gICAgbGV0IHZhbHVlID0gcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgdGFyZ2V0LCBvYmplY3Rba2V5XSk7XG4gICAgY29uc3QgcHJldmlvdXMgPSBpbmNyZW1lbnQgPT09IDEgPyB2YWx1ZSsrIDogdmFsdWUtLTtcbiAgICBvYmplY3Rba2V5XSA9IHZhbHVlO1xuICAgIHJldHVybiBwcmVmaXggPyB2YWx1ZSA6IHByZXZpb3VzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UG9zdGZpeEV4cHIoZXhwcjogRXhwci5Qb3N0Zml4KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5lbnRpdHksIGV4cHIuaW5jcmVtZW50LCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHZhbHVlcyhleHByZXNzaW9uczogRXhwci5FeHByW10sIHZhbHVlczogYW55W10gPSBbXSkge1xuICAgIGZvciAoY29uc3QgZXhwciBvZiBleHByZXNzaW9ucykge1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkgdmFsdWVzLnB1c2goLi4udGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKSk7XG4gICAgICBlbHNlIHZhbHVlcy5wdXNoKHRoaXMuZXZhbHVhdGUoZXhwcikpO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGlzdEV4cHIoZXhwcjogRXhwci5MaXN0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy52YWx1ZXMoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTcHJlYWRFeHByKGV4cHI6IEV4cHIuU3ByZWFkKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICBjb25zdCB0b2tlbnMgPSB0aGlzLnNjYW5uZXIuc2Nhbihzb3VyY2UpO1xuICAgIHJldHVybiBlYWNoID8gW3RoaXMucGFyc2VyLmZvcmVhY2godG9rZW5zLCBzb3VyY2UpXSA6IHRoaXMucGFyc2VyLnBhcnNlKHRva2Vucywgc291cmNlKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBzdGF0aWMgaW50ZXJwb2xhdGUodGV4dDogc3RyaW5nLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcsIG9mZnNldDogbnVtYmVyKSA9PiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSkge1xuICAgIC8vIEluIGAke3tuYW1lfX1gIHRoZSBkb2xsYXIgaXMgYSBjdXJyZW5jeSBwcmVmaXggb24gYSBsZWdhY3kgcGxhY2Vob2xkZXIuXG4gICAgY29uc3Qgb3BlbiA9IGxpdGVyYWwgPyAvXFx7XFx7fFxcJFxceyg/IVxceykvZyA6IC9cXHtcXHsvZztcbiAgICBsZXQgcmVzdWx0ID0gXCJcIiwgY3Vyc29yID0gMDtcbiAgICB3aGlsZSAob3Blbi50ZXN0KHRleHQpKSB7XG4gICAgICBjb25zdCBzdGFydCA9IG9wZW4ubGFzdEluZGV4O1xuICAgICAgY29uc3QgZW5kID0gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCBzdGFydCk7XG4gICAgICBpZiAoZW5kID09PSBzdGFydCkgY29udGludWU7XG4gICAgICByZXN1bHQgKz0gdGV4dC5zbGljZShjdXJzb3IsIHN0YXJ0IC0gMikgKyByZXNvbHZlKHRleHQuc2xpY2Uoc3RhcnQsIGVuZCksIHN0YXJ0KTtcbiAgICAgIGN1cnNvciA9IG9wZW4ubGFzdEluZGV4ID0gZW5kICsgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgPyAxIDogMik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQgKyB0ZXh0LnNsaWNlKGN1cnNvcik7XG4gIH1cblxuICBwcm90ZWN0ZWQgaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0OiBzdHJpbmcsIGxpdGVyYWwgPSBmYWxzZSk6IHN0cmluZyB7XG4gICAgcmV0dXJuIEludGVycHJldGVyLmludGVycG9sYXRlKHRleHQsIHNvdXJjZSA9PiB7XG4gICAgICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkgcmVzdWx0ICs9IFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSwgbGl0ZXJhbCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogRXhwci5UZW1wbGF0ZSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZShleHByLnZhbHVlLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEJpbmFyeUV4cHIoZXhwcjogRXhwci5CaW5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmJpbmFyeShleHByLCB0aGlzLmV2YWx1YXRlKGV4cHIubGVmdCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5hcnkoZXhwcjogRXhwci5CaW5hcnksIGxlZnQ6IGFueSkge1xuICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcblxuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IC8gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAqIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnRFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgJSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICsgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QaXBlOlxuICAgICAgICByZXR1cm4gbGVmdCB8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQ2FyZXQ6XG4gICAgICAgIHJldHVybiBsZWZ0IF4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyOlxuICAgICAgICByZXR1cm4gbGVmdCA+IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlckVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA+PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3M6XG4gICAgICAgIHJldHVybiBsZWZ0IDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0IDw9IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICE9PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluc3RhbmNlb2Y6XG4gICAgICAgIHJldHVybiBsZWZ0IGluc3RhbmNlb2YgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0IDw8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUmlnaHRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj4gcmlnaHQ7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogRXhwci5Mb2dpY2FsKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5yYXcoZXhwci5sZWZ0KTtcbiAgICBjb25zdCB1c2VMZWZ0ID0gZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuT3IgPyB0aGlzLnJlYWQobGVmdCkgOiAhdGhpcy5yZWFkKGxlZnQpO1xuICAgIHJldHVybiB1c2VMZWZ0ID8gbGVmdCA6IHRoaXMucmF3KGV4cHIucmlnaHQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogRXhwci5UZXJuYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5yYXcodGhpcy5ldmFsdWF0ZShleHByLmNvbmRpdGlvbikgPyBleHByLnRoZW5FeHByIDogZXhwci5lbHNlRXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROdWxsQ29hbGVzY2luZ0V4cHIoZXhwcjogRXhwci5OdWxsQ29hbGVzY2luZyk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMucmF3KGV4cHIubGVmdCk7XG4gICAgcmV0dXJuIHRoaXMucmVhZChsZWZ0KSA9PSBudWxsID8gdGhpcy5yYXcoZXhwci5yaWdodCkgOiBsZWZ0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEV4cHIuR3JvdXBpbmcpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnJhdyhleHByLmV4cHJlc3Npb24pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TGl0ZXJhbEV4cHIoZXhwcjogRXhwci5MaXRlcmFsKTogYW55IHtcbiAgICByZXR1cm4gZXhwci52YWx1ZTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFVuYXJ5RXhwcihleHByOiBFeHByLlVuYXJ5KTogYW55IHtcbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICAgIHJldHVybiAtdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICAgIHJldHVybiAhdGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRpbGRlOlxuICAgICAgICByZXR1cm4gfnRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzTWludXM6XG4gICAgICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLnJpZ2h0LCBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5QbHVzUGx1cyA/IDEgOiAtMSwgdHJ1ZSk7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gc2hvdWxkIGJlIHVucmVhY2hhYmxlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHZpc2l0Q2FsbEV4cHIoZXhwcjogRXhwci5DYWxsKTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMuaW52b2tlKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE5ld0V4cHIoZXhwcjogRXhwci5OZXcpOiBhbnkge1xuICAgIGNvbnN0IGNsYXp6ID0gdGhpcy5ldmFsdWF0ZShleHByLmNsYXp6KTtcblxuICAgIGlmICh0eXBlb2YgY2xhenogIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhpcy5lcnJvcihcbiAgICAgICAgS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyxcbiAgICAgICAgeyBjbGF6ejogY2xhenogfSxcbiAgICAgICAgZXhwci5saW5lXG4gICAgICApO1xuICAgIH1cblxuICAgIHJldHVybiBuZXcgY2xhenooLi4udGhpcy52YWx1ZXMoZXhwci5hcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBFeHByLkRpY3Rpb25hcnkpOiBhbnkge1xuICAgIGNvbnN0IGRpY3Q6IGFueSA9IHt9O1xuICAgIGZvciAoY29uc3QgcHJvcGVydHkgb2YgZXhwci5wcm9wZXJ0aWVzKSB7XG4gICAgICBpZiAocHJvcGVydHkgaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkge1xuICAgICAgICBPYmplY3QuYXNzaWduKGRpY3QsIHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU3ByZWFkKS52YWx1ZSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLmtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TZXQpLnZhbHVlKTtcbiAgICAgICAgZGljdFtrZXldID0gdmFsdWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBkaWN0O1xuICB9XG5cbiAgcHVibGljIHZpc2l0VHlwZW9mRXhwcihleHByOiBFeHByLlR5cGVvZik6IGFueSB7XG4gICAgcmV0dXJuIHR5cGVvZiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RWFjaEV4cHIoZXhwcjogRXhwci5FYWNoKTogYW55IHtcbiAgICByZXR1cm4gW1xuICAgICAgZXhwci5uYW1lLmxleGVtZSxcbiAgICAgIGV4cHIua2V5Py5sZXhlbWUgPz8gbnVsbCxcbiAgICAgIHRoaXMuZXZhbHVhdGUoZXhwci5pdGVyYWJsZSksXG4gICAgXTtcbiAgfVxuXG4gIHZpc2l0Vm9pZEV4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG5cbiAgdmlzaXREZWJ1Z0V4cHIoZXhwcjogRXhwci5Wb2lkKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICAgIGNvbnNvbGUubG9nKHJlc3VsdCk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cbn1cblxuLy8gVGhlIHJlbmRlcmVyIHJldXNlcyBzeW50YXggdHJlZXMgYWNyb3NzIHNjb3Blcy4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnNcbi8vIGNhbiByZWNvcmQgcmVzdWx0cyBvbiB0aG9zZSB0cmVlcywgc28gb25seSBjYWNoZSBpbiB0aGlzIGltcGxlbWVudGF0aW9uLlxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlSW50ZXJwcmV0ZXIgZXh0ZW5kcyBJbnRlcnByZXRlciB7XG4gIHByaXZhdGUgZXhwcmVzc2lvbnMgPSBuZXcgTWFwPHN0cmluZywgRXhwci5FeHByW10+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7IHN1cGVyKGZhbHNlKTsgfVxuXG4gIHB1YmxpYyBldmFsdWF0ZShleHByOiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4gdGhpcy5yZWFkKGV4cHIuYWNjZXB0KHRoaXMpKTtcbiAgfVxuXG4gIHByb3RlY3RlZCByYXcoZXhwcjogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIGV4cHIuYWNjZXB0KHRoaXMpO1xuICB9XG5cbiAgLy8gRG90dGVkIHRlbXBsYXRlIHByb3BlcnRpZXMgaGF2ZSBhIGZpeGVkIHN0cmluZyBrZXkuIENvbXB1dGVkIGtleXNcbiAgLy8gc3RpbGwgZXZhbHVhdGUgaW4gc2NvcGUsIG9ubHkgYWZ0ZXIgdGhlIG9wdGlvbmFsIHJlY2VpdmVyIGNoZWNrLlxuICBwcm90ZWN0ZWQgbWVtYmVyS2V5KGtleTogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIGtleSBpbnN0YW5jZW9mIEV4cHIuS2V5ID8ga2V5Lm5hbWUubGl0ZXJhbCA6IHRoaXMuZXZhbHVhdGUoa2V5KTtcbiAgfVxuXG4gIHByb3RlY3RlZCByZWFkKHZhbHVlOiBhbnksIGtleT86IEV4cHIuRXhwcik6IGFueSB7XG4gICAgaWYgKCEodmFsdWUgaW5zdGFuY2VvZiBTaWduYWwpKSByZXR1cm4gdmFsdWU7XG4gICAgLy8gS2VlcCBleHBsaWNpdCAudmFsdWUgYW5kIG1ldGhvZHMgc3VjaCBhcyAucGVlaygpIG9uIHRoZSBzaWduYWwuXG4gICAgaWYgKGtleSBpbnN0YW5jZW9mIEV4cHIuS2V5IHx8IGtleSBpbnN0YW5jZW9mIEV4cHIuTGl0ZXJhbCkge1xuICAgICAgY29uc3QgbmFtZSA9IGtleSBpbnN0YW5jZW9mIEV4cHIuS2V5ID8ga2V5Lm5hbWUubGV4ZW1lIDoga2V5LnZhbHVlO1xuICAgICAgaWYgKG5hbWUgPT09IFwidmFsdWVcIiB8fCBuYW1lID09PSBcInBlZWtcIiB8fCBuYW1lID09PSBcIm9uQ2hhbmdlXCIgfHxcbiAgICAgICAgICBuYW1lID09PSBcIndyaXRhYmxlXCIgfHwgbmFtZSA9PT0gXCJ1bnN1YnNjcmliZVwiKSByZXR1cm4gdmFsdWU7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZS52YWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCBkZXN0aW5hdGlvbihvYmplY3Q6IGFueSwga2V5OiBQcm9wZXJ0eUtleSkge1xuICAgIC8vIEtleWVkIGNvbXBvbmVudCBwcm9wcyBjYW4gYmUgc3RvcmVkIGJlaGluZCBmcmFtZXdvcmstb3duZWQgYWNjZXNzb3JzLlxuICAgIGNvbnN0IGZpZWxkID0ga2V5ZWRBcmdzLmdldChvYmplY3QpID8gb2JqZWN0W2tleV0gOiBkZXNjcmlwdG9yKG9iamVjdCwga2V5KT8udmFsdWU7XG4gICAgcmV0dXJuIGZpZWxkIGluc3RhbmNlb2YgU2lnbmFsID8geyBvYmplY3Q6IGZpZWxkLCBrZXk6IFwidmFsdWVcIiB9IDogeyBvYmplY3Q6IG9iamVjdCwga2V5OiBrZXkgfTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0ZW1wbGF0ZVBhcnNlKHNvdXJjZTogc3RyaW5nLCBlYWNoID0gZmFsc2UpIHtcbiAgICAvLyBVc2UgdGhlIHNvdXJjZSBkaXJlY3RseSBvbiBob3QgcmVhZHMuIE9ubHkgZm9yZWFjaCBwcm9kdWNlcyBhbiBFYWNoXG4gICAgLy8gcm9vdCwgc28gdGhlIHNhbWUgdGV4dCBpbiB0aGUgb3RoZXIgZ3JhbW1hciBzdGlsbCBnZXRzIHZhbGlkYXRlZC5cbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLmV4cHJlc3Npb25zLmdldChzb3VyY2UpO1xuICAgIGlmIChjYWNoZWQgJiYgKGNhY2hlZFswXSBpbnN0YW5jZW9mIEV4cHIuRWFjaCkgPT09IGVhY2gpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuZXhwcmVzc2lvbnMuc2l6ZSA+PSA1MTIpIHRoaXMuZXhwcmVzc2lvbnMuZGVsZXRlKHRoaXMuZXhwcmVzc2lvbnMua2V5cygpLm5leHQoKS52YWx1ZSEpO1xuICAgIHRoaXMuZXhwcmVzc2lvbnMuc2V0KHNvdXJjZSwgZXhwcmVzc2lvbnMpO1xuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHB1YmxpYyBleGVjdXRlKHNvdXJjZTogc3RyaW5nLCBzY29wZSA9IHRoaXMuc2NvcGUsIG1vZGU/OiBcImVhY2hcIiB8IFwicmVmZXJlbmNlXCIsIG9ic2VydmU/OiAodmFsdWU6IHVua25vd24pID0+IHZvaWQpIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuc2NvcGU7XG4gICAgdGhpcy5zY29wZSA9IHNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBsZXQgcmVzdWx0O1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UsIG1vZGUgPT09IFwiZWFjaFwiKSkge1xuICAgICAgICByZXN1bHQgPSBtb2RlID09PSBcInJlZmVyZW5jZVwiID8gdGhpcy5yYXcoZXhwcmVzc2lvbikgOiB0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb24pO1xuICAgICAgICAvLyBBIGxhdGVyIHN0YXRlbWVudCBjYW4gdGhyb3cgYmVmb3JlIHRoZSBldmVudCBoYW5kbGVyIHJldHVybnMuXG4gICAgICAgIG9ic2VydmU/LihyZXN1bHQpO1xuICAgICAgfVxuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIC8vIFJvd3Mgc2hhcmUgc3ludGF4LCBuZXZlciB2YWx1ZXMuIEEgc2luZ2xlIGludGVycG9sYXRpb24gbmVlZHMgbmVpdGhlclxuICAvLyBhIG5ldyBkZWxpbWl0ZXIgc2NhbiBub3IgYW4gaW50ZXJtZWRpYXRlIHN0cmluZyBvbiBzdWJzZXF1ZW50IHJlYWRzLlxuICBwcml2YXRlIHBsYWNlaG9sZGVycyA9IG5ldyBXZWFrTWFwPG9iamVjdCwgeyB0ZXh0OiBzdHJpbmc7IGV4cHJlc3Npb246IEV4cHIuRXhwciB9PigpO1xuXG4gIHB1YmxpYyByZW5kZXIobm9kZTogeyB2YWx1ZTogc3RyaW5nIH0pIHtcbiAgICBjb25zdCB0ZXh0ID0gbm9kZS52YWx1ZTtcbiAgICBjb25zdCBjYWNoZWQgPSB0aGlzLnBsYWNlaG9sZGVycy5nZXQobm9kZSk7XG4gICAgaWYgKGNhY2hlZD8udGV4dCA9PT0gdGV4dCkgcmV0dXJuIFN0cmluZyh0aGlzLmV2YWx1YXRlKGNhY2hlZC5leHByZXNzaW9uKSk7XG4gICAgaWYgKHRleHQubGVuZ3RoID4gNCAmJiB0ZXh0LnN0YXJ0c1dpdGgoXCJ7e1wiKSAmJiBpbnRlcnBvbGF0aW9uRW5kKHRleHQsIDIpID09PSB0ZXh0Lmxlbmd0aCAtIDIpIHtcbiAgICAgIGNvbnN0IGV4cHJlc3Npb25zID0gdGhpcy50ZW1wbGF0ZVBhcnNlKHRleHQuc2xpY2UoMiwgLTIpKTtcbiAgICAgIGlmIChleHByZXNzaW9ucy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgdGhpcy5wbGFjZWhvbGRlcnMuc2V0KG5vZGUsIHsgdGV4dDogdGV4dCwgZXhwcmVzc2lvbjogZXhwcmVzc2lvbnNbMF0gfSk7XG4gICAgICAgIHJldHVybiBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uc1swXSkpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQpO1xuICB9XG59XG4iLCJleHBvcnQgYWJzdHJhY3QgY2xhc3MgS05vZGU8UGFyZW50ID0gTm9kZT4ge1xuICAgIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gICAgcHVibGljIHR5cGU6IHN0cmluZztcbiAgICBwdWJsaWMgYWJzdHJhY3QgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQgPSBOb2RlPiB7XG4gICAgdmlzaXRFbGVtZW50S05vZGUoa25vZGU6IEVsZW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdEF0dHJpYnV0ZUtOb2RlKGtub2RlOiBBdHRyaWJ1dGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdFRleHRLTm9kZShrbm9kZTogVGV4dDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0Q29tbWVudEtOb2RlKGtub2RlOiBDb21tZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXREb2N0eXBlS05vZGUoa25vZGU6IERvY3R5cGU8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGNsYXNzIEVsZW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhdHRyaWJ1dGVzOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBjaGlsZHJlbjogS05vZGVbXTtcbiAgICBwdWJsaWMgc2VsZjogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgYXR0cmlidXRlczogS05vZGVbXSwgY2hpbGRyZW46IEtOb2RlW10sIHNlbGY6IGJvb2xlYW4sIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2VsZW1lbnQnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmF0dHJpYnV0ZXMgPSBhdHRyaWJ1dGVzO1xuICAgICAgICB0aGlzLmNoaWxkcmVuID0gY2hpbGRyZW47XG4gICAgICAgIHRoaXMuc2VsZiA9IHNlbGY7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWxlbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRWxlbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQXR0cmlidXRlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IHN0cmluZywgdmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnYXR0cmlidXRlJztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEF0dHJpYnV0ZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQXR0cmlidXRlJztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXh0PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICd0ZXh0JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdFRleHRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLlRleHQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIENvbW1lbnQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2NvbW1lbnQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q29tbWVudEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuQ29tbWVudCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgRG9jdHlwZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZG9jdHlwZSc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREb2N0eXBlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Eb2N0eXBlJztcbiAgICB9XG59XG5cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgU2VsZkNsb3NpbmdUYWdzLCBXaGl0ZVNwYWNlcyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgY2hpbGRyZW4odGhpcywgdGhpcy5ub2Rlcyk7XG4gICAgdGhpcy5zb3VyY2UgPSBcIlwiO1xuICAgIHJldHVybiB0aGlzLm5vZGVzO1xuICB9XG59XG5cbmZ1bmN0aW9uIG1hdGNoKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICBpZiAoIWNoZWNrKGN1cnNvciwgdGV4dCkpIHJldHVybiBmYWxzZTtcbiAgY3Vyc29yLmN1cnJlbnQgKz0gdGV4dC5sZW5ndGg7XG4gIGN1cnNvci5jb2wgKz0gdGV4dC5sZW5ndGg7XG4gIHJldHVybiB0cnVlO1xufVxuXG5mdW5jdGlvbiBhZHZhbmNlKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc/OiBzdHJpbmcgfCBzdHJpbmdbXSk6IHZvaWQge1xuICBpZiAoZW9mKGN1cnNvcikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IGBFeHBlY3RlZCBjbG9zaW5nICR7Y2xvc2luZ31gIH0pO1xuICB9XG4gIGlmIChjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSA9PT0gXCJcXG5cIikge1xuICAgIGN1cnNvci5saW5lICs9IDE7XG4gICAgY3Vyc29yLmNvbCA9IDA7XG4gIH1cbiAgY3Vyc29yLmN1cnJlbnQrKztcbiAgY3Vyc29yLmNvbCsrO1xufVxuXG5mdW5jdGlvbiBjaGVjayhjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCB0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCBjdXJzb3IuY3VycmVudCk7XG59XG5cbmZ1bmN0aW9uIGVvZihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjdXJzb3IuY3VycmVudCA+PSBjdXJzb3Iuc291cmNlLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gZXJyb3IoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IHVua25vd24gPSB7fSk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIGN1cnNvcik7XG59XG5cbmZ1bmN0aW9uIGNoaWxkcmVuKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10sIG5hbWU/OiBzdHJpbmcpIHtcbiAgd2hpbGUgKHRydWUpIHtcbiAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgaWYgKGVvZihjdXJzb3IpKSBicmVhaztcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwvXCIpKSB7XG4gICAgICBpZiAoIW5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIG5hbWUpKSB7XG4gICAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCI+XCIpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI8IS0tXCIpKSB1bnRpbChjdXJzb3IsIFwiLS0+XCIpO1xuICAgIGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8IWRvY3R5cGVcIikgfHwgbWF0Y2goY3Vyc29yLCBcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgbm9kZXMucHVzaChuZXcgTm9kZS5Eb2N0eXBlKHVudGlsKGN1cnNvciwgXCI+XCIpLnRyaW0oKSwgY3Vyc29yLmxpbmUpKTtcbiAgICB9IGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8XCIpKSBub2Rlcy5wdXNoKGVsZW1lbnQoY3Vyc29yKSk7XG4gICAgZWxzZSB0ZXh0KGN1cnNvciwgbm9kZXMpO1xuICB9XG4gIGlmIChuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbn1cblxuZnVuY3Rpb24gZWxlbWVudChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogTm9kZS5LTm9kZSB7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIi9cIiwgXCI+XCIpO1xuICBpZiAoIW5hbWUpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICB9XG5cbiAgY29uc3QgYXR0cnMgPSBhdHRyaWJ1dGVzKGN1cnNvcik7XG5cbiAgY29uc3QgZXhwbGljaXQgPSBtYXRjaChjdXJzb3IsIFwiLz5cIik7XG4gIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gIGlmICghZXhwbGljaXQgJiYgIW1hdGNoKGN1cnNvciwgXCI+XCIpKSB7XG4gICAgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCk7XG4gIH1cbiAgY29uc3QgY29udGVudHM6IE5vZGUuS05vZGVbXSA9IFtdO1xuICBpZiAoIXNlbGYpIGNoaWxkcmVuKGN1cnNvciwgY29udGVudHMsIG5hbWUpO1xuICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRycywgY29udGVudHMsIHNlbGYsIGxpbmUpO1xufVxuXG5mdW5jdGlvbiBhdHRyaWJ1dGVzKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLkF0dHJpYnV0ZVtdIHtcbiAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICB3aGlsZSAoIWNoZWNrKGN1cnNvciwgXCI+XCIpICYmICFjaGVjayhjdXJzb3IsIFwiLz5cIikgJiYgIWVvZihjdXJzb3IpKSB7XG4gICAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICAgIGNvbnN0IG5hbWUgPSBpZGVudGlmaWVyKGN1cnNvciwgXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICBsZXQgdmFsdWUgPSBcIlwiO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPVwiKSkge1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgY29uc3QgcXVvdGUgPSBjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIFwiJ1wiKSB8fCBtYXRjaChjdXJzb3IsICdcIicpKSB2YWx1ZSA9IHVudGlsKGN1cnNvciwgcXVvdGUpO1xuICAgICAgZWxzZSB2YWx1ZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj5cIiwgXCIvPlwiKTtcbiAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICB9XG4gICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCBkZWNvZGVFbnRpdGllcyh2YWx1ZSksIGxpbmUpKTtcbiAgfVxuICByZXR1cm4gYXR0cmlidXRlcztcbn1cblxuZnVuY3Rpb24gdGV4dChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBub2RlczogTm9kZS5LTm9kZVtdKSB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgd2hpbGUgKCFlb2YoY3Vyc29yKSAmJiAhY2hlY2soY3Vyc29yLCBcIjxcIikpIHtcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcInt7XCIpKSB7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKGN1cnNvci5zb3VyY2UsIGN1cnNvci5jdXJyZW50LCBjdXJzb3IpO1xuICAgICAgd2hpbGUgKGN1cnNvci5jdXJyZW50IDwgZW5kICsgMikgYWR2YW5jZShjdXJzb3IpO1xuICAgIH0gZWxzZSBhZHZhbmNlKGN1cnNvcik7XG4gIH1cbiAgY29uc3QgcmF3ID0gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQpLnRyaW0oKTtcbiAgaWYgKHJhdykgbm9kZXMucHVzaChuZXcgTm9kZS5UZXh0KGRlY29kZUVudGl0aWVzKHJhdyksIGxpbmUpKTtcbn1cblxuZnVuY3Rpb24gZGVjb2RlRW50aXRpZXModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyZuYnNwOy9nLCBcIlxcdTAwYTBcIilcbiAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAucmVwbGFjZSgvJmd0Oy9nLCBcIj5cIilcbiAgICAucmVwbGFjZSgvJnF1b3Q7L2csICdcIicpXG4gICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAucmVwbGFjZSgvJmFtcDsvZywgXCImXCIpOyAvLyBtdXN0IGJlIGxhc3QgdG8gYXZvaWQgZG91YmxlLWRlY29kaW5nXG59XG5cbmZ1bmN0aW9uIGlzU3BhY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcikge1xuICByZXR1cm4gKFdoaXRlU3BhY2VzIGFzIHJlYWRvbmx5IHN0cmluZ1tdKS5pbmNsdWRlcyhjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSk7XG59XG5cbmZ1bmN0aW9uIHdoaXRlc3BhY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IHZvaWQge1xuICB3aGlsZSAoaXNTcGFjZShjdXJzb3IpKSBhZHZhbmNlKGN1cnNvcik7XG59XG5cbi8vIFRoZSBmaXJzdCBkZWxpbWl0ZXIgdmFyaWVzIGJ5IGNvbnRleHQuIEFsbCBpZGVudGlmaWVycyBlbmQgYXQgPiBvciAvPi5cbi8vIEtlZXAgdGhlIGZ1bGwgbGlzdCBmb3IgdW5maW5pc2hlZC1pbnB1dCBkaWFnbm9zdGljcy5cbnR5cGUgRGVsaW1pdGVycyA9IFtcIi9cIiwgXCI+XCJdIHwgW1wiPVwiLCBcIj5cIiwgXCIvPlwiXSB8IFtcIj5cIiwgXCIvPlwiXTtcblxuZnVuY3Rpb24gaWRlbnRpZmllcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCAuLi5jbG9zaW5nOiBEZWxpbWl0ZXJzKTogc3RyaW5nIHtcbiAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICB3aGlsZSAoIWlzU3BhY2UoY3Vyc29yKSkge1xuICAgIGNvbnN0IGMgPSBjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XTtcbiAgICBpZiAoYyA9PT0gXCI+XCIgfHwgYyA9PT0gY2xvc2luZ1swXSB8fCAoYyA9PT0gXCIvXCIgJiYgY2hlY2soY3Vyc29yLCBcIi8+XCIpKSkgYnJlYWs7XG4gICAgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICB9XG4gIGNvbnN0IG5hbWUgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIHJldHVybiBuYW1lO1xufVxuXG5mdW5jdGlvbiB1bnRpbChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICB3aGlsZSAoIW1hdGNoKGN1cnNvciwgY2xvc2luZykpIGFkdmFuY2UoY3Vyc29yLCBjbG9zaW5nKTtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgYmF0Y2ggfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gQm90aCBrZXllZCByZWZyZXNoZXMgYW5kIGFzeW5jaHJvbm91cyByZXNvdXJjZXMgcHVibGlzaCBpbnRvIHNoYXJlZFxuLy8gZ3JhcGhzLiBUaGUgZmlyc3QgZmFpbGluZyBjb21wdXRlZCBvd25zIGl0cyBlcnJvci4gQSBiaW5kaW5nIG9yIGVmZmVjdFxuLy8gdGhhdCBhbHJlYWR5IHJlcG9ydGVkIGl0IGxlYXZlcyBhIG51bGwgZW50cnkgdG8gcHJldmVudCBhIHNlY29uZCByZXBvcnQuXG5sZXQgZmFpbHVyZXM6IE1hcDx1bmtub3duLCBDb21wb25lbnQgfCBudWxsPiB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdGYWlsZWQoZXJyb3I6IHVua25vd24pIHtcbiAgZmFpbHVyZXM/LnNldChlcnJvciwgbnVsbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdWJsaXNoKG93bmVyOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHBoYXNlOiBcInJlbmRlclwiIHwgXCJ3YXRjaGVyXCIsIHJlZnJlc2g6ICgpID0+IHZvaWQpIHtcbiAgaWYgKGZhaWx1cmVzKSByZXR1cm4gcmVmcmVzaCgpO1xuICBmYWlsdXJlcyA9IG5ldyBNYXAoKTtcbiAgdHJ5IHsgYmF0Y2gocmVmcmVzaCk7IH1cbiAgY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc3Qgc291cmNlID0gZmFpbHVyZXMuZ2V0KGVycm9yKTtcbiAgICAvLyBBIGhhbmRsZXIgY2FuIHN5bmNocm9ub3VzbHkgc3RhcnQgYW4gaW5kZXBlbmRlbnQgcHVibGljYXRpb24uXG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIHBoYXNlLCBzb3VyY2UgPz8gb3duZXIpO1xuICAgIHJldHVybjtcbiAgfVxuICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG93bmVkQ29tcHV0YXRpb248VD4ob3duZXI6IENvbXBvbmVudCwgZm46ICgpID0+IFQpIHtcbiAgcmV0dXJuICgpID0+IHtcbiAgICB0cnkgeyByZXR1cm4gZm4oKTsgfVxuICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IGFib3J0T3duZXIsIG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHB1Ymxpc2ggfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCBzaWduYWwsIFNpZ25hbE9wdGlvbnMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG50eXBlIFJlc3VsdDxUPiA9IHsgdmFsdWU6IFQgfSB8IHsgZXJyb3I6IHVua25vd24gfTtcblxuLy8gQSBwcm9taXNlIGNhbiBvdXRsaXZlIGV2ZXJ5IGNvbXBvbmVudCB0aGF0IHVzZWQgaXQuIEdpdmUgaXQgb25seSBhXG4vLyBkZXRhY2hhYmxlIGNhbGxiYWNrLCBuZXZlciBhIGNsb3N1cmUgb3ZlciB0aGUgbG9hZGVyIG9yIHByZXZpb3VzIHZhbHVlLlxuY2xhc3MgUmVxdWVzdDxUPiB7XG4gIGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbW1pdD86IChyZXN1bHQ6IFJlc3VsdDxUPikgPT4gdm9pZDtcblxuICBhYm9ydCgpIHtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgICBhYm9ydE93bmVyKHRoaXMuY29udHJvbGxlcik7XG4gICAgdGhpcy5jb250cm9sbGVyID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgbGlzdGVuKHByb21pc2U6IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIGxldCByZXN1bHQ6IFJlc3VsdDxUPjtcbiAgICB0cnkgeyByZXN1bHQgPSB7IHZhbHVlOiBhd2FpdCBwcm9taXNlIH07IH1cbiAgICBjYXRjaCAoZXJyb3IpIHsgcmVzdWx0ID0geyBlcnJvcjogZXJyb3IgfTsgfVxuICAgIHRoaXMuY29tbWl0Py4ocmVzdWx0KTtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG4vKiogRGVwZW5kZW5jaWVzIHJlYWQgc3luY2hyb25vdXNseSBieSBsb2FkIHJlc3RhcnQgdGhlIHJlcXVlc3QuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVSZXNvdXJjZTxUPihcbiAgbG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgb3duZXI/OiBDb21wb25lbnRcbikge1xuICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdXBkYXRlID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4gcHVibGlzaChvd25lciwgXCJ3YXRjaGVyXCIsICgpID0+IHsgc3RhdGUudmFsdWUgPSBuZXh0OyB9KTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSB1cGRhdGUoeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIGxvYWRpbmc6IHRydWUgfSk7XG4gICAgaWYgKCFyZXF1ZXN0LmNvbnRyb2xsZXIpIHJldHVybjtcbiAgICByZXF1ZXN0LmNvbW1pdCA9IHJlc3VsdCA9PiB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIC4uLnJlc3VsdCwgbG9hZGluZzogZmFsc2UgfSk7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcmVxdWVzdC5saXN0ZW4obG9hZChyZXF1ZXN0LmNvbnRyb2xsZXIuc2lnbmFsKSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlcXVlc3QuY29tbWl0Py4oeyBlcnJvcjogZXJyb3IgfSk7XG4gICAgfVxuICB9LCBhYm9ydCk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSk7XG4gICAgc3RvcCgpO1xuICAgIGNhbmNlbCgpO1xuICAgIC8vIEEgcmV0YWluZWQgcmVxdWVzdCBoYW5kbGUgc2hvdWxkIHJlbGVhc2UgaXRzIGxvYWRlciBhbmQgb3duZXIgdG9vLlxuICAgIGxvYWQgPSBvd25lciA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBvbkFib3J0KGFib3J0LCBkaXNwb3NlKTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQsIG93bmVkQ29tcHV0YXRpb24gfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsga2V5ZWRBcmdzIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmZ1bmN0aW9uIHJlcG9ydFdhdGNoZXIob3duZXI6IENvbXBvbmVudCwgZXJyb3I6IHVua25vd24pIHtcbiAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpKTtcbn1cblxuLy8gU2hhcmVkIHNpZ25hbHMgY2FuIGJlIHdyaXR0ZW4gYnkgYW5vdGhlciBhcHBsaWNhdGlvbi4gUmVwb3J0IGZhaWx1cmVzIHRvXG4vLyB0aGUgb2JzZXJ2ZXIncyBvd25lciwgaW5jbHVkaW5nIHJlamVjdGlvbnMgYWZ0ZXIgdGhlIGluaXRpYXRpbmcgZXZlbnQgZW5kcy5cbmZ1bmN0aW9uIG93bmVkQ2FsbGJhY2s8QXJncyBleHRlbmRzIHVua25vd25bXT4ob3duZXI6IENvbXBvbmVudCwgZm46ICguLi5hcmdzOiBBcmdzKSA9PiB1bmtub3duKSB7XG4gIGNvbnN0IHJlcG9ydCA9IHJlcG9ydFdhdGNoZXIuYmluZChudWxsLCBvd25lcik7XG4gIHJldHVybiAoLi4uYXJnczogQXJncykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBmbiguLi5hcmdzKTtcbiAgICAgIGlmIChyZXN1bHQpIHVudHJhY2tlZCgoKSA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgb3duZXIsIHJlcG9ydCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgfVxuICB9O1xufVxuXG4vLyBNb3N0IHByb3BzIGFyZSBzbmFwc2hvdHMuIE9ubHkgcmV1c2VkIGhvc3RzIHdpdGggY29tcG9uZW50LW93bmVkXG4vLyBvYnNlcnZlcnMgbmVlZCB0byB0cmFjayByZXBsYWNlbWVudCBvZiBpbmRpdmlkdWFsIGFyZ3VtZW50IHZhbHVlcy5cbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZ2V0KGFyZ3MpID09PSBmYWxzZSkge1xuICAgIGtleWVkQXJncy5zZXQoYXJncywgdHJ1ZSk7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvd25lci4kYWJvcnRDb250cm9sbGVyO1xufVxuXG5pbnRlcmZhY2UgQ29tcG9uZW50QXJnczxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIGFyZ3M6IFRBcmdzO1xuICAkYWJvcnRDb250cm9sbGVyPzogQWJvcnRDb250cm9sbGVyO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbXBvbmVudDxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIHN0YXRpYyB0ZW1wbGF0ZT86IHN0cmluZztcbiAgYXJnczogVEFyZ3M7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xuICAkYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXI7XG4gICRyZW5kZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByb3BzPzogQ29tcG9uZW50QXJnczxUQXJncz4pIHtcbiAgICB0aGlzLiRhYm9ydENvbnRyb2xsZXIgPSBwcm9wcz8uJGFib3J0Q29udHJvbGxlciA/PyBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdGhpcy5hcmdzID0gcHJvcHM/LmFyZ3MgPz8ge30gYXMgVEFyZ3M7XG4gICAgaWYgKHByb3BzPy5yZWYpIHtcbiAgICAgIHRoaXMucmVmID0gcHJvcHMucmVmO1xuICAgICAgY29uc3Qgc2NvcGUgPSAodGhpcy5jb25zdHJ1Y3RvciBhcyBhbnkpLiRzY29wZTtcbiAgICAgIGlmIChzY29wZSAhPT0gdW5kZWZpbmVkICYmIHRoaXMucmVmIGluc3RhbmNlb2YgRWxlbWVudCkgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwodGhpcy5yZWYsIFwiZGF0YS1rLXNjb3BlXCIsIHNjb3BlKTtcbiAgICB9XG4gICAgaWYgKHByb3BzPy50cmFuc3BpbGVyKSB7XG4gICAgICB0aGlzLnRyYW5zcGlsZXIgPSBwcm9wcy50cmFuc3BpbGVyO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgcmVhY3RpdmUgZWZmZWN0IHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogUnVucyBpbW1lZGlhdGVseSBhbmQgcmUtcnVucyB3aGVuIGFueSBzaWduYWwgZGVwZW5kZW5jeSBjaGFuZ2VzLlxuICAgKi9cbiAgZWZmZWN0KGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgcmF3RWZmZWN0KG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICAvKipcbiAgICogV2F0Y2hlcyBhIHNwZWNpZmljIHNpZ25hbCBmb3IgY2hhbmdlcy5cbiAgICogRG9lcyBOT1QgcnVuIGltbWVkaWF0ZWx5LlxuICAgKi9cbiAgd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+KTogdm9pZCB7XG4gICAgc2lnLm9uQ2hhbmdlKG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCB0aGlzLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSBjb21wdXRlZCBzaWduYWwgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBUaGUgaW50ZXJuYWwgZWZmZWN0IGlzIGF1dG9tYXRpY2FsbHkgY2xlYW5lZCB1cCB3aGVuIHRoZSBjb21wb25lbnQgaXMgZGVzdHJveWVkLlxuICAgKi9cbiAgY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQpOiBTaWduYWw8VD4ge1xuICAgIHJldHVybiByYXdDb21wdXRlZChvd25lZENvbXB1dGF0aW9uKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIGxpZmV0aW1lKHRoaXMpLCB0aGlzKTtcbiAgfVxuXG4gIG9uTW91bnQoKSB7IH1cbiAgb25SZW5kZXIoKSB7IH1cbiAgb25DaGFuZ2VzKCkgeyB9XG4gIG9uRGVzdHJveSgpIHsgfVxuICBvbkVycm9yPyhlcnJvcjogRXJyb3IsIHBoYXNlOiBzdHJpbmcpOiB2b2lkO1xuXG4gIHJlbmRlcigpIHtcbiAgICB0aGlzLiRyZW5kZXI/LigpO1xuICB9XG59XG5cbmV4cG9ydCB0eXBlIEthc3BlckVudGl0eSA9IENvbXBvbmVudCB8IFJlY29yZDxzdHJpbmcsIGFueT4gfCBudWxsIHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgdHlwZSBDb21wb25lbnRDbGFzcyA9IHsgbmV3KGFyZ3M/OiBDb21wb25lbnRBcmdzPGFueT4pOiBDb21wb25lbnQgfTtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tcG9uZW50UmVnaXN0cnkge1xuICBbdGFnTmFtZTogc3RyaW5nXToge1xuICAgIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MgfCAoKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pO1xuICAgIG5vZGVzPzogS05vZGVbXTtcbiAgICBsYXp5PzogYm9vbGVhbjtcbiAgICBmYWxsYmFjaz86IENvbXBvbmVudENsYXNzO1xuICB9O1xufVxuIiwiaW1wb3J0IHR5cGUgeyBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IHB1Ymxpc2ggfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzayB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuLy8gQW4gaW5kZXBlbmRlbnRseSBtb3VudGVkIGFwcCBvd25zIGl0cyBjaGlsZHJlbi4gVGhlIGVuY2xvc2luZyBrZXllZCByb3dcbi8vIHN0aWxsIG93bnMgYW55IGJpbmRpbmdzIGl0IGluc3RhbGxlZCBvbiB0aGUgaG9zdCBpdHNlbGYuXG5leHBvcnQgY29uc3QgbW91bnRzID0gbmV3IFdlYWtNYXA8UmVuZGVyUGFyZW50LCBvYmplY3Q+KCk7XG5cbmV4cG9ydCB0eXBlIEJpbmRpbmcgPSAoKCkgPT4gdm9pZCkgJiB7IHJ1bj86ICgpID0+IHZvaWQgfTtcbmludGVyZmFjZSBCaW5kaW5ncyB7XG4gICRrYXNwZXJFZmZlY3RzPzogQmluZGluZ1tdIHwgbnVsbDtcbiAgJGthc3BlclJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICAka2FzcGVyRW5kPzogQ29tbWVudDtcbiAgJGthc3Blckluc3RhbmNlPzogQ29tcG9uZW50O1xufVxuXG5jb25zdCBmb3JtID0gLyogQF9fUFVSRV9fICovIFN5bWJvbC5mb3IoXCJrYXNwZXIuYmluZGluZ3NcIik7XG5jb25zdCBub2RlTmFtZSA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJub2RlTmFtZVwiKTtcbmV4cG9ydCBpbnRlcmZhY2UgQm91bmROb2RlIGV4dGVuZHMgTm9kZSwgQmluZGluZ3Mge1xuICBbZm9ybV0/OiBCaW5kaW5ncztcbn1cblxuLy8gQSBuYW1lZCBjb250cm9sIGNhbiBoaWRlIGV2ZW4gYW4gb3duIHByb3BlcnR5IG9uIGl0cyBmb3JtLiBPbmx5IGZvcm1zXG4vLyBuZWVkIGEgc2VwYXJhdGUgcmVjb3JkLiBTaGFyZSBpdHMga2V5IHdpdGggaG90IHJlbG9hZCBhbmQgb3RoZXIgY29waWVzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzRm9yKG5vZGU6IEJvdW5kTm9kZSk6IEJpbmRpbmdzIHtcbiAgaWYgKG5vZGVOYW1lKG5vZGUpICE9PSBcIkZPUk1cIikgcmV0dXJuIG5vZGU7XG4gIGlmICghbm9kZVtmb3JtXSkge1xuICAgIC8vIFJldXNlIGFuIGVhcmxpZXIgcnVudGltZSdzIGJpbmRpbmdzLiBXaGVuIGl0IHRlYXJzIGRvd24gYSBuZXdlclxuICAgIC8vIGZvcm0gaXQgY2FuIGludm9rZSB0aGlzIG9uZSBkaXNwb3NlciB3aXRob3V0IHJldGFpbmluZyBpdHMgb3duZXIuXG4gICAgaWYgKG5vZGUuJGthc3BlckVmZmVjdHMgPT09IG51bGwgfHwgQXJyYXkuaXNBcnJheShub2RlLiRrYXNwZXJFZmZlY3RzKSB8fCBub2RlLiRrYXNwZXJJbnN0YW5jZT8ucmVmID09PSBub2RlKSByZXR1cm4gbm9kZTtcbiAgICBub2RlW2Zvcm1dID0ge307XG4gICAgaWYgKCFub2RlLiRrYXNwZXJFZmZlY3RzKSBub2RlLiRrYXNwZXJFZmZlY3RzID0gWygpID0+IGRlc3Ryb3lOb2RlKG5vZGUpXTtcbiAgfVxuICByZXR1cm4gbm9kZVtmb3JtXTtcbn1cblxuLy8gQSBmb3JtIGNvbnRyb2wgbmFtZWQgYWZ0ZXIgYSBET00gcHJvcGVydHkgc2hhZG93cyB0aGUgbmF0aXZlIGdldHRlci5cbmZ1bmN0aW9uIG5hdGl2ZTxLIGV4dGVuZHMga2V5b2YgTm9kZT4oa2V5OiBLKSB7XG4gIGxldCBnZXQ6ICgpID0+IE5vZGVbS107XG4gIHJldHVybiAobm9kZTogTm9kZSk6IE5vZGVbS10gPT4gKGdldCA/Pz0gZGVzY3JpcHRvcihOb2RlLnByb3RvdHlwZSwga2V5KS5nZXQpLmNhbGwobm9kZSk7XG59XG5cbmV4cG9ydCBjb25zdCBuZXh0U2libGluZyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJuZXh0U2libGluZ1wiKTtcbmV4cG9ydCBjb25zdCBmaXJzdENoaWxkID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImZpcnN0Q2hpbGRcIik7XG5leHBvcnQgY29uc3QgcGFyZW50Tm9kZSA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJwYXJlbnROb2RlXCIpO1xuY29uc3QgbGFzdENoaWxkID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImxhc3RDaGlsZFwiKTtcbmNvbnN0IHByZXZpb3VzU2libGluZyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJwcmV2aW91c1NpYmxpbmdcIik7XG5leHBvcnQgY29uc3QgY2hpbGROb2RlcyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJjaGlsZE5vZGVzXCIpO1xuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tFZmZlY3Qobm9kZTogQm91bmROb2RlLCBzdG9wOiBCaW5kaW5nKSB7XG4gIC8vIEluaXRpYWwgZXZhbHVhdGlvbiBjYW4gc3luY2hyb25vdXNseSByZXBsYWNlIHRoZSBjb250YWluaW5nIGFwcC5cbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKTtcbiAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgaWYgKGVmZmVjdHMpIGVmZmVjdHMucHVzaChzdG9wKTtcbiAgZWxzZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKSkge1xuICBpZiAoYmluZGluZ3MuJGthc3Blckluc3RhbmNlICYmIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSB7XG4gICAgcHVibGlzaChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UsIFwicmVuZGVyXCIsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlLCBiaW5kaW5ncykpO1xuICB9IGVsc2UgcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKTtcbn1cblxuZnVuY3Rpb24gcmVmcmVzaEJpbmRpbmdzKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3M6IEJpbmRpbmdzKSB7XG4gIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoPy4oKTtcbiAgYmluZGluZ3MuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICBpZiAoIW1vdW50cy5oYXMobm9kZSkpIHJlZnJlc2hDaGlsZHJlbihmaXJzdENoaWxkKG5vZGUpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0ZvcihjaGlsZCk7XG4gICAgY29uc3QgbmV4dCA9IG5leHRTaWJsaW5nKGJpbmRpbmdzLiRrYXNwZXJFbmQgPz8gY2hpbGQpO1xuICAgIHJlZnJlc2hOb2RlKGNoaWxkLCBiaW5kaW5ncyk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gYmluZGluZ3MuJGthc3Blckluc3RhbmNlO1xuICBpZiAoIWluc3RhbmNlKSByZXR1cm47XG4gIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGluc3RhbmNlLiRyZW5kZXIgPSB1bmRlZmluZWQ7XG4gIHRyeSB7XG4gICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkRlc3Ryb3lcIik7XG4gIH0gZmluYWxseSB7XG4gICAgYWJvcnRPd25lcihpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxufVxuXG4vLyBOYW1lZCBmb3JtIGNvbnRyb2xzIGNhbiBzaGFkb3cgbWV0aG9kcyBvbiB0aGVpciBwYXJlbnQuXG5leHBvcnQgZnVuY3Rpb24gZGV0YWNoKG5vZGU6IE5vZGUsIGV4cGVjdGVkPzogTm9kZSkge1xuICBjb25zdCBwYXJlbnQgPSBwYXJlbnROb2RlKG5vZGUpO1xuICBpZiAocGFyZW50ICYmIChleHBlY3RlZCA9PT0gdW5kZWZpbmVkIHx8IHBhcmVudCA9PT0gZXhwZWN0ZWQpKSBOb2RlLnByb3RvdHlwZS5yZW1vdmVDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVOb2RlKG5vZGU6IE5vZGUpIHtcbiAgZGVzdHJveU5vZGUobm9kZSk7XG4gIGRldGFjaChub2RlKTtcbn1cblxuLy8gS2VlcCBkaXNwb3NlZCBub2RlcyByZXNlcnZlZCB0aHJvdWdoIGV2ZXJ5IHNpYmxpbmcgaG9vay4gQSBjYWxsZXIgY2FuXG4vLyBleHBsaWNpdGx5IHJldXNlIHRoZSBjb250YWluZXIgYWdhaW4gb25jZSB0aGlzIHRlYXJkb3duIGhhcyBmaW5pc2hlZC5cbmV4cG9ydCBjb25zdCByZXRpcmluZzogTm9kZVtdID0gW107XG5cbi8vIFNuYXBzaG90IHNpYmxpbmdzIGJlZm9yZSBhbnkgaG9vayBjYW4gbXV0YXRlIHRoZSBsaXZlIE5vZGVMaXN0LiBTdGFja1xuLy8gdGhlbSBpbiByZXZlcnNlIHNvIGRpc3Bvc2FsIHZpc2l0cyBlYWNoIHN1YnRyZWUgaW4gZG9jdW1lbnQgb3JkZXIuXG5mdW5jdGlvbiBwdXNoTm9kZXMoc3RhY2s6IEJvdW5kTm9kZVtdLCBub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgZm9yIChsZXQgaSA9IG5vZGVzLmxlbmd0aDsgaTspIHN0YWNrLnB1c2gobm9kZXNbLS1pXSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZXMobm9kZXM6IEFycmF5TGlrZTxCb3VuZE5vZGU+KSB7XG4gIGNvbnN0IHN0YXJ0ID0gcmV0aXJpbmcubGVuZ3RoO1xuICBjb25zdCBzdGFjazogQm91bmROb2RlW10gPSBbXTtcbiAgcHVzaE5vZGVzKHN0YWNrLCBub2Rlcyk7XG4gIHRyeSB7XG4gICAgd2hpbGUgKHN0YWNrLmxlbmd0aCkge1xuICAgICAgY29uc3Qgbm9kZSA9IHN0YWNrLnBvcCgpITtcbiAgICAgIHJldGlyaW5nLnB1c2gobm9kZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICAgICAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICAgICAgLy8gQSBsZWdhY3kgcnVudGltZSBjbGVhcnMgdGhlIHN0cmluZyBtYXJrZXIgd2hlbiBpdCByZWNsYWltcyBhIGZvcm0uXG4gICAgICAvLyBJbiB0aGF0IGNhc2UgaXRzIG5ldyBkZXNjZW5kYW50cyBzdGlsbCBuZWVkIGEgdmlzaXQuXG4gICAgICBpZiAoZWZmZWN0cyA9PT0gbnVsbCAmJiBub2RlLiRrYXNwZXJFZmZlY3RzICE9PSB1bmRlZmluZWQpIGNvbnRpbnVlO1xuICAgICAgYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAgICAgLy8gTmFtZWQgY29udHJvbHMgY2FuIHNpbGVudGx5IG1hc2sgYSBzdWNjZXNzZnVsIHdyaXRlLiBLZWVwIHRoZSBzeW1ib2wuXG4gICAgICBpZiAoYmluZGluZ3MgIT09IG5vZGUpIFJlZmxlY3Quc2V0KG5vZGUsIFwiJGthc3BlckVmZmVjdHNcIiwgbnVsbCk7XG4gICAgICAvLyBTbmFwc2hvdCBkZXNjZW5kYW50cyBiZWZvcmUgaW52b2tpbmcgaG9va3MsIHdpdGhvdXQgbWF0ZXJpYWxpemluZyBhXG4gICAgICAvLyBsaXZlIE5vZGVMaXN0IGZvciBlYWNoIGVsZW1lbnQgaW4gdGhlIHJldGlyaW5nIHN1YnRyZWUuXG4gICAgICBmb3IgKGxldCBjaGlsZCA9IGxhc3RDaGlsZChub2RlKTsgY2hpbGQ7IGNoaWxkID0gcHJldmlvdXNTaWJsaW5nKGNoaWxkKSkgc3RhY2sucHVzaChjaGlsZCk7XG4gICAgICBkZXN0cm95SW5zdGFuY2Uobm9kZSwgYmluZGluZ3MpO1xuICAgICAgaWYgKGVmZmVjdHMpIGZvciAoY29uc3Qgc3RvcCBvZiBlZmZlY3RzKSBzdG9wKCk7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlclJlZnJlc2gpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaDtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyRW5kKSBkZWxldGUgYmluZGluZ3MuJGthc3BlckVuZDtcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgcmV0aXJpbmcubGVuZ3RoID0gc3RhcnQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXI6IEVsZW1lbnQpIHtcbiAgZGVzdHJveU5vZGVzKGNoaWxkTm9kZXMoY29udGFpbmVyKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgZGVzdHJveU5vZGVzKFtub2RlXSk7XG59XG5cbi8vIEtlZXAgRG9jdW1lbnRGcmFnbWVudCBhbmQgU2hhZG93Um9vdCBtZXRob2RzIG9uIHRoZWlyIG93biByZWNlaXZlci5cbmV4cG9ydCBmdW5jdGlvbiBwYXJlbnRNZXRob2RzKG5vZGU6IE5vZGUpIHtcbiAgcmV0dXJuIChcInRhZ05hbWVcIiBpbiBub2RlID8gRWxlbWVudC5wcm90b3R5cGUgOiBub2RlKSBhcyBQYXJlbnROb2RlICYge1xuICAgIG1vdmVCZWZvcmU/KGNoaWxkOiBOb2RlLCBiZWZvcmU6IE5vZGUgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXI6IEVsZW1lbnQsIC4uLm5vZGVzOiBOb2RlW10pIHtcbiAgcGFyZW50TWV0aG9kcyhjb250YWluZXIpLnJlcGxhY2VDaGlsZHJlbi5hcHBseShjb250YWluZXIsIG5vZGVzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxudHlwZSBUYXNrcyA9IE1hcDxvYmplY3QsIFRhc2sgfCBudWxsPjtcbmNvbnN0IHF1ZXVlID0gbmV3IE1hcDxDb21wb25lbnQsIFRhc2tzPigpO1xuY29uc3QgbmV4dFRpY2tDYWxsYmFja3M6IFRhc2tbXSA9IFtdO1xuZXhwb3J0IGxldCB1cGRhdGluZzogQ29tcG9uZW50IHwgdW5kZWZpbmVkO1xubGV0IGN1cnJlbnRUYXNrczogVGFza3MgfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmV4cG9ydCBsZXQgc3luY01vdW50OiBvYmplY3QgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIC8vIERlbGV0ZSBlYWNoIGJ1Y2tldCBiZWZvcmUgcnVubmluZyBpdC4gQSBob29rIG1heSBlbnF1ZXVlIGFub3RoZXIgdXBkYXRlXG4gIC8vIGZvciB0aGlzIGNvbXBvbmVudCwgd2hpY2ggbXVzdCBmaW5pc2ggYmVmb3JlIG5leHRUaWNrIHJlc29sdmVzLlxuICBjb25zdCBwYXNzZXMgPSBuZXcgTWFwPENvbXBvbmVudCwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IFtpbnN0YW5jZSwgdGFza3NdIG9mIHF1ZXVlKSB7XG4gICAgcXVldWUuZGVsZXRlKGluc3RhbmNlKTtcbiAgICBjb25zdCBjb3VudCA9IChwYXNzZXMuZ2V0KGluc3RhbmNlKSA/PyAwKSArIDE7XG4gICAgcGFzc2VzLnNldChpbnN0YW5jZSwgY291bnQpO1xuICAgIGlmIChjb3VudCA+IDEwMCkge1xuICAgICAgaWYgKGNvdW50ID09PSAxMDEpIGhhbmRsZUVycm9yKG5ldyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgY29udGludWU7XG4gICAgICB1cGRhdGluZyA9IGluc3RhbmNlO1xuICAgICAgY3VycmVudFRhc2tzID0gdGFza3M7XG4gICAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgIH1cbiAgICAgIC8vIEEgcHJvcGVydHkgc2V0dGVyIGNhbiBzY2hlZHVsZSBhbm90aGVyIHJlbmRlci4gVGhlIGN1cnJlbnQgdGFza1xuICAgICAgLy8gaXRlcmF0b3IgaXMgZXhoYXVzdGVkLCBzbyBzZW5kIGFueSBuZXcgd29yayB0byB0aGUgbmV4dCBwYXNzLlxuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY29tbWl0cykge1xuICAgICAgICBmb3IgKGNvbnN0IHRhc2sgb2YgY29tbWl0cy52YWx1ZXMoKSkge1xuICAgICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIHJ1blRhc2soaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuVGFzayh1bmRlZmluZWQsIGNiKTtcbn1cblxuZnVuY3Rpb24gc2NoZWR1bGUoKSB7XG4gIGlmIChpc1NjaGVkdWxlZCkgcmV0dXJuO1xuICBpc1NjaGVkdWxlZCA9IHRydWU7XG4gIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlVXBkYXRlKGluc3RhbmNlOiBDb21wb25lbnQsIHRhc2s6IFRhc2ssIGJpbmRpbmc/OiBvYmplY3QpIHtcbiAgLy8gRGlyZWN0IHZpc2l0b3IgY2FsbHMgbWF5IGhhdmUgbm8gY29tcG9uZW50IHRvIHNjaGVkdWxlLlxuICBpZiAoc3luY01vdW50IHx8ICFpbnN0YW5jZSkge1xuICAgIHRhc2soKTtcbiAgICAvLyBEdXJpbmcgc3luYyBtb3VudCwgd2UgZG9uJ3QgY2FsbCBvbkNoYW5nZXMgb3Igb25SZW5kZXIgaGVyZS5cbiAgICAvLyBvblJlbmRlciBpcyBjYWxsZWQgbWFudWFsbHkgYXQgdGhlIGVuZCBvZiB0cmFuc3BpbGUvYm9vdHN0cmFwLlxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE5ldyBiaW5kaW5ncyBjcmVhdGVkIGJ5IGEgc3RydWN0dXJhbCBkaXJlY3RpdmUgYmVsb25nIHRvIGl0cyByZW5kZXIuXG4gIGlmIChiaW5kaW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWx1ZUNoYW5nZWQoZWxlbWVudDogRWxlbWVudCwgb3duZXI6IENvbXBvbmVudCkge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICBlbHNlIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoQ29udHJvbChlbGVtZW50OiBOb2RlLCBzeW5jOiAoKSA9PiB2b2lkLCBmYWxsYmFjayA9IGZhbHNlKSB7XG4gIGlmIChmYWxsYmFjayAmJiB1cGRhdGVzLmhhcyhlbGVtZW50KSkgcmV0dXJuO1xuICB1cGRhdGVzLnNldChlbGVtZW50LCBzeW5jKTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gdXBkYXRlcy5kZWxldGUoZWxlbWVudCkpO1xufVxuXG4vLyBNYXJrIHNlbGVjdCBkZXNjZW5kYW50cyBvbmNlLiBVbnJlbGF0ZWQgdGV4dCBhbmQgc3RydWN0dXJhbCB1cGRhdGVzXG4vLyBzaG91bGQgbm90IHdhbGsgdGhlIGVudGlyZSBET00gYW5jZXN0cnkgbG9va2luZyBmb3IgYSBzZWxlY3QuXG5leHBvcnQgY29uc3Qgc2VsZWN0aW9uID0gbmV3IFdlYWtTZXQ8Tm9kZT4oKTtcblxuLy8gUmVhcHBseSB0aGUgbW9kZWwgb25jZSB0aGUgb3B0aW9uIGxpc3QsIGxhYmVscyBhbmQgdmFsdWVzIGhhdmUgc2V0dGxlZC5cbi8vIEluaXRpYWwgbW91bnRpbmcgYWxyZWFkeSBzZXRzIHRoZSB2YWx1ZSBhZnRlciByZW5kZXJpbmcgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gb3B0aW9uc0NoYW5nZWQocGFyZW50OiBOb2RlLCBpbnN0YW5jZT86IENvbXBvbmVudCkge1xuICBpZiAoIXNlbGVjdGlvbi5oYXMocGFyZW50KSB8fCAoaW5zdGFuY2UgJiYgc3luY01vdW50KSkgcmV0dXJuO1xuICBjb25zdCBzZWxlY3QgPSBFbGVtZW50LnByb3RvdHlwZS5jbG9zZXN0LmNhbGwocGFyZW50LCBcInNlbGVjdFwiKTtcbiAgaWYgKCFpbnN0YW5jZSkgc3luY0NvbnRyb2woc2VsZWN0KTtcbiAgZWxzZSBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIgJiYgbmV4dCkgcmV0dXJuO1xuICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgZWxlbWVudC52YWx1ZSA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCByZXF1aXJlcyBhIG5vbi1maWxlIGlucHV0LCB0ZXh0YXJlYSBvciBzZWxlY3RcIik7XG4gIH1cbiAgbGV0IHRhcmdldDogU2lnbmFsPGFueT47XG4gIGxldCBjb21wb3NpbmcgPSBmYWxzZTtcbiAgbGV0IGluaXRpYWw6IFNpZ25hbDx1bmtub3duPiB8IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3luYyA9ICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgZWxlbWVudC5jaGVja2VkID0gISF2YWx1ZTtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikgZWxlbWVudC5jaGVja2VkID0gZWxlbWVudC52YWx1ZSA9PT0gU3RyaW5nKHZhbHVlKTtcbiAgICBlbHNlIGlmICghY29tcG9zaW5nKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgIUFycmF5LmlzQXJyYXkodmFsdWUpID8gW10gOiB2YWx1ZSk7XG4gIH07XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KSk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgb3B0aW9uc0NoYW5nZWQgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIG1vdW50cywgcmV0aXJpbmcsIGRlc3Ryb3lDaGlsZHJlbiwgYmluZGluZ3NGb3IsIHJlcGxhY2VDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBEaWZmZXJlbnQgYXBwcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgc2FtZSByb290IGR1cmluZyBjb25zdHJ1Y3Rpb25cbi8vIG9yIHRlYXJkb3duLiBPbmx5IHRoZSBsYXRlc3QgbW91bnQgbWF5IHJlcGxhY2UgaXRzIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIGNsYWltKGNvbnRhaW5lcjogQm91bmROb2RlKSB7XG4gIGlmIChyZXRpcmluZy5pbmNsdWRlcyhjb250YWluZXIpKSByZXR1cm47XG4gIGlmIChjb250YWluZXIuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBjb250YWluZXIuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoY29udGFpbmVyKTtcbiAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IHRva2VuID0ge307XG4gIG1vdW50cy5zZXQoY29udGFpbmVyLCB0b2tlbik7XG4gIHJldHVybiB0b2tlbjtcbn1cblxuLy8gSG9va3MgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIGxpdmUgcGFyZW50IHdoaWxlIGNoaWxkcmVuIHJldGlyZS5cbi8vIE9ubHkgY2xlYXIgdGhlIERPTSBpZiB0aGUgc2FtZSBtb3VudCBzdGlsbCBvd25zIGl0IGFmdGVyIHRlYXJkb3duLlxuZXhwb3J0IGZ1bmN0aW9uIGNsZWFyKHJlbmRlcmVyOiBUcmFuc3BpbGVyIHwgdW5kZWZpbmVkLCBjb250YWluZXI6IEVsZW1lbnQsIHNpZ25hbD86IEFib3J0U2lnbmFsLCByZWxlYXNlID0gZmFsc2UpIHtcbiAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KGNvbnRhaW5lcik7XG4gIGNvbnN0IG93bmVkID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCAmJiAhc2lnbmFsPy5hYm9ydGVkO1xuICBpZiAocmVsZWFzZSkgZGVzdHJveUluc3RhbmNlKGNvbnRhaW5lcik7XG4gIGlmIChvd25lZCgpKSB7XG4gICAgaWYgKHJlbmRlcmVyKSByZW5kZXJlci5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgZWxzZSBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyKTtcbiAgfVxuICBpZiAob3duZWQoKSkge1xuICAgIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXIpO1xuICAgIG9wdGlvbnNDaGFuZ2VkKGNvbnRhaW5lcik7XG4gIH1cbiAgcmV0dXJuIG93bmVkKCk7XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuZnVuY3Rpb24gcnVudGltZUVycm9yKGNhdXNlOiB1bmtub3duLCBtZXNzYWdlID0gXCJVbmtub3duIGVycm9yXCIpIHtcbiAgY29uc3QgZXJyb3IgPSBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IG1lc3NhZ2UgfSk7XG4gIGVycm9yLmNhdXNlID0gY2F1c2U7XG4gIHJldHVybiBlcnJvcjtcbn1cblxuZnVuY3Rpb24gZGlhZ25vc3RpYyhjYXVzZTogdW5rbm93biwgdGFnPzogc3RyaW5nKSB7XG4gIHRyeSB7XG4gICAgaWYgKGNhdXNlIGluc3RhbmNlb2YgS2FzcGVyRXJyb3IpIHtcbiAgICAgIC8vIFByZXNlcnZlIGlubmVyIGxvY2F0aW9ucyB3aGlsZSBhbm5vdGF0aW5nIGEgZnJlc2ggY29weSBvZiBhXG4gICAgICAvLyBzaGFyZWQgZXJyb3IuIEZvcm1hdHRpbmcgaXRzIGFyZ3VtZW50cyB0d2ljZSBjb3VsZCBpbnZva2UgZ2V0dGVycy5cbiAgICAgIGlmIChjYXVzZS5kaXJlY3RpdmUgfHwgKHRhZyAmJiBjYXVzZS50YWdOYW1lKSkgcmV0dXJuIGNhdXNlO1xuICAgICAgY29uc3QgY29weSA9IG5ldyBLYXNwZXJFcnJvcihjYXVzZS5jb2RlKTtcbiAgICAgIGNvcHkubGluZSA9IGNhdXNlLmxpbmU7XG4gICAgICBjb3B5LmNvbCA9IGNhdXNlLmNvbDtcbiAgICAgIGNvcHkuYXJncyA9IGNhdXNlLmFyZ3M7XG4gICAgICBjb3B5LnRhZ05hbWUgPSBjYXVzZS50YWdOYW1lO1xuICAgICAgY29weS5tZXNzYWdlID0gY2F1c2UubWVzc2FnZTtcbiAgICAgIGNvcHkuY2F1c2UgPSBjYXVzZTtcbiAgICAgIHJldHVybiBjb3B5O1xuICAgIH1cbiAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlLCBTdHJpbmcoKGNhdXNlIGFzIEVycm9yKT8ubWVzc2FnZSA/PyBjYXVzZSkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKTtcbiAgfVxufVxuXG4vLyBGb3JtYXR0aW5nLCBtZXRhZGF0YSBnZXR0ZXJzIGFuZCBldmVuIGluc3RhbmNlb2YgY2FuIGZhaWwgZm9yIHVzZXIgdmFsdWVzLlxuLy8gS2VlcCB0aGUgb3JpZ2luYWwgY2F1c2UgYW5kIG5ldmVyIHRocm93IGEgZGlhZ25vc3RpYyBpbnRvIHRoZSB3cml0aW5nIGFwcC5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRXJyb3IoY2F1c2U6IHVua25vd24sIGluc3RhbmNlOiBhbnksIG5vZGU6IEtOb2RlLCBtb2RlOiBzdHJpbmcpIHtcbiAgcmV0dXJuIHVudHJhY2tlZCgoKSA9PiB7XG4gICAgY29uc3QgZXJyID0gZGlhZ25vc3RpYyhjYXVzZSk7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChlcnIuZGlyZWN0aXZlKSByZXR1cm4gZXJyO1xuXG4gICAgICBjb25zdCBzb3VyY2UgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/LiRzb3VyY2U7XG4gICAgICBlcnIuY29tcG9uZW50ID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy5uYW1lO1xuICAgICAgZXJyLmZpbGUgPSBzb3VyY2U/LmZpbGU7XG4gICAgICBlcnIubGluZSA9IChzb3VyY2U/Lm9mZnNldCA/PyAwKSArIG5vZGUubGluZTtcbiAgICAgIGVyci5kaXJlY3RpdmUgPSBub2RlLnR5cGUgPT09IFwiYXR0cmlidXRlXCIgPyAobm9kZSBhcyBBdHRyaWJ1dGUpLm5hbWUgOiBcInt7IH19XCI7XG4gICAgICBlcnIubWVzc2FnZSArPSBgXFxuICBhdCAke2Vyci5maWxlID8/IGVyci5jb21wb25lbnQgPz8gXCJ0ZW1wbGF0ZVwifToke2Vyci5saW5lfSAoJHtlcnIuZGlyZWN0aXZlfSlgO1xuXG4gICAgICBjb25zdCBuYW1lID0gbW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIGVyci5jb2RlID09PSBLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OICYmXG4gICAgICAgIGRlc2NyaXB0b3IoZXJyLmFyZ3MsIFwibmFtZVwiKT8udmFsdWU7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIgJiYgbmFtZSAmJiBpbnN0YW5jZSkge1xuICAgICAgICAvLyBTdWdnZXN0IGEgbWV0aG9kIG9uZSBpbnNlcnRpb24sIGRlbGV0aW9uIG9yIHN1YnN0aXR1dGlvbiBhd2F5LlxuICAgICAgICBjb25zdCBzaW1pbGFyID0gT2JqZWN0LmtleXMoaW5zdGFuY2UpLmZpbmQoa2V5ID0+IHtcbiAgICAgICAgICBpZiAoa2V5ID09PSBuYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgbGV0IGkgPSAwO1xuICAgICAgICAgIHdoaWxlIChrZXlbaV0gPT09IG5hbWVbaV0pIGkrKztcbiAgICAgICAgICByZXR1cm4ga2V5LnNsaWNlKGkgKyBOdW1iZXIoa2V5Lmxlbmd0aCA+PSBuYW1lLmxlbmd0aCkpID09PSBuYW1lLnNsaWNlKGkgKyBOdW1iZXIobmFtZS5sZW5ndGggPj0ga2V5Lmxlbmd0aCkpICYmXG4gICAgICAgICAgICB0eXBlb2YgZGVzY3JpcHRvcihpbnN0YW5jZSwga2V5KT8udmFsdWUgPT09IFwiZnVuY3Rpb25cIjtcbiAgICAgICAgfSk7XG4gICAgICAgIGVyci5oaW50ID0gc2ltaWxhciA/IGBEaWQgeW91IG1lYW4gXCIke3NpbWlsYXJ9XCI/YCA6IFwiQ2hlY2sgdGhlIG1ldGhvZCBuYW1lIGFuZCB0ZW1wbGF0ZSBpbXBvcnRzLlwiO1xuICAgICAgICBlcnIubWVzc2FnZSArPSBcIlxcbiAgXCIgKyBlcnIuaGludDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBlcnI7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKTtcbiAgICB9XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZWxlbWVudEVycm9yKGNhdXNlOiB1bmtub3duLCB0YWc6IHN0cmluZykge1xuICB0cnkgeyByZXR1cm4gZGlhZ25vc3RpYyhjYXVzZSwgdGFnKS53aXRoVGFnKHRhZyk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKS53aXRoVGFnKHRhZyk7IH1cbn1cbiIsImltcG9ydCB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBLTm9kZSwgRWxlbWVudCwgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBHdWFyZCA9ICgpID0+IFByb21pc2U8Ym9vbGVhbj47XG5cbmV4cG9ydCBpbnRlcmZhY2UgUm91dGVDb25maWcge1xuICBwYXRoOiBzdHJpbmc7XG4gIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3M7XG4gIGd1YXJkPzogR3VhcmQ7XG4gIHBhcmVudEd1YXJkcz86IHJlYWRvbmx5IEd1YXJkW107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbjogS05vZGVbXSwgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nKSA9PiBhbnksIHBhcmVudHM6IEd1YXJkW10gPSBbXSk6IFJvdXRlQ29uZmlnW10ge1xuICBjb25zdCByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcbiAgY29uc3QgZ3VhcmRGb3IgPSAoYXR0cjogQXR0cmlidXRlKTogR3VhcmQgPT4ge1xuICAgIGNvbnN0IGd1YXJkID0gcmVzb2x2ZShhdHRyLnZhbHVlKTtcbiAgICBpZiAodHlwZW9mIGd1YXJkICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogYEV4cGVjdGVkIGEgZnVuY3Rpb24gZm9yICR7YXR0ci5uYW1lfT1cIiR7YXR0ci52YWx1ZX1cImAgfSk7XG4gICAgfVxuICAgIHJldHVybiBndWFyZDtcbiAgfTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGlmIChjaGlsZC50eXBlICE9PSBcImVsZW1lbnRcIikgY29udGludWU7XG4gICAgY29uc3Qgbm9kZSA9IGNoaWxkIGFzIEVsZW1lbnQ7XG4gICAgY29uc3QgYXR0ciA9IChuYW1lOiBzdHJpbmcpID0+IChub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pLmZpbmQoYSA9PiBhLm5hbWUgPT09IG5hbWUpO1xuICAgIGlmIChub2RlLm5hbWUgPT09IFwiZ3VhcmRcIikge1xuICAgICAgY29uc3QgY2hlY2sgPSBhdHRyKFwiQGNoZWNrXCIpO1xuICAgICAgaWYgKCFjaGVjaykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPGd1YXJkPiByZXF1aXJlcyBAY2hlY2sgYXR0cmlidXRlLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goLi4udGVtcGxhdGVSb3V0ZXMobm9kZS5jaGlsZHJlbiwgcmVzb2x2ZSwgWy4uLnBhcmVudHMsIGd1YXJkRm9yKGNoZWNrKV0pKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZVwiKSB7XG4gICAgICBjb25zdCBwYXRoID0gYXR0cihcIkBwYXRoXCIpLCBjb21wb25lbnQgPSBhdHRyKFwiQGNvbXBvbmVudFwiKSwgZ3VhcmQgPSBhdHRyKFwiQGd1YXJkXCIpO1xuICAgICAgaWYgKCFwYXRoIHx8ICFjb21wb25lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxyb3V0ZT4gcmVxdWlyZXMgQHBhdGggYW5kIEBjb21wb25lbnQgYXR0cmlidXRlcy5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKHtcbiAgICAgICAgcGF0aDogcGF0aC52YWx1ZSwgY29tcG9uZW50OiByZXNvbHZlKGNvbXBvbmVudC52YWx1ZSksXG4gICAgICAgIHBhcmVudEd1YXJkczogZ3VhcmQgPyBwYXJlbnRzIDogcGFyZW50cy5zbGljZSgwLCAtMSksXG4gICAgICAgIGd1YXJkOiBndWFyZCA/IGd1YXJkRm9yKGd1YXJkKSA6IHBhcmVudHNbcGFyZW50cy5sZW5ndGggLSAxXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcm91dGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbmF2aWdhdGUocGF0aDogc3RyaW5nKTogdm9pZCB7XG4gIGhpc3RvcnkucHVzaFN0YXRlKG51bGwsIFwiXCIsIHBhdGgpO1xuICB3aW5kb3cuZGlzcGF0Y2hFdmVudChuZXcgUG9wU3RhdGVFdmVudChcInBvcHN0YXRlXCIpKTtcbn1cblxuZnVuY3Rpb24gc2VnbWVudHMocGF0aDogc3RyaW5nKSB7XG4gIHJldHVybiBwYXRoLnNwbGl0KFwiL1wiKS5maWx0ZXIoQm9vbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gc2VnbWVudHMocGF0dGVybik7XG4gIGNvbnN0IHBhdGhQYXJ0cyA9IHNlZ21lbnRzKHBhdGhuYW1lKTtcbiAgaWYgKHBhdHRlcm5QYXJ0cy5sZW5ndGggIT09IHBhdGhQYXJ0cy5sZW5ndGgpIHJldHVybiBudWxsO1xuICBjb25zdCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXR0ZXJuUGFydHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwYXJ0ID0gcGF0dGVyblBhcnRzW2ldO1xuICAgIGlmIChwYXJ0WzBdID09PSBcIjpcIikgcGFyYW1zW3BhcnQuc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIGVsc2UgaWYgKHBhcnQgIT09IHBhdGhQYXJ0c1tpXSkgcmV0dXJuIG51bGw7XG4gIH1cbiAgcmV0dXJuIHBhcmFtcztcbn1cblxuLy8gU3RhbGxlZCBndWFyZHMgbWF5IG91dGxpdmUgdGhlIHJvdXRlci4gT25seSB0aGlzIGRldGFjaGVkIHZpc2l0IHNob3VsZFxuLy8gcmVtYWluIHJlYWNoYWJsZSBmcm9tIGEgZ3VhcmQncyBwcm9taXNlIGFmdGVyIGNhbmNlbGxhdGlvbi5cbmNsYXNzIFZpc2l0IHtcbiAgcHJpdmF0ZSByb3V0ZT86IFJvdXRlQ29uZmlnO1xuICBwcml2YXRlIHBhcmVudHM/OiByZWFkb25seSBHdWFyZFtdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcm91dGVyOiBSb3V0ZXIsIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdKSB7fVxuXG4gIGNhbmNlbCgpIHtcbiAgICB0aGlzLnJvdXRlciA9IHRoaXMucm91dGVzID0gdGhpcy5yb3V0ZSA9IHRoaXMucGFyZW50cyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGZvbGxvdygpIHtcbiAgICBjb25zdCBjdXJyZW50ID0gKCkgPT4gISF0aGlzLnJvdXRlciAmJiAhdGhpcy5yb3V0ZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZDtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgICBsZXQgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuICAgICAgdGhpcy5yb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQocm91dGUgPT4gKHBhcmFtcyA9IG1hdGNoUGF0aChyb3V0ZS5wYXRoLCBwYXRobmFtZSkpKTtcbiAgICAgIGlmICghdGhpcy5yb3V0ZSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB0aGlzLnBhcmVudHMgPSB0aGlzLnJvdXRlLnBhcmVudEd1YXJkcztcbiAgICAgIGlmICghY3VycmVudCgpKSByZXR1cm47XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8ICh0aGlzLnBhcmVudHM/Lmxlbmd0aCA/PyAwKTsgaSsrKSB7XG4gICAgICAgIC8vIEtlZXAgdGhlIGd1YXJkIGl0c2VsZiBvdXQgb2YgdGhlIHN1c3BlbmRlZCBmcmFtZSwgdG9vLlxuICAgICAgICBpZiAoIWF3YWl0IFJlZmxlY3QuYXBwbHkodGhpcy5wYXJlbnRzW2ldLCB1bmRlZmluZWQsIFtdKSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yb3V0ZT8uZ3VhcmQgJiYgIWF3YWl0IHRoaXMucm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnQoKSAmJiB0aGlzLnJvdXRlci5yZWYpIHtcbiAgICAgICAgdGhpcy5yb3V0ZXIudHJhbnNwaWxlcj8ubW91bnRDb21wb25lbnQodGhpcy5yb3V0ZS5jb21wb25lbnQsIHRoaXMucm91dGVyLnJlZiBhcyBIVE1MRWxlbWVudCwgcGFyYW1zLCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGN1cnJlbnQoKSkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHRoaXMucm91dGVyKTtcbiAgICB9IGZpbmFsbHkgeyB0aGlzLmNhbmNlbCgpOyB9XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFJvdXRlciBleHRlbmRzIENvbXBvbmVudCB7XG4gIHByaXZhdGUgbmF2aWdhdGlvbj86IFZpc2l0O1xuICBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuXG4gIHNldFJvdXRlcyhyb3V0ZXM6IFJvdXRlQ29uZmlnW10pOiB2b2lkIHtcbiAgICB0aGlzLnJvdXRlcyA9IHJvdXRlcztcbiAgfVxuXG4gIG9uTW91bnQoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzaWduYWwgfSA9IHRoaXMuJGFib3J0Q29udHJvbGxlcjtcbiAgICBpZiAoc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICBjb25zdCBjYW5jZWwgPSAoKSA9PiB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICAgIGNvbnN0IGdvID0gKCkgPT4ge1xuICAgICAgY2FuY2VsKCk7XG4gICAgICAvLyBDbGFpbSB0aGUgdmlzaXQgYmVmb3JlIGFueSByb3V0ZSBnZXR0ZXIgY2FuIHJlZGlyZWN0LlxuICAgICAgdGhpcy5uYXZpZ2F0aW9uID0gbmV3IFZpc2l0KHRoaXMsIHRoaXMucm91dGVzKTtcbiAgICAgIHZvaWQgdGhpcy5uYXZpZ2F0aW9uLmZvbGxvdygpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJwb3BzdGF0ZVwiLCBnbywgeyBzaWduYWw6IHNpZ25hbCB9KTtcbiAgICBzaWduYWwuYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGNhbmNlbCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIGdvKCk7XG4gIH1cblxuICBvbkRlc3Ryb3koKSB7XG4gICAgdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdmFsdWVDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5cbmZ1bmN0aW9uIHNldChlbGVtZW50OiBIVE1MRWxlbWVudCwga2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gIGlmICh2YWx1ZSA9PSBudWxsKSBFbGVtZW50LnByb3RvdHlwZS5yZW1vdmVBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpO1xuICBlbHNlIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdmFsdWUpO1xufVxuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIC8vIEEgbWlzc2luZyBvdmVycmlkZSByZWxlYXNlcyB0aGUgc2VsZWN0aW9uLiBBbiBleHBsaWNpdCBudWxsaXNoXG4gIC8vIHZhbHVlIHN0aWxsIGNvbnRyb2xzIHRoZSBzZWxlY3QgYW5kIHRhcmdldHMgdGhlIGVtcHR5IHN0cmluZy5cbiAgbGV0IHNlbGVjdGVkOiB1bmtub3duO1xuICBpZiAoKG5hbWUgPT09IFwidmFsdWVcIiB8fCBiYXNlcykgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHtcbiAgICAgIGlmIChzZWxlY3RlZCAhPSBudWxsKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmICh2YWx1ZSA9PT0gZmFsc2UpIHZhbHVlID0ga2V5LnN0YXJ0c1dpdGgoXCJhcmlhLVwiKSA/IFwiZmFsc2VcIiA6IG51bGw7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAodmFsdWUgPT0gbnVsbCkgdmFsdWUgPSBiYXNlO1xuICAgICAgZWxzZSBpZiAodHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiKSB7XG4gICAgICAgIHNldChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBjb25zdCBkZWNsYXJhdGlvbiA9IFJlZmxlY3QuZ2V0KEhUTUxFbGVtZW50LnByb3RvdHlwZSwgXCJzdHlsZVwiLCBlbGVtZW50KTtcbiAgICAgICAgZm9yIChjb25zdCBbcHJvcGVydHksIGNzc10gb2YgT2JqZWN0LmVudHJpZXModmFsdWUpKSB7XG4gICAgICAgICAgaWYgKGNzcyA9PSBudWxsIHx8IGNzcyA9PT0gZmFsc2UpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHByb3AgPSBwcm9wZXJ0eS5zdGFydHNXaXRoKFwiLS1cIikgPyBwcm9wZXJ0eSA6IHByb3BlcnR5LnJlcGxhY2UoL1tBLVpdL2csIGMgPT4gXCItXCIgKyBjLnRvTG93ZXJDYXNlKCkpO1xuICAgICAgICAgIGRlY2xhcmF0aW9uLnNldFByb3BlcnR5KHByb3AsIFN0cmluZyhjc3MpKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9IGVsc2UgaWYgKGJhc2UpIHZhbHVlID0gYmFzZSArIFwiOyBcIiArIHZhbHVlO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSBcImNsYXNzXCIgJiYgYmFzZSkge1xuICAgICAgdmFsdWUgPSB2YWx1ZSA/IGJhc2UgKyBcIiBcIiArIHZhbHVlIDogYmFzZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gdmFsdWUgIT0gbnVsbDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIpIHtcbiAgICAgIHNlbGVjdGVkID0gdmFsdWUgPz8gXCJcIjtcbiAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCB8fCBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgPyBudWxsIDogU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSAhPT0gdGV4dCkgc2V0KGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiIHx8IGtleSA9PT0gXCJtdWx0aXBsZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIWRlc2NyaXB0b3IoYXR0cnMsIGtleSkpIHtcbiAgICAgICAgd3JpdGUoa2V5LCBiYXNlKTtcbiAgICAgICAgYmFzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiBiYXNlID09IG51bGwpIHtcbiAgICAgICAgICBzZWxlY3RlZCA9IG51bGw7XG4gICAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSBlbGVtZW50LnZhbHVlID0gZWxlbWVudC5kZWZhdWx0VmFsdWU7XG4gICAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4ID0gLTE7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIHtcbiAgICAgICAgICAgICAgaWYgKG9wdGlvbi5kZWZhdWx0U2VsZWN0ZWQgfHwgKCFlbGVtZW50Lm11bHRpcGxlICYmIGVsZW1lbnQuc2l6ZSA8PSAxICYmXG4gICAgICAgICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPCAwICYmICFvcHRpb24uZGlzYWJsZWQgJiYgIW9wdGlvbi5jbG9zZXN0KFwib3B0Z3JvdXBbZGlzYWJsZWRdXCIpKSkge1xuICAgICAgICAgICAgICAgIG9wdGlvbi5zZWxlY3RlZCA9IHRydWU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBba2V5LCBuZXh0XSBvZiBPYmplY3QuZW50cmllcyhhdHRycykpIHtcbiAgICAgIGlmICgvXm9uL2kudGVzdChrZXkpKSBjb250aW51ZTtcbiAgICAgIGlmICghYmFzZXMuaGFzKGtleSkpIGJhc2VzLnNldChrZXksIEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkpO1xuICAgICAgd3JpdGUoa2V5LCBuZXh0LCBiYXNlcy5nZXQoa2V5KSk7XG4gICAgfVxuICB9O1xufVxuIiwiaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIGJpbmRpbmdzRm9yLCBwYXJlbnROb2RlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSwgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyB3ZWFrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB0eXBlIHsgUmV1c2VPd25lciB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IG5leHRUaWNrIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VDb21wb25lbnQoY2xzOiBDb21wb25lbnRDbGFzcykge1xuICByZXR1cm4gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGNscyBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbn1cblxudHlwZSBFbnRyeSA9IENvbXBvbmVudFJlZ2lzdHJ5W3N0cmluZ107XG50eXBlIEZpbmlzaCA9IChjbHM6IENvbXBvbmVudENsYXNzIHwgdW5kZWZpbmVkLCBmYWlsdXJlOiB1bmtub3duLCBzaWxlbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIEF0dGVtcHQ+KCk7XG5cbi8vIEEgaGFuZGxlciBjYW4gcmV3cml0ZSB0aGUgc2FtZSBsaXN0IGFmdGVyIGV2ZXJ5IHJlamVjdGlvbi4gQ291bnQgYXR0ZW1wdHNcbi8vIHJhdGhlciB0aGFuIGhvc3RzLCBpc29sYXRpbmcgZGlmZmVyZW50IGFwcHMgYW5kIGRpZmZlcmVudCBpbXBvcnRzLiBTdG9wXG4vLyBmZWVkaW5nIGEgbG9vcCBmb3IgdGhpcyB0dXJuIGJ1dCBrZWVwIGVhY2ggcm93IGVsaWdpYmxlIGZvciBhIGxhdGVyIHJldHJ5LlxuY29uc3QgZmFpbHVyZXMgPSBuZXcgV2Vha01hcDxFbnRyeSwgV2Vha01hcDxvYmplY3QsIFNldDxBdHRlbXB0Pj4+KCk7XG5mdW5jdGlvbiByZXBlYXRlZChlbnRyeTogRW50cnksIG93bmVyOiBvYmplY3QsIGF0dGVtcHQ6IEF0dGVtcHQpIHtcbiAgbGV0IGFwcHMgPSBmYWlsdXJlcy5nZXQoZW50cnkpO1xuICBpZiAoIWFwcHMpIHtcbiAgICBmYWlsdXJlcy5zZXQoZW50cnksIGFwcHMgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IGZhaWx1cmVzLmRlbGV0ZShlbnRyeSkpO1xuICB9XG4gIGxldCBhdHRlbXB0cyA9IGFwcHMuZ2V0KG93bmVyKTtcbiAgaWYgKCFhdHRlbXB0cykgYXBwcy5zZXQob3duZXIsIGF0dGVtcHRzID0gbmV3IFNldCgpKTtcbiAgcmV0dXJuIGF0dGVtcHRzLmFkZChhdHRlbXB0KS5zaXplID4gMTAwO1xufVxuXG4vLyBBIHBlbmRpbmcgaW1wb3J0IGJlbG9uZ3MgdG8gdGhlIHJlZ2lzdHJ5IGVudHJ5LiBEZXRhY2hlZCBob3N0cyB1bnN1YnNjcmliZVxuLy8gaW1tZWRpYXRlbHksIGV2ZW4gd2hlbiB0aGUgbG9hZGVyIG5ldmVyIHNldHRsZXMuXG5jbGFzcyBBdHRlbXB0IGV4dGVuZHMgTWFwPEZpbmlzaCwgVHJhbnNwaWxlcj4ge1xuICAvLyBPbmx5IGxpdmUgcmVnaXN0cnkgZW50cmllcyBvciBob3N0cyBrZWVwIHRoZSBzdWJzY3JpYmVyIG1hcCByZWFjaGFibGUuXG4gIC8vIEtlZXAgdGhlIHN1c3BlbmRlZCBmcmFtZSBzZXBhcmF0ZSBmcm9tIHRoZSBob3N0IGFuZCBpdHMgcmVuZGVyIGNsb3N1cmUuXG4gIHN0YXRpYyBhc3luYyBsb2FkKGVudHJ5OiBFbnRyeSkge1xuICAgIGxldCBjbHM6IENvbXBvbmVudENsYXNzLCBmYWlsdXJlOiB1bmtub3duO1xuICAgIC8vIFRoZSBwdWJsaWMgcmVnaXN0cnkgY2FuIGRyb3AgaXRzIGxhc3QgcmVmZXJlbmNlIHdoaWxlIHRoZSBpbXBvcnQgaXMgcGVuZGluZy5cbiAgICBjb25zdCByZWYgPSB3ZWFrKGVudHJ5KTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVxdWVzdCA9IChlbnRyeS5jb21wb25lbnQgYXMgKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pKCk7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHVuZGVmaW5lZDtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IHJlcXVlc3Q7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgZW50cnkubm9kZXMgPSBwYXJzZUNvbXBvbmVudChsb2FkZWQpO1xuICAgICAgZW50cnkuY29tcG9uZW50ID0gbG9hZGVkO1xuICAgICAgZGVsZXRlIGVudHJ5Lmxhenk7XG4gICAgICBjbHMgPSBsb2FkZWQ7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIHRocm93IG11c3Qgc3RpbGwgbGV0IHRoZSBwYXJlbnQgZmluaXNoIG1vdW50aW5nIGZpcnN0LlxuICAgICAgYXdhaXQgdW5kZWZpbmVkO1xuICAgICAgZmFpbHVyZSA9IGVycm9yO1xuICAgIH1cbiAgICAvLyBBIGhhbmRsZXIgY2FuIG5vdyBzdGFydCBhIG5ldyBhdHRlbXB0IHdpdGggYSBmcmVzaCBzZXQgb2YgaG9zdHMuXG4gICAgY29uc3QgaG9zdHMgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gICAgcGVuZGluZy5kZWxldGUoZW50cnkpO1xuICAgIGZvciAoY29uc3QgW2ZpbmlzaCwgb3duZXJdIG9mIGhvc3RzKSBmaW5pc2goY2xzLCBmYWlsdXJlLCAhY2xzICYmIHJlcGVhdGVkKGVudHJ5LCBvd25lciwgaG9zdHMpKTtcbiAgICBob3N0cy5jbGVhcigpO1xuICB9XG59XG5cbi8vIEEgZmFsbGJhY2sgYW5kIGl0cyByZXBsYWNlbWVudCBzaGFyZSBvbmUgaG9zdCwgYnV0IG9ubHkgdGhlIHJlc29sdmVkXG4vLyBjb21wb25lbnQgY2FuIGludmFsaWRhdGUgdGhlIG93bmluZyByb3cgb24gYSBmYWlsZWQgbW91bnQuXG5leHBvcnQgZnVuY3Rpb24gbW91bnRMYXp5KFxuICBvd25lcjogVHJhbnNwaWxlciwgZWxlbWVudDogSFRNTEVsZW1lbnQgJiBCb3VuZE5vZGUsIGVudHJ5OiBFbnRyeSwgc2NvcGU6IFNjb3BlLFxuICBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsXG4gIHJlbmRlcjogKGNsczogQ29tcG9uZW50Q2xhc3MsIGZhbGxiYWNrOiBib29sZWFuLCBhdHRhY2hlZDogKCkgPT4gYm9vbGVhbikgPT4gdm9pZFxuKSB7XG4gIGNvbnN0IGF0dGFjaGVkID0gKCkgPT4ge1xuICAgIGlmIChiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiBwYXJlbnROb2RlKGVsZW1lbnQpKSByZXR1cm4gdHJ1ZTtcbiAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH07XG4gIGlmIChlbnRyeS5mYWxsYmFjaykgcmVuZGVyKGVudHJ5LmZhbGxiYWNrLCB0cnVlLCBhdHRhY2hlZCk7XG4gIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuXG4gIC8vIEEgcXVldWVkIHN0cnVjdHVyYWwgdXBkYXRlIGNhbiByZXRpcmUgdGhpcyBob3N0IG9yIHJlcGxhY2UgaXRzIGFyZ3VtZW50cy5cbiAgY29uc3QgZmluaXNoOiBGaW5pc2ggPSAoY2xzLCBlcnJvciwgc2lsZW50KSA9PiB7XG4gICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgY29uc3QgYmxvY2tlciA9IGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcjtcbiAgICBpZiAoYmxvY2tlcikge1xuICAgICAgLy8gSm9pbiBhIHJldHJ5IGFscmVhZHkgcXVldWVkIGJ5IGFub3RoZXIgaG9zdC4gT25jZSB0aGUgbG9vcCBsaW1pdFxuICAgICAgLy8gdHJpcHMsIHdhaXQgZm9yIHRoYXQgdXBkYXRlIHRvIGZpbmlzaCBiZWZvcmUgYWxsb3dpbmcgYSBuZXcgcmV0cnkuXG4gICAgICBpZiAoIWNscyAmJiAhc2lsZW50KSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgIGlmICghYmxvY2tlci5kaXNwb3NlZCkgbmV4dFRpY2soKCkgPT4gZmluaXNoKGNscywgZXJyb3IsIHNpbGVudCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoY2xzKSB7XG4gICAgICB0cnkge1xuICAgICAgICBpZiAoIWNsZWFyKG93bmVyLCBlbGVtZW50LCB1bmRlZmluZWQsIHRydWUpIHx8ICFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgIHJlbmRlcihjbHMsIGZhbHNlLCBhdHRhY2hlZCk7XG4gICAgICAgIGF0dGFjaGVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVycm9yID0gY2F1c2U7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgfTtcbiAgY29uc3QgY3VycmVudCA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgY29uc3QgaG9zdHMgPSBjdXJyZW50ID8/IG5ldyBBdHRlbXB0KCk7XG4gIGhvc3RzLnNldChmaW5pc2gsIG93bmVyKTtcbiAgaWYgKCFjdXJyZW50KSB7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIEF0dGVtcHQubG9hZChlbnRyeSk7XG4gIH1cbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgaG9zdHMuZGVsZXRlLmJpbmQoaG9zdHMsIGZpbmlzaCkpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZXMsIG5leHRTaWJsaW5nLCB0cmFja0VmZmVjdCwgdHlwZSBCaW5kaW5nLCB0eXBlIEJvdW5kTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gU3RydWN0dXJhbCBkaXJlY3RpdmVzIHJlbmRlciBpbnRvIGEgcmFuZ2UgYmV0d2VlbiBjb21tZW50cywgd2hpbGVcbi8vIG9yZGluYXJ5IGNoaWxkcmVuIHJlbmRlciBpbnRvIGEgRE9NIG5vZGUuXG5leHBvcnQgdHlwZSBSZW5kZXJQYXJlbnQgPSBOb2RlIHwgQm91bmRhcnk7XG5cbi8vIE5hbWVkIGNvbnRyb2xzIGNhbiBzaGFkb3cgYXBwZW5kQ2hpbGQgYW5kIGluc2VydEJlZm9yZSBvbiBhIGZvcm0uXG5leHBvcnQgZnVuY3Rpb24gYXBwZW5kKHBhcmVudDogUmVuZGVyUGFyZW50LCBub2RlOiBOb2RlKSB7XG4gIGNvbnN0IGJvdW5kYXJ5ID0gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnk7XG4gIGNvbnN0IHRhcmdldCA9IGJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudDtcbiAgaWYgKHRhcmdldCkgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwodGFyZ2V0LCBub2RlLCBib3VuZGFyeSA/IHBhcmVudC5lbmQgOiBudWxsKTtcbn1cblxuZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQgJiBCb3VuZE5vZGU7XG4gIHByaXZhdGUgcmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgY2xlYXJpbmcgPSBmYWxzZTtcbiAgcmVhZG9ubHkgZW5kOiBDb21tZW50O1xuXG4gIGdldCBkaXNwb3NlZCgpIHsgcmV0dXJuIHRoaXMuc3RhcnQuJGthc3BlckVmZmVjdHMgPT09IG51bGw7IH1cblxuICAvLyBBIGNoaWxkIG1vdW50IGNhbiB0ZWFyIGRvd24gdGhlIGVudGlyZSByYW5nZSBiZWZvcmUgc2V0dXAgcmV0dXJucy5cbiAgLy8gVXNlIHRoZSBtYXJrZXIncyBub3JtYWwgYmluZGluZyBsaXN0IGZvciBib3RoIHJlZnJlc2ggYW5kIGRpc3Bvc2FsLlxuICB0cmFjayhzdG9wOiBCaW5kaW5nKSB7XG4gICAgaWYgKHRoaXMuZGlzcG9zZWQpIHJldHVybiBzdG9wKCk7XG4gICAgdGhpcy5zdGFydC4ka2FzcGVyRW5kID0gdGhpcy5lbmQ7XG4gICAgdGhpcy5yZWZyZXNoID0gc3RvcC5ydW47XG4gICAgdHJhY2tFZmZlY3QodGhpcy5zdGFydCwgc3RvcCk7XG4gIH1cblxuICAvLyBBIHN0cnVjdHVyYWwgdXBkYXRlIG1heSBzdGlsbCBiZSBpbiB0aGUgc2lnbmFsIHF1ZXVlIChpbmNsdWRpbmcgYW5cbiAgLy8gZWFybGllciB3cml0ZSBpbiB0aGUgc2FtZSBiYXRjaCkgb3Igd2FpdGluZyBmb3IgaXRzIERPTSBjb21taXQuXG4gIGdldCBibG9ja2VyKCk6IEJvdW5kYXJ5IHwgdW5kZWZpbmVkIHtcbiAgICAvLyBDaGlsZCBtb3VudCBob29rcyBuZWVkIGEgY29tcGxldGUgZmlyc3QgcmVuZGVyLCBldmVuIGlmIGFuIG91dGVyXG4gICAgLy8gdXBkYXRlIGlzIGFscmVhZHkgd2FpdGluZyB0byByZXBsYWNlIGl0LlxuICAgIGlmICh0aGlzLmRpc3Bvc2VkIHx8IHRoaXMuY2xlYXJpbmcpIHJldHVybiB0aGlzO1xuICAgIGlmIChzeW5jTW91bnQpIHJldHVybjtcbiAgICBpZiAoaXNQZW5kaW5nKHRoaXMub3duZXIsIHRoaXMpIHx8IGlzUXVldWVkKHRoaXMucmVmcmVzaCkpIHJldHVybiB0aGlzO1xuICAgIHJldHVybiB0aGlzLm91dGVyPy5ibG9ja2VyO1xuICB9XG5cbiAgY29uc3RydWN0b3IocGFyZW50OiBSZW5kZXJQYXJlbnQsIGxhYmVsOiBzdHJpbmcgPSBcImJvdW5kYXJ5XCIsIHJlYWRvbmx5IG91dGVyPzogQm91bmRhcnksIHJlYWRvbmx5IG93bmVyPzogQ29tcG9uZW50KSB7XG4gICAgdGhpcy5zdGFydCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LXN0YXJ0YCk7XG4gICAgdGhpcy5lbmQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1lbmRgKTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLnN0YXJ0KTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLmVuZCk7XG4gIH1cblxuICAvLyBIb29rcyBtYXkgd3JpdGUgc2lnbmFscyByZWFkIGJ5IHRoZSBzdWJ0cmVlIGJlaW5nIHJlbW92ZWQuIEtleWVkXG4gIC8vIHJvd3MgdGhhdCBzdXJ2aXZlIHdpbGwgYmUgcmVmcmVzaGVkIGFmdGVyIHRoZSByZW1vdmFsIHBhc3MuXG4gIHJlbW92aW5nKHJlbW92ZTogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2xlYXJpbmcgPSB0cnVlO1xuICAgIHRyeSB7IHJlbW92ZSgpOyB9IGZpbmFsbHkgeyB0aGlzLmNsZWFyaW5nID0gZmFsc2U7IH1cbiAgfVxuXG4gIHB1YmxpYyBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbW92aW5nKCgpID0+IHtcbiAgICAgIC8vIEEgZGlzY29ubmVjdGVkQ2FsbGJhY2sgY2FuIHJlaW5zZXJ0IGl0c2VsZiBiZWZvcmUgdGhlIHNhbWUgbWFya2VyLlxuICAgICAgY29uc3Qgbm9kZXMgPSB0aGlzLm5vZGVzKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSB0aGlzLnBhcmVudDtcbiAgICAgIGRlc3Ryb3lOb2Rlcyhub2Rlcyk7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXRhY2goY2hpbGQsIHBhcmVudCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbm9kZXMoKTogTm9kZVtdIHtcbiAgICBjb25zdCByZXN1bHQ6IE5vZGVbXSA9IFtdO1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgcmVzdWx0LnB1c2goY3VycmVudCk7XG4gICAgICBjdXJyZW50ID0gbmV4dFNpYmxpbmcoY3VycmVudCk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgc3luY01vdW50IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBuZXh0U2libGluZywgcGFyZW50Tm9kZSwgcGFyZW50TWV0aG9kcywgcmVtb3ZlTm9kZSwgcmVmcmVzaE5vZGUsIHJlZnJlc2hDaGlsZHJlbiB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuXG50eXBlIFJvd0JpbmRpbmcgPSB7IHJ1bjogKCkgPT4gdm9pZDsgbmV4dEluUm93PzogUm93QmluZGluZyB9O1xuXG4vLyBUaGUgbmVhcmVzdCByZXVzYWJsZSByb3cgb3IgY29uZGl0aW9uYWwgb3ducyByZXRyaWVzIG9mIGxhenkgZGVzY2VuZGFudHMuXG5leHBvcnQgdHlwZSBSZXVzZU93bmVyID0ge1xuICBib3VuZGFyeTogQm91bmRhcnk7XG4gIGZhaWxlZD86IGJvb2xlYW47XG4gIC8vIG51bGwgc3RhcnRzIGFuIGVtcHR5IGxpc3QuIEFuIGFic2VudCBsaXN0IHVzZXMgdGhlIGxpdmUgRE9NLlxuICBmaXJzdD86IFJvd0JpbmRpbmcgfCBudWxsO1xuICBsYXN0PzogUm93QmluZGluZztcbn07XG5leHBvcnQgdHlwZSBSb3cgPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IGNvbnRlbnQ6IE5vZGUgfCBCb3VuZGFyeSB9O1xuXG4vLyBQbGFpbiByb3dzIGhhdmUgYSBmaXhlZCBiaW5kaW5nIG9yZGVyLiBMaW5rIHRoZSBleGlzdGluZyBkaXNwb3NlcnMgaW5cbi8vIHRoYXQgb3JkZXIgc28gYSByZWZyZXNoIG5lZWRzIG5laXRoZXIgYSBET00gd2FsayBub3IgYW5vdGhlciBhcnJheS5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja1Jvd0JpbmRpbmcob3duZXI6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHN0b3A6IFJvd0JpbmRpbmcpIHtcbiAgaWYgKG93bmVyPy5maXJzdCA9PT0gdW5kZWZpbmVkKSByZXR1cm47XG4gIGlmIChvd25lci5sYXN0KSBvd25lci5sYXN0Lm5leHRJblJvdyA9IHN0b3A7XG4gIGVsc2Ugb3duZXIuZmlyc3QgPSBzdG9wO1xuICBvd25lci5sYXN0ID0gc3RvcDtcbn1cblxuLy8gTmVzdGVkIHN0cnVjdHVyZXMgYW5kIGNvbXBvbmVudHMgb3duIHRoZWlyIG93biByZWZyZXNoIG9yZGVyIGFuZCBsaWZldGltZS5cbmV4cG9ydCBmdW5jdGlvbiB1c2VET01SZWZyZXNoKG93bmVyPzogUmV1c2VPd25lcikge1xuICBpZiAob3duZXIpIG93bmVyLmZpcnN0ID0gb3duZXIubGFzdCA9IHVuZGVmaW5lZDtcbn1cblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBjb25zdCBtb3ZlQmVmb3JlID0gcGFyZW50TWV0aG9kcyhwYXJlbnQpLm1vdmVCZWZvcmU7XG4gIGlmIChwYXJlbnROb2RlKG5vZGUpID09PSBwYXJlbnQgJiYgdHlwZW9mIG1vdmVCZWZvcmUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgIG1vdmVCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gIH0gZWxzZSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG59XG5cbmZ1bmN0aW9uIHJlbW92ZShjb250ZW50OiBSb3dbXCJjb250ZW50XCJdKSB7XG4gIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICBjb250ZW50LmNsZWFyKCk7XG4gICAgY29udGVudC5zdGFydC5yZW1vdmUoKTtcbiAgICBjb250ZW50LmVuZC5yZW1vdmUoKTtcbiAgfSBlbHNlIHJlbW92ZU5vZGUoY29udGVudCk7XG59XG5cbi8vIEEgbm9ybWFsIHJvdyBvd25zIG9uZSBub2RlLiBXcmFwcGVybGVzcyByb3dzIG93biBhIHJhbmdlLCBpbmNsdWRpbmcgYW55XG4vLyBtYXJrZXJzIGFkZGVkIGJ5IG5lc3RlZCBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYWZ0ZXIgdGhlIGluaXRpYWwgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIHJlY29uY2lsZShcbiAgYm91bmRhcnk6IEJvdW5kYXJ5LFxuICBtb3VudGVkOiBNYXA8dW5rbm93biwgUm93PixcbiAgcGVuZGluZzogTWFwPHVua25vd24sIFNjb3BlPixcbiAgZ3JvdXBlZDogYm9vbGVhbixcbiAgcmVuZGVyOiAoc2NvcGU6IFNjb3BlLCBwYXJlbnQ6IEJvdW5kYXJ5LCByb3c6IFJvdykgPT4gTm9kZVxuKSB7XG4gIGJvdW5kYXJ5LnJlbW92aW5nKCgpID0+IHtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHJvd10gb2YgbW91bnRlZCkge1xuICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgICBpZiAocm93LmZhaWxlZCB8fCAhcGVuZGluZy5oYXMoa2V5KSB8fCAoIShyb3cuY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSAmJiAhcGFyZW50Tm9kZShyb3cuY29udGVudCkpKSB7XG4gICAgICAgIG1vdW50ZWQuZGVsZXRlKGtleSk7XG4gICAgICAgIHJlbW92ZShyb3cuY29udGVudCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICBsZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuICBsZXQgY3Vyc29yOiBOb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGZvciAoY29uc3QgW2tleSwgc2NvcGVdIG9mIHBlbmRpbmcpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICBsZXQgcm93ID0gbW91bnRlZC5nZXQoa2V5KTtcbiAgICBjb25zdCByZXVzZWQgPSAhIXJvdztcbiAgICBpZiAocm93KSB7XG4gICAgICBPYmplY3QuYXNzaWduKHJvdy5zY29wZS52YWx1ZXMsIHNjb3BlLnZhbHVlcyk7XG4gICAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgICBpZiAocm93LmZpcnN0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgZm9yIChsZXQgc3RvcCA9IHJvdy5maXJzdDsgc3RvcDsgc3RvcCA9IHN0b3AubmV4dEluUm93KSBzdG9wLnJ1bigpO1xuICAgICAgfSBlbHNlIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHJlZnJlc2hDaGlsZHJlbihjb250ZW50LnN0YXJ0Lm5leHRTaWJsaW5nLCBjb250ZW50LmVuZCk7XG4gICAgICBlbHNlIHJlZnJlc2hOb2RlKGNvbnRlbnQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBncm91cGVkID8gbmV3IEJvdW5kYXJ5KGJvdW5kYXJ5LCBcInJvd1wiKSA6IGJvdW5kYXJ5O1xuICAgICAgdHJ5IHtcbiAgICAgICAgcm93ID0geyBzY29wZTogc2NvcGUsIGNvbnRlbnQ6IHRhcmdldCwgYm91bmRhcnk6IGJvdW5kYXJ5LCBmaXJzdDogZ3JvdXBlZCA/IHVuZGVmaW5lZCA6IG51bGwsIGxhc3Q6IHVuZGVmaW5lZCB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXBlZCkgcm93LmNvbnRlbnQgPSBub2RlO1xuICAgICAgICBtb3VudGVkLnNldChrZXksIHJvdyk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZ3JvdXBlZCkgcmVtb3ZlKHRhcmdldCk7XG4gICAgICAgIGlmIChzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICAvLyBBIGZhaWxlZCByZXRyeSBtdXN0IG5vdCBzdHJhbmQgbGF0ZXIgcm93cyB3aXRoIHN0YWxlIHNjb3Blcy5cbiAgICAgICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgIGNvbnN0IGJlZm9yZSA9IG5leHRTaWJsaW5nKGN1cnNvcik7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPbmUgZGlzcGxhY2VkIHJvdyBtYXkgcHJlY2VkZSBhbiBvdGhlcndpc2UgY29ycmVjdGx5IG9yZGVyZWQgcnVuLlxuICAgICAgLy8gTGVhdmUgdGhlIHJ1biBpbiBwbGFjZSBhbmQgbW92ZSB0aGF0IHJvdyB3aGVuIGl0cyBrZXkgaXMgdmlzaXRlZC5cbiAgICAgIC8vIE5ldyByb3dzIG11c3Qgc3RpbGwgYmUgaW5zZXJ0ZWQgYmVmb3JlIHN0YWJsZSBzaWJsaW5ncy5cbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQgJiYgIShyZXVzZWQgJiYgYmVmb3JlICYmIGJlZm9yZSAhPT0gYm91bmRhcnkuZW5kICYmIG5leHRTaWJsaW5nKGJlZm9yZSkgPT09IGNvbnRlbnQpKSB7XG4gICAgICAgIG1vdmUoYm91bmRhcnkucGFyZW50LCBjb250ZW50LCBiZWZvcmUpO1xuICAgICAgfVxuICAgICAgY3Vyc29yID0gY29udGVudDtcbiAgICB9XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHRocm93IGZhaWx1cmUuZXJyb3I7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHR5cGUgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yLCBvYnNlcnZlUmVzdWx0IH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIExpdGVyYWwga2V5IG1hdGNoaW5nIGFscmVhZHkgY292ZXJzIGFsaWFzZXMgc3VjaCBhcyBVcCBhbmQgRXNjLlxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgRXNjYXBlOiBcImVzY1wiLCBFc2M6IFwiZXNjYXBlXCIsIFwiIFwiOiBcInNwYWNlXCIsIFNwYWNlYmFyOiBcInNwYWNlXCIsXG4gIEFycm93VXA6IFwidXBcIiwgQXJyb3dEb3duOiBcImRvd25cIiwgQXJyb3dMZWZ0OiBcImxlZnRcIiwgQXJyb3dSaWdodDogXCJyaWdodFwiLFxuICBEZWxldGU6IFwiZGVsXCIsIERlbDogXCJkZWxldGVcIiwgSW5zZXJ0OiBcImluc1wiLFxuICBcIi5cIjogXCJkb3RcIiwgXCIsXCI6IFwiY29tbWFcIiwgXCIvXCI6IFwic2xhc2hcIiwgXCJcXFxcXCI6IFwiYmFja3NsYXNoXCIsXG4gIFwiK1wiOiBcInBsdXNcIiwgXCItXCI6IFwibWludXNcIiwgXCI9XCI6IFwiZXF1YWxcIixcbn07XG5cbmNvbnN0IHN5c3RlbSA9IFtcImN0cmxcIiwgXCJzaGlmdFwiLCBcImFsdFwiLCBcIm1ldGFcIl0gYXMgY29uc3Q7XG5cbi8vIFBhcnNlIG1vZGlmaWVycyBvbmNlIHBlciB0ZW1wbGF0ZSBhdHRyaWJ1dGUuIE9ubHkgdGhlIHJldHVybmVkIGxpc3RlbmVyXG4vLyBpbnN0YWxsZXIgcmVjZWl2ZXMgYSBjb25jcmV0ZSBub2RlLCBpdHMgc2NvcGUgYW5kIHJlbmRlcmluZyBjb250ZXh0LlxuZXhwb3J0IGZ1bmN0aW9uIGV2ZW50QmluZGluZyhhdHRyOiBBdHRyaWJ1dGUpIHtcbiAgY29uc3QgW25hbWUsIC4uLmZsYWdzXSA9IGF0dHIubmFtZS5zbGljZSg0KS5zcGxpdChcIi5cIik7XG4gIC8vIENvbnN1bWUga25vd24gZmxhZ3MsIGxlYXZpbmcganVzdCB0aGUgYWNjZXB0ZWQga2V5IG5hbWVzLlxuICBjb25zdCBrZXlzID0gbmV3IFNldChmbGFncy5tYXAobSA9PiBtLnRvTG93ZXJDYXNlKCkpKTtcbiAgY29uc3QgY2FwdHVyZSA9IGtleXMuZGVsZXRlKFwiY2FwdHVyZVwiKTtcbiAgY29uc3Qgb25jZSA9IGtleXMuZGVsZXRlKFwib25jZVwiKTtcbiAgY29uc3QgcHJldmVudCA9IGtleXMuZGVsZXRlKFwicHJldmVudFwiKTtcbiAgY29uc3Qgc3RvcCA9IGtleXMuZGVsZXRlKFwic3RvcFwiKTtcbiAgY29uc3QgcGFzc2l2ZSA9IGtleXMuZGVsZXRlKFwicGFzc2l2ZVwiKTtcbiAgY29uc3QgcmVxdWlyZWQgPSBzeXN0ZW0uZmlsdGVyKG0gPT4ga2V5cy5kZWxldGUobSkpLm1hcChtID0+IGAke219S2V5YCBhcyBjb25zdCk7XG5cbiAgcmV0dXJuIChlbGVtZW50OiBOb2RlLCBpbnRlcnByZXRlcjogVGVtcGxhdGVJbnRlcnByZXRlciwgcmVuZGVyZXI6IFRyYW5zcGlsZXIpID0+IHtcbiAgICBjb25zdCBvd25lciA9IGludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGluc3RhbmNlID0gb3duZXIuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgICBpZiAoa2V5cy5zaXplICYmICFrZXlzLmhhcyhldmVudC5rZXk/LnRvTG93ZXJDYXNlKCkpICYmICFrZXlzLmhhcyhLRVlfTUFQW2V2ZW50LmtleV0pKSByZXR1cm47XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiByZXF1aXJlZCkgaWYgKCFldmVudFtrZXldKSByZXR1cm47XG5cbiAgICAgIC8vIE5hdGl2ZSBvbmNlIHdvdWxkIGNvbnN1bWUgdGhlIGxpc3RlbmVyIG9uIHRoZSBmaXJzdCB1bm1hdGNoZWQga2V5LlxuICAgICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgICBpZiAob25jZSkgcmVtb3ZlKCk7XG4gICAgICBpZiAocHJldmVudCkgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzdG9wKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNvbnN0IGxpc3RlbmVyU2NvcGUgPSBuZXcgQ2FsbGJhY2tTY29wZShvd25lcik7XG4gICAgICBsaXN0ZW5lclNjb3BlLnZhbHVlcy4kZXZlbnQgPSBldmVudDtcbiAgICAgIGNvbnN0IHJlcG9ydCA9IHJlcG9ydEV2ZW50LmJpbmQobnVsbCwgcmVuZGVyZXIsIGluc3RhbmNlLCBhdHRyKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgbGlzdGVuZXJTY29wZSwgdW5kZWZpbmVkLCByZXN1bHQgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIGluc3RhbmNlLCByZXBvcnQpKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIGxpc3RlbmVyLCB7XG4gICAgICBjYXB0dXJlOiBjYXB0dXJlLFxuICAgICAgcGFzc2l2ZTogcGFzc2l2ZSxcbiAgICAgIHNpZ25hbDogaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCxcbiAgICB9KTtcbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCByZW1vdmUpO1xuICB9O1xufVxuXG4vLyBCaW5kIG9ubHkgdGhlIGRpYWdub3N0aWMgY29udGV4dC4gQW4gaW5saW5lZCBjbG9zdXJlIGNhbiBrZWVwIHRoZVxuLy8gbGlzdGVuZXIgKGluY2x1ZGluZyBhIHJlbW92ZWQgcm93IGFuZCBpdHMgRE9NIG5vZGUpIHVudGlsIHNldHRsZW1lbnQuXG5mdW5jdGlvbiByZXBvcnRFdmVudChyZW5kZXJlcjogVHJhbnNwaWxlciwgaW5zdGFuY2U6IENvbXBvbmVudCwgYXR0cjogQXR0cmlidXRlLCBlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyLCByZW5kZXJlci5tb2RlKSwgXCJldmVudFwiLCBpbnN0YW5jZSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBldmVudEJpbmRpbmcgfSBmcm9tIFwiLi9ldmVudHNcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBFbGVtZW50LCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmNvbnN0IHN0cnVjdHVyYWwgPSBbXCJAaWZcIiwgXCJAZWxzZWlmXCIsIFwiQGVsc2VcIiwgXCJAZWFjaFwiXTtcbmNvbnN0IHJlc2VydmVkID0gW1wiQGxldFwiLCBcIkBrZXlcIiwgXCJAcmVmXCIsIFwiQGJpbmRcIiwgXCJAc2xvdFwiXTtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBzdHJ1Y3R1cmVzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4ge1xuICAgICAgY29uc3QgbmFtZSA9IGF0dHIubmFtZTtcbiAgICAgIGlmICghbmFtZS5zdGFydHNXaXRoKFwiQFwiKSkgdGhpcy5wbGFpbi5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQG9uOlwiKSkgdGhpcy5ldmVudHMucHVzaChldmVudEJpbmRpbmcoYXR0cikpO1xuICAgICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHRoaXMuYXJncy5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAoc3RydWN0dXJhbC5pbmNsdWRlcyhuYW1lKSkgdGhpcy5zdHJ1Y3R1cmVzLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChyZXNlcnZlZC5pbmNsdWRlcyhuYW1lKSB8fCAodGFnID09PSBcInNsb3RcIiAmJiBuYW1lID09PSBcIkBuYW1lXCIpKSB7XG4gICAgICAgIHRoaXMuZGlyZWN0aXZlc1tuYW1lXSA/Pz0gYXR0cjtcbiAgICAgIH0gZWxzZSB0aGlzLnNob3J0aGFuZC5wdXNoKGF0dHIpO1xuICAgICAgcmV0dXJuIG5hbWU7XG4gICAgfSk7XG4gIH1cblxuICAvLyBUZW1wbGF0ZVBhcnNlciBleHBvc2VzIG11dGFibGUgbm9kZXMuIFZhbHVlcyBjYW4gY2hhbmdlIGluIHBsYWNlLCBidXRcbiAgLy8gY2hhbmdpbmcgYSBkaXJlY3RpdmUgbmFtZSBvciByZXBsYWNpbmcgYW4gYXR0cmlidXRlIG5lZWRzIGEgbmV3IHBsYW4uXG4gIG1hdGNoZXMobm9kZTogRWxlbWVudCkge1xuICAgIGlmIChub2RlLm5hbWUgIT09IHRoaXMudGFnIHx8IHRoaXMuc291cmNlLmxlbmd0aCAhPT0gbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zb3VyY2UubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnNvdXJjZVtpXSAhPT0gbm9kZS5hdHRyaWJ1dGVzW2ldIHx8IHRoaXMubmFtZXNbaV0gIT09IHRoaXMuc291cmNlW2ldLm5hbWUpIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwbGFpbjogQXR0cmlidXRlW10gPSBbXTtcbiAgc2hvcnRoYW5kOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBldmVudHM6IFJldHVyblR5cGU8dHlwZW9mIGV2ZW50QmluZGluZz5bXSA9IFtdO1xuICBhcmdzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBkaXJlY3RpdmVzOiBSZWNvcmQ8c3RyaW5nLCBBdHRyaWJ1dGU+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbn1cblxuY29uc3QgZW1wdHkgPSBuZXcgQmluZGluZ3MoXCJcIiwgW10pO1xuY29uc3QgY2FjaGUgPSBuZXcgV2Vha01hcDxFbGVtZW50LCBCaW5kaW5ncz4oKTtcblxuLy8gVGVtcGxhdGUgbm9kZXMgYXJlIHNoYXJlZCBhY3Jvc3Mgcm93cyBhbmQgaW5zdGFuY2VzLiBPbmx5IGNsYXNzaWZ5IHN5bnRheFxuLy8gaGVyZS4gU2NvcGVzLCBleHByZXNzaW9uIHJlc3VsdHMgYW5kIGRpc3Bvc2VycyBiZWxvbmcgdG8gaW5kaXZpZHVhbCBtb3VudHMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3Mobm9kZTogRWxlbWVudCwgcmVuZGVyZXI/OiBUcmFuc3BpbGVyKSB7XG4gIGlmICghbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGVtcHR5O1xuICBsZXQgcmVzdWx0ID0gY2FjaGUuZ2V0KG5vZGUpO1xuICBpZiAoIXJlc3VsdD8ubWF0Y2hlcyhub2RlKSkge1xuICAgIHJlc3VsdCA9IG5ldyBCaW5kaW5ncyhub2RlLm5hbWUsIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSk7XG4gICAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIH1cbiAgaWYgKHJlc3VsdC5zdHJ1Y3R1cmVzLmxlbmd0aCA+IDEgJiYgcmVuZGVyZXI/Lm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgIHJlbmRlcmVyLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgbm9kZS5uYW1lKTtcbiAgfVxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FwdHVyZVNsb3RzKGNoaWxkcmVuOiBLTm9kZVtdKSB7XG4gIGNvbnN0IHNsb3RzOiBSZWNvcmQ8c3RyaW5nLCBLTm9kZVtdPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIHNsb3RzLmRlZmF1bHQgPSBbXTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGNvbnN0IGF0dHIgPSBjaGlsZC50eXBlID09PSBcImVsZW1lbnRcIiAmJiBiaW5kaW5ncyhjaGlsZCBhcyBFbGVtZW50KS5kaXJlY3RpdmVzW1wiQHNsb3RcIl07XG4gICAgY29uc3QgbmFtZSA9IGF0dHIgPyBhdHRyLnZhbHVlIDogXCJkZWZhdWx0XCI7XG4gICAgKHNsb3RzW25hbWVdID8/PSBbXSkucHVzaChjaGlsZCk7XG4gIH1cbiAgcmV0dXJuIHNsb3RzO1xufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjbGFpbSwgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyBiaW5kaW5nRXJyb3IsIGVsZW1lbnRFcnJvciB9IGZyb20gXCIuL2RpYWdub3N0aWNzXCI7XG5pbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgbW91bnRzLCBkZXN0cm95Q2hpbGRyZW4sIGJpbmRpbmdzRm9yLCByZXBsYWNlQ2hpbGRyZW4sIGZpcnN0Q2hpbGQsIGRldGFjaCwgdHJhY2tFZmZlY3QsIHJlZnJlc2hDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQgfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB7IFJvdXRlciwgUm91dGVDb25maWcsIHRlbXBsYXRlUm91dGVzIH0gZnJvbSBcIi4vcm91dGVyXCI7XG5pbXBvcnQgeyBTY29wZSwgTG9jYWxTY29wZSwga2V5ZWRBcmdzIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGF0dHJpYnV0ZVdyaXRlciB9IGZyb20gXCIuL2F0dHJpYnV0ZXNcIjtcbmltcG9ydCB7IGJpbmRDb250cm9sLCBzZWxlY3Rpb24sIG9wdGlvbnNDaGFuZ2VkLCBzeW5jQ29udHJvbCwgdmFsdWVDaGFuZ2VkIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcbmltcG9ydCB7IG9ic2VydmUsIHJldGFpbkRlcGVuZGVuY2llcywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBwYXJzZUNvbXBvbmVudCwgbW91bnRMYXp5IH0gZnJvbSBcIi4vbGF6eVwiO1xuaW1wb3J0IHsgcmVjb25jaWxlLCB0cmFja1Jvd0JpbmRpbmcsIHVzZURPTVJlZnJlc2gsIHR5cGUgUmV1c2VPd25lciwgdHlwZSBSb3cgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHsgYXBwZW5kLCBCb3VuZGFyeSwgdHlwZSBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgYmluZGluZ3MsIGNhcHR1cmVTbG90cyB9IGZyb20gXCIuL3RlbXBsYXRlLWJpbmRpbmdzXCI7XG5pbXBvcnQgeyBxdWV1ZVVwZGF0ZSwgaW5Nb3VudCwgc3luY01vdW50LCB1cGRhdGluZywgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IsIHR5cGUgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBpbnN0YW5jZVNjb3BlKGVudGl0eTogb2JqZWN0LCBwYXJlbnQ/OiBTY29wZSkge1xuICBjb25zdCBzY29wZSA9IG5ldyBTY29wZShwYXJlbnQsIGVudGl0eSk7XG4gIHNjb3BlLmNhbGxlciA9IHBhcmVudDtcbiAgc2NvcGUuc2V0KFwiJGluc3RhbmNlXCIsIGVudGl0eSk7XG4gIHJldHVybiBzY29wZTtcbn1cblxuZnVuY3Rpb24gcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnk6IEJvdW5kYXJ5LCB0YXNrOiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gYm91bmRhcnkub3duZXI7XG4gIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkIHx8IGJvdW5kYXJ5Lm91dGVyPy5ibG9ja2VyKSByZXR1cm47XG4gICAgdGFzaygpO1xuICAgIGlmICghYm91bmRhcnkuZGlzcG9zZWQpIG9wdGlvbnNDaGFuZ2VkKGJvdW5kYXJ5LnBhcmVudCwgaW5zdGFuY2UpO1xuICB9LCBib3VuZGFyeSk7XG59XG5cbmZ1bmN0aW9uIGRpc3Bvc2VkKHBhcmVudD86IEJvdW5kTm9kZSB8IEJvdW5kYXJ5LCBtb3VudD86IG9iamVjdCkge1xuICByZXR1cm4gKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LmRpc3Bvc2VkIDogcGFyZW50ICYmIGJpbmRpbmdzRm9yKHBhcmVudCkuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHx8XG4gICAgKG1vdW50ICE9PSB1bmRlZmluZWQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCk7XG59XG5cbmZ1bmN0aW9uIGluc2VydChwYXJlbnQ6IFJlbmRlclBhcmVudCwgY2hpbGQ6IEJvdW5kTm9kZSwgdG9rZW4/OiBvYmplY3QpIHtcbiAgLy8gQSBiaW5kaW5nIG9yIGNvbXBvbmVudCBhcmd1bWVudCBjYW4gcmVwbGFjZSBpdHMgb3duIG1vdW50IGJlZm9yZSB0aGVcbiAgLy8gbmV3IGNoaWxkIGhhcyBiZWVuIGluc2VydGVkIGFuZCBiZWNvbWUgdmlzaWJsZSB0byBub3JtYWwgdGVhcmRvd24uXG4gIGlmIChkaXNwb3NlZChwYXJlbnQsIHRva2VuKSkge1xuICAgIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgYXBwZW5kKHBhcmVudCwgY2hpbGQpO1xuICByZXR1cm4gYmluZGluZ3NGb3IoY2hpbGQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudDxSZW5kZXJQYXJlbnQ+LCBLTm9kZS5BdHRyaWJ1dGUsIEtOb2RlLkF0dHJpYnV0ZT9dO1xudHlwZSBCcmFuY2ggPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IG1hdGNoOiBJZkVsc2VOb2RlIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQsIFJlbmRlclBhcmVudD4ge1xuICBwcml2YXRlIGJyYW5jaD86IFJldXNlT3duZXI7XG4gIHByaXZhdGUgaW50ZXJwcmV0ZXIgPSBuZXcgVGVtcGxhdGVJbnRlcnByZXRlcigpO1xuICBwdWJsaWMgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnkgPSB7IHJvdXRlcjogeyBjb21wb25lbnQ6IFJvdXRlciB9LCAuLi5vcHRpb25zPy5yZWdpc3RyeSB9O1xuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgLy8gQSBwYWdlIG1heSBtb3VudCBkdXJpbmcgYSBrZXllZCByb3cncyByZW5kZXIuIE9ubHkgbGV4aWNhbCBjaGlsZHJlblxuICAgIC8vIGluaGVyaXQgdGhhdCByb3cncyBibG9ja2VycyBhbmQgaXRzIHN5bmNocm9ub3VzIG1vdW50LlxuICAgIGNvbnN0IGNyZWF0ZWRJbiA9IHBhcmVudCAmJiBzeW5jTW91bnQ7XG4gICAgY29uc3QgcmVuZGVyID0gKGluaXRpYWw6IGJvb2xlYW4pID0+IHVudHJhY2tlZCgoKSA9PiB0aGlzLnJlbmRlckluKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUsIHBhcmVudCAmJiBicmFuY2gsICgpID0+IHtcbiAgICAgIGNvbnN0IHNpZ25hbCA9IGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICAgIGlmIChyZW5kZXJpbmcpIHtcbiAgICAgICAgcGVuZGluZyA9IHRydWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGxldCBwYXNzID0gMDsgIXNpZ25hbD8uYWJvcnRlZDsgcGFzcysrKSB7XG4gICAgICAgICAgaWYgKHBhc3MgPT09IDEwMCkgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgICAgICBpZiAoKCFpbml0aWFsIHx8IHBhc3MpICYmICFjbGVhcih0aGlzLCBlbGVtZW50LCBzaWduYWwpKSByZXR1cm47XG4gICAgICAgICAgLy8gUmVxdWVzdHMgZnJvbSBvbkRlc3Ryb3kgYXJlIHNhdGlzZmllZCBieSB0aGUgcmVuZGVyIGFib3V0IHRvIHJ1bi5cbiAgICAgICAgICBwZW5kaW5nID0gZmFsc2U7XG4gICAgICAgICAgaWYgKHNsb3RzKSBpbnN0YW5jZS4kc2xvdHMgPSBzbG90cztcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5zdGFuY2VTY29wZShpbnN0YW5jZSwgcGFyZW50KTtcbiAgICAgICAgICAvLyBBIHNpYmxpbmcgY2FuIHJlcXVlc3QgcmVuZGVyKCkgZHVyaW5nIHNldHVwLiBTaGFyZSBpdHMgbW91bnRcbiAgICAgICAgICAvLyBvbmx5IHdoaWxlIHRoYXQgb3JpZ2luYWwgcmVuZGVyIGlzIHN0aWxsIGluIHByb2dyZXNzLlxuICAgICAgICAgIGNvbnN0IG1vdW50ID0gY3JlYXRlZEluICYmIGNyZWF0ZWRJbiA9PT0gc3luY01vdW50ID8gY3JlYXRlZEluIDogdW5kZWZpbmVkO1xuICAgICAgICAgIGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgZWxlbWVudCksIG1vdW50KTtcbiAgICAgICAgICAvLyBBIGxhenkgb3IgbWFudWFsIHJlbmRlciBjYW4gY2hhbmdlIHRoZSB0ZXh0IG9mIGFuIG9wdGlvbi5cbiAgICAgICAgICBpZiAoIW1vdW50KSBvcHRpb25zQ2hhbmdlZChlbGVtZW50KTtcbiAgICAgICAgICBpZiAoaW5pdGlhbCAmJiAhcGFzcyAmJiAhc2lnbmFsPy5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uTW91bnQ/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQgJiYgdXBkYXRpbmcgIT09IGluc3RhbmNlKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uUmVuZGVyPy4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIGlmICghcGVuZGluZykgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3Blckluc3RhbmNlID09PSBpbnN0YW5jZSkge1xuICAgICAgICAgIC8vIFRoZSBjYWxsZXIgb3ducyB0aGUgaG9zdC4gSG90IHJlcGxhY2VtZW50IGNhbiByZXVzZSBpdCBhZnRlclxuICAgICAgICAgIC8vIGEgZmFpbGVkIGVkaXQ7IG1hbnVhbCByZW5kZXIoKSBjYW4gcmV0cnkgd2l0aCB0aGUgc2FtZSBpbnN0YW5jZS5cbiAgICAgICAgICBjbGVhcih0aGlzLCBlbGVtZW50LCB1bmRlZmluZWQsIGluaXRpYWwpO1xuICAgICAgICB9XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcmVuZGVyaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSkpO1xuICAgIGluc3RhbmNlLiRyZW5kZXIgPSAoKSA9PiByZW5kZXIoZmFsc2UpO1xuICAgIHJlbmRlcih0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlTm9kZXModGFnOiBzdHJpbmcpOiBLTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbdGFnXTtcbiAgICByZXR1cm4gZW50cnkubm9kZXMgPz89IHBhcnNlQ29tcG9uZW50KGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcyk7XG4gIH1cblxuICAvLyBBIG5lYXJlciBhY2Nlc3NvciBvciBmaWVsZCBtYXNrcyBhbiBpbmhlcml0ZWQgbWV0aG9kIHdpdGhvdXQgcmVhZGluZyBpdC5cbiAgcHJpdmF0ZSBiaW5kTWV0aG9kcyhlbnRpdHk6IGFueSk6IHZvaWQge1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0KFtcImNvbnN0cnVjdG9yXCJdKTtcbiAgICBmb3IgKGxldCBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihlbnRpdHkpOyBwcm90byAmJiBwcm90byAhPT0gT2JqZWN0LnByb3RvdHlwZTsgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pKSB7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhwcm90bykpIHtcbiAgICAgICAgaWYgKHNlZW4uaGFzKGtleSkgfHwgZGVzY3JpcHRvcihlbnRpdHksIGtleSkpIGNvbnRpbnVlO1xuICAgICAgICBzZWVuLmFkZChrZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9ICFkZXNjcmlwdG9yKHByb3RvLCBrZXkpPy5nZXQgJiYgZW50aXR5W2tleV07XG4gICAgICAgIGlmICh0eXBlb2YgdmFsdWUgPT09IFwiZnVuY3Rpb25cIikgZW50aXR5W2tleV0gPSB2YWx1ZS5iaW5kKGVudGl0eSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gQ2FwdHVyZSBzY29wZSBhbmQgYnJhbmNoIGZvciBxdWV1ZWQgZWZmZWN0cyBhbmQgZGlyZWN0IGtleWVkIHJlZnJlc2hlcy5cbiAgLy8gUGFzc2luZyBhIHRlbXBsYXRlIG5vZGUgaW5zdGFsbHMgYW4gZWZmZWN0IHdpdGggc291cmNlIGRpYWdub3N0aWNzLlxuICBwcml2YXRlIGJpbmRpbmcobm9kZTogS05vZGUuS05vZGUgfCB1bmRlZmluZWQsIGZuOiAoKSA9PiB2b2lkKTogKCkgPT4gdm9pZCB7XG4gICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IG1vdW50ID0gc3luY01vdW50O1xuICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgIGNvbnN0IHJlZnJlc2ggPSAoKTogdm9pZCA9PiB7XG4gICAgICAvLyBBIGhvb2sgaW4gYW5vdGhlciBtb3VudCBtYXkgd3JpdGUgb25lIG9mIG91ciBzaWduYWxzLiBQcmVzZXJ2ZVxuICAgICAgLy8gdGhpcyBiaW5kaW5nJ3MgcXVldWVkIHVwZGF0ZSBvcmRlciBhbmQgaXRzIG93biBlcnJvciBoYW5kbGluZy5cbiAgICAgIGlmIChzeW5jTW91bnQgJiYgc3luY01vdW50ICE9PSBtb3VudCkgcmV0dXJuIGluTW91bnQocmVmcmVzaCwgbnVsbCk7XG4gICAgICBpZiAobm9kZSAmJiBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXIpIHJldHVybiByZXRhaW5EZXBlbmRlbmNpZXMoKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgZm4pO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGVycm9yID0gbm9kZSA/IGJpbmRpbmdFcnJvcihjYXVzZSwgaW5zdGFuY2UsIG5vZGUsIHRoaXMubW9kZSkgOiBjYXVzZTtcbiAgICAgICAgaWYgKG5vZGUgJiYgc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChjYXVzZSk7XG4gICAgICAgIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGlmICghbm9kZSkgcmV0dXJuIHJlZnJlc2g7XG4gICAgY29uc3Qgc3RvcCA9IG9ic2VydmUocmVmcmVzaCk7XG4gICAgdHJhY2tSb3dCaW5kaW5nKGJyYW5jaCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICBwdWJsaWMgdHJhbnNwaWxlKFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVudGl0eTogYW55LFxuICAgIGNvbnRhaW5lcjogRWxlbWVudFxuICApOiBOb2RlIHtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgaWYgKCFtb3VudCB8fCAhY2xlYXIodGhpcywgY29udGFpbmVyKSkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICBpZiAoZW50aXR5ICYmIHR5cGVvZiBlbnRpdHkgPT09IFwib2JqZWN0XCIpIHRoaXMuYmluZE1ldGhvZHMoZW50aXR5KTtcbiAgICBjb25zdCBzY29wZSA9IGluc3RhbmNlU2NvcGUoZW50aXR5KTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgdW5kZWZpbmVkLCAoKSA9PiBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGNvbnRhaW5lciwgbW91bnQpLCBtb3VudCkpO1xuICAgICAgb3B0aW9uc0NoYW5nZWQoY29udGFpbmVyKTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSBjbGVhcih0aGlzLCBjb250YWluZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gS2VlcCB0aGUgcHVibGljIERPTSB2aXNpdG9yIHNpZ25hdHVyZXMuIEludGVybmFsIHZpc2l0cyBjYW4gYWxzb1xuICAvLyB0YXJnZXQgdGhlIGNvbW1lbnQgcmFuZ2Ugb2YgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZS5cbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHBhcmVudCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBkeW5hbWljID0gbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpO1xuICAgIGlmIChkaXNwb3NlZChwYXJlbnQpKSByZXR1cm47XG4gICAgY29uc3QgdGV4dDogVGV4dCAmIEJvdW5kTm9kZSA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGV4dCk7XG4gICAgaWYgKCFkeW5hbWljIHx8IHRleHQuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICBjb25zdCBzdG9wID0gdGhpcy5iaW5kaW5nKG5vZGUsICgpID0+IHtcbiAgICAgIGNvbnN0IG5ld1ZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZSk7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgLy8gU3RydWN0dXJhbCByZWZyZXNoIG11c3QgcmUtcmVhZCBtdXRhYmxlIHJvd3MsIGJ1dCB1bmNoYW5nZWQgdGV4dFxuICAgICAgLy8gbmVlZHMgbm8gbmV3IGNvbW1pdC4gQWx3YXlzIHN1cGVyc2VkZSBhbiBlYXJsaWVyIHBlbmRpbmcgd3JpdGUuXG4gICAgICBpZiAodXBkYXRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIHRleHQuZGF0YSA9PT0gbmV3VmFsdWUgJiYgIWlzUGVuZGluZyhpbnN0YW5jZSwgdGV4dCkpIHJldHVybjtcbiAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgIGlmICh0ZXh0LiRrYXNwZXJFZmZlY3RzICE9PSBudWxsICYmICFib3VuZGFyeT8uYmxvY2tlciAmJiB0ZXh0LmRhdGEgIT09IG5ld1ZhbHVlKSB7XG4gICAgICAgICAgdGV4dC5kYXRhID0gbmV3VmFsdWU7XG4gICAgICAgICAgb3B0aW9uc0NoYW5nZWQodGV4dC5wYXJlbnROb2RlLCBpbnN0YW5jZSk7XG4gICAgICAgIH1cbiAgICAgIH0sIHRleHQpO1xuICAgIH0pO1xuICAgIC8vIFRleHQgY2Fubm90IGhhdmUgbmFtZWQgZm9ybSBjb250cm9scyBhbmQgb3ducyBvbmx5IHRoaXMgYmluZGluZy5cbiAgICAvLyBFdmFsdWF0aW9uIGl0c2VsZiBjYW4gdW5tb3VudCB0aGUgdGV4dCBiZWZvcmUgdGhlIGRpc3Bvc2VyIGlzIHJlYWR5LlxuICAgIGlmICh0ZXh0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBzdG9wKCk7XG4gICAgZWxzZSB0ZXh0LiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXR0cmlidXRlS05vZGUobm9kZTogS05vZGUuQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCBlbGVtZW50ID0gcGFyZW50IGFzIEVsZW1lbnQ7XG4gICAgaWYgKCFub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIikpIHtcbiAgICAgIGVsZW1lbnQuc2V0QXR0cmlidXRlKG5vZGUubmFtZSwgbm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEF0dHJpYnV0ZXMgY2FuIGJlIHJlcGxhY2VkIGluZGVwZW5kZW50bHkgb2YgdGhlaXIgZWxlbWVudC5cbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbm9kZS5uYW1lLCB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlKSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZhbHVlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0Q29tbWVudEtOb2RlKF9ub2RlOiBLTm9kZS5Db21tZW50LCBfcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIC8vIHRlbXBsYXRlIGNvbW1lbnRzIGFyZSBzdHJpcHBlZCBmcm9tIERPTSBvdXRwdXRcbiAgfVxuXG4gIC8vIFNsb3QgY29udGVudHMgaGF2ZSB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZSBidXQgYmVsb25nIHRvIHRoZSBicmFuY2hcbiAgLy8gdGhhdCByZW5kZXJlZCB0aGVtLiBDYXJyeSBib3RoIHRocm91Z2ggbmVzdGVkIHN0cnVjdHVyYWwgdXBkYXRlcy5cbiAgcHJpdmF0ZSByZW5kZXJJbjxUPihzY29wZTogU2NvcGUsIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCwgcmVuZGVyOiAoKSA9PiBUKTogVCB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGVuY2xvc2luZyA9IHRoaXMuYnJhbmNoO1xuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBzY29wZTtcbiAgICB0aGlzLmJyYW5jaCA9IGJyYW5jaDtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIHJlbmRlcigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmJyYW5jaCA9IGVuY2xvc2luZztcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRvSWYoZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSwgcGFyZW50OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiaWZcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgbGV0IGFjdGl2ZTogQnJhbmNoIHwgdW5kZWZpbmVkO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5iaW5kaW5nKGV4cHJlc3Npb25zWzBdWzFdLCAoKSA9PiB7XG4gICAgICBjb25zdCBwYXJlbnQgPSBuZXcgU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICBsZXQgc2NvcGUgPSBwYXJlbnQ7XG4gICAgICBsZXQgbWF0Y2g6IElmRWxzZU5vZGUgfCB1bmRlZmluZWQ7XG4gICAgICBsZXQgc291cmNlOiBLTm9kZS5BdHRyaWJ1dGU7XG4gICAgICB0cnkge1xuICAgICAgICAvLyBBbHRlcm5hdGUgZGVjbGFyYXRpb25zIGFyZSBsb2NhbCB0byB0aGVpciBvd24gY29uZGl0aW9uIGFuZCBib2R5LlxuICAgICAgICBtYXRjaCA9IGV4cHJlc3Npb25zLmZpbmQoKFssIGF0dHIsIGxvY2FsXSkgPT4ge1xuICAgICAgICAgIHNjb3BlID0gbG9jYWwgPyBuZXcgTG9jYWxTY29wZShwYXJlbnQpIDogcGFyZW50O1xuICAgICAgICAgIGlmIChsb2NhbCkge1xuICAgICAgICAgICAgc291cmNlID0gbG9jYWw7XG4gICAgICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUobG9jYWwudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291cmNlID0gYXR0cjtcbiAgICAgICAgICByZXR1cm4gYXR0ci5uYW1lID09PSBcIkBlbHNlXCIgfHwgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAvLyBBIGZhaWxlZCBicmFuY2ggbXVzdCBub3QgbGVhdmUgY29udHJvbHMgYm91bmQgdG8gYSBwcmV2aW91cyBpdGVtLlxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIHRocm93IGJpbmRpbmdFcnJvcihlcnJvciwgYm91bmRhcnkub3duZXIsIHNvdXJjZSwgdGhpcy5tb2RlKTtcbiAgICAgIH1cbiAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gYm91bmRhcnkuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLm1hdGNoID09PSBtYXRjaCAmJiAhYWN0aXZlLmZhaWxlZCkge1xuICAgICAgICAgIC8vIFJlZnJlc2ggY29uZGl0aW9uIGFzc2lnbm1lbnRzIHdpdGhvdXQgbG9zaW5nIHRoZSBtb3VudGVkIHJlZmVyZW5jZS5cbiAgICAgICAgICBzY29wZS5zZXQoXCIkcmVmXCIsIGFjdGl2ZS5zY29wZS52YWx1ZXMuJHJlZik7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLnBhcmVudCA9IHNjb3BlLnBhcmVudDtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUuaW5pdChzY29wZS52YWx1ZXMpO1xuICAgICAgICAgIHJlZnJlc2hDaGlsZHJlbihmaXJzdCwgYm91bmRhcnkuZW5kKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICBpZiAoIW1hdGNoIHx8IGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGJyYW5jaCA9IHsgbWF0Y2g6IG1hdGNoLCBzY29wZTogc2NvcGUsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgKCkgPT4gbWF0Y2hbMF0uYWNjZXB0KHRoaXMsIGJvdW5kYXJ5KSk7XG4gICAgICAgICAgaWYgKHNjb3BlLmtleWVkKSBhY3RpdmUgPSBicmFuY2g7XG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgLy8gQSBmcmFnbWVudCBtYXkgYWxyZWFkeSBoYXZlIG1vdW50ZWQgc2libGluZ3MgYmVmb3JlIGEgY2hpbGQgZmFpbGVkLlxuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBSZW5kZXJQYXJlbnQsIGtleUF0dHI/OiBLTm9kZS5BdHRyaWJ1dGUpIHtcbiAgICBjb25zdCBvcmlnaW5hbFNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiZWFjaFwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIG9yaWdpbmFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBjb25zdCBtb3VudGVkID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFJvdz4oKTtcblxuICAgIGNvbnN0IGJyYW5jaCA9IHsgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgY29uc3QgcmVuZGVyID0gKHNjb3BlOiBTY29wZSwgdGFyZ2V0OiBCb3VuZGFyeSwgb3duZXIgPSBicmFuY2gpID0+XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBvd25lciwgKCkgPT4gdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHRhcmdldCkpO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5iaW5kaW5nKGVhY2gsICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IFtuYW1lLCBpbmRleEtleSwgaXRlcmFibGVdID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGVhY2gudmFsdWUsIG9yaWdpbmFsU2NvcGUsIFwiZWFjaFwiKTtcbiAgICAgICAgLy8gQm90aCBpdGVyYXRvcnMgYW5kIGtleXMgbWF5IHJlYWQgc2lnbmFscy4gUmVzb2x2ZSB0aGVtIHVuZGVyXG4gICAgICAgIC8vIHRoZSBsb29wIGVmZmVjdCBiZWZvcmUgc2NoZWR1bGluZyBhbnkgRE9NIGNoYW5nZXMuXG4gICAgICAgIGNvbnN0IHBlbmRpbmcgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgIGNvbnN0IGl0ZW1zOiB1bmtub3duW10gPSBbXTtcbiAgICAgICAgbGV0IGluZGV4ID0gMDtcbiAgICAgICAgY29uc3Qgcm93U2NvcGUgPSAoaXRlbTogdW5rbm93bikgPT4ge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gbmV3IExvY2FsU2NvcGUob3JpZ2luYWxTY29wZSwgdW5kZWZpbmVkLCAhIWtleUF0dHIpO1xuICAgICAgICAgIHNjb3BlLnNldChuYW1lLCBpdGVtKTtcbiAgICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgICB9O1xuICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAoa2V5QXR0cikge1xuICAgICAgICAgICAgY29uc3Qgc2NvcGUgPSByb3dTY29wZShpdGVtKTtcbiAgICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShrZXlBdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgcGVuZGluZy5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIER1cGxpY2F0ZSBrZXkgZGV0ZWN0ZWQgaW4gQGVhY2g6IFwiJHtrZXl9XCIuIFVzZSB1bmlxdWUga2V5cy5gKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHBlbmRpbmcuc2V0KGtleSwgc2NvcGUpO1xuICAgICAgICAgIH0gZWxzZSBpdGVtcy5wdXNoKGl0ZW0pO1xuICAgICAgICB9XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHBlbmRpbmcpIHJldHVybiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVtcykge1xuICAgICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSBicmVhaztcbiAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIG1vdW50ZWQ/LmNsZWFyKCk7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50LCBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKGVsLCB0aGlzKTtcbiAgICAgICAgY29uc3QgYXR0ciA9IGF0dHJzLnN0cnVjdHVyZXNbMF07XG4gICAgICAgIGlmIChhdHRyIHx8IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbGV0XCJdKSB1c2VET01SZWZyZXNoKHRoaXMuYnJhbmNoKTtcbiAgICAgICAgaWYgKGF0dHI/Lm5hbWUuc3RhcnRzV2l0aChcIkBlbHNlXCIpKSB7XG4gICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCwgeyBuYW1lOiBhdHRyLm5hbWUuc2xpY2UoMSkgfSwgZWwubmFtZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBAbGV0IGFwcGxpZXMgdG8gdGhpcyBlbGVtZW50IGFuZCBsYXRlciBzaWJsaW5ncy5cbiAgICAgICAgY29uc3QgJGxldCA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuYmluZGluZyh1bmRlZmluZWQsICgpID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgb2xkID0gc2NvcGUudmFsdWVzO1xuICAgICAgICAgICAgICBzY29wZS5pbml0KCk7XG4gICAgICAgICAgICAgIHRyeSB7IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTsgfVxuICAgICAgICAgICAgICBmaW5hbGx5IHtcbiAgICAgICAgICAgICAgICAvLyBBIGZhaWxlZCBpbml0aWFsaXplciBtdXN0IG5vdCBleHBvc2UgYSBzYW1lLW5hbWVkIHBhcmVudFxuICAgICAgICAgICAgICAgIC8vIGJpbmRpbmcgdG8gYW4gaW5wdXQuIFByZXNlcnZlIHRoZSBlbGVtZW50J3Mgb3duIHJlZmVyZW5jZS5cbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhvbGQpKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoIShrZXkgaW4gc2NvcGUudmFsdWVzKSkgc2NvcGUuc2V0KGtleSwga2V5ID09PSBcIiRyZWZcIiA/IG9sZFtrZXldIDogdW5kZWZpbmVkKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBtYXJrZXIsIG1vdW50KSkgYnJlYWs7XG4gICAgICAgICAgICB1bnRyYWNrZWQoKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpKTtcbiAgICAgICAgICB9IGVsc2UgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGF0dHI/Lm5hbWUgPT09IFwiQGVhY2hcIikge1xuICAgICAgICAgIHRoaXMuZG9FYWNoKGF0dHIsIGVsLCBwYXJlbnQsIGF0dHJzLmRpcmVjdGl2ZXNbXCJAa2V5XCJdKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgIGNvbnN0IGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10gPSBbW2VsLCBhdHRyXV07XG4gICAgICAgICAgd2hpbGUgKG5vZGVzW2N1cnJlbnRdPy50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdIGFzIEtOb2RlLkVsZW1lbnQ7XG4gICAgICAgICAgICBjb25zdCBwbGFuID0gYmluZGluZ3MobmV4dCwgdGhpcyk7XG4gICAgICAgICAgICBjb25zdCBicmFuY2ggPSBwbGFuLnN0cnVjdHVyZXNbMF07XG4gICAgICAgICAgICBpZiAoIWJyYW5jaD8ubmFtZS5zdGFydHNXaXRoKFwiQGVsc2VcIikpIGJyZWFrO1xuICAgICAgICAgICAgZXhwcmVzc2lvbnMucHVzaChbbmV4dCwgYnJhbmNoLCBwbGFuLmRpcmVjdGl2ZXNbXCJAbGV0XCJdXSk7XG4gICAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgICBpZiAoYnJhbmNoLm5hbWUgPT09IFwiQGVsc2VcIikgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuZG9JZihleHByZXNzaW9ucywgcGFyZW50KTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5hY2NlcHQodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5pdGlhbFNjb3BlO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbnN0YW5jZShDbGFzczogQ29tcG9uZW50Q2xhc3MsIGhvc3Q6IE5vZGUsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSB7XG4gICAgLy8gRmllbGQgaW5pdGlhbGl6ZXJzIGNhbiBzdWJzY3JpYmUgYmVmb3JlIHRoZSBjb25zdHJ1Y3RvciByZXR1cm5zLlxuICAgIGNvbnN0IG93bmVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHVudHJhY2tlZCgoKSA9PiBuZXcgQ2xhc3Moe1xuICAgICAgICBhcmdzOiBhcmdzLCByZWY6IGhvc3QsIHRyYW5zcGlsZXI6IHRoaXMsICRhYm9ydENvbnRyb2xsZXI6IG93bmVyLFxuICAgICAgfSkpO1xuICAgICAgdGhpcy5iaW5kTWV0aG9kcyhpbnN0YW5jZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGhvc3QpO1xuICAgICAgYmluZGluZ3MuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYWJvcnRPd25lcihvd25lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVsZW1lbnQobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogTm9kZSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGVsZW1lbnQ6IEhUTUxFbGVtZW50O1xuICAgIGNvbnN0IG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpO1xuICAgIGNvbnN0IHJlc3RvcmVTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3Mobm9kZSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInNsb3RcIiB8fCBhdHRycy5kaXJlY3RpdmVzW1wiQGJpbmRcIl0gfHwgbm9kZS5uYW1lLmluY2x1ZGVzKFwiLVwiKSkgdXNlRE9NUmVmcmVzaCh0aGlzLmJyYW5jaCk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInNsb3RcIikge1xuICAgICAgICAvLyBQcm9qZWN0IGluIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlLiBUaGUgc2FtZSBmaW5hbGx5IGJsb2NrXG4gICAgICAgIC8vIHJlc3RvcmVzIG91ciBzY29wZSBmb3Igc2xvdHMsIGVsZW1lbnRzIGFuZCBjb21wb25lbnRzLlxuICAgICAgICBjb25zdCBuYW1lID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBuYW1lXCJdPy52YWx1ZSA/PyBcImRlZmF1bHRcIjtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHJlc3RvcmVTY29wZS5nZXQoXCIkc2xvdHNcIik/LltuYW1lXTtcbiAgICAgICAgaWYgKHNsb3QpIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlLmNhbGxlciA/PyByZXN0b3JlU2NvcGU7XG4gICAgICAgICAgdGhpcy5jcmVhdGVTaWJsaW5ncyhzbG90LCBwYXJlbnQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidm9pZFwiKSB7XG4gICAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIHBhcmVudCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgZWxlbWVudCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQobm9kZS5uYW1lKTtcbiAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgc2VsZWN0aW9uLmhhcyhwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQpKSB7XG4gICAgICAgIHNlbGVjdGlvbi5hZGQoZWxlbWVudCk7XG4gICAgICB9XG4gICAgICByZXN0b3JlU2NvcGUuc2V0KFwiJHJlZlwiLCBlbGVtZW50KTtcblxuICAgICAgLy8gQ29tcGFyZSBhZ2FpbnN0IGFuIGVtcHR5IHJlZ2lzdHJ5IHdpdGhvdXQgcmVhZGluZyBhIGxhenkgY29tcG9uZW50IGdldHRlci5cbiAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgIGlmIChjYW5kaWRhdGUgJiYgY2FuZGlkYXRlICE9PSAoe30gYXMgQ29tcG9uZW50UmVnaXN0cnkpW25vZGUubmFtZV0pIHtcbiAgICAgICAgdXNlRE9NUmVmcmVzaCh0aGlzLmJyYW5jaCk7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbik7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5zZXQoYXJncywgZmFsc2UpO1xuICAgICAgICAgIGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5iaW5kaW5nKHVuZGVmaW5lZCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHsgT2JqZWN0LmFzc2lnbihhcmdzLCB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTsgfVxuICAgICAgICAgICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIC8vIEtlZXAgdGhlIGhvc3QgaW4gdGhlIGxpc3QgdW50aWwgcmV0cnksIGJ1dCByZXRpcmUgY29udHJvbHNcbiAgICAgICAgICAgICAgLy8gYW5kIGhhbmRsZXJzIGJlZm9yZSB0aGV5IGNhbiB3cml0ZSB0byB0aGUgcHJldmlvdXMgcmVjb3JkLlxuICAgICAgICAgICAgICBpZiAodGhpcy5icmFuY2gpIHRoaXMuYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICAgICAgICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgICAgICAgICAgICByZXBsYWNlQ2hpbGRyZW4oZWxlbWVudCk7XG4gICAgICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgIGlmIChlbnRyeT8ubGF6eSkge1xuICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgICAgICAgIG1vdW50TGF6eSh0aGlzLCBlbGVtZW50LCBlbnRyeSwgcmVzdG9yZVNjb3BlLCBicmFuY2gsIChjbHMsIGZhbGxiYWNrLCBhdHRhY2hlZCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgbm9kZXMgPSBmYWxsYmFjayA/IHBhcnNlQ29tcG9uZW50KGNscykgOiBlbnRyeS5ub2RlcztcbiAgICAgICAgICAgIGNvbnN0IG93bmVyID0gZmFsbGJhY2sgJiYgYnJhbmNoID8geyBib3VuZGFyeTogYnJhbmNoLmJvdW5kYXJ5IH0gOiBicmFuY2g7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBmYWxsYmFjayA/IHt9IDogYXJncyk7XG4gICAgICAgICAgICBpZiAoYXR0YWNoZWQoKSkgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMsIG93bmVyKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlbnRyeT8uY29tcG9uZW50KSB7XG4gICAgICAgICAgY29uc3QgY29tcG9uZW50ID0gdGhpcy5jcmVhdGVJbnN0YW5jZShlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MsIGVsZW1lbnQsIGFyZ3MpO1xuICAgICAgICAgIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVyXCIgJiYgY29tcG9uZW50IGluc3RhbmNlb2YgUm91dGVyKSB7XG4gICAgICAgICAgICBjb25zdCByb3V0ZVNjb3BlID0gbmV3IFNjb3BlKHJlc3RvcmVTY29wZSwgY29tcG9uZW50KTtcbiAgICAgICAgICAgIGNvbXBvbmVudC5zZXRSb3V0ZXModGhpcy5leHRyYWN0Um91dGVzKG5vZGUuY2hpbGRyZW4sIHVuZGVmaW5lZCwgcm91dGVTY29wZSkpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoY29tcG9uZW50LCB0aGlzLnJlc29sdmVOb2Rlcyhub2RlLm5hbWUpLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBsaXN0ZW4gb2YgYXR0cnMuZXZlbnRzKSBsaXN0ZW4oZWxlbWVudCwgdGhpcy5pbnRlcnByZXRlciwgdGhpcyk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMucGxhaW4pIGF0dHIuYWNjZXB0KHRoaXMsIGVsZW1lbnQpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnNob3J0aGFuZCkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgICAgICBjb25zdCB3cml0ZSA9IGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50LCBhdHRyLm5hbWUuc2xpY2UoMSksIGluc3RhbmNlKTtcbiAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5iaW5kaW5nKGF0dHIsICgpID0+IHtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlKTtcbiAgICAgICAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgICAgICAgaWYgKCFkaXNwb3NlZChlbGVtZW50KSAmJiAhYm91bmRhcnk/LmJsb2NrZXIpIHdyaXRlKHZhbHVlKTtcbiAgICAgICAgICB9LCB3cml0ZSk7XG4gICAgICAgIH0pKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgY29uc3QgcmVmQXR0ciA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAcmVmXCJdO1xuICAgICAgaWYgKHJlZkF0dHIpIHtcbiAgICAgICAgY29uc3QgcHJvcE5hbWUgPSByZWZBdHRyLnZhbHVlLnRyaW0oKTtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmVzdG9yZVNjb3BlLnNldChwcm9wTmFtZSwgZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgZWxlbWVudCk7XG4gICAgICBjb25zdCBiaW5kaW5nID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdO1xuICAgICAgaWYgKGJpbmRpbmcpIHtcbiAgICAgICAgYmluZENvbnRyb2woZWxlbWVudCwgKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGJpbmRpbmcudmFsdWUsIHVuZGVmaW5lZCwgXCJyZWZlcmVuY2VcIiksIGZuID0+IHRoaXMuYmluZGluZyhiaW5kaW5nLCBmbikpO1xuICAgICAgfSBlbHNlIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gQXR0cmlidXRlIGJpbmRpbmdzIG1heSBhbHJlYWR5IGV4aXN0IGJlZm9yZSB0aGUgZWxlbWVudCBpcyBpbnNlcnRlZC5cbiAgICAgIGlmIChlbGVtZW50KSByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgdGhyb3cgZWxlbWVudEVycm9yKGUsIG5vZGUubmFtZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb21wb25lbnRBcmdzKGFyZ3M6IEtOb2RlLkF0dHJpYnV0ZVtdKTogUmVjb3JkPHN0cmluZywgYW55PiB7XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIC9eb24vaS50ZXN0KGtleSkgJiZcbiAgICAgICAgICAvXlxccypbXFx3JC5dK1xccypcXCguKlxcKVxccyokLy50ZXN0KGFyZy52YWx1ZSkgJiYgIWFyZy52YWx1ZS5pbmNsdWRlcyhcIj0+XCIpKSB7XG4gICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFBhc3MgYSBoYW5kbGVyLmApO1xuICAgICAgfVxuICAgICAgcmVzdWx0W2tleV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXJnLnZhbHVlLCB1bmRlZmluZWQsIFwicmVmZXJlbmNlXCIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgLy8gVGhlIGRldmVsb3BtZW50IGhvdC1yZXBsYWNlbWVudCBlbmdpbmUgZGlzcG9zZXMgYSBob3N0IGluZGVwZW5kZW50bHkuXG4gIHByaXZhdGUgZGVzdHJveUluc3RhbmNlKG5vZGU6IE5vZGUpIHsgZGVzdHJveUluc3RhbmNlKG5vZGUpOyB9XG5cbiAgcHVibGljIGRlc3Ryb3koY29udGFpbmVyOiBFbGVtZW50KTogdm9pZCB7XG4gICAgZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gIH1cblxuICBwdWJsaWMgbW91bnRSb290KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMucmVzb2x2ZU5vZGVzKHRhZyk7XG4gICAgY29uc3QgQ2xhc3MgPSB0aGlzLnJlZ2lzdHJ5W3RhZ10uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzO1xuICAgIHJldHVybiB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIHRhZywgQ2xhc3MsIGFyZ3MsIG5vZGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudENvbXBvbmVudChDbGFzczogQ29tcG9uZW50Q2xhc3MsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9LCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VDb21wb25lbnQoQ2xhc3MpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgaWYgKCFtb3VudCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWxlID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCB8fCAoY3VycmVudCAmJiAhY3VycmVudCgpKTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoQ2xhc3MsIGhvc3QsIGFyZ3MpO1xuICAgIC8vIEEgY29uc3RydWN0b3Igb3Igb25EZXN0cm95IGhvb2sgY2FuIHN5bmNocm9ub3VzbHkgbmF2aWdhdGUgYWdhaW4uXG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcmV2aW91cyA9IGZpcnN0Q2hpbGQoY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgaWYgKHByZXZpb3VzKSBkZXRhY2gocHJldmlvdXMsIGNvbnRhaW5lcik7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lciwgaG9zdCk7XG4gICAgaWYgKHN0YWxlKCkpIHsgcmVtb3ZlTm9kZShob3N0KTsgcmV0dXJuOyB9XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVtb3ZlTm9kZShob3N0KTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBleHRyYWN0Um91dGVzKGNoaWxkcmVuOiBLTm9kZS5LTm9kZVtdLCBwYXJlbnRHdWFyZD86ICgpID0+IFByb21pc2U8Ym9vbGVhbj4sIHNjb3BlPzogU2NvcGUpOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgICByZXR1cm4gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW4sIHNvdXJjZSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoc291cmNlLCBzY29wZSksIHBhcmVudEd1YXJkID8gW3BhcmVudEd1YXJkXSA6IFtdKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERvY3R5cGVLTm9kZShfbm9kZTogS05vZGUuRG9jdHlwZSk6IHZvaWQge1xuICAgIHJldHVybjtcbiAgICAvLyByZXR1cm4gZG9jdW1lbnQuaW1wbGVtZW50YXRpb24uY3JlYXRlRG9jdW1lbnRUeXBlKFwiaHRtbFwiLCBcIlwiLCBcIlwiKTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55LCB0YWdOYW1lPzogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBhcmdzID09PSBcInN0cmluZ1wiKSBhcmdzID0geyBtZXNzYWdlOiBhcmdzLnJlcGxhY2UoXCJSdW50aW1lIEVycm9yOiBcIiwgXCJcIikgfTtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyB0YWc6IHRhZ05hbWUgfSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcbmltcG9ydCB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG5mdW5jdGlvbiBpbXBvcnRlZChtOiBSZWNvcmQ8c3RyaW5nLCBDb21wb25lbnRDbGFzcz4pIHtcbiAgcmV0dXJuIE9iamVjdC52YWx1ZXMobSlbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsYXp5KFxuICBpbXBvcnRlcjogKCkgPT4gUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCBDb21wb25lbnRDbGFzcz4+XG4pOiB7IGNvbXBvbmVudDogKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz47IGxhenk6IHRydWUgfSB7XG4gIHJldHVybiB7XG4gICAgbGF6eTogdHJ1ZSxcbiAgICBjb21wb25lbnQ6ICgpID0+IGltcG9ydGVyKCkudGhlbihpbXBvcnRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBleGVjdXRlKHNvdXJjZTogc3RyaW5nKTogc3RyaW5nIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIHRyeSB7XG4gICAgY29uc3Qgbm9kZXMgPSBwYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkobm9kZXMpO1xuICB9IGNhdGNoIChlKSB7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KFtlIGluc3RhbmNlb2YgRXJyb3IgPyBlLm1lc3NhZ2UgOiBTdHJpbmcoZSldKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJhbnNwaWxlKFxuICBzb3VyY2U6IHN0cmluZyxcbiAgZW50aXR5PzogeyBba2V5OiBzdHJpbmddOiBhbnkgfSxcbiAgY29udGFpbmVyPzogSFRNTEVsZW1lbnQsXG4gIHJlZ2lzdHJ5PzogQ29tcG9uZW50UmVnaXN0cnlcbik6IE5vZGUge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgY29uc3Qgbm9kZXMgPSBwYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKHsgcmVnaXN0cnk6IHJlZ2lzdHJ5IH0pO1xuICBjb25zdCByZXN1bHQgPSB0cmFuc3BpbGVyLnRyYW5zcGlsZShub2RlcywgZW50aXR5IHx8IHt9LCBjb250YWluZXIpO1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckNvbmZpZyB7XG4gIHJvb3Q/OiBzdHJpbmcgfCBIVE1MRWxlbWVudDtcbiAgZW50cnk/OiBzdHJpbmc7XG4gIGFyZ3M/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG4gIG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJvb3RzdHJhcChjb25maWc6IEthc3BlckNvbmZpZykge1xuICBjb25zdCByb290ID1cbiAgICB0eXBlb2YgY29uZmlnLnJvb3QgPT09IFwic3RyaW5nXCJcbiAgICAgID8gZG9jdW1lbnQucXVlcnlTZWxlY3Rvcihjb25maWcucm9vdClcbiAgICAgIDogY29uZmlnLnJvb3Q7XG5cbiAgaWYgKCFyb290KSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5ST09UX0VMRU1FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyByb290OiBjb25maWcucm9vdCB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IGVudHJ5VGFnID0gY29uZmlnLmVudHJ5IHx8IFwia2FzcGVyLWFwcFwiO1xuICBjb25zdCBzZWxlY3RlZCA9IGNvbmZpZy5yZWdpc3RyeVtlbnRyeVRhZ107XG4gIGlmICghc2VsZWN0ZWQgfHwgc2VsZWN0ZWQgPT09ICh7fSBhcyBDb21wb25lbnRSZWdpc3RyeSlbZW50cnlUYWddKSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyB0YWc6IGVudHJ5VGFnIH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKGNvbmZpZyk7XG5cbiAgaWYgKGNvbmZpZy5tb2RlKSB7XG4gICAgdHJhbnNwaWxlci5tb2RlID0gY29uZmlnLm1vZGU7XG4gIH1cblxuICByZXR1cm4gdHJhbnNwaWxlci5tb3VudFJvb3Qocm9vdCwgZW50cnlUYWcsIGNvbmZpZy5hcmdzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IHJldGlyaW5nIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYm9vdHN0cmFwIH0gZnJvbSBcIi4va2FzcGVyXCI7XG5pbXBvcnQgeyBzaWduYWwsIHR5cGUgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRWxlbWVudE9wdGlvbnMge1xuICBhdHRyaWJ1dGVzPzogcmVhZG9ubHkgc3RyaW5nW107XG4gIHJlZ2lzdHJ5PzogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbn1cblxuLyoqIEFkYXB0IGEgY29tcG9uZW50IHRvIHRoZSBuYXRpdmUgQ3VzdG9tIEVsZW1lbnRzIHJlZ2lzdHJ5IGluIGEgYnJvd3Nlci4gKi9cbmV4cG9ydCBmdW5jdGlvbiBrYXNwZXJFbGVtZW50KGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MsIG9wdGlvbnM6IEVsZW1lbnRPcHRpb25zID0ge30pOiB0eXBlb2YgSFRNTEVsZW1lbnQge1xuICBjb25zdCBuYW1lcyA9IFsuLi5uZXcgU2V0KG9wdGlvbnMuYXR0cmlidXRlcyldO1xuICByZXR1cm4gY2xhc3MgZXh0ZW5kcyBIVE1MRWxlbWVudCB7XG4gICAgc3RhdGljIG9ic2VydmVkQXR0cmlidXRlcyA9IG5hbWVzO1xuICAgIHByaXZhdGUgYXBwPzogQ29tcG9uZW50O1xuICAgIHByaXZhdGUgcmV0cnlpbmc/OiBib29sZWFuO1xuICAgIHByaXZhdGUgaW5wdXRzPzogUmVjb3JkPHN0cmluZywgU2lnbmFsPHN0cmluZyB8IG51bGw+PjtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKCF0aGlzLmlzQ29ubmVjdGVkKSByZXR1cm47XG4gICAgICAvLyBBbiBlbmNsb3NpbmcgYXBwIGNhbiB0ZWFyIGRvd24gb3VyIGhvc3QgYmVmb3JlIGRpc2Nvbm5lY3Qgc2V0dGxlcy5cbiAgICAgIC8vIEFuIGlucHV0IG1hcCB3aXRoIG5vIGFwcCBtZWFucyBzZXR1cCBvciB0ZWFyZG93biBpcyBpbiBwcm9ncmVzcy5cbiAgICAgIGlmICh0aGlzLmlucHV0cyAmJiAhdGhpcy5hcHA/LiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICAgIGlmIChyZXRpcmluZy5pbmNsdWRlcyh0aGlzKSkgcmV0dXJuIHF1ZXVlTWljcm90YXNrKCgpID0+IHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKSk7XG4gICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAoY29uc3QgbmFtZSBvZiBuYW1lcykgdGhpcy5pbnB1dHNbbmFtZV0gPSBzaWduYWwodGhpcy5nZXRBdHRyaWJ1dGUobmFtZSkpO1xuICAgICAgICB0aGlzLmFwcCA9IGJvb3RzdHJhcCh7XG4gICAgICAgICAgcm9vdDogdGhpcyxcbiAgICAgICAgICBlbnRyeTogXCJrYXNwZXJcIixcbiAgICAgICAgICByZWdpc3RyeTogeyAuLi5vcHRpb25zLnJlZ2lzdHJ5LCBrYXNwZXI6IHsgY29tcG9uZW50OiBjb21wb25lbnQgfSB9LFxuICAgICAgICAgIGFyZ3M6IHRoaXMuaW5wdXRzLFxuICAgICAgICAgIG1vZGU6IG9wdGlvbnMubW9kZSxcbiAgICAgICAgfSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLmlucHV0cyA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBjb25zdCBpbnB1dCA9IHRoaXMuaW5wdXRzPy5bbmFtZV07XG4gICAgICBpZiAoaW5wdXQpIGlucHV0LnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgLy8gSW5wdXRzIGV4aXN0IGJlZm9yZSBib290c3RyYXAgcmV0dXJucywgZXZlbiBkdXJpbmcgb25Nb3VudC5cbiAgICAgIC8vIEEgcmV0cnkgdGhhdCByZXRpcmVzIGl0c2VsZiBhZ2FpbiBtdXN0IG5vdCBsb29wIGluIG1pY3JvdGFza3MuXG4gICAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW5wdXRzO1xuICAgICAgY29uc3QgcmV0cnkgPSAhdGhpcy5yZXRyeWluZztcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwIHx8IHByZXZpb3VzICE9PSB0aGlzLmlucHV0cykgcmV0dXJuO1xuICAgICAgICBpZiAoIXRoaXMuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IGF0dHJpYnV0ZSB3cml0ZXJzIGJlZm9yZSB0ZWFyZG93bi4gQSBzeW5jaHJvbm91cyBtb3ZlXG4gICAgICAgICAgLy8gZnJvbSBvbkRlc3Ryb3kgd2lsbCBiZSBoYW5kbGVkIGJ5IHRoZSBzYW1lIHJldHJ5IGJlbG93LlxuICAgICAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgaWYgKCFjbGVhcihhcHAudHJhbnNwaWxlciwgdGhpcykpIHJldHVybjtcbiAgICAgICAgICB9IGZpbmFsbHkgeyB0aGlzLmlucHV0cyA9IHVuZGVmaW5lZDsgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChyZXRyeSAmJiB0aGlzLmlzQ29ubmVjdGVkICYmIGFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSB7XG4gICAgICAgICAgdGhpcy5yZXRyeWluZyA9IHRydWU7XG4gICAgICAgICAgdHJ5IHsgdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpOyB9IGZpbmFsbHkgeyB0aGlzLnJldHJ5aW5nID0gZmFsc2U7IH1cbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbInRleHQiLCJTZXQiLCJUZW1wbGF0ZSIsIlN0cmluZyIsIk51bWJlciIsIlBpcGVsaW5lIiwiRGVidWciLCJOZXciLCJUeXBlb2YiLCJWb2lkIiwiVG9rZW5UeXBlLlR5cGVvZiIsIlRva2VuVHlwZS5NaW51cyIsIlRva2VuVHlwZS5CYW5nIiwiVG9rZW5UeXBlLlRpbGRlIiwiVG9rZW5UeXBlLkRvbGxhciIsIlRva2VuVHlwZS5QbHVzUGx1cyIsIlRva2VuVHlwZS5NaW51c01pbnVzIiwiVG9rZW5UeXBlLkVvZiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTiIsIlRva2VuVHlwZS5JZGVudGlmaWVyIiwiVG9rZW5UeXBlLldpdGgiLCJUb2tlblR5cGUuT2YiLCJFeHByLkVhY2giLCJUb2tlblR5cGUuU2VtaWNvbG9uIiwiVG9rZW5UeXBlLkVxdWFsIiwiRXhwci5CaW5hcnkiLCJFeHByLlZhcmlhYmxlIiwiRXhwci5Bc3NpZ24iLCJFeHByLkdldCIsIkV4cHIuU2V0IiwiS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSIsIlRva2VuVHlwZS5QaXBlbGluZSIsIkV4cHIuUGlwZWxpbmUiLCJUb2tlblR5cGUuUXVlc3Rpb24iLCJUb2tlblR5cGUuQ29sb24iLCJFeHByLlRlcm5hcnkiLCJUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbiIsIkV4cHIuTnVsbENvYWxlc2NpbmciLCJOb2RlIiwiVG9rZW5UeXBlLkFuZCIsIlRva2VuVHlwZS5PciIsIkV4cHIuTG9naWNhbCIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIlRva2VuVHlwZS5OZXciLCJUb2tlblR5cGUuUXVlc3Rpb25Eb3QiLCJUb2tlblR5cGUuTGVmdFBhcmVuIiwiVG9rZW5UeXBlLlJpZ2h0UGFyZW4iLCJFeHByLk5ldyIsIkV4cHIuQ2FsbCIsIlRva2VuVHlwZS5MZWZ0QnJhY2tldCIsIlRva2VuVHlwZS5SaWdodEJyYWNrZXQiLCJUb2tlblR5cGUuRG90IiwiRXhwci5LZXkiLCJUb2tlblR5cGUuQ29tbWEiLCJUb2tlblR5cGUuQXJyb3ciLCJUb2tlblR5cGUuRG90RG90RG90IiwiRXhwci5TcHJlYWQiLCJUb2tlblR5cGUuUmlnaHRCcmFjZSIsIlRva2VuVHlwZS5GYWxzZSIsIkV4cHIuTGl0ZXJhbCIsIlRva2VuVHlwZS5UcnVlIiwiVG9rZW5UeXBlLk51bGwiLCJUb2tlblR5cGUuVW5kZWZpbmVkIiwiVG9rZW5UeXBlLk51bWJlciIsIlRva2VuVHlwZS5TdHJpbmciLCJUb2tlblR5cGUuVGVtcGxhdGUiLCJFeHByLlRlbXBsYXRlIiwiRXhwci5BcnJvd0Z1bmN0aW9uIiwiRXhwci5Hcm91cGluZyIsIlRva2VuVHlwZS5MZWZ0QnJhY2UiLCJFeHByLkxpc3QiLCJUb2tlblR5cGUuVm9pZCIsIkV4cHIuVm9pZCIsIlRva2VuVHlwZS5EZWJ1ZyIsIkV4cHIuRGVidWciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04iLCJFeHByLkRpY3Rpb25hcnkiLCJLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVkiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsInNpZ25hbCIsImVycm9yIiwicGVuZGluZyIsImhpc3RvcnkiLCJmbHVzaCIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsImxvY2FscyIsInByZWZpeCIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJvYnNlcnZlIiwiRWxlbWVudCIsImF0dHJpYnV0ZXMiLCJjaGlsZHJlbiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiZmFpbHVyZXMiLCJkaXNwb3NlZCIsInJhd0VmZmVjdCIsInJhd0NvbXB1dGVkIiwiYmluZGluZ3MiLCJlZmZlY3RzIiwiZWxlbWVudCIsImNhdXNlIiwiS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SIiwiY2hlY2siLCJLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiIsImZhaWx1cmUiLCJyZW1vdmUiLCJjb250ZW50IiwiS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMiLCJwYXJlbnQiLCJtYXRjaCIsIktFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMIiwiS0Vycm9yQ29kZS5ST09UX0VMRU1FTlRfTk9UX0ZPVU5EIiwiS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EIl0sIm1hcHBpbmdzIjoiQUFDTyxNQUFNLHlCQUF5QjtBQUMvQixNQUFNLDRCQUE0QjtBQUNsQyxNQUFNLHVCQUF1QjtBQUM3QixNQUFNLHNCQUFzQjtBQUM1QixNQUFNLHVCQUF1QjtBQUM3QixNQUFNLGlCQUFpQjtBQUN2QixNQUFNLHlCQUF5QjtBQUMvQixNQUFNLG9CQUFvQjtBQUMxQixNQUFNLDJCQUEyQjtBQUNqQyxNQUFNLHVCQUF1QjtBQUM3QixNQUFNLHVCQUF1QjtBQUM3QixNQUFNLHdCQUF3QjtBQUU5QixNQUFNLGlDQUFpQztBQUN2QyxNQUFNLG1CQUFtQjtBQUN6QixNQUFNLGlCQUFpQjtBQUN2QixNQUFNLHNCQUFzQjtBQUM1QixNQUFNLHlCQUF5QjtBQUMvQixNQUFNLHlCQUF5QjtBQUMvQixNQUFNLDBCQUEwQjtBQUNoQyxNQUFNLHdCQUF3QjtBQUM5QixNQUFNLHlCQUF5QjtBQUMvQixNQUFNLGlCQUFpQjtBQUN2QixNQUFNLGNBQWM7QUFDcEIsTUFBTSxvQkFBb0I7QUFDMUIsTUFBTSxnQkFBZ0I7QUFDdEIsTUFBTSx3QkFBd0I7QUMxQjlCLE1BQU0sYUFBYTtBQUFBO0FBQUEsRUFFeEIsd0JBQXdCO0FBQUEsRUFDeEIsMkJBQTJCO0FBQUE7QUFBQSxFQUUzQixzQkFBc0I7QUFBQSxFQUN0QixxQkFBcUI7QUFBQSxFQUNyQixzQkFBc0I7QUFBQTtBQUFBLEVBRXRCLGdCQUFnQjtBQUFBLEVBQ2hCLHdCQUF3QjtBQUFBLEVBQ3hCLG1CQUFtQjtBQUFBLEVBQ25CLDBCQUEwQjtBQUFBLEVBQzFCLHNCQUFzQjtBQUFBLEVBQ3RCLHNCQUFzQjtBQUFBLEVBQ3RCLHVCQUF1QjtBQUFBLEVBQ3ZCLGNBQWM7QUFBQSxFQUNkLGdDQUFnQztBQUFBO0FBQUEsRUFFaEMsa0JBQWtCO0FBQUEsRUFDbEIsZ0JBQWdCO0FBQUEsRUFDaEIscUJBQXFCO0FBQUEsRUFDckIsd0JBQXdCO0FBQUE7QUFBQSxFQUV4Qix3QkFBd0I7QUFBQSxFQUN4Qix5QkFBeUI7QUFBQSxFQUN6Qix1QkFBdUI7QUFBQSxFQUN2Qix3QkFBd0I7QUFBQSxFQUN4QixnQkFBZ0I7QUFBQSxFQUNoQixhQUFhO0FBQUE7QUFBQSxFQUViLG1CQUFtQjtBQUFBO0FBQUEsRUFFbkIsZUFBZTtBQUFBLEVBQ2YsdUJBQXVCO0FBQ3pCO0FDL0JPLE1BQU0saUJBQWdFO0FBQUEsRUFDM0UsVUFBVSxDQUFDLE1BQU0sMkJBQTJCLEVBQUUsSUFBSTtBQUFBLEVBQ2xELFVBQVUsQ0FBQyxNQUFNLG9CQUFvQixFQUFFLEdBQUc7QUFBQSxFQUUxQyxVQUFVLE1BQU07QUFBQSxFQUNoQixVQUFVLENBQUMsTUFBTSxpQ0FBaUMsRUFBRSxLQUFLO0FBQUEsRUFDekQsVUFBVSxDQUFDLE1BQU0seUJBQXlCLEVBQUUsSUFBSTtBQUFBLEVBRWhELFVBQVUsQ0FBQyxNQUFNLDJCQUEyQixFQUFFLFFBQVE7QUFBQSxFQUN0RCxVQUFVLE1BQU07QUFBQSxFQUNoQixVQUFVLE1BQU07QUFBQSxFQUNoQixVQUFVLE1BQU07QUFBQSxFQUNoQixVQUFVLENBQUMsTUFBTSxjQUFjLEVBQUUsSUFBSTtBQUFBLEVBQ3JDLFVBQVUsTUFBTTtBQUFBLEVBQ2hCLFVBQVUsQ0FBQyxNQUFNLElBQUksRUFBRSxJQUFJO0FBQUEsRUFDM0IsVUFBVSxNQUFNO0FBQUEsRUFDaEIsVUFBVSxNQUFNO0FBQUEsRUFFaEIsVUFBVSxDQUFDLE1BQU0sR0FBRyxFQUFFLE9BQU8sdUJBQXVCLEVBQUUsS0FBSztBQUFBLEVBQzNELFVBQVUsTUFBTTtBQUFBLEVBQ2hCLFVBQVUsQ0FBQyxNQUFNLDBDQUEwQyxFQUFFLEtBQUs7QUFBQSxFQUNsRSxVQUFVLENBQUMsTUFBTSxvRUFBb0UsRUFBRSxLQUFLO0FBQUEsRUFFNUYsVUFBVSxDQUFDLE1BQU0sMkJBQTJCLEVBQUUsTUFBTTtBQUFBLEVBQ3BELFVBQVUsQ0FBQyxNQUFNLDJCQUEyQixFQUFFLFFBQVE7QUFBQSxFQUN0RCxVQUFVLENBQUMsTUFBTSwwQkFBMEIsRUFBRSxLQUFLO0FBQUEsRUFDbEQsVUFBVSxDQUFDLE1BQU0sMEJBQTBCLEVBQUUsUUFBUTtBQUFBLEVBQ3JELFVBQVUsQ0FBQyxNQUFNLEdBQUcsRUFBRSxNQUFNO0FBQUEsRUFDNUIsVUFBVSxDQUFDLE1BQU0sSUFBSSxFQUFFLEtBQUs7QUFBQSxFQUU1QixVQUFVLE1BQU07QUFBQSxFQUVoQixVQUFVLENBQUMsTUFBTSxFQUFFO0FBQUEsRUFDbkIsVUFBVSxDQUFDLE1BQU0sRUFBRTtBQUNyQjtBQUVBLFNBQVMsWUFBWSxRQUFnQixNQUFjLEtBQXNCO0FBQ3ZFLFFBQU0sUUFBUSxPQUFPLE1BQU0sTUFBTSxLQUFLLElBQUksR0FBRyxPQUFPLENBQUMsQ0FBQztBQUN0RCxRQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsT0FBTyxDQUFDO0FBRWxDLE1BQUksU0FBUztBQUNiLFdBQVMsSUFBSSxPQUFPLEtBQUssTUFBTSxRQUFRLEtBQUs7QUFDMUMsY0FBVTtBQUFBLElBQU8sTUFBTSxPQUFPLE1BQU0sR0FBRyxNQUFNLE1BQU0sSUFBSSxDQUFDLENBQUM7QUFDekQsUUFBSSxNQUFNLFFBQVEsTUFBTSxFQUFHLFdBQVUsT0FBTyxJQUFJLE9BQU8sSUFBSSxHQUFHLElBQUk7QUFBQSxFQUNwRTtBQUNBLFNBQU87QUFDVDtBQXFCTyxNQUFNLG9CQUFvQixNQUFNO0FBQUEsRUFVckMsWUFDUyxNQUNBLE9BQVksQ0FBQSxHQUNuQixVQUE4QixDQUFBLEdBQzlCO0FBQ0EsVUFBTSxFQUFFLE1BQU0sS0FBSyxLQUFLLFdBQVc7QUFFbkMsVUFBTSxRQUVILE9BQU8sWUFBWSxlQUFlLFFBQVEsS0FBSyxhQUFhO0FBRS9ELFVBQU0sV0FBVyxlQUFlLElBQUk7QUFDcEMsVUFBTSxVQUFVLFdBQ1osU0FBUyxJQUFJLElBQ1osT0FBTyxTQUFTLFdBQVcsT0FBTztBQUV2QyxRQUFJQSxRQUFPLElBQUksSUFBSSxLQUFLLE9BQU87QUFDL0IsUUFBSSxJQUFLLENBQUFBLFNBQVE7QUFBQSxRQUFXLEdBQUc7QUFDL0IsUUFBSSxTQUFTLFVBQWEsaUJBQWdCLFlBQVksUUFBUSxNQUFNLEdBQUc7QUFDdkUsUUFBSSxNQUFPLENBQUFBLFNBQVE7QUFBQTtBQUFBLDZDQUFrRCxLQUFLLFlBQUEsRUFBYyxRQUFRLEtBQUssRUFBRSxDQUFDO0FBQUE7QUFDeEcsVUFBTUEsS0FBSTtBQW5CSCxTQUFBLE9BQUE7QUFDQSxTQUFBLE9BQUE7QUFtQlAsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQ1osU0FBSyxNQUFNO0FBQ1gsU0FBSyxVQUFVO0FBQUEsRUFDakI7QUFBQSxFQUVPLFNBQTJCO0FBQ2hDLFVBQU0sRUFBRSxNQUFNLFNBQVMsTUFBTSxNQUFNLEtBQUssV0FBVyxTQUFTLFdBQVcsS0FBQSxJQUFTO0FBRWhGLFdBQU87QUFBQSxNQUFFO0FBQUEsTUFBWTtBQUFBLE1BQWtCO0FBQUEsTUFBWTtBQUFBLE1BQVksUUFBUTtBQUFBLE1BQ3JFO0FBQUEsTUFBc0IsS0FBSztBQUFBLE1BQVM7QUFBQSxNQUFzQjtBQUFBLElBQUE7QUFBQSxFQUM5RDtBQUFBLEVBRU8sUUFBUSxTQUF1QjtBQUNwQyxRQUFJLENBQUMsS0FBSyxTQUFTO0FBQ2pCLFdBQUssVUFBVTtBQUNmLFdBQUssV0FBVztBQUFBLFFBQVcsT0FBTztBQUFBLElBQ3BDO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFDRjtBQ3pITyxNQUFlLEtBQUs7QUFBQTtBQUFBLEVBSXpCLGNBQWM7QUFBQSxFQUFFO0FBRWxCO0FBK0JPLE1BQU0sc0JBQXNCLEtBQUs7QUFBQSxFQUlwQyxZQUFZLFFBQWlCLE1BQVksTUFBYztBQUNuRCxVQUFBO0FBQ0EsU0FBSyxTQUFTO0FBQ2QsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLHVCQUF1QixJQUFJO0FBQUEsRUFDOUM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGVBQWUsS0FBSztBQUFBLEVBSTdCLFlBQVksTUFBYSxPQUFhLE1BQWM7QUFDaEQsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxnQkFBZ0IsSUFBSTtBQUFBLEVBQ3ZDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxlQUFlLEtBQUs7QUFBQSxFQUs3QixZQUFZLE1BQVksVUFBaUIsT0FBYSxNQUFjO0FBQ2hFLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFdBQVc7QUFDaEIsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGdCQUFnQixJQUFJO0FBQUEsRUFDdkM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGFBQWEsS0FBSztBQUFBLEVBTTNCLFlBQVksUUFBYyxPQUFjLE1BQWMsTUFBYyxXQUFXLE9BQU87QUFDbEYsVUFBQTtBQUNBLFNBQUssU0FBUztBQUNkLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUNaLFNBQUssV0FBVztBQUFBLEVBQ3BCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxjQUFjLElBQUk7QUFBQSxFQUNyQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtjQUVPLE1BQU0sY0FBYyxLQUFLO0FBQUEsRUFHNUIsWUFBWSxPQUFhLE1BQWM7QUFDbkMsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxlQUFlLElBQUk7QUFBQSxFQUN0QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sbUJBQW1CLEtBQUs7QUFBQSxFQUdqQyxZQUFZLFlBQW9CLE1BQWM7QUFDMUMsVUFBQTtBQUNBLFNBQUssYUFBYTtBQUNsQixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsb0JBQW9CLElBQUk7QUFBQSxFQUMzQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sYUFBYSxLQUFLO0FBQUEsRUFLM0IsWUFBWSxNQUFhLEtBQVksVUFBZ0IsTUFBYztBQUMvRCxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxNQUFNO0FBQ1gsU0FBSyxXQUFXO0FBQ2hCLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxjQUFjLElBQUk7QUFBQSxFQUNyQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sWUFBWSxLQUFLO0FBQUEsRUFLMUIsWUFBWSxRQUFjLEtBQVcsTUFBaUIsTUFBYztBQUNoRSxVQUFBO0FBQ0EsU0FBSyxTQUFTO0FBQ2QsU0FBSyxNQUFNO0FBQ1gsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGFBQWEsSUFBSTtBQUFBLEVBQ3BDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxpQkFBaUIsS0FBSztBQUFBLEVBRy9CLFlBQVksWUFBa0IsTUFBYztBQUN4QyxVQUFBO0FBQ0EsU0FBSyxhQUFhO0FBQ2xCLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxrQkFBa0IsSUFBSTtBQUFBLEVBQ3pDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxZQUFZLEtBQUs7QUFBQSxFQUcxQixZQUFZLE1BQWEsTUFBYztBQUNuQyxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGFBQWEsSUFBSTtBQUFBLEVBQ3BDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxnQkFBZ0IsS0FBSztBQUFBLEVBSzlCLFlBQVksTUFBWSxVQUFpQixPQUFhLE1BQWM7QUFDaEUsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssV0FBVztBQUNoQixTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsaUJBQWlCLElBQUk7QUFBQSxFQUN4QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sYUFBYSxLQUFLO0FBQUEsRUFHM0IsWUFBWSxPQUFlLE1BQWM7QUFDckMsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxjQUFjLElBQUk7QUFBQSxFQUNyQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sZ0JBQWdCLEtBQUs7QUFBQSxFQUc5QixZQUFZLE9BQVksTUFBYztBQUNsQyxVQUFBO0FBQ0EsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGlCQUFpQixJQUFJO0FBQUEsRUFDeEM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7WUFFTyxNQUFNLFlBQVksS0FBSztBQUFBLEVBSTFCLFlBQVksT0FBYSxNQUFjLE1BQWM7QUFDakQsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxhQUFhLElBQUk7QUFBQSxFQUNwQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sdUJBQXVCLEtBQUs7QUFBQSxFQUlyQyxZQUFZLE1BQVksT0FBYSxNQUFjO0FBQy9DLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsd0JBQXdCLElBQUk7QUFBQSxFQUMvQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sZ0JBQWdCLEtBQUs7QUFBQSxFQUk5QixZQUFZLFFBQWMsV0FBbUIsTUFBYztBQUN2RCxVQUFBO0FBQ0EsU0FBSyxTQUFTO0FBQ2QsU0FBSyxZQUFZO0FBQ2pCLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxpQkFBaUIsSUFBSTtBQUFBLEVBQ3hDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO1lBRU8sTUFBTUMsYUFBWSxLQUFLO0FBQUEsRUFLMUIsWUFBWSxRQUFjLEtBQVcsT0FBYSxNQUFjO0FBQzVELFVBQUE7QUFDQSxTQUFLLFNBQVM7QUFDZCxTQUFLLE1BQU07QUFDWCxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsYUFBYSxJQUFJO0FBQUEsRUFDcEM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7aUJBRU8sTUFBTSxpQkFBaUIsS0FBSztBQUFBLEVBSS9CLFlBQVksTUFBWSxPQUFhLE1BQWM7QUFDL0MsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxrQkFBa0IsSUFBSTtBQUFBLEVBQ3pDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxlQUFlLEtBQUs7QUFBQSxFQUc3QixZQUFZLE9BQWEsTUFBYztBQUNuQyxVQUFBO0FBQ0EsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGdCQUFnQixJQUFJO0FBQUEsRUFDdkM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7aUJBRU8sTUFBTSxpQkFBaUIsS0FBSztBQUFBLEVBRy9CLFlBQVksT0FBZSxNQUFjO0FBQ3JDLFVBQUE7QUFDQSxTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsa0JBQWtCLElBQUk7QUFBQSxFQUN6QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQUVPLE1BQU0sZ0JBQWdCLEtBQUs7QUFBQSxFQUs5QixZQUFZLFdBQWlCLFVBQWdCLFVBQWdCLE1BQWM7QUFDdkUsVUFBQTtBQUNBLFNBQUssWUFBWTtBQUNqQixTQUFLLFdBQVc7QUFDaEIsU0FBSyxXQUFXO0FBQ2hCLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxpQkFBaUIsSUFBSTtBQUFBLEVBQ3hDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO2VBRU8sTUFBTSxlQUFlLEtBQUs7QUFBQSxFQUc3QixZQUFZLE9BQWEsTUFBYztBQUNuQyxVQUFBO0FBQ0EsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGdCQUFnQixJQUFJO0FBQUEsRUFDdkM7QUFBQSxFQUVPLFdBQW1CO0FBQ3RCLFdBQU87QUFBQSxFQUNYO0FBQ0Y7QUFFTyxNQUFNLGNBQWMsS0FBSztBQUFBLEVBSTVCLFlBQVksVUFBaUIsT0FBYSxNQUFjO0FBQ3BELFVBQUE7QUFDQSxTQUFLLFdBQVc7QUFDaEIsU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVLLE9BQVUsU0FBNEI7QUFDekMsV0FBTyxRQUFRLGVBQWUsSUFBSTtBQUFBLEVBQ3RDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNGO0FBRU8sTUFBTSxpQkFBaUIsS0FBSztBQUFBLEVBRy9CLFlBQVksTUFBYSxNQUFjO0FBQ25DLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRUssT0FBVSxTQUE0QjtBQUN6QyxXQUFPLFFBQVEsa0JBQWtCLElBQUk7QUFBQSxFQUN6QztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjthQUVPLE1BQU0sYUFBYSxLQUFLO0FBQUEsRUFHM0IsWUFBWSxPQUFhLE1BQWM7QUFDbkMsVUFBQTtBQUNBLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFSyxPQUFVLFNBQTRCO0FBQ3pDLFdBQU8sUUFBUSxjQUFjLElBQUk7QUFBQSxFQUNyQztBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDRjtBQ2poQk8sTUFBTSxhQUFhO0FBQzFCLE1BQU0sYUFBYTtBQUNuQixNQUFNLGNBQWM7QUFDcEIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sY0FBYztBQUNwQixNQUFNLFdBQVc7QUFDakIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sUUFBUTtBQUNkLE1BQU0sV0FBVztBQUNqQixNQUFNLGlCQUFpQjtBQUloQixNQUFNLGNBQWM7QUFBQTtBQUFBLEVBRXpCLENBQUMsS0FBSztBQUFBLEVBQ04sQ0FBQyxPQUFPO0FBQUE7QUFBQSxFQUdSLENBQUMsYUFBYSxHQUFHLEdBQUc7QUFBQSxFQUNwQixDQUFDLFFBQVE7QUFBQSxFQUNULENBQUMsU0FBUyxhQUFhLEdBQUc7QUFBQSxFQUMxQixDQUFDLFNBQVMsR0FBRyxHQUFHO0FBQUEsRUFDaEIsQ0FBQyxRQUFRO0FBQUEsRUFDVCxDQUFDLE9BQU8sR0FBRyxHQUFHO0FBQUEsRUFDZCxDQUFDLFFBQVEsR0FBRyxHQUFHO0FBQUEsRUFDZixDQUFDLGFBQWEsR0FBRyxHQUFHO0FBQUEsRUFDcEIsQ0FBQyxlQUFlLEdBQUcsR0FBRztBQUFBLEVBQ3RCLENBQUMsYUFBYSxHQUFHLEdBQUc7QUFBQSxFQUNwQixDQUFDLFdBQVcsZ0JBQWdCLEdBQUc7QUFBQSxFQUMvQixDQUFDLFFBQVEsWUFBWSxHQUFHO0FBQUEsRUFDeEIsQ0FBQyxjQUFjLEdBQUcsR0FBRztBQUFBLEVBQ3JCLENBQUMsZ0JBQWdCLEdBQUcsR0FBRztBQUFBLEVBQ3ZCLENBQUMsY0FBYyxHQUFHLEdBQUc7QUFBQSxFQUNyQixDQUFDLGFBQWEsR0FBRyxHQUFHO0FBQUEsRUFDcEIsQ0FBQyxTQUFTLGdCQUFnQixHQUFHO0FBQUEsRUFDN0IsQ0FBQyxRQUFRLGdCQUFnQixHQUFHO0FBQUE7QUFBQSxFQUc1QixDQUFDLFNBQVMsR0FBRyxNQUFNLElBQUk7QUFBQSxFQUN2QixDQUFDLFFBQVEsR0FBRyxHQUFHO0FBQUEsRUFDZixDQUFDLGFBQWEsVUFBVSxJQUFJO0FBQUEsRUFDNUIsQ0FBQyxrQkFBa0IsVUFBVSxLQUFLO0FBQUEsRUFDbEMsQ0FBQyxTQUFTLEdBQUcsR0FBRztBQUFBLEVBQ2hCLENBQUMsU0FBUyxZQUFZLEdBQUc7QUFBQSxFQUN6QixDQUFDLGNBQWMsVUFBVSxJQUFJO0FBQUEsRUFDN0IsQ0FBQyxtQkFBbUIsVUFBVSxLQUFLO0FBQUEsRUFDbkMsQ0FBQyxXQUFXLFlBQVksR0FBRztBQUFBLEVBQzNCLENBQUMsZ0JBQWdCLFlBQVksSUFBSTtBQUFBLEVBQ2pDLENBQUMsUUFBUSxZQUFZLEdBQUc7QUFBQSxFQUN4QixDQUFDLGFBQWEsWUFBWSxJQUFJO0FBQUEsRUFDOUIsQ0FBQyxTQUFTLFVBQVUsR0FBRztBQUFBLEVBQ3ZCLENBQUMsY0FBYyxZQUFZLElBQUk7QUFBQSxFQUMvQixDQUFDLGNBQWMsR0FBRyxJQUFJO0FBQUEsRUFDdEIsQ0FBQyxnQkFBZ0IsWUFBWSxJQUFJO0FBQUEsRUFDakMsQ0FBQyxRQUFRLFVBQVUsR0FBRztBQUFBLEVBQ3RCLENBQUMsYUFBYSxZQUFZLElBQUk7QUFBQSxFQUM5QixDQUFDLFlBQVksR0FBRyxJQUFJO0FBQUEsRUFDcEIsQ0FBQyxZQUFZLEdBQUcsR0FBRztBQUFBLEVBQ25CLENBQUMsZUFBZSxHQUFHLElBQUk7QUFBQSxFQUN2QixDQUFDLG9CQUFvQixHQUFHLElBQUk7QUFBQSxFQUM1QixDQUFDLGNBQWMsWUFBWSxJQUFJO0FBQUEsRUFDL0IsQ0FBQyxhQUFhLFlBQVksSUFBSTtBQUFBLEVBQzlCLENBQUMsVUFBVSxHQUFHLElBQUk7QUFBQSxFQUNsQixDQUFDLGFBQWEsR0FBRyxLQUFLO0FBQUEsRUFDdEIsQ0FBQyxvQkFBb0IsR0FBRyxLQUFLO0FBQUE7QUFBQSxFQUc3QixDQUFDLFlBQVk7QUFBQSxFQUNiLENBQUMsVUFBVTtBQUFBLEVBQ1gsQ0FBQyxRQUFRO0FBQUEsRUFDVCxDQUFDLFFBQVE7QUFBQTtBQUFBLEVBR1QsQ0FBQyxhQUFhLE9BQU8sSUFBSTtBQUFBLEVBQ3pCLENBQUMsY0FBYyxPQUFPLElBQUk7QUFBQSxFQUMxQixDQUFDLFlBQVksR0FBRyxJQUFJO0FBQUEsRUFDcEIsQ0FBQyxTQUFTLEdBQUcsR0FBRztBQUFBO0FBQUEsRUFHaEIsQ0FBQyxPQUFPLGFBQWEsSUFBSTtBQUFBLEVBQ3pCLENBQUMsT0FBTztBQUFBLEVBQ1IsQ0FBQyxPQUFPO0FBQUEsRUFDUixDQUFDLE9BQU87QUFBQSxFQUNSLENBQUMsTUFBTSxVQUFVO0FBQUEsRUFDakIsQ0FBQyxjQUFjLFVBQVU7QUFBQSxFQUN6QixDQUFDLEtBQUs7QUFBQSxFQUNOLENBQUMsTUFBTTtBQUFBLEVBQ1AsQ0FBQyxXQUFXO0FBQUEsRUFDWixDQUFDLElBQUk7QUFBQSxFQUNMLENBQUMsTUFBTSxZQUFZLElBQUk7QUFBQSxFQUN2QixDQUFDLE1BQU07QUFBQSxFQUNQLENBQUMsUUFBUTtBQUFBLEVBQ1QsQ0FBQyxNQUFNO0FBQUEsRUFDUCxDQUFDLE1BQU07QUFDVDtBQUVPLFNBQVMsV0FBVyxNQUFpQjtBQUMxQyxTQUFPLFlBQVksSUFBSSxJQUFJLENBQUMsS0FBSztBQUNuQztBQW9CTyxNQUFNLE1BQU07QUFBQSxFQVFqQixZQUNFLE1BQ0EsUUFDQSxTQUNBLE1BQ0EsS0FDQTtBQUNBLFNBQUssT0FBTyxZQUFZLElBQUksSUFBSSxDQUFDO0FBQ2pDLFNBQUssT0FBTztBQUNaLFNBQUssU0FBUztBQUNkLFNBQUssVUFBVTtBQUNmLFNBQUssT0FBTztBQUNaLFNBQUssTUFBTTtBQUFBLEVBQ2I7QUFBQSxFQUVPLFdBQVc7QUFDaEIsV0FBTyxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssTUFBTTtBQUFBLEVBQ3hDO0FBQ0Y7QUFFTyxNQUFNLGNBQWMsQ0FBQyxLQUFLLE1BQU0sS0FBTSxJQUFJO0FBRTFDLE1BQU0sa0JBQWtCO0FBQUEsRUFDN0I7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQUEsRUFDQTtBQUFBLEVBQ0E7QUFBQSxFQUNBO0FBQ0Y7QUNyS08sTUFBTSxNQUFNO0FBSVosTUFBTSxRQUFRO0FBQ2QsTUFBTSxRQUFRO0FBQ2QsTUFBTSxTQUFTO0FBQ2YsTUFBTSxNQUFNO0FBRVosTUFBTSxZQUFZO0FBQ2xCLE1BQU0sY0FBYztBQUNwQixNQUFNLFlBQVk7QUFDbEIsTUFBTSxVQUFVO0FBQ2hCLE1BQU0sT0FBTztBQUNiLE1BQU0sYUFBYTtBQUNuQixNQUFNLGVBQWU7QUFDckIsTUFBTSxhQUFhO0FBQ25CLE1BQU0sWUFBWTtBQUNsQixNQUFNLFFBQVE7QUFDZCxNQUFNLE9BQU87QUFDYixNQUFNLFFBQVE7QUFDZCxNQUFNLE9BQU87QUFDYixNQUFNLFlBQVk7QUFDbEIsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSxRQUFRO0FBQ2QsTUFBTSxRQUFRO0FBQ2QsTUFBTSxhQUFhO0FBQ25CLE1BQU0sa0JBQWtCO0FBQ3hCLE1BQU0sVUFBVTtBQUNoQixNQUFNLGVBQWU7QUFDckIsTUFBTSxPQUFPO0FBQ2IsTUFBTSxZQUFZO0FBQ2xCLE1BQU0sUUFBUTtBQUNkLE1BQU0sYUFBYTtBQUNuQixNQUFNLGFBQWE7QUFDbkIsTUFBTSxlQUFlO0FBQ3JCLE1BQU0sT0FBTztBQUNiLE1BQU0sWUFBWTtBQUNsQixNQUFNLFdBQVc7QUFDakIsTUFBTSxXQUFXO0FBQ2pCLE1BQU0sY0FBYztBQUNwQixNQUFNLG1CQUFtQjtBQUN6QixNQUFNLGFBQWE7QUFDbkIsTUFBTSxZQUFZO0FBRWxCLE1BQU0sWUFBWTtBQUVsQixNQUFNLGFBQWE7QUFDbkIsTUFBTUMsWUFBVztBQUNqQixNQUFNQyxXQUFTO0FBQ2YsTUFBTUMsV0FBUztBQUNmLE1BQU0sWUFBWTtBQUNsQixNQUFNLGFBQWE7QUFDbkIsTUFBTUMsWUFBVztBQUNqQixNQUFNLFFBQVE7QUFDZCxNQUFNLE1BQU07QUFFWixNQUFNQyxTQUFRO0FBQ2QsTUFBTSxRQUFRO0FBQ2QsTUFBTSxLQUFLO0FBQ1gsTUFBTSxhQUFhO0FBQ25CLE1BQU1DLE9BQU07QUFDWixNQUFNLE9BQU87QUFDYixNQUFNLFlBQVk7QUFDbEIsTUFBTSxLQUFLO0FBQ1gsTUFBTSxLQUFLO0FBQ1gsTUFBTSxPQUFPO0FBQ2IsTUFBTUMsVUFBUztBQUNmLE1BQU1DLFFBQU87QUFDYixNQUFNLE9BQU87QUNoRXBCLE1BQU0sNkJBQTZCLElBQWE7QUFBQSxFQUM5Q0M7QUFBQUEsRUFDQUM7QUFBQUEsRUFDQUM7QUFBQUEsRUFDQUM7QUFBQUEsRUFDQUM7QUFBQUEsRUFDQUM7QUFBQUEsRUFDQUM7QUFDRixDQUFDO0FBRU0sTUFBTSxpQkFBaUI7QUFBQSxFQUtyQixNQUFNLFFBQWlCLFNBQVMsSUFBaUI7QUFDdEQsU0FBSyxVQUFVO0FBQ2YsU0FBSyxTQUFTO0FBQ2QsU0FBSyxTQUFTO0FBQ2QsVUFBTSxjQUEyQixDQUFBO0FBQ2pDLFdBQU8sS0FBSyxPQUFPLFNBQVNDLEtBQWU7QUFDekMsa0JBQVksS0FBSyxLQUFLLFlBQVk7QUFBQSxJQUNwQztBQUNBLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxNQUFNLE1BQWtDO0FBQzlDLFFBQUksS0FBSyxPQUFPLFNBQVMsS0FBTSxRQUFPLEtBQUssUUFBQTtBQUFBLEVBQzdDO0FBQUEsRUFFUSxVQUFpQjtBQUN2QixVQUFNLFFBQVEsS0FBSyxLQUFBO0FBQ25CLFFBQUksTUFBTSxTQUFTQSxJQUFlLE1BQUs7QUFDdkMsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVRLE9BQWM7QUFDcEIsV0FBTyxLQUFLLE9BQU8sS0FBSyxPQUFPO0FBQUEsRUFDakM7QUFBQSxFQUVRLFdBQWtCO0FBQ3hCLFdBQU8sS0FBSyxPQUFPLEtBQUssVUFBVSxDQUFDO0FBQUEsRUFDckM7QUFBQSxFQUVRLFFBQVEsTUFBZSxTQUF3QjtBQUNyRCxVQUFNLFFBQVEsS0FBSyxLQUFBO0FBQ25CLFFBQUksTUFBTSxTQUFTLEtBQU0sUUFBTyxLQUFLLFFBQUE7QUFDckMsV0FBTyxLQUFLLE1BQU1DLGtCQUE2QixPQUFPLEVBQUUsU0FBa0IsT0FBTyxNQUFNLFFBQVE7QUFBQSxFQUNqRztBQUFBLEVBRVEsTUFBTSxNQUFzQixPQUFjLE9BQVksQ0FBQSxHQUFTO0FBQ3JFLFVBQU0sSUFBSSxZQUFZLE1BQU0sTUFBTSxFQUFFLE1BQU0sTUFBTSxNQUFNLEtBQUssTUFBTSxLQUFLLFFBQVEsS0FBSyxRQUFRO0FBQUEsRUFDN0Y7QUFBQSxFQUVPLFFBQVEsUUFBaUIsU0FBUyxJQUFlO0FBQ3RELFNBQUssU0FBUztBQUNkLFNBQUssVUFBVTtBQUNmLFNBQUssU0FBUztBQUVkLFVBQU0sT0FBTyxLQUFLLFFBQVFDLFlBQXNCLDRCQUE0QjtBQUM1RSxVQUFNLE1BQU0sS0FBSyxNQUFNQyxJQUFjLElBQ2pDLEtBQUssUUFBUUQsWUFBc0IsOEJBQThCLElBQUk7QUFDekUsU0FBSyxRQUFRRSxJQUFjLHdCQUF3QjtBQUNuRCxVQUFNLFdBQVcsS0FBSyxXQUFBO0FBQ3RCLFNBQUssUUFBUUosS0FBZSx1QkFBdUI7QUFFbkQsV0FBTyxJQUFJSyxLQUFVLE1BQU0sS0FBSyxVQUFVLEtBQUssSUFBSTtBQUFBLEVBQ3JEO0FBQUEsRUFFUSxhQUF3QjtBQUM5QixVQUFNLGFBQWEsS0FBSyxXQUFBO0FBQ3hCLFdBQU8sS0FBSyxNQUFNQyxTQUFtQixHQUFHO0FBQUEsSUFBd0I7QUFDaEUsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVRLGFBQXdCO0FBQzlCLFVBQU0sT0FBa0IsS0FBSyxTQUFBO0FBQzdCLFFBQUksV0FBVyxLQUFLLEtBQUEsRUFBTyxJQUFJLE1BQU0sWUFBWTtBQUMvQyxZQUFNLFdBQVcsS0FBSyxRQUFBO0FBQ3RCLFlBQU0sUUFBUSxLQUFLLFdBQUE7QUFHbkIsWUFBTSxRQUFRLFNBQVMsU0FBU0MsUUFDNUIsUUFBUSxJQUFJQyxPQUFZLE1BQU0sVUFBVSxPQUFPLFNBQVMsSUFBSTtBQUNoRSxVQUFJLGdCQUFnQkMsU0FBZSxRQUFPLElBQUlDLE9BQVksS0FBSyxNQUFNLE9BQU8sS0FBSyxJQUFJO0FBQ3JGLFVBQUksZ0JBQWdCQyxJQUFVLFFBQU8sSUFBSUMsTUFBUyxLQUFLLFFBQVEsS0FBSyxLQUFLLE9BQU8sS0FBSyxJQUFJO0FBQ3pGLFdBQUssTUFBTUMsZ0JBQTJCLFFBQVE7QUFBQSxJQUNoRDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxXQUFzQjtBQUM1QixRQUFJLE9BQU8sS0FBSyxRQUFBO0FBQ2hCLFdBQU8sS0FBSyxNQUFNQyxTQUFrQixHQUFHO0FBQ3JDLFlBQU0sUUFBUSxLQUFLLFFBQUE7QUFDbkIsYUFBTyxJQUFJQyxXQUFjLE1BQU0sT0FBTyxLQUFLLElBQUk7QUFBQSxJQUNqRDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxVQUFxQjtBQUMzQixVQUFNLE9BQU8sS0FBSyxlQUFBO0FBQ2xCLFFBQUksS0FBSyxNQUFNQyxRQUFrQixHQUFHO0FBQ2xDLFlBQU0sV0FBc0IsS0FBSyxRQUFBO0FBQ2pDLFdBQUssUUFBUUMsT0FBaUIseUNBQXlDO0FBQ3ZFLFlBQU0sV0FBc0IsS0FBSyxRQUFBO0FBQ2pDLGFBQU8sSUFBSUMsUUFBYSxNQUFNLFVBQVUsVUFBVSxLQUFLLElBQUk7QUFBQSxJQUM3RDtBQUNBLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFUSxpQkFBNEI7QUFDbEMsVUFBTSxPQUFPLEtBQUssT0FBQTtBQUNsQixRQUFJLEtBQUssTUFBTUMsZ0JBQTBCLEdBQUc7QUFDMUMsWUFBTSxZQUF1QixLQUFLLGVBQUE7QUFDbEMsYUFBTyxJQUFJQyxlQUFvQixNQUFNLFdBQVcsS0FBSyxJQUFJO0FBQUEsSUFDM0Q7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBO0FBQUEsRUFHUSxPQUFPLE1BQU0sYUFBYSxHQUFjO0FBQzlDLFFBQUksT0FBTyxLQUFLLE1BQUE7QUFDaEIsV0FBTyxNQUFNO0FBQ1gsWUFBTSxPQUFPLFdBQVcsS0FBSyxLQUFBLEVBQU8sSUFBSTtBQUN4QyxVQUFJLE9BQU8sSUFBSyxRQUFPO0FBQ3ZCLFlBQU0sV0FBVyxLQUFLLFFBQUE7QUFDdEIsWUFBTSxRQUFRLEtBQUssT0FBTyxPQUFPLENBQUM7QUFDbEMsWUFBTUMsUUFBTyxTQUFTLFNBQVNDLE9BQWlCLFNBQVMsU0FBU0MsS0FDOURDLFVBQWVoQjtBQUNuQixhQUFPLElBQUlhLE1BQUssTUFBTSxVQUFVLE9BQU8sU0FBUyxJQUFJO0FBQUEsSUFDdEQ7QUFBQSxFQUNGO0FBQUEsRUFFUSxRQUFtQjtBQUN6QixRQUFJLE9BQU8sSUFBSSxLQUFLLEtBQUEsRUFBTyxJQUFJLEdBQUc7QUFDaEMsWUFBTSxXQUFXLEtBQUssUUFBQTtBQUN0QixZQUFNLFFBQW1CLEtBQUssTUFBQTtBQUM5QixhQUFPLFNBQVMsU0FBUzVCLFVBQ3JCLElBQUlnQyxTQUFZLE9BQU8sU0FBUyxJQUFJLElBQUksSUFBSUMsTUFBVyxVQUFVLE9BQU8sU0FBUyxJQUFJO0FBQUEsSUFDM0Y7QUFDQSxVQUFNLE9BQU8sS0FBSyxLQUFBO0FBQ2xCLFVBQU0sVUFBVSxLQUFLLE1BQU01QixRQUFrQixLQUFLLEtBQUssTUFBTUMsVUFBb0I7QUFDakYsV0FBTyxVQUNILElBQUk0QixRQUFhLE1BQU0sUUFBUSxTQUFTN0IsV0FBcUIsSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsRUFDeEY7QUFBQSxFQUVRLE9BQWtCO0FBQ3hCLFFBQUksWUFBWSxLQUFLLE1BQU04QixJQUFhO0FBQ3hDLFFBQUksT0FBTyxLQUFLLFFBQUE7QUFDaEIsV0FBTyxNQUFNO0FBQ1gsWUFBTSxXQUFXLEtBQUssTUFBTUMsV0FBcUI7QUFDakQsVUFBSSxLQUFLLE1BQU1DLFNBQW1CLEdBQUc7QUFFbkMsY0FBTSxPQUFPLEtBQUssUUFBUUMsWUFBc0IsOEJBQThCO0FBQzlFLGNBQU0sUUFBUSxLQUFLLFNBQUE7QUFDbkIsZUFBTyxZQUFZLElBQUlDLE1BQVMsTUFBTSxNQUFNLFVBQVUsSUFBSSxJQUN0RCxJQUFJQyxLQUFVLE1BQU0sT0FBTyxNQUFNLE1BQU0sTUFBTSxDQUFDLENBQUMsUUFBUTtBQUMzRCxvQkFBWTtBQUFBLE1BQ2QsV0FBVyxLQUFLLE1BQU1DLFdBQXFCLEdBQUc7QUFDNUMsY0FBTSxXQUFXLFlBQVksS0FBSyxTQUFBO0FBQ2xDLGNBQU0sTUFBTSxLQUFLLFdBQUE7QUFDakIsYUFBSyxRQUFRQyxjQUF3Qiw2QkFBNkI7QUFDbEUsZUFBTyxJQUFJeEIsSUFBUyxNQUFNLEtBQUssU0FBUyxNQUFNLFNBQVMsSUFBSTtBQUFBLE1BQzdELFdBQVcsWUFBWSxLQUFLLE1BQU15QixHQUFhLEdBQUc7QUFDaEQsY0FBTSxXQUFXLEtBQUssU0FBQTtBQUN0QixjQUFNLE9BQU8sS0FBSyxhQUFBLElBQWlCLEtBQUssUUFBQSxJQUNwQyxLQUFLLFFBQVFsQyxZQUFzQixnQ0FBZ0M7QUFDdkUsZUFBTyxJQUFJUyxJQUFTLE1BQU0sSUFBSTBCLElBQVMsTUFBTSxLQUFLLElBQUksR0FBRyxTQUFTLE1BQU0sS0FBSyxJQUFJO0FBQUEsTUFDbkYsT0FBTztBQUNMLGVBQU8sWUFBWSxJQUFJTCxNQUFTLE1BQU0sQ0FBQSxHQUFJLFVBQVUsSUFBSSxJQUFJO0FBQUEsTUFDOUQ7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBO0FBQUEsRUFHUSxjQUFtQztBQUN6QyxVQUFNLFFBQVEsS0FBSztBQUNuQixVQUFNLFNBQWtCLENBQUE7QUFDeEIsUUFBSSxLQUFLLE9BQU8sU0FBU0QsWUFBc0I7QUFDN0MsU0FBRztBQUNELGNBQU0sUUFBUSxLQUFLLE1BQU03QixVQUFvQjtBQUM3QyxZQUFJLENBQUMsT0FBTztBQUNWLGVBQUssVUFBVTtBQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sS0FBSyxLQUFLO0FBQUEsTUFDbkIsU0FBUyxLQUFLLE1BQU1vQyxLQUFlO0FBQUEsSUFDckM7QUFDQSxRQUFJLEtBQUssTUFBTVAsVUFBb0IsS0FBSyxLQUFLLE1BQU1RLEtBQWUsRUFBRyxRQUFPO0FBQzVFLFNBQUssVUFBVTtBQUFBLEVBQ2pCO0FBQUE7QUFBQSxFQUdRLFFBQVEsT0FBZ0IsU0FBOEI7QUFDNUQsVUFBTSxTQUFzQixDQUFBO0FBQzVCLFFBQUksS0FBSyxPQUFPLFNBQVMsT0FBTztBQUM5QixTQUFHO0FBQ0QsWUFBSSxLQUFLLE1BQU1DLFNBQW1CLEdBQUc7QUFDbkMsaUJBQU8sS0FBSyxJQUFJQyxPQUFZLEtBQUssV0FBQSxHQUFjLEtBQUssV0FBVyxJQUFJLENBQUM7QUFBQSxRQUN0RSxXQUFXLFVBQVVDLFlBQXNCO0FBQ3pDLGdCQUFNLE1BQU0sS0FBSyxZQUFBO0FBQ2pCLGdCQUFNLFFBQVEsS0FBSyxNQUFNekIsS0FBZSxJQUFJLEtBQUssV0FBQSxJQUFlLElBQUlSLFNBQWMsS0FBSyxJQUFJLElBQUk7QUFDL0YsaUJBQU8sS0FBSyxJQUFJRyxNQUFTLE1BQU0sSUFBSXlCLElBQVMsS0FBSyxJQUFJLElBQUksR0FBRyxPQUFPLElBQUksSUFBSSxDQUFDO0FBQUEsUUFDOUUsTUFBTyxRQUFPLEtBQUssS0FBSyxZQUFZO0FBQUEsTUFDdEMsU0FBUyxLQUFLLE1BQU1DLEtBQWU7QUFBQSxJQUNyQztBQUNBLFNBQUssUUFBUSxPQUFPLE9BQU87QUFDM0IsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVRLGVBQWU7QUFDckIsVUFBTSxRQUFRLEtBQUssS0FBQTtBQUVuQixXQUFPLE1BQU0sU0FBU3BDLGNBQXlCLE1BQU0sUUFBUW9CLE9BQWlCLE1BQU0sV0FBVztBQUFBLEVBQ2pHO0FBQUEsRUFFUSxVQUFxQjtBQUMzQixVQUFNLFFBQVEsS0FBSyxRQUFBO0FBQ25CLFVBQU0sT0FBTyxNQUFNO0FBQ25CLFlBQVEsTUFBTSxNQUFBO0FBQUEsTUFDWixLQUFLcUI7QUFBaUIsZUFBTyxJQUFJQyxRQUFhLE9BQU8sSUFBSTtBQUFBLE1BQ3pELEtBQUtDO0FBQWdCLGVBQU8sSUFBSUQsUUFBYSxNQUFNLElBQUk7QUFBQSxNQUN2RCxLQUFLRTtBQUFnQixlQUFPLElBQUlGLFFBQWEsTUFBTSxJQUFJO0FBQUEsTUFDdkQsS0FBS0c7QUFBcUIsZUFBTyxJQUFJSCxRQUFhLFFBQVcsSUFBSTtBQUFBLE1BQ2pFLEtBQUtJO0FBQUFBLE1BQ0wsS0FBS0M7QUFBa0IsZUFBTyxJQUFJTCxRQUFhLE1BQU0sU0FBUyxJQUFJO0FBQUEsTUFDbEUsS0FBS007QUFBb0IsZUFBTyxJQUFJQyxXQUFjLE1BQU0sU0FBUyxJQUFJO0FBQUEsTUFDckUsS0FBS2pEO0FBQ0gsWUFBSSxLQUFLLE1BQU1xQyxLQUFlLEVBQUcsUUFBTyxJQUFJYSxjQUFtQixDQUFDLEtBQUssR0FBRyxLQUFLLFdBQUEsR0FBYyxJQUFJO0FBQy9GLGVBQU8sSUFBSTNDLFNBQWMsT0FBTyxJQUFJO0FBQUEsTUFDdEMsS0FBS3FCLFdBQXFCO0FBQ3hCLGNBQU0sU0FBUyxLQUFLLFlBQUE7QUFDcEIsWUFBSSxPQUFRLFFBQU8sSUFBSXNCLGNBQW1CLFFBQVEsS0FBSyxXQUFBLEdBQWMsS0FBSyxTQUFBLEVBQVcsSUFBSTtBQUN6RixjQUFNLE9BQU8sS0FBSyxXQUFBO0FBQ2xCLGFBQUssUUFBUXJCLFlBQXNCLCtCQUErQjtBQUNsRSxlQUFPLElBQUlzQixTQUFjLE1BQU0sS0FBSyxJQUFJO0FBQUEsTUFDMUM7QUFBQSxNQUNBLEtBQUtDO0FBQXFCLGVBQU8sS0FBSyxXQUFBO0FBQUEsTUFDdEMsS0FBS3BCLGFBQXVCO0FBQzFCLGNBQU0sU0FBUyxLQUFLLFFBQVFDLGNBQXdCLDBCQUEwQjtBQUM5RSxlQUFPLElBQUlvQixLQUFVLFFBQVEsT0FBTyxTQUFTLE9BQU8sS0FBSyxTQUFBLEVBQVcsSUFBSTtBQUFBLE1BQzFFO0FBQUEsTUFDQSxLQUFLQztBQUFnQixlQUFPLElBQUlDLE9BQVUsS0FBSyxjQUFjLEtBQUssU0FBQSxFQUFXLElBQUk7QUFBQSxNQUNqRixLQUFLQztBQUFpQixlQUFPLElBQUlDLFFBQVcsS0FBSyxjQUFjLEtBQUssU0FBQSxFQUFXLElBQUk7QUFBQSxNQUNuRjtBQUFTLGVBQU8sS0FBSyxNQUFNQyxxQkFBZ0MsT0FBTyxFQUFFLE9BQU8sTUFBTSxRQUFRO0FBQUEsSUFBQTtBQUFBLEVBRTdGO0FBQUEsRUFFTyxhQUF3QjtBQUM3QixVQUFNLE9BQU8sS0FBSyxTQUFBLEVBQVc7QUFDN0IsVUFBTSxhQUFhLEtBQUssUUFBUWxCLFlBQXNCLDJCQUEyQjtBQUNqRixXQUFPLElBQUltQixXQUFnQixZQUFZLFdBQVcsU0FBUyxPQUFPLEtBQUssU0FBQSxFQUFXLElBQUk7QUFBQSxFQUN4RjtBQUFBLEVBRVEsY0FBcUI7QUFDM0IsVUFBTSxNQUFNLEtBQUssS0FBQTtBQUNqQixVQUFNLFFBQVEsS0FBSyxhQUFBLEtBQWtCLEtBQUssT0FBTyxLQUFLLFVBQVUsQ0FBQyxFQUFFLFNBQVM1QztBQUM1RSxRQUFJLENBQUMsU0FBUyxJQUFJLFNBQVNmLGNBQXdCLElBQUksU0FBUytDLFlBQW9CLElBQUksU0FBU0QsVUFBa0I7QUFDakgsV0FBSyxNQUFNYyx3QkFBbUMsS0FBSyxFQUFFLE9BQU8sSUFBSSxRQUFRO0FBQUEsSUFDMUU7QUFDQSxXQUFPLEtBQUssUUFBQTtBQUFBLEVBQ2Q7QUFDRjtBQ3hRTyxTQUFTLFdBQVcvRSxPQUFjLE9BQWU7QUFDdEQsUUFBTSxPQUFPQSxNQUFLLFFBQVEsQ0FBQztBQUMzQixNQUFJLFNBQVMsT0FBTyxTQUFTLElBQUssUUFBTztBQUN6QyxRQUFNLE9BQU8sU0FBUztBQUN0QixRQUFNLE1BQU1BLE1BQUssUUFBUSxPQUFPLE9BQU8sTUFBTSxRQUFRLENBQUM7QUFDdEQsU0FBTyxNQUFNLElBQUssT0FBT0EsTUFBSyxTQUFTLEtBQU0sT0FBTyxPQUFPLElBQUk7QUFDakU7QUFJTyxTQUFTLGlCQUFpQkEsT0FBYyxPQUFlLEtBQTBCO0FBQ3RGLE1BQUksUUFBUSxHQUFHLFFBQVE7QUFDdkIsV0FBUyxJQUFJLE9BQU8sSUFBSUEsTUFBSyxRQUFRLEtBQUs7QUFDeEMsUUFBSSxJQUFJQSxNQUFLLENBQUM7QUFDZCxRQUFJLE9BQU8sTUFBTSxLQUFLO0FBQ3BCLFVBQUlBLE1BQUssV0FBVyxVQUFVLENBQUMsRUFBRyxLQUFJO0FBQ3RDLFVBQUlBLE1BQUssV0FBVyxVQUFVLENBQUMsRUFBRyxLQUFJO0FBQUEsSUFDeEM7QUFDQSxRQUFJLE9BQU87QUFDVCxVQUFJLE1BQU0sTUFBTyxTQUFRO0FBQUEsSUFDM0IsV0FBVyxNQUFNLE9BQU8sTUFBTSxPQUFPLE1BQU0sSUFBSyxTQUFRO0FBQUEsYUFDL0MsTUFBTSxJQUFLO0FBQUEsYUFDWCxNQUFNLEtBQUs7QUFDbEIsVUFBSSxNQUFPO0FBQUEsZUFDRkEsTUFBSyxRQUFRLENBQUMsTUFBTSxPQUFPQSxNQUFLLElBQUksQ0FBQyxNQUFNLElBQUssUUFBTztBQUFBLElBQ2xFLFdBQVcsTUFBTSxLQUFLO0FBQ3BCLFlBQU0sTUFBTSxXQUFXQSxPQUFNLENBQUM7QUFDOUIsVUFBSSxNQUFNLEVBQUcsT0FBTSxJQUFJLFlBQVksc0JBQXNCLENBQUEsR0FBSSxHQUFHO0FBQ2hFLFVBQUksU0FBUyxNQUFNO0FBQUEsSUFDckI7QUFBQSxFQUNGO0FBQ0EsTUFBSSxhQUFhLElBQUksWUFBWSxxQkFBcUIsRUFBRSxNQUFBLEdBQWdCLEdBQUc7QUFDM0UsUUFBTSxJQUFJLFlBQVksZ0JBQWdCLEVBQUUsVUFBVSx5QkFBQSxHQUE0QixHQUFHO0FBQ25GO0FDdENPLE1BQU0sYUFBYSxPQUFPO0FBRTFCLFNBQVMsUUFBUSxNQUF1QjtBQUM3QyxTQUFPLFFBQVEsTUFBTSxRQUFRO0FBQy9CO0FBR08sU0FBUyxRQUFRLE1BQXVCO0FBQzdDLFNBQVEsUUFBUSxNQUFNLFFBQVEsT0FBUyxRQUFRLE1BQU0sUUFBUSxNQUFPLFNBQVMsTUFBTSxTQUFTO0FBQzlGO0FBRU8sU0FBUyxlQUFlLE1BQXVCO0FBQ3BELFNBQU8sUUFBUSxJQUFJLEtBQUssUUFBUSxJQUFJO0FBQ3RDO0FDRUEsU0FBUyxlQUFlO0FBQ3RCLFFBQU0sUUFBaUMsdUJBQU8sT0FBTyxJQUFJO0FBQ3pELFFBQU0sT0FBaUIsQ0FBQTtBQUN2QixjQUFZLFFBQVEsQ0FBQyxDQUFDLFFBQVcsVUFBTyxHQUFHLFVBQVU7QVRqQmhEO0FTa0JILFVBQU0sT0FBTztBQUNiLFFBQUksUUFBUXVDLFdBQXFCLEtBQUssWUFBQSxDQUFhLElBQUk7QUFDdkQsZUFBVyxVQUFVLFNBQVM7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsaUJBQVcsUUFBUSxRQUFRO0FBQ3pCLGVBQU8sVUFBSyxLQUFLLFdBQVcsQ0FBQyxPQUF0QixXQUE2QixDQUFBO0FBQUEsTUFDdEM7QUFDQSxXQUFLLE9BQU87QUFBQSxJQUNkO0FBQUEsRUFDRixDQUFDO0FBQ0QsU0FBTyxFQUFFLE9BQWMsV0FBVyxLQUFBO0FBQ3BDO0FBQ0EsTUFBTSxTQUF5Qiw2QkFBQTtBQUkvQixNQUFNLFNBQVM7QUFFUixNQUFNLFFBQVE7QUFBQSxFQU1aLEtBQUssUUFBeUI7QUFDbkMsU0FBSyxTQUFTO0FBQ2QsVUFBTSxTQUFrQixDQUFBO0FBQ3hCLFNBQUssU0FBUztBQUVkLFFBQUksVUFBVSxHQUFHLE9BQU8sR0FBRyxZQUFZO0FBRXZDLFdBQU8sVUFBVSxPQUFPLFFBQVE7QUFDOUIsWUFBTSxRQUFRO0FBQ2QsWUFBTSxPQUFPLE9BQU8sU0FBUztBQUM3QixVQUFJLFNBQVMsTUFBTTtBQUNqQjtBQUNBLG9CQUFZO0FBQ1o7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLE9BQU8sU0FBUyxPQUFRLFNBQVMsS0FBTTtBQUVwRCxZQUFNLE9BQU8sT0FBTyxXQUFXLEtBQUs7QUFDcEMsWUFBTSxVQUFVLFNBQVMsT0FBTyxXQUFXLFFBQVEsS0FBSztBQUN4RCxVQUFJLE1BQWV2QyxPQUFjLFVBQWtDO0FBQ25FLFVBQUksV0FBVyxTQUFTLE9BQU8sU0FBUyxPQUFPLFNBQVMsS0FBSztBQUczRCxjQUFNLE1BQU0sV0FBVyxPQUFPLFFBQVEsTUFBTSxPQUFPO0FBQ25ELGVBQU8sV0FBVyxNQUFNLElBQUksT0FBTyxTQUFTLE1BQU07QUFDaEQsY0FBSSxPQUFPLFNBQVMsTUFBTSxNQUFNO0FBQzlCO0FBQ0Esd0JBQVk7QUFBQSxVQUNkO0FBQUEsUUFDRjtBQUNBLFlBQUksTUFBTSxHQUFHO0FBQ1gsZ0JBQU0sV0FBVyxFQUFFLFFBQWdCLE1BQVksS0FBSyxVQUFVLFlBQVksRUFBQTtBQUMxRSxjQUFJLGVBQWUsSUFBSSxZQUFZZ0Ysc0JBQWlDLENBQUEsR0FBSSxRQUFRO0FBQ2hGLGdCQUFNLElBQUksWUFBWUMscUJBQWdDLEVBQUUsT0FBTyxLQUFBLEdBQVEsUUFBUTtBQUFBLFFBQ2pGO0FBQ0EsWUFBSSxRQUFTO0FBQ2IsZUFBTyxTQUFTLE1BQU1kLFlBQXFCRDtBQUMzQztBQUNBLFFBQUFsRSxRQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFDbEMsa0JBQVVBLE1BQUssTUFBTSxHQUFHLEVBQUU7QUFBQSxNQUM1QixXQUFXLFFBQVEsSUFBSSxHQUFHO0FBQ3hCLGVBQU8sZUFBZSxPQUFPLFdBQVcsT0FBTyxDQUFDLEVBQUc7QUFDbkQsUUFBQUEsUUFBTyxPQUFPLE1BQU0sT0FBTyxPQUFPO0FBQ2xDLGVBQU8sT0FBTyxNQUFNQSxNQUFLLFlBQUEsQ0FBYSxLQUFLbUI7QUFDM0Msa0JBQVVuQjtBQUFBLE1BQ1osV0FBVyxRQUFRLElBQUksR0FBRztBQUN4QixlQUFPLFlBQVk7QUFDbkIsZUFBTyxLQUFLLE1BQU07QUFDbEIsa0JBQVUsT0FBTztBQUNqQixRQUFBQSxRQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFDbEMsZUFBT2lFO0FBQ1Asa0JBQVUsT0FBT2pFLEtBQUk7QUFBQSxNQUN2QixPQUFPO0FBQ0wsWUFBSSxLQUFLLE9BQU8sVUFBVSxJQUFJO0FBQzlCLFlBQUksQ0FBQyxJQUFJO0FBQ1AsZ0JBQU0sSUFBSTtBQUFBLFlBQVlrRjtBQUFBQSxZQUFpQyxFQUFFLEtBQUE7QUFBQSxZQUN2RCxFQUFFLFFBQWdCLE1BQVksS0FBSyxVQUFVLFlBQVksRUFBQTtBQUFBLFVBQUU7QUFBQSxRQUMvRDtBQUNBLGVBQU8sR0FBRyxRQUFRO0FBQ2hCLGdCQUFNLFNBQVMsR0FBRyxPQUFPLFdBQVcsT0FBTyxDQUFDO0FBQzVDLGNBQUksQ0FBQyxPQUFRO0FBQ2I7QUFDQSxlQUFLO0FBQUEsUUFDUDtBQUNBLGVBQU8sR0FBRztBQUNWLFFBQUFsRixRQUFPLE9BQU8sTUFBTSxPQUFPLE9BQU87QUFBQSxNQUNwQztBQUNBLGFBQU8sS0FBSyxJQUFJLE1BQU0sTUFBTUEsT0FBTSxTQUFTLE1BQU0sVUFBVSxZQUFZLENBQUMsQ0FBQztBQUFBLElBQzNFO0FBQ0EsV0FBTyxLQUFLLElBQUksTUFBTWlCLEtBQWUsSUFBSSxNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3ZELFdBQU87QUFBQSxFQUNUO0FBQ0Y7QUNqSE8sU0FBUyxXQUFXLE9BQXlCO0FBQ2xELE1BQUksQ0FBQyxNQUFPO0FBQ1osUUFBTSxTQUFTLElBQUksYUFBYSxxQkFBcUIsWUFBWTtBQUNqRSxNQUFJO0FBQUUsU0FBSyxPQUFPO0FBQUEsRUFBTyxRQUFRO0FBQUEsRUFBK0I7QUFDaEUsUUFBTSxNQUFNLE1BQU07QUFDcEI7QUFFTyxTQUFTLFFBQVFrRSxTQUFpQyxNQUFrQjtBQUN6RSxNQUFJQSxTQUFRLFFBQVMsTUFBQTtBQUFBLGdCQUNSLGlCQUFpQixTQUFTLE1BQU0sRUFBRSxNQUFNLE1BQU07QUFDN0Q7QUNEQSxJQUFJLGdCQUF1QztBQU8zQyxTQUFTLFVBQVVDLFFBQWdCO0FBQ2pDLE1BQUk7QUFBRSxXQUFPQSxrQkFBaUIsUUFBUUEsU0FBUSxJQUFJLE1BQU0sT0FBT0EsTUFBSyxDQUFDO0FBQUEsRUFBRyxRQUNsRTtBQUFFLFdBQU8sSUFBSSxNQUFNLGVBQWU7QUFBQSxFQUFHO0FBQzdDO0FBS0EsTUFBTSwrQkFBK0IsUUFBQTtBQUU5QixTQUFTLEtBQXVCLE9BQWdDO0FBQ3JFLFNBQU8sT0FBTyxZQUFZLGVBQWUsSUFBSSxRQUFRLEtBQUs7QUFDNUQ7QUFJQSxTQUFTLE9BQU8sS0FBd0JBLFFBQWdCO0FBQ3RELFFBQU0sUUFBUSxJQUFJLE1BQUE7QUFDbEIsTUFBSSxnQkFBZ0IsSUFBSSxLQUFLLEdBQUcsSUFBSSxHQUFHLElBQUlBLE1BQUs7QUFDbEQ7QUFJQSxlQUFlLE9BQU8sUUFBaUIsUUFBZ0I7QUFDckQsTUFBSTtBQUFFLFVBQU07QUFBQSxFQUFRLFNBQVNBLFFBQU87QUFBRSxXQUFPQSxNQUFLO0FBQUEsRUFBRztBQUN2RDtBQUVBLFNBQVMsY0FBYyxPQUEyQkEsUUFBZ0I7QUFDaEUsY0FBWUEsUUFBTyxVQUFVLEtBQUs7QUFDcEM7QUFFTyxTQUFTLGNBQWMsUUFBaUIsT0FBZ0IsUUFBaUI7QUFDOUUsTUFBSSxDQUFDLFVBQVcsT0FBTyxXQUFXLFlBQVksT0FBTyxXQUFXLFdBQWE7QUFHN0UsTUFBSTtBQUNGLFFBQUksRUFBRSxrQkFBa0IsVUFBVTtBQUNoQyxZQUFNLE9BQVEsT0FBZ0M7QUFDOUMsVUFBSSxPQUFPLFNBQVMsV0FBWTtBQUNoQyxlQUFTLFFBQVEsUUFBUSxFQUFFLE1BQU0sU0FBUyxVQUFVLEtBQUssS0FBSyxNQUFNLE1BQU0sRUFBQSxDQUFHO0FBQUEsSUFDL0U7QUFBQSxFQUNGLFNBQVNBLFFBQU87QUFDZCxhQUFTLFFBQVEsT0FBT0EsTUFBSztBQUFBLEVBQy9CO0FBQ0Esc0JBQVcsY0FBYyxLQUFLLE1BQU0sS0FBSztBQUN6QyxRQUFNLE1BQU0sU0FBUyxLQUFLLEtBQUs7QUFDL0IsTUFBSSxLQUFLO0FBQ1AsUUFBSUMsV0FBVSxTQUFTLElBQUksS0FBSztBQUNoQyxRQUFJLENBQUNBLFNBQVMsVUFBUyxJQUFJLE9BQU9BLFdBQVUsb0JBQUksU0FBUztBQUN6RCxJQUFBQSxTQUFRLElBQUksS0FBSyxNQUFNO0FBRXZCLGFBQVMsT0FBTyxLQUFLLE1BQU0sR0FBRztBQUFBLEVBQ2hDO0FBQ0EsT0FBSyxPQUFPLFFBQVEsTUFBTTtBQUM1QjtBQUVPLFNBQVMsUUFBUSxVQUFpQyxNQUE2RDtBQUNwSCxNQUFJO0FBQ0Ysa0JBQWMsT0FBTyxTQUFTLGFBQWEsS0FBQSxJQUFTLFNBQVMsSUFBSSxJQUFBLEdBQU8sUUFBUTtBQUFBLEVBQ2xGLFNBQVNELFFBQU87QUFDZCxnQkFBWUEsUUFBTyxVQUFVLFFBQVE7QUFBQSxFQUN2QztBQUNGO0FBRU8sU0FBUyxZQUFZQSxRQUFnQixPQUFtQixXQUF1QjtBQUNwRixRQUFNLE1BQU0sVUFBVUEsTUFBSztBQUMzQixRQUFNLE1BQU0sTUFBTTtBQUNoQixRQUFJO0FBQUUsY0FBUSxNQUFNLHlCQUF5QixLQUFLLEtBQUssR0FBRztBQUFBLElBQUcsUUFDdkQ7QUFBQSxJQUE4RDtBQUFBLEVBQ3RFO0FBQ0EsUUFBTSxXQUFXLE1BQU07QUFDckIsUUFBSTtBQUNGLFlBQU0sVUFBVSxXQUFXLFlBQVksV0FBVztBQUNsRCxVQUFJLFFBQVMsUUFBTyxjQUFjLFFBQVEsS0FBSyxFQUFFLFdBQXNCLE1BQUEsQ0FBYyxHQUFHLFdBQVcsR0FBRztBQUFBLElBQ3hHLFFBQVE7QUFBQSxJQUFpQztBQUN6QyxRQUFBO0FBQUEsRUFDRjtBQUNBLE1BQUk7QUFDRixVQUFNLFFBQVEsV0FBVztBQUN6QixRQUFJLE9BQU8sVUFBVSxXQUFZLFFBQU8sY0FBYyxRQUFRLE1BQU0sT0FBTyxXQUFXLENBQUMsS0FBSyxLQUFLLENBQUMsR0FBRyxXQUFXLFFBQVE7QUFBQSxFQUMxSCxRQUFRO0FBQUEsRUFBb0M7QUFDNUMsV0FBQTtBQUNGO0FDbkZPLFNBQVMsU0FBUyxLQUFrQjtBQUN6QyxTQUFPLEtBQUssVUFBVTtBQUN4QjtBQUlBLE1BQU0sb0JBQW1DLENBQUE7QUFDekMsSUFBSTtBQUlHLFNBQVMscUJBQXFCO0FBQ25DLE1BQUksYUFBYyxjQUFhLFNBQVMsYUFBYSxLQUFLO0FBQzVEO0FBRUEsU0FBUyxLQUFLLFVBQXNCLFFBQWdCO0FBQ2xELFNBQU8sU0FBUyxLQUFLLFNBQVMsaUJBQWlCLEtBQUssSUFBQSxFQUFPLFlBQVksUUFBUTtBQUNqRjtBQUVPLFNBQVMsVUFBYSxJQUFnQjtBQUMzQyxRQUFNLFNBQVM7QUFDZixpQkFBZTtBQUNmLE1BQUk7QUFBRSxXQUFPLEdBQUE7QUFBQSxFQUFNLFVBQUE7QUFBWSxtQkFBZTtBQUFBLEVBQVE7QUFDeEQ7QUFFQSxJQUFJLGFBQWE7QUFDakIsSUFBSSxXQUFXO0FBQ2YsTUFBTSxnQkFBdUMsQ0FBQTtBQUM3QyxJQUFJLGFBQWE7QUFDakIsSUFBSSxZQUFZO0FBRWhCLElBQUksVUFBVTtBQUNkLElBQUk7QUFDSixJQUFJLGFBQWE7QUFHakIsSUFBSTtBQUNKLE1BQU0sVUFBd0IsQ0FBQTtBQUM5QixNQUFNLGdCQUE0QixDQUFBO0FBSWxDLElBQUksUUFBc0I7QUFDMUIsSUFBSTtBQUVKLElBQUk7QUFDSixJQUFJO0FBQ0osSUFBSTtBQUVKLFNBQVMsV0FBVyxRQUFxQixNQUFvQkUsVUFBb0I7QUFHL0UsTUFBSTtBQUNKLE1BQUksU0FBUyxNQUFNLE9BQU87QUFDMUIsU0FBTyxRQUFRLENBQUNBLFVBQVMsSUFBSSxJQUFJLEdBQUcsT0FBTyxLQUFLLFFBQVE7QUFDdEQsUUFBSSxLQUFLLFdBQVcsT0FBUSxTQUFRO0FBQ3BDLFFBQUksZUFBZSxPQUFPO0FBQzFCLFdBQU8sQ0FBQztBQUFBLEVBQ1Y7QUFDQSxNQUFJLENBQUMsTUFBTyxDQUFBQSxVQUFTLElBQUksTUFBTTtBQUMvQixTQUFPO0FBQ1Q7QUFFQSxTQUFTLFdBQVcsUUFBcUI7QUFDdkMsTUFBSSxDQUFDLFlBQVksQ0FBQyxRQUFTLFFBQU87QUFDbEMsUUFBTSxPQUFjLEVBQUUsUUFBZ0IsUUFBUSxNQUFBO0FBQzlDLE1BQUksQ0FBQyxTQUFTLGNBQWMsV0FBVyxVQUFVLGNBQWMsUUFBUSxJQUFJLE1BQU0sRUFBRyxRQUFPO0FBQzNGLHNDQUFhLElBQUE7QUFDYixRQUFNQSxXQUFVLEtBQUssSUFBSSxNQUFNLEtBQUs7QUFFcEMsTUFBSSxPQUFPQSxhQUFZLFVBQVU7QUFDL0IsU0FBSyxJQUFJLFFBQVFBLFdBQVUsS0FBS0EsV0FBVSxJQUFJLG9CQUFJLFNBQVM7QUFBQSxFQUM3RCxPQUFPO0FBQ0wsVUFBTSxRQUFRLFdBQVcsUUFBUSxPQUFPQSxRQUFPO0FBQy9DLFFBQUksVUFBVSxNQUFNLFdBQVcsTUFBTSxXQUFXLEtBQUssTUFBTSxLQUFLO0FBQzlELFVBQUksVUFBVSxzQkFBWSxvQkFBSSxRQUFPLElBQUksU0FBUyxLQUFLO0FBQ3ZELFlBQU0sTUFBTSx3Q0FBd0M7QUFBQSxJQUN0RDtBQUFBLEVBQ0Y7QUFDQSxNQUFJLENBQUMsYUFBYyxnQkFBZTtBQUFBLFFBQzVCLGFBQWEsV0FBYixhQUFhLDZCQUFlLElBQUEsSUFBTyxJQUFJLE1BQU07QUFDbkQsU0FBTztBQUNUO0FBSUEsU0FBUyxTQUFTLEtBQWlCO0FBQ2pDLFlBQVUsZUFBZTtBQUN6QixVQUFRLElBQUk7QUFDWixNQUFJLFFBQVE7QUFDWixNQUFJO0FBQUUsUUFBQTtBQUFBLEVBQU8sU0FBU0YsUUFBTztBQUMzQiwwQkFBWSxFQUFFLE9BQUFBLE9BQUE7QUFBQSxFQUNoQjtBQUNGO0FBRUEsU0FBU0csVUFBUTtBQUNmLE1BQUksY0FBYyxTQUFVO0FBQzVCLGFBQVc7QUFDWCxRQUFNLFNBQVM7QUFDZixpQkFBZTtBQUNmLE1BQUksY0FBYyxHQUFHLFFBQVE7QUFDN0IsTUFBSTtBQUNGLFdBQU8sTUFBTTtBQUNYLFVBQUksY0FBYyxPQUFRLGdCQUFlLE9BQUE7QUFDekMsVUFBSSxjQUFjLFFBQVEsUUFBUTtBQUNoQyxpQkFBUyxRQUFRLGFBQWEsQ0FBQztBQUFBLE1BQ2pDLFdBQVcsUUFBUSxjQUFjLFFBQVE7QUFDdkMsWUFBSTtBQUFFLHdCQUFjLE9BQU8sRUFBQTtBQUFBLFFBQUssU0FBU0gsUUFBTztBQUFFLHVCQUFhQSxNQUFLO0FBQUEsUUFBRztBQUFBLE1BQ3pFLE1BQU87QUFBQSxJQUNUO0FBQUEsRUFDRixVQUFBO0FBQ0UsWUFBUTtBQUNSLGNBQVUsZUFBZSxPQUFPLFVBQVU7QUFDMUMsWUFBUSxTQUFTLGNBQWMsU0FBUztBQUN4QyxtQkFBZTtBQUNmLGVBQVc7QUFBQSxFQUNiO0FBQ0EsTUFBSSxTQUFTO0FBQ1gsVUFBTSxFQUFFLE9BQUFBLFdBQVU7QUFDbEIsY0FBVTtBQUNWLFVBQU1BO0FBQUEsRUFDUjtBQUNGO0FBRUEsU0FBUyxhQUFhQSxRQUFnQjtBQUNwQyxjQUFZQSxRQUFPLFNBQVM7QUFDOUI7QUFRTyxNQUFNLE9BQVU7QUFBQSxFQUtyQixZQUFZLGNBQWlCO0FBSDdCLFNBQVEsY0FBbUQ7QUFJekQsU0FBSyxTQUFTO0FBQUEsRUFDaEI7QUFBQSxFQUVVLFFBQVE7QUFDaEIsVUFBTSxXQUFXO0FBQ2pCLFFBQUksQ0FBQyxZQUFZLFNBQVMsUUFBUztBQUduQyxRQUFJLFNBQVMsS0FBSyxTQUFTLE1BQU0sTUFBTSxNQUFNO0FBQzNDLFlBQU0sUUFBUSxLQUFLLGFBQWEsSUFBSSxRQUFRO0FBQzVDLFVBQUksVUFBVSxVQUFhLFFBQVEsU0FBUyxPQUFRO0FBR3BELFVBQUksQ0FBQyxTQUFTLEtBQUssT0FBUSxVQUFTLE9BQU8sQ0FBQyxJQUFJO0FBQUEsV0FDM0M7QUFDSCxhQUFLLFVBQVUsU0FBUyxNQUFNO0FBQzlCLGlCQUFTLEtBQUssS0FBSyxJQUFJO0FBQUEsTUFDekI7QUFDQSxPQUFDLEtBQUssZ0JBQUwsS0FBSyxjQUFnQixvQkFBSSxJQUFBLElBQU8sSUFBSSxVQUFVLFNBQVMsTUFBTTtBQUFBLElBQ2hFO0FBQ0EsYUFBUztBQUFBLEVBQ1g7QUFBQSxFQUVBLElBQUksUUFBVztBQUNiLFNBQUssTUFBQTtBQUNMLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFBQSxFQUVVLE9BQU8sV0FBVyxPQUFPLFNBQVMsT0FBTztBQUNqRCxRQUFJLENBQUMsS0FBSyxZQUFhO0FBQ3ZCLGVBQVcsQ0FBQyxLQUFLLEtBQUssS0FBSyxLQUFLLGFBQWE7QUFHM0MsVUFBSSxTQUFTLElBQUksT0FBUTtBQUN6QixZQUFNLE9BQU8sSUFBSTtBQUNqQixVQUFJLFVBQVU7QUFDWixZQUFJLENBQUMsUUFBUSxLQUFLLFdBQVcsV0FBWTtBQUFBLE1BQzNDLE9BQU87QUFDTCxZQUFJLFNBQVMsR0FBRyxFQUFHO0FBQ25CLFlBQUksUUFBUTtBQUFBLE1BQ2Q7QUFDQSxVQUFJLE1BQU07QUFDUixhQUFLLFNBQVM7QUFDZCxzQkFBYyxLQUFLLElBQUk7QUFBQSxNQUN6QixNQUFPLFNBQVEsS0FBSyxHQUFHO0FBQUEsSUFDekI7QUFBQSxFQUNGO0FBQUEsRUFFQSxJQUFJLE1BQU0sVUFBYTtBQUNyQixRQUFJLEtBQUssV0FBVyxVQUFVO0FBQzVCLFVBQUksQ0FBQyxLQUFLLGVBQWUsQ0FBQyxLQUFLLFVBQVU7QUFDdkMsYUFBSyxTQUFTO0FBQ2Q7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTO0FBQ2IsVUFBSSxLQUFLLFVBQVU7QUFDakIsWUFBSSxjQUFjLFlBQVksS0FBSyxhQUFhLElBQUksWUFBWSxLQUFLLFlBQVksYUFBYSxRQUFRO0FBQ3BHLGdCQUFNLElBQUksWUFBWUksaUJBQTRCO0FBQUEsUUFDcEQ7QUFDQSxpQkFBUyxXQUFXLElBQUk7QUFDeEIsWUFBSSxDQUFDLFVBQVUsS0FBSyxtQkFBbUIsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFBO0FBQUEsTUFDakU7QUFDQSxZQUFNLFdBQVcsS0FBSztBQUN0QixXQUFLLFNBQVM7QUFDZCxXQUFLLE9BQU8sT0FBTyxNQUFNO0FBQ3pCLFVBQUksS0FBSyxTQUFVLFlBQVcsTUFBTSxLQUFLLFVBQVU7QUFDakQsc0JBQWMsS0FBSyxNQUFNO0FBQ3ZCLGdCQUFNLE9BQU8sU0FBUyxJQUFJLEVBQUU7QUFDNUIsY0FBSSxRQUFRLFdBQVcsS0FBSyxRQUFRLE1BQU0sTUFBTSxLQUFNO0FBQ3RELG9CQUFVO0FBQ1YseUJBQWU7QUFDZixrQkFBUTtBQUNSLGFBQUcsVUFBVSxRQUFRO0FBQUEsUUFDdkIsQ0FBQztBQUFBLE1BQ0g7QUFDQUQsY0FBQTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxTQUFTLElBQWdCLFNBQXFDO0FBQzVELFFBQUksUUFBUSxTQUFTO0FBR3JCLFFBQUksU0FBMkI7QUFDL0IsVUFBTUUsU0FBb0IsQ0FBQyxPQUFPLFFBQVE7QUFFeEMsVUFBSSxVQUFVLENBQUMsT0FBTyxRQUFTLGVBQWMsR0FBRyxPQUFPLEdBQUcsR0FBRyxRQUFXLFlBQVk7QUFBQSxJQUN0RjtBQUNBLEtBQUMsS0FBSyxhQUFMLEtBQUssV0FBYSxvQkFBSSxJQUFBLElBQU8sSUFBSUEsTUFBSztBQUN2QyxVQUFNLE9BQU8sTUFBTTtBQUNqQixVQUFJLENBQUMsT0FBUTtBQUNiLGFBQU8sU0FBVSxPQUFPQSxNQUFLO0FBQzdCLFVBQUksQ0FBQyxPQUFPLFNBQVUsYUFBYSxXQUFXO0FBQzlDLGFBQU8sb0JBQW9CLFNBQVMsSUFBSTtBQUN4QyxlQUFTLEtBQUssUUFBUTtBQUFBLElBQ3hCO0FBQ0EsWUFBUSxPQUFPLElBQUk7QUFDbkIsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVBLFlBQVksSUFBYztBQUN4QixRQUFJLEtBQUssYUFBYSxPQUFPLEVBQUUsS0FBSyxDQUFDLEtBQUssWUFBWSxLQUFNLE1BQUssY0FBYztBQUFBLEVBQ2pGO0FBQUEsRUFFQSxJQUFJLFdBQW9CO0FBQUUsV0FBTztBQUFBLEVBQU07QUFBQSxFQUN2QyxXQUFXO0FBQUUsV0FBTyxPQUFPLEtBQUssS0FBSztBQUFBLEVBQUc7QUFBQSxFQUN4QyxPQUFPO0FBQUUsV0FBTyxLQUFLO0FBQUEsRUFBUTtBQUMvQjtBQUVBLE1BQU0sdUJBQTBCLE9BQVU7QUFBQSxFQU94QyxZQUFZLElBQWEsU0FBeUI7QUFDaEQsVUFBTSxNQUFjO0FBTHRCLFNBQUEsU0FBUztBQU1QLFlBQVEsSUFBSSxTQUFTLFFBQVEsSUFBSTtBQUFBLEVBQ25DO0FBQUEsRUFUQSxJQUFJLFdBQW9CO0FBQUUsV0FBTztBQUFBLEVBQU87QUFBQSxFQVd4QyxRQUFRLElBQWE7QUFDbkIsUUFBSTtBQUNGLFlBQU0sT0FBTyxHQUFBO0FBQ2IsVUFBSSxNQUFPLE9BQU07QUFHakIsVUFBSSxLQUFLLFNBQVMsV0FBWSxNQUFLLE9BQU8sSUFBSTtBQUM5QyxXQUFLLE9BQU87QUFHWixVQUFJLEtBQUssV0FBVyxTQUFTLEtBQUssYUFBYSxPQUFBO0FBQy9DLFdBQUssVUFBVTtBQUNmLFlBQU0sUUFBUTtBQUFBLElBQ2hCLFNBQVNMLFFBQU87QUFFZCxVQUFJLENBQUMsU0FBUyxLQUFLLFNBQVMsU0FBUyxpQkFBaUIsT0FBQTtBQUN0RCxXQUFLLFVBQVUsRUFBRSxPQUFPLFNBQVNBLFFBQU8sTUFBTSxRQUFRLEtBQUssV0FBQTtBQUMzRCxZQUFNLEtBQUssUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRjtBQUFBO0FBQUE7QUFBQSxFQUlRLE9BQU8sWUFBc0I7QUFDbkMsVUFBTSxPQUFPLG9CQUFJLElBQXlCLENBQUMsSUFBSSxDQUFDO0FBQ2hELGVBQVcsRUFBRSxJQUFBLEtBQVMsTUFBTTtBQUMxQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksUUFBUSxLQUFLO0FBQ25DLGNBQU0sUUFBUSxJQUFJLEtBQUssQ0FBQztBQUN4QixZQUFJLGNBQWMsVUFBVSxZQUFZLElBQUksWUFBWUksaUJBQTRCO0FBQ3BGLFlBQUksaUJBQWlCLG1CQUFtQixjQUFjLE1BQU0sV0FBVyxZQUFhLE1BQUssSUFBSSxLQUFLO0FBQUEsTUFDcEc7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFBQTtBQUFBO0FBQUEsRUFJQSxPQUFPLE9BQU8sUUFBOEI7QUFDMUMsV0FBTyxZQUFZLGNBQWMsc0JBQXNCLFdBQVcsRUFBRSxPQUFPLElBQUk7QUFHL0UsUUFBSSxVQUFVLE9BQU8sV0FBVyxXQUFZO0FBQzVDLFVBQU0sU0FBUyxRQUFRLE9BQUE7QUFDdkI7QUFDQSxlQUFXLFFBQVEsZUFBZTtBQUNoQyxVQUFJLENBQUMsU0FBUyxLQUFLLEdBQUcsS0FBTSxVQUFVLENBQUMsT0FBTyxJQUFJLElBQUksRUFBSTtBQUMxRCxXQUFLLFFBQUE7QUFBQSxJQUNQO0FBQ0EsUUFBSSxDQUFDLFFBQVE7QUFDWCxrQkFBWSxjQUFjLFNBQVM7QUFDbkM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBLEVBS1EsV0FBVztBQUNqQixVQUFNLE9BQU8sQ0FBQyxFQUFFLE1BQU0sTUFBNkIsT0FBTyxHQUFHO0FBQzdELFdBQU8sS0FBSyxRQUFRO0FBQ2xCLFlBQU0sUUFBUSxLQUFLLEtBQUssU0FBUyxDQUFDO0FBQ2xDLFlBQU0sT0FBTyxNQUFNO0FBQ25CLFVBQUksQ0FBQyxTQUFTLEtBQUssR0FBRyxLQUFLLE1BQU0sUUFBUSxLQUFLLElBQUksS0FBSyxRQUFRO0FBQzdELGNBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxNQUFNLE9BQU87QUFDekMsWUFBSSxpQkFBaUIsZ0JBQWdCO0FBQ25DLGNBQUksTUFBTSxJQUFJLFFBQVMsTUFBSyxJQUFJLFFBQVE7QUFBQSxtQkFDL0IsTUFBTSxXQUFXLFlBQVk7QUFDcEMsa0JBQU0sU0FBUztBQUNmLGlCQUFLLEtBQUssRUFBRSxNQUFNLE9BQU8sT0FBTyxHQUFHO0FBQUEsVUFDckM7QUFBQSxRQUNGO0FBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxJQUFBO0FBQ0wsWUFBTSxTQUFTLEtBQUssS0FBSyxTQUFTLENBQUMsR0FBRztBQUN0QyxVQUFJLFVBQVUsU0FBUyxLQUFLLEdBQUcsR0FBRztBQUVoQyxhQUFLLFFBQUE7QUFDTCxZQUFJLEtBQUssV0FBVyxDQUFDLFNBQVMsT0FBTyxHQUFHLEVBQUcsUUFBTyxJQUFJLFFBQVE7QUFBQSxNQUNoRTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQUEsRUFFQSxVQUFVO0FBQ1IsVUFBTSxNQUFNLEtBQUs7QUFDakIsUUFBSSxDQUFDLFNBQVMsR0FBRyxHQUFHO0FBQ2xCLFdBQUssU0FBUztBQUNkLFdBQUssU0FBQTtBQUNMLFVBQUksQ0FBQyxTQUFTLEdBQUcsRUFBRztBQUFBLElBQ3RCO0FBR0EsUUFBSSxXQUFXLEtBQUs7QUFDbEIsWUFBTUosU0FBUSxRQUFRLE1BQU0scUNBQXFDO0FBRWpFLFdBQUssVUFBVSxFQUFFLE9BQUFBLFFBQWMsTUFBTSxHQUFBO0FBQ3JDO0FBQUEsSUFDRjtBQUNBLFNBQUssU0FBUztBQUNkLFVBQU0sV0FBVyxPQUFPLGtCQUFrQjtBQUMxQyxVQUFNLHVCQUF1QjtBQUM3QjtBQUNBLFFBQUk7QUFDRixlQUFTLEdBQUc7QUFBQSxJQUNkLFVBQUE7QUFDRTtBQUNBLFVBQUksQ0FBQyxRQUFTLFNBQVE7QUFDdEIsY0FBUTtBQUNSLGdCQUFVO0FBQ1YscUJBQWU7QUFBQSxJQUNqQjtBQUFBLEVBQ0Y7QUFBQSxFQUVBLE9BQVU7QUFDUixRQUFJLEtBQUssSUFBSSxlQUFlLElBQUksWUFBWUksaUJBQTRCO0FBQ3hFLFFBQUksY0FBYyxRQUFRO0FBQ3hCLFVBQUksQ0FBQyxRQUFTLGdCQUFlLE9BQU8sSUFBSTtBQUFBLGVBQy9CLEtBQUssV0FBVyxXQUFZLE1BQUssUUFBQTtBQUFBLElBQzVDO0FBQ0EsUUFBSSxLQUFLLFNBQVM7QUFDaEIsVUFBSSxXQUFXLEtBQUssUUFBUSxPQUFPLEVBQUcsU0FBUSxLQUFLLFFBQVE7QUFDM0QsWUFBTSxLQUFLLFFBQVE7QUFBQSxJQUNyQjtBQUNBLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFBQSxFQUVBLElBQUksUUFBVztBQUViLFFBQUk7QUFBRSxhQUFPLEtBQUssS0FBQTtBQUFBLElBQVEsVUFBQTtBQUFZLFdBQUssTUFBQTtBQUFBLElBQVM7QUFBQSxFQUN0RDtBQUFBLEVBRUEsSUFBSSxNQUFNLElBQU87QUFBQSxFQUVqQjtBQUNGO0FBRU8sU0FBUyxPQUFPLElBQWMsU0FBcUM7QUFDeEUsU0FBTyxRQUFRLElBQUksU0FBUyxNQUFNO0FBQ3BDO0FBRU8sU0FBUyxRQUFRLElBQWMsT0FBcUIsU0FBK0I7QUFDeEYsUUFBTSxXQUF1QixNQUFNO0FBR2pDLFFBQUksU0FBUyxXQUFXLE9BQU8sV0FBVyxTQUFTLFFBQVEsRUFBRztBQUM5RCxRQUFJLFNBQVMsUUFBUyxPQUFNLE1BQU0sa0JBQWtCO0FBQ3BELGFBQVMsU0FBUztBQUNsQixhQUFTLFVBQVU7QUFDbkIsVUFBTSxTQUFTO0FBQ2YsbUJBQWU7QUFDZixRQUFJO0FBQ0YsVUFBSSxRQUFTLFFBQU8sUUFBUSxRQUFRLEVBQUU7QUFDdEMsWUFBTSxTQUFrQixHQUFBO0FBQ3hCLFVBQUksUUFBUTtBQUVWLHVCQUFlO0FBQ2Ysc0JBQWMsUUFBUSxRQUFXLFlBQVk7QUFBQSxNQUMvQztBQUFBLElBQ0YsVUFBQTtBQUNFLGVBQVMsVUFBVTtBQUNuQixxQkFBZTtBQUNmLFdBQUssVUFBVSxTQUFTLE1BQU07QUFBQSxJQUNoQztBQUFBLEVBQ0Y7QUFDQSxXQUFTLE9BQU87QUFDaEIsV0FBUyxVQUFVO0FBQ25CLE1BQUksaUJBQWlCLE1BQU07QUFDM0IsUUFBTSxPQUFPLE1BQU07QUFDakIsYUFBUyxVQUFVO0FBRW5CLFNBQUs7QUFDTCxTQUFLLFVBQVUsQ0FBQztBQUNoQixXQUFPLG9CQUFvQixTQUFTLElBQUk7QUFDeEMsWUFBUTtBQUFBLEVBQ1Y7QUFDQSxPQUFLLE1BQU07QUFDWCxVQUFRLE9BQU8sSUFBSTtBQUNuQixNQUFJO0FBQ0YsYUFBQTtBQUFBLEVBQ0YsU0FBU0osUUFBTztBQUVkLFNBQUE7QUFDQSxVQUFNQTtBQUFBLEVBQ1I7QUFDQSxTQUFPO0FBQ1Q7QUFFTyxTQUFTLE9BQVUsY0FBNEI7QUFDcEQsU0FBTyxJQUFJLE9BQU8sWUFBWTtBQUNoQztBQUtPLFNBQVMsTUFBUyxLQUFnQixJQUFnQixTQUFxQztBQUM1RixTQUFPLElBQUksU0FBUyxJQUFJLE9BQU87QUFDakM7QUFFTyxTQUFTLE1BQU0sSUFBc0I7QUFDMUM7QUFDQSxNQUFJO0FBQ0YsT0FBQTtBQUFBLEVBQ0YsVUFBQTtBQUNFO0FBQ0FHLFlBQUE7QUFBQSxFQUNGO0FBQ0Y7QUFFTyxTQUFTLFNBQVksSUFBYSxTQUFvQztBQUMzRSxTQUFPLElBQUksZUFBZSxJQUFJLE9BQU87QUFDdkM7QUNuZUEsTUFBTSxTQUF5Qix1QkFBTyxPQUFPLHVCQUFPLE9BQU8sSUFBSSxDQUFDO0FBSXpELE1BQU0sZ0NBQWdDLFFBQUE7QUFFdEMsTUFBTSxNQUFNO0FBQUEsRUFNakIsWUFBWSxRQUFnQixRQUFxQyxRQUFpQixRQUFRLFNBQVMsT0FBTztBQUF6QyxTQUFBLFFBQUE7QUFDL0QsU0FBSyxTQUFTLFVBQVU7QUFDeEIsU0FBSyxTQUFTLFFBQVE7QUFDdEIsU0FBSyxLQUFLLE1BQU07QUFBQSxFQUNsQjtBQUFBLEVBRU8sS0FBSyxRQUFvQztBQUM5QyxTQUFLLFNBQVMsV0FBVyxLQUFLLFNBQVMsT0FBTyxPQUFPLE1BQU0sSUFBSTtFQUNqRTtBQUFBLEVBRU8sT0FBTyxPQUFlO0FBQUUsV0FBTyxLQUFLO0FBQUEsRUFBUTtBQUFBLEVBRTVDLElBQUksTUFBYyxPQUFZO0FBQ25DLFNBQUssT0FBTyxJQUFJLEVBQUUsSUFBSSxJQUFJO0FBQUEsRUFDNUI7QUFBQSxFQUVPLElBQUksS0FBa0I7QUFDM0IsVUFBTSxRQUFRLEtBQUssT0FBTyxHQUFHO0FBQzdCLFFBQUksVUFBVSxPQUFXLFFBQU87QUFFaEMsVUFBTUcsWUFBWSxLQUFLLE9BQU8sYUFBcUIsV0FBVyxHQUFHO0FBQ2pFLFFBQUlBLGNBQWEsT0FBVyxRQUFPQTtBQUVuQyxXQUFPLEtBQUssU0FBUyxLQUFLLE9BQU8sSUFBSSxHQUFHLElBQUksT0FBTyxHQUEwQjtBQUFBLEVBQy9FO0FBQ0Y7QUFHTyxNQUFNLG1CQUFtQixNQUFNO0FBQUEsRUFDN0IsSUFBSSxLQUFrQjtBQUMzQixXQUFPLE9BQU8sS0FBSyxTQUFTLEtBQUssT0FBTyxHQUFHLElBQUksS0FBSyxPQUFPLElBQUksR0FBRztBQUFBLEVBQ3BFO0FBQ0Y7QUFJTyxNQUFNLHNCQUFzQixXQUFXO0FBQUEsRUFDckMsT0FBTyxNQUFjO0FBQzFCLFdBQU8saUJBQWlCLE1BQU0sSUFBSSxLQUFLLEtBQUs7QUFBQSxFQUM5QztBQUNGO0FBRUEsU0FBUyxpQkFBaUIsT0FBYyxNQUFjO0FBQ3BELFNBQU8sT0FBTyxRQUFRLE1BQU0sUUFBUTtBQUNsQyxVQUFNLFNBQVMsTUFBTTtBQUVyQixRQUFJLFNBQVMsY0FBYyxXQUFXLFFBQVEsSUFBSSxJQUFJLFFBQVEsT0FBUSxRQUFPO0FBQzdFLFFBQUksRUFBRSxpQkFBaUIsZUFBZSxlQUFlLFFBQVE7QUFDM0QsWUFBTSxVQUFXLE9BQU8sYUFBcUI7QUFDN0MsVUFBSSxXQUFXLFdBQVcsU0FBUyxJQUFJLEdBQUcsaUJBQWlCLE9BQVEsUUFBTztBQUMxRTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0Y7QUN4REEsTUFBTSxVQUFVLE9BQUE7QUFDaEIsTUFBTSxTQUFTLENBQUMsVUFBZSxVQUFVLFVBQVUsU0FBWTtBQUUvRCxTQUFTLE9BQU8sU0FBa0IsTUFBaUIsUUFBYTtBQUM5RCxNQUFJLGNBQWMsU0FBUztBQUMzQixTQUFPO0FBQ1Q7QUFFTyxNQUFNLFlBQTZDO0FBQUE7QUFBQSxFQU14RCxZQUFvQixnQkFBZ0IsTUFBTTtBQUF0QixTQUFBLGdCQUFBO0FBTHBCLFNBQU8sUUFBUSxJQUFJLE1BQUE7QUFDbkIsU0FBUSxVQUFVLElBQUksUUFBQTtBQUN0QixTQUFRLFNBQVMsSUFBSUMsaUJBQUE7QUFBQSxFQUdzQjtBQUFBO0FBQUEsRUFHcEMsU0FBUyxNQUFzQjtBQUNwQyxVQUFNLFNBQVMsS0FBSyxPQUFPLElBQUk7QUFDL0IsUUFBSSxLQUFLLGNBQWUsTUFBSyxTQUFTO0FBQ3RDLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFVSxLQUFLLE9BQVksTUFBdUI7QUFBRSxXQUFPO0FBQUEsRUFBTztBQUFBO0FBQUE7QUFBQSxFQUl4RCxJQUFJLE1BQXNCO0FBQ2xDLFdBQU8sS0FBSyxTQUFTLElBQUk7QUFBQSxFQUMzQjtBQUFBLEVBRVEsT0FBTyxNQUFnQixLQUEwQjtBQUN2RCxVQUFNLFdBQVcsS0FBSyxTQUFTLElBQUk7QUFDbkMsUUFBSSxhQUFhLFdBQVksWUFBWSxRQUFRLEtBQUssU0FBUzdDLFlBQXdCLFFBQU87QUFDOUYsUUFBSSxTQUFTLFdBQVc7QUFDeEIsV0FBTyxTQUFTLEtBQUssVUFBVSxLQUFLLEdBQUcsQ0FBQztBQUFBLEVBQzFDO0FBQUEsRUFFVSxVQUFVLEtBQWdCO0FBQ2xDLFdBQU8sS0FBSyxTQUFTLEdBQUc7QUFBQSxFQUMxQjtBQUFBO0FBQUEsRUFHUSxTQUFTLE1BQTJCO0FBQzFDLFVBQU0sU0FBUyxLQUFLLGtCQUFrQnBCLFdBQWdCLEtBQUssSUFBSSxLQUFLLE1BQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQ3BHLFdBQU8sS0FBSyxLQUFLLFFBQVEsS0FBSyxHQUFHO0FBQUEsRUFDbkM7QUFBQSxFQUVRLE1BQU0sTUFBaUIsS0FBK0I7QUFDNUQsUUFBSTtBQUNKLFFBQUksZ0JBQWdCRSxLQUFVO0FBQzVCLGNBQVEsS0FBSyxPQUFPLE1BQU0sR0FBRztBQUFBLElBQy9CLFdBQVcsZ0JBQWdCc0IsTUFBVztBQUNwQyxjQUFRLEtBQUssT0FBTyxJQUFJO0FBQUEsSUFDMUIsV0FBVyxPQUFPLGdCQUFnQm9CLFVBQWU7QUFFL0MsY0FBUSxPQUFPLEtBQUssTUFBTSxLQUFLLFlBQVksR0FBRyxDQUFDO0FBQUEsSUFDakQsT0FBTztBQUNMLGFBQU8sS0FBSyxJQUFJLElBQUk7QUFBQSxJQUN0QjtBQUNBLFdBQU8sS0FBSyxlQUFlLE1BQU0sT0FBTyxLQUFLLENBQUM7QUFDOUMsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVRLE9BQU8sRUFBRSxRQUFRLFFBQVEsTUFBTSxTQUFBLEdBQTZELFNBQWlCO0FBQ25ILFVBQU0sTUFBMEIsQ0FBQTtBQUNoQyxVQUFNLEtBQUssS0FBSyxLQUFLLEtBQUssTUFBTSxRQUFRLEdBQUcsQ0FBQztBQUM1QyxRQUFJLE9BQU8sV0FBWSxZQUFZLE1BQU0sS0FBTyxRQUFPO0FBQ3ZELFVBQU0sU0FBUyxLQUFLLE9BQU8sTUFBTSxPQUFPO0FBQ3hDLFFBQUksT0FBTyxPQUFPLFlBQVk7QUFDNUIsWUFBTSxPQUFPLGtCQUFrQjVDLFdBQWdCLE9BQU8sS0FBSyxTQUFTO0FBQ3BFLFdBQUssTUFBTWtFLGdCQUEyQixFQUFFLFFBQVEsUUFBUSxJQUFJLEtBQUEsR0FBYyxPQUFPLElBQUk7QUFBQSxJQUN2RjtBQUNBLFdBQU8sUUFBUSxNQUFNLElBQUksSUFBSSxVQUFVLE1BQU07QUFBQSxFQUMvQztBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFVBQU0sT0FBTyxDQUFDLEtBQUssU0FBUyxLQUFLLElBQUksQ0FBQztBQUN0QyxVQUFNLFFBQVEsS0FBSztBQUNuQixXQUFPLE9BQU8sS0FBSyxPQUFPLGlCQUFpQjFDLE9BQVksUUFBUSxFQUFFLFFBQVEsT0FBTyxNQUFNLENBQUEsR0FBSSxVQUFVLE1BQUEsR0FBUyxJQUFJLENBQUM7QUFBQSxFQUNwSDtBQUFBLEVBRU8sdUJBQXVCLE1BQStCO0FBQzNELFVBQU0sZ0JBQWdCLEtBQUs7QUFDM0IsV0FBTyxJQUFJLFNBQWdCO0FBQ3pCLFlBQU0sT0FBTyxLQUFLO0FBQ2xCLFlBQU0yQyxVQUFTLElBQUksY0FBYyxhQUFhO0FBQzlDLGVBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSztBQUMzQyxRQUFBQSxRQUFPLE9BQU8sS0FBSyxPQUFPLENBQUMsRUFBRSxNQUFNLElBQUksS0FBSyxDQUFDO0FBQUEsTUFDL0M7QUFDQSxXQUFLLFFBQVFBO0FBQ2IsVUFBSTtBQUNGLGVBQU8sS0FBSyxTQUFTLEtBQUssSUFBSTtBQUFBLE1BQ2hDLFVBQUE7QUFDRSxhQUFLLFFBQVE7QUFBQSxNQUNmO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFBQSxFQUVPLE1BQU0sTUFBc0IsT0FBWSxDQUFBLEdBQUksTUFBZSxLQUFvQjtBQUNwRixVQUFNLElBQUksWUFBWSxNQUFNLE1BQU0sRUFBRSxNQUFZLEtBQVU7QUFBQSxFQUM1RDtBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFdBQU8sS0FBSyxNQUFNLElBQUksS0FBSyxLQUFLLE1BQU07QUFBQSxFQUN4QztBQUFBLEVBRU8sZ0JBQWdCLE1BQXdCO0FBRTdDLFFBQUksRUFBRSxLQUFLLGlCQUFpQixnQkFBZ0I7QUFDMUMsWUFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLEtBQUs7QUFDakMsV0FBSyxNQUFNLElBQUksS0FBSyxLQUFLLFFBQVEsS0FBSztBQUN0QyxhQUFPO0FBQUEsSUFDVDtBQUNBLFdBQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxFQUN6QjtBQUFBLEVBRU8sYUFBYSxNQUFxQjtBQUN2QyxXQUFPLEtBQUssS0FBSztBQUFBLEVBQ25CO0FBQUEsRUFFTyxhQUFhLE1BQXFCO0FBQ3ZDLFdBQU8sT0FBTyxLQUFLLE9BQU8sSUFBSSxDQUFDO0FBQUEsRUFDakM7QUFBQSxFQUVPLGFBQWEsTUFBcUI7QUFDdkMsV0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLEVBQ3pCO0FBQUE7QUFBQTtBQUFBLEVBSVEsT0FBTyxNQUF5RDtBQUN0RSxRQUFJLGdCQUFnQm5FLFlBQWlCLGdCQUFnQkMsUUFBYTtBQUNoRSxZQUFNLE1BQU0sS0FBSyxLQUFLO0FBQ3RCLGFBQU8sS0FBSyxZQUFZLEtBQUssTUFBTSxPQUFPLEdBQUcsR0FBRyxHQUFHO0FBQUEsSUFDckQ7QUFDQSxXQUFPLEtBQUssWUFBWSxLQUFLLFNBQVMsSUFBSSxHQUFHLEtBQUssU0FBUyxLQUFLLEdBQUcsQ0FBQztBQUFBLEVBQ3RFO0FBQUEsRUFFVSxZQUFZLFFBQWEsS0FBa0I7QUFDbkQsV0FBTyxFQUFFLFFBQWdCLElBQUE7QUFBQSxFQUMzQjtBQUFBLEVBRVEsT0FBTyxNQUE4QjtBQUMzQyxVQUFNLEVBQUUsUUFBUSxJQUFBLElBQVEsS0FBSyxPQUFPLElBQUk7QUFDeEMsVUFBTSxNQUFNLEtBQUs7QUFFakIsUUFBSSxlQUFlRixVQUFlLFdBQVcsSUFBSSxTQUFTLElBQUksTUFBTSxZQUFZO0FBQzlFLFlBQU0sT0FBTyxPQUFPLEtBQUssZUFBZSxJQUFJLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDN0QsYUFBTyxPQUFPLEdBQUcsSUFBSSxPQUFPLEtBQUssZUFBZSxLQUFLLEtBQUssT0FBTyxLQUFLLElBQUksQ0FBQztBQUFBLElBQzdFO0FBQ0EsV0FBTyxPQUFPLEdBQUcsSUFBSSxLQUFLLFNBQVMsR0FBRztBQUFBLEVBQ3hDO0FBQUEsRUFFUSxPQUFPLFFBQW1CLFdBQW1CcUUsU0FBaUI7QUFDcEUsUUFBSSxFQUFFLGtCQUFrQnBFLFlBQWlCLGtCQUFrQkUsTUFBVztBQUNwRSxhQUFPa0UsVUFDSCxLQUFLLE1BQU1DLHVCQUFrQyxFQUFFLE9BQU8sVUFBVSxPQUFPLElBQUksSUFDM0UsS0FBSyxNQUFNQyx3QkFBbUMsRUFBRSxRQUFRLE9BQUEsR0FBVSxPQUFPLElBQUk7QUFBQSxJQUNuRjtBQUNBLFVBQU0sRUFBRSxRQUFRLElBQUEsSUFBUSxLQUFLLE9BQU8sTUFBTTtBQUMxQyxRQUFJLFFBQVEsT0FBTyxLQUFLLGVBQWUsUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUMxRCxVQUFNLFdBQVcsY0FBYyxJQUFJLFVBQVU7QUFDN0MsV0FBTyxHQUFHLElBQUk7QUFDZCxXQUFPRixVQUFTLFFBQVE7QUFBQSxFQUMxQjtBQUFBLEVBRU8saUJBQWlCLE1BQXlCO0FBQy9DLFdBQU8sS0FBSyxPQUFPLEtBQUssUUFBUSxLQUFLLFdBQVcsS0FBSztBQUFBLEVBQ3ZEO0FBQUEsRUFFUSxPQUFPLGFBQTBCLFNBQWdCLElBQUk7QUFDM0QsZUFBVyxRQUFRLGFBQWE7QUFDOUIsVUFBSSxnQkFBZ0JwQyxPQUFhLFFBQU8sS0FBSyxHQUFHLEtBQUssU0FBUyxLQUFLLEtBQUssQ0FBQztBQUFBLFVBQ3BFLFFBQU8sS0FBSyxLQUFLLFNBQVMsSUFBSSxDQUFDO0FBQUEsSUFDdEM7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRU8sY0FBYyxNQUFzQjtBQUN6QyxXQUFPLEtBQUssT0FBTyxLQUFLLEtBQUs7QUFBQSxFQUMvQjtBQUFBLEVBRU8sZ0JBQWdCLE1BQXdCO0FBQzdDLFdBQU8sS0FBSyxTQUFTLEtBQUssS0FBSztBQUFBLEVBQ2pDO0FBQUEsRUFFVSxjQUFjLFFBQWdCLE9BQU8sT0FBTztBQUNwRCxVQUFNLFNBQVMsS0FBSyxRQUFRLEtBQUssTUFBTTtBQUN2QyxXQUFPLE9BQU8sQ0FBQyxLQUFLLE9BQU8sUUFBUSxRQUFRLE1BQU0sQ0FBQyxJQUFJLEtBQUssT0FBTyxNQUFNLFFBQVEsTUFBTTtBQUFBLEVBQ3hGO0FBQUEsRUFFQSxPQUFpQixZQUFZMUQsT0FBYyxTQUFxRCxVQUFVLE9BQU87QUFFL0csVUFBTSxPQUFPLFVBQVUscUJBQXFCO0FBQzVDLFFBQUksU0FBUyxJQUFJLFNBQVM7QUFDMUIsV0FBTyxLQUFLLEtBQUtBLEtBQUksR0FBRztBQUN0QixZQUFNLFFBQVEsS0FBSztBQUNuQixZQUFNLE1BQU0saUJBQWlCQSxPQUFNLEtBQUs7QUFDeEMsVUFBSSxRQUFRLE1BQU87QUFDbkIsZ0JBQVVBLE1BQUssTUFBTSxRQUFRLFFBQVEsQ0FBQyxJQUFJLFFBQVFBLE1BQUssTUFBTSxPQUFPLEdBQUcsR0FBRyxLQUFLO0FBQy9FLGVBQVMsS0FBSyxZQUFZLE9BQU9BLE1BQUssUUFBUSxDQUFDLE1BQU0sTUFBTSxJQUFJO0FBQUEsSUFDakU7QUFDQSxXQUFPLFNBQVNBLE1BQUssTUFBTSxNQUFNO0FBQUEsRUFDbkM7QUFBQSxFQUVVLG9CQUFvQkEsT0FBYyxVQUFVLE9BQWU7QUFDbkUsV0FBTyxZQUFZLFlBQVlBLE9BQU0sQ0FBQSxXQUFVO0FBQzdDLFVBQUksU0FBUztBQUNiLGlCQUFXLGNBQWMsS0FBSyxjQUFjLE1BQU0sYUFBYSxPQUFPLEtBQUssU0FBUyxVQUFVLENBQUM7QUFDL0YsYUFBTztBQUFBLElBQ1QsR0FBRyxPQUFPO0FBQUEsRUFDWjtBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFdBQU8sS0FBSyxvQkFBb0IsS0FBSyxPQUFPLElBQUk7QUFBQSxFQUNsRDtBQUFBLEVBRU8sZ0JBQWdCLE1BQXdCO0FBQzdDLFdBQU8sS0FBSyxPQUFPLE1BQU0sS0FBSyxTQUFTLEtBQUssSUFBSSxDQUFDO0FBQUEsRUFDbkQ7QUFBQSxFQUVRLE9BQU8sTUFBbUIsTUFBVztBQUMzQyxVQUFNLFFBQVEsS0FBSyxTQUFTLEtBQUssS0FBSztBQUV0QyxZQUFRLEtBQUssU0FBUyxNQUFBO0FBQUEsTUFDcEIsS0FBS1c7QUFBQUEsTUFDTCxLQUFLc0Y7QUFDSCxlQUFPLE9BQU87QUFBQSxNQUNoQixLQUFLQztBQUFBQSxNQUNMLEtBQUtDO0FBQ0gsZUFBTyxPQUFPO0FBQUEsTUFDaEIsS0FBS0M7QUFBQUEsTUFDTCxLQUFLQztBQUNILGVBQU8sT0FBTztBQUFBLE1BQ2hCLEtBQUtDO0FBQUFBLE1BQ0wsS0FBS0M7QUFDSCxlQUFPLE9BQU87QUFBQSxNQUNoQixLQUFLQztBQUFBQSxNQUNMLEtBQUtDO0FBQ0gsZUFBTyxPQUFPO0FBQUEsTUFDaEIsS0FBS0M7QUFDSCxlQUFPLE9BQU87QUFBQSxNQUNoQixLQUFLQztBQUNILGVBQU8sT0FBTztBQUFBLE1BQ2hCLEtBQUtDO0FBQ0gsZUFBTyxPQUFPO0FBQUEsTUFDaEIsS0FBS0M7QUFDSCxlQUFPLFFBQVE7QUFBQSxNQUNqQixLQUFLQztBQUNILGVBQU8sT0FBTztBQUFBLE1BQ2hCLEtBQUtDO0FBQ0gsZUFBTyxRQUFRO0FBQUEsTUFDakIsS0FBS0M7QUFBQUEsTUFDTCxLQUFLQztBQUNILGVBQU8sU0FBUztBQUFBLE1BQ2xCLEtBQUtDO0FBQUFBLE1BQ0wsS0FBS0M7QUFDSCxlQUFPLFNBQVM7QUFBQSxNQUNsQixLQUFLQztBQUNILGVBQU8sZ0JBQWdCO0FBQUEsTUFDekIsS0FBS0M7QUFDSCxlQUFPLFFBQVE7QUFBQSxNQUNqQixLQUFLQztBQUNILGVBQU8sUUFBUTtBQUFBLE1BQ2pCLEtBQUtDO0FBQ0gsZUFBTyxRQUFRO0FBQUEsTUFDakI7QUFDRSxhQUFLLE1BQU1DLHlCQUFvQyxFQUFFLFVBQVUsS0FBSyxTQUFBLEdBQVksS0FBSyxJQUFJO0FBQ3JGLGVBQU87QUFBQSxJQUFBO0FBQUEsRUFFYjtBQUFBLEVBRU8saUJBQWlCLE1BQXlCO0FBQy9DLFVBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJO0FBQy9CLFVBQU0sVUFBVSxLQUFLLFNBQVMsU0FBU2hGLEtBQWUsS0FBSyxLQUFLLElBQUksSUFBSSxDQUFDLEtBQUssS0FBSyxJQUFJO0FBQ3ZGLFdBQU8sVUFBVSxPQUFPLEtBQUssSUFBSSxLQUFLLEtBQUs7QUFBQSxFQUM3QztBQUFBLEVBRU8saUJBQWlCLE1BQXlCO0FBQy9DLFdBQU8sS0FBSyxJQUFJLEtBQUssU0FBUyxLQUFLLFNBQVMsSUFBSSxLQUFLLFdBQVcsS0FBSyxRQUFRO0FBQUEsRUFDL0U7QUFBQSxFQUVPLHdCQUF3QixNQUFnQztBQUM3RCxVQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssSUFBSTtBQUMvQixXQUFPLEtBQUssS0FBSyxJQUFJLEtBQUssT0FBTyxLQUFLLElBQUksS0FBSyxLQUFLLElBQUk7QUFBQSxFQUMxRDtBQUFBLEVBRU8sa0JBQWtCLE1BQTBCO0FBQ2pELFdBQU8sS0FBSyxJQUFJLEtBQUssVUFBVTtBQUFBLEVBQ2pDO0FBQUEsRUFFTyxpQkFBaUIsTUFBeUI7QUFDL0MsV0FBTyxLQUFLO0FBQUEsRUFDZDtBQUFBLEVBRU8sZUFBZSxNQUF1QjtBQUMzQyxZQUFRLEtBQUssU0FBUyxNQUFBO0FBQUEsTUFDcEIsS0FBSzdCO0FBQ0gsZUFBTyxDQUFDLEtBQUssU0FBUyxLQUFLLEtBQUs7QUFBQSxNQUNsQyxLQUFLQztBQUNILGVBQU8sQ0FBQyxLQUFLLFNBQVMsS0FBSyxLQUFLO0FBQUEsTUFDbEMsS0FBS0M7QUFDSCxlQUFPLENBQUMsS0FBSyxTQUFTLEtBQUssS0FBSztBQUFBLE1BQ2xDLEtBQUtFO0FBQUFBLE1BQ0wsS0FBS0M7QUFDSCxlQUFPLEtBQUssT0FBTyxLQUFLLE9BQU8sS0FBSyxTQUFTLFNBQVNELFdBQXFCLElBQUksSUFBSSxJQUFJO0FBQUEsTUFDekY7QUFDRSxhQUFLLE1BQU0wRyx3QkFBbUMsRUFBRSxVQUFVLEtBQUssU0FBQSxHQUFZLEtBQUssSUFBSTtBQUNwRixlQUFPO0FBQUEsSUFBQTtBQUFBLEVBRWI7QUFBQSxFQUVPLGNBQWMsTUFBc0I7QUFDekMsV0FBTyxPQUFPLEtBQUssT0FBTyxJQUFJLENBQUM7QUFBQSxFQUNqQztBQUFBLEVBRU8sYUFBYSxNQUFxQjtBQUN2QyxVQUFNLFFBQVEsS0FBSyxTQUFTLEtBQUssS0FBSztBQUV0QyxRQUFJLE9BQU8sVUFBVSxZQUFZO0FBQy9CLFdBQUs7QUFBQSxRQUNIQztBQUFBQSxRQUNBLEVBQUUsTUFBQTtBQUFBLFFBQ0YsS0FBSztBQUFBLE1BQUE7QUFBQSxJQUVUO0FBRUEsV0FBTyxJQUFJLE1BQU0sR0FBRyxLQUFLLE9BQU8sS0FBSyxJQUFJLENBQUM7QUFBQSxFQUM1QztBQUFBLEVBRU8sb0JBQW9CLE1BQTRCO0FBQ3JELFVBQU0sT0FBWSxDQUFBO0FBQ2xCLGVBQVcsWUFBWSxLQUFLLFlBQVk7QUFDdEMsVUFBSSxvQkFBb0JoRSxRQUFhO0FBQ25DLGVBQU8sT0FBTyxNQUFNLEtBQUssU0FBVSxTQUF5QixLQUFLLENBQUM7QUFBQSxNQUNwRSxPQUFPO0FBQ0wsY0FBTSxNQUFNLEtBQUssU0FBVSxTQUFzQixHQUFHO0FBQ3BELGNBQU0sUUFBUSxLQUFLLFNBQVUsU0FBc0IsS0FBSztBQUN4RCxhQUFLLEdBQUcsSUFBSTtBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVPLGdCQUFnQixNQUF3QjtBQUM3QyxXQUFPLE9BQU8sS0FBSyxTQUFTLEtBQUssS0FBSztBQUFBLEVBQ3hDO0FBQUEsRUFFTyxjQUFjLE1BQXNCO0FBQ3pDLFdBQU87QUFBQSxNQUNMLEtBQUssS0FBSztBQUFBLE1BQ1YsS0FBSyxLQUFLLFVBQVU7QUFBQSxNQUNwQixLQUFLLFNBQVMsS0FBSyxRQUFRO0FBQUEsSUFBQTtBQUFBLEVBRS9CO0FBQUEsRUFFQSxjQUFjLE1BQXNCO0FBQ2xDLFNBQUssU0FBUyxLQUFLLEtBQUs7QUFDeEIsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVBLGVBQWUsTUFBc0I7QUFDbkMsVUFBTSxTQUFTLEtBQUssU0FBUyxLQUFLLEtBQUs7QUFDdkMsWUFBUSxJQUFJLE1BQU07QUFDbEIsV0FBTztBQUFBLEVBQ1Q7QUFDRjtBQUlPLE1BQU0sNEJBQTRCLFlBQVk7QUFBQSxFQUduRCxjQUFjO0FBQUUsVUFBTSxLQUFLO0FBRjNCLFNBQVEsa0NBQWtCLElBQUE7QUFnRTFCLFNBQVEsbUNBQW1CLFFBQUE7QUFBQSxFQTlERztBQUFBLEVBRXZCLFNBQVMsTUFBaUI7QUFDL0IsV0FBTyxLQUFLLEtBQUssS0FBSyxPQUFPLElBQUksQ0FBQztBQUFBLEVBQ3BDO0FBQUEsRUFFVSxJQUFJLE1BQWlCO0FBQzdCLFdBQU8sS0FBSyxPQUFPLElBQUk7QUFBQSxFQUN6QjtBQUFBO0FBQUE7QUFBQSxFQUlVLFVBQVUsS0FBZ0I7QUFDbEMsV0FBTyxlQUFlSixNQUFXLElBQUksS0FBSyxVQUFVLEtBQUssU0FBUyxHQUFHO0FBQUEsRUFDdkU7QUFBQSxFQUVVLEtBQUssT0FBWSxLQUFzQjtBQUMvQyxRQUFJLEVBQUUsaUJBQWlCLFFBQVMsUUFBTztBQUV2QyxRQUFJLGVBQWVBLE9BQVksZUFBZU8sU0FBYztBQUMxRCxZQUFNLE9BQU8sZUFBZVAsTUFBVyxJQUFJLEtBQUssU0FBUyxJQUFJO0FBQzdELFVBQUksU0FBUyxXQUFXLFNBQVMsVUFBVSxTQUFTLGNBQ2hELFNBQVMsY0FBYyxTQUFTLGNBQWUsUUFBTztBQUFBLElBQzVEO0FBQ0EsV0FBTyxNQUFNO0FBQUEsRUFDZjtBQUFBLEVBRVUsWUFBWSxRQUFhLEtBQWtCO0FBRW5ELFVBQU0sUUFBUSxVQUFVLElBQUksTUFBTSxJQUFJLE9BQU8sR0FBRyxJQUFJLFdBQVcsUUFBUSxHQUFHLEdBQUc7QUFDN0UsV0FBTyxpQkFBaUIsU0FBUyxFQUFFLFFBQVEsT0FBTyxLQUFLLFFBQUEsSUFBWSxFQUFFLFFBQWdCLElBQUE7QUFBQSxFQUN2RjtBQUFBLEVBRVUsY0FBYyxRQUFnQixPQUFPLE9BQU87QUFHcEQsVUFBTSxTQUFTLEtBQUssWUFBWSxJQUFJLE1BQU07QUFDMUMsUUFBSSxVQUFXLE9BQU8sQ0FBQyxhQUFhaEMsU0FBZSxLQUFNLFFBQU87QUFDaEUsVUFBTSxjQUFjLE1BQU0sY0FBYyxRQUFRLElBQUk7QUFDcEQsUUFBSSxLQUFLLFlBQVksUUFBUSxJQUFLLE1BQUssWUFBWSxPQUFPLEtBQUssWUFBWSxLQUFBLEVBQU8sS0FBQSxFQUFPLEtBQU07QUFDL0YsU0FBSyxZQUFZLElBQUksUUFBUSxXQUFXO0FBQ3hDLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFFTyxRQUFRLFFBQWdCLFFBQVEsS0FBSyxPQUFPLE1BQTZCcUcsVUFBb0M7QUFDbEgsVUFBTSxXQUFXLEtBQUs7QUFDdEIsU0FBSyxRQUFRO0FBQ2IsUUFBSTtBQUNGLFVBQUk7QUFDSixpQkFBVyxjQUFjLEtBQUssY0FBYyxRQUFRLFNBQVMsTUFBTSxHQUFHO0FBQ3BFLGlCQUFTLFNBQVMsY0FBYyxLQUFLLElBQUksVUFBVSxJQUFJLEtBQUssU0FBUyxVQUFVO0FBRS9FLFFBQUFBLFdBQVUsTUFBTTtBQUFBLE1BQ2xCO0FBQ0EsYUFBTztBQUFBLElBQ1QsVUFBQTtBQUNFLFdBQUssUUFBUTtBQUFBLElBQ2Y7QUFBQSxFQUNGO0FBQUEsRUFNTyxPQUFPLE1BQXlCO0FBQ3JDLFVBQU0zSCxRQUFPLEtBQUs7QUFDbEIsVUFBTSxTQUFTLEtBQUssYUFBYSxJQUFJLElBQUk7QUFDekMsUUFBSSxRQUFRLFNBQVNBLE1BQU0sUUFBTyxPQUFPLEtBQUssU0FBUyxPQUFPLFVBQVUsQ0FBQztBQUN6RSxRQUFJQSxNQUFLLFNBQVMsS0FBS0EsTUFBSyxXQUFXLElBQUksS0FBSyxpQkFBaUJBLE9BQU0sQ0FBQyxNQUFNQSxNQUFLLFNBQVMsR0FBRztBQUM3RixZQUFNLGNBQWMsS0FBSyxjQUFjQSxNQUFLLE1BQU0sR0FBRyxFQUFFLENBQUM7QUFDeEQsVUFBSSxZQUFZLFdBQVcsR0FBRztBQUM1QixhQUFLLGFBQWEsSUFBSSxNQUFNLEVBQUUsTUFBQUEsT0FBWSxZQUFZLFlBQVksQ0FBQyxHQUFHO0FBQ3RFLGVBQU8sT0FBTyxLQUFLLFNBQVMsWUFBWSxDQUFDLENBQUMsQ0FBQztBQUFBLE1BQzdDO0FBQUEsSUFDRjtBQUNBLFdBQU8sS0FBSyxvQkFBb0JBLEtBQUk7QUFBQSxFQUN0QztBQUNGO0FDamRPLE1BQWUsTUFBcUI7QUFJM0M7Z0JBVU8sTUFBTTRILGlCQUErQixNQUFjO0FBQUEsRUFNdEQsWUFBWSxNQUFjQyxhQUFxQkMsV0FBbUIsTUFBZSxPQUFlLEdBQUc7QUFDL0YsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssT0FBTztBQUNaLFNBQUssYUFBYUQ7QUFDbEIsU0FBSyxXQUFXQztBQUNoQixTQUFLLE9BQU87QUFDWixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRU8sT0FBVSxTQUFrQyxRQUFvQjtBQUNuRSxXQUFPLFFBQVEsa0JBQWtCLE1BQU0sTUFBTTtBQUFBLEVBQ2pEO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNKO0FBRU8sTUFBTSxrQkFBaUMsTUFBYztBQUFBLEVBSXhELFlBQVksTUFBYyxPQUFlLE9BQWUsR0FBRztBQUN2RCxVQUFBO0FBQ0EsU0FBSyxPQUFPO0FBQ1osU0FBSyxPQUFPO0FBQ1osU0FBSyxRQUFRO0FBQ2IsU0FBSyxPQUFPO0FBQUEsRUFDaEI7QUFBQSxFQUVPLE9BQVUsU0FBa0MsUUFBb0I7QUFDbkUsV0FBTyxRQUFRLG9CQUFvQixNQUFNLE1BQU07QUFBQSxFQUNuRDtBQUFBLEVBRU8sV0FBbUI7QUFDdEIsV0FBTztBQUFBLEVBQ1g7QUFDSjtBQUVPLE1BQU0sYUFBNEIsTUFBYztBQUFBLEVBR25ELFlBQVksT0FBZSxPQUFlLEdBQUc7QUFDekMsVUFBQTtBQUNBLFNBQUssT0FBTztBQUNaLFNBQUssUUFBUTtBQUNiLFNBQUssT0FBTztBQUFBLEVBQ2hCO0FBQUEsRUFFTyxPQUFVLFNBQWtDLFFBQW9CO0FBQ25FLFdBQU8sUUFBUSxlQUFlLE1BQU0sTUFBTTtBQUFBLEVBQzlDO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNKO0FBcUJPLE1BQU0sZ0JBQStCLE1BQWM7QUFBQSxFQUd0RCxZQUFZLE9BQWUsT0FBZSxHQUFHO0FBQ3pDLFVBQUE7QUFDQSxTQUFLLE9BQU87QUFDWixTQUFLLFFBQVE7QUFDYixTQUFLLE9BQU87QUFBQSxFQUNoQjtBQUFBLEVBRU8sT0FBVSxTQUFrQyxRQUFvQjtBQUNuRSxXQUFPLFFBQVEsa0JBQWtCLE1BQU0sTUFBTTtBQUFBLEVBQ2pEO0FBQUEsRUFFTyxXQUFtQjtBQUN0QixXQUFPO0FBQUEsRUFDWDtBQUNKO0FDN0dPLE1BQU0sZUFBZTtBQUFBLEVBT25CLE1BQU0sUUFBOEI7QUFDekMsU0FBSyxVQUFVO0FBQ2YsU0FBSyxPQUFPO0FBQ1osU0FBSyxNQUFNO0FBQ1gsU0FBSyxTQUFTO0FBQ2QsU0FBSyxRQUFRLENBQUE7QUFFYixhQUFTLE1BQU0sS0FBSyxLQUFLO0FBQ3pCLFNBQUssU0FBUztBQUNkLFdBQU8sS0FBSztBQUFBLEVBQ2Q7QUFDRjtBQUVBLFNBQVMsTUFBTSxRQUF3QjlILE9BQXVCO0FBQzVELE1BQUksQ0FBQyxNQUFNLFFBQVFBLEtBQUksRUFBRyxRQUFPO0FBQ2pDLFNBQU8sV0FBV0EsTUFBSztBQUN2QixTQUFPLE9BQU9BLE1BQUs7QUFDbkIsU0FBTztBQUNUO0FBRUEsU0FBUyxRQUFRLFFBQXdCLFNBQW1DO0FBQzFFLE1BQUksSUFBSSxNQUFNLEdBQUc7QUFDZixVQUFNLFFBQVErSCxnQkFBMkIsRUFBRSxVQUFVLG9CQUFvQixPQUFPLElBQUk7QUFBQSxFQUN0RjtBQUNBLE1BQUksT0FBTyxPQUFPLE9BQU8sT0FBTyxNQUFNLE1BQU07QUFDMUMsV0FBTyxRQUFRO0FBQ2YsV0FBTyxNQUFNO0FBQUEsRUFDZjtBQUNBLFNBQU87QUFDUCxTQUFPO0FBQ1Q7QUFFQSxTQUFTLE1BQU0sUUFBd0IvSCxPQUF1QjtBQUM1RCxTQUFPLE9BQU8sT0FBTyxXQUFXQSxPQUFNLE9BQU8sT0FBTztBQUN0RDtBQUVBLFNBQVMsSUFBSSxRQUFpQztBQUM1QyxTQUFPLE9BQU8sV0FBVyxPQUFPLE9BQU87QUFDekM7QUFFQSxTQUFTLE1BQU0sUUFBd0IsTUFBc0IsT0FBZ0IsQ0FBQSxHQUFXO0FBQ3RGLFFBQU0sSUFBSSxZQUFZLE1BQU0sTUFBTSxNQUFNO0FBQzFDO0FBRUEsU0FBUyxTQUFTLFFBQXdCLE9BQXFCLE1BQWU7QUFDNUUsU0FBTyxNQUFNO0FBQ1gsZUFBVyxNQUFNO0FBQ2pCLFFBQUksSUFBSSxNQUFNLEVBQUc7QUFDakIsUUFBSSxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQ3ZCLFVBQUksQ0FBQyxLQUFNLE9BQU0sUUFBUWdJLHNCQUFpQztBQUMxRCxVQUFJLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDdkIsbUJBQVcsTUFBTTtBQUNqQixZQUFJLE1BQU0sUUFBUSxHQUFHLEVBQUc7QUFBQSxNQUMxQjtBQUNBO0FBQUEsSUFDRjtBQUNBLFFBQUksTUFBTSxRQUFRLE1BQU0sRUFBRyxPQUFNLFFBQVEsS0FBSztBQUFBLGFBQ3JDLE1BQU0sUUFBUSxXQUFXLEtBQUssTUFBTSxRQUFRLFdBQVcsR0FBRztBQUNqRSxZQUFNLEtBQUssSUFBSUMsUUFBYSxNQUFNLFFBQVEsR0FBRyxFQUFFLEtBQUEsR0FBUSxPQUFPLElBQUksQ0FBQztBQUFBLElBQ3JFLFdBQVcsTUFBTSxRQUFRLEdBQUcsRUFBRyxPQUFNLEtBQUssUUFBUSxNQUFNLENBQUM7QUFBQSxRQUNwRCxNQUFLLFFBQVEsS0FBSztBQUFBLEVBQ3pCO0FBQ0EsTUFBSSxLQUFNLE9BQU0sUUFBUUMsc0JBQWlDLEVBQUUsTUFBWTtBQUN6RTtBQUVBLFNBQVMsUUFBUSxRQUFvQztBQUNuRCxRQUFNLE9BQU8sT0FBTztBQUNwQixRQUFNLE9BQU8sV0FBVyxRQUFRLEtBQUssR0FBRztBQUN4QyxNQUFJLENBQUMsTUFBTTtBQUNULFVBQU0sUUFBUUMsaUJBQTRCO0FBQUEsRUFDNUM7QUFFQSxRQUFNLFFBQVEsV0FBVyxNQUFNO0FBRS9CLFFBQU0sV0FBVyxNQUFNLFFBQVEsSUFBSTtBQUNuQyxRQUFNLE9BQU8sWUFBWSxnQkFBZ0IsU0FBUyxJQUFJO0FBQ3RELE1BQUksQ0FBQyxZQUFZLENBQUMsTUFBTSxRQUFRLEdBQUcsR0FBRztBQUNwQyxVQUFNLFFBQVFDLHdCQUFtQztBQUFBLEVBQ25EO0FBQ0EsUUFBTSxXQUF5QixDQUFBO0FBQy9CLE1BQUksQ0FBQyxLQUFNLFVBQVMsUUFBUSxVQUFVLElBQUk7QUFDMUMsU0FBTyxJQUFJQyxVQUFhLE1BQU0sT0FBTyxVQUFVLE1BQU0sSUFBSTtBQUMzRDtBQUVBLFNBQVMsV0FBVyxRQUEwQztBQUM1RCxRQUFNUixjQUErQixDQUFBO0FBQ3JDLFNBQU8sQ0FBQyxNQUFNLFFBQVEsR0FBRyxLQUFLLENBQUMsTUFBTSxRQUFRLElBQUksS0FBSyxDQUFDLElBQUksTUFBTSxHQUFHO0FBQ2xFLFVBQU0sT0FBTyxPQUFPO0FBQ3BCLFVBQU0sT0FBTyxXQUFXLFFBQVEsS0FBSyxLQUFLLElBQUk7QUFDOUMsUUFBSSxDQUFDLEtBQU0sT0FBTSxRQUFRUyxvQkFBK0I7QUFDeEQsUUFBSSxRQUFRO0FBQ1osUUFBSSxNQUFNLFFBQVEsR0FBRyxHQUFHO0FBQ3RCLGlCQUFXLE1BQU07QUFDakIsWUFBTSxRQUFRLE9BQU8sT0FBTyxPQUFPLE9BQU87QUFDMUMsVUFBSSxNQUFNLFFBQVEsR0FBRyxLQUFLLE1BQU0sUUFBUSxHQUFHLEVBQUcsU0FBUSxNQUFNLFFBQVEsS0FBSztBQUFBLFVBQ3BFLFNBQVEsV0FBVyxRQUFRLEtBQUssSUFBSTtBQUN6QyxpQkFBVyxNQUFNO0FBQUEsSUFDbkI7QUFDQVQsZ0JBQVcsS0FBSyxJQUFJVSxVQUFlLE1BQU0sZUFBZSxLQUFLLEdBQUcsSUFBSSxDQUFDO0FBQUEsRUFDdkU7QUFDQSxTQUFPVjtBQUNUO0FBRUEsU0FBUyxLQUFLLFFBQXdCLE9BQXFCO0FBQ3pELFFBQU0sUUFBUSxPQUFPO0FBQ3JCLFFBQU0sT0FBTyxPQUFPO0FBQ3BCLFNBQU8sQ0FBQyxJQUFJLE1BQU0sS0FBSyxDQUFDLE1BQU0sUUFBUSxHQUFHLEdBQUc7QUFDMUMsUUFBSSxNQUFNLFFBQVEsSUFBSSxHQUFHO0FBQ3ZCLFlBQU0sTUFBTSxpQkFBaUIsT0FBTyxRQUFRLE9BQU8sU0FBUyxNQUFNO0FBQ2xFLGFBQU8sT0FBTyxVQUFVLE1BQU0sV0FBVyxNQUFNO0FBQUEsSUFDakQsZUFBZSxNQUFNO0FBQUEsRUFDdkI7QUFDQSxRQUFNLE1BQU0sT0FBTyxPQUFPLE1BQU0sT0FBTyxPQUFPLE9BQU8sRUFBRSxLQUFBO0FBQ3ZELE1BQUksSUFBSyxPQUFNLEtBQUssSUFBSVcsS0FBVSxlQUFlLEdBQUcsR0FBRyxJQUFJLENBQUM7QUFDOUQ7QUFFQSxTQUFTLGVBQWV4SSxPQUFzQjtBQUM1QyxNQUFJLENBQUNBLE1BQUssU0FBUyxHQUFHLEVBQUcsUUFBT0E7QUFDaEMsU0FBT0EsTUFDSixRQUFRLFdBQVcsR0FBUSxFQUMzQixRQUFRLFNBQVMsR0FBRyxFQUNwQixRQUFRLFNBQVMsR0FBRyxFQUNwQixRQUFRLFdBQVcsR0FBRyxFQUN0QixRQUFRLFdBQVcsR0FBRyxFQUN0QixRQUFRLFVBQVUsR0FBRztBQUMxQjtBQUVBLFNBQVMsUUFBUSxRQUF3QjtBQUN2QyxTQUFRLFlBQWtDLFNBQVMsT0FBTyxPQUFPLE9BQU8sT0FBTyxDQUFDO0FBQ2xGO0FBRUEsU0FBUyxXQUFXLFFBQThCO0FBQ2hELFNBQU8sUUFBUSxNQUFNLEVBQUcsU0FBUSxNQUFNO0FBQ3hDO0FBTUEsU0FBUyxXQUFXLFdBQTJCLFNBQTZCO0FBQzFFLGFBQVcsTUFBTTtBQUNqQixRQUFNLFFBQVEsT0FBTztBQUNyQixTQUFPLENBQUMsUUFBUSxNQUFNLEdBQUc7QUFDdkIsVUFBTSxJQUFJLE9BQU8sT0FBTyxPQUFPLE9BQU87QUFDdEMsUUFBSSxNQUFNLE9BQU8sTUFBTSxRQUFRLENBQUMsS0FBTSxNQUFNLE9BQU8sTUFBTSxRQUFRLElBQUksRUFBSTtBQUN6RSxZQUFRLFFBQVEsT0FBTztBQUFBLEVBQ3pCO0FBQ0EsUUFBTSxPQUFPLE9BQU8sT0FBTyxNQUFNLE9BQU8sT0FBTyxPQUFPLEVBQUUsS0FBQTtBQUN4RCxhQUFXLE1BQU07QUFDakIsU0FBTztBQUNUO0FBRUEsU0FBUyxNQUFNLFFBQXdCLFNBQXlCO0FBQzlELFFBQU0sUUFBUSxPQUFPO0FBQ3JCLFNBQU8sQ0FBQyxNQUFNLFFBQVEsT0FBTyxFQUFHLFNBQVEsUUFBUSxPQUFPO0FBQ3ZELFNBQU8sT0FBTyxPQUFPLE1BQU0sT0FBTyxPQUFPLFVBQVUsUUFBUSxNQUFNO0FBQ25FO0FDbEtBLElBQUl5STtBQUVHLFNBQVMsY0FBY3JELFFBQWdCO0FBQzVDcUQsY0FBVSxJQUFJckQsUUFBTyxJQUFJO0FBQzNCO0FBRU8sU0FBUyxRQUFRLE9BQThCLE9BQTZCLFNBQXFCO0FBQ3RHLE1BQUlxRCxtQkFBaUIsUUFBQTtBQUNyQkEsbUNBQWUsSUFBQTtBQUNmLE1BQUk7QUFBRSxVQUFNLE9BQU87QUFBQSxFQUFHLFNBQ2ZyRCxRQUFPO0FBQ1osVUFBTSxTQUFTcUQsV0FBUyxJQUFJckQsTUFBSztBQUVqQ3FELGlCQUFXO0FBQ1gsUUFBSSxXQUFXLEtBQU0sYUFBWXJELFFBQU8sT0FBTyxVQUFVLEtBQUs7QUFDOUQ7QUFBQSxFQUNGO0FBQ0FxRCxlQUFXO0FBQ2I7QUFFTyxTQUFTLGlCQUFvQixPQUFrQixJQUFhO0FBQ2pFLFNBQU8sTUFBTTtBQUNYLFFBQUk7QUFBRSxhQUFPLEdBQUE7QUFBQSxJQUFNLFNBQ1pyRCxRQUFPO0FBQ1osVUFBSXFELGNBQVksQ0FBQ0EsV0FBUyxJQUFJckQsTUFBSyxFQUFHcUQsWUFBUyxJQUFJckQsUUFBTyxLQUFLO0FBQy9ELFlBQU1BO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFDRjtBQzFCQSxNQUFNLFFBQVc7QUFBQSxFQUFqQixjQUFBO0FBQ0UsU0FBQSxhQUFhLElBQUksZ0JBQUE7QUFBQSxFQUFnQjtBQUFBLEVBR2pDLFFBQVE7QUFDTixTQUFLLFNBQVM7QUFDZCxlQUFXLEtBQUssVUFBVTtBQUMxQixTQUFLLGFBQWE7QUFBQSxFQUNwQjtBQUFBLEVBRUEsTUFBTSxPQUFPLFNBQTZCO0FBQ3hDLFFBQUk7QUFDSixRQUFJO0FBQUUsZUFBUyxFQUFFLE9BQU8sTUFBTSxRQUFBO0FBQUEsSUFBVyxTQUNsQ0EsUUFBTztBQUFFLGVBQVMsRUFBRSxPQUFBQSxPQUFBO0FBQUEsSUFBZ0I7QUFDM0MsU0FBSyxTQUFTLE1BQU07QUFDcEIsU0FBSyxTQUFTO0FBQUEsRUFDaEI7QUFDRjtBQUdPLFNBQVMsU0FBWSxNQUFrRCxTQUF5QjtBQUNyRyxTQUFPLGVBQWUsTUFBTSxPQUFPO0FBQ3JDO0FBRU8sU0FBUyxlQUNkLE1BQWtELFNBQXlCLE9BQzNFO0FBQ0EsTUFBSSxRQUFRLFNBQVM7QUFDckIsUUFBTSxXQUFXLE9BQU8sQ0FBQztBQUN6QixNQUFJc0QsWUFBVztBQUNmLFFBQU0sUUFBUSxPQUF5RCxFQUFFLFNBQVMsT0FBTztBQUN6RixNQUFJO0FBQ0osUUFBTSxTQUFTLENBQUMsU0FBNkIsUUFBUSxPQUFPLFdBQVcsTUFBTTtBQUFFLFVBQU0sUUFBUTtBQUFBLEVBQU0sQ0FBQztBQUNwRyxRQUFNLFNBQVMsTUFBTSxVQUFVLE1BQU07QUFDbkMsVUFBTSxVQUFVO0FBQ2hCLGFBQVMsTUFBQTtBQUNULFFBQUksWUFBWSxXQUFXLE1BQU0sS0FBQSxFQUFPLFFBQVMsUUFBTyxFQUFFLE9BQU8sTUFBTSxLQUFBLEVBQU8sT0FBTyxTQUFTLE9BQU87QUFBQSxFQUN2RyxDQUFDO0FBQ0QsUUFBTSxPQUFPLFFBQVEsTUFBTTtBQUN6QixTQUFLLFNBQVM7QUFDZCxVQUFNLFFBQVE7QUFHZCxRQUFJLE1BQU8sV0FBVSxNQUFNLE1BQU0sT0FBTztBQUN4QyxRQUFJQSxVQUFVO0FBQ2QsVUFBTSxVQUFVLFVBQVUsSUFBSSxRQUFBO0FBQzlCLFVBQU0sV0FBVyxNQUFNLEtBQUEsRUFBTztBQUM5QixXQUFPLEVBQUUsT0FBTyxVQUFVLFNBQVMsTUFBTTtBQUN6QyxRQUFJLENBQUMsUUFBUSxXQUFZO0FBQ3pCLFlBQVEsU0FBUyxDQUFBLFdBQVUsT0FBTyxFQUFFLE9BQU8sVUFBVSxHQUFHLFFBQVEsU0FBUyxNQUFBLENBQU87QUFDaEYsUUFBSTtBQUNGLFdBQUssUUFBUSxPQUFPLEtBQUssUUFBUSxXQUFXLE1BQU0sQ0FBQztBQUFBLElBQ3JELFNBQVN0RCxRQUFPO0FBQ2QsY0FBUSxTQUFTLEVBQUUsT0FBQUEsUUFBYztBQUFBLElBQ25DO0FBQUEsRUFDRixHQUFHLEtBQUs7QUFDUixRQUFNLFVBQVUsTUFBTTtBQUNwQixJQUFBc0QsWUFBVztBQUNYLFdBQU8sb0JBQW9CLFNBQVMsT0FBTztBQUMzQyxTQUFBO0FBQ0EsV0FBQTtBQUVBLFdBQU8sUUFBUSxRQUFRO0FBQUEsRUFDekI7QUFDQSxVQUFRLE9BQU8sT0FBTztBQUN0QixRQUFNLFVBQVUsTUFBTTtBQUFFLGFBQVMsUUFBUSxTQUFTLEtBQUEsSUFBUztBQUFBLEVBQUc7QUFDOUQsU0FBTztBQUFBLElBQ0wsSUFBSSxRQUFRO0FBQUUsYUFBTyxNQUFNLE1BQU07QUFBQSxJQUFPO0FBQUEsSUFDeEMsSUFBSSxVQUFVO0FBQUUsYUFBTyxNQUFNLE1BQU07QUFBQSxJQUFTO0FBQUEsSUFDNUMsSUFBSSxRQUFRO0FBQUUsYUFBTyxNQUFNLE1BQU07QUFBQSxJQUFPO0FBQUEsSUFDeEM7QUFBQSxJQUFnQjtBQUFBLElBQWtCLE9BQU87QUFBQSxJQUFTO0FBQUEsRUFBQTtBQUV0RDtBQ3ZFQSxTQUFTLGNBQWMsT0FBa0J0RCxRQUFnQjtBQUN2RCxZQUFVLE1BQU0sWUFBWUEsUUFBTyxXQUFXLEtBQUssQ0FBQztBQUN0RDtBQUlBLFNBQVMsY0FBc0MsT0FBa0IsSUFBZ0M7QUFDL0YsUUFBTSxTQUFTLGNBQWMsS0FBSyxNQUFNLEtBQUs7QUFDN0MsU0FBTyxJQUFJLFNBQWU7QUFDeEIsUUFBSTtBQUNGLFlBQU0sU0FBUyxHQUFHLEdBQUcsSUFBSTtBQUN6QixVQUFJLE9BQVEsV0FBVSxNQUFNLGNBQWMsUUFBUSxPQUFPLE1BQU0sQ0FBQztBQUFBLElBQ2xFLFNBQVNBLFFBQU87QUFDZCxvQkFBY0EsTUFBSztBQUNuQixhQUFPQSxNQUFLO0FBQUEsSUFDZDtBQUFBLEVBQ0Y7QUFDRjtBQUlBLFNBQVMsU0FBUyxPQUFrQjtBQUNsQyxRQUFNLE9BQU8sTUFBTTtBQUNuQixNQUFJLFVBQVUsSUFBSSxJQUFJLE1BQU0sT0FBTztBQUNqQyxjQUFVLElBQUksTUFBTSxJQUFJO0FBQ3hCLGVBQVcsT0FBTyxPQUFPLEtBQUssSUFBSSxHQUFHO0FBQ25DLFlBQU0sT0FBTyxPQUFPLEtBQUssR0FBRyxDQUFDO0FBQzdCLGFBQU8sZUFBZSxNQUFNLEtBQUs7QUFBQSxRQUMvQixLQUFLLE1BQU0sS0FBSztBQUFBLFFBQ2hCLEtBQUssQ0FBQSxVQUFTO0FBQUUsZUFBSyxRQUFRO0FBQUEsUUFBTztBQUFBLE1BQUEsQ0FDckM7QUFBQSxJQUNIO0FBQUEsRUFDRjtBQUNBLFNBQU8sTUFBTTtBQUNmO0FBU08sTUFBTSxVQUFtRTtBQUFBLEVBUTlFLFlBQVksT0FBOEI7QUFDeEMsU0FBSyxtQkFBbUIsT0FBTyxvQkFBb0IsSUFBSSxnQkFBQTtBQUN2RCxTQUFLLE9BQU8sT0FBTyxRQUFRLENBQUE7QUFDM0IsUUFBSSxPQUFPLEtBQUs7QUFDZCxXQUFLLE1BQU0sTUFBTTtBQUNqQixZQUFNLFFBQVMsS0FBSyxZQUFvQjtBQUN4QyxVQUFJLFVBQVUsVUFBYSxLQUFLLGVBQWUsUUFBUyxTQUFRLFVBQVUsYUFBYSxLQUFLLEtBQUssS0FBSyxnQkFBZ0IsS0FBSztBQUFBLElBQzdIO0FBQ0EsUUFBSSxPQUFPLFlBQVk7QUFDckIsV0FBSyxhQUFhLE1BQU07QUFBQSxJQUMxQjtBQUFBLEVBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLEVBTUEsT0FBTyxJQUFzQjtBQUMzQnVELFdBQVUsY0FBYyxNQUFNLEVBQUUsR0FBRyxTQUFTLElBQUksQ0FBQztBQUFBLEVBQ25EO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxFQU1BLE1BQVMsS0FBZ0IsSUFBc0I7QUFDN0MsUUFBSSxTQUFTLGNBQWMsTUFBTSxFQUFFLEdBQUcsS0FBSyxnQkFBZ0I7QUFBQSxFQUM3RDtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsRUFNQSxTQUFZLElBQXdCO0FBQ2xDLFdBQU9DLFNBQVksaUJBQWlCLE1BQU0sRUFBRSxHQUFHLFNBQVMsSUFBSSxDQUFDO0FBQUEsRUFDL0Q7QUFBQSxFQUVBLFNBQVksTUFBa0Q7QUFDNUQsV0FBTyxlQUFlLE1BQU0sU0FBUyxJQUFJLEdBQUcsSUFBSTtBQUFBLEVBQ2xEO0FBQUEsRUFFQSxVQUFVO0FBQUEsRUFBRTtBQUFBLEVBQ1osV0FBVztBQUFBLEVBQUU7QUFBQSxFQUNiLFlBQVk7QUFBQSxFQUFFO0FBQUEsRUFDZCxZQUFZO0FBQUEsRUFBRTtBQUFBLEVBR2QsU0FBUztBQUNQLFNBQUssVUFBQTtBQUFBLEVBQ1A7QUFDRjtBQ3RHTyxNQUFNLDZCQUFhLFFBQUE7QUFVMUIsTUFBTSxPQUF1Qix1QkFBTyxJQUFJLGlCQUFpQjtBQUN6RCxNQUFNLGtDQUFrQyxVQUFVO0FBTzNDLFNBQVMsWUFBWSxNQUEyQjtBQUNyRCxNQUFJLFNBQVMsSUFBSSxNQUFNLE9BQVEsUUFBTztBQUN0QyxNQUFJLENBQUMsS0FBSyxJQUFJLEdBQUc7QUFHZixRQUFJLEtBQUssbUJBQW1CLFFBQVEsTUFBTSxRQUFRLEtBQUssY0FBYyxLQUFLLEtBQUssaUJBQWlCLFFBQVEsS0FBTSxRQUFPO0FBQ3JILFNBQUssSUFBSSxJQUFJLENBQUE7QUFDYixRQUFJLENBQUMsS0FBSyxlQUFnQixNQUFLLGlCQUFpQixDQUFDLE1BQU0sWUFBWSxJQUFJLENBQUM7QUFBQSxFQUMxRTtBQUNBLFNBQU8sS0FBSyxJQUFJO0FBQ2xCO0FBR0EsU0FBUyxPQUE2QixLQUFRO0FBQzVDLE1BQUk7QUFDSixTQUFPLENBQUMsVUFBeUIsY0FBUSxXQUFXLEtBQUssV0FBVyxHQUFHLEVBQUUsTUFBSyxLQUFLLElBQUk7QUFDekY7QUFFTyxNQUFNLHFDQUFxQyxhQUFhO0FBQ3hELE1BQU0sb0NBQW9DLFlBQVk7QUFDdEQsTUFBTSxvQ0FBb0MsWUFBWTtBQUM3RCxNQUFNLG1DQUFtQyxXQUFXO0FBQ3BELE1BQU0seUNBQXlDLGlCQUFpQjtBQUN6RCxNQUFNLG9DQUFvQyxZQUFZO0FBRXRELFNBQVMsWUFBWSxNQUFpQixNQUFlO0FBRTFELFFBQU1DLFlBQVcsWUFBWSxJQUFJO0FBQ2pDLFFBQU1DLFdBQVVELFVBQVM7QUFDekIsTUFBSUMsYUFBWSxLQUFNLFFBQU8sS0FBQTtBQUM3QixNQUFJQSxTQUFTLENBQUFBLFNBQVEsS0FBSyxJQUFJO0FBQUEsTUFDekIsQ0FBQUQsVUFBUyxpQkFBaUIsQ0FBQyxJQUFJO0FBQ3RDO0FBRU8sU0FBUyxZQUFZLE1BQWlCQSxZQUFXLFlBQVksSUFBSSxHQUFHO0FBQ3pFLE1BQUlBLFVBQVMsbUJBQW1CQSxVQUFTLGdCQUFnQjtBQUN2RCxZQUFRQSxVQUFTLGlCQUFpQixVQUFVLE1BQU0sZ0JBQWdCLE1BQU1BLFNBQVEsQ0FBQztBQUFBLEVBQ25GLE1BQU8saUJBQWdCLE1BQU1BLFNBQVE7QUFDdkM7QUFFQSxTQUFTLGdCQUFnQixNQUFpQkEsV0FBb0I7QUFDNUQsRUFBQUEsVUFBUyxpQkFBQTtBQUNULEVBQUFBLFVBQVMsZ0JBQWdCLFFBQVEsQ0FBQSxTQUFRLEtBQUssT0FBTztBQUNyRCxNQUFJLENBQUMsT0FBTyxJQUFJLElBQUksRUFBRyxpQkFBZ0IsV0FBVyxJQUFJLENBQUM7QUFDekQ7QUFFTyxTQUFTLGdCQUFnQixPQUF5QixLQUFZO0FBQ25FLFNBQU8sU0FBUyxVQUFVLEtBQUs7QUFHN0IsVUFBTUEsWUFBVyxZQUFZLEtBQUs7QUFDbEMsVUFBTSxPQUFPLFlBQVlBLFVBQVMsY0FBYyxLQUFLO0FBQ3JELGdCQUFZLE9BQU9BLFNBQVE7QUFDM0IsWUFBUTtBQUFBLEVBQ1Y7QUFDRjtBQUVPLFNBQVMsZ0JBQWdCLE1BQWlCQSxZQUFXLFlBQVksSUFBSSxHQUFHO0FBQzdFLFFBQU0sV0FBV0EsVUFBUztBQUMxQixNQUFJLENBQUMsU0FBVTtBQUNmLFNBQU9BLFVBQVM7QUFDaEIsV0FBUyxVQUFVO0FBQ25CLE1BQUk7QUFDRixZQUFRLFVBQVUsV0FBVztBQUFBLEVBQy9CLFVBQUE7QUFDRSxlQUFXLFNBQVMsZ0JBQWdCO0FBQUEsRUFDdEM7QUFDRjtBQUdPLFNBQVMsT0FBTyxNQUFZLFVBQWlCO0FBQ2xELFFBQU0sU0FBUyxXQUFXLElBQUk7QUFDOUIsTUFBSSxXQUFXLGFBQWEsVUFBYSxXQUFXLGdCQUFnQixVQUFVLFlBQVksS0FBSyxRQUFRLElBQUk7QUFDN0c7QUFFTyxTQUFTLFdBQVcsTUFBWTtBQUNyQyxjQUFZLElBQUk7QUFDaEIsU0FBTyxJQUFJO0FBQ2I7QUFJTyxNQUFNLFdBQW1CLENBQUE7QUFJaEMsU0FBUyxVQUFVLE9BQW9CLE9BQTZCO0FBQ2xFLFdBQVMsSUFBSSxNQUFNLFFBQVEsV0FBVSxLQUFLLE1BQU0sRUFBRSxDQUFDLENBQUM7QUFDdEQ7QUFFTyxTQUFTLGFBQWEsT0FBNkI7QUFDeEQsUUFBTSxRQUFRLFNBQVM7QUFDdkIsUUFBTSxRQUFxQixDQUFBO0FBQzNCLFlBQVUsT0FBTyxLQUFLO0FBQ3RCLE1BQUk7QUFDRixXQUFPLE1BQU0sUUFBUTtBQUNuQixZQUFNLE9BQU8sTUFBTSxJQUFBO0FBQ25CLGVBQVMsS0FBSyxJQUFJO0FBQ2xCLFlBQU1BLFlBQVcsWUFBWSxJQUFJO0FBQ2pDLFlBQU1DLFdBQVVELFVBQVM7QUFHekIsVUFBSUMsYUFBWSxRQUFRLEtBQUssbUJBQW1CLE9BQVc7QUFDM0QsTUFBQUQsVUFBUyxpQkFBaUI7QUFFMUIsVUFBSUEsY0FBYSxLQUFNLFNBQVEsSUFBSSxNQUFNLGtCQUFrQixJQUFJO0FBRy9ELGVBQVMsUUFBUSxVQUFVLElBQUksR0FBRyxPQUFPLFFBQVEsZ0JBQWdCLEtBQUssRUFBRyxPQUFNLEtBQUssS0FBSztBQUN6RixzQkFBZ0IsTUFBTUEsU0FBUTtBQUM5QixVQUFJQyxTQUFTLFlBQVcsUUFBUUEsU0FBUyxNQUFBO0FBQ3pDLFVBQUlELFVBQVMsZUFBZ0IsUUFBT0EsVUFBUztBQUM3QyxVQUFJQSxVQUFTLFdBQVksUUFBT0EsVUFBUztBQUFBLElBQzNDO0FBQUEsRUFDRixVQUFBO0FBQ0UsYUFBUyxTQUFTO0FBQUEsRUFDcEI7QUFDRjtBQUVPLFNBQVMsZ0JBQWdCLFdBQW9CO0FBQ2xELGVBQWEsV0FBVyxTQUFTLENBQUM7QUFDcEM7QUFFTyxTQUFTLFlBQVksTUFBaUI7QUFDM0MsZUFBYSxDQUFDLElBQUksQ0FBQztBQUNyQjtBQUdPLFNBQVMsY0FBYyxNQUFZO0FBQ3hDLFNBQVEsYUFBYSxPQUFPLFFBQVEsWUFBWTtBQUdsRDtBQUVPLFNBQVMsZ0JBQWdCLGNBQXVCLE9BQWU7QUFDcEUsZ0JBQWMsU0FBUyxFQUFFLGdCQUFnQixNQUFNLFdBQVcsS0FBSztBQUNqRTtBQzdKQSxNQUFNLDRCQUFZLElBQUE7QUFDbEIsTUFBTSxvQkFBNEIsQ0FBQTtBQUMzQixJQUFJO0FBQ1gsSUFBSTtBQUNKLElBQUk7QUFDSixJQUFJLGNBQWM7QUFDWCxJQUFJLFlBQTJCO0FBRXRDLFNBQVMsUUFBUTtBQUdmLFFBQU0sNkJBQWEsSUFBQTtBQUNuQixhQUFXLENBQUMsVUFBVSxLQUFLLEtBQUssT0FBTztBQUNyQyxVQUFNLE9BQU8sUUFBUTtBQUNyQixVQUFNLFNBQVMsT0FBTyxJQUFJLFFBQVEsS0FBSyxLQUFLO0FBQzVDLFdBQU8sSUFBSSxVQUFVLEtBQUs7QUFDMUIsUUFBSSxRQUFRLEtBQUs7QUFDZixVQUFJLFVBQVUsSUFBSyxhQUFZLElBQUksTUFBTSwyQ0FBMkMsR0FBRyxVQUFVLFFBQVE7QUFDekc7QUFBQSxJQUNGO0FBQ0EsUUFBSTtBQUNGLFVBQUksU0FBUyxrQkFBa0IsT0FBTyxRQUFTO0FBQy9DLGlCQUFXO0FBQ1gscUJBQWU7QUFDZixjQUFRLFVBQVUsV0FBVztBQUM3QixpQkFBVyxDQUFDLFNBQVMsSUFBSSxLQUFLLE9BQU87QUFDbkMsWUFBSSxTQUFTLGtCQUFrQixPQUFPLFFBQVM7QUFHL0MsY0FBTSxJQUFJLFNBQVMsSUFBSTtBQUN2QixnQkFBUSxVQUFVLElBQUk7QUFBQSxNQUN4QjtBQUdBLGlCQUFXO0FBQ1gsVUFBSSxTQUFTO0FBQ1gsbUJBQVcsUUFBUSxRQUFRLFVBQVU7QUFDbkMsY0FBSSxTQUFTLGtCQUFrQixPQUFPLFFBQVM7QUFDL0Msa0JBQVEsVUFBVSxJQUFJO0FBQUEsUUFDeEI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxDQUFDLFNBQVMsa0JBQWtCLE9BQU8sUUFBUyxTQUFRLFVBQVUsVUFBVTtBQUFBLElBQzlFLFNBQVN6RCxRQUFPO0FBRWQsa0JBQVlBLFFBQU8sVUFBVSxRQUFRO0FBQUEsSUFDdkMsVUFBQTtBQUNFLGdCQUFVO0FBQ1YsaUJBQVc7QUFDWCxxQkFBZTtBQUFBLElBQ2pCO0FBQUEsRUFDRjtBQUNBLGdCQUFjO0FBRWQsYUFBVyxNQUFNLGtCQUFrQixPQUFPLENBQUMsRUFBRyxTQUFRLFFBQVcsRUFBRTtBQUNyRTtBQUVBLFNBQVMsV0FBVztBQUNsQixNQUFJLFlBQWE7QUFDakIsZ0JBQWM7QUFDZCxpQkFBZSxLQUFLO0FBQ3RCO0FBRU8sU0FBUyxZQUFZLFVBQXFCLE1BQVksU0FBa0I7QUFFN0UsTUFBSSxhQUFhLENBQUMsVUFBVTtBQUMxQixTQUFBO0FBR0E7QUFBQSxFQUNGO0FBR0EsTUFBSSxXQUFXLGFBQWEsWUFBWSxhQUFhLElBQUksT0FBTyxNQUFNLE1BQU07QUFDMUUsaUJBQWEsSUFBSSxTQUFTLElBQUk7QUFDOUI7QUFBQSxFQUNGO0FBQ0EsTUFBSUMsV0FBVSxNQUFNLElBQUksUUFBUTtBQUNoQyxNQUFJLENBQUNBLFNBQVMsT0FBTSxJQUFJLFVBQVVBLFdBQVUsb0JBQUksS0FBSztBQUNyRCxFQUFBQSxTQUFRLElBQUksV0FBVyxDQUFBLEdBQUksSUFBSTtBQUUvQixXQUFBO0FBQ0Y7QUFJTyxTQUFTLFlBQVksVUFBcUIsS0FBYSxNQUFZO0FBQ3hFLE1BQUksVUFBVyxNQUFBO0FBQUEsV0FDTixhQUFhLFNBQVUsRUFBQywwQ0FBZ0IsUUFBTyxJQUFJLEtBQUssSUFBSTtBQUFBLE1BQ2hFLGFBQVksVUFBVSxNQUFNLFlBQVksVUFBVSxLQUFLLElBQUksR0FBRyxHQUFHO0FBQ3hFO0FBRU8sU0FBUyxVQUFVLFVBQXFCLFNBQWlCO0FBRTlELFNBQU8sQ0FBQyxFQUFFLGNBQWMsSUFBSSxPQUFPLEtBQUssTUFBTSxJQUFJLFFBQVEsR0FBRyxJQUFJLE9BQU87QUFDMUU7QUFJTyxTQUFTLFFBQVEsSUFBZ0IsUUFBdUIsSUFBSTtBQUNqRSxRQUFNLE9BQU87QUFDYixjQUFZO0FBQ1osTUFBSTtBQUFFLE9BQUE7QUFBQSxFQUFNLFVBQUE7QUFBWSxnQkFBWTtBQUFBLEVBQU07QUFDNUM7QUFPTyxTQUFTLFNBQVMsSUFBaUM7QUFDeEQsTUFBSSxDQUFDLEdBQUksUUFBTyxJQUFJLFFBQWMsQ0FBQSxZQUFXLFNBQVMsT0FBTyxDQUFDO0FBQzlELG9CQUFrQixLQUFLLEVBQUU7QUFDekIsV0FBQTtBQUNGO0FDbEhBLE1BQU0sOEJBQWMsUUFBQTtBQUViLFNBQVMsWUFBWTBELFVBQWU7QUFDekMsVUFBUSxJQUFJQSxRQUFPLElBQUE7QUFDckI7QUFFTyxTQUFTLGFBQWFBLFVBQWtCLE9BQWtCO0FBQy9ELE1BQUlBLG9CQUFtQixpQkFBa0IsYUFBWUEsUUFBTztBQUFBLE1BQ3ZELGdCQUFlQSxVQUFTLEtBQUs7QUFDcEM7QUFFTyxTQUFTLGFBQWFBLFVBQWUsTUFBa0IsV0FBVyxPQUFPO0FBQzlFLE1BQUksWUFBWSxRQUFRLElBQUlBLFFBQU8sRUFBRztBQUN0QyxVQUFRLElBQUlBLFVBQVMsSUFBSTtBQUN6QixjQUFZQSxVQUFTLE1BQU0sUUFBUSxPQUFPQSxRQUFPLENBQUM7QUFDcEQ7QUFJTyxNQUFNLGdDQUFnQixRQUFBO0FBSXRCLFNBQVMsZUFBZSxRQUFjLFVBQXNCO0FBQ2pFLE1BQUksQ0FBQyxVQUFVLElBQUksTUFBTSxLQUFNLFlBQVksVUFBWTtBQUN2RCxRQUFNLFNBQVMsUUFBUSxVQUFVLFFBQVEsS0FBSyxRQUFRLFFBQVE7QUFDOUQsTUFBSSxDQUFDLFNBQVUsYUFBWSxNQUFNO0FBQUEsV0FDeEIsUUFBUSxJQUFJLE1BQU0sRUFBRyxhQUFZLFVBQVUsUUFBUSxNQUFNLFlBQVksTUFBTSxDQUFDO0FBQ3ZGO0FBRU8sU0FBUyxhQUFhQSxVQUFxRSxPQUFnQjtBQUNoSCxNQUFJQSxvQkFBbUIscUJBQXFCQSxTQUFRLFlBQVksTUFBTSxRQUFRLEtBQUssR0FBRztBQUNwRixVQUFNLFdBQVcsSUFBSSxJQUFJLEtBQUs7QUFDOUIsZUFBVyxVQUFVLE1BQU0sS0FBS0EsU0FBUSxPQUFPLEVBQUcsUUFBTyxXQUFXLFNBQVMsSUFBSSxPQUFPLEtBQUs7QUFBQSxFQUMvRixPQUFPO0FBQ0wsVUFBTSxPQUFPLE9BQU8sU0FBUyxFQUFFO0FBQy9CLFFBQUlBLFNBQVEsU0FBUyxVQUFVLEtBQU07QUFDckMsUUFBSUEsb0JBQW1CLHFCQUFxQkEsU0FBUSxVQUFVLGVBQWMsUUFBUTtBQUFBLEVBQ3RGO0FBQ0Y7QUFFTyxTQUFTLFlBQVlBLFVBQWUsTUFBcUJwQixVQUF5QztBQUN2RyxRQUFNLFFBQVFvQixvQkFBbUI7QUFDakMsUUFBTSxTQUFTQSxvQkFBbUI7QUFDbEMsTUFBSyxDQUFDLFNBQVMsQ0FBQyxVQUFVLEVBQUVBLG9CQUFtQix3QkFBeUJBLFNBQVEsU0FBUyxRQUFRO0FBQy9GLFVBQU0sSUFBSSxNQUFNLHFEQUFxRDtBQUFBLEVBQ3ZFO0FBQ0EsTUFBSTtBQUNKLE1BQUksWUFBWTtBQUNoQixNQUFJO0FBQ0osUUFBTSxPQUFPLENBQUMsVUFBbUI7QUFDL0IsUUFBSSxTQUFTQSxTQUFRLFNBQVMsV0FBWSxDQUFBQSxTQUFRLFVBQVUsQ0FBQyxDQUFDO0FBQUEsYUFDckQsU0FBU0EsU0FBUSxTQUFTLGtCQUFpQixVQUFVQSxTQUFRLFVBQVUsT0FBTyxLQUFLO0FBQUEsYUFDbkYsQ0FBQyxVQUFXLGNBQWFBLFVBQVMsVUFBVUEsU0FBUSxZQUFZLENBQUMsTUFBTSxRQUFRLEtBQUssSUFBSSxDQUFBLElBQUssS0FBSztBQUFBLEVBQzdHO0FBQ0EsY0FBWUEsVUFBU3BCLFNBQVEsTUFBTTtBQUVqQyxhQUFTO0FBQ1QsVUFBTSxPQUFPLEtBQUE7QUFDYixRQUFJLEVBQUUsZ0JBQWdCLFdBQVcsQ0FBQyxLQUFLLFVBQVU7QUFDL0MsWUFBTSxJQUFJLE1BQU0seUVBQTJFO0FBQUEsSUFDN0Y7QUFDQSxhQUFTO0FBQ1QsU0FBSyxPQUFPLEtBQUs7QUFBQSxFQUNuQixDQUFDLENBQUM7QUFDRixNQUFJLFVBQVcsU0FBU29CLFNBQVEsU0FBUyxTQUFVO0FBQ2pELGlCQUFhQSxVQUFTLE1BQU07QUFBRSxVQUFJLE9BQVEsTUFBSyxPQUFPLEtBQUEsQ0FBTTtBQUFBLElBQUcsQ0FBQztBQUFBLEVBQ2xFO0FBQ0EsUUFBTSxTQUFTLENBQUMsVUFBaUI7QUFDL0IsUUFBSSxNQUFNLFNBQVMsb0JBQW9CO0FBQ3JDLGtCQUFZO0FBQ1osZ0JBQVU7QUFBQSxJQUNaO0FBQ0EsUUFBSSxNQUFNLFNBQVMsa0JBQWtCO0FBQ25DLGtCQUFZO0FBQ1osWUFBTSxVQUFVLFlBQVk7QUFDNUIsZ0JBQVU7QUFDVixVQUFJLFdBQVcsT0FBUSxRQUFPLEtBQUssT0FBTyxNQUFNO0FBQUEsSUFDbEQ7QUFDQSxRQUFJLENBQUMsVUFBVSxhQUFjLE1BQXFCLFlBQWE7QUFDL0QsUUFBSSxTQUFTQSxTQUFRLFNBQVMsV0FBVyxDQUFDQSxTQUFRLFFBQVM7QUFDM0QsUUFBSSxTQUFTQSxTQUFRLFNBQVMsV0FBWSxRQUFPLFFBQVFBLFNBQVE7QUFBQSxhQUN4RCxTQUFTLENBQUMsVUFBVSxPQUFPLEVBQUUsU0FBU0EsU0FBUSxJQUFJLEVBQUcsUUFBTyxRQUFRQSxTQUFRLFVBQVUsS0FBSyxPQUFPLE9BQU9BLFNBQVEsS0FBSztBQUFBLGFBQ3RILFVBQVVBLFNBQVEsU0FBVSxRQUFPLFFBQVEsTUFBTSxLQUFLQSxTQUFRLGlCQUFpQixDQUFBLFdBQVUsT0FBTyxLQUFLO0FBQUEsUUFDekcsUUFBTyxRQUFRQSxTQUFRO0FBQUEsRUFDOUI7QUFDQSxRQUFNLFNBQVMsVUFBVyxTQUFTLENBQUMsWUFBWSxPQUFPLEVBQUUsU0FBU0EsU0FBUSxJQUFJLElBQzFFLENBQUMsUUFBUSxJQUFJLENBQUMsU0FBUyxvQkFBb0IsZ0JBQWdCO0FBQy9ELGFBQVcsUUFBUSxRQUFRO0FBQ3pCLElBQUFBLFNBQVEsaUJBQWlCLE1BQU0sTUFBTTtBQUNyQyxnQkFBWUEsVUFBUyxNQUFNQSxTQUFRLG9CQUFvQixNQUFNLE1BQU0sQ0FBQztBQUFBLEVBQ3RFO0FBQ0Y7QUMzRk8sU0FBUyxNQUFNLFdBQXNCO0FBQzFDLE1BQUksU0FBUyxTQUFTLFNBQVMsRUFBRztBQUNsQyxNQUFJLFVBQVUsbUJBQW1CLEtBQU0sUUFBTyxVQUFVO0FBQ3hELFFBQU1GLFlBQVcsWUFBWSxTQUFTO0FBQ3RDLE1BQUlBLFVBQVMsbUJBQW1CLEtBQU0sUUFBT0EsVUFBUztBQUN0RCxRQUFNLFFBQVEsQ0FBQTtBQUNkLFNBQU8sSUFBSSxXQUFXLEtBQUs7QUFDM0IsU0FBTztBQUNUO0FBSU8sU0FBUyxNQUFNLFVBQWtDLFdBQW9CMUQsU0FBc0IsVUFBVSxPQUFPO0FBQ2pILFFBQU0sUUFBUSxPQUFPLElBQUksU0FBUztBQUNsQyxRQUFNLFFBQVEsTUFBTSxPQUFPLElBQUksU0FBUyxNQUFNLFNBQVMsQ0FBQ0EsU0FBUTtBQUNoRSxNQUFJLHlCQUF5QixTQUFTO0FBQ3RDLE1BQUksU0FBUztBQUNYLFFBQUksU0FBVSxVQUFTLFFBQVEsU0FBUztBQUFBLHlCQUNuQixTQUFTO0FBQUEsRUFDaEM7QUFDQSxNQUFJLFNBQVM7QUFDWCxvQkFBZ0IsU0FBUztBQUN6QixtQkFBZSxTQUFTO0FBQUEsRUFDMUI7QUFDQSxTQUFPLE1BQUE7QUFDVDtBQ3pCQSxTQUFTLGFBQWE2RCxRQUFnQixVQUFVLGlCQUFpQjtBQUMvRCxRQUFNNUQsU0FBUSxJQUFJLFlBQVk2RCxlQUEwQixFQUFFLFNBQWtCO0FBQzVFLEVBQUE3RCxPQUFNLFFBQVE0RDtBQUNkLFNBQU81RDtBQUNUO0FBRUEsU0FBUyxXQUFXNEQsUUFBZ0IsS0FBYztBQUNoRCxNQUFJO0FBQ0YsUUFBSUEsa0JBQWlCLGFBQWE7QUFHaEMsVUFBSUEsT0FBTSxhQUFjLE9BQU9BLE9BQU0sUUFBVSxRQUFPQTtBQUN0RCxZQUFNLE9BQU8sSUFBSSxZQUFZQSxPQUFNLElBQUk7QUFDdkMsV0FBSyxPQUFPQSxPQUFNO0FBQ2xCLFdBQUssTUFBTUEsT0FBTTtBQUNqQixXQUFLLE9BQU9BLE9BQU07QUFDbEIsV0FBSyxVQUFVQSxPQUFNO0FBQ3JCLFdBQUssVUFBVUEsT0FBTTtBQUNyQixXQUFLLFFBQVFBO0FBQ2IsYUFBTztBQUFBLElBQ1Q7QUFDQSxXQUFPLGFBQWFBLFFBQU8sT0FBUUEsUUFBaUIsV0FBV0EsTUFBSyxDQUFDO0FBQUEsRUFDdkUsUUFBUTtBQUNOLFdBQU8sYUFBYUEsTUFBSztBQUFBLEVBQzNCO0FBQ0Y7QUFJTyxTQUFTLGFBQWFBLFFBQWdCLFVBQWUsTUFBYSxNQUFjO0FBQ3JGLFNBQU8sVUFBVSxNQUFNO0FBQ3JCLFVBQU0sTUFBTSxXQUFXQSxNQUFLO0FBQzVCLFFBQUk7QUFDRixVQUFJLElBQUksVUFBVyxRQUFPO0FBRTFCLFlBQU0sU0FBUyxVQUFVLGFBQWE7QUFDdEMsVUFBSSxZQUFZLFVBQVUsYUFBYTtBQUN2QyxVQUFJLE9BQU8sUUFBUTtBQUNuQixVQUFJLFFBQVEsUUFBUSxVQUFVLEtBQUssS0FBSztBQUN4QyxVQUFJLFlBQVksS0FBSyxTQUFTLGNBQWUsS0FBbUIsT0FBTztBQUN2RSxVQUFJLFdBQVc7QUFBQSxPQUFVLElBQUksUUFBUSxJQUFJLGFBQWEsVUFBVSxJQUFJLElBQUksSUFBSSxLQUFLLElBQUksU0FBUztBQUU5RixZQUFNLE9BQU8sU0FBUyxpQkFBaUIsSUFBSSxTQUFTcEQsa0JBQ2xELFdBQVcsSUFBSSxNQUFNLE1BQU0sR0FBRztBQUNoQyxVQUFJLE9BQU8sU0FBUyxZQUFZLFFBQVEsVUFBVTtBQUVoRCxjQUFNLFVBQVUsT0FBTyxLQUFLLFFBQVEsRUFBRSxLQUFLLENBQUEsUUFBTztBQUNoRCxjQUFJLFFBQVEsS0FBTSxRQUFPO0FBQ3pCLGNBQUksSUFBSTtBQUNSLGlCQUFPLElBQUksQ0FBQyxNQUFNLEtBQUssQ0FBQyxFQUFHO0FBQzNCLGlCQUFPLElBQUksTUFBTSxJQUFJLE9BQU8sSUFBSSxVQUFVLEtBQUssTUFBTSxDQUFDLE1BQU0sS0FBSyxNQUFNLElBQUksT0FBTyxLQUFLLFVBQVUsSUFBSSxNQUFNLENBQUMsS0FDMUcsT0FBTyxXQUFXLFVBQVUsR0FBRyxHQUFHLFVBQVU7QUFBQSxRQUNoRCxDQUFDO0FBQ0QsWUFBSSxPQUFPLFVBQVUsaUJBQWlCLE9BQU8sT0FBTztBQUNwRCxZQUFJLFdBQVcsU0FBUyxJQUFJO0FBQUEsTUFDOUI7QUFDQSxhQUFPO0FBQUEsSUFDVCxRQUFRO0FBQ04sYUFBTyxhQUFhb0QsTUFBSztBQUFBLElBQzNCO0FBQUEsRUFDRixDQUFDO0FBQ0g7QUFFTyxTQUFTLGFBQWFBLFFBQWdCLEtBQWE7QUFDeEQsTUFBSTtBQUFFLFdBQU8sV0FBV0EsUUFBTyxHQUFHLEVBQUUsUUFBUSxHQUFHO0FBQUEsRUFBRyxRQUM1QztBQUFFLFdBQU8sYUFBYUEsTUFBSyxFQUFFLFFBQVEsR0FBRztBQUFBLEVBQUc7QUFDbkQ7QUN6RE8sU0FBUyxlQUFlbEIsV0FBbUIsU0FBa0MsVUFBbUIsQ0FBQSxHQUFtQjtBQUN4SCxRQUFNLFNBQXdCLENBQUE7QUFDOUIsUUFBTSxXQUFXLENBQUMsU0FBMkI7QUFDM0MsVUFBTSxRQUFRLFFBQVEsS0FBSyxLQUFLO0FBQ2hDLFFBQUksT0FBTyxVQUFVLFlBQVk7QUFDL0IsWUFBTSxJQUFJLFlBQVltQixlQUEwQixFQUFFLFNBQVMsMkJBQTJCLEtBQUssSUFBSSxLQUFLLEtBQUssS0FBSyxLQUFLO0FBQUEsSUFDckg7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQUNBLGFBQVcsU0FBU25CLFdBQVU7QUFDNUIsUUFBSSxNQUFNLFNBQVMsVUFBVztBQUM5QixVQUFNLE9BQU87QUFDYixVQUFNLE9BQU8sQ0FBQyxTQUFrQixLQUFLLFdBQTJCLEtBQUssQ0FBQSxNQUFLLEVBQUUsU0FBUyxJQUFJO0FBQ3pGLFFBQUksS0FBSyxTQUFTLFNBQVM7QUFDekIsWUFBTW9CLFNBQVEsS0FBSyxRQUFRO0FBQzNCLFVBQUksQ0FBQ0EsT0FBTyxPQUFNLElBQUksWUFBWUMsdUJBQWtDLEVBQUUsU0FBUyxzQ0FBc0M7QUFDckgsYUFBTyxLQUFLLEdBQUcsZUFBZSxLQUFLLFVBQVUsU0FBUyxDQUFDLEdBQUcsU0FBUyxTQUFTRCxNQUFLLENBQUMsQ0FBQyxDQUFDO0FBQUEsSUFDdEYsV0FBVyxLQUFLLFNBQVMsU0FBUztBQUNoQyxZQUFNLE9BQU8sS0FBSyxPQUFPLEdBQUcsWUFBWSxLQUFLLFlBQVksR0FBRyxRQUFRLEtBQUssUUFBUTtBQUNqRixVQUFJLENBQUMsUUFBUSxDQUFDLFVBQVcsT0FBTSxJQUFJLFlBQVlDLHVCQUFrQyxFQUFFLFNBQVMscURBQXFEO0FBQ2pKLGFBQU8sS0FBSztBQUFBLFFBQ1YsTUFBTSxLQUFLO0FBQUEsUUFBTyxXQUFXLFFBQVEsVUFBVSxLQUFLO0FBQUEsUUFDcEQsY0FBYyxRQUFRLFVBQVUsUUFBUSxNQUFNLEdBQUcsRUFBRTtBQUFBLFFBQ25ELE9BQU8sUUFBUSxTQUFTLEtBQUssSUFBSSxRQUFRLFFBQVEsU0FBUyxDQUFDO0FBQUEsTUFBQSxDQUM1RDtBQUFBLElBQ0g7QUFBQSxFQUNGO0FBQ0EsU0FBTztBQUNUO0FBRU8sU0FBUyxTQUFTLE1BQW9CO0FBQzNDLFVBQVEsVUFBVSxNQUFNLElBQUksSUFBSTtBQUNoQyxTQUFPLGNBQWMsSUFBSSxjQUFjLFVBQVUsQ0FBQztBQUNwRDtBQUVBLFNBQVMsU0FBUyxNQUFjO0FBQzlCLFNBQU8sS0FBSyxNQUFNLEdBQUcsRUFBRSxPQUFPLE9BQU87QUFDdkM7QUFFTyxTQUFTLFVBQVUsU0FBaUIsVUFBaUQ7QUFDMUYsTUFBSSxZQUFZLElBQUssUUFBTyxDQUFBO0FBQzVCLFFBQU0sZUFBZSxTQUFTLE9BQU87QUFDckMsUUFBTSxZQUFZLFNBQVMsUUFBUTtBQUNuQyxNQUFJLGFBQWEsV0FBVyxVQUFVLE9BQVEsUUFBTztBQUNyRCxRQUFNLFNBQWlDLENBQUE7QUFDdkMsV0FBUyxJQUFJLEdBQUcsSUFBSSxhQUFhLFFBQVEsS0FBSztBQUM1QyxVQUFNLE9BQU8sYUFBYSxDQUFDO0FBQzNCLFFBQUksS0FBSyxDQUFDLE1BQU0sSUFBSyxRQUFPLEtBQUssTUFBTSxDQUFDLENBQUMsSUFBSSxVQUFVLENBQUM7QUFBQSxhQUMvQyxTQUFTLFVBQVUsQ0FBQyxFQUFHLFFBQU87QUFBQSxFQUN6QztBQUNBLFNBQU87QUFDVDtBQUlBLE1BQU0sTUFBTTtBQUFBLEVBSVYsWUFBb0IsUUFBd0IsUUFBdUI7QUFBL0MsU0FBQSxTQUFBO0FBQXdCLFNBQUEsU0FBQTtBQUFBLEVBQXdCO0FBQUEsRUFFcEUsU0FBUztBQUNQLFNBQUssU0FBUyxLQUFLLFNBQVMsS0FBSyxRQUFRLEtBQUssVUFBVTtBQUFBLEVBQzFEO0FBQUEsRUFFQSxNQUFNLFNBQVM7QUFDYixVQUFNLFVBQVUsTUFBTSxDQUFDLENBQUMsS0FBSyxVQUFVLENBQUMsS0FBSyxPQUFPLGlCQUFpQixPQUFPO0FBQzVFLFFBQUk7QUFDRixZQUFNLFdBQVcsT0FBTyxTQUFTO0FBQ2pDLFVBQUk7QUFDSixXQUFLLFFBQVEsS0FBSyxPQUFPLEtBQUssQ0FBQSxVQUFVLFNBQVMsVUFBVSxNQUFNLE1BQU0sUUFBUSxDQUFFO0FBQ2pGLFVBQUksQ0FBQyxLQUFLLFNBQVMsQ0FBQyxVQUFXO0FBQy9CLFdBQUssVUFBVSxLQUFLLE1BQU07QUFDMUIsVUFBSSxDQUFDLFVBQVc7QUFDaEIsZUFBUyxJQUFJLEdBQUcsS0FBSyxLQUFLLFNBQVMsVUFBVSxJQUFJLEtBQUs7QUFFcEQsWUFBSSxDQUFDLE1BQU0sUUFBUSxNQUFNLEtBQUssUUFBUSxDQUFDLEdBQUcsUUFBVyxDQUFBLENBQUUsS0FBSyxDQUFDLFVBQVc7QUFBQSxNQUMxRTtBQUNBLFVBQUksS0FBSyxPQUFPLFNBQVMsQ0FBQyxNQUFNLEtBQUssTUFBTSxRQUFTO0FBQ3BELFVBQUksUUFBQSxLQUFhLEtBQUssT0FBTyxLQUFLO0FBQ2hDLGFBQUssT0FBTyxZQUFZLGVBQWUsS0FBSyxNQUFNLFdBQVcsS0FBSyxPQUFPLEtBQW9CLFFBQVEsT0FBTztBQUFBLE1BQzlHO0FBQUEsSUFDRixTQUFTL0QsUUFBTztBQUNkLFVBQUksVUFBVyxhQUFZQSxRQUFPLFVBQVUsS0FBSyxNQUFNO0FBQUEsSUFDekQsVUFBQTtBQUFZLFdBQUssT0FBQTtBQUFBLElBQVU7QUFBQSxFQUM3QjtBQUNGO0FBRU8sTUFBTSxlQUFlLFVBQVU7QUFBQSxFQUEvQixjQUFBO0FBQUEsVUFBQSxHQUFBLFNBQUE7QUFFTCxTQUFRLFNBQXdCLENBQUE7QUFBQSxFQUFDO0FBQUEsRUFFakMsVUFBVSxRQUE2QjtBQUNyQyxTQUFLLFNBQVM7QUFBQSxFQUNoQjtBQUFBLEVBRUEsVUFBZ0I7QUFDZCxVQUFNLEVBQUUsUUFBQUQsWUFBVyxLQUFLO0FBQ3hCLFFBQUlBLFFBQU8sUUFBUztBQUNwQixVQUFNLFNBQVMsTUFBTSxLQUFLLFlBQVksT0FBQTtBQUN0QyxVQUFNLEtBQUssTUFBTTtBQUNmLGFBQUE7QUFFQSxXQUFLLGFBQWEsSUFBSSxNQUFNLE1BQU0sS0FBSyxNQUFNO0FBQzdDLFdBQUssS0FBSyxXQUFXLE9BQUE7QUFBQSxJQUN2QjtBQUNBLFdBQU8saUJBQWlCLFlBQVksSUFBSSxFQUFFLFFBQUFBLFNBQWdCO0FBQzFELElBQUFBLFFBQU8saUJBQWlCLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUN2RCxPQUFBO0FBQUEsRUFDRjtBQUFBLEVBRUEsWUFBWTtBQUNWLFNBQUssWUFBWSxPQUFBO0FBQUEsRUFDbkI7QUFDRjtBQzdIQSxTQUFTLElBQUk0RCxVQUFzQixLQUFhLE9BQXNCO0FBQ3BFLE1BQUksU0FBUyxLQUFNLFNBQVEsVUFBVSxnQkFBZ0IsS0FBS0EsVUFBUyxHQUFHO0FBQUEsZUFDekQsVUFBVSxhQUFhLEtBQUtBLFVBQVMsS0FBSyxLQUFLO0FBQzlEO0FBSU8sU0FBUyxnQkFBZ0JBLFVBQXNCLE1BQWMsT0FBa0I7QUFDcEYsUUFBTSxRQUFRLFNBQVMsU0FBUyxvQkFBSSxRQUErQjtBQUNuRSxRQUFNLFFBQVEsU0FBUyxVQUFVLFFBQVEsVUFBVSxhQUFhLEtBQUtBLFVBQVMsSUFBSSxJQUFJO0FBR3RGLE1BQUk7QUFDSixPQUFLLFNBQVMsV0FBVyxVQUFVQSxvQkFBbUIsbUJBQW1CO0FBQ3ZFLGlCQUFhQSxVQUFTLE1BQU07QUFDMUIsVUFBSSxZQUFZLEtBQU0sY0FBYUEsVUFBUyxRQUFRO0FBQUEsSUFDdEQsR0FBRyxDQUFDLENBQUMsS0FBSztBQUFBLEVBQ1o7QUFFQSxXQUFTLE1BQU0sS0FBYSxPQUFnQixNQUFzQjtBQUNoRSxRQUFJLFVBQVUsTUFBTyxTQUFRLElBQUksV0FBVyxPQUFPLElBQUksVUFBVTtBQUNqRSxRQUFJLFFBQVEsU0FBUztBQUNuQixVQUFJLFNBQVMsS0FBTSxTQUFRO0FBQUEsZUFDbEIsT0FBTyxVQUFVLFVBQVU7QUFDbEMsWUFBSUEsVUFBUyxLQUFLLElBQUk7QUFDdEIsY0FBTSxjQUFjLFFBQVEsSUFBSSxZQUFZLFdBQVcsU0FBU0EsUUFBTztBQUN2RSxtQkFBVyxDQUFDLFVBQVUsR0FBRyxLQUFLLE9BQU8sUUFBUSxLQUFLLEdBQUc7QUFDbkQsY0FBSSxPQUFPLFFBQVEsUUFBUSxNQUFPO0FBQ2xDLGdCQUFNLE9BQU8sU0FBUyxXQUFXLElBQUksSUFBSSxXQUFXLFNBQVMsUUFBUSxVQUFVLENBQUEsTUFBSyxNQUFNLEVBQUUsYUFBYTtBQUN6RyxzQkFBWSxZQUFZLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFBQSxRQUMzQztBQUNBO0FBQUEsTUFDRixXQUFXLEtBQU0sU0FBUSxPQUFPLE9BQU87QUFBQSxJQUN6QyxXQUFXLFFBQVEsV0FBVyxNQUFNO0FBQ2xDLGNBQVEsUUFBUSxPQUFPLE1BQU0sUUFBUTtBQUFBLElBQ3ZDO0FBRUEsUUFBSSxRQUFRLGFBQWFBLG9CQUFtQixpQkFBa0IsQ0FBQUEsU0FBUSxVQUFVLFNBQVM7QUFDekYsUUFBSSxRQUFRLFNBQVM7QUFDbkIsaUJBQVcsU0FBUztBQUNwQixVQUFJQSxvQkFBbUIsb0JBQW9CQSxvQkFBbUIsb0JBQXFCLGNBQWFBLFVBQVMsUUFBUTtBQUFBLElBQ25IO0FBQ0EsVUFBTS9JLFFBQU8sU0FBUyxPQUFPLE9BQU8sT0FBTyxLQUFLO0FBQ2hELFFBQUksUUFBUSxVQUFVLGFBQWEsS0FBSytJLFVBQVMsR0FBRyxNQUFNL0ksTUFBTSxLQUFJK0ksVUFBUyxLQUFLL0ksS0FBSTtBQUN0RixRQUFJLFFBQVEsV0FBVyxRQUFRLFdBQVksY0FBYStJLFVBQVMsS0FBSztBQUFBLEVBQ3hFO0FBRUEsU0FBTyxDQUFDLFVBQW1CO0FBQ3pCLFFBQUksQ0FBQyxNQUFPLFFBQU8sTUFBTSxNQUFNLE9BQU8sS0FBSztBQUMzQyxVQUFNLFFBQVEsU0FBUyxPQUFPLFVBQVUsV0FBVyxRQUFRLENBQUE7QUFDM0QsZUFBVyxDQUFDLEtBQUssSUFBSSxLQUFLLE9BQU87QUFDL0IsVUFBSSxDQUFDLFdBQVcsT0FBTyxHQUFHLEdBQUc7QUFDM0IsY0FBTSxLQUFLLElBQUk7QUFDZixjQUFNLE9BQU8sR0FBRztBQUNoQixZQUFJLFFBQVEsV0FBVyxRQUFRLE1BQU07QUFDbkMscUJBQVc7QUFDWCxjQUFJQSxvQkFBbUIsb0JBQXFCLENBQUFBLFNBQVEsUUFBUUEsU0FBUTtBQUNwRSxjQUFJQSxvQkFBbUIsbUJBQW1CO0FBQ3hDLFlBQUFBLFNBQVEsZ0JBQWdCO0FBQ3hCLHVCQUFXLFVBQVUsTUFBTSxLQUFLQSxTQUFRLE9BQU8sR0FBRztBQUNoRCxrQkFBSSxPQUFPLG1CQUFvQixDQUFDQSxTQUFRLFlBQVlBLFNBQVEsUUFBUSxLQUNoRUEsU0FBUSxnQkFBZ0IsS0FBSyxDQUFDLE9BQU8sWUFBWSxDQUFDLE9BQU8sUUFBUSxvQkFBb0IsR0FBSTtBQUMzRix1QkFBTyxXQUFXO0FBQUEsY0FDcEI7QUFBQSxZQUNGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUNBLGVBQVcsQ0FBQyxLQUFLLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSyxHQUFHO0FBQy9DLFVBQUksT0FBTyxLQUFLLEdBQUcsRUFBRztBQUN0QixVQUFJLENBQUMsTUFBTSxJQUFJLEdBQUcsRUFBRyxPQUFNLElBQUksS0FBSyxRQUFRLFVBQVUsYUFBYSxLQUFLQSxVQUFTLEdBQUcsQ0FBQztBQUNyRixZQUFNLEtBQUssTUFBTSxNQUFNLElBQUksR0FBRyxDQUFDO0FBQUEsSUFDakM7QUFBQSxFQUNGO0FBQ0Y7QUNyRU8sU0FBUyxlQUFlLEtBQXFCO0FBQ2xELFNBQU8sSUFBSSxlQUFBLEVBQWlCLE1BQU8sSUFBeUIsWUFBWSxFQUFFO0FBQzVFO0FBSUEsTUFBTSw4QkFBYyxRQUFBO0FBS3BCLE1BQU0sK0JBQWUsUUFBQTtBQUNyQixTQUFTLFNBQVMsT0FBYyxPQUFlLFNBQWtCO0FBQy9ELE1BQUksT0FBTyxTQUFTLElBQUksS0FBSztBQUM3QixNQUFJLENBQUMsTUFBTTtBQUNULGFBQVMsSUFBSSxPQUFPLE9BQU8sb0JBQUksU0FBUztBQUN4QyxlQUFXLE1BQU0sU0FBUyxPQUFPLEtBQUssQ0FBQztBQUFBLEVBQ3pDO0FBQ0EsTUFBSSxXQUFXLEtBQUssSUFBSSxLQUFLO0FBQzdCLE1BQUksQ0FBQyxTQUFVLE1BQUssSUFBSSxPQUFPLFdBQVcsb0JBQUksS0FBSztBQUNuRCxTQUFPLFNBQVMsSUFBSSxPQUFPLEVBQUUsT0FBTztBQUN0QztBQUlBLE1BQU0sZ0JBQWdCLElBQXdCO0FBQUE7QUFBQTtBQUFBLEVBRzVDLGFBQWEsS0FBSyxPQUFjO0FBQzlCLFFBQUksS0FBcUJLO0FBRXpCLFVBQU0sTUFBTSxLQUFLLEtBQUs7QUFDdEIsUUFBSTtBQUNGLFlBQU0sVUFBVyxNQUFNLFVBQUE7QUFDdkIsVUFBSSxJQUFLLFNBQVE7QUFDakIsWUFBTSxTQUFTLE1BQU07QUFDckIsVUFBSSxJQUFLLFNBQVEsSUFBSSxNQUFBO0FBQ3JCLFVBQUksQ0FBQyxNQUFPO0FBQ1osWUFBTSxRQUFRLGVBQWUsTUFBTTtBQUNuQyxZQUFNLFlBQVk7QUFDbEIsYUFBTyxNQUFNO0FBQ2IsWUFBTTtBQUFBLElBQ1IsU0FBU2hFLFFBQU87QUFDZCxVQUFJLElBQUssU0FBUSxJQUFJLE1BQUE7QUFDckIsVUFBSSxDQUFDLE1BQU87QUFFWixZQUFNO0FBQ04sTUFBQWdFLFdBQVVoRTtBQUFBLElBQ1o7QUFFQSxVQUFNLFFBQVEsUUFBUSxJQUFJLEtBQUs7QUFDL0IsWUFBUSxPQUFPLEtBQUs7QUFDcEIsZUFBVyxDQUFDLFFBQVEsS0FBSyxLQUFLLE1BQU8sUUFBTyxLQUFLZ0UsVUFBUyxDQUFDLE9BQU8sU0FBUyxPQUFPLE9BQU8sS0FBSyxDQUFDO0FBQy9GLFVBQU0sTUFBQTtBQUFBLEVBQ1I7QUFDRjtBQUlPLFNBQVMsVUFDZCxPQUFtQkwsVUFBa0MsT0FBYyxPQUNuRSxRQUNBLFFBQ0E7QUFDQSxRQUFNLFdBQVcsTUFBTTtBQUNyQixRQUFJLFlBQVlBLFFBQU8sRUFBRSxtQkFBbUIsUUFBUSxXQUFXQSxRQUFPLEVBQUcsUUFBTztBQUNoRixnQkFBWUEsUUFBTztBQUNuQixXQUFPO0FBQUEsRUFDVDtBQUNBLE1BQUksTUFBTSxTQUFVLFFBQU8sTUFBTSxVQUFVLE1BQU0sUUFBUTtBQUN6RCxNQUFJLENBQUMsV0FBWTtBQUdqQixRQUFNLFNBQWlCLENBQUMsS0FBSzNELFFBQU8sV0FBVztBQUM3QyxRQUFJLENBQUMsV0FBWTtBQUNqQixVQUFNLFVBQVUsUUFBUSxTQUFTO0FBQ2pDLFFBQUksU0FBUztBQUdYLFVBQUksQ0FBQyxPQUFPLENBQUMsZUFBZSxTQUFTO0FBQ3JDLFVBQUksQ0FBQyxRQUFRLFNBQVUsVUFBUyxNQUFNLE9BQU8sS0FBS0EsUUFBTyxNQUFNLENBQUM7QUFDaEU7QUFBQSxJQUNGO0FBQ0EsUUFBSSxLQUFLO0FBQ1AsVUFBSTtBQUNGLFlBQUksQ0FBQyxNQUFNLE9BQU8yRCxVQUFTLFFBQVcsSUFBSSxLQUFLLENBQUMsV0FBWTtBQUM1RCxlQUFPLEtBQUssT0FBTyxRQUFRO0FBQzNCLGlCQUFBO0FBQ0E7QUFBQSxNQUNGLFNBQVNDLFFBQU87QUFDZCxtQkFBV0QsUUFBTztBQUNsQixRQUFBM0QsU0FBUTREO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFDQSxRQUFJLGVBQWUsU0FBUztBQUM1QixRQUFJLENBQUMsT0FBUSxhQUFZNUQsUUFBTyxVQUFVLE1BQU0sSUFBSSxXQUFXLENBQUM7QUFBQSxFQUNsRTtBQUNBLFFBQU0sVUFBVSxRQUFRLElBQUksS0FBSztBQUNqQyxRQUFNLFFBQVEsV0FBVyxJQUFJLFFBQUE7QUFDN0IsUUFBTSxJQUFJLFFBQVEsS0FBSztBQUN2QixNQUFJLENBQUMsU0FBUztBQUNaLFlBQVEsSUFBSSxPQUFPLEtBQUs7QUFDeEIsU0FBSyxRQUFRLEtBQUssS0FBSztBQUFBLEVBQ3pCO0FBQ0EsY0FBWTJELFVBQVMsTUFBTSxPQUFPLEtBQUssT0FBTyxNQUFNLENBQUM7QUFDdkQ7QUN6R08sU0FBUyxPQUFPLFFBQXNCLE1BQVk7QUFDdkQsUUFBTSxXQUFXLGtCQUFrQjtBQUNuQyxRQUFNLFNBQVMsV0FBVyxPQUFPLFNBQVM7QUFDMUMsTUFBSSxPQUFRLE1BQUssVUFBVSxhQUFhLEtBQUssUUFBUSxNQUFNLFdBQVcsT0FBTyxNQUFNLElBQUk7QUFDekY7QUFFTyxNQUFNLFNBQVM7QUFBQSxFQTRCcEIsWUFBWSxRQUFzQixRQUFnQixZQUFxQixPQUEyQixPQUFtQjtBQUE5QyxTQUFBLFFBQUE7QUFBMkIsU0FBQSxRQUFBO0FBekJsRyxTQUFRLFdBQVc7QUEwQmpCLFNBQUssUUFBUSxTQUFTLGNBQWMsR0FBRyxLQUFLLFFBQVE7QUFDcEQsU0FBSyxNQUFNLFNBQVMsY0FBYyxHQUFHLEtBQUssTUFBTTtBQUNoRCxXQUFPLFFBQVEsS0FBSyxLQUFLO0FBQ3pCLFdBQU8sUUFBUSxLQUFLLEdBQUc7QUFBQSxFQUN6QjtBQUFBLEVBM0JBLElBQUksV0FBVztBQUFFLFdBQU8sS0FBSyxNQUFNLG1CQUFtQjtBQUFBLEVBQU07QUFBQTtBQUFBO0FBQUEsRUFJNUQsTUFBTSxNQUFlO0FBQ25CLFFBQUksS0FBSyxTQUFVLFFBQU8sS0FBQTtBQUMxQixTQUFLLE1BQU0sYUFBYSxLQUFLO0FBQzdCLFNBQUssVUFBVSxLQUFLO0FBQ3BCLGdCQUFZLEtBQUssT0FBTyxJQUFJO0FBQUEsRUFDOUI7QUFBQTtBQUFBO0FBQUEsRUFJQSxJQUFJLFVBQWdDO0FBR2xDLFFBQUksS0FBSyxZQUFZLEtBQUssU0FBVSxRQUFPO0FBQzNDLFFBQUksVUFBVztBQUNmLFFBQUksVUFBVSxLQUFLLE9BQU8sSUFBSSxLQUFLLFNBQVMsS0FBSyxPQUFPLEVBQUcsUUFBTztBQUNsRSxXQUFPLEtBQUssT0FBTztBQUFBLEVBQ3JCO0FBQUE7QUFBQTtBQUFBLEVBV0EsU0FBU00sU0FBb0I7QUFDM0IsU0FBSyxXQUFXO0FBQ2hCLFFBQUk7QUFBRSxNQUFBQSxRQUFBO0FBQUEsSUFBVSxVQUFBO0FBQVksV0FBSyxXQUFXO0FBQUEsSUFBTztBQUFBLEVBQ3JEO0FBQUEsRUFFTyxRQUFjO0FBQ25CLFNBQUssU0FBUyxNQUFNO0FBRWxCLFlBQU0sUUFBUSxLQUFLLE1BQUE7QUFDbkIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsbUJBQWEsS0FBSztBQUNsQixpQkFBVyxTQUFTLE1BQU8sUUFBTyxPQUFPLE1BQU07QUFBQSxJQUNqRCxDQUFDO0FBQUEsRUFDSDtBQUFBLEVBRU8sUUFBZ0I7QUFDckIsVUFBTSxTQUFpQixDQUFBO0FBQ3ZCLFFBQUksVUFBVSxLQUFLLE1BQU07QUFDekIsV0FBTyxXQUFXLFlBQVksS0FBSyxLQUFLO0FBQ3RDLGFBQU8sS0FBSyxPQUFPO0FBQ25CLGdCQUFVLFlBQVksT0FBTztBQUFBLElBQy9CO0FBQ0EsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUVBLElBQVcsU0FBc0I7QUFDL0IsV0FBTyxLQUFLLE1BQU07QUFBQSxFQUNwQjtBQUNGO0FDOURPLFNBQVMsZ0JBQWdCLE9BQStCLE1BQWtCO0FBQy9FLE1BQUksT0FBTyxVQUFVLE9BQVc7QUFDaEMsTUFBSSxNQUFNLEtBQU0sT0FBTSxLQUFLLFlBQVk7QUFBQSxhQUM1QixRQUFRO0FBQ25CLFFBQU0sT0FBTztBQUNmO0FBR08sU0FBUyxjQUFjLE9BQW9CO0FBQ2hELE1BQUksTUFBTyxPQUFNLFFBQVEsTUFBTSxPQUFPO0FBQ3hDO0FBR0EsU0FBUyxLQUFLLFFBQWMsTUFBWSxRQUFjO0FBQ3BELFFBQU0sYUFBYSxjQUFjLE1BQU0sRUFBRTtBQUN6QyxNQUFJLFdBQVcsSUFBSSxNQUFNLFVBQVUsT0FBTyxlQUFlLFlBQVk7QUFDbkUsZUFBVyxLQUFLLFFBQVEsTUFBTSxNQUFNO0FBQUEsRUFDdEMsTUFBTyxNQUFLLFVBQVUsYUFBYSxLQUFLLFFBQVEsTUFBTSxNQUFNO0FBQzlEO0FBRUEsU0FBUyxPQUFPLFNBQXlCO0FBQ3ZDLE1BQUksbUJBQW1CLFVBQVU7QUFDL0IsWUFBUSxNQUFBO0FBQ1IsWUFBUSxNQUFNLE9BQUE7QUFDZCxZQUFRLElBQUksT0FBQTtBQUFBLEVBQ2Qsa0JBQWtCLE9BQU87QUFDM0I7QUFJTyxTQUFTLFVBQ2QsVUFDQSxTQUNBaEUsVUFDQSxTQUNBLFFBQ0E7QUFDQSxXQUFTLFNBQVMsTUFBTTtBQUN0QixlQUFXLENBQUMsS0FBSyxHQUFHLEtBQUssU0FBUztBQUNoQyxVQUFJLFNBQVMsU0FBVTtBQUV2QixVQUFJLElBQUksVUFBVSxDQUFDQSxTQUFRLElBQUksR0FBRyxLQUFNLEVBQUUsSUFBSSxtQkFBbUIsYUFBYSxDQUFDLFdBQVcsSUFBSSxPQUFPLEdBQUk7QUFDdkcsZ0JBQVEsT0FBTyxHQUFHO0FBQ2xCLGVBQU8sSUFBSSxPQUFPO0FBQUEsTUFDcEI7QUFBQSxJQUNGO0FBQUEsRUFDRixDQUFDO0FBRUQsTUFBSStEO0FBQ0osTUFBSSxTQUFlLFNBQVM7QUFDNUIsYUFBVyxDQUFDLEtBQUssS0FBSyxLQUFLL0QsVUFBUztBQUNsQyxRQUFJLFNBQVMsU0FBVTtBQUN2QixRQUFJLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDekIsVUFBTSxTQUFTLENBQUMsQ0FBQztBQUNqQixRQUFJLEtBQUs7QUFDUCxhQUFPLE9BQU8sSUFBSSxNQUFNLFFBQVEsTUFBTSxNQUFNO0FBQzVDLFlBQU1pRSxXQUFVLElBQUk7QUFDcEIsVUFBSSxJQUFJLFVBQVUsUUFBVztBQUMzQixpQkFBUyxPQUFPLElBQUksT0FBTyxNQUFNLE9BQU8sS0FBSyxnQkFBZ0IsSUFBQTtBQUFBLE1BQy9ELFdBQVdBLG9CQUFtQixTQUFVLGlCQUFnQkEsU0FBUSxNQUFNLGFBQWFBLFNBQVEsR0FBRztBQUFBLHVCQUM3RUEsUUFBTztBQUFBLElBQzFCLE9BQU87QUFDTCxZQUFNLFNBQVMsVUFBVSxJQUFJLFNBQVMsVUFBVSxLQUFLLElBQUk7QUFDekQsVUFBSTtBQUNGLGNBQU0sRUFBRSxPQUFjLFNBQVMsUUFBUSxVQUFvQixPQUFPLFVBQVUsU0FBWSxNQUFNLE1BQU0sT0FBQTtBQUNwRyxjQUFNLE9BQU8sT0FBTyxPQUFPLFFBQVEsR0FBRztBQUN0QyxZQUFJLENBQUMsUUFBUyxLQUFJLFVBQVU7QUFDNUIsZ0JBQVEsSUFBSSxLQUFLLEdBQUc7QUFBQSxNQUN0QixTQUFTbEUsUUFBTztBQUNkLFlBQUksZ0JBQWdCLE1BQU07QUFDMUIsWUFBSSxVQUFXLE9BQU1BO0FBRXJCLFFBQUFnRSx3QkFBWSxFQUFFLE9BQUFoRSxPQUFBO0FBQ2Q7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUNBLFFBQUksU0FBUyxTQUFVO0FBRXZCLFVBQU0sVUFBVSxJQUFJO0FBQ3BCLFVBQU0sU0FBUyxZQUFZLE1BQU07QUFDakMsUUFBSSxtQkFBbUIsVUFBVTtBQUMvQixVQUFJLFdBQVcsUUFBUSxPQUFPO0FBQzVCLG1CQUFXLFFBQVEsQ0FBQyxRQUFRLE9BQU8sR0FBRyxRQUFRLE1BQUEsR0FBUyxRQUFRLEdBQUcsR0FBRztBQUNuRSxjQUFJLFNBQVMsU0FBVTtBQUN2QixlQUFLLFNBQVMsUUFBUSxNQUFNLE1BQU07QUFBQSxRQUNwQztBQUFBLE1BQ0Y7QUFDQSxlQUFTLFFBQVE7QUFBQSxJQUNuQixPQUFPO0FBSUwsVUFBSSxXQUFXLFdBQVcsRUFBRSxVQUFVLFVBQVUsV0FBVyxTQUFTLE9BQU8sWUFBWSxNQUFNLE1BQU0sVUFBVTtBQUMzRyxhQUFLLFNBQVMsUUFBUSxTQUFTLE1BQU07QUFBQSxNQUN2QztBQUNBLGVBQVM7QUFBQSxJQUNYO0FBQUEsRUFDRjtBQUNBLE1BQUlnRSxnQkFBZUEsU0FBUTtBQUM3QjtBQzVHQSxNQUFNLFVBQWtDO0FBQUEsRUFDdEMsUUFBUTtBQUFBLEVBQU8sS0FBSztBQUFBLEVBQVUsS0FBSztBQUFBLEVBQVMsVUFBVTtBQUFBLEVBQ3RELFNBQVM7QUFBQSxFQUFNLFdBQVc7QUFBQSxFQUFRLFdBQVc7QUFBQSxFQUFRLFlBQVk7QUFBQSxFQUNqRSxRQUFRO0FBQUEsRUFBTyxLQUFLO0FBQUEsRUFBVSxRQUFRO0FBQUEsRUFDdEMsS0FBSztBQUFBLEVBQU8sS0FBSztBQUFBLEVBQVMsS0FBSztBQUFBLEVBQVMsTUFBTTtBQUFBLEVBQzlDLEtBQUs7QUFBQSxFQUFRLEtBQUs7QUFBQSxFQUFTLEtBQUs7QUFDbEM7QUFFQSxNQUFNLFNBQVMsQ0FBQyxRQUFRLFNBQVMsT0FBTyxNQUFNO0FBSXZDLFNBQVMsYUFBYSxNQUFpQjtBQUM1QyxRQUFNLENBQUMsTUFBTSxHQUFHLEtBQUssSUFBSSxLQUFLLEtBQUssTUFBTSxDQUFDLEVBQUUsTUFBTSxHQUFHO0FBRXJELFFBQU0sT0FBTyxJQUFJLElBQUksTUFBTSxJQUFJLENBQUEsTUFBSyxFQUFFLFlBQUEsQ0FBYSxDQUFDO0FBQ3BELFFBQU0sVUFBVSxLQUFLLE9BQU8sU0FBUztBQUNyQyxRQUFNLE9BQU8sS0FBSyxPQUFPLE1BQU07QUFDL0IsUUFBTSxVQUFVLEtBQUssT0FBTyxTQUFTO0FBQ3JDLFFBQU0sT0FBTyxLQUFLLE9BQU8sTUFBTTtBQUMvQixRQUFNLFVBQVUsS0FBSyxPQUFPLFNBQVM7QUFDckMsUUFBTSxXQUFXLE9BQU8sT0FBTyxDQUFBLE1BQUssS0FBSyxPQUFPLENBQUMsQ0FBQyxFQUFFLElBQUksQ0FBQSxNQUFLLEdBQUcsQ0FBQyxLQUFjO0FBRS9FLFNBQU8sQ0FBQ0wsVUFBZSxhQUFrQyxhQUF5QjtBQUNoRixVQUFNLFFBQVEsWUFBWTtBQUMxQixVQUFNLFdBQVcsTUFBTSxJQUFJLFdBQVc7QUFDdEMsVUFBTU0sVUFBUyxNQUFNLEtBQUssVUFBVSxvQkFBb0IsS0FBS04sVUFBUyxNQUFNLFVBQVUsT0FBTztBQUU3RixhQUFTLFNBQVMsT0FBdUM7QUFDdkQsVUFBSSxLQUFLLFFBQVEsQ0FBQyxLQUFLLElBQUksTUFBTSxLQUFLLFlBQUEsQ0FBYSxLQUFLLENBQUMsS0FBSyxJQUFJLFFBQVEsTUFBTSxHQUFHLENBQUMsRUFBRztBQUN2RixpQkFBVyxPQUFPLFNBQVUsS0FBSSxDQUFDLE1BQU0sR0FBRyxFQUFHO0FBSTdDLFVBQUksS0FBTSxDQUFBTSxRQUFBO0FBQ1YsVUFBSSxlQUFlLGVBQUE7QUFDbkIsVUFBSSxZQUFZLGdCQUFBO0FBQ2hCLFlBQU0sZ0JBQWdCLElBQUksY0FBYyxLQUFLO0FBQzdDLG9CQUFjLE9BQU8sU0FBUztBQUM5QixZQUFNLFNBQVMsWUFBWSxLQUFLLE1BQU0sVUFBVSxVQUFVLElBQUk7QUFDOUQsVUFBSTtBQUNGLG9CQUFZLFFBQVEsS0FBSyxPQUFPLGVBQWUsUUFBVyxZQUFVLGNBQWMsUUFBUSxVQUFVLE1BQU0sQ0FBQztBQUFBLE1BQzdHLFNBQVNqRSxRQUFPO0FBQ2QsZUFBT0EsTUFBSztBQUFBLE1BQ2Q7QUFBQSxJQUNGO0FBRUEsSUFBQTJELFNBQVEsaUJBQWlCLE1BQU0sVUFBVTtBQUFBLE1BQ3ZDO0FBQUEsTUFDQTtBQUFBLE1BQ0EsUUFBUSxVQUFVLGtCQUFrQjtBQUFBLElBQUEsQ0FDckM7QUFDRCxnQkFBWUEsVUFBU00sT0FBTTtBQUFBLEVBQzdCO0FBQ0Y7QUFJQSxTQUFTLFlBQVksVUFBc0IsVUFBcUIsTUFBaUJqRSxRQUFnQjtBQUMvRixjQUFZLGFBQWFBLFFBQU8sVUFBVSxNQUFNLFNBQVMsSUFBSSxHQUFHLFNBQVMsUUFBUTtBQUNuRjtBQ2pFQSxNQUFNLGFBQWEsQ0FBQyxPQUFPLFdBQVcsU0FBUyxPQUFPO0FBQ3RELE1BQU0sV0FBVyxDQUFDLFFBQVEsUUFBUSxRQUFRLFNBQVMsT0FBTztBQUUxRCxNQUFNLFNBQVM7QUFBQSxFQUtiLFlBQW9CLEtBQWF5QyxhQUF5QjtBQUF0QyxTQUFBLE1BQUE7QUFKcEIsU0FBQSxhQUEwQixDQUFBO0FBNkIxQixTQUFBLFFBQXFCLENBQUE7QUFDckIsU0FBQSxZQUF5QixDQUFBO0FBQ3pCLFNBQUEsU0FBNEMsQ0FBQTtBQUM1QyxTQUFBLE9BQW9CLENBQUE7QUFDcEIsU0FBQSxhQUF3Qyx1QkFBTyxPQUFPLElBQUk7QUE1QnhELFNBQUssU0FBU0EsWUFBVyxNQUFBO0FBQ3pCLFNBQUssUUFBUUEsWUFBVyxJQUFJLENBQUEsU0FBUTtBL0JkakM7QStCZUQsWUFBTSxPQUFPLEtBQUs7QUFDbEIsVUFBSSxDQUFDLEtBQUssV0FBVyxHQUFHLEVBQUcsTUFBSyxNQUFNLEtBQUssSUFBSTtBQUFBLGVBQ3RDLEtBQUssV0FBVyxNQUFNLFFBQVEsT0FBTyxLQUFLLGFBQWEsSUFBSSxDQUFDO0FBQUEsZUFDNUQsS0FBSyxXQUFXLElBQUksRUFBRyxNQUFLLEtBQUssS0FBSyxJQUFJO0FBQUEsZUFDMUMsV0FBVyxTQUFTLElBQUksRUFBRyxNQUFLLFdBQVcsS0FBSyxJQUFJO0FBQUEsZUFDcEQsU0FBUyxTQUFTLElBQUksS0FBTSxRQUFRLFVBQVUsU0FBUyxTQUFVO0FBQ3hFLG1CQUFLLFlBQUwscUJBQTBCO0FBQUEsTUFDNUIsTUFBTyxNQUFLLFVBQVUsS0FBSyxJQUFJO0FBQy9CLGFBQU87QUFBQSxJQUNULENBQUM7QUFBQSxFQUNIO0FBQUE7QUFBQTtBQUFBLEVBSUEsUUFBUSxNQUFlO0FBQ3JCLFFBQUksS0FBSyxTQUFTLEtBQUssT0FBTyxLQUFLLE9BQU8sV0FBVyxLQUFLLFdBQVcsT0FBUSxRQUFPO0FBQ3BGLGFBQVMsSUFBSSxHQUFHLElBQUksS0FBSyxPQUFPLFFBQVEsS0FBSztBQUMzQyxVQUFJLEtBQUssT0FBTyxDQUFDLE1BQU0sS0FBSyxXQUFXLENBQUMsS0FBSyxLQUFLLE1BQU0sQ0FBQyxNQUFNLEtBQUssT0FBTyxDQUFDLEVBQUUsS0FBTSxRQUFPO0FBQUEsSUFDN0Y7QUFDQSxXQUFPO0FBQUEsRUFDVDtBQU9GO0FBRUEsTUFBTSxRQUFRLElBQUksU0FBUyxJQUFJLEVBQUU7QUFDakMsTUFBTSw0QkFBWSxRQUFBO0FBSVgsU0FBUyxTQUFTLE1BQWUsVUFBdUI7QUFDN0QsTUFBSSxDQUFDLEtBQUssV0FBVyxPQUFRLFFBQU87QUFDcEMsTUFBSSxTQUFTLE1BQU0sSUFBSSxJQUFJO0FBQzNCLE1BQUksQ0FBQyxRQUFRLFFBQVEsSUFBSSxHQUFHO0FBQzFCLGFBQVMsSUFBSSxTQUFTLEtBQUssTUFBTSxLQUFLLFVBQXlCO0FBQy9ELFVBQU0sSUFBSSxNQUFNLE1BQU07QUFBQSxFQUN4QjtBQUNBLE1BQUksT0FBTyxXQUFXLFNBQVMsS0FBSyxVQUFVLFNBQVMsZUFBZTtBQUNwRSxhQUFTLE1BQU0wQixnQ0FBMkMsQ0FBQSxHQUFJLEtBQUssSUFBSTtBQUFBLEVBQ3pFO0FBQ0EsU0FBTztBQUNUO0FBRU8sU0FBUyxhQUFhekIsV0FBbUI7QUFDOUMsUUFBTSxRQUFpQyx1QkFBTyxPQUFPLElBQUk7QUFDekQsUUFBTSxVQUFVLENBQUE7QUFDaEIsYUFBVyxTQUFTQSxXQUFVO0FBQzVCLFVBQU0sT0FBTyxNQUFNLFNBQVMsYUFBYSxTQUFTLEtBQWdCLEVBQUUsV0FBVyxPQUFPO0FBQ3RGLFVBQU0sT0FBTyxPQUFPLEtBQUssUUFBUTtBQUNqQyxLQUFDLDhCQUFnQixDQUFBLElBQUksS0FBSyxLQUFLO0FBQUEsRUFDakM7QUFDQSxTQUFPO0FBQ1Q7QUNqREEsU0FBUyxjQUFjLFFBQWdCLFFBQWdCO0FBQ3JELFFBQU0sUUFBUSxJQUFJLE1BQU0sUUFBUSxNQUFNO0FBQ3RDLFFBQU0sU0FBUztBQUNmLFFBQU0sSUFBSSxhQUFhLE1BQU07QUFDN0IsU0FBTztBQUNUO0FBRUEsU0FBUyxlQUFlLFVBQW9CLE1BQWtCO0FBQzVELFFBQU0sV0FBVyxTQUFTO0FBQzFCLGNBQVksVUFBVSxNQUFNO0FBQzFCLFFBQUksU0FBUyxZQUFZLFNBQVMsT0FBTyxRQUFTO0FBQ2xELFNBQUE7QUFDQSxRQUFJLENBQUMsU0FBUyxTQUFVLGdCQUFlLFNBQVMsUUFBUSxRQUFRO0FBQUEsRUFDbEUsR0FBRyxRQUFRO0FBQ2I7QUFFQSxTQUFTLFNBQVMsUUFBK0IsT0FBZ0I7QUFDL0QsVUFBUSxrQkFBa0IsV0FBVyxPQUFPLFdBQVcsVUFBVSxZQUFZLE1BQU0sRUFBRSxtQkFBbUIsU0FDckcsVUFBVSxVQUFhLE9BQU8sSUFBSSxNQUFNLE1BQU07QUFDbkQ7QUFFQSxTQUFTLE9BQU8sUUFBc0IsT0FBa0IsT0FBZ0I7QUFHdEUsTUFBSSxTQUFTLFFBQVEsS0FBSyxHQUFHO0FBQzNCLGdCQUFZLEtBQUs7QUFDakIsV0FBTztBQUFBLEVBQ1Q7QUFDQSxTQUFPLFFBQVEsS0FBSztBQUNwQixTQUFPLFlBQVksS0FBSyxFQUFFLG1CQUFtQjtBQUMvQztBQUtPLE1BQU0sV0FBNkQ7QUFBQSxFQVF4RSxZQUFZLFNBQXFFO0FBTmpGLFNBQVEsY0FBYyxJQUFJLG9CQUFBO0FBRTFCLFNBQU8sT0FBcUM7QUFLMUMsU0FBSyxVQUFVLFNBQVM7QUFDeEIsU0FBSyxXQUFXLEVBQUUsUUFBUSxFQUFFLFdBQVcsT0FBQSxHQUFVLEdBQUcsU0FBUyxTQUFBO0FBQUEsRUFDL0Q7QUFBQTtBQUFBO0FBQUEsRUFJUSx3QkFDTixVQUNBLE9BQ0FpQixVQUNBLFFBQ0EsT0FDQSxTQUFTLEtBQUssUUFDUjtBQUNOLFFBQUksWUFBWSxPQUFPMUQsV0FBVTtBQUdqQyxVQUFNLFlBQVksVUFBVTtBQUM1QixVQUFNLFNBQVMsQ0FBQyxZQUFxQixVQUFVLE1BQU0sS0FBSyxTQUFTLEtBQUssWUFBWSxPQUFPLFVBQVUsUUFBUSxNQUFNO0FBQ2pILFlBQU1GLFVBQVMsU0FBUyxrQkFBa0I7QUFDMUMsVUFBSSxXQUFXO0FBQ2IsUUFBQUUsV0FBVTtBQUNWO0FBQUEsTUFDRjtBQUNBLGtCQUFZO0FBQ1osVUFBSTtBQUNGLGlCQUFTLE9BQU8sR0FBRyxDQUFDRixTQUFRLFNBQVMsUUFBUTtBQUMzQyxjQUFJLFNBQVMsSUFBSyxPQUFNLE1BQU0sMkNBQTJDO0FBQ3pFLGVBQUssQ0FBQyxXQUFXLFNBQVMsQ0FBQyxNQUFNLE1BQU00RCxVQUFTNUQsT0FBTSxFQUFHO0FBRXpELFVBQUFFLFdBQVU7QUFDVixjQUFJLGdCQUFnQixTQUFTO0FBQzdCLGVBQUssWUFBWSxRQUFRLGNBQWMsVUFBVSxNQUFNO0FBR3ZELGdCQUFNLFFBQVEsYUFBYSxjQUFjLFlBQVksWUFBWTtBQUNqRSxrQkFBUSxNQUFNLEtBQUssZUFBZSxPQUFPMEQsUUFBTyxHQUFHLEtBQUs7QUFFeEQsY0FBSSxDQUFDLE1BQU8sZ0JBQWVBLFFBQU87QUFDbEMsY0FBSSxXQUFXLENBQUMsUUFBUSxDQUFDNUQsU0FBUSxRQUFTLGVBQWMsU0FBUyxVQUFBLEdBQWEsUUFBUTtBQUN0RixjQUFJLENBQUNFLFlBQVcsQ0FBQ0YsU0FBUSxXQUFXLGFBQWEsU0FBVSxlQUFjLFNBQVMsV0FBQSxHQUFjLFFBQVE7QUFDeEcsY0FBSSxDQUFDRSxTQUFTO0FBQUEsUUFDaEI7QUFBQSxNQUNGLFNBQVNELFFBQU87QUFDZCxZQUFJLFlBQVkyRCxRQUFPLEVBQUUsb0JBQW9CLFVBQVU7QUFHckQsZ0JBQU0sTUFBTUEsVUFBUyxRQUFXLE9BQU87QUFBQSxRQUN6QztBQUNBLGNBQU0zRDtBQUFBLE1BQ1IsVUFBQTtBQUNFLG9CQUFZO0FBQUEsTUFDZDtBQUFBLElBQ0YsQ0FBQyxDQUFDO0FBQ0YsYUFBUyxVQUFVLE1BQU0sT0FBTyxLQUFLO0FBQ3JDLFdBQU8sSUFBSTtBQUFBLEVBQ2I7QUFBQSxFQUVPLGFBQWEsS0FBNEI7QUFDOUMsVUFBTSxRQUFRLEtBQUssU0FBUyxHQUFHO0FBQy9CLFdBQU8sTUFBTSxVQUFOLE1BQU0sUUFBVSxlQUFlLE1BQU0sU0FBMkI7QUFBQSxFQUN6RTtBQUFBO0FBQUEsRUFHUSxZQUFZLFFBQW1CO0FBQ3JDLFVBQU0sT0FBTyxvQkFBSSxJQUFJLENBQUMsYUFBYSxDQUFDO0FBQ3BDLGFBQVMsUUFBUSxPQUFPLGVBQWUsTUFBTSxHQUFHLFNBQVMsVUFBVSxPQUFPLFdBQVcsUUFBUSxPQUFPLGVBQWUsS0FBSyxHQUFHO0FBQ3pILGlCQUFXLE9BQU8sT0FBTyxvQkFBb0IsS0FBSyxHQUFHO0FBQ25ELFlBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxXQUFXLFFBQVEsR0FBRyxFQUFHO0FBQzlDLGFBQUssSUFBSSxHQUFHO0FBQ1osY0FBTSxRQUFRLENBQUMsV0FBVyxPQUFPLEdBQUcsR0FBRyxPQUFPLE9BQU8sR0FBRztBQUN4RCxZQUFJLE9BQU8sVUFBVSxXQUFZLFFBQU8sR0FBRyxJQUFJLE1BQU0sS0FBSyxNQUFNO0FBQUEsTUFDbEU7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUFBO0FBQUE7QUFBQSxFQUlRLFFBQVEsTUFBK0IsSUFBNEI7QUFDekUsVUFBTSxRQUFRLEtBQUssWUFBWTtBQUMvQixVQUFNLFFBQVE7QUFDZCxVQUFNLFNBQVMsS0FBSztBQUNwQixVQUFNLFVBQVUsTUFBWTtBQUcxQixVQUFJLGFBQWEsY0FBYyxNQUFPLFFBQU8sUUFBUSxTQUFTLElBQUk7QUFDbEUsVUFBSSxRQUFRLFFBQVEsU0FBUyxnQkFBZ0IsbUJBQUE7QUFDN0MsVUFBSTtBQUNGLGFBQUssU0FBUyxPQUFPLFFBQVEsRUFBRTtBQUFBLE1BQ2pDLFNBQVM0RCxRQUFPO0FBQ2QsY0FBTSxXQUFXLE1BQU0sSUFBSSxXQUFXO0FBQ3RDLGNBQU01RCxTQUFRLE9BQU8sYUFBYTRELFFBQU8sVUFBVSxNQUFNLEtBQUssSUFBSSxJQUFJQTtBQUN0RSxZQUFJLFFBQVEsVUFBVyxPQUFNNUQ7QUFDN0Isc0JBQWM0RCxNQUFLO0FBQ25CLGtCQUFVLE1BQU0sWUFBWTVELFFBQU8sVUFBVSxRQUFRLENBQUM7QUFBQSxNQUN4RDtBQUFBLElBQ0Y7QUFDQSxRQUFJLENBQUMsS0FBTSxRQUFPO0FBQ2xCLFVBQU0sT0FBTyxRQUFRLE9BQU87QUFDNUIsb0JBQWdCLFFBQVEsSUFBSTtBQUM1QixXQUFPO0FBQUEsRUFDVDtBQUFBLEVBRU8sVUFDTCxPQUNBLFFBQ0EsV0FDTTtBQUNOLFVBQU0sUUFBUSxNQUFNLFNBQVM7QUFDN0IsUUFBSSxDQUFDLFNBQVMsQ0FBQyxNQUFNLE1BQU0sU0FBUyxFQUFHLFFBQU87QUFDOUMsUUFBSSxVQUFVLE9BQU8sV0FBVyxTQUFVLE1BQUssWUFBWSxNQUFNO0FBQ2pFLFVBQU0sUUFBUSxjQUFjLE1BQU07QUFDbEMsUUFBSTtBQUNGLFdBQUssU0FBUyxPQUFPLFFBQVcsTUFBTSxRQUFRLE1BQU0sS0FBSyxlQUFlLE9BQU8sV0FBVyxLQUFLLEdBQUcsS0FBSyxDQUFDO0FBQ3hHLHFCQUFlLFNBQVM7QUFDeEIsYUFBTztBQUFBLElBQ1QsU0FBU0EsUUFBTztBQUNkLFVBQUksT0FBTyxJQUFJLFNBQVMsTUFBTSxNQUFPLE9BQU0sTUFBTSxTQUFTO0FBQzFELFlBQU1BO0FBQUEsSUFDUjtBQUFBLEVBQ0Y7QUFBQSxFQUtPLGtCQUFrQixNQUFxQixRQUE2QjtBQUN6RSxTQUFLLGNBQWMsTUFBTSxNQUFNO0FBQUEsRUFDakM7QUFBQSxFQUdPLGVBQWUsTUFBa0IsUUFBNkI7QUFDbkUsVUFBTSxVQUFVLEtBQUssTUFBTSxTQUFTLElBQUk7QUFDeEMsUUFBSSxTQUFTLE1BQU0sRUFBRztBQUN0QixVQUFNcEYsUUFBeUIsU0FBUyxlQUFlLFVBQVUsS0FBSyxLQUFLLEtBQUs7QUFDaEYsV0FBTyxRQUFRQSxLQUFJO0FBQ25CLFFBQUksQ0FBQyxXQUFXQSxNQUFLLG1CQUFtQixLQUFNO0FBQzlDLFVBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsVUFBTSxPQUFPLEtBQUssUUFBUSxNQUFNLE1BQU07QUFDcEMsWUFBTSxXQUFXLEtBQUssWUFBWSxPQUFPLElBQUk7QUFDN0MsWUFBTSxXQUFXLEtBQUssWUFBWSxNQUFNLElBQUksV0FBVztBQUd2RCxVQUFJLFlBQVksYUFBYSxZQUFZQSxNQUFLLFNBQVMsWUFBWSxDQUFDLFVBQVUsVUFBVUEsS0FBSSxFQUFHO0FBQy9GLGtCQUFZLFVBQVUsTUFBTTtBQUMxQixZQUFJQSxNQUFLLG1CQUFtQixRQUFRLENBQUMsVUFBVSxXQUFXQSxNQUFLLFNBQVMsVUFBVTtBQUNoRixVQUFBQSxNQUFLLE9BQU87QUFDWix5QkFBZUEsTUFBSyxZQUFZLFFBQVE7QUFBQSxRQUMxQztBQUFBLE1BQ0YsR0FBR0EsS0FBSTtBQUFBLElBQ1QsQ0FBQztBQUdELFFBQUlBLE1BQUssbUJBQW1CLEtBQU0sTUFBQTtBQUFBLFFBQzdCLENBQUFBLE1BQUssaUJBQWlCLENBQUMsSUFBSTtBQUFBLEVBQ2xDO0FBQUEsRUFFTyxvQkFBb0IsTUFBdUIsUUFBcUI7QUFDckUsUUFBSSxDQUFDLE9BQVE7QUFDYixVQUFNK0ksV0FBVTtBQUNoQixRQUFJLENBQUMsS0FBSyxNQUFNLFNBQVMsSUFBSSxHQUFHO0FBQzlCLE1BQUFBLFNBQVEsYUFBYSxLQUFLLE1BQU0sS0FBSyxLQUFLO0FBQzFDO0FBQUEsSUFDRjtBQUVBLGdCQUFZQSxVQUFTLEtBQUssUUFBUSxNQUFNLE1BQU07QUFDNUMsY0FBUSxVQUFVLGFBQWEsS0FBS0EsVUFBUyxLQUFLLE1BQU0sS0FBSyxZQUFZLE9BQU8sSUFBSSxDQUFDO0FBQ3JGLFVBQUksS0FBSyxTQUFTLFFBQVMsY0FBYUEsVUFBUyxLQUFLLFlBQVksTUFBTSxJQUFJLFdBQVcsQ0FBQztBQUFBLElBQzFGLENBQUMsQ0FBQztBQUFBLEVBQ0o7QUFBQSxFQUVPLGtCQUFrQixPQUFzQixTQUFzQjtBQUFBLEVBRXJFO0FBQUE7QUFBQTtBQUFBLEVBSVEsU0FBWSxPQUFjLFFBQWdDLFFBQW9CO0FBQ3BGLFVBQU0sV0FBVyxLQUFLLFlBQVk7QUFDbEMsVUFBTSxZQUFZLEtBQUs7QUFDdkIsU0FBSyxZQUFZLFFBQVE7QUFDekIsU0FBSyxTQUFTO0FBQ2QsUUFBSTtBQUNGLGFBQU8sT0FBQTtBQUFBLElBQ1QsVUFBQTtBQUNFLFdBQUssU0FBUztBQUNkLFdBQUssWUFBWSxRQUFRO0FBQUEsSUFDM0I7QUFBQSxFQUNGO0FBQUEsRUFFUSxLQUFLLGFBQTJCLFFBQTRCO0FBQ2xFLFVBQU0sV0FBVyxJQUFJLFNBQVMsUUFBUSxNQUFNLEtBQUssUUFBUSxVQUFVLEtBQUssWUFBWSxNQUFNLElBQUksV0FBVyxDQUFDO0FBQzFHLFFBQUk7QUFFSixhQUFTLE1BQU0sS0FBSyxRQUFRLFlBQVksQ0FBQyxFQUFFLENBQUMsR0FBRyxNQUFNO0FBQ25ELFlBQU1TLFVBQVMsSUFBSSxNQUFNLEtBQUssWUFBWSxLQUFLO0FBQy9DLFVBQUksUUFBUUE7QUFDWixVQUFJQztBQUNKLFVBQUk7QUFDSixVQUFJO0FBRUYsUUFBQUEsU0FBUSxZQUFZLEtBQUssQ0FBQyxDQUFBLEVBQUcsTUFBTSxLQUFLLE1BQU07QUFDNUMsa0JBQVEsUUFBUSxJQUFJLFdBQVdELE9BQU0sSUFBSUE7QUFDekMsY0FBSSxPQUFPO0FBQ1QscUJBQVM7QUFDVCxpQkFBSyxZQUFZLFFBQVEsTUFBTSxPQUFPLEtBQUs7QUFBQSxVQUM3QztBQUNBLG1CQUFTO0FBQ1QsaUJBQU8sS0FBSyxTQUFTLFdBQVcsS0FBSyxZQUFZLFFBQVEsS0FBSyxPQUFPLEtBQUs7QUFBQSxRQUM1RSxDQUFDO0FBQUEsTUFDSCxTQUFTcEUsUUFBTztBQUVkLHVCQUFlLFVBQVUsTUFBTTtBQUM3QixtQkFBUztBQUNULG1CQUFTLE1BQUE7QUFBQSxRQUNYLENBQUM7QUFDRCxzQkFBY0EsTUFBSztBQUNuQixjQUFNLGFBQWFBLFFBQU8sU0FBUyxPQUFPLFFBQVEsS0FBSyxJQUFJO0FBQUEsTUFDN0Q7QUFDQSxxQkFBZSxVQUFVLE1BQU07QUFDN0IsY0FBTSxRQUFRLFNBQVMsTUFBTTtBQUM3QixZQUFJLFVBQVUsT0FBTyxVQUFVcUUsVUFBUyxDQUFDLE9BQU8sUUFBUTtBQUV0RCxnQkFBTSxJQUFJLFFBQVEsT0FBTyxNQUFNLE9BQU8sSUFBSTtBQUMxQyxpQkFBTyxNQUFNLFNBQVMsTUFBTTtBQUM1QixpQkFBTyxNQUFNLEtBQUssTUFBTSxNQUFNO0FBQzlCLDBCQUFnQixPQUFPLFNBQVMsR0FBRztBQUNuQztBQUFBLFFBQ0Y7QUFDQSxpQkFBUztBQUNULGlCQUFTLE1BQUE7QUFDVCxZQUFJLENBQUNBLFVBQVMsU0FBUyxTQUFVO0FBQ2pDLGNBQU0sU0FBUyxFQUFFLE9BQUFBLFFBQWMsT0FBYyxTQUFBO0FBQzdDLFlBQUk7QUFDRixlQUFLLFNBQVMsT0FBTyxRQUFRLE1BQU1BLE9BQU0sQ0FBQyxFQUFFLE9BQU8sTUFBTSxRQUFRLENBQUM7QUFDbEUsY0FBSSxNQUFNLE1BQU8sVUFBUztBQUFBLFFBQzVCLFNBQVNyRSxRQUFPO0FBRWQsbUJBQVMsTUFBQTtBQUNULGdCQUFNQTtBQUFBLFFBQ1I7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNILENBQUMsQ0FBQztBQUFBLEVBQ0o7QUFBQSxFQUVRLE9BQU8sTUFBdUIsTUFBcUIsUUFBc0IsU0FBMkI7QUFDMUcsVUFBTSxnQkFBZ0IsS0FBSyxZQUFZO0FBQ3ZDLFVBQU0sV0FBVyxJQUFJLFNBQVMsUUFBUSxRQUFRLEtBQUssUUFBUSxVQUFVLGNBQWMsSUFBSSxXQUFXLENBQUM7QUFDbkcsVUFBTSxVQUFVLFdBQVcsb0JBQUksSUFBQTtBQUUvQixVQUFNLFNBQVMsRUFBRSxTQUFBO0FBQ2pCLFVBQU0sU0FBUyxDQUFDLE9BQWMsUUFBa0IsUUFBUSxXQUN0RCxLQUFLLFNBQVMsT0FBTyxPQUFPLE1BQU0sS0FBSyxjQUFjLE1BQU0sTUFBTSxDQUFDO0FBRXBFLGFBQVMsTUFBTSxLQUFLLFFBQVEsTUFBTSxNQUFNO0FBQ3RDLFVBQUk7QUFDRixjQUFNLENBQUMsTUFBTSxVQUFVLFFBQVEsSUFBSSxLQUFLLFlBQVksUUFBUSxLQUFLLE9BQU8sZUFBZSxNQUFNO0FBRzdGLGNBQU1DLFdBQVUsV0FBVyxvQkFBSSxJQUFBO0FBQy9CLGNBQU0sUUFBbUIsQ0FBQTtBQUN6QixZQUFJLFFBQVE7QUFDWixjQUFNLFdBQVcsQ0FBQyxTQUFrQjtBQUNsQyxnQkFBTSxRQUFRLElBQUksV0FBVyxlQUFlLFFBQVcsQ0FBQyxDQUFDLE9BQU87QUFDaEUsZ0JBQU0sSUFBSSxNQUFNLElBQUk7QUFDcEIsY0FBSSxTQUFVLE9BQU0sSUFBSSxVQUFVLE9BQU87QUFDekMsaUJBQU87QUFBQSxRQUNUO0FBQ0EsbUJBQVcsUUFBUSxVQUFVO0FBQzNCLGNBQUksU0FBUyxTQUFVO0FBQ3ZCLGNBQUksU0FBUztBQUNYLGtCQUFNLFFBQVEsU0FBUyxJQUFJO0FBQzNCLGtCQUFNLE1BQU0sS0FBSyxZQUFZLFFBQVEsUUFBUSxPQUFPLEtBQUs7QUFDekQsZ0JBQUksS0FBSyxTQUFTLGlCQUFpQkEsU0FBUSxJQUFJLEdBQUcsR0FBRztBQUNuRCxzQkFBUSxLQUFLLDhDQUE4QyxHQUFHLHFCQUFxQjtBQUFBLFlBQ3JGO0FBQ0EsWUFBQUEsU0FBUSxJQUFJLEtBQUssS0FBSztBQUFBLFVBQ3hCLE1BQU8sT0FBTSxLQUFLLElBQUk7QUFBQSxRQUN4QjtBQUNBLHVCQUFlLFVBQVUsTUFBTTtBQUM3QixjQUFJQSxTQUFTLFFBQU8sVUFBVSxVQUFVLFNBQVNBLFVBQVMsS0FBSyxTQUFTLFVBQVUsS0FBSyxTQUFTLFFBQVEsTUFBTTtBQUM5RyxtQkFBUyxNQUFBO0FBQ1QscUJBQVcsUUFBUSxPQUFPO0FBQ3hCLGdCQUFJLFNBQVMsU0FBVTtBQUN2QixtQkFBTyxTQUFTLElBQUksR0FBRyxRQUFRO0FBQUEsVUFDakM7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNILFNBQVNELFFBQU87QUFDZCx1QkFBZSxVQUFVLE1BQU07QUFDN0IsbUJBQVMsTUFBQTtBQUNULG1CQUFTLE1BQUE7QUFBQSxRQUNYLENBQUM7QUFDRCxjQUFNQTtBQUFBLE1BQ1I7QUFBQSxJQUNGLENBQUMsQ0FBQztBQUFBLEVBQ0o7QUFBQSxFQUVRLGVBQWUsT0FBb0MsUUFBdUIsUUFBUSxPQUFPLElBQUksTUFBTSxHQUFTO0FBQ2xILFFBQUksVUFBVTtBQUNkLFVBQU0sZUFBZSxLQUFLLFlBQVk7QUFFdEMsVUFBTSxRQUFRLGFBQWEsSUFBSSxXQUFXLEdBQUcsa0JBQWtCO0FBQy9ELFdBQU8sVUFBVSxNQUFNLFVBQVUsQ0FBQyxPQUFPLFNBQVM7QUFDaEQsVUFBSSxTQUFTLFFBQVEsS0FBSyxFQUFHO0FBQzdCLFlBQU0sT0FBTyxNQUFNLFNBQVM7QUFDNUIsVUFBSSxLQUFLLFNBQVMsV0FBVztBQUMzQixjQUFNLEtBQUs7QUFFWCxjQUFNLFFBQVEsU0FBUyxJQUFJLElBQUk7QUFDL0IsY0FBTSxPQUFPLE1BQU0sV0FBVyxDQUFDO0FBQy9CLFlBQUksUUFBUSxNQUFNLFdBQVcsTUFBTSxFQUFHLGVBQWMsS0FBSyxNQUFNO0FBQy9ELFlBQUksTUFBTSxLQUFLLFdBQVcsT0FBTyxHQUFHO0FBQ2xDLGVBQUssTUFBTXNFLHVCQUFrQyxFQUFFLE1BQU0sS0FBSyxLQUFLLE1BQU0sQ0FBQyxLQUFLLEdBQUcsSUFBSTtBQUFBLFFBQ3BGO0FBR0EsY0FBTSxPQUFPLE1BQU0sV0FBVyxNQUFNO0FBQ3BDLFlBQUksTUFBTTtBQUNSLGdCQUFNLFFBQVEsS0FBSyxZQUFZLFFBQVEsSUFBSSxXQUFXLEtBQUssWUFBWSxLQUFLO0FBQzVFLGNBQUksYUFBYSxPQUFPO0FBR3RCLGtCQUFNLFNBQW9CLFNBQVMsY0FBYyxLQUFLO0FBQ3RELG1CQUFPLGlCQUFpQixLQUFLLFFBQVEsUUFBVyxNQUFNO0FBQ3BELG9CQUFNLE1BQU0sTUFBTTtBQUNsQixvQkFBTSxLQUFBO0FBQ04sa0JBQUk7QUFBRSxxQkFBSyxZQUFZLFFBQVEsS0FBSyxLQUFLO0FBQUEsY0FBRyxVQUFBO0FBSTFDLDJCQUFXLE9BQU8sT0FBTyxLQUFLLEdBQUcsR0FBRztBQUNsQyxzQkFBSSxFQUFFLE9BQU8sTUFBTSxRQUFTLE9BQU0sSUFBSSxLQUFLLFFBQVEsU0FBUyxJQUFJLEdBQUcsSUFBSSxNQUFTO0FBQUEsZ0JBQ2xGO0FBQUEsY0FDRjtBQUFBLFlBQ0YsQ0FBQztBQUNELGdCQUFJLENBQUMsT0FBTyxRQUFRLFFBQVEsS0FBSyxFQUFHO0FBQ3BDLHNCQUFVLE1BQU0sS0FBSyxZQUFZLFFBQVEsS0FBSyxLQUFLLENBQUM7QUFBQSxVQUN0RCxNQUFPLE1BQUssWUFBWSxRQUFRLEtBQUssS0FBSztBQUFBLFFBQzVDO0FBRUEsWUFBSSxNQUFNLFNBQVMsU0FBUztBQUMxQixlQUFLLE9BQU8sTUFBTSxJQUFJLFFBQVEsTUFBTSxXQUFXLE1BQU0sQ0FBQztBQUN0RDtBQUFBLFFBQ0Y7QUFDQSxZQUFJLE1BQU07QUFDUixnQkFBTSxjQUE0QixDQUFDLENBQUMsSUFBSSxJQUFJLENBQUM7QUFDN0MsaUJBQU8sTUFBTSxPQUFPLEdBQUcsU0FBUyxXQUFXO0FBQ3pDLGtCQUFNLE9BQU8sTUFBTSxPQUFPO0FBQzFCLGtCQUFNLE9BQU8sU0FBUyxNQUFNLElBQUk7QUFDaEMsa0JBQU0sU0FBUyxLQUFLLFdBQVcsQ0FBQztBQUNoQyxnQkFBSSxDQUFDLFFBQVEsS0FBSyxXQUFXLE9BQU8sRUFBRztBQUN2Qyx3QkFBWSxLQUFLLENBQUMsTUFBTSxRQUFRLEtBQUssV0FBVyxNQUFNLENBQUMsQ0FBQztBQUN4RDtBQUNBLGdCQUFJLE9BQU8sU0FBUyxRQUFTO0FBQUEsVUFDL0I7QUFDQSxlQUFLLEtBQUssYUFBYSxNQUFNO0FBQzdCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLE9BQU8sTUFBTSxNQUFNO0FBQUEsSUFDMUI7QUFFQSxTQUFLLFlBQVksUUFBUTtBQUFBLEVBQzNCO0FBQUEsRUFFUSxlQUFlLE9BQXVCLE1BQVksTUFBK0I7QUFFdkYsVUFBTSxRQUFRLElBQUksZ0JBQUE7QUFDbEIsUUFBSTtBQUNGLFlBQU0sV0FBVyxVQUFVLE1BQU0sSUFBSSxNQUFNO0FBQUEsUUFDekM7QUFBQSxRQUFZLEtBQUs7QUFBQSxRQUFNLFlBQVk7QUFBQSxRQUFNLGtCQUFrQjtBQUFBLE1BQUEsQ0FDNUQsQ0FBQztBQUNGLFdBQUssWUFBWSxRQUFRO0FBQ3pCLFlBQU1iLFlBQVcsWUFBWSxJQUFJO0FBQ2pDQSxnQkFBUyxrQkFBa0I7QUFDM0IsVUFBSUEsVUFBUyxtQkFBbUIsS0FBTSxpQkFBZ0IsSUFBSTtBQUMxRCxhQUFPO0FBQUEsSUFDVCxTQUFTekQsUUFBTztBQUNkLGlCQUFXLEtBQUs7QUFDaEIsWUFBTUE7QUFBQSxJQUNSO0FBQUEsRUFDRjtBQUFBLEVBRVEsY0FBYyxNQUFxQixRQUF5QztBQUNsRixRQUFJMkQ7QUFDSixVQUFNLFFBQVEsT0FBTyxJQUFJLE1BQU07QUFDL0IsVUFBTSxlQUFlLEtBQUssWUFBWTtBQUN0QyxRQUFJO0FBQ0YsWUFBTSxRQUFRLFNBQVMsSUFBSTtBQUMzQixVQUFJLEtBQUssU0FBUyxVQUFVLE1BQU0sV0FBVyxPQUFPLEtBQUssS0FBSyxLQUFLLFNBQVMsR0FBRyxFQUFHLGVBQWMsS0FBSyxNQUFNO0FBQzNHLFVBQUksS0FBSyxTQUFTLFFBQVE7QUFHeEIsY0FBTSxPQUFPLE1BQU0sV0FBVyxPQUFPLEdBQUcsU0FBUztBQUNqRCxjQUFNLE9BQU8sYUFBYSxJQUFJLFFBQVEsSUFBSSxJQUFJO0FBQzlDLFlBQUksTUFBTTtBQUNSLGVBQUssWUFBWSxRQUFRLGFBQWEsVUFBVTtBQUNoRCxlQUFLLGVBQWUsTUFBTSxNQUFNO0FBQUEsUUFDbEM7QUFDQSxlQUFPO0FBQUEsTUFDVDtBQUVBLFVBQUksS0FBSyxTQUFTLFFBQVE7QUFDeEIsWUFBSSxDQUFDLEtBQUssV0FBVyxlQUFlLEtBQUssVUFBVSxNQUFNO0FBQ3pEO0FBQUEsTUFDRjtBQUVBLE1BQUFBLFdBQVUsU0FBUyxjQUFjLEtBQUssSUFBSTtBQUMxQyxVQUFJQSxvQkFBbUIscUJBQXFCLFVBQVUsSUFBSSxrQkFBa0IsV0FBVyxPQUFPLFNBQVMsTUFBTSxHQUFHO0FBQzlHLGtCQUFVLElBQUlBLFFBQU87QUFBQSxNQUN2QjtBQUNBLG1CQUFhLElBQUksUUFBUUEsUUFBTztBQUdoQyxZQUFNLFlBQVksS0FBSyxTQUFTLEtBQUssSUFBSTtBQUN6QyxVQUFJLGFBQWEsY0FBZSxDQUFBLEVBQXlCLEtBQUssSUFBSSxHQUFHO0FBQ25FLHNCQUFjLEtBQUssTUFBTTtBQUN6QixjQUFNLFdBQVcsTUFBTTtBQUN2QixjQUFNLE9BQU8sVUFBVSxNQUFNLEtBQUssb0JBQW9CLFFBQVEsQ0FBQztBQUMvRCxjQUFNLFFBQVEsYUFBYSxLQUFLLFFBQVE7QUFFeEMsWUFBSSxDQUFDLE9BQU8sUUFBUUEsVUFBUyxLQUFLLEVBQUc7QUFFckMsWUFBSSxTQUFTLFVBQVUsYUFBYSxPQUFPO0FBQ3pDLG9CQUFVLElBQUksTUFBTSxLQUFLO0FBQ3pCLHNCQUFZQSxRQUFPLEVBQUUsaUJBQWlCLEtBQUssUUFBUSxRQUFXLE1BQU07QUFDbEUsZ0JBQUk7QUFBRSxxQkFBTyxPQUFPLE1BQU0sS0FBSyxvQkFBb0IsUUFBUSxDQUFDO0FBQUEsWUFBRyxTQUN4RDNELFFBQU87QUFHWixrQkFBSSxLQUFLLE9BQVEsTUFBSyxPQUFPLFNBQVM7QUFDdEMsMEJBQVkyRCxRQUFPO0FBQ25CLDhCQUFnQkEsUUFBTztBQUN2QixvQkFBTTNEO0FBQUEsWUFDUjtBQUFBLFVBQ0YsQ0FBQztBQUFBLFFBQ0g7QUFFQSxjQUFNLFFBQVEsS0FBSyxTQUFTLEtBQUssSUFBSTtBQUNyQyxZQUFJLE9BQU8sTUFBTTtBQUNmLGdCQUFNLFNBQVMsS0FBSztBQUNwQixvQkFBVSxNQUFNMkQsVUFBUyxPQUFPLGNBQWMsUUFBUSxDQUFDLEtBQUssVUFBVSxhQUFhO0FBQ2pGLGtCQUFNLFFBQVEsV0FBVyxlQUFlLEdBQUcsSUFBSSxNQUFNO0FBQ3JELGtCQUFNLFFBQVEsWUFBWSxTQUFTLEVBQUUsVUFBVSxPQUFPLGFBQWE7QUFDbkUsa0JBQU0sV0FBVyxLQUFLLGVBQWUsS0FBS0EsVUFBUyxXQUFXLENBQUEsSUFBSyxJQUFJO0FBQ3ZFLGdCQUFJLFNBQUEsRUFBWSxNQUFLLHdCQUF3QixVQUFVLE9BQU9BLFVBQVMsY0FBYyxPQUFPLEtBQUs7QUFBQSxVQUNuRyxDQUFDO0FBQ0QsaUJBQU9BO0FBQUEsUUFDVDtBQUVBLFlBQUksT0FBTyxXQUFXO0FBQ3BCLGdCQUFNLFlBQVksS0FBSyxlQUFlLE1BQU0sV0FBNkJBLFVBQVMsSUFBSTtBQUN0RixjQUFJLEtBQUssU0FBUyxZQUFZLHFCQUFxQixRQUFRO0FBQ3pELGtCQUFNLGFBQWEsSUFBSSxNQUFNLGNBQWMsU0FBUztBQUNwRCxzQkFBVSxVQUFVLEtBQUssY0FBYyxLQUFLLFVBQVUsUUFBVyxVQUFVLENBQUM7QUFBQSxVQUM5RTtBQUVBLGVBQUssd0JBQXdCLFdBQVcsS0FBSyxhQUFhLEtBQUssSUFBSSxHQUFHQSxVQUFTLGNBQWMsS0FBSztBQUFBLFFBQ3BHO0FBQ0EsZUFBT0E7QUFBQSxNQUNUO0FBRUEsaUJBQVcsVUFBVSxNQUFNLGVBQWVBLFVBQVMsS0FBSyxhQUFhLElBQUk7QUFDekUsaUJBQVcsUUFBUSxNQUFNLE1BQU8sTUFBSyxPQUFPLE1BQU1BLFFBQU87QUFDekQsaUJBQVcsUUFBUSxNQUFNLFdBQVc7QUFDbEMsY0FBTSxXQUFXLGFBQWEsSUFBSSxXQUFXO0FBQzdDLGNBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsY0FBTSxRQUFRLGdCQUFnQkEsVUFBUyxLQUFLLEtBQUssTUFBTSxDQUFDLEdBQUcsUUFBUTtBQUNuRSxvQkFBWUEsVUFBUyxLQUFLLFFBQVEsTUFBTSxNQUFNO0FBQzVDLGdCQUFNLFFBQVEsS0FBSyxZQUFZLFFBQVEsS0FBSyxLQUFLO0FBQ2pELHNCQUFZLFVBQVUsTUFBTTtBQUMxQixnQkFBSSxDQUFDLFNBQVNBLFFBQU8sS0FBSyxDQUFDLFVBQVUsZUFBZSxLQUFLO0FBQUEsVUFDM0QsR0FBRyxLQUFLO0FBQUEsUUFDVixDQUFDLENBQUM7QUFBQSxNQUNKO0FBRUEsVUFBSSxDQUFDLE9BQU8sUUFBUUEsVUFBUyxLQUFLLEVBQUc7QUFFckMsWUFBTSxVQUFVLE1BQU0sV0FBVyxNQUFNO0FBQ3ZDLFVBQUksU0FBUztBQUNYLGNBQU0sV0FBVyxRQUFRLE1BQU0sS0FBQTtBQUMvQixjQUFNLFdBQVcsYUFBYSxJQUFJLFdBQVc7QUFDN0MsWUFBSSxVQUFVO0FBQ1osbUJBQVMsUUFBUSxJQUFJQTtBQUNyQixzQkFBWUEsVUFBUyxNQUFNO0FBQ3pCLGdCQUFJO0FBQ0Ysa0JBQUksU0FBUyxRQUFRLE1BQU1BLFNBQVMsVUFBUyxRQUFRLElBQUk7QUFBQSxZQUMzRCxTQUFTM0QsUUFBTztBQUNkLDBCQUFZQSxRQUFPLFVBQVUsUUFBUTtBQUFBLFlBQ3ZDO0FBQUEsVUFDRixDQUFDO0FBQUEsUUFDSCxPQUFPO0FBQ0wsdUJBQWEsSUFBSSxVQUFVMkQsUUFBTztBQUFBLFFBQ3BDO0FBQUEsTUFDRjtBQUVBLFVBQUksQ0FBQyxLQUFLLFdBQVcsZUFBZSxLQUFLLFVBQVVBLFFBQU87QUFDMUQsWUFBTSxVQUFVLE1BQU0sV0FBVyxPQUFPO0FBQ3hDLFVBQUksU0FBUztBQUNYLG9CQUFZQSxVQUFTLE1BQU0sS0FBSyxZQUFZLFFBQVEsUUFBUSxPQUFPLFFBQVcsV0FBVyxHQUFHLENBQUEsT0FBTSxLQUFLLFFBQVEsU0FBUyxFQUFFLENBQUM7QUFBQSxNQUM3SCxtQkFBbUJBLFFBQU87QUFDMUIsYUFBT0E7QUFBQSxJQUNULFNBQVMsR0FBRztBQUVWLFVBQUlBLHFCQUFvQkEsUUFBTztBQUMvQixZQUFNLGFBQWEsR0FBRyxLQUFLLElBQUk7QUFBQSxJQUNqQyxVQUFBO0FBQ0UsV0FBSyxZQUFZLFFBQVE7QUFBQSxJQUMzQjtBQUFBLEVBQ0Y7QUFBQSxFQUVRLG9CQUFvQixNQUE4QztBQUN4RSxVQUFNLFNBQThCLENBQUE7QUFDcEMsZUFBVyxPQUFPLE1BQU07QUFDdEIsWUFBTSxNQUFNLElBQUksS0FBSyxNQUFNLEdBQUcsRUFBRSxDQUFDO0FBQ2pDLFVBQUksS0FBSyxTQUFTLGlCQUFpQixPQUFPLEtBQUssR0FBRyxLQUM5QywyQkFBMkIsS0FBSyxJQUFJLEtBQUssS0FBSyxDQUFDLElBQUksTUFBTSxTQUFTLElBQUksR0FBRztBQUMzRSxnQkFBUSxLQUFLLGNBQWMsR0FBRyxLQUFLLElBQUksS0FBSyx1Q0FBdUM7QUFBQSxNQUNyRjtBQUNBLGFBQU8sR0FBRyxJQUFJLEtBQUssWUFBWSxRQUFRLElBQUksT0FBTyxRQUFXLFdBQVc7QUFBQSxJQUMxRTtBQUNBLFdBQU87QUFBQSxFQUNUO0FBQUE7QUFBQSxFQUdRLGdCQUFnQixNQUFZO0FBQUUsb0JBQWdCLElBQUk7QUFBQSxFQUFHO0FBQUEsRUFFdEQsUUFBUSxXQUEwQjtBQUN2QyxvQkFBZ0IsU0FBUztBQUFBLEVBQzNCO0FBQUEsRUFFTyxVQUFVLFdBQW9CLEtBQWEsT0FBZ0MsQ0FBQSxHQUFJO0FBQ3BGLFVBQU0sUUFBUSxLQUFLLGFBQWEsR0FBRztBQUNuQyxVQUFNLFFBQVEsS0FBSyxTQUFTLEdBQUcsRUFBRTtBQUNqQyxXQUFPLEtBQUssVUFBVSxXQUFXLEtBQUssT0FBTyxNQUFNLEtBQUs7QUFBQSxFQUMxRDtBQUFBLEVBRU8sZUFBZSxPQUF1QixXQUF3QixTQUFpQyxDQUFBLEdBQUksU0FBK0I7QUFDdkksVUFBTSxRQUFRLGVBQWUsS0FBSztBQUNsQyxTQUFLLFVBQVUsV0FBVyxPQUFPLE9BQU8sRUFBRSxPQUFBLEdBQWtCLE9BQU8sT0FBTztBQUFBLEVBQzVFO0FBQUEsRUFFUSxVQUFVLFdBQW9CLEtBQWEsT0FBdUIsTUFBK0IsT0FBc0IsU0FBeUI7QUFDdEosVUFBTSxPQUFPLFNBQVMsY0FBYyxHQUFHO0FBQ3ZDLFVBQU0sUUFBUSxNQUFNLFNBQVM7QUFDN0IsUUFBSSxDQUFDLE1BQU87QUFDWixVQUFNLFFBQVEsTUFBTSxPQUFPLElBQUksU0FBUyxNQUFNLFNBQVUsV0FBVyxDQUFDLFFBQUE7QUFDcEUsVUFBTSxXQUFXLEtBQUssZUFBZSxPQUFPLE1BQU0sSUFBSTtBQUV0RCxRQUFJLFNBQVM7QUFDWCxXQUFLLGdCQUFnQixJQUFJO0FBQ3pCO0FBQUEsSUFDRjtBQUNBLFVBQU0sV0FBVyxXQUFXLFNBQVM7QUFDckMsU0FBSyxRQUFRLFNBQVM7QUFDdEIsUUFBSSxTQUFTO0FBQ1gsVUFBSSxTQUFVLFFBQU8sVUFBVSxTQUFTO0FBQ3hDLFdBQUssZ0JBQWdCLElBQUk7QUFDekI7QUFBQSxJQUNGO0FBQ0Esb0JBQWdCLFdBQVcsSUFBSTtBQUMvQixRQUFJLFNBQVM7QUFBRSxpQkFBVyxJQUFJO0FBQUc7QUFBQSxJQUFRO0FBQ3pDLFFBQUk7QUFDRixXQUFLLHdCQUF3QixVQUFVLE9BQU8sSUFBSTtBQUNsRCxhQUFPO0FBQUEsSUFDVCxTQUFTM0QsUUFBTztBQUNkLGlCQUFXLElBQUk7QUFDZixZQUFNQTtBQUFBLElBQ1I7QUFBQSxFQUNGO0FBQUEsRUFFTyxjQUFjMEMsV0FBeUIsYUFBc0MsT0FBOEI7QUFDaEgsV0FBTyxlQUFlQSxXQUFVLENBQUEsV0FBVSxLQUFLLFlBQVksUUFBUSxRQUFRLEtBQUssR0FBRyxjQUFjLENBQUMsV0FBVyxJQUFJLENBQUEsQ0FBRTtBQUFBLEVBQ3JIO0FBQUEsRUFFTyxrQkFBa0IsT0FBNEI7QUFDbkQ7QUFBQSxFQUVGO0FBQUEsRUFFTyxNQUFNLE1BQXNCLE1BQVcsU0FBd0I7QUFDcEUsUUFBSSxPQUFPLFNBQVMsU0FBVSxRQUFPLEVBQUUsU0FBUyxLQUFLLFFBQVEsbUJBQW1CLEVBQUUsRUFBQTtBQUNsRixVQUFNLElBQUksWUFBWSxNQUFNLE1BQU0sRUFBRSxLQUFLLFNBQVM7QUFBQSxFQUNwRDtBQUNGO0FDbm9CQSxTQUFTLFNBQVMsR0FBbUM7QUFDbkQsU0FBTyxPQUFPLE9BQU8sQ0FBQyxFQUFFLENBQUM7QUFDM0I7QUFFTyxTQUFTLEtBQ2QsVUFDMEQ7QUFDMUQsU0FBTztBQUFBLElBQ0wsTUFBTTtBQUFBLElBQ04sV0FBVyxNQUFNLFdBQVcsS0FBSyxRQUFRO0FBQUEsRUFBQTtBQUU3QztBQUVPLFNBQVMsUUFBUSxRQUF3QjtBQUM5QyxRQUFNLFNBQVMsSUFBSSxlQUFBO0FBQ25CLE1BQUk7QUFDRixVQUFNLFFBQVEsT0FBTyxNQUFNLE1BQU07QUFDakMsV0FBTyxLQUFLLFVBQVUsS0FBSztBQUFBLEVBQzdCLFNBQVMsR0FBRztBQUNWLFdBQU8sS0FBSyxVQUFVLENBQUMsYUFBYSxRQUFRLEVBQUUsVUFBVSxPQUFPLENBQUMsQ0FBQyxDQUFDO0FBQUEsRUFDcEU7QUFDRjtBQUVPLFNBQVMsVUFDZCxRQUNBLFFBQ0EsV0FDQSxVQUNNO0FBQ04sUUFBTSxTQUFTLElBQUksZUFBQTtBQUNuQixRQUFNLFFBQVEsT0FBTyxNQUFNLE1BQU07QUFDakMsUUFBTSxhQUFhLElBQUksV0FBVyxFQUFFLFVBQW9CO0FBQ3hELFFBQU0sU0FBUyxXQUFXLFVBQVUsT0FBTyxVQUFVLENBQUEsR0FBSSxTQUFTO0FBQ2xFLFNBQU87QUFDVDtBQVdPLFNBQVMsVUFBVSxRQUFzQjtBQUM5QyxRQUFNLE9BQ0osT0FBTyxPQUFPLFNBQVMsV0FDbkIsU0FBUyxjQUFjLE9BQU8sSUFBSSxJQUNsQyxPQUFPO0FBRWIsTUFBSSxDQUFDLE1BQU07QUFDVCxVQUFNLElBQUk7QUFBQSxNQUNSNkI7QUFBQUEsTUFDQSxFQUFFLE1BQU0sT0FBTyxLQUFBO0FBQUEsSUFBSztBQUFBLEVBRXhCO0FBRUEsUUFBTSxXQUFXLE9BQU8sU0FBUztBQUNqQyxRQUFNLFdBQVcsT0FBTyxTQUFTLFFBQVE7QUFDekMsTUFBSSxDQUFDLFlBQVksYUFBYyxDQUFBLEVBQXlCLFFBQVEsR0FBRztBQUNqRSxVQUFNLElBQUk7QUFBQSxNQUNSQztBQUFBQSxNQUNBLEVBQUUsS0FBSyxTQUFBO0FBQUEsSUFBUztBQUFBLEVBRXBCO0FBRUEsUUFBTSxhQUFhLElBQUksV0FBVyxNQUFNO0FBRXhDLE1BQUksT0FBTyxNQUFNO0FBQ2YsZUFBVyxPQUFPLE9BQU87QUFBQSxFQUMzQjtBQUVBLFNBQU8sV0FBVyxVQUFVLE1BQU0sVUFBVSxPQUFPLElBQUk7QUFDekQ7QUNwRU8sU0FBUyxjQUFjLFdBQTJCLFVBQTBCLElBQXdCO0FsQ1pwRztBa0NhTCxRQUFNLFFBQVEsQ0FBQyxHQUFHLElBQUksSUFBSSxRQUFRLFVBQVUsQ0FBQztBQUM3QyxTQUFPLG1CQUFjLFlBQVk7QUFBQSxJQU0vQixvQkFBb0I7QUFDbEIsVUFBSSxDQUFDLEtBQUssWUFBYTtBQUd2QixVQUFJLEtBQUssVUFBVSxDQUFDLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxRQUFTO0FBQy9ELFVBQUksU0FBUyxTQUFTLElBQUksVUFBVSxlQUFlLE1BQU0sS0FBSyxtQkFBbUI7QUFDakYsV0FBSyxNQUFNO0FBQ1gsV0FBSyxTQUFTLHVCQUFPLE9BQU8sSUFBSTtBQUNoQyxVQUFJO0FBQ0YsbUJBQVcsUUFBUSxNQUFPLE1BQUssT0FBTyxJQUFJLElBQUksT0FBTyxLQUFLLGFBQWEsSUFBSSxDQUFDO0FBQzVFLGFBQUssTUFBTSxVQUFVO0FBQUEsVUFDbkIsTUFBTTtBQUFBLFVBQ04sT0FBTztBQUFBLFVBQ1AsVUFBVSxFQUFFLEdBQUcsUUFBUSxVQUFVLFFBQVEsRUFBRSxZQUFxQjtBQUFBLFVBQ2hFLE1BQU0sS0FBSztBQUFBLFVBQ1gsTUFBTSxRQUFRO0FBQUEsUUFBQSxDQUNmO0FBQUEsTUFDSCxVQUFBO0FBQ0UsWUFBSSxDQUFDLEtBQUssSUFBSyxNQUFLLFNBQVM7QUFBQSxNQUMvQjtBQUFBLElBQ0Y7QUFBQSxJQUVBLHlCQUF5QixNQUFjLFdBQTBCLE9BQXNCO0FBQ3JGLFlBQU0sUUFBUSxLQUFLLFNBQVMsSUFBSTtBQUNoQyxVQUFJLGFBQWEsUUFBUTtBQUFBLElBQzNCO0FBQUEsSUFFQSx1QkFBdUI7QUFJckIsWUFBTSxXQUFXLEtBQUs7QUFDdEIsWUFBTSxRQUFRLENBQUMsS0FBSztBQUNwQixxQkFBZSxNQUFNO0FBQ25CLGNBQU0sTUFBTSxLQUFLO0FBQ2pCLFlBQUksQ0FBQyxPQUFPLGFBQWEsS0FBSyxPQUFRO0FBQ3RDLFlBQUksQ0FBQyxLQUFLLGFBQWE7QUFHckIsZUFBSyxNQUFNO0FBQ1gsZUFBSyxTQUFTLHVCQUFPLE9BQU8sSUFBSTtBQUNoQyxjQUFJO0FBQ0YsZ0JBQUksQ0FBQyxNQUFNLElBQUksWUFBWSxJQUFJLEVBQUc7QUFBQSxVQUNwQyxVQUFBO0FBQVksaUJBQUssU0FBUztBQUFBLFVBQVc7QUFBQSxRQUN2QztBQUNBLFlBQUksU0FBUyxLQUFLLGVBQWUsSUFBSSxpQkFBaUIsT0FBTyxTQUFTO0FBQ3BFLGVBQUssV0FBVztBQUNoQixjQUFJO0FBQUUsaUJBQUssa0JBQUE7QUFBQSxVQUFxQixVQUFBO0FBQVksaUJBQUssV0FBVztBQUFBLFVBQU87QUFBQSxRQUNyRTtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUFBLEdBdkRBLEdBQU8scUJBQXFCLE9BRHZCO0FBMERUOyJ9
