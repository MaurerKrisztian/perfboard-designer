import type {SimulationCircuit, SimulationFrame} from "../simulation";
import {mix, type Rgb, type VoltageScale, voltageColor} from "./colors";
import {shineOf} from "./draw-lamps";
import {dotSpacing} from "./draw-metal";
import {dotStrength, type Flow} from "./flow";
import type {SimulationScene} from "./scene";

// What a picture of a running circuit in 3D is made from: where the metal its currents run through, its
// pins and its lamps are on the board, and at every frame their colours, how bright they are and where
// the dots have got to. Places and numbers alone: whatever draws it needn't know of circuits, and nothing
// here knows how it's drawn.

const WHITE: Rgb = [255, 255, 255];

/** Where everything is, which stays the same until the circuit changes. */
export function solidOf(scene: SimulationScene, circuit: SimulationCircuit) {
  return {
    metal: scene.conductors.map(({points, length, width, under, kind, wire, part}) => ({
      points, length, width, under, ...(kind === "part" && part !== undefined ? {part: circuit.parts[part].ref} : wire === undefined ? {} : {wire}),
    })),
    motors: circuit.actions.flatMap(({kind, part}, action) => kind === "spin" ? [{ref: circuit.parts[part].ref, action}] : []),
    slides: scene.controls.flatMap(({part, control}) => circuit.parts[part].definitionId === "slide-switch"
      ? [{ref: circuit.parts[part].ref, control}] : []),
    pins: scene.parts.flatMap(({pins}) => pins),
    lamps: scene.lamps.map(({part, whole, at, radius, bar}) => ({part: circuit.parts[part].ref, whole: !!whole, at, radius, ...(bar ? {bar} : {})})),
  };
}

/** How it stands, in the same order. `lit`: a net to show brighter than the rest. */
export function solidFrame(
  scene: SimulationScene, circuit: SimulationCircuit, flow: Flow, colors: Rgb[], frame: SimulationFrame, scale: VoltageScale,
  {voltages, currents, lit}: {voltages: boolean; currents: boolean; lit?: number},
) {
  const spacing = dotSpacing(scene);
  const nets = circuit.nets.map((_, net) => {
    const color = voltageColor(frame.volts[net], scale);
    return net === lit ? mix(color, WHITE, 0.5) : color;
  });
  return {
    ...(voltages ? {metal: scene.conductors.map(({net}) => nets[net]), pins: circuit.parts.flatMap(({pins}) => pins.map(({net}) => nets[net]))} : {}),
    controls: frame.controls,
    starts: scene.conductors.map(({chain, along}) => (((flow.travelled[chain] - along) % spacing) + spacing) % spacing),
    strengths: scene.conductors.map(({chain}) => currents ? dotStrength(flow.amps[chain]) : 0),
    spacing,
    lamps: scene.lamps.map(lamp => shineOf(lamp, colors, frame.lights)),
  };
}
