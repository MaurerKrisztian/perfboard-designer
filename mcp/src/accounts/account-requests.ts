import type {DurableObjectNamespace} from "cloudflare:workers";
import type {StoredProjectHolder} from "../worker";
import {ProjectFileError, readProjectFile, STORED_ID} from "../editor";
import {MAX_STORED_BYTES} from "../stored-projects";
import {pngResponse, svgResponse} from "../image-requests";
import {AccountHolder, AccountProjectMeta, MAX_ACCOUNT_PROJECTS, refusalOf, userIndex} from "./account-holder";
import {verifyGoogleIdToken} from "./google-id-token";
import {failure, json, readBody} from "./replies";
import {
  identityCookie, identityCookieFrom, makeIdentityToken, newSession, readSessionToken, Session, sessionCookie, sessionCookieFrom, signSession,
} from "./session";
import type {UserIndex} from "./user-index";
import {EmailConsent, unsubscribePage, unsubscribeSub, unsubscribeToken, unsubscribeUrl, WORDING} from "./email-consent";
import {liveLink, LiveLinkEnv} from "./live-links";
import {handleListProjectsRequest, StoredProjectIndex, storedProjectIndex} from "../project-index";
import {BuildPostsEnv, buildPostsOn, Later} from "../build-posts/env";
import {deleteAuthor, handleOwnBuilds, setAuthorBanned} from "../build-posts/publish";
import {handleModeration, isModerationPath} from "../build-posts/moderation";
import {isModerator, moderatorsOnPage, setModerator} from "../build-posts/roles";

// Accounts over HTTP (docs/accounts.md), an optional extra beside stored projects: someone signs in
// with Google, and the editor keeps their projects in their account as well as in the browser.
//   POST   /projects                     stores a public snapshot for a signed-in user
//   GET    /account/snapshots             this account's snapshots, newest first
//   DELETE /account/snapshots/<id>        permanently retire one of them
//   POST   /account/sign-in              {credential}: Google's ID token → a session cookie
//   POST   /account/sign-out             {everywhere?}: clears the cookie (and every device's session)
//   GET    /account                      who's signed in, with their email choice
//   GET    /account/identity             the same for our services on other subdomains, by their own cookie
//   PUT    /account/emails               {news, deals, wording, source}: their email choice
//   DELETE /account                      deletes the account and its projects
//   GET    /account/projects             the account's projects (no files)
//   GET    /account/projects/<id>        one, with its file
//   PUT    /account/projects/<id>        {name, project, baseRevision}: saves one
//   DELETE /account/projects/<id>
//   POST   /account/projects/<id>/share  {shared}: shares it (a live link) or makes it private
//   GET    /live/<key>.json|.svg|.png    a shared project, for anyone with its live link
//   GET    /admin/users?q=&offset=&subscribed=1  the users list, for ADMIN_EMAILS
//   GET    /admin/subscribers             everyone who gets emails, with their unsubscribe links
//   GET    /admin/stats                   counts and their timeline: users, projects, snapshot links
//   POST   /admin/users/<sub>            {banned} or {moderator}, admin only
//   GET    /unsubscribe?u=&t=            an email's unsubscribe page (POST changes it; one-click too)
//   /account/builds...                   the builds they've published (../build-posts/publish.ts)
//   /admin/build...                      builds for moderators, all actions for admins (../build-posts/moderation.ts)
// Only pages at ACCOUNT_ORIGINS may create snapshots or call /account and /admin (with the cookie); anyone may read a
// live link or open an unsubscribe link. Turned off unless GOOGLE_CLIENT_ID and SESSION_SECRET are set.

export interface AccountEnv extends LiveLinkEnv, BuildPostsEnv {
  ACCOUNTS: DurableObjectNamespace<AccountHolder>;
  USER_INDEX: DurableObjectNamespace<UserIndex>;
  PROJECT_INDEX: DurableObjectNamespace<StoredProjectIndex>;
  STORED_PROJECTS: DurableObjectNamespace<StoredProjectHolder>;
  // The OAuth client id Sign in with Google uses (the same one the editor is built with).
  GOOGLE_CLIENT_ID?: string;
  // Signs session cookies: a long random string, set with `wrangler secret put SESSION_SECRET`.
  SESSION_SECRET?: string;
  // Comma-separated: the Google accounts' emails that may see the users list and ban.
  ADMIN_EMAILS?: string;
  // Comma-separated: the pages that may use accounts; https://perfboarddesigner.com when unset.
  ACCOUNT_ORIGINS?: string;
  // The domain whose subdomains may ask who's signed in (session.ts, the identity cookie); none when unset.
  SHARED_COOKIE_DOMAIN?: string;
}

const DEFAULT_ORIGINS = "https://perfboarddesigner.com";
const PROJECT_ID = /^[a-z0-9]{4,40}$/;
// A live link's key (live-links.ts).
export const LIVE_KEY = /^[a-z0-9]{8,40}$/;
const MAX_NAME = 200;
const LIVE_PATH = /^\/live\/([a-z0-9]+)\.(json|svg|png)$/;

export const isAccountPath = (pathname: string) =>
  pathname === "/account" || pathname.startsWith("/account/") || pathname.startsWith("/admin/");
export const isLivePath = (pathname: string) => pathname.startsWith("/live/");
export const isUnsubscribePath = (pathname: string) => pathname === "/unsubscribe";

const accountsOn = (env: AccountEnv) => !!env.GOOGLE_CLIENT_ID?.trim() && (env.SESSION_SECRET?.length ?? 0) >= 32;
const listOf = (value: string | undefined) => (value ?? "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean);
const allowedOrigins = (env: AccountEnv) => listOf(env.ACCOUNT_ORIGINS || DEFAULT_ORIGINS).map(origin => origin.replace(/\/+$/, ""));
const isAdmin = (env: AccountEnv, session: Session) => listOf(env.ADMIN_EMAILS).includes(session.email);
const account = (env: AccountEnv, sub: string) => env.ACCOUNTS.get(env.ACCOUNTS.idFromName(sub));

// The account signed in on the builds site (../build-posts/), which can react and comment there: by the identity cookie, the
// only one of ours its address is sent, or by the session where it's at the accounts' own address (a local Worker).
export async function siteVisitor(request: Request, env: AccountEnv): Promise<string | undefined> {
  if (!accountsOn(env)) return undefined;
  const secret = env.SESSION_SECRET!;
  const identity = identityCookieFrom(request), session = sessionCookieFrom(request);
  const who = (identity && await readSessionToken(secret, identity, "identity")) || (session && await readSessionToken(secret, session));
  if (!who) return undefined;
  try {
    return await account(env, who.sub).profile(who.iat) ? who.sub : undefined;
  } catch (err) {
    // Banned, or signed out everywhere: nobody, as far as the site goes.
    if (refusalOf(err)) return undefined;
    throw err;
  }
}

// Credentialed CORS for one allowed page, never "*".
function withAccountCors(response: Response, origin: string): Response {
  const headers = new Headers(response.headers);
  headers.set("Access-Control-Allow-Origin", origin);
  headers.set("Access-Control-Allow-Credentials", "true");
  headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.append("Vary", "Origin");
  return new Response(response.body, {status: response.status, statusText: response.statusText, headers});
}

function setCookies(response: Response, ...cookies: (string | undefined)[]): Response {
  for (const cookie of cookies) if (cookie) response.headers.append("Set-Cookie", cookie);
  return response;
}

// An answer that also signs the browser out, here and in the services that go by the identity cookie.
const signedOut = (request: Request, env: AccountEnv, response: Response) =>
  setCookies(response, sessionCookie(request, undefined), identityCookie(request, env.SHARED_COOKIE_DOMAIN));

async function sharedIdentity(request: Request, env: AccountEnv, session: Session): Promise<string | undefined> {
  const token = await makeIdentityToken(env.SESSION_SECRET!, session);
  return identityCookieFrom(request) === token ? undefined : identityCookie(request, env.SHARED_COOKIE_DOMAIN, token, session);
}

// A shared project's live link key and the addresses of its file and pictures.
function liveAddresses(base: string, key: string | undefined) {
  if (!key) return {};
  const at = `${base}/live/${key}`;
  return {shareKey: key, live: {file: `${at}.json`, svg: `${at}.svg`, png: `${at}.png`}};
}

const withLive = (base: string) => (meta: AccountProjectMeta) => ({...meta, ...liveAddresses(base, meta.shareKey)});

// Account routes and snapshot creation from an allowed page.
export async function handleAccountRequest(request: Request, env: AccountEnv, base: string, later: Later, storeSnapshot?: (owner: string) => Promise<Response>): Promise<Response> {
  const origin = request.headers.get("Origin")?.replace(/\/+$/, "");
  if (!origin || !allowedOrigins(env).includes(origin.toLowerCase())) {
    return failure(403, "Accounts can only be used from Perfboard Designer's own pages.");
  }
  if (request.method === "OPTIONS") return withAccountCors(new Response(null, {status: 204}), origin);
  if (!accountsOn(env)) return withAccountCors(failure(404, "Accounts are turned off on this server."), origin);
  try {
    return withAccountCors(await route(request, env, base, later, storeSnapshot), origin);
  } catch (err) {
    const reason = refusalOf(err);
    if (reason) {
      const error = reason === "banned" ? "This account has been banned." : "Signed out. Sign in again.";
      return withAccountCors(signedOut(request, env, json(401, {error, reason})), origin);
    }
    console.error(err);
    return withAccountCors(failure(500, "Something went wrong on the server. Try again later."), origin);
  }
}

async function route(request: Request, env: AccountEnv, base: string, later: Later, storeSnapshot?: (owner: string) => Promise<Response>): Promise<Response> {
  const {pathname, searchParams} = new URL(request.url);
  const {method} = request;
  const secret = env.SESSION_SECRET!;

  if (pathname === "/account/sign-in" && method === "POST") {
    const body = await readBody(request, 20_000);
    if (body instanceof Response) return body;
    const identity = typeof body.credential === "string" ? await verifyGoogleIdToken(body.credential, env.GOOGLE_CLIENT_ID!.trim()) : undefined;
    if (!identity) return failure(401, "Google's sign-in couldn't be checked. Try again.");
    const profile = await account(env, identity.sub).signIn(identity);
    const session = newSession(identity);
    return setCookies(json(200, {user: await publicUser(env, profile.email, profile)}),
      sessionCookie(request, await signSession(secret, session)), await sharedIdentity(request, env, session));
  }

  if (pathname === "/account/identity" && method === "GET") {
    const token = identityCookieFrom(request);
    const who = token ? await readSessionToken(secret, token, "identity") : undefined;
    // The account has the last word, as for a session: signed out everywhere, banned or deleted.
    if (!who || !await account(env, who.sub).profile(who.iat)) return failure(401, "Not signed in.", {reason: "signed-out"});
    return json(200, {sub: who.sub, user: {email: who.email, ...(isAdmin(env, who) ? {admin: true} : {})}});
  }

  const cookie = sessionCookieFrom(request);
  const session = cookie ? await readSessionToken(secret, cookie) : undefined;
  if (pathname === "/account/sign-out" && method === "POST") {
    const body = await readBody(request, 1000);
    if (session && !(body instanceof Response) && body.everywhere === true) await account(env, session.sub).endSessions();
    return signedOut(request, env, json(200, {signedOut: true}));
  }
  if (!session) return signedOut(request, env, failure(401, "Not signed in.", {reason: "signed-out"}));
  const holder = account(env, session.sub);

  if (pathname === "/projects" && method === "POST" && storeSnapshot) {
    return storeSnapshot(await holder.snapshotOwner(session.iat));
  }
  if (pathname === "/account/snapshots" && method === "GET") {
    const owner = await holder.snapshotOwner(session.iat);
    return handleListProjectsRequest(request, storedProjectIndex(env.PROJECT_INDEX), {owner});
  }
  if (pathname.startsWith("/account/snapshots/") && method === "DELETE") {
    const id = pathname.slice("/account/snapshots/".length);
    if (!STORED_ID.test(id) || id.length > 105) return failure(400, "Invalid snapshot id.");
    const owner = await holder.snapshotOwner(session.iat);
    const snapshot = env.STORED_PROJECTS.get(env.STORED_PROJECTS.idFromName(id));
    if (!await snapshot.remove(owner)) return failure(404, "Snapshot not found in your account.");
    return json(200, {deleted: true});
  }

  if (pathname === "/account") {
    if (method === "GET") {
      const profile = await holder.profile(session.iat);
      if (!profile) return failure(401, "Not signed in.", {reason: "signed-out"});
      // Also gives the identity cookie to a session from before there was one.
      return setCookies(json(200, {user: await publicUser(env, session.email, profile)}), await sharedIdentity(request, env, session));
    }
    if (method === "DELETE") {
      // What it published first: should that fail, there's still an account to try again from.
      await holder.profile(session.iat);
      if (buildPostsOn(env)) await deleteAuthor(env, session.sub, later);
      await holder.deleteAccount(session.iat);
      return signedOut(request, env, json(200, {deleted: true}));
    }
  }

  if (pathname === "/account/emails" && method === "PUT") {
    const body = await readBody(request, 1000);
    if (body instanceof Response) return body;
    const {news, deals, wording, source} = body;
    if (typeof news !== "boolean" || typeof deals !== "boolean" || typeof wording !== "string" || !WORDING.test(wording)
      || (source !== "account" && source !== "prompt")) {
      return failure(400, "Send {news, deals, wording, source}.");
    }
    return json(200, {emails: await holder.setEmails(session.iat, {news, deals, wording, source})});
  }

  if (pathname === "/account/projects" && method === "GET") {
    return json(200, {projects: (await holder.list(session.iat)).map(withLive(base)), limit: MAX_ACCOUNT_PROJECTS});
  }

  const projectPath = /^\/account\/projects\/([^/]+)(\/share)?$/.exec(pathname);
  if (projectPath) {
    const [, id, share] = projectPath;
    if (!PROJECT_ID.test(id)) return failure(400, "That isn't a project id.");
    if (share) {
      if (method !== "POST") return failure(405, "POST {\"shared\": true or false}.");
      const body = await readBody(request, 1000);
      if (body instanceof Response) return body;
      const key = await holder.share(session.iat, id, body.shared === true);
      if (key === null) return failure(404, "There's no such project in this account.");
      return json(200, {shared: !!key, ...liveAddresses(base, key)});
    }
    if (method === "GET") {
      const held = await holder.get(session.iat, id);
      if (!held) return failure(404, "There's no such project in this account.");
      return json(200, {...withLive(base)(held.meta), project: JSON.parse(held.file)});
    }
    if (method === "DELETE") {
      await holder.remove(session.iat, id);
      return json(200, {deleted: true});
    }
    if (method === "PUT") return putProject(request, holder, session, id, base);
  }

  if (pathname === "/account/builds" || pathname.startsWith("/account/builds/")) {
    if (!await holder.profile(session.iat)) return failure(401, "Not signed in.", {reason: "signed-out"});
    return buildPostsOn(env) ? handleOwnBuilds(request, env, session.sub, later) : failure(404, "Publishing builds is turned off on this server.");
  }
  if (isModerationPath(pathname)) {
    if (!await holder.profile(session.iat)) return failure(401, "Not signed in.", {reason: "signed-out"});
    if (!buildPostsOn(env)) return failure(404, "Publishing builds is turned off on this server.");
    if (isAdmin(env, session)) {
      return handleModeration(request, env, session.email, {admin: true, emailsOf: subs => userIndex(env).emails(subs)}, later);
    }
    if (!await isModerator(env, session.sub)) return failure(403, "You need moderator access.");
    return handleModeration(request, env, session.email, {admin: false, sub: session.sub}, later);
  }

  if (pathname === "/admin/users" && method === "GET") {
    if (!isAdmin(env, session)) return failure(403, "Only the site's maintainers can see this.");
    await holder.profile(session.iat);
    const offset = Math.max(0, Math.floor(Number(searchParams.get("offset")) || 0));
    const query = (searchParams.get("q") ?? "").trim().slice(0, 200);
    const page = await userIndex(env).list({query, subscribed: searchParams.get("subscribed") === "1", offset, limit: 100});
    const admins = listOf(env.ADMIN_EMAILS);
    const moderators = buildPostsOn(env) ? await moderatorsOnPage(env, page.users) : undefined;
    return json(200, {...page, moderationEnabled: !!moderators, users: page.users.map(user => ({
      ...user, admin: admins.includes(user.email), moderator: moderators?.has(user.sub) ?? false,
    }))});
  }
  if (pathname === "/admin/subscribers" && method === "GET") {
    if (!isAdmin(env, session)) return failure(403, "Only the site's maintainers can see this.");
    await holder.profile(session.iat);
    const subscribers = await userIndex(env).subscribers();
    const withLinks = await Promise.all(subscribers.map(async subscriber =>
      ({...subscriber, unsubscribe: unsubscribeUrl(base, subscriber.sub, await unsubscribeToken(secret, subscriber.sub))})));
    return json(200, {subscribers: withLinks});
  }
  if (pathname === "/admin/stats" && method === "GET") {
    if (!isAdmin(env, session)) return failure(403, "Only the site's maintainers can see this.");
    await holder.profile(session.iat);
    const [accounts, shortLinks] = await Promise.all([userIndex(env).stats(Date.now()), storedProjectIndex(env.PROJECT_INDEX).summary()]);
    return json(200, {...accounts, shortLinks});
  }
  const userPath = /^\/admin\/users\/([^/]{1,100})$/.exec(pathname);
  if (userPath && method === "POST") {
    if (!isAdmin(env, session)) return failure(403, "Only the site's maintainers can do this.");
    await holder.profile(session.iat);
    const sub = decodeURIComponent(userPath[1]);
    if (sub === session.sub) return failure(400, "You can't change your own access.");
    const body = await readBody(request, 1000);
    if (body instanceof Response) return body;
    if ("moderator" in body) {
      if (typeof body.moderator !== "boolean" || "banned" in body) return failure(400, "Send {moderator: true or false} on its own.");
      if (!buildPostsOn(env)) return failure(404, "Publishing builds is turned off on this server.");
      const target = await userIndex(env).roleTarget(sub);
      if (!target) return failure(404, "There's no such user.");
      if (listOf(env.ADMIN_EMAILS).includes(target.email)) return failure(400, "Admins can already moderate builds.");
      if (target.banned && body.moderator) return failure(400, "A banned user can't moderate builds.");
      await setModerator(env, session.email, sub, target.email, body.moderator, later);
      return json(200, {sub, moderator: body.moderator});
    }
    if (typeof body.banned !== "boolean") return failure(400, "Send {banned: true or false}.");
    const banned = body.banned;
    if (!await userIndex(env).setBanned(sub, banned)) return failure(404, "There's no such user.");
    await account(env, sub).setBanned(banned);
    if (buildPostsOn(env)) await setAuthorBanned(env, sub, banned, later);
    return json(200, {sub, banned});
  }

  return failure(404, "There's nothing here.");
}

async function publicUser(env: AccountEnv, email: string, profile: {sub: string; name?: string; picture?: string; emails?: EmailConsent}) {
  const emails = profile.emails && {news: profile.emails.news, deals: profile.emails.deals, at: profile.emails.at};
  const admin = listOf(env.ADMIN_EMAILS).includes(email);
  const moderator = !admin && buildPostsOn(env) && await isModerator(env, profile.sub);
  return {
    email, ...(profile.name ? {name: profile.name} : {}), ...(profile.picture ? {picture: profile.picture} : {}),
    ...(admin ? {admin: true} : moderator ? {moderator: true} : {}),
    ...(emails ? {emails} : {}),
  };
}

// /unsubscribe?u=<sub>&t=<token>, the link in every email (docs/accounts.md). A GET shows the page
// and changes nothing; a POST from its buttons stops the deals or everything, and a POST of
// `List-Unsubscribe=One-Click` (RFC 8058, what mail apps' own Unsubscribe sends) stops everything.
export async function handleUnsubscribeRequest(request: Request, env: AccountEnv): Promise<Response> {
  const editorUrl = `${allowedOrigins(env)[0] ?? DEFAULT_ORIGINS}/app/`;
  if (!accountsOn(env)) return unsubscribePage("gone", "", editorUrl);
  const url = new URL(request.url);
  const sub = await unsubscribeSub(env.SESSION_SECRET!, url);
  if (!sub) return unsubscribePage("bad-link", "", editorUrl);
  const action = `?${url.searchParams.toString()}`;
  if (request.method === "GET" || request.method === "HEAD") {
    const held = await account(env, sub).unsubscribe(undefined);
    return unsubscribePage(held === "gone" ? "gone" : held, action, editorUrl);
  }
  if (request.method !== "POST") return failure(405, "GET or POST an unsubscribe link.");
  const form = new URLSearchParams((await request.text()).slice(0, 1000));
  const oneClick = form.get("List-Unsubscribe") === "One-Click";
  const what = !oneClick && form.get("action") === "deals" ? "deals" : "all";
  const held = await account(env, sub).unsubscribe(what);
  if (oneClick) return new Response("Unsubscribed.\n", {headers: {"Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store"}});
  return unsubscribePage(held === "gone" ? "gone" : held, action, editorUrl, what);
}

async function putProject(request: Request, holder: AccountHolder, session: Session, id: string, base: string): Promise<Response> {
  const body = await readBody(request, MAX_STORED_BYTES + 10_000);
  // Too big to read is too big to keep: said the same way, so the editor keeps it in the browser.
  if (body instanceof Response) return body.status === 413 ? failure(413, "That project is too big to keep.", {reason: "too-big"}) : body;
  const name = typeof body.name === "string" ? body.name.trim().slice(0, MAX_NAME) : "";
  const baseRevision = typeof body.baseRevision === "number" && Number.isInteger(body.baseRevision) ? body.baseRevision : 0;
  if (!name) return failure(400, "Give the project a name.");
  let file: string;
  try {
    // Kept as the reader reads it, as stored projects are: never anything that isn't a project.
    file = JSON.stringify(readProjectFile(body.project).project);
  } catch (err) {
    return failure(400, err instanceof ProjectFileError ? err.message : "That isn't a project.");
  }
  if (file.length > MAX_STORED_BYTES) return failure(413, "That project is too big to keep.", {reason: "too-big"});
  const outcome = await holder.put(session.iat, id, name, file, baseRevision);
  if (outcome.kind === "conflict") return json(409, {error: "It was saved meanwhile from somewhere else.", current: withLive(base)(outcome.current)});
  if (outcome.kind === "full") return failure(413, outcome.message, {reason: outcome.reason, limit: MAX_ACCOUNT_PROJECTS});
  return json(200, {revision: outcome.revision});
}

// The project shared under a live link's key, as it's saved now: undefined once it's private or
// deleted, or its account is banned or gone. Also what the MCP server reads a live link with.
export async function loadLiveProject(env: AccountEnv, key: string): Promise<{name: string; file: string} | undefined> {
  if (!accountsOn(env) || !LIVE_KEY.test(key)) return undefined;
  const sub = await liveLink(env, key).owner();
  return sub ? account(env, sub).shared(key) : undefined;
}

// GET /live/<key>.json, .svg or .png: a shared project as it is now. Never cached for long, since it
// changes with every save and goes when it's made private.
export async function handleLiveRequest(request: Request, env: AccountEnv): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD") return failure(405, "GET a shared project's .json, .svg or .png.");
  const [, key, type] = LIVE_PATH.exec(new URL(request.url).pathname) ?? [];
  const shared = key ? await loadLiveProject(env, key) : undefined;
  if (!shared) return failure(404, "This board isn't shared any more, or the link is wrong.");
  const project = JSON.parse(shared.file);
  const cache = "public, max-age=30";
  if (type === "svg") return svgResponse(project, cache);
  if (type === "png") return pngResponse(project, cache);
  return new Response(shared.file, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-cache",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
