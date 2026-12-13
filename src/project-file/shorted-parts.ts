import {computeNets, Net, Netlist, NetPin} from "./nets";
import {ProjectFile} from "./project-file";
import {shortedRails} from "./rails";

// Two-lead parts shorted out: both leads on one net, so current goes round the part, not through
// it, and it does nothing in the circuit. A wire joins them (often one ending a hole off), or on a
// stripboard a strip does (the part laid along it, no cut between its leads). From a project and
// its nets alone, like the nets themselves, so the editor's Nets panel, the project PDF and the
// MCP server's validate_project report the same parts. Only two-lead parts are judged: a chip's
// or module's pins often share a net on purpose (a 555's 2 and 6, a header's GND pins). Nor are
// those on a net joining supply rails (shortedRails()): that short is the one to report, and the
// parts across the supply (decoupling capacitors, say) are shorted out only by it.

export interface ShortedPart {
  ref: string;
  net: Net;
  // Its two leads.
  pins: NetPin[];
  // A stripboard's strip (or a breadboard's strip of five) joins them by itself, with no wire: the
  // part lies along it.
  byStrip: boolean;
}

export function shortedParts(project: ProjectFile, netlist: Netlist): ShortedPart[] {
  const railShorts = new Set(shortedRails(project, netlist).map(short => short.net));
  let copper: Netlist | undefined;
  // What the strips join with no wires (nor solder paths) at all.
  const stripJoins = (pins: NetPin[]) => {
    if (project.board.type !== "stripboard" && project.board.type !== "breadboard") return false;
    copper ??= computeNets({...project, wires: []});
    const nets = pins.map(pin => copper?.netAt(pin.at));
    return !!nets[0] && nets.every(net => net === nets[0]);
  };
  const found: ShortedPart[] = [];
  for (const net of netlist.nets) {
    if (railShorts.has(net)) continue;
    const byPart = new Map<string, NetPin[]>();
    for (const pin of net.pins) {
      if (pin.kind === "standard-component") byPart.set(pin.ref, [...(byPart.get(pin.ref) ?? []), pin]);
    }
    for (const [ref, pins] of byPart) if (pins.length > 1) found.push({ref, net, pins, byStrip: stripJoins(pins)});
  }
  return found;
}
