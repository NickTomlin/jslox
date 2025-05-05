import { Interpreter } from "./Interpreter.ts";
import { LoxCallable } from "./LoxCallable.ts";
import { LoxFunction } from "./LoxFunction.ts";
import { LoxInstance } from "./LoxInstance.ts";

export class LoxClass extends LoxCallable {
  constructor(
    readonly name: string,
    readonly superclass: LoxClass | null,
    private readonly methods: Map<string, LoxFunction>,
  ) {
    super();
  }

  override call(_interpreter: Interpreter, _args: unknown[]) {
    const instance = new LoxInstance(this);

    const initializer = this.findMethod("init");
    if (initializer) {
      initializer.bind(instance).call(_interpreter, _args);
    }

    return instance;
  }

  findMethod(name: string): LoxFunction | null {
    if (this.methods.has(name)) {
      return this.methods.get(name) ?? null;
    }

    if (this.superclass) {
      return this.superclass.findMethod(name);
    }

    return null;
  }

  override arity(): number {
    const initializer = this.findMethod("init");
    if (!initializer) {
      return 0;
    }

    return initializer.arity();
  }

  override toString(): string {
    return `<class ${this.name}>`;
  }
}
