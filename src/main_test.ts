import { assertEquals } from "@std/assert";
import { run } from "./main.ts";
import { expandGlob } from "https://deno.land/std@0.224.0/fs/expand_glob.ts";

const files = expandGlob(`${import.meta.dirname}/fixtures/*`);

function assertCompiles(source: string) {
  const { errors, tokens } = run(source);
  assertEquals(
    0,
    errors.length,
    `Expected no errors but got: ${JSON.stringify(errors)}`,
  );
  return { errors, tokens };
}

for await (const file of files) {
  Deno.test(`fixtures/${file.name}`, () => {
    const source = Deno.readTextFileSync(file.path);
    assertCompiles(source);
  });
}

Deno.test("run", () => {
  assertCompiles("1 + 1");
});

Deno.test("errors", () => {
  assertCompiles("1 + 1");
});

Deno.test("number", () => {
  assertCompiles("1.00");
});

Deno.test("reserved", () => {
  assertCompiles("1 or 2");
});

Deno.test("todo", () =>
  assertEquals(
    true,
    false,
    "Visitors??? https://craftinginterpreters.com/representing-code.html#visitors-for-expressions",
  ));
