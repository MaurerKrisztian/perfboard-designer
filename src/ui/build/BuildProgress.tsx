import {BuildGuide, isStepDone} from "../../features/build-guide";
import {goToBuildStep} from "../../features/build-mode";
import {cx} from "../lib/class-names";

// How far the build has got, two ways: a ring round the count of things done, and a strip with a
// segment per step, filled as its things are ticked off, the step showing outlined. A segment
// clicked shows its step.

const RING_RADIUS = 15;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export function BuildProgressRing({done, total}: {done: number; total: number}) {
  const part = total ? done / total : 0;
  return (
    <span className={cx("build-ring", total > 0 && done === total && "is-full")} title={`${done} of ${total} done`}
      role="img" aria-label={`${done} of ${total} done`}>
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle className="build-ring-track" cx="18" cy="18" r={RING_RADIUS}/>
        <circle className="build-ring-fill" cx="18" cy="18" r={RING_RADIUS}
          strokeDasharray={`${RING_LENGTH * part} ${RING_LENGTH}`} transform="rotate(-90 18 18)"/>
      </svg>
      <span className="build-ring-text">{Math.round(part * 100)}%</span>
    </span>
  );
}

export function BuildStepStrip({guide, compact}: {guide: BuildGuide; compact?: boolean}) {
  return (
    <div className={cx("build-strip", compact && "is-compact")}>
      {guide.steps.map((step, index) => {
        const done = step.items.filter(guide.isDone).length;
        const fill = step.items.length ? done / step.items.length : 0;
        return (
          <button key={index} type="button" tabIndex={compact ? -1 : 0}
            className={cx("build-strip-step", index === guide.step && "is-current", isStepDone(guide, index) && "is-done")}
            title={`Step ${index + 1}: ${step.title} (${done} of ${step.items.length} done)`} aria-label={`Step ${index + 1}: ${step.title}`}
            onClick={() => goToBuildStep(index)}>
            <span style={{width: `${fill * 100}%`}}/>
          </button>
        );
      })}
    </div>
  );
}
