import {useState} from "react";
import {BoardState} from "../../state/BoardState";
import {namedBoard, setHoleNames} from "../../features/hole-names";
import {columnLabel, fullHoleNames, holeName, labelText, labelValue, rowLabel} from "../../project-file/hole-names";
import type {SavedHoleNames} from "../../project-file/project-file";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {cx} from "../lib/class-names";
import "./hole-names-dialog.css";

// The board's hole names, made to match the board in hand: one lettered along the top instead of
// down the side, or a piece cut from a bigger one whose printing starts at K or 23, or counts up
// from the bottom (src/project-file/hole-names.ts). The four corners' names show what the board will
// say before it's saved, as one undoable step.

type Names = Required<SavedHoleNames>;

const LETTERS: {value: Names["letters"]; label: string}[] = [
  {value: "rows", label: "Rows"},
  {value: "columns", label: "Columns"},
];

const COLS_FROM: {value: Names["colsFrom"]; label: string}[] = [
  {value: "left", label: "From the left"},
  {value: "right", label: "From the right"},
];

const ROWS_FROM: {value: Names["rowsFrom"]; label: string}[] = [
  {value: "top", label: "From the top"},
  {value: "bottom", label: "From the bottom"},
];

const USUAL = fullHoleNames(undefined);

// A few of a line's labels, in order along it: "1, 2, 3 … 7".
function labelRun(count: number, label: (i: number) => string): string {
  const all = Array.from({length: count}, (_, i) => label(i));
  return all.length <= 4 ? all.join(", ") : `${all.slice(0, 3).join(", ")} … ${all[all.length - 1]}`;
}

interface HoleNamesProps {
  onClose: () => void;
  panel?: {cols: number; rows: number; holeNames?: SavedHoleNames};
  onSave?: (names: Names) => void;
}

export function HoleNamesDialog({onClose, panel, onSave = setHoleNames}: HoleNamesProps) {
  const [names, setNames] = useState<Names>(() => fullHoleNames(panel ? panel.holeNames : BoardState.holeNames));
  // The first labels as typed, so a box can be cleared and typed again; they count once they read
  // as a label of their line (letters on the lettered one, a number on the other).
  const [firstCol, setFirstCol] = useState(() => labelText(names.firstCol, names.letters === "columns"));
  const [firstRow, setFirstRow] = useState(() => labelText(names.firstRow, names.letters === "rows"));
  const colsLettered = names.letters === "columns";
  const colValue = labelValue(firstCol, colsLettered);
  const rowValue = labelValue(firstRow, !colsLettered);
  const draft: Names = {...names, firstCol: colValue ?? names.firstCol, firstRow: rowValue ?? names.firstRow};
  const valid = colValue !== undefined && rowValue !== undefined;

  const {cols, rows} = panel ?? namedBoard();
  const board = {cols, rows, holeNames: draft};
  const corner = (col: number, row: number) => holeName(board, [col, row]);

  // Everything at once: the boxes written as the labels they hold, letters or numbers.
  const use = (next: Names) => {
    setNames(next);
    setFirstCol(labelText(next.firstCol, next.letters === "columns"));
    setFirstRow(labelText(next.firstRow, next.letters === "rows"));
  };

  const save = () => {
    if (!valid) return;
    onClose();
    onSave(draft);
  };

  const hint = (lettered: boolean) => lettered ? "A letter, as printed: A, K, AB" : "A number, as printed: 1, 23";

  return (
    <Modal title="Hole Names" className="hole-names-card" onClose={onClose} onSubmit={save}>
      <div className="modal-body">
        <p className="share-note">
          Name the holes as your board prints them: lettered along the top, say, or a piece cut from a bigger board.
          The board&apos;s edges, the build guide, the component list and the board&apos;s checks all use these names.
        </p>
        <div className="hole-names-row">
          <span className="hole-names-label">Letters on</span>
          <SegmentedControl id="holeNamesLetters" options={LETTERS} value={draft.letters} onChange={letters => use({...draft, letters})}/>
          <p className="hole-names-help">The other lines are numbered. A hole is named by its letter, then its number.</p>
        </div>
        <div className="hole-names-row">
          <label className="hole-names-label" htmlFor="holeNamesFirstCol">Columns</label>
          <div className="hole-names-line">
            <input id="holeNamesFirstCol" type="text" maxLength={4} autoComplete="off" spellCheck={false}
              inputMode={colsLettered ? "text" : "numeric"} className={cx(colValue === undefined && "is-invalid")}
              aria-invalid={colValue === undefined} title={hint(colsLettered)} value={firstCol} onChange={e => setFirstCol(e.target.value)}/>
            <SegmentedControl id="holeNamesColsFrom" options={COLS_FROM} value={draft.colsFrom} onChange={colsFrom => setNames({...draft, colsFrom})}/>
          </div>
          <p className="hole-names-help">{labelRun(cols, col => columnLabel(board, col))} across</p>
        </div>
        <div className="hole-names-row">
          <label className="hole-names-label" htmlFor="holeNamesFirstRow">Rows</label>
          <div className="hole-names-line">
            <input id="holeNamesFirstRow" type="text" maxLength={4} autoComplete="off" spellCheck={false}
              inputMode={colsLettered ? "numeric" : "text"} className={cx(rowValue === undefined && "is-invalid")}
              aria-invalid={rowValue === undefined} title={hint(!colsLettered)} value={firstRow} onChange={e => setFirstRow(e.target.value)}/>
            <SegmentedControl id="holeNamesRowsFrom" options={ROWS_FROM} value={draft.rowsFrom} onChange={rowsFrom => setNames({...draft, rowsFrom})}/>
          </div>
          <p className="hole-names-help">{labelRun(rows, row => rowLabel(board, row))} down</p>
        </div>
        <div className="hole-names-preview" aria-label="The corner holes' names">
          <span>{corner(0, 0)}</span>
          <span>{corner(cols - 1, 0)}</span>
          <span>{corner(0, rows - 1)}</span>
          <span>{corner(cols - 1, rows - 1)}</span>
        </div>
      </div>

      <div className="modal-footer">
        <button type="button" className="btn btn-quiet hole-names-usual" onClick={() => use(USUAL)}>Usual names</button>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!valid}>Save Names</button>
      </div>
    </Modal>
  );
}
