import type {SerialOutput} from "../simulation";

// What a program sent to its serial monitor, as lines of text with when each began: what the monitor
// shows and the plotter draws. The last of it, as a program may send thousands of lines a minute. What
// comes to someone at a part's other end, a phone, is kept the same way, with what they write back.

export interface SerialLine {
  // The circuit's own time, in s.
  time: number;
  text: string;
  // It went the other way: what was written back.
  mine?: boolean;
}

const MOST_LINES = 3000;
// A program that never ends its line has it broken here.
const LONGEST_LINE = 2000;

export class SerialLog {
  readonly lines: SerialLine[] = [];
  /** How many lines have gone from the front, so that a line keeps its number. */
  gone = 0;
  /** Another number each time there's more. */
  version = 0;
  /** Changes only when the monitor is cleared, so the plotter can discard old samples. */
  generation = 0;
  // Whether the last line may still go on.
  private open = false;
  private decoder = new TextDecoder();

  /** Whether its last line is all there. */
  get ended(): boolean {
    return !this.open;
  }

  append(sent: readonly SerialOutput[]) {
    for (const {time, bytes} of sent) {
      // A letter's bytes may come in two parts.
      const text = this.decoder.decode(Uint8Array.from(bytes), {stream: true}).replace(/\r/g, "");
      if (text) this.add(text, time);
    }
    this.changed();
  }

  private changed() {
    const over = this.lines.length - MOST_LINES;
    if (over > 0) {
      this.lines.splice(0, over);
      this.gone += over;
    }
    this.version++;
  }

  private add(text: string, time: number) {
    text.split("\n").forEach((part, i, parts) => {
      if (i > 0) this.open = false;
      // Nothing comes after the last end of a line, yet.
      if (!part && i > 0 && i === parts.length - 1) return;
      let line = this.open ? this.lines[this.lines.length - 1] : undefined;
      if (!line) this.lines.push(line = {time, text: ""});
      for (const letter of part) {
        if (line.text.length + letter.length > LONGEST_LINE) this.lines.push(line = {time, text: ""});
        line.text += letter;
      }
      this.open = true;
    });
  }

  /** Adds a line that was written back. */
  say(text: string, time: number) {
    this.lines.push({time, text, mine: true});
    this.open = false;
    this.changed();
  }

  clear() {
    this.gone += this.lines.length;
    this.lines.length = 0;
    this.open = false;
    this.decoder = new TextDecoder();
    this.generation++;
    this.version++;
  }
}

/** The numbers in a line, as Arduino's plotter reads them: "12, 5.5", "12 5.5" or "light:12,heat:5.5".
 *  Nothing for one that says something else. */
export function plottedIn(text: string): {name?: string; value: number}[] {
  const parts = text.trim().replace(/\s*([:=])\s*/g, "$1").split(/[\s,;]+/).filter(Boolean);
  const read = parts.map(part => {
    const [, name, number] = /^(?:(.*?)\s*[:=]\s*)?([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)$/i.exec(part) ?? [];
    const value = Number(number);
    return Number.isFinite(value) ? {...(name ? {name} : {}), value} : undefined;
  });
  return read.length && read.every(Boolean) ? read as {name?: string; value: number}[] : [];
}
