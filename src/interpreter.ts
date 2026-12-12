import { interpolationEnd } from "./interpolation";
import * as Expr from "./types/expressions";
import { Scanner } from "./scanner";
import { ExpressionParser as Parser } from "./expression-parser";
import { Scope, CallbackScope } from "./scope";
import * as TokenType from "./types/token-ids";
import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";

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

  private member(expr: Expr.Get, ref?: { receiver?: any }) {
    const receiver = expr.entity instanceof Expr.Variable ? this.evaluate(expr.entity) : this.chain(expr.entity);
    if (ref) ref.receiver = receiver;
    if (receiver === skipped || (receiver == null && expr.type === TokenType.QuestionDot)) return skipped;
    return receiver[this.evaluate(expr.key)];
  }

  private chain(expr: Expr.Expr, ref?: { receiver?: any }): any {
    let value;
    if (expr instanceof Expr.Get) {
      value = this.member(expr, ref);
    } else if (expr instanceof Expr.Call) {
      value = this.invoke(expr);
    } else if (ref && expr instanceof Expr.Grouping) {
      // Parentheses end optional chaining but preserve a method receiver.
      value = unwrap(this.chain(expr.expression, ref));
    } else {
      return this.evaluate(expr);
    }
    record(this.recordResults, expr, unwrap(value));
    return value;
  }

  private invoke({ callee: target, args, optional }: Pick<Expr.Call, "callee" | "args" | "optional">, initial?: any[]) {
    const ref: { receiver?: any } = {};
    const fn = this.chain(target, ref);
    if (fn === skipped || (optional && fn == null)) return skipped;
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
    const value = this.evaluate(expr.value);
    this.scope.set(expr.name.lexeme, value);
    return value;
  }

  public visitKeyExpr(expr: Expr.Key): any {
    return expr.name.literal;
  }

  public visitGetExpr(expr: Expr.Get): any {
    return unwrap(this.member(expr));
  }

  public visitSetExpr(expr: Expr.Set): any {
    const entity = this.evaluate(expr.entity);
    const key = this.evaluate(expr.key);
    const rhs = expr.value;
    // Compound assignments share the same target nodes with the binary
    // expression. An independent RHS must still evaluate its own operands.
    if (rhs instanceof Expr.Binary && rhs.left instanceof Expr.Get &&
        rhs.left.entity === expr.entity && rhs.left.key === expr.key) {
      const left = record(this.recordResults, rhs.left, entity[key]);
      return entity[key] = record(this.recordResults, rhs, this.binary(rhs, left));
    }
    return entity[key] = this.evaluate(rhs);
  }

  private update(target: Expr.Expr, increment: number, prefix: boolean) {
    let receiver: any, key: PropertyKey, value: any;
    if (target instanceof Expr.Variable) {
      value = this.evaluate(target);
    } else if (target instanceof Expr.Get) {
      receiver = this.evaluate(target.entity);
      key = this.evaluate(target.key);
      value = record(this.recordResults, target, receiver[key]);
    } else if (prefix) {
      return this.error(KErrorCode.INVALID_PREFIX_RVALUE, { right: target }, target.line);
    } else {
      return this.error(KErrorCode.INVALID_POSTFIX_LVALUE, { entity: target }, target.line);
    }

    const previous = increment === 1 ? value++ : value--;
    if (target instanceof Expr.Variable) this.scope.set(target.name.lexeme, value);
    else receiver[key] = value;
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
    // In `${{name}}` the dollar is a currency prefix on a legacy placeholder.
    const open = literal ? /\{\{|\$\{(?!\{)/g : /\{\{/g;
    let result = "", cursor = 0;
    while (open.test(text)) {
      const start = open.lastIndex;
      const end = interpolationEnd(text, start);
      if (end === start) continue;
      result += text.slice(cursor, start - 2) + resolve(text.slice(start, end), start);
      cursor = open.lastIndex = end + (text[start - 2] === "$" ? 1 : 2);
    }
    return result + text.slice(cursor);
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
    const left = this.evaluate(expr.left);

    return expr.operator.type === TokenType.Or
      ? left || this.evaluate(expr.right)
      : left && this.evaluate(expr.right);
  }

  public visitTernaryExpr(expr: Expr.Ternary): any {
    return this.evaluate(this.evaluate(expr.condition) ? expr.thenExpr : expr.elseExpr);
  }

  public visitNullCoalescingExpr(expr: Expr.NullCoalescing): any {
    const left = this.evaluate(expr.left);
    return left == null ? this.evaluate(expr.right) : left;
  }

  public visitGroupingExpr(expr: Expr.Grouping): any {
    return this.evaluate(expr.expression);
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

// The renderer reuses syntax trees across scopes. Standalone interpreters
// can record results on those trees, so only cache in this implementation.
export class TemplateInterpreter extends Interpreter {
  private expressions = new Map<string, Expr.Expr[]>();

  constructor() { super(false); }

  protected templateParse(source: string, each = false) {
    // Use the source directly on hot reads. Only foreach produces an Each
    // root, so the same text in the other grammar still gets validated.
    const cached = this.expressions.get(source);
    if (cached && (cached[0] instanceof Expr.Each) === each) return cached;
    const expressions = super.templateParse(source, each);
    if (this.expressions.size >= 512) this.expressions.delete(this.expressions.keys().next().value!);
    this.expressions.set(source, expressions);
    return expressions;
  }

  public execute(source: string, scope = this.scope, each = false, observe?: (value: unknown) => void) {
    const previous = this.scope;
    this.scope = scope;
    try {
      let result;
      for (const expression of this.templateParse(source, each)) {
        result = this.evaluate(expression);
        // A later statement can throw before the event handler returns.
        observe?.(result);
      }
      return result;
    } finally {
      this.scope = previous;
    }
  }

  public render(text: string) {
    return this.interpolateTemplate(text);
  }
}
