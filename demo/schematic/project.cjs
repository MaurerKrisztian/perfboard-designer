// Pass the editor's saved project between recording sessions, including its generated part IDs.
const fs = require("node:fs");
const path = require("node:path");
const { readExample } = require("../lib/moves.cjs");

const file = (name) => path.join(process.env.DEMO_BUILD_DIR, name + ".json");
const load = (name) => JSON.parse(fs.readFileSync(file(name), "utf8"));

async function save(d, name) {
  await d.settled();
  const project = await d.page.evaluate(() => window.__perfboard.project());
  fs.writeFileSync(file(name), JSON.stringify(project));
}

function unfinished() {
  const { version, board, schematic } = readExample("examples/perfboard-555-blinker.json");
  schematic.symbols = schematic.symbols.filter((s) => s.ref !== "R3");
  const branch = ["20,17", "8,17", "6,17"];
  schematic.wires = schematic.wires.filter((w) => !branch.includes(w.from.join(",")));
  return { version, board, schematic, pads: [], wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [] };
}

const options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
module.exports = { save, load, unfinished, options };
