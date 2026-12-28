import {
  panelCuts, breadboardBlocks, breadboardColumnLabel, breadboardHoleName, breadboardShape, computeNets, cornerName, fittingText, GridPos, hasHole, holesAlong, isOnBoard,
  isSolderPath, layoutProjectWires, Net, offBoardSpace, partPins, pinName, pluggedParts, ProjectFile, solderPathHoles, wireFittings, wireLegs, wirePoints,
} from "./editor";
import {holeKey, joinList, showPlace} from "./text";
import {boardSummary, breadboardLayoutText} from "./project-summary";

// render_board's text drawing of a board: one cell per hole, so an agent can see where things are,
// which holes are free and where wires run, without working it out from the file. A breadboard's holes
// are under the numbers and beside the letters printed on it, each of several drawn on its own. Only
// draws: what's connected comes from the editor's nets code, and is named in the wire list below.

export interface Area {
  from: GridPos;
  to: GridPos;
}

// Short keys for parts in the grid: a-z, A-Z, then two letters.
const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
const partKey = (i: number) => i < LETTERS.length ? LETTERS[i] : LETTERS[Math.floor(i / LETTERS.length) - 1] + LETTERS[i % LETTERS.length];

// A wire running over a hole, by its direction: across, down, or diagonally.
function runMark([dx, dy]: number[]): string {
  if (dy === 0) return "-";
  if (dx === 0) return "|";
  if (Math.abs(dx) === Math.abs(dy)) return dx * dy > 0 ? "\\" : "/";
  return "~";
}

const KEYS = [
  ". empty hole", "a1 pin 1 of part a", "# under a part's body", "o wire end",
  "- | \\ / ~ wire passing over (not joined)", "% wire bending over (not joined)", "+ wires passing over each other", "@ hole with a note",
];
const SOLDERED_KEYS = ["* 3+ things joined", "= solder path (joins every hole it covers)", "x strip cut"];
const OFF_BOARD_KEY = ", _ place off the board (no hole)";

// Where the drawing goes by default: the board, and as much of the space it keeps round it for parts
// off it as anything placed there reaches (a row or column more, to see the gap).
function shownByDefault(project: ProjectFile, parts: ReturnType<typeof partPins>): {left: number; top: number; right: number; bottom: number} {
  const {board} = project;
  const space = offBoardSpace(board);
  let left = 0, top = 0, right = board.cols - 1, bottom = board.rows - 1;
  if (!space) return {left, top, right, bottom};
  const places = [
    ...parts.flatMap(part => [...part.pins.map(pin => pin.at), ...part.coveredHoles]),
    ...project.wires.flatMap(wirePoints),
  ];
  for (const [c, r] of places) {
    left = Math.min(left, c - 1);
    top = Math.min(top, r - 1);
    right = Math.max(right, c + 1);
    bottom = Math.max(bottom, r + 1);
  }
  return {
    left: Math.max(-space, left), top: Math.max(-space, top),
    right: Math.min(board.cols + space - 1, right), bottom: Math.min(board.rows + space - 1, bottom),
  };
}

// Rows of cells under their columns' labels, each beside its own.
function drawnGrid(columns: readonly {col: number; label: string}[], rows: readonly {row: number; label: string}[], cell: (at: GridPos) => string): string[] {
  const texts = rows.map(({row}) => columns.map(({col}) => cell([col, row])));
  const width = Math.max(...[...columns.map(({label}) => label), ...texts.flat()].map(text => text.length)) + 1;
  const beside = Math.max(...rows.map(({label}) => label.length));
  const line = (label: string, items: string[]) => `${label.padStart(beside)}  ${items.map(text => text.padEnd(width)).join("")}`.trimEnd();
  return [line("", columns.map(({label}) => label)), ...texts.map((items, i) => line(rows[i].label, items))];
}

const span = (from: number, to: number) => Array.from({length: Math.max(0, to - from + 1)}, (_, i) => from + i);

export function renderBoard(project: ProjectFile, area?: Area): string {
  const {board} = project;
  const space = offBoardSpace(board);
  const parts = partPins(project);
  const shown = shownByDefault(project, parts);
  // An area may reach into the space round the board, but no further.
  const left = area ? Math.max(-space, Math.min(area.from[0], area.to[0])) : shown.left;
  const top = area ? Math.max(-space, Math.min(area.from[1], area.to[1])) : shown.top;
  const right = area ? Math.min(board.cols + space - 1, Math.max(area.from[0], area.to[0])) : shown.right;
  const bottom = area ? Math.min(board.rows + space - 1, Math.max(area.from[1], area.to[1])) : shown.bottom;
  const inArea = ([c, r]: readonly number[]) => c >= left && c <= right && r >= top && r <= bottom;

  const netlist = computeNets(project);
  const layout = layoutProjectWires(project);

  // Least to most important: whatever's set last in a hole is drawn.
  const cells = new Map<string, string>();
  const set = (at: readonly number[], text: string) => cells.set(holeKey(at), text);
  for (const pad of project.pads) set(pad.at, "@");
  const overRun = (at: readonly number[], mark: string) => {
    const before = cells.get(holeKey(at));
    set(at, before && before !== "@" && before !== mark ? "+" : mark);
  };
  project.wires.forEach(wire => {
    if (isSolderPath(wire)) return;
    for (const leg of wireLegs(wire)) {
      const mark = runMark([leg.to[0] - leg.from[0], leg.to[1] - leg.from[1]]);
      for (const {at} of holesAlong(leg)) overRun(at, mark);
    }
    for (const corner of wire.via ?? []) overRun(corner, "%");
  });
  for (const part of parts) part.coveredHoles.forEach(at => set(at, "#"));
  // On the copper side, under any body, and joined to every hole it covers.
  for (const wire of project.wires) if (isSolderPath(wire)) solderPathHoles(wire).forEach(at => set(at, "="));
  panelCuts(board).forEach(at => set(at, "x"));
  for (const wire of project.wires) if (!isSolderPath(wire)) [wire.from, wire.to].forEach(at => set(at, "o"));
  layout.junctions.forEach(at => set(at, "*"));
  // A part plugged into female headers stands on them, its pins over theirs; a surface-mount part's
  // pad is under the board, so a pin through its hole shows over it.
  const plugged = pluggedParts(project, parts);
  const rank = (part: (typeof parts)[number]) => part.side === "bottom" ? -1 : plugged.has(part.ref) ? 1 : 0;
  const stacked = parts.map((part, i) => ({part, i})).sort((a, b) => rank(a.part) - rank(b.part));
  for (const {part, i} of stacked) {
    if (part.mountingHole && !part.cornerMount) set(part.mountingHole, partKey(i));
    part.pins.forEach(pin => set(pin.at, `${partKey(i)}${pin.pin}`));
  }

  const cell = (at: GridPos) => cells.get(holeKey(at)) ?? (!isOnBoard(board, at) ? "_" : hasHole(board, at) ? "." : " ");
  const lines = board.type === "breadboard"
    ? breadboardsDrawn(board, {from: [left, top], to: [right, bottom]}, cell)
    : drawnGrid(span(left, right).map(col => ({col, label: String(col)})), span(top, bottom).map(row => ({row, label: String(row)})), cell);

  const whole = left === shown.left && top === shown.top && right === shown.right && bottom === shown.bottom;
  const strips = board.type === "stripboard"
    ? ` with ${board.strips} strips (every hole along a ${board.strips === "horizontal" ? "row" : "column"} is joined up to a cut)`
    : "";
  const offSpace = space
    ? `, with ${space} holes of space round it for parts off the board (columns ${-space} to ${board.cols + space - 1}, rows ${-space} to ${board.rows + space - 1})`
    : "";
  const reachesOff = left < 0 || top < 0 || right >= board.cols || bottom >= board.rows;
  const out = board.type === "breadboard"
    ? [`${board.arrangement ? "" : "A "}${boardSummary(board)}. ${breadboardLayoutText(board)}`, `Key: ${KEYS.join(", ")}.`, "", ...lines]
    : [
      `${board.panels ? boardSummary(board) : board.cols + "×" + board.rows + " " + board.type}${strips}${offSpace}. Holes are [column, row] from 0${whole ? "" : `; showing columns ${left}-${right}, rows ${top}-${bottom}`}.`,
      `Key: ${[...KEYS, ...SOLDERED_KEYS].join(", ")}${reachesOff ? OFF_BOARD_KEY : ""}.`,
      "",
      ...lines,
    ];

  // The parts and wires in view, so the grid's keys and marks can be read back as names.
  const values = new Map([...project.placedStandardComponents, ...project.placedAdvancedComponents].map(e => [e.ref, e.value]));
  const shownParts = parts.map((part, i) => ({part, i})).filter(({part}) => {
    if (!part.mountingHole) return part.pins.some(pin => inArea(pin.at));
    if (!part.cornerMount) return inArea(part.mountingHole);
    const [col, row] = part.mountingHole;
    return inArea([Math.min(col, board.cols - 1), Math.min(row, board.rows - 1)]);
  });
  if (shownParts.length) {
    out.push("", "Parts:");
    for (const {part, i} of shownParts) {
      const value = values.get(part.ref);
      if (part.mountingHole) {
        const where = part.cornerMount ? cornerName(part.mountingHole, board.panels) : `${showPlace(board, part.mountingHole)} (mounting hole)`;
        out.push(`${partKey(i)} ${part.ref} ${part.part} at ${where}`);
        continue;
      }
      const labelled = part.pins.some(pin => pin.label);
      const pins = labelled
        ? part.pins.map(pin => `${pin.pin} ${pin.label ?? ""}`.trim()).join(", ")
        : part.pins.length === 1 ? "pin 1" : `pins 1-${part.pins.length}`;
      const off = part.pins.every(pin => !isOnBoard(board, pin.at)) ? ", off the board" : "";
      const into = plugged.get(part.ref);
      const onHeaders = into ? `, plugged into ${joinList(into)}` : "";
      const side = part.side === "bottom" ? ", SMD on the solder side" : part.bottomHeader ? ", header on the solder side" : "";
      out.push(`${partKey(i)} ${part.ref} ${part.part}${value ? ` ${value}` : ""} at ${showPlace(board, part.pins[0].at)}${off}${side}${onHeaders}: ${pins}`);
    }
  }

  const netOf = new Map<number, Net>();
  for (const net of netlist.nets) net.wires.forEach(i => netOf.set(i, net));
  const netText = (net: Net | undefined) => {
    if (!net || net.pins.length < 2) return "connects no pins";
    if (net.name) return net.name;
    const names = net.pins.map(pinName);
    return names.length > 4 ? `${names.slice(0, 4).join(", ")}...` : joinList(names);
  };
  const shownWires = project.wires.map((wire, i) => ({wire, i})).filter(({wire}) =>
    wirePoints(wire).some(inArea) || wireLegs(wire).some(leg => holesAlong(leg).some(({at}) => inArea(at))));
  if (shownWires.length) {
    out.push("", "Wires (index: ends, net):");
    const fittings = wireFittings(project);
    for (const {wire, i} of shownWires) {
      const bends = wire.via?.length ? ` bending at ${wire.via.map(at => showPlace(board, at)).join(", ")}` : "";
      // A lead to a part off the board, fastened to a connector rather than soldered.
      const fastened = [fittings[i]?.from, fittings[i]?.to].flatMap(fitting => fitting ? [`, ${fittingText(fitting)}`] : []).join("");
      out.push(`${i}: ${isSolderPath(wire) ? "solder path " : wire.side === "bottom" ? "solder side " : ""}${showPlace(board, wire.from)}${board.type === "breadboard" ? " to " : "-"}${showPlace(board, wire.to)}${bends}, ${netText(netOf.get(i))}${fastened}`);
    }
  }
  return out.join("\n");
}

// Each breadboard's holes in the area, as it's printed: its numbered columns, its lettered rows and
// rails, a blank line for its channel.
function breadboardsDrawn(board: Extract<ProjectFile["board"], {type: "breadboard"}>, {from, to}: Area, cell: (at: GridPos) => string): string[] {
  const {columns, channel} = breadboardShape(board.size);
  const lines: string[] = [];
  for (const {label, left, top, upper, lower, rails} of breadboardBlocks(board)) {
    const shown = span(left + 1, left + columns).filter(col => col >= from[0] && col <= to[0]).map(col => ({col, label: breadboardColumnLabel(board, col)}));
    // A row's name is a hole's of its, without the column: "e", "top +".
    const name = (row: number) => breadboardHoleName({size: board.size}, [2, row - top]).replace(/\d+$/, "");
    const holes = [...upper, ...lower, ...rails.map(rail => rail.row)];
    const rows = [...holes.map(row => ({row, label: name(row)})), {row: top + channel[0], label: ""}]
      .filter(({row}) => row >= from[1] && row <= to[1]).sort((a, b) => a.row - b.row);
    if (!shown.length || !rows.some(row => row.label)) continue;
    if (label) lines.push(...(lines.length ? [""] : []), `Breadboard ${label}:`);
    lines.push(...drawnGrid(shown, rows, cell));
  }
  return lines;
}
