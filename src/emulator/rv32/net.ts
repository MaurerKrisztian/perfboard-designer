import type {NetworkEvent} from "../machine";
import {Call} from "./calls";

interface Line {
  port: number;
  // What the other end sent that the program hasn't read yet, and whether it has let go.
  comes: number[];
  over: boolean;
  // Whether the program has it, rather than it waiting to be let in.
  taken: boolean;
}

// How many may wait at a port to be let in, as on the chip.
const QUEUE = 8;

/** The network a program is on, as far as it can tell: who opens its pages is on it, and nobody else. */
export class Net {
  // Its address, of four bytes, the first the lowest (0: it's on none), the name it goes by, and the ports
  // it listens at.
  private address = 0;
  private name = "";
  private ports: number[] = [];
  private readonly lines = new Map<number, Line>();

  constructor(private readonly tell: (event: NetworkEvent) => void) {}

  // --- What the program does ---

  /** Answers one of its calls: what goes in x10. `bytes`: the piece of its memory that call is about. */
  call(which: Call, id: number, about: number, bytes: Uint8Array): number {
    const line = this.lines.get(id);
    switch (which) {
    case Call.NetOn:
      this.address = id >>> 0;
      this.name = String.fromCharCode(...bytes);
      this.say();
      return 0;
    case Call.NetListen:
      this.ports = [...this.ports.filter(port => port !== id), ...(about ? [id] : [])];
      this.say();
      return 0;
    case Call.NetAccept: {
      const [next] = [...this.lines].filter(([, {port, taken}]) => port === id && !taken);
      if (!next) return -1;
      next[1].taken = true;
      return next[0];
    }
    case Call.NetAvailable: return !line ? -1 : line.comes.length || (line.over ? -1 : 0);
    case Call.NetRead: {
      if (!line) return -1;
      // Looked at, or taken.
      const some = about ? line.comes.splice(0, bytes.length) : line.comes.slice(0, bytes.length);
      bytes.set(some);
      return some.length;
    }
    case Call.NetWrite:
      if (!line || line.over) return -1;
      this.tell({kind: "data", id, bytes: bytes.slice()});
      return bytes.length;
    case Call.NetClose:
      if (this.lines.delete(id) && !line?.over) this.tell({kind: "closed", id});
      return 0;
    default: return 0;
    }
  }

  private say() {
    const {address, name, ports} = this;
    this.tell({kind: "on", ...(address ? {address: [0, 8, 16, 24].map(by => address >>> by & 255).join("."), name} : {}), ports: [...ports]});
  }

  // --- What someone on the network does ---

  /** Connects to a port, under a number of their own for it. */
  open(id: number, port: number) {
    const waiting = [...this.lines.values()].filter(line => line.port === port && !line.taken).length;
    if (!this.address || !this.ports.includes(port) || waiting >= QUEUE) return this.tell({kind: "closed", id});
    this.lines.set(id, {port, comes: [], over: false, taken: false});
  }

  send(id: number, bytes: Iterable<number>) {
    const line = this.lines.get(id);
    if (line) for (const byte of bytes) line.comes.push(byte);
  }

  close(id: number) {
    const line = this.lines.get(id);
    if (line) line.over = true;
  }

  // --- Starting again ---

  reset() {
    const was = this.address || this.ports.length;
    for (const id of this.lines.keys()) this.tell({kind: "closed", id});
    this.lines.clear();
    this.address = 0;
    this.ports = [];
    if (was) this.say();
  }

  get kept(): object {
    return {address: this.address, name: this.name, ports: this.ports};
  }

  /** On the same network in another circuit: whoever was connected has to ask again. */
  set kept(kept: object) {
    Object.assign(this, kept);
    this.say();
  }
}
