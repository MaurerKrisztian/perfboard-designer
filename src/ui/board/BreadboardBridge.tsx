import {armedPitch, spanTwoBreadboards, wayToSpan} from "../../features/breadboard";
import {bridgeGap} from "../../project-file/breadboard";
import {freeOnOneBoard, inches} from "../../project-file/breadboard-modules";
import {BoardState} from "../../state/BoardState";
import {SelectionState} from "../../state/SelectionState";
import {Icon} from "../components/Icon";
import {useEditor} from "../hooks/use-editor";
import {useTouchScreen} from "../hooks/use-media-query";

// With a wide dev board in hand, a bar over the board's bottom edge: on one breadboard it leaves few
// free holes by its pins, or none, and across one and the board below it, a header row in each, every
// pin has four. It puts that second board there, or sets the boards as far apart as it needs; the part
// stays in hand, and goes in across the gap when it's put near it (breadboard-landing.ts).
export function BreadboardBridge() {
  const board = useEditor(() => BoardState.breadboard);
  const pitch = useEditor(pitchInHand);
  const way = useEditor(() => pitchInHand() === undefined ? undefined : wayToSpan());
  const touch = useTouchScreen();
  const needs = pitch === undefined ? undefined : bridgeGap(board.size, pitch);
  if (pitch === undefined || needs === undefined || !way) return null;
  if (way === "gap" && board.gap === needs) {
    return (
      <div className="selection-bar bridge-bar is-hint" role="status">
        {touch ? "Tap" : "Click"} near the gap to put it across two boards: 4 free holes by every pin.
      </div>
    );
  }
  const free = freeOnOneBoard(pitch);
  return (
    <div className="selection-bar bridge-bar" role="toolbar" aria-label="Wide dev board">
      <span className="bridge-bar-text">
        <strong>{inches(pitch)} wide.</strong> {free ? `${free} free hole${free === 1 ? "" : "s"} by each pin on one board` : "A row of its pins has no free holes on one board"}
        <span className="bridge-bar-more">, 4 across two</span>
      </span>
      <button className="is-primary" title="It goes in across the gap, a header row in each board"
        onClick={() => void spanTwoBreadboards(needs)}>
        <Icon name="breadboard"/><span>{way === "gap" ? "Fit the gap to it" : "Span two boards"}</span>
      </button>
    </div>
  );
}

// How far apart the header rows of the dev board about to be placed are; nothing while something's
// selected, whose own bar goes there.
const pitchInHand = () => BoardState.isBreadboard && !SelectionState.current ? armedPitch() : undefined;
