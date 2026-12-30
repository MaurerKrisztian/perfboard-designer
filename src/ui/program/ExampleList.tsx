import {type ReactNode, useMemo} from "react";
import type {ProgrammedPart} from "../../features/programs";
import type {SimNetlist} from "../../features/simulation/simulation-programs";
import {type Device, devicesOn, examplesFor, fitsCircuit, fittedSketch, type SketchExample, starterSketch} from "../../sketches";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";

// Sketches to start from: one written for the circuit the microcontroller is in, and ready-made ones,
// first those the circuit has the parts for.

/** A sketch picked, and what to call it: "circuit" for the one written for it. */
export interface PickedSketch {
  id: string;
  name: string;
  code: string;
}

export function useSketches({part, board}: ProgrammedPart, netlist: SimNetlist | undefined) {
  return useMemo(() => {
    const devices = netlist ? devicesOn(netlist, part, board) : [];
    return {devices, starter: netlist && starterSketch(netlist, part, board)};
  }, [part, board, netlist]);
}

/** What a sketch for the circuit uses, in words: "D1, SW1 and M1". */
export function worksWith(devices: readonly Device[]): string {
  const refs = [...new Set(devices.map(({part}) => part.ref))];
  if (refs.length <= 1) return refs[0] ?? "";
  if (refs.length > 6) return `${refs.slice(0, 5).join(", ")} and ${refs.length - 5} more`;
  return `${refs.slice(0, -1).join(", ")} and ${refs[refs.length - 1]}`;
}

interface ExampleListProps {
  mcu: ProgrammedPart;
  devices: readonly Device[];
  starter?: string;
  onPick: (sketch: PickedSketch) => void;
}

export function ExampleList({mcu: {ref, board}, devices, starter, onPick}: ExampleListProps) {
  const offered = useMemo(() => examplesFor(board), [board]);
  const wired = offered.filter(example => example.needs.length && fitsCircuit(example, devices, board));
  const others = offered.filter(example => !wired.includes(example));
  const row = (example: SketchExample, fits = false) => (
    <Row key={example.id} name={example.name} about={example.about} fits={fits}
      side={!fits && example.needs.length > 0 && <small>Needs {example.needs.join(" and ")}</small>}
      onClick={() => onPick({id: example.id, name: example.name, code: fittedSketch(example, devices, board)})}/>
  );
  return (
    <div className="example-list">
      {(starter || wired.length > 0) && (
        <section>
          <h4>For this circuit</h4>
          {starter && (
            <Row name="Written for this circuit" about={`It uses ${worksWith(devices)} as they’re wired.`} fits onClick={() => onPick({id: "circuit", name: `The sketch for ${ref}`, code: starter})}/>
          )}
          {wired.map(example => row(example, true))}
        </section>
      )}
      {[...new Set(others.map(({group}) => group))].map(group => (
        <section key={group}>
          <h4>{group}</h4>
          {others.filter(example => example.group === group).map(example => row(example))}
        </section>
      ))}
    </div>
  );
}

function Row({name, about, side, fits, onClick}: {name: string; about: string; side?: ReactNode; fits?: boolean; onClick: () => void}) {
  return (
    <button type="button" className={cx("example-row", fits && "is-fitting")} onClick={onClick}>
      <span className="example-name">{name}</span>
      <span className="example-about">{about}</span>
      {side && <span className="example-side">{side}</span>}
      {fits && <Icon name="check"/>}
    </button>
  );
}
