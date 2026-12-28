import {POST_ID_ALPHABET} from "../editor";

// `length` characters nobody can guess, none of them easily mistaken for another.
export function randomId(length: number): string {
  let id = "";
  // A byte past the last whole round of the alphabet would favour its first letters.
  const usable = 256 - 256 % POST_ID_ALPHABET.length;
  while (id.length < length) {
    for (const byte of crypto.getRandomValues(new Uint8Array(length * 2))) {
      if (byte < usable && id.length < length) id += POST_ID_ALPHABET[byte % POST_ID_ALPHABET.length];
    }
  }
  return id;
}

export async function sha256(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, "0")).join("");
}
