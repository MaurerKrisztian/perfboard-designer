import type {ProjectFile} from "../../../project-file/project-file";
import {simulationNetlist, type SimNetlist, type SimulationSettings, type SimulationSource, type SimSupply} from "../../../simulation";

export interface Snapshot {
  project: ProjectFile;
  source: SimulationSource;
  settings: SimulationSettings;
}

export type Pin = [string, number];
export interface Route {
  input: Pin;
  returnPin: Pin;
  output: Pin;
  reference: Pin;
}

export interface Connection {
  net: number;
  pin: Pin;
  label: string;
  short: string;
}

const isJack = (id?: string) => /^(audio|phone|rca)-jack/.test(id ?? "");

export function connections({parts, nets}: Pick<SimNetlist, "parts" | "nets">): Connection[] {
  return nets.flatMap(({name, pins}, net): Connection[] => {
    if (!pins.length) return [];
    let jack: string | undefined;
    const labels = pins.map(([p, k]) => {
      const part = parts[p], {pin, label, mark} = part.pins[k];
      const contact = label || mark;
      if (isJack(part.definitionId) && /^(T|TIP|R|RNG)$/.test(mark ?? "")) {
        jack ??= part.ref + (mark?.startsWith("R") ? " ring" : " tip");
      }
      return `${part.ref}.${pin}${contact && contact !== String(pin) ? " " + contact : ""}`;
    });
    const [p, k] = pins[0];
    const listed = labels.slice(0, 4).join(", ") + (labels.length > 4 ? ` +${labels.length - 4}` : "");
    return [{net, pin: [parts[p].id, parts[p].pins[k].pin], label: name ? `${name} · ${listed}` : listed,
      short: jack || name || labels[0]}];
  });
}

// Use the tip and sleeve on audio jacks, including switched mono and stereo sockets.
// Keep both sides of each connection selectable for floating and bridged outputs.
export function defaultRoute({parts, nets, ground, supplies}: Pick<SimNetlist, "parts" | "nets"> & {ground?: number; supplies?: SimSupply[]}) {
  const available = nets.flatMap((net, i) => net.pins.length ? [i] : []);
  const named = (pattern: RegExp) => available.find(i => pattern.test(nets[i].name ?? ""));
  const jacks = parts.filter(p => isJack(p.definitionId))
    .sort((a, b) => a.ref.localeCompare(b.ref, "en", {numeric: true}));
  const contact = (index: number, pattern: RegExp) => jacks[index]?.pins.find(pin => pattern.test(pin.mark ?? ""))?.net;
  const speaker = parts.find(p => p.definitionId?.startsWith("speaker-"));
  const common = ground ?? available.find(i => nets[i].rail?.level === "ground") ?? named(/^(gnd|0v)$/i);
  const signal = supplies?.find(s => s.wave && s.on);
  const inlet = signal?.plus.net ?? named(/^(in|input|audio.in|vin)$/i) ?? contact(0, /^(T|TIP)$/);
  const input = inlet ?? available.find(i => i !== common && !nets[i].rail) ?? available[0];
  const jack = jacks.findIndex((_, i) => contact(i, /^(T|TIP)$/) === input);
  const returnPin = signal?.minus.net ?? contact(jack, /^(S|SLV)$/) ?? common ?? available.find(i => i !== input) ?? input;
  const outlet = speaker?.pins[0]?.net ?? named(/^(out|output|vout|spk)$/i) ?? contact(jack === 0 ? 1 : 0, /^(T|TIP)$/);
  const output = outlet ?? available.find(i => i !== input && i !== returnPin && !nets[i].rail) ?? input;
  const outJack = jacks.findIndex((_, i) => contact(i, /^(T|TIP)$/) === output);
  const reference = speaker?.pins[1]?.net ?? contact(outJack, /^(S|SLV)$/) ?? common ?? returnPin;
  // Keep the selectors in sight when the best we can do is suggest a starting point.
  const route = {input, returnPin, output, reference};
  const review = inlet === undefined || outlet === undefined || jacks.length > 2 || input === output
    || input === returnPin || output === reference || (!signal && jack < 0 && common === undefined)
    || Object.values(route).some(net => !nets[net] || nets[net].pins.length < 2);
  return {route, review};
}

export function netAt({parts}: Pick<SimNetlist, "parts">, [id, pin]: Pin): number {
  const net = parts.find(part => part.id === id)?.pins.find(item => item.pin === pin)?.net;
  if (net === undefined) throw new Error("A selected pin is missing. Reopen Audio processing to refresh the circuit.");
  return net;
}

// Replace a test tone already at the input, without renumbering bench supplies.
// A generator with zero modulation gives us the simulator's 50 Ω source. Its
// centre voltage is set from each sample. No recording goes into project data.
export function patchInput({project, source, settings}: Snapshot, route: Route) {
  const list = simulationNetlist(project, source);
  const input = netAt(list, route.input), minus = netAt(list, route.returnPin);
  const output = netAt(list, route.output);
  if (input === minus || output === netAt(list, route.reference)) {
    throw new Error("Each pair needs two different nets.");
  }
  const added = [...(settings.added ?? [])];
  const supplies = {...settings.supplies};
  const controls = {...settings.controls};
  for (const part of list.parts) {
    if (part.definitionId?.startsWith("phone-jack-") && part.pins.some(pin =>
      (pin.mark === "T" || pin.mark === "R") && (pin.net === input || pin.net === output))) {
      controls[part.id] = {...controls[part.id], plug: 1};
    }
  }
  const index = added.length;
  added.forEach((supply, i) => {
    if (supply.wave && list.parts.some(p => p.id === supply.plus[0] &&
      p.pins.some(pin => pin.pin === supply.plus[1] && pin.net === input))) {
      supplies[`added:${i}`] = {on: false};
    }
  });
  const id = `added:${index}`;
  supplies[id] = {on: true, volts: 0};
  added.push({plus: route.input, minus: route.returnPin, volts: 0, wave: {shape: "sine", hertz: 1, volts: 0}});
  return {settings: {...settings, supplies, controls, added}, id};
}
