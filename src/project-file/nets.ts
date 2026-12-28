import {panelCuts} from "./panels";
import {GridPos} from "./grid";
import {ProjectFile} from "./project-file";
import {partPins} from "./pin-positions";
import {PartKind} from "./part-refs";
import {isSolderPath, legsMeet, solderPathHoles, wireLegs} from "./wire-path";
import {breadboardHole, breadboardStrips} from "./breadboard";

// Which pins are connected to which: the board's nets, worked out from a project file and nothing
// else, so the editor (from its save snapshot) and any program reading the same file always agree.
// Nets are derived, never saved in the file.
//
// What connects: a jumper wire joins the holes at its two ends, never the holes it passes over or
// bends over (its `via` corners); a solder path joins every hole it covers, and every solder path
// it touches; things in the same hole are joined (one pad); on a stripboard every hole along a
// strip is joined up to the next cut; on a breadboard every hole of a strip of five, and of a rail,
// is joined by its contacts (breadboard.ts). A cut hole has no copper, so whatever is in it
// connects to nothing there, and nor does anything where a breadboard has no hole.

export interface NetPin {
  ref: string;
  kind: PartKind;
  pin: number;
  // A chip's pin name ("VCC"), a part's pin label, or which lead of a polarized part it is ("K",
  // "+").
  label?: string;
  at: GridPos;
}

// A polarized two-lead part's lead, by its label.
const LEADS: Record<string, string> = {K: "cathode", A: "anode", "+": "positive", "-": "negative", "−": "negative"};

// What a pin is, in words: "cathode (K)" for a polarized lead, "pin 8 · VCC" for a named pin, "pin 1".
export function pinRole(pin: NetPin): string {
  if (pin.kind === "standard-component" && pin.label) {
    const lead = LEADS[pin.label];
    return lead ? `${lead} (${pin.label})` : pin.label;
  }
  return pin.label ? `pin ${pin.pin} · ${pin.label}` : `pin ${pin.pin}`;
}

export interface Net {
  // Taken from its pins' names, e.g. "GND" or "TRIG/THRESH"; absent when none is named.
  name?: string;
  // In ref then pin order. Empty for wires that connect no pins.
  pins: NetPin[];
  // Indexes into the project's wires.
  wires: number[];
  // Holes with a pin, a wire end or a solder path on the net (not every hole along its strips).
  holes: GridPos[];
}

export interface Netlist {
  // Every group of connected pins and wires, unconnected single pins included: power nets first,
  // then by their first pin, then nets of wires alone.
  nets: Net[];
  // The net that hole is on, if anything on the board connects to it there.
  netAt(at: GridPos): Net | undefined;
}

const key = ([c, r]: GridPos) => `${c},${r}`;

// Supply rails by their usual names, so a net is named after its rail rather than, say, a RESET
// pin tied to it.
const POWER_NAME = /^([ADP]?GND|V(CC|DD|SS|EE|IN|BAT|BUS)\d*|V[+-]|[+-]?\d+(\.\d+)?V|\d+V\d+)$/i;

// A supply rail's name: "GND", "VCC", "5V", "3V3". Which side of the supply it is: rails.ts.
export const isPowerName = (name: string) => POWER_NAME.test(name);

// A name listing more than three, cut short: "GND/VCC/VDD/…".
const MORE = "…";

// A supply rail. One named after two rails ("GND/VCC") shorts them together.
export function isPowerNet(net: Net): boolean {
  return !!net.name && net.name.split("/").every(name => name === MORE || isPowerName(name));
}

export function comparePins(a: NetPin, b: NetPin): number {
  return a.ref.localeCompare(b.ref, undefined, {numeric: true, sensitivity: "base"}) || a.pin - b.pin;
}

// A pin as people and programs name it: "D1.K" for a polarized lead, else "U1.8".
export function pinId(pin: Pick<NetPin, "ref" | "kind" | "label" | "pin">): string {
  return pin.kind === "standard-component" && pin.label ? `${pin.ref}.${pin.label}` : `${pin.ref}.${pin.pin}`;
}

// With its name when it has one: "U1.8 VCC", "D1.K", "R1.1".
export function pinName(pin: NetPin): string {
  return pin.label && pin.kind !== "standard-component" ? `${pinId(pin)} ${pin.label}` : pinId(pin);
}

// A polarized part's lead label ("K", "+", a battery's "−") says which lead it is, not what the
// net is.
const POLARITY_MARK = /^[+\-−]$/;

// A net's name from its pins' names ("GND", "TRIG/THRESH"), or undefined when none is named.
export function netName(pins: NetPin[]): string | undefined {
  const names = pins
    .filter(p => p.kind !== "standard-component")
    .map(p => p.label?.trim() ?? "")
    .filter(name => name && !POLARITY_MARK.test(name));
  const distinct = names.filter((name, i) => names.findIndex(n => n.toLowerCase() === name.toLowerCase()) === i);
  // Every rail on it, so a short between two shows in the name.
  const power = distinct.filter(isPowerName);
  const shown = power.length ? power : distinct;
  if (!shown.length) return undefined;
  return shown.length > 3 ? `${shown.slice(0, 3).join("/")}/${MORE}` : shown.join("/");
}

// Every placed part's pin, as nets list them.
export function boardPins(project: ProjectFile): NetPin[] {
  return partPins(project).flatMap(part => part.pins.map(({pin, label, at}) =>
    ({ref: part.ref, kind: part.kind, pin, ...(label ? {label} : {}), at})));
}

export function computeNets(project: ProjectFile): Netlist {
  const board = project.board;
  const cuts = new Set(panelCuts(board).map(key));
  // A breadboard's places with no hole (its channel, its margins…) hold nothing: as a cut hole,
  // what's put there joins nothing.
  if (board.type === "breadboard") {
    for (let col = 0; col < board.cols; col++) {
      for (let row = 0; row < board.rows; row++) if (!breadboardHole(board, [col, row])) cuts.add(key([col, row]));
    }
  }

  const parent = new Map<string, string>();
  const find = (node: string): string => {
    let root = node;
    for (let up = parent.get(root); up !== undefined && up !== root; up = parent.get(root)) root = up;
    parent.set(node, root);
    return root;
  };
  const union = (a: string, b: string) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent.set(ra, rb);
  };
  // Something in a cut hole is a node of its own, joined to nothing else in the hole.
  let isolated = 0;
  const nodeAt = (at: GridPos) => cuts.has(key(at)) ? `cut#${isolated++}` : key(at);

  for (const p of board.panels ?? [{...board, x: 0, y: 0}]) {
    if (p.type !== "stripboard") continue;
    const horizontal = p.strips === "horizontal";
    const along = horizontal ? p.cols : p.rows;
    const across = horizontal ? p.rows : p.cols;
    for (let line = 0; line < across; line++) {
      for (let i = 1; i < along; i++) {
        const prev: GridPos = horizontal ? [p.x + i - 1, p.y + line] : [p.x + line, p.y + i - 1];
        const here: GridPos = horizontal ? [p.x + i, p.y + line] : [p.x + line, p.y + i];
        if (!cuts.has(key(prev)) && !cuts.has(key(here))) union(key(prev), key(here));
      }
    }
  }

  // A breadboard's contacts: each column's two strips of five holes, and each rail.
  if (board.type === "breadboard") {
    for (const strip of breadboardStrips(board)) {
      for (let i = 1; i < strip.length; i++) union(key(strip[i - 1]), key(strip[i]));
    }
  }

  // A solder path is a node of its own, joined to each of its holes but cut ones.
  const solderHoles = project.wires.map(wire => isSolderPath(wire) ? solderPathHoles(wire).filter(at => !cuts.has(key(at))) : []);
  const wireNodes = project.wires.map((wire, i) => {
    if (isSolderPath(wire)) {
      const node = `solder#${i}`;
      parent.set(node, node);
      for (const at of solderHoles[i]) union(node, key(at));
      return node;
    }
    const from = nodeAt(wire.from);
    union(from, nodeAt(wire.to));
    return from;
  });
  // Solder paths touching anywhere, even between holes (two crossing diagonally), are one blob.
  const solderPaths = project.wires.flatMap((wire, i) => isSolderPath(wire) ? [{i, legs: wireLegs(wire)}] : []);
  for (let a = 0; a < solderPaths.length; a++) {
    for (let b = a + 1; b < solderPaths.length; b++) {
      const touch = solderPaths[a].legs.some(legA => solderPaths[b].legs.some(legB => legsMeet(legA, legB)));
      if (touch) union(wireNodes[solderPaths[a].i], wireNodes[solderPaths[b].i]);
    }
  }

  const pinNodes = boardPins(project).map(pin => ({pin, node: nodeAt(pin.at)}));

  const byRoot = new Map<string, Net>();
  const netFor = (node: string): Net => {
    const root = find(node);
    let net = byRoot.get(root);
    if (!net) byRoot.set(root, net = {pins: [], wires: [], holes: []});
    return net;
  };
  const holeSeen = new Set<string>();
  const addHole = (net: Net, at: GridPos) => {
    if (cuts.has(key(at)) || holeSeen.has(key(at))) return;
    holeSeen.add(key(at));
    net.holes.push(at);
  };
  for (const {pin, node} of pinNodes) {
    const net = netFor(node);
    net.pins.push(pin);
    addHole(net, pin.at);
  }
  project.wires.forEach((wire, i) => {
    const net = netFor(wireNodes[i]);
    net.wires.push(i);
    for (const at of isSolderPath(wire) ? solderHoles[i] : [wire.from, wire.to]) addHole(net, at);
  });

  const nets = [...byRoot.values()];
  for (const net of nets) {
    net.pins.sort(comparePins);
    const name = netName(net.pins);
    if (name) net.name = name;
  }
  const rank = (net: Net) => !net.pins.length ? 2 : isPowerNet(net) ? 0 : 1;
  nets.sort((a, b) => rank(a) - rank(b) || (a.pins.length && b.pins.length ? comparePins(a.pins[0], b.pins[0]) : a.wires[0] - b.wires[0]));

  return {
    nets,
    netAt(at) {
      if (cuts.has(key(at)) || !parent.has(key(at))) return undefined;
      return byRoot.get(find(key(at)));
    },
  };
}
