import type {SimulationCircuit, SimulationNotice} from "../../simulation";
import {channelText, controlMatters, knobText, shareOf, spanText, SPEEDS, speedText, valueAtShare} from "../../simulation-player";
import {css, partSummary, positionNames, roundUp, sentence, shortAmps, shortVolts, voltageColor} from "../../simulation-view";
import {icon, type IconName} from "../view-icons";
import {button, element, say} from "./elements";
import {screenView, talkView} from "./run-parts";
import {programmed, programView} from "./run-programs";
import type {RunningCircuit, RunShow} from "./running-circuit";

// Beside the running circuit: pausing it and how fast it goes, what's wrong with it, its programs, the
// scope, its supplies, switches and knobs, what each part is doing and what was taken for granted. Its
// parts are made once for a circuit, each with what brings it up to date (`live`) as the circuit runs.

// How many places a slider has from one end to the other.
const PLACES = 400;
// More of a switch's positions than this don't fit side by side, and a part with more to set than
// this has it folded away.
const SIDE_BY_SIDE = 3;
const MANY = 6;

const SHOWS: {key: keyof RunShow; label: string; title: string}[] = [
  {key: "voltages", label: "Voltage", title: "Colour the wires by their voltage"},
  {key: "currents", label: "Current", title: "Show the current as dots running along the wires, from + to −"},
  {key: "values", label: "Values", title: "Write each wire's voltage on it"},
  {key: "sound", label: "Sound", title: "Hear what buzzers and speakers make"},
];

export class RunPanel {
  readonly element = element("div", "view-run");
  // The player's stay; the circuit's are made anew with it.
  private readonly live: (() => void)[] = [];
  private ofCircuit: (() => void)[] = [];
  private readonly circuitParts = element("div");
  private readonly letGoOfScope: () => void;
  // The programs', which stay while the same parts have one: someone may be reading them.
  private readonly programs = element("div");
  private ofPrograms: {parts: string; views: ReturnType<typeof programView>[]} = {parts: "", views: []};
  private drawn: (() => void)[] = [];

  constructor(private readonly run: RunningCircuit, close: () => void) {
    const canvas = element("canvas", "view-run-screen");
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", "Voltages over time");
    this.letGoOfScope = run.scope.attach(canvas);
    this.element.append(this.player(close), this.problems(), this.programs, this.scope(canvas), this.circuitParts);
    this.built();
  }

  close() {
    this.letGoOfScope();
    for (const view of this.ofPrograms.views) view.destroy();
    for (const stop of this.drawn) stop();
    this.element.remove();
  }

  /** Another circuit is running: its supplies, controls and parts. */
  built() {
    const {circuit, error} = this.run.played.runner;
    this.ofCircuit = [];
    for (const stop of this.drawn.splice(0)) stop();
    if (circuit) this.showPrograms(circuit);
    if (!circuit?.parts.length) {
      const says = error ? "This circuit couldn't be worked out." : circuit ? "There's nothing on it to run." : "Starting the simulator…";
      this.circuitParts.replaceChildren(card(undefined, element("p", "view-note-line", says)));
    } else {
      this.circuitParts.replaceChildren(...[this.inputs(circuit), this.partList(circuit), this.notes()]);
    }
    this.told();
  }

  /** Brings all it says up to date. */
  told() {
    for (const update of this.live) update();
    for (const view of this.ofPrograms.views) view.update();
    for (const update of this.ofCircuit) update();
  }

  private showPrograms(circuit: SimulationCircuit) {
    const having = programmed(circuit), parts = having.map(({id, ref}) => `${id} ${ref}`).join("\n");
    if (parts === this.ofPrograms.parts) return;
    for (const view of this.ofPrograms.views) view.destroy();
    const made = having.map(({id, ref, name}) => programView(this.run, id, ref, name));
    this.ofPrograms = {parts, views: made};
    const list = element("ul", "view-run-inputs");
    list.append(...made.map(item => item.element));
    this.programs.replaceChildren(...made.length ? [card(heading(made.length > 1 ? "Programs" : "Program", "code"), list)] : []);
  }

  // --- The player ---

  private player(close: () => void): HTMLElement {
    const {run} = this;
    const play = button("view-run-play", "Pause", () => run.setPaused(!run.paused), {icon: "pause"});
    const time = element("span", "view-run-time");
    time.title = "The circuit's own time";
    const row = element("div", "view-run-row");
    row.append(play, button("view-icon-btn", "Start again, as when the power comes on", () => run.restart(), {icon: "restart"}), time);

    const speed = element("label", "view-run-speed");
    const slider = range("How fast it goes", SPEEDS.length - 1, place => run.setSpeed(SPEEDS[place]));
    const real = button("view-run-link", "Back to real time", () => run.setSpeed(1), {text: speedText(1)});
    speed.append(element("span", "view-run-name", "Speed"), slider, real);

    const shows = element("div", "view-switch view-run-shows");
    shows.setAttribute("role", "group");
    shows.setAttribute("aria-label", "What's shown on it");
    const showButtons = SHOWS.map(({key, label, title}) => button("", title, () => run.setShow({[key]: !run.show[key]}), {text: label}));
    shows.append(...showButtons);

    const colours = element("div", "view-run-key");
    colours.setAttribute("aria-hidden", "true");
    const low = element("span"), bar = element("span", "view-run-key-bar"), high = element("span");
    colours.append(low, bar, high);

    const advice = element("div", "view-run-advice");
    const says = element("span"), take = button("button button-small", "Run it at another speed", () => run.advice && run.setSpeed(run.advice.speed), {text: "Slower"});
    advice.setAttribute("role", "status");
    advice.append(says, take);

    this.live.push(() => {
      const {paused} = run;
      if (play.dataset.shows !== String(paused)) {
        play.dataset.shows = String(paused);
        play.title = paused ? "Go on" : "Pause";
        play.setAttribute("aria-label", play.title);
        play.replaceChildren(icon(paused ? "play" : "pause"));
      }
      time.classList.toggle("is-paused", paused);
      say(time, run.time);
      setRange(slider, SPEEDS.findIndex(item => item === run.speed), speedText(run.speed));
      say(real, speedText(run.speed));
      real.classList.toggle("is-set", run.speed !== 1);
      showButtons.forEach((item, i) => item.setAttribute("aria-pressed", String(run.show[SHOWS[i].key])));
      const next = run.advice;
      advice.hidden = !next;
      if (next) {
        say(says, next.text);
        say(take, next.speed === 1 ? "Back to real time" : `Watch it ${speedText(next.speed)}`);
      }
      const scale = run.show.voltages ? run.voltageScale : undefined;
      colours.hidden = !scale;
      if (scale) {
        say(low, shortVolts(scale.low));
        say(high, shortVolts(scale.high));
        const key = `${scale.low},${scale.high}`;
        if (bar.dataset.of !== key) {
          bar.dataset.of = key;
          bar.style.background = `linear-gradient(90deg, ${Array.from({length: 9}, (_, i) => css(voltageColor(scale.low + (scale.high - scale.low) * i / 8, scale))).join(", ")})`;
        }
      }
    });
    const head = element("div", "view-run-head");
    head.append(heading("It's running", "wave"), button("button button-ghost button-small", "Stop it, back to the board's parts, wires and nets", close, {text: "Stop"}));
    return card(head,
      element("p", "view-note-line", "Worked out from how it's wired. Press its buttons and turn its knobs on the picture, point at a wire to read it, and click one to put the scope on it."),
      row, speed, advice, shows, colours);
  }

  // --- What's wrong ---

  private problems(): HTMLElement {
    const list = element("div", "view-run-problems");
    list.setAttribute("role", "status");
    let shown = "";
    this.live.push(() => {
      const problems = this.noticesOf(level => level !== "note");
      const key = problems.map(({level, text, advice}) => [level, text, advice].join()).join("\n");
      if (key === shown) return;
      shown = key;
      list.replaceChildren(...problems.map(({level, text, advice}) => {
        const item = element("p", `view-run-problem is-${level}`);
        item.append(element("strong", "", text), ...(advice ? [element("span", "", `${advice}.`)] : []));
        return item;
      }));
    });
    return list;
  }

  private noticesOf(wanted: (level: SimulationNotice["level"]) => boolean): SimulationNotice[] {
    return this.run.played.runner.told.notices.filter(({level}) => wanted(level));
  }

  // --- The scope ---

  private scope(canvas: HTMLCanvasElement): HTMLElement {
    const {run} = this;
    const span = element("span");
    const follow = button("view-run-link is-set", "Go on following what happens", () => run.scope.reset(), {text: "Follow"});
    const times = element("span", "view-run-times");
    times.append(follow,
      button("view-icon-btn", "Less time, closer up", () => run.scope.zoom(-1), {icon: "zoom-in"}), span,
      button("view-icon-btn", "More time", () => run.scope.zoom(1), {icon: "zoom-out"}));
    const list = element("ul", "view-run-channels");
    const hint = element("p", "view-note-line", "Click a wire on the picture to watch its voltage here.");
    let shown = "";
    let rows: {main: HTMLElement; rest: HTMLElement}[] = [];
    this.live.push(() => {
      const {circuit} = run.played.runner;
      const reading = circuit && run.scope.reading(circuit, run.channels);
      say(span, spanText(reading?.seconds ?? 1));
      follow.hidden = !reading?.held && !reading?.byHand;
      hint.hidden = !!reading?.rows.length;
      canvas.hidden = !reading?.rows.length;
      const all = reading?.rows ?? [];
      const key = all.map(({channel: {id, color}, name}) => [id, color, name].join()).join("\n");
      if (key !== shown) {
        shown = key;
        rows = all.map(() => ({main: element("strong"), rest: element("small")}));
        list.replaceChildren(...all.map(({channel: {id, color}, name}, i) => {
          const item = element("li");
          item.style.setProperty("--channel", color);
          item.append(
            element("span", "view-run-number", String(i + 1)), element("span", "view-run-channel", name), rows[i].main,
            button("view-icon-btn", `Take the scope off ${name}`, () => run.removeChannel(id), {icon: "x"}), rows[i].rest,
          );
          return item;
        }));
      }
      all.forEach((row, i) => {
        const {main, rest = ""} = channelText(row);
        say(rows[i].main, main);
        say(rows[i].rest, rest);
      });
    });
    const head = element("div", "view-run-head");
    head.append(heading("Scope", "probe"), times);
    return card(head, hint, canvas, list);
  }

  // --- Its supplies, switches and knobs ---

  private inputs(circuit: SimulationCircuit): HTMLElement {
    const list = element("ul", "view-run-inputs");
    list.append(...circuit.supplies.map((_, i) => this.supply(circuit, i)));
    const talking = circuit.parts.flatMap(({talks}, part) => talks ? [part] : []);
    for (const part of [...new Set([...circuit.controls.map(control => control.part), ...talking])].sort((a, b) => a - b)) {
      const item = this.partControls(circuit, part);
      if (item) list.append(item);
    }
    return card(heading("Power and controls", "bolt"), list);
  }

  private supply(circuit: SimulationCircuit, index: number): HTMLElement {
    const {run} = this;
    const supply = circuit.supplies[index];
    const item = element("li");
    const head = element("div", "view-run-input-head");
    const gives = element("span", "view-run-gives");
    const name = element("strong", "", supply.name);
    name.title = supply.why;
    const flip = button("view-run-switch", "Switch it off", () => run.changeSupply(index, {on: !supply.on}), {});
    flip.setAttribute("role", "switch");
    flip.setAttribute("aria-label", `${supply.name} on`);
    head.append(name, gives, flip);
    const row = element("div", "view-run-control");
    const volts = element("output");
    const most = roundUp(Math.max(5, supply.volts) * 1.3) * 10;
    const slider = range(`${supply.name}'s voltage`, most, place => run.changeSupply(index, {volts: place / 10}));
    row.append(slider, volts);
    item.append(head, ...(supply.wave ? [] : [row]));
    this.ofCircuit.push(() => {
      const {frame} = run.played.runner;
      const [plus] = circuit.supplyAmps[index] ?? [];
      say(gives, !supply.on ? "off" : frame && plus !== undefined ? `gives ${shortAmps(Number(Math.abs(frame.amps[plus]).toPrecision(2)))}` : "");
      flip.setAttribute("aria-checked", String(supply.on));
      flip.title = supply.on ? "Switch it off" : "Switch it on";
      setRange(slider, supply.volts * 10, shortVolts(supply.volts));
      say(volts, shortVolts(supply.volts));
    });
    return item;
  }

  private partControls(circuit: SimulationCircuit, part: number): HTMLElement | undefined {
    const {ref, name, byHand} = circuit.parts[part];
    const own = circuit.controls.flatMap((control, index) => control.part === part && !control.fine ? [{control, index}] : []);
    const talk = talkView(this.run, circuit, part);
    if (!own.length && !talk) return undefined;
    const item = element("li");
    if (talk) this.ofCircuit.push(talk.update);
    const head = element("div", "view-run-input-head");
    head.append(element("strong", "", ref), element("span", "", name));
    const says = byHand ? [element("p", "view-note-line", `${sentence(byHand)}.`)] : [];
    if (own.length <= 1 && own[0]?.control.kind !== "slider") {
      if (own.length) head.append(this.control(circuit, own[0].index));
      item.append(head, ...talk ? [talk.element] : []);
      return item;
    }
    const keys = own.length > MANY && own.every(({control}) => control.kind === "button");
    const rows = keys ? element("div", `view-run-keys${own.length % 3 === 0 ? " is-phone" : ""}`) : element("div");
    rows.append(...own.map(({control, index}) => keys ? this.key(control.label, index) : this.controlRow(circuit, index)));
    // One that only matters while another is set to something isn't one more thing to set.
    if (keys || own.filter(({control}) => !control.only).length <= MANY) {
      item.append(head, ...says, rows, ...talk ? [talk.element] : []);
      return item;
    }
    const fold = element("details"), summary = element("summary");
    head.append(icon("chevron-right", "view-icon view-run-arrow"));
    summary.append(head, ...says);
    fold.append(summary, rows);
    item.append(fold, ...talk ? [talk.element] : []);
    return item;
  }

  private controlRow(circuit: SimulationCircuit, index: number): HTMLElement {
    const row = element("div", "view-run-control");
    row.append(element("span", "view-run-name", circuit.controls[index].label), this.control(circuit, index));
    this.ofCircuit.push(() => {
      row.hidden = !controlMatters(circuit, index, other => this.run.stands(other));
    });
    return row;
  }

  private control(circuit: SimulationCircuit, index: number): HTMLElement {
    const {run} = this;
    const control = circuit.controls[index];
    if (control.kind === "button") return this.key(control.label, index);
    if (control.kind === "slider") {
      const holder = element("span", "view-run-knob"), text = element("output");
      const slider = range(control.label, PLACES, place => run.work(index, Number(valueAtShare(control, place / PLACES).toPrecision(3))));
      holder.append(slider, text);
      this.ofCircuit.push(() => {
        const value = run.stands(index), says = knobText(control, value);
        setRange(slider, Math.round(shareOf(control, value) * PLACES), says);
        say(text, says);
      });
      return holder;
    }
    const names = positionNames(circuit, control);
    if (names.length > SIDE_BY_SIDE) {
      const select = element("select");
      select.setAttribute("aria-label", control.label);
      select.append(...names.map((name, i) => new Option(name, String(i))));
      select.addEventListener("change", () => run.work(index, Number(select.value)));
      this.ofCircuit.push(() => {
        const value = String(Math.round(run.stands(index)));
        if (select.value !== value) select.value = value;
      });
      return select;
    }
    const group = element("span", "view-switch");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", control.label);
    const positions = names.map((name, i) => button("", `Switch it to ${name}`, () => run.work(index, i), {text: name}));
    group.append(...positions);
    this.ofCircuit.push(() => positions.forEach((position, i) => position.setAttribute("aria-pressed", String(i === Math.round(run.stands(index))))));
    return group;
  }

  // Down for as long as it's held, by the pointer or by a key.
  private key(label: string, index: number): HTMLElement {
    const {run} = this;
    const key = element("button", "view-run-press", label);
    key.type = "button";
    key.title = "Press and hold";
    const set = (down: boolean) => run.work(index, down ? 1 : 0);
    key.addEventListener("pointerdown", e => {
      if (e.button !== 0) return;
      key.setPointerCapture(e.pointerId);
      set(true);
    });
    key.addEventListener("pointerup", () => set(false));
    key.addEventListener("pointercancel", () => set(false));
    const byKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key !== " " && e.key !== "Enter") return;
      e.preventDefault();
      if (!e.repeat) set(down);
    };
    key.addEventListener("keydown", byKey(true));
    key.addEventListener("keyup", byKey(false));
    // A long press is for holding it down.
    key.addEventListener("contextmenu", e => e.preventDefault());
    this.ofCircuit.push(() => key.setAttribute("aria-pressed", String(run.stands(index) > 0.5)));
    return key;
  }

  // --- What each part does, and what was taken for granted ---

  private partList(circuit: SimulationCircuit): HTMLElement {
    const {run} = this;
    const list = element("ul", "view-run-parts");
    const order = circuit.parts.map((_, i) => i).sort((a, b) => circuit.parts[a].ref.localeCompare(circuit.parts[b].ref, "en", {numeric: true}));
    for (const index of order) {
      const {ref, name, value} = circuit.parts[index];
      const now = element("span", "view-run-now");
      const item = element("li");
      item.append(element("strong", "", ref), element("span", "", value ?? name), now);
      list.append(item);
      circuit.screens.forEach(({part}, i) => {
        const screen = part === index ? screenView(run, circuit, i) : undefined;
        if (!screen) return;
        item.append(screen.element);
        this.drawn.push(run.eachFrame(screen.draw));
      });
      this.ofCircuit.push(() => {
        const {frame, told: {statuses}} = run.played.runner;
        if (frame) say(now, partSummary(circuit, frame, index, statuses[index]));
      });
    }
    return card(heading("What each part does", "chip"), list);
  }

  private notes(): HTMLElement {
    const fold = element("details", "view-section view-run-notes");
    const summary = element("summary"), list = element("ul");
    fold.append(summary, list);
    let shown: string | undefined;
    this.ofCircuit.push(() => {
      const notes = this.noticesOf(level => level === "note").map(({text}) => text);
      if (notes.join("\n") === shown) return;
      shown = notes.join("\n");
      fold.hidden = !notes.length;
      say(summary, `Taken for granted (${notes.length})`);
      list.replaceChildren(...notes.map(text => element("li", "", text)));
    });
    return fold;
  }
}

function card(head: HTMLElement | undefined, ...content: HTMLElement[]): HTMLElement {
  const made = element("section", "view-section");
  made.append(...(head ? [head] : []), ...content);
  return made;
}

function heading(text: string, name: IconName): HTMLElement {
  const made = element("h2", "view-section-title");
  made.append(icon(name), text);
  return made;
}

function range(label: string, most: number, set: (place: number) => void): HTMLInputElement {
  const made = element("input");
  made.type = "range";
  made.min = "0";
  made.max = String(most);
  made.step = "1";
  made.setAttribute("aria-label", label);
  made.addEventListener("input", () => set(Number(made.value)));
  return made;
}

// Puts a slider where it stands, but not out from under a finger that's on it.
function setRange(slider: HTMLInputElement, place: number, says: string) {
  if (slider.getAttribute("aria-valuetext") !== says) slider.setAttribute("aria-valuetext", says);
  const value = String(Math.round(place));
  if (slider.value !== value && !slider.matches(":active")) slider.value = value;
}
