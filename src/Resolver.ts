import * as Expr from "./Expr.ts";
import * as Stmt from "./Stmt.ts";
import { Interpreter } from "./Interpreter.ts";
import { Token } from "./Token.ts";

const functionTypes = ["NONE", "FUNCTION", "METHOD", "INITIALIZER"] as const;
type FunctionType = (typeof functionTypes)[number];

const classType = ["NONE", "CLASS", "SUBCLASS"] as const;
type ClassType = (typeof classType)[number];

export class Resolver implements Expr.Visitor<void>, Stmt.Visitor<void> {
  private errors = new Array<Error>();
  private scopes: Array<Map<string, boolean>> = [];
  private currentFunction: FunctionType = "NONE";
  private currentClass: ClassType = "NONE";
  constructor(private readonly interpreter: Interpreter) {}

  resolve(statements: Array<Stmt.Stmt>): void {
    for (const statement of statements) {
      this.resolveStmt(statement);
    }
  }

  peekScope(): Map<string, boolean> {
    if (this.scopes.length === 0) {
      throw new Error("No scopes to peek at.");
    }
    return this.scopes[this.scopes.length - 1];
  }

  beginScope(): void {
    this.scopes.push(new Map());
  }

  endScope(): void {
    this.scopes.pop();
  }

  private resolveStatements(statements: Array<Stmt.Stmt>): void {
    for (const statement of statements) {
      this.resolveStmt(statement);
    }
  }

  visitSuperExpr(expr: Expr.Super): void {
    if (this.currentClass === "NONE") {
      this.errors.push(new Error("Cannot use 'super' outside of a class."));
    } else if (this.currentClass !== "SUBCLASS") {
      this.errors.push(
        new Error("Cannot use 'super' in a class with no superclass."),
      );
    }

    this.resolveLocal(expr, expr.keyword);
  }

  private resolveStmt(stmt: Stmt.Stmt): void {
    stmt.accept(this);
  }

  private resolveExpr(expr: Expr.Expr): void {
    expr.accept(this);
  }

  visitThisExpr(expr: Expr.This): void {
    if (this.currentClass === "NONE") {
      this.errors.push(new Error("Cannot use 'this' outside of a class."));
    }
    this.resolveLocal(expr, expr.keyword);
  }

  visitGetExpr(expr: Expr.Get): void {
    this.resolveExpr(expr.object);
  }

  visitSetExpr(expr: Expr.Set): void {
    this.resolveExpr(expr.value);
    this.resolveExpr(expr.object);
  }

  visitClassStmt(stmt: Stmt.Class): void {
    const enclosingClass: ClassType = this.currentClass;
    this.currentClass = "CLASS";
    this.declare(stmt.name);
    this.define(stmt.name);

    if (stmt.superclass && stmt.name.lexeme === stmt.superclass.name.lexeme) {
      this.errors.push(new Error("A class cannot inherit from itself."));
    }

    if (stmt.superclass) {
      this.currentClass = "SUBCLASS";
      this.resolveExpr(stmt.superclass);
    }

    if (stmt.superclass) {
      this.beginScope();
      this.peekScope().set("super", true);
    }

    this.beginScope();
    this.peekScope().set("this", true);

    for (const method of stmt.methods) {
      let declaration: FunctionType = "METHOD";
      if (method.name.lexeme === "init") {
        declaration = "INITIALIZER";
      }
      this.resolveFunction(method, declaration);
    }

    this.endScope();
    if (stmt.superclass) {
      this.endScope();
    }
    this.currentClass = enclosingClass;
  }

  visitBlockStmt(stmt: Stmt.Block): void {
    this.beginScope();
    this.resolveStatements(stmt.statements);
    this.endScope();
  }

  visitIfStmt(stmt: Stmt.If): void {
    this.resolveExpr(stmt.condition);
    this.resolveStmt(stmt.thenBranch);
    if (stmt.elseBranch) {
      this.resolveStmt(stmt.elseBranch);
    }
  }

  visitExpressionStmt(stmt: Stmt.Expression): void {
    this.resolveExpr(stmt.expression);
  }

  visitFunctionStmt(stmt: Stmt.Function): void {
    this.declare(stmt.name);
    this.define(stmt.name);
    this.resolveFunction(stmt, "FUNCTION");
    return;
  }

  resolveFunction(fun: Stmt.Function, type: FunctionType) {
    const enclosingFunction: FunctionType = this.currentFunction;
    this.currentFunction = type;
    this.beginScope();
    for (const param of fun.params) {
      this.declare(param);
      this.define(param);
    }
    this.resolveStatements(fun.body);
    this.endScope();
    this.currentFunction = enclosingFunction;
  }

  define(name: Token) {
    if (this.scopes.length === 0) {
      return;
    }
    this.peekScope().set(name.lexeme, true);
  }

  visitPrintStmt(stmt: Stmt.Print): void {
    this.resolveExpr(stmt.expression);
  }

  visitReturnStmt(stmt: Stmt.Return): void {
    if (this.currentFunction === "NONE") {
      this.errors.push(new Error("Cannot return from top-level code."));
    }

    if (stmt.value) {
      if (this.currentFunction === "INITIALIZER") {
        this.errors.push(
          new Error("Cannot return a value from an initializer."),
        );
      }
      this.resolveExpr(stmt.value);
    }
  }

  visitVarStmt(stmt: Stmt.Var): void {
    this.declare(stmt.name);
    if (stmt.initializer !== null) {
      this.resolveExpr(stmt.initializer);
    }
    this.define(stmt.name);
    return;
  }

  declare(name: Token) {
    if (this.scopes.length === 0) return;
    const scope = this.peekScope();
    if (scope.has(name.lexeme)) {
      this.errors.push(
        new Error(
          `Variable with this name already declared in this scope: ${name.lexeme}`,
        ),
      );
    }
    scope.set(name.lexeme, false);
  }

  visitWhileStmt(stmt: Stmt.While): void {
    this.resolveExpr(stmt.condition);
    this.resolveStmt(stmt.body);
  }

  visitAssignExpr(expr: Expr.Assign): void {
    this.resolveExpr(expr.value);
    this.resolveLocal(expr, expr.name);
    return;
  }

  visitBinaryExpr(expr: Expr.Binary): void {
    this.resolveExpr(expr.left);
    this.resolveExpr(expr.right);
  }

  visitCallExpr(expr: Expr.Call): void {
    this.resolveExpr(expr.callee);
    for (const arg of expr.args) {
      this.resolveExpr(arg);
    }
  }

  visitGroupingExpr(expr: Expr.Grouping): void {
    this.resolveExpr(expr.expression);
  }

  visitLiteralExpr(_: Expr.Literal): void {
    return;
  }

  visitLogicalExpr(expr: Expr.Logical): void {
    this.resolveExpr(expr.left);
    this.resolveExpr(expr.right);
  }

  visitUnaryExpr(expr: Expr.Unary): void {
    this.resolveExpr(expr.right);
  }

  visitVariableExpr(expr: Expr.Variable): void {
    if (this.scopes.length !== 0) {
      if (this.peekScope().get(expr.name.lexeme) === false) {
        throw new Error("Cannot read local variable in its own initializer.");
      }
    }
    this.resolveLocal(expr, expr.name);
    return;
  }

  resolveLocal(expr: Expr.Expr, name: Token) {
    for (let i = this.scopes.length - 1; i >= 0; i--) {
      if (this.scopes[i].has(name.lexeme)) {
        this.interpreter.resolve(expr, this.scopes.length - 1 - i);
        return;
      }
    }
  }

  hasErrors(): boolean {
    return this.errors.length > 0;
  }

  getErrors(): Array<Error> {
    return this.errors;
  }
}
