import {useEffect} from "react";
import {pickPin} from "../../features/simulation/simulation-picking";
import {Icon} from "../components/Icon";

// Over the picture while something's being pointed at: what the next click is for. Esc, or its button,
// drops it.
export function SimulationPickBar({says}: {says: string}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      pickPin(undefined);
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);
  return (
    <div className="sim-pick-bar" role="status">
      <Icon name="probe"/><span>{says}</span>
      <button type="button" onClick={() => pickPin(undefined)}>Cancel</button>
    </div>
  );
}
