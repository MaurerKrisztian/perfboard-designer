import { placedEntries, placedPartPlan } from "./part-plans";
import type { ProjectFile, Rotation } from "./project-file";
import { advancedDefinitionFor, type CustomPartSpec } from "../parts/custom-parts";
import type { PinNames } from "../parts/pin-names";
import { partPins } from "./pin-positions";
import { transposedPinNumber } from "../parts/part-geometry";
import { getComponentDefinition } from "../parts/component-definitions";
import { boardPins, computeNets, Net, NetPin, netName, pinId, pinName } from "./nets";

export interface RequiredPin {
  componentId: string;
  pin: number;
}

// What to place for a required part that isn't on the board yet (version 14): the entry it will
// have, less where it goes, its ref and its identity, which the required component holds. An
// imported schematic's netlist (src/integrations) gives one to each part it brings, and the editor
// lists the required parts that have one and aren't on the board as To place. Older readers skip it.
export type RequiredPart =
  | { kind: "standard-component"; definitionId: string; value?: string; color?: string }
  | {
      kind: "advanced-component";
      definitionId: string;
      rotation?: Rotation;
      upright?: true;
      // A pin block's (header pins') size; pins numbered row by row, as placed.
      rows?: number;
      cols?: number;
      value?: string;
      pinDescription?: PinNames;
      custom?: CustomPartSpec;
    }
  | {
      kind: "ic";
      name: string;
      widthPin: number;
      heightPin: number;
      pinDescription: Record<number, string>;
      category?: string;
      datasheet?: string;
    };

export interface RequiredComponent {
  id: string;
  ref: string;
  name: string;
  pins: { pin: number; label?: string }[];
  // What to place for it while it isn't on the board (version 14).
  part?: RequiredPart;
}

export interface RequiredNet {
  id: string;
  // Its name in the schematic it came from ("GND", "VPP/MCLR"), version 14. Absent: it's named
  // after its pins, as the board's nets are.
  name?: string;
  pins: RequiredPin[];
}

export interface CircuitRequirements {
  validate: boolean;
  components: RequiredComponent[];
  nets: RequiredNet[];
  unused: RequiredPin[];
}

export interface RequirementIssue {
  kind:
    | "missing-component"
    // A part from an imported netlist (one with a RequiredPart) that hasn't been placed yet.
    | "unplaced-component"
    | "missing-pin"
    | "missing-connection"
    | "unexpected-connection";
  message: string;
  pins: RequiredPin[];
}

export interface RequirementValidation {
  status: "disabled" | "incomplete" | "mismatch" | "match";
  issues: RequirementIssue[];
  unspecified: RequiredPin[];
  checked: number;
  total: number;
}

type Inventory = Pick<
  ProjectFile,
  "placedIcs" | "placedStandardComponents" | "placedAdvancedComponents"
>;
export const requiredPinKey = (pin: RequiredPin) =>
  `${pin.componentId}:${pin.pin}`;
const entries = (project: Inventory) => [
  ...project.placedIcs,
  ...project.placedStandardComponents,
  ...project.placedAdvancedComponents,
];

export function requiredComponents(project: Inventory): RequiredComponent[] {
  const ids = new Map(
    entries(project).map((part) => [part.ref, part.instanceId ?? part.ref])
  );
  // Mounting hardware belongs only to its physical layout.
  return partPins(project).filter(part => part.pins.length).map((part) => ({
    id: ids.get(part.ref) as string,
    ref: part.ref,
    name: part.part,
    pins: part.pins.map(({ pin, label }) => ({
      pin,
      ...(label ? { label } : {}),
    })),
  }));
}

// Manual circuits need a placement plan on each layout, even before a schematic exists.
export function plannedComponents(project: Inventory): RequiredComponent[] {
  const parts = placedEntries(project);
  return requiredComponents(project).map(component => {
    const entry = parts.get(component.id);
    return entry ? {...component, part: placedPartPlan(entry)} : component;
  });
}

export function includeRequiredComponents(
  requirements: CircuitRequirements,
  project: Inventory
): CircuitRequirements {
  const current = plannedComponents(project);
  const byId = new Map(current.map((part) => [part.id, part]));
  const known = new Set(requirements.components.map((part) => part.id));
  const added = current.filter((part) => !known.has(part.id));
  const components = requirements.components.map((part) => {
    const present = byId.get(part.id);
    if (!present) return part;
    const pins = present.pins.filter(
      (pin) => !part.pins.some((previous) => previous.pin === pin.pin)
    );
    return pins.length ? { ...part, pins: [...part.pins, ...pins] } : part;
  });
  return added.length ||
    components.some((part, index) => part !== requirements.components[index])
    ? { ...requirements, components: [...components, ...added] }
    : requirements;
}

export function createRequirements(
  project: ProjectFile,
  fromBoard = false
): CircuitRequirements {
  const components = plannedComponents(project);
  const byRef = new Map(components.map((part) => [part.ref, part.id]));
  const pins = (net: Net): RequiredPin[] =>
    net.pins.map((pin) => ({
      componentId: byRef.get(pin.ref) as string,
      pin: pin.pin,
    }));
  const actual = fromBoard ? computeNets(project).nets : [];
  return {
    // Checking is on from the start: the only reason to describe an intended circuit is to
    // hold the board to it, and a blank plan reports honestly that nothing is specified yet,
    // which is also how you watch it fill in. It can be turned off and stays off once saved.
    validate: true,
    components,
    nets: actual
      .filter((net) => net.pins.length > 1)
      .map((net, index) => ({ id: `net-${index + 1}`, pins: pins(net) })),
    unused: actual.filter((net) => net.pins.length === 1).flatMap(pins),
  };
}

export function disconnectRequiredPin(
  requirements: CircuitRequirements,
  pin: RequiredPin,
  unused = false
): CircuitRequirements {
  const key = requiredPinKey(pin);
  return {
    ...requirements,
    nets: requirements.nets
      .map((net) => ({
        ...net,
        pins: net.pins.filter((item) => requiredPinKey(item) !== key),
      }))
      .filter((net) => net.pins.length > 1),
    unused: [
      ...requirements.unused.filter((item) => requiredPinKey(item) !== key),
      ...(unused ? [pin] : []),
    ],
  };
}

export function connectRequiredPins(
  requirements: CircuitRequirements,
  first: RequiredPin,
  second: RequiredPin
): CircuitRequirements {
  const wanted = new Set([requiredPinKey(first), requiredPinKey(second)]);
  if (wanted.size < 2) return requirements;
  const joined = requirements.nets.filter((net) =>
    net.pins.some((pin) => wanted.has(requiredPinKey(pin)))
  );
  if (
    joined.length === 1 &&
    [first, second].every((pin) =>
      joined[0].pins.some(
        (item) => requiredPinKey(item) === requiredPinKey(pin)
      )
    )
  )
    return requirements;
  const unique = new Map(
    [...joined.flatMap((net) => net.pins), first, second].map((pin) => [
      requiredPinKey(pin),
      pin,
    ])
  );
  let sequence = 1;
  const ids = new Set(requirements.nets.map((net) => net.id));
  while (ids.has(`net-${sequence}`)) sequence++;
  return {
    ...requirements,
    nets: [
      ...requirements.nets.filter((net) => !joined.includes(net)),
      {
        id: joined[0]?.id ?? `net-${sequence}`,
        ...(joined[0]?.name ? { name: joined[0].name } : {}),
        pins: [...unique.values()],
      },
    ],
    unused: requirements.unused.filter(
      (pin) => !unique.has(requiredPinKey(pin))
    ),
  };
}

// Makes `pins` one required net: the net `netId` when it exists (its pins replaced, its place kept),
// else a new one. A pin already in another net moves here (a net left with one pin goes) and is
// no longer marked unused. Fewer than two pins leave no net, so this also deletes one. Every pin
// must already be in the inventory (includeRequiredComponents).
export function setRequiredNet(
  requirements: CircuitRequirements,
  netId: string | undefined,
  pins: RequiredPin[]
): CircuitRequirements {
  const unique = [
    ...new Map(
      pins.map(({ componentId, pin }) => [
        requiredPinKey({ componentId, pin }),
        { componentId, pin },
      ])
    ).values(),
  ];
  const keys = new Set(unique.map(requiredPinKey));
  const taken = new Set(requirements.nets.map((net) => net.id));
  const editing = netId !== undefined && taken.has(netId);
  let id = editing ? (netId as string) : undefined;
  if (!id) {
    let sequence = 1;
    while (taken.has(`net-${sequence}`)) sequence++;
    id = `net-${sequence}`;
  }
  const name = editing
    ? requirements.nets.find((net) => net.id === netId)?.name
    : undefined;
  const replacement: RequiredNet = { id, ...(name ? { name } : {}), pins: unique };
  const nets: RequiredNet[] = [];
  for (const net of requirements.nets) {
    if (editing && net.id === netId) {
      if (unique.length > 1) nets.push(replacement);
      continue;
    }
    const kept = net.pins.filter((pin) => !keys.has(requiredPinKey(pin)));
    if (kept.length > 1)
      nets.push(kept.length === net.pins.length ? net : { ...net, pins: kept });
  }
  if (!editing && unique.length > 1) nets.push(replacement);
  return {
    ...requirements,
    nets,
    unused: requirements.unused.filter((pin) => !keys.has(requiredPinKey(pin))),
  };
}

// One required net as the board has it: its pins by name (as nets name them, "U1.8 VCC", "D1.K"),
// which of them are on the board, and whether the board joins them all.
export interface RequiredNetReport {
  id: string;
  // Its own (from a schematic), else from its pins' names, as the board's nets are named ("GND");
  // absent when none is named.
  name?: string;
  pins: { pin: RequiredPin; name: string; onBoard: boolean }[];
  // The board joins all its pins.
  wired: boolean;
  // How many pieces its pins on the board are in, each joined by the board: 0 with none on it, 1
  // once the board joins them all (wired, if they're all on it), more while there's wiring to do.
  islands: number;
}

export function requiredNetReports(
  project: ProjectFile,
  actual: Net[] = computeNets(project).nets
): RequiredNetReport[] {
  const ids = new Map(
    entries(project).map((part) => [part.ref, part.instanceId ?? part.ref])
  );
  const netOf = new Map<string, Net>();
  const boardPin = new Map<string, NetPin>();
  for (const net of actual) {
    for (const pin of net.pins) {
      const key = requiredPinKey({
        componentId: ids.get(pin.ref) as string,
        pin: pin.pin,
      });
      netOf.set(key, net);
      boardPin.set(key, pin);
    }
  }
  const required = alignedRequirements(project, actual)?.nets ?? [];
  return required.map((net) => {
    const onBoard = net.pins.flatMap((pin) => boardPin.get(requiredPinKey(pin)) ?? []);
    const pins = net.pins.map((pin) => {
      const found = boardPin.get(requiredPinKey(pin));
      return {
        pin,
        name: found ? pinName(found) : requirementPinName(project, pin),
        onBoard: !!found,
      };
    });
    // The board nets its pins on the board are in.
    const islands = new Set(
      net.pins.flatMap((pin) => netOf.get(requiredPinKey(pin)) ?? [])
    ).size;
    const name = net.name ?? netName(onBoard);
    return {
      id: net.id,
      ...(name ? { name } : {}),
      pins,
      wired: onBoard.length === net.pins.length && islands === 1,
      islands,
    };
  });
}

// The required parts with something to place (a RequiredPart) that aren't on the board, `placed`
// being the identities of the parts that are: the biggest first (the chips the rest gather round),
// then by ref, R1 before R2 before R10.
export function partsToPlace(
  requirements: CircuitRequirements | undefined,
  placed: ReadonlySet<string>
): RequiredComponent[] {
  return (requirements?.components ?? [])
    .filter((part) => part.part && !placed.has(part.id))
    .sort(
      (a, b) =>
        b.pins.length - a.pins.length ||
        a.ref.localeCompare(b.ref, undefined, { numeric: true })
    );
}

// The identities of a project's placed parts, as requirements know them.
export function placedIds(project: ProjectFile): Set<string> {
  return new Set(entries(project).map((part) => part.instanceId ?? part.ref));
}

// The required pin block `id` (header pins) turned before it's placed: its plan's rows and columns
// swapped, and its required pins numbered as the turned block numbers them (row by row, so a block
// more than one pin wide both ways numbers its pins anew), as the editor turns a placed block.
export function transposePlannedBlock(
  requirements: CircuitRequirements,
  id: string
): CircuitRequirements {
  const component = requirements.components.find((part) => part.id === id);
  const plan = component?.part;
  if (plan?.kind !== "advanced-component" || !plan.rows || !plan.cols)
    return requirements;
  const { rows, cols } = plan;
  const turn = (pin: RequiredPin): RequiredPin =>
    pin.componentId === id
      ? { ...pin, pin: transposedPinNumber(pin.pin, rows, cols) }
      : pin;
  return {
    ...requirements,
    components: requirements.components.map((part) =>
      part.id === id
        ? {
            ...part,
            part: { ...plan, rows: cols, cols: rows },
            pins: part.pins
              .map((pin) => ({ ...pin, pin: transposedPinNumber(pin.pin, rows, cols) }))
              .sort((a, b) => a.pin - b.pin),
          }
        : part
    ),
    nets: requirements.nets.map((net) => ({ ...net, pins: net.pins.map(turn) })),
    unused: requirements.unused.map(turn),
  };
}

export function forgetRequiredComponent(
  requirements: CircuitRequirements,
  id: string
): CircuitRequirements {
  return {
    ...requirements,
    components: requirements.components.filter((part) => part.id !== id),
    nets: requirements.nets
      .map((net) => ({
        ...net,
        pins: net.pins.filter((pin) => pin.componentId !== id),
      }))
      .filter((net) => net.pins.length > 1),
    unused: requirements.unused.filter((pin) => pin.componentId !== id),
  };
}

// Each board pin's name as nets give it ("D1.K", "U1.8"), by requiredPinKey, worked out once per
// project file.
const boardPinNames = new WeakMap<ProjectFile, Map<string, string>>();

function pinNamesOf(project: ProjectFile): Map<string, string> {
  let names = boardPinNames.get(project);
  if (!names) {
    const ids = new Map(
      entries(project).map((part) => [part.ref, part.instanceId ?? part.ref])
    );
    names = new Map(
      boardPins(project).map((pin) => [
        requiredPinKey({ componentId: ids.get(pin.ref) as string, pin: pin.pin }),
        pinId(pin),
      ])
    );
    boardPinNames.set(project, names);
  }
  return names;
}

// A required pin as nets name it ("D1.K", "U1.8"); a part not on the board (gone, or still to
// place) by the ref it has there and the pin as it would be named on the board: a two-lead part's
// lead by its label ("C1.+"), any other pin by its number with its name ("U1.8 VCC").
export function requirementPinName(
  project: ProjectFile,
  pin: RequiredPin
): string {
  const onBoard = pinNamesOf(project).get(requiredPinKey(pin));
  if (onBoard) return onBoard;
  const remembered = project.requirements?.components.find(
    (part) => part.id === pin.componentId
  );
  const ref = remembered?.ref ?? pin.componentId;
  const label = remembered?.pins.find((item) => item.pin === pin.pin)?.label;
  if (!label) return `${ref}.${pin.pin}`;
  const twoLead =
    remembered?.part?.kind === "standard-component" ||
    (!remembered?.part && !!getComponentDefinition(remembered?.name ?? ""));
  return twoLead ? `${ref}.${label}` : `${ref}.${pin.pin} ${label}`;
}

export function requirementNets(project: ProjectFile): Net[] {
  const ids = new Map(
    entries(project).map((part) => [part.ref, part.instanceId ?? part.ref])
  );
  const available = new Map<string, NetPin>();
  for (const part of partPins(project)) {
    for (const pin of part.pins) {
      available.set(
        requiredPinKey({
          componentId: ids.get(part.ref) as string,
          pin: pin.pin,
        }),
        { ...pin, ref: part.ref, kind: part.kind }
      );
    }
  }
  const used = new Set<string>();
  const nets: Net[] = [];
  for (const required of project.requirements?.nets ?? []) {
    const pins = required.pins.flatMap((pin) => {
      const key = requiredPinKey(pin);
      const actual = available.get(key);
      if (!actual || used.has(key)) return [];
      used.add(key);
      return [actual];
    });
    if (pins.length) nets.push({ pins, wires: [], holes: [] });
  }
  for (const [key, pin] of available) {
    if (!used.has(key)) nets.push({ pins: [pin], wires: [], holes: [] });
  }
  return nets;
}

// A part whose two leads are alike (a resistor, a ceramic capacitor: two pins, neither named) goes
// in either way round, so a required net may name the lead the board uses for the other one. Each
// such part on the board is taken the way round the board has it: its two pins swapped in the
// requirements the checks compare against, where the board's wiring matches them better that way
// (or, wired neither way, where its leads lie nearer the pins they're to join). The requirements
// as saved are left as they are; undefined when there are none.
export function alignedRequirements(
  project: ProjectFile,
  actual: Net[]
): CircuitRequirements | undefined {
  const requirements = project.requirements;
  if (!requirements) return undefined;
  const turned = turnedParts(project, actual);
  if (!turned.size) return requirements;
  const turn = (pin: RequiredPin): RequiredPin => {
    const pair = turned.get(pin.componentId);
    if (!pair) return pin;
    return { ...pin, pin: pin.pin === pair[0] ? pair[1] : pin.pin === pair[1] ? pair[0] : pin.pin };
  };
  return {
    ...requirements,
    nets: requirements.nets.map((net) => ({ ...net, pins: net.pins.map(turn) })),
    unused: requirements.unused.map(turn),
  };
}

// The parts alignedRequirements() takes the other way round from their requirements (and so from
// a schematic's symbols), by identity, each with its two pins: on the board, pin 1 is where the
// requirements' pin 2 goes. Which way round a part is shows in what its leads are joined to, but
// those pins may be of parts that are turned too (two resistors side by side, a row of them end to
// end). So the parts are settled one after another, each against the ones settled already, starting
// from the parts that go in one way only; where none of those is in reach, one part is tried both
// ways round, its neighbours after it, and the way that fits better is kept (as saved, if they're as
// good). `fixedConnectors` holds a connector's two pins to their numbers, as people plug things in
// by them (what an agent lists by pin, mcp/src/expected-nets.ts).
export function turnedParts(
  project: ProjectFile,
  actual: Net[],
  { fixedConnectors = false } = {}
): Map<string, [number, number]> {
  const turned = new Map<string, [number, number]>();
  const requirements = project.requirements;
  if (!requirements) return turned;
  const ids = new Map(
    entries(project).map((part) => [part.ref, part.instanceId ?? part.ref])
  );
  const keyOf = (pin: { ref: string; pin: number }) =>
    requiredPinKey({ componentId: ids.get(pin.ref) as string, pin: pin.pin });
  const boardNet = new Map<string, number>();
  actual.forEach((net, index) => {
    for (const pin of net.pins) boardNet.set(keyOf(pin), index);
  });
  const requiredNet = new Map<string, RequiredNet>();
  for (const net of requirements.nets)
    for (const pin of net.pins) requiredNet.set(requiredPinKey(pin), net);
  const connectors = new Set(
    project.placedAdvancedComponents
      .filter((part) => advancedDefinitionFor(part)?.connector)
      .map((part) => part.ref)
  );
  const parts = partPins(project);
  const holes = new Map<string, [number, number]>();
  for (const part of parts)
    for (const pin of part.pins)
      holes.set(keyOf({ ref: part.ref, pin: pin.pin }), pin.at);

  // The parts that could go in either way round, and which way each is settled as (true: turned).
  interface TwoLead {
    id: string;
    pins: [number, number];
    keys: [string, string];
    nets: [RequiredNet | undefined, RequiredNet | undefined];
    connector: boolean;
  }
  type Ways = Map<TwoLead, boolean>;
  const twoLead: TwoLead[] = [];
  const partOfPin = new Map<string, TwoLead>();
  for (const part of parts) {
    if (part.pins.length !== 2 || part.pins.some((pin) => pin.label)) continue;
    const connector = connectors.has(part.ref);
    if (connector && fixedConnectors) continue;
    const pins: [number, number] = [part.pins[0].pin, part.pins[1].pin];
    const [a, b] = pins.map((pin) => keyOf({ ref: part.ref, pin }));
    const nets: TwoLead["nets"] = [requiredNet.get(a), requiredNet.get(b)];
    if (nets[0] === nets[1]) continue;
    const id = ids.get(part.ref) as string;
    const lead: TwoLead = { id, pins, keys: [a, b], nets, connector };
    twoLead.push(lead);
    partOfPin.set(a, lead).set(b, lead);
  }
  const otherKey = (part: TwoLead, key: string) =>
    key === part.keys[0] ? part.keys[1] : part.keys[0];
  // The required net a board pin is on, its part being the way round it's settled as.
  const netAt = (key: string, ways: Ways) => {
    const part = partOfPin.get(key);
    return requiredNet.get(part && ways.get(part) ? otherKey(part, key) : key);
  };
  // What the board joins to each lead: the pins of other parts.
  const joined = new Map<string, string[]>();
  for (const part of twoLead)
    for (const key of part.keys)
      joined.set(
        key,
        (actual[boardNet.get(key) ?? -1]?.pins ?? [])
          .map(keyOf)
          .filter((other) => !part.keys.includes(other))
      );
  // How well a lead on `net` fits what the board joins it to that's settled: 1 for a pin of its net,
  // less 1 for a pin that isn't.
  const fit = (key: string, net: RequiredNet | undefined, ways: Ways) => {
    let right = 0;
    let wrong = 0;
    for (const other of joined.get(key) ?? []) {
      const part = partOfPin.get(other);
      if (part && !ways.has(part)) continue;
      if (net && netAt(other, ways) === net) right = 1;
      else wrong = 1;
    }
    return right - wrong;
  };
  const fitAs = (part: TwoLead, swap: boolean, ways: Ways) =>
    fit(part.keys[0], part.nets[swap ? 1 : 0], ways) +
    fit(part.keys[1], part.nets[swap ? 0 : 1], ways);
  // Settles every part that settled ones tell the way round of, the surest first.
  const settleFrom = (ways: Ways) => {
    for (;;) {
      const leans = twoLead
        .filter((part) => !ways.has(part))
        .map((part) => ({ part, by: fitAs(part, true, ways) - fitAs(part, false, ways) }))
        .filter(({ by }) => by !== 0);
      if (!leans.length) return ways;
      const surest = Math.max(...leans.map(({ by }) => Math.abs(by)));
      for (const { part, by } of leans)
        if (Math.abs(by) === surest) ways.set(part, by > 0);
    }
  };
  // Whether a lead is joined to a part that's on either of its part's nets, whichever way round.
  const isWired = (part: TwoLead, key: string) =>
    (joined.get(key) ?? []).some((other) => {
      const its = partOfPin.get(other);
      const nets = its ? its.nets : [requiredNet.get(other)];
      return nets.some((net) => net && part.nets.includes(net));
    });
  let ways = settleFrom(new Map());
  for (;;) {
    // Nothing settled tells for the rest of the parts wired to one they're to join: a connector
    // first, as it's the likelier to be as saved.
    const wired = twoLead.filter(
      (part) => !ways.has(part) && part.keys.some((key) => isWired(part, key))
    );
    const first = wired.find((part) => part.connector) ?? wired[0];
    if (!first) break;
    const [asSaved, asTurned] = [false, true].map((swap) =>
      settleFrom(new Map(ways).set(first, swap))
    );
    const total = (tried: Ways) =>
      [...tried].reduce((sum, [part, swap]) => sum + fitAs(part, swap, tried), 0);
    ways = total(asTurned) > total(asSaved) ? asTurned : asSaved;
  }
  for (const [part, swap] of ways) if (swap) turned.set(part.id, part.pins);

  // The rest aren't wired to any: whichever way their leads lie nearer the pins they're to join.
  const reach = (part: TwoLead, key: string, net: RequiredNet | undefined) => {
    const from = holes.get(key);
    const to = (net?.pins ?? [])
      .map(requiredPinKey)
      .filter((other) => !part.keys.includes(other))
      .map((other) => {
        const its = partOfPin.get(other);
        return holes.get(its && ways.get(its) ? otherKey(its, other) : other);
      })
      .filter((hole): hole is [number, number] => !!hole);
    if (!from || !to.length) return 0;
    return Math.min(
      ...to.map((hole) => Math.hypot(hole[0] - from[0], hole[1] - from[1]))
    );
  };
  for (const part of twoLead) {
    if (ways.has(part)) continue;
    const { keys: [a, b], nets: [netA, netB] } = part;
    if (
      reach(part, a, netB) + reach(part, b, netA) <
      reach(part, a, netA) + reach(part, b, netB)
    )
      turned.set(part.id, part.pins);
  }
  return turned;
}

export function validateRequirements(
  project: ProjectFile,
  actual?: Net[]
): RequirementValidation {
  if (!project.requirements?.validate)
    return {
      status: "disabled",
      issues: [],
      unspecified: [],
      checked: 0,
      total: 0,
    };
  actual ??= computeNets(project).nets;
  const requirements = alignedRequirements(project, actual) as CircuitRequirements;
  const components = requiredComponents(project);
  const byId = new Map(components.map((part) => [part.id, part]));
  const byRef = new Map(components.map((part) => [part.ref, part.id]));
  const identity = (pin: NetPin): RequiredPin => ({
    componentId: byRef.get(pin.ref) as string,
    pin: pin.pin,
  });
  const netOf = new Map(
    actual.flatMap((net) =>
      net.pins.map((pin) => [requiredPinKey(identity(pin)), net] as const)
    )
  );
  const issues: RequirementIssue[] = [];
  const named = (pins: RequiredPin[]) =>
    pins.map((pin) => requirementPinName(project, pin)).join(", ");
  for (const expected of requirements.components) {
    const current = byId.get(expected.id);
    if (!current) {
      const pins = expected.pins.map((pin) => ({
        componentId: expected.id,
        pin: pin.pin,
      }));
      issues.push(
        expected.part
          ? {
              kind: "unplaced-component",
              message: `Not placed yet: ${expected.ref} (${expected.name}) is required but not on the board yet.`,
              pins,
            }
          : {
              kind: "missing-component",
              message: `Missing component: ${expected.ref} (${expected.name}) is required but no longer on the board.`,
              pins,
            }
      );
    } else {
      const missing = expected.pins
        .filter((pin) => !current.pins.some((item) => item.pin === pin.pin))
        .map((pin) => ({ componentId: expected.id, pin: pin.pin }));
      if (missing.length)
        issues.push({
          kind: "missing-pin",
          message: `Missing terminals: ${named(missing)}.`,
          pins: missing,
        });
    }
  }
  const groupOf = new Map<string, string>();
  for (const net of requirements.nets) {
    for (const pin of net.pins) groupOf.set(requiredPinKey(pin), net.id);
    const groups = new Set(
      net.pins.map((pin) => netOf.get(requiredPinKey(pin))).filter(Boolean)
    );
    if (groups.size > 1)
      issues.push({
        kind: "missing-connection",
        message: `Missing connection: ${named(
          net.pins
        )} should be one net, but the board separates them into ${
          groups.size
        } groups.`,
        pins: net.pins,
      });
  }
  const unused = new Set(requirements.unused.map(requiredPinKey));
  for (const pin of requirements.unused)
    groupOf.set(requiredPinKey(pin), `unused:${requiredPinKey(pin)}`);
  for (const net of actual) {
    if (net.pins.length < 2) continue;
    const pins = net.pins.map(identity);
    const groups = new Set(
      pins.map((pin) => groupOf.get(requiredPinKey(pin))).filter(Boolean)
    );
    const hasUnused = pins.some((pin) => unused.has(requiredPinKey(pin)));
    if (groups.size > 1 || hasUnused)
      issues.push({
        kind: "unexpected-connection",
        message: hasUnused
          ? `Unexpected connection: ${named(
              pins
            )} includes a terminal marked unused.`
          : `Unexpected connection: ${named(
              pins
            )} joins separate required nets.`,
        pins,
      });
  }
  const all = components.flatMap((part) =>
    part.pins.map((pin) => ({ componentId: part.id, pin: pin.pin }))
  );
  const unspecified = all.filter((pin) => !groupOf.has(requiredPinKey(pin)));
  return {
    status: issues.length
      ? "mismatch"
      : unspecified.length || !all.length
      ? "incomplete"
      : "match",
    issues,
    unspecified,
    checked: all.length - unspecified.length,
    total: all.length,
  };
}

// `readPart` reads a component's RequiredPart (read-project-file.ts has the readers of the entries
// it holds); one it can't read is dropped, leaving the part required with nothing to place.
export function readRequirements(
  value: unknown,
  readPart?: (value: unknown) => RequiredPart | undefined
): CircuitRequirements | undefined {
  if (value === undefined) return;
  const invalid = () => {
    throw new Error(
      "The requirements are malformed. They were not discarded; fix their components, pin assignments or nets before importing."
    );
  };
  const object = (entry: unknown): Record<string, unknown> => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry))
      return invalid();
    return entry as Record<string, unknown>;
  };
  const list = (entry: unknown): unknown[] => {
    if (!Array.isArray(entry) || entry.length > 20000) return invalid();
    return entry;
  };
  const id = (entry: unknown): string => {
    if (
      typeof entry !== "string" ||
      !/^[\w-]{1,100}$/.test(entry) ||
      ["__proto__", "constructor", "prototype"].includes(entry)
    )
      return invalid();
    return entry;
  };
  const text = (entry: unknown): string => {
    if (typeof entry !== "string" || !entry.trim() || entry.length > 200)
      return invalid();
    return entry;
  };
  const number = (entry: unknown): number => {
    if (
      typeof entry !== "number" ||
      !Number.isInteger(entry) ||
      entry < 1 ||
      entry > 20000
    )
      return invalid();
    return entry;
  };
  const raw = object(value);
  if (typeof raw.validate !== "boolean") return invalid();
  const componentIds = new Set<string>();
  const terminals = new Set<string>();
  const components = list(raw.components).map((entry) => {
    const part = object(entry);
    const componentId = id(part.id);
    if (componentIds.has(componentId)) return invalid();
    componentIds.add(componentId);
    const pins = list(part.pins).map((entry) => {
      const pin = object(entry);
      const pinNumber = number(pin.pin);
      const key = requiredPinKey({ componentId, pin: pinNumber });
      if (terminals.has(key) || terminals.size >= 20000) return invalid();
      terminals.add(key);
      return {
        pin: pinNumber,
        ...(pin.label === undefined || pin.label === ""
          ? {}
          : { label: text(pin.label) }),
      };
    });
    if (!pins.length) return invalid();
    const plan = part.part === undefined ? undefined : readPart?.(part.part);
    return {
      id: componentId,
      ref: text(part.ref),
      name: text(part.name),
      pins,
      ...(plan ? { part: plan } : {}),
    };
  });
  const assigned = new Set<string>();
  const readPin = (entry: unknown): RequiredPin => {
    const raw = object(entry);
    const pin = { componentId: id(raw.componentId), pin: number(raw.pin) };
    const key = requiredPinKey(pin);
    if (!terminals.has(key) || assigned.has(key)) return invalid();
    assigned.add(key);
    return pin;
  };
  const netIds = new Set<string>();
  const nets = list(raw.nets).map((entry) => {
    const net = object(entry);
    const netId = id(net.id);
    if (netIds.has(netId)) return invalid();
    netIds.add(netId);
    const pins = list(net.pins).map(readPin);
    if (pins.length < 2) return invalid();
    // A name is a label only: one that isn't plain text of a sensible length is dropped.
    const name =
      typeof net.name === "string" && net.name.trim() && net.name.length <= 100
        ? net.name.trim()
        : undefined;
    return { id: netId, ...(name ? { name } : {}), pins };
  });
  const unused = list(raw.unused).map(readPin);
  // A `schematic` here is a layout from older editors with a schematic view; it is ignored.
  return {
    validate: raw.validate,
    components,
    nets,
    unused,
  };
}
