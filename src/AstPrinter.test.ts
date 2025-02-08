import { assertEquals } from "@std/assert/equals";
import { print } from "./AstPrinter.ts";
import { Parser } from "./Parser.ts";
import { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

Deno.test("ast printer", () => {
  const tokens = [
    new Token(TokenType.MINUS, "-", null, 1),
    new Token(TokenType.NUMBER, "123", 123, 1),
    new Token(TokenType.STAR, "*", null, 1),
    new Token(TokenType.NUMBER, "45.67", 45.67, 1),
    new Token(TokenType.SEMICOLON, ";", null, 1),
    new Token(TokenType.EOF, "", null, 1),
  ];


  const statements = new Parser(tokens).parse();
  const printed = print(statements)
  assertEquals(printed, "(* (- 123) 45.67)");
});
