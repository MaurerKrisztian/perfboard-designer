import type {Rotation} from "../../project-file/project-file";
import type {RequiredPart} from "../../project-file/requirements";
import {
  labelKey, samePoint, SavedSchematic, SchematicLabel, SchematicLabelKind, SchematicPoint, SchematicSymbol,
} from "../../project-file/schematic/schematic-file";
import {addWires, insertInWire, nextSymbolRef, refPrefixOf, SchematicItem, tidyWires} from "../../project-file/schematic/schematic-edit";
import {WireRouter} from "../../project-file/schematic/schematic-routing";
import {labelRotationFor, PinDirection, symbolPins} from "../../project-file/schematic/schematic-symbols";
import {componentId} from "../../project-file/component-ids";
import {SchematicState, SchematicTool, SymbolToPlace} from "../../state/SchematicState";
import {PartState} from "../../state/PartState";
import {requestRedraw} from "../redraw-request";
import {recordRecentKey} from "../catalog/recent-components";
import {askText} from "../ask-dialog";
import {changeSchematic, startSchematic} from "./schematic-document";
import {emptySchematic} from "../../project-file/schematic/schematic-file";
import {contactAt, directionAwayAt, joinsAt, pinEndAt} from "./schematic-hit";

// The schematic's tools: what a click on it does (SchematicState.tool), picked from its tool rail,
// the parts list, its palette and its keys, and what each one puts on the sheet. The pointer's side
// (which click is which) is schematic-input.ts; what's drawn while one is armed, schematic-preview.ts.

let notificationTimer: number | undefined;

export function notifySchematic(text: string) {
  const stage = document.querySelector(".schematic-stage");
  if (!stage) return;
  const notice = stage.querySelector(".schematic-notification") ?? document.createElement("div");
  notice.className = "schematic-notification";
  notice.setAttribute("role", "status");
  if (!notice.parentNode) stage.appendChild(notice);
  notice.textContent = text;
  window.clearTimeout(notificationTimer);
  notificationTimer = window.setTimeout(() => notice.remove(), 3000);
}

export function notifyBlockedMove() {
  const locked = SchematicState.current?.symbols.some(s => s.locked &&
    SchematicState.selected.some(item => item.kind === "symbol" && item.id === s.id));
  notifySchematic(locked ? "Unlock the selected parts to move them." : "Couldn't keep the connections here. Try a little more space.");
}

export function setSchematicTool(tool: SchematicTool) {
  SchematicState.tool = tool;
  SchematicState.hovered = undefined;
  requestRedraw();
}

// The tools of the tool rail by their kind, armed afresh (a click on the one armed drops back to
// Select).
export function pickSchematicTool(kind: "select" | "erase" | "wire" | "no-connect" | "text") {
  if ((kind === "wire" || kind === "text") && !SchematicState.current) {
    void startSchematic().then(started => {if (started) pickSchematicTool(kind);});
    return;
  }
  const armed = SchematicState.tool.kind === kind;
  if (kind === "wire") setSchematicTool(armed ? {kind: "select"} : {kind: "wire", points: [], clicks: []});
  else setSchematicTool(armed && kind !== "select" ? {kind: "select"} : {kind} as SchematicTool);
}

// A schematic to draw on: the project's, else a new empty one (which asks first when that replaces
// the board's required connections). False when the user would rather not.
async function haveSchematic(): Promise<boolean> {
  return !!SchematicState.current || await startSchematic();
}

// A symbol for `part` to place: the parts list's pick while the schematic is in front.
export async function armSymbol(part: RequiredPart, link?: SymbolToPlace["link"], catalogKey?: string) {
  if (!await haveSchematic()) return;
  const symbol: SymbolToPlace = {part, rotation: 0, ...(link ? {link} : {}), ...(catalogKey ? {catalogKey} : {})};
  SchematicState.selected = [];
  setSchematicTool({kind: "symbol", symbol});
}

// A power port, ground or net label named `name` to place.
export async function armLabel(kind: SchematicLabelKind, name: string) {
  if (!await haveSchematic()) return;
  setSchematicTool({kind: "label", label: kind, name});
}

// Asks for a net label's name, then arms it: the same name in two places joins them.
export async function armNetLabel() {
  const schematic = SchematicState.current;
  const names = [...new Set((schematic?.labels ?? []).filter(label => label.kind === "net").map(label => label.name))].slice(0, 8);
  const name = await askText({
    title: "Net label",
    message: "Labels with the same name are joined, wherever they are on the sheet.",
    value: "",
    placeholder: "e.g. SDA, LED_OUT",
    ...(names.length ? {suggestions: names} : {}),
    check: text => !text.trim() ? "A label needs a name." : text.trim().length > 40 ? "That's longer than 40 characters." : undefined,
  });
  if (name === null) return;
  await armLabel("net", name.trim().replace(/\s+/g, " "));
}

// Asks for a power port's rail, then arms it.
export async function armPowerPort() {
  const name = await askText({
    title: "Power port",
    message: "Every port with the same name is on the same supply rail.",
    value: "",
    placeholder: "e.g. +5V, VCC, +12V",
    suggestions: ["VCC", "+5V", "+3.3V", "+9V", "+12V", "VBAT", "-5V"],
    check: text => !text.trim() ? "A port needs its rail's name." : text.trim().length > 40 ? "That's longer than 40 characters." : undefined,
  });
  if (name === null) return;
  await armLabel("power", name.trim().replace(/\s+/g, " "));
}

// R while placing: the symbol, label or port being placed a quarter turn on.
export function turnArmed(): boolean {
  const tool = SchematicState.tool;
  if (tool.kind === "symbol") {
    tool.symbol = {...tool.symbol, rotation: ((tool.symbol.rotation + 90) % 360) as Rotation};
  } else if (tool.kind === "label") {
    const now = tool.rotation ?? labelRotationAt(tool.label, pointerGrid()) ?? 0;
    tool.rotation = ((now + 90) % 360) as Rotation;
  } else {
    return false;
  }
  requestRedraw();
  return true;
}

// X while placing: the symbol being placed mirrored.
export function mirrorArmed(): boolean {
  const tool = SchematicState.tool;
  if (tool.kind === "label") {
    const rotation = tool.rotation ?? labelRotationAt(tool.label, pointerGrid()) ?? 0;
    const horizontal = tool.label === "net" ? rotation % 180 === 0 : rotation % 180 === 90;
    if (horizontal) setSchematicTool({...tool, rotation: ((rotation + 180) % 360) as Rotation});
    return true;
  }
  if (tool.kind !== "symbol") return false;
  const {mirror, ...rest} = tool.symbol;
  tool.symbol = mirror ? rest : {...rest, mirror: true};
  requestRedraw();
  return true;
}

// The grid point under the pointer.
export function pointerGrid(): SchematicPoint | undefined {
  const pointer = SchematicState.pointer;
  return pointer && [Math.round(pointer.x), Math.round(pointer.y)];
}

// Snap contacts only for the tools that place an electrical connection, not a body's centre.
export function snapPoint(x: number, y: number, reach: number): SchematicPoint {
  const {current, tool} = SchematicState;
  const snap = tool.kind === "select" || tool.kind === "wire" || tool.kind === "label";
  return (snap && current && contactAt(current, x, y, reach)) || [Math.round(x), Math.round(y)];
}

// The schematic to draw on (an empty one if it was taken away meanwhile, by Undo).
function sheet(): SavedSchematic {
  return SchematicState.current ?? emptySchematic();
}

// The symbol a placement puts at `at`: its identity and ref (the lowest free one for its kind,
// among the symbols and the board's parts), or those of the board part it's for.
export function symbolAt(schematic: SavedSchematic, toPlace: SymbolToPlace, at: SchematicPoint): SchematicSymbol {
  const id = toPlace.link?.id ?? componentId();
  const others = PartState.parts.filter(part => part.instanceId !== id).map(part => part.ref);
  const ref = toPlace.link?.ref ?? nextSymbolRef(schematic, others, refPrefixOf(toPlace.part));
  return {
    id, ref, part: toPlace.part, at, rotation: toPlace.rotation,
    ...(toPlace.mirror ? {mirror: true} : {}), ...(toPlace.variant ? {variant: toPlace.variant} : {}),
  };
}

// Puts the armed symbol down at `at`, selected. `keepArmed` (Shift): another one is placed next.
export function placeSymbol(at: SchematicPoint, keepArmed: boolean) {
  const tool = SchematicState.tool;
  if (tool.kind !== "symbol") return;
  const schematic = sheet();
  const symbol = symbolAt(schematic, tool.symbol, at);
  const inserted = insertInWire(schematic, symbol);
  if (inserted === "blocked") {
    notifySchematic("Choose clear space or a straight wire away from parts, junctions and crossings.");
    return;
  }
  changeSchematic(inserted ?? tidyWires({...schematic, symbols: [...schematic.symbols, symbol]}), [{kind: "symbol", id: symbol.id}]);
  if (tool.symbol.catalogKey) recordRecentKey(tool.symbol.catalogKey);
  // A board part's symbol goes in once.
  if (!keepArmed || tool.symbol.link) SchematicState.tool = {kind: "select"};
}

// How a label of `kind` at `at` points by itself: away from the pin or wire it ends on.
export function labelRotationAt(kind: SchematicLabelKind, at: SchematicPoint | undefined): Rotation | undefined {
  const schematic = SchematicState.current;
  const dir: PinDirection | undefined = schematic && at ? directionAwayAt(schematic, at) : undefined;
  return dir ? labelRotationFor(kind, dir) : undefined;
}

// The label the armed label tool would put at `at`.
export function armedLabelAt(at: SchematicPoint): SchematicLabel | undefined {
  const tool = SchematicState.tool;
  if (tool.kind !== "label") return undefined;
  return {kind: tool.label, name: tool.name, at, rotation: tool.rotation ?? labelRotationAt(tool.label, at) ?? 0};
}

// Puts the armed label down at `at`. It stays armed: a label's name is usually wanted in two places.
export function placeLabel(at: SchematicPoint) {
  const label = armedLabelAt(at);
  if (!label) return;
  const schematic = sheet();
  const same = schematic.labels.findIndex(item => samePoint(item.at, at) && labelKey(item.name) === labelKey(label.name) && item.kind === label.kind);
  if (same >= 0) return;
  changeSchematic({...schematic, labels: [...schematic.labels, label]}, [{kind: "label", index: schematic.labels.length}]);
}

// Marks a pin's end not connected, or takes its mark off. Only on a pin's end.
export function toggleNoConnect(x: number, y: number, reach: number) {
  const schematic = SchematicState.current;
  const pin = schematic && pinEndAt(schematic, x, y, reach);
  if (!schematic || !pin) return;
  const at = pin.pin.at;
  const index = schematic.noConnects.findIndex(mark => samePoint(mark, at));
  changeSchematic(index >= 0
    ? {...schematic, noConnects: schematic.noConnects.filter((_, i) => i !== index)}
    : {...schematic, noConnects: [...schematic.noConnects, at]}, []);
}

// Asks for words and puts them at `at`.
export async function placeText(at: SchematicPoint) {
  const text = await askText({title: "Text on the schematic", value: "", placeholder: "e.g. Blinks about once a second",
    check: value => value.trim().length > 500 ? "That's longer than 500 characters." : undefined});
  if (text === null || !text.trim()) return;
  const schematic = sheet();
  changeSchematic({...schematic, texts: [...schematic.texts, {at, text: text.trim()}]}, [{kind: "text", index: schematic.texts.length}]);
}

// The way a wire leaves `from`: out along a pin it starts on, else across.
export function wireStartsAcross(from: SchematicPoint): boolean {
  const schematic = SchematicState.current;
  if (!schematic) return true;
  for (const symbol of schematic.symbols) {
    for (const pin of symbolPins(symbol)) if (samePoint(pin.at, from)) return pin.dir === "left" || pin.dir === "right";
  }
  return true;
}

// Use the same path for the preview and the finished leg. Avoid implicit junctions
// at bends and do not draw under parts when the preferred elbow is obstructed.
export function wireLeg(from: SchematicPoint, to: SchematicPoint, across: boolean, schematic = sheet()): SchematicPoint[] {
  return new WireRouter(schematic, schematic.wires).route(from, to, across) ?? [];
}

export function notifyBlockedWire() {
  notifySchematic("No clear path here. Try a different endpoint or add a bend.");
}

// Whether the wire tool's next leg goes across first.
export function wireToolAcross(tool: Extract<SchematicTool, {kind: "wire"}>): boolean {
  const points = tool.points;
  if (!points.length) return true;
  const last = points[points.length - 1];
  // On from the leg before, at a right angle; from its start, out along a pin it starts on.
  let across = points.length >= 2 ? points[points.length - 2][1] !== last[1] : wireStartsAcross(last);
  if (tool.flip) across = !across;
  return across;
}

// A click of the wire tool at `at`: starts the wire, or adds a leg to it, ending it where it joins
// something (unless Shift is held) or where it was clicked twice.
export function wireClick(at: SchematicPoint, bendOnly: boolean) {
  const tool = SchematicState.tool;
  if (tool.kind !== "wire") return;
  if (!tool.points.length) {
    if (new WireRouter(sheet()).hidden(at)) return notifyBlockedWire();
    setSchematicTool({kind: "wire", points: [at], clicks: [0]});
    return;
  }
  const last = tool.points[tool.points.length - 1];
  if (samePoint(last, at)) {
    finishWire();
    return;
  }
  const leg = wireLeg(last, at, wireToolAcross(tool));
  if (!leg.length) return notifyBlockedWire();
  const points = [...tool.points, ...leg.slice(1)];
  const schematic = SchematicState.current;
  if (!bendOnly && schematic && joinsAt(schematic, at)) {
    commitWire(points);
    return;
  }
  setSchematicTool({kind: "wire", points, clicks: [...tool.clicks, points.length - 1]});
}

// Enter: the wire drawn so far goes down, ending where it was last clicked.
export function finishWire(): boolean {
  const tool = SchematicState.tool;
  if (tool.kind !== "wire" || !tool.points.length) return false;
  if (tool.points.length >= 2) commitWire(tool.points);
  else setSchematicTool({kind: "wire", points: [], clicks: []});
  return true;
}

function commitWire(points: SchematicPoint[]) {
  const schematic = sheet();
  SchematicState.tool = {kind: "wire", points: [], clicks: []};
  changeSchematic(addWires(schematic, points), []);
}

// Escape with the wire tool: back to the point clicked before the last, or the wire dropped;
// false when none is being drawn.
export function wireStepBack(): boolean {
  const tool = SchematicState.tool;
  if (tool.kind !== "wire" || !tool.points.length) return false;
  const clicks = tool.clicks.slice(0, -1);
  if (!clicks.length) {
    setSchematicTool({kind: "wire", points: [], clicks: []});
    return true;
  }
  setSchematicTool({...tool, points: tool.points.slice(0, clicks[clicks.length - 1] + 1), clicks});
  return true;
}

// Selects these and redraws.
export function selectItems(items: SchematicItem[]) {
  SchematicState.selected = items;
  requestRedraw();
}
