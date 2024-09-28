import { assertEquals } from "@std/assert";
import { run } from "./main.ts";


Deno.test("run", async () => {
  assertEquals(await run("1 + 1"), undefined);
})