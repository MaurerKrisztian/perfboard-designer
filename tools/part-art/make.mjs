import {angledHeader, THROUGH_HOLE_ART} from "./through-hole.mjs";
import {DISCRETE_ART} from "./discretes.mjs";
// Draws every part's picture: `npm run part-art` writes assets/icons/components/ and
// src/board-render/artists/part-art.ts from the drawings here. The two-lead parts' pictures come from
// the board renderer's own drawing of them (src/board-render/artists/lead-parts.ts), so the catalog and
// the board show the same part.
import {writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";
import {createServer} from "vite";
import {CONNECTORS, terminal} from "./connectors.mjs";
import {CONTROLS} from "./controls.mjs";
import {Art, PITCH, PX_PER_MM} from "./kit.mjs";
import {drawDevBoard, drawModule} from "./modules.mjs";
import {PACKAGES} from "./packages.mjs";
import {hiLink, POWER} from "./power.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const icons = path.join(root, "assets/icons/components");
const DRAWINGS = {...THROUGH_HOLE_ART, ...DISCRETE_ART, ...PACKAGES, ...CONNECTORS, ...CONTROLS, ...POWER};

// The definitions and the 3D models' looks are TypeScript: Vite reads them as the editor's build does.
const vite = await createServer({
  root, configFile: false, logLevel: "error", server: {middlewareMode: true, hmr: false, watch: null}, optimizeDeps: {noDiscovery: true},
});
const load = file => vite.ssrLoadModule(`/src/${file}`);
const [{ADVANCED_COMPONENT_DEFINITIONS}, {getIconFile}, {uncorrectedDefinitions}, {advancedPartShape}, {IC_DEFINITIONS}, {DEV_BOARD_EDGE, PIN_NAME_ROOM, PIN_NAMES_IN}, {BREAKOUT_LOOKS}, {DEV_BOARD_LOOKS}, {leadPartIcons}, {dipIconSvg}, {moduleIconSvg}] = await Promise.all([
  load("parts/advanced-component-definitions.ts"), load("parts/component-definitions.ts"), load("parts/footprint-corrections.ts"), load("parts/part-geometry.ts"),
  load("parts/ic-definitions.ts"), load("parts/dev-boards.ts"), load("viewer-3d/parts/breakout-module.ts"), load("viewer-3d/parts/dev-board.ts"),
  load("board-render/artists/lead-part-icons.ts"), load("board-render/artists/ic-package/dip-shape.ts"), load("board-render/artists/ic-package/module-shape.ts"),
]);

const round = mm => Math.round(mm * 100) / 100;
const pictures = new Map(), shapes = {}, boards = {}, missing = [];

// A part whose footprint was corrected keeps its old picture too, for boards from before (footprint-corrections.ts).
for (const def of [...ADVANCED_COMPONENT_DEFINITIONS, ...uncorrectedDefinitions()]) {
  const file = getIconFile(def), id = file.replace(/\.svg$/, ""), name = id.replace(/^was-/, "");
  if (def.noIcon || pictures.has(file)) continue;
  const {body, pins} = advancedPartShape(def, {at: [0, 0], rotation: 0, rows: 1, cols: 1});
  const drawing = def.hiLink ? hiLink(def) : id.startsWith("angled-") ? angledHeader : DRAWINGS[id] ?? DRAWINGS[name];
  // Its body's box, which the picture is stretched over; a pin block's is one of its pins' tile.
  const box = drawing?.tile ? [50, 50] : def.iconSize ? [def.iconSize, def.iconSize] : [(body.right - body.left) * 50, (body.bottom - body.top) * 50];
  const [width, height] = box.map(px => px / PX_PER_MM);
  const middle = {x: (body.left + body.right) / 2, y: (body.top + body.bottom) / 2};
  const spots = pins.map(pin => ({x: (pin.x - middle.x) * PITCH, z: (pin.y - middle.y) * PITCH}));
  const look = BREAKOUT_LOOKS[id] ?? BREAKOUT_LOOKS[name] ?? BREAKOUT_LOOKS[def.id];
  if (look) {
    const {art, shape} = drawModule(look, {id, width, height, size: box, pins: spots, mask: def.bodyColor}, {terminal});
    pictures.set(file, art);
    shapes[file] = {height: 9, pins: true, shape};
  } else if (drawing) {
    const art = new Art(width, height, {size: box});
    const shape = drawing.draw(art, {id, width, height, pins: spots, label: def.fallbackLabel});
    pictures.set(file, art);
    shapes[file] = {height: drawing.height, pins: drawing.pins, shape};
  } else missing.push(def.id);
}

// The 3D board leaves a D1 mini's name to its module's can. Here it's printed too, as its ref goes with it:
// on the strip between the antenna and the can.
const NAME_SPOTS = {"wemos-d1-mini": [-5.1, 1.4]};

for (const [id, look] of Object.entries(DEV_BOARD_LOOKS)) {
  const def = IC_DEFINITIONS.find(entry => entry.id === id);
  const span = (def.widthPin - 1) * PITCH, length = (def.heightPin - 1) * PITCH;
  const pins = [-1, 1].flatMap(side => Array.from({length: def.heightPin}, (_, i) => ({x: side * span / 2, z: (side < 0 ? i : def.heightPin - 1 - i) * PITCH - length / 2})));
  const {art} = drawDevBoard(look, {id, span, length, pins, edge: DEV_BOARD_EDGE});
  pictures.set(`dev-${id}.svg`, art);
  // As the 3D board prints it: between the pins' names, or past pin 1's end, right across the board.
  const [at, size] = NAME_SPOTS[id] ?? look.name, {nameRoom = PIN_NAME_ROOM} = look, past = -length / 2 + DEV_BOARD_EDGE.socketEnd / 2 - 1.6;
  boards[id] = {
    at: round(at - DEV_BOARD_EDGE.socketEnd / 2), size,
    room: round(at < past ? span + 2 * DEV_BOARD_EDGE.side - 1.6 : Math.max(2, span - 2 * (PIN_NAMES_IN + nameRoom) - 0.4)),
  };
}

// The two-lead and surface-mount parts, any chip and any other dev board, as the board draws them.
for (const [file, svg] of Object.entries({...leadPartIcons(), "dip-chip.svg": dipIconSvg(), "dev-board.svg": moduleIconSvg()})) pictures.set(file, {svg: () => `${svg}\n`});

const only = process.argv.find(arg => arg.startsWith("--only="))?.slice(7);
let total = 0;
for (const [file, art] of pictures) {
  if (only && !new RegExp(only).test(file)) continue;
  const svg = art.svg();
  total += svg.length;
  if (process.argv.includes("--sizes")) console.log(String(svg.length).padStart(7), file);
  writeFileSync(path.join(icons, file), svg);
}

const entry = ([file, {height, pins, shape}]) => `  ${JSON.stringify(file)}: {height: ${height}${pins ? ", pins: true" : ""}${shape ? `, outline: ${JSON.stringify(shape)}` : ""}},`;
const board = ([id, {at, size, room}]) => `  ${JSON.stringify(id)}: {nameAt: ${at}, nameSize: ${size}, nameRoom: ${room}},`;
writeFileSync(path.join(root, "src/board-render/artists/part-art.ts"), `// Written by \`npm run part-art\` (tools/part-art/) with the pictures it draws: don't edit it by hand.

// What the board needs to know of a fixed-pin part's picture, by its file: how far the part stands off the
// board (mm), for its shadow, and its edge, for that and for the outline round it while it's selected: path
// data in mm round the picture's middle. Without one it fills its body's box. \`pins\`: the picture shows
// its pins, so the board needn't mark them.
export const PART_ART: Readonly<Record<string, {height: number; pins?: true; outline?: string}>> = {
${Object.entries(shapes).sort(([a], [b]) => a.localeCompare(b)).map(entry).join("\n")}
};

// The dev boards with a picture of their own (dev-<id>.svg), by their catalog id, and where each has
// room for its name: how far along the board from the middle of its pins (mm, away from pin 1's end), the
// biggest it's printed and the room it has there (mm).
export const BOARD_ART: Readonly<Record<string, {nameAt: number; nameSize: number; nameRoom: number}>> = {
${Object.entries(boards).map(board).join("\n")}
};
`);
console.log(`${pictures.size} pictures, ${Math.round(total / 1024)} KB`, missing.length ? `not drawn: ${missing.join(", ")}` : "");
await vite.close();
