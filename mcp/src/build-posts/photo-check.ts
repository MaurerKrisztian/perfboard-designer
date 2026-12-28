// Checks a photo by its own bytes, not by what its sender calls it, and takes out everything in the
// file that isn't the picture: where and when it was taken, the camera, the author, hidden thumbnails.
// The editor has already drawn the photo anew, which loses all that; this is for whoever sends one
// another way. Only a JPEG, a WebP or a PNG passes, and what's kept is rebuilt from the parts named here.

export type PhotoType = "jpg" | "webp" | "png";

export interface CheckedPhoto {
  type: PhotoType;
  width: number;
  height: number;
  bytes: Uint8Array;
}

const ascii = (bytes: Uint8Array, at: number, length: number) => String.fromCharCode(...bytes.subarray(at, at + length));

function joined(parts: Uint8Array[]): Uint8Array {
  const bytes = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    bytes.set(part, at);
    at += part.length;
  }
  return bytes;
}

// Markers without a length after them: restarts and TEM.
const isBare = (marker: number) => (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01;
// The frame headers, which hold the size.
const isFrame = (marker: number) => marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;

// What a segment is kept for: the picture's own tables, JFIF's header (APP0), a colour profile (APP2 when it
// is one) and Adobe's note of how the colours are stored (APP14). Not Exif or XMP (APP1) or comments.
function keepsSegment(marker: number, bytes: Uint8Array, dataAt: number): boolean {
  if (marker === 0xe2) return ascii(bytes, dataAt, 11) === "ICC_PROFILE";
  if (marker >= 0xe0 && marker <= 0xef) return marker === 0xe0 || marker === 0xee;
  return marker !== 0xfe;
}

function readJpeg(bytes: Uint8Array): CheckedPhoto | undefined {
  const parts = [bytes.subarray(0, 2)];
  let width = 0, height = 0;
  let at = 2;
  while (at + 4 <= bytes.length) {
    if (bytes[at] !== 0xff) return undefined;
    const marker = bytes[at + 1];
    if (marker === 0xff) {
      at++;
      continue;
    }
    // The end, and whatever was put after it left behind.
    if (marker === 0xd9) break;
    if (isBare(marker)) {
      at += 2;
      continue;
    }
    const length = bytes[at + 2] << 8 | bytes[at + 3];
    let end = at + 2 + length;
    if (length < 2 || end > bytes.length) return undefined;
    if (isFrame(marker)) {
      height = bytes[at + 5] << 8 | bytes[at + 6];
      width = bytes[at + 7] << 8 | bytes[at + 8];
    }
    if (marker === 0xda) {
      // The picture's data runs to the next marker that isn't a stuffed byte or a restart.
      while (end + 1 < bytes.length && !(bytes[end] === 0xff && bytes[end + 1] !== 0 && bytes[end + 1] !== 0xff && !isBare(bytes[end + 1]))) end++;
      if (end + 1 >= bytes.length) end = bytes.length;
    }
    if (keepsSegment(marker, bytes, at + 4)) parts.push(bytes.subarray(at, end));
    at = end;
  }
  parts.push(new Uint8Array([0xff, 0xd9]));
  return width && height ? {type: "jpg", width, height, bytes: joined(parts)} : undefined;
}

const PNG_CHUNKS = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "gAMA", "cHRM", "sRGB", "iCCP", "sBIT", "bKGD"]);

function readPng(bytes: Uint8Array): CheckedPhoto | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts = [bytes.subarray(0, 8)];
  let width = 0, height = 0;
  let at = 8;
  while (at + 12 <= bytes.length) {
    const end = at + 12 + view.getUint32(at);
    const type = ascii(bytes, at + 4, 4);
    if (end > bytes.length) return undefined;
    if (type === "IHDR") {
      width = view.getUint32(at + 8);
      height = view.getUint32(at + 12);
    }
    if (PNG_CHUNKS.has(type)) parts.push(bytes.subarray(at, end));
    if (type === "IEND") return width && height ? {type: "png", width, height, bytes: joined(parts)} : undefined;
    at = end;
  }
  return undefined;
}

// An animation isn't a photo (ANIM, ANMF): without its frames there's no picture left, so it's refused.
const WEBP_CHUNKS = new Set(["VP8X", "VP8 ", "VP8L", "ALPH", "ICCP"]);
const HAS_ALPHA_OR_PROFILE = 0x30;

function readWebp(bytes: Uint8Array): CheckedPhoto | undefined {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const parts: Uint8Array[] = [];
  let width = 0, height = 0;
  let at = 12;
  while (at + 8 <= bytes.length) {
    const type = ascii(bytes, at, 4);
    const size = view.getUint32(at + 4, true);
    const end = at + 8 + size + (size & 1);
    const data = at + 8;
    if (data + size > bytes.length) return undefined;
    if (WEBP_CHUNKS.has(type)) {
      const chunk = bytes.slice(at, Math.min(end, bytes.length));
      if (type === "VP8 " && size >= 10) {
        width = view.getUint16(data + 6, true) & 0x3fff;
        height = view.getUint16(data + 8, true) & 0x3fff;
      } else if (type === "VP8L" && size >= 5) {
        const packed = view.getUint32(data + 1, true);
        width = (packed & 0x3fff) + 1;
        height = (packed >> 14 & 0x3fff) + 1;
      } else if (type === "VP8X" && size >= 10) {
        chunk[8] &= HAS_ALPHA_OR_PROFILE;
      }
      parts.push(chunk);
      if (chunk.length & 1) parts.push(new Uint8Array(1));
    }
    at = end;
  }
  if (!width || !height) return undefined;
  const body = joined(parts);
  const header = new Uint8Array(12);
  header.set(bytes.subarray(0, 4));
  new DataView(header.buffer).setUint32(4, body.length + 4, true);
  header.set(bytes.subarray(8, 12), 8);
  return {type: "webp", width, height, bytes: joined([header, body])};
}

// The photo in `bytes`, safe to publish; undefined when they aren't one, or are damaged.
export function checkPhoto(bytes: Uint8Array): CheckedPhoto | undefined {
  if (bytes.length < 32) return undefined;
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return readJpeg(bytes);
  if (ascii(bytes, 0, 8) === "\x89PNG\r\n\x1a\n") return readPng(bytes);
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return readWebp(bytes);
  return undefined;
}
