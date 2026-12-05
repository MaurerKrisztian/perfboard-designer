import {useEffect, useState} from "react";
import {BuildState} from "../../state/BuildState";
import {currentBuildGuide, isStepDone} from "../../features/build-guide";
import {finishBuildStep, nextBuildStep, previousBuildStep, setBuildEditing, setBuildMode} from "../../features/build-mode";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {BuildStepStrip} from "./BuildProgress";
import "./build.css";

// Build mode's bar over the board's bottom edge, like the selection bar: the step showing and how
// much of it is done, the steps before and after, and Step done, which ticks off the rest of it and
// moves on. Each step finished says so for a moment; the last one, that the board is built. A
// phone has it over its bottom toolbar, the way to step through without opening the panel.

// How long "Step done" shows, in ms.
const FLASH_MS = 1800;

export function BuildBar() {
  const on = useEditor(() => BuildState.on);
  const editing = useEditor(() => BuildState.editing);
  if (!on) return null;
  return editing ? <EditingBar/> : <StepBar/>;
}

function EditingBar() {
  const guide = useEditor(currentBuildGuide);
  const step = guide.steps[guide.step];
  return (
    <div className="selection-bar build-bar is-editing" role="toolbar" aria-label="Build order">
      <span className="build-bar-label">
        <span className="build-bar-step">Editing step {guide.step + 1}</span>
        <span className="build-bar-title">{step?.title ?? "Build order"}</span>
        <span className="build-bar-hint">Click parts and wires to move them into it</span>
      </span>
      <button className="is-primary" title="Done changing the order (Esc)" onClick={() => setBuildEditing(false)}>
        <Icon name="check"/><span>Done</span>
      </button>
    </div>
  );
}

function StepBar() {
  const guide = useEditor(currentBuildGuide);
  const finished = useEditor(() => BuildState.finished);
  const flashing = useFlash(finished?.at);
  const step = guide.steps[guide.step];
  if (!step) {
    return (
      <div className="selection-bar build-bar" role="toolbar" aria-label="Build">
        <span className="build-bar-label"><span className="build-bar-title">Nothing to build yet</span></span>
        <button className="selection-bar-close" title="Leave build mode (Esc)" aria-label="Leave build mode" onClick={() => setBuildMode(false)}>
          <Icon name="x"/>
        </button>
      </div>
    );
  }
  const built = guide.total > 0 && guide.doneCount === guide.total;
  const stepDone = isStepDone(guide, guide.step);
  const last = guide.step === guide.steps.length - 1;
  const count = step.items.filter(guide.isDone).length;
  return (
    <div className={cx("selection-bar build-bar", built && "is-built")} role="toolbar" aria-label="Build">
      <BuildStepStrip guide={guide} compact/>
      <button title="The step before (←)" aria-label="The step before" disabled={guide.step === 0} onClick={previousBuildStep}>
        <Icon name="chevron-left"/>
      </button>
      <span className="build-bar-label" aria-live="polite">
        {flashing && finished
          ? (
            <span className="build-flash" key={finished.at}>
              <Icon name={finished.all ? "sparkle" : "check"}/>{finished.all ? "Board built" : `Step ${finished.step + 1} done`}
            </span>
          )
          : (
            <>
              <span className="build-bar-step">Step {guide.step + 1} of {guide.steps.length}</span>
              <span className="build-bar-title">{step.title}</span>
              <span className="build-bar-count">{count}/{step.items.length}</span>
            </>
          )}
      </span>
      {stepDone && !last
        ? <button className="is-primary" title="On to the next step (→)" onClick={nextBuildStep}><span>Next step</span><Icon name="chevron-right"/></button>
        : !stepDone && (
          <button className="is-primary" title="Tick off the rest of this step and go on to the next" onClick={finishBuildStep}>
            <Icon name="check"/><span>{last ? "Done" : "Step done"}</span>
          </button>
        )}
      <button title="The step after (→)" aria-label="The step after" disabled={last} onClick={nextBuildStep}>
        <Icon name="chevron-right"/>
      </button>
      <button className="selection-bar-close" title="Leave build mode (Esc)" aria-label="Leave build mode" onClick={() => setBuildMode(false)}>
        <Icon name="x"/>
      </button>
    </div>
  );
}

// Whether a moment that began at `at` (ms since the epoch) is still showing: a re-render ends it.
function useFlash(at: number | undefined): boolean {
  const [, setTick] = useState(0);
  const showing = !!at && Date.now() - at < FLASH_MS;
  useEffect(() => {
    if (!showing || !at) return;
    const timer = window.setTimeout(() => setTick(tick => tick + 1), FLASH_MS - (Date.now() - at) + 20);
    return () => window.clearTimeout(timer);
  }, [showing, at]);
  return showing;
}
