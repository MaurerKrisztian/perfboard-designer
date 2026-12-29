import {microcontrollers} from "../../features/programs";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {openProgram} from "../program/program-store";

/** Opens the program editor on a part of the circuit, for one that takes a program. */
export function ProgramLink({part, label}: {part: string; label?: string}) {
  const takesOne = useEditor(() => microcontrollers().some(item => item.part === part));
  if (!takesOne) return null;
  return label
    ? <button type="button" className="sim-link" onClick={() => openProgram(part)}>{label}</button>
    : <button type="button" className="sim-program" title="What it does, as an Arduino sketch (U)" onClick={() => openProgram(part)}><Icon name="code"/>Program</button>;
}
