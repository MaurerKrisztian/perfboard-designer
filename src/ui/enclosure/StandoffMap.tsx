import {useState, type PointerEvent} from "react";
import {limit, MOUNT_CORNERS, type Standoff} from "../../project-file/enclosure";
import type {CasePlan} from "../../viewer-3d/enclosure/fit";

type Props = {
  plan: CasePlan;
  selected: number;
  select: (i: number) => void;
  update: (i: number, patch: Partial<Standoff>) => void;
};

type Drag = {id: number; index: number; start: DOMPoint; dx: number; dz: number};

// A top view with its own scale, independent of the assembly camera. Commit
// only on release so each drag is a single undo step and a single CAD rebuild.
export function StandoffMap({plan, selected, select, update}: Props) {
  const {boardWidth, boardDepth, sites, settings} = plan;
  const scale = Math.min(276 / boardWidth, 130 / boardDepth);
  const w = boardWidth * scale, d = boardDepth * scale;
  const [drag, setDrag] = useState<Drag>();
  const point = (e: PointerEvent<SVGSVGElement>) => {
    const matrix = e.currentTarget.getScreenCTM();
    return matrix && new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse());
  };
  const position = (i: number) => {
    const site = sites[i];
    const x = drag?.index === i ? site.homeX + drag.dx : site.x;
    const z = drag?.index === i ? site.homeZ + drag.dz : site.z;
    return {x: Math.max(-w / 2, Math.min(w / 2, x * scale)), y: Math.max(-d / 2, Math.min(d / 2, z * scale))};
  };
  return <svg className="case-post-map" viewBox="-160 -85 320 180" aria-label="Standoff positions from above"
    onPointerDown={e => {
      if (e.button !== 0 || drag) return;
      const start = point(e);
      if (!start) return;
      const distance = (i: number) => Math.hypot(start.x - position(i).x, start.y - position(i).y);
      const index = sites.map((_, i) => i).sort((a, b) => distance(a) - distance(b))[0];
      if (distance(index) > 16) return;
      select(index);
      e.currentTarget.setPointerCapture(e.pointerId);
      const {dx, dz} = settings.standoffs[index];
      setDrag({id: e.pointerId, index, start, dx, dz});
    }}
    onPointerMove={e => {
      if (drag?.id !== e.pointerId) return;
      const p = point(e), site = sites[drag.index];
      if (!p) return;
      const move = (offset: number, delta: number, size: number, home: number) =>
        limit("mountOffset", Math.max(-size / 2 - home, Math.min(size / 2 - home, offset + delta / scale)));
      const original = settings.standoffs[drag.index];
      setDrag({...drag, dx: move(original.dx, p.x - drag.start.x, boardWidth, site.homeX),
        dz: move(original.dz, p.y - drag.start.y, boardDepth, site.homeZ)});
    }}
    onPointerUp={e => {
      if (e.pointerId !== drag?.id) return;
      const {index, dx, dz} = drag;
      setDrag(undefined);
      update(index, {dx, dz});
    }}
    onPointerCancel={() => setDrag(undefined)}>
    <rect x={-w / 2} y={-d / 2} width={w} height={d} rx={4} fill="var(--ink-2)" stroke="var(--line-strong)"/>
    <text x="0" y={d / 2 + 19} fill="var(--silk-dim)" textAnchor="middle" fontSize="11">FRONT</text>
    {sites.map(({homeX, homeZ}, i) => {
      const {x, y} = position(i);
      return <g key={i} stroke="var(--silk-dim)" fill="none">
        <line x1={homeX * scale} y1={homeZ * scale} x2={x} y2={y} strokeDasharray="3 3"/>
        <circle cx={homeX * scale} cy={homeZ * scale} r="3"/>
      </g>;
    })}
    {sites.map((_, i) => i).sort((a, b) => Number(a === selected) - Number(b === selected)).map(i => {
      const {x, y} = position(i);
      const {enabled, occupied, error} = sites[i];
      const color = !enabled ? "var(--silk-dim)" : occupied || error ? "var(--warn)" : "var(--copper-hi)";
      return <g key={i} transform={`translate(${x} ${y})`} style={{cursor: drag ? "grabbing" : "grab"}}>
        <title>{MOUNT_CORNERS[i]}</title>
        {selected === i && <circle r="14" fill="none" stroke={color} strokeWidth="2"/>}
        <circle r="10" stroke={color} fill={enabled ? color : "var(--ink-0)"}/>
        <text y="4" textAnchor="middle" fontSize="12" fontWeight="bold" fill={enabled ? "var(--ink-0)" : color}>{4 - i}</text>
      </g>;
    })}
  </svg>;
}
