import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {renderBoardSvg, SvgPainter} = await vite.ssrLoadModule("/src/board-render/index.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");
const {partPins} = await vite.ssrLoadModule("/src/project-file/pin-positions.ts");

const viewBox = svg => /viewBox="([^"]+)"/.exec(svg)[1].split(" ").map(Number);
// The parts labelled on it: "R1 1kΩ".
const labels = svg => new Set([...svg.matchAll(/<text [^>]*>([^<]*)</g)].map(([, text]) => text.split(" ")[0]));

test("The SVG painter writes only what reaches its window, inside turned and mirrored groups too", () => {
  const fill = {fill: "red"}, stroke = {paint: "red", width: 4};
  const drawn = draw => {
    const painter = new SvgPainter({window: {x: 0, y: 0, w: 100, h: 100}});
    draw(painter);
    return painter.toSvg(100, 100).replace(/^.*?<g [^>]*>|<\/g><\/svg>$/g, "");
  };
  const circle = (x, y) => p => p.circle(x, y, 5, fill);
  const shows = draw => drawn(draw) !== "";
  assert.deepEqual([[50, 50], [-4, 50], [-6, 50], [50, 106], [104, 104]].map(at => shows(circle(...at))), [true, true, false, false, true]);
  for (const [group, at, inside] of [
    [{translate: [-150, 0]}, [200, 50], true], [{translate: [-150, 0]}, [50, 50], false],
    [{flipX: 300}, [250, 50], true], [{flipX: 300}, [50, 50], false],
    [{rotate: Math.PI / 2}, [80, -90], true], [{rotate: Math.PI / 2}, [80, 90], false],
    [{translate: [50, 50], scale: 3}, [15, 15], true], [{translate: [50, 50], scale: 3}, [25, 0], false],
  ]) {
    const svg = drawn(p => p.group({opacity: 0.5}, () => p.group(group, () => circle(...at)(p))));
    // A group with nothing to show leaves nothing behind.
    assert.equal(svg !== "", inside, JSON.stringify([group, at]));
    assert.equal(svg.includes("<circle"), inside);
  }
  // A line keeps the legs from the first to the last that reach it; a dashed one is whole, its dashes in place.
  const line = [-500, -200, 50, 300, 600].map(x => ({x, y: 10}));
  assert.match(drawn(p => p.line(line, stroke)), /points="-200,10 50,10 300,10"/);
  assert.match(drawn(p => p.line(line, {...stroke, dash: [6, 4]})), /points="-500,10 -200,10 50,10 300,10 600,10"/);
  assert.equal(drawn(p => p.line(line.map(({x}) => ({x, y: 110})), stroke)), "");
  // Without a window, everything.
  const all = new SvgPainter();
  all.circle(5000, 5000, 5, fill);
  assert.match(all.toSvg(100, 100), /cx="5000"/);
});

test("A picture of some of a board's holes shows them, and leaves out what lies beyond", () => {
  const example = readProjectFile(JSON.parse(readFileSync(new URL("../examples/perfboard-555-blinker.json", import.meta.url), "utf8"))).project;
  const view = {partLabels: true};
  const whole = renderBoardSvg(example, {view});
  const refs = partPins(example).map(({ref}) => ref);
  assert.deepEqual(refs.filter(ref => !labels(whole).has(ref)), []);

  const [chip] = partPins(example).filter(({ref}) => ref === "U1");
  const cols = chip.pins.map(({at}) => at[0]), rows = chip.pins.map(({at}) => at[1]);
  const from = [Math.min(...cols), Math.min(...rows)], to = [Math.max(...cols), Math.max(...rows)];
  const svg = renderBoardSvg(example, {view, crop: {from, to}});
  assert.deepEqual(viewBox(svg), [from[0] * 50, from[1] * 50, (to[0] - from[0] + 1) * 50, (to[1] - from[1] + 1) * 50]);
  assert.ok(svg.length < whole.length / 2, `${svg.length} of ${whole.length}`);
  assert.ok(labels(svg).has("U1"));
  const far = partPins(example).filter(({pins}) => pins.every(({at}) => at[0] < from[0] - 6 || at[0] > to[0] + 6)).map(({ref}) => ref);
  assert.ok(far.length > 0);
  assert.deepEqual(far.filter(ref => labels(svg).has(ref)), []);

  // With room round it, the same things on a bigger canvas.
  const roomy = renderBoardSvg(example, {view, crop: {from, to, room: [3, 2]}});
  assert.deepEqual(viewBox(roomy), viewBox(svg).map((n, i) => n + [-150, -100, 300, 200][i]));
  const inside = text => text.slice(text.indexOf(">") + 1);
  assert.equal(inside(roomy), inside(svg));
});

test("A white wire has a thin outline, a coloured one none", () => {
  const drawn = (color, view) => renderBoardSvg(readProjectFile({
    version: 9, board: {type: "perfboard", cols: 8, rows: 4}, wires: [{from: [1, 1], to: [5, 1], color, width: 5}],
  }).project, view);
  for (const color of ["#ffffff", "#FFF", "#f1f5f9"]) assert.match(drawn(color), /stroke="#7b8794" stroke-width="8"/, color);
  for (const color of ["#eab308", "#10b981", "#1e293b"]) assert.doesNotMatch(drawn(color), /#7b8794/, color);
});
