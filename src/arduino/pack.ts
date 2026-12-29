// Many files as one, and what's in an archive: how the compiler's files and the libraries come. A pack
// (made by tools/arduino/make-packs.mjs) is gzipped: how long the list of its files is, the list as JSON,
// each with its length, and the files one after the other.

export type Files = Map<string, Uint8Array>;

async function through(bytes: Uint8Array, format: "gzip" | "deflate-raw"): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(new DecompressionStream(format) as unknown as ReadableWritablePair<Uint8Array, Uint8Array>);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Gzipped bytes unpacked; any others as they are, as a server may have unpacked them on the way. */
export const gunzip = async (bytes: Uint8Array): Promise<Uint8Array> => bytes[0] === 0x1f && bytes[1] === 0x8b ? through(bytes, "gzip") : bytes;

/** The files of a pack, by their paths. */
export async function unpack(packed: Uint8Array): Promise<Files> {
  const bytes = await gunzip(packed);
  const head = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true);
  let at = 4 + head;
  const files: Files = new Map();
  for (const [path, length] of JSON.parse(new TextDecoder().decode(bytes.subarray(4, at))) as [string, number][]) {
    files.set(path, bytes.subarray(at, at + length));
    at += length;
  }
  return files;
}

// Far more than any library, so an archive can't fill the memory.
const MAX_FILES = 6000;
const MAX_BYTES = 80_000_000;

/** The files of a zip archive that `wanted` lets through, by their paths. */
export async function unzip(bytes: Uint8Array, wanted: (path: string) => boolean = () => true): Promise<Files> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  let end = bytes.length - 22;
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("That isn't a zip archive.");
  const files: Files = new Map();
  let at = view.getUint32(end + 16, true);
  let sum = 0;
  for (let i = Math.min(view.getUint16(end + 10, true), MAX_FILES); i > 0; i--) {
    const how = view.getUint16(at + 10, true);
    const [packed, size] = [view.getUint32(at + 20, true), view.getUint32(at + 24, true)];
    const [name, extra, note] = [view.getUint16(at + 28, true), view.getUint16(at + 30, true), view.getUint16(at + 32, true)];
    const from = view.getUint32(at + 42, true);
    const path = new TextDecoder().decode(bytes.subarray(at + 46, at + 46 + name));
    at += 46 + name + extra + note;
    if (path.endsWith("/") || !wanted(path)) continue;
    sum += size;
    if (sum > MAX_BYTES) throw new Error("That archive holds too much.");
    const start = from + 30 + view.getUint16(from + 26, true) + view.getUint16(from + 28, true);
    const data = bytes.subarray(start, start + packed);
    files.set(path, how === 8 ? await through(data, "deflate-raw") : data.slice());
  }
  return files;
}
