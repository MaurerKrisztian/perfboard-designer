// An input problem that should cancel the whole edit and identify the offending operation.
export class OpError extends Error {
  // `reason`: what was wrong, without which op it was in.
  constructor(message: string, readonly reason = message) {
    super(message);
  }
}
