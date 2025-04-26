import { LoxClass } from "./LoxClass.ts";
import { Token } from "./Token.ts";

export class LoxInstance {
  klass: LoxClass;
  fields = new Map<string, unknown>();

  constructor(klass: LoxClass) {
    this.klass = klass;
  }

  get(name: Token) {
    if (this.fields.has(name.lexeme)) {
      return this.fields.get(name.lexeme);
    }

    const method = this.klass.findMethod(name.lexeme);
    if (method != null) {
      return method.bind(this);
    }

    throw new Error(
      `Undefined property '${name.lexeme}' in instance of class '${this.klass}'.`,
    );
  }

  set(name: Token, value: unknown) {
    this.fields.set(name.lexeme, value);
  }

  toString(): string {
    return `<instance ${this.klass.name}>`;
  }
}
