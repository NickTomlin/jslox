#!/usr/bin/env -S deno run --allow-write

interface TypeDefinition {
    [key: string]: string
}

function defineType(baseName: string, className: string, params: string) {
    return `
    export abstract class ${baseName} {}
export class ${className} extends ${baseName} {
  constructor(${params}) {}
}`.trim();
}
function defineAst(outputDir: string, baseName: string, types: TypeDefinition) {
    const path = `${outputDir}/${baseName}.ts`;

    const preamble = `
    import { Token } from "./Token.ts";
    `.trim()

    const typeDefinitions = Object.entries(types).map(([className, params]) => {
        return defineType(baseName, className, params);
    }).join("\n");

    return Deno.writeTextFile(path, [preamble, typeDefinitions].join("\n"));
}

export async function generate (args: string[]) {
    if (args.length !== 1) {
        console.error("Usage: deno run src/util/GenerateAst.ts <output directory>");
        Deno.exit(1);
    }

    const outputDir = args[0];

    await defineAst(outputDir, "Expr", { 
        Binary: "left: Expr, operator: Token, right: Expr",
        Grouping: "expression: Expr",
        Literal: "value: unknown",
        Unary: "operator: Token, right: Expr",
    })
}

if (import.meta.main) {
  await generate(Deno.args)
}