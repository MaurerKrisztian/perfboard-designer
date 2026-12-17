import {Box3, Camera, Vector3} from "three";
import type {GridPos} from "../project-file/grid";
import {gridToPx} from "../project-file/grid";
import type {ProjectFile} from "../project-file/project-file";
import {partPins, PartPins} from "../project-file/pin-positions";
import type {BoardModel} from "./board-model";
import {BOARD_BOTTOM_Y, BoardFrame} from "./scene-kit";

// The names over the 3D board, as HTML over its view (as sharp at any zoom or angle, and never
// hidden behind a part): parts' names (the Labels switch, the part under the pointer) and the names
// of the pins the editor points at (the part under the pointer's, the selected part's;
// board-3d-marks.ts says which), each in a small tag by its pin on the face the camera looks at, so
// a pin can be told from its neighbours however the board is turned: from above, or from below,
// where only the solder joints show.
//
// A pin's tag hangs off its pin away from the part's body (a row of pins' tags all to one side of
// the row), its near edge just past the pad, so it covers neither its pin nor its neighbours' tags;
// where two would still overlap (a board seen from far off, or edge on), the one that matters less
// is left out, but never the pin under the pointer's. A part's name goes above its pins' tags, and
// another part's name in their way is left out while they show. What's only under the pointer shows
// once the pointer has rested on it a moment and stays a moment after it's moved off, fading in and
// out, so a pointer crossing the board doesn't flash names on and off, nor do the gaps between a
// chip's legs.

/** A part's name to show over it (the Labels switch, or the part under the pointer), by its ref. */
export interface BoardLabel {
  ref: string;
  text: string;
  // Stands out: the part under the pointer.
  strong?: boolean;
  // Shows only once the pointer has rested on the part a moment (as a PinLabel's).
  waits?: boolean;
}

/** A pin's name to show by its pin: the pins of the part under the pointer, of the selected part. */
export interface PinLabel {
  ref: string;
  pin: number;
  at: GridPos;
  // What the pin is called ("GND", "K", "3"), and a chip's named pin's number, shown with it.
  text: string;
  number?: string;
  // The pin under the pointer: stands out, and is never left out.
  strong?: boolean;
  // Shows only once the pointer has rested on its part a moment, so a pointer crossing the board
  // doesn't flash names on and off: a part's that's only under the pointer, not the selected one's.
  waits?: boolean;
}

// How long the pointer rests on a part before what's only under it shows, and how long what's no
// longer wanted stays (fading out), in case it's wanted straight back.
const WAIT_MS = 350;
const LINGER_MS = 300;
// A pin's tag starts this far from its hole's middle: just past its pad (0.95mm), or a few px out on
// a board seen from far off.
const GAP_MM = 1.2;
const MIN_GAP_PX = 6;
// How far off a row of pins a part's body can be and still count as on it: its pins' tags then go
// to whichever side of the row is up on the view.
const ON_ROW_MM = 0.3;
// How far out from the face the camera looks at a pin is taken to be.
const LIFT_MM = 0.05;
// The gap between a part's name and its pins' tags under it (CSS px).
const NAME_GAP_PX = 3;

/** A box on the view, in CSS px from its top-left corner. */
interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const overlaps = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

const joined = (a: Box | undefined, b: Box): Box => a
  ? {left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom)}
  : {...b};

// Which way a pin's tag hangs from its hole, in mm on the board (x right, z toward the viewer):
// `away` from the body; with `either`, `away` or its opposite, whichever is up on the view; none
// (zero) straight up on the view. A row of pins' tag can go the other way where its own is taken
// (`flips`): beside its pin either way, it's still plainly its pin's, which a chip's tag turned in
// over the chip, among the other row's, wouldn't be.
interface Hang {
  // `lift`: how high a part off the board or plugged into female headers stands
  // (BoardModel.partLift()), its tags with it.
  hole: {x: number; z: number; lift?: number};
  away: {x: number; z: number};
  either: boolean;
  flips: boolean;
}

// How far a direction on the view (y down) points up, and a little to the right.
const upness = (x: number, y: number) => -y + 0.35 * x;

// How each of a part's pins' tags hang: from all its pins and where its body is (its model's box).
function hangsOf(part: PartPins, frame: BoardFrame, bounds: Box3 | undefined): Map<number, Hang> {
  const holes = part.pins.map(({pin, at}) => ({pin, x: frame.x(gridToPx(at[0])), z: frame.z(gridToPx(at[1]))}));
  const hangs = new Map<number, Hang>();
  if (!holes.length) return hangs;
  const middle = bounds && !bounds.isEmpty()
    ? {x: (bounds.min.x + bounds.max.x) / 2, z: (bounds.min.z + bounds.max.z) / 2}
    : {x: holes.reduce((sum, hole) => sum + hole.x, 0) / holes.length, z: holes.reduce((sum, hole) => sum + hole.z, 0) / holes.length};
  // Whether the pins are all in one row: along it from the first to the one farthest from it.
  const first = holes[0];
  const distance = (hole: {x: number; z: number}) => Math.hypot(hole.x - first.x, hole.z - first.z);
  const far = holes.reduce((best, hole) => distance(hole) > distance(best) ? hole : best);
  const length = distance(far);
  const along = length > 0.01 ? {x: (far.x - first.x) / length, z: (far.z - first.z) / length} : undefined;
  if (along && holes.every(hole => Math.abs((hole.x - first.x) * along.z - (hole.z - first.z) * along.x) < 0.2)) {
    // A row (two leads, a header, a transistor's legs): every tag to one side of it, away from the
    // body; with the body on the row, whichever side is up on the view.
    const across = {x: -along.z, z: along.x};
    const off = (middle.x - first.x) * across.x + (middle.z - first.z) * across.z;
    const either = Math.abs(off) <= ON_ROW_MM;
    const away = either ? across : {x: -Math.sign(off) * across.x, z: -Math.sign(off) * across.z};
    for (const {pin, x, z} of holes) hangs.set(pin, {hole: {x, z}, away, either, flips: true});
    return hangs;
  }
  // Anything else (a chip's two rows, a pot's legs round its body): out from the body's middle.
  for (const {pin, x, z} of holes) {
    const dx = x - middle.x, dz = z - middle.z;
    const out = Math.hypot(dx, dz);
    hangs.set(pin, {hole: {x, z}, away: out > ON_ROW_MM ? {x: dx / out, z: dz / out} : {x: 0, z: 0}, either: false, flips: false});
  }
  return hangs;
}

// What's in an element over the view.
interface Shown {
  element: HTMLElement;
  // Its size (CSS px), measured once it's laid out, and again when its text changes.
  size?: {width: number; height: number};
  // When it may show (performance.now()): a while after it was made, for one that waits.
  showAt: number;
  // Going: it fades out, and is taken off the view when this runs, unless it's wanted again first.
  leaving?: ReturnType<typeof setTimeout>;
}

interface Name extends Shown {
  label: BoardLabel;
}

interface Tag extends Shown, Hang {
  label: PinLabel;
  // Its place in the list the editor gave: earlier ones are left out last.
  order: number;
}

function measure(shown: Shown): {width: number; height: number} | undefined {
  if (!shown.size) {
    const {offsetWidth: width, offsetHeight: height} = shown.element;
    if (!width || !height) return undefined;
    shown.size = {width, height};
  }
  return shown.size;
}

function placeAt(shown: Shown, box: Box, visible: boolean) {
  shown.element.style.transform = `translate(${Math.round(box.left)}px, ${Math.round(box.top)}px)`;
  shown.element.classList.toggle("is-shown", visible);
}

// A tag's text: a chip's pin number (dimmer) and its name. The number goes nearest the pin
// (`is-left` turns it round for a tag hanging to the pin's left).
function fillTag(element: HTMLElement, label: PinLabel) {
  const parts: HTMLElement[] = [];
  if (label.number) {
    const number = document.createElement("span");
    number.className = "board3d-pin-number";
    number.textContent = label.number;
    parts.push(number);
  }
  const name = document.createElement("span");
  name.textContent = label.text;
  parts.push(name);
  element.replaceChildren(...parts);
}

export class BoardLabelsLayer {
  readonly element = document.createElement("div");
  private readonly names = new Map<string, Name>();
  private readonly tags = new Map<string, Tag>();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();

  // `changed` runs when something waiting is due to show, for the view to be placed again.
  constructor(private readonly model: BoardModel, private readonly changed: () => void) {
    this.element.className = "board3d-labels";
  }

  /** Shows these parts' names and these pins' names (the model brought up to date first). */
  update(project: ProjectFile, labels: BoardLabel[], pins: PinLabel[]) {
    const waiting = [...labels, ...pins].some(label => label.waits);
    const wantedNames = new Map(labels.map(label => [label.ref, label]));
    this.release(this.names, wantedNames);
    for (const label of wantedNames.values()) {
      let name = this.names.get(label.ref);
      if (name) this.keep(name, label.waits);
      else {
        name = {label, ...this.make("board3d-label", label.waits)};
        this.names.set(label.ref, name);
      }
      if (name.element.textContent !== label.text) {
        name.element.textContent = label.text;
        name.size = undefined;
      }
      name.element.classList.toggle("is-strong", !!label.strong);
      name.label = label;
    }

    const refs = new Set(pins.map(pin => pin.ref));
    const hangs = new Map<string, Hang>();
    if (refs.size) {
      for (const part of partPins(project)) {
        if (!refs.has(part.ref)) continue;
        const lift = this.model.partLift(part.ref);
        for (const [pin, hang] of hangsOf(part, this.model.frame, this.model.partBounds(part.ref))) {
          hangs.set(`${part.ref}.${pin}`, lift ? {...hang, hole: {...hang.hole, lift}} : hang);
        }
      }
    }
    const wantedTags = new Map(pins.filter(pin => hangs.has(`${pin.ref}.${pin.pin}`)).map(pin => [`${pin.ref}.${pin.pin}`, pin]));
    this.release(this.tags, wantedTags);
    let order = 0;
    for (const [key, label] of wantedTags) {
      const hang = hangs.get(key) as Hang;
      let tag = this.tags.get(key);
      if (tag) {
        this.keep(tag, label.waits);
        if (tag.label.text !== label.text || tag.label.number !== label.number) {
          fillTag(tag.element, label);
          tag.size = undefined;
        }
        Object.assign(tag, hang, {label, order});
      } else {
        tag = {label, order, ...hang, ...this.make("board3d-pin", label.waits)};
        tag.element.dataset.pin = key;
        fillTag(tag.element, label);
        this.tags.set(key, tag);
      }
      tag.element.classList.toggle("is-strong", !!label.strong);
      order++;
    }
    // What waits is placed again once it's due.
    if (waiting) this.later(WAIT_MS, this.changed);
  }

  private make(className: string, waits?: boolean): Shown {
    const element = document.createElement("span");
    element.className = className;
    this.element.appendChild(element);
    return {element, showAt: performance.now() + (waits ? WAIT_MS : 0)};
  }

  // Wanted again: it stays, and no longer waits if it needn't.
  private keep(shown: Shown, waits?: boolean) {
    if (shown.leaving) {
      clearTimeout(shown.leaving);
      this.timers.delete(shown.leaving);
      shown.leaving = undefined;
    }
    if (!waits) shown.showAt = Math.min(shown.showAt, performance.now());
  }

  // What's no longer wanted fades out, and goes a moment later unless it's wanted again first.
  private release<T extends Shown>(shown: Map<string, T>, wanted: Map<string, unknown>) {
    for (const [key, item] of shown) {
      if (wanted.has(key) || item.leaving) continue;
      item.leaving = this.later(LINGER_MS, () => {
        item.element.remove();
        shown.delete(key);
      });
    }
  }

  private later(ms: number, run: () => void): ReturnType<typeof setTimeout> {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      run();
    }, ms);
    this.timers.add(timer);
    return timer;
  }

  /** Puts the names where `camera` sees their parts and pins, on a view `width`×`height` CSS px:
   *  the pins on its face toward the camera, the bottom one when `fromBelow`. */
  place(camera: Camera, width: number, height: number, fromBelow: boolean, avoidOverlap = false) {
    const now = performance.now();
    const point = new Vector3();
    const toView = (x: number, y: number, z: number) => {
      point.set(x, y, z).project(camera);
      if (point.z >= 1 || Math.abs(point.x) > 1.1 || Math.abs(point.y) > 1.1) return undefined;
      return {x: (point.x + 1) / 2 * width, y: (1 - point.y) / 2 * height};
    };

    // Each pin's tag where it would go (and in a row, where it would go the other way from its pin),
    // and each part's tags (and pins) together.
    const face = fromBelow ? BOARD_BOTTOM_Y - LIFT_MM : LIFT_MM;
    const candidates: {tag: Tag; boxes: {box: Box; left: boolean}[]}[] = [];
    const around = new Map<string, Box>();
    for (const tag of this.tags.values()) {
      const y = face + (tag.hole.lift ?? 0);
      const at = toView(tag.hole.x, y, tag.hole.z);
      const size = measure(tag);
      // One going fades out where it is.
      if (tag.leaving || !at || !size) {
        tag.element.classList.remove("is-shown");
        continue;
      }
      const hangs = tag.away.x !== 0 || tag.away.z !== 0;
      // How far the gap is on the view, and which way the tag hangs on it (up, unless it hangs out).
      const step = hangs ? tag.away : {x: 0, z: -1};
      const to = toView(tag.hole.x + step.x * GAP_MM, y, tag.hole.z + step.z * GAP_MM);
      let dx = 0, dy = -1, reach = 0;
      if (to) {
        let vx = to.x - at.x, vy = to.y - at.y;
        reach = Math.hypot(vx, vy);
        if (hangs && reach > 0.5) {
          if (tag.either && upness(-vx, -vy) > upness(vx, vy)) [vx, vy] = [-vx, -vy];
          [dx, dy] = [vx / reach, vy / reach];
        }
      }
      // Its near edge (its corner, hanging aslant) where the gap ends.
      const gap = Math.max(reach, MIN_GAP_PX);
      const edge = Math.max(Math.abs(dx), Math.abs(dy));
      const boxes = (tag.flips ? [1, -1] : [1]).map(way => {
        const left = at.x + way * dx * gap - size.width / 2 + way * dx / edge * size.width / 2;
        const top = at.y + way * dy * gap - size.height / 2 + way * dy / edge * size.height / 2;
        return {box: {left, top, right: left + size.width, bottom: top + size.height}, left: way * dx < -0.35};
      });
      candidates.push({tag, boxes});
      // Either way it goes, so its part's name stays clear of it.
      let box = joined(around.get(tag.label.ref), {left: at.x, top: at.y, right: at.x, bottom: at.y});
      for (const way of boxes) box = joined(box, way.box);
      around.set(tag.label.ref, box);
    }
    // The pin under the pointer's first, then the selected part's, then the part under the
    // pointer's: one that would cover a tag placed before it goes the other way from its pin if it
    // can (in a crowded row), else it's left out, till the board's seen closer.
    const rank = (tag: Tag) => tag.label.strong ? 0 : tag.label.waits ? 2 : 1;
    candidates.sort((a, b) => rank(a.tag) - rank(b.tag) || a.tag.order - b.tag.order);
    const taken: Box[] = [];
    for (const {tag, boxes} of candidates) {
      const ready = now >= tag.showAt;
      const clear = tag.label.strong ? boxes[0] : boxes.find(({box}) => !taken.some(other => overlaps(other, box)));
      const {box, left} = clear ?? boxes[0];
      tag.element.classList.toggle("is-left", left);
      placeAt(tag, box, ready && !!clear);
      if (ready && clear) taken.push(box);
    }

    // Each part's name over its top (from below, under its pins), or above its pins' tags.
    const middle = new Vector3();
    // The preview can label every part. Reserve space for the latest edits first.
    const names = avoidOverlap
      ? [...this.names].sort(([, a], [, b]) => Number(!!b.label.strong) - Number(!!a.label.strong))
      : this.names;
    for (const [ref, name] of names) {
      if (name.leaving) {
        name.element.classList.remove("is-shown");
        continue;
      }
      const size = measure(name);
      const tags = around.get(ref);
      const bounds = this.model.partBounds(ref);
      let at: {x: number; y: number} | undefined;
      if (tags) at = {x: (tags.left + tags.right) / 2, y: tags.top - NAME_GAP_PX};
      else if (bounds && !bounds.isEmpty()) {
        bounds.getCenter(middle);
        // A part under the board (a surface-mount one) is named on the top face over it.
        at = toView(middle.x, fromBelow ? BOARD_BOTTOM_Y - 2 : Math.max(bounds.max.y, 0) + 0.6, middle.z);
      }
      if (!at || !size) {
        name.element.classList.remove("is-shown");
        continue;
      }
      const box = {left: at.x - size.width / 2, top: at.y - size.height, right: at.x + size.width / 2, bottom: at.y};
      // Out of the way of the pins' tags showing.
      const ready = now >= name.showAt;
      const visible = ready && !taken.some(tag => overlaps(tag, box));
      placeAt(name, box, visible);
      if (visible && avoidOverlap) {
        taken.push({left: box.left - 3, right: box.right + 3, top: box.top - 3, bottom: box.bottom + 3});
      }
    }
  }

  dispose() {
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    this.names.clear();
    this.tags.clear();
    this.element.replaceChildren();
    this.element.remove();
  }
}
