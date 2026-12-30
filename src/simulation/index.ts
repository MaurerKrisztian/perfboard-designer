// The circuit simulator: a project file in, a running circuit out. Everything outside this folder
// uses it through this file alone, and nothing in it knows of the editor, a screen or an agent.

export type {NetworkAsk, NetworkEvent} from "../emulator";
export {ledColorOf} from "./models/diodes";
export type {ScreenPicture, SimAction, SimControl, SimLight, SimLimit, SimScreen, SimTalk} from "./models/part-builder";
export type {NoFirmware, SimulationPrograms} from "./models/programs";
export type {SerialOutput} from "./models/serial-text";
export {quantity} from "./models/values";
export type {SimNet, SimNetlist, SimPart, SimPin, SimPlace, SimulationSource} from "./netlist/netlist";
export {simulationNetlist, simulationSources} from "./netlist/netlist";
export {type Behaviour, isAlike} from "./run/behaviour";
export type {RunNotice, Stop} from "./run/bench-run";
export {compareSources, type Comparison, type Done, type Effect, isWiredAlike} from "./run/compare";
export {conductorsOf, currentIn, type SimConductor} from "./run/conductors";
export {explain, type SimulationNotice} from "./run/explain";
export {type Trial, tryControls} from "./run/explore";
export {columns, measure, type Measurement, sineIn, type Trace, valueAt} from "./run/measure";
export {CircuitNames, listed, PlanError} from "./run/names";
export {programmableParts, type ProgrammablePart} from "./run/programs";
export type {NetReading, PinReading, Reading, SignalReading} from "./run/readings";
export type {Probe, SimulationCircuit, SimulationFrame, SimulationMemory, SimulationSettings} from "./run/simulation";
export {seenBrightness} from "./run/meter";
export {type Recorder, Simulation} from "./run/simulation";
export type {AddedSupply, SignalWave} from "./run/sources";
export type {SimSupply, SupplyEnd} from "./run/supplies";
export {type Corner, runSweep, type SweepPlan, type SweepReport} from "./run/sweep";
export {type Expectation, freeInputs, QUANTITIES, type Quantity, settingsFor, type TestAction, type TestPlan, type TrialSettings, type TrialSignal} from "./run/test-plan";
export {type CheckResult, type PlotTrace, runTest, type SupplyReading, type TestReport, type TestRun, type TestStage} from "./run/testbench";
export type {PinPlace, WiringDifference} from "./run/wiring";
