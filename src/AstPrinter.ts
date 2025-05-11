import {
  Assign,
  Binary,
  Call,
  Expr,
  Get,
  Grouping,
  Literal,
  Logical,
  Set,
  Super,
  This,
  Unary,
  Variable,
  type Visitor as ExpressionVisitor,
} from "./Expr.ts";

import {
  Block,
  Class,
  Expression,
  Function,
  If,
  Print,
  Return,
  Stmt,
  Var,
  type Visitor as StatementVisitor,
  While,
} from "./Stmt.ts";

export class AstPrinter
  implements ExpressionVisitor<string>, StatementVisitor<string> {
  visitSuperExpr(expr: Super): string {
    return expr.accept(this);
  }
  visitThisExpr(expr: This): string {
    return expr.accept(this);
  }
  visitGetExpr(expr: Get): string {
    return this.parenthesize("get", expr.object);
  }
  visitSetExpr(expr: Set): string {
    return this.parenthesize("set", expr.object);
  }
  visitClassStmt(stmt: Class): string {
    return stmt.accept(this);
  }
  visitReturnStmt(stmt: Return): string {
    return stmt.accept(this);
  }
  visitFunctionStmt(stmt: Function): string {
    return stmt.accept(this);
  }
  visitCallExpr(expr: Call): string {
    return expr.accept(this);
  }
  visitIfStmt(stmt: If): string {
    return stmt.accept(this);
  }
  visitWhileStmt(stmt: While): string {
    return stmt.accept(this);
  }
  visitLogicalExpr(expr: Logical): string {
    return expr.accept(this);
  }
  visitBlockStmt(stmt: Block): string {
    return stmt.statements.map((stmt) => stmt.accept(this)).join("");
  }
  visitAssignExpr(expr: Assign): string {
    return expr.accept(this);
  }

  visitVarStmt(stmt: Var): string {
    return this.print(stmt);
  }

  visitVariableExpr(expr: Variable): string {
    return expr.accept(this);
  }

  print(stmt: Stmt) {
    return stmt.accept(this);
  }

  visitExpressionStmt(stmt: Expression): string {
    return stmt.expression.accept(this);
  }

  visitPrintStmt(stmt: Print): string {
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
    return expr.accept(this);
  }
}

export function print(stmts: Stmt[]): string {
  const results: string[] = [];
  const printer = new AstPrinter();
  stmts.forEach((stmt) => {
    results.push(printer.print(stmt));
  });
  return results.join("");
}
