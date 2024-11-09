import { Binary, Expr, Grouping, Literal, Unary, type Visitor } from "./Expr.ts";
import { TokenType } from "./TokenType.ts";

export class Interpreter implements Visitor<unknown> {
  visitBinaryExpr(expr: Binary) {
    const left = this.evaluate(expr.left)
    const right = this.evaluate(expr.right)

    switch (expr.operator.type) {
      case TokenType.MINUS:
        return (left as number) - (right as number)
      case TokenType.SLASH:
        return (left as number) / (right as number)
      case TokenType.STAR:
        return (left as number) * (right as number)
      case TokenType.PLUS:
        if (typeof left === "number" && typeof right === "number") {
          return left + right
        }
        if (typeof left === "string" && typeof right === "string") {
          return left + right
        }
        break;
      case TokenType.GREATER:
        return (left as number) > (right as number)
      case TokenType.GREATER_EQUAL:
        return (left as number) >= (right as number)
      case TokenType.LESS:
        return (left as number) < (right as number)
      case TokenType.BANG_EQUAL:
        return !this.isEqual(left, right)
      case TokenType.EQUAL_EQUAL:
        return this.isEqual(left, right)
    }

    return null;
  }

  visitGroupingExpr(expr: Grouping) {
    return this.evaluate(expr.expression);
  }
  visitLiteralExpr(expr: Literal) {
    return expr.value;
  }

  visitUnaryExpr(expr: Unary) {
    const right = this.evaluate(expr.right);
    switch (expr.operator.type) {
      case TokenType.MINUS:
        return -(right as number);
      case TokenType.BANG:
        return !this.isTruthy(right);
    }

    return null;
  }

  isTruthy(object: unknown): boolean {
    if (object == null) { return false }
    // todo: do we want to just do Boolean(object)?
    if (object instanceof Boolean) { return object as boolean }
    return true;
  }

  evaluate(expr: Expr): unknown {
    return expr.accept(this);
  }

  // TODO: do we need to think about `undefined` etc?
  isEqual(a: unknown, b: unknown) {
    if (a === null && b === null) { return true }
    if (a === null) { return false }

    return Object.is(a, b)
  }
}