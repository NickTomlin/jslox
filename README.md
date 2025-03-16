# jslox

This is a Deno implemention the lox language from crafting interpreters.
https://craftinginterpreters.com/

## Running

1. [Install deno](https://docs.deno.com/runtime/fundamentals/installation/)
   - Tested with Deno 2+
2. Run tests `deno run test`
   - Ensure that you have `goldentests` installed, otherwise use
     `deno run test:unit`
3. Run main `deno run -A src/main.ts`

## Golden tests

This project uses [golden tests](https://github.com/jfecher/golden-tests).
Install via the instructions then run `deno run test:golden`

## Attribution

This is almost entirely based off of the amazing of Robert Nystrom in
[Crafting Interpreters](https://craftinginterpreters.com/).
