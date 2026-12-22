import {useEffect, useState} from "react";
import {Enclosure, limit, LIMITS} from "../../project-file/enclosure";
import type {BoardMeasurements, CasePlan} from "../../viewer-3d/enclosure/fit";
import {Icon} from "../components/Icon";
import {SegmentedControl} from "../components/SegmentedControl";

export interface PanelProps {
  board: BoardMeasurements;
  plan: CasePlan;
  change: (patch: Partial<Enclosure>) => void;
}

interface FieldProps {
  label: string;
  field: keyof typeof LIMITS;
  value: number;
  step?: number;
  onEdit: (n: number) => void;
}

// Keep intermediate input (a minus sign or decimal point) while the model uses valid mm values.
export function Field({label, field, value, step = 0.1, onEdit}: FieldProps) {
  const [draft, setDraft] = useState<string>();
  const [min, max] = LIMITS[field];
  useEffect(() => setDraft(undefined), [field, label]);
  return <label className="case-field">
    {label}
    <span>
      <input type="number" step={step} min={min} max={max} aria-label={label} value={draft ?? value}
        onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
        onChange={e => {
          const {valueAsNumber, value: text} = e.currentTarget;
          setDraft(text);
          if (Number.isFinite(valueAsNumber)) onEdit(limit(field, valueAsNumber));
        }}
        onBlur={() => setDraft(undefined)}/>
      {field !== "vents" && <small>mm</small>}
    </span>
  </label>;
}

const colors = {
  Slate: "#536880", Graphite: "#30343b", Chalk: "#e5e3d8", Pine: "#268273", Lagoon: "#1665ad", Terracotta: "#c76134",
};

export function Settings({board, plan, change}: PanelProps) {
  const s = plan.settings;
  const field = (key: Exclude<keyof typeof LIMITS, "width" | "height" | "u" | "v">, label: string, step?: number) =>
    <Field label={label} field={key} value={s[key]} step={step} onEdit={value => change({[key]: value})}/>;
  return <>
    <section>
      <h3>Shell <span>Preview color</span></h3>
      <div className="case-colors">
        {Object.entries(colors).map(([name, color]) =>
          <button key={color} title={name} aria-label={name} style={{backgroundColor: color}} aria-pressed={s.color === color}
            onClick={() => change({color})}>{s.color === color && <Icon name="check"/>}</button>)}
        <label title="Custom color" style={{backgroundColor: Object.values(colors).includes(s.color) ? undefined : s.color}}>
          <Icon name="color"/><input type="color" aria-label="Custom color" value={s.color} onChange={e => change({color: e.target.value})}/>
        </label>
      </div>
      <div className="case-pair">
        {field("wall", "Wall thickness")}
        {field("radius", "Corner radius", 0.5)}
        {field("gap", "Side clearance", 0.5)}
        {field("headroom", "Top clearance", 0.5)}
      </div>
      {plan.radius < s.radius && <p>Radius limited to {Number(plan.radius.toFixed(2))} mm to keep the corners clear.</p>}
    </section>
    <section>
      <h3>Lid</h3>
      <SegmentedControl options={[{value: "screws", label: "M3 screws"}, {value: "rim", label: "Inset rim"}]}
        value={s.closure} onChange={closure => change({closure})}/>
      <div className="case-pair">
        {field("vents", "Vent slots", 1)}
        {s.closure === "rim" ? field("tolerance", "Rim clearance", 0.05)
          : <p>Four Ø3.4 mm holes over Ø2.5 mm pilot holes.</p>}
      </div>
      {s.vents > plan.vents.length && <p>{plan.vents.length} slots fit around the edges and cutouts.</p>}
      {s.closure === "rim" && <p>The lip extends 2 mm inside the base. Allow at least 2.5 mm above parts for the lip.</p>}
    </section>
    <section>
      <h3>Board mounting</h3>
      <div className="case-pair">
        {field("lift", "Board lift", 0.5)}
        <label className="case-check">
          <input type="checkbox" checked={s.supports && board.free.length > 0} disabled={!board.free.length}
            onChange={e => change({supports: e.target.checked})}/>
          {board.free.length} {board.free.length === 1 ? "standoff" : "standoffs"}
        </label>
      </div>
      {plan.lift > s.lift && <p>Lift increased to {plan.lift} mm to clear the underside.</p>}
      {board.free.length < board.holes && <p>Skipped {board.holes - board.free.length} occupied mounting holes.</p>}
      <p>{plan.mounts.length ? "Ø2.5 mm pilot holes align with the board’s mounting holes."
        : board.holes ? "Provide separate board supports."
          : "Provide separate board supports or enable mounting holes in Board appearance."}</p>
    </section>
  </>;
}
