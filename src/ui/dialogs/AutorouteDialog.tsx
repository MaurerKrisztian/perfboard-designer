import {useState} from "react";
import {
  AutorouteOptions, DEFAULT_AUTOROUTE_OPTIONS, RouteColors, RouteEffort, RouteLook, RouteWireKind,
} from "../../project-file/autoroute/options";
import {canUndoAutoroute, routeAgain, setAutorouteSettings} from "../../features/autoroute";
import {AutorouteState} from "../../state/AutorouteState";
import {BoardState} from "../../state/BoardState";
import {RequirementsState} from "../../state/RequirementsState";
import {Modal} from "../components/Modal";
import {SegmentedControl} from "../components/SegmentedControl";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import "./autoroute-dialog.css";

// The autorouter's settings (features/autoroute.ts keeps them, for every board): which wires it may
// lay and what it prefers. Save and route again takes back the wires it just laid and routes with
// these instead, so settings can be tried one after another.

const WIRES: {value: RouteWireKind; label: string}[] = [
  {value: "both", label: "Both"},
  {value: "solder", label: "Solder paths"},
  {value: "jumpers", label: "Jumpers"},
];

const WIRES_TEXT: Record<RouteWireKind, string> = {
  both: "Solder paths on the copper side where they fit, insulated jumpers on top to get across them.",
  solder: "Only solder paths on the copper side: bridges and trails, no wires to cut and strip.",
  jumpers: "Insulated jumpers with short solder bridges at the pins where needed.",
};

const LOOKS: {value: RouteLook; label: string}[] = [
  {value: "straight", label: "Few bends"},
  {value: "balanced", label: "Balanced"},
  {value: "short", label: "Short wires"},
];

const LOOK_TEXT: Record<RouteLook, string> = {
  straight: "Straight runs and square corners, even where that makes a wire longer.",
  balanced: "Short wires with few bends and crossings.",
  short: "The shortest wires, bending wherever that saves length.",
};

const COLORS: {value: RouteColors; label: string}[] = [
  {value: "by-net", label: "By net"},
  {value: "single", label: "Wire colour"},
];

const EFFORTS: {value: RouteEffort; label: string}[] = [
  {value: "thorough", label: "Thorough"},
  {value: "fast", label: "Quick"},
];

export function AutorouteDialog({onClose}: {onClose: () => void}) {
  const [settings, setSettings] = useState<AutorouteOptions>(() => AutorouteState.settings);
  const assembly = useEditor(() => !!BoardState.setup.panels);
  const stripboard = useEditor(() => BoardState.isStripboard);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const hasNets = useEditor(() => !!RequirementsState.current?.nets.length);
  const again = useEditor(canUndoAutoroute);
  const running = useEditor(() => !!AutorouteState.running);
  const set = (change: Partial<AutorouteOptions>) => setSettings(current => ({...current, ...change}));

  const save = () => {
    setAutorouteSettings(settings);
    onClose();
  };
  const saveAndRoute = () => {
    save();
    void routeAgain();
  };

  return (
    <Modal title="Autoroute settings" className="autoroute-card" onClose={onClose} onSubmit={save}>
      <div className="modal-body">
        <p className="share-note">
          How the autorouter wires the required connections. Wires are as wide as the Wire section says.
        </p>
        {assembly && <p className="autoroute-note">
          Jumpers connect boards. Existing strip cuts stay in place. Use Cut to separate strips before routing.
        </p>}
        {breadboard ? (
          <p className="autoroute-note">
            On breadboards it plugs jumper wires in from strip to strip, and from board to board: each
            end into an empty hole, the wire arching over what&apos;s plugged in between.
          </p>
        ) : stripboard ? (
          <>
            <p className="autoroute-note">
              On a stripboard it wires along the strips, cutting them where two nets would meet, and adds
              links across them where a net needs another strip.
            </p>
            <Toggle checked={settings.cuts} onChange={cuts => set({cuts})} title="Cut strips"
              text="Strips may be cut to keep nets apart. Off: only the cuts the board has."/>
          </>
        ) : (
          <div className="autoroute-row">
            <span className="autoroute-label">Wires</span>
            <SegmentedControl id="autorouteWires" options={WIRES} value={settings.wires} onChange={wires => set({wires})}/>
            <p className="autoroute-help">{WIRES_TEXT[settings.wires]}</p>
          </div>
        )}
        <div className="autoroute-row">
          <span className="autoroute-label">Prefer</span>
          <SegmentedControl id="autorouteLook" options={LOOKS} value={settings.look} onChange={look => set({look})}/>
          <p className="autoroute-help">{LOOK_TEXT[settings.look]}</p>
        </div>
        <div className="pdf-sections">
          {!stripboard && !breadboard && (
            <Toggle checked={settings.bottomJumpers} onChange={bottomJumpers => set({bottomJumpers})} title="Jumpers on the solder side"
              text="Run jumpers underneath and solder their ends directly to pins or pads."/>
          )}
          {!breadboard && (stripboard || settings.wires !== "solder") && (
            <Toggle checked={settings.separateHoles} onChange={separateHoles => set({separateHoles})} title="Use separate holes for jumpers"
              text="Give each top jumper its own hole. Turn off to allow sharing with thin, exposed leads. Headers and sockets always need a separate hole."/>
          )}
          <Toggle checked={settings.diagonals} onChange={diagonals => set({diagonals})} title="Diagonal wires"
            text="Wires may also run at 45° from hole to hole."/>
          {(stripboard || settings.wires !== "solder") && (
            <Toggle checked={settings.underParts} onChange={underParts => set({underParts})} title="Jumpers under parts"
              text={breadboard ? "Jumpers may pass under other parts wherever that's shorter. Off: only where there's no other way."
                : "Top jumpers may pass under other parts, such as resistors. DIP chips and their sockets always stay clear."}/>
          )}
          {(stripboard || settings.wires !== "solder" || settings.bottomJumpers) && (
            <Toggle checked={settings.crossings === "never"} onChange={never => set({crossings: never ? "never" : "avoid"})} title="No crossings"
              text={breadboard ? "Jumpers never cross, or arch over another's end or a lead, even if a net then can't be wired."
                : "Jumpers never cross one another, even if a net then can't be wired."}/>
          )}
        </div>
        <div className="autoroute-row">
          <span className="autoroute-label">Colours</span>
          <SegmentedControl id="autorouteColors" options={COLORS} value={settings.colors} onChange={colors => set({colors})}/>
          <p className="autoroute-help">
            {settings.colors === "by-net"
              ? "Supplies red, ground black, every other net a colour of its own."
              : "Every jumper in the Wire section's colour."}
          </p>
        </div>
        <div className="autoroute-row">
          <span className="autoroute-label">Effort</span>
          <SegmentedControl id="autorouteEffort" options={EFFORTS} value={settings.effort} onChange={effort => set({effort})}/>
          <p className="autoroute-help">
            {settings.effort === "thorough"
              ? "Tries the nets in several orders and keeps the neatest result: a few seconds at most."
              : "One try, for a quick first look."}
          </p>
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn btn-quiet autoroute-defaults" onClick={() => setSettings(DEFAULT_AUTOROUTE_OPTIONS)}>Defaults</button>
        <button type="button" className="btn" onClick={onClose}>Cancel</button>
        {hasNets && (
          <button type="button" className="btn" disabled={running} onClick={saveAndRoute}>
            {again ? "Save and route again" : "Save and route"}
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
