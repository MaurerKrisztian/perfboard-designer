import type {PointerEvent} from "react";
import type {BuildItem} from "../../project-file/build-order";
import {BuildState} from "../../state/BuildState";
import {setBuildHovered} from "../../features/build-mode";

// What a line in the build guide or the order being changed listens for: pointed at with a mouse or a
// pen, its thing stands out on the board (fingers tap the line instead).
export function pointsAt(item: BuildItem) {
  return {
    onPointerEnter: (e: PointerEvent) => {
      if (e.pointerType !== "touch") setBuildHovered(item.key);
    },
    onPointerLeave: () => {
      if (BuildState.hovered === item.key) setBuildHovered(undefined);
    },
  };
}
