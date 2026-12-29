import {microcontrollers} from "../../features/programs";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {useShortcut} from "../hooks/use-shortcut";
import {cx} from "../lib/class-names";
import {useStore} from "../lib/store";
import {programStore, toggleProgram} from "./program-store";
import "./program-dock.css";

// The header's Code button, there once the project has a microcontroller: it opens the program editor and
// closes it again.
export function ProgramButton() {
  return useEditor(() => microcontrollers().length > 0) ? <CodeButton/> : null;
}

function CodeButton() {
  const open = useStore(programStore, ({open}) => open);
  useShortcut("u", "Program the microcontroller.", () => toggleProgram());
  return (
    <button type="button" id="programBtn" className={cx("program-btn", open ? "active-mode" : "btn-quiet")} aria-expanded={open} aria-controls="programPanel"
      title={open ? "Close the program editor (U)" : "Write what the microcontroller does, as an Arduino sketch, and run it in the circuit (U)"} onClick={() => toggleProgram()}>
      <Icon name="code"/><span className="btn-label">Code</span>
    </button>
  );
}
