import type { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

export function reportLoxError(token: Token, message: string) {
  if (token.type == TokenType.EOF) {
    console.error(token.line, " at end", message);
  } else {
    console.error(token.line, " at '" + token.lexeme + "'", message);
  }
}

export function reportRuntimeError(error: LoxRuntimeError) {
  console.error(
    `[${error.token.line}]: ${error.message}`,
  );
}

export class LoxRuntimeError extends Error {
  constructor(readonly token: Token, message: string) {
    super(message);
  }
}
