import {SolderedBoardType, StripDirection} from "../../project-file/project-file";
import {boardSizeMm, GRID_PRESETS} from "../../project-file/board-size";
import {MAX_BOARD_SIDE, NewBoard} from "../../features/project/new-board";
import {cx} from "../lib/class-names";
import {NumberField} from "./NumberField";
import {BoardAppearanceButton} from "./BoardAppearanceButton";
import {SegmentedControl} from "./SegmentedControl";

// A board to start on, picked in one place: perfboard or stripboard (and a stripboard's strip
// direction), and its size, from the sizes boards are sold in or typed in holes. Changes go out as
// they're made; the New project card keeps them for its board, the empty board's card applies them.

export const BOARD_TYPES: {value: SolderedBoardType; label: string}[] = [
  {value: "perfboard", label: "Perfboard"},
  {value: "stripboard", label: "Stripboard"},
];

export const STRIP_DIRECTIONS: {value: StripDirection; label: string}[] = [
  {value: "horizontal", label: "↔ Horizontal strips"},
  {value: "vertical", label: "↕ Vertical strips"},
];

// "Perfboard, 18 × 24 holes"
export function describeBoard(board: NewBoard): string {
  const type = BOARD_TYPES.find(t => t.value === board.type)?.label ?? board.type;
  return `${type}, ${board.cols} × ${board.rows} holes`;
}

export function boardSpan(board: NewBoard): string {
  const {width, height, nominal} = boardSizeMm({...board, appearance: board.appearances?.[board.type]});
  if (nominal) return `${width / 10} × ${height / 10} cm`;
  return `about ${(width / 10).toFixed(1)} × ${(height / 10).toFixed(1)} cm`;
}

interface BoardSetupFieldsProps {
  board: NewBoard;
  onChange: (board: NewBoard) => void;
  // Gives the size fields ids, so their labels hold even with two of these on the page.
  idPrefix: string;
  hideType?: boolean;
}

export function BoardSetupFields({board, onChange, idPrefix, hideType}: BoardSetupFieldsProps) {
  const set = (change: Partial<NewBoard>) => onChange({...board, ...change});
  return (
    <div className="board-setup">
      <SegmentedControl hidden={hideType} options={BOARD_TYPES} value={board.type} onChange={type => set({type})}/>
      <SegmentedControl options={STRIP_DIRECTIONS} value={board.strips} hidden={board.type !== "stripboard"}
        onChange={strips => set({strips})}/>
      <div className="board-setup-presets" role="group" aria-label="Common board sizes">
        {GRID_PRESETS.map(preset => {
          const on = preset.cols === board.cols && preset.rows === board.rows;
          return (
            <button key={preset.widthMm} type="button" className={cx("size-preset", on && "is-on")} aria-pressed={on}
              onClick={() => set({cols: preset.cols, rows: preset.rows})}>
              <span className="size-preset-name">{preset.widthMm / 10} × {preset.heightMm / 10} cm</span>
              <span className="size-preset-holes">{preset.cols} × {preset.rows}</span>
            </button>
          );
        })}
      </div>
      <div className="board-setup-size">
        <label className="grid-field" htmlFor={`${idPrefix}Cols`}>
          <span>Width</span>
          <NumberField id={`${idPrefix}Cols`} min={1} max={MAX_BOARD_SIDE} value={board.cols} onCommit={cols => set({cols})}/>
        </label>
        <span className="grid-times" aria-hidden="true">×</span>
        <label className="grid-field" htmlFor={`${idPrefix}Rows`}>
          <span>Height</span>
          <NumberField id={`${idPrefix}Rows`} min={1} max={MAX_BOARD_SIDE} value={board.rows} onCommit={rows => set({rows})}/>
        </label>
        <span className="board-setup-span">holes, {boardSpan(board)}</span>
      </div>
      <BoardAppearanceButton board={board} onChange={appearances => set({appearances})}/>
    </div>
  );
}
