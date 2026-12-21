import {KeyboardEvent, useState} from "react";
import {LineState} from "../../state/LineState";
import {PartState} from "../../state/PartState";
import {SelectionState} from "../../state/SelectionState";
import {ProjectState} from "../../state/ProjectState";
import {groupedPartListCsv, groupPartList, billOfMaterials, partListCsv, TYPE_SEPARATOR} from "../../project-file/part-list";
import {
  stripCell, wireColorText, wireList, wireListCsv, WireListRow, wireListNote, wireListSum, wireListTotals, wireTotalLength, wireTotalName,
} from "../../project-file/wire-list";
import type {WireKind} from "../../project-file/wire-lengths";
import {DEFAULT_WIRE_COLOR, SOLDER_COLOR} from "../../board-render";
import {redrawCanvas} from "../../features/draw-canvas";
import {downloadFileName, boardSnapshot} from "../../features/project/save-project";
import {PartListView, printPartList} from "../../features/project/print-part-list";
import {reportUsage} from "../../features/analytics";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {useTouchScreen} from "../hooks/use-media-query";
import {partInfo} from "../nets/part-info";

// File → Component List: every part on the board in a table (src/project-file/part-list.ts works
// it out from the save snapshot), each part on its own or grouped by part and value for buying
// them, or the board's wires with the length to cut each and how much to strip (wire-list.ts), and
// the table shown downloaded as a CSV or printed (or saved as a PDF from the print dialog). A
// click on a part or a wire selects it on the board.

type View = PartListView;

const VIEWS: {value: View; label: string}[] = [
  {value: "each", label: "Each part"},
  {value: "grouped", label: "Grouped by value"},
  {value: "wires", label: "Wire lengths"},
];

// What each view downloads as, after the project's name.
const CSV_NAMES: Record<View, string> = {each: "components", grouped: "parts to buy", wires: "wire lengths"};

// The table as shown, as a CSV file named after the project. A UTF-8 byte order mark first, so
// spreadsheet apps read "Ω" and "µ" correctly.
const projectName = () => ProjectState.current?.name?.trim() || "perfboard-project";

function downloadCsv(text: string, view: View) {
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], {type: "text/csv;charset=utf-8"}));
  const link = document.createElement("a");
  const name = projectName();
  link.download = downloadFileName("csv", `${name} ${CSV_NAMES[view]}`);
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  reportUsage({name: "export", export_format: view === "wires" ? "wires_csv" : "parts_csv"});
}

export function PartListDialog({onClose}: {onClose: () => void}) {
  const [project] = useState(boardSnapshot);
  const [rows] = useState(() => billOfMaterials(project));
  const [wires] = useState(() => wireList(project));
  const [view, setView] = useState<View>("each");
  const touch = useTouchScreen();
  const groups = groupPartList(rows);
  const count = view === "wires" ? wires.length : rows.length;

  // Selects the part or wire on the board and closes the list, so it's in sight.
  const showOnBoard = (select: () => boolean) => {
    if (!select()) return;
    onClose();
    redrawCanvas();
  };
  const findPart = (ref: string) => showOnBoard(() => {
    const part = PartState.parts.find(p => p.ref === ref);
    if (part) SelectionState.current = {kind: "part", part};
    return !!part;
  });
  // The snapshot's wires are the board's, in order (save-project.ts).
  const findWire = (index: number) => showOnBoard(() => {
    const line = LineState.lines[index];
    if (line) SelectionState.select([], [line]);
    return !!line;
  });
  const onRowKey = (e: KeyboardEvent, find: () => void) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    find();
  };

  const hint = view === "wires"
    ? (wires.length ? `${touch ? "Tap" : "Click"} a wire to find it on the board.` : "")
    : !rows.length ? ""
    : view === "each" ? `${touch ? "Tap" : "Click"} a part to find it on the board.`
    : `${groups.length} different part${groups.length === 1 ? "" : "s"}, for a shopping list.`;
  const muted = (value?: string) => value ? undefined : "part-list-muted";
  const empty = view === "wires" ? !wires.length : !rows.length;

  return (
    <Modal title={<>Component List <span className="projects-count">{count || ""}</span></>} titleClassName="projects-title"
      className="part-list-card" onClose={onClose}>
      <div className="modal-body">
        <SegmentedControl id="partListViewSwitch" options={VIEWS} value={view} onChange={setView}/>
        {view === "wires" && wires.length > 0 && <WireTotals wires={wires}/>}
        <div className="part-list-scroll">
          {view === "wires" && wires.length > 0 && <WireTable wires={wires} onFind={findWire} onRowKey={onRowKey}/>}
          {view !== "wires" && rows.length > 0 && (
            <table className="part-list-table">
              {view === "each" ? (
                <>
                  <thead><tr><th>Ref</th><th>Part</th><th>Value</th><th>Type</th><th className="part-list-number">Pins</th><th>Position</th></tr></thead>
                  <tbody>
                    {rows.map(row => (
                      <tr key={row.ref + ":" + row.part} className="is-clickable" tabIndex={0} title={`Show ${row.ref} on the board`}
                        onClick={() => findPart(row.ref)} onKeyDown={e => onRowKey(e, () => findPart(row.ref))}>
                        <td className="part-list-ref">{row.ref}</td>
                        <td>{row.part}</td>
                        <td className={muted(row.value)}>{row.value ?? "—"}</td>
                        <td className="part-list-muted">{row.type.join(TYPE_SEPARATOR)}</td>
                        <td className="part-list-number">{row.pins}</td>
                        <td className="part-list-ref">{row.position}</td>
                      </tr>
                    ))}
                  </tbody>
                </>
              ) : (
                <>
                  <thead><tr><th className="part-list-number">Qty</th><th>Part</th><th>Value</th><th>Type</th><th>Refs</th></tr></thead>
                  <tbody>
                    {groups.map(group => (
                      <tr key={group.part + ":" + group.refs.join()}>
                        <td className="part-list-number">{group.refs.length}</td>
                        <td>{group.part}</td>
                        <td className={muted(group.value)}>{group.value ?? "—"}</td>
                        <td className="part-list-muted">{group.type.join(TYPE_SEPARATOR)}</td>
                        <td className="part-list-ref">{group.refs.join(", ")}</td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
            </table>
          )}
        </div>
        {view === "wires" && wires.length > 0 && <p className="share-note">{wireListNote(wires, project.board)}</p>}
        {empty && (
          <p className="share-note">
            {view === "wires"
              ? "There are no wires to cut on the board yet. Wire links, copper-side links, bare wire and wires off the board show up here with their lengths; solder bridges are only solder."
              : "There are no parts on the board yet. Add some from Components and they show up here."}
          </p>
        )}
      </div>
      <div className="modal-footer projects-footer">
        <span className="projects-footer-hint">{hint}</span>
        <button className="btn" disabled={empty} title="Print the table, or save it as a PDF from the print dialog"
          onClick={() => printPartList({projectName: projectName(), view, rows, groups, wires, board: project.board,
            iconFor: ref => partInfo(project).get(ref)?.icon})}>PDF / Print</button>
        <button className="btn-primary" disabled={empty}
          onClick={() => downloadCsv(view === "each" ? partListCsv(rows) : view === "grouped" ? groupedPartListCsv(groups) : wireListCsv(wires), view)}>
          Download CSV
        </button>
      </div>
    </Modal>
  );
}

// A wire's colour as a dot: bare wire is tinned copper.
function WireSwatch({kind, color}: {kind: WireKind; color?: string}) {
  return <span className="wire-swatch" style={{background: kind === "bare" ? SOLDER_COLOR : color ?? DEFAULT_WIRE_COLOR}}/>;
}

// How much of each kind, colour and gauge of wire the pieces take.
function WireTotals({wires}: {wires: WireListRow[]}) {
  return (
    <ul className="wire-totals" aria-label="Wire to cut, by kind, colour and gauge">
      {wireListTotals(wires).map(total => (
        <li key={`${total.kind}|${total.colorName ?? ""}|${total.awg ?? ""}`}>
          <WireSwatch kind={total.kind} color={total.color}/>
          <span>{wireTotalName(total)}</span>
          <strong>{wireTotalLength(total)}</strong>
        </li>
      ))}
      <li className="wire-totals-all"><span>In all</span><strong>{wireTotalLength(wireListSum(wires))}</strong></li>
    </ul>
  );
}

// Every piece to cut: what's needed at the bench first (which wire, its colour, the piece to cut and
// how much to strip off each end, its `from` end first: a phone scrolls the rest into view), then its
// run from hole to hole and what kind of wire it is.
function WireTable({wires, onFind, onRowKey}: {
  wires: WireListRow[]; onFind: (index: number) => void; onRowKey: (e: KeyboardEvent, find: () => void) => void;
}) {
  return (
    <table className="part-list-table">
      <thead>
        <tr>
          <th>Wire</th><th>Colour</th><th className="part-list-number">AWG</th><th className="part-list-number">Cut</th><th className="part-list-number">Strip</th>
          <th className="part-list-number">Hole to hole</th><th>Kind</th>
        </tr>
      </thead>
      <tbody>
        {wires.map(row => {
          const {length} = row;
          const strip = stripCell(length);
          return (
            <tr key={row.index} className="is-clickable" tabIndex={0}
              title={`Show this wire on the board${row.where ? ` (${row.where})` : ""}`}
              onClick={() => onFind(row.index)} onKeyDown={e => onRowKey(e, () => onFind(row.index))}>
              <td className="part-list-ref">{row.name}</td>
              <td><span className="wire-color"><WireSwatch kind={length.kind} color={row.color}/>{wireColorText(row)}</span></td>
              <td className="part-list-number">{length.awg ?? "—"}</td>
              <td className="part-list-number part-list-ref" title={length.asDrawn ? "Measured as drawn: cut it longer, to reach the part where it sits on the case" : undefined}>
                {length.asDrawn ? "≥ " : ""}{length.cut} mm
              </td>
              <td className={`part-list-number${strip ? "" : " part-list-muted"}`} title={row.stripText}>{strip ? `${strip} mm` : "—"}</td>
              <td className="part-list-number">{length.span} mm{length.asDrawn && <span className="part-list-muted"> as drawn</span>}</td>
              <td className="part-list-muted">{row.what}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
