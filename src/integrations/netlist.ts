// A schematic's netlist, whichever program drew it: its parts and which of their pads each net
// joins. Each format (a folder here, kicad/ for KiCad's) reads its own files into this, and the rest
// of src/integrations works from it alone, so nothing here knows any one program.

// Thrown for a file that isn't a netlist that can be read. The message is shown to the user.
export class NetlistImportError extends Error {}

// One pin of a part's symbol.
export interface SchematicPin {
  // The pad it lands on: "1", "8", "A1".
  pad: string;
  // As the symbol names it ("K", "VCC", "/RST"); absent when it's unnamed.
  name?: string;
}

export interface SchematicPart {
  // The reference designator: R1, U2.
  ref: string;
  value: string;
  // Its footprint: its name ("R_Axial_DIN0207_L6.3mm_D2.5mm_P10.16mm_Horizontal") and the library
  // it's from ("Resistor_THT"), when the schematic gives one.
  footprint?: string;
  footprintLibrary?: string;
  // The symbol it was drawn with: its name ("R") and library ("Device").
  symbol?: string;
  symbolLibrary?: string;
  description?: string;
  // Its fields and properties by name, as text ("" for a flag).
  properties: Record<string, string>;
  // Its symbol's pins, when the file lists them: a pin on no net is still a pad.
  pins: SchematicPin[];
}

// A part's pad on a net.
export interface SchematicNode {
  ref: string;
  pad: string;
  // The pin's name, when it has one ("K", "VCC").
  name?: string;
  // The schematic marks it to be left unconnected.
  noConnect?: boolean;
}

export interface SchematicNet {
  // As the schematic names it, made-up names and all ("GND", "/VPP_ON", "Net-(R1-Pad2)").
  name: string;
  nodes: SchematicNode[];
}

export interface SchematicNetlist {
  // The schematic's title, when it has one, and the program that wrote the file, as people know it
  // ("KiCad 8.0.1").
  title?: string;
  tool?: string;
  parts: SchematicPart[];
  nets: SchematicNet[];
}
