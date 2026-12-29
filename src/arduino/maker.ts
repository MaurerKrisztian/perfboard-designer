import type {Files} from "./pack";
import type {PACKS} from "./packs";
import type {InputFile} from "./toolchain";

// What the compiler's programs are told, which each kind of chip has its own way of: avr.ts, esp32.ts.

/** Where the compiler finds its own files and the core's. */
export const SYSTEM = "/sys";

/** What's told to the compiler of a file. */
export interface Unit {
  // Where it is, and whether it's C rather than C++.
  file: string;
  c?: boolean;
  // Said aloud: what looks like a mistake but compiles. Only for what the user wrote.
  warn?: boolean;
  // The folders of the libraries it may include.
  includes: readonly string[];
}

// The warnings that tell a beginner something, and none about style.
export const WARNINGS = [
  "-Wreturn-type", "-Wparentheses", "-Wuninitialized", "-Wmaybe-uninitialized", "-Warray-bounds", "-Wsequence-point", "-Wdiv-by-zero", "-Wmisleading-indentation",
  "-Wempty-body", "-Wbool-compare", "-Wlogical-not-parentheses", "-Waddress", "-Wformat", "-Wunused-value", "-Wint-to-pointer-cast", "-Wtype-limits", "-Wduplicated-cond",
];

type PackName = keyof typeof PACKS;

export interface Maker {
  // Where its compiler for C++, its assembler and its linker are, its compiler for C, and what they work with.
  readonly packs: {readonly tools: PackName; readonly c: PackName; readonly files: PackName};
  /** What the compiler reads of its files. */
  headers(files: Files): InputFile[];
  /** What the linker reads of them. */
  libraries(files: Files): InputFile[];
  compile(unit: Unit, output: string, needs: string): string[];
  assemble(input: string, output: string): string[];
  link(objects: readonly string[], output: string): string[];
  /** What's compiled already of a library that comes with the editor. */
  ready(library: string, path: string): string | undefined;
  /** Which of the libraries that are part of the core were used, by the headers a file needed. */
  used(needed: readonly string[]): string[];
}
