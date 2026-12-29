import {type AnswerEnds, askPage, headerOf, openSocket, type PageAnswer, type ProgramNetwork, type Socket} from "../network";
import {type Fetched, framedPage, inSandbox, plainPage} from "./pages";
import "./web-page.css";

// The browser of the Web page tab: it opens the pages a program serves on its simulated network, in a frame
// of their own, and passes on what those ask for. Plain elements, so the editor and the shared board's page
// both have it. Everything a page is comes from the sketch: it stays in its sandbox (pages.ts), and its
// messages are only ever taken for wishes about that same program.

interface Visit {
  url: URL;
  method: string;
  headers: [name: string, value: string][];
  body?: Uint8Array;
}

// More than this one after another lead nowhere.
const MOST_MOVES = 8;
// How long an answer may take before the bar says it's waited for, in ms.
const PATIENCE = 700;
const MAX_FILE = 4 * 1024 * 1024;
const SVG = "http://www.w3.org/2000/svg";

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = ""): HTMLElementTagNameMap[K] {
  const made = document.createElement(tag);
  made.className = className;
  made.textContent = text;
  return made;
}

function button(title: string, path: string, act: () => void): HTMLButtonElement {
  const made = element("button", "web-page-tool");
  made.type = "button";
  made.title = title;
  made.setAttribute("aria-label", title);
  const icon = document.createElementNS(SVG, "svg"), line = document.createElementNS(SVG, "path");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  line.setAttribute("d", path);
  icon.append(line);
  made.append(icon);
  made.addEventListener("click", act);
  return made;
}

/** How the circuit stands that the program is in. */
export type RunsNow = "runs" | "paused" | "stopped";

export class WebBrowser {
  readonly element = element("div", "web-page");
  private readonly back = button("Back", "M15 5l-7 7 7 7", () => this.goBack());
  private readonly again = button("Load it again", "M19 12a7 7 0 1 1-2.1-5M19 3v5h-5", () => this.reload());
  private readonly place = element("input", "web-page-address");
  private readonly says = element("p", "web-page-says");
  private readonly note = element("div", "web-page-note");
  private readonly login = element("form", "web-page-login");
  private readonly frame = element("iframe", "web-page-frame");
  private network?: ProgramNetwork;
  private runs: RunsNow = "stopped";
  private seen = -1;
  // Where it has been, and which of those shows.
  private visits: Visit[] = [];
  private at = -1;
  // What gives up on the page being opened.
  private stop?: () => void;
  // Whether the page that shows was opened since the program last began to answer.
  private shown = false;
  private permission?: string;
  private readonly cookies = new Map<string, string>();
  // What the page in the frame is waiting for, by its own numbers: what gives up on each.
  private readonly asked = new Map<number, () => void>();
  private readonly sockets = new Map<number, Socket>();

  /** `who`: the part its program is in, "U1". */
  constructor(private readonly who: string) {
    const bar = element("form", "web-page-bar");
    this.place.type = "text";
    this.place.setAttribute("aria-label", "Address");
    this.place.autocomplete = "off";
    this.place.spellcheck = false;
    this.place.setAttribute("autocapitalize", "off");
    bar.append(this.back, this.again, this.place);
    bar.addEventListener("submit", e => {
      e.preventDefault();
      const url = this.read(this.place.value);
      if (url) this.go({url, method: "GET", headers: []});
      this.place.blur();
    });
    this.says.setAttribute("role", "status");
    this.frame.title = `The web page ${who} serves`;
    // No origin of its own to share with this page, no way out of its frame.
    this.frame.setAttribute("sandbox", "allow-scripts allow-forms");
    this.frame.referrerPolicy = "no-referrer";
    this.makeLogin();
    this.element.append(bar, this.says, this.note, this.login, this.frame);
    window.addEventListener("message", this.hear);
    this.tell("");
    this.stands();
  }

  destroy() {
    window.removeEventListener("message", this.hear);
    this.leave();
    this.element.remove();
  }

  /** Brings it up to date with the circuit: at each of its frames, or whenever that may have changed. */
  update(network: ProgramNetwork | undefined, runs: RunsNow) {
    if (network === this.network && runs === this.runs && (network?.version ?? 0) === this.seen) return;
    if (network !== this.network) {
      this.leave();
      this.frame.removeAttribute("srcdoc");
      this.cookies.clear();
      this.permission = undefined;
      this.login.reset();
      this.login.hidden = true;
      this.visits = [];
      this.at = -1;
      this.tell("");
      this.shown = false;
    }
    this.network = network;
    this.runs = runs;
    this.seen = network?.version ?? 0;
    this.stands();
    if (!this.port) this.shown = false;
    // Its pages can be opened, or can be again: the one that's wanted opens by itself.
    else if (!this.shown && !this.stop && runs === "runs") this.reload();
  }

  // The port its pages are at: the one a browser takes, if it's there.
  private get port(): number | undefined {
    const {address, ports = []} = this.network ?? {};
    return !address ? undefined : ports.includes(80) ? 80 : ports[0];
  }

  private get home(): URL {
    const {port} = this;
    return new URL(`http://${this.network?.address ?? "192.168.1.42"}${port && port !== 80 ? `:${port}` : ""}/`);
  }

  private get hosts(): string[] {
    const {address, name} = this.network ?? {};
    return [address ?? "", ...(name ? [name.toLowerCase(), `${name.toLowerCase()}.local`] : [])].filter(Boolean);
  }

  private read(text: string): URL | undefined {
    try {
      const said = text.trim();
      return new URL(/^[a-z]+:\/\//i.test(said) ? said : said.startsWith("/") || !said ? said || "/" : `http://${said}`, this.home);
    } catch {
      return undefined;
    }
  }

  // --- What it says ---

  // What stands in the way of a page, or nothing.
  private stands() {
    const {network, who, runs} = this;
    const text = runs === "stopped" ? ["Run the circuit, and the web page its sketch serves opens here."]
      : !network?.address ? [`${who} isn’t on a network yet.`, "Its sketch joins one with WiFi.begin(\"name\", \"password\"), any name will do here, or makes its own with WiFi.softAP(\"name\")."]
        : !this.port ? [`${who} is at ${network.address}, but serves nothing there yet.`, "Its sketch has to start its web server, with server.begin()."] : [];
    this.note.replaceChildren(...text.map(line => element("p", "", line)));
    this.note.hidden = !text.length;
    if (text.length) this.login.hidden = true;
    this.frame.hidden = !!text.length || !this.login.hidden;
    this.back.disabled = this.at < 1;
    this.again.disabled = !this.port;
    this.place.disabled = !this.port;
    if (document.activeElement !== this.place) this.place.value = this.port ? this.visits[this.at]?.url.href ?? this.home.href : "";
  }

  // A line under the bar, with something to do about it.
  private tell(text: string, act?: {label: string; run: () => void}) {
    this.says.textContent = text;
    this.says.hidden = !text;
    if (!text) return;
    const add = (label: string, run: () => void) => {
      const made = element("button", "web-page-act", label);
      made.type = "button";
      made.addEventListener("click", run);
      this.says.append(" ", made);
    };
    if (act) add(act.label, act.run);
    else add("OK", () => this.tell(""));
  }

  private makeLogin() {
    const {login} = this;
    const field = (label: string, type: string) => {
      const box = element("label", "", label), input = element("input", "");
      input.type = type;
      input.autocomplete = "off";
      box.append(input);
      login.append(box);
      return input;
    };
    login.append(element("p", "", "This page asks for a name and a password: the ones in the sketch."));
    const name = field("Name", "text"), password = field("Password", "password");
    // It's nobody's account: only the sketch looks at it.
    password.setAttribute("autocomplete", "one-time-code");
    const go = element("button", "", "Open the page");
    login.append(go);
    login.hidden = true;
    login.addEventListener("submit", e => {
      e.preventDefault();
      this.permission = `Basic ${btoa(String.fromCharCode(...Array.from(new TextEncoder().encode(`${name.value}:${password.value}`))))}`;
      login.hidden = true;
      this.reload();
    });
  }

  // --- Going to a page ---

  private go(visit: Visit) {
    if (!this.hosts.includes(visit.url.hostname) || visit.url.protocol !== "http:") {
      return this.tell(`${visit.url.host} is on the internet, and the simulation has none.`);
    }
    this.visits = [...this.visits.slice(0, this.at + 1), visit];
    this.at++;
    this.load(visit);
  }

  private goBack() {
    if (this.at < 1) return;
    this.load(this.visits[--this.at]);
  }

  private reload() {
    const visit = this.visits[this.at];
    // Its program may be at another address by now.
    if (visit && this.hosts.includes(visit.url.hostname)) return this.load(visit);
    this.visits = [{url: visit ? new URL(visit.url.pathname + visit.url.search, this.home) : this.home, method: "GET", headers: []}];
    this.at = 0;
    this.load(this.visits[0]);
  }

  // Gives up on everything the page that shows was after.
  private leave() {
    this.stop?.();
    this.stop = undefined;
    for (const stop of Array.from(this.asked.values())) stop();
    for (const socket of Array.from(this.sockets.values())) socket.close();
    this.asked.clear();
    this.sockets.clear();
  }

  private load(visit: Visit) {
    this.leave();
    this.tell("");
    this.shown = true;
    let over = false;
    const timer = setTimeout(() => this.tell(this.runs === "paused" ? "The simulation is paused." : `Waiting for ${this.who} to answer…`, {label: "Stop", run: () => {
      this.leave();
      this.tell("");
    }}), PATIENCE);
    const stops = new Set<() => void>();
    const finish = () => {
      over = true;
      clearTimeout(timer);
    };
    this.stop = () => {
      finish();
      for (const stop of stops) stop();
    };
    const get = (from: Visit) => new Promise<{answer: PageAnswer; found: Fetched; url: URL}>((resolve, reject) => {
      const pieces: Uint8Array[] = [];
      let size = 0;
      let answer: PageAnswer, last = from.url;
      const stop = this.ask(from, {
        moved: url => { last = url; },
        head: head => { answer = head; },
        body: bytes => {
          size += bytes.length;
          if (size <= MAX_FILE) {
            pieces.push(bytes);
            return;
          }
          stop();
          stops.delete(stop);
          reject(new Error("a page or file exceeds 4 MiB"));
        },
        end: why => {
          stops.delete(stop);
          if (why) return reject(new Error(why));
          const bytes = new Uint8Array(size);
          pieces.reduce((at, piece) => (bytes.set(piece, at), at + piece.length), 0);
          resolve({answer, url: last, found: {type: headerOf(answer, "content-type") ?? "", bytes}});
        },
      });
      stops.add(stop);
    });
    void (async () => {
      try {
        const {answer, found, url} = await get(visit);
        if (over) return;
        if (answer.status === 401 && /basic|digest/i.test(headerOf(answer, "www-authenticate") ?? "")) {
          finish();
          this.stop = undefined;
          this.tell("");
          this.login.hidden = false;
          return this.stands();
        }
        if (/^\s*attachment/i.test(headerOf(answer, "content-disposition") ?? "")) {
          finish();
          this.stop = undefined;
          return this.offer(visit, found, /filename="?([^";]+)/i.exec(headerOf(answer, "content-disposition") ?? "")?.[1] ?? "file");
        }
        const isPage = /html/i.test(found.type) || (!found.type && /^\s*</.test(new TextDecoder().decode(found.bytes.subarray(0, 80))));
        const page = isPage
          ? await framedPage(new TextDecoder().decode(found.bytes), {url, hosts: this.hosts}, async part => {
            const {answer, found} = await get({url: part, method: "GET", headers: []}).catch(() => ({answer: undefined, found: undefined}));
            return answer?.status === 200 ? found : undefined;
          })
          : await plainPage(found);
        if (over) return;
        finish();
        this.stop = undefined;
        this.tell("");
        if (page === undefined) return this.offer(visit, found, url.pathname.split("/").pop() || "file");
        // Where it was led to is where it is.
        this.visits[this.at] = url.href === visit.url.href ? visit : {url, method: "GET", headers: []};
        this.frame.srcdoc = inSandbox(page);
        this.stands();
      } catch (error) {
        if (over) return;
        finish();
        this.stop = undefined;
        this.tell(`${this.who} didn’t send the page: ${error instanceof Error ? error.message : String(error)}.`, {label: "Try again", run: () => this.reload()});
      }
    })();
    this.stands();
  }

  private offer(visit: Visit, {bytes, type}: Fetched, name: string) {
    // The page before it still shows.
    if (this.visits[this.at] === visit) this.visits.splice(this.at--, 1);
    this.stands();
    this.tell(`${this.who} sends a file, ${name}.`, {label: "Save it", run: () => {
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([Uint8Array.from(bytes)], {type}));
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      this.tell("");
    }});
  }

  // Asks the program, going where it's led to. Returns what gives up on it.
  private ask({url, method, headers, body}: Visit, on: AnswerEnds & {moved?(url: URL): void}, moves = 0): () => void {
    const {network} = this;
    if (!network?.address) {
      on.end("it isn’t on its network");
      return () => undefined;
    }
    let stop: () => void = () => undefined, led: Visit | undefined;
    const cookies = Array.from(this.cookies, ([name, value]) => `${name}=${value}`).join("; ");
    const own = askPage(network, Number(url.port) || 80, url.host, {
      method, path: url.pathname + url.search, ...(body ? {body} : {}),
      headers: [...headers, ...(cookies ? [["Cookie", cookies] as const] : []), ...(this.permission && !headers.some(([name]) => /^authorization$/i.test(name)) ? [["Authorization", this.permission] as const] : [])],
    }, {
      head: answer => {
        for (const [name, value] of answer.headers) {
          const [, key, text] = /^set-cookie$/i.test(name) ? /^\s*([^=;]+)=([^;]*)/.exec(value) ?? [] : [];
          if (key && /max-age\s*=\s*0\b/i.test(value)) this.cookies.delete(key);
          else if (key) this.cookies.set(key, text);
        }
        const to = [301, 302, 303, 307, 308].includes(answer.status) ? headerOf(answer, "location") : undefined;
        if (to === undefined || moves >= MOST_MOVES) return on.head(answer);
        let next: URL;
        try {
          next = new URL(to, url);
        } catch {
          return on.head(answer);
        }
        // Asked the same again only where that's what it says; else for the page that comes after.
        led = answer.status > 303 ? {url: next, method, headers, ...(body ? {body} : {})} : {url: next, method: "GET", headers: headers.filter(([name]) => !/^content-/i.test(name))};
      },
      body: bytes => {
        if (!led) on.body(bytes);
      },
      end: why => {
        if (!led) return on.end(why);
        if (!this.hosts.includes(led.url.hostname)) return on.end(`it leads to ${led.url.host}, which is on the internet`);
        on.moved?.(led.url);
        stop = this.ask(led, on, moves + 1);
      },
    });
    stop = own;
    return () => stop();
  }

  // --- What the page in the frame wants ---

  private readonly hear = ({source, data}: MessageEvent) => {
    if (!this.network?.address || this.runs === "stopped" || !source || source !== this.frame.contentWindow?.frames[0] || typeof data !== "object" || !data) return;
    const wish = data as Record<string, unknown>;
    const id = Number(wish.id);
    // It's nobody's but that frame's, whose origin has no name to call it by.
    const answer = (message: object) => (source as Window).postMessage({id, ...message}, "*");
    const url = typeof wish.url === "string" ? this.read(wish.url) : undefined;
    const headers = Array.isArray(wish.headers) ? wish.headers.map((item: unknown): [string, string] => Array.isArray(item) ? [clean(item[0]), clean(item[1])] : ["", ""]).filter(([name]) => name) : [];
    const method = typeof wish.method === "string" && /^[A-Z]{1,10}$/i.test(wish.method) ? wish.method : "GET";
    const body = wish.body instanceof Uint8Array ? wish.body : undefined;
    switch (wish.kind) {
      case "go":
        if (url) this.go({url, method, headers, ...(body ? {body} : {})});
        return;
      case "reload": return this.reload();
      case "says": return this.tell(String(wish.text).slice(0, 400));
      case "ask": {
        if (!url || !this.hosts.includes(url.hostname)) return answer({kind: "end", why: "it isn’t the board’s"});
        let last = url;
        const stop = this.ask({url, method, headers, ...(body ? {body} : {})}, {
          moved: to => { last = to; },
          head: ({status, statusText, headers}) => answer({kind: "head", status, statusText, headers, url: last.href}),
          body: bytes => answer({kind: "body", bytes}),
          end: why => {
            this.asked.delete(id);
            answer({kind: "end", why});
          },
        });
        this.asked.set(id, stop);
        return;
      }
      case "stop":
        this.asked.get(id)?.();
        this.asked.delete(id);
        return;
      case "socket": {
        const {network} = this;
        if (!network?.address || !url || !this.hosts.includes(url.hostname)) return answer({kind: "closed", code: 1006});
        const protocols = Array.isArray(wish.protocols) ? wish.protocols.map(clean) : [];
        this.sockets.set(id, openSocket(network, Number(url.port) || 80, url.host, url.pathname + url.search, protocols, {
          open: () => answer({kind: "open"}),
          message: message => answer({kind: "message", data: message}),
          closed: code => {
            this.sockets.delete(id);
            answer({kind: "closed", code});
          },
        }));
        return;
      }
      case "send":
        if (typeof wish.data === "string" || wish.data instanceof Uint8Array) this.sockets.get(id)?.send(wish.data);
        return;
      case "hang-up": this.sockets.get(id)?.close();
    }
  };
}

// One line of a header, whatever a page puts in it.
const clean = (text: unknown): string => String(text ?? "").replace(/[\r\n]+/g, " ");
