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

export function MountingDialog({part, onClose}: {part: RotatablePart; onClose: () => void}) {
  const options = mountingChoices(part);
  const [selected, select] = useState(part.mounting ?? options[0]);
  const [blocked] = useState(() => {
    const plugged = pluggedParts(boardSnapshot());
    const headers = plugged.get(part.ref);
    if (headers) return `${part.ref} plugs into ${headers.join(", ")}. Move it off those headers to choose a different mounting.`;
    const users = [...plugged].filter(([, refs]) => refs.includes(part.ref)).map(([ref]) => ref);
    if (users.length) return `Move ${users.join(", ")} off ${part.ref} before changing its mounting side.`;
  });
  const save = () => {
    if (!blocked && selected !== (part.mounting ?? options[0])) {
      const from = part.mounting;
      const to = selected === options[0] ? undefined : selected;
      part.mounting = to;
      HistoryState.record({type: "set", kind: "mounting", part, from, to});
      buildChanged();
      redrawCanvas();
    }
    onClose();
  };
  return (
    <Modal title={`${part.ref} Mounting${options.includes("bottom") ? " Side" : ""}`} onClose={onClose} onSubmit={save}>
      <div className="modal-body">
        {blocked ? (
          <p className="share-note">{blocked}</p>
        ) : (
          <div className="pdf-sections">
            {options.map(option => (
              <label className={cx("pdf-section", selected === option && "is-on")} key={option}>
                <input type="radio" name="mounting" checked={selected === option} onChange={() => select(option)}/>
                <span className="pdf-section-text"><strong>{choices[option][0]}</strong><span>{choices[option][1]}</span></span>
              </label>
            ))}
          </div>
        )}
      </div>
      <div className="modal-footer">
        {!blocked && <button type="button" className="btn" onClick={onClose}>Cancel</button>}
        <button type="submit" className="btn-primary">{blocked ? "Close" : "Save"}</button>
      </div>
    </Modal>
  );
}
