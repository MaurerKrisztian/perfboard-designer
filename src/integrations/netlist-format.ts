import type {SchematicNetlist} from "./netlist";
import type {PartFacts, Suggestion} from "./part-choices";

// A netlist format: what one program (KiCad, …) brings to the import. Each is a folder of its own
// here (kicad/), listed in formats.ts, and is all the import knows of that program: reading its
// files, and its own names for footprints, symbols and nets. Everything else (matching parts,
// mapping pads to pins, building the requirements, the editor's dialog) is shared.
//
// A new format: a folder with its reader and its matching rules, exporting one NetlistFormat, and a
// line in formats.ts. It imports only the shared modules here, src/project-file and src/parts.

export interface NetlistFormat {
  // Short and fixed, for analytics ("kicad").
  id: string;
  // As people know the program: "Import from KiCad".
  name: string;
  // The extensions of its netlist files (".net"), for the file picker and a dropped file.
  extensions: string[];
  // Whether `text` reads as one of its netlists, at a glance (before it's read in full).
  sniff(text: string): boolean;
  // Reads a netlist, throwing NetlistImportError, with a message for the user, for a file it can't
  // read (one of its other files, say, with what to export instead).
  read(text: string): SchematicNetlist;
  // What a part most likely is, by the program's own names for footprints and symbols; undefined
  // leaves it to the shared rules (a chip its value names, its ref's letters, its pins).
  suggest(part: PartFacts): Suggestion | undefined;
  // How many pins a footprint's name says the part has ("DIP-8_W7.62mm": 8); 0 when it doesn't say.
  footprintPins?(footprint: string): number;
  // A net's name as a required net's, or undefined for a name the program made up ("Net-(R1-Pad2)").
  netName(name: string): string | undefined;
  // The pads of an unnamed polarized two-lead part: the cathode's or +'s, then the other's. KiCad's
  // libraries put a diode's cathode and a capacitor's + on pad 1.
  polarizedPads?: [string, string];
}

// A netlist read, and the format it was read as.
export interface NetlistRead {
  format: NetlistFormat;
  netlist: SchematicNetlist;
}
