import {FACES, Face, MAX_OPENINGS, Opening, limit} from "../../project-file/enclosure";
import {isEnd, openingHeight} from "../../viewer-3d/enclosure/fit";
import {SegmentedControl} from "../components/SegmentedControl";
import {Icon} from "../components/Icon";
import {Field, PanelProps} from "./Settings";

interface Props extends PanelProps {
  selected: number;
  select: (index: number, face: Face) => void;
}

const shapes = [
  {value: "round", label: "Round"}, {value: "rectangle", label: "Rectangle"}, {value: "slot", label: "Slot"},
] as const;

export function Cutouts({board, plan, change, selected, select}: Props) {
  const {openings} = plan.settings;
  const hole = openings[selected], panel = plan.openings[selected];
  const port = board.ports.find(p => p.id === hole?.follow);
  const reach = plan.reach.find(p => p.id === hole?.follow)?.distance;
  const available = board.ports.filter(p => !openings.some(h => h.follow === p.id));
  const add = (next: Opening) => {
    change({openings: [...openings, next]});
    select(openings.length, next.face);
  };
  const update = (patch: Partial<Opening>) =>
    change({openings: openings.map((item, i) => i === selected ? {...item, ...patch} : item)});
  const remove = () => {
    const next = openings.filter((_, i) => i !== selected);
    change({openings: next});
    select(next.length - 1, next[next.length - 1]?.face ?? "front");
  };
  const position = (face: Face) => ({face, u: 0, v: face === "lid" ? 0 : limit("v", (plan.settings.wall + plan.seam) / 2)});
  const field = (key: "width" | "height" | "u" | "v", label: string) =>
    <Field label={label} field={key} value={hole[key]} onEdit={value => update({[key]: value})}/>;
  return <>
    <section>
      <h3>New cutout</h3>
      <div className="case-add">
        {shapes.map(({value, label}) =>
          <button key={value} disabled={openings.length >= MAX_OPENINGS}
            onClick={() => add({...position("front"), shape: value, width: value === "round" ? 6 : 10, height: value === "slot" ? 3 : 6})}>
            <svg viewBox="0 0 24 20" aria-hidden="true">
              {value === "round" ? <circle cx="12" cy="10" r="7"/> :
                <rect x="2" y={value === "slot" ? 6 : 3} width="20" height={value === "slot" ? 8 : 14} rx={value === "slot" ? 4 : 1}/>}
            </svg>{label}
          </button>)}
      </div>
      {available.length > 0 && <select aria-label="Add cutout linked to a part" value="" disabled={openings.length >= MAX_OPENINGS}
        onChange={e => {
          const p = available.find(item => item.id === e.target.value);
          if (p) add({shape: p.width === p.height ? "round" : "rectangle", face: p.face, width: p.width, height: p.height,
            follow: p.id, u: 0, v: 0});
        }}>
        <option value="" disabled>+ Align to a part ({available.length})</option>
        {available.map(p => <option key={p.id} value={p.id}>{p.ref} · {p.name} · {p.face}</option>)}
      </select>}
      {!hole && <p>Add a hole for a cable, switch or connector. Drag its centre on the 3D model to position it.</p>}
    </section>
    {!!openings.length && <section>
      <h3>Cutouts <span>{openings.length} / {MAX_OPENINGS}</span></h3>
      <div className="case-list">
        {plan.openings.map((item, i) => {
          const ref = board.ports.find(p => p.id === item.follow)?.ref;
          return <button key={i} aria-pressed={i === selected} onClick={() => select(i, item.face)}>
            <span>{i + 1} · {ref ? ref + " · " : ""}{item.face}</span>
            <span>{item.shape === "round" ? "Ø" + item.width : item.width + " × " + openingHeight(item)} mm</span>
            {plan.errors[i] && <strong title={plan.errors[i]}>!</strong>}
          </button>;
        })}
      </div>
    </section>}
    {hole && <section key={selected}>
      <h3>Edit cutout {selected + 1}
        <button className="btn-quiet" onClick={remove} aria-label="Remove cutout" title="Remove cutout"><Icon name="trash"/></button>
      </h3>
      {plan.errors[selected] && <p role="alert" className="case-warning">{plan.errors[selected]}</p>}
      {hole.follow ? <>
        <div className="case-link">
          <Icon name="link"/>{port?.ref ?? "Missing part"} · {panel.face}
          <button onClick={() => update({...panel, u: limit("u", panel.u), v: limit("v", panel.v), follow: undefined})}>Unlink</button>
        </div>
        {reach !== undefined && <p>Model {reach > 0 ? "extends" : "sits"} {Math.abs(reach).toFixed(1)} mm {reach > 0 ? "beyond" : "behind"} the outer face. Check plug reach and hole size on your hardware.</p>}
      </> : <select aria-label="Panel" value={hole.face} onChange={e => {
        const face = e.target.value as Face;
        update(position(face));
        select(selected, face);
      }}>
        {FACES.map(face => <option key={face} value={face}>{face[0].toUpperCase() + face.slice(1)}{face !== "lid" && " wall"}</option>)}
      </select>}
      <SegmentedControl options={[...shapes]} value={hole.shape} onChange={shape => update({shape})}/>
      <div className="case-pair">
        {field("width", hole.shape === "round" ? "Diameter" : "Width")}
        {hole.shape !== "round" && field("height", panel.face === "lid" ? "Depth" : "Height")}
      </div>
      <div className="case-pair">
        {field("u", isEnd(panel.face) ? "Front offset" : "Right offset")}
        {field("v", panel.face === "lid" ? "Front offset" : hole.follow ? "Vertical offset" : "From bottom")}
      </div>
      <p>Drag the crosshair to move or the dots to resize. {hole.follow ? "Offsets start at the part axis." : "Offsets start at the panel centre. Side heights start at the outside bottom."}</p>
    </section>}
  </>;
}
