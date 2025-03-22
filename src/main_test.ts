import { assertEquals } from "@std/assert";
import { expandGlob } from "https://deno.land/std@0.224.0/fs/expand_glob.ts";
import { compile, Runner } from "./main.ts";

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
