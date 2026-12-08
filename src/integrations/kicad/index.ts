import type {NetlistFormat} from "../netlist-format";
import {looksLikeKicadNetlist, readKicadNetlist} from "./kicad-netlist";
import {kicadFootprintPins, kicadNetName, suggestKicadPart} from "./kicad-parts";

// KiCad's netlists (Schematic Editor › File › Export › Netlist, in KiCad's own format).
export const KICAD: NetlistFormat = {
  id: "kicad",
  name: "KiCad",
  extensions: [".net"],
  sniff: looksLikeKicadNetlist,
  read: readKicadNetlist,
  suggest: suggestKicadPart,
  footprintPins: kicadFootprintPins,
  netName: kicadNetName,
  // KiCad's libraries: a diode's or LED's pad 1 is its cathode, a polarized capacitor's its +.
  polarizedPads: ["1", "2"],
};
