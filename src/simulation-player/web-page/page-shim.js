// Runs first in a page a program serves, inside its frame (browser.ts puts it there). The page believes it was
// opened from the program's own address: what it asks from there, by a link, a form, fetch(), a web socket or
// an event source, goes to the browser around it, which asks the program. `about`: the page's address, the
// names that are the program's own, and where it goes on to by itself.
(function ({address, hosts, refresh}) {
  // The browser is around the frame that this one is in.
  const outer = window.parent.parent;
  const here = new URL(address);
  const tell = (message, hand = []) => outer.postMessage(message, "*", hand);
  const isOwn = url => /^(?:http|ws):$/.test(url.protocol) && hosts.includes(url.hostname);

  // What it waits for, each by a number of its own.
  const waiting = new Map();
  let count = 0;
  window.addEventListener("message", event => {
    if (event.source !== outer || !event.data) return;
    const {id, kind} = event.data;
    waiting.get(id)?.[kind]?.(event.data);
  });
  const wait = on => {
    waiting.set(++count, on);
    return count;
  };

  // --- Going to another page ---

  const go = (to, more = {}) => tell({kind: "go", url: new URL(to, here).href, method: "GET", ...more});
  const place = {
    get href() { return here.href; },
    set href(to) { go(to); },
    get hash() { return here.hash; },
    set hash(to) { document.getElementById(String(to).replace(/^#/, ""))?.scrollIntoView(); },
    assign: to => go(to), replace: to => go(to), reload: () => tell({kind: "reload"}), toString: () => here.href,
  };
  for (const name of ["protocol", "host", "hostname", "port", "pathname", "search", "origin"]) Object.defineProperty(place, name, {enumerable: true, get: () => here[name]});
  // What the page's scripts call their location (pages.ts puts this in its place).
  Object.defineProperty(window, "__page", {value: {get location() { return place; }, set location(to) { go(to); }}});
  if (refresh) setTimeout(() => refresh.url ? go(refresh.url) : place.reload(), refresh.seconds * 1000);

  const packed = async body => {
    if (body === null || body === undefined) return {};
    const made = new Response(body);
    return {type: made.headers.get("content-type"), bytes: new Uint8Array(await made.arrayBuffer())};
  };
  const submit = async (form, by) => {
    const said = name => by?.getAttribute(`form${name}`) ?? form.getAttribute(name);
    const url = new URL(said("action") || here.href, here), data = new FormData(form, by);
    if (!/^post$/i.test(said("method") ?? "")) {
      url.search = new URLSearchParams([...data].map(([name, value]) => [name, typeof value === "string" ? value : value.name])).toString();
      return go(url);
    }
    const {type, bytes} = await packed(/multipart/i.test(said("enctype") ?? "") ? data : new URLSearchParams([...data].map(([name, value]) => [name, String(value)])));
    go(url, {method: "POST", headers: [["Content-Type", type]], body: bytes});
  };
  window.addEventListener("click", event => {
    const link = event.target instanceof Element ? event.target.closest("a[href], area[href]") : null;
    const to = link?.getAttribute("href");
    if (event.defaultPrevented || !link || /^(?:javascript|blob|data|mailto|tel):/i.test(to)) return;
    event.preventDefault();
    if (to.startsWith("#")) place.hash = to;
    else go(to);
  });
  window.addEventListener("submit", event => {
    if (event.defaultPrevented) return;
    event.preventDefault();
    void submit(event.target, event.submitter);
  });
  HTMLFormElement.prototype.submit = function () { void submit(this); };

  // --- What a frame like this has no use of ---

  window.alert = text => tell({kind: "says", text: String(text ?? "")});
  window.confirm = text => {
    window.alert(text);
    return true;
  };
  window.prompt = (text, usual = "") => {
    window.alert(text);
    return usual;
  };
  const store = () => {
    const kept = new Map();
    return {
      get length() { return kept.size; }, key: i => [...kept.keys()][i] ?? null, getItem: name => kept.get(String(name)) ?? null, setItem: (name, value) => void kept.set(String(name), String(value)),
      removeItem: name => void kept.delete(String(name)), clear: () => kept.clear(),
    };
  };
  for (const name of ["localStorage", "sessionStorage"]) Object.defineProperty(window, name, {value: store()});
  let cookies = "";
  Object.defineProperty(document, "cookie", {get: () => cookies, set: text => {
    const [pair] = String(text).split(";"), [name] = pair.split("=");
    cookies = [...cookies.split("; ").filter(item => item && item.split("=")[0] !== name.trim()), pair.trim()].join("; ");
  }});

  // --- Asking the program for something ---

  // Tells `on` of the answer as it comes; returns what gives up on it.
  const ask = (url, {method = "GET", headers = [], body}, on) => {
    const over = () => waiting.delete(id);
    const id = wait({
      head: on.head, body: ({bytes}) => on.body(bytes),
      end: ({why}) => {
        over();
        on.end(why);
      },
    });
    tell({kind: "ask", id, url: url.href, method, headers, body});
    return () => {
      over();
      tell({kind: "stop", id});
    };
  };

  const real = window.fetch.bind(window);
  window.fetch = async (what, how = {}) => {
    const request = what instanceof Request ? what : undefined;
    const url = new URL(request ? request.url : what, here);
    if (!isOwn(url)) return real(what, how);
    const {type, bytes} = await packed(how.body ?? (request && !/^(?:GET|HEAD)$/.test(request.method) ? await request.arrayBuffer() : undefined));
    const headers = new Headers(how.headers ?? request?.headers);
    if (type && !headers.has("content-type")) headers.set("Content-Type", type);
    const signal = how.signal ?? request?.signal;
    signal?.throwIfAborted();
    return new Promise((resolve, reject) => {
      let into;
      const failed = why => {
        const error = new TypeError(`Failed to fetch${why ? `: ${why}` : ""}`);
        into ? into.error(error) : reject(error);
      };
      const stop = ask(url, {method: (how.method ?? request?.method ?? "GET").toUpperCase(), headers: [...headers], body: bytes}, {
        head: ({status, statusText, headers, url: from}) => {
          const stream = new ReadableStream({start: control => { into = control; }, cancel: () => stop()});
          const answer = new Response([101, 204, 205, 304].includes(status) ? null : stream, {status, statusText, headers});
          Object.defineProperty(answer, "url", {value: from});
          resolve(answer);
        },
        body: some => into.enqueue(some),
        end: why => why ? failed(why) : into.close(),
      });
      signal?.addEventListener("abort", () => {
        stop();
        into ? into.error(signal.reason) : reject(signal.reason);
      });
    });
  };

  // An object of the page's own that things happen to: `onload` and the like, and listeners.
  class Told extends EventTarget {
    happens(event) {
      this[`on${event.type}`]?.(event);
      this.dispatchEvent(event);
    }
  }
  const numbered = (type, names) => names.forEach((name, i) => {
    type[name] = type.prototype[name] = i;
  });

  class Asked extends Told {
    readyState = 0; status = 0; statusText = ""; responseType = ""; responseURL = ""; timeout = 0; withCredentials = false; upload = new EventTarget();
    #how = {method: "GET", url: "", headers: []}; #answer = []; #bytes = new Uint8Array(); #stop;
    #is(state) {
      this.readyState = state;
      this.happens(new Event("readystatechange"));
    }
    #done(type) {
      this.#stop = undefined;
      this.#is(4);
      this.happens(new ProgressEvent(type, {loaded: this.#bytes.length}));
      this.happens(new ProgressEvent("loadend", {loaded: this.#bytes.length}));
    }
    open(method, url) {
      this.abort();
      this.#how = {method: method.toUpperCase(), url, headers: []};
      this.status = 0;
      this.statusText = "";
      this.#is(1);
    }
    setRequestHeader(name, value) { this.#how.headers.push([name, String(value)]); }
    getResponseHeader(name) { return this.#answer.find(([own]) => own.toLowerCase() === String(name).toLowerCase())?.[1] ?? null; }
    getAllResponseHeaders() { return this.#answer.map(([name, value]) => `${name.toLowerCase()}: ${value}\r\n`).join(""); }
    overrideMimeType() {}
    async send(body) {
      const {method, headers} = this.#how, url = new URL(this.#how.url, here);
      const {type, bytes} = await packed(body);
      if (type && !headers.some(([name]) => /^content-type$/i.test(name))) headers.push(["Content-Type", type]);
      const pieces = [];
      this.#bytes = new Uint8Array();
      this.happens(new ProgressEvent("loadstart"));
      const gather = async () => { this.#bytes = new Uint8Array(await new Blob(pieces).arrayBuffer()); };
      if (!isOwn(url)) return this.#done("error");
      const late = this.timeout ? setTimeout(() => {
        this.#stop?.();
        this.#done("timeout");
      }, this.timeout) : 0;
      this.#stop = ask(url, {method, headers, body: bytes}, {
        head: ({status, statusText, headers, url: from}) => {
          Object.assign(this, {status, statusText, responseURL: from});
          this.#answer = headers;
          this.#is(2);
        },
        body: some => {
          pieces.push(some);
          this.#is(3);
        },
        end: why => {
          clearTimeout(late);
          if (why) this.status = 0;
          void gather().then(() => this.#done(why ? "error" : "load"));
        },
      });
    }
    abort() {
      if (!this.#stop) return;
      this.#stop();
      this.status = 0;
      this.#done("abort");
      this.readyState = 0;
    }
    get responseText() { return new TextDecoder().decode(this.#bytes); }
    get responseXML() { return this.readyState === 4 ? new DOMParser().parseFromString(this.responseText, "text/xml") : null; }
    get response() {
      switch (this.responseType) {
        case "json": try { return JSON.parse(this.responseText); } catch { return null; }
        case "arraybuffer": return this.#bytes.slice().buffer;
        case "blob": return new Blob([this.#bytes], {type: this.getResponseHeader("content-type") ?? ""});
        case "document": return this.responseXML;
        default: return this.responseText;
      }
    }
  }
  numbered(Asked, ["UNSENT", "OPENED", "HEADERS_RECEIVED", "LOADING", "DONE"]);
  window.XMLHttpRequest = Asked;

  class Events extends Told {
    readyState = 0; withCredentials = false; #stop; #last = ""; #again = 3000;
    constructor(url) {
      super();
      this.url = new URL(url, here).href;
      this.#ask();
    }
    #ask() {
      if (this.readyState === 2) return;
      let left = "", event = "", data = [];
      const letters = new TextDecoder();
      const line = text => {
        if (!text) {
          if (data.length) this.happens(new MessageEvent(event || "message", {data: data.join("\n"), lastEventId: this.#last, origin: here.origin}));
          event = "";
          data = [];
          return;
        }
        const [, name, value] = /^([^:]*):? ?(.*)$/s.exec(text);
        if (name === "data") data.push(value);
        else if (name === "event") event = value;
        else if (name === "id") this.#last = value;
        else if (name === "retry" && /^\d+$/.test(value)) this.#again = Number(value);
      };
      const lost = () => {
        if (this.readyState === 2) return;
        this.readyState = 0;
        this.happens(new Event("error"));
        setTimeout(() => this.#ask(), this.#again);
      };
      this.#stop = ask(new URL(this.url), {headers: [["Accept", "text/event-stream"], ...(this.#last ? [["Last-Event-ID", this.#last]] : [])]}, {
        head: ({status}) => {
          if (status === 200) {
            this.readyState = 1;
            return this.happens(new Event("open"));
          }
          this.close();
          this.happens(new Event("error"));
        },
        body: some => {
          const lines = (left + letters.decode(some, {stream: true})).split(/\r\n|\n|\r(?!$)/);
          left = lines.pop();
          lines.forEach(line);
        },
        end: lost,
      });
    }
    close() {
      this.readyState = 2;
      this.#stop?.();
    }
  }
  numbered(Events, ["CONNECTING", "OPEN", "CLOSED"]);
  window.EventSource = Events;

  class Socket extends Told {
    readyState = 0; binaryType = "blob"; bufferedAmount = 0; extensions = ""; protocol = ""; #id;
    constructor(url, protocols = []) {
      super();
      const to = new URL(url, here);
      this.url = to.href;
      const closed = code => {
        waiting.delete(this.#id);
        if (this.readyState === 3) return;
        this.readyState = 3;
        if (code === 1006) this.happens(new Event("error"));
        this.happens(new CloseEvent("close", {code, wasClean: code !== 1006}));
      };
      this.#id = wait({
        open: () => {
          this.readyState = 1;
          this.happens(new Event("open"));
        },
        message: ({data}) => this.happens(new MessageEvent("message", {data: typeof data === "string" ? data : this.binaryType === "arraybuffer" ? data.slice().buffer : new Blob([data]), origin: here.origin})),
        closed: ({code}) => closed(code),
      });
      if (isOwn(to)) tell({kind: "socket", id: this.#id, url: to.href, protocols: [protocols].flat()});
      else setTimeout(() => closed(1006));
    }
    async send(data) {
      if (!this.readyState) throw new DOMException("Still in CONNECTING state", "InvalidStateError");
      tell({kind: "send", id: this.#id, data: typeof data === "string" ? data : (await packed(data)).bytes});
    }
    close() {
      if (this.readyState > 1) return;
      this.readyState = 2;
      tell({kind: "hang-up", id: this.#id});
    }
  }
  numbered(Socket, ["CONNECTING", "OPEN", "CLOSING", "CLOSED"]);
  window.WebSocket = Socket;
})
