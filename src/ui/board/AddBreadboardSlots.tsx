import {addBreadboard} from "../../features/breadboard";
import {breadboardSpan, type BreadboardSetup, type BreadboardSpot, freeSpots} from "../../project-file/breadboard";
import {BoardState} from "../../state/BoardState";
import {Icon} from "../components/Icon";
import {shallowEqual, useEditor} from "../hooks/use-editor";
import {usePhoneLayout} from "../hooks/use-media-query";
import {addBreadboardText} from "../lib/breadboard-spots";
import {cx} from "../lib/class-names";
import {useStore} from "../lib/store";
import {breadboardSides, inset} from "./board-inset";
import {pointedBreadboard} from "./pointed-breadboard";

// Round the breadboards on the canvas, a slot in every place another could go: a strip along their right
// end or under them, or all of a place left free among them. A click puts one there. On a phone, whose
// width the boards need, those to the right are only in the Breadboard section's map.
export function AddBreadboardSlots() {
  const phone = usePhoneLayout();
  const setup = useEditor(() => BoardState.breadboard);
  const insets = useEditor(() => BoardState.isBreadboard ? freeSpots(BoardState.breadboard).map(spot => slotInset(BoardState.breadboard, spot)) : [], shallowEqual);
  const pointed = useStore(pointedBreadboard, state => state.spot);
  return (
    <>
      {freeSpots(setup).map((spot, i) => {
        const side = sideOf(setup, spot);
        if (!insets[i] || (phone && side === "right")) return null;
        const text = addBreadboardText(setup, spot);
        return (
          <button type="button" key={`${spot.across} ${spot.down}`} title={text} aria-label={text} style={{inset: insets[i]}}
            className={cx("add-breadboard", `is-${side}`, pointed?.across === spot.across && pointed.down === spot.down && "is-pointed")}
            onClick={() => void addBreadboard(spot)}>
            <Icon name="plus"/><span>Add breadboard</span>
          </button>
        );
      })}
    </>
  );
}

// Past the boards' right end, under the last of them, or a place among them.
function sideOf({arrangement}: BreadboardSetup, spot: BreadboardSpot): "right" | "below" | "free" {
  const span = breadboardSpan(arrangement);
  return spot.across === span.across ? "right" : spot.down === span.down ? "below" : "free";
}

// A strip stands clear of what reaches past the board's edge, 8 px off the canvas and 28 px wide.
const OFF = "calc(100% + 8px)", END = "-36px";

function slotInset(setup: BreadboardSetup, spot: BreadboardSpot): string {
  const sides = breadboardSides(setup, spot);
  const side = sideOf(setup, spot);
  return inset(side === "right" ? {...sides, left: OFF, right: END} : side === "below" ? {...sides, top: OFF, bottom: END} : sides);
}
