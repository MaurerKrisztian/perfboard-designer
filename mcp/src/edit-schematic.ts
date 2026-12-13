import {
  addLayoutNet, boardLayoutParts, labelDirection, labelKey, labelKindFor, labelRotationFor, layoutSchematic, relayoutSchematic,
  readProjectFile, requiredPartPins, requiredPinKey, requirementsFollowSchematic, sameConnections, samePoint, schematicBounds,
  schematicConnections, schematicPinKey,
  symbolPins, updateSymbols, withBoardParts, withSchematic,
  type LayoutNet, type ProjectFile, type RequiredPin, type SavedSchematic, type SchematicNet, type SchematicSymbol,
} from "./editor";
import {OpError} from "./edit-error";
import type {Op} from "./edit-ops";
import {checkedLayout, layoutPartOf, partFields, pinReader, planOf, schematicFromSpec} from "./schematic-spec";
import {plural} from "./text";

type SchematicOp = Op<"set_schematic" | "add_symbol" | "update_symbol" | "remove_symbols" | "connect" | "disconnect"
  | "rename_net" | "set_unused" | "set_schematic_text" | "auto_layout">;

// applyEdits works on a private copy. Keep its requirements current between ops as well as at the end.
function save(project: ProjectFile, drawing: SavedSchematic) {
  Object.assign(project, withSchematic(project, drawing));
}

function requireInStep(project: ProjectFile) {
  if (project.requirements && !requirementsFollowSchematic(project)) {
    throw new OpError("The saved requirements differ from the drawing. Resolve this in the editor, or use set_schematic with fromRequirements: true and replace: true to draw the saved circuit.");
  }
}

function symbolAtRef(drawing: SavedSchematic, ref: string): SchematicSymbol {
  const symbol = drawing.symbols.find(item => item.ref.toUpperCase() === ref.trim().toUpperCase());
  if (!symbol) throw new OpError(`There is no symbol ${ref}. Use get_schematic to see its refs.`);
  return symbol;
}

function readPins(drawing: SavedSchematic, names: string[]) {
  const read = pinReader(drawing.symbols);
  return names.map(name => read(name, "pins"));
}

function sheetPin(drawing: SavedSchematic, {componentId, pin}: RequiredPin) {
  const symbol = drawing.symbols.find(item => item.id === componentId);
  const end = symbol && symbolPins(symbol).find(end => end.pin === pin);
  if (!end) throw new OpError(`Can't find pin ${pin} on ${symbol?.ref ?? componentId}.`);
  return end;
}

const asPin = ({symbolId, pin}: {symbolId: string; pin: number}): RequiredPin => ({componentId: symbolId, pin});
const named = (net: SchematicNet, name: string) => net.names.some(label => labelKey(label) === labelKey(name));

function setSchematic(project: ProjectFile, op: Op<"set_schematic">): string {
  const {schematic, toPlace, nets} = schematicFromSpec(project, op);
  const prior = project.schematic;
  const requirements = project.requirements;
  if (!op.replace && (prior || requirements?.components.length || requirements?.nets.length)) {
    // Compare canonical drawings so an exact retry is harmless despite field order and defaults.
    const saved = readProjectFile({...project, schematic}).project.schematic;
    if (prior && JSON.stringify(prior) === JSON.stringify(saved)) return "Schematic unchanged.";
    const unchanged = sameConnections(requirements, withSchematic(project, schematic).requirements);
    if (prior || !unchanged && !op.fromRequirements) {
      throw new OpError("set_schematic replaces the drawing and required connections. Use incremental edits (update_part, add_symbol, connect, disconnect, rename_net), or give replace: true for a complete replacement.");
    }
  }
  save(project, schematic);
  const waiting = toPlace.length ? `, ${toPlace.length} not on the board yet (${toPlace.join(", ")}: add_part with its ref places it)` : "";
  return `${prior ? "Drew the schematic again" : "Drew the schematic"}: ${plural(schematic.symbols.length, "part")}${waiting}, ${plural(nets, "net")}. Its connections are the project's required connections now.`;
}

// Placement belongs to the board. A schematic-only part can still change its value, ref, colour
// or pin names. Reuse the same plan reader as creation to check the fields against the part.
export function updatePlannedSymbol(project: ProjectFile, op: Op<"update_part">, newRef?: string): string {
  requireInStep(project);
  const drawing = project.schematic!;
  const symbol = symbolAtRef(drawing, op.ref);
  if (op.at || op.from || op.to || op.by || op.rotation !== undefined) {
    throw new OpError(`${symbol.ref} isn't on the board yet. Use update_symbol to move it in the drawing, or add_part with its ref to place it.`);
  }
  const {value, color, rows, cols, pinNames} = op;
  if ((rows ?? 1) > 100 || (cols ?? 1) > 100) throw new OpError("A schematic pin block allows at most 100 rows and 100 columns.");
  const fields = partFields(symbol.part);
  const onlyRef = [value, color, rows, cols, pinNames].every(field => field === undefined);
  const plan = onlyRef ? symbol.part : planOf(project, {
    ...fields, ref: symbol.ref, value: value ?? fields.value, color: color ?? fields.color,
    rows: rows ?? fields.rows, cols: cols ?? fields.cols, pinNames: pinNames ?? fields.pinNames,
  });
  if (typeof plan === "string") throw new OpError(`${symbol.ref}: ${plan}`);
  if (!onlyRef && plan.kind === "advanced-component" && symbol.part.kind === "advanced-component" && symbol.part.rotation) {
    plan.rotation = symbol.part.rotation;
  }
  const updated = {...symbol, ref: newRef ?? symbol.ref, part: plan};
  save(project, reshape(drawing, symbol, updated));
  return `Updated ${symbol.ref} in the schematic${newRef ? ` as ${newRef}` : ""}.`;
}

// A purely visual edit or part property change must not rewrite the circuit.
function reshape(drawing: SavedSchematic, symbol: SchematicSymbol, next: SchematicSymbol): SavedSchematic {
  const symbols = drawing.symbols.map(item => item === symbol ? next : item);
  const result = updateSymbols(drawing, symbols);
  if (result === drawing) throw new OpError(`Changing ${symbol.ref} would change its connections. Disconnect affected pins first or try another position.`);
  return result;
}

// Keep board edits visible to subsequent ops in the same batch, including pin aliases.
export function syncPlacedSymbols(project: ProjectFile, ref: string) {
  const before = project.schematic;
  if (!before) return;
  const after = withBoardParts(before, project);
  // The editor keeps the old drawing when a new footprint would break the circuit.
  // Roll back the board edit too so a refused resize cannot silently lose a wired pin.
  const wanted = boardLayoutParts(project).find(part => part.ref.toUpperCase() === ref.trim().toUpperCase());
  const actual = wanted && after.symbols.find(symbol => symbol.id === wanted.id);
  if (wanted && actual && (actual.ref !== wanted.ref || JSON.stringify(partFields(actual.part)) !== JSON.stringify(partFields(wanted.part)))) {
    throw new OpError(`Changing ${wanted.ref} would leave its symbol out of step. Disconnect the affected pins first.`);
  }
  if (after === before) return;
  if (project.requirements && !requirementsFollowSchematic(project)) project.schematic = after;
  else save(project, after);
}

function addSymbol(project: ProjectFile, drawing: SavedSchematic, op: Op<"add_symbol">): SavedSchematic {
  const ref = op.ref.trim().toUpperCase();
  if (drawing.symbols.some(symbol => symbol.ref.toUpperCase() === ref)) throw new OpError(`${ref} is already in the schematic. Use update_part or update_symbol.`);
  const onBoard = boardLayoutParts(project).find(part => part.ref.toUpperCase() === ref);
  const part = layoutPartOf(project, op, onBoard);
  const bounds = schematicBounds(drawing);
  const {symbols} = layoutSchematic([part], [], [], bounds ? {origin: [Math.floor(bounds.x), Math.ceil(bounds.y + bounds.h) + 3]} : {});
  const result = {...drawing, symbols: [...drawing.symbols, ...symbols]};
  const added = schematicConnections(result).unconnected.filter(pin => pin.symbolId === part.id);
  if (added.length !== requiredPartPins(part.part).length) throw new OpError("That position would join existing wires or pins. Choose another position or leave out at.");
  return result;
}

function connect(drawing: SavedSchematic, op: Op<"connect">): SavedSchematic {
  const pins = readPins(drawing, op.pins);
  const name = op.name?.replace(/\s+/g, " ");
  const {nets, noConnects} = schematicConnections(drawing);
  const used = new Set(pins.map(requiredPinKey));
  if (noConnects.some(mark => mark.pin && used.has(requiredPinKey(asPin(mark.pin))))) {
    throw new OpError("A pin is marked unused. Clear it with set_unused and unused: false first.");
  }
  const existing = name && nets.find(net => named(net, name));
  if (existing && existing.pins.length && !existing.pins.some(pin => used.has(requiredPinKey(asPin(pin))))) {
    pins.unshift(asPin(existing.pins[0]));
  }
  if (pins.length < 2) throw new OpError("A connection needs two pins, or one new pin and the name of an existing net.");
  const result = addLayoutNet(drawing, {name, pins});
  if (!result) throw new OpError("Can't connect these pins. Disconnect pins belonging to another net first, or move overlapping symbols.");
  return result;
}

function labelAt(drawing: SavedSchematic, pin: RequiredPin, name: string): SavedSchematic {
  const end = sheetPin(drawing, pin);
  const kind = labelKindFor(name);
  return {...drawing, labels: [...drawing.labels, {name, kind, at: end.at, rotation: labelRotationFor(kind, end.dir)}]};
}

// Drop only the affected nets, then reroute their remaining pins. This preserves manually
// arranged symbols, notes, labels and wire bends elsewhere on the sheet.
function disconnect(drawing: SavedSchematic, pins: RequiredPin[], remove = new Set<string>()): SavedSchematic {
  const keys = new Set(pins.map(requiredPinKey));
  const detached = (pin: {symbolId: string; pin: number}) => remove.has(pin.symbolId) || keys.has(requiredPinKey(asPin(pin)));
  const {nets, noConnects} = schematicConnections(drawing);
  const wires = new Set<number>();
  const labels = new Set<number>();
  const redraw: LayoutNet[] = [];
  for (const net of nets) {
    if (!net.pins.some(detached)) continue;
    if (net.names.length > 1) throw new OpError("This net has conflicting labels. Resolve them in the editor first.");
    net.wires.forEach(index => wires.add(index));
    net.labels.forEach(index => labels.add(index));
    const remaining = net.pins.filter(pin => !detached(pin)).map(asPin);
    if (remaining.length >= 2 || remaining.length && net.name) redraw.push({name: net.name, pins: remaining});
  }
  let result: SavedSchematic = {
    ...drawing,
    symbols: drawing.symbols.filter(symbol => !remove.has(symbol.id)),
    wires: drawing.wires.filter((_, i) => !wires.has(i)),
    labels: drawing.labels.filter((_, i) => !labels.has(i)),
    noConnects: drawing.noConnects.filter((_, i) => !remove.has(noConnects[i].pin?.symbolId ?? "")),
  };
  for (const net of redraw) {
    if (net.pins.length === 1 && net.name) {
      result = labelAt(result, net.pins[0], net.name);
      continue;
    }
    const routed = addLayoutNet(result, net);
    if (!routed) throw new OpError("Could not redraw the remaining net. Move overlapping symbols apart first.");
    result = routed;
  }
  const after = schematicConnections(result);
  const free = new Set(after.unconnected.map(pin => requiredPinKey(asPin(pin))));
  for (const mark of after.noConnects) if (mark.pin && !mark.joined) free.add(requiredPinKey(asPin(mark.pin)));
  if (pins.some(pin => !free.has(requiredPinKey(pin)))) throw new OpError("Pins touching directly can't be disconnected. Move the symbols apart first.");
  return result;
}

function renameNet(drawing: SavedSchematic, op: Op<"rename_net">): SavedSchematic {
  if (!!op.pin === !!op.name) throw new OpError("Identify a net by name or pin.");
  const {nets, netOfPin, noConnects} = schematicConnections(drawing);
  const pin = op.pin ? readPins(drawing, [op.pin])[0] : undefined;
  const target = pin ? nets[netOfPin.get(schematicPinKey(pin.componentId, pin.pin)) ?? -1] : nets.find(net => named(net, op.name!));
  if (!target) throw new OpError("There is no such net. Use get_schematic to see the nets.");
  const name = op.newName.replace(/\s+/g, " ");
  if (nets.some(net => net !== target && named(net, name))) throw new OpError(`Another net already uses "${name}". Choose a distinct name.`);
  if (target.names.length > 1) throw new OpError("This net has conflicting labels. Resolve them in the editor first.");
  if (pin && !target.labels.length) {
    if (noConnects.some(mark => mark.pin && requiredPinKey(asPin(mark.pin)) === requiredPinKey(pin))) {
      throw new OpError("This pin is marked unused. Clear it with set_unused and unused: false first.");
    }
    return labelAt(drawing, pin, name);
  }
  const kind = labelKindFor(name);
  const renamed = new Set(target.labels);
  return {...drawing, labels: drawing.labels.map((label, index) => renamed.has(index)
    ? {...label, name, kind, rotation: labelRotationFor(kind, labelDirection(label.kind, label.rotation))}
    : label)};
}

function patch(project: ProjectFile, drawing: SavedSchematic, op: Exclude<SchematicOp, Op<"set_schematic">>): SavedSchematic {
  switch (op.op) {
    case "add_symbol": return addSymbol(project, drawing, op);
    case "update_symbol": {
      const symbol = symbolAtRef(drawing, op.ref);
      if (symbol.locked && op.locked !== false && (op.at || op.rotation !== undefined || op.mirror !== undefined)) {
        throw new OpError(`${symbol.ref} is locked. Include locked: false to unlock it.`);
      }
      const updated = {...symbol, at: op.at ?? symbol.at, rotation: op.rotation ?? symbol.rotation,
        mirror: op.mirror ?? symbol.mirror, locked: op.locked ?? symbol.locked};
      return reshape(drawing, symbol, updated);
    }
    case "remove_symbols":
      return disconnect(drawing, [], new Set(op.refs.map(ref => symbolAtRef(drawing, ref).id)));
    case "connect": return connect(drawing, op);
    case "disconnect": return disconnect(drawing, readPins(drawing, op.pins));
    case "rename_net": return renameNet(drawing, op);
    case "set_unused": {
      const {unconnected} = schematicConnections(drawing);
      const free = new Set(unconnected.map(pin => requiredPinKey(asPin(pin))));
      const marks = [...drawing.noConnects];
      for (const pin of readPins(drawing, op.pins)) {
        const {at} = sheetPin(drawing, pin);
        const index = marks.findIndex(mark => samePoint(mark, at));
        if (op.unused && index < 0) {
          if (!free.has(requiredPinKey(pin))) throw new OpError("A connected pin can't be marked unused. Disconnect it first.");
          marks.push(at);
        } else if (!op.unused && index >= 0) marks.splice(index, 1);
      }
      return {...drawing, noConnects: marks};
    }
    case "set_schematic_text": {
      const texts = drawing.texts.filter(note => !samePoint(note.at, op.at));
      if (op.text.trim()) texts.push({at: op.at, text: op.text.trim()});
      return {...drawing, texts};
    }
    case "auto_layout": {
      const arranged = relayoutSchematic(drawing, checkedLayout(drawing.symbols, op.layout));
      if (arranged === drawing) throw new OpError("Cannot rearrange this drawing safely. Check for unfinished wires, conflicting labels or locked symbols.");
      return arranged;
    }
  }
}

export function editSchematic(project: ProjectFile, op: SchematicOp): string {
  try {
    if (op.op === "set_schematic") return setSchematic(project, op);
    if (!project.schematic) throw new OpError("This project has no schematic. Start with set_schematic or create_circuit.");
    requireInStep(project);
    const before = project.schematic;
    const after = patch(project, before, op);
    save(project, after);
    return `${op.op}: ${plural(after.symbols.length, "symbol")}, ${plural(project.requirements?.nets.length ?? 0, "net")}.`;
  } catch (error) {
    if (error instanceof Error && !(error instanceof OpError)) throw new OpError(error.message);
    throw error;
  }
}
