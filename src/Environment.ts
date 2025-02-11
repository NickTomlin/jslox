import { LoxRuntimeError } from "./Error.ts";
import { Token } from "./Token.ts";

export class Environment {
    private values = new Map()

    define(name: string, value: unknown) {
        this.values.set(name, value)
    }

    get(name: Token): unknown {
        if (this.values.has(name.lexeme)) {
            return this.values.get(name.lexeme)
        }
        throw new LoxRuntimeError(name, `Undefined variable "${name.lexeme}"`)
    }

    // for debugging mainly...
    toString() {
        return this.values.entries()
    }
}