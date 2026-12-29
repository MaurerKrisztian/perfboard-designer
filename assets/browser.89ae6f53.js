var M=Object.defineProperty;var j=(o,e,t)=>e in o?M(o,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):o[e]=t;var m=(o,e,t)=>(j(o,typeof e!="symbol"?e+"":e,t),t);import{h as x,d as q,o as G}from"./web-page.22e6c7ed.js";const Y=({what:o,name:e,done:t,total:s})=>o==="library"?`Getting ${e!=null?e:"a library"}\u2026`:`Getting the compiler, once: ${(t/1e6).toFixed(1)} of ${(s/1e6).toFixed(1)} MB`,I=`// Runs first in a page a program serves, inside its frame (browser.ts puts it there). The page believes it was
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
`,U="default-src data: blob: 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; base-uri http:";function B(o){const e=o.replace(/&/g,"&amp;").replace(/"/g,"&quot;");return`<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="${U}"><title>Web page</title>
<style>html, body { height: 100%; margin: 0; overflow: hidden; } iframe { display: block; width: 100%; height: 100%; border: none; }</style>
<iframe title="Web page" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" srcdoc="${e}"></iframe>`}const $=({bytes:o,type:e})=>new TextDecoder(/charset=["']?(?:iso-8859-1|latin1|windows-1252)/i.test(e)?"windows-1252":"utf-8").decode(o),N=({type:o,bytes:e})=>new Promise(t=>{const s=new FileReader;s.onload=()=>t(String(s.result)),s.readAsDataURL(new Blob([Uint8Array.from(e)],{type:o.split(";")[0]}))});function C(o){return o.replace(/\b(?:window|document|self|top|parent)\s*\.\s*location\b/g,"__page.location").replace(/(\b(?:var|let|const)\s+|[\w$.'"`-])?\blocation(?=\s*\.\s*(?:href|reload|assign|replace|protocol|host|hostname|port|pathname|search|hash|origin)\b|\s*=[^=>])/g,(e,t)=>t?e:"__page.location")}const O=o=>o.replace(/<\/(script)/gi,"<\\/$1");async function W(o,{url:e,hosts:t},s){var f,h,y,p,g,A;const n=new DOMParser().parseFromString(o,"text/html"),r=new URL((h=(f=n.querySelector("base[href]"))==null?void 0:f.getAttribute("href"))!=null?h:"",e),i=(c,b)=>{const v=c.getAttribute(b);if(!(!v||/^(?:data|blob|javascript):/i.test(v)))try{const T=new URL(v,r);return T.protocol==="http:"&&t.includes(T.hostname)?T:void 0}catch{return}};for(const c of Array.from(n.querySelectorAll("base")))c.remove();for(const c of Array.from(n.querySelectorAll("link[href]"))){const b=i(c,"href");if(!!b)if(/\bstylesheet\b/i.test((y=c.getAttribute("rel"))!=null?y:"")){const v=await s(b),T=n.createElement("style");v&&(T.textContent=$(v)),c.getAttribute("media")&&(T.media=c.getAttribute("media")),c.replaceWith(T)}else c.remove()}for(const c of Array.from(n.querySelectorAll("script"))){const b=i(c,"src");if(c.hasAttribute("src")&&!b)continue;const v=b&&await s(b),T=v?$(v):(p=c.textContent)!=null?p:"";if(/^(?:|module|(?:text|application)\/(?:x-)?javascript)$/i.test(c.type)&&(c.textContent=O(C(T))),!!b){c.defer&&n.body.append(c);for(const D of["src","defer","async","integrity"])c.removeAttribute(D)}}for(const c of Array.from(n.querySelectorAll("img[src], input[type=image][src]"))){const b=i(c,"src"),v=b&&await s(b);v&&c.setAttribute("src",await N(v))}for(const c of Array.from(n.querySelectorAll("*")))for(const{name:b,value:v}of Array.from(c.attributes))(/^on/i.test(b)||/^javascript:/i.test(v))&&c.setAttribute(b,C(v));const l=n.querySelector("meta[http-equiv=refresh i]"),[,w,,d]=(A=/^\s*(\d+(?:\.\d+)?)\s*(?:[;,]\s*(?:url\s*=\s*)?(["']?)([^"']*)\2)?/i.exec((g=l==null?void 0:l.getAttribute("content"))!=null?g:""))!=null?A:[];l==null||l.remove();const E={address:e.href,hosts:t,...w!==void 0?{refresh:{seconds:Number(w),url:d!=null?d:""}}:{}},S=n.createElement("script");S.textContent=O(`${I.trim()}(${JSON.stringify(E)}); document.currentScript.remove();`);const a=n.createElement("meta");a.httpEquiv="Content-Security-Policy",a.content=U;const u=n.createElement("base");return u.href=r.href,n.head.prepend(a,u,S),`${n.doctype?"<!DOCTYPE html>":""}${n.documentElement.outerHTML}`}async function H(o){const e=document.implementation.createHTMLDocument("");if(/^image\//i.test(o.type)){const t=e.createElement("img");t.src=await N(o),e.body.append(t)}else if(!o.type||/^text\/|json|xml|javascript/i.test(o.type)){const t=e.createElement("pre");t.textContent=$(o),t.style.whiteSpace="pre-wrap",e.body.append(t)}else return;return`<!DOCTYPE html>${e.documentElement.outerHTML}`}const F=8,_=700,z=4*1024*1024,R="http://www.w3.org/2000/svg";function k(o,e,t=""){const s=document.createElement(o);return s.className=e,s.textContent=t,s}function P(o,e,t){const s=k("button","web-page-tool");s.type="button",s.title=o,s.setAttribute("aria-label",o);const n=document.createElementNS(R,"svg"),r=document.createElementNS(R,"path");return n.setAttribute("viewBox","0 0 24 24"),n.setAttribute("aria-hidden","true"),r.setAttribute("d",e),n.append(r),s.append(n),s.addEventListener("click",t),s}class J{constructor(e){m(this,"element",k("div","web-page"));m(this,"back",P("Back","M15 5l-7 7 7 7",()=>this.goBack()));m(this,"again",P("Load it again","M19 12a7 7 0 1 1-2.1-5M19 3v5h-5",()=>this.reload()));m(this,"place",k("input","web-page-address"));m(this,"says",k("p","web-page-says"));m(this,"note",k("div","web-page-note"));m(this,"login",k("form","web-page-login"));m(this,"frame",k("iframe","web-page-frame"));m(this,"network");m(this,"runs","stopped");m(this,"seen",-1);m(this,"visits",[]);m(this,"at",-1);m(this,"stop");m(this,"shown",!1);m(this,"permission");m(this,"cookies",new Map);m(this,"asked",new Map);m(this,"sockets",new Map);m(this,"hear",({source:e,data:t})=>{var E,S,a,u,f;if(!((E=this.network)!=null&&E.address)||this.runs==="stopped"||!e||e!==((S=this.frame.contentWindow)==null?void 0:S.frames[0])||typeof t!="object"||!t)return;const s=t,n=Number(s.id),r=h=>e.postMessage({id:n,...h},"*"),i=typeof s.url=="string"?this.read(s.url):void 0,l=Array.isArray(s.headers)?s.headers.map(h=>Array.isArray(h)?[L(h[0]),L(h[1])]:["",""]).filter(([h])=>h):[],w=typeof s.method=="string"&&/^[A-Z]{1,10}$/i.test(s.method)?s.method:"GET",d=s.body instanceof Uint8Array?s.body:void 0;switch(s.kind){case"go":i&&this.go({url:i,method:w,headers:l,...d?{body:d}:{}});return;case"reload":return this.reload();case"says":return this.tell(String(s.text).slice(0,400));case"ask":{if(!i||!this.hosts.includes(i.hostname))return r({kind:"end",why:"it isn\u2019t the board\u2019s"});let h=i;const y=this.ask({url:i,method:w,headers:l,...d?{body:d}:{}},{moved:p=>{h=p},head:({status:p,statusText:g,headers:A})=>r({kind:"head",status:p,statusText:g,headers:A,url:h.href}),body:p=>r({kind:"body",bytes:p}),end:p=>{this.asked.delete(n),r({kind:"end",why:p})}});this.asked.set(n,y);return}case"stop":(a=this.asked.get(n))==null||a(),this.asked.delete(n);return;case"socket":{const{network:h}=this;if(!(h!=null&&h.address)||!i||!this.hosts.includes(i.hostname))return r({kind:"closed",code:1006});const y=Array.isArray(s.protocols)?s.protocols.map(L):[];this.sockets.set(n,G(h,Number(i.port)||80,i.host,i.pathname+i.search,y,{open:()=>r({kind:"open"}),message:p=>r({kind:"message",data:p}),closed:p=>{this.sockets.delete(n),r({kind:"closed",code:p})}}));return}case"send":(typeof s.data=="string"||s.data instanceof Uint8Array)&&((u=this.sockets.get(n))==null||u.send(s.data));return;case"hang-up":(f=this.sockets.get(n))==null||f.close()}});this.who=e;const t=k("form","web-page-bar");this.place.type="text",this.place.setAttribute("aria-label","Address"),this.place.autocomplete="off",this.place.spellcheck=!1,this.place.setAttribute("autocapitalize","off"),t.append(this.back,this.again,this.place),t.addEventListener("submit",s=>{s.preventDefault();const n=this.read(this.place.value);n&&this.go({url:n,method:"GET",headers:[]}),this.place.blur()}),this.says.setAttribute("role","status"),this.frame.title=`The web page ${e} serves`,this.frame.setAttribute("sandbox","allow-scripts allow-forms"),this.frame.referrerPolicy="no-referrer",this.makeLogin(),this.element.append(t,this.says,this.note,this.login,this.frame),window.addEventListener("message",this.hear),this.tell(""),this.stands()}destroy(){window.removeEventListener("message",this.hear),this.leave(),this.element.remove()}update(e,t){var s,n;e===this.network&&t===this.runs&&((s=e==null?void 0:e.version)!=null?s:0)===this.seen||(e!==this.network&&(this.leave(),this.frame.removeAttribute("srcdoc"),this.cookies.clear(),this.permission=void 0,this.login.reset(),this.login.hidden=!0,this.visits=[],this.at=-1,this.tell(""),this.shown=!1),this.network=e,this.runs=t,this.seen=(n=e==null?void 0:e.version)!=null?n:0,this.stands(),this.port?!this.shown&&!this.stop&&t==="runs"&&this.reload():this.shown=!1)}get port(){var s;const{address:e,ports:t=[]}=(s=this.network)!=null?s:{};return e?t.includes(80)?80:t[0]:void 0}get home(){var t,s;const{port:e}=this;return new URL(`http://${(s=(t=this.network)==null?void 0:t.address)!=null?s:"192.168.1.42"}${e&&e!==80?`:${e}`:""}/`)}get hosts(){var s;const{address:e,name:t}=(s=this.network)!=null?s:{};return[e!=null?e:"",...t?[t.toLowerCase(),`${t.toLowerCase()}.local`]:[]].filter(Boolean)}read(e){try{const t=e.trim();return new URL(/^[a-z]+:\/\//i.test(t)?t:t.startsWith("/")||!t?t||"/":`http://${t}`,this.home)}catch{return}}stands(){var r,i;const{network:e,who:t,runs:s}=this,n=s==="stopped"?["Run the circuit, and the web page its sketch serves opens here."]:e!=null&&e.address?this.port?[]:[`${t} is at ${e.address}, but serves nothing there yet.`,"Its sketch has to start its web server, with server.begin()."]:[`${t} isn\u2019t on a network yet.`,'Its sketch joins one with WiFi.begin("name", "password"), any name will do here, or makes its own with WiFi.softAP("name").'];this.note.replaceChildren(...n.map(l=>k("p","",l))),this.note.hidden=!n.length,n.length&&(this.login.hidden=!0),this.frame.hidden=!!n.length||!this.login.hidden,this.back.disabled=this.at<1,this.again.disabled=!this.port,this.place.disabled=!this.port,document.activeElement!==this.place&&(this.place.value=this.port?(i=(r=this.visits[this.at])==null?void 0:r.url.href)!=null?i:this.home.href:"")}tell(e,t){if(this.says.textContent=e,this.says.hidden=!e,!e)return;const s=(n,r)=>{const i=k("button","web-page-act",n);i.type="button",i.addEventListener("click",r),this.says.append(" ",i)};t?s(t.label,t.run):s("OK",()=>this.tell(""))}makeLogin(){const{login:e}=this,t=(i,l)=>{const w=k("label","",i),d=k("input","");return d.type=l,d.autocomplete="off",w.append(d),e.append(w),d};e.append(k("p","","This page asks for a name and a password: the ones in the sketch."));const s=t("Name","text"),n=t("Password","password");n.setAttribute("autocomplete","one-time-code");const r=k("button","","Open the page");e.append(r),e.hidden=!0,e.addEventListener("submit",i=>{i.preventDefault(),this.permission=`Basic ${btoa(String.fromCharCode(...Array.from(new TextEncoder().encode(`${s.value}:${n.value}`))))}`,e.hidden=!0,this.reload()})}go(e){if(!this.hosts.includes(e.url.hostname)||e.url.protocol!=="http:")return this.tell(`${e.url.host} is on the internet, and the simulation has none.`);this.visits=[...this.visits.slice(0,this.at+1),e],this.at++,this.load(e)}goBack(){this.at<1||this.load(this.visits[--this.at])}reload(){const e=this.visits[this.at];if(e&&this.hosts.includes(e.url.hostname))return this.load(e);this.visits=[{url:e?new URL(e.url.pathname+e.url.search,this.home):this.home,method:"GET",headers:[]}],this.at=0,this.load(this.visits[0])}leave(){var e;(e=this.stop)==null||e.call(this),this.stop=void 0;for(const t of Array.from(this.asked.values()))t();for(const t of Array.from(this.sockets.values()))t.close();this.asked.clear(),this.sockets.clear()}load(e){this.leave(),this.tell(""),this.shown=!0;let t=!1;const s=setTimeout(()=>this.tell(this.runs==="paused"?"The simulation is paused.":`Waiting for ${this.who} to answer\u2026`,{label:"Stop",run:()=>{this.leave(),this.tell("")}}),_),n=new Set,r=()=>{t=!0,clearTimeout(s)};this.stop=()=>{r();for(const l of n)l()};const i=l=>new Promise((w,d)=>{const E=[];let S=0,a,u=l.url;const f=this.ask(l,{moved:h=>{u=h},head:h=>{a=h},body:h=>{if(S+=h.length,S<=z){E.push(h);return}f(),n.delete(f),d(new Error("a page or file exceeds 4 MiB"))},end:h=>{var p;if(n.delete(f),h)return d(new Error(h));const y=new Uint8Array(S);E.reduce((g,A)=>(y.set(A,g),g+A.length),0),w({answer:a,url:u,found:{type:(p=x(a,"content-type"))!=null?p:"",bytes:y}})}});n.add(f)});(async()=>{var l,w,d,E,S;try{const{answer:a,found:u,url:f}=await i(e);if(t)return;if(a.status===401&&/basic|digest/i.test((l=x(a,"www-authenticate"))!=null?l:""))return r(),this.stop=void 0,this.tell(""),this.login.hidden=!1,this.stands();if(/^\s*attachment/i.test((w=x(a,"content-disposition"))!=null?w:""))return r(),this.stop=void 0,this.offer(e,u,(S=(E=/filename="?([^";]+)/i.exec((d=x(a,"content-disposition"))!=null?d:""))==null?void 0:E[1])!=null?S:"file");const y=/html/i.test(u.type)||!u.type&&/^\s*</.test(new TextDecoder().decode(u.bytes.subarray(0,80)))?await W(new TextDecoder().decode(u.bytes),{url:f,hosts:this.hosts},async p=>{const{answer:g,found:A}=await i({url:p,method:"GET",headers:[]}).catch(()=>({answer:void 0,found:void 0}));return(g==null?void 0:g.status)===200?A:void 0}):await H(u);if(t)return;if(r(),this.stop=void 0,this.tell(""),y===void 0)return this.offer(e,u,f.pathname.split("/").pop()||"file");this.visits[this.at]=f.href===e.url.href?e:{url:f,method:"GET",headers:[]},this.frame.srcdoc=B(y),this.stands()}catch(a){if(t)return;r(),this.stop=void 0,this.tell(`${this.who} didn\u2019t send the page: ${a instanceof Error?a.message:String(a)}.`,{label:"Try again",run:()=>this.reload()})}})(),this.stands()}offer(e,{bytes:t,type:s},n){this.visits[this.at]===e&&this.visits.splice(this.at--,1),this.stands(),this.tell(`${this.who} sends a file, ${n}.`,{label:"Save it",run:()=>{const r=document.createElement("a");r.href=URL.createObjectURL(new Blob([Uint8Array.from(t)],{type:s})),r.download=n,r.click(),setTimeout(()=>URL.revokeObjectURL(r.href),1e4),this.tell("")}})}ask({url:e,method:t,headers:s,body:n},r,i=0){const{network:l}=this;if(!(l!=null&&l.address))return r.end("it isn\u2019t on its network"),()=>{};let w=()=>{},d;const E=Array.from(this.cookies,([a,u])=>`${a}=${u}`).join("; ");return w=q(l,Number(e.port)||80,e.host,{method:t,path:e.pathname+e.search,...n?{body:n}:{},headers:[...s,...E?[["Cookie",E]]:[],...this.permission&&!s.some(([a])=>/^authorization$/i.test(a))?[["Authorization",this.permission]]:[]]},{head:a=>{var h;for(const[y,p]of a.headers){const[,g,A]=/^set-cookie$/i.test(y)?(h=/^\s*([^=;]+)=([^;]*)/.exec(p))!=null?h:[]:[];g&&/max-age\s*=\s*0\b/i.test(p)?this.cookies.delete(g):g&&this.cookies.set(g,A)}const u=[301,302,303,307,308].includes(a.status)?x(a,"location"):void 0;if(u===void 0||i>=F)return r.head(a);let f;try{f=new URL(u,e)}catch{return r.head(a)}d=a.status>303?{url:f,method:t,headers:s,...n?{body:n}:{}}:{url:f,method:"GET",headers:s.filter(([y])=>!/^content-/i.test(y))}},body:a=>{d||r.body(a)},end:a=>{var u;if(!d)return r.end(a);if(!this.hosts.includes(d.url.hostname))return r.end(`it leads to ${d.url.host}, which is on the internet`);(u=r.moved)==null||u.call(r,d.url),w=this.ask(d,r,i+1)}}),()=>w()}}const L=o=>String(o!=null?o:"").replace(/[\r\n]+/g," ");export{J as W,Y as p};
