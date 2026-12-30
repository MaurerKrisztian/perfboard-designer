// The demo's boards with their sketches in them (boards/*.json, sketches/*.ino). The starter's and the
// blinking one's have none: their sketches are picked on camera.
const fs = require("fs");
const path = require("path");

const board = (name) => JSON.parse(fs.readFileSync(path.join(__dirname, "boards", `${name}.json`), "utf8"));
const sketch = (name) => fs.readFileSync(path.join(__dirname, "sketches", `${name}.ino`), "utf8");

/** A board with a sketch for each chip: {U1: "weather"}. Only the board: its schematic isn't shown. */
function programmed(name, sketches = {}) {
  const { schematic, requirements, ...project } = board(name);
  const programs = Object.entries(sketches).map(([ref, file]) => {
    const chip = project.placedIcs.find((ic) => ic.ref === ref);
    return { part: chip.instanceId, ref, code: sketch(file) };
  });
  return { ...project, version: 20, ...(programs.length ? { programs } : {}) };
}

module.exports = {
  // The weather station's Nano alone, on a small board.
  nano: () => {
    const { placedIcs, ...project } = programmed("weather");
    return { ...project, board: { ...project.board, cols: 24, rows: 16 }, wires: [], placedAdvancedComponents: [], placedIcs: [{ ...placedIcs[0], at: [4, 4] }] };
  },
  gadget: () => programmed("gadget", { U1: "gadget" }),
  starter: () => programmed("starter"),
  weather: () => programmed("weather", { U1: "weather" }),
  parking: () => programmed("parking", { U1: "parking" }),
  lock: () => programmed("lock", { U1: "lock" }),
  text: () => programmed("text", { U1: "text" }),
  radio: () => programmed("radio", { U1: "remote", U2: "receiver" }),
};
