import { LoxRuntimeError, reportRuntimeError } from "./Error.ts";
import {
  Binary,
  Expr,
  Grouping,
  Literal,
  Unary,
  type Visitor as ExpressionVisitor,
} from "./Expr.ts";
import {
  Expression,
  Print,
  Stmt,
  type Visitor as StatementVisitor
} from "./Stmt.ts";
import { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

// each of these classes encodes the structure of the program
// since it can be recursive, we have to be able to visit
// any statement or expression

export class Interpreter implements ExpressionVisitor<unknown>, StatementVisitor<unknown> {

  public interpret(statements: Stmt[]) {
    try {
      // const value = this.evaluate(expression);
      // console.log(this.stringify(value));
      statements.forEach((statement) => {
        this.execute(statement)
      })
    } catch (e: unknown) {
      if (e instanceof LoxRuntimeError) {
        reportRuntimeError(e);
      } else {
        console.error(e);
      }
    }
  }

  execute(statement: Stmt) {
    return statement.accept(this)
  }

  visitExpressionStmt(stmt: Expression): unknown {
    this.evaluate(stmt.expression);
    return null;
  }

  visitPrintStmt(stmt: Print) {
    const value = this.evaluate(stmt.expression)
    console.log(value)
    return null
  }

  stringify(object: unknown) {
    if (object === null) return "nil";

    if (typeof object === "number") {
      const text = object.toString();
      if (text.endsWith(".0")) {
        return text.substring(0, text.length - 2);
      } else {
        return text;
      }
    }

    return String(object);
  }

  visitBinaryExpr(expr: Binary) {
    const left = this.evaluate(expr.left);
    const right = this.evaluate(expr.right);

    switch (expr.operator.type) {
      case TokenType.MINUS:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) - (right as number);
      case TokenType.PLUS:
        return this.plus(
          left,
          right
        )
      case TokenType.SLASH:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) / (right as number);
      case TokenType.STAR:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) * (right as number);
      case TokenType.GREATER:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) > (right as number);
      case TokenType.GREATER_EQUAL:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) >= (right as number);
      case TokenType.LESS:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) < (right as number);
      case TokenType.LESS_EQUAL:
        this.checknumberOperands(expr.operator, left, right);
        return (left as number) <= (right as number);
      case TokenType.BANG_EQUAL:
        return !this.isEqual(left, right);
      case TokenType.EQUAL_EQUAL:
        return this.isEqual(left, right);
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

  checkNumerOperand(operator: Token, operand: unknown) {
    if (typeof operand == "number") return;
    throw new LoxRuntimeError(operator, "Operand must be a number");
  }

  checknumberOperands(operator: Token, left: unknown, right: unknown) {
    if (typeof left == "number" && typeof right == "number") return;
    throw new LoxRuntimeError(operator, "Operands must be a number");
  }

  isTruthy(object: unknown): boolean {
    if (object == null) return false;
    // todo: do we want to just do Boolean(object)?
    if (object instanceof Boolean) return object as boolean;
    return true;
  }

  evaluate(expr: Expr): unknown {
    return expr.accept(this);
  }

  plus(left: unknown, right: unknown) {
    if ((typeof left !== "number" && typeof left !== "string") &&
      (typeof right !== "number" && typeof right !== "string")) {
      throw new LoxRuntimeError(
        new Token(TokenType.PLUS, "+", null, 1),
        "Operands must be a number or string",
      )
    }

    // sadly, I do not know how to make the interpreter happy
    // without specifying this as number | string + number | string
    // will not work
    if (typeof left === "string" && typeof right === "string") {
      return left + right;
    }

    if (typeof left === "number" && typeof right === "number") {
      return left + right;
    }

    if (typeof left === "string" && typeof right === "number") {
      return left + right;
    }

    if (typeof left === "number" && typeof right === "string") {
      return left + right;
    }
  }

  // TODO: do we need to think about `undefined` etc?
  isEqual(a: unknown, b: unknown) {
    if (a === null && b === null) return true;
    if (a === null) return false;

    return Object.is(a, b);
  }
}
