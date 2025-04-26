import { Environment } from "./Environment.ts";
import { Interpreter } from "./Interpreter.ts";
import { LoxCallable } from "./LoxCallable.ts";
import { ReturnException } from "./ReturnException.ts";
import { Function } from "./Stmt.ts";

export class LoxFunction extends LoxCallable {
  constructor(
    private readonly declaration: Function,
    private readonly closure: Environment,
    private readonly isInitializer: boolean = false,
  ) {
    super();
  }

  override arity(): number {
    return this.declaration.params.length;
  }

  override toString(): string {
    return `<fn ${this.declaration.name.lexeme}>`;
  }

  override call(interpreter: Interpreter, args: unknown[]): unknown {
    const environment = new Environment(this.closure);
    this.declaration.params.forEach((param, i) => {
      environment.define(param.lexeme, args[i]);
    });

    try {
      interpreter.executeBlock(this.declaration.body, environment);
    } catch (err) {
      if (err instanceof ReturnException) {
        if (this.isInitializer) {
          return this.closure.getAt(0, "this");
        }
        return err.val;
      } else {
        throw err;
      }
    }

    if (this.isInitializer) {
      return this.closure.getAt(0, "this");
    } else {
      return null;
    }
  }

  bind(instance: unknown): LoxFunction {
    const environment = new Environment(this.closure);
    environment.define("this", instance);
    return new LoxFunction(this.declaration, environment, this.isInitializer);
  }
}
