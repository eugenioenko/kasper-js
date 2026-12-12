import { interpolationEnd, scanInterpolations } from "./interpolation";
import * as Expr from "./types/expressions";
import { Scanner } from "./scanner";
import { ExpressionParser as Parser } from "./expression-parser";
import { Scope, CallbackScope, keyedArgs } from "./scope";
import * as TokenType from "./types/token-ids";
import { ASSIGNMENT, precedence } from "./types/token";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";
import { descriptor } from "./utils";
import { Signal } from "./signal";

// Only an unbroken member/call chain propagates a short circuit. A normal
// undefined result (including one from a method) still requires a new ?.
const skipped = Symbol();
const unwrap = (value: any) => value === skipped ? undefined : value;

function record(enabled: boolean, expr: Expr.Expr, result: any) {
  if (enabled) expr.result = result;
  return result;
}

export class Interpreter implements Expr.ExprVisitor<any> {
  public scope = new Scope();
  private scanner = new Scanner();
  private parser = new Parser();

  // Cached trees must never retain component instances or event objects.
  constructor(private recordResults = true) {}

  /** Evaluate one expression. A continuous member/call chain resolves as a unit. */
  public evaluate(expr: Expr.Expr): any {
    const result = expr.accept(this);
    if (this.recordResults) expr.result = result;
    return result;
  }

  protected read(value: any, _key?: Expr.Expr): any { return value; }

  // A binding or component argument can pass a live reference. Operators
  // consume its value instead. Standalone interpreters keep ordinary JS reads.
  protected raw(expr: Expr.Expr): any {
    return this.evaluate(expr);
  }

  private member(expr: Expr.Get, ref?: { receiver?: any }) {
    const receiver = this.receiver(expr);
    if (receiver === skipped || (receiver == null && expr.type === TokenType.QuestionDot)) return skipped;
    if (ref) ref.receiver = receiver;
    return receiver[this.memberKey(expr.key)];
  }

  protected memberKey(key: Expr.Expr) {
    return this.evaluate(key);
  }

  // Resolve before evaluating a computed key so optional access can skip it.
  private receiver(expr: Expr.Get | Expr.Set) {
    return this.read(this.chain(expr.entity), expr.key);
  }

  private chain(expr: Expr.Expr, ref?: { receiver?: any }): any {
    if (expr instanceof Expr.Variable) return this.raw(expr);
    let value;
    if (expr instanceof Expr.Get) {
      value = this.member(expr, ref);
    } else if (expr instanceof Expr.Call) {
      value = this.invoke(expr);
    } else if (ref && expr instanceof Expr.Grouping) {
      // Parentheses end optional chaining but preserve a method receiver.
      value = unwrap(this.chain(expr.expression, ref));
    } else {
      return this.raw(expr);
    }
    record(this.recordResults, expr, unwrap(value));
    return value;
  }

  private invoke({ callee: target, args, optional }: Pick<Expr.Call, "callee" | "args" | "optional">, initial?: any[]) {
    const ref: { receiver: unknown } = { receiver: undefined };
    const fn = this.read(this.chain(target, ref));
    if (fn === skipped || (optional && fn == null)) return skipped;
    // Fixed argument lists can go straight to apply. Pipelines prepend a
    // value, and even an invalid callee must evaluate its arguments first.
    if (!initial && typeof fn === "function") {
      if (!args.length) return Reflect.apply(fn, ref.receiver, []);
      if (args.length === 1 && !(args[0] instanceof Expr.Spread)) {
        return Reflect.apply(fn, ref.receiver, [this.evaluate(args[0])]);
      }
    }
    const values = this.values(args, initial);
    if (typeof fn !== "function") {
      const name = target instanceof Expr.Variable ? target.name.lexeme : undefined;
      this.error(KErrorCode.NOT_A_FUNCTION, { callee: name ?? fn, name: name }, target.line);
    }
    return Reflect.apply(fn, ref.receiver, values);
  }

  public visitPipelineExpr(expr: Expr.Pipeline): any {
    const args = [this.evaluate(expr.left)];
    const right = expr.right;
    return unwrap(this.invoke(right instanceof Expr.Call ? right : { callee: right, args: [], optional: false }, args));
  }

  public visitArrowFunctionExpr(expr: Expr.ArrowFunction): any {
    const capturedScope = this.scope;
    return (...args: any[]) => {
      const prev = this.scope;
      const locals = new CallbackScope(capturedScope);
      for (let i = 0; i < expr.params.length; i++) {
        locals.values[expr.params[i].lexeme] = args[i];
      }
      this.scope = locals;
      try {
        return this.evaluate(expr.body);
      } finally {
        this.scope = prev;
      }
    };
  }

  public error(code: KErrorCodeType, args: any = {}, line?: number, col?: number): void {
    throw new KasperError(code, args, { line: line, col: col });
  }

  public visitVariableExpr(expr: Expr.Variable): any {
    return this.scope.get(expr.name.lexeme);
  }

  public visitAssignExpr(expr: Expr.Assign): any {
    // A local declaration can name a signal for a later @bind.
    if (!(this.scope instanceof CallbackScope)) {
      const value = this.raw(expr.value);
      this.scope.set(expr.name.lexeme, value);
      return value;
    }
    return this.assign(expr);
  }

  public visitKeyExpr(expr: Expr.Key): any {
    return expr.name.literal;
  }

  public visitGetExpr(expr: Expr.Get): any {
    return unwrap(this.member(expr));
  }

  public visitSetExpr(expr: Expr.Set): any {
    return this.assign(expr);
  }

  // Resolve the target once, even for items[cursor++] += n. A plain
  // assignment must not invoke an arbitrary getter to discover its type.
  private target(expr: Expr.Assign | Expr.Set | Expr.Variable | Expr.Get) {
    if (expr instanceof Expr.Variable || expr instanceof Expr.Assign) {
      const key = expr.name.lexeme;
      return this.destination(this.scope.target(key), key);
    }
    return this.destination(this.receiver(expr), this.evaluate(expr.key));
  }

  protected destination(object: any, key: PropertyKey) {
    return { object: object, key: key };
  }

  private assign(expr: Expr.Assign | Expr.Set) {
    const { object, key } = this.target(expr);
    const rhs = expr.value;
    // Only compound assignments have a binary RHS with an assignment operator.
    if (rhs instanceof Expr.Binary && precedence(rhs.operator.type) === ASSIGNMENT) {
      const left = record(this.recordResults, rhs.left, object[key]);
      return object[key] = record(this.recordResults, rhs, this.binary(rhs, left));
    }
    return object[key] = this.evaluate(rhs);
  }

  private update(target: Expr.Expr, increment: number, prefix: boolean) {
    if (!(target instanceof Expr.Variable || target instanceof Expr.Get)) {
      return prefix
        ? this.error(KErrorCode.INVALID_PREFIX_RVALUE, { right: target }, target.line)
        : this.error(KErrorCode.INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
    }
    const { object, key } = this.target(target);
    let value = record(this.recordResults, target, object[key]);
    const previous = increment === 1 ? value++ : value--;
    object[key] = value;
    return prefix ? value : previous;
  }

  public visitPostfixExpr(expr: Expr.Postfix): any {
    return this.update(expr.entity, expr.increment, false);
  }

  private values(expressions: Expr.Expr[], values: any[] = []) {
    for (const expr of expressions) {
      if (expr instanceof Expr.Spread) values.push(...this.evaluate(expr.value));
      else values.push(this.evaluate(expr));
    }
    return values;
  }

  public visitListExpr(expr: Expr.List): any {
    return this.values(expr.value);
  }

  public visitSpreadExpr(expr: Expr.Spread): any {
    return this.evaluate(expr.value);
  }

  protected templateParse(source: string, each = false) {
    const tokens = this.scanner.scan(source);
    return each ? [this.parser.foreach(tokens, source)] : this.parser.parse(tokens, source);
  }

  protected static interpolate(text: string, resolve: (source: string, offset: number) => string, literal = false) {
    let result = "";
    const tail = scanInterpolations(text, literal, (before, source, start) => {
      result += before + resolve(source, start);
    });
    return result + tail;
  }

  protected interpolateTemplate(text: string, literal = false): string {
    return Interpreter.interpolate(text, source => {
      let result = "";
      for (const expression of this.templateParse(source)) result += String(this.evaluate(expression));
      return result;
    }, literal);
  }

  public visitTemplateExpr(expr: Expr.Template): any {
    return this.interpolateTemplate(expr.value, true);
  }

  public visitBinaryExpr(expr: Expr.Binary): any {
    return this.binary(expr, this.evaluate(expr.left));
  }

  private binary(expr: Expr.Binary, left: any) {
    const right = this.evaluate(expr.right);

    switch (expr.operator.type) {
      case TokenType.Minus:
      case TokenType.MinusEqual:
        return left - right;
      case TokenType.Slash:
      case TokenType.SlashEqual:
        return left / right;
      case TokenType.Star:
      case TokenType.StarEqual:
        return left * right;
      case TokenType.Percent:
      case TokenType.PercentEqual:
        return left % right;
      case TokenType.Plus:
      case TokenType.PlusEqual:
        return left + right;
      case TokenType.Pipe:
        return left | right;
      case TokenType.Caret:
        return left ^ right;
      case TokenType.Greater:
        return left > right;
      case TokenType.GreaterEqual:
        return left >= right;
      case TokenType.Less:
        return left < right;
      case TokenType.LessEqual:
        return left <= right;
      case TokenType.EqualEqual:
      case TokenType.EqualEqualEqual:
        return left === right;
      case TokenType.BangEqual:
      case TokenType.BangEqualEqual:
        return left !== right;
      case TokenType.Instanceof:
        return left instanceof right;
      case TokenType.In:
        return left in right;
      case TokenType.LeftShift:
        return left << right;
      case TokenType.RightShift:
        return left >> right;
      default:
        this.error(KErrorCode.UNKNOWN_BINARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null; // unreachable
    }
  }

  public visitLogicalExpr(expr: Expr.Logical): any {
    const left = this.raw(expr.left);
    const useLeft = expr.operator.type === TokenType.Or ? this.read(left) : !this.read(left);
    return useLeft ? left : this.raw(expr.right);
  }

  public visitTernaryExpr(expr: Expr.Ternary): any {
    return this.raw(this.evaluate(expr.condition) ? expr.thenExpr : expr.elseExpr);
  }

  public visitNullCoalescingExpr(expr: Expr.NullCoalescing): any {
    const left = this.raw(expr.left);
    return this.read(left) == null ? this.raw(expr.right) : left;
  }

  public visitGroupingExpr(expr: Expr.Grouping): any {
    return this.raw(expr.expression);
  }

  public visitLiteralExpr(expr: Expr.Literal): any {
    return expr.value;
  }

  public visitUnaryExpr(expr: Expr.Unary): any {
    switch (expr.operator.type) {
      case TokenType.Minus:
        return -this.evaluate(expr.right);
      case TokenType.Bang:
        return !this.evaluate(expr.right);
      case TokenType.Tilde:
        return ~this.evaluate(expr.right);
      case TokenType.PlusPlus:
      case TokenType.MinusMinus:
        return this.update(expr.right, expr.operator.type === TokenType.PlusPlus ? 1 : -1, true);
      default:
        this.error(KErrorCode.UNKNOWN_UNARY_OPERATOR, { operator: expr.operator }, expr.line);
        return null; // should be unreachable
    }
  }

  public visitCallExpr(expr: Expr.Call): any {
    return unwrap(this.invoke(expr));
  }

  public visitNewExpr(expr: Expr.New): any {
    const clazz = this.evaluate(expr.clazz);

    if (typeof clazz !== "function") {
      this.error(
        KErrorCode.NOT_A_CLASS,
        { clazz: clazz },
        expr.line
      );
    }

    return new clazz(...this.values(expr.args));
  }

  public visitDictionaryExpr(expr: Expr.Dictionary): any {
    const dict: any = {};
    for (const property of expr.properties) {
      if (property instanceof Expr.Spread) {
        Object.assign(dict, this.evaluate((property as Expr.Spread).value));
      } else {
        const key = this.evaluate((property as Expr.Set).key);
        const value = this.evaluate((property as Expr.Set).value);
        dict[key] = value;
      }
    }
    return dict;
  }

  public visitTypeofExpr(expr: Expr.Typeof): any {
    return typeof this.evaluate(expr.value);
  }

  public visitEachExpr(expr: Expr.Each): any {
    return [
      expr.name.lexeme,
      expr.key?.lexeme ?? null,
      this.evaluate(expr.iterable),
    ];
  }

  visitVoidExpr(expr: Expr.Void): any {
    this.evaluate(expr.value);
    return "";
  }

  visitDebugExpr(expr: Expr.Void): any {
    const result = this.evaluate(expr.value);
    console.log(result);
    return "";
  }
}

const cacheLimit = 512;
type Syntax = Expr.Expr[] | { parts: (string | Expr.Expr)[]; literal: boolean };

// The renderer reuses syntax trees across scopes. Standalone interpreters
// can record results on those trees, so only cache in this implementation.
export class TemplateInterpreter extends Interpreter {
  private syntax = new Map<string, Syntax>();

  constructor() { super(false); }

  public evaluate(expr: Expr.Expr) {
    return this.read(expr.accept(this));
  }

  protected raw(expr: Expr.Expr) {
    return expr.accept(this);
  }

  // Dotted template properties have a fixed string key. Computed keys
  // still evaluate in scope, only after the optional receiver check.
  protected memberKey(key: Expr.Expr) {
    return key instanceof Expr.Key ? key.name.literal : this.evaluate(key);
  }

  protected read(value: any, key?: Expr.Expr): any {
    if (!(value instanceof Signal)) return value;
    // Keep explicit .value and methods such as .peek() on the signal.
    if (key instanceof Expr.Key || key instanceof Expr.Literal) {
      const name = key instanceof Expr.Key ? key.name.lexeme : key.value;
      if (name === "value" || name === "peek" || name === "onChange" ||
          name === "writable" || name === "unsubscribe") return value;
    }
    return value.value;
  }

  protected destination(object: any, key: PropertyKey) {
    // Keyed component props can be stored behind framework-owned accessors.
    const field = keyedArgs.get(object) ? object[key] : descriptor(object, key)?.value;
    return field instanceof Signal ? { object: field, key: "value" } : { object: object, key: key };
  }

  protected templateParse(source: string, each = false) {
    // Use the source directly on hot reads. Only foreach produces an Each
    // root, so the same text in the other grammar still gets validated.
    const cached = this.syntax.get(source);
    if (Array.isArray(cached) && (cached[0] instanceof Expr.Each) === each) return cached;
    const expressions = super.templateParse(source, each);
    if (this.syntax.size >= cacheLimit) this.syntax.delete(this.syntax.keys().next().value!);
    this.syntax.set(source, expressions);
    return expressions;
  }

  public execute(source: string, scope = this.scope, mode?: "each" | "reference", observe?: (value: unknown) => void) {
    const previous = this.scope;
    this.scope = scope;
    try {
      let result;
      for (const expression of this.templateParse(source, mode === "each")) {
        result = mode === "reference" ? this.raw(expression) : this.evaluate(expression);
        // A later statement can throw before the event handler returns.
        observe?.(result);
      }
      return result;
    } finally {
      this.scope = previous;
    }
  }

  // Rows share syntax, never values. A single interpolation needs neither
  // a new delimiter scan nor an intermediate string on subsequent reads.
  private placeholders = new WeakMap<object, { text: string; expression: Expr.Expr }>();

  public render(node: { value: string }) {
    const text = node.value;
    const cached = this.placeholders.get(node);
    if (cached?.text === text) return String(this.evaluate(cached.expression));
    if (text.length > 4 && text.startsWith("{{") && interpolationEnd(text, 2) === text.length - 2) {
      const expressions = this.templateParse(text.slice(2, -2));
      if (expressions.length === 1) {
        this.placeholders.set(node, { text: text, expression: expressions[0] });
        return String(this.evaluate(expressions[0]));
      }
    }
    return this.mixed(text, false);
  }

  public visitTemplateExpr(expr: Expr.Template) {
    return this.mixed(expr.value, true);
  }

  private mixed(text: string, literal: boolean) {
    const cached = this.syntax.get(text);
    if (cached && !Array.isArray(cached) && cached.literal === literal) {
      let result = "";
      for (const part of cached.parts) result += typeof part === "string" ? part : String(this.evaluate(part));
      return result;
    }
    // Mixed text is optional. Once full, leave the space for expressions
    // instead of evicting them for every new label.
    if (this.syntax.size >= cacheLimit) return this.interpolateTemplate(text, literal);
    return this.prepare(text, literal);
  }

  private prepare(text: string, literal: boolean) {
    // Record syntax while evaluating from left to right. A later parse
    // error must not prevent earlier expressions from running.
    const parts: (string | Expr.Expr)[] = [];
    let value = "";
    const tail = scanInterpolations(text, literal, (before, source) => {
      if (before) parts.push(before);
      value += before;
      for (const expr of this.templateParse(source)) {
        parts.push(expr);
        value += String(this.evaluate(expr));
      }
    });
    // Parsing the expressions may itself have filled the cache.
    if (parts.length && this.syntax.size < cacheLimit) {
      if (tail) parts.push(tail);
      this.syntax.set(text, { parts: parts, literal: literal });
    }
    return value + tail;
  }
}
