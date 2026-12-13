import {BoardState} from "../../state/BoardState";
import {setBreadboardSize} from "../../features/breadboard";
import {setOffBoardSpace} from "../../features/project/resize-grid";
import {BREADBOARD_SIZES, breadboardShape, BreadboardSize} from "../../project-file/breadboard";
import {DEFAULT_OFF_BOARD_SPACE, MAX_OFF_BOARD_SPACE} from "../../project-file/off-board";
import {NumberField} from "../components/NumberField";
import {SegmentedControl} from "../components/SegmentedControl";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {SidebarSection} from "./SidebarSection";

// The Breadboard section, in the Board section's place while the breadboard is open: its size (half,
// full or mini, as they're sold), and room round it for parts off it (a battery holder, a pot on its
// leads), wired to it as on a perfboard.

export const BREADBOARD_SIZE_OPTIONS: {value: BreadboardSize; label: string}[] = BREADBOARD_SIZES.map(size => {
  const shape = breadboardShape(size);
  return {value: size, label: `${shape.name.replace(" size", "")} · ${shape.tiePoints}`};
});

export function BreadboardSection() {
  const size = useEditor(() => BoardState.breadboardSize);
  const space = useEditor(() => BoardState.offBoardSpace);
  const shape = breadboardShape(size);
  return (
    <SidebarSection id="breadboard" bodyId="breadboardSection" icon="breadboard" title="Breadboard" remember>
      <SegmentedControl id="breadboardSizeSelector" options={BREADBOARD_SIZE_OPTIONS} value={size} onChange={next => void setBreadboardSize(next)}/>
      <p className="breadboard-facts">
        {shape.columns} columns of two 5-hole strips{shape.rails.length ? `, ${shape.rails.length} power rails` : ", no power rails"}.
      </p>
      <div className="board-off">
        <label className={cx("board-off-switch", space > 0 && "is-on")}
          title="Room round the breadboard for a battery holder, pots or switches wired to it">
          <input id="breadboardOffBoardSwitch" type="checkbox" checked={space > 0}
            onChange={e => void setOffBoardSpace(e.target.checked ? DEFAULT_OFF_BOARD_SPACE : 0)}/>
          <span>Off-board parts</span>
        </label>
        {space > 0 && (
          <label className="board-off-space" title="Room round the breadboard, in holes">
            <NumberField id="breadboardOffBoardSpace" aria-label="Room round the breadboard, in holes" value={space} min={1} max={MAX_OFF_BOARD_SPACE}
              onCommit={value => setOffBoardSpace(value)}/>
            <span>holes</span>
          </label>
        )}
      </div>
    </SidebarSection>
  );
}
