import assert from "node:assert/strict";
import {after, test} from "node:test";
import {fileURLToPath} from "node:url";
import {createServer} from "vite";

// The identity cookie (src/accounts/session.ts), on the real account routes with accounts kept in memory.
const workers = {
  name: "workers", enforce: "pre",
  resolveId: id => id === "cloudflare:workers" ? "\0workers" : undefined,
  load: id => id === "\0workers" ? "export class DurableObject {} export class WorkerEntrypoint {}" : undefined,
};
const vite = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)), configFile: false, plugins: [workers], logLevel: "error",
  server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
});
after(() => vite.close());
const {handleAccountRequest, siteVisitor} = await vite.ssrLoadModule("/mcp/src/accounts/account-requests.ts");
const {makeSessionToken, newSession, signSession} = await vite.ssrLoadModule("/mcp/src/accounts/session.ts");

const SECRET = "test-only-".repeat(4);
const HOST = "https://projects.perfboarddesigner.com";
const who = {sub: "42", email: "ann@example.test"};

function server(extra = {}) {
  const held = {since: 0, banned: false};
  const refuse = reason => {throw new Error(`account-refused:${reason}`);};
  const holder = {
    profile: async iat => held.banned ? refuse("banned") : iat < held.since ? undefined : {sub: who.sub, email: who.email},
    endSessions: async () => {held.since = Math.floor(Date.now() / 1000) + 1;},
    deleteAccount: async () => {}, list: async () => [],
  };
  const env = {
    GOOGLE_CLIENT_ID: "client", SESSION_SECRET: SECRET, SHARED_COOKIE_DOMAIN: "perfboarddesigner.com",
    ACCOUNTS: {idFromName: sub => sub, get: () => holder}, ...extra,
  };
  const call = async (method, path, cookies = {}, {host = HOST, body, origin = "https://perfboarddesigner.com"} = {}) => {
    const response = await handleAccountRequest(new Request(host + path, {
      method, body: body && JSON.stringify(body),
      headers: {...(origin ? {Origin: origin} : {}), Cookie: Object.entries(cookies).map(pair => pair.join("=")).join("; ")},
    }), env, host, () => {});
    const set = Object.fromEntries(response.headers.getSetCookie().map(line => [line.slice(0, line.indexOf("=")), line]));
    return {status: response.status, data: await response.json(), set};
  };
  return {call, held, env};
}
const valueOf = line => /^[^=]+=([^;]*)/.exec(line)[1];

test("a session from before the identity cookie gets one, once, that ends with the session", async () => {
  const {call} = server();
  const now = Math.floor(Date.now() / 1000);
  const pd_session = await signSession(SECRET, {...newSession(who), iat: now - 1000, exp: now + 500});
  const first = await call("GET", "/account", {pd_session});
  assert.equal(first.status, 200);
  assert.deepEqual(Object.keys(first.set), ["pd_identity"], "the session's own cookie is left alone");
  assert.match(first.set.pd_identity, /; Domain=perfboarddesigner\.com; Path=\/; HttpOnly; SameSite=Lax; Max-Age=(499|500); Secure$/);
  const pd_identity = valueOf(first.set.pd_identity);
  assert.deepEqual((await call("GET", "/account", {pd_session, pd_identity})).set, {});
  // One left from another account is replaced.
  const other = await signSession(SECRET, {...newSession({sub: "7", email: "bo@example.test"}), use: "identity"});
  assert.equal(valueOf((await call("GET", "/account", {pd_session, pd_identity: other})).set.pd_identity), pd_identity);
});

test("the identity cookie says who it is and opens nothing else", async () => {
  const {call} = server({ADMIN_EMAILS: who.email});
  const pd_session = await makeSessionToken(SECRET, who);
  const pd_identity = valueOf((await call("GET", "/account", {pd_session})).set.pd_identity);
  const identity = await call("GET", "/account/identity", {pd_identity});
  assert.deepEqual([identity.status, identity.data], [200, {sub: "42", user: {email: who.email, admin: true}}]);
  for (const cookies of [{pd_identity}, {pd_session: pd_identity}]) {
    for (const [method, path] of [["GET", "/account"], ["GET", "/account/projects"], ["DELETE", "/account"], ["GET", "/admin/users"]]) {
      assert.equal((await call(method, path, cookies)).status, 401, `${method} ${path}`);
    }
  }
  assert.equal((await call("GET", "/account/identity", {pd_session})).status, 401);
  assert.equal((await call("GET", "/account/identity", {pd_identity: pd_session})).status, 401);
  assert.equal((await call("GET", "/account/identity", {pd_identity}, {origin: "https://example.test"})).status, 403);
  assert.equal((await call("GET", "/account/identity", {pd_identity}, {origin: ""})).status, 403);
  const [payload, signature] = pd_identity.split(".");
  assert.equal((await call("GET", "/account/identity", {pd_identity: `${payload}x.${signature}`})).status, 401);
  const expired = await signSession(SECRET, {...newSession(who), exp: 1, use: "identity"});
  assert.equal((await call("GET", "/account/identity", {pd_identity: expired})).status, 401);
});

test("the builds site knows who's commenting by either cookie, until they've signed out or are banned", async () => {
  const {held, env} = server();
  const visitor = cookie => siteVisitor(new Request("https://builds.perfboarddesigner.com/api/comments", {method: "POST", headers: cookie ? {Cookie: cookie} : {}}), env);
  const pd_session = await makeSessionToken(SECRET, who);
  const pd_identity = await signSession(SECRET, {...newSession(who), use: "identity"});
  assert.equal(await visitor(`other=1; pd_identity=${pd_identity}`), "42");
  assert.equal(await visitor(`pd_session=${pd_session}`), "42");
  assert.equal(await visitor(), undefined);
  assert.equal(await visitor(`pd_identity=${pd_session}`), undefined, "one isn't taken for the other");
  assert.equal(await visitor(`pd_identity=${pd_identity}x`), undefined);
  held.banned = true;
  assert.equal(await visitor(`pd_identity=${pd_identity}`), undefined);
  held.banned = false;
  held.since = Math.floor(Date.now() / 1000) + 1;
  assert.equal(await visitor(`pd_identity=${pd_identity}`), undefined);
  assert.equal(await siteVisitor(new Request("https://builds.perfboarddesigner.com/", {headers: {Cookie: `pd_identity=${pd_identity}`}}), {}), undefined, "accounts are off");
});

test("signing out, everywhere, a ban and deleting the account end both cookies", async () => {
  const cleared = set => {
    assert.match(set.pd_session, /^pd_session=; .*Max-Age=0/);
    assert.match(set.pd_identity, /^pd_identity=; Domain=perfboarddesigner\.com; .*Max-Age=0/);
  };
  const {call, held} = server();
  const pd_session = await makeSessionToken(SECRET, who);
  const pd_identity = valueOf((await call("GET", "/account", {pd_session})).set.pd_identity);
  const both = {pd_session, pd_identity};
  cleared((await call("POST", "/account/sign-out", both, {body: {}})).set);
  cleared((await call("DELETE", "/account", both)).set);
  cleared((await call("GET", "/account", {pd_identity})).set);
  held.banned = true;
  const banned = await call("GET", "/account/identity", both);
  assert.deepEqual([banned.status, banned.data.reason], [401, "banned"]);
  cleared(banned.set);
  held.banned = false;
  cleared((await call("POST", "/account/sign-out", both, {body: {everywhere: true}})).set);
  assert.equal((await call("GET", "/account/identity", both)).status, 401);
});

test("no identity cookie without a domain, off that domain or on plain http", async () => {
  const pd_session = await makeSessionToken(SECRET, who);
  const none = async (extra, host) => {
    const {call} = server(extra);
    const kept = await call("GET", "/account", {pd_session}, {host});
    assert.deepEqual([kept.status, kept.set], [200, {}]);
    assert.deepEqual(Object.keys((await call("POST", "/account/sign-out", {pd_session}, {host, body: {}})).set), ["pd_session"]);
  };
  await none({SHARED_COOKIE_DOMAIN: undefined}, HOST);
  await none({}, "https://perfboard-designer-mcp.example.workers.dev");
  await none({}, "https://evilperfboarddesigner.com");
  await none({}, "http://localhost:8787");
});
