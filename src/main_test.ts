import { assert, assertEquals } from "@std/assert";
import { compile, Runner } from "./main.ts";
import { expandGlob } from "https://deno.land/std@0.224.0/fs/expand_glob.ts";

const files = expandGlob(`${import.meta.dirname}/fixtures/*`);

function run(source: string) {
  const runner = new Runner();
  return runner.run(source);
}

function assertCompiles(source: string) {
  const { errors, tokens } = compile(source);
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
    // TODO: allow for special comment parsing to indicate assertion
    // e.g. a source of "2+2 // result=4" would be expected to compile and evaluate to 4
    assertCompiles(source);
  });
}

Deno.test("run", () => {
  assertCompiles("1 + 1;");
});

Deno.test("errors", () => {
  assertCompiles("1 + 1;");
});

Deno.test("number", () => {
  assertCompiles("1.00;");
});

Deno.test("reserved", () => {
  assertCompiles("1 or 2;");
});

Deno.test("execute: numbers", () => {
  run("2 + 2;");
  run("2 * 2;");
});

Deno.test("execute: strings", () => {
  run(`"Hello " + "World!";`);
  run(`'Hello ' + 'World!';`);
});

Deno.test("execute: mixed", () => {
  run(`"Hello " + 1;`);
  run(`"Hello " + 100;`);
});

/**
 * We are using the return of values from the interpreter
 * mostly for testing
 * if this breaks the functionality of the interpreter
 * we can find a different way (e.g. scraping console or threading
 * a different `output` into things...).
 *
 * We could:
 *
 * - Pass around stdout / stdin functions (which default to console) and use them in tests
 * - Use a different `output` object that we can inspect
 * - Use a different `input` object that we can control
 */
Deno.test("execute: variables", () => {
  const result = run(`var a = 1; var b = 2; print(a + b);`);
  assertEquals(result, [1, 2, 3]);
});

Deno.test("execute: assignment", () => {
  const result = run(`var a = 1; a = 2; print(a);`);
  assertEquals(result, [1, undefined, 2]);
});

Deno.test("execute: scope", () => {
  const result = run(`var a = 1; { var a = 2; print(a); } print(a);`);
  // this is
  assertEquals(result, [1, undefined, 1]);
});

Deno.test("8 challenge 1: make uninitialied access an error", () => {
  const result = run(`
// No initializers.
var a;
var b;

a = "assigned";
print a; // OK, was assigned first.
print b; // Error!
    `);

  const print = result?.find((r) => r === "assigned");
  assert(print, `Expected "assigned" but got ${result}}`);

  const error = result!.find((r) => {
    return r === `Attempted to access "b" before it was initialized.`;
  });
  assert(error, `Expected an error but got ${result}}`);
});
