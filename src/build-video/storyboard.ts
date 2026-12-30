import {schematicBounds} from "../board-render";
import {type BuildItem, type BuildStep, buildSteps} from "../project-file/build-order";
import {panelCuts} from "../project-file/panels";
import {hasLayoutItems} from "../project-file/layouts";
import type {ProjectFile} from "../project-file/project-file";
import {DEFAULT_VIDEO_OPTIONS, type VideoLength, type VideoOptions} from "./options";

// What happens when in a build video, worked out from a project file alone: the bare board with its
// name, everything going on in the build guide's order (src/project-file/build-order.ts), the power
// coming on, and the card at the end. Times are in seconds from the start. How any of it looks is the
// film's (film.ts) and the titles' (titles.ts).

/** One thing going on the board: a part, a chip into its socket, a wire run, a strip cut. */
export interface Arrival {
  item: Exclude<BuildItem, {kind: "test"}>;
  // From when it's seen, and when it's in place.
  from: number;
  lands: number;
}

/** What's written while a step's things go on. */
export interface Caption {
  from: number;
  to: number;
  title: string;
  step: number;
}

/** The side of the board that's seen, from a time on. The camera takes TURN to get there. */
export interface Look {
  at: number;
  side: "top" | "copper";
}

export interface Storyboard {
  arrivals: Arrival[];
  captions: Caption[];
  steps: number;
  looks: Look[];
  // When the last thing is on the board.
  built: number;
  // When the power comes on, or the finished board is shown, without any.
  on: number;
  // When the end card comes, or without one it begins to end, and when it's all over.
  card: number;
  seconds: number;
}

/** How long the camera takes to go under the board, or back over it. */
export const TURN = 1.2;
// How long the building takes: so much, and more with each thing there is, but never so long that nobody
// sees the end. Things then go on faster, several on their way at once.
const BUILDING = {least: 5.2, most: 14.5, base: 4.2, each: 0.32};
// A caption is read in no less than this.
const LEAST_READ = 0.9;
// From the last thing on the board to the power coming on.
const PAUSE = 0.7;

interface Pace {
  // The bare board, before anything goes on it.
  opening: number;
  // Beside BUILDING, and how long each thing is on its way beside TRAVELS.
  building: number;
  travels: number;
  // A step is on for at least so long, for its caption to be read. So that a build order with dozens of them
  // doesn't go on for ever, all together take no longer than `most`: some go by without a caption then.
  step: number;
  most: number;
  // How long the circuit runs before the end card, and without one, how long the finished board shows.
  running: number;
  shown: number;
  card: number;
}

// How long it takes to end without a card.
const ENDING = 0.6;

// About 15 s, 15 to 30, and up to 45.
const PACES: Record<VideoLength, Pace> = {
  short: {opening: 1.1, building: 0.5, travels: 0.85, step: 0.6, most: 8, running: 3.2, shown: 1.8, card: 2.2},
  normal: {opening: 1.4, building: 1, travels: 1, step: 1, most: 16, running: 5, shown: 2.6, card: 3},
  long: {opening: 1.8, building: 1.6, travels: 1.2, step: 1.5, most: 25, running: 9, shown: 4, card: 3.4},
};
// The camera goes under the board this often at most: a build order of its own may change sides at
// every step, which nobody could follow.
const MOST_DIVES = 2;

// How much of the building's time each thing takes, beside a part.
const SHARES: Record<Arrival["item"]["kind"], number> = {part: 1, chip: 1.6, wire: 0.85, cut: 0.6};
// What a step takes beside its things.
const STEP_SHARE = 0.8;
// How long each is on its way.
const TRAVELS: Record<Arrival["item"]["kind"], number> = {part: 0.62, chip: 0.8, wire: 0.75, cut: 0.42};

/** Whether there's anything on the board to film. */
export const canFilm = (project: ProjectFile) => hasLayoutItems({...project, pads: []}) || panelCuts(project.board).length > 0;

export const hasVideoSchematic = (project: ProjectFile) => !!(project.schematic && schematicBounds(project.schematic));

// Keep the board's clock independent of the inserted sheet, including when simulation falls back.
export function videoTiming(project: ProjectFile, options: VideoOptions, plan: Storyboard) {
  const duration = (options.schematic === "intro" || options.schematic === "outro") && hasVideoSchematic(project) ? 3 : 0;
  const intro = options.schematic === "intro" ? duration : 0;
  const start = intro ? 0 : options.text === "none" ? plan.seconds : plan.card;
  return {start, duration, intro, seconds: plan.seconds + duration};
}

interface Scene {
  title: string;
  items: Arrival["item"][];
  side: Look["side"];
}

function titleOf(step: BuildStep, items: Arrival["item"][]): string {
  const chips = items.filter((item): item is Extract<BuildItem, {kind: "chip"}> => item.kind === "chip");
  if (step.ownTitle || chips.length < items.length) return step.title;
  const what = chips.some(({into, removable}) => into || removable) ? chips.every(({into, removable}) => into || removable) ? "module" : "part" : "chip";
  return `Plug in the ${what}${chips.length > 1 ? "s" : ""}`;
}

// The steps with something to see in them, and the side each is seen from.
function scenesOf(project: ProjectFile): Scene[] {
  const scenes = buildSteps(project).flatMap((step): Scene[] => {
    const items = step.items.filter((item): item is Arrival["item"] => item.kind !== "test");
    return items.length ? [{title: titleOf(step, items), items, side: step.copperSide ? "copper" : "top"}] : [];
  });
  for (;;) {
    const dives: Scene[][] = [];
    scenes.forEach((scene, i) => {
      if (scene.side !== "copper") return;
      if (scenes[i - 1]?.side === "copper") dives[dives.length - 1].push(scene);
      else dives.push([scene]);
    });
    if (dives.length <= MOST_DIVES) return scenes;
    // The one with the least in it is seen from above.
    const count = (dive: Scene[]) => dive.reduce((sum, {items}) => sum + items.length, 0);
    for (const scene of dives.reduce((least, dive) => count(dive) < count(least) ? dive : least)) scene.side = "top";
  }
}

/** The video's plan. `runs`: whether its circuit does, which changes nothing before `on`. */
export function storyboard(project: ProjectFile, runs = true, {length, text}: Pick<VideoOptions, "length" | "text"> = DEFAULT_VIDEO_OPTIONS): Storyboard {
  const pace = PACES[length];
  const scenes = scenesOf(project);
  const things = scenes.reduce((sum, {items}) => sum + items.length, 0);
  const shares = (scene: Scene) => STEP_SHARE + scene.items.reduce((sum, {kind}) => sum + SHARES[kind], 0);
  const building = pace.building * Math.min(BUILDING.most, Math.max(BUILDING.least, BUILDING.base + BUILDING.each * things));
  const share = building / Math.max(1, scenes.reduce((sum, scene) => sum + shares(scene), 0));
  const wholes = scenes.map(scene => Math.max(pace.step, shares(scene) * share));
  const squeezed = Math.min(1, pace.most / wholes.reduce((sum, whole) => sum + whole, 0));

  const arrivals: Arrival[] = [], captions: Caption[] = [], looks: Look[] = [];
  let time = pace.opening, side: Look["side"] = "top";
  const look = (next: Look["side"]) => {
    if (next === side) return;
    side = next;
    looks.push({at: time, side});
    time += TURN * 0.8;
  };
  scenes.forEach((scene, step) => {
    const from = time;
    look(scene.side);
    const whole = wholes[step] * squeezed;
    // One of a step with little in it needn't wait for the next.
    const stretch = whole / shares(scene);
    let at = time + (step ? STEP_SHARE * stretch / 2 : 0);
    for (const item of scene.items) {
      arrivals.push({item, from: at, lands: at + TRAVELS[item.kind] * pace.travels});
      at += SHARES[item.kind] * stretch;
    }
    time += whole;
    const last = captions[captions.length - 1];
    if (last && last.to - last.from < LEAST_READ) last.to = time;
    else captions.push({from, to: time, title: scene.title, step: step + 1});
  });
  const built = Math.max(time, ...arrivals.map(({lands}) => lands));
  if (captions.length) captions[captions.length - 1].to = built;
  time = built;
  look("top");
  const on = time + PAUSE, card = on + (runs ? pace.running : pace.shown);
  return {arrivals, captions, steps: scenes.length, looks, built, on, card, seconds: card + (text === "none" ? ENDING : pace.card)};
}
