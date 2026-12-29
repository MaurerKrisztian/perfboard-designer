import list from "./packs.json";

// What's in assets/arduino/ for compiling sketches: the compiler, the core and the libraries that come
// with the editor. packs.json is written by tools/arduino/make-packs.mjs with the files themselves,
// never by hand.

/** A file of assets/arduino/, by its name there, and how big it is to download. */
export interface Pack {
  file: string;
  bytes: number;
}

export interface PinnedArchive {
  url: string;
  sha256: string;
  bytes: number;
  // AVR-specific exclusions applied after verifying the original ZIP.
  leave?: readonly string[];
}

export type ShippedLibrary = (Pack | PinnedArchive) & {
  name: string;
  version: string;
  // What it's for, in a sentence.
  about: string;
  // The headers a sketch can include of it.
  headers: string[];
};

export const PACKS: Record<keyof typeof list.packs, Pack> = list.packs;
export const LIBRARIES: readonly ShippedLibrary[] = list.libraries;
/** How many libraries Arduino's registry had when this was made. */
export const REGISTERED: number = list.registered;

// How alike a header's and a library's names are: Servo.h is Servo's before anyone else's.
const same = (a: string, b: string) => a.toLowerCase().replace(/[^a-z0-9]/g, "") === b.toLowerCase().replace(/[^a-z0-9]/g, "");

/** The libraries that come with the editor that have a header, the one named after it first. */
export function shippedLibraries(header: string): ShippedLibrary[] {
  const wanted = header.toLowerCase();
  const found = LIBRARIES.filter(({headers}) => headers.some(name => name.toLowerCase() === wanted));
  const stem = header.replace(/\.\w+$/, "");
  return found.sort((a, b) => Number(same(b.name, stem)) - Number(same(a.name, stem)));
}
