#!/usr/bin/env -S deno run --allow-write

interface TypeDefinition {
  [key: string]: string;
}

function defineType(baseName: string, className: string, params: string) {
  // allows us to take advantage of shorthand parameter properties
  // https://www.typescriptlang.org/docs/handbook/2/classes.html#parameter-properties
  const transformedParams = params
    .split(",")
    .map((param) => `public readonly ${param}`)
    .join(", ");
  return `
export class ${className} implements ${baseName} {
  constructor(${transformedParams}) {}
  accept<R>(visitor: Visitor<R>): R {
    return visitor.visit${className}${baseName}(this);
  }
}`.trim();
}

function defineAst(
  outputDir: string,
  baseName: string,
  types: TypeDefinition,
  imports: string[] = [],
) {
  const path = `${outputDir}/${baseName}.ts`;

  /**
   * As written, this doesn't work great for a TS context because we can't rely on the nesing of static classes
   * for `Expr.Binary` style access.
   *
   * Currently, these are individual exports, but that's kind of a pain...
   *
   * We could do something like:
   *
   * export const Expr { Binary, Grouping, Literal, Unary, ... }
   */
  const preamble = `
${imports.join("\n")}
import { Token } from "./Token.ts";

export abstract class ${baseName} {
    abstract accept<R>(visitor: Visitor<R>): R;
}`.trim();

  const typeDefinitions = Object.entries(types)
    .map(([className, params]) => {
      return defineType(baseName, className, params);
    })
    .join("\n");

  const visitors = `
    export interface Visitor<R> {
        ${
    Object.keys(types)
      .map((type) => {
        return `visit${type}${baseName}(${baseName.toLowerCase()}: ${type}): R;`;
      })
      .join("\n")
  }
    }
    `;

  return Deno.writeTextFile(
    path,
    [preamble, typeDefinitions, visitors].join("\n"),
  );
}

export async function generate(args: string[]) {
  if (args.length !== 1) {
    console.error("Usage: deno run src/util/GenerateAst.ts <output directory>");
    Deno.exit(1);
  }

  const outputDir = args[0];

  await defineAst(outputDir, "Expr", {
    Assign: "name: Token, value: Expr",
    Binary: "left: Expr, operator: Token, right: Expr",
    Call: "callee: Expr, paren: Token, args: Expr[]",
    Get: "object: Expr, name: Token",
    Grouping: "expression: Expr",
    Literal: "value: unknown",
    Logical: "left: Expr, operator: Token, right: Expr",
    Set: "object: Expr, name: Token, value: Expr",
    Super: "keyword: Token, method: Token",
    This: "keyword: Token",
    Unary: "operator: Token, right: Expr",
    Variable: "name: Token",
  });

  /*
  Note, this doesn't include things like `for` which is desugared into a `while`
  */
  await defineAst(
    outputDir,
    "Stmt",
    {
      Block: "statements: Stmt[]",
      Class: "name: Token, superclass: Variable | null, methods: Function[]",
      If: "condition: Expr, thenBranch: Stmt, elseBranch: Stmt | null",
      Expression: "expression: Expr",
      Function: "name: Token, params: Token[], body: Stmt[]",
      Print: "expression: Expr",
      Return: "keyword: Token, value: Expr | null",
      Var: "name: Token, initializer: Expr",
      While: "condition: Expr, body: Stmt",
    },
    [`import { Expr, Variable } from "./Expr.ts";`],
  );
}

if (import.meta.main) {
  await generate(Deno.args);
}
