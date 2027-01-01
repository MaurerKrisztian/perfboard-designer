import {useState} from "react";
import type {NetlistImportResult, PartImport} from "../../integrations";
import type {CustomPartSpec} from "../../parts/custom-parts";

// The saved module as drawn in the part editor. Pin order comes from the spec, never
// from the order of the holes or the direction the module faces on the board.
function PinLayout({spec, active}: {spec: CustomPartSpec; active?: number}) {
  return (
    <figure className="netlist-layout">
      <svg viewBox={`0 0 ${spec.cols} ${spec.rows}`} role="img" aria-label={`Pin layout of ${spec.name}`}>
        <rect width={spec.cols} height={spec.rows} rx=".24" fill={spec.color || "#294838"}/>
        {spec.pins.map(({at: [x, y]}, i) => (
          <g key={i} transform={`translate(${x + 0.5} ${y + 0.5})`} className={active === i + 1 ? "is-active" : undefined}>
            <rect x="-.39" y="-.39" width=".78" height=".78" rx={i ? ".39" : ".09"}/>
            <text textAnchor="middle" y=".15" fontSize={i < 99 ? ".46" : ".32"}>{i + 1}</text>
          </g>
        ))}
      </svg>
      <figcaption>{spec.cols} × {spec.rows} holes · {spec.pins.length} pins</figcaption>
    </figure>
  );
}

export function NetlistPinMap({part, preview}: {part: PartImport; preview: NetlistImportResult}) {
  const [active, setActive] = useState<number>();
  const match = preview.padMaps.get(part.ref);
  if (!match) return null;
  const {component, map} = match;
  const plan = component.part;
  const custom = plan?.kind === "advanced-component" ? plan.custom : undefined;
  const labels = new Map(component.pins.map(({pin, label}) => [pin, label]));
  const nets = new Map<number, string>();
  for (const net of preview.requirements.nets) {
    for (const pin of net.pins) {
      if (pin.componentId === component.id) nets.set(pin.pin, net.name ?? "Unnamed net");
    }
  }
  for (const pin of preview.requirements.unused) {
    if (pin.componentId === component.id) nets.set(pin.pin, "Unused");
  }
  return (
    <div className="netlist-pin-map">
      {custom && <PinLayout spec={custom} active={active}/>}
      <div className="netlist-pin-table" tabIndex={0} role="region" aria-label={`Pin mapping for ${part.ref}`}>
        <table>
          <thead><tr><th>Source pad</th><th>{component.ref} pin</th><th>Net</th></tr></thead>
          <tbody onMouseLeave={() => setActive(undefined)}>
            {part.pads.map(({pad, name}) => {
              const pin = map[pad];
              const missing = !Number.isInteger(pin) || preview.lost.includes(`${part.ref}.${pad}`);
              return (
                <tr key={pad} onPointerEnter={() => setActive(pin)} className={missing ? "is-missing" : undefined}>
                  <td><b>{pad}</b> {name}</td>
                  <td>{Number.isInteger(pin) ? <><b>{pin}</b> {labels.get(pin)}</> : "No pin"}</td>
                  <td>{missing ? "Left out" : nets.get(pin) ?? "Unassigned"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
