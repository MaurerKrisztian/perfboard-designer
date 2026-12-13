import type {CircuitRequirements, RequiredNet, RequiredPin} from "../requirements";
import {requiredPinKey} from "../requirements";
import {requiredPartName, requiredPartPins} from "../part-plans";
import {SavedSchematic} from "./schematic-file";
import {schematicConnections, SchematicConnections} from "./schematic-nets";

// A schematic's connections as the board's requirements (requirements.ts): while a project has a
// schematic, these are its requirements, so the board is checked against what's drawn, its parts
// wait in To place until they're on the board, and the ratsnest and the autorouter wire it.
// - Each symbol is a required component, its part what to place for it, so it's in To place while
//   the board doesn't have it (and goes back there if it's taken off).
// - Each of the schematic's nets joining two or more pins is a required net, with its labels'
//   name when it has one.
// - Each pin marked not connected (and joined to nothing) is required unused.
// Pins the schematic leaves unconnected without a mark are left unchecked, as requirements leave
// any pin they don't name: a part plugged into a header on the board, say, isn't wrong to join it.
// Parts on the board that aren't in the schematic aren't required either.

export function schematicRequirements(
  schematic: SavedSchematic,
  validate = true,
  connections: SchematicConnections = schematicConnections(schematic),
): CircuitRequirements {
  const components = schematic.symbols.map(symbol => ({
    id: symbol.id,
    ref: symbol.ref,
    name: requiredPartName(symbol.part).slice(0, 200),
    pins: requiredPartPins(symbol.part).map(({pin, label}) => ({pin, ...(label ? {label: label.slice(0, 200)} : {})})),
    part: symbol.part,
  })).filter(component => component.pins.length);
  const known = new Set(components.flatMap(component => component.pins.map(pin => requiredPinKey({componentId: component.id, pin: pin.pin}))));

  const assigned = new Set<string>();
  const nets: RequiredNet[] = [];
  for (const net of connections.nets) {
    const pins: RequiredPin[] = [];
    for (const pin of net.pins) {
      const required = {componentId: pin.symbolId, pin: pin.pin};
      const key = requiredPinKey(required);
      if (!known.has(key) || assigned.has(key)) continue;
      assigned.add(key);
      pins.push(required);
    }
    if (pins.length < 2) {
      for (const pin of pins) assigned.delete(requiredPinKey(pin));
      continue;
    }
    const name = net.name?.slice(0, 100);
    nets.push({id: `net-${nets.length + 1}`, ...(name ? {name} : {}), pins});
  }
  const unused: RequiredPin[] = [];
  for (const mark of connections.noConnects) {
    if (!mark.pin || mark.joined) continue;
    const pin = {componentId: mark.pin.symbolId, pin: mark.pin.pin};
    const key = requiredPinKey(pin);
    if (!known.has(key) || assigned.has(key)) continue;
    assigned.add(key);
    unused.push(pin);
  }
  return {validate, components, nets, unused};
}

// Whether two sets of requirements ask for the same connections: the same parts with the same
// pins, the same nets (by their pins and names, in any order) and the same pins unused. Refs,
// parts' names and values aside, which follow the board's parts.
export function sameConnections(a: CircuitRequirements | undefined, b: CircuitRequirements | undefined): boolean {
  if (!a || !b) return a === b;
  const parts = (r: CircuitRequirements) => r.components.map(c => `${c.id}:${c.pins.map(p => p.pin).sort((x, y) => x - y).join(",")}`).sort().join("|");
  const nets = (r: CircuitRequirements) => r.nets.map(net => `${(net.name ?? "").toUpperCase()}=${net.pins.map(requiredPinKey).sort().join(",")}`).sort().join("|");
  const unused = (r: CircuitRequirements) => r.unused.map(requiredPinKey).sort().join(",");
  return parts(a) === parts(b) && nets(a) === nets(b) && unused(a) === unused(b);
}
