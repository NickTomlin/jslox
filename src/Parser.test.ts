import { assertThrows } from "@std/assert/throws";
import { Parser } from "./Parser.ts";
import { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

Deno.test("Parser - parse simple binary expression", () => {
  const tokens = [
    new Token(TokenType.NUMBER, "1", 1, 1),
    new Token(TokenType.PLUS, "+", null, 1),
    new Token(TokenType.NUMBER, "2", 2, 1),
    new Token(TokenType.SEMICOLON, ";", 3, 1),
    new Token(TokenType.EOF, "", null, 1),
  ];
  const statements = new Parser(tokens).parse();
  void statements;

  // assertEquals(
  //   expression,
  //   [
  //     new Expression(

  //     )
  //     new Binary(
  //       new Literal(1),
  //       tokens[1],
  //       new Literal(2),
  //     )
  //   ]
  //   ,
  // );
});

Deno.test("Parser - throws an error for invalid expression", () => {
  const tokens = [
    new Token(TokenType.NUMBER, "1", 1, 1),
    new Token(TokenType.PLUS, "+", null, 1),
    new Token(TokenType.SEMICOLON, ";", 3, 1),
    new Token(TokenType.EOF, "", null, 1),
  ];
  const parser = new Parser(tokens);

  assertThrows(() => {
    parser.expression();
  });
});

Deno.test("printing", () => {
  const tokens = [
    new Token(TokenType.NUMBER, "1", 1, 1),
    new Token(TokenType.PLUS, "+", null, 1),
    new Token(TokenType.NUMBER, "2", 2, 1),
    new Token(TokenType.SEMICOLON, ";", 3, 1),
    new Token(TokenType.EOF, "", null, 1),
  ];
  const statements = new Parser(tokens).parse();
  void statements;
  // const printed = new AstPrinter().print(statements!);
  // assertEquals(printed, "(+ 1 2)");
});
