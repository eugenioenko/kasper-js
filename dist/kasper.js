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
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoia2FzcGVyLmpzIiwic291cmNlcyI6WyIuLi9zcmMvdHlwZXMvY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3ItY29kZXMudHMiLCIuLi9zcmMvdHlwZXMvZXJyb3IudHMiLCIuLi9zcmMvdHlwZXMvZXhwcmVzc2lvbnMudHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4udHMiLCIuLi9zcmMvdHlwZXMvdG9rZW4taWRzLnRzIiwiLi4vc3JjL2V4cHJlc3Npb24tcGFyc2VyLnRzIiwiLi4vc3JjL2ludGVycG9sYXRpb24udHMiLCIuLi9zcmMvdXRpbHMudHMiLCIuLi9zcmMvc2Nhbm5lci50cyIsIi4uL3NyYy9hYm9ydC50cyIsIi4uL3NyYy9lcnJvci1oYW5kbGVyLnRzIiwiLi4vc3JjL3NpZ25hbC50cyIsIi4uL3NyYy9zY29wZS50cyIsIi4uL3NyYy9pbnRlcnByZXRlci50cyIsIi4uL3NyYy90eXBlcy9ub2Rlcy50cyIsIi4uL3NyYy90ZW1wbGF0ZS1wYXJzZXIudHMiLCIuLi9zcmMvb3duZWQtdXBkYXRlcy50cyIsIi4uL3NyYy9yZXNvdXJjZS50cyIsIi4uL3NyYy9jb21wb25lbnQudHMiLCIuLi9zcmMvZG9tLWxpZmVjeWNsZS50cyIsIi4uL3NyYy9zY2hlZHVsZXIudHMiLCIuLi9zcmMvY29udHJvbHMudHMiLCIuLi9zcmMvbW91bnQudHMiLCIuLi9zcmMvZGlhZ25vc3RpY3MudHMiLCIuLi9zcmMvcm91dGVyLnRzIiwiLi4vc3JjL2F0dHJpYnV0ZXMudHMiLCIuLi9zcmMvbGF6eS50cyIsIi4uL3NyYy9ib3VuZGFyeS50cyIsIi4uL3NyYy9rZXllZC50cyIsIi4uL3NyYy9ldmVudHMudHMiLCIuLi9zcmMvdGVtcGxhdGUtYmluZGluZ3MudHMiLCIuLi9zcmMvdHJhbnNwaWxlci50cyIsIi4uL3NyYy9rYXNwZXIudHMiLCIuLi9zcmMvZWxlbWVudHMudHMiXSwic291cmNlc0NvbnRlbnQiOlsiLy8gR2VuZXJhdGVkIGZyb20gZXJyb3ItY29kZXMudHMgYnkgcG5wbSBnZW5lcmF0b3IuXG5leHBvcnQgY29uc3QgUk9PVF9FTEVNRU5UX05PVF9GT1VORCA9IFwiSzAwMS0xXCI7XG5leHBvcnQgY29uc3QgRU5UUllfQ09NUE9ORU5UX05PVF9GT1VORCA9IFwiSzAwMS0yXCI7XG5leHBvcnQgY29uc3QgVU5URVJNSU5BVEVEX0NPTU1FTlQgPSBcIkswMDItMVwiO1xuZXhwb3J0IGNvbnN0IFVOVEVSTUlOQVRFRF9TVFJJTkcgPSBcIkswMDItMlwiO1xuZXhwb3J0IGNvbnN0IFVORVhQRUNURURfQ0hBUkFDVEVSID0gXCJLMDAyLTNcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX0VPRiA9IFwiSzAwMy0xXCI7XG5leHBvcnQgY29uc3QgVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyA9IFwiSzAwMy0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfVEFHX05BTUUgPSBcIkswMDMtM1wiO1xuZXhwb3J0IGNvbnN0IEVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCA9IFwiSzAwMy00XCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfQ0xPU0lOR19UQUcgPSBcIkswMDMtNVwiO1xuZXhwb3J0IGNvbnN0IEJMQU5LX0FUVFJJQlVURV9OQU1FID0gXCJLMDAzLTZcIjtcbmV4cG9ydCBjb25zdCBNSVNQTEFDRURfQ09ORElUSU9OQUwgPSBcIkswMDMtN1wiO1xuZXhwb3J0IGNvbnN0IERVUExJQ0FURV9JRiA9IFwiSzAwMy04XCI7XG5leHBvcnQgY29uc3QgTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTID0gXCJLMDAzLTlcIjtcbmV4cG9ydCBjb25zdCBVTkVYUEVDVEVEX1RPS0VOID0gXCJLMDA0LTFcIjtcbmV4cG9ydCBjb25zdCBJTlZBTElEX0xWQUxVRSA9IFwiSzAwNC0yXCI7XG5leHBvcnQgY29uc3QgRVhQRUNURURfRVhQUkVTU0lPTiA9IFwiSzAwNC0zXCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9ESUNUSU9OQVJZX0tFWSA9IFwiSzAwNC00XCI7XG5leHBvcnQgY29uc3QgSU5WQUxJRF9QT1NURklYX0xWQUxVRSA9IFwiSzAwNS0xXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9CSU5BUllfT1BFUkFUT1IgPSBcIkswMDUtMlwiO1xuZXhwb3J0IGNvbnN0IElOVkFMSURfUFJFRklYX1JWQUxVRSA9IFwiSzAwNS0zXCI7XG5leHBvcnQgY29uc3QgVU5LTk9XTl9VTkFSWV9PUEVSQVRPUiA9IFwiSzAwNS00XCI7XG5leHBvcnQgY29uc3QgTk9UX0FfRlVOQ1RJT04gPSBcIkswMDUtNVwiO1xuZXhwb3J0IGNvbnN0IE5PVF9BX0NMQVNTID0gXCJLMDA1LTZcIjtcbmV4cG9ydCBjb25zdCBDSVJDVUxBUl9DT01QVVRFRCA9IFwiSzAwNi0xXCI7XG5leHBvcnQgY29uc3QgUlVOVElNRV9FUlJPUiA9IFwiSzAwNy0xXCI7XG5leHBvcnQgY29uc3QgTUlTU0lOR19SRVFVSVJFRF9BVFRSID0gXCJLMDA3LTJcIjtcbiIsIi8vIFB1YmxpYyBuYW1lcywgdmFsdWVzIGFuZCBlbnVtZXJhdGlvbiBvcmRlci4gUnVuIHBucG0gZ2VuZXJhdG9yIGFmdGVyIGVkaXRpbmcuXG5leHBvcnQgY29uc3QgS0Vycm9yQ29kZSA9IHtcbiAgLy8gQm9vdHN0cmFwXG4gIFJPT1RfRUxFTUVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0xXCIsXG4gIEVOVFJZX0NPTVBPTkVOVF9OT1RfRk9VTkQ6IFwiSzAwMS0yXCIsXG4gIC8vIFNjYW5uZXJcbiAgVU5URVJNSU5BVEVEX0NPTU1FTlQ6IFwiSzAwMi0xXCIsXG4gIFVOVEVSTUlOQVRFRF9TVFJJTkc6IFwiSzAwMi0yXCIsXG4gIFVORVhQRUNURURfQ0hBUkFDVEVSOiBcIkswMDItM1wiLFxuICAvLyBUZW1wbGF0ZSBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9FT0Y6IFwiSzAwMy0xXCIsXG4gIFVORVhQRUNURURfQ0xPU0lOR19UQUc6IFwiSzAwMy0yXCIsXG4gIEVYUEVDVEVEX1RBR19OQU1FOiBcIkswMDMtM1wiLFxuICBFWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQ6IFwiSzAwMy00XCIsXG4gIEVYUEVDVEVEX0NMT1NJTkdfVEFHOiBcIkswMDMtNVwiLFxuICBCTEFOS19BVFRSSUJVVEVfTkFNRTogXCJLMDAzLTZcIixcbiAgTUlTUExBQ0VEX0NPTkRJVElPTkFMOiBcIkswMDMtN1wiLFxuICBEVVBMSUNBVEVfSUY6IFwiSzAwMy04XCIsXG4gIE1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUzogXCJLMDAzLTlcIixcbiAgLy8gRXhwcmVzc2lvbiBQYXJzZXJcbiAgVU5FWFBFQ1RFRF9UT0tFTjogXCJLMDA0LTFcIixcbiAgSU5WQUxJRF9MVkFMVUU6IFwiSzAwNC0yXCIsXG4gIEVYUEVDVEVEX0VYUFJFU1NJT046IFwiSzAwNC0zXCIsXG4gIElOVkFMSURfRElDVElPTkFSWV9LRVk6IFwiSzAwNC00XCIsXG4gIC8vIEludGVycHJldGVyXG4gIElOVkFMSURfUE9TVEZJWF9MVkFMVUU6IFwiSzAwNS0xXCIsXG4gIFVOS05PV05fQklOQVJZX09QRVJBVE9SOiBcIkswMDUtMlwiLFxuICBJTlZBTElEX1BSRUZJWF9SVkFMVUU6IFwiSzAwNS0zXCIsXG4gIFVOS05PV05fVU5BUllfT1BFUkFUT1I6IFwiSzAwNS00XCIsXG4gIE5PVF9BX0ZVTkNUSU9OOiBcIkswMDUtNVwiLFxuICBOT1RfQV9DTEFTUzogXCJLMDA1LTZcIixcbiAgLy8gUmVhY3Rpdml0eVxuICBDSVJDVUxBUl9DT01QVVRFRDogXCJLMDA2LTFcIixcbiAgLy8gUnVudGltZVxuICBSVU5USU1FX0VSUk9SOiBcIkswMDctMVwiLFxuICBNSVNTSU5HX1JFUVVJUkVEX0FUVFI6IFwiSzAwNy0yXCIsXG59IGFzIGNvbnN0O1xuIiwiaW1wb3J0IHR5cGUgeyBLRXJyb3JDb2RlIH0gZnJvbSBcIi4vZXJyb3ItY29kZXNcIjtcbmV4cG9ydCB7IEtFcnJvckNvZGUgfSBmcm9tIFwiLi9lcnJvci1jb2Rlc1wiO1xuXG5leHBvcnQgdHlwZSBLRXJyb3JDb2RlVHlwZSA9ICh0eXBlb2YgS0Vycm9yQ29kZSlba2V5b2YgdHlwZW9mIEtFcnJvckNvZGVdO1xuXG5leHBvcnQgY29uc3QgRXJyb3JUZW1wbGF0ZXM6IFJlY29yZDxLRXJyb3JDb2RlVHlwZSwgKGFyZ3M6IGFueSkgPT4gc3RyaW5nPiA9IHtcbiAgXCJLMDAxLTFcIjogKGEpID0+IGBSb290IGVsZW1lbnQgbm90IGZvdW5kOiAke2Eucm9vdH1gLFxuICBcIkswMDEtMlwiOiAoYSkgPT4gYEVudHJ5IGNvbXBvbmVudCA8JHthLnRhZ30+IG5vdCBmb3VuZCBpbiByZWdpc3RyeS5gLFxuICBcbiAgXCJLMDAyLTFcIjogKCkgPT4gJ1VudGVybWluYXRlZCBjb21tZW50LiBFeHBlY3RlZCBcIiovXCInLFxuICBcIkswMDItMlwiOiAoYSkgPT4gYFVudGVybWluYXRlZCBzdHJpbmcuIEV4cGVjdGVkICR7YS5xdW90ZX1gLFxuICBcIkswMDItM1wiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgY2hhcmFjdGVyICcke2EuY2hhcn0nYCxcblxuICBcIkswMDMtMVwiOiAoYSkgPT4gYFVuZXhwZWN0ZWQgZW5kIG9mIGZpbGUuICR7YS5lb2ZFcnJvcn1gLFxuICBcIkswMDMtMlwiOiAoKSA9PiBcIlVuZXhwZWN0ZWQgY2xvc2luZyB0YWdcIixcbiAgXCJLMDAzLTNcIjogKCkgPT4gXCJFeHBlY3RlZCBhIHRhZyBuYW1lXCIsXG4gIFwiSzAwMy00XCI6ICgpID0+IFwiRXhwZWN0ZWQgY2xvc2luZyB0YWcgPlwiLFxuICBcIkswMDMtNVwiOiAoYSkgPT4gYEV4cGVjdGVkIDwvJHthLm5hbWV9PmAsXG4gIFwiSzAwMy02XCI6ICgpID0+IFwiQmxhbmsgYXR0cmlidXRlIG5hbWVcIixcbiAgXCJLMDAzLTdcIjogKGEpID0+IGBAJHthLm5hbWV9IG11c3QgYmUgcHJlY2VkZWQgYnkgYW4gQGlmIG9yIEBlbHNlaWYgYmxvY2suYCxcbiAgXCJLMDAzLThcIjogKCkgPT4gXCJVc2Ugb25seSBvbmUgb2YgQGlmLCBAZWxzZWlmIG9yIEBlbHNlIHBlciBlbGVtZW50LlwiLFxuICBcIkswMDMtOVwiOiAoKSA9PiBcIk11bHRpcGxlIHN0cnVjdHVyYWwgZGlyZWN0aXZlcy4gTmVzdCBAaWYgYW5kIEBlYWNoIHVzaW5nIDx2b2lkPi5cIixcblxuICBcIkswMDQtMVwiOiAoYSkgPT4gYCR7YS5tZXNzYWdlfSwgdW5leHBlY3RlZCB0b2tlbiBcIiR7YS50b2tlbn1cImAsXG4gIFwiSzAwNC0yXCI6ICgpID0+IFwiSW52YWxpZCBhc3NpZ25tZW50IHRhcmdldC5cIixcbiAgXCJLMDA0LTNcIjogKGEpID0+IGBFeHBlY3RlZCBleHByZXNzaW9uLCB1bmV4cGVjdGVkIHRva2VuIFwiJHthLnRva2VufVwiYCxcbiAgXCJLMDA0LTRcIjogKGEpID0+IGBFeHBlY3RlZCBhIHN0cmluZywgbnVtYmVyIG9yIGlkZW50aWZpZXIgYXMga2V5LCB1bmV4cGVjdGVkIHRva2VuICR7YS50b2tlbn1gLFxuXG4gIFwiSzAwNS0xXCI6IChhKSA9PiBgSW52YWxpZCBwb3N0Zml4IHRhcmdldDogJHthLmVudGl0eX1gLFxuICBcIkswMDUtMlwiOiAoYSkgPT4gYFVua25vd24gYmluYXJ5IG9wZXJhdG9yICR7YS5vcGVyYXRvcn1gLFxuICBcIkswMDUtM1wiOiAoYSkgPT4gYEludmFsaWQgcHJlZml4IHRhcmdldDogJHthLnJpZ2h0fWAsXG4gIFwiSzAwNS00XCI6IChhKSA9PiBgVW5rbm93biB1bmFyeSBvcGVyYXRvciAke2Eub3BlcmF0b3J9YCxcbiAgXCJLMDA1LTVcIjogKGEpID0+IGAke2EuY2FsbGVlfSBpcyBub3QgYSBmdW5jdGlvbmAsXG4gIFwiSzAwNS02XCI6IChhKSA9PiBgJyR7YS5jbGF6en0nIGlzIG5vdCBhIGNvbnN0cnVjdG9yLmAsXG5cbiAgXCJLMDA2LTFcIjogKCkgPT4gXCJDaXJjdWxhciBkZXBlbmRlbmN5IGRldGVjdGVkIGluIGNvbXB1dGVkIHNpZ25hbFwiLFxuXG4gIFwiSzAwNy0xXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG4gIFwiSzAwNy0yXCI6IChhKSA9PiBhLm1lc3NhZ2UsXG59O1xuXG5mdW5jdGlvbiBjb2RlU25pcHBldChzb3VyY2U6IHN0cmluZywgbGluZTogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBsaW5lcyA9IHNvdXJjZS5zcGxpdChcIlxcblwiLCBNYXRoLm1heCgwLCBsaW5lICsgMikpO1xuICBjb25zdCBzdGFydCA9IE1hdGgubWF4KDEsIGxpbmUgLSAyKTtcblxuICBsZXQgcmVzdWx0ID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDw9IGxpbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgcmVzdWx0ICs9IGBcXG4gICR7aSA9PT0gbGluZSA/IFwiPlwiIDogXCIgXCJ9IHwgJHtsaW5lc1tpIC0gMV19YDtcbiAgICBpZiAoaSA9PT0gbGluZSAmJiBjb2wgPiAwKSByZXN1bHQgKz0gXCJcXG5cIiArIFwiIFwiLnJlcGVhdCg1ICsgY29sKSArIFwiXlwiO1xuICB9XG4gIHJldHVybiByZXN1bHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS2FzcGVyRXJyb3JPcHRpb25zIHtcbiAgbGluZT86IG51bWJlcjtcbiAgY29sPzogbnVtYmVyO1xuICB0YWc/OiBzdHJpbmc7XG4gIHNvdXJjZT86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBLYXNwZXJEaWFnbm9zdGljIHtcbiAgY29kZTogS0Vycm9yQ29kZVR5cGU7XG4gIG1lc3NhZ2U6IHN0cmluZztcbiAgZmlsZT86IHN0cmluZztcbiAgbGluZT86IG51bWJlcjtcbiAgY29sdW1uPzogbnVtYmVyO1xuICBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHRhZz86IHN0cmluZztcbiAgZGlyZWN0aXZlPzogc3RyaW5nO1xuICBoaW50Pzogc3RyaW5nO1xufVxuXG5leHBvcnQgY2xhc3MgS2FzcGVyRXJyb3IgZXh0ZW5kcyBFcnJvciB7XG4gIHB1YmxpYyBsaW5lPzogbnVtYmVyO1xuICBwdWJsaWMgY29sPzogbnVtYmVyO1xuICBwdWJsaWMgdGFnTmFtZT86IHN0cmluZztcbiAgcHVibGljIGZpbGU/OiBzdHJpbmc7XG4gIHB1YmxpYyBjb21wb25lbnQ/OiBzdHJpbmc7XG4gIHB1YmxpYyBkaXJlY3RpdmU/OiBzdHJpbmc7XG4gIHB1YmxpYyBoaW50Pzogc3RyaW5nO1xuICBwdWJsaWMgY2F1c2U/OiB1bmtub3duO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHB1YmxpYyBjb2RlOiBLRXJyb3JDb2RlVHlwZSxcbiAgICBwdWJsaWMgYXJnczogYW55ID0ge30sXG4gICAgb3B0aW9uczogS2FzcGVyRXJyb3JPcHRpb25zID0ge31cbiAgKSB7XG4gICAgY29uc3QgeyBsaW5lLCBjb2wsIHRhZywgc291cmNlIH0gPSBvcHRpb25zO1xuXG4gICAgY29uc3QgaXNEZXYgPVxuICAgICAgKGltcG9ydC5tZXRhIGFzIGFueSkuZW52Py5NT0RFICE9PSBcInByb2R1Y3Rpb25cIiAmJlxuICAgICAgKHR5cGVvZiBwcm9jZXNzID09PSBcInVuZGVmaW5lZFwiIHx8IHByb2Nlc3MuZW52Py5OT0RFX0VOViAhPT0gXCJwcm9kdWN0aW9uXCIpO1xuXG4gICAgY29uc3QgdGVtcGxhdGUgPSBFcnJvclRlbXBsYXRlc1tjb2RlXTtcbiAgICBjb25zdCBtZXNzYWdlID0gdGVtcGxhdGVcbiAgICAgID8gdGVtcGxhdGUoYXJncylcbiAgICAgIDogKHR5cGVvZiBhcmdzID09PSAnc3RyaW5nJyA/IGFyZ3MgOiBcIlVua25vd24gZXJyb3JcIik7XG5cbiAgICBsZXQgdGV4dCA9IGBbJHtjb2RlfV0gJHttZXNzYWdlfWA7XG4gICAgaWYgKHRhZykgdGV4dCArPSBgXFxuICBhdCA8JHt0YWd9PmA7XG4gICAgaWYgKGxpbmUgIT09IHVuZGVmaW5lZCAmJiBzb3VyY2UpIHRleHQgKz0gY29kZVNuaXBwZXQoc291cmNlLCBsaW5lLCBjb2wpO1xuICAgIGlmIChpc0RldikgdGV4dCArPSBgXFxuXFxuU2VlOiBodHRwczovL2thc3BlcmpzLnRvcC9yZWZlcmVuY2UvZXJyb3JzIyR7Y29kZS50b0xvd2VyQ2FzZSgpLnJlcGxhY2UoXCIuXCIsIFwiXCIpfVxcbmA7XG4gICAgc3VwZXIodGV4dCk7XG4gICAgdGhpcy5uYW1lID0gXCJLYXNwZXJFcnJvclwiO1xuICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgdGhpcy5jb2wgPSBjb2w7XG4gICAgdGhpcy50YWdOYW1lID0gdGFnO1xuICB9XG5cbiAgcHVibGljIHRvSlNPTigpOiBLYXNwZXJEaWFnbm9zdGljIHtcbiAgICBjb25zdCB7IGNvZGUsIG1lc3NhZ2UsIGZpbGUsIGxpbmUsIGNvbCwgY29tcG9uZW50LCB0YWdOYW1lLCBkaXJlY3RpdmUsIGhpbnQgfSA9IHRoaXM7XG4gICAgLy8gRG8gbm90IHNlcmlhbGl6ZSB1c2VyIGFyZ3VtZW50cywgRE9NIG9iamVjdHMgb3IgY2lyY3VsYXIgZXJyb3IgY2F1c2VzLlxuICAgIHJldHVybiB7IGNvZGU6IGNvZGUsIG1lc3NhZ2U6IG1lc3NhZ2UsIGZpbGU6IGZpbGUsIGxpbmU6IGxpbmUsIGNvbHVtbjogY29sLFxuICAgICAgY29tcG9uZW50OiBjb21wb25lbnQsIHRhZzogdGFnTmFtZSwgZGlyZWN0aXZlOiBkaXJlY3RpdmUsIGhpbnQ6IGhpbnQgfTtcbiAgfVxuXG4gIHB1YmxpYyB3aXRoVGFnKHRhZ05hbWU6IHN0cmluZyk6IHRoaXMge1xuICAgIGlmICghdGhpcy50YWdOYW1lKSB7XG4gICAgICB0aGlzLnRhZ05hbWUgPSB0YWdOYW1lO1xuICAgICAgdGhpcy5tZXNzYWdlICs9IGBcXG4gIGF0IDwke3RhZ05hbWV9PmA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzO1xuICB9XG59XG4iLCJpbXBvcnQgeyBUb2tlbiwgVG9rZW5UeXBlIH0gZnJvbSAnLi90b2tlbic7XG5cbmV4cG9ydCBhYnN0cmFjdCBjbGFzcyBFeHByIHtcbiAgcHVibGljIHJlc3VsdDogYW55O1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICAvLyB0c2xpbnQ6ZGlzYWJsZS1uZXh0LWxpbmVcbiAgY29uc3RydWN0b3IoKSB7IH1cbiAgcHVibGljIGFic3RyYWN0IGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFI7XG59XG5cbi8vIHRzbGludDpkaXNhYmxlLW5leHQtbGluZVxuZXhwb3J0IGludGVyZmFjZSBFeHByVmlzaXRvcjxSPiB7XG4gICAgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBBcnJvd0Z1bmN0aW9uKTogUjtcbiAgICB2aXNpdEFzc2lnbkV4cHIoZXhwcjogQXNzaWduKTogUjtcbiAgICB2aXNpdEJpbmFyeUV4cHIoZXhwcjogQmluYXJ5KTogUjtcbiAgICB2aXNpdENhbGxFeHByKGV4cHI6IENhbGwpOiBSO1xuICAgIHZpc2l0RGVidWdFeHByKGV4cHI6IERlYnVnKTogUjtcbiAgICB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IERpY3Rpb25hcnkpOiBSO1xuICAgIHZpc2l0RWFjaEV4cHIoZXhwcjogRWFjaCk6IFI7XG4gICAgdmlzaXRHZXRFeHByKGV4cHI6IEdldCk6IFI7XG4gICAgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogR3JvdXBpbmcpOiBSO1xuICAgIHZpc2l0S2V5RXhwcihleHByOiBLZXkpOiBSO1xuICAgIHZpc2l0TG9naWNhbEV4cHIoZXhwcjogTG9naWNhbCk6IFI7XG4gICAgdmlzaXRMaXN0RXhwcihleHByOiBMaXN0KTogUjtcbiAgICB2aXNpdExpdGVyYWxFeHByKGV4cHI6IExpdGVyYWwpOiBSO1xuICAgIHZpc2l0TmV3RXhwcihleHByOiBOZXcpOiBSO1xuICAgIHZpc2l0TnVsbENvYWxlc2NpbmdFeHByKGV4cHI6IE51bGxDb2FsZXNjaW5nKTogUjtcbiAgICB2aXNpdFBvc3RmaXhFeHByKGV4cHI6IFBvc3RmaXgpOiBSO1xuICAgIHZpc2l0U2V0RXhwcihleHByOiBTZXQpOiBSO1xuICAgIHZpc2l0UGlwZWxpbmVFeHByKGV4cHI6IFBpcGVsaW5lKTogUjtcbiAgICB2aXNpdFNwcmVhZEV4cHIoZXhwcjogU3ByZWFkKTogUjtcbiAgICB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBUZW1wbGF0ZSk6IFI7XG4gICAgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBUZXJuYXJ5KTogUjtcbiAgICB2aXNpdFR5cGVvZkV4cHIoZXhwcjogVHlwZW9mKTogUjtcbiAgICB2aXNpdFVuYXJ5RXhwcihleHByOiBVbmFyeSk6IFI7XG4gICAgdmlzaXRWYXJpYWJsZUV4cHIoZXhwcjogVmFyaWFibGUpOiBSO1xuICAgIHZpc2l0Vm9pZEV4cHIoZXhwcjogVm9pZCk6IFI7XG59XG5cbmV4cG9ydCBjbGFzcyBBcnJvd0Z1bmN0aW9uIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIHBhcmFtczogVG9rZW5bXTtcbiAgICBwdWJsaWMgYm9keTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHBhcmFtczogVG9rZW5bXSwgYm9keTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMucGFyYW1zID0gcGFyYW1zO1xuICAgICAgICB0aGlzLmJvZHkgPSBib2R5O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEFycm93RnVuY3Rpb25FeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuQXJyb3dGdW5jdGlvbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEFzc2lnbiBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihuYW1lOiBUb2tlbiwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXNzaWduRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkFzc2lnbic7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEJpbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdEJpbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5CaW5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBDYWxsIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGNhbGxlZTogRXhwcjtcbiAgICBwdWJsaWMgcGFyZW46IFRva2VuO1xuICAgIHB1YmxpYyBhcmdzOiBFeHByW107XG4gICAgcHVibGljIG9wdGlvbmFsOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IoY2FsbGVlOiBFeHByLCBwYXJlbjogVG9rZW4sIGFyZ3M6IEV4cHJbXSwgbGluZTogbnVtYmVyLCBvcHRpb25hbCA9IGZhbHNlKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY2FsbGVlID0gY2FsbGVlO1xuICAgICAgICB0aGlzLnBhcmVuID0gcGFyZW47XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgICAgIHRoaXMub3B0aW9uYWwgPSBvcHRpb25hbDtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDYWxsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkNhbGwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEZWJ1ZyBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERlYnVnRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkRlYnVnJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgRGljdGlvbmFyeSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBwcm9wZXJ0aWVzOiBFeHByW107XG5cbiAgICBjb25zdHJ1Y3Rvcihwcm9wZXJ0aWVzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnByb3BlcnRpZXMgPSBwcm9wZXJ0aWVzO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdERpY3Rpb25hcnlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuRGljdGlvbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEVhY2ggZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbmFtZTogVG9rZW47XG4gICAgcHVibGljIGtleTogVG9rZW47XG4gICAgcHVibGljIGl0ZXJhYmxlOiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGtleTogVG9rZW4sIGl0ZXJhYmxlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMuaXRlcmFibGUgPSBpdGVyYWJsZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFYWNoRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkVhY2gnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBHZXQgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgZW50aXR5OiBFeHByO1xuICAgIHB1YmxpYyBrZXk6IEV4cHI7XG4gICAgcHVibGljIHR5cGU6IFRva2VuVHlwZTtcblxuICAgIGNvbnN0cnVjdG9yKGVudGl0eTogRXhwciwga2V5OiBFeHByLCB0eXBlOiBUb2tlblR5cGUsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudHlwZSA9IHR5cGU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0R2V0RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkdldCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEdyb3VwaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGV4cHJlc3Npb246IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihleHByZXNzaW9uOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5leHByZXNzaW9uID0gZXhwcmVzc2lvbjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRHcm91cGluZ0V4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5Hcm91cGluZyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIEtleSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBuYW1lOiBUb2tlbjtcblxuICAgIGNvbnN0cnVjdG9yKG5hbWU6IFRva2VuLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5uYW1lID0gbmFtZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRLZXlFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuS2V5JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTG9naWNhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBsZWZ0OiBFeHByO1xuICAgIHB1YmxpYyBvcGVyYXRvcjogVG9rZW47XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgb3BlcmF0b3I6IFRva2VuLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMub3BlcmF0b3IgPSBvcGVyYXRvcjtcbiAgICAgICAgdGhpcy5yaWdodCA9IHJpZ2h0O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdExvZ2ljYWxFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTG9naWNhbCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIExpc3QgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TGlzdEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5MaXN0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgTGl0ZXJhbCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogYW55O1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IGFueSwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRMaXRlcmFsRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLkxpdGVyYWwnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBOZXcgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY2xheno6IEV4cHI7XG4gICAgcHVibGljIGFyZ3M6IEV4cHJbXTtcblxuICAgIGNvbnN0cnVjdG9yKGNsYXp6OiBFeHByLCBhcmdzOiBFeHByW10sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmNsYXp6ID0gY2xheno7XG4gICAgICAgIHRoaXMuYXJncyA9IGFyZ3M7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TmV3RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLk5ldyc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIE51bGxDb2FsZXNjaW5nIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGxlZnQ6IEV4cHI7XG4gICAgcHVibGljIHJpZ2h0OiBFeHByO1xuXG4gICAgY29uc3RydWN0b3IobGVmdDogRXhwciwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmxlZnQgPSBsZWZ0O1xuICAgICAgICB0aGlzLnJpZ2h0ID0gcmlnaHQ7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogRXhwclZpc2l0b3I8Uj4pOiBSIHtcbiAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0TnVsbENvYWxlc2NpbmdFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuTnVsbENvYWxlc2NpbmcnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBQb3N0Zml4IGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIGVudGl0eTogRXhwcjtcbiAgICBwdWJsaWMgaW5jcmVtZW50OiBudW1iZXI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGluY3JlbWVudDogbnVtYmVyLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy5lbnRpdHkgPSBlbnRpdHk7XG4gICAgICAgIHRoaXMuaW5jcmVtZW50ID0gaW5jcmVtZW50O1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFBvc3RmaXhFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuUG9zdGZpeCc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNldCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyBlbnRpdHk6IEV4cHI7XG4gICAgcHVibGljIGtleTogRXhwcjtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihlbnRpdHk6IEV4cHIsIGtleTogRXhwciwgdmFsdWU6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLmVudGl0eSA9IGVudGl0eTtcbiAgICAgICAgdGhpcy5rZXkgPSBrZXk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRTZXRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuU2V0JztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgUGlwZWxpbmUgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgbGVmdDogRXhwcjtcbiAgICBwdWJsaWMgcmlnaHQ6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3RvcihsZWZ0OiBFeHByLCByaWdodDogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMubGVmdCA9IGxlZnQ7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRQaXBlbGluZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5QaXBlbGluZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFNwcmVhZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFNwcmVhZEV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5TcHJlYWQnO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUZW1wbGF0ZSBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZW1wbGF0ZUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5UZW1wbGF0ZSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRlcm5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgY29uZGl0aW9uOiBFeHByO1xuICAgIHB1YmxpYyB0aGVuRXhwcjogRXhwcjtcbiAgICBwdWJsaWMgZWxzZUV4cHI6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcihjb25kaXRpb246IEV4cHIsIHRoZW5FeHByOiBFeHByLCBlbHNlRXhwcjogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMuY29uZGl0aW9uID0gY29uZGl0aW9uO1xuICAgICAgICB0aGlzLnRoZW5FeHByID0gdGhlbkV4cHI7XG4gICAgICAgIHRoaXMuZWxzZUV4cHIgPSBlbHNlRXhwcjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUZXJuYXJ5RXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlRlcm5hcnknO1xuICB9XG59XG5cbmV4cG9ydCBjbGFzcyBUeXBlb2YgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgdmFsdWU6IEV4cHI7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogRXhwciwgbGluZTogbnVtYmVyKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRUeXBlb2ZFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVHlwZW9mJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVW5hcnkgZXh0ZW5kcyBFeHByIHtcbiAgICBwdWJsaWMgb3BlcmF0b3I6IFRva2VuO1xuICAgIHB1YmxpYyByaWdodDogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKG9wZXJhdG9yOiBUb2tlbiwgcmlnaHQ6IEV4cHIsIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm9wZXJhdG9yID0gb3BlcmF0b3I7XG4gICAgICAgIHRoaXMucmlnaHQgPSByaWdodDtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBFeHByVmlzaXRvcjxSPik6IFIge1xuICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRVbmFyeUV4cHIodGhpcyk7XG4gIH1cblxuICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgIHJldHVybiAnRXhwci5VbmFyeSc7XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFZhcmlhYmxlIGV4dGVuZHMgRXhwciB7XG4gICAgcHVibGljIG5hbWU6IFRva2VuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogVG9rZW4sIGxpbmU6IG51bWJlcikge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZhcmlhYmxlRXhwcih0aGlzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgcmV0dXJuICdFeHByLlZhcmlhYmxlJztcbiAgfVxufVxuXG5leHBvcnQgY2xhc3MgVm9pZCBleHRlbmRzIEV4cHIge1xuICAgIHB1YmxpYyB2YWx1ZTogRXhwcjtcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBFeHByLCBsaW5lOiBudW1iZXIpIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEV4cHJWaXNpdG9yPFI+KTogUiB7XG4gICAgICByZXR1cm4gdmlzaXRvci52aXNpdFZvaWRFeHByKHRoaXMpO1xuICB9XG5cbiAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICByZXR1cm4gJ0V4cHIuVm9pZCc7XG4gIH1cbn1cblxuIiwiLy8gQXNzaWdubWVudCBpcyB3ZWFrZXN0LiBCaW5hcnkgb3BlcmF0b3JzIGZvbGxvdyBpbiBpbmNyZWFzaW5nIHByZWNlZGVuY2UuXG4vLyBPdGhlciB0b2tlbnMsIGluY2x1ZGluZyBwaXBlbGluZSwgdGVybmFyeSBhbmQgPz8sIGhhdmUgdGhlaXIgb3duIGdyYW1tYXIuXG5leHBvcnQgY29uc3QgQVNTSUdOTUVOVCA9IDE7XG5jb25zdCBMT0dJQ0FMX09SID0gMjtcbmNvbnN0IExPR0lDQUxfQU5EID0gMztcbmNvbnN0IEJJVFdJU0VfT1IgPSA0O1xuY29uc3QgQklUV0lTRV9YT1IgPSA1O1xuY29uc3QgRVFVQUxJVFkgPSA2O1xuY29uc3QgUkVMQVRJT05BTCA9IDc7XG5jb25zdCBTSElGVCA9IDg7XG5jb25zdCBBRERJVElWRSA9IDk7XG5jb25zdCBNVUxUSVBMSUNBVElWRSA9IDEwO1xuXG4vLyBFbnRyaWVzIGdpdmUgdGhlIHB1YmxpYyB0b2tlbiBuYW1lLCBvcHRpb25hbCBwcmVjZWRlbmNlIGFuZCBvcGVyYXRvciBzcGVsbGluZ3MuXG4vLyBPcmRlciBkZWZpbmVzIHRoZSBudW1lcmljIElEcyBleHBvc2VkIGJ5IFNjYW5uZXIuIEtlZXAga2V5d29yZHMgbGFzdC5cbmV4cG9ydCBjb25zdCBkZWZpbml0aW9ucyA9IFtcbiAgLy8gUGFyc2VyIFRva2Vuc1xuICBbXCJFb2ZcIl0sXG4gIFtcIlBhbmljXCJdLFxuXG4gIC8vIFNpbmdsZSBDaGFyYWN0ZXIgVG9rZW5zXG4gIFtcIkFtcGVyc2FuZFwiLCAwLCBcIiZcIl0sXG4gIFtcIkF0U2lnblwiXSxcbiAgW1wiQ2FyZXRcIiwgQklUV0lTRV9YT1IsIFwiXlwiXSxcbiAgW1wiQ29tbWFcIiwgMCwgXCIsXCJdLFxuICBbXCJEb2xsYXJcIl0sXG4gIFtcIkRvdFwiLCAwLCBcIi5cIl0sXG4gIFtcIkhhc2hcIiwgMCwgXCIjXCJdLFxuICBbXCJMZWZ0QnJhY2VcIiwgMCwgXCJ7XCJdLFxuICBbXCJMZWZ0QnJhY2tldFwiLCAwLCBcIltcIl0sXG4gIFtcIkxlZnRQYXJlblwiLCAwLCBcIihcIl0sXG4gIFtcIlBlcmNlbnRcIiwgTVVMVElQTElDQVRJVkUsIFwiJVwiXSxcbiAgW1wiUGlwZVwiLCBCSVRXSVNFX09SLCBcInxcIl0sXG4gIFtcIlJpZ2h0QnJhY2VcIiwgMCwgXCJ9XCJdLFxuICBbXCJSaWdodEJyYWNrZXRcIiwgMCwgXCJdXCJdLFxuICBbXCJSaWdodFBhcmVuXCIsIDAsIFwiKVwiXSxcbiAgW1wiU2VtaWNvbG9uXCIsIDAsIFwiO1wiXSxcbiAgW1wiU2xhc2hcIiwgTVVMVElQTElDQVRJVkUsIFwiL1wiXSxcbiAgW1wiU3RhclwiLCBNVUxUSVBMSUNBVElWRSwgXCIqXCJdLFxuXG4gIC8vIE9wZXJhdG9ycyBhbmQgdGhlaXIgcHJlZml4ZXNcbiAgW1wiQXJyb3dcIiwgMCwgXCI9PlwiLCBcIjo9XCJdLFxuICBbXCJCYW5nXCIsIDAsIFwiIVwiXSxcbiAgW1wiQmFuZ0VxdWFsXCIsIEVRVUFMSVRZLCBcIiE9XCJdLFxuICBbXCJCYW5nRXF1YWxFcXVhbFwiLCBFUVVBTElUWSwgXCIhPT1cIl0sXG4gIFtcIkNvbG9uXCIsIDAsIFwiOlwiXSxcbiAgW1wiRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCI9XCJdLFxuICBbXCJFcXVhbEVxdWFsXCIsIEVRVUFMSVRZLCBcIj09XCJdLFxuICBbXCJFcXVhbEVxdWFsRXF1YWxcIiwgRVFVQUxJVFksIFwiPT09XCJdLFxuICBbXCJHcmVhdGVyXCIsIFJFTEFUSU9OQUwsIFwiPlwiXSxcbiAgW1wiR3JlYXRlckVxdWFsXCIsIFJFTEFUSU9OQUwsIFwiPj1cIl0sXG4gIFtcIkxlc3NcIiwgUkVMQVRJT05BTCwgXCI8XCJdLFxuICBbXCJMZXNzRXF1YWxcIiwgUkVMQVRJT05BTCwgXCI8PVwiXSxcbiAgW1wiTWludXNcIiwgQURESVRJVkUsIFwiLVwiXSxcbiAgW1wiTWludXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi09XCJdLFxuICBbXCJNaW51c01pbnVzXCIsIDAsIFwiLS1cIl0sXG4gIFtcIlBlcmNlbnRFcXVhbFwiLCBBU1NJR05NRU5ULCBcIiU9XCJdLFxuICBbXCJQbHVzXCIsIEFERElUSVZFLCBcIitcIl0sXG4gIFtcIlBsdXNFcXVhbFwiLCBBU1NJR05NRU5ULCBcIis9XCJdLFxuICBbXCJQbHVzUGx1c1wiLCAwLCBcIisrXCJdLFxuICBbXCJRdWVzdGlvblwiLCAwLCBcIj9cIl0sXG4gIFtcIlF1ZXN0aW9uRG90XCIsIDAsIFwiPy5cIl0sXG4gIFtcIlF1ZXN0aW9uUXVlc3Rpb25cIiwgMCwgXCI/P1wiXSxcbiAgW1wiU2xhc2hFcXVhbFwiLCBBU1NJR05NRU5ULCBcIi89XCJdLFxuICBbXCJTdGFyRXF1YWxcIiwgQVNTSUdOTUVOVCwgXCIqPVwiXSxcbiAgW1wiRG90RG90XCIsIDAsIFwiLi5cIl0sXG4gIFtcIkRvdERvdERvdFwiLCAwLCBcIi4uLlwiXSxcbiAgW1wiTGVzc0VxdWFsR3JlYXRlclwiLCAwLCBcIjw9PlwiXSxcblxuICAvLyBMaXRlcmFsc1xuICBbXCJJZGVudGlmaWVyXCJdLFxuICBbXCJUZW1wbGF0ZVwiXSxcbiAgW1wiU3RyaW5nXCJdLFxuICBbXCJOdW1iZXJcIl0sXG5cbiAgLy8gU2hpZnRzLCBwaXBlbGluZSBhbmQgYml0d2lzZSBjb21wbGVtZW50XG4gIFtcIkxlZnRTaGlmdFwiLCBTSElGVCwgXCI8PFwiXSxcbiAgW1wiUmlnaHRTaGlmdFwiLCBTSElGVCwgXCI+PlwiXSxcbiAgW1wiUGlwZWxpbmVcIiwgMCwgXCJ8PlwiXSxcbiAgW1wiVGlsZGVcIiwgMCwgXCJ+XCJdLFxuXG4gIC8vIEtleXdvcmRzXG4gIFtcIkFuZFwiLCBMT0dJQ0FMX0FORCwgXCImJlwiXSxcbiAgW1wiQ29uc3RcIl0sXG4gIFtcIkRlYnVnXCJdLFxuICBbXCJGYWxzZVwiXSxcbiAgW1wiSW5cIiwgUkVMQVRJT05BTF0sXG4gIFtcIkluc3RhbmNlb2ZcIiwgUkVMQVRJT05BTF0sXG4gIFtcIk5ld1wiXSxcbiAgW1wiTnVsbFwiXSxcbiAgW1wiVW5kZWZpbmVkXCJdLFxuICBbXCJPZlwiXSxcbiAgW1wiT3JcIiwgTE9HSUNBTF9PUiwgXCJ8fFwiXSxcbiAgW1wiVHJ1ZVwiXSxcbiAgW1wiVHlwZW9mXCJdLFxuICBbXCJWb2lkXCJdLFxuICBbXCJXaXRoXCJdLFxuXSBhcyBjb25zdCBzYXRpc2ZpZXMgcmVhZG9ubHkgKHJlYWRvbmx5IFtuYW1lOiBzdHJpbmcsIHJhbms/OiBudW1iZXIsIC4uLnN5bWJvbHM6IHN0cmluZ1tdXSlbXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHByZWNlZGVuY2UodHlwZTogVG9rZW5UeXBlKSB7XG4gIHJldHVybiBkZWZpbml0aW9uc1t0eXBlXT8uWzFdID8/IDA7XG59XG5cbnR5cGUgSW5kZXggPSBFeHRyYWN0PGtleW9mIHR5cGVvZiBkZWZpbml0aW9ucywgYCR7bnVtYmVyfWA+O1xudHlwZSBUb2tlbklkcyA9IHtcbiAgW0kgaW4gSW5kZXggYXMgdHlwZW9mIGRlZmluaXRpb25zW0ldWzBdXTogSSBleHRlbmRzIGAke2luZmVyIE4gZXh0ZW5kcyBudW1iZXJ9YCA/IE4gOiBuZXZlcjtcbn07XG5leHBvcnQgdHlwZSBUb2tlbk5hbWUgPSBrZXlvZiBUb2tlbklkcztcbmV4cG9ydCB0eXBlIFRva2VuVHlwZSA9IFRva2VuSWRzW1Rva2VuTmFtZV07XG5cbi8vIEtlZXAgYm90aCBlbnVtIGxvb2t1cHMgd2l0aG91dCBlbWl0dGluZyBhIHNlcGFyYXRlIGFzc2lnbm1lbnQgcGVyIHRva2VuLlxuZnVuY3Rpb24gdG9rZW5UYWJsZSgpIHtcbiAgY29uc3QgdGFibGU6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IG51bWJlcj4gPSB7fTtcbiAgZGVmaW5pdGlvbnMuZm9yRWFjaCgoW25hbWVdLCBpKSA9PiB7XG4gICAgdGFibGVbbmFtZV0gPSBpO1xuICAgIHRhYmxlW2ldID0gbmFtZTtcbiAgfSk7XG4gIHJldHVybiB0YWJsZSBhcyBUb2tlbklkcyAmIFJlY29yZDxudW1iZXIsIFRva2VuTmFtZT47XG59XG5leHBvcnQgY29uc3QgVG9rZW5UeXBlID0gLyogQF9fUFVSRV9fICovIHRva2VuVGFibGUoKTtcblxuZXhwb3J0IGNsYXNzIFRva2VuIHtcbiAgcHVibGljIG5hbWU6IHN0cmluZztcbiAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgcHVibGljIGNvbDogbnVtYmVyO1xuICBwdWJsaWMgdHlwZTogVG9rZW5UeXBlO1xuICBwdWJsaWMgbGl0ZXJhbDogYW55O1xuICBwdWJsaWMgbGV4ZW1lOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3IoXG4gICAgdHlwZTogVG9rZW5UeXBlLFxuICAgIGxleGVtZTogc3RyaW5nLFxuICAgIGxpdGVyYWw6IGFueSxcbiAgICBsaW5lOiBudW1iZXIsXG4gICAgY29sOiBudW1iZXJcbiAgKSB7XG4gICAgdGhpcy5uYW1lID0gZGVmaW5pdGlvbnNbdHlwZV0/LlswXTtcbiAgICB0aGlzLnR5cGUgPSB0eXBlO1xuICAgIHRoaXMubGV4ZW1lID0gbGV4ZW1lO1xuICAgIHRoaXMubGl0ZXJhbCA9IGxpdGVyYWw7XG4gICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB0aGlzLmNvbCA9IGNvbDtcbiAgfVxuXG4gIHB1YmxpYyB0b1N0cmluZygpIHtcbiAgICByZXR1cm4gYFsoJHt0aGlzLmxpbmV9KTpcIiR7dGhpcy5sZXhlbWV9XCJdYDtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgU2VsZkNsb3NpbmdUYWdzID0gW1xuICBcImFyZWFcIixcbiAgXCJiYXNlXCIsXG4gIFwiYnJcIixcbiAgXCJjb2xcIixcbiAgXCJlbWJlZFwiLFxuICBcImhyXCIsXG4gIFwiaW1nXCIsXG4gIFwiaW5wdXRcIixcbiAgXCJsaW5rXCIsXG4gIFwibWV0YVwiLFxuICBcInBhcmFtXCIsXG4gIFwic291cmNlXCIsXG4gIFwidHJhY2tcIixcbiAgXCJ3YnJcIixcbl07XG4iLCIvLyBHZW5lcmF0ZWQgZnJvbSB0b2tlbi50cyBieSBwbnBtIGdlbmVyYXRvci5cbmV4cG9ydCBjb25zdCBFb2YgPSAwO1xuZXhwb3J0IGNvbnN0IFBhbmljID0gMTtcbmV4cG9ydCBjb25zdCBBbXBlcnNhbmQgPSAyO1xuZXhwb3J0IGNvbnN0IEF0U2lnbiA9IDM7XG5leHBvcnQgY29uc3QgQ2FyZXQgPSA0O1xuZXhwb3J0IGNvbnN0IENvbW1hID0gNTtcbmV4cG9ydCBjb25zdCBEb2xsYXIgPSA2O1xuZXhwb3J0IGNvbnN0IERvdCA9IDc7XG5leHBvcnQgY29uc3QgSGFzaCA9IDg7XG5leHBvcnQgY29uc3QgTGVmdEJyYWNlID0gOTtcbmV4cG9ydCBjb25zdCBMZWZ0QnJhY2tldCA9IDEwO1xuZXhwb3J0IGNvbnN0IExlZnRQYXJlbiA9IDExO1xuZXhwb3J0IGNvbnN0IFBlcmNlbnQgPSAxMjtcbmV4cG9ydCBjb25zdCBQaXBlID0gMTM7XG5leHBvcnQgY29uc3QgUmlnaHRCcmFjZSA9IDE0O1xuZXhwb3J0IGNvbnN0IFJpZ2h0QnJhY2tldCA9IDE1O1xuZXhwb3J0IGNvbnN0IFJpZ2h0UGFyZW4gPSAxNjtcbmV4cG9ydCBjb25zdCBTZW1pY29sb24gPSAxNztcbmV4cG9ydCBjb25zdCBTbGFzaCA9IDE4O1xuZXhwb3J0IGNvbnN0IFN0YXIgPSAxOTtcbmV4cG9ydCBjb25zdCBBcnJvdyA9IDIwO1xuZXhwb3J0IGNvbnN0IEJhbmcgPSAyMTtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWwgPSAyMjtcbmV4cG9ydCBjb25zdCBCYW5nRXF1YWxFcXVhbCA9IDIzO1xuZXhwb3J0IGNvbnN0IENvbG9uID0gMjQ7XG5leHBvcnQgY29uc3QgRXF1YWwgPSAyNTtcbmV4cG9ydCBjb25zdCBFcXVhbEVxdWFsID0gMjY7XG5leHBvcnQgY29uc3QgRXF1YWxFcXVhbEVxdWFsID0gMjc7XG5leHBvcnQgY29uc3QgR3JlYXRlciA9IDI4O1xuZXhwb3J0IGNvbnN0IEdyZWF0ZXJFcXVhbCA9IDI5O1xuZXhwb3J0IGNvbnN0IExlc3MgPSAzMDtcbmV4cG9ydCBjb25zdCBMZXNzRXF1YWwgPSAzMTtcbmV4cG9ydCBjb25zdCBNaW51cyA9IDMyO1xuZXhwb3J0IGNvbnN0IE1pbnVzRXF1YWwgPSAzMztcbmV4cG9ydCBjb25zdCBNaW51c01pbnVzID0gMzQ7XG5leHBvcnQgY29uc3QgUGVyY2VudEVxdWFsID0gMzU7XG5leHBvcnQgY29uc3QgUGx1cyA9IDM2O1xuZXhwb3J0IGNvbnN0IFBsdXNFcXVhbCA9IDM3O1xuZXhwb3J0IGNvbnN0IFBsdXNQbHVzID0gMzg7XG5leHBvcnQgY29uc3QgUXVlc3Rpb24gPSAzOTtcbmV4cG9ydCBjb25zdCBRdWVzdGlvbkRvdCA9IDQwO1xuZXhwb3J0IGNvbnN0IFF1ZXN0aW9uUXVlc3Rpb24gPSA0MTtcbmV4cG9ydCBjb25zdCBTbGFzaEVxdWFsID0gNDI7XG5leHBvcnQgY29uc3QgU3RhckVxdWFsID0gNDM7XG5leHBvcnQgY29uc3QgRG90RG90ID0gNDQ7XG5leHBvcnQgY29uc3QgRG90RG90RG90ID0gNDU7XG5leHBvcnQgY29uc3QgTGVzc0VxdWFsR3JlYXRlciA9IDQ2O1xuZXhwb3J0IGNvbnN0IElkZW50aWZpZXIgPSA0NztcbmV4cG9ydCBjb25zdCBUZW1wbGF0ZSA9IDQ4O1xuZXhwb3J0IGNvbnN0IFN0cmluZyA9IDQ5O1xuZXhwb3J0IGNvbnN0IE51bWJlciA9IDUwO1xuZXhwb3J0IGNvbnN0IExlZnRTaGlmdCA9IDUxO1xuZXhwb3J0IGNvbnN0IFJpZ2h0U2hpZnQgPSA1MjtcbmV4cG9ydCBjb25zdCBQaXBlbGluZSA9IDUzO1xuZXhwb3J0IGNvbnN0IFRpbGRlID0gNTQ7XG5leHBvcnQgY29uc3QgQW5kID0gNTU7XG5leHBvcnQgY29uc3QgQ29uc3QgPSA1NjtcbmV4cG9ydCBjb25zdCBEZWJ1ZyA9IDU3O1xuZXhwb3J0IGNvbnN0IEZhbHNlID0gNTg7XG5leHBvcnQgY29uc3QgSW4gPSA1OTtcbmV4cG9ydCBjb25zdCBJbnN0YW5jZW9mID0gNjA7XG5leHBvcnQgY29uc3QgTmV3ID0gNjE7XG5leHBvcnQgY29uc3QgTnVsbCA9IDYyO1xuZXhwb3J0IGNvbnN0IFVuZGVmaW5lZCA9IDYzO1xuZXhwb3J0IGNvbnN0IE9mID0gNjQ7XG5leHBvcnQgY29uc3QgT3IgPSA2NTtcbmV4cG9ydCBjb25zdCBUcnVlID0gNjY7XG5leHBvcnQgY29uc3QgVHlwZW9mID0gNjc7XG5leHBvcnQgY29uc3QgVm9pZCA9IDY4O1xuZXhwb3J0IGNvbnN0IFdpdGggPSA2OTtcbiIsImltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5cbmV4cG9ydCBjbGFzcyBFeHByZXNzaW9uUGFyc2VyIHtcbiAgcHJpdmF0ZSBjdXJyZW50OiBudW1iZXI7XG4gIHByaXZhdGUgdG9rZW5zOiBUb2tlbltdO1xuICBwcml2YXRlIHNvdXJjZTogc3RyaW5nO1xuXG4gIHB1YmxpYyBwYXJzZSh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHJbXSB7XG4gICAgdGhpcy5jdXJyZW50ID0gMDtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSA9PT0gVG9rZW5UeXBlLkVvZikgcmV0dXJuIFtdO1xuICAgIC8vIE1vc3QgYmluZGluZ3MgaG9sZCBvbmUgZXhwcmVzc2lvbi4gR3JvdyB0aGUgYXJyYXkgb25seSBmb3IgYWRkaXRpb25hbCBzdGF0ZW1lbnRzLlxuICAgIGNvbnN0IGV4cHJlc3Npb25zID0gW3RoaXMuZXhwcmVzc2lvbigpXTtcbiAgICB3aGlsZSAodGhpcy5wZWVrKCkudHlwZSAhPT0gVG9rZW5UeXBlLkVvZikge1xuICAgICAgZXhwcmVzc2lvbnMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgfVxuICAgIHJldHVybiBleHByZXNzaW9ucztcbiAgfVxuXG4gIHByaXZhdGUgbWF0Y2godHlwZTogVG9rZW5JZCk6IFRva2VuIHwgdW5kZWZpbmVkIHtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSA9PT0gdHlwZSkgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlKCk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlICE9PSBUb2tlblR5cGUuRW9mKSB0aGlzLmN1cnJlbnQrKztcbiAgICByZXR1cm4gdG9rZW47XG4gIH1cblxuICBwcml2YXRlIHBlZWsoKTogVG9rZW4ge1xuICAgIHJldHVybiB0aGlzLnRva2Vuc1t0aGlzLmN1cnJlbnRdO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmV2aW91cygpOiBUb2tlbiB7XG4gICAgcmV0dXJuIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCAtIDFdO1xuICB9XG5cbiAgcHJpdmF0ZSBjb25zdW1lKHR5cGU6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IFRva2VuIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIGlmICh0b2tlbi50eXBlID09PSB0eXBlKSByZXR1cm4gdGhpcy5hZHZhbmNlKCk7XG4gICAgcmV0dXJuIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTkVYUEVDVEVEX1RPS0VOLCB0b2tlbiwgeyBtZXNzYWdlOiBtZXNzYWdlLCB0b2tlbjogdG9rZW4ubGV4ZW1lIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgdG9rZW46IFRva2VuLCBhcmdzOiBhbnkgPSB7fSk6IGFueSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIHsgbGluZTogdG9rZW4ubGluZSwgY29sOiB0b2tlbi5jb2wsIHNvdXJjZTogdGhpcy5zb3VyY2UgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9yZWFjaCh0b2tlbnM6IFRva2VuW10sIHNvdXJjZSA9IFwiXCIpOiBFeHByLkV4cHIge1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMuY3VycmVudCA9IDA7XG4gICAgdGhpcy50b2tlbnMgPSB0b2tlbnM7XG5cbiAgICBjb25zdCBuYW1lID0gdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdGVkIGFuIEBlYWNoIHZhcmlhYmxlXCIpO1xuICAgIGNvbnN0IGtleSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLldpdGgpXG4gICAgICA/IHRoaXMuY29uc3VtZShUb2tlblR5cGUuSWRlbnRpZmllciwgJ0V4cGVjdGVkIGEgbmFtZSBhZnRlciBcIndpdGhcIicpIDogbnVsbDtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLk9mLCAnRXhwZWN0ZWQgXCJvZlwiIGluIEBlYWNoJyk7XG4gICAgY29uc3QgaXRlcmFibGUgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLkVvZiwgXCJFeHBlY3RlZCBlbmQgb2YgQGVhY2hcIik7XG5cbiAgICByZXR1cm4gbmV3IEV4cHIuRWFjaChuYW1lLCBrZXksIGl0ZXJhYmxlLCBuYW1lLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBleHByZXNzaW9uKCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgZXhwcmVzc2lvbiA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgIHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5TZW1pY29sb24pKSB7IC8qIHNraXAgc2VwYXJhdG9ycyAqLyB9XG4gICAgcmV0dXJuIGV4cHJlc3Npb247XG4gIH1cblxuICBwcml2YXRlIGFzc2lnbm1lbnQoKTogRXhwci5FeHByIHtcbiAgICBjb25zdCBleHByOiBFeHByLkV4cHIgPSB0aGlzLnBpcGVsaW5lKCk7XG4gICAgaWYgKHByZWNlZGVuY2UodGhpcy5wZWVrKCkudHlwZSkgPT09IEFTU0lHTk1FTlQpIHtcbiAgICAgIGNvbnN0IG9wZXJhdG9yID0gdGhpcy5hZHZhbmNlKCk7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMuYXNzaWdubWVudCgpO1xuICAgICAgLy8gS2VlcCB0aGUgb3JpZ2luYWwgdGFyZ2V0IGluIHRoZSBjb21wb3VuZCBvcGVyYXRpb24uIFRoZSBpbnRlcnByZXRlclxuICAgICAgLy8gY2FuIHRoZW4gcmV1c2UgaXRzIHJlc29sdmVkIHJlY2VpdmVyIGFuZCBpbmRleCBmb3IgdGhlIHdyaXRlLlxuICAgICAgY29uc3QgdmFsdWUgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuRXF1YWxcbiAgICAgICAgPyByaWdodCA6IG5ldyBFeHByLkJpbmFyeShleHByLCBvcGVyYXRvciwgcmlnaHQsIG9wZXJhdG9yLmxpbmUpO1xuICAgICAgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLlZhcmlhYmxlKSByZXR1cm4gbmV3IEV4cHIuQXNzaWduKGV4cHIubmFtZSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuR2V0KSByZXR1cm4gbmV3IEV4cHIuU2V0KGV4cHIuZW50aXR5LCBleHByLmtleSwgdmFsdWUsIGV4cHIubGluZSk7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuSU5WQUxJRF9MVkFMVUUsIG9wZXJhdG9yKTtcbiAgICB9XG4gICAgcmV0dXJuIGV4cHI7XG4gIH1cblxuICBwcml2YXRlIHBpcGVsaW5lKCk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGV4cHIgPSB0aGlzLnRlcm5hcnkoKTtcbiAgICB3aGlsZSAodGhpcy5tYXRjaChUb2tlblR5cGUuUGlwZWxpbmUpKSB7XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgZXhwciA9IG5ldyBFeHByLlBpcGVsaW5lKGV4cHIsIHJpZ2h0LCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIHByaXZhdGUgdGVybmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgaWYgKHRoaXMubWF0Y2goVG9rZW5UeXBlLlF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgdGhlbkV4cHI6IEV4cHIuRXhwciA9IHRoaXMudGVybmFyeSgpO1xuICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5Db2xvbiwgYEV4cGVjdGVkIFwiOlwiIGFmdGVyIHRlcm5hcnkgPyBleHByZXNzaW9uYCk7XG4gICAgICBjb25zdCBlbHNlRXhwcjogRXhwci5FeHByID0gdGhpcy50ZXJuYXJ5KCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuVGVybmFyeShleHByLCB0aGVuRXhwciwgZWxzZUV4cHIsIGV4cHIubGluZSk7XG4gICAgfVxuICAgIHJldHVybiBleHByO1xuICB9XG5cbiAgcHJpdmF0ZSBudWxsQ29hbGVzY2luZygpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmJpbmFyeSgpO1xuICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5RdWVzdGlvblF1ZXN0aW9uKSkge1xuICAgICAgY29uc3QgcmlnaHRFeHByOiBFeHByLkV4cHIgPSB0aGlzLm51bGxDb2FsZXNjaW5nKCk7XG4gICAgICByZXR1cm4gbmV3IEV4cHIuTnVsbENvYWxlc2NpbmcoZXhwciwgcmlnaHRFeHByLCBleHByLmxpbmUpO1xuICAgIH1cbiAgICByZXR1cm4gZXhwcjtcbiAgfVxuXG4gIC8vIEJpbmFyeSBvcGVyYXRvcnMgYXNzb2NpYXRlIHRvIHRoZSBsZWZ0LlxuICBwcml2YXRlIGJpbmFyeShtaW4gPSBBU1NJR05NRU5UICsgMSk6IEV4cHIuRXhwciB7XG4gICAgbGV0IGxlZnQgPSB0aGlzLnVuYXJ5KCk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IHJhbmsgPSBwcmVjZWRlbmNlKHRoaXMucGVlaygpLnR5cGUpO1xuICAgICAgaWYgKHJhbmsgPCBtaW4pIHJldHVybiBsZWZ0O1xuICAgICAgY29uc3Qgb3BlcmF0b3IgPSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgIGNvbnN0IHJpZ2h0ID0gdGhpcy5iaW5hcnkocmFuayArIDEpO1xuICAgICAgY29uc3QgTm9kZSA9IG9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5BbmQgfHwgb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLk9yXG4gICAgICAgID8gRXhwci5Mb2dpY2FsIDogRXhwci5CaW5hcnk7XG4gICAgICBsZWZ0ID0gbmV3IE5vZGUobGVmdCwgb3BlcmF0b3IsIHJpZ2h0LCBvcGVyYXRvci5saW5lKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgc3dpdGNoICh0aGlzLnBlZWsoKS50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UeXBlb2Y6XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkJhbmc6XG4gICAgICBjYXNlIFRva2VuVHlwZS5UaWxkZTpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkRvbGxhcjpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czoge1xuICAgICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMuYWR2YW5jZSgpO1xuICAgICAgICBjb25zdCByaWdodDogRXhwci5FeHByID0gdGhpcy51bmFyeSgpO1xuICAgICAgICByZXR1cm4gb3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlR5cGVvZlxuICAgICAgICAgID8gbmV3IEV4cHIuVHlwZW9mKHJpZ2h0LCBvcGVyYXRvci5saW5lKSA6IG5ldyBFeHByLlVuYXJ5KG9wZXJhdG9yLCByaWdodCwgb3BlcmF0b3IubGluZSk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IGV4cHIgPSB0aGlzLmNhbGwoKTtcbiAgICBjb25zdCBwb3N0Zml4ID0gdGhpcy5wZWVrKCkudHlwZTtcbiAgICBpZiAocG9zdGZpeCAhPT0gVG9rZW5UeXBlLlBsdXNQbHVzICYmIHBvc3RmaXggIT09IFRva2VuVHlwZS5NaW51c01pbnVzKSByZXR1cm4gZXhwcjtcbiAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICByZXR1cm4gbmV3IEV4cHIuUG9zdGZpeChleHByLCBwb3N0Zml4ID09PSBUb2tlblR5cGUuUGx1c1BsdXMgPyAxIDogLTEsIGV4cHIubGluZSk7XG4gIH1cblxuICBwcml2YXRlIGNhbGwoKTogRXhwci5FeHByIHtcbiAgICBsZXQgY29uc3RydWN0ID0gdGhpcy5tYXRjaChUb2tlblR5cGUuTmV3KTtcbiAgICBsZXQgZXhwciA9IHRoaXMucHJpbWFyeSgpO1xuICAgIHdoaWxlICh0cnVlKSB7XG4gICAgICBjb25zdCBvcGVyYXRvciA9IHRoaXMucGVlaygpO1xuICAgICAgY29uc3Qgb3B0aW9uYWwgPSBvcGVyYXRvci50eXBlID09PSBUb2tlblR5cGUuUXVlc3Rpb25Eb3Q7XG4gICAgICBpZiAob3B0aW9uYWwpIHRoaXMuYWR2YW5jZSgpO1xuICAgICAgY29uc3QgdHlwZSA9IG9wdGlvbmFsID8gdGhpcy5wZWVrKCkudHlwZSA6IG9wZXJhdG9yLnR5cGU7XG4gICAgICBpZiAodHlwZSA9PT0gVG9rZW5UeXBlLkxlZnRQYXJlbikge1xuICAgICAgICB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgLy8gT25seSB0aGUgZmlyc3QgYXJndW1lbnQgbGlzdCBiZWxvbmdzIHRvIHRoZSBjb25zdHJ1Y3Rvci5cbiAgICAgICAgY29uc3QgYXJncyA9IHRoaXMuZW50cmllcyhUb2tlblR5cGUuUmlnaHRQYXJlbiwgJ0V4cGVjdGVkIFwiKVwiIGFmdGVyIGFyZ3VtZW50cycpO1xuICAgICAgICBjb25zdCBjbG9zZSA9IHRoaXMucHJldmlvdXMoKTtcbiAgICAgICAgZXhwciA9IGNvbnN0cnVjdCA/IG5ldyBFeHByLk5ldyhleHByLCBhcmdzLCBjb25zdHJ1Y3QubGluZSlcbiAgICAgICAgICA6IG5ldyBFeHByLkNhbGwoZXhwciwgY2xvc2UsIGFyZ3MsIGNsb3NlLmxpbmUsIG9wdGlvbmFsKTtcbiAgICAgICAgY29uc3RydWN0ID0gdW5kZWZpbmVkO1xuICAgICAgfSBlbHNlIGlmICh0eXBlID09PSBUb2tlblR5cGUuTGVmdEJyYWNrZXQpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlKCk7XG4gICAgICAgIGNvbnN0IGtleSA9IHRoaXMuZXhwcmVzc2lvbigpO1xuICAgICAgICB0aGlzLmNvbnN1bWUoVG9rZW5UeXBlLlJpZ2h0QnJhY2tldCwgJ0V4cGVjdGVkIFwiXVwiIGFmdGVyIGFuIGluZGV4Jyk7XG4gICAgICAgIGV4cHIgPSBuZXcgRXhwci5HZXQoZXhwciwga2V5LCBvcGVyYXRvci50eXBlLCBvcGVyYXRvci5saW5lKTtcbiAgICAgIH0gZWxzZSBpZiAob3B0aW9uYWwgfHwgdHlwZSA9PT0gVG9rZW5UeXBlLkRvdCkge1xuICAgICAgICBpZiAoIW9wdGlvbmFsKSB0aGlzLmFkdmFuY2UoKTtcbiAgICAgICAgY29uc3QgbmFtZSA9IHRoaXMucHJvcGVydHlOYW1lKCkgPyB0aGlzLmFkdmFuY2UoKVxuICAgICAgICAgIDogdGhpcy5jb25zdW1lKFRva2VuVHlwZS5JZGVudGlmaWVyLCBcIkV4cGVjdCBwcm9wZXJ0eSBuYW1lIGFmdGVyICcuJ1wiKTtcbiAgICAgICAgZXhwciA9IG5ldyBFeHByLkdldChleHByLCBuZXcgRXhwci5LZXkobmFtZSwgbmFtZS5saW5lKSwgb3BlcmF0b3IudHlwZSwgbmFtZS5saW5lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBjb25zdHJ1Y3QgPyBuZXcgRXhwci5OZXcoZXhwciwgW10sIGNvbnN0cnVjdC5saW5lKSA6IGV4cHI7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gUmVzdG9yZSB0aGUgb3BlbmluZyBwb3NpdGlvbiB3aGVuIHRoZSBwYXJlbnRoZXNlcyBhcmUgYSBncm91cGluZy5cbiAgcHJpdmF0ZSBhcnJvd1BhcmFtcygpOiBUb2tlbltdIHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBzdGFydCA9IHRoaXMuY3VycmVudDtcbiAgICBjb25zdCBwYXJhbXM6IFRva2VuW10gPSBbXTtcbiAgICBpZiAodGhpcy5wZWVrKCkudHlwZSAhPT0gVG9rZW5UeXBlLlJpZ2h0UGFyZW4pIHtcbiAgICAgIGRvIHtcbiAgICAgICAgY29uc3QgcGFyYW0gPSB0aGlzLm1hdGNoKFRva2VuVHlwZS5JZGVudGlmaWVyKTtcbiAgICAgICAgaWYgKCFwYXJhbSkge1xuICAgICAgICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBwYXJhbXMucHVzaChwYXJhbSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuUmlnaHRQYXJlbikgJiYgdGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gcGFyYW1zO1xuICAgIHRoaXMuY3VycmVudCA9IHN0YXJ0O1xuICB9XG5cbiAgLy8gQ2FsbHMsIGxpc3RzIGFuZCBkaWN0aW9uYXJpZXMgc2hhcmUgc2VwYXJhdG9yIGFuZCBzcHJlYWQgc3ludGF4LlxuICBwcml2YXRlIGVudHJpZXMoY2xvc2U6IFRva2VuSWQsIG1lc3NhZ2U6IHN0cmluZyk6IEV4cHIuRXhwcltdIHtcbiAgICBjb25zdCB2YWx1ZXM6IEV4cHIuRXhwcltdID0gW107XG4gICAgaWYgKHRoaXMucGVlaygpLnR5cGUgIT09IGNsb3NlKSB7XG4gICAgICBkbyB7XG4gICAgICAgIGlmICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Eb3REb3REb3QpKSB7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU3ByZWFkKHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSkpO1xuICAgICAgICB9IGVsc2UgaWYgKGNsb3NlID09PSBUb2tlblR5cGUuUmlnaHRCcmFjZSkge1xuICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMucHJvcGVydHlLZXkoKTtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMubWF0Y2goVG9rZW5UeXBlLkNvbG9uKSA/IHRoaXMuZXhwcmVzc2lvbigpIDogbmV3IEV4cHIuVmFyaWFibGUoa2V5LCBrZXkubGluZSk7XG4gICAgICAgICAgdmFsdWVzLnB1c2gobmV3IEV4cHIuU2V0KG51bGwsIG5ldyBFeHByLktleShrZXksIGtleS5saW5lKSwgdmFsdWUsIGtleS5saW5lKSk7XG4gICAgICAgIH0gZWxzZSB2YWx1ZXMucHVzaCh0aGlzLmV4cHJlc3Npb24oKSk7XG4gICAgICB9IHdoaWxlICh0aGlzLm1hdGNoKFRva2VuVHlwZS5Db21tYSkpO1xuICAgIH1cbiAgICB0aGlzLmNvbnN1bWUoY2xvc2UsIG1lc3NhZ2UpO1xuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwcml2YXRlIHByb3BlcnR5TmFtZSgpIHtcbiAgICBjb25zdCB0b2tlbiA9IHRoaXMucGVlaygpO1xuICAgIC8vIFRoZSBzeW1ib2xpYyAmJiBhbmQgfHwgdG9rZW5zIHNoYXJlIElEcyB3aXRoIGtleXdvcmQgYWxpYXNlcy5cbiAgICByZXR1cm4gdG9rZW4udHlwZSA9PT0gVG9rZW5UeXBlLklkZW50aWZpZXIgfHwgKHRva2VuLnR5cGUgPj0gVG9rZW5UeXBlLkFuZCAmJiB0b2tlbi5saXRlcmFsICE9IG51bGwpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcmltYXJ5KCk6IEV4cHIuRXhwciB7XG4gICAgY29uc3QgdG9rZW4gPSB0aGlzLmFkdmFuY2UoKTtcbiAgICBjb25zdCBsaW5lID0gdG9rZW4ubGluZTtcbiAgICBzd2l0Y2ggKHRva2VuLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkZhbHNlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbChmYWxzZSwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5UcnVlOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0cnVlLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk51bGw6IHJldHVybiBuZXcgRXhwci5MaXRlcmFsKG51bGwsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVW5kZWZpbmVkOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh1bmRlZmluZWQsIGxpbmUpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTnVtYmVyOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU3RyaW5nOiByZXR1cm4gbmV3IEV4cHIuTGl0ZXJhbCh0b2tlbi5saXRlcmFsLCBsaW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlRlbXBsYXRlOiByZXR1cm4gbmV3IEV4cHIuVGVtcGxhdGUodG9rZW4ubGl0ZXJhbCwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5JZGVudGlmaWVyOlxuICAgICAgICBpZiAodGhpcy5tYXRjaChUb2tlblR5cGUuQXJyb3cpKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihbdG9rZW5dLCB0aGlzLmV4cHJlc3Npb24oKSwgbGluZSk7XG4gICAgICAgIHJldHVybiBuZXcgRXhwci5WYXJpYWJsZSh0b2tlbiwgbGluZSk7XG4gICAgICBjYXNlIFRva2VuVHlwZS5MZWZ0UGFyZW46IHtcbiAgICAgICAgY29uc3QgcGFyYW1zID0gdGhpcy5hcnJvd1BhcmFtcygpO1xuICAgICAgICBpZiAocGFyYW1zKSByZXR1cm4gbmV3IEV4cHIuQXJyb3dGdW5jdGlvbihwYXJhbXMsIHRoaXMuZXhwcmVzc2lvbigpLCB0aGlzLnByZXZpb3VzKCkubGluZSk7XG4gICAgICAgIGNvbnN0IGV4cHIgPSB0aGlzLmV4cHJlc3Npb24oKTtcbiAgICAgICAgdGhpcy5jb25zdW1lKFRva2VuVHlwZS5SaWdodFBhcmVuLCAnRXhwZWN0ZWQgXCIpXCIgYWZ0ZXIgZXhwcmVzc2lvbicpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuR3JvdXBpbmcoZXhwciwgZXhwci5saW5lKTtcbiAgICAgIH1cbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRCcmFjZTogcmV0dXJuIHRoaXMuZGljdGlvbmFyeSgpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVmdEJyYWNrZXQ6IHtcbiAgICAgICAgY29uc3QgdmFsdWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNrZXQsICdFeHBlY3RlZCBcIl1cIiBhZnRlciBhcnJheScpO1xuICAgICAgICByZXR1cm4gbmV3IEV4cHIuTGlzdCh2YWx1ZXMsIHZhbHVlcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICAgICAgfVxuICAgICAgY2FzZSBUb2tlblR5cGUuVm9pZDogcmV0dXJuIG5ldyBFeHByLlZvaWQodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkRlYnVnOiByZXR1cm4gbmV3IEV4cHIuRGVidWcodGhpcy5leHByZXNzaW9uKCksIHRoaXMucHJldmlvdXMoKS5saW5lKTtcbiAgICAgIGRlZmF1bHQ6IHJldHVybiB0aGlzLmVycm9yKEtFcnJvckNvZGUuRVhQRUNURURfRVhQUkVTU0lPTiwgdG9rZW4sIHsgdG9rZW46IHRva2VuLmxleGVtZSB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGljdGlvbmFyeSgpOiBFeHByLkV4cHIge1xuICAgIGNvbnN0IGxpbmUgPSB0aGlzLnByZXZpb3VzKCkubGluZTtcbiAgICBjb25zdCBwcm9wZXJ0aWVzID0gdGhpcy5lbnRyaWVzKFRva2VuVHlwZS5SaWdodEJyYWNlLCAnRXhwZWN0ZWQgXCJ9XCIgYWZ0ZXIgb2JqZWN0Jyk7XG4gICAgcmV0dXJuIG5ldyBFeHByLkRpY3Rpb25hcnkocHJvcGVydGllcywgcHJvcGVydGllcy5sZW5ndGggPyBsaW5lIDogdGhpcy5wcmV2aW91cygpLmxpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9wZXJ0eUtleSgpOiBUb2tlbiB7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5wZWVrKCk7XG4gICAgY29uc3QgbmFtZWQgPSB0aGlzLnByb3BlcnR5TmFtZSgpICYmIHRoaXMudG9rZW5zW3RoaXMuY3VycmVudCArIDFdLnR5cGUgPT09IFRva2VuVHlwZS5Db2xvbjtcbiAgICBpZiAoIW5hbWVkICYmIGtleS50eXBlICE9PSBUb2tlblR5cGUuSWRlbnRpZmllciAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLlN0cmluZyAmJiBrZXkudHlwZSAhPT0gVG9rZW5UeXBlLk51bWJlcikge1xuICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVksIGtleSwgeyB0b2tlbjoga2V5LmxleGVtZSB9KTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYWR2YW5jZSgpO1xuICB9XG59XG4iLCJpbXBvcnQgeyBVTkVYUEVDVEVEX0VPRiwgVU5URVJNSU5BVEVEX0NPTU1FTlQsIFVOVEVSTUlOQVRFRF9TVFJJTkcgfSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IsIHR5cGUgS2FzcGVyRXJyb3JPcHRpb25zIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcblxuLy8gRW5kIG9mZnNldCBhZnRlciBhIGNvbW1lbnQgc3RhcnRpbmcgYXQgdGhlIHNsYXNoLCB6ZXJvIGZvciBkaXZpc2lvbixcbi8vIG9yIC0xIGZvciBhbiB1bnRlcm1pbmF0ZWQgYmxvY2suIExpbmUgY29tbWVudHMgY2FuIGVuZCBhdCBFT0YuXG5leHBvcnQgZnVuY3Rpb24gY29tbWVudEVuZCh0ZXh0OiBzdHJpbmcsIHNsYXNoOiBudW1iZXIpIHtcbiAgY29uc3Qga2luZCA9IHRleHRbc2xhc2ggKyAxXTtcbiAgaWYgKGtpbmQgIT09IFwiL1wiICYmIGtpbmQgIT09IFwiKlwiKSByZXR1cm4gMDtcbiAgY29uc3QgbGluZSA9IGtpbmQgPT09IFwiL1wiO1xuICBjb25zdCBlbmQgPSB0ZXh0LmluZGV4T2YobGluZSA/IFwiXFxuXCIgOiBcIiovXCIsIHNsYXNoICsgMik7XG4gIHJldHVybiBlbmQgPCAwID8gKGxpbmUgPyB0ZXh0Lmxlbmd0aCA6IC0xKSA6IGVuZCArIChsaW5lID8gMSA6IDIpO1xufVxuXG4vLyBzdGFydCBwb2ludHMganVzdCBwYXN0IHRoZSBvcGVuZXIuIENvdW50IGluZGl2aWR1YWwgb2JqZWN0IGJyYWNlcywgaWdub3Jpbmdcbi8vIGRlbGltaXRlcnMgaW5zaWRlIHRoZSBzdHJpbmcgYW5kIGNvbW1lbnQgZm9ybXMgYWNjZXB0ZWQgYnkgU2Nhbm5lci5cbmV4cG9ydCBmdW5jdGlvbiBpbnRlcnBvbGF0aW9uRW5kKHRleHQ6IHN0cmluZywgc3RhcnQ6IG51bWJlciwgcmF3PzogS2FzcGVyRXJyb3JPcHRpb25zKSB7XG4gIGxldCBkZXB0aCA9IDAsIHF1b3RlID0gXCJcIjtcbiAgZm9yIChsZXQgaSA9IHN0YXJ0OyBpIDwgdGV4dC5sZW5ndGg7IGkrKykge1xuICAgIGxldCBjID0gdGV4dFtpXTtcbiAgICBpZiAocmF3ICYmIGMgPT09IFwiJlwiKSB7XG4gICAgICBpZiAodGV4dC5zdGFydHNXaXRoKFwiJnF1b3Q7XCIsIGkpKSBjID0gJ1wiJztcbiAgICAgIGlmICh0ZXh0LnN0YXJ0c1dpdGgoXCImYXBvcztcIiwgaSkpIGMgPSBcIidcIjtcbiAgICB9XG4gICAgaWYgKHF1b3RlKSB7XG4gICAgICBpZiAoYyA9PT0gcXVvdGUpIHF1b3RlID0gXCJcIjtcbiAgICB9IGVsc2UgaWYgKGMgPT09ICdcIicgfHwgYyA9PT0gXCInXCIgfHwgYyA9PT0gXCJgXCIpIHF1b3RlID0gYztcbiAgICBlbHNlIGlmIChjID09PSBcIntcIikgZGVwdGgrKztcbiAgICBlbHNlIGlmIChjID09PSBcIn1cIikge1xuICAgICAgaWYgKGRlcHRoKSBkZXB0aC0tO1xuICAgICAgZWxzZSBpZiAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiB8fCB0ZXh0W2kgKyAxXSA9PT0gXCJ9XCIpIHJldHVybiBpO1xuICAgIH0gZWxzZSBpZiAoYyA9PT0gXCIvXCIpIHtcbiAgICAgIGNvbnN0IGVuZCA9IGNvbW1lbnRFbmQodGV4dCwgaSk7XG4gICAgICBpZiAoZW5kIDwgMCkgdGhyb3cgbmV3IEthc3BlckVycm9yKFVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgcmF3KTtcbiAgICAgIGlmIChlbmQpIGkgPSBlbmQgLSAxO1xuICAgIH1cbiAgfVxuICBpZiAocXVvdGUpIHRocm93IG5ldyBLYXNwZXJFcnJvcihVTlRFUk1JTkFURURfU1RSSU5HLCB7IHF1b3RlOiBxdW90ZSB9LCByYXcpO1xuICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IFwiVW5jbG9zZWQgaW50ZXJwb2xhdGlvblwiIH0sIHJhdyk7XG59XG4iLCJleHBvcnQgY29uc3QgZGVzY3JpcHRvciA9IE9iamVjdC5nZXRPd25Qcm9wZXJ0eURlc2NyaXB0b3I7XG5cbmV4cG9ydCBmdW5jdGlvbiBpc0RpZ2l0KGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gY29kZSA+PSA0OCAmJiBjb2RlIDw9IDU3O1xufVxuXG4vLyBBU0NJSSBsZXR0ZXJzLCBkb2xsYXIgc2lnbiBhbmQgdW5kZXJzY29yZSBhcmUgdmFsaWQgaWRlbnRpZmllciBzdGFydHMuXG5leHBvcnQgZnVuY3Rpb24gaXNBbHBoYShjb2RlOiBudW1iZXIpOiBib29sZWFuIHtcbiAgcmV0dXJuIChjb2RlID49IDk3ICYmIGNvZGUgPD0gMTIyKSB8fCAoY29kZSA+PSA2NSAmJiBjb2RlIDw9IDkwKSB8fCBjb2RlID09PSAzNiB8fCBjb2RlID09PSA5NTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzQWxwaGFOdW1lcmljKGNvZGU6IG51bWJlcik6IGJvb2xlYW4ge1xuICByZXR1cm4gaXNBbHBoYShjb2RlKSB8fCBpc0RpZ2l0KGNvZGUpO1xufVxuIiwiaW1wb3J0IHsgaXNBbHBoYSwgaXNBbHBoYU51bWVyaWMsIGlzRGlnaXQgfSBmcm9tIFwiLi91dGlsc1wiO1xuaW1wb3J0IHsgY29tbWVudEVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCB7IGRlZmluaXRpb25zLCBUb2tlbiwgdHlwZSBUb2tlblR5cGUgYXMgVG9rZW5JZCB9IGZyb20gXCIuL3R5cGVzL3Rva2VuXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5cbi8vIEluZGV4IGNoaWxkcmVuIGJ5IGNoYXJhY3RlciBjb2RlLiBBIGxlYWYgaGFzIGxlbmd0aCB6ZXJvLlxuaW50ZXJmYWNlIE9wZXJhdG9yIGV4dGVuZHMgQXJyYXk8T3BlcmF0b3I+IHtcbiAgdHlwZT86IFRva2VuSWQ7XG59XG5cbi8vIEVhY2ggcHJlZml4IG9mIGEgbXVsdGktY2hhcmFjdGVyIG9wZXJhdG9yIGlzIGl0c2VsZiBhIHZhbGlkIHRva2VuLlxuLy8gQnVpbGQgYSBwcmVmaXggdHJlZSBvbmNlIHRvIG1hdGNoIHRoZSBsb25nZXN0IHNwZWxsaW5nIHdpdGhvdXQgbWFraW5nXG4vLyB0ZW1wb3Jhcnkgc3Vic3RyaW5ncyBvbiBlYWNoIHNjYW4uXG5mdW5jdGlvbiBsb29rdXBUYWJsZXMoKSB7XG4gIGNvbnN0IHdvcmRzOiBSZWNvcmQ8c3RyaW5nLCBUb2tlbklkPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIGNvbnN0IHJvb3Q6IE9wZXJhdG9yID0gW107XG4gIGRlZmluaXRpb25zLmZvckVhY2goKFtuYW1lLCAsIC4uLnN5bWJvbHNdLCBpbmRleCkgPT4ge1xuICAgIGNvbnN0IHR5cGUgPSBpbmRleCBhcyBUb2tlbklkO1xuICAgIGlmICh0eXBlID49IFRva2VuVHlwZS5BbmQpIHdvcmRzW25hbWUudG9Mb3dlckNhc2UoKV0gPSB0eXBlO1xuICAgIGZvciAoY29uc3Qgc3ltYm9sIG9mIHN5bWJvbHMpIHtcbiAgICAgIGxldCBub2RlID0gcm9vdDtcbiAgICAgIGZvciAoY29uc3QgY2hhciBvZiBzeW1ib2wpIHtcbiAgICAgICAgbm9kZSA9IG5vZGVbY2hhci5jaGFyQ29kZUF0KDApXSA/Pz0gW107XG4gICAgICB9XG4gICAgICBub2RlLnR5cGUgPSB0eXBlO1xuICAgIH1cbiAgfSk7XG4gIHJldHVybiB7IHdvcmRzOiB3b3Jkcywgb3BlcmF0b3JzOiByb290IH07XG59XG5jb25zdCB0YWJsZXMgPSAvKiBAX19QVVJFX18gKi8gbG9va3VwVGFibGVzKCk7XG5cbi8vIFN0aWNreSBtYXRjaGluZyBzdGFydHMgYXQgdGhlIGRpZ2l0IGFscmVhZHkgcmVjb2duaXplZCBieSB0aGUgc2Nhbm5lci5cbi8vIEtlZXAgdGhlIGZ1bGwgc3BlbGxpbmcsIGluY2x1ZGluZyBhbnkgaW5jb21wbGV0ZSBleHBvbmVudCwgaW4gb25lIHRva2VuLlxuY29uc3QgbnVtYmVyID0gL1xcZCsoPzpcXC5cXGQrKT8oPzpbZUVdWystXT9cXGQqKT8veTtcblxuZXhwb3J0IGNsYXNzIFNjYW5uZXIge1xuICAvKiogU291cmNlIGZyb20gdGhlIG1vc3QgcmVjZW50IHNjYW4uICovXG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgLyoqIFRva2VucyBlbWl0dGVkIHNvIGZhciwgaW5jbHVkaW5nIGEgcGFydGlhbCByZXN1bHQgaWYgc2Nhbm5pbmcgZmFpbHMuICovXG4gIHB1YmxpYyB0b2tlbnM6IFRva2VuW107XG5cbiAgcHVibGljIHNjYW4oc291cmNlOiBzdHJpbmcpOiBUb2tlbltdIHtcbiAgICB0aGlzLnNvdXJjZSA9IHNvdXJjZTtcbiAgICBjb25zdCB0b2tlbnM6IFRva2VuW10gPSBbXTtcbiAgICB0aGlzLnRva2VucyA9IHRva2VucztcbiAgICAvLyBDb2x1bW5zIGNvdW50IGZyb20gdGhlIG1vc3QgcmVjZW50IG5ld2xpbmUgdG8gdGhlIGVuZCBvZiBlYWNoIHRva2VuLlxuICAgIGxldCBjdXJyZW50ID0gMCwgbGluZSA9IDEsIGxpbmVTdGFydCA9IDA7XG5cbiAgICB3aGlsZSAoY3VycmVudCA8IHNvdXJjZS5sZW5ndGgpIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gY3VycmVudDtcbiAgICAgIGNvbnN0IGNoYXIgPSBzb3VyY2VbY3VycmVudCsrXTtcbiAgICAgIGlmIChjaGFyID09PSBcIlxcblwiKSB7XG4gICAgICAgIGxpbmUrKztcbiAgICAgICAgbGluZVN0YXJ0ID0gY3VycmVudDtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBpZiAoY2hhciA9PT0gXCIgXCIgfHwgY2hhciA9PT0gXCJcXHRcIiB8fCBjaGFyID09PSBcIlxcclwiKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgY29kZSA9IHNvdXJjZS5jaGFyQ29kZUF0KHN0YXJ0KTtcbiAgICAgIGNvbnN0IGNvbW1lbnQgPSBjaGFyID09PSBcIi9cIiAmJiBjb21tZW50RW5kKHNvdXJjZSwgc3RhcnQpO1xuICAgICAgbGV0IHR5cGU6IFRva2VuSWQsIHRleHQ6IHN0cmluZywgbGl0ZXJhbDogc3RyaW5nIHwgbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gICAgICBpZiAoY29tbWVudCB8fCBjaGFyID09PSBcIidcIiB8fCBjaGFyID09PSAnXCInIHx8IGNoYXIgPT09IFwiYFwiKSB7XG4gICAgICAgIC8vIE9ubHkgc3RyaW5ncyBhbmQgY29tbWVudHMgY2FuIHNwYW4gbGluZXMuIEEgbWlzc2luZyB0ZXJtaW5hdG9yXG4gICAgICAgIC8vIHN0aWxsIGFkdmFuY2VzIHRvIEVPRiBzbyB0aGUgZGlhZ25vc3RpYyBoYXMgdGhlIHJpZ2h0IGxvY2F0aW9uLlxuICAgICAgICBjb25zdCBlbmQgPSBjb21tZW50IHx8IHNvdXJjZS5pbmRleE9mKGNoYXIsIGN1cnJlbnQpO1xuICAgICAgICB3aGlsZSAoY3VycmVudCA8IChlbmQgPCAwID8gc291cmNlLmxlbmd0aCA6IGVuZCkpIHtcbiAgICAgICAgICBpZiAoc291cmNlW2N1cnJlbnQrK10gPT09IFwiXFxuXCIpIHtcbiAgICAgICAgICAgIGxpbmUrKztcbiAgICAgICAgICAgIGxpbmVTdGFydCA9IGN1cnJlbnQ7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChlbmQgPCAwKSB7XG4gICAgICAgICAgY29uc3QgbG9jYXRpb24gPSB7IHNvdXJjZTogc291cmNlLCBsaW5lOiBsaW5lLCBjb2w6IGN1cnJlbnQgLSBsaW5lU3RhcnQgKyAxIH07XG4gICAgICAgICAgaWYgKGNvbW1lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5ULCB7fSwgbG9jYXRpb24pO1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9TVFJJTkcsIHsgcXVvdGU6IGNoYXIgfSwgbG9jYXRpb24pO1xuICAgICAgICB9XG4gICAgICAgIGlmIChjb21tZW50KSBjb250aW51ZTtcbiAgICAgICAgdHlwZSA9IGNoYXIgPT09IFwiYFwiID8gVG9rZW5UeXBlLlRlbXBsYXRlIDogVG9rZW5UeXBlLlN0cmluZztcbiAgICAgICAgY3VycmVudCsrO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQuc2xpY2UoMSwgLTEpO1xuICAgICAgfSBlbHNlIGlmIChpc0FscGhhKGNvZGUpKSB7XG4gICAgICAgIHdoaWxlIChpc0FscGhhTnVtZXJpYyhzb3VyY2UuY2hhckNvZGVBdChjdXJyZW50KSkpIGN1cnJlbnQrKztcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICAgIHR5cGUgPSB0YWJsZXMud29yZHNbdGV4dC50b0xvd2VyQ2FzZSgpXSA/PyBUb2tlblR5cGUuSWRlbnRpZmllcjtcbiAgICAgICAgbGl0ZXJhbCA9IHRleHQ7XG4gICAgICB9IGVsc2UgaWYgKGlzRGlnaXQoY29kZSkpIHtcbiAgICAgICAgbnVtYmVyLmxhc3RJbmRleCA9IHN0YXJ0O1xuICAgICAgICBudW1iZXIudGVzdChzb3VyY2UpO1xuICAgICAgICBjdXJyZW50ID0gbnVtYmVyLmxhc3RJbmRleDtcbiAgICAgICAgdGV4dCA9IHNvdXJjZS5zbGljZShzdGFydCwgY3VycmVudCk7XG4gICAgICAgIHR5cGUgPSBUb2tlblR5cGUuTnVtYmVyO1xuICAgICAgICBsaXRlcmFsID0gTnVtYmVyKHRleHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbGV0IG9wID0gdGFibGVzLm9wZXJhdG9yc1tjb2RlXTtcbiAgICAgICAgaWYgKCFvcCkge1xuICAgICAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlVORVhQRUNURURfQ0hBUkFDVEVSLCB7IGNoYXI6IGNoYXIgfSxcbiAgICAgICAgICAgIHsgc291cmNlOiBzb3VyY2UsIGxpbmU6IGxpbmUsIGNvbDogY3VycmVudCAtIGxpbmVTdGFydCArIDEgfSk7XG4gICAgICAgIH1cbiAgICAgICAgd2hpbGUgKG9wLmxlbmd0aCkge1xuICAgICAgICAgIGNvbnN0IGxvbmdlciA9IG9wW3NvdXJjZS5jaGFyQ29kZUF0KGN1cnJlbnQpXTtcbiAgICAgICAgICBpZiAoIWxvbmdlcikgYnJlYWs7XG4gICAgICAgICAgY3VycmVudCsrO1xuICAgICAgICAgIG9wID0gbG9uZ2VyO1xuICAgICAgICB9XG4gICAgICAgIHR5cGUgPSBvcC50eXBlO1xuICAgICAgICB0ZXh0ID0gc291cmNlLnNsaWNlKHN0YXJ0LCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICAgIHRva2Vucy5wdXNoKG5ldyBUb2tlbih0eXBlLCB0ZXh0LCBsaXRlcmFsLCBsaW5lLCBjdXJyZW50IC0gbGluZVN0YXJ0ICsgMSkpO1xuICAgIH1cbiAgICB0b2tlbnMucHVzaChuZXcgVG9rZW4oVG9rZW5UeXBlLkVvZiwgXCJcIiwgbnVsbCwgbGluZSwgMCkpO1xuICAgIHJldHVybiB0b2tlbnM7XG4gIH1cbn1cbiIsIi8vIFY4IG1heSBrZWVwIGV2ZXJ5IHJlY2VpdmVyIG9uIHRoZSBjYWxsIHN0YWNrIHJlYWNoYWJsZSB2aWEgc2lnbmFsLnJlYXNvbi5cbi8vIFJlc29sdmUgdGhlIGxhenkgc3RhY2sgYmVmb3JlIHNoYXJpbmcgYSBmcmVzaCBjYW5jZWxsYXRpb24gd2l0aCBsaXN0ZW5lcnMuXG5leHBvcnQgZnVuY3Rpb24gYWJvcnRPd25lcihvd25lcj86IEFib3J0Q29udHJvbGxlcikge1xuICBpZiAoIW93bmVyKSByZXR1cm47XG4gIGNvbnN0IHJlYXNvbiA9IG5ldyBET01FeGNlcHRpb24oXCJPcGVyYXRpb24gYWJvcnRlZFwiLCBcIkFib3J0RXJyb3JcIik7XG4gIHRyeSB7IHZvaWQgcmVhc29uLnN0YWNrOyB9IGNhdGNoIHsgLyogY3VzdG9tIHN0YWNrIGZvcm1hdHRlciAqLyB9XG4gIG93bmVyLmFib3J0KHJlYXNvbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvbkFib3J0KHNpZ25hbDogQWJvcnRTaWduYWwgfCB1bmRlZmluZWQsIHN0b3A6ICgpID0+IHZvaWQpIHtcbiAgaWYgKHNpZ25hbD8uYWJvcnRlZCkgc3RvcCgpO1xuICBlbHNlIHNpZ25hbD8uYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3AsIHsgb25jZTogdHJ1ZSB9KTtcbn1cbiIsIi8vLyA8cmVmZXJlbmNlIGxpYj1cImVzMjAyMS53ZWFrcmVmXCIgLz5cblxuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcblxuZXhwb3J0IHR5cGUgRXJyb3JQaGFzZSA9ICdyZW5kZXInIHwgJ3dhdGNoZXInIHwgJ2V2ZW50JztcblxuZXhwb3J0IHR5cGUgRXJyb3JIYW5kbGVyRm4gPSAoXG4gIGVycm9yOiBFcnJvcixcbiAgY29udGV4dDogeyBjb21wb25lbnQ/OiBhbnk7IHBoYXNlOiBFcnJvclBoYXNlIH1cbikgPT4gdm9pZDtcblxubGV0IGdsb2JhbEhhbmRsZXI6IEVycm9ySGFuZGxlckZuIHwgbnVsbCA9IG51bGw7XG5cbmV4cG9ydCBmdW5jdGlvbiBzZXRFcnJvckhhbmRsZXIoaGFuZGxlcjogRXJyb3JIYW5kbGVyRm4gfCB1bmRlZmluZWQpOiB2b2lkIHtcbiAgZ2xvYmFsSGFuZGxlciA9IGhhbmRsZXIgPz8gbnVsbDtcbn1cblxuLy8gVGhyb3duIHZhbHVlcyBtYXkgbGFjayBhIHByb3RvdHlwZSBvciB0aHJvdyBkdXJpbmcgY29udmVyc2lvbi5cbmZ1bmN0aW9uIG5vcm1hbGl6ZShlcnJvcjogdW5rbm93bikge1xuICB0cnkgeyByZXR1cm4gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yIDogbmV3IEVycm9yKFN0cmluZyhlcnJvcikpOyB9XG4gIGNhdGNoIHsgcmV0dXJuIG5ldyBFcnJvcihcIlVua25vd24gZXJyb3JcIik7IH1cbn1cblxudHlwZSBSZXBvcnQgPSAoZXJyb3I6IHVua25vd24pID0+IHZvaWQ7XG4vLyBDb25zdW1lcnMgdGFyZ2V0aW5nIEVTMjAyMCBuZWVkIG5vIGFtYmllbnQgV2Vha1JlZiBkZWNsYXJhdGlvbi5cbnR5cGUgUmVmZXJlbmNlPFQ+ID0geyBkZXJlZigpOiBUIHwgdW5kZWZpbmVkIH07XG5jb25zdCBoYW5kbGVycyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgV2Vha01hcDxvYmplY3QsIFdlYWtNYXA8UmVmZXJlbmNlPG9iamVjdD4sIFJlcG9ydD4+KCk7XG5cbmV4cG9ydCBmdW5jdGlvbiB3ZWFrPFQgZXh0ZW5kcyBvYmplY3Q+KG93bmVyOiBUKTogUmVmZXJlbmNlPFQ+IHwgZmFsc2Uge1xuICByZXR1cm4gdHlwZW9mIFdlYWtSZWYgIT09IFwidW5kZWZpbmVkXCIgJiYgbmV3IFdlYWtSZWYob3duZXIpO1xufVxuXG4vLyBBIHBlbmRpbmcgcHJvbWlzZSBjYW4gb3V0bGl2ZSBhbiBlbnRpcmUgYXBwLiBLZWVwIHRoZSByZXBvcnRlciBhbGl2ZSBvbmx5XG4vLyB3aGlsZSBib3RoIGl0cyBvd25lciBhbmQgdGhpcyBwYXJ0aWN1bGFyIHByb21pc2UgcmVhY3Rpb24gYXJlIHJlYWNoYWJsZS5cbmZ1bmN0aW9uIHJlamVjdChyZWY6IFJlZmVyZW5jZTxvYmplY3Q+LCBlcnJvcjogdW5rbm93bikge1xuICBjb25zdCBvd25lciA9IHJlZi5kZXJlZigpO1xuICBpZiAob3duZXIpIGhhbmRsZXJzLmdldChvd25lcik/LmdldChyZWYpPy4oZXJyb3IpO1xufVxuXG4vLyBLZWVwIGF3YWl0IGluIGl0cyBvd24gZnJhbWUgc28gYSBzdXNwZW5kZWQgY29udGludWF0aW9uIGNhbm5vdCByZXRhaW4gdGhlXG4vLyBvd25lci4gTmF0aXZlIGFzc2ltaWxhdGlvbiBhbHNvIGhhbmRsZXMgdGhlbmFibGVzIHdpdGhvdXQgcmVhZGluZyB0aGVuIHR3aWNlLlxuYXN5bmMgZnVuY3Rpb24gc2V0dGxlKHJlc3VsdDogdW5rbm93biwgcmVwb3J0OiBSZXBvcnQpIHtcbiAgdHJ5IHsgYXdhaXQgcmVzdWx0OyB9IGNhdGNoIChlcnJvcikgeyByZXBvcnQoZXJyb3IpOyB9XG59XG5cbmZ1bmN0aW9uIHJlbmRlckZhaWx1cmUob3duZXI6IG9iamVjdCB8IHVuZGVmaW5lZCwgZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG9ic2VydmVSZXN1bHQocmVzdWx0OiB1bmtub3duLCBvd25lcj86IG9iamVjdCwgcmVwb3J0PzogUmVwb3J0KSB7XG4gIGlmICghcmVzdWx0IHx8ICh0eXBlb2YgcmVzdWx0ICE9PSBcIm9iamVjdFwiICYmIHR5cGVvZiByZXN1bHQgIT09IFwiZnVuY3Rpb25cIikpIHJldHVybjtcbiAgLy8gQXZvaWQgc2NoZWR1bGluZyB3b3JrIGZvciBzeW5jaHJvbm91cyBvYmplY3QgcmVzdWx0cy4gRm9yIGEgY3VzdG9tXG4gIC8vIHRoZW5hYmxlLCByZWFkIHRoZSBtZXRob2Qgb25jZSBhbmQga2VlcCBvbmx5IGl0cyBhZG9wdGVkIHByb21pc2UuXG4gIHRyeSB7XG4gICAgaWYgKCEocmVzdWx0IGluc3RhbmNlb2YgUHJvbWlzZSkpIHtcbiAgICAgIGNvbnN0IHRoZW4gPSAocmVzdWx0IGFzIFByb21pc2VMaWtlPHVua25vd24+KS50aGVuO1xuICAgICAgaWYgKHR5cGVvZiB0aGVuICE9PSBcImZ1bmN0aW9uXCIpIHJldHVybjtcbiAgICAgIHJlc3VsdCA9IFByb21pc2UucmVzb2x2ZSh7IHRoZW46IEZ1bmN0aW9uLnByb3RvdHlwZS5iaW5kLmNhbGwodGhlbiwgcmVzdWx0KSB9KTtcbiAgICB9XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgcmVzdWx0ID0gUHJvbWlzZS5yZWplY3QoZXJyb3IpO1xuICB9XG4gIHJlcG9ydCA/Pz0gcmVuZGVyRmFpbHVyZS5iaW5kKG51bGwsIG93bmVyKTtcbiAgY29uc3QgcmVmID0gb3duZXIgJiYgd2Vhayhvd25lcik7XG4gIGlmIChyZWYpIHtcbiAgICBsZXQgcGVuZGluZyA9IGhhbmRsZXJzLmdldChvd25lcik7XG4gICAgaWYgKCFwZW5kaW5nKSBoYW5kbGVycy5zZXQob3duZXIsIHBlbmRpbmcgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBwZW5kaW5nLnNldChyZWYsIHJlcG9ydCk7XG4gICAgLy8gQSBjbG9zdXJlIGhlcmUgY2FuIGNhcHR1cmUgb3duZXIgYWZ0ZXIgbWluaWZpZXIgaW5saW5pbmcuXG4gICAgcmVwb3J0ID0gcmVqZWN0LmJpbmQobnVsbCwgcmVmKTtcbiAgfVxuICB2b2lkIHNldHRsZShyZXN1bHQsIHJlcG9ydCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBydW5UYXNrKGluc3RhbmNlOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHRhc2s6ICgoKSA9PiB2b2lkKSB8IFwib25DaGFuZ2VzXCIgfCBcIm9uUmVuZGVyXCIgfCBcIm9uRGVzdHJveVwiKSB7XG4gIHRyeSB7XG4gICAgb2JzZXJ2ZVJlc3VsdCh0eXBlb2YgdGFzayA9PT0gXCJmdW5jdGlvblwiID8gdGFzaygpIDogaW5zdGFuY2VbdGFza10/LigpLCBpbnN0YW5jZSk7XG4gIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIGluc3RhbmNlKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaGFuZGxlRXJyb3IoZXJyb3I6IHVua25vd24sIHBoYXNlOiBFcnJvclBoYXNlLCBjb21wb25lbnQ/OiBhbnkpOiB2b2lkIHtcbiAgY29uc3QgZXJyID0gbm9ybWFsaXplKGVycm9yKTtcbiAgY29uc3QgbG9nID0gKCkgPT4ge1xuICAgIHRyeSB7IGNvbnNvbGUuZXJyb3IoYFtLYXNwZXJdIEVycm9yIGR1cmluZyAke3BoYXNlfTpgLCBlcnIpOyB9XG4gICAgY2F0Y2ggeyAvKiBhIGJyb2tlbiBsb2dnZXIgbXVzdCBub3QgaW50ZXJydXB0IG90aGVyIGFwcGxpY2F0aW9ucyAqLyB9XG4gIH07XG4gIGNvbnN0IGZhbGxiYWNrID0gKCkgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoYW5kbGVyID0gY29tcG9uZW50Py50cmFuc3BpbGVyPy5vbkVycm9yID8/IGdsb2JhbEhhbmRsZXI7XG4gICAgICBpZiAoaGFuZGxlcikgcmV0dXJuIG9ic2VydmVSZXN1bHQoaGFuZGxlcihlcnIsIHsgY29tcG9uZW50OiBjb21wb25lbnQsIHBoYXNlOiBwaGFzZSB9KSwgY29tcG9uZW50LCBsb2cpO1xuICAgIH0gY2F0Y2ggeyAvKiBsb2cgdGhlIG9yaWdpbmFsIGZhaWx1cmUgKi8gfVxuICAgIGxvZygpO1xuICB9O1xuICB0cnkge1xuICAgIGNvbnN0IGxvY2FsID0gY29tcG9uZW50Py5vbkVycm9yO1xuICAgIGlmICh0eXBlb2YgbG9jYWwgPT09IFwiZnVuY3Rpb25cIikgcmV0dXJuIG9ic2VydmVSZXN1bHQoUmVmbGVjdC5hcHBseShsb2NhbCwgY29tcG9uZW50LCBbZXJyLCBwaGFzZV0pLCBjb21wb25lbnQsIGZhbGxiYWNrKTtcbiAgfSBjYXRjaCB7IC8qIHRyeSB0aGUgYXBwbGljYXRpb24gaGFuZGxlciAqLyB9XG4gIGZhbGxiYWNrKCk7XG59XG4iLCJpbXBvcnQgeyBvbkFib3J0IH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IG9ic2VydmVSZXN1bHQsIGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG50eXBlIExpc3RlbmVyID0gKCkgPT4gdm9pZDtcbi8vIFRoZSBzYW1lIGNhbGxhYmxlIG93bnMgaXRzIHJlYWQgY3Vyc29yLCBkZXBlbmRlbmNpZXMgYW5kIHF1ZXVlIGVudHJ5LlxudHlwZSBTdWJzY3JpYmVyID0gTGlzdGVuZXIgJiB7XG4gIGRlcml2ZWQ/OiBDb21wdXRlZFNpZ25hbDxhbnk+O1xuICAvLyBVbmRlZmluZWQgbWVhbnMgaWRsZS4gTnVsbCBxdWV1ZXMgYSBydW4gd2l0aCBubyBpbmNvbWluZyB3cml0ZS5cbiAgY2F1c2U/OiBXcml0ZSB8IG51bGw7XG4gIGN1cnNvcj86IG51bWJlcjtcbiAgZGVwcz86IFNpZ25hbDxhbnk+W107XG4gIHN0b3BwZWQ/OiBib29sZWFuO1xuICBydW5uaW5nPzogYm9vbGVhbjtcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1F1ZXVlZChydW4/OiBTdWJzY3JpYmVyKSB7XG4gIHJldHVybiBydW4/LmNhdXNlICE9PSB1bmRlZmluZWQ7XG59XG5cbi8vIFRoZSBmaXJzdCB0cmFja2VkIHJlYWQgYWx3YXlzIGluc3RhbGxzIGEgcHJpdmF0ZSBsaXN0LiBCaW5kaW5ncyB0aGF0XG4vLyByZWFkIG9ubHkgcGxhaW4gdmFsdWVzIG5ldmVyIG5lZWQgdG8gYWxsb2NhdGUgYSBkZXBlbmRlbmN5IGFycmF5LlxuY29uc3QgZW1wdHlEZXBlbmRlbmNpZXM6IFNpZ25hbDxhbnk+W10gPSBbXTtcbmxldCBhY3RpdmVFZmZlY3Q6IFN1YnNjcmliZXIgfCB1bmRlZmluZWQ7XG5cbi8vIEEgc3RydWN0dXJhbCByZW5kZXIgbWF5IGJlIGNhbmNlbGVkLiBMZWF2ZSB0aGUgY3VycmVudCBiaW5kaW5nJ3Ncbi8vIHN1YnNjcmlwdGlvbnMgaW50YWN0IHVudGlsIGl0IGlzIGFjdHVhbGx5IHJlZnJlc2hlZCBvciBkaXNwb3NlZC5cbmV4cG9ydCBmdW5jdGlvbiByZXRhaW5EZXBlbmRlbmNpZXMoKSB7XG4gIGlmIChhY3RpdmVFZmZlY3QpIGFjdGl2ZUVmZmVjdC5jdXJzb3IgPSBhY3RpdmVFZmZlY3QuZGVwcy5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIHRyaW0ob2JzZXJ2ZXI6IFN1YnNjcmliZXIsIGxlbmd0aDogbnVtYmVyKSB7XG4gIHdoaWxlIChvYnNlcnZlci5kZXBzLmxlbmd0aCA+IGxlbmd0aCkgb2JzZXJ2ZXIuZGVwcy5wb3AoKSEudW5zdWJzY3JpYmUob2JzZXJ2ZXIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdW50cmFja2VkPFQ+KGZuOiAoKSA9PiBUKTogVCB7XG4gIGNvbnN0IHBhcmVudCA9IGFjdGl2ZUVmZmVjdDtcbiAgYWN0aXZlRWZmZWN0ID0gdW5kZWZpbmVkO1xuICB0cnkgeyByZXR1cm4gZm4oKTsgfSBmaW5hbGx5IHsgYWN0aXZlRWZmZWN0ID0gcGFyZW50OyB9XG59XG5cbmxldCBiYXRjaERlcHRoID0gMDtcbmxldCBmbHVzaGluZyA9IGZhbHNlO1xuY29uc3QgY29tcHV0ZWRRdWV1ZTogQ29tcHV0ZWRTaWduYWw8YW55PltdID0gW107XG5sZXQgZ2VuZXJhdGlvbiA9IDE7XG5sZXQgbWFya0luZGV4ID0gMDtcbi8vIE5vbnplcm8gd2hpbGUgcmVmcmVzaGluZyBkZXJpdmVkIGNhbGxiYWNrcy4gTmVzdGVkIHJlYWRzIHB1bGwgaW1tZWRpYXRlbHkuXG5sZXQgbmVzdGluZyA9IDA7XG5sZXQgbGltaXQ6IEVycm9yIHwgdW5kZWZpbmVkO1xubGV0IHNldHRsZW1lbnQgPSAwO1xuLy8gRGlyZWN0IHJlYWRzIGNhbiB0aHJvdyBpbW1lZGlhdGVseS4gU3VyZmFjZSB0aGUgZmlyc3QgcXVldWVkIGZhaWx1cmUgYWZ0ZXJcbi8vIGFsbCBvdGhlciBzdWJzY3JpYmVycyBoYXZlIGhhZCBhIGNoYW5jZSB0byBydW4uXG5sZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuY29uc3QgZWZmZWN0czogU3Vic2NyaWJlcltdID0gW107XG5jb25zdCBub3RpZmljYXRpb25zOiBMaXN0ZW5lcltdID0gW107XG4vLyBQdXJlIGNvbXB1dGVkIHByb3BhZ2F0aW9uIHBhc3NlcyB0aGUgaW5jb21pbmcgbGluayB0aHJvdWdoIHVuY2hhbmdlZC5cbi8vIENvdW50IGVhY2ggZGVzdGluYXRpb24gb25jZSBwZXIgcnVuLCBrZWVwaW5nIGluZGl2aWR1YWwgbm90aWZpY2F0aW9ucyBkaXN0aW5jdC5cbnR5cGUgV3JpdGUgPSB7IHRhcmdldDogU2lnbmFsPGFueT47IHBhcmVudDogV3JpdGUgfCBudWxsOyByZXBsYXlzPzogbnVtYmVyIH07XG5sZXQgY2F1c2U6IFdyaXRlIHwgbnVsbCA9IG51bGw7XG5sZXQgZGVzdGluYXRpb25zOiAoV3JpdGUgJiB7IG90aGVycz86IFNldDxTaWduYWw8YW55Pj4gfSkgfCB1bmRlZmluZWQ7XG50eXBlIEFuY2VzdHJ5ID0gV2Vha1NldDxXcml0ZT47XG5sZXQgcnVuczogTWFwPFNpZ25hbDxhbnk+LCBudW1iZXIgfCBBbmNlc3RyeT4gfCB1bmRlZmluZWQ7XG5sZXQgd2F0Y2hlcjogV2F0Y2hlcjxhbnk+IHwgdW5kZWZpbmVkO1xubGV0IGJsb2NrZWQ6IE1hcDxXYXRjaGVyPGFueT4sIFdyaXRlPiB8IHVuZGVmaW5lZDtcblxuZnVuY3Rpb24gZmlyc3RXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+LCBsaW5rOiBXcml0ZSB8IG51bGwsIGhpc3Rvcnk/OiBBbmNlc3RyeSkge1xuICAvLyBBIG1pc3MgcnVsZXMgb3V0IGV2ZXJ5IGFuY2VzdG9yIHZpc2l0ZWQuIENhY2hlIGp1c3QgdGhlIG1pZHBvaW50IHNvXG4gIC8vIHNpYmxpbmcgcmVsYXlzIHNoYXJlIHByb2dyZXNzIHdpdGhvdXQgcmV0YWluaW5nIHRoZSBlbnRpcmUgcGF0aC5cbiAgbGV0IGZpcnN0OiBXcml0ZSB8IHVuZGVmaW5lZDtcbiAgbGV0IG1pZGRsZSA9IGxpbmssIHN0ZXAgPSBmYWxzZTtcbiAgZm9yICg7IGxpbmsgJiYgIWhpc3Rvcnk/LmhhcyhsaW5rKTsgbGluayA9IGxpbmsucGFyZW50KSB7XG4gICAgaWYgKGxpbmsudGFyZ2V0ID09PSB0YXJnZXQpIGZpcnN0ID0gbGluaztcbiAgICBpZiAoc3RlcCkgbWlkZGxlID0gbWlkZGxlLnBhcmVudDtcbiAgICBzdGVwID0gIXN0ZXA7XG4gIH1cbiAgaWYgKCFmaXJzdCkgaGlzdG9yeT8uYWRkKG1pZGRsZSk7XG4gIHJldHVybiBmaXJzdDtcbn1cblxuZnVuY3Rpb24gdHJhY2VXcml0ZSh0YXJnZXQ6IFNpZ25hbDxhbnk+KSB7XG4gIGlmICghZmx1c2hpbmcgJiYgIW5lc3RpbmcpIHJldHVybiBudWxsO1xuICBjb25zdCBsaW5rOiBXcml0ZSA9IHsgdGFyZ2V0OiB0YXJnZXQsIHBhcmVudDogY2F1c2UgfTtcbiAgaWYgKCFjYXVzZSB8fCBkZXN0aW5hdGlvbnM/LnRhcmdldCA9PT0gdGFyZ2V0IHx8IGRlc3RpbmF0aW9ucz8ub3RoZXJzPy5oYXModGFyZ2V0KSkgcmV0dXJuIGxpbms7XG4gIHJ1bnMgPz89IG5ldyBNYXAoKTtcbiAgY29uc3QgaGlzdG9yeSA9IHJ1bnMuZ2V0KHRhcmdldCkgPz8gMDtcbiAgLy8gT25seSBjaGVjayBhbmNlc3RyeSBvbmNlIGEgc2lnbmFsIGlzIHdyaXR0ZW4gZnJlcXVlbnRseSBpbiB0aGlzIGZsdXNoLlxuICBpZiAodHlwZW9mIGhpc3RvcnkgPT09IFwibnVtYmVyXCIpIHtcbiAgICBydW5zLnNldCh0YXJnZXQsIGhpc3RvcnkgPCA5OSA/IGhpc3RvcnkgKyAxIDogbmV3IFdlYWtTZXQoKSk7XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgZmlyc3QgPSBmaXJzdFdyaXRlKHRhcmdldCwgY2F1c2UsIGhpc3RvcnkpO1xuICAgIGlmIChmaXJzdCAmJiAoZmlyc3QucmVwbGF5cyA9IChmaXJzdC5yZXBsYXlzID8/IDApICsgMSkgPj0gMTAwKSB7XG4gICAgICBpZiAod2F0Y2hlcikgKGJsb2NrZWQgPz89IG5ldyBNYXAoKSkuc2V0KHdhdGNoZXIsIGZpcnN0KTtcbiAgICAgIHRocm93IEVycm9yKFwiUmVjdXJzaXZlIHNpZ25hbCB1cGRhdGUgbGltaXQgZXhjZWVkZWRcIik7XG4gICAgfVxuICB9XG4gIGlmICghZGVzdGluYXRpb25zKSBkZXN0aW5hdGlvbnMgPSBsaW5rO1xuICBlbHNlIChkZXN0aW5hdGlvbnMub3RoZXJzID8/PSBuZXcgU2V0KCkpLmFkZCh0YXJnZXQpO1xuICByZXR1cm4gbGluaztcbn1cblxuLy8gQm90aCBhbiBlZmZlY3QgYW5kIHRoZSBvYnNlcnZlciBiZWhpbmQgYSBjb21wdXRlZCBvd24gdGhlaXIgcXVldWVkIHdyaXRlLlxuLy8gQ2xlYXIgaXQgYmVmb3JlIGRpc3BhdGNoIHNvIGEgc3Vic2VxdWVudCBjaGFuZ2UgY2FuIGVucXVldWUgYW5vdGhlciBydW4uXG5mdW5jdGlvbiBkaXNwYXRjaChydW46IFN1YnNjcmliZXIpIHtcbiAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHVuZGVmaW5lZDtcbiAgY2F1c2UgPSBydW4uY2F1c2UhO1xuICBydW4uY2F1c2UgPSB1bmRlZmluZWQ7XG4gIHRyeSB7IHJ1bigpOyB9IGNhdGNoIChlcnJvcikge1xuICAgIGZhaWx1cmUgPz89IHsgZXJyb3I6IGVycm9yIH07XG4gIH1cbn1cblxuLy8gUG9wIGEgc2luZ2xlIGVudHJ5IHNvIHJlcGVhdGVkIHVwZGF0ZXMgY2FuIHJldXNlIHRoZSBhcnJheSBzdG9yYWdlLlxuLy8gTGFyZ2VyIGJhdGNoZXMgcmVsZWFzZSBhbGwgZW50cmllcyB0b2dldGhlci5cbmZ1bmN0aW9uIGNsZWFyUXVldWUocXVldWU6IExpc3RlbmVyW10pIHtcbiAgaWYgKHF1ZXVlLmxlbmd0aCA9PT0gMSkgcXVldWUucG9wKCk7XG4gIGVsc2UgaWYgKHF1ZXVlLmxlbmd0aCkgcXVldWUubGVuZ3RoID0gMDtcbn1cblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIGlmIChiYXRjaERlcHRoIHx8IGZsdXNoaW5nKSByZXR1cm47XG4gIGZsdXNoaW5nID0gdHJ1ZTtcbiAgY29uc3QgcGFyZW50ID0gYWN0aXZlRWZmZWN0O1xuICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gIGxldCBlZmZlY3RJbmRleCA9IDAsIGluZGV4ID0gMDtcbiAgdHJ5IHtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgaWYgKGNvbXB1dGVkUXVldWUubGVuZ3RoKSBDb21wdXRlZFNpZ25hbC5zZXR0bGUoKTtcbiAgICAgIGlmIChlZmZlY3RJbmRleCA8IGVmZmVjdHMubGVuZ3RoKSB7XG4gICAgICAgIGRpc3BhdGNoKGVmZmVjdHNbZWZmZWN0SW5kZXgrK10pO1xuICAgICAgfSBlbHNlIGlmIChpbmRleCA8IG5vdGlmaWNhdGlvbnMubGVuZ3RoKSB7XG4gICAgICAgIHRyeSB7IG5vdGlmaWNhdGlvbnNbaW5kZXgrK10oKTsgfSBjYXRjaCAoZXJyb3IpIHsgd2F0Y2hlckVycm9yKGVycm9yKTsgfVxuICAgICAgfSBlbHNlIGJyZWFrO1xuICAgIH1cbiAgfSBmaW5hbGx5IHtcbiAgICBjYXVzZSA9IG51bGw7XG4gICAgd2F0Y2hlciA9IGRlc3RpbmF0aW9ucyA9IHJ1bnMgPSBibG9ja2VkID0gdW5kZWZpbmVkO1xuICAgIGNsZWFyUXVldWUoZWZmZWN0cyk7XG4gICAgY2xlYXJRdWV1ZShub3RpZmljYXRpb25zKTtcbiAgICBhY3RpdmVFZmZlY3QgPSBwYXJlbnQ7XG4gICAgZmx1c2hpbmcgPSBmYWxzZTtcbiAgfVxuICBpZiAoZmFpbHVyZSkge1xuICAgIGNvbnN0IHsgZXJyb3IgfSA9IGZhaWx1cmU7XG4gICAgZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxufVxuXG5mdW5jdGlvbiB3YXRjaGVyRXJyb3IoZXJyb3I6IHVua25vd24pIHtcbiAgaGFuZGxlRXJyb3IoZXJyb3IsIFwid2F0Y2hlclwiKTtcbn1cblxudHlwZSBXYXRjaGVyPFQ+ID0gKG5ld1ZhbHVlOiBULCBvbGRWYWx1ZTogVCkgPT4gdm9pZDtcblxuZXhwb3J0IGludGVyZmFjZSBTaWduYWxPcHRpb25zIHtcbiAgc2lnbmFsPzogQWJvcnRTaWduYWw7XG59XG5cbmV4cG9ydCBjbGFzcyBTaWduYWw8VD4ge1xuICBwcm90ZWN0ZWQgX3ZhbHVlOiBUO1xuICBwcml2YXRlIHN1YnNjcmliZXJzOiBNYXA8U3Vic2NyaWJlciwgbnVtYmVyPiB8IHVuZGVmaW5lZCA9IHVuZGVmaW5lZDtcbiAgcHJpdmF0ZSB3YXRjaGVycz86IFNldDxXYXRjaGVyPFQ+PjtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsVmFsdWU6IFQpIHtcbiAgICB0aGlzLl92YWx1ZSA9IGluaXRpYWxWYWx1ZTtcbiAgfVxuXG4gIHByb3RlY3RlZCB0cmFjaygpIHtcbiAgICBjb25zdCBvYnNlcnZlciA9IGFjdGl2ZUVmZmVjdDtcbiAgICBpZiAoIW9ic2VydmVyIHx8IG9ic2VydmVyLnN0b3BwZWQpIHJldHVybjtcbiAgICAvLyBNb3N0IHJ1bnMgcmVhZCB0aGUgc2FtZSBzaWduYWxzIGluIG9yZGVyLiBLZWVwIHRoYXQgcHJlZml4IHN1YnNjcmliZWRcbiAgICAvLyBhbmQgb25seSByZXBsYWNlIHRoZSB0YWlsIHdoZW4gYSBicmFuY2ggY2hhbmdlcy5cbiAgICBpZiAob2JzZXJ2ZXIuZGVwc1tvYnNlcnZlci5jdXJzb3JdICE9PSB0aGlzKSB7XG4gICAgICBjb25zdCBpbmRleCA9IHRoaXMuc3Vic2NyaWJlcnM/LmdldChvYnNlcnZlcik7XG4gICAgICBpZiAoaW5kZXggIT09IHVuZGVmaW5lZCAmJiBpbmRleCA8IG9ic2VydmVyLmN1cnNvcikgcmV0dXJuO1xuICAgICAgLy8gQSBzaW5nbGUgZGVwZW5kZW5jeSBpcyBjb21tb24uIFN0YXJ0IHdpdGggb25lIHNsb3QgYW5kIHJldXNlIHRoZVxuICAgICAgLy8gc2FtZSBhcnJheSB3aGVuIGxhdGVyIHJ1bnMgY2hhbmdlIHRoZSBmaXJzdCBkZXBlbmRlbmN5LlxuICAgICAgaWYgKCFvYnNlcnZlci5kZXBzLmxlbmd0aCkgb2JzZXJ2ZXIuZGVwcyA9IFt0aGlzXTtcbiAgICAgIGVsc2Uge1xuICAgICAgICB0cmltKG9ic2VydmVyLCBvYnNlcnZlci5jdXJzb3IpO1xuICAgICAgICBvYnNlcnZlci5kZXBzLnB1c2godGhpcyk7XG4gICAgICB9XG4gICAgICAodGhpcy5zdWJzY3JpYmVycyA/Pz0gbmV3IE1hcCgpKS5zZXQob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICAgIG9ic2VydmVyLmN1cnNvcisrO1xuICB9XG5cbiAgZ2V0IHZhbHVlKCk6IFQge1xuICAgIHRoaXMudHJhY2soKTtcbiAgICByZXR1cm4gdGhpcy5fdmFsdWU7XG4gIH1cblxuICBwcm90ZWN0ZWQgbm90aWZ5KG1hcmtPbmx5ID0gZmFsc2UsIHNvdXJjZSA9IGNhdXNlKSB7XG4gICAgaWYgKCF0aGlzLnN1YnNjcmliZXJzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBbc3ViLCBpbmRleF0gb2YgdGhpcy5zdWJzY3JpYmVycykge1xuICAgICAgLy8gRHVyaW5nIGV2YWx1YXRpb24gb25seSB0aGUgYWxyZWFkeS1yZWFkIHByZWZpeCBpcyBsaXZlLiBUaGlzIGFsc29cbiAgICAgIC8vIGFwcGxpZXMgd2hlbiBhIG5lc3RlZCBvYnNlcnZlciBpcyBydW5uaW5nIG9uIGJlaGFsZiBvZiBpdHMgcGFyZW50LlxuICAgICAgaWYgKGluZGV4ID49IHN1Yi5jdXJzb3IpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaXRlbSA9IHN1Yi5kZXJpdmVkO1xuICAgICAgaWYgKG1hcmtPbmx5KSB7XG4gICAgICAgIGlmICghaXRlbSB8fCBpdGVtLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgY29udGludWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBpZiAoaXNRdWV1ZWQoc3ViKSkgY29udGludWU7XG4gICAgICAgIHN1Yi5jYXVzZSA9IHNvdXJjZTtcbiAgICAgIH1cbiAgICAgIGlmIChpdGVtKSB7XG4gICAgICAgIGl0ZW0ubWFya2VkID0gZ2VuZXJhdGlvbjtcbiAgICAgICAgY29tcHV0ZWRRdWV1ZS5wdXNoKGl0ZW0pO1xuICAgICAgfSBlbHNlIGVmZmVjdHMucHVzaChzdWIpO1xuICAgIH1cbiAgfVxuXG4gIHNldCB2YWx1ZShuZXdWYWx1ZTogVCkge1xuICAgIGlmICh0aGlzLl92YWx1ZSAhPT0gbmV3VmFsdWUpIHtcbiAgICAgIGlmICghdGhpcy5zdWJzY3JpYmVycyAmJiAhdGhpcy53YXRjaGVycykge1xuICAgICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBsZXQgc291cmNlID0gY2F1c2U7XG4gICAgICBpZiAodGhpcy53cml0YWJsZSkge1xuICAgICAgICBpZiAoYWN0aXZlRWZmZWN0Py5kZXJpdmVkICYmICh0aGlzLnN1YnNjcmliZXJzPy5nZXQoYWN0aXZlRWZmZWN0KSA/PyBJbmZpbml0eSkgPCBhY3RpdmVFZmZlY3QuY3Vyc29yKSB7XG4gICAgICAgICAgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgICAgICB9XG4gICAgICAgIHNvdXJjZSA9IHRyYWNlV3JpdGUodGhpcyk7XG4gICAgICAgIGlmICghc291cmNlICYmIHRoaXMud2F0Y2hlcnMpIHNvdXJjZSA9IHsgdGFyZ2V0OiB0aGlzLCBwYXJlbnQ6IG51bGwgfTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9sZFZhbHVlID0gdGhpcy5fdmFsdWU7XG4gICAgICB0aGlzLl92YWx1ZSA9IG5ld1ZhbHVlO1xuICAgICAgdGhpcy5ub3RpZnkoZmFsc2UsIHNvdXJjZSk7XG4gICAgICBpZiAodGhpcy53YXRjaGVycykgZm9yIChjb25zdCBmbiBvZiB0aGlzLndhdGNoZXJzKSB7XG4gICAgICAgIG5vdGlmaWNhdGlvbnMucHVzaCgoKSA9PiB7XG4gICAgICAgICAgY29uc3QgbG9vcCA9IGJsb2NrZWQ/LmdldChmbik7XG4gICAgICAgICAgaWYgKGxvb3AgJiYgZmlyc3RXcml0ZShsb29wLnRhcmdldCwgc291cmNlKSA9PT0gbG9vcCkgcmV0dXJuO1xuICAgICAgICAgIHdhdGNoZXIgPSBmbjtcbiAgICAgICAgICBkZXN0aW5hdGlvbnMgPSB1bmRlZmluZWQ7XG4gICAgICAgICAgY2F1c2UgPSBzb3VyY2U7XG4gICAgICAgICAgZm4obmV3VmFsdWUsIG9sZFZhbHVlKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBmbHVzaCgpO1xuICAgIH1cbiAgfVxuXG4gIG9uQ2hhbmdlKGZuOiBXYXRjaGVyPFQ+LCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6ICgpID0+IHZvaWQge1xuICAgIGxldCBhYm9ydCA9IG9wdGlvbnM/LnNpZ25hbDtcbiAgICAvLyBSZXRhaW5pbmcgYSBzdG9wcGVkIGhhbmRsZSBtdXN0IG5vdCBwaW4gdGhlIHNpZ25hbCBvciBjYWxsYmFjay5cbiAgICAvLyBlc2xpbnQtZGlzYWJsZS1uZXh0LWxpbmUgQHR5cGVzY3JpcHQtZXNsaW50L25vLXRoaXMtYWxpYXMgLS0gY2xlYXIgdGhlIHJlZmVyZW5jZSBvbiBzdG9wXG4gICAgbGV0IHNvdXJjZTogdGhpcyB8IHVuZGVmaW5lZCA9IHRoaXM7XG4gICAgY29uc3Qgd2F0Y2g6IFdhdGNoZXI8VD4gPSAodmFsdWUsIG9sZCkgPT4ge1xuICAgICAgLy8gQSBxdWV1ZWQgd2F0Y2hlciBjYW4gb3V0bGl2ZSBzdG9wKCkgb3IgcnVuIGJlZm9yZSBpdHMgYWJvcnQgbGlzdGVuZXIuXG4gICAgICBpZiAoc291cmNlICYmICFhYm9ydD8uYWJvcnRlZCkgb2JzZXJ2ZVJlc3VsdChmbih2YWx1ZSwgb2xkKSwgdW5kZWZpbmVkLCB3YXRjaGVyRXJyb3IpO1xuICAgIH07XG4gICAgKHRoaXMud2F0Y2hlcnMgPz89IG5ldyBTZXQoKSkuYWRkKHdhdGNoKTtcbiAgICBjb25zdCBzdG9wID0gKCkgPT4ge1xuICAgICAgaWYgKCFzb3VyY2UpIHJldHVybjtcbiAgICAgIHNvdXJjZS53YXRjaGVycyEuZGVsZXRlKHdhdGNoKTtcbiAgICAgIGlmICghc291cmNlLndhdGNoZXJzIS5zaXplKSBzb3VyY2Uud2F0Y2hlcnMgPSB1bmRlZmluZWQ7XG4gICAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgICAgc291cmNlID0gZm4gPSBhYm9ydCA9IHVuZGVmaW5lZDtcbiAgICB9O1xuICAgIG9uQWJvcnQoYWJvcnQsIHN0b3ApO1xuICAgIHJldHVybiBzdG9wO1xuICB9XG5cbiAgdW5zdWJzY3JpYmUoZm46IExpc3RlbmVyKSB7XG4gICAgaWYgKHRoaXMuc3Vic2NyaWJlcnM/LmRlbGV0ZShmbikgJiYgIXRoaXMuc3Vic2NyaWJlcnMuc2l6ZSkgdGhpcy5zdWJzY3JpYmVycyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGdldCB3cml0YWJsZSgpOiBib29sZWFuIHsgcmV0dXJuIHRydWU7IH1cbiAgdG9TdHJpbmcoKSB7IHJldHVybiBTdHJpbmcodGhpcy52YWx1ZSk7IH1cbiAgcGVlaygpIHsgcmV0dXJuIHRoaXMuX3ZhbHVlOyB9XG59XG5cbmNsYXNzIENvbXB1dGVkU2lnbmFsPFQ+IGV4dGVuZHMgU2lnbmFsPFQ+IHtcbiAgZ2V0IHdyaXRhYmxlKCk6IGJvb2xlYW4geyByZXR1cm4gZmFsc2U7IH1cbiAgcnVuOiBTdWJzY3JpYmVyO1xuICBtYXJrZWQgPSAwO1xuICBwcml2YXRlIHBhc3M/OiBudW1iZXI7XG4gIHByaXZhdGUgZmFpbHVyZT86IHsgZXJyb3I6IHVua25vd247IHBhc3M6IG51bWJlciB9O1xuXG4gIGNvbnN0cnVjdG9yKGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICAgIHN1cGVyKHVuZGVmaW5lZCBhcyBUKTtcbiAgICBvYnNlcnZlKGZuLCBvcHRpb25zPy5zaWduYWwsIHRoaXMpO1xuICB9XG5cbiAgY29tcHV0ZShmbjogKCkgPT4gVCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBuZXh0ID0gZm4oKTtcbiAgICAgIGlmIChsaW1pdCkgdGhyb3cgbGltaXQ7XG4gICAgICAvLyBBIGNhdWdodCByZWN1cnNpdmUgcmVhZCBjYW4gZmVlZCBhIGxvb3Agb2YgZmFsbGJhY2sgdmFsdWVzLlxuICAgICAgLy8gQ2hlY2sgdGhlIGxpdmUgZ3JhcGggb25seSB3aGVuIGEgbm9kZSB3b3VsZCBwdWJsaXNoIHR3aWNlLlxuICAgICAgaWYgKHRoaXMucGFzcyA9PT0gc2V0dGxlbWVudCkgdGhpcy5pbnB1dHModHJ1ZSk7XG4gICAgICB0aGlzLnBhc3MgPSBzZXR0bGVtZW50O1xuICAgICAgLy8gQSBmYWlsZWQgcmVhZCBjYW4gcmVjb3ZlciB0byBpdHMgcHJldmlvdXMgdmFsdWUuIFJldHJ5IGRlcGVuZGVudHNcbiAgICAgIC8vIHdpdGhvdXQgZmFicmljYXRpbmcgYSB2YWx1ZSBjaGFuZ2UgZm9yIHdhdGNoZXJzLlxuICAgICAgaWYgKHRoaXMuZmFpbHVyZSAmJiBuZXh0ID09PSB0aGlzLl92YWx1ZSkgdGhpcy5ub3RpZnkoKTtcbiAgICAgIHRoaXMuZmFpbHVyZSA9IHVuZGVmaW5lZDtcbiAgICAgIHN1cGVyLnZhbHVlID0gbmV4dDtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgLy8gUmVmcmVzaCBlcnJvciBjb25zdW1lcnMgb25jZSBwZXIgcGFzcywgZXZlbiBvbiBjb25zZWN1dGl2ZSBmYWlsdXJlcy5cbiAgICAgIGlmICghbGltaXQgJiYgdGhpcy5mYWlsdXJlPy5wYXNzICE9PSBzZXR0bGVtZW50KSB0aGlzLm5vdGlmeSgpO1xuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogbGltaXQgPz8gZXJyb3IsIHBhc3M6IGxpbWl0ID8gLTEgOiBzZXR0bGVtZW50IH07XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gUHVsbCBvbmx5IG1hcmtlZCBpbnB1dHMgZHVyaW5nIGEgYmF0Y2guIEZvciBhIGN5Y2xlIGNoZWNrLCBmb2xsb3dcbiAgLy8gYWxsIGN1cnJlbnQgcmVhZHMgYW5kIGlnbm9yZSB0aGUgdW50cmltbWVkIHRhaWwgb2Ygb2xkZXIgZGVwZW5kZW5jaWVzLlxuICBwcml2YXRlIGlucHV0cyhjaGVja0N5Y2xlPzogYm9vbGVhbikge1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0PENvbXB1dGVkU2lnbmFsPGFueT4+KFt0aGlzXSk7XG4gICAgZm9yIChjb25zdCB7IHJ1biB9IG9mIHNlZW4pIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcnVuLmN1cnNvcjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGlucHV0ID0gcnVuLmRlcHNbaV07XG4gICAgICAgIGlmIChjaGVja0N5Y2xlICYmIGlucHV0ID09PSB0aGlzKSB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCk7XG4gICAgICAgIGlmIChpbnB1dCBpbnN0YW5jZW9mIENvbXB1dGVkU2lnbmFsICYmIChjaGVja0N5Y2xlIHx8IGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikpIHNlZW4uYWRkKGlucHV0KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHNlZW47XG4gIH1cblxuICAvLyBEcmFpbiBvbmx5IGRlcml2ZWQgdmFsdWVzLiBBIHJlYWQgaW5zaWRlIGEgYmF0Y2ggbXVzdCBub3QgcmVsZWFzZSBwZW5kaW5nXG4gIC8vIGVmZmVjdHMgb3Igd2F0Y2hlcnMuIEl0ZXJhdGlvbiBpbmNsdWRlcyBuZXcgd29yayBhcHBlbmRlZCBieSBlYXJsaWVyIGl0ZW1zLlxuICBzdGF0aWMgc2V0dGxlKHRhcmdldD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgICB3aGlsZSAobWFya0luZGV4IDwgY29tcHV0ZWRRdWV1ZS5sZW5ndGgpIGNvbXB1dGVkUXVldWVbbWFya0luZGV4KytdLm5vdGlmeSh0cnVlKTtcbiAgICAvLyBBbiBleHBsaWNpdCByZWFkIGluc2lkZSBhIGJhdGNoIHNob3VsZCBub3QgZXhwb3NlIGludGVybWVkaWF0ZSB2YWx1ZXNcbiAgICAvLyBmcm9tIHVucmVsYXRlZCBicmFuY2hlcy4gV2FsayBvbmx5IHRoZSByZXF1ZXN0ZWQgaW5wdXRzLCB3aXRob3V0IHJlY3Vyc2lvbi5cbiAgICBpZiAodGFyZ2V0ICYmIHRhcmdldC5tYXJrZWQgIT09IGdlbmVyYXRpb24pIHJldHVybjtcbiAgICBjb25zdCBuZWVkZWQgPSB0YXJnZXQ/LmlucHV0cygpO1xuICAgIHNldHRsZW1lbnQrKztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgY29tcHV0ZWRRdWV1ZSkge1xuICAgICAgaWYgKCFpc1F1ZXVlZChpdGVtLnJ1bikgfHwgKG5lZWRlZCAmJiAhbmVlZGVkLmhhcyhpdGVtKSkpIGNvbnRpbnVlO1xuICAgICAgaXRlbS5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICghdGFyZ2V0KSB7XG4gICAgICBtYXJrSW5kZXggPSBjb21wdXRlZFF1ZXVlLmxlbmd0aCA9IDA7XG4gICAgICBnZW5lcmF0aW9uKys7XG4gICAgfVxuICB9XG5cbiAgLy8gV2FsayBwb3RlbnRpYWxseSBzdGFsZSBpbnB1dHMgd2l0aG91dCB1c2luZyB0aGUgSmF2YVNjcmlwdCBjYWxsIHN0YWNrLlxuICAvLyBBcyBzb29uIGFzIGFuIGlucHV0IGNoYW5nZXMsIHJ1biB0aGUgY2FsbGJhY2suIEl0cyBuZXcgYnJhbmNoIGRlY2lkZXNcbiAgLy8gd2hpY2ggZWRnZXMgYXJlIHN0aWxsIGxpdmUgYW5kIHdoZXRoZXIgdGhlcmUgaXMgYSByZWFsIGN5Y2xlLlxuICBwcml2YXRlIHZhbGlkYXRlKCkge1xuICAgIGNvbnN0IHBhdGggPSBbeyBub2RlOiB0aGlzIGFzIENvbXB1dGVkU2lnbmFsPGFueT4sIGluZGV4OiAwIH1dO1xuICAgIHdoaWxlIChwYXRoLmxlbmd0aCkge1xuICAgICAgY29uc3QgZnJhbWUgPSBwYXRoW3BhdGgubGVuZ3RoIC0gMV07XG4gICAgICBjb25zdCBub2RlID0gZnJhbWUubm9kZTtcbiAgICAgIGlmICghaXNRdWV1ZWQobm9kZS5ydW4pICYmIGZyYW1lLmluZGV4IDwgbm9kZS5ydW4uZGVwcy5sZW5ndGgpIHtcbiAgICAgICAgY29uc3QgaW5wdXQgPSBub2RlLnJ1bi5kZXBzW2ZyYW1lLmluZGV4KytdO1xuICAgICAgICBpZiAoaW5wdXQgaW5zdGFuY2VvZiBDb21wdXRlZFNpZ25hbCkge1xuICAgICAgICAgIGlmIChpbnB1dC5ydW4ucnVubmluZykgbm9kZS5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgICAgIGVsc2UgaWYgKGlucHV0Lm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikge1xuICAgICAgICAgICAgaW5wdXQubWFya2VkID0gMDtcbiAgICAgICAgICAgIHBhdGgucHVzaCh7IG5vZGU6IGlucHV0LCBpbmRleDogMCB9KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBwYXRoLnBvcCgpO1xuICAgICAgY29uc3QgcGFyZW50ID0gcGF0aFtwYXRoLmxlbmd0aCAtIDFdPy5ub2RlO1xuICAgICAgaWYgKHBhcmVudCAmJiBpc1F1ZXVlZChub2RlLnJ1bikpIHtcbiAgICAgICAgLy8gVGhlIGRlcGVuZGVudCBtYXkgY2F0Y2ggYW5kIHJlY292ZXIgZnJvbSB0aGlzIGZhaWxlZCByZWFkLlxuICAgICAgICBub2RlLnJlZnJlc2goKTtcbiAgICAgICAgaWYgKG5vZGUuZmFpbHVyZSAmJiAhaXNRdWV1ZWQocGFyZW50LnJ1bikpIHBhcmVudC5ydW4uY2F1c2UgPSBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJlZnJlc2goKSB7XG4gICAgY29uc3QgcnVuID0gdGhpcy5ydW47XG4gICAgaWYgKCFpc1F1ZXVlZChydW4pKSB7XG4gICAgICB0aGlzLm1hcmtlZCA9IDA7XG4gICAgICB0aGlzLnZhbGlkYXRlKCk7XG4gICAgICBpZiAoIWlzUXVldWVkKHJ1bikpIHJldHVybjtcbiAgICB9XG4gICAgLy8gTmV3IGJyYW5jaGVzIGNhbiBvbmx5IGJlIGRpc2NvdmVyZWQgaW5zaWRlIHVzZXIgY2FsbGJhY2tzLiBLZWVwIHRoZVxuICAgIC8vIG5leHQgbm9kZSBxdWV1ZWQgaWYgYSBuZXN0ZWQgcHVsbCBhcHByb2FjaGVzIG5hdGl2ZSBzdGFjayBsaW1pdHMuXG4gICAgaWYgKG5lc3RpbmcgPj0gNTEyKSB7XG4gICAgICBjb25zdCBlcnJvciA9IGxpbWl0ID0gRXJyb3IoXCJOZXN0ZWQgY29tcHV0ZWQgcmVhZCBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgIC8vIFJldHJ5IGZhaWxlZCByZWFkZXJzIGV2ZW4gaWYgdGhpcyBpbnB1dCBzZXR0bGVzIHRvIHRoZSBzYW1lIHZhbHVlLlxuICAgICAgdGhpcy5mYWlsdXJlID0geyBlcnJvcjogZXJyb3IsIHBhc3M6IC0xIH07XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubWFya2VkID0gMDtcbiAgICBjb25zdCBwcmV2aW91cyA9IGNhdXNlLCBwcmV2aW91c1dhdGNoZXIgPSB3YXRjaGVyO1xuICAgIGNvbnN0IHByZXZpb3VzRGVzdGluYXRpb25zID0gZGVzdGluYXRpb25zO1xuICAgIG5lc3RpbmcrKztcbiAgICB0cnkge1xuICAgICAgZGlzcGF0Y2gocnVuKTtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgbmVzdGluZy0tO1xuICAgICAgaWYgKCFuZXN0aW5nKSBsaW1pdCA9IHVuZGVmaW5lZDtcbiAgICAgIGNhdXNlID0gcHJldmlvdXM7XG4gICAgICB3YXRjaGVyID0gcHJldmlvdXNXYXRjaGVyO1xuICAgICAgZGVzdGluYXRpb25zID0gcHJldmlvdXNEZXN0aW5hdGlvbnM7XG4gICAgfVxuICB9XG5cbiAgcGVlaygpOiBUIHtcbiAgICBpZiAodGhpcy5ydW4ucnVubmluZykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuQ0lSQ1VMQVJfQ09NUFVURUQpO1xuICAgIGlmIChjb21wdXRlZFF1ZXVlLmxlbmd0aCkge1xuICAgICAgaWYgKCFuZXN0aW5nKSBDb21wdXRlZFNpZ25hbC5zZXR0bGUodGhpcyk7XG4gICAgICBlbHNlIGlmICh0aGlzLm1hcmtlZCA9PT0gZ2VuZXJhdGlvbikgdGhpcy5yZWZyZXNoKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhaWx1cmUpIHtcbiAgICAgIGlmIChuZXN0aW5nICYmIHRoaXMuZmFpbHVyZS5wYXNzIDwgMCkgbGltaXQgPSB0aGlzLmZhaWx1cmUuZXJyb3IgYXMgRXJyb3I7XG4gICAgICB0aHJvdyB0aGlzLmZhaWx1cmUuZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLl92YWx1ZTtcbiAgfVxuXG4gIGdldCB2YWx1ZSgpOiBUIHtcbiAgICAvLyBUcmFjayBhZnRlciBwdWxsaW5nLCBpbmNsdWRpbmcgZmFpbGVkIHJlYWRzIHRoYXQgbWF5IGxhdGVyIHJlY292ZXIuXG4gICAgdHJ5IHsgcmV0dXJuIHRoaXMucGVlaygpOyB9IGZpbmFsbHkgeyB0aGlzLnRyYWNrKCk7IH1cbiAgfVxuXG4gIHNldCB2YWx1ZShfdjogVCkge1xuICAgIC8vIENvbXB1dGVkIHNpZ25hbHMgYXJlIHJlYWQtb25seSBmcm9tIG91dHNpZGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZWZmZWN0KGZuOiBMaXN0ZW5lciwgb3B0aW9ucz86IFNpZ25hbE9wdGlvbnMpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIG9ic2VydmUoZm4sIG9wdGlvbnM/LnNpZ25hbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvYnNlcnZlKGZuOiBMaXN0ZW5lciwgYWJvcnQ/OiBBYm9ydFNpZ25hbCwgZGVyaXZlZD86IENvbXB1dGVkU2lnbmFsPGFueT4pIHtcbiAgY29uc3Qgb2JzZXJ2ZXI6IFN1YnNjcmliZXIgPSAoKSA9PiB7XG4gICAgLy8gQSBrZXllZCByZWZyZXNoIG1heSByZXF1ZXN0IGEgYmluZGluZyBhbHJlYWR5IHF1ZXVlZCBieSBhIG5ldyBwcm9wLlxuICAgIC8vIEFuIGVhcmxpZXIgYWJvcnQgbGlzdGVuZXIgbWF5IHN5bmNocm9ub3VzbHkgd3JpdGUgdG8gYSBkZXBlbmRlbmN5LlxuICAgIGlmIChvYnNlcnZlci5zdG9wcGVkIHx8IGFib3J0Py5hYm9ydGVkIHx8IGlzUXVldWVkKG9ic2VydmVyKSkgcmV0dXJuO1xuICAgIGlmIChvYnNlcnZlci5ydW5uaW5nKSB0aHJvdyBFcnJvcihcIlJlY3Vyc2l2ZSBlZmZlY3RcIik7XG4gICAgb2JzZXJ2ZXIuY3Vyc29yID0gMDtcbiAgICBvYnNlcnZlci5ydW5uaW5nID0gdHJ1ZTtcbiAgICBjb25zdCBwYXJlbnQgPSBhY3RpdmVFZmZlY3Q7XG4gICAgYWN0aXZlRWZmZWN0ID0gb2JzZXJ2ZXI7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChkZXJpdmVkKSByZXR1cm4gZGVyaXZlZC5jb21wdXRlKGZuKTtcbiAgICAgIGNvbnN0IHJlc3VsdDogdW5rbm93biA9IGZuKCk7XG4gICAgICBpZiAocmVzdWx0KSB7XG4gICAgICAgIC8vIEEgcmV0dXJuZWQgdGhlbmFibGUncyBnZXR0ZXJzIGFyZSBub3QgcGFydCBvZiB0aGUgZWZmZWN0LlxuICAgICAgICBhY3RpdmVFZmZlY3QgPSB1bmRlZmluZWQ7XG4gICAgICAgIG9ic2VydmVSZXN1bHQocmVzdWx0LCB1bmRlZmluZWQsIHdhdGNoZXJFcnJvcik7XG4gICAgICB9XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIG9ic2VydmVyLnJ1bm5pbmcgPSBmYWxzZTtcbiAgICAgIGFjdGl2ZUVmZmVjdCA9IHBhcmVudDtcbiAgICAgIHRyaW0ob2JzZXJ2ZXIsIG9ic2VydmVyLmN1cnNvcik7XG4gICAgfVxuICB9O1xuICBvYnNlcnZlci5kZXBzID0gZW1wdHlEZXBlbmRlbmNpZXM7XG4gIG9ic2VydmVyLmRlcml2ZWQgPSBkZXJpdmVkO1xuICBpZiAoZGVyaXZlZCkgZGVyaXZlZC5ydW4gPSBvYnNlcnZlcjtcbiAgY29uc3Qgc3RvcCA9ICgpID0+IHtcbiAgICBvYnNlcnZlci5zdG9wcGVkID0gdHJ1ZTtcbiAgICAvLyBBIHJldGFpbmVkIGNvbXB1dGVkIG9yIGRpc3Bvc2VyIG11c3QgcmVsZWFzZSB0aGUgb3duZXIncyBjYWxsYmFjay5cbiAgICBmbiA9IHVuZGVmaW5lZDtcbiAgICB0cmltKG9ic2VydmVyLCAwKTtcbiAgICBhYm9ydD8ucmVtb3ZlRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIHN0b3ApO1xuICAgIGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBzdG9wLnJ1biA9IG9ic2VydmVyO1xuICBvbkFib3J0KGFib3J0LCBzdG9wKTtcbiAgdHJ5IHtcbiAgICBvYnNlcnZlcigpO1xuICB9IGNhdGNoIChlcnJvcikge1xuICAgIC8vIEEgZmFpbGVkIGZpcnN0IHJ1biBuZXZlciByZXR1cm5zIGl0cyBkaXNwb3NlciB0byB0aGUgY2FsbGVyLlxuICAgIHN0b3AoKTtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfVxuICByZXR1cm4gc3RvcDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNpZ25hbDxUPihpbml0aWFsVmFsdWU6IFQpOiBTaWduYWw8VD4ge1xuICByZXR1cm4gbmV3IFNpZ25hbChpbml0aWFsVmFsdWUpO1xufVxuXG4vKipcbiAqIEZ1bmN0aW9uYWwgYWxpYXMgZm9yIFNpZ25hbC5vbkNoYW5nZSgpXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiB3YXRjaDxUPihzaWc6IFNpZ25hbDxUPiwgZm46IFdhdGNoZXI8VD4sIG9wdGlvbnM/OiBTaWduYWxPcHRpb25zKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiBzaWcub25DaGFuZ2UoZm4sIG9wdGlvbnMpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmF0Y2goZm46ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgYmF0Y2hEZXB0aCsrO1xuICB0cnkge1xuICAgIGZuKCk7XG4gIH0gZmluYWxseSB7XG4gICAgYmF0Y2hEZXB0aC0tO1xuICAgIGZsdXNoKCk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVkPFQ+KGZuOiAoKSA9PiBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucyk6IFNpZ25hbDxUPiB7XG4gIHJldHVybiBuZXcgQ29tcHV0ZWRTaWduYWwoZm4sIG9wdGlvbnMpO1xufVxuIiwiaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcblxuLy8gSW5oZXJpdCBubyBuYW1lcyBvciBzZXR0ZXJzLiBTaGFyaW5nIGFuIGVtcHR5IHByb3RvdHlwZSBrZWVwcyByb3dcbi8vIG9iamVjdHMgY29tcGFjdCBpbiBlbmdpbmVzIHRoYXQgc3RvcmUgbnVsbC1wcm90b3R5cGUgb2JqZWN0cyBhcyBtYXBzLlxuY29uc3QgbG9jYWxzID0gLyogQF9fUFVSRV9fICovIE9iamVjdC5mcmVlemUoT2JqZWN0LmNyZWF0ZShudWxsKSk7XG5cbi8vIEEga2V5ZWQgYXJndW1lbnQgcmVjb3JkIHN0YXJ0cyB3aXRoIG9yZGluYXJ5IGZpZWxkcy4gSXRzIGZpcnN0IG93bmVkXG4vLyBvYnNlcnZlciB1cGdyYWRlcyB0aGVtIHRvIGFjY2Vzc29ycyB0aGF0IHRyYWNrIHJlcGxhY2VtZW50IG9mIGVhY2ggcHJvcC5cbmV4cG9ydCBjb25zdCBrZXllZEFyZ3MgPSAvKiBAX19QVVJFX18gKi8gbmV3IFdlYWtNYXA8b2JqZWN0LCBib29sZWFuPigpO1xuXG5leHBvcnQgY2xhc3MgU2NvcGUge1xuICBwdWJsaWMgdmFsdWVzOiBSZWNvcmQ8c3RyaW5nLCBhbnk+O1xuICBwdWJsaWMgcGFyZW50OiBTY29wZTtcbiAgLy8gUHJvamVjdGlvbiBiZWxvbmdzIHRvIHRoZSBsaXZlIHJlbmRlciwgbmV2ZXIgdG8gcmV0YWluZWQgc2xvdCBhcnJheXMuXG4gIHB1YmxpYyBjYWxsZXI/OiBTY29wZTtcblxuICBjb25zdHJ1Y3RvcihwYXJlbnQ/OiBTY29wZSwgZW50aXR5PzogUmVjb3JkPHN0cmluZywgYW55PiwgcHVibGljIGtleWVkOiBib29sZWFuID0gcGFyZW50Py5rZXllZCA/PyBmYWxzZSkge1xuICAgIHRoaXMucGFyZW50ID0gcGFyZW50ID8/IG51bGw7XG4gICAgdGhpcy5jYWxsZXIgPSBwYXJlbnQ/LmNhbGxlcjtcbiAgICB0aGlzLmluaXQoZW50aXR5KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGVudGl0eT86IFJlY29yZDxzdHJpbmcsIGFueT4pOiB2b2lkIHtcbiAgICB0aGlzLnZhbHVlcyA9IGVudGl0eSA/PyAodGhpcy5wYXJlbnQgPyBPYmplY3QuY3JlYXRlKGxvY2FscykgOiB7fSk7XG4gIH1cblxuICBwdWJsaWMgdGFyZ2V0KF9uYW1lOiBzdHJpbmcpIHsgcmV0dXJuIHRoaXMudmFsdWVzOyB9XG5cbiAgcHVibGljIHNldChuYW1lOiBzdHJpbmcsIHZhbHVlOiBhbnkpIHtcbiAgICB0aGlzLnRhcmdldChuYW1lKVtuYW1lXSA9IHZhbHVlO1xuICB9XG5cbiAgcHVibGljIGdldChrZXk6IHN0cmluZyk6IGFueSB7XG4gICAgY29uc3QgdmFsdWUgPSB0aGlzLnZhbHVlc1trZXldO1xuICAgIGlmICh2YWx1ZSAhPT0gdW5kZWZpbmVkKSByZXR1cm4gdmFsdWU7XG5cbiAgICBjb25zdCBpbXBvcnRlZCA9ICh0aGlzLnZhbHVlcy5jb25zdHJ1Y3RvciBhcyBhbnkpPy4kaW1wb3J0cz8uW2tleV07XG4gICAgaWYgKGltcG9ydGVkICE9PSB1bmRlZmluZWQpIHJldHVybiBpbXBvcnRlZDtcblxuICAgIHJldHVybiB0aGlzLnBhcmVudCA/IHRoaXMucGFyZW50LmdldChrZXkpIDogd2luZG93W2tleSBhcyBrZXlvZiB0eXBlb2Ygd2luZG93XTtcbiAgfVxufVxuXG4vLyBBbiB1bmRlZmluZWQgYmluZGluZyBzdGlsbCBzaGFkb3dzIHRoZSBvdXRlciBuYW1lLlxuZXhwb3J0IGNsYXNzIExvY2FsU2NvcGUgZXh0ZW5kcyBTY29wZSB7XG4gIHB1YmxpYyBnZXQoa2V5OiBzdHJpbmcpOiBhbnkge1xuICAgIHJldHVybiBrZXkgaW4gdGhpcy52YWx1ZXMgPyB0aGlzLnZhbHVlc1trZXldIDogdGhpcy5wYXJlbnQuZ2V0KGtleSk7XG4gIH1cbn1cblxuLy8gRXZlbnRzIGFuZCBhcnJvd3MgaW50cm9kdWNlIHRlbXBvcmFyeSBiaW5kaW5ncy4gRXhpc3RpbmcgbmFtZXMgYmVsb25nIHRvXG4vLyB0aGVpciBuZWFyZXN0IGxleGljYWwgc2NvcGUuIE5ldmVyIGFzc2lnbiB0aHJvdWdoIGEgY29tcG9uZW50IGJvdW5kYXJ5LlxuZXhwb3J0IGNsYXNzIENhbGxiYWNrU2NvcGUgZXh0ZW5kcyBMb2NhbFNjb3BlIHtcbiAgcHVibGljIHRhcmdldChuYW1lOiBzdHJpbmcpIHtcbiAgICByZXR1cm4gYXNzaWdubWVudFRhcmdldCh0aGlzLCBuYW1lKSA/PyB0aGlzLnZhbHVlcztcbiAgfVxufVxuXG5mdW5jdGlvbiBhc3NpZ25tZW50VGFyZ2V0KHNjb3BlOiBTY29wZSwgbmFtZTogc3RyaW5nKSB7XG4gIGZvciAoOyBzY29wZTsgc2NvcGUgPSBzY29wZS5wYXJlbnQpIHtcbiAgICBjb25zdCB2YWx1ZXMgPSBzY29wZS52YWx1ZXM7XG4gICAgLy8gQXZvaWQgaW52b2tpbmcgdGhlIGluaGVyaXRlZCBwcm90b3R5cGUgc2V0dGVyIG9uIGEgY29tcG9uZW50LlxuICAgIGlmIChuYW1lID09PSBcIl9fcHJvdG9fX1wiID8gZGVzY3JpcHRvcih2YWx1ZXMsIG5hbWUpIDogbmFtZSBpbiB2YWx1ZXMpIHJldHVybiB2YWx1ZXM7XG4gICAgaWYgKCEoc2NvcGUgaW5zdGFuY2VvZiBMb2NhbFNjb3BlKSAmJiBcIiRpbnN0YW5jZVwiIGluIHZhbHVlcykge1xuICAgICAgY29uc3QgaW1wb3J0cyA9ICh2YWx1ZXMuY29uc3RydWN0b3IgYXMgYW55KT8uJGltcG9ydHM7XG4gICAgICBpZiAoaW1wb3J0cyAmJiBkZXNjcmlwdG9yKGltcG9ydHMsIG5hbWUpPy52YWx1ZSBpbnN0YW5jZW9mIFNpZ25hbCkgcmV0dXJuIGltcG9ydHM7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cbn1cbiIsImltcG9ydCB7IGludGVycG9sYXRpb25FbmQgfSBmcm9tIFwiLi9pbnRlcnBvbGF0aW9uXCI7XG5pbXBvcnQgKiBhcyBFeHByIGZyb20gXCIuL3R5cGVzL2V4cHJlc3Npb25zXCI7XG5pbXBvcnQgeyBTY2FubmVyIH0gZnJvbSBcIi4vc2Nhbm5lclwiO1xuaW1wb3J0IHsgRXhwcmVzc2lvblBhcnNlciBhcyBQYXJzZXIgfSBmcm9tIFwiLi9leHByZXNzaW9uLXBhcnNlclwiO1xuaW1wb3J0IHsgU2NvcGUsIENhbGxiYWNrU2NvcGUsIGtleWVkQXJncyB9IGZyb20gXCIuL3Njb3BlXCI7XG5pbXBvcnQgKiBhcyBUb2tlblR5cGUgZnJvbSBcIi4vdHlwZXMvdG9rZW4taWRzXCI7XG5pbXBvcnQgeyBBU1NJR05NRU5ULCBwcmVjZWRlbmNlIH0gZnJvbSBcIi4vdHlwZXMvdG9rZW5cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCB7IFNpZ25hbCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG4vLyBPbmx5IGFuIHVuYnJva2VuIG1lbWJlci9jYWxsIGNoYWluIHByb3BhZ2F0ZXMgYSBzaG9ydCBjaXJjdWl0LiBBIG5vcm1hbFxuLy8gdW5kZWZpbmVkIHJlc3VsdCAoaW5jbHVkaW5nIG9uZSBmcm9tIGEgbWV0aG9kKSBzdGlsbCByZXF1aXJlcyBhIG5ldyA/LlxuY29uc3Qgc2tpcHBlZCA9IFN5bWJvbCgpO1xuY29uc3QgdW53cmFwID0gKHZhbHVlOiBhbnkpID0+IHZhbHVlID09PSBza2lwcGVkID8gdW5kZWZpbmVkIDogdmFsdWU7XG5cbmZ1bmN0aW9uIHJlY29yZChlbmFibGVkOiBib29sZWFuLCBleHByOiBFeHByLkV4cHIsIHJlc3VsdDogYW55KSB7XG4gIGlmIChlbmFibGVkKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuZXhwb3J0IGNsYXNzIEludGVycHJldGVyIGltcGxlbWVudHMgRXhwci5FeHByVmlzaXRvcjxhbnk+IHtcbiAgcHVibGljIHNjb3BlID0gbmV3IFNjb3BlKCk7XG4gIHByaXZhdGUgc2Nhbm5lciA9IG5ldyBTY2FubmVyKCk7XG4gIHByaXZhdGUgcGFyc2VyID0gbmV3IFBhcnNlcigpO1xuXG4gIC8vIENhY2hlZCB0cmVlcyBtdXN0IG5ldmVyIHJldGFpbiBjb21wb25lbnQgaW5zdGFuY2VzIG9yIGV2ZW50IG9iamVjdHMuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcmVjb3JkUmVzdWx0cyA9IHRydWUpIHt9XG5cbiAgLyoqIEV2YWx1YXRlIG9uZSBleHByZXNzaW9uLiBBIGNvbnRpbnVvdXMgbWVtYmVyL2NhbGwgY2hhaW4gcmVzb2x2ZXMgYXMgYSB1bml0LiAqL1xuICBwdWJsaWMgZXZhbHVhdGUoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICBjb25zdCByZXN1bHQgPSBleHByLmFjY2VwdCh0aGlzKTtcbiAgICBpZiAodGhpcy5yZWNvcmRSZXN1bHRzKSBleHByLnJlc3VsdCA9IHJlc3VsdDtcbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgcHJvdGVjdGVkIHJlYWQodmFsdWU6IGFueSwgX2tleT86IEV4cHIuRXhwcik6IGFueSB7IHJldHVybiB2YWx1ZTsgfVxuXG4gIC8vIEEgYmluZGluZyBvciBjb21wb25lbnQgYXJndW1lbnQgY2FuIHBhc3MgYSBsaXZlIHJlZmVyZW5jZS4gT3BlcmF0b3JzXG4gIC8vIGNvbnN1bWUgaXRzIHZhbHVlIGluc3RlYWQuIFN0YW5kYWxvbmUgaW50ZXJwcmV0ZXJzIGtlZXAgb3JkaW5hcnkgSlMgcmVhZHMuXG4gIHByb3RlY3RlZCByYXcoZXhwcjogRXhwci5FeHByKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5ldmFsdWF0ZShleHByKTtcbiAgfVxuXG4gIHByaXZhdGUgbWVtYmVyKGV4cHI6IEV4cHIuR2V0LCByZWY/OiB7IHJlY2VpdmVyPzogYW55IH0pIHtcbiAgICBjb25zdCByZWNlaXZlciA9IHRoaXMucmVjZWl2ZXIoZXhwcik7XG4gICAgaWYgKHJlY2VpdmVyID09PSBza2lwcGVkIHx8IChyZWNlaXZlciA9PSBudWxsICYmIGV4cHIudHlwZSA9PT0gVG9rZW5UeXBlLlF1ZXN0aW9uRG90KSkgcmV0dXJuIHNraXBwZWQ7XG4gICAgaWYgKHJlZikgcmVmLnJlY2VpdmVyID0gcmVjZWl2ZXI7XG4gICAgcmV0dXJuIHJlY2VpdmVyW3RoaXMubWVtYmVyS2V5KGV4cHIua2V5KV07XG4gIH1cblxuICBwcm90ZWN0ZWQgbWVtYmVyS2V5KGtleTogRXhwci5FeHByKSB7XG4gICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoa2V5KTtcbiAgfVxuXG4gIC8vIFJlc29sdmUgYmVmb3JlIGV2YWx1YXRpbmcgYSBjb21wdXRlZCBrZXkgc28gb3B0aW9uYWwgYWNjZXNzIGNhbiBza2lwIGl0LlxuICBwcml2YXRlIHJlY2VpdmVyKGV4cHI6IEV4cHIuR2V0IHwgRXhwci5TZXQpIHtcbiAgICBjb25zdCBvYmplY3QgPSBleHByLmVudGl0eSBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0aGlzLnJhdyhleHByLmVudGl0eSkgOiB0aGlzLmNoYWluKGV4cHIuZW50aXR5KTtcbiAgICByZXR1cm4gdGhpcy5yZWFkKG9iamVjdCwgZXhwci5rZXkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGFpbihleHByOiBFeHByLkV4cHIsIHJlZj86IHsgcmVjZWl2ZXI/OiBhbnkgfSk6IGFueSB7XG4gICAgbGV0IHZhbHVlO1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5HZXQpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5tZW1iZXIoZXhwciwgcmVmKTtcbiAgICB9IGVsc2UgaWYgKGV4cHIgaW5zdGFuY2VvZiBFeHByLkNhbGwpIHtcbiAgICAgIHZhbHVlID0gdGhpcy5pbnZva2UoZXhwcik7XG4gICAgfSBlbHNlIGlmIChyZWYgJiYgZXhwciBpbnN0YW5jZW9mIEV4cHIuR3JvdXBpbmcpIHtcbiAgICAgIC8vIFBhcmVudGhlc2VzIGVuZCBvcHRpb25hbCBjaGFpbmluZyBidXQgcHJlc2VydmUgYSBtZXRob2QgcmVjZWl2ZXIuXG4gICAgICB2YWx1ZSA9IHVud3JhcCh0aGlzLmNoYWluKGV4cHIuZXhwcmVzc2lvbiwgcmVmKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB0aGlzLnJhdyhleHByKTtcbiAgICB9XG4gICAgcmVjb3JkKHRoaXMucmVjb3JkUmVzdWx0cywgZXhwciwgdW53cmFwKHZhbHVlKSk7XG4gICAgcmV0dXJuIHZhbHVlO1xuICB9XG5cbiAgcHJpdmF0ZSBpbnZva2UoeyBjYWxsZWU6IHRhcmdldCwgYXJncywgb3B0aW9uYWwgfTogUGljazxFeHByLkNhbGwsIFwiY2FsbGVlXCIgfCBcImFyZ3NcIiB8IFwib3B0aW9uYWxcIj4sIGluaXRpYWw/OiBhbnlbXSkge1xuICAgIGNvbnN0IHJlZjogeyByZWNlaXZlcjogdW5rbm93biB9ID0geyByZWNlaXZlcjogdW5kZWZpbmVkIH07XG4gICAgY29uc3QgZm4gPSB0aGlzLnJlYWQodGhpcy5jaGFpbih0YXJnZXQsIHJlZikpO1xuICAgIGlmIChmbiA9PT0gc2tpcHBlZCB8fCAob3B0aW9uYWwgJiYgZm4gPT0gbnVsbCkpIHJldHVybiBza2lwcGVkO1xuICAgIC8vIEZpeGVkIGFyZ3VtZW50IGxpc3RzIGNhbiBnbyBzdHJhaWdodCB0byBhcHBseS4gUGlwZWxpbmVzIHByZXBlbmQgYVxuICAgIC8vIHZhbHVlLCBhbmQgZXZlbiBhbiBpbnZhbGlkIGNhbGxlZSBtdXN0IGV2YWx1YXRlIGl0cyBhcmd1bWVudHMgZmlyc3QuXG4gICAgaWYgKCFpbml0aWFsICYmIHR5cGVvZiBmbiA9PT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICBpZiAoIWFyZ3MubGVuZ3RoKSByZXR1cm4gUmVmbGVjdC5hcHBseShmbiwgcmVmLnJlY2VpdmVyLCBbXSk7XG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDEgJiYgIShhcmdzWzBdIGluc3RhbmNlb2YgRXhwci5TcHJlYWQpKSB7XG4gICAgICAgIHJldHVybiBSZWZsZWN0LmFwcGx5KGZuLCByZWYucmVjZWl2ZXIsIFt0aGlzLmV2YWx1YXRlKGFyZ3NbMF0pXSk7XG4gICAgICB9XG4gICAgfVxuICAgIGNvbnN0IHZhbHVlcyA9IHRoaXMudmFsdWVzKGFyZ3MsIGluaXRpYWwpO1xuICAgIGlmICh0eXBlb2YgZm4gIT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgY29uc3QgbmFtZSA9IHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgPyB0YXJnZXQubmFtZS5sZXhlbWUgOiB1bmRlZmluZWQ7XG4gICAgICB0aGlzLmVycm9yKEtFcnJvckNvZGUuTk9UX0FfRlVOQ1RJT04sIHsgY2FsbGVlOiBuYW1lID8/IGZuLCBuYW1lOiBuYW1lIH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIFJlZmxlY3QuYXBwbHkoZm4sIHJlZi5yZWNlaXZlciwgdmFsdWVzKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFBpcGVsaW5lRXhwcihleHByOiBFeHByLlBpcGVsaW5lKTogYW55IHtcbiAgICBjb25zdCBhcmdzID0gW3RoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KV07XG4gICAgY29uc3QgcmlnaHQgPSBleHByLnJpZ2h0O1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UocmlnaHQgaW5zdGFuY2VvZiBFeHByLkNhbGwgPyByaWdodCA6IHsgY2FsbGVlOiByaWdodCwgYXJnczogW10sIG9wdGlvbmFsOiBmYWxzZSB9LCBhcmdzKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBcnJvd0Z1bmN0aW9uRXhwcihleHByOiBFeHByLkFycm93RnVuY3Rpb24pOiBhbnkge1xuICAgIGNvbnN0IGNhcHR1cmVkU2NvcGUgPSB0aGlzLnNjb3BlO1xuICAgIHJldHVybiAoLi4uYXJnczogYW55W10pID0+IHtcbiAgICAgIGNvbnN0IHByZXYgPSB0aGlzLnNjb3BlO1xuICAgICAgY29uc3QgbG9jYWxzID0gbmV3IENhbGxiYWNrU2NvcGUoY2FwdHVyZWRTY29wZSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGV4cHIucGFyYW1zLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGxvY2Fscy52YWx1ZXNbZXhwci5wYXJhbXNbaV0ubGV4ZW1lXSA9IGFyZ3NbaV07XG4gICAgICB9XG4gICAgICB0aGlzLnNjb3BlID0gbG9jYWxzO1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0dXJuIHRoaXMuZXZhbHVhdGUoZXhwci5ib2R5KTtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHRoaXMuc2NvcGUgPSBwcmV2O1xuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgZXJyb3IoY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IGFueSA9IHt9LCBsaW5lPzogbnVtYmVyLCBjb2w/OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyBsaW5lOiBsaW5lLCBjb2w6IGNvbCB9KTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFZhcmlhYmxlRXhwcihleHByOiBFeHByLlZhcmlhYmxlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5zY29wZS5nZXQoZXhwci5uYW1lLmxleGVtZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRBc3NpZ25FeHByKGV4cHI6IEV4cHIuQXNzaWduKTogYW55IHtcbiAgICAvLyBBIGxvY2FsIGRlY2xhcmF0aW9uIGNhbiBuYW1lIGEgc2lnbmFsIGZvciBhIGxhdGVyIEBiaW5kLlxuICAgIGlmICghKHRoaXMuc2NvcGUgaW5zdGFuY2VvZiBDYWxsYmFja1Njb3BlKSkge1xuICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLnJhdyhleHByLnZhbHVlKTtcbiAgICAgIHRoaXMuc2NvcGUuc2V0KGV4cHIubmFtZS5sZXhlbWUsIHZhbHVlKTtcbiAgICAgIHJldHVybiB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMuYXNzaWduKGV4cHIpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0S2V5RXhwcihleHByOiBFeHByLktleSk6IGFueSB7XG4gICAgcmV0dXJuIGV4cHIubmFtZS5saXRlcmFsO1xuICB9XG5cbiAgcHVibGljIHZpc2l0R2V0RXhwcihleHByOiBFeHByLkdldCk6IGFueSB7XG4gICAgcmV0dXJuIHVud3JhcCh0aGlzLm1lbWJlcihleHByKSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRTZXRFeHByKGV4cHI6IEV4cHIuU2V0KTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5hc3NpZ24oZXhwcik7XG4gIH1cblxuICAvLyBSZXNvbHZlIHRoZSB0YXJnZXQgb25jZSwgZXZlbiBmb3IgaXRlbXNbY3Vyc29yKytdICs9IG4uIEEgcGxhaW5cbiAgLy8gYXNzaWdubWVudCBtdXN0IG5vdCBpbnZva2UgYW4gYXJiaXRyYXJ5IGdldHRlciB0byBkaXNjb3ZlciBpdHMgdHlwZS5cbiAgcHJpdmF0ZSB0YXJnZXQoZXhwcjogRXhwci5Bc3NpZ24gfCBFeHByLlNldCB8IEV4cHIuVmFyaWFibGUgfCBFeHByLkdldCkge1xuICAgIGlmIChleHByIGluc3RhbmNlb2YgRXhwci5WYXJpYWJsZSB8fCBleHByIGluc3RhbmNlb2YgRXhwci5Bc3NpZ24pIHtcbiAgICAgIGNvbnN0IGtleSA9IGV4cHIubmFtZS5sZXhlbWU7XG4gICAgICByZXR1cm4gdGhpcy5kZXN0aW5hdGlvbih0aGlzLnNjb3BlLnRhcmdldChrZXkpLCBrZXkpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5kZXN0aW5hdGlvbih0aGlzLnJlY2VpdmVyKGV4cHIpLCB0aGlzLmV2YWx1YXRlKGV4cHIua2V5KSk7XG4gIH1cblxuICBwcm90ZWN0ZWQgZGVzdGluYXRpb24ob2JqZWN0OiBhbnksIGtleTogUHJvcGVydHlLZXkpIHtcbiAgICByZXR1cm4geyBvYmplY3Q6IG9iamVjdCwga2V5OiBrZXkgfTtcbiAgfVxuXG4gIHByaXZhdGUgYXNzaWduKGV4cHI6IEV4cHIuQXNzaWduIHwgRXhwci5TZXQpIHtcbiAgICBjb25zdCB7IG9iamVjdCwga2V5IH0gPSB0aGlzLnRhcmdldChleHByKTtcbiAgICBjb25zdCByaHMgPSBleHByLnZhbHVlO1xuICAgIC8vIE9ubHkgY29tcG91bmQgYXNzaWdubWVudHMgaGF2ZSBhIGJpbmFyeSBSSFMgd2l0aCBhbiBhc3NpZ25tZW50IG9wZXJhdG9yLlxuICAgIGlmIChyaHMgaW5zdGFuY2VvZiBFeHByLkJpbmFyeSAmJiBwcmVjZWRlbmNlKHJocy5vcGVyYXRvci50eXBlKSA9PT0gQVNTSUdOTUVOVCkge1xuICAgICAgY29uc3QgbGVmdCA9IHJlY29yZCh0aGlzLnJlY29yZFJlc3VsdHMsIHJocy5sZWZ0LCBvYmplY3Rba2V5XSk7XG4gICAgICByZXR1cm4gb2JqZWN0W2tleV0gPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCByaHMsIHRoaXMuYmluYXJ5KHJocywgbGVmdCkpO1xuICAgIH1cbiAgICByZXR1cm4gb2JqZWN0W2tleV0gPSB0aGlzLmV2YWx1YXRlKHJocyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZSh0YXJnZXQ6IEV4cHIuRXhwciwgaW5jcmVtZW50OiBudW1iZXIsIHByZWZpeDogYm9vbGVhbikge1xuICAgIGlmICghKHRhcmdldCBpbnN0YW5jZW9mIEV4cHIuVmFyaWFibGUgfHwgdGFyZ2V0IGluc3RhbmNlb2YgRXhwci5HZXQpKSB7XG4gICAgICByZXR1cm4gcHJlZml4XG4gICAgICAgID8gdGhpcy5lcnJvcihLRXJyb3JDb2RlLklOVkFMSURfUFJFRklYX1JWQUxVRSwgeyByaWdodDogdGFyZ2V0IH0sIHRhcmdldC5saW5lKVxuICAgICAgICA6IHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5JTlZBTElEX1BPU1RGSVhfTFZBTFVFLCB7IGVudGl0eTogdGFyZ2V0IH0sIHRhcmdldC5saW5lKTtcbiAgICB9XG4gICAgY29uc3QgeyBvYmplY3QsIGtleSB9ID0gdGhpcy50YXJnZXQodGFyZ2V0KTtcbiAgICBsZXQgdmFsdWUgPSByZWNvcmQodGhpcy5yZWNvcmRSZXN1bHRzLCB0YXJnZXQsIG9iamVjdFtrZXldKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IGluY3JlbWVudCA9PT0gMSA/IHZhbHVlKysgOiB2YWx1ZS0tO1xuICAgIG9iamVjdFtrZXldID0gdmFsdWU7XG4gICAgcmV0dXJuIHByZWZpeCA/IHZhbHVlIDogcHJldmlvdXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRQb3N0Zml4RXhwcihleHByOiBFeHByLlBvc3RmaXgpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnVwZGF0ZShleHByLmVudGl0eSwgZXhwci5pbmNyZW1lbnQsIGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdmFsdWVzKGV4cHJlc3Npb25zOiBFeHByLkV4cHJbXSwgdmFsdWVzOiBhbnlbXSA9IFtdKSB7XG4gICAgZm9yIChjb25zdCBleHByIG9mIGV4cHJlc3Npb25zKSB7XG4gICAgICBpZiAoZXhwciBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB2YWx1ZXMucHVzaCguLi50aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpKTtcbiAgICAgIGVsc2UgdmFsdWVzLnB1c2godGhpcy5ldmFsdWF0ZShleHByKSk7XG4gICAgfVxuICAgIHJldHVybiB2YWx1ZXM7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXN0RXhwcihleHByOiBFeHByLkxpc3QpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnZhbHVlcyhleHByLnZhbHVlKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFNwcmVhZEV4cHIoZXhwcjogRXhwci5TcHJlYWQpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLmV2YWx1YXRlKGV4cHIudmFsdWUpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIGNvbnN0IHRva2VucyA9IHRoaXMuc2Nhbm5lci5zY2FuKHNvdXJjZSk7XG4gICAgcmV0dXJuIGVhY2ggPyBbdGhpcy5wYXJzZXIuZm9yZWFjaCh0b2tlbnMsIHNvdXJjZSldIDogdGhpcy5wYXJzZXIucGFyc2UodG9rZW5zLCBzb3VyY2UpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHN0YXRpYyBpbnRlcnBvbGF0ZSh0ZXh0OiBzdHJpbmcsIHJlc29sdmU6IChzb3VyY2U6IHN0cmluZywgb2Zmc2V0OiBudW1iZXIpID0+IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKSB7XG4gICAgLy8gSW4gYCR7e25hbWV9fWAgdGhlIGRvbGxhciBpcyBhIGN1cnJlbmN5IHByZWZpeCBvbiBhIGxlZ2FjeSBwbGFjZWhvbGRlci5cbiAgICBjb25zdCBvcGVuID0gbGl0ZXJhbCA/IC9cXHtcXHt8XFwkXFx7KD8hXFx7KS9nIDogL1xce1xcey9nO1xuICAgIGxldCByZXN1bHQgPSBcIlwiLCBjdXJzb3IgPSAwO1xuICAgIHdoaWxlIChvcGVuLnRlc3QodGV4dCkpIHtcbiAgICAgIGNvbnN0IHN0YXJ0ID0gb3Blbi5sYXN0SW5kZXg7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKHRleHQsIHN0YXJ0KTtcbiAgICAgIGlmIChlbmQgPT09IHN0YXJ0KSBjb250aW51ZTtcbiAgICAgIHJlc3VsdCArPSB0ZXh0LnNsaWNlKGN1cnNvciwgc3RhcnQgLSAyKSArIHJlc29sdmUodGV4dC5zbGljZShzdGFydCwgZW5kKSwgc3RhcnQpO1xuICAgICAgY3Vyc29yID0gb3Blbi5sYXN0SW5kZXggPSBlbmQgKyAodGV4dFtzdGFydCAtIDJdID09PSBcIiRcIiA/IDEgOiAyKTtcbiAgICB9XG4gICAgcmV0dXJuIHJlc3VsdCArIHRleHQuc2xpY2UoY3Vyc29yKTtcbiAgfVxuXG4gIHByb3RlY3RlZCBpbnRlcnBvbGF0ZVRlbXBsYXRlKHRleHQ6IHN0cmluZywgbGl0ZXJhbCA9IGZhbHNlKTogc3RyaW5nIHtcbiAgICByZXR1cm4gSW50ZXJwcmV0ZXIuaW50ZXJwb2xhdGUodGV4dCwgc291cmNlID0+IHtcbiAgICAgIGxldCByZXN1bHQgPSBcIlwiO1xuICAgICAgZm9yIChjb25zdCBleHByZXNzaW9uIG9mIHRoaXMudGVtcGxhdGVQYXJzZShzb3VyY2UpKSByZXN1bHQgKz0gU3RyaW5nKHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbikpO1xuICAgICAgcmV0dXJuIHJlc3VsdDtcbiAgICB9LCBsaXRlcmFsKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdFRlbXBsYXRlRXhwcihleHByOiBFeHByLlRlbXBsYXRlKTogYW55IHtcbiAgICByZXR1cm4gdGhpcy5pbnRlcnBvbGF0ZVRlbXBsYXRlKGV4cHIudmFsdWUsIHRydWUpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QmluYXJ5RXhwcihleHByOiBFeHByLkJpbmFyeSk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMuYmluYXJ5KGV4cHIsIHRoaXMuZXZhbHVhdGUoZXhwci5sZWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmFyeShleHByOiBFeHByLkJpbmFyeSwgbGVmdDogYW55KSB7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuXG4gICAgc3dpdGNoIChleHByLm9wZXJhdG9yLnR5cGUpIHtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLk1pbnVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLSByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlNsYXNoOlxuICAgICAgY2FzZSBUb2tlblR5cGUuU2xhc2hFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgLyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlN0YXI6XG4gICAgICBjYXNlIFRva2VuVHlwZS5TdGFyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ICogcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5QZXJjZW50OlxuICAgICAgY2FzZSBUb2tlblR5cGUuUGVyY2VudEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCAlIHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuUGx1czpcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgKyByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBpcGU6XG4gICAgICAgIHJldHVybiBsZWZ0IHwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5DYXJldDpcbiAgICAgICAgcmV0dXJuIGxlZnQgXiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkdyZWF0ZXI6XG4gICAgICAgIHJldHVybiBsZWZ0ID4gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5HcmVhdGVyRXF1YWw6XG4gICAgICAgIHJldHVybiBsZWZ0ID49IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuTGVzczpcbiAgICAgICAgcmV0dXJuIGxlZnQgPCByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlc3NFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPD0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5FcXVhbEVxdWFsOlxuICAgICAgY2FzZSBUb2tlblR5cGUuRXF1YWxFcXVhbEVxdWFsOlxuICAgICAgICByZXR1cm4gbGVmdCA9PT0gcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWw6XG4gICAgICBjYXNlIFRva2VuVHlwZS5CYW5nRXF1YWxFcXVhbDpcbiAgICAgICAgcmV0dXJuIGxlZnQgIT09IHJpZ2h0O1xuICAgICAgY2FzZSBUb2tlblR5cGUuSW5zdGFuY2VvZjpcbiAgICAgICAgcmV0dXJuIGxlZnQgaW5zdGFuY2VvZiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkluOlxuICAgICAgICByZXR1cm4gbGVmdCBpbiByaWdodDtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLkxlZnRTaGlmdDpcbiAgICAgICAgcmV0dXJuIGxlZnQgPDwgcmlnaHQ7XG4gICAgICBjYXNlIFRva2VuVHlwZS5SaWdodFNoaWZ0OlxuICAgICAgICByZXR1cm4gbGVmdCA+PiByaWdodDtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX0JJTkFSWV9PUEVSQVRPUiwgeyBvcGVyYXRvcjogZXhwci5vcGVyYXRvciB9LCBleHByLmxpbmUpO1xuICAgICAgICByZXR1cm4gbnVsbDsgLy8gdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMb2dpY2FsRXhwcihleHByOiBFeHByLkxvZ2ljYWwpOiBhbnkge1xuICAgIGNvbnN0IGxlZnQgPSB0aGlzLnJhdyhleHByLmxlZnQpO1xuICAgIGNvbnN0IHVzZUxlZnQgPSBleHByLm9wZXJhdG9yLnR5cGUgPT09IFRva2VuVHlwZS5PciA/IHRoaXMucmVhZChsZWZ0KSA6ICF0aGlzLnJlYWQobGVmdCk7XG4gICAgcmV0dXJuIHVzZUxlZnQgPyBsZWZ0IDogdGhpcy5yYXcoZXhwci5yaWdodCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXJuYXJ5RXhwcihleHByOiBFeHByLlRlcm5hcnkpOiBhbnkge1xuICAgIHJldHVybiB0aGlzLnJhdyh0aGlzLmV2YWx1YXRlKGV4cHIuY29uZGl0aW9uKSA/IGV4cHIudGhlbkV4cHIgOiBleHByLmVsc2VFeHByKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdE51bGxDb2FsZXNjaW5nRXhwcihleHByOiBFeHByLk51bGxDb2FsZXNjaW5nKTogYW55IHtcbiAgICBjb25zdCBsZWZ0ID0gdGhpcy5yYXcoZXhwci5sZWZ0KTtcbiAgICByZXR1cm4gdGhpcy5yZWFkKGxlZnQpID09IG51bGwgPyB0aGlzLnJhdyhleHByLnJpZ2h0KSA6IGxlZnQ7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRHcm91cGluZ0V4cHIoZXhwcjogRXhwci5Hcm91cGluZyk6IGFueSB7XG4gICAgcmV0dXJuIHRoaXMucmF3KGV4cHIuZXhwcmVzc2lvbik7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRMaXRlcmFsRXhwcihleHByOiBFeHByLkxpdGVyYWwpOiBhbnkge1xuICAgIHJldHVybiBleHByLnZhbHVlO1xuICB9XG5cbiAgcHVibGljIHZpc2l0VW5hcnlFeHByKGV4cHI6IEV4cHIuVW5hcnkpOiBhbnkge1xuICAgIHN3aXRjaCAoZXhwci5vcGVyYXRvci50eXBlKSB7XG4gICAgICBjYXNlIFRva2VuVHlwZS5NaW51czpcbiAgICAgICAgcmV0dXJuIC10aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuQmFuZzpcbiAgICAgICAgcmV0dXJuICF0aGlzLmV2YWx1YXRlKGV4cHIucmlnaHQpO1xuICAgICAgY2FzZSBUb2tlblR5cGUuVGlsZGU6XG4gICAgICAgIHJldHVybiB+dGhpcy5ldmFsdWF0ZShleHByLnJpZ2h0KTtcbiAgICAgIGNhc2UgVG9rZW5UeXBlLlBsdXNQbHVzOlxuICAgICAgY2FzZSBUb2tlblR5cGUuTWludXNNaW51czpcbiAgICAgICAgcmV0dXJuIHRoaXMudXBkYXRlKGV4cHIucmlnaHQsIGV4cHIub3BlcmF0b3IudHlwZSA9PT0gVG9rZW5UeXBlLlBsdXNQbHVzID8gMSA6IC0xLCB0cnVlKTtcbiAgICAgIGRlZmF1bHQ6XG4gICAgICAgIHRoaXMuZXJyb3IoS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SLCB7IG9wZXJhdG9yOiBleHByLm9wZXJhdG9yIH0sIGV4cHIubGluZSk7XG4gICAgICAgIHJldHVybiBudWxsOyAvLyBzaG91bGQgYmUgdW5yZWFjaGFibGVcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdmlzaXRDYWxsRXhwcihleHByOiBFeHByLkNhbGwpOiBhbnkge1xuICAgIHJldHVybiB1bndyYXAodGhpcy5pbnZva2UoZXhwcikpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0TmV3RXhwcihleHByOiBFeHByLk5ldyk6IGFueSB7XG4gICAgY29uc3QgY2xhenogPSB0aGlzLmV2YWx1YXRlKGV4cHIuY2xhenopO1xuXG4gICAgaWYgKHR5cGVvZiBjbGF6eiAhPT0gXCJmdW5jdGlvblwiKSB7XG4gICAgICB0aGlzLmVycm9yKFxuICAgICAgICBLRXJyb3JDb2RlLk5PVF9BX0NMQVNTLFxuICAgICAgICB7IGNsYXp6OiBjbGF6eiB9LFxuICAgICAgICBleHByLmxpbmVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgcmV0dXJuIG5ldyBjbGF6eiguLi50aGlzLnZhbHVlcyhleHByLmFyZ3MpKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERpY3Rpb25hcnlFeHByKGV4cHI6IEV4cHIuRGljdGlvbmFyeSk6IGFueSB7XG4gICAgY29uc3QgZGljdDogYW55ID0ge307XG4gICAgZm9yIChjb25zdCBwcm9wZXJ0eSBvZiBleHByLnByb3BlcnRpZXMpIHtcbiAgICAgIGlmIChwcm9wZXJ0eSBpbnN0YW5jZW9mIEV4cHIuU3ByZWFkKSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZGljdCwgdGhpcy5ldmFsdWF0ZSgocHJvcGVydHkgYXMgRXhwci5TcHJlYWQpLnZhbHVlKSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBrZXkgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkua2V5KTtcbiAgICAgICAgY29uc3QgdmFsdWUgPSB0aGlzLmV2YWx1YXRlKChwcm9wZXJ0eSBhcyBFeHByLlNldCkudmFsdWUpO1xuICAgICAgICBkaWN0W2tleV0gPSB2YWx1ZTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGRpY3Q7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUeXBlb2ZFeHByKGV4cHI6IEV4cHIuVHlwZW9mKTogYW55IHtcbiAgICByZXR1cm4gdHlwZW9mIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRFYWNoRXhwcihleHByOiBFeHByLkVhY2gpOiBhbnkge1xuICAgIHJldHVybiBbXG4gICAgICBleHByLm5hbWUubGV4ZW1lLFxuICAgICAgZXhwci5rZXk/LmxleGVtZSA/PyBudWxsLFxuICAgICAgdGhpcy5ldmFsdWF0ZShleHByLml0ZXJhYmxlKSxcbiAgICBdO1xuICB9XG5cbiAgdmlzaXRWb2lkRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgcmV0dXJuIFwiXCI7XG4gIH1cblxuICB2aXNpdERlYnVnRXhwcihleHByOiBFeHByLlZvaWQpOiBhbnkge1xuICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGUoZXhwci52YWx1ZSk7XG4gICAgY29uc29sZS5sb2cocmVzdWx0KTtcbiAgICByZXR1cm4gXCJcIjtcbiAgfVxufVxuXG4vLyBUaGUgcmVuZGVyZXIgcmV1c2VzIHN5bnRheCB0cmVlcyBhY3Jvc3Mgc2NvcGVzLiBTdGFuZGFsb25lIGludGVycHJldGVyc1xuLy8gY2FuIHJlY29yZCByZXN1bHRzIG9uIHRob3NlIHRyZWVzLCBzbyBvbmx5IGNhY2hlIGluIHRoaXMgaW1wbGVtZW50YXRpb24uXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVJbnRlcnByZXRlciBleHRlbmRzIEludGVycHJldGVyIHtcbiAgcHJpdmF0ZSBleHByZXNzaW9ucyA9IG5ldyBNYXA8c3RyaW5nLCBFeHByLkV4cHJbXT4oKTtcblxuICBjb25zdHJ1Y3RvcigpIHsgc3VwZXIoZmFsc2UpOyB9XG5cbiAgcHVibGljIGV2YWx1YXRlKGV4cHI6IEV4cHIuRXhwcikge1xuICAgIHJldHVybiB0aGlzLnJlYWQoZXhwci5hY2NlcHQodGhpcykpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHJhdyhleHByOiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4gZXhwci5hY2NlcHQodGhpcyk7XG4gIH1cblxuICAvLyBEb3R0ZWQgdGVtcGxhdGUgcHJvcGVydGllcyBoYXZlIGEgZml4ZWQgc3RyaW5nIGtleS4gQ29tcHV0ZWQga2V5c1xuICAvLyBzdGlsbCBldmFsdWF0ZSBpbiBzY29wZSwgb25seSBhZnRlciB0aGUgb3B0aW9uYWwgcmVjZWl2ZXIgY2hlY2suXG4gIHByb3RlY3RlZCBtZW1iZXJLZXkoa2V5OiBFeHByLkV4cHIpIHtcbiAgICByZXR1cm4ga2V5IGluc3RhbmNlb2YgRXhwci5LZXkgPyBrZXkubmFtZS5saXRlcmFsIDogdGhpcy5ldmFsdWF0ZShrZXkpO1xuICB9XG5cbiAgcHJvdGVjdGVkIHJlYWQodmFsdWU6IGFueSwga2V5PzogRXhwci5FeHByKTogYW55IHtcbiAgICBpZiAoISh2YWx1ZSBpbnN0YW5jZW9mIFNpZ25hbCkpIHJldHVybiB2YWx1ZTtcbiAgICAvLyBLZWVwIGV4cGxpY2l0IC52YWx1ZSBhbmQgbWV0aG9kcyBzdWNoIGFzIC5wZWVrKCkgb24gdGhlIHNpZ25hbC5cbiAgICBpZiAoa2V5IGluc3RhbmNlb2YgRXhwci5LZXkgfHwga2V5IGluc3RhbmNlb2YgRXhwci5MaXRlcmFsKSB7XG4gICAgICBjb25zdCBuYW1lID0ga2V5IGluc3RhbmNlb2YgRXhwci5LZXkgPyBrZXkubmFtZS5sZXhlbWUgOiBrZXkudmFsdWU7XG4gICAgICBpZiAobmFtZSA9PT0gXCJ2YWx1ZVwiIHx8IG5hbWUgPT09IFwicGVla1wiIHx8IG5hbWUgPT09IFwib25DaGFuZ2VcIiB8fFxuICAgICAgICAgIG5hbWUgPT09IFwid3JpdGFibGVcIiB8fCBuYW1lID09PSBcInVuc3Vic2NyaWJlXCIpIHJldHVybiB2YWx1ZTtcbiAgICB9XG4gICAgcmV0dXJuIHZhbHVlLnZhbHVlO1xuICB9XG5cbiAgcHJvdGVjdGVkIGRlc3RpbmF0aW9uKG9iamVjdDogYW55LCBrZXk6IFByb3BlcnR5S2V5KSB7XG4gICAgLy8gS2V5ZWQgY29tcG9uZW50IHByb3BzIGNhbiBiZSBzdG9yZWQgYmVoaW5kIGZyYW1ld29yay1vd25lZCBhY2Nlc3NvcnMuXG4gICAgY29uc3QgZmllbGQgPSBrZXllZEFyZ3MuZ2V0KG9iamVjdCkgPyBvYmplY3Rba2V5XSA6IGRlc2NyaXB0b3Iob2JqZWN0LCBrZXkpPy52YWx1ZTtcbiAgICByZXR1cm4gZmllbGQgaW5zdGFuY2VvZiBTaWduYWwgPyB7IG9iamVjdDogZmllbGQsIGtleTogXCJ2YWx1ZVwiIH0gOiB7IG9iamVjdDogb2JqZWN0LCBrZXk6IGtleSB9O1xuICB9XG5cbiAgcHJvdGVjdGVkIHRlbXBsYXRlUGFyc2Uoc291cmNlOiBzdHJpbmcsIGVhY2ggPSBmYWxzZSkge1xuICAgIC8vIFVzZSB0aGUgc291cmNlIGRpcmVjdGx5IG9uIGhvdCByZWFkcy4gT25seSBmb3JlYWNoIHByb2R1Y2VzIGFuIEVhY2hcbiAgICAvLyByb290LCBzbyB0aGUgc2FtZSB0ZXh0IGluIHRoZSBvdGhlciBncmFtbWFyIHN0aWxsIGdldHMgdmFsaWRhdGVkLlxuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMuZXhwcmVzc2lvbnMuZ2V0KHNvdXJjZSk7XG4gICAgaWYgKGNhY2hlZCAmJiAoY2FjaGVkWzBdIGluc3RhbmNlb2YgRXhwci5FYWNoKSA9PT0gZWFjaCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBleHByZXNzaW9ucyA9IHN1cGVyLnRlbXBsYXRlUGFyc2Uoc291cmNlLCBlYWNoKTtcbiAgICBpZiAodGhpcy5leHByZXNzaW9ucy5zaXplID49IDUxMikgdGhpcy5leHByZXNzaW9ucy5kZWxldGUodGhpcy5leHByZXNzaW9ucy5rZXlzKCkubmV4dCgpLnZhbHVlISk7XG4gICAgdGhpcy5leHByZXNzaW9ucy5zZXQoc291cmNlLCBleHByZXNzaW9ucyk7XG4gICAgcmV0dXJuIGV4cHJlc3Npb25zO1xuICB9XG5cbiAgcHVibGljIGV4ZWN1dGUoc291cmNlOiBzdHJpbmcsIHNjb3BlID0gdGhpcy5zY29wZSwgbW9kZT86IFwiZWFjaFwiIHwgXCJyZWZlcmVuY2VcIiwgb2JzZXJ2ZT86ICh2YWx1ZTogdW5rbm93bikgPT4gdm9pZCkge1xuICAgIGNvbnN0IHByZXZpb3VzID0gdGhpcy5zY29wZTtcbiAgICB0aGlzLnNjb3BlID0gc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGxldCByZXN1bHQ7XG4gICAgICBmb3IgKGNvbnN0IGV4cHJlc3Npb24gb2YgdGhpcy50ZW1wbGF0ZVBhcnNlKHNvdXJjZSwgbW9kZSA9PT0gXCJlYWNoXCIpKSB7XG4gICAgICAgIHJlc3VsdCA9IG1vZGUgPT09IFwicmVmZXJlbmNlXCIgPyB0aGlzLnJhdyhleHByZXNzaW9uKSA6IHRoaXMuZXZhbHVhdGUoZXhwcmVzc2lvbik7XG4gICAgICAgIC8vIEEgbGF0ZXIgc3RhdGVtZW50IGNhbiB0aHJvdyBiZWZvcmUgdGhlIGV2ZW50IGhhbmRsZXIgcmV0dXJucy5cbiAgICAgICAgb2JzZXJ2ZT8uKHJlc3VsdCk7XG4gICAgICB9XG4gICAgICByZXR1cm4gcmVzdWx0O1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLnNjb3BlID0gcHJldmlvdXM7XG4gICAgfVxuICB9XG5cbiAgLy8gUm93cyBzaGFyZSBzeW50YXgsIG5ldmVyIHZhbHVlcy4gQSBzaW5nbGUgaW50ZXJwb2xhdGlvbiBuZWVkcyBuZWl0aGVyXG4gIC8vIGEgbmV3IGRlbGltaXRlciBzY2FuIG5vciBhbiBpbnRlcm1lZGlhdGUgc3RyaW5nIG9uIHN1YnNlcXVlbnQgcmVhZHMuXG4gIHByaXZhdGUgcGxhY2Vob2xkZXJzID0gbmV3IFdlYWtNYXA8b2JqZWN0LCB7IHRleHQ6IHN0cmluZzsgZXhwcmVzc2lvbjogRXhwci5FeHByIH0+KCk7XG5cbiAgcHVibGljIHJlbmRlcihub2RlOiB7IHZhbHVlOiBzdHJpbmcgfSkge1xuICAgIGNvbnN0IHRleHQgPSBub2RlLnZhbHVlO1xuICAgIGNvbnN0IGNhY2hlZCA9IHRoaXMucGxhY2Vob2xkZXJzLmdldChub2RlKTtcbiAgICBpZiAoY2FjaGVkPy50ZXh0ID09PSB0ZXh0KSByZXR1cm4gU3RyaW5nKHRoaXMuZXZhbHVhdGUoY2FjaGVkLmV4cHJlc3Npb24pKTtcbiAgICBpZiAodGV4dC5sZW5ndGggPiA0ICYmIHRleHQuc3RhcnRzV2l0aChcInt7XCIpICYmIGludGVycG9sYXRpb25FbmQodGV4dCwgMikgPT09IHRleHQubGVuZ3RoIC0gMikge1xuICAgICAgY29uc3QgZXhwcmVzc2lvbnMgPSB0aGlzLnRlbXBsYXRlUGFyc2UodGV4dC5zbGljZSgyLCAtMikpO1xuICAgICAgaWYgKGV4cHJlc3Npb25zLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICB0aGlzLnBsYWNlaG9sZGVycy5zZXQobm9kZSwgeyB0ZXh0OiB0ZXh0LCBleHByZXNzaW9uOiBleHByZXNzaW9uc1swXSB9KTtcbiAgICAgICAgcmV0dXJuIFN0cmluZyh0aGlzLmV2YWx1YXRlKGV4cHJlc3Npb25zWzBdKSk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmludGVycG9sYXRlVGVtcGxhdGUodGV4dCk7XG4gIH1cbn1cbiIsImV4cG9ydCBhYnN0cmFjdCBjbGFzcyBLTm9kZTxQYXJlbnQgPSBOb2RlPiB7XG4gICAgcHVibGljIGxpbmU6IG51bWJlcjtcbiAgICBwdWJsaWMgdHlwZTogc3RyaW5nO1xuICAgIHB1YmxpYyBhYnN0cmFjdCBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgS05vZGVWaXNpdG9yPFIsIFBhcmVudCA9IE5vZGU+IHtcbiAgICB2aXNpdEVsZW1lbnRLTm9kZShrbm9kZTogRWxlbWVudDxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0QXR0cmlidXRlS05vZGUoa25vZGU6IEF0dHJpYnV0ZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xuICAgIHZpc2l0VGV4dEtOb2RlKGtub2RlOiBUZXh0PFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFI7XG4gICAgdmlzaXRDb21tZW50S05vZGUoa25vZGU6IENvbW1lbnQ8UGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUjtcbiAgICB2aXNpdERvY3R5cGVLTm9kZShrbm9kZTogRG9jdHlwZTxQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSO1xufVxuXG5leHBvcnQgY2xhc3MgRWxlbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyBuYW1lOiBzdHJpbmc7XG4gICAgcHVibGljIGF0dHJpYnV0ZXM6IEtOb2RlW107XG4gICAgcHVibGljIGNoaWxkcmVuOiBLTm9kZVtdO1xuICAgIHB1YmxpYyBzZWxmOiBib29sZWFuO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCBhdHRyaWJ1dGVzOiBLTm9kZVtdLCBjaGlsZHJlbjogS05vZGVbXSwgc2VsZjogYm9vbGVhbiwgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnZWxlbWVudCc7XG4gICAgICAgIHRoaXMubmFtZSA9IG5hbWU7XG4gICAgICAgIHRoaXMuYXR0cmlidXRlcyA9IGF0dHJpYnV0ZXM7XG4gICAgICAgIHRoaXMuY2hpbGRyZW4gPSBjaGlsZHJlbjtcbiAgICAgICAgdGhpcy5zZWxmID0gc2VsZjtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRFbGVtZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5FbGVtZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBBdHRyaWJ1dGU8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgbmFtZTogc3RyaW5nO1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IobmFtZTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdhdHRyaWJ1dGUnO1xuICAgICAgICB0aGlzLm5hbWUgPSBuYW1lO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0QXR0cmlidXRlS05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5BdHRyaWJ1dGUnO1xuICAgIH1cbn1cblxuZXhwb3J0IGNsYXNzIFRleHQ8UGFyZW50ID0gTm9kZT4gZXh0ZW5kcyBLTm9kZTxQYXJlbnQ+IHtcbiAgICBwdWJsaWMgdmFsdWU6IHN0cmluZztcblxuICAgIGNvbnN0cnVjdG9yKHZhbHVlOiBzdHJpbmcsIGxpbmU6IG51bWJlciA9IDApIHtcbiAgICAgICAgc3VwZXIoKTtcbiAgICAgICAgdGhpcy50eXBlID0gJ3RleHQnO1xuICAgICAgICB0aGlzLnZhbHVlID0gdmFsdWU7XG4gICAgICAgIHRoaXMubGluZSA9IGxpbmU7XG4gICAgfVxuXG4gICAgcHVibGljIGFjY2VwdDxSPih2aXNpdG9yOiBLTm9kZVZpc2l0b3I8UiwgUGFyZW50PiwgcGFyZW50PzogUGFyZW50KTogUiB7XG4gICAgICAgIHJldHVybiB2aXNpdG9yLnZpc2l0VGV4dEtOb2RlKHRoaXMsIHBhcmVudCk7XG4gICAgfVxuXG4gICAgcHVibGljIHRvU3RyaW5nKCk6IHN0cmluZyB7XG4gICAgICAgIHJldHVybiAnS05vZGUuVGV4dCc7XG4gICAgfVxufVxuXG5leHBvcnQgY2xhc3MgQ29tbWVudDxQYXJlbnQgPSBOb2RlPiBleHRlbmRzIEtOb2RlPFBhcmVudD4ge1xuICAgIHB1YmxpYyB2YWx1ZTogc3RyaW5nO1xuXG4gICAgY29uc3RydWN0b3IodmFsdWU6IHN0cmluZywgbGluZTogbnVtYmVyID0gMCkge1xuICAgICAgICBzdXBlcigpO1xuICAgICAgICB0aGlzLnR5cGUgPSAnY29tbWVudCc7XG4gICAgICAgIHRoaXMudmFsdWUgPSB2YWx1ZTtcbiAgICAgICAgdGhpcy5saW5lID0gbGluZTtcbiAgICB9XG5cbiAgICBwdWJsaWMgYWNjZXB0PFI+KHZpc2l0b3I6IEtOb2RlVmlzaXRvcjxSLCBQYXJlbnQ+LCBwYXJlbnQ/OiBQYXJlbnQpOiBSIHtcbiAgICAgICAgcmV0dXJuIHZpc2l0b3IudmlzaXRDb21tZW50S05vZGUodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICBwdWJsaWMgdG9TdHJpbmcoKTogc3RyaW5nIHtcbiAgICAgICAgcmV0dXJuICdLTm9kZS5Db21tZW50JztcbiAgICB9XG59XG5cbmV4cG9ydCBjbGFzcyBEb2N0eXBlPFBhcmVudCA9IE5vZGU+IGV4dGVuZHMgS05vZGU8UGFyZW50PiB7XG4gICAgcHVibGljIHZhbHVlOiBzdHJpbmc7XG5cbiAgICBjb25zdHJ1Y3Rvcih2YWx1ZTogc3RyaW5nLCBsaW5lOiBudW1iZXIgPSAwKSB7XG4gICAgICAgIHN1cGVyKCk7XG4gICAgICAgIHRoaXMudHlwZSA9ICdkb2N0eXBlJztcbiAgICAgICAgdGhpcy52YWx1ZSA9IHZhbHVlO1xuICAgICAgICB0aGlzLmxpbmUgPSBsaW5lO1xuICAgIH1cblxuICAgIHB1YmxpYyBhY2NlcHQ8Uj4odmlzaXRvcjogS05vZGVWaXNpdG9yPFIsIFBhcmVudD4sIHBhcmVudD86IFBhcmVudCk6IFIge1xuICAgICAgICByZXR1cm4gdmlzaXRvci52aXNpdERvY3R5cGVLTm9kZSh0aGlzLCBwYXJlbnQpO1xuICAgIH1cblxuICAgIHB1YmxpYyB0b1N0cmluZygpOiBzdHJpbmcge1xuICAgICAgICByZXR1cm4gJ0tOb2RlLkRvY3R5cGUnO1xuICAgIH1cbn1cblxuIiwiaW1wb3J0IHsgaW50ZXJwb2xhdGlvbkVuZCB9IGZyb20gXCIuL2ludGVycG9sYXRpb25cIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yLCBLRXJyb3JDb2RlVHlwZSB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgKiBhcyBOb2RlIGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5pbXBvcnQgeyBTZWxmQ2xvc2luZ1RhZ3MgfSBmcm9tIFwiLi90eXBlcy90b2tlblwiO1xuXG5leHBvcnQgY2xhc3MgVGVtcGxhdGVQYXJzZXIge1xuICBwdWJsaWMgY3VycmVudDogbnVtYmVyO1xuICBwdWJsaWMgbGluZTogbnVtYmVyO1xuICBwdWJsaWMgY29sOiBudW1iZXI7XG4gIHB1YmxpYyBzb3VyY2U6IHN0cmluZztcbiAgcHVibGljIG5vZGVzOiBOb2RlLktOb2RlW107XG5cbiAgcHVibGljIHBhcnNlKHNvdXJjZTogc3RyaW5nKTogTm9kZS5LTm9kZVtdIHtcbiAgICB0aGlzLmN1cnJlbnQgPSAwO1xuICAgIHRoaXMubGluZSA9IDE7XG4gICAgdGhpcy5jb2wgPSAxO1xuICAgIHRoaXMuc291cmNlID0gc291cmNlO1xuICAgIHRoaXMubm9kZXMgPSBbXTtcblxuICAgIGNoaWxkcmVuKHRoaXMsIHRoaXMubm9kZXMpO1xuICAgIHRoaXMuc291cmNlID0gXCJcIjtcbiAgICByZXR1cm4gdGhpcy5ub2RlcztcbiAgfVxufVxuXG5mdW5jdGlvbiBtYXRjaChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCB0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgaWYgKCFjaGVjayhjdXJzb3IsIHRleHQpKSByZXR1cm4gZmFsc2U7XG4gIGN1cnNvci5jdXJyZW50ICs9IHRleHQubGVuZ3RoO1xuICBjdXJzb3IuY29sICs9IHRleHQubGVuZ3RoO1xuICByZXR1cm4gdHJ1ZTtcbn1cblxuZnVuY3Rpb24gdW5leHBlY3RlZEVuZChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nPzogc3RyaW5nIHwgc3RyaW5nW10pOiBuZXZlciB7XG4gIHJldHVybiBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuVU5FWFBFQ1RFRF9FT0YsIHsgZW9mRXJyb3I6IGBFeHBlY3RlZCBjbG9zaW5nICR7Y2xvc2luZ31gIH0pO1xufVxuXG5mdW5jdGlvbiBhZHZhbmNlKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIGNsb3Npbmc/OiBzdHJpbmcpOiB2b2lkIHtcbiAgaWYgKGVvZihjdXJzb3IpKSB1bmV4cGVjdGVkRW5kKGN1cnNvciwgY2xvc2luZyk7XG4gIGlmIChjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XSA9PT0gXCJcXG5cIikge1xuICAgIGN1cnNvci5saW5lICs9IDE7XG4gICAgY3Vyc29yLmNvbCA9IDA7XG4gIH1cbiAgY3Vyc29yLmN1cnJlbnQrKztcbiAgY3Vyc29yLmNvbCsrO1xufVxuXG5mdW5jdGlvbiBjaGVjayhjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCB0ZXh0OiBzdHJpbmcpOiBib29sZWFuIHtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc3RhcnRzV2l0aCh0ZXh0LCBjdXJzb3IuY3VycmVudCk7XG59XG5cbmZ1bmN0aW9uIGVvZihjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogYm9vbGVhbiB7XG4gIHJldHVybiBjdXJzb3IuY3VycmVudCA+PSBjdXJzb3Iuc291cmNlLmxlbmd0aDtcbn1cblxuZnVuY3Rpb24gZXJyb3IoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgY29kZTogS0Vycm9yQ29kZVR5cGUsIGFyZ3M6IHVua25vd24gPSB7fSk6IG5ldmVyIHtcbiAgdGhyb3cgbmV3IEthc3BlckVycm9yKGNvZGUsIGFyZ3MsIGN1cnNvcik7XG59XG5cbmZ1bmN0aW9uIGNoaWxkcmVuKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIsIG5vZGVzOiBOb2RlLktOb2RlW10sIG5hbWU/OiBzdHJpbmcpIHtcbiAgd2hpbGUgKHRydWUpIHtcbiAgICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gICAgaWYgKGVvZihjdXJzb3IpKSBicmVhaztcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcIjwvXCIpKSB7XG4gICAgICBpZiAoIW5hbWUpIGVycm9yKGN1cnNvciwgS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NMT1NJTkdfVEFHKTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIG5hbWUpKSB7XG4gICAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICAgICAgaWYgKG1hdGNoKGN1cnNvciwgXCI+XCIpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gICAgaWYgKG1hdGNoKGN1cnNvciwgXCI8IS0tXCIpKSB1bnRpbChjdXJzb3IsIFwiLS0+XCIpO1xuICAgIGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8IWRvY3R5cGVcIikgfHwgbWF0Y2goY3Vyc29yLCBcIjwhRE9DVFlQRVwiKSkge1xuICAgICAgbm9kZXMucHVzaChuZXcgTm9kZS5Eb2N0eXBlKHVudGlsKGN1cnNvciwgXCI+XCIpLnRyaW0oKSwgY3Vyc29yLmxpbmUpKTtcbiAgICB9IGVsc2UgaWYgKG1hdGNoKGN1cnNvciwgXCI8XCIpKSBub2Rlcy5wdXNoKGVsZW1lbnQoY3Vyc29yKSk7XG4gICAgZWxzZSB0ZXh0KGN1cnNvciwgbm9kZXMpO1xuICB9XG4gIGlmIChuYW1lKSBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUcsIHsgbmFtZTogbmFtZSB9KTtcbn1cblxuZnVuY3Rpb24gZWxlbWVudChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogTm9kZS5LTm9kZSB7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgY29uc3QgbmFtZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIi9cIiwgXCI+XCIpO1xuICBpZiAoIW5hbWUpIHtcbiAgICBlcnJvcihjdXJzb3IsIEtFcnJvckNvZGUuRVhQRUNURURfVEFHX05BTUUpO1xuICB9XG5cbiAgY29uc3QgYXR0cnMgPSBhdHRyaWJ1dGVzKGN1cnNvcik7XG5cbiAgY29uc3QgZXhwbGljaXQgPSBtYXRjaChjdXJzb3IsIFwiLz5cIik7XG4gIGNvbnN0IHNlbGYgPSBleHBsaWNpdCB8fCBTZWxmQ2xvc2luZ1RhZ3MuaW5jbHVkZXMobmFtZSk7XG4gIGlmICghZXhwbGljaXQgJiYgIW1hdGNoKGN1cnNvciwgXCI+XCIpKSB7XG4gICAgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkVYUEVDVEVEX0NMT1NJTkdfQlJBQ0tFVCk7XG4gIH1cbiAgY29uc3QgY29udGVudHM6IE5vZGUuS05vZGVbXSA9IFtdO1xuICBpZiAoIXNlbGYpIGNoaWxkcmVuKGN1cnNvciwgY29udGVudHMsIG5hbWUpO1xuICByZXR1cm4gbmV3IE5vZGUuRWxlbWVudChuYW1lLCBhdHRycywgY29udGVudHMsIHNlbGYsIGxpbmUpO1xufVxuXG5mdW5jdGlvbiBhdHRyaWJ1dGVzKGN1cnNvcjogVGVtcGxhdGVQYXJzZXIpOiBOb2RlLkF0dHJpYnV0ZVtdIHtcbiAgY29uc3QgYXR0cmlidXRlczogTm9kZS5BdHRyaWJ1dGVbXSA9IFtdO1xuICB3aGlsZSAoIWNoZWNrKGN1cnNvciwgXCI+XCIpICYmICFjaGVjayhjdXJzb3IsIFwiLz5cIikgJiYgIWVvZihjdXJzb3IpKSB7XG4gICAgY29uc3QgbGluZSA9IGN1cnNvci5saW5lO1xuICAgIGNvbnN0IG5hbWUgPSBpZGVudGlmaWVyKGN1cnNvciwgXCI9XCIsIFwiPlwiLCBcIi8+XCIpO1xuICAgIGlmICghbmFtZSkgZXJyb3IoY3Vyc29yLCBLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FKTtcbiAgICBsZXQgdmFsdWUgPSBcIlwiO1xuICAgIGlmIChtYXRjaChjdXJzb3IsIFwiPVwiKSkge1xuICAgICAgd2hpdGVzcGFjZShjdXJzb3IpO1xuICAgICAgY29uc3QgcXVvdGUgPSBjdXJzb3Iuc291cmNlW2N1cnNvci5jdXJyZW50XTtcbiAgICAgIGlmIChtYXRjaChjdXJzb3IsIFwiJ1wiKSB8fCBtYXRjaChjdXJzb3IsICdcIicpKSB2YWx1ZSA9IHVudGlsKGN1cnNvciwgcXVvdGUpO1xuICAgICAgZWxzZSB2YWx1ZSA9IGlkZW50aWZpZXIoY3Vyc29yLCBcIj5cIiwgXCIvPlwiKTtcbiAgICAgIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgICB9XG4gICAgYXR0cmlidXRlcy5wdXNoKG5ldyBOb2RlLkF0dHJpYnV0ZShuYW1lLCBkZWNvZGVFbnRpdGllcyh2YWx1ZSksIGxpbmUpKTtcbiAgfVxuICByZXR1cm4gYXR0cmlidXRlcztcbn1cblxuZnVuY3Rpb24gdGV4dChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBub2RlczogTm9kZS5LTm9kZVtdKSB7XG4gIGNvbnN0IHN0YXJ0ID0gY3Vyc29yLmN1cnJlbnQ7XG4gIGNvbnN0IGxpbmUgPSBjdXJzb3IubGluZTtcbiAgd2hpbGUgKCFlb2YoY3Vyc29yKSAmJiAhY2hlY2soY3Vyc29yLCBcIjxcIikpIHtcbiAgICBpZiAobWF0Y2goY3Vyc29yLCBcInt7XCIpKSB7XG4gICAgICBjb25zdCBlbmQgPSBpbnRlcnBvbGF0aW9uRW5kKGN1cnNvci5zb3VyY2UsIGN1cnNvci5jdXJyZW50LCBjdXJzb3IpO1xuICAgICAgd2hpbGUgKGN1cnNvci5jdXJyZW50IDwgZW5kICsgMikgYWR2YW5jZShjdXJzb3IpO1xuICAgIH0gZWxzZSBhZHZhbmNlKGN1cnNvcik7XG4gIH1cbiAgY29uc3QgcmF3ID0gY3Vyc29yLnNvdXJjZS5zbGljZShzdGFydCwgY3Vyc29yLmN1cnJlbnQpLnRyaW0oKTtcbiAgaWYgKHJhdykgbm9kZXMucHVzaChuZXcgTm9kZS5UZXh0KGRlY29kZUVudGl0aWVzKHJhdyksIGxpbmUpKTtcbn1cblxuZnVuY3Rpb24gZGVjb2RlRW50aXRpZXModGV4dDogc3RyaW5nKTogc3RyaW5nIHtcbiAgaWYgKCF0ZXh0LmluY2x1ZGVzKFwiJlwiKSkgcmV0dXJuIHRleHQ7XG4gIHJldHVybiB0ZXh0XG4gICAgLnJlcGxhY2UoLyZuYnNwOy9nLCBcIlxcdTAwYTBcIilcbiAgICAucmVwbGFjZSgvJmx0Oy9nLCBcIjxcIilcbiAgICAucmVwbGFjZSgvJmd0Oy9nLCBcIj5cIilcbiAgICAucmVwbGFjZSgvJnF1b3Q7L2csICdcIicpXG4gICAgLnJlcGxhY2UoLyZhcG9zOy9nLCBcIidcIilcbiAgICAucmVwbGFjZSgvJmFtcDsvZywgXCImXCIpOyAvLyBtdXN0IGJlIGxhc3QgdG8gYXZvaWQgZG91YmxlLWRlY29kaW5nXG59XG5cbmZ1bmN0aW9uIGlzU3BhY2UoYzogc3RyaW5nKSB7XG4gIHJldHVybiBjID09PSBcIiBcIiB8fCBjID09PSBcIlxcblwiIHx8IGMgPT09IFwiXFx0XCIgfHwgYyA9PT0gXCJcXHJcIjtcbn1cblxuZnVuY3Rpb24gd2hpdGVzcGFjZShjdXJzb3I6IFRlbXBsYXRlUGFyc2VyKTogdm9pZCB7XG4gIHdoaWxlIChpc1NwYWNlKGN1cnNvci5zb3VyY2VbY3Vyc29yLmN1cnJlbnRdKSkgYWR2YW5jZShjdXJzb3IpO1xufVxuXG4vLyBUaGUgZmlyc3QgZGVsaW1pdGVyIHZhcmllcyBieSBjb250ZXh0LiBBbGwgaWRlbnRpZmllcnMgZW5kIGF0ID4gb3IgLz4uXG4vLyBLZWVwIHRoZSBmdWxsIGxpc3QgZm9yIHVuZmluaXNoZWQtaW5wdXQgZGlhZ25vc3RpY3MuXG50eXBlIERlbGltaXRlcnMgPSBbXCIvXCIsIFwiPlwiXSB8IFtcIj1cIiwgXCI+XCIsIFwiLz5cIl0gfCBbXCI+XCIsIFwiLz5cIl07XG5cbmZ1bmN0aW9uIGlkZW50aWZpZXIoY3Vyc29yOiBUZW1wbGF0ZVBhcnNlciwgLi4uY2xvc2luZzogRGVsaW1pdGVycyk6IHN0cmluZyB7XG4gIHdoaXRlc3BhY2UoY3Vyc29yKTtcbiAgY29uc3Qgc3RhcnQgPSBjdXJzb3IuY3VycmVudDtcbiAgLy8gTmFtZXMgY2Fubm90IHNwYW4gbGluZXMuIEFkdmFuY2UgdGhlIGNvbHVtbiBvbmNlIGZvciB0aGUgZW50aXJlIG5hbWUuXG4gIGNvbnN0IHNvdXJjZSA9IGN1cnNvci5zb3VyY2U7XG4gIGxldCBlbmQgPSBzdGFydDtcbiAgd2hpbGUgKGVuZCA8IHNvdXJjZS5sZW5ndGgpIHtcbiAgICBjb25zdCBjID0gc291cmNlW2VuZF07XG4gICAgaWYgKGlzU3BhY2UoYykgfHwgYyA9PT0gXCI+XCIgfHwgYyA9PT0gY2xvc2luZ1swXSB8fCAoYyA9PT0gXCIvXCIgJiYgc291cmNlW2VuZCArIDFdID09PSBcIj5cIikpIGJyZWFrO1xuICAgIGVuZCsrO1xuICB9XG4gIGN1cnNvci5jdXJyZW50ID0gZW5kO1xuICBjdXJzb3IuY29sICs9IGVuZCAtIHN0YXJ0O1xuICBpZiAoZW5kID09PSBzb3VyY2UubGVuZ3RoKSB1bmV4cGVjdGVkRW5kKGN1cnNvciwgY2xvc2luZyk7XG4gIGNvbnN0IG5hbWUgPSBzb3VyY2Uuc2xpY2Uoc3RhcnQsIGVuZCkudHJpbSgpO1xuICB3aGl0ZXNwYWNlKGN1cnNvcik7XG4gIHJldHVybiBuYW1lO1xufVxuXG5mdW5jdGlvbiB1bnRpbChjdXJzb3I6IFRlbXBsYXRlUGFyc2VyLCBjbG9zaW5nOiBzdHJpbmcpOiBzdHJpbmcge1xuICBjb25zdCBzdGFydCA9IGN1cnNvci5jdXJyZW50O1xuICB3aGlsZSAoIW1hdGNoKGN1cnNvciwgY2xvc2luZykpIGFkdmFuY2UoY3Vyc29yLCBjbG9zaW5nKTtcbiAgcmV0dXJuIGN1cnNvci5zb3VyY2Uuc2xpY2Uoc3RhcnQsIGN1cnNvci5jdXJyZW50IC0gY2xvc2luZy5sZW5ndGgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgYmF0Y2ggfSBmcm9tIFwiLi9zaWduYWxcIjtcblxuLy8gQm90aCBrZXllZCByZWZyZXNoZXMgYW5kIGFzeW5jaHJvbm91cyByZXNvdXJjZXMgcHVibGlzaCBpbnRvIHNoYXJlZFxuLy8gZ3JhcGhzLiBUaGUgZmlyc3QgZmFpbGluZyBjb21wdXRlZCBvd25zIGl0cyBlcnJvci4gQSBiaW5kaW5nIG9yIGVmZmVjdFxuLy8gdGhhdCBhbHJlYWR5IHJlcG9ydGVkIGl0IGxlYXZlcyBhIG51bGwgZW50cnkgdG8gcHJldmVudCBhIHNlY29uZCByZXBvcnQuXG5sZXQgZmFpbHVyZXM6IE1hcDx1bmtub3duLCBDb21wb25lbnQgfCBudWxsPiB8IHVuZGVmaW5lZDtcblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdGYWlsZWQoZXJyb3I6IHVua25vd24pIHtcbiAgZmFpbHVyZXM/LnNldChlcnJvciwgbnVsbCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwdWJsaXNoKG93bmVyOiBDb21wb25lbnQgfCB1bmRlZmluZWQsIHBoYXNlOiBcInJlbmRlclwiIHwgXCJ3YXRjaGVyXCIsIHJlZnJlc2g6ICgpID0+IHZvaWQpIHtcbiAgaWYgKGZhaWx1cmVzKSByZXR1cm4gcmVmcmVzaCgpO1xuICBmYWlsdXJlcyA9IG5ldyBNYXAoKTtcbiAgdHJ5IHsgYmF0Y2gocmVmcmVzaCk7IH1cbiAgY2F0Y2ggKGVycm9yKSB7XG4gICAgY29uc3Qgc291cmNlID0gZmFpbHVyZXMuZ2V0KGVycm9yKTtcbiAgICAvLyBBIGhhbmRsZXIgY2FuIHN5bmNocm9ub3VzbHkgc3RhcnQgYW4gaW5kZXBlbmRlbnQgcHVibGljYXRpb24uXG4gICAgZmFpbHVyZXMgPSB1bmRlZmluZWQ7XG4gICAgaWYgKHNvdXJjZSAhPT0gbnVsbCkgaGFuZGxlRXJyb3IoZXJyb3IsIHBoYXNlLCBzb3VyY2UgPz8gb3duZXIpO1xuICAgIHJldHVybjtcbiAgfVxuICBmYWlsdXJlcyA9IHVuZGVmaW5lZDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG93bmVkQ29tcHV0YXRpb248VD4ob3duZXI6IENvbXBvbmVudCwgZm46ICgpID0+IFQpIHtcbiAgcmV0dXJuICgpID0+IHtcbiAgICB0cnkgeyByZXR1cm4gZm4oKTsgfVxuICAgIGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGZhaWx1cmVzICYmICFmYWlsdXJlcy5oYXMoZXJyb3IpKSBmYWlsdXJlcy5zZXQoZXJyb3IsIG93bmVyKTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfTtcbn1cbiIsImltcG9ydCB7IGFib3J0T3duZXIsIG9uQWJvcnQgfSBmcm9tIFwiLi9hYm9ydFwiO1xuaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHB1Ymxpc2ggfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBvYnNlcnZlLCBzaWduYWwsIFNpZ25hbE9wdGlvbnMsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuXG50eXBlIFJlc3VsdDxUPiA9IHsgdmFsdWU6IFQgfSB8IHsgZXJyb3I6IHVua25vd24gfTtcblxuLy8gQSBwcm9taXNlIGNhbiBvdXRsaXZlIGV2ZXJ5IGNvbXBvbmVudCB0aGF0IHVzZWQgaXQuIEdpdmUgaXQgb25seSBhXG4vLyBkZXRhY2hhYmxlIGNhbGxiYWNrLCBuZXZlciBhIGNsb3N1cmUgb3ZlciB0aGUgbG9hZGVyIG9yIHByZXZpb3VzIHZhbHVlLlxuY2xhc3MgUmVxdWVzdDxUPiB7XG4gIGNvbnRyb2xsZXIgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbW1pdD86IChyZXN1bHQ6IFJlc3VsdDxUPikgPT4gdm9pZDtcblxuICBhYm9ydCgpIHtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgICBhYm9ydE93bmVyKHRoaXMuY29udHJvbGxlcik7XG4gICAgdGhpcy5jb250cm9sbGVyID0gdW5kZWZpbmVkO1xuICB9XG5cbiAgYXN5bmMgbGlzdGVuKHByb21pc2U6IFByb21pc2VMaWtlPFQ+IHwgVCkge1xuICAgIGxldCByZXN1bHQ6IFJlc3VsdDxUPjtcbiAgICB0cnkgeyByZXN1bHQgPSB7IHZhbHVlOiBhd2FpdCBwcm9taXNlIH07IH1cbiAgICBjYXRjaCAoZXJyb3IpIHsgcmVzdWx0ID0geyBlcnJvcjogZXJyb3IgfTsgfVxuICAgIHRoaXMuY29tbWl0Py4ocmVzdWx0KTtcbiAgICB0aGlzLmNvbW1pdCA9IHVuZGVmaW5lZDtcbiAgfVxufVxuXG4vKiogRGVwZW5kZW5jaWVzIHJlYWQgc3luY2hyb25vdXNseSBieSBsb2FkIHJlc3RhcnQgdGhlIHJlcXVlc3QuICovXG5leHBvcnQgZnVuY3Rpb24gcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucykge1xuICByZXR1cm4gY3JlYXRlUmVzb3VyY2UobG9hZCwgb3B0aW9ucyk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVSZXNvdXJjZTxUPihcbiAgbG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBULCBvcHRpb25zPzogU2lnbmFsT3B0aW9ucywgb3duZXI/OiBDb21wb25lbnRcbikge1xuICBsZXQgYWJvcnQgPSBvcHRpb25zPy5zaWduYWw7XG4gIGNvbnN0IHJldmlzaW9uID0gc2lnbmFsKDApO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3Qgc3RhdGUgPSBzaWduYWw8eyB2YWx1ZT86IFQ7IGxvYWRpbmc6IGJvb2xlYW47IGVycm9yPzogdW5rbm93biB9Pih7IGxvYWRpbmc6IGZhbHNlIH0pO1xuICBsZXQgY3VycmVudDogUmVxdWVzdDxUPiB8IHVuZGVmaW5lZDtcbiAgY29uc3QgdXBkYXRlID0gKG5leHQ6IHR5cGVvZiBzdGF0ZS52YWx1ZSkgPT4gcHVibGlzaChvd25lciwgXCJ3YXRjaGVyXCIsICgpID0+IHsgc3RhdGUudmFsdWUgPSBuZXh0OyB9KTtcbiAgY29uc3QgY2FuY2VsID0gKCkgPT4gdW50cmFja2VkKCgpID0+IHtcbiAgICBjb25zdCByZXF1ZXN0ID0gY3VycmVudDtcbiAgICByZXF1ZXN0Py5hYm9ydCgpO1xuICAgIGlmIChyZXF1ZXN0ID09PSBjdXJyZW50ICYmIHN0YXRlLnBlZWsoKS5sb2FkaW5nKSB1cGRhdGUoeyB2YWx1ZTogc3RhdGUucGVlaygpLnZhbHVlLCBsb2FkaW5nOiBmYWxzZSB9KTtcbiAgfSk7XG4gIGNvbnN0IHN0b3AgPSBvYnNlcnZlKCgpID0+IHtcbiAgICB2b2lkIHJldmlzaW9uLnZhbHVlO1xuICAgIGNvbnN0IHByaW9yID0gY3VycmVudDtcbiAgICAvLyBEdXJpbmcgYWJvcnQgY2FsbGJhY2tzIGNhbmNlbCgpIHN0aWxsIHJlZmVycyB0byB0aGUgb2xkIHJlcXVlc3QuIElmXG4gICAgLy8gaXQgYWJvcnRlZCB0aGUgcmVwbGFjZW1lbnQsIGxvYWQgd291bGQgbmV2ZXIgcmUtcmVhZCBpdHMgZGVwZW5kZW5jaWVzLlxuICAgIGlmIChwcmlvcikgdW50cmFja2VkKCgpID0+IHByaW9yLmFib3J0KCkpO1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHJlcXVlc3QgPSBjdXJyZW50ID0gbmV3IFJlcXVlc3Q8VD4oKTtcbiAgICBjb25zdCBwcmV2aW91cyA9IHN0YXRlLnBlZWsoKS52YWx1ZTtcbiAgICB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIGxvYWRpbmc6IHRydWUgfSk7XG4gICAgaWYgKCFyZXF1ZXN0LmNvbnRyb2xsZXIpIHJldHVybjtcbiAgICByZXF1ZXN0LmNvbW1pdCA9IHJlc3VsdCA9PiB1cGRhdGUoeyB2YWx1ZTogcHJldmlvdXMsIC4uLnJlc3VsdCwgbG9hZGluZzogZmFsc2UgfSk7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcmVxdWVzdC5saXN0ZW4obG9hZChyZXF1ZXN0LmNvbnRyb2xsZXIuc2lnbmFsKSk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJlcXVlc3QuY29tbWl0Py4oeyBlcnJvcjogZXJyb3IgfSk7XG4gICAgfVxuICB9LCBhYm9ydCk7XG4gIGNvbnN0IGRpc3Bvc2UgPSAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0Py5yZW1vdmVFdmVudExpc3RlbmVyKFwiYWJvcnRcIiwgZGlzcG9zZSk7XG4gICAgc3RvcCgpO1xuICAgIGNhbmNlbCgpO1xuICAgIC8vIEEgcmV0YWluZWQgcmVxdWVzdCBoYW5kbGUgc2hvdWxkIHJlbGVhc2UgaXRzIGxvYWRlciBhbmQgb3duZXIgdG9vLlxuICAgIGxvYWQgPSBvd25lciA9IGFib3J0ID0gdW5kZWZpbmVkO1xuICB9O1xuICBvbkFib3J0KGFib3J0LCBkaXNwb3NlKTtcbiAgY29uc3QgcmVmZXRjaCA9ICgpID0+IHsgcmV2aXNpb24udmFsdWUgPSByZXZpc2lvbi5wZWVrKCkgKyAxOyB9O1xuICByZXR1cm4ge1xuICAgIGdldCB2YWx1ZSgpIHsgcmV0dXJuIHN0YXRlLnZhbHVlLnZhbHVlOyB9LFxuICAgIGdldCBsb2FkaW5nKCkgeyByZXR1cm4gc3RhdGUudmFsdWUubG9hZGluZzsgfSxcbiAgICBnZXQgZXJyb3IoKSB7IHJldHVybiBzdGF0ZS52YWx1ZS5lcnJvcjsgfSxcbiAgICBjYW5jZWw6IGNhbmNlbCwgcmVmZXRjaDogcmVmZXRjaCwgcmV0cnk6IHJlZmV0Y2gsIGRpc3Bvc2U6IGRpc3Bvc2UsXG4gIH07XG59XG4iLCJpbXBvcnQgeyBvYnNlcnZlUmVzdWx0LCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB7IGNyZWF0ZVJlc291cmNlIH0gZnJvbSBcIi4vcmVzb3VyY2VcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQsIG93bmVkQ29tcHV0YXRpb24gfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgeyBzaWduYWwsIFNpZ25hbCwgZWZmZWN0IGFzIHJhd0VmZmVjdCwgY29tcHV0ZWQgYXMgcmF3Q29tcHV0ZWQsIHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsga2V5ZWRBcmdzIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgeyBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbnR5cGUgV2F0Y2hlcjxUPiA9IChuZXdWYWx1ZTogVCwgb2xkVmFsdWU6IFQpID0+IHZvaWQ7XG5cbmZ1bmN0aW9uIHJlcG9ydFdhdGNoZXIob3duZXI6IENvbXBvbmVudCwgZXJyb3I6IHVua25vd24pIHtcbiAgdW50cmFja2VkKCgpID0+IGhhbmRsZUVycm9yKGVycm9yLCBcIndhdGNoZXJcIiwgb3duZXIpKTtcbn1cblxuLy8gU2hhcmVkIHNpZ25hbHMgY2FuIGJlIHdyaXR0ZW4gYnkgYW5vdGhlciBhcHBsaWNhdGlvbi4gUmVwb3J0IGZhaWx1cmVzIHRvXG4vLyB0aGUgb2JzZXJ2ZXIncyBvd25lciwgaW5jbHVkaW5nIHJlamVjdGlvbnMgYWZ0ZXIgdGhlIGluaXRpYXRpbmcgZXZlbnQgZW5kcy5cbmZ1bmN0aW9uIG93bmVkQ2FsbGJhY2s8QXJncyBleHRlbmRzIHVua25vd25bXT4ob3duZXI6IENvbXBvbmVudCwgZm46ICguLi5hcmdzOiBBcmdzKSA9PiB1bmtub3duKSB7XG4gIGNvbnN0IHJlcG9ydCA9IHJlcG9ydFdhdGNoZXIuYmluZChudWxsLCBvd25lcik7XG4gIHJldHVybiAoLi4uYXJnczogQXJncykgPT4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXN1bHQgPSBmbiguLi5hcmdzKTtcbiAgICAgIGlmIChyZXN1bHQpIHVudHJhY2tlZCgoKSA9PiBvYnNlcnZlUmVzdWx0KHJlc3VsdCwgb3duZXIsIHJlcG9ydCkpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBiaW5kaW5nRmFpbGVkKGVycm9yKTtcbiAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgfVxuICB9O1xufVxuXG4vLyBNb3N0IHByb3BzIGFyZSBzbmFwc2hvdHMuIE9ubHkgcmV1c2VkIGhvc3RzIHdpdGggY29tcG9uZW50LW93bmVkXG4vLyBvYnNlcnZlcnMgbmVlZCB0byB0cmFjayByZXBsYWNlbWVudCBvZiBpbmRpdmlkdWFsIGFyZ3VtZW50IHZhbHVlcy5cbmZ1bmN0aW9uIGxpZmV0aW1lKG93bmVyOiBDb21wb25lbnQpIHtcbiAgY29uc3QgYXJncyA9IG93bmVyLmFyZ3M7XG4gIGlmIChrZXllZEFyZ3MuZ2V0KGFyZ3MpID09PSBmYWxzZSkge1xuICAgIGtleWVkQXJncy5zZXQoYXJncywgdHJ1ZSk7XG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMoYXJncykpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSBzaWduYWwoYXJnc1trZXldKTtcbiAgICAgIE9iamVjdC5kZWZpbmVQcm9wZXJ0eShhcmdzLCBrZXksIHtcbiAgICAgICAgZ2V0OiAoKSA9PiBzbG90LnZhbHVlLFxuICAgICAgICBzZXQ6IHZhbHVlID0+IHsgc2xvdC52YWx1ZSA9IHZhbHVlOyB9LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBvd25lci4kYWJvcnRDb250cm9sbGVyO1xufVxuXG5pbnRlcmZhY2UgQ29tcG9uZW50QXJnczxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIGFyZ3M6IFRBcmdzO1xuICAkYWJvcnRDb250cm9sbGVyPzogQWJvcnRDb250cm9sbGVyO1xuICByZWY/OiBOb2RlO1xuICB0cmFuc3BpbGVyPzogVHJhbnNwaWxlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENvbXBvbmVudDxUQXJncyBleHRlbmRzIFJlY29yZDxzdHJpbmcsIGFueT4gPSBSZWNvcmQ8c3RyaW5nLCBhbnk+PiB7XG4gIHN0YXRpYyB0ZW1wbGF0ZT86IHN0cmluZztcbiAgYXJnczogVEFyZ3M7XG4gIHJlZj86IE5vZGU7XG4gIHRyYW5zcGlsZXI/OiBUcmFuc3BpbGVyO1xuICAkYWJvcnRDb250cm9sbGVyOiBBYm9ydENvbnRyb2xsZXI7XG4gICRyZW5kZXI/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHByb3BzPzogQ29tcG9uZW50QXJnczxUQXJncz4pIHtcbiAgICB0aGlzLiRhYm9ydENvbnRyb2xsZXIgPSBwcm9wcz8uJGFib3J0Q29udHJvbGxlciA/PyBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gICAgdGhpcy5hcmdzID0gcHJvcHM/LmFyZ3MgPz8ge30gYXMgVEFyZ3M7XG4gICAgaWYgKHByb3BzPy5yZWYpIHtcbiAgICAgIHRoaXMucmVmID0gcHJvcHMucmVmO1xuICAgICAgY29uc3Qgc2NvcGUgPSAodGhpcy5jb25zdHJ1Y3RvciBhcyBhbnkpLiRzY29wZTtcbiAgICAgIGlmIChzY29wZSAhPT0gdW5kZWZpbmVkICYmIHRoaXMucmVmIGluc3RhbmNlb2YgRWxlbWVudCkgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwodGhpcy5yZWYsIFwiZGF0YS1rLXNjb3BlXCIsIHNjb3BlKTtcbiAgICB9XG4gICAgaWYgKHByb3BzPy50cmFuc3BpbGVyKSB7XG4gICAgICB0aGlzLnRyYW5zcGlsZXIgPSBwcm9wcy50cmFuc3BpbGVyO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBDcmVhdGVzIGEgcmVhY3RpdmUgZWZmZWN0IHRpZWQgdG8gdGhlIGNvbXBvbmVudCdzIGxpZmVjeWNsZS5cbiAgICogUnVucyBpbW1lZGlhdGVseSBhbmQgcmUtcnVucyB3aGVuIGFueSBzaWduYWwgZGVwZW5kZW5jeSBjaGFuZ2VzLlxuICAgKi9cbiAgZWZmZWN0KGZuOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgcmF3RWZmZWN0KG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCBsaWZldGltZSh0aGlzKSk7XG4gIH1cblxuICAvKipcbiAgICogV2F0Y2hlcyBhIHNwZWNpZmljIHNpZ25hbCBmb3IgY2hhbmdlcy5cbiAgICogRG9lcyBOT1QgcnVuIGltbWVkaWF0ZWx5LlxuICAgKi9cbiAgd2F0Y2g8VD4oc2lnOiBTaWduYWw8VD4sIGZuOiBXYXRjaGVyPFQ+KTogdm9pZCB7XG4gICAgc2lnLm9uQ2hhbmdlKG93bmVkQ2FsbGJhY2sodGhpcywgZm4pLCB0aGlzLiRhYm9ydENvbnRyb2xsZXIpO1xuICB9XG5cbiAgLyoqXG4gICAqIENyZWF0ZXMgYSBjb21wdXRlZCBzaWduYWwgdGllZCB0byB0aGUgY29tcG9uZW50J3MgbGlmZWN5Y2xlLlxuICAgKiBUaGUgaW50ZXJuYWwgZWZmZWN0IGlzIGF1dG9tYXRpY2FsbHkgY2xlYW5lZCB1cCB3aGVuIHRoZSBjb21wb25lbnQgaXMgZGVzdHJveWVkLlxuICAgKi9cbiAgY29tcHV0ZWQ8VD4oZm46ICgpID0+IFQpOiBTaWduYWw8VD4ge1xuICAgIHJldHVybiByYXdDb21wdXRlZChvd25lZENvbXB1dGF0aW9uKHRoaXMsIGZuKSwgbGlmZXRpbWUodGhpcykpO1xuICB9XG5cbiAgcmVzb3VyY2U8VD4obG9hZDogKGFib3J0OiBBYm9ydFNpZ25hbCkgPT4gUHJvbWlzZUxpa2U8VD4gfCBUKSB7XG4gICAgcmV0dXJuIGNyZWF0ZVJlc291cmNlKGxvYWQsIGxpZmV0aW1lKHRoaXMpLCB0aGlzKTtcbiAgfVxuXG4gIG9uTW91bnQoKSB7IH1cbiAgb25SZW5kZXIoKSB7IH1cbiAgb25DaGFuZ2VzKCkgeyB9XG4gIG9uRGVzdHJveSgpIHsgfVxuICBvbkVycm9yPyhlcnJvcjogRXJyb3IsIHBoYXNlOiBzdHJpbmcpOiB2b2lkO1xuXG4gIHJlbmRlcigpIHtcbiAgICB0aGlzLiRyZW5kZXI/LigpO1xuICB9XG59XG5cbmV4cG9ydCB0eXBlIEthc3BlckVudGl0eSA9IENvbXBvbmVudCB8IFJlY29yZDxzdHJpbmcsIGFueT4gfCBudWxsIHwgdW5kZWZpbmVkO1xuXG5leHBvcnQgdHlwZSBDb21wb25lbnRDbGFzcyA9IHsgbmV3KGFyZ3M/OiBDb21wb25lbnRBcmdzPGFueT4pOiBDb21wb25lbnQgfTtcbmV4cG9ydCBpbnRlcmZhY2UgQ29tcG9uZW50UmVnaXN0cnkge1xuICBbdGFnTmFtZTogc3RyaW5nXToge1xuICAgIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MgfCAoKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pO1xuICAgIG5vZGVzPzogS05vZGVbXTtcbiAgICBsYXp5PzogYm9vbGVhbjtcbiAgICBmYWxsYmFjaz86IENvbXBvbmVudENsYXNzO1xuICB9O1xufVxuIiwiaW1wb3J0IHR5cGUgeyBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBhYm9ydE93bmVyIH0gZnJvbSBcIi4vYWJvcnRcIjtcbmltcG9ydCB7IHB1Ymxpc2ggfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgcnVuVGFzayB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxuLy8gQW4gaW5kZXBlbmRlbnRseSBtb3VudGVkIGFwcCBvd25zIGl0cyBjaGlsZHJlbi4gVGhlIGVuY2xvc2luZyBrZXllZCByb3dcbi8vIHN0aWxsIG93bnMgYW55IGJpbmRpbmdzIGl0IGluc3RhbGxlZCBvbiB0aGUgaG9zdCBpdHNlbGYuXG5leHBvcnQgY29uc3QgbW91bnRzID0gbmV3IFdlYWtNYXA8UmVuZGVyUGFyZW50LCBvYmplY3Q+KCk7XG5cbmV4cG9ydCB0eXBlIEJpbmRpbmcgPSAoKCkgPT4gdm9pZCkgJiB7IHJ1bj86ICgpID0+IHZvaWQgfTtcbmludGVyZmFjZSBCaW5kaW5ncyB7XG4gICRrYXNwZXJFZmZlY3RzPzogQmluZGluZ1tdIHwgbnVsbDtcbiAgJGthc3BlclJlZnJlc2g/OiAoKSA9PiB2b2lkO1xuICAka2FzcGVyRW5kPzogQ29tbWVudDtcbiAgJGthc3Blckluc3RhbmNlPzogQ29tcG9uZW50O1xufVxuXG5jb25zdCBmb3JtID0gLyogQF9fUFVSRV9fICovIFN5bWJvbC5mb3IoXCJrYXNwZXIuYmluZGluZ3NcIik7XG5jb25zdCBub2RlTmFtZSA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJub2RlTmFtZVwiKTtcbmV4cG9ydCBpbnRlcmZhY2UgQm91bmROb2RlIGV4dGVuZHMgTm9kZSwgQmluZGluZ3Mge1xuICBbZm9ybV0/OiBCaW5kaW5ncztcbn1cblxuLy8gQSBuYW1lZCBjb250cm9sIGNhbiBoaWRlIGV2ZW4gYW4gb3duIHByb3BlcnR5IG9uIGl0cyBmb3JtLiBPbmx5IGZvcm1zXG4vLyBuZWVkIGEgc2VwYXJhdGUgcmVjb3JkLiBTaGFyZSBpdHMga2V5IHdpdGggaG90IHJlbG9hZCBhbmQgb3RoZXIgY29waWVzLlxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRpbmdzRm9yKG5vZGU6IEJvdW5kTm9kZSk6IEJpbmRpbmdzIHtcbiAgaWYgKG5vZGVOYW1lKG5vZGUpICE9PSBcIkZPUk1cIikgcmV0dXJuIG5vZGU7XG4gIGlmICghbm9kZVtmb3JtXSkge1xuICAgIC8vIFJldXNlIGFuIGVhcmxpZXIgcnVudGltZSdzIGJpbmRpbmdzLiBXaGVuIGl0IHRlYXJzIGRvd24gYSBuZXdlclxuICAgIC8vIGZvcm0gaXQgY2FuIGludm9rZSB0aGlzIG9uZSBkaXNwb3NlciB3aXRob3V0IHJldGFpbmluZyBpdHMgb3duZXIuXG4gICAgaWYgKG5vZGUuJGthc3BlckVmZmVjdHMgPT09IG51bGwgfHwgQXJyYXkuaXNBcnJheShub2RlLiRrYXNwZXJFZmZlY3RzKSB8fCBub2RlLiRrYXNwZXJJbnN0YW5jZT8ucmVmID09PSBub2RlKSByZXR1cm4gbm9kZTtcbiAgICBub2RlW2Zvcm1dID0ge307XG4gICAgaWYgKCFub2RlLiRrYXNwZXJFZmZlY3RzKSBub2RlLiRrYXNwZXJFZmZlY3RzID0gWygpID0+IGRlc3Ryb3lOb2RlKG5vZGUpXTtcbiAgfVxuICByZXR1cm4gbm9kZVtmb3JtXTtcbn1cblxuLy8gQSBmb3JtIGNvbnRyb2wgbmFtZWQgYWZ0ZXIgYSBET00gcHJvcGVydHkgc2hhZG93cyB0aGUgbmF0aXZlIGdldHRlci5cbmZ1bmN0aW9uIG5hdGl2ZTxLIGV4dGVuZHMga2V5b2YgTm9kZT4oa2V5OiBLKSB7XG4gIGxldCBnZXQ6ICgpID0+IE5vZGVbS107XG4gIHJldHVybiAobm9kZTogTm9kZSk6IE5vZGVbS10gPT4gKGdldCA/Pz0gZGVzY3JpcHRvcihOb2RlLnByb3RvdHlwZSwga2V5KS5nZXQpLmNhbGwobm9kZSk7XG59XG5cbmV4cG9ydCBjb25zdCBuZXh0U2libGluZyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJuZXh0U2libGluZ1wiKTtcbmV4cG9ydCBjb25zdCBmaXJzdENoaWxkID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImZpcnN0Q2hpbGRcIik7XG5leHBvcnQgY29uc3QgcGFyZW50Tm9kZSA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJwYXJlbnROb2RlXCIpO1xuY29uc3QgbGFzdENoaWxkID0gLyogQF9fUFVSRV9fICovIG5hdGl2ZShcImxhc3RDaGlsZFwiKTtcbmNvbnN0IHByZXZpb3VzU2libGluZyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJwcmV2aW91c1NpYmxpbmdcIik7XG5leHBvcnQgY29uc3QgY2hpbGROb2RlcyA9IC8qIEBfX1BVUkVfXyAqLyBuYXRpdmUoXCJjaGlsZE5vZGVzXCIpO1xuXG5leHBvcnQgZnVuY3Rpb24gdHJhY2tFZmZlY3Qobm9kZTogQm91bmROb2RlLCBzdG9wOiBCaW5kaW5nKSB7XG4gIC8vIEluaXRpYWwgZXZhbHVhdGlvbiBjYW4gc3luY2hyb25vdXNseSByZXBsYWNlIHRoZSBjb250YWluaW5nIGFwcC5cbiAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKTtcbiAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICBpZiAoZWZmZWN0cyA9PT0gbnVsbCkgcmV0dXJuIHN0b3AoKTtcbiAgaWYgKGVmZmVjdHMpIGVmZmVjdHMucHVzaChzdG9wKTtcbiAgZWxzZSBiaW5kaW5ncy4ka2FzcGVyRWZmZWN0cyA9IFtzdG9wXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hOb2RlKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3MgPSBiaW5kaW5nc0Zvcihub2RlKSkge1xuICBpZiAoYmluZGluZ3MuJGthc3Blckluc3RhbmNlICYmIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoKSB7XG4gICAgcHVibGlzaChiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2UsIFwicmVuZGVyXCIsICgpID0+IHJlZnJlc2hCaW5kaW5ncyhub2RlLCBiaW5kaW5ncykpO1xuICB9IGVsc2UgcmVmcmVzaEJpbmRpbmdzKG5vZGUsIGJpbmRpbmdzKTtcbn1cblxuZnVuY3Rpb24gcmVmcmVzaEJpbmRpbmdzKG5vZGU6IEJvdW5kTm9kZSwgYmluZGluZ3M6IEJpbmRpbmdzKSB7XG4gIGJpbmRpbmdzLiRrYXNwZXJSZWZyZXNoPy4oKTtcbiAgYmluZGluZ3MuJGthc3BlckVmZmVjdHM/LmZvckVhY2goc3RvcCA9PiBzdG9wLnJ1bj8uKCkpO1xuICBpZiAoIW1vdW50cy5oYXMobm9kZSkpIHJlZnJlc2hDaGlsZHJlbihmaXJzdENoaWxkKG5vZGUpKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZnJlc2hDaGlsZHJlbihjaGlsZDogQm91bmROb2RlIHwgbnVsbCwgZW5kPzogTm9kZSkge1xuICB3aGlsZSAoY2hpbGQgJiYgY2hpbGQgIT09IGVuZCkge1xuICAgIC8vIFRoZSBzdHJ1Y3R1cmFsIGVmZmVjdCByZWZyZXNoZXMgaXRzIG93biByYW5nZS4gVmlzaXRpbmcgaXQgaGVyZSB0b29cbiAgICAvLyB3b3VsZCBydW4gYmluZGluZ3Mgd2l0aCBzdGFsZSBsb29wIHZhcmlhYmxlcyBiZWZvcmUgcmVjb25jaWxpYXRpb24uXG4gICAgY29uc3QgYmluZGluZ3MgPSBiaW5kaW5nc0ZvcihjaGlsZCk7XG4gICAgY29uc3QgbmV4dCA9IG5leHRTaWJsaW5nKGJpbmRpbmdzLiRrYXNwZXJFbmQgPz8gY2hpbGQpO1xuICAgIHJlZnJlc2hOb2RlKGNoaWxkLCBiaW5kaW5ncyk7XG4gICAgY2hpbGQgPSBuZXh0O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95SW5zdGFuY2Uobm9kZTogQm91bmROb2RlLCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gYmluZGluZ3MuJGthc3Blckluc3RhbmNlO1xuICBpZiAoIWluc3RhbmNlKSByZXR1cm47XG4gIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVySW5zdGFuY2U7XG4gIGluc3RhbmNlLiRyZW5kZXIgPSB1bmRlZmluZWQ7XG4gIHRyeSB7XG4gICAgcnVuVGFzayhpbnN0YW5jZSwgXCJvbkRlc3Ryb3lcIik7XG4gIH0gZmluYWxseSB7XG4gICAgYWJvcnRPd25lcihpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyKTtcbiAgfVxufVxuXG4vLyBOYW1lZCBmb3JtIGNvbnRyb2xzIGNhbiBzaGFkb3cgbWV0aG9kcyBvbiB0aGVpciBwYXJlbnQuXG5leHBvcnQgZnVuY3Rpb24gZGV0YWNoKG5vZGU6IE5vZGUsIGV4cGVjdGVkPzogTm9kZSkge1xuICBjb25zdCBwYXJlbnQgPSBwYXJlbnROb2RlKG5vZGUpO1xuICBpZiAocGFyZW50ICYmIChleHBlY3RlZCA9PT0gdW5kZWZpbmVkIHx8IHBhcmVudCA9PT0gZXhwZWN0ZWQpKSBOb2RlLnByb3RvdHlwZS5yZW1vdmVDaGlsZC5jYWxsKHBhcmVudCwgbm9kZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZW1vdmVOb2RlKG5vZGU6IE5vZGUpIHtcbiAgZGVzdHJveU5vZGUobm9kZSk7XG4gIGRldGFjaChub2RlKTtcbn1cblxuLy8gS2VlcCBkaXNwb3NlZCBub2RlcyByZXNlcnZlZCB0aHJvdWdoIGV2ZXJ5IHNpYmxpbmcgaG9vay4gQSBjYWxsZXIgY2FuXG4vLyBleHBsaWNpdGx5IHJldXNlIHRoZSBjb250YWluZXIgYWdhaW4gb25jZSB0aGlzIHRlYXJkb3duIGhhcyBmaW5pc2hlZC5cbmV4cG9ydCBjb25zdCByZXRpcmluZzogTm9kZVtdID0gW107XG5cbi8vIFNuYXBzaG90IHNpYmxpbmdzIGJlZm9yZSBhbnkgaG9vayBjYW4gbXV0YXRlIHRoZSBsaXZlIE5vZGVMaXN0LiBTdGFja1xuLy8gdGhlbSBpbiByZXZlcnNlIHNvIGRpc3Bvc2FsIHZpc2l0cyBlYWNoIHN1YnRyZWUgaW4gZG9jdW1lbnQgb3JkZXIuXG5mdW5jdGlvbiBwdXNoTm9kZXMoc3RhY2s6IEJvdW5kTm9kZVtdLCBub2RlczogQXJyYXlMaWtlPEJvdW5kTm9kZT4pIHtcbiAgZm9yIChsZXQgaSA9IG5vZGVzLmxlbmd0aDsgaTspIHN0YWNrLnB1c2gobm9kZXNbLS1pXSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZXMobm9kZXM6IEFycmF5TGlrZTxCb3VuZE5vZGU+KSB7XG4gIGNvbnN0IHN0YXJ0ID0gcmV0aXJpbmcubGVuZ3RoO1xuICBjb25zdCBzdGFjazogQm91bmROb2RlW10gPSBbXTtcbiAgcHVzaE5vZGVzKHN0YWNrLCBub2Rlcyk7XG4gIHRyeSB7XG4gICAgd2hpbGUgKHN0YWNrLmxlbmd0aCkge1xuICAgICAgY29uc3Qgbm9kZSA9IHN0YWNrLnBvcCgpITtcbiAgICAgIHJldGlyaW5nLnB1c2gobm9kZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKG5vZGUpO1xuICAgICAgY29uc3QgZWZmZWN0cyA9IGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzO1xuICAgICAgLy8gQSBsZWdhY3kgcnVudGltZSBjbGVhcnMgdGhlIHN0cmluZyBtYXJrZXIgd2hlbiBpdCByZWNsYWltcyBhIGZvcm0uXG4gICAgICAvLyBJbiB0aGF0IGNhc2UgaXRzIG5ldyBkZXNjZW5kYW50cyBzdGlsbCBuZWVkIGEgdmlzaXQuXG4gICAgICBpZiAoZWZmZWN0cyA9PT0gbnVsbCAmJiBub2RlLiRrYXNwZXJFZmZlY3RzICE9PSB1bmRlZmluZWQpIGNvbnRpbnVlO1xuICAgICAgYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPSBudWxsO1xuICAgICAgLy8gTmFtZWQgY29udHJvbHMgY2FuIHNpbGVudGx5IG1hc2sgYSBzdWNjZXNzZnVsIHdyaXRlLiBLZWVwIHRoZSBzeW1ib2wuXG4gICAgICBpZiAoYmluZGluZ3MgIT09IG5vZGUpIFJlZmxlY3Quc2V0KG5vZGUsIFwiJGthc3BlckVmZmVjdHNcIiwgbnVsbCk7XG4gICAgICAvLyBTbmFwc2hvdCBkZXNjZW5kYW50cyBiZWZvcmUgaW52b2tpbmcgaG9va3MsIHdpdGhvdXQgbWF0ZXJpYWxpemluZyBhXG4gICAgICAvLyBsaXZlIE5vZGVMaXN0IGZvciBlYWNoIGVsZW1lbnQgaW4gdGhlIHJldGlyaW5nIHN1YnRyZWUuXG4gICAgICBmb3IgKGxldCBjaGlsZCA9IGxhc3RDaGlsZChub2RlKTsgY2hpbGQ7IGNoaWxkID0gcHJldmlvdXNTaWJsaW5nKGNoaWxkKSkgc3RhY2sucHVzaChjaGlsZCk7XG4gICAgICBkZXN0cm95SW5zdGFuY2Uobm9kZSwgYmluZGluZ3MpO1xuICAgICAgaWYgKGVmZmVjdHMpIGZvciAoY29uc3Qgc3RvcCBvZiBlZmZlY3RzKSBzdG9wKCk7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlclJlZnJlc2gpIGRlbGV0ZSBiaW5kaW5ncy4ka2FzcGVyUmVmcmVzaDtcbiAgICAgIGlmIChiaW5kaW5ncy4ka2FzcGVyRW5kKSBkZWxldGUgYmluZGluZ3MuJGthc3BlckVuZDtcbiAgICB9XG4gIH0gZmluYWxseSB7XG4gICAgcmV0aXJpbmcubGVuZ3RoID0gc3RhcnQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGRlc3Ryb3lDaGlsZHJlbihjb250YWluZXI6IEVsZW1lbnQpIHtcbiAgZGVzdHJveU5vZGVzKGNoaWxkTm9kZXMoY29udGFpbmVyKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBkZXN0cm95Tm9kZShub2RlOiBCb3VuZE5vZGUpIHtcbiAgZGVzdHJveU5vZGVzKFtub2RlXSk7XG59XG5cbi8vIEtlZXAgRG9jdW1lbnRGcmFnbWVudCBhbmQgU2hhZG93Um9vdCBtZXRob2RzIG9uIHRoZWlyIG93biByZWNlaXZlci5cbmV4cG9ydCBmdW5jdGlvbiBwYXJlbnRNZXRob2RzKG5vZGU6IE5vZGUpIHtcbiAgcmV0dXJuIChcInRhZ05hbWVcIiBpbiBub2RlID8gRWxlbWVudC5wcm90b3R5cGUgOiBub2RlKSBhcyBQYXJlbnROb2RlICYge1xuICAgIG1vdmVCZWZvcmU/KGNoaWxkOiBOb2RlLCBiZWZvcmU6IE5vZGUgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXI6IEVsZW1lbnQsIC4uLm5vZGVzOiBOb2RlW10pIHtcbiAgcGFyZW50TWV0aG9kcyhjb250YWluZXIpLnJlcGxhY2VDaGlsZHJlbi5hcHBseShjb250YWluZXIsIG5vZGVzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBydW5UYXNrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcblxudHlwZSBUYXNrID0gKCkgPT4gdm9pZDtcblxudHlwZSBUYXNrcyA9IE1hcDxvYmplY3QsIFRhc2sgfCBudWxsPjtcbmNvbnN0IHF1ZXVlID0gbmV3IE1hcDxDb21wb25lbnQsIFRhc2tzPigpO1xuY29uc3QgbmV4dFRpY2tDYWxsYmFja3M6IFRhc2tbXSA9IFtdO1xuZXhwb3J0IGxldCB1cGRhdGluZzogQ29tcG9uZW50IHwgdW5kZWZpbmVkO1xubGV0IGN1cnJlbnRUYXNrczogVGFza3MgfCB1bmRlZmluZWQ7XG5sZXQgY29tbWl0czogTWFwPG9iamVjdCwgVGFzaz4gfCB1bmRlZmluZWQ7XG5sZXQgaXNTY2hlZHVsZWQgPSBmYWxzZTtcbmV4cG9ydCBsZXQgc3luY01vdW50OiBvYmplY3QgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gZmx1c2goKSB7XG4gIC8vIERlbGV0ZSBlYWNoIGJ1Y2tldCBiZWZvcmUgcnVubmluZyBpdC4gQSBob29rIG1heSBlbnF1ZXVlIGFub3RoZXIgdXBkYXRlXG4gIC8vIGZvciB0aGlzIGNvbXBvbmVudCwgd2hpY2ggbXVzdCBmaW5pc2ggYmVmb3JlIG5leHRUaWNrIHJlc29sdmVzLlxuICBjb25zdCBwYXNzZXMgPSBuZXcgTWFwPENvbXBvbmVudCwgbnVtYmVyPigpO1xuICBmb3IgKGNvbnN0IFtpbnN0YW5jZSwgdGFza3NdIG9mIHF1ZXVlKSB7XG4gICAgcXVldWUuZGVsZXRlKGluc3RhbmNlKTtcbiAgICBjb25zdCBjb3VudCA9IChwYXNzZXMuZ2V0KGluc3RhbmNlKSA/PyAwKSArIDE7XG4gICAgcGFzc2VzLnNldChpbnN0YW5jZSwgY291bnQpO1xuICAgIGlmIChjb3VudCA+IDEwMCkge1xuICAgICAgaWYgKGNvdW50ID09PSAxMDEpIGhhbmRsZUVycm9yKG5ldyBFcnJvcihcIlJlY3Vyc2l2ZSBjb21wb25lbnQgdXBkYXRlIGxpbWl0IGV4Y2VlZGVkXCIpLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICBjb250aW51ZTtcbiAgICB9XG4gICAgdHJ5IHtcbiAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgY29udGludWU7XG4gICAgICB1cGRhdGluZyA9IGluc3RhbmNlO1xuICAgICAgY3VycmVudFRhc2tzID0gdGFza3M7XG4gICAgICBydW5UYXNrKGluc3RhbmNlLCBcIm9uQ2hhbmdlc1wiKTtcbiAgICAgIGZvciAoY29uc3QgW2JpbmRpbmcsIHRhc2tdIG9mIHRhc2tzKSB7XG4gICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgIC8vIEEgbnVsbCBlbnRyeSBtYXJrcyBhIGNvbnN1bWVkIGJpbmRpbmcuIFJlcGxhY2luZyBhbiBleGlzdGluZ1xuICAgICAgICAvLyBNYXAgdmFsdWUgZG9lcyBub3QgY2hhbmdlIGl0ZXJhdGlvbiBvcmRlci5cbiAgICAgICAgdGFza3Muc2V0KGJpbmRpbmcsIG51bGwpO1xuICAgICAgICBydW5UYXNrKGluc3RhbmNlLCB0YXNrKTtcbiAgICAgIH1cbiAgICAgIC8vIEEgcHJvcGVydHkgc2V0dGVyIGNhbiBzY2hlZHVsZSBhbm90aGVyIHJlbmRlci4gVGhlIGN1cnJlbnQgdGFza1xuICAgICAgLy8gaXRlcmF0b3IgaXMgZXhoYXVzdGVkLCBzbyBzZW5kIGFueSBuZXcgd29yayB0byB0aGUgbmV4dCBwYXNzLlxuICAgICAgdXBkYXRpbmcgPSB1bmRlZmluZWQ7XG4gICAgICBpZiAoY29tbWl0cykge1xuICAgICAgICBmb3IgKGNvbnN0IHRhc2sgb2YgY29tbWl0cy52YWx1ZXMoKSkge1xuICAgICAgICAgIGlmIChpbnN0YW5jZS4kYWJvcnRDb250cm9sbGVyPy5zaWduYWwuYWJvcnRlZCkgYnJlYWs7XG4gICAgICAgICAgcnVuVGFzayhpbnN0YW5jZSwgdGFzayk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmICghaW5zdGFuY2UuJGFib3J0Q29udHJvbGxlcj8uc2lnbmFsLmFib3J0ZWQpIHJ1blRhc2soaW5zdGFuY2UsIFwib25SZW5kZXJcIik7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIC8vIEV2ZW4gYSB0aHJvd2luZyBsaWZlY3ljbGUgcHJvcGVydHkgbXVzdCBub3Qgc3RyYW5kIHRoZSByZXN0IG9mIHRoZSBxdWV1ZS5cbiAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIGNvbW1pdHMgPSB1bmRlZmluZWQ7XG4gICAgICB1cGRhdGluZyA9IHVuZGVmaW5lZDtcbiAgICAgIGN1cnJlbnRUYXNrcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cbiAgaXNTY2hlZHVsZWQgPSBmYWxzZTtcblxuICBmb3IgKGNvbnN0IGNiIG9mIG5leHRUaWNrQ2FsbGJhY2tzLnNwbGljZSgwKSkgcnVuVGFzayh1bmRlZmluZWQsIGNiKTtcbn1cblxuZnVuY3Rpb24gc2NoZWR1bGUoKSB7XG4gIGlmIChpc1NjaGVkdWxlZCkgcmV0dXJuO1xuICBpc1NjaGVkdWxlZCA9IHRydWU7XG4gIHF1ZXVlTWljcm90YXNrKGZsdXNoKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHF1ZXVlVXBkYXRlKGluc3RhbmNlOiBDb21wb25lbnQsIHRhc2s6IFRhc2ssIGJpbmRpbmc/OiBvYmplY3QpIHtcbiAgLy8gRGlyZWN0IHZpc2l0b3IgY2FsbHMgbWF5IGhhdmUgbm8gY29tcG9uZW50IHRvIHNjaGVkdWxlLlxuICBpZiAoc3luY01vdW50IHx8ICFpbnN0YW5jZSkge1xuICAgIHRhc2soKTtcbiAgICAvLyBEdXJpbmcgc3luYyBtb3VudCwgd2UgZG9uJ3QgY2FsbCBvbkNoYW5nZXMgb3Igb25SZW5kZXIgaGVyZS5cbiAgICAvLyBvblJlbmRlciBpcyBjYWxsZWQgbWFudWFsbHkgYXQgdGhlIGVuZCBvZiB0cmFuc3BpbGUvYm9vdHN0cmFwLlxuICAgIHJldHVybjtcbiAgfVxuXG4gIC8vIE5ldyBiaW5kaW5ncyBjcmVhdGVkIGJ5IGEgc3RydWN0dXJhbCBkaXJlY3RpdmUgYmVsb25nIHRvIGl0cyByZW5kZXIuXG4gIGlmIChiaW5kaW5nICYmIHVwZGF0aW5nID09PSBpbnN0YW5jZSAmJiBjdXJyZW50VGFza3MuZ2V0KGJpbmRpbmcpICE9PSBudWxsKSB7XG4gICAgY3VycmVudFRhc2tzLnNldChiaW5kaW5nLCB0YXNrKTtcbiAgICByZXR1cm47XG4gIH1cbiAgbGV0IHBlbmRpbmcgPSBxdWV1ZS5nZXQoaW5zdGFuY2UpO1xuICBpZiAoIXBlbmRpbmcpIHF1ZXVlLnNldChpbnN0YW5jZSwgcGVuZGluZyA9IG5ldyBNYXAoKSk7XG4gIHBlbmRpbmcuc2V0KGJpbmRpbmcgPz8ge30sIHRhc2spO1xuXG4gIHNjaGVkdWxlKCk7XG59XG5cbi8vIERPTSB3cml0ZXMgdGhhdCBkZXBlbmQgb24gdGhlIGZpbmFsIGNoaWxkIGxpc3QgKHN1Y2ggYXMgc2VsZWN0aW9uKVxuLy8gbXVzdCBmaW5pc2ggYmVmb3JlIG9uUmVuZGVyLCBldmVuIHdoZW4gb3B0aW9uIHVwZGF0ZXMgZW5xdWV1ZSBtb3JlIHdvcmsuXG5leHBvcnQgZnVuY3Rpb24gcXVldWVDb21taXQoaW5zdGFuY2U6IENvbXBvbmVudCwga2V5OiBvYmplY3QsIHRhc2s6IFRhc2spIHtcbiAgaWYgKHN5bmNNb3VudCkgdGFzaygpO1xuICBlbHNlIGlmICh1cGRhdGluZyA9PT0gaW5zdGFuY2UpIChjb21taXRzID8/PSBuZXcgTWFwKCkpLnNldChrZXksIHRhc2spO1xuICBlbHNlIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiBxdWV1ZUNvbW1pdChpbnN0YW5jZSwga2V5LCB0YXNrKSwga2V5KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGlzUGVuZGluZyhpbnN0YW5jZTogQ29tcG9uZW50LCBiaW5kaW5nOiBvYmplY3QpIHtcbiAgLy8gQ29uc3VsdCB0aGUgYWN0dWFsIHF1ZXVlcyBzbyBkcm9wcGVkIHdvcmsgY2Fubm90IGJsb2NrIGZ1dHVyZSByZW5kZXJzLlxuICByZXR1cm4gISEoY3VycmVudFRhc2tzPy5nZXQoYmluZGluZykgfHwgcXVldWUuZ2V0KGluc3RhbmNlKT8uaGFzKGJpbmRpbmcpKTtcbn1cblxuLy8gTmVzdGVkIGNvbXBvbmVudHMgc2hhcmUgdGhlIGluaXRpYWwgc3luY2hyb25vdXMgcmVuZGVyLiBBIG51bGwgbW91bnRcbi8vIHJlc3RvcmVzIG5vcm1hbCBzY2hlZHVsaW5nIGZvciBlZmZlY3RzIGNyZWF0ZWQgb3V0c2lkZSB0aGF0IHJlbmRlci5cbmV4cG9ydCBmdW5jdGlvbiBpbk1vdW50KGZuOiAoKSA9PiB2b2lkLCBtb3VudDogb2JqZWN0IHwgbnVsbCA9IHt9KSB7XG4gIGNvbnN0IHByZXYgPSBzeW5jTW91bnQ7XG4gIHN5bmNNb3VudCA9IG1vdW50O1xuICB0cnkgeyBmbigpOyB9IGZpbmFsbHkgeyBzeW5jTW91bnQgPSBwcmV2OyB9XG59XG5cbi8qKlxuICogUmV0dXJucyBhIHByb21pc2UgdGhhdCByZXNvbHZlcyBhZnRlciB0aGUgbmV4dCBmcmFtZXdvcmsgdXBkYXRlIGN5Y2xlLlxuICovXG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soKTogUHJvbWlzZTx2b2lkPjtcbmV4cG9ydCBmdW5jdGlvbiBuZXh0VGljayhjYjogVGFzayk6IHZvaWQ7XG5leHBvcnQgZnVuY3Rpb24gbmV4dFRpY2soY2I/OiBUYXNrKTogUHJvbWlzZTx2b2lkPiB8IHZvaWQge1xuICBpZiAoIWNiKSByZXR1cm4gbmV3IFByb21pc2U8dm9pZD4ocmVzb2x2ZSA9PiBuZXh0VGljayhyZXNvbHZlKSk7XG4gIG5leHRUaWNrQ2FsbGJhY2tzLnB1c2goY2IpO1xuICBzY2hlZHVsZSgpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHRyYWNrRWZmZWN0IH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgc3luY01vdW50LCBxdWV1ZUNvbW1pdCB9IGZyb20gXCIuL3NjaGVkdWxlclwiO1xuaW1wb3J0IHsgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmNvbnN0IHVwZGF0ZXMgPSBuZXcgV2Vha01hcDxOb2RlLCAoKSA9PiB2b2lkPigpO1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0NvbnRyb2woZWxlbWVudDogTm9kZSkge1xuICB1cGRhdGVzLmdldChlbGVtZW50KT8uKCk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWx1ZUNoYW5nZWQoZWxlbWVudDogRWxlbWVudCwgb3duZXI6IENvbXBvbmVudCkge1xuICBpZiAoZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxJbnB1dEVsZW1lbnQpIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICBlbHNlIG9wdGlvbnNDaGFuZ2VkKGVsZW1lbnQsIG93bmVyKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHdhdGNoQ29udHJvbChlbGVtZW50OiBOb2RlLCBzeW5jOiAoKSA9PiB2b2lkLCBmYWxsYmFjayA9IGZhbHNlKSB7XG4gIGlmIChmYWxsYmFjayAmJiB1cGRhdGVzLmhhcyhlbGVtZW50KSkgcmV0dXJuO1xuICB1cGRhdGVzLnNldChlbGVtZW50LCBzeW5jKTtcbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgKCkgPT4gdXBkYXRlcy5kZWxldGUoZWxlbWVudCkpO1xufVxuXG4vLyBNYXJrIHNlbGVjdCBkZXNjZW5kYW50cyBvbmNlLiBVbnJlbGF0ZWQgdGV4dCBhbmQgc3RydWN0dXJhbCB1cGRhdGVzXG4vLyBzaG91bGQgbm90IHdhbGsgdGhlIGVudGlyZSBET00gYW5jZXN0cnkgbG9va2luZyBmb3IgYSBzZWxlY3QuXG5leHBvcnQgY29uc3Qgc2VsZWN0aW9uID0gbmV3IFdlYWtTZXQ8Tm9kZT4oKTtcblxuLy8gUmVhcHBseSB0aGUgbW9kZWwgb25jZSB0aGUgb3B0aW9uIGxpc3QsIGxhYmVscyBhbmQgdmFsdWVzIGhhdmUgc2V0dGxlZC5cbi8vIEluaXRpYWwgbW91bnRpbmcgYWxyZWFkeSBzZXRzIHRoZSB2YWx1ZSBhZnRlciByZW5kZXJpbmcgY2hpbGRyZW4uXG5leHBvcnQgZnVuY3Rpb24gb3B0aW9uc0NoYW5nZWQocGFyZW50OiBOb2RlLCBpbnN0YW5jZT86IENvbXBvbmVudCkge1xuICBpZiAoIXNlbGVjdGlvbi5oYXMocGFyZW50KSB8fCAoaW5zdGFuY2UgJiYgc3luY01vdW50KSkgcmV0dXJuO1xuICBjb25zdCBzZWxlY3QgPSBFbGVtZW50LnByb3RvdHlwZS5jbG9zZXN0LmNhbGwocGFyZW50LCBcInNlbGVjdFwiKTtcbiAgaWYgKCFpbnN0YW5jZSkgc3luY0NvbnRyb2woc2VsZWN0KTtcbiAgZWxzZSBpZiAodXBkYXRlcy5oYXMoc2VsZWN0KSkgcXVldWVDb21taXQoaW5zdGFuY2UsIHNlbGVjdCwgKCkgPT4gc3luY0NvbnRyb2woc2VsZWN0KSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjb250cm9sVmFsdWUoZWxlbWVudDogSFRNTElucHV0RWxlbWVudCB8IEhUTUxUZXh0QXJlYUVsZW1lbnQgfCBIVE1MU2VsZWN0RWxlbWVudCwgdmFsdWU6IHVua25vd24pIHtcbiAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCAmJiBlbGVtZW50Lm11bHRpcGxlICYmIEFycmF5LmlzQXJyYXkodmFsdWUpKSB7XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBuZXcgU2V0KHZhbHVlKTtcbiAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIG9wdGlvbi5zZWxlY3RlZCA9IHNlbGVjdGVkLmhhcyhvcHRpb24udmFsdWUpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IG5leHQgPSBTdHJpbmcodmFsdWUgPz8gXCJcIik7XG4gICAgaWYgKGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIgJiYgbmV4dCkgcmV0dXJuO1xuICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgZWxlbWVudC52YWx1ZSAhPT0gbmV4dCkgZWxlbWVudC52YWx1ZSA9IG5leHQ7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRDb250cm9sKGVsZW1lbnQ6IE5vZGUsIHJlYWQ6ICgpID0+IHVua25vd24sIG9ic2VydmU6IChmbjogKCkgPT4gdm9pZCkgPT4gKCkgPT4gdm9pZCkge1xuICBjb25zdCBpbnB1dCA9IGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MSW5wdXRFbGVtZW50O1xuICBjb25zdCBzZWxlY3QgPSBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQ7XG4gIGlmICgoIWlucHV0ICYmICFzZWxlY3QgJiYgIShlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkpIHx8IGVsZW1lbnQudHlwZSA9PT0gXCJmaWxlXCIpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoXCJAYmluZCByZXF1aXJlcyBhIG5vbi1maWxlIGlucHV0LCB0ZXh0YXJlYSBvciBzZWxlY3RcIik7XG4gIH1cbiAgbGV0IHRhcmdldDogU2lnbmFsPGFueT47XG4gIGxldCBjb21wb3NpbmcgPSBmYWxzZTtcbiAgbGV0IGluaXRpYWw6IFNpZ25hbDx1bmtub3duPiB8IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3luYyA9ICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwiY2hlY2tib3hcIikgZWxlbWVudC5jaGVja2VkID0gISF2YWx1ZTtcbiAgICBlbHNlIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIikgZWxlbWVudC5jaGVja2VkID0gZWxlbWVudC52YWx1ZSA9PT0gU3RyaW5nKHZhbHVlKTtcbiAgICBlbHNlIGlmICghY29tcG9zaW5nKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUgJiYgIUFycmF5LmlzQXJyYXkodmFsdWUpID8gW10gOiB2YWx1ZSk7XG4gIH07XG4gIHRyYWNrRWZmZWN0KGVsZW1lbnQsIG9ic2VydmUoKCkgPT4ge1xuICAgIC8vIEEgZmFpbGVkIGV4cHJlc3Npb24gbXVzdCBub3QgbGVhdmUgYSBzdGFsZSBvciBub24tc2lnbmFsIHdyaXRlIHRhcmdldC5cbiAgICB0YXJnZXQgPSB1bmRlZmluZWQ7XG4gICAgY29uc3QgbmV4dCA9IHJlYWQoKTtcbiAgICBpZiAoIShuZXh0IGluc3RhbmNlb2YgU2lnbmFsKSB8fCAhbmV4dC53cml0YWJsZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQGJpbmQgZXhwZWN0cyBhIHdyaXRhYmxlIHNpZ25hbC4gVXNlIEBiaW5kPVxcXCJuYW1lXFxcIiBpbnN0ZWFkIG9mIG5hbWUudmFsdWVcIik7XG4gICAgfVxuICAgIHRhcmdldCA9IG5leHQ7XG4gICAgc3luYyh0YXJnZXQudmFsdWUpO1xuICB9KSk7XG4gIGlmIChzZWxlY3QgfHwgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJyYWRpb1wiKSkge1xuICAgIHdhdGNoQ29udHJvbChlbGVtZW50LCAoKSA9PiB7IGlmICh0YXJnZXQpIHN5bmModGFyZ2V0LnBlZWsoKSk7IH0pO1xuICB9XG4gIGNvbnN0IHVwZGF0ZSA9IChldmVudDogRXZlbnQpID0+IHtcbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbnN0YXJ0XCIpIHtcbiAgICAgIGNvbXBvc2luZyA9IHRydWU7XG4gICAgICBpbml0aWFsID0gdGFyZ2V0O1xuICAgIH1cbiAgICBpZiAoZXZlbnQudHlwZSA9PT0gXCJjb21wb3NpdGlvbmVuZFwiKSB7XG4gICAgICBjb21wb3NpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnN0IGNoYW5nZWQgPSBpbml0aWFsICE9PSB0YXJnZXQ7XG4gICAgICBpbml0aWFsID0gdW5kZWZpbmVkO1xuICAgICAgaWYgKGNoYW5nZWQgJiYgdGFyZ2V0KSByZXR1cm4gc3luYyh0YXJnZXQucGVlaygpKTtcbiAgICB9XG4gICAgaWYgKCF0YXJnZXQgfHwgY29tcG9zaW5nIHx8IChldmVudCBhcyBJbnB1dEV2ZW50KS5pc0NvbXBvc2luZykgcmV0dXJuO1xuICAgIGlmIChpbnB1dCAmJiBlbGVtZW50LnR5cGUgPT09IFwicmFkaW9cIiAmJiAhZWxlbWVudC5jaGVja2VkKSByZXR1cm47XG4gICAgaWYgKGlucHV0ICYmIGVsZW1lbnQudHlwZSA9PT0gXCJjaGVja2JveFwiKSB0YXJnZXQudmFsdWUgPSBlbGVtZW50LmNoZWNrZWQ7XG4gICAgZWxzZSBpZiAoaW5wdXQgJiYgW1wibnVtYmVyXCIsIFwicmFuZ2VcIl0uaW5jbHVkZXMoZWxlbWVudC50eXBlKSkgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZSA9PT0gXCJcIiA/IG51bGwgOiBOdW1iZXIoZWxlbWVudC52YWx1ZSk7XG4gICAgZWxzZSBpZiAoc2VsZWN0ICYmIGVsZW1lbnQubXVsdGlwbGUpIHRhcmdldC52YWx1ZSA9IEFycmF5LmZyb20oZWxlbWVudC5zZWxlY3RlZE9wdGlvbnMsIG9wdGlvbiA9PiBvcHRpb24udmFsdWUpO1xuICAgIGVsc2UgdGFyZ2V0LnZhbHVlID0gZWxlbWVudC52YWx1ZTtcbiAgfTtcbiAgY29uc3QgZXZlbnRzID0gc2VsZWN0IHx8IChpbnB1dCAmJiBbXCJjaGVja2JveFwiLCBcInJhZGlvXCJdLmluY2x1ZGVzKGVsZW1lbnQudHlwZSkpXG4gICAgPyBbXCJjaGFuZ2VcIl0gOiBbXCJpbnB1dFwiLCBcImNvbXBvc2l0aW9uc3RhcnRcIiwgXCJjb21wb3NpdGlvbmVuZFwiXTtcbiAgZm9yIChjb25zdCBuYW1lIG9mIGV2ZW50cykge1xuICAgIGVsZW1lbnQuYWRkRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpO1xuICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IGVsZW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcihuYW1lLCB1cGRhdGUpKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgb3B0aW9uc0NoYW5nZWQgfSBmcm9tIFwiLi9jb250cm9sc1wiO1xuaW1wb3J0IHR5cGUgeyBUcmFuc3BpbGVyIH0gZnJvbSBcIi4vdHJhbnNwaWxlclwiO1xuaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIG1vdW50cywgcmV0aXJpbmcsIGRlc3Ryb3lDaGlsZHJlbiwgYmluZGluZ3NGb3IsIHJlcGxhY2VDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuXG4vLyBEaWZmZXJlbnQgYXBwcyBjYW4gc3luY2hyb25vdXNseSBjbGFpbSB0aGUgc2FtZSByb290IGR1cmluZyBjb25zdHJ1Y3Rpb25cbi8vIG9yIHRlYXJkb3duLiBPbmx5IHRoZSBsYXRlc3QgbW91bnQgbWF5IHJlcGxhY2UgaXRzIGNoaWxkcmVuLlxuZXhwb3J0IGZ1bmN0aW9uIGNsYWltKGNvbnRhaW5lcjogQm91bmROb2RlKSB7XG4gIGlmIChyZXRpcmluZy5pbmNsdWRlcyhjb250YWluZXIpKSByZXR1cm47XG4gIGlmIChjb250YWluZXIuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlbGV0ZSBjb250YWluZXIuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IGJpbmRpbmdzID0gYmluZGluZ3NGb3IoY29udGFpbmVyKTtcbiAgaWYgKGJpbmRpbmdzLiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBkZWxldGUgYmluZGluZ3MuJGthc3BlckVmZmVjdHM7XG4gIGNvbnN0IHRva2VuID0ge307XG4gIG1vdW50cy5zZXQoY29udGFpbmVyLCB0b2tlbik7XG4gIHJldHVybiB0b2tlbjtcbn1cblxuLy8gSG9va3MgY2FuIHN5bmNocm9ub3VzbHkgY2xhaW0gdGhlIGxpdmUgcGFyZW50IHdoaWxlIGNoaWxkcmVuIHJldGlyZS5cbi8vIE9ubHkgY2xlYXIgdGhlIERPTSBpZiB0aGUgc2FtZSBtb3VudCBzdGlsbCBvd25zIGl0IGFmdGVyIHRlYXJkb3duLlxuZXhwb3J0IGZ1bmN0aW9uIGNsZWFyKHJlbmRlcmVyOiBUcmFuc3BpbGVyIHwgdW5kZWZpbmVkLCBjb250YWluZXI6IEVsZW1lbnQsIHNpZ25hbD86IEFib3J0U2lnbmFsLCByZWxlYXNlID0gZmFsc2UpIHtcbiAgY29uc3QgbW91bnQgPSBtb3VudHMuZ2V0KGNvbnRhaW5lcik7XG4gIGNvbnN0IG93bmVkID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpID09PSBtb3VudCAmJiAhc2lnbmFsPy5hYm9ydGVkO1xuICBpZiAocmVsZWFzZSkgZGVzdHJveUluc3RhbmNlKGNvbnRhaW5lcik7XG4gIGlmIChvd25lZCgpKSB7XG4gICAgaWYgKHJlbmRlcmVyKSByZW5kZXJlci5kZXN0cm95KGNvbnRhaW5lcik7XG4gICAgZWxzZSBkZXN0cm95Q2hpbGRyZW4oY29udGFpbmVyKTtcbiAgfVxuICBpZiAob3duZWQoKSkge1xuICAgIHJlcGxhY2VDaGlsZHJlbihjb250YWluZXIpO1xuICAgIG9wdGlvbnNDaGFuZ2VkKGNvbnRhaW5lcik7XG4gIH1cbiAgcmV0dXJuIG93bmVkKCk7XG59XG4iLCJpbXBvcnQgeyBkZXNjcmlwdG9yIH0gZnJvbSBcIi4vdXRpbHNcIjtcbmltcG9ydCAqIGFzIEtFcnJvckNvZGUgZnJvbSBcIi4vdHlwZXMvY29kZXNcIjtcbmltcG9ydCB7IEthc3BlckVycm9yIH0gZnJvbSBcIi4vdHlwZXMvZXJyb3JcIjtcbmltcG9ydCB7IHVudHJhY2tlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHR5cGUgeyBBdHRyaWJ1dGUsIEtOb2RlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxuZnVuY3Rpb24gcnVudGltZUVycm9yKGNhdXNlOiB1bmtub3duLCBtZXNzYWdlID0gXCJVbmtub3duIGVycm9yXCIpIHtcbiAgY29uc3QgZXJyb3IgPSBuZXcgS2FzcGVyRXJyb3IoS0Vycm9yQ29kZS5SVU5USU1FX0VSUk9SLCB7IG1lc3NhZ2U6IG1lc3NhZ2UgfSk7XG4gIGVycm9yLmNhdXNlID0gY2F1c2U7XG4gIHJldHVybiBlcnJvcjtcbn1cblxuZnVuY3Rpb24gZGlhZ25vc3RpYyhjYXVzZTogdW5rbm93biwgdGFnPzogc3RyaW5nKSB7XG4gIHRyeSB7XG4gICAgaWYgKGNhdXNlIGluc3RhbmNlb2YgS2FzcGVyRXJyb3IpIHtcbiAgICAgIC8vIFByZXNlcnZlIGlubmVyIGxvY2F0aW9ucyB3aGlsZSBhbm5vdGF0aW5nIGEgZnJlc2ggY29weSBvZiBhXG4gICAgICAvLyBzaGFyZWQgZXJyb3IuIEZvcm1hdHRpbmcgaXRzIGFyZ3VtZW50cyB0d2ljZSBjb3VsZCBpbnZva2UgZ2V0dGVycy5cbiAgICAgIGlmIChjYXVzZS5kaXJlY3RpdmUgfHwgKHRhZyAmJiBjYXVzZS50YWdOYW1lKSkgcmV0dXJuIGNhdXNlO1xuICAgICAgY29uc3QgY29weSA9IG5ldyBLYXNwZXJFcnJvcihjYXVzZS5jb2RlKTtcbiAgICAgIGNvcHkubGluZSA9IGNhdXNlLmxpbmU7XG4gICAgICBjb3B5LmNvbCA9IGNhdXNlLmNvbDtcbiAgICAgIGNvcHkuYXJncyA9IGNhdXNlLmFyZ3M7XG4gICAgICBjb3B5LnRhZ05hbWUgPSBjYXVzZS50YWdOYW1lO1xuICAgICAgY29weS5tZXNzYWdlID0gY2F1c2UubWVzc2FnZTtcbiAgICAgIGNvcHkuY2F1c2UgPSBjYXVzZTtcbiAgICAgIHJldHVybiBjb3B5O1xuICAgIH1cbiAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlLCBTdHJpbmcoKGNhdXNlIGFzIEVycm9yKT8ubWVzc2FnZSA/PyBjYXVzZSkpO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKTtcbiAgfVxufVxuXG4vLyBGb3JtYXR0aW5nLCBtZXRhZGF0YSBnZXR0ZXJzIGFuZCBldmVuIGluc3RhbmNlb2YgY2FuIGZhaWwgZm9yIHVzZXIgdmFsdWVzLlxuLy8gS2VlcCB0aGUgb3JpZ2luYWwgY2F1c2UgYW5kIG5ldmVyIHRocm93IGEgZGlhZ25vc3RpYyBpbnRvIHRoZSB3cml0aW5nIGFwcC5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kaW5nRXJyb3IoY2F1c2U6IHVua25vd24sIGluc3RhbmNlOiBhbnksIG5vZGU6IEtOb2RlLCBtb2RlOiBzdHJpbmcpIHtcbiAgcmV0dXJuIHVudHJhY2tlZCgoKSA9PiB7XG4gICAgY29uc3QgZXJyID0gZGlhZ25vc3RpYyhjYXVzZSk7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChlcnIuZGlyZWN0aXZlKSByZXR1cm4gZXJyO1xuXG4gICAgICBjb25zdCBzb3VyY2UgPSBpbnN0YW5jZT8uY29uc3RydWN0b3I/LiRzb3VyY2U7XG4gICAgICBlcnIuY29tcG9uZW50ID0gaW5zdGFuY2U/LmNvbnN0cnVjdG9yPy5uYW1lO1xuICAgICAgZXJyLmZpbGUgPSBzb3VyY2U/LmZpbGU7XG4gICAgICBlcnIubGluZSA9IChzb3VyY2U/Lm9mZnNldCA/PyAwKSArIG5vZGUubGluZTtcbiAgICAgIGVyci5kaXJlY3RpdmUgPSBub2RlLnR5cGUgPT09IFwiYXR0cmlidXRlXCIgPyAobm9kZSBhcyBBdHRyaWJ1dGUpLm5hbWUgOiBcInt7IH19XCI7XG4gICAgICBlcnIubWVzc2FnZSArPSBgXFxuICBhdCAke2Vyci5maWxlID8/IGVyci5jb21wb25lbnQgPz8gXCJ0ZW1wbGF0ZVwifToke2Vyci5saW5lfSAoJHtlcnIuZGlyZWN0aXZlfSlgO1xuXG4gICAgICBjb25zdCBuYW1lID0gbW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIGVyci5jb2RlID09PSBLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OICYmXG4gICAgICAgIGRlc2NyaXB0b3IoZXJyLmFyZ3MsIFwibmFtZVwiKT8udmFsdWU7XG4gICAgICBpZiAodHlwZW9mIG5hbWUgPT09IFwic3RyaW5nXCIgJiYgbmFtZSAmJiBpbnN0YW5jZSkge1xuICAgICAgICAvLyBTdWdnZXN0IGEgbWV0aG9kIG9uZSBpbnNlcnRpb24sIGRlbGV0aW9uIG9yIHN1YnN0aXR1dGlvbiBhd2F5LlxuICAgICAgICBjb25zdCBzaW1pbGFyID0gT2JqZWN0LmtleXMoaW5zdGFuY2UpLmZpbmQoa2V5ID0+IHtcbiAgICAgICAgICBpZiAoa2V5ID09PSBuYW1lKSByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgbGV0IGkgPSAwO1xuICAgICAgICAgIHdoaWxlIChrZXlbaV0gPT09IG5hbWVbaV0pIGkrKztcbiAgICAgICAgICByZXR1cm4ga2V5LnNsaWNlKGkgKyBOdW1iZXIoa2V5Lmxlbmd0aCA+PSBuYW1lLmxlbmd0aCkpID09PSBuYW1lLnNsaWNlKGkgKyBOdW1iZXIobmFtZS5sZW5ndGggPj0ga2V5Lmxlbmd0aCkpICYmXG4gICAgICAgICAgICB0eXBlb2YgZGVzY3JpcHRvcihpbnN0YW5jZSwga2V5KT8udmFsdWUgPT09IFwiZnVuY3Rpb25cIjtcbiAgICAgICAgfSk7XG4gICAgICAgIGVyci5oaW50ID0gc2ltaWxhciA/IGBEaWQgeW91IG1lYW4gXCIke3NpbWlsYXJ9XCI/YCA6IFwiQ2hlY2sgdGhlIG1ldGhvZCBuYW1lIGFuZCB0ZW1wbGF0ZSBpbXBvcnRzLlwiO1xuICAgICAgICBlcnIubWVzc2FnZSArPSBcIlxcbiAgXCIgKyBlcnIuaGludDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBlcnI7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKTtcbiAgICB9XG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZWxlbWVudEVycm9yKGNhdXNlOiB1bmtub3duLCB0YWc6IHN0cmluZykge1xuICB0cnkgeyByZXR1cm4gZGlhZ25vc3RpYyhjYXVzZSwgdGFnKS53aXRoVGFnKHRhZyk7IH1cbiAgY2F0Y2ggeyByZXR1cm4gcnVudGltZUVycm9yKGNhdXNlKS53aXRoVGFnKHRhZyk7IH1cbn1cbiIsImltcG9ydCB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0ICogYXMgS0Vycm9yQ29kZSBmcm9tIFwiLi90eXBlcy9jb2Rlc1wiO1xuaW1wb3J0IHsgS2FzcGVyRXJyb3IgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHR5cGUgeyBLTm9kZSwgRWxlbWVudCwgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcblxudHlwZSBHdWFyZCA9ICgpID0+IFByb21pc2U8Ym9vbGVhbj47XG5cbmV4cG9ydCBpbnRlcmZhY2UgUm91dGVDb25maWcge1xuICBwYXRoOiBzdHJpbmc7XG4gIGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3M7XG4gIGd1YXJkPzogR3VhcmQ7XG4gIHBhcmVudEd1YXJkcz86IHJlYWRvbmx5IEd1YXJkW107XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0ZW1wbGF0ZVJvdXRlcyhjaGlsZHJlbjogS05vZGVbXSwgcmVzb2x2ZTogKHNvdXJjZTogc3RyaW5nKSA9PiBhbnksIHBhcmVudHM6IEd1YXJkW10gPSBbXSk6IFJvdXRlQ29uZmlnW10ge1xuICBjb25zdCByb3V0ZXM6IFJvdXRlQ29uZmlnW10gPSBbXTtcbiAgY29uc3QgZ3VhcmRGb3IgPSAoYXR0cjogQXR0cmlidXRlKTogR3VhcmQgPT4ge1xuICAgIGNvbnN0IGd1YXJkID0gcmVzb2x2ZShhdHRyLnZhbHVlKTtcbiAgICBpZiAodHlwZW9mIGd1YXJkICE9PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IsIHsgbWVzc2FnZTogYEV4cGVjdGVkIGEgZnVuY3Rpb24gZm9yICR7YXR0ci5uYW1lfT1cIiR7YXR0ci52YWx1ZX1cImAgfSk7XG4gICAgfVxuICAgIHJldHVybiBndWFyZDtcbiAgfTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGlmIChjaGlsZC50eXBlICE9PSBcImVsZW1lbnRcIikgY29udGludWU7XG4gICAgY29uc3Qgbm9kZSA9IGNoaWxkIGFzIEVsZW1lbnQ7XG4gICAgY29uc3QgYXR0ciA9IChuYW1lOiBzdHJpbmcpID0+IChub2RlLmF0dHJpYnV0ZXMgYXMgQXR0cmlidXRlW10pLmZpbmQoYSA9PiBhLm5hbWUgPT09IG5hbWUpO1xuICAgIGlmIChub2RlLm5hbWUgPT09IFwiZ3VhcmRcIikge1xuICAgICAgY29uc3QgY2hlY2sgPSBhdHRyKFwiQGNoZWNrXCIpO1xuICAgICAgaWYgKCFjaGVjaykgdGhyb3cgbmV3IEthc3BlckVycm9yKEtFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSLCB7IG1lc3NhZ2U6IFwiPGd1YXJkPiByZXF1aXJlcyBAY2hlY2sgYXR0cmlidXRlLlwiIH0pO1xuICAgICAgcm91dGVzLnB1c2goLi4udGVtcGxhdGVSb3V0ZXMobm9kZS5jaGlsZHJlbiwgcmVzb2x2ZSwgWy4uLnBhcmVudHMsIGd1YXJkRm9yKGNoZWNrKV0pKTtcbiAgICB9IGVsc2UgaWYgKG5vZGUubmFtZSA9PT0gXCJyb3V0ZVwiKSB7XG4gICAgICBjb25zdCBwYXRoID0gYXR0cihcIkBwYXRoXCIpLCBjb21wb25lbnQgPSBhdHRyKFwiQGNvbXBvbmVudFwiKSwgZ3VhcmQgPSBhdHRyKFwiQGd1YXJkXCIpO1xuICAgICAgaWYgKCFwYXRoIHx8ICFjb21wb25lbnQpIHRocm93IG5ldyBLYXNwZXJFcnJvcihLRXJyb3JDb2RlLk1JU1NJTkdfUkVRVUlSRURfQVRUUiwgeyBtZXNzYWdlOiBcIjxyb3V0ZT4gcmVxdWlyZXMgQHBhdGggYW5kIEBjb21wb25lbnQgYXR0cmlidXRlcy5cIiB9KTtcbiAgICAgIHJvdXRlcy5wdXNoKHtcbiAgICAgICAgcGF0aDogcGF0aC52YWx1ZSwgY29tcG9uZW50OiByZXNvbHZlKGNvbXBvbmVudC52YWx1ZSksXG4gICAgICAgIHBhcmVudEd1YXJkczogZ3VhcmQgPyBwYXJlbnRzIDogcGFyZW50cy5zbGljZSgwLCAtMSksXG4gICAgICAgIGd1YXJkOiBndWFyZCA/IGd1YXJkRm9yKGd1YXJkKSA6IHBhcmVudHNbcGFyZW50cy5sZW5ndGggLSAxXSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcm91dGVzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbmF2aWdhdGUocGF0aDogc3RyaW5nKTogdm9pZCB7XG4gIGhpc3RvcnkucHVzaFN0YXRlKG51bGwsIFwiXCIsIHBhdGgpO1xuICB3aW5kb3cuZGlzcGF0Y2hFdmVudChuZXcgUG9wU3RhdGVFdmVudChcInBvcHN0YXRlXCIpKTtcbn1cblxuZnVuY3Rpb24gc2VnbWVudHMocGF0aDogc3RyaW5nKSB7XG4gIHJldHVybiBwYXRoLnNwbGl0KFwiL1wiKS5maWx0ZXIoQm9vbGVhbik7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXRjaFBhdGgocGF0dGVybjogc3RyaW5nLCBwYXRobmFtZTogc3RyaW5nKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB8IG51bGwge1xuICBpZiAocGF0dGVybiA9PT0gXCIqXCIpIHJldHVybiB7fTtcbiAgY29uc3QgcGF0dGVyblBhcnRzID0gc2VnbWVudHMocGF0dGVybik7XG4gIGNvbnN0IHBhdGhQYXJ0cyA9IHNlZ21lbnRzKHBhdGhuYW1lKTtcbiAgaWYgKHBhdHRlcm5QYXJ0cy5sZW5ndGggIT09IHBhdGhQYXJ0cy5sZW5ndGgpIHJldHVybiBudWxsO1xuICBjb25zdCBwYXJhbXM6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYXR0ZXJuUGFydHMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwYXJ0ID0gcGF0dGVyblBhcnRzW2ldO1xuICAgIGlmIChwYXJ0WzBdID09PSBcIjpcIikgcGFyYW1zW3BhcnQuc2xpY2UoMSldID0gcGF0aFBhcnRzW2ldO1xuICAgIGVsc2UgaWYgKHBhcnQgIT09IHBhdGhQYXJ0c1tpXSkgcmV0dXJuIG51bGw7XG4gIH1cbiAgcmV0dXJuIHBhcmFtcztcbn1cblxuLy8gU3RhbGxlZCBndWFyZHMgbWF5IG91dGxpdmUgdGhlIHJvdXRlci4gT25seSB0aGlzIGRldGFjaGVkIHZpc2l0IHNob3VsZFxuLy8gcmVtYWluIHJlYWNoYWJsZSBmcm9tIGEgZ3VhcmQncyBwcm9taXNlIGFmdGVyIGNhbmNlbGxhdGlvbi5cbmNsYXNzIFZpc2l0IHtcbiAgcHJpdmF0ZSByb3V0ZT86IFJvdXRlQ29uZmlnO1xuICBwcml2YXRlIHBhcmVudHM/OiByZWFkb25seSBHdWFyZFtdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgcm91dGVyOiBSb3V0ZXIsIHByaXZhdGUgcm91dGVzOiBSb3V0ZUNvbmZpZ1tdKSB7fVxuXG4gIGNhbmNlbCgpIHtcbiAgICB0aGlzLnJvdXRlciA9IHRoaXMucm91dGVzID0gdGhpcy5yb3V0ZSA9IHRoaXMucGFyZW50cyA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIGFzeW5jIGZvbGxvdygpIHtcbiAgICBjb25zdCBjdXJyZW50ID0gKCkgPT4gISF0aGlzLnJvdXRlciAmJiAhdGhpcy5yb3V0ZXIuJGFib3J0Q29udHJvbGxlci5zaWduYWwuYWJvcnRlZDtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcGF0aG5hbWUgPSB3aW5kb3cubG9jYXRpb24ucGF0aG5hbWU7XG4gICAgICBsZXQgcGFyYW1zOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+O1xuICAgICAgdGhpcy5yb3V0ZSA9IHRoaXMucm91dGVzLmZpbmQocm91dGUgPT4gKHBhcmFtcyA9IG1hdGNoUGF0aChyb3V0ZS5wYXRoLCBwYXRobmFtZSkpKTtcbiAgICAgIGlmICghdGhpcy5yb3V0ZSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB0aGlzLnBhcmVudHMgPSB0aGlzLnJvdXRlLnBhcmVudEd1YXJkcztcbiAgICAgIGlmICghY3VycmVudCgpKSByZXR1cm47XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8ICh0aGlzLnBhcmVudHM/Lmxlbmd0aCA/PyAwKTsgaSsrKSB7XG4gICAgICAgIC8vIEtlZXAgdGhlIGd1YXJkIGl0c2VsZiBvdXQgb2YgdGhlIHN1c3BlbmRlZCBmcmFtZSwgdG9vLlxuICAgICAgICBpZiAoIWF3YWl0IFJlZmxlY3QuYXBwbHkodGhpcy5wYXJlbnRzW2ldLCB1bmRlZmluZWQsIFtdKSB8fCAhY3VycmVudCgpKSByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5yb3V0ZT8uZ3VhcmQgJiYgIWF3YWl0IHRoaXMucm91dGUuZ3VhcmQoKSkgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnQoKSAmJiB0aGlzLnJvdXRlci5yZWYpIHtcbiAgICAgICAgdGhpcy5yb3V0ZXIudHJhbnNwaWxlcj8ubW91bnRDb21wb25lbnQodGhpcy5yb3V0ZS5jb21wb25lbnQsIHRoaXMucm91dGVyLnJlZiBhcyBIVE1MRWxlbWVudCwgcGFyYW1zLCBjdXJyZW50KTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgaWYgKGN1cnJlbnQoKSkgaGFuZGxlRXJyb3IoZXJyb3IsIFwicmVuZGVyXCIsIHRoaXMucm91dGVyKTtcbiAgICB9IGZpbmFsbHkgeyB0aGlzLmNhbmNlbCgpOyB9XG4gIH1cbn1cblxuZXhwb3J0IGNsYXNzIFJvdXRlciBleHRlbmRzIENvbXBvbmVudCB7XG4gIHByaXZhdGUgbmF2aWdhdGlvbj86IFZpc2l0O1xuICBwcml2YXRlIHJvdXRlczogUm91dGVDb25maWdbXSA9IFtdO1xuXG4gIHNldFJvdXRlcyhyb3V0ZXM6IFJvdXRlQ29uZmlnW10pOiB2b2lkIHtcbiAgICB0aGlzLnJvdXRlcyA9IHJvdXRlcztcbiAgfVxuXG4gIG9uTW91bnQoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzaWduYWwgfSA9IHRoaXMuJGFib3J0Q29udHJvbGxlcjtcbiAgICBpZiAoc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICBjb25zdCBjYW5jZWwgPSAoKSA9PiB0aGlzLm5hdmlnYXRpb24/LmNhbmNlbCgpO1xuICAgIGNvbnN0IGdvID0gKCkgPT4ge1xuICAgICAgY2FuY2VsKCk7XG4gICAgICAvLyBDbGFpbSB0aGUgdmlzaXQgYmVmb3JlIGFueSByb3V0ZSBnZXR0ZXIgY2FuIHJlZGlyZWN0LlxuICAgICAgdGhpcy5uYXZpZ2F0aW9uID0gbmV3IFZpc2l0KHRoaXMsIHRoaXMucm91dGVzKTtcbiAgICAgIHZvaWQgdGhpcy5uYXZpZ2F0aW9uLmZvbGxvdygpO1xuICAgIH07XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoXCJwb3BzdGF0ZVwiLCBnbywgeyBzaWduYWw6IHNpZ25hbCB9KTtcbiAgICBzaWduYWwuYWRkRXZlbnRMaXN0ZW5lcihcImFib3J0XCIsIGNhbmNlbCwgeyBvbmNlOiB0cnVlIH0pO1xuICAgIGdvKCk7XG4gIH1cblxuICBvbkRlc3Ryb3koKSB7XG4gICAgdGhpcy5uYXZpZ2F0aW9uPy5jYW5jZWwoKTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgdmFsdWVDaGFuZ2VkLCBjb250cm9sVmFsdWUsIHdhdGNoQ29udHJvbCB9IGZyb20gXCIuL2NvbnRyb2xzXCI7XG5cbmZ1bmN0aW9uIHNldChlbGVtZW50OiBIVE1MRWxlbWVudCwga2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gIGlmICh2YWx1ZSA9PSBudWxsKSBFbGVtZW50LnByb3RvdHlwZS5yZW1vdmVBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBrZXkpO1xuICBlbHNlIEVsZW1lbnQucHJvdG90eXBlLnNldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSwgdmFsdWUpO1xufVxuXG4vLyBBIHdyaXRlciBiZWxvbmdzIHRvIG9uZSBtb3VudGVkIGF0dHJpYnV0ZS4gS2VlcCB0aGUgb3JpZ2luYWwgbWFya3VwXG4vLyBzZXBhcmF0ZSBmcm9tIHRoZSBwcmV2aW91cyBkeW5hbWljIG91dHB1dCBzbyB1cGRhdGVzIGNhbm5vdCBhY2N1bXVsYXRlLlxuZXhwb3J0IGZ1bmN0aW9uIGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50OiBIVE1MRWxlbWVudCwgbmFtZTogc3RyaW5nLCBvd25lcjogQ29tcG9uZW50KSB7XG4gIGNvbnN0IGJhc2VzID0gbmFtZSA9PT0gXCJhdHRyXCIgPyBuZXcgTWFwPHN0cmluZywgc3RyaW5nIHwgbnVsbD4oKSA6IHVuZGVmaW5lZDtcbiAgY29uc3Qgc3R5bGUgPSBuYW1lID09PSBcInN0eWxlXCIgPyBFbGVtZW50LnByb3RvdHlwZS5nZXRBdHRyaWJ1dGUuY2FsbChlbGVtZW50LCBuYW1lKSA6IG51bGw7XG4gIC8vIEEgbWlzc2luZyBvdmVycmlkZSByZWxlYXNlcyB0aGUgc2VsZWN0aW9uLiBBbiBleHBsaWNpdCBudWxsaXNoXG4gIC8vIHZhbHVlIHN0aWxsIGNvbnRyb2xzIHRoZSBzZWxlY3QgYW5kIHRhcmdldHMgdGhlIGVtcHR5IHN0cmluZy5cbiAgbGV0IHNlbGVjdGVkOiB1bmtub3duO1xuICBpZiAoKG5hbWUgPT09IFwidmFsdWVcIiB8fCBiYXNlcykgJiYgZWxlbWVudCBpbnN0YW5jZW9mIEhUTUxTZWxlY3RFbGVtZW50KSB7XG4gICAgd2F0Y2hDb250cm9sKGVsZW1lbnQsICgpID0+IHtcbiAgICAgIGlmIChzZWxlY3RlZCAhPSBudWxsKSBjb250cm9sVmFsdWUoZWxlbWVudCwgc2VsZWN0ZWQpO1xuICAgIH0sICEhYmFzZXMpO1xuICB9XG5cbiAgZnVuY3Rpb24gd3JpdGUoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duLCBiYXNlPzogc3RyaW5nIHwgbnVsbCkge1xuICAgIGlmICh2YWx1ZSA9PT0gZmFsc2UpIHZhbHVlID0ga2V5LnN0YXJ0c1dpdGgoXCJhcmlhLVwiKSA/IFwiZmFsc2VcIiA6IG51bGw7XG4gICAgaWYgKGtleSA9PT0gXCJzdHlsZVwiKSB7XG4gICAgICBpZiAodmFsdWUgPT0gbnVsbCkgdmFsdWUgPSBiYXNlO1xuICAgICAgZWxzZSBpZiAodHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiKSB7XG4gICAgICAgIHNldChlbGVtZW50LCBrZXksIGJhc2UpO1xuICAgICAgICBjb25zdCBkZWNsYXJhdGlvbiA9IFJlZmxlY3QuZ2V0KEhUTUxFbGVtZW50LnByb3RvdHlwZSwgXCJzdHlsZVwiLCBlbGVtZW50KTtcbiAgICAgICAgZm9yIChjb25zdCBbcHJvcGVydHksIGNzc10gb2YgT2JqZWN0LmVudHJpZXModmFsdWUpKSB7XG4gICAgICAgICAgaWYgKGNzcyA9PSBudWxsIHx8IGNzcyA9PT0gZmFsc2UpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHByb3AgPSBwcm9wZXJ0eS5zdGFydHNXaXRoKFwiLS1cIikgPyBwcm9wZXJ0eSA6IHByb3BlcnR5LnJlcGxhY2UoL1tBLVpdL2csIGMgPT4gXCItXCIgKyBjLnRvTG93ZXJDYXNlKCkpO1xuICAgICAgICAgIGRlY2xhcmF0aW9uLnNldFByb3BlcnR5KHByb3AsIFN0cmluZyhjc3MpKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9IGVsc2UgaWYgKGJhc2UpIHZhbHVlID0gYmFzZSArIFwiOyBcIiArIHZhbHVlO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSBcImNsYXNzXCIgJiYgYmFzZSkge1xuICAgICAgdmFsdWUgPSB2YWx1ZSA/IGJhc2UgKyBcIiBcIiArIHZhbHVlIDogYmFzZTtcbiAgICB9XG5cbiAgICBpZiAoa2V5ID09PSBcImNoZWNrZWRcIiAmJiBlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCkgZWxlbWVudC5jaGVja2VkID0gdmFsdWUgIT0gbnVsbDtcbiAgICBpZiAoa2V5ID09PSBcInZhbHVlXCIpIHtcbiAgICAgIHNlbGVjdGVkID0gdmFsdWUgPz8gXCJcIjtcbiAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTElucHV0RWxlbWVudCB8fCBlbGVtZW50IGluc3RhbmNlb2YgSFRNTFRleHRBcmVhRWxlbWVudCkgY29udHJvbFZhbHVlKGVsZW1lbnQsIHNlbGVjdGVkKTtcbiAgICB9XG4gICAgY29uc3QgdGV4dCA9IHZhbHVlID09IG51bGwgPyBudWxsIDogU3RyaW5nKHZhbHVlKTtcbiAgICBpZiAoRWxlbWVudC5wcm90b3R5cGUuZ2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwga2V5KSAhPT0gdGV4dCkgc2V0KGVsZW1lbnQsIGtleSwgdGV4dCk7XG4gICAgaWYgKGtleSA9PT0gXCJ2YWx1ZVwiIHx8IGtleSA9PT0gXCJtdWx0aXBsZVwiKSB2YWx1ZUNoYW5nZWQoZWxlbWVudCwgb3duZXIpO1xuICB9XG5cbiAgcmV0dXJuICh2YWx1ZTogdW5rbm93bikgPT4ge1xuICAgIGlmICghYmFzZXMpIHJldHVybiB3cml0ZShuYW1lLCB2YWx1ZSwgc3R5bGUpO1xuICAgIGNvbnN0IGF0dHJzID0gdmFsdWUgJiYgdHlwZW9mIHZhbHVlID09PSBcIm9iamVjdFwiID8gdmFsdWUgOiB7fTtcbiAgICBmb3IgKGNvbnN0IFtrZXksIGJhc2VdIG9mIGJhc2VzKSB7XG4gICAgICBpZiAoIWRlc2NyaXB0b3IoYXR0cnMsIGtleSkpIHtcbiAgICAgICAgd3JpdGUoa2V5LCBiYXNlKTtcbiAgICAgICAgYmFzZXMuZGVsZXRlKGtleSk7XG4gICAgICAgIGlmIChrZXkgPT09IFwidmFsdWVcIiAmJiBiYXNlID09IG51bGwpIHtcbiAgICAgICAgICBzZWxlY3RlZCA9IG51bGw7XG4gICAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MVGV4dEFyZWFFbGVtZW50KSBlbGVtZW50LnZhbHVlID0gZWxlbWVudC5kZWZhdWx0VmFsdWU7XG4gICAgICAgICAgaWYgKGVsZW1lbnQgaW5zdGFuY2VvZiBIVE1MU2VsZWN0RWxlbWVudCkge1xuICAgICAgICAgICAgZWxlbWVudC5zZWxlY3RlZEluZGV4ID0gLTE7XG4gICAgICAgICAgICBmb3IgKGNvbnN0IG9wdGlvbiBvZiBBcnJheS5mcm9tKGVsZW1lbnQub3B0aW9ucykpIHtcbiAgICAgICAgICAgICAgaWYgKG9wdGlvbi5kZWZhdWx0U2VsZWN0ZWQgfHwgKCFlbGVtZW50Lm11bHRpcGxlICYmIGVsZW1lbnQuc2l6ZSA8PSAxICYmXG4gICAgICAgICAgICAgICAgICBlbGVtZW50LnNlbGVjdGVkSW5kZXggPCAwICYmICFvcHRpb24uZGlzYWJsZWQgJiYgIW9wdGlvbi5jbG9zZXN0KFwib3B0Z3JvdXBbZGlzYWJsZWRdXCIpKSkge1xuICAgICAgICAgICAgICAgIG9wdGlvbi5zZWxlY3RlZCA9IHRydWU7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgZm9yIChjb25zdCBba2V5LCBuZXh0XSBvZiBPYmplY3QuZW50cmllcyhhdHRycykpIHtcbiAgICAgIGlmICgvXm9uL2kudGVzdChrZXkpKSBjb250aW51ZTtcbiAgICAgIGlmICghYmFzZXMuaGFzKGtleSkpIGJhc2VzLnNldChrZXksIEVsZW1lbnQucHJvdG90eXBlLmdldEF0dHJpYnV0ZS5jYWxsKGVsZW1lbnQsIGtleSkpO1xuICAgICAgd3JpdGUoa2V5LCBuZXh0LCBiYXNlcy5nZXQoa2V5KSk7XG4gICAgfVxuICB9O1xufVxuIiwiaW1wb3J0IHsgdHlwZSBCb3VuZE5vZGUsIGJpbmRpbmdzRm9yLCBwYXJlbnROb2RlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSwgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5pbXBvcnQgeyBjbGVhciB9IGZyb20gXCIuL21vdW50XCI7XG5pbXBvcnQgeyB3ZWFrLCBoYW5kbGVFcnJvciB9IGZyb20gXCIuL2Vycm9yLWhhbmRsZXJcIjtcbmltcG9ydCB0eXBlIHsgUmV1c2VPd25lciB9IGZyb20gXCIuL2tleWVkXCI7XG5pbXBvcnQgdHlwZSB7IFNjb3BlIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IG5leHRUaWNrIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZVBhcnNlciB9IGZyb20gXCIuL3RlbXBsYXRlLXBhcnNlclwiO1xuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VDb21wb25lbnQoY2xzOiBDb21wb25lbnRDbGFzcykge1xuICByZXR1cm4gbmV3IFRlbXBsYXRlUGFyc2VyKCkucGFyc2UoKGNscyBhcyB0eXBlb2YgQ29tcG9uZW50KS50ZW1wbGF0ZSA/PyBcIlwiKTtcbn1cblxudHlwZSBFbnRyeSA9IENvbXBvbmVudFJlZ2lzdHJ5W3N0cmluZ107XG50eXBlIEZpbmlzaCA9IChjbHM6IENvbXBvbmVudENsYXNzIHwgdW5kZWZpbmVkLCBmYWlsdXJlOiB1bmtub3duLCBzaWxlbnQ6IGJvb2xlYW4pID0+IHZvaWQ7XG5jb25zdCBwZW5kaW5nID0gbmV3IFdlYWtNYXA8RW50cnksIEF0dGVtcHQ+KCk7XG5cbi8vIEEgaGFuZGxlciBjYW4gcmV3cml0ZSB0aGUgc2FtZSBsaXN0IGFmdGVyIGV2ZXJ5IHJlamVjdGlvbi4gQ291bnQgYXR0ZW1wdHNcbi8vIHJhdGhlciB0aGFuIGhvc3RzLCBpc29sYXRpbmcgZGlmZmVyZW50IGFwcHMgYW5kIGRpZmZlcmVudCBpbXBvcnRzLiBTdG9wXG4vLyBmZWVkaW5nIGEgbG9vcCBmb3IgdGhpcyB0dXJuIGJ1dCBrZWVwIGVhY2ggcm93IGVsaWdpYmxlIGZvciBhIGxhdGVyIHJldHJ5LlxuY29uc3QgZmFpbHVyZXMgPSBuZXcgV2Vha01hcDxFbnRyeSwgV2Vha01hcDxvYmplY3QsIFNldDxBdHRlbXB0Pj4+KCk7XG5mdW5jdGlvbiByZXBlYXRlZChlbnRyeTogRW50cnksIG93bmVyOiBvYmplY3QsIGF0dGVtcHQ6IEF0dGVtcHQpIHtcbiAgbGV0IGFwcHMgPSBmYWlsdXJlcy5nZXQoZW50cnkpO1xuICBpZiAoIWFwcHMpIHtcbiAgICBmYWlsdXJlcy5zZXQoZW50cnksIGFwcHMgPSBuZXcgV2Vha01hcCgpKTtcbiAgICBzZXRUaW1lb3V0KCgpID0+IGZhaWx1cmVzLmRlbGV0ZShlbnRyeSkpO1xuICB9XG4gIGxldCBhdHRlbXB0cyA9IGFwcHMuZ2V0KG93bmVyKTtcbiAgaWYgKCFhdHRlbXB0cykgYXBwcy5zZXQob3duZXIsIGF0dGVtcHRzID0gbmV3IFNldCgpKTtcbiAgcmV0dXJuIGF0dGVtcHRzLmFkZChhdHRlbXB0KS5zaXplID4gMTAwO1xufVxuXG4vLyBBIHBlbmRpbmcgaW1wb3J0IGJlbG9uZ3MgdG8gdGhlIHJlZ2lzdHJ5IGVudHJ5LiBEZXRhY2hlZCBob3N0cyB1bnN1YnNjcmliZVxuLy8gaW1tZWRpYXRlbHksIGV2ZW4gd2hlbiB0aGUgbG9hZGVyIG5ldmVyIHNldHRsZXMuXG5jbGFzcyBBdHRlbXB0IGV4dGVuZHMgTWFwPEZpbmlzaCwgVHJhbnNwaWxlcj4ge1xuICAvLyBPbmx5IGxpdmUgcmVnaXN0cnkgZW50cmllcyBvciBob3N0cyBrZWVwIHRoZSBzdWJzY3JpYmVyIG1hcCByZWFjaGFibGUuXG4gIC8vIEtlZXAgdGhlIHN1c3BlbmRlZCBmcmFtZSBzZXBhcmF0ZSBmcm9tIHRoZSBob3N0IGFuZCBpdHMgcmVuZGVyIGNsb3N1cmUuXG4gIHN0YXRpYyBhc3luYyBsb2FkKGVudHJ5OiBFbnRyeSkge1xuICAgIGxldCBjbHM6IENvbXBvbmVudENsYXNzLCBmYWlsdXJlOiB1bmtub3duO1xuICAgIC8vIFRoZSBwdWJsaWMgcmVnaXN0cnkgY2FuIGRyb3AgaXRzIGxhc3QgcmVmZXJlbmNlIHdoaWxlIHRoZSBpbXBvcnQgaXMgcGVuZGluZy5cbiAgICBjb25zdCByZWYgPSB3ZWFrKGVudHJ5KTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVxdWVzdCA9IChlbnRyeS5jb21wb25lbnQgYXMgKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz4pKCk7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHVuZGVmaW5lZDtcbiAgICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IHJlcXVlc3Q7XG4gICAgICBpZiAocmVmKSBlbnRyeSA9IHJlZi5kZXJlZigpO1xuICAgICAgaWYgKCFlbnRyeSkgcmV0dXJuO1xuICAgICAgZW50cnkubm9kZXMgPSBwYXJzZUNvbXBvbmVudChsb2FkZWQpO1xuICAgICAgZW50cnkuY29tcG9uZW50ID0gbG9hZGVkO1xuICAgICAgZGVsZXRlIGVudHJ5Lmxhenk7XG4gICAgICBjbHMgPSBsb2FkZWQ7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChyZWYpIGVudHJ5ID0gcmVmLmRlcmVmKCk7XG4gICAgICBpZiAoIWVudHJ5KSByZXR1cm47XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIHRocm93IG11c3Qgc3RpbGwgbGV0IHRoZSBwYXJlbnQgZmluaXNoIG1vdW50aW5nIGZpcnN0LlxuICAgICAgYXdhaXQgdW5kZWZpbmVkO1xuICAgICAgZmFpbHVyZSA9IGVycm9yO1xuICAgIH1cbiAgICAvLyBBIGhhbmRsZXIgY2FuIG5vdyBzdGFydCBhIG5ldyBhdHRlbXB0IHdpdGggYSBmcmVzaCBzZXQgb2YgaG9zdHMuXG4gICAgY29uc3QgaG9zdHMgPSBwZW5kaW5nLmdldChlbnRyeSk7XG4gICAgcGVuZGluZy5kZWxldGUoZW50cnkpO1xuICAgIGZvciAoY29uc3QgW2ZpbmlzaCwgb3duZXJdIG9mIGhvc3RzKSBmaW5pc2goY2xzLCBmYWlsdXJlLCAhY2xzICYmIHJlcGVhdGVkKGVudHJ5LCBvd25lciwgaG9zdHMpKTtcbiAgICBob3N0cy5jbGVhcigpO1xuICB9XG59XG5cbi8vIEEgZmFsbGJhY2sgYW5kIGl0cyByZXBsYWNlbWVudCBzaGFyZSBvbmUgaG9zdCwgYnV0IG9ubHkgdGhlIHJlc29sdmVkXG4vLyBjb21wb25lbnQgY2FuIGludmFsaWRhdGUgdGhlIG93bmluZyByb3cgb24gYSBmYWlsZWQgbW91bnQuXG5leHBvcnQgZnVuY3Rpb24gbW91bnRMYXp5KFxuICBvd25lcjogVHJhbnNwaWxlciwgZWxlbWVudDogSFRNTEVsZW1lbnQgJiBCb3VuZE5vZGUsIGVudHJ5OiBFbnRyeSwgc2NvcGU6IFNjb3BlLFxuICBicmFuY2g6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsXG4gIHJlbmRlcjogKGNsczogQ29tcG9uZW50Q2xhc3MsIGZhbGxiYWNrOiBib29sZWFuLCBhdHRhY2hlZDogKCkgPT4gYm9vbGVhbikgPT4gdm9pZFxuKSB7XG4gIGNvbnN0IGF0dGFjaGVkID0gKCkgPT4ge1xuICAgIGlmIChiaW5kaW5nc0ZvcihlbGVtZW50KS4ka2FzcGVyRWZmZWN0cyAhPT0gbnVsbCAmJiBwYXJlbnROb2RlKGVsZW1lbnQpKSByZXR1cm4gdHJ1ZTtcbiAgICBkZXN0cm95Tm9kZShlbGVtZW50KTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH07XG4gIGlmIChlbnRyeS5mYWxsYmFjaykgcmVuZGVyKGVudHJ5LmZhbGxiYWNrLCB0cnVlLCBhdHRhY2hlZCk7XG4gIGlmICghYXR0YWNoZWQoKSkgcmV0dXJuO1xuXG4gIC8vIEEgcXVldWVkIHN0cnVjdHVyYWwgdXBkYXRlIGNhbiByZXRpcmUgdGhpcyBob3N0IG9yIHJlcGxhY2UgaXRzIGFyZ3VtZW50cy5cbiAgY29uc3QgZmluaXNoOiBGaW5pc2ggPSAoY2xzLCBlcnJvciwgc2lsZW50KSA9PiB7XG4gICAgaWYgKCFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgY29uc3QgYmxvY2tlciA9IGJyYW5jaD8uYm91bmRhcnkuYmxvY2tlcjtcbiAgICBpZiAoYmxvY2tlcikge1xuICAgICAgLy8gSm9pbiBhIHJldHJ5IGFscmVhZHkgcXVldWVkIGJ5IGFub3RoZXIgaG9zdC4gT25jZSB0aGUgbG9vcCBsaW1pdFxuICAgICAgLy8gdHJpcHMsIHdhaXQgZm9yIHRoYXQgdXBkYXRlIHRvIGZpbmlzaCBiZWZvcmUgYWxsb3dpbmcgYSBuZXcgcmV0cnkuXG4gICAgICBpZiAoIWNscyAmJiAhc2lsZW50KSBicmFuY2guZmFpbGVkID0gdHJ1ZTtcbiAgICAgIGlmICghYmxvY2tlci5kaXNwb3NlZCkgbmV4dFRpY2soKCkgPT4gZmluaXNoKGNscywgZXJyb3IsIHNpbGVudCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoY2xzKSB7XG4gICAgICB0cnkge1xuICAgICAgICBpZiAoIWNsZWFyKG93bmVyLCBlbGVtZW50LCB1bmRlZmluZWQsIHRydWUpIHx8ICFhdHRhY2hlZCgpKSByZXR1cm47XG4gICAgICAgIHJlbmRlcihjbHMsIGZhbHNlLCBhdHRhY2hlZCk7XG4gICAgICAgIGF0dGFjaGVkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH0gY2F0Y2ggKGNhdXNlKSB7XG4gICAgICAgIHJlbW92ZU5vZGUoZWxlbWVudCk7XG4gICAgICAgIGVycm9yID0gY2F1c2U7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChicmFuY2gpIGJyYW5jaC5mYWlsZWQgPSB0cnVlO1xuICAgIGlmICghc2lsZW50KSBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgfTtcbiAgY29uc3QgY3VycmVudCA9IHBlbmRpbmcuZ2V0KGVudHJ5KTtcbiAgY29uc3QgaG9zdHMgPSBjdXJyZW50ID8/IG5ldyBBdHRlbXB0KCk7XG4gIGhvc3RzLnNldChmaW5pc2gsIG93bmVyKTtcbiAgaWYgKCFjdXJyZW50KSB7XG4gICAgcGVuZGluZy5zZXQoZW50cnksIGhvc3RzKTtcbiAgICB2b2lkIEF0dGVtcHQubG9hZChlbnRyeSk7XG4gIH1cbiAgdHJhY2tFZmZlY3QoZWxlbWVudCwgaG9zdHMuZGVsZXRlLmJpbmQoaG9zdHMsIGZpbmlzaCkpO1xufVxuIiwiaW1wb3J0IHR5cGUgeyBDb21wb25lbnQgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IHN5bmNNb3VudCwgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBpc1F1ZXVlZCB9IGZyb20gXCIuL3NpZ25hbFwiO1xuaW1wb3J0IHsgZGV0YWNoLCBkZXN0cm95Tm9kZXMsIG5leHRTaWJsaW5nLCB0cmFja0VmZmVjdCwgdHlwZSBCaW5kaW5nLCB0eXBlIEJvdW5kTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcblxuLy8gU3RydWN0dXJhbCBkaXJlY3RpdmVzIHJlbmRlciBpbnRvIGEgcmFuZ2UgYmV0d2VlbiBjb21tZW50cywgd2hpbGVcbi8vIG9yZGluYXJ5IGNoaWxkcmVuIHJlbmRlciBpbnRvIGEgRE9NIG5vZGUuXG5leHBvcnQgdHlwZSBSZW5kZXJQYXJlbnQgPSBOb2RlIHwgQm91bmRhcnk7XG5cbi8vIE5hbWVkIGNvbnRyb2xzIGNhbiBzaGFkb3cgYXBwZW5kQ2hpbGQgYW5kIGluc2VydEJlZm9yZSBvbiBhIGZvcm0uXG5leHBvcnQgZnVuY3Rpb24gYXBwZW5kKHBhcmVudDogUmVuZGVyUGFyZW50LCBub2RlOiBOb2RlKSB7XG4gIGNvbnN0IGJvdW5kYXJ5ID0gcGFyZW50IGluc3RhbmNlb2YgQm91bmRhcnk7XG4gIGNvbnN0IHRhcmdldCA9IGJvdW5kYXJ5ID8gcGFyZW50LnBhcmVudCA6IHBhcmVudDtcbiAgaWYgKHRhcmdldCkgTm9kZS5wcm90b3R5cGUuaW5zZXJ0QmVmb3JlLmNhbGwodGFyZ2V0LCBub2RlLCBib3VuZGFyeSA/IHBhcmVudC5lbmQgOiBudWxsKTtcbn1cblxuZXhwb3J0IGNsYXNzIEJvdW5kYXJ5IHtcbiAgcmVhZG9ubHkgc3RhcnQ6IENvbW1lbnQgJiBCb3VuZE5vZGU7XG4gIHByaXZhdGUgcmVmcmVzaD86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUgY2xlYXJpbmcgPSBmYWxzZTtcbiAgcmVhZG9ubHkgZW5kOiBDb21tZW50O1xuXG4gIGdldCBkaXNwb3NlZCgpIHsgcmV0dXJuIHRoaXMuc3RhcnQuJGthc3BlckVmZmVjdHMgPT09IG51bGw7IH1cblxuICAvLyBBIGNoaWxkIG1vdW50IGNhbiB0ZWFyIGRvd24gdGhlIGVudGlyZSByYW5nZSBiZWZvcmUgc2V0dXAgcmV0dXJucy5cbiAgLy8gVXNlIHRoZSBtYXJrZXIncyBub3JtYWwgYmluZGluZyBsaXN0IGZvciBib3RoIHJlZnJlc2ggYW5kIGRpc3Bvc2FsLlxuICB0cmFjayhzdG9wOiBCaW5kaW5nKSB7XG4gICAgaWYgKHRoaXMuZGlzcG9zZWQpIHJldHVybiBzdG9wKCk7XG4gICAgdGhpcy5zdGFydC4ka2FzcGVyRW5kID0gdGhpcy5lbmQ7XG4gICAgdGhpcy5yZWZyZXNoID0gc3RvcC5ydW47XG4gICAgdHJhY2tFZmZlY3QodGhpcy5zdGFydCwgc3RvcCk7XG4gIH1cblxuICAvLyBBIHN0cnVjdHVyYWwgdXBkYXRlIG1heSBzdGlsbCBiZSBpbiB0aGUgc2lnbmFsIHF1ZXVlIChpbmNsdWRpbmcgYW5cbiAgLy8gZWFybGllciB3cml0ZSBpbiB0aGUgc2FtZSBiYXRjaCkgb3Igd2FpdGluZyBmb3IgaXRzIERPTSBjb21taXQuXG4gIGdldCBibG9ja2VyKCk6IEJvdW5kYXJ5IHwgdW5kZWZpbmVkIHtcbiAgICAvLyBDaGlsZCBtb3VudCBob29rcyBuZWVkIGEgY29tcGxldGUgZmlyc3QgcmVuZGVyLCBldmVuIGlmIGFuIG91dGVyXG4gICAgLy8gdXBkYXRlIGlzIGFscmVhZHkgd2FpdGluZyB0byByZXBsYWNlIGl0LlxuICAgIGlmICh0aGlzLmRpc3Bvc2VkIHx8IHRoaXMuY2xlYXJpbmcpIHJldHVybiB0aGlzO1xuICAgIGlmIChzeW5jTW91bnQpIHJldHVybjtcbiAgICBpZiAoaXNQZW5kaW5nKHRoaXMub3duZXIsIHRoaXMpIHx8IGlzUXVldWVkKHRoaXMucmVmcmVzaCkpIHJldHVybiB0aGlzO1xuICAgIHJldHVybiB0aGlzLm91dGVyPy5ibG9ja2VyO1xuICB9XG5cbiAgY29uc3RydWN0b3IocGFyZW50OiBSZW5kZXJQYXJlbnQsIGxhYmVsOiBzdHJpbmcgPSBcImJvdW5kYXJ5XCIsIHJlYWRvbmx5IG91dGVyPzogQm91bmRhcnksIHJlYWRvbmx5IG93bmVyPzogQ29tcG9uZW50KSB7XG4gICAgdGhpcy5zdGFydCA9IGRvY3VtZW50LmNyZWF0ZUNvbW1lbnQoYCR7bGFiZWx9LXN0YXJ0YCk7XG4gICAgdGhpcy5lbmQgPSBkb2N1bWVudC5jcmVhdGVDb21tZW50KGAke2xhYmVsfS1lbmRgKTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLnN0YXJ0KTtcbiAgICBhcHBlbmQocGFyZW50LCB0aGlzLmVuZCk7XG4gIH1cblxuICAvLyBIb29rcyBtYXkgd3JpdGUgc2lnbmFscyByZWFkIGJ5IHRoZSBzdWJ0cmVlIGJlaW5nIHJlbW92ZWQuIEtleWVkXG4gIC8vIHJvd3MgdGhhdCBzdXJ2aXZlIHdpbGwgYmUgcmVmcmVzaGVkIGFmdGVyIHRoZSByZW1vdmFsIHBhc3MuXG4gIHJlbW92aW5nKHJlbW92ZTogKCkgPT4gdm9pZCkge1xuICAgIHRoaXMuY2xlYXJpbmcgPSB0cnVlO1xuICAgIHRyeSB7IHJlbW92ZSgpOyB9IGZpbmFsbHkgeyB0aGlzLmNsZWFyaW5nID0gZmFsc2U7IH1cbiAgfVxuXG4gIHB1YmxpYyBjbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLnJlbW92aW5nKCgpID0+IHtcbiAgICAgIC8vIEEgZGlzY29ubmVjdGVkQ2FsbGJhY2sgY2FuIHJlaW5zZXJ0IGl0c2VsZiBiZWZvcmUgdGhlIHNhbWUgbWFya2VyLlxuICAgICAgY29uc3Qgbm9kZXMgPSB0aGlzLm5vZGVzKCk7XG4gICAgICBjb25zdCBwYXJlbnQgPSB0aGlzLnBhcmVudDtcbiAgICAgIGRlc3Ryb3lOb2Rlcyhub2Rlcyk7XG4gICAgICBmb3IgKGNvbnN0IGNoaWxkIG9mIG5vZGVzKSBkZXRhY2goY2hpbGQsIHBhcmVudCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbm9kZXMoKTogTm9kZVtdIHtcbiAgICBjb25zdCByZXN1bHQ6IE5vZGVbXSA9IFtdO1xuICAgIGxldCBjdXJyZW50ID0gdGhpcy5zdGFydC5uZXh0U2libGluZztcbiAgICB3aGlsZSAoY3VycmVudCAmJiBjdXJyZW50ICE9PSB0aGlzLmVuZCkge1xuICAgICAgcmVzdWx0LnB1c2goY3VycmVudCk7XG4gICAgICBjdXJyZW50ID0gbmV4dFNpYmxpbmcoY3VycmVudCk7XG4gICAgfVxuICAgIHJldHVybiByZXN1bHQ7XG4gIH1cblxuICBwdWJsaWMgZ2V0IHBhcmVudCgpOiBOb2RlIHwgbnVsbCB7XG4gICAgcmV0dXJuIHRoaXMuc3RhcnQucGFyZW50Tm9kZTtcbiAgfVxufVxuIiwiaW1wb3J0IHsgc3luY01vdW50IH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgeyBCb3VuZGFyeSB9IGZyb20gXCIuL2JvdW5kYXJ5XCI7XG5pbXBvcnQgeyBuZXh0U2libGluZywgcGFyZW50Tm9kZSwgcGFyZW50TWV0aG9kcywgcmVtb3ZlTm9kZSwgcmVmcmVzaE5vZGUsIHJlZnJlc2hDaGlsZHJlbiB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB0eXBlIHsgU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuXG50eXBlIFJvd0JpbmRpbmcgPSB7IHJ1bjogKCkgPT4gdm9pZDsgbmV4dEluUm93PzogUm93QmluZGluZyB9O1xuXG4vLyBUaGUgbmVhcmVzdCByZXVzYWJsZSByb3cgb3IgY29uZGl0aW9uYWwgb3ducyByZXRyaWVzIG9mIGxhenkgZGVzY2VuZGFudHMuXG5leHBvcnQgdHlwZSBSZXVzZU93bmVyID0ge1xuICBib3VuZGFyeTogQm91bmRhcnk7XG4gIGZhaWxlZD86IGJvb2xlYW47XG4gIC8vIG51bGwgc3RhcnRzIGFuIGVtcHR5IGxpc3QuIEFuIGFic2VudCBsaXN0IHVzZXMgdGhlIGxpdmUgRE9NLlxuICBmaXJzdD86IFJvd0JpbmRpbmcgfCBudWxsO1xuICBsYXN0PzogUm93QmluZGluZztcbn07XG5leHBvcnQgdHlwZSBSb3cgPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IGNvbnRlbnQ6IE5vZGUgfCBCb3VuZGFyeSB9O1xuXG4vLyBQbGFpbiByb3dzIGhhdmUgYSBmaXhlZCBiaW5kaW5nIG9yZGVyLiBMaW5rIHRoZSBleGlzdGluZyBkaXNwb3NlcnMgaW5cbi8vIHRoYXQgb3JkZXIgc28gYSByZWZyZXNoIG5lZWRzIG5laXRoZXIgYSBET00gd2FsayBub3IgYW5vdGhlciBhcnJheS5cbmV4cG9ydCBmdW5jdGlvbiB0cmFja1Jvd0JpbmRpbmcob3duZXI6IFJldXNlT3duZXIgfCB1bmRlZmluZWQsIHN0b3A6IFJvd0JpbmRpbmcpIHtcbiAgaWYgKG93bmVyPy5maXJzdCA9PT0gdW5kZWZpbmVkKSByZXR1cm47XG4gIGlmIChvd25lci5sYXN0KSBvd25lci5sYXN0Lm5leHRJblJvdyA9IHN0b3A7XG4gIGVsc2Ugb3duZXIuZmlyc3QgPSBzdG9wO1xuICBvd25lci5sYXN0ID0gc3RvcDtcbn1cblxuLy8gTmVzdGVkIHN0cnVjdHVyZXMgYW5kIGNvbXBvbmVudHMgb3duIHRoZWlyIG93biByZWZyZXNoIG9yZGVyIGFuZCBsaWZldGltZS5cbmV4cG9ydCBmdW5jdGlvbiB1c2VET01SZWZyZXNoKG93bmVyPzogUmV1c2VPd25lcikge1xuICBpZiAob3duZXIpIG93bmVyLmZpcnN0ID0gb3duZXIubGFzdCA9IHVuZGVmaW5lZDtcbn1cblxuLy8gTmF0aXZlIG1vdmVzIHByZXNlcnZlIGxpdmUgaW5wdXQgZm9jdXMgYW5kIGlmcmFtZSBzdGF0ZSBvbiByZW9yZGVyLlxuZnVuY3Rpb24gbW92ZShwYXJlbnQ6IE5vZGUsIG5vZGU6IE5vZGUsIGJlZm9yZTogTm9kZSkge1xuICBjb25zdCBtb3ZlQmVmb3JlID0gcGFyZW50TWV0aG9kcyhwYXJlbnQpLm1vdmVCZWZvcmU7XG4gIGlmIChwYXJlbnROb2RlKG5vZGUpID09PSBwYXJlbnQgJiYgdHlwZW9mIG1vdmVCZWZvcmUgPT09IFwiZnVuY3Rpb25cIikge1xuICAgIG1vdmVCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gIH0gZWxzZSBOb2RlLnByb3RvdHlwZS5pbnNlcnRCZWZvcmUuY2FsbChwYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG59XG5cbmZ1bmN0aW9uIHJlbW92ZShjb250ZW50OiBSb3dbXCJjb250ZW50XCJdKSB7XG4gIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHtcbiAgICBjb250ZW50LmNsZWFyKCk7XG4gICAgY29udGVudC5zdGFydC5yZW1vdmUoKTtcbiAgICBjb250ZW50LmVuZC5yZW1vdmUoKTtcbiAgfSBlbHNlIHJlbW92ZU5vZGUoY29udGVudCk7XG59XG5cbi8vIEEgbm9ybWFsIHJvdyBvd25zIG9uZSBub2RlLiBXcmFwcGVybGVzcyByb3dzIG93biBhIHJhbmdlLCBpbmNsdWRpbmcgYW55XG4vLyBtYXJrZXJzIGFkZGVkIGJ5IG5lc3RlZCBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZXMgYWZ0ZXIgdGhlIGluaXRpYWwgcmVuZGVyLlxuZXhwb3J0IGZ1bmN0aW9uIHJlY29uY2lsZShcbiAgYm91bmRhcnk6IEJvdW5kYXJ5LFxuICBtb3VudGVkOiBNYXA8dW5rbm93biwgUm93PixcbiAgcGVuZGluZzogTWFwPHVua25vd24sIFNjb3BlPixcbiAgZ3JvdXBlZDogYm9vbGVhbixcbiAgcmVuZGVyOiAoc2NvcGU6IFNjb3BlLCBwYXJlbnQ6IEJvdW5kYXJ5LCByb3c6IFJvdykgPT4gTm9kZVxuKSB7XG4gIGJvdW5kYXJ5LnJlbW92aW5nKCgpID0+IHtcbiAgICBmb3IgKGNvbnN0IFtrZXksIHJvd10gb2YgbW91bnRlZCkge1xuICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAvLyBBIHJlamVjdGVkIGxhenkgbW91bnQgY2FuIHJlbW92ZSBhIGhvc3QgYmV0d2VlbiBsaXN0IHVwZGF0ZXMuXG4gICAgICBpZiAocm93LmZhaWxlZCB8fCAhcGVuZGluZy5oYXMoa2V5KSB8fCAoIShyb3cuY29udGVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5KSAmJiAhcGFyZW50Tm9kZShyb3cuY29udGVudCkpKSB7XG4gICAgICAgIG1vdW50ZWQuZGVsZXRlKGtleSk7XG4gICAgICAgIHJlbW92ZShyb3cuY29udGVudCk7XG4gICAgICB9XG4gICAgfVxuICB9KTtcblxuICBsZXQgZmFpbHVyZTogeyBlcnJvcjogdW5rbm93biB9IHwgdW5kZWZpbmVkO1xuICBsZXQgY3Vyc29yOiBOb2RlID0gYm91bmRhcnkuc3RhcnQ7XG4gIGZvciAoY29uc3QgW2tleSwgc2NvcGVdIG9mIHBlbmRpbmcpIHtcbiAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICBsZXQgcm93ID0gbW91bnRlZC5nZXQoa2V5KTtcbiAgICBjb25zdCByZXVzZWQgPSAhIXJvdztcbiAgICBpZiAocm93KSB7XG4gICAgICBPYmplY3QuYXNzaWduKHJvdy5zY29wZS52YWx1ZXMsIHNjb3BlLnZhbHVlcyk7XG4gICAgICBjb25zdCBjb250ZW50ID0gcm93LmNvbnRlbnQ7XG4gICAgICBpZiAocm93LmZpcnN0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgZm9yIChsZXQgc3RvcCA9IHJvdy5maXJzdDsgc3RvcDsgc3RvcCA9IHN0b3AubmV4dEluUm93KSBzdG9wLnJ1bigpO1xuICAgICAgfSBlbHNlIGlmIChjb250ZW50IGluc3RhbmNlb2YgQm91bmRhcnkpIHJlZnJlc2hDaGlsZHJlbihjb250ZW50LnN0YXJ0Lm5leHRTaWJsaW5nLCBjb250ZW50LmVuZCk7XG4gICAgICBlbHNlIHJlZnJlc2hOb2RlKGNvbnRlbnQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSBncm91cGVkID8gbmV3IEJvdW5kYXJ5KGJvdW5kYXJ5LCBcInJvd1wiKSA6IGJvdW5kYXJ5O1xuICAgICAgdHJ5IHtcbiAgICAgICAgcm93ID0geyBzY29wZTogc2NvcGUsIGNvbnRlbnQ6IHRhcmdldCwgYm91bmRhcnk6IGJvdW5kYXJ5LCBmaXJzdDogZ3JvdXBlZCA/IHVuZGVmaW5lZCA6IG51bGwsIGxhc3Q6IHVuZGVmaW5lZCB9O1xuICAgICAgICBjb25zdCBub2RlID0gcmVuZGVyKHNjb3BlLCB0YXJnZXQsIHJvdyk7XG4gICAgICAgIGlmICghZ3JvdXBlZCkgcm93LmNvbnRlbnQgPSBub2RlO1xuICAgICAgICBtb3VudGVkLnNldChrZXksIHJvdyk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoZ3JvdXBlZCkgcmVtb3ZlKHRhcmdldCk7XG4gICAgICAgIGlmIChzeW5jTW91bnQpIHRocm93IGVycm9yO1xuICAgICAgICAvLyBBIGZhaWxlZCByZXRyeSBtdXN0IG5vdCBzdHJhbmQgbGF0ZXIgcm93cyB3aXRoIHN0YWxlIHNjb3Blcy5cbiAgICAgICAgZmFpbHVyZSA/Pz0geyBlcnJvcjogZXJyb3IgfTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChib3VuZGFyeS5kaXNwb3NlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY29udGVudCA9IHJvdy5jb250ZW50O1xuICAgIGNvbnN0IGJlZm9yZSA9IG5leHRTaWJsaW5nKGN1cnNvcik7XG4gICAgaWYgKGNvbnRlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSkge1xuICAgICAgaWYgKGJlZm9yZSAhPT0gY29udGVudC5zdGFydCkge1xuICAgICAgICBmb3IgKGNvbnN0IG5vZGUgb2YgW2NvbnRlbnQuc3RhcnQsIC4uLmNvbnRlbnQubm9kZXMoKSwgY29udGVudC5lbmRdKSB7XG4gICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgICAgbW92ZShib3VuZGFyeS5wYXJlbnQsIG5vZGUsIGJlZm9yZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGN1cnNvciA9IGNvbnRlbnQuZW5kO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBPbmUgZGlzcGxhY2VkIHJvdyBtYXkgcHJlY2VkZSBhbiBvdGhlcndpc2UgY29ycmVjdGx5IG9yZGVyZWQgcnVuLlxuICAgICAgLy8gTGVhdmUgdGhlIHJ1biBpbiBwbGFjZSBhbmQgbW92ZSB0aGF0IHJvdyB3aGVuIGl0cyBrZXkgaXMgdmlzaXRlZC5cbiAgICAgIC8vIE5ldyByb3dzIG11c3Qgc3RpbGwgYmUgaW5zZXJ0ZWQgYmVmb3JlIHN0YWJsZSBzaWJsaW5ncy5cbiAgICAgIGlmIChiZWZvcmUgIT09IGNvbnRlbnQgJiYgIShyZXVzZWQgJiYgYmVmb3JlICYmIGJlZm9yZSAhPT0gYm91bmRhcnkuZW5kICYmIG5leHRTaWJsaW5nKGJlZm9yZSkgPT09IGNvbnRlbnQpKSB7XG4gICAgICAgIG1vdmUoYm91bmRhcnkucGFyZW50LCBjb250ZW50LCBiZWZvcmUpO1xuICAgICAgfVxuICAgICAgY3Vyc29yID0gY29udGVudDtcbiAgICB9XG4gIH1cbiAgaWYgKGZhaWx1cmUpIHRocm93IGZhaWx1cmUuZXJyb3I7XG59XG4iLCJpbXBvcnQgdHlwZSB7IENvbXBvbmVudCB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHR5cGUgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB0eXBlIHsgVHJhbnNwaWxlciB9IGZyb20gXCIuL3RyYW5zcGlsZXJcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlIH0gZnJvbSBcIi4vdHlwZXMvbm9kZXNcIjtcbmltcG9ydCB7IENhbGxiYWNrU2NvcGUgfSBmcm9tIFwiLi9zY29wZVwiO1xuaW1wb3J0IHsgYmluZGluZ0Vycm9yIH0gZnJvbSBcIi4vZGlhZ25vc3RpY3NcIjtcbmltcG9ydCB7IGhhbmRsZUVycm9yLCBvYnNlcnZlUmVzdWx0IH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuaW1wb3J0IHsgdHJhY2tFZmZlY3QgfSBmcm9tIFwiLi9kb20tbGlmZWN5Y2xlXCI7XG5cbi8vIExpdGVyYWwga2V5IG1hdGNoaW5nIGFscmVhZHkgY292ZXJzIGFsaWFzZXMgc3VjaCBhcyBVcCBhbmQgRXNjLlxuY29uc3QgS0VZX01BUDogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgRXNjYXBlOiBcImVzY1wiLCBFc2M6IFwiZXNjYXBlXCIsIFwiIFwiOiBcInNwYWNlXCIsIFNwYWNlYmFyOiBcInNwYWNlXCIsXG4gIEFycm93VXA6IFwidXBcIiwgQXJyb3dEb3duOiBcImRvd25cIiwgQXJyb3dMZWZ0OiBcImxlZnRcIiwgQXJyb3dSaWdodDogXCJyaWdodFwiLFxuICBEZWxldGU6IFwiZGVsXCIsIERlbDogXCJkZWxldGVcIiwgSW5zZXJ0OiBcImluc1wiLFxuICBcIi5cIjogXCJkb3RcIiwgXCIsXCI6IFwiY29tbWFcIiwgXCIvXCI6IFwic2xhc2hcIiwgXCJcXFxcXCI6IFwiYmFja3NsYXNoXCIsXG4gIFwiK1wiOiBcInBsdXNcIiwgXCItXCI6IFwibWludXNcIiwgXCI9XCI6IFwiZXF1YWxcIixcbn07XG5cbmNvbnN0IHN5c3RlbSA9IFtcImN0cmxcIiwgXCJzaGlmdFwiLCBcImFsdFwiLCBcIm1ldGFcIl0gYXMgY29uc3Q7XG5cbi8vIFBhcnNlIG1vZGlmaWVycyBvbmNlIHBlciB0ZW1wbGF0ZSBhdHRyaWJ1dGUuIE9ubHkgdGhlIHJldHVybmVkIGxpc3RlbmVyXG4vLyBpbnN0YWxsZXIgcmVjZWl2ZXMgYSBjb25jcmV0ZSBub2RlLCBpdHMgc2NvcGUgYW5kIHJlbmRlcmluZyBjb250ZXh0LlxuZXhwb3J0IGZ1bmN0aW9uIGV2ZW50QmluZGluZyhhdHRyOiBBdHRyaWJ1dGUpIHtcbiAgY29uc3QgW25hbWUsIC4uLmZsYWdzXSA9IGF0dHIubmFtZS5zbGljZSg0KS5zcGxpdChcIi5cIik7XG4gIC8vIENvbnN1bWUga25vd24gZmxhZ3MsIGxlYXZpbmcganVzdCB0aGUgYWNjZXB0ZWQga2V5IG5hbWVzLlxuICBjb25zdCBrZXlzID0gbmV3IFNldChmbGFncy5tYXAobSA9PiBtLnRvTG93ZXJDYXNlKCkpKTtcbiAgY29uc3QgY2FwdHVyZSA9IGtleXMuZGVsZXRlKFwiY2FwdHVyZVwiKTtcbiAgY29uc3Qgb25jZSA9IGtleXMuZGVsZXRlKFwib25jZVwiKTtcbiAgY29uc3QgcHJldmVudCA9IGtleXMuZGVsZXRlKFwicHJldmVudFwiKTtcbiAgY29uc3Qgc3RvcCA9IGtleXMuZGVsZXRlKFwic3RvcFwiKTtcbiAgY29uc3QgcGFzc2l2ZSA9IGtleXMuZGVsZXRlKFwicGFzc2l2ZVwiKTtcbiAgY29uc3QgcmVxdWlyZWQgPSBzeXN0ZW0uZmlsdGVyKG0gPT4ga2V5cy5kZWxldGUobSkpLm1hcChtID0+IGAke219S2V5YCBhcyBjb25zdCk7XG5cbiAgcmV0dXJuIChlbGVtZW50OiBOb2RlLCBpbnRlcnByZXRlcjogVGVtcGxhdGVJbnRlcnByZXRlciwgcmVuZGVyZXI6IFRyYW5zcGlsZXIpID0+IHtcbiAgICBjb25zdCBvd25lciA9IGludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGluc3RhbmNlID0gb3duZXIuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgIGNvbnN0IHJlbW92ZSA9ICgpID0+IE5vZGUucHJvdG90eXBlLnJlbW92ZUV2ZW50TGlzdGVuZXIuY2FsbChlbGVtZW50LCBuYW1lLCBsaXN0ZW5lciwgY2FwdHVyZSk7XG5cbiAgICBmdW5jdGlvbiBsaXN0ZW5lcihldmVudDogRXZlbnQgJiBQYXJ0aWFsPEtleWJvYXJkRXZlbnQ+KSB7XG4gICAgICBpZiAoa2V5cy5zaXplICYmICFrZXlzLmhhcyhldmVudC5rZXk/LnRvTG93ZXJDYXNlKCkpICYmICFrZXlzLmhhcyhLRVlfTUFQW2V2ZW50LmtleV0pKSByZXR1cm47XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiByZXF1aXJlZCkgaWYgKCFldmVudFtrZXldKSByZXR1cm47XG5cbiAgICAgIC8vIE5hdGl2ZSBvbmNlIHdvdWxkIGNvbnN1bWUgdGhlIGxpc3RlbmVyIG9uIHRoZSBmaXJzdCB1bm1hdGNoZWQga2V5LlxuICAgICAgLy8gUmVtb3ZlIGJlZm9yZSBkaXNwYXRjaCBzbyBhIHN5bmNocm9ub3VzIG5lc3RlZCBldmVudCBjYW5ub3QgcmUtZW50ZXIuXG4gICAgICBpZiAob25jZSkgcmVtb3ZlKCk7XG4gICAgICBpZiAocHJldmVudCkgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGlmIChzdG9wKSBldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGNvbnN0IGxpc3RlbmVyU2NvcGUgPSBuZXcgQ2FsbGJhY2tTY29wZShvd25lcik7XG4gICAgICBsaXN0ZW5lclNjb3BlLnZhbHVlcy4kZXZlbnQgPSBldmVudDtcbiAgICAgIGNvbnN0IHJlcG9ydCA9IHJlcG9ydEV2ZW50LmJpbmQobnVsbCwgcmVuZGVyZXIsIGluc3RhbmNlLCBhdHRyKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGludGVycHJldGVyLmV4ZWN1dGUoYXR0ci52YWx1ZSwgbGlzdGVuZXJTY29wZSwgdW5kZWZpbmVkLCByZXN1bHQgPT4gb2JzZXJ2ZVJlc3VsdChyZXN1bHQsIGluc3RhbmNlLCByZXBvcnQpKTtcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIHJlcG9ydChlcnJvcik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgZWxlbWVudC5hZGRFdmVudExpc3RlbmVyKG5hbWUsIGxpc3RlbmVyLCB7XG4gICAgICBjYXB0dXJlOiBjYXB0dXJlLFxuICAgICAgcGFzc2l2ZTogcGFzc2l2ZSxcbiAgICAgIHNpZ25hbDogaW5zdGFuY2U/LiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbCxcbiAgICB9KTtcbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCByZW1vdmUpO1xuICB9O1xufVxuXG4vLyBCaW5kIG9ubHkgdGhlIGRpYWdub3N0aWMgY29udGV4dC4gQW4gaW5saW5lZCBjbG9zdXJlIGNhbiBrZWVwIHRoZVxuLy8gbGlzdGVuZXIgKGluY2x1ZGluZyBhIHJlbW92ZWQgcm93IGFuZCBpdHMgRE9NIG5vZGUpIHVudGlsIHNldHRsZW1lbnQuXG5mdW5jdGlvbiByZXBvcnRFdmVudChyZW5kZXJlcjogVHJhbnNwaWxlciwgaW5zdGFuY2U6IENvbXBvbmVudCwgYXR0cjogQXR0cmlidXRlLCBlcnJvcjogdW5rbm93bikge1xuICBoYW5kbGVFcnJvcihiaW5kaW5nRXJyb3IoZXJyb3IsIGluc3RhbmNlLCBhdHRyLCByZW5kZXJlci5tb2RlKSwgXCJldmVudFwiLCBpbnN0YW5jZSk7XG59XG4iLCJpbXBvcnQgdHlwZSB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBldmVudEJpbmRpbmcgfSBmcm9tIFwiLi9ldmVudHNcIjtcbmltcG9ydCB0eXBlIHsgQXR0cmlidXRlLCBFbGVtZW50LCBLTm9kZSB9IGZyb20gXCIuL3R5cGVzL25vZGVzXCI7XG5cbmNvbnN0IHN0cnVjdHVyYWwgPSBbXCJAaWZcIiwgXCJAZWxzZWlmXCIsIFwiQGVsc2VcIiwgXCJAZWFjaFwiXTtcbmNvbnN0IHJlc2VydmVkID0gW1wiQGxldFwiLCBcIkBrZXlcIiwgXCJAcmVmXCIsIFwiQGJpbmRcIiwgXCJAc2xvdFwiXTtcblxuY2xhc3MgQmluZGluZ3Mge1xuICBzdHJ1Y3R1cmVzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBwcml2YXRlIHNvdXJjZTogQXR0cmlidXRlW107XG4gIHByaXZhdGUgbmFtZXM6IHN0cmluZ1tdO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgdGFnOiBzdHJpbmcsIGF0dHJpYnV0ZXM6IEF0dHJpYnV0ZVtdKSB7XG4gICAgdGhpcy5zb3VyY2UgPSBhdHRyaWJ1dGVzLnNsaWNlKCk7XG4gICAgdGhpcy5uYW1lcyA9IGF0dHJpYnV0ZXMubWFwKGF0dHIgPT4ge1xuICAgICAgY29uc3QgbmFtZSA9IGF0dHIubmFtZTtcbiAgICAgIGlmICghbmFtZS5zdGFydHNXaXRoKFwiQFwiKSkgdGhpcy5wbGFpbi5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQG9uOlwiKSkgdGhpcy5ldmVudHMucHVzaChldmVudEJpbmRpbmcoYXR0cikpO1xuICAgICAgZWxzZSBpZiAobmFtZS5zdGFydHNXaXRoKFwiQDpcIikpIHRoaXMuYXJncy5wdXNoKGF0dHIpO1xuICAgICAgZWxzZSBpZiAoc3RydWN0dXJhbC5pbmNsdWRlcyhuYW1lKSkgdGhpcy5zdHJ1Y3R1cmVzLnB1c2goYXR0cik7XG4gICAgICBlbHNlIGlmIChyZXNlcnZlZC5pbmNsdWRlcyhuYW1lKSB8fCAodGFnID09PSBcInNsb3RcIiAmJiBuYW1lID09PSBcIkBuYW1lXCIpKSB7XG4gICAgICAgIHRoaXMuZGlyZWN0aXZlc1tuYW1lXSA/Pz0gYXR0cjtcbiAgICAgIH0gZWxzZSB0aGlzLnNob3J0aGFuZC5wdXNoKGF0dHIpO1xuICAgICAgcmV0dXJuIG5hbWU7XG4gICAgfSk7XG4gIH1cblxuICAvLyBUZW1wbGF0ZVBhcnNlciBleHBvc2VzIG11dGFibGUgbm9kZXMuIFZhbHVlcyBjYW4gY2hhbmdlIGluIHBsYWNlLCBidXRcbiAgLy8gY2hhbmdpbmcgYSBkaXJlY3RpdmUgbmFtZSBvciByZXBsYWNpbmcgYW4gYXR0cmlidXRlIG5lZWRzIGEgbmV3IHBsYW4uXG4gIG1hdGNoZXMobm9kZTogRWxlbWVudCkge1xuICAgIGlmIChub2RlLm5hbWUgIT09IHRoaXMudGFnIHx8IHRoaXMuc291cmNlLmxlbmd0aCAhPT0gbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zb3VyY2UubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnNvdXJjZVtpXSAhPT0gbm9kZS5hdHRyaWJ1dGVzW2ldIHx8IHRoaXMubmFtZXNbaV0gIT09IHRoaXMuc291cmNlW2ldLm5hbWUpIHJldHVybiBmYWxzZTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwbGFpbjogQXR0cmlidXRlW10gPSBbXTtcbiAgc2hvcnRoYW5kOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBldmVudHM6IFJldHVyblR5cGU8dHlwZW9mIGV2ZW50QmluZGluZz5bXSA9IFtdO1xuICBhcmdzOiBBdHRyaWJ1dGVbXSA9IFtdO1xuICBkaXJlY3RpdmVzOiBSZWNvcmQ8c3RyaW5nLCBBdHRyaWJ1dGU+ID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbn1cblxuY29uc3QgZW1wdHkgPSBuZXcgQmluZGluZ3MoXCJcIiwgW10pO1xuY29uc3QgY2FjaGUgPSBuZXcgV2Vha01hcDxFbGVtZW50LCBCaW5kaW5ncz4oKTtcblxuLy8gVGVtcGxhdGUgbm9kZXMgYXJlIHNoYXJlZCBhY3Jvc3Mgcm93cyBhbmQgaW5zdGFuY2VzLiBPbmx5IGNsYXNzaWZ5IHN5bnRheFxuLy8gaGVyZS4gU2NvcGVzLCBleHByZXNzaW9uIHJlc3VsdHMgYW5kIGRpc3Bvc2VycyBiZWxvbmcgdG8gaW5kaXZpZHVhbCBtb3VudHMuXG5leHBvcnQgZnVuY3Rpb24gYmluZGluZ3Mobm9kZTogRWxlbWVudCwgcmVuZGVyZXI/OiBUcmFuc3BpbGVyKSB7XG4gIGlmICghbm9kZS5hdHRyaWJ1dGVzLmxlbmd0aCkgcmV0dXJuIGVtcHR5O1xuICBsZXQgcmVzdWx0ID0gY2FjaGUuZ2V0KG5vZGUpO1xuICBpZiAoIXJlc3VsdD8ubWF0Y2hlcyhub2RlKSkge1xuICAgIHJlc3VsdCA9IG5ldyBCaW5kaW5ncyhub2RlLm5hbWUsIG5vZGUuYXR0cmlidXRlcyBhcyBBdHRyaWJ1dGVbXSk7XG4gICAgY2FjaGUuc2V0KG5vZGUsIHJlc3VsdCk7XG4gIH1cbiAgaWYgKHJlc3VsdC5zdHJ1Y3R1cmVzLmxlbmd0aCA+IDEgJiYgcmVuZGVyZXI/Lm1vZGUgPT09IFwiZGV2ZWxvcG1lbnRcIikge1xuICAgIHJlbmRlcmVyLmVycm9yKEtFcnJvckNvZGUuTVVMVElQTEVfU1RSVUNUVVJBTF9ESVJFQ1RJVkVTLCB7fSwgbm9kZS5uYW1lKTtcbiAgfVxuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2FwdHVyZVNsb3RzKGNoaWxkcmVuOiBLTm9kZVtdKSB7XG4gIGNvbnN0IHNsb3RzOiBSZWNvcmQ8c3RyaW5nLCBLTm9kZVtdPiA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG4gIHNsb3RzLmRlZmF1bHQgPSBbXTtcbiAgZm9yIChjb25zdCBjaGlsZCBvZiBjaGlsZHJlbikge1xuICAgIGNvbnN0IGF0dHIgPSBjaGlsZC50eXBlID09PSBcImVsZW1lbnRcIiAmJiBiaW5kaW5ncyhjaGlsZCBhcyBFbGVtZW50KS5kaXJlY3RpdmVzW1wiQHNsb3RcIl07XG4gICAgY29uc3QgbmFtZSA9IGF0dHIgPyBhdHRyLnZhbHVlIDogXCJkZWZhdWx0XCI7XG4gICAgKHNsb3RzW25hbWVdID8/PSBbXSkucHVzaChjaGlsZCk7XG4gIH1cbiAgcmV0dXJuIHNsb3RzO1xufVxuIiwiaW1wb3J0IHsgZGVzY3JpcHRvciB9IGZyb20gXCIuL3V0aWxzXCI7XG5pbXBvcnQgeyBjbGFpbSwgY2xlYXIgfSBmcm9tIFwiLi9tb3VudFwiO1xuaW1wb3J0IHsgYWJvcnRPd25lciB9IGZyb20gXCIuL2Fib3J0XCI7XG5pbXBvcnQgeyBiaW5kaW5nRXJyb3IsIGVsZW1lbnRFcnJvciB9IGZyb20gXCIuL2RpYWdub3N0aWNzXCI7XG5pbXBvcnQgeyB0eXBlIEJvdW5kTm9kZSwgbW91bnRzLCBkZXN0cm95Q2hpbGRyZW4sIGJpbmRpbmdzRm9yLCByZXBsYWNlQ2hpbGRyZW4sIGZpcnN0Q2hpbGQsIGRldGFjaCwgdHJhY2tFZmZlY3QsIHJlZnJlc2hDaGlsZHJlbiwgZGVzdHJveUluc3RhbmNlLCBkZXN0cm95Tm9kZSwgcmVtb3ZlTm9kZSB9IGZyb20gXCIuL2RvbS1saWZlY3ljbGVcIjtcbmltcG9ydCB7IGJpbmRpbmdGYWlsZWQgfSBmcm9tIFwiLi9vd25lZC11cGRhdGVzXCI7XG5pbXBvcnQgdHlwZSB7IENvbXBvbmVudCwgQ29tcG9uZW50Q2xhc3MsIENvbXBvbmVudFJlZ2lzdHJ5IH0gZnJvbSBcIi4vY29tcG9uZW50XCI7XG5pbXBvcnQgeyBUZW1wbGF0ZUludGVycHJldGVyIH0gZnJvbSBcIi4vaW50ZXJwcmV0ZXJcIjtcbmltcG9ydCB7IFJvdXRlciwgUm91dGVDb25maWcsIHRlbXBsYXRlUm91dGVzIH0gZnJvbSBcIi4vcm91dGVyXCI7XG5pbXBvcnQgeyBTY29wZSwgTG9jYWxTY29wZSwga2V5ZWRBcmdzIH0gZnJvbSBcIi4vc2NvcGVcIjtcbmltcG9ydCB7IGF0dHJpYnV0ZVdyaXRlciB9IGZyb20gXCIuL2F0dHJpYnV0ZXNcIjtcbmltcG9ydCB7IGJpbmRDb250cm9sLCBzZWxlY3Rpb24sIG9wdGlvbnNDaGFuZ2VkLCBzeW5jQ29udHJvbCwgdmFsdWVDaGFuZ2VkIH0gZnJvbSBcIi4vY29udHJvbHNcIjtcbmltcG9ydCB7IG9ic2VydmUsIHJldGFpbkRlcGVuZGVuY2llcywgdW50cmFja2VkIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5pbXBvcnQgeyBwYXJzZUNvbXBvbmVudCwgbW91bnRMYXp5IH0gZnJvbSBcIi4vbGF6eVwiO1xuaW1wb3J0IHsgcmVjb25jaWxlLCB0cmFja1Jvd0JpbmRpbmcsIHVzZURPTVJlZnJlc2gsIHR5cGUgUmV1c2VPd25lciwgdHlwZSBSb3cgfSBmcm9tIFwiLi9rZXllZFwiO1xuaW1wb3J0IHsgYXBwZW5kLCBCb3VuZGFyeSwgdHlwZSBSZW5kZXJQYXJlbnQgfSBmcm9tIFwiLi9ib3VuZGFyeVwiO1xuaW1wb3J0IHsgYmluZGluZ3MsIGNhcHR1cmVTbG90cyB9IGZyb20gXCIuL3RlbXBsYXRlLWJpbmRpbmdzXCI7XG5pbXBvcnQgeyBxdWV1ZVVwZGF0ZSwgaW5Nb3VudCwgc3luY01vdW50LCB1cGRhdGluZywgaXNQZW5kaW5nIH0gZnJvbSBcIi4vc2NoZWR1bGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciwgS0Vycm9yQ29kZVR5cGUgfSBmcm9tIFwiLi90eXBlcy9lcnJvclwiO1xuaW1wb3J0IHsgb2JzZXJ2ZVJlc3VsdCwgaGFuZGxlRXJyb3IsIHR5cGUgRXJyb3JIYW5kbGVyRm4gfSBmcm9tIFwiLi9lcnJvci1oYW5kbGVyXCI7XG5pbXBvcnQgKiBhcyBLTm9kZSBmcm9tIFwiLi90eXBlcy9ub2Rlc1wiO1xuXG5mdW5jdGlvbiBpbnN0YW5jZVNjb3BlKGVudGl0eTogb2JqZWN0LCBwYXJlbnQ/OiBTY29wZSkge1xuICBjb25zdCBzY29wZSA9IG5ldyBTY29wZShwYXJlbnQsIGVudGl0eSk7XG4gIHNjb3BlLmNhbGxlciA9IHBhcmVudDtcbiAgc2NvcGUuc2V0KFwiJGluc3RhbmNlXCIsIGVudGl0eSk7XG4gIHJldHVybiBzY29wZTtcbn1cblxuZnVuY3Rpb24gcXVldWVTdHJ1Y3R1cmUoYm91bmRhcnk6IEJvdW5kYXJ5LCB0YXNrOiAoKSA9PiB2b2lkKSB7XG4gIGNvbnN0IGluc3RhbmNlID0gYm91bmRhcnkub3duZXI7XG4gIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkIHx8IGJvdW5kYXJ5Lm91dGVyPy5ibG9ja2VyKSByZXR1cm47XG4gICAgdGFzaygpO1xuICAgIGlmICghYm91bmRhcnkuZGlzcG9zZWQpIG9wdGlvbnNDaGFuZ2VkKGJvdW5kYXJ5LnBhcmVudCwgaW5zdGFuY2UpO1xuICB9LCBib3VuZGFyeSk7XG59XG5cbmZ1bmN0aW9uIGRpc3Bvc2VkKHBhcmVudD86IEJvdW5kTm9kZSB8IEJvdW5kYXJ5LCBtb3VudD86IG9iamVjdCkge1xuICByZXR1cm4gKHBhcmVudCBpbnN0YW5jZW9mIEJvdW5kYXJ5ID8gcGFyZW50LmRpc3Bvc2VkIDogcGFyZW50ICYmIGJpbmRpbmdzRm9yKHBhcmVudCkuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHx8XG4gICAgKG1vdW50ICE9PSB1bmRlZmluZWQgJiYgbW91bnRzLmdldChwYXJlbnQpICE9PSBtb3VudCk7XG59XG5cbmZ1bmN0aW9uIGluc2VydChwYXJlbnQ6IFJlbmRlclBhcmVudCwgY2hpbGQ6IEJvdW5kTm9kZSwgdG9rZW4/OiBvYmplY3QpIHtcbiAgLy8gQSBiaW5kaW5nIG9yIGNvbXBvbmVudCBhcmd1bWVudCBjYW4gcmVwbGFjZSBpdHMgb3duIG1vdW50IGJlZm9yZSB0aGVcbiAgLy8gbmV3IGNoaWxkIGhhcyBiZWVuIGluc2VydGVkIGFuZCBiZWNvbWUgdmlzaWJsZSB0byBub3JtYWwgdGVhcmRvd24uXG4gIGlmIChkaXNwb3NlZChwYXJlbnQsIHRva2VuKSkge1xuICAgIGRlc3Ryb3lOb2RlKGNoaWxkKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgYXBwZW5kKHBhcmVudCwgY2hpbGQpO1xuICByZXR1cm4gYmluZGluZ3NGb3IoY2hpbGQpLiRrYXNwZXJFZmZlY3RzICE9PSBudWxsO1xufVxuXG50eXBlIElmRWxzZU5vZGUgPSBbS05vZGUuRWxlbWVudDxSZW5kZXJQYXJlbnQ+LCBLTm9kZS5BdHRyaWJ1dGUsIEtOb2RlLkF0dHJpYnV0ZT9dO1xudHlwZSBCcmFuY2ggPSBSZXVzZU93bmVyICYgeyBzY29wZTogU2NvcGU7IG1hdGNoOiBJZkVsc2VOb2RlIH07XG5cbmV4cG9ydCBjbGFzcyBUcmFuc3BpbGVyIGltcGxlbWVudHMgS05vZGUuS05vZGVWaXNpdG9yPHZvaWQsIFJlbmRlclBhcmVudD4ge1xuICBwcml2YXRlIGJyYW5jaD86IFJldXNlT3duZXI7XG4gIHByaXZhdGUgaW50ZXJwcmV0ZXIgPSBuZXcgVGVtcGxhdGVJbnRlcnByZXRlcigpO1xuICBwdWJsaWMgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBwdWJsaWMgbW9kZTogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCIgPSBcImRldmVsb3BtZW50XCI7XG5cbiAgcmVhZG9ubHkgb25FcnJvcj86IEVycm9ySGFuZGxlckZuO1xuXG4gIGNvbnN0cnVjdG9yKG9wdGlvbnM/OiB7IHJlZ2lzdHJ5OiBDb21wb25lbnRSZWdpc3RyeTsgb25FcnJvcj86IEVycm9ySGFuZGxlckZuIH0pIHtcbiAgICB0aGlzLm9uRXJyb3IgPSBvcHRpb25zPy5vbkVycm9yO1xuICAgIHRoaXMucmVnaXN0cnkgPSB7IHJvdXRlcjogeyBjb21wb25lbnQ6IFJvdXRlciB9LCAuLi5vcHRpb25zPy5yZWdpc3RyeSB9O1xuICB9XG5cbiAgLy8gQWxsIG1vdW50IHBhdGhzLCBpbmNsdWRpbmcgZGV2IGhvdCByZXBsYWNlbWVudCwgZW50ZXIgaGVyZS4gVGhlIGxleGljYWxcbiAgLy8gcGFyZW50IGNhbiBkaWZmZXIgZnJvbSB0aGUgYWN0aXZlIHNjb3BlIHdoZW4gYSBsYXp5IGltcG9ydCByZXNvbHZlcy5cbiAgcHJpdmF0ZSByZW5kZXJDb21wb25lbnRJbnN0YW5jZShcbiAgICBpbnN0YW5jZTogQ29tcG9uZW50ICYgeyAkc2xvdHM/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB9LFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVsZW1lbnQ6IEhUTUxFbGVtZW50LFxuICAgIHBhcmVudD86IFNjb3BlLFxuICAgIHNsb3RzPzogUmVjb3JkPHN0cmluZywgdW5rbm93bj4sXG4gICAgYnJhbmNoID0gdGhpcy5icmFuY2hcbiAgKTogdm9pZCB7XG4gICAgbGV0IHJlbmRlcmluZyA9IGZhbHNlLCBwZW5kaW5nID0gZmFsc2U7XG4gICAgLy8gQSBwYWdlIG1heSBtb3VudCBkdXJpbmcgYSBrZXllZCByb3cncyByZW5kZXIuIE9ubHkgbGV4aWNhbCBjaGlsZHJlblxuICAgIC8vIGluaGVyaXQgdGhhdCByb3cncyBibG9ja2VycyBhbmQgaXRzIHN5bmNocm9ub3VzIG1vdW50LlxuICAgIGNvbnN0IGNyZWF0ZWRJbiA9IHBhcmVudCAmJiBzeW5jTW91bnQ7XG4gICAgY29uc3QgcmVuZGVyID0gKGluaXRpYWw6IGJvb2xlYW4pID0+IHVudHJhY2tlZCgoKSA9PiB0aGlzLnJlbmRlckluKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUsIHBhcmVudCAmJiBicmFuY2gsICgpID0+IHtcbiAgICAgIGNvbnN0IHNpZ25hbCA9IGluc3RhbmNlLiRhYm9ydENvbnRyb2xsZXI/LnNpZ25hbDtcbiAgICAgIGlmIChyZW5kZXJpbmcpIHtcbiAgICAgICAgcGVuZGluZyA9IHRydWU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHJlbmRlcmluZyA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICBmb3IgKGxldCBwYXNzID0gMDsgIXNpZ25hbD8uYWJvcnRlZDsgcGFzcysrKSB7XG4gICAgICAgICAgaWYgKHBhc3MgPT09IDEwMCkgdGhyb3cgRXJyb3IoXCJSZWN1cnNpdmUgY29tcG9uZW50IHVwZGF0ZSBsaW1pdCBleGNlZWRlZFwiKTtcbiAgICAgICAgICBpZiAoKCFpbml0aWFsIHx8IHBhc3MpICYmICFjbGVhcih0aGlzLCBlbGVtZW50LCBzaWduYWwpKSByZXR1cm47XG4gICAgICAgICAgLy8gUmVxdWVzdHMgZnJvbSBvbkRlc3Ryb3kgYXJlIHNhdGlzZmllZCBieSB0aGUgcmVuZGVyIGFib3V0IHRvIHJ1bi5cbiAgICAgICAgICBwZW5kaW5nID0gZmFsc2U7XG4gICAgICAgICAgaWYgKHNsb3RzKSBpbnN0YW5jZS4kc2xvdHMgPSBzbG90cztcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5zdGFuY2VTY29wZShpbnN0YW5jZSwgcGFyZW50KTtcbiAgICAgICAgICAvLyBBIHNpYmxpbmcgY2FuIHJlcXVlc3QgcmVuZGVyKCkgZHVyaW5nIHNldHVwLiBTaGFyZSBpdHMgbW91bnRcbiAgICAgICAgICAvLyBvbmx5IHdoaWxlIHRoYXQgb3JpZ2luYWwgcmVuZGVyIGlzIHN0aWxsIGluIHByb2dyZXNzLlxuICAgICAgICAgIGNvbnN0IG1vdW50ID0gY3JlYXRlZEluICYmIGNyZWF0ZWRJbiA9PT0gc3luY01vdW50ID8gY3JlYXRlZEluIDogdW5kZWZpbmVkO1xuICAgICAgICAgIGluTW91bnQoKCkgPT4gdGhpcy5jcmVhdGVTaWJsaW5ncyhub2RlcywgZWxlbWVudCksIG1vdW50KTtcbiAgICAgICAgICAvLyBBIGxhenkgb3IgbWFudWFsIHJlbmRlciBjYW4gY2hhbmdlIHRoZSB0ZXh0IG9mIGFuIG9wdGlvbi5cbiAgICAgICAgICBpZiAoIW1vdW50KSBvcHRpb25zQ2hhbmdlZChlbGVtZW50KTtcbiAgICAgICAgICBpZiAoaW5pdGlhbCAmJiAhcGFzcyAmJiAhc2lnbmFsPy5hYm9ydGVkKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uTW91bnQ/LigpLCBpbnN0YW5jZSk7XG4gICAgICAgICAgaWYgKCFwZW5kaW5nICYmICFzaWduYWw/LmFib3J0ZWQgJiYgdXBkYXRpbmcgIT09IGluc3RhbmNlKSBvYnNlcnZlUmVzdWx0KGluc3RhbmNlLm9uUmVuZGVyPy4oKSwgaW5zdGFuY2UpO1xuICAgICAgICAgIGlmICghcGVuZGluZykgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBpZiAoYmluZGluZ3NGb3IoZWxlbWVudCkuJGthc3Blckluc3RhbmNlID09PSBpbnN0YW5jZSkge1xuICAgICAgICAgIC8vIFRoZSBjYWxsZXIgb3ducyB0aGUgaG9zdC4gSG90IHJlcGxhY2VtZW50IGNhbiByZXVzZSBpdCBhZnRlclxuICAgICAgICAgIC8vIGEgZmFpbGVkIGVkaXQ7IG1hbnVhbCByZW5kZXIoKSBjYW4gcmV0cnkgd2l0aCB0aGUgc2FtZSBpbnN0YW5jZS5cbiAgICAgICAgICBjbGVhcih0aGlzLCBlbGVtZW50LCB1bmRlZmluZWQsIGluaXRpYWwpO1xuICAgICAgICB9XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcmVuZGVyaW5nID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSkpO1xuICAgIGluc3RhbmNlLiRyZW5kZXIgPSAoKSA9PiByZW5kZXIoZmFsc2UpO1xuICAgIHJlbmRlcih0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNvbHZlTm9kZXModGFnOiBzdHJpbmcpOiBLTm9kZS5LTm9kZVtdIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMucmVnaXN0cnlbdGFnXTtcbiAgICByZXR1cm4gZW50cnkubm9kZXMgPz89IHBhcnNlQ29tcG9uZW50KGVudHJ5LmNvbXBvbmVudCBhcyBDb21wb25lbnRDbGFzcyk7XG4gIH1cblxuICAvLyBBIG5lYXJlciBhY2Nlc3NvciBvciBmaWVsZCBtYXNrcyBhbiBpbmhlcml0ZWQgbWV0aG9kIHdpdGhvdXQgcmVhZGluZyBpdC5cbiAgcHJpdmF0ZSBiaW5kTWV0aG9kcyhlbnRpdHk6IGFueSk6IHZvaWQge1xuICAgIGNvbnN0IHNlZW4gPSBuZXcgU2V0KFtcImNvbnN0cnVjdG9yXCJdKTtcbiAgICBmb3IgKGxldCBwcm90byA9IE9iamVjdC5nZXRQcm90b3R5cGVPZihlbnRpdHkpOyBwcm90byAmJiBwcm90byAhPT0gT2JqZWN0LnByb3RvdHlwZTsgcHJvdG8gPSBPYmplY3QuZ2V0UHJvdG90eXBlT2YocHJvdG8pKSB7XG4gICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3QuZ2V0T3duUHJvcGVydHlOYW1lcyhwcm90bykpIHtcbiAgICAgICAgaWYgKHNlZW4uaGFzKGtleSkgfHwgZGVzY3JpcHRvcihlbnRpdHksIGtleSkpIGNvbnRpbnVlO1xuICAgICAgICBzZWVuLmFkZChrZXkpO1xuICAgICAgICBjb25zdCB2YWx1ZSA9ICFkZXNjcmlwdG9yKHByb3RvLCBrZXkpPy5nZXQgJiYgZW50aXR5W2tleV07XG4gICAgICAgIGlmICh0eXBlb2YgdmFsdWUgPT09IFwiZnVuY3Rpb25cIikgZW50aXR5W2tleV0gPSB2YWx1ZS5iaW5kKGVudGl0eSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gQ2FwdHVyZSBzY29wZSBhbmQgYnJhbmNoIGZvciBxdWV1ZWQgZWZmZWN0cyBhbmQgZGlyZWN0IGtleWVkIHJlZnJlc2hlcy5cbiAgLy8gUGFzc2luZyBhIHRlbXBsYXRlIG5vZGUgaW5zdGFsbHMgYW4gZWZmZWN0IHdpdGggc291cmNlIGRpYWdub3N0aWNzLlxuICBwcml2YXRlIGJpbmRpbmcobm9kZTogS05vZGUuS05vZGUgfCB1bmRlZmluZWQsIGZuOiAoKSA9PiB2b2lkKTogKCkgPT4gdm9pZCB7XG4gICAgY29uc3Qgc2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IG1vdW50ID0gc3luY01vdW50O1xuICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgIGNvbnN0IHJlZnJlc2ggPSAoKTogdm9pZCA9PiB7XG4gICAgICAvLyBBIGhvb2sgaW4gYW5vdGhlciBtb3VudCBtYXkgd3JpdGUgb25lIG9mIG91ciBzaWduYWxzLiBQcmVzZXJ2ZVxuICAgICAgLy8gdGhpcyBiaW5kaW5nJ3MgcXVldWVkIHVwZGF0ZSBvcmRlciBhbmQgaXRzIG93biBlcnJvciBoYW5kbGluZy5cbiAgICAgIGlmIChzeW5jTW91bnQgJiYgc3luY01vdW50ICE9PSBtb3VudCkgcmV0dXJuIGluTW91bnQocmVmcmVzaCwgbnVsbCk7XG4gICAgICBpZiAobm9kZSAmJiBicmFuY2g/LmJvdW5kYXJ5LmJsb2NrZXIpIHJldHVybiByZXRhaW5EZXBlbmRlbmNpZXMoKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgZm4pO1xuICAgICAgfSBjYXRjaCAoY2F1c2UpIHtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSBzY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGVycm9yID0gbm9kZSA/IGJpbmRpbmdFcnJvcihjYXVzZSwgaW5zdGFuY2UsIG5vZGUsIHRoaXMubW9kZSkgOiBjYXVzZTtcbiAgICAgICAgaWYgKG5vZGUgJiYgc3luY01vdW50KSB0aHJvdyBlcnJvcjtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChjYXVzZSk7XG4gICAgICAgIHVudHJhY2tlZCgoKSA9PiBoYW5kbGVFcnJvcihlcnJvciwgXCJyZW5kZXJcIiwgaW5zdGFuY2UpKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGlmICghbm9kZSkgcmV0dXJuIHJlZnJlc2g7XG4gICAgY29uc3Qgc3RvcCA9IG9ic2VydmUocmVmcmVzaCk7XG4gICAgdHJhY2tSb3dCaW5kaW5nKGJyYW5jaCwgc3RvcCk7XG4gICAgcmV0dXJuIHN0b3A7XG4gIH1cblxuICBwdWJsaWMgdHJhbnNwaWxlKFxuICAgIG5vZGVzOiBLTm9kZS5LTm9kZVtdLFxuICAgIGVudGl0eTogYW55LFxuICAgIGNvbnRhaW5lcjogRWxlbWVudFxuICApOiBOb2RlIHtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgaWYgKCFtb3VudCB8fCAhY2xlYXIodGhpcywgY29udGFpbmVyKSkgcmV0dXJuIGNvbnRhaW5lcjtcbiAgICBpZiAoZW50aXR5ICYmIHR5cGVvZiBlbnRpdHkgPT09IFwib2JqZWN0XCIpIHRoaXMuYmluZE1ldGhvZHMoZW50aXR5KTtcbiAgICBjb25zdCBzY29wZSA9IGluc3RhbmNlU2NvcGUoZW50aXR5KTtcbiAgICB0cnkge1xuICAgICAgdGhpcy5yZW5kZXJJbihzY29wZSwgdW5kZWZpbmVkLCAoKSA9PiBpbk1vdW50KCgpID0+IHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZXMsIGNvbnRhaW5lciwgbW91bnQpLCBtb3VudCkpO1xuICAgICAgb3B0aW9uc0NoYW5nZWQoY29udGFpbmVyKTtcbiAgICAgIHJldHVybiBjb250YWluZXI7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGlmIChtb3VudHMuZ2V0KGNvbnRhaW5lcikgPT09IG1vdW50KSBjbGVhcih0aGlzLCBjb250YWluZXIpO1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICB9XG5cbiAgLy8gS2VlcCB0aGUgcHVibGljIERPTSB2aXNpdG9yIHNpZ25hdHVyZXMuIEludGVybmFsIHZpc2l0cyBjYW4gYWxzb1xuICAvLyB0YXJnZXQgdGhlIGNvbW1lbnQgcmFuZ2Ugb2YgYSBzdHJ1Y3R1cmFsIGRpcmVjdGl2ZS5cbiAgcHVibGljIHZpc2l0RWxlbWVudEtOb2RlKG5vZGU6IEtOb2RlLkVsZW1lbnQsIHBhcmVudD86IE5vZGUpOiB2b2lkO1xuICBwdWJsaWMgdmlzaXRFbGVtZW50S05vZGUobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHBhcmVudCk7XG4gIH1cblxuICBwdWJsaWMgdmlzaXRUZXh0S05vZGUobm9kZTogS05vZGUuVGV4dCwgcGFyZW50PzogTm9kZSk6IHZvaWQ7XG4gIHB1YmxpYyB2aXNpdFRleHRLTm9kZShub2RlOiBLTm9kZS5UZXh0LCBwYXJlbnQ/OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBkeW5hbWljID0gbm9kZS52YWx1ZS5pbmNsdWRlcyhcInt7XCIpO1xuICAgIGlmIChkaXNwb3NlZChwYXJlbnQpKSByZXR1cm47XG4gICAgY29uc3QgdGV4dDogVGV4dCAmIEJvdW5kTm9kZSA9IGRvY3VtZW50LmNyZWF0ZVRleHROb2RlKGR5bmFtaWMgPyBcIlwiIDogbm9kZS52YWx1ZSk7XG4gICAgYXBwZW5kKHBhcmVudCwgdGV4dCk7XG4gICAgaWYgKCFkeW5hbWljIHx8IHRleHQuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIHJldHVybjtcbiAgICBjb25zdCBib3VuZGFyeSA9IHRoaXMuYnJhbmNoPy5ib3VuZGFyeTtcbiAgICBjb25zdCBzdG9wID0gdGhpcy5iaW5kaW5nKG5vZGUsICgpID0+IHtcbiAgICAgIGNvbnN0IG5ld1ZhbHVlID0gdGhpcy5pbnRlcnByZXRlci5yZW5kZXIobm9kZSk7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgLy8gU3RydWN0dXJhbCByZWZyZXNoIG11c3QgcmUtcmVhZCBtdXRhYmxlIHJvd3MsIGJ1dCB1bmNoYW5nZWQgdGV4dFxuICAgICAgLy8gbmVlZHMgbm8gbmV3IGNvbW1pdC4gQWx3YXlzIHN1cGVyc2VkZSBhbiBlYXJsaWVyIHBlbmRpbmcgd3JpdGUuXG4gICAgICBpZiAodXBkYXRpbmcgJiYgdXBkYXRpbmcgPT09IGluc3RhbmNlICYmIHRleHQuZGF0YSA9PT0gbmV3VmFsdWUgJiYgIWlzUGVuZGluZyhpbnN0YW5jZSwgdGV4dCkpIHJldHVybjtcbiAgICAgIHF1ZXVlVXBkYXRlKGluc3RhbmNlLCAoKSA9PiB7XG4gICAgICAgIGlmICh0ZXh0LiRrYXNwZXJFZmZlY3RzICE9PSBudWxsICYmICFib3VuZGFyeT8uYmxvY2tlciAmJiB0ZXh0LmRhdGEgIT09IG5ld1ZhbHVlKSB7XG4gICAgICAgICAgdGV4dC5kYXRhID0gbmV3VmFsdWU7XG4gICAgICAgICAgb3B0aW9uc0NoYW5nZWQodGV4dC5wYXJlbnROb2RlLCBpbnN0YW5jZSk7XG4gICAgICAgIH1cbiAgICAgIH0sIHRleHQpO1xuICAgIH0pO1xuICAgIC8vIFRleHQgY2Fubm90IGhhdmUgbmFtZWQgZm9ybSBjb250cm9scyBhbmQgb3ducyBvbmx5IHRoaXMgYmluZGluZy5cbiAgICAvLyBFdmFsdWF0aW9uIGl0c2VsZiBjYW4gdW5tb3VudCB0aGUgdGV4dCBiZWZvcmUgdGhlIGRpc3Bvc2VyIGlzIHJlYWR5LlxuICAgIGlmICh0ZXh0LiRrYXNwZXJFZmZlY3RzID09PSBudWxsKSBzdG9wKCk7XG4gICAgZWxzZSB0ZXh0LiRrYXNwZXJFZmZlY3RzID0gW3N0b3BdO1xuICB9XG5cbiAgcHVibGljIHZpc2l0QXR0cmlidXRlS05vZGUobm9kZTogS05vZGUuQXR0cmlidXRlLCBwYXJlbnQ/OiBOb2RlKTogdm9pZCB7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybjtcbiAgICBjb25zdCBlbGVtZW50ID0gcGFyZW50IGFzIEVsZW1lbnQ7XG4gICAgaWYgKCFub2RlLnZhbHVlLmluY2x1ZGVzKFwie3tcIikpIHtcbiAgICAgIGVsZW1lbnQuc2V0QXR0cmlidXRlKG5vZGUubmFtZSwgbm9kZS52YWx1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIEF0dHJpYnV0ZXMgY2FuIGJlIHJlcGxhY2VkIGluZGVwZW5kZW50bHkgb2YgdGhlaXIgZWxlbWVudC5cbiAgICB0cmFja0VmZmVjdChlbGVtZW50LCB0aGlzLmJpbmRpbmcobm9kZSwgKCkgPT4ge1xuICAgICAgRWxlbWVudC5wcm90b3R5cGUuc2V0QXR0cmlidXRlLmNhbGwoZWxlbWVudCwgbm9kZS5uYW1lLCB0aGlzLmludGVycHJldGVyLnJlbmRlcihub2RlKSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInZhbHVlXCIpIHZhbHVlQ2hhbmdlZChlbGVtZW50LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgfSkpO1xuICB9XG5cbiAgcHVibGljIHZpc2l0Q29tbWVudEtOb2RlKF9ub2RlOiBLTm9kZS5Db21tZW50LCBfcGFyZW50PzogTm9kZSk6IHZvaWQge1xuICAgIC8vIHRlbXBsYXRlIGNvbW1lbnRzIGFyZSBzdHJpcHBlZCBmcm9tIERPTSBvdXRwdXRcbiAgfVxuXG4gIC8vIFNsb3QgY29udGVudHMgaGF2ZSB0aGUgY2FsbGVyJ3MgbGV4aWNhbCBzY29wZSBidXQgYmVsb25nIHRvIHRoZSBicmFuY2hcbiAgLy8gdGhhdCByZW5kZXJlZCB0aGVtLiBDYXJyeSBib3RoIHRocm91Z2ggbmVzdGVkIHN0cnVjdHVyYWwgdXBkYXRlcy5cbiAgcHJpdmF0ZSByZW5kZXJJbjxUPihzY29wZTogU2NvcGUsIGJyYW5jaDogUmV1c2VPd25lciB8IHVuZGVmaW5lZCwgcmVuZGVyOiAoKSA9PiBUKTogVCB7XG4gICAgY29uc3QgcHJldmlvdXMgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuICAgIGNvbnN0IGVuY2xvc2luZyA9IHRoaXMuYnJhbmNoO1xuICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBzY29wZTtcbiAgICB0aGlzLmJyYW5jaCA9IGJyYW5jaDtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIHJlbmRlcigpO1xuICAgIH0gZmluYWxseSB7XG4gICAgICB0aGlzLmJyYW5jaCA9IGVuY2xvc2luZztcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSBwcmV2aW91cztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRvSWYoZXhwcmVzc2lvbnM6IElmRWxzZU5vZGVbXSwgcGFyZW50OiBSZW5kZXJQYXJlbnQpOiB2b2lkIHtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiaWZcIiwgdGhpcy5icmFuY2g/LmJvdW5kYXJ5LCB0aGlzLmludGVycHJldGVyLnNjb3BlLmdldChcIiRpbnN0YW5jZVwiKSk7XG4gICAgbGV0IGFjdGl2ZTogQnJhbmNoIHwgdW5kZWZpbmVkO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5iaW5kaW5nKGV4cHJlc3Npb25zWzBdWzFdLCAoKSA9PiB7XG4gICAgICBjb25zdCBwYXJlbnQgPSBuZXcgU2NvcGUodGhpcy5pbnRlcnByZXRlci5zY29wZSk7XG4gICAgICBsZXQgc2NvcGUgPSBwYXJlbnQ7XG4gICAgICBsZXQgbWF0Y2g6IElmRWxzZU5vZGUgfCB1bmRlZmluZWQ7XG4gICAgICBsZXQgc291cmNlOiBLTm9kZS5BdHRyaWJ1dGU7XG4gICAgICB0cnkge1xuICAgICAgICAvLyBBbHRlcm5hdGUgZGVjbGFyYXRpb25zIGFyZSBsb2NhbCB0byB0aGVpciBvd24gY29uZGl0aW9uIGFuZCBib2R5LlxuICAgICAgICBtYXRjaCA9IGV4cHJlc3Npb25zLmZpbmQoKFssIGF0dHIsIGxvY2FsXSkgPT4ge1xuICAgICAgICAgIHNjb3BlID0gbG9jYWwgPyBuZXcgTG9jYWxTY29wZShwYXJlbnQpIDogcGFyZW50O1xuICAgICAgICAgIGlmIChsb2NhbCkge1xuICAgICAgICAgICAgc291cmNlID0gbG9jYWw7XG4gICAgICAgICAgICB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUobG9jYWwudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgc291cmNlID0gYXR0cjtcbiAgICAgICAgICByZXR1cm4gYXR0ci5uYW1lID09PSBcIkBlbHNlXCIgfHwgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGF0dHIudmFsdWUsIHNjb3BlKTtcbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICAvLyBBIGZhaWxlZCBicmFuY2ggbXVzdCBub3QgbGVhdmUgY29udHJvbHMgYm91bmQgdG8gYSBwcmV2aW91cyBpdGVtLlxuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIGFjdGl2ZSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICB9KTtcbiAgICAgICAgYmluZGluZ0ZhaWxlZChlcnJvcik7XG4gICAgICAgIHRocm93IGJpbmRpbmdFcnJvcihlcnJvciwgYm91bmRhcnkub3duZXIsIHNvdXJjZSwgdGhpcy5tb2RlKTtcbiAgICAgIH1cbiAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IGZpcnN0ID0gYm91bmRhcnkuc3RhcnQubmV4dFNpYmxpbmc7XG4gICAgICAgIGlmIChhY3RpdmUgJiYgYWN0aXZlLm1hdGNoID09PSBtYXRjaCAmJiAhYWN0aXZlLmZhaWxlZCkge1xuICAgICAgICAgIC8vIFJlZnJlc2ggY29uZGl0aW9uIGFzc2lnbm1lbnRzIHdpdGhvdXQgbG9zaW5nIHRoZSBtb3VudGVkIHJlZmVyZW5jZS5cbiAgICAgICAgICBzY29wZS5zZXQoXCIkcmVmXCIsIGFjdGl2ZS5zY29wZS52YWx1ZXMuJHJlZik7XG4gICAgICAgICAgYWN0aXZlLnNjb3BlLnBhcmVudCA9IHNjb3BlLnBhcmVudDtcbiAgICAgICAgICBhY3RpdmUuc2NvcGUuaW5pdChzY29wZS52YWx1ZXMpO1xuICAgICAgICAgIHJlZnJlc2hDaGlsZHJlbihmaXJzdCwgYm91bmRhcnkuZW5kKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgYWN0aXZlID0gdW5kZWZpbmVkO1xuICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICBpZiAoIW1hdGNoIHx8IGJvdW5kYXJ5LmRpc3Bvc2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGJyYW5jaCA9IHsgbWF0Y2g6IG1hdGNoLCBzY29wZTogc2NvcGUsIGJvdW5kYXJ5OiBib3VuZGFyeSB9O1xuICAgICAgICB0cnkge1xuICAgICAgICAgIHRoaXMucmVuZGVySW4oc2NvcGUsIGJyYW5jaCwgKCkgPT4gbWF0Y2hbMF0uYWNjZXB0KHRoaXMsIGJvdW5kYXJ5KSk7XG4gICAgICAgICAgaWYgKHNjb3BlLmtleWVkKSBhY3RpdmUgPSBicmFuY2g7XG4gICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgLy8gQSBmcmFnbWVudCBtYXkgYWxyZWFkeSBoYXZlIG1vdW50ZWQgc2libGluZ3MgYmVmb3JlIGEgY2hpbGQgZmFpbGVkLlxuICAgICAgICAgIGJvdW5kYXJ5LmNsZWFyKCk7XG4gICAgICAgICAgdGhyb3cgZXJyb3I7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgZG9FYWNoKGVhY2g6IEtOb2RlLkF0dHJpYnV0ZSwgbm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50OiBSZW5kZXJQYXJlbnQsIGtleUF0dHI/OiBLTm9kZS5BdHRyaWJ1dGUpIHtcbiAgICBjb25zdCBvcmlnaW5hbFNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZTtcbiAgICBjb25zdCBib3VuZGFyeSA9IG5ldyBCb3VuZGFyeShwYXJlbnQsIFwiZWFjaFwiLCB0aGlzLmJyYW5jaD8uYm91bmRhcnksIG9yaWdpbmFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpKTtcbiAgICBjb25zdCBtb3VudGVkID0ga2V5QXR0ciAmJiBuZXcgTWFwPHVua25vd24sIFJvdz4oKTtcblxuICAgIGNvbnN0IGJyYW5jaCA9IHsgYm91bmRhcnk6IGJvdW5kYXJ5IH07XG4gICAgY29uc3QgcmVuZGVyID0gKHNjb3BlOiBTY29wZSwgdGFyZ2V0OiBCb3VuZGFyeSwgb3duZXIgPSBicmFuY2gpID0+XG4gICAgICB0aGlzLnJlbmRlckluKHNjb3BlLCBvd25lciwgKCkgPT4gdGhpcy5jcmVhdGVFbGVtZW50KG5vZGUsIHRhcmdldCkpO1xuXG4gICAgYm91bmRhcnkudHJhY2sodGhpcy5iaW5kaW5nKGVhY2gsICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IFtuYW1lLCBpbmRleEtleSwgaXRlcmFibGVdID0gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGVhY2gudmFsdWUsIG9yaWdpbmFsU2NvcGUsIFwiZWFjaFwiKTtcbiAgICAgICAgLy8gQm90aCBpdGVyYXRvcnMgYW5kIGtleXMgbWF5IHJlYWQgc2lnbmFscy4gUmVzb2x2ZSB0aGVtIHVuZGVyXG4gICAgICAgIC8vIHRoZSBsb29wIGVmZmVjdCBiZWZvcmUgc2NoZWR1bGluZyBhbnkgRE9NIGNoYW5nZXMuXG4gICAgICAgIGNvbnN0IHBlbmRpbmcgPSBrZXlBdHRyICYmIG5ldyBNYXA8dW5rbm93biwgU2NvcGU+KCk7XG4gICAgICAgIGNvbnN0IGl0ZW1zOiB1bmtub3duW10gPSBbXTtcbiAgICAgICAgbGV0IGluZGV4ID0gMDtcbiAgICAgICAgY29uc3Qgcm93U2NvcGUgPSAoaXRlbTogdW5rbm93bikgPT4ge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gbmV3IExvY2FsU2NvcGUob3JpZ2luYWxTY29wZSwgdW5kZWZpbmVkLCAhIWtleUF0dHIpO1xuICAgICAgICAgIHNjb3BlLnNldChuYW1lLCBpdGVtKTtcbiAgICAgICAgICBpZiAoaW5kZXhLZXkpIHNjb3BlLnNldChpbmRleEtleSwgaW5kZXgrKyk7XG4gICAgICAgICAgcmV0dXJuIHNjb3BlO1xuICAgICAgICB9O1xuICAgICAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgaXRlcmFibGUpIHtcbiAgICAgICAgICBpZiAoYm91bmRhcnkuZGlzcG9zZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAoa2V5QXR0cikge1xuICAgICAgICAgICAgY29uc3Qgc2NvcGUgPSByb3dTY29wZShpdGVtKTtcbiAgICAgICAgICAgIGNvbnN0IGtleSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShrZXlBdHRyLnZhbHVlLCBzY29wZSk7XG4gICAgICAgICAgICBpZiAodGhpcy5tb2RlID09PSBcImRldmVsb3BtZW50XCIgJiYgcGVuZGluZy5oYXMoa2V5KSkge1xuICAgICAgICAgICAgICBjb25zb2xlLndhcm4oYFtLYXNwZXJdIER1cGxpY2F0ZSBrZXkgZGV0ZWN0ZWQgaW4gQGVhY2g6IFwiJHtrZXl9XCIuIFVzZSB1bmlxdWUga2V5cy5gKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHBlbmRpbmcuc2V0KGtleSwgc2NvcGUpO1xuICAgICAgICAgIH0gZWxzZSBpdGVtcy5wdXNoKGl0ZW0pO1xuICAgICAgICB9XG4gICAgICAgIHF1ZXVlU3RydWN0dXJlKGJvdW5kYXJ5LCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHBlbmRpbmcpIHJldHVybiByZWNvbmNpbGUoYm91bmRhcnksIG1vdW50ZWQsIHBlbmRpbmcsIG5vZGUubmFtZSA9PT0gXCJ2b2lkXCIgfHwgbm9kZS5uYW1lID09PSBcInNsb3RcIiwgcmVuZGVyKTtcbiAgICAgICAgICBib3VuZGFyeS5jbGVhcigpO1xuICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBpdGVtcykge1xuICAgICAgICAgICAgaWYgKGJvdW5kYXJ5LmRpc3Bvc2VkKSBicmVhaztcbiAgICAgICAgICAgIHJlbmRlcihyb3dTY29wZShpdGVtKSwgYm91bmRhcnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgICBxdWV1ZVN0cnVjdHVyZShib3VuZGFyeSwgKCkgPT4ge1xuICAgICAgICAgIG1vdW50ZWQ/LmNsZWFyKCk7XG4gICAgICAgICAgYm91bmRhcnkuY2xlYXIoKTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRocm93IGVycm9yO1xuICAgICAgfVxuICAgIH0pKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlU2libGluZ3Mobm9kZXM6IEtOb2RlLktOb2RlPFJlbmRlclBhcmVudD5bXSwgcGFyZW50PzogUmVuZGVyUGFyZW50LCBtb3VudCA9IG1vdW50cy5nZXQocGFyZW50KSk6IHZvaWQge1xuICAgIGxldCBjdXJyZW50ID0gMDtcbiAgICBjb25zdCBpbml0aWFsU2NvcGUgPSB0aGlzLmludGVycHJldGVyLnNjb3BlO1xuXG4gICAgY29uc3Qgb3duZXIgPSBpbml0aWFsU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpPy4kYWJvcnRDb250cm9sbGVyPy5zaWduYWw7XG4gICAgd2hpbGUgKGN1cnJlbnQgPCBub2Rlcy5sZW5ndGggJiYgIW93bmVyPy5hYm9ydGVkKSB7XG4gICAgICBpZiAoZGlzcG9zZWQocGFyZW50LCBtb3VudCkpIGJyZWFrO1xuICAgICAgY29uc3Qgbm9kZSA9IG5vZGVzW2N1cnJlbnQrK107XG4gICAgICBpZiAobm9kZS50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICBjb25zdCBlbCA9IG5vZGUgYXMgS05vZGUuRWxlbWVudDtcblxuICAgICAgICBjb25zdCBhdHRycyA9IGJpbmRpbmdzKGVsLCB0aGlzKTtcbiAgICAgICAgY29uc3QgYXR0ciA9IGF0dHJzLnN0cnVjdHVyZXNbMF07XG4gICAgICAgIGlmIChhdHRyIHx8IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbGV0XCJdKSB1c2VET01SZWZyZXNoKHRoaXMuYnJhbmNoKTtcbiAgICAgICAgaWYgKGF0dHI/Lm5hbWUuc3RhcnRzV2l0aChcIkBlbHNlXCIpKSB7XG4gICAgICAgICAgdGhpcy5lcnJvcihLRXJyb3JDb2RlLk1JU1BMQUNFRF9DT05ESVRJT05BTCwgeyBuYW1lOiBhdHRyLm5hbWUuc2xpY2UoMSkgfSwgZWwubmFtZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBAbGV0IGFwcGxpZXMgdG8gdGhpcyBlbGVtZW50IGFuZCBsYXRlciBzaWJsaW5ncy5cbiAgICAgICAgY29uc3QgJGxldCA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAbGV0XCJdO1xuICAgICAgICBpZiAoJGxldCkge1xuICAgICAgICAgIGNvbnN0IHNjb3BlID0gdGhpcy5pbnRlcnByZXRlci5zY29wZSA9IG5ldyBMb2NhbFNjb3BlKHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUpO1xuICAgICAgICAgIGlmIChpbml0aWFsU2NvcGUua2V5ZWQpIHtcbiAgICAgICAgICAgIC8vIEEgZGVjbGFyYXRpb24gY2FuIHByZWNlZGUgYSBmcmFnbWVudCBvciBhbiBlbXB0eSBjb25kaXRpb25hbC5cbiAgICAgICAgICAgIC8vIEtlZXAgaXRzIHJlZnJlc2ggaW4gZG9jdW1lbnQgb3JkZXIgYmVmb3JlIGFueSBkZXBlbmRlbnQgYmluZGluZy5cbiAgICAgICAgICAgIGNvbnN0IG1hcmtlcjogQm91bmROb2RlID0gZG9jdW1lbnQuY3JlYXRlQ29tbWVudChcImxldFwiKTtcbiAgICAgICAgICAgIG1hcmtlci4ka2FzcGVyUmVmcmVzaCA9IHRoaXMuYmluZGluZyh1bmRlZmluZWQsICgpID0+IHtcbiAgICAgICAgICAgICAgY29uc3Qgb2xkID0gc2NvcGUudmFsdWVzO1xuICAgICAgICAgICAgICBzY29wZS5pbml0KCk7XG4gICAgICAgICAgICAgIHRyeSB7IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZSgkbGV0LnZhbHVlKTsgfVxuICAgICAgICAgICAgICBmaW5hbGx5IHtcbiAgICAgICAgICAgICAgICAvLyBBIGZhaWxlZCBpbml0aWFsaXplciBtdXN0IG5vdCBleHBvc2UgYSBzYW1lLW5hbWVkIHBhcmVudFxuICAgICAgICAgICAgICAgIC8vIGJpbmRpbmcgdG8gYW4gaW5wdXQuIFByZXNlcnZlIHRoZSBlbGVtZW50J3Mgb3duIHJlZmVyZW5jZS5cbiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhvbGQpKSB7XG4gICAgICAgICAgICAgICAgICBpZiAoIShrZXkgaW4gc2NvcGUudmFsdWVzKSkgc2NvcGUuc2V0KGtleSwga2V5ID09PSBcIiRyZWZcIiA/IG9sZFtrZXldIDogdW5kZWZpbmVkKTtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBtYXJrZXIsIG1vdW50KSkgYnJlYWs7XG4gICAgICAgICAgICB1bnRyYWNrZWQoKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpKTtcbiAgICAgICAgICB9IGVsc2UgdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKCRsZXQudmFsdWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKGF0dHI/Lm5hbWUgPT09IFwiQGVhY2hcIikge1xuICAgICAgICAgIHRoaXMuZG9FYWNoKGF0dHIsIGVsLCBwYXJlbnQsIGF0dHJzLmRpcmVjdGl2ZXNbXCJAa2V5XCJdKTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoYXR0cikge1xuICAgICAgICAgIGNvbnN0IGV4cHJlc3Npb25zOiBJZkVsc2VOb2RlW10gPSBbW2VsLCBhdHRyXV07XG4gICAgICAgICAgd2hpbGUgKG5vZGVzW2N1cnJlbnRdPy50eXBlID09PSBcImVsZW1lbnRcIikge1xuICAgICAgICAgICAgY29uc3QgbmV4dCA9IG5vZGVzW2N1cnJlbnRdIGFzIEtOb2RlLkVsZW1lbnQ7XG4gICAgICAgICAgICBjb25zdCBwbGFuID0gYmluZGluZ3MobmV4dCwgdGhpcyk7XG4gICAgICAgICAgICBjb25zdCBicmFuY2ggPSBwbGFuLnN0cnVjdHVyZXNbMF07XG4gICAgICAgICAgICBpZiAoIWJyYW5jaD8ubmFtZS5zdGFydHNXaXRoKFwiQGVsc2VcIikpIGJyZWFrO1xuICAgICAgICAgICAgZXhwcmVzc2lvbnMucHVzaChbbmV4dCwgYnJhbmNoLCBwbGFuLmRpcmVjdGl2ZXNbXCJAbGV0XCJdXSk7XG4gICAgICAgICAgICBjdXJyZW50Kys7XG4gICAgICAgICAgICBpZiAoYnJhbmNoLm5hbWUgPT09IFwiQGVsc2VcIikgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICAgIHRoaXMuZG9JZihleHByZXNzaW9ucywgcGFyZW50KTtcbiAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5hY2NlcHQodGhpcywgcGFyZW50KTtcbiAgICB9XG5cbiAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gaW5pdGlhbFNjb3BlO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbnN0YW5jZShDbGFzczogQ29tcG9uZW50Q2xhc3MsIGhvc3Q6IE5vZGUsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+KSB7XG4gICAgLy8gRmllbGQgaW5pdGlhbGl6ZXJzIGNhbiBzdWJzY3JpYmUgYmVmb3JlIHRoZSBjb25zdHJ1Y3RvciByZXR1cm5zLlxuICAgIGNvbnN0IG93bmVyID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpbnN0YW5jZSA9IHVudHJhY2tlZCgoKSA9PiBuZXcgQ2xhc3Moe1xuICAgICAgICBhcmdzOiBhcmdzLCByZWY6IGhvc3QsIHRyYW5zcGlsZXI6IHRoaXMsICRhYm9ydENvbnRyb2xsZXI6IG93bmVyLFxuICAgICAgfSkpO1xuICAgICAgdGhpcy5iaW5kTWV0aG9kcyhpbnN0YW5jZSk7XG4gICAgICBjb25zdCBiaW5kaW5ncyA9IGJpbmRpbmdzRm9yKGhvc3QpO1xuICAgICAgYmluZGluZ3MuJGthc3Blckluc3RhbmNlID0gaW5zdGFuY2U7XG4gICAgICBpZiAoYmluZGluZ3MuJGthc3BlckVmZmVjdHMgPT09IG51bGwpIGRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgYWJvcnRPd25lcihvd25lcik7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVsZW1lbnQobm9kZTogS05vZGUuRWxlbWVudCwgcGFyZW50PzogUmVuZGVyUGFyZW50KTogTm9kZSB8IHVuZGVmaW5lZCB7XG4gICAgbGV0IGVsZW1lbnQ6IEhUTUxFbGVtZW50O1xuICAgIGNvbnN0IG1vdW50ID0gbW91bnRzLmdldChwYXJlbnQpO1xuICAgIGNvbnN0IHJlc3RvcmVTY29wZSA9IHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGU7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGF0dHJzID0gYmluZGluZ3Mobm9kZSk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInNsb3RcIiB8fCBhdHRycy5kaXJlY3RpdmVzW1wiQGJpbmRcIl0gfHwgbm9kZS5uYW1lLmluY2x1ZGVzKFwiLVwiKSkgdXNlRE9NUmVmcmVzaCh0aGlzLmJyYW5jaCk7XG4gICAgICBpZiAobm9kZS5uYW1lID09PSBcInNsb3RcIikge1xuICAgICAgICAvLyBQcm9qZWN0IGluIHRoZSBjYWxsZXIncyBsZXhpY2FsIHNjb3BlLiBUaGUgc2FtZSBmaW5hbGx5IGJsb2NrXG4gICAgICAgIC8vIHJlc3RvcmVzIG91ciBzY29wZSBmb3Igc2xvdHMsIGVsZW1lbnRzIGFuZCBjb21wb25lbnRzLlxuICAgICAgICBjb25zdCBuYW1lID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBuYW1lXCJdPy52YWx1ZSA/PyBcImRlZmF1bHRcIjtcbiAgICAgICAgY29uc3Qgc2xvdCA9IHJlc3RvcmVTY29wZS5nZXQoXCIkc2xvdHNcIik/LltuYW1lXTtcbiAgICAgICAgaWYgKHNsb3QpIHtcbiAgICAgICAgICB0aGlzLmludGVycHJldGVyLnNjb3BlID0gcmVzdG9yZVNjb3BlLmNhbGxlciA/PyByZXN0b3JlU2NvcGU7XG4gICAgICAgICAgdGhpcy5jcmVhdGVTaWJsaW5ncyhzbG90LCBwYXJlbnQpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG5cbiAgICAgIGlmIChub2RlLm5hbWUgPT09IFwidm9pZFwiKSB7XG4gICAgICAgIGlmICghbm9kZS5zZWxmKSB0aGlzLmNyZWF0ZVNpYmxpbmdzKG5vZGUuY2hpbGRyZW4sIHBhcmVudCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgZWxlbWVudCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQobm9kZS5uYW1lKTtcbiAgICAgIGlmIChlbGVtZW50IGluc3RhbmNlb2YgSFRNTFNlbGVjdEVsZW1lbnQgfHwgc2VsZWN0aW9uLmhhcyhwYXJlbnQgaW5zdGFuY2VvZiBCb3VuZGFyeSA/IHBhcmVudC5wYXJlbnQgOiBwYXJlbnQpKSB7XG4gICAgICAgIHNlbGVjdGlvbi5hZGQoZWxlbWVudCk7XG4gICAgICB9XG4gICAgICByZXN0b3JlU2NvcGUuc2V0KFwiJHJlZlwiLCBlbGVtZW50KTtcblxuICAgICAgLy8gQ29tcGFyZSBhZ2FpbnN0IGFuIGVtcHR5IHJlZ2lzdHJ5IHdpdGhvdXQgcmVhZGluZyBhIGxhenkgY29tcG9uZW50IGdldHRlci5cbiAgICAgIGNvbnN0IGNhbmRpZGF0ZSA9IHRoaXMucmVnaXN0cnlbbm9kZS5uYW1lXTtcbiAgICAgIGlmIChjYW5kaWRhdGUgJiYgY2FuZGlkYXRlICE9PSAoe30gYXMgQ29tcG9uZW50UmVnaXN0cnkpW25vZGUubmFtZV0pIHtcbiAgICAgICAgdXNlRE9NUmVmcmVzaCh0aGlzLmJyYW5jaCk7XG4gICAgICAgIGNvbnN0IGFyZ3NBdHRyID0gYXR0cnMuYXJncztcbiAgICAgICAgY29uc3QgYXJncyA9IHVudHJhY2tlZCgoKSA9PiB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTtcbiAgICAgICAgY29uc3Qgc2xvdHMgPSBjYXB0dXJlU2xvdHMobm9kZS5jaGlsZHJlbik7XG5cbiAgICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgICBpZiAoYXJnc0F0dHIubGVuZ3RoICYmIHJlc3RvcmVTY29wZS5rZXllZCkge1xuICAgICAgICAgIGtleWVkQXJncy5zZXQoYXJncywgZmFsc2UpO1xuICAgICAgICAgIGJpbmRpbmdzRm9yKGVsZW1lbnQpLiRrYXNwZXJSZWZyZXNoID0gdGhpcy5iaW5kaW5nKHVuZGVmaW5lZCwgKCkgPT4ge1xuICAgICAgICAgICAgdHJ5IHsgT2JqZWN0LmFzc2lnbihhcmdzLCB0aGlzLmNyZWF0ZUNvbXBvbmVudEFyZ3MoYXJnc0F0dHIpKTsgfVxuICAgICAgICAgICAgY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIC8vIEtlZXAgdGhlIGhvc3QgaW4gdGhlIGxpc3QgdW50aWwgcmV0cnksIGJ1dCByZXRpcmUgY29udHJvbHNcbiAgICAgICAgICAgICAgLy8gYW5kIGhhbmRsZXJzIGJlZm9yZSB0aGV5IGNhbiB3cml0ZSB0byB0aGUgcHJldmlvdXMgcmVjb3JkLlxuICAgICAgICAgICAgICBpZiAodGhpcy5icmFuY2gpIHRoaXMuYnJhbmNoLmZhaWxlZCA9IHRydWU7XG4gICAgICAgICAgICAgIGRlc3Ryb3lOb2RlKGVsZW1lbnQpO1xuICAgICAgICAgICAgICByZXBsYWNlQ2hpbGRyZW4oZWxlbWVudCk7XG4gICAgICAgICAgICAgIHRocm93IGVycm9yO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG5cbiAgICAgICAgY29uc3QgZW50cnkgPSB0aGlzLnJlZ2lzdHJ5W25vZGUubmFtZV07XG4gICAgICAgIGlmIChlbnRyeT8ubGF6eSkge1xuICAgICAgICAgIGNvbnN0IGJyYW5jaCA9IHRoaXMuYnJhbmNoO1xuICAgICAgICAgIG1vdW50TGF6eSh0aGlzLCBlbGVtZW50LCBlbnRyeSwgcmVzdG9yZVNjb3BlLCBicmFuY2gsIChjbHMsIGZhbGxiYWNrLCBhdHRhY2hlZCkgPT4ge1xuICAgICAgICAgICAgY29uc3Qgbm9kZXMgPSBmYWxsYmFjayA/IHBhcnNlQ29tcG9uZW50KGNscykgOiBlbnRyeS5ub2RlcztcbiAgICAgICAgICAgIGNvbnN0IG93bmVyID0gZmFsbGJhY2sgJiYgYnJhbmNoID8geyBib3VuZGFyeTogYnJhbmNoLmJvdW5kYXJ5IH0gOiBicmFuY2g7XG4gICAgICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoY2xzLCBlbGVtZW50LCBmYWxsYmFjayA/IHt9IDogYXJncyk7XG4gICAgICAgICAgICBpZiAoYXR0YWNoZWQoKSkgdGhpcy5yZW5kZXJDb21wb25lbnRJbnN0YW5jZShpbnN0YW5jZSwgbm9kZXMsIGVsZW1lbnQsIHJlc3RvcmVTY29wZSwgc2xvdHMsIG93bmVyKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChlbnRyeT8uY29tcG9uZW50KSB7XG4gICAgICAgICAgY29uc3QgY29tcG9uZW50ID0gdGhpcy5jcmVhdGVJbnN0YW5jZShlbnRyeS5jb21wb25lbnQgYXMgQ29tcG9uZW50Q2xhc3MsIGVsZW1lbnQsIGFyZ3MpO1xuICAgICAgICAgIGlmIChub2RlLm5hbWUgPT09IFwicm91dGVyXCIgJiYgY29tcG9uZW50IGluc3RhbmNlb2YgUm91dGVyKSB7XG4gICAgICAgICAgICBjb25zdCByb3V0ZVNjb3BlID0gbmV3IFNjb3BlKHJlc3RvcmVTY29wZSwgY29tcG9uZW50KTtcbiAgICAgICAgICAgIGNvbXBvbmVudC5zZXRSb3V0ZXModGhpcy5leHRyYWN0Um91dGVzKG5vZGUuY2hpbGRyZW4sIHVuZGVmaW5lZCwgcm91dGVTY29wZSkpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoY29tcG9uZW50LCB0aGlzLnJlc29sdmVOb2Rlcyhub2RlLm5hbWUpLCBlbGVtZW50LCByZXN0b3JlU2NvcGUsIHNsb3RzKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gZWxlbWVudDtcbiAgICAgIH1cblxuICAgICAgZm9yIChjb25zdCBsaXN0ZW4gb2YgYXR0cnMuZXZlbnRzKSBsaXN0ZW4oZWxlbWVudCwgdGhpcy5pbnRlcnByZXRlciwgdGhpcyk7XG4gICAgICBmb3IgKGNvbnN0IGF0dHIgb2YgYXR0cnMucGxhaW4pIGF0dHIuYWNjZXB0KHRoaXMsIGVsZW1lbnQpO1xuICAgICAgZm9yIChjb25zdCBhdHRyIG9mIGF0dHJzLnNob3J0aGFuZCkge1xuICAgICAgICBjb25zdCBpbnN0YW5jZSA9IHJlc3RvcmVTY29wZS5nZXQoXCIkaW5zdGFuY2VcIik7XG4gICAgICAgIGNvbnN0IGJvdW5kYXJ5ID0gdGhpcy5icmFuY2g/LmJvdW5kYXJ5O1xuICAgICAgICBjb25zdCB3cml0ZSA9IGF0dHJpYnV0ZVdyaXRlcihlbGVtZW50LCBhdHRyLm5hbWUuc2xpY2UoMSksIGluc3RhbmNlKTtcbiAgICAgICAgdHJhY2tFZmZlY3QoZWxlbWVudCwgdGhpcy5iaW5kaW5nKGF0dHIsICgpID0+IHtcbiAgICAgICAgICBjb25zdCB2YWx1ZSA9IHRoaXMuaW50ZXJwcmV0ZXIuZXhlY3V0ZShhdHRyLnZhbHVlKTtcbiAgICAgICAgICBxdWV1ZVVwZGF0ZShpbnN0YW5jZSwgKCkgPT4ge1xuICAgICAgICAgICAgaWYgKCFkaXNwb3NlZChlbGVtZW50KSAmJiAhYm91bmRhcnk/LmJsb2NrZXIpIHdyaXRlKHZhbHVlKTtcbiAgICAgICAgICB9LCB3cml0ZSk7XG4gICAgICAgIH0pKTtcbiAgICAgIH1cblxuICAgICAgaWYgKCFpbnNlcnQocGFyZW50LCBlbGVtZW50LCBtb3VudCkpIHJldHVybjtcblxuICAgICAgY29uc3QgcmVmQXR0ciA9IGF0dHJzLmRpcmVjdGl2ZXNbXCJAcmVmXCJdO1xuICAgICAgaWYgKHJlZkF0dHIpIHtcbiAgICAgICAgY29uc3QgcHJvcE5hbWUgPSByZWZBdHRyLnZhbHVlLnRyaW0oKTtcbiAgICAgICAgY29uc3QgaW5zdGFuY2UgPSByZXN0b3JlU2NvcGUuZ2V0KFwiJGluc3RhbmNlXCIpO1xuICAgICAgICBpZiAoaW5zdGFuY2UpIHtcbiAgICAgICAgICBpbnN0YW5jZVtwcm9wTmFtZV0gPSBlbGVtZW50O1xuICAgICAgICAgIHRyYWNrRWZmZWN0KGVsZW1lbnQsICgpID0+IHtcbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIGlmIChpbnN0YW5jZVtwcm9wTmFtZV0gPT09IGVsZW1lbnQpIGluc3RhbmNlW3Byb3BOYW1lXSA9IHVuZGVmaW5lZDtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgICAgICAgIGhhbmRsZUVycm9yKGVycm9yLCBcInJlbmRlclwiLCBpbnN0YW5jZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmVzdG9yZVNjb3BlLnNldChwcm9wTmFtZSwgZWxlbWVudCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCFub2RlLnNlbGYpIHRoaXMuY3JlYXRlU2libGluZ3Mobm9kZS5jaGlsZHJlbiwgZWxlbWVudCk7XG4gICAgICBjb25zdCBiaW5kaW5nID0gYXR0cnMuZGlyZWN0aXZlc1tcIkBiaW5kXCJdO1xuICAgICAgaWYgKGJpbmRpbmcpIHtcbiAgICAgICAgYmluZENvbnRyb2woZWxlbWVudCwgKCkgPT4gdGhpcy5pbnRlcnByZXRlci5leGVjdXRlKGJpbmRpbmcudmFsdWUsIHVuZGVmaW5lZCwgXCJyZWZlcmVuY2VcIiksIGZuID0+IHRoaXMuYmluZGluZyhiaW5kaW5nLCBmbikpO1xuICAgICAgfSBlbHNlIHN5bmNDb250cm9sKGVsZW1lbnQpO1xuICAgICAgcmV0dXJuIGVsZW1lbnQ7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgLy8gQXR0cmlidXRlIGJpbmRpbmdzIG1heSBhbHJlYWR5IGV4aXN0IGJlZm9yZSB0aGUgZWxlbWVudCBpcyBpbnNlcnRlZC5cbiAgICAgIGlmIChlbGVtZW50KSByZW1vdmVOb2RlKGVsZW1lbnQpO1xuICAgICAgdGhyb3cgZWxlbWVudEVycm9yKGUsIG5vZGUubmFtZSk7XG4gICAgfSBmaW5hbGx5IHtcbiAgICAgIHRoaXMuaW50ZXJwcmV0ZXIuc2NvcGUgPSByZXN0b3JlU2NvcGU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVDb21wb25lbnRBcmdzKGFyZ3M6IEtOb2RlLkF0dHJpYnV0ZVtdKTogUmVjb3JkPHN0cmluZywgYW55PiB7XG4gICAgY29uc3QgcmVzdWx0OiBSZWNvcmQ8c3RyaW5nLCBhbnk+ID0ge307XG4gICAgZm9yIChjb25zdCBhcmcgb2YgYXJncykge1xuICAgICAgY29uc3Qga2V5ID0gYXJnLm5hbWUuc3BsaXQoXCI6XCIpWzFdO1xuICAgICAgaWYgKHRoaXMubW9kZSA9PT0gXCJkZXZlbG9wbWVudFwiICYmIC9eb24vaS50ZXN0KGtleSkgJiZcbiAgICAgICAgICAvXlxccypbXFx3JC5dK1xccypcXCguKlxcKVxccyokLy50ZXN0KGFyZy52YWx1ZSkgJiYgIWFyZy52YWx1ZS5pbmNsdWRlcyhcIj0+XCIpKSB7XG4gICAgICAgIGNvbnNvbGUud2FybihgW0thc3Blcl0gQDoke2tleX09XCIke2FyZy52YWx1ZX1cIiBydW5zIGR1cmluZyByZW5kZXIuIFBhc3MgYSBoYW5kbGVyLmApO1xuICAgICAgfVxuICAgICAgcmVzdWx0W2tleV0gPSB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoYXJnLnZhbHVlLCB1bmRlZmluZWQsIFwicmVmZXJlbmNlXCIpO1xuICAgIH1cbiAgICByZXR1cm4gcmVzdWx0O1xuICB9XG5cbiAgLy8gVGhlIGRldmVsb3BtZW50IGhvdC1yZXBsYWNlbWVudCBlbmdpbmUgZGlzcG9zZXMgYSBob3N0IGluZGVwZW5kZW50bHkuXG4gIHByaXZhdGUgZGVzdHJveUluc3RhbmNlKG5vZGU6IE5vZGUpIHsgZGVzdHJveUluc3RhbmNlKG5vZGUpOyB9XG5cbiAgcHVibGljIGRlc3Ryb3koY29udGFpbmVyOiBFbGVtZW50KTogdm9pZCB7XG4gICAgZGVzdHJveUNoaWxkcmVuKGNvbnRhaW5lcik7XG4gIH1cblxuICBwdWJsaWMgbW91bnRSb290KGNvbnRhaW5lcjogRWxlbWVudCwgdGFnOiBzdHJpbmcsIGFyZ3M6IFJlY29yZDxzdHJpbmcsIHVua25vd24+ID0ge30pIHtcbiAgICBjb25zdCBub2RlcyA9IHRoaXMucmVzb2x2ZU5vZGVzKHRhZyk7XG4gICAgY29uc3QgQ2xhc3MgPSB0aGlzLnJlZ2lzdHJ5W3RhZ10uY29tcG9uZW50IGFzIENvbXBvbmVudENsYXNzO1xuICAgIHJldHVybiB0aGlzLm1vdW50SG9zdChjb250YWluZXIsIHRhZywgQ2xhc3MsIGFyZ3MsIG5vZGVzKTtcbiAgfVxuXG4gIHB1YmxpYyBtb3VudENvbXBvbmVudChDbGFzczogQ29tcG9uZW50Q2xhc3MsIGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHBhcmFtczogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHt9LCBjdXJyZW50PzogKCkgPT4gYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG5vZGVzID0gcGFyc2VDb21wb25lbnQoQ2xhc3MpO1xuICAgIHRoaXMubW91bnRIb3N0KGNvbnRhaW5lciwgXCJkaXZcIiwgQ2xhc3MsIHsgcGFyYW1zOiBwYXJhbXMgfSwgbm9kZXMsIGN1cnJlbnQpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3VudEhvc3QoY29udGFpbmVyOiBFbGVtZW50LCB0YWc6IHN0cmluZywgQ2xhc3M6IENvbXBvbmVudENsYXNzLCBhcmdzOiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiwgbm9kZXM6IEtOb2RlLktOb2RlW10sIGN1cnJlbnQ/OiAoKSA9PiBib29sZWFuKSB7XG4gICAgY29uc3QgaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQodGFnKTtcbiAgICBjb25zdCBtb3VudCA9IGNsYWltKGNvbnRhaW5lcik7XG4gICAgaWYgKCFtb3VudCkgcmV0dXJuO1xuICAgIGNvbnN0IHN0YWxlID0gKCkgPT4gbW91bnRzLmdldChjb250YWluZXIpICE9PSBtb3VudCB8fCAoY3VycmVudCAmJiAhY3VycmVudCgpKTtcbiAgICBjb25zdCBpbnN0YW5jZSA9IHRoaXMuY3JlYXRlSW5zdGFuY2UoQ2xhc3MsIGhvc3QsIGFyZ3MpO1xuICAgIC8vIEEgY29uc3RydWN0b3Igb3Igb25EZXN0cm95IGhvb2sgY2FuIHN5bmNocm9ub3VzbHkgbmF2aWdhdGUgYWdhaW4uXG4gICAgaWYgKHN0YWxlKCkpIHtcbiAgICAgIHRoaXMuZGVzdHJveUluc3RhbmNlKGhvc3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBwcmV2aW91cyA9IGZpcnN0Q2hpbGQoY29udGFpbmVyKTtcbiAgICB0aGlzLmRlc3Ryb3koY29udGFpbmVyKTtcbiAgICBpZiAoc3RhbGUoKSkge1xuICAgICAgaWYgKHByZXZpb3VzKSBkZXRhY2gocHJldmlvdXMsIGNvbnRhaW5lcik7XG4gICAgICB0aGlzLmRlc3Ryb3lJbnN0YW5jZShob3N0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgcmVwbGFjZUNoaWxkcmVuKGNvbnRhaW5lciwgaG9zdCk7XG4gICAgaWYgKHN0YWxlKCkpIHsgcmVtb3ZlTm9kZShob3N0KTsgcmV0dXJuOyB9XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMucmVuZGVyQ29tcG9uZW50SW5zdGFuY2UoaW5zdGFuY2UsIG5vZGVzLCBob3N0KTtcbiAgICAgIHJldHVybiBpbnN0YW5jZTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgcmVtb3ZlTm9kZShob3N0KTtcbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBleHRyYWN0Um91dGVzKGNoaWxkcmVuOiBLTm9kZS5LTm9kZVtdLCBwYXJlbnRHdWFyZD86ICgpID0+IFByb21pc2U8Ym9vbGVhbj4sIHNjb3BlPzogU2NvcGUpOiBSb3V0ZUNvbmZpZ1tdIHtcbiAgICByZXR1cm4gdGVtcGxhdGVSb3V0ZXMoY2hpbGRyZW4sIHNvdXJjZSA9PiB0aGlzLmludGVycHJldGVyLmV4ZWN1dGUoc291cmNlLCBzY29wZSksIHBhcmVudEd1YXJkID8gW3BhcmVudEd1YXJkXSA6IFtdKTtcbiAgfVxuXG4gIHB1YmxpYyB2aXNpdERvY3R5cGVLTm9kZShfbm9kZTogS05vZGUuRG9jdHlwZSk6IHZvaWQge1xuICAgIHJldHVybjtcbiAgICAvLyByZXR1cm4gZG9jdW1lbnQuaW1wbGVtZW50YXRpb24uY3JlYXRlRG9jdW1lbnRUeXBlKFwiaHRtbFwiLCBcIlwiLCBcIlwiKTtcbiAgfVxuXG4gIHB1YmxpYyBlcnJvcihjb2RlOiBLRXJyb3JDb2RlVHlwZSwgYXJnczogYW55LCB0YWdOYW1lPzogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBhcmdzID09PSBcInN0cmluZ1wiKSBhcmdzID0geyBtZXNzYWdlOiBhcmdzLnJlcGxhY2UoXCJSdW50aW1lIEVycm9yOiBcIiwgXCJcIikgfTtcbiAgICB0aHJvdyBuZXcgS2FzcGVyRXJyb3IoY29kZSwgYXJncywgeyB0YWc6IHRhZ05hbWUgfSk7XG4gIH1cbn1cbiIsImltcG9ydCB7IENvbXBvbmVudENsYXNzLCBDb21wb25lbnRSZWdpc3RyeSB9IGZyb20gXCIuL2NvbXBvbmVudFwiO1xuaW1wb3J0IHsgVGVtcGxhdGVQYXJzZXIgfSBmcm9tIFwiLi90ZW1wbGF0ZS1wYXJzZXJcIjtcbmltcG9ydCB7IFRyYW5zcGlsZXIgfSBmcm9tIFwiLi90cmFuc3BpbGVyXCI7XG5pbXBvcnQgKiBhcyBLRXJyb3JDb2RlIGZyb20gXCIuL3R5cGVzL2NvZGVzXCI7XG5pbXBvcnQgeyBLYXNwZXJFcnJvciB9IGZyb20gXCIuL3R5cGVzL2Vycm9yXCI7XG5pbXBvcnQgdHlwZSB7IEVycm9ySGFuZGxlckZuIH0gZnJvbSBcIi4vZXJyb3ItaGFuZGxlclwiO1xuXG5mdW5jdGlvbiBpbXBvcnRlZChtOiBSZWNvcmQ8c3RyaW5nLCBDb21wb25lbnRDbGFzcz4pIHtcbiAgcmV0dXJuIE9iamVjdC52YWx1ZXMobSlbMF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsYXp5KFxuICBpbXBvcnRlcjogKCkgPT4gUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCBDb21wb25lbnRDbGFzcz4+XG4pOiB7IGNvbXBvbmVudDogKCkgPT4gUHJvbWlzZTxDb21wb25lbnRDbGFzcz47IGxhenk6IHRydWUgfSB7XG4gIHJldHVybiB7XG4gICAgbGF6eTogdHJ1ZSxcbiAgICBjb21wb25lbnQ6ICgpID0+IGltcG9ydGVyKCkudGhlbihpbXBvcnRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBleGVjdXRlKHNvdXJjZTogc3RyaW5nKTogc3RyaW5nIHtcbiAgY29uc3QgcGFyc2VyID0gbmV3IFRlbXBsYXRlUGFyc2VyKCk7XG4gIHRyeSB7XG4gICAgY29uc3Qgbm9kZXMgPSBwYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgICByZXR1cm4gSlNPTi5zdHJpbmdpZnkobm9kZXMpO1xuICB9IGNhdGNoIChlKSB7XG4gICAgcmV0dXJuIEpTT04uc3RyaW5naWZ5KFtlIGluc3RhbmNlb2YgRXJyb3IgPyBlLm1lc3NhZ2UgOiBTdHJpbmcoZSldKTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJhbnNwaWxlKFxuICBzb3VyY2U6IHN0cmluZyxcbiAgZW50aXR5PzogeyBba2V5OiBzdHJpbmddOiBhbnkgfSxcbiAgY29udGFpbmVyPzogSFRNTEVsZW1lbnQsXG4gIHJlZ2lzdHJ5PzogQ29tcG9uZW50UmVnaXN0cnlcbik6IE5vZGUge1xuICBjb25zdCBwYXJzZXIgPSBuZXcgVGVtcGxhdGVQYXJzZXIoKTtcbiAgY29uc3Qgbm9kZXMgPSBwYXJzZXIucGFyc2Uoc291cmNlKTtcbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKHsgcmVnaXN0cnk6IHJlZ2lzdHJ5IH0pO1xuICBjb25zdCByZXN1bHQgPSB0cmFuc3BpbGVyLnRyYW5zcGlsZShub2RlcywgZW50aXR5IHx8IHt9LCBjb250YWluZXIpO1xuICByZXR1cm4gcmVzdWx0O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEthc3BlckNvbmZpZyB7XG4gIHJvb3Q/OiBzdHJpbmcgfCBIVE1MRWxlbWVudDtcbiAgZW50cnk/OiBzdHJpbmc7XG4gIGFyZ3M/OiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmVnaXN0cnk6IENvbXBvbmVudFJlZ2lzdHJ5O1xuICBtb2RlPzogXCJkZXZlbG9wbWVudFwiIHwgXCJwcm9kdWN0aW9uXCI7XG4gIG9uRXJyb3I/OiBFcnJvckhhbmRsZXJGbjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJvb3RzdHJhcChjb25maWc6IEthc3BlckNvbmZpZykge1xuICBjb25zdCByb290ID1cbiAgICB0eXBlb2YgY29uZmlnLnJvb3QgPT09IFwic3RyaW5nXCJcbiAgICAgID8gZG9jdW1lbnQucXVlcnlTZWxlY3Rvcihjb25maWcucm9vdClcbiAgICAgIDogY29uZmlnLnJvb3Q7XG5cbiAgaWYgKCFyb290KSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5ST09UX0VMRU1FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyByb290OiBjb25maWcucm9vdCB9XG4gICAgKTtcbiAgfVxuXG4gIGNvbnN0IGVudHJ5VGFnID0gY29uZmlnLmVudHJ5IHx8IFwia2FzcGVyLWFwcFwiO1xuICBjb25zdCBzZWxlY3RlZCA9IGNvbmZpZy5yZWdpc3RyeVtlbnRyeVRhZ107XG4gIGlmICghc2VsZWN0ZWQgfHwgc2VsZWN0ZWQgPT09ICh7fSBhcyBDb21wb25lbnRSZWdpc3RyeSlbZW50cnlUYWddKSB7XG4gICAgdGhyb3cgbmV3IEthc3BlckVycm9yKFxuICAgICAgS0Vycm9yQ29kZS5FTlRSWV9DT01QT05FTlRfTk9UX0ZPVU5ELFxuICAgICAgeyB0YWc6IGVudHJ5VGFnIH1cbiAgICApO1xuICB9XG5cbiAgY29uc3QgdHJhbnNwaWxlciA9IG5ldyBUcmFuc3BpbGVyKGNvbmZpZyk7XG5cbiAgaWYgKGNvbmZpZy5tb2RlKSB7XG4gICAgdHJhbnNwaWxlci5tb2RlID0gY29uZmlnLm1vZGU7XG4gIH1cblxuICByZXR1cm4gdHJhbnNwaWxlci5tb3VudFJvb3Qocm9vdCwgZW50cnlUYWcsIGNvbmZpZy5hcmdzKTtcbn1cbiIsImltcG9ydCB0eXBlIHsgQ29tcG9uZW50LCBDb21wb25lbnRDbGFzcywgQ29tcG9uZW50UmVnaXN0cnkgfSBmcm9tIFwiLi9jb21wb25lbnRcIjtcbmltcG9ydCB7IGNsZWFyIH0gZnJvbSBcIi4vbW91bnRcIjtcbmltcG9ydCB7IHJldGlyaW5nIH0gZnJvbSBcIi4vZG9tLWxpZmVjeWNsZVwiO1xuaW1wb3J0IHsgYm9vdHN0cmFwIH0gZnJvbSBcIi4va2FzcGVyXCI7XG5pbXBvcnQgeyBzaWduYWwsIHR5cGUgU2lnbmFsIH0gZnJvbSBcIi4vc2lnbmFsXCI7XG5cbmV4cG9ydCBpbnRlcmZhY2UgRWxlbWVudE9wdGlvbnMge1xuICBhdHRyaWJ1dGVzPzogcmVhZG9ubHkgc3RyaW5nW107XG4gIHJlZ2lzdHJ5PzogQ29tcG9uZW50UmVnaXN0cnk7XG4gIG1vZGU/OiBcImRldmVsb3BtZW50XCIgfCBcInByb2R1Y3Rpb25cIjtcbn1cblxuLyoqIEFkYXB0IGEgY29tcG9uZW50IHRvIHRoZSBuYXRpdmUgQ3VzdG9tIEVsZW1lbnRzIHJlZ2lzdHJ5IGluIGEgYnJvd3Nlci4gKi9cbmV4cG9ydCBmdW5jdGlvbiBrYXNwZXJFbGVtZW50KGNvbXBvbmVudDogQ29tcG9uZW50Q2xhc3MsIG9wdGlvbnM6IEVsZW1lbnRPcHRpb25zID0ge30pOiB0eXBlb2YgSFRNTEVsZW1lbnQge1xuICBjb25zdCBuYW1lcyA9IFsuLi5uZXcgU2V0KG9wdGlvbnMuYXR0cmlidXRlcyldO1xuICByZXR1cm4gY2xhc3MgZXh0ZW5kcyBIVE1MRWxlbWVudCB7XG4gICAgc3RhdGljIG9ic2VydmVkQXR0cmlidXRlcyA9IG5hbWVzO1xuICAgIHByaXZhdGUgYXBwPzogQ29tcG9uZW50O1xuICAgIHByaXZhdGUgcmV0cnlpbmc/OiBib29sZWFuO1xuICAgIHByaXZhdGUgaW5wdXRzPzogUmVjb3JkPHN0cmluZywgU2lnbmFsPHN0cmluZyB8IG51bGw+PjtcblxuICAgIGNvbm5lY3RlZENhbGxiYWNrKCkge1xuICAgICAgaWYgKCF0aGlzLmlzQ29ubmVjdGVkKSByZXR1cm47XG4gICAgICAvLyBBbiBlbmNsb3NpbmcgYXBwIGNhbiB0ZWFyIGRvd24gb3VyIGhvc3QgYmVmb3JlIGRpc2Nvbm5lY3Qgc2V0dGxlcy5cbiAgICAgIC8vIEFuIGlucHV0IG1hcCB3aXRoIG5vIGFwcCBtZWFucyBzZXR1cCBvciB0ZWFyZG93biBpcyBpbiBwcm9ncmVzcy5cbiAgICAgIGlmICh0aGlzLmlucHV0cyAmJiAhdGhpcy5hcHA/LiRhYm9ydENvbnRyb2xsZXIuc2lnbmFsLmFib3J0ZWQpIHJldHVybjtcbiAgICAgIGlmIChyZXRpcmluZy5pbmNsdWRlcyh0aGlzKSkgcmV0dXJuIHF1ZXVlTWljcm90YXNrKCgpID0+IHRoaXMuY29ubmVjdGVkQ2FsbGJhY2soKSk7XG4gICAgICB0aGlzLmFwcCA9IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGZvciAoY29uc3QgbmFtZSBvZiBuYW1lcykgdGhpcy5pbnB1dHNbbmFtZV0gPSBzaWduYWwodGhpcy5nZXRBdHRyaWJ1dGUobmFtZSkpO1xuICAgICAgICB0aGlzLmFwcCA9IGJvb3RzdHJhcCh7XG4gICAgICAgICAgcm9vdDogdGhpcyxcbiAgICAgICAgICBlbnRyeTogXCJrYXNwZXJcIixcbiAgICAgICAgICByZWdpc3RyeTogeyAuLi5vcHRpb25zLnJlZ2lzdHJ5LCBrYXNwZXI6IHsgY29tcG9uZW50OiBjb21wb25lbnQgfSB9LFxuICAgICAgICAgIGFyZ3M6IHRoaXMuaW5wdXRzLFxuICAgICAgICAgIG1vZGU6IG9wdGlvbnMubW9kZSxcbiAgICAgICAgfSk7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBpZiAoIXRoaXMuYXBwKSB0aGlzLmlucHV0cyA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBhdHRyaWJ1dGVDaGFuZ2VkQ2FsbGJhY2sobmFtZTogc3RyaW5nLCBfb2xkVmFsdWU6IHN0cmluZyB8IG51bGwsIHZhbHVlOiBzdHJpbmcgfCBudWxsKSB7XG4gICAgICBjb25zdCBpbnB1dCA9IHRoaXMuaW5wdXRzPy5bbmFtZV07XG4gICAgICBpZiAoaW5wdXQpIGlucHV0LnZhbHVlID0gdmFsdWU7XG4gICAgfVxuXG4gICAgZGlzY29ubmVjdGVkQ2FsbGJhY2soKSB7XG4gICAgICAvLyBBIHN5bmNocm9ub3VzIERPTSBtb3ZlIGFsc28gdHJpZ2dlcnMgZGlzY29ubmVjdCBhbmQgcmVjb25uZWN0LlxuICAgICAgLy8gSW5wdXRzIGV4aXN0IGJlZm9yZSBib290c3RyYXAgcmV0dXJucywgZXZlbiBkdXJpbmcgb25Nb3VudC5cbiAgICAgIC8vIEEgcmV0cnkgdGhhdCByZXRpcmVzIGl0c2VsZiBhZ2FpbiBtdXN0IG5vdCBsb29wIGluIG1pY3JvdGFza3MuXG4gICAgICBjb25zdCBwcmV2aW91cyA9IHRoaXMuaW5wdXRzO1xuICAgICAgY29uc3QgcmV0cnkgPSAhdGhpcy5yZXRyeWluZztcbiAgICAgIHF1ZXVlTWljcm90YXNrKCgpID0+IHtcbiAgICAgICAgY29uc3QgYXBwID0gdGhpcy5hcHA7XG4gICAgICAgIGlmICghYXBwIHx8IHByZXZpb3VzICE9PSB0aGlzLmlucHV0cykgcmV0dXJuO1xuICAgICAgICBpZiAoIXRoaXMuaXNDb25uZWN0ZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IGF0dHJpYnV0ZSB3cml0ZXJzIGJlZm9yZSB0ZWFyZG93bi4gQSBzeW5jaHJvbm91cyBtb3ZlXG4gICAgICAgICAgLy8gZnJvbSBvbkRlc3Ryb3kgd2lsbCBiZSBoYW5kbGVkIGJ5IHRoZSBzYW1lIHJldHJ5IGJlbG93LlxuICAgICAgICAgIHRoaXMuYXBwID0gdW5kZWZpbmVkO1xuICAgICAgICAgIHRoaXMuaW5wdXRzID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgaWYgKCFjbGVhcihhcHAudHJhbnNwaWxlciwgdGhpcykpIHJldHVybjtcbiAgICAgICAgICB9IGZpbmFsbHkgeyB0aGlzLmlucHV0cyA9IHVuZGVmaW5lZDsgfVxuICAgICAgICB9XG4gICAgICAgIGlmIChyZXRyeSAmJiB0aGlzLmlzQ29ubmVjdGVkICYmIGFwcC4kYWJvcnRDb250cm9sbGVyLnNpZ25hbC5hYm9ydGVkKSB7XG4gICAgICAgICAgdGhpcy5yZXRyeWluZyA9IHRydWU7XG4gICAgICAgICAgdHJ5IHsgdGhpcy5jb25uZWN0ZWRDYWxsYmFjaygpOyB9IGZpbmFsbHkgeyB0aGlzLnJldHJ5aW5nID0gZmFsc2U7IH1cbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9O1xufVxuIl0sIm5hbWVzIjpbInRleHQiLCJTZXQiLCJUZW1wbGF0ZSIsIlN0cmluZyIsIk51bWJlciIsIlBpcGVsaW5lIiwiRGVidWciLCJOZXciLCJUeXBlb2YiLCJWb2lkIiwiVG9rZW5UeXBlLkVvZiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9UT0tFTiIsIlRva2VuVHlwZS5JZGVudGlmaWVyIiwiVG9rZW5UeXBlLldpdGgiLCJUb2tlblR5cGUuT2YiLCJFeHByLkVhY2giLCJUb2tlblR5cGUuU2VtaWNvbG9uIiwiVG9rZW5UeXBlLkVxdWFsIiwiRXhwci5CaW5hcnkiLCJFeHByLlZhcmlhYmxlIiwiRXhwci5Bc3NpZ24iLCJFeHByLkdldCIsIkV4cHIuU2V0IiwiS0Vycm9yQ29kZS5JTlZBTElEX0xWQUxVRSIsIlRva2VuVHlwZS5QaXBlbGluZSIsIkV4cHIuUGlwZWxpbmUiLCJUb2tlblR5cGUuUXVlc3Rpb24iLCJUb2tlblR5cGUuQ29sb24iLCJFeHByLlRlcm5hcnkiLCJUb2tlblR5cGUuUXVlc3Rpb25RdWVzdGlvbiIsIkV4cHIuTnVsbENvYWxlc2NpbmciLCJOb2RlIiwiVG9rZW5UeXBlLkFuZCIsIlRva2VuVHlwZS5PciIsIkV4cHIuTG9naWNhbCIsIlRva2VuVHlwZS5UeXBlb2YiLCJUb2tlblR5cGUuTWludXMiLCJUb2tlblR5cGUuQmFuZyIsIlRva2VuVHlwZS5UaWxkZSIsIlRva2VuVHlwZS5Eb2xsYXIiLCJUb2tlblR5cGUuUGx1c1BsdXMiLCJUb2tlblR5cGUuTWludXNNaW51cyIsIkV4cHIuVHlwZW9mIiwiRXhwci5VbmFyeSIsIkV4cHIuUG9zdGZpeCIsIlRva2VuVHlwZS5OZXciLCJUb2tlblR5cGUuUXVlc3Rpb25Eb3QiLCJUb2tlblR5cGUuTGVmdFBhcmVuIiwiVG9rZW5UeXBlLlJpZ2h0UGFyZW4iLCJFeHByLk5ldyIsIkV4cHIuQ2FsbCIsIlRva2VuVHlwZS5MZWZ0QnJhY2tldCIsIlRva2VuVHlwZS5SaWdodEJyYWNrZXQiLCJUb2tlblR5cGUuRG90IiwiRXhwci5LZXkiLCJUb2tlblR5cGUuQ29tbWEiLCJUb2tlblR5cGUuQXJyb3ciLCJUb2tlblR5cGUuRG90RG90RG90IiwiRXhwci5TcHJlYWQiLCJUb2tlblR5cGUuUmlnaHRCcmFjZSIsIlRva2VuVHlwZS5GYWxzZSIsIkV4cHIuTGl0ZXJhbCIsIlRva2VuVHlwZS5UcnVlIiwiVG9rZW5UeXBlLk51bGwiLCJUb2tlblR5cGUuVW5kZWZpbmVkIiwiVG9rZW5UeXBlLk51bWJlciIsIlRva2VuVHlwZS5TdHJpbmciLCJUb2tlblR5cGUuVGVtcGxhdGUiLCJFeHByLlRlbXBsYXRlIiwiRXhwci5BcnJvd0Z1bmN0aW9uIiwiRXhwci5Hcm91cGluZyIsIlRva2VuVHlwZS5MZWZ0QnJhY2UiLCJFeHByLkxpc3QiLCJUb2tlblR5cGUuVm9pZCIsIkV4cHIuVm9pZCIsIlRva2VuVHlwZS5EZWJ1ZyIsIkV4cHIuRGVidWciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX0VYUFJFU1NJT04iLCJFeHByLkRpY3Rpb25hcnkiLCJLRXJyb3JDb2RlLklOVkFMSURfRElDVElPTkFSWV9LRVkiLCJLRXJyb3JDb2RlLlVOVEVSTUlOQVRFRF9DT01NRU5UIiwiS0Vycm9yQ29kZS5VTlRFUk1JTkFURURfU1RSSU5HIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0NIQVJBQ1RFUiIsInNpZ25hbCIsImVycm9yIiwicGVuZGluZyIsImhpc3RvcnkiLCJxdWV1ZSIsImZsdXNoIiwiS0Vycm9yQ29kZS5DSVJDVUxBUl9DT01QVVRFRCIsIndhdGNoIiwiaW1wb3J0ZWQiLCJQYXJzZXIiLCJLRXJyb3JDb2RlLk5PVF9BX0ZVTkNUSU9OIiwibG9jYWxzIiwiS0Vycm9yQ29kZS5JTlZBTElEX1BSRUZJWF9SVkFMVUUiLCJLRXJyb3JDb2RlLklOVkFMSURfUE9TVEZJWF9MVkFMVUUiLCJUb2tlblR5cGUuTWludXNFcXVhbCIsIlRva2VuVHlwZS5TbGFzaCIsIlRva2VuVHlwZS5TbGFzaEVxdWFsIiwiVG9rZW5UeXBlLlN0YXIiLCJUb2tlblR5cGUuU3RhckVxdWFsIiwiVG9rZW5UeXBlLlBlcmNlbnQiLCJUb2tlblR5cGUuUGVyY2VudEVxdWFsIiwiVG9rZW5UeXBlLlBsdXMiLCJUb2tlblR5cGUuUGx1c0VxdWFsIiwiVG9rZW5UeXBlLlBpcGUiLCJUb2tlblR5cGUuQ2FyZXQiLCJUb2tlblR5cGUuR3JlYXRlciIsIlRva2VuVHlwZS5HcmVhdGVyRXF1YWwiLCJUb2tlblR5cGUuTGVzcyIsIlRva2VuVHlwZS5MZXNzRXF1YWwiLCJUb2tlblR5cGUuRXF1YWxFcXVhbCIsIlRva2VuVHlwZS5FcXVhbEVxdWFsRXF1YWwiLCJUb2tlblR5cGUuQmFuZ0VxdWFsIiwiVG9rZW5UeXBlLkJhbmdFcXVhbEVxdWFsIiwiVG9rZW5UeXBlLkluc3RhbmNlb2YiLCJUb2tlblR5cGUuSW4iLCJUb2tlblR5cGUuTGVmdFNoaWZ0IiwiVG9rZW5UeXBlLlJpZ2h0U2hpZnQiLCJLRXJyb3JDb2RlLlVOS05PV05fQklOQVJZX09QRVJBVE9SIiwiS0Vycm9yQ29kZS5VTktOT1dOX1VOQVJZX09QRVJBVE9SIiwiS0Vycm9yQ29kZS5OT1RfQV9DTEFTUyIsIm9ic2VydmUiLCJFbGVtZW50IiwiYXR0cmlidXRlcyIsImNoaWxkcmVuIiwiS0Vycm9yQ29kZS5VTkVYUEVDVEVEX0VPRiIsIktFcnJvckNvZGUuVU5FWFBFQ1RFRF9DTE9TSU5HX1RBRyIsIk5vZGUuRG9jdHlwZSIsIktFcnJvckNvZGUuRVhQRUNURURfQ0xPU0lOR19UQUciLCJLRXJyb3JDb2RlLkVYUEVDVEVEX1RBR19OQU1FIiwiS0Vycm9yQ29kZS5FWFBFQ1RFRF9DTE9TSU5HX0JSQUNLRVQiLCJOb2RlLkVsZW1lbnQiLCJLRXJyb3JDb2RlLkJMQU5LX0FUVFJJQlVURV9OQU1FIiwiTm9kZS5BdHRyaWJ1dGUiLCJOb2RlLlRleHQiLCJmYWlsdXJlcyIsImRpc3Bvc2VkIiwicmF3RWZmZWN0IiwicmF3Q29tcHV0ZWQiLCJiaW5kaW5ncyIsImVmZmVjdHMiLCJlbGVtZW50IiwiY2F1c2UiLCJLRXJyb3JDb2RlLlJVTlRJTUVfRVJST1IiLCJjaGVjayIsIktFcnJvckNvZGUuTUlTU0lOR19SRVFVSVJFRF9BVFRSIiwiZmFpbHVyZSIsInJlbW92ZSIsImNvbnRlbnQiLCJLRXJyb3JDb2RlLk1VTFRJUExFX1NUUlVDVFVSQUxfRElSRUNUSVZFUyIsInBhcmVudCIsIm1hdGNoIiwiS0Vycm9yQ29kZS5NSVNQTEFDRURfQ09ORElUSU9OQUwiLCJLRXJyb3JDb2RlLlJPT1RfRUxFTUVOVF9OT1Rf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
