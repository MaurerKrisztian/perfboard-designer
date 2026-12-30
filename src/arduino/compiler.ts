import type {Firmware} from "../emulator";
import {toBase64} from "../emulator";
import type {McuBoardId} from "../parts/microcontrollers";
import type {Program} from "../project-file/programs";
import {type Making, makingOf} from "./boards";
import {readElf} from "./elf";
import {isHeader, type Library, readLibraryArchive} from "./library";
import {type Files, unpack} from "./pack";
import {CORE_LIBRARIES, LIBRARIES, type Pack, PACKS, type PinnedArchive, type ShippedLibrary, shippedLibraries} from "./packs";
import {type Problem, readLinkProblems, readProblems, tooBig} from "./problems";
import {includesOf, MAIN_FILE, type Sketch, sketchCpp, sketchFiles} from "./sketch";
import {type InputFile, Tool} from "./toolchain";

// Compiles a sketch, in a page's worker or on Node alike: what Arduino's software does, with the same
// compiler, core and libraries, but for where it runs. What it needs of its surroundings, it's handed
// (CompilerHost). It keeps what it made: a library is compiled once, a sketch only when it's changed.

export interface CompilerHost {
  /** The bytes of a file of assets/arduino/. */
  pack(pack: Pack): Promise<Uint8Array>;
  /** The original Arduino ZIP, checked against its pinned SHA-256 before use. */
  pinned(archive: PinnedArchive): Promise<Uint8Array>;
  /** Runs the text of a JavaScript module and gives what it exports. */
  module(code: string): Promise<Record<string, unknown>>;
  /** The archive of a library from Arduino's registry, by its name and version, "Name@1.2.3". Absent: only
   *  those that come with the editor. */
  library?(id: string): Promise<Uint8Array>;
  /** What was kept under that name before, and keeping something: what was compiled of the libraries. */
  recall?(name: string): Promise<Uint8Array | undefined>;
  keep?(name: string, bytes: Uint8Array): void;
}

export interface Request {
  sketch: Sketch;
  board: McuBoardId;
  // How fast its chip runs.
  mhz: number;
  // The libraries from Arduino's registry it may use besides the ones that come with the editor.
  libraries?: readonly string[];
}

/** What's asked for a program that's kept in a project, in a chip that runs at `mhz`. */
export const requestFor = ({code, files, libraries}: Program, board: McuBoardId, mhz: number): Request => ({
  sketch: {code, ...(files?.length ? {files} : {})}, board, mhz, ...(libraries?.length ? {libraries} : {}),
});

export interface UsedLibrary {
  name: string;
  version: string;
}

export interface Checked {
  // Whether it can be made into a program.
  ok: boolean;
  problems: Problem[];
  // The libraries it uses, and those they use.
  libraries: UsedLibrary[];
}

/** How much of the chip a program takes, in bytes. */
export interface Size {
  flash: number;
  flashRoom: number;
  ram: number;
  ramRoom: number;
}

export interface Built extends Checked {
  firmware?: Firmware;
  size?: Size;
}

// A library as the compiler sees it: in a folder of its own.
interface Shelved extends Library {
  id: string;
  folder: string;
  // The headers its own headers ask for that it hasn't got.
  asks: string[];
  // The sources of it that are compiled by themselves.
  units: string[];
}

interface CompiledUnit {
  object: Uint8Array;
  // The libraries whose headers it used, by their folders.
  uses: string[];
  // Replay headers discovered during compilation to restore the link dependencies on a cache hit.
  headers: string[];
  dependencies: string[];
  // The libraries it used that are part of the core.
  core: string[];
}

interface Session {
  making: Making;
  request: Request;
  // The libraries on the way to being used, by their folders, in the order they were found.
  known: Map<string, Shelved>;
}

// How many compiled sketches and library files are kept in memory.
const KEPT_SKETCHES = 12;
const KEPT_OBJECTS = 400;
const SOURCE = /\.(?:c|cc|cpp|cxx)$/i;
const isC = (path: string) => /\.c$/.test(path);
const decode = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const encode = (text: string) => new TextEncoder().encode(text);
const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "library";

// What takes a while to get, got once: the last ones used are kept. One that failed is tried again the
// next time it's asked for, as a download may go right then.
class Kept<T> {
  private readonly items = new Map<string, Promise<T>>();
  constructor(private readonly most = Infinity) {}

  get(key: string, make: () => Promise<T>): Promise<T> {
    const {items} = this;
    const item = items.get(key) ?? make();
    items.delete(key);
    items.set(key, item);
    if (items.size > this.most) items.delete(items.keys().next().value as string);
    item.catch(() => this.forget(key, item));
    return item;
  }

  forget(key: string, item: Promise<T>) {
    if (this.items.get(key) === item) this.items.delete(key);
  }
}

/** The file that wasn't found, when that's what stopped the compiler. */
export const missingHeader = (said: readonly string[]) => said.map(line => /fatal error: (.+?): No such file or directory/.exec(line)?.[1]).find(Boolean);

export class Compiler {
  private readonly packs = new Kept<Files>();
  private readonly tools = new Kept<Tool>();
  private readonly libraries = new Kept<Shelved>();
  private readonly objects = new Kept<CompiledUnit | {said: string[]}>(KEPT_OBJECTS);
  private readonly checked = new Kept<Checked & {objects: Uint8Array[]; uses: string[]; core: Set<string>; session: Session}>(KEPT_SKETCHES);
  private readonly built = new Kept<Built>(KEPT_SKETCHES);

  constructor(private readonly host: CompilerHost) {}

  /** What's wrong with a sketch, if anything. */
  async check(request: Request): Promise<Checked> {
    const {ok, problems, libraries} = await this.sketch(request);
    return {ok, problems, libraries};
  }

  /** Makes it into a program. */
  build(request: Request): Promise<Built> {
    return this.built.get(JSON.stringify(request), () => this.make(request));
  }

  // --- The compiler's files ---

  private files(pack: Pack): Promise<Files> {
    return this.packs.get(pack.file, async () => unpack(await this.host.pack(pack)));
  }

  private tool(pack: Pack, name: string): Promise<Tool> {
    return this.tools.get(`${pack.file} ${name}`, async () => Tool.load(name, await this.files(pack), code => this.host.module(code)));
  }

  // --- Libraries ---

  private shelve(id: string, name: string, get: () => Promise<Library>): Promise<Shelved> {
    return this.libraries.get(id, async () => {
      const library = await get();
      const {files} = library;
      const [asks, included] = [new Set<string>(), new Set<string>()];
      for (const [path, bytes] of files) {
        for (const header of includesOf(decode(bytes))) {
          const nearby = path.includes("/") ? `${path.slice(0, path.lastIndexOf("/") + 1)}${header}` : header;
          if (SOURCE.test(header)) included.add(files.has(nearby) ? nearby : header);
          else if (isHeader(path) && !files.has(nearby) && !files.has(header)) asks.add(header);
        }
      }
      // A source that another takes in whole isn't compiled again by itself.
      return {...library, id, folder: `/lib/${slug(name)}`, asks: [...asks], units: [...files.keys()].filter(path => SOURCE.test(path) && !included.has(path))};
    });
  }

  private standardLibrary(item: ShippedLibrary): Promise<Shelved> {
    const {name, version, about} = item;
    if ("file" in item) return this.shelve(item.file, name, async () => ({name, version, about, files: await this.files(item)}));
    const key = JSON.stringify([item.sha256, item.leave]);
    return this.shelve(key, name, async () => {
      const {files} = await readLibraryArchive(await this.host.pinned(item), item.leave);
      return {name, version, about, files};
    });
  }

  // The library a header is in: one the sketch brought, else one that comes with the editor.
  private async libraryWith(header: string, {request, making}: Session): Promise<Shelved | undefined> {
    const {library} = this.host;
    if (library) {
      for (const id of request.libraries ?? []) {
        const standard = LIBRARIES.find(item => id === `${item.name}@${item.version}`);
        const brought = standard ? await this.standardLibrary(standard) : await this.shelve(id, id.replace(/@[^@]*$/, ""), async () => readLibraryArchive(await library(id)));
        if (brought.files.has(header)) return brought;
      }
    }
    const shipped = shippedLibraries(header, making.kind)[0];
    return shipped && !("core" in shipped) ? this.standardLibrary(shipped) : undefined;
  }

  // Puts the libraries that those headers are in within reach, and the ones their headers ask for.
  private async reach(session: Session, headers: readonly string[]): Promise<boolean> {
    let found = false;
    for (const header of headers) {
      // The core's own is there already, and goes before anyone else's.
      if (shippedLibraries(header, session.making.kind).some(library => "core" in library)) continue;
      if ([...session.known.values()].some(({files}) => files.has(header))) continue;
      const library = await this.libraryWith(header, session);
      if (!library || session.known.has(library.folder)) continue;
      session.known.set(library.folder, library);
      found = true;
      await this.reach(session, library.asks);
    }
    return found;
  }

  // --- One file ---

  // Compiles a file, and as long as it stops at a header that some library has, once more with that library.
  private async unit(session: Session, file: string, own: readonly InputFile[], warn: boolean, folder?: string): Promise<{said: string[]; compiled?: CompiledUnit}> {
    const {making: {maker}, known} = session;
    const [output, needs] = ["/out.s", "/out.d"];
    const {tools, c, files} = maker.packs;
    const [compiler, assembler, system] = await Promise.all([isC(file) ? this.tool(PACKS[c], "cc1") : this.tool(PACKS[tools], "cc1plus"), this.tool(PACKS[tools], "as"), this.files(PACKS[files])]);
    const headers: string[] = [];
    for (;;) {
      const inputs: InputFile[] = [...maker.headers(system), ...own];
      for (const library of known.values()) for (const [path, bytes] of library.files) inputs.push([`${library.folder}/${path}`, bytes]);
      const includes = [...known.values()].flatMap(library => [library.folder, ...([...library.files.keys()].some(path => path.startsWith("utility/")) ? [`${library.folder}/utility`] : [])]);
      const run = await compiler.run(maker.compile({file, c: isC(file), warn, includes}, output, needs), inputs, [output, needs], folder);
      const missing = missingHeader(run.said);
      if (missing && await this.reach(session, [missing])) {
        headers.push(missing);
        continue;
      }
      const [text, list] = run.outputs;
      if (!run.ok || !text) return {said: run.said};
      const assembled = await assembler.run(maker.assemble(output, "/out.o"), [[output, text]], ["/out.o"]);
      const [object] = assembled.outputs;
      const needed = list ? decode(list).split(/\s+/) : [];
      const used = [...known.values()].filter(({folder}) => needed.some(path => path.startsWith(`${folder}/`)));
      const uses = used.map(({folder}) => folder);
      const dependencies = used.map(({id}) => id);
      return object ? {said: run.said, compiled: {object, uses, headers, dependencies, core: maker.used(needed)}} : {said: [...run.said, ...assembled.said]};
    }
  }

  private async libraryUnit(session: Session, library: Shelved, path: string): Promise<CompiledUnit | {said: string[]}> {
    const {making: {maker}, request, known} = session;
    // The same CPU and core can have different board macros. Include order also matters when
    // two libraries provide the same header. Standard library IDs identify the pack or the ZIP and its source filters.
    const tools = Object.values(maker.packs).map(pack => PACKS[pack].file);
    const name = JSON.stringify([request.board, request.mhz, tools, library.id, path, request.libraries, [...known.values()].map(({id}) => id)]);
    const made = this.objects.get(name, async () => {
      const kept = await this.recalled(name);
      if (kept) {
        await this.reach(session, kept.headers);
        if (kept.uses.every((folder, i) => known.get(folder)?.id === kept.dependencies[i])) return kept;
      }
      const {compiled, said} = await this.unit(session, `${library.folder}/${path}`, [], false);
      if (!compiled) return {said};
      const {object, ...metadata} = compiled;
      this.host.keep?.(name, packed([["uses", encode(JSON.stringify(metadata))], ["object", object]]));
      return compiled;
    });
    const found = await made;
    if ("said" in found) this.objects.forget(name, made);
    else await this.reach(session, found.headers);
    return found;
  }

  private async recalled(name: string): Promise<CompiledUnit | undefined> {
    try {
      const kept = await this.host.recall?.(name);
      const files = kept && await unpack(kept);
      const [metadata, object] = [files?.get("uses"), files?.get("object")];
      if (!metadata || !object) return undefined;
      const {uses, headers, dependencies, core} = JSON.parse(decode(metadata)) as Omit<CompiledUnit, "object">;
      if (![uses, headers, dependencies, core].every(list => Array.isArray(list) && list.every(item => typeof item === "string")) || uses.length !== dependencies.length) return undefined;
      return {object, uses, headers, dependencies, core};
    } catch {
      return undefined;
    }
  }

  // --- The whole ---

  private sketch(request: Request) {
    return this.checked.get(JSON.stringify(request), () => this.compile(request));
  }

  private async compile(request: Request) {
    const making = makingOf(request.board, request.mhz);
    if (!making) throw new Error("Programs for that board can't be compiled here.");
    const session: Session = {making, request, known: new Map()};
    const {tabs, others} = sketchFiles(request.sketch);
    const own: InputFile[] = [...tabs, ...others].map(({name, code}) => [`/sketch/${name}`, encode(code)] as const);
    const names = new Set(others.map(({name}) => name));
    await this.reach(session, [...tabs, ...others].flatMap(({code}) => includesOf(code)).filter(header => !names.has(header)));
    const [problems, objects, uses, core]: [Problem[], Uint8Array[], Set<string>, Set<string>] = [[], [], new Set(), new Set()];
    let ok = true;
    // A tab may itself be named sketch.cpp. A leading dot is reserved for generated files.
    const main = ".sketch.cpp";
    const units: [string, InputFile[]][] = [[main, [[`/sketch/${main}`, encode(sketchCpp(request.sketch))], ...own]]];
    for (const {name} of others) {
      if (SOURCE.test(name)) units.push([name, own]);
      else if (name.endsWith(".S")) {
        ok = false;
        problems.push({kind: "error", file: name, line: 1, column: 1, text: "Separate assembly files aren't supported here.", said: name});
      }
    }
    for (const [file, inputs] of units) {
      const {said, compiled} = await this.unit(session, file, inputs, true, "/sketch");
      const messages = readProblems(said, request.sketch, making.kind);
      problems.push(...messages);
      if (!compiled) {
        ok = false;
        if (!messages.some(({kind}) => kind === "error")) problems.push({
          kind: "error", file: file === main ? MAIN_FILE : file, line: 1, column: 1,
          text: "The compiler couldn't build this file.", said: said.find(line => /error/i.test(line)) ?? said[0] ?? "",
        });
      } else {
        objects.push(compiled.object);
        compiled.uses.forEach(folder => uses.add(folder));
        compiled.core.forEach(name => core.add(name));
      }
    }
    const libraries = [...coreLibraries(core), ...[...uses].map(folder => session.known.get(folder) as Shelved).map(({name, version}) => ({name, version}))];
    return {ok, problems, libraries, core, objects, uses: [...uses], session};
  }

  private async make(request: Request): Promise<Built> {
    const {ok, problems, libraries, objects, uses, core, session} = await this.sketch(request);
    if (!ok) return {ok, problems, libraries};
    const {making: {maker, chip, flash, ram: ramRoom, start}, known} = session;
    const linked: InputFile[] = objects.map((object, i) => [`/out/sketch${i}.o`, object] as const);
    const ready: string[] = [];
    const queue = [...uses];
    for (const folder of queue) {
      const library = known.get(folder) as Shelved;
      for (const path of library.units) {
        const made = maker.ready(library.name, path);
        if (made) {
          ready.push(made);
          continue;
        }
        const compiled = await this.libraryUnit(session, library, path);
        if ("said" in compiled) return {ok: false, problems: [...problems, libraryProblem(library, compiled.said)], libraries};
        linked.push([`/out/${linked.length}.o`, compiled.object]);
        for (const use of compiled.uses) if (!queue.includes(use)) queue.push(use);
        compiled.core.forEach(name => core.add(name));
      }
    }
    const all = [...coreLibraries(core), ...queue.map(folder => known.get(folder) as Shelved).map(({name, version}) => ({name, version}))];
    const linker = await this.tool(PACKS[maker.packs.tools], "ld");
    const inputs = [...linked, ...maker.libraries(await this.files(PACKS[maker.packs.files]))];
    const {said, outputs: [elf]} = await linker.run(maker.link([...linked.map(([path]) => path), ...ready], "/out.elf"), inputs, ["/out.elf"]);
    if (!elf) return {ok: false, problems: [...problems, ...readLinkProblems(said, request.sketch)], libraries: all};
    const {image, ram} = readElf(elf, start);
    const size: Size = {flash: image.length, flashRoom: flash, ram, ramRoom};
    const over = tooBig(size);
    const reported = over ? [...problems, over] : problems;
    if (over?.kind === "error") return {ok: false, problems: reported, libraries: all, size};
    return {ok: true, problems: reported, libraries: all, size, firmware: {target: chip, image: toBase64(image), hertz: request.mhz * 1e6, ram}};
  }
}

const coreLibraries = (names: Set<string>): UsedLibrary[] => CORE_LIBRARIES.filter(({name}) => names.has(name)).map(({name, version}) => ({name, version}));

// A library that can't be compiled, as it was made for another board or needs what isn't here.
function libraryProblem({name}: Library, said: string[]): Problem {
  const missing = missingHeader(said);
  return {
    kind: "error", file: MAIN_FILE, line: 1, column: 1, text: `The library ${name} can't be compiled for this board.`,
    hint: missing ? `It needs ${missing}, which no library here has.` : "It may be made for other boards only, or for another version of a library it uses.",
    said: said.find(line => /error:/.test(line)) ?? said[0] ?? "", ...(missing ? {missing} : {}),
  };
}

// The way unpack() reads it, unzipped.
function packed(files: readonly InputFile[]): Uint8Array {
  const head = encode(JSON.stringify(files.map(([path, bytes]) => [path, bytes.length])));
  const bytes = new Uint8Array(4 + head.length + files.reduce((sum, [, data]) => sum + data.length, 0));
  new DataView(bytes.buffer).setUint32(0, head.length, true);
  bytes.set(head, 4);
  let at = 4 + head.length;
  for (const [, data] of files) {
    bytes.set(data, at);
    at += data.length;
  }
  return bytes;
}
