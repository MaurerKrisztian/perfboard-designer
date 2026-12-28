import {memo, useEffect, useRef, useState} from "react";
import {applyEdits, canEditBoard, editBase, followChange, latestChange} from "../../features/assistant/apply";
import type {Preview} from "../../features/assistant/edits";
import {drawProjectThumbnail} from "../../features/project/project-thumbnail";
import {undo} from "../../features/project/undo-redo";
import type {IChange} from "../../interfaces/change.interface";
import {BoardState} from "../../state/BoardState";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";

export interface Review {
  preview: Preview;
  stamp: string;
}

function BoardPicture({preview}: {preview: Preview}) {
  const small = useRef<HTMLCanvasElement>(null);
  const large = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<"Layout" | "Circuit" | "Solder side">();
  useEffect(() => {
    if (small.current) drawProjectThumbnail(small.current, preview.project, {width: 640, height: 400});
  }, [preview]);
  useEffect(() => {
    if (!view || !large.current) return;
    dialog.current?.showModal();
    drawProjectThumbnail(large.current, preview.project, {
      width: 1800, height: 1300,
      view: {style: view === "Circuit" ? "circuit" : "realistic", solderSide: view === "Solder side", partLabels: true, holeLabels: true},
    });
  }, [preview, view]);
  return <>
    <button className="ai-thumbnail" type="button" onClick={() => setView("Circuit")}>
      <canvas ref={small} role="img" aria-label="Proposed board layout"/>
      <span><Icon name="zoom-in"/> Inspect wiring</span>
    </button>
    {view && <dialog ref={dialog} className="ai-inspect modal-card" aria-label="Board preview"
      onClose={() => setView(undefined)} onKeyDown={e => e.stopPropagation()}>
      <div className="modal-header">
        {(["Layout", "Circuit", "Solder side"] as const).map(name =>
          <button type="button" key={name} aria-pressed={name === view} className={name === view ? "active-mode" : "btn-quiet"}
            onClick={() => setView(name)}>{name}</button>)}
        <button type="button" className="close-btn" aria-label="Close preview" onClick={() => dialog.current?.close()}>×</button>
      </div>
      <canvas key={view} ref={large} role="img" aria-label={view + " preview"}/>
    </dialog>}
  </>;
}

// Recheck a pending proposal when history moves, and again in applyEdits at the point of use.
// Typing in the composer and hovering the board need no new snapshot.
export const Proposal = memo(function Proposal({review}: {review: Review}) {
  const [applied, setApplied] = useState<{change: IChange; status: ReturnType<typeof followChange>}>();
  const change = applied?.change;
  const [dismissed, dismiss] = useState(false);
  const [error, setError] = useState("");
  const board = useEditor(() => canEditBoard() ? BoardState.setup.type : undefined);
  const status = useEditor(() => applied ? applied.status() : latestChange());
  if (dismissed) return <small>Proposal dismissed</small>;
  if (status === "undone") return <small>Changes undone</small>;
  const otherBoard = board && board !== review.preview.project.board.type;
  const stale = !change && board && !otherBoard && editBase().stamp !== review.stamp;
  return <section className="ai-review" aria-label="Board proposal">
    <strong>{change ? "Applied changes" : "Proposed changes"}</strong>
    <BoardPicture preview={review.preview}/>
    <ul>{review.preview.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
    {!!review.preview.warnings.length && <div className="ai-warning" role="alert">
      <strong>Check before building</strong>
      <ul>{review.preview.warnings.map((warning, index) => <li key={index}>{warning}</li>)}</ul>
    </div>}
    {!change && <>
      {error || stale ? <p role="alert" className="ai-warning">{error || "The board changed. Ask for a fresh proposal."}</p>
        : <small>{!board || otherBoard ? "Return to the " + review.preview.project.board.type + " layout to apply these changes."
          : "Check pinouts and ratings. Once it’s applied, Simulate shows how the circuit behaves."}</small>}
      <div className="ai-controls">
        <button type="button" onClick={() => dismiss(true)}>Dismiss</button>
        <button type="button" className="btn-accent" disabled={!!error || stale || !board || otherBoard} onClick={() => {
          try {
            const change = applyEdits(review.preview, review.stamp);
            if (change) setApplied({change, status: followChange(change)});
          }
          catch (e) {setError(e instanceof Error ? e.message : "Couldn’t apply changes.");}
        }}>Apply changes</button>
      </div></>}
    {board && status === "latest" && <button type="button" onClick={() => {
      if (canEditBoard() && latestChange() === change) undo();
    }}>Undo changes</button>}
  </section>;
});
