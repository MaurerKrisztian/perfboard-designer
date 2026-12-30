import assert from "node:assert/strict";
import {readdirSync, readFileSync} from "node:fs";
import test, {after} from "node:test";
import {createServer} from "vite";

// The build video's plan (src/build-video/storyboard.ts), its words' lines and what counts as something to see
// of a circuit: what of it doesn't need a browser.

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());

const {canFilm, storyboard, videoTiming} = await vite.ssrLoadModule("/src/build-video/storyboard.ts");
const {DEFAULT_VIDEO_OPTIONS, readVideoOptions, VIDEO_SHAPES} = await vite.ssrLoadModule("/src/build-video/options.ts");
const {pictureOf} = await vite.ssrLoadModule("/src/build-video/picture.ts");
const {linesOf} = await vite.ssrLoadModule("/src/build-video/titles.ts");
const {liveliness} = await vite.ssrLoadModule("/src/build-video/take.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");
const {buildSteps} = await vite.ssrLoadModule("/src/project-file/build-order.ts");
const {layoutProject} = await vite.ssrLoadModule("/src/project-file/layouts.ts");

const EXAMPLES = new URL("../examples/", import.meta.url);
const example = name => readProjectFile(JSON.parse(readFileSync(new URL(`${name}.json`, EXAMPLES), "utf8"))).project;
// Every example's board and breadboard that has something on it.
const builds = readdirSync(EXAMPLES).filter(file => file.endsWith(".json") && file !== "index.json").flatMap(file => {
  const project = example(file.slice(0, -5));
  return ["board", ...(project.breadboard ? ["breadboard"] : [])].map(kind => ({name: `${file} ${kind}`, project: layoutProject(project, kind)}));
}).filter(({project}) => canFilm(project));

test("every example's video is 15 to 30 seconds, its times one after another", () => {
  assert.ok(builds.length > 20);
  for (const {name, project} of builds) {
    const {arrivals, captions, looks, built, on, card, seconds} = storyboard(project);
    assert.ok(seconds >= 15 && seconds <= 30, `${name}: ${seconds} s`);
    assert.ok(built < on && on < card && card < seconds, name);
    for (const {from, lands} of arrivals) assert.ok(from >= 1 && from < lands && lands <= built + 1e-9, name);
    for (const [i, {from, to}] of captions.entries()) assert.ok(from < to && (!i || from >= captions[i - 1].to - 1e-9), name);
    assert.ok(looks.filter(({side}) => side === "copper").length <= 2, name);
    // The power comes on seen from above.
    assert.notEqual(looks.at(-1)?.side, "copper", name);
  }
});

test("everything in the build guide goes on once, in its order", () => {
  for (const {name, project} of builds) {
    const guide = buildSteps(project).flatMap(({items}) => items).filter(({kind}) => kind !== "test");
    assert.deepEqual(storyboard(project).arrivals.map(({item}) => item), guide, name);
    const lands = storyboard(project).arrivals.map(({from}) => from);
    assert.deepEqual(lands, [...lands].sort((a, b) => a - b), name);
  }
});

test("up to the power coming on it's the same whether the circuit runs or not", () => {
  const project = example("perfboard-555-blinker");
  const runs = storyboard(project, true), shown = storyboard(project, false);
  for (const same of ["arrivals", "captions", "looks", "built", "on"]) assert.deepEqual(runs[same], shown[same]);
  assert.ok(shown.seconds < runs.seconds);
});

test("a short video is about 15 seconds, a long one longer than the usual, and never without an end", () => {
  for (const {name, project} of builds) {
    const [short, normal, long] = ["short", "normal", "long"].map(length => storyboard(project, true, {length, text: "full"}));
    assert.ok(short.seconds >= 10 && short.seconds <= 19, `${name}: ${short.seconds} s`);
    assert.ok(short.seconds < normal.seconds && normal.seconds < long.seconds && long.seconds <= 47, `${name}: ${long.seconds} s`);
    // All of them show everything.
    for (const {arrivals} of [short, long]) assert.equal(arrivals.length, normal.arrivals.length, name);
  }
});

test("without words there's no end card, and nothing else is different", () => {
  const project = example("perfboard-555-blinker");
  const usual = storyboard(project), bare = storyboard(project, true, {length: "normal", text: "none"});
  assert.deepEqual({...bare, seconds: 0}, {...usual, seconds: 0});
  assert.ok(bare.seconds < usual.card + 1);
});

test("the board has a room of its own in every shape, and more of it without words", () => {
  const inside = ({left, right, top, bottom}, {width, height}) => left >= 0 && top >= 0 && left < right && top < bottom && right <= width && bottom <= height;
  for (const shape of VIDEO_SHAPES) {
    const full = pictureOf({shape, text: "full"}), bare = pictureOf({shape, text: "none"});
    // An encoder takes only even sizes, the smaller video's too.
    for (const side of [full.width, full.height]) assert.equal(side * 720 / 1080 % 2, 0, shape);
    assert.ok(inside(full.room, full) && inside(bare.room, bare), shape);
    const size = ({room: {left, right, top, bottom}}) => (right - left) * (bottom - top);
    assert.ok(size(bare) > size(full), shape);
    // The words are above and under it, or beside it.
    const {words, room} = full;
    assert.ok(words.left + words.width <= room.left || (words.top < room.top && words.foot > room.bottom), shape);
  }
});

test("options from anywhere are read as ones there are", () => {
  assert.deepEqual(readVideoOptions(undefined), DEFAULT_VIDEO_OPTIONS);
  assert.deepEqual(readVideoOptions("wide"), DEFAULT_VIDEO_OPTIONS);
  assert.deepEqual(readVideoOptions({shape: "round", length: 3, size: "720", sound: "no", text: null, by: 7}), DEFAULT_VIDEO_OPTIONS);
  const picked = {shape: "wide", schematic: "intro", length: "long", camera: "fast", backdrop: "blue", text: "none", size: 720, power: false, sound: false, by: "Sam"};
  assert.deepEqual(readVideoOptions({...picked, more: 1}), picked);
  assert.equal(readVideoOptions({by: "x".repeat(500)}).by.length, 40);
});

test("a step names what goes in at it", () => {
  const titles = storyboard(example("perfboard-555-blinker")).captions.map(({title}) => title);
  assert.equal(titles[0], "Resistors and diodes");
  assert.equal(titles.at(-1), "Plug in the chip");
});

test("a build order of a step for everything stays as short, its captions long enough to read", () => {
  const project = example("perfboard-555-blinker");
  const parts = [...project.placedIcs, ...project.placedStandardComponents, ...project.placedAdvancedComponents];
  const steps = [
    ...parts.map(({instanceId, ref}) => ({title: `Solder ${ref}`, items: [{part: instanceId}]})),
    ...project.wires.map(({from, to}) => ({title: "A wire", items: [{wire: [from, to]}]})),
  ];
  const plan = storyboard({...project, build: {steps}});
  assert.ok(plan.steps > 15, `${plan.steps} steps`);
  assert.ok(plan.seconds <= 32, `${plan.seconds} s`);
  for (const {from, to} of plan.captions.slice(0, -1)) assert.ok(to - from >= 0.9);
});

test("a bare board has nothing to film", () => {
  const project = example("perfboard-555-blinker");
  assert.equal(canFilm({...project, wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: []}), false);
  assert.equal(canFilm(project), true);
});

test("a name is broken into lines that fit, and cut short after the last", () => {
  const lines = (text, width, most) => linesOf(each => each.length, text, width, most);
  assert.deepEqual(lines("555 blinker", 20, 2), ["555 blinker"]);
  assert.deepEqual(lines("A blinker for the shelf", 12, 3), ["A blinker", "for the", "shelf"]);
  assert.deepEqual(lines("A blinker for the shelf", 12, 2), ["A blinker", "for the…"]);
  // One word too long is broken wherever it has to be.
  assert.deepEqual(lines("Supercalifragilistic", 8, 3), ["Supercal", "ifragili", "stic"]);
  for (const line of lines("Donaudampfschifffahrtsgesellschaft am See", 10, 2)) assert.ok(line.length <= 10, line);
});

test("a circuit that blinks is livelier than one that glows, and a dark one isn't at all", () => {
  const circuit = {lights: [{part: 0, id: "light"}], actions: [{part: 1, kind: "sound"}]};
  const frames = (...levels) => levels.map(([light, sound = 0]) => ({lights: [light], actions: [sound], screens: []}));
  assert.equal(liveliness(circuit, frames([0], [0])), 0);
  assert.ok(liveliness(circuit, frames([1], [0], [1])) > liveliness(circuit, frames([1], [1], [1])));
  assert.ok(liveliness(circuit, frames([0, 0.5], [0, 0])) > 0);
  // A module's own power light is nothing to see.
  assert.equal(liveliness({...circuit, lights: [{part: 0, id: "power"}]}, frames([1], [1])), 0);
});

test("strip cuts alone can be filmed without reordering the saved board", () => {
  const project = example("stripboard-555-blinker");
  const cuts = Object.freeze([[6, 5], [6, 3]]);
  const board = {...project, board: {...project.board, cuts}, wires: [], placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: []};
  assert.ok(canFilm(board));
  assert.deepEqual(storyboard(board).arrivals.map(({item}) => item.at), [cuts[1], cuts[0]]);
});

test("Stop releases the simulator even when a step never replies", {timeout: 3000}, async t => {
  const {PlayedCircuit} = await vite.ssrLoadModule("/src/simulation-player/index.ts");
  const {takeOf} = await vite.ssrLoadModule("/src/build-video/take.ts");
  const controller = new AbortController();
  t.mock.method(PlayedCircuit.prototype, "build", function () {
    this.runner.circuit = {supplies: [{}], parts: [], lights: [], actions: []};
    this.runner.step = () => controller.abort();
  });
  const stop = t.mock.method(PlayedCircuit.prototype, "stop");
  const take = await takeOf(example("perfboard-555-blinker"), "board", {}, {seconds: 1, card: 1}, controller.signal);
  assert.equal(take, undefined);
  assert.equal(stop.mock.callCount(), 1);
});

test("title truncation keeps emoji intact", () => {
  assert.deepEqual(linesOf(text => text.length, "A😀 test", 3, 1), ["A…"]);
});

test("a browser with only 720p VP9 can export WebM", async t => {
  const {recordable} = await vite.ssrLoadModule("/src/build-video/record.ts");
  const original = Object.getOwnPropertyDescriptor(globalThis, "VideoEncoder");
  t.after(() => {
    if (original) Object.defineProperty(globalThis, "VideoEncoder", original);
    else delete globalThis.VideoEncoder;
  });
  globalThis.VideoEncoder = {
    isConfigSupported: async ({codec, width, height}) => ({supported: codec.startsWith("vp09") && width === 720 && height === 1280}),
  };
  const kind = await recordable(pictureOf(DEFAULT_VIDEO_OPTIONS), 720);
  assert.equal(kind?.codec, "vp9");
  assert.equal(kind.file, "webm");
});

test("the optional schematic adds three seconds only for a populated sheet", () => {
  const project = example("perfboard-555-blinker");
  const plan = storyboard(project);
  const timing = (schematic, board = project) => videoTiming(board, readVideoOptions({schematic}), plan);
  assert.equal(DEFAULT_VIDEO_OPTIONS.schematic, "off");
  for (const mode of [undefined, "off", "invalid"]) assert.equal(timing(mode).seconds, plan.seconds);
  assert.equal(timing("intro", {...project, schematic: undefined}).duration, 0);
  assert.equal(timing("outro", {...project, schematic: {symbols: [], wires: [], labels: [], texts: [], noConnects: []}}).duration, 0);
  assert.deepEqual(timing("intro"), {start: 0, intro: 3, duration: 3, seconds: plan.seconds + 3});
  assert.deepEqual(timing("outro"), {start: plan.card, intro: 0, duration: 3, seconds: plan.seconds + 3});
  const options = readVideoOptions({text: "none", schematic: "outro"});
  const silent = storyboard(project, false, options);
  assert.equal(videoTiming(project, options, silent).start, silent.seconds);
});
