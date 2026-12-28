import type {AdvancedComponentDefinition} from "./advanced-component-definitions";
import {HOLE_PITCH_MM as pitch} from "./pitch";

// Formed leads on the perfboard grid. Axial envelopes include the exposed wire at both ends.
function footprint(steps: number, width: number, depth: number, count = 2) {
  const x = steps / 2, w = width / (2 * pitch), h = depth / (2 * pitch);
  return {
    pinOffsets: Array.from({length: count}, (_, i) => ({dx: i * steps / (count - 1), dy: 0})),
    bodyOutline: [{dx: x-w, dy: -h}, {dx: x+w, dy: -h}, {dx: x+w, dy: h}, {dx: x-w, dy: h}],
    pinLabelOffset: {dx: 0, dy: -h - 0.32}, iconFillsBody: true, freeFormValue: true,
  };
}

const axial = (steps: number, depth: number) => footprint(steps, steps * pitch + 1, depth);

export const DISCRETES: AdvancedComponentDefinition[] = [
  {
    id: "ir-led", name: "IR Emitter LED (5 mm)", refPrefix: "D", fallbackLabel: "IR", category: "semiconductors.diodes",
    keywords: ["infrared", "transmitter", "remote"], symbol: "led", pinLabels: ["K", "A"], buildStage: "medium", ...footprint(1, 5.8, 5.8),
  },
  {
    id: "photodiode", name: "Photodiode (flat, 5.08 mm)", refPrefix: "D", fallbackLabel: "PD", category: "semiconductors.diodes",
    keywords: ["light sensor", "photodetector", "photo diode"], symbol: "photodiode", pinLabels: ["K", "A"], buildStage: "small", ...footprint(2, 6, 5),
  },
  {
    id: "drum-inductor", name: "Radial Drum Core Inductor (8 mm)", refPrefix: "L", fallbackLabel: "L", category: "passives",
    keywords: ["coil", "choke", "power"], symbol: "inductor", unit: "H", buildStage: "medium", ...footprint(2, 8, 8),
  },
  ...[5, 10].map((watts): AdvancedComponentDefinition => ({
    id: `cement-resistor-${watts}w`, name: `Ceramic Cement Power Resistor (${watts}W)`, refPrefix: "R", fallbackLabel: `${watts}W`,
    category: "passives.resistors", keywords: ["wirewound", "sand", "square"], symbol: "resistor", unit: "Ω", buildStage: "medium",
    ...axial(watts === 5 ? 11 : 16, watts === 5 ? 9 : 10),
  })),
  {
    id: "pptc", name: "Resettable Fuse (PPTC, 5.08 mm)", refPrefix: "F", fallbackLabel: "PPTC", category: "passives.protection",
    keywords: ["polyfuse", "polyswitch", "polymer", "overcurrent"], symbol: "fuse", buildStage: "medium", ...footprint(2, 8, 3),
  },
  {
    id: "toroidal-inductor", name: "Toroidal Inductor (16 mm, flat, approximate)", approximateFootprint: true, refPrefix: "L", fallbackLabel: "L", category: "passives",
    keywords: ["toroid", "induction coil", "choke", "power"], symbol: "inductor", unit: "H", buildStage: "medium", ...footprint(4, 16, 16),
  },
  {
    id: "toroidal-inductor-upright", name: "Toroidal Inductor (16 mm, upright, approximate)", approximateFootprint: true, refPrefix: "L", fallbackLabel: "L", category: "passives",
    keywords: ["toroid", "induction coil", "choke", "power", "vertical", "standing", "on edge"], symbol: "inductor", unit: "H",
    buildStage: "tall", ...footprint(2, 16, 6.2),
  },
  {
    id: "tantalum-capacitor", name: "Tantalum Capacitor (dipped, 2.54 mm)", refPrefix: "C", fallbackLabel: "Ta", category: "passives.capacitors",
    keywords: ["polarized", "bead"], symbol: "polarized-capacitor", pinLabels: ["+", "−"], unit: "F", buildStage: "small", ...footprint(1, 5, 3.5),
  },
  {
    id: "sip-network", name: "Resistor Network (SIP-8, 7 bussed)", refPrefix: "RN", fallbackLabel: "7×R", category: "passives.resistors",
    keywords: ["array", "pull-up", "common", "sil"], pinLabels: ["COM", "R1", "R2", "R3", "R4", "R5", "R6", "R7"],
    unit: "Ω", buildStage: "small", ...footprint(7, 20.32, 2.5, 8),
  },
  {
    id: "tvs-diode", name: "TVS Diode (unidirectional, axial)", refPrefix: "D", fallbackLabel: "TVS", category: "semiconductors.diodes",
    keywords: ["transient voltage suppressor", "surge", "protection"], symbol: "tvs", pinLabels: ["A", "K"], buildStage: "low", ...axial(5, 3.6),
  },
  {
    id: "supercapacitor", name: "Supercapacitor (radial, 12.5 mm)", refPrefix: "C", fallbackLabel: "EDLC", category: "passives.capacitors",
    keywords: ["supercap", "ultracapacitor", "double layer", "edlc"], symbol: "polarized-capacitor", pinLabels: ["−", "+"], unit: "F", buildStage: "tall", ...footprint(2, 12.5, 12.5),
  },
  {
    id: "ferrite-bead", name: "Ferrite Bead (axial)", refPrefix: "FB", fallbackLabel: "FB", category: "passives",
    keywords: ["emi", "filter", "choke"], symbol: "ferrite", buildStage: "low", ...axial(4, 3.5),
  },
  {
    id: "ptc-thermistor", name: "PTC Thermistor (disc, 5.08 mm)", refPrefix: "RT", fallbackLabel: "PTC", category: "passives.resistors",
    keywords: ["positive temperature coefficient", "thermal", "sensor"], symbol: "thermistor", unit: "Ω", buildStage: "medium", ...footprint(2, 8, 3.6),
  },
  {
    id: "air-core-inductor", name: "Air Core Inductor (horizontal, 12.7 mm, approximate)", approximateFootprint: true, refPrefix: "L", fallbackLabel: "L", category: "passives",
    keywords: ["coil", "rf", "radio"], symbol: "inductor", unit: "H", buildStage: "small", ...axial(5, 6),
  },
];
