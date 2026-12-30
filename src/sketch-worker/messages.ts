import type {Built, Checked, RegistryLibrary, Request} from "../arduino";

// What a page asks of its sketch compiler and hears back (worker.ts, builder.ts).

export type SketchAsk =
  // What's wrong with it. `of`: whose it is; a later check of the same makes an earlier one needless.
  | {kind: "check"; of: string; request: Request}
  | {kind: "build"; request: Request}
  // Libraries of Arduino's registry, by a few words or by a header they have.
  | {kind: "search"; text: string}
  | {kind: "header"; header: string}
  // The headers a sketch can include of one of them, "Name@1.2.3", which is downloaded for that.
  | {kind: "headers"; library: string};

export type SketchAnswer = Checked | Built | RegistryLibrary[] | string[];

/** What the compiler is waiting for, for the page to show: how much of what it needs has come. */
export interface SketchProgress {
  what: "compiler" | "library";
  // Which library.
  name?: string;
  // Both in bytes.
  done: number;
  total: number;
}

/** The same in words. */
export const progressText = ({what, name, done, total}: SketchProgress) => what === "library" ? `Getting ${name ?? "a library"}…`
  : `Getting the compiler, once: ${(done / 1e6).toFixed(1)} of ${(total / 1e6).toFixed(1)} MB`;

export type SketchMessage =
  // Where the site has the compiler's files, said once before anything's asked.
  | {type: "start"; base: string}
  | {type: "ask"; id: number; ask: SketchAsk};

export type SketchReply =
  // No answer: a later check made it needless.
  | {type: "answer"; id: number; answer?: SketchAnswer}
  | {type: "failed"; id: number; message: string}
  | {type: "progress"; progress?: SketchProgress};
