import {getComponentDefinition, LED_COLORS} from "../../parts/component-definitions";
import {getAdvancedComponentDefinition} from "../../parts/advanced-component-definitions";
import {formatComponentValue, parseComponentValue} from "../../parts/component-value";
import {IC_DEFINITIONS} from "../../parts/ic-definitions";
import {withParts} from "../../project-file/autoplace/placement";
import {checkBoard} from "../../project-file/board-checks";
import {boardPins, computeNets, pinId} from "../../project-file/nets";
import {isOnBoard} from "../../project-file/off-board";
import {BoardRefs} from "../../project-file/part-refs";
import {plannedPartValue} from "../../project-file/part-list";
import {PlacedEntry, requiredPartName, requiredPartPins} from "../../project-file/part-plans";
import {problemText} from "../../project-file/problem-text";
import {fileVersionFor, type ProjectFile, type SavedWire} from "../../project-file/project-file";
import {connectRequiredPins, createRequirements, RequiredComponent, RequiredPart, RequiredPin, validateRequirements} from "../../project-file/requirements";
import {advancedPlan, planName} from "../schematic/schematic-parts";
import type {AutoplaceReply} from "../autoplace";
import AutoplaceWorker from "../autoplace-worker?worker";

import type {AutorouteReply} from "../autoroute";
import type {AutorouteResult} from "../../project-file/autoroute/autoroute";
import AutorouteWorker from "../autoroute-worker?worker";

export type Quality = "fast" | "balanced" | "thorough";
type Connection = {op: "connect"; from: string; to: string};
type Edit = {op: "add_part"; partId: string; ref: string; value: string}
  | {op: "set_value"; ref: string; value: string}
  | Connection;

function requireEdit(ok: unknown, reason = "Invalid board proposal."): asserts ok {
  if (!ok) throw new Error(reason);
}

function parseEdit(input: unknown): Edit {
  requireEdit(input && typeof input === "object");
  const e = input as Record<string, unknown>;
  const short = (v: unknown, n: number): v is string => typeof v === "string" && v.length <= n;
  if (e.op === "connect") {
    requireEdit(Object.keys(e).length === 3 && short(e.from, 24) && short(e.to, 24));
    return {op: e.op, from: e.from, to: e.to};
  }
  requireEdit(short(e.ref, 16) && short(e.value, 32));
  if (e.op === "set_value") {
    requireEdit(Object.keys(e).length === 3);
    return {op: e.op, ref: e.ref, value: e.value};
  }
  requireEdit(e.op === "add_part" && Object.keys(e).length === 4 && short(e.partId, 80));
  const partId = e.partId.trim().toLowerCase();
  // Catalog identifiers are lowercase. A repeated model number isn't a second value.
  const value = e.value.trim();
  return {op: e.op, ref: e.ref, value: value.toLowerCase() === partId ? "" : value, partId};
}

// A component may specify a voltage rating and dielectric after its capacitance.
// Keep these in the review. The board's value field stores the capacitance alone.
function splitRating(id: string, text: string) {
  const rated = getComponentDefinition(id)?.unit === "F" &&
    /^(.+[fF])\s+(\d+(?:\.\d+)?\s*V(?:DC)?(?:\s+(?:[XYZ]\d[A-Z]|C0G|NP0))?)$/i.exec(text.trim());
  return rated ? {value: rated[1], note: ` · ${rated[2]} (review only)`} : {value: text, note: ""};
}

function facts(id: string, text: string): {value: string; color?: string} {
  const def = getComponentDefinition(id);
  if (def?.led) {
    const color = LED_COLORS.find(c => c.id === text.trim().toLowerCase());
    requireEdit(color, "Unknown LED color.");
    return {value: color.label, color: color.id};
  }
  requireEdit(def?.unit, "Only resistor, capacitor, inductor and LED values can be changed.");
  const number = parseComponentValue(text, def.unit);
  requireEdit(number !== undefined && Number.isFinite(number) && number > 0, "Invalid component value.");
  return {value: formatComponentValue(number, def.unit)};
}

function plan(id: string, value: string): RequiredPart {
  const def = getComponentDefinition(id);
  if (def) return {kind: "standard-component", definitionId: id, ...(value ? facts(id, value) : {})};
  const advanced = getAdvancedComponentDefinition(id);
  if (advanced?.pinOffsets.length) {
    const part = advancedPlan(id);
    if (value && advanced.category === "connectors" && part.kind === "advanced-component") return {...part, value};
    requireEdit(!value, "Use an empty value for this part.");
    return part;
  }
  const ic = IC_DEFINITIONS.find(item => item.id === id);
  requireEdit(ic, "Unavailable catalog part: " + id);
  requireEdit(!value || value.toLowerCase() === ic.name.toLowerCase(), "Use the catalog part number for chips.");
  const {name, widthPin, heightPin, category, pinDescription} = ic;
  return {kind: "ic", name, widthPin, heightPin, category, pinDescription};
}

function runWorker<T>(worker: Worker, job: unknown, signal?: AbortSignal) {
  const fail = () => new Error("Layout engine could not finish.");
  let abort: () => void;
  const result = new Promise<T>((resolve, reject) => {
    abort = () => reject(signal?.reason);
    signal?.throwIfAborted();
    signal?.addEventListener("abort", abort, {once: true});
    worker.onerror = worker.onmessageerror = () => reject(fail());
    worker.onmessage = ({data}: MessageEvent<AutoplaceReply | AutorouteReply>) => {
      if (data.type === "result") resolve(data.result as T);
      if (data.type === "error") reject(fail());
    };
    worker.postMessage(job);
  });
  return result.finally(() => {
    signal?.removeEventListener("abort", abort);
    worker.terminate();
  });
}

async function place(project: ProjectFile, ids: string[], signal: AbortSignal | undefined, quality: Quality, spacing: string) {
  const options = {spacing, effort: quality === "thorough" ? "thorough" : "fast"};
  const result = await runWorker<{parts: PlacedEntry[]}>(new AutoplaceWorker(), {project, ids, options, seed: 1}, signal);
  return result.parts;
}

function route(project: ProjectFile, options: object, signal?: AbortSignal) {
  return runWorker<AutorouteResult>(new AutorouteWorker(), {project, options, seed: 1}, signal);
}

function checks(project: ProjectFile) {
  const nets = computeNets(project);
  const blockers: string[] = [], warnings: string[] = [];
  for (const problem of checkBoard(project, nets)) {
    const block = problem.level === "error" ||
      ["rails-shorted", "part-shorted", "backwards", "parts-overlap", "hole-shared", "smd-pad-shared"].includes(problem.kind);
    if (!block && problem.level !== "warning") continue;
    const {title, detail} = problemText(problem, project);
    if (block) blockers.push(title + ". " + detail);
    else warnings.push(title);
  }
  for (const issue of validateRequirements(project, nets.nets).issues) {
    if (issue.kind === "unexpected-connection") blockers.push(issue.message);
  }
  return {blockers, warnings};
}

// Use a temporary inventory so the auto-placer can keep connected parts close together.
// The board's saved requirements stay intact for the final conflict check.
function placementRequirements(project: ProjectFile, additions: RequiredComponent[], connections: Connection[]) {
  let requirements = createRequirements(project, true);
  requirements.components.push(...additions);
  const targets = new Map<string, RequiredPin>();
  for (const component of requirements.components) {
    if (!component.part) continue;
    for (const pin of component.pins) {
      const key = pinId({...pin, ref: component.ref, kind: component.part.kind});
      targets.set(key, {componentId: component.id, pin: pin.pin});
    }
  }
  for (const {from, to} of connections) {
    const a = targets.get(from), b = targets.get(to);
    requireEdit(a && b, "Unknown pin in " + from + " → " + to);
    requirements = connectRequiredPins(requirements, a, b);
  }
  return requirements;
}

interface PreviewOptions {
  reserved?: string[];
  newDesign?: boolean;
  task?: "debug" | "design";
  signal?: AbortSignal;
  placer?: typeof place;
  router?: typeof route;
  quality?: Quality;
  layout?: unknown;
}

class Unrouted extends Error {}

export async function previewEdits(source: ProjectFile, raw: unknown, options: PreviewOptions = {}) {
  try {
    return await buildPreview(source, raw, options);
  } catch (error) {
    // Retry from the untouched snapshot. A partial route must never reach Apply.
    if (!(error instanceof Unrouted) || options.quality === "fast" ||
      (options.layout as {spacing?: unknown})?.spacing === "roomy") throw error;
    options.signal?.throwIfAborted();
    return buildPreview(source, raw, {...options, layout: {spacing: "roomy", look: "short"}});
  }
}

async function buildPreview(source: ProjectFile, raw: unknown, {reserved = [], newDesign, task = "design", signal, placer = place, router = route, quality = "balanced", layout}: PreviewOptions = {}) {
  const maxChanges = source.board.type !== "perfboard" ? 20 : task === "design" ? 96 : 32;
  const maxParts = task === "design" ? 32 : 12;
  requireEdit(Array.isArray(raw) && raw.length && raw.length <= maxChanges);
  const edits = raw.map(parseEdit);
  if (newDesign) {
    const added = new Set(edits.flatMap(edit => edit.op === "add_part" ? [edit.ref] : []));
    requireEdit(edits.every(edit => edit.op === "add_part" || (edit.op === "connect" &&
      [edit.from, edit.to].every(pin => added.has(pin.split(".")[0])))),
    "Include circuit details to edit existing parts.");
  }
  const copy = structuredClone(source);
  const occupied = [...copy.placedIcs, ...copy.placedStandardComponents, ...copy.placedAdvancedComponents,
    ...(copy.requirements?.components ?? []), ...(copy.schematic?.symbols ?? [])];
  const refs = new BoardRefs([...reserved, ...occupied.map(p => p.ref)]);
  const additions: RequiredComponent[] = [];
  const values = new Map<string, ReturnType<typeof facts>>();
  const details: string[] = [];
  for (const edit of edits) {
    if (edit.op === "set_value") {
      const part = copy.placedStandardComponents.find(p => p.ref === edit.ref);
      requireEdit(part && !values.has(edit.ref), "Missing, unsupported or repeated part: " + edit.ref);
      const {value, note} = splitRating(part.definitionId, edit.value);
      const next = facts(part.definitionId, value);
      const current = plannedPartValue({...part, kind: "standard-component"});
      requireEdit(next.value !== current, edit.ref + " already has that value.");
      details.push(edit.ref + " · " + (current || "unset") + " → " + next.value + note);
      values.set(edit.ref, next);
      Object.assign(part, next);
      continue;
    }
    requireEdit(copy.board.type === "perfboard", "Placement and wiring require perfboard.");
    if (edit.op === "add_part") {
      requireEdit(refs.claim(edit.ref), "Invalid or occupied reference: " + edit.ref);
      requireEdit(additions.length < maxParts, "Try adding up to " + maxParts + " parts at a time.");
      const {value, note} = splitRating(edit.partId, edit.value);
      const part = plan(edit.partId, value);
      const pins = requiredPartPins(part);
      requireEdit(pins.length, "Part has no pins.");
      additions.push({id: crypto.randomUUID(), ref: edit.ref, name: requiredPartName(part), part, pins});
      details.push(["Add", edit.ref, planName(part), plannedPartValue(part)].filter(Boolean).join(" ") + note);
    }
  }
  const connections = edits.filter(edit => edit.op === "connect");
  const settings = layout as {spacing?: unknown; look?: unknown};
  const spacing = settings?.spacing, look = settings?.look;
  const requirements = additions.length || connections.length ? placementRequirements(copy, additions, connections) : copy.requirements;
  const parts = additions.length ? await placer({...copy, requirements}, additions.map(p => p.id), signal, quality,
    spacing === "compact" || spacing === "roomy" || spacing === "normal" ? spacing : "auto") : [];
  signal?.throwIfAborted();
  requireEdit(parts.length === additions.length, "No room for all requested parts. Try a larger board.");
  const project = withParts(copy, parts);
  const pins = new Map(boardPins(project).map(pin => [pinId(pin), pin]));
  const beforeWiring = computeNets(project);
  const pairs = connections.map(({from, to}) => {
    const a = pins.get(from), b = pins.get(to);
    requireEdit(a && b, "Unknown pin in " + from + " → " + to);
    requireEdit(isOnBoard(project.board, a.at) && isOnBoard(project.board, b.at), "Connections require two pins on the board.");
    requireEdit(beforeWiring.netAt(a.at) !== beforeWiring.netAt(b.at), "Pins already connected: " + from + " and " + to);
    return {a, b, from, to};
  });
  let wires: SavedWire[] = [];
  let routing;
  if (pairs.length) {
    const result = await router({...project, requirements}, {
      effort: quality === "fast" ? "fast" : "thorough",
      look: look === "short" || look === "straight" ? look : "balanced",
      bottomJumpers: true,
    }, signal);
    signal?.throwIfAborted();
    wires = result.wires;
    project.wires.push(...wires);
    project.version = fileVersionFor(project);
    const nets = computeNets(project);
    for (const {a, b, from, to} of pairs) {
      if (!nets.netAt(a.at) || nets.netAt(a.at) !== nets.netAt(b.at)) {
        const reason = "Could not route " + from + " → " + to;
        if (additions.length) throw new Unrouted(reason);
        throw new Error(reason);
      }
      details.push("Connect " + from + " → " + to);
    }
    const {jumpers, solderPaths, bends, crossings} = result.stats;
    routing = {jumpers, solderPaths, bends, crossings};
    details.push(`Autorouted · ${jumpers} jumpers · ${solderPaths} solder paths · ${crossings} crossings`);
  }
  const before = checks(source), after = checks(project);
  const problem = after.blockers.find(issue => !before.blockers.includes(issue));
  requireEdit(!problem, problem);
  const warnings = after.warnings.filter(issue => !before.warnings.includes(issue));
  return {project, parts, wires, values, details, warnings, routing};
}
export type Preview = Awaited<ReturnType<typeof previewEdits>>;
