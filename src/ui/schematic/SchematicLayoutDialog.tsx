import {useMemo, useState} from "react";
import {renderSchematicSvg, schematicPalette} from "../../board-render";
import {changeSchematic, connectionsOf} from "../../features/schematic/schematic-document";
import {fitSchematic} from "../../features/schematic/schematic-view";
import type {SavedSchematic} from "../../project-file/schematic/schematic-file";
import {LayoutOptions, relayoutSchematic} from "../../project-file/schematic/schematic-layout";
import {SchematicState} from "../../state/SchematicState";
import {ViewState} from "../../state/ViewState";
import {Modal} from "../components/Modal";
import {useEditor} from "../hooks/use-editor";
import "./schematic-layout.css";

// Accept references as written on the sheet, case-insensitively. A typo should never
// quietly move a part into a different section from the one requested.
function readGroups(sheet: SavedSchematic, text: string): Record<string, string[]> | string {
  const available = new Set(sheet.symbols.map(symbol => symbol.ref.toUpperCase()));
  const groups = new Map<string, string[]>();
  const used = new Set<string>();
  for (const [i, line] of text.split("\n").entries()) {
    if (!line.trim()) continue;
    const colon = line.indexOf(":");
    const name = line.slice(0, colon).trim();
    const refs = line.slice(colon + 1).split(/[\s,]+/).filter(Boolean);
    if (colon < 1 || !name || !refs.length) return `Give line ${i + 1} a group name, a colon and some part references.`;
    if (name.length > 100) return `Shorten the group name on line ${i + 1} to 100 characters.`;
    if (groups.has(name)) return `Use a different name for the second “${name}” group.`;
    for (const ref of refs) {
      const key = ref.toUpperCase();
      if (!available.has(key)) return `There’s no ${ref} on this sheet.`;
      if (used.has(key)) return `List ${ref} only once.`;
      used.add(key);
    }
    groups.set(name, refs);
  }
  return Object.fromEntries(groups);
}

function previewLayout(sheet: SavedSchematic, options: LayoutOptions, text: string) {
  if (!sheet.symbols.length) return "Place a part before arranging the schematic.";
  const groups = readGroups(sheet, options.preservePositions ? "" : text);
  if (typeof groups === "string") return groups;
  const next = relayoutSchematic(sheet, {...options, groups});
  if (next === sheet) {
    const {danglingEnds, nets, noConnects} = connectionsOf(sheet);
    if (danglingEnds.length) return "Finish or remove dangling wires before rearranging the sheet.";
    if (noConnects.some(mark => !mark.pin || mark.joined)) return "Check unused pin marks before rearranging the sheet.";
    if (nets.some(net => !net.pins.length || net.names.length > 1)) return "Check for unattached labels or conflicting net names.";
    return "There isn’t room to keep all connections. Try spacing parts farther apart or unlocking them.";
  }
  return next;
}

export function SchematicLayoutDialog({onClose}: {onClose: () => void}) {
  const sheet = useEditor(() => SchematicState.current);
  const theme = useEditor(() => SchematicState.theme);
  const pinNumbers = useEditor(() => SchematicState.pinNumbers);
  const usSymbols = useEditor(() => ViewState.usSymbols);
  const [preservePositions, setPreserve] = useState(true);
  const [direction, setDirection] = useState<LayoutOptions["direction"]>("left-to-right");
  const [connections, setConnections] = useState<LayoutOptions["connections"]>("auto");
  const [groups, setGroups] = useState("");
  const preview = useMemo(() => sheet && previewLayout(sheet, {preservePositions, direction, connections}, groups),
    [sheet, preservePositions, direction, connections, groups]);
  const next = typeof preview === "string" ? undefined : preview;
  // Keep the original visible while typing a group so the user can read part references.
  const drawing = next ?? sheet;
  const src = useMemo(() => drawing && "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(
    renderSchematicSvg(drawing, {view: {theme, pinNumbers, usSymbols}})), [drawing, theme, pinNumbers, usSymbols]);
  if (!sheet) return null;
  const locked = sheet.symbols.filter(symbol => symbol.locked).length;
  const unchanged = next && JSON.stringify(sheet) === JSON.stringify(next);

  const apply = () => {
    if (!next || unchanged) return;
    changeSchematic(next, []);
    fitSchematic();
    onClose();
  };

  return (
    <Modal title="Schematic layout" className="schematic-layout-card" onClose={onClose} onSubmit={apply}>
      <div className="modal-body">
        <div className="schematic-layout-options">
          <label className="symbol-field">
            <span className="form-label">Placement</span>
            <select value={preservePositions ? "keep" : "arrange"} onChange={e => setPreserve(e.target.value === "keep")}>
              <option value="keep">Keep parts in place</option>
              <option value="arrange">Arrange unlocked parts</option>
            </select>
          </label>
          <label className="symbol-field">
            <span className="form-label">Connections</span>
            <select value={connections} onChange={e => setConnections(e.target.value as LayoutOptions["connections"])}>
              <option value="auto">Short wires and labels</option>
              <option value="prefer-wires">Prefer wires</option>
              <option value="labels">Label each connected pin</option>
            </select>
          </label>
          {!preservePositions && (
            <>
              <label className="symbol-field">
                <span className="form-label">Direction</span>
                <select value={direction} onChange={e => setDirection(e.target.value as LayoutOptions["direction"])}>
                  <option value="left-to-right">Left to right</option>
                  <option value="top-to-bottom">Top to bottom</option>
                </select>
              </label>
              <label className="symbol-field">
                <span className="form-label">Groups (optional)</span>
                <textarea className="description-input" rows={3} value={groups} spellCheck={false}
                  placeholder={"Power: J1, C1\nOutput: R2, D1"} onChange={e => setGroups(e.target.value)}/>
                <span className="share-note">One group per line. Unlisted parts are arranged automatically.</span>
              </label>
            </>
          )}
          <p className="share-note">
            {locked > 0 && `${locked} locked ${locked === 1 ? "part stays" : "parts stay"} in place. `}
            {!preservePositions && sheet.texts.length > 0 && "Notes stay in place. "}
            This redraws wires and labels across the sheet. You can undo it in one step.
          </p>
        </div>
        <div className="schematic-layout-preview" aria-live="polite">
          <img src={src} style={{background: schematicPalette(theme).background}}
            alt={next ? "Proposed schematic layout" : "Current schematic layout"}/>
          {typeof preview === "string" && <p className="share-note is-warning">{preview}</p>}
          {unchanged && <p className="share-note">The sheet already uses this layout.</p>}
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn-primary" disabled={!next || unchanged}>Apply layout</button>
      </div>
    </Modal>
  );
}
