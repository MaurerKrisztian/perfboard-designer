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

/** What a library's maker calls the boards it's for. */
export type BoardKind = "avr" | "esp32";

interface AboutLibrary {
  name: string;
  version: string;
  // What it's for, in a sentence.
  about: string;
  // The headers a sketch can include of it, the first the one most do.
  headers: string[];
  // The boards it's for: absent, any.
  boards?: string[];
}
export type ShippedLibrary = (Pack | PinnedArchive) & AboutLibrary;
/** One that's part of its board's core, so it's there already. */
export type CoreLibrary = AboutLibrary & {core: string};

export const PACKS: Record<keyof typeof list.packs, Pack> = list.packs;
/** The ones that come with the editor, or that it knows where to get. */
export const LIBRARIES: readonly ShippedLibrary[] = list.libraries;
/** The ones that are part of a board's core: the ESP32's WiFi. */
export const CORE_LIBRARIES: readonly CoreLibrary[] = list.coreLibraries;
/** How many libraries Arduino's registry had when this was made. */
export const REGISTERED: number = list.registered;

// How alike a header's and a library's names are: Servo.h is Servo's before anyone else's.
const same = (a: string, b: string) => a.toLowerCase().replace(/[^a-z0-9]/g, "") === b.toLowerCase().replace(/[^a-z0-9]/g, "");

const fits = ({boards}: AboutLibrary, kind: BoardKind) => !boards || boards.includes(kind);
const has = ({headers}: AboutLibrary, header: string) => headers.some(name => name.toLowerCase() === header.toLowerCase());
const isCore = (library: ShippedLibrary | CoreLibrary): library is CoreLibrary => "core" in library;

/** The libraries there are for a kind of board: those of its core, which go before any other of the same headers. */
export function librariesFor(kind: BoardKind): (ShippedLibrary | CoreLibrary)[] {
  const core = CORE_LIBRARIES.filter(library => fits(library, kind));
  return [...core, ...LIBRARIES.filter(library => fits(library, kind) && !core.some(other => other.name === library.name || has(other, library.headers[0])))].sort((a, b) => a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1);
}

/** The libraries for a kind of board that have a header, the one named after it first. */
export function shippedLibraries(header: string, kind: BoardKind): (ShippedLibrary | CoreLibrary)[] {
  const stem = header.replace(/\.\w+$/, "");
  return librariesFor(kind).filter(library => has(library, header)).sort((a, b) => Number(isCore(b)) - Number(isCore(a)) || Number(same(b.name, stem)) - Number(same(a.name, stem)));
}
