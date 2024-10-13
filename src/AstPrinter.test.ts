import { assertEquals } from "@std/assert";
import { Literal, Unary } from "./Expr.ts";
import { Token } from "./Token.ts";
import { print } from "./AstPrinter.ts";
import { TokenType } from "./TokenType.ts";

Deno.test("ast printer", () => {
    const expression = new Unary(new Token(TokenType.MINUS, "-", null, 1), new Literal(123))
    const printed = print(expression);
    assertEquals(printed, "(+ 1 (* 2 3))");
});