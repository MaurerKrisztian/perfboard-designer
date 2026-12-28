import {schematicImage} from "./review-image";
import type {ProjectFile} from "../../project-file/project-file";
import {labelBox, symbolBoxes, textBox} from "../../project-file/schematic/layout-wires";
import type {SavedSchematic, SchematicPoint} from "../../project-file/schematic/schematic-file";
import {sameConnections, schematicRequirements} from "../../project-file/schematic/schematic-requirements";
import type {EditorStep} from "./api";
import EditorWorker from "./tools-worker";

// Only drawing operations may update a sheet in place. Everything else uses the copy workflow.
export function layoutPlan(steps: EditorStep[]) {
  if (steps.length === 1 && steps[0].tool === "edit_project" && Array.isArray(steps[0].args.textMoves)) {
    const {ops, textMoves} = steps[0].args;
    return textMoves.length > 0 && textMoves.length <= 60 && Array.isArray(ops) && ops.every(op => op?.op === "update_symbol");
  }
  return steps.some(s => s.tool === "edit_project") && steps.every(({tool, args}) =>
    ["get_schematic", "render_board", "show_board", "validate_project"].includes(tool) ||
    (tool === "edit_project" && !args.expectNets && Array.isArray(args.ops) && args.ops.length &&
      args.ops.every(op => op?.op === "auto_layout" || op?.op === "update_symbol")));
}

// Keep original strings and ordering, including duplicate headings. Use the same
// bounds as the schematic router and move vertically to clear nearby obstacles.
function placeCaptions(sheet: SavedSchematic, moves: Map<number, SchematicPoint>) {
  const texts = sheet.texts.slice();
  const occupied = [
    ...sheet.symbols.flatMap(symbolBoxes),
    ...sheet.labels.map(labelBox),
    ...texts.filter((_, i) => !moves.has(i)).map(textBox),
    ...sheet.wires.map(({from: [x,y], to: [u,v]}) => ({
      x: Math.min(x,u), y: Math.min(y,v), w: Math.abs(x-u), h: Math.abs(y-v),
    })),
  ];
  for (const [index, [x, y]] of moves) {
    const note = texts[index];
    const box = textBox({...note, at: [x, y]});
    const offset = [0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6].find(d =>
      Math.abs(y + d) <= 100000 && !occupied.some(b =>
        box.x <= b.x + b.w + 0.25 && box.x + box.w >= b.x - 0.25 &&
        box.y + d <= b.y + b.h + 0.25 && box.y + d + box.h >= b.y - 0.25));
    if (offset === undefined) throw new Error("No clear space for a caption at the proposed location.");
    texts[index] = {...note, at: [x, y + offset]};
    occupied.push(textBox(texts[index]));
  }
  return {...sheet, texts};
}

export async function previewLayout(project: ProjectFile, steps: EditorStep[], signal: AbortSignal) {
  signal.throwIfAborted();
  const original = project.schematic;
  if (!original || !layoutPlan(steps)) throw new Error("No schematic layout to preview.");
  const moves = new Map<number, SchematicPoint>();
  const {textMoves, ops} = steps[0].args;
  if (Array.isArray(textMoves)) {
    for (const move of textMoves) {
      if (!Number.isInteger(move?.index) || !original.texts[move.index] || moves.has(move.index) ||
          ![move.x, move.y].every(n => Number.isInteger(n) && Math.abs(n) <= 100000)) {
        throw new Error("Invalid caption placement.");
      }
      moves.set(move.index, [move.x, move.y]);
    }
    if (Array.isArray(ops) && !ops.length) return placeCaptions(original, moves);
    steps = [{tool: "edit_project", args: {ops}}];
    project = {...project, schematic: {...original, texts: original.texts.map((note, i) =>
      ({...note, at: moves.get(i) ?? note.at}))}};
  }
  const worker = new EditorWorker();

  try {
    const drawing = await new Promise<SavedSchematic>((resolve, reject) => {
      const finish = (error?: string, value?: SavedSchematic) => {
        clearTimeout(timer);
        signal.removeEventListener("abort", cancel);
        if (!value) reject(new Error(error || "Could not arrange the schematic."));
        else resolve(value);
      };
      const cancel = () => finish("Cancelled");
      const timer = setTimeout(() => finish("Schematic layout timed out."), 45000);
      signal.addEventListener("abort", cancel);
      worker.onerror = () => finish();
      worker.onmessage = ({data}) => finish(data.error, data.result?.project.schematic);
      worker.postMessage({project, steps, breadboard: false});
    });
    checkLayoutConnections(original, drawing);
    return moves.size ? placeCaptions(drawing, moves) : drawing;
  } finally {
    worker.terminate();
  }
}

export function checkLayoutConnections(original: SavedSchematic, drawing: SavedSchematic) {
  const before = schematicRequirements(original);
  const after = schematicRequirements(drawing);
  // The router can name an anonymous net when a wire becomes two labels.
  // Keep every existing name bound to its original set of pins.
  const names = new Set(before.nets.map(net => net.name?.toUpperCase()));
  for (const net of after.nets) {
    if (!names.has(net.name?.toUpperCase())) delete net.name;
  }
  if (!sameConnections(before, after)) {
    throw new Error("The new layout would change schematic connections.");
  }
}

// Only sent with circuit details enabled. Keep text indices stable for the entire review pass.
export async function layoutReview(sheet: SavedSchematic, changed: boolean, failed: boolean) {
  const symbols = sheet.symbols.slice(0, 60).map(({ref, at, rotation, mirror, locked}) =>
    ({ref: ref.slice(0, 64), at, rotation, mirror, locked}));
  const captions = sheet.texts.slice(0, 60).map(({text, at}, index) => ({index, text: text.slice(0, 80), at}));
  const draft = JSON.stringify({symbols, captions, total: sheet.symbols.length, changed, failed});
  if (draft.length > 10000) throw new Error("Drawing too large");
  return {schematic: true, draft, image: await schematicImage(sheet)};
}
