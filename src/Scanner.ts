import { Keywords } from "./Keywords.ts";
import { Token } from "./Token.ts";
import { TokenType } from "./TokenType.ts";

export class Scanner {
  source: string;
  tokens: Token[] = [];
  start: number = 0;
  current: number = 0;
  line: number = 1;
  errors: string[] = [];

  constructor(source: string) {
    this.source = source;
  }

  scanTokens(): Token[] {
    while (!this.isAtEnd()) {
      this.start = this.current;
      this.scanToken();
    }

    this.tokens.push(new Token(TokenType.EOF, "", null, this.line));
    return this.tokens;
  }

  isAtEnd(): boolean {
    return this.current >= this.source.length;
  }

  advance(): string {
    const currentIndex = this.current;
    this.current = this.current + 1;
    return this.source.charAt(currentIndex);
  }

  addToken(type: TokenType, literal: unknown = null) {
    const text = this.source.substring(this.start, this.current);
    this.tokens.push(new Token(type, text, literal, this.line));
  }

  scanToken() {
    const char = this.advance();
    switch (char) {
      case "(":
        this.addToken(TokenType.LEFT_PAREN);
        break;
      case ")":
        this.addToken(TokenType.RIGHT_PAREN);
        break;
      case "{":
        this.addToken(TokenType.LEFT_BRACE);
        break;
      case "}":
        this.addToken(TokenType.RIGHT_BRACE);
        break;
      case ",":
        this.addToken(TokenType.COMMA);
        break;
      case ".":
        this.addToken(TokenType.DOT);
        break;
      case "-":
        this.addToken(TokenType.MINUS);
        break;
      case "+":
        this.addToken(TokenType.PLUS);
        break;
      case ";":
        this.addToken(TokenType.SEMICOLON);
        break;
      case "*":
        this.addToken(TokenType.STAR);
        break;
      case "!":
        this.addToken(this.match("=") ? TokenType.BANG_EQUAL : TokenType.BANG);
        break;
      case "=":
        this.addToken(
          this.match("=") ? TokenType.EQUAL_EQUAL : TokenType.EQUAL,
        );
        break;
      case "<":
        this.addToken(this.match("=") ? TokenType.LESS_EQUAL : TokenType.LESS);
        break;
      case ">":
        this.addToken(
          this.match("=") ? TokenType.GREATER_EQUAL : TokenType.GREATER,
        );
        break;

      // strings
      case `"`:
        this.string(`"`);
        break;
      case `'`:
        this.string(`'`);
        break;

      // whitespace
      case " ":
      case "\r":
      case "\t":
        break;
      case "\n":
        this.line++;
        break;

      // single line comment
      case "/":
        if (this.match("/")) {
          while (this.peek() != "\n" && !this.isAtEnd()) {
            this.advance();
          }
          // multi-line comments
        } else if (this.match("*")) {
          while (
            !(this.match("*") && this.peekNext() != "/") && !this.isAtEnd()
          ) {
            this.advance();
          }
        } else {
          this.addToken(TokenType.SLASH);
        }
        break;

      default:
        if (this.isDigit(char)) {
          this.number();
        } else if (this.isAlphaNumeric(char)) {
          this.identifier();
        } else {
          this.errors.push(`Unexpected character. ${this.line}:${char}`);
        }
        break;
    }
  }

  string(char: string) {
    while (this.peek() !== char && !this.isAtEnd()) {
      this.advance();
    }

    if (this.isAtEnd()) {
      this.errors.push(`Unterminated ${char}. ${this.line}`);
      return;
    }

    this.advance();

    this.addToken(
      TokenType.STRING,
      this.source.substring(this.start + 1, this.current - 1),
    );
  }

  isDigit(char: string): boolean {
    return char >= "0" && char <= "9";
  }

  isAlphaNumeric(char: string): boolean {
    return this.isAlpha(char) || this.isDigit(char);
  }

  isAlpha(char: string) {
    return (char >= "a" && char <= "z") ||
      (char >= "A" && char <= "Z") ||
      char == "_";
  }

  identifier() {
    while (this.isAlphaNumeric(this.peek())) {
      this.advance();
    }

    const word = this.source.substring(this.start, this.current);
    const keyword = Keywords.get(word);
    if (keyword) {
      this.addToken(keyword);
    } else {
      this.addToken(TokenType.IDENTIFIER);
    }
  }

  number() {
    while (this.isDigit(this.peek())) {
      this.advance();
    }

    if (this.peek() == "." && this.isDigit(this.peekNext())) {
      this.advance();

      while (this.isDigit(this.peek())) {
        this.advance();
      }
    }

    this.addToken(
      TokenType.NUMBER,
      parseInt(this.source.substring(this.start, this.current), 10),
    );
  }

  peek(): string {
    if (this.isAtEnd()) return "\0";
    return this.source.charAt(this.current);
  }

  peekNext(): string {
    if (this.isAtEnd()) return "\0";
    return this.source.charAt(this.current + 1);
  }

  match(expected: string): boolean {
    if (this.isAtEnd()) return false;
    if (this.source.charAt(this.current) != expected) return false;
    this.current++;
    return true;
  }

  hasError(): boolean {
    return this.errors.length > 0;
  }
}
