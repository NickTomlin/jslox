#!/usr/bin/env -S deno run --allow-read --allow-write --allow-net

import { Interpreter } from "./Interpreter.ts";
import { Parser } from "./Parser.ts";
import { Resolver } from "./Resolver.ts";
import { Scanner } from "./Scanner.ts";

export function compile(source: string) {
  const scanner = new Scanner(source);
  const tokens = scanner.scanTokens();

  return {
    tokens,
    errors: scanner.errors,
  };
}

export class Runner {
  private interpreter = new Interpreter();

  run(source: string) {
    const scanner = new Scanner(source);
    const tokens = scanner.scanTokens();
    const parser = new Parser(tokens);
    const expr = parser.parse();
    if (!expr) {
      return;
    }

    const resolver = new Resolver(this.interpreter);
    resolver.resolve(expr);
    if (resolver.hasErrors()) {
      for (const error of resolver.getErrors()) {
        console.error(error.message);
      }
      return;
    }

    this.interpreter.interpret(expr);
  }
}

async function runFile(filePath: string) {
  const text = await Deno.readTextFile(filePath);
  new Runner().run(text);
}

export async function runPrompt() {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const runner = new Runner();
  while (true) {
    await Deno.stdout.write(encoder.encode("> "));
    const buffer = new Uint8Array(1024);
    const n = <number> await Deno.stdin.read(buffer);
    const input = decoder.decode(buffer.subarray(0, n)).trim();

    if (input.toLowerCase() === "exit") {
      break;
    }

    try {
      runner.run(input);
    } catch (error: unknown) {
      if (error instanceof Error) {
        // console.error("Error:", error.message);
      }
    }
  }
}

async function main(args: (string | number)[]) {
  if (args.length === 1) {
    await runFile(String(args[0]));
  } else {
    await runPrompt();
  }
}

if (import.meta.main) {
  await main(Deno.args);
}
