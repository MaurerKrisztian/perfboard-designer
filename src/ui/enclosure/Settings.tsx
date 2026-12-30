import {useEffect, useState} from "react";
import {editStandoff, Enclosure, limit, LIMITS, MOUNT_CORNERS, pilotDiameter, type Standoff} from "../../project-file/enclosure";
import {SNAP} from "../../viewer-3d/enclosure/snap-fit";
import {SLIDE, type BoardMeasurements, type CasePlan} from "../../viewer-3d/enclosure/fit";
import {StandoffMap} from "./StandoffMap";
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
      <SegmentedControl options={[{value: "screws", label: "M3 screws"}, {value: "rim", label: "Inset rim"}, {value: "snap", label: "Snap-fit"}, {value: "slide", label: "Sliding lid"}]}
        value={s.closure} onChange={closure => change(closure === "slide" ? {closure, supports: true, edges: true} : {closure})}/>
      <div className="case-pair">
        {s.closure === "snap" && <>
          {field("tolerance", "Snap clearance", 0.05)}
          {field("engagement", "Hook depth", 0.05)}
        </>}
        {field("vents", "Vent slots", 1)}
        {s.closure === "slide" && field("tolerance", "Rail clearance", 0.05)}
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
      {s.closure === "slide" && <>
        <p>Slide the lid in from the front, smooth end first. Pull the grooved end to open. Increase rail clearance if it binds.</p>
        <p>{plan.frame ? "Seat the board on its ledges, then lower the gold frame feet first. The lid holds the frame down." : "Select Edge supports for a removable retaining frame."}</p>
        <p>Allow at least {plan.frame ? SLIDE.frameClearance : SLIDE.railClearance} mm beside the assembly. Keep components and cables below the sliding lid.</p>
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
      {mounting !== "standoffs" && <p>{mounting === "none" ? "Provide separate board supports."
          : plan.frame ? `${plan.corners} supported corners · ${plan.pegs.length} frame feet`
          : plan.corners ? "The board rests on ledges at its edges. Pegs under the lid hold it down."
            : "Joints, parts or cutouts are in the way all along the edges. Provide separate board supports."}</p>}
      {edges && plan.corners > 0 && plan.corners < 4 && <p>Only {plan.corners} of 4 corners have a clear edge to rest on.</p>}
      {edges && !plan.frame && plan.corners > 0 && plan.pegs.length < 3 && <p>{plan.pegs.length ? `Only ${plan.pegs.length} lid ${plan.pegs.length === 1 ? "peg fits" : "pegs fit"}.` : "No room for lid pegs."} Check the board can’t lift.</p>}
    </section>
    {mounting === "standoffs" && <Standoffs plan={plan} change={change}/>}
  </>;
}

function Standoffs({plan, change}: Pick<PanelProps, "plan" | "change">) {
  const {settings: s, sites, mounts} = plan;
  const [selected, select] = useState(3);
  const post = s.standoffs[selected], site = sites[selected];
  const pilot = pilotDiameter(s.boardScrew);
  const update = (index: number, patch: Partial<Standoff>) => change(editStandoff(s, index, patch));
  const skipped = sites.flatMap((item, i) => item.enabled && item.occupied ? [4 - i] : []).reverse();
  const fromLeft = plan.boardWidth / 2 + site.homeX;
  const fromBack = plan.boardDepth / 2 + site.homeZ;
  return <>
    <section>
      <h3>Board screws</h3>
      <SegmentedControl options={[{value: "M2", label: "M2"}, {value: "M2.5", label: "M2.5"},
        {value: "M3", label: "M3"}, {value: "custom", label: "Custom"}]}
        value={typeof s.boardScrew === "number" ? "custom" : s.boardScrew}
        onChange={value => change({boardScrew: value === "custom" ? pilot : value})}/>
      <div className="case-pair">
        <Field label="Post diameter" field="postDiameter" value={s.postDiameter} onEdit={postDiameter => change({postDiameter})}/>
        <Field label="Pilot diameter" field="pilot" step={0.05} value={pilot} onEdit={boardScrew => change({boardScrew})}/>
      </div>
      <p>All board posts use these sizes. Presets make plain pilot holes for tapping. Test the fit on your printer.</p>
      {s.postDiameter > pilot && s.postDiameter - pilot < 1.6 - 1e-6 &&
        <p className="case-warning">Less than 0.8 mm of material surrounds the pilot. Consider a wider post.</p>}
    </section>
    <section>
      <h3>Standoff positions <span>{mounts.length} of {sites.length} active</span></h3>
      <p>Drag a numbered post or enter its centre from the board edges. Dotted lines point to the original holes. Check against your physical board.</p>
      <StandoffMap plan={plan} selected={selected} select={select} update={update}/>
      <div className="case-post-select">
        <select aria-label="Standoff" value={selected} onChange={e => select(Number(e.target.value))}>
          {sites.map((_, i) => <option key={i} value={i}>{4 - i} · {MOUNT_CORNERS[i]}{!sites[i].enabled ? " (off)"
            : sites[i].occupied ? " (occupied)" : sites[i].error ? " (!)" : ""}</option>).reverse()}
        </select>
        <label><input type="checkbox" checked={post.enabled} onChange={e => update(selected, {enabled: e.target.checked})}/>Enabled</label>
      </div>
      <div className="case-pair" key={selected}>
        <Field label="From left" field="mountOffset" value={Number((fromLeft + post.dx).toFixed(2))}
          base={fromLeft} onEdit={dx => update(selected, {dx})}/>
        <Field label="From back" field="mountOffset" value={Number((fromBack + post.dz).toFixed(2))}
          base={fromBack} onEdit={dz => update(selected, {dz})}/>
      </div>
      {(!!post.dx || !!post.dz) && <button className="btn-quiet" onClick={() => update(selected, {dx: 0, dz: 0})}>Reset this position</button>}
      {!!skipped.length && <p className="case-warning">Skipped occupied {skipped.length === 1 ? "post" : "posts"} {skipped.join(", ")}. Check the underside for parts or joints.</p>}
      {!plan.mountError && mounts.length < 3 && <p>Fewer than three posts are active. Check stability or use edge supports.</p>}
    </section>
  </>;
}
