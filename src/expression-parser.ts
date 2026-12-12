import { KasperError, KErrorCode, KErrorCodeType } from "./types/error";
import * as Expr from "./types/expressions";
import { Token, TokenType } from "./types/token";

function operatorRanks() {
  // Left-associative operators, from weakest to strongest binding.
  const ranks: number[] = [];
  [
    [TokenType.Or],
    [TokenType.And],
    [TokenType.Pipe],
    [TokenType.Caret],
    [TokenType.EqualEqual, TokenType.EqualEqualEqual, TokenType.BangEqual, TokenType.BangEqualEqual],
    [TokenType.Less, TokenType.LessEqual, TokenType.Greater, TokenType.GreaterEqual, TokenType.Instanceof, TokenType.In],
    [TokenType.LeftShift, TokenType.RightShift],
    [TokenType.Plus, TokenType.Minus],
    [TokenType.Star, TokenType.Slash, TokenType.Percent],
  ].forEach((group, index) => {
    for (const type of group) ranks[type] = index + 1;
  });
  return ranks;
}
const precedence = /* @__PURE__ */ operatorRanks();

export class ExpressionParser {
  private current: number;
  private tokens: Token[];
  private source: string;

  public parse(tokens: Token[], source = ""): Expr.Expr[] {
    this.current = 0;
    this.tokens = tokens;
    this.source = source;
    const expressions: Expr.Expr[] = [];
    while (!this.eof()) {
      expressions.push(this.expression());
    }
    return expressions;
  }

  private match(...types: TokenType[]): boolean {
    for (const type of types) {
      if (this.check(type)) {
        this.advance();
        return true;
      }
    }
    return false;
  }

  private advance(): Token {
    if (!this.eof()) {
      this.current++;
    }
    return this.previous();
  }

  private peek(): Token {
    return this.tokens[this.current];
  }

  private previous(): Token {
    return this.tokens[this.current - 1];
  }

  private check(type: TokenType): boolean {
    return this.peek().type === type;
  }

  private eof(): boolean {
    return this.check(TokenType.Eof);
  }

  private consume(type: TokenType, message: string): Token {
    if (this.check(type)) {
      return this.advance();
    }

    return this.error(
      KErrorCode.UNEXPECTED_TOKEN,
      this.peek(),
      { message: message, token: this.peek().lexeme }
    );
  }

  private error(code: KErrorCodeType, token: Token, args: any = {}): any {
    throw new KasperError(code, args, { line: token.line, col: token.col, source: this.source });
  }

  public foreach(tokens: Token[], source = ""): Expr.Expr {
    this.source = source;
    this.current = 0;
    this.tokens = tokens;

    const name = this.consume(
      TokenType.Identifier,
      `Expected an identifier inside "each" statement`
    );

    let key: Token = null;
    if (this.match(TokenType.With)) {
      key = this.consume(
        TokenType.Identifier,
        `Expected a "key" identifier after "with" keyword in foreach statement`
      );
    }

    this.consume(
      TokenType.Of,
      `Expected "of" keyword inside foreach statement`
    );
    const iterable = this.expression();
    this.consume(TokenType.Eof, "Expected the end of the each expression");

    return new Expr.Each(name, key, iterable, name.line);
  }

  private expression(): Expr.Expr {
    const expression: Expr.Expr = this.assignment();
    if (this.match(TokenType.Semicolon)) {
      // consume all semicolons
      // tslint:disable-next-line
      while (this.match(TokenType.Semicolon)) { /* consume semicolons */ }
    }
    return expression;
  }

  private assignment(): Expr.Expr {
    const expr: Expr.Expr = this.pipeline();
    if (
      this.match(
        TokenType.Equal,
        TokenType.PlusEqual,
        TokenType.MinusEqual,
        TokenType.StarEqual,
        TokenType.SlashEqual,
        TokenType.PercentEqual
      )
    ) {
      const operator = this.previous();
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

  private binary(min = 1): Expr.Expr {
    let left = this.unary();
    while (true) {
      const rank = precedence[this.peek().type];
      if (!rank || rank < min) return left;
      const operator = this.advance();
      const right = this.binary(rank + 1);
      const Node = operator.type === TokenType.And || operator.type === TokenType.Or
        ? Expr.Logical : Expr.Binary;
      left = new Node(left, operator, right, operator.line);
    }
  }

  private unary(): Expr.Expr {
    if (this.match(TokenType.Typeof)) {
      const operator: Token = this.previous();
      return new Expr.Typeof(this.unary(), operator.line);
    }
    if (
      this.match(
        TokenType.Minus,
        TokenType.Bang,
        TokenType.Tilde,
        TokenType.Dollar,
        TokenType.PlusPlus,
        TokenType.MinusMinus
      )
    ) {
      const operator: Token = this.previous();
      const right: Expr.Expr = this.unary();
      return new Expr.Unary(operator, right, operator.line);
    }
    const expr = this.call();
    if (this.match(TokenType.PlusPlus)) {
      return new Expr.Postfix(expr, 1, expr.line);
    }
    if (this.match(TokenType.MinusMinus)) {
      return new Expr.Postfix(expr, -1, expr.line);
    }
    return expr;
  }

  private call(): Expr.Expr {
    let construct = this.match(TokenType.New) ? this.previous() : null;
    let expr = this.primary();
    while (true) {
      const optional = this.match(TokenType.QuestionDot) ? this.previous() : null;
      if (this.match(TokenType.LeftParen)) {
        // Only the first argument list belongs to the constructor.
        expr = this.finishCall(expr, !!optional, construct);
        construct = null;
      } else if (this.match(TokenType.LeftBracket)) {
        expr = this.bracketGet(expr, optional ?? this.previous());
      } else if (optional || this.match(TokenType.Dot)) {
        expr = this.dotGet(expr, this.previous());
      } else {
        return construct ? new Expr.New(expr, [], construct.line) : expr;
      }
    }
  }

  private tokenAt(offset: number): TokenType {
    return this.tokens[this.current + offset]?.type;
  }

  private isArrowParams(): boolean {
    let i = this.current + 1; // skip (
    if (this.tokens[i]?.type === TokenType.RightParen) {
      return this.tokens[i + 1]?.type === TokenType.Arrow;
    }
    while (i < this.tokens.length) {
      if (this.tokens[i]?.type !== TokenType.Identifier) return false;
      i++;
      if (this.tokens[i]?.type === TokenType.RightParen) {
        return this.tokens[i + 1]?.type === TokenType.Arrow;
      }
      if (this.tokens[i]?.type !== TokenType.Comma) return false;
      i++;
    }
    return false;
  }

  private finishCall(callee: Expr.Expr, optional: boolean, construct: Token | null): Expr.Expr {
    const args: Expr.Expr[] = [];
    if (!this.check(TokenType.RightParen)) {
      do {
        if (this.match(TokenType.DotDotDot)) {
          args.push(new Expr.Spread(this.expression(), this.previous().line));
        } else {
          args.push(this.expression());
        }
      } while (this.match(TokenType.Comma));
    }
    const closeParen = this.consume(TokenType.RightParen, `Expected ")" after arguments`);
    if (construct) return new Expr.New(callee, args, construct.line);
    return new Expr.Call(callee, closeParen, args, closeParen.line, optional);
  }

  private propertyName() {
    const token = this.peek();
    // The symbolic && and || tokens share IDs with keyword aliases.
    return token.type === TokenType.Identifier || (token.type >= TokenType.And && token.literal != null);
  }

  private dotGet(expr: Expr.Expr, operator: Token): Expr.Expr {
    const name = this.propertyName() ? this.advance()
      : this.consume(TokenType.Identifier, "Expect property name after '.'");
    const key: Expr.Key = new Expr.Key(name, name.line);
    return new Expr.Get(expr, key, operator.type, name.line);
  }

  private bracketGet(expr: Expr.Expr, operator: Token): Expr.Expr {
    let key: Expr.Expr = null;

    if (!this.check(TokenType.RightBracket)) {
      key = this.expression();
    }

    this.consume(TokenType.RightBracket, `Expected "]" after an index`);
    return new Expr.Get(expr, key, operator.type, operator.line);
  }

  private primary(): Expr.Expr {
    if (this.match(TokenType.False)) {
      return new Expr.Literal(false, this.previous().line);
    }
    if (this.match(TokenType.True)) {
      return new Expr.Literal(true, this.previous().line);
    }
    if (this.match(TokenType.Null)) {
      return new Expr.Literal(null, this.previous().line);
    }
    if (this.match(TokenType.Undefined)) {
      return new Expr.Literal(undefined, this.previous().line);
    }
    if (this.match(TokenType.Number) || this.match(TokenType.String)) {
      return new Expr.Literal(this.previous().literal, this.previous().line);
    }
    if (this.match(TokenType.Template)) {
      return new Expr.Template(this.previous().literal, this.previous().line);
    }
    if (this.check(TokenType.Identifier) && this.tokenAt(1) === TokenType.Arrow) {
      const param = this.advance();
      this.advance(); // consume =>
      const body = this.expression();
      return new Expr.ArrowFunction([param], body, param.line);
    }
    if (this.match(TokenType.Identifier)) {
      const identifier = this.previous();
      return new Expr.Variable(identifier, identifier.line);
    }
    if (this.check(TokenType.LeftParen) && this.isArrowParams()) {
      this.advance(); // consume (
      const params: Token[] = [];
      if (!this.check(TokenType.RightParen)) {
        do {
          params.push(this.consume(TokenType.Identifier, "Expected parameter name"));
        } while (this.match(TokenType.Comma));
      }
      this.consume(TokenType.RightParen, `Expected ")"`);
      this.consume(TokenType.Arrow, `Expected "=>"`);
      const body = this.expression();
      return new Expr.ArrowFunction(params, body, this.previous().line);
    }
    if (this.match(TokenType.LeftParen)) {
      const expr: Expr.Expr = this.expression();
      this.consume(TokenType.RightParen, `Expected ")" after expression`);
      return new Expr.Grouping(expr, expr.line);
    }
    if (this.match(TokenType.LeftBrace)) {
      return this.dictionary();
    }
    if (this.match(TokenType.LeftBracket)) {
      return this.list();
    }
    if (this.match(TokenType.Void)) {
      const expr: Expr.Expr = this.expression();
      return new Expr.Void(expr, this.previous().line);
    }
    if (this.match(TokenType.Debug)) {
      const expr: Expr.Expr = this.expression();
      return new Expr.Debug(expr, this.previous().line);
    }

    throw this.error(
      KErrorCode.EXPECTED_EXPRESSION,
      this.peek(),
      { token: this.peek().lexeme }
    );
  }

  public dictionary(): Expr.Expr {
    const leftBrace = this.previous();
    if (this.match(TokenType.RightBrace)) {
      return new Expr.Dictionary([], this.previous().line);
    }
    const properties: Expr.Expr[] = [];
    do {
      if (this.match(TokenType.DotDotDot)) {
        properties.push(new Expr.Spread(this.expression(), this.previous().line));
      } else {
        const key = this.peek();
        const named = this.propertyName() && this.tokenAt(1) === TokenType.Colon;
        if (!named && !this.check(TokenType.Identifier) && !this.check(TokenType.String) && !this.check(TokenType.Number)) {
          this.error(KErrorCode.INVALID_DICTIONARY_KEY, key, { token: key.lexeme });
        }
        this.advance();
        const value = this.match(TokenType.Colon) ? this.expression() : new Expr.Variable(key, key.line);
        properties.push(new Expr.Set(null, new Expr.Key(key, key.line), value, key.line));
      }
    } while (this.match(TokenType.Comma));
    this.consume(TokenType.RightBrace, `Expected "}" after object literal`);

    return new Expr.Dictionary(properties, leftBrace.line);
  }

  private list(): Expr.Expr {
    const values: Expr.Expr[] = [];
    const leftBracket = this.previous();

    if (this.match(TokenType.RightBracket)) {
      return new Expr.List([], this.previous().line);
    }
    do {
      if (this.match(TokenType.DotDotDot)) {
        values.push(new Expr.Spread(this.expression(), this.previous().line));
      } else {
        values.push(this.expression());
      }
    } while (this.match(TokenType.Comma));

    this.consume(
      TokenType.RightBracket,
      `Expected "]" after array declaration`
    );
    return new Expr.List(values, leftBracket.line);
  }
}
