import {
  makeHostedShareFragment, makeStoredShareFragment, ProjectFile, readProjectFile, STORED_ID, STORED_PROJECTS_URL,
} from "./editor";

// Both the signed-in editor and anonymous MCP tools can publish snapshots. Each is an
// immutable public copy, deleted after a year unopened. The Worker serves its file and pictures.

// A stored project file is at most this big, as JSON: real boards are a few kB, a big busy one
// well under 100 kB.
export const MAX_STORED_BYTES = 1_000_000;

const MAX_ID_LENGTH = 40;
// The server's own addresses, so an id never shadows one.
const RESERVED_IDS = new Set(["about", "admin", "api", "index", "mcp", "new", "projects", "render"]);

export interface StoredProject {
  id: string;
  project: ProjectFile;
  name?: string;
  // The project file's SHA-256, hex: the same board stored twice under one id keeps it.
  hash: string;
  storedAt: number;
  // Server-only metadata. Older entries lack both fields.
  owner?: string;
  source?: "mcp" | "editor";
}

// Where stored projects are kept: a Durable Object each on the Worker, or the hosted server's HTTP
// API for the stdio server.
export interface ProjectStorage {
  // Where they're served: <base>/<id>.json, .png and .svg.
  base: string;
  // Stores `project` under the wanted id or name (cleaned up), or the first free variant of it,
  // and resolves to the id it got.
  save(project: ProjectFile, wanted: {id?: string; name?: string}): Promise<string>;
  load(id: string): Promise<ProjectFile | undefined>;
  // A project shared from an account by a live link (`live=`, docs/accounts.md), as it's saved now;
  // undefined once it's private or gone.
  loadLive(key: string): Promise<ProjectFile | undefined>;
}

// What a stored project's holder answers when asked to keep a board: it did, it already holds this
// very board, or it holds another one.
export type PutResult = "stored" | "same" | "taken";

// The configured address for stored projects (PERFBOARD_PROJECTS_URL), else the public one.
export const projectsBaseUrl = (configured?: string) => (configured?.trim() || STORED_PROJECTS_URL).replace(/\/+$/, "");

// An id from a name: lowercase, accents dropped, every run of anything but letters and digits made a dash.
export function idFromName(name: string): string {
  return name.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").slice(0, MAX_ID_LENGTH).replace(/^-+|-+$/g, "");
}

// The ids to try for a board, in order: the wanted one, then with more and more of its hash added.
// With nothing wanted, the hash alone.
function candidateIds(wanted: string, hash: string): string[] {
  if (!wanted) return [hash.slice(0, 10), hash.slice(0, 20), hash];
  const plain = wanted.length >= 3 && !RESERVED_IDS.has(wanted) ? [wanted] : [];
  return [...plain, `${wanted}-${hash.slice(0, 6)}`, `${wanted}-${hash.slice(0, 12)}`, `${wanted}-${hash}`];
}

async function projectHash(project: ProjectFile): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(project));
  if (bytes.length > MAX_STORED_BYTES) throw new Error("Snapshots are limited to 1 MB.");
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

// Stores `project` under the first candidate id that's free or already holds this very board.
// `put` asks that id's holder, which decides alone, so two boards stored at once can't both get it.
export async function storeUnderFreeId(
  project: ProjectFile, wanted: {id?: string; name?: string}, put: (entry: StoredProject) => Promise<PutResult>,
): Promise<string> {
  const hash = await projectHash(project);
  const name = wanted.name?.trim() || undefined;
  const slug = idFromName(wanted.id ?? name ?? "");
  for (const id of candidateIds(slug, hash)) {
    if (await put({id, project, ...(name ? {name} : {}), hash, storedAt: Date.now()}) !== "taken") return id;
  }
  // Several accounts can publish identical boards, and deleted URLs stay reserved.
  const id = (slug || "board") + "-" + crypto.randomUUID().slice(0, 12);
  if (await put({id, project, name, hash, storedAt: Date.now()}) !== "taken") return id;
  throw new Error("No free id was left for it.");
}

// The id of a stored project an address points at, if it's one of `base`'s project files.
export function storedIdAt(base: string, url: string): string | undefined {
  if (!url.startsWith(`${base}/`)) return undefined;
  const id = /^([a-z0-9-]+)\.json$/i.exec(url.slice(base.length + 1))?.[1].toLowerCase();
  return id && STORED_ID.test(id) ? id : undefined;
}

// Everything a stored project is reached by: a short link that opens it in the editor at
// `editorBase`, its file, and its pictures. The link is a p= link when the project is in the public
// storage, which editors read p= links from; stored anywhere else, a src= link to its file.
export function storedAddresses(base: string, id: string, editorBase: string, name?: string) {
  const file = `${base}/${id}.json`;
  const fragment = base === STORED_PROJECTS_URL ? makeStoredShareFragment(id, name) : makeHostedShareFragment(file, name);
  return {id, link: `${editorBase}#${fragment}`, file, image: `${base}/${id}.svg`, png: `${base}/${id}.png`};
}

// The stdio server calls the same stateless tool as remote MCP clients. Only the hosted
// tool writes to storage directly. The editor's POST /projects still requires a session.
export function httpProjectStorage(base: string): ProjectStorage {
  return {
    base,
    async save(project, wanted) {
      // The local tool has already validated the board and handled allowErrors.
      const response = await fetch(`${base}/mcp`, {
        method: "POST",
        headers: {"Content-Type": "application/json", Accept: "application/json, text/event-stream"},
        body: JSON.stringify({
          jsonrpc: "2.0", id: 1, method: "tools/call",
          params: {name: "make_share_link", arguments: {project, name: wanted.name, store: true, storeAs: wanted.id, allowErrors: true}},
        }),
      });
      if (!response.ok) throw new Error(`${base} answered with error ${response.status}.`);
      const {result, error} = await response.json() as {
        result?: {isError?: boolean; content?: {text?: string}[]};
        error?: {message: string};
      };
      const text = result?.content?.[0]?.text;
      if (!text || result?.isError) throw new Error(error?.message ?? text ?? "No snapshot result from MCP.");
      const {stored, storeError} = JSON.parse(text) as {stored?: {id: string}; storeError?: string};
      if (!stored?.id || !STORED_ID.test(stored.id)) throw new Error(storeError ?? "The MCP server did not return a snapshot id.");
      return stored.id;
    },
    async load(id) {
      if (!STORED_ID.test(id)) return undefined;
      const response = await fetch(`${base}/${id}.json`);
      if (response.status === 404) return undefined;
      if (!response.ok) throw new Error(`${base} answered with error ${response.status}.`);
      return readProjectFile(await response.json()).project;
    },
    async loadLive(key) {
      if (!/^[a-z0-9]{8,40}$/.test(key)) return undefined;
      const response = await fetch(`${base}/live/${key}.json`);
      if (response.status === 404) return undefined;
      if (!response.ok) throw new Error(`${base} answered with error ${response.status}.`);
      return readProjectFile(await response.json()).project;
    },
  };
}
