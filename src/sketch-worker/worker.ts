import {Compiler, headersIn, librariesWith, PACKS, readRegistry, type RegistryLibrary, searchRegistry} from "../arduino";
import type {SketchAnswer, SketchAsk, SketchMessage, SketchReply} from "./messages";
import {PackStore} from "./store";

// Compiles sketches off the page's thread (Vite bundles this as a worker, `?worker`), one after another,
// started by builder.ts.

const reply = (message: SketchReply) => self.postMessage(message);

let store: PackStore;
let compiler: Compiler;
let registry: Promise<RegistryLibrary[]> | undefined;

// What's being downloaded, added up: the page shows one bar for all of it.
const coming = new Map<string, {done: number; total: number}>();
function came(name: string, done: number, total: number) {
  coming.set(name, {done, total});
  const all = [...coming.values()];
  const sum = {done: all.reduce((most, item) => most + item.done, 0), total: all.reduce((most, item) => most + item.total, 0)};
  if (sum.done >= sum.total) coming.clear();
  // A library of a few KB is here before anyone could read that it's coming.
  const library = /^(?:https:.*\/|libraries\/)([^/]+?)(?:-[0-9a-f]{8}\.gz|\.zip)$/.exec(name)?.[1];
  reply({type: "progress", ...(sum.done < sum.total ? {progress: {what: library ? "library" : "compiler", ...(library ? {name: library} : {}), ...sum}} : {})});
}

const libraries = () => registry ??= store.pack(PACKS.registry).then(readRegistry).catch((error: unknown) => {
  registry = undefined;
  throw error;
});

/** The archive of a library of the registry, "Name@1.2.3". */
async function archiveOf(id: string): Promise<Uint8Array> {
  const [, name, version] = /^(.*)@([^@]*)$/.exec(id) ?? ["", id, ""];
  const known = (await libraries()).find(library => library.name === name);
  if (!known) throw new Error(`Arduino's registry has no library called ${name}.`);
  return store.archive(version ? known.url.replace(`-${known.version}.zip`, `-${version}.zip`) : known.url, known.size * 1000);
}

function start(base: string) {
  store = new PackStore(base, came);
  compiler = new Compiler({
    pack: pack => store.pack(pack),
    pinned: archive => store.pinned(archive),
    // A page's scripts may only come from the page or the site: this one is made of what it was handed.
    module: async code => {
      const url = URL.createObjectURL(new Blob([code], {type: "text/javascript"}));
      try {
        return await import(/* @vite-ignore */ url) as Record<string, unknown>;
      } finally {
        URL.revokeObjectURL(url);
      }
    },
    library: archiveOf,
    recall: store.recall, keep: store.keep,
  });
}

async function answer(ask: SketchAsk): Promise<SketchAnswer> {
  switch (ask.kind) {
    case "check":
      return compiler.check(ask.request);
    case "build":
      return compiler.build(ask.request);
    case "search":
      return searchRegistry(await libraries(), ask.text);
    case "header":
      return librariesWith(await libraries(), ask.header);
    case "headers":
      return headersIn(await archiveOf(ask.library));
  }
}

const waiting: Extract<SketchMessage, {type: "ask"}>[] = [];
let busy = false;

async function work() {
  if (busy) return;
  busy = true;
  for (let next = waiting.shift(); next; next = waiting.shift()) {
    const {id, ask} = next;
    if (ask.kind === "check" && waiting.some(({ask: later}) => later.kind === "check" && later.of === ask.of)) {
      reply({type: "answer", id});
      continue;
    }
    try {
      reply({type: "answer", id, answer: await answer(ask)});
    } catch (error) {
      reply({type: "failed", id, message: error instanceof Error ? error.message : String(error)});
    }
    // What was typed meanwhile is let in before the next is begun.
    await new Promise(resolve => setTimeout(resolve));
  }
  busy = false;
}

self.onmessage = ({data}: MessageEvent<SketchMessage>) => {
  if (data.type === "start") return start(data.base);
  // Running a program comes before checking another.
  if (data.ask.kind === "build") waiting.unshift(data);
  else waiting.push(data);
  void work();
};
