// @ts-ignore
import { Token } from "./Token.ts";

abstract class Expr {
  abstract accept<R>(visitor: Visitor<R>): R;
}
export class Binary implements Expr {
  constructor(left: Expr, operator: Token, right: Expr) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitBinaryExpr(this);
  }
}
export class Grouping implements Expr {
  constructor(expression: Expr) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitGroupingExpr(this);
  }
}
export class Literal implements Expr {
  constructor(value: unknown) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitLiteralExpr(this);
  }
}
export class Unary implements Expr {
  constructor(operator: Token, right: Expr) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visitUnaryExpr(this);
  }
}

interface Visitor<R> {
  visitBinaryExpr(expr: Binary): R;
  visitGroupingExpr(expr: Grouping): R;
  visitLiteralExpr(expr: Literal): R;
  visitUnaryExpr(expr: Unary): R;
}
