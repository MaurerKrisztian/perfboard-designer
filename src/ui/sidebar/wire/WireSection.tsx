import {useState} from "react";
import {DEFAULT_WIRE_WIDTH, WIRE_GAUGES, wireGauge} from "../../../project-file/wire-gauge";
import {BoardState} from "../../../state/BoardState";
import {SelectionState} from "../../../state/SelectionState";
import {ToolState} from "../../../state/ToolState";
import {SegmentedControl} from "../../components/SegmentedControl";
import {setWireGrid, setWireSide, setWireWidth} from "../../../features/wire";
import {useEditor} from "../../hooks/use-editor";
import {cx} from "../../lib/class-names";
import {SidebarSection} from "../SidebarSection";
import {ColorPalette} from "./ColorPalette";
import {SpectrumPicker} from "./SpectrumPicker";

// Show the selected jumpers' gauge, leaving all buttons unpressed for a mixed selection.
// Selecting an existing wire doesn't change the gauge of the next one drawn.
function displayedWidth() {
  const wires = SelectionState.lines.filter(line => line.kind !== "solder");
  if (!wires.length) return ToolState.selectedWireWidth;
  const width = wires[0].width ?? DEFAULT_WIRE_WIDTH;
  return wires.every(line => (line.width ?? DEFAULT_WIRE_WIDTH) === width) ? width : undefined;
}

function breadboardHint(awg: number | undefined) {
  if (awg === undefined) return;
  if (awg >= 28) return `${awg} AWG wire may make poor contact in a breadboard. Try 22–26 AWG solid wire.`;
  if (awg <= 20) return `${awg} AWG wire may damage breadboard contacts. Try 22–26 AWG solid wire.`;
}

export function WireSection() {
  const color = useEditor(() => ToolState.activeWireColor);
  const width = useEditor(displayedWidth);
  const halfGrid = useEditor(() => ToolState.halfGridBends);
  const side = useEditor(() => ToolState.wireSide);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  const hint = breadboard && width !== undefined ? breadboardHint(wireGauge(width)?.awg) : undefined;
  const [customColorOpen, setCustomColorOpen] = useState(false);

  const badge = <span id="activeColorBadge" className="active-color-dot" title="The colour new wires get" style={{background: color}}/>;

  return (
    <SidebarSection id="wire" bodyId="wireSection" icon="wire" title="Wire" extra={badge} remember>
      {!breadboard && (
        <div role="group" aria-label="New wire side" title="Auto draws on the side you’re viewing">
          <div className="wire-side-label">New wire side</div>
          <SegmentedControl id="wireSideSelector" value={side} onChange={setWireSide} options={[
            {value: "auto", label: "Auto"},
            {value: "top", label: "Top"},
            {value: "bottom", label: "Solder side"},
          ]}/>
        </div>
      )}
      {!breadboard && (
        <div role="group" aria-label="Wire bend grid" title="Click between pads to bend a wire. Ends still snap to pads.">
          <div className="wire-side-label">Wire bend grid</div>
          <SegmentedControl id="wireGridSelector" value={halfGrid ? "half" : "full"} onChange={setWireGrid} options={[
            {value: "full", label: "2.54 mm"},
            {value: "half", label: "1.27 mm"},
          ]}/>
        </div>
      )}
      <div className="gauge-selector" id="wireGaugeSelector" role="group" aria-label="Wire gauge (AWG)">
        {WIRE_GAUGES.map((gauge, index) => (
          <button key={gauge.width} className={cx("gauge-btn", width === gauge.width && "active-mode")} aria-pressed={width === gauge.width}
            title={`${gauge.awg} AWG · ${gauge.diameterMm} mm bare conductor diameter`}
            onClick={() => setWireWidth(gauge.width)}>
            <span className="gauge-line" style={{height: index + 1}}/>
            <span>{gauge.awg} AWG</span>
          </button>
        ))}
      </div>
      {hint && <p className="gauge-hint" role="status">{hint}</p>}
      <ColorPalette active={color} onToggleCustomColor={() => setCustomColorOpen(open => !open)}/>
      {customColorOpen && <SpectrumPicker/>}
    </SidebarSection>
  );
}
