import assert from "node:assert/strict";
import {after, test} from "node:test";
import {fileURLToPath} from "node:url";
import {createServer} from "vite";

// The users list other Workers may read (src/accounts/user-directory.ts), over a list kept in memory.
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
const {handleDirectoryRequest} = await vite.ssrLoadModule("/mcp/src/accounts/user-directory.ts");

const everyone = Array.from({length: 130}, (_, i) => ({sub: `${i}`, email: `user${i}@example.test`, name: "Ann", projects: 3, banned: false}));
const index = {
  list: async ({query, offset, limit}) => {
    const matching = everyone.filter(user => user.email.includes(query));
    return {users: matching.slice(offset, offset + limit), matching: matching.length};
  },
  roleTarget: async sub => everyone.find(user => user.sub === sub) ?? null,
};
const env = {USER_INDEX: {idFromName: name => name, get: () => index}};
const ask = async (path, method = "GET") => {
  const response = await handleDirectoryRequest(new Request(`https://directory.test${path}`, {method}), env);
  return {status: response.status, data: await response.json()};
};

test("pages through ids and emails only", async () => {
  const first = await ask("/users?limit=2");
  assert.deepEqual(first, {status: 200, data: {users: [{sub: "0", email: "user0@example.test"}, {sub: "1", email: "user1@example.test"}], more: true}});
  const all = await ask("/users?limit=9999");
  assert.deepEqual([all.data.users.length, all.data.more], [100, true]);
  const last = await ask("/users?offset=100");
  assert.deepEqual([last.data.users.length, last.data.more], [30, false]);
  assert.deepEqual((await ask("/users?q=user129&offset=-5&limit=x")).data, {users: [{sub: "129", email: "user129@example.test"}], more: false});
  assert.deepEqual((await ask("/users?q=nobody")).data, {users: [], more: false});
});

test("finds one user and changes nothing", async () => {
  assert.deepEqual(await ask("/users/7"), {status: 200, data: {sub: "7", email: "user7@example.test"}});
  for (const path of ["/users/999", "/users/", "/users/7/x", "/", "/account"]) assert.equal((await ask(path)).status, 404, path);
  for (const method of ["POST", "DELETE"]) assert.equal((await ask("/users/7", method)).status, 405);
});
