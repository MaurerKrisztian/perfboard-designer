import type {SimulationCircuit} from "../../simulation";
import {PartState} from "../../state/PartState";
import {SchematicState} from "../../state/SchematicState";
import {SelectionState} from "../../state/SelectionState";
import {requestRedraw} from "../redraw-request";
import {editSymbol} from "../schematic/schematic-actions";
import {setSelectedComponentValue} from "../standard-components/standard-component-actions";
import {shownSide} from "./simulation-sides";

// The running circuit's parts and the editor's selection are the same parts: one picked in the panel is
// picked on the picture, and the other way round. A symbol's id is its part's (project-file/component-ids.ts).

const onSchematic = () => shownSide()?.name === "schematic";
const boardPart = (id: string) => PartState.parts.find(part => part.instanceId === id);

/** The one part selected on the side that shows, by its id. */
export function selectedPartId(): string | undefined {
  if (!onSchematic()) return SelectionState.part?.instanceId;
  const [first, ...more] = SchematicState.selected;
  return first?.kind === "symbol" && !more.length ? first.id : undefined;
}

export function selectSimulatedPart(id: string) {
  if (onSchematic()) {
    if (SchematicState.current?.symbols.some(symbol => symbol.id === id)) SchematicState.selected = [{kind: "symbol", id}];
  } else {
    const part = boardPart(id);
    if (part) SelectionState.select([part], []);
  }
  requestRedraw();
}

/** Whether a part has a value to change: what a resistor's worth, not which chip it is. */
export function hasValue(circuit: SimulationCircuit, index: number): boolean {
  const part = circuit.parts[index];
  return part.kind !== "ic" && (part.value !== undefined || /resistor|capacitor|inductor|potentiometer|trimmer|zener|fuse|thermistor|crystal|resonator/.test(part.definitionId ?? ""));
}

/** Asks for another value, as the editor does: the circuit goes on with it as soon as it's given. */
export function changePartValue(id: string) {
  selectSimulatedPart(id);
  if (onSchematic()) editSymbol(id);
  else void setSelectedComponentValue();
}
