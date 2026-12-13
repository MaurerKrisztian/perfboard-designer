import {SchematicState} from "../../state/SchematicState";
import {armLabel, armNetLabel, armPowerPort, pickSchematicTool} from "../../features/schematic/schematic-tools";
import type {IconName} from "../components/Icon";

// The schematic's tools as the tool rail, the phone's rows and the symbol palette offer them: what
// each is, how it's picked and when it's the one armed.

export type SchematicPick = "select" | "wire" | "net" | "power" | "ground" | "no-connect" | "text" | "erase";

export interface SchematicPickEntry {
  pick: SchematicPick;
  icon: IconName;
  label: string;
  title: string;
  key?: string;
}

export const SCHEMATIC_PICKS: Record<SchematicPick, SchematicPickEntry> = {
  select: {pick: "select", icon: "select", label: "Select", title: "Select, move and pan (Esc)"},
  wire: {pick: "wire", icon: "wire", label: "Wire", title: "Wire: click a pin's end, click to bend, end on a pin or a wire (W)", key: "W"},
  net: {pick: "net", icon: "net-label", label: "Label", title: "Net label: wires with the same label are joined, wherever they are (L)", key: "L"},
  power: {pick: "power", icon: "power-port", label: "Power", title: "Power port: +5V, VCC… every port with the same name is one supply (P)", key: "P"},
  ground: {pick: "ground", icon: "ground", label: "Ground", title: "Ground: every ground is joined (G)", key: "G"},
  "no-connect": {pick: "no-connect", icon: "no-connect", label: "Unused", title: "Mark a pin unused: nothing is to connect to it (Q)", key: "Q"},
  text: {pick: "text", icon: "text", label: "Text", title: "Words on the schematic: a title, a note (T)", key: "T"},
  erase: {pick: "erase", icon: "eraser", label: "Erase", title: "Erase what you click (E)", key: "E"},
};

export function pickSchematic(pick: SchematicPick) {
  const tool = SchematicState.tool;
  const armedLabel = tool.kind === "label" ? tool.label : undefined;
  switch (pick) {
    case "net":
      if (armedLabel === "net") pickSchematicTool("select");
      else void armNetLabel();
      return;
    case "power":
      if (armedLabel === "power") pickSchematicTool("select");
      else void armPowerPort();
      return;
    case "ground":
      if (armedLabel === "ground") pickSchematicTool("select");
      else void armLabel("ground", "GND");
      return;
    default:
      pickSchematicTool(pick);
  }
}

// Which pick the armed tool is (a symbol being placed is none of them).
export function armedPick(): SchematicPick | undefined {
  const tool = SchematicState.tool;
  if (tool.kind === "label") return tool.label;
  if (tool.kind === "symbol" || tool.kind === "paste") return undefined;
  return tool.kind;
}
