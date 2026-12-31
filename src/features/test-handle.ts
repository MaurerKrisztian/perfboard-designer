import type {BoardStyle} from "../board-render";
import {hoverReadout} from "./hover";
import {Canvas} from "../state/Canvas";
import {DotState} from "../state/DotState";
import {ProjectState} from "../state/ProjectState";
import {SelectionState} from "../state/SelectionState";
import {ToolState} from "../state/ToolState";
import {ViewState} from "../state/ViewState";
import {breadboardCount} from "../project-file/breadboard";
import {panelPlaceNamed} from "../project-file/hole-names";
import {GridPos, gridToPx, toGridPos, wireGridPos} from "../project-file/grid";
import {computeNets, pinId, pinName} from "../project-file/nets";
import {PartPins, partPins} from "../project-file/pin-positions";
import {ProjectFile, SavedBreadboard, SavedWire} from "../project-file/project-file";
import {openQuestion, QuestionKind} from "./ask-dialog";
import {editorVersion, subscribeEditor} from "./editor-events";
import {saveNow} from "./project/current-project";
import {boardSnapshot, getSaveJson} from "./project/save-project";
import {LayoutState} from "../state/LayoutState";
import {board3dHoleToScreen, board3dPartToScreen, current3dView} from "./board-3d/board-3d";
import {PartState} from "../state/PartState";
import {currentBuildGuide} from "./build-guide";
import {BuildState} from "../state/BuildState";
import {partsToPlace, placedIds, requiredNetReports, validateRequirements} from "../project-file/requirements";
import {placingRequiredPart} from "./parts-to-place";
import {SchematicState} from "../state/SchematicState";
import {WorkspaceState} from "../state/WorkspaceState";
import type {WorkspaceLayout, Workspace} from "../state/WorkspaceState";
import {symbolBounds, symbolPins} from "../project-file/schematic/schematic-symbols";
import {schematicChecks} from "../project-file/schematic/schematic-checks";
import type {SchematicPoint} from "../project-file/schematic/schematic-file";
import {itemKey} from "../project-file/schematic/schematic-edit";
import {connectionsOf} from "./schematic/schematic-document";
import {sheetToClient} from "./schematic/schematic-view";

// window.__perfboard: what the editor holds, for a person or a coding agent driving it in a
// browser, without reading pixels or digging through localStorage. On the dev server only
// (startEditor installs it). It only reads: changes go through the page, as a user's do. How to
// use it: docs/testing-with-agents.md.

export interface TestHandle {
  // The board as autosave would write it.
  project(): ProjectFile;
  // The stored project the board is, as the header shows it.
  projectName(): string | undefined;
  // Every placed part with its pins' holes.
  parts(): {ref: string; part: string; pins: {pin: number; label?: string; at: GridPos}[]}[];
  // Every net, as the Nets panel works it out: one with a single pin is an unconnected pin, one
  // with none is wires that connect no pins.
  nets(): {name?: string; pins: string[]; wires: number[]}[];
  // What's selected: a pad, a wire (by its ends), a part (by its ref), or several parts and wires.
  selection(): {kind: "pad"; at: GridPos} | {kind: "wire"; from: GridPos; to: GridPos} | {kind: "part"; ref: string}
    | {kind: "many"; parts: string[]; wires: {from: GridPos; to: GridPos}[]} | null;
  // Select more (the selection bar's toggle): clicks and taps add to the selection.
  addingToSelection(): boolean;
  // The hole under the pointer and the readout under the board.
  hover(): {at?: GridPos; text?: string};
  // The active tool: "select", "wire", "solder", "eraser", "note", "cut", "required-net", or a part
  // being placed.
  tool(): string;
  // style: "realistic", or "circuit" for the circuit view's net colours (shown unless the solder side
  // or the 3D board is). board3d: the 3D board shows, from `camera` when it's at a preset view.
  view(): {zoom: number; fit: boolean; solderSide: boolean; labels: boolean; style: BoardStyle; board3d: boolean; camera?: string};
  // Build mode (build-mode.ts): whether it's on (and the order being edited), the step showing, and
  // each step's title with its items ("R1", "E8 to F8", "Cut at H7"), a wire's piece to cut
  // ("cut 28 mm, strip 4 mm at each end", wire-lengths.ts) and whether each is ticked off.
  build(): {on: boolean; editing: boolean; step: number; steps: {title: string; copperSide: boolean; items: {key: string; name: string; length?: string; done: boolean}[]}[]};
  // The editor's question or notice on screen (src/features/ask-dialog.ts), if any.
  dialog(): {kind: QuestionKind; title: string; message?: string} | null;
  // The required connections (the Nets panel's Required connections), null without any: how they
  // compare with the board (`status`: "match", "incomplete", "mismatch" or "disabled"), the problems
  // listed above the nets, each net with its pins as the board names them and whether it's wired,
  // the parts still to place (`toPlace`, by ref, in the list's order) and the one being placed.
  requirements(): {
    status: string; problems: string[]; nets: {name?: string; pins: string[]; wired: boolean}[];
    toPlace: string[]; placing?: string;
  } | null;
  // Where to click or tap to hit hole [col, row], in page (client) pixels, mirrored as the board is
  // in the solder side view. On the 3D board, the hole on
  // the face toward the camera (a part in front of it would take the click).
  panelHoleToScreen(name: string): {x: number; y: number} | null;
  holeToScreen(col: number, row: number): {x: number; y: number};
  // Where to click or tap to hit a part's body, in page pixels: on the 3D board its model's
  // middle, on the flat board the middle of its holes (aim between a two-lead part's leads).
  partToScreen(ref: string): {x: number; y: number} | null;
  // The whole board in a few lines of text: its size, parts, wires and nets.
  describe(): string;
  // Which side shows (the header's switch: "schematic", "board" or "split", both side by side) and
  // which one is in front, taking the keys, the tool rail and the panels.
  // `building`: the layout the board's side shows, the project's board or its breadboard.
  workspace(): {layout: WorkspaceLayout; focus: Workspace; building: "board" | "breadboard"};
  // The project's schematic, null without one: each symbol (`ref`, `part`: its catalog id or chip
  // name, where it is and each pin's end, in grid steps), the wires, labels (net labels, power
  // ports, grounds), each net with its pins ("R1.2") and name, the problems the schematic panel
  // lists, the tool ("select", "wire", "symbol", "label", "no-connect", "text", "erase"), what's
  // selected ("symbol:<id>", "wire:3", "label:0"…), the symbol whose properties are open, and
  // whether its required connections say otherwise (`outOfStep`).
  schematic(): {
    symbols: {id: string; ref: string; part: string; at: SchematicPoint; rotation: number; mirror: boolean; pins: {pin: number; name?: string; at: SchematicPoint}[]}[];
    wires: {from: SchematicPoint; to: SchematicPoint}[];
    labels: {kind: string; name: string; at: SchematicPoint}[];
    nets: {name?: string; pins: string[]}[];
    problems: {level: string; message: string}[];
    tool: string; selected: string[]; editing?: string; outOfStep: boolean;
  } | null;
  // Where to click or tap to hit the schematic's point (x, y), in grid steps, in page pixels.
  schematicToScreen(x: number, y: number): {x: number; y: number};
  // Where to click or tap to hit a symbol's body (the middle of its box), in page pixels.
  symbolToScreen(ref: string): {x: number; y: number} | null;
  // Counts the editor's changes: compare two readings to tell whether anything happened.
  version(): number;
  // Waits until the editor has been quiet for `quietMs` and the UI has caught up, then writes the
  // autosave, so what the page shows and localStorage hold are both up to date.
  settled(quietMs?: number): Promise<void>;
}

declare global {
  interface Window {
    __perfboard?: TestHandle;
  }
}

const hole = (at: GridPos) => `[${at[0]},${at[1]}]`;

function nets(project: ProjectFile) {
  return computeNets(project).nets.map(net => ({...(net.name ? {name: net.name} : {}), pins: net.pins.map(pinId), wires: net.wires}));
}

function selection(): ReturnType<TestHandle["selection"]> {
  const selected = SelectionState.current;
  if (!selected) return null;
  if (selected.kind === "dot") return {kind: "pad", at: toGridPos(selected.dot)};
  if (selected.kind === "line") return {kind: "wire", from: toGridPos(selected.line.start), to: toGridPos(selected.line.end)};
  if (selected.kind === "many") {
    return {
      kind: "many",
      parts: selected.parts.map(part => part.ref),
      wires: selected.lines.map(line => ({from: toGridPos(line.start), to: toGridPos(line.end)})),
    };
  }
  return {kind: "part", ref: selected.part.ref};
}

function holeToScreen(col: number, row: number) {
  const in3d = ViewState.board3d ? board3dHoleToScreen([col, row]) : undefined;
  if (in3d) return in3d;
  const rect = Canvas.c.getBoundingClientRect();
  return {
    x: rect.left + (Canvas.margin.left + Canvas.mirrorX(gridToPx(col))) * rect.width / Canvas.drawingWidth,
    y: rect.top + (Canvas.margin.top + gridToPx(row)) * rect.height / Canvas.drawingHeight,
  };
}

function partToScreen(ref: string) {
  if (ViewState.board3d) return board3dPartToScreen(ref) ?? null;
  const part = PartState.parts.find(p => p.ref === ref);
  if (part?.kind === "advanced-component" && part.anchorDot.mount) return holeToScreen(...part.anchorDot.mount.center);
  const holes = part ? [...part.getPinPositions(), ...part.getOccupiedPositions()] : [];
  if (!holes.length) return null;
  const at = toGridPos({x: holes.reduce((sum, h) => sum + h.x, 0) / holes.length, y: holes.reduce((sum, h) => sum + h.y, 0) / holes.length});
  return holeToScreen(at[0], at[1]);
}

// "U1 NE555 Timer: 1 GND [6,4], 2 TRIG [6,5]…", its pins named as the nets name them.
function partLine({ref, kind, part, pins}: PartPins): string {
  const named = pins.map(({pin, label, at}) => `${pinName({ref, kind, pin, label, at}).slice(ref.length + 1)} ${hole(at)}`);
  return `  ${ref} ${part}: ${named.join(", ")}`;
}

function wireLine(wire: SavedWire, index: number): string {
  const via = wire.via?.length ? ` via ${wire.via.map(hole).join(" ")}` : "";
  return `  ${index}: ${wire.kind === "solder" ? "solder " : ""}${hole(wire.from)} → ${hole(wire.to)}${via}`;
}

// "half", or "3 half (AB/C, 3 rows between)": a line of letters for each row of boards.
function breadboards(board: SavedBreadboard): string {
  const {size, arrangement, gap} = board;
  if (!arrangement) return size;
  return `${breadboardCount(board)} ${size} (${arrangement.join("/")}${gap === undefined ? "" : `, ${gap} rows between`})`;
}

function describe(): string {
  const project = boardSnapshot();
  const {board} = project;
  const parts = partPins(project);
  const netList = nets(project);
  const connected = netList.filter(net => net.pins.length > 1);
  const unconnected = netList.filter(net => net.pins.length === 1).map(net => net.pins[0]);
  return [
    `"${ProjectState.current?.name ?? "(not saved)"}": ${board.panels ? "assembly" : board.type} ${board.type === "breadboard" ? `${breadboards(board)} ` : ""}${board.cols}×${board.rows}` +
      (board.type === "stripboard" ? `, ${board.strips} strips, cuts at ${board.cuts.map(hole).join(" ") || "none"}` : ""),
    ...(board.panels ?? []).map(p => `  ${p.id} ${p.name ?? ""} ${p.type} ${p.cols}×${p.rows} at [${p.x},${p.y}]` +
      (p.type === "stripboard" ? `, ${p.strips} strips, local cuts ${p.cuts.map(hole).join(" ") || "none"}` : "")),
    `Parts (${parts.length}):`,
    ...parts.map(partLine),
    `Wires (${project.wires.length}):`,
    ...project.wires.map(wireLine),
    `Nets (${connected.length}):`,
    ...connected.map(net => `  ${net.name ?? "-"}: ${net.pins.join(" ")}`),
    `Not connected: ${unconnected.join(" ") || "none"}`,
    `Notes: ${project.pads.map(pad => `${hole(pad.at)} "${pad.note}"`).join(" ") || "none"}`,
  ].join("\n");
}

function schematic(): ReturnType<TestHandle["schematic"]> {
  const current = SchematicState.current;
  if (!current) return null;
  const connections = connectionsOf(current);
  return {
    symbols: current.symbols.map(symbol => ({
      id: symbol.id, ref: symbol.ref, part: symbol.part.kind === "ic" ? symbol.part.name : symbol.part.definitionId,
      at: symbol.at, rotation: symbol.rotation, mirror: !!symbol.mirror,
      pins: symbolPins(symbol).map(({pin, name, at}) => ({pin, ...(name ? {name} : {}), at})),
    })),
    wires: current.wires.map(({from, to}) => ({from, to})),
    labels: current.labels.map(({kind, name, at}) => ({kind, name, at})),
    nets: connections.nets.filter(net => net.pins.length).map(net => ({
      ...(net.name ? {name: net.name} : {}), pins: net.pins.map(pin => `${pin.ref}.${pin.pin}`),
    })),
    problems: schematicChecks(current, PartState.parts.map(part => ({id: part.instanceId, ref: part.ref})), connections)
      .map(({level, message}) => ({level, message})),
    tool: SchematicState.tool.kind,
    selected: SchematicState.selected.map(itemKey),
    ...(SchematicState.editing ? {editing: SchematicState.editing} : {}),
    outOfStep: SchematicState.outOfStep,
  };
}

function symbolToScreen(ref: string) {
  const symbol = SchematicState.current?.symbols.find(s => s.ref === ref);
  if (!symbol) return null;
  const box = symbolBounds(symbol);
  return sheetToClient(box.x + box.w / 2, box.y + box.h / 2);
}

function settled(quietMs = 150): Promise<void> {
  return new Promise(resolve => {
    let timer = window.setTimeout(done, quietMs);
    const unsubscribe = subscribeEditor(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(done, quietMs);
    });
    function done() {
      unsubscribe();
      saveNow();
      // React shows a change in the next frame.
      requestAnimationFrame(() => resolve());
    }
  });
}

export function installTestHandle() {
  window.__perfboard = {
    project: getSaveJson,
    projectName: () => ProjectState.current?.name,
    parts: () => partPins(boardSnapshot()).map(({ref, part, pins}) => ({ref, part, pins})),
    nets: () => nets(boardSnapshot()),
    selection,
    addingToSelection: () => SelectionState.adding,
    hover: () => {
      const text = hoverReadout();
      return {
        ...(DotState.hoverDot ? {at: wireGridPos(DotState.hoverDot)} : {}),
        ...(text ? {text} : {}),
      };
    },
    tool: () => ToolState.active.kind,
    view: () => ({zoom: ViewState.zoom, fit: ViewState.fitMode, solderSide: ViewState.solderSide, labels: ViewState.showPartLabels,
      style: ViewState.boardStyle, board3d: ViewState.board3d, ...(ViewState.board3d ? {camera: current3dView()} : {})}),
    build: () => {
      const guide = currentBuildGuide();
      return {
        on: BuildState.on, editing: BuildState.editing, step: guide.step,
        steps: guide.steps.map(step => ({
          title: step.title, copperSide: step.copperSide,
          items: step.items.map(item => {
            const text = guide.texts.get(item.key);
            return {key: item.key, name: text?.name ?? item.key, ...(text?.length ? {length: text.length} : {}), done: guide.isDone(item)};
          }),
        })),
      };
    },
    dialog: () => {
      const question = openQuestion();
      return question ? {kind: question.kind, title: question.title, ...(question.message ? {message: question.message} : {})} : null;
    },
    requirements: () => {
      const project = boardSnapshot();
      if (!project.requirements) return null;
      const nets = computeNets(project).nets;
      const result = validateRequirements(project, nets);
      const toPlace = partsToPlace(project.requirements, placedIds(project));
      const placing = toPlace.find(part => part.id === placingRequiredPart())?.ref;
      return {
        status: result.status,
        problems: result.issues.filter(issue => issue.kind !== "missing-connection" && issue.kind !== "unplaced-component").map(issue => issue.message),
        nets: requiredNetReports(project, nets).map(report => ({
          ...(report.name ? {name: report.name} : {}), pins: report.pins.map(item => item.name), wired: report.wired,
        })),
        toPlace: toPlace.map(part => part.ref),
        ...(placing ? {placing} : {}),
      };
    },
    panelHoleToScreen: name => {
      const at = panelPlaceNamed(boardSnapshot().board, name);
      return at ? holeToScreen(...at) : null;
    },
    holeToScreen,
    partToScreen,
    workspace: () => ({layout: WorkspaceState.layout, focus: WorkspaceState.focus, building: LayoutState.active}),
    schematic,
    schematicToScreen: sheetToClient,
    symbolToScreen,
    describe,
    version: editorVersion,
    settled,
  };
}
