import type {NetworkAsk, NetworkEvent} from "../simulation";

// The network a program is on, from the page's side of it: whoever is at the page is the one other there.
// Connections to the program's ports, and over them what a browser asks (HTTP) and web sockets. No page is
// touched here: what shows the program's own pages is web-page/.

/** Someone's end of a connection to a program. */
export interface LineEnds {
  data(bytes: Uint8Array): void;
  // The program let go of it, or never took it.
  closed(): void;
}

export interface Line {
  send(bytes: Uint8Array): void;
  close(): void;
}

// Each connection on the page has a number of its own, whichever program it's to: one that goes on after
// its circuit was built again may still have the last one's in mind.
let lines = 0;

export class ProgramNetwork {
  /** Its program's address there, once it has one, and the name it goes by besides. */
  address?: string;
  name?: string;
  /** What it listens at. */
  ports: readonly number[] = [];
  /** Another number each time any of those is something else. */
  version = 0;
  private readonly open = new Map<number, LineEnds>();
  // Its circuit was built again, and it hasn't said yet that it's still there.
  private unsure = false;

  constructor(private readonly ask: (ask: NetworkAsk) => void) {}

  /** What the program did there. */
  hear(events: readonly NetworkEvent[]) {
    for (const event of events) {
      if (event.kind === "on") {
        this.unsure = false;
        this.stands(event.address, event.name, event.ports);
      } else if (event.kind === "data") this.open.get(event.id)?.data(event.bytes);
      else this.drop(event.id);
    }
  }

  /** Its circuit has been built again: every connection is gone, and a program that still runs says where
   *  it stands. */
  rebuilt() {
    for (const id of Array.from(this.open.keys())) this.drop(id);
    this.unsure = true;
  }

  /** It has run on since. */
  settle() {
    if (this.unsure) this.stands(undefined, undefined, []);
    this.unsure = false;
  }

  private stands(address: string | undefined, name: string | undefined, ports: readonly number[]) {
    if (address === this.address && name === this.name && ports.join() === this.ports.join()) return;
    Object.assign(this, {address, name, ports});
    this.version++;
  }

  private drop(id: number) {
    const ends = this.open.get(id);
    this.open.delete(id);
    ends?.closed();
  }

  connect(port: number, ends: LineEnds): Line {
    const id = ++lines;
    this.open.set(id, ends);
    this.ask({kind: "open", id, port});
    return {
      send: bytes => {
        if (this.open.has(id)) this.ask({kind: "data", id, bytes});
      },
      close: () => {
        if (this.open.delete(id)) this.ask({kind: "close", id});
      },
    };
  }
}

// --- What a browser asks ---

export interface PageRequest {
  method: string;
  // From its "/" on.
  path: string;
  headers?: readonly (readonly [name: string, value: string])[];
  body?: Uint8Array;
}

export interface PageAnswer {
  status: number;
  statusText: string;
  headers: [name: string, value: string][];
}

/** What's told of an answer as it comes. */
export interface AnswerEnds {
  head(answer: PageAnswer): void;
  body(bytes: Uint8Array): void;
  // All of it has come; or it broke off, or never began: `why`.
  end(why?: string): void;
}

export const headerOf = ({headers}: PageAnswer, name: string): string | undefined => headers.find(([own]) => own.toLowerCase() === name)?.[1];

const joined = (a: Uint8Array, b: Uint8Array): Uint8Array => {
  if (!a.length) return b;
  const all = new Uint8Array(a.length + b.length);
  all.set(a);
  all.set(b, a.length);
  return all;
};
const MAX_HEADER = 64 * 1024;
const MAX_MESSAGE = 4 * 1024 * 1024;
const NONE: Uint8Array = new Uint8Array();

/** Asks a program for something, as a browser does. Returns what gives up on it. */
export function askPage(network: ProgramNetwork, port: number, host: string, {method, path, headers = [], body}: PageRequest, on: AnswerEnds): () => void {
  let left = NONE, answer: PageAnswer | undefined, over = false;
  // How much of its body is still to come: unknown until it hangs up, or in pieces, each with its length.
  let size = Infinity, piece: number | undefined;
  const chunked = () => piece !== undefined;
  const end = (why?: string) => {
    if (over) return;
    over = true;
    line.close();
    on.end(why);
  };
  // The next line of it; nothing until all of that has come.
  const nextLine = (): string | undefined => {
    const at = left.indexOf(10);
    if (at < 0) return undefined;
    const text = new TextDecoder().decode(left.subarray(0, at)).replace(/\r$/, "");
    left = left.slice(at + 1);
    return text;
  };
  const read = () => {
    if (!answer) {
      // Its head, to the empty line that ends it.
      const text = new TextDecoder("latin1").decode(left);
      const found = /\r?\n\r?\n/.exec(text);
      if ((found?.index ?? left.length) > MAX_HEADER) return end("its response headers are too large");
      if (!found) return;
      const [first, ...lines] = text.slice(0, found.index).split(/\r?\n/);
      left = left.slice(found.index + found[0].length);
      const [, status, statusText = ""] = /^HTTP\/\S+\s+(\d{3})\s*(.*)$/.exec(first) ?? [];
      if (!status) return end("it doesn’t answer as a web server does");
      answer = {
        status: Number(status), statusText,
        headers: lines.flatMap((item): [string, string][] => {
          const colon = item.indexOf(":");
          return colon > 0 ? [[item.slice(0, colon).trim(), item.slice(colon + 1).trim()]] : [];
        }),
      };
      const length = headerOf(answer, "content-length");
      if (method === "HEAD" || answer.status === 204 || answer.status === 304) size = 0;
      else if (/chunked/i.test(headerOf(answer, "transfer-encoding") ?? "")) piece = 0;
      else if (length !== undefined) {
        size = Number(length);
        if (!/^\d+$/.test(length) || !Number.isSafeInteger(size)) return end("invalid Content-Length");
      }
      on.head(answer);
    }
    while (!over && chunked() && left.length) {
      if (!piece) {
        const newline = left.indexOf(10);
        if ((newline < 0 ? left.length : newline) > MAX_HEADER) return end("its chunk header is too large");
        const text = nextLine();
        if (text === undefined) return;
        // The end of the piece before.
        if (!text) continue;
        const length = text.split(";", 1)[0].trim();
        piece = parseInt(length, 16);
        if (!/^[0-9a-f]+$/i.test(length) || !Number.isSafeInteger(piece)) return end("invalid chunk size");
        if (!piece) return end();
      }
      const some = left.slice(0, piece);
      left = left.slice(some.length);
      piece -= some.length;
      if (some.length) on.body(some);
    }
    if (over || chunked()) return;
    const some = left.slice(0, size);
    left = NONE;
    size -= some.length;
    if (some.length) on.body(some);
    if (!size) end();
  };
  const line = network.connect(port, {
    data: bytes => {
      if (over) return;
      left = joined(left, bytes);
      read();
    },
    // One that said how long it is or came in pieces broke off; any other is all there.
    closed: () => end(!answer ? left.length ? "it hung up in the middle of its answer" : "it hung up without an answer" : size !== Infinity || chunked() ? "it hung up in the middle of its answer" : undefined),
  });
  const own = new Set(headers.map(([name]) => name.toLowerCase()));
  const all = [
    `${method} ${path} HTTP/1.1`, `Host: ${host}`, ...(own.has("accept") ? [] : ["Accept: */*"]), ...headers.map(([name, value]) => `${name}: ${value}`),
    ...(body || /^(?:POST|PUT|PATCH)$/.test(method) ? [`Content-Length: ${body?.length ?? 0}`] : []), ...(own.has("connection") ? [] : ["Connection: close"]),
  ];
  line.send(joined(new TextEncoder().encode(`${all.join("\r\n")}\r\n\r\n`), body ?? NONE));
  return () => {
    over = true;
    line.close();
  };
}

// --- Web sockets ---

export interface SocketEnds {
  open(): void;
  message(data: string | Uint8Array): void;
  closed(code: number): void;
}

export interface Socket {
  send(data: string | Uint8Array): void;
  close(): void;
}

const TEXT = 1, BINARY = 2, CLOSE = 8, PING = 9, PONG = 10;
// The code for one that went without a word.
const LOST = 1006;

/** Opens a web socket to a program. */
export function openSocket(network: ProgramNetwork, port: number, host: string, path: string, protocols: readonly string[], on: SocketEnds): Socket {
  let left = NONE, open = false, over = false, kind = TEXT, pieces = NONE;
  const end = (code: number) => {
    if (over) return;
    over = true;
    line.close();
    on.closed(code);
  };
  const frame = (opcode: number, data: Uint8Array) => {
    const {length} = data;
    // What a browser sends is always masked; with nothing, here, as nobody's in between.
    const head = length < 126 ? [length] : length < 65536 ? [126, length >> 8, length & 255] : [127, 0, 0, 0, 0, ...[24, 16, 8, 0].map(by => length >>> by & 255)];
    head[0] |= 0x80;
    line.send(joined(Uint8Array.from([0x80 | opcode, ...head, 0, 0, 0, 0]), data));
  };
  const read = () => {
    if (!open) {
      const text = new TextDecoder("latin1").decode(left), at = text.indexOf("\r\n\r\n");
      if ((at < 0 ? left.length : at) > MAX_HEADER) return end(LOST);
      if (at < 0) return;
      if (!/^HTTP\/\S+ 101/.test(text)) return end(LOST);
      left = left.slice(at + 4);
      open = true;
      on.open();
    }
    while (!over && left.length >= 2) {
      const opcode = left[0] & 15, short = left[1] & 127;
      const from = short < 126 ? 2 : short === 126 ? 4 : 10;
      if (left.length < from) return;
      const length = short < 126 ? short : left.subarray(2, from).reduce((sum, byte) => sum * 256 + byte, 0);
      if (length > MAX_MESSAGE || (opcode < CLOSE && pieces.length + length > MAX_MESSAGE)) return end(1009);
      if (left.length < from + length) return;
      const data = left.slice(from, from + length), last = left[0] >> 7;
      left = left.slice(from + length);
      if (opcode === CLOSE) {
        frame(CLOSE, data.slice(0, 2));
        end(data.length > 1 ? data[0] << 8 | data[1] : 1005);
      } else if (opcode === PING) frame(PONG, data);
      else if (opcode !== PONG) {
        if (opcode) kind = opcode;
        pieces = joined(pieces, data);
        if (!last) continue;
        const whole = pieces;
        pieces = NONE;
        on.message(kind === TEXT ? new TextDecoder().decode(whole) : whole);
      }
    }
  };
  const line = network.connect(port, {
    data: bytes => {
      if (over) return;
      left = joined(left, bytes);
      read();
    },
    closed: () => end(LOST),
  });
  line.send(new TextEncoder().encode([
    `GET ${path} HTTP/1.1`, `Host: ${host}`, "Connection: Upgrade", "Upgrade: websocket", "Sec-WebSocket-Version: 13", "Sec-WebSocket-Key: cGVyZmJvYXJkZGVzaWduZQ==",
    ...(protocols.length ? [`Sec-WebSocket-Protocol: ${protocols.join(", ")}`] : []),
  ].join("\r\n") + "\r\n\r\n"));
  return {
    send: data => typeof data === "string" ? frame(TEXT, new TextEncoder().encode(data)) : frame(BINARY, data),
    close: () => {
      if (open && !over) frame(CLOSE, Uint8Array.from([3, 232]));
      end(1000);
    },
  };
}
