var R=Object.defineProperty;var P=(i,e,t)=>e in i?R(i,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):i[e]=t;var m=(i,e,t)=>(P(i,typeof e!="symbol"?e+"":e,t),t);import{h as k,d as U,o as N}from"./web-page.70d9c3ed.js";const F=({what:i,name:e,done:t,total:n})=>i==="library"?`Getting ${e??"a library"}\u2026`:`Getting the compiler, once: ${(t/1e6).toFixed(1)} of ${(n/1e6).toFixed(1)} MB`,D=`// Runs first in a page a program serves, inside its frame (browser.ts puts it there). The page believes it was
// opened from the program's own address: what it asks from there, by a link, a form, fetch(), a web socket or
// an event source, goes to the browser around it, which asks the program. \`about\`: the page's address, the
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
    const said = name => by?.getAttribute(\`form\${name}\`) ?? form.getAttribute(name);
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

  // Tells \`on\` of the answer as it comes; returns what gives up on it.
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
        const error = new TypeError(\`Failed to fetch\${why ? \`: \${why}\` : ""}\`);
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

  // An object of the page's own that things happen to: \`onload\` and the like, and listeners.
  class Told extends EventTarget {
    happens(event) {
      this[\`on\${event.type}\`]?.(event);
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
    getAllResponseHeaders() { return this.#answer.map(([name, value]) => \`\${name.toLowerCase()}: \${value}\\r\\n\`).join(""); }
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
          if (data.length) this.happens(new MessageEvent(event || "message", {data: data.join("\\n"), lastEventId: this.#last, origin: here.origin}));
          event = "";
          data = [];
          return;
        }
        const [, name, value] = /^([^:]*):? ?(.*)$/s.exec(text);
        if (name === "data") data.push(value);
        else if (name === "event") event = value;
        else if (name === "id") this.#last = value;
        else if (name === "retry" && /^\\d+$/.test(value)) this.#again = Number(value);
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
          const lines = (left + letters.decode(some, {stream: true})).split(/\\r\\n|\\n|\\r(?!$)/);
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
`,C="default-src data: blob: 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; base-uri http:";function M(i){const e=i.replace(/&/g,"&amp;").replace(/"/g,"&quot;");return`<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="${C}"><title>Web page</title>
<style>html, body { height: 100%; margin: 0; overflow: hidden; } iframe { display: block; width: 100%; height: 100%; border: none; }</style>
<iframe title="Web page" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" srcdoc="${e}"></iframe>`}const A=({bytes:i,type:e})=>new TextDecoder(/charset=["']?(?:iso-8859-1|latin1|windows-1252)/i.test(e)?"windows-1252":"utf-8").decode(i),O=({type:i,bytes:e})=>new Promise(t=>{const n=new FileReader;n.onload=()=>t(String(n.result)),n.readAsDataURL(new Blob([Uint8Array.from(e)],{type:i.split(";")[0]}))});function T(i){return i.replace(/\b(?:window|document|self|top|parent)\s*\.\s*location\b/g,"__page.location").replace(/(\b(?:var|let|const)\s+|[\w$.'"`-])?\blocation(?=\s*\.\s*(?:href|reload|assign|replace|protocol|host|hostname|port|pathname|search|hash|origin)\b|\s*=[^=>])/g,(e,t)=>t?e:"__page.location")}const x=i=>i.replace(/<\/(script)/gi,"<\\/$1");async function j(i,{url:e,hosts:t},n){var w;const r=new DOMParser().parseFromString(i,"text/html"),o=new URL(((w=r.querySelector("base[href]"))==null?void 0:w.getAttribute("href"))??"",e),h=(s,c)=>{const a=s.getAttribute(c);if(!(!a||/^(?:data|blob|javascript):/i.test(a)))try{const y=new URL(a,o);return y.protocol==="http:"&&t.includes(y.hostname)?y:void 0}catch{return}};for(const s of Array.from(r.querySelectorAll("base")))s.remove();for(const s of Array.from(r.querySelectorAll("link[href]"))){const c=h(s,"href");if(!!c)if(/\bstylesheet\b/i.test(s.getAttribute("rel")??"")){const a=await n(c),y=r.createElement("style");a&&(y.textContent=A(a)),s.getAttribute("media")&&(y.media=s.getAttribute("media")),s.replaceWith(y)}else s.remove()}for(const s of Array.from(r.querySelectorAll("script"))){const c=h(s,"src");if(s.hasAttribute("src")&&!c)continue;const a=c&&await n(c),y=a?A(a):s.textContent??"";if(/^(?:|module|(?:text|application)\/(?:x-)?javascript)$/i.test(s.type)&&(s.textContent=x(T(y))),!!c){s.defer&&r.body.append(s);for(const E of["src","defer","async","integrity"])s.removeAttribute(E)}}for(const s of Array.from(r.querySelectorAll("img[src], input[type=image][src]"))){const c=h(s,"src"),a=c&&await n(c);a&&s.setAttribute("src",await O(a))}for(const s of Array.from(r.querySelectorAll("*")))for(const{name:c,value:a}of Array.from(s.attributes))(/^on/i.test(c)||/^javascript:/i.test(a))&&s.setAttribute(c,T(a));const u=r.querySelector("meta[http-equiv=refresh i]"),[,p,,d]=/^\s*(\d+(?:\.\d+)?)\s*(?:[;,]\s*(?:url\s*=\s*)?(["']?)([^"']*)\2)?/i.exec((u==null?void 0:u.getAttribute("content"))??"")??[];u==null||u.remove();const g={address:e.href,hosts:t,...p!==void 0?{refresh:{seconds:Number(p),url:d??""}}:{}},v=r.createElement("script");v.textContent=x(`${D.trim()}(${JSON.stringify(g)}); document.currentScript.remove();`);const l=r.createElement("meta");l.httpEquiv="Content-Security-Policy",l.content=C;const f=r.createElement("base");return f.href=o.href,r.head.prepend(l,f,v),`${r.doctype?"<!DOCTYPE html>":""}${r.documentElement.outerHTML}`}async function q(i){const e=document.implementation.createHTMLDocument("");if(/^image\//i.test(i.type)){const t=e.createElement("img");t.src=await O(i),e.body.append(t)}else if(!i.type||/^text\/|json|xml|javascript/i.test(i.type)){const t=e.createElement("pre");t.textContent=A(i),t.style.whiteSpace="pre-wrap",e.body.append(t)}else return;return`<!DOCTYPE html>${e.documentElement.outerHTML}`}const G=8,I=700,B=4*1024*1024,L="http://www.w3.org/2000/svg";function b(i,e,t=""){const n=document.createElement(i);return n.className=e,n.textContent=t,n}function $(i,e,t){const n=b("button","web-page-tool");n.type="button",n.title=i,n.setAttribute("aria-label",i);const r=document.createElementNS(L,"svg"),o=document.createElementNS(L,"path");return r.setAttribute("viewBox","0 0 24 24"),r.setAttribute("aria-hidden","true"),o.setAttribute("d",e),r.append(o),n.append(r),n.addEventListener("click",t),n}class _{constructor(e){m(this,"element",b("div","web-page"));m(this,"back",$("Back","M15 5l-7 7 7 7",()=>this.goBack()));m(this,"again",$("Load it again","M19 12a7 7 0 1 1-2.1-5M19 3v5h-5",()=>this.reload()));m(this,"place",b("input","web-page-address"));m(this,"says",b("p","web-page-says"));m(this,"note",b("div","web-page-note"));m(this,"login",b("form","web-page-login"));m(this,"frame",b("iframe","web-page-frame"));m(this,"network");m(this,"runs","stopped");m(this,"seen",-1);m(this,"visits",[]);m(this,"at",-1);m(this,"stop");m(this,"shown",!1);m(this,"permission");m(this,"cookies",new Map);m(this,"asked",new Map);m(this,"sockets",new Map);m(this,"hear",({source:e,data:t})=>{var g,v,l,f,w;if(!((g=this.network)!=null&&g.address)||this.runs==="stopped"||!e||e!==((v=this.frame.contentWindow)==null?void 0:v.frames[0])||typeof t!="object"||!t)return;const n=t,r=Number(n.id),o=s=>e.postMessage({id:r,...s},"*"),h=typeof n.url=="string"?this.read(n.url):void 0,u=Array.isArray(n.headers)?n.headers.map(s=>Array.isArray(s)?[S(s[0]),S(s[1])]:["",""]).filter(([s])=>s):[],p=typeof n.method=="string"&&/^[A-Z]{1,10}$/i.test(n.method)?n.method:"GET",d=n.body instanceof Uint8Array?n.body:void 0;switch(n.kind){case"go":h&&this.go({url:h,method:p,headers:u,...d?{body:d}:{}});return;case"reload":return this.reload();case"says":return this.tell(String(n.text).slice(0,400));case"ask":{if(!h||!this.hosts.includes(h.hostname))return o({kind:"end",why:"it isn\u2019t the board\u2019s"});let s=h;const c=this.ask({url:h,method:p,headers:u,...d?{body:d}:{}},{moved:a=>{s=a},head:({status:a,statusText:y,headers:E})=>o({kind:"head",status:a,statusText:y,headers:E,url:s.href}),body:a=>o({kind:"body",bytes:a}),end:a=>{this.asked.delete(r),o({kind:"end",why:a})}});this.asked.set(r,c);return}case"stop":(l=this.asked.get(r))==null||l(),this.asked.delete(r);return;case"socket":{const{network:s}=this;if(!(s!=null&&s.address)||!h||!this.hosts.includes(h.hostname))return o({kind:"closed",code:1006});const c=Array.isArray(n.protocols)?n.protocols.map(S):[];this.sockets.set(r,N(s,Number(h.port)||80,h.host,h.pathname+h.search,c,{open:()=>o({kind:"open"}),message:a=>o({kind:"message",data:a}),closed:a=>{this.sockets.delete(r),o({kind:"closed",code:a})}}));return}case"send":(typeof n.data=="string"||n.data instanceof Uint8Array)&&((f=this.sockets.get(r))==null||f.send(n.data));return;case"hang-up":(w=this.sockets.get(r))==null||w.close()}});this.who=e;const t=b("form","web-page-bar");this.place.type="text",this.place.setAttribute("aria-label","Address"),this.place.autocomplete="off",this.place.spellcheck=!1,this.place.setAttribute("autocapitalize","off"),t.append(this.back,this.again,this.place),t.addEventListener("submit",n=>{n.preventDefault();const r=this.read(this.place.value);r&&this.go({url:r,method:"GET",headers:[]}),this.place.blur()}),this.says.setAttribute("role","status"),this.frame.title=`The web page ${e} serves`,this.frame.setAttribute("sandbox","allow-scripts allow-forms"),this.frame.referrerPolicy="no-referrer",this.makeLogin(),this.element.append(t,this.says,this.note,this.login,this.frame),window.addEventListener("message",this.hear),this.tell(""),this.stands()}destroy(){window.removeEventListener("message",this.hear),this.leave(),this.element.remove()}update(e,t){e===this.network&&t===this.runs&&((e==null?void 0:e.version)??0)===this.seen||(e!==this.network&&(this.leave(),this.frame.removeAttribute("srcdoc"),this.cookies.clear(),this.permission=void 0,this.login.reset(),this.login.hidden=!0,this.visits=[],this.at=-1,this.tell(""),this.shown=!1),this.network=e,this.runs=t,this.seen=(e==null?void 0:e.version)??0,this.stands(),this.port?!this.shown&&!this.stop&&t==="runs"&&this.reload():this.shown=!1)}get port(){const{address:e,ports:t=[]}=this.network??{};return e?t.includes(80)?80:t[0]:void 0}get home(){var t;const{port:e}=this;return new URL(`http://${((t=this.network)==null?void 0:t.address)??"192.168.1.42"}${e&&e!==80?`:${e}`:""}/`)}get hosts(){const{address:e,name:t}=this.network??{};return[e??"",...t?[t.toLowerCase(),`${t.toLowerCase()}.local`]:[]].filter(Boolean)}read(e){try{const t=e.trim();return new URL(/^[a-z]+:\/\//i.test(t)?t:t.startsWith("/")||!t?t||"/":`http://${t}`,this.home)}catch{return}}stands(){var o;const{network:e,who:t,runs:n}=this,r=n==="stopped"?["Run the circuit, and the web page its sketch serves opens here."]:e!=null&&e.address?this.port?[]:[`${t} is at ${e.address}, but serves nothing there yet.`,"Its sketch has to start its web server, with server.begin()."]:[`${t} isn\u2019t on a network yet.`,'Its sketch joins one with WiFi.begin("name", "password"), any name will do here, or makes its own with WiFi.softAP("name").'];this.note.replaceChildren(...r.map(h=>b("p","",h))),this.note.hidden=!r.length,r.length&&(this.login.hidden=!0),this.frame.hidden=!!r.length||!this.login.hidden,this.back.disabled=this.at<1,this.again.disabled=!this.port,this.place.disabled=!this.port,document.activeElement!==this.place&&(this.place.value=this.port?((o=this.visits[this.at])==null?void 0:o.url.href)??this.home.href:"")}tell(e,t){if(this.says.textContent=e,this.says.hidden=!e,!e)return;const n=(r,o)=>{const h=b("button","web-page-act",r);h.type="button",h.addEventListener("click",o),this.says.append(" ",h)};t?n(t.label,t.run):n("OK",()=>this.tell(""))}makeLogin(){const{login:e}=this,t=(h,u)=>{const p=b("label","",h),d=b("input","");return d.type=u,d.autocomplete="off",p.append(d),e.append(p),d};e.append(b("p","","This page asks for a name and a password: the ones in the sketch."));const n=t("Name","text"),r=t("Password","password");r.setAttribute("autocomplete","one-time-code");const o=b("button","","Open the page");e.append(o),e.hidden=!0,e.addEventListener("submit",h=>{h.preventDefault(),this.permission=`Basic ${btoa(String.fromCharCode(...Array.from(new TextEncoder().encode(`${n.value}:${r.value}`))))}`,e.hidden=!0,this.reload()})}go(e){if(!this.hosts.includes(e.url.hostname)||e.url.protocol!=="http:")return this.tell(`${e.url.host} is on the internet, and the simulation has none.`);this.visits=[...this.visits.slice(0,this.at+1),e],this.at++,this.load(e)}goBack(){this.at<1||this.load(this.visits[--this.at])}reload(){const e=this.visits[this.at];if(e&&this.hosts.includes(e.url.hostname))return this.load(e);this.visits=[{url:e?new URL(e.url.pathname+e.url.search,this.home):this.home,method:"GET",headers:[]}],this.at=0,this.load(this.visits[0])}leave(){var e;(e=this.stop)==null||e.call(this),this.stop=void 0;for(const t of Array.from(this.asked.values()))t();for(const t of Array.from(this.sockets.values()))t.close();this.asked.clear(),this.sockets.clear()}load(e){this.leave(),this.tell(""),this.shown=!0;let t=!1;const n=setTimeout(()=>this.tell(this.runs==="paused"?"The simulation is paused.":`Waiting for ${this.who} to answer\u2026`,{label:"Stop",run:()=>{this.leave(),this.tell("")}}),I),r=new Set,o=()=>{t=!0,clearTimeout(n)};this.stop=()=>{o();for(const u of r)u()};const h=u=>new Promise((p,d)=>{const g=[];let v=0,l,f=u.url;const w=this.ask(u,{moved:s=>{f=s},head:s=>{l=s},body:s=>{if(v+=s.length,v<=B){g.push(s);return}w(),r.delete(w),d(new Error("a page or file exceeds 4 MiB"))},end:s=>{if(r.delete(w),s)return d(new Error(s));const c=new Uint8Array(v);g.reduce((a,y)=>(c.set(y,a),a+y.length),0),p({answer:l,url:f,found:{type:k(l,"content-type")??"",bytes:c}})}});r.add(w)});(async()=>{var u;try{const{answer:p,found:d,url:g}=await h(e);if(t)return;if(p.status===401&&/basic|digest/i.test(k(p,"www-authenticate")??""))return o(),this.stop=void 0,this.tell(""),this.login.hidden=!1,this.stands();if(/^\s*attachment/i.test(k(p,"content-disposition")??""))return o(),this.stop=void 0,this.offer(e,d,((u=/filename="?([^";]+)/i.exec(k(p,"content-disposition")??""))==null?void 0:u[1])??"file");const l=/html/i.test(d.type)||!d.type&&/^\s*</.test(new TextDecoder().decode(d.bytes.subarray(0,80)))?await j(new TextDecoder().decode(d.bytes),{url:g,hosts:this.hosts},async f=>{const{answer:w,found:s}=await h({url:f,method:"GET",headers:[]}).catch(()=>({answer:void 0,found:void 0}));return(w==null?void 0:w.status)===200?s:void 0}):await q(d);if(t)return;if(o(),this.stop=void 0,this.tell(""),l===void 0)return this.offer(e,d,g.pathname.split("/").pop()||"file");this.visits[this.at]=g.href===e.url.href?e:{url:g,method:"GET",headers:[]},this.frame.srcdoc=M(l),this.stands()}catch(p){if(t)return;o(),this.stop=void 0,this.tell(`${this.who} didn\u2019t send the page: ${p instanceof Error?p.message:String(p)}.`,{label:"Try again",run:()=>this.reload()})}})(),this.stands()}offer(e,{bytes:t,type:n},r){this.visits[this.at]===e&&this.visits.splice(this.at--,1),this.stands(),this.tell(`${this.who} sends a file, ${r}.`,{label:"Save it",run:()=>{const o=document.createElement("a");o.href=URL.createObjectURL(new Blob([Uint8Array.from(t)],{type:n})),o.download=r,o.click(),setTimeout(()=>URL.revokeObjectURL(o.href),1e4),this.tell("")}})}ask({url:e,method:t,headers:n,body:r},o,h=0){const{network:u}=this;if(!(u!=null&&u.address))return o.end("it isn\u2019t on its network"),()=>{};let p=()=>{},d;const g=Array.from(this.cookies,([l,f])=>`${l}=${f}`).join("; ");return p=U(u,Number(e.port)||80,e.host,{method:t,path:e.pathname+e.search,...r?{body:r}:{},headers:[...n,...g?[["Cookie",g]]:[],...this.permission&&!n.some(([l])=>/^authorization$/i.test(l))?[["Authorization",this.permission]]:[]]},{head:l=>{for(const[s,c]of l.headers){const[,a,y]=/^set-cookie$/i.test(s)?/^\s*([^=;]+)=([^;]*)/.exec(c)??[]:[];a&&/max-age\s*=\s*0\b/i.test(c)?this.cookies.delete(a):a&&this.cookies.set(a,y)}const f=[301,302,303,307,308].includes(l.status)?k(l,"location"):void 0;if(f===void 0||h>=G)return o.head(l);let w;try{w=new URL(f,e)}catch{return o.head(l)}d=l.status>303?{url:w,method:t,headers:n,...r?{body:r}:{}}:{url:w,method:"GET",headers:n.filter(([s])=>!/^content-/i.test(s))}},body:l=>{d||o.body(l)},end:l=>{var f;if(!d)return o.end(l);if(!this.hosts.includes(d.url.hostname))return o.end(`it leads to ${d.url.host}, which is on the internet`);(f=o.moved)==null||f.call(o,d.url),p=this.ask(d,o,h+1)}}),()=>p()}}const S=i=>String(i??"").replace(/[\r\n]+/g," ");export{_ as W,F as p};
