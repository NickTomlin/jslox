import { Interpreter } from "./Interpreter.ts";
import { Parser } from "./Parser.ts";
import { Scanner } from "./Scanner.ts";

export function compile(source: string) {
  const scanner = new Scanner(source);
  const tokens = scanner.scanTokens();

  return {
    tokens,
    errors: scanner.errors,
  };
}

export function run(source: string) {
  const scanner = new Scanner(source);
  const tokens = scanner.scanTokens();
  const parser = new Parser(tokens)
  const expr = parser.parse()
  if (!expr) {
    return
  }
  const interpreter = new Interpreter()
  return interpreter.evaluate(expr)
}

async function runFile(filePath: string) {
  const text = await Deno.readTextFile(filePath);
  const { errors } = compile(text);

  if (errors) {
    Deno.exit(65);
  }
}

async function runPrompt() {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  while (true) {
    await Deno.stdout.write(encoder.encode("> "));
    const buffer = new Uint8Array(1024);
    const n = <number> await Deno.stdin.read(buffer);
    const input = decoder.decode(buffer.subarray(0, n)).trim();

    if (input.toLowerCase() === "exit") {
      break;
    }

    try {
      const result = run(input)
      console.log(result);
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Error:", error.message);
      }
    }
  }
}

async function main(args: (string | number)[]) {
  if (args.length === 0) {
    console.log("Usage: ts-node src/main.ts [arguments]");
    return;
  }

  if (args.length === 1) {
    await runFile(String(args[0]));
  } else {
    await runPrompt();
  }

  // Process the arguments
  console.log("Arguments provided:", args);
}

if (import.meta.main) {
  await main(Deno.args);
}
