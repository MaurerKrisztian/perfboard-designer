import {GridPos} from "../project-file/grid";
import {computeNets, Net, Netlist, pinId} from "../project-file/nets";
import {ProjectFile} from "../project-file/project-file";
import {RailLevel, supplyRails} from "../project-file/rails";
import {isSolderPath, wireLegs} from "../project-file/wire-path";

// The colour each net is drawn in by the circuit view (view.style "circuit", draw-board.ts), so what's
// connected to what shows at a glance. Worked out from the project file alone, like the nets
// (src/project-file/nets.ts), so a board comes out the same colours every time it's drawn.
//
// - Supply rails (rails.ts) get the colours people wire them in: the positive supply red, ground
//   blue, a negative supply violet. A second rail of a kind gets a paler shade, so 5V and 3V3 don't
//   look joined.
// - Every other net that joins something takes one of a few colours that read on the circuit view's
//   dark board, none of them a rail's, picked so that nets near each other differ. A board can have
//   more nets than there are colours to tell apart, so colours repeat, but not side by side. Each
//   net tries the colour its first pin's name picks first, so it keeps its colour while the board
//   changes round it.
// - What joins nothing is grey: wires reaching no pin, or running from one pin to nowhere. A pin on
//   its own is drawn hollow (layers/circuit-view.ts).

export const RAIL_COLORS: Record<RailLevel, string[]> = {
  positive: ["#ef4444", "#fca5a5", "#fb7185"],
  ground: ["#3b82f6", "#93c5fd", "#818cf8"],
  negative: ["#a78bfa", "#ddd6fe", "#c084fc"],
};
export const SIGNAL_COLORS = ["#22c55e", "#facc15", "#fb923c", "#2dd4bf", "#f472b6", "#e2e8f0", "#a3e635"];
export const NO_NET_COLOR = "#64748b";

// Nets within this many holes of each other are kept apart by colour.
const NEAR = 2;

export interface NetColoring {
  netlist: Netlist;
  // Whether a net joins anything: two pins or more, or a supply rail that's wired.
  joins(net: Net): boolean;
  // Its colour; NO_NET_COLOR for one that joins nothing.
  colorOf(net: Net): string;
  // Each wire's colour, by its index in the project's wires.
  wireColors: string[];
  // The colour of the net a part's pin is on, by the part's ref and the pin's number.
  pinColor(ref: string, pin: number): string | undefined;
}

export function netColoring(project: ProjectFile): NetColoring {
  const netlist = computeNets(project);
  const rails = supplyRails(project, netlist);
  const joins = (net: Net) => net.pins.length > 1 || !!rails.get(net)?.wired;
  const colors = new Map<Net, string>();

  // Rails in the nets' order (named rails first), each kind's shades in turn.
  const shadesUsed: Record<RailLevel, number> = {positive: 0, ground: 0, negative: 0};
  for (const net of netlist.nets) {
    const rail = rails.get(net);
    if (!rail || !joins(net)) continue;
    const shades = RAIL_COLORS[rail.level];
    colors.set(net, shades[shadesUsed[rail.level]++ % shades.length]);
  }
  colorSignals(project, netlist, netlist.nets.filter(net => joins(net) && !colors.has(net)), colors);

  const wireColors = project.wires.map(() => NO_NET_COLOR);
  for (const [net, color] of colors) for (const index of net.wires) wireColors[index] = color;
  const colorOf = (net: Net) => colors.get(net) ?? NO_NET_COLOR;
  const pinColors = new Map<string, string>();
  for (const net of netlist.nets) for (const pin of net.pins) pinColors.set(`${pin.ref}\u0000${pin.pin}`, colorOf(net));
  return {netlist, joins, colorOf, wireColors, pinColor: (ref, pin) => pinColors.get(`${ref}\u0000${pin}`)};
}

// Gives each of `signals`, in turn, the colour its first pin picks, unless a net near it has that
// colour already: then the next colour none near it has, or failing that the one fewest have.
function colorSignals(project: ProjectFile, netlist: Netlist, signals: Net[], colors: Map<Net, string>) {
  if (!signals.length) return;
  const {cols, rows} = project.board;
  const isSignal = new Set(signals);
  // Where each net runs: every hole on it (all along a stripboard's strips), its pins (cut holes
  // included) and the holes its jumpers pass over. Indexed by hole, and by net.
  const netsAt: (Net[] | undefined)[] = new Array(cols * rows);
  const holesOf = new Map<Net, number[]>();
  const add = (net: Net, col: number, row: number) => {
    if (col < 0 || row < 0 || col >= cols || row >= rows) return;
    const hole = row * cols + col;
    const there = netsAt[hole];
    if (there?.includes(net)) return;
    if (there) there.push(net);
    else netsAt[hole] = [net];
    const holes = holesOf.get(net);
    if (holes) holes.push(hole);
    else holesOf.set(net, [hole]);
  };
  for (let col = 0; col < cols; col++) {
    for (let row = 0; row < rows; row++) {
      const net = netlist.netAt([col, row]);
      if (net && isSignal.has(net)) add(net, col, row);
    }
  }
  for (const net of signals) {
    for (const pin of net.pins) add(net, pin.at[0], pin.at[1]);
    for (const index of net.wires) {
      const wire = project.wires[index];
      // A solder path's holes are all on its net already.
      if (isSolderPath(wire)) continue;
      for (const leg of wireLegs(wire)) for (const [col, row] of stepsAlong(leg.from, leg.to)) add(net, col, row);
    }
  }

  for (const net of signals) {
    // How many of the nets near it have each colour.
    const nearby = new Map<string, number>();
    const counted = new Set<Net>([net]);
    for (const hole of holesOf.get(net) ?? []) {
      const col = hole % cols, row = Math.floor(hole / cols);
      for (let c = Math.max(0, col - NEAR); c <= Math.min(cols - 1, col + NEAR); c++) {
        for (let r = Math.max(0, row - NEAR); r <= Math.min(rows - 1, row + NEAR); r++) {
          for (const other of netsAt[r * cols + c] ?? []) {
            const color = colors.get(other);
            if (!color || counted.has(other)) continue;
            counted.add(other);
            nearby.set(color, (nearby.get(color) ?? 0) + 1);
          }
        }
      }
    }
    const first = hash(pinId(net.pins[0])) % SIGNAL_COLORS.length;
    let best = SIGNAL_COLORS[first], fewest = Infinity;
    for (let k = 0; k < SIGNAL_COLORS.length && fewest > 0; k++) {
      const color = SIGNAL_COLORS[(first + k) % SIGNAL_COLORS.length];
      const count = nearby.get(color) ?? 0;
      if (count < fewest) [best, fewest] = [color, count];
    }
    colors.set(net, best);
  }
}

// The holes nearest a straight leg, one per hole it crosses, both ends included.
function stepsAlong(from: GridPos, to: GridPos): GridPos[] {
  const steps = Math.max(Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]));
  const holes: GridPos[] = [];
  for (let k = 0; k <= steps; k++) {
    const t = steps ? k / steps : 0;
    holes.push([Math.round(from[0] + (to[0] - from[0]) * t), Math.round(from[1] + (to[1] - from[1]) * t)]);
  }
  return holes;
}

// FNV-1a: the same small number for the same text, every time.
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
