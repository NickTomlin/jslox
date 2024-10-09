import { assertEquals } from "@std/assert";
import { run } from "./main.ts";

function assertCompiles(source: string) {
  const { errors, tokens } = run(source)
  assertEquals(0, errors.length, `Expected no errors but got: ${errors}`);

  return { errors, tokens }
}

Deno.test("run", () => {
  assertCompiles("1 + 1")
});

Deno.test("errors", () => {
  assertCompiles("1 + 1");
});


Deno.test("number", () => {
  assertCompiles("1.00")
});

Deno.test("reserved", () => {
  assertCompiles("1 or 2")
})

Deno.test("todo!", () => {
  assertEquals(`
And with that, we now have a complete scanner for the entire Lox lexical grammar. Fire up the REPL and type in some valid and invalid code. Does it produce the tokens you expect? Try to come up with some interesting edge cases and see if it handles them as it should.
    https://craftinginterpreters.com/scanning.html#challenges`,
    "nope"
  )
})