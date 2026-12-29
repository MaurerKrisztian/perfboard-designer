import type {Target} from "./boards";
import type {Files} from "./pack";
import type {InputFile} from "./toolchain";

// How the compiler's programs are told to make a program for an AVR chip: what avr-gcc would tell them,
// asked with -### and Arduino's own options (platform.txt of the AVR boards), but for its link-time
// optimizer, which this compiler is built without.

const SYSTEM = "/sys";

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
const WARNINGS = [
  "-Wreturn-type", "-Wparentheses", "-Wuninitialized", "-Wmaybe-uninitialized", "-Warray-bounds", "-Wsequence-point", "-Wdiv-by-zero", "-Wmisleading-indentation",
  "-Wempty-body", "-Wbool-compare", "-Wlogical-not-parentheses", "-Waddress", "-Wformat", "-Wunused-value", "-Wint-to-pointer-cast", "-Wtype-limits", "-Wduplicated-cond",
];

export class AvrMaker {
  readonly packs = {tools: "avrTools", c: "avrC", files: "avrFiles"} as const;
  private readonly lib: string;
  private readonly core: string;

  constructor(private readonly target: Target, private readonly mhz: number) {
    this.lib = `${SYSTEM}/lib/${target.avr.libraries ?? target.avr.family}`;
    this.core = `${target.variant}-${mhz}`;
  }

  /** What the compiler reads of its files. */
  headers(files: Files): InputFile[] {
    return [...files].flatMap(([path, bytes]) => /^(?:core|variants|include|gcc)\//.test(path) ? [[`${SYSTEM}/${path}`, bytes] as const] : []);
  }

  /** What the linker reads of them. */
  libraries(files: Files): InputFile[] {
    const {family, libraries = family} = this.target.avr;
    const wanted = [`lib/${libraries}/`, `lib/ldscripts/${family}.`, `cores/${this.core}`];
    return [...files].flatMap(([path, bytes]) => wanted.some(start => path.startsWith(start)) ? [[`${SYSTEM}/${path}`, bytes] as const] : []);
  }

  compile({file, c, warn, includes}: Unit, output: string, needs: string): string[] {
    const {avr, variant, defines} = this.target;
    return [
      "-quiet", `-D__AVR_${avr.macro}__`, `-D__AVR_DEVICE_NAME__=${avr.chip}`, `-DF_CPU=${this.mhz}000000L`, "-DARDUINO=10819", "-DARDUINO_ARCH_AVR", ...defines.map(name => `-D${name}`),
      "-nostdinc", "-isystem", `${SYSTEM}/gcc`, "-isystem", `${SYSTEM}/include`, `-I${SYSTEM}/core`, `-I${SYSTEM}/variants/${variant}`, ...includes.map(folder => `-I${folder}`),
      "-MMD", needs, "-MQ", "x", file, `-mn-flash=${avr.pages ?? 1}`, "-mno-skip-bug", "-dumpbase", file.slice(file.lastIndexOf("/") + 1), `-mmcu=${avr.family}`, ...(avr.compile ?? []),
      "-Os", "-ffunction-sections", "-fdata-sections", "-fmessage-length=0", "-fdiagnostics-parseable-fixits", ...(warn ? WARNINGS : ["-w"]),
      ...(c ? ["-std=gnu11"] : ["-std=gnu++11", "-fpermissive", "-fno-exceptions", "-fno-threadsafe-statics", "-fno-rtti", "-fno-enforce-eh-specs"]), "-o", output,
    ];
  }

  assemble(input: string, output: string): string[] {
    return [`-mmcu=${this.target.avr.family}`, "-mno-skip-bug", "-o", output, input];
  }

  link(objects: readonly string[], output: string): string[] {
    const {avr} = this.target;
    return [
      `-m${avr.family}`, ...avr.link, "-o", output, `${this.lib}/crt${avr.chip}.o`, `-L${this.lib}`, "-T", `${SYSTEM}/lib/ldscripts/${avr.family}.xn`, "--gc-sections", ...objects, `${SYSTEM}/cores/${this.core}.a`, "-lm",
      "--start-group", "-lgcc", "-lm", "-lc", `-l${avr.chip}`, "--end-group",
    ];
  }

  /** What's compiled already of a library that comes with the core: Wire's one file in C. */
  ready(library: string, path: string): string | undefined {
    return library === "Wire" && path === "utility/twi.c" ? `${SYSTEM}/cores/${this.core}-twi.o` : undefined;
  }
}
