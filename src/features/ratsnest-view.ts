import type {BoardView} from "../board-render";
import type {ProjectFile} from "../project-file/project-file";
import {ratsnest} from "../project-file/ratsnest";
import {requiredPinKey} from "../project-file/requirements";
import {NetHighlightState} from "../state/NetHighlightState";
import {SelectionState} from "../state/SelectionState";
import {ViewState} from "../state/ViewState";
import {requestRedraw} from "./redraw-request";

// The ratsnest (the board bar's Ratsnest button, L): a dashed line for each connection the
// project's required connections still want and the board doesn't make yet, worked out at every
// redraw from the same snapshot the board is drawn from, so the lines follow a part while it's
// dragged, nudged or turned. The selected parts' lines and the lit net's are bold, the rest faint.
// On unless turned off (so a board with required connections shows what's still to wire), and
// remembered between visits like the labels: only a "false" kept by the switch turns it off. It redraws through
// requestRedraw, since draw-canvas reaches this module itself (editor-view.ts).

const STORAGE_KEY = "show_ratsnest";

export function restoreRatsnest() {
  try {
    ViewState.showRatsnest = localStorage.getItem(STORAGE_KEY) !== "false";
  } catch (e) {
    console.error("Failed to load ratsnest visibility from localStorage", e);
  }
}

export function toggleRatsnest() {
  ViewState.showRatsnest = !ViewState.showRatsnest;
  try {
    localStorage.setItem(STORAGE_KEY, String(ViewState.showRatsnest));
  } catch (e) {
    console.error("Failed to save ratsnest visibility to localStorage", e);
  }
  requestRedraw();
}

// The lines to draw on `project`, or none while the ratsnest is off.
export function ratsnestView(project: ProjectFile): BoardView["ratsnest"] {
  if (!ViewState.showRatsnest) return undefined;
  const lines = ratsnest(project);
  if (!lines.length) return undefined;
  const selectedRefs = new Set(SelectionState.parts.map(part => part.ref));
  const lit = NetHighlightState.current;
  // A lit required net: the required nets holding its pins. A lit board net: its pins.
  const litRequired = new Set(lit?.requirements?.map(requiredPinKey) ?? []);
  const litNets = new Set((project.requirements?.nets ?? [])
    .filter(net => net.pins.some(pin => litRequired.has(requiredPinKey(pin))))
    .map(net => net.id));
  const litPins = new Set(lit && !lit.requirements ? lit.pins : []);
  return lines.map(({net, from, to}) => ({
    from: from.at,
    to: to.at,
    strong: litNets.has(net) || [from, to].some(pin => selectedRefs.has(pin.ref) || litPins.has(`${pin.ref}.${pin.pin}`)),
  }));
}
