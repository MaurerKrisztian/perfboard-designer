import shim from "./page-shim.js?raw";

// A page a program serves, made ready for a frame of its own: what else it's made of (its styles, scripts
// and pictures) put in it, as the frame can't ask the program for anything itself, and page-shim.js first of
// all. A page comes from whoever wrote the sketch, and a shared board's from anyone, so its frame is a sandbox:
// it can't touch the page around it nor lead that anywhere, and loads its resources from the sketch or inline data.
// Apply the policy to the wrapper too so it is inherited before any sketch markup is parsed.
const POLICY = "default-src data: blob: 'unsafe-inline' 'unsafe-eval'; connect-src 'none'; form-action 'none'; frame-src 'none'; object-src 'none'; base-uri http:";

/** What goes into the browser's frame: the page in another frame of its own. The one between them lets no other
 *  address into that, which a page could take something along to. */
export function inSandbox(page: string): string {
  const quoted = page.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return `<!DOCTYPE html><meta http-equiv="Content-Security-Policy" content="${POLICY}"><title>Web page</title>
<style>html, body { height: 100%; margin: 0; overflow: hidden; } iframe { display: block; width: 100%; height: 100%; border: none; }</style>
<iframe title="Web page" sandbox="allow-scripts allow-forms" referrerpolicy="no-referrer" srcdoc="${quoted}"></iframe>`;
}

/** Something a program answered with, all of it. */
export interface Fetched {
  type: string;
  bytes: Uint8Array;
}

export interface PageAddress {
  url: URL;
  // The names and addresses that are the program's own.
  hosts: readonly string[];
}

export const textOf = ({bytes, type}: Fetched): string =>
  new TextDecoder(/charset=["']?(?:iso-8859-1|latin1|windows-1252)/i.test(type) ? "windows-1252" : "utf-8").decode(bytes);

const asData = ({type, bytes}: Fetched): Promise<string> => new Promise(resolve => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result));
  reader.readAsDataURL(new Blob([Uint8Array.from(bytes)], {type: type.split(";")[0]}));
});

/** What a page's script says of its location, meant for the program's own address and not its frame's. */
export function ownLocation(code: string): string {
  return code
    .replace(/\b(?:window|document|self|top|parent)\s*\.\s*location\b/g, "__page.location")
    .replace(/(\b(?:var|let|const)\s+|[\w$.'"`-])?\blocation(?=\s*\.\s*(?:href|reload|assign|replace|protocol|host|hostname|port|pathname|search|hash|origin)\b|\s*=[^=>])/g,
      (whole, before?: string) => before ? whole : "__page.location");
}

// Text in a script's element ends at the first of these, whatever the script means by it.
const inElement = (code: string) => code.replace(/<\/(script)/gi, "<\\/$1");

/** The page as it goes into its frame. `get` asks the program for one of its parts; nothing for one it hasn't got. */
export async function framedPage(html: string, {url, hosts}: PageAddress, get: (url: URL) => Promise<Fetched | undefined>): Promise<string> {
  const page = new DOMParser().parseFromString(html, "text/html");
  const base = new URL(page.querySelector("base[href]")?.getAttribute("href") ?? "", url);
  // One of the program's own, by an element's attribute.
  const own = (element: Element, name: string): URL | undefined => {
    const said = element.getAttribute(name);
    if (!said || /^(?:data|blob|javascript):/i.test(said)) return undefined;
    try {
      const to = new URL(said, base);
      return to.protocol === "http:" && hosts.includes(to.hostname) ? to : undefined;
    } catch {
      return undefined;
    }
  };
  for (const base of Array.from(page.querySelectorAll("base"))) base.remove();

  for (const link of Array.from(page.querySelectorAll("link[href]"))) {
    const from = own(link, "href");
    if (!from) continue;
    if (/\bstylesheet\b/i.test(link.getAttribute("rel") ?? "")) {
      const found = await get(from);
      const style = page.createElement("style");
      if (found) style.textContent = textOf(found);
      if (link.getAttribute("media")) style.media = link.getAttribute("media") as string;
      link.replaceWith(style);
    } else link.remove();
  }
  for (const script of Array.from(page.querySelectorAll("script"))) {
    const from = own(script, "src");
    if (script.hasAttribute("src") && !from) continue;
    const found = from && await get(from);
    const code = found ? textOf(found) : script.textContent ?? "";
    if (/^(?:|module|(?:text|application)\/(?:x-)?javascript)$/i.test(script.type)) script.textContent = inElement(ownLocation(code));
    if (!from) continue;
    // One that waits for the whole page to be there comes at the end of it.
    if (script.defer) page.body.append(script);
    for (const name of ["src", "defer", "async", "integrity"]) script.removeAttribute(name);
  }
  for (const picture of Array.from(page.querySelectorAll("img[src], input[type=image][src]"))) {
    const from = own(picture, "src");
    const found = from && await get(from);
    if (found) picture.setAttribute("src", await asData(found));
  }
  for (const element of Array.from(page.querySelectorAll("*"))) {
    for (const {name, value} of Array.from(element.attributes)) {
      if (/^on/i.test(name) || /^javascript:/i.test(value)) element.setAttribute(name, ownLocation(value));
    }
  }

  // It's shown again, or another, after so many seconds.
  const again = page.querySelector("meta[http-equiv=refresh i]");
  const [, seconds, , to] = /^\s*(\d+(?:\.\d+)?)\s*(?:[;,]\s*(?:url\s*=\s*)?(["']?)([^"']*)\2)?/i.exec(again?.getAttribute("content") ?? "") ?? [];
  again?.remove();
  const about = {address: url.href, hosts, ...(seconds !== undefined ? {refresh: {seconds: Number(seconds), url: to ?? ""}} : {})};

  const first = page.createElement("script");
  first.textContent = inElement(`${shim.trim()}(${JSON.stringify(about)}); document.currentScript.remove();`);
  const policy = page.createElement("meta");
  policy.httpEquiv = "Content-Security-Policy";
  policy.content = POLICY;
  // What it's all beside, for the addresses it works out itself.
  const beside = page.createElement("base");
  beside.href = base.href;
  page.head.prepend(policy, beside, first);
  return `${page.doctype ? "<!DOCTYPE html>" : ""}${page.documentElement.outerHTML}`;
}

/** What isn't a page, as one: a text, a picture. Nothing for what a browser would rather save. */
export async function plainPage(answer: Fetched): Promise<string | undefined> {
  const page = document.implementation.createHTMLDocument("");
  if (/^image\//i.test(answer.type)) {
    const picture = page.createElement("img");
    picture.src = await asData(answer);
    page.body.append(picture);
  } else if (!answer.type || /^text\/|json|xml|javascript/i.test(answer.type)) {
    const text = page.createElement("pre");
    text.textContent = textOf(answer);
    text.style.whiteSpace = "pre-wrap";
    page.body.append(text);
  } else return undefined;
  return `<!DOCTYPE html>${page.documentElement.outerHTML}`;
}
