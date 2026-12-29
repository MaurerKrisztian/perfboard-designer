import type {Pack, PinnedArchive} from "../arduino";

// The compiler's files as the page's worker gets them: from the site once, and from the browser after
// that, which keeps them for good as their names say what's in them (Cache Storage). So are the
// libraries downloaded from Arduino, and what was compiled of any. Where a browser keeps nothing, in a
// private window say, they're only downloaded again.

const CACHE = "perfboard-arduino";
// How many compiled pieces of libraries are kept, a few KB each.
const MOST_COMPILED = 1500;

export class PackStore {
  private readonly opening: Promise<Cache | undefined>;

  /** `base`: where the site has them. `coming`: how much of one has come so far. */
  constructor(private readonly base: string, private readonly coming: (name: string, done: number, total: number) => void) {
    this.opening = typeof caches === "undefined" ? Promise.resolve(undefined) : caches.open(CACHE).catch(() => undefined);
  }

  /** A file of the site's. An older one of the same name isn't needed any more once it's here. */
  async pack({file, bytes}: Pack): Promise<Uint8Array> {
    const url = this.base + file;
    const known = await this.kept(url);
    if (known) return known;
    const got = await this.download(url, file, bytes);
    const cache = await this.opening;
    const stem = url.replace(/-[0-9a-f]{8}\.gz$/, "-");
    for (const {url: other} of await cache?.keys().catch(() => []) ?? []) {
      if (other !== url && other.startsWith(stem) && /^[0-9a-f]{8}\.gz$/.test(other.slice(stem.length))) void cache?.delete(other);
    }
    await this.put(url, got);
    return got;
  }

  /** Never trust a cached ZIP just because the URL matches. Registry downloads
   *  share this cache, and a bad entry must not prevent a clean retry. */
  async pinned({url, bytes, sha256}: PinnedArchive): Promise<Uint8Array> {
    const matches = async (data: Uint8Array) => {
      if (data.length !== bytes) return false;
      const hash = await crypto.subtle.digest("SHA-256", data as BufferSource);
      return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("") === sha256;
    };
    const known = await this.kept(url);
    if (known && await matches(known)) return known;
    const got = await this.download(url, url, bytes);
    if (!await matches(got)) throw new Error(`The download of ${url.split("/").pop()} failed its checksum. Please retry.`);
    await this.put(url, got);
    return got;
  }

  /** The archive of a library on Arduino's servers. */
  async archive(url: string, bytes: number): Promise<Uint8Array> {
    const known = await this.kept(url);
    if (known) return known;
    const got = await this.download(url, url, bytes);
    await this.put(url, got);
    return got;
  }

  private readonly compiledUrl = (name: string) => `${this.base}compiled/${encodeURIComponent(name)}`;

  recall = (name: string): Promise<Uint8Array | undefined> => this.kept(this.compiledUrl(name));

  keep = (name: string, bytes: Uint8Array) => {
    void this.put(this.compiledUrl(name), bytes).then(() => this.clear());
  };

  private clearing?: Promise<void>;
  // The oldest go first when there are too many.
  private clear() {
    this.clearing ??= (async () => {
      const cache = await this.opening;
      const compiled = (await cache?.keys() ?? []).filter(({url}) => url.startsWith(`${this.base}compiled/`));
      for (const request of compiled.slice(0, Math.max(0, compiled.length - MOST_COMPILED))) await cache?.delete(request);
    })().catch(() => undefined).then(() => { this.clearing = undefined; });
  }

  private async kept(url: string): Promise<Uint8Array | undefined> {
    try {
      const found = await (await this.opening)?.match(url);
      return found && new Uint8Array(await found.arrayBuffer());
    } catch {
      return undefined;
    }
  }

  private async put(url: string, bytes: Uint8Array): Promise<void> {
    try {
      await (await this.opening)?.put(url, new Response(bytes as BodyInit, {headers: {"content-type": "application/octet-stream"}}));
    } catch {
      // There's no room, or none for this page: it's downloaded again the next time.
    }
  }

  private async download(url: string, name: string, bytes: number): Promise<Uint8Array> {
    let response: Response;
    try {
      response = await fetch(url, {credentials: "omit", referrerPolicy: "no-referrer"});
    } catch {
      throw new Error("It couldn't be downloaded. Check your internet connection and try again.");
    }
    if (!response.ok) throw new Error(`It couldn't be downloaded (${response.status}). Try again in a while.`);
    const reader = response.body?.getReader();
    if (!reader) return new Uint8Array(await response.arrayBuffer());
    const parts: Uint8Array[] = [];
    let done = 0;
    this.coming(name, 0, bytes);
    try {
      for (;;) {
        const {value, done: ended} = await reader.read();
        if (ended) break;
        parts.push(value);
        done += value.length;
        this.coming(name, Math.min(done, bytes), bytes);
      }
    } finally {
      // Even an interrupted transfer must release the worker's progress bar.
      this.coming(name, bytes, bytes);
    }
    const all = new Uint8Array(done);
    let at = 0;
    for (const part of parts) {
      all.set(part, at);
      at += part.length;
    }
    return all;
  }
}
