import assert from "node:assert/strict";
import {after, test} from "node:test";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {createServer} from "vite";

// Parts on a footprint the catalog had wrong, as an agent finds and corrects them.
Object.assign(globalThis, {
  SERVER_VERSION: "0.0.0", SHARE_LINKS_DOC: "", PROJECT_FILE_SOURCE: "", BOARD_VIEW_HTML: "", EXAMPLE_PROJECTS: {}, COMPONENT_ICONS: {}, PNG_FONTS: [],
});
const vite = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)), configFile: false, logLevel: "error",
  server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true},
  ssr: {external: ["zod", "@modelcontextprotocol/sdk/server/mcp.js", "@modelcontextprotocol/ext-apps/server", "@resvg/resvg-wasm"]},
});
const {createServer: createMcpServer} = await vite.ssrLoadModule("/mcp/src/create-server.ts");
const client = new Client({name: "test", version: "0.0.0"});
const [here, there] = InMemoryTransport.createLinkedPair();
await Promise.all([createMcpServer({autoplaceEffort: "fast"}).connect(there), client.connect(here)]);
after(async () => {
  await client.close();
  await vite.close();
});
async function call(name, args) {
  const {content, isError} = await client.callTool({name, arguments: args});
  return {text: content.map(item => item.text ?? "").join("\n"), isError: !!isError};
}
const entry = (definitionId, more) => ({definitionId, rotation: 0, rows: 1, cols: 1, ...more});
const old = {
  version: 16, board: {type: "perfboard", cols: 40, rows: 40}, pads: [], placedIcs: [], placedStandardComponents: [], customIcs: [],
  wires: [{from: [15, 25], to: [15, 35], color: "#ff0000"}],
  placedAdvancedComponents: [entry("mp1584-module", {ref: "M1", at: [15, 20]}), entry("push-button", {ref: "SW1", at: [30, 5]})],
};

test("validate_project names an old footprint and update_footprint corrects it with its wires", async () => {
  const problems = await call("validate_project", {project: old});
  assert.match(problems.text, /M1 has an older footprint.*update_footprint/s);
  assert.doesNotMatch(problems.text, /SW1 has an older footprint/);

  const edited = await call("edit_project", {project: old, ops: [{op: "update_footprint", ref: "M1"}]});
  assert.ok(!edited.isError, edited.text);
  assert.doesNotMatch(edited.text, /M1 has an older footprint/);
  const {projectId} = JSON.parse(edited.text);
  const {project} = JSON.parse((await call("get_project", {projectId})).text);
  const [module] = project.placedAdvancedComponents;
  assert.equal(module.footprint, 2);
  assert.equal(project.version, 18);
  // The wire is still on IN-, wherever that is now: five holes above IN+ on the real module.
  assert.deepEqual(project.wires[0].from, [module.at[0], module.at[1] - 5]);
  assert.deepEqual(project.wires[0].to, [15, 35]);

  for (const ref of ["M1", "SW1"]) {
    const again = await call("edit_project", {projectId, ops: [{op: "update_footprint", ref}]});
    assert.ok(again.isError, ref);
    assert.match(again.text, /already has/);
  }
});

test("A part placed now has the corrected footprint, and an agent's own entry can ask for it", async () => {
  const {text} = await call("new_project", {cols: 40, rows: 40});
  const {projectId} = JSON.parse(text);
  const added = await call("edit_project", {projectId, ops: [{op: "add_part", part: "transistor", ref: "Q1", at: [10, 10]}]});
  assert.ok(!added.isError, added.text);
  assert.doesNotMatch(added.text, /older footprint/);
  const {example} = JSON.parse((await call("get_part", {id: "transistor"})).text);
  assert.equal(example.entry.footprint, 2);
});
