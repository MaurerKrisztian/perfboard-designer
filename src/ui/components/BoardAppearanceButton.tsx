import {useEffect, useRef, useState} from "react";
import {createPortal} from "react-dom";
import {FINISHES, hasEdgeSpace, MOUNT_MM, mountingHoles, PERFBOARD_COLOR, STRIPBOARD_COLOR} from "../../board-render";
import {SurfacePreview} from "./SurfacePreview";
import type {NewBoard} from "../../features/project/new-board";
import {BOARD_COLORS, BOARD_PRESETS, BoardAppearance, DEFAULT_APPEARANCES, sameAppearance} from "../../project-file/board-appearance";
import {boardSizeMm} from "../../project-file/board-size";
import type {SavedHoleNames} from "../../project-file/project-file";
import {Icon} from "./Icon";
import {Modal} from "./Modal";
import {SegmentedControl} from "./SegmentedControl";
import "./board-appearance.css";

interface Props {
  board: NewBoard;
  holeNames?: SavedHoleNames;
  mounted?: boolean;
  onChange: (appearances: NewBoard["appearances"]) => void;
}

function presetName(board: NewBoard, appearance?: BoardAppearance) {
  if (!appearance) return "Original";
  return BOARD_PRESETS[board.type].find(p => sameAppearance(appearance, p.appearance))?.name ?? "Custom";
}

// A single entry point in the sidebar and both setup cards. Only Apply writes to
// the parent, so trying several surfaces is one edit (or none on Cancel).
export function BoardAppearanceButton(props: Props) {
  const {board} = props;
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const current = board.appearances?.[board.type];
  const close = () => {
    setOpen(false);
    button.current?.focus({preventScroll: true});
  };
  return (
    <>
      <button ref={button} className="surface-button" type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <span>Appearance</span>
        {current && <span className="surface-chip" style={{backgroundColor: current.color, color: FINISHES[current.finish].metal}}/>}
        <span>{presetName(board, current)}</span><Icon name="chevron-right" className="icon"/>
      </button>
      {open && createPortal(<AppearanceDialog {...props} onClose={close}/>, document.body)}
    </>
  );
}

function AppearanceDialog({board, holeNames, mounted, onChange, onClose}: Props & {onClose: () => void}) {
  const type = board.type;
  const [draft, setDraft] = useState(board.appearances?.[type]);
  const [face, setFace] = useState<"top" | "bottom">(type === "stripboard" ? "bottom" : "top");
  // Editing one field on an original board should leave the others alone.
  const surface: BoardAppearance = draft ?? {
    ...DEFAULT_APPEARANCES[type], color: type === "perfboard" ? PERFBOARD_COLOR : STRIPBOARD_COLOR,
    finish: "copper", mounting: false, rounded: false, silk: "white",
  };
  const change = (patch: Partial<BoardAppearance>) => {
    if (surface.sides === "single" && (patch.finish || patch.pads || patch.edgePads !== undefined)) setFace("bottom");
    setDraft({...surface, ...patch});
  };
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    dialog.current?.querySelector("button")?.focus({preventScroll: true});
  }, []);
  const edgeSpace = hasEdgeSpace(board);
  const mounts = mountingHoles(board).length > 0;
  const size = boardSizeMm(board);
  const apply = () => {
    onChange({...board.appearances, [type]: draft});
    onClose();
  };

  return (
    <Modal title="Board appearance" className="surface-dialog" onClose={onClose}>
      <div ref={dialog} className="modal-body">
        <div className="surface-workbench">
          <div className="surface-preview">
            <SurfacePreview board={board} surface={draft} below={face === "bottom"} holeNames={holeNames}/>
          </div>
          <div className="surface-preview-info">
            <SegmentedControl value={face} onChange={setFace} options={[
              {value: "top", label: "Component side"}, {value: "bottom", label: "Solder side"},
            ]}/>
            <div className="surface-caption" aria-live="polite">
              <strong>{presetName(board, draft)} · {type === "perfboard" ? "Perfboard" : "Stripboard"}</strong>
              <span>{size.nominal ? size.width + " × " + size.height + " mm · " : ""}{board.cols} × {board.rows} holes</span>
              <span>{type === "stripboard" ? "Strips visible through the top" : !draft || surface.sides === "double"
                ? "Plated holes on both sides" : "Pads on the solder side only"}</span>
            </div>
          </div>
        </div>
        <div className="surface-options">
          <div className="surface-presets" role="group" aria-label="Board presets">
            {BOARD_PRESETS[type].map(({name, appearance}) => (
              <button type="button" key={name} onClick={() => setDraft(mounted ? {...appearance, mounting: true} : appearance)} aria-pressed={sameAppearance(appearance, draft)}>
                <SurfacePreview board={board} surface={appearance} below small/>
                {name}
              </button>
            ))}
          </div>
          <div className="surface-row">
            <span>Board color</span>
            <div className="surface-colors" role="group" aria-label="Board color">
              {Object.entries(BOARD_COLORS).map(([name, color]) => (
                <button type="button" key={name} title={name} aria-label={name} aria-pressed={surface.color === color}
                  style={{backgroundColor: color}} onClick={() => change({color})}/>
              ))}
              <label className="surface-custom" title="Custom color">
                <Icon name="color" className="icon"/>
                <input type="color" aria-label="Custom board color" value={surface.color} onChange={e => change({color: e.target.value})}/>
              </label>
            </div>
          </div>
          <div className="surface-row">
            <span>Finish</span>
            <div className="board-switch" role="group" aria-label="Metal finish">
              {(Object.keys(FINISHES) as BoardAppearance["finish"][]).map(finish => (
                <button type="button" key={finish} aria-pressed={surface.finish === finish} className={surface.finish === finish ? "active-mode" : ""}
                  onClick={() => change({finish})}>
                  <span className="surface-metal" style={{borderColor: FINISHES[finish].metal}}/>{FINISHES[finish].name}
                </button>
              ))}
            </div>
          </div>
          {type === "perfboard" && <>
            <div className="surface-row">
              <span>Pad sides</span>
              <SegmentedControl value={surface.sides} onChange={sides => change({sides})}
                options={[{value: "single", label: "Single"}, {value: "double", label: "Double"}]}/>
            </div>
            <div className="surface-row">
              <span>Pad shape</span>
              <SegmentedControl value={surface.pads} onChange={pads => change({pads})} options={[
                {value: "round", label: "Round"}, {value: "square", label: "Square"}, {value: "locator", label: "Every 5th"},
              ]}/>
            </div>
          </>}
          <div className="surface-row">
            <span>Silkscreen</span>
            <SegmentedControl value={surface.silk} onChange={silk => change({silk})} options={[
              {value: "auto", label: "Auto"}, {value: "white", label: "White"}, {value: "black", label: "Black"}, {value: "none", label: "Off"},
            ]}/>
          </div>
          <div className="surface-checks">
            <label><input type="checkbox" checked={surface.rounded} onChange={e => change({rounded: e.target.checked})}/>Rounded corners</label>
            <label><input type="checkbox" disabled={!mounts || mounted} checked={mounts && surface.mounting}
              onChange={e => change({mounting: e.target.checked})}/>{MOUNT_MM} mm mounting holes</label>
            {type === "perfboard" && <label><input type="checkbox" disabled={!edgeSpace} checked={edgeSpace && !!surface.edgePads}
              onChange={e => change({edgePads: e.target.checked})}/>Edge pads</label>}
          </div>
          {type === "perfboard" && <p className="surface-help">{edgeSpace
            ? "Edge pads are visual only. They add no wiring points."
            : "Edge pads need a wider border. Try 18 × 24 holes."}</p>}
          {mounted && <p className="surface-help">Move or remove the corner spacers to turn off mounting holes.</p>}
          {!mounts && <p className="surface-help">Choose a standard size with space for mounting holes.</p>}
        </div>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-quiet" disabled={mounted} aria-pressed={!draft} onClick={() => setDraft(undefined)}>Original look</button>
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="button" className="btn-primary" onClick={apply}>Apply</button>
      </div>
    </Modal>
  );
}
