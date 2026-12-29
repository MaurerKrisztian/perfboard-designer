import {microcontrollers, pageServers} from "../../features/programs";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {openProgram, openWebPage} from "../program/program-store";

/** Opens the program editor on a part of the circuit, for one that takes a program. */
export function ProgramLink({part, label}: {part: string; label?: string}) {
  const takesOne = useEditor(() => microcontrollers().some(item => item.part === part));
  const serves = useEditor(() => pageServers().some(item => item.part === part));
  if (!takesOne) return null;
  if (label) return <button type="button" className="sim-link" onClick={() => openProgram(part)}>{label}</button>;
  return (
    <span className="sim-programs">
      {serves && <button type="button" className="sim-program" title="The web page its sketch serves" onClick={() => openWebPage(part)}><Icon name="web"/>Web page</button>}
      <button type="button" className="sim-program" title="What it does, as an Arduino sketch (U)" onClick={() => openProgram(part)}><Icon name="code"/>Program</button>
    </span>
  );
}
