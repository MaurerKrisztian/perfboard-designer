import type {Esp32Target} from "./boards";
import {type Maker, SYSTEM, type Unit, WARNINGS} from "./maker";
import type {Files} from "./pack";
import {CORE_LIBRARIES} from "./packs";
import type {InputFile} from "./toolchain";

// How the compiler's programs are told to make a program for one of Espressif's chips: for a 32-bit chip
// of our own (tools/arduino/rv32/, src/emulator/rv32/), with Espressif's names for all there is on theirs.

const CHIP = ["-march=rv32imfd", "-mabi=ilp32d"];
const CORE = `${SYSTEM}/esp32`;

export class Esp32Maker implements Maker {
  readonly packs = {tools: "rv32Tools", c: "rv32C", files: "rv32Files"} as const;

  constructor(private readonly target: Esp32Target, private readonly mhz: number) {}

  headers(files: Files): InputFile[] {
    return [...files].flatMap(([path, bytes]) => /^(?:gcc|c\+\+|include)\/|^chip\/.*\.h$|^esp32\/(?:core|libraries)\//.test(path) || path === `esp32/variants/${this.target.variant}/pins_arduino.h` ? [[`${SYSTEM}/${path}`, bytes] as const] : []);
  }

  libraries(files: Files): InputFile[] {
    const {variant, esp32} = this.target;
    const wanted = ["chip/link.ld", "esp32/core.a", `esp32/${esp32.core}.a`, `esp32/variants/${variant}.o`];
    return [...files].flatMap(([path, bytes]) => path.startsWith("lib/") || wanted.includes(path) ? [[`${SYSTEM}/${path}`, bytes] as const] : []);
  }

  compile({file, c, warn, includes}: Unit, output: string, needs: string): string[] {
    const {esp32, variant, defines} = this.target;
    const cpp = `${SYSTEM}/c++`;
    return [
      "-quiet", `-DF_CPU=${this.mhz}000000L`, "-DARDUINO=10819", "-DESP32", "-DARDUINO_ARCH_ESP32", `-DCONFIG_IDF_TARGET_${esp32.core.toUpperCase()}=1`, ...defines.map(name => `-D${name}`),
      // The core's own cmath is in front of C++'s.
      "-nostdinc", ...(c ? [] : ["-nostdinc++"]), "-isystem", `${CORE}/core`, ...(c ? [] : [cpp, `${cpp}/riscv32-unknown-elf`, `${cpp}/backward`]).flatMap(folder => ["-isystem", folder]),
      "-isystem", `${SYSTEM}/gcc`, "-isystem", `${SYSTEM}/include`, ...[`${SYSTEM}/chip`, `${CORE}/libraries`, `${CORE}/variants/${variant}`, ...includes].map(folder => `-I${folder}`),
      "-MMD", needs, "-MQ", "x", file, "-dumpbase", file.slice(file.lastIndexOf("/") + 1), ...CHIP, "-mstrict-align",
      "-Os", "-ffunction-sections", "-fdata-sections", "-fno-math-errno", "-fmessage-length=0", "-fdiagnostics-parseable-fixits", ...(warn ? WARNINGS : ["-w"]),
      ...(c ? ["-std=gnu11"] : ["-std=gnu++17", "-fpermissive", "-fno-exceptions", "-fno-rtti", "-fno-threadsafe-statics"]), "-o", output,
    ];
  }

  assemble(input: string, output: string): string[] {
    return [...CHIP, "-o", output, input];
  }

  link(objects: readonly string[], output: string): string[] {
    const {variant, esp32} = this.target;
    return [
      "-melf32lriscv", "-nostdlib", "--gc-sections", "--no-relax", "-T", `${SYSTEM}/chip/link.ld`, "-o", output, `-L${SYSTEM}/lib`, ...objects,
      "--start-group", `${CORE}/variants/${variant}.o`, `${CORE}/core.a`, `${CORE}/${esp32.core}.a`, "-lstdc++", "-lm", "-lc", "-lgcc", "--end-group",
    ];
  }

  ready(): string | undefined {
    return undefined;
  }

  used(needed: readonly string[]): string[] {
    return CORE_LIBRARIES.filter(({headers}) => needed.includes(`${CORE}/libraries/${headers[0]}`)).map(({name}) => name);
  }
}
