import { Interpreter } from "./Interpreter.ts";
import { LoxCallable } from "./LoxCallable.ts";
import { LoxInstance } from "./LoxInstance.ts";
import { Function } from "./Stmt.ts";

export class LoxClass extends LoxCallable {
  constructor(
    private readonly name: string,
    private readonly methods: Function[],
  ) {
    super();
  }

  override call(_interpreter: Interpreter, _args: unknown[]) {
    const instance = new LoxInstance(this);
    return instance;
  }

  override arity(): number {
    return 0;
  }

  override toString(): string {
    return `<class ${this.name}>`;
  }
}
