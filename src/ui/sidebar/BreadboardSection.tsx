import {BoardState} from "../../state/BoardState";
import {setBreadboardGap, setBreadboardSize} from "../../features/breadboard";
import {setOffBoardSpace} from "../../features/project/resize-grid";
import {anyStacked, BREADBOARD_SIZES, breadboardShape, BreadboardSize, breadboardSummary, MAX_BREADBOARD_GAP} from "../../project-file/breadboard";
import {widthAcross} from "../../project-file/breadboard-modules";
import {DEFAULT_OFF_BOARD_SPACE, MAX_OFF_BOARD_SPACE} from "../../project-file/off-board";
import {NumberField} from "../components/NumberField";
import {SegmentedControl} from "../components/SegmentedControl";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {BreadboardList} from "./BreadboardList";
import {SidebarSection} from "./SidebarSection";

// The Breadboard section, in the Board section's place while the breadboard is open: its size (half,
// full or mini, as they're sold), others put to the right of it or below, and how far below, and room
// round them for parts off them (a battery holder, a pot on its leads), wired to them as on a
// perfboard.

export const BREADBOARD_SIZE_OPTIONS: {value: BreadboardSize; label: string}[] = BREADBOARD_SIZES.map(size => {
  const shape = breadboardShape(size);
  return {value: size, label: `${shape.name.replace(" size", "")} · ${shape.tiePoints}`};
});

export function BreadboardSection() {
  const setup = useEditor(() => BoardState.breadboard);
  const space = useEditor(() => BoardState.offBoardSpace);
  const {size, arrangement, gap} = setup;
  const shape = breadboardShape(size);
  const across = gap !== undefined && anyStacked(setup) && widthAcross(size, gap);
  return (
    <SidebarSection id="breadboard" bodyId="breadboardSection" icon="breadboard" title="Breadboard" remember
      extra={<span className="board-dimensions">{breadboardSummary(setup).tiePoints} holes</span>}>
      <SegmentedControl id="breadboardSizeSelector" options={BREADBOARD_SIZE_OPTIONS} value={size} onChange={next => void setBreadboardSize(next)}/>
      <BreadboardList/>
      {gap !== undefined && (
        <label className="board-off-space breadboard-gap" title="Empty rows between a breadboard and the one below it, 2.54 mm each">
          Gap
          <NumberField id="breadboardGap" aria-label="Gap below a breadboard, in rows" value={gap} min={0} max={MAX_BREADBOARD_GAP}
            onCommit={setBreadboardGap}/>
          <span>{gap === 1 ? "row" : "rows"}{across && ` · fits a ${across} dev board across`}</span>
        </label>
      )}
      <p className="breadboard-facts">
        {arrangement ? `Only jumpers join the boards${shape.rails.length ? ", power rails included" : ""}.`
          : `${shape.columns} columns of two 5-hole strips${shape.rails.length ? ", 4 power rails" : ", no power rails"}.`}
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
