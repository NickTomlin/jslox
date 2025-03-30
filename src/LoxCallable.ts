import { Interpreter } from "./Interpreter.ts";

export abstract class LoxCallable {
  abstract arity(): number;
  abstract call(interpreter: Interpreter, args: unknown[]): unknown;
  toString(): string {
    return "<native-fn>";
  }

  static isCallable(object: unknown): object is LoxCallable {
    if (object && typeof object === "object") {
      return "arity" in object && "call" in object;
    } else {
      return false;
    }
  }
}
