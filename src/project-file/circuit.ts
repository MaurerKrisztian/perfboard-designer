import type {BoardProblem} from "./board-checks";
import type {ProjectFile} from "./project-file";
import {computeNets, type Net} from "./nets";
import {placedEntries, placedPartPlan} from "./part-plans";
import {
  type CircuitRequirements, type RequiredPin, requiredComponents, requiredNetReports, requiredPinKey,
  turnedParts, validateRequirements,
} from "./requirements";

// CircuitRequirements is the shared logical model. A layout owns geometry and reports which
// logical pins it actually connects. A future layout can supply its own groups of connected pins
// (including built-in conductors) without introducing its coordinates into a schematic or net.
export interface CircuitLayout {
  placed: ReadonlySet<string>;
  nets: {name?: string; pins: RequiredPin[]}[];
  // A passive with interchangeable leads can be mounted in reverse. This mapping works both ways.
  mapPin(pin: RequiredPin): RequiredPin;
}

export function boardLayout(project: ProjectFile, actual: Net[] = computeNets(project).nets): CircuitLayout {
  const entries = placedEntries(project);
  const ids = new Map(Array.from(entries, ([id, part]) => [part.entry.ref, id]));
  const turned = turnedParts(project, actual);
  const mapPin = (pin: RequiredPin): RequiredPin => {
    const pair = turned.get(pin.componentId);
    if (!pair) return pin;
    return {componentId: pin.componentId, pin: pin.pin === pair[0] ? pair[1] : pair[0]};
  };
  return {
    placed: new Set(entries.keys()),
    nets: actual.map(net => ({
      ...(net.name ? {name: net.name} : {}),
      pins: net.pins.flatMap(({ref, pin}) => {
        const componentId = ids.get(ref);
        return componentId ? [{componentId, pin}] : [];
      }),
    })),
    mapPin,
  };
}

// Explicit import only. A physical mistake must never silently become the intended circuit.
// Isolated pins are unfinished, not assertions that they must be left unused.
export function circuitFromLayout(components: CircuitRequirements["components"], layout: CircuitLayout): CircuitRequirements {
  const nets = layout.nets.filter(net => net.pins.length >= 2).map((net, i) => ({
    ...net, id: `net-${i + 1}`, pins: net.pins.map(layout.mapPin),
  }));
  return {components, nets, unused: [], validate: true};
}

export function circuitFromBoard(project: ProjectFile): CircuitRequirements {
  const entries = placedEntries(project);
  const components = requiredComponents(project).map(component => {
    const entry = entries.get(component.id);
    return entry ? {...component, part: placedPartPlan(entry)} : component;
  });
  // When tracing a physical layout use its actual numbering, even if a different plan exists.
  return circuitFromLayout(components, boardLayout({...project, requirements: undefined}));
}

// Pin order and object identity are immaterial when comparing layouts or editing geometry.
export function circuitPinGroups(circuit: CircuitRequirements): string[] {
  return circuit.nets.map(net => net.pins.map(requiredPinKey).sort().join("|")).sort();
}

export function boardProgress(project: ProjectFile, nets: Net[], problems: BoardProblem[] = []) {
  const result = validateRequirements(project, nets);
  const reports = requiredNetReports(project, nets);
  const conflicts = result.issues.filter(issue => issue.kind === "unexpected-connection" || issue.kind === "missing-pin");
  const affected = new Set(conflicts.flatMap(issue => issue.pins.map(requiredPinKey)));
  const conflictingNets = new Set(reports.filter(report => report.pins.some(p => affected.has(requiredPinKey(p.pin)))).map(report => report.id));
  const placed = placedEntries(project);
  const components = project.requirements?.components ?? [];
  const boardError = problems.find(p => p.level === "error" || ["rails-shorted", "part-shorted", "backwards"].includes(p.kind));
  const complete = !boardError && result.status === "match" && components.length > 0 &&
    components.length === (project.schematic?.symbols.length ?? components.length) &&
    components.every(part => placed.has(part.id)) && reports.every(report => report.wired);
  return {
    boardError, complete,
    placed: components.filter(part => placed.has(part.id)).length,
    total: components.length,
    nets: reports.length,
    wired: reports.filter(report => report.wired && !conflictingNets.has(report.id)).length,
    status: result.status,
    conflicts, conflictingNets, reports, result,
  };
}
