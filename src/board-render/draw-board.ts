import {panelCuts} from "../project-file/panels";
import {getIconFile} from "../parts/component-definitions";
import {GRID_PITCH_PX, GridPos} from "../project-file/grid";
import {partPins} from "../project-file/pin-positions";
import {ProjectFile, SavedBoard} from "../project-file/project-file";
import {layoutProjectWires} from "../project-file/wire-crossings";
import {BoardView, isHovered, isSelected, PLAIN_VIEW, soleSelected} from "./board-view";
import {boardLookFor} from "./board-looks";
import {inkLook} from "./board-looks/ink-look";
import {farWirePainter, INK_LABEL_SIZE, INK_REF_SIZE, inkPainter, inkProject, isInk} from "./ink";
import {drawHoleLabels} from "./layers/hole-labels";
import {drawHoleMarks, drawHoleRings, drawHoles, stampHoles} from "./layers/holes";
import {drawNetDots, paintCircuitBoard} from "./layers/circuit-view";
import {netColoring} from "./net-colors";
import {drawNetHighlight} from "./layers/net-highlight";
import {drawPartLabels, LabelArea} from "./layers/part-labels";
import {drawOffBoardPoints, drawOffBoardSpace} from "./layers/off-board";
import {offBoardRefs} from "../project-file/off-board";
import {boardOverhang} from "./board-overhang";
import {drawRatsnest} from "./layers/ratsnest";
import {drawJunctions, drawLeads, drawSolderPath, drawSolderPathGlow, drawSolderPaths, drawWireHandles, drawWires, drawWiresFromBelow, drawWiresThroughParts} from "./layers/wires";
import {isLead, wireFittings} from "../project-file/wire-fittings";
import {isSolderPath} from "../project-file/wire-path";
import {drawCutMarks, drawPadJoints, drawSolderJoints, drawSolderRefs, solderJoints} from "./layers/solder-side";
import {gridToPx} from "../project-file/grid";
import {Painter} from "./painter/painter";
import {buildWires, drawBuildMarks, drawBuildPart, drawBuildRest, drawBuildWire} from "./layers/build-marks";
import {artistFor, boardParts, onCopperSide} from "./artists";
import {chipBody, isBoard} from "./artists/ic-package/chip-body";
import {PAD_RADIUS, SELECTION_COLOR} from "./palette";
import {BoardPart, PartLook} from "./artists/part-artist";

// A whole board, drawn from its project file: the one place that knows what goes on top of what.

// The hole grid in drawing px. The physical outline extends beyond it by boardMarginPx().
export function boardSizePx(board: SavedBoard): {width: number; height: number} {
  return {width: board.cols * GRID_PITCH_PX, height: board.rows * GRID_PITCH_PX};
}

// Show the female headers alone until a removable module is plugged in. Keep the
// original footprint in the project so its pins and the solder-side joints still line up.
function emptyHeaders(project: ProjectFile, build: BoardView["build"]) {
  const sockets = build?.sockets;
  if (!sockets?.length) return;
  const refs = new Set([...project.placedIcs, ...project.placedAdvancedComponents]
    .filter(part => part.mounting === "removable" && sockets.includes(part.ref)).map(part => part.ref));
  if (!refs.size) return;
  return new Map(partPins(project).filter(part => refs.has(part.ref)).map(part => [part.ref, part.pins]));
}

function drawHeaders(painter: Painter, headers: ReturnType<typeof emptyHeaders>) {
  if (!headers) return;
  const size = GRID_PITCH_PX;
  for (const pins of headers.values()) {
    for (const {at} of pins) {
      const x = gridToPx(at[0]), y = gridToPx(at[1]);
      if (painter.image(getIconFile({id: "female-header"}), x - size / 2, y - size / 2, size, size)) continue;
      painter.rect(x - size / 2, y - size / 2, size, size, {fill: "#1f1f26"});
      painter.rect(x - 6, y - 6, 12, 12, {fill: "#111", stroke: {paint: "#e8d296", width: 2}});
    }
  }
}

// How strongly a see-through part's body shows, and the edge round it.
const GLASS_OPACITY = 0.22;
const GLASS_EDGE = {paint: "rgba(203,213,225,0.75)", width: 1.5, dash: [7, 5]};
// While the pointer is where a click would pick it up.
const GLASS_EDGE_LIT = {paint: "#f1f5f9", width: 3};

// Which parts are see-through (view.seeThrough): those above the board, not on its copper side.
function glassParts(view: BoardView): (part: BoardPart) => boolean {
  const refs = new Set(view.seeThrough);
  return part => refs.has(part.entry.ref) && !onCopperSide(part);
}

// The see-through parts of a layer, over its solid ones: each faded as one piece, so what's under it
// shows, with its edge drawn round it. Their pins are marked later, as every part's are.
function drawGlass(painter: Painter, parts: BoardPart[], view: BoardView, draw: (part: BoardPart) => void) {
  if (!parts.length) return;
  painter.group({opacity: GLASS_OPACITY, isolate: true}, () => parts.forEach(draw));
  for (const part of parts) {
    const item = {kind: "part", ref: part.entry.ref} as const;
    const edge = isSelected(view, item) ? {paint: SELECTION_COLOR, width: 3} : isHovered(view, item) ? GLASS_EDGE_LIT : GLASS_EDGE;
    artistFor(part).drawOutline?.(painter, part.entry, edge);
  }
}

export function drawBoard(painter: Painter, project: ProjectFile, view: BoardView = PLAIN_VIEW) {
  if (isInk(project, view)) drawBoardIn(inkPainter(painter), inkProject(project), view, true);
  else drawBoardIn(painter, project, view, false);
}

// Paint just the substrates in local coordinates. Parts, wires and overlays
// stay on the common grid, including a jumper that crosses a gap.
function substrates(painter: Painter, board: SavedBoard, ink: boolean, below: boolean, zoom?: number) {
  function surface(b: SavedBoard) {
    const {width, height} = boardSizePx(b);
    const look = ink ? inkLook(b) : boardLookFor(b, below);
    look.paintBoard(painter, b, width, height, zoom);
    if (below) stampHoles(painter, b, look);
  }
  if (!board.panels) return surface(board);
  for (const p of board.panels) {
    painter.group({translate: [p.x * GRID_PITCH_PX, p.y * GRID_PITCH_PX]}, () => surface(p));
  }
}

function drawBoardIn(painter: Painter, project: ProjectFile, view: BoardView, ink: boolean) {
  // A breadboard has no solder side: it's never turned over.
  if (view.solderSide && project.board.type !== "breadboard") {
    drawSolderSide(painter, project, view, ink);
    return;
  }
  if (view.style === "circuit") {
    drawCircuitBoard(painter, project, view);
    return;
  }
  const {width, height} = boardSizePx(project.board);
  const look = ink ? inkLook(project.board) : boardLookFor(project.board);
  const parts = boardParts(project);
  const wireLayout = layoutProjectWires(project);
  const {onBoard, leads, fittings} = wiresByPlace(project);
  const headers = emptyHeaders(project, view.build);
  const isGlass = glassParts(view);
  const lookOf = (part: BoardPart): PartLook => ({
    selected: isSelected(view, {kind: "part", ref: part.entry.ref}),
    showRef: view.partLabels,
    ...(isGlass(part) ? {glass: true} : {}),
    ...(view.build?.sockets?.includes(part.entry.ref) ? {socket: true} : {}),
  });
  const drawLayer = (layer: "under-board" | "over-wires") => {
    const solid = parts.filter(part => artistFor(part).layer === layer && !onCopperSide(part) && !headers?.has(part.entry.ref) && !isGlass(part));
    // Every shadow first, so none falls on a part beside it. Paper has none: they'd print as grey dots.
    if (!ink) for (const part of solid) artistFor(part).drawShadow?.(painter, part.entry);
    for (const part of solid) artistFor(part).draw(painter, part.entry, lookOf(part));
    drawGlass(painter, parts.filter(part => artistFor(part).layer === layer && isGlass(part)), view, part => artistFor(part).draw(painter, part.entry, lookOf(part)));
  };
  // Parts on the copper side: picked out (selected) or not.
  const copperParts = (picked: boolean) => parts.filter(part => onCopperSide(part) && isSelected(view, {kind: "part", ref: part.entry.ref}) === picked);

  // 0. The space round the board for parts off it, where the editor shows it.
  if (view.offBoardSpace) drawOffBoardSpace(painter, project.board);
  // 1. The bare board, with a stripboard's strips and cuts, and what's printed round its edge.
  substrates(painter, project.board, ink, false, view.zoom);
  if (view.offBoardSpace) drawOffBoardPoints(painter, project.board);
  // A breadboard prints its own, on its plastic.
  if (view.holeLabels && project.board.type !== "breadboard") drawHoleLabels(painter, project.board, width, height, "top", !view.zoom);
  // 2. Chips, lying flat under the holes.
  drawLayer("under-board");
  // 3. Holes, except those a chip's body covers.
  drawHoles(painter, project, look, holesUnderChips(project, view), view);
  for (const part of parts) if (!isGlass(part) && !headers?.has(part.entry.ref) && !lookOf(part).socket) artistFor(part).drawOverHoles?.(painter, part.entry);
  // 3b. Solder paths, on the copper side but shown through the board: they join what they cover.
  drawSolderPaths(painter, project.wires, view);
  // 4. Jumper wires, each with dark edges where it goes over something it doesn't join. Those on
  // the solder side are under the board's other face: faded, unless selected or hovered, and so are
  // the surface-mount parts there (but a selected one).
  const isPicked = (index: number) => isSelected(view, {kind: "wire", index}) || isHovered(view, {kind: "wire", index});
  const farParts = copperParts(false);
  if (farParts.length) painter.group({opacity: GHOST_BOTTOM_WIRES, isolate: true}, () => {
    for (const part of farParts) artistFor(part).draw(painter, part.entry, lookOf(part));
  });
  painter.group({opacity: GHOST_BOTTOM_WIRES}, () => {
    if (!ink) drawWires(painter, project.wires, wireLayout.hops, PLAIN_VIEW, "bottom", index => onBoard(index) && !isPicked(index));
  });
  if (ink) drawWires(farWirePainter(painter), project.wires, wireLayout.hops, PLAIN_VIEW, "bottom", index => onBoard(index) && !isPicked(index));
  for (const part of copperParts(true)) artistFor(part).draw(painter, part.entry, lookOf(part));
  drawWires(painter, project.wires, wireLayout.hops, view, "bottom", index => onBoard(index) && isPicked(index));
  drawWires(painter, project.wires, wireLayout.hops, view, "top", onBoard);
  // 4b. Solder dots where three or more things are joined, under a part's body: with the wires.
  const junctions = junctionsUnderParts(parts, wireLayout.junctions);
  drawJunctions(painter, junctions.under);
  // 5. Every other part, standing above the wires; the wires and those dots show through, faded.
  drawLayer("over-wires");
  drawWiresThroughParts(painter, project.wires, wireLayout.hops, view, junctions.under, undefined, onBoard);
  // 5b. Each part's pins, so a pin under a body still shows (under the labels, which stay readable).
  drawHeaders(painter, headers);
  for (const part of parts) if (!headers?.has(part.entry.ref)) artistFor(part).drawPinMarks?.(painter, part.entry, lookOf(part));
  // 6. The other solder dots, over component leads too.
  drawJunctions(painter, junctions.over);
  // 6b. Leads to parts off the board, hanging over the board and its parts, each end soldered or
  // fastened to a connector: into a screw terminal, a plug on a header (wire-fittings.ts).
  if (leads.size) drawLeads(painter, project.wires, fittings, index => leads.has(index), view);
  // 7. Refs and values.
  if (view.partLabels) drawPartLabels(painter, parts, width, height, offBoardLabels(project, view), ink ? INK_LABEL_SIZE : undefined);
  // 8. What goes over everything: a chip's pin numbers.
  for (const part of parts) artistFor(part).drawOverlay?.(painter, part.entry, lookOf(part));
  for (const part of parts) if (isGlass(part)) artistFor(part).drawGlassText?.(painter, part.entry, lookOf(part));
  // 9. The ratsnest, then a net lit up, then what a build guide's step still has to do.
  if (view.ratsnest?.length) drawRatsnest(painter, view.ratsnest);
  if (view.highlight) drawNetHighlight(painter, view.highlight);
  if (view.build) drawBuildMarks(painter, project, view.build);
}

// Parts and wires show through the board from the solder side this faintly, for bearings; the
// wires a little more, since they tell which joints belong together.
const GHOST_PARTS = 0.18;
const GHOST_WIRES = 0.4;
// The solder side's wires in the top view: under the board, so faint.
const GHOST_BOTTOM_WIRES = 0.35;

// The board from below, for soldering: mirrored left to right, copper side up (a stripboard's
// strips and cuts and the solder paths at full strength), the component side faded behind it,
// every joint marked and each chip's pin 1 boxed. A wire stops short of each joint it only passes
// over, so it's plain which joints it's soldered into. What's selected or pointed at is marked, a wire
// on top of the board shown at full strength then, and a part behind the board by its outline and a
// ring round each of its joints. A lit net (`highlight`) is lit from below too, where its joints are,
// and the ratsnest runs from joint to joint. During a build guide's step (`build`), the joints it
// still has to solder are rings round bare pads rather than solder.
function drawSolderSide(painter: Painter, project: ProjectFile, view: BoardView, ink: boolean) {
  const {holeLabels, highlight, build, ratsnest} = view;
  const {width, height} = boardSizePx(project.board);
  const parts = boardParts(project);
  const headers = emptyHeaders(project, build);
  const plainLook: PartLook = {selected: false, showRef: false};
  const drawLayer = (layer: "under-board" | "over-wires") => {
    for (const part of parts) {
      const artist = artistFor(part);
      if (artist.layer === layer && !onCopperSide(part) && !headers?.has(part.entry.ref)) artist.draw(painter, part.entry, plainLook);
    }
  };
  const copperParts = parts.filter(onCopperSide);

  const {hops} = layoutProjectWires(project);
  const joints = solderJoints(project);
  const isPicked = (index: number) => isSelected(view, {kind: "wire", index}) || isHovered(view, {kind: "wire", index});
  const isPartSelected = (part: BoardPart) => isSelected(view, {kind: "part", ref: part.entry.ref});
  const selectedBehind = parts.filter(part => !onCopperSide(part) && isPartSelected(part));

  painter.group({flipX: width}, () => {
    substrates(painter, project.board, ink, true);
    painter.group({opacity: GHOST_PARTS, isolate: true}, () => drawLayer("under-board"));
    if (ink) drawWiresFromBelow(farWirePainter(painter), project.wires, hops, joints, "top");
    else painter.group({opacity: GHOST_WIRES}, () => drawWiresFromBelow(painter, project.wires, hops, joints, "top", PLAIN_VIEW, index => !isPicked(index)));
    painter.group({opacity: GHOST_PARTS, isolate: true}, () => {
      drawLayer("over-wires");
      drawHeaders(painter, headers);
    });
    for (const part of selectedBehind) artistFor(part).drawOutline?.(painter, part.entry, {paint: SELECTION_COLOR, width: 3});
    if (!ink) drawWiresFromBelow(painter, project.wires, hops, joints, "top", view, isPicked);
    // A build guide's step: its solder paths still to run are shown where they go, not as solder.
    const todo = buildWires(build);
    project.wires.forEach((wire, index) => {
      if (!isSolderPath(wire) || todo.has(index)) return;
      drawSolderPathGlow(painter, wire, view, index);
      drawSolderPath(painter, wire);
    });
    // The parts on this face, at full strength, on the solder under their ends; a step's
    // still to put on outlined.
    drawPadJoints(painter, project, build);
    for (const part of copperParts) artistFor(part).draw(painter, part.entry, {...plainLook, selected: isPartSelected(part), fromBelow: true});
    const partFocus = build?.focus?.kind === "part" ? build.focus.ref : undefined;
    const todoParts = copperParts.filter(part => build?.todo.some(item => item.kind === "part" && item.ref === part.entry.ref));
    drawBuildRest(painter, !!build?.focus, () => {
      for (const part of todoParts) if (part.entry.ref !== partFocus) drawBuildPart(painter, part);
    });
    for (const part of todoParts) if (part.entry.ref === partFocus) drawBuildPart(painter, part, true);
    // The wires on this face, over the solder paths, at full strength.
    drawWiresFromBelow(painter, project.wires, hops, joints, "bottom", view);
    const focus = build?.focus?.kind === "wire" ? build.focus.index : undefined;
    drawBuildRest(painter, !!build?.focus, () => {
      for (const index of todo) if (index !== focus && project.wires[index]) drawBuildWire(painter, project.wires[index]);
    });
    if (focus !== undefined && project.wires[focus]) drawBuildWire(painter, project.wires[focus], true);
  });
  // Outside the mirrored group, so the print reads the right way round.
  if (holeLabels) drawHoleLabels(painter, project.board, width, height, "bottom", !view.zoom);
  if (project.board.type === "stripboard" || project.board.panels) drawCutMarks(painter, panelCuts(project.board), width);
  drawSolderJoints(painter, project, width, build);
  drawSolderRefs(painter, project, width, ink ? INK_REF_SIZE : undefined);
  // The editor's marks, over the joints.
  const sole = soleSelected(view);
  const handled = sole?.kind === "wire" ? project.wires[sole.index] : undefined;
  const refs = new Set(selectedBehind.map(part => part.entry.ref));
  painter.group({flipX: width}, () => {
    for (const {ref, pins} of refs.size ? partPins(project) : []) {
      if (!refs.has(ref)) continue;
      for (const {at} of pins) painter.circle(gridToPx(at[0]), gridToPx(at[1]), PAD_RADIUS + 6, {stroke: {paint: SELECTION_COLOR, width: 3}});
    }
    if (handled) drawWireHandles(painter, handled);
    drawHoleRings(painter, view, project.board);
    if (ratsnest?.length) drawRatsnest(painter, ratsnest);
    if (highlight) drawNetHighlight(painter, highlight);
  });
}

// The circuit view's jumpers on the solder side: fainter than the rest, as in the realistic view.
const CIRCUIT_BOTTOM_WIRES = 0.55;

// The circuit view (view.style "circuit"), for checking what's connected: a flat board with every net
// in a colour of its own (net-colors.ts) on the strips, solder paths and jumpers that carry it and on
// each hole it reaches, and the parts as schematic symbols or boxes (each artist's drawSymbol), their
// leads in their pins' nets' colours. Stacked as the realistic board is, so what a click finds is on
// top: chips under the wires, every other part over them, the wires showing through it. Labels,
// notes, selection, hover and a lit net show as they do there.
function drawCircuitBoard(painter: Painter, project: ProjectFile, view: BoardView) {
  const {width, height} = boardSizePx(project.board);
  const parts = boardParts(project);
  const coloring = netColoring(project);
  const {hops} = layoutProjectWires(project);
  // Jumpers in their nets' colours, not their own.
  const wires = project.wires.map((wire, index) => ({...wire, color: coloring.wireColors[index]}));
  const headers = emptyHeaders(project, view.build);
  const isGlass = glassParts(view);
  const lookOf = (part: BoardPart): PartLook => ({
    selected: isSelected(view, {kind: "part", ref: part.entry.ref}),
    showRef: view.partLabels,
    ...(isGlass(part) ? {glass: true} : {}),
    ...(view.build?.sockets?.includes(part.entry.ref) ? {socket: true} : {}),
    usSymbols: view.usSymbols,
    pinsMarked: true,
    pinColor: pin => coloring.pinColor(part.entry.ref, pin),
  });
  const drawLayer = (layer: "under-board" | "over-wires") => {
    for (const part of parts) {
      const artist = artistFor(part);
      if (artist.layer === layer && !onCopperSide(part) && !headers?.has(part.entry.ref) && !isGlass(part)) artist.drawSymbol(painter, part.entry, lookOf(part));
    }
    drawGlass(painter, parts.filter(part => artistFor(part).layer === layer && isGlass(part)), view, part => artistFor(part).drawSymbol(painter, part.entry, lookOf(part)));
  };
  const copperParts = (picked: boolean) => parts.filter(part => onCopperSide(part) && isSelected(view, {kind: "part", ref: part.entry.ref}) === picked);
  const isPicked = (index: number) => isSelected(view, {kind: "wire", index}) || isHovered(view, {kind: "wire", index});
  const {onBoard, leads, fittings} = wiresByPlace(project);

  // 1. The board, its strips tinted with the nets they carry, its holes, what's printed round it.
  if (view.offBoardSpace) drawOffBoardSpace(painter, project.board);
  paintCircuitBoard(painter, project, coloring, width, height, view.zoom);
  if (view.offBoardSpace) drawOffBoardPoints(painter, project.board);
  if (view.holeLabels && project.board.type !== "breadboard") drawHoleLabels(painter, project.board, width, height, "circuit", !view.zoom);
  // 2. Chips' boxes, flat under the wires.
  drawLayer("under-board");
  // 3. Solder paths, then jumpers, those on the solder side fainter unless selected or hovered, with
  // the surface-mount parts there (but a selected one).
  drawSolderPaths(painter, project.wires, view, undefined, coloring.wireColors);
  painter.group({opacity: CIRCUIT_BOTTOM_WIRES}, () => {
    for (const part of copperParts(false)) artistFor(part).drawSymbol(painter, part.entry, lookOf(part));
    drawWires(painter, wires, hops, PLAIN_VIEW, "bottom", index => onBoard(index) && !isPicked(index));
  });
  for (const part of copperParts(true)) artistFor(part).drawSymbol(painter, part.entry, lookOf(part));
  drawWires(painter, wires, hops, view, "bottom", index => onBoard(index) && isPicked(index));
  drawWires(painter, wires, hops, view, "top", onBoard);
  // 4. Every other part, over the wires, which show through it faded.
  drawLayer("over-wires");
  drawWiresThroughParts(painter, wires, hops, view, [], coloring.wireColors, onBoard);
  // 5. Every hole a net reaches, in its colour; a pin joined to nothing hollow.
  drawHeaders(painter, headers);
  drawNetDots(painter, coloring);
  // 5b. Leads to parts off the board, over everything, in their nets' colours.
  if (leads.size) drawLeads(painter, wires, fittings, index => leads.has(index), view);
  // 6. The selected and hovered holes' rings, and notes.
  drawHoleMarks(painter, project, view);
  // 7. Refs and values, then a chip's pin names, then the ratsnest and a lit net, as on the
  // realistic board.
  if (view.partLabels) drawPartLabels(painter, parts, width, height, offBoardLabels(project, view));
  for (const part of parts) artistFor(part).drawOverlay?.(painter, part.entry, lookOf(part));
  for (const part of parts) if (isGlass(part)) artistFor(part).drawGlassText?.(painter, part.entry, lookOf(part));
  if (view.ratsnest?.length) drawRatsnest(painter, view.ratsnest);
  if (view.highlight) drawNetHighlight(painter, view.highlight);
  if (view.build) drawBuildMarks(painter, project, view.build);
}

// The wires lying on the board (`onBoard`), and the leads hanging over it to parts off it, with
// what each lead's ends are fastened to (wire-fittings.ts).
function wiresByPlace(project: ProjectFile) {
  const leads = new Set(project.wires.flatMap((wire, index) => isLead(wire, project.board) ? [index] : []));
  return {leads, onBoard: (index: number) => !leads.has(index), fittings: leads.size ? wireFittings(project) : []};
}

// The parts off the board, whose labels go anywhere in the picture round the board (as far as
// boardOverhang reaches) rather than on the board.
function offBoardLabels(project: ProjectFile, view: BoardView): {refs: Set<string>; area: LabelArea} | undefined {
  const refs = offBoardRefs(project);
  if (!refs.size) return undefined;
  const {width, height} = boardSizePx(project.board);
  const overhang = boardOverhang(project, view);
  return {refs, area: {left: -overhang.left, top: -overhang.top, right: width + overhang.right, bottom: height + overhang.bottom}};
}

// The junctions a part's body stands over (`under`), and the rest.
function junctionsUnderParts(parts: BoardPart[], junctions: GridPos[]): {under: GridPos[]; over: GridPos[]} {
  if (!junctions.length) return {under: [], over: []};
  const covers = parts.flatMap(part => {
    const artist = artistFor(part);
    return artist.layer === "over-wires" && artist.covers ? [artist.covers(part.entry)] : [];
  });
  const under: GridPos[] = [], over: GridPos[] = [];
  for (const at of junctions) {
    const point = {x: gridToPx(at[0]), y: gridToPx(at[1])};
    (covers.some(covered => covered(point)) ? under : over).push(at);
  }
  return {under, over};
}

// Holes under a chip's body (a see-through one hides none) that aren't its pins, by "col,row": those
// between its rows of pins, and those a dev board reaches over past the end its USB socket is at, but for
// one a pin or a wire's end is in, which is still wired from there.
function holesUnderChips(project: ProjectFile, view: BoardView): Set<string> {
  const hidden = new Set<string>();
  const parts = partPins(project);
  for (const part of parts) {
    if (part.kind === "ic" && !view.seeThrough?.includes(part.ref)) for (const [col, row] of part.coveredHoles) hidden.add(`${col},${row}`);
  }
  const boards = project.placedIcs.filter(chip => isBoard(chip) && !view.seeThrough?.includes(chip.ref) && !view.build?.sockets?.includes(chip.ref));
  if (!boards.length) return hidden;
  const taken = new Set([
    ...parts.flatMap(part => part.pins.map(pin => pin.at)),
    ...project.wires.flatMap(wire => [wire.from, wire.to]),
  ].map(([col, row]) => `${col},${row}`));
  for (const chip of boards) {
    const {x, y, w, h} = chipBody(chip);
    const first = (from: number) => Math.ceil((from + PAD_RADIUS - gridToPx(0)) / GRID_PITCH_PX);
    const last = (to: number) => Math.floor((to - PAD_RADIUS - gridToPx(0)) / GRID_PITCH_PX);
    for (let col = first(x); col <= last(x + w); col++) {
      for (let row = first(y); row <= last(y + h); row++) if (!taken.has(`${col},${row}`)) hidden.add(`${col},${row}`);
    }
  }
  return hidden;
}
