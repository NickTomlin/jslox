import { Interpreter } from "./Interpreter.ts";
import { LoxCallable } from "./LoxCallable.ts";
import { LoxFunction } from "./LoxFunction.ts";
import { LoxInstance } from "./LoxInstance.ts";

export class LoxClass extends LoxCallable {
  constructor(
    private readonly name: string,
    private readonly methods: Map<string, LoxFunction>,
  ) {
    super();
  }

  override call(_interpreter: Interpreter, _args: unknown[]) {
    const instance = new LoxInstance(this);
    return instance;
  }

  findMethod(name: string): LoxFunction | null {
    return this.methods.get(name) ?? null;
  }

  override arity(): number {
    return 0;
  }

  override toString(): string {
    return `<class ${this.name}>`;
  }
}
