import {onRedraw, redrawCanvas} from "./draw-canvas";
import {boardSnapshot} from "./project/save-project";
import {onProjectChange} from "./project/current-project";
import {computeNets, Net, Netlist, NetPin} from "../project-file/nets";
import {PolarityWarning} from "../project-file/polarity";
import {BoardProblem, checkBoard, problemPlaces} from "../project-file/board-checks";
import {problemText} from "../project-file/problem-text";
import {GridPos} from "../project-file/grid";
import {ProjectFile, SavedWire} from "../project-file/project-file";
import {RequiredPin, requiredPinKey} from "../project-file/requirements";
import {NetHighlightState} from "../state/NetHighlightState";
import {DotState} from "../state/DotState";
import {ProjectState} from "../state/ProjectState";
import {highlightRequirements} from "./requirement-highlight";
import {notifyEditorChanged} from "./editor-events";

// The board's nets (which pins it connects), kept up to date as it changes, and the one lit up on
// the board. Worked out from the project file, the same snapshot autosave writes, by nets.ts, so
// they match what any program reading that file works out; so are the board's problems
// (board-checks.ts, the checks the MCP server's validate_project reports too), the parts that look
// to be in backwards among them. A problem lights up on the board as a net does. The Nets panel (src/ui/nets/) shows
// them; picking a net, an unconnected pin or wires connecting no pins lights it up
// (NetHighlightState) until it's picked again, and the light follows the net as it's edited.

export interface BoardNets {
  project: ProjectFile;
  nets: Net[];
  // Everything wrong with the board, or worth a look.
  problems: BoardProblem[];
  // Among them, polarized parts the supply rails show to be the wrong way round.
  polarity: PolarityWarning[];
}

// Every change ends in a redraw, but so does hovering: refresh shortly after the first redraw of a
// stream, and only work the nets out again when the board changed.
const REFRESH_DELAY_MS = 100;
let pendingRefresh: number | undefined;
let lastJson: string | undefined;

let current: BoardNets | undefined;
let netAt: Netlist["netAt"] | undefined;
let netDots: typeof DotState.dots | undefined;
let pinsByHole = new Map<string, {pin: NetPin; net: Net}[]>();
// The net picked in the panel; undefined while nothing is, or the light shows requirements.
let picked: Net | undefined;

export const pinKey = (pin: NetPin) => `${pin.ref}.${pin.pin}`;
const hole = ([c, r]: GridPos) => `${c},${r}`;
const wireKey = (wire: SavedWire) => `${hole(wire.from)}-${hole(wire.to)}`;

export function boardNets(): BoardNets | undefined {
  return current;
}

// Pins can share a hole (or sit in a cut hole, where they are not connected to each other).
export function connectionsAt(at: GridPos) {
  if (netDots !== DotState.dots) return undefined;
  return {pins: pinsByHole.get(hole(at)) ?? [], net: netAt?.(at)};
}

export function pickedNet(): Net | undefined {
  return picked;
}

function setPicked(net: Net | undefined) {
  picked = net;
  const wires = current?.project.wires ?? [];
  NetHighlightState.current = net && {pins: net.pins.map(pinKey), holes: net.holes, wires: net.wires.map(i => wires[i])};
}

// A problem as the panel knows it again after the board changes: its kind, words and places.
export function problemKey(problem: BoardProblem, project: ProjectFile): string {
  const {holes, wires} = problemPlaces(problem, project);
  return `${problem.kind}|${problemText(problem, project).title}|${holes.map(hole).join(" ")}|${wires.map(i => wireKey(project.wires[i])).join(" ")}`;
}

function lightProblem(problem: BoardProblem) {
  if (!current) return;
  const {project} = current;
  const {holes, wires} = problemPlaces(problem, project);
  picked = undefined;
  NetHighlightState.current = {pins: [], holes, wires: wires.map(i => project.wires[i]), problem: problemKey(problem, project)};
}

// Which problem is lit (its key), if the light shows one.
export function litProblem(): string | undefined {
  return NetHighlightState.current?.problem;
}

// Lights a problem up on the board (its holes and wires), or puts the light out when it's lit.
export function toggleProblemHighlight(problem: BoardProblem) {
  if (!current) return;
  if (litProblem() === problemKey(problem, current.project)) setPicked(undefined);
  else lightProblem(problem);
  redrawCanvas();
}

// Lights `net` up on the board, or puts its light out when it's lit already.
export function toggleNetHighlight(net: Net) {
  setPicked(net === picked ? undefined : net);
  redrawCanvas();
}

// Lights up the board nets that hold these pins (a requirements report's).
export function highlightRequiredPins(pins: RequiredPin[]) {
  markRequiredPins(pins);
  redrawCanvas();
}

// The split workspace mirrors the selection within a redraw. Don't recursively redraw here.
export function markRequiredPins(pins: RequiredPin[]) {
  if (!current || !pins.length) return setPicked(undefined);
  highlightRequirements(current.project, pins, current.nets);
  picked = undefined;
}

const pinsKey = (pins: RequiredPin[]) => pins.map(requiredPinKey).sort().join(" ");

// Which required pins are lit (a key for the set), if the light shows requirements.
export function litRequiredPins(): string | undefined {
  const pins = NetHighlightState.current?.requirements;
  return pins && pinsKey(pins);
}

// Lights up these required pins' board nets, or puts the light out when it shows them already.
export function toggleRequiredPins(pins: RequiredPin[]) {
  if (litRequiredPins() === pinsKey(pins)) {
    setPicked(undefined);
    redrawCanvas();
    return;
  }
  highlightRequiredPins(pins);
}

// After a change, the lit net is the one now holding most of its pins (none if they're all gone),
// or for wires that connected no pins, most of its wires.
function followHighlight() {
  if (!current) return;
  const {project, nets} = current;
  const previous = NetHighlightState.current;
  if (previous?.problem) {
    const same = current.problems.find(problem => problemKey(problem, project) === previous.problem);
    if (same) lightProblem(same);
    else setPicked(undefined);
    return;
  }
  if (previous?.requirements) {
    picked = undefined;
    highlightRequirements(project, previous.requirements, nets);
    return;
  }
  const pins = new Set(previous?.pins ?? []);
  const wires = new Set(previous?.wires.map(wireKey) ?? []);
  const sharedWith = pins.size
    ? (net: Net) => net.pins.filter(pin => pins.has(pinKey(pin))).length
    : (net: Net) => net.wires.filter(i => wires.has(wireKey(project.wires[i]))).length;
  let best: Net | undefined;
  let bestShared = 0;
  for (const net of nets) {
    const shared = sharedWith(net);
    if (shared > bestShared) [best, bestShared] = [net, shared];
  }
  setPicked(best);
}

function refresh() {
  pendingRefresh = undefined;
  const snapshot = boardSnapshot();
  const json = JSON.stringify(snapshot);
  const newGrid = netDots !== DotState.dots;
  if (json === lastJson && !newGrid) return;
  lastJson = json;
  netDots = DotState.dots;
  const netlist = computeNets(snapshot);
  netAt = netlist.netAt;
  pinsByHole = new Map();
  for (const net of netlist.nets) {
    for (const pin of net.pins) {
      const key = hole(pin.at);
      const pins = pinsByHole.get(key);
      if (pins) pins.push({pin, net});
      else pinsByHole.set(key, [{pin, net}]);
    }
  }
  const problems = checkBoard(snapshot, netlist);
  current = {
    project: snapshot,
    nets: netlist.nets,
    problems,
    polarity: problems.flatMap(problem => problem.kind === "backwards" ? [problem.warning] : []),
  };
  if (NetHighlightState.current) {
    followHighlight();
    // The board was drawn with the net as it was before the change.
    redrawCanvas();
  } else {
    notifyEditorChanged();
  }
}

// At startup: keeps the nets in step with the board from then on.
export function trackBoardNets() {
  onRedraw(() => {
    if (pendingRefresh === undefined) pendingRefresh = window.setTimeout(refresh, REFRESH_DELAY_MS);
  });
  // Another project's pins may share the old one's names; don't carry the light over (a rename
  // keeps it).
  let openProjectId = ProjectState.current?.id;
  onProjectChange(() => {
    const changed = ProjectState.current?.id !== openProjectId;
    openProjectId = ProjectState.current?.id;
    if (!changed || !NetHighlightState.current) return;
    setPicked(undefined);
    redrawCanvas();
  });
}
