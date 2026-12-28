import type {AdvancedComponentDefinition as Part} from "./advanced-component-definitions";
import {HOLE_PITCH_MM as pitch} from "./pitch";

// Body dimensions in mm. The centre may sit away from the lead row (e.g. side-entry sockets).
function body(width: number, depth: number, cx: number, cz = 0) {
  const x = cx / pitch, z = cz / pitch, w = width / (2 * pitch), h = depth / (2 * pitch);
  return {
    bodyOutline: [{dx: x-w, dy: z-h}, {dx: x+w, dy: z-h}, {dx: x+w, dy: z+h}, {dx: x-w, dy: z+h}],
    iconOffset: {dx: x, dy: z}, iconFillsBody: true, pinLabelOffset: {dx: 0, dy: z-h-0.32},
  };
}

function row(count: number, width: number, depth: number, steps = 1, cz = 0) {
  return {
    pinOffsets: Array.from({length: count}, (_, i) => ({dx: i * steps, dy: 0})),
    ...body(width, depth, (count - 1) * steps * pitch / 2, cz),
  };
}

const ANGLED_HEADER_SIZES = [2, 3, 4, 5, 6, 8, 10];

function header(count: number, female: boolean): Part {
  const kind = female ? "female" : "male";
  return {
    id: `angled-${kind}-${count}`, name: `Right-angle ${female ? "Female" : "Male"} Header (1×${count}, 2.54 mm)`,
    category: "connectors", refPrefix: "J", fallbackLabel: female ? "SOCK" : "HDR", buildStage: "sockets",
    keywords: ["right angle", "90 degree", "horizontal", "dupont", kind + " header", count + "-pin", female ? "socket" : "pin header"],
    connector: female ? "socket" : "pin", front: {side: "down", what: female ? "socket openings" : "pins"},
    ...row(count, count * pitch, 10.6, 1, 4.7),
  };
}

export const THROUGH_HOLE_PARTS: Part[] = [
  ...ANGLED_HEADER_SIZES.flatMap(n => [header(n, false), header(n, true)]),
  {
    id: "test-loop", name: "Test Point (single-pin loop)", category: "connectors", refPrefix: "TP", fallbackLabel: "TP",
    keywords: ["test loop", "probe", "testpoint", "oscilloscope", "multimeter"], buildStage: "small", ...row(1, 3.2, 3.2),
  },
  {
    id: "reed-switch", name: "Reed Switch (NO, 14 mm glass)", category: "switches", refPrefix: "SW", fallbackLabel: "REED",
    keywords: ["magnetic", "door", "normally open"], symbol: "switch", buildStage: "low", ...row(2, 26.4, 2.3, 10),
  },
  {
    id: "a3144", name: "Hall Effect Sensor (A3144, formed)", category: "sensors", refPrefix: "U", fallbackLabel: "A3144",
    keywords: ["magnetic", "hall switch", "proximity", "3144"], pinLabels: ["VCC", "GND", "OUT"], buildStage: "small", ...row(3, 5.8, 1.7),
  },
  {
    id: "phototransistor", name: "Phototransistor (NPN, 5 mm)", category: "sensors", refPrefix: "Q", fallbackLabel: "PHOTO",
    keywords: ["infrared", "optical", "light sensor", "photo transistor"], pinLabels: ["E", "C"], buildStage: "medium", ...row(2, 5.8, 5.8),
  },
  {
    id: "limit-switch", name: "Microswitch (SPDT limit switch, lever, formed)", category: "switches", refPrefix: "SW", fallbackLabel: "LIMIT",
    keywords: ["endstop", "end stop", "micro switch", "snap action"], pinLabels: ["COM", "NC", "NO"],
    ...row(3, 16, 6.1, 2),
  },
  {
    // Component side. The adapter brings the native 12 × 12.2 mm contact pattern out to grid holes.
    id: "songle-srd-05vdc-sl-c", name: "Songle SRD-05VDC-SL-C Relay (SPDT, needs a grid adapter, approximate)", approximateFootprint: true, category: "outputs", refPrefix: "K", fallbackLabel: "SRD",
    keywords: ["5v", "standalone", "coil", "power relay", "songle relay"], buildStage: "tall",
    pinOffsets: [{dx: 0, dy: 0}, {dx: 1, dy: 3}, {dx: 7, dy: 3}, {dx: 7, dy: -3}, {dx: 1, dy: -3}],
    pinLabels: ["COM", "A1", "NO", "NC", "A2"],
    pinLabelOffsets: [{dx: -1.35, dy: 0}, {dx: 0, dy: 0.9}, {dx: 0, dy: 0.9}, {dx: 0, dy: -0.9}, {dx: 0, dy: -0.9}],
    ...body(22, 18, 3.5 * pitch),
  },
  {
    id: "tl431", name: "TL431 Adjustable Voltage Reference (TO-92, formed)", category: "ics.power", refPrefix: "U", fallbackLabel: "TL431",
    // TI LP pin 1 (K) is on the right with the flat face toward the viewer.
    keywords: ["shunt", "programmable", "regulator"], pinLabels: ["K", "A", "REF"], buildStage: "small",
    pinOffsets: [{dx: 0, dy: 0}, {dx: -1, dy: 0}, {dx: -2, dy: 0}], ...body(5.8, 3.8, -pitch, -0.5),
  },
  {
    id: "horizontal-trimmer", name: "Horizontal Trimmer Potentiometer (Bourns 3386T, top adjust, inline)", category: "passives.resistors", refPrefix: "RV", fallbackLabel: "TRIM",
    keywords: ["trimpot", "preset", "single turn", "variable resistor"], pinLabels: ["CCW", "W", "CW"], symbol: "potentiometer",
    // Mirror the underside drawing vertically for a top view with pin 1 on the left.
    unit: "Ω", freeFormValue: true, buildStage: "small", ...row(3, 9.53, 9.53, 1, 9.53 / 2 - 0.76),
  },
  ...(["2", "cc", "ca"] as const).map((kind): Part => ({
    id: `bicolor-led-${kind}`, category: "semiconductors.diodes", refPrefix: "D", fallbackLabel: "RG",
    name: `Bicolor LED (red/green, ${kind === "2" ? "2-pin" : kind === "cc" ? "3-pin common cathode" : "3-pin common anode"})`,
    keywords: ["bi-color", "dual color", "two colour", "5mm", kind === "2" ? "antiparallel" : kind],
    pinLabels: kind === "2" ? ["R+/G−", "G+/R−"] : ["R", kind === "cc" ? "K" : "A", "G"],
    buildStage: "medium", ...row(kind === "2" ? 2 : 3, 5.8, 5.8),
  })),
  {
    id: "jst-ph-2", name: "JST-PH Connector (2-pin, formed)", category: "connectors", refPrefix: "J", fallbackLabel: "PH2",
    keywords: ["jst ph", "battery", "lipo", "2mm", "b2b-ph"], connector: "jst", ...row(2, 6, 4.5),
  },
];
