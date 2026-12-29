// Text on its way to someone who reads it a line at a time: what a program prints to its serial monitor,
// or what comes to a phone from a part that sends through the air.

/** Some bytes that were sent, up to the end of a line, and when. */
export interface SerialOutput {
  time: number;
  bytes: number[];
}

const NEWLINE = 10;

export class SerialText {
  private sent: SerialOutput[] = [];
  private open?: SerialOutput;

  add(bytes: Iterable<number>, time: number) {
    for (const byte of bytes) {
      if (!this.open) this.sent.push(this.open = {time, bytes: []});
      this.open.bytes.push(byte);
      if (byte === NEWLINE) this.open = undefined;
    }
  }

  /** What was sent since this was last asked. */
  take(): SerialOutput[] {
    const {sent} = this;
    this.sent = [];
    this.open = undefined;
    return sent;
  }
}
