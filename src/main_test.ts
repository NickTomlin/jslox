import { assertEquals } from "@std/assert";
import { run } from "./main.ts";

Deno.test("run", () => {
  assertEquals(run("1 + 1"), undefined);
});
