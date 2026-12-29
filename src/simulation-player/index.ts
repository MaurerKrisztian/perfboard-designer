// A circuit running on a page: the simulator (src/simulation/) in a worker of its own, what it does drawn
// over the circuit's picture (src/simulation-view/), its scope, its sound, and what's there to work on it.
// It's what the editor's Simulate mode (src/features/simulation/) and the shared board's page
// (src/view-page/) have in common, so it knows of neither: no editor state, no page of its own, only the
// canvases it's handed.
export {type ProbePlace, probesOn, type ScopeChannel, withChannel, withoutChannel} from "./channels";
export {controlMatters, hintFor, knobText, shareOf, valueAtShare, workByHand} from "./controls";
export type {ProgramNetwork} from "./network";
export {SimulationPicture} from "./picture";
export {PlayedCircuit, type PlayedListener} from "./played";
export {type LoadedProgram, ProgramTexts} from "./programs";
export {plottedIn, type SerialLine, SerialLog} from "./serial";
export {channelText, largest, Scope, type ScopeReading, type ScopeRow, type ScopeSettings, spanText} from "./scope";
export {SimulationSound} from "./sound";
export {circuitTime, type SpeedAdvice, speedAdvice, SPEEDS, speedText} from "./speed";
export {type RunsNow, WebBrowser} from "./web-page/browser";
export {placeBeside, type PointerPlace} from "./tip";
