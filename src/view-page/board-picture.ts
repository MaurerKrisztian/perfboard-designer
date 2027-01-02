import {BoardView, renderBoardSvg, renderSchematicSvg, SchematicHighlight, SchematicView, SvgIcons} from "../board-render";
import {GridPos} from "../project-file/grid";
import {Net} from "../project-file/nets";
import {partPins} from "../project-file/pin-positions";
import {ProjectFile, SavedWire} from "../project-file/project-file";
import {isSolderPath, solderPathHoles} from "../project-file/wire-path";
import {turnedParts} from "../project-file/requirements";
import {itemKey} from "../project-file/schematic/schematic-edit";
import {hasSchematicItems, SavedSchematic} from "../project-file/schematic/schematic-file";
import {breadboardProject, hasLayoutItems, initialLayout} from "../project-file/layouts";
import {schematicConnections, schematicPinKey} from "../project-file/schematic/schematic-nets";

// The board's picture on the shared board's page, as it looks, in the circuit view or from the solder
// side, or its schematic when it has one, and lighting up on it whatever the page names: a part, one
// of its pins, a wire or a net (the part-ref
// and net-ref elements). The picture is an <img>, in which an SVG can't run anything, whatever a link
// put in it. So a part lights up by drawing the board again with that part marked, as the editor
// marks a selected part and a picked net, and changing the picture. One BoardPicture can feed several
// <img>s (the page's and the close up's), which all show the same view with the same thing lit. While
// the page shows the build guide (build-guide.ts), it draws the board as it stands at the step showing.

// How the picture shows the board (view-switch.ts): the schematic only for a board that has one,
// and the breadboard only for one built on a breadboard too.
export type PictureView = "top" | "circuit" | "bottom" | "schematic" | "breadboard";

const VIEWS: Record<Exclude<PictureView, "schematic" | "breadboard">, BoardView> = {
  top: {partLabels: true, holeLabels: true},
  // Every net in a colour of its own and the parts as schematic symbols, to check what's connected.
  circuit: {style: "circuit", partLabels: true, holeLabels: true},
  // From below, as it's held to solder, with each joint marked.
  bottom: {solderSide: true, holeLabels: true},
};

// Something lit up on the board.
export interface Lit {
  // Tells it from anything else that can be lit.
  key: string;
  // A part ringed as the editor rings a selected one.
  ref?: string;
  // A batch of parts changed in a live preview.
  refs?: string[];
  // Holes ringed and wires glowing, from either side.
  holes: GridPos[];
  wires: SavedWire[];
  // The pins it is, as the schematic numbers them: a net's, or the one pin of a part named (none:
  // the whole part).
  pins?: {ref: string; pin: number}[];
}

// A build guide's step, drawn instead of the whole board: the board as it stands then, and what the
// step still has to do marked (view.build). `key` tells it from the other steps and ticks.
export interface BuildPicture {
  key: string;
  project: ProjectFile;
  build: NonNullable<BoardView["build"]>;
}

interface Drawing {
  url: string;
  // Held so it stays decoded, which lets the picture change without a flash.
  image: HTMLImageElement;
  ready: Promise<void>;
  view: PictureView;
  // Where it starts and how wide it is, in its own px: a board's (0, 0) is its corner, not the picture's.
  left: number;
  top: number;
  width: number;
}

// Drawings kept besides the plain ones, the least recently shown going first: a long page of parts
// and nets can light up a great many things.
const KEPT_DRAWINGS = 24;

export class BoardPicture {
  view: PictureView = "top";
  private lit?: Lit;
  private build?: BuildPicture;
  private readonly images = new Set<HTMLImageElement>();
  private readonly drawings = new Map<string, Drawing>();
  private readonly listeners = new Set<() => void>();
  private shownKey = "";

  constructor(private project: ProjectFile, private icons: SvgIcons) {
    if (initialLayout(project) === "breadboard") this.view = "breadboard";
    this.shownKey = this.keyFor(this.view, undefined);
  }

  // The views this board can be shown in.
  get views(): PictureView[] {
    const schematic = hasSchematicItems(this.project.schematic);
    if (initialLayout(this.project) === "breadboard") return schematic ? ["breadboard", "schematic"] : ["breadboard"];
    const breadboard = this.project.breadboard && hasLayoutItems(this.project.breadboard);
    return [
      "top", "circuit", "bottom", ...(schematic ? ["schematic" as const] : []), ...(breadboard ? ["breadboard" as const] : []),
    ];
  }

  // An <img> showing this picture, as it changes, until it's released.
  image(alt: string): HTMLImageElement {
    const image = document.createElement("img");
    image.alt = alt;
    image.src = this.drawing(this.view, this.lit).url;
    this.images.add(image);
    return image;
  }

  release(image: HTMLImageElement) {
    this.images.delete(image);
  }

  // Calls `listener` whenever the view changes. Returns what stops it.
  onViewChange(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  setView(view: PictureView) {
    if (view === this.view) return;
    this.view = view;
    for (const listener of this.listeners) listener();
    void this.update();
  }

  // Where the drawing's own (0, 0) is on one of its images, in the window's px, and how many of those one
  // of the drawing's takes there, for what's laid over it. Nothing while the image has yet to show this view.
  placeOn(image: HTMLImageElement): {left: number; top: number; scale: number} | undefined {
    const url = image.getAttribute("src");
    const drawing = [...this.drawings.values()].find(item => item.url === url);
    const box = image.getBoundingClientRect();
    if (!drawing || drawing.view !== this.view || !box.width) return undefined;
    const scale = box.width / drawing.width;
    return {scale, left: box.left - drawing.left * scale, top: box.top - drawing.top * scale};
  }

  // Shows a build guide's step, or (undefined) the whole board again.
  showBuild(build: BuildPicture | undefined) {
    this.build = build;
    void this.update();
  }

  // Lights `lit` up, or nothing.
  light(lit: Lit | undefined) {
    this.lit = lit;
    void this.update();
  }

  // A later click or hover takes precedence over a temporary highlight.
  flash(lit: Lit): () => void {
    this.light(lit);
    const timer = window.setTimeout(() => {
      if (this.lit === lit) this.light(undefined);
    }, 3500);
    return () => window.clearTimeout(timer);
  }

  // Keep the images (including a zoomed one) and their listeners across live edits.
  replace(project: ProjectFile, icons: SvgIcons, view: PictureView) {
    this.project = project;
    this.icons = icons;
    this.lit = undefined;
    this.view = this.views.includes(view) ? view : this.views[0];
    this.clearDrawings();
    for (const listener of this.listeners) listener();
    void this.update();
  }

  private clearDrawings() {
    for (const {url} of this.drawings.values()) URL.revokeObjectURL(url);
    this.drawings.clear();
  }

  // Lets go of its drawings, when the page shows another board.
  dispose() {
    this.clearDrawings();
    this.images.clear();
    this.listeners.clear();
  }

  // Shows the view and what's lit as they are now, once that drawing is ready. Asked again before
  // then, the latest wins.
  private async update() {
    const key = this.keyFor(this.view, this.lit);
    const drawing = this.drawing(this.view, this.lit);
    this.shownKey = key;
    await drawing.ready;
    if (this.shownKey !== key || this.drawings.get(key) !== drawing) return;
    for (const image of this.images) if (image.getAttribute("src") !== drawing.url) image.src = drawing.url;
  }

  private keyFor(view: PictureView, lit: Lit | undefined) {
    return `${this.build ? `build ${this.build.key} ` : ""}${view} ${lit?.key ?? ""}`;
  }

  private drawing(pictureView: PictureView, lit: Lit | undefined): Drawing {
    const key = this.keyFor(pictureView, lit);
    const known = this.drawings.get(key);
    if (known) {
      // Most recently shown last.
      this.drawings.delete(key);
      this.drawings.set(key, known);
      return known;
    }
    const svg = pictureView === "schematic"
      ? renderSchematicSvg(this.project.schematic as SavedSchematic, {view: schematicView(this.project.schematic as SavedSchematic, lit)})
      : pictureView === "breadboard" ? this.breadboardSvg(lit)
        : renderBoardSvg(this.build?.project ?? this.project, {icons: this.icons, view: boardView(pictureView, this.build, lit)});
    const url = URL.createObjectURL(new Blob([svg], {type: "image/svg+xml"}));
    const image = new Image();
    image.src = url;
    const [left, top, width] = (/viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 1 1").split(" ").map(Number);
    const drawing = {url, image, ready: image.decode().catch(() => undefined), view: pictureView, left, top, width};
    this.drawings.set(key, drawing);
    this.forgetOld();
    return drawing;
  }

  // The page supplies the selected layout's own holes and wires.
  private breadboardSvg(lit: Lit | undefined): string {
    const breadboard = breadboardProject(this.project);
    const view = boardView("top", undefined, lit);
    return renderBoardSvg(breadboard, {icons: this.icons, view});
  }

  private forgetOld() {
    const lit = [...this.drawings.keys()].filter(key => !key.endsWith(" "));
    for (const key of lit.slice(0, Math.max(0, lit.length - KEPT_DRAWINGS))) {
      const drawing = this.drawings.get(key);
      if (!drawing || [...this.images].some(image => image.getAttribute("src") === drawing.url)) continue;
      URL.revokeObjectURL(drawing.url);
      this.drawings.delete(key);
    }
  }
}

function boardView(pictureView: Exclude<PictureView, "schematic" | "breadboard">, build: BuildPicture | undefined, lit: Lit | undefined): BoardView {
  const base: BoardView = build ? {...VIEWS[pictureView], build: build.build} : VIEWS[pictureView];
  if (!lit) return base;
  const refs = lit.ref ? [lit.ref] : lit.refs;
  return {...base, selected: refs?.map(ref => ({kind: "part", ref})), highlight: {holes: lit.holes, wires: lit.wires}};
}

// What's lit, on the schematic: a part's symbol selected, a pin ringed, or a net's wires, labels and
// pins (each schematic net the board's net has pins on, so a board joining two lights both).
function schematicView(schematic: SavedSchematic, lit: Lit | undefined): SchematicView {
  if (!lit) return {};
  const ids = new Map(schematic.symbols.map(symbol => [symbol.ref, symbol.id]));
  const refs = lit.ref ? [lit.ref] : lit.refs ?? [];
  const selected = {selected: new Set(refs.flatMap(ref => {
    const id = ids.get(ref);
    return id ? [itemKey({kind: "symbol", id})] : [];
  }))};
  if (!lit.pins) return selected;
  const connections = schematicConnections(schematic);
  const marks: Required<SchematicHighlight> = {wires: [], labels: [], points: [], pins: [], symbols: []};
  const shown = new Set<number>();
  for (const {ref, pin} of lit.pins) {
    const id = ids.get(ref);
    if (!id) continue;
    const key = schematicPinKey(id, pin);
    marks.pins.push(key);
    // A part's pin is only itself.
    const index = lit.ref ? undefined : connections.netOfPin.get(key);
    if (index === undefined || shown.has(index)) continue;
    shown.add(index);
    const net = connections.nets[index];
    marks.wires.push(...net.wires);
    marks.labels.push(...net.labels);
    marks.points.push(...net.points);
    marks.pins.push(...net.pins.map(item => schematicPinKey(item.symbolId, item.pin)));
  }
  return {...selected, highlight: marks};
}

// What the page's part-ref and net-ref elements light up, for this board: a part (or one of its pins),
// a net, or a wire (by its index in the project's wires).
export function lightsFor(project: ProjectFile, nets: Net[]): (element: HTMLElement) => Lit | undefined {
  const pinsOf = new Map(partPins(project).map(part => [part.ref, part.pins]));
  // A board pin as the schematic numbers it: a resistor the board has the other way round, as the
  // checks take it (turnedParts), has its pin 1 where the schematic's pin 2 goes.
  const ids = new Map([...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents]
    .map(part => [part.ref, part.instanceId ?? part.ref]));
  const turned = project.schematic ? turnedParts(project, nets) : new Map<string, [number, number]>();
  const drawn = (ref: string, pin: number) => {
    const pair = turned.get(ids.get(ref) ?? "");
    return {ref, pin: pair ? (pin === pair[0] ? pair[1] : pin === pair[1] ? pair[0] : pin) : pin};
  };
  return element => {
    const {ref, hole, net, wire} = element.dataset;
    if (wire !== undefined) {
      const found = project.wires[Number(wire)];
      return found && {key: `wire ${wire}`, holes: isSolderPath(found) ? solderPathHoles(found) : [found.from, found.to], wires: [found]};
    }
    if (net !== undefined) {
      const found = nets[Number(net)];
      return found && {
        key: `net ${net}`, holes: found.holes, wires: found.wires.flatMap(index => project.wires[index] ?? []),
        pins: found.pins.map(pin => drawn(pin.ref, pin.pin)),
      };
    }
    if (!ref) return undefined;
    const at = hole?.split(",").map(Number);
    const pins = pinsOf.get(ref) ?? [];
    const pin = at?.length === 2 ? pins.find(item => item.at[0] === at[0] && item.at[1] === at[1]) : undefined;
    const holes = at?.length === 2 ? [at as GridPos] : pins.map(item => item.at);
    return {key: `part ${ref} ${hole ?? ""}`, ref, holes, wires: [], ...(pin ? {pins: [drawn(ref, pin.pin)]} : {})};
  };
}

const LIGHTS = ".part-ref, .net-ref";

const lightAt = (target: EventTarget | null): HTMLElement | null =>
  target instanceof Element ? target.closest<HTMLElement>(LIGHTS) : null;

// Wait this long (ms) before drawing what the pointer's on, so sweeping across a list of names draws
// only where it stops.
const HOVER_DELAY = 60;

// Connects the part and net names in `containers` to the picture: pointing at one or moving the
// keyboard to it lights it up while it's there; a click or tap keeps it lit until it's clicked again,
// and brings the picture into sight. `caption` says what's lit, or how to light something.
export function connectLights(options: {
  containers: HTMLElement[];
  picture: BoardPicture;
  figure: HTMLElement;
  caption: HTMLElement;
  hint: string;
  lightOf: (element: HTMLElement) => Lit | undefined;
}) {
  const {containers, picture, figure, caption, hint, lightOf} = options;
  let pointedAt: HTMLElement | undefined;
  let kept: HTMLElement | undefined;
  let timer: number | undefined;
  const all = () => containers.flatMap(container => [...container.querySelectorAll<HTMLElement>(LIGHTS)]);
  const keyOf = (element: HTMLElement | undefined) => element && lightOf(element)?.key;
  caption.textContent = hint;

  const update = (now = false) => {
    const shown = kept ?? pointedAt;
    const shownKey = keyOf(shown);
    const keptKey = keyOf(kept);
    for (const element of all()) {
      const key = keyOf(element);
      element.classList.toggle("is-lit", !!shownKey && key === shownKey);
      element.setAttribute("aria-pressed", String(!!keptKey && key === keptKey));
    }
    caption.textContent = shown ? `${shown.textContent?.trim()}: ${shown.title}` : hint;
    window.clearTimeout(timer);
    const draw = () => picture.light(shown && lightOf(shown));
    if (now) draw();
    else timer = window.setTimeout(draw, HOVER_DELAY);
  };

  const enter = (event: Event) => {
    const element = lightAt(event.target);
    if (!element || element === pointedAt) return;
    pointedAt = element;
    update();
  };
  const leave = (event: Event) => {
    const element = lightAt(event.target);
    if (!element) return;
    // Still within it (moving onto its icon, say).
    const to = (event as MouseEvent | FocusEvent).relatedTarget;
    if (to instanceof Node && element.contains(to)) return;
    pointedAt = undefined;
    update();
  };
  const press = (element: HTMLElement) => {
    const wasKept = !!kept && keyOf(kept) === keyOf(element);
    kept = wasKept ? undefined : element;
    pointedAt = undefined;
    update(true);
    if (!wasKept) bringIntoSight(figure);
  };

  for (const container of containers) {
    container.addEventListener("mouseover", enter);
    container.addEventListener("mouseout", leave);
    container.addEventListener("focusin", enter);
    container.addEventListener("focusout", leave);
    container.addEventListener("click", event => {
      const element = lightAt(event.target);
      if (element) press(element);
    });
    // The description's names are spans acting as buttons: they take the keys a button does. A real
    // <button> clicks by itself.
    container.addEventListener("keydown", event => {
      const element = lightAt(event.target);
      if (!element || element.tagName === "BUTTON" || (event.key !== "Enter" && event.key !== " ")) return;
      event.preventDefault();
      press(element);
    });
  }
  return () => window.clearTimeout(timer);
}

function bringIntoSight(figure: HTMLElement) {
  const box = figure.getBoundingClientRect();
  const headerHeight = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
  // Enough of it showing already.
  if (box.top >= headerHeight - 40 && box.top + Math.min(box.height, innerHeight * 0.6) <= innerHeight) return;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  figure.scrollIntoView({block: "start", behavior: calm ? "auto" : "smooth"});
}
