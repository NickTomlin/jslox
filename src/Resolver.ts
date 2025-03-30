import { CHAR_HYPHEN_MINUS } from "https://deno.land/std@0.224.0/path/_common/constants.ts";
import { Assign, Binary, Call, Expr, Visitor as ExpressionVisitor, Grouping, Literal, Logical, Unary, Variable } from './Expr.ts';
import { Interpreter } from "./Interpreter.ts";
import { Stmt, Visitor as StatementVisitor, Block, Expression, Function, If, Print, Return, Var, While } from './Stmt.ts';
import { Token } from "./Token.ts";

const functionTypes = ['NONE', 'FUNCTION'] as const;
type FunctionType = typeof functionTypes[number];

export class Resolver implements ExpressionVisitor<void>, StatementVisitor<void> {
    private errors = new Array<Error>();
    private scopes: Array<Map<string, boolean>> = [];
    private currentFunction: FunctionType = "NONE"
    constructor(private readonly interpreter: Interpreter) { }

    resolve(statements: Array<Stmt>): void {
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

    private resolveStatements(statements: Array<Stmt>): void {
        for (const statement of statements) {
            this.resolveStmt(statement);
        }
    }

    private resolveStmt(stmt: Stmt): void {
        stmt.accept(this);
    }

    private resolveExpr(expr: Expr): void {
        expr.accept(this);
    }

    visitBlockStmt(stmt: Block): void {
        this.beginScope();
        this.resolveStatements(stmt.statements);
        this.endScope();
    }
    /**
     * Unlike the interpreter, we resolve
     * all of the branches of the if statement.
     * since they could all be exercised.
     */
    visitIfStmt(stmt: If): void {
        this.resolveExpr(stmt.condition);
        this.resolveStmt(stmt.thenBranch);
        if (stmt.elseBranch) {
            this.resolveStmt(stmt.elseBranch);
        }
    }

    visitExpressionStmt(stmt: Expression): void {
        this.resolveExpr(stmt.expression);
    }

    visitFunctionStmt(stmt: Function): void {
        this.declare(stmt.name);
        this.define(stmt.name);
        this.resolveFunction(stmt, "FUNCTION");
        return;
    }

    resolveFunction(fun: Function, type: FunctionType) {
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

    visitPrintStmt(stmt: Print): void {
        this.resolveExpr(stmt.expression);
    }

    visitReturnStmt(stmt: Return): void {
        if (this.currentFunction === "NONE") {
            this.errors.push(new Error("Cannot return from top-level code."));
        }

        if (stmt.value) {
            this.resolveExpr(stmt.value);
        }
    }

    visitVarStmt(stmt: Var): void {
        this.declare(stmt.name);
        if (stmt.initializer !== null) {
            this.resolveExpr(stmt.initializer);
        }
        this.define(stmt.name);
        return;
    }

    declare(name: Token) {
        if (this.scopes.length === 0) return;
        const scope = this.peekScope()
        if (scope.has(name.lexeme)) {
            this.errors.push(new Error(`Variable with this name already declared in this scope: ${name.lexeme}`));
        }
        scope.set(name.lexeme, false);
    }

    visitWhileStmt(stmt: While): void {
        this.resolveExpr(stmt.condition);
        this.resolveStmt(stmt.body);
    }

    visitAssignExpr(expr: Assign): void {
        this.resolveExpr(expr.value);
        this.resolveLocal(expr, expr.name);
        return;
    }

    visitBinaryExpr(expr: Binary): void {
        this.resolveExpr(expr.left);
        this.resolveExpr(expr.right);
    }
    visitCallExpr(expr: Call): void {
        this.resolveExpr(expr.callee);
        for (const arg of expr.args) {
            this.resolveExpr(arg);
        }
    }

    visitGroupingExpr(expr: Grouping): void {
        this.resolveExpr(expr.expression);
    }

    visitLiteralExpr(_: Literal): void { return }

    visitLogicalExpr(expr: Logical): void {
        this.resolveExpr(expr.left);
        this.resolveExpr(expr.right);
    }

    visitUnaryExpr(expr: Unary): void {
        this.resolveExpr(expr.right);
    }

    visitVariableExpr(expr: Variable): void {
        if (this.scopes.length !== 0) {
            if (this.peekScope().get(expr.name.lexeme) === false) {
                throw new Error("Cannot read local variable in its own initializer.");
            }
        }
        this.resolveLocal(expr, expr.name);
        return;
    }

    resolveLocal(expr: Variable, name: Token) {
        const located = this.scopes.findIndex((scope) => scope.has(name.lexeme))
        if (located !== -1) {
            this.interpreter.resolve(expr, this.scopes.length - located - 1);
        }
    }

    hasErrors(): boolean {
        return this.errors.length > 0;
    }

    getErrors(): Array<Error> {
        return this.errors;
    }
}
