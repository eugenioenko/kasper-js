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
function scanInterpolations(text2, literal, visit) {
  const open = literal ? /\{\{|\$\{(?!\{)/g : /\{\{/g;
  let cursor = 0;
  while (open.test(text2)) {
    const start = open.lastIndex;
    const end = interpolationEnd(text2, start);
    if (end === start) continue;
    visit(text2.slice(cursor, start - 2), text2.slice(start, end), start);
    cursor = open.lastIndex = end + (text2[start - 2] === "$" ? 1 : 2);
  }
  return text2.slice(cursor);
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
    let result = "";
    const tail = scanInterpolations(text2, literal, (before, source, start) => {
      result += before + resolve(source, start);
    });
    return result + tail;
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
const cacheLimit = 512;
class TemplateInterpreter extends Interpreter {
  constructor() {
    super(false);
    this.syntax = /* @__PURE__ */ new Map();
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
    const cached = this.syntax.get(source);
    if (Array.isArray(cached) && cached[0] instanceof Each === each) return cached;
    const expressions = super.templateParse(source, each);
    if (this.syntax.size >= cacheLimit) this.syntax.delete(this.syntax.keys().next().value);
    this.syntax.set(source, expressions);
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
    return this.mixed(text2, false);
  }
  visitTemplateExpr(expr) {
    return this.mixed(expr.value, true);
  }
  mixed(text2, literal) {
    const cached = this.syntax.get(text2);
    if (cached && !Array.isArray(cached) && cached.literal === literal) {
      let result = "";
      for (const part of cached.parts) result += typeof part === "string" ? part : String(this.evaluate(part));
      return result;
    }
    if (this.syntax.size >= cacheLimit) return this.interpolateTemplate(text2, literal);
    return this.prepare(text2, literal);
  }
  prepare(text2, literal) {
    const parts = [];
    let value = "";
    const tail = scanInterpolations(text2, literal, (before, source) => {
      if (before) parts.push(before);
      value += before;
      for (const expr of this.templateParse(source)) {
        parts.push(expr);
        value += String(this.evaluate(expr));
      }
    });
    if (parts.length && this.syntax.size < cacheLimit) {
      if (tail) parts.push(tail);
      this.syntax.set(text2, { parts, literal });
    }
    return value + tail;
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
const simple = /^(?:div|span|p|b|i|small|strong|em|li|ul|ol|section|article|header|footer|h[1-6]|tr|td|th|button)$/;
function prepare(node, registry, root = true) {
  if (node.self && node.children.length || !simple.test(node.name) || node.name in registry) return;
  for (const attr of node.attributes) {
    if (root && (attr.name === "@key" || attr.name === "@each")) continue;
    if (attr.name.startsWith("@on:")) continue;
    if (!/^(?:class|title|id|data-[\w-]+|aria-[\w-]+)$/.test(attr.name) || attr.value.includes("{{")) return;
  }
  const base = document.createElement(node.name);
  const attrs = bindings(node);
  for (const attr of attrs.plain) base.setAttribute(attr.name, attr.value);
  const children2 = [];
  let text2;
  for (const child of node.children) {
    if (child instanceof Text && node.children.length === 1) {
      if (child.value.includes("{{")) text2 = child;
      base.appendChild(document.createTextNode(text2 ? "" : child.value));
    } else if (child instanceof Element$1) {
      const plan = prepare(child, registry, false);
      if (!plan) return;
      children2.push(plan);
    } else return;
  }
  return { base, events: attrs.events, children: children2, text: text2 };
}
function rowTemplate(node, renderer, interpreter, bind, signal2) {
  const plan = prepare(node, renderer.registry);
  if (!plan) return null;
  return (parent) => mount(plan, parent);
  function mount(part, parent) {
    const el = part.base.cloneNode(true);
    try {
      interpreter.scope.set("$ref", el);
      for (const listen of part.events) listen(el, interpreter, renderer);
      append(parent, el);
      if (part.text && !signal2?.aborted) bind(part.text, el.firstChild);
      for (const child of part.children) {
        if (signal2?.aborted || el.$kasperEffects === null || mounts.has(el)) break;
        mount(child, el);
      }
      return el;
    } catch (error2) {
      removeNode(el);
      throw elementError(error2, part.base.localName);
    }
  }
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
    this.bindText(node, text2);
  }
  bindText(node, text2) {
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
          let template;
          const render = (scope, target, owner = branch) => this.renderIn(scope, owner, () => {
            if (template === void 0) {
              const repeated2 = (pending2?.size ?? items.length) > 1;
              template = repeated2 && !selection.has(boundary.parent) && this.constructor === Transpiler ? rowTemplate(node, this, this.interpreter, this.bindText.bind(this), boundary.owner?.$abortController?.signal) : null;
            }
            return template ? template(target) : this.createElement(node, target);
          });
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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvc2NoZWR1bGVyLnRzIiwiLi4vc3JjL2JvdW5kYXJ5LnRzIiwiLi4vc3JjL3Jvdy10ZW1wbGF0ZS50cyIsIi4uL3NyYy9jb250cm9scy50cyIsIi4uL3NyYy9tb3VudC50cyIsIi4uL3NyYy9yb3V0ZXIudHMiLCIuLi9zcmMvYXR0cmlidXRlcy50cyIsIi4uL3NyYy9sYXp5LnRzIiwiLi4vc3JjL2tleWVkLnRzIiwiLi4vc3JjL3RyYW5zcGlsZXIudHMiLCIuLi9zcmMva2FzcGVyLnRzIiwiLi4vc3JjL2VsZW1lbnRzLnRzIl0sInNvdXJjZXNDb250ZW50IjpbIi8vIEdlbmVyYXRlZCBmcm9tIGVycm9yLWNvZGVzLnRzIGJ5IHBucG0gZ2VuZXJhdG9yLlxuZXhwb3J0IGNvbnN0IFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQgPSBcIkswMDEtMVwiO1xuZXhwb3J0IGNvbnN0IEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQgPSBcIkswMDEtMlwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9DT01NRU5UID0gXCJLMDAyLTFcIjtcbmV4cG9ydCBjb25zdCBVTlRFUk1JTkFURURfU1RSSU5HID0gXCJLMDAyLTJcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0NIQVJBQ1RFUiA9IFwiSzAwMi0zXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9FT0YgPSBcIkswMDMtMVwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtMlwiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX1RBR19OQU1FID0gXCJLMDAzLTNcIjtcbmV4cG9ydCBjb25zdCBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQgPSBcIkswMDMtNFwiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfVEFHID0gXCJLMDAzLTVcIjtcbmV4cG9ydCBjb25zdCBCTEFOS19BVFRSSUJVVEVfTkFNRSA9IFwiSzAwMy02XCI7XG5leHBvcnQgY29uc3QgTUlTUExBQ0VEX0NPTkRJVElPTkFMID0gXCJLMDAzLTdcIjtcbmV4cG9ydCBjb25zdCBEVVBMSUNBVEVfSUYgPSBcIkswMDMtOFwiO1xuZXhwb3J0IGNvbnN0IE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyA9IFwiSzAwMy05XCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9UT0tFTiA9IFwiSzAwNC0xXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9MVkFMVUUgPSBcIkswMDQtMlwiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0VYUFJFU1NJT04gPSBcIkswMDQtM1wiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfRElDVElPTkFSWV9LRVkgPSBcIkswMDQtNFwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUE9TVEZJWF9MVkFMVUUgPSBcIkswMDUtMVwiO1xuZXhwb3J0IGNvbnN0IFVOS05PV05fQklOQVJZX09QRVJBVE9SID0gXCJLMDA1LTJcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX1BSRUZJWF9SVkFMVUUgPSBcIkswMDUtM1wiO1xuZXhwb3J0IGNvbnN0IFVOS05PV05fVU5BUllfT1BFUkFUT1IgPSBcIkswMDUtNFwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0ZVTkNUSU9OID0gXCJLMDA1LTVcIjtcbmV4cG9ydCBjb25zdCBOT1RfQV9DTEFTUyA9IFwiSzAwNS02XCI7XG5leHBvcnQgY29uc3QgQ0lSQ1VMQVJfQ09NUFVURUQgPSBcIkswMDYtMVwiO1xuZXhwb3J0IGNvbnN0IFJVTlRJTUVfRVJST1IgPSBcIkswMDctMVwiO1xuZXhwb3J0IGNvbnN0IE1JU1NJTkdfUkVRVUlSRURfQVRUUiA9IFwiSzAwNy0yXCI7XG4iLCIvLyBQdWJsaWMgbmFtZXMsIHZhbHVlcyBhbmQgZW51bWVyYXRpb24gb3JkZXIuIFJ1biBwbnBtIGdlbmVyYXRvciBhZnRlciBlZGl0aW5nLlxuZXhwb3J0IGNvbnN0IEtFcnJvckNvZGUgPSB7XG4gIC8vIEJvb3RzdHJhcFxuICBST09UX0VMRU1FTlRfTk9UX0ZPVU5EOiBcIkswMDEtMVwiLFxuICBFTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5EOiBcIkswMDEtMlwiLFxuICAvLyBTY2FubmVyXG4gIFVOVEVSTUlOQVRFRF9DT01NRU5UOiBcIkswMDItMVwiLFxuICBVTlRFUk1JTkFURURfU1RSSU5HOiBcIkswMDItMlwiLFxuICBVTkVYUEVDVEVEX0NIQVJBQ1RFUjogXCJLMDAyLTNcIixcbiAgLy8gVGVtcGxhdGUgUGFyc2VyXG4gIFVORVhQRUNURURfRU9GOiBcIkswMDMtMVwiLFxuICBVTkVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtMlwiLFxuICBFWFBFQ1RFRF9UQUdfTkFNRTogXCJLMDAzLTNcIixcbiAgRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUOiBcIkswMDMtNFwiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX1RBRzogXCJLMDAzLTVcIixcbiAgQkxBTktfQVRUUklCVVRFX05BTUU6IFwiSzAwMy02XCIsXG4gIE1JU1BMQUNFRF9DT05ESVRJT05BTDogXCJLMDAzLTdcIixcbiAgRFVQTElDQVRFX0lGOiBcIkswMDMtOFwiLFxuICBNVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVM6IFwiSzAwMy05XCIsXG4gIC8vIEV4cHJlc3Npb24gUGFyc2VyXG4gIFVORVhQRUNURURfVE9LRU46IFwiSzAwNC0xXCIsXG4gIElOVkFMSURfTFZBTFVFOiBcIkswMDQtMlwiLFxuICBFWFBFQ1RFRF9FWFBSRVNTSU9OOiBcIkswMDQtM1wiLFxuICBJTlZBTElEX0RJQ1RJT05BUllfS0VZOiBcIkswMDQtNFwiLFxuICAvLyBJbnRlcnByZXRlclxuICBJTlZBTElEX1BPU1RGSVhfTFZBTFVFOiBcIkswMDUtMVwiLFxuICBVTktOT1dOX0JJTkFSWV9PUEVSQVRPUjogXCJLMDA1LTJcIixcbiAgSU5WQUxJRF9QUkVGSVhfUlZBTFVFOiBcIkswMDUtM1wiLFxuICBVTktOT1dOX1VOQVJZX09QRVJBVE9SOiBcIkswMDUtNFwiLFxuICBOT1RfQV9GVU5DVElPTjogXCJLMDA1LTVcIixcbiAgTk9UX0FfQ0xBU1M6IFwiSzAwNS02XCIsXG4gIC8vIFJlYWN0aXZpdHlcbiAgQ0lSQ1VMQVJfQ09NUFVURUQ6IFwiSzAwNi0xXCIsXG4gIC8vIFJ1bnRpbWVcbiAgUlVOVElNRV9FUlJPUjogXCJLMDA3LTFcIixcbiAgTUlTU0lOR19SRVFVSVJFRF9BVFRSOiBcIkswMDctMlwiLFxufSBhcyBjb25zdDtcbiIsImltcG9ydCB0eXBlIHsgS0Vycm9yQ29kZSB9IGZyb20gXCIuL2Vycm9yLWNvZGVzXCI7XG5leHBvcnQgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcblxuZXhwb3J0IHR5cGUgS0Vycm9yQ29kZVR5cGUgPSAodHlwZW9mIEtFcnJvckNvZGUpW2tleW9mIHR5cGVvZiBLRXJyb3JDb2RlXTtcblxuZXhwb3J0IGNvbnN0IEVycm9yVGVtcGxhdGVzOiBSZWNvcmQ8S0Vycm9yQ29kZVR5cGUsIChhcmdzOiBhbnkpID0+IHN0cmluZz4gPSB7XG4gIFwiSzAwMS0xXCI6IChhKSA9PiBgUm9vdCBlbGVtZW50IG5vdCBmb3VuZDogJHthLnJvb3R9YCxcbiAgXCJLMDAxLTJcIjogKGEpID0+IGBFbnRyeSBjb21wb25lbnQgPCR7YS50YWd9PiBub3QgZm91bmQgaW4gcmVnaXN0cnkuYCxcbiAgXG4gIFwiSzAwMi0xXCI6ICgpID0+ICdVbnRlcm1pbmF0ZWQgY29tbWVudC4gRXhwZWN0ZWQgXCIqL1wiJyxcbiAgXCJLMDAyLTJcIjogKGEpID0+IGBVbnRlcm1pbmF0ZWQgc3RyaW5nLiBFeHBlY3RlZCAke2EucXVvdGV9YCxcbiAgXCJLMDAyLTNcIjogKGEpID0+IGBVbmV4cGVjdGVkIGNoYXJhY3RlciAnJHthLmNoYXJ9J2AsXG5cbiAgXCJLMDAzLTFcIjogKGEpID0+IGBVbmV4cGVjdGVkIGVuZCBvZiBmaWxlLiAke2EuZW9mRXJyb3J9YCxcbiAgXCJLMDAzLTJcIjogKCkgPT4gXCJVbmV4cGVjdGVkIGNsb3NpbmcgdGFnXCIsXG4gIFwiSzAwMy0zXCI6ICgpID0+IFwiRXhwZWN0ZWQgYSB0YWcgbmFtZVwiLFxuICBcIkswMDMtNFwiOiAoKSA9PiBcIkV4cGVjdGVkIGNsb3NpbmcgdGFnID5cIixcbiAgXCJLMDAzLTVcIjogKGEpID0+IGBFeHBlY3RlZCA8LyR7YS5uYW1lfT5gLFxuICBcIkswMDMtNlwiOiAoKSA9PiBcIkJsYW5rIGF0dHJpYnV0ZSBuYW1lXCIsXG4gIFwiSzAwMy03XCI6IChhKSA9PiBgQCR7YS5uYW1lfSBtdXN0IGJlIHByZWNlZGVkIGJ5IGFuIEBpZiBvciBAZWxzZWlmIGJsb2NrLmAsXG4gIFwiSzAwMy04XCI6ICgpID0+IFwiVXNlIG9ubHkgb25lIG9mIEBpZiwgQGVsc2VpZiBvciBAZWxzZSBwZXIgZWxlbWVudC5cIixcbiAgXCJLMDAzLTlcIjogKCkgPT4gXCJNdWx0aXBsZSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMuIE5lc3QgQGlmIGFuZCBAZWFjaCB1c2luZyA8dm9pZD4uXCIsXG5cbiAgXCJLMDA0LTFcIjogKGEpID0+IGAke2EubWVzc2FnZX0sIHVuZXhwZWN0ZWQgdG9rZW4gXCIke2EudG9rZW59XCJgLFxuICBcIkswMDQtMlwiOiAoKSA9PiBcIkludmFsaWQgYXNzaWdubWVudCB0YXJnZXQuXCIsXG4gIFwiSzAwNC0zXCI6IChhKSA9PiBgRXhwZWN0ZWQgZXhwcmVzc2lvbiwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC00XCI6IChhKSA9PiBgRXhwZWN0ZWQgYSBzdHJpbmcsIG51bWJlciBvciBpZGVudGlmaWVyIGFzIGtleSwgdW5leHBlY3RlZCB0b2tlbiAke2EudG9rZW59YCxcblxuICBcIkswMDUtMVwiOiAoYSkgPT4gYEludmFsaWQgcG9zdGZpeCB0YXJnZXQ6ICR7YS5lbnRpdHl9YCxcbiAgXCJLMDA1LTJcIjogKGEpID0+IGBVbmtub3duIGJpbmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTNcIjogKGEpID0+IGBJbnZhbGlkIHByZWZpeCB0YXJnZXQ6ICR7YS5yaWdodH1gLFxuICBcIkswMDUtNFwiOiAoYSkgPT4gYFVua25vd24gdW5hcnkgb3BlcmF0b3IgJHthLm9wZXJhdG9yfWAsXG4gIFwiSzAwNS01XCI6IChhKSA9PiBgJHthLmNhbGxlZX0gaXMgbm90IGEgZnVuY3Rpb25gLFxuICBcIkswMDUtNlwiOiAoYSkgPT4gYCcke2EuY2xhenp9JyBpcyBub3QgYSBjb25zdHJ1Y3Rvci5gLFxuXG4gIFwiSzAwNi0xXCI6ICgpID0+IFwiQ2lyY3VsYXIgZGVwZW5kZW5jeSBkZXRlY3RlZCBpbiBjb21wdXRlZCBzaWduYWxcIixcblxuICBcIkswMDctMVwiOiAoYSkgPT4gYS5tZXNzYWdlLFxuICBcIkswMDctMlwiOiAoYSkgPT4gYS5tZXNzYWdlLFxufTtcblxuZnVuY3Rpb24gY29kZVNuaXBwZXQoc291cmNlOiBzdHJpbmcsIGxpbmU6IG51bWJlciwgY29sPzogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbGluZXMgPSBzb3VyY2Uuc3BsaXQoXCJcXG5cIiwgTWF0aC5tYXgoMCwgbGluZSArIDIpKTtcbiAgY29uc3Qgc3RhcnQgPSBNYXRoLm1heCgxLCBsaW5lIC0gMik7XG5cbiAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gIGZvciAobGV0IGkgPSBzdGFydDsgaSA8PSBsaW5lcy5sZW5ndGg7IGkrKykge1xuICAgIHJlc3VsdCArPSBgXFxuICAke2kgPT09IGxpbmUgPyBcIj5cIiA6IFwiIFwifSB8ICR7bGluZXNbaSAtIDFdfWA7XG4gICAgaWYgKGkgPT09IGxpbmUgJiYgY29sID4gMCkgcmVzdWx0ICs9IFwiXFxuXCIgKyBcIiBcIi5yZXBlYXQoNSArIGNvbCkgKyBcIl5cIjtcbiAgfVxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckVycm9yT3B0aW9ucyB7XG4gIGxpbmU/OiBudW1iZXI7XG4gIGNvbD86IG51bWJlcjtcbiAgdGFnPzogc3RyaW5nO1xuICBzb3VyY2U/OiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRGlhZ25vc3RpYyB7XG4gIGNvZGU6IEtFcnJvckNvZGVUeXBlO1xuICBtZXNzYWdlOiBzdHJpbmc7XG4gIGZpbGU/OiBzdHJpbmc7XG4gIGxpbmU/OiBudW1iZXI7XG4gIGNvbHVtbj86IG51bWJlcjtcbiAgY29tcG9uZW50Pzogc3RyaW5nO1xuICB0YWc/OiBzdHJpbmc7XG4gIGRpcmVjdGl2ZT86IHN0cmluZztcbiAgaGludD86IHN0cmluZztcbn1cblxuZXhwb3J0IGNsYXNzIEthc3BlckVycm9yIGV4dGVuZHMgRXJyb3Ige1xuICBwdWJsaWMgbGluZT86IG51bWJlcjtcbiAgcHVibGljIGNvbD86IG51bWJlcjtcbiAgcHVibGljIHRhZ05hbWU/OiBzdHJpbmc7XG4gIHB1YmxpYyBmaWxlPzogc3RyaW5nO1xuICBwdWJsaWMgY29tcG9uZW50Pzogc3RyaW5nO1xuICBwdWJsaWMgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBwdWJsaWMgaGludD86IHN0cmluZztcbiAgcHVibGljIGNhdXNlPzogdW5rbm93bjtcblxuICBjb25zdHJ1Y3RvcihcbiAgICBwdWJsaWMgY29kZTogS0Vycm9yQ29kZVR5cGUsXG4gICAgcHVibGljIGFyZ3M6IGFueSA9IHt9LFxuICAgIG9wdGlvbnM6IEthc3BlckVycm9yT3B0aW9ucyA9IHt9XG4gICkge1xuICAgIGNvbnN0IHsgbGluZSwgY29sLCB0YWcsIHNvdXJjZSB9ID0gb3B0aW9ucztcblxuICAgIGNvbnN0IGlzRGV2ID1cbiAgICAgIChpbXBvcnQubWV0YSBhcyBhbnkpLmVudj8uTU9ERSAhPT0gXCJwcm9kdWN0aW9uXCIgJiZcbiAgICAgICh0eXBlb2YgcHJvY2VzcyA9PT0gXCJ1bmRlZmluZWRcIiB8fCBwcm9jZXNzLmVudj8uTk9ERV9FTlYgIT09IFwicHJvZHVjdGlvblwiKTtcblxuICAgIGNvbnN0IHRlbXBsYXRlID0gRXJyb3JUZW1wbGF0ZXNbY29kZV07XG4gICAgY29uc3QgbWVzc2FnZSA9IHRlbXBsYXRlXG4gICAgICA/IHRlbXBsYXRlKGFyZ3MpXG4gICAgICA6ICh0eXBlb2YgYXJncyA9PT0gJ3N0cmluZycgPyBhcmdzIDogXCJVbmtub3duIGVycm9yXCIpO1xuXG4gICAgbGV0IHRleHQgPSBgWyR7Y29kZX1dICR7bWVzc2FnZX1gO1xuICAgIGlmICh0YWcpIHRleHQgKz0gYFxcbiAgYXQgPCR7dGFnfT5gO1xuICAgIGlmIChsaW5lICE9PSB1bmRlZmluZWQgJiYgc291cmNlKSB0ZXh0ICs9IGNvZGVTbmlwcGV0KHNvdXJjZSwgbGluZSwgY29sKTtcbiAgICBpZiAoaXNEZXYpIHRleHQgKz0gYFxcblxcblNlZTogaHR0cHM6Ly9rYXNwZXJqcy50b3AvcmVmZXJlbmNlL2Vycm9ycyMke2NvZGUudG9Mb3dlckNhc2UoKS5yZXBsYWNlKFwiLlwiLCBcIlwiKX1cXG5gO1xuICAgIHN1cGVyKHRleHQpO1xuICAgIHRoaXMubmFtZSA9IFwiS2FzcGVyRXJyb3JcIjtcbiAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIHRoaXMuY29sID0gY29sO1xuICAgIHRoaXMudGFnTmFtZSA9IHRhZztcbiAgfVxuXG4gIHB1YmxpYyB0b0pTT04oKTogS2FzcGVyRGlhZ25vc3RpYyB7XG4gICAgY29uc3QgeyBjb2RlLCBtZXNzYWdlLCBmaWxlLCBsaW5lLCBjb2wsIGNvbXBvbmVudCwgdGFnTmFtZSwgZGlyZWN0aXZlLCBoaW50IH0gPSB0aGlzO1xuICAgIC8vIERvIG5vdCBzZXJpYWxpemUgdXNlciBhcmd1bWVudHMsIERPTSBvYmplY3RzIG9yIGNpcmN1bGFyIGVycm9yIGNhdXNlcy5cbiAgICByZXR1cm4geyBjb2RlOiBjb2RlLCBtZXNzYWdlOiBtZXNzYWdlLCBmaWxlOiBmaWxlLCBsaW5lOiBsaW5lLCBjb2x1bW46IGNvbCxcbiAgICAgIGNvbXBvbmVudDogY29tcG9uZW50LCB0YWc6IHRhZ05hbWUsIGRpcmVjdGl2ZTogZGlyZWN0aXZlLCBoaW50OiBoaW50IH07XG4gIH1cblxuICBwdWJsaWMgd2l0aFRhZyh0YWdOYW1lOiBzdHJpbmcpOiB0aGlzIHtcbiAgICBpZiAoIXRoaXMudGFnTmFtZSkge1xuICAgICAgdGhpcy50YWdOYW1lID0gdGFnTmFtZTtcbiAgICAgIHRoaXMubWVzc2FnZSArPSBgXFxuICBhdCA8JHt0YWdOYW1lfT5gO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcztcbiAgfVxufVxuIiwiaW1wb3J0IHsgVG9rZW4sIFRva2VuVHlwZSB9IGZyb20gJy4vdG9rZW4nO1xuXG5leHBvcnQgYWJzdHJhY3QgY2xhc3MgRXhwciB7XG4gIHB1YmxpYyByZXN1bHQ6IGFueTtcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgLy8gdHNsaW50OmRpc2FibGUtbmV4dC1saW5lXG4gIGNvbnN0cnVjdG9yKCkgeyB9XG4gIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSO1xufVxuXG4vLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbmV4cG9ydCBpbnRlcmZhY2UgRXhwclZpc2l0b3I8Uj4ge1xuICAgIHZpc2l0QXJyb3dGdW5jdGlvbkV4cHIoZXhwcjogQXJyb3dGdW5jdGlvbik6IFI7XG4gICAgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEFzc2lnbik6IFI7XG4gICAgdmlzaXRCaW5hcnlFeHByKGV4cHI6IEJpbmFyeSk6IFI7XG4gICAgdmlzaXRDYWxsRXhwcihleHByOiBDYWxsKTogUjtcbiAgICB2aXNpdERlYnVnRXhwcihleHByOiBEZWJ1Zyk6IFI7XG4gICAgdmlzaXREaWN0aW9uYXJ5RXhwcihleHByOiBEaWN0aW9uYXJ5KTogUjtcbiAgICB2aXNpdEVhY2hFeHByKGV4cHI6IEVhY2gpOiBSO1xuICAgIHZpc2l0R2V0RXhwcihleHByOiBHZXQpOiBSO1xuICAgIHZpc2l0R3JvdXBpbmdFeHByKGV4cHI6IEdyb3VwaW5nKTogUjtcbiAgICB2aXNpdEtleUV4cHIoZXhwcjogS2V5KTogUjtcbiAgICB2aXNpdExvZ2ljYWxFeHByKGV4cHI6IExvZ2ljYWwpOiBSO1xuICAgIHZpc2l0TGlzdEV4cHIoZXhwcjogTGlzdCk6IFI7XG4gICAgdmlzaXRMaXRlcmFsRXhwcihleHByOiBMaXRlcmFsKTogUjtcbiAgICB2aXNpdE5ld0V4cHIoZXhwcjogTmV3KTogUjtcbiAgICB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBOdWxsQ29hbGVzY2luZyk6IFI7XG4gICAgdmlzaXRQb3N0Zml4RXhwcihleHByOiBQb3N0Zml4KTogUjtcbiAgICB2aXNpdFNldEV4cHIoZXhwcjogU2V0KTogUjtcbiAgICB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBQaXBlbGluZSk6IFI7XG4gICAgdmlzaXRTcHJlYWRFeHByKGV4cHI6IFNwcmVhZCk6IFI7XG4gICAgdmlzaXRUZW1wbGF0ZUV4cHIoZXhwcjogVGVtcGxhdGUpOiBSO1xuICAgIHZpc2l0VGVybmFyeUV4cHIoZXhwcjogVGVybmFyeSk6IFI7XG4gICAgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IFR5cGVvZik6IFI7XG4gICAgdmlzaXRVbmFyeUV4cHIoZXhwcjogVW5hcnkpOiBSO1xuICAgIHZpc2l0VmFyaWFibGVFeHByKGV4cHI6IFZhcmlhYmxlKTogUjtcbiAgICB2aXNpdFZvaWRFeHByKGV4cHI6IFZvaWQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgQXJyb3dGdW5jdGlvbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwYXJhbXM6IFRva2VuW107XG4gICAgcHVibGljIGJvZHk6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihwYXJhbXM6IFRva2VuW10sIGJvZHk6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnBhcmFtcyA9IHBhcmFtcztcbiAgICAgICAgdGhpcy5ib2R5ID0gYm9keTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRBcnJvd0Z1bmN0aW9uRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFycm93RnVuY3Rpb24nO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBc3NpZ24gZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFzc2lnbkV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Bc3NpZ24nO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBCaW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRCaW5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQmluYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ2FsbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBjYWxsZWU6IEV4cHI7XG4gICAgcHVibGljIHBhcmVuOiBUb2tlbjtcbiAgICBwdWJsaWMgYXJnczogRXhwcltdO1xuICAgIHB1YmxpYyBvcHRpb25hbDogYm9vbGVhbjtcblxuICAgIGNvbnN0cnVjdG9yKGNhbGxlZTogRXhwciwgcGFyZW46IFRva2VuLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlciwgb3B0aW9uYWwgPSBmYWxzZSkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNhbGxlZSA9IGNhbGxlZTtcbiAgICAgICAgdGhpcy5wYXJlbiA9IHBhcmVuO1xuICAgICAgICB0aGlzLmFyZ3MgPSBhcmdzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgICAgICB0aGlzLm9wdGlvbmFsID0gb3B0aW9uYWw7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0Q2FsbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5DYWxsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGVidWcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREZWJ1Z0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5EZWJ1Zyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIERpY3Rpb25hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgcHJvcGVydGllczogRXhwcltdO1xuXG4gICAgY29uc3RydWN0b3IocHJvcGVydGllczogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5wcm9wZXJ0aWVzID0gcHJvcGVydGllcztcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXREaWN0aW9uYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRpY3Rpb25hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBFYWNoIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuICAgIHB1YmxpYyBrZXk6IFRva2VuO1xuICAgIHB1YmxpYyBpdGVyYWJsZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBrZXk6IFRva2VuLCBpdGVyYWJsZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLml0ZXJhYmxlID0gaXRlcmFibGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0RWFjaEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5FYWNoJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgR2V0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMga2V5OiBFeHByO1xuICAgIHB1YmxpYyB0eXBlOiBUb2tlblR5cGU7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdHlwZTogVG9rZW5UeXBlLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEdldEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5HZXQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHcm91cGluZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBleHByZXNzaW9uOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoZXhwcmVzc2lvbjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZXhwcmVzc2lvbiA9IGV4cHJlc3Npb247XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R3JvdXBpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuR3JvdXBpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBLZXkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0S2V5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLktleSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExvZ2ljYWwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMb2dpY2FsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxvZ2ljYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBMaXN0IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExpc3RFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTGlzdCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpdGVyYWwgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IGFueTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBhbnksIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGl0ZXJhbEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXRlcmFsJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTmV3IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNsYXp6OiBFeHByO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3RvcihjbGF6ejogRXhwciwgYXJnczogRXhwcltdLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5jbGF6eiA9IGNsYXp6O1xuICAgICAgICB0aGlzLmFyZ3MgPSBhcmdzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdE5ld0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5OZXcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOdWxsQ29hbGVzY2luZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKGxlZnQ6IEV4cHIsIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5sZWZ0ID0gbGVmdDtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdE51bGxDb2FsZXNjaW5nRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk51bGxDb2FsZXNjaW5nJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUG9zdGZpeCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGluY3JlbWVudDogbnVtYmVyO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBpbmNyZW1lbnQ6IG51bWJlciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuZW50aXR5ID0gZW50aXR5O1xuICAgICAgICB0aGlzLmluY3JlbWVudCA9IGluY3JlbWVudDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQb3N0Zml4RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlBvc3RmaXgnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBTZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoZW50aXR5OiBFeHByLCBrZXk6IEV4cHIsIHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMua2V5ID0ga2V5O1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0U2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlNldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFBpcGVsaW5lIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0UGlwZWxpbmVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUGlwZWxpbmUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBTcHJlYWQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTcHJlYWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU3ByZWFkJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGVtcGxhdGVFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVGVtcGxhdGUnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZXJuYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNvbmRpdGlvbjogRXhwcjtcbiAgICBwdWJsaWMgdGhlbkV4cHI6IEV4cHI7XG4gICAgcHVibGljIGVsc2VFeHByOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IoY29uZGl0aW9uOiBFeHByLCB0aGVuRXhwcjogRXhwciwgZWxzZUV4cHI6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNvbmRpdGlvbiA9IGNvbmRpdGlvbjtcbiAgICAgICAgdGhpcy50aGVuRXhwciA9IHRoZW5FeHByO1xuICAgICAgICB0aGlzLmVsc2VFeHByID0gZWxzZUV4cHI7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGVybmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZXJuYXJ5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVHlwZW9mIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHZhbHVlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VHlwZW9mRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlR5cGVvZic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFVuYXJ5IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG9wZXJhdG9yOiBUb2tlbjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihvcGVyYXRvcjogVG9rZW4sIHJpZ2h0OiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5vcGVyYXRvciA9IG9wZXJhdG9yO1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VW5hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBWYXJpYWJsZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRWYXJpYWJsZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5WYXJpYWJsZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZvaWQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRWb2lkRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZvaWQnO1xuICB9XG59XG5cbiIsIi8vIEFzc2lnbm1lbnQgaXMgd2Vha2VzdC4gQmluYXJ5IG9wZXJhdG9ycyBmb2xsb3cgaW4gaW5jcmVhc2luZyBwcmVjZWRlbmNlLlxuLy8gT3RoZXIgdG9rZW5zLCBpbmNsdWRpbmcgcGlwZWxpbmUsIHRlcm5hcnkgYW5kID8/LCBoYXZlIHRoZWlyIG93biBncmFtbWFyLlxuZXhwb3J0IGNvbnN0IEFTU0lHTk1FTlQgPSAxO1xuY29uc3QgTE9HSUNBTF9PUiA9IDI7XG5jb25zdCBMT0dJQ0FMX0FORCA9IDM7XG5jb25zdCBCSVRXSVNFX09SID0gNDtcbmNvbnN0IEJJVFdJU0VfWE9SID0gNTtcbmNvbnN0IEVRVUFMSVRZID0gNjtcbmNvbnN0IFJFTEFUSU9OQUwgPSA3O1xuY29uc3QgU0hJRlQgPSA4O1xuY29uc3QgQURESVRJVkUgPSA5O1xuY29uc3QgTVVMVElQTElDQVRJVkUgPSAxMDtcblxuLy8gRW50cmllcyBnaXZlIHRoZSBwdWJsaWMgdG9rZW4gbmFtZSwgb3B0aW9uYWwgcHJlY2VkZW5jZSBhbmQgb3BlcmF0b3Igc3BlbGxpbmdzLlxuLy8gT3JkZXIgZGVmaW5lcyB0aGUgbnVtZXJpYyBJRHMgZXhwb3NlZCBieSBTY2FubmVyLiBLZWVwIGtleXdvcmRzIGxhc3QuXG5leHBvcnQgY29uc3QgZGVmaW5pdGlvbnMgPSBbXG4gIC8vIFBhcnNlciBUb2tlbnNcbiAgW1wiRW9mXCJdLFxuICBbXCJQYW5pY1wiXSxcblxuICAvLyBTaW5nbGUgQ2hhcmFjdGVyIFRva2Vuc1xuICBbXCJBbXBlcnNhbmRcIiwgMCwgXCImXCJdLFxuICBbXCJBdFNpZ25cIl0sXG4gIFtcIkNhcmV0XCIsIEJJVFdJU0VfWE9SLCBcIl5cIl0sXG4gIFtcIkNvbW1hXCIsIDAsIFwiLFwiXSxcbiAgW1wiRG9sbGFyXCJdLFxuICBbXCJEb3RcIiwgMCwgXCIuXCJdLFxuICBbXCJIYXNoXCIsIDAsIFwiI1wiXSxcbiAgW1wiTGVmdEJyYWNlXCIsIDAsIFwie1wiXSxcbiAgW1wiTGVmdEJyYWNrZXRcIiwgMCwgXCJbXCJdLFxuICBbXCJMZWZ0UGFyZW5cIiwgMCwgXCIoXCJdLFxuICBbXCJQZXJjZW50XCIsIE1VTFRJUExJQ0FUSVZFLCBcIiVcIl0sXG4gIFtcIlBpcGVcIiwgQklUV0lTRV9PUiwgXCJ8XCJdLFxuICBbXCJSaWdodEJyYWNlXCIsIDAsIFwifVwiXSxcbiAgW1wiUmlnaHRCcmFja2V0XCIsIDAsIFwiXVwiXSxcbiAgW1wiUmlnaHRQYXJlblwiLCAwLCBcIilcIl0sXG4gIFtcIlNlbWljb2xvblwiLCAwLCBcIjtcIl0sXG4gIFtcIlNsYXNoXCIsIE1VTFRJUExJQ0FUSVZFLCBcIi9cIl0sXG4gIFtcIlN0YXJcIiwgTVVMVElQTElDQVRJVkUsIFwiKlwiXSxcblxuICAvLyBPcGVyYXRvcnMgYW5kIHRoZWlyIHByZWZpeGVzXG4gIFtcIkFycm93XCIsIDAsIFwiPT5cIiwgXCI6PVwiXSxcbiAgW1wiQmFuZ1wiLCAwLCBcIiFcIl0sXG4gIFtcIkJhbmdFcXVhbFwiLCBFUVVBTElUWSwgXCIhPVwiXSxcbiAgW1wiQmFuZ0VxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiIT09XCJdLFxuICBbXCJDb2xvblwiLCAwLCBcIjpcIl0sXG4gIFtcIkVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiPVwiXSxcbiAgW1wiRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCI9PVwiXSxcbiAgW1wiRXF1YWxFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09PVwiXSxcbiAgW1wiR3JlYXRlclwiLCBSRUxBVElPTkFMLCBcIj5cIl0sXG4gIFtcIkdyZWF0ZXJFcXVhbFwiLCBSRUxBVElPTkFMLCBcIj49XCJdLFxuICBbXCJMZXNzXCIsIFJFTEFUSU9OQUwsIFwiPFwiXSxcbiAgW1wiTGVzc0VxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPD1cIl0sXG4gIFtcIk1pbnVzXCIsIEFERElUSVZFLCBcIi1cIl0sXG4gIFtcIk1pbnVzRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCItPVwiXSxcbiAgW1wiTWludXNNaW51c1wiLCAwLCBcIi0tXCJdLFxuICBbXCJQZXJjZW50RXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIlPVwiXSxcbiAgW1wiUGx1c1wiLCBBRERJVElWRSwgXCIrXCJdLFxuICBbXCJQbHVzRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIrPVwiXSxcbiAgW1wiUGx1c1BsdXNcIiwgMCwgXCIrK1wiXSxcbiAgW1wiUXVlc3Rpb25cIiwgMCwgXCI/XCJdLFxuICBbXCJRdWVzdGlvbkRvdFwiLCAwLCBcIj8uXCJdLFxuICBbXCJRdWVzdGlvblF1ZXN0aW9uXCIsIDAsIFwiPz9cIl0sXG4gIFtcIlNsYXNoRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIvPVwiXSxcbiAgW1wiU3RhckVxdWFsXCIsIEFTU0lHTk1FTlQsIFwiKj1cIl0sXG4gIFtcIkRvdERvdFwiLCAwLCBcIi4uXCJdLFxuICBbXCJEb3REb3REb3RcIiwgMCwgXCIuLi5cIl0sXG4gIFtcIkxlc3NFcXVhbEdyZWF0ZXJcIiwgMCwgXCI8PT5cIl0sXG5cbiAgLy8gTGl0ZXJhbHNcbiAgW1wiSWRlbnRpZmllclwiXSxcbiAgW1wiVGVtcGxhdGVcIl0sXG4gIFtcIlN0cmluZ1wiXSxcbiAgW1wiTnVtYmVyXCJdLFxuXG4gIC8vIFNoaWZ0cywgcGlwZWxpbmUgYW5kIGJpdHdpc2UgY29tcGxlbWVudFxuICBbXCJMZWZ0U2hpZnRcIiwgU0hJRlQsIFwiPDxcIl0sXG4gIFtcIlJpZ2h0U2hpZnRcIiwgU0hJRlQsIFwiPj5cIl0sXG4gIFtcIlBpcGVsaW5lXCIsIDAsIFwifD5cIl0sXG4gIFtcIlRpbGRlXCIsIDAsIFwiflwiXSxcblxuICAvLyBLZXl3b3Jkc1xuICBbXCJBbmRcIiwgTE9HSUNBTF9BTkQsIFwiJiZcIl0sXG4gIFtcIkNvbnN0XCJdLFxuICBbXCJEZWJ1Z1wiXSxcbiAgW1wiRmFsc2VcIl0sXG4gIFtcIkluXCIsIFJFTEFUSU9OQUxdLFxuICBbXCJJbnN0YW5jZW9mXCIsIFJFTEFUSU9OQUxdLFxuICBbXCJOZXdcIl0sXG4gIFtcIk51bGxcIl0sXG4gIFtcIlVuZGVmaW5lZFwiXSxcbiAgW1wiT2ZcIl0sXG4gIFtcIk9yXCIsIExPR0lDQUxfT1IsIFwifHxcIl0sXG4gIFtcIlRydWVcIl0sXG4gIFtcIlR5cGVvZlwiXSxcbiAgW1wiVm9pZFwiXSxcbiAgW1wiV2l0aFwiXSxcbl0gYXMgY29uc3Qgc2F0aXNmaWVzIHJlYWRvbmx5IChyZWFkb25seSBbbmFtZTogc3RyaW5nLCByYW5rPzogbnVtYmVyLCAuLi5zeW1ib2xzOiBzdHJpbmdbXV0pW107XG5cbmV4cG9ydCBmdW5jdGlvbiBwcmVjZWRlbmNlKHR5cGU6IFRva2VuVHlwZSkge1xuICByZXR1cm4gZGVmaW5pdGlvbnNbdHlwZV0/LlsxXSA/PyAwO1xufVxuXG50eXBlIEluZGV4ID0gRXh0cmFjdDxrZXlvZiB0eXBlb2YgZGVmaW5pdGlvbnMsIGAke251bWJlcn1gPjtcbnR5cGUgVG9rZW5JZHMgPSB7XG4gIFtJIGluIEluZGV4IGFzIHR5cGVvZiBkZWZpbml0aW9uc1tJXVswXV06IEkgZXh0ZW5kcyBgJHtpbmZlciBOIGV4dGVuZHMgbnVtYmVyfWAgPyBOIDogbmV2ZXI7XG59O1xuZXhwb3J0IHR5cGUgVG9rZW5OYW1lID0ga2V5b2YgVG9rZW5JZHM7XG5leHBvcnQgdHlwZSBUb2tlblR5cGUgPSBUb2tlbklkc1tUb2tlbk5hbWVdO1xuXG4vLyBLZWVwIGJvdGggZW51bSBsb29rdXBzIHdpdGhvdXQgZW1pdHRpbmcgYSBzZXBhcmF0ZSBhc3NpZ25tZW50IHBlciB0b2tlbi5cbmZ1bmN0aW9uIHRva2VuVGFibGUoKSB7XG4gIGNvbnN0IHRhYmxlOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBudW1iZXI+ID0ge307XG4gIGRlZmluaXRpb25zLmZvckVhY2goKFtuYW1lXSwgaSkgPT4ge1xuICAgIHRhYmxlW25hbWVdID0gaTtcbiAgICB0YWJsZVtpXSA9IG5hbWU7XG4gIH0pO1xuICByZXR1cm4gdGFibGUgYXMgVG9rZW5JZHMgJiBSZWNvcmQ8bnVtYmVyLCBUb2tlbk5hbWU+O1xufVxuZXhwb3J0IGNvbnN0IFRva2VuVHlwZSA9IC8qIEBfX1BVUkVfXyAqLyB0b2tlblRhYmxlKCk7XG5cbmV4cG9ydCBjbGFzcyBUb2tlbiB7XG4gIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gIHB1YmxpYyBsaW5lOiBudW1iZXI7XG4gIHB1YmxpYyBjb2w6IG51bWJlcjtcbiAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcbiAgcHVibGljIGxpdGVyYWw6IGFueTtcbiAgcHVibGljIGxleGVtZTogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHR5cGU6IFRva2VuVHlwZSxcbiAgICBsZXhlbWU6IHN0cmluZyxcbiAgICBsaXRlcmFsOiBhbnksXG4gICAgbGluZTogbnVtYmVyLFxuICAgIGNvbDogbnVtYmVyXG4gICkge1xuICAgIHRoaXMubmFtZSA9IGRlZmluaXRpb25zW3R5cGVdPy5bMF07XG4gICAgdGhpcy50eXBlID0gdHlwZTtcbiAgICB0aGlzLmxleGVtZSA9IGxleGVtZTtcbiAgICB0aGlzLmxpdGVyYWwgPSBsaXRlcmFsO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKSB7XG4gICAgcmV0dXJuIGBbKCR7dGhpcy5saW5lfSk6XCIke3RoaXMubGV4ZW1lfVwiXWA7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IFNlbGZDbG9zaW5nVGFncyA9IFtcbiAgXCJhcmVhXCIsXG4gIFwiYmFzZVwiLFxuICBcImJyXCIsXG4gIFwiY29sXCIsXG4gIFwiZW1iZWRcIixcbiAgXCJoclwiLFxuICBcImltZ1wiLFxuICBcImlucHV0XCIsXG4gIFwibGlua1wiLFxuICBcIm1ldGFcIixcbiAgXCJwYXJhbVwiLFxuICBcInNvdXJjZVwiLFxuICBcInRyYWNrXCIsXG4gIFwid2JyXCIsXG5dO1xuIiwiLy8gR2VuZXJhdGVkIGZyb20gdG9rZW4udHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgRW9mID0gMDtcbmV4cG9ydCBjb25zdCBQYW5pYyA9IDE7XG5leHBvcnQgY29uc3QgQW1wZXJzYW5kID0gMjtcbmV4cG9ydCBjb25zdCBBdFNpZ24gPSAzO1xuZXhwb3J0IGNvbnN0IENhcmV0ID0gNDtcbmV4cG9ydCBjb25zdCBDb21tYSA9IDU7XG5leHBvcnQgY29uc3QgRG9sbGFyID0gNjtcbmV4cG9ydCBjb25zdCBEb3QgPSA3O1xuZXhwb3J0IGNvbnN0IEhhc2ggPSA4O1xuZXhwb3J0IGNvbnN0IExlZnRCcmFjZSA9IDk7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNrZXQgPSAxMDtcbmV4cG9ydCBjb25zdCBMZWZ0UGFyZW4gPSAxMTtcbmV4cG9ydCBjb25zdCBQZXJjZW50ID0gMTI7XG5leHBvcnQgY29uc3QgUGlwZSA9IDEzO1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2UgPSAxNDtcbmV4cG9ydCBjb25zdCBSaWdodEJyYWNrZXQgPSAxNTtcbmV4cG9ydCBjb25zdCBSaWdodFBhcmVuID0gMTY7XG5leHBvcnQgY29uc3QgU2VtaWNvbG9uID0gMTc7XG5leHBvcnQgY29uc3QgU2xhc2ggPSAxODtcbmV4cG9ydCBjb25zdCBTdGFyID0gMTk7XG5leHBvcnQgY29uc3QgQXJyb3cgPSAyMDtcbmV4cG9ydCBjb25zdCBCYW5nID0gMjE7XG5leHBvcnQgY29uc3QgQmFuZ0VxdWFsID0gMjI7XG5leHBvcnQgY29uc3QgQmFuZ0VxdWFsRXF1YWwgPSAyMztcbmV4cG9ydCBjb25zdCBDb2xvbiA9IDI0O1xuZXhwb3J0IGNvbnN0IEVxdWFsID0gMjU7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbCA9IDI2O1xuZXhwb3J0IGNvbnN0IEVxdWFsRXF1YWxFcXVhbCA9IDI3O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXIgPSAyODtcbmV4cG9ydCBjb25zdCBHcmVhdGVyRXF1YWwgPSAyOTtcbmV4cG9ydCBjb25zdCBMZXNzID0gMzA7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsID0gMzE7XG5leHBvcnQgY29uc3QgTWludXMgPSAzMjtcbmV4cG9ydCBjb25zdCBNaW51c0VxdWFsID0gMzM7XG5leHBvcnQgY29uc3QgTWludXNNaW51cyA9IDM0O1xuZXhwb3J0IGNvbnN0IFBlcmNlbnRFcXVhbCA9IDM1O1xuZXhwb3J0IGNvbnN0IFBsdXMgPSAzNjtcbmV4cG9ydCBjb25zdCBQbHVzRXF1YWwgPSAzNztcbmV4cG9ydCBjb25zdCBQbHVzUGx1cyA9IDM4O1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uID0gMzk7XG5leHBvcnQgY29uc3QgUXVlc3Rpb25Eb3QgPSA0MDtcbmV4cG9ydCBjb25zdCBRdWVzdGlvblF1ZXN0aW9uID0gNDE7XG5leHBvcnQgY29uc3QgU2xhc2hFcXVhbCA9IDQyO1xuZXhwb3J0IGNvbnN0IFN0YXJFcXVhbCA9IDQzO1xuZXhwb3J0IGNvbnN0IERvdERvdCA9IDQ0O1xuZXhwb3J0IGNvbnN0IERvdERvdERvdCA9IDQ1O1xuZXhwb3J0IGNvbnN0IExlc3NFcXVhbEdyZWF0ZXIgPSA0NjtcbmV4cG9ydCBjb25zdCBJZGVudGlmaWVyID0gNDc7XG5leHBvcnQgY29uc3QgVGVtcGxhdGUgPSA0ODtcbmV4cG9ydCBjb25zdCBTdHJpbmcgPSA0OTtcbmV4cG9ydCBjb25zdCBOdW1iZXIgPSA1MDtcbmV4cG9ydCBjb25zdCBMZWZ0U2hpZnQgPSA1MTtcbmV4cG9ydCBjb25zdCBSaWdodFNoaWZ0ID0gNTI7XG5leHBvcnQgY29uc3QgUGlwZWxpbmUgPSA1MztcbmV4cG9ydCBjb25zdCBUaWxkZSA9IDU0O1xuZXhwb3J0IGNvbnN0IEFuZCA9IDU1O1xuZXhwb3J0IGNvbnN0IENvbnN0ID0gNTY7XG5leHBvcnQgY29uc3QgRGVidWcgPSA1NztcbmV4cG9ydCBjb25zdCBGYWxzZSA9IDU4O1xuZXhwb3J0IGNvbnN0IEluID0gNTk7XG5leHBvcnQgY29uc3QgSW5zdGFuY2VvZiA9IDYwO1xuZXhwb3J0IGNvbnN0IE5ldyA9IDYxO1xuZXhwb3J0IGNvbnN0IE51bGwgPSA2MjtcbmV4cG9ydCBjb25zdCBVbmRlZmluZWQgPSA2MztcbmV4cG9ydCBjb25zdCBPZiA9IDY0O1xuZXhwb3J0IGNvbnN0IE9yID0gNjU7XG5leHBvcnQgY29uc3QgVHJ1ZSA9IDY2O1xuZXhwb3J0IGNvbnN0IFR5cGVvZiA9IDY3O1xuZXhwb3J0IGNvbnN0IFZvaWQgPSA2ODtcbmV4cG9ydCBjb25zdCBXaXRoID0gNjk7XG4iLCJpbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgQVNTSUdOTUVOVCwgcHJlY2VkZW5jZSwgVG9rZW4sIHR5cGUgVG9rZW5UeXBlIGFzIFRva2VuSWQgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuXG5leHBvcnQgY2xhc3MgRXhwcmVzc2lvblBhcnNlciB7XG4gIHByaXZhdGUgY3VycmVudDogbnVtYmVyO1xuICBwcml2YXRlIHRva2VuczogVG9rZW5bXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IHN0cmluZztcblxuICBwdWJsaWMgcGFyc2UodG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByW10ge1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG4gICAgdGhpcy5zb3VyY2UgPSBzb3VyY2U7XG4gICAgaWYgKHRoaXMucGVlaygpLnR5cGUgPT09IFRva2VuVHlwZS5Fb2YpIHJldHVybiBbXTtcbiAgICAvLyBNb3N0IGJpbmRpbmdzIGhvbGQgb25lIGV4cHJlc3Npb24uIEdyb3cgdGhlIGFycmF5IG9ubHkgZm9yIGFkZGl0aW9uYWwgc3RhdGVtZW50cy5cbiAgICBjb25zdCBleHByZXNzaW9ucyA9IFt0aGlzLmV4cHJlc3Npb24oKV07XG4gICAgd2hpbGUgKHRoaXMucGVlaygpLnR5cGUgIT09IFRva2VuVHlwZS5Fb2YpIHtcbiAgICAgIGV4cHJlc3Npb25zLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcmVzc2lvbnM7XG4gIH1cblxuICBwcml2YXRlIG1hdGNoKHR5cGU6IFRva2VuSWQpOiBUb2tlbiB8IHVuZGVmaW5lZCB7XG4gICAgaWYgKHRoaXMucGVlaygpLnR5cGUgPT09IHR5cGUpIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZSgpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSAhPT0gVG9rZW5UeXBlLkVvZikgdGhpcy5jdXJyZW50Kys7XG4gICAgcmV0dXJuIHRva2VuO1xuICB9XG5cbiAgcHJpdmF0ZSBwZWVrKCk6IFRva2VuIHtcbiAgICByZXR1cm4gdGhpcy50b2tlbnNbdGhpcy5jdXJyZW50XTtcbiAgfVxuXG4gIHByaXZhdGUgcHJldmlvdXMoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgLSAxXTtcbiAgfVxuXG4gIHByaXZhdGUgY29uc3VtZSh0eXBlOiBUb2tlbklkLCBtZXNzYWdlOiBzdHJpbmcpOiBUb2tlbiB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICBpZiAodG9rZW4udHlwZSA9PT0gdHlwZSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICAgIHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTiwgdG9rZW4sIHsgbWVzc2FnZTogbWVzc2FnZSwgdG9rZW46IHRva2VuLmxleGVtZSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIHRva2VuOiBUb2tlbiwgYXJnczogYW55ID0ge30pOiBhbnkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihjb2RlLCBhcmdzLCB7IGxpbmU6IHRva2VuLmxpbmUsIGNvbDogdG9rZW4uY29sLCBzb3VyY2U6IHRoaXMuc291cmNlIH0pO1xuICB9XG5cbiAgcHVibGljIGZvcmVhY2godG9rZW5zOiBUb2tlbltdLCBzb3VyY2UgPSBcIlwiKTogRXhwci5FeHByIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuXG4gICAgY29uc3QgbmFtZSA9IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgXCJFeHBlY3RlZCBhbiBAZWFjaCB2YXJpYWJsZVwiKTtcbiAgICBjb25zdCBrZXkgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5XaXRoKVxuICAgICAgPyB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLklkZW50aWZpZXIsICdFeHBlY3RlZCBhIG5hbWUgYWZ0ZXIgXCJ3aXRoXCInKSA6IG51bGw7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5PZiwgJ0V4cGVjdGVkIFwib2ZcIiBpbiBAZWFjaCcpO1xuICAgIGNvbnN0IGl0ZXJhYmxlID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Fb2YsIFwiRXhwZWN0ZWQgZW5kIG9mIEBlYWNoXCIpO1xuXG4gICAgcmV0dXJuIG5ldyBFeHByLkVhY2gobmFtZSwga2V5LCBpdGVyYWJsZSwgbmFtZS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwcmVzc2lvbigpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHJlc3Npb24gPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuU2VtaWNvbG9uKSkgeyAvKiBza2lwIHNlcGFyYXRvcnMgKi8gfVxuICAgIHJldHVybiBleHByZXNzaW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3NpZ25tZW50KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcjogRXhwci5FeHByID0gdGhpcy5waXBlbGluZSgpO1xuICAgIGlmIChwcmVjZWRlbmNlKHRoaXMucGVlaygpLnR5cGUpID09PSBBU1NJR05NRU5UKSB7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmFzc2lnbm1lbnQoKTtcbiAgICAgIC8vIEtlZXAgdGhlIG9yaWdpbmFsIHRhcmdldCBpbiB0aGUgY29tcG91bmQgb3BlcmF0aW9uLiBUaGUgaW50ZXJwcmV0ZXJcbiAgICAgIC8vIGNhbiB0aGVuIHJldXNlIGl0cyByZXNvbHZlZCByZWNlaXZlciBhbmQgaW5kZXggZm9yIHRoZSB3cml0ZS5cbiAgICAgIGNvbnN0IHZhbHVlID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLkVxdWFsXG4gICAgICAgID8gcmlnaHQgOiBuZXcgRXhwci5CaW5hcnkoZXhwciwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSkgcmV0dXJuIG5ldyBFeHByLkFzc2lnbihleHByLm5hbWUsIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkdldCkgcmV0dXJuIG5ldyBFeHByLlNldChleHByLmVudGl0eSwgZXhwci5rZXksIHZhbHVlLCBleHByLmxpbmUpO1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfTFZBTFVFLCBvcGVyYXRvcik7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBwaXBlbGluZSgpOiBFeHByLkV4cHIge1xuICAgIGxldCBleHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgd2hpbGUgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlBpcGVsaW5lKSkge1xuICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIGV4cHIgPSBuZXcgRXhwci5QaXBlbGluZShleHByLCByaWdodCwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHRlcm5hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHRoZW5FeHByOiBFeHByLkV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuQ29sb24sIGBFeHBlY3RlZCBcIjpcIiBhZnRlciB0ZXJuYXJ5ID8gZXhwcmVzc2lvbmApO1xuICAgICAgY29uc3QgZWxzZUV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLlRlcm5hcnkoZXhwciwgdGhlbkV4cHIsIGVsc2VFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgbnVsbENvYWxlc2NpbmcoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByID0gdGhpcy5iaW5hcnkoKTtcbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbikpIHtcbiAgICAgIGNvbnN0IHJpZ2h0RXhwcjogRXhwci5FeHByID0gdGhpcy5udWxsQ29hbGVzY2luZygpO1xuICAgICAgcmV0dXJuIG5ldyBFeHByLk51bGxDb2FsZXNjaW5nKGV4cHIsIHJpZ2h0RXhwciwgZXhwci5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICAvLyBCaW5hcnkgb3BlcmF0b3JzIGFzc29jaWF0ZSB0byB0aGUgbGVmdC5cbiAgcHJpdmF0ZSBiaW5hcnkobWluID0gQVNTSUdOTUVOVCArIDEpOiBFeHByLkV4cHIge1xuICAgIGxldCBsZWZ0ID0gdGhpcy51bmFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCByYW5rID0gcHJlY2VkZW5jZSh0aGlzLnBlZWsoKS50eXBlKTtcbiAgICAgIGlmIChyYW5rIDwgbWluKSByZXR1cm4gbGVmdDtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMuYmluYXJ5KHJhbmsgKyAxKTtcbiAgICAgIGNvbnN0IE5vZGUgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuQW5kIHx8IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PclxuICAgICAgICA/IEV4cHIuTG9naWNhbCA6IEV4cHIuQmluYXJ5O1xuICAgICAgbGVmdCA9IG5ldyBOb2RlKGxlZnQsIG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1bmFyeSgpOiBFeHByLkV4cHIge1xuICAgIHN3aXRjaCAodGhpcy5wZWVrKCkudHlwZSkge1xuICAgICAgY2FzZSBUb2tlblR5cGUuVHlwZW9mOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXM6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nOlxuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICBjYXNlIFRva2VuVHlwZS5Eb2xsYXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5QbHVzUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzTWludXM6IHtcbiAgICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgY29uc3QgcmlnaHQ6IEV4cHIuRXhwciA9IHRoaXMudW5hcnkoKTtcbiAgICAgICAgcmV0dXJuIG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5UeXBlb2ZcbiAgICAgICAgICA/IG5ldyBFeHByLlR5cGVvZihyaWdodCwgb3BlcmF0b3IubGluZSkgOiBuZXcgRXhwci5VbmFyeShvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBleHByID0gdGhpcy5jYWxsKCk7XG4gICAgY29uc3QgcG9zdGZpeCA9IHRoaXMucGVlaygpLnR5cGU7XG4gICAgaWYgKHBvc3RmaXggIT09IFRva2VuVHlwZS5QbHVzUGx1cyAmJiBwb3N0Zml4ICE9PSBUb2tlblR5cGUuTWludXNNaW51cykgcmV0dXJuIGV4cHI7XG4gICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgcmV0dXJuIG5ldyBFeHByLlBvc3RmaXgoZXhwciwgcG9zdGZpeCA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCBleHByLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYWxsKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGNvbnN0cnVjdCA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLk5ldyk7XG4gICAgbGV0IGV4cHIgPSB0aGlzLnByaW1hcnkoKTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLnBlZWsoKTtcbiAgICAgIGNvbnN0IG9wdGlvbmFsID0gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90O1xuICAgICAgaWYgKG9wdGlvbmFsKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHR5cGUgPSBvcHRpb25hbCA/IHRoaXMucGVlaygpLnR5cGUgOiBvcGVyYXRvci50eXBlO1xuICAgICAgaWYgKHR5cGUgPT09IFRva2VuVHlwZS5MZWZ0UGFyZW4pIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICAgIC8vIE9ubHkgdGhlIGZpcnN0IGFyZ3VtZW50IGxpc3QgYmVsb25ncyB0byB0aGUgY29uc3RydWN0b3IuXG4gICAgICAgIGNvbnN0IGFyZ3MgPSB0aGlzLmVudHJpZXMoVG9rZW5UeXBlLlJpZ2h0UGFyZW4sICdFeHBlY3RlZCBcIilcIiBhZnRlciBhcmd1bWVudHMnKTtcbiAgICAgICAgY29uc3QgY2xvc2UgPSB0aGlzLnByZXZpb3VzKCk7XG4gICAgICAgIGV4cHIgPSBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgYXJncywgY29uc3RydWN0LmxpbmUpXG4gICAgICAgICAgOiBuZXcgRXhwci5DYWxsKGV4cHIsIGNsb3NlLCBhcmdzLCBjbG9zZS5saW5lLCBvcHRpb25hbCk7XG4gICAgICAgIGNvbnN0cnVjdCA9IHVuZGVmaW5lZDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZSA9PT0gVG9rZW5UeXBlLkxlZnRCcmFja2V0KSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhbiBpbmRleCcpO1xuICAgICAgICBleHByID0gbmV3IEV4cHIuR2V0KGV4cHIsIGtleSwgb3BlcmF0b3IudHlwZSwgb3BlcmF0b3IubGluZSk7XG4gICAgICB9IGVsc2UgaWYgKG9wdGlvbmFsIHx8IHR5cGUgPT09IFRva2VuVHlwZS5Eb3QpIHtcbiAgICAgICAgaWYgKCFvcHRpb25hbCkgdGhpcy5hZHZhbmNlKCk7XG4gICAgICAgIGNvbnN0IG5hbWUgPSB0aGlzLnByb3BlcnR5TmFtZSgpID8gdGhpcy5hZHZhbmNlKClcbiAgICAgICAgICA6IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgXCJFeHBlY3QgcHJvcGVydHkgbmFtZSBhZnRlciAnLidcIik7XG4gICAgICAgIGV4cHIgPSBuZXcgRXhwci5HZXQoZXhwciwgbmV3IEV4cHIuS2V5KG5hbWUsIG5hbWUubGluZSksIG9wZXJhdG9yLnR5cGUsIG5hbWUubGluZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gY29uc3RydWN0ID8gbmV3IEV4cHIuTmV3KGV4cHIsIFtdLCBjb25zdHJ1Y3QubGluZSkgOiBleHByO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIFJlc3RvcmUgdGhlIG9wZW5pbmcgcG9zaXRpb24gd2hlbiB0aGUgcGFyZW50aGVzZXMgYXJlIGEgZ3JvdXBpbmcuXG4gIHByaXZhdGUgYXJyb3dQYXJhbXMoKTogVG9rZW5bXSB8IHVuZGVmaW5lZCB7XG4gICAgY29uc3Qgc3RhcnQgPSB0aGlzLmN1cnJlbnQ7XG4gICAgY29uc3QgcGFyYW1zOiBUb2tlbltdID0gW107XG4gICAgaWYgKHRoaXMucGVlaygpLnR5cGUgIT09IFRva2VuVHlwZS5SaWdodFBhcmVuKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGNvbnN0IHBhcmFtID0gdGhpcy5tYXRjaChUb2tlblR5cGUuSWRlbnRpZmllcik7XG4gICAgICAgIGlmICghcGFyYW0pIHtcbiAgICAgICAgICB0aGlzLmN1cnJlbnQgPSBzdGFydDtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgcGFyYW1zLnB1c2gocGFyYW0pO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlJpZ2h0UGFyZW4pICYmIHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIHBhcmFtcztcbiAgICB0aGlzLmN1cnJlbnQgPSBzdGFydDtcbiAgfVxuXG4gIC8vIENhbGxzLCBsaXN0cyBhbmQgZGljdGlvbmFyaWVzIHNoYXJlIHNlcGFyYXRvciBhbmQgc3ByZWFkIHN5bnRheC5cbiAgcHJpdmF0ZSBlbnRyaWVzKGNsb3NlOiBUb2tlbklkLCBtZXNzYWdlOiBzdHJpbmcpOiBFeHByLkV4cHJbXSB7XG4gICAgY29uc3QgdmFsdWVzOiBFeHByLkV4cHJbXSA9IFtdO1xuICAgIGlmICh0aGlzLnBlZWsoKS50eXBlICE9PSBjbG9zZSkge1xuICAgICAgZG8ge1xuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuRG90RG90RG90KSkge1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNwcmVhZCh0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpKTtcbiAgICAgICAgfSBlbHNlIGlmIChjbG9zZSA9PT0gVG9rZW5UeXBlLlJpZ2h0QnJhY2UpIHtcbiAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLnByb3BlcnR5S2V5KCk7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5Db2xvbikgPyB0aGlzLmV4cHJlc3Npb24oKSA6IG5ldyBFeHByLlZhcmlhYmxlKGtleSwga2V5LmxpbmUpO1xuICAgICAgICAgIHZhbHVlcy5wdXNoKG5ldyBFeHByLlNldChudWxsLCBuZXcgRXhwci5LZXkoa2V5LCBrZXkubGluZSksIHZhbHVlLCBrZXkubGluZSkpO1xuICAgICAgICB9IGVsc2UgdmFsdWVzLnB1c2godGhpcy5leHByZXNzaW9uKCkpO1xuICAgICAgfSB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuQ29tbWEpKTtcbiAgICB9XG4gICAgdGhpcy5jb25zdW1lKGNsb3NlLCBtZXNzYWdlKTtcbiAgICByZXR1cm4gdmFsdWVzO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eU5hbWUoKSB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLnBlZWsoKTtcbiAgICAvLyBUaGUgc3ltYm9saWMgJiYgYW5kIHx8IHRva2VucyBzaGFyZSBJRHMgd2l0aCBrZXl3b3JkIGFsaWFzZXMuXG4gICAgcmV0dXJuIHRva2VuLnR5cGUgPT09IFRva2VuVHlwZS5JZGVudGlmaWVyIHx8ICh0b2tlbi50eXBlID49IFRva2VuVHlwZS5BbmQgJiYgdG9rZW4ubGl0ZXJhbCAhPSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJpbWFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IHRva2VuID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgY29uc3QgbGluZSA9IHRva2VuLmxpbmU7XG4gICAgc3dpdGNoICh0b2tlbi50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5GYWxzZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwoZmFsc2UsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVHJ1ZTogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodHJ1ZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5OdWxsOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChudWxsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlVuZGVmaW5lZDogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodW5kZWZpbmVkLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bWJlcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0cmluZzogcmV0dXJuIG5ldyBFeHByLkxpdGVyYWwodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UZW1wbGF0ZTogcmV0dXJuIG5ldyBFeHByLlRlbXBsYXRlKHRva2VuLmxpdGVyYWwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuSWRlbnRpZmllcjpcbiAgICAgICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLkFycm93KSkgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24oW3Rva2VuXSwgdGhpcy5leHByZXNzaW9uKCksIGxpbmUpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuVmFyaWFibGUodG9rZW4sIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdFBhcmVuOiB7XG4gICAgICAgIGNvbnN0IHBhcmFtcyA9IHRoaXMuYXJyb3dQYXJhbXMoKTtcbiAgICAgICAgaWYgKHBhcmFtcykgcmV0dXJuIG5ldyBFeHByLkFycm93RnVuY3Rpb24ocGFyYW1zLCB0aGlzLmV4cHJlc3Npb24oKSwgdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgICBjb25zdCBleHByID0gdGhpcy5leHByZXNzaW9uKCk7XG4gICAgICAgIHRoaXMuY29uc3VtZShUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGV4cHJlc3Npb24nKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkdyb3VwaW5nKGV4cHIsIGV4cHIubGluZSk7XG4gICAgICB9XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0QnJhY2U6IHJldHVybiB0aGlzLmRpY3Rpb25hcnkoKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFja2V0OiB7XG4gICAgICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFja2V0LCAnRXhwZWN0ZWQgXCJdXCIgYWZ0ZXIgYXJyYXknKTtcbiAgICAgICAgcmV0dXJuIG5ldyBFeHByLkxpc3QodmFsdWVzLCB2YWx1ZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLlZvaWQ6IHJldHVybiBuZXcgRXhwci5Wb2lkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5EZWJ1ZzogcmV0dXJuIG5ldyBFeHByLkRlYnVnKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICBkZWZhdWx0OiByZXR1cm4gdGhpcy5lcnJvcihLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04sIHRva2VuLCB7IHRva2VuOiB0b2tlbi5sZXhlbWUgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpY3Rpb25hcnkoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBsaW5lID0gdGhpcy5wcmV2aW91cygpLmxpbmU7XG4gICAgY29uc3QgcHJvcGVydGllcyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRCcmFjZSwgJ0V4cGVjdGVkIFwifVwiIGFmdGVyIG9iamVjdCcpO1xuICAgIHJldHVybiBuZXcgRXhwci5EaWN0aW9uYXJ5KHByb3BlcnRpZXMsIHByb3BlcnRpZXMubGVuZ3RoID8gbGluZSA6IHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJvcGVydHlLZXkoKTogVG9rZW4ge1xuICAgIGNvbnN0IGtleSA9IHRoaXMucGVlaygpO1xuICAgIGNvbnN0IG5hbWVkID0gdGhpcy5wcm9wZXJ0eU5hbWUoKSAmJiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnQgKyAxXS50eXBlID09PSBUb2tlblR5cGUuQ29sb247XG4gICAgaWYgKCFuYW1lZCAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLklkZW50aWZpZXIgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5TdHJpbmcgJiYga2V5LnR5cGUgIT09IFRva2VuVHlwZS5OdW1iZXIpIHtcbiAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZLCBrZXksIHsgdG9rZW46IGtleS5sZXhlbWUgfSk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmFkdmFuY2UoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgVU5FWFBFQ1RFRF9FT0YsIFVOVEVSTUlOQVRFRF9DT01NRU5ULCBVTlRFUk1JTkFURURfU1RSSU5HIH0gZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCB0eXBlIEthc3BlckVycm9yT3B0aW9ucyB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIEVuZCBvZmZzZXQgYWZ0ZXIgYSBjb21tZW50IHN0YXJ0aW5nIGF0IHRoZSBzbGFzaCwgemVybyBmb3IgZGl2aXNpb24sXG4vLyBvciAtMSBmb3IgYW4gdW50ZXJtaW5hdGVkIGJsb2NrLiBMaW5lIGNvbW1lbnRzIGNhbiBlbmQgYXQgRU9GLlxuZXhwb3J0IGZ1bmN0aW9uIGNvbW1lbnRFbmQodGV4dDogc3RyaW5nLCBzbGFzaDogbnVtYmVyKSB7XG4gIGNvbnN0IGtpbmQgPSB0ZXh0W3NsYXNoICsgMV07XG4gIGlmIChraW5kICE9PSBcIi9cIiAmJiBraW5kICE9PSBcIipcIikgcmV0dXJuIDA7XG4gIGNvbnN0IGxpbmUgPSBraW5kID09PSBcIi9cIjtcbiAgY29uc3QgZW5kID0gdGV4dC5pbmRleE9mKGxpbmUgPyBcIlxcblwiIDogXCIqL1wiLCBzbGFzaCArIDIpO1xuICByZXR1cm4gZW5kIDwgMCA/IChsaW5lID8gdGV4dC5sZW5ndGggOiAtMSkgOiBlbmQgKyAobGluZSA/IDEgOiAyKTtcbn1cblxuLy8gc3RhcnQgcG9pbnRzIGp1c3QgcGFzdCB0aGUgb3BlbmVyLiBDb3VudCBpbmRpdmlkdWFsIG9iamVjdCBicmFjZXMsIGlnbm9yaW5nXG4vLyBkZWxpbWl0ZXJzIGluc2lkZSB0aGUgc3RyaW5nIGFuZCBjb21tZW50IGZvcm1zIGFjY2VwdGVkIGJ5IFNjYW5uZXIuXG5leHBvcnQgZnVuY3Rpb24gaW50ZXJwb2xhdGlvbkVuZCh0ZXh0OiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIsIHJhdz86IEthc3BlckVycm9yT3B0aW9ucykge1xuICBsZXQgZGVwdGggPSAwLCBxdW90ZSA9IFwiXCI7XG4gIGZvciAobGV0IGkgPSBzdGFydDsgaSA8IHRleHQubGVuZ3RoOyBpKyspIHtcbiAgICBsZXQgYyA9IHRleHRbaV07XG4gICAgaWYgKHJhdyAmJiBjID09PSBcIiZcIikge1xuICAgICAgaWYgKHRleHQuc3RhcnRzV2l0aChcIiZxdW90O1wiLCBpKSkgYyA9ICdcIic7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJmFwb3M7XCIsIGkpKSBjID0gXCInXCI7XG4gICAgfVxuICAgIGlmIChxdW90ZSkge1xuICAgICAgaWYgKGMgPT09IHF1b3RlKSBxdW90ZSA9IFwiXCI7XG4gICAgfSBlbHNlIGlmIChjID09PSAnXCInIHx8IGMgPT09IFwiJ1wiIHx8IGMgPT09IFwiYFwiKSBxdW90ZSA9IGM7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ7XCIpIGRlcHRoKys7XG4gICAgZWxzZSBpZiAoYyA9PT0gXCJ9XCIpIHtcbiAgICAgIGlmIChkZXB0aCkgZGVwdGgtLTtcbiAgICAgIGVsc2UgaWYgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgfHwgdGV4dFtpICsgMV0gPT09IFwifVwiKSByZXR1cm4gaTtcbiAgICB9IGVsc2UgaWYgKGMgPT09IFwiL1wiKSB7XG4gICAgICBjb25zdCBlbmQgPSBjb21tZW50RW5kKHRleHQsIGkpO1xuICAgICAgaWYgKGVuZCA8IDApIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfQ09NTUVOVCwge30sIHJhdyk7XG4gICAgICBpZiAoZW5kKSBpID0gZW5kIC0gMTtcbiAgICB9XG4gIH1cbiAgaWYgKHF1b3RlKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogcXVvdGUgfSwgcmF3KTtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKFVORVhQRUNURURfRU9GLCB7IGVvZkVycm9yOiBcIlVuY2xvc2VkIGludGVycG9sYXRpb25cIiB9LCByYXcpO1xufVxuXG4vLyBWaXNpdCBlYWNoIHBsYWNlaG9sZGVyIHdpdGggaXRzIHByZWNlZGluZyB0ZXh0IGFuZCByZXR1cm4gdGhlIHRyYWlsaW5nIHRleHQuXG5leHBvcnQgZnVuY3Rpb24gc2NhbkludGVycG9sYXRpb25zKHRleHQ6IHN0cmluZywgbGl0ZXJhbDogYm9vbGVhbiwgdmlzaXQ6IChiZWZvcmU6IHN0cmluZywgc291cmNlOiBzdHJpbmcsIHN0YXJ0OiBudW1iZXIpID0+IHZvaWQpIHtcbiAgLy8gSW4gYCR7e25hbWV9fWAgdGhlIGRvbGxhciBpcyBhIGN1cnJlbmN5IHByZWZpeCBvbiBhIGxlZ2FjeSBwbGFjZWhvbGRlci5cbiAgY29uc3Qgb3BlbiA9IGxpdGVyYWwgPyAvXFx7XFx7fFxcJFxceyg/IVxceykvZyA6IC9cXHtcXHsvZztcbiAgbGV0IGN1cnNvciA9IDA7XG4gIHdoaWxlIChvcGVuLnRlc3QodGV4dCkpIHtcbiAgICBjb25zdCBzdGFydCA9IG9wZW4ubGFzdEluZGV4O1xuICAgIGNvbnN0IGVuZCA9IGludGVycG9sYXRpb25FbmQodGV4dCwgc3RhcnQpO1xuICAgIGlmIChlbmQgPT09IHN0YXJ0KSBjb250aW51ZTtcbiAgICB2aXNpdCh0ZXh0LnNsaWNlKGN1cnNvciwgc3RhcnQgLSAyKSwgdGV4dC5zbGljZShzdGFydCwgZW5kKSwgc3RhcnQpO1xuICAgIGN1cnNvciA9IG9wZW4ubGFzdEluZGV4ID0gZW5kICsgKHRleHRbc3RhcnQgLSAyXSA9PT0gXCIkXCIgPyAxIDogMik7XG4gIH1cbiAgcmV0dXJuIHRleHQuc2xpY2UoY3Vyc29yKTtcbn1cbiIsImV4cG9ydCBjb25zdCBkZXNjcmlwdG9yID0gT2JqZWN0LmdldE93blByb3BlcnR5RGVzY3JpcHRvcjtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzRGlnaXQoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjb2RlID49IDQ4ICYmIGNvZGUgPD0gNTc7XG59XG5cbi8vIEFTQ0lJIGxldHRlcnMsIGRvbGxhciBzaWduIGFuZCB1bmRlcnNjb3JlIGFyZSB2YWxpZCBpZGVudGlmaWVyIHN0YXJ0cy5cbmV4cG9ydCBmdW5jdGlvbiBpc0FscGhhKGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gKGNvZGUgPj0gOTcgJiYgY29kZSA8PSAxMjIpIHx8IChjb2RlID49IDY1ICYmIGNvZGUgPD0gOTApIHx8IGNvZGUgPT09IDM2IHx8IGNvZGUgPT09IDk1O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYU51bWVyaWMoY29kZTogbnVtYmVyKTogYm9vbGVhbiB7XG4gIHJldHVybiBpc0FscGhhKGNvZGUpIHx8IGlzRGlnaXQoY29kZSk7XG59XG4iLCJpbXBvcnQgeyBpc0FscGhhLCBpc0FscGhhTnVtZXJpYywgaXNEaWdpdCB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjb21tZW50RW5kIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0IHsgZGVmaW5pdGlvbnMsIFRva2VuLCB0eXBlIFRva2VuVHlwZSBhcyBUb2tlbklkIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIFRva2VuVHlwZSBmcm9tIFwiLi90eXBlcy90b2tlbi1pZHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gSW5kZXggY2hpbGRyZW4gYnkgY2hhcmFjdGVyIGNvZGUuIEEgbGVhZiBoYXMgbGVuZ3RoIHplcm8uXG5pbnRlcmZhY2UgT3BlcmF0b3IgZXh0ZW5kcyBBcnJheTxPcGVyYXRvcj4ge1xuICB0eXBlPzogVG9rZW5JZDtcbn1cblxuLy8gRWFjaCBwcmVmaXggb2YgYSBtdWx0aS1jaGFyYWN0ZXIgb3BlcmF0b3IgaXMgaXRzZWxmIGEgdmFsaWQgdG9rZW4uXG4vLyBCdWlsZCBhIHByZWZpeCB0cmVlIG9uY2UgdG8gbWF0Y2ggdGhlIGxvbmdlc3Qgc3BlbGxpbmcgd2l0aG91dCBtYWtpbmdcbi8vIHRlbXBvcmFyeSBzdWJzdHJpbmdzIG9uIGVhY2ggc2Nhbi5cbmZ1bmN0aW9uIGxvb2t1cFRhYmxlcygpIHtcbiAgY29uc3Qgd29yZHM6IFJlY29yZDxzdHJpbmcsIFRva2VuSWQ+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgY29uc3Qgcm9vdDogT3BlcmF0b3IgPSBbXTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWUsICwgLi4uc3ltYm9sc10sIGluZGV4KSA9PiB7XG4gICAgY29uc3QgdHlwZSA9IGluZGV4IGFzIFRva2VuSWQ7XG4gICAgaWYgKHR5cGUgPj0gVG9rZW5UeXBlLkFuZCkgd29yZHNbbmFtZS50b0xvd2VyQ2FzZSgpXSA9IHR5cGU7XG4gICAgZm9yIChjb25zdCBzeW1ib2wgb2Ygc3ltYm9scykge1xuICAgICAgbGV0IG5vZGUgPSByb290O1xuICAgICAgZm9yIChjb25zdCBjaGFyIG9mIHN5bWJvbCkge1xuICAgICAgICBub2RlID0gbm9kZVtjaGFyLmNoYXJDb2RlQXQoMCldID8/PSBbXTtcbiAgICAgIH1cbiAgICAgIG5vZGUudHlwZSA9IHR5cGU7XG4gICAgfVxuICB9KTtcbiAgcmV0dXJuIHsgd29yZHM6IHdvcmRzLCBvcGVyYXRvcnM6IHJvb3QgfTtcbn1cbmNvbnN0IHRhYmxlcyA9IC8qIEBfX1BVUkVfXyAqLyBsb29rdXBUYWJsZXMoKTtcblxuLy8gU3RpY2t5IG1hdGNoaW5nIHN0YXJ0cyBhdCB0aGUgZGlnaXQgYWxyZWFkeSByZWNvZ25pemVkIGJ5IHRoZSBzY2FubmVyLlxuLy8gS2VlcCB0aGUgZnVsbCBzcGVsbGluZywgaW5jbHVkaW5nIGFueSBpbmNvbXBsZXRlIGV4cG9uZW50LCBpbiBvbmUgdG9rZW4uXG5jb25zdCBudW1iZXIgPSAvXFxkKyg/OlxcLlxcZCspPyg/OltlRV1bKy1dP1xcZCopPy95O1xuXG5leHBvcnQgY2xhc3MgU2Nhbm5lciB7XG4gIC8qKiBTb3VyY2UgZnJvbSB0aGUgbW9zdCByZWNlbnQgc2Nhbi4gKi9cbiAgcHVibGljIHNvdXJjZTogc3RyaW5nO1xuICAvKiogVG9rZW5zIGVtaXR0ZWQgc28gZmFyLCBpbmNsdWRpbmcgYSBwYXJ0aWFsIHJlc3VsdCBpZiBzY2FubmluZyBmYWlscy4gKi9cbiAgcHVibGljIHRva2VuczogVG9rZW5bXTtcblxuICBwdWJsaWMgc2Nhbihzb3VyY2U6IHN0cmluZyk6IFRva2VuW10ge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIGNvbnN0IHRva2VuczogVG9rZW5bXSA9IFtdO1xuICAgIHRoaXMudG9rZW5zID0gdG9rZW5zO1xuICAgIC8vIENvbHVtbnMgY291bnQgZnJvbSB0aGUgbW9zdCByZWNlbnQgbmV3bGluZSB0byB0aGUgZW5kIG9mIGVhY2ggdG9rZW4uXG4gICAgbGV0IGN1cnJlbnQgPSAwLCBsaW5lID0gMSwgbGluZVN0YXJ0ID0gMDtcblxuICAgIHdoaWxlIChjdXJyZW50IDwgc291cmNlLmxlbmd0aCkge1xuICAgICAgY29uc3Qgc3RhcnQgPSBjdXJyZW50O1xuICAgICAgY29uc3QgY2hhciA9IHNvdXJjZVtjdXJyZW50KytdO1xuICAgICAgaWYgKGNoYXIgPT09IFwiXFxuXCIpIHtcbiAgICAgICAgbGluZSsrO1xuICAgICAgICBsaW5lU3RhcnQgPSBjdXJyZW50O1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGlmIChjaGFyID09PSBcIiBcIiB8fCBjaGFyID09PSBcIlxcdFwiIHx8IGNoYXIgPT09IFwiXFxyXCIpIGNvbnRpbnVlO1xuXG4gICAgICBjb25zdCBjb2RlID0gc291cmNlLmNoYXJDb2RlQXQoc3RhcnQpO1xuICAgICAgY29uc3QgY29tbWVudCA9IGNoYXIgPT09IFwiL1wiICYmIGNvbW1lbnRFbmQoc291cmNlLCBzdGFydCk7XG4gICAgICBsZXQgdHlwZTogVG9rZW5JZCwgdGV4dDogc3RyaW5nLCBsaXRlcmFsOiBzdHJpbmcgfCBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICAgIGlmIChjb21tZW50IHx8IGNoYXIgPT09IFwiJ1wiIHx8IGNoYXIgPT09ICdcIicgfHwgY2hhciA9PT0gXCJgXCIpIHtcbiAgICAgICAgLy8gT25seSBzdHJpbmdzIGFuZCBjb21tZW50cyBjYW4gc3BhbiBsaW5lcy4gQSBtaXNzaW5nIHRlcm1pbmF0b3JcbiAgICAgICAgLy8gc3RpbGwgYWR2YW5jZXMgdG8gRU9GIHNvIHRoZSBkaWFnbm9zdGljIGhhcyB0aGUgcmlnaHQgbG9jYXRpb24uXG4gICAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnQgfHwgc291cmNlLmluZGV4T2YoY2hhciwgY3VycmVudCk7XG4gICAgICAgIHdoaWxlIChjdXJyZW50IDwgKGVuZCA8IDAgPyBzb3VyY2UubGVuZ3RoIDogZW5kKSkge1xuICAgICAgICAgIGlmIChzb3VyY2VbY3VycmVudCsrXSA9PT0gXCJcXG5cIikge1xuICAgICAgICAgICAgbGluZSsrO1xuICAgICAgICAgICAgbGluZVN0YXJ0ID0gY3VycmVudDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGVuZCA8IDApIHtcbiAgICAgICAgICBjb25zdCBsb2NhdGlvbiA9IHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfTtcbiAgICAgICAgICBpZiAoY29tbWVudCkgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX0NPTU1FTlQsIHt9LCBsb2NhdGlvbik7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORywgeyBxdW90ZTogY2hhciB9LCBsb2NhdGlvbik7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbW1lbnQpIGNvbnRpbnVlO1xuICAgICAgICB0eXBlID0gY2hhciA9PT0gXCJgXCIgPyBUb2tlblR5cGUuVGVtcGxhdGUgOiBUb2tlblR5cGUuU3RyaW5nO1xuICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgICBsaXRlcmFsID0gdGV4dC5zbGljZSgxLCAtMSk7XG4gICAgICB9IGVsc2UgaWYgKGlzQWxwaGEoY29kZSkpIHtcbiAgICAgICAgd2hpbGUgKGlzQWxwaGFOdW1lcmljKHNvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpKSkgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IHRhYmxlcy53b3Jkc1t0ZXh0LnRvTG93ZXJDYXNlKCldID8/IFRva2VuVHlwZS5JZGVudGlmaWVyO1xuICAgICAgICBsaXRlcmFsID0gdGV4dDtcbiAgICAgIH0gZWxzZSBpZiAoaXNEaWdpdChjb2RlKSkge1xuICAgICAgICBudW1iZXIubGFzdEluZGV4ID0gc3RhcnQ7XG4gICAgICAgIG51bWJlci50ZXN0KHNvdXJjZSk7XG4gICAgICAgIGN1cnJlbnQgPSBudW1iZXIubGFzdEluZGV4O1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgdHlwZSA9IFRva2VuVHlwZS5OdW1iZXI7XG4gICAgICAgIGxpdGVyYWwgPSBOdW1iZXIodGV4dCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsZXQgb3AgPSB0YWJsZXMub3BlcmF0b3JzW2NvZGVdO1xuICAgICAgICBpZiAoIW9wKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIsIHsgY2hhcjogY2hhciB9LFxuICAgICAgICAgICAgeyBzb3VyY2U6IHNvdXJjZSwgbGluZTogbGluZSwgY29sOiBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSB9KTtcbiAgICAgICAgfVxuICAgICAgICB3aGlsZSAob3AubGVuZ3RoKSB7XG4gICAgICAgICAgY29uc3QgbG9uZ2VyID0gb3Bbc291cmNlLmNoYXJDb2RlQXQoY3VycmVudCldO1xuICAgICAgICAgIGlmICghbG9uZ2VyKSBicmVhaztcbiAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgb3AgPSBsb25nZXI7XG4gICAgICAgIH1cbiAgICAgICAgdHlwZSA9IG9wLnR5cGU7XG4gICAgICAgIHRleHQgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnJlbnQpO1xuICAgICAgfVxuICAgICAgdG9rZW5zLnB1c2gobmV3IFRva2VuKHR5cGUsIHRleHQsIGxpdGVyYWwsIGxpbmUsIGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxKSk7XG4gICAgfVxuICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbihUb2tlblR5cGUuRW9mLCBcIlwiLCBudWxsLCBsaW5lLCAwKSk7XG4gICAgcmV0dXJuIHRva2VucztcbiAgfVxufVxuIiwiLy8gVjggbWF5IGtlZXAgZXZlcnkgcmVjZWl2ZXIgb24gdGhlIGNhbGwgc3RhY2sgcmVhY2hhYmxlIHZpYSBzaWduYWwucmVhc29uLlxuLy8gUmVzb2x2ZSB0aGUgbGF6eSBzdGFjayBiZWZvcmUgc2hhcmluZyBhIGZyZXNoIGNhbmNlbGxhdGlvbiB3aXRoIGxpc3RlbmVycy5cbmV4cG9ydCBmdW5jdGlvbiBhYm9ydE93bmVyKG93bmVyPzogQWJvcnRDb250cm9sbGVyKSB7XG4gIGlmICghb3duZXIpIHJldHVybjtcbiAgY29uc3QgcmVhc29uID0gbmV3IERPTUV4Y2VwdGlvbihcIk9wZXJhdGlvbiBhYm9ydGVkXCIsIFwiQWJvcnRFcnJvclwiKTtcbiAgdHJ5IHsgdm9pZCByZWFzb24uc3RhY2s7IH0gY2F0Y2ggeyAvKiBjdXN0b20gc3RhY2sgZm9ybWF0dGVyICovIH1cbiAgb3duZXIuYWJvcnQocmVhc29uKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9uQWJvcnQoc2lnbmFsOiBBYm9ydFNpZ25hbCB8IHVuZGVmaW5lZCwgc3RvcDogKCkgPT4gdm9pZCkge1xuICBpZiAoc2lnbmFsPy5hYm9ydGVkKSBzdG9wKCk7XG4gIGVsc2Ugc2lnbmFsPy5hZGRFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCwgeyBvbmNlOiB0cnVlIH0pO1xufVxuIiwiLy8vIDxyZWZlcmVuY2UgbGliPVwiZXMyMDIxLndlYWtyZWZcIiAvPlxuXG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuXG5leHBvcnQgdHlwZSBFcnJvclBoYXNlID0gJ3JlbmRlcicgfCAnd2F0Y2hlcicgfCAnZXZlbnQnO1xuXG5leHBvcnQgdHlwZSBFcnJvckhhbmRsZXJGbiA9IChcbiAgZXJyb3I6IEVycm9yLFxuICBjb250ZXh0OiB7IGNvbXBvbmVudD86IGFueTsgcGhhc2U6IEVycm9yUGhhc2UgfVxuKSA9PiB2b2lkO1xuXG5sZXQgZ2xvYmFsSGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCBudWxsID0gbnVsbDtcblxuZXhwb3J0IGZ1bmN0aW9uIHNldEVycm9ySGFuZGxlcihoYW5kbGVyOiBFcnJvckhhbmRsZXJGbiB8IHVuZGVmaW5lZCk6IHZvaWQge1xuICBnbG9iYWxIYW5kbGVyID0gaGFuZGxlciA/PyBudWxsO1xufVxuXG4vLyBUaHJvd24gdmFsdWVzIG1heSBsYWNrIGEgcHJvdG90eXBlIG9yIHRocm93IGR1cmluZyBjb252ZXJzaW9uLlxuZnVuY3Rpb24gbm9ybWFsaXplKGVycm9yOiB1bmtub3duKSB7XG4gIHRyeSB7IHJldHVybiBlcnJvciBpbnN0YW5jZW9mIEVycm9yID8gZXJyb3IgOiBuZXcgRXJyb3IoU3RyaW5nKGVycm9yKSk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gbmV3IEVycm9yKFwiVW5rbm93biBlcnJvclwiKTsgfVxufVxuXG50eXBlIFJlcG9ydCA9IChlcnJvcjogdW5rbm93bikgPT4gdm9pZDtcbi8vIENvbnN1bWVycyB0YXJnZXRpbmcgRVMyMDIwIG5lZWQgbm8gYW1iaWVudCBXZWFrUmVmIGRlY2xhcmF0aW9uLlxudHlwZSBSZWZlcmVuY2U8VD4gPSB7IGRlcmVmKCk6IFQgfCB1bmRlZmluZWQgfTtcbmNvbnN0IGhhbmRsZXJzID0gLyogQF9fUFVSRV9fICovIG5ldyBXZWFrTWFwPG9iamVjdCwgV2Vha01hcDxSZWZlcmVuY2U8b2JqZWN0PiwgUmVwb3J0Pj4oKTtcblxuZXhwb3J0IGZ1bmN0aW9uIHdlYWs8VCBleHRlbmRzIG9iamVjdD4ob3duZXI6IFQpOiBSZWZlcmVuY2U8VD4gfCBmYWxzZSB7XG4gIHJldHVybiB0eXBlb2YgV2Vha1JlZiAhPT0gXCJ1bmRlZmluZWRcIiAmJiBuZXcgV2Vha1JlZihvd25lcik7XG59XG5cbi8vIEEgcGVuZGluZyBwcm9taXNlIGNhbiBvdXRsaXZlIGFuIGVudGlyZSBhcHAuIEtlZXAgdGhlIHJlcG9ydGVyIGFsaXZlIG9ubHlcbi8vIHdoaWxlIGJvdGggaXRzIG93bmVyIGFuZCB0aGlzIHBhcnRpY3VsYXIgcHJvbWlzZSByZWFjdGlvbiBhcmUgcmVhY2hhYmxlLlxuZnVuY3Rpb24gcmVqZWN0KHJlZjogUmVmZXJlbmNlPG9iamVjdD4sIGVycm9yOiB1bmtub3duKSB7XG4gIGNvbnN0IG93bmVyID0gcmVmLmRlcmVmKCk7XG4gIGlmIChvd25lcikgaGFuZGxlcnMuZ2V0KG93bmVyKT8uZ2V0KHJlZik/LihlcnJvcik7XG59XG5cbi8vIEtlZXAgYXdhaXQgaW4gaXRzIG93biBmcmFtZSBzbyBhIHN1c3BlbmRlZCBjb250aW51YXRpb24gY2Fubm90IHJldGFpbiB0aGVcbi8vIG93bmVyLiBOYXRpdmUgYXNzaW1pbGF0aW9uIGFsc28gaGFuZGxlcyB0aGVuYWJsZXMgd2l0aG91dCByZWFkaW5nIHRoZW4gdHdpY2UuXG5hc3luYyBmdW5jdGlvbiBzZXR0bGUocmVzdWx0OiB1bmtub3duLCByZXBvcnQ6IFJlcG9ydCkge1xuICB0cnkgeyBhd2FpdCByZXN1bHQ7IH0gY2F0Y2ggKGVycm9yKSB7IHJlcG9ydChlcnJvcik7IH1cbn1cblxuZnVuY3Rpb24gcmVuZGVyRmFpbHVyZShvd25lcjogb2JqZWN0IHwgdW5kZWZpbmVkLCBlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgb3duZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb2JzZXJ2ZVJlc3VsdChyZXN1bHQ6IHVua25vd24sIG93bmVyPzogb2JqZWN0LCByZXBvcnQ/OiBSZXBvcnQpIHtcbiAgaWYgKCFyZXN1bHQgfHwgKHR5cGVvZiByZXN1bHQgIT09IFwib2JqZWN0XCIgJiYgdHlwZW9mIHJlc3VsdCAhPT0gXCJmdW5jdGlvblwiKSkgcmV0dXJuO1xuICAvLyBBdm9pZCBzY2hlZHVsaW5nIHdvcmsgZm9yIHN5bmNocm9ub3VzIG9iamVjdCByZXN1bHRzLiBGb3IgYSBjdXN0b21cbiAgLy8gdGhlbmFibGUsIHJlYWQgdGhlIG1ldGhvZCBvbmNlIGFuZCBrZWVwIG9ubHkgaXRzIGFkb3B0ZWQgcHJvbWlzZS5cbiAgdHJ5IHtcbiAgICBpZiAoIShyZXN1bHQgaW5zdGFuY2VvZiBQcm9taXNlKSkge1xuICAgICAgY29uc3QgdGhlbiA9IChyZXN1bHQgYXMgUHJvbWlzZUxpa2U8dW5rbm93bj4pLnRoZW47XG4gICAgICBpZiAodHlwZW9mIHRoZW4gIT09IFwiZnVuY3Rpb25cIikgcmV0dXJuO1xuICAgICAgcmVzdWx0ID0gUHJvbWlzZS5yZXNvbHZlKHsgdGhlbjogRnVuY3Rpb24ucHJvdG90eXBlLmJpbmQuY2FsbCh0aGVuLCByZXN1bHQpIH0pO1xuICAgIH1cbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICByZXN1bHQgPSBQcm9taXNlLnJlamVjdChlcnJvcik7XG4gIH1cbiAgcmVwb3J0ID8/PSByZW5kZXJGYWlsdXJlLmJpbmQobnVsbCwgb3duZXIpO1xuICBjb25zdCByZWYgPSBvd25lciAmJiB3ZWFrKG93bmVyKTtcbiAgaWYgKHJlZikge1xuICAgIGxldCBwZW5kaW5nID0gaGFuZGxlcnMuZ2V0KG93bmVyKTtcbiAgICBpZiAoIXBlbmRpbmcpIGhhbmRsZXJzLnNldChvd25lciwgcGVuZGluZyA9IG5ldyBXZWFrTWFwKCkpO1xuICAgIHBlbmRpbmcuc2V0KHJlZiwgcmVwb3J0KTtcbiAgICAvLyBBIGNsb3N1cmUgaGVyZSBjYW4gY2FwdHVyZSBvd25lciBhZnRlciBtaW5pZmllciBpbmxpbmluZy5cbiAgICByZXBvcnQgPSByZWplY3QuYmluZChudWxsLCByZWYpO1xuICB9XG4gIHZvaWQgc2V0dGxlKHJlc3VsdCwgcmVwb3J0KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJ1blRhc2soaW5zdGFuY2U6IENvbXBvbmVudCB8IHVuZGVmaW5lZCwgdGFzazogKCgpID0+IHZvaWQpIHwgXCJvbkNoYW5nZXNcIiB8IFwib25SZW5kZXJcIiB8IFwib25EZXN0cm95XCIpIHtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlUmVzdWx0KHR5cGVvZiB0YXNrID09PSBcImZ1bmN0aW9uXCIgPyB0YXNrKCkgOiBpbnN0YW5jZVt0YXNrXT8uKCksIGluc3RhbmNlKTtcbiAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBoYW5kbGVFcnJvcihlcnJvcjogdW5rbm93biwgcGhhc2U6IEVycm9yUGhhc2UsIGNvbXBvbmVudD86IGFueSk6IHZvaWQge1xuICBjb25zdCBlcnIgPSBub3JtYWxpemUoZXJyb3IpO1xuICBjb25zdCBsb2cgPSAoKSA9PiB7XG4gICAgdHJ5IHsgY29uc29sZS5lcnJvcihgW0thc3Blcl0gRXJyb3IgZHVyaW5nICR7cGhhc2V9OmAsIGVycik7IH1cbiAgICBjYXRjaCB7IC8qIGEgYnJva2VuIGxvZ2dlciBtdXN0IG5vdCBpbnRlcnJ1cHQgb3RoZXIgYXBwbGljYXRpb25zICovIH1cbiAgfTtcbiAgY29uc3QgZmFsbGJhY2sgPSAoKSA9PiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGhhbmRsZXIgPSBjb21wb25lbnQ/LnRyYW5zcGlsZXI/Lm9uRXJyb3IgPz8gZ2xvYmFsSGFuZGxlcjtcbiAgICAgIGlmIChoYW5kbGVyKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChoYW5kbGVyKGVyciwgeyBjb21wb25lbnQ6IGNvbXBvbmVudCwgcGhhc2U6IHBoYXNlIH0pLCBjb21wb25lbnQsIGxvZyk7XG4gICAgfSBjYXRjaCB7IC8qIGxvZyB0aGUgb3JpZ2luYWwgZmFpbHVyZSAqLyB9XG4gICAgbG9nKCk7XG4gIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9jYWwgPSBjb21wb25lbnQ/Lm9uRXJyb3I7XG4gICAgaWYgKHR5cGVvZiBsb2NhbCA9PT0gXCJmdW5jdGlvblwiKSByZXR1cm4gb2JzZXJ2ZVJlc3VsdChSZWZsZWN0LmFwcGx5KGxvY2FsLCBjb21wb25lbnQsIFtlcnIsIHBoYXNlXSksIGNvbXBvbmVudCwgZmFsbGJhY2spO1xuICB9IGNhdGNoIHsgLyogdHJ5IHRoZSBhcHBsaWNhdGlvbiBoYW5kbGVyICovIH1cbiAgZmFsbGJhY2soKTtcbn1cbiIsImltcG9ydCB7IG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5cbnR5cGUgTGlzdGVuZXIgPSAoKSA9PiB2b2lkO1xuLy8gVGhlIHNhbWUgY2FsbGFibGUgb3ducyBpdHMgcmVhZCBjdXJzb3IsIGRlcGVuZGVuY2llcyBhbmQgcXVldWUgZW50cnkuXG50eXBlIFN1YnNjcmliZXIgPSBMaXN0ZW5lciAmIHtcbiAgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT47XG4gIC8vIFVuZGVmaW5lZCBtZWFucyBpZGxlLiBOdWxsIHF1ZXVlcyBhIHJ1biB3aXRoIG5vIGluY29taW5nIHdyaXRlLlxuICBjYXVzZT86IFdyaXRlIHwgbnVsbDtcbiAgY3Vyc29yPzogbnVtYmVyO1xuICBkZXBzPzogU2lnbmFsPGFueT5bXTtcbiAgc3RvcHBlZD86IGJvb2xlYW47XG4gIHJ1bm5pbmc/OiBib29sZWFuO1xufTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUXVldWVkKHJ1bj86IFN1YnNjcmliZXIpIHtcbiAgcmV0dXJuIHJ1bj8uY2F1c2UgIT09IHVuZGVmaW5lZDtcbn1cblxuLy8gVGhlIGZpcnN0IHRyYWNrZWQgcmVhZCBhbHdheXMgaW5zdGFsbHMgYSBwcml2YXRlIGxpc3QuIEJpbmRpbmdzIHRoYXRcbi8vIHJlYWQgb25seSBwbGFpbiB2YWx1ZXMgbmV2ZXIgbmVlZCB0byBhbGxvY2F0ZSBhIGRlcGVuZGVuY3kgYXJyYXkuXG5jb25zdCBlbXB0eURlcGVuZGVuY2llczogU2lnbmFsPGFueT5bXSA9IFtdO1xubGV0IGFjdGl2ZUVmZmVjdDogU3Vic2NyaWJlciB8IHVuZGVmaW5lZDtcblxuLy8gQSBzdHJ1Y3R1cmFsIHJlbmRlciBtYXkgYmUgY2FuY2VsZWQuIExlYXZlIHRoZSBjdXJyZW50IGJpbmRpbmcnc1xuLy8gc3Vic2NyaXB0aW9ucyBpbnRhY3QgdW50aWwgaXQgaXMgYWN0dWFsbHkgcmVmcmVzaGVkIG9yIGRpc3Bvc2VkLlxuZXhwb3J0IGZ1bmN0aW9uIHJldGFpbkRlcGVuZGVuY2llcygpIHtcbiAgaWYgKGFjdGl2ZUVmZmVjdCkgYWN0aXZlRWZmZWN0LmN1cnNvciA9IGFjdGl2ZUVmZmVjdC5kZXBzLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gdHJpbShvYnNlcnZlcjogU3Vic2NyaWJlciwgbGVuZ3RoOiBudW1iZXIpIHtcbiAgd2hpbGUgKG9ic2VydmVyLmRlcHMubGVuZ3RoID4gbGVuZ3RoKSBvYnNlcnZlci5kZXBzLnBvcCgpIS51bnN1YnNjcmliZShvYnNlcnZlcik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB1bnRyYWNrZWQ8VD4oZm46ICgpID0+IFQpOiBUIHtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJldHVybiBmbigpOyB9IGZpbmFsbHkgeyBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7IH1cbn1cblxubGV0IGJhdGNoRGVwdGggPSAwO1xubGV0IGZsdXNoaW5nID0gZmFsc2U7XG5jb25zdCBjb21wdXRlZFF1ZXVlOiBDb21wdXRlZFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBnZW5lcmF0aW9uID0gMTtcbmxldCBtYXJrSW5kZXggPSAwO1xuLy8gTm9uemVybyB3aGlsZSByZWZyZXNoaW5nIGRlcml2ZWQgY2FsbGJhY2tzLiBOZXN0ZWQgcmVhZHMgcHVsbCBpbW1lZGlhdGVseS5cbmxldCBuZXN0aW5nID0gMDtcbmxldCBsaW1pdDogRXJyb3IgfCB1bmRlZmluZWQ7XG5sZXQgc2V0dGxlbWVudCA9IDA7XG4vLyBEaXJlY3QgcmVhZHMgY2FuIHRocm93IGltbWVkaWF0ZWx5LiBTdXJmYWNlIHRoZSBmaXJzdCBxdWV1ZWQgZmFpbHVyZSBhZnRlclxuLy8gYWxsIG90aGVyIHN1YnNjcmliZXJzIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHJ1bi5cbmxldCBmYWlsdXJlOiB7IGVycm9yOiB1bmtub3duIH0gfCB1bmRlZmluZWQ7XG5jb25zdCBlZmZlY3RzOiBTdWJzY3JpYmVyW10gPSBbXTtcbmNvbnN0IG5vdGlmaWNhdGlvbnM6IExpc3RlbmVyW10gPSBbXTtcbi8vIFB1cmUgY29tcHV0ZWQgcHJvcGFnYXRpb24gcGFzc2VzIHRoZSBpbmNvbWluZyBsaW5rIHRocm91Z2ggdW5jaGFuZ2VkLlxuLy8gQ291bnQgZWFjaCBkZXN0aW5hdGlvbiBvbmNlIHBlciBydW4sIGtlZXBpbmcgaW5kaXZpZHVhbCBub3RpZmljYXRpb25zIGRpc3RpbmN0LlxudHlwZSBXcml0ZSA9IHsgdGFyZ2V0OiBTaWduYWw8YW55PjsgcGFyZW50OiBXcml0ZSB8IG51bGw7IHJlcGxheXM/OiBudW1iZXIgfTtcbmxldCBjYXVzZTogV3JpdGUgfCBudWxsID0gbnVsbDtcbmxldCBkZXN0aW5hdGlvbnM6IChXcml0ZSAmIHsgb3RoZXJzPzogU2V0PFNpZ25hbDxhbnk+PiB9KSB8IHVuZGVmaW5lZDtcbnR5cGUgQW5jZXN0cnkgPSBXZWFrU2V0PFdyaXRlPjtcbmxldCBydW5zOiBNYXA8U2lnbmFsPGFueT4sIG51bWJlciB8IEFuY2VzdHJ5PiB8IHVuZGVmaW5lZDtcbmxldCB3YXRjaGVyOiBXYXRjaGVyPGFueT4gfCB1bmRlZmluZWQ7XG5sZXQgYmxvY2tlZDogTWFwPFdhdGNoZXI8YW55PiwgV3JpdGU+IHwgdW5kZWZpbmVkO1xuXG5mdW5jdGlvbiBmaXJzdFdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4sIGxpbms6IFdyaXRlIHwgbnVsbCwgaGlzdG9yeT86IEFuY2VzdHJ5KSB7XG4gIC8vIEEgbWlzcyBydWxlcyBvdXQgZXZlcnkgYW5jZXN0b3IgdmlzaXRlZC4gQ2FjaGUganVzdCB0aGUgbWlkcG9pbnQgc29cbiAgLy8gc2libGluZyByZWxheXMgc2hhcmUgcHJvZ3Jlc3Mgd2l0aG91dCByZXRhaW5pbmcgdGhlIGVudGlyZSBwYXRoLlxuICBsZXQgZmlyc3Q6IFdyaXRlIHwgdW5kZWZpbmVkO1xuICBsZXQgbWlkZGxlID0gbGluaywgc3RlcCA9IGZhbHNlO1xuICBmb3IgKDsgbGluayAmJiAhaGlzdG9yeT8uaGFzKGxpbmspOyBsaW5rID0gbGluay5wYXJlbnQpIHtcbiAgICBpZiAobGluay50YXJnZXQgPT09IHRhcmdldCkgZmlyc3QgPSBsaW5rO1xuICAgIGlmIChzdGVwKSBtaWRkbGUgPSBtaWRkbGUucGFyZW50O1xuICAgIHN0ZXAgPSAhc3RlcDtcbiAgfVxuICBpZiAoIWZpcnN0KSBoaXN0b3J5Py5hZGQobWlkZGxlKTtcbiAgcmV0dXJuIGZpcnN0O1xufVxuXG5mdW5jdGlvbiB0cmFjZVdyaXRlKHRhcmdldDogU2lnbmFsPGFueT4pIHtcbiAgaWYgKCFmbHVzaGluZyAmJiAhbmVzdGluZykgcmV0dXJuIG51bGw7XG4gIGNvbnN0IGxpbms6IFdyaXRlID0geyB0YXJnZXQ6IHRhcmdldCwgcGFyZW50OiBjYXVzZSB9O1xuICBpZiAoIWNhdXNlIHx8IGRlc3RpbmF0aW9ucz8udGFyZ2V0ID09PSB0YXJnZXQgfHwgZGVzdGluYXRpb25zPy5vdGhlcnM/Lmhhcyh0YXJnZXQpKSByZXR1cm4gbGluaztcbiAgcnVucyA/Pz0gbmV3IE1hcCgpO1xuICBjb25zdCBoaXN0b3J5ID0gcnVucy5nZXQodGFyZ2V0KSA/PyAwO1xuICAvLyBPbmx5IGNoZWNrIGFuY2VzdHJ5IG9uY2UgYSBzaWduYWwgaXMgd3JpdHRlbiBmcmVxdWVudGx5IGluIHRoaXMgZmx1c2guXG4gIGlmICh0eXBlb2YgaGlzdG9yeSA9PT0gXCJudW1iZXJcIikge1xuICAgIHJ1bnMuc2V0KHRhcmdldCwgaGlzdG9yeSA8IDk5ID8gaGlzdG9yeSArIDEgOiBuZXcgV2Vha1NldCgpKTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBmaXJzdCA9IGZpcnN0V3JpdGUodGFyZ2V0LCBjYXVzZSwgaGlzdG9yeSk7XG4gICAgaWYgKGZpcnN0ICYmIChmaXJzdC5yZXBsYXlzID0gKGZpcnN0LnJlcGxheXMgPz8gMCkgKyAxKSA+PSAxMDApIHtcbiAgICAgIGlmICh3YXRjaGVyKSAoYmxvY2tlZCA/Pz0gbmV3IE1hcCgpKS5zZXQod2F0Y2hlciwgZmlyc3QpO1xuICAgICAgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgc2lnbmFsIHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICB9XG4gIH1cbiAgaWYgKCFkZXN0aW5hdGlvbnMpIGRlc3RpbmF0aW9ucyA9IGxpbms7XG4gIGVsc2UgKGRlc3RpbmF0aW9ucy5vdGhlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHRhcmdldCk7XG4gIHJldHVybiBsaW5rO1xufVxuXG4vLyBCb3RoIGFuIGVmZmVjdCBhbmQgdGhlIG9ic2VydmVyIGJlaGluZCBhIGNvbXB1dGVkIG93biB0aGVpciBxdWV1ZWQgd3JpdGUuXG4vLyBDbGVhciBpdCBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzdWJzZXF1ZW50IGNoYW5nZSBjYW4gZW5xdWV1ZSBhbm90aGVyIHJ1bi5cbmZ1bmN0aW9uIGRpc3BhdGNoKHJ1bjogU3Vic2NyaWJlcikge1xuICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gdW5kZWZpbmVkO1xuICBjYXVzZSA9IHJ1bi5jYXVzZSE7XG4gIHJ1bi5jYXVzZSA9IHVuZGVmaW5lZDtcbiAgdHJ5IHsgcnVuKCk7IH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgfVxufVxuXG4vLyBQb3AgYSBzaW5nbGUgZW50cnkgc28gcmVwZWF0ZWQgdXBkYXRlcyBjYW4gcmV1c2UgdGhlIGFycmF5IHN0b3JhZ2UuXG4vLyBMYXJnZXIgYmF0Y2hlcyByZWxlYXNlIGFsbCBlbnRyaWVzIHRvZ2V0aGVyLlxuZnVuY3Rpb24gY2xlYXJRdWV1ZShxdWV1ZTogTGlzdGVuZXJbXSkge1xuICBpZiAocXVldWUubGVuZ3RoID09PSAxKSBxdWV1ZS5wb3AoKTtcbiAgZWxzZSBpZiAocXVldWUubGVuZ3RoKSBxdWV1ZS5sZW5ndGggPSAwO1xufVxuXG5mdW5jdGlvbiBmbHVzaCgpIHtcbiAgaWYgKGJhdGNoRGVwdGggfHwgZmx1c2hpbmcpIHJldHVybjtcbiAgZmx1c2hpbmcgPSB0cnVlO1xuICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgbGV0IGVmZmVjdEluZGV4ID0gMCwgaW5kZXggPSAwO1xuICB0cnkge1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBpZiAoY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIENvbXB1dGVkU2lnbmFsLnNldHRsZSgpO1xuICAgICAgaWYgKGVmZmVjdEluZGV4IDwgZWZmZWN0cy5sZW5ndGgpIHtcbiAgICAgICAgZGlzcGF0Y2goZWZmZWN0c1tlZmZlY3RJbmRleCsrXSk7XG4gICAgICB9IGVsc2UgaWYgKGluZGV4IDwgbm90aWZpY2F0aW9ucy5sZW5ndGgpIHtcbiAgICAgICAgdHJ5IHsgbm90aWZpY2F0aW9uc1tpbmRleCsrXSgpOyB9IGNhdGNoIChlcnJvcikgeyB3YXRjaGVyRXJyb3IoZXJyb3IpOyB9XG4gICAgICB9IGVsc2UgYnJlYWs7XG4gICAgfVxuICB9IGZpbmFsbHkge1xuICAgIGNhdXNlID0gbnVsbDtcbiAgICB3YXRjaGVyID0gZGVzdGluYXRpb25zID0gcnVucyA9IGJsb2NrZWQgPSB1bmRlZmluZWQ7XG4gICAgY2xlYXJRdWV1ZShlZmZlY3RzKTtcbiAgICBjbGVhclF1ZXVlKG5vdGlmaWNhdGlvbnMpO1xuICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICBmbHVzaGluZyA9IGZhbHNlO1xuICB9XG4gIGlmIChmYWlsdXJlKSB7XG4gICAgY29uc3QgeyBlcnJvciB9ID0gZmFpbHVyZTtcbiAgICBmYWlsdXJlID0gdW5kZWZpbmVkO1xuICAgIHRocm93IGVycm9yO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdhdGNoZXJFcnJvcihlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihlcnJvciwgXCJ3YXRjaGVyXCIpO1xufVxuXG50eXBlIFdhdGNoZXI8VD4gPSAobmV3VmFsdWU6IFQsIG9sZFZhbHVlOiBUKSA9PiB2b2lkO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNpZ25hbE9wdGlvbnMge1xuICBzaWduYWw/OiBBYm9ydFNpZ25hbDtcbn1cblxuZXhwb3J0IGNsYXNzIFNpZ25hbDxUPiB7XG4gIHByb3RlY3RlZCBfdmFsdWU6IFQ7XG4gIHByaXZhdGUgc3Vic2NyaWJlcnM6IE1hcDxTdWJzY3JpYmVyLCBudW1iZXI+IHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICBwcml2YXRlIHdhdGNoZXJzPzogU2V0PFdhdGNoZXI8VD4+O1xuXG4gIGNvbnN0cnVjdG9yKGluaXRpYWxWYWx1ZTogVCkge1xuICAgIHRoaXMuX3ZhbHVlID0gaW5pdGlhbFZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRyYWNrKCkge1xuICAgIGNvbnN0IG9ic2VydmVyID0gYWN0aXZlRWZmZWN0O1xuICAgIGlmICghb2JzZXJ2ZXIgfHwgb2JzZXJ2ZXIuc3RvcHBlZCkgcmV0dXJuO1xuICAgIC8vIE1vc3QgcnVucyByZWFkIHRoZSBzYW1lIHNpZ25hbHMgaW4gb3JkZXIuIEtlZXAgdGhhdCBwcmVmaXggc3Vic2NyaWJlZFxuICAgIC8vIGFuZCBvbmx5IHJlcGxhY2UgdGhlIHRhaWwgd2hlbiBhIGJyYW5jaCBjaGFuZ2VzLlxuICAgIGlmIChvYnNlcnZlci5kZXBzW29ic2VydmVyLmN1cnNvcl0gIT09IHRoaXMpIHtcbiAgICAgIGNvbnN0IGluZGV4ID0gdGhpcy5zdWJzY3JpYmVycz8uZ2V0KG9ic2VydmVyKTtcbiAgICAgIGlmIChpbmRleCAhPT0gdW5kZWZpbmVkICYmIGluZGV4IDwgb2JzZXJ2ZXIuY3Vyc29yKSByZXR1cm47XG4gICAgICAvLyBBIHNpbmdsZSBkZXBlbmRlbmN5IGlzIGNvbW1vbi4gU3RhcnQgd2l0aCBvbmUgc2xvdCBhbmQgcmV1c2UgdGhlXG4gICAgICAvLyBzYW1lIGFycmF5IHdoZW4gbGF0ZXIgcnVucyBjaGFuZ2UgdGhlIGZpcnN0IGRlcGVuZGVuY3kuXG4gICAgICBpZiAoIW9ic2VydmVyLmRlcHMubGVuZ3RoKSBvYnNlcnZlci5kZXBzID0gW3RoaXNdO1xuICAgICAgZWxzZSB7XG4gICAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgICAgIG9ic2VydmVyLmRlcHMucHVzaCh0aGlzKTtcbiAgICAgIH1cbiAgICAgICh0aGlzLnN1YnNjcmliZXJzID8/PSBuZXcgTWFwKCkpLnNldChvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICB9XG4gICAgb2JzZXJ2ZXIuY3Vyc29yKys7XG4gIH1cblxuICBnZXQgdmFsdWUoKTogVCB7XG4gICAgdGhpcy50cmFjaygpO1xuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCBub3RpZnkobWFya09ubHkgPSBmYWxzZSwgc291cmNlID0gY2F1c2UpIHtcbiAgICBpZiAoIXRoaXMuc3Vic2NyaWJlcnMpIHJldHVybjtcbiAgICBmb3IgKGNvbnN0IFtzdWIsIGluZGV4XSBvZiB0aGlzLnN1YnNjcmliZXJzKSB7XG4gICAgICAvLyBEdXJpbmcgZXZhbHVhdGlvbiBvbmx5IHRoZSBhbHJlYWR5LXJlYWQgcHJlZml4IGlzIGxpdmUuIFRoaXMgYWxzb1xuICAgICAgLy8gYXBwbGllcyB3aGVuIGEgbmVzdGVkIG9ic2VydmVyIGlzIHJ1bm5pbmcgb24gYmVoYWxmIG9mIGl0cyBwYXJlbnQuXG4gICAgICBpZiAoaW5kZXggPj0gc3ViLmN1cnNvcikgY29udGludWU7XG4gICAgICBjb25zdCBpdGVtID0gc3ViLmRlcml2ZWQ7XG4gICAgICBpZiAobWFya09ubHkpIHtcbiAgICAgICAgaWYgKCFpdGVtIHx8IGl0ZW0ubWFya2VkID09PSBnZW5lcmF0aW9uKSBjb250aW51ZTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGlmIChpc1F1ZXVlZChzdWIpKSBjb250aW51ZTtcbiAgICAgICAgc3ViLmNhdXNlID0gc291cmNlO1xuICAgICAgfVxuICAgICAgaWYgKGl0ZW0pIHtcbiAgICAgICAgaXRlbS5tYXJrZWQgPSBnZW5lcmF0aW9uO1xuICAgICAgICBjb21wdXRlZFF1ZXVlLnB1c2goaXRlbSk7XG4gICAgICB9IGVsc2UgZWZmZWN0cy5wdXNoKHN1Yik7XG4gICAgfVxuICB9XG5cbiAgc2V0IHZhbHVlKG5ld1ZhbHVlOiBUKSB7XG4gICAgaWYgKHRoaXMuX3ZhbHVlICE9PSBuZXdWYWx1ZSkge1xuICAgICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzICYmICF0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGxldCBzb3VyY2UgPSBjYXVzZTtcbiAgICAgIGlmICh0aGlzLndyaXRhYmxlKSB7XG4gICAgICAgIGlmIChhY3RpdmVFZmZlY3Q/LmRlcml2ZWQgJiYgKHRoaXMuc3Vic2NyaWJlcnM/LmdldChhY3RpdmVFZmZlY3QpID8/IEluZmluaXR5KSA8IGFjdGl2ZUVmZmVjdC5jdXJzb3IpIHtcbiAgICAgICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIH1cbiAgICAgICAgc291cmNlID0gdHJhY2VXcml0ZSh0aGlzKTtcbiAgICAgICAgaWYgKCFzb3VyY2UgJiYgdGhpcy53YXRjaGVycykgc291cmNlID0geyB0YXJnZXQ6IHRoaXMsIHBhcmVudDogbnVsbCB9O1xuICAgICAgfVxuICAgICAgY29uc3Qgb2xkVmFsdWUgPSB0aGlzLl92YWx1ZTtcbiAgICAgIHRoaXMuX3ZhbHVlID0gbmV3VmFsdWU7XG4gICAgICB0aGlzLm5vdGlmeShmYWxzZSwgc291cmNlKTtcbiAgICAgIGlmICh0aGlzLndhdGNoZXJzKSBmb3IgKGNvbnN0IGZuIG9mIHRoaXMud2F0Y2hlcnMpIHtcbiAgICAgICAgbm90aWZpY2F0aW9ucy5wdXNoKCgpID0+IHtcbiAgICAgICAgICBjb25zdCBsb29wID0gYmxvY2tlZD8uZ2V0KGZuKTtcbiAgICAgICAgICBpZiAobG9vcCAmJiBmaXJzdFdyaXRlKGxvb3AudGFyZ2V0LCBzb3VyY2UpID09PSBsb29wKSByZXR1cm47XG4gICAgICAgICAgd2F0Y2hlciA9IGZuO1xuICAgICAgICAgIGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBjYXVzZSA9IHNvdXJjZTtcbiAgICAgICAgICBmbihuZXdWYWx1ZSwgb2xkVmFsdWUpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGZsdXNoKCk7XG4gICAgfVxuICB9XG5cbiAgb25DaGFuZ2UoZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gICAgbGV0IGFib3J0ID0gb3B0aW9ucz8uc2lnbmFsO1xuICAgIC8vIFJldGFpbmluZyBhIHN0b3BwZWQgaGFuZGxlIG11c3Qgbm90IHBpbiB0aGUgc2lnbmFsIG9yIGNhbGxiYWNrLlxuICAgIC8vIGVzbGludC1kaXNhYmxlLW5leHQtbGluZSBAdHlwZXNjcmlwdC1lc2xpbnQvbm8tdGhpcy1hbGlhcyAtLSBjbGVhciB0aGUgcmVmZXJlbmNlIG9uIHN0b3BcbiAgICBsZXQgc291cmNlOiB0aGlzIHwgdW5kZWZpbmVkID0gdGhpcztcbiAgICBjb25zdCB3YXRjaDogV2F0Y2hlcjxUPiA9ICh2YWx1ZSwgb2xkKSA9PiB7XG4gICAgICAvLyBBIHF1ZXVlZCB3YXRjaGVyIGNhbiBvdXRsaXZlIHN0b3AoKSBvciBydW4gYmVmb3JlIGl0cyBhYm9ydCBsaXN0ZW5lci5cbiAgICAgIGlmIChzb3VyY2UgJiYgIWFib3J0Py5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGZuKHZhbHVlLCBvbGQpLCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgfTtcbiAgICAodGhpcy53YXRjaGVycyA/Pz0gbmV3IFNldCgpKS5hZGQod2F0Y2gpO1xuICAgIGNvbnN0IHN0b3AgPSAoKSA9PiB7XG4gICAgICBpZiAoIXNvdXJjZSkgcmV0dXJuO1xuICAgICAgc291cmNlLndhdGNoZXJzIS5kZWxldGUod2F0Y2gpO1xuICAgICAgaWYgKCFzb3VyY2Uud2F0Y2hlcnMhLnNpemUpIHNvdXJjZS53YXRjaGVycyA9IHVuZGVmaW5lZDtcbiAgICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgICBzb3VyY2UgPSBmbiA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICAgIH07XG4gICAgb25BYm9ydChhYm9ydCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICB1bnN1YnNjcmliZShmbjogTGlzdGVuZXIpIHtcbiAgICBpZiAodGhpcy5zdWJzY3JpYmVycz8uZGVsZXRlKGZuKSAmJiAhdGhpcy5zdWJzY3JpYmVycy5zaXplKSB0aGlzLnN1YnNjcmliZXJzID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gdHJ1ZTsgfVxuICB0b1N0cmluZygpIHsgcmV0dXJuIFN0cmluZyh0aGlzLnZhbHVlKTsgfVxuICBwZWVrKCkgeyByZXR1cm4gdGhpcy5fdmFsdWU7IH1cbn1cblxuY2xhc3MgQ29tcHV0ZWRTaWduYWw8VD4gZXh0ZW5kcyBTaWduYWw8VD4ge1xuICBnZXQgd3JpdGFibGUoKTogYm9vbGVhbiB7IHJldHVybiBmYWxzZTsgfVxuICBydW46IFN1YnNjcmliZXI7XG4gIG1hcmtlZCA9IDA7XG4gIHByaXZhdGUgcGFzcz86IG51bWJlcjtcbiAgcHJpdmF0ZSBmYWlsdXJlPzogeyBlcnJvcjogdW5rbm93bjsgcGFzczogbnVtYmVyIH07XG5cbiAgY29uc3RydWN0b3IoZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKSB7XG4gICAgc3VwZXIodW5kZWZpbmVkIGFzIFQpO1xuICAgIG9ic2VydmUoZm4sIG9wdGlvbnM/LnNpZ25hbCwgdGhpcyk7XG4gIH1cblxuICBjb21wdXRlKGZuOiAoKSA9PiBUKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IG5leHQgPSBmbigpO1xuICAgICAgaWYgKGxpbWl0KSB0aHJvdyBsaW1pdDtcbiAgICAgIC8vIEEgY2F1Z2h0IHJlY3Vyc2l2ZSByZWFkIGNhbiBmZWVkIGEgbG9vcCBvZiBmYWxsYmFjayB2YWx1ZXMuXG4gICAgICAvLyBDaGVjayB0aGUgbGl2ZSBncmFwaCBvbmx5IHdoZW4gYSBub2RlIHdvdWxkIHB1Ymxpc2ggdHdpY2UuXG4gICAgICBpZiAodGhpcy5wYXNzID09PSBzZXR0bGVtZW50KSB0aGlzLmlucHV0cyh0cnVlKTtcbiAgICAgIHRoaXMucGFzcyA9IHNldHRsZW1lbnQ7XG4gICAgICAvLyBBIGZhaWxlZCByZWFkIGNhbiByZWNvdmVyIHRvIGl0cyBwcmV2aW91cyB2YWx1ZS4gUmV0cnkgZGVwZW5kZW50c1xuICAgICAgLy8gd2l0aG91dCBmYWJyaWNhdGluZyBhIHZhbHVlIGNoYW5nZSBmb3Igd2F0Y2hlcnMuXG4gICAgICBpZiAodGhpcy5mYWlsdXJlICYmIG5leHQgPT09IHRoaXMuX3ZhbHVlKSB0aGlzLm5vdGlmeSgpO1xuICAgICAgdGhpcy5mYWlsdXJlID0gdW5kZWZpbmVkO1xuICAgICAgc3VwZXIudmFsdWUgPSBuZXh0O1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAvLyBSZWZyZXNoIGVycm9yIGNvbnN1bWVycyBvbmNlIHBlciBwYXNzLCBldmVuIG9uIGNvbnNlY3V0aXZlIGZhaWx1cmVzLlxuICAgICAgaWYgKCFsaW1pdCAmJiB0aGlzLmZhaWx1cmU/LnBhc3MgIT09IHNldHRsZW1lbnQpIHRoaXMubm90aWZ5KCk7XG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBsaW1pdCA/PyBlcnJvciwgcGFzczogbGltaXQgPyAtMSA6IHNldHRsZW1lbnQgfTtcbiAgICAgIHRocm93IHRoaXMuZmFpbHVyZS5lcnJvcjtcbiAgICB9XG4gIH1cblxuICAvLyBQdWxsIG9ubHkgbWFya2VkIGlucHV0cyBkdXJpbmcgYSBiYXRjaC4gRm9yIGEgY3ljbGUgY2hlY2ssIGZvbGxvd1xuICAvLyBhbGwgY3VycmVudCByZWFkcyBhbmQgaWdub3JlIHRoZSB1bnRyaW1tZWQgdGFpbCBvZiBvbGRlciBkZXBlbmRlbmNpZXMuXG4gIHByaXZhdGUgaW5wdXRzKGNoZWNrQ3ljbGU/OiBib29sZWFuKSB7XG4gICAgY29uc3Qgc2VlbiA9IG5ldyBTZXQ8Q29tcHV0ZWRTaWduYWw8YW55Pj4oW3RoaXNdKTtcbiAgICBmb3IgKGNvbnN0IHsgcnVuIH0gb2Ygc2Vlbikge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBydW4uY3Vyc29yOyBpKyspIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBydW4uZGVwc1tpXTtcbiAgICAgICAgaWYgKGNoZWNrQ3ljbGUgJiYgaW5wdXQgPT09IHRoaXMpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLkNJUkNVTEFSX0NPTVBVVEVEKTtcbiAgICAgICAgaWYgKGlucHV0IGluc3RhbmNlb2YgQ29tcHV0ZWRTaWduYWwgJiYgKGNoZWNrQ3ljbGUgfHwgaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSkgc2Vlbi5hZGQoaW5wdXQpO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gc2VlbjtcbiAgfVxuXG4gIC8vIERyYWluIG9ubHkgZGVyaXZlZCB2YWx1ZXMuIEEgcmVhZCBpbnNpZGUgYSBiYXRjaCBtdXN0IG5vdCByZWxlYXNlIHBlbmRpbmdcbiAgLy8gZWZmZWN0cyBvciB3YXRjaGVycy4gSXRlcmF0aW9uIGluY2x1ZGVzIG5ldyB3b3JrIGFwcGVuZGVkIGJ5IGVhcmxpZXIgaXRlbXMuXG4gIHN0YXRpYyBzZXR0bGUodGFyZ2V0PzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICAgIHdoaWxlIChtYXJrSW5kZXggPCBjb21wdXRlZFF1ZXVlLmxlbmd0aCkgY29tcHV0ZWRRdWV1ZVttYXJrSW5kZXgrK10ubm90aWZ5KHRydWUpO1xuICAgIC8vIEFuIGV4cGxpY2l0IHJlYWQgaW5zaWRlIGEgYmF0Y2ggc2hvdWxkIG5vdCBleHBvc2UgaW50ZXJtZWRpYXRlIHZhbHVlc1xuICAgIC8vIGZyb20gdW5yZWxhdGVkIGJyYW5jaGVzLiBXYWxrIG9ubHkgdGhlIHJlcXVlc3RlZCBpbnB1dHMsIHdpdGhvdXQgcmVjdXJzaW9uLlxuICAgIGlmICh0YXJnZXQgJiYgdGFyZ2V0Lm1hcmtlZCAhPT0gZ2VuZXJhdGlvbikgcmV0dXJuO1xuICAgIGNvbnN0IG5lZWRlZCA9IHRhcmdldD8uaW5wdXRzKCk7XG4gICAgc2V0dGxlbWVudCsrO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBjb21wdXRlZFF1ZXVlKSB7XG4gICAgICBpZiAoIWlzUXVldWVkKGl0ZW0ucnVuKSB8fCAobmVlZGVkICYmICFuZWVkZWQuaGFzKGl0ZW0pKSkgY29udGludWU7XG4gICAgICBpdGVtLnJlZnJlc2goKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQpIHtcbiAgICAgIG1hcmtJbmRleCA9IGNvbXB1dGVkUXVldWUubGVuZ3RoID0gMDtcbiAgICAgIGdlbmVyYXRpb24rKztcbiAgICB9XG4gIH1cblxuICAvLyBXYWxrIHBvdGVudGlhbGx5IHN0YWxlIGlucHV0cyB3aXRob3V0IHVzaW5nIHRoZSBKYXZhU2NyaXB0IGNhbGwgc3RhY2suXG4gIC8vIEFzIHNvb24gYXMgYW4gaW5wdXQgY2hhbmdlcywgcnVuIHRoZSBjYWxsYmFjay4gSXRzIG5ldyBicmFuY2ggZGVjaWRlc1xuICAvLyB3aGljaCBlZGdlcyBhcmUgc3RpbGwgbGl2ZSBhbmQgd2hldGhlciB0aGVyZSBpcyBhIHJlYWwgY3ljbGUuXG4gIHByaXZhdGUgdmFsaWRhdGUoKSB7XG4gICAgY29uc3QgcGF0aCA9IFt7IG5vZGU6IHRoaXMgYXMgQ29tcHV0ZWRTaWduYWw8YW55PiwgaW5kZXg6IDAgfV07XG4gICAgd2hpbGUgKHBhdGgubGVuZ3RoKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IHBhdGhbcGF0aC5sZW5ndGggLSAxXTtcbiAgICAgIGNvbnN0IG5vZGUgPSBmcmFtZS5ub2RlO1xuICAgICAgaWYgKCFpc1F1ZXVlZChub2RlLnJ1bikgJiYgZnJhbWUuaW5kZXggPCBub2RlLnJ1bi5kZXBzLmxlbmd0aCkge1xuICAgICAgICBjb25zdCBpbnB1dCA9IG5vZGUucnVuLmRlcHNbZnJhbWUuaW5kZXgrK107XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsKSB7XG4gICAgICAgICAgaWYgKGlucHV0LnJ1bi5ydW5uaW5nKSBub2RlLnJ1bi5jYXVzZSA9IG51bGw7XG4gICAgICAgICAgZWxzZSBpZiAoaW5wdXQubWFya2VkID09PSBnZW5lcmF0aW9uKSB7XG4gICAgICAgICAgICBpbnB1dC5tYXJrZWQgPSAwO1xuICAgICAgICAgICAgcGF0aC5wdXNoKHsgbm9kZTogaW5wdXQsIGluZGV4OiAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHBhdGgucG9wKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV0/Lm5vZGU7XG4gICAgICBpZiAocGFyZW50ICYmIGlzUXVldWVkKG5vZGUucnVuKSkge1xuICAgICAgICAvLyBUaGUgZGVwZW5kZW50IG1heSBjYXRjaCBhbmQgcmVjb3ZlciBmcm9tIHRoaXMgZmFpbGVkIHJlYWQuXG4gICAgICAgIG5vZGUucmVmcmVzaCgpO1xuICAgICAgICBpZiAobm9kZS5mYWlsdXJlICYmICFpc1F1ZXVlZChwYXJlbnQucnVuKSkgcGFyZW50LnJ1bi5jYXVzZSA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmVmcmVzaCgpIHtcbiAgICBjb25zdCBydW4gPSB0aGlzLnJ1bjtcbiAgICBpZiAoIWlzUXVldWVkKHJ1bikpIHtcbiAgICAgIHRoaXMubWFya2VkID0gMDtcbiAgICAgIHRoaXMudmFsaWRhdGUoKTtcbiAgICAgIGlmICghaXNRdWV1ZWQocnVuKSkgcmV0dXJuO1xuICAgIH1cbiAgICAvLyBOZXcgYnJhbmNoZXMgY2FuIG9ubHkgYmUgZGlzY292ZXJlZCBpbnNpZGUgdXNlciBjYWxsYmFja3MuIEtlZXAgdGhlXG4gICAgLy8gbmV4dCBub2RlIHF1ZXVlZCBpZiBhIG5lc3RlZCBwdWxsIGFwcHJvYWNoZXMgbmF0aXZlIHN0YWNrIGxpbWl0cy5cbiAgICBpZiAobmVzdGluZyA+PSA1MTIpIHtcbiAgICAgIGNvbnN0IGVycm9yID0gbGltaXQgPSBFcnJvcihcIk5lc3RlZCBjb21wdXRlZCByZWFkIGxpbWl0IGV4Y2VlZGVkXCIpO1xuICAgICAgLy8gUmV0cnkgZmFpbGVkIHJlYWRlcnMgZXZlbiBpZiB0aGlzIGlucHV0IHNldHRsZXMgdG8gdGhlIHNhbWUgdmFsdWUuXG4gICAgICB0aGlzLmZhaWx1cmUgPSB7IGVycm9yOiBlcnJvciwgcGFzczogLTEgfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5tYXJrZWQgPSAwO1xuICAgIGNvbnN0IHByZXZpb3VzID0gY2F1c2UsIHByZXZpb3VzV2F0Y2hlciA9IHdhdGNoZXI7XG4gICAgY29uc3QgcHJldmlvdXNEZXN0aW5hdGlvbnMgPSBkZXN0aW5hdGlvbnM7XG4gICAgbmVzdGluZysrO1xuICAgIHRyeSB7XG4gICAgICBkaXNwYXRjaChydW4pO1xuICAgIH0gZmluYWxseSB7XG4gICAgICBuZXN0aW5nLS07XG4gICAgICBpZiAoIW5lc3RpbmcpIGxpbWl0ID0gdW5kZWZpbmVkO1xuICAgICAgY2F1c2UgPSBwcmV2aW91cztcbiAgICAgIHdhdGNoZXIgPSBwcmV2aW91c1dhdGNoZXI7XG4gICAgICBkZXN0aW5hdGlvbnMgPSBwcmV2aW91c0Rlc3RpbmF0aW9ucztcbiAgICB9XG4gIH1cblxuICBwZWVrKCk6IFQge1xuICAgIGlmICh0aGlzLnJ1bi5ydW5uaW5nKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSB7XG4gICAgICBpZiAoIW5lc3RpbmcpIENvbXB1dGVkU2lnbmFsLnNldHRsZSh0aGlzKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMubWFya2VkID09PSBnZW5lcmF0aW9uKSB0aGlzLnJlZnJlc2goKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuZmFpbHVyZSkge1xuICAgICAgaWYgKG5lc3RpbmcgJiYgdGhpcy5mYWlsdXJlLnBhc3MgPCAwKSBsaW1pdCA9IHRoaXMuZmFpbHVyZS5lcnJvciBhcyBFcnJvcjtcbiAgICAgIHRocm93IHRoaXMuZmFpbHVyZS5lcnJvcjtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuX3ZhbHVlO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIC8vIFRyYWNrIGFmdGVyIHB1bGxpbmcsIGluY2x1ZGluZyBmYWlsZWQgcmVhZHMgdGhhdCBtYXkgbGF0ZXIgcmVjb3Zlci5cbiAgICB0cnkgeyByZXR1cm4gdGhpcy5wZWVrKCk7IH0gZmluYWxseSB7IHRoaXMudHJhY2soKTsgfVxuICB9XG5cbiAgc2V0IHZhbHVlKF92OiBUKSB7XG4gICAgLy8gQ29tcHV0ZWQgc2lnbmFscyBhcmUgcmVhZC1vbmx5IGZyb20gb3V0c2lkZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBlZmZlY3QoZm46IExpc3RlbmVyLCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gb2JzZXJ2ZShmbiwgb3B0aW9ucz8uc2lnbmFsKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmUoZm46IExpc3RlbmVyLCBhYm9ydD86IEFib3J0U2lnbmFsLCBkZXJpdmVkPzogQ29tcHV0ZWRTaWduYWw8YW55Pikge1xuICBjb25zdCBvYnNlcnZlcjogU3Vic2NyaWJlciA9ICgpID0+IHtcbiAgICAvLyBBIGtleWVkIHJlZnJlc2ggbWF5IHJlcXVlc3QgYSBiaW5kaW5nIGFscmVhZHkgcXVldWVkIGJ5IGEgbmV3IHByb3AuXG4gICAgLy8gQW4gZWFybGllciBhYm9ydCBsaXN0ZW5lciBtYXkgc3luY2hyb25vdXNseSB3cml0ZSB0byBhIGRlcGVuZGVuY3kuXG4gICAgaWYgKG9ic2VydmVyLnN0b3BwZWQgfHwgYWJvcnQ/LmFib3J0ZWQgfHwgaXNRdWV1ZWQob2JzZXJ2ZXIpKSByZXR1cm47XG4gICAgaWYgKG9ic2VydmVyLnJ1bm5pbmcpIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGVmZmVjdFwiKTtcbiAgICBvYnNlcnZlci5jdXJzb3IgPSAwO1xuICAgIG9ic2VydmVyLnJ1bm5pbmcgPSB0cnVlO1xuICAgIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgICBhY3RpdmVFZmZlY3QgPSBvYnNlcnZlcjtcbiAgICB0cnkge1xuICAgICAgaWYgKGRlcml2ZWQpIHJldHVybiBkZXJpdmVkLmNvbXB1dGUoZm4pO1xuICAgICAgY29uc3QgcmVzdWx0OiB1bmtub3duID0gZm4oKTtcbiAgICAgIGlmIChyZXN1bHQpIHtcbiAgICAgICAgLy8gQSByZXR1cm5lZCB0aGVuYWJsZSdzIGdldHRlcnMgYXJlIG5vdCBwYXJ0IG9mIHRoZSBlZmZlY3QuXG4gICAgICAgIGFjdGl2ZUVmZmVjdCA9IHVuZGVmaW5lZDtcbiAgICAgICAgb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIHVuZGVmaW5lZCwgd2F0Y2hlckVycm9yKTtcbiAgICAgIH1cbiAgICB9IGZpbmFsbHkge1xuICAgICAgb2JzZXJ2ZXIucnVubmluZyA9IGZhbHNlO1xuICAgICAgYWN0aXZlRWZmZWN0ID0gcGFyZW50O1xuICAgICAgdHJpbShvYnNlcnZlciwgb2JzZXJ2ZXIuY3Vyc29yKTtcbiAgICB9XG4gIH07XG4gIG9ic2VydmVyLmRlcHMgPSBlbXB0eURlcGVuZGVuY2llcztcbiAgb2JzZXJ2ZXIuZGVyaXZlZCA9IGRlcml2ZWQ7XG4gIGlmIChkZXJpdmVkKSBkZXJpdmVkLnJ1biA9IG9ic2VydmVyO1xuICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgIG9ic2VydmVyLnN0b3BwZWQgPSB0cnVlO1xuICAgIC8vIEEgcmV0YWluZWQgY29tcHV0ZWQgb3IgZGlzcG9zZXIgbXVzdCByZWxlYXNlIHRoZSBvd25lcidzIGNhbGxiYWNrLlxuICAgIGZuID0gdW5kZWZpbmVkO1xuICAgIHRyaW0ob2JzZXJ2ZXIsIDApO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgc3RvcCk7XG4gICAgYWJvcnQgPSB1bmRlZmluZWQ7XG4gIH07XG4gIHN0b3AucnVuID0gb2JzZXJ2ZXI7XG4gIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICB0cnkge1xuICAgIG9ic2VydmVyKCk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgLy8gQSBmYWlsZWQgZmlyc3QgcnVuIG5ldmVyIHJldHVybnMgaXRzIGRpc3Bvc2VyIHRvIHRoZSBjYWxsZXIuXG4gICAgc3RvcCgpO1xuICAgIHRocm93IGVycm9yO1xuICB9XG4gIHJldHVybiBzdG9wO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2lnbmFsPFQ+KGluaXRpYWxWYWx1ZTogVCk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgU2lnbmFsKGluaXRpYWxWYWx1ZSk7XG59XG5cbi8qKlxuICogRnVuY3Rpb25hbCBhbGlhcyBmb3IgU2lnbmFsLm9uQ2hhbmdlKClcbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoPFQ+KHNpZzogU2lnbmFsPFQ+LCBmbjogV2F0Y2hlcjxUPiwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHNpZy5vbkNoYW5nZShmbiwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiYXRjaChmbjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICBiYXRjaERlcHRoKys7XG4gIHRyeSB7XG4gICAgZm4oKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBiYXRjaERlcHRoLS07XG4gICAgZmx1c2goKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQsIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogU2lnbmFsPFQ+IHtcbiAgcmV0dXJuIG5ldyBDb21wdXRlZFNpZ25hbChmbiwgb3B0aW9ucyk7XG59XG4iLCJpbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuXG4vLyBJbmhlcml0IG5vIG5hbWVzIG9yIHNldHRlcnMuIFNoYXJpbmcgYW4gZW1wdHkgcHJvdG90eXBlIGtlZXBzIHJvd1xuLy8gb2JqZWN0cyBjb21wYWN0IGluIGVuZ2luZXMgdGhhdCBzdG9yZSBudWxsLXByb3RvdHlwZSBvYmplY3RzIGFzIG1hcHMuXG5jb25zdCBsb2NhbHMgPSAvKiBAX19QVVJFX18gKi8gT2JqZWN0LmZyZWV6ZShPYmplY3QuY3JlYXRlKG51bGwpKTtcblxuLy8gQSBrZXllZCBhcmd1bWVudCByZWNvcmQgc3RhcnRzIHdpdGggb3JkaW5hcnkgZmllbGRzLiBJdHMgZmlyc3Qgb3duZWRcbi8vIG9ic2VydmVyIHVwZ3JhZGVzIHRoZW0gdG8gYWNjZXNzb3JzIHRoYXQgdHJhY2sgcmVwbGFjZW1lbnQgb2YgZWFjaCBwcm9wLlxuZXhwb3J0IGNvbnN0IGtleWVkQXJncyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIGJvb2xlYW4+KCk7XG5cbmV4cG9ydCBjbGFzcyBTY29wZSB7XG4gIHB1YmxpYyB2YWx1ZXM6IFJlY29yZDxzdHJpbmcsIGFueT47XG4gIHB1YmxpYyBwYXJlbnQ6IFNjb3BlO1xuICAvLyBQcm9qZWN0aW9uIGJlbG9uZ3MgdG8gdGhlIGxpdmUgcmVuZGVyLCBuZXZlciB0byByZXRhaW5lZCBzbG90IGFycmF5cy5cbiAgcHVibGljIGNhbGxlcj86IFNjb3BlO1xuXG4gIGNvbnN0cnVjdG9yKHBhcmVudD86IFNjb3BlLCBlbnRpdHk/OiBSZWNvcmQ8c3RyaW5nLCBhbnk+LCBwdWJsaWMga2V5ZWQ6IGJvb2xlYW4gPSBwYXJlbnQ/LmtleWVkID8/IGZhbHNlKSB7XG4gICAgdGhpcy5wYXJlbnQgPSBwYXJlbnQgPz8gbnVsbDtcbiAgICB0aGlzLmNhbGxlciA9IHBhcmVudD8uY2FsbGVyO1xuICAgIHRoaXMuaW5pdChlbnRpdHkpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55Pik6IHZvaWQge1xuICAgIHRoaXMudmFsdWVzID0gZW50aXR5ID8/ICh0aGlzLnBhcmVudCA/IE9iamVjdC5jcmVhdGUobG9jYWxzKSA6IHt9KTtcbiAgfVxuXG4gIHB1YmxpYyB0YXJnZXQoX25hbWU6IHN0cmluZykgeyByZXR1cm4gdGhpcy52YWx1ZXM7IH1cblxuICBwdWJsaWMgc2V0KG5hbWU6IHN0cmluZywgdmFsdWU6IGFueSkge1xuICAgIHRoaXMudGFyZ2V0KG5hbWUpW25hbWVdID0gdmFsdWU7XG4gIH1cblxuICBwdWJsaWMgZ2V0KGtleTogc3RyaW5nKTogYW55IHtcbiAgICBjb25zdCB2YWx1ZSA9IHRoaXMudmFsdWVzW2tleV07XG4gICAgaWYgKHZhbHVlICE9PSB1bmRlZmluZWQpIHJldHVybiB2YWx1ZTtcblxuICAgIGNvbnN0IGltcG9ydGVkID0gKHRoaXMudmFsdWVzLmNvbnN0cnVjdG9yIGFzIGFueSk/LiRpbXBvcnRzPy5ba2V5XTtcbiAgICBpZiAoaW1wb3J0ZWQgIT09IHVuZGVmaW5lZCkgcmV0dXJuIGltcG9ydGVkO1xuXG4gICAgcmV0dXJuIHRoaXMucGFyZW50ID8gdGhpcy5wYXJlbnQuZ2V0KGtleSkgOiB3aW5kb3dba2V5IGFzIGtleW9mIHR5cGVvZiB3aW5kb3ddO1xuICB9XG59XG5cbi8vIEFuIHVuZGVmaW5lZCBiaW5kaW5nIHN0aWxsIHNoYWRvd3MgdGhlIG91dGVyIG5hbWUuXG5leHBvcnQgY2xhc3MgTG9jYWxTY29wZSBleHRlbmRzIFNjb3BlIHtcbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgcmV0dXJuIGtleSBpbiB0aGlzLnZhbHVlcyA/IHRoaXMudmFsdWVzW2tleV0gOiB0aGlzLnBhcmVudC5nZXQoa2V5KTtcbiAgfVxufVxuXG4vLyBFdmVudHMgYW5kIGFycm93cyBpbnRyb2R1Y2UgdGVtcG9yYXJ5IGJpbmRpbmdzLiBFeGlzdGluZyBuYW1lcyBiZWxvbmcgdG9cbi8vIHRoZWlyIG5lYXJlc3QgbGV4aWNhbCBzY29wZS4gTmV2ZXIgYXNzaWduIHRocm91Z2ggYSBjb21wb25lbnQgYm91bmRhcnkuXG5leHBvcnQgY2xhc3MgQ2FsbGJhY2tTY29wZSBleHRlbmRzIExvY2FsU2NvcGUge1xuICBwdWJsaWMgdGFyZ2V0KG5hbWU6IHN0cmluZykge1xuICAgIHJldHVybiBhc3NpZ25tZW50VGFyZ2V0KHRoaXMsIG5hbWUpID8/IHRoaXMudmFsdWVzO1xuICB9XG59XG5cbmZ1bmN0aW9uIGFzc2lnbm1lbnRUYXJnZXQoc2NvcGU6IFNjb3BlLCBuYW1lOiBzdHJpbmcpIHtcbiAgZm9yICg7IHNjb3BlOyBzY29wZSA9IHNjb3BlLnBhcmVudCkge1xuICAgIGNvbnN0IHZhbHVlcyA9IHNjb3BlLnZhbHVlcztcbiAgICAvLyBBdm9pZCBpbnZva2luZyB0aGUgaW5oZXJpdGVkIHByb3RvdHlwZSBzZXR0ZXIgb24gYSBjb21wb25lbnQuXG4gICAgaWYgKG5hbWUgPT09IFwiX19wcm90b19fXCIgPyBkZXNjcmlwdG9yKHZhbHVlcywgbmFtZSkgOiBuYW1lIGluIHZhbHVlcykgcmV0dXJuIHZhbHVlcztcbiAgICBpZiAoIShzY29wZSBpbnN0YW5jZW9mIExvY2FsU2NvcGUpICYmIFwiJGluc3RhbmNlXCIgaW4gdmFsdWVzKSB7XG4gICAgICBjb25zdCBpbXBvcnRzID0gKHZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cztcbiAgICAgIGlmIChpbXBvcnRzICYmIGRlc2NyaXB0b3IoaW1wb3J0cywgbmFtZSk/LnZhbHVlIGluc3RhbmNlb2YgU2lnbmFsKSByZXR1cm4gaW1wb3J0cztcbiAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxufVxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCwgc2NhbkludGVycG9sYXRpb25zIH0gZnJvbSBcIi4vaW50ZXJwb2xhdGlvblwiO1xuaW1wb3J0ICogYXMgRXhwciBmcm9tIFwiLi90eXBlcy9leHByZXNzaW9uc1wiO1xuaW1wb3J0IHsgU2Nhbm5lciB9IGZyb20gXCIuL3NjYW5uZXJcIjtcbmltcG9ydCB7IEV4cHJlc3Npb25QYXJzZXIgYXMgUGFyc2VyIH0gZnJvbSBcIi4vZXhwcmVzc2lvbi1wYXJzZXJcIjtcbmltcG9ydCB7IFNjb3BlLCBDYWxsYmFja1Njb3BlLCBrZXllZEFyZ3MgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0ICogYXMgVG9rZW5UeXBlIGZyb20gXCIuL3R5cGVzL3Rva2VuLWlkc1wiO1xuaW1wb3J0IHsgQVNTSUdOTUVOVCwgcHJlY2VkZW5jZSB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBTaWduYWwgfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gT25seSBhbiB1bmJyb2tlbiBtZW1iZXIvY2FsbCBjaGFpbiBwcm9wYWdhdGVzIGEgc2hvcnQgY2lyY3VpdC4gQSBub3JtYWxcbi8vIHVuZGVmaW5lZCByZXN1bHQgKGluY2x1ZGluZyBvbmUgZnJvbSBhIG1ldGhvZCkgc3RpbGwgcmVxdWlyZXMgYSBuZXcgPy5cbmNvbnN0IHNraXBwZWQgPSBTeW1ib2woKTtcbmNvbnN0IHVud3JhcCA9ICh2YWx1ZTogYW55KSA9PiB2YWx1ZSA9PT0gc2tpcHBlZCA/IHVuZGVmaW5lZCA6IHZhbHVlO1xuXG5mdW5jdGlvbiByZWNvcmQoZW5hYmxlZDogYm9vbGVhbiwgZXhwcjogRXhwci5FeHByLCByZXN1bHQ6IGFueSkge1xuICBpZiAoZW5hYmxlZCkgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBJbnRlcnByZXRlciBpbXBsZW1lbnRzIEV4cHIuRXhwclZpc2l0b3I8YW55PiB7XG4gIHB1YmxpYyBzY29wZSA9IG5ldyBTY29wZSgpO1xuICBwcml2YXRlIHNjYW5uZXIgPSBuZXcgU2Nhbm5lcigpO1xuICBwcml2YXRlIHBhcnNlciA9IG5ldyBQYXJzZXIoKTtcblxuICAvLyBDYWNoZWQgdHJlZXMgbXVzdCBuZXZlciByZXRhaW4gY29tcG9uZW50IGluc3RhbmNlcyBvciBldmVudCBvYmplY3RzLlxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJlY29yZFJlc3VsdHMgPSB0cnVlKSB7fVxuXG4gIC8qKiBFdmFsdWF0ZSBvbmUgZXhwcmVzc2lvbi4gQSBjb250aW51b3VzIG1lbWJlci9jYWxsIGNoYWluIHJlc29sdmVzIGFzIGEgdW5pdC4gKi9cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgY29uc3QgcmVzdWx0ID0gZXhwci5hY2NlcHQodGhpcyk7XG4gICAgaWYgKHRoaXMucmVjb3JkUmVzdWx0cykgZXhwci5yZXN1bHQgPSByZXN1bHQ7XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIHByb3RlY3RlZCByZWFkKHZhbHVlOiBhbnksIF9rZXk/OiBFeHByLkV4cHIpOiBhbnkgeyByZXR1cm4gdmFsdWU7IH1cblxuICAvLyBBIGJpbmRpbmcgb3IgY29tcG9uZW50IGFyZ3VtZW50IGNhbiBwYXNzIGEgbGl2ZSByZWZlcmVuY2UuIE9wZXJhdG9yc1xuICAvLyBjb25zdW1lIGl0cyB2YWx1ZSBpbnN0ZWFkLiBTdGFuZGFsb25lIGludGVycHJldGVycyBrZWVwIG9yZGluYXJ5IEpTIHJlYWRzLlxuICBwcm90ZWN0ZWQgcmF3KGV4cHI6IEV4cHIuRXhwcik6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwcik7XG4gIH1cblxuICBwcml2YXRlIG1lbWJlcihleHByOiBFeHByLkdldCwgcmVmPzogeyByZWNlaXZlcj86IGFueSB9KSB7XG4gICAgY29uc3QgcmVjZWl2ZXIgPSB0aGlzLnJlY2VpdmVyKGV4cHIpO1xuICAgIGlmIChyZWNlaXZlciA9PT0gc2tpcHBlZCB8fCAocmVjZWl2ZXIgPT0gbnVsbCAmJiBleHByLnR5cGUgPT09IFRva2VuVHlwZS5RdWVzdGlvbkRvdCkpIHJldHVybiBza2lwcGVkO1xuICAgIGlmIChyZWYpIHJlZi5yZWNlaXZlciA9IHJlY2VpdmVyO1xuICAgIHJldHVybiByZWNlaXZlclt0aGlzLm1lbWJlcktleShleHByLmtleSldO1xuICB9XG5cbiAgcHJvdGVjdGVkIG1lbWJlcktleShrZXk6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGtleSk7XG4gIH1cblxuICAvLyBSZXNvbHZlIGJlZm9yZSBldmFsdWF0aW5nIGEgY29tcHV0ZWQga2V5IHNvIG9wdGlvbmFsIGFjY2VzcyBjYW4gc2tpcCBpdC5cbiAgcHJpdmF0ZSByZWNlaXZlcihleHByOiBFeHByLkdldCB8IEV4cHIuU2V0KSB7XG4gICAgcmV0dXJuIHRoaXMucmVhZCh0aGlzLmNoYWluKGV4cHIuZW50aXR5KSwgZXhwci5rZXkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSByZXR1cm4gdGhpcy5yYXcoZXhwcik7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwcik7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLnJhdyhleHByKTtcbiAgICB9XG4gICAgcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgZXhwciwgdW53cmFwKHZhbHVlKSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UoeyBjYWxsZWU6IHRhcmdldCwgYXJncywgb3B0aW9uYWwgfTogUGljazxFeHByLkNhbGwsIFwiY2FsbGVlXCIgfCBcImFyZ3NcIiB8IFwib3B0aW9uYWxcIj4sIGluaXRpYWw/OiBhbnlbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcjogdW5rbm93biB9ID0geyByZWNlaXZlcjogdW5kZWZpbmVkIH07XG4gICAgY29uc3QgZm4gPSB0aGlzLnJlYWQodGhpcy5jaGFpbih0YXJnZXQsIHJlZikpO1xuICAgIGlmIChmbiA9PT0gc2tpcHBlZCB8fCAob3B0aW9uYWwgJiYgZm4gPT0gbnVsbCkpIHJldHVybiBza2lwcGVkO1xuICAgIC8vIEZpeGVkIGFyZ3VtZW50IGxpc3RzIGNhbiBnbyBzdHJhaWdodCB0byBhcHBseS4gUGlwZWxpbmVzIHByZXBlbmQgYVxuICAgIC8vIHZhbHVlLCBhbmQgZXZlbiBhbiBpbnZhbGlkIGNhbGxlZSBtdXN0IGV2YWx1YXRlIGl0cyBhcmd1bWVudHMgZmlyc3QuXG4gICAgaWYgKCFpbml0aWFsICYmIHR5cGVvZiBmbiA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBpZiAoIWFyZ3MubGVuZ3RoKSByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCBbXSk7XG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDEgJiYgIShhcmdzWzBdIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpKSB7XG4gICAgICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIFt0aGlzLmV2YWx1YXRlKGFyZ3NbMF0pXSk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMudmFsdWVzKGFyZ3MsIGluaXRpYWwpO1xuICAgIGlmICh0eXBlb2YgZm4gIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgY29uc3QgbmFtZSA9IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0YXJnZXQubmFtZS5sZXhlbWUgOiB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04sIHsgY2FsbGVlOiBuYW1lID8/IGZuLCBuYW1lOiBuYW1lIH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIFJlZmxlY3QuYXBwbHkoZm4sIHJlZi5yZWNlaXZlciwgdmFsdWVzKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBFeHByLlBpcGVsaW5lKTogYW55IHtcbiAgICBjb25zdCBhcmdzID0gW3RoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KV07XG4gICAgY29uc3QgcmlnaHQgPSBleHByLnJpZ2h0O1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UocmlnaHQgaW5zdGFuY2VvZiBFeHByLkNhbGwgPyByaWdodCA6IHsgY2FsbGVlOiByaWdodCwgYXJnczogW10sIG9wdGlvbmFsOiBmYWxzZSB9LCBhcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBFeHByLkFycm93RnVuY3Rpb24pOiBhbnkge1xuICAgIGNvbnN0IGNhcHR1cmVkU2NvcGUgPSB0aGlzLnNjb3BlO1xuICAgIHJldHVybiAoLi4uYXJnczogYW55W10pID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNjb3BlO1xuICAgICAgY29uc3QgbG9jYWxzID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV4cHIucGFyYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGxvY2Fscy52YWx1ZXNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbG9jYWxzO1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5ib2R5KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuc2NvcGUgPSBwcmV2O1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9LCBsaW5lPzogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiBsaW5lLCBjb2w6IGNvbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBFeHByLlZhcmlhYmxlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5zY29wZS5nZXQoZXhwci5uYW1lLmxleGVtZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEV4cHIuQXNzaWduKTogYW55IHtcbiAgICAvLyBBIGxvY2FsIGRlY2xhcmF0aW9uIGNhbiBuYW1lIGEgc2lnbmFsIGZvciBhIGxhdGVyIEBiaW5kLlxuICAgIGlmICghKHRoaXMuc2NvcGUgaW5zdGFuY2VvZiBDYWxsYmFja1Njb3BlKSkge1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLnJhdyhleHByLnZhbHVlKTtcbiAgICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICAgIHJldHVybiB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYXNzaWduKGV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5hc3NpZ24oZXhwcik7XG4gIH1cblxuICAvLyBSZXNvbHZlIHRoZSB0YXJnZXQgb25jZSwgZXZlbiBmb3IgaXRlbXNbY3Vyc29yKytdICs9IG4uIEEgcGxhaW5cbiAgLy8gYXNzaWdubWVudCBtdXN0IG5vdCBpbnZva2UgYW4gYXJiaXRyYXJ5IGdldHRlciB0byBkaXNjb3ZlciBpdHMgdHlwZS5cbiAgcHJpdmF0ZSB0YXJnZXQoZXhwcjogRXhwci5Bc3NpZ24gfCBFeHByLlNldCB8IEV4cHIuVmFyaWFibGUgfCBFeHByLkdldCkge1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSB8fCBleHByIGluc3RhbmNlb2YgRXhwci5Bc3NpZ24pIHtcbiAgICAgIGNvbnN0IGtleSA9IGV4cHIubmFtZS5sZXhlbWU7XG4gICAgICByZXR1cm4gdGhpcy5kZXN0aW5hdGlvbih0aGlzLnNjb3BlLnRhcmdldChrZXkpLCBrZXkpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5kZXN0aW5hdGlvbih0aGlzLnJlY2VpdmVyKGV4cHIpLCB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgZGVzdGluYXRpb24ob2JqZWN0OiBhbnksIGtleTogUHJvcGVydHlLZXkpIHtcbiAgICByZXR1cm4geyBvYmplY3Q6IG9iamVjdCwga2V5OiBrZXkgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWduKGV4cHI6IEV4cHIuQXNzaWduIHwgRXhwci5TZXQpIHtcbiAgICBjb25zdCB7IG9iamVjdCwga2V5IH0gPSB0aGlzLnRhcmdldChleHByKTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIE9ubHkgY29tcG91bmQgYXNzaWdubWVudHMgaGF2ZSBhIGJpbmFyeSBSSFMgd2l0aCBhbiBhc3NpZ25tZW50IG9wZXJhdG9yLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiBwcmVjZWRlbmNlKHJocy5vcGVyYXRvci50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3QgbGVmdCA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHJocy5sZWZ0LCBvYmplY3Rba2V5XSk7XG4gICAgICByZXR1cm4gb2JqZWN0W2tleV0gPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCByaHMsIHRoaXMuYmluYXJ5KHJocywgbGVmdCkpO1xuICAgIH1cbiAgICByZXR1cm4gb2JqZWN0W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGlmICghKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgfHwgdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpKSB7XG4gICAgICByZXR1cm4gcHJlZml4XG4gICAgICAgID8gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKVxuICAgICAgICA6IHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgY29uc3QgeyBvYmplY3QsIGtleSB9ID0gdGhpcy50YXJnZXQodGFyZ2V0KTtcbiAgICBsZXQgdmFsdWUgPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCB0YXJnZXQsIG9iamVjdFtrZXldKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIG9iamVjdFtrZXldID0gdmFsdWU7XG4gICAgcmV0dXJuIHByZWZpeCA/IHZhbHVlIDogcHJldmlvdXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQb3N0Zml4RXhwcihleHByOiBFeHByLlBvc3RmaXgpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLmVudGl0eSwgZXhwci5pbmNyZW1lbnQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdmFsdWVzKGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSwgdmFsdWVzOiBhbnlbXSA9IFtdKSB7XG4gICAgZm9yIChjb25zdCBleHByIG9mIGV4cHJlc3Npb25zKSB7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB2YWx1ZXMucHVzaCguLi50aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpKTtcbiAgICAgIGVsc2UgdmFsdWVzLnB1c2godGhpcy5ldmFsdWF0ZShleHByKSk7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXN0RXhwcihleHByOiBFeHByLkxpc3QpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnZhbHVlcyhleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNwcmVhZEV4cHIoZXhwcjogRXhwci5TcHJlYWQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHRva2VucyA9IHRoaXMuc2Nhbm5lci5zY2FuKHNvdXJjZSk7XG4gICAgcmV0dXJuIGVhY2ggPyBbdGhpcy5wYXJzZXIuZm9yZWFjaCh0b2tlbnMsIHNvdXJjZSldIDogdGhpcy5wYXJzZXIucGFyc2UodG9rZW5zLCBzb3VyY2UpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHN0YXRpYyBpbnRlcnBvbGF0ZSh0ZXh0OiBzdHJpbmcsIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZywgb2Zmc2V0OiBudW1iZXIpID0+IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKSB7XG4gICAgbGV0IHJlc3VsdCA9IFwiXCI7XG4gICAgY29uc3QgdGFpbCA9IHNjYW5JbnRlcnBvbGF0aW9ucyh0ZXh0LCBsaXRlcmFsLCAoYmVmb3JlLCBzb3VyY2UsIHN0YXJ0KSA9PiB7XG4gICAgICByZXN1bHQgKz0gYmVmb3JlICsgcmVzb2x2ZShzb3VyY2UsIHN0YXJ0KTtcbiAgICB9KTtcbiAgICByZXR1cm4gcmVzdWx0ICsgdGFpbDtcbiAgfVxuXG4gIHByb3RlY3RlZCBpbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQ6IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gSW50ZXJwcmV0ZXIuaW50ZXJwb2xhdGUodGV4dCwgc291cmNlID0+IHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UpKSByZXN1bHQgKz0gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbikpO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9LCBsaXRlcmFsKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKGV4cHIudmFsdWUsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QmluYXJ5RXhwcihleHByOiBFeHByLkJpbmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYmluYXJ5KGV4cHIsIHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShleHByOiBFeHByLkJpbmFyeSwgbGVmdDogYW55KSB7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuXG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2hFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICogcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50OlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAlIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBpcGU6XG4gICAgICAgIHJldHVybiBsZWZ0IHwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5DYXJldDpcbiAgICAgICAgcmV0dXJuIGxlZnQgXiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXI6XG4gICAgICAgIHJldHVybiBsZWZ0ID4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID49IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzczpcbiAgICAgICAgcmV0dXJuIGxlZnQgPCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3NFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPD0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA9PT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgIT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW5zdGFuY2VvZjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW5zdGFuY2VvZiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluOlxuICAgICAgICByZXR1cm4gbGVmdCBpbiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5SaWdodFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA+PiByaWdodDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMb2dpY2FsRXhwcihleHByOiBFeHByLkxvZ2ljYWwpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLnJhdyhleHByLmxlZnQpO1xuICAgIGNvbnN0IHVzZUxlZnQgPSBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PciA/IHRoaXMucmVhZChsZWZ0KSA6ICF0aGlzLnJlYWQobGVmdCk7XG4gICAgcmV0dXJuIHVzZUxlZnQgPyBsZWZ0IDogdGhpcy5yYXcoZXhwci5yaWdodCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBFeHByLlRlcm5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnJhdyh0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKSA/IGV4cHIudGhlbkV4cHIgOiBleHByLmVsc2VFeHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBFeHByLk51bGxDb2FsZXNjaW5nKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5yYXcoZXhwci5sZWZ0KTtcbiAgICByZXR1cm4gdGhpcy5yZWFkKGxlZnQpID09IG51bGwgPyB0aGlzLnJhdyhleHByLnJpZ2h0KSA6IGxlZnQ7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogRXhwci5Hcm91cGluZyk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMucmF3KGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXk/LmxleGVtZSA/PyBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG5jb25zdCBjYWNoZUxpbWl0ID0gNTEyO1xudHlwZSBTeW50YXggPSBFeHByLkV4cHJbXSB8IHsgcGFydHM6IChzdHJpbmcgfCBFeHByLkV4cHIpW107IGxpdGVyYWw6IGJvb2xlYW4gfTtcblxuLy8gVGhlIHJlbmRlcmVyIHJldXNlcyBzeW50YXggdHJlZXMgYWNyb3NzIHNjb3Blcy4gU3RhbmRhbG9uZSBpbnRlcnByZXRlcnNcbi8vIGNhbiByZWNvcmQgcmVzdWx0cyBvbiB0aG9zZSB0cmVlcywgc28gb25seSBjYWNoZSBpbiB0aGlzIGltcGxlbWVudGF0aW9uLlxuZXhwb3J0IGNsYXNzIFRlbXBsYXRlSW50ZXJwcmV0ZXIgZXh0ZW5kcyBJbnRlcnByZXRlciB7XG4gIHByaXZhdGUgc3ludGF4ID0gbmV3IE1hcDxzdHJpbmcsIFN5bnRheD4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiB0aGlzLnJlYWQoZXhwci5hY2NlcHQodGhpcykpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHJhdyhleHByOiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4gZXhwci5hY2NlcHQodGhpcyk7XG4gIH1cblxuICAvLyBEb3R0ZWQgdGVtcGxhdGUgcHJvcGVydGllcyBoYXZlIGEgZml4ZWQgc3RyaW5nIGtleS4gQ29tcHV0ZWQga2V5c1xuICAvLyBzdGlsbCBldmFsdWF0ZSBpbiBzY29wZSwgb25seSBhZnRlciB0aGUgb3B0aW9uYWwgcmVjZWl2ZXIgY2hlY2suXG4gIHByb3RlY3RlZCBtZW1iZXJLZXkoa2V5OiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4ga2V5IGluc3RhbmNlb2YgRXhwci5LZXkgPyBrZXkubmFtZS5saXRlcmFsIDogdGhpcy5ldmFsdWF0ZShrZXkpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHJlYWQodmFsdWU6IGFueSwga2V5PzogRXhwci5FeHByKTogYW55IHtcbiAgICBpZiAoISh2YWx1ZSBpbnN0YW5jZW9mIFNpZ25hbCkpIHJldHVybiB2YWx1ZTtcbiAgICAvLyBLZWVwIGV4cGxpY2l0IC52YWx1ZSBhbmQgbWV0aG9kcyBzdWNoIGFzIC5wZWVrKCkgb24gdGhlIHNpZ25hbC5cbiAgICBpZiAoa2V5IGluc3RhbmNlb2YgRXhwci5LZXkgfHwga2V5IGluc3RhbmNlb2YgRXhwci5MaXRlcmFsKSB7XG4gICAgICBjb25zdCBuYW1lID0ga2V5IGluc3RhbmNlb2YgRXhwci5LZXkgPyBrZXkubmFtZS5sZXhlbWUgOiBrZXkudmFsdWU7XG4gICAgICBpZiAobmFtZSA9PT0gXCJ2YWx1ZVwiIHx8IG5hbWUgPT09IFwicGVla1wiIHx8IG5hbWUgPT09IFwib25DaGFuZ2VcIiB8fFxuICAgICAgICAgIG5hbWUgPT09IFwid3JpdGFibGVcIiB8fCBuYW1lID09PSBcInVuc3Vic2NyaWJlXCIpIHJldHVybiB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlLnZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIGRlc3RpbmF0aW9uKG9iamVjdDogYW55LCBrZXk6IFByb3BlcnR5S2V5KSB7XG4gICAgLy8gS2V5ZWQgY29tcG9uZW50IHByb3BzIGNhbiBiZSBzdG9yZWQgYmVoaW5kIGZyYW1ld29yay1vd25lZCBhY2Nlc3NvcnMuXG4gICAgY29uc3QgZmllbGQgPSBrZXllZEFyZ3MuZ2V0KG9iamVjdCkgPyBvYmplY3Rba2V5XSA6IGRlc2NyaXB0b3Iob2JqZWN0LCBrZXkpPy52YWx1ZTtcbiAgICByZXR1cm4gZmllbGQgaW5zdGFuY2VvZiBTaWduYWwgPyB7IG9iamVjdDogZmllbGQsIGtleTogXCJ2YWx1ZVwiIH0gOiB7IG9iamVjdDogb2JqZWN0LCBrZXk6IGtleSB9O1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIC8vIFVzZSB0aGUgc291cmNlIGRpcmVjdGx5IG9uIGhvdCByZWFkcy4gT25seSBmb3JlYWNoIHByb2R1Y2VzIGFuIEVhY2hcbiAgICAvLyByb290LCBzbyB0aGUgc2FtZSB0ZXh0IGluIHRoZSBvdGhlciBncmFtbWFyIHN0aWxsIGdldHMgdmFsaWRhdGVkLlxuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMuc3ludGF4LmdldChzb3VyY2UpO1xuICAgIGlmIChBcnJheS5pc0FycmF5KGNhY2hlZCkgJiYgKGNhY2hlZFswXSBpbnN0YW5jZW9mIEV4cHIuRWFjaCkgPT09IGVhY2gpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgZXhwcmVzc2lvbnMgPSBzdXBlci50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgZWFjaCk7XG4gICAgaWYgKHRoaXMuc3ludGF4LnNpemUgPj0gY2FjaGVMaW1pdCkgdGhpcy5zeW50YXguZGVsZXRlKHRoaXMuc3ludGF4LmtleXMoKS5uZXh0KCkudmFsdWUhKTtcbiAgICB0aGlzLnN5bnRheC5zZXQoc291cmNlLCBleHByZXNzaW9ucyk7XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHVibGljIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcsIHNjb3BlID0gdGhpcy5zY29wZSwgbW9kZT86IFwiZWFjaFwiIHwgXCJyZWZlcmVuY2VcIiwgb2JzZXJ2ZT86ICh2YWx1ZTogdW5rbm93bikgPT4gdm9pZCkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgbW9kZSA9PT0gXCJlYWNoXCIpKSB7XG4gICAgICAgIHJlc3VsdCA9IG1vZGUgPT09IFwicmVmZXJlbmNlXCIgPyB0aGlzLnJhdyhleHByZXNzaW9uKSA6IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICAgIC8vIEEgbGF0ZXIgc3RhdGVtZW50IGNhbiB0aHJvdyBiZWZvcmUgdGhlIGV2ZW50IGhhbmRsZXIgcmV0dXJucy5cbiAgICAgICAgb2JzZXJ2ZT8uKHJlc3VsdCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgLy8gUm93cyBzaGFyZSBzeW50YXgsIG5ldmVyIHZhbHVlcy4gQSBzaW5nbGUgaW50ZXJwb2xhdGlvbiBuZWVkcyBuZWl0aGVyXG4gIC8vIGEgbmV3IGRlbGltaXRlciBzY2FuIG5vciBhbiBpbnRlcm1lZGlhdGUgc3RyaW5nIG9uIHN1YnNlcXVlbnQgcmVhZHMuXG4gIHByaXZhdGUgcGxhY2Vob2xkZXJzID0gbmV3IFdlYWtNYXA8b2JqZWN0LCB7IHRleHQ6IHN0cmluZzsgZXhwcmVzc2lvbjogRXhwci5FeHByIH0+KCk7XG5cbiAgcHVibGljIHJlbmRlcihub2RlOiB7IHZhbHVlOiBzdHJpbmcgfSkge1xuICAgIGNvbnN0IHRleHQgPSBub2RlLnZhbHVlO1xuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMucGxhY2Vob2xkZXJzLmdldChub2RlKTtcbiAgICBpZiAoY2FjaGVkPy50ZXh0ID09PSB0ZXh0KSByZXR1cm4gU3RyaW5nKHRoaXMuZXZhbHVhdGUoY2FjaGVkLmV4cHJlc3Npb24pKTtcbiAgICBpZiAodGV4dC5sZW5ndGggPiA0ICYmIHRleHQuc3RhcnRzV2l0aChcInt7XCIpICYmIGludGVycG9sYXRpb25FbmQodGV4dCwgMikgPT09IHRleHQubGVuZ3RoIC0gMikge1xuICAgICAgY29uc3QgZXhwcmVzc2lvbnMgPSB0aGlzLnRlbXBsYXRlUGFyc2UodGV4dC5zbGljZSgyLCAtMikpO1xuICAgICAgaWYgKGV4cHJlc3Npb25zLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICB0aGlzLnBsYWNlaG9sZGVycy5zZXQobm9kZSwgeyB0ZXh0OiB0ZXh0LCBleHByZXNzaW9uOiBleHByZXNzaW9uc1swXSB9KTtcbiAgICAgICAgcmV0dXJuIFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb25zWzBdKSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm1peGVkKHRleHQsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKSB7XG4gICAgcmV0dXJuIHRoaXMubWl4ZWQoZXhwci52YWx1ZSwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIG1peGVkKHRleHQ6IHN0cmluZywgbGl0ZXJhbDogYm9vbGVhbikge1xuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMuc3ludGF4LmdldCh0ZXh0KTtcbiAgICBpZiAoY2FjaGVkICYmICFBcnJheS5pc0FycmF5KGNhY2hlZCkgJiYgY2FjaGVkLmxpdGVyYWwgPT09IGxpdGVyYWwpIHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBwYXJ0IG9mIGNhY2hlZC5wYXJ0cykgcmVzdWx0ICs9IHR5cGVvZiBwYXJ0ID09PSBcInN0cmluZ1wiID8gcGFydCA6IFN0cmluZyh0aGlzLmV2YWx1YXRlKHBhcnQpKTtcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfVxuICAgIC8vIE1peGVkIHRleHQgaXMgb3B0aW9uYWwuIE9uY2UgZnVsbCwgbGVhdmUgdGhlIHNwYWNlIGZvciBleHByZXNzaW9uc1xuICAgIC8vIGluc3RlYWQgb2YgZXZpY3RpbmcgdGhlbSBmb3IgZXZlcnkgbmV3IGxhYmVsLlxuICAgIGlmICh0aGlzLnN5bnRheC5zaXplID49IGNhY2hlTGltaXQpIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUodGV4dCwgbGl0ZXJhbCk7XG4gICAgcmV0dXJuIHRoaXMucHJlcGFyZSh0ZXh0LCBsaXRlcmFsKTtcbiAgfVxuXG4gIHByaXZhdGUgcHJlcGFyZSh0ZXh0OiBzdHJpbmcsIGxpdGVyYWw6IGJvb2xlYW4pIHtcbiAgICAvLyBSZWNvcmQgc3ludGF4IHdoaWxlIGV2YWx1YXRpbmcgZnJvbSBsZWZ0IHRvIHJpZ2h0LiBBIGxhdGVyIHBhcnNlXG4gICAgLy8gZXJyb3IgbXVzdCBub3QgcHJldmVudCBlYXJsaWVyIGV4cHJlc3Npb25zIGZyb20gcnVubmluZy5cbiAgICBjb25zdCBwYXJ0czogKHN0cmluZyB8IEV4cHIuRXhwcilbXSA9IFtdO1xuICAgIGxldCB2YWx1ZSA9IFwiXCI7XG4gICAgY29uc3QgdGFpbCA9IHNjYW5JbnRlcnBvbGF0aW9ucyh0ZXh0LCBsaXRlcmFsLCAoYmVmb3JlLCBzb3VyY2UpID0+IHtcbiAgICAgIGlmIChiZWZvcmUpIHBhcnRzLnB1c2goYmVmb3JlKTtcbiAgICAgIHZhbHVlICs9IGJlZm9yZTtcbiAgICAgIGZvciAoY29uc3QgZXhwciBvZiB0aGlzLnRlbXBsYXRlUGFyc2Uoc291cmNlKSkge1xuICAgICAgICBwYXJ0cy5wdXNoKGV4cHIpO1xuICAgICAgICB2YWx1ZSArPSBTdHJpbmcodGhpcy5ldmFsdWF0ZShleHByKSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgLy8gUGFyc2luZyB0aGUgZXhwcmVzc2lvbnMgbWF5IGl0c2VsZiBoYXZlIGZpbGxlZCB0aGUgY2FjaGUuXG4gICAgaWYgKHBhcnRzLmxlbmd0aCAmJiB0aGlzLnN5bnRheC5zaXplIDwgY2FjaGVMaW1pdCkge1xuICAgICAgaWYgKHRhaWwpIHBhcnRzLnB1c2godGFpbCk7XG4gICAgICB0aGlzLnN5bnRheC5zZXQodGV4dCwgeyBwYXJ0czogcGFydHMsIGxpdGVyYWw6IGxpdGVyYWwgfSk7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZSArIHRhaWw7XG4gIH1cbn1cbiIsImV4cG9ydCBhYnN0cmFjdCBjbGFzcyBLTm9kZTxQYXJlbnQgPSBOb2RlPiB7XG4gICAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgICBwdWJsaWMgdHlwZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS05vZGVWaXNpdG9yPFIsIFBhcmVudCA9IE5vZGU+IHtcbiAgICB2aXNpdEVsZW1lbnRLTm9kZShrbm9kZTogRWxlbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0QXR0cmlidXRlS05vZGUoa25vZGU6IEF0dHJpYnV0ZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0VGV4dEtOb2RlKGtub2RlOiBUZXh0PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRDb21tZW50S05vZGUoa25vZGU6IENvbW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdERvY3R5cGVLTm9kZShrbm9kZTogRG9jdHlwZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgRWxlbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIGF0dHJpYnV0ZXM6IEtOb2RlW107XG4gICAgcHVibGljIGNoaWxkcmVuOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBzZWxmOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCBhdHRyaWJ1dGVzOiBLTm9kZVtdLCBjaGlsZHJlbjogS05vZGVbXSwgc2VsZjogYm9vbGVhbiwgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZWxlbWVudCc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMuYXR0cmlidXRlcyA9IGF0dHJpYnV0ZXM7XG4gICAgICAgIHRoaXMuY2hpbGRyZW4gPSBjaGlsZHJlbjtcbiAgICAgICAgdGhpcy5zZWxmID0gc2VsZjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFbGVtZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5FbGVtZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdHRyaWJ1dGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdhdHRyaWJ1dGUnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXR0cmlidXRlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5BdHRyaWJ1dGUnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRleHQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ3RleHQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGV4dEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuVGV4dCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ29tbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnY29tbWVudCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDb21tZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Db21tZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEb2N0eXBlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdkb2N0eXBlJztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdERvY3R5cGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkRvY3R5cGUnO1xuICAgIH1cbn1cblxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBTZWxmQ2xvc2luZ1RhZ3MgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVQYXJzZXIge1xuICBwdWJsaWMgY3VycmVudDogbnVtYmVyO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgcHVibGljIG5vZGVzOiBOb2RlLktOb2RlW107XG5cbiAgcHVibGljIHBhcnNlKHNvdXJjZTogc3RyaW5nKTogTm9kZS5LTm9kZVtdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcblxuICAgIGNoaWxkcmVuKHRoaXMsIHRoaXMubm9kZXMpO1xuICAgIHRoaXMuc291cmNlID0gXCJcIjtcbiAgICByZXR1cm4gdGhpcy5ub2RlcztcbiAgfVxufVxuXG5mdW5jdGlvbiBtYXRjaChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCB0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgaWYgKCFjaGVjayhjdXJzb3IsIHRleHQpKSByZXR1cm4gZmFsc2U7XG4gIGN1cnNvci5jdXJyZW50ICs9IHRleHQubGVuZ3RoO1xuICBjdXJzb3IuY29sICs9IHRleHQubGVuZ3RoO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gdW5leHBlY3RlZEVuZChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nPzogc3RyaW5nIHwgc3RyaW5nW10pOiBuZXZlciB7XG4gIHJldHVybiBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IGBFeHBlY3RlZCBjbG9zaW5nICR7Y2xvc2luZ31gIH0pO1xufVxuXG5mdW5jdGlvbiBhZHZhbmNlKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc/OiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKGVvZihjdXJzb3IpKSB1bmV4cGVjdGVkRW5kKGN1cnNvciwgY2xvc2luZyk7XG4gIGlmIChjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSA9PT0gXCJcXG5cIikge1xuICAgIGN1cnNvci5saW5lICs9IDE7XG4gICAgY3Vyc29yLmNvbCA9IDA7XG4gIH1cbiAgY3Vyc29yLmN1cnJlbnQrKztcbiAgY3Vyc29yLmNvbCsrO1xufVxuXG5mdW5jdGlvbiBjaGVjayhjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCB0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCBjdXJzb3IuY3VycmVudCk7XG59XG5cbmZ1bmN0aW9uIGVvZihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjdXJzb3IuY3VycmVudCA+PSBjdXJzb3Iuc291cmNlLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gZXJyb3IoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IHVua25vd24gPSB7fSk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIGN1cnNvcik7XG59XG5cbmZ1bmN0aW9uIGNoaWxkcmVuKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10sIG5hbWU/OiBzdHJpbmcpIHtcbiAgd2hpbGUgKHRydWUpIHtcbiAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgaWYgKGVvZihjdXJzb3IpKSBicmVhaztcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwvXCIpKSB7XG4gICAgICBpZiAoIW5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIG5hbWUpKSB7XG4gICAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCI+XCIpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI8IS0tXCIpKSB1bnRpbChjdXJzb3IsIFwiLS0+XCIpO1xuICAgIGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8IWRvY3R5cGVcIikgfHwgbWF0Y2goY3Vyc29yLCBcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgbm9kZXMucHVzaChuZXcgTm9kZS5Eb2N0eXBlKHVudGlsKGN1cnNvciwgXCI+XCIpLnRyaW0oKSwgY3Vyc29yLmxpbmUpKTtcbiAgICB9IGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8XCIpKSBub2Rlcy5wdXNoKGVsZW1lbnQoY3Vyc29yKSk7XG4gICAgZWxzZSB0ZXh0KGN1cnNvciwgbm9kZXMpO1xuICB9XG4gIGlmIChuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbn1cblxuZnVuY3Rpb24gZWxlbWVudChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogTm9kZS5LTm9kZSB7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIi9cIiwgXCI+XCIpO1xuICBpZiAoIW5hbWUpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICB9XG5cbiAgY29uc3QgYXR0cnMgPSBhdHRyaWJ1dGVzKGN1cnNvcik7XG5cbiAgY29uc3QgZXhwbGljaXQgPSBtYXRjaChjdXJzb3IsIFwiLz5cIik7XG4gIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gIGlmICghZXhwbGljaXQgJiYgIW1hdGNoKGN1cnNvciwgXCI+XCIpKSB7XG4gICAgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCk7XG4gIH1cbiAgY29uc3QgY29udGVudHM6IE5vZGUuS05vZGVbXSA9IFtdO1xuICBpZiAoIXNlbGYpIGNoaWxkcmVuKGN1cnNvciwgY29udGVudHMsIG5hbWUpO1xuICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRycywgY29udGVudHMsIHNlbGYsIGxpbmUpO1xufVxuXG5mdW5jdGlvbiBhdHRyaWJ1dGVzKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLkF0dHJpYnV0ZVtdIHtcbiAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICB3aGlsZSAoIWNoZWNrKGN1cnNvciwgXCI+XCIpICYmICFjaGVjayhjdXJzb3IsIFwiLz5cIikgJiYgIWVvZihjdXJzb3IpKSB7XG4gICAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICAgIGNvbnN0IG5hbWUgPSBpZGVudGlmaWVyKGN1cnNvciwgXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICBsZXQgdmFsdWUgPSBcIlwiO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPVwiKSkge1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgY29uc3QgcXVvdGUgPSBjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIFwiJ1wiKSB8fCBtYXRjaChjdXJzb3IsICdcIicpKSB2YWx1ZSA9IHVudGlsKGN1cnNvciwgcXVvdGUpO1xuICAgICAgZWxzZSB2YWx1ZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj5cIiwgXCIvPlwiKTtcbiAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICB9XG4gICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCBkZWNvZGVFbnRpdGllcyh2YWx1ZSksIGxpbmUpKTtcbiAgfVxuICByZXR1cm4gYXR0cmlidXRlcztcbn1cblxuZnVuY3Rpb24gdGV4dChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBub2RlczogTm9kZS5LTm9kZVtdKSB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgd2hpbGUgKCFlb2YoY3Vyc29yKSAmJiAhY2hlY2soY3Vyc29yLCBcIjxcIikpIHtcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcInt7XCIpKSB7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKGN1cnNvci5zb3VyY2UsIGN1cnNvci5jdXJyZW50LCBjdXJzb3IpO1xuICAgICAgd2hpbGUgKGN1cnNvci5jdXJyZW50IDwgZW5kICsgMikgYWR2YW5jZShjdXJzb3IpO1xuICAgIH0gZWxzZSBhZHZhbmNlKGN1cnNvcik7XG4gIH1cbiAgY29uc3QgcmF3ID0gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQpLnRyaW0oKTtcbiAgaWYgKHJhdykgbm9kZXMucHVzaChuZXcgTm9kZS5UZXh0KGRlY29kZUVudGl0aWVzKHJhdyksIGxpbmUpKTtcbn1cblxuZnVuY3Rpb24gZGVjb2RlRW50aXRpZXModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyZuYnNwOy9nLCBcIlxcdTAwYTBcIilcbiAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAucmVwbGFjZSgvJmd0Oy9nLCBcIj5cIilcbiAgICAucmVwbGFjZSgvJnF1b3Q7L2csICdcIicpXG4gICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAucmVwbGFjZSgvJmFtcDsvZywgXCImXCIpOyAvLyBtdXN0IGJlIGxhc3QgdG8gYXZvaWQgZG91YmxlLWRlY29kaW5nXG59XG5cbmZ1bmN0aW9uIGlzU3BhY2UoYzogc3RyaW5nKSB7XG4gIHJldHVybiBjID09PSBcIiBcIiB8fCBjID09PSBcIlxcblwiIHx8IGMgPT09IFwiXFx0XCIgfHwgYyA9PT0gXCJcXHJcIjtcbn1cblxuZnVuY3Rpb24gd2hpdGVzcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogdm9pZCB7XG4gIHdoaWxlIChpc1NwYWNlKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdKSkgYWR2YW5jZShjdXJzb3IpO1xufVxuXG4vLyBUaGUgZmlyc3QgZGVsaW1pdGVyIHZhcmllcyBieSBjb250ZXh0LiBBbGwgaWRlbnRpZmllcnMgZW5kIGF0ID4gb3IgLz4uXG4vLyBLZWVwIHRoZSBmdWxsIGxpc3QgZm9yIHVuZmluaXNoZWQtaW5wdXQgZGlhZ25vc3RpY3MuXG50eXBlIERlbGltaXRlcnMgPSBbXCIvXCIsIFwiPlwiXSB8IFtcIj1cIiwgXCI+XCIsIFwiLz5cIl0gfCBbXCI+XCIsIFwiLz5cIl07XG5cbmZ1bmN0aW9uIGlkZW50aWZpZXIoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgLi4uY2xvc2luZzogRGVsaW1pdGVycyk6IHN0cmluZyB7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgLy8gTmFtZXMgY2Fubm90IHNwYW4gbGluZXMuIEFkdmFuY2UgdGhlIGNvbHVtbiBvbmNlIGZvciB0aGUgZW50aXJlIG5hbWUuXG4gIGNvbnN0IHNvdXJjZSA9IGN1cnNvci5zb3VyY2U7XG4gIGxldCBlbmQgPSBzdGFydDtcbiAgd2hpbGUgKGVuZCA8IHNvdXJjZS5sZW5ndGgpIHtcbiAgICBjb25zdCBjID0gc291cmNlW2VuZF07XG4gICAgaWYgKGlzU3BhY2UoYykgfHwgYyA9PT0gXCI+XCIgfHwgYyA9PT0gY2xvc2luZ1swXSB8fCAoYyA9PT0gXCIvXCIgJiYgc291cmNlW2VuZCArIDFdID09PSBcIj5cIikpIGJyZWFrO1xuICAgIGVuZCsrO1xuICB9XG4gIGN1cnNvci5jdXJyZW50ID0gZW5kO1xuICBjdXJzb3IuY29sICs9IGVuZCAtIHN0YXJ0O1xuICBpZiAoZW5kID09PSBzb3VyY2UubGVuZ3RoKSB1bmV4cGVjdGVkRW5kKGN1cnNvciwgY2xvc2luZyk7XG4gIGNvbnN0IG5hbWUgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGVuZCkudHJpbSgpO1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIHJldHVybiBuYW1lO1xufVxuXG5mdW5jdGlvbiB1bnRpbChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICB3aGlsZSAoIW1hdGNoKGN1cnNvciwgY2xvc2luZykpIGFkdmFuY2UoY3Vyc29yLCBjbG9zaW5nKTtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgYmF0Y2ggfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gQm90aCBrZXllZCByZWZyZXNoZXMgYW5kIGFzeW5jaHJvbm91cyByZXNvdXJjZXMgcHVibGlzaCBpbnRvIHNoYXJlZFxuLy8gZ3JhcGhzLiBUaGUgZmlyc3QgZmFpbGluZyBjb21wdXRlZCBvd25zIGl0cyBlcnJvci4gQSBiaW5kaW5nIG9yIGVmZmVjdFxuLy8gdGhhdCBhbHJlYWR5IHJlcG9ydGVkIGl0IGxlYXZlcyBhIG51bGwgZW50cnkgdG8gcHJldmVudCBhIHNlY29uZCByZXBvcnQuXG5sZXQgZmFpbHVyZXM6IE1hcDx1bmtub3duLCBDb21wb25lbnQgfCBudWxsPiB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdGYWlsZWQoZXJyb3I6IHVua25vd24pIHtcbiAgZmFpbHVyZXM/LnNldChlcnJvciwgbnVsbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdWJsaXNoKG93bmVyOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHBoYXNlOiBcInJlbmRlclwiIHwgXCJ3YXRjaGVyXCIsIHJlZnJlc2g6ICgpID0+IHZvaWQpIHtcbiAgaWYgKGZhaWx1cmVzKSByZXR1cm4gcmVmcmVzaCgpO1xuICBmYWlsdXJlcyA9IG5ldyBNYXAoKTtcbiAgdHJ5IHsgYmF0Y2gocmVmcmVzaCk7IH1cbiAgY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc3Qgc291cmNlID0gZmFpbHVyZXMuZ2V0KGVycm9yKTtcbiAgICAvLyBBIGhhbmRsZXIgY2FuIHN5bmNocm9ub3VzbHkgc3RhcnQgYW4gaW5kZXBlbmRlbnQgcHVibGljYXRpb24uXG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIHBoYXNlLCBzb3VyY2UgPz8gb3duZXIpO1xuICAgIHJldHVybjtcbiAgfVxuICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG93bmVkQ29tcHV0YXRpb248VD4ob3duZXI6IENvbXBvbmVudCwgZm46ICgpID0+IFQpIHtcbiAgcmV0dXJuICgpID0+IHtcbiAgICB0cnkgeyByZXR1cm4gZm4oKTsgfVxuICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IGFib3J0T3duZXIsIG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHB1Ymxpc2ggfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCBzaWduYWwsIFNpZ25hbE9wdGlvbnMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG50eXBlIFJlc3VsdDxUPiA9IHsgdmFsdWU6IFQgfSB8IHsgZXJyb3I6IHVua25vd24gfTtcblxuLy8gQSBwcm9taXNlIGNhbiBvdXRsaXZlIGV2ZXJ5IGNvbXBvbmVudCB0aGF0IHVzZWQgaXQuIEdpdmUgaXQgb25seSBhXG4vLyBkZXRhY2hhYmxlIGNhbGxiYWNrLCBuZXZlciBhIGNsb3N1cmUgb3ZlciB0aGUgbG9hZGVyIG9yIHByZXZpb3VzIHZhbHVlLlxuY2xhc3MgUmVxdWVzdDxUPiB7XG4gIGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbW1pdD86IChyZXN1bHQ6IFJlc3VsdDxUPikgPT4gdm9pZDtcblxuICBhYm9ydCgpIHtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgICBhYm9ydE93bmVyKHRoaXMuY29udHJvbGxlcik7XG4gICAgdGhpcy5jb250cm9sbGVyID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgbGlzdGVuKHByb21pc2U6IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIGxldCByZXN1bHQ6IFJlc3VsdDxUPjtcbiAgICB0cnkgeyByZXN1bHQgPSB7IHZhbHVlOiBhd2FpdCBwcm9taXNlIH07IH1cbiAgICBjYXRjaCAoZXJyb3IpIHsgcmVzdWx0ID0geyBlcnJvcjogZXJyb3IgfTsgfVxuICAgIHRoaXMuY29tbWl0Py4ocmVzdWx0KTtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG4vKiogRGVwZW5kZW5jaWVzIHJlYWQgc3luY2hyb25vdXNseSBieSBsb2FkIHJlc3RhcnQgdGhlIHJlcXVlc3QuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVSZXNvdXJjZTxUPihcbiAgbG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgb3duZXI/OiBDb21wb25lbnRcbikge1xuICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdXBkYXRlID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4gcHVibGlzaChvd25lciwgXCJ3YXRjaGVyXCIsICgpID0+IHsgc3RhdGUudmFsdWUgPSBuZXh0OyB9KTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSB1cGRhdGUoeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIGxvYWRpbmc6IHRydWUgfSk7XG4gICAgaWYgKCFyZXF1ZXN0LmNvbnRyb2xsZXIpIHJldHVybjtcbiAgICByZXF1ZXN0LmNvbW1pdCA9IHJlc3VsdCA9PiB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIC4uLnJlc3VsdCwgbG9hZGluZzogZmFsc2UgfSk7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcmVxdWVzdC5saXN0ZW4obG9hZChyZXF1ZXN0LmNvbnRyb2xsZXIuc2lnbmFsKSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlcXVlc3QuY29tbWl0Py4oeyBlcnJvcjogZXJyb3IgfSk7XG4gICAgfVxuICB9LCBhYm9ydCk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSk7XG4gICAgc3RvcCgpO1xuICAgIGNhbmNlbCgpO1xuICAgIC8vIEEgcmV0YWluZWQgcmVxdWVzdCBoYW5kbGUgc2hvdWxkIHJlbGVhc2UgaXRzIGxvYWRlciBhbmQgb3duZXIgdG9vLlxuICAgIGxvYWQgPSBvd25lciA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBvbkFib3J0KGFib3J0LCBkaXNwb3NlKTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQsIG93bmVkQ29tcHV0YXRpb24gfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsga2V5ZWRBcmdzIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmZ1bmN0aW9uIHJlcG9ydFdhdGNoZXIob3duZXI6IENvbXBvbmVudCwgZXJyb3I6IHVua25vd24pIHtcbiAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpKTtcbn1cblxuLy8gU2hhcmVkIHNpZ25hbHMgY2FuIGJlIHdyaXR0ZW4gYnkgYW5vdGhlciBhcHBsaWNhdGlvbi4gUmVwb3J0IGZhaWx1cmVzIHRvXG4vLyB0aGUgb2JzZXJ2ZXIncyBvd25lciwgaW5jbHVkaW5nIHJlamVjdGlvbnMgYWZ0ZXIgdGhlIGluaXRpYXRpbmcgZXZlbnQgZW5kcy5cbmZ1bmN0aW9uIG93bmVkQ2FsbGJhY2s8QXJncyBleHRlbmRzIHVua25vd25bXT4ob3duZXI6IENvbXBvbmVudCwgZm46ICguLi5hcmdzOiBBcmdzKSA9PiB1bmtub3duKSB7XG4gIGNvbnN0IHJlcG9ydCA9IHJlcG9ydFdhdGNoZXIuYmluZChudWxsLCBvd25lcik7XG4gIHJldHVybiAoLi4uYXJnczogQXJncykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBmbiguLi5hcmdzKTtcbiAgICAgIGlmIChyZXN1bHQpIHVudHJhY2tlZCgoKSA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgb3duZXIsIHJlcG9ydCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgfVxuICB9O1xufVxuXG4vLyBNb3N0IHByb3BzIGFyZSBzbmFwc2hvdHMuIE9ubHkgcmV1c2VkIGhvc3RzIHdpdGggY29tcG9uZW50LW93bmVkXG4vLyBvYnNlcnZlcnMgbmVlZCB0byB0cmFjayByZXBsYWNlbWVudCBvZiBpbmRpdmlkdWFsIGFyZ3VtZW50IHZhbHVlcy5cbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZ2V0KGFyZ3MpID09PSBmYWxzZSkge1xuICAgIGtleWVkQXJncy5zZXQoYXJncywgdHJ1ZSk7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvd25lci4kYWJvcnRDb250cm9sbGVyO1xufVxuXG5pbnRlcmZhY2UgQ29tcG9uZW50QXJnczxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIGFyZ3M6IFRBcmdzO1xuICAkYWJvcnRDb250cm9sbGVyPzogQWJvcnRDb250cm9sbGVyO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbXBvbmVudDxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIHN0YXRpYyB0ZW1wbGF0ZT86IHN0cmluZztcbiAgYXJnczogVEFyZ3M7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xuICAkYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXI7XG4gICRyZW5kZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByb3BzPzogQ29tcG9uZW50QXJnczxUQXJncz4pIHtcbiAgICB0aGlzLiRhYm9ydENvbnRyb2xsZXIgPSBwcm9wcz8uJGFib3J0Q29udHJvbGxlciA/PyBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdGhpcy5hcmdzID0gcHJvcHM/LmFyZ3MgPz8ge30gYXMgVEFyZ3M7XG4gICAgaWYgKHByb3BzPy5yZWYpIHtcbiAgICAgIHRoaXMucmVmID0gcHJvcHMucmVmO1xuICAgICAgY29uc3Qgc2NvcGUgPSAodGhpcy5jb25zdHJ1Y3RvciBhcyBhbnkpLiRzY29wZTtcbiAgICAgIGlmIChzY29wZSAhPT0gdW5kZWZpbmVkICYmIHRoaXMucmVmIGluc3RhbmNlb2YgRWxlbWVudCkgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwodGhpcy5yZWYsIFwiZGF0YS1rLXNjb3BlXCIsIHNjb3BlKTtcbiAgICB9XG4gICAgaWYgKHByb3BzPy50cmFuc3BpbGVyKSB7XG4gICAgICB0aGlzLnRyYW5zcGlsZXIgPSBwcm9wcy50cmFuc3BpbGVyO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgcmVhY3RpdmUgZWZmZWN0IHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogUnVucyBpbW1lZGlhdGVseSBhbmQgcmUtcnVucyB3aGVuIGFueSBzaWduYWwgZGVwZW5kZW5jeSBjaGFuZ2VzLlxuICAgKi9cbiAgZWZmZWN0KGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgcmF3RWZmZWN0KG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICAvKipcbiAgICogV2F0Y2hlcyBhIHNwZWNpZmljIHNpZ25hbCBmb3IgY2hhbmdlcy5cbiAgICogRG9lcyBOT1QgcnVuIGltbWVkaWF0ZWx5LlxuICAgKi9cbiAgd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+KTogdm9pZCB7XG4gICAgc2lnLm9uQ2hhbmdlKG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCB0aGlzLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSBjb21wdXRlZCBzaWduYWwgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBUaGUgaW50ZXJuYWwgZWZmZWN0IGlzIGF1dG9tYXRpY2FsbHkgY2xlYW5lZCB1cCB3aGVuIHRoZSBjb21wb25lbnQgaXMgZGVzdHJveWVkLlxuICAgKi9cbiAgY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQpOiBTaWduYWw8VD4ge1xuICAgIHJldHVybiByYXdDb21wdXRlZChvd25lZENvbXB1dGF0aW9uKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIGxpZmV0aW1lKHRoaXMpLCB0aGlzKTtcbiAgfVxuXG4gIG9uTW91bnQoKSB7IH1cbiAgb25SZW5kZXIoKSB7IH1cbiAgb25DaGFuZ2VzKCkgeyB9XG4gIG9uRGVzdHJveSgpIHsgfVxuICBvbkVycm9yPyhlcnJvcjogRXJyb3IsIHBoYXNlOiBzdHJpbmcpOiB2b2lkO1xuXG4gIHJlbmRlcigpIHtcbiAgICB0aGlzLiRyZW5kZXI/LigpO1xuICB9XG59XG5cbmV4cG9ydCB0eXBlIEthc3BlckVudGl0eSA9IENvbXBvbmVudCB8IFJlY29yZDxzdHJpbmcsIGFueT4gfCBudWxsIHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgdHlwZSBDb21wb25lbnRDbGFzcyA9IHsgbmV3KGFyZ3M/OiBDb21wb25lbnRBcmdzPGFueT4pOiBDb21wb25lbnQgfTtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tcG9uZW50UmVnaXN0cnkge1xuICBbdGFnTmFtZTogc3RyaW5nXToge1xuICAgIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MgfCAoKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pO1xuICAgIG5vZGVzPzogS05vZGVbXTtcbiAgICBsYXp5PzogYm9vbGVhbjtcbiAgICBmYWxsYmFjaz86IENvbXBvbmVudENsYXNzO1xuICB9O1xufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyB1bnRyYWNrZWQgfSBmcm9tIFwiLi9zaWduYWxcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmZ1bmN0aW9uIHJ1bnRpbWVFcnJvcihjYXVzZTogdW5rbm93biwgbWVzc2FnZSA9IFwiVW5rbm93biBlcnJvclwiKSB7XG4gIGNvbnN0IGVycm9yID0gbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuUlVOVElNRV9FUlJPUiwgeyBtZXNzYWdlOiBtZXNzYWdlIH0pO1xuICBlcnJvci5jYXVzZSA9IGNhdXNlO1xuICByZXR1cm4gZXJyb3I7XG59XG5cbmZ1bmN0aW9uIGRpYWdub3N0aWMoY2F1c2U6IHVua25vd24sIHRhZz86IHN0cmluZykge1xuICB0cnkge1xuICAgIGlmIChjYXVzZSBpbnN0YW5jZW9mIEthc3BlckVycm9yKSB7XG4gICAgICAvLyBQcmVzZXJ2ZSBpbm5lciBsb2NhdGlvbnMgd2hpbGUgYW5ub3RhdGluZyBhIGZyZXNoIGNvcHkgb2YgYVxuICAgICAgLy8gc2hhcmVkIGVycm9yLiBGb3JtYXR0aW5nIGl0cyBhcmd1bWVudHMgdHdpY2UgY291bGQgaW52b2tlIGdldHRlcnMuXG4gICAgICBpZiAoY2F1c2UuZGlyZWN0aXZlIHx8ICh0YWcgJiYgY2F1c2UudGFnTmFtZSkpIHJldHVybiBjYXVzZTtcbiAgICAgIGNvbnN0IGNvcHkgPSBuZXcgS2FzcGVyRXJyb3IoY2F1c2UuY29kZSk7XG4gICAgICBjb3B5LmxpbmUgPSBjYXVzZS5saW5lO1xuICAgICAgY29weS5jb2wgPSBjYXVzZS5jb2w7XG4gICAgICBjb3B5LmFyZ3MgPSBjYXVzZS5hcmdzO1xuICAgICAgY29weS50YWdOYW1lID0gY2F1c2UudGFnTmFtZTtcbiAgICAgIGNvcHkubWVzc2FnZSA9IGNhdXNlLm1lc3NhZ2U7XG4gICAgICBjb3B5LmNhdXNlID0gY2F1c2U7XG4gICAgICByZXR1cm4gY29weTtcbiAgICB9XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSwgU3RyaW5nKChjYXVzZSBhcyBFcnJvcik/Lm1lc3NhZ2UgPz8gY2F1c2UpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gIH1cbn1cblxuLy8gRm9ybWF0dGluZywgbWV0YWRhdGEgZ2V0dGVycyBhbmQgZXZlbiBpbnN0YW5jZW9mIGNhbiBmYWlsIGZvciB1c2VyIHZhbHVlcy5cbi8vIEtlZXAgdGhlIG9yaWdpbmFsIGNhdXNlIGFuZCBuZXZlciB0aHJvdyBhIGRpYWdub3N0aWMgaW50byB0aGUgd3JpdGluZyBhcHAuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ0Vycm9yKGNhdXNlOiB1bmtub3duLCBpbnN0YW5jZTogYW55LCBub2RlOiBLTm9kZSwgbW9kZTogc3RyaW5nKSB7XG4gIHJldHVybiB1bnRyYWNrZWQoKCkgPT4ge1xuICAgIGNvbnN0IGVyciA9IGRpYWdub3N0aWMoY2F1c2UpO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZXJyLmRpcmVjdGl2ZSkgcmV0dXJuIGVycjtcblxuICAgICAgY29uc3Qgc291cmNlID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy4kc291cmNlO1xuICAgICAgZXJyLmNvbXBvbmVudCA9IGluc3RhbmNlPy5jb25zdHJ1Y3Rvcj8ubmFtZTtcbiAgICAgIGVyci5maWxlID0gc291cmNlPy5maWxlO1xuICAgICAgZXJyLmxpbmUgPSAoc291cmNlPy5vZmZzZXQgPz8gMCkgKyBub2RlLmxpbmU7XG4gICAgICBlcnIuZGlyZWN0aXZlID0gbm9kZS50eXBlID09PSBcImF0dHJpYnV0ZVwiID8gKG5vZGUgYXMgQXR0cmlidXRlKS5uYW1lIDogXCJ7eyB9fVwiO1xuICAgICAgZXJyLm1lc3NhZ2UgKz0gYFxcbiAgYXQgJHtlcnIuZmlsZSA/PyBlcnIuY29tcG9uZW50ID8/IFwidGVtcGxhdGVcIn06JHtlcnIubGluZX0gKCR7ZXJyLmRpcmVjdGl2ZX0pYDtcblxuICAgICAgY29uc3QgbmFtZSA9IG1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiBlcnIuY29kZSA9PT0gS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiAmJlxuICAgICAgICBkZXNjcmlwdG9yKGVyci5hcmdzLCBcIm5hbWVcIik/LnZhbHVlO1xuICAgICAgaWYgKHR5cGVvZiBuYW1lID09PSBcInN0cmluZ1wiICYmIG5hbWUgJiYgaW5zdGFuY2UpIHtcbiAgICAgICAgLy8gU3VnZ2VzdCBhIG1ldGhvZCBvbmUgaW5zZXJ0aW9uLCBkZWxldGlvbiBvciBzdWJzdGl0dXRpb24gYXdheS5cbiAgICAgICAgY29uc3Qgc2ltaWxhciA9IE9iamVjdC5rZXlzKGluc3RhbmNlKS5maW5kKGtleSA9PiB7XG4gICAgICAgICAgaWYgKGtleSA9PT0gbmFtZSkgcmV0dXJuIGZhbHNlO1xuICAgICAgICAgIGxldCBpID0gMDtcbiAgICAgICAgICB3aGlsZSAoa2V5W2ldID09PSBuYW1lW2ldKSBpKys7XG4gICAgICAgICAgcmV0dXJuIGtleS5zbGljZShpICsgTnVtYmVyKGtleS5sZW5ndGggPj0gbmFtZS5sZW5ndGgpKSA9PT0gbmFtZS5zbGljZShpICsgTnVtYmVyKG5hbWUubGVuZ3RoID49IGtleS5sZW5ndGgpKSAmJlxuICAgICAgICAgICAgdHlwZW9mIGRlc2NyaXB0b3IoaW5zdGFuY2UsIGtleSk/LnZhbHVlID09PSBcImZ1bmN0aW9uXCI7XG4gICAgICAgIH0pO1xuICAgICAgICBlcnIuaGludCA9IHNpbWlsYXIgPyBgRGlkIHlvdSBtZWFuIFwiJHtzaW1pbGFyfVwiP2AgOiBcIkNoZWNrIHRoZSBtZXRob2QgbmFtZSBhbmQgdGVtcGxhdGUgaW1wb3J0cy5cIjtcbiAgICAgICAgZXJyLm1lc3NhZ2UgKz0gXCJcXG4gIFwiICsgZXJyLmhpbnQ7XG4gICAgICB9XG4gICAgICByZXR1cm4gZXJyO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSk7XG4gICAgfVxuICB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGVsZW1lbnRFcnJvcihjYXVzZTogdW5rbm93biwgdGFnOiBzdHJpbmcpIHtcbiAgdHJ5IHsgcmV0dXJuIGRpYWdub3N0aWMoY2F1c2UsIHRhZykud2l0aFRhZyh0YWcpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIHJ1bnRpbWVFcnJvcihjYXVzZSkud2l0aFRhZyh0YWcpOyB9XG59XG4iLCJpbXBvcnQgdHlwZSB7IFJlbmRlclBhcmVudCB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgcHVibGlzaCB9IGZyb20gXCIuL293bmVkLXVwZGF0ZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG4vLyBBbiBpbmRlcGVuZGVudGx5IG1vdW50ZWQgYXBwIG93bnMgaXRzIGNoaWxkcmVuLiBUaGUgZW5jbG9zaW5nIGtleWVkIHJvd1xuLy8gc3RpbGwgb3ducyBhbnkgYmluZGluZ3MgaXQgaW5zdGFsbGVkIG9uIHRoZSBob3N0IGl0c2VsZi5cbmV4cG9ydCBjb25zdCBtb3VudHMgPSBuZXcgV2Vha01hcDxSZW5kZXJQYXJlbnQsIG9iamVjdD4oKTtcblxuZXhwb3J0IHR5cGUgQmluZGluZyA9ICgoKSA9PiB2b2lkKSAmIHsgcnVuPzogKCkgPT4gdm9pZCB9O1xuaW50ZXJmYWNlIEJpbmRpbmdzIHtcbiAgJGthc3BlckVmZmVjdHM/OiBCaW5kaW5nW10gfCBudWxsO1xuICAka2FzcGVyUmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gICRrYXNwZXJFbmQ/OiBDb21tZW50O1xuICAka2FzcGVySW5zdGFuY2U/OiBDb21wb25lbnQ7XG59XG5cbmNvbnN0IGZvcm0gPSAvKiBAX19QVVJFX18gKi8gU3ltYm9sLmZvcihcImthc3Blci5iaW5kaW5nc1wiKTtcbmNvbnN0IG5vZGVOYW1lID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5vZGVOYW1lXCIpO1xuZXhwb3J0IGludGVyZmFjZSBCb3VuZE5vZGUgZXh0ZW5kcyBOb2RlLCBCaW5kaW5ncyB7XG4gIFtmb3JtXT86IEJpbmRpbmdzO1xufVxuXG4vLyBBIG5hbWVkIGNvbnRyb2wgY2FuIGhpZGUgZXZlbiBhbiBvd24gcHJvcGVydHkgb24gaXRzIGZvcm0uIE9ubHkgZm9ybXNcbi8vIG5lZWQgYSBzZXBhcmF0ZSByZWNvcmQuIFNoYXJlIGl0cyBrZXkgd2l0aCBob3QgcmVsb2FkIGFuZCBvdGhlciBjb3BpZXMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3NGb3Iobm9kZTogQm91bmROb2RlKTogQmluZGluZ3Mge1xuICBpZiAobm9kZU5hbWUobm9kZSkgIT09IFwiRk9STVwiKSByZXR1cm4gbm9kZTtcbiAgaWYgKCFub2RlW2Zvcm1dKSB7XG4gICAgLy8gUmV1c2UgYW4gZWFybGllciBydW50aW1lJ3MgYmluZGluZ3MuIFdoZW4gaXQgdGVhcnMgZG93biBhIG5ld2VyXG4gICAgLy8gZm9ybSBpdCBjYW4gaW52b2tlIHRoaXMgb25lIGRpc3Bvc2VyIHdpdGhvdXQgcmV0YWluaW5nIGl0cyBvd25lci5cbiAgICBpZiAobm9kZS4ka2FzcGVyRWZmZWN0cyA9PT0gbnVsbCB8fCBBcnJheS5pc0FycmF5KG5vZGUuJGthc3BlckVmZmVjdHMpIHx8IG5vZGUuJGthc3Blckluc3RhbmNlPy5yZWYgPT09IG5vZGUpIHJldHVybiBub2RlO1xuICAgIG5vZGVbZm9ybV0gPSB7fTtcbiAgICBpZiAoIW5vZGUuJGthc3BlckVmZmVjdHMpIG5vZGUuJGthc3BlckVmZmVjdHMgPSBbKCkgPT4gZGVzdHJveU5vZGUobm9kZSldO1xuICB9XG4gIHJldHVybiBub2RlW2Zvcm1dO1xufVxuXG4vLyBBIGZvcm0gY29udHJvbCBuYW1lZCBhZnRlciBhIERPTSBwcm9wZXJ0eSBzaGFkb3dzIHRoZSBuYXRpdmUgZ2V0dGVyLlxuZnVuY3Rpb24gbmF0aXZlPEsgZXh0ZW5kcyBrZXlvZiBOb2RlPihrZXk6IEspIHtcbiAgbGV0IGdldDogKCkgPT4gTm9kZVtLXTtcbiAgcmV0dXJuIChub2RlOiBOb2RlKTogTm9kZVtLXSA9PiAoZ2V0ID8/PSBkZXNjcmlwdG9yKE5vZGUucHJvdG90eXBlLCBrZXkpLmdldCkuY2FsbChub2RlKTtcbn1cblxuZXhwb3J0IGNvbnN0IG5leHRTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcIm5leHRTaWJsaW5nXCIpO1xuZXhwb3J0IGNvbnN0IGZpcnN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwiZmlyc3RDaGlsZFwiKTtcbmV4cG9ydCBjb25zdCBwYXJlbnROb2RlID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInBhcmVudE5vZGVcIik7XG5jb25zdCBsYXN0Q2hpbGQgPSAvKiBAX19QVVJFX18gKi8gbmF0aXZlKFwibGFzdENoaWxkXCIpO1xuY29uc3QgcHJldmlvdXNTaWJsaW5nID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcInByZXZpb3VzU2libGluZ1wiKTtcbmV4cG9ydCBjb25zdCBjaGlsZE5vZGVzID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImNoaWxkTm9kZXNcIik7XG5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja0VmZmVjdChub2RlOiBCb3VuZE5vZGUsIHN0b3A6IEJpbmRpbmcpIHtcbiAgLy8gSW5pdGlhbCBldmFsdWF0aW9uIGNhbiBzeW5jaHJvbm91c2x5IHJlcGxhY2UgdGhlIGNvbnRhaW5pbmcgYXBwLlxuICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGlmIChlZmZlY3RzID09PSBudWxsKSByZXR1cm4gc3RvcCgpO1xuICBpZiAoZWZmZWN0cykgZWZmZWN0cy5wdXNoKHN0b3ApO1xuICBlbHNlIGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaE5vZGUobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGlmIChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UgJiYgYmluZGluZ3MuJGthc3BlclJlZnJlc2gpIHtcbiAgICBwdWJsaXNoKGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSwgXCJyZW5kZXJcIiwgKCkgPT4gcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKSk7XG4gIH0gZWxzZSByZWZyZXNoQmluZGluZ3Mobm9kZSwgYmluZGluZ3MpO1xufVxuXG5mdW5jdGlvbiByZWZyZXNoQmluZGluZ3Mobm9kZTogQm91bmROb2RlLCBiaW5kaW5nczogQmluZGluZ3MpIHtcbiAgYmluZGluZ3MuJGthc3BlclJlZnJlc2g/LigpO1xuICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cz8uZm9yRWFjaChzdG9wID0+IHN0b3AucnVuPy4oKSk7XG4gIGlmICghbW91bnRzLmhhcyhub2RlKSkgcmVmcmVzaENoaWxkcmVuKGZpcnN0Q2hpbGQobm9kZSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVmcmVzaENoaWxkcmVuKGNoaWxkOiBCb3VuZE5vZGUgfCBudWxsLCBlbmQ/OiBOb2RlKSB7XG4gIHdoaWxlIChjaGlsZCAmJiBjaGlsZCAhPT0gZW5kKSB7XG4gICAgLy8gVGhlIHN0cnVjdHVyYWwgZWZmZWN0IHJlZnJlc2hlcyBpdHMgb3duIHJhbmdlLiBWaXNpdGluZyBpdCBoZXJlIHRvb1xuICAgIC8vIHdvdWxkIHJ1biBiaW5kaW5ncyB3aXRoIHN0YWxlIGxvb3AgdmFyaWFibGVzIGJlZm9yZSByZWNvbmNpbGlhdGlvbi5cbiAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGNoaWxkKTtcbiAgICBjb25zdCBuZXh0ID0gbmV4dFNpYmxpbmcoYmluZGluZ3MuJGthc3BlckVuZCA/PyBjaGlsZCk7XG4gICAgcmVmcmVzaE5vZGUoY2hpbGQsIGJpbmRpbmdzKTtcbiAgICBjaGlsZCA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBCb3VuZE5vZGUsIGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSkpIHtcbiAgY29uc3QgaW5zdGFuY2UgPSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGlmICghaW5zdGFuY2UpIHJldHVybjtcbiAgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZTtcbiAgaW5zdGFuY2UuJHJlbmRlciA9IHVuZGVmaW5lZDtcbiAgdHJ5IHtcbiAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uRGVzdHJveVwiKTtcbiAgfSBmaW5hbGx5IHtcbiAgICBhYm9ydE93bmVyKGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG59XG5cbi8vIE5hbWVkIGZvcm0gY29udHJvbHMgY2FuIHNoYWRvdyBtZXRob2RzIG9uIHRoZWlyIHBhcmVudC5cbmV4cG9ydCBmdW5jdGlvbiBkZXRhY2gobm9kZTogTm9kZSwgZXhwZWN0ZWQ/OiBOb2RlKSB7XG4gIGNvbnN0IHBhcmVudCA9IHBhcmVudE5vZGUobm9kZSk7XG4gIGlmIChwYXJlbnQgJiYgKGV4cGVjdGVkID09PSB1bmRlZmluZWQgfHwgcGFyZW50ID09PSBleHBlY3RlZCkpIE5vZGUucHJvdG90eXBlLnJlbW92ZUNoaWxkLmNhbGwocGFyZW50LCBub2RlKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlbW92ZU5vZGUobm9kZTogTm9kZSkge1xuICBkZXN0cm95Tm9kZShub2RlKTtcbiAgZGV0YWNoKG5vZGUpO1xufVxuXG4vLyBLZWVwIGRpc3Bvc2VkIG5vZGVzIHJlc2VydmVkIHRocm91Z2ggZXZlcnkgc2libGluZyBob29rLiBBIGNhbGxlciBjYW5cbi8vIGV4cGxpY2l0bHkgcmV1c2UgdGhlIGNvbnRhaW5lciBhZ2FpbiBvbmNlIHRoaXMgdGVhcmRvd24gaGFzIGZpbmlzaGVkLlxuZXhwb3J0IGNvbnN0IHJldGlyaW5nOiBOb2RlW10gPSBbXTtcblxuLy8gU25hcHNob3Qgc2libGluZ3MgYmVmb3JlIGFueSBob29rIGNhbiBtdXRhdGUgdGhlIGxpdmUgTm9kZUxpc3QuIFN0YWNrXG4vLyB0aGVtIGluIHJldmVyc2Ugc28gZGlzcG9zYWwgdmlzaXRzIGVhY2ggc3VidHJlZSBpbiBkb2N1bWVudCBvcmRlci5cbmZ1bmN0aW9uIHB1c2hOb2RlcyhzdGFjazogQm91bmROb2RlW10sIG5vZGVzOiBBcnJheUxpa2U8Qm91bmROb2RlPikge1xuICBmb3IgKGxldCBpID0gbm9kZXMubGVuZ3RoOyBpOykgc3RhY2sucHVzaChub2Rlc1stLWldKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2Rlcyhub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgY29uc3Qgc3RhcnQgPSByZXRpcmluZy5sZW5ndGg7XG4gIGNvbnN0IHN0YWNrOiBCb3VuZE5vZGVbXSA9IFtdO1xuICBwdXNoTm9kZXMoc3RhY2ssIG5vZGVzKTtcbiAgdHJ5IHtcbiAgICB3aGlsZSAoc3RhY2subGVuZ3RoKSB7XG4gICAgICBjb25zdCBub2RlID0gc3RhY2sucG9wKCkhO1xuICAgICAgcmV0aXJpbmcucHVzaChub2RlKTtcbiAgICAgIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3Iobm9kZSk7XG4gICAgICBjb25zdCBlZmZlY3RzID0gYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gICAgICAvLyBBIGxlZ2FjeSBydW50aW1lIGNsZWFycyB0aGUgc3RyaW5nIG1hcmtlciB3aGVuIGl0IHJlY2xhaW1zIGEgZm9ybS5cbiAgICAgIC8vIEluIHRoYXQgY2FzZSBpdHMgbmV3IGRlc2NlbmRhbnRzIHN0aWxsIG5lZWQgYSB2aXNpdC5cbiAgICAgIGlmIChlZmZlY3RzID09PSBudWxsICYmIG5vZGUuJGthc3BlckVmZmVjdHMgIT09IHVuZGVmaW5lZCkgY29udGludWU7XG4gICAgICBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IG51bGw7XG4gICAgICAvLyBOYW1lZCBjb250cm9scyBjYW4gc2lsZW50bHkgbWFzayBhIHN1Y2Nlc3NmdWwgd3JpdGUuIEtlZXAgdGhlIHN5bWJvbC5cbiAgICAgIGlmIChiaW5kaW5ncyAhPT0gbm9kZSkgUmVmbGVjdC5zZXQobm9kZSwgXCIka2FzcGVyRWZmZWN0c1wiLCBudWxsKTtcbiAgICAgIC8vIFNuYXBzaG90IGRlc2NlbmRhbnRzIGJlZm9yZSBpbnZva2luZyBob29rcywgd2l0aG91dCBtYXRlcmlhbGl6aW5nIGFcbiAgICAgIC8vIGxpdmUgTm9kZUxpc3QgZm9yIGVhY2ggZWxlbWVudCBpbiB0aGUgcmV0aXJpbmcgc3VidHJlZS5cbiAgICAgIGZvciAobGV0IGNoaWxkID0gbGFzdENoaWxkKG5vZGUpOyBjaGlsZDsgY2hpbGQgPSBwcmV2aW91c1NpYmxpbmcoY2hpbGQpKSBzdGFjay5wdXNoKGNoaWxkKTtcbiAgICAgIGRlc3Ryb3lJbnN0YW5jZShub2RlLCBiaW5kaW5ncyk7XG4gICAgICBpZiAoZWZmZWN0cykgZm9yIChjb25zdCBzdG9wIG9mIGVmZmVjdHMpIHN0b3AoKTtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaCkgZGVsZXRlIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFbmQpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyRW5kO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICByZXRpcmluZy5sZW5ndGggPSBzdGFydDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCkge1xuICBkZXN0cm95Tm9kZXMoY2hpbGROb2Rlcyhjb250YWluZXIpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lOb2RlKG5vZGU6IEJvdW5kTm9kZSkge1xuICBkZXN0cm95Tm9kZXMoW25vZGVdKTtcbn1cblxuLy8gS2VlcCBEb2N1bWVudEZyYWdtZW50IGFuZCBTaGFkb3dSb290IG1ldGhvZHMgb24gdGhlaXIgb3duIHJlY2VpdmVyLlxuZXhwb3J0IGZ1bmN0aW9uIHBhcmVudE1ldGhvZHMobm9kZTogTm9kZSkge1xuICByZXR1cm4gKFwidGFnTmFtZVwiIGluIG5vZGUgPyBFbGVtZW50LnByb3RvdHlwZSA6IG5vZGUpIGFzIFBhcmVudE5vZGUgJiB7XG4gICAgbW92ZUJlZm9yZT8oY2hpbGQ6IE5vZGUsIGJlZm9yZTogTm9kZSB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lcjogRWxlbWVudCwgLi4ubm9kZXM6IE5vZGVbXSkge1xuICBwYXJlbnRNZXRob2RzKGNvbnRhaW5lcikucmVwbGFjZUNoaWxkcmVuLmFwcGx5KGNvbnRhaW5lciwgbm9kZXMpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB0eXBlIHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBDYWxsYmFja1Njb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGJpbmRpbmdFcnJvciB9IGZyb20gXCIuL2RpYWdub3N0aWNzXCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciwgb2JzZXJ2ZVJlc3VsdCB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBMaXRlcmFsIGtleSBtYXRjaGluZyBhbHJlYWR5IGNvdmVycyBhbGlhc2VzIHN1Y2ggYXMgVXAgYW5kIEVzYy5cbmNvbnN0IEtFWV9NQVA6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIEVzY2FwZTogXCJlc2NcIiwgRXNjOiBcImVzY2FwZVwiLCBcIiBcIjogXCJzcGFjZVwiLCBTcGFjZWJhcjogXCJzcGFjZVwiLFxuICBBcnJvd1VwOiBcInVwXCIsIEFycm93RG93bjogXCJkb3duXCIsIEFycm93TGVmdDogXCJsZWZ0XCIsIEFycm93UmlnaHQ6IFwicmlnaHRcIixcbiAgRGVsZXRlOiBcImRlbFwiLCBEZWw6IFwiZGVsZXRlXCIsIEluc2VydDogXCJpbnNcIixcbiAgXCIuXCI6IFwiZG90XCIsIFwiLFwiOiBcImNvbW1hXCIsIFwiL1wiOiBcInNsYXNoXCIsIFwiXFxcXFwiOiBcImJhY2tzbGFzaFwiLFxuICBcIitcIjogXCJwbHVzXCIsIFwiLVwiOiBcIm1pbnVzXCIsIFwiPVwiOiBcImVxdWFsXCIsXG59O1xuXG5jb25zdCBzeXN0ZW0gPSBbXCJjdHJsXCIsIFwic2hpZnRcIiwgXCJhbHRcIiwgXCJtZXRhXCJdIGFzIGNvbnN0O1xuXG4vLyBQYXJzZSBtb2RpZmllcnMgb25jZSBwZXIgdGVtcGxhdGUgYXR0cmlidXRlLiBPbmx5IHRoZSByZXR1cm5lZCBsaXN0ZW5lclxuLy8gaW5zdGFsbGVyIHJlY2VpdmVzIGEgY29uY3JldGUgbm9kZSwgaXRzIHNjb3BlIGFuZCByZW5kZXJpbmcgY29udGV4dC5cbmV4cG9ydCBmdW5jdGlvbiBldmVudEJpbmRpbmcoYXR0cjogQXR0cmlidXRlKSB7XG4gIGNvbnN0IFtuYW1lLCAuLi5mbGFnc10gPSBhdHRyLm5hbWUuc2xpY2UoNCkuc3BsaXQoXCIuXCIpO1xuICAvLyBDb25zdW1lIGtub3duIGZsYWdzLCBsZWF2aW5nIGp1c3QgdGhlIGFjY2VwdGVkIGtleSBuYW1lcy5cbiAgY29uc3Qga2V5cyA9IG5ldyBTZXQoZmxhZ3MubWFwKG0gPT4gbS50b0xvd2VyQ2FzZSgpKSk7XG4gIGNvbnN0IGNhcHR1cmUgPSBrZXlzLmRlbGV0ZShcImNhcHR1cmVcIik7XG4gIGNvbnN0IG9uY2UgPSBrZXlzLmRlbGV0ZShcIm9uY2VcIik7XG4gIGNvbnN0IHByZXZlbnQgPSBrZXlzLmRlbGV0ZShcInByZXZlbnRcIik7XG4gIGNvbnN0IHN0b3AgPSBrZXlzLmRlbGV0ZShcInN0b3BcIik7XG4gIGNvbnN0IHBhc3NpdmUgPSBrZXlzLmRlbGV0ZShcInBhc3NpdmVcIik7XG4gIGNvbnN0IHJlcXVpcmVkID0gc3lzdGVtLmZpbHRlcihtID0+IGtleXMuZGVsZXRlKG0pKS5tYXAobSA9PiBgJHttfUtleWAgYXMgY29uc3QpO1xuXG4gIHJldHVybiAoZWxlbWVudDogTm9kZSwgaW50ZXJwcmV0ZXI6IFRlbXBsYXRlSW50ZXJwcmV0ZXIsIHJlbmRlcmVyOiBUcmFuc3BpbGVyKSA9PiB7XG4gICAgY29uc3Qgb3duZXIgPSBpbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IG93bmVyLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICBjb25zdCByZW1vdmUgPSAoKSA9PiBOb2RlLnByb3RvdHlwZS5yZW1vdmVFdmVudExpc3RlbmVyLmNhbGwoZWxlbWVudCwgbmFtZSwgbGlzdGVuZXIsIGNhcHR1cmUpO1xuXG4gICAgZnVuY3Rpb24gbGlzdGVuZXIoZXZlbnQ6IEV2ZW50ICYgUGFydGlhbDxLZXlib2FyZEV2ZW50Pikge1xuICAgICAgaWYgKGtleXMuc2l6ZSAmJiAha2V5cy5oYXMoZXZlbnQua2V5Py50b0xvd2VyQ2FzZSgpKSAmJiAha2V5cy5oYXMoS0VZX01BUFtldmVudC5rZXldKSkgcmV0dXJuO1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgcmVxdWlyZWQpIGlmICghZXZlbnRba2V5XSkgcmV0dXJuO1xuXG4gICAgICAvLyBOYXRpdmUgb25jZSB3b3VsZCBjb25zdW1lIHRoZSBsaXN0ZW5lciBvbiB0aGUgZmlyc3QgdW5tYXRjaGVkIGtleS5cbiAgICAgIC8vIFJlbW92ZSBiZWZvcmUgZGlzcGF0Y2ggc28gYSBzeW5jaHJvbm91cyBuZXN0ZWQgZXZlbnQgY2Fubm90IHJlLWVudGVyLlxuICAgICAgaWYgKG9uY2UpIHJlbW92ZSgpO1xuICAgICAgaWYgKHByZXZlbnQpIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAoc3RvcCkgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBjb25zdCBsaXN0ZW5lclNjb3BlID0gbmV3IENhbGxiYWNrU2NvcGUob3duZXIpO1xuICAgICAgbGlzdGVuZXJTY29wZS52YWx1ZXMuJGV2ZW50ID0gZXZlbnQ7XG4gICAgICBjb25zdCByZXBvcnQgPSByZXBvcnRFdmVudC5iaW5kKG51bGwsIHJlbmRlcmVyLCBpbnN0YW5jZSwgYXR0cik7XG4gICAgICB0cnkge1xuICAgICAgICBpbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIGxpc3RlbmVyU2NvcGUsIHVuZGVmaW5lZCwgcmVzdWx0ID0+IG9ic2VydmVSZXN1bHQocmVzdWx0LCBpbnN0YW5jZSwgcmVwb3J0KSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICByZXBvcnQoZXJyb3IpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCBsaXN0ZW5lciwge1xuICAgICAgY2FwdHVyZTogY2FwdHVyZSxcbiAgICAgIHBhc3NpdmU6IHBhc3NpdmUsXG4gICAgICBzaWduYWw6IGluc3RhbmNlPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwsXG4gICAgfSk7XG4gICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgcmVtb3ZlKTtcbiAgfTtcbn1cblxuLy8gQmluZCBvbmx5IHRoZSBkaWFnbm9zdGljIGNvbnRleHQuIEFuIGlubGluZWQgY2xvc3VyZSBjYW4ga2VlcCB0aGVcbi8vIGxpc3RlbmVyIChpbmNsdWRpbmcgYSByZW1vdmVkIHJvdyBhbmQgaXRzIERPTSBub2RlKSB1bnRpbCBzZXR0bGVtZW50LlxuZnVuY3Rpb24gcmVwb3J0RXZlbnQocmVuZGVyZXI6IFRyYW5zcGlsZXIsIGluc3RhbmNlOiBDb21wb25lbnQsIGF0dHI6IEF0dHJpYnV0ZSwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoYmluZGluZ0Vycm9yKGVycm9yLCBpbnN0YW5jZSwgYXR0ciwgcmVuZGVyZXIubW9kZSksIFwiZXZlbnRcIiwgaW5zdGFuY2UpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgZXZlbnRCaW5kaW5nIH0gZnJvbSBcIi4vZXZlbnRzXCI7XG5pbXBvcnQgdHlwZSB7IEF0dHJpYnV0ZSwgRWxlbWVudCwgS05vZGUgfSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5jb25zdCBzdHJ1Y3R1cmFsID0gW1wiQGlmXCIsIFwiQGVsc2VpZlwiLCBcIkBlbHNlXCIsIFwiQGVhY2hcIl07XG5jb25zdCByZXNlcnZlZCA9IFtcIkBsZXRcIiwgXCJAa2V5XCIsIFwiQHJlZlwiLCBcIkBiaW5kXCIsIFwiQHNsb3RcIl07XG5cbmNsYXNzIEJpbmRpbmdzIHtcbiAgc3RydWN0dXJlczogQXR0cmlidXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzb3VyY2U6IEF0dHJpYnV0ZVtdO1xuICBwcml2YXRlIG5hbWVzOiBzdHJpbmdbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHRhZzogc3RyaW5nLCBhdHRyaWJ1dGVzOiBBdHRyaWJ1dGVbXSkge1xuICAgIHRoaXMuc291cmNlID0gYXR0cmlidXRlcy5zbGljZSgpO1xuICAgIHRoaXMubmFtZXMgPSBhdHRyaWJ1dGVzLm1hcChhdHRyID0+IHtcbiAgICAgIGNvbnN0IG5hbWUgPSBhdHRyLm5hbWU7XG4gICAgICBpZiAoIW5hbWUuc3RhcnRzV2l0aChcIkBcIikpIHRoaXMucGxhaW4ucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkBvbjpcIikpIHRoaXMuZXZlbnRzLnB1c2goZXZlbnRCaW5kaW5nKGF0dHIpKTtcbiAgICAgIGVsc2UgaWYgKG5hbWUuc3RhcnRzV2l0aChcIkA6XCIpKSB0aGlzLmFyZ3MucHVzaChhdHRyKTtcbiAgICAgIGVsc2UgaWYgKHN0cnVjdHVyYWwuaW5jbHVkZXMobmFtZSkpIHRoaXMuc3RydWN0dXJlcy5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAocmVzZXJ2ZWQuaW5jbHVkZXMobmFtZSkgfHwgKHRhZyA9PT0gXCJzbG90XCIgJiYgbmFtZSA9PT0gXCJAbmFtZVwiKSkge1xuICAgICAgICB0aGlzLmRpcmVjdGl2ZXNbbmFtZV0gPz89IGF0dHI7XG4gICAgICB9IGVsc2UgdGhpcy5zaG9ydGhhbmQucHVzaChhdHRyKTtcbiAgICAgIHJldHVybiBuYW1lO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gVGVtcGxhdGVQYXJzZXIgZXhwb3NlcyBtdXRhYmxlIG5vZGVzLiBWYWx1ZXMgY2FuIGNoYW5nZSBpbiBwbGFjZSwgYnV0XG4gIC8vIGNoYW5naW5nIGEgZGlyZWN0aXZlIG5hbWUgb3IgcmVwbGFjaW5nIGFuIGF0dHJpYnV0ZSBuZWVkcyBhIG5ldyBwbGFuLlxuICBtYXRjaGVzKG5vZGU6IEVsZW1lbnQpIHtcbiAgICBpZiAobm9kZS5uYW1lICE9PSB0aGlzLnRhZyB8fCB0aGlzLnNvdXJjZS5sZW5ndGggIT09IG5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc291cmNlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zb3VyY2VbaV0gIT09IG5vZGUuYXR0cmlidXRlc1tpXSB8fCB0aGlzLm5hbWVzW2ldICE9PSB0aGlzLnNvdXJjZVtpXS5uYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcGxhaW46IEF0dHJpYnV0ZVtdID0gW107XG4gIHNob3J0aGFuZDogQXR0cmlidXRlW10gPSBbXTtcbiAgZXZlbnRzOiBSZXR1cm5UeXBlPHR5cGVvZiBldmVudEJpbmRpbmc+W10gPSBbXTtcbiAgYXJnczogQXR0cmlidXRlW10gPSBbXTtcbiAgZGlyZWN0aXZlczogUmVjb3JkPHN0cmluZywgQXR0cmlidXRlPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG59XG5cbmNvbnN0IGVtcHR5ID0gbmV3IEJpbmRpbmdzKFwiXCIsIFtdKTtcbmNvbnN0IGNhY2hlID0gbmV3IFdlYWtNYXA8RWxlbWVudCwgQmluZGluZ3M+KCk7XG5cbi8vIFRlbXBsYXRlIG5vZGVzIGFyZSBzaGFyZWQgYWNyb3NzIHJvd3MgYW5kIGluc3RhbmNlcy4gT25seSBjbGFzc2lmeSBzeW50YXhcbi8vIGhlcmUuIFNjb3BlcywgZXhwcmVzc2lvbiByZXN1bHRzIGFuZCBkaXNwb3NlcnMgYmVsb25nIHRvIGluZGl2aWR1YWwgbW91bnRzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzKG5vZGU6IEVsZW1lbnQsIHJlbmRlcmVyPzogVHJhbnNwaWxlcikge1xuICBpZiAoIW5vZGUuYXR0cmlidXRlcy5sZW5ndGgpIHJldHVybiBlbXB0eTtcbiAgbGV0IHJlc3VsdCA9IGNhY2hlLmdldChub2RlKTtcbiAgaWYgKCFyZXN1bHQ/Lm1hdGNoZXMobm9kZSkpIHtcbiAgICByZXN1bHQgPSBuZXcgQmluZGluZ3Mobm9kZS5uYW1lLCBub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pO1xuICAgIGNhY2hlLnNldChub2RlLCByZXN1bHQpO1xuICB9XG4gIGlmIChyZXN1bHQuc3RydWN0dXJlcy5sZW5ndGggPiAxICYmIHJlbmRlcmVyPy5tb2RlID09PSBcImRldmVsb3BtZW50XCIpIHtcbiAgICByZW5kZXJlci5lcnJvcihLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUywge30sIG5vZGUubmFtZSk7XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNhcHR1cmVTbG90cyhjaGlsZHJlbjogS05vZGVbXSkge1xuICBjb25zdCBzbG90czogUmVjb3JkPHN0cmluZywgS05vZGVbXT4gPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBzbG90cy5kZWZhdWx0ID0gW107XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBjb25zdCBhdHRyID0gY2hpbGQudHlwZSA9PT0gXCJlbGVtZW50XCIgJiYgYmluZGluZ3MoY2hpbGQgYXMgRWxlbWVudCkuZGlyZWN0aXZlc1tcIkBzbG90XCJdO1xuICAgIGNvbnN0IG5hbWUgPSBhdHRyID8gYXR0ci52YWx1ZSA6IFwiZGVmYXVsdFwiO1xuICAgIChzbG90c1tuYW1lXSA/Pz0gW10pLnB1c2goY2hpbGQpO1xuICB9XG4gIHJldHVybiBzbG90cztcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxudHlwZSBUYXNrcyA9IE1hcDxvYmplY3QsIFRhc2sgfCBudWxsPjtcbmNvbnN0IHF1ZXVlID0gbmV3IE1hcDxDb21wb25lbnQsIFRhc2tzPigpO1xuY29uc3QgbmV4dFRpY2tDYWxsYmFja3M6IFRhc2tbXSA9IFtdO1xuZXhwb3J0IGxldCB1cGRhdGluZzogQ29tcG9uZW50IHwgdW5kZWZpbmVkO1xubGV0IGN1cnJlbnRUYXNrczogVGFza3MgfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmV4cG9ydCBsZXQgc3luY01vdW50OiBvYmplY3QgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIC8vIERlbGV0ZSBlYWNoIGJ1Y2tldCBiZWZvcmUgcnVubmluZyBpdC4gQSBob29rIG1heSBlbnF1ZXVlIGFub3RoZXIgdXBkYXRlXG4gIC8vIGZvciB0aGlzIGNvbXBvbmVudCwgd2hpY2ggbXVzdCBmaW5pc2ggYmVmb3JlIG5leHRUaWNrIHJlc29sdmVzLlxuICBjb25zdCBwYXNzZXMgPSBuZXcgTWFwPENvbXBvbmVudCwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IFtpbnN0YW5jZSwgdGFza3NdIG9mIHF1ZXVlKSB7XG4gICAgcXVldWUuZGVsZXRlKGluc3RhbmNlKTtcbiAgICBjb25zdCBjb3VudCA9IChwYXNzZXMuZ2V0KGluc3RhbmNlKSA/PyAwKSArIDE7XG4gICAgcGFzc2VzLnNldChpbnN0YW5jZSwgY291bnQpO1xuICAgIGlmIChjb3VudCA+IDEwMCkge1xuICAgICAgaWYgKGNvdW50ID09PSAxMDEpIGhhbmRsZUVycm9yKG5ldyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgY29udGludWU7XG4gICAgICB1cGRhdGluZyA9IGluc3RhbmNlO1xuICAgICAgY3VycmVudFRhc2tzID0gdGFza3M7XG4gICAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgIH1cbiAgICAgIC8vIEEgcHJvcGVydHkgc2V0dGVyIGNhbiBzY2hlZHVsZSBhbm90aGVyIHJlbmRlci4gVGhlIGN1cnJlbnQgdGFza1xuICAgICAgLy8gaXRlcmF0b3IgaXMgZXhoYXVzdGVkLCBzbyBzZW5kIGFueSBuZXcgd29yayB0byB0aGUgbmV4dCBwYXNzLlxuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY29tbWl0cykge1xuICAgICAgICBmb3IgKGNvbnN0IHRhc2sgb2YgY29tbWl0cy52YWx1ZXMoKSkge1xuICAgICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIHJ1blRhc2soaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuVGFzayh1bmRlZmluZWQsIGNiKTtcbn1cblxuZnVuY3Rpb24gc2NoZWR1bGUoKSB7XG4gIGlmIChpc1NjaGVkdWxlZCkgcmV0dXJuO1xuICBpc1NjaGVkdWxlZCA9IHRydWU7XG4gIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlVXBkYXRlKGluc3RhbmNlOiBDb21wb25lbnQsIHRhc2s6IFRhc2ssIGJpbmRpbmc/OiBvYmplY3QpIHtcbiAgLy8gRGlyZWN0IHZpc2l0b3IgY2FsbHMgbWF5IGhhdmUgbm8gY29tcG9uZW50IHRvIHNjaGVkdWxlLlxuICBpZiAoc3luY01vdW50IHx8ICFpbnN0YW5jZSkge1xuICAgIHRhc2soKTtcbiAgICAvLyBEdXJpbmcgc3luYyBtb3VudCwgd2UgZG9uJ3QgY2FsbCBvbkNoYW5nZXMgb3Igb25SZW5kZXIgaGVyZS5cbiAgICAvLyBvblJlbmRlciBpcyBjYWxsZWQgbWFudWFsbHkgYXQgdGhlIGVuZCBvZiB0cmFuc3BpbGUvYm9vdHN0cmFwLlxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE5ldyBiaW5kaW5ncyBjcmVhdGVkIGJ5IGEgc3RydWN0dXJhbCBkaXJlY3RpdmUgYmVsb25nIHRvIGl0cyByZW5kZXIuXG4gIGlmIChiaW5kaW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZXMsIG5leHRTaWJsaW5nLCB0cmFja0VmZmVjdCwgdHlwZSBCaW5kaW5nLCB0eXBlIEJvdW5kTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gU3RydWN0dXJhbCBkaXJlY3RpdmVzIHJlbmRlciBpbnRvIGEgcmFuZ2UgYmV0d2VlbiBjb21tZW50cywgd2hpbGVcbi8vIG9yZGluYXJ5IGNoaWxkcmVuIHJlbmRlciBpbnRvIGEgRE9NIG5vZGUuXG5leHBvcnQgdHlwZSBSZW5kZXJQYXJlbnQgPSBOb2RlIHwgQm91bmRhcnk7XG5cbi8vIE5hbWVkIGNvbnRyb2xzIGNhbiBzaGFkb3cgYXBwZW5kQ2hpbGQgYW5kIGluc2VydEJlZm9yZSBvbiBhIGZvcm0uXG5leHBvcnQgZnVuY3Rpb24gYXBwZW5kKHBhcmVudDogUmVuZGVyUGFyZW50LCBub2RlOiBOb2RlKSB7XG4gIGNvbnN0IGJvdW5kYXJ5ID0gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnk7XG4gIGNvbnN0IHRhcmdldCA9IGJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudDtcbiAgaWYgKHRhcmdldCkgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwodGFyZ2V0LCBub2RlLCBib3VuZGFyeSA/IHBhcmVudC5lbmQgOiBudWxsKTtcbn1cblxuZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQgJiBCb3VuZE5vZGU7XG4gIHByaXZhdGUgcmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgY2xlYXJpbmcgPSBmYWxzZTtcbiAgcmVhZG9ubHkgZW5kOiBDb21tZW50O1xuXG4gIGdldCBkaXNwb3NlZCgpIHsgcmV0dXJuIHRoaXMuc3RhcnQuJGthc3BlckVmZmVjdHMgPT09IG51bGw7IH1cblxuICAvLyBBIGNoaWxkIG1vdW50IGNhbiB0ZWFyIGRvd24gdGhlIGVudGlyZSByYW5nZSBiZWZvcmUgc2V0dXAgcmV0dXJucy5cbiAgLy8gVXNlIHRoZSBtYXJrZXIncyBub3JtYWwgYmluZGluZyBsaXN0IGZvciBib3RoIHJlZnJlc2ggYW5kIGRpc3Bvc2FsLlxuICB0cmFjayhzdG9wOiBCaW5kaW5nKSB7XG4gICAgaWYgKHRoaXMuZGlzcG9zZWQpIHJldHVybiBzdG9wKCk7XG4gICAgdGhpcy5zdGFydC4ka2FzcGVyRW5kID0gdGhpcy5lbmQ7XG4gICAgdGhpcy5yZWZyZXNoID0gc3RvcC5ydW47XG4gICAgdHJhY2tFZmZlY3QodGhpcy5zdGFydCwgc3RvcCk7XG4gIH1cblxuICAvLyBBIHN0cnVjdHVyYWwgdXBkYXRlIG1heSBzdGlsbCBiZSBpbiB0aGUgc2lnbmFsIHF1ZXVlIChpbmNsdWRpbmcgYW5cbiAgLy8gZWFybGllciB3cml0ZSBpbiB0aGUgc2FtZSBiYXRjaCkgb3Igd2FpdGluZyBmb3IgaXRzIERPTSBjb21taXQuXG4gIGdldCBibG9ja2VyKCk6IEJvdW5kYXJ5IHwgdW5kZWZpbmVkIHtcbiAgICAvLyBDaGlsZCBtb3VudCBob29rcyBuZWVkIGEgY29tcGxldGUgZmlyc3QgcmVuZGVyLCBldmVuIGlmIGFuIG91dGVyXG4gICAgLy8gdXBkYXRlIGlzIGFscmVhZHkgd2FpdGluZyB0byByZXBsYWNlIGl0LlxuICAgIGlmICh0aGlzLmRpc3Bvc2VkIHx8IHRoaXMuY2xlYXJpbmcpIHJldHVybiB0aGlzO1xuICAgIGlmIChzeW5jTW91bnQpIHJldHVybjtcbiAgICBpZiAoaXNQZW5kaW5nKHRoaXMub3duZXIsIHRoaXMpIHx8IGlzUXVldWVkKHRoaXMucmVmcmVzaCkpIHJldHVybiB0aGlzO1xuICAgIHJldHVybiB0aGlzLm91dGVyPy5ibG9ja2VyO1xuICB9XG5cbiAgY29uc3RydWN0b3IocGFyZW50OiBSZW5kZXJQYXJlbnQsIGxhYmVsOiBzdHJpbmcgPSBcImJvdW5kYXJ5XCIsIHJlYWRvbmx5IG91dGVyPzogQm91bmRhcnksIHJlYWRvbmx5IG93bmVyPzogQ29tcG9uZW50KSB7XG4gICAgdGhpcy5zdGFydCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LXN0YXJ0YCk7XG4gICAgdGhpcy5lbmQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1lbmRgKTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLnN0YXJ0KTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLmVuZCk7XG4gIH1cblxuICAvLyBIb29rcyBtYXkgd3JpdGUgc2lnbmFscyByZWFkIGJ5IHRoZSBzdWJ0cmVlIGJlaW5nIHJlbW92ZWQuIEtleWVkXG4gIC8vIHJvd3MgdGhhdCBzdXJ2aXZlIHdpbGwgYmUgcmVmcmVzaGVkIGFmdGVyIHRoZSByZW1vdmFsIHBhc3MuXG4gIHJlbW92aW5nKHJlbW92ZTogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2xlYXJpbmcgPSB0cnVlO1xuICAgIHRyeSB7IHJlbW92ZSgpOyB9IGZpbmFsbHkgeyB0aGlzLmNsZWFyaW5nID0gZmFsc2U7IH1cbiAgfVxuXG4gIHB1YmxpYyBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbW92aW5nKCgpID0+IHtcbiAgICAgIC8vIEEgZGlzY29ubmVjdGVkQ2FsbGJhY2sgY2FuIHJlaW5zZXJ0IGl0c2VsZiBiZWZvcmUgdGhlIHNhbWUgbWFya2VyLlxuICAgICAgY29uc3Qgbm9kZXMgPSB0aGlzLm5vZGVzKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSB0aGlzLnBhcmVudDtcbiAgICAgIGRlc3Ryb3lOb2Rlcyhub2Rlcyk7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXRhY2goY2hpbGQsIHBhcmVudCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbm9kZXMoKTogTm9kZVtdIHtcbiAgICBjb25zdCByZXN1bHQ6IE5vZGVbXSA9IFtdO1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgcmVzdWx0LnB1c2goY3VycmVudCk7XG4gICAgICBjdXJyZW50ID0gbmV4dFNpYmxpbmcoY3VycmVudCk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgYmluZGluZ3MgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB0eXBlIHsgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGFwcGVuZCwgdHlwZSBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgbW91bnRzLCByZW1vdmVOb2RlLCB0eXBlIEJvdW5kTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGVsZW1lbnRFcnJvciB9IGZyb20gXCIuL2RpYWdub3N0aWNzXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRlbXBsYXRlSW50ZXJwcmV0ZXIgfSBmcm9tIFwiLi9pbnRlcnByZXRlclwiO1xuXG5jb25zdCBzaW1wbGUgPSAvXig/OmRpdnxzcGFufHB8YnxpfHNtYWxsfHN0cm9uZ3xlbXxsaXx1bHxvbHxzZWN0aW9ufGFydGljbGV8aGVhZGVyfGZvb3RlcnxoWzEtNl18dHJ8dGR8dGh8YnV0dG9uKSQvO1xuXG5pbnRlcmZhY2UgUm93VGVtcGxhdGUge1xuICBiYXNlOiBIVE1MRWxlbWVudDtcbiAgZXZlbnRzOiBSZXR1cm5UeXBlPHR5cGVvZiBiaW5kaW5ncz5bXCJldmVudHNcIl07XG4gIGNoaWxkcmVuOiBSb3dUZW1wbGF0ZVtdO1xuICB0ZXh0PzogS05vZGUuVGV4dDtcbn1cblxuLy8gQ29tcGlsZSBvbmx5IHBsYWluIG5hdGl2ZSB0cmVlcy4gU3RvcCBhdCBldmVyeSBkeW5hbWljIHRleHQgYmluZGluZyBzbyBhXG4vLyBnZXR0ZXIgc2VlcyBleGFjdGx5IHRoZSBzaWJsaW5ncyBhbHJlYWR5IGluc3RhbGxlZCBieSB0aGUgbm9ybWFsIHZpc2l0b3IuXG5mdW5jdGlvbiBwcmVwYXJlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeSwgcm9vdCA9IHRydWUpOiBSb3dUZW1wbGF0ZSB8IHVuZGVmaW5lZCB7XG4gIGlmICgobm9kZS5zZWxmICYmIG5vZGUuY2hpbGRyZW4ubGVuZ3RoKSB8fCAhc2ltcGxlLnRlc3Qobm9kZS5uYW1lKSB8fCBub2RlLm5hbWUgaW4gcmVnaXN0cnkpIHJldHVybjtcbiAgZm9yIChjb25zdCBhdHRyIG9mIG5vZGUuYXR0cmlidXRlcyBhcyBLTm9kZS5BdHRyaWJ1dGVbXSkge1xuICAgIGlmIChyb290ICYmIChhdHRyLm5hbWUgPT09IFwiQGtleVwiIHx8IGF0dHIubmFtZSA9PT0gXCJAZWFjaFwiKSkgY29udGludWU7XG4gICAgaWYgKGF0dHIubmFtZS5zdGFydHNXaXRoKFwiQG9uOlwiKSkgY29udGludWU7XG4gICAgaWYgKCEvXig/OmNsYXNzfHRpdGxlfGlkfGRhdGEtW1xcdy1dK3xhcmlhLVtcXHctXSspJC8udGVzdChhdHRyLm5hbWUpIHx8IGF0dHIudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkgcmV0dXJuO1xuICB9XG4gIGNvbnN0IGJhc2UgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gIGNvbnN0IGF0dHJzID0gYmluZGluZ3Mobm9kZSk7XG4gIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5wbGFpbikgYmFzZS5zZXRBdHRyaWJ1dGUoYXR0ci5uYW1lLCBhdHRyLnZhbHVlKTtcbiAgY29uc3QgY2hpbGRyZW46IFJvd1RlbXBsYXRlW10gPSBbXTtcbiAgbGV0IHRleHQ6IEtOb2RlLlRleHQ7XG4gIGZvciAoY29uc3QgY2hpbGQgb2Ygbm9kZS5jaGlsZHJlbikge1xuICAgIGlmIChjaGlsZCBpbnN0YW5jZW9mIEtOb2RlLlRleHQgJiYgbm9kZS5jaGlsZHJlbi5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmIChjaGlsZC52YWx1ZS5pbmNsdWRlcyhcInt7XCIpKSB0ZXh0ID0gY2hpbGQ7XG4gICAgICBiYXNlLmFwcGVuZENoaWxkKGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKHRleHQgPyBcIlwiIDogY2hpbGQudmFsdWUpKTtcbiAgICB9IGVsc2UgaWYgKGNoaWxkIGluc3RhbmNlb2YgS05vZGUuRWxlbWVudCkge1xuICAgICAgY29uc3QgcGxhbiA9IHByZXBhcmUoY2hpbGQsIHJlZ2lzdHJ5LCBmYWxzZSk7XG4gICAgICBpZiAoIXBsYW4pIHJldHVybjtcbiAgICAgIGNoaWxkcmVuLnB1c2gocGxhbik7XG4gICAgfSBlbHNlIHJldHVybjtcbiAgfVxuICByZXR1cm4geyBiYXNlOiBiYXNlLCBldmVudHM6IGF0dHJzLmV2ZW50cywgY2hpbGRyZW46IGNoaWxkcmVuLCB0ZXh0OiB0ZXh0IH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByb3dUZW1wbGF0ZShcbiAgbm9kZTogS05vZGUuRWxlbWVudCwgcmVuZGVyZXI6IFRyYW5zcGlsZXIsIGludGVycHJldGVyOiBUZW1wbGF0ZUludGVycHJldGVyLFxuICBiaW5kOiAobm9kZTogS05vZGUuVGV4dCwgdGV4dDogVGV4dCkgPT4gdm9pZCwgc2lnbmFsPzogQWJvcnRTaWduYWwsXG4pIHtcbiAgY29uc3QgcGxhbiA9IHByZXBhcmUobm9kZSwgcmVuZGVyZXIucmVnaXN0cnkpO1xuICBpZiAoIXBsYW4pIHJldHVybiBudWxsO1xuICByZXR1cm4gKHBhcmVudDogUmVuZGVyUGFyZW50KSA9PiBtb3VudChwbGFuLCBwYXJlbnQpO1xuXG4gIGZ1bmN0aW9uIG1vdW50KHBhcnQ6IFJvd1RlbXBsYXRlLCBwYXJlbnQ6IFJlbmRlclBhcmVudCkge1xuICAgIGNvbnN0IGVsID0gcGFydC5iYXNlLmNsb25lTm9kZSh0cnVlKSBhcyBIVE1MRWxlbWVudCAmIEJvdW5kTm9kZTtcbiAgICB0cnkge1xuICAgICAgaW50ZXJwcmV0ZXIuc2NvcGUuc2V0KFwiJHJlZlwiLCBlbCk7XG4gICAgICBmb3IgKGNvbnN0IGxpc3RlbiBvZiBwYXJ0LmV2ZW50cykgbGlzdGVuKGVsLCBpbnRlcnByZXRlciwgcmVuZGVyZXIpO1xuICAgICAgYXBwZW5kKHBhcmVudCwgZWwpO1xuICAgICAgaWYgKHBhcnQudGV4dCAmJiAhc2lnbmFsPy5hYm9ydGVkKSBiaW5kKHBhcnQudGV4dCwgZWwuZmlyc3RDaGlsZCBhcyBUZXh0KTtcbiAgICAgIGZvciAoY29uc3QgY2hpbGQgb2YgcGFydC5jaGlsZHJlbikge1xuICAgICAgICBpZiAoc2lnbmFsPy5hYm9ydGVkIHx8IGVsLiRrYXNwZXJFZmZlY3RzID09PSBudWxsIHx8IG1vdW50cy5oYXMoZWwpKSBicmVhaztcbiAgICAgICAgbW91bnQoY2hpbGQsIGVsKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBlbDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVtb3ZlTm9kZShlbCk7XG4gICAgICB0aHJvdyBlbGVtZW50RXJyb3IoZXJyb3IsIHBhcnQuYmFzZS5sb2NhbE5hbWUpO1xuICAgIH1cbiAgfVxufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWx1ZUNoYW5nZWQoZWxlbWVudDogRWxlbWVudCwgb3duZXI6IENvbXBvbmVudCkge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICBlbHNlIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoQ29udHJvbChlbGVtZW50OiBOb2RlLCBzeW5jOiAoKSA9PiB2b2lkLCBmYWxsYmFjayA9IGZhbHNlKSB7XG4gIGlmIChmYWxsYmFjayAmJiB1cGRhdGVzLmhhcyhlbGVtZW50KSkgcmV0dXJuO1xuICB1cGRhdGVzLnNldChlbGVtZW50LCBzeW5jKTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gdXBkYXRlcy5kZWxldGUoZWxlbWVudCkpO1xufVxuXG4vLyBNYXJrIHNlbGVjdCBkZXNjZW5kYW50cyBvbmNlLiBVbnJlbGF0ZWQgdGV4dCBhbmQgc3RydWN0dXJhbCB1cGRhdGVzXG4vLyBzaG91bGQgbm90IHdhbGsgdGhlIGVudGlyZSBET00gYW5jZXN0cnkgbG9va2luZyBmb3IgYSBzZWxlY3QuXG5leHBvcnQgY29uc3Qgc2VsZWN0aW9uID0gbmV3IFdlYWtTZXQ8Tm9kZT4oKTtcblxuLy8gUmVhcHBseSB0aGUgbW9kZWwgb25jZSB0aGUgb3B0aW9uIGxpc3QsIGxhYmVscyBhbmQgdmFsdWVzIGhhdmUgc2V0dGxlZC5cbi8vIEluaXRpYWwgbW91bnRpbmcgYWxyZWFkeSBzZXRzIHRoZSB2YWx1ZSBhZnRlciByZW5kZXJpbmcgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gb3B0aW9uc0NoYW5nZWQocGFyZW50OiBOb2RlLCBpbnN0YW5jZT86IENvbXBvbmVudCkge1xuICBpZiAoIXNlbGVjdGlvbi5oYXMocGFyZW50KSB8fCAoaW5zdGFuY2UgJiYgc3luY01vdW50KSkgcmV0dXJuO1xuICBjb25zdCBzZWxlY3QgPSBFbGVtZW50LnByb3RvdHlwZS5jbG9zZXN0LmNhbGwocGFyZW50LCBcInNlbGVjdFwiKTtcbiAgaWYgKCFpbnN0YW5jZSkgc3luY0NvbnRyb2woc2VsZWN0KTtcbiAgZWxzZSBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIgJiYgbmV4dCkgcmV0dXJuO1xuICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgZWxlbWVudC52YWx1ZSA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCByZXF1aXJlcyBhIG5vbi1maWxlIGlucHV0LCB0ZXh0YXJlYSBvciBzZWxlY3RcIik7XG4gIH1cbiAgbGV0IHRhcmdldDogU2lnbmFsPGFueT47XG4gIGxldCBjb21wb3NpbmcgPSBmYWxzZTtcbiAgbGV0IGluaXRpYWw6IFNpZ25hbDx1bmtub3duPiB8IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3luYyA9ICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgZWxlbWVudC5jaGVja2VkID0gISF2YWx1ZTtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikgZWxlbWVudC5jaGVja2VkID0gZWxlbWVudC52YWx1ZSA9PT0gU3RyaW5nKHZhbHVlKTtcbiAgICBlbHNlIGlmICghY29tcG9zaW5nKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgIUFycmF5LmlzQXJyYXkodmFsdWUpID8gW10gOiB2YWx1ZSk7XG4gIH07XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KSk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgb3B0aW9uc0NoYW5nZWQgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIG1vdW50cywgcmV0aXJpbmcsIGRlc3Ryb3lDaGlsZHJlbiwgYmluZGluZ3NGb3IsIHJlcGxhY2VDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBEaWZmZXJlbnQgYXBwcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgc2FtZSByb290IGR1cmluZyBjb25zdHJ1Y3Rpb25cbi8vIG9yIHRlYXJkb3duLiBPbmx5IHRoZSBsYXRlc3QgbW91bnQgbWF5IHJlcGxhY2UgaXRzIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIGNsYWltKGNvbnRhaW5lcjogQm91bmROb2RlKSB7XG4gIGlmIChyZXRpcmluZy5pbmNsdWRlcyhjb250YWluZXIpKSByZXR1cm47XG4gIGlmIChjb250YWluZXIuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBjb250YWluZXIuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoY29udGFpbmVyKTtcbiAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IHRva2VuID0ge307XG4gIG1vdW50cy5zZXQoY29udGFpbmVyLCB0b2tlbik7XG4gIHJldHVybiB0b2tlbjtcbn1cblxuLy8gSG9va3MgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIGxpdmUgcGFyZW50IHdoaWxlIGNoaWxkcmVuIHJldGlyZS5cbi8vIE9ubHkgY2xlYXIgdGhlIERPTSBpZiB0aGUgc2FtZSBtb3VudCBzdGlsbCBvd25zIGl0IGFmdGVyIHRlYXJkb3duLlxuZXhwb3J0IGZ1bmN0aW9uIGNsZWFyKHJlbmRlcmVyOiBUcmFuc3BpbGVyIHwgdW5kZWZpbmVkLCBjb250YWluZXI6IEVsZW1lbnQsIHNpZ25hbD86IEFib3J0U2lnbmFsLCByZWxlYXNlID0gZmFsc2UpIHtcbiAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KGNvbnRhaW5lcik7XG4gIGNvbnN0IG93bmVkID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCAmJiAhc2lnbmFsPy5hYm9ydGVkO1xuICBpZiAocmVsZWFzZSkgZGVzdHJveUluc3RhbmNlKGNvbnRhaW5lcik7XG4gIGlmIChvd25lZCgpKSB7XG4gICAgaWYgKHJlbmRlcmVyKSByZW5kZXJlci5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgZWxzZSBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyKTtcbiAgfVxuICBpZiAob3duZWQoKSkge1xuICAgIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXIpO1xuICAgIG9wdGlvbnNDaGFuZ2VkKGNvbnRhaW5lcik7XG4gIH1cbiAgcmV0dXJuIG93bmVkKCk7XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzIH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB0eXBlIHsgS05vZGUsIEVsZW1lbnQsIEF0dHJpYnV0ZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgR3VhcmQgPSAoKSA9PiBQcm9taXNlPGJvb2xlYW4+O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdXRlQ29uZmlnIHtcbiAgcGF0aDogc3RyaW5nO1xuICBjb21wb25lbnQ6IENvbXBvbmVudENsYXNzO1xuICBndWFyZD86IEd1YXJkO1xuICBwYXJlbnRHdWFyZHM/OiByZWFkb25seSBHdWFyZFtdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW46IEtOb2RlW10sIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZykgPT4gYW55LCBwYXJlbnRzOiBHdWFyZFtdID0gW10pOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgY29uc3Qgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdID0gW107XG4gIGNvbnN0IGd1YXJkRm9yID0gKGF0dHI6IEF0dHJpYnV0ZSk6IEd1YXJkID0+IHtcbiAgICBjb25zdCBndWFyZCA9IHJlc29sdmUoYXR0ci52YWx1ZSk7XG4gICAgaWYgKHR5cGVvZiBndWFyZCAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IGBFeHBlY3RlZCBhIGZ1bmN0aW9uIGZvciAke2F0dHIubmFtZX09XCIke2F0dHIudmFsdWV9XCJgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gZ3VhcmQ7XG4gIH07XG4gIGZvciAoY29uc3QgY2hpbGQgb2YgY2hpbGRyZW4pIHtcbiAgICBpZiAoY2hpbGQudHlwZSAhPT0gXCJlbGVtZW50XCIpIGNvbnRpbnVlO1xuICAgIGNvbnN0IG5vZGUgPSBjaGlsZCBhcyBFbGVtZW50O1xuICAgIGNvbnN0IGF0dHIgPSAobmFtZTogc3RyaW5nKSA9PiAobm9kZS5hdHRyaWJ1dGVzIGFzIEF0dHJpYnV0ZVtdKS5maW5kKGEgPT4gYS5uYW1lID09PSBuYW1lKTtcbiAgICBpZiAobm9kZS5uYW1lID09PSBcImd1YXJkXCIpIHtcbiAgICAgIGNvbnN0IGNoZWNrID0gYXR0cihcIkBjaGVja1wiKTtcbiAgICAgIGlmICghY2hlY2spIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxndWFyZD4gcmVxdWlyZXMgQGNoZWNrIGF0dHJpYnV0ZS5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKC4uLnRlbXBsYXRlUm91dGVzKG5vZGUuY2hpbGRyZW4sIHJlc29sdmUsIFsuLi5wYXJlbnRzLCBndWFyZEZvcihjaGVjayldKSk7XG4gICAgfSBlbHNlIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVcIikge1xuICAgICAgY29uc3QgcGF0aCA9IGF0dHIoXCJAcGF0aFwiKSwgY29tcG9uZW50ID0gYXR0cihcIkBjb21wb25lbnRcIiksIGd1YXJkID0gYXR0cihcIkBndWFyZFwiKTtcbiAgICAgIGlmICghcGF0aCB8fCAhY29tcG9uZW50KSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIsIHsgbWVzc2FnZTogXCI8cm91dGU+IHJlcXVpcmVzIEBwYXRoIGFuZCBAY29tcG9uZW50IGF0dHJpYnV0ZXMuXCIgfSk7XG4gICAgICByb3V0ZXMucHVzaCh7XG4gICAgICAgIHBhdGg6IHBhdGgudmFsdWUsIGNvbXBvbmVudDogcmVzb2x2ZShjb21wb25lbnQudmFsdWUpLFxuICAgICAgICBwYXJlbnRHdWFyZHM6IGd1YXJkID8gcGFyZW50cyA6IHBhcmVudHMuc2xpY2UoMCwgLTEpLFxuICAgICAgICBndWFyZDogZ3VhcmQgPyBndWFyZEZvcihndWFyZCkgOiBwYXJlbnRzW3BhcmVudHMubGVuZ3RoIC0gMV0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJvdXRlcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG5hdmlnYXRlKHBhdGg6IHN0cmluZyk6IHZvaWQge1xuICBoaXN0b3J5LnB1c2hTdGF0ZShudWxsLCBcIlwiLCBwYXRoKTtcbiAgd2luZG93LmRpc3BhdGNoRXZlbnQobmV3IFBvcFN0YXRlRXZlbnQoXCJwb3BzdGF0ZVwiKSk7XG59XG5cbmZ1bmN0aW9uIHNlZ21lbnRzKHBhdGg6IHN0cmluZykge1xuICByZXR1cm4gcGF0aC5zcGxpdChcIi9cIikuZmlsdGVyKEJvb2xlYW4pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWF0Y2hQYXRoKHBhdHRlcm46IHN0cmluZywgcGF0aG5hbWU6IHN0cmluZyk6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gfCBudWxsIHtcbiAgaWYgKHBhdHRlcm4gPT09IFwiKlwiKSByZXR1cm4ge307XG4gIGNvbnN0IHBhdHRlcm5QYXJ0cyA9IHNlZ21lbnRzKHBhdHRlcm4pO1xuICBjb25zdCBwYXRoUGFydHMgPSBzZWdtZW50cyhwYXRobmFtZSk7XG4gIGlmIChwYXR0ZXJuUGFydHMubGVuZ3RoICE9PSBwYXRoUGFydHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgY29uc3QgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge307XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcGF0dGVyblBhcnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgY29uc3QgcGFydCA9IHBhdHRlcm5QYXJ0c1tpXTtcbiAgICBpZiAocGFydFswXSA9PT0gXCI6XCIpIHBhcmFtc1twYXJ0LnNsaWNlKDEpXSA9IHBhdGhQYXJ0c1tpXTtcbiAgICBlbHNlIGlmIChwYXJ0ICE9PSBwYXRoUGFydHNbaV0pIHJldHVybiBudWxsO1xuICB9XG4gIHJldHVybiBwYXJhbXM7XG59XG5cbi8vIFN0YWxsZWQgZ3VhcmRzIG1heSBvdXRsaXZlIHRoZSByb3V0ZXIuIE9ubHkgdGhpcyBkZXRhY2hlZCB2aXNpdCBzaG91bGRcbi8vIHJlbWFpbiByZWFjaGFibGUgZnJvbSBhIGd1YXJkJ3MgcHJvbWlzZSBhZnRlciBjYW5jZWxsYXRpb24uXG5jbGFzcyBWaXNpdCB7XG4gIHByaXZhdGUgcm91dGU/OiBSb3V0ZUNvbmZpZztcbiAgcHJpdmF0ZSBwYXJlbnRzPzogcmVhZG9ubHkgR3VhcmRbXTtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHJvdXRlcjogUm91dGVyLCBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSkge31cblxuICBjYW5jZWwoKSB7XG4gICAgdGhpcy5yb3V0ZXIgPSB0aGlzLnJvdXRlcyA9IHRoaXMucm91dGUgPSB0aGlzLnBhcmVudHMgPSB1bmRlZmluZWQ7XG4gIH1cblxuICBhc3luYyBmb2xsb3coKSB7XG4gICAgY29uc3QgY3VycmVudCA9ICgpID0+ICEhdGhpcy5yb3V0ZXIgJiYgIXRoaXMucm91dGVyLiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQ7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHBhdGhuYW1lID0gd2luZG93LmxvY2F0aW9uLnBhdGhuYW1lO1xuICAgICAgbGV0IHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPjtcbiAgICAgIHRoaXMucm91dGUgPSB0aGlzLnJvdXRlcy5maW5kKHJvdXRlID0+IChwYXJhbXMgPSBtYXRjaFBhdGgocm91dGUucGF0aCwgcGF0aG5hbWUpKSk7XG4gICAgICBpZiAoIXRoaXMucm91dGUgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5wYXJlbnRzID0gdGhpcy5yb3V0ZS5wYXJlbnRHdWFyZHM7XG4gICAgICBpZiAoIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAodGhpcy5wYXJlbnRzPy5sZW5ndGggPz8gMCk7IGkrKykge1xuICAgICAgICAvLyBLZWVwIHRoZSBndWFyZCBpdHNlbGYgb3V0IG9mIHRoZSBzdXNwZW5kZWQgZnJhbWUsIHRvby5cbiAgICAgICAgaWYgKCFhd2FpdCBSZWZsZWN0LmFwcGx5KHRoaXMucGFyZW50c1tpXSwgdW5kZWZpbmVkLCBbXSkgfHwgIWN1cnJlbnQoKSkgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMucm91dGU/Lmd1YXJkICYmICFhd2FpdCB0aGlzLnJvdXRlLmd1YXJkKCkpIHJldHVybjtcbiAgICAgIGlmIChjdXJyZW50KCkgJiYgdGhpcy5yb3V0ZXIucmVmKSB7XG4gICAgICAgIHRoaXMucm91dGVyLnRyYW5zcGlsZXI/Lm1vdW50Q29tcG9uZW50KHRoaXMucm91dGUuY29tcG9uZW50LCB0aGlzLnJvdXRlci5yZWYgYXMgSFRNTEVsZW1lbnQsIHBhcmFtcywgY3VycmVudCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChjdXJyZW50KCkpIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCB0aGlzLnJvdXRlcik7XG4gICAgfSBmaW5hbGx5IHsgdGhpcy5jYW5jZWwoKTsgfVxuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBSb3V0ZXIgZXh0ZW5kcyBDb21wb25lbnQge1xuICBwcml2YXRlIG5hdmlnYXRpb24/OiBWaXNpdDtcbiAgcHJpdmF0ZSByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcblxuICBzZXRSb3V0ZXMocm91dGVzOiBSb3V0ZUNvbmZpZ1tdKTogdm9pZCB7XG4gICAgdGhpcy5yb3V0ZXMgPSByb3V0ZXM7XG4gIH1cblxuICBvbk1vdW50KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc2lnbmFsIH0gPSB0aGlzLiRhYm9ydENvbnRyb2xsZXI7XG4gICAgaWYgKHNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgY29uc3QgY2FuY2VsID0gKCkgPT4gdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgICBjb25zdCBnbyA9ICgpID0+IHtcbiAgICAgIGNhbmNlbCgpO1xuICAgICAgLy8gQ2xhaW0gdGhlIHZpc2l0IGJlZm9yZSBhbnkgcm91dGUgZ2V0dGVyIGNhbiByZWRpcmVjdC5cbiAgICAgIHRoaXMubmF2aWdhdGlvbiA9IG5ldyBWaXNpdCh0aGlzLCB0aGlzLnJvdXRlcyk7XG4gICAgICB2b2lkIHRoaXMubmF2aWdhdGlvbi5mb2xsb3coKTtcbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKFwicG9wc3RhdGVcIiwgZ28sIHsgc2lnbmFsOiBzaWduYWwgfSk7XG4gICAgc2lnbmFsLmFkZEV2ZW50TGlzdGVuZXIoXCJhYm9ydFwiLCBjYW5jZWwsIHsgb25jZTogdHJ1ZSB9KTtcbiAgICBnbygpO1xuICB9XG5cbiAgb25EZXN0cm95KCkge1xuICAgIHRoaXMubmF2aWdhdGlvbj8uY2FuY2VsKCk7XG4gIH1cbn1cbiIsImltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHZhbHVlQ2hhbmdlZCwgY29udHJvbFZhbHVlLCB3YXRjaENvbnRyb2wgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuXG5mdW5jdGlvbiBzZXQoZWxlbWVudDogSFRNTEVsZW1lbnQsIGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICBpZiAodmFsdWUgPT0gbnVsbCkgRWxlbWVudC5wcm90b3R5cGUucmVtb3ZlQXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KTtcbiAgZWxzZSBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXksIHZhbHVlKTtcbn1cblxuLy8gQSB3cml0ZXIgYmVsb25ncyB0byBvbmUgbW91bnRlZCBhdHRyaWJ1dGUuIEtlZXAgdGhlIG9yaWdpbmFsIG1hcmt1cFxuLy8gc2VwYXJhdGUgZnJvbSB0aGUgcHJldmlvdXMgZHluYW1pYyBvdXRwdXQgc28gdXBkYXRlcyBjYW5ub3QgYWNjdW11bGF0ZS5cbmV4cG9ydCBmdW5jdGlvbiBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudDogSFRNTEVsZW1lbnQsIG5hbWU6IHN0cmluZywgb3duZXI6IENvbXBvbmVudCkge1xuICBjb25zdCBiYXNlcyA9IG5hbWUgPT09IFwiYXR0clwiID8gbmV3IE1hcDxzdHJpbmcsIHN0cmluZyB8IG51bGw+KCkgOiB1bmRlZmluZWQ7XG4gIGNvbnN0IHN0eWxlID0gbmFtZSA9PT0gXCJzdHlsZVwiID8gRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbmFtZSkgOiBudWxsO1xuICAvLyBBIG1pc3Npbmcgb3ZlcnJpZGUgcmVsZWFzZXMgdGhlIHNlbGVjdGlvbi4gQW4gZXhwbGljaXQgbnVsbGlzaFxuICAvLyB2YWx1ZSBzdGlsbCBjb250cm9scyB0aGUgc2VsZWN0IGFuZCB0YXJnZXRzIHRoZSBlbXB0eSBzdHJpbmcuXG4gIGxldCBzZWxlY3RlZDogdW5rbm93bjtcbiAgaWYgKChuYW1lID09PSBcInZhbHVlXCIgfHwgYmFzZXMpICYmIGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7XG4gICAgICBpZiAoc2VsZWN0ZWQgIT0gbnVsbCkgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9LCAhIWJhc2VzKTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHdyaXRlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93biwgYmFzZT86IHN0cmluZyB8IG51bGwpIHtcbiAgICBpZiAodmFsdWUgPT09IGZhbHNlKSB2YWx1ZSA9IGtleS5zdGFydHNXaXRoKFwiYXJpYS1cIikgPyBcImZhbHNlXCIgOiBudWxsO1xuICAgIGlmIChrZXkgPT09IFwic3R5bGVcIikge1xuICAgICAgaWYgKHZhbHVlID09IG51bGwpIHZhbHVlID0gYmFzZTtcbiAgICAgIGVsc2UgaWYgKHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIikge1xuICAgICAgICBzZXQoZWxlbWVudCwga2V5LCBiYXNlKTtcbiAgICAgICAgY29uc3QgZGVjbGFyYXRpb24gPSBSZWZsZWN0LmdldChIVE1MRWxlbWVudC5wcm90b3R5cGUsIFwic3R5bGVcIiwgZWxlbWVudCk7XG4gICAgICAgIGZvciAoY29uc3QgW3Byb3BlcnR5LCBjc3NdIG9mIE9iamVjdC5lbnRyaWVzKHZhbHVlKSkge1xuICAgICAgICAgIGlmIChjc3MgPT0gbnVsbCB8fCBjc3MgPT09IGZhbHNlKSBjb250aW51ZTtcbiAgICAgICAgICBjb25zdCBwcm9wID0gcHJvcGVydHkuc3RhcnRzV2l0aChcIi0tXCIpID8gcHJvcGVydHkgOiBwcm9wZXJ0eS5yZXBsYWNlKC9bQS1aXS9nLCBjID0+IFwiLVwiICsgYy50b0xvd2VyQ2FzZSgpKTtcbiAgICAgICAgICBkZWNsYXJhdGlvbi5zZXRQcm9wZXJ0eShwcm9wLCBTdHJpbmcoY3NzKSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfSBlbHNlIGlmIChiYXNlKSB2YWx1ZSA9IGJhc2UgKyBcIjsgXCIgKyB2YWx1ZTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gXCJjbGFzc1wiICYmIGJhc2UpIHtcbiAgICAgIHZhbHVlID0gdmFsdWUgPyBiYXNlICsgXCIgXCIgKyB2YWx1ZSA6IGJhc2U7XG4gICAgfVxuXG4gICAgaWYgKGtleSA9PT0gXCJjaGVja2VkXCIgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIGVsZW1lbnQuY2hlY2tlZCA9IHZhbHVlICE9IG51bGw7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiKSB7XG4gICAgICBzZWxlY3RlZCA9IHZhbHVlID8/IFwiXCI7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQgfHwgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxUZXh0QXJlYUVsZW1lbnQpIGNvbnRyb2xWYWx1ZShlbGVtZW50LCBzZWxlY3RlZCk7XG4gICAgfVxuICAgIGNvbnN0IHRleHQgPSB2YWx1ZSA9PSBudWxsID8gbnVsbCA6IFN0cmluZyh2YWx1ZSk7XG4gICAgaWYgKEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkgIT09IHRleHQpIHNldChlbGVtZW50LCBrZXksIHRleHQpO1xuICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiB8fCBrZXkgPT09IFwibXVsdGlwbGVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbiAgfVxuXG4gIHJldHVybiAodmFsdWU6IHVua25vd24pID0+IHtcbiAgICBpZiAoIWJhc2VzKSByZXR1cm4gd3JpdGUobmFtZSwgdmFsdWUsIHN0eWxlKTtcbiAgICBjb25zdCBhdHRycyA9IHZhbHVlICYmIHR5cGVvZiB2YWx1ZSA9PT0gXCJvYmplY3RcIiA/IHZhbHVlIDoge307XG4gICAgZm9yIChjb25zdCBba2V5LCBiYXNlXSBvZiBiYXNlcykge1xuICAgICAgaWYgKCFkZXNjcmlwdG9yKGF0dHJzLCBrZXkpKSB7XG4gICAgICAgIHdyaXRlKGtleSwgYmFzZSk7XG4gICAgICAgIGJhc2VzLmRlbGV0ZShrZXkpO1xuICAgICAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIgJiYgYmFzZSA9PSBudWxsKSB7XG4gICAgICAgICAgc2VsZWN0ZWQgPSBudWxsO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgZWxlbWVudC52YWx1ZSA9IGVsZW1lbnQuZGVmYXVsdFZhbHVlO1xuICAgICAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQpIHtcbiAgICAgICAgICAgIGVsZW1lbnQuc2VsZWN0ZWRJbmRleCA9IC0xO1xuICAgICAgICAgICAgZm9yIChjb25zdCBvcHRpb24gb2YgQXJyYXkuZnJvbShlbGVtZW50Lm9wdGlvbnMpKSB7XG4gICAgICAgICAgICAgIGlmIChvcHRpb24uZGVmYXVsdFNlbGVjdGVkIHx8ICghZWxlbWVudC5tdWx0aXBsZSAmJiBlbGVtZW50LnNpemUgPD0gMSAmJlxuICAgICAgICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4IDwgMCAmJiAhb3B0aW9uLmRpc2FibGVkICYmICFvcHRpb24uY2xvc2VzdChcIm9wdGdyb3VwW2Rpc2FibGVkXVwiKSkpIHtcbiAgICAgICAgICAgICAgICBvcHRpb24uc2VsZWN0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAoY29uc3QgW2tleSwgbmV4dF0gb2YgT2JqZWN0LmVudHJpZXMoYXR0cnMpKSB7XG4gICAgICBpZiAoL15vbi9pLnRlc3Qoa2V5KSkgY29udGludWU7XG4gICAgICBpZiAoIWJhc2VzLmhhcyhrZXkpKSBiYXNlcy5zZXQoa2V5LCBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpKTtcbiAgICAgIHdyaXRlKGtleSwgbmV4dCwgYmFzZXMuZ2V0KGtleSkpO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IHR5cGUgQm91bmROb2RlLCBiaW5kaW5nc0ZvciwgcGFyZW50Tm9kZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUsIHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgd2VhaywgaGFuZGxlRXJyb3IgfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgdHlwZSB7IFJldXNlT3duZXIgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHR5cGUgeyBTY29wZSB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBuZXh0VGljayB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcblxuZXhwb3J0IGZ1bmN0aW9uIHBhcnNlQ29tcG9uZW50KGNsczogQ29tcG9uZW50Q2xhc3MpIHtcbiAgcmV0dXJuIG5ldyBUZW1wbGF0ZVBhcnNlcigpLnBhcnNlKChjbHMgYXMgdHlwZW9mIENvbXBvbmVudCkudGVtcGxhdGUgPz8gXCJcIik7XG59XG5cbnR5cGUgRW50cnkgPSBDb21wb25lbnRSZWdpc3RyeVtzdHJpbmddO1xudHlwZSBGaW5pc2ggPSAoY2xzOiBDb21wb25lbnRDbGFzcyB8IHVuZGVmaW5lZCwgZmFpbHVyZTogdW5rbm93biwgc2lsZW50OiBib29sZWFuKSA9PiB2b2lkO1xuY29uc3QgcGVuZGluZyA9IG5ldyBXZWFrTWFwPEVudHJ5LCBBdHRlbXB0PigpO1xuXG4vLyBBIGhhbmRsZXIgY2FuIHJld3JpdGUgdGhlIHNhbWUgbGlzdCBhZnRlciBldmVyeSByZWplY3Rpb24uIENvdW50IGF0dGVtcHRzXG4vLyByYXRoZXIgdGhhbiBob3N0cywgaXNvbGF0aW5nIGRpZmZlcmVudCBhcHBzIGFuZCBkaWZmZXJlbnQgaW1wb3J0cy4gU3RvcFxuLy8gZmVlZGluZyBhIGxvb3AgZm9yIHRoaXMgdHVybiBidXQga2VlcCBlYWNoIHJvdyBlbGlnaWJsZSBmb3IgYSBsYXRlciByZXRyeS5cbmNvbnN0IGZhaWx1cmVzID0gbmV3IFdlYWtNYXA8RW50cnksIFdlYWtNYXA8b2JqZWN0LCBTZXQ8QXR0ZW1wdD4+PigpO1xuZnVuY3Rpb24gcmVwZWF0ZWQoZW50cnk6IEVudHJ5LCBvd25lcjogb2JqZWN0LCBhdHRlbXB0OiBBdHRlbXB0KSB7XG4gIGxldCBhcHBzID0gZmFpbHVyZXMuZ2V0KGVudHJ5KTtcbiAgaWYgKCFhcHBzKSB7XG4gICAgZmFpbHVyZXMuc2V0KGVudHJ5LCBhcHBzID0gbmV3IFdlYWtNYXAoKSk7XG4gICAgc2V0VGltZW91dCgoKSA9PiBmYWlsdXJlcy5kZWxldGUoZW50cnkpKTtcbiAgfVxuICBsZXQgYXR0ZW1wdHMgPSBhcHBzLmdldChvd25lcik7XG4gIGlmICghYXR0ZW1wdHMpIGFwcHMuc2V0KG93bmVyLCBhdHRlbXB0cyA9IG5ldyBTZXQoKSk7XG4gIHJldHVybiBhdHRlbXB0cy5hZGQoYXR0ZW1wdCkuc2l6ZSA+IDEwMDtcbn1cblxuLy8gQSBwZW5kaW5nIGltcG9ydCBiZWxvbmdzIHRvIHRoZSByZWdpc3RyeSBlbnRyeS4gRGV0YWNoZWQgaG9zdHMgdW5zdWJzY3JpYmVcbi8vIGltbWVkaWF0ZWx5LCBldmVuIHdoZW4gdGhlIGxvYWRlciBuZXZlciBzZXR0bGVzLlxuY2xhc3MgQXR0ZW1wdCBleHRlbmRzIE1hcDxGaW5pc2gsIFRyYW5zcGlsZXI+IHtcbiAgLy8gT25seSBsaXZlIHJlZ2lzdHJ5IGVudHJpZXMgb3IgaG9zdHMga2VlcCB0aGUgc3Vic2NyaWJlciBtYXAgcmVhY2hhYmxlLlxuICAvLyBLZWVwIHRoZSBzdXNwZW5kZWQgZnJhbWUgc2VwYXJhdGUgZnJvbSB0aGUgaG9zdCBhbmQgaXRzIHJlbmRlciBjbG9zdXJlLlxuICBzdGF0aWMgYXN5bmMgbG9hZChlbnRyeTogRW50cnkpIHtcbiAgICBsZXQgY2xzOiBDb21wb25lbnRDbGFzcywgZmFpbHVyZTogdW5rbm93bjtcbiAgICAvLyBUaGUgcHVibGljIHJlZ2lzdHJ5IGNhbiBkcm9wIGl0cyBsYXN0IHJlZmVyZW5jZSB3aGlsZSB0aGUgaW1wb3J0IGlzIHBlbmRpbmcuXG4gICAgY29uc3QgcmVmID0gd2VhayhlbnRyeSk7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlcXVlc3QgPSAoZW50cnkuY29tcG9uZW50IGFzICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+KSgpO1xuICAgICAgaWYgKHJlZikgZW50cnkgPSB1bmRlZmluZWQ7XG4gICAgICBjb25zdCBsb2FkZWQgPSBhd2FpdCByZXF1ZXN0O1xuICAgICAgaWYgKHJlZikgZW50cnkgPSByZWYuZGVyZWYoKTtcbiAgICAgIGlmICghZW50cnkpIHJldHVybjtcbiAgICAgIGVudHJ5Lm5vZGVzID0gcGFyc2VDb21wb25lbnQobG9hZGVkKTtcbiAgICAgIGVudHJ5LmNvbXBvbmVudCA9IGxvYWRlZDtcbiAgICAgIGRlbGV0ZSBlbnRyeS5sYXp5O1xuICAgICAgY2xzID0gbG9hZGVkO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyB0aHJvdyBtdXN0IHN0aWxsIGxldCB0aGUgcGFyZW50IGZpbmlzaCBtb3VudGluZyBmaXJzdC5cbiAgICAgIGF3YWl0IHVuZGVmaW5lZDtcbiAgICAgIGZhaWx1cmUgPSBlcnJvcjtcbiAgICB9XG4gICAgLy8gQSBoYW5kbGVyIGNhbiBub3cgc3RhcnQgYSBuZXcgYXR0ZW1wdCB3aXRoIGEgZnJlc2ggc2V0IG9mIGhvc3RzLlxuICAgIGNvbnN0IGhvc3RzID0gcGVuZGluZy5nZXQoZW50cnkpO1xuICAgIHBlbmRpbmcuZGVsZXRlKGVudHJ5KTtcbiAgICBmb3IgKGNvbnN0IFtmaW5pc2gsIG93bmVyXSBvZiBob3N0cykgZmluaXNoKGNscywgZmFpbHVyZSwgIWNscyAmJiByZXBlYXRlZChlbnRyeSwgb3duZXIsIGhvc3RzKSk7XG4gICAgaG9zdHMuY2xlYXIoKTtcbiAgfVxufVxuXG4vLyBBIGZhbGxiYWNrIGFuZCBpdHMgcmVwbGFjZW1lbnQgc2hhcmUgb25lIGhvc3QsIGJ1dCBvbmx5IHRoZSByZXNvbHZlZFxuLy8gY29tcG9uZW50IGNhbiBpbnZhbGlkYXRlIHRoZSBvd25pbmcgcm93IG9uIGEgZmFpbGVkIG1vdW50LlxuZXhwb3J0IGZ1bmN0aW9uIG1vdW50TGF6eShcbiAgb3duZXI6IFRyYW5zcGlsZXIsIGVsZW1lbnQ6IEhUTUxFbGVtZW50ICYgQm91bmROb2RlLCBlbnRyeTogRW50cnksIHNjb3BlOiBTY29wZSxcbiAgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLFxuICByZW5kZXI6IChjbHM6IENvbXBvbmVudENsYXNzLCBmYWxsYmFjazogYm9vbGVhbiwgYXR0YWNoZWQ6ICgpID0+IGJvb2xlYW4pID0+IHZvaWRcbikge1xuICBjb25zdCBhdHRhY2hlZCA9ICgpID0+IHtcbiAgICBpZiAoYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgcGFyZW50Tm9kZShlbGVtZW50KSkgcmV0dXJuIHRydWU7XG4gICAgZGVzdHJveU5vZGUoZWxlbWVudCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9O1xuICBpZiAoZW50cnkuZmFsbGJhY2spIHJlbmRlcihlbnRyeS5mYWxsYmFjaywgdHJ1ZSwgYXR0YWNoZWQpO1xuICBpZiAoIWF0dGFjaGVkKCkpIHJldHVybjtcblxuICAvLyBBIHF1ZXVlZCBzdHJ1Y3R1cmFsIHVwZGF0ZSBjYW4gcmV0aXJlIHRoaXMgaG9zdCBvciByZXBsYWNlIGl0cyBhcmd1bWVudHMuXG4gIGNvbnN0IGZpbmlzaDogRmluaXNoID0gKGNscywgZXJyb3IsIHNpbGVudCkgPT4ge1xuICAgIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgIGNvbnN0IGJsb2NrZXIgPSBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXI7XG4gICAgaWYgKGJsb2NrZXIpIHtcbiAgICAgIC8vIEpvaW4gYSByZXRyeSBhbHJlYWR5IHF1ZXVlZCBieSBhbm90aGVyIGhvc3QuIE9uY2UgdGhlIGxvb3AgbGltaXRcbiAgICAgIC8vIHRyaXBzLCB3YWl0IGZvciB0aGF0IHVwZGF0ZSB0byBmaW5pc2ggYmVmb3JlIGFsbG93aW5nIGEgbmV3IHJldHJ5LlxuICAgICAgaWYgKCFjbHMgJiYgIXNpbGVudCkgYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICBpZiAoIWJsb2NrZXIuZGlzcG9zZWQpIG5leHRUaWNrKCgpID0+IGZpbmlzaChjbHMsIGVycm9yLCBzaWxlbnQpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGNscykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKCFjbGVhcihvd25lciwgZWxlbWVudCwgdW5kZWZpbmVkLCB0cnVlKSB8fCAhYXR0YWNoZWQoKSkgcmV0dXJuO1xuICAgICAgICByZW5kZXIoY2xzLCBmYWxzZSwgYXR0YWNoZWQpO1xuICAgICAgICBhdHRhY2hlZCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9IGNhdGNoIChjYXVzZSkge1xuICAgICAgICByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgICBlcnJvciA9IGNhdXNlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYnJhbmNoKSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICBpZiAoIXNpbGVudCkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gIH07XG4gIGNvbnN0IGN1cnJlbnQgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gIGNvbnN0IGhvc3RzID0gY3VycmVudCA/PyBuZXcgQXR0ZW1wdCgpO1xuICBob3N0cy5zZXQoZmluaXNoLCBvd25lcik7XG4gIGlmICghY3VycmVudCkge1xuICAgIHBlbmRpbmcuc2V0KGVudHJ5LCBob3N0cyk7XG4gICAgdm9pZCBBdHRlbXB0LmxvYWQoZW50cnkpO1xuICB9XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIGhvc3RzLmRlbGV0ZS5iaW5kKGhvc3RzLCBmaW5pc2gpKTtcbn1cbiIsImltcG9ydCB7IHN5bmNNb3VudCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgQm91bmRhcnkgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgbmV4dFNpYmxpbmcsIHBhcmVudE5vZGUsIHBhcmVudE1ldGhvZHMsIHJlbW92ZU5vZGUsIHJlZnJlc2hOb2RlLCByZWZyZXNoQ2hpbGRyZW4gfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcblxudHlwZSBSb3dCaW5kaW5nID0geyBydW46ICgpID0+IHZvaWQ7IG5leHRJblJvdz86IFJvd0JpbmRpbmcgfTtcblxuLy8gVGhlIG5lYXJlc3QgcmV1c2FibGUgcm93IG9yIGNvbmRpdGlvbmFsIG93bnMgcmV0cmllcyBvZiBsYXp5IGRlc2NlbmRhbnRzLlxuZXhwb3J0IHR5cGUgUmV1c2VPd25lciA9IHtcbiAgYm91bmRhcnk6IEJvdW5kYXJ5O1xuICBmYWlsZWQ/OiBib29sZWFuO1xuICAvLyBudWxsIHN0YXJ0cyBhbiBlbXB0eSBsaXN0LiBBbiBhYnNlbnQgbGlzdCB1c2VzIHRoZSBsaXZlIERPTS5cbiAgZmlyc3Q/OiBSb3dCaW5kaW5nIHwgbnVsbDtcbiAgbGFzdD86IFJvd0JpbmRpbmc7XG59O1xuZXhwb3J0IHR5cGUgUm93ID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBjb250ZW50OiBOb2RlIHwgQm91bmRhcnkgfTtcblxuLy8gUGxhaW4gcm93cyBoYXZlIGEgZml4ZWQgYmluZGluZyBvcmRlci4gTGluayB0aGUgZXhpc3RpbmcgZGlzcG9zZXJzIGluXG4vLyB0aGF0IG9yZGVyIHNvIGEgcmVmcmVzaCBuZWVkcyBuZWl0aGVyIGEgRE9NIHdhbGsgbm9yIGFub3RoZXIgYXJyYXkuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tSb3dCaW5kaW5nKG93bmVyOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCBzdG9wOiBSb3dCaW5kaW5nKSB7XG4gIGlmIChvd25lcj8uZmlyc3QgPT09IHVuZGVmaW5lZCkgcmV0dXJuO1xuICBpZiAob3duZXIubGFzdCkgb3duZXIubGFzdC5uZXh0SW5Sb3cgPSBzdG9wO1xuICBlbHNlIG93bmVyLmZpcnN0ID0gc3RvcDtcbiAgb3duZXIubGFzdCA9IHN0b3A7XG59XG5cbi8vIE5lc3RlZCBzdHJ1Y3R1cmVzIGFuZCBjb21wb25lbnRzIG93biB0aGVpciBvd24gcmVmcmVzaCBvcmRlciBhbmQgbGlmZXRpbWUuXG5leHBvcnQgZnVuY3Rpb24gdXNlRE9NUmVmcmVzaChvd25lcj86IFJldXNlT3duZXIpIHtcbiAgaWYgKG93bmVyKSBvd25lci5maXJzdCA9IG93bmVyLmxhc3QgPSB1bmRlZmluZWQ7XG59XG5cbi8vIE5hdGl2ZSBtb3ZlcyBwcmVzZXJ2ZSBsaXZlIGlucHV0IGZvY3VzIGFuZCBpZnJhbWUgc3RhdGUgb24gcmVvcmRlci5cbmZ1bmN0aW9uIG1vdmUocGFyZW50OiBOb2RlLCBub2RlOiBOb2RlLCBiZWZvcmU6IE5vZGUpIHtcbiAgY29uc3QgbW92ZUJlZm9yZSA9IHBhcmVudE1ldGhvZHMocGFyZW50KS5tb3ZlQmVmb3JlO1xuICBpZiAocGFyZW50Tm9kZShub2RlKSA9PT0gcGFyZW50ICYmIHR5cGVvZiBtb3ZlQmVmb3JlID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICBtb3ZlQmVmb3JlLmNhbGwocGFyZW50LCBub2RlLCBiZWZvcmUpO1xuICB9IGVsc2UgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwocGFyZW50LCBub2RlLCBiZWZvcmUpO1xufVxuXG5mdW5jdGlvbiByZW1vdmUoY29udGVudDogUm93W1wiY29udGVudFwiXSkge1xuICBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSB7XG4gICAgY29udGVudC5jbGVhcigpO1xuICAgIGNvbnRlbnQuc3RhcnQucmVtb3ZlKCk7XG4gICAgY29udGVudC5lbmQucmVtb3ZlKCk7XG4gIH0gZWxzZSByZW1vdmVOb2RlKGNvbnRlbnQpO1xufVxuXG4vLyBBIG5vcm1hbCByb3cgb3ducyBvbmUgbm9kZS4gV3JhcHBlcmxlc3Mgcm93cyBvd24gYSByYW5nZSwgaW5jbHVkaW5nIGFueVxuLy8gbWFya2VycyBhZGRlZCBieSBuZXN0ZWQgc3RydWN0dXJhbCBkaXJlY3RpdmVzIGFmdGVyIHRoZSBpbml0aWFsIHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiByZWNvbmNpbGUoXG4gIGJvdW5kYXJ5OiBCb3VuZGFyeSxcbiAgbW91bnRlZDogTWFwPHVua25vd24sIFJvdz4sXG4gIHBlbmRpbmc6IE1hcDx1bmtub3duLCBTY29wZT4sXG4gIGdyb3VwZWQ6IGJvb2xlYW4sXG4gIHJlbmRlcjogKHNjb3BlOiBTY29wZSwgcGFyZW50OiBCb3VuZGFyeSwgcm93OiBSb3cpID0+IE5vZGVcbikge1xuICBib3VuZGFyeS5yZW1vdmluZygoKSA9PiB7XG4gICAgZm9yIChjb25zdCBba2V5LCByb3ddIG9mIG1vdW50ZWQpIHtcbiAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgLy8gQSByZWplY3RlZCBsYXp5IG1vdW50IGNhbiByZW1vdmUgYSBob3N0IGJldHdlZW4gbGlzdCB1cGRhdGVzLlxuICAgICAgaWYgKHJvdy5mYWlsZWQgfHwgIXBlbmRpbmcuaGFzKGtleSkgfHwgKCEocm93LmNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkgJiYgIXBhcmVudE5vZGUocm93LmNvbnRlbnQpKSkge1xuICAgICAgICBtb3VudGVkLmRlbGV0ZShrZXkpO1xuICAgICAgICByZW1vdmUocm93LmNvbnRlbnQpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgbGV0IGZhaWx1cmU6IHsgZXJyb3I6IHVua25vd24gfSB8IHVuZGVmaW5lZDtcbiAgbGV0IGN1cnNvcjogTm9kZSA9IGJvdW5kYXJ5LnN0YXJ0O1xuICBmb3IgKGNvbnN0IFtrZXksIHNjb3BlXSBvZiBwZW5kaW5nKSB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgbGV0IHJvdyA9IG1vdW50ZWQuZ2V0KGtleSk7XG4gICAgY29uc3QgcmV1c2VkID0gISFyb3c7XG4gICAgaWYgKHJvdykge1xuICAgICAgT2JqZWN0LmFzc2lnbihyb3cuc2NvcGUudmFsdWVzLCBzY29wZS52YWx1ZXMpO1xuICAgICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgICAgaWYgKHJvdy5maXJzdCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICAgIGZvciAobGV0IHN0b3AgPSByb3cuZmlyc3Q7IHN0b3A7IHN0b3AgPSBzdG9wLm5leHRJblJvdykgc3RvcC5ydW4oKTtcbiAgICAgIH0gZWxzZSBpZiAoY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSByZWZyZXNoQ2hpbGRyZW4oY29udGVudC5zdGFydC5uZXh0U2libGluZywgY29udGVudC5lbmQpO1xuICAgICAgZWxzZSByZWZyZXNoTm9kZShjb250ZW50KTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgdGFyZ2V0ID0gZ3JvdXBlZCA/IG5ldyBCb3VuZGFyeShib3VuZGFyeSwgXCJyb3dcIikgOiBib3VuZGFyeTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHJvdyA9IHsgc2NvcGU6IHNjb3BlLCBjb250ZW50OiB0YXJnZXQsIGJvdW5kYXJ5OiBib3VuZGFyeSwgZmlyc3Q6IGdyb3VwZWQgPyB1bmRlZmluZWQgOiBudWxsLCBsYXN0OiB1bmRlZmluZWQgfTtcbiAgICAgICAgY29uc3Qgbm9kZSA9IHJlbmRlcihzY29wZSwgdGFyZ2V0LCByb3cpO1xuICAgICAgICBpZiAoIWdyb3VwZWQpIHJvdy5jb250ZW50ID0gbm9kZTtcbiAgICAgICAgbW91bnRlZC5zZXQoa2V5LCByb3cpO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGdyb3VwZWQpIHJlbW92ZSh0YXJnZXQpO1xuICAgICAgICBpZiAoc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgLy8gQSBmYWlsZWQgcmV0cnkgbXVzdCBub3Qgc3RyYW5kIGxhdGVyIHJvd3Mgd2l0aCBzdGFsZSBzY29wZXMuXG4gICAgICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcblxuICAgIGNvbnN0IGNvbnRlbnQgPSByb3cuY29udGVudDtcbiAgICBjb25zdCBiZWZvcmUgPSBuZXh0U2libGluZyhjdXJzb3IpO1xuICAgIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQuc3RhcnQpIHtcbiAgICAgICAgZm9yIChjb25zdCBub2RlIG9mIFtjb250ZW50LnN0YXJ0LCAuLi5jb250ZW50Lm5vZGVzKCksIGNvbnRlbnQuZW5kXSkge1xuICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuICAgICAgICAgIG1vdmUoYm91bmRhcnkucGFyZW50LCBub2RlLCBiZWZvcmUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBjdXJzb3IgPSBjb250ZW50LmVuZDtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gT25lIGRpc3BsYWNlZCByb3cgbWF5IHByZWNlZGUgYW4gb3RoZXJ3aXNlIGNvcnJlY3RseSBvcmRlcmVkIHJ1bi5cbiAgICAgIC8vIExlYXZlIHRoZSBydW4gaW4gcGxhY2UgYW5kIG1vdmUgdGhhdCByb3cgd2hlbiBpdHMga2V5IGlzIHZpc2l0ZWQuXG4gICAgICAvLyBOZXcgcm93cyBtdXN0IHN0aWxsIGJlIGluc2VydGVkIGJlZm9yZSBzdGFibGUgc2libGluZ3MuXG4gICAgICBpZiAoYmVmb3JlICE9PSBjb250ZW50ICYmICEocmV1c2VkICYmIGJlZm9yZSAmJiBiZWZvcmUgIT09IGJvdW5kYXJ5LmVuZCAmJiBuZXh0U2libGluZyhiZWZvcmUpID09PSBjb250ZW50KSkge1xuICAgICAgICBtb3ZlKGJvdW5kYXJ5LnBhcmVudCwgY29udGVudCwgYmVmb3JlKTtcbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQ7XG4gICAgfVxuICB9XG4gIGlmIChmYWlsdXJlKSB0aHJvdyBmYWlsdXJlLmVycm9yO1xufVxuIiwiaW1wb3J0IHsgcm93VGVtcGxhdGUgfSBmcm9tIFwiLi9yb3ctdGVtcGxhdGVcIjtcbmltcG9ydCB7IGRlc2NyaXB0b3IgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgY2xhaW0sIGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IGFib3J0T3duZXIgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yLCBlbGVtZW50RXJyb3IgfSBmcm9tIFwiLi9kaWFnbm9zdGljc1wiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIG1vdW50cywgZGVzdHJveUNoaWxkcmVuLCBiaW5kaW5nc0ZvciwgcmVwbGFjZUNoaWxkcmVuLCBmaXJzdENoaWxkLCBkZXRhY2gsIHRyYWNrRWZmZWN0LCByZWZyZXNoQ2hpbGRyZW4sIGRlc3Ryb3lJbnN0YW5jZSwgZGVzdHJveU5vZGUsIHJlbW92ZU5vZGUgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBiaW5kaW5nRmFpbGVkIH0gZnJvbSBcIi4vb3duZWQtdXBkYXRlc1wiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQsIENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVJbnRlcnByZXRlciB9IGZyb20gXCIuL2ludGVycHJldGVyXCI7XG5pbXBvcnQgeyBSb3V0ZXIsIFJvdXRlQ29uZmlnLCB0ZW1wbGF0ZVJvdXRlcyB9IGZyb20gXCIuL3JvdXRlclwiO1xuaW1wb3J0IHsgU2NvcGUsIExvY2FsU2NvcGUsIGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgeyBhdHRyaWJ1dGVXcml0ZXIgfSBmcm9tIFwiLi9hdHRyaWJ1dGVzXCI7XG5pbXBvcnQgeyBiaW5kQ29udHJvbCwgc2VsZWN0aW9uLCBvcHRpb25zQ2hhbmdlZCwgc3luY0NvbnRyb2wsIHZhbHVlQ2hhbmdlZCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCByZXRhaW5EZXBlbmRlbmNpZXMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgcGFyc2VDb21wb25lbnQsIG1vdW50TGF6eSB9IGZyb20gXCIuL2xhenlcIjtcbmltcG9ydCB7IHJlY29uY2lsZSwgdHJhY2tSb3dCaW5kaW5nLCB1c2VET01SZWZyZXNoLCB0eXBlIFJldXNlT3duZXIsIHR5cGUgUm93IH0gZnJvbSBcIi4va2V5ZWRcIjtcbmltcG9ydCB7IGFwcGVuZCwgQm91bmRhcnksIHR5cGUgUmVuZGVyUGFyZW50IH0gZnJvbSBcIi4vYm91bmRhcnlcIjtcbmltcG9ydCB7IGJpbmRpbmdzLCBjYXB0dXJlU2xvdHMgfSBmcm9tIFwiLi90ZW1wbGF0ZS1iaW5kaW5nc1wiO1xuaW1wb3J0IHsgcXVldWVVcGRhdGUsIGluTW91bnQsIHN5bmNNb3VudCwgdXBkYXRpbmcsIGlzUGVuZGluZyB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIEtFcnJvckNvZGVUeXBlIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yLCB0eXBlIEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS05vZGUgZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuZnVuY3Rpb24gaW5zdGFuY2VTY29wZShlbnRpdHk6IG9iamVjdCwgcGFyZW50PzogU2NvcGUpIHtcbiAgY29uc3Qgc2NvcGUgPSBuZXcgU2NvcGUocGFyZW50LCBlbnRpdHkpO1xuICBzY29wZS5jYWxsZXIgPSBwYXJlbnQ7XG4gIHNjb3BlLnNldChcIiRpbnN0YW5jZVwiLCBlbnRpdHkpO1xuICByZXR1cm4gc2NvcGU7XG59XG5cbmZ1bmN0aW9uIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5OiBCb3VuZGFyeSwgdGFzazogKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnN0YW5jZSA9IGJvdW5kYXJ5Lm93bmVyO1xuICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCB8fCBib3VuZGFyeS5vdXRlcj8uYmxvY2tlcikgcmV0dXJuO1xuICAgIHRhc2soKTtcbiAgICBpZiAoIWJvdW5kYXJ5LmRpc3Bvc2VkKSBvcHRpb25zQ2hhbmdlZChib3VuZGFyeS5wYXJlbnQsIGluc3RhbmNlKTtcbiAgfSwgYm91bmRhcnkpO1xufVxuXG5mdW5jdGlvbiBkaXNwb3NlZChwYXJlbnQ/OiBCb3VuZE5vZGUgfCBCb3VuZGFyeSwgbW91bnQ/OiBvYmplY3QpIHtcbiAgcmV0dXJuIChwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5kaXNwb3NlZCA6IHBhcmVudCAmJiBiaW5kaW5nc0ZvcihwYXJlbnQpLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSB8fFxuICAgIChtb3VudCAhPT0gdW5kZWZpbmVkICYmIG1vdW50cy5nZXQocGFyZW50KSAhPT0gbW91bnQpO1xufVxuXG5mdW5jdGlvbiBpbnNlcnQocGFyZW50OiBSZW5kZXJQYXJlbnQsIGNoaWxkOiBCb3VuZE5vZGUsIHRva2VuPzogb2JqZWN0KSB7XG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHJlcGxhY2UgaXRzIG93biBtb3VudCBiZWZvcmUgdGhlXG4gIC8vIG5ldyBjaGlsZCBoYXMgYmVlbiBpbnNlcnRlZCBhbmQgYmVjb21lIHZpc2libGUgdG8gbm9ybWFsIHRlYXJkb3duLlxuICBpZiAoZGlzcG9zZWQocGFyZW50LCB0b2tlbikpIHtcbiAgICBkZXN0cm95Tm9kZShjaGlsZCk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIGFwcGVuZChwYXJlbnQsIGNoaWxkKTtcbiAgcmV0dXJuIGJpbmRpbmdzRm9yKGNoaWxkKS4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbDtcbn1cblxudHlwZSBJZkVsc2VOb2RlID0gW0tOb2RlLkVsZW1lbnQ8UmVuZGVyUGFyZW50PiwgS05vZGUuQXR0cmlidXRlLCBLTm9kZS5BdHRyaWJ1dGU/XTtcbnR5cGUgQnJhbmNoID0gUmV1c2VPd25lciAmIHsgc2NvcGU6IFNjb3BlOyBtYXRjaDogSWZFbHNlTm9kZSB9O1xuXG5leHBvcnQgY2xhc3MgVHJhbnNwaWxlciBpbXBsZW1lbnRzIEtOb2RlLktOb2RlVmlzaXRvcjx2b2lkLCBSZW5kZXJQYXJlbnQ+IHtcbiAgcHJpdmF0ZSBicmFuY2g/OiBSZXVzZU93bmVyO1xuICBwcml2YXRlIGludGVycHJldGVyID0gbmV3IFRlbXBsYXRlSW50ZXJwcmV0ZXIoKTtcbiAgcHVibGljIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgcHVibGljIG1vZGU6IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiID0gXCJkZXZlbG9wbWVudFwiO1xuXG4gIHJlYWRvbmx5IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcblxuICBjb25zdHJ1Y3RvcihvcHRpb25zPzogeyByZWdpc3RyeTogQ29tcG9uZW50UmVnaXN0cnk7IG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbiB9KSB7XG4gICAgdGhpcy5vbkVycm9yID0gb3B0aW9ucz8ub25FcnJvcjtcbiAgICB0aGlzLnJlZ2lzdHJ5ID0geyByb3V0ZXI6IHsgY29tcG9uZW50OiBSb3V0ZXIgfSwgLi4ub3B0aW9ucz8ucmVnaXN0cnkgfTtcbiAgfVxuXG4gIC8vIEFsbCBtb3VudCBwYXRocywgaW5jbHVkaW5nIGRldiBob3QgcmVwbGFjZW1lbnQsIGVudGVyIGhlcmUuIFRoZSBsZXhpY2FsXG4gIC8vIHBhcmVudCBjYW4gZGlmZmVyIGZyb20gdGhlIGFjdGl2ZSBzY29wZSB3aGVuIGEgbGF6eSBpbXBvcnQgcmVzb2x2ZXMuXG4gIHByaXZhdGUgcmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoXG4gICAgaW5zdGFuY2U6IENvbXBvbmVudCAmIHsgJHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfSxcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbGVtZW50OiBIVE1MRWxlbWVudCxcbiAgICBwYXJlbnQ/OiBTY29wZSxcbiAgICBzbG90cz86IFJlY29yZDxzdHJpbmcsIHVua25vd24+LFxuICAgIGJyYW5jaCA9IHRoaXMuYnJhbmNoXG4gICk6IHZvaWQge1xuICAgIGxldCByZW5kZXJpbmcgPSBmYWxzZSwgcGVuZGluZyA9IGZhbHNlO1xuICAgIC8vIEEgcGFnZSBtYXkgbW91bnQgZHVyaW5nIGEga2V5ZWQgcm93J3MgcmVuZGVyLiBPbmx5IGxleGljYWwgY2hpbGRyZW5cbiAgICAvLyBpbmhlcml0IHRoYXQgcm93J3MgYmxvY2tlcnMgYW5kIGl0cyBzeW5jaHJvbm91cyBtb3VudC5cbiAgICBjb25zdCBjcmVhdGVkSW4gPSBwYXJlbnQgJiYgc3luY01vdW50O1xuICAgIGNvbnN0IHJlbmRlciA9IChpbml0aWFsOiBib29sZWFuKSA9PiB1bnRyYWNrZWQoKCkgPT4gdGhpcy5yZW5kZXJJbih0aGlzLmludGVycHJldGVyLnNjb3BlLCBwYXJlbnQgJiYgYnJhbmNoLCAoKSA9PiB7XG4gICAgICBjb25zdCBzaWduYWwgPSBpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgICBpZiAocmVuZGVyaW5nKSB7XG4gICAgICAgIHBlbmRpbmcgPSB0cnVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICByZW5kZXJpbmcgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgZm9yIChsZXQgcGFzcyA9IDA7ICFzaWduYWw/LmFib3J0ZWQ7IHBhc3MrKykge1xuICAgICAgICAgIGlmIChwYXNzID09PSAxMDApIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIGNvbXBvbmVudCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgICAgICAgaWYgKCghaW5pdGlhbCB8fCBwYXNzKSAmJiAhY2xlYXIodGhpcywgZWxlbWVudCwgc2lnbmFsKSkgcmV0dXJuO1xuICAgICAgICAgIC8vIFJlcXVlc3RzIGZyb20gb25EZXN0cm95IGFyZSBzYXRpc2ZpZWQgYnkgdGhlIHJlbmRlciBhYm91dCB0byBydW4uXG4gICAgICAgICAgcGVuZGluZyA9IGZhbHNlO1xuICAgICAgICAgIGlmIChzbG90cykgaW5zdGFuY2UuJHNsb3RzID0gc2xvdHM7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluc3RhbmNlU2NvcGUoaW5zdGFuY2UsIHBhcmVudCk7XG4gICAgICAgICAgLy8gQSBzaWJsaW5nIGNhbiByZXF1ZXN0IHJlbmRlcigpIGR1cmluZyBzZXR1cC4gU2hhcmUgaXRzIG1vdW50XG4gICAgICAgICAgLy8gb25seSB3aGlsZSB0aGF0IG9yaWdpbmFsIHJlbmRlciBpcyBzdGlsbCBpbiBwcm9ncmVzcy5cbiAgICAgICAgICBjb25zdCBtb3VudCA9IGNyZWF0ZWRJbiAmJiBjcmVhdGVkSW4gPT09IHN5bmNNb3VudCA/IGNyZWF0ZWRJbiA6IHVuZGVmaW5lZDtcbiAgICAgICAgICBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGVsZW1lbnQpLCBtb3VudCk7XG4gICAgICAgICAgLy8gQSBsYXp5IG9yIG1hbnVhbCByZW5kZXIgY2FuIGNoYW5nZSB0aGUgdGV4dCBvZiBhbiBvcHRpb24uXG4gICAgICAgICAgaWYgKCFtb3VudCkgb3B0aW9uc0NoYW5nZWQoZWxlbWVudCk7XG4gICAgICAgICAgaWYgKGluaXRpYWwgJiYgIXBhc3MgJiYgIXNpZ25hbD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vbk1vdW50Py4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIGlmICghcGVuZGluZyAmJiAhc2lnbmFsPy5hYm9ydGVkICYmIHVwZGF0aW5nICE9PSBpbnN0YW5jZSkgb2JzZXJ2ZVJlc3VsdChpbnN0YW5jZS5vblJlbmRlcj8uKCksIGluc3RhbmNlKTtcbiAgICAgICAgICBpZiAoIXBlbmRpbmcpIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgaWYgKGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJJbnN0YW5jZSA9PT0gaW5zdGFuY2UpIHtcbiAgICAgICAgICAvLyBUaGUgY2FsbGVyIG93bnMgdGhlIGhvc3QuIEhvdCByZXBsYWNlbWVudCBjYW4gcmV1c2UgaXQgYWZ0ZXJcbiAgICAgICAgICAvLyBhIGZhaWxlZCBlZGl0OyBtYW51YWwgcmVuZGVyKCkgY2FuIHJldHJ5IHdpdGggdGhlIHNhbWUgaW5zdGFuY2UuXG4gICAgICAgICAgY2xlYXIodGhpcywgZWxlbWVudCwgdW5kZWZpbmVkLCBpbml0aWFsKTtcbiAgICAgICAgfVxuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHJlbmRlcmluZyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0pKTtcbiAgICBpbnN0YW5jZS4kcmVuZGVyID0gKCkgPT4gcmVuZGVyKGZhbHNlKTtcbiAgICByZW5kZXIodHJ1ZSk7XG4gIH1cblxuICBwdWJsaWMgcmVzb2x2ZU5vZGVzKHRhZzogc3RyaW5nKTogS05vZGUuS05vZGVbXSB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W3RhZ107XG4gICAgcmV0dXJuIGVudHJ5Lm5vZGVzID8/PSBwYXJzZUNvbXBvbmVudChlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MpO1xuICB9XG5cbiAgLy8gQSBuZWFyZXIgYWNjZXNzb3Igb3IgZmllbGQgbWFza3MgYW4gaW5oZXJpdGVkIG1ldGhvZCB3aXRob3V0IHJlYWRpbmcgaXQuXG4gIHByaXZhdGUgYmluZE1ldGhvZHMoZW50aXR5OiBhbnkpOiB2b2lkIHtcbiAgICBjb25zdCBzZWVuID0gbmV3IFNldChbXCJjb25zdHJ1Y3RvclwiXSk7XG4gICAgZm9yIChsZXQgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YoZW50aXR5KTsgcHJvdG8gJiYgcHJvdG8gIT09IE9iamVjdC5wcm90b3R5cGU7IHByb3RvID0gT2JqZWN0LmdldFByb3RvdHlwZU9mKHByb3RvKSkge1xuICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMocHJvdG8pKSB7XG4gICAgICAgIGlmIChzZWVuLmhhcyhrZXkpIHx8IGRlc2NyaXB0b3IoZW50aXR5LCBrZXkpKSBjb250aW51ZTtcbiAgICAgICAgc2Vlbi5hZGQoa2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSAhZGVzY3JpcHRvcihwcm90bywga2V5KT8uZ2V0ICYmIGVudGl0eVtrZXldO1xuICAgICAgICBpZiAodHlwZW9mIHZhbHVlID09PSBcImZ1bmN0aW9uXCIpIGVudGl0eVtrZXldID0gdmFsdWUuYmluZChlbnRpdHkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIENhcHR1cmUgc2NvcGUgYW5kIGJyYW5jaCBmb3IgcXVldWVkIGVmZmVjdHMgYW5kIGRpcmVjdCBrZXllZCByZWZyZXNoZXMuXG4gIC8vIFBhc3NpbmcgYSB0ZW1wbGF0ZSBub2RlIGluc3RhbGxzIGFuIGVmZmVjdCB3aXRoIHNvdXJjZSBkaWFnbm9zdGljcy5cbiAgcHJpdmF0ZSBiaW5kaW5nKG5vZGU6IEtOb2RlLktOb2RlIHwgdW5kZWZpbmVkLCBmbjogKCkgPT4gdm9pZCk6ICgpID0+IHZvaWQge1xuICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBtb3VudCA9IHN5bmNNb3VudDtcbiAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICBjb25zdCByZWZyZXNoID0gKCk6IHZvaWQgPT4ge1xuICAgICAgLy8gQSBob29rIGluIGFub3RoZXIgbW91bnQgbWF5IHdyaXRlIG9uZSBvZiBvdXIgc2lnbmFscy4gUHJlc2VydmVcbiAgICAgIC8vIHRoaXMgYmluZGluZydzIHF1ZXVlZCB1cGRhdGUgb3JkZXIgYW5kIGl0cyBvd24gZXJyb3IgaGFuZGxpbmcuXG4gICAgICBpZiAoc3luY01vdW50ICYmIHN5bmNNb3VudCAhPT0gbW91bnQpIHJldHVybiBpbk1vdW50KHJlZnJlc2gsIG51bGwpO1xuICAgICAgaWYgKG5vZGUgJiYgYnJhbmNoPy5ib3VuZGFyeS5ibG9ja2VyKSByZXR1cm4gcmV0YWluRGVwZW5kZW5jaWVzKCk7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBicmFuY2gsIGZuKTtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBlcnJvciA9IG5vZGUgPyBiaW5kaW5nRXJyb3IoY2F1c2UsIGluc3RhbmNlLCBub2RlLCB0aGlzLm1vZGUpIDogY2F1c2U7XG4gICAgICAgIGlmIChub2RlICYmIHN5bmNNb3VudCkgdGhyb3cgZXJyb3I7XG4gICAgICAgIGJpbmRpbmdGYWlsZWQoY2F1c2UpO1xuICAgICAgICB1bnRyYWNrZWQoKCkgPT4gaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKSk7XG4gICAgICB9XG4gICAgfTtcbiAgICBpZiAoIW5vZGUpIHJldHVybiByZWZyZXNoO1xuICAgIGNvbnN0IHN0b3AgPSBvYnNlcnZlKHJlZnJlc2gpO1xuICAgIHRyYWNrUm93QmluZGluZyhicmFuY2gsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgcHVibGljIHRyYW5zcGlsZShcbiAgICBub2RlczogS05vZGUuS05vZGVbXSxcbiAgICBlbnRpdHk6IGFueSxcbiAgICBjb250YWluZXI6IEVsZW1lbnRcbiAgKTogTm9kZSB7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGlmICghbW91bnQgfHwgIWNsZWFyKHRoaXMsIGNvbnRhaW5lcikpIHJldHVybiBjb250YWluZXI7XG4gICAgaWYgKGVudGl0eSAmJiB0eXBlb2YgZW50aXR5ID09PSBcIm9iamVjdFwiKSB0aGlzLmJpbmRNZXRob2RzKGVudGl0eSk7XG4gICAgY29uc3Qgc2NvcGUgPSBpbnN0YW5jZVNjb3BlKGVudGl0eSk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIHVuZGVmaW5lZCwgKCkgPT4gaW5Nb3VudCgoKSA9PiB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGVzLCBjb250YWluZXIsIG1vdW50KSwgbW91bnQpKTtcbiAgICAgIG9wdGlvbnNDaGFuZ2VkKGNvbnRhaW5lcik7XG4gICAgICByZXR1cm4gY29udGFpbmVyO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBpZiAobW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCkgY2xlYXIodGhpcywgY29udGFpbmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIC8vIEtlZXAgdGhlIHB1YmxpYyBET00gdmlzaXRvciBzaWduYXR1cmVzLiBJbnRlcm5hbCB2aXNpdHMgY2FuIGFsc29cbiAgLy8gdGFyZ2V0IHRoZSBjb21tZW50IHJhbmdlIG9mIGEgc3RydWN0dXJhbCBkaXJlY3RpdmUuXG4gIHB1YmxpYyB2aXNpdEVsZW1lbnRLTm9kZShub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ/OiBOb2RlKTogdm9pZDtcbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlRWxlbWVudChub2RlLCBwYXJlbnQpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VGV4dEtOb2RlKG5vZGU6IEtOb2RlLlRleHQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgY29uc3QgZHluYW1pYyA9IG5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKTtcbiAgICBpZiAoZGlzcG9zZWQocGFyZW50KSkgcmV0dXJuO1xuICAgIGNvbnN0IHRleHQ6IFRleHQgJiBCb3VuZE5vZGUgPSBkb2N1bWVudC5jcmVhdGVUZXh0Tm9kZShkeW5hbWljID8gXCJcIiA6IG5vZGUudmFsdWUpO1xuICAgIGFwcGVuZChwYXJlbnQsIHRleHQpO1xuICAgIGlmICghZHluYW1pYyB8fCB0ZXh0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSByZXR1cm47XG4gICAgdGhpcy5iaW5kVGV4dChub2RlLCB0ZXh0KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFRleHQobm9kZTogS05vZGUuVGV4dCwgdGV4dDogVGV4dCAmIEJvdW5kTm9kZSkge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgY29uc3QgbmV3VmFsdWUgPSB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlKTtcbiAgICAgIGNvbnN0IGluc3RhbmNlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAvLyBTdHJ1Y3R1cmFsIHJlZnJlc2ggbXVzdCByZS1yZWFkIG11dGFibGUgcm93cywgYnV0IHVuY2hhbmdlZCB0ZXh0XG4gICAgICAvLyBuZWVkcyBubyBuZXcgY29tbWl0LiBBbHdheXMgc3VwZXJzZWRlIGFuIGVhcmxpZXIgcGVuZGluZyB3cml0ZS5cbiAgICAgIGlmICh1cGRhdGluZyAmJiB1cGRhdGluZyA9PT0gaW5zdGFuY2UgJiYgdGV4dC5kYXRhID09PSBuZXdWYWx1ZSAmJiAhaXNQZW5kaW5nKGluc3RhbmNlLCB0ZXh0KSkgcmV0dXJuO1xuICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgaWYgKHRleHQuJGthc3BlckVmZmVjdHMgIT09IG51bGwgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyICYmIHRleHQuZGF0YSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgICAgICB0ZXh0LmRhdGEgPSBuZXdWYWx1ZTtcbiAgICAgICAgICBvcHRpb25zQ2hhbmdlZCh0ZXh0LnBhcmVudE5vZGUsIGluc3RhbmNlKTtcbiAgICAgICAgfVxuICAgICAgfSwgdGV4dCk7XG4gICAgfSk7XG4gICAgLy8gVGV4dCBjYW5ub3QgaGF2ZSBuYW1lZCBmb3JtIGNvbnRyb2xzIGFuZCBvd25zIG9ubHkgdGhpcyBiaW5kaW5nLlxuICAgIC8vIEV2YWx1YXRpb24gaXRzZWxmIGNhbiB1bm1vdW50IHRoZSB0ZXh0IGJlZm9yZSB0aGUgZGlzcG9zZXIgaXMgcmVhZHkuXG4gICAgaWYgKHRleHQuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHN0b3AoKTtcbiAgICBlbHNlIHRleHQuJGthc3BlckVmZmVjdHMgPSBbc3RvcF07XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBdHRyaWJ1dGVLTm9kZShub2RlOiBLTm9kZS5BdHRyaWJ1dGUsIHBhcmVudD86IE5vZGUpOiB2b2lkIHtcbiAgICBpZiAoIXBhcmVudCkgcmV0dXJuO1xuICAgIGNvbnN0IGVsZW1lbnQgPSBwYXJlbnQgYXMgRWxlbWVudDtcbiAgICBpZiAoIW5vZGUudmFsdWUuaW5jbHVkZXMoXCJ7e1wiKSkge1xuICAgICAgZWxlbWVudC5zZXRBdHRyaWJ1dGUobm9kZS5uYW1lLCBub2RlLnZhbHVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgLy8gQXR0cmlidXRlcyBjYW4gYmUgcmVwbGFjZWQgaW5kZXBlbmRlbnRseSBvZiB0aGVpciBlbGVtZW50LlxuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhub2RlLCAoKSA9PiB7XG4gICAgICBFbGVtZW50LnByb3RvdHlwZS5zZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBub2RlLm5hbWUsIHRoaXMuaW50ZXJwcmV0ZXIucmVuZGVyKG5vZGUpKTtcbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidmFsdWVcIikgdmFsdWVDaGFuZ2VkKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICB9KSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDb21tZW50S05vZGUoX25vZGU6IEtOb2RlLkNvbW1lbnQsIF9wYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgLy8gdGVtcGxhdGUgY29tbWVudHMgYXJlIHN0cmlwcGVkIGZyb20gRE9NIG91dHB1dFxuICB9XG5cbiAgLy8gU2xvdCBjb250ZW50cyBoYXZlIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlIGJ1dCBiZWxvbmcgdG8gdGhlIGJyYW5jaFxuICAvLyB0aGF0IHJlbmRlcmVkIHRoZW0uIENhcnJ5IGJvdGggdGhyb3VnaCBuZXN0ZWQgc3RydWN0dXJhbCB1cGRhdGVzLlxuICBwcml2YXRlIHJlbmRlckluPFQ+KHNjb3BlOiBTY29wZSwgYnJhbmNoOiBSZXVzZU93bmVyIHwgdW5kZWZpbmVkLCByZW5kZXI6ICgpID0+IFQpOiBUIHtcbiAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgY29uc3QgZW5jbG9zaW5nID0gdGhpcy5icmFuY2g7XG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHNjb3BlO1xuICAgIHRoaXMuYnJhbmNoID0gYnJhbmNoO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gcmVuZGVyKCk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuYnJhbmNoID0gZW5jbG9zaW5nO1xuICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHByZXZpb3VzO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZG9JZihleHByZXNzaW9uczogSWZFbHNlTm9kZVtdLCBwYXJlbnQ6IFJlbmRlclBhcmVudCk6IHZvaWQge1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJpZlwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBsZXQgYWN0aXZlOiBCcmFuY2ggfCB1bmRlZmluZWQ7XG5cbiAgICBib3VuZGFyeS50cmFjayh0aGlzLmJpbmRpbmcoZXhwcmVzc2lvbnNbMF1bMV0sICgpID0+IHtcbiAgICAgIGNvbnN0IHBhcmVudCA9IG5ldyBTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgIGxldCBzY29wZSA9IHBhcmVudDtcbiAgICAgIGxldCBtYXRjaDogSWZFbHNlTm9kZSB8IHVuZGVmaW5lZDtcbiAgICAgIGxldCBzb3VyY2U6IEtOb2RlLkF0dHJpYnV0ZTtcbiAgICAgIHRyeSB7XG4gICAgICAgIC8vIEFsdGVybmF0ZSBkZWNsYXJhdGlvbnMgYXJlIGxvY2FsIHRvIHRoZWlyIG93biBjb25kaXRpb24gYW5kIGJvZHkuXG4gICAgICAgIG1hdGNoID0gZXhwcmVzc2lvbnMuZmluZCgoWywgYXR0ciwgbG9jYWxdKSA9PiB7XG4gICAgICAgICAgc2NvcGUgPSBsb2NhbCA/IG5ldyBMb2NhbFNjb3BlKHBhcmVudCkgOiBwYXJlbnQ7XG4gICAgICAgICAgaWYgKGxvY2FsKSB7XG4gICAgICAgICAgICBzb3VyY2UgPSBsb2NhbDtcbiAgICAgICAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShsb2NhbC52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzb3VyY2UgPSBhdHRyO1xuICAgICAgICAgIHJldHVybiBhdHRyLm5hbWUgPT09IFwiQGVsc2VcIiB8fCB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICB9KTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIC8vIEEgZmFpbGVkIGJyYW5jaCBtdXN0IG5vdCBsZWF2ZSBjb250cm9scyBib3VuZCB0byBhIHByZXZpb3VzIGl0ZW0uXG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgICAgdGhyb3cgYmluZGluZ0Vycm9yKGVycm9yLCBib3VuZGFyeS5vd25lciwgc291cmNlLCB0aGlzLm1vZGUpO1xuICAgICAgfVxuICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgY29uc3QgZmlyc3QgPSBib3VuZGFyeS5zdGFydC5uZXh0U2libGluZztcbiAgICAgICAgaWYgKGFjdGl2ZSAmJiBhY3RpdmUubWF0Y2ggPT09IG1hdGNoICYmICFhY3RpdmUuZmFpbGVkKSB7XG4gICAgICAgICAgLy8gUmVmcmVzaCBjb25kaXRpb24gYXNzaWdubWVudHMgd2l0aG91dCBsb3NpbmcgdGhlIG1vdW50ZWQgcmVmZXJlbmNlLlxuICAgICAgICAgIHNjb3BlLnNldChcIiRyZWZcIiwgYWN0aXZlLnNjb3BlLnZhbHVlcy4kcmVmKTtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUucGFyZW50ID0gc2NvcGUucGFyZW50O1xuICAgICAgICAgIGFjdGl2ZS5zY29wZS5pbml0KHNjb3BlLnZhbHVlcyk7XG4gICAgICAgICAgcmVmcmVzaENoaWxkcmVuKGZpcnN0LCBib3VuZGFyeS5lbmQpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBhY3RpdmUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIGlmICghbWF0Y2ggfHwgYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgYnJhbmNoID0geyBtYXRjaDogbWF0Y2gsIHNjb3BlOiBzY29wZSwgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgYnJhbmNoLCAoKSA9PiBtYXRjaFswXS5hY2NlcHQodGhpcywgYm91bmRhcnkpKTtcbiAgICAgICAgICBpZiAoc2NvcGUua2V5ZWQpIGFjdGl2ZSA9IGJyYW5jaDtcbiAgICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgICAvLyBBIGZyYWdtZW50IG1heSBhbHJlYWR5IGhhdmUgbW91bnRlZCBzaWJsaW5ncyBiZWZvcmUgYSBjaGlsZCBmYWlsZWQuXG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkb0VhY2goZWFjaDogS05vZGUuQXR0cmlidXRlLCBub2RlOiBLTm9kZS5FbGVtZW50LCBwYXJlbnQ6IFJlbmRlclBhcmVudCwga2V5QXR0cj86IEtOb2RlLkF0dHJpYnV0ZSkge1xuICAgIGNvbnN0IG9yaWdpbmFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGJvdW5kYXJ5ID0gbmV3IEJvdW5kYXJ5KHBhcmVudCwgXCJlYWNoXCIsIHRoaXMuYnJhbmNoPy5ib3VuZGFyeSwgb3JpZ2luYWxTY29wZS5nZXQoXCIkaW5zdGFuY2VcIikpO1xuICAgIGNvbnN0IG1vdW50ZWQgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgUm93PigpO1xuXG4gICAgY29uc3QgYnJhbmNoID0geyBib3VuZGFyeTogYm91bmRhcnkgfTtcblxuICAgIGJvdW5kYXJ5LnRyYWNrKHRoaXMuYmluZGluZyhlYWNoLCAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBbbmFtZSwgaW5kZXhLZXksIGl0ZXJhYmxlXSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShlYWNoLnZhbHVlLCBvcmlnaW5hbFNjb3BlLCBcImVhY2hcIik7XG4gICAgICAgIC8vIEJvdGggaXRlcmF0b3JzIGFuZCBrZXlzIG1heSByZWFkIHNpZ25hbHMuIFJlc29sdmUgdGhlbSB1bmRlclxuICAgICAgICAvLyB0aGUgbG9vcCBlZmZlY3QgYmVmb3JlIHNjaGVkdWxpbmcgYW55IERPTSBjaGFuZ2VzLlxuICAgICAgICBjb25zdCBwZW5kaW5nID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFNjb3BlPigpO1xuICAgICAgICBjb25zdCBpdGVtczogdW5rbm93bltdID0gW107XG4gICAgICAgIGxldCBpbmRleCA9IDA7XG4gICAgICAgIGNvbnN0IHJvd1Njb3BlID0gKGl0ZW06IHVua25vd24pID0+IHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IG5ldyBMb2NhbFNjb3BlKG9yaWdpbmFsU2NvcGUsIHVuZGVmaW5lZCwgISFrZXlBdHRyKTtcbiAgICAgICAgICBzY29wZS5zZXQobmFtZSwgaXRlbSk7XG4gICAgICAgICAgaWYgKGluZGV4S2V5KSBzY29wZS5zZXQoaW5kZXhLZXksIGluZGV4KyspO1xuICAgICAgICAgIHJldHVybiBzY29wZTtcbiAgICAgICAgfTtcbiAgICAgICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZXJhYmxlKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgaWYgKGtleUF0dHIpIHtcbiAgICAgICAgICAgIGNvbnN0IHNjb3BlID0gcm93U2NvcGUoaXRlbSk7XG4gICAgICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoa2V5QXR0ci52YWx1ZSwgc2NvcGUpO1xuICAgICAgICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIHBlbmRpbmcuaGFzKGtleSkpIHtcbiAgICAgICAgICAgICAgY29uc29sZS53YXJuKGBbS2FzcGVyXSBEdXBsaWNhdGUga2V5IGRldGVjdGVkIGluIEBlYWNoOiBcIiR7a2V5fVwiLiBVc2UgdW5pcXVlIGtleXMuYCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBwZW5kaW5nLnNldChrZXksIHNjb3BlKTtcbiAgICAgICAgICB9IGVsc2UgaXRlbXMucHVzaChpdGVtKTtcbiAgICAgICAgfVxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIC8vIEJ1aWxkIG9uY2Ugb24gZGVtYW5kLiBQdXJlIHJlb3JkZXJzIG5lZWQgbm8gdGVtcGxhdGUsIGFuZCBlZGl0c1xuICAgICAgICAgIC8vIHRvIHB1YmxpYyBub2RlcyBiZXR3ZWVuIGxpc3QgdXBkYXRlcyBtdXN0IGFmZmVjdCBuZXcgcm93cy5cbiAgICAgICAgICBsZXQgdGVtcGxhdGU6IFJldHVyblR5cGU8dHlwZW9mIHJvd1RlbXBsYXRlPiB8IG51bGw7XG4gICAgICAgICAgY29uc3QgcmVuZGVyID0gKHNjb3BlOiBTY29wZSwgdGFyZ2V0OiBCb3VuZGFyeSwgb3duZXIgPSBicmFuY2gpID0+XG4gICAgICAgICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBvd25lciwgKCkgPT4ge1xuICAgICAgICAgICAgICBpZiAodGVtcGxhdGUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgICAgICAgICAgIGNvbnN0IHJlcGVhdGVkID0gKHBlbmRpbmc/LnNpemUgPz8gaXRlbXMubGVuZ3RoKSA+IDE7XG4gICAgICAgICAgICAgICAgdGVtcGxhdGUgPSByZXBlYXRlZCAmJiAhc2VsZWN0aW9uLmhhcyhib3VuZGFyeS5wYXJlbnQpICYmIHRoaXMuY29uc3RydWN0b3IgPT09IFRyYW5zcGlsZXJcbiAgICAgICAgICAgICAgICAgID8gcm93VGVtcGxhdGUobm9kZSwgdGhpcywgdGhpcy5pbnRlcnByZXRlciwgdGhpcy5iaW5kVGV4dC5iaW5kKHRoaXMpLCBib3VuZGFyeS5vd25lcj8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsKVxuICAgICAgICAgICAgICAgICAgOiBudWxsO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIHJldHVybiB0ZW1wbGF0ZSA/IHRlbXBsYXRlKHRhcmdldCkgOiB0aGlzLmNyZWF0ZUVsZW1lbnQobm9kZSwgdGFyZ2V0KTtcbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgIGlmIChwZW5kaW5nKSByZXR1cm4gcmVjb25jaWxlKGJvdW5kYXJ5LCBtb3VudGVkLCBwZW5kaW5nLCBub2RlLm5hbWUgPT09IFwidm9pZFwiIHx8IG5vZGUubmFtZSA9PT0gXCJzbG90XCIsIHJlbmRlcik7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlbXMpIHtcbiAgICAgICAgICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgYnJlYWs7XG4gICAgICAgICAgICByZW5kZXIocm93U2NvcGUoaXRlbSksIGJvdW5kYXJ5KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnksICgpID0+IHtcbiAgICAgICAgICBtb3VudGVkPy5jbGVhcigpO1xuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgIH1cbiAgICB9KSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNpYmxpbmdzKG5vZGVzOiBLTm9kZS5LTm9kZTxSZW5kZXJQYXJlbnQ+W10sIHBhcmVudD86IFJlbmRlclBhcmVudCwgbW91bnQgPSBtb3VudHMuZ2V0KHBhcmVudCkpOiB2b2lkIHtcbiAgICBsZXQgY3VycmVudCA9IDA7XG4gICAgY29uc3QgaW5pdGlhbFNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcblxuICAgIGNvbnN0IG93bmVyID0gaW5pdGlhbFNjb3BlLmdldChcIiRpbnN0YW5jZVwiKT8uJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsO1xuICAgIHdoaWxlIChjdXJyZW50IDwgbm9kZXMubGVuZ3RoICYmICFvd25lcj8uYWJvcnRlZCkge1xuICAgICAgaWYgKGRpc3Bvc2VkKHBhcmVudCwgbW91bnQpKSBicmVhaztcbiAgICAgIGNvbnN0IG5vZGUgPSBub2Rlc1tjdXJyZW50KytdO1xuICAgICAgaWYgKG5vZGUudHlwZSA9PT0gXCJlbGVtZW50XCIpIHtcbiAgICAgICAgY29uc3QgZWwgPSBub2RlIGFzIEtOb2RlLkVsZW1lbnQ7XG5cbiAgICAgICAgY29uc3QgYXR0cnMgPSBiaW5kaW5ncyhlbCwgdGhpcyk7XG4gICAgICAgIGNvbnN0IGF0dHIgPSBhdHRycy5zdHJ1Y3R1cmVzWzBdO1xuICAgICAgICBpZiAoYXR0ciB8fCBhdHRycy5kaXJlY3RpdmVzW1wiQGxldFwiXSkgdXNlRE9NUmVmcmVzaCh0aGlzLmJyYW5jaCk7XG4gICAgICAgIGlmIChhdHRyPy5uYW1lLnN0YXJ0c1dpdGgoXCJAZWxzZVwiKSkge1xuICAgICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwsIHsgbmFtZTogYXR0ci5uYW1lLnNsaWNlKDEpIH0sIGVsLm5hbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQGxldCBhcHBsaWVzIHRvIHRoaXMgZWxlbWVudCBhbmQgbGF0ZXIgc2libGluZ3MuXG4gICAgICAgIGNvbnN0ICRsZXQgPSBhdHRycy5kaXJlY3RpdmVzW1wiQGxldFwiXTtcbiAgICAgICAgaWYgKCRsZXQpIHtcbiAgICAgICAgICBjb25zdCBzY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBuZXcgTG9jYWxTY29wZSh0aGlzLmludGVycHJldGVyLnNjb3BlKTtcbiAgICAgICAgICBpZiAoaW5pdGlhbFNjb3BlLmtleWVkKSB7XG4gICAgICAgICAgICAvLyBBIGRlY2xhcmF0aW9uIGNhbiBwcmVjZWRlIGEgZnJhZ21lbnQgb3IgYW4gZW1wdHkgY29uZGl0aW9uYWwuXG4gICAgICAgICAgICAvLyBLZWVwIGl0cyByZWZyZXNoIGluIGRvY3VtZW50IG9yZGVyIGJlZm9yZSBhbnkgZGVwZW5kZW50IGJpbmRpbmcuXG4gICAgICAgICAgICBjb25zdCBtYXJrZXI6IEJvdW5kTm9kZSA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoXCJsZXRcIik7XG4gICAgICAgICAgICBtYXJrZXIuJGthc3BlclJlZnJlc2ggPSB0aGlzLmJpbmRpbmcodW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICAgICAgICAgIGNvbnN0IG9sZCA9IHNjb3BlLnZhbHVlcztcbiAgICAgICAgICAgICAgc2NvcGUuaW5pdCgpO1xuICAgICAgICAgICAgICB0cnkgeyB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoJGxldC52YWx1ZSk7IH1cbiAgICAgICAgICAgICAgZmluYWxseSB7XG4gICAgICAgICAgICAgICAgLy8gQSBmYWlsZWQgaW5pdGlhbGl6ZXIgbXVzdCBub3QgZXhwb3NlIGEgc2FtZS1uYW1lZCBwYXJlbnRcbiAgICAgICAgICAgICAgICAvLyBiaW5kaW5nIHRvIGFuIGlucHV0LiBQcmVzZXJ2ZSB0aGUgZWxlbWVudCdzIG93biByZWZlcmVuY2UuXG4gICAgICAgICAgICAgICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob2xkKSkge1xuICAgICAgICAgICAgICAgICAgaWYgKCEoa2V5IGluIHNjb3BlLnZhbHVlcykpIHNjb3BlLnNldChrZXksIGtleSA9PT0gXCIkcmVmXCIgPyBvbGRba2V5XSA6IHVuZGVmaW5lZCk7XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgbWFya2VyLCBtb3VudCkpIGJyZWFrO1xuICAgICAgICAgICAgdW50cmFja2VkKCgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKSk7XG4gICAgICAgICAgfSBlbHNlIHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChhdHRyPy5uYW1lID09PSBcIkBlYWNoXCIpIHtcbiAgICAgICAgICB0aGlzLmRvRWFjaChhdHRyLCBlbCwgcGFyZW50LCBhdHRycy5kaXJlY3RpdmVzW1wiQGtleVwiXSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGF0dHIpIHtcbiAgICAgICAgICBjb25zdCBleHByZXNzaW9uczogSWZFbHNlTm9kZVtdID0gW1tlbCwgYXR0cl1dO1xuICAgICAgICAgIHdoaWxlIChub2Rlc1tjdXJyZW50XT8udHlwZSA9PT0gXCJlbGVtZW50XCIpIHtcbiAgICAgICAgICAgIGNvbnN0IG5leHQgPSBub2Rlc1tjdXJyZW50XSBhcyBLTm9kZS5FbGVtZW50O1xuICAgICAgICAgICAgY29uc3QgcGxhbiA9IGJpbmRpbmdzKG5leHQsIHRoaXMpO1xuICAgICAgICAgICAgY29uc3QgYnJhbmNoID0gcGxhbi5zdHJ1Y3R1cmVzWzBdO1xuICAgICAgICAgICAgaWYgKCFicmFuY2g/Lm5hbWUuc3RhcnRzV2l0aChcIkBlbHNlXCIpKSBicmVhaztcbiAgICAgICAgICAgIGV4cHJlc3Npb25zLnB1c2goW25leHQsIGJyYW5jaCwgcGxhbi5kaXJlY3RpdmVzW1wiQGxldFwiXV0pO1xuICAgICAgICAgICAgY3VycmVudCsrO1xuICAgICAgICAgICAgaWYgKGJyYW5jaC5uYW1lID09PSBcIkBlbHNlXCIpIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmRvSWYoZXhwcmVzc2lvbnMsIHBhcmVudCk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYWNjZXB0KHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IGluaXRpYWxTY29wZTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5zdGFuY2UoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBob3N0OiBOb2RlLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikge1xuICAgIC8vIEZpZWxkIGluaXRpYWxpemVycyBjYW4gc3Vic2NyaWJlIGJlZm9yZSB0aGUgY29uc3RydWN0b3IgcmV0dXJucy5cbiAgICBjb25zdCBvd25lciA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgaW5zdGFuY2UgPSB1bnRyYWNrZWQoKCkgPT4gbmV3IENsYXNzKHtcbiAgICAgICAgYXJnczogYXJncywgcmVmOiBob3N0LCB0cmFuc3BpbGVyOiB0aGlzLCAkYWJvcnRDb250cm9sbGVyOiBvd25lcixcbiAgICAgIH0pKTtcbiAgICAgIHRoaXMuYmluZE1ldGhvZHMoaW5zdGFuY2UpO1xuICAgICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihob3N0KTtcbiAgICAgIGJpbmRpbmdzLiRrYXNwZXJJbnN0YW5jZSA9IGluc3RhbmNlO1xuICAgICAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGFib3J0T3duZXIob3duZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVFbGVtZW50KG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IFJlbmRlclBhcmVudCk6IE5vZGUgfCB1bmRlZmluZWQge1xuICAgIGxldCBlbGVtZW50OiBIVE1MRWxlbWVudDtcbiAgICBjb25zdCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KTtcbiAgICBjb25zdCByZXN0b3JlU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKG5vZGUpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIgfHwgYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdIHx8IG5vZGUubmFtZS5pbmNsdWRlcyhcIi1cIikpIHVzZURPTVJlZnJlc2godGhpcy5icmFuY2gpO1xuICAgICAgaWYgKG5vZGUubmFtZSA9PT0gXCJzbG90XCIpIHtcbiAgICAgICAgLy8gUHJvamVjdCBpbiB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZS4gVGhlIHNhbWUgZmluYWxseSBibG9ja1xuICAgICAgICAvLyByZXN0b3JlcyBvdXIgc2NvcGUgZm9yIHNsb3RzLCBlbGVtZW50cyBhbmQgY29tcG9uZW50cy5cbiAgICAgICAgY29uc3QgbmFtZSA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbmFtZVwiXT8udmFsdWUgPz8gXCJkZWZhdWx0XCI7XG4gICAgICAgIGNvbnN0IHNsb3QgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJHNsb3RzXCIpPy5bbmFtZV07XG4gICAgICAgIGlmIChzbG90KSB7XG4gICAgICAgICAgdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IHJlc3RvcmVTY29wZS5jYWxsZXIgPz8gcmVzdG9yZVNjb3BlO1xuICAgICAgICAgIHRoaXMuY3JlYXRlU2libGluZ3Moc2xvdCwgcGFyZW50KTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuXG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZvaWRcIikge1xuICAgICAgICBpZiAoIW5vZGUuc2VsZikgdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlLmNoaWxkcmVuLCBwYXJlbnQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGVsZW1lbnQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KG5vZGUubmFtZSk7XG4gICAgICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50IHx8IHNlbGVjdGlvbi5oYXMocGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnkgPyBwYXJlbnQucGFyZW50IDogcGFyZW50KSkge1xuICAgICAgICBzZWxlY3Rpb24uYWRkKGVsZW1lbnQpO1xuICAgICAgfVxuICAgICAgcmVzdG9yZVNjb3BlLnNldChcIiRyZWZcIiwgZWxlbWVudCk7XG5cbiAgICAgIC8vIENvbXBhcmUgYWdhaW5zdCBhbiBlbXB0eSByZWdpc3RyeSB3aXRob3V0IHJlYWRpbmcgYSBsYXp5IGNvbXBvbmVudCBnZXR0ZXIuXG4gICAgICBjb25zdCBjYW5kaWRhdGUgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICBpZiAoY2FuZGlkYXRlICYmIGNhbmRpZGF0ZSAhPT0gKHt9IGFzIENvbXBvbmVudFJlZ2lzdHJ5KVtub2RlLm5hbWVdKSB7XG4gICAgICAgIHVzZURPTVJlZnJlc2godGhpcy5icmFuY2gpO1xuICAgICAgICBjb25zdCBhcmdzQXR0ciA9IGF0dHJzLmFyZ3M7XG4gICAgICAgIGNvbnN0IGFyZ3MgPSB1bnRyYWNrZWQoKCkgPT4gdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7XG4gICAgICAgIGNvbnN0IHNsb3RzID0gY2FwdHVyZVNsb3RzKG5vZGUuY2hpbGRyZW4pO1xuXG4gICAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgICAgaWYgKGFyZ3NBdHRyLmxlbmd0aCAmJiByZXN0b3JlU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICBrZXllZEFyZ3Muc2V0KGFyZ3MsIGZhbHNlKTtcbiAgICAgICAgICBiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuYmluZGluZyh1bmRlZmluZWQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7IE9iamVjdC5hc3NpZ24oYXJncywgdGhpcy5jcmVhdGVDb21wb25lbnRBcmdzKGFyZ3NBdHRyKSk7IH1cbiAgICAgICAgICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgICAgICAgICAvLyBLZWVwIHRoZSBob3N0IGluIHRoZSBsaXN0IHVudGlsIHJldHJ5LCBidXQgcmV0aXJlIGNvbnRyb2xzXG4gICAgICAgICAgICAgIC8vIGFuZCBoYW5kbGVycyBiZWZvcmUgdGhleSBjYW4gd3JpdGUgdG8gdGhlIHByZXZpb3VzIHJlY29yZC5cbiAgICAgICAgICAgICAgaWYgKHRoaXMuYnJhbmNoKSB0aGlzLmJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgICAgICAgICAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICAgICAgICAgICAgcmVwbGFjZUNoaWxkcmVuKGVsZW1lbnQpO1xuICAgICAgICAgICAgICB0aHJvdyBlcnJvcjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5yZWdpc3RyeVtub2RlLm5hbWVdO1xuICAgICAgICBpZiAoZW50cnk/LmxhenkpIHtcbiAgICAgICAgICBjb25zdCBicmFuY2ggPSB0aGlzLmJyYW5jaDtcbiAgICAgICAgICBtb3VudExhenkodGhpcywgZWxlbWVudCwgZW50cnksIHJlc3RvcmVTY29wZSwgYnJhbmNoLCAoY2xzLCBmYWxsYmFjaywgYXR0YWNoZWQpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IG5vZGVzID0gZmFsbGJhY2sgPyBwYXJzZUNvbXBvbmVudChjbHMpIDogZW50cnkubm9kZXM7XG4gICAgICAgICAgICBjb25zdCBvd25lciA9IGZhbGxiYWNrICYmIGJyYW5jaCA/IHsgYm91bmRhcnk6IGJyYW5jaC5ib3VuZGFyeSB9IDogYnJhbmNoO1xuICAgICAgICAgICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKGNscywgZWxlbWVudCwgZmFsbGJhY2sgPyB7fSA6IGFyZ3MpO1xuICAgICAgICAgICAgaWYgKGF0dGFjaGVkKCkpIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzLCBvd25lcik7XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZW50cnk/LmNvbXBvbmVudCkge1xuICAgICAgICAgIGNvbnN0IGNvbXBvbmVudCA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoZW50cnkuY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzLCBlbGVtZW50LCBhcmdzKTtcbiAgICAgICAgICBpZiAobm9kZS5uYW1lID09PSBcInJvdXRlclwiICYmIGNvbXBvbmVudCBpbnN0YW5jZW9mIFJvdXRlcikge1xuICAgICAgICAgICAgY29uc3Qgcm91dGVTY29wZSA9IG5ldyBTY29wZShyZXN0b3JlU2NvcGUsIGNvbXBvbmVudCk7XG4gICAgICAgICAgICBjb21wb25lbnQuc2V0Um91dGVzKHRoaXMuZXh0cmFjdFJvdXRlcyhub2RlLmNoaWxkcmVuLCB1bmRlZmluZWQsIHJvdXRlU2NvcGUpKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGNvbXBvbmVudCwgdGhpcy5yZXNvbHZlTm9kZXMobm9kZS5uYW1lKSwgZWxlbWVudCwgcmVzdG9yZVNjb3BlLCBzbG90cyk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgICB9XG5cbiAgICAgIGZvciAoY29uc3QgbGlzdGVuIG9mIGF0dHJzLmV2ZW50cykgbGlzdGVuKGVsZW1lbnQsIHRoaXMuaW50ZXJwcmV0ZXIsIHRoaXMpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnBsYWluKSBhdHRyLmFjY2VwdCh0aGlzLCBlbGVtZW50KTtcbiAgICAgIGZvciAoY29uc3QgYXR0ciBvZiBhdHRycy5zaG9ydGhhbmQpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICAgICAgY29uc3Qgd3JpdGUgPSBhdHRyaWJ1dGVXcml0ZXIoZWxlbWVudCwgYXR0ci5uYW1lLnNsaWNlKDEpLCBpbnN0YW5jZSk7XG4gICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsIHRoaXMuYmluZGluZyhhdHRyLCAoKSA9PiB7XG4gICAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSk7XG4gICAgICAgICAgcXVldWVVcGRhdGUoaW5zdGFuY2UsICgpID0+IHtcbiAgICAgICAgICAgIGlmICghZGlzcG9zZWQoZWxlbWVudCkgJiYgIWJvdW5kYXJ5Py5ibG9ja2VyKSB3cml0ZSh2YWx1ZSk7XG4gICAgICAgICAgfSwgd3JpdGUpO1xuICAgICAgICB9KSk7XG4gICAgICB9XG5cbiAgICAgIGlmICghaW5zZXJ0KHBhcmVudCwgZWxlbWVudCwgbW91bnQpKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHJlZkF0dHIgPSBhdHRycy5kaXJlY3RpdmVzW1wiQHJlZlwiXTtcbiAgICAgIGlmIChyZWZBdHRyKSB7XG4gICAgICAgIGNvbnN0IHByb3BOYW1lID0gcmVmQXR0ci52YWx1ZS50cmltKCk7XG4gICAgICAgIGNvbnN0IGluc3RhbmNlID0gcmVzdG9yZVNjb3BlLmdldChcIiRpbnN0YW5jZVwiKTtcbiAgICAgICAgaWYgKGluc3RhbmNlKSB7XG4gICAgICAgICAgaW5zdGFuY2VbcHJvcE5hbWVdID0gZWxlbWVudDtcbiAgICAgICAgICB0cmFja0VmZmVjdChlbGVtZW50LCAoKSA9PiB7XG4gICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICBpZiAoaW5zdGFuY2VbcHJvcE5hbWVdID09PSBlbGVtZW50KSBpbnN0YW5jZVtwcm9wTmFtZV0gPSB1bmRlZmluZWQ7XG4gICAgICAgICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAgICAgICBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJlc3RvcmVTY29wZS5zZXQocHJvcE5hbWUsIGVsZW1lbnQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIGVsZW1lbnQpO1xuICAgICAgY29uc3QgYmluZGluZyA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAYmluZFwiXTtcbiAgICAgIGlmIChiaW5kaW5nKSB7XG4gICAgICAgIGJpbmRDb250cm9sKGVsZW1lbnQsICgpID0+IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShiaW5kaW5nLnZhbHVlLCB1bmRlZmluZWQsIFwicmVmZXJlbmNlXCIpLCBmbiA9PiB0aGlzLmJpbmRpbmcoYmluZGluZywgZm4pKTtcbiAgICAgIH0gZWxzZSBzeW5jQ29udHJvbChlbGVtZW50KTtcbiAgICAgIHJldHVybiBlbGVtZW50O1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIEF0dHJpYnV0ZSBiaW5kaW5ncyBtYXkgYWxyZWFkeSBleGlzdCBiZWZvcmUgdGhlIGVsZW1lbnQgaXMgaW5zZXJ0ZWQuXG4gICAgICBpZiAoZWxlbWVudCkgcmVtb3ZlTm9kZShlbGVtZW50KTtcbiAgICAgIHRocm93IGVsZW1lbnRFcnJvcihlLCBub2RlLm5hbWUpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29tcG9uZW50QXJncyhhcmdzOiBLTm9kZS5BdHRyaWJ1dGVbXSk6IFJlY29yZDxzdHJpbmcsIGFueT4ge1xuICAgIGNvbnN0IHJlc3VsdDogUmVjb3JkPHN0cmluZywgYW55PiA9IHt9O1xuICAgIGZvciAoY29uc3QgYXJnIG9mIGFyZ3MpIHtcbiAgICAgIGNvbnN0IGtleSA9IGFyZy5uYW1lLnNwbGl0KFwiOlwiKVsxXTtcbiAgICAgIGlmICh0aGlzLm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIiAmJiAvXm9uL2kudGVzdChrZXkpICYmXG4gICAgICAgICAgL15cXHMqW1xcdyQuXStcXHMqXFwoLipcXClcXHMqJC8udGVzdChhcmcudmFsdWUpICYmICFhcmcudmFsdWUuaW5jbHVkZXMoXCI9PlwiKSkge1xuICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIEA6JHtrZXl9PVwiJHthcmcudmFsdWV9XCIgcnVucyBkdXJpbmcgcmVuZGVyLiBQYXNzIGEgaGFuZGxlci5gKTtcbiAgICAgIH1cbiAgICAgIHJlc3VsdFtrZXldID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGFyZy52YWx1ZSwgdW5kZWZpbmVkLCBcInJlZmVyZW5jZVwiKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdDtcbiAgfVxuXG4gIC8vIFRoZSBkZXZlbG9wbWVudCBob3QtcmVwbGFjZW1lbnQgZW5naW5lIGRpc3Bvc2VzIGEgaG9zdCBpbmRlcGVuZGVudGx5LlxuICBwcml2YXRlIGRlc3Ryb3lJbnN0YW5jZShub2RlOiBOb2RlKSB7IGRlc3Ryb3lJbnN0YW5jZShub2RlKTsgfVxuXG4gIHB1YmxpYyBkZXN0cm95KGNvbnRhaW5lcjogRWxlbWVudCk6IHZvaWQge1xuICAgIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXIpO1xuICB9XG5cbiAgcHVibGljIG1vdW50Um9vdChjb250YWluZXI6IEVsZW1lbnQsIHRhZzogc3RyaW5nLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiA9IHt9KSB7XG4gICAgY29uc3Qgbm9kZXMgPSB0aGlzLnJlc29sdmVOb2Rlcyh0YWcpO1xuICAgIGNvbnN0IENsYXNzID0gdGhpcy5yZWdpc3RyeVt0YWddLmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcztcbiAgICByZXR1cm4gdGhpcy5tb3VudEhvc3QoY29udGFpbmVyLCB0YWcsIENsYXNzLCBhcmdzLCBub2Rlcyk7XG4gIH1cblxuICBwdWJsaWMgbW91bnRDb21wb25lbnQoQ2xhc3M6IENvbXBvbmVudENsYXNzLCBjb250YWluZXI6IEhUTUxFbGVtZW50LCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fSwgY3VycmVudD86ICgpID0+IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBub2RlcyA9IHBhcnNlQ29tcG9uZW50KENsYXNzKTtcbiAgICB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIFwiZGl2XCIsIENsYXNzLCB7IHBhcmFtczogcGFyYW1zIH0sIG5vZGVzLCBjdXJyZW50KTtcbiAgfVxuXG4gIHByaXZhdGUgbW91bnRIb3N0KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIENsYXNzOiBDb21wb25lbnRDbGFzcywgYXJnczogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sIG5vZGVzOiBLTm9kZS5LTm9kZVtdLCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbikge1xuICAgIGNvbnN0IGhvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KHRhZyk7XG4gICAgY29uc3QgbW91bnQgPSBjbGFpbShjb250YWluZXIpO1xuICAgIGlmICghbW91bnQpIHJldHVybjtcbiAgICBjb25zdCBzdGFsZSA9ICgpID0+IG1vdW50cy5nZXQoY29udGFpbmVyKSAhPT0gbW91bnQgfHwgKGN1cnJlbnQgJiYgIWN1cnJlbnQoKSk7XG4gICAgY29uc3QgaW5zdGFuY2UgPSB0aGlzLmNyZWF0ZUluc3RhbmNlKENsYXNzLCBob3N0LCBhcmdzKTtcbiAgICAvLyBBIGNvbnN0cnVjdG9yIG9yIG9uRGVzdHJveSBob29rIGNhbiBzeW5jaHJvbm91c2x5IG5hdmlnYXRlIGFnYWluLlxuICAgIGlmIChzdGFsZSgpKSB7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcHJldmlvdXMgPSBmaXJzdENoaWxkKGNvbnRhaW5lcik7XG4gICAgdGhpcy5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIGlmIChwcmV2aW91cykgZGV0YWNoKHByZXZpb3VzLCBjb250YWluZXIpO1xuICAgICAgdGhpcy5kZXN0cm95SW5zdGFuY2UoaG9zdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXIsIGhvc3QpO1xuICAgIGlmIChzdGFsZSgpKSB7IHJlbW92ZU5vZGUoaG9zdCk7IHJldHVybjsgfVxuICAgIHRyeSB7XG4gICAgICB0aGlzLnJlbmRlckNvbXBvbmVudEluc3RhbmNlKGluc3RhbmNlLCBub2RlcywgaG9zdCk7XG4gICAgICByZXR1cm4gaW5zdGFuY2U7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlbW92ZU5vZGUoaG9zdCk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdFJvdXRlcyhjaGlsZHJlbjogS05vZGUuS05vZGVbXSwgcGFyZW50R3VhcmQ/OiAoKSA9PiBQcm9taXNlPGJvb2xlYW4+LCBzY29wZT86IFNjb3BlKTogUm91dGVDb25maWdbXSB7XG4gICAgcmV0dXJuIHRlbXBsYXRlUm91dGVzKGNoaWxkcmVuLCBzb3VyY2UgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKHNvdXJjZSwgc2NvcGUpLCBwYXJlbnRHdWFyZCA/IFtwYXJlbnRHdWFyZF0gOiBbXSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXREb2N0eXBlS05vZGUoX25vZGU6IEtOb2RlLkRvY3R5cGUpOiB2b2lkIHtcbiAgICByZXR1cm47XG4gICAgLy8gcmV0dXJuIGRvY3VtZW50LmltcGxlbWVudGF0aW9uLmNyZWF0ZURvY3VtZW50VHlwZShcImh0bWxcIiwgXCJcIiwgXCJcIik7XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSwgdGFnTmFtZT86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgYXJncyA9PT0gXCJzdHJpbmdcIikgYXJncyA9IHsgbWVzc2FnZTogYXJncy5yZXBsYWNlKFwiUnVudGltZSBFcnJvcjogXCIsIFwiXCIpIH07XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgdGFnOiB0YWdOYW1lIH0pO1xuICB9XG59XG4iLCJpbXBvcnQgeyBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IFRlbXBsYXRlUGFyc2VyIH0gZnJvbSBcIi4vdGVtcGxhdGUtcGFyc2VyXCI7XG5pbXBvcnQgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBFcnJvckhhbmRsZXJGbiB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuZnVuY3Rpb24gaW1wb3J0ZWQobTogUmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+KSB7XG4gIHJldHVybiBPYmplY3QudmFsdWVzKG0pWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGF6eShcbiAgaW1wb3J0ZXI6ICgpID0+IFByb21pc2U8UmVjb3JkPHN0cmluZywgQ29tcG9uZW50Q2xhc3M+PlxuKTogeyBjb21wb25lbnQ6ICgpID0+IFByb21pc2U8Q29tcG9uZW50Q2xhc3M+OyBsYXp5OiB0cnVlIH0ge1xuICByZXR1cm4ge1xuICAgIGxhenk6IHRydWUsXG4gICAgY29tcG9uZW50OiAoKSA9PiBpbXBvcnRlcigpLnRoZW4oaW1wb3J0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXhlY3V0ZShzb3VyY2U6IHN0cmluZyk6IHN0cmluZyB7XG4gIGNvbnN0IHBhcnNlciA9IG5ldyBUZW1wbGF0ZVBhcnNlcigpO1xuICB0cnkge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KG5vZGVzKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIHJldHVybiBKU09OLnN0cmluZ2lmeShbZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpXSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRyYW5zcGlsZShcbiAgc291cmNlOiBzdHJpbmcsXG4gIGVudGl0eT86IHsgW2tleTogc3RyaW5nXTogYW55IH0sXG4gIGNvbnRhaW5lcj86IEhUTUxFbGVtZW50LFxuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5XG4pOiBOb2RlIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIGNvbnN0IG5vZGVzID0gcGFyc2VyLnBhcnNlKHNvdXJjZSk7XG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcih7IHJlZ2lzdHJ5OiByZWdpc3RyeSB9KTtcbiAgY29uc3QgcmVzdWx0ID0gdHJhbnNwaWxlci50cmFuc3BpbGUobm9kZXMsIGVudGl0eSB8fCB7fSwgY29udGFpbmVyKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJDb25maWcge1xuICByb290Pzogc3RyaW5nIHwgSFRNTEVsZW1lbnQ7XG4gIGVudHJ5Pzogc3RyaW5nO1xuICBhcmdzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTtcbiAgbW9kZT86IFwiZGV2ZWxvcG1lbnRcIiB8IFwicHJvZHVjdGlvblwiO1xuICBvbkVycm9yPzogRXJyb3JIYW5kbGVyRm47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBib290c3RyYXAoY29uZmlnOiBLYXNwZXJDb25maWcpIHtcbiAgY29uc3Qgcm9vdCA9XG4gICAgdHlwZW9mIGNvbmZpZy5yb290ID09PSBcInN0cmluZ1wiXG4gICAgICA/IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3IoY29uZmlnLnJvb3QpXG4gICAgICA6IGNvbmZpZy5yb290O1xuXG4gIGlmICghcm9vdCkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCxcbiAgICAgIHsgcm9vdDogY29uZmlnLnJvb3QgfVxuICAgICk7XG4gIH1cblxuICBjb25zdCBlbnRyeVRhZyA9IGNvbmZpZy5lbnRyeSB8fCBcImthc3Blci1hcHBcIjtcbiAgY29uc3Qgc2VsZWN0ZWQgPSBjb25maWcucmVnaXN0cnlbZW50cnlUYWddO1xuICBpZiAoIXNlbGVjdGVkIHx8IHNlbGVjdGVkID09PSAoe30gYXMgQ29tcG9uZW50UmVnaXN0cnkpW2VudHJ5VGFnXSkge1xuICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihcbiAgICAgIEtFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCxcbiAgICAgIHsgdGFnOiBlbnRyeVRhZyB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IHRyYW5zcGlsZXIgPSBuZXcgVHJhbnNwaWxlcihjb25maWcpO1xuXG4gIGlmIChjb25maWcubW9kZSkge1xuICAgIHRyYW5zcGlsZXIubW9kZSA9IGNvbmZpZy5tb2RlO1xuICB9XG5cbiAgcmV0dXJuIHRyYW5zcGlsZXIubW91bnRSb290KHJvb3QsIGVudHJ5VGFnLCBjb25maWcuYXJncyk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyByZXRpcmluZyB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGJvb3RzdHJhcCB9IGZyb20gXCIuL2thc3BlclwiO1xuaW1wb3J0IHsgc2lnbmFsLCB0eXBlIFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVsZW1lbnRPcHRpb25zIHtcbiAgYXR0cmlidXRlcz86IHJlYWRvbmx5IHN0cmluZ1tdO1xuICByZWdpc3RyeT86IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG59XG5cbi8qKiBBZGFwdCBhIGNvbXBvbmVudCB0byB0aGUgbmF0aXZlIEN1c3RvbSBFbGVtZW50cyByZWdpc3RyeSBpbiBhIGJyb3dzZXIuICovXG5leHBvcnQgZnVuY3Rpb24ga2FzcGVyRWxlbWVudChjb21wb25lbnQ6IENvbXBvbmVudENsYXNzLCBvcHRpb25zOiBFbGVtZW50T3B0aW9ucyA9IHt9KTogdHlwZW9mIEhUTUxFbGVtZW50IHtcbiAgY29uc3QgbmFtZXMgPSBbLi4ubmV3IFNldChvcHRpb25zLmF0dHJpYnV0ZXMpXTtcbiAgcmV0dXJuIGNsYXNzIGV4dGVuZHMgSFRNTEVsZW1lbnQge1xuICAgIHN0YXRpYyBvYnNlcnZlZEF0dHJpYnV0ZXMgPSBuYW1lcztcbiAgICBwcml2YXRlIGFwcD86IENvbXBvbmVudDtcbiAgICBwcml2YXRlIHJldHJ5aW5nPzogYm9vbGVhbjtcbiAgICBwcml2YXRlIGlucHV0cz86IFJlY29yZDxzdHJpbmcsIFNpZ25hbDxzdHJpbmcgfCBudWxsPj47XG5cbiAgICBjb25uZWN0ZWRDYWxsYmFjaygpIHtcbiAgICAgIGlmICghdGhpcy5pc0Nvbm5lY3RlZCkgcmV0dXJuO1xuICAgICAgLy8gQW4gZW5jbG9zaW5nIGFwcCBjYW4gdGVhciBkb3duIG91ciBob3N0IGJlZm9yZSBkaXNjb25uZWN0IHNldHRsZXMuXG4gICAgICAvLyBBbiBpbnB1dCBtYXAgd2l0aCBubyBhcHAgbWVhbnMgc2V0dXAgb3IgdGVhcmRvd24gaXMgaW4gcHJvZ3Jlc3MuXG4gICAgICBpZiAodGhpcy5pbnB1dHMgJiYgIXRoaXMuYXBwPy4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSByZXR1cm47XG4gICAgICBpZiAocmV0aXJpbmcuaW5jbHVkZXModGhpcykpIHJldHVybiBxdWV1ZU1pY3JvdGFzaygoKSA9PiB0aGlzLmNvbm5lY3RlZENhbGxiYWNrKCkpO1xuICAgICAgdGhpcy5hcHAgPSB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGNvbnN0IG5hbWUgb2YgbmFtZXMpIHRoaXMuaW5wdXRzW25hbWVdID0gc2lnbmFsKHRoaXMuZ2V0QXR0cmlidXRlKG5hbWUpKTtcbiAgICAgICAgdGhpcy5hcHAgPSBib290c3RyYXAoe1xuICAgICAgICAgIHJvb3Q6IHRoaXMsXG4gICAgICAgICAgZW50cnk6IFwia2FzcGVyXCIsXG4gICAgICAgICAgcmVnaXN0cnk6IHsgLi4ub3B0aW9ucy5yZWdpc3RyeSwga2FzcGVyOiB7IGNvbXBvbmVudDogY29tcG9uZW50IH0gfSxcbiAgICAgICAgICBhcmdzOiB0aGlzLmlucHV0cyxcbiAgICAgICAgICBtb2RlOiBvcHRpb25zLm1vZGUsXG4gICAgICAgIH0pO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgaWYgKCF0aGlzLmFwcCkgdGhpcy5pbnB1dHMgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYXR0cmlidXRlQ2hhbmdlZENhbGxiYWNrKG5hbWU6IHN0cmluZywgX29sZFZhbHVlOiBzdHJpbmcgfCBudWxsLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCkge1xuICAgICAgY29uc3QgaW5wdXQgPSB0aGlzLmlucHV0cz8uW25hbWVdO1xuICAgICAgaWYgKGlucHV0KSBpbnB1dC52YWx1ZSA9IHZhbHVlO1xuICAgIH1cblxuICAgIGRpc2Nvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgLy8gQSBzeW5jaHJvbm91cyBET00gbW92ZSBhbHNvIHRyaWdnZXJzIGRpc2Nvbm5lY3QgYW5kIHJlY29ubmVjdC5cbiAgICAgIC8vIElucHV0cyBleGlzdCBiZWZvcmUgYm9vdHN0cmFwIHJldHVybnMsIGV2ZW4gZHVyaW5nIG9uTW91bnQuXG4gICAgICAvLyBBIHJldHJ5IHRoYXQgcmV0aXJlcyBpdHNlbGYgYWdhaW4gbXVzdCBub3QgbG9vcCBpbiBtaWNyb3Rhc2tzLlxuICAgICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmlucHV0cztcbiAgICAgIGNvbnN0IHJldHJ5ID0gIXRoaXMucmV0cnlpbmc7XG4gICAgICBxdWV1ZU1pY3JvdGFzaygoKSA9PiB7XG4gICAgICAgIGNvbnN0IGFwcCA9IHRoaXMuYXBwO1xuICAgICAgICBpZiAoIWFwcCB8fCBwcmV2aW91cyAhPT0gdGhpcy5pbnB1dHMpIHJldHVybjtcbiAgICAgICAgaWYgKCF0aGlzLmlzQ29ubmVjdGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCBhdHRyaWJ1dGUgd3JpdGVycyBiZWZvcmUgdGVhcmRvd24uIEEgc3luY2hyb25vdXMgbW92ZVxuICAgICAgICAgIC8vIGZyb20gb25EZXN0cm95IHdpbGwgYmUgaGFuZGxlZCBieSB0aGUgc2FtZSByZXRyeSBiZWxvdy5cbiAgICAgICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgICAgICB0aGlzLmlucHV0cyA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIGlmICghY2xlYXIoYXBwLnRyYW5zcGlsZXIsIHRoaXMpKSByZXR1cm47XG4gICAgICAgICAgfSBmaW5hbGx5IHsgdGhpcy5pbnB1dHMgPSB1bmRlZmluZWQ7IH1cbiAgICAgICAgfVxuICAgICAgICBpZiAocmV0cnkgJiYgdGhpcy5pc0Nvbm5lY3RlZCAmJiBhcHAuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZCkge1xuICAgICAgICAgIHRoaXMucmV0cnlpbmcgPSB0cnVlO1xuICAgICAgICAgIHRyeSB7IHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKTsgfSBmaW5hbGx5IHsgdGhpcy5yZXRyeWluZyA9IGZhbHNlOyB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcbn1cbiJdLCJuYW1lcyI6WyJ0ZXh0IiwiU2V0IiwiVGVtcGxhdGUiLCJTdHJpbmciLCJOdW1iZXIiLCJQaXBlbGluZSIsIkRlYnVnIiwiTmV3IiwiVHlwZW9mIiwiVm9pZCIsIlRva2VuVHlwZS5Fb2YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfVE9LRU4iLCJUb2tlblR5cGUuSWRlbnRpZmllciIsIlRva2VuVHlwZS5XaXRoIiwiVG9rZW5UeXBlLk9mIiwiRXhwci5FYWNoIiwiVG9rZW5UeXBlLlNlbWljb2xvbiIsIlRva2VuVHlwZS5FcXVhbCIsIkV4cHIuQmluYXJ5IiwiRXhwci5WYXJpYWJsZSIsIkV4cHIuQXNzaWduIiwiRXhwci5HZXQiLCJFeHByLlNldCIsIktFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUiLCJUb2tlblR5cGUuUGlwZWxpbmUiLCJFeHByLlBpcGVsaW5lIiwiVG9rZW5UeXBlLlF1ZXN0aW9uIiwiVG9rZW5UeXBlLkNvbG9uIiwiRXhwci5UZXJuYXJ5IiwiVG9rZW5UeXBlLlF1ZXN0aW9uUXVlc3Rpb24iLCJFeHByLk51bGxDb2FsZXNjaW5nIiwiTm9kZSIsIlRva2VuVHlwZS5BbmQiLCJUb2tlblR5cGUuT3IiLCJFeHByLkxvZ2ljYWwiLCJUb2tlblR5cGUuVHlwZW9mIiwiVG9rZW5UeXBlLk1pbnVzIiwiVG9rZW5UeXBlLkJhbmciLCJUb2tlblR5cGUuVGlsZGUiLCJUb2tlblR5cGUuRG9sbGFyIiwiVG9rZW5UeXBlLlBsdXNQbHVzIiwiVG9rZW5UeXBlLk1pbnVzTWludXMiLCJFeHByLlR5cGVvZiIsIkV4cHIuVW5hcnkiLCJFeHByLlBvc3RmaXgiLCJUb2tlblR5cGUuTmV3IiwiVG9rZW5UeXBlLlF1ZXN0aW9uRG90IiwiVG9rZW5UeXBlLkxlZnRQYXJlbiIsIlRva2VuVHlwZS5SaWdodFBhcmVuIiwiRXhwci5OZXciLCJFeHByLkNhbGwiLCJUb2tlblR5cGUuTGVmdEJyYWNrZXQiLCJUb2tlblR5cGUuUmlnaHRCcmFja2V0IiwiVG9rZW5UeXBlLkRvdCIsIkV4cHIuS2V5IiwiVG9rZW5UeXBlLkNvbW1hIiwiVG9rZW5UeXBlLkFycm93IiwiVG9rZW5UeXBlLkRvdERvdERvdCIsIkV4cHIuU3ByZWFkIiwiVG9rZW5UeXBlLlJpZ2h0QnJhY2UiLCJUb2tlblR5cGUuRmFsc2UiLCJFeHByLkxpdGVyYWwiLCJUb2tlblR5cGUuVHJ1ZSIsIlRva2VuVHlwZS5OdWxsIiwiVG9rZW5UeXBlLlVuZGVmaW5lZCIsIlRva2VuVHlwZS5OdW1iZXIiLCJUb2tlblR5cGUuU3RyaW5nIiwiVG9rZW5UeXBlLlRlbXBsYXRlIiwiRXhwci5UZW1wbGF0ZSIsIkV4cHIuQXJyb3dGdW5jdGlvbiIsIkV4cHIuR3JvdXBpbmciLCJUb2tlblR5cGUuTGVmdEJyYWNlIiwiRXhwci5MaXN0IiwiVG9rZW5UeXBlLlZvaWQiLCJFeHByLlZvaWQiLCJUb2tlblR5cGUuRGVidWciLCJFeHByLkRlYnVnIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9FWFBSRVNTSU9OIiwiRXhwci5EaWN0aW9uYXJ5IiwiS0Vycm9yQ29kZS5JTlZBTElEX0RJQ1RJT05BUllfS0VZIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfQ09NTUVOVCIsIktFcnJvckNvZGUuVU5URVJNSU5BVEVEX1NUUklORyIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DSEFSQUNURVIiLCJzaWduYWwiLCJlcnJvciIsInBlbmRpbmciLCJoaXN0b3J5IiwicXVldWUiLCJmbHVzaCIsIktFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQiLCJ3YXRjaCIsImltcG9ydGVkIiwiUGFyc2VyIiwiS0Vycm9yQ29kZS5OT1RfQV9GVU5DVElPTiIsImxvY2FscyIsIktFcnJvckNvZGUuSU5WQUxJRF9QUkVGSVhfUlZBTFVFIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFIiwiVG9rZW5UeXBlLk1pbnVzRXF1YWwiLCJUb2tlblR5cGUuU2xhc2giLCJUb2tlblR5cGUuU2xhc2hFcXVhbCIsIlRva2VuVHlwZS5TdGFyIiwiVG9rZW5UeXBlLlN0YXJFcXVhbCIsIlRva2VuVHlwZS5QZXJjZW50IiwiVG9rZW5UeXBlLlBlcmNlbnRFcXVhbCIsIlRva2VuVHlwZS5QbHVzIiwiVG9rZW5UeXBlLlBsdXNFcXVhbCIsIlRva2VuVHlwZS5QaXBlIiwiVG9rZW5UeXBlLkNhcmV0IiwiVG9rZW5UeXBlLkdyZWF0ZXIiLCJUb2tlblR5cGUuR3JlYXRlckVxdWFsIiwiVG9rZW5UeXBlLkxlc3MiLCJUb2tlblR5cGUuTGVzc0VxdWFsIiwiVG9rZW5UeXBlLkVxdWFsRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbCIsIlRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5JbnN0YW5jZW9mIiwiVG9rZW5UeXBlLkluIiwiVG9rZW5UeXBlLkxlZnRTaGlmdCIsIlRva2VuVHlwZS5SaWdodFNoaWZ0IiwiS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiIsIktFcnJvckNvZGUuTk9UX0FfQ0xBU1MiLCJvYnNlcnZlIiwiRWxlbWVudCIsImF0dHJpYnV0ZXMiLCJjaGlsZHJlbiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YiLCJLRXJyb3JDb2RlLlVORVhQRUNURURfQ0xPU0lOR19UQUciLCJOb2RlLkRvY3R5cGUiLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfVEFHIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9UQUdfTkFNRSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19CUkFDS0VUIiwiTm9kZS5FbGVtZW50IiwiS0Vycm9yQ29kZS5CTEFOS19BVFRSSUJVVEVfTkFNRSIsIk5vZGUuQXR0cmlidXRlIiwiTm9kZS5UZXh0IiwiZmFpbHVyZXMiLCJkaXNwb3NlZCIsInJhd0VmZmVjdCIsInJhd0NvbXB1dGVkIiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJiaW5kaW5ncyIsImVmZmVjdHMiLCJlbGVtZW50IiwicmVtb3ZlIiwiS0Vycm9yQ29kZS5NVUxUSVBMRV9TVFJVQ1RVUkFMX0RJUkVDVElWRVMiLCJLTm9kZS5UZXh0IiwiS05vZGUuRWxlbWVudCIsImNoZWNrIiwiS0Vycm9yQ29kZS5NSVNTSU5HX1JFUVVJUkVEX0FUVFIiLCJmYWlsdXJlIiwiY29udGVudCIsInBhcmVudCIsIm1hdGNoIiwicmVwZWF0ZWQiLCJLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCIsIktFcnJvckNvZGUuUk9PVF9FTEVNRU5UX05PVF9GT1VORCIsIktFcnJvckNvZGUuRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCJdLCJtYXBwaW5ncyI6IkFBQ08sTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSw0QkFBNEI7QUFDbEMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxzQkFBc0I7QUFDNUIsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSxpQkFBaUI7QUFDdkIsTUFBTSx5QkFBeUI7QUFDL0IsTUFBTSxvQkFBb0I7QUFDMUIsTUFBTSwyQkFBMkI7QUFDakMsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSx1QkFBdUI7QUFDN0IsTUFBTSx3QkFBd0I7QUFFOUIsTUFBTSxpQ0FBaUM7QUFDdkMsTUFBTSxtQkFBbUI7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
