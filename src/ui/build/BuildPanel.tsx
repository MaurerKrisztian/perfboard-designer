import {PUBLISHING} from "../../features/build-posts/build-posts";
import {openPublishDialog} from "../posts/PublishDialog";
import {BuildItem, BuildItemText, BuildStep} from "../../project-file/build-order";
import {BuildState} from "../../state/BuildState";
import {BuildGuide, currentBuildGuide, isStepDone} from "../../features/build-guide";
import {
  finishBuildStep, goToBuildStep, resetBuildProgress, setBuildEditing, setBuildMode, setShowNext, toggleBuildItem,
} from "../../features/build-mode";
import {partInfo, PartInfo} from "../nets/part-info";
import {exportProjectPdf} from "../../features/project/project-document";
import {regionalPaper} from "../../features/project/print-style";
import {ProjectState} from "../../state/ProjectState";
import {Icon, IconName} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {BuildOrderEditor} from "./BuildOrderEditor";
import {BuildProgressRing, BuildStepStrip} from "./BuildProgress";
import {pointsAt} from "./points-at";
import "./build.css";

// The right panel in build mode: the board's build guide, a step at a time. Its steps in order, each
// with how much of it is done; the one showing open, with what to mind and a line per thing to put on
// the board, ticked off with a click here or on the board. Edit order changes the steps
// (BuildOrderEditor); Start again takes every tick off; Print the steps makes the project PDF's Build
// steps alone, to take to the bench.

const TESTING_GUIDE = "../learn/testing-your-board/";

export function BuildPanel() {
  const guide = useEditor(currentBuildGuide);
  const editing = useEditor(() => BuildState.editing);
  const showNext = useEditor(() => BuildState.showNext);
  if (editing) return <BuildOrderEditor guide={guide}/>;
  const built = guide.total > 0 && guide.doneCount === guide.total;
  return (
    <div className="build-panel">
      <div className="section-title build-title">
        <Icon name="iron" className="icon build-title-icon"/>
        <span className="build-title-text">Build guide</span>
        <BuildProgressRing done={guide.doneCount} total={guide.total}/>
      </div>
      <div className="build-tools" role="toolbar" aria-label="Build guide">
        <button type="button" className={cx(showNext && "is-on")} aria-pressed={showNext}
          title="Show the parts of the steps to come, faintly" onClick={() => setShowNext(!showNext)}>
          <Icon name="eye"/><span>What's next</span>
        </button>
        <button type="button" title="Change the order the board is built in, and name its steps" onClick={() => setBuildEditing(true)}>
          <Icon name="pencil"/><span>Edit order</span>
        </button>
        <button type="button" title="Take every tick off and start again at the first step" disabled={!guide.doneCount}
          onClick={() => void resetBuildProgress()}>
          <Icon name="undo"/><span>Start again</span>
        </button>
      </div>
      {guide.steps.length > 0 && <BuildStepStrip guide={guide}/>}
      {built && <BuildDone/>}
      {guide.steps.length === 0
        ? <p className="build-empty">Nothing to build yet. Put some parts on the board and their build steps show up here.</p>
        : <ol className="build-steps">{guide.steps.map((step, index) => <StepRow key={index} guide={guide} step={step} index={index}/>)}</ol>}
      <div className="build-foot">
        {guide.steps.length > 0 && (
          <button type="button" title="A PDF of the steps, each with its picture and a box to tick, to take to the bench"
            onClick={() => printSteps(guide)}>
            <Icon name="download"/>Print the steps
          </button>
        )}
        <button type="button" onClick={() => setBuildMode(false)}><Icon name="x"/>Leave build mode</button>
      </div>
    </div>
  );
}

// The project PDF's Build steps on their own, printed where the browser's Save as PDF keeps them.
function printSteps(guide: BuildGuide) {
  const parts = partInfo(guide.project);
  void exportProjectPdf({
    project: guide.project, name: ProjectState.current?.name ?? "Board", sections: ["build"], paper: regionalPaper(),
    iconFor: ref => parts.get(ref)?.icon,
  });
}

function BuildDone() {
  return (
    <div className="build-done" role="status">
      <span className="build-done-badge"><Icon name="sparkle"/></span>
      <div>
        <strong>Board built</strong>
        <p>Every step is ticked off. Before it goes in a box, give it a last look and power it up the careful way.</p>
        <a href={TESTING_GUIDE} target="_blank" rel="noopener">Testing your board<Icon name="external"/></a>
        {PUBLISHING && (
          <button type="button" className="btn build-done-publish" onClick={() => openPublishDialog("build_done")}>
            <Icon name="camera"/>It works? Show it off
          </button>
        )}
      </div>
    </div>
  );
}

function StepRow({guide, step, index}: {guide: BuildGuide; step: BuildStep; index: number}) {
  const current = index === guide.step;
  const done = isStepDone(guide, index);
  const count = step.items.filter(guide.isDone).length;
  return (
    <li className={cx("build-step", current && "is-current", done && "is-done")}>
      <button type="button" className="build-step-head" aria-current={current ? "step" : undefined}
        aria-expanded={current} onClick={() => goToBuildStep(index)}>
        <span className="build-step-num">{done ? <Icon name="check"/> : index + 1}</span>
        <span className="build-step-title">{step.title}</span>
        {step.copperSide && <span className="build-tag" title="Done with the board copper side up">Solder side</span>}
        <span className="build-step-count">{count}/{step.items.length}</span>
      </button>
      {current && <StepBody guide={guide} step={step} done={done}/>}
    </li>
  );
}

function StepBody({guide, step, done}: {guide: BuildGuide; step: BuildStep; done: boolean}) {
  const parts = partInfo(guide.project);
  const last = guide.step === guide.steps.length - 1;
  return (
    <div className="build-step-body">
      {step.note && <p className="build-step-note">{step.note}</p>}
      <ul className="build-items">
        {step.items.map(item => (
          <BuildItemRow key={item.key} item={item} text={guide.texts.get(item.key)} part={partOf(parts, item)} done={guide.isDone(item)}/>
        ))}
      </ul>
      {!done && (
        <button type="button" className="build-step-done" onClick={finishBuildStep}>
          <Icon name="check"/>{last ? "Done: board built" : "Step done"}
        </button>
      )}
    </div>
  );
}

function partOf(parts: Map<string, PartInfo>, item: BuildItem): PartInfo | undefined {
  return item.kind === "part" || item.kind === "chip" ? parts.get(item.ref) : undefined;
}

// What an item that isn't a part shows instead of its catalog picture.
function itemIcon(item: BuildItem, text: BuildItemText | undefined): IconName {
  if (item.kind === "cut") return "cut";
  if (item.kind === "test") return "check";
  if (item.kind === "wire") return text?.what.startsWith("Solder") || text?.what.startsWith("Bare") ? "solder-path" : "wire";
  return "chip";
}

function BuildItemRow({item, text, part, done}: {item: BuildItem; text?: BuildItemText; part?: PartInfo; done: boolean}) {
  const hovered = useEditor(() => BuildState.hovered === item.key);
  return (
    <li className={cx("build-item", done && "is-done", hovered && "is-hovered")} {...pointsAt(item)}>
      <button type="button" role="checkbox" aria-checked={done} onClick={() => toggleBuildItem(item.key)}
        title={done ? "Done: click to take the tick off" : "Click when it's done (or click it on the board)"}>
        <span className="build-check" aria-hidden="true"><Icon name="check"/></span>
        <span className="build-item-icon" aria-hidden="true">
          {part?.icon ? <img src={part.icon} alt=""/> : <Icon name={itemIcon(item, text)}/>}
        </span>
        <span className="build-item-text">
          <span className="build-item-line">
            <strong>{text?.name}</strong>
            <span className="build-item-what">{text?.what}</span>
          </span>
          {text?.where && <span className="build-item-where">{text.where}</span>}
          {text?.length && <span className="build-item-length"><Icon name="ruler"/>{text.length}</span>}
          {text?.tip && <span className="build-item-tip">{text.tip}</span>}
        </span>
      </button>
      {item.kind === "test" && (
        <a className="build-item-link" href={TESTING_GUIDE} target="_blank" rel="noopener">How to test it<Icon name="external"/></a>
      )}
    </li>
  );
}
