// Sketches for circuits: what's wired to a microcontroller's pins, in words, a sketch written for it, and
// ready-made ones that take their pins from it. Pure: a circuit in, words and code out.
export {type Device, devicesOn, type Role} from "./devices";
export {examplesFor, fitsCircuit, fittedSketch, hasOwnLed, SKETCH_EXAMPLES, type SketchExample} from "./examples";
export {starterSketch} from "./starter";
export {type WiredPin, wiredPins, wiredTo} from "./wiring";
