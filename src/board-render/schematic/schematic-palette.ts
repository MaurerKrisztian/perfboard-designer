import {Font} from "../painter/painter";
import {SELECTION_COLOR} from "../palette";

// How a schematic is drawn: "dark" on the editor's dark bench, in the board's own colours
// (silkscreen white symbols, copper wires), and "light" on paper, for printing and downloads.
// Supplies are red and grounds blue in both, as the circuit view draws the rails.

export type SchematicTheme = "dark" | "light";

export interface SchematicPalette {
  background: string;
  grid: string;
  symbol: string;
  // A box's fill and edge.
  fill: string;
  edge: string;
  pinNumber: string;
  pinName: string;
  wire: string;
  label: string;
  labelEdge: string;
  power: string;
  ground: string;
  noConnect: string;
  // A pin's end with nothing on it yet.
  open: string;
  ref: string;
  title: string;
  text: string;
  selected: string;
  selectedFill: string;
  hovered: string;
  highlight: string;
}

export const SCHEMATIC_PALETTES: Record<SchematicTheme, SchematicPalette> = {
  dark: {
    background: "#0b1411",
    grid: "#22352d",
    symbol: "#e2e8f0",
    fill: "#111d18",
    edge: "#c3cec7",
    pinNumber: "#6f8279",
    pinName: "#a5b4ab",
    wire: "#d08c4c",
    label: "#edf2ec",
    labelEdge: "#d08c4c",
    power: "#f87171",
    ground: "#60a5fa",
    noConnect: "#93a3b8",
    open: "#e8b84a",
    ref: "#edf2ec",
    title: "#a5b4ab",
    text: "#c7d2cb",
    selected: SELECTION_COLOR,
    selectedFill: "#132a4a",
    hovered: "#7dd3fc",
    highlight: "#e879f9",
  },
  light: {
    background: "#ffffff",
    grid: "#e5e7eb",
    symbol: "#1f2933",
    fill: "#fffbeb",
    edge: "#1f2933",
    pinNumber: "#6b7280",
    pinName: "#374151",
    wire: "#15803d",
    label: "#111827",
    labelEdge: "#15803d",
    power: "#b91c1c",
    ground: "#1d4ed8",
    noConnect: "#1d4ed8",
    open: "#b45309",
    ref: "#111827",
    title: "#374151",
    text: "#374151",
    selected: "#0284c7",
    selectedFill: "#e0f2fe",
    hovered: "#0ea5e9",
    highlight: "#c026d3",
  },
};

export const SCHEMATIC_FONTS = {
  ref: {family: "sans", size: 12, weight: 700} as Font,
  title: {family: "sans", size: 11} as Font,
  pinName: {family: "sans", size: 10} as Font,
  pinNumber: {family: "mono", size: 8.5} as Font,
  label: {family: "sans", size: 11, weight: 700} as Font,
  text: {family: "sans", size: 12} as Font,
};

export const SCHEMATIC_LINE = 2;
export const SCHEMATIC_WIRE = 2;
