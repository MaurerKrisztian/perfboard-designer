// Draws a running circuit (src/simulation/) over its picture: the board, the breadboard or the
// schematic. Everything outside this folder uses it through this file alone. It draws on canvases it's
// given and knows of no page and no editor, so the editor's Simulate mode and the reading page share it.

export {css, type Rgb, type VoltageScale, voltageColor} from "./colors";
export {drawScreen, type ScreenSize} from "./draw-screens";
export {controlAt, pinMeant, type SceneHit, thingAt} from "./hit";
export {type SimulationFocus, type SimulationLook, SimulationPainter} from "./painter";
export {
  figure, inwardPin, netReading, netTitle, partReading, partSummary, pinReading, positionNames, type Reading, readingAt, sentence, shortAmps,
  shortHertz, shortVolts, suppliedBy, voltsRead, wireReading,
} from "./readings";
export type {SceneAction, SceneControl, SceneLamp, SceneScreen} from "./places";
export {type SceneConductor, type ScenePart, simulationScene, type SimulationScene} from "./scene";
export {lastRise, roundUp, ScopePicture, type ScopeTrace, type ScopeView} from "./scope";
export type {PictureView, SimulationCanvases} from "./surface";
