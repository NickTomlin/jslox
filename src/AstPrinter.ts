import {
  Binary,
  Expr,
  Grouping,
  Literal,
  Unary,
  type Visitor as ExpressionVisitor,
} from "./Expr.ts";

import {
  Stmt,
  Expression,
  Print,
  type Visitor as StatementVisitor
} from "./Stmt.ts";


export class AstPrinter implements ExpressionVisitor<string>, StatementVisitor<string> {
  visitExpressionStmt(stmt: Expression): string {
    return stmt.accept(this)
  }

  visitPrintStmt(stmt: Print): string {
    return stmt.accept(this)
  }

  visitStmt(stmt: Stmt) {
    return stmt.accept(this);
  }

  visitExpr(expr: Expr): string {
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
    return [`(${name}`, ...printedExpers, ")"].join("");
  }

  printExpr(expr: Expr) {
    return expr.accept(this)
  }
}

// export function print(stmts: Stmt[]): string {
//   const results: string[] = []
//   const printer = new AstPrinter()
//   for (const [_, stmt] in stmts) {
//     printer.visitStmt(stmt)
//   }

//   return results.join('')
// }

export function print(expr: Expr): string {
  return new AstPrinter().printExpr(expr);
}
