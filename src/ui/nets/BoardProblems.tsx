import {ReactNode, useState} from "react";
import {fixEsp32Width} from "../../features/esp32-width";
import {fixFootprints} from "../../features/footprint-fix";
import {litProblem, problemKey, toggleProblemHighlight} from "../../features/board-nets";
import {footprintCorrection} from "../../parts/custom-parts";
import type {BoardProblem, ProblemKind} from "../../project-file/board-checks";
import {problemText} from "../../project-file/problem-text";
import type {ProjectFile} from "../../project-file/project-file";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";
import {PartIcon} from "./PinList";
import {partInfo} from "./part-info";

// The board's problems (src/project-file/board-checks.ts), the same the MCP server's
// validate_project reports, at the same levels, in people's words (problem-text.ts). Problems
// (errors in red, warnings in amber) are open from the start; what's only worth a look (a wire
// over a pin it doesn't join, a strip joining a chip's pins, wires crossing) is folded away below.
// A part whose footprint the catalog had wrong is updated from its row, or all of them at once.
// A click lights the problem up on the board, as a net is. Three kinds have folds of their own in
// the Nets panel: parts that look backwards (PolarityWarnings, which turns them round), pins
// connected to nothing and wires connecting no pins (the nets' own lists).

const OWN_FOLD = new Set<ProblemKind>(["backwards", "loose-pins", "stray-wires"]);

export function BoardProblems({problems, project}: {problems: BoardProblem[]; project: ProjectFile}) {
  const [open, setOpen] = useState(true);
  const lit = useEditor(litProblem);
  const shown = problems.filter(problem => problem.level !== "note" && !OWN_FOLD.has(problem.kind))
    // Errors first, each kept in the checker's order.
    .sort((a, b) => Number(b.level === "error") - Number(a.level === "error"));
  const notes = problems.filter(problem => problem.level === "note");
  const errors = shown.filter(problem => problem.level === "error").length;
  const outdated = shown.filter(problem => problem.kind === "footprint-outdated").length;
  const rows = (list: BoardProblem[]) => list.map((problem, i) => {
    const key = problemKey(problem, project);
    return <ProblemRow key={`${key}#${i}`} problem={problem} project={project} lit={lit === key}/>;
  });
  return (
    <>
      {shown.length > 0 && (
        <details className={cx("nets-fold polarity-fold problems-fold", errors > 0 && "has-errors")} open={open}
          onToggle={e => setOpen(e.currentTarget.open)}>
          <summary>{shown.length === 1 ? "1 problem" : `${shown.length} problems`}</summary>
          {outdated > 1 && (
            <button type="button" className="polarity-fix" title="One step, which Undo takes back" onClick={() => fixFootprints()}>
              Update all {outdated} footprints
            </button>
          )}
          <ul className="polarity-list">{rows(shown)}</ul>
        </details>
      )}
      {notes.length > 0 && (
        <details className="nets-fold polarity-fold notes-fold">
          <summary>{notes.length === 1 ? "1 thing worth a look" : `${notes.length} things worth a look`}</summary>
          <ul className="polarity-list">{rows(notes)}</ul>
        </details>
      )}
    </>
  );
}

function ProblemRow({problem, project, lit}: {problem: BoardProblem; project: ProjectFile; lit: boolean}) {
  const text = problemText(problem, project);
  const parts = partInfo(project);
  const id = problem.kind === "esp32-header-width" ? project.placedIcs.find(p => p.ref === problem.ref)?.instanceId : undefined;
  const outdated = problem.kind === "footprint-outdated" ? project.placedAdvancedComponents.find(p => p.ref === problem.ref) : undefined;
  const correction = outdated && footprintCorrection(outdated);
  let icon: ReactNode;
  if (problem.kind === "rails-shorted") icon = <Icon name="bolt" className="icon problem-icon"/>;
  else if (text.refs.length === 1) icon = <PartIcon part={parts.get(text.refs[0])}/>;
  else icon = <Icon name={text.refs.length ? "chip" : "wire"} className="icon problem-icon"/>;
  return (
    <li className={cx("polarity-item", `is-${problem.level}`, (id || correction) && "width-problem", lit && "selected")}>
      <button type="button" className="polarity-show" title={lit ? "Click to stop showing it on the board" : "Click to show it on the board"}
        aria-pressed={lit} onClick={() => toggleProblemHighlight(problem)}>
        {icon}
        <span className="polarity-text">
          <span className="polarity-part">{text.title}</span>
          <span className="polarity-detail">{text.detail}</span>
        </span>
      </button>
      {outdated && correction && (
        <div className="width-actions">
          <button type="button" className="polarity-fix" title="Undo takes it back" onClick={() => fixFootprints([outdated.ref])}>Update footprint</button>
          <a className="polarity-fix" href={correction.source.url} target="_blank" rel="noopener noreferrer" title={correction.source.title}>Source</a>
        </div>
      )}
      {id && (
        <div className="width-actions">
          <button type="button" className="polarity-fix" onClick={() => fixEsp32Width(id, 11)}>Fix to 11 columns</button>
          <button type="button" className="polarity-fix" onClick={() => fixEsp32Width(id, 10)}>Keep 10 columns</button>
        </div>
      )}
    </li>
  );
}
