import { Token } from "./Token.ts";
export abstract class Expr {}
    export class Binary extends Expr {
      constructor(left: Expr, operator: Token, right: Expr) {}
    }
export abstract class Expr {}
    export class Grouping extends Expr {
      constructor(expression: Expr) {}
    }
export abstract class Expr {}
    export class Literal extends Expr {
      constructor(value: any) {}
    }
export abstract class Expr {}
    export class Unary extends Expr {
      constructor(operator: Token, right: Expr) {}
    }