import type {Files} from "./pack";

// Runs the compiler's programs: GCC's compiler, assembler and linker as WebAssembly, each with a small
// file system of its own in memory. Each run is a fresh start, as they expect; what a browser made of
// their code is kept, so only the first takes long.

/** A file for a program to read: where it finds it, and what's in it. */
export type InputFile = readonly [path: string, bytes: Uint8Array];

export interface Run {
  // Whether it did what it was asked to.
  ok: boolean;
  // What it said, a line each.
  said: string[];
  // The files it was to write, those it did.
  outputs: (Uint8Array | undefined)[];
}

// What Emscripten makes of a program.
interface Program {
  FS: {
    mkdirTree(path: string): void;
    writeFile(path: string, data: Uint8Array, options: {canOwn: boolean}): void;
    readFile(path: string): Uint8Array;
    chdir(path: string): void;
  };
  callMain(args: string[]): number;
}
type Start = (options: Record<string, unknown>) => Promise<Program>;

export class Tool {
  private constructor(private readonly name: string, private readonly start: Start, private readonly code: WebAssembly.Module) {}

  /** The program of that name in the compiler's files. `load` runs the text of a module and gives what it exports. */
  static async load(name: string, files: Files, load: (code: string) => Promise<Record<string, unknown>>): Promise<Tool> {
    const [script, code] = [files.get(`${name}.mjs`), files.get(`${name}.wasm`)];
    if (!script || !code) throw new Error(`There's no ${name} among the compiler's files.`);
    const [module, compiled] = await Promise.all([load(new TextDecoder().decode(script)), WebAssembly.compile(code as BufferSource)]);
    return new Tool(name, module.default as Start, compiled);
  }

  /** Runs it in `folder`, on those files. `outputs`: the files it's to write. */
  async run(args: readonly string[], files: Iterable<InputFile>, outputs: readonly string[], folder = "/"): Promise<Run> {
    const said: string[] = [];
    const program = await this.start({
      noInitialRun: true, thisProgram: `/bin/${this.name}`, print: (line: string) => said.push(line), printErr: (line: string) => said.push(line),
      instantiateWasm: (imports: WebAssembly.Imports, done: (instance: WebAssembly.Instance, module: WebAssembly.Module) => void) => {
        void WebAssembly.instantiate(this.code, imports).then(instance => done(instance, this.code));
        return {};
      },
    });
    const made = new Set<string>();
    for (const [path, bytes] of files) {
      const parent = path.slice(0, path.lastIndexOf("/"));
      if (parent && !made.has(parent)) {
        program.FS.mkdirTree(parent);
        made.add(parent);
      }
      program.FS.writeFile(path, bytes, {canOwn: true});
    }
    if (folder !== "/") program.FS.chdir(folder);
    let code: number;
    try {
      // It changes the list it's given.
      code = program.callMain([...args]);
    } catch (error) {
      // It says it's done by an exception with how it went, and anything else is a fall.
      code = (error as {status?: number}).status ?? -1;
      if (code < 0) said.push(`${this.name} stopped: ${error}`);
    }
    const written = outputs.map(path => {
      try {
        return program.FS.readFile(path);
      } catch {
        return undefined;
      }
    });
    return code ? {ok: false, said, outputs: []} : {ok: true, said, outputs: written};
  }
}
