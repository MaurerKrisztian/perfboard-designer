// A zip archive of a few small files, kept in it as they are: what the Arduino IDE opens a sketch of
// several files from, in a folder of its name.

const TABLE = Uint32Array.from({length: 256}, (_, i) => {
  let value = i;
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

const checksum = (bytes: Uint8Array) => (bytes.reduce((sum, byte) => TABLE[(sum ^ byte) & 255] ^ (sum >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;

/** An archive of files by their paths, with "/" between folders. */
export function zipped(files: ReadonlyMap<string, string>): Uint8Array {
  const text = new TextEncoder();
  const parts: Uint8Array[] = [], list: Uint8Array[] = [];
  let at = 0;
  const now = new Date();
  const time = now.getHours() << 11 | now.getMinutes() << 5 | now.getSeconds() >> 1;
  const day = Math.max(0, now.getFullYear() - 1980) << 9 | now.getMonth() + 1 << 5 | now.getDate();
  for (const [path, code] of files) {
    const name = text.encode(path), data = text.encode(code);
    // What the archive says of a file before it, and again in its list at the end.
    const about = (signature: number, length: number) => {
      const head = new DataView(new ArrayBuffer(length));
      const from = length === 46 ? 6 : 4;
      head.setUint32(0, signature, true);
      if (length === 46) head.setUint16(4, 20, true);
      // Version 2.0, its name in UTF-8, stored as it is.
      [20, 0x0800, 0, time, day].forEach((value, i) => head.setUint16(from + 2 * i, value, true));
      [checksum(data), data.length, data.length].forEach((value, i) => head.setUint32(from + 10 + 4 * i, value, true));
      head.setUint16(from + 22, name.length, true);
      return head;
    };
    const entry = about(0x02014b50, 46);
    entry.setUint32(42, at, true);
    list.push(new Uint8Array(entry.buffer), name);
    const own = [new Uint8Array(about(0x04034b50, 30).buffer), name, data];
    parts.push(...own);
    at += own.reduce((sum, {length}) => sum + length, 0);
  }
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.size, true);
  end.setUint16(10, files.size, true);
  end.setUint32(12, list.reduce((sum, {length}) => sum + length, 0), true);
  end.setUint32(16, at, true);
  const all = [...parts, ...list, new Uint8Array(end.buffer)];
  const archive = new Uint8Array(all.reduce((sum, {length}) => sum + length, 0));
  all.reduce((to, part) => {
    archive.set(part, to);
    return to + part.length;
  }, 0);
  return archive;
}
