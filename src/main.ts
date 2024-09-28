
interface Token {
  name: string;
}

class Scanner {
  source: string;
  tokens: string[] = [];
  start: number = 0;
  current: number = 0;
  line: number = 1;

  constructor(source: string) {
    this.source = source;
  }

  scanTokens() : Token[] {
    return []
  }
}


export async function run (source: string) {
  const scanner = new Scanner(source);
  const tokens = scanner.scanTokens();

  tokens.forEach(token => {
    console.log(token);
  })
}

async function runFile(filePath: string) {
  const text = await Deno.readTextFile(filePath);
  run(text);
}

async function runPrompt() {
  // copilot generated, see if there's a cleaner readline library
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  while (true) {
    await Deno.stdout.write(encoder.encode("> "));
    const buffer = new Uint8Array(1024);
    const n = <number>await Deno.stdin.read(buffer);
    const input = decoder.decode(buffer.subarray(0, n)).trim();

    if (input.toLowerCase() === "exit") {
      break;
    }

    try {
      // Here you would call your interpreter's evaluation function
      // For example: const result = evaluate(input);
      const result = eval(input); // Replace with your interpreter's eval function
      console.log(result);
    } catch (error) {
      console.error("Error:", error.message);
    }
  }
}


async function main(args: (string | number)[]) {
  if (args.length === 0) {
    console.log("Usage: ts-node src/main.ts [arguments]");
    return;
  }

  if (args.length === 1 ) {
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