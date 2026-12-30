// A microSD card in its reader: what it answers a program on its SPI pins, and the files that are on it.
// It's a new 4 GB card with one FAT32 volume, nearly all of it nothing yet: only the blocks something was
// ever written to are kept.

const BLOCK = 512;
const BLOCKS = 7_744_512;
// Where its volume starts and how that's laid out, in blocks: two tables of which cluster comes after
// which, then the clusters themselves, the first of them number 2, which holds the top folder.
const VOLUME = {start: 8192, reserved: 32, perCluster: 8, table: 7548, root: 2, id: 0x50425244};
const TABLES = VOLUME.start + VOLUME.reserved;
const CLUSTERS = TABLES + 2 * VOLUME.table;
const LAST = 0x0ffffff8;

// What it says of itself, as a card does: a card of the kind that counts in blocks, of its size.
const CSD = (() => {
  const size = BLOCKS / 1024 - 1;
  return [0x40, 0x0e, 0x00, 0x32, 0x5b, 0x59, 0x00, size >> 16 & 63, size >> 8 & 255, size & 255, 0x7f, 0x80, 0x0a, 0x40, 0x00, 0x01];
})();
const CID = [0x03, 0x53, 0x44, ...Array.from("PERFB", letter => letter.charCodeAt(0)), 0x10, 0x12, 0x34, 0x56, 0x78, 0x01, 0x97, 0x01];

const word = (value: number) => [value & 255, value >> 8 & 255];
const long = (value: number) => [...word(value), ...word(value >>> 16)];
const text = (letters: string, length: number) => Array.from(letters.padEnd(length)).map(letter => letter.charCodeAt(0));

/** A block as it is on a card nothing was written to yet; nothing for one that's all zeroes. */
function asNew(block: number): Uint8Array | undefined {
  const {start, reserved, perCluster, table, root, id} = VOLUME;
  const bytes = new Uint8Array(BLOCK);
  if (block === 0) bytes.set([0x80, 0x01, 0x01, 0x00, 0x0c, 0xfe, 0xff, 0xff, ...long(start), ...long(BLOCKS - start)], 446);
  else if (block === start || block === start + 6) {
    bytes.set([
      0xeb, 0x58, 0x90, ...text("MSDOS5.0", 8), ...word(BLOCK), perCluster, ...word(reserved), 2, ...word(0), ...word(0), 0xf8, ...word(0), ...word(63), ...word(255), ...long(start),
      ...long(BLOCKS - start), ...long(table), ...word(0), ...word(0), ...long(root), ...word(1), ...word(6), ...Array<number>(12).fill(0), 0x80, 0, 0x29, ...long(id), ...text("NO NAME", 11), ...text("FAT32", 8),
    ]);
  } else if (block === start + 1 || block === start + 7) {
    bytes.set([0x52, 0x52, 0x61, 0x41]);
    bytes.set([0x72, 0x72, 0x41, 0x61, ...long(0xffffffff), ...long(0xffffffff)], 484);
  } else if (block === TABLES || block === TABLES + table) {
    bytes.set([...long(0x0ffffff8), ...long(0x0fffffff), ...long(0x0fffffff)]);
    return bytes;
  } else return undefined;
  bytes.set([0x55, 0xaa], 510);
  return bytes;
}

// What a card is asked, by the number each command has.
const ASKED = {
  start: 0, begin: 1, voltage: 8, csd: 9, cid: 10, stop: 12, status: 13, size: 16, read: 17, reads: 18, write: 24, writes: 25, eraseFrom: 32, eraseTo: 33, erase: 38, more: 55, registers: 58, checks: 59,
};
const READY = 0, IDLE = 1, UNKNOWN = 4;
// What comes before a block's bytes, before each of several, and after the last of those.
const BEGINS = 0xfe, BEGINS_ONE = 0xfc, ENDS = 0xfd;
// How long it takes to store a block, in s.
const STORES = 0.4e-3;

/** What it's in the middle of. */
interface Talks {
  asked: boolean;
  idle: boolean;
  command: number[];
  // What it still has to say, and the block it goes on reading out until it's told to stop.
  says: number[];
  reads: number;
  // The block that what it's told goes to, whether more come after it, and what it was told of it yet.
  to: number;
  many: boolean;
  told: number[];
  next: "command" | "begins" | "bytes";
  // It's told a command of the other set, and the blocks it's to wipe.
  more: boolean;
  from: number;
  until: number;
  busyTo: number;
}

// Where the letters are in a piece of a long name.
const LETTERS = [1, 3, 5, 7, 9, 14, 16, 18, 20, 22, 24, 28, 30];

export interface CardFile {
  name: string;
  size: number;
  read(): Uint8Array;
}

export class SdCard {
  static begins(): Talks {
    return {asked: false, idle: true, command: [], says: [], reads: -1, to: 0, many: false, told: [], next: "command", more: false, from: 0, until: 0, busyTo: -1};
  }

  /** `blocks`: those something was written to, each as text, a letter for each byte. */
  constructor(private readonly blocks: Record<number, string>, private readonly memory: {talks: Talks}, private readonly now: () => number) {}

  /** A program has talked to it. */
  get asked(): boolean {
    return this.memory.talks.asked;
  }

  // --- What's on it ---

  private block(at: number): Uint8Array {
    const kept = this.blocks[at];
    return kept === undefined ? asNew(at) ?? new Uint8Array(BLOCK) : Uint8Array.from(kept, letter => letter.charCodeAt(0));
  }

  private store(at: number, bytes: ArrayLike<number>) {
    this.blocks[at] = Array.from(bytes, byte => String.fromCharCode(byte)).join("");
  }

  // The bytes of the clusters that come after one another from this one on.
  private chain(cluster: number, most = Infinity): Uint8Array {
    const parts: Uint8Array[] = [];
    const {perCluster} = VOLUME;
    for (let size = 0; cluster >= 2 && cluster < LAST && size < most && parts.length < 1e5;) {
      for (let i = 0; i < perCluster && size < most; i++, size += BLOCK) parts.push(this.block(CLUSTERS + (cluster - 2) * perCluster + i));
      const table = this.block(TABLES + (cluster >> 7));
      cluster = new DataView(table.buffer).getUint32((cluster & 127) * 4, true) & 0x0fffffff;
    }
    const all = new Uint8Array(parts.length * BLOCK);
    parts.forEach((part, i) => all.set(part, i * BLOCK));
    return all;
  }

  /** The files on it, those in its folders with the folder before their name. */
  files(folder = "", cluster = VOLUME.root): CardFile[] {
    const list = this.chain(cluster);
    const found: CardFile[] = [];
    // What there is so far of the long name of the next one, 13 letters a piece, its last piece first.
    let long = "";
    for (let at = 0; at < list.length && list[at]; at += 32) {
      const entry = list.subarray(at, at + 32);
      const kind = entry[11];
      const view = new DataView(entry.buffer, entry.byteOffset, 32);
      if (kind === 0x0f && entry[0] !== 0xe5) {
        const piece = LETTERS.map(where => String.fromCharCode(view.getUint16(where, true))).join("").split("\0")[0];
        long = piece + (entry[0] & 0x40 ? "" : long);
        continue;
      }
      const called = long;
      long = "";
      // Wiped, the volume's own name, or the folder itself and the one above it.
      if (entry[0] === 0xe5 || kind & 0x08 || entry[0] === 0x2e) continue;
      // A short name is in capitals, but for a mark that it, or its ending, is in small letters.
      const letters = (from: number, to: number, small: number) => {
        const text = String.fromCharCode(...entry.subarray(from, to)).trimEnd();
        return entry[12] & small ? text.toLowerCase() : text;
      };
      const ending = letters(8, 11, 0x10);
      const name = `${folder}${called || `${letters(0, 8, 0x08)}${ending ? `.${ending}` : ""}`}`;
      const first = view.getUint16(20, true) << 16 | view.getUint16(26, true);
      const size = view.getUint32(28, true);
      if (kind & 0x10) found.push(...(folder.length < 200 ? this.files(`${name}/`, first) : []));
      else found.push({name, size, read: () => this.chain(first, size).slice(0, size)});
    }
    return found;
  }

  // --- What it answers ---

  private answer(status: number, ...more: number[]) {
    // It takes a moment to.
    this.memory.talks.says.push(0xff, status, ...more);
  }

  // A block's bytes, as they come: after a while, and with a check nobody looks at after them.
  private give(bytes: ArrayLike<number>) {
    this.memory.talks.says.push(0xff, 0xff, BEGINS, ...Array.from(bytes), 0xff, 0xff);
  }

  private obey([first, a, b, c, d]: number[]) {
    const {talks} = this.memory;
    const command = first & 63;
    const about = (a << 24 | b << 16 | c << 8 | d) >>> 0;
    const {more, idle} = talks;
    const now = idle ? IDLE : READY;
    talks.more = command === ASKED.more;
    if (command !== ASKED.stop) talks.says = [];
    talks.reads = -1;
    if (more) {
      // Told to begin: it does. How many blocks are to come it needn't know.
      if (command === 41) talks.idle = false;
      this.answer(command === 41 ? READY : command === 13 ? now : command === 23 ? now : now | UNKNOWN, ...(command === 13 ? [0] : []));
      return;
    }
    switch (command) {
      case ASKED.start:
        Object.assign(talks, SdCard.begins(), {asked: true});
        return this.answer(IDLE);
      case ASKED.begin:
        talks.idle = false;
        return this.answer(READY);
      case ASKED.voltage: return this.answer(now, 0, 0, c, d);
      case ASKED.registers: return this.answer(now, idle ? 0x40 : 0xc0, 0xff, 0x80, 0);
      case ASKED.more: case ASKED.checks: case ASKED.size: return this.answer(now);
      case ASKED.status: return this.answer(now, 0);
      case ASKED.csd: case ASKED.cid:
        this.answer(now);
        return this.give(command === ASKED.csd ? CSD : CID);
      case ASKED.stop:
        talks.says = [0xff];
        return this.answer(READY);
      case ASKED.read: case ASKED.reads:
        if (idle || about >= BLOCKS) return this.answer(now | (idle ? UNKNOWN : 0x40));
        this.answer(READY);
        this.give(this.block(about));
        if (command === ASKED.reads) talks.reads = about + 1;
        return;
      case ASKED.write: case ASKED.writes:
        if (idle || about >= BLOCKS) return this.answer(now | (idle ? UNKNOWN : 0x40));
        Object.assign(talks, {to: about, many: command === ASKED.writes, next: "begins", told: []});
        return this.answer(READY);
      case ASKED.eraseFrom:
        talks.from = about;
        return this.answer(now);
      case ASKED.eraseTo:
        talks.until = about;
        return this.answer(now);
      case ASKED.erase: {
        const blank = "\0".repeat(BLOCK);
        const written = Object.keys(this.blocks).map(Number).filter(at => at >= talks.from && at <= talks.until);
        for (const at of written) delete this.blocks[at];
        for (const at of [0, VOLUME.start, VOLUME.start + 1, VOLUME.start + 6, VOLUME.start + 7, TABLES, TABLES + VOLUME.table]) {
          if (at >= talks.from && at <= talks.until) this.blocks[at] = blank;
        }
        talks.busyTo = this.now() + STORES;
        return this.answer(READY);
      }
      default: return this.answer(now | UNKNOWN);
    }
  }

  /** The byte it sends next. */
  gives(): number {
    const {talks} = this.memory;
    if (!talks.says.length && talks.reads >= 0 && talks.reads < BLOCKS) this.give(this.block(talks.reads++));
    const byte = talks.says.shift();
    // It holds its line low for as long as it's busy.
    return byte ?? (this.now() < talks.busyTo ? 0 : 0xff);
  }

  /** It's told a byte: gives the one it sends while it's told the next. */
  takes(byte: number): number {
    const {talks} = this.memory;
    if (talks.next === "bytes") {
      talks.told.push(byte);
      if (talks.told.length === BLOCK + 2) {
        this.store(talks.to++, talks.told.slice(0, BLOCK));
        Object.assign(talks, {told: [], next: talks.many ? "begins" : "command", busyTo: this.now() + STORES});
        talks.says.push(0x05, 0);
      }
    } else if (talks.next === "begins" && !talks.command.length && (byte === BEGINS || byte === BEGINS_ONE)) talks.next = "bytes";
    else if (talks.next === "begins" && !talks.command.length && byte === ENDS) {
      Object.assign(talks, {next: "command", busyTo: this.now() + STORES});
      talks.says.push(0xff);
    } else if (talks.command.length || (byte & 0xc0) === 0x40) {
      talks.command.push(byte);
      if (talks.command.length === 6) {
        const {command} = talks;
        talks.command = [];
        talks.next = "command";
        this.obey(command);
      }
    }
    return this.gives();
  }
}
