import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {createServer} from "vite";

// Use the editor's existing TypeScript loader without opening a port or building the UI.
const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/project-file/${name}.ts`);
const {autoplace, withPlacement} = await load("autoplace/autoplace");
const {forWholeLayout} = await load("autoplace/from-scratch");
const {readAutoplaceOptions} = await load("autoplace/options");
const {autoroute, withAdditions} = await load("autoroute/autoroute");
const {readAutorouteOptions, routeCosts} = await load("autoroute/options");
const {prepareRoute, TOP, BOTTOM, BEND} = await load("autoroute/route-model");
const {Router} = await load("autoroute/router");
const {checkBoard, problemPlaces} = await load("board-checks");
const {boardMountings} = await load("mounting");
const {readProjectFile} = await load("read-project-file");
const {validateRequirements} = await load("requirements");
const {solderPathHoles} = await load("wire-path");

// Opposite pins 2 and 7 share a net. The shortest top route goes straight through U1.
function board({type = "perfboard", rotation = 0, tight = false, mounting, category = "ics.custom"} = {}) {
  const size = tight ? 4 : 10;
  const ic = {
    ref: "U1", instanceId: "u1", name: "DIP-8", category, at: tight ? [0, 0] : [3, 3],
    widthPin: 4, heightPin: 4, rotation, pinDescription: {}, mounting,
  };
  return {
    version: 8,
    board: type === "stripboard" ? {type, cols: size, rows: size, strips: "horizontal", cuts: []} : {type, cols: size, rows: size},
    pads: [], wires: [], placedIcs: [ic], placedAdvancedComponents: [], placedStandardComponents: [], customIcs: [],
    requirements: {
      validate: true,
      components: [{id: "u1", ref: "U1", name: ic.name, pins: Array.from({length: 8}, (_, i) => ({pin: i + 1})),
        part: {kind: "ic", name: ic.name, category, widthPin: 4, heightPin: 4, pinDescription: {}}}],
      nets: [{id: "signal", pins: [2, 7].map(pin => ({componentId: "u1", pin}))}],
      unused: [1, 3, 4, 5, 6, 8].map(pin => ({componentId: "u1", pin})),
    },
  };
}

const quick = {effort: "fast"};
const jumpers = {...quick, wires: "jumpers"};
const clearance = project => checkBoard(project).filter(problem => problem.kind === "wire-under-ic");

test("Redo whole layout places existing and waiting parts together without changing the source project", () => {
  const file = new URL("../examples/perfboard-555-blinker.json", import.meta.url);
  const {project} = readProjectFile(JSON.parse(readFileSync(file, "utf8")));
  const waiting = project.placedStandardComponents.shift();
  const original = structuredClone(project);
  const fresh = forWholeLayout(project);
  assert.deepEqual(fresh.wires, []);
  assert.deepEqual(fresh.placedIcs, []);
  assert.deepEqual(fresh.placedStandardComponents, []);
  assert.deepEqual(fresh.placedAdvancedComponents, []);
  const result = autoplace(fresh, {...quick, spacing: "compact"});
  assert.equal(result.parts.length, 11);
  assert.ok(result.parts.some(part => part.entry.instanceId === waiting.instanceId));
  const next = withPlacement(fresh, result);
  assert.deepEqual(next.schematic, original.schematic);
  assert.deepEqual(next.breadboard, original.breadboard);
  assert.deepEqual(next.pads, original.pads);
  assert.deepEqual(project, original);
});

test("Redo whole layout clears manual cuts and solder paths even with no waiting parts, keeping board-only parts fixed", () => {
  const project = board({type: "stripboard"});
  project.board.cuts = [[0, 0], [1, 0]];
  project.wires = [{from: [2, 1], to: [2, 2], kind: "solder"}];
  const fixed = {ref: "R1", instanceId: "extra", definitionId: "resistor", from: [0, 3], to: [0, 6]};
  project.placedStandardComponents.push(fixed);
  const original = structuredClone(project);
  const fresh = forWholeLayout(project);
  assert.deepEqual(fresh.board.cuts, []);
  assert.deepEqual(fresh.wires, []);
  assert.deepEqual(fresh.placedStandardComponents, [fixed]);
  const result = autoplace(fresh, quick);
  assert.deepEqual(result.parts.map(part => part.entry.instanceId), ["u1"]);
  const next = withPlacement(fresh, result);
  assert.deepEqual(next.board.cuts, result.cuts);
  assert.deepEqual(next.placedStandardComponents, [fixed]);
  assert.deepEqual(project, original);
});

test("Auto-place defaults to sockets for existing settings and ignores invalid mounting choices", () => {
  for (const raw of [{}, {spacing: "normal"}, {icMounting: "headers"}]) {
    assert.equal(readAutoplaceOptions(raw).icMounting, "socket");
  }
  const project = {...board(), placedIcs: []};
  const placed = withPlacement(project, autoplace(project, quick));
  assert.equal(placed.placedIcs[0].mounting, undefined);
  assert.equal(boardMountings(placed).get("U1"), "socket");
});

test("Auto-place with direct solder carries the choice through trial routing, save and reload", () => {
  const project = {...board(), placedIcs: []};
  const result = autoplace(project, {...quick, icMounting: "direct"}, {route: jumpers});
  assert.deepEqual(result.stats.routed, {connections: 1, made: 1});
  const {project: placed, skipped} = readProjectFile(withPlacement(project, result));
  assert.equal(skipped, 0);
  assert.equal(placed.placedIcs[0].mounting, "direct");
  const route = autoroute(placed, jumpers);
  const wired = withAdditions(placed, route.wires, route.cuts);
  assert.equal(validateRequirements(wired).status, "match");
  assert.deepEqual(clearance(wired), []);
  assert.equal(project.placedIcs.length, 0);
});

test("Auto-place leaves existing chips, modules and breadboard mounting alone", () => {
  const options = {...quick, icMounting: "direct"};
  const project = board({category: "modules.custom"});
  const existing = {...board().placedIcs[0], ref: "U2", instanceId: "u2", mounting: "socket", at: [0, 0]};
  project.placedIcs = [existing];
  const placed = withPlacement(project, autoplace(project, options));
  assert.equal(placed.placedIcs.length, 2);
  assert.equal(placed.placedIcs[0].mounting, "socket");
  assert.equal(boardMountings(placed).get("U1"), "headers");

  const breadboard = {...board(), board: {type: "breadboard", size: "half", cols: 32, rows: 18}, placedIcs: []};
  assert.equal(autoplace(breadboard, options).parts[0].entry.mounting, undefined);
});

test("Auto-place respects existing jumpers and leaves a chip unplaced when it cannot fit", () => {
  const project = {...board({tight: true}), placedIcs: [], wires: [{from: [1, 0], to: [1, 3]}]};
  const result = autoplace(project, quick);
  assert.equal(result.parts.length, 0);
  assert.equal(result.unplaced[0].ref, "U1");
});

test("A dense 10×10 blinker still fits and routes all eight nets without using the DIP interior", () => {
  const file = new URL("../examples/perfboard-555-blinker.json", import.meta.url);
  const {project} = readProjectFile(JSON.parse(readFileSync(file, "utf8")));
  const empty = {
    ...project, board: {type: "perfboard", cols: 10, rows: 10}, breadboard: undefined,
    placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [], wires: [], pads: [],
  };
  const placement = autoplace(empty, {}, {now: () => 0});
  assert.equal(placement.stats.placed, 11);
  const placed = withPlacement(empty, placement);
  const route = autoroute(placed, quick, {now: () => 0});
  assert.deepEqual(placement.stats.routed, {connections: route.stats.connections, made: route.stats.made});
  assert.equal(route.nets.length, 8);
  const wired = withAdditions(placed, route.wires, route.cuts);
  assert.equal(validateRequirements(wired).status, "match");
  assert.deepEqual(clearance(wired), []);
});

test("Stripboard keeps copper and cuts under a directly soldered chip", () => {
  const project = {...board({type: "stripboard"}), placedIcs: []};
  const result = autoplace(project, {...quick, icMounting: "direct"});
  const placed = withPlacement(project, result);
  assert.equal(placed.placedIcs[0].mounting, "direct");
  assert.ok(result.cuts.length > 0);
  assert.equal(validateRequirements(placed).status, "match");
  assert.equal(autoroute(placed, quick).nets[0].status, "already");
});

for (const mounting of ["socket", "direct"]) {
  test(`Autoroute goes around a ${mounting} DIP even on its own net and with underParts enabled`, () => {
    for (const rotation of [0, 90, 180, 270]) {
      const project = board({rotation, mounting});
      for (const underParts of [false, true]) {
        const route = autoroute(project, {...jumpers, underParts, diagonals: underParts, separateHoles: !underParts});
        assert.equal(route.stats.made, 1);
        assert.ok(route.stats.jumpers > 0);
        const wired = withAdditions(project, route.wires, route.cuts);
        assert.equal(validateRequirements(wired).status, "match");
        assert.deepEqual(clearance(wired), []);
        for (const wire of route.wires.filter(w => !w.kind && !w.side)) {
          // No end, bend or intermediate hole inside the pin rows, regardless of rotation.
          for (const [x, y] of solderPathHoles(wire)) {
            const [across, along] = rotation % 180 ? [y, x] : [x, y];
            assert.ok(across <= 3 || across >= 6 || along < 3 || along > 6);
          }
        }
      }
    }
  });
}

test("Only a direct pin can share a hole, and the jumper must approach from outside", () => {
  const options = readAutorouteOptions({underParts: true, separateHoles: false, diagonals: true});
  for (const mounting of ["direct", "socket"]) {
    const model = prepareRoute(board({mounting}), options);
    const router = new Router(model, routeCosts(options), options);
    const pin = 4 * model.cols + 3; // U1.2 on the left row
    const inside = pin + 1;
    assert.equal(Number.isFinite(router.endCost(pin, TOP, 0)), mounting === "direct");
    assert.ok(Number.isFinite(router.stepCost(pin, 4, TOP, 0))); // west
    assert.equal(router.stepCost(pin, 1, TOP, 0), Infinity); // southeast
    assert.equal(router.endCost(inside, TOP, 0), Infinity);
    assert.equal(router.passCost(inside, TOP, BEND, 0), Infinity);
    assert.ok(Number.isFinite(router.endCost(inside, BOTTOM, 0)));
  }
});

test("A trapped net stays unfinished unless a solder-side route is allowed", () => {
  const project = board({tight: true});
  const trapped = autoroute(project, {...jumpers, underParts: true});
  assert.equal(trapped.nets[0].missing, 1);
  assert.deepEqual(trapped.wires, []);
  for (const options of [{...jumpers, bottomJumpers: true}, {...quick, wires: "solder"}]) {
    const route = autoroute(project, options);
    assert.equal(route.stats.made, 1);
    assert.ok(route.wires.every(w => options.bottomJumpers ? w.side === "bottom" : w.kind === "solder"));
    assert.deepEqual(clearance(withAdditions(project, route.wires, route.cuts)), []);
  }
});

test("Stripboard routes links outside the chip even with underParts enabled", () => {
  for (const tight of [true, false]) {
    const project = board({tight, type: "stripboard"});
    // Join adjacent strips at U1.2 and U1.3, leaving U1.7 isolated.
    project.requirements.nets[0].pins[1].pin = 3;
    project.requirements.unused.find(p => p.pin === 3).pin = 7;
    const route = autoroute(project, {...quick, underParts: true});
    assert.equal(route.stats.made, tight ? 0 : 1);
    assert.deepEqual(clearance(withAdditions(project, route.wires, route.cuts)), []);
  }
});

test("A module on headers still allows a jumper underneath", () => {
  const project = board({tight: true, category: "modules.custom"});
  const route = autoroute(project, {...jumpers, underParts: true});
  assert.equal(route.stats.made, 1);
  assert.ok(route.stats.jumpers > 0);
  assert.deepEqual(clearance(withAdditions(project, route.wires, route.cuts)), []);
});

test("A lead to an off-board part only needs clearance at its landing", () => {
  const project = board();
  project.board.offBoardSpace = 2;
  project.wires = [
    {from: [-1, 4], to: [8, 4]},
    {from: [-1, 5], to: [4, 5]},
  ];
  assert.deepEqual(clearance(project).map(w => w.wire), [1]);
});

test("Existing top wires get one warning per chip, including ends, bends and spans between holes", () => {
  const project = board();
  project.wires = [
    {from: [4, 2], to: [4, 3]},
    {from: [4, 1], via: [[4, 4], [5, 4]], to: [5, 7]},
    {from: [2, 3], to: [7, 5]},
    {from: [2, 4], to: [3, 4]}, // approaches a pin from outside
    {from: [4, 2], to: [4, 7], side: "bottom"},
    {from: [5, 2], to: [5, 7], kind: "solder"},
  ];
  for (const mounting of ["socket", "direct"]) {
    project.placedIcs[0].mounting = mounting;
    const warnings = clearance(project);
    assert.deepEqual(warnings.map(w => w.wire), [0, 1, 2]);
    for (const warning of warnings) {
      assert.equal(warning.level, "warning");
      assert.equal(warning.ref, "U1");
      assert.deepEqual(problemPlaces(warning, project).wires, [warning.wire]);
    }
  }
});
