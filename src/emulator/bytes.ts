// Bytes as text and back (base64), in a page, a worker and Node alike.

const DIGITS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
const VALUES = new Uint8Array(128);
[...DIGITS].forEach((digit, value) => { VALUES[digit.charCodeAt(0)] = value; });

export function toBase64(bytes: Uint8Array): string {
  const parts: string[] = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const word = bytes[i] << 16 | (bytes[i + 1] ?? 0) << 8 | (bytes[i + 2] ?? 0);
    const left = bytes.length - i;
    parts.push(DIGITS[word >> 18] + DIGITS[word >> 12 & 63] + (left > 1 ? DIGITS[word >> 6 & 63] : "=") + (left > 2 ? DIGITS[word & 63] : "="));
  }
  return parts.join("");
}

export function fromBase64(text: string): Uint8Array {
  const clean = text.replace(/[^A-Za-z0-9+/]/g, "");
  const bytes = new Uint8Array(clean.length * 3 >> 2);
  for (let i = 0, at = 0; i < clean.length; i += 4) {
    const word = [0, 1, 2, 3].reduce((sum, k) => sum << 6 | (i + k < clean.length ? VALUES[clean.charCodeAt(i + k)] : 0), 0);
    bytes[at++] = word >> 16;
    if (at < bytes.length) bytes[at++] = word >> 8;
    if (at < bytes.length) bytes[at++] = word;
  }
  return bytes;
}
