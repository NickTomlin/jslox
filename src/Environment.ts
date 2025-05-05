import { LoxRuntimeError } from "./Error.ts";
import { Token } from "./Token.ts";

export class Environment {
  readonly enclosing: Environment | null = null;
  private values = new Map();

  constructor(enclosing: Environment | null = null) {
    this.enclosing = enclosing;
  }

  define(name: string, value: unknown) {
    this.values.set(name, value);
  }

  assign(name: Token, value: unknown) {
    if (this.values.has(name.lexeme)) {
      this.values.set(name.lexeme, value);
      return;
    }

    if (this.enclosing) {
      this.enclosing.assign(name, value);
      return;
    }

    throw new LoxRuntimeError(name, `Undefined variable "${name.lexeme}"`);
  }

  get(name: Token): unknown {
    if (this.values.has(name.lexeme)) {
      // TODO: i'm not sure about this check
      // do we allow var a = nil?
      if (this.values.get(name.lexeme) === null) {
        throw new LoxRuntimeError(
          name,
          `Attempted to access "${name.lexeme}" before it was initialized.`,
        );
      }
      return this.values.get(name.lexeme);
    }

    if (this.enclosing) {
      return this.enclosing.get(name);
    }
    throw new LoxRuntimeError(name, `Undefined variable "${name.lexeme}"`);
  }

  ancestor(distance: number): Environment | null {
    // deno-lint-ignore no-this-alias
    let env: Environment | null = this;
    for (let i = 0; i < distance; i++) {
      if (env === null) {
        throw new Error("No enclosing environment found.");
      }
      env = env.enclosing;
    }

    return env;
  }

  getAt(distance: number, name: string): unknown {
    // TODO: should we expose values here?
    return this.ancestor(distance)?.values.get(name);
  }

  assignAt(distance: number, name: Token, value: unknown): void {
    this.ancestor(distance)?.assign(name, value);
  }

  // for debugging mainly...
  toString() {
    return this.values.entries();
  }
}
