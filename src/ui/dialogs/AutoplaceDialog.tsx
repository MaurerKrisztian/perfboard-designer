import {useState} from "react";
import {AutoplaceOptions, DEFAULT_AUTOPLACE_OPTIONS, PlaceEffort, PlaceSpacing} from "../../project-file/autoplace/options";
import {MAX_BREADBOARDS} from "../../project-file/breadboard";
import {autoplaceParts, canUndoAutoplace, placeAgain, setAutoplaceSettings} from "../../features/autoplace";
import {requiredPartsToPlace} from "../../features/parts-to-place";
import {AutoplaceState} from "../../state/AutoplaceState";
import {AutorouteState} from "../../state/AutorouteState";
import {BoardState} from "../../state/BoardState";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import "./autoroute-dialog.css";

// The auto-placer's settings (features/autoplace.ts keeps them, for every board): how much room it
// leaves between parts, where connectors and decoupling capacitors go, how long it looks, and
// whether the autorouter wires the board after. Save and place again takes back the parts it just
// placed and lays them out with these instead, so settings can be tried one after another.

const SPACINGS: {value: PlaceSpacing; label: string}[] = [
  {value: "auto", label: "Best"},
  {value: "compact", label: "Compact"},
  {value: "normal", label: "Normal"},
  {value: "roomy", label: "Roomy"},
];

const SPACING_TEXT: Record<PlaceSpacing, string> = {
  auto: "Lays the board out compact, normal and roomy, has the autorouter try each, and keeps the one it wires best.",
  compact: "Parts as close as they fit: the smallest board, but the hardest to wire.",
  normal: "A free hole round each chip and module, for its wires to get out.",
  roomy: "A free hole round every part: the easiest to wire and to solder.",
};

const IC_MOUNTINGS: {value: AutoplaceOptions["icMounting"]; label: string}[] = [
  {value: "socket", label: "IC socket"},
  {value: "direct", label: "Direct solder"},
];

const EFFORTS: {value: PlaceEffort; label: string}[] = [
  {value: "thorough", label: "Thorough"},
  {value: "fast", label: "Quick"},
];

export function AutoplaceDialog({onClose}: {onClose: () => void}) {
  const [settings, setSettings] = useState<AutoplaceOptions>(() => AutoplaceState.settings);
  const [thenRoute, setThenRoute] = useState(() => AutoplaceState.thenRoute);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const again = useEditor(canUndoAutoplace);
  const wholeLayout = useEditor(() => !!AutoplaceState.last?.wholeLayout);
  const waiting = useEditor(() => requiredPartsToPlace().length);
  const busy = useEditor(() => !!AutoplaceState.running || !!AutorouteState.running);
  const set = (change: Partial<AutoplaceOptions>) => setSettings(current => ({...current, ...change}));

  const save = () => {
    setAutoplaceSettings(settings, thenRoute);
    onClose();
  };
  const saveAndPlace = () => {
    save();
    void (again ? placeAgain() : autoplaceParts());
  };

  return (
    <Modal title="Auto-place settings" className="autoroute-card" onClose={onClose} onSubmit={save}>
      <div className="modal-body">
        <p className="share-note">
          {again && wholeLayout ? "Save and place again redoes the whole layout with these settings. Board-only parts stay in place."
            : again ? "Save and place again replaces the last Auto-place layout and its wiring. Parts you placed separately stay in place."
            : "Auto-place adds waiting parts. Redo whole layout also moves parts already placed from the list."}
        </p>
        <div className="autoroute-row">
          <span className="autoroute-label">Spacing</span>
          <SegmentedControl id="autoplaceSpacing" options={SPACINGS} value={settings.spacing} onChange={spacing => set({spacing})}/>
          <p className="autoroute-help">{SPACING_TEXT[settings.spacing]}</p>
        </div>
        {!breadboard && (
          <div className="autoroute-row">
            <span className="autoroute-label">IC mounting</span>
            <SegmentedControl id="autoplaceIcMounting" options={IC_MOUNTINGS} value={settings.icMounting} onChange={icMounting => set({icMounting})}/>
            <p className="autoroute-help">Auto-place remembers this choice for new DIP chips.</p>
          </div>
        )}
        <div className="pdf-sections">
          {!breadboard && (
            <Toggle checked={settings.connectorsAtEdges} onChange={connectorsAtEdges => set({connectorsAtEdges})} title="Connectors at the edges"
              text="Screw terminals, jacks and sockets go at the board's edge facing out; other connectors and battery holders near an edge."/>
          )}
          <Toggle checked={settings.decouplingNearChips} onChange={decouplingNearChips => set({decouplingNearChips})} title="Decoupling capacitors by their chips"
            text="A capacitor between a chip's supply pins goes right beside them."/>
          {breadboard && (
            <Toggle checked={settings.addBreadboards} onChange={addBreadboards => set({addBreadboards})} title="Add breadboards"
              text={`When the parts don't all fit, or can't all be wired: another below those there are, up to ${MAX_BREADBOARDS}, as far apart as a wide dev board needs to reach across.`}/>
          )}
          <Toggle checked={thenRoute} onChange={setThenRoute} title="Wire it too"
            text="Once the parts are placed, the autorouter wires the board with its own settings: a step of its own to undo."/>
        </div>
        <div className="autoroute-row">
          <span className="autoroute-label">Effort</span>
          <SegmentedControl id="autoplaceEffort" options={EFFORTS} value={settings.effort} onChange={effort => set({effort})}/>
          <p className="autoroute-help">
            {settings.effort === "thorough"
              ? "Tries several layouts and keeps the best: a few seconds at most."
              : "A quicker look, laid out in about a second."}
          </p>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-quiet autoroute-defaults" onClick={() => {
          setSettings(DEFAULT_AUTOPLACE_OPTIONS);
          setThenRoute(true);
        }}>Defaults</button>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        {(again || waiting > 0) && (
          <button type="button" className="btn" disabled={busy} onClick={saveAndPlace}>
            {again ? "Save and place again" : "Save and place"}
          </button>
        )}
        <button type="submit" className="btn-primary">Save</button>
      </div>
    </Modal>
  );
}

function Toggle({checked, onChange, title, text}: {checked: boolean; onChange: (on: boolean) => void; title: string; text: string}) {
  return (
    <label className={cx("pdf-section", checked && "is-on")}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)}/>
      <span className="pdf-section-text">
        <strong>{title}</strong>
        <span>{text}</span>
      </span>
    </label>
  );
}
