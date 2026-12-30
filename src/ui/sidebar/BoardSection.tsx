import {BoardList} from "../board/Panels";
import {useEffect, useState} from "react";
import {BoardState} from "../../state/BoardState";
import {mountsInUse, switchBoard} from "../../features/board-type";
import {boardSize, resizeBoard, setOffBoardSpace} from "../../features/project/resize-grid";
import {DEFAULT_OFF_BOARD_SPACE, MAX_OFF_BOARD_SPACE} from "../../project-file/off-board";
import {BoardAppearanceButton} from "../components/BoardAppearanceButton";
import {NumberField} from "../components/NumberField";
import {cx} from "../lib/class-names";
import {GRID_PRESETS} from "../../project-file/board-size";
import {SegmentedControl} from "../components/SegmentedControl";
import {boardSpan, BOARD_TYPES, STRIP_DIRECTIONS} from "../components/BoardSetupFields";
import {useEditor} from "../hooks/use-editor";
import {SidebarSection} from "./SidebarSection";
import {openHoleName} from "../../features/hole-names";
import {openDialog} from "../dialogs/dialog-store";
import {Icon} from "../components/Icon";

// The Board section: perfboard or stripboard (and a stripboard's strip direction), the board's
// size in holes, typed or picked from the common board sizes, Off-board parts: room round the
// board for parts that aren't on it (src/project-file/off-board.ts), and how much, beside it, and
// Hole names: the top-left hole's name, which opens HoleNamesDialog to name the holes as the
// board in hand prints them. Kept to a few short rows, so the parts list above has the panel's
// height.

export function BoardSection() {
  const setup = useEditor(() => BoardState.setup);
  const mounted = useEditor(mountsInUse);
  const holeNames = useEditor(() => BoardState.holeNames);
  const topLeft = useEditor(() => openHoleName([0, 0]));
  const cols = useEditor(() => boardSize().cols);
  const rows = useEditor(() => boardSize().rows);
  const [width, setWidth] = useState(String(cols));
  const [height, setHeight] = useState(String(rows));

  // The fields show the board's size whenever it changes (a project opened, a resize).
  useEffect(() => {
    setWidth(String(cols));
    setHeight(String(rows));
  }, [cols, rows]);

  // A cancelled resize puts the fields back to the board's size.
  const resize = async (w: number, h: number) => {
    if (await resizeBoard(w, h)) return;
    setWidth(String(cols));
    setHeight(String(rows));
  };

  // Show the applied grid even while the user is editing the hole counts.
  const dimensions = (
    <span className="board-dimensions" title="Board width × height">
      {setup.type !== "breadboard" && boardSpan({...setup, type: setup.type, cols, rows})}
    </span>
  );

  const enclosureButton = (
    <button className="board-enclosure-btn" onClick={() => openDialog({kind: "enclosure"})}>
      <Icon name="enclosure"/>Design 3D enclosure
    </button>
  );

  if (setup.panels) return (
    <SidebarSection id="board" bodyId="gridSection" icon="board" title="Boards" extra={setup.panels.length} remember>
      <BoardList/>
      {enclosureButton}
      <OffBoardSpace/>
    </SidebarSection>
  );

  return (
    <SidebarSection id="board" bodyId="gridSection" icon="board" title="Board" extra={dimensions} remember>
      <SegmentedControl id="boardTypeSelector" options={BOARD_TYPES} value={setup.type} onChange={type => switchBoard({type})}/>
      <SegmentedControl id="stripDirectionSelector" options={STRIP_DIRECTIONS} value={setup.strips}
        hidden={setup.type !== "stripboard"} onChange={strips => switchBoard({strips})}/>
      <form className="grid-inputs" onSubmit={e => {
        e.preventDefault();
        void resize(parseInt(width), parseInt(height));
      }}>
        <label className="grid-field" title="Holes across">
          <span>W</span>
          <input type="number" id="dotMatrixWidth" min="1" aria-label="Width in holes" value={width} onChange={e => setWidth(e.target.value)}/>
        </label>
        <span className="grid-times" aria-hidden="true">×</span>
        <label className="grid-field" title="Holes down">
          <span>H</span>
          <input type="number" id="dotMatrixHeight" min="1" aria-label="Height in holes" value={height} onChange={e => setHeight(e.target.value)}/>
        </label>
        <button id="resizeGridBtn" type="submit">Resize</button>
      </form>
      <div className="grid-presets" id="gridPresets">
        {GRID_PRESETS.map(preset => (
          <button key={preset.widthMm} className="preset-btn" title={`${preset.widthMm / 10} × ${preset.heightMm / 10} cm: ${preset.cols} × ${preset.rows} holes`} onClick={() => {
            setWidth(String(preset.cols));
            setHeight(String(preset.rows));
            void resize(preset.cols, preset.rows);
          }}>{preset.widthMm / 10}x{preset.heightMm / 10}</button>
        ))}
      </div>
      {setup.type !== "breadboard" && (
        <BoardAppearanceButton board={{...setup, type: setup.type, cols, rows}} holeNames={holeNames} mounted={mounted}
          onChange={appearances => switchBoard({appearances})}/>
      )}
      <OffBoardSpace/>
      <div className="board-holes">
        <span>Hole names</span>
        <button id="holeNamesBtn" type="button" className="preset-btn" title="Name the holes as your board prints them"
          onClick={() => openDialog({kind: "hole-names"})}>
          <Icon name="pencil"/>{topLeft} at top left
        </button>
      </div>
      <BoardList/>
      {enclosureButton}
    </SidebarSection>
  );
}

function OffBoardSpace() {
  const space = useEditor(() => BoardState.offBoardSpace);
  return (
    <div className="board-off">
      <label className={cx("board-off-switch", space > 0 && "is-on")}
        title="Room round the board for pots, jacks and switches on the case, wired to it">
        <input id="offBoardSwitch" type="checkbox" checked={space > 0}
          onChange={e => void setOffBoardSpace(e.target.checked ? DEFAULT_OFF_BOARD_SPACE : 0)}/>
        <span>Off-board parts</span>
      </label>
      {space > 0 && (
        <label className="board-off-space" title="Room round the board, in holes">
          <NumberField id="offBoardSpace" aria-label="Room round the board, in holes" value={space} min={1} max={MAX_OFF_BOARD_SPACE}
            onCommit={value => setOffBoardSpace(value)}/>
          <span>holes</span>
        </label>
      )}
    </div>
  );
}
