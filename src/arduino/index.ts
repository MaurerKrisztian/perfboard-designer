// Compiles Arduino sketches, for whoever wants to run one: the page (src/sketch-worker/), the tests and
// the MCP server. Pure but for what it's handed (CompilerHost): it knows nothing of parts, circuits or
// pages. See ARCHITECTURE.md, Programs.

export {canCompile, kindOf} from "./boards";
export {type Built, type Checked, Compiler, type CompilerHost, type Request, requestFor, type Size, type UsedLibrary} from "./compiler";
export {headersIn} from "./library";
export {ARDUINO_CONSTANTS, ARDUINO_FUNCTIONS, ARDUINO_TYPES, ESP32_CONSTANTS, ESP32_FUNCTIONS} from "./names";
export {type BoardKind, type CoreLibrary, librariesFor, type Pack, type PinnedArchive, PACKS, REGISTERED, type ShippedLibrary, shippedLibraries} from "./packs";
export type {Fix, Problem} from "./problems";
export {librariesWith, readRegistry, type RegistryLibrary, searchRegistry} from "./registry";
export {includesOf, MAIN_FILE, type Sketch, type SketchFile} from "./sketch";
