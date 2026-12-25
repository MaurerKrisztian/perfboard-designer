import {
  boardPins, type CircuitRequirements, comparePins, createRequirements, Net, Netlist, NetPin, pinId, pinName, type ProjectFile,
  requiredPinKey, turnedParts,
} from "./editor";
import {joinList} from "./text";

// validate_project's expectNets: the nets an agent meant to make, compared with the ones the board
// makes (worked out by the editor's nets.ts). Every net listed should be one net on the board, and nothing else
// should be joined to it: a pin in no listed net should connect to nothing. A part whose two leads
// are alike (a resistor) may be in either way round, whichever lead the list names. They're also the
// project's required connections (expectedRequirements), which the editor shows the user.

// Signs written either way: a battery's "−" is also "-".
const norm = (text: string) => text.trim().replace(/[−–]/g, "-").toLowerCase();

// The board's pins by ref, for findPin.
export function pinsByRef(pins: NetPin[]): Map<string, NetPin[]> {
  const byRef = new Map<string, NetPin[]>();
  for (const pin of [...pins].sort(comparePins)) byRef.set(norm(pin.ref), [...(byRef.get(norm(pin.ref)) ?? []), pin]);
  return byRef;
}

// A pin by any name an agent may write it: "U1.8", "U1.8 VCC", "U1.VCC", "D1.K", "D1.1", "C1.+".
// Returns why not when it can't be found.
export function findPin(name: string, pinsByRef: Map<string, NetPin[]>): NetPin | string {
  const dot = name.indexOf(".");
  if (dot < 1) return `"${name}" isn't a pin: write REF.pin, e.g. "U1.8", "R1.1" or "D1.K"`;
  const ref = name.slice(0, dot).trim();
  const rest = name.slice(dot + 1).trim();
  const pins = pinsByRef.get(norm(ref));
  if (!pins) return `"${name}": there's no part ${ref}`;

  const [first, ...more] = rest.split(/\s+/);
  const label = more.join(" ");
  const numbered = /^\d+$/.test(first) ? pins.find(p => p.pin === Number(first)) : undefined;
  if (numbered && (!label || norm(label) === norm(numbered.label ?? ""))) return numbered;
  const named = pins.filter(p => p.label && norm(p.label) === norm(rest));
  if (named.length === 1) return named[0];
  if (named.length > 1) {
    return `"${name}": ${named[0].ref} has ${named.length} pins named ${named[0].label} (${named.map(p => p.pin).join(", ")}), so give the number, e.g. "${named[0].ref}.${named[0].pin}"`;
  }
  if (numbered) return `"${name}": ${pinId(numbered)} is ${numbered.label ? `${numbered.label}, not ${label}` : "unnamed"}`;
  const last = Math.max(...pins.map(p => p.pin));
  if (/^\d+$/.test(first)) return `"${name}": ${pins[0].ref} has no pin ${first} (its pins are 1-${last})`;
  return `"${name}": ${pins[0].ref} has no pin named ${rest} (its pins: ${pins.map(pinName).join(", ")})`;
}

const pinSet = (pins: NetPin[]) => `{${pins.map(pinName).join(", ")}}`;

// expectNets read against the board's pins: each listed net's pins and which net each pin is in.
// Each name that isn't a pin of the board, or is a pin listed in two nets, is reported and counted
// in `unreadable`, and then the list isn't what was meant: callers go no further.
export function readExpectedNets(pins: NetPin[], expected: string[][], error: (message: string) => void):
  {listed: NetPin[][]; listedIn: Map<NetPin, number>; unreadable: number} {
  const byRef = pinsByRef(pins);
  const listedIn = new Map<NetPin, number>();
  let unreadable = 0;
  const listed = expected.map((names, i) => {
    const pins: NetPin[] = [];
    names.forEach((name, j) => {
      const pin = findPin(name, byRef);
      if (typeof pin === "string") {
        unreadable++;
        error(`expectNets[${i}][${j}] ${pin}.`);
        return;
      }
      const before = listedIn.get(pin);
      if (before === i) return;
      if (before !== undefined) {
        unreadable++;
        error(`expectNets[${i}][${j}]: ${pinName(pin)} is in expectNets[${before}] too. A pin is on one net: merge the two if they're meant to be connected.`);
        return;
      }
      listedIn.set(pin, i);
      pins.push(pin);
    });
    return pins;
  });
  return {listed, listedIn, unreadable};
}

// expectNets as required connections, the project file's `requirements` (requirements.ts), which the
// editor lists in its Nets panel and its Autoroute wires: each net listed with two or more pins a
// required net (net-1, net-2...), and every other pin of the board required unused, as expectNets
// says a pin in no net connects to nothing. Checking stays as the project had it (on for a first
// list). `labels` names each net as the agent wrote it ("expectNets[2]"). Refused, with why, when a
// name isn't a pin of the board or a pin is in two nets.
export function expectedRequirements(project: ProjectFile, expected: string[][]):
  {requirements: CircuitRequirements; labels: Map<string, string>} | {errors: string[]} {
  const pins = boardPins(project);
  const errors: string[] = [];
  const {listed, unreadable} = readExpectedNets(pins, expected, message => errors.push(message));
  if (unreadable) return {errors};
  // The board's parts by their identities (instanceId), as required connections name them.
  const blank = createRequirements(project);
  const idOf = new Map(blank.components.map(part => [part.ref, part.id]));
  const required = (pin: NetPin) => ({componentId: idOf.get(pin.ref) ?? pin.ref, pin: pin.pin});
  const labels = new Map<string, string>();
  const nets = listed.flatMap((netPins, i) => {
    if (netPins.length < 2) return [];
    const id = `net-${labels.size + 1}`;
    labels.set(id, `expectNets[${i}]`);
    return [{id, pins: netPins.map(required)}];
  });
  const onNets = new Set(nets.flatMap(net => net.pins.map(requiredPinKey)));
  const unused = pins.map(required).filter(pin => !onNets.has(requiredPinKey(pin)));
  return {requirements: {...blank, validate: project.requirements?.validate ?? true, nets, unused}, labels};
}

// The two pins of each part the board has the other way round from the list, by ref: a resistor's
// leads are alike, so it's as right turned round (turnedParts). Not a connector's, whose pins are
// where people plug things in.
function turnedLeads(project: ProjectFile, netlist: Netlist, expected: string[][]): Map<string, [number, number]> {
  const made = expectedRequirements(project, expected);
  if ("errors" in made) return new Map();
  const turned = turnedParts({...project, requirements: made.requirements}, netlist.nets, {fixedConnectors: true});
  return new Map(made.requirements.components.flatMap(part => {
    const pair = turned.get(part.id);
    return pair ? [[part.ref, pair] as const] : [];
  }));
}

export function checkExpectedNets(project: ProjectFile, netlist: Netlist, expected: string[][], error: (message: string, unwired?: boolean) => void): void {
  const netOf = new Map<NetPin, Net>();
  for (const net of netlist.nets) {
    for (const pin of net.pins) netOf.set(pin, net);
  }
  const {listed: named, unreadable} = readExpectedNets([...netOf.keys()], expected, error);
  // The rest would be compared against a list that isn't what was meant.
  if (unreadable) {
    error(`expectNets wasn't compared with the board: fix the ${unreadable === 1 ? "entry" : `${unreadable} entries`} above first.`);
    return;
  }
  const turned = turnedLeads(project, netlist, expected);
  const byRef = pinsByRef([...netOf.keys()]);
  const listed = named.map(pins => pins.map(pin => {
    const pair = turned.get(pin.ref);
    return pair ? byRef.get(norm(pin.ref))?.find(other => other.pin === (pin.pin === pair[0] ? pair[1] : pair[0])) ?? pin : pin;
  }));
  const listedIn = new Map(listed.flatMap((pins, i) => pins.map(pin => [pin, i] as const)));
  // A problem names the board's pins: which of them the list has the other way round.
  const turnedNote = (pins: NetPin[]) => {
    const refs = [...new Set(pins.map(pin => pin.ref).filter(ref => turned.has(ref)))];
    if (!refs.length) return "";
    return ` (${joinList(refs)} ${refs.length === 1 ? "is" : "are"} in the other way round from the list, which is fine: the two leads are alike.)`;
  };

  listed.forEach((pins, i) => {
    const apart = groupBy(pins, pin => netOf.get(pin));
    if (apart.length < 2) return;
    error(`Missing connection: expectNets[${i}] should be one net, but on the board ${joinList(apart.map(pinSet))} aren't connected to each other.${turnedNote(pins)}`, true);
  });

  for (const net of netlist.nets) {
    if (net.pins.length < 2) continue;
    const together = groupBy(net.pins.filter(pin => listedIn.has(pin)), pin => listedIn.get(pin));
    const unlisted = net.pins.filter(pin => !listedIn.has(pin));
    if (together.length + unlisted.length < 2) continue;
    const groups = [
      ...together.map(pins => `${pinSet(pins)} (expectNets[${listedIn.get(pins[0])}])`),
      ...(unlisted.length ? [`${pinSet(unlisted)} (in no expected net)`] : []),
    ];
    error(`Extra connection: on the board, ${net.name ? `net ${net.name}` : "one net"} joins ${joinList(groups)}.${turnedNote(net.pins)}`);
  }
}

function groupBy<T, K>(items: T[], keyOf: (item: T) => K): T[][] {
  const groups = new Map<K, T[]>();
  for (const item of items) groups.set(keyOf(item), [...(groups.get(keyOf(item)) ?? []), item]);
  return [...groups.values()];
}
