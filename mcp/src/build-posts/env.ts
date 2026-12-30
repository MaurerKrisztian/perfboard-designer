import {BUILDS_URL} from "../editor";
import {PUBLIC_EDITOR_URL} from "../tools/share-link-tools";

// Build posts (docs/build-posts.md): what people write about boards they made, each a page of its own on
// the builds site, with a copy of the board. Posts are rows in a D1 database, their files (photos,
// the board and its pictures) objects in an R2 bucket. Another optional extra beside accounts, which
// they need: without the two bindings, publishing and the site are turned off and all else works.

export interface BuildPostsEnv {
  BUILDS_DB?: D1Database;
  BUILDS_FILES?: R2Bucket;
  // Slows down whoever reacts, comments, reports or counts visits in bulk, by address.
  BUILDS_LIMITER?: RateLimit;
  // Where the site is; https://builds.perfboarddesigner.com when unset. With a path
  // (http://localhost:8787/builds), it's served under that path of whatever address the Worker has.
  PERFBOARD_BUILDS_URL?: string;
  // Where the editor is, for the site's links to it; the public one when unset.
  PERFBOARD_EDITOR_URL?: string;
  // How many GB all the posts' files may take before no more are stored; 8 when unset.
  BUILDS_STORAGE_GB?: string;
  // Optional secret: a Discord (or Slack) webhook that hears of new posts and comments, and of reports.
  BUILDS_WEBHOOK_URL?: string;
  // The accounts' secret (../accounts/account-requests.ts), which publishing needs anyway: see visitors.ts.
  SESSION_SECRET?: string;
}

// With both bindings there.
export interface BuildPostsOn extends BuildPostsEnv {
  BUILDS_DB: D1Database;
  BUILDS_FILES: R2Bucket;
}

export const buildPostsOn = (env: BuildPostsEnv): env is BuildPostsOn => !!env.BUILDS_DB && !!env.BUILDS_FILES;

// In bytes. The usual 8 GB stays inside the 10 GB R2 stores for nothing: Cloudflare has no limit of its own to
// set, and bills whatever is above that.
export function storageLimit(env: BuildPostsEnv): number {
  const set = env.BUILDS_STORAGE_GB?.trim();
  const gb = set ? Number(set) : NaN;
  return (Number.isFinite(gb) && gb >= 0 ? gb : 8) * 1_000_000_000;
}

// Work left for after the answer (ExecutionContext's waitUntil).
export type Later = (work: Promise<unknown>) => void;

// The account signed in on the site, asked for only where it matters (../accounts/account-requests.ts, siteVisitor()).
export type WhoIsHere = () => Promise<string | undefined>;

export const buildsUrl = (env: BuildPostsEnv) => (env.PERFBOARD_BUILDS_URL?.trim() || BUILDS_URL).replace(/\/+$/, "");
export const editorUrl = (env: BuildPostsEnv) => env.PERFBOARD_EDITOR_URL?.trim() || PUBLIC_EDITOR_URL;
// A page of the main site, beside the editor: "guide/".
export const sitePage = (env: BuildPostsEnv, path: string) => new URL(`../${path}`, editorUrl(env)).href;

// The path of a request within the builds site ("/", "/blinker-k3v9xq/"), or undefined for a
// request to anything else the Worker serves.
export function buildsPath(request: Request, env: BuildPostsEnv): string | undefined {
  const {host, pathname} = new URL(request.url);
  const base = new URL(buildsUrl(env));
  const prefix = base.pathname === "/" ? "" : base.pathname;
  if (!prefix) return host === base.host ? pathname : undefined;
  if (pathname !== prefix && !pathname.startsWith(`${prefix}/`)) return undefined;
  return pathname.slice(prefix.length) || "/";
}
