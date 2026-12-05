import {DragEvent, KeyboardEvent, useEffect, useState} from "react";
import {BuildItem, BuildStep} from "../../project-file/build-order";
import {BuildState} from "../../state/BuildState";
import {BuildGuide} from "../../features/build-guide";
import {goToBuildStep, setBuildEditing} from "../../features/build-mode";
import {pointsAt} from "./points-at";
import {
  addBuildStep, moveBuildItem, moveBuildStep, removeBuildStep, resetBuildOrder, setBuildStepText,
} from "../../features/build-plan";
import {partInfo, PartInfo} from "../nets/part-info";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";

// The Build panel's Edit order: the steps the board is built in, every one open, to change. A step
// is picked by its number, and then a click on a part or wire on the board moves it into that step
// (build-mode.ts); here they're dragged from step to step, or sent to one with the step menu on
// their line. Steps can be named, given a note for whoever builds the board, moved up or down,
// added and taken out. Every change is one undoable step, saved with the board; Automatic order puts
// the order back as it works it out itself.

const DRAG_TYPE = "application/x-perfboard-build-item";

export function BuildOrderEditor({guide}: {guide: BuildGuide}) {
  const custom = useEditor(() => !!BuildState.plan);
  const parts = partInfo(guide.project);
  const [dragging, setDragging] = useState(false);
  return (
    <div className="build-panel is-editing">
      <div className="section-title build-title">
        <Icon name="pencil" className="icon build-title-icon"/>
        <span className="build-title-text">Edit build order</span>
        <button type="button" className="build-edit-done" onClick={() => setBuildEditing(false)}>
          <Icon name="check"/>Done
        </button>
      </div>
      <p className="build-help">
        Pick a step by its number, then click parts and wires on the board to move them into it, or drag them between
        steps here. The order is saved with the board.
      </p>
      <ol className={cx("build-edit-steps", dragging && "is-dragging")}>
        {guide.steps.map((step, index) => (
          <EditStep key={index} guide={guide} step={step} index={index} parts={parts} onDragging={setDragging}/>
        ))}
      </ol>
      <div className="build-edit-actions">
        <button type="button" onClick={() => addBuildStep()}><Icon name="plus"/>Add a step</button>
        {custom && (
          <button type="button" title="Forget this order and build the board in the order worked out from its parts, lowest first"
            onClick={resetBuildOrder}>
            <Icon name="undo"/>Automatic order
          </button>
        )}
      </div>
    </div>
  );
}

interface EditStepProps {
  guide: BuildGuide;
  step: BuildStep;
  index: number;
  parts: Map<string, PartInfo>;
  onDragging(on: boolean): void;
}

function EditStep({guide, step, index, parts, onDragging}: EditStepProps) {
  const current = index === guide.step;
  const [over, setOver] = useState(false);
  const drop = (e: DragEvent, at?: number) => {
    const key = e.dataTransfer.getData(DRAG_TYPE);
    setOver(false);
    onDragging(false);
    if (!key) return;
    e.preventDefault();
    e.stopPropagation();
    moveBuildItem(key, index, at);
  };
  return (
    <li className={cx("build-edit-step", current && "is-current", over && "is-over")}
      onDragOver={e => {
        if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={e => drop(e)}>
      <div className="build-edit-head">
        <button type="button" className="build-step-num" title={current ? "The step parts clicked on the board go into" : "Move parts clicked on the board into this step"}
          aria-pressed={current} onClick={() => goToBuildStep(index)}>{index + 1}</button>
        <StepText key={`${index}:${step.ownTitle ?? ""}`} value={step.ownTitle ?? ""} placeholder={step.title} label={`Step ${index + 1}'s name`}
          onCommit={title => setBuildStepText(index, {title})} onFocus={() => goToBuildStep(index)}/>
        <button type="button" className="build-icon-btn" title="Move the step up" aria-label="Move the step up" disabled={index === 0}
          onClick={() => moveBuildStep(index, index - 1)}><Icon name="chevron-up"/></button>
        <button type="button" className="build-icon-btn" title="Move the step down" aria-label="Move the step down"
          disabled={index === guide.steps.length - 1} onClick={() => moveBuildStep(index, index + 1)}><Icon name="chevron-down"/></button>
        <button type="button" className="build-icon-btn is-danger" aria-label="Take the step out"
          title={index === 0 ? "Take the step out: what's in it moves to the next step" : "Take the step out: what's in it moves to the step before"}
          disabled={guide.steps.length < 2} onClick={() => removeBuildStep(index)}><Icon name="trash"/></button>
      </div>
      {current && (
        <StepText key={`note:${index}:${step.ownNote ?? ""}`} multiline value={step.ownNote ?? ""}
          placeholder={step.note && !step.ownNote ? step.note : "A note for whoever builds it, e.g. bend R3's leads first"}
          label={`Step ${index + 1}'s note`} onCommit={note => setBuildStepText(index, {note})}/>
      )}
      {step.items.length === 0
        ? <p className="build-edit-empty">{current ? "Click parts and wires on the board to move them here." : "Nothing in it yet."}</p>
        : (
          <ul className="build-edit-items">
            {step.items.map((item, at) => (
              <EditItem key={item.key} guide={guide} item={item} index={index} part={partOf(parts, item)}
                onDrop={e => drop(e, at)} onDragging={onDragging}/>
            ))}
          </ul>
        )}
    </li>
  );
}

function partOf(parts: Map<string, PartInfo>, item: BuildItem): PartInfo | undefined {
  return item.kind === "part" || item.kind === "chip" ? parts.get(item.ref) : undefined;
}

interface EditItemProps {
  guide: BuildGuide;
  item: BuildItem;
  index: number;
  part?: PartInfo;
  onDrop(e: DragEvent): void;
  onDragging(on: boolean): void;
}

function EditItem({guide, item, index, part, onDrop, onDragging}: EditItemProps) {
  const text = guide.texts.get(item.key);
  const hovered = useEditor(() => BuildState.hovered === item.key);
  return (
    <li className={cx("build-edit-item", hovered && "is-hovered")} draggable {...pointsAt(item)}
      onDragStart={e => {
        e.dataTransfer.setData(DRAG_TYPE, item.key);
        e.dataTransfer.effectAllowed = "move";
        onDragging(true);
      }}
      onDragEnd={() => onDragging(false)}
      onDragOver={e => {
        if (e.dataTransfer.types.includes(DRAG_TYPE)) e.preventDefault();
      }}
      onDrop={onDrop}>
      <span className="build-grip" aria-hidden="true"><Icon name="grip"/></span>
      <span className="build-item-icon" aria-hidden="true">
        {part?.icon ? <img src={part.icon} alt=""/> : <Icon name={item.kind === "cut" ? "cut" : item.kind === "test" ? "check" : item.kind === "wire" ? "wire" : "chip"}/>}
      </span>
      <span className="build-item-text">
        <span className="build-item-line"><strong>{text?.name}</strong><span className="build-item-what">{text?.what}</span></span>
      </span>
      {/* The step it's in, as a small tag: the menu over it moves it to another. */}
      <span className="build-move" title="Move it to another step">
        <span aria-hidden="true">{index + 1}<Icon name="chevron-down"/></span>
        <select value={index} aria-label={`Move ${text?.name ?? "it"} to another step`}
          onChange={e => moveBuildItem(item.key, Number(e.target.value))}>
          {guide.steps.map((step, i) => <option key={i} value={i}>{`${i + 1}. ${step.title}`}</option>)}
        </select>
      </span>
    </li>
  );
}

interface StepTextProps {
  value: string;
  placeholder: string;
  label: string;
  multiline?: boolean;
  onCommit(text: string): void;
  onFocus?(): void;
}

// A step's name or note, saved when it's left or Enter is pressed (Escape puts it back).
function StepText({value, placeholder, label, multiline, onCommit, onFocus}: StepTextProps) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const commit = () => {
    if (text.trim() !== value) onCommit(text);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    if (e.key === "Escape") {
      setText(value);
      e.currentTarget.blur();
      e.stopPropagation();
    } else if (e.key === "Enter" && (!multiline || e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };
  return multiline
    ? <textarea className="build-edit-note" rows={2} value={text} placeholder={placeholder} aria-label={label} maxLength={2000}
      onChange={e => setText(e.target.value)} onBlur={commit} onKeyDown={onKeyDown} onFocus={onFocus}/>
    : <input className="build-edit-title" value={text} placeholder={placeholder} aria-label={label} maxLength={120}
      onChange={e => setText(e.target.value)} onBlur={commit} onKeyDown={onKeyDown} onFocus={onFocus}/>;
}
