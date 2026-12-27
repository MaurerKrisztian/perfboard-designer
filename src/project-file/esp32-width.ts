import {needsEsp32WidthCheck} from "../parts/dev-boards";
import {getIcDefinition} from "../parts/ic-definitions";
import {icPins} from "../parts/part-geometry";
import {checkBoard} from "./board-checks";
import type {GridPos} from "./grid";
import {layoutProject, LAYOUT_KINDS, withLayout} from "./layouts";
import {computeNets, Netlist} from "./nets";
import {partPins} from "./pin-positions";
import {pluggedParts} from "./plugged-parts";
import type {ProjectFile, SavedIc} from "./project-file";
import type {RequiredPart} from "./requirements";

// Include each wire, even a dangling one. A layout can have no schematic or incomplete wiring.
function connections({nets}: Netlist): string {
  return JSON.stringify(nets.map(net => [net.pins.map(p => [p.ref, p.pin]), net.wires]));
}

function conflicts(project: ProjectFile, nets: Netlist) {
  return checkBoard(project, nets)
    .filter(p => p.level === "error" || p.kind === "parts-overlap" || p.kind === "wire-over-pin")
    .map(p => JSON.stringify(p));
}

function widen(project: ProjectFile, ic: SavedIc, name: string): ProjectFile | undefined {
  const before = computeNets(project);
  const oldProblems = new Set(conflicts(project, before));
  const parts = partPins(project);
  const sockets = pluggedParts(project, parts).get(ic.ref) ?? [];
  const pins = icPins(ic);
  const sideways = ic.rotation % 180 !== 0;
  // Prefer keeping pin 1 fixed. At an edge or obstacle, try moving the other header instead.
  for (const shift of (ic.rotation < 180 ? [0, -1] : [-1, 0])) {
    const next: SavedIc = {
      ...ic, name, widthPin: sideways ? 15 : 11, heightPin: sideways ? 11 : 15,
      at: [ic.at[0] + (sideways ? 0 : shift), ic.at[1] + (sideways ? shift : 0)],
    };
    const moved = new Map<string, GridPos>();
    for (const {pin, at} of icPins(next)) {
      const old = pins[pin - 1].at;
      if (String(at) !== String(old)) moved.set(String(old), at);
    }
    // Move a socket strip only when all its holes belong to the moving header.
    const headers = parts.filter(p => sockets.includes(p.ref) && p.pins.every(pin => moved.has(String(pin.at))));
    const candidate: ProjectFile = {
      ...project,
      placedIcs: project.placedIcs.map(part => part === ic ? next : part),
      placedAdvancedComponents: project.placedAdvancedComponents.map(part => {
        const at = moved.get(String(part.at));
        return at && headers.some(h => h.ref === part.ref) ? {...part, at} : part;
      }),
      wires: project.wires.map(wire => {
        const from = moved.get(String(wire.from)), to = moved.get(String(wire.to));
        return from || to ? {...wire, from: from ?? wire.from, to: to ?? wire.to} : wire;
      }),
    };
    const after = computeNets(candidate);
    if (connections(before) !== connections(after)) continue;
    if (conflicts(candidate, after).some(problem => !oldProblems.has(problem))) continue;
    return candidate;
  }
  return undefined;
}

// Resolve both placements and the part to use on future placements together, or change nothing.
export function resolveEsp32Width(project: ProjectFile, id: string, columns: 10 | 11): ProjectFile | undefined {
  const def = getIcDefinition(columns === 11 ? "esp32-devkit-v1-30" : "esp32-devkit-v1-30-narrow");
  if (!def) return undefined;
  let result = project;
  for (const kind of LAYOUT_KINDS) {
    if (kind === "breadboard" && !project.breadboard) continue;
    const layout = layoutProject(result, kind);
    const ic = layout.placedIcs.find(part => part.instanceId === id);
    if (!ic) continue;
    if (!needsEsp32WidthCheck(ic)) return undefined;
    const changed = columns === 11 ? widen(layout, ic, def.name) : {
      ...layout, placedIcs: layout.placedIcs.map(part => part === ic ? {...part, name: def.name} : part),
    };
    if (!changed) return undefined;
    result = withLayout(result, kind, changed);
  }
  if (result === project) return undefined;
  const plan = (part: RequiredPart): RequiredPart =>
    part.kind === "ic" ? {...part, name: def.name, widthPin: columns} : part;
  const {requirements, schematic} = project;
  if (requirements?.components.some(c => c.id === id)) {
    result.requirements = {...requirements, components: requirements.components.map(c =>
      c.id === id ? {...c, name: def.name, ...(c.part ? {part: plan(c.part)} : {})} : c)};
  }
  if (schematic?.symbols.some(s => s.id === id)) {
    result.schematic = {...schematic, symbols: schematic.symbols.map(s =>
      s.id === id ? {...s, part: plan(s.part)} : s)};
  }
  return result;
}
