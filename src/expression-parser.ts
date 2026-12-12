import * as KErrorCode from "./types/codes";
import { KasperError, KErrorCodeType } from "./types/error";
import * as Expr from "./types/expressions";
import { ASSIGNMENT, precedence, Token, type TokenType as TokenId } from "./types/token";
import * as TokenType from "./types/token-ids";

export class ExpressionParser {
  private current: number;
  private tokens: Token[];
  private source: string;

  public parse(tokens: Token[], source = ""): Expr.Expr[] {
    this.current = 0;
    this.tokens = tokens;
    this.source = source;
    if (this.peek().type === TokenType.Eof) return [];
    // Most bindings hold one expression. Grow the array only for additional statements.
    const expressions = [this.expression()];
    while (this.peek().type !== TokenType.Eof) {
      expressions.push(this.expression());
    }
    return expressions;
  }

  private match(type: TokenId): Token | undefined {
    if (this.peek().type === type) return this.advance();
  }

  private advance(): Token {
    const token = this.peek();
    if (token.type !== TokenType.Eof) this.current++;
    return token;
  }

  private peek(): Token {
    return this.tokens[this.current];
  }

  private previous(): Token {
    return this.tokens[this.current - 1];
  }

  private consume(type: TokenId, message: string): Token {
    const token = this.peek();
    if (token.type === type) return this.advance();
    return this.error(KErrorCode.UNEXPECTED_TOKEN, token, { message: message, token: token.lexeme });
  }

  private error(code: KErrorCodeType, token: Token, args: any = {}): any {
    throw new KasperError(code, args, { line: token.line, col: token.col, source: this.source });
  }

  public foreach(tokens: Token[], source = ""): Expr.Expr {
    this.source = source;
    this.current = 0;
    this.tokens = tokens;

    const name = this.consume(TokenType.Identifier, "Expected an @each variable");
    const key = this.match(TokenType.With)
      ? this.consume(TokenType.Identifier, 'Expected a name after "with"') : null;
    this.consume(TokenType.Of, 'Expected "of" in @each');
    const iterable = this.expression();
    this.consume(TokenType.Eof, "Expected end of @each");

    return new Expr.Each(name, key, iterable, name.line);
  }

  private expression(): Expr.Expr {
    const expression = this.assignment();
    while (this.match(TokenType.Semicolon)) { /* skip separators */ }
    return expression;
  }

  private assignment(): Expr.Expr {
    const expr: Expr.Expr = this.pipeline();
    if (precedence(this.peek().type) === ASSIGNMENT) {
      const operator = this.advance();
      const right = this.assignment();
      // Keep the original target in the compound operation. The interpreter
      // can then reuse its resolved receiver and index for the write.
      const value = operator.type === TokenType.Equal
        ? right : new Expr.Binary(expr, operator, right, operator.line);
      if (expr instanceof Expr.Variable) return new Expr.Assign(expr.name, value, expr.line);
      if (expr instanceof Expr.Get) return new Expr.Set(expr.entity, expr.key, value, expr.line);
      this.error(KErrorCode.INVALID_LVALUE, operator);
    }
    return expr;
  }

  private pipeline(): Expr.Expr {
    let expr = this.ternary();
    while (this.match(TokenType.Pipeline)) {
      const right = this.ternary();
      expr = new Expr.Pipeline(expr, right, expr.line);
    }
    return expr;
  }

  private ternary(): Expr.Expr {
    const expr = this.nullCoalescing();
    if (this.match(TokenType.Question)) {
      const thenExpr: Expr.Expr = this.ternary();
      this.consume(TokenType.Colon, `Expected ":" after ternary ? expression`);
      const elseExpr: Expr.Expr = this.ternary();
      return new Expr.Ternary(expr, thenExpr, elseExpr, expr.line);
    }
    return expr;
  }

  private nullCoalescing(): Expr.Expr {
    const expr = this.binary();
    if (this.match(TokenType.QuestionQuestion)) {
      const rightExpr: Expr.Expr = this.nullCoalescing();
      return new Expr.NullCoalescing(expr, rightExpr, expr.line);
    }
    return expr;
  }

  // Binary operators associate to the left.
  private binary(min = ASSIGNMENT + 1): Expr.Expr {
    let left = this.unary();
    while (true) {
      const rank = precedence(this.peek().type);
      if (rank < min) return left;
      const operator = this.advance();
      const right = this.binary(rank + 1);
      const Node = operator.type === TokenType.And || operator.type === TokenType.Or
        ? Expr.Logical : Expr.Binary;
      left = new Node(left, operator, right, operator.line);
    }
  }

  private unary(): Expr.Expr {
    switch (this.peek().type) {
      case TokenType.Typeof:
      case TokenType.Minus:
      case TokenType.Bang:
      case TokenType.Tilde:
      case TokenType.Dollar:
      case TokenType.PlusPlus:
      case TokenType.MinusMinus: {
        const operator = this.advance();
        const right: Expr.Expr = this.unary();
        return operator.type === TokenType.Typeof
          ? new Expr.Typeof(right, operator.line) : new Expr.Unary(operator, right, operator.line);
      }
    }
    const expr = this.call();
    const postfix = this.peek().type;
    if (postfix !== TokenType.PlusPlus && postfix !== TokenType.MinusMinus) return expr;
    this.advance();
    return new Expr.Postfix(expr, postfix === TokenType.PlusPlus ? 1 : -1, expr.line);
  }

  private call(): Expr.Expr {
    let construct = this.match(TokenType.New);
    let expr = this.primary();
    while (true) {
      const operator = this.peek();
      const optional = operator.type === TokenType.QuestionDot;
      if (optional) this.advance();
      const type = optional ? this.peek().type : operator.type;
      if (type === TokenType.LeftParen) {
        this.advance();
        // Only the first argument list belongs to the constructor.
        const args = this.entries(TokenType.RightParen, 'Expected ")" after arguments');
        const close = this.previous();
        expr = construct ? new Expr.New(expr, args, construct.line)
          : new Expr.Call(expr, close, args, close.line, optional);
        construct = undefined;
      } else if (type === TokenType.LeftBracket) {
        this.advance();
        const key = this.expression();
        this.consume(TokenType.RightBracket, 'Expected "]" after an index');
        expr = new Expr.Get(expr, key, operator.type, operator.line);
      } else if (optional || type === TokenType.Dot) {
        if (!optional) this.advance();
        const name = this.propertyName() ? this.advance()
          : this.consume(TokenType.Identifier, "Expect property name after '.'");
        expr = new Expr.Get(expr, new Expr.Key(name, name.line), operator.type, name.line);
      } else {
        return construct ? new Expr.New(expr, [], construct.line) : expr;
      }
    }
  }

  // Restore the opening position when the parentheses are a grouping.
  private arrowParams(): Token[] | undefined {
    const start = this.current;
    const params: Token[] = [];
    if (this.peek().type !== TokenType.RightParen) {
      do {
        const param = this.match(TokenType.Identifier);
        if (!param) {
          this.current = start;
          return;
        }
        params.push(param);
      } while (this.match(TokenType.Comma));
    }
    if (this.match(TokenType.RightParen) && this.match(TokenType.Arrow)) return params;
    this.current = start;
  }

  // Calls, lists and dictionaries share separator and spread syntax.
  private entries(close: TokenId, message: string): Expr.Expr[] {
    const values: Expr.Expr[] = [];
    if (this.peek().type !== close) {
      do {
        if (this.match(TokenType.DotDotDot)) {
          values.push(new Expr.Spread(this.expression(), this.previous().line));
        } else if (close === TokenType.RightBrace) {
          const key = this.propertyKey();
          const value = this.match(TokenType.Colon) ? this.expression() : new Expr.Variable(key, key.line);
          values.push(new Expr.Set(null, new Expr.Key(key, key.line), value, key.line));
        } else values.push(this.expression());
      } while (this.match(TokenType.Comma));
    }
    this.consume(close, message);
    return values;
  }

  private propertyName() {
    const token = this.peek();
    // The symbolic && and || tokens share IDs with keyword aliases.
    return token.type === TokenType.Identifier || (token.type >= TokenType.And && token.literal != null);
  }

  private primary(): Expr.Expr {
    const token = this.advance();
    const line = token.line;
    switch (token.type) {
      case TokenType.False: return new Expr.Literal(false, line);
      case TokenType.True: return new Expr.Literal(true, line);
      case TokenType.Null: return new Expr.Literal(null, line);
      case TokenType.Undefined: return new Expr.Literal(undefined, line);
      case TokenType.Number:
      case TokenType.String: return new Expr.Literal(token.literal, line);
      case TokenType.Template: return new Expr.Template(token.literal, line);
      case TokenType.Identifier:
        if (this.match(TokenType.Arrow)) return new Expr.ArrowFunction([token], this.expression(), line);
        return new Expr.Variable(token, line);
      case TokenType.LeftParen: {
        const params = this.arrowParams();
        if (params) return new Expr.ArrowFunction(params, this.expression(), this.previous().line);
        const expr = this.expression();
        this.consume(TokenType.RightParen, 'Expected ")" after expression');
        return new Expr.Grouping(expr, expr.line);
      }
      case TokenType.LeftBrace: return this.dictionary();
      case TokenType.LeftBracket: {
        const values = this.entries(TokenType.RightBracket, 'Expected "]" after array');
        return new Expr.List(values, values.length ? line : this.previous().line);
      }
      case TokenType.Void: return new Expr.Void(this.expression(), this.previous().line);
      case TokenType.Debug: return new Expr.Debug(this.expression(), this.previous().line);
      default: return this.error(KErrorCode.EXPECTED_EXPRESSION, token, { token: token.lexeme });
    }
  }

  public dictionary(): Expr.Expr {
    const line = this.previous().line;
    const properties = this.entries(TokenType.RightBrace, 'Expected "}" after object');
    return new Expr.Dictionary(properties, properties.length ? line : this.previous().line);
  }

  private propertyKey(): Token {
    const key = this.peek();
    const named = this.propertyName() && this.tokens[this.current + 1].type === TokenType.Colon;
    if (!named && key.type !== TokenType.Identifier && key.type !== TokenType.String && key.type !== TokenType.Number) {
      this.error(KErrorCode.INVALID_DICTIONARY_KEY, key, { token: key.lexeme });
    }
    return this.advance();
  }
}
