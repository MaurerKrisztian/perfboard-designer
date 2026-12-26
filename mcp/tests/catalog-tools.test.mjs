import assert from "node:assert/strict";
import {after, test} from "node:test";
import {fileURLToPath} from "node:url";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {InMemoryTransport} from "@modelcontextprotocol/sdk/inMemory.js";
import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import {createServer} from "vite";

const vite = await createServer({
  root: fileURLToPath(new URL("../..", import.meta.url)), configFile: false, logLevel: "error",
  server: {middlewareMode: true, hmr: false, watch: null}, optimizeDeps: {disabled: true},
  ssr: {external: ["zod", "@modelcontextprotocol/sdk/server/mcp.js"]},
});
const {registerCatalogTools} = await vite.ssrLoadModule("/mcp/src/tools/catalog-tools.ts");
const {holdProject} = await vite.ssrLoadModule("/mcp/src/project-handles.ts");
const server = new McpServer({name: "catalog", version: "0.0.0"});
registerCatalogTools(server);
const client = new Client({name: "test", version: "0.0.0"});
const [here, there] = InMemoryTransport.createLinkedPair();
await Promise.all([server.connect(there), client.connect(here)]);
after(async () => {
  await client.close();
  await vite.close();
});

async function call(args, name = "get_part") {
  const result = await client.callTool({name, arguments: args});
  assert.ok(!result.isError, result.content[0].text);
  return JSON.parse(result.content[0].text);
}

test("get_part gives a link or flags an approximate footprint without expanding list_parts", async () => {
  const {byCategory, count} = await call({}, "list_parts");
  const ids = Object.values(byCategory).flatMap(group => Object.keys(group));
  assert.equal(ids.length, count);
  assert.ok(count > 0);
  assert.doesNotMatch(JSON.stringify(byCategory), /https?:/);
  const hits = await call({query: "resistor"}, "list_parts");
  assert.ok(hits.parts.every(part => !("datasheet" in part)));
  const {parts} = await call({ids});
  assert.deepEqual(parts.map(p => p.id), ids);
  for (const {id, datasheet, approximateFootprint} of parts) {
    if (approximateFootprint) {
      assert.equal(datasheet, undefined, id);
      continue;
    }
    assert.match(datasheet.url, /^https?:\/\//, id);
    assert.ok(["exact", "example", "footprint"].includes(datasheet.type), id);
  }
});

test("get_part keeps placement details and distinguishes examples, chip sheets and drawings", async () => {
  const hlk = await call({id: "hlk-2m05"});
  assert.equal(hlk.pins.length, 4);
  assert.equal(hlk.example.entry.definitionId, hlk.id);
  assert.deepEqual(hlk.datasheet, {
    type: "exact", url: "https://evelta.com/content/datasheets/098-HLK-2MX.pdf#page=15", manufacturer: "Hi-Link", page: 15,
  });
  const {parts, missing} = await call({ids: ["transistor", "dip-14-logic", "lm2596-module", "unknown-part"]});
  assert.equal(missing.length, 1);
  assert.equal(parts[0].datasheet.type, "example");
  assert.equal(parts[0].datasheet.example, "2N3904");
  assert.equal(parts[1].datasheet.type, "footprint");
  assert.equal(parts[1].datasheet.url, "https://www.ti.com/lit/ml/mpdi093/mpdi093.pdf");
  assert.equal(parts[1].datasheet.source, "Texas Instruments");
  assert.equal(parts[2].datasheet.about, "LM2596");
  const {datasheet} = await call({id: "transistor", value: "BC547B"});
  assert.equal(datasheet.type, "exact");
  assert.equal(datasheet.number, "BC547");
  assert.notEqual(datasheet.url, parts[0].datasheet.url);
  assert.equal((await call({id: "resistor", value: "4n25"})).datasheet.type, "example");
});

const chip = {name: "My IC", widthPin: 4, heightPin: 4, pinDescription: {}};
const link = "https://example.org/my-chip.pdf#page=2";
const project = {
  version: 16, board: {type: "perfboard", cols: 24, rows: 18}, pads: [], wires: [], customIcs: [],
  placedIcs: [{...chip, ref: "U1", rotation: 0, at: [3, 3], datasheet: link}],
  placedAdvancedComponents: [], placedStandardComponents: [],
};

test("a project ref uses that copy's validated link or model, including unplaced and breadboard parts", async () => {
  const result = await call({ref: "u1", project: JSON.stringify(project)});
  assert.equal(result.ref, "U1");
  assert.deepEqual(result.datasheet, {type: "custom", url: link, host: "example.org"});
  const bad = {...project, placedIcs: [{...project.placedIcs[0], datasheet: "javascript:alert(1)"}]};
  assert.equal((await call({ref: "U1", project: bad})).datasheet, undefined);
  const {id: projectId} = await holdProject({...project,
    breadboard: {...project, placedIcs: [{...project.placedIcs[0], ref: "U2", datasheet: "https://example.org/other.pdf"}]},
    schematic: {symbols: [{ref: "Q1", part: {kind: "advanced-component", definitionId: "transistor", value: "BC547B"}}]},
  });
  assert.equal((await call({ref: "U2", projectId})).datasheet.url, "https://example.org/other.pdf");
  assert.equal((await call({ref: "Q1", projectId})).datasheet.number, "BC547");
});

test("ambiguous requests and missing refs are reported", async () => {
  for (const args of [{ref: "U1"}, {project, ref: "U9"}, {project, ref: "U1", id: "ne555"}, {ids: ["transistor"], value: "BC547B"}]) {
    assert.equal((await client.callTool({name: "get_part", arguments: args})).isError, true);
  }
});

test("unverified dimensions are flagged by id and by project reference", async () => {
  const part = await call({id: "air-core-inductor"});
  const placed = {...part.example.entry, ref: "L1", at: [3, 10]};
  const copy = await call({ref: "L1", project: JSON.stringify({...project, placedAdvancedComponents: [placed]})});
  for (const result of [part, copy]) {
    assert.equal(result.approximateFootprint, true);
    assert.equal(result.datasheet, undefined);
  }
});
