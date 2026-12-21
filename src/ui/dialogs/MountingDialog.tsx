import {useState} from "react";
import type {RotatablePart} from "../../interfaces/placed-part.interface";
import {mountingChoices} from "../../project-file/mounting";
import {pluggedParts} from "../../project-file/plugged-parts";
import type {Mounting} from "../../project-file/project-file";
import {boardSnapshot} from "../../features/project/save-project";
import {redrawCanvas} from "../../features/draw-canvas";
import {buildChanged} from "../../features/build-guide";
import {HistoryState} from "../../state/HistoryState";
import {Modal} from "../components/Modal";
import {cx} from "../lib/class-names";

const choices: Record<Mounting, [string, string]> = {
  top: ["Component side", "Face the header up and solder its pins on the underside."],
  bottom: ["Solder side", "Face the header down for a shield or stacked board. Pin numbers stay in place."],
  socket: ["IC socket", "Solder the socket first, then insert the chip after testing."],
  direct: ["Direct solder", "Solder the chip’s leads directly to the board."],
  headers: ["Male headers", "Solder the header pins to both the module and the board."],
  removable: ["Removable module", "Fit male pins to the module and female headers to the board."],
  "wire-legs": ["Wire legs", "Use short lengths of bare wire in place of header pins."],
};

const uprightInstructions: Partial<Record<Mounting, string>> = {
  headers: "Solder right-angle male headers to the module and board.",
  removable: "Fit right-angle male headers to the module and straight female headers to the board.",
  "wire-legs": "Bend short, stiff wire legs at right angles to support the module.",
};

function Orientation({upright, select}: {upright: boolean; select: (value: boolean) => void}) {
  return (
    <div className="pdf-sections">
      <strong id="mount-orientation">Orientation</strong>
      <div className="board-switch mount-orientation" role="group" aria-labelledby="mount-orientation">
        {[false, true].map(vertical => (
          <button type="button" key={String(vertical)} aria-pressed={upright === vertical}
            className={upright === vertical ? "active-mode" : ""} onClick={() => select(vertical)}>
            <svg width="28" height="24" viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M2 21H26" strokeLinecap="round"/>
              <path d={vertical ? "M10 21V15H15" : "M8 21V12"}/>
              <rect x={vertical ? 14 : 4} y={vertical ? 2 : 8} width={vertical ? 4 : 20} height={vertical ? 16 : 4} rx="1" fill="currentColor"/>
            </svg>
            {vertical ? "Upright" : "Flat"}
          </button>
        ))}
      </div>
    </div>
  );
}

export function MountingDialog({part, onClose}: {part: RotatablePart; onClose: () => void}) {
  const options = mountingChoices(part);
  const current = part.mounting ?? options[0];
  const [selected, select] = useState(current);
  const orientable = part.kind === "advanced-component" && !!part.getDefinition()?.uprightBody;
  const wasUpright = part.kind === "advanced-component" ? part.upright : undefined;
  const [upright, setUpright] = useState(!!wasUpright);
  const [blocked] = useState(() => {
    const plugged = pluggedParts(boardSnapshot());
    const headers = plugged.get(part.ref);
    if (headers && orientable) return `${part.ref} plugs into ${headers.join(", ")}.`;
    if (headers) return `${part.ref} plugs into ${headers.join(", ")}. Move it off those headers to choose a different mounting.`;
    const users = [...plugged].filter(([, refs]) => refs.includes(part.ref)).map(([ref]) => ref);
    if (users.length) return `Move ${users.join(", ")} off ${part.ref} before changing its mounting side.`;
  });
  const editable = !blocked || orientable;
  const save = () => {
    if (editable && (selected !== current || upright !== !!wasUpright)) {
      const mounting = selected === current ? part.mounting : selected === options[0] ? undefined : selected;
      const from = {mounting: part.mounting, upright: wasUpright};
      const to = {mounting, upright: upright ? true as const : undefined};
      part.mounting = mounting;
      if (part.kind === "advanced-component") part.upright = to.upright;
      HistoryState.record({type: "set", kind: "mounting", part, from, to});
      buildChanged();
      redrawCanvas();
    }
    onClose();
  };
  return (
    <Modal title={`${part.ref} Mounting${options.includes("bottom") ? " Side" : ""}`} onClose={onClose} onSubmit={save}>
      <div className="modal-body">
        {orientable && <Orientation upright={upright} select={setUpright}/>}
        {blocked ? (
          <p className="share-note">{blocked}{orientable && ` Use ${upright ? "right-angle" : "straight"} male headers on the module.`}</p>
        ) : (
          <div className="pdf-sections">
            {orientable && <strong>Hardware</strong>}
            {options.map(option => (
              <label className={cx("pdf-section", selected === option && "is-on")} key={option}>
                <input type="radio" name="mounting" checked={selected === option} onChange={() => select(option)}/>
                <span className="pdf-section-text">
                  <strong>{choices[option][0]}</strong>
                  <span>{upright ? uprightInstructions[option] : choices[option][1]}</span>
                </span>
              </label>
            ))}
          </div>
        )}
      </div>
      <div className="modal-footer">
        {editable && <button type="button" className="btn" onClick={onClose}>Cancel</button>}
        <button type="submit" className="btn-primary">{editable ? "Save" : "Close"}</button>
      </div>
    </Modal>
  );
}
