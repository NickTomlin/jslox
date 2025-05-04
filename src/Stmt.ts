import { Expr, Variable } from "./Expr.ts";
import { Token } from "./Token.ts";

export abstract class Stmt {
  abstract accept<R>(visitor: Visitor<R>): R;
}
export class Block implements Stmt {
  constructor(public readonly statements: Stmt[]) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitBlockStmt(this);
  }
}
export class Class implements Stmt {
  constructor(
    public readonly name: Token,
    public readonly superclass: Variable | null,
    public readonly methods: Function[],
  ) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitClassStmt(this);
  }
}
export class If implements Stmt {
  constructor(
    public readonly condition: Expr,
    public readonly thenBranch: Stmt,
    public readonly elseBranch: Stmt | null,
  ) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitIfStmt(this);
  }
}
export class Expression implements Stmt {
  constructor(public readonly expression: Expr) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitExpressionStmt(this);
  }
}
export class Function implements Stmt {
  constructor(
    public readonly name: Token,
    public readonly params: Token[],
    public readonly body: Stmt[],
  ) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitFunctionStmt(this);
  }
}
export class Print implements Stmt {
  constructor(public readonly expression: Expr) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitPrintStmt(this);
  }
}
export class Return implements Stmt {
  constructor(
    public readonly keyword: Token,
    public readonly value: Expr | null,
  ) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitReturnStmt(this);
  }
}
export class Var implements Stmt {
  constructor(public readonly name: Token, public readonly initializer: Expr) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitVarStmt(this);
  }
}
export class While implements Stmt {
  constructor(public readonly condition: Expr, public readonly body: Stmt) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitWhileStmt(this);
  }
}

export interface Visitor<R> {
  visitBlockStmt(stmt: Block): R;
  visitClassStmt(stmt: Class): R;
  visitIfStmt(stmt: If): R;
  visitExpressionStmt(stmt: Expression): R;
  visitFunctionStmt(stmt: Function): R;
  visitPrintStmt(stmt: Print): R;
  visitReturnStmt(stmt: Return): R;
  visitVarStmt(stmt: Var): R;
  visitWhileStmt(stmt: While): R;
}
