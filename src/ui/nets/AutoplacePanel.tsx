import type {AutoplaceOutcome} from "../../state/AutoplaceState";
import {AutoplaceState} from "../../state/AutoplaceState";
import {AutorouteState} from "../../state/AutorouteState";
import {BoardState} from "../../state/BoardState";
import {breadboardCount, MAX_BREADBOARDS} from "../../project-file/breadboard";
import {
  canUndoAutoplace, dismissAutoplaceResult, placeAgain, placeRestOnMoreBreadboards, stopAutoplace, undoAutoplace,
} from "../../features/autoplace";
import {Icon} from "../components/Icon";
import {openDialog} from "../dialogs/dialog-store";
import {useEditor} from "../hooks/use-editor";
import {cx} from "../lib/class-names";

// The auto-placer in To place (ToPlaceList.tsx): how far a run has got, with Stop, and what the last
// one did: the parts it placed, the room it left between them, those it couldn't place and why, with
// Undo and Another layout (the same parts laid out again another way).

const plural = (n: number, word: string, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;

export function AutoplaceProgress() {
  const running = useEditor(() => AutoplaceState.running);
  if (!running) return null;
  const percent = Math.round(running.progress * 100);
  return (
    <div className="reqs-place-run" role="status">
      <div className="reqs-route-head">
        <span className="reqs-route-text">
          {running.breadboards ? `Trying it on ${running.breadboards} breadboards…`
            : running.parts?.length === 1 ? "Finding the best place for it…" : "Laying the parts out…"}
        </span>
        <button className="reqs-link" onClick={stopAutoplace}>Stop</button>
      </div>
      <div className="reqs-route-bar" aria-hidden="true"><span style={{width: `${Math.max(4, percent)}%`}}/></div>
    </div>
  );
}

const SPACING_TEXT = {
  compact: "close together",
  normal: "with room round each chip",
  roomy: "with room round every part",
} as const;

// "Added a breadboard (2 in all, 3 rows apart so U1 reaches across)."
function breadboardsText({count, added, moved, gap, across}: NonNullable<AutoplaceOutcome["breadboards"]>): string {
  const apart = gap === undefined ? "" : gap === 0 ? "close together" : `${plural(gap, "row")} apart`;
  const reach = across.length ? ` so ${across.join(", ")} ${across.length === 1 ? "reaches" : "reach"} across` : "";
  if (moved?.below) return `Moved breadboard ${moved.letter} below ${moved.below}${apart && `, ${apart}`}${reach}.`;
  if (!added) return `Moved the breadboards ${apart}${reach}.`;
  return `Added ${added === 1 ? "a breadboard" : `${added} breadboards`} (${count} in all${apart && reach ? `, ${apart}${reach}` : ""}).`;
}

export function AutoplaceResult({last}: {last: AutoplaceOutcome}) {
  const undoable = useEditor(canUndoAutoplace);
  const busy = useEditor(() => !!AutoplaceState.running || !!AutorouteState.running);
  const breadboard = useEditor(() => BoardState.isBreadboard);
  // Adding breadboards is what it does by default: a way out only where that's turned off.
  const canAddBoards = useEditor(() => BoardState.isBreadboard && breadboardCount(BoardState.breadboard) < MAX_BREADBOARDS && !AutoplaceState.settings.addBreadboards);
  const space = useEditor(() => BoardState.offBoardSpace > 0);
  if (last.stale) {
    return (
      <div className="reqs-route-result">
        <p>The board changed while it was placing parts, so nothing was placed.</p>
        <div className="reqs-actions">
          <button disabled={busy} onClick={() => void placeAgain()}>Try again</button>
          <button className="reqs-link" onClick={dismissAutoplaceResult}>OK</button>
        </div>
      </div>
    );
  }
  const {stats, unplaced, breadboards} = last;
  const noRoom = unplaced.filter(part => part.reason === "no-room");
  const wontPlugIn = unplaced.filter(part => part.reason === "wont-plug-in");
  const checks = unplaced.filter(part => part.reason === "checks");
  const unknown = unplaced.filter(part => part.reason === "unknown");
  const refs = (parts: {ref: string}[]) => parts.map(part => part.ref).join(", ");
  return (
    <div className={cx("reqs-route-result", unplaced.length > 0 && "has-failed")}>
      <p>
        {stats.placed
          ? `Placed ${plural(stats.placed, "part")} ${SPACING_TEXT[stats.spacing]}${stats.cuts ? `, and cut ${plural(stats.cuts, "strip")} to keep their nets apart` : ""}.`
          : "Nothing was placed."}
        {breadboards && ` ${breadboardsText(breadboards)}`}
        {stats.routed && stats.placed > 0 && !unplaced.length && (stats.routed.made === stats.routed.connections
          ? ` The autorouter can wire all ${plural(stats.routed.connections, "connection")}.`
          : ` The autorouter can wire ${stats.routed.made} of ${plural(stats.routed.connections, "connection")}.`)}
      </p>
      {noRoom.length > 0 && (
        <p className="reqs-place-left">
          <strong>No room for {refs(noRoom)}</strong>: {breadboard
            ? canAddBoards ? `${noRoom.length === 1 ? "it needs" : "they need"} another breadboard.` : `try bigger breadboards, or place ${noRoom.length === 1 ? "it" : "them"} by hand.`
            : space
              ? "make the board, or the space round it for parts off it, bigger in the Board section, then Auto-place again."
              : "make the board bigger in the Board section (or keep space round it for parts off it), then Auto-place again."}
        </p>
      )}
      {wontPlugIn.length > 0 && (
        <p className="reqs-place-left">
          <strong>{refs(wontPlugIn)}</strong>: can&apos;t plug into a breadboard. Whichever way {wontPlugIn.length === 1 ? "it lies, two of its" : "they lie, two of their"} pins share a strip, or one has no hole.
        </p>
      )}
      {checks.length > 0 && (
        <p className="reqs-place-left"><strong>{refs(checks)}</strong>: everywhere it fitted, it would have made a problem, so it&apos;s left to place by hand.</p>
      )}
      {unknown.length > 0 && (
        <p className="reqs-place-left"><strong>{refs(unknown)}</strong>: there&apos;s nothing in the parts list to place for it.</p>
      )}
      <div className="reqs-actions">
        {noRoom.length > 0 && canAddBoards && (
          <button disabled={busy} onClick={() => void placeRestOnMoreBreadboards()}><Icon name="breadboard"/>Add a breadboard</button>
        )}
        {undoable && <button disabled={busy} onClick={undoAutoplace}><Icon name="undo"/>Undo</button>}
        {undoable && <button disabled={busy} title="Take these parts back off and lay them out another way" onClick={() => void placeAgain()}>Another layout</button>}
        {(undoable || unplaced.length > 0) && <button onClick={() => openDialog({kind: "autoplace"})}>Settings</button>}
        <button className="reqs-link" onClick={dismissAutoplaceResult}>OK</button>
      </div>
    </div>
  );
}
