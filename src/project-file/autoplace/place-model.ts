import {panelGrid} from "../panels";
import type {GridPos} from "../grid";
import type {ProjectFile, SavedBreadboard} from "../project-file";
import {computeNets} from "../nets";
import {partPins, type PartPins} from "../pin-positions";
import {isOnBoard, offBoardSpace} from "../off-board";
import {isBottomWire, isSolderPath, solderPathHoles, wireLegs, holesAlong} from "../wire-path";
import {alignedRequirements, partsToPlace, placedIds, requiredPinKey, type CircuitRequirements, type RequiredComponent} from "../requirements";
import {planForLayout} from "../part-plans";
import {requiredPartRefPrefix} from "../part-plans";
import {breadboardAt, breadboardBlocks, breadboardHole, breadboardShape, breadboardSpan, breadboardStrips} from "../breadboard";
import {railSide, MINUS, PLUS, type RailLevel} from "../rails";
import {getComponentDefinition} from "../../parts/component-definitions";
import {plannedDefinitionFor} from "../../parts/custom-parts";
import type {GridBox} from "../../parts/part-geometry";
import {partKind, type PartKindInfo} from "./part-shapes";

// The board as the auto-placer sees it, worked out once per run from the project file: a grid of
// holes and what's in each already (parts' pins and bodies, wires, cuts, where a breadboard has no
// hole), which strip of copper each hole is on, the parts still to place with every way each can lie
// (part-shapes.ts), and the nets their pins are on, from the requirements as the checks read them.
// The placer (placer.ts) only moves the parts to place about on it: nothing already on the board
// moves.

// Who a hole's or a pin's copper belongs to: each required net, each pin required unused, each pin
// no requirement names, and what else is wired already, all apart. Two owners may never share a
// strip's copper (on a stripboard, only with a hole between them to cut it).
export interface PlaceNet {
  owner: number;
  id: string;
  name?: string;
  // The side of the supply it is, when it's a rail: a breadboard's rails carry it.
  supply?: RailLevel;
  // What's on the board already: each thing's hole and its island (things the board joins already,
  // one node of the net), by number.
  fixed: {hole: number; island: number}[];
  // The pins of the parts to place on it, by part and pin number.
  pins: {part: number; pin: number}[];
}

export interface MovablePart {
  id: string;
  ref: string;
  info: PartKindInfo;
  // Its shapes' geometry, the same for every part that lies the same ways (resistors of one
  // spacing): where one finds no room, so does another.
  shape: string;
  // The owner of each pin, by pin number.
  owner: Map<number, number>;
  // The nets (indexes into PlaceModel.nets) it has a pin on, once each.
  nets: number[];
  // Free holes kept round its body, with each spacing.
  chip: boolean;
  // Which of several breadboards it's to go on (an index into them, -1: one there isn't).
  block?: number;
}

// One of a breadboard's rails: its row, its sign, where its holes are, and the half of a board it
// runs beside.
export interface ModelRail {
  row: number;
  sign: "+" | "-";
  left: number;
  right: number;
  half: number;
}

export interface PlaceModel {
  panelAt?: Uint8Array;
  cols: number;
  rows: number;
  n: number;
  type: "perfboard" | "stripboard" | "breadboard";
  // Holes of space the board keeps round it for parts off it (0: none), where a part that finds no
  // room on the board may go.
  space: number;
  // A stripboard's strips run along rows ("horizontal") or columns.
  horizontal: boolean;
  // A stripboard whose strips may be cut to keep nets apart.
  cuttable: boolean;
  // What may not go in each hole: a new pin (or pad), or a new body on the component side or the
  // copper side.
  blockedPin: Uint8Array;
  blockedTop: Uint8Array;
  blockedBottom: Uint8Array;
  // The bodies already on the board, by face, with the free holes each keeps round it ("normal"
  // spacing keeps one round a chip).
  fixedBoxes: {box: GridBox; bottom: boolean; chip: boolean}[];
  // The strip each hole's copper is (a stripboard's run between cuts, a breadboard's strip of five),
  // -1 for none; where along it the hole is; and each strip's holes in order.
  group: Int32Array;
  along: Int32Array;
  groupHoles: number[][];
  // The owner of what's in each hole already (a pin, a wire's end, a solder path), -1 for nothing.
  fixedOwner: Int32Array;
  // Copper between existing contacts must stay intact. Only its owner can use it (-2: mixed).
  protectedCopper: Int32Array;
  netIndex: Map<number, number>;
  // A breadboard's terminal strips' holes taken already, by strip.
  groupUsed: Int32Array;
  owners: number;
  nets: PlaceNet[];
  parts: MovablePart[];
  // The required parts it can't place at all (nothing to place, or a part this catalog doesn't know).
  unknown: RequiredComponent[];
  rails: ModelRail[];
  // A breadboard's strips by the half of a board they're in: two halves to a board, its upper one
  // first, the boards in order.
  groupHalf: Int32Array;
  // Several breadboards, in the order of their letters.
  blocks?: ModelBlocks;
  // Decoupling capacitors and the chip each sits beside: the capacitor's pin on each supply rail and
  // the chip's pins on it (on the board already, or a part to place), as the holes or pins to bring
  // together.
  decoupling: Decoupling[];
}

export interface Decoupling {
  part: number;
  ties: {pin: number; to: {part: number; pin: number}[] | {hole: number}[]}[];
}

// Where several breadboards stand: each in a place among them, `cols` wide and `rows` deep with the gap
// below it.
export interface ModelBlocks {
  cols: number;
  rows: number;
  // The board in each place, along each row of them in turn (-1: none), and how many places a row has.
  at: Int32Array;
  across: number;
  // Each board's middle, and how far its edges are from there.
  middles: [number, number][];
  reach: [number, number];
  // How many boards are crossed to join those of each set of them (bit i: board i), at the least.
  crossed: number[];
}

// `ids`: only these parts, `boards`: the breadboard some are to go on (AutoplaceRequest).
export function preparePlacement(
  project: ProjectFile, options: {cuts: boolean}, ids?: readonly string[], boards?: Readonly<Record<string, string>>,
): PlaceModel {
  const {board} = project;
  const {cols, rows} = board;
  const n = cols * rows;
  const at = (c: number, r: number) => isOnBoard(board, [c, r]) ? r * cols + c : -1;
  const breadboard = board.type === "breadboard";
  const stripboard = board.type === "stripboard";
  const horizontal = board.type === "stripboard" && board.strips === "horizontal";

  const grid = board.panels && panelGrid(board.panels, cols, rows);
  const blockedPin = new Uint8Array(n), blockedTop = new Uint8Array(n), blockedBottom = new Uint8Array(n);
  const fixedOwner = new Int32Array(n).fill(-1);

  // Where nothing may go: a stripboard's cuts, a breadboard's places with no hole and its rails (the
  // autorouter brings the supply to them with jumpers).
  if (grid) {
    for (let i = 0; i < n; i++) if (!grid.boardAt[i]) blockedPin[i] = 1;
    for (const h of grid.cuts) blockedPin[h] = 1;
  }
  if (board.type === "stripboard") for (const [c, r] of board.cuts) if (at(c, r) >= 0) blockedPin[at(c, r)] = 1;
  if (board.type === "breadboard") {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hole = breadboardHole(board, [c, r]);
        if (!hole || hole.kind === "rail") blockedPin[r * cols + c] = 1;
      }
    }
  }

  // Owners: the required nets (as the checks take them: a two-lead part on the board whose leads are
  // alike, the way round the board has it), then each pin required unused, then each pin no
  // requirement names, then whatever's wired already joining none of them.
  const entries = [...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents];
  const idOf = new Map(entries.map(entry => [entry.ref, entry.instanceId ?? entry.ref]));
  const aligned = alignedRequirements(project, computeNets(project).nets) as CircuitRequirements | undefined;
  const requirements = project.requirements;
  const ownerOfKey = new Map<string, number>();
  let owners = 0;
  const required = aligned?.nets ?? [];
  for (const net of required) {
    const owner = owners++;
    for (const pin of net.pins) if (!ownerOfKey.has(requiredPinKey(pin))) ownerOfKey.set(requiredPinKey(pin), owner);
  }
  const netCount = owners;
  for (const pin of aligned?.unused ?? []) {
    if (!ownerOfKey.has(requiredPinKey(pin))) ownerOfKey.set(requiredPinKey(pin), owners++);
  }
  const ownerOf = (componentId: string, pin: number) => {
    const key = requiredPinKey({componentId, pin});
    let owner = ownerOfKey.get(key);
    if (owner === undefined) {
      owner = owners++;
      ownerOfKey.set(key, owner);
    }
    return owner;
  };

  // What's on the board already: its parts' pins and bodies.
  const placed = partPins(project);
  const fixedBoxes: PlaceModel["fixedBoxes"] = [];
  // A hole under a part's body: no pin may go in it, nor another body on the same face.
  const cover = (h: number, bottom: boolean) => {
    if (h < 0) return;
    blockedPin[h] = 1;
    if (bottom) blockedBottom[h] = 1;
    else blockedTop[h] = 1;
  };
  for (const part of placed) {
    const id = idOf.get(part.ref) ?? part.ref;
    const bottom = part.side === "bottom";
    for (const pin of part.pins) {
      const h = at(pin.at[0], pin.at[1]);
      if (h < 0) continue;
      // A pin through the board is on both faces, a surface-mount part's pad on the copper side.
      cover(h, true);
      if (!bottom) blockedTop[h] = 1;
      fixedOwner[h] = ownerOf(id, pin.pin);
    }
    const body = fixedBody(part, project);
    if (body) {
      fixedBoxes.push({box: body, bottom: bottom || !!part.bottomHeader, chip: part.pins.length >= 6});
      for (let r = Math.ceil(body.top + 0.05); r <= Math.floor(body.bottom - 0.05); r++) {
        for (let c = Math.ceil(body.left + 0.05); c <= Math.floor(body.right - 0.05); c++) cover(at(c, r), bottom);
      }
    }
    for (const [c, r] of part.coveredHoles) {
      cover(at(c, r), bottom);
      // Mounting hardware (a spacer: no pins, `mountingHole`) fills its holes on both faces, its
      // stud through the board and its nut below, as the autorouter's `hardware` has it.
      if (part.mountingHole && at(c, r) >= 0) cover(at(c, r), !bottom);
    }
  }

  // Its wires: nothing new goes in a hole a wire ends in or runs over, on the face it's on. What a
  // wire joins belongs to the owner of the pins it joins (by the wires alone, the strips apart), or
  // else to an owner of its own.
  const byWires = computeNets({...project, board: {type: "perfboard", cols, rows, ...(board.offBoardSpace ? {offBoardSpace: board.offBoardSpace} : {})}});
  const wireOwner = new Map<number, number>();
  const islandOf = new Map<number, number>();
  byWires.nets.forEach((net, island) => {
    const named = new Set(net.pins.map(pin => ownerOf(idOf.get(pin.ref) ?? pin.ref, pin.pin)));
    const owner = named.size === 1 ? [...named][0] : owners++;
    for (const wire of net.wires) wireOwner.set(wire, owner);
    for (const hole of net.holes) {
      const h = at(hole[0], hole[1]);
      if (h >= 0) islandOf.set(h, island);
    }
  });
  project.wires.forEach((wire, i) => {
    const owner = wireOwner.get(i) ?? owners++;
    const bottom = isBottomWire(wire) || isSolderPath(wire);
    const mark = (c: number, r: number, end: boolean) => {
      const h = at(c, r);
      if (h < 0) return;
      blockedPin[h] = 1;
      if (bottom || end) blockedBottom[h] = 1;
      if (!bottom || end) blockedTop[h] = 1;
      if (end || isSolderPath(wire)) fixedOwner[h] = fixedOwner[h] >= 0 && fixedOwner[h] !== owner ? owners++ : owner;
    };
    if (isSolderPath(wire)) for (const [c, r] of solderPathHoles(wire)) mark(c, r, false);
    else for (const leg of wireLegs(wire)) for (const {at: [c, r]} of holesAlong(leg)) if (Number.isInteger(c) && Number.isInteger(r)) mark(c, r, false);
    mark(wire.from[0], wire.from[1], true);
    mark(wire.to[0], wire.to[1], true);
    for (const [c, r] of wire.via ?? []) if (Number.isInteger(c) && Number.isInteger(r)) mark(c, r, false);
  });

  // The strips: a stripboard's runs between its cuts, a breadboard's terminal strips of five.
  const group = new Int32Array(n).fill(-1), along = new Int32Array(n).fill(-1);
  const groupHoles: number[][] = grid?.runs ?? [];
  groupHoles.forEach((run, g) => run.forEach((h, i) => { group[h] = g; along[h] = i; }));
  if (board.type === "stripboard") {
    const cuts = new Set(board.cuts.map(([c, r]) => at(c, r)));
    const lines = horizontal ? rows : cols, length = horizontal ? cols : rows;
    for (let line = 0; line < lines; line++) {
      let run: number[] = [];
      const close = () => {
        if (run.length) {
          run.forEach(h => group[h] = groupHoles.length);
          groupHoles.push(run);
        }
        run = [];
      };
      for (let i = 0; i < length; i++) {
        const h = horizontal ? line * cols + i : i * cols + line;
        along[h] = i;
        if (cuts.has(h)) close();
        else run.push(h);
      }
      close();
    }
  }
  if (board.type === "breadboard") {
    for (const strip of breadboardStrips(board)) {
      if (strip.length !== 5 || strip[0][0] !== strip[4][0]) continue;
      const holes = strip.map(([c, r]) => at(c, r)).filter(h => h >= 0);
      holes.forEach((h, i) => {
        group[h] = groupHoles.length;
        along[h] = i;
      });
      groupHoles.push(holes);
    }
  }
  // Keep the entire span between fixed contacts, even for nets with no movable pins.
  // Wire ends count too. A run with mixed owners already connects them, so leave its middle alone.
  const protectedCopper = new Int32Array(n).fill(-1);
  if (stripboard) for (const run of groupHoles) {
    const contacts = run.filter(h => fixedOwner[h] >= 0);
    if (contacts.length < 2) continue;
    const first = contacts[0], last = contacts[contacts.length - 1];
    const owner = contacts.every(h => fixedOwner[h] === fixedOwner[first]) ? fixedOwner[first] : -2;
    for (const h of run) if (h > first && h < last) protectedCopper[h] = owner;
  }
  const groupUsed = new Int32Array(groupHoles.length);
  for (let h = 0; h < n; h++) if (group[h] >= 0 && fixedOwner[h] >= 0) groupUsed[group[h]]++;

  // The parts to place, with every way each can lie.
  const all = partsToPlace(requirements, placedIds(project));
  const wanted = ids ? all.filter(part => ids.includes(part.id)) : all;
  const blocks = board.type === "breadboard" ? breadboardBlocks(board) : [];
  const blockLabels = board.panels?.map(p => p.id) ?? blocks.map(block => block.label || "A");
  const blockFor = (id: string) => blockLabels.length && boards?.[id] ? {block: blockLabels.indexOf(boards[id])} : {};
  const parts: MovablePart[] = [];
  const unknown: RequiredComponent[] = [];
  for (const component of wanted) {
    const plan = component.part && planForLayout(component.part, breadboard);
    const info = plan ? partKind(plan, requiredPartRefPrefix(plan)) : undefined;
    // A surface-mount part only goes on the copper side's pads, which a breadboard has none of.
    const usable = info?.shapes.filter(shape => !(breadboard && shape.bottom)) ?? [];
    if (!info || !usable.length) {
      unknown.push(component);
      continue;
    }
    const owner = new Map<number, number>();
    for (const pin of usable[0].pins) owner.set(pin.pin, ownerOf(component.id, pin.pin));
    const shape = JSON.stringify(usable.map(s => [s.pins.map(pin => [pin.dx, pin.dy]), s.cells, s.box, s.bottom]));
    parts.push({id: component.id, ref: component.ref, info: {...info, shapes: usable}, shape, owner, nets: [], chip: info.chip, ...blockFor(component.id)});
  }

  // The nets to bring together: each required net with two or more of its pins on the board or to
  // place.
  const nets: PlaceNet[] = [];
  const netIndex = new Map<number, number>();
  for (let owner = 0; owner < netCount; owner++) {
    const fixed: PlaceNet["fixed"] = [];
    for (let h = 0; h < n; h++) {
      if (fixedOwner[h] !== owner) continue;
      fixed.push({hole: h, island: islandOf.get(h) ?? -1 - h});
    }
    const pins: PlaceNet["pins"] = [];
    parts.forEach((part, p) => {
      for (const [pin, o] of part.owner) if (o === owner) pins.push({part: p, pin});
    });
    if (!pins.length || fixed.length + pins.length < 2) continue;
    netIndex.set(owner, nets.length);
    const net = required[owner];
    nets.push({owner, id: net.id, ...(net.name ? {name: net.name} : {}), fixed, pins});
  }
  parts.forEach(part => {
    part.nets = [...new Set([...part.owner.values()].flatMap(owner => netIndex.get(owner) ?? []))];
  });

  // Which nets are supply rails, by their names, their pins' names or a power source's terminals.
  const labels = new Map<string, string>();
  for (const component of requirements?.components ?? []) {
    const plan = component.part;
    const twoLead = plan?.kind === "standard-component" || (!plan && !!getComponentDefinition(component.name));
    const powerSource = plan?.kind === "advanced-component" && plannedDefinitionFor(plan)?.powerSource;
    for (const pin of component.pins) {
      if (!pin.label) continue;
      if (powerSource && (PLUS.test(pin.label) || MINUS.test(pin.label))) labels.set(requiredPinKey({componentId: component.id, pin: pin.pin}), PLUS.test(pin.label) ? "VCC" : "GND");
      else if (!twoLead) labels.set(requiredPinKey({componentId: component.id, pin: pin.pin}), pin.label);
    }
  }
  for (const net of nets) {
    const names = [net.name ?? "", ...required[net.owner].pins.map(pin => labels.get(requiredPinKey(pin)) ?? "")];
    const sides = new Set(names.map(name => railSide(name)).filter(Boolean));
    if (sides.size === 1) {
      const side = [...sides][0];
      net.supply = side === "low" ? "ground" : side as RailLevel;
    }
  }

  const rails: ModelRail[] = blocks.flatMap((block, b) => block.rails.map(rail => ({
    row: rail.row, sign: rail.sign, left: Math.min(...rail.cols), right: Math.max(...rail.cols), half: b * 2 + (rail.side === "top" ? 0 : 1),
  })));
  const groupHalf = new Int32Array(groupHoles.length);
  if (board.type === "breadboard") groupHoles.forEach((holes, g) => {
    const first: GridPos = [holes[0] % cols, Math.floor(holes[0] / cols)];
    const on = breadboardAt(board, first);
    const b = blocks.findIndex(block => block.left === on?.left && block.top === on.top);
    groupHalf[g] = b * 2 + (blocks[b].upper.includes(first[1]) ? 0 : 1);
  });

  return {
    ...(grid ? {panelAt: grid.boardAt} : {}),
    cols, rows, n, type: board.type, space: offBoardSpace(board), horizontal, cuttable: stripboard && options.cuts,
    ...(board.type === "breadboard" && board.arrangement ? {blocks: modelBlocks(board)} : {}),
    blockedPin, blockedTop, blockedBottom, fixedBoxes, group, along, groupHoles, fixedOwner, protectedCopper, netIndex, groupUsed,
    owners, nets, parts, unknown, rails, groupHalf, decoupling: decouplingOf(parts, nets, placed, idOf, ownerOf, at),
  };
}

function modelBlocks(board: SavedBreadboard): ModelBlocks {
  const shape = breadboardShape(board.size);
  const boards = breadboardBlocks(board);
  const {across, down} = breadboardSpan(board.arrangement);
  const at = new Int32Array(across * down).fill(-1);
  boards.forEach((block, b) => at[block.down * across + block.across] = b);
  const apart = (a: number, b: number) => Math.abs(boards[a].across - boards[b].across) + Math.abs(boards[a].down - boards[b].down);
  // The shortest tree joining each set of boards, grown from its first.
  const crossed = Array.from({length: 1 << boards.length}, (_, set) => {
    const left = boards.flatMap((_, b) => set >> b & 1 ? [b] : []);
    const joined = left.splice(0, 1);
    let sum = 0;
    while (left.length) {
      const away = left.map(b => Math.min(...joined.map(a => apart(a, b))));
      const nearest = away.indexOf(Math.min(...away));
      sum += away[nearest];
      joined.push(...left.splice(nearest, 1));
    }
    return sum;
  });
  const reach: [number, number] = [(shape.cols - 1) / 2, (shape.rows - 1) / 2];
  return {
    cols: shape.cols, rows: shape.rows + (board.gap ?? 0), at, across, crossed, reach,
    middles: boards.map(({left, top}) => [left + reach[0], top + reach[1]]),
  };
}

// A part on the board's body, as the placer keeps clear of it: the box the checks know (a chip's, a
// fixed-pin part's, a surface-mount part's), or for a two-lead part the box its body takes from its
// real size, as a part to place gets (part-shapes.ts).
function fixedBody(part: PartPins, project: ProjectFile): GridBox | undefined {
  if (part.body) return part.body;
  if (part.kind !== "standard-component" || part.pins.length !== 2) return undefined;
  const entry = project.placedStandardComponents.find(e => e.ref === part.ref);
  const def = entry && getComponentDefinition(entry.definitionId);
  if (!entry || !def) return undefined;
  const [a, b] = part.pins.map(pin => pin.at);
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const span = Math.hypot(dx, dy);
  if (!span) return undefined;
  const info = partKind({kind: "standard-component", definitionId: def.id}, def.refPrefix);
  // The shape of the same spacing and way along, else the nearest, moved where it is.
  const shape = info.shapes.find(s => s.span === Math.round(span) && (s.horizontal ? dy === 0 : dx === 0)) ?? info.shapes[0];
  if (!shape) return undefined;
  const halfAlong = Math.max((shape.horizontal ? shape.box.right - shape.box.left : shape.box.bottom - shape.box.top) / 2, span / 2);
  const halfAcross = (shape.horizontal ? shape.box.bottom - shape.box.top : shape.box.right - shape.box.left) / 2;
  const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
  const ux = Math.abs(dx) / span, uy = Math.abs(dy) / span;
  const reachX = ux * halfAlong + uy * halfAcross, reachY = uy * halfAlong + ux * halfAcross;
  return {left: cx - reachX, top: cy - reachY, right: cx + reachX, bottom: cy + reachY};
}

// Each capacitor to place between a positive supply and ground, and the chip it decouples: one with
// pins on both, whether placed already or to place, the one with fewest capacitors given yet.
function decouplingOf(
  parts: MovablePart[], nets: PlaceNet[], placed: PartPins[], idOf: Map<string, string>,
  ownerOf: (componentId: string, pin: number) => number, at: (c: number, r: number) => number,
): Decoupling[] {
  const supply = new Map(nets.filter(net => net.supply).map(net => [net.owner, net.supply as RailLevel]));
  const chips: {part?: number; pins: Map<number, {part: number; pin: number}[] | {hole: number}[]>}[] = [];
  parts.forEach((part, p) => {
    if (!part.chip) return;
    const pins = new Map<number, {part: number; pin: number}[]>();
    for (const [pin, owner] of part.owner) if (supply.has(owner)) pins.set(owner, [...(pins.get(owner) ?? []), {part: p, pin}]);
    chips.push({part: p, pins});
  });
  for (const part of placed) {
    if (part.pins.length < 6) continue;
    const id = idOf.get(part.ref) ?? part.ref;
    const pins = new Map<number, {hole: number}[]>();
    for (const pin of part.pins) {
      const owner = ownerOf(id, pin.pin), h = at(pin.at[0], pin.at[1]);
      if (supply.has(owner) && h >= 0) pins.set(owner, [...(pins.get(owner) ?? []), {hole: h}]);
    }
    chips.push({pins});
  }
  const given = new Map<number, number>();
  const result: Decoupling[] = [];
  parts.forEach((part, p) => {
    if (!part.info.capacitor || part.owner.size !== 2) return;
    const [[pinA, ownerA], [pinB, ownerB]] = [...part.owner];
    const levels = [supply.get(ownerA), supply.get(ownerB)];
    if (!levels.includes("positive") || !levels.includes("ground")) return;
    const candidates = chips.map((chip, i) => ({chip, i})).filter(({chip}) => chip.pins.has(ownerA) && chip.pins.has(ownerB));
    if (!candidates.length) return;
    const pick = candidates.sort((a, b) => (given.get(a.i) ?? 0) - (given.get(b.i) ?? 0))[0];
    given.set(pick.i, (given.get(pick.i) ?? 0) + 1);
    result.push({
      part: p,
      ties: [
        {pin: pinA, to: pick.chip.pins.get(ownerA) as {part: number; pin: number}[] | {hole: number}[]},
        {pin: pinB, to: pick.chip.pins.get(ownerB) as {part: number; pin: number}[] | {hole: number}[]},
      ],
    });
  });
  return result;
}
