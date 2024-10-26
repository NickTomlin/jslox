import { assertEquals } from "@std/assert";
import { Binary, Grouping, Literal, Unary } from "./Expr.ts";
import { Token } from "./Token.ts";
import { print } from "./AstPrinter.ts";
import { TokenType } from "./TokenType.ts";

Deno.test("ast printer", () => {
  const expression = new Binary(
    new Unary(
      new Token(TokenType.MINUS, "-", null, 1),
      new Literal(123),
    ),
    new Token(TokenType.STAR, "*", null, 1),
    new Grouping(
      new Literal(45.67),
    ),
  );

  const printed = print(expression);
  assertEquals(printed, "(* (- 123) (group 45.67))");
});
