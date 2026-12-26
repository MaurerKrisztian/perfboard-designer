// Check for unexpected gaps in catalog coverage and check that each link returns a PDF.
// Includes part-number lookups, generic examples and supplier drawings.
//
//   npm run check-datasheets
//
// Exits 1 for missing, dead or unrecognized entries. Hosts that refuse automated requests are
// listed for manual review. Run separately from the build so a temporary outage cannot block
// a deploy. Behind a proxy, run it with NODE_USE_ENV_PROXY=1.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const AT_ONCE = 12;
const TIMEOUT_MS = 20_000;

const vite = await createServer({
  root: ROOT,
  configFile: false,
  logLevel: "error",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { disabled: true },
});
const load = (name) => vite.ssrLoadModule(`/src/parts/${name}.ts`);
const { datasheetEntries, getDatasheet } = await load("datasheets");
const { numberedEntries } = await load("datasheet-numbers");
const { COMPONENT_DEFINITIONS } = await load("component-definitions");
const { ADVANCED_COMPONENT_DEFINITIONS } = await load(
  "advanced-component-definitions"
);
const { IC_DEFINITIONS } = await load("ic-definitions");
await vite.close();

const parts = new Set(
  [
    ...COMPONENT_DEFINITIONS,
    ...ADVANCED_COMPONENT_DEFINITIONS,
    ...IC_DEFINITIONS,
  ].map((def) => def.id)
);
const catalog = datasheetEntries();
const unknown = catalog.filter(([id]) => !parts.has(id));
const approximate = new Set(ADVANCED_COMPONENT_DEFINITIONS.filter(def => def.approximateFootprint).map(def => def.id));
const missing = [...parts].filter(id => !getDatasheet(id) && !approximate.has(id));

// Several parts share a datasheet, which is asked for once.
const links = new Map();
for (const [id, { url }] of [...catalog, ...numberedEntries()])
  links.set(url, [...(links.get(url) ?? []), id]);

// "ok", "dead" (gone, or a page in place of the PDF) or "refused" (no telling from here).
async function check(url) {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: stop.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; link check)" },
    });
    if (response.status === 404 || response.status === 410)
      return ["dead", String(response.status)];
    if (!response.ok) return ["refused", String(response.status)];
    // The start of the file says what it is; the rest isn't needed.
    let start = "";
    for await (const chunk of response.body) {
      start += Buffer.from(chunk).toString("latin1");
      if (start.length >= 1024) break;
    }
    if (start.slice(0, 1024).includes("%PDF-")) return ["ok", ""];
    // Some firewalls turn a program away with a page of their own, and call it fine.
    return /request rejected|access denied/i.test(start)
      ? ["refused", "turned away"]
      : ["dead", "not a PDF"];
  } catch (error) {
    return ["refused", error.cause?.code ?? error.name];
  } finally {
    clearTimeout(timer);
    stop.abort();
  }
}

const results = [];
const waiting = [...links];
await Promise.all(
  Array.from({ length: AT_ONCE }, async () => {
    for (let next = waiting.pop(); next; next = waiting.pop())
      results.push([...next, ...(await check(next[0]))]);
  })
);

const report = (kind, heading) => {
  const found = results.filter((result) => result[2] === kind);
  if (found.length) console.log(`\n${heading}`);
  for (const [url, ids, , why] of found)
    console.log(`  ${ids.join(", ")} (${why})\n    ${url}`);
  return found.length;
};
console.log(
  `${catalog.length} parts with documentation, ${links.size} links, ${
    results.filter((result) => result[2] === "ok").length
  } fine`
);
if (approximate.size) console.log(`Approximate footprints: ${[...approximate].join(", ")}`);
report("refused", "Couldn't be checked, open these by hand:");
const dead = report("dead", "Dead links:");
if (unknown.length)
  console.log(`\nNo such part: ${unknown.map(([id]) => id).join(", ")}`);
if (missing.length)
  console.log(`\nNo documentation for: ${missing.join(", ")}`);
process.exit(dead || unknown.length || missing.length ? 1 : 0);
