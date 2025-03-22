export class ReturnException extends Error {
  val: unknown = null;
  constructor(val: unknown) {
    super();
    this.val = val;
  }
}
