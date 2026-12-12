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
    switch (this.peek().type) {
      case Typeof2:
      case Minus:
      case Bang:
      case Tilde:
      case Dollar:
      case PlusPlus:
      case MinusMinus: {
        const operator = this.advance();
        const right = this.unary();
        return operator.type === Typeof2 ? new Typeof$1(right, operator.line) : new Unary(operator, right, operator.line);
      }
    }
    const expr = this.call();
    const postfix = this.peek().type;
    if (postfix !== PlusPlus && postfix !== MinusMinus) return expr;
    this.advance();
    return new Postfix(expr, postfix === PlusPlus ? 1 : -1, expr.line);
  }
  call() {
    let construct = this.match(New2);
    let expr = this.primary();
    while (true) {
      const operator = this.peek();
      const optional = operator.type === QuestionDot;
      if (optional) this.advance();
      const type = optional ? this.peek().type : operator.type;
      if (type === LeftParen) {
        this.advance();
        const args = this.entries(RightParen, 'Expected ")" after arguments');
        const close = this.previous();
        expr = construct ? new New$1(expr, args, construct.line) : new Call(expr, close, args, close.line, optional);
        construct = void 0;
      } else if (type === LeftBracket) {
        this.advance();
        const key = this.expression();
        this.consume(RightBracket, 'Expected "]" after an index');
        expr = new Get(expr, key, operator.type, operator.line);
      } else if (optional || type === Dot) {
        if (!optional) this.advance();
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
    return this.read(this.chain(expr.entity), expr.key);
  }
  chain(expr, ref) {
    if (expr instanceof Variable) return this.raw(expr);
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
    const ref = { receiver: void 0 };
    const fn = this.read(this.chain(target, ref));
    if (fn === skipped || optional && fn == null) return skipped;
    if (!initial && typeof fn === "function") {
      if (!args.length) return Reflect.apply(fn, ref.receiver, []);
      if (args.length === 1 && !(args[0] instanceof Spread)) {
        return Reflect.apply(fn, ref.receiver, [this.evaluate(args[0])]);
      }
    }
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
  update(target, increment, prefix) {
    if (!(target instanceof Variable || target instanceof Get)) {
      return prefix ? this.error(INVALID_PREFIX_RVALUE, { right: target }, target.line) : this.error(INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
    }
    const { object, key } = this.target(target);
    let value = record(this.recordResults, target, object[key]);
    const previous = increment === 1 ? value++ : value--;
    object[key] = value;
    return prefix ? value : previous;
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmV4cG9ydCBjbGFzcyBFeHByZXNzaW9uUGFyc2VyIHtcbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIHByaXZhdGUgdG9rZW5zOiBUb2tlbltdO1xuICBwcml2YXRlIHNvdXJjZTogc3RyaW5nO1xuXG4gIHB1YmxpYyBwYXJzZSh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHJbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSA9PT0gVG9rZW5UeXBlLkVvZikgcmV0dXJuIFtdO1xuICAgIC8vIE1vc3QgYmluZGluZ3MgaG9sZCBvbmUgZXhwcmVzc2lvbi4gR3JvdyB0aGUgYXJyYXkgb25seSBmb3IgYWRkaXRpb25hbCBzdGF0ZW1lbnRzLlxuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gW3RoaXMuZXhwcmVzc2lvbigpXTtcbiAgICB3aGlsZSAodGhpcy5wZWVrKCkudHlwZSAhPT0gVG9rZW5UeXBlLkVvZikge1xuICAgICAgZXhwcmVzc2lvbnMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgfVxuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHByaXZhdGUgbWF0Y2godHlwZTogVG9rZW5JZCk6IFRva2VuIHwgdW5kZWZpbmVkIHtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSA9PT0gdHlwZSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKCk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB0aGlzLmN1cnJlbnQrKztcbiAgICByZXR1cm4gdG9rZW47XG4gIH1cblxuICBwcml2YXRlIHBlZWsoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnRdO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmV2aW91cygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25zdW1lKHR5cGU6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOLCB0b2tlbiwgeyBtZXNzYWdlOiBtZXNzYWdlLCB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgdG9rZW46IFRva2VuLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdG9rZW4ubGluZSwgY29sOiB0b2tlbi5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9yZWFjaCh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHIge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG5cbiAgICBjb25zdCBuYW1lID0gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdGVkIGFuIEBlYWNoIHZhcmlhYmxlXCIpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLldpdGgpXG4gICAgICA/IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgJ0V4cGVjdGVkIGEgbmFtZSBhZnRlciBcIndpdGhcIicpIDogbnVsbDtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLk9mLCAnRXhwZWN0ZWQgXCJvZlwiIGluIEBlYWNoJyk7XG4gICAgY29uc3QgaXRlcmFibGUgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkVvZiwgXCJFeHBlY3RlZCBlbmQgb2YgQGVhY2hcIik7XG5cbiAgICByZXR1cm4gbmV3IEV4cHIuRWFjaChuYW1lLCBrZXksIGl0ZXJhYmxlLCBuYW1lLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHByZXNzaW9uKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcmVzc2lvbiA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5TZW1pY29sb24pKSB7IC8qIHNraXAgc2VwYXJhdG9ycyAqLyB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb247XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbm1lbnQoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByOiBFeHByLkV4cHIgPSB0aGlzLnBpcGVsaW5lKCk7XG4gICAgaWYgKHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSkgPT09IEFTU0lHTk1FTlQpIHtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgICAgLy8gS2VlcCB0aGUgb3JpZ2luYWwgdGFyZ2V0IGluIHRoZSBjb21wb3VuZCBvcGVyYXRpb24uIFRoZSBpbnRlcnByZXRlclxuICAgICAgLy8gY2FuIHRoZW4gcmV1c2UgaXRzIHJlc29sdmVkIHJlY2VpdmVyIGFuZCBpbmRleCBmb3IgdGhlIHdyaXRlLlxuICAgICAgY29uc3QgdmFsdWUgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuRXF1YWxcbiAgICAgICAgPyByaWdodCA6IG5ldyBFeHByLkJpbmFyeShleHByLCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSByZXR1cm4gbmV3IEV4cHIuQXNzaWduKGV4cHIubmFtZSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSByZXR1cm4gbmV3IEV4cHIuU2V0KGV4cHIuZW50aXR5LCBleHByLmtleSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUsIG9wZXJhdG9yKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHBpcGVsaW5lKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuUGlwZWxpbmUpKSB7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgZXhwciA9IG5ldyBFeHByLlBpcGVsaW5lKGV4cHIsIHJpZ2h0LCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgdGVybmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgdGhlbkV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Db2xvbiwgYEV4cGVjdGVkIFwiOlwiIGFmdGVyIHRlcm5hcnkgPyBleHByZXNzaW9uYCk7XG4gICAgICBjb25zdCBlbHNlRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuVGVybmFyeShleHByLCB0aGVuRXhwciwgZWxzZUV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBudWxsQ29hbGVzY2luZygpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmJpbmFyeSgpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgcmlnaHRFeHByOiBFeHByLkV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuTnVsbENvYWxlc2NpbmcoZXhwciwgcmlnaHRFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIC8vIEJpbmFyeSBvcGVyYXRvcnMgYXNzb2NpYXRlIHRvIHRoZSBsZWZ0LlxuICBwcml2YXRlIGJpbmFyeShtaW4gPSBBU1NJR05NRU5UICsgMSk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGxlZnQgPSB0aGlzLnVuYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IHJhbmsgPSBwcmVjZWRlbmNlKHRoaXMucGVlaygpLnR5cGUpO1xuICAgICAgaWYgKHJhbmsgPCBtaW4pIHJldHVybiBsZWZ0O1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5iaW5hcnkocmFuayArIDEpO1xuICAgICAgY29uc3QgTm9kZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5BbmQgfHwgb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICAgID8gRXhwci5Mb2dpY2FsIDogRXhwci5CaW5hcnk7XG4gICAgICBsZWZ0ID0gbmV3IE5vZGUobGVmdCwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgc3dpdGNoICh0aGlzLnBlZWsoKS50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UeXBlb2Y6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkRvbGxhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czoge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgICBjb25zdCByaWdodDogRXhwci5FeHByID0gdGhpcy51bmFyeSgpO1xuICAgICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICAgID8gbmV3IEV4cHIuVHlwZW9mKHJpZ2h0LCBvcGVyYXRvci5saW5lKSA6IG5ldyBFeHByLlVuYXJ5KG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmNhbGwoKTtcbiAgICBjb25zdCBwb3N0Zml4ID0gdGhpcy5wZWVrKCkudHlwZTtcbiAgICBpZiAocG9zdGZpeCAhPT0gVG9rZW5UeXBlLlBsdXNQbHVzICYmIHBvc3RmaXggIT09IFRva2VuVHlwZS5NaW51c01pbnVzKSByZXR1cm4gZXhwcjtcbiAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuUG9zdGZpeChleHByLCBwb3N0Zml4ID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIGV4cHIubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGNhbGwoKTogRXhwci5FeHByIHtcbiAgICBsZXQgY29uc3RydWN0ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuTmV3KTtcbiAgICBsZXQgZXhwciA9IHRoaXMucHJpbWFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMucGVlaygpO1xuICAgICAgY29uc3Qgb3B0aW9uYWwgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3Q7XG4gICAgICBpZiAob3B0aW9uYWwpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgdHlwZSA9IG9wdGlvbmFsID8gdGhpcy5wZWVrKCkudHlwZSA6IG9wZXJhdG9yLnR5cGU7XG4gICAgICBpZiAodHlwZSA9PT0gVG9rZW5UeXBlLkxlZnRQYXJlbikge1xuICAgICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsIG9wdGlvbmFsKTtcbiAgICAgICAgY29uc3RydWN0ID0gdW5kZWZpbmVkO1xuICAgICAgfSBlbHNlIGlmICh0eXBlID09PSBUb2tlblR5cGUuTGVmdEJyYWNrZXQpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFuIGluZGV4Jyk7XG4gICAgICAgIGV4cHIgPSBuZXcgRXhwci5HZXQoZXhwciwga2V5LCBvcGVyYXRvci50eXBlLCBvcGVyYXRvci5saW5lKTtcbiAgICAgIH0gZWxzZSBpZiAob3B0aW9uYWwgfHwgdHlwZSA9PT0gVG9rZW5UeXBlLkRvdCkge1xuICAgICAgICBpZiAoIW9wdGlvbmFsKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgY29uc3QgbmFtZSA9IHRoaXMucHJvcGVydHlOYW1lKCkgPyB0aGlzLmFkdmFuY2UoKVxuICAgICAgICAgIDogdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdCBwcm9wZXJ0eSBuYW1lIGFmdGVyICcuJ1wiKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBuZXcgRXhwci5LZXkobmFtZSwgbmFtZS5saW5lKSwgb3BlcmF0b3IudHlwZSwgbmFtZS5saW5lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgW10sIGNvbnN0cnVjdC5saW5lKSA6IGV4cHI7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzdG9yZSB0aGUgb3BlbmluZyBwb3NpdGlvbiB3aGVuIHRoZSBwYXJlbnRoZXNlcyBhcmUgYSBncm91cGluZy5cbiAgcHJpdmF0ZSBhcnJvd1BhcmFtcygpOiBUb2tlbltdIHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBwYXJhbXM6IFRva2VuW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gVG9rZW5UeXBlLlJpZ2h0UGFyZW4pIHtcbiAgICAgIGRvIHtcbiAgICAgICAgY29uc3QgcGFyYW0gPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5JZGVudGlmaWVyKTtcbiAgICAgICAgaWYgKCFwYXJhbSkge1xuICAgICAgICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBwYXJhbXMucHVzaChwYXJhbSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUmlnaHRQYXJlbikgJiYgdGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gcGFyYW1zO1xuICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICB9XG5cbiAgLy8gQ2FsbHMsIGxpc3RzIGFuZCBkaWN0aW9uYXJpZXMgc2hhcmUgc2VwYXJhdG9yIGFuZCBzcHJlYWQgc3ludGF4LlxuICBwcml2YXRlIGVudHJpZXMoY2xvc2U6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IEV4cHIuRXhwcltdIHtcbiAgICBjb25zdCB2YWx1ZXM6IEV4cHIuRXhwcltdID0gW107XG4gICAgaWYgKHRoaXMucGVlaygpLnR5cGUgIT09IGNsb3NlKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3REb3REb3QpKSB7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU3ByZWFkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSkpO1xuICAgICAgICB9IGVsc2UgaWYgKGNsb3NlID09PSBUb2tlblR5cGUuUmlnaHRCcmFjZSkge1xuICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMucHJvcGVydHlLZXkoKTtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbG9uKSA/IHRoaXMuZXhwcmVzc2lvbigpIDogbmV3IEV4cHIuVmFyaWFibGUoa2V5LCBrZXkubGluZSk7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU2V0KG51bGwsIG5ldyBFeHByLktleShrZXksIGtleS5saW5lKSwgdmFsdWUsIGtleS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICB0aGlzLmNvbnN1bWUoY2xvc2UsIG1lc3NhZ2UpO1xuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5TmFtZSgpIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIC8vIFRoZSBzeW1ib2xpYyAmJiBhbmQgfHwgdG9rZW5zIHNoYXJlIElEcyB3aXRoIGtleXdvcmQgYWxpYXNlcy5cbiAgICByZXR1cm4gdG9rZW4udHlwZSA9PT0gVG9rZW5UeXBlLklkZW50aWZpZXIgfHwgKHRva2VuLnR5cGUgPj0gVG9rZW5UeXBlLkFuZCAmJiB0b2tlbi5saXRlcmFsICE9IG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmltYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCBsaW5lID0gdG9rZW4ubGluZTtcbiAgICBzd2l0Y2ggKHRva2VuLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkZhbHNlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChmYWxzZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UcnVlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0cnVlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bGw6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKG51bGwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVW5kZWZpbmVkOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh1bmRlZmluZWQsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVtYmVyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RyaW5nOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRlbXBsYXRlOiByZXR1cm4gbmV3IEV4cHIuVGVtcGxhdGUodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JZGVudGlmaWVyOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihbdG9rZW5dLCB0aGlzLmV4cHJlc3Npb24oKSwgbGluZSk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5WYXJpYWJsZSh0b2tlbiwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0UGFyZW46IHtcbiAgICAgICAgY29uc3QgcGFyYW1zID0gdGhpcy5hcnJvd1BhcmFtcygpO1xuICAgICAgICBpZiAocGFyYW1zKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihwYXJhbXMsIHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICAgIGNvbnN0IGV4cHIgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodFBhcmVuLCAnRXhwZWN0ZWQgXCIpXCIgYWZ0ZXIgZXhwcmVzc2lvbicpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuR3JvdXBpbmcoZXhwciwgZXhwci5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFjZTogcmV0dXJuIHRoaXMuZGljdGlvbmFyeSgpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNrZXQ6IHtcbiAgICAgICAgY29uc3QgdmFsdWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhcnJheScpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuTGlzdCh2YWx1ZXMsIHZhbHVlcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuVm9pZDogcmV0dXJuIG5ldyBFeHByLlZvaWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkRlYnVnOiByZXR1cm4gbmV3IEV4cHIuRGVidWcodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGRlZmF1bHQ6IHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiwgdG9rZW4sIHsgdG9rZW46IHRva2VuLmxleGVtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGljdGlvbmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLnByZXZpb3VzKCkubGluZTtcbiAgICBjb25zdCBwcm9wZXJ0aWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNlLCAnRXhwZWN0ZWQgXCJ9XCIgYWZ0ZXIgb2JqZWN0Jyk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkRpY3Rpb25hcnkocHJvcGVydGllcywgcHJvcGVydGllcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eUtleSgpOiBUb2tlbiB7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5wZWVrKCk7XG4gICAgY29uc3QgbmFtZWQgPSB0aGlzLnByb3BlcnR5TmFtZSgpICYmIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCArIDFdLnR5cGUgPT09IFRva2VuVHlwZS5Db2xvbjtcbiAgICBpZiAoIW5hbWVkICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuSWRlbnRpZmllciAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLlN0cmluZyAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLk51bWJlcikge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVksIGtleSwgeyB0b2tlbjoga2V5LmxleGVtZSB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBVTkVYUEVDVEVEX0VPRiwgVU5URVJNSU5BVEVEX0NPTU1FTlQsIFVOVEVSTUlOQVRFRF9TVFJJTkcgfSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIHR5cGUgS2FzcGVyRXJyb3JPcHRpb25zIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gRW5kIG9mZnNldCBhZnRlciBhIGNvbW1lbnQgc3RhcnRpbmcgYXQgdGhlIHNsYXNoLCB6ZXJvIGZvciBkaXZpc2lvbixcbi8vIG9yIC0xIGZvciBhbiB1bnRlcm1pbmF0ZWQgYmxvY2suIExpbmUgY29tbWVudHMgY2FuIGVuZCBhdCBFT0YuXG5leHBvcnQgZnVuY3Rpb24gY29tbWVudEVuZCh0ZXh0OiBzdHJpbmcsIHNsYXNoOiBudW1iZXIpIHtcbiAgY29uc3Qga2luZCA9IHRleHRbc2xhc2ggKyAxXTtcbiAgaWYgKGtpbmQgIT09IFwiL1wiICYmIGtpbmQgIT09IFwiKlwiKSByZXR1cm4gMDtcbiAgY29uc3QgbGluZSA9IGtpbmQgPT09IFwiL1wiO1xuICBjb25zdCBlbmQgPSB0ZXh0LmluZGV4T2YobGluZSA/IFwiXFxuXCIgOiBcIiovXCIsIHNsYXNoICsgMik7XG4gIHJldHVybiBlbmQgPCAwID8gKGxpbmUgPyB0ZXh0Lmxlbmd0aCA6IC0xKSA6IGVuZCArIChsaW5lID8gMSA6IDIpO1xufVxuXG4vLyBzdGFydCBwb2ludHMganVzdCBwYXN0IHRoZSBvcGVuZXIuIENvdW50IGluZGl2aWR1YWwgb2JqZWN0IGJyYWNlcywgaWdub3Jpbmdcbi8vIGRlbGltaXRlcnMgaW5zaWRlIHRoZSBzdHJpbmcgYW5kIGNvbW1lbnQgZm9ybXMgYWNjZXB0ZWQgYnkgU2Nhbm5lci5cbmV4cG9ydCBmdW5jdGlvbiBpbnRlcnBvbGF0aW9uRW5kKHRleHQ6IHN0cmluZywgc3RhcnQ6IG51bWJlciwgcmF3PzogS2FzcGVyRXJyb3JPcHRpb25zKSB7XG4gIGxldCBkZXB0aCA9IDAsIHF1b3RlID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDwgdGV4dC5sZW5ndGg7IGkrKykge1xuICAgIGxldCBjID0gdGV4dFtpXTtcbiAgICBpZiAocmF3ICYmIGMgPT09IFwiJlwiKSB7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJnF1b3Q7XCIsIGkpKSBjID0gJ1wiJztcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImYXBvcztcIiwgaSkpIGMgPSBcIidcIjtcbiAgICB9XG4gICAgaWYgKHF1b3RlKSB7XG4gICAgICBpZiAoYyA9PT0gcXVvdGUpIHF1b3RlID0gXCJcIjtcbiAgICB9IGVsc2UgaWYgKGMgPT09ICdcIicgfHwgYyA9PT0gXCInXCIgfHwgYyA9PT0gXCJgXCIpIHF1b3RlID0gYztcbiAgICBlbHNlIGlmIChjID09PSBcIntcIikgZGVwdGgrKztcbiAgICBlbHNlIGlmIChjID09PSBcIn1cIikge1xuICAgICAgaWYgKGRlcHRoKSBkZXB0aC0tO1xuICAgICAgZWxzZSBpZiAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiB8fCB0ZXh0W2kgKyAxXSA9PT0gXCJ9XCIpIHJldHVybiBpO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gXCIvXCIpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnRFbmQodGV4dCwgaSk7XG4gICAgICBpZiAoZW5kIDwgMCkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgcmF3KTtcbiAgICAgIGlmIChlbmQpIGkgPSBlbmQgLSAxO1xuICAgIH1cbiAgfVxuICBpZiAocXVvdGUpIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9LCByYXcpO1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IFwiVW5jbG9zZWQgaW50ZXJwb2xhdGlvblwiIH0sIHJhdyk7XG59XG4iLCJleHBvcnQgY29uc3QgZGVzY3JpcHRvciA9IE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3I7XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0RpZ2l0KGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gY29kZSA+PSA0OCAmJiBjb2RlIDw9IDU3O1xufVxuXG4vLyBBU0NJSSBsZXR0ZXJzLCBkb2xsYXIgc2lnbiBhbmQgdW5kZXJzY29yZSBhcmUgdmFsaWQgaWRlbnRpZmllciBzdGFydHMuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYShjb2RlOiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIChjb2RlID49IDk3ICYmIGNvZGUgPD0gMTIyKSB8fCAoY29kZSA+PSA2NSAmJiBjb2RlIDw9IDkwKSB8fCBjb2RlID09PSAzNiB8fCBjb2RlID09PSA5NTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQWxwaGFOdW1lcmljKGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gaXNBbHBoYShjb2RlKSB8fCBpc0RpZ2l0KGNvZGUpO1xufVxuIiwiaW1wb3J0IHsgaXNBbHBoYSwgaXNBbHBoYU51bWVyaWMsIGlzRGlnaXQgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgY29tbWVudEVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCB7IGRlZmluaXRpb25zLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIEluZGV4IGNoaWxkcmVuIGJ5IGNoYXJhY3RlciBjb2RlLiBBIGxlYWYgaGFzIGxlbmd0aCB6ZXJvLlxuaW50ZXJmYWNlIE9wZXJhdG9yIGV4dGVuZHMgQXJyYXk8T3BlcmF0b3I+IHtcbiAgdHlwZT86IFRva2VuSWQ7XG59XG5cbi8vIEVhY2ggcHJlZml4IG9mIGEgbXVsdGktY2hhcmFjdGVyIG9wZXJhdG9yIGlzIGl0c2VsZiBhIHZhbGlkIHRva2VuLlxuLy8gQnVpbGQgYSBwcmVmaXggdHJlZSBvbmNlIHRvIG1hdGNoIHRoZSBsb25nZXN0IHNwZWxsaW5nIHdpdGhvdXQgbWFraW5nXG4vLyB0ZW1wb3Jhcnkgc3Vic3RyaW5ncyBvbiBlYWNoIHNjYW4uXG5mdW5jdGlvbiBsb29rdXBUYWJsZXMoKSB7XG4gIGNvbnN0IHdvcmRzOiBSZWNvcmQ8c3RyaW5nLCBUb2tlbklkPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIGNvbnN0IHJvb3Q6IE9wZXJhdG9yID0gW107XG4gIGRlZmluaXRpb25zLmZvckVhY2goKFtuYW1lLCAsIC4uLnN5bWJvbHNdLCBpbmRleCkgPT4ge1xuICAgIGNvbnN0IHR5cGUgPSBpbmRleCBhcyBUb2tlbklkO1xuICAgIGlmICh0eXBlID49IFRva2VuVHlwZS5BbmQpIHdvcmRzW25hbWUudG9Mb3dlckNhc2UoKV0gPSB0eXBlO1xuICAgIGZvciAoY29uc3Qgc3ltYm9sIG9mIHN5bWJvbHMpIHtcbiAgICAgIGxldCBub2RlID0gcm9vdDtcbiAgICAgIGZvciAoY29uc3QgY2hhciBvZiBzeW1ib2wpIHtcbiAgICAgICAgbm9kZSA9IG5vZGVbY2hhci5jaGFyQ29kZUF0KDApXSA/Pz0gW107XG4gICAgICB9XG4gICAgICBub2RlLnR5cGUgPSB0eXBlO1xuICAgIH1cbiAgfSk7XG4gIHJldHVybiB7IHdvcmRzOiB3b3Jkcywgb3BlcmF0b3JzOiByb290IH07XG59XG5jb25zdCB0YWJsZXMgPSAvKiBAX19QVVJFX18gKi8gbG9va3VwVGFibGVzKCk7XG5cbi8vIFN0aWNreSBtYXRjaGluZyBzdGFydHMgYXQgdGhlIGRpZ2l0IGFscmVhZHkgcmVjb2duaXplZCBieSB0aGUgc2Nhbm5lci5cbi8vIEtlZXAgdGhlIGZ1bGwgc3BlbGxpbmcsIGluY2x1ZGluZyBhbnkgaW5jb21wbGV0ZSBleHBvbmVudCwgaW4gb25lIHRva2VuLlxuY29uc3QgbnVtYmVyID0gL1xcZCsoPzpcXC5cXGQrKT8oPzpbZUVdWystXT9cXGQqKT8veTtcblxuZXhwb3J0IGNsYXNzIFNjYW5uZXIge1xuICAvKiogU291cmNlIGZyb20gdGhlIG1vc3QgcmVjZW50IHNjYW4uICovXG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgLyoqIFRva2VucyBlbWl0dGVkIHNvIGZhciwgaW5jbHVkaW5nIGEgcGFydGlhbCByZXN1bHQgaWYgc2Nhbm5pbmcgZmFpbHMuICovXG4gIHB1YmxpYyB0b2tlbnM6IFRva2VuW107XG5cbiAgcHVibGljIHNjYW4oc291cmNlOiBzdHJpbmcpOiBUb2tlbltdIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBjb25zdCB0b2tlbnM6IFRva2VuW10gPSBbXTtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICAvLyBDb2x1bW5zIGNvdW50IGZyb20gdGhlIG1vc3QgcmVjZW50IG5ld2xpbmUgdG8gdGhlIGVuZCBvZiBlYWNoIHRva2VuLlxuICAgIGxldCBjdXJyZW50ID0gMCwgbGluZSA9IDEsIGxpbmVTdGFydCA9IDA7XG5cbiAgICB3aGlsZSAoY3VycmVudCA8IHNvdXJjZS5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gY3VycmVudDtcbiAgICAgIGNvbnN0IGNoYXIgPSBzb3VyY2VbY3VycmVudCsrXTtcbiAgICAgIGlmIChjaGFyID09PSBcIlxcblwiKSB7XG4gICAgICAgIGxpbmUrKztcbiAgICAgICAgbGluZVN0YXJ0ID0gY3VycmVudDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAoY2hhciA9PT0gXCIgXCIgfHwgY2hhciA9PT0gXCJcXHRcIiB8fCBjaGFyID09PSBcIlxcclwiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY29kZSA9IHNvdXJjZS5jaGFyQ29kZUF0KHN0YXJ0KTtcbiAgICAgIGNvbnN0IGNvbW1lbnQgPSBjaGFyID09PSBcIi9cIiAmJiBjb21tZW50RW5kKHNvdXJjZSwgc3RhcnQpO1xuICAgICAgbGV0IHR5cGU6IFRva2VuSWQsIHRleHQ6IHN0cmluZywgbGl0ZXJhbDogc3RyaW5nIHwgbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBpZiAoY29tbWVudCB8fCBjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSB7XG4gICAgICAgIC8vIE9ubHkgc3RyaW5ncyBhbmQgY29tbWVudHMgY2FuIHNwYW4gbGluZXMuIEEgbWlzc2luZyB0ZXJtaW5hdG9yXG4gICAgICAgIC8vIHN0aWxsIGFkdmFuY2VzIHRvIEVPRiBzbyB0aGUgZGlhZ25vc3RpYyBoYXMgdGhlIHJpZ2h0IGxvY2F0aW9uLlxuICAgICAgICBjb25zdCBlbmQgPSBjb21tZW50IHx8IHNvdXJjZS5pbmRleE9mKGNoYXIsIGN1cnJlbnQpO1xuICAgICAgICB3aGlsZSAoY3VycmVudCA8IChlbmQgPCAwID8gc291cmNlLmxlbmd0aCA6IGVuZCkpIHtcbiAgICAgICAgICBpZiAoc291cmNlW2N1cnJlbnQrK10gPT09IFwiXFxuXCIpIHtcbiAgICAgICAgICAgIGxpbmUrKztcbiAgICAgICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChlbmQgPCAwKSB7XG4gICAgICAgICAgY29uc3QgbG9jYXRpb24gPSB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH07XG4gICAgICAgICAgaWYgKGNvbW1lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgbG9jYXRpb24pO1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IGNoYXIgfSwgbG9jYXRpb24pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjb21tZW50KSBjb250aW51ZTtcbiAgICAgICAgdHlwZSA9IGNoYXIgPT09IFwiYFwiID8gVG9rZW5UeXBlLlRlbXBsYXRlIDogVG9rZW5UeXBlLlN0cmluZztcbiAgICAgICAgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQuc2xpY2UoMSwgLTEpO1xuICAgICAgfSBlbHNlIGlmIChpc0FscGhhKGNvZGUpKSB7XG4gICAgICAgIHdoaWxlIChpc0FscGhhTnVtZXJpYyhzb3VyY2UuY2hhckNvZGVBdChjdXJyZW50KSkpIGN1cnJlbnQrKztcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICAgIHR5cGUgPSB0YWJsZXMud29yZHNbdGV4dC50b0xvd2VyQ2FzZSgpXSA/PyBUb2tlblR5cGUuSWRlbnRpZmllcjtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQ7XG4gICAgICB9IGVsc2UgaWYgKGlzRGlnaXQoY29kZSkpIHtcbiAgICAgICAgbnVtYmVyLmxhc3RJbmRleCA9IHN0YXJ0O1xuICAgICAgICBudW1iZXIudGVzdChzb3VyY2UpO1xuICAgICAgICBjdXJyZW50ID0gbnVtYmVyLmxhc3RJbmRleDtcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICAgIHR5cGUgPSBUb2tlblR5cGUuTnVtYmVyO1xuICAgICAgICBsaXRlcmFsID0gTnVtYmVyKHRleHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGV0IG9wID0gdGFibGVzLm9wZXJhdG9yc1tjb2RlXTtcbiAgICAgICAgaWYgKCFvcCkge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSLCB7IGNoYXI6IGNoYXIgfSxcbiAgICAgICAgICAgIHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfSk7XG4gICAgICAgIH1cbiAgICAgICAgd2hpbGUgKG9wLmxlbmd0aCkge1xuICAgICAgICAgIGNvbnN0IGxvbmdlciA9IG9wW3NvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpXTtcbiAgICAgICAgICBpZiAoIWxvbmdlcikgYnJlYWs7XG4gICAgICAgICAgY3VycmVudCsrO1xuICAgICAgICAgIG9wID0gbG9uZ2VyO1xuICAgICAgICB9XG4gICAgICAgIHR5cGUgPSBvcC50eXBlO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbih0eXBlLCB0ZXh0LCBsaXRlcmFsLCBsaW5lLCBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSkpO1xuICAgIH1cbiAgICB0b2tlbnMucHVzaChuZXcgVG9rZW4oVG9rZW5UeXBlLkVvZiwgXCJcIiwgbnVsbCwgbGluZSwgMCkpO1xuICAgIHJldHVybiB0b2tlbnM7XG4gIH1cbn1cbiIsIi8vIFY4IG1heSBrZWVwIGV2ZXJ5IHJlY2VpdmVyIG9uIHRoZSBjYWxsIHN0YWNrIHJlYWNoYWJsZSB2aWEgc2lnbmFsLnJlYXNvbi5cbi8vIFJlc29sdmUgdGhlIGxhenkgc3RhY2sgYmVmb3JlIHNoYXJpbmcgYSBmcmVzaCBjYW5jZWxsYXRpb24gd2l0aCBsaXN0ZW5lcnMuXG5leHBvcnQgZnVuY3Rpb24gYWJvcnRPd25lcihvd25lcj86IEFib3J0Q29udHJvbGxlcikge1xuICBpZiAoIW93bmVyKSByZXR1cm47XG4gIGNvbnN0IHJlYXNvbiA9IG5ldyBET01FeGNlcHRpb24oXCJPcGVyYXRpb24gYWJvcnRlZFwiLCBcIkFib3J0RXJyb3JcIik7XG4gIHRyeSB7IHZvaWQgcmVhc29uLnN0YWNrOyB9IGNhdGNoIHsgLyogY3VzdG9tIHN0YWNrIGZvcm1hdHRlciAqLyB9XG4gIG93bmVyLmFib3J0KHJlYXNvbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvbkFib3J0KHNpZ25hbDogQWJvcnRTaWduYWwgfCB1bmRlZmluZWQsIHN0b3A6ICgpID0+IHZvaWQpIHtcbiAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgc3RvcCgpO1xuICBlbHNlIHNpZ25hbD8uYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3AsIHsgb25jZTogdHJ1ZSB9KTtcbn1cbiIsIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG4vLyBDb25zdW1lcnMgdGFyZ2V0aW5nIEVTMjAyMCBuZWVkIG5vIGFtYmllbnQgV2Vha1JlZiBkZWNsYXJhdGlvbi5cbnR5cGUgUmVmZXJlbmNlPFQ+ID0geyBkZXJlZigpOiBUIHwgdW5kZWZpbmVkIH07XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8UmVmZXJlbmNlPG9iamVjdD4sIFJlcG9ydD4+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiB3ZWFrPFQgZXh0ZW5kcyBvYmplY3Q+KG93bmVyOiBUKTogUmVmZXJlbmNlPFQ+IHwgZmFsc2Uge1xuICByZXR1cm4gdHlwZW9mIFdlYWtSZWYgIT09IFwidW5kZWZpbmVkXCIgJiYgbmV3IFdlYWtSZWYob3duZXIpO1xufVxuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFJlZmVyZW5jZTxvYmplY3Q+LCBlcnJvcjogdW5rbm93bikge1xuICBjb25zdCBvd25lciA9IHJlZi5kZXJlZigpO1xuICBpZiAob3duZXIpIGhhbmRsZXJzLmdldChvd25lcik/LmdldChyZWYpPy4oZXJyb3IpO1xufVxuXG4vLyBLZWVwIGF3YWl0IGluIGl0cyBvd24gZnJhbWUgc28gYSBzdXNwZW5kZWQgY29udGludWF0aW9uIGNhbm5vdCByZXRhaW4gdGhlXG4vLyBvd25lci4gTmF0aXZlIGFzc2ltaWxhdGlvbiBhbHNvIGhhbmRsZXMgdGhlbmFibGVzIHdpdGhvdXQgcmVhZGluZyB0aGVuIHR3aWNlLlxuYXN5bmMgZnVuY3Rpb24gc2V0dGxlKHJlc3VsdDogdW5rbm93biwgcmVwb3J0OiBSZXBvcnQpIHtcbiAgdHJ5IHsgYXdhaXQgcmVzdWx0OyB9IGNhdGNoIChlcnJvcikgeyByZXBvcnQoZXJyb3IpOyB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckZhaWx1cmUob3duZXI6IG9iamVjdCB8IHVuZGVmaW5lZCwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmVSZXN1bHQocmVzdWx0OiB1bmtub3duLCBvd25lcj86IG9iamVjdCwgcmVwb3J0PzogUmVwb3J0KSB7XG4gIGlmICghcmVzdWx0IHx8ICh0eXBlb2YgcmVzdWx0ICE9PSBcIm9iamVjdFwiICYmIHR5cGVvZiByZXN1bHQgIT09IFwiZnVuY3Rpb25cIikpIHJldHVybjtcbiAgLy8gQXZvaWQgc2NoZWR1bGluZyB3b3JrIGZvciBzeW5jaHJvbm91cyBvYmplY3QgcmVzdWx0cy4gRm9yIGEgY3VzdG9tXG4gIC8vIHRoZW5hYmxlLCByZWFkIHRoZSBtZXRob2Qgb25jZSBhbmQga2VlcCBvbmx5IGl0cyBhZG9wdGVkIHByb21pc2UuXG4gIHRyeSB7XG4gICAgaWYgKCEocmVzdWx0IGluc3RhbmNlb2YgUHJvbWlzZSkpIHtcbiAgICAgIGNvbnN0IHRoZW4gPSAocmVzdWx0IGFzIFByb21pc2VMaWtlPHVua25vd24+KS50aGVuO1xuICAgICAgaWYgKHR5cGVvZiB0aGVuICE9PSBcImZ1bmN0aW9uXCIpIHJldHVybjtcbiAgICAgIHJlc3VsdCA9IFByb21pc2UucmVzb2x2ZSh7IHRoZW46IEZ1bmN0aW9uLnByb3RvdHlwZS5iaW5kLmNhbGwodGhlbiwgcmVzdWx0KSB9KTtcbiAgICB9XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgcmVzdWx0ID0gUHJvbWlzZS5yZWplY3QoZXJyb3IpO1xuICB9XG4gIHJlcG9ydCA/Pz0gcmVuZGVyRmFpbHVyZS5iaW5kKG51bGwsIG93bmVyKTtcbiAgY29uc3QgcmVmID0gb3duZXIgJiYgd2Vhayhvd25lcik7XG4gIGlmIChyZWYpIHtcbiAgICBsZXQgcGVuZGluZyA9IGhhbmRsZXJzLmdldChvd25lcik7XG4gICAgaWYgKCFwZW5kaW5nKSBoYW5kbGVycy5zZXQob3duZXIsIHBlbmRpbmcgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCJpbXBvcnQgeyBvbkFib3J0IH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIExpc3RlbmVyID0gKCkgPT4gdm9pZDtcbi8vIFRoZSBzYW1lIGNhbGxhYmxlIG93bnMgaXRzIHJlYWQgY3Vyc29yLCBkZXBlbmRlbmNpZXMgYW5kIHF1ZXVlIGVudHJ5LlxudHlwZSBTdWJzY3JpYmVyID0gTGlzdGVuZXIgJiB7XG4gIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+O1xuICAvLyBVbmRlZmluZWQgbWVhbnMgaWRsZS4gTnVsbCBxdWV1ZXMgYSBydW4gd2l0aCBubyBpbmNvbWluZyB3cml0ZS5cbiAgY2F1c2U/OiBXcml0ZSB8IG51bGw7XG4gIGN1cnNvcj86IG51bWJlcjtcbiAgZGVwcz86IFNpZ25hbDxhbnk+W107XG4gIHN0b3BwZWQ/OiBib29sZWFuO1xuICBydW5uaW5nPzogYm9vbGVhbjtcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1F1ZXVlZChydW4/OiBTdWJzY3JpYmVyKSB7XG4gIHJldHVybiBydW4/LmNhdXNlICE9PSB1bmRlZmluZWQ7XG59XG5cbi8vIFRoZSBmaXJzdCB0cmFja2VkIHJlYWQgYWx3YXlzIGluc3RhbGxzIGEgcHJpdmF0ZSBsaXN0LiBCaW5kaW5ncyB0aGF0XG4vLyByZWFkIG9ubHkgcGxhaW4gdmFsdWVzIG5ldmVyIG5lZWQgdG8gYWxsb2NhdGUgYSBkZXBlbmRlbmN5IGFycmF5LlxuY29uc3QgZW1wdHlEZXBlbmRlbmNpZXM6IFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBhY3RpdmVFZmZlY3Q6IFN1YnNjcmliZXIgfCB1bmRlZmluZWQ7XG5cbi8vIEEgc3RydWN0dXJhbCByZW5kZXIgbWF5IGJlIGNhbmNlbGVkLiBMZWF2ZSB0aGUgY3VycmVudCBiaW5kaW5nJ3Ncbi8vIHN1YnNjcmlwdGlvbnMgaW50YWN0IHVudGlsIGl0IGlzIGFjdHVhbGx5IHJlZnJlc2hlZCBvciBkaXNwb3NlZC5cbmV4cG9ydCBmdW5jdGlvbiByZXRhaW5EZXBlbmRlbmNpZXMoKSB7XG4gIGlmIChhY3RpdmVFZmZlY3QpIGFjdGl2ZUVmZmVjdC5jdXJzb3IgPSBhY3RpdmVFZmZlY3QuZGVwcy5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIHRyaW0ob2JzZXJ2ZXI6IFN1YnNjcmliZXIsIGxlbmd0aDogbnVtYmVyKSB7XG4gIHdoaWxlIChvYnNlcnZlci5kZXBzLmxlbmd0aCA+IGxlbmd0aCkgb2JzZXJ2ZXIuZGVwcy5wb3AoKSEudW5zdWJzY3JpYmUob2JzZXJ2ZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdW50cmFja2VkPFQ+KGZuOiAoKSA9PiBUKTogVCB7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICB0cnkgeyByZXR1cm4gZm4oKTsgfSBmaW5hbGx5IHsgYWN0aXZlRWZmZWN0ID0gcGFyZW50OyB9XG59XG5cbmxldCBiYXRjaERlcHRoID0gMDtcbmxldCBmbHVzaGluZyA9IGZhbHNlO1xuY29uc3QgY29tcHV0ZWRRdWV1ZTogQ29tcHV0ZWRTaWduYWw8YW55PltdID0gW107XG5sZXQgZ2VuZXJhdGlvbiA9IDE7XG5sZXQgbWFya0luZGV4ID0gMDtcbi8vIE5vbnplcm8gd2hpbGUgcmVmcmVzaGluZyBkZXJpdmVkIGNhbGxiYWNrcy4gTmVzdGVkIHJlYWRzIHB1bGwgaW1tZWRpYXRlbHkuXG5sZXQgbmVzdGluZyA9IDA7XG5sZXQgbGltaXQ6IEVycm9yIHwgdW5kZWZpbmVkO1xubGV0IHNldHRsZW1lbnQgPSAwO1xuLy8gRGlyZWN0IHJlYWRzIGNhbiB0aHJvdyBpbW1lZGlhdGVseS4gU3VyZmFjZSB0aGUgZmlyc3QgcXVldWVkIGZhaWx1cmUgYWZ0ZXJcbi8vIGFsbCBvdGhlciBzdWJzY3JpYmVycyBoYXZlIGhhZCBhIGNoYW5jZSB0byBydW4uXG5sZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuY29uc3QgZWZmZWN0czogU3Vic2NyaWJlcltdID0gW107XG5jb25zdCBub3RpZmljYXRpb25zOiBMaXN0ZW5lcltdID0gW107XG4vLyBQdXJlIGNvbXB1dGVkIHByb3BhZ2F0aW9uIHBhc3NlcyB0aGUgaW5jb21pbmcgbGluayB0aHJvdWdoIHVuY2hhbmdlZC5cbi8vIENvdW50IGVhY2ggZGVzdGluYXRpb24gb25jZSBwZXIgcnVuLCBrZWVwaW5nIGluZGl2aWR1YWwgbm90aWZpY2F0aW9ucyBkaXN0aW5jdC5cbnR5cGUgV3JpdGUgPSB7IHRhcmdldDogU2lnbmFsPGFueT47IHBhcmVudDogV3JpdGUgfCBudWxsOyByZXBsYXlzPzogbnVtYmVyIH07XG5sZXQgY2F1c2U6IFdyaXRlIHwgbnVsbCA9IG51bGw7XG5sZXQgZGVzdGluYXRpb25zOiAoV3JpdGUgJiB7IG90aGVycz86IFNldDxTaWduYWw8YW55Pj4gfSkgfCB1bmRlZmluZWQ7XG50eXBlIEFuY2VzdHJ5ID0gV2Vha1NldDxXcml0ZT47XG5sZXQgcnVuczogTWFwPFNpZ25hbDxhbnk+LCBudW1iZXIgfCBBbmNlc3RyeT4gfCB1bmRlZmluZWQ7XG5sZXQgd2F0Y2hlcjogV2F0Y2hlcjxhbnk+IHwgdW5kZWZpbmVkO1xubGV0IGJsb2NrZWQ6IE1hcDxXYXRjaGVyPGFueT4sIFdyaXRlPiB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gZmlyc3RXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+LCBsaW5rOiBXcml0ZSB8IG51bGwsIGhpc3Rvcnk/OiBBbmNlc3RyeSkge1xuICAvLyBBIG1pc3MgcnVsZXMgb3V0IGV2ZXJ5IGFuY2VzdG9yIHZpc2l0ZWQuIENhY2hlIGp1c3QgdGhlIG1pZHBvaW50IHNvXG4gIC8vIHNpYmxpbmcgcmVsYXlzIHNoYXJlIHByb2dyZXNzIHdpdGhvdXQgcmV0YWluaW5nIHRoZSBlbnRpcmUgcGF0aC5cbiAgbGV0IGZpcnN0OiBXcml0ZSB8IHVuZGVmaW5lZDtcbiAgbGV0IG1pZGRsZSA9IGxpbmssIHN0ZXAgPSBmYWxzZTtcbiAgZm9yICg7IGxpbmsgJiYgIWhpc3Rvcnk/LmhhcyhsaW5rKTsgbGluayA9IGxpbmsucGFyZW50KSB7XG4gICAgaWYgKGxpbmsudGFyZ2V0ID09PSB0YXJnZXQpIGZpcnN0ID0gbGluaztcbiAgICBpZiAoc3RlcCkgbWlkZGxlID0gbWlkZGxlLnBhcmVudDtcbiAgICBzdGVwID0gIXN0ZXA7XG4gIH1cbiAgaWYgKCFmaXJzdCkgaGlzdG9yeT8uYWRkKG1pZGRsZSk7XG4gIHJldHVybiBmaXJzdDtcbn1cblxuZnVuY3Rpb24gdHJhY2VXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+KSB7XG4gIGlmICghZmx1c2hpbmcgJiYgIW5lc3RpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rOiBXcml0ZSA9IHsgdGFyZ2V0OiB0YXJnZXQsIHBhcmVudDogY2F1c2UgfTtcbiAgaWYgKCFjYXVzZSB8fCBkZXN0aW5hdGlvbnM/LnRhcmdldCA9PT0gdGFyZ2V0IHx8IGRlc3RpbmF0aW9ucz8ub3RoZXJzPy5oYXModGFyZ2V0KSkgcmV0dXJuIGxpbms7XG4gIHJ1bnMgPz89IG5ldyBNYXAoKTtcbiAgY29uc3QgaGlzdG9yeSA9IHJ1bnMuZ2V0KHRhcmdldCkgPz8gMDtcbiAgLy8gT25seSBjaGVjayBhbmNlc3RyeSBvbmNlIGEgc2lnbmFsIGlzIHdyaXR0ZW4gZnJlcXVlbnRseSBpbiB0aGlzIGZsdXNoLlxuICBpZiAodHlwZW9mIGhpc3RvcnkgPT09IFwibnVtYmVyXCIpIHtcbiAgICBydW5zLnNldCh0YXJnZXQsIGhpc3RvcnkgPCA5OSA/IGhpc3RvcnkgKyAxIDogbmV3IFdlYWtTZXQoKSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZmlyc3QgPSBmaXJzdFdyaXRlKHRhcmdldCwgY2F1c2UsIGhpc3RvcnkpO1xuICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICBpZiAod2F0Y2hlcikgKGJsb2NrZWQgPz89IG5ldyBNYXAoKSkuc2V0KHdhdGNoZXIsIGZpcnN0KTtcbiAgICAgIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIHNpZ25hbCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgfVxuICB9XG4gIGlmICghZGVzdGluYXRpb25zKSBkZXN0aW5hdGlvbnMgPSBsaW5rO1xuICBlbHNlIChkZXN0aW5hdGlvbnMub3RoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh0YXJnZXQpO1xuICByZXR1cm4gbGluaztcbn1cblxuLy8gQm90aCBhbiBlZmZlY3QgYW5kIHRoZSBvYnNlcnZlciBiZWhpbmQgYSBjb21wdXRlZCBvd24gdGhlaXIgcXVldWVkIHdyaXRlLlxuLy8gQ2xlYXIgaXQgYmVmb3JlIGRpc3BhdGNoIHNvIGEgc3Vic2VxdWVudCBjaGFuZ2UgY2FuIGVucXVldWUgYW5vdGhlciBydW4uXG5mdW5jdGlvbiBkaXNwYXRjaChydW46IFN1YnNjcmliZXIpIHtcbiAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgY2F1c2UgPSBydW4uY2F1c2UhO1xuICBydW4uY2F1c2UgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJ1bigpOyB9IGNhdGNoIChlcnJvcikge1xuICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gIH1cbn1cblxuLy8gUG9wIGEgc2luZ2xlIGVudHJ5IHNvIHJlcGVhdGVkIHVwZGF0ZXMgY2FuIHJldXNlIHRoZSBhcnJheSBzdG9yYWdlLlxuLy8gTGFyZ2VyIGJhdGNoZXMgcmVsZWFzZSBhbGwgZW50cmllcyB0b2dldGhlci5cbmZ1bmN0aW9uIGNsZWFyUXVldWUocXVldWU6IExpc3RlbmVyW10pIHtcbiAgaWYgKHF1ZXVlLmxlbmd0aCA9PT0gMSkgcXVldWUucG9wKCk7XG4gIGVsc2UgaWYgKHF1ZXVlLmxlbmd0aCkgcXVldWUubGVuZ3RoID0gMDtcbn1cblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIGlmIChiYXRjaERlcHRoIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBDb21wdXRlZFNpZ25hbC5zZXR0bGUoKTtcbiAgICAgIGlmIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGRpc3BhdGNoKGVmZmVjdHNbZWZmZWN0SW5kZXgrK10pO1xuICAgICAgfSBlbHNlIGlmIChpbmRleCA8IG5vdGlmaWNhdGlvbnMubGVuZ3RoKSB7XG4gICAgICAgIHRyeSB7IG5vdGlmaWNhdGlvbnNbaW5kZXgrK10oKTsgfSBjYXRjaCAoZXJyb3IpIHsgd2F0Y2hlckVycm9yKGVycm9yKTsgfVxuICAgICAgfSBlbHNlIGJyZWFrO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICBjYXVzZSA9IG51bGw7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHJ1bnMgPSBibG9ja2VkID0gdW5kZWZpbmVkO1xuICAgIGNsZWFyUXVldWUoZWZmZWN0cyk7XG4gICAgY2xlYXJRdWV1ZShub3RpZmljYXRpb25zKTtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG5mdW5jdGlvbiB3YXRjaGVyRXJyb3IoZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiKTtcbn1cblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxPcHRpb25zIHtcbiAgc2lnbmFsPzogQWJvcnRTaWduYWw7XG59XG5cbmV4cG9ydCBjbGFzcyBTaWduYWw8VD4ge1xuICBwcm90ZWN0ZWQgX3ZhbHVlOiBUO1xuICBwcml2YXRlIHN1YnNjcmliZXJzOiBNYXA8U3Vic2NyaWJlciwgbnVtYmVyPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSB3YXRjaGVycz86IFNldDxXYXRjaGVyPFQ+PjtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsVmFsdWU6IFQpIHtcbiAgICB0aGlzLl92YWx1ZSA9IGluaXRpYWxWYWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0cmFjaygpIHtcbiAgICBjb25zdCBvYnNlcnZlciA9IGFjdGl2ZUVmZmVjdDtcbiAgICBpZiAoIW9ic2VydmVyIHx8IG9ic2VydmVyLnN0b3BwZWQpIHJldHVybjtcbiAgICAvLyBNb3N0IHJ1bnMgcmVhZCB0aGUgc2FtZSBzaWduYWxzIGluIG9yZGVyLiBLZWVwIHRoYXQgcHJlZml4IHN1YnNjcmliZWRcbiAgICAvLyBhbmQgb25seSByZXBsYWNlIHRoZSB0YWlsIHdoZW4gYSBicmFuY2ggY2hhbmdlcy5cbiAgICBpZiAob2JzZXJ2ZXIuZGVwc1tvYnNlcnZlci5jdXJzb3JdICE9PSB0aGlzKSB7XG4gICAgICBjb25zdCBpbmRleCA9IHRoaXMuc3Vic2NyaWJlcnM/LmdldChvYnNlcnZlcik7XG4gICAgICBpZiAoaW5kZXggIT09IHVuZGVmaW5lZCAmJiBpbmRleCA8IG9ic2VydmVyLmN1cnNvcikgcmV0dXJuO1xuICAgICAgLy8gQSBzaW5nbGUgZGVwZW5kZW5jeSBpcyBjb21tb24uIFN0YXJ0IHdpdGggb25lIHNsb3QgYW5kIHJldXNlIHRoZVxuICAgICAgLy8gc2FtZSBhcnJheSB3aGVuIGxhdGVyIHJ1bnMgY2hhbmdlIHRoZSBmaXJzdCBkZXBlbmRlbmN5LlxuICAgICAgaWYgKCFvYnNlcnZlci5kZXBzLmxlbmd0aCkgb2JzZXJ2ZXIuZGVwcyA9IFt0aGlzXTtcbiAgICAgIGVsc2Uge1xuICAgICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgICAgICBvYnNlcnZlci5kZXBzLnB1c2godGhpcyk7XG4gICAgICB9XG4gICAgICAodGhpcy5zdWJzY3JpYmVycyA/Pz0gbmV3IE1hcCgpKS5zZXQob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICAgIG9ic2VydmVyLmN1cnNvcisrO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIHRoaXMudHJhY2soKTtcbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgbm90aWZ5KG1hcmtPbmx5ID0gZmFsc2UsIHNvdXJjZSA9IGNhdXNlKSB7XG4gICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBbc3ViLCBpbmRleF0gb2YgdGhpcy5zdWJzY3JpYmVycykge1xuICAgICAgLy8gRHVyaW5nIGV2YWx1YXRpb24gb25seSB0aGUgYWxyZWFkeS1yZWFkIHByZWZpeCBpcyBsaXZlLiBUaGlzIGFsc29cbiAgICAgIC8vIGFwcGxpZXMgd2hlbiBhIG5lc3RlZCBvYnNlcnZlciBpcyBydW5uaW5nIG9uIGJlaGFsZiBvZiBpdHMgcGFyZW50LlxuICAgICAgaWYgKGluZGV4ID49IHN1Yi5jdXJzb3IpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IHN1Yi5kZXJpdmVkO1xuICAgICAgaWYgKG1hcmtPbmx5KSB7XG4gICAgICAgIGlmICghaXRlbSB8fCBpdGVtLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgY29udGludWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoaXNRdWV1ZWQoc3ViKSkgY29udGludWU7XG4gICAgICAgIHN1Yi5jYXVzZSA9IHNvdXJjZTtcbiAgICAgIH1cbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGVmZmVjdHMucHVzaChzdWIpO1xuICAgIH1cbiAgfVxuXG4gIHNldCB2YWx1ZShuZXdWYWx1ZTogVCkge1xuICAgIGlmICh0aGlzLl92YWx1ZSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgIGlmICghdGhpcy5zdWJzY3JpYmVycyAmJiAhdGhpcy53YXRjaGVycykge1xuICAgICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgc291cmNlID0gY2F1c2U7XG4gICAgICBpZiAodGhpcy53cml0YWJsZSkge1xuICAgICAgICBpZiAoYWN0aXZlRWZmZWN0Py5kZXJpdmVkICYmICh0aGlzLnN1YnNjcmliZXJzPy5nZXQoYWN0aXZlRWZmZWN0KSA/PyBJbmZpbml0eSkgPCBhY3RpdmVFZmZlY3QuY3Vyc29yKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICB9XG4gICAgICAgIHNvdXJjZSA9IHRyYWNlV3JpdGUodGhpcyk7XG4gICAgICAgIGlmICghc291cmNlICYmIHRoaXMud2F0Y2hlcnMpIHNvdXJjZSA9IHsgdGFyZ2V0OiB0aGlzLCBwYXJlbnQ6IG51bGwgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFZhbHVlID0gdGhpcy5fdmFsdWU7XG4gICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgdGhpcy5ub3RpZnkoZmFsc2UsIHNvdXJjZSk7XG4gICAgICBpZiAodGhpcy53YXRjaGVycykgZm9yIChjb25zdCBmbiBvZiB0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIG5vdGlmaWNhdGlvbnMucHVzaCgoKSA9PiB7XG4gICAgICAgICAgY29uc3QgbG9vcCA9IGJsb2NrZWQ/LmdldChmbik7XG4gICAgICAgICAgaWYgKGxvb3AgJiYgZmlyc3RXcml0ZShsb29wLnRhcmdldCwgc291cmNlKSA9PT0gbG9vcCkgcmV0dXJuO1xuICAgICAgICAgIHdhdGNoZXIgPSBmbjtcbiAgICAgICAgICBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgICAgZm4obmV3VmFsdWUsIG9sZFZhbHVlKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmbHVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIG9uQ2hhbmdlKGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICAgIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgICAvLyBSZXRhaW5pbmcgYSBzdG9wcGVkIGhhbmRsZSBtdXN0IG5vdCBwaW4gdGhlIHNpZ25hbCBvciBjYWxsYmFjay5cbiAgICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXRoaXMtYWxpYXMgLS0gY2xlYXIgdGhlIHJlZmVyZW5jZSBvbiBzdG9wXG4gICAgbGV0IHNvdXJjZTogdGhpcyB8IHVuZGVmaW5lZCA9IHRoaXM7XG4gICAgY29uc3Qgd2F0Y2g6IFdhdGNoZXI8VD4gPSAodmFsdWUsIG9sZCkgPT4ge1xuICAgICAgLy8gQSBxdWV1ZWQgd2F0Y2hlciBjYW4gb3V0bGl2ZSBzdG9wKCkgb3IgcnVuIGJlZm9yZSBpdHMgYWJvcnQgbGlzdGVuZXIuXG4gICAgICBpZiAoc291cmNlICYmICFhYm9ydD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChmbih2YWx1ZSwgb2xkKSwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgIH07XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFzb3VyY2UpIHJldHVybjtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgICAgc291cmNlID0gZm4gPSBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgICB9O1xuICAgIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgcnVuOiBTdWJzY3JpYmVyO1xuICBtYXJrZWQgPSAwO1xuICBwcml2YXRlIHBhc3M/OiBudW1iZXI7XG4gIHByaXZhdGUgZmFpbHVyZT86IHsgZXJyb3I6IHVua25vd247IHBhc3M6IG51bWJlciB9O1xuXG4gIGNvbnN0cnVjdG9yKGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICAgIHN1cGVyKHVuZGVmaW5lZCBhcyBUKTtcbiAgICBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwsIHRoaXMpO1xuICB9XG5cbiAgY29tcHV0ZShmbjogKCkgPT4gVCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAvLyBBIGNhdWdodCByZWN1cnNpdmUgcmVhZCBjYW4gZmVlZCBhIGxvb3Agb2YgZmFsbGJhY2sgdmFsdWVzLlxuICAgICAgLy8gQ2hlY2sgdGhlIGxpdmUgZ3JhcGggb25seSB3aGVuIGEgbm9kZSB3b3VsZCBwdWJsaXNoIHR3aWNlLlxuICAgICAgaWYgKHRoaXMucGFzcyA9PT0gc2V0dGxlbWVudCkgdGhpcy5pbnB1dHModHJ1ZSk7XG4gICAgICB0aGlzLnBhc3MgPSBzZXR0bGVtZW50O1xuICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgaWYgKHRoaXMuZmFpbHVyZSAmJiBuZXh0ID09PSB0aGlzLl92YWx1ZSkgdGhpcy5ub3RpZnkoKTtcbiAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgIGlmICghbGltaXQgJiYgdGhpcy5mYWlsdXJlPy5wYXNzICE9PSBzZXR0bGVtZW50KSB0aGlzLm5vdGlmeSgpO1xuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQgPz8gZXJyb3IsIHBhc3M6IGxpbWl0ID8gLTEgOiBzZXR0bGVtZW50IH07XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gUHVsbCBvbmx5IG1hcmtlZCBpbnB1dHMgZHVyaW5nIGEgYmF0Y2guIEZvciBhIGN5Y2xlIGNoZWNrLCBmb2xsb3dcbiAgLy8gYWxsIGN1cnJlbnQgcmVhZHMgYW5kIGlnbm9yZSB0aGUgdW50cmltbWVkIHRhaWwgb2Ygb2xkZXIgZGVwZW5kZW5jaWVzLlxuICBwcml2YXRlIGlucHV0cyhjaGVja0N5Y2xlPzogYm9vbGVhbikge1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+KFt0aGlzXSk7XG4gICAgZm9yIChjb25zdCB7IHJ1biB9IG9mIHNlZW4pIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcnVuLmN1cnNvcjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gcnVuLmRlcHNbaV07XG4gICAgICAgIGlmIChjaGVja0N5Y2xlICYmIGlucHV0ID09PSB0aGlzKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsICYmIChjaGVja0N5Y2xlIHx8IGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikpIHNlZW4uYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHNlZW47XG4gIH1cblxuICAvLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4gIC8vIGVmZmVjdHMgb3Igd2F0Y2hlcnMuIEl0ZXJhdGlvbiBpbmNsdWRlcyBuZXcgd29yayBhcHBlbmRlZCBieSBlYXJsaWVyIGl0ZW1zLlxuICBzdGF0aWMgc2V0dGxlKHRhcmdldD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm5vdGlmeSh0cnVlKTtcbiAgICAvLyBBbiBleHBsaWNpdCByZWFkIGluc2lkZSBhIGJhdGNoIHNob3VsZCBub3QgZXhwb3NlIGludGVybWVkaWF0ZSB2YWx1ZXNcbiAgICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBjb25zdCBuZWVkZWQgPSB0YXJnZXQ/LmlucHV0cygpO1xuICAgIHNldHRsZW1lbnQrKztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgY29tcHV0ZWRRdWV1ZSkge1xuICAgICAgaWYgKCFpc1F1ZXVlZChpdGVtLnJ1bikgfHwgKG5lZWRlZCAmJiAhbmVlZGVkLmhhcyhpdGVtKSkpIGNvbnRpbnVlO1xuICAgICAgaXRlbS5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0KSB7XG4gICAgICBtYXJrSW5kZXggPSBjb21wdXRlZFF1ZXVlLmxlbmd0aCA9IDA7XG4gICAgICBnZW5lcmF0aW9uKys7XG4gICAgfVxuICB9XG5cbiAgLy8gV2FsayBwb3RlbnRpYWxseSBzdGFsZSBpbnB1dHMgd2l0aG91dCB1c2luZyB0aGUgSmF2YVNjcmlwdCBjYWxsIHN0YWNrLlxuICAvLyBBcyBzb29uIGFzIGFuIGlucHV0IGNoYW5nZXMsIHJ1biB0aGUgY2FsbGJhY2suIEl0cyBuZXcgYnJhbmNoIGRlY2lkZXNcbiAgLy8gd2hpY2ggZWRnZXMgYXJlIHN0aWxsIGxpdmUgYW5kIHdoZXRoZXIgdGhlcmUgaXMgYSByZWFsIGN5Y2xlLlxuICBwcml2YXRlIHZhbGlkYXRlKCkge1xuICAgIGNvbnN0IHBhdGggPSBbeyBub2RlOiB0aGlzIGFzIENvbXB1dGVkU2lnbmFsPGFueT4sIGluZGV4OiAwIH1dO1xuICAgIHdoaWxlIChwYXRoLmxlbmd0aCkge1xuICAgICAgY29uc3QgZnJhbWUgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBub2RlID0gZnJhbWUubm9kZTtcbiAgICAgIGlmICghaXNRdWV1ZWQobm9kZS5ydW4pICYmIGZyYW1lLmluZGV4IDwgbm9kZS5ydW4uZGVwcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLnJ1bi5kZXBzW2ZyYW1lLmluZGV4KytdO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCkge1xuICAgICAgICAgIGlmIChpbnB1dC5ydW4ucnVubmluZykgbm9kZS5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgICAgIGVsc2UgaWYgKGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikge1xuICAgICAgICAgICAgaW5wdXQubWFya2VkID0gMDtcbiAgICAgICAgICAgIHBhdGgucHVzaCh7IG5vZGU6IGlucHV0LCBpbmRleDogMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwYXRoLnBvcCgpO1xuICAgICAgY29uc3QgcGFyZW50ID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdPy5ub2RlO1xuICAgICAgaWYgKHBhcmVudCAmJiBpc1F1ZXVlZChub2RlLnJ1bikpIHtcbiAgICAgICAgLy8gVGhlIGRlcGVuZGVudCBtYXkgY2F0Y2ggYW5kIHJlY292ZXIgZnJvbSB0aGlzIGZhaWxlZCByZWFkLlxuICAgICAgICBub2RlLnJlZnJlc2goKTtcbiAgICAgICAgaWYgKG5vZGUuZmFpbHVyZSAmJiAhaXNRdWV1ZWQocGFyZW50LnJ1bikpIHBhcmVudC5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2goKSB7XG4gICAgY29uc3QgcnVuID0gdGhpcy5ydW47XG4gICAgaWYgKCFpc1F1ZXVlZChydW4pKSB7XG4gICAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgICB0aGlzLnZhbGlkYXRlKCk7XG4gICAgICBpZiAoIWlzUXVldWVkKHJ1bikpIHJldHVybjtcbiAgICB9XG4gICAgLy8gTmV3IGJyYW5jaGVzIGNhbiBvbmx5IGJlIGRpc2NvdmVyZWQgaW5zaWRlIHVzZXIgY2FsbGJhY2tzLiBLZWVwIHRoZVxuICAgIC8vIG5leHQgbm9kZSBxdWV1ZWQgaWYgYSBuZXN0ZWQgcHVsbCBhcHByb2FjaGVzIG5hdGl2ZSBzdGFjayBsaW1pdHMuXG4gICAgaWYgKG5lc3RpbmcgPj0gNTEyKSB7XG4gICAgICBjb25zdCBlcnJvciA9IGxpbWl0ID0gRXJyb3IoXCJOZXN0ZWQgY29tcHV0ZWQgcmVhZCBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIC8vIFJldHJ5IGZhaWxlZCByZWFkZXJzIGV2ZW4gaWYgdGhpcyBpbnB1dCBzZXR0bGVzIHRvIHRoZSBzYW1lIHZhbHVlLlxuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IC0xIH07XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubWFya2VkID0gMDtcbiAgICBjb25zdCBwcmV2aW91cyA9IGNhdXNlLCBwcmV2aW91c1dhdGNoZXIgPSB3YXRjaGVyO1xuICAgIGNvbnN0IHByZXZpb3VzRGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xuICAgIG5lc3RpbmcrKztcbiAgICB0cnkge1xuICAgICAgZGlzcGF0Y2gocnVuKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgbmVzdGluZy0tO1xuICAgICAgaWYgKCFuZXN0aW5nKSBsaW1pdCA9IHVuZGVmaW5lZDtcbiAgICAgIGNhdXNlID0gcHJldmlvdXM7XG4gICAgICB3YXRjaGVyID0gcHJldmlvdXNXYXRjaGVyO1xuICAgICAgZGVzdGluYXRpb25zID0gcHJldmlvdXNEZXN0aW5hdGlvbnM7XG4gICAgfVxuICB9XG5cbiAgcGVlaygpOiBUIHtcbiAgICBpZiAodGhpcy5ydW4ucnVubmluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFuZXN0aW5nKSBDb21wdXRlZFNpZ25hbC5zZXR0bGUodGhpcyk7XG4gICAgICBlbHNlIGlmICh0aGlzLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgdGhpcy5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhaWx1cmUpIHtcbiAgICAgIGlmIChuZXN0aW5nICYmIHRoaXMuZmFpbHVyZS5wYXNzIDwgMCkgbGltaXQgPSB0aGlzLmZhaWx1cmUuZXJyb3IgYXMgRXJyb3I7XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICAvLyBUcmFjayBhZnRlciBwdWxsaW5nLCBpbmNsdWRpbmcgZmFpbGVkIHJlYWRzIHRoYXQgbWF5IGxhdGVyIHJlY292ZXIuXG4gICAgdHJ5IHsgcmV0dXJuIHRoaXMucGVlaygpOyB9IGZpbmFsbHkgeyB0aGlzLnRyYWNrKCk7IH1cbiAgfVxuXG4gIHNldCB2YWx1ZShfdjogVCkge1xuICAgIC8vIENvbXB1dGVkIHNpZ25hbHMgYXJlIHJlYWQtb25seSBmcm9tIG91dHNpZGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZWZmZWN0KGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIG9ic2VydmUoZm4sIG9wdGlvbnM/LnNpZ25hbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlKGZuOiBMaXN0ZW5lciwgYWJvcnQ/OiBBYm9ydFNpZ25hbCwgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgY29uc3Qgb2JzZXJ2ZXI6IFN1YnNjcmliZXIgPSAoKSA9PiB7XG4gICAgLy8gQSBrZXllZCByZWZyZXNoIG1heSByZXF1ZXN0IGEgYmluZGluZyBhbHJlYWR5IHF1ZXVlZCBieSBhIG5ldyBwcm9wLlxuICAgIC8vIEFuIGVhcmxpZXIgYWJvcnQgbGlzdGVuZXIgbWF5IHN5bmNocm9ub3VzbHkgd3JpdGUgdG8gYSBkZXBlbmRlbmN5LlxuICAgIGlmIChvYnNlcnZlci5zdG9wcGVkIHx8IGFib3J0Py5hYm9ydGVkIHx8IGlzUXVldWVkKG9ic2VydmVyKSkgcmV0dXJuO1xuICAgIGlmIChvYnNlcnZlci5ydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgb2JzZXJ2ZXIuY3Vyc29yID0gMDtcbiAgICBvYnNlcnZlci5ydW5uaW5nID0gdHJ1ZTtcbiAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgYWN0aXZlRWZmZWN0ID0gb2JzZXJ2ZXI7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChkZXJpdmVkKSByZXR1cm4gZGVyaXZlZC5jb21wdXRlKGZuKTtcbiAgICAgIGNvbnN0IHJlc3VsdDogdW5rbm93biA9IGZuKCk7XG4gICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgIC8vIEEgcmV0dXJuZWQgdGhlbmFibGUncyBnZXR0ZXJzIGFyZSBub3QgcGFydCBvZiB0aGUgZWZmZWN0LlxuICAgICAgICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gICAgICAgIG9ic2VydmVSZXN1bHQocmVzdWx0LCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgICB9XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG9ic2VydmVyLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICB9O1xuICBvYnNlcnZlci5kZXBzID0gZW1wdHlEZXBlbmRlbmNpZXM7XG4gIG9ic2VydmVyLmRlcml2ZWQgPSBkZXJpdmVkO1xuICBpZiAoZGVyaXZlZCkgZGVyaXZlZC5ydW4gPSBvYnNlcnZlcjtcbiAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICBvYnNlcnZlci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAvLyBBIHJldGFpbmVkIGNvbXB1dGVkIG9yIGRpc3Bvc2VyIG11c3QgcmVsZWFzZSB0aGUgb3duZXIncyBjYWxsYmFjay5cbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICB0cmltKG9ic2VydmVyLCAwKTtcbiAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgIGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBzdG9wLnJ1biA9IG9ic2VydmVyO1xuICBvbkFib3J0KGFib3J0LCBzdG9wKTtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlcigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEEgZmFpbGVkIGZpcnN0IHJ1biBuZXZlciByZXR1cm5zIGl0cyBkaXNwb3NlciB0byB0aGUgY2FsbGVyLlxuICAgIHN0b3AoKTtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxuICByZXR1cm4gc3RvcDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNpZ25hbDxUPihpbml0aWFsVmFsdWU6IFQpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IFNpZ25hbChpbml0aWFsVmFsdWUpO1xufVxuXG4vKipcbiAqIEZ1bmN0aW9uYWwgYWxpYXMgZm9yIFNpZ25hbC5vbkNoYW5nZSgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBzaWcub25DaGFuZ2UoZm4sIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmF0Y2goZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgYmF0Y2hEZXB0aCsrO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgYmF0Y2hEZXB0aC0tO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcblxuLy8gSW5oZXJpdCBubyBuYW1lcyBvciBzZXR0ZXJzLiBTaGFyaW5nIGFuIGVtcHR5IHByb3RvdHlwZSBrZWVwcyByb3dcbi8vIG9iamVjdHMgY29tcGFjdCBpbiBlbmdpbmVzIHRoYXQgc3RvcmUgbnVsbC1wcm90b3R5cGUgb2JqZWN0cyBhcyBtYXBzLlxuY29uc3QgbG9jYWxzID0gLyogQF9fUFVSRV9fICovIE9iamVjdC5mcmVlemUoT2JqZWN0LmNyZWF0ZShudWxsKSk7XG5cbi8vIEEga2V5ZWQgYXJndW1lbnQgcmVjb3JkIHN0YXJ0cyB3aXRoIG9yZGluYXJ5IGZpZWxkcy4gSXRzIGZpcnN0IG93bmVkXG4vLyBvYnNlcnZlciB1cGdyYWRlcyB0aGVtIHRvIGFjY2Vzc29ycyB0aGF0IHRyYWNrIHJlcGxhY2VtZW50IG9mIGVhY2ggcHJvcC5cbmV4cG9ydCBjb25zdCBrZXllZEFyZ3MgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtNYXA8b2JqZWN0LCBib29sZWFuPigpO1xuXG5leHBvcnQgY2xhc3MgU2NvcGUge1xuICBwdWJsaWMgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuICBwdWJsaWMgcGFyZW50OiBTY29wZTtcbiAgLy8gUHJvamVjdGlvbiBiZWxvbmdzIHRvIHRoZSBsaXZlIHJlbmRlciwgbmV2ZXIgdG8gcmV0YWluZWQgc2xvdCBhcnJheXMuXG4gIHB1YmxpYyBjYWxsZXI/OiBTY29wZTtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ/OiBTY29wZSwgZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55PiwgcHVibGljIGtleWVkOiBib29sZWFuID0gcGFyZW50Py5rZXllZCA/PyBmYWxzZSkge1xuICAgIHRoaXMucGFyZW50ID0gcGFyZW50ID8/IG51bGw7XG4gICAgdGhpcy5jYWxsZXIgPSBwYXJlbnQ/LmNhbGxlcjtcbiAgICB0aGlzLmluaXQoZW50aXR5KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4pOiB2b2lkIHtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyAodGhpcy5wYXJlbnQgPyBPYmplY3QuY3JlYXRlKGxvY2FscykgOiB7fSk7XG4gIH1cblxuICBwdWJsaWMgdGFyZ2V0KF9uYW1lOiBzdHJpbmcpIHsgcmV0dXJuIHRoaXMudmFsdWVzOyB9XG5cbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICB0aGlzLnRhcmdldChuYW1lKVtuYW1lXSA9IHZhbHVlO1xuICB9XG5cbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnZhbHVlc1trZXldO1xuICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSByZXR1cm4gdmFsdWU7XG5cbiAgICBjb25zdCBpbXBvcnRlZCA9ICh0aGlzLnZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cz8uW2tleV07XG4gICAgaWYgKGltcG9ydGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBpbXBvcnRlZDtcblxuICAgIHJldHVybiB0aGlzLnBhcmVudCA/IHRoaXMucGFyZW50LmdldChrZXkpIDogd2luZG93W2tleSBhcyBrZXlvZiB0eXBlb2Ygd2luZG93XTtcbiAgfVxufVxuXG4vLyBBbiB1bmRlZmluZWQgYmluZGluZyBzdGlsbCBzaGFkb3dzIHRoZSBvdXRlciBuYW1lLlxuZXhwb3J0IGNsYXNzIExvY2FsU2NvcGUgZXh0ZW5kcyBTY29wZSB7XG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIHJldHVybiBrZXkgaW4gdGhpcy52YWx1ZXMgPyB0aGlzLnZhbHVlc1trZXldIDogdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gIH1cbn1cblxuLy8gRXZlbnRzIGFuZCBhcnJvd3MgaW50cm9kdWNlIHRlbXBvcmFyeSBiaW5kaW5ncy4gRXhpc3RpbmcgbmFtZXMgYmVsb25nIHRvXG4vLyB0aGVpciBuZWFyZXN0IGxleGljYWwgc2NvcGUuIE5ldmVyIGFzc2lnbiB0aHJvdWdoIGEgY29tcG9uZW50IGJvdW5kYXJ5LlxuZXhwb3J0IGNsYXNzIENhbGxiYWNrU2NvcGUgZXh0ZW5kcyBMb2NhbFNjb3BlIHtcbiAgcHVibGljIHRhcmdldChuYW1lOiBzdHJpbmcpIHtcbiAgICByZXR1cm4gYXNzaWdubWVudFRhcmdldCh0aGlzLCBuYW1lKSA/PyB0aGlzLnZhbHVlcztcbiAgfVxufVxuXG5mdW5jdGlvbiBhc3NpZ25tZW50VGFyZ2V0KHNjb3BlOiBTY29wZSwgbmFtZTogc3RyaW5nKSB7XG4gIGZvciAoOyBzY29wZTsgc2NvcGUgPSBzY29wZS5wYXJlbnQpIHtcbiAgICBjb25zdCB2YWx1ZXMgPSBzY29wZS52YWx1ZXM7XG4gICAgLy8gQXZvaWQgaW52b2tpbmcgdGhlIGluaGVyaXRlZCBwcm90b3R5cGUgc2V0dGVyIG9uIGEgY29tcG9uZW50LlxuICAgIGlmIChuYW1lID09PSBcIl9fcHJvdG9fX1wiID8gZGVzY3JpcHRvcih2YWx1ZXMsIG5hbWUpIDogbmFtZSBpbiB2YWx1ZXMpIHJldHVybiB2YWx1ZXM7XG4gICAgaWYgKCEoc2NvcGUgaW5zdGFuY2VvZiBMb2NhbFNjb3BlKSAmJiBcIiRpbnN0YW5jZVwiIGluIHZhbHVlcykge1xuICAgICAgY29uc3QgaW1wb3J0cyA9ICh2YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM7XG4gICAgICBpZiAoaW1wb3J0cyAmJiBkZXNjcmlwdG9yKGltcG9ydHMsIG5hbWUpPy52YWx1ZSBpbnN0YW5jZW9mIFNpZ25hbCkgcmV0dXJuIGltcG9ydHM7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG4vLyBPbmx5IGFuIHVuYnJva2VuIG1lbWJlci9jYWxsIGNoYWluIHByb3BhZ2F0ZXMgYSBzaG9ydCBjaXJjdWl0LiBBIG5vcm1hbFxuLy8gdW5kZWZpbmVkIHJlc3VsdCAoaW5jbHVkaW5nIG9uZSBmcm9tIGEgbWV0aG9kKSBzdGlsbCByZXF1aXJlcyBhIG5ldyA/LlxuY29uc3Qgc2tpcHBlZCA9IFN5bWJvbCgpO1xuY29uc3QgdW53cmFwID0gKHZhbHVlOiBhbnkpID0+IHZhbHVlID09PSBza2lwcGVkID8gdW5kZWZpbmVkIDogdmFsdWU7XG5cbmZ1bmN0aW9uIHJlY29yZChlbmFibGVkOiBib29sZWFuLCBleHByOiBFeHByLkV4cHIsIHJlc3VsdDogYW55KSB7XG4gIGlmIChlbmFibGVkKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJvdGVjdGVkIHJlYWQodmFsdWU6IGFueSwgX2tleT86IEV4cHIuRXhwcik6IGFueSB7IHJldHVybiB2YWx1ZTsgfVxuXG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHBhc3MgYSBsaXZlIHJlZmVyZW5jZS4gT3BlcmF0b3JzXG4gIC8vIGNvbnN1bWUgaXRzIHZhbHVlIGluc3RlYWQuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzIGtlZXAgb3JkaW5hcnkgSlMgcmVhZHMuXG4gIHByb3RlY3RlZCByYXcoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByKTtcbiAgfVxuXG4gIHByaXZhdGUgbWVtYmVyKGV4cHI6IEV4cHIuR2V0LCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pIHtcbiAgICBjb25zdCByZWNlaXZlciA9IHRoaXMucmVjZWl2ZXIoZXhwcik7XG4gICAgaWYgKHJlY2VpdmVyID09PSBza2lwcGVkIHx8IChyZWNlaXZlciA9PSBudWxsICYmIGV4cHIudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90KSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgaWYgKHJlZikgcmVmLnJlY2VpdmVyID0gcmVjZWl2ZXI7XG4gICAgcmV0dXJuIHJlY2VpdmVyW3RoaXMubWVtYmVyS2V5KGV4cHIua2V5KV07XG4gIH1cblxuICBwcm90ZWN0ZWQgbWVtYmVyS2V5KGtleTogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoa2V5KTtcbiAgfVxuXG4gIC8vIFJlc29sdmUgYmVmb3JlIGV2YWx1YXRpbmcgYSBjb21wdXRlZCBrZXkgc28gb3B0aW9uYWwgYWNjZXNzIGNhbiBza2lwIGl0LlxuICBwcml2YXRlIHJlY2VpdmVyKGV4cHI6IEV4cHIuR2V0IHwgRXhwci5TZXQpIHtcbiAgICByZXR1cm4gdGhpcy5yZWFkKHRoaXMuY2hhaW4oZXhwci5lbnRpdHkpLCBleHByLmtleSk7XG4gIH1cblxuICBwcml2YXRlIGNoYWluKGV4cHI6IEV4cHIuRXhwciwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KTogYW55IHtcbiAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUpIHJldHVybiB0aGlzLnJhdyhleHByKTtcbiAgICBsZXQgdmFsdWU7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkge1xuICAgICAgdmFsdWUgPSB0aGlzLm1lbWJlcihleHByLCByZWYpO1xuICAgIH0gZWxzZSBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuQ2FsbCkge1xuICAgICAgdmFsdWUgPSB0aGlzLmludm9rZShleHByKTtcbiAgICB9IGVsc2UgaWYgKHJlZiAmJiBleHByIGluc3RhbmNlb2YgRXhwci5Hcm91cGluZykge1xuICAgICAgLy8gUGFyZW50aGVzZXMgZW5kIG9wdGlvbmFsIGNoYWluaW5nIGJ1dCBwcmVzZXJ2ZSBhIG1ldGhvZCByZWNlaXZlci5cbiAgICAgIHZhbHVlID0gdW53cmFwKHRoaXMuY2hhaW4oZXhwci5leHByZXNzaW9uLCByZWYpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHRoaXMucmF3KGV4cHIpO1xuICAgIH1cbiAgICByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCBleHByLCB1bndyYXAodmFsdWUpKTtcbiAgICByZXR1cm4gdmFsdWU7XG4gIH1cblxuICBwcml2YXRlIGludm9rZSh7IGNhbGxlZTogdGFyZ2V0LCBhcmdzLCBvcHRpb25hbCB9OiBQaWNrPEV4cHIuQ2FsbCwgXCJjYWxsZWVcIiB8IFwiYXJnc1wiIHwgXCJvcHRpb25hbFwiPiwgaW5pdGlhbD86IGFueVtdKSB7XG4gICAgY29uc3QgcmVmOiB7IHJlY2VpdmVyOiB1bmtub3duIH0gPSB7IHJlY2VpdmVyOiB1bmRlZmluZWQgfTtcbiAgICBjb25zdCBmbiA9IHRoaXMucmVhZCh0aGlzLmNoYWluKHRhcmdldCwgcmVmKSk7XG4gICAgaWYgKGZuID09PSBza2lwcGVkIHx8IChvcHRpb25hbCAmJiBmbiA9PSBudWxsKSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgLy8gRml4ZWQgYXJndW1lbnQgbGlzdHMgY2FuIGdvIHN0cmFpZ2h0IHRvIGFwcGx5LiBQaXBlbGluZXMgcHJlcGVuZCBhXG4gICAgLy8gdmFsdWUsIGFuZCBldmVuIGFuIGludmFsaWQgY2FsbGVlIG11c3QgZXZhbHVhdGUgaXRzIGFyZ3VtZW50cyBmaXJzdC5cbiAgICBpZiAoIWluaXRpYWwgJiYgdHlwZW9mIGZuID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIGlmICghYXJncy5sZW5ndGgpIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIFtdKTtcbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMSAmJiAhKGFyZ3NbMF0gaW5zdGFuY2VvZiBFeHByLlNwcmVhZCkpIHtcbiAgICAgICAgcmV0dXJuIFJlZmxlY3QuYXBwbHkoZm4sIHJlZi5yZWNlaXZlciwgW3RoaXMuZXZhbHVhdGUoYXJnc1swXSldKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgdmFsdWVzID0gdGhpcy52YWx1ZXMoYXJncywgaW5pdGlhbCk7XG4gICAgaWYgKHR5cGVvZiBmbiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBjb25zdCBuYW1lID0gdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSA/IHRhcmdldC5uYW1lLmxleGVtZSA6IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiwgeyBjYWxsZWU6IG5hbWUgPz8gZm4sIG5hbWU6IG5hbWUgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCB2YWx1ZXMpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IEV4cHIuUGlwZWxpbmUpOiBhbnkge1xuICAgIGNvbnN0IGFyZ3MgPSBbdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpXTtcbiAgICBjb25zdCByaWdodCA9IGV4cHIucmlnaHQ7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShyaWdodCBpbnN0YW5jZW9mIEV4cHIuQ2FsbCA/IHJpZ2h0IDogeyBjYWxsZWU6IHJpZ2h0LCBhcmdzOiBbXSwgb3B0aW9uYWw6IGZhbHNlIH0sIGFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFycm93RnVuY3Rpb25FeHByKGV4cHI6IEV4cHIuQXJyb3dGdW5jdGlvbik6IGFueSB7XG4gICAgY29uc3QgY2FwdHVyZWRTY29wZSA9IHRoaXMuc2NvcGU7XG4gICAgcmV0dXJuICguLi5hcmdzOiBhbnlbXSkgPT4ge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMuc2NvcGU7XG4gICAgICBjb25zdCBsb2NhbHMgPSBuZXcgQ2FsbGJhY2tTY29wZShjYXB0dXJlZFNjb3BlKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZXhwci5wYXJhbXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgbG9jYWxzLnZhbHVlc1tleHByLnBhcmFtc1tpXS5sZXhlbWVdID0gYXJnc1tpXTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2NvcGUgPSBsb2NhbHM7XG4gICAgICB0cnkge1xuICAgICAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByLmJvZHkpO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgdGhpcy5zY29wZSA9IHByZXY7XG4gICAgICB9XG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55ID0ge30sIGxpbmU/OiBudW1iZXIsIGNvbD86IG51bWJlcik6IHZvaWQge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IGxpbmUsIGNvbDogY29sIH0pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IEV4cHIuVmFyaWFibGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnNjb3BlLmdldChleHByLm5hbWUubGV4ZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEFzc2lnbkV4cHIoZXhwcjogRXhwci5Bc3NpZ24pOiBhbnkge1xuICAgIC8vIEEgbG9jYWwgZGVjbGFyYXRpb24gY2FuIG5hbWUgYSBzaWduYWwgZm9yIGEgbGF0ZXIgQGJpbmQuXG4gICAgaWYgKCEodGhpcy5zY29wZSBpbnN0YW5jZW9mIENhbGxiYWNrU2NvcGUpKSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IHRoaXMucmF3KGV4cHIudmFsdWUpO1xuICAgICAgdGhpcy5zY29wZS5zZXQoZXhwci5uYW1lLmxleGVtZSwgdmFsdWUpO1xuICAgICAgcmV0dXJuIHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5hc3NpZ24oZXhwcik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRLZXlFeHByKGV4cHI6IEV4cHIuS2V5KTogYW55IHtcbiAgICByZXR1cm4gZXhwci5uYW1lLmxpdGVyYWw7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHZXRFeHByKGV4cHI6IEV4cHIuR2V0KTogYW55IHtcbiAgICByZXR1cm4gdW53cmFwKHRoaXMubWVtYmVyKGV4cHIpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNldEV4cHIoZXhwcjogRXhwci5TZXQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmFzc2lnbihleHByKTtcbiAgfVxuXG4gIC8vIFJlc29sdmUgdGhlIHRhcmdldCBvbmNlLCBldmVuIGZvciBpdGVtc1tjdXJzb3IrK10gKz0gbi4gQSBwbGFpblxuICAvLyBhc3NpZ25tZW50IG11c3Qgbm90IGludm9rZSBhbiBhcmJpdHJhcnkgZ2V0dGVyIHRvIGRpc2NvdmVyIGl0cyB0eXBlLlxuICBwcml2YXRlIHRhcmdldChleHByOiBFeHByLkFzc2lnbiB8IEV4cHIuU2V0IHwgRXhwci5WYXJpYWJsZSB8IEV4cHIuR2V0KSB7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlIHx8IGV4cHIgaW5zdGFuY2VvZiBFeHByLkFzc2lnbikge1xuICAgICAgY29uc3Qga2V5ID0gZXhwci5uYW1lLmxleGVtZTtcbiAgICAgIHJldHVybiB0aGlzLmRlc3RpbmF0aW9uKHRoaXMuc2NvcGUudGFyZ2V0KGtleSksIGtleSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmRlc3RpbmF0aW9uKHRoaXMucmVjZWl2ZXIoZXhwciksIHRoaXMuZXZhbHVhdGUoZXhwci5rZXkpKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBkZXN0aW5hdGlvbihvYmplY3Q6IGFueSwga2V5OiBQcm9wZXJ0eUtleSkge1xuICAgIHJldHVybiB7IG9iamVjdDogb2JqZWN0LCBrZXk6IGtleSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ24oZXhwcjogRXhwci5Bc3NpZ24gfCBFeHByLlNldCkge1xuICAgIGNvbnN0IHsgb2JqZWN0LCBrZXkgfSA9IHRoaXMudGFyZ2V0KGV4cHIpO1xuICAgIGNvbnN0IHJocyA9IGV4cHIudmFsdWU7XG4gICAgLy8gT25seSBjb21wb3VuZCBhc3NpZ25tZW50cyBoYXZlIGEgYmluYXJ5IFJIUyB3aXRoIGFuIGFzc2lnbm1lbnQgb3BlcmF0b3IuXG4gICAgaWYgKHJocyBpbnN0YW5jZW9mIEV4cHIuQmluYXJ5ICYmIHByZWNlZGVuY2UocmhzLm9wZXJhdG9yLnR5cGUpID09PSBBU1NJR05NRU5UKSB7XG4gICAgICBjb25zdCBsZWZ0ID0gcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgcmhzLmxlZnQsIG9iamVjdFtrZXldKTtcbiAgICAgIHJldHVybiBvYmplY3Rba2V5XSA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHJocywgdGhpcy5iaW5hcnkocmhzLCBsZWZ0KSk7XG4gICAgfVxuICAgIHJldHVybiBvYmplY3Rba2V5XSA9IHRoaXMuZXZhbHVhdGUocmhzKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlKHRhcmdldDogRXhwci5FeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgcHJlZml4OiBib29sZWFuKSB7XG4gICAgaWYgKCEodGFyZ2V0IGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSB8fCB0YXJnZXQgaW5zdGFuY2VvZiBFeHByLkdldCkpIHtcbiAgICAgIHJldHVybiBwcmVmaXhcbiAgICAgICAgPyB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFLCB7IHJpZ2h0OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpXG4gICAgICAgIDogdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUsIHsgZW50aXR5OiB0YXJnZXQgfSwgdGFyZ2V0LmxpbmUpO1xuICAgIH1cbiAgICBjb25zdCB7IG9iamVjdCwga2V5IH0gPSB0aGlzLnRhcmdldCh0YXJnZXQpO1xuICAgIGxldCB2YWx1ZSA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHRhcmdldCwgb2JqZWN0W2tleV0pO1xuICAgIGNvbnN0IHByZXZpb3VzID0gaW5jcmVtZW50ID09PSAxID8gdmFsdWUrKyA6IHZhbHVlLS07XG4gICAgb2JqZWN0W2tleV0gPSB2YWx1ZTtcbiAgICByZXR1cm4gcHJlZml4ID8gdmFsdWUgOiBwcmV2aW91cztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IEV4cHIuUG9zdGZpeCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIuZW50aXR5LCBleHByLmluY3JlbWVudCwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSB2YWx1ZXMoZXhwcmVzc2lvbnM6IEV4cHIuRXhwcltdLCB2YWx1ZXM6IGFueVtdID0gW10pIHtcbiAgICBmb3IgKGNvbnN0IGV4cHIgb2YgZXhwcmVzc2lvbnMpIHtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHZhbHVlcy5wdXNoKC4uLnRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSkpO1xuICAgICAgZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV2YWx1YXRlKGV4cHIpKTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlcztcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpc3RFeHByKGV4cHI6IEV4cHIuTGlzdCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMudmFsdWVzKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0U3ByZWFkRXhwcihleHByOiBFeHByLlNwcmVhZCk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgY29uc3QgdG9rZW5zID0gdGhpcy5zY2FubmVyLnNjYW4oc291cmNlKTtcbiAgICByZXR1cm4gZWFjaCA/IFt0aGlzLnBhcnNlci5mb3JlYWNoKHRva2Vucywgc291cmNlKV0gOiB0aGlzLnBhcnNlci5wYXJzZSh0b2tlbnMsIHNvdXJjZSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgc3RhdGljIGludGVycG9sYXRlKHRleHQ6IHN0cmluZywgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nLCBvZmZzZXQ6IG51bWJlcikgPT4gc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpIHtcbiAgICAvLyBJbiBgJHt7bmFtZX19YCB0aGUgZG9sbGFyIGlzIGEgY3VycmVuY3kgcHJlZml4IG9uIGEgbGVnYWN5IHBsYWNlaG9sZGVyLlxuICAgIGNvbnN0IG9wZW4gPSBsaXRlcmFsID8gL1xce1xce3xcXCRcXHsoPyFcXHspL2cgOiAvXFx7XFx7L2c7XG4gICAgbGV0IHJlc3VsdCA9IFwiXCIsIGN1cnNvciA9IDA7XG4gICAgd2hpbGUgKG9wZW4udGVzdCh0ZXh0KSkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBvcGVuLmxhc3RJbmRleDtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQodGV4dCwgc3RhcnQpO1xuICAgICAgaWYgKGVuZCA9PT0gc3RhcnQpIGNvbnRpbnVlO1xuICAgICAgcmVzdWx0ICs9IHRleHQuc2xpY2UoY3Vyc29yLCBzdGFydCAtIDIpICsgcmVzb2x2ZSh0ZXh0LnNsaWNlKHN0YXJ0LCBlbmQpLCBzdGFydCk7XG4gICAgICBjdXJzb3IgPSBvcGVuLmxhc3RJbmRleCA9IGVuZCArICh0ZXh0W3N0YXJ0IC0gMl0gPT09IFwiJFwiID8gMSA6IDIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0ICsgdGV4dC5zbGljZShjdXJzb3IpO1xuICB9XG5cbiAgcHJvdGVjdGVkIGludGVycG9sYXRlVGVtcGxhdGUodGV4dDogc3RyaW5nLCBsaXRlcmFsID0gZmFsc2UpOiBzdHJpbmcge1xuICAgIHJldHVybiBJbnRlcnByZXRlci5pbnRlcnBvbGF0ZSh0ZXh0LCBzb3VyY2UgPT4ge1xuICAgICAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSkpIHJlc3VsdCArPSBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKSk7XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0sIGxpdGVyYWwpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGVtcGxhdGVFeHByKGV4cHI6IEV4cHIuVGVtcGxhdGUpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUoZXhwci52YWx1ZSwgdHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEV4cHIuQmluYXJ5KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5iaW5hcnkoZXhwciwgdGhpcy5ldmFsdWF0ZShleHByLmxlZnQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluYXJ5KGV4cHI6IEV4cHIuQmluYXJ5LCBsZWZ0OiBhbnkpIHtcbiAgICBjb25zdCByaWdodCA9IHRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG5cbiAgICBzd2l0Y2ggKGV4cHIub3BlcmF0b3IudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAtIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2g6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TbGFzaEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAvIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuU3RhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBlcmNlbnQ6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50RXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICUgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCArIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGlwZTpcbiAgICAgICAgcmV0dXJuIGxlZnQgfCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkNhcmV0OlxuICAgICAgICByZXR1cm4gbGVmdCBeIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuR3JlYXRlcjpcbiAgICAgICAgcmV0dXJuIGxlZnQgPiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPj0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZXNzOlxuICAgICAgICByZXR1cm4gbGVmdCA8IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzc0VxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA8PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkVxdWFsRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID09PSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbDpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAhPT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JbnN0YW5jZW9mOlxuICAgICAgICByZXR1cm4gbGVmdCBpbnN0YW5jZW9mIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW46XG4gICAgICAgIHJldHVybiBsZWZ0IGluIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA8PCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlJpZ2h0U2hpZnQ6XG4gICAgICAgIHJldHVybiBsZWZ0ID4+IHJpZ2h0O1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IEV4cHIuTG9naWNhbCk6IGFueSB7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMucmF3KGV4cHIubGVmdCk7XG4gICAgY29uc3QgdXNlTGVmdCA9IGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yID8gdGhpcy5yZWFkKGxlZnQpIDogIXRoaXMucmVhZChsZWZ0KTtcbiAgICByZXR1cm4gdXNlTGVmdCA/IGxlZnQgOiB0aGlzLnJhdyhleHByLnJpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlcm5hcnlFeHByKGV4cHI6IEV4cHIuVGVybmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMucmF3KHRoaXMuZXZhbHVhdGUoZXhwci5jb25kaXRpb24pID8gZXhwci50aGVuRXhwciA6IGV4cHIuZWxzZUV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IEV4cHIuTnVsbENvYWxlc2NpbmcpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLnJhdyhleHByLmxlZnQpO1xuICAgIHJldHVybiB0aGlzLnJlYWQobGVmdCkgPT0gbnVsbCA/IHRoaXMucmF3KGV4cHIucmlnaHQpIDogbGVmdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEdyb3VwaW5nRXhwcihleHByOiBFeHByLkdyb3VwaW5nKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5yYXcoZXhwci5leHByZXNzaW9uKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdExpdGVyYWxFeHByKGV4cHI6IEV4cHIuTGl0ZXJhbCk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIudmFsdWU7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRVbmFyeUV4cHIoZXhwcjogRXhwci5VbmFyeSk6IGFueSB7XG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgICByZXR1cm4gLXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nOlxuICAgICAgICByZXR1cm4gIXRoaXMuZXZhbHVhdGUoZXhwci5yaWdodCk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgICAgcmV0dXJuIH50aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1c1BsdXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51c01pbnVzOlxuICAgICAgICByZXR1cm4gdGhpcy51cGRhdGUoZXhwci5yaWdodCwgZXhwci5vcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIHRydWUpO1xuICAgICAgZGVmYXVsdDpcbiAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IsIHsgb3BlcmF0b3I6IGV4cHIub3BlcmF0b3IgfSwgZXhwci5saW5lKTtcbiAgICAgICAgcmV0dXJuIG51bGw7IC8vIHNob3VsZCBiZSB1bnJlYWNoYWJsZVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB2aXNpdENhbGxFeHByKGV4cHI6IEV4cHIuQ2FsbCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLmludm9rZShleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXROZXdFeHByKGV4cHI6IEV4cHIuTmV3KTogYW55IHtcbiAgICBjb25zdCBjbGF6eiA9IHRoaXMuZXZhbHVhdGUoZXhwci5jbGF6eik7XG5cbiAgICBpZiAodHlwZW9mIGNsYXp6ICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRoaXMuZXJyb3IoXG4gICAgICAgIEtFcnJvckNvZGUuTk9UX0FfQ0xBU1MsXG4gICAgICAgIHsgY2xheno6IGNsYXp6IH0sXG4gICAgICAgIGV4cHIubGluZVxuICAgICAgKTtcbiAgICB9XG5cbiAgICByZXR1cm4gbmV3IGNsYXp6KC4uLnRoaXMudmFsdWVzKGV4cHIuYXJncykpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RGljdGlvbmFyeUV4cHIoZXhwcjogRXhwci5EaWN0aW9uYXJ5KTogYW55IHtcbiAgICBjb25zdCBkaWN0OiBhbnkgPSB7fTtcbiAgICBmb3IgKGNvbnN0IHByb3BlcnR5IG9mIGV4cHIucHJvcGVydGllcykge1xuICAgICAgaWYgKHByb3BlcnR5IGluc3RhbmNlb2YgRXhwci5TcHJlYWQpIHtcbiAgICAgICAgT2JqZWN0LmFzc2lnbihkaWN0LCB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNwcmVhZCkudmFsdWUpKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS5rZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuZXZhbHVhdGUoKHByb3BlcnR5IGFzIEV4cHIuU2V0KS52YWx1ZSk7XG4gICAgICAgIGRpY3Rba2V5XSA9IHZhbHVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZGljdDtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFR5cGVvZkV4cHIoZXhwcjogRXhwci5UeXBlb2YpOiBhbnkge1xuICAgIHJldHVybiB0eXBlb2YgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdEVhY2hFeHByKGV4cHI6IEV4cHIuRWFjaCk6IGFueSB7XG4gICAgcmV0dXJuIFtcbiAgICAgIGV4cHIubmFtZS5sZXhlbWUsXG4gICAgICBleHByLmtleT8ubGV4ZW1lID8/IG51bGwsXG4gICAgICB0aGlzLmV2YWx1YXRlKGV4cHIuaXRlcmFibGUpLFxuICAgIF07XG4gIH1cblxuICB2aXNpdFZvaWRFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxuXG4gIHZpc2l0RGVidWdFeHByKGV4cHI6IEV4cHIuVm9pZCk6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gdGhpcy5ldmFsdWF0ZShleHByLnZhbHVlKTtcbiAgICBjb25zb2xlLmxvZyhyZXN1bHQpO1xuICAgIHJldHVybiBcIlwiO1xuICB9XG59XG5cbi8vIFRoZSByZW5kZXJlciByZXVzZXMgc3ludGF4IHRyZWVzIGFjcm9zcyBzY29wZXMuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzXG4vLyBjYW4gcmVjb3JkIHJlc3VsdHMgb24gdGhvc2UgdHJlZXMsIHNvIG9ubHkgY2FjaGUgaW4gdGhpcyBpbXBsZW1lbnRhdGlvbi5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZUludGVycHJldGVyIGV4dGVuZHMgSW50ZXJwcmV0ZXIge1xuICBwcml2YXRlIGV4cHJlc3Npb25zID0gbmV3IE1hcDxzdHJpbmcsIEV4cHIuRXhwcltdPigpO1xuXG4gIGNvbnN0cnVjdG9yKCkgeyBzdXBlcihmYWxzZSk7IH1cblxuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIHRoaXMucmVhZChleHByLmFjY2VwdCh0aGlzKSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgcmF3KGV4cHI6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiBleHByLmFjY2VwdCh0aGlzKTtcbiAgfVxuXG4gIC8vIERvdHRlZCB0ZW1wbGF0ZSBwcm9wZXJ0aWVzIGhhdmUgYSBmaXhlZCBzdHJpbmcga2V5LiBDb21wdXRlZCBrZXlzXG4gIC8vIHN0aWxsIGV2YWx1YXRlIGluIHNjb3BlLCBvbmx5IGFmdGVyIHRoZSBvcHRpb25hbCByZWNlaXZlciBjaGVjay5cbiAgcHJvdGVjdGVkIG1lbWJlcktleShrZXk6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiBrZXkgaW5zdGFuY2VvZiBFeHByLktleSA/IGtleS5uYW1lLmxpdGVyYWwgOiB0aGlzLmV2YWx1YXRlKGtleSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgcmVhZCh2YWx1ZTogYW55LCBrZXk/OiBFeHByLkV4cHIpOiBhbnkge1xuICAgIGlmICghKHZhbHVlIGluc3RhbmNlb2YgU2lnbmFsKSkgcmV0dXJuIHZhbHVlO1xuICAgIC8vIEtlZXAgZXhwbGljaXQgLnZhbHVlIGFuZCBtZXRob2RzIHN1Y2ggYXMgLnBlZWsoKSBvbiB0aGUgc2lnbmFsLlxuICAgIGlmIChrZXkgaW5zdGFuY2VvZiBFeHByLktleSB8fCBrZXkgaW5zdGFuY2VvZiBFeHByLkxpdGVyYWwpIHtcbiAgICAgIGNvbnN0IG5hbWUgPSBrZXkgaW5zdGFuY2VvZiBFeHByLktleSA/IGtleS5uYW1lLmxleGVtZSA6IGtleS52YWx1ZTtcbiAgICAgIGlmIChuYW1lID09PSBcInZhbHVlXCIgfHwgbmFtZSA9PT0gXCJwZWVrXCIgfHwgbmFtZSA9PT0gXCJvbkNoYW5nZVwiIHx8XG4gICAgICAgICAgbmFtZSA9PT0gXCJ3cml0YWJsZVwiIHx8IG5hbWUgPT09IFwidW5zdWJzY3JpYmVcIikgcmV0dXJuIHZhbHVlO1xuICAgIH1cbiAgICByZXR1cm4gdmFsdWUudmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgZGVzdGluYXRpb24ob2JqZWN0OiBhbnksIGtleTogUHJvcGVydHlLZXkpIHtcbiAgICAvLyBLZXllZCBjb21wb25lbnQgcHJvcHMgY2FuIGJlIHN0b3JlZCBiZWhpbmQgZnJhbWV3b3JrLW93bmVkIGFjY2Vzc29ycy5cbiAgICBjb25zdCBmaWVsZCA9IGtleWVkQXJncy5nZXQob2JqZWN0KSA/IG9iamVjdFtrZXldIDogZGVzY3JpcHRvcihvYmplY3QsIGtleSk/LnZhbHVlO1xuICAgIHJldHVybiBmaWVsZCBpbnN0YW5jZW9mIFNpZ25hbCA/IHsgb2JqZWN0OiBmaWVsZCwga2V5OiBcInZhbHVlXCIgfSA6IHsgb2JqZWN0OiBvYmplY3QsIGtleToga2V5IH07XG4gIH1cblxuICBwcm90ZWN0ZWQgdGVtcGxhdGVQYXJzZShzb3VyY2U6IHN0cmluZywgZWFjaCA9IGZhbHNlKSB7XG4gICAgLy8gVXNlIHRoZSBzb3VyY2UgZGlyZWN0bHkgb24gaG90IHJlYWRzLiBPbmx5IGZvcmVhY2ggcHJvZHVjZXMgYW4gRWFjaFxuICAgIC8vIHJvb3QsIHNvIHRoZSBzYW1lIHRleHQgaW4gdGhlIG90aGVyIGdyYW1tYXIgc3RpbGwgZ2V0cyB2YWxpZGF0ZWQuXG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5leHByZXNzaW9ucy5nZXQoc291cmNlKTtcbiAgICBpZiAoY2FjaGVkICYmIChjYWNoZWRbMF0gaW5zdGFuY2VvZiBFeHByLkVhY2gpID09PSBlYWNoKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gc3VwZXIudGVtcGxhdGVQYXJzZShzb3VyY2UsIGVhY2gpO1xuICAgIGlmICh0aGlzLmV4cHJlc3Npb25zLnNpemUgPj0gNTEyKSB0aGlzLmV4cHJlc3Npb25zLmRlbGV0ZSh0aGlzLmV4cHJlc3Npb25zLmtleXMoKS5uZXh0KCkudmFsdWUhKTtcbiAgICB0aGlzLmV4cHJlc3Npb25zLnNldChzb3VyY2UsIGV4cHJlc3Npb25zKTtcbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwdWJsaWMgZXhlY3V0ZShzb3VyY2U6IHN0cmluZywgc2NvcGUgPSB0aGlzLnNjb3BlLCBtb2RlPzogXCJlYWNoXCIgfCBcInJlZmVyZW5jZVwiLCBvYnNlcnZlPzogKHZhbHVlOiB1bmtub3duKSA9PiB2b2lkKSB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLnNjb3BlO1xuICAgIHRoaXMuc2NvcGUgPSBzY29wZTtcbiAgICB0cnkge1xuICAgICAgbGV0IHJlc3VsdDtcbiAgICAgIGZvciAoY29uc3QgZXhwcmVzc2lvbiBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBtb2RlID09PSBcImVhY2hcIikpIHtcbiAgICAgICAgcmVzdWx0ID0gbW9kZSA9PT0gXCJyZWZlcmVuY2VcIiA/IHRoaXMucmF3KGV4cHJlc3Npb24pIDogdGhpcy5ldmFsdWF0ZShleHByZXNzaW9uKTtcbiAgICAgICAgLy8gQSBsYXRlciBzdGF0ZW1lbnQgY2FuIHRocm93IGJlZm9yZSB0aGUgZXZlbnQgaGFuZGxlciByZXR1cm5zLlxuICAgICAgICBvYnNlcnZlPy4ocmVzdWx0KTtcbiAgICAgIH1cbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICAvLyBSb3dzIHNoYXJlIHN5bnRheCwgbmV2ZXIgdmFsdWVzLiBBIHNpbmdsZSBpbnRlcnBvbGF0aW9uIG5lZWRzIG5laXRoZXJcbiAgLy8gYSBuZXcgZGVsaW1pdGVyIHNjYW4gbm9yIGFuIGludGVybWVkaWF0ZSBzdHJpbmcgb24gc3Vic2VxdWVudCByZWFkcy5cbiAgcHJpdmF0ZSBwbGFjZWhvbGRlcnMgPSBuZXcgV2Vha01hcDxvYmplY3QsIHsgdGV4dDogc3RyaW5nOyBleHByZXNzaW9uOiBFeHByLkV4cHIgfT4oKTtcblxuICBwdWJsaWMgcmVuZGVyKG5vZGU6IHsgdmFsdWU6IHN0cmluZyB9KSB7XG4gICAgY29uc3QgdGV4dCA9IG5vZGUudmFsdWU7XG4gICAgY29uc3QgY2FjaGVkID0gdGhpcy5wbGFjZWhvbGRlcnMuZ2V0KG5vZGUpO1xuICAgIGlmIChjYWNoZWQ/LnRleHQgPT09IHRleHQpIHJldHVybiBTdHJpbmcodGhpcy5ldmFsdWF0ZShjYWNoZWQuZXhwcmVzc2lvbikpO1xuICAgIGlmICh0ZXh0Lmxlbmd0aCA+IDQgJiYgdGV4dC5zdGFydHNXaXRoKFwie3tcIikgJiYgaW50ZXJwb2xhdGlvbkVuZCh0ZXh0LCAyKSA9PT0gdGV4dC5sZW5ndGggLSAyKSB7XG4gICAgICBjb25zdCBleHByZXNzaW9ucyA9IHRoaXMudGVtcGxhdGVQYXJzZSh0ZXh0LnNsaWNlKDIsIC0yKSk7XG4gICAgICBpZiAoZXhwcmVzc2lvbnMubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIHRoaXMucGxhY2Vob2xkZXJzLnNldChub2RlLCB7IHRleHQ6IHRleHQsIGV4cHJlc3Npb246IGV4cHJlc3Npb25zWzBdIH0pO1xuICAgICAgICByZXR1cm4gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbnNbMF0pKTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuaW50ZXJwb2xhdGVUZW1wbGF0ZSh0ZXh0KTtcbiAgfVxufVxuIiwiZXhwb3J0IGFic3RyYWN0IGNsYXNzIEtOb2RlPFBhcmVudCA9IE5vZGU+IHtcbiAgICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAgIHB1YmxpYyB0eXBlOiBzdHJpbmc7XG4gICAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLTm9kZVZpc2l0b3I8UiwgUGFyZW50ID0gTm9kZT4ge1xuICAgIHZpc2l0RWxlbWVudEtOb2RlKGtub2RlOiBFbGVtZW50PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRBdHRyaWJ1dGVLTm9kZShrbm9kZTogQXR0cmlidXRlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRUZXh0S05vZGUoa25vZGU6IFRleHQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdENvbW1lbnRLTm9kZShrbm9kZTogQ29tbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0RG9jdHlwZUtOb2RlKGtub2RlOiBEb2N0eXBlPFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBFbGVtZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgICBwdWJsaWMgYXR0cmlidXRlczogS05vZGVbXTtcbiAgICBwdWJsaWMgY2hpbGRyZW46IEtOb2RlW107XG4gICAgcHVibGljIHNlbGY6IGJvb2xlYW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEtOb2RlW10sIGNoaWxkcmVuOiBLTm9kZVtdLCBzZWxmOiBib29sZWFuLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdlbGVtZW50JztcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5hdHRyaWJ1dGVzID0gYXR0cmlidXRlcztcbiAgICAgICAgdGhpcy5jaGlsZHJlbiA9IGNoaWxkcmVuO1xuICAgICAgICB0aGlzLnNlbGYgPSBzZWxmO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdEVsZW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkVsZW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIEF0dHJpYnV0ZTxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2F0dHJpYnV0ZSc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBdHRyaWJ1dGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkF0dHJpYnV0ZSc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGV4dDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAndGV4dCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXh0S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5UZXh0JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDb21tZW50PFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdjb21tZW50JztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdENvbW1lbnRLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkNvbW1lbnQnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIERvY3R5cGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ2RvY3R5cGUnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RG9jdHlwZUtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuRG9jdHlwZSc7XG4gICAgfVxufVxuXG4iLCJpbXBvcnQgeyBpbnRlcnBvbGF0aW9uRW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCAqIGFzIE5vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IFNlbGZDbG9zaW5nVGFncyB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZVBhcnNlciB7XG4gIHB1YmxpYyBjdXJyZW50OiBudW1iZXI7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICBwdWJsaWMgbm9kZXM6IE5vZGUuS05vZGVbXTtcblxuICBwdWJsaWMgcGFyc2Uoc291cmNlOiBzdHJpbmcpOiBOb2RlLktOb2RlW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy5saW5lID0gMTtcbiAgICB0aGlzLmNvbCA9IDE7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgdGhpcy5ub2RlcyA9IFtdO1xuXG4gICAgY2hpbGRyZW4odGhpcywgdGhpcy5ub2Rlcyk7XG4gICAgdGhpcy5zb3VyY2UgPSBcIlwiO1xuICAgIHJldHVybiB0aGlzLm5vZGVzO1xuICB9XG59XG5cbmZ1bmN0aW9uIG1hdGNoKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICBpZiAoIWNoZWNrKGN1cnNvciwgdGV4dCkpIHJldHVybiBmYWxzZTtcbiAgY3Vyc29yLmN1cnJlbnQgKz0gdGV4dC5sZW5ndGg7XG4gIGN1cnNvci5jb2wgKz0gdGV4dC5sZW5ndGg7XG4gIHJldHVybiB0cnVlO1xufVxuXG5mdW5jdGlvbiB1bmV4cGVjdGVkRW5kKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc/OiBzdHJpbmcgfCBzdHJpbmdbXSk6IG5ldmVyIHtcbiAgcmV0dXJuIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiwgeyBlb2ZFcnJvcjogYEV4cGVjdGVkIGNsb3NpbmcgJHtjbG9zaW5nfWAgfSk7XG59XG5cbmZ1bmN0aW9uIGFkdmFuY2UoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY2xvc2luZz86IHN0cmluZyk6IHZvaWQge1xuICBpZiAoZW9mKGN1cnNvcikpIHVuZXhwZWN0ZWRFbmQoY3Vyc29yLCBjbG9zaW5nKTtcbiAgaWYgKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdID09PSBcIlxcblwiKSB7XG4gICAgY3Vyc29yLmxpbmUgKz0gMTtcbiAgICBjdXJzb3IuY29sID0gMDtcbiAgfVxuICBjdXJzb3IuY3VycmVudCsrO1xuICBjdXJzb3IuY29sKys7XG59XG5cbmZ1bmN0aW9uIGNoZWNrKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIHRleHQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zdGFydHNXaXRoKHRleHQsIGN1cnNvci5jdXJyZW50KTtcbn1cblxuZnVuY3Rpb24gZW9mKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5jdXJyZW50ID49IGN1cnNvci5zb3VyY2UubGVuZ3RoO1xufVxuXG5mdW5jdGlvbiBlcnJvcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogdW5rbm93biA9IHt9KTogbmV2ZXIge1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgY3Vyc29yKTtcbn1cblxuZnVuY3Rpb24gY2hpbGRyZW4oY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgbm9kZXM6IE5vZGUuS05vZGVbXSwgbmFtZT86IHN0cmluZykge1xuICB3aGlsZSAodHJ1ZSkge1xuICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICBpZiAoZW9mKGN1cnNvcikpIGJyZWFrO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPC9cIikpIHtcbiAgICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUcpO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgbmFtZSkpIHtcbiAgICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgICBpZiAobWF0Y2goY3Vyc29yLCBcIj5cIikpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwhLS1cIikpIHVudGlsKGN1cnNvciwgXCItLT5cIik7XG4gICAgZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjwhZG9jdHlwZVwiKSB8fCBtYXRjaChjdXJzb3IsIFwiPCFET0NUWVBFXCIpKSB7XG4gICAgICBub2Rlcy5wdXNoKG5ldyBOb2RlLkRvY3R5cGUodW50aWwoY3Vyc29yLCBcIj5cIikudHJpbSgpLCBjdXJzb3IubGluZSkpO1xuICAgIH0gZWxzZSBpZiAobWF0Y2goY3Vyc29yLCBcIjxcIikpIG5vZGVzLnB1c2goZWxlbWVudChjdXJzb3IpKTtcbiAgICBlbHNlIHRleHQoY3Vyc29yLCBub2Rlcyk7XG4gIH1cbiAgaWYgKG5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRywgeyBuYW1lOiBuYW1lIH0pO1xufVxuXG5mdW5jdGlvbiBlbGVtZW50KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLktOb2RlIHtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICBjb25zdCBuYW1lID0gaWRlbnRpZmllcihjdXJzb3IsIFwiL1wiLCBcIj5cIik7XG4gIGlmICghbmFtZSkge1xuICAgIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSk7XG4gIH1cblxuICBjb25zdCBhdHRycyA9IGF0dHJpYnV0ZXMoY3Vyc29yKTtcblxuICBjb25zdCBleHBsaWNpdCA9IG1hdGNoKGN1cnNvciwgXCIvPlwiKTtcbiAgY29uc3Qgc2VsZiA9IGV4cGxpY2l0IHx8IFNlbGZDbG9zaW5nVGFncy5pbmNsdWRlcyhuYW1lKTtcbiAgaWYgKCFleHBsaWNpdCAmJiAhbWF0Y2goY3Vyc29yLCBcIj5cIikpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUKTtcbiAgfVxuICBjb25zdCBjb250ZW50czogTm9kZS5LTm9kZVtdID0gW107XG4gIGlmICghc2VsZikgY2hpbGRyZW4oY3Vyc29yLCBjb250ZW50cywgbmFtZSk7XG4gIHJldHVybiBuZXcgTm9kZS5FbGVtZW50KG5hbWUsIGF0dHJzLCBjb250ZW50cywgc2VsZiwgbGluZSk7XG59XG5cbmZ1bmN0aW9uIGF0dHJpYnV0ZXMoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlcik6IE5vZGUuQXR0cmlidXRlW10ge1xuICBjb25zdCBhdHRyaWJ1dGVzOiBOb2RlLkF0dHJpYnV0ZVtdID0gW107XG4gIHdoaWxlICghY2hlY2soY3Vyc29yLCBcIj5cIikgJiYgIWNoZWNrKGN1cnNvciwgXCIvPlwiKSAmJiAhZW9mKGN1cnNvcikpIHtcbiAgICBjb25zdCBsaW5lID0gY3Vyc29yLmxpbmU7XG4gICAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj1cIiwgXCI+XCIsIFwiLz5cIik7XG4gICAgaWYgKCFuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUpO1xuICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI9XCIpKSB7XG4gICAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgICBjb25zdCBxdW90ZSA9IGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdO1xuICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCInXCIpIHx8IG1hdGNoKGN1cnNvciwgJ1wiJykpIHZhbHVlID0gdW50aWwoY3Vyc29yLCBxdW90ZSk7XG4gICAgICBlbHNlIHZhbHVlID0gaWRlbnRpZmllcihjdXJzb3IsIFwiPlwiLCBcIi8+XCIpO1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgIH1cbiAgICBhdHRyaWJ1dGVzLnB1c2gobmV3IE5vZGUuQXR0cmlidXRlKG5hbWUsIGRlY29kZUVudGl0aWVzKHZhbHVlKSwgbGluZSkpO1xuICB9XG4gIHJldHVybiBhdHRyaWJ1dGVzO1xufVxuXG5mdW5jdGlvbiB0ZXh0KGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10pIHtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICB3aGlsZSAoIWVvZihjdXJzb3IpICYmICFjaGVjayhjdXJzb3IsIFwiPFwiKSkge1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwie3tcIikpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQoY3Vyc29yLnNvdXJjZSwgY3Vyc29yLmN1cnJlbnQsIGN1cnNvcik7XG4gICAgICB3aGlsZSAoY3Vyc29yLmN1cnJlbnQgPCBlbmQgKyAyKSBhZHZhbmNlKGN1cnNvcik7XG4gICAgfSBlbHNlIGFkdmFuY2UoY3Vyc29yKTtcbiAgfVxuICBjb25zdCByYXcgPSBjdXJzb3Iuc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJzb3IuY3VycmVudCkudHJpbSgpO1xuICBpZiAocmF3KSBub2Rlcy5wdXNoKG5ldyBOb2RlLlRleHQoZGVjb2RlRW50aXRpZXMocmF3KSwgbGluZSkpO1xufVxuXG5mdW5jdGlvbiBkZWNvZGVFbnRpdGllcyh0ZXh0OiBzdHJpbmcpOiBzdHJpbmcge1xuICBpZiAoIXRleHQuaW5jbHVkZXMoXCImXCIpKSByZXR1cm4gdGV4dDtcbiAgcmV0dXJuIHRleHRcbiAgICAucmVwbGFjZSgvJm5ic3A7L2csIFwiXFx1MDBhMFwiKVxuICAgIC5yZXBsYWNlKC8mbHQ7L2csIFwiPFwiKVxuICAgIC5yZXBsYWNlKC8mZ3Q7L2csIFwiPlwiKVxuICAgIC5yZXBsYWNlKC8mcXVvdDsvZywgJ1wiJylcbiAgICAucmVwbGFjZSgvJmFwb3M7L2csIFwiJ1wiKVxuICAgIC5yZXBsYWNlKC8mYW1wOy9nLCBcIiZcIik7IC8vIG11c3QgYmUgbGFzdCB0byBhdm9pZCBkb3VibGUtZGVjb2Rpbmdcbn1cblxuZnVuY3Rpb24gaXNTcGFjZShjOiBzdHJpbmcpIHtcbiAgcmV0dXJuIGMgPT09IFwiIFwiIHx8IGMgPT09IFwiXFxuXCIgfHwgYyA9PT0gXCJcXHRcIiB8fCBjID09PSBcIlxcclwiO1xufVxuXG5mdW5jdGlvbiB3aGl0ZXNwYWNlKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiB2b2lkIHtcbiAgd2hpbGUgKGlzU3BhY2UoY3Vyc29yLnNvdXJjZVtjdXJzb3IuY3VycmVudF0pKSBhZHZhbmNlKGN1cnNvcik7XG59XG5cbi8vIFRoZSBmaXJzdCBkZWxpbWl0ZXIgdmFyaWVzIGJ5IGNvbnRleHQuIEFsbCBpZGVudGlmaWVycyBlbmQgYXQgPiBvciAvPi5cbi8vIEtlZXAgdGhlIGZ1bGwgbGlzdCBmb3IgdW5maW5pc2hlZC1pbnB1dCBkaWFnbm9zdGljcy5cbnR5cGUgRGVsaW1pdGVycyA9IFtcIi9cIiwgXCI+XCJdIHwgW1wiPVwiLCBcIj5cIiwgXCIvPlwiXSB8IFtcIj5cIiwgXCIvPlwiXTtcblxuZnVuY3Rpb24gaWRlbnRpZmllcihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCAuLi5jbG9zaW5nOiBEZWxpbWl0ZXJzKTogc3RyaW5nIHtcbiAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICAvLyBOYW1lcyBjYW5ub3Qgc3BhbiBsaW5lcy4gQWR2YW5jZSB0aGUgY29sdW1uIG9uY2UgZm9yIHRoZSBlbnRpcmUgbmFtZS5cbiAgY29uc3Qgc291cmNlID0gY3Vyc29yLnNvdXJjZTtcbiAgbGV0IGVuZCA9IHN0YXJ0O1xuICB3aGlsZSAoZW5kIDwgc291cmNlLmxlbmd0aCkge1xuICAgIGNvbnN0IGMgPSBzb3VyY2VbZW5kXTtcbiAgICBpZiAoaXNTcGFjZShjKSB8fCBjID09PSBcIj5cIiB8fCBjID09PSBjbG9zaW5nWzBdIHx8IChjID09PSBcIi9cIiAmJiBzb3VyY2VbZW5kICsgMV0gPT09IFwiPlwiKSkgYnJlYWs7XG4gICAgZW5kKys7XG4gIH1cbiAgY3Vyc29yLmN1cnJlbnQgPSBlbmQ7XG4gIGN1cnNvci5jb2wgKz0gZW5kIC0gc3RhcnQ7XG4gIGlmIChlbmQgPT09IHNvdXJjZS5sZW5ndGgpIHVuZXhwZWN0ZWRFbmQoY3Vyc29yLCBjbG9zaW5nKTtcbiAgY29uc3QgbmFtZSA9IHNvdXJjZS5zbGljZShzdGFydCwgZW5kKS50cmltKCk7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgcmV0dXJuIG5hbWU7XG59XG5cbmZ1bmN0aW9uIHVudGlsKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIHdoaWxlICghbWF0Y2goY3Vyc29yLCBjbG9zaW5nKSkgYWR2YW5jZShjdXJzb3IsIGNsb3NpbmcpO1xuICByZXR1cm4gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQgLSBjbG9zaW5nLmxlbmd0aCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyBiYXRjaCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG4vLyBCb3RoIGtleWVkIHJlZnJlc2hlcyBhbmQgYXN5bmNocm9ub3VzIHJlc291cmNlcyBwdWJsaXNoIGludG8gc2hhcmVkXG4vLyBncmFwaHMuIFRoZSBmaXJzdCBmYWlsaW5nIGNvbXB1dGVkIG93bnMgaXRzIGVycm9yLiBBIGJpbmRpbmcgb3IgZWZmZWN0XG4vLyB0aGF0IGFscmVhZHkgcmVwb3J0ZWQgaXQgbGVhdmVzIGEgbnVsbCBlbnRyeSB0byBwcmV2ZW50IGEgc2Vjb25kIHJlcG9ydC5cbmxldCBmYWlsdXJlczogTWFwPHVua25vd24sIENvbXBvbmVudCB8IG51bGw+IHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0ZhaWxlZChlcnJvcjogdW5rbm93bikge1xuICBmYWlsdXJlcz8uc2V0KGVycm9yLCBudWxsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHB1Ymxpc2gob3duZXI6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgcGhhc2U6IFwicmVuZGVyXCIgfCBcIndhdGNoZXJcIiwgcmVmcmVzaDogKCkgPT4gdm9pZCkge1xuICBpZiAoZmFpbHVyZXMpIHJldHVybiByZWZyZXNoKCk7XG4gIGZhaWx1cmVzID0gbmV3IE1hcCgpO1xuICB0cnkgeyBiYXRjaChyZWZyZXNoKTsgfVxuICBjYXRjaCAoZXJyb3IpIHtcbiAgICBjb25zdCBzb3VyY2UgPSBmYWlsdXJlcy5nZXQoZXJyb3IpO1xuICAgIC8vIEEgaGFuZGxlciBjYW4gc3luY2hyb25vdXNseSBzdGFydCBhbiBpbmRlcGVuZGVudCBwdWJsaWNhdGlvbi5cbiAgICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbiAgICBpZiAoc291cmNlICE9PSBudWxsKSBoYW5kbGVFcnJvcihlcnJvciwgcGhhc2UsIHNvdXJjZSA/PyBvd25lcik7XG4gICAgcmV0dXJuO1xuICB9XG4gIGZhaWx1cmVzID0gdW5kZWZpbmVkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb3duZWRDb21wdXRhdGlvbjxUPihvd25lcjogQ29tcG9uZW50LCBmbjogKCkgPT4gVCkge1xuICByZXR1cm4gKCkgPT4ge1xuICAgIHRyeSB7IHJldHVybiBmbigpOyB9XG4gICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoZmFpbHVyZXMgJiYgIWZhaWx1cmVzLmhhcyhlcnJvcikpIGZhaWx1cmVzLnNldChlcnJvciwgb3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9O1xufVxuIiwiaW1wb3J0IHsgYWJvcnRPd25lciwgb25BYm9ydCB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IG9ic2VydmUsIHNpZ25hbCwgU2lnbmFsT3B0aW9ucywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbnR5cGUgUmVzdWx0PFQ+ID0geyB2YWx1ZTogVCB9IHwgeyBlcnJvcjogdW5rbm93biB9O1xuXG4vLyBBIHByb21pc2UgY2FuIG91dGxpdmUgZXZlcnkgY29tcG9uZW50IHRoYXQgdXNlZCBpdC4gR2l2ZSBpdCBvbmx5IGFcbi8vIGRldGFjaGFibGUgY2FsbGJhY2ssIG5ldmVyIGEgY2xvc3VyZSBvdmVyIHRoZSBsb2FkZXIgb3IgcHJldmlvdXMgdmFsdWUuXG5jbGFzcyBSZXF1ZXN0PFQ+IHtcbiAgY29udHJvbGxlciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29tbWl0PzogKHJlc3VsdDogUmVzdWx0PFQ+KSA9PiB2b2lkO1xuXG4gIGFib3J0KCkge1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICAgIGFib3J0T3duZXIodGhpcy5jb250cm9sbGVyKTtcbiAgICB0aGlzLmNvbnRyb2xsZXIgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBsaXN0ZW4ocHJvbWlzZTogUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgbGV0IHJlc3VsdDogUmVzdWx0PFQ+O1xuICAgIHRyeSB7IHJlc3VsdCA9IHsgdmFsdWU6IGF3YWl0IHByb21pc2UgfTsgfVxuICAgIGNhdGNoIChlcnJvcikgeyByZXN1bHQgPSB7IGVycm9yOiBlcnJvciB9OyB9XG4gICAgdGhpcy5jb21taXQ/LihyZXN1bHQpO1xuICAgIHRoaXMuY29tbWl0ID0gdW5kZWZpbmVkO1xuICB9XG59XG5cbi8qKiBEZXBlbmRlbmNpZXMgcmVhZCBzeW5jaHJvbm91c2x5IGJ5IGxvYWQgcmVzdGFydCB0aGUgcmVxdWVzdC4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gIHJldHVybiBjcmVhdGVSZXNvdXJjZShsb2FkLCBvcHRpb25zKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZVJlc291cmNlPFQ+KFxuICBsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zLCBvd25lcj86IENvbXBvbmVudFxuKSB7XG4gIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgY29uc3QgcmV2aXNpb24gPSBzaWduYWwoMCk7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBzdGF0ZSA9IHNpZ25hbDx7IHZhbHVlPzogVDsgbG9hZGluZzogYm9vbGVhbjsgZXJyb3I/OiB1bmtub3duIH0+KHsgbG9hZGluZzogZmFsc2UgfSk7XG4gIGxldCBjdXJyZW50OiBSZXF1ZXN0PFQ+IHwgdW5kZWZpbmVkO1xuICBjb25zdCB1cGRhdGUgPSAobmV4dDogdHlwZW9mIHN0YXRlLnZhbHVlKSA9PiBwdWJsaXNoKG93bmVyLCBcIndhdGNoZXJcIiwgKCkgPT4geyBzdGF0ZS52YWx1ZSA9IG5leHQ7IH0pO1xuICBjb25zdCBjYW5jZWwgPSAoKSA9PiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50O1xuICAgIHJlcXVlc3Q/LmFib3J0KCk7XG4gICAgaWYgKHJlcXVlc3QgPT09IGN1cnJlbnQgJiYgc3RhdGUucGVlaygpLmxvYWRpbmcpIHVwZGF0ZSh7IHZhbHVlOiBzdGF0ZS5wZWVrKCkudmFsdWUsIGxvYWRpbmc6IGZhbHNlIH0pO1xuICB9KTtcbiAgY29uc3Qgc3RvcCA9IG9ic2VydmUoKCkgPT4ge1xuICAgIHZvaWQgcmV2aXNpb24udmFsdWU7XG4gICAgY29uc3QgcHJpb3IgPSBjdXJyZW50O1xuICAgIC8vIER1cmluZyBhYm9ydCBjYWxsYmFja3MgY2FuY2VsKCkgc3RpbGwgcmVmZXJzIHRvIHRoZSBvbGQgcmVxdWVzdC4gSWZcbiAgICAvLyBpdCBhYm9ydGVkIHRoZSByZXBsYWNlbWVudCwgbG9hZCB3b3VsZCBuZXZlciByZS1yZWFkIGl0cyBkZXBlbmRlbmNpZXMuXG4gICAgaWYgKHByaW9yKSB1bnRyYWNrZWQoKCkgPT4gcHJpb3IuYWJvcnQoKSk7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgcmVxdWVzdCA9IGN1cnJlbnQgPSBuZXcgUmVxdWVzdDxUPigpO1xuICAgIGNvbnN0IHByZXZpb3VzID0gc3RhdGUucGVlaygpLnZhbHVlO1xuICAgIHVwZGF0ZSh7IHZhbHVlOiBwcmV2aW91cywgbG9hZGluZzogdHJ1ZSB9KTtcbiAgICBpZiAoIXJlcXVlc3QuY29udHJvbGxlcikgcmV0dXJuO1xuICAgIHJlcXVlc3QuY29tbWl0ID0gcmVzdWx0ID0+IHVwZGF0ZSh7IHZhbHVlOiBwcmV2aW91cywgLi4ucmVzdWx0LCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgICB0cnkge1xuICAgICAgdm9pZCByZXF1ZXN0Lmxpc3Rlbihsb2FkKHJlcXVlc3QuY29udHJvbGxlci5zaWduYWwpKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVxdWVzdC5jb21taXQ/Lih7IGVycm9yOiBlcnJvciB9KTtcbiAgICB9XG4gIH0sIGFib3J0KTtcbiAgY29uc3QgZGlzcG9zZSA9ICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQ/LnJlbW92ZUV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBkaXNwb3NlKTtcbiAgICBzdG9wKCk7XG4gICAgY2FuY2VsKCk7XG4gICAgLy8gQSByZXRhaW5lZCByZXF1ZXN0IGhhbmRsZSBzaG91bGQgcmVsZWFzZSBpdHMgbG9hZGVyIGFuZCBvd25lciB0b28uXG4gICAgbG9hZCA9IG93bmVyID0gYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIG9uQWJvcnQoYWJvcnQsIGRpc3Bvc2UpO1xuICBjb25zdCByZWZldGNoID0gKCkgPT4geyByZXZpc2lvbi52YWx1ZSA9IHJldmlzaW9uLnBlZWsoKSArIDE7IH07XG4gIHJldHVybiB7XG4gICAgZ2V0IHZhbHVlKCkgeyByZXR1cm4gc3RhdGUudmFsdWUudmFsdWU7IH0sXG4gICAgZ2V0IGxvYWRpbmcoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5sb2FkaW5nOyB9LFxuICAgIGdldCBlcnJvcigpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLmVycm9yOyB9LFxuICAgIGNhbmNlbDogY2FuY2VsLCByZWZldGNoOiByZWZldGNoLCByZXRyeTogcmVmZXRjaCwgZGlzcG9zZTogZGlzcG9zZSxcbiAgfTtcbn1cbiIsImltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgY3JlYXRlUmVzb3VyY2UgfSBmcm9tIFwiLi9yZXNvdXJjZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCwgb3duZWRDb21wdXRhdGlvbiB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB7IHNpZ25hbCwgU2lnbmFsLCBlZmZlY3QgYXMgcmF3RWZmZWN0LCBjb21wdXRlZCBhcyByYXdDb21wdXRlZCwgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB7IEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZnVuY3Rpb24gcmVwb3J0V2F0Y2hlcihvd25lcjogQ29tcG9uZW50LCBlcnJvcjogdW5rbm93bikge1xuICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiLCBvd25lcikpO1xufVxuXG4vLyBTaGFyZWQgc2lnbmFscyBjYW4gYmUgd3JpdHRlbiBieSBhbm90aGVyIGFwcGxpY2F0aW9uLiBSZXBvcnQgZmFpbHVyZXMgdG9cbi8vIHRoZSBvYnNlcnZlcidzIG93bmVyLCBpbmNsdWRpbmcgcmVqZWN0aW9ucyBhZnRlciB0aGUgaW5pdGlhdGluZyBldmVudCBlbmRzLlxuZnVuY3Rpb24gb3duZWRDYWxsYmFjazxBcmdzIGV4dGVuZHMgdW5rbm93bltdPihvd25lcjogQ29tcG9uZW50LCBmbjogKC4uLmFyZ3M6IEFyZ3MpID0+IHVua25vd24pIHtcbiAgY29uc3QgcmVwb3J0ID0gcmVwb3J0V2F0Y2hlci5iaW5kKG51bGwsIG93bmVyKTtcbiAgcmV0dXJuICguLi5hcmdzOiBBcmdzKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGZuKC4uLmFyZ3MpO1xuICAgICAgaWYgKHJlc3VsdCkgdW50cmFja2VkKCgpID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBvd25lciwgcmVwb3J0KSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGJpbmRpbmdGYWlsZWQoZXJyb3IpO1xuICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICB9XG4gIH07XG59XG5cbi8vIE1vc3QgcHJvcHMgYXJlIHNuYXBzaG90cy4gT25seSByZXVzZWQgaG9zdHMgd2l0aCBjb21wb25lbnQtb3duZWRcbi8vIG9ic2VydmVycyBuZWVkIHRvIHRyYWNrIHJlcGxhY2VtZW50IG9mIGluZGl2aWR1YWwgYXJndW1lbnQgdmFsdWVzLlxuZnVuY3Rpb24gbGlmZXRpbWUob3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBhcmdzID0gb3duZXIuYXJncztcbiAgaWYgKGtleWVkQXJncy5nZXQoYXJncykgPT09IGZhbHNlKSB7XG4gICAga2V5ZWRBcmdzLnNldChhcmdzLCB0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhhcmdzKSkge1xuICAgICAgY29uc3Qgc2xvdCA9IHNpZ25hbChhcmdzW2tleV0pO1xuICAgICAgT2JqZWN0LmRlZmluZVByb3BlcnR5KGFyZ3MsIGtleSwge1xuICAgICAgICBnZXQ6ICgpID0+IHNsb3QudmFsdWUsXG4gICAgICAgIHNldDogdmFsdWUgPT4geyBzbG90LnZhbHVlID0gdmFsdWU7IH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIG93bmVyLiRhYm9ydENvbnRyb2xsZXI7XG59XG5cbmludGVyZmFjZSBDb21wb25lbnRBcmdzPFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgYXJnczogVEFyZ3M7XG4gICRhYm9ydENvbnRyb2xsZXI/OiBBYm9ydENvbnRyb2xsZXI7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ29tcG9uZW50PFRBcmdzIGV4dGVuZHMgUmVjb3JkPHN0cmluZywgYW55PiA9IFJlY29yZDxzdHJpbmcsIGFueT4+IHtcbiAgc3RhdGljIHRlbXBsYXRlPzogc3RyaW5nO1xuICBhcmdzOiBUQXJncztcbiAgcmVmPzogTm9kZTtcbiAgdHJhbnNwaWxlcj86IFRyYW5zcGlsZXI7XG4gICRhYm9ydENvbnRyb2xsZXI6IEFib3J0Q29udHJvbGxlcjtcbiAgJHJlbmRlcj86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IocHJvcHM/OiBDb21wb25lbnRBcmdzPFRBcmdzPikge1xuICAgIHRoaXMuJGFib3J0Q29udHJvbGxlciA9IHByb3BzPy4kYWJvcnRDb250cm9sbGVyID8/IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0aGlzLmFyZ3MgPSBwcm9wcz8uYXJncyA/PyB7fSBhcyBUQXJncztcbiAgICBpZiAocHJvcHM/LnJlZikge1xuICAgICAgdGhpcy5yZWYgPSBwcm9wcy5yZWY7XG4gICAgICBjb25zdCBzY29wZSA9ICh0aGlzLmNvbnN0cnVjdG9yIGFzIGFueSkuJHNjb3BlO1xuICAgICAgaWYgKHNjb3BlICE9PSB1bmRlZmluZWQgJiYgdGhpcy5yZWYgaW5zdGFuY2VvZiBFbGVtZW50KSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbCh0aGlzLnJlZiwgXCJkYXRhLWstc2NvcGVcIiwgc2NvcGUpO1xuICAgIH1cbiAgICBpZiAocHJvcHM/LnRyYW5zcGlsZXIpIHtcbiAgICAgIHRoaXMudHJhbnNwaWxlciA9IHByb3BzLnRyYW5zcGlsZXI7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSByZWFjdGl2ZSBlZmZlY3QgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBSdW5zIGltbWVkaWF0ZWx5IGFuZCByZS1ydW5zIHdoZW4gYW55IHNpZ25hbCBkZXBlbmRlbmN5IGNoYW5nZXMuXG4gICAqL1xuICBlZmZlY3QoZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICByYXdFZmZlY3Qob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIGxpZmV0aW1lKHRoaXMpKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBXYXRjaGVzIGEgc3BlY2lmaWMgc2lnbmFsIGZvciBjaGFuZ2VzLlxuICAgKiBEb2VzIE5PVCBydW4gaW1tZWRpYXRlbHkuXG4gICAqL1xuICB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4pOiB2b2lkIHtcbiAgICBzaWcub25DaGFuZ2Uob3duZWRDYWxsYmFjayh0aGlzLCBmbiksIHRoaXMuJGFib3J0Q29udHJvbGxlcik7XG4gIH1cblxuICAvKipcbiAgICogQ3JlYXRlcyBhIGNvbXB1dGVkIHNpZ25hbCB0aWVkIHRvIHRoZSBjb21wb25lbnQncyBsaWZlY3ljbGUuXG4gICAqIFRoZSBpbnRlcm5hbCBlZmZlY3QgaXMgYXV0b21hdGljYWxseSBjbGVhbmVkIHVwIHdoZW4gdGhlIGNvbXBvbmVudCBpcyBkZXN0cm95ZWQuXG4gICAqL1xuICBjb21wdXRlZDxUPihmbjogKCkgPT4gVCk6IFNpZ25hbDxUPiB7XG4gICAgcmV0dXJuIHJhd0NvbXB1dGVkKG93bmVkQ29tcHV0YXRpb24odGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICByZXNvdXJjZTxUPihsb2FkOiAoYWJvcnQ6IEFib3J0U2lnbmFsKSA9PiBQcm9taXNlTGlrZTxUPiB8IFQpIHtcbiAgICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgbGlmZXRpbWUodGhpcyksIHRoaXMpO1xuICB9XG5cbiAgb25Nb3VudCgpIHsgfVxuICBvblJlbmRlcigpIHsgfVxuICBvbkNoYW5nZXMoKSB7IH1cbiAgb25EZXN0cm95KCkgeyB9XG4gIG9uRXJyb3I/KGVycm9yOiBFcnJvciwgcGhhc2U6IHN0cmluZyk6IHZvaWQ7XG5cbiAgcmVuZGVyKCkge1xuICAgIHRoaXMuJHJlbmRlcj8uKCk7XG4gIH1cbn1cblxuZXhwb3J0IHR5cGUgS2FzcGVyRW50aXR5ID0gQ29tcG9uZW50IHwgUmVjb3JkPHN0cmluZywgYW55PiB8IG51bGwgfCB1bmRlZmluZWQ7XG5cbmV4cG9ydCB0eXBlIENvbXBvbmVudENsYXNzID0geyBuZXcoYXJncz86IENvbXBvbmVudEFyZ3M8YW55Pik6IENvbXBvbmVudCB9O1xuZXhwb3J0IGludGVyZmFjZSBDb21wb25lbnRSZWdpc3RyeSB7XG4gIFt0YWdOYW1lOiBzdHJpbmddOiB7XG4gICAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcyB8ICgoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPik7XG4gICAgbm9kZXM/OiBLTm9kZVtdO1xuICAgIGxhenk/OiBib29sZWFuO1xuICAgIGZhbGxiYWNrPzogQ29tcG9uZW50Q2xhc3M7XG4gIH07XG59XG4iLCJpbXBvcnQgdHlwZSB7IFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG4vLyBBbiBpbmRlcGVuZGVudGx5IG1vdW50ZWQgYXBwIG93bnMgaXRzIGNoaWxkcmVuLiBUaGUgZW5jbG9zaW5nIGtleWVkIHJvd1xuLy8gc3RpbGwgb3ducyBhbnkgYmluZGluZ3MgaXQgaW5zdGFsbGVkIG9uIHRoZSBob3N0IGl0c2VsZi5cbmV4cG9ydCBjb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuaW50ZXJmYWNlIEJpbmRpbmdzIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmNvbnN0IGZvcm0gPSAvKiBAX19QVVJFX18gKi8gU3ltYm9sLmZvcihcImthc3Blci5iaW5kaW5nc1wiKTtcbmNvbnN0IG5vZGVOYW1lID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5vZGVOYW1lXCIpO1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlLCBCaW5kaW5ncyB7XG4gIFtmb3JtXT86IEJpbmRpbmdzO1xufVxuXG4vLyBBIG5hbWVkIGNvbnRyb2wgY2FuIGhpZGUgZXZlbiBhbiBvd24gcHJvcGVydHkgb24gaXRzIGZvcm0uIE9ubHkgZm9ybXNcbi8vIG5lZWQgYSBzZXBhcmF0ZSByZWNvcmQuIFNoYXJlIGl0cyBrZXkgd2l0aCBob3QgcmVsb2FkIGFuZCBvdGhlciBjb3BpZXMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3NGb3Iobm9kZTogQm91bmROb2RlKTogQmluZGluZ3Mge1xuICBpZiAobm9kZU5hbWUobm9kZSkgIT09IFwiRk9STVwiKSByZXR1cm4gbm9kZTtcbiAgaWYgKCFub2RlW2Zvcm1dKSB7XG4gICAgLy8gUmV1c2UgYW4gZWFybGllciBydW50aW1lJ3MgYmluZGluZ3MuIFdoZW4gaXQgdGVhcnMgZG93biBhIG5ld2VyXG4gICAgLy8gZm9ybSBpdCBjYW4gaW52b2tlIHRoaXMgb25lIGRpc3Bvc2VyIHdpdGhvdXQgcmV0YWluaW5nIGl0cyBvd25lci5cbiAgICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCB8fCBBcnJheS5pc0FycmF5KG5vZGUuJGthc3BlckVmZmVjdHMpIHx8IG5vZGUuJGthc3Blckluc3RhbmNlPy5yZWYgPT09IG5vZGUpIHJldHVybiBub2RlO1xuICAgIG5vZGVbZm9ybV0gPSB7fTtcbiAgICBpZiAoIW5vZGUuJGthc3BlckVmZmVjdHMpIG5vZGUuJGthc3BlckVmZmVjdHMgPSBbKCkgPT4gZGVzdHJveU5vZGUobm9kZSldO1xuICB9XG4gIHJldHVybiBub2RlW2Zvcm1dO1xufVxuXG4vLyBBIGZvcm0gY29udHJvbCBuYW1lZCBhZnRlciBhIERPTSBwcm9wZXJ0eSBzaGFkb3dzIHRoZSBuYXRpdmUgZ2V0dGVyLlxuZnVuY3Rpb24gbmF0aXZlPEsgZXh0ZW5kcyBrZXlvZiBOb2RlPihrZXk6IEspIHtcbiAgbGV0IGdldDogKCkgPT4gTm9kZVtLXTtcbiAgcmV0dXJuIChub2RlOiBOb2RlKTogTm9kZVtLXSA9PiAoZ2V0ID8/PSBkZXNjcmlwdG9yKE5vZGUucHJvdG90eXBlLCBrZXkpLmdldCkuY2FsbChub2RlKTtcbn1cblxuZXhwb3J0IGNvbnN0IG5leHRTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5leHRTaWJsaW5nXCIpO1xuZXhwb3J0IGNvbnN0IGZpcnN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiZmlyc3RDaGlsZFwiKTtcbmV4cG9ydCBjb25zdCBwYXJlbnROb2RlID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInBhcmVudE5vZGVcIik7XG5jb25zdCBsYXN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibGFzdENoaWxkXCIpO1xuY29uc3QgcHJldmlvdXNTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInByZXZpb3VzU2libGluZ1wiKTtcbmV4cG9ydCBjb25zdCBjaGlsZE5vZGVzID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImNoaWxkTm9kZXNcIik7XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm4gc3RvcCgpO1xuICBpZiAoZWZmZWN0cykgZWZmZWN0cy5wdXNoKHN0b3ApO1xuICBlbHNlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaE5vZGUobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UgJiYgYmluZGluZ3MuJGthc3BlclJlZnJlc2gpIHtcbiAgICBwdWJsaXNoKGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSwgXCJyZW5kZXJcIiwgKCkgPT4gcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSwgYmluZGluZ3MpO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoQmluZGluZ3Mobm9kZTogQm91bmROb2RlLCBiaW5kaW5nczogQmluZGluZ3MpIHtcbiAgYmluZGluZ3MuJGthc3BlclJlZnJlc2g/LigpO1xuICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cz8uZm9yRWFjaChzdG9wID0+IHN0b3AucnVuPy4oKSk7XG4gIGlmICghbW91bnRzLmhhcyhub2RlKSkgcmVmcmVzaENoaWxkcmVuKGZpcnN0Q2hpbGQobm9kZSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENoaWxkcmVuKGNoaWxkOiBCb3VuZE5vZGUgfCBudWxsLCBlbmQ/OiBOb2RlKSB7XG4gIHdoaWxlIChjaGlsZCAmJiBjaGlsZCAhPT0gZW5kKSB7XG4gICAgLy8gVGhlIHN0cnVjdHVyYWwgZWZmZWN0IHJlZnJlc2hlcyBpdHMgb3duIHJhbmdlLiBWaXNpdGluZyBpdCBoZXJlIHRvb1xuICAgIC8vIHdvdWxkIHJ1biBiaW5kaW5ncyB3aXRoIHN0YWxlIGxvb3AgdmFyaWFibGVzIGJlZm9yZSByZWNvbmNpbGlhdGlvbi5cbiAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNoaWxkKTtcbiAgICBjb25zdCBuZXh0ID0gbmV4dFNpYmxpbmcoYmluZGluZ3MuJGthc3BlckVuZCA/PyBjaGlsZCk7XG4gICAgcmVmcmVzaE5vZGUoY2hpbGQsIGJpbmRpbmdzKTtcbiAgICBjaGlsZCA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBCb3VuZE5vZGUsIGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSkpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZTtcbiAgaW5zdGFuY2UuJHJlbmRlciA9IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uRGVzdHJveVwiKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBhYm9ydE93bmVyKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG59XG5cbi8vIE5hbWVkIGZvcm0gY29udHJvbHMgY2FuIHNoYWRvdyBtZXRob2RzIG9uIHRoZWlyIHBhcmVudC5cbmV4cG9ydCBmdW5jdGlvbiBkZXRhY2gobm9kZTogTm9kZSwgZXhwZWN0ZWQ/OiBOb2RlKSB7XG4gIGNvbnN0IHBhcmVudCA9IHBhcmVudE5vZGUobm9kZSk7XG4gIGlmIChwYXJlbnQgJiYgKGV4cGVjdGVkID09PSB1bmRlZmluZWQgfHwgcGFyZW50ID09PSBleHBlY3RlZCkpIE5vZGUucHJvdG90eXBlLnJlbW92ZUNoaWxkLmNhbGwocGFyZW50LCBub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbW92ZU5vZGUobm9kZTogTm9kZSkge1xuICBkZXN0cm95Tm9kZShub2RlKTtcbiAgZGV0YWNoKG5vZGUpO1xufVxuXG4vLyBLZWVwIGRpc3Bvc2VkIG5vZGVzIHJlc2VydmVkIHRocm91Z2ggZXZlcnkgc2libGluZyBob29rLiBBIGNhbGxlciBjYW5cbi8vIGV4cGxpY2l0bHkgcmV1c2UgdGhlIGNvbnRhaW5lciBhZ2FpbiBvbmNlIHRoaXMgdGVhcmRvd24gaGFzIGZpbmlzaGVkLlxuZXhwb3J0IGNvbnN0IHJldGlyaW5nOiBOb2RlW10gPSBbXTtcblxuLy8gU25hcHNob3Qgc2libGluZ3MgYmVmb3JlIGFueSBob29rIGNhbiBtdXRhdGUgdGhlIGxpdmUgTm9kZUxpc3QuIFN0YWNrXG4vLyB0aGVtIGluIHJldmVyc2Ugc28gZGlzcG9zYWwgdmlzaXRzIGVhY2ggc3VidHJlZSBpbiBkb2N1bWVudCBvcmRlci5cbmZ1bmN0aW9uIHB1c2hOb2RlcyhzdGFjazogQm91bmROb2RlW10sIG5vZGVzOiBBcnJheUxpa2U8Qm91bmROb2RlPikge1xuICBmb3IgKGxldCBpID0gbm9kZXMubGVuZ3RoOyBpOykgc3RhY2sucHVzaChub2Rlc1stLWldKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2Rlcyhub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgY29uc3Qgc3RhcnQgPSByZXRpcmluZy5sZW5ndGg7XG4gIGNvbnN0IHN0YWNrOiBCb3VuZE5vZGVbXSA9IFtdO1xuICBwdXNoTm9kZXMoc3RhY2ssIG5vZGVzKTtcbiAgdHJ5IHtcbiAgICB3aGlsZSAoc3RhY2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBub2RlID0gc3RhY2sucG9wKCkhO1xuICAgICAgcmV0aXJpbmcucHVzaChub2RlKTtcbiAgICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSk7XG4gICAgICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gICAgICAvLyBBIGxlZ2FjeSBydW50aW1lIGNsZWFycyB0aGUgc3RyaW5nIG1hcmtlciB3aGVuIGl0IHJlY2xhaW1zIGEgZm9ybS5cbiAgICAgIC8vIEluIHRoYXQgY2FzZSBpdHMgbmV3IGRlc2NlbmRhbnRzIHN0aWxsIG5lZWQgYSB2aXNpdC5cbiAgICAgIGlmIChlZmZlY3RzID09PSBudWxsICYmIG5vZGUuJGthc3BlckVmZmVjdHMgIT09IHVuZGVmaW5lZCkgY29udGludWU7XG4gICAgICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gICAgICAvLyBOYW1lZCBjb250cm9scyBjYW4gc2lsZW50bHkgbWFzayBhIHN1Y2Nlc3NmdWwgd3JpdGUuIEtlZXAgdGhlIHN5bWJvbC5cbiAgICAgIGlmIChiaW5kaW5ncyAhPT0gbm9kZSkgUmVmbGVjdC5zZXQobm9kZSwgXCIka2FzcGVyRWZmZWN0c1wiLCBudWxsKTtcbiAgICAgIC8vIFNuYXBzaG90IGRlc2NlbmRhbnRzIGJlZm9yZSBpbnZva2luZyBob29rcywgd2l0aG91dCBtYXRlcmlhbGl6aW5nIGFcbiAgICAgIC8vIGxpdmUgTm9kZUxpc3QgZm9yIGVhY2ggZWxlbWVudCBpbiB0aGUgcmV0aXJpbmcgc3VidHJlZS5cbiAgICAgIGZvciAobGV0IGNoaWxkID0gbGFzdENoaWxkKG5vZGUpOyBjaGlsZDsgY2hpbGQgPSBwcmV2aW91c1NpYmxpbmcoY2hpbGQpKSBzdGFjay5wdXNoKGNoaWxkKTtcbiAgICAgIGRlc3Ryb3lJbnN0YW5jZShub2RlLCBiaW5kaW5ncyk7XG4gICAgICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFbmQpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRW5kO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICByZXRpcmluZy5sZW5ndGggPSBzdGFydDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCkge1xuICBkZXN0cm95Tm9kZXMoY2hpbGROb2Rlcyhjb250YWluZXIpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBkZXN0cm95Tm9kZXMoW25vZGVdKTtcbn1cblxuLy8gS2VlcCBEb2N1bWVudEZyYWdtZW50IGFuZCBTaGFkb3dSb290IG1ldGhvZHMgb24gdGhlaXIgb3duIHJlY2VpdmVyLlxuZXhwb3J0IGZ1bmN0aW9uIHBhcmVudE1ldGhvZHMobm9kZTogTm9kZSkge1xuICByZXR1cm4gKFwidGFnTmFtZVwiIGluIG5vZGUgPyBFbGVtZW50LnByb3RvdHlwZSA6IG5vZGUpIGFzIFBhcmVudE5vZGUgJiB7XG4gICAgbW92ZUJlZm9yZT8oY2hpbGQ6IE5vZGUsIGJlZm9yZTogTm9kZSB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCwgLi4ubm9kZXM6IE5vZGVbXSkge1xuICBwYXJlbnRNZXRob2RzKGNvbnRhaW5lcikucmVwbGFjZUNoaWxkcmVuLmFwcGx5KGNvbnRhaW5lciwgbm9kZXMpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHJ1blRhc2ssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIFRhc2sgPSAoKSA9PiB2b2lkO1xuXG50eXBlIFRhc2tzID0gTWFwPG9iamVjdCwgVGFzayB8IG51bGw+O1xuY29uc3QgcXVldWUgPSBuZXcgTWFwPENvbXBvbmVudCwgVGFza3M+KCk7XG5jb25zdCBuZXh0VGlja0NhbGxiYWNrczogVGFza1tdID0gW107XG5leHBvcnQgbGV0IHVwZGF0aW5nOiBDb21wb25lbnQgfCB1bmRlZmluZWQ7XG5sZXQgY3VycmVudFRhc2tzOiBUYXNrcyB8IHVuZGVmaW5lZDtcbmxldCBjb21taXRzOiBNYXA8b2JqZWN0LCBUYXNrPiB8IHVuZGVmaW5lZDtcbmxldCBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuZXhwb3J0IGxldCBzeW5jTW91bnQ6IG9iamVjdCB8IG51bGwgPSBudWxsO1xuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgLy8gRGVsZXRlIGVhY2ggYnVja2V0IGJlZm9yZSBydW5uaW5nIGl0LiBBIGhvb2sgbWF5IGVucXVldWUgYW5vdGhlciB1cGRhdGVcbiAgLy8gZm9yIHRoaXMgY29tcG9uZW50LCB3aGljaCBtdXN0IGZpbmlzaCBiZWZvcmUgbmV4dFRpY2sgcmVzb2x2ZXMuXG4gIGNvbnN0IHBhc3NlcyA9IG5ldyBNYXA8Q29tcG9uZW50LCBudW1iZXI+KCk7XG4gIGZvciAoY29uc3QgW2luc3RhbmNlLCB0YXNrc10gb2YgcXVldWUpIHtcbiAgICBxdWV1ZS5kZWxldGUoaW5zdGFuY2UpO1xuICAgIGNvbnN0IGNvdW50ID0gKHBhc3Nlcy5nZXQoaW5zdGFuY2UpID8/IDApICsgMTtcbiAgICBwYXNzZXMuc2V0KGluc3RhbmNlLCBjb3VudCk7XG4gICAgaWYgKGNvdW50ID4gMTAwKSB7XG4gICAgICBpZiAoY291bnQgPT09IDEwMSkgaGFuZGxlRXJyb3IobmV3IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIiksIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgIGNvbnRpbnVlO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBjb250aW51ZTtcbiAgICAgIHVwZGF0aW5nID0gaW5zdGFuY2U7XG4gICAgICBjdXJyZW50VGFza3MgPSB0YXNrcztcbiAgICAgIHJ1blRhc2soaW5zdGFuY2UsIFwib25DaGFuZ2VzXCIpO1xuICAgICAgZm9yIChjb25zdCBbYmluZGluZywgdGFza10gb2YgdGFza3MpIHtcbiAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgLy8gQSBudWxsIGVudHJ5IG1hcmtzIGEgY29uc3VtZWQgYmluZGluZy4gUmVwbGFjaW5nIGFuIGV4aXN0aW5nXG4gICAgICAgIC8vIE1hcCB2YWx1ZSBkb2VzIG5vdCBjaGFuZ2UgaXRlcmF0aW9uIG9yZGVyLlxuICAgICAgICB0YXNrcy5zZXQoYmluZGluZywgbnVsbCk7XG4gICAgICAgIHJ1blRhc2soaW5zdGFuY2UsIHRhc2spO1xuICAgICAgfVxuICAgICAgLy8gQSBwcm9wZXJ0eSBzZXR0ZXIgY2FuIHNjaGVkdWxlIGFub3RoZXIgcmVuZGVyLiBUaGUgY3VycmVudCB0YXNrXG4gICAgICAvLyBpdGVyYXRvciBpcyBleGhhdXN0ZWQsIHNvIHNlbmQgYW55IG5ldyB3b3JrIHRvIHRoZSBuZXh0IHBhc3MuXG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGlmIChjb21taXRzKSB7XG4gICAgICAgIGZvciAoY29uc3QgdGFzayBvZiBjb21taXRzLnZhbHVlcygpKSB7XG4gICAgICAgICAgaWYgKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbC5hYm9ydGVkKSBicmVhaztcbiAgICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKCFpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgcnVuVGFzayhpbnN0YW5jZSwgXCJvblJlbmRlclwiKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gRXZlbiBhIHRocm93aW5nIGxpZmVjeWNsZSBwcm9wZXJ0eSBtdXN0IG5vdCBzdHJhbmQgdGhlIHJlc3Qgb2YgdGhlIHF1ZXVlLlxuICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgY29tbWl0cyA9IHVuZGVmaW5lZDtcbiAgICAgIHVwZGF0aW5nID0gdW5kZWZpbmVkO1xuICAgICAgY3VycmVudFRhc2tzID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuICBpc1NjaGVkdWxlZCA9IGZhbHNlO1xuXG4gIGZvciAoY29uc3QgY2Igb2YgbmV4dFRpY2tDYWxsYmFja3Muc3BsaWNlKDApKSBydW5UYXNrKHVuZGVmaW5lZCwgY2IpO1xufVxuXG5mdW5jdGlvbiBzY2hlZHVsZSgpIHtcbiAgaWYgKGlzU2NoZWR1bGVkKSByZXR1cm47XG4gIGlzU2NoZWR1bGVkID0gdHJ1ZTtcbiAgcXVldWVNaWNyb3Rhc2soZmx1c2gpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVVcGRhdGUoaW5zdGFuY2U6IENvbXBvbmVudCwgdGFzazogVGFzaywgYmluZGluZz86IG9iamVjdCkge1xuICAvLyBEaXJlY3QgdmlzaXRvciBjYWxscyBtYXkgaGF2ZSBubyBjb21wb25lbnQgdG8gc2NoZWR1bGUuXG4gIGlmIChzeW5jTW91bnQgfHwgIWluc3RhbmNlKSB7XG4gICAgdGFzaygpO1xuICAgIC8vIER1cmluZyBzeW5jIG1vdW50LCB3ZSBkb24ndCBjYWxsIG9uQ2hhbmdlcyBvciBvblJlbmRlciBoZXJlLlxuICAgIC8vIG9uUmVuZGVyIGlzIGNhbGxlZCBtYW51YWxseSBhdCB0aGUgZW5kIG9mIHRyYW5zcGlsZS9ib290c3RyYXAuXG4gICAgcmV0dXJuO1xuICB9XG5cbiAgLy8gTmV3IGJpbmRpbmdzIGNyZWF0ZWQgYnkgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZSBiZWxvbmcgdG8gaXRzIHJlbmRlci5cbiAgaWYgKGJpbmRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIGN1cnJlbnRUYXNrcy5nZXQoYmluZGluZykgIT09IG51bGwpIHtcbiAgICBjdXJyZW50VGFza3Muc2V0KGJpbmRpbmcsIHRhc2spO1xuICAgIHJldHVybjtcbiAgfVxuICBsZXQgcGVuZGluZyA9IHF1ZXVlLmdldChpbnN0YW5jZSk7XG4gIGlmICghcGVuZGluZykgcXVldWUuc2V0KGluc3RhbmNlLCBwZW5kaW5nID0gbmV3IE1hcCgpKTtcbiAgcGVuZGluZy5zZXQoYmluZGluZyA/PyB7fSwgdGFzayk7XG5cbiAgc2NoZWR1bGUoKTtcbn1cblxuLy8gRE9NIHdyaXRlcyB0aGF0IGRlcGVuZCBvbiB0aGUgZmluYWwgY2hpbGQgbGlzdCAoc3VjaCBhcyBzZWxlY3Rpb24pXG4vLyBtdXN0IGZpbmlzaCBiZWZvcmUgb25SZW5kZXIsIGV2ZW4gd2hlbiBvcHRpb24gdXBkYXRlcyBlbnF1ZXVlIG1vcmUgd29yay5cbmV4cG9ydCBmdW5jdGlvbiBxdWV1ZUNvbW1pdChpbnN0YW5jZTogQ29tcG9uZW50LCBrZXk6IG9iamVjdCwgdGFzazogVGFzaykge1xuICBpZiAoc3luY01vdW50KSB0YXNrKCk7XG4gIGVsc2UgaWYgKHVwZGF0aW5nID09PSBpbnN0YW5jZSkgKGNvbW1pdHMgPz89IG5ldyBNYXAoKSkuc2V0KGtleSwgdGFzayk7XG4gIGVsc2UgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHF1ZXVlQ29tbWl0KGluc3RhbmNlLCBrZXksIHRhc2spLCBrZXkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNQZW5kaW5nKGluc3RhbmNlOiBDb21wb25lbnQsIGJpbmRpbmc6IG9iamVjdCkge1xuICAvLyBDb25zdWx0IHRoZSBhY3R1YWwgcXVldWVzIHNvIGRyb3BwZWQgd29yayBjYW5ub3QgYmxvY2sgZnV0dXJlIHJlbmRlcnMuXG4gIHJldHVybiAhIShjdXJyZW50VGFza3M/LmdldChiaW5kaW5nKSB8fCBxdWV1ZS5nZXQoaW5zdGFuY2UpPy5oYXMoYmluZGluZykpO1xufVxuXG4vLyBOZXN0ZWQgY29tcG9uZW50cyBzaGFyZSB0aGUgaW5pdGlhbCBzeW5jaHJvbm91cyByZW5kZXIuIEEgbnVsbCBtb3VudFxuLy8gcmVzdG9yZXMgbm9ybWFsIHNjaGVkdWxpbmcgZm9yIGVmZmVjdHMgY3JlYXRlZCBvdXRzaWRlIHRoYXQgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIGluTW91bnQoZm46ICgpID0+IHZvaWQsIG1vdW50OiBvYmplY3QgfCBudWxsID0ge30pIHtcbiAgY29uc3QgcHJldiA9IHN5bmNNb3VudDtcbiAgc3luY01vdW50ID0gbW91bnQ7XG4gIHRyeSB7IGZuKCk7IH0gZmluYWxseSB7IHN5bmNNb3VudCA9IHByZXY7IH1cbn1cblxuLyoqXG4gKiBSZXR1cm5zIGEgcHJvbWlzZSB0aGF0IHJlc29sdmVzIGFmdGVyIHRoZSBuZXh0IGZyYW1ld29yayB1cGRhdGUgY3ljbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljaygpOiBQcm9taXNlPHZvaWQ+O1xuZXhwb3J0IGZ1bmN0aW9uIG5leHRUaWNrKGNiOiBUYXNrKTogdm9pZDtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYj86IFRhc2spOiBQcm9taXNlPHZvaWQ+IHwgdm9pZCB7XG4gIGlmICghY2IpIHJldHVybiBuZXcgUHJvbWlzZTx2b2lkPihyZXNvbHZlID0+IG5leHRUaWNrKHJlc29sdmUpKTtcbiAgbmV4dFRpY2tDYWxsYmFja3MucHVzaChjYik7XG4gIHNjaGVkdWxlKCk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBzeW5jTW91bnQsIHF1ZXVlQ29tbWl0IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuY29uc3QgdXBkYXRlcyA9IG5ldyBXZWFrTWFwPE5vZGUsICgpID0+IHZvaWQ+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiBzeW5jQ29udHJvbChlbGVtZW50OiBOb2RlKSB7XG4gIHVwZGF0ZXMuZ2V0KGVsZW1lbnQpPy4oKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZhbHVlQ2hhbmdlZChlbGVtZW50OiBFbGVtZW50LCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgc3luY0NvbnRyb2woZWxlbWVudCk7XG4gIGVsc2Ugb3B0aW9uc0NoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd2F0Y2hDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHN5bmM6ICgpID0+IHZvaWQsIGZhbGxiYWNrID0gZmFsc2UpIHtcbiAgaWYgKGZhbGxiYWNrICYmIHVwZGF0ZXMuaGFzKGVsZW1lbnQpKSByZXR1cm47XG4gIHVwZGF0ZXMuc2V0KGVsZW1lbnQsIHN5bmMpO1xuICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB1cGRhdGVzLmRlbGV0ZShlbGVtZW50KSk7XG59XG5cbi8vIE1hcmsgc2VsZWN0IGRlc2NlbmRhbnRzIG9uY2UuIFVucmVsYXRlZCB0ZXh0IGFuZCBzdHJ1Y3R1cmFsIHVwZGF0ZXNcbi8vIHNob3VsZCBub3Qgd2FsayB0aGUgZW50aXJlIERPTSBhbmNlc3RyeSBsb29raW5nIGZvciBhIHNlbGVjdC5cbmV4cG9ydCBjb25zdCBzZWxlY3Rpb24gPSBuZXcgV2Vha1NldDxOb2RlPigpO1xuXG4vLyBSZWFwcGx5IHRoZSBtb2RlbCBvbmNlIHRoZSBvcHRpb24gbGlzdCwgbGFiZWxzIGFuZCB2YWx1ZXMgaGF2ZSBzZXR0bGVkLlxuLy8gSW5pdGlhbCBtb3VudGluZyBhbHJlYWR5IHNldHMgdGhlIHZhbHVlIGFmdGVyIHJlbmRlcmluZyBjaGlsZHJlbi5cbmV4cG9ydCBmdW5jdGlvbiBvcHRpb25zQ2hhbmdlZChwYXJlbnQ6IE5vZGUsIGluc3RhbmNlPzogQ29tcG9uZW50KSB7XG4gIGlmICghc2VsZWN0aW9uLmhhcyhwYXJlbnQpIHx8IChpbnN0YW5jZSAmJiBzeW5jTW91bnQpKSByZXR1cm47XG4gIGNvbnN0IHNlbGVjdCA9IEVsZW1lbnQucHJvdG90eXBlLmNsb3Nlc3QuY2FsbChwYXJlbnQsIFwic2VsZWN0XCIpO1xuICBpZiAoIWluc3RhbmNlKSBzeW5jQ29udHJvbChzZWxlY3QpO1xuICBlbHNlIGlmICh1cGRhdGVzLmhhcyhzZWxlY3QpKSBxdWV1ZUNvbW1pdChpbnN0YW5jZSwgc2VsZWN0LCAoKSA9PiBzeW5jQ29udHJvbChzZWxlY3QpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbnRyb2xWYWx1ZShlbGVtZW50OiBIVE1MSW5wdXRFbGVtZW50IHwgSFRNTFRleHRBcmVhRWxlbWVudCB8IEhUTUxTZWxlY3RFbGVtZW50LCB2YWx1ZTogdW5rbm93bikge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgQXJyYXkuaXNBcnJheSh2YWx1ZSkpIHtcbiAgICBjb25zdCBzZWxlY3RlZCA9IG5ldyBTZXQodmFsdWUpO1xuICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkgb3B0aW9uLnNlbGVjdGVkID0gc2VsZWN0ZWQuaGFzKG9wdGlvbi52YWx1ZSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgbmV4dCA9IFN0cmluZyh2YWx1ZSA/PyBcIlwiKTtcbiAgICBpZiAoZWxlbWVudC50eXBlID09PSBcImZpbGVcIiAmJiBuZXh0KSByZXR1cm47XG4gICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBlbGVtZW50LnZhbHVlICE9PSBuZXh0KSBlbGVtZW50LnZhbHVlID0gbmV4dDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZENvbnRyb2woZWxlbWVudDogTm9kZSwgcmVhZDogKCkgPT4gdW5rbm93biwgb2JzZXJ2ZTogKGZuOiAoKSA9PiB2b2lkKSA9PiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGlucHV0ID0gZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQ7XG4gIGNvbnN0IHNlbGVjdCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudDtcbiAgaWYgKCghaW5wdXQgJiYgIXNlbGVjdCAmJiAhKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSkgfHwgZWxlbWVudC50eXBlID09PSBcImZpbGVcIikge1xuICAgIHRocm93IG5ldyBFcnJvcihcIkBiaW5kIHJlcXVpcmVzIGEgbm9uLWZpbGUgaW5wdXQsIHRleHRhcmVhIG9yIHNlbGVjdFwiKTtcbiAgfVxuICBsZXQgdGFyZ2V0OiBTaWduYWw8YW55PjtcbiAgbGV0IGNvbXBvc2luZyA9IGZhbHNlO1xuICBsZXQgaW5pdGlhbDogU2lnbmFsPHVua25vd24+IHwgdW5kZWZpbmVkO1xuICBjb25zdCBzeW5jID0gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSBlbGVtZW50LmNoZWNrZWQgPSAhIXZhbHVlO1xuICAgIGVsc2UgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSBlbGVtZW50LmNoZWNrZWQgPSBlbGVtZW50LnZhbHVlID09PSBTdHJpbmcodmFsdWUpO1xuICAgIGVsc2UgaWYgKCFjb21wb3NpbmcpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSAmJiAhQXJyYXkuaXNBcnJheSh2YWx1ZSkgPyBbXSA6IHZhbHVlKTtcbiAgfTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgb2JzZXJ2ZSgoKSA9PiB7XG4gICAgLy8gQSBmYWlsZWQgZXhwcmVzc2lvbiBtdXN0IG5vdCBsZWF2ZSBhIHN0YWxlIG9yIG5vbi1zaWduYWwgd3JpdGUgdGFyZ2V0LlxuICAgIHRhcmdldCA9IHVuZGVmaW5lZDtcbiAgICBjb25zdCBuZXh0ID0gcmVhZCgpO1xuICAgIGlmICghKG5leHQgaW5zdGFuY2VvZiBTaWduYWwpIHx8ICFuZXh0LndyaXRhYmxlKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCBleHBlY3RzIGEgd3JpdGFibGUgc2lnbmFsLiBVc2UgQGJpbmQ9XFxcIm5hbWVcXFwiIGluc3RlYWQgb2YgbmFtZS52YWx1ZVwiKTtcbiAgICB9XG4gICAgdGFyZ2V0ID0gbmV4dDtcbiAgICBzeW5jKHRhcmdldC52YWx1ZSk7XG4gIH0pKTtcbiAgaWYgKHNlbGVjdCB8fCAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcInJhZGlvXCIpKSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHsgaWYgKHRhcmdldCkgc3luYyh0YXJnZXQucGVlaygpKTsgfSk7XG4gIH1cbiAgY29uc3QgdXBkYXRlID0gKGV2ZW50OiBFdmVudCkgPT4ge1xuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uc3RhcnRcIikge1xuICAgICAgY29tcG9zaW5nID0gdHJ1ZTtcbiAgICAgIGluaXRpYWwgPSB0YXJnZXQ7XG4gICAgfVxuICAgIGlmIChldmVudC50eXBlID09PSBcImNvbXBvc2l0aW9uZW5kXCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IGZhbHNlO1xuICAgICAgY29uc3QgY2hhbmdlZCA9IGluaXRpYWwgIT09IHRhcmdldDtcbiAgICAgIGluaXRpYWwgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY2hhbmdlZCAmJiB0YXJnZXQpIHJldHVybiBzeW5jKHRhcmdldC5wZWVrKCkpO1xuICAgIH1cbiAgICBpZiAoIXRhcmdldCB8fCBjb21wb3NpbmcgfHwgKGV2ZW50IGFzIElucHV0RXZlbnQpLmlzQ29tcG9zaW5nKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiICYmICFlbGVtZW50LmNoZWNrZWQpIHJldHVybjtcbiAgICBpZiAoaW5wdXQgJiYgZWxlbWVudC50eXBlID09PSBcImNoZWNrYm94XCIpIHRhcmdldC52YWx1ZSA9IGVsZW1lbnQuY2hlY2tlZDtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBbXCJudW1iZXJcIiwgXCJyYW5nZVwiXS5pbmNsdWRlcyhlbGVtZW50LnR5cGUpKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlID09PSBcIlwiID8gbnVsbCA6IE51bWJlcihlbGVtZW50LnZhbHVlKTtcbiAgICBlbHNlIGlmIChzZWxlY3QgJiYgZWxlbWVudC5tdWx0aXBsZSkgdGFyZ2V0LnZhbHVlID0gQXJyYXkuZnJvbShlbGVtZW50LnNlbGVjdGVkT3B0aW9ucywgb3B0aW9uID0+IG9wdGlvbi52YWx1ZSk7XG4gICAgZWxzZSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LnZhbHVlO1xuICB9O1xuICBjb25zdCBldmVudHMgPSBzZWxlY3QgfHwgKGlucHV0ICYmIFtcImNoZWNrYm94XCIsIFwicmFkaW9cIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSlcbiAgICA/IFtcImNoYW5nZVwiXSA6IFtcImlucHV0XCIsIFwiY29tcG9zaXRpb25zdGFydFwiLCBcImNvbXBvc2l0aW9uZW5kXCJdO1xuICBmb3IgKGNvbnN0IG5hbWUgb2YgZXZlbnRzKSB7XG4gICAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gZWxlbWVudC5yZW1vdmVFdmVudExpc3RlbmVyKG5hbWUsIHVwZGF0ZSkpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBvcHRpb25zQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgbW91bnRzLCByZXRpcmluZywgZGVzdHJveUNoaWxkcmVuLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIERpZmZlcmVudCBhcHBzIGNhbiBzeW5jaHJvbm91c2x5IGNsYWltIHRoZSBzYW1lIHJvb3QgZHVyaW5nIGNvbnN0cnVjdGlvblxuLy8gb3IgdGVhcmRvd24uIE9ubHkgdGhlIGxhdGVzdCBtb3VudCBtYXkgcmVwbGFjZSBpdHMgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gY2xhaW0oY29udGFpbmVyOiBCb3VuZE5vZGUpIHtcbiAgaWYgKHJldGlyaW5nLmluY2x1ZGVzKGNvbnRhaW5lcikpIHJldHVybjtcbiAgaWYgKGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVsZXRlIGNvbnRhaW5lci4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihjb250YWluZXIpO1xuICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cztcbiAgY29uc3QgdG9rZW4gPSB7fTtcbiAgbW91bnRzLnNldChjb250YWluZXIsIHRva2VuKTtcbiAgcmV0dXJuIHRva2VuO1xufVxuXG4vLyBIb29rcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgbGl2ZSBwYXJlbnQgd2hpbGUgY2hpbGRyZW4gcmV0aXJlLlxuLy8gT25seSBjbGVhciB0aGUgRE9NIGlmIHRoZSBzYW1lIG1vdW50IHN0aWxsIG93bnMgaXQgYWZ0ZXIgdGVhcmRvd24uXG5leHBvcnQgZnVuY3Rpb24gY2xlYXIocmVuZGVyZXI6IFRyYW5zcGlsZXIgfCB1bmRlZmluZWQsIGNvbnRhaW5lcjogRWxlbWVudCwgc2lnbmFsPzogQWJvcnRTaWduYWwsIHJlbGVhc2UgPSBmYWxzZSkge1xuICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQoY29udGFpbmVyKTtcbiAgY29uc3Qgb3duZWQgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50ICYmICFzaWduYWw/LmFib3J0ZWQ7XG4gIGlmIChyZWxlYXNlKSBkZXN0cm95SW5zdGFuY2UoY29udGFpbmVyKTtcbiAgaWYgKG93bmVkKCkpIHtcbiAgICBpZiAocmVuZGVyZXIpIHJlbmRlcmVyLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBlbHNlIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXIpO1xuICB9XG4gIGlmIChvd25lZCgpKSB7XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gICAgb3B0aW9uc0NoYW5nZWQoY29udGFpbmVyKTtcbiAgfVxuICByZXR1cm4gb3duZWQoKTtcbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBydW50aW1lRXJyb3IoY2F1c2U6IHVua25vd24sIG1lc3NhZ2UgPSBcIlVua25vd24gZXJyb3JcIikge1xuICBjb25zdCBlcnJvciA9IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogbWVzc2FnZSB9KTtcbiAgZXJyb3IuY2F1c2UgPSBjYXVzZTtcbiAgcmV0dXJuIGVycm9yO1xufVxuXG5mdW5jdGlvbiBkaWFnbm9zdGljKGNhdXNlOiB1bmtub3duLCB0YWc/OiBzdHJpbmcpIHtcbiAgdHJ5IHtcbiAgICBpZiAoY2F1c2UgaW5zdGFuY2VvZiBLYXNwZXJFcnJvcikge1xuICAgICAgLy8gUHJlc2VydmUgaW5uZXIgbG9jYXRpb25zIHdoaWxlIGFubm90YXRpbmcgYSBmcmVzaCBjb3B5IG9mIGFcbiAgICAgIC8vIHNoYXJlZCBlcnJvci4gRm9ybWF0dGluZyBpdHMgYXJndW1lbnRzIHR3aWNlIGNvdWxkIGludm9rZSBnZXR0ZXJzLlxuICAgICAgaWYgKGNhdXNlLmRpcmVjdGl2ZSB8fCAodGFnICYmIGNhdXNlLnRhZ05hbWUpKSByZXR1cm4gY2F1c2U7XG4gICAgICBjb25zdCBjb3B5ID0gbmV3IEthc3BlckVycm9yKGNhdXNlLmNvZGUpO1xuICAgICAgY29weS5saW5lID0gY2F1c2UubGluZTtcbiAgICAgIGNvcHkuY29sID0gY2F1c2UuY29sO1xuICAgICAgY29weS5hcmdzID0gY2F1c2UuYXJncztcbiAgICAgIGNvcHkudGFnTmFtZSA9IGNhdXNlLnRhZ05hbWU7XG4gICAgICBjb3B5Lm1lc3NhZ2UgPSBjYXVzZS5tZXNzYWdlO1xuICAgICAgY29weS5jYXVzZSA9IGNhdXNlO1xuICAgICAgcmV0dXJuIGNvcHk7XG4gICAgfVxuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UsIFN0cmluZygoY2F1c2UgYXMgRXJyb3IpPy5tZXNzYWdlID8/IGNhdXNlKSk7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICB9XG59XG5cbi8vIEZvcm1hdHRpbmcsIG1ldGFkYXRhIGdldHRlcnMgYW5kIGV2ZW4gaW5zdGFuY2VvZiBjYW4gZmFpbCBmb3IgdXNlciB2YWx1ZXMuXG4vLyBLZWVwIHRoZSBvcmlnaW5hbCBjYXVzZSBhbmQgbmV2ZXIgdGhyb3cgYSBkaWFnbm9zdGljIGludG8gdGhlIHdyaXRpbmcgYXBwLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdFcnJvcihjYXVzZTogdW5rbm93biwgaW5zdGFuY2U6IGFueSwgbm9kZTogS05vZGUsIG1vZGU6IHN0cmluZykge1xuICByZXR1cm4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCBlcnIgPSBkaWFnbm9zdGljKGNhdXNlKTtcbiAgICB0cnkge1xuICAgICAgaWYgKGVyci5kaXJlY3RpdmUpIHJldHVybiBlcnI7XG5cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8uJHNvdXJjZTtcbiAgICAgIGVyci5jb21wb25lbnQgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/Lm5hbWU7XG4gICAgICBlcnIuZmlsZSA9IHNvdXJjZT8uZmlsZTtcbiAgICAgIGVyci5saW5lID0gKHNvdXJjZT8ub2Zmc2V0ID8/IDApICsgbm9kZS5saW5lO1xuICAgICAgZXJyLmRpcmVjdGl2ZSA9IG5vZGUudHlwZSA9PT0gXCJhdHRyaWJ1dGVcIiA/IChub2RlIGFzIEF0dHJpYnV0ZSkubmFtZSA6IFwie3sgfX1cIjtcbiAgICAgIGVyci5tZXNzYWdlICs9IGBcXG4gIGF0ICR7ZXJyLmZpbGUgPz8gZXJyLmNvbXBvbmVudCA/PyBcInRlbXBsYXRlXCJ9OiR7ZXJyLmxpbmV9ICgke2Vyci5kaXJlY3RpdmV9KWA7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBtb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgZXJyLmNvZGUgPT09IEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04gJiZcbiAgICAgICAgZGVzY3JpcHRvcihlcnIuYXJncywgXCJuYW1lXCIpPy52YWx1ZTtcbiAgICAgIGlmICh0eXBlb2YgbmFtZSA9PT0gXCJzdHJpbmdcIiAmJiBuYW1lICYmIGluc3RhbmNlKSB7XG4gICAgICAgIC8vIFN1Z2dlc3QgYSBtZXRob2Qgb25lIGluc2VydGlvbiwgZGVsZXRpb24gb3Igc3Vic3RpdHV0aW9uIGF3YXkuXG4gICAgICAgIGNvbnN0IHNpbWlsYXIgPSBPYmplY3Qua2V5cyhpbnN0YW5jZSkuZmluZChrZXkgPT4ge1xuICAgICAgICAgIGlmIChrZXkgPT09IG5hbWUpIHJldHVybiBmYWxzZTtcbiAgICAgICAgICBsZXQgaSA9IDA7XG4gICAgICAgICAgd2hpbGUgKGtleVtpXSA9PT0gbmFtZVtpXSkgaSsrO1xuICAgICAgICAgIHJldHVybiBrZXkuc2xpY2UoaSArIE51bWJlcihrZXkubGVuZ3RoID49IG5hbWUubGVuZ3RoKSkgPT09IG5hbWUuc2xpY2UoaSArIE51bWJlcihuYW1lLmxlbmd0aCA+PSBrZXkubGVuZ3RoKSkgJiZcbiAgICAgICAgICAgIHR5cGVvZiBkZXNjcmlwdG9yKGluc3RhbmNlLCBrZXkpPy52YWx1ZSA9PT0gXCJmdW5jdGlvblwiO1xuICAgICAgICB9KTtcbiAgICAgICAgZXJyLmhpbnQgPSBzaW1pbGFyID8gYERpZCB5b3UgbWVhbiBcIiR7c2ltaWxhcn1cIj9gIDogXCJDaGVjayB0aGUgbWV0aG9kIG5hbWUgYW5kIHRlbXBsYXRlIGltcG9ydHMuXCI7XG4gICAgICAgIGVyci5tZXNzYWdlICs9IFwiXFxuICBcIiArIGVyci5oaW50O1xuICAgICAgfVxuICAgICAgcmV0dXJuIGVycjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpO1xuICAgIH1cbiAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlbGVtZW50RXJyb3IoY2F1c2U6IHVua25vd24sIHRhZzogc3RyaW5nKSB7XG4gIHRyeSB7IHJldHVybiBkaWFnbm9zdGljKGNhdXNlLCB0YWcpLndpdGhUYWcodGFnKTsgfVxuICBjYXRjaCB7IHJldHVybiBydW50aW1lRXJyb3IoY2F1c2UpLndpdGhUYWcodGFnKTsgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcyB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEtOb2RlLCBFbGVtZW50LCBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG50eXBlIEd1YXJkID0gKCkgPT4gUHJvbWlzZTxib29sZWFuPjtcblxuZXhwb3J0IGludGVyZmFjZSBSb3V0ZUNvbmZpZyB7XG4gIHBhdGg6IHN0cmluZztcbiAgY29tcG9uZW50OiBDb21wb25lbnRDbGFzcztcbiAgZ3VhcmQ/OiBHdWFyZDtcbiAgcGFyZW50R3VhcmRzPzogcmVhZG9ubHkgR3VhcmRbXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuOiBLTm9kZVtdLCByZXNvbHZlOiAoc291cmNlOiBzdHJpbmcpID0+IGFueSwgcGFyZW50czogR3VhcmRbXSA9IFtdKTogUm91dGVDb25maWdbXSB7XG4gIGNvbnN0IHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuICBjb25zdCBndWFyZEZvciA9IChhdHRyOiBBdHRyaWJ1dGUpOiBHdWFyZCA9PiB7XG4gICAgY29uc3QgZ3VhcmQgPSByZXNvbHZlKGF0dHIudmFsdWUpO1xuICAgIGlmICh0eXBlb2YgZ3VhcmQgIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBgRXhwZWN0ZWQgYSBmdW5jdGlvbiBmb3IgJHthdHRyLm5hbWV9PVwiJHthdHRyLnZhbHVlfVwiYCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIGd1YXJkO1xuICB9O1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgaWYgKGNoaWxkLnR5cGUgIT09IFwiZWxlbWVudFwiKSBjb250aW51ZTtcbiAgICBjb25zdCBub2RlID0gY2hpbGQgYXMgRWxlbWVudDtcbiAgICBjb25zdCBhdHRyID0gKG5hbWU6IHN0cmluZykgPT4gKG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSkuZmluZChhID0+IGEubmFtZSA9PT0gbmFtZSk7XG4gICAgaWYgKG5vZGUubmFtZSA9PT0gXCJndWFyZFwiKSB7XG4gICAgICBjb25zdCBjaGVjayA9IGF0dHIoXCJAY2hlY2tcIik7XG4gICAgICBpZiAoIWNoZWNrKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8Z3VhcmQ+IHJlcXVpcmVzIEBjaGVjayBhdHRyaWJ1dGUuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCguLi50ZW1wbGF0ZVJvdXRlcyhub2RlLmNoaWxkcmVuLCByZXNvbHZlLCBbLi4ucGFyZW50cywgZ3VhcmRGb3IoY2hlY2spXSkpO1xuICAgIH0gZWxzZSBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlXCIpIHtcbiAgICAgIGNvbnN0IHBhdGggPSBhdHRyKFwiQHBhdGhcIiksIGNvbXBvbmVudCA9IGF0dHIoXCJAY29tcG9uZW50XCIpLCBndWFyZCA9IGF0dHIoXCJAZ3VhcmRcIik7XG4gICAgICBpZiAoIXBhdGggfHwgIWNvbXBvbmVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPHJvdXRlPiByZXF1aXJlcyBAcGF0aCBhbmQgQGNvbXBvbmVudCBhdHRyaWJ1dGVzLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goe1xuICAgICAgICBwYXRoOiBwYXRoLnZhbHVlLCBjb21wb25lbnQ6IHJlc29sdmUoY29tcG9uZW50LnZhbHVlKSxcbiAgICAgICAgcGFyZW50R3VhcmRzOiBndWFyZCA/IHBhcmVudHMgOiBwYXJlbnRzLnNsaWNlKDAsIC0xKSxcbiAgICAgICAgZ3VhcmQ6IGd1YXJkID8gZ3VhcmRGb3IoZ3VhcmQpIDogcGFyZW50c1twYXJlbnRzLmxlbmd0aCAtIDFdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiByb3V0ZXM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBuYXZpZ2F0ZShwYXRoOiBzdHJpbmcpOiB2b2lkIHtcbiAgaGlzdG9yeS5wdXNoU3RhdGUobnVsbCwgXCJcIiwgcGF0aCk7XG4gIHdpbmRvdy5kaXNwYXRjaEV2ZW50KG5ldyBQb3BTdGF0ZUV2ZW50KFwicG9wc3RhdGVcIikpO1xufVxuXG5mdW5jdGlvbiBzZWdtZW50cyhwYXRoOiBzdHJpbmcpIHtcbiAgcmV0dXJuIHBhdGguc3BsaXQoXCIvXCIpLmZpbHRlcihCb29sZWFuKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1hdGNoUGF0aChwYXR0ZXJuOiBzdHJpbmcsIHBhdGhuYW1lOiBzdHJpbmcpOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+IHwgbnVsbCB7XG4gIGlmIChwYXR0ZXJuID09PSBcIipcIikgcmV0dXJuIHt9O1xuICBjb25zdCBwYXR0ZXJuUGFydHMgPSBzZWdtZW50cyhwYXR0ZXJuKTtcbiAgY29uc3QgcGF0aFBhcnRzID0gc2VnbWVudHMocGF0aG5hbWUpO1xuICBpZiAocGF0dGVyblBhcnRzLmxlbmd0aCAhPT0gcGF0aFBhcnRzLmxlbmd0aCkgcmV0dXJuIG51bGw7XG4gIGNvbnN0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9O1xuICBmb3IgKGxldCBpID0gMDsgaSA8IHBhdHRlcm5QYXJ0cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHBhcnQgPSBwYXR0ZXJuUGFydHNbaV07XG4gICAgaWYgKHBhcnRbMF0gPT09IFwiOlwiKSBwYXJhbXNbcGFydC5zbGljZSgxKV0gPSBwYXRoUGFydHNbaV07XG4gICAgZWxzZSBpZiAocGFydCAhPT0gcGF0aFBhcnRzW2ldKSByZXR1cm4gbnVsbDtcbiAgfVxuICByZXR1cm4gcGFyYW1zO1xufVxuXG4vLyBTdGFsbGVkIGd1YXJkcyBtYXkgb3V0bGl2ZSB0aGUgcm91dGVyLiBPbmx5IHRoaXMgZGV0YWNoZWQgdmlzaXQgc2hvdWxkXG4vLyByZW1haW4gcmVhY2hhYmxlIGZyb20gYSBndWFyZCdzIHByb21pc2UgYWZ0ZXIgY2FuY2VsbGF0aW9uLlxuY2xhc3MgVmlzaXQge1xuICBwcml2YXRlIHJvdXRlPzogUm91dGVDb25maWc7XG4gIHByaXZhdGUgcGFyZW50cz86IHJlYWRvbmx5IEd1YXJkW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSByb3V0ZXI6IFJvdXRlciwgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10pIHt9XG5cbiAgY2FuY2VsKCkge1xuICAgIHRoaXMucm91dGVyID0gdGhpcy5yb3V0ZXMgPSB0aGlzLnJvdXRlID0gdGhpcy5wYXJlbnRzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgZm9sbG93KCkge1xuICAgIGNvbnN0IGN1cnJlbnQgPSAoKSA9PiAhIXRoaXMucm91dGVyICYmICF0aGlzLnJvdXRlci4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBwYXRobmFtZSA9IHdpbmRvdy5sb2NhdGlvbi5wYXRobmFtZTtcbiAgICAgIGxldCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz47XG4gICAgICB0aGlzLnJvdXRlID0gdGhpcy5yb3V0ZXMuZmluZChyb3V0ZSA9PiAocGFyYW1zID0gbWF0Y2hQYXRoKHJvdXRlLnBhdGgsIHBhdGhuYW1lKSkpO1xuICAgICAgaWYgKCF0aGlzLnJvdXRlIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIHRoaXMucGFyZW50cyA9IHRoaXMucm91dGUucGFyZW50R3VhcmRzO1xuICAgICAgaWYgKCFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgKHRoaXMucGFyZW50cz8ubGVuZ3RoID8/IDApOyBpKyspIHtcbiAgICAgICAgLy8gS2VlcCB0aGUgZ3VhcmQgaXRzZWxmIG91dCBvZiB0aGUgc3VzcGVuZGVkIGZyYW1lLCB0b28uXG4gICAgICAgIGlmICghYXdhaXQgUmVmbGVjdC5hcHBseSh0aGlzLnBhcmVudHNbaV0sIHVuZGVmaW5lZCwgW10pIHx8ICFjdXJyZW50KCkpIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnJvdXRlPy5ndWFyZCAmJiAhYXdhaXQgdGhpcy5yb3V0ZS5ndWFyZCgpKSByZXR1cm47XG4gICAgICBpZiAoY3VycmVudCgpICYmIHRoaXMucm91dGVyLnJlZikge1xuICAgICAgICB0aGlzLnJvdXRlci50cmFuc3BpbGVyPy5tb3VudENvbXBvbmVudCh0aGlzLnJvdXRlLmNvbXBvbmVudCwgdGhpcy5yb3V0ZXIucmVmIGFzIEhUTUxFbGVtZW50LCBwYXJhbXMsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAoY3VycmVudCgpKSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgdGhpcy5yb3V0ZXIpO1xuICAgIH0gZmluYWxseSB7IHRoaXMuY2FuY2VsKCk7IH1cbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUm91dGVyIGV4dGVuZHMgQ29tcG9uZW50IHtcbiAgcHJpdmF0ZSBuYXZpZ2F0aW9uPzogVmlzaXQ7XG4gIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG5cbiAgc2V0Um91dGVzKHJvdXRlczogUm91dGVDb25maWdbXSk6IHZvaWQge1xuICAgIHRoaXMucm91dGVzID0gcm91dGVzO1xuICB9XG5cbiAgb25Nb3VudCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHNpZ25hbCB9ID0gdGhpcy4kYWJvcnRDb250cm9sbGVyO1xuICAgIGlmIChzaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNhbmNlbCA9ICgpID0+IHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gICAgY29uc3QgZ28gPSAoKSA9PiB7XG4gICAgICBjYW5jZWwoKTtcbiAgICAgIC8vIENsYWltIHRoZSB2aXNpdCBiZWZvcmUgYW55IHJvdXRlIGdldHRlciBjYW4gcmVkaXJlY3QuXG4gICAgICB0aGlzLm5hdmlnYXRpb24gPSBuZXcgVmlzaXQodGhpcywgdGhpcy5yb3V0ZXMpO1xuICAgICAgdm9pZCB0aGlzLm5hdmlnYXRpb24uZm9sbG93KCk7XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcihcInBvcHN0YXRlXCIsIGdvLCB7IHNpZ25hbDogc2lnbmFsIH0pO1xuICAgIHNpZ25hbC5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgY2FuY2VsLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgZ28oKTtcbiAgfVxuXG4gIG9uRGVzdHJveSgpIHtcbiAgICB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyB2YWx1ZUNoYW5nZWQsIGNvbnRyb2xWYWx1ZSwgd2F0Y2hDb250cm9sIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcblxuZnVuY3Rpb24gc2V0KGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBrZXk6IHN0cmluZywgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgaWYgKHZhbHVlID09IG51bGwpIEVsZW1lbnQucHJvdG90eXBlLnJlbW92ZUF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSk7XG4gIGVsc2UgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5LCB2YWx1ZSk7XG59XG5cbi8vIEEgd3JpdGVyIGJlbG9uZ3MgdG8gb25lIG1vdW50ZWQgYXR0cmlidXRlLiBLZWVwIHRoZSBvcmlnaW5hbCBtYXJrdXBcbi8vIHNlcGFyYXRlIGZyb20gdGhlIHByZXZpb3VzIGR5bmFtaWMgb3V0cHV0IHNvIHVwZGF0ZXMgY2Fubm90IGFjY3VtdWxhdGUuXG5leHBvcnQgZnVuY3Rpb24gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQ6IEhUTUxFbGVtZW50LCBuYW1lOiBzdHJpbmcsIG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYmFzZXMgPSBuYW1lID09PSBcImF0dHJcIiA/IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmcgfCBudWxsPigpIDogdW5kZWZpbmVkO1xuICBjb25zdCBzdHlsZSA9IG5hbWUgPT09IFwic3R5bGVcIiA/IEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIG5hbWUpIDogbnVsbDtcbiAgLy8gQSBtaXNzaW5nIG92ZXJyaWRlIHJlbGVhc2VzIHRoZSBzZWxlY3Rpb24uIEFuIGV4cGxpY2l0IG51bGxpc2hcbiAgLy8gdmFsdWUgc3RpbGwgY29udHJvbHMgdGhlIHNlbGVjdCBhbmQgdGFyZ2V0cyB0aGUgZW1wdHkgc3RyaW5nLlxuICBsZXQgc2VsZWN0ZWQ6IHVua25vd247XG4gIGlmICgobmFtZSA9PT0gXCJ2YWx1ZVwiIHx8IGJhc2VzKSAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICB3YXRjaENvbnRyb2woZWxlbWVudCwgKCkgPT4ge1xuICAgICAgaWYgKHNlbGVjdGVkICE9IG51bGwpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfSwgISFiYXNlcyk7XG4gIH1cblxuICBmdW5jdGlvbiB3cml0ZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24sIGJhc2U/OiBzdHJpbmcgfCBudWxsKSB7XG4gICAgaWYgKHZhbHVlID09PSBmYWxzZSkgdmFsdWUgPSBrZXkuc3RhcnRzV2l0aChcImFyaWEtXCIpID8gXCJmYWxzZVwiIDogbnVsbDtcbiAgICBpZiAoa2V5ID09PSBcInN0eWxlXCIpIHtcbiAgICAgIGlmICh2YWx1ZSA9PSBudWxsKSB2YWx1ZSA9IGJhc2U7XG4gICAgICBlbHNlIGlmICh0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIpIHtcbiAgICAgICAgc2V0KGVsZW1lbnQsIGtleSwgYmFzZSk7XG4gICAgICAgIGNvbnN0IGRlY2xhcmF0aW9uID0gUmVmbGVjdC5nZXQoSFRNTEVsZW1lbnQucHJvdG90eXBlLCBcInN0eWxlXCIsIGVsZW1lbnQpO1xuICAgICAgICBmb3IgKGNvbnN0IFtwcm9wZXJ0eSwgY3NzXSBvZiBPYmplY3QuZW50cmllcyh2YWx1ZSkpIHtcbiAgICAgICAgICBpZiAoY3NzID09IG51bGwgfHwgY3NzID09PSBmYWxzZSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgcHJvcCA9IHByb3BlcnR5LnN0YXJ0c1dpdGgoXCItLVwiKSA/IHByb3BlcnR5IDogcHJvcGVydHkucmVwbGFjZSgvW0EtWl0vZywgYyA9PiBcIi1cIiArIGMudG9Mb3dlckNhc2UoKSk7XG4gICAgICAgICAgZGVjbGFyYXRpb24uc2V0UHJvcGVydHkocHJvcCwgU3RyaW5nKGNzcykpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gZWxzZSBpZiAoYmFzZSkgdmFsdWUgPSBiYXNlICsgXCI7IFwiICsgdmFsdWU7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09IFwiY2xhc3NcIiAmJiBiYXNlKSB7XG4gICAgICB2YWx1ZSA9IHZhbHVlID8gYmFzZSArIFwiIFwiICsgdmFsdWUgOiBiYXNlO1xuICAgIH1cblxuICAgIGlmIChrZXkgPT09IFwiY2hlY2tlZFwiICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50KSBlbGVtZW50LmNoZWNrZWQgPSB2YWx1ZSAhPSBudWxsO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIikge1xuICAgICAgc2VsZWN0ZWQgPSB2YWx1ZSA/PyBcIlwiO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50IHx8IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH1cbiAgICBjb25zdCB0ZXh0ID0gdmFsdWUgPT0gbnVsbCA/IG51bGwgOiBTdHJpbmcodmFsdWUpO1xuICAgIGlmIChFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpICE9PSB0ZXh0KSBzZXQoZWxlbWVudCwga2V5LCB0ZXh0KTtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgfHwga2V5ID09PSBcIm11bHRpcGxlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCBvd25lcik7XG4gIH1cblxuICByZXR1cm4gKHZhbHVlOiB1bmtub3duKSA9PiB7XG4gICAgaWYgKCFiYXNlcykgcmV0dXJuIHdyaXRlKG5hbWUsIHZhbHVlLCBzdHlsZSk7XG4gICAgY29uc3QgYXR0cnMgPSB2YWx1ZSAmJiB0eXBlb2YgdmFsdWUgPT09IFwib2JqZWN0XCIgPyB2YWx1ZSA6IHt9O1xuICAgIGZvciAoY29uc3QgW2tleSwgYmFzZV0gb2YgYmFzZXMpIHtcbiAgICAgIGlmICghZGVzY3JpcHRvcihhdHRycywga2V5KSkge1xuICAgICAgICB3cml0ZShrZXksIGJhc2UpO1xuICAgICAgICBiYXNlcy5kZWxldGUoa2V5KTtcbiAgICAgICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiICYmIGJhc2UgPT0gbnVsbCkge1xuICAgICAgICAgIHNlbGVjdGVkID0gbnVsbDtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGVsZW1lbnQudmFsdWUgPSBlbGVtZW50LmRlZmF1bHRWYWx1ZTtcbiAgICAgICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPSAtMTtcbiAgICAgICAgICAgIGZvciAoY29uc3Qgb3B0aW9uIG9mIEFycmF5LmZyb20oZWxlbWVudC5vcHRpb25zKSkge1xuICAgICAgICAgICAgICBpZiAob3B0aW9uLmRlZmF1bHRTZWxlY3RlZCB8fCAoIWVsZW1lbnQubXVsdGlwbGUgJiYgZWxlbWVudC5zaXplIDw9IDEgJiZcbiAgICAgICAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA8IDAgJiYgIW9wdGlvbi5kaXNhYmxlZCAmJiAhb3B0aW9uLmNsb3Nlc3QoXCJvcHRncm91cFtkaXNhYmxlZF1cIikpKSB7XG4gICAgICAgICAgICAgICAgb3B0aW9uLnNlbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICBmb3IgKGNvbnN0IFtrZXksIG5leHRdIG9mIE9iamVjdC5lbnRyaWVzKGF0dHJzKSkge1xuICAgICAgaWYgKC9eb24vaS50ZXN0KGtleSkpIGNvbnRpbnVlO1xuICAgICAgaWYgKCFiYXNlcy5oYXMoa2V5KSkgYmFzZXMuc2V0KGtleSwgRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSk7XG4gICAgICB3cml0ZShrZXksIG5leHQsIGJhc2VzLmdldChrZXkpKTtcbiAgICB9XG4gIH07XG59XG4iLCJpbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgYmluZGluZ3NGb3IsIHBhcmVudE5vZGUsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlLCB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IHdlYWssIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHR5cGUgeyBSZXVzZU93bmVyIH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgbmV4dFRpY2sgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXJzZUNvbXBvbmVudChjbHM6IENvbXBvbmVudENsYXNzKSB7XG4gIHJldHVybiBuZXcgVGVtcGxhdGVQYXJzZXIoKS5wYXJzZSgoY2xzIGFzIHR5cGVvZiBDb21wb25lbnQpLnRlbXBsYXRlID8/IFwiXCIpO1xufVxuXG50eXBlIEVudHJ5ID0gQ29tcG9uZW50UmVnaXN0cnlbc3RyaW5nXTtcbnR5cGUgRmluaXNoID0gKGNsczogQ29tcG9uZW50Q2xhc3MgfCB1bmRlZmluZWQsIGZhaWx1cmU6IHVua25vd24sIHNpbGVudDogYm9vbGVhbikgPT4gdm9pZDtcbmNvbnN0IHBlbmRpbmcgPSBuZXcgV2Vha01hcDxFbnRyeSwgQXR0ZW1wdD4oKTtcblxuLy8gQSBoYW5kbGVyIGNhbiByZXdyaXRlIHRoZSBzYW1lIGxpc3QgYWZ0ZXIgZXZlcnkgcmVqZWN0aW9uLiBDb3VudCBhdHRlbXB0c1xuLy8gcmF0aGVyIHRoYW4gaG9zdHMsIGlzb2xhdGluZyBkaWZmZXJlbnQgYXBwcyBhbmQgZGlmZmVyZW50IGltcG9ydHMuIFN0b3Bcbi8vIGZlZWRpbmcgYSBsb29wIGZvciB0aGlzIHR1cm4gYnV0IGtlZXAgZWFjaCByb3cgZWxpZ2libGUgZm9yIGEgbGF0ZXIgcmV0cnkuXG5jb25zdCBmYWlsdXJlcyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBXZWFrTWFwPG9iamVjdCwgU2V0PEF0dGVtcHQ+Pj4oKTtcbmZ1bmN0aW9uIHJlcGVhdGVkKGVudHJ5OiBFbnRyeSwgb3duZXI6IG9iamVjdCwgYXR0ZW1wdDogQXR0ZW1wdCkge1xuICBsZXQgYXBwcyA9IGZhaWx1cmVzLmdldChlbnRyeSk7XG4gIGlmICghYXBwcykge1xuICAgIGZhaWx1cmVzLnNldChlbnRyeSwgYXBwcyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHNldFRpbWVvdXQoKCkgPT4gZmFpbHVyZXMuZGVsZXRlKGVudHJ5KSk7XG4gIH1cbiAgbGV0IGF0dGVtcHRzID0gYXBwcy5nZXQob3duZXIpO1xuICBpZiAoIWF0dGVtcHRzKSBhcHBzLnNldChvd25lciwgYXR0ZW1wdHMgPSBuZXcgU2V0KCkpO1xuICByZXR1cm4gYXR0ZW1wdHMuYWRkKGF0dGVtcHQpLnNpemUgPiAxMDA7XG59XG5cbi8vIEEgcGVuZGluZyBpbXBvcnQgYmVsb25ncyB0byB0aGUgcmVnaXN0cnkgZW50cnkuIERldGFjaGVkIGhvc3RzIHVuc3Vic2NyaWJlXG4vLyBpbW1lZGlhdGVseSwgZXZlbiB3aGVuIHRoZSBsb2FkZXIgbmV2ZXIgc2V0dGxlcy5cbmNsYXNzIEF0dGVtcHQgZXh0ZW5kcyBNYXA8RmluaXNoLCBUcmFuc3BpbGVyPiB7XG4gIC8vIE9ubHkgbGl2ZSByZWdpc3RyeSBlbnRyaWVzIG9yIGhvc3RzIGtlZXAgdGhlIHN1YnNjcmliZXIgbWFwIHJlYWNoYWJsZS5cbiAgLy8gS2VlcCB0aGUgc3VzcGVuZGVkIGZyYW1lIHNlcGFyYXRlIGZyb20gdGhlIGhvc3QgYW5kIGl0cyByZW5kZXIgY2xvc3VyZS5cbiAgc3RhdGljIGFzeW5jIGxvYWQoZW50cnk6IEVudHJ5KSB7XG4gICAgbGV0IGNsczogQ29tcG9uZW50Q2xhc3MsIGZhaWx1cmU6IHVua25vd247XG4gICAgLy8gVGhlIHB1YmxpYyByZWdpc3RyeSBjYW4gZHJvcCBpdHMgbGFzdCByZWZlcmVuY2Ugd2hpbGUgdGhlIGltcG9ydCBpcyBwZW5kaW5nLlxuICAgIGNvbnN0IHJlZiA9IHdlYWsoZW50cnkpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXF1ZXN0ID0gKGVudHJ5LmNvbXBvbmVudCBhcyAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPikoKTtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gdW5kZWZpbmVkO1xuICAgICAgY29uc3QgbG9hZGVkID0gYXdhaXQgcmVxdWVzdDtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICBlbnRyeS5ub2RlcyA9IHBhcnNlQ29tcG9uZW50KGxvYWRlZCk7XG4gICAgICBlbnRyeS5jb21wb25lbnQgPSBsb2FkZWQ7XG4gICAgICBkZWxldGUgZW50cnkubGF6eTtcbiAgICAgIGNscyA9IGxvYWRlZDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgdGhyb3cgbXVzdCBzdGlsbCBsZXQgdGhlIHBhcmVudCBmaW5pc2ggbW91bnRpbmcgZmlyc3QuXG4gICAgICBhd2FpdCB1bmRlZmluZWQ7XG4gICAgICBmYWlsdXJlID0gZXJyb3I7XG4gICAgfVxuICAgIC8vIEEgaGFuZGxlciBjYW4gbm93IHN0YXJ0IGEgbmV3IGF0dGVtcHQgd2l0aCBhIGZyZXNoIHNldCBvZiBob3N0cy5cbiAgICBjb25zdCBob3N0cyA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgICBwZW5kaW5nLmRlbGV0ZShlbnRyeSk7XG4gICAgZm9yIChjb25zdCBbZmluaXNoLCBvd25lcl0gb2YgaG9zdHMpIGZpbmlzaChjbHMsIGZhaWx1cmUsICFjbHMgJiYgcmVwZWF0ZWQoZW50cnksIG93bmVyLCBob3N0cykpO1xuICAgIGhvc3RzLmNsZWFyKCk7XG4gIH1cbn1cblxuLy8gQSBmYWxsYmFjayBhbmQgaXRzIHJlcGxhY2VtZW50IHNoYXJlIG9uZSBob3N0LCBidXQgb25seSB0aGUgcmVzb2x2ZWRcbi8vIGNvbXBvbmVudCBjYW4gaW52YWxpZGF0ZSB0aGUgb3duaW5nIHJvdyBvbiBhIGZhaWxlZCBtb3VudC5cbmV4cG9ydCBmdW5jdGlvbiBtb3VudExhenkoXG4gIG93bmVyOiBUcmFuc3BpbGVyLCBlbGVtZW50OiBIVE1MRWxlbWVudCAmIEJvdW5kTm9kZSwgZW50cnk6IEVudHJ5LCBzY29wZTogU2NvcGUsXG4gIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCxcbiAgcmVuZGVyOiAoY2xzOiBDb21wb25lbnRDbGFzcywgZmFsbGJhY2s6IGJvb2xlYW4sIGF0dGFjaGVkOiAoKSA9PiBib29sZWFuKSA9PiB2b2lkXG4pIHtcbiAgY29uc3QgYXR0YWNoZWQgPSAoKSA9PiB7XG4gICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsICYmIHBhcmVudE5vZGUoZWxlbWVudCkpIHJldHVybiB0cnVlO1xuICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfTtcbiAgaWYgKGVudHJ5LmZhbGxiYWNrKSByZW5kZXIoZW50cnkuZmFsbGJhY2ssIHRydWUsIGF0dGFjaGVkKTtcbiAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG5cbiAgLy8gQSBxdWV1ZWQgc3RydWN0dXJhbCB1cGRhdGUgY2FuIHJldGlyZSB0aGlzIGhvc3Qgb3IgcmVwbGFjZSBpdHMgYXJndW1lbnRzLlxuICBjb25zdCBmaW5pc2g6IEZpbmlzaCA9IChjbHMsIGVycm9yLCBzaWxlbnQpID0+IHtcbiAgICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICBjb25zdCBibG9ja2VyID0gYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyO1xuICAgIGlmIChibG9ja2VyKSB7XG4gICAgICAvLyBKb2luIGEgcmV0cnkgYWxyZWFkeSBxdWV1ZWQgYnkgYW5vdGhlciBob3N0LiBPbmNlIHRoZSBsb29wIGxpbWl0XG4gICAgICAvLyB0cmlwcywgd2FpdCBmb3IgdGhhdCB1cGRhdGUgdG8gZmluaXNoIGJlZm9yZSBhbGxvd2luZyBhIG5ldyByZXRyeS5cbiAgICAgIGlmICghY2xzICYmICFzaWxlbnQpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgaWYgKCFibG9ja2VyLmRpc3Bvc2VkKSBuZXh0VGljaygoKSA9PiBmaW5pc2goY2xzLCBlcnJvciwgc2lsZW50KSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmIChjbHMpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGlmICghY2xlYXIob3duZXIsIGVsZW1lbnQsIHVuZGVmaW5lZCwgdHJ1ZSkgfHwgIWF0dGFjaGVkKCkpIHJldHVybjtcbiAgICAgICAgcmVuZGVyKGNscywgZmFsc2UsIGF0dGFjaGVkKTtcbiAgICAgICAgYXR0YWNoZWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgICAgZXJyb3IgPSBjYXVzZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJyYW5jaCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgaWYgKCFzaWxlbnQpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICB9O1xuICBjb25zdCBjdXJyZW50ID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICBjb25zdCBob3N0cyA9IGN1cnJlbnQgPz8gbmV3IEF0dGVtcHQoKTtcbiAgaG9zdHMuc2V0KGZpbmlzaCwgb3duZXIpO1xuICBpZiAoIWN1cnJlbnQpIHtcbiAgICBwZW5kaW5nLnNldChlbnRyeSwgaG9zdHMpO1xuICAgIHZvaWQgQXR0ZW1wdC5sb2FkKGVudHJ5KTtcbiAgfVxuICB0cmFja0VmZmVjdChlbGVtZW50LCBob3N0cy5kZWxldGUuYmluZChob3N0cywgZmluaXNoKSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBpc1BlbmRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IGlzUXVldWVkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXRhY2gsIGRlc3Ryb3lOb2RlcywgbmV4dFNpYmxpbmcsIHRyYWNrRWZmZWN0LCB0eXBlIEJpbmRpbmcsIHR5cGUgQm91bmROb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBTdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgcmVuZGVyIGludG8gYSByYW5nZSBiZXR3ZWVuIGNvbW1lbnRzLCB3aGlsZVxuLy8gb3JkaW5hcnkgY2hpbGRyZW4gcmVuZGVyIGludG8gYSBET00gbm9kZS5cbmV4cG9ydCB0eXBlIFJlbmRlclBhcmVudCA9IE5vZGUgfCBCb3VuZGFyeTtcblxuLy8gTmFtZWQgY29udHJvbHMgY2FuIHNoYWRvdyBhcHBlbmRDaGlsZCBhbmQgaW5zZXJ0QmVmb3JlIG9uIGEgZm9ybS5cbmV4cG9ydCBmdW5jdGlvbiBhcHBlbmQocGFyZW50OiBSZW5kZXJQYXJlbnQsIG5vZGU6IE5vZGUpIHtcbiAgY29uc3QgYm91bmRhcnkgPSBwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeTtcbiAgY29uc3QgdGFyZ2V0ID0gYm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50O1xuICBpZiAodGFyZ2V0KSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbCh0YXJnZXQsIG5vZGUsIGJvdW5kYXJ5ID8gcGFyZW50LmVuZCA6IG51bGwpO1xufVxuXG5leHBvcnQgY2xhc3MgQm91bmRhcnkge1xuICByZWFkb25seSBzdGFydDogQ29tbWVudCAmIEJvdW5kTm9kZTtcbiAgcHJpdmF0ZSByZWZyZXNoPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBjbGVhcmluZyA9IGZhbHNlO1xuICByZWFkb25seSBlbmQ6IENvbW1lbnQ7XG5cbiAgZ2V0IGRpc3Bvc2VkKCkgeyByZXR1cm4gdGhpcy5zdGFydC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbDsgfVxuXG4gIC8vIEEgY2hpbGQgbW91bnQgY2FuIHRlYXIgZG93biB0aGUgZW50aXJlIHJhbmdlIGJlZm9yZSBzZXR1cCByZXR1cm5zLlxuICAvLyBVc2UgdGhlIG1hcmtlcidzIG5vcm1hbCBiaW5kaW5nIGxpc3QgZm9yIGJvdGggcmVmcmVzaCBhbmQgZGlzcG9zYWwuXG4gIHRyYWNrKHN0b3A6IEJpbmRpbmcpIHtcbiAgICBpZiAodGhpcy5kaXNwb3NlZCkgcmV0dXJuIHN0b3AoKTtcbiAgICB0aGlzLnN0YXJ0LiRrYXNwZXJFbmQgPSB0aGlzLmVuZDtcbiAgICB0aGlzLnJlZnJlc2ggPSBzdG9wLnJ1bjtcbiAgICB0cmFja0VmZmVjdCh0aGlzLnN0YXJ0LCBzdG9wKTtcbiAgfVxuXG4gIC8vIEEgc3RydWN0dXJhbCB1cGRhdGUgbWF5IHN0aWxsIGJlIGluIHRoZSBzaWduYWwgcXVldWUgKGluY2x1ZGluZyBhblxuICAvLyBlYXJsaWVyIHdyaXRlIGluIHRoZSBzYW1lIGJhdGNoKSBvciB3YWl0aW5nIGZvciBpdHMgRE9NIGNvbW1pdC5cbiAgZ2V0IGJsb2NrZXIoKTogQm91bmRhcnkgfCB1bmRlZmluZWQge1xuICAgIC8vIENoaWxkIG1vdW50IGhvb2tzIG5lZWQgYSBjb21wbGV0ZSBmaXJzdCByZW5kZXIsIGV2ZW4gaWYgYW4gb3V0ZXJcbiAgICAvLyB1cGRhdGUgaXMgYWxyZWFkeSB3YWl0aW5nIHRvIHJlcGxhY2UgaXQuXG4gICAgaWYgKHRoaXMuZGlzcG9zZWQgfHwgdGhpcy5jbGVhcmluZykgcmV0dXJuIHRoaXM7XG4gICAgaWYgKHN5bmNNb3VudCkgcmV0dXJuO1xuICAgIGlmIChpc1BlbmRpbmcodGhpcy5vd25lciwgdGhpcykgfHwgaXNRdWV1ZWQodGhpcy5yZWZyZXNoKSkgcmV0dXJuIHRoaXM7XG4gICAgcmV0dXJuIHRoaXMub3V0ZXI/LmJsb2NrZXI7XG4gIH1cblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ6IFJlbmRlclBhcmVudCwgbGFiZWw6IHN0cmluZyA9IFwiYm91bmRhcnlcIiwgcmVhZG9ubHkgb3V0ZXI/OiBCb3VuZGFyeSwgcmVhZG9ubHkgb3duZXI/OiBDb21wb25lbnQpIHtcbiAgICB0aGlzLnN0YXJ0ID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChgJHtsYWJlbH0tc3RhcnRgKTtcbiAgICB0aGlzLmVuZCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LWVuZGApO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuc3RhcnQpO1xuICAgIGFwcGVuZChwYXJlbnQsIHRoaXMuZW5kKTtcbiAgfVxuXG4gIC8vIEhvb2tzIG1heSB3cml0ZSBzaWduYWxzIHJlYWQgYnkgdGhlIHN1YnRyZWUgYmVpbmcgcmVtb3ZlZC4gS2V5ZWRcbiAgLy8gcm93cyB0aGF0IHN1cnZpdmUgd2lsbCBiZSByZWZyZXNoZWQgYWZ0ZXIgdGhlIHJlbW92YWwgcGFzcy5cbiAgcmVtb3ZpbmcocmVtb3ZlOiAoKSA9PiB2b2lkKSB7XG4gICAgdGhpcy5jbGVhcmluZyA9IHRydWU7XG4gICAgdHJ5IHsgcmVtb3ZlKCk7IH0gZmluYWxseSB7IHRoaXMuY2xlYXJpbmcgPSBmYWxzZTsgfVxuICB9XG5cbiAgcHVibGljIGNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMucmVtb3ZpbmcoKCkgPT4ge1xuICAgICAgLy8gQSBkaXNjb25uZWN0ZWRDYWxsYmFjayBjYW4gcmVpbnNlcnQgaXRzZWxmIGJlZm9yZSB0aGUgc2FtZSBtYXJrZXIuXG4gICAgICBjb25zdCBub2RlcyA9IHRoaXMubm9kZXMoKTtcbiAgICAgIGNvbnN0IHBhcmVudCA9IHRoaXMucGFyZW50O1xuICAgICAgZGVzdHJveU5vZGVzKG5vZGVzKTtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZXMpIGRldGFjaChjaGlsZCwgcGFyZW50KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBub2RlcygpOiBOb2RlW10ge1xuICAgIGNvbnN0IHJlc3VsdDogTm9kZVtdID0gW107XG4gICAgbGV0IGN1cnJlbnQgPSB0aGlzLnN0YXJ0Lm5leHRTaWJsaW5nO1xuICAgIHdoaWxlIChjdXJyZW50ICYmIGN1cnJlbnQgIT09IHRoaXMuZW5kKSB7XG4gICAgICByZXN1bHQucHVzaChjdXJyZW50KTtcbiAgICAgIGN1cnJlbnQgPSBuZXh0U2libGluZyhjdXJyZW50KTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHB1YmxpYyBnZXQgcGFyZW50KCk6IE5vZGUgfCBudWxsIHtcbiAgICByZXR1cm4gdGhpcy5zdGFydC5wYXJlbnROb2RlO1xuICB9XG59XG4iLCJpbXBvcnQgeyBzeW5jTW91bnQgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCB7IEJvdW5kYXJ5IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IG5leHRTaWJsaW5nLCBwYXJlbnROb2RlLCBwYXJlbnRNZXRob2RzLCByZW1vdmVOb2RlLCByZWZyZXNoTm9kZSwgcmVmcmVzaENoaWxkcmVuIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5cbnR5cGUgUm93QmluZGluZyA9IHsgcnVuOiAoKSA9PiB2b2lkOyBuZXh0SW5Sb3c/OiBSb3dCaW5kaW5nIH07XG5cbi8vIFRoZSBuZWFyZXN0IHJldXNhYmxlIHJvdyBvciBjb25kaXRpb25hbCBvd25zIHJldHJpZXMgb2YgbGF6eSBkZXNjZW5kYW50cy5cbmV4cG9ydCB0eXBlIFJldXNlT3duZXIgPSB7XG4gIGJvdW5kYXJ5OiBCb3VuZGFyeTtcbiAgZmFpbGVkPzogYm9vbGVhbjtcbiAgLy8gbnVsbCBzdGFydHMgYW4gZW1wdHkgbGlzdC4gQW4gYWJzZW50IGxpc3QgdXNlcyB0aGUgbGl2ZSBET00uXG4gIGZpcnN0PzogUm93QmluZGluZyB8IG51bGw7XG4gIGxhc3Q/OiBSb3dCaW5kaW5nO1xufTtcbmV4cG9ydCB0eXBlIFJvdyA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgY29udGVudDogTm9kZSB8IEJvdW5kYXJ5IH07XG5cbi8vIFBsYWluIHJvd3MgaGF2ZSBhIGZpeGVkIGJpbmRpbmcgb3JkZXIuIExpbmsgdGhlIGV4aXN0aW5nIGRpc3Bvc2VycyBpblxuLy8gdGhhdCBvcmRlciBzbyBhIHJlZnJlc2ggbmVlZHMgbmVpdGhlciBhIERPTSB3YWxrIG5vciBhbm90aGVyIGFycmF5LlxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNrUm93QmluZGluZyhvd25lcjogUmV1c2VPd25lciB8IHVuZGVmaW5lZCwgc3RvcDogUm93QmluZGluZykge1xuICBpZiAob3duZXI/LmZpcnN0ID09PSB1bmRlZmluZWQpIHJldHVybjtcbiAgaWYgKG93bmVyLmxhc3QpIG93bmVyLmxhc3QubmV4dEluUm93ID0gc3RvcDtcbiAgZWxzZSBvd25lci5maXJzdCA9IHN0b3A7XG4gIG93bmVyLmxhc3QgPSBzdG9wO1xufVxuXG4vLyBOZXN0ZWQgc3RydWN0dXJlcyBhbmQgY29tcG9uZW50cyBvd24gdGhlaXIgb3duIHJlZnJlc2ggb3JkZXIgYW5kIGxpZmV0aW1lLlxuZXhwb3J0IGZ1bmN0aW9uIHVzZURPTVJlZnJlc2gob3duZXI/OiBSZXVzZU93bmVyKSB7XG4gIGlmIChvd25lcikgb3duZXIuZmlyc3QgPSBvd25lci5sYXN0ID0gdW5kZWZpbmVkO1xufVxuXG4vLyBOYXRpdmUgbW92ZXMgcHJlc2VydmUgbGl2ZSBpbnB1dCBmb2N1cyBhbmQgaWZyYW1lIHN0YXRlIG9uIHJlb3JkZXIuXG5mdW5jdGlvbiBtb3ZlKHBhcmVudDogTm9kZSwgbm9kZTogTm9kZSwgYmVmb3JlOiBOb2RlKSB7XG4gIGNvbnN0IG1vdmVCZWZvcmUgPSBwYXJlbnRNZXRob2RzKHBhcmVudCkubW92ZUJlZm9yZTtcbiAgaWYgKHBhcmVudE5vZGUobm9kZSkgPT09IHBhcmVudCAmJiB0eXBlb2YgbW92ZUJlZm9yZSA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgbW92ZUJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgfSBlbHNlIE5vZGUucHJvdG90eXBlLmluc2VydEJlZm9yZS5jYWxsKHBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbn1cblxuZnVuY3Rpb24gcmVtb3ZlKGNvbnRlbnQ6IFJvd1tcImNvbnRlbnRcIl0pIHtcbiAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgIGNvbnRlbnQuY2xlYXIoKTtcbiAgICBjb250ZW50LnN0YXJ0LnJlbW92ZSgpO1xuICAgIGNvbnRlbnQuZW5kLnJlbW92ZSgpO1xuICB9IGVsc2UgcmVtb3ZlTm9kZShjb250ZW50KTtcbn1cblxuLy8gQSBub3JtYWwgcm93IG93bnMgb25lIG5vZGUuIFdyYXBwZXJsZXNzIHJvd3Mgb3duIGEgcmFuZ2UsIGluY2x1ZGluZyBhbnlcbi8vIG1hcmtlcnMgYWRkZWQgYnkgbmVzdGVkIHN0cnVjdHVyYWwgZGlyZWN0aXZlcyBhZnRlciB0aGUgaW5pdGlhbCByZW5kZXIuXG5leHBvcnQgZnVuY3Rpb24gcmVjb25jaWxlKFxuICBib3VuZGFyeTogQm91bmRhcnksXG4gIG1vdW50ZWQ6IE1hcDx1bmtub3duLCBSb3c+LFxuICBwZW5kaW5nOiBNYXA8dW5rbm93biwgU2NvcGU+LFxuICBncm91cGVkOiBib29sZWFuLFxuICByZW5kZXI6IChzY29wZTogU2NvcGUsIHBhcmVudDogQm91bmRhcnksIHJvdzogUm93KSA9PiBOb2RlXG4pIHtcbiAgYm91bmRhcnkucmVtb3ZpbmcoKCkgPT4ge1xuICAgIGZvciAoY29uc3QgW2tleSwgcm93XSBvZiBtb3VudGVkKSB7XG4gICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgIC8vIEEgcmVqZWN0ZWQgbGF6eSBtb3VudCBjYW4gcmVtb3ZlIGEgaG9zdCBiZXR3ZWVuIGxpc3QgdXBkYXRlcy5cbiAgICAgIGlmIChyb3cuZmFpbGVkIHx8ICFwZW5kaW5nLmhhcyhrZXkpIHx8ICghKHJvdy5jb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpICYmICFwYXJlbnROb2RlKHJvdy5jb250ZW50KSkpIHtcbiAgICAgICAgbW91bnRlZC5kZWxldGUoa2V5KTtcbiAgICAgICAgcmVtb3ZlKHJvdy5jb250ZW50KTtcbiAgICAgIH1cbiAgICB9XG4gIH0pO1xuXG4gIGxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG4gIGxldCBjdXJzb3I6IE5vZGUgPSBib3VuZGFyeS5zdGFydDtcbiAgZm9yIChjb25zdCBba2V5LCBzY29wZV0gb2YgcGVuZGluZykge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgIGxldCByb3cgPSBtb3VudGVkLmdldChrZXkpO1xuICAgIGNvbnN0IHJldXNlZCA9ICEhcm93O1xuICAgIGlmIChyb3cpIHtcbiAgICAgIE9iamVjdC5hc3NpZ24ocm93LnNjb3BlLnZhbHVlcywgc2NvcGUudmFsdWVzKTtcbiAgICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICAgIGlmIChyb3cuZmlyc3QgIT09IHVuZGVmaW5lZCkge1xuICAgICAgICBmb3IgKGxldCBzdG9wID0gcm93LmZpcnN0OyBzdG9wOyBzdG9wID0gc3RvcC5uZXh0SW5Sb3cpIHN0b3AucnVuKCk7XG4gICAgICB9IGVsc2UgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgcmVmcmVzaENoaWxkcmVuKGNvbnRlbnQuc3RhcnQubmV4dFNpYmxpbmcsIGNvbnRlbnQuZW5kKTtcbiAgICAgIGVsc2UgcmVmcmVzaE5vZGUoY29udGVudCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IGdyb3VwZWQgPyBuZXcgQm91bmRhcnkoYm91bmRhcnksIFwicm93XCIpIDogYm91bmRhcnk7XG4gICAgICB0cnkge1xuICAgICAgICByb3cgPSB7IHNjb3BlOiBzY29wZSwgY29udGVudDogdGFyZ2V0LCBib3VuZGFyeTogYm91bmRhcnksIGZpcnN0OiBncm91cGVkID8gdW5kZWZpbmVkIDogbnVsbCwgbGFzdDogdW5kZWZpbmVkIH07XG4gICAgICAgIGNvbnN0IG5vZGUgPSByZW5kZXIoc2NvcGUsIHRhcmdldCwgcm93KTtcbiAgICAgICAgaWYgKCFncm91cGVkKSByb3cuY29udGVudCA9IG5vZGU7XG4gICAgICAgIG1vdW50ZWQuc2V0KGtleSwgcm93KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChncm91cGVkKSByZW1vdmUodGFyZ2V0KTtcbiAgICAgICAgaWYgKHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIC8vIEEgZmFpbGVkIHJldHJ5IG11c3Qgbm90IHN0cmFuZCBsYXRlciByb3dzIHdpdGggc3RhbGUgc2NvcGVzLlxuICAgICAgICBmYWlsdXJlID8/PSB7IGVycm9yOiBlcnJvciB9O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG5cbiAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgY29uc3QgYmVmb3JlID0gbmV4dFNpYmxpbmcoY3Vyc29yKTtcbiAgICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50LnN0YXJ0KSB7XG4gICAgICAgIGZvciAoY29uc3Qgbm9kZSBvZiBbY29udGVudC5zdGFydCwgLi4uY29udGVudC5ub2RlcygpLCBjb250ZW50LmVuZF0pIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgbm9kZSwgYmVmb3JlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgY3Vyc29yID0gY29udGVudC5lbmQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE9uZSBkaXNwbGFjZWQgcm93IG1heSBwcmVjZWRlIGFuIG90aGVyd2lzZSBjb3JyZWN0bHkgb3JkZXJlZCBydW4uXG4gICAgICAvLyBMZWF2ZSB0aGUgcnVuIGluIHBsYWNlIGFuZCBtb3ZlIHRoYXQgcm93IHdoZW4gaXRzIGtleSBpcyB2aXNpdGVkLlxuICAgICAgLy8gTmV3IHJvd3MgbXVzdCBzdGlsbCBiZSBpbnNlcnRlZCBiZWZvcmUgc3RhYmxlIHNpYmxpbmdzLlxuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudCAmJiAhKHJldXNlZCAmJiBiZWZvcmUgJiYgYmVmb3JlICE9PSBib3VuZGFyeS5lbmQgJiYgbmV4dFNpYmxpbmcoYmVmb3JlKSA9PT0gY29udGVudCkpIHtcbiAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIGNvbnRlbnQsIGJlZm9yZSk7XG4gICAgICB9XG4gICAgICBjdXJzb3IgPSBjb250ZW50O1xuICAgIH1cbiAgfVxuICBpZiAoZmFpbHVyZSkgdGhyb3cgZmFpbHVyZS5lcnJvcjtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgdHlwZSB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuaW1wb3J0IHsgQ2FsbGJhY2tTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgaGFuZGxlRXJyb3IsIG9ic2VydmVSZXN1bHQgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgeyB0cmFja0VmZmVjdCB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gTGl0ZXJhbCBrZXkgbWF0Y2hpbmcgYWxyZWFkeSBjb3ZlcnMgYWxpYXNlcyBzdWNoIGFzIFVwIGFuZCBFc2MuXG5jb25zdCBLRVlfTUFQOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBFc2NhcGU6IFwiZXNjXCIsIEVzYzogXCJlc2NhcGVcIiwgXCIgXCI6IFwic3BhY2VcIiwgU3BhY2ViYXI6IFwic3BhY2VcIixcbiAgQXJyb3dVcDogXCJ1cFwiLCBBcnJvd0Rvd246IFwiZG93blwiLCBBcnJvd0xlZnQ6IFwibGVmdFwiLCBBcnJvd1JpZ2h0OiBcInJpZ2h0XCIsXG4gIERlbGV0ZTogXCJkZWxcIiwgRGVsOiBcImRlbGV0ZVwiLCBJbnNlcnQ6IFwiaW5zXCIsXG4gIFwiLlwiOiBcImRvdFwiLCBcIixcIjogXCJjb21tYVwiLCBcIi9cIjogXCJzbGFzaFwiLCBcIlxcXFxcIjogXCJiYWNrc2xhc2hcIixcbiAgXCIrXCI6IFwicGx1c1wiLCBcIi1cIjogXCJtaW51c1wiLCBcIj1cIjogXCJlcXVhbFwiLFxufTtcblxuY29uc3Qgc3lzdGVtID0gW1wiY3RybFwiLCBcInNoaWZ0XCIsIFwiYWx0XCIsIFwibWV0YVwiXSBhcyBjb25zdDtcblxuLy8gUGFyc2UgbW9kaWZpZXJzIG9uY2UgcGVyIHRlbXBsYXRlIGF0dHJpYnV0ZS4gT25seSB0aGUgcmV0dXJuZWQgbGlzdGVuZXJcbi8vIGluc3RhbGxlciByZWNlaXZlcyBhIGNvbmNyZXRlIG5vZGUsIGl0cyBzY29wZSBhbmQgcmVuZGVyaW5nIGNvbnRleHQuXG5leHBvcnQgZnVuY3Rpb24gZXZlbnRCaW5kaW5nKGF0dHI6IEF0dHJpYnV0ZSkge1xuICBjb25zdCBbbmFtZSwgLi4uZmxhZ3NdID0gYXR0ci5uYW1lLnNsaWNlKDQpLnNwbGl0KFwiLlwiKTtcbiAgLy8gQ29uc3VtZSBrbm93biBmbGFncywgbGVhdmluZyBqdXN0IHRoZSBhY2NlcHRlZCBrZXkgbmFtZXMuXG4gIGNvbnN0IGtleXMgPSBuZXcgU2V0KGZsYWdzLm1hcChtID0+IG0udG9Mb3dlckNhc2UoKSkpO1xuICBjb25zdCBjYXB0dXJlID0ga2V5cy5kZWxldGUoXCJjYXB0dXJlXCIpO1xuICBjb25zdCBvbmNlID0ga2V5cy5kZWxldGUoXCJvbmNlXCIpO1xuICBjb25zdCBwcmV2ZW50ID0ga2V5cy5kZWxldGUoXCJwcmV2ZW50XCIpO1xuICBjb25zdCBzdG9wID0ga2V5cy5kZWxldGUoXCJzdG9wXCIpO1xuICBjb25zdCBwYXNzaXZlID0ga2V5cy5kZWxldGUoXCJwYXNzaXZlXCIpO1xuICBjb25zdCByZXF1aXJlZCA9IHN5c3RlbS5maWx0ZXIobSA9PiBrZXlzLmRlbGV0ZShtKSkubWFwKG0gPT4gYCR7bX1LZXlgIGFzIGNvbnN0KTtcblxuICByZXR1cm4gKGVsZW1lbnQ6IE5vZGUsIGludGVycHJldGVyOiBUZW1wbGF0ZUludGVycHJldGVyLCByZW5kZXJlcjogVHJhbnNwaWxlcikgPT4ge1xuICAgIGNvbnN0IG93bmVyID0gaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgaW5zdGFuY2UgPSBvd25lci5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgY29uc3QgcmVtb3ZlID0gKCkgPT4gTm9kZS5wcm90b3R5cGUucmVtb3ZlRXZlbnRMaXN0ZW5lci5jYWxsKGVsZW1lbnQsIG5hbWUsIGxpc3RlbmVyLCBjYXB0dXJlKTtcblxuICAgIGZ1bmN0aW9uIGxpc3RlbmVyKGV2ZW50OiBFdmVudCAmIFBhcnRpYWw8S2V5Ym9hcmRFdmVudD4pIHtcbiAgICAgIGlmIChrZXlzLnNpemUgJiYgIWtleXMuaGFzKGV2ZW50LmtleT8udG9Mb3dlckNhc2UoKSkgJiYgIWtleXMuaGFzKEtFWV9NQVBbZXZlbnQua2V5XSkpIHJldHVybjtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIHJlcXVpcmVkKSBpZiAoIWV2ZW50W2tleV0pIHJldHVybjtcblxuICAgICAgLy8gTmF0aXZlIG9uY2Ugd291bGQgY29uc3VtZSB0aGUgbGlzdGVuZXIgb24gdGhlIGZpcnN0IHVubWF0Y2hlZCBrZXkuXG4gICAgICAvLyBSZW1vdmUgYmVmb3JlIGRpc3BhdGNoIHNvIGEgc3luY2hyb25vdXMgbmVzdGVkIGV2ZW50IGNhbm5vdCByZS1lbnRlci5cbiAgICAgIGlmIChvbmNlKSByZW1vdmUoKTtcbiAgICAgIGlmIChwcmV2ZW50KSBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKHN0b3ApIGV2ZW50LnN0b3BQcm9wYWdhdGlvbigpO1xuICAgICAgY29uc3QgbGlzdGVuZXJTY29wZSA9IG5ldyBDYWxsYmFja1Njb3BlKG93bmVyKTtcbiAgICAgIGxpc3RlbmVyU2NvcGUudmFsdWVzLiRldmVudCA9IGV2ZW50O1xuICAgICAgY29uc3QgcmVwb3J0ID0gcmVwb3J0RXZlbnQuYmluZChudWxsLCByZW5kZXJlciwgaW5zdGFuY2UsIGF0dHIpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlLCBsaXN0ZW5lclNjb3BlLCB1bmRlZmluZWQsIHJlc3VsdCA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgaW5zdGFuY2UsIHJlcG9ydCkpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcmVwb3J0KGVycm9yKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBlbGVtZW50LmFkZEV2ZW50TGlzdGVuZXIobmFtZSwgbGlzdGVuZXIsIHtcbiAgICAgIGNhcHR1cmU6IGNhcHR1cmUsXG4gICAgICBwYXNzaXZlOiBwYXNzaXZlLFxuICAgICAgc2lnbmFsOiBpbnN0YW5jZT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLFxuICAgIH0pO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHJlbW92ZSk7XG4gIH07XG59XG5cbi8vIEJpbmQgb25seSB0aGUgZGlhZ25vc3RpYyBjb250ZXh0LiBBbiBpbmxpbmVkIGNsb3N1cmUgY2FuIGtlZXAgdGhlXG4vLyBsaXN0ZW5lciAoaW5jbHVkaW5nIGEgcmVtb3ZlZCByb3cgYW5kIGl0cyBET00gbm9kZSkgdW50aWwgc2V0dGxlbWVudC5cbmZ1bmN0aW9uIHJlcG9ydEV2ZW50KHJlbmRlcmVyOiBUcmFuc3BpbGVyLCBpbnN0YW5jZTogQ29tcG9uZW50LCBhdHRyOiBBdHRyaWJ1dGUsIGVycm9yOiB1bmtub3duKSB7XG4gIGhhbmRsZUVycm9yKGJpbmRpbmdFcnJvcihlcnJvciwgaW5zdGFuY2UsIGF0dHIsIHJlbmRlcmVyLm1vZGUpLCBcImV2ZW50XCIsIGluc3RhbmNlKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IGV2ZW50QmluZGluZyB9IGZyb20gXCIuL2V2ZW50c1wiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEVsZW1lbnQsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuY29uc3Qgc3RydWN0dXJhbCA9IFtcIkBpZlwiLCBcIkBlbHNlaWZcIiwgXCJAZWxzZVwiLCBcIkBlYWNoXCJdO1xuY29uc3QgcmVzZXJ2ZWQgPSBbXCJAbGV0XCIsIFwiQGtleVwiLCBcIkByZWZcIiwgXCJAYmluZFwiLCBcIkBzbG90XCJdO1xuXG5jbGFzcyBCaW5kaW5ncyB7XG4gIHN0cnVjdHVyZXM6IEF0dHJpYnV0ZVtdID0gW107XG4gIHByaXZhdGUgc291cmNlOiBBdHRyaWJ1dGVbXTtcbiAgcHJpdmF0ZSBuYW1lczogc3RyaW5nW107XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSB0YWc6IHN0cmluZywgYXR0cmlidXRlczogQXR0cmlidXRlW10pIHtcbiAgICB0aGlzLnNvdXJjZSA9IGF0dHJpYnV0ZXMuc2xpY2UoKTtcbiAgICB0aGlzLm5hbWVzID0gYXR0cmlidXRlcy5tYXAoYXR0ciA9PiB7XG4gICAgICBjb25zdCBuYW1lID0gYXR0ci5uYW1lO1xuICAgICAgaWYgKCFuYW1lLnN0YXJ0c1dpdGgoXCJAXCIpKSB0aGlzLnBsYWluLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAb246XCIpKSB0aGlzLmV2ZW50cy5wdXNoKGV2ZW50QmluZGluZyhhdHRyKSk7XG4gICAgICBlbHNlIGlmIChuYW1lLnN0YXJ0c1dpdGgoXCJAOlwiKSkgdGhpcy5hcmdzLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChzdHJ1Y3R1cmFsLmluY2x1ZGVzKG5hbWUpKSB0aGlzLnN0cnVjdHVyZXMucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKHJlc2VydmVkLmluY2x1ZGVzKG5hbWUpIHx8ICh0YWcgPT09IFwic2xvdFwiICYmIG5hbWUgPT09IFwiQG5hbWVcIikpIHtcbiAgICAgICAgdGhpcy5kaXJlY3RpdmVzW25hbWVdID8/PSBhdHRyO1xuICAgICAgfSBlbHNlIHRoaXMuc2hvcnRoYW5kLnB1c2goYXR0cik7XG4gICAgICByZXR1cm4gbmFtZTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIFRlbXBsYXRlUGFyc2VyIGV4cG9zZXMgbXV0YWJsZSBub2Rlcy4gVmFsdWVzIGNhbiBjaGFuZ2UgaW4gcGxhY2UsIGJ1dFxuICAvLyBjaGFuZ2luZyBhIGRpcmVjdGl2ZSBuYW1lIG9yIHJlcGxhY2luZyBhbiBhdHRyaWJ1dGUgbmVlZHMgYSBuZXcgcGxhbi5cbiAgbWF0Y2hlcyhub2RlOiBFbGVtZW50KSB7XG4gICAgaWYgKG5vZGUubmFtZSAhPT0gdGhpcy50YWcgfHwgdGhpcy5zb3VyY2UubGVuZ3RoICE9PSBub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNvdXJjZS5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc291cmNlW2ldICE9PSBub2RlLmF0dHJpYnV0ZXNbaV0gfHwgdGhpcy5uYW1lc1tpXSAhPT0gdGhpcy5zb3VyY2VbaV0ubmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHBsYWluOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBzaG9ydGhhbmQ6IEF0dHJpYnV0ZVtdID0gW107XG4gIGV2ZW50czogUmV0dXJuVHlwZTx0eXBlb2YgZXZlbnRCaW5kaW5nPltdID0gW107XG4gIGFyZ3M6IEF0dHJpYnV0ZVtdID0gW107XG4gIGRpcmVjdGl2ZXM6IFJlY29yZDxzdHJpbmcsIEF0dHJpYnV0ZT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xufVxuXG5jb25zdCBlbXB0eSA9IG5ldyBCaW5kaW5ncyhcIlwiLCBbXSk7XG5jb25zdCBjYWNoZSA9IG5ldyBXZWFrTWFwPEVsZW1lbnQsIEJpbmRpbmdzPigpO1xuXG4vLyBUZW1wbGF0ZSBub2RlcyBhcmUgc2hhcmVkIGFjcm9zcyByb3dzIGFuZCBpbnN0YW5jZXMuIE9ubHkgY2xhc3NpZnkgc3ludGF4XG4vLyBoZXJlLiBTY29wZXMsIGV4cHJlc3Npb24gcmVzdWx0cyBhbmQgZGlzcG9zZXJzIGJlbG9uZyB0byBpbmRpdmlkdWFsIG1vdW50cy5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5ncyhub2RlOiBFbGVtZW50LCByZW5kZXJlcj86IFRyYW5zcGlsZXIpIHtcbiAgaWYgKCFub2RlLmF0dHJpYnV0ZXMubGVuZ3RoKSByZXR1cm4gZW1wdHk7XG4gIGxldCByZXN1bHQgPSBjYWNoZS5nZXQobm9kZSk7XG4gIGlmICghcmVzdWx0Py5tYXRjaGVzKG5vZGUpKSB7XG4gICAgcmVzdWx0ID0gbmV3IEJpbmRpbmdzKG5vZGUubmFtZSwgbm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKTtcbiAgICBjYWNoZS5zZXQobm9kZSwgcmVzdWx0KTtcbiAgfVxuICBpZiAocmVzdWx0LnN0cnVjdHVyZXMubGVuZ3RoID4gMSAmJiByZW5kZXJlcj8ubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiKSB7XG4gICAgcmVuZGVyZXIuZXJyb3IoS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMsIHt9LCBub2RlLm5hbWUpO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjYXB0dXJlU2xvdHMoY2hpbGRyZW46IEtOb2RlW10pIHtcbiAgY29uc3Qgc2xvdHM6IFJlY29yZDxzdHJpbmcsIEtOb2RlW10+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgc2xvdHMuZGVmYXVsdCA9IFtdO1xuICBmb3IgKGNvbnN0IGNoaWxkIG9mIGNoaWxkcmVuKSB7XG4gICAgY29uc3QgYXR0ciA9IGNoaWxkLnR5cGUgPT09IFwiZWxlbWVudFwiICYmIGJpbmRpbmdzKGNoaWxkIGFzIEVsZW1lbnQpLmRpcmVjdGl2ZXNbXCJAc2xvdFwiXTtcbiAgICBjb25zdCBuYW1lID0gYXR0ciA/IGF0dHIudmFsdWUgOiBcImRlZmF1bHRcIjtcbiAgICAoc2xvdHNbbmFtZV0gPz89IFtdKS5wdXNoKGNoaWxkKTtcbiAgfVxuICByZXR1cm4gc2xvdHM7XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGNsYWltLCBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciwgZWxlbWVudEVycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBtb3VudHMsIGRlc3Ryb3lDaGlsZHJlbiwgYmluZGluZ3NGb3IsIHJlcGxhY2VDaGlsZHJlbiwgZmlyc3RDaGlsZCwgZGV0YWNoLCB0cmFja0VmZmVjdCwgcmVmcmVzaENoaWxkcmVuLCBkZXN0cm95SW5zdGFuY2UsIGRlc3Ryb3lOb2RlLCByZW1vdmVOb2RlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYmluZGluZ0ZhaWxlZCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuaW1wb3J0IHsgUm91dGVyLCBSb3V0ZUNvbmZpZywgdGVtcGxhdGVSb3V0ZXMgfSBmcm9tIFwiLi9yb3V0ZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBMb2NhbFNjb3BlLCBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYXR0cmlidXRlV3JpdGVyIH0gZnJvbSBcIi4vYXR0cmlidXRlc1wiO1xuaW1wb3J0IHsgYmluZENvbnRyb2wsIHNlbGVjdGlvbiwgb3B0aW9uc0NoYW5nZWQsIHN5bmNDb250cm9sLCB2YWx1ZUNoYW5nZWQgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHsgb2JzZXJ2ZSwgcmV0YWluRGVwZW5kZW5jaWVzLCB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IHBhcnNlQ29tcG9uZW50LCBtb3VudExhenkgfSBmcm9tIFwiLi9sYXp5XCI7XG5pbXBvcnQgeyByZWNvbmNpbGUsIHRyYWNrUm93QmluZGluZywgdXNlRE9NUmVmcmVzaCwgdHlwZSBSZXVzZU93bmVyLCB0eXBlIFJvdyB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgeyBhcHBlbmQsIEJvdW5kYXJ5LCB0eXBlIFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBiaW5kaW5ncywgY2FwdHVyZVNsb3RzIH0gZnJvbSBcIi4vdGVtcGxhdGUtYmluZGluZ3NcIjtcbmltcG9ydCB7IHF1ZXVlVXBkYXRlLCBpbk1vdW50LCBzeW5jTW91bnQsIHVwZGF0aW5nLCBpc1BlbmRpbmcgfSBmcm9tIFwiLi9zY2hlZHVsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciwgdHlwZSBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIGluc3RhbmNlU2NvcGUoZW50aXR5OiBvYmplY3QsIHBhcmVudD86IFNjb3BlKSB7XG4gIGNvbnN0IHNjb3BlID0gbmV3IFNjb3BlKHBhcmVudCwgZW50aXR5KTtcbiAgc2NvcGUuY2FsbGVyID0gcGFyZW50O1xuICBzY29wZS5zZXQoXCIkaW5zdGFuY2VcIiwgZW50aXR5KTtcbiAgcmV0dXJuIHNjb3BlO1xufVxuXG5mdW5jdGlvbiBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeTogQm91bmRhcnksIHRhc2s6ICgpID0+IHZvaWQpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBib3VuZGFyeS5vd25lcjtcbiAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQgfHwgYm91bmRhcnkub3V0ZXI/LmJsb2NrZXIpIHJldHVybjtcbiAgICB0YXNrKCk7XG4gICAgaWYgKCFib3VuZGFyeS5kaXNwb3NlZCkgb3B0aW9uc0NoYW5nZWQoYm91bmRhcnkucGFyZW50LCBpbnN0YW5jZSk7XG4gIH0sIGJvdW5kYXJ5KTtcbn1cblxuZnVuY3Rpb24gZGlzcG9zZWQocGFyZW50PzogQm91bmROb2RlIHwgQm91bmRhcnksIG1vdW50Pzogb2JqZWN0KSB7XG4gIHJldHVybiAocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQuZGlzcG9zZWQgOiBwYXJlbnQgJiYgYmluZGluZ3NGb3IocGFyZW50KS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgfHxcbiAgICAobW91bnQgIT09IHVuZGVmaW5lZCAmJiBtb3VudHMuZ2V0KHBhcmVudCkgIT09IG1vdW50KTtcbn1cblxuZnVuY3Rpb24gaW5zZXJ0KHBhcmVudDogUmVuZGVyUGFyZW50LCBjaGlsZDogQm91bmROb2RlLCB0b2tlbj86IG9iamVjdCkge1xuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiByZXBsYWNlIGl0cyBvd24gbW91bnQgYmVmb3JlIHRoZVxuICAvLyBuZXcgY2hpbGQgaGFzIGJlZW4gaW5zZXJ0ZWQgYW5kIGJlY29tZSB2aXNpYmxlIHRvIG5vcm1hbCB0ZWFyZG93bi5cbiAgaWYgKGRpc3Bvc2VkKHBhcmVudCwgdG9rZW4pKSB7XG4gICAgZGVzdHJveU5vZGUoY2hpbGQpO1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuICBhcHBlbmQocGFyZW50LCBjaGlsZCk7XG4gIHJldHVybiBiaW5kaW5nc0ZvcihjaGlsZCkuJGthc3BlckVmZmVjdHMgIT09IG51bGw7XG59XG5cbnR5cGUgSWZFbHNlTm9kZSA9IFtLTm9kZS5FbGVtZW50PFJlbmRlclBhcmVudD4sIEtOb2RlLkF0dHJpYnV0ZSwgS05vZGUuQXR0cmlidXRlP107XG50eXBlIEJyYW5jaCA9IFJldXNlT3duZXIgJiB7IHNjb3BlOiBTY29wZTsgbWF0Y2g6IElmRWxzZU5vZGUgfTtcblxuZXhwb3J0IGNsYXNzIFRyYW5zcGlsZXIgaW1wbGVtZW50cyBLTm9kZS5LTm9kZVZpc2l0b3I8dm9pZCwgUmVuZGVyUGFyZW50PiB7XG4gIHByaXZhdGUgYnJhbmNoPzogUmV1c2VPd25lcjtcbiAgcHJpdmF0ZSBpbnRlcnByZXRlciA9IG5ldyBUZW1wbGF0ZUludGVycHJldGVyKCk7XG4gIHB1YmxpYyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIHB1YmxpYyBtb2RlOiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIiA9IFwiZGV2ZWxvcG1lbnRcIjtcblxuICByZWFkb25seSBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG5cbiAgY29uc3RydWN0b3Iob3B0aW9ucz86IHsgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5OyBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm4gfSkge1xuICAgIHRoaXMub25FcnJvciA9IG9wdGlvbnM/Lm9uRXJyb3I7XG4gICAgdGhpcy5yZWdpc3RyeSA9IHsgcm91dGVyOiB7IGNvbXBvbmVudDogUm91dGVyIH0sIC4uLm9wdGlvbnM/LnJlZ2lzdHJ5IH07XG4gIH1cblxuICAvLyBBbGwgbW91bnQgcGF0aHMsIGluY2x1ZGluZyBkZXYgaG90IHJlcGxhY2VtZW50LCBlbnRlciBoZXJlLiBUaGUgbGV4aWNhbFxuICAvLyBwYXJlbnQgY2FuIGRpZmZlciBmcm9tIHRoZSBhY3RpdmUgc2NvcGUgd2hlbiBhIGxhenkgaW1wb3J0IHJlc29sdmVzLlxuICBwcml2YXRlIHJlbmRlckNvbXBvbmVudEluc3RhbmNlKFxuICAgIGluc3RhbmNlOiBDb21wb25lbnQgJiB7ICRzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+IH0sXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZWxlbWVudDogSFRNTEVsZW1lbnQsXG4gICAgcGFyZW50PzogU2NvcGUsXG4gICAgc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPixcbiAgICBicmFuY2ggPSB0aGlzLmJyYW5jaFxuICApOiB2b2lkIHtcbiAgICBsZXQgcmVuZGVyaW5nID0gZmFsc2UsIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAvLyBBIHBhZ2UgbWF5IG1vdW50IGR1cmluZyBhIGtleWVkIHJvdydzIHJlbmRlci4gT25seSBsZXhpY2FsIGNoaWxkcmVuXG4gICAgLy8gaW5oZXJpdCB0aGF0IHJvdydzIGJsb2NrZXJzIGFuZCBpdHMgc3luY2hyb25vdXMgbW91bnQuXG4gICAgY29uc3QgY3JlYXRlZEluID0gcGFyZW50ICYmIHN5bmNNb3VudDtcbiAgICBjb25zdCByZW5kZXIgPSAoaW5pdGlhbDogYm9vbGVhbikgPT4gdW50cmFja2VkKCgpID0+IHRoaXMucmVuZGVySW4odGhpcy5pbnRlcnByZXRlci5zY29wZSwgcGFyZW50ICYmIGJyYW5jaCwgKCkgPT4ge1xuICAgICAgY29uc3Qgc2lnbmFsID0gaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgICAgaWYgKHJlbmRlcmluZykge1xuICAgICAgICBwZW5kaW5nID0gdHJ1ZTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgcmVuZGVyaW5nID0gdHJ1ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAobGV0IHBhc3MgPSAwOyAhc2lnbmFsPy5hYm9ydGVkOyBwYXNzKyspIHtcbiAgICAgICAgICBpZiAocGFzcyA9PT0gMTAwKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgICAgIGlmICgoIWluaXRpYWwgfHwgcGFzcykgJiYgIWNsZWFyKHRoaXMsIGVsZW1lbnQsIHNpZ25hbCkpIHJldHVybjtcbiAgICAgICAgICAvLyBSZXF1ZXN0cyBmcm9tIG9uRGVzdHJveSBhcmUgc2F0aXNmaWVkIGJ5IHRoZSByZW5kZXIgYWJvdXQgdG8gcnVuLlxuICAgICAgICAgIHBlbmRpbmcgPSBmYWxzZTtcbiAgICAgICAgICBpZiAoc2xvdHMpIGluc3RhbmNlLiRzbG90cyA9IHNsb3RzO1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGluc3RhbmNlLCBwYXJlbnQpO1xuICAgICAgICAgIC8vIEEgc2libGluZyBjYW4gcmVxdWVzdCByZW5kZXIoKSBkdXJpbmcgc2V0dXAuIFNoYXJlIGl0cyBtb3VudFxuICAgICAgICAgIC8vIG9ubHkgd2hpbGUgdGhhdCBvcmlnaW5hbCByZW5kZXIgaXMgc3RpbGwgaW4gcHJvZ3Jlc3MuXG4gICAgICAgICAgY29uc3QgbW91bnQgPSBjcmVhdGVkSW4gJiYgY3JlYXRlZEluID09PSBzeW5jTW91bnQgPyBjcmVhdGVkSW4gOiB1bmRlZmluZWQ7XG4gICAgICAgICAgaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBlbGVtZW50KSwgbW91bnQpO1xuICAgICAgICAgIC8vIEEgbGF6eSBvciBtYW51YWwgcmVuZGVyIGNhbiBjaGFuZ2UgdGhlIHRleHQgb2YgYW4gb3B0aW9uLlxuICAgICAgICAgIGlmICghbW91bnQpIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQpO1xuICAgICAgICAgIGlmIChpbml0aWFsICYmICFwYXNzICYmICFzaWduYWw/LmFib3J0ZWQpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25Nb3VudD8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcgJiYgIXNpZ25hbD8uYWJvcnRlZCAmJiB1cGRhdGluZyAhPT0gaW5zdGFuY2UpIG9ic2VydmVSZXN1bHQoaW5zdGFuY2Uub25SZW5kZXI/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nKSByZXR1cm47XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGlmIChiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVySW5zdGFuY2UgPT09IGluc3RhbmNlKSB7XG4gICAgICAgICAgLy8gVGhlIGNhbGxlciBvd25zIHRoZSBob3N0LiBIb3QgcmVwbGFjZW1lbnQgY2FuIHJldXNlIGl0IGFmdGVyXG4gICAgICAgICAgLy8gYSBmYWlsZWQgZWRpdDsgbWFudWFsIHJlbmRlcigpIGNhbiByZXRyeSB3aXRoIHRoZSBzYW1lIGluc3RhbmNlLlxuICAgICAgICAgIGNsZWFyKHRoaXMsIGVsZW1lbnQsIHVuZGVmaW5lZCwgaW5pdGlhbCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICByZW5kZXJpbmcgPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9KSk7XG4gICAgaW5zdGFuY2UuJHJlbmRlciA9ICgpID0+IHJlbmRlcihmYWxzZSk7XG4gICAgcmVuZGVyKHRydWUpO1xuICB9XG5cbiAgcHVibGljIHJlc29sdmVOb2Rlcyh0YWc6IHN0cmluZyk6IEtOb2RlLktOb2RlW10ge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVt0YWddO1xuICAgIHJldHVybiBlbnRyeS5ub2RlcyA/Pz0gcGFyc2VDb21wb25lbnQoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzKTtcbiAgfVxuXG4gIC8vIEEgbmVhcmVyIGFjY2Vzc29yIG9yIGZpZWxkIG1hc2tzIGFuIGluaGVyaXRlZCBtZXRob2Qgd2l0aG91dCByZWFkaW5nIGl0LlxuICBwcml2YXRlIGJpbmRNZXRob2RzKGVudGl0eTogYW55KTogdm9pZCB7XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQoW1wiY29uc3RydWN0b3JcIl0pO1xuICAgIGZvciAobGV0IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKGVudGl0eSk7IHByb3RvICYmIHByb3RvICE9PSBPYmplY3QucHJvdG90eXBlOyBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihwcm90bykpIHtcbiAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKHByb3RvKSkge1xuICAgICAgICBpZiAoc2Vlbi5oYXMoa2V5KSB8fCBkZXNjcmlwdG9yKGVudGl0eSwga2V5KSkgY29udGludWU7XG4gICAgICAgIHNlZW4uYWRkKGtleSk7XG4gICAgICAgIGNvbnN0IHZhbHVlID0gIWRlc2NyaXB0b3IocHJvdG8sIGtleSk/LmdldCAmJiBlbnRpdHlba2V5XTtcbiAgICAgICAgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gXCJmdW5jdGlvblwiKSBlbnRpdHlba2V5XSA9IHZhbHVlLmJpbmQoZW50aXR5KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBDYXB0dXJlIHNjb3BlIGFuZCBicmFuY2ggZm9yIHF1ZXVlZCBlZmZlY3RzIGFuZCBkaXJlY3Qga2V5ZWQgcmVmcmVzaGVzLlxuICAvLyBQYXNzaW5nIGEgdGVtcGxhdGUgbm9kZSBpbnN0YWxscyBhbiBlZmZlY3Qgd2l0aCBzb3VyY2UgZGlhZ25vc3RpY3MuXG4gIHByaXZhdGUgYmluZGluZyhub2RlOiBLTm9kZS5LTm9kZSB8IHVuZGVmaW5lZCwgZm46ICgpID0+IHZvaWQpOiAoKSA9PiB2b2lkIHtcbiAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgbW91bnQgPSBzeW5jTW91bnQ7XG4gICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgY29uc3QgcmVmcmVzaCA9ICgpOiB2b2lkID0+IHtcbiAgICAgIC8vIEEgaG9vayBpbiBhbm90aGVyIG1vdW50IG1heSB3cml0ZSBvbmUgb2Ygb3VyIHNpZ25hbHMuIFByZXNlcnZlXG4gICAgICAvLyB0aGlzIGJpbmRpbmcncyBxdWV1ZWQgdXBkYXRlIG9yZGVyIGFuZCBpdHMgb3duIGVycm9yIGhhbmRsaW5nLlxuICAgICAgaWYgKHN5bmNNb3VudCAmJiBzeW5jTW91bnQgIT09IG1vdW50KSByZXR1cm4gaW5Nb3VudChyZWZyZXNoLCBudWxsKTtcbiAgICAgIGlmIChub2RlICYmIGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcikgcmV0dXJuIHJldGFpbkRlcGVuZGVuY2llcygpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCBmbik7XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgZXJyb3IgPSBub2RlID8gYmluZGluZ0Vycm9yKGNhdXNlLCBpbnN0YW5jZSwgbm9kZSwgdGhpcy5tb2RlKSA6IGNhdXNlO1xuICAgICAgICBpZiAobm9kZSAmJiBzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGNhdXNlKTtcbiAgICAgICAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSkpO1xuICAgICAgfVxuICAgIH07XG4gICAgaWYgKCFub2RlKSByZXR1cm4gcmVmcmVzaDtcbiAgICBjb25zdCBzdG9wID0gb2JzZXJ2ZShyZWZyZXNoKTtcbiAgICB0cmFja1Jvd0JpbmRpbmcoYnJhbmNoLCBzdG9wKTtcbiAgICByZXR1cm4gc3RvcDtcbiAgfVxuXG4gIHB1YmxpYyB0cmFuc3BpbGUoXG4gICAgbm9kZXM6IEtOb2RlLktOb2RlW10sXG4gICAgZW50aXR5OiBhbnksXG4gICAgY29udGFpbmVyOiBFbGVtZW50XG4gICk6IE5vZGUge1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICBpZiAoIW1vdW50IHx8ICFjbGVhcih0aGlzLCBjb250YWluZXIpKSByZXR1cm4gY29udGFpbmVyO1xuICAgIGlmIChlbnRpdHkgJiYgdHlwZW9mIGVudGl0eSA9PT0gXCJvYmplY3RcIikgdGhpcy5iaW5kTWV0aG9kcyhlbnRpdHkpO1xuICAgIGNvbnN0IHNjb3BlID0gaW5zdGFuY2VTY29wZShlbnRpdHkpO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCB1bmRlZmluZWQsICgpID0+IGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgY29udGFpbmVyLCBtb3VudCksIG1vdW50KSk7XG4gICAgICBvcHRpb25zQ2hhbmdlZChjb250YWluZXIpO1xuICAgICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKG1vdW50cy5nZXQoY29udGFpbmVyKSA9PT0gbW91bnQpIGNsZWFyKHRoaXMsIGNvbnRhaW5lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIHRoZSBwdWJsaWMgRE9NIHZpc2l0b3Igc2lnbmF0dXJlcy4gSW50ZXJuYWwgdmlzaXRzIGNhbiBhbHNvXG4gIC8vIHRhcmdldCB0aGUgY29tbWVudCByYW5nZSBvZiBhIHN0cnVjdHVyYWwgZGlyZWN0aXZlLlxuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgcGFyZW50KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGR5bmFtaWMgPSBub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIik7XG4gICAgaWYgKGRpc3Bvc2VkKHBhcmVudCkpIHJldHVybjtcbiAgICBjb25zdCB0ZXh0OiBUZXh0ICYgQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUoZHluYW1pYyA/IFwiXCIgOiBub2RlLnZhbHVlKTtcbiAgICBhcHBlbmQocGFyZW50LCB0ZXh0KTtcbiAgICBpZiAoIWR5bmFtaWMgfHwgdGV4dC4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAvLyBTdHJ1Y3R1cmFsIHJlZnJlc2ggbXVzdCByZS1yZWFkIG11dGFibGUgcm93cywgYnV0IHVuY2hhbmdlZCB0ZXh0XG4gICAgICAvLyBuZWVkcyBubyBuZXcgY29tbWl0LiBBbHdheXMgc3VwZXJzZWRlIGFuIGVhcmxpZXIgcGVuZGluZyB3cml0ZS5cbiAgICAgIGlmICh1cGRhdGluZyAmJiB1cGRhdGluZyA9PT0gaW5zdGFuY2UgJiYgdGV4dC5kYXRhID09PSBuZXdWYWx1ZSAmJiAhaXNQZW5kaW5nKGluc3RhbmNlLCB0ZXh0KSkgcmV0dXJuO1xuICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgaWYgKHRleHQuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyICYmIHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICB0ZXh0LmRhdGEgPSBuZXdWYWx1ZTtcbiAgICAgICAgICBvcHRpb25zQ2hhbmdlZCh0ZXh0LnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgfVxuICAgICAgfSwgdGV4dCk7XG4gICAgfSk7XG4gICAgLy8gVGV4dCBjYW5ub3QgaGF2ZSBuYW1lZCBmb3JtIGNvbnRyb2xzIGFuZCBvd25zIG9ubHkgdGhpcyBiaW5kaW5nLlxuICAgIC8vIEV2YWx1YXRpb24gaXRzZWxmIGNhbiB1bm1vdW50IHRoZSB0ZXh0IGJlZm9yZSB0aGUgZGlzcG9zZXIgaXMgcmVhZHkuXG4gICAgaWYgKHRleHQuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHN0b3AoKTtcbiAgICBlbHNlIHRleHQuJGthc3BlckVmZmVjdHMgPSBbc3RvcF07XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZXhwcmVzc2lvbnNbMF1bMV0sICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcmVudCA9IG5ldyBTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgIGxldCBzY29wZSA9IHBhcmVudDtcbiAgICAgIGxldCBtYXRjaDogSWZFbHNlTm9kZSB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBzb3VyY2U6IEtOb2RlLkF0dHJpYnV0ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBkZWNsYXJhdGlvbnMgYXJlIGxvY2FsIHRvIHRoZWlyIG93biBjb25kaXRpb24gYW5kIGJvZHkuXG4gICAgICAgIG1hdGNoID0gZXhwcmVzc2lvbnMuZmluZCgoWywgYXR0ciwgbG9jYWxdKSA9PiB7XG4gICAgICAgICAgc2NvcGUgPSBsb2NhbCA/IG5ldyBMb2NhbFNjb3BlKHBhcmVudCkgOiBwYXJlbnQ7XG4gICAgICAgICAgaWYgKGxvY2FsKSB7XG4gICAgICAgICAgICBzb3VyY2UgPSBsb2NhbDtcbiAgICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShsb2NhbC52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzb3VyY2UgPSBhdHRyO1xuICAgICAgICAgIHJldHVybiBhdHRyLm5hbWUgPT09IFwiQGVsc2VcIiB8fCB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIC8vIEEgZmFpbGVkIGJyYW5jaCBtdXN0IG5vdCBsZWF2ZSBjb250cm9scyBib3VuZCB0byBhIHByZXZpb3VzIGl0ZW0uXG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgICAgdGhyb3cgYmluZGluZ0Vycm9yKGVycm9yLCBib3VuZGFyeS5vd25lciwgc291cmNlLCB0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgY29uc3QgZmlyc3QgPSBib3VuZGFyeS5zdGFydC5uZXh0U2libGluZztcbiAgICAgICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUubWF0Y2ggPT09IG1hdGNoICYmICFhY3RpdmUuZmFpbGVkKSB7XG4gICAgICAgICAgLy8gUmVmcmVzaCBjb25kaXRpb24gYXNzaWdubWVudHMgd2l0aG91dCBsb3NpbmcgdGhlIG1vdW50ZWQgcmVmZXJlbmNlLlxuICAgICAgICAgIHNjb3BlLnNldChcIiRyZWZcIiwgYWN0aXZlLnNjb3BlLnZhbHVlcy4kcmVmKTtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUucGFyZW50ID0gc2NvcGUucGFyZW50O1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5pbml0KHNjb3BlLnZhbHVlcyk7XG4gICAgICAgICAgcmVmcmVzaENoaWxkcmVuKGZpcnN0LCBib3VuZGFyeS5lbmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIGlmICghbWF0Y2ggfHwgYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgYnJhbmNoID0geyBtYXRjaDogbWF0Y2gsIHNjb3BlOiBzY29wZSwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiBtYXRjaFswXS5hY2NlcHQodGhpcywgYm91bmRhcnkpKTtcbiAgICAgICAgICBpZiAoc2NvcGUua2V5ZWQpIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb0VhY2goZWFjaDogS05vZGUuQXR0cmlidXRlLCBub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ6IFJlbmRlclBhcmVudCwga2V5QXR0cj86IEtOb2RlLkF0dHJpYnV0ZSkge1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGNvbnN0IG1vdW50ZWQgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgUm93PigpO1xuXG4gICAgY29uc3QgYnJhbmNoID0geyBib3VuZGFyeTogYm91bmRhcnkgfTtcbiAgICBjb25zdCByZW5kZXIgPSAoc2NvcGU6IFNjb3BlLCB0YXJnZXQ6IEJvdW5kYXJ5LCBvd25lciA9IGJyYW5jaCkgPT5cbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIG93bmVyLCAoKSA9PiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0KSk7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZWFjaCwgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgW25hbWUsIGluZGV4S2V5LCBpdGVyYWJsZV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoZWFjaC52YWx1ZSwgb3JpZ2luYWxTY29wZSwgXCJlYWNoXCIpO1xuICAgICAgICAvLyBCb3RoIGl0ZXJhdG9ycyBhbmQga2V5cyBtYXkgcmVhZCBzaWduYWxzLiBSZXNvbHZlIHRoZW0gdW5kZXJcbiAgICAgICAgLy8gdGhlIGxvb3AgZWZmZWN0IGJlZm9yZSBzY2hlZHVsaW5nIGFueSBET00gY2hhbmdlcy5cbiAgICAgICAgY29uc3QgcGVuZGluZyA9IGtleUF0dHIgJiYgbmV3IE1hcDx1bmtub3duLCBTY29wZT4oKTtcbiAgICAgICAgY29uc3QgaXRlbXM6IHVua25vd25bXSA9IFtdO1xuICAgICAgICBsZXQgaW5kZXggPSAwO1xuICAgICAgICBjb25zdCByb3dTY29wZSA9IChpdGVtOiB1bmtub3duKSA9PiB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSBuZXcgTG9jYWxTY29wZShvcmlnaW5hbFNjb3BlLCB1bmRlZmluZWQsICEha2V5QXR0cik7XG4gICAgICAgICAgc2NvcGUuc2V0KG5hbWUsIGl0ZW0pO1xuICAgICAgICAgIGlmIChpbmRleEtleSkgc2NvcGUuc2V0KGluZGV4S2V5LCBpbmRleCsrKTtcbiAgICAgICAgICByZXR1cm4gc2NvcGU7XG4gICAgICAgIH07XG4gICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVyYWJsZSkge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIGlmIChrZXlBdHRyKSB7XG4gICAgICAgICAgICBjb25zdCBzY29wZSA9IHJvd1Njb3BlKGl0ZW0pO1xuICAgICAgICAgICAgY29uc3Qga2V5ID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGtleUF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBwZW5kaW5nLmhhcyhrZXkpKSB7XG4gICAgICAgICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gRHVwbGljYXRlIGtleSBkZXRlY3RlZCBpbiBAZWFjaDogXCIke2tleX1cIi4gVXNlIHVuaXF1ZSBrZXlzLmApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcGVuZGluZy5zZXQoa2V5LCBzY29wZSk7XG4gICAgICAgICAgfSBlbHNlIGl0ZW1zLnB1c2goaXRlbSk7XG4gICAgICAgIH1cbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBpZiAocGVuZGluZykgcmV0dXJuIHJlY29uY2lsZShib3VuZGFyeSwgbW91bnRlZCwgcGVuZGluZywgbm9kZS5uYW1lID09PSBcInZvaWRcIiB8fCBub2RlLm5hbWUgPT09IFwic2xvdFwiLCByZW5kZXIpO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIGJyZWFrO1xuICAgICAgICAgICAgcmVuZGVyKHJvd1Njb3BlKGl0ZW0pLCBib3VuZGFyeSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgbW91bnRlZD8uY2xlYXIoKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICB9XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaWJsaW5ncyhub2RlczogS05vZGUuS05vZGU8UmVuZGVyUGFyZW50PltdLCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQsIG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpKTogdm9pZCB7XG4gICAgbGV0IGN1cnJlbnQgPSAwO1xuICAgIGNvbnN0IGluaXRpYWxTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG5cbiAgICBjb25zdCBvd25lciA9IGluaXRpYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICB3aGlsZSAoY3VycmVudCA8IG5vZGVzLmxlbmd0aCAmJiAhb3duZXI/LmFib3J0ZWQpIHtcbiAgICAgIGlmIChkaXNwb3NlZChwYXJlbnQsIG1vdW50KSkgYnJlYWs7XG4gICAgICBjb25zdCBub2RlID0gbm9kZXNbY3VycmVudCsrXTtcbiAgICAgIGlmIChub2RlLnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgIGNvbnN0IGVsID0gbm9kZSBhcyBLTm9kZS5FbGVtZW50O1xuXG4gICAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3MoZWwsIHRoaXMpO1xuICAgICAgICBjb25zdCBhdHRyID0gYXR0cnMuc3RydWN0dXJlc1swXTtcbiAgICAgICAgaWYgKGF0dHIgfHwgYXR0cnMuZGlyZWN0aXZlc1tcIkBsZXRcIl0pIHVzZURPTVJlZnJlc2godGhpcy5icmFuY2gpO1xuICAgICAgICBpZiAoYXR0cj8ubmFtZS5zdGFydHNXaXRoKFwiQGVsc2VcIikpIHtcbiAgICAgICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTUlTUExBQ0VEX0NPTkRJVElPTkFMLCB7IG5hbWU6IGF0dHIubmFtZS5zbGljZSgxKSB9LCBlbC5uYW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEBsZXQgYXBwbGllcyB0byB0aGlzIGVsZW1lbnQgYW5kIGxhdGVyIHNpYmxpbmdzLlxuICAgICAgICBjb25zdCAkbGV0ID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBsZXRcIl07XG4gICAgICAgIGlmICgkbGV0KSB7XG4gICAgICAgICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlID0gbmV3IExvY2FsU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICAgICAgaWYgKGluaXRpYWxTY29wZS5rZXllZCkge1xuICAgICAgICAgICAgLy8gQSBkZWNsYXJhdGlvbiBjYW4gcHJlY2VkZSBhIGZyYWdtZW50IG9yIGFuIGVtcHR5IGNvbmRpdGlvbmFsLlxuICAgICAgICAgICAgLy8gS2VlcCBpdHMgcmVmcmVzaCBpbiBkb2N1bWVudCBvcmRlciBiZWZvcmUgYW55IGRlcGVuZGVudCBiaW5kaW5nLlxuICAgICAgICAgICAgY29uc3QgbWFya2VyOiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KFwibGV0XCIpO1xuICAgICAgICAgICAgbWFya2VyLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5iaW5kaW5nKHVuZGVmaW5lZCwgKCkgPT4ge1xuICAgICAgICAgICAgICBjb25zdCBvbGQgPSBzY29wZS52YWx1ZXM7XG4gICAgICAgICAgICAgIHNjb3BlLmluaXQoKTtcbiAgICAgICAgICAgICAgdHJ5IHsgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpOyB9XG4gICAgICAgICAgICAgIGZpbmFsbHkge1xuICAgICAgICAgICAgICAgIC8vIEEgZmFpbGVkIGluaXRpYWxpemVyIG11c3Qgbm90IGV4cG9zZSBhIHNhbWUtbmFtZWQgcGFyZW50XG4gICAgICAgICAgICAgICAgLy8gYmluZGluZyB0byBhbiBpbnB1dC4gUHJlc2VydmUgdGhlIGVsZW1lbnQncyBvd24gcmVmZXJlbmNlLlxuICAgICAgICAgICAgICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKG9sZCkpIHtcbiAgICAgICAgICAgICAgICAgIGlmICghKGtleSBpbiBzY29wZS52YWx1ZXMpKSBzY29wZS5zZXQoa2V5LCBrZXkgPT09IFwiJHJlZlwiID8gb2xkW2tleV0gOiB1bmRlZmluZWQpO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIG1hcmtlciwgbW91bnQpKSBicmVhaztcbiAgICAgICAgICAgIHVudHJhY2tlZCgoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSkpO1xuICAgICAgICAgIH0gZWxzZSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoYXR0cj8ubmFtZSA9PT0gXCJAZWFjaFwiKSB7XG4gICAgICAgICAgdGhpcy5kb0VhY2goYXR0ciwgZWwsIHBhcmVudCwgYXR0cnMuZGlyZWN0aXZlc1tcIkBrZXlcIl0pO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICAgIGlmIChhdHRyKSB7XG4gICAgICAgICAgY29uc3QgZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSA9IFtbZWwsIGF0dHJdXTtcbiAgICAgICAgICB3aGlsZSAobm9kZXNbY3VycmVudF0/LnR5cGUgPT09IFwiZWxlbWVudFwiKSB7XG4gICAgICAgICAgICBjb25zdCBuZXh0ID0gbm9kZXNbY3VycmVudF0gYXMgS05vZGUuRWxlbWVudDtcbiAgICAgICAgICAgIGNvbnN0IHBsYW4gPSBiaW5kaW5ncyhuZXh0LCB0aGlzKTtcbiAgICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHBsYW4uc3RydWN0dXJlc1swXTtcbiAgICAgICAgICAgIGlmICghYnJhbmNoPy5uYW1lLnN0YXJ0c1dpdGgoXCJAZWxzZVwiKSkgYnJlYWs7XG4gICAgICAgICAgICBleHByZXNzaW9ucy5wdXNoKFtuZXh0LCBicmFuY2gsIHBsYW4uZGlyZWN0aXZlc1tcIkBsZXRcIl1dKTtcbiAgICAgICAgICAgIGN1cnJlbnQrKztcbiAgICAgICAgICAgIGlmIChicmFuY2gubmFtZSA9PT0gXCJAZWxzZVwiKSBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy5kb0lmKGV4cHJlc3Npb25zLCBwYXJlbnQpO1xuICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmFjY2VwdCh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBpbml0aWFsU2NvcGU7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUluc3RhbmNlKENsYXNzOiBDb21wb25lbnRDbGFzcywgaG9zdDogTm9kZSwgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4pIHtcbiAgICAvLyBGaWVsZCBpbml0aWFsaXplcnMgY2FuIHN1YnNjcmliZSBiZWZvcmUgdGhlIGNvbnN0cnVjdG9yIHJldHVybnMuXG4gICAgY29uc3Qgb3duZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdW50cmFja2VkKCgpID0+IG5ldyBDbGFzcyh7XG4gICAgICAgIGFyZ3M6IGFyZ3MsIHJlZjogaG9zdCwgdHJhbnNwaWxlcjogdGhpcywgJGFib3J0Q29udHJvbGxlcjogb3duZXIsXG4gICAgICB9KSk7XG4gICAgICB0aGlzLmJpbmRNZXRob2RzKGluc3RhbmNlKTtcbiAgICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoaG9zdCk7XG4gICAgICBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UgPSBpbnN0YW5jZTtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCkgZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBhYm9ydE93bmVyKG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRWxlbWVudChub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiBOb2RlIHwgdW5kZWZpbmVkIHtcbiAgICBsZXQgZWxlbWVudDogSFRNTEVsZW1lbnQ7XG4gICAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCk7XG4gICAgY29uc3QgcmVzdG9yZVNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhub2RlKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiIHx8IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXSB8fCBub2RlLm5hbWUuaW5jbHVkZXMoXCItXCIpKSB1c2VET01SZWZyZXNoKHRoaXMuYnJhbmNoKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwic2xvdFwiKSB7XG4gICAgICAgIC8vIFByb2plY3QgaW4gdGhlIGNhbGxlcidzIGxleGljYWwgc2NvcGUuIFRoZSBzYW1lIGZpbmFsbHkgYmxvY2tcbiAgICAgICAgLy8gcmVzdG9yZXMgb3VyIHNjb3BlIGZvciBzbG90cywgZWxlbWVudHMgYW5kIGNvbXBvbmVudHMuXG4gICAgICAgIGNvbnN0IG5hbWUgPSBhdHRycy5kaXJlY3RpdmVzW1wiQG5hbWVcIl0/LnZhbHVlID8/IFwiZGVmYXVsdFwiO1xuICAgICAgICBjb25zdCBzbG90ID0gcmVzdG9yZVNjb3BlLmdldChcIiRzbG90c1wiKT8uW25hbWVdO1xuICAgICAgICBpZiAoc2xvdCkge1xuICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGUuY2FsbGVyID8/IHJlc3RvcmVTY29wZTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNpYmxpbmdzKHNsb3QsIHBhcmVudCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cblxuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIpIHtcbiAgICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgcGFyZW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBlbGVtZW50ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudChub2RlLm5hbWUpO1xuICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCB8fCBzZWxlY3Rpb24uaGFzKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudCkpIHtcbiAgICAgICAgc2VsZWN0aW9uLmFkZChlbGVtZW50KTtcbiAgICAgIH1cbiAgICAgIHJlc3RvcmVTY29wZS5zZXQoXCIkcmVmXCIsIGVsZW1lbnQpO1xuXG4gICAgICAvLyBDb21wYXJlIGFnYWluc3QgYW4gZW1wdHkgcmVnaXN0cnkgd2l0aG91dCByZWFkaW5nIGEgbGF6eSBjb21wb25lbnQgZ2V0dGVyLlxuICAgICAgY29uc3QgY2FuZGlkYXRlID0gdGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdO1xuICAgICAgaWYgKGNhbmRpZGF0ZSAmJiBjYW5kaWRhdGUgIT09ICh7fSBhcyBDb21wb25lbnRSZWdpc3RyeSlbbm9kZS5uYW1lXSkge1xuICAgICAgICB1c2VET01SZWZyZXNoKHRoaXMuYnJhbmNoKTtcbiAgICAgICAgY29uc3QgYXJnc0F0dHIgPSBhdHRycy5hcmdzO1xuICAgICAgICBjb25zdCBhcmdzID0gdW50cmFja2VkKCgpID0+IHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpO1xuICAgICAgICBjb25zdCBzbG90cyA9IGNhcHR1cmVTbG90cyhub2RlLmNoaWxkcmVuKTtcblxuICAgICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICAgIGlmIChhcmdzQXR0ci5sZW5ndGggJiYgcmVzdG9yZVNjb3BlLmtleWVkKSB7XG4gICAgICAgICAga2V5ZWRBcmdzLnNldChhcmdzLCBmYWxzZSk7XG4gICAgICAgICAgYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkgeyBPYmplY3QuYXNzaWduKGFyZ3MsIHRoaXMuY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzQXR0cikpOyB9XG4gICAgICAgICAgICBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgLy8gS2VlcCB0aGUgaG9zdCBpbiB0aGUgbGlzdCB1bnRpbCByZXRyeSwgYnV0IHJldGlyZSBjb250cm9sc1xuICAgICAgICAgICAgICAvLyBhbmQgaGFuZGxlcnMgYmVmb3JlIHRoZXkgY2FuIHdyaXRlIHRvIHRoZSBwcmV2aW91cyByZWNvcmQuXG4gICAgICAgICAgICAgIGlmICh0aGlzLmJyYW5jaCkgdGhpcy5icmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgICAgICAgICAgIHJlcGxhY2VDaGlsZHJlbihlbGVtZW50KTtcbiAgICAgICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgICAgaWYgKGVudHJ5Py5sYXp5KSB7XG4gICAgICAgICAgY29uc3QgYnJhbmNoID0gdGhpcy5icmFuY2g7XG4gICAgICAgICAgbW91bnRMYXp5KHRoaXMsIGVsZW1lbnQsIGVudHJ5LCByZXN0b3JlU2NvcGUsIGJyYW5jaCwgKGNscywgZmFsbGJhY2ssIGF0dGFjaGVkKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBub2RlcyA9IGZhbGxiYWNrID8gcGFyc2VDb21wb25lbnQoY2xzKSA6IGVudHJ5Lm5vZGVzO1xuICAgICAgICAgICAgY29uc3Qgb3duZXIgPSBmYWxsYmFjayAmJiBicmFuY2ggPyB7IGJvdW5kYXJ5OiBicmFuY2guYm91bmRhcnkgfSA6IGJyYW5jaDtcbiAgICAgICAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShjbHMsIGVsZW1lbnQsIGZhbGxiYWNrID8ge30gOiBhcmdzKTtcbiAgICAgICAgICAgIGlmIChhdHRhY2hlZCgpKSB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cywgb3duZXIpO1xuICAgICAgICAgIH0pO1xuICAgICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGVudHJ5Py5jb21wb25lbnQpIHtcbiAgICAgICAgICBjb25zdCBjb21wb25lbnQgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcywgZWxlbWVudCwgYXJncyk7XG4gICAgICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZXJcIiAmJiBjb21wb25lbnQgaW5zdGFuY2VvZiBSb3V0ZXIpIHtcbiAgICAgICAgICAgIGNvbnN0IHJvdXRlU2NvcGUgPSBuZXcgU2NvcGUocmVzdG9yZVNjb3BlLCBjb21wb25lbnQpO1xuICAgICAgICAgICAgY29tcG9uZW50LnNldFJvdXRlcyh0aGlzLmV4dHJhY3RSb3V0ZXMobm9kZS5jaGlsZHJlbiwgdW5kZWZpbmVkLCByb3V0ZVNjb3BlKSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShjb21wb25lbnQsIHRoaXMucmVzb2x2ZU5vZGVzKG5vZGUubmFtZSksIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiBlbGVtZW50O1xuICAgICAgfVxuXG4gICAgICBmb3IgKGNvbnN0IGxpc3RlbiBvZiBhdHRycy5ldmVudHMpIGxpc3RlbihlbGVtZW50LCB0aGlzLmludGVycHJldGVyLCB0aGlzKTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYXR0ci5hY2NlcHQodGhpcywgZWxlbWVudCk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMuc2hvcnRoYW5kKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgY29uc3QgYm91bmRhcnkgPSB0aGlzLmJyYW5jaD8uYm91bmRhcnk7XG4gICAgICAgIGNvbnN0IHdyaXRlID0gYXR0cmlidXRlV3JpdGVyKGVsZW1lbnQsIGF0dHIubmFtZS5zbGljZSgxKSwgaW5zdGFuY2UpO1xuICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcoYXR0ciwgKCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUpO1xuICAgICAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgICAgICBpZiAoIWRpc3Bvc2VkKGVsZW1lbnQpICYmICFib3VuZGFyeT8uYmxvY2tlcikgd3JpdGUodmFsdWUpO1xuICAgICAgICAgIH0sIHdyaXRlKTtcbiAgICAgICAgfSkpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWluc2VydChwYXJlbnQsIGVsZW1lbnQsIG1vdW50KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCByZWZBdHRyID0gYXR0cnMuZGlyZWN0aXZlc1tcIkByZWZcIl07XG4gICAgICBpZiAocmVmQXR0cikge1xuICAgICAgICBjb25zdCBwcm9wTmFtZSA9IHJlZkF0dHIudmFsdWUudHJpbSgpO1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGlmIChpbnN0YW5jZSkge1xuICAgICAgICAgIGluc3RhbmNlW3Byb3BOYW1lXSA9IGVsZW1lbnQ7XG4gICAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgaWYgKGluc3RhbmNlW3Byb3BOYW1lXSA9PT0gZWxlbWVudCkgaW5zdGFuY2VbcHJvcE5hbWVdID0gdW5kZWZpbmVkO1xuICAgICAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAgICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXN0b3JlU2NvcGUuc2V0KHByb3BOYW1lLCBlbGVtZW50KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBlbGVtZW50KTtcbiAgICAgIGNvbnN0IGJpbmRpbmcgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGJpbmRcIl07XG4gICAgICBpZiAoYmluZGluZykge1xuICAgICAgICBiaW5kQ29udHJvbChlbGVtZW50LCAoKSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYmluZGluZy52YWx1ZSwgdW5kZWZpbmVkLCBcInJlZmVyZW5jZVwiKSwgZm4gPT4gdGhpcy5iaW5kaW5nKGJpbmRpbmcsIGZuKSk7XG4gICAgICB9IGVsc2Ugc3luY0NvbnRyb2woZWxlbWVudCk7XG4gICAgICByZXR1cm4gZWxlbWVudDtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICAvLyBBdHRyaWJ1dGUgYmluZGluZ3MgbWF5IGFscmVhZHkgZXhpc3QgYmVmb3JlIHRoZSBlbGVtZW50IGlzIGluc2VydGVkLlxuICAgICAgaWYgKGVsZW1lbnQpIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICB0aHJvdyBlbGVtZW50RXJyb3IoZSwgbm9kZS5uYW1lKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnczogS05vZGUuQXR0cmlidXRlW10pOiBSZWNvcmQ8c3RyaW5nLCBhbnk+IHtcbiAgICBjb25zdCByZXN1bHQ6IFJlY29yZDxzdHJpbmcsIGFueT4gPSB7fTtcbiAgICBmb3IgKGNvbnN0IGFyZyBvZiBhcmdzKSB7XG4gICAgICBjb25zdCBrZXkgPSBhcmcubmFtZS5zcGxpdChcIjpcIilbMV07XG4gICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgL15vbi9pLnRlc3Qoa2V5KSAmJlxuICAgICAgICAgIC9eXFxzKltcXHckLl0rXFxzKlxcKC4qXFwpXFxzKiQvLnRlc3QoYXJnLnZhbHVlKSAmJiAhYXJnLnZhbHVlLmluY2x1ZGVzKFwiPT5cIikpIHtcbiAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBAOiR7a2V5fT1cIiR7YXJnLnZhbHVlfVwiIHJ1bnMgZHVyaW5nIHJlbmRlci4gUGFzcyBhIGhhbmRsZXIuYCk7XG4gICAgICB9XG4gICAgICByZXN1bHRba2V5XSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhcmcudmFsdWUsIHVuZGVmaW5lZCwgXCJyZWZlcmVuY2VcIik7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICAvLyBUaGUgZGV2ZWxvcG1lbnQgaG90LXJlcGxhY2VtZW50IGVuZ2luZSBkaXNwb3NlcyBhIGhvc3QgaW5kZXBlbmRlbnRseS5cbiAgcHJpdmF0ZSBkZXN0cm95SW5zdGFuY2Uobm9kZTogTm9kZSkgeyBkZXN0cm95SW5zdGFuY2Uobm9kZSk7IH1cblxuICBwdWJsaWMgZGVzdHJveShjb250YWluZXI6IEVsZW1lbnQpOiB2b2lkIHtcbiAgICBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudFJvb3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gPSB7fSkge1xuICAgIGNvbnN0IG5vZGVzID0gdGhpcy5yZXNvbHZlTm9kZXModGFnKTtcbiAgICBjb25zdCBDbGFzcyA9IHRoaXMucmVnaXN0cnlbdGFnXS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3M7XG4gICAgcmV0dXJuIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgdGFnLCBDbGFzcywgYXJncywgbm9kZXMpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Q29tcG9uZW50KENsYXNzOiBDb21wb25lbnRDbGFzcywgY29udGFpbmVyOiBIVE1MRWxlbWVudCwgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge30sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3Qgbm9kZXMgPSBwYXJzZUNvbXBvbmVudChDbGFzcyk7XG4gICAgdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCBcImRpdlwiLCBDbGFzcywgeyBwYXJhbXM6IHBhcmFtcyB9LCBub2RlcywgY3VycmVudCk7XG4gIH1cblxuICBwcml2YXRlIG1vdW50SG9zdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBDbGFzczogQ29tcG9uZW50Q2xhc3MsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+LCBub2RlczogS05vZGUuS05vZGVbXSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pIHtcbiAgICBjb25zdCBob3N0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCh0YWcpO1xuICAgIGNvbnN0IG1vdW50ID0gY2xhaW0oY29udGFpbmVyKTtcbiAgICBpZiAoIW1vdW50KSByZXR1cm47XG4gICAgY29uc3Qgc3RhbGUgPSAoKSA9PiBtb3VudHMuZ2V0KGNvbnRhaW5lcikgIT09IG1vdW50IHx8IChjdXJyZW50ICYmICFjdXJyZW50KCkpO1xuICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5jcmVhdGVJbnN0YW5jZShDbGFzcywgaG9zdCwgYXJncyk7XG4gICAgLy8gQSBjb25zdHJ1Y3RvciBvciBvbkRlc3Ryb3kgaG9vayBjYW4gc3luY2hyb25vdXNseSBuYXZpZ2F0ZSBhZ2Fpbi5cbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHByZXZpb3VzID0gZmlyc3RDaGlsZChjb250YWluZXIpO1xuICAgIHRoaXMuZGVzdHJveShjb250YWluZXIpO1xuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICBpZiAocHJldmlvdXMpIGRldGFjaChwcmV2aW91cywgY29udGFpbmVyKTtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICByZXBsYWNlQ2hpbGRyZW4oY29udGFpbmVyLCBob3N0KTtcbiAgICBpZiAoc3RhbGUoKSkgeyByZW1vdmVOb2RlKGhvc3QpOyByZXR1cm47IH1cbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGhvc3QpO1xuICAgICAgcmV0dXJuIGluc3RhbmNlO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICByZW1vdmVOb2RlKGhvc3QpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGV4dHJhY3RSb3V0ZXMoY2hpbGRyZW46IEtOb2RlLktOb2RlW10sIHBhcmVudEd1YXJkPzogKCkgPT4gUHJvbWlzZTxib29sZWFuPiwgc2NvcGU/OiBTY29wZSk6IFJvdXRlQ29uZmlnW10ge1xuICAgIHJldHVybiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbiwgc291cmNlID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShzb3VyY2UsIHNjb3BlKSwgcGFyZW50R3VhcmQgPyBbcGFyZW50R3VhcmRdIDogW10pO1xuICB9XG5cbiAgcHVibGljIHZpc2l0RG9jdHlwZUtOb2RlKF9ub2RlOiBLTm9kZS5Eb2N0eXBlKTogdm9pZCB7XG4gICAgcmV0dXJuO1xuICAgIC8vIHJldHVybiBkb2N1bWVudC5pbXBsZW1lbnRhdGlvbi5jcmVhdGVEb2N1bWVudFR5cGUoXCJodG1sXCIsIFwiXCIsIFwiXCIpO1xuICB9XG5cbiAgcHVibGljIGVycm9yKGNvZGU6IEtFcnJvckNvZGVUeXBlLCBhcmdzOiBhbnksIHRhZ05hbWU/OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIGFyZ3MgPT09IFwic3RyaW5nXCIpIGFyZ3MgPSB7IG1lc3NhZ2U6IGFyZ3MucmVwbGFjZShcIlJ1bnRpbWUgRXJyb3I6IFwiLCBcIlwiKSB9O1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IHRhZzogdGFnTmFtZSB9KTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuaW1wb3J0IHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbmZ1bmN0aW9uIGltcG9ydGVkKG06IFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPikge1xuICByZXR1cm4gT2JqZWN0LnZhbHVlcyhtKVswXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxhenkoXG4gIGltcG9ydGVyOiAoKSA9PiBQcm9taXNlPFJlY29yZDxzdHJpbmcsIENvbXBvbmVudENsYXNzPj5cbik6IHsgY29tcG9uZW50OiAoKSA9PiBQcm9taXNlPENvbXBvbmVudENsYXNzPjsgbGF6eTogdHJ1ZSB9IHtcbiAgcmV0dXJuIHtcbiAgICBsYXp5OiB0cnVlLFxuICAgIGNvbXBvbmVudDogKCkgPT4gaW1wb3J0ZXIoKS50aGVuKGltcG9ydGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShub2Rlcyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkoW2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKV0pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFuc3BpbGUoXG4gIHNvdXJjZTogc3RyaW5nLFxuICBlbnRpdHk/OiB7IFtrZXk6IHN0cmluZ106IGFueSB9LFxuICBjb250YWluZXI/OiBIVE1MRWxlbWVudCxcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeVxuKTogTm9kZSB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICBjb25zdCBub2RlcyA9IHBhcnNlci5wYXJzZShzb3VyY2UpO1xuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoeyByZWdpc3RyeTogcmVnaXN0cnkgfSk7XG4gIGNvbnN0IHJlc3VsdCA9IHRyYW5zcGlsZXIudHJhbnNwaWxlKG5vZGVzLCBlbnRpdHkgfHwge30sIGNvbnRhaW5lcik7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyQ29uZmlnIHtcbiAgcm9vdD86IHN0cmluZyB8IEhUTUxFbGVtZW50O1xuICBlbnRyeT86IHN0cmluZztcbiAgYXJncz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbiAgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYm9vdHN0cmFwKGNvbmZpZzogS2FzcGVyQ29uZmlnKSB7XG4gIGNvbnN0IHJvb3QgPVxuICAgIHR5cGVvZiBjb25maWcucm9vdCA9PT0gXCJzdHJpbmdcIlxuICAgICAgPyBkb2N1bWVudC5xdWVyeVNlbGVjdG9yKGNvbmZpZy5yb290KVxuICAgICAgOiBjb25maWcucm9vdDtcblxuICBpZiAoIXJvb3QpIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHJvb3Q6IGNvbmZpZy5yb290IH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgZW50cnlUYWcgPSBjb25maWcuZW50cnkgfHwgXCJrYXNwZXItYXBwXCI7XG4gIGNvbnN0IHNlbGVjdGVkID0gY29uZmlnLnJlZ2lzdHJ5W2VudHJ5VGFnXTtcbiAgaWYgKCFzZWxlY3RlZCB8fCBzZWxlY3RlZCA9PT0gKHt9IGFzIENvbXBvbmVudFJlZ2lzdHJ5KVtlbnRyeVRhZ10pIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoXG4gICAgICBLRXJyb3JDb2RlLkVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQsXG4gICAgICB7IHRhZzogZW50cnlUYWcgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCB0cmFuc3BpbGVyID0gbmV3IFRyYW5zcGlsZXIoY29uZmlnKTtcblxuICBpZiAoY29uZmlnLm1vZGUpIHtcbiAgICB0cmFuc3BpbGVyLm1vZGUgPSBjb25maWcubW9kZTtcbiAgfVxuXG4gIHJldHVybiB0cmFuc3BpbGVyLm1vdW50Um9vdChyb290LCBlbnRyeVRhZywgY29uZmlnLmFyZ3MpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgcmV0aXJpbmcgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBib290c3RyYXAgfSBmcm9tIFwiLi9rYXNwZXJcIjtcbmltcG9ydCB7IHNpZ25hbCwgdHlwZSBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuZXhwb3J0IGludGVyZmFjZSBFbGVtZW50T3B0aW9ucyB7XG4gIGF0dHJpYnV0ZXM/OiByZWFkb25seSBzdHJpbmdbXTtcbiAgcmVnaXN0cnk/OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xufVxuXG4vKiogQWRhcHQgYSBjb21wb25lbnQgdG8gdGhlIG5hdGl2ZSBDdXN0b20gRWxlbWVudHMgcmVnaXN0cnkgaW4gYSBicm93c2VyLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGthc3BlckVsZW1lbnQoY29tcG9uZW50OiBDb21wb25lbnRDbGFzcywgb3B0aW9uczogRWxlbWVudE9wdGlvbnMgPSB7fSk6IHR5cGVvZiBIVE1MRWxlbWVudCB7XG4gIGNvbnN0IG5hbWVzID0gWy4uLm5ldyBTZXQob3B0aW9ucy5hdHRyaWJ1dGVzKV07XG4gIHJldHVybiBjbGFzcyBleHRlbmRzIEhUTUxFbGVtZW50IHtcbiAgICBzdGF0aWMgb2JzZXJ2ZWRBdHRyaWJ1dGVzID0gbmFtZXM7XG4gICAgcHJpdmF0ZSBhcHA/OiBDb21wb25lbnQ7XG4gICAgcHJpdmF0ZSByZXRyeWluZz86IGJvb2xlYW47XG4gICAgcHJpdmF0ZSBpbnB1dHM/OiBSZWNvcmQ8c3RyaW5nLCBTaWduYWw8c3RyaW5nIHwgbnVsbD4+O1xuXG4gICAgY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICBpZiAoIXRoaXMuaXNDb25uZWN0ZWQpIHJldHVybjtcbiAgICAgIC8vIEFuIGVuY2xvc2luZyBhcHAgY2FuIHRlYXIgZG93biBvdXIgaG9zdCBiZWZvcmUgZGlzY29ubmVjdCBzZXR0bGVzLlxuICAgICAgLy8gQW4gaW5wdXQgbWFwIHdpdGggbm8gYXBwIG1lYW5zIHNldHVwIG9yIHRlYXJkb3duIGlzIGluIHByb2dyZXNzLlxuICAgICAgaWYgKHRoaXMuaW5wdXRzICYmICF0aGlzLmFwcD8uJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkgcmV0dXJuO1xuICAgICAgaWYgKHJldGlyaW5nLmluY2x1ZGVzKHRoaXMpKSByZXR1cm4gcXVldWVNaWNyb3Rhc2soKCkgPT4gdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpKTtcbiAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB0aGlzLmlucHV0c1tuYW1lXSA9IHNpZ25hbCh0aGlzLmdldEF0dHJpYnV0ZShuYW1lKSk7XG4gICAgICAgIHRoaXMuYXBwID0gYm9vdHN0cmFwKHtcbiAgICAgICAgICByb290OiB0aGlzLFxuICAgICAgICAgIGVudHJ5OiBcImthc3BlclwiLFxuICAgICAgICAgIHJlZ2lzdHJ5OiB7IC4uLm9wdGlvbnMucmVnaXN0cnksIGthc3BlcjogeyBjb21wb25lbnQ6IGNvbXBvbmVudCB9IH0sXG4gICAgICAgICAgYXJnczogdGhpcy5pbnB1dHMsXG4gICAgICAgICAgbW9kZTogb3B0aW9ucy5tb2RlLFxuICAgICAgICB9KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIGlmICghdGhpcy5hcHApIHRoaXMuaW5wdXRzID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH1cblxuICAgIGF0dHJpYnV0ZUNoYW5nZWRDYWxsYmFjayhuYW1lOiBzdHJpbmcsIF9vbGRWYWx1ZTogc3RyaW5nIHwgbnVsbCwgdmFsdWU6IHN0cmluZyB8IG51bGwpIHtcbiAgICAgIGNvbnN0IGlucHV0ID0gdGhpcy5pbnB1dHM/LltuYW1lXTtcbiAgICAgIGlmIChpbnB1dCkgaW5wdXQudmFsdWUgPSB2YWx1ZTtcbiAgICB9XG5cbiAgICBkaXNjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIC8vIEEgc3luY2hyb25vdXMgRE9NIG1vdmUgYWxzbyB0cmlnZ2VycyBkaXNjb25uZWN0IGFuZCByZWNvbm5lY3QuXG4gICAgICAvLyBJbnB1dHMgZXhpc3QgYmVmb3JlIGJvb3RzdHJhcCByZXR1cm5zLCBldmVuIGR1cmluZyBvbk1vdW50LlxuICAgICAgLy8gQSByZXRyeSB0aGF0IHJldGlyZXMgaXRzZWxmIGFnYWluIG11c3Qgbm90IGxvb3AgaW4gbWljcm90YXNrcy5cbiAgICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5pbnB1dHM7XG4gICAgICBjb25zdCByZXRyeSA9ICF0aGlzLnJldHJ5aW5nO1xuICAgICAgcXVldWVNaWNyb3Rhc2soKCkgPT4ge1xuICAgICAgICBjb25zdCBhcHAgPSB0aGlzLmFwcDtcbiAgICAgICAgaWYgKCFhcHAgfHwgcHJldmlvdXMgIT09IHRoaXMuaW5wdXRzKSByZXR1cm47XG4gICAgICAgIGlmICghdGhpcy5pc0Nvbm5lY3RlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgYXR0cmlidXRlIHdyaXRlcnMgYmVmb3JlIHRlYXJkb3duLiBBIHN5bmNocm9ub3VzIG1vdmVcbiAgICAgICAgICAvLyBmcm9tIG9uRGVzdHJveSB3aWxsIGJlIGhhbmRsZWQgYnkgdGhlIHNhbWUgcmV0cnkgYmVsb3cuXG4gICAgICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgdGhpcy5pbnB1dHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBpZiAoIWNsZWFyKGFwcC50cmFuc3BpbGVyLCB0aGlzKSkgcmV0dXJuO1xuICAgICAgICAgIH0gZmluYWxseSB7IHRoaXMuaW5wdXRzID0gdW5kZWZpbmVkOyB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHJldHJ5ICYmIHRoaXMuaXNDb25uZWN0ZWQgJiYgYXBwLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHtcbiAgICAgICAgICB0aGlzLnJldHJ5aW5nID0gdHJ1ZTtcbiAgICAgICAgICB0cnkgeyB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCk7IH0gZmluYWxseSB7IHRoaXMucmV0cnlpbmcgPSBmYWxzZTsgfVxuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG4gIH07XG59XG4iXSwibmFtZXMiOlsidGV4dCIsIlNldCIsIlRlbXBsYXRlIiwiU3RyaW5nIiwiTnVtYmVyIiwiUGlwZWxpbmUiLCJEZWJ1ZyIsIk5ldyIsIlR5cGVvZiIsIlZvaWQiLCJUb2tlblR5cGUuRW9mIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOIiwiVG9rZW5UeXBlLklkZW50aWZpZXIiLCJUb2tlblR5cGUuV2l0aCIsIlRva2VuVHlwZS5PZiIsIkV4cHIuRWFjaCIsIlRva2VuVHlwZS5TZW1pY29sb24iLCJUb2tlblR5cGUuRXF1YWwiLCJFeHByLkJpbmFyeSIsIkV4cHIuVmFyaWFibGUiLCJFeHByLkFzc2lnbiIsIkV4cHIuR2V0IiwiRXhwci5TZXQiLCJLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFIiwiVG9rZW5UeXBlLlBpcGVsaW5lIiwiRXhwci5QaXBlbGluZSIsIlRva2VuVHlwZS5RdWVzdGlvbiIsIlRva2VuVHlwZS5Db2xvbiIsIkV4cHIuVGVybmFyeSIsIlRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uIiwiRXhwci5OdWxsQ29hbGVzY2luZyIsIk5vZGUiLCJUb2tlblR5cGUuQW5kIiwiVG9rZW5UeXBlLk9yIiwiRXhwci5Mb2dpY2FsIiwiVG9rZW5UeXBlLlR5cGVvZiIsIlRva2VuVHlwZS5NaW51cyIsIlRva2VuVHlwZS5CYW5nIiwiVG9rZW5UeXBlLlRpbGRlIiwiVG9rZW5UeXBlLkRvbGxhciIsIlRva2VuVHlwZS5QbHVzUGx1cyIsIlRva2VuVHlwZS5NaW51c01pbnVzIiwiRXhwci5UeXBlb2YiLCJFeHByLlVuYXJ5IiwiRXhwci5Qb3N0Zml4IiwiVG9rZW5UeXBlLk5ldyIsIlRva2VuVHlwZS5RdWVzdGlvbkRvdCIsIlRva2VuVHlwZS5MZWZ0UGFyZW4iLCJUb2tlblR5cGUuUmlnaHRQYXJlbiIsIkV4cHIuTmV3IiwiRXhwci5DYWxsIiwiVG9rZW5UeXBlLkxlZnRCcmFja2V0IiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCIsIlRva2VuVHlwZS5Eb3QiLCJFeHByLktleSIsIlRva2VuVHlwZS5Db21tYSIsIlRva2VuVHlwZS5BcnJvdyIsIlRva2VuVHlwZS5Eb3REb3REb3QiLCJFeHByLlNwcmVhZCIsIlRva2VuVHlwZS5SaWdodEJyYWNlIiwiVG9rZW5UeXBlLkZhbHNlIiwiRXhwci5MaXRlcmFsIiwiVG9rZW5UeXBlLlRydWUiLCJUb2tlblR5cGUuTnVsbCIsIlRva2VuVHlwZS5VbmRlZmluZWQiLCJUb2tlblR5cGUuTnVtYmVyIiwiVG9rZW5UeXBlLlN0cmluZyIsIlRva2VuVHlwZS5UZW1wbGF0ZSIsIkV4cHIuVGVtcGxhdGUiLCJFeHByLkFycm93RnVuY3Rpb24iLCJFeHByLkdyb3VwaW5nIiwiVG9rZW5UeXBlLkxlZnRCcmFjZSIsIkV4cHIuTGlzdCIsIlRva2VuVHlwZS5Wb2lkIiwiRXhwci5Wb2lkIiwiVG9rZW5UeXBlLkRlYnVnIiwiRXhwci5EZWJ1ZyIsIktFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiIsIkV4cHIuRGljdGlvbmFyeSIsIktFcnJvckNvZGUuSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkciLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSIiwic2lnbmFsIiwiZXJyb3IiLCJwZW5kaW5nIiwiaGlzdG9yeSIsInF1ZXVlIiwiZmx1c2giLCJLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEIiwid2F0Y2giLCJpbXBvcnRlZCIsIlBhcnNlciIsIktFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04iLCJsb2NhbHMiLCJLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSIsIktFcnJvckNvZGUuSU5WQUxJRF9QT1NURklYX0xWQUxVRSIsIlRva2VuVHlwZS5NaW51c0VxdWFsIiwiVG9rZW5UeXBlLlNsYXNoIiwiVG9rZW5UeXBlLlNsYXNoRXF1YWwiLCJUb2tlblR5cGUuU3RhciIsIlRva2VuVHlwZS5TdGFyRXF1YWwiLCJUb2tlblR5cGUuUGVyY2VudCIsIlRva2VuVHlwZS5QZXJjZW50RXF1YWwiLCJUb2tlblR5cGUuUGx1cyIsIlRva2VuVHlwZS5QbHVzRXF1YWwiLCJUb2tlblR5cGUuUGlwZSIsIlRva2VuVHlwZS5DYXJldCIsIlRva2VuVHlwZS5HcmVhdGVyIiwiVG9rZW5UeXBlLkdyZWF0ZXJFcXVhbCIsIlRva2VuVHlwZS5MZXNzIiwiVG9rZW5UeXBlLkxlc3NFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsRXF1YWwiLCJUb2tlblR5cGUuSW5zdGFuY2VvZiIsIlRva2VuVHlwZS5JbiIsIlRva2VuVHlwZS5MZWZ0U2hpZnQiLCJUb2tlblR5cGUuUmlnaHRTaGlmdCIsIktFcnJvckNvZGUuVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLlVOS05PV05fVU5BUllfT1BFUkFUT1IiLCJLRXJyb3JDb2RlLk5PVF9BX0NMQVNTIiwib2JzZXJ2ZSIsIkVsZW1lbnQiLCJhdHRyaWJ1dGVzIiwiY2hpbGRyZW4iLCJLRXJyb3JDb2RlLlVORVhQRUNURURfRU9GIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiTm9kZS5Eb2N0eXBlIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIktFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCIsIk5vZGUuRWxlbWVudCIsIktFcnJvckNvZGUuQkxBTktfQVRUUklCVVRFX05BTUUiLCJOb2RlLkF0dHJpYnV0ZSIsIk5vZGUuVGV4dCIsImZhaWx1cmVzIiwiZGlzcG9zZWQiLCJyYXdFZmZlY3QiLCJyYXdDb21wdXRlZCIsImJpbmRpbmdzIiwiZWZmZWN0cyIsImVsZW1lbnQiLCJjYXVzZSIsIktFcnJvckNvZGUuUlVOVElNRV9FUlJPUiIsImNoZWNrIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJmYWlsdXJlIiwicmVtb3ZlIiwiY29udGVudCIsIktFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTIiwicGFyZW50IiwibWF0Y2giLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09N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
