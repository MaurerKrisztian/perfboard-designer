import {useMemo, useState} from "react";
import {applyNetlistImport, NetlistImport, previewNetlistImport} from "../../features/integrations/netlist-import";
import {customSuggestion, matchingFootprintPicks, PartChoice, partChoices, PartImport, rememberedPicks} from "../../integrations";
import {NetlistPinMap} from "./NetlistPinMap";
import {planIcon} from "../lib/plan-icon";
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
  ["suggested", "Best match"], ["custom", "Custom parts"], ["made", "Made from its pads"], ["two-lead", "Two-lead parts"],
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
  const [remembered, setRemembered] = useState(imported.remembered);
  const [picks, setPicks] = useState(() => rememberedPicks(imported.parts, imported.remembered));
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState<string>();
  const [search, setSearch] = useState("");
  const choices = useMemo(() => new Map(imported.parts.map(part => [part.ref, partChoices(part)])), [imported]);
  // Rows needing a look first, then by ref, as the schematic lists them; kept in place as picks change.
  const rows = useMemo(() => [...imported.parts].sort((a, b) =>
    STATE_ORDER[rowState(a, a.suggested)] - STATE_ORDER[rowState(b, b.suggested)]), [imported]);
  const pickOf = (part: PartImport) => picks[part.ref] ?? part.suggested;
  const preview = useMemo(() => previewNetlistImport(imported, picks), [imported, picks]);
  const lost = new Set(preview.lost);
  const lostFor = (part: PartImport) => part.pads.filter(({pad}) => lost.has(`${part.ref}.${pad}`)).length;
  const toCheck = rows.filter(part => rowState(part, pickOf(part)) === "check" || lostFor(part)).length;
  const query = search.trim().toLowerCase();
  const shown = query ? rows.filter(part => [part.ref, part.value, part.footprint, part.symbol, pickOf(part).label]
    .some(field => field?.toLowerCase().includes(query))) : rows;
  const brought = preview.toPlace + preview.onBoard;
  const {title, tool} = imported.netlist;
  const program = imported.format.name;

  const choose = (part: PartImport, key: string) => {
    const choice = choices.get(part.ref)?.find(c => c.key === key);
    if (choice) setPicks(current => ({...current, [part.ref]: choice}));
  };

  const remember = (footprint: string, key?: string) => {
    const next = new Map(remembered);
    if (key) next.set(footprint, key);
    else next.delete(footprint);
    setRemembered(next);
  };

  const confirm = async () => {
    setBusy(true);
    const done = await applyNetlistImport(imported, picks, remembered);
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
        <div className="netlist-heading">
          <div className="netlist-source">
            <Icon name="board" className="icon netlist-source-icon"/>
            <div>
              <strong>{title || imported.fileName}</strong>
              <span>{plural(rows.length, "part")} · {plural(preview.nets, "net")}{tool && ` · ${tool}`}</span>
            </div>
          </div>
          {rows.length > 8 && (
            <label className="netlist-search">
              <Icon name="search"/>
              <input type="search" value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter") e.preventDefault();
                  if (e.key === "Escape" && search) {
                    e.stopPropagation();
                    setSearch("");
                  }
                }}
                aria-label="Find a part" placeholder="Find ref, part or footprint"/>
            </label>
          )}
        </div>
        <p className="netlist-help">{query
          ? `Showing ${shown.length} of ${rows.length} parts. Search only filters this list.`
          : <>Review the matches and check the pin assignments. New parts go to <strong>Nets → To place</strong>.</>}</p>
        <div className="netlist-columns" aria-hidden="true">
          <span>{program} part</span><span>Perfboard part</span><span>Pin map</span>
        </div>
        <ul className="netlist-parts">
          {!shown.length && <li className="netlist-empty">No matching parts. <button type="button" onClick={() => setSearch("")}>Clear search</button></li>}
          {shown.map(part => {
            const pick = pickOf(part);
            const state = rowState(part, pick);
            const {ref, footprint, onBoard} = part;
            const component = preview.padMaps.get(ref)?.component;
            const icon = component?.part && planIcon(ref, component.part);
            const renamed = component && pick.part && component.ref !== ref ? component.ref : undefined;
            const options = choices.get(ref) ?? [];
            const shortcut = pick === part.suggested ? customSuggestion(part) : undefined;
            const others = matchingFootprintPicks(imported.parts, part, picks);
            const refs = Object.keys(others);
            const missing = lostFor(part);
            const open = expanded === ref;
            return (
              <li key={ref} className={cx("netlist-part", `is-${state}`, missing > 0 && "has-loss")}>
                <div className="netlist-from">
                  <div><strong>{ref}</strong> {part.value}</div>
                  {footprint && <span title={footprint}>{footprintName(footprint)}</span>}
                </div>
                <div className="netlist-to">
                  {icon ? <img src={icon} alt=""/> : <Icon name={state === "out" ? "x" : "chip"}/>}
                  <select aria-label={`What ${ref} becomes`} value={pick.key} onChange={e => choose(part, e.target.value)}>
                    {GROUPS.map(([group, label]) => {
                      const inGroup = options.filter(choice => choice.group === group);
                      return inGroup.length ? (
                        <optgroup key={group} label={label}>
                          {inGroup.map(choice => <option key={choice.key} value={choice.key}>
                            {choice.key === "board" ? `Reuse ${onBoard?.ref} (${onBoard?.name})`
                              : onBoard && choice.part ? `Add new · ${choice.label}` : choice.label}
                          </option>)}
                        </optgroup>
                      ) : null;
                    })}
                  </select>
                  <span className={cx("netlist-state", `is-${state}`)}>
                    {state === "sure" && !renamed && <><Icon name="check"/>{pick.group === "custom" ? "Custom part" : "Matched"}</>}
                    {state === "check" && <><Icon name="warning"/>Check match</>}
                    {state === "board" && <><Icon name="check"/>Reusing {onBoard?.ref}</>}
                    {state === "out" && "Left out"}
                    {renamed && <span className="netlist-rename">Adds {renamed} as a new part</span>}
                  </span>
                </div>
                {component && part.pads.length > 0 && (
                  <button type="button" className="netlist-pin-toggle" aria-expanded={open}
                    aria-label={`Pin map for ${ref}${missing ? `, ${missing} lost` : ""}`} title={`Pin map for ${ref}`}
                    onClick={() => setExpanded(open ? undefined : ref)}>
                    {missing ? `${missing} lost` : <><span>{plural(part.pads.length, "pad")}</span><span>Pin map</span></>}
                    <Icon name={open ? "chevron-up" : "chevron-down"}/>
                  </button>
                )}
                {shortcut?.choice.part && (
                  <div className="netlist-shortcut">
                    <img alt="" src={planIcon(ref, shortcut.choice.part)}/>
                    <div>
                      <strong>{shortcut.choice.label}</strong>
                      <span>{shortcut.byName ? "Matching name in your custom parts" : "Same pin count · Check the pin map"}</span>
                    </div>
                    <button type="button" onClick={() => choose(part, shortcut.choice.key)}>Use this part</button>
                  </div>
                )}
                {pick === part.suggested && part.note && !onBoard && <span className="netlist-note">{part.note}</span>}
                {onBoard && pick.part && (
                  <div className="netlist-alternative">
                    {onBoard.choice.pads && part.suggested !== onBoard.choice ? `${onBoard.name} has spare pins.` : `${onBoard.ref} will stay in the project.`}
                    <button type="button" onClick={() => choose(part, "board")}>Reuse {onBoard.ref}</button>
                  </div>
                )}
                {pick.group === "custom" && footprint && (
                  <div className="netlist-alternative">
                    <label className="netlist-remember">
                      <input type="checkbox" checked={remembered.get(footprint) === pick.key}
                        onChange={e => remember(footprint, e.target.checked ? pick.key : undefined)}/>
                      <span>Remember for <strong>{footprint}</strong> in this browser</span>
                    </label>
                    {refs.length > 0 && (
                      <button type="button" title={`Same footprint on ${refs.join(", ")}`}
                        onClick={() => setPicks({...picks, ...others})}>
                        Use for {refs.length === 1 ? refs[0] : `${refs.length} more`}
                      </button>
                    )}
                  </div>
                )}
                {open && component && <NetlistPinMap part={part} preview={preview}/>}
              </li>
            );
          })}
        </ul>
      </div>
      {preview.lost.length > 0 && (
        <p role="alert" className="netlist-warning">
          Connections will be lost on {preview.lost.slice(0, 8).join(", ")}{preview.lost.length > 8 ? "…" : ""}. Check the pin maps.
        </p>
      )}
      <div className="modal-footer netlist-footer">
        <span className="netlist-summary" aria-live="polite">
          {toCheck > 0 && <strong>{toCheck} to check · </strong>}
          {preview.toPlace} new · {preview.onBoard} reused · {preview.leftOut.length} left out
        </span>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={busy || !brought}>
          {brought ? `Import ${plural(brought, "part")}` : "Nothing to import"}
        </button>
      </div>
    </Modal>
  );
}
