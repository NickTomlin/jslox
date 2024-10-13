import {
  Binary,
  Expr,
  Grouping,
  Literal,
  Unary,
  type Visitor,
} from "./Expr.ts";

export class AstPrinter implements Visitor<string> {
  print(expr: Expr): string {
    return expr.accept(this);
  }

  visitBinaryExpr(expr: Binary): string {
    return this.parenthesize(expr.operator.lexeme, expr.left, expr.right);
  }

  visitGroupingExpr(expr: Grouping): string {
    return this.parenthesize("group", expr.expression);
  }

  visitLiteralExpr(expr: Literal): string {
    if (expr.value === null) return "nil";
    return String(expr.value);
  }

  visitUnaryExpr(expr: Unary): string {
    return this.parenthesize(expr.operator.lexeme, expr.right);
  }

  parenthesize(name: string, ...exprs: Expr[]) {
    const printedExpers = exprs.map((exp) => " " + exp.accept(this));
    return [`(${name}`, ...printedExpers , ")"].join("");
  }
}

export function print(expr: Expr): string {
  return new AstPrinter().print(expr);
}
