import type {ProjectFile} from "../../project-file/project-file";
import type {SimulationCircuit, SimulationFrame} from "../../simulation";
import {hintFor, placeBeside, type PointerPlace, probesOn, SimulationPicture, workByHand} from "../../simulation-player";
import {controlAt, pinMeant, readingAt, type SceneHit, type SimulationScene, thingAt, type VoltageScale} from "../../simulation-view";
import {element} from "./elements";
import type {RunningCircuit} from "./running-circuit";

// The running circuit over one image of the board, on the page or up close: two canvases laid over it, one
// for what's drawn on it and one for the light its lamps give, and what's under the pointer read off
// beside it. A press on a button, a switch or a knob works it, a click on a wire puts the scope on it.
// It takes those before the picture's own input does (in the capture phase) and leaves the rest be.

// How far off something a press or the pointer still counts as on it, in the screen's px.
const REACH = {mouse: 5, touch: 14};
// A press that moves further than this is a drag, not a click, in the screen's px.
const STAYS = 6;

interface Thing extends SceneHit {
  control?: number;
}

export class RunStage {
  private readonly layer = element("div", "view-run-layer");
  private readonly tip = element("div", "view-run-tip");
  private readonly picture: SimulationPicture;
  private readonly takeOff: () => void;
  private readonly letGo = new AbortController();
  // The pointer, and what's under it.
  private pointer?: PointerPlace;
  private thing?: Thing;
  private pressed?: {x: number; y: number; works: boolean};
  private laidOver = "";

  /** `box`: what the image shows in, which the layer fills, unless the image is all there is in it:
   *  then it lies over just that. */
  constructor(private readonly run: RunningCircuit, private readonly box: HTMLElement, private readonly image: HTMLImageElement, private readonly fills: boolean) {
    const marks = element("canvas"), light = element("canvas", "view-run-light");
    this.tip.setAttribute("role", "status");
    this.tip.hidden = true;
    this.layer.append(marks, light, this.tip);
    box.append(this.layer);
    box.classList.add("is-running");
    // A drag turns a knob: it doesn't carry the picture off.
    image.draggable = false;
    this.picture = new SimulationPicture(marks, light);
    this.takeOff = run.showOn(this);

    const {signal} = this.letGo;
    box.addEventListener("pointerdown", e => this.press(e), {capture: true, signal});
    // Only a finger on something to work is kept from scrolling the page.
    box.addEventListener("touchstart", e => {
      if (this.pressed?.works) e.preventDefault();
    }, {capture: true, passive: false, signal});
    box.addEventListener("pointermove", e => {
      if (e.pointerType !== "touch") this.hover(e);
    }, {passive: true, signal});
    box.addEventListener("pointerleave", () => {
      if (!this.pointer?.touch) this.leave();
    }, {signal});
    box.addEventListener("click", e => this.click(e), {capture: true, signal});
  }

  show(circuit: SimulationCircuit, project: ProjectFile) {
    this.picture.show(circuit, project);
    this.leave();
  }

  close() {
    this.letGo.abort();
    this.takeOff();
    this.picture.close();
    this.layer.remove();
    this.box.classList.remove("is-running");
    delete this.box.dataset.under;
  }

  // --- Each frame of the screen ---

  paint(seconds: number) {
    this.lie();
    const {picture, run: {show, channels, played: {runner: {circuit, frame}}}} = this;
    const place = this.place();
    if (!circuit?.parts.length || !frame || !place) {
      picture.clear();
      return;
    }
    const probes = probesOn(circuit, channels);
    const {net, control} = this.thing ?? {};
    picture.paint(frame, seconds, place, {
      voltages: show.voltages, currents: show.currents, values: show.values, ...(this.below ? {below: true} : {}), ...(circuit.source === "schematic" ? {paper: true} : {}),
    }, {...(net !== undefined ? {net} : {}), ...(control !== undefined ? {control} : {}), ...(probes.length ? {probes} : {})});
  }

  /** The voltages its colours run between. */
  scaleOf(frame: SimulationFrame): VoltageScale | undefined {
    return this.picture.painter?.scaleOf(frame);
  }

  /** Says again what's under the pointer, as it is now. */
  tell() {
    const {tip, thing, pointer, run: {played: {runner: {circuit, frame, told}}}} = this;
    const scene = this.scene();
    const reading = thing && pointer && circuit && frame && scene ? readingAt(thing, circuit, frame, scene.conductors, told.statuses) : undefined;
    tip.hidden = !reading;
    if (!reading || !thing || !circuit || !frame || !pointer) return;
    const {title, about, main} = reading;
    const hints = thing.control === undefined ? [] : [hintFor(circuit.controls[thing.control], frame.controls[thing.control])];
    const lines = [...hints, ...reading.lines, ...this.offers(thing, circuit)];
    const key = JSON.stringify([title, about, main, lines]);
    if (tip.dataset.says !== key) {
      tip.dataset.says = key;
      const head = element("span", "view-run-tip-title", title);
      if (about) head.append(element("span", "", about));
      tip.replaceChildren(head, ...(main ? [element("strong", "", main)] : []), ...lines.map(line => element("span", "", line)));
    }
    placeBeside(tip, pointer);
  }

  // What a click there would do.
  private offers(thing: Thing, circuit: SimulationCircuit): string[] {
    if (thing.control !== undefined || thing.net === undefined || this.pointer?.touch) return [];
    const [part, pin] = circuit.nets[thing.net].pins[0] ?? [];
    if (part === undefined || pin === undefined) return [];
    const {id, pins} = circuit.parts[part];
    return [this.run.channelOn({what: "volts", part: id, pin: pins[pin].pin}) ? "Click to take the scope off it" : "Click to put the scope on it"];
  }

  // --- Where things are ---

  private get below(): boolean {
    return this.run.picture.view === "bottom";
  }

  // Nothing while the picture and the circuit aren't of the same thing yet.
  private scene(): SimulationScene | undefined {
    const {circuit} = this.run.played.runner;
    return circuit?.source === this.run.source ? this.picture.painter?.scene : undefined;
  }

  private place() {
    const scene = this.scene(), place = this.run.picture.placeOn(this.image);
    return scene && place && {...place, ...(this.below && scene.size ? {mirrored: scene.size.width} : {})};
  }

  // Over the image and no more, on the page.
  private lie() {
    if (this.fills) return;
    const {offsetLeft, offsetTop, offsetWidth, offsetHeight} = this.image;
    const over = [offsetLeft, offsetTop, offsetWidth, offsetHeight].map(px => `${px}px`);
    if (over.join() === this.laidOver) return;
    this.laidOver = over.join();
    [this.layer.style.left, this.layer.style.top, this.layer.style.width, this.layer.style.height] = over;
  }

  private under(e: MouseEvent, touch: boolean): {thing: Thing; at: {x: number; y: number}; scene: SimulationScene; circuit: SimulationCircuit} | undefined {
    const scene = this.scene(), place = this.place(), {circuit} = this.run.played.runner;
    if (!scene || !place || !circuit) return undefined;
    const x = (e.clientX - place.left) / place.scale;
    const at = {x: place.mirrored !== undefined ? place.mirrored - x : x, y: (e.clientY - place.top) / place.scale};
    const reach = REACH[touch ? "touch" : "mouse"] / place.scale;
    const thing = thingAt(scene, circuit, at, reach, this.below);
    const control = this.below ? undefined : controlAt(scene, at, reach);
    if (control === undefined) return thing && {thing, at, scene, circuit};
    return {thing: {...(thing?.pin === undefined ? thing : {}), part: circuit.controls[control].part, control}, at, scene, circuit};
  }

  // --- The pointer ---

  private hover(e: PointerEvent) {
    if (e.buttons) {
      this.leave();
      return;
    }
    this.pointer = {clientX: e.clientX, clientY: e.clientY, touch: false};
    this.look(this.under(e, false)?.thing);
  }

  private look(thing: Thing | undefined) {
    this.thing = thing;
    const {control, net} = thing ?? {};
    const under = control !== undefined ? this.run.played.runner.circuit?.controls[control]?.kind : net !== undefined ? "wire" : undefined;
    if (under) this.box.dataset.under = under;
    else delete this.box.dataset.under;
    this.tell();
  }

  private leave() {
    this.pointer = undefined;
    this.look(undefined);
  }

  private press(e: PointerEvent) {
    this.pressed = undefined;
    const touch = e.pointerType === "touch";
    if (e.button !== 0 && !touch) return;
    const under = this.under(e, touch);
    this.pressed = {x: e.clientX, y: e.clientY, works: under?.thing.control !== undefined};
    if (touch) {
      // A finger has nothing to rest on things with: a tap reads them off.
      this.pointer = {clientX: e.clientX, clientY: e.clientY, touch};
      this.look(under?.thing);
    }
    const index = under?.thing.control;
    if (under === undefined || index === undefined) return;
    e.preventDefault();
    e.stopPropagation();
    workByHand(under.circuit.controls[index], this.run.stands(index), e, value => this.run.work(index, value));
  }

  // The picture under it opens up close when it's clicked, but not while it runs (its own button still
  // does): there's too much on it to miss by a little. A key pressed on it isn't a click on anything.
  private click(e: MouseEvent) {
    if (e.detail === 0) return;
    e.preventDefault();
    e.stopPropagation();
    const {pressed} = this;
    this.pressed = undefined;
    if (!pressed || pressed.works || Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > STAYS) return;
    const under = this.under(e, !!this.pointer?.touch);
    if (under?.thing.net === undefined) return;
    const pin = pinMeant(under.scene, under.circuit, under.thing, under.at);
    if (pin) this.run.toggleProbe({what: "volts", ...pin});
  }
}
