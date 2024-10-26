import type { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

export function loxError (token: Token, message: string) {
    if (token.type == TokenType.EOF) {
      console.error(token.line, " at end", message);
    } else {
      console.error(token.line, " at '" + token.lexeme + "'", message);
    }
}