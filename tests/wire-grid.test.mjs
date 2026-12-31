import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {readProjectFile} = await load("project-file/read-project-file");
const {gridToPx, wireGridPos} = await load("project-file/grid");
const {snapBend, wireDotAt} = await load("features/wire-grid");
const {holesAlong, solderPathHoles} = await load("project-file/wire-path");

test("half steps are bend-only points and translated copies keep their offset", () => {
  const pad = {x: 25, y: 25};
  const lookup = ([c, r]) => c < 0 || r < 0 ? undefined : c || r ? {x: gridToPx(c), y: gridToPx(r)} : pad;
  assert.equal(snapBend(34, 20, lookup), pad);
  assert.equal(snapBend(0, 25, lookup), undefined);
  const bend = snapBend(51, 72, lookup);
  assert.equal(bend.noHole, true);
  assert.equal(snapBend(49, 74, lookup, [bend]), bend);
  assert.deepEqual(wireGridPos(bend), [0.5, 1]);
  const copy = wireDotAt(wireGridPos(bend), ([c, r]) => lookup([c + 3, r + 4]));
  assert.deepEqual(wireGridPos(copy), [3.5, 5]);
});

test("only half-grid jumper bends need version 21, never fractional contacts", () => {
  const board = {type: "perfboard", cols: 10, rows: 10};
  const wire = {from: [1, 1], via: [[1, 2.5], [6.5, 2.5]], to: [7, 5]};
  const read = (changes, version = 21) => readProjectFile({version, board, wires: [{...wire, ...changes}]}).project;
  const saved = read({});
  assert.equal(saved.version, 21);
  assert.deepEqual(readProjectFile(JSON.parse(JSON.stringify(saved))).project.wires[0].via, wire.via);
  assert.equal(read({via: [[1, 2]]}).version, 4);
  for (const invalid of [{from: [1, 1.5]}, {to: [2.5, 5]}, {kind: "solder"}, {via: [[2.25, 3]]}, {via: [[9.5, 2]]}]) {
    assert.equal(read(invalid).wires.length, 0);
  }
  assert.equal(read({}, 20).wires.length, 0);
});

test("only real pads are counted along half-grid legs", () => {
  assert.deepEqual(holesAlong({from: [1, 1.5], to: [4, 1.5]}), []);
  assert.deepEqual(holesAlong({from: [1, 1.5], to: [1, 3.5]}), [{at: [1, 2], along: 0.25}, {at: [1, 3], along: 0.75}]);
  assert.deepEqual(solderPathHoles({from: [1, 1], via: [[1, 1.5], [4, 1.5]], to: [4, 2]}), [[1, 1], [4, 2]]);
});

const {resizedPlaces} = await load("project-file/off-board");
const {editPanels} = await load("project-file/edit-panels");
const {distinctRoutePoints, lineThrough} = await load("features/line-path");
const {computeNets} = await load("project-file/nets");

test("shrinking through a half step drops only corners outside the last available dot", () => {
  const board = {type: "perfboard", cols: 12, rows: 10, offBoardSpace: 2};
  const wire = {from: [1, 1], via: [[2, 6.5], [2, 7.5], [7, 7.5], [10.5, 2], [12.5, 1]], to: [7, 5]};
  const {project} = readProjectFile({version: 21, board, wires: [wire]});
  assert.deepEqual(resizedPlaces(project, 11, 8, 0).wires[0], [wire.from, [2, 6.5], wire.to]);
  assert.deepEqual(resizedPlaces(project, 12, 10, 1).wires[0], [wire.from, ...wire.via.slice(0, -1), wire.to]);
  assert.deepEqual(resizedPlaces(project, 13, 11, 2).wires[0], [wire.from, ...wire.via.slice(0, -1), [13.5, 1], wire.to]);
});

test("resizing a panel cannot leave a bend beyond the workspace", () => {
  const board = {type: "perfboard", cols: 12, rows: 10};
  const wire = {from: [1, 1], via: [[2, 7.5]], to: [7, 5]};
  const {project} = readProjectFile({version: 21, board, wires: [wire]});
  const pair = editPanels(project, {action: "add", type: "perfboard", cols: 10, rows: 7});
  assert.throws(() => editPanels(pair, {action: "update", id: "A", rows: 8}), /bend/);
});

test("moving a bend onto its neighbour removes the duplicate even with different dot objects", () => {
  const start = {x: 25, y: 25}, end = {x: 125, y: 125};
  const bend = {x: 25, y: 50, noHole: true};
  const route = distinctRoutePoints([start, bend, {...bend}, end]);
  assert.deepEqual(lineThrough(route, {start, end}).via, [bend]);
});

test("a jumper crossing a solder path between two pads stays electrically separate", () => {
  const board = {type: "perfboard", cols: 12, rows: 10};
  const wires = [
    {from: [5, 1], to: [5, 7], kind: "solder"},
    {from: [2, 2], via: [[2, 3.5], [7, 3.5]], to: [7, 5]},
  ];
  const {project} = readProjectFile({version: 21, board, wires});
  assert.deepEqual(computeNets(project).nets.map(net => net.wires), [[0], [1]]);
});
