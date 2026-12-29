import {DurableObject, DurableObjectNamespace} from "cloudflare:workers";
import {WebStandardStreamableHTTPServerTransport} from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import {createServer} from "./create-server";
import {ProjectFile, readingPageUrl, STORED_ID} from "./editor";
import {handleImageRequest} from "./image-requests";
import {handleStoredProjectRequest, handleStoreRequest, isStoredProjectPath} from "./project-requests";
import {setResvgWasm} from "./board-png";
import {HeldProject, ProjectStore, setProjectStore} from "./project-handles";
import {summarizeMcpRequest} from "./request-log";
import {
  ProjectStorage, projectsBaseUrl, PutResult, StoredProject, storeUnderFreeId,
} from "./stored-projects";
import {PUBLIC_EDITOR_URL} from "./tools/share-link-tools";
import {handleListProjectsRequest, StoredProjectIndex, storedProjectIndex} from "./project-index";
import {buildsPath} from "./build-posts/env";
import {handleBuildsRequest} from "./build-posts/site/site-requests";
import {
  AccountEnv, handleAccountRequest, handleLiveRequest, handleUnsubscribeRequest, isAccountPath, isLivePath, isUnsubscribePath, loadLiveProject,
  siteVisitor,
} from "./accounts/account-requests";
export {StoredProjectIndex} from "./project-index";
export {AccountHolder} from "./accounts/account-holder";
export {UserIndex} from "./accounts/user-index";
export {UserDirectory} from "./accounts/user-directory";
export {LiveLinkHolder} from "./accounts/live-links";
// Uploaded with the Worker: build.mjs copies it next to worker.js.
import resvgWasm from "./resvg.wasm";

// The same MCP server as server.ts, hosted on Cloudflare Workers over Streamable HTTP at /mcp.
// Stateless: every request gets a fresh server, so the projects agents work on can't live in
// memory. Each is kept in its own Durable Object (ProjectHolder), named by its projectId, which
// reads back exactly what was last written, and forgets it after KEEP_FOR_MS unused. Stored
// projects (stored-projects.ts) are Durable Objects too (StoredProjectHolder), named by their id,
// and served over HTTP beside /mcp. So are accounts (accounts/, docs/accounts.md), when turned on:
// one AccountHolder per signed-in user, the UserIndex listing them, and a LiveLinkHolder per live
// link saying whose it is. The builds site (build-posts/, docs/build-posts.md), another extra, is a site
// of its own at its own address: what people publish about boards they made.

interface Env extends AccountEnv {
  PERFBOARD_MCP_SIMULATION?: string;
  PROJECTS: DurableObjectNamespace<ProjectHolder>;
  PROJECT_INDEX: DurableObjectNamespace<StoredProjectIndex>;
  // Where share links open; the public editor when unset (wrangler.toml's [vars]).
  PERFBOARD_EDITOR_URL?: string;
  // Where stored projects are served; https://projects.perfboarddesigner.com when unset.
  PERFBOARD_PROJECTS_URL?: string;
}

const DAY_MS = 24 * 60 * 60 * 1000;
const KEEP_FOR_MS = 30 * DAY_MS;
const KEEP_STORED_FOR_MS = 365 * DAY_MS;

setResvgWasm(async () => resvgWasm);

// The ids project-handles.ts makes: anything else is no project, without waking an object.
const PROJECT_ID = /^p-[0-9a-z]{10}$/;

// Only send the file and its display metadata. The MCP projectId grants write access.
function snapshot({project, revision, name}: HeldProject): string {
  return JSON.stringify({project, revision, name});
}

export class ProjectHolder extends DurableObject<Env> {
  async load(): Promise<HeldProject | undefined> {
    const entry = await this.ctx.storage.get<HeldProject>("entry");
    if (entry) await this.keep();
    return entry;
  }

  async save(entry: HeldProject): Promise<void> {
    await this.ctx.storage.put("entry", entry);
    await this.keep();
    const viewers = this.ctx.getWebSockets();
    if (!viewers.length) return;
    const message = snapshot(entry);
    for (const viewer of viewers) {
      try {
        viewer.send(message);
      } catch {
        // A viewer leaving must never fail an edit.
        this.webSocketError(viewer);
      }
    }
  }

  // Independent of the write handle and never part of a project file. Also works on projects
  // created before previews were available. Expires with the project.
  async previewKey(): Promise<string> {
    const saved = await this.ctx.storage.get<string>("previewKey");
    if (saved) return saved;
    const key = crypto.randomUUID().replaceAll("-", "");
    await this.ctx.storage.put("previewKey", key);
    return key;
  }

  async fetch(request: Request): Promise<Response> {
    const protocol = request.headers.get("Sec-WebSocket-Protocol");
    const key = await this.ctx.storage.get<string>("previewKey");
    if (!key || protocol !== `watch.${this.ctx.id}.${key}`) return new Response("Preview unavailable", {status: 404});
    const entry = await this.ctx.storage.get<HeldProject>("entry");
    if (!entry) return new Response("Preview unavailable", {status: 404});

    const {0: client, 1: viewer} = new WebSocketPair();
    this.ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair("ping", "pong"));
    this.ctx.acceptWebSocket(viewer);
    viewer.send(snapshot(entry));
    return new Response(null, {status: 101, webSocket: client, headers: {"Sec-WebSocket-Protocol": protocol}});
  }

  // The runtime handles ping even in hibernation. Nothing else is accepted from a viewer.
  webSocketMessage(viewer: WebSocket) {
    viewer.close(1008, "Read-only preview");
  }

  webSocketClose(viewer: WebSocket) {
    viewer.close(1000, "Preview closed");
  }

  webSocketError(viewer: WebSocket) {
    viewer.close(1011, "Reconnect to catch up");
  }

  // Pushes back the day it's forgotten.
  private keep(): Promise<void> {
    return this.ctx.storage.setAlarm(Date.now() + KEEP_FOR_MS);
  }

  async alarm(): Promise<void> {
    const due = await this.ctx.storage.getAlarm();
    if (due !== null && due > Date.now()) return;
    for (const viewer of this.ctx.getWebSockets()) viewer.close(4004, "Preview expired");
    await this.ctx.storage.deleteAll();
  }
}

function durableProjectStore(env: Env): ProjectStore {
  const holder = (id: string) => env.PROJECTS.get(env.PROJECTS.idFromName(id));
  return {
    get: async id => (PROJECT_ID.test(id) ? holder(id).load() : undefined),
    put: entry => holder(entry.id).save(entry),
    previewUrl: async id => {
      const address = env.PROJECTS.idFromName(id);
      const key = await env.PROJECTS.get(address).previewKey();
      return `${readingPageUrl(editorBase(env))}#watch=${address}.${key}`;
    },
    lifetime: "Ids are forgotten after 30 days unused",
  };
}

// A retired address never serves another board. Keep only the index coordinates until
// cleanup succeeds, then just the reservation. No file or owner survives deletion.
type Retired = {retired: true; pending?: {id: string; storedAt: number}};
type SnapshotEntry = StoredProject | Retired;

export class StoredProjectHolder extends DurableObject<Env> {
  async put(entry: StoredProject): Promise<PutResult> {
    const held = await this.ctx.storage.get<SnapshotEntry>("entry");
    if (held && ("retired" in held || held.owner !== entry.owner || held.hash !== entry.hash)) return "taken";
    if (!held) await this.ctx.storage.put("entry", entry);
    await this.keep();
    await this.index(held ?? entry);
    return held ? "same" : "stored";
  }

  async load(): Promise<ProjectFile | undefined> {
    const entry = await this.ctx.storage.get<SnapshotEntry>("entry");
    if (!entry || "retired" in entry) return undefined;
    await this.keep();
    await this.index(entry);
    return entry.project;
  }

  private async index(entry: StoredProject): Promise<void> {
    if (await this.ctx.storage.get<boolean>("indexed")) return;
    const {id, name, storedAt, owner} = entry;
    await projectIndex(this.env).put({id, name, storedAt}, owner);
    await this.ctx.storage.put("indexed", true);
  }

  // Pushes back the day it's deleted; at most once a day, as every opening and picture comes here.
  private async keep(): Promise<void> {
    const due = await this.ctx.storage.getAlarm();
    if (due === null || due < Date.now() + KEEP_STORED_FOR_MS - DAY_MS) await this.ctx.storage.setAlarm(Date.now() + KEEP_STORED_FOR_MS);
  }

  async remove(owner: string): Promise<boolean> {
    const entry = await this.ctx.storage.get<SnapshotEntry>("entry");
    if (!owner || !entry || "retired" in entry || entry.owner !== owner) return false;
    await this.retire(entry);
    return true;
  }

  private async retire({id, storedAt}: StoredProject): Promise<void> {
    // Revoke first. An alarm finishes the separate index update if the RPC fails.
    await Promise.all([
      this.ctx.storage.put("entry", {retired: true, pending: {id, storedAt}}),
      this.ctx.storage.setAlarm(Date.now() + 60_000),
    ]);
    await this.finishRemoval(id, storedAt);
  }

  private async finishRemoval(id: string, storedAt: number): Promise<void> {
    await projectIndex(this.env).remove(id, storedAt);
    await Promise.all([this.ctx.storage.put("entry", {retired: true}), this.ctx.storage.delete("indexed"), this.ctx.storage.deleteAlarm()]);
  }

  async alarm(): Promise<void> {
    const due = await this.ctx.storage.getAlarm();
    if (due !== null && due > Date.now()) return;
    const entry = await this.ctx.storage.get<SnapshotEntry>("entry");
    if (!entry) return;
    if ("retired" in entry) {
      if (entry.pending) await this.finishRemoval(entry.pending.id, entry.pending.storedAt);
      return;
    }
    if (entry.owner) return this.retire(entry);
    await projectIndex(this.env).remove(entry.id, entry.storedAt);
    await this.ctx.storage.deleteAll();
  }
}

const projectIndex = (env: Env) => storedProjectIndex(env.PROJECT_INDEX);

function durableProjectStorage(env: Env, owner?: string): ProjectStorage {
  const holder = (id: string) => env.STORED_PROJECTS.get(env.STORED_PROJECTS.idFromName(id));
  return {
    base: projectsBaseUrl(env.PERFBOARD_PROJECTS_URL),
    save: (project, wanted) => storeUnderFreeId(project, wanted, entry =>
      holder(entry.id).put(owner ? {...entry, source: "editor", owner} : {...entry, source: "mcp"})),
    // Anything that isn't an id is no project, without waking an object.
    load: async id => (STORED_ID.test(id) ? holder(id).load() : undefined),
    // Straight from the account: the Worker can't fetch its own addresses.
    loadLive: async key => {
      const shared = await loadLiveProject(env, key);
      return shared && JSON.parse(shared.file);
    },
  };
}

// Public reads and MCP calls. Account requests and snapshot creation have their own CORS.
const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, Mcp-Protocol-Version",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(CORS_HEADERS)) headers.set(name, value);
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}

const ABOUT = `Perfboard Designer MCP server (https://perfboarddesigner.com).

Add it to an MCP client as a Streamable HTTP server at <this address>/mcp, e.g.
  claude mcp add --transport http perfboard <this address>/mcp

A picture of a board: <this address>/render.svg?<a share link's part after the #>
(or /render.png?… for a PNG)

Store a snapshot (signed-in editor only): POST <this address>/projects with {"project": {…}, "id": "my-board"}
A stored project: <this address>/<id>.json, its pictures <id>.png and <id>.svg

Accounts (Sign in with Google, from Perfboard Designer's own pages): <this address>/account
`;

const editorBase = (env: Env) => env.PERFBOARD_EDITOR_URL?.trim() || PUBLIC_EDITOR_URL;

// Pictures are the same every time for one address, so each Cloudflare
// data center keeps a copy (the Cache API) for as long as their Cache-Control allows, and answers
// with it: drawing a PNG takes far more CPU than finding one. Only GETs that worked are kept, so an
// unknown id is looked up again next time. After a change to how boards are drawn, old pictures stay
// until they expire or the zone's cache is purged.
async function edgeCached(request: Request, ctx: ExecutionContext, respond: () => Promise<Response>): Promise<Response> {
  if (request.method !== "GET") return respond();
  const cache = caches.default;
  const hit = await cache.match(request.url);
  if (hit) return hit;
  const response = await respond();
  if (response.ok) ctx.waitUntil(cache.put(request.url, response.clone()));
  return response;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const {pathname, origin} = new URL(request.url);
    const later = (work: Promise<unknown>) => ctx.waitUntil(work);
    // First of all, and nothing else at that address: accounts, projects and the MCP server aren't on it.
    const builds = buildsPath(request, env);
    if (builds !== undefined) return handleBuildsRequest(request, env, builds, later, () => siteVisitor(request, env));
    // A watch link carries the viewing key in the fragment. The browser sends it in the
    // WebSocket handshake, keeping it out of request URLs. Pass the upgrade through unchanged.
    if (pathname === "/watch") {
      if (request.method !== "GET" || request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
        return new Response("WebSocket required", {status: 426});
      }
      const match = /^watch\.([a-f0-9]{64})\.[a-f0-9]{32}$/.exec(request.headers.get("Sec-WebSocket-Protocol") ?? "");
      if (match) {
        try {
          const id = env.PROJECTS.idFromString(match[1]);
          return env.PROJECTS.get(id).fetch(request);
        } catch {
          // Not an address in this namespace.
        }
      }
      return new Response("Preview unavailable", {status: 404});
    }
    // Accounts answer with their own CORS: for their own pages only, with the session cookie.
    if (pathname === "/projects" && (request.method === "POST" ||
      (request.method === "OPTIONS" && request.headers.get("Access-Control-Request-Method") === "POST"))) {
      return handleAccountRequest(request, env, projectsBaseUrl(env.PERFBOARD_PROJECTS_URL), later,
        owner => handleStoreRequest(request, durableProjectStorage(env, owner), editorBase(env)));
    }
    if (isAccountPath(pathname)) return handleAccountRequest(request, env, projectsBaseUrl(env.PERFBOARD_PROJECTS_URL), later);
    if (request.method === "OPTIONS") return new Response(null, {status: 204, headers: CORS_HEADERS});
    if (isLivePath(pathname)) return withCors(await handleLiveRequest(request, env));
    // A page of its own, opened from an email: no CORS, since no other page calls it.
    if (isUnsubscribePath(pathname)) return handleUnsubscribeRequest(request, env);
    if (pathname === "/") return withCors(new Response(ABOUT.replaceAll("<this address>", origin), {headers: {"Content-Type": "text/plain; charset=utf-8"}}));
    if (pathname === "/render.svg") return withCors(await edgeCached(request, ctx, () => handleImageRequest(request, "svg")));
    if (pathname === "/render.png") return withCors(await edgeCached(request, ctx, () => handleImageRequest(request, "png")));
    if (pathname === "/projects") {
      if (request.method === "GET") {
        return withCors(await handleListProjectsRequest(request, projectIndex(env), {base: projectsBaseUrl(env.PERFBOARD_PROJECTS_URL), editorBase: editorBase(env)}));
      }
      return withCors(new Response("Method not allowed: GET or POST /projects.\n", {status: 405, headers: {Allow: "GET, POST, OPTIONS"}}));
    }
    if (isStoredProjectPath(pathname)) {
      // Even a cached picture needs a live snapshot. Never cache the outer response.
      const response = withCors(await handleStoredProjectRequest(request, durableProjectStorage(env),
        draw => edgeCached(request, ctx, draw)));
      response.headers.set("Cache-Control", "no-store");
      return response;
    }
    if (pathname !== "/mcp") return withCors(new Response("Not found: the MCP server is at /mcp.\n", {status: 404}));
    // Stateless, so no stream for server-sent messages to open and no session to end.
    if (request.method !== "POST") {
      return withCors(new Response("Method not allowed: POST JSON-RPC messages to /mcp.\n", {status: 405, headers: {Allow: "POST, OPTIONS"}}));
    }

    // Which tools the request calls, for Workers Logs (request-log.ts); logging never fails a request.
    try {
      console.log(summarizeMcpRequest(await request.clone().text()));
    } catch {
      // Unlogged.
    }

    setProjectStore(durableProjectStore(env));
    // autoplace makes a quick layout unless an agent asks for a thorough one: about a third of the
    // CPU time, which is paid for here.
    const server = createServer({
      simulationFlag: env.PERFBOARD_MCP_SIMULATION,
      editorUrl: env.PERFBOARD_EDITOR_URL,
      imageUrl: `${origin}/render.svg`,
      storage: durableProjectStorage(env),
      autoplaceEffort: "fast",
    });
    const transport = new WebStandardStreamableHTTPServerTransport({sessionIdGenerator: undefined, enableJsonResponse: true});
    await server.connect(transport);
    return withCors(await transport.handleRequest(request));
  },
};
