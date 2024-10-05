import { assertEquals, assertThrows } from "@std/assert";
import { run } from "./main.ts";

Deno.test("run", () => {
  assertEquals(run("1 + 1"), undefined);
});

Deno.test("errors", () => {
  // https://craftinginterpreters.com/scanning.html
  assertThrows(
    () => {
      run("1 + 1");
    },
    Error,
    "Unexpected character.",
  );
});
