import { Environment } from "./Environment.ts";
import { LoxRuntimeError, reportRuntimeError } from "./Error.ts";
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
import { LoxCallable } from "./LoxCallable.ts";
import { LoxClass } from "./LoxClass.ts";
import { LoxFunction } from "./LoxFunction.ts";
import { LoxInstance } from "./LoxInstance.ts";
import { ReturnException } from "./ReturnException.ts";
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
import { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

// each of these classes encodes the structure of the program
// since it can be recursive, we have to be able to visit
// any statement or expression

export class Interpreter
  implements ExpressionVisitor<unknown>, StatementVisitor<unknown> {
  locals = new Map<Expr, number>();
  globals = new Environment();
  private environment = this.globals;

  resolve(expr: Expr, depth: number) {
    this.locals.set(expr, depth);
  }

  constructor() {
    this.globals.define(
      "clock",
      {
        arity: () => 0,
        call: () => Date.now() / 1000,
      } satisfies LoxCallable,
    );
  }

  visitSuperExpr(expr: Super) {
    const distance = this.locals.get(expr);
    const superclass = this.environment.getAt(distance!, "super") as LoxClass;
    const object = this.environment.getAt(distance! - 1, "this");
    const method = superclass.findMethod(expr.method.lexeme);

    if (!method) {
      throw new LoxRuntimeError(
        expr.method,
        `Undefined property '${expr.method.lexeme}'`,
      );
    }

    return method.bind(object);
  }

  visitThisExpr(expr: This): unknown {
    return this.lookupVariable(expr.keyword, expr);
  }

  visitClassStmt(stmt: Class) {
    let superclass: LoxClass | null = null;
    if (stmt.superclass) {
      superclass = this.evaluate(stmt.superclass) as LoxClass;
      if (!(superclass instanceof LoxClass)) {
        throw new LoxRuntimeError(
          stmt.superclass.name,
          "Superclass must be a class",
        );
      }
    }

    this.environment.define(stmt.name.lexeme, null);

    if (stmt.superclass) {
      this.environment = new Environment(this.environment);
      this.environment.define("super", superclass);
    }

    const methods = new Map<string, LoxFunction>();
    for (const method of stmt.methods) {
      const fun = new LoxFunction(
        method,
        this.environment,
        method.name.lexeme === "init",
      );
      methods.set(method.name.lexeme, fun);
    }

    const klass = new LoxClass(stmt.name.lexeme, superclass, methods);
    if (superclass) {
      // enclosing is always available
      // since we assigned it above
      this.environment = this.environment.enclosing!;
    }
    this.environment.assign(stmt.name, klass);
  }

  visitReturnStmt(stmt: Return): unknown {
    const value = stmt.value === null ? null : this.evaluate(stmt.value);
    throw new ReturnException(value);
  }

  visitFunctionStmt(stmt: Function) {
    const fun = new LoxFunction(stmt, this.environment, false);
    this.environment.define(stmt.name.lexeme, fun);
    return null;
  }

  visitCallExpr(expr: Call): unknown {
    const callee = this.evaluate(expr.callee);
    const args = expr.args.map((arg) => this.evaluate(arg));
    if (!LoxCallable.isCallable(callee)) {
      throw new LoxRuntimeError(
        expr.paren,
        "Can only call functions and classes",
      );
    }
    const fun = callee;
    if (args.length !== fun.arity()) {
      throw new LoxRuntimeError(
        expr.paren,
        `Expected ${fun.arity()} arguments but got ${args.length}`,
      );
    }

    return fun.call(this, args);
  }

  visitGetExpr(expr: Get): unknown {
    const object = this.evaluate(expr.object);
    if (object instanceof LoxInstance) {
      return object.get(expr.name);
    }

    throw new LoxRuntimeError(expr.name, "Only instances have properties");
  }

  visitSetExpr(expr: Set): unknown {
    const object = this.evaluate(expr.object);

    if (!(object instanceof LoxInstance)) {
      throw new LoxRuntimeError(expr.name, "Only instances have fields");
    }

    const value = this.evaluate(expr.value);
    object.set(expr.name, value);
    return value;
  }

  visitWhileStmt(stmt: While) {
    while (this.isTruthy(this.evaluate(stmt.condition))) {
      this.execute(stmt.body);
    }
  }
  visitLogicalExpr(expr: Logical): unknown {
    const left = this.evaluate(expr.left);

    if (expr.operator.type === TokenType.OR) {
      if (this.isTruthy(left)) return left;
    } else {
      if (!this.isTruthy(left)) return left;
    }

    return this.evaluate(expr.right);
  }
  visitIfStmt(stmt: If): unknown {
    if (this.isTruthy(this.evaluate(stmt.condition))) {
      return this.execute(stmt.thenBranch);
    } else if (stmt.elseBranch !== null) {
      return this.execute(stmt.elseBranch);
    }

    return null;
  }

  public interpret(statements: Stmt[]): unknown[] {
    const results: unknown[] = [];
    try {
      statements.forEach((statement) => {
        results.push(this.execute(statement));
      });
    } catch (e: unknown) {
      if (e instanceof LoxRuntimeError) {
        reportRuntimeError(e);
      } else {
        console.error(e);
      }

      // deno-lint-ignore no-explicit-any
      results.push((e as any).message ?? "Error");
    }

    return results;
  }

  visitBlockStmt(stmt: Block): unknown {
    return this.executeBlock(
      stmt.statements,
      new Environment(this.environment),
    );
  }

  visitAssignExpr(expr: Assign): unknown {
    const value = this.evaluate(expr.value);

    const distance = this.locals.get(expr);
    if (distance !== undefined) {
      return this.environment.assignAt(distance, expr.name, value);
    } else {
      return this.globals.assign(expr.name, value);
    }
  }

  execute(statement: Stmt) {
    return statement.accept(this);
  }

  executeBlock(statements: Stmt[], environment: Environment) {
    const previous = this.environment;
    try {
      this.environment = environment;
      for (const statement of statements) {
        this.execute(statement);
      }
    } finally {
      this.environment = previous;
    }
  }

  visitExpressionStmt(stmt: Expression): unknown {
    return this.evaluate(stmt.expression);
  }

  visitPrintStmt(stmt: Print) {
    const value = this.evaluate(stmt.expression);
    // console.log gives us a lot when
    // printing most objects
    // but for loxCallable and friends
    // we want to honor the toString method
    if (value instanceof LoxCallable || value instanceof LoxInstance) {
      console.log(value.toString());
    } else {
      console.log(value);
    }
    return value;
  }

  visitVarStmt(stmt: Var) {
    let value: unknown = null;
    if (stmt.initializer !== null) {
      value = this.evaluate(stmt.initializer);
    }

    this.environment.define(stmt.name.lexeme, value);
    return value;
  }

  lookupVariable(name: Token, expr: Expr) {
    const distance = this.locals.get(expr);
    if (distance !== undefined) {
      return this.environment.getAt(distance, name.lexeme);
    } else {
      return this.globals.get(name);
    }
  }

  visitVariableExpr(expr: Variable): unknown {
    return this.environment.get(expr.name);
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
        return this.plus(left, right);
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
    if (typeof object === "boolean") return object as boolean;
    return true;
  }

  evaluate(expr: Expr): unknown {
    return expr.accept(this);
  }

  plus(left: unknown, right: unknown) {
    if (
      typeof left !== "number" &&
      typeof left !== "string" &&
      typeof right !== "number" &&
      typeof right !== "string"
    ) {
      throw new LoxRuntimeError(
        new Token(TokenType.PLUS, "+", null, 1),
        "Operands must be a number or string",
      );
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
