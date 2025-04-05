import { LoxCallable } from "./LoxCallable.ts";

export class LoxInstance {
  klass: LoxCallable;

  constructor(klass: LoxCallable) {
    this.klass = klass;
  }

  toString(): string {
    return `<instance ${this.klass}>`;
  }
}

