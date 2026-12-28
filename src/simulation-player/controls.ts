import {quantity, type SimControl, type SimulationCircuit} from "../simulation";

// Working a part's button, switch or knob: on its picture, from the press until it's let go, and the
// figures a slider for it goes by.

// How far a knob is dragged from one end to the other, in the screen's px.
const FULL_TURN = 170;
// A press shorter than this is held on to that long, in ms: a tap is over before the circuit has seen it.
const LEAST_PRESS = 90;

/** What to do with it on the picture, in a few words. */
export function hintFor(control: SimControl, value: number) {
  if (control.kind === "slider") return `${control.label} · ${knobText(control, value)} · Drag to turn`;
  if (control.kind === "button") return "Press and hold";
  return (control.positions?.length ?? 2) > 2 ? "Click for the next position" : "Click to switch";
}

/** Whether it does anything now: a pin's brightness only while it's set to dim. `placeOf`: where another
 *  control of the circuit stands. */
export function controlMatters({controls}: SimulationCircuit, index: number, placeOf: (index: number) => number): boolean {
  const {part, only} = controls[index];
  if (!only) return true;
  const other = controls.findIndex(item => item.part === part && item.id === only.id);
  return other < 0 || only.at.includes(Math.round(placeOf(other)));
}

/** How far along its way a knob stands, from 0 to 1, and what it stands at there. */
export const shareOf = ({min = 0, max = 1, log}: SimControl, value: number) =>
  log ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min);

export const valueAtShare = ({min = 0, max = 1, log}: SimControl, share: number) => log ? min * (max / min) ** share : min + (max - min) * share;

/** Where a knob stands: "45 %", "23 °C", "1.2 kHz". One with no unit is only so far round. */
export function knobText(control: SimControl, value: number): string {
  const {unit = ""} = control;
  if (!unit) return `${Math.round(100 * shareOf(control, value))} %`;
  return unit === "%" || unit.startsWith("°") ? `${Math.round(value)} ${unit}` : quantity(value, unit);
}

/** Works a control from where it's pressed on the picture until it's let go: a button is down that long,
 *  a switch goes to its next position, a knob turns as it's dragged. */
export function workByHand(control: SimControl, value: number, e: PointerEvent, set: (value: number) => void) {
  if (control.kind === "switch") {
    set((Math.round(value) + 1) % (control.positions?.length ?? 2));
    return;
  }
  const startedAt = performance.now();
  if (control.kind === "button") set(1);
  const from = shareOf(control, value);
  let last = value;
  const move = (event: PointerEvent) => {
    if (event.pointerId !== e.pointerId) return;
    event.stopPropagation();
    if (control.kind !== "slider") return;
    const by = (event.clientX - e.clientX - (event.clientY - e.clientY)) / FULL_TURN;
    // No more figures than can be told apart.
    const next = Number(valueAtShare(control, Math.max(0, Math.min(1, from + by))).toPrecision(4));
    if (next !== last) set(last = next);
  };
  const end = (event: PointerEvent) => {
    if (event.pointerId !== e.pointerId) return;
    window.removeEventListener("pointermove", move, true);
    window.removeEventListener("pointerup", end, true);
    window.removeEventListener("pointercancel", end, true);
    if (control.kind === "button") setTimeout(() => set(0), Math.max(0, LEAST_PRESS - (performance.now() - startedAt)));
  };
  window.addEventListener("pointermove", move, true);
  window.addEventListener("pointerup", end, true);
  window.addEventListener("pointercancel", end, true);
}
