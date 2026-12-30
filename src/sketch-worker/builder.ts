import type {Built, Checked, RegistryLibrary, Request} from "../arduino";
import type {SketchAnswer, SketchAsk, SketchMessage, SketchProgress, SketchReply} from "./messages";
import SketchWorker from "./worker?worker";

// The page's end of its sketch compiler. There's one for the page, started when a sketch is first to be
// compiled, and it stays: what it has loaded and made is quick to use again.

// How long one may take. The longest there are, with a dozen big libraries, take a few seconds on a slow
// phone; one that takes longer than this never ends.
const TOO_LONG = 90_000;

interface Waiting {
  message: Extract<SketchMessage, {type: "ask"}>;
  resolve(answer: SketchAnswer | undefined): void;
  reject(error: Error): void;
  since: number;
}

class SketchBuilder {
  /** What it's waiting for now, if anything has to be downloaded. */
  progress?: SketchProgress;

  private worker?: Worker;
  private readonly waiting = new Map<number, Waiting>();
  private readonly listeners = new Set<() => void>();
  // What was built, by what was asked, so that what's there already is there at once.
  private readonly built = new Map<string, Built>();
  private asked = 0;
  private watch?: ReturnType<typeof setInterval>;

  /** Whether it has been asked for anything on this page: the compiler is downloaded the first time. */
  get begun(): boolean {
    return this.asked > 0;
  }

  /** Calls back when `progress` changes. Returns a function that stops it. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /** What's wrong with a sketch; nothing when it was asked again meanwhile. `of`: whose it is. */
  check(of: string, request: Request): Promise<Checked | undefined> {
    return this.ask({kind: "check", of, request}) as Promise<Checked | undefined>;
  }

  async build(request: Request): Promise<Built> {
    const key = JSON.stringify(request);
    const known = this.built.get(key);
    if (known) return known;
    const built = await this.ask({kind: "build", request}) as Built;
    this.built.set(key, built);
    if (this.built.size > 30) this.built.delete(this.built.keys().next().value as string);
    return built;
  }

  /** What building it came to, if it has been built already. */
  known(request: Request): Built | undefined {
    return this.built.get(JSON.stringify(request));
  }

  search(text: string): Promise<RegistryLibrary[]> {
    return this.ask({kind: "search", text}) as Promise<RegistryLibrary[]>;
  }

  /** The libraries of Arduino's registry that most likely have a header. */
  librariesWith(header: string): Promise<RegistryLibrary[]> {
    return this.ask({kind: "header", header}) as Promise<RegistryLibrary[]>;
  }

  /** The headers a sketch can include of one of them, "Name@1.2.3". */
  headersOf(library: string): Promise<string[]> {
    return this.ask({kind: "headers", library}) as Promise<string[]>;
  }

  private ask(ask: SketchAsk): Promise<SketchAnswer | undefined> {
    return new Promise((resolve, reject) => {
      const message: Waiting["message"] = {type: "ask", id: ++this.asked, ask};
      this.waiting.set(message.id, {message, resolve, reject, since: performance.now()});
      try {
        this.start().postMessage(message);
      } catch (error) {
        this.failed(error instanceof Error ? error.message : String(error));
      }
      this.watch ??= setInterval(() => this.look(), 2000);
    });
  }

  private start(): Worker {
    if (this.worker) return this.worker;
    const worker = this.worker = new SketchWorker({name: "sketches"});
    worker.onmessage = ({data}: MessageEvent<SketchReply>) => this.hear(data);
    worker.onerror = event => {
      event.preventDefault();
      this.failed(event.message || "This browser can't run the Arduino compiler.");
    };
    // Every page that compiles is a folder below the site's top.
    const start: SketchMessage = {type: "start", base: new URL("../arduino/", location.href).href};
    worker.postMessage(start);
    return worker;
  }

  private hear(reply: SketchReply) {
    if (reply.type === "progress") {
      this.progress = reply.progress;
      // Something is still coming, however slowly.
      for (const item of this.waiting.values()) item.since = performance.now();
      this.tell();
      return;
    }
    const item = this.waiting.get(reply.id);
    this.waiting.delete(reply.id);
    // The one after it starts only now.
    for (const other of this.waiting.values()) other.since = performance.now();
    if (reply.type === "answer") item?.resolve(reply.answer);
    else item?.reject(new Error(reply.message));
    this.rest();
  }

  private look() {
    if ([...this.waiting.values()].some(({since}) => performance.now() - since > TOO_LONG)) this.failed("Compiling it took too long, so it was stopped.");
  }

  // It's of no use any more: another is started when one's needed again.
  private failed(message: string) {
    this.worker?.terminate();
    this.worker = undefined;
    this.progress = undefined;
    const waiting = [...this.waiting.values()];
    this.waiting.clear();
    for (const {reject} of waiting) reject(new Error(message));
    this.rest();
    this.tell();
  }

  private rest() {
    if (this.waiting.size || this.watch === undefined) return;
    clearInterval(this.watch);
    this.watch = undefined;
  }

  private tell() {
    for (const listener of this.listeners) listener();
  }
}

/** The page's sketch compiler. */
export const sketchBuilder = new SketchBuilder();
