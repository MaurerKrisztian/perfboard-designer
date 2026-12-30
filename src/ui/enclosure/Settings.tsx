import {useEffect, useState} from "react";
import {Enclosure, limit, LIMITS} from "../../project-file/enclosure";
import {SNAP} from "../../viewer-3d/enclosure/snap-fit";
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
  // The value is this plus what's stored.
  base?: number;
  onEdit: (n: number) => void;
}

// Keep intermediate input (a minus sign or decimal point) while the model uses valid mm values.
export function Field({label, field, value, step = 0.1, base = 0, onEdit}: FieldProps) {
  const [draft, setDraft] = useState<string>();
  const [min, max] = LIMITS[field].map(n => Math.round((base + n) * 100) / 100);
  useEffect(() => setDraft(undefined), [field, label]);
  return <label className="case-field">
    {label}
    <span>
      <input type="number" step={step} min={min} max={max} aria-label={label} value={draft ?? value}
        onKeyDown={e => { if (e.key === "Enter") e.currentTarget.blur(); }}
        onChange={e => {
          const {valueAsNumber, value: text} = e.currentTarget;
          setDraft(text);
          if (Number.isFinite(valueAsNumber)) onEdit(limit(field, valueAsNumber - base));
        }}
        onBlur={() => setDraft(undefined)}/>
      {field !== "vents" && <small>mm</small>}
    </span>
  </label>;
}

const colors = {
  Slate: "#536880", Graphite: "#30343b", Chalk: "#e5e3d8", Pine: "#268273", Lagoon: "#1665ad", Terracotta: "#c76134",
};

export function Settings({board, plan, change, downloadTest}: PanelProps & {downloadTest: () => void}) {
  const s = plan.settings;
  const [failedTest, setFailedTest] = useState<Enclosure>();
  // Without mounting holes the edges are all there is to hold the board by.
  const mounting = !s.supports ? "none" : s.edges || !board.holes ? "edges" : "standoffs";
  const edges = mounting === "edges";
  const field = (key: "wall" | "radius" | "gap" | "headroom" | "vents" | "tolerance" | "engagement" | "lift" | "boardThickness" | "clearance", label: string, step?: number) =>
    <Field label={label} field={key} value={s[key]} step={step} onEdit={value => change({[key]: value})}/>;
  const measured = (key: "widthOffset" | "depthOffset" | "holeWidthOffset" | "holeDepthOffset", label: string, base: number, value: number) =>
    <Field label={label} field={key} base={base} value={Number(value.toFixed(2))} onEdit={offset => change({[key]: offset})}/>;
  const resized = s.widthOffset || s.depthOffset || s.holeWidthOffset || s.holeDepthOffset;
  return <>
    <section>
      <h3>Your board</h3>
      <p>These come from your layout. Measure your board and correct what differs.</p>
      <div className="case-pair">
        {measured("widthOffset", "Board width", board.width, plan.boardWidth)}
        {measured("depthOffset", "Board depth", board.depth, plan.boardDepth)}
        {board.holes > 0 && measured("holeWidthOffset", "Hole spacing, width", board.holeWidth, plan.holeWidth)}
        {board.holes > 0 && measured("holeDepthOffset", "Hole spacing, depth", board.holeDepth, plan.holeDepth)}
        {field("boardThickness", "Board thickness")}
      </div>
      {board.holes > 0 && <p>Hole spacing is between the centres of the mounting holes.</p>}
      {board.holes > 0 && (plan.holeWidth > plan.boardWidth - 3 || plan.holeDepth > plan.boardDepth - 3)
        && <p className="case-warning">The mounting holes don’t fit on a board this size.</p>}
      {!!resized && <button className="btn-quiet" onClick={() => change({widthOffset: 0, depthOffset: 0, holeWidthOffset: 0, holeDepthOffset: 0})}>Use the layout’s size</button>}
    </section>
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
      {s.closure === "snap" && <p>For the clips, the case allows at least {SNAP.gap} mm beside the assembly and {SNAP.drop} mm for the tabs below the lid.</p>}
      {plan.radius < s.radius && <p>Radius limited to {Number(plan.radius.toFixed(2))} mm to keep the corners clear.</p>}
    </section>
    <section>
      <h3>Lid</h3>
      <SegmentedControl options={[{value: "screws", label: "M3 screws"}, {value: "rim", label: "Inset rim"}, {value: "snap", label: "Snap-fit"}]}
        value={s.closure} onChange={closure => change({closure})}/>
      <div className="case-pair">
        {s.closure === "snap" && <>
          {field("tolerance", "Snap clearance", 0.05)}
          {field("engagement", "Hook depth", 0.05)}
        </>}
        {field("vents", "Vent slots", 1)}
        {s.closure === "rim" && field("tolerance", "Rim clearance", 0.05)}
        {s.closure === "screws" && <p>Four Ø3.4 mm holes over Ø2.5 mm pilot holes.</p>}
      </div>
      {s.vents > plan.vents.length && <p>{plan.vents.length} slots fit around the edges and cutouts.</p>}
      {s.closure === "snap" && <>
        {!!plan.snaps.length && <p role="status">Press the lid down to latch. To open, squeeze the grooved tabs on the {plan.snaps[0].face} and {plan.snaps[1].face} walls and lift.</p>}
        <p>Print a small test box with these settings first. If the rim binds, increase clearance per side. If the tabs are stiff, reduce hook depth.</p>
        {s.tolerance >= s.engagement && <p className="case-warning">The lid can slide far enough to release one hook. Try less clearance.</p>}
        <button onClick={() => {
          setFailedTest(undefined);
          try { downloadTest(); }
          catch (error) { console.error(error); setFailedTest(s); }
        }}><Icon name="download"/>Download snap test STL</button>
        {failedTest === s && <p role="alert" className="case-warning">Couldn’t create the snap test. Check the lid settings and try again.</p>}
      </>}
      {s.closure === "rim" && <p>The lip extends 2 mm inside the base. Allow at least 2.5 mm above parts for the lip.</p>}
    </section>
    <section>
      <h3>Board mounting</h3>
      <SegmentedControl value={mounting} onChange={value => change(value === "none" ? {supports: false} : {supports: true, edges: value === "edges"})}
        options={[
          ...(board.holes ? [{value: "standoffs" as const, label: "Standoffs"}] : []),
          {value: "edges", label: "Edge supports"}, {value: "none", label: "None"},
        ]}/>
      <div className="case-pair">
        {field("lift", "Board lift", 0.5)}
        {edges && field("clearance", "Edge clearance", 0.05)}
      </div>
      {plan.lift > s.lift && <p>Lift increased to {plan.lift} mm to clear the underside.</p>}
      {mounting === "standoffs" && plan.mounts.length < board.holes && <p>Skipped {board.holes - plan.mounts.length} occupied mounting holes.</p>}
      <p>{plan.mounts.length ? `${plan.mounts.length} ${plan.mounts.length === 1 ? "standoff" : "standoffs"} with Ø2.5 mm pilot holes, under the board’s mounting holes.`
        : mounting === "standoffs" ? "No mounting hole is free. Try edge supports."
        : mounting === "none" ? "Provide separate board supports."
          : plan.corners ? "The board rests on ledges at its edges. Pegs under the lid hold it down."
            : "Joints, parts or cutouts are in the way all along the edges. Provide separate board supports."}</p>
      {edges && plan.corners > 0 && plan.corners < 4 && <p>Only {plan.corners} of 4 corners have a clear edge to rest on.</p>}
      {edges && plan.corners > 0 && plan.pegs.length < 3 && <p>{plan.pegs.length ? `Only ${plan.pegs.length} lid ${plan.pegs.length === 1 ? "peg fits" : "pegs fit"}.` : "No room for lid pegs."} Check the board can’t lift.</p>}
    </section>
  </>;
}
