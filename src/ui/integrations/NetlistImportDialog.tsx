import {useMemo, useState} from "react";
import {applyNetlistImport, NetlistImport, previewNetlistImport} from "../../features/integrations/netlist-import";
import {PartChoice, partChoices, PartImport} from "../../integrations";
import {Modal} from "../components/Modal";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {closeDialog} from "../dialogs/dialog-store";
import {layoutStore, setSheet, toggleSidebar} from "../layout/layout-store";
import {PHONE_QUERY} from "../hooks/use-media-query";
import "./netlist-import-dialog.css";

// Importing a schematic's netlist (features/integrations/netlist-import.ts), from whichever program
// drew it: each of its parts beside what it becomes here, to change where the match is a guess or
// wrong, then Import, which puts the whole of it in as the board's required connections. Its parts
// then wait in the Nets panel's To place list. The ways in are import-netlist.ts.

const GROUPS: [PartChoice["group"], string][] = [
  ["suggested", "Best match"], ["made", "Made from its pads"], ["two-lead", "Two-lead parts"],
  ["parts", "Parts"], ["chips", "Chips and boards"], ["none", "Or"],
];

// Where a row stands: matched, a guess worth checking, the board's own part, or left out.
type RowState = "sure" | "check" | "board" | "out";

function rowState(part: PartImport, pick: PartChoice): RowState {
  if (pick.key === "board") return "board";
  if (!pick.part) return "out";
  return pick === part.suggested && !part.sure ? "check" : "sure";
}

const STATE_ORDER: Record<RowState, number> = {check: 0, sure: 1, board: 2, out: 3};

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

// The footprint's name without its library, which says what the part is.
const footprintName = (footprint?: string) => footprint?.split(":").pop();

export function NetlistImportDialog({imported, onClose}: {imported: NetlistImport; onClose: () => void}) {
  const [picks, setPicks] = useState<Record<string, PartChoice>>({});
  const [busy, setBusy] = useState(false);
  const choices = useMemo(() => new Map(imported.parts.map(part => [part.ref, partChoices(part)])), [imported]);
  // Rows needing a look first, then by ref, as the schematic lists them; kept in place as picks change.
  const rows = useMemo(() => [...imported.parts].sort((a, b) =>
    STATE_ORDER[rowState(a, a.suggested)] - STATE_ORDER[rowState(b, b.suggested)]), [imported]);
  const pickOf = (part: PartImport) => picks[part.ref] ?? part.suggested;
  const preview = useMemo(() => previewNetlistImport(imported, picks), [imported, picks]);
  const toCheck = imported.parts.filter(part => rowState(part, pickOf(part)) === "check").length;
  const brought = preview.toPlace + preview.onBoard;
  const {title, tool} = imported.netlist;
  const program = imported.format.name;

  const choose = (part: PartImport, key: string) => {
    const choice = choices.get(part.ref)?.find(c => c.key === key);
    if (choice) setPicks(current => ({...current, [part.ref]: choice}));
  };

  const confirm = async () => {
    setBusy(true);
    const done = await applyNetlistImport(imported, picks);
    setBusy(false);
    if (!done) return;
    closeDialog();
    // Where the parts wait: the Nets panel (on a phone, its sheet).
    if (window.matchMedia(PHONE_QUERY).matches) setSheet("nets");
    else if (!layoutStore.get().sidebars.nets) toggleSidebar("nets");
  };

  return (
    <Modal title={`Import from ${program}`} className="netlist-card" onClose={onClose} onSubmit={() => void confirm()}>
      <div className="modal-body">
        <div className="netlist-source">
          <Icon name="board" className="icon netlist-source-icon"/>
          <div>
            <strong>{title ?? imported.fileName}</strong>
            <span>
              {plural(imported.netlist.parts.length, "part")}, {plural(preview.nets, "connection")}
              {tool ? ` · ${tool}` : ""}
            </span>
          </div>
        </div>
        <p className="share-note">
          Each {program} part becomes the part beside it. Change any that aren&apos;t right, then import: the parts
          wait in the Nets panel&apos;s <strong>To place</strong> list, and <strong>Required connections</strong> show
          what to wire and tick each net off once it is.
        </p>

        <ul className="netlist-parts">
          {rows.map(part => {
            const pick = pickOf(part);
            const state = rowState(part, pick);
            const options = choices.get(part.ref) ?? [];
            return (
              <li key={part.ref} className={cx("netlist-part", `is-${state}`)}>
                <div className="netlist-from">
                  <span className="netlist-ref">{part.ref}</span>
                  <span className="netlist-value">{part.value || "—"}</span>
                  {part.footprint && <span className="netlist-footprint" title={part.footprint}>{footprintName(part.footprint)}</span>}
                </div>
                <Icon name="chevron-right" className="icon netlist-arrow"/>
                <div className="netlist-to">
                  <select aria-label={`What ${part.ref} becomes`} value={pick.key} onChange={e => choose(part, e.target.value)}>
                    {GROUPS.map(([group, label]) => {
                      const inGroup = options.filter(choice => choice.group === group);
                      return inGroup.length ? (
                        <optgroup key={group} label={label}>
                          {inGroup.map(choice => <option key={choice.key} value={choice.key}>
                            {choice.key === "board" ? `${part.onBoard?.ref} on the board` : choice.label}
                          </option>)}
                        </optgroup>
                      ) : null;
                    })}
                  </select>
                  <span className={cx("netlist-state", `is-${state}`)}>
                    {state === "sure" && <><Icon name="check"/>Matched</>}
                    {state === "check" && "Check this"}
                    {state === "board" && "On the board"}
                    {state === "out" && "Left out"}
                  </span>
                  {pick === part.suggested && part.note && <span className="netlist-note">{part.note}</span>}
                </div>
              </li>
            );
          })}
        </ul>

        {preview.lost.length > 0 && (
          <p className="netlist-warning">
            {plural(preview.lost.length, "pad")} of the parts chosen {preview.lost.length === 1 ? "has" : "have"} no
            pin here, so {preview.lost.length === 1 ? "its connection is" : "their connections are"} left
            out: {preview.lost.slice(0, 12).join(", ")}{preview.lost.length > 12 ? "…" : ""}.
          </p>
        )}
      </div>

      <div className="modal-footer netlist-footer">
        <span className="netlist-summary">
          {toCheck > 0 ? `${plural(toCheck, "part")} to check · ` : ""}
          {preview.leftOut.length > 0 ? `${preview.leftOut.length} left out` : "Nothing left out"}
        </span>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy || !brought}>
          {brought ? `Import ${plural(brought, "part")}` : "Nothing to import"}
        </button>
      </div>
    </Modal>
  );
}
