import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import Module from "manifold-3d";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: ["**/*"]}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const {DEFAULT_ENCLOSURE, readEnclosure} = await vite.ssrLoadModule("/src/project-file/enclosure.ts");
const {readProjectFile} = await vite.ssrLoadModule("/src/project-file/read-project-file.ts");
const {BoardModel} = await vite.ssrLoadModule("/src/viewer-3d/board-model.ts");
const {measureBoard, planCase, snapTestPlan} = await vite.ssrLoadModule("/src/viewer-3d/enclosure/fit.ts");
const {SNAP} = await vite.ssrLoadModule("/src/viewer-3d/enclosure/snap-fit.ts");
const {buildCase, printLayout, printSTL} = await vite.ssrLoadModule("/src/viewer-3d/enclosure/solids.ts");
const cad = await Module();
cad.setup();

const stock = {version: 3, board: {type: "perfboard", cols: 24, rows: 18},
  pads: [], wires: [], placedIcs: [], placedAdvancedComponents: [], placedStandardComponents: [], customIcs: []};

function measure(raw) {
  const {project} = readProjectFile(raw);
  // No label textures are needed to measure the board.
  globalThis.document = {createElement: () => ({getContext: () => null})};
  const board = new BoardModel();
  try {
    board.update(project);
    return measureBoard(project, board);
  } finally {
    board.dispose();
    delete globalThis.document;
  }
}

test("Enclosure settings stay optional, bounded and portable", () => {
  assert.equal(readProjectFile(stock).project.enclosure, undefined);
  const design = {...DEFAULT_ENCLOSURE, openings: [{shape: "round", face: "lid", width: 5, height: 5, u: 1, v: 0, follow: "d1"}]};
  const {project} = readProjectFile({...stock, version: 20, enclosure: design});
  assert.equal(project.version, 3);
  assert.deepEqual(readProjectFile(JSON.parse(JSON.stringify(project))).project.enclosure, design);
  assert.deepEqual(readEnclosure({wall: -3, lift: Infinity, vents: 1e9, color: "red", openings: [null, {}, {face: "floor"}]}),
    {...DEFAULT_ENCLOSURE, wall: 1.2, vents: 24});
});

test("Fit uses stock size, honours physical corner holes and bottom clearance", () => {
  const board = measure(stock);
  const plan = planCase(board, {...DEFAULT_ENCLOSURE, closure: "rim"});
  assert.deepEqual([plan.width, plan.depth, plan.mounts.length], [78, 58, 4]);
  assert.deepEqual(plan.mounts[0], {x: 32.6, z: 22.6});
  const noDrills = measure({...stock, board: {...stock.board, type: "stripboard"}});
  assert.equal(planCase(noDrills, DEFAULT_ENCLOSURE).mounts.length, 0);
  assert.equal(planCase({...board, minLift: 10}, DEFAULT_ENCLOSURE).lift, 10);
});

test("A board measured to differ from its layout resizes the case, supports and standoffs", () => {
  const board = measure(stock);
  const design = {...DEFAULT_ENCLOSURE, closure: "rim", widthOffset: 1.5, depthOffset: -1, holeWidthOffset: 1, holeDepthOffset: -0.4};
  const plan = planCase(board, design);
  assert.deepEqual([plan.boardWidth, plan.boardDepth, plan.width, plan.depth], [71.5, 49, 79.5, 57]);
  assert.deepEqual(plan.mounts[0], {x: 33.1, z: 22.4});
  assert.deepEqual(readEnclosure(JSON.parse(JSON.stringify(design))), design);
  const [as, resized] = [0, 1.5].map(widthOffset => planCase(board, {...DEFAULT_ENCLOSURE, edges: true, widthOffset}));
  assert.ok(Math.abs(as.supports[0].x0 - resized.supports[0].x0 - 0.75) < 1e-6);
  const parts = buildCase(cad, resized);
  checkMesh(printSTL(parts, resized, "both"), parts.volume);
});

test("A brass spacer in the top left drill replaces the printed standoff and raises the board", () => {
  const board = measure({...stock, placedAdvancedComponents: [
    {definitionId: "spacer-brass-m3-10mm", ref: "H1", rotation: 0, at: [0, 0], cornerMount: true, rows: 1, cols: 1},
  ]});
  const plan = planCase(board, {...DEFAULT_ENCLOSURE, lift: 2});
  assert.equal(plan.mounts.length, 3);
  assert.ok(!plan.mounts.some(p => p.x < 0 && p.z < 0));
  assert.ok(plan.lift >= 5);
});

test("A populated project's connector and LED follow placement by component identity", () => {
  const file = JSON.parse(readFileSync("examples/perfboard-555-blinker.json", "utf8"));
  const board = measure(file);
  assert.ok(board.above > 8);
  const ports = board.ports.map(({id, face, width, height}) =>
    ({face, shape: width === height ? "round" : "rectangle", width, height, u: 0, v: 0, follow: id}));
  const settings = {...DEFAULT_ENCLOSURE, openings: ports};
  const plan = planCase(board, settings);
  assert.deepEqual(plan.openings.map(hole => hole.face), ["lid", "left"]);
  assert.deepEqual(plan.errors, ["", ""]);
  assert.ok(plan.vents.length < settings.vents);
  const led = file.placedStandardComponents.find(p => p.ref === "D1");
  led.from[0]--;
  led.to[0]--;
  const moved = planCase(measure(file), settings);
  assert.ok(Math.abs(plan.openings[0].u - moved.openings[0].u - 2.54) < 1e-6);
  assert.ok(planCase(measure(stock), settings).errors.every(Boolean));
});

// Check the actual binary STL, including winding and edge pairing after conversion to Float32.
function checkMesh(buffer, volume) {
  const view = new DataView(buffer);
  const count = view.getUint32(80, true);
  assert.equal(buffer.byteLength, 84 + 50 * count);
  const edges = new Map();
  let bottom = Infinity, top = -Infinity, signedVolume = 0;
  for (let t = 0; t < count; t++) {
    const points = [0, 1, 2].map(i => {
      const offset = 84 + t * 50 + 12 + i * 12;
      const p = [0, 4, 8].map(n => view.getFloat32(offset + n, true));
      assert.ok(p.every(Number.isFinite));
      bottom = Math.min(bottom, p[2]);
      top = Math.max(top, p[2]);
      return p;
    });
    const [[ax, ay, az], [bx, by, bz], [cx, cy, cz]] = points;
    signedVolume += (ax * (by * cz - bz * cy) + ay * (bz * cx - bx * cz) + az * (bx * cy - by * cx)) / 6;
    for (let i = 0; i < 3; i++) {
      const a = points[i].join(","), b = points[(i + 1) % 3].join(",");
      assert.notEqual(a, b);
      const key = a + "/" + b;
      assert.ok(!edges.has(key), "duplicate oriented edge " + key);
      edges.set(key, b + "/" + a);
    }
  }
  for (const reverse of edges.values()) assert.ok(edges.has(reverse), "open edge " + reverse);
  assert.equal(bottom, 0);
  assert.ok(signedVolume > 0);
  if (volume !== undefined) assert.ok(Math.abs(signedVolume - volume) < volume * 0.00001);
  return top;
}

for (const closure of ["rim", "screws"]) {
  test(closure + " base and lid are watertight, oriented for printing, with real through-cuts", () => {
    const board = measure(stock);
    const openings = ["front", "right", "back", "left", "lid"].map((face, i) =>
      ({face, u: 0, v: i === 4 ? 18 : 8, width: 6, height: 4, shape: ["round", "slot", "rectangle"][i % 3]}));
    const plan = planCase(board, {...DEFAULT_ENCLOSURE, closure, openings});
    assert.ok(!plan.errors.some(Boolean), plan.errors.join(" "));
    const parts = buildCase(cad, plan);
    const full = buildCase(cad, planCase(board, {...DEFAULT_ENCLOSURE, closure, vents: 0}));
    // A unit scalar for scaleTop can taper an extrusion on only one axis. Test the volume
    // removed by the panel tools against their advertised (constant) cross-sections.
    const area = ({shape, width: w, height: h}) => shape === "round" ? Math.PI * w * w / 4
      : shape === "slot" ? w * h - (1 - Math.PI / 4) * Math.min(w, h) ** 2 : w * h;
    const expected = [...openings, ...plan.vents].reduce((sum, item) => sum + area(item), 0) * plan.settings.wall;
    assert.ok(Math.abs(full.volume - parts.volume - expected) < expected * 0.003);
    assert.ok(Math.abs(checkMesh(printSTL(parts, plan, "base")) - plan.seam) < 0.001);
    assert.ok(Math.abs(checkMesh(printSTL(parts, plan, "lid")) - (closure === "rim" ? 4 : 2)) < 0.001);
    checkMesh(printSTL(parts, plan, "both"), parts.volume);
    const bad = planCase(board, {...plan.settings, openings: [{...openings[4], v: 60}]});
    assert.match(bad.errors[0], /rim/);
    assert.throws(() => printSTL(parts, bad, "both"));
  });
}

test("The smallest board prints with a thick wall, rounded rim and maximum requested vents", () => {
  const board = measure({...stock, board: {type: "stripboard", cols: 1, rows: 1}});
  const plan = planCase(board, {...DEFAULT_ENCLOSURE, wall: 6, radius: 20, closure: "rim", vents: 24});
  assert.ok(plan.vents.length < 24);
  const parts = buildCase(cad, plan);
  checkMesh(printSTL(parts, plan, "both"), parts.volume);
});

test("A board without mounting holes rests on ledges under pegs, clear of joints and cutouts", () => {
  // A size with no blank margin, so the outer holes are at the edge.
  const strip = {...stock, board: {type: "stripboard", cols: 20, rows: 15}};
  const board = measure(strip);
  const bare = planCase(board, DEFAULT_ENCLOSURE);
  assert.deepEqual([bare.corners, bare.supports.length, bare.pegs.length], [4, 8, 4]);
  const off = planCase(board, {...DEFAULT_ENCLOSURE, supports: false});
  assert.deepEqual([off.supports.length, off.pegs.length], [0, 0]);
  // A board with mounting holes gets standoffs unless its edges are asked for.
  const drilled = measure(stock);
  assert.equal(planCase(drilled, DEFAULT_ENCLOSURE).supports.length, 0);
  const held = planCase(drilled, {...DEFAULT_ENCLOSURE, edges: true});
  assert.deepEqual([held.mounts.length, held.corners, held.pegs.length], [0, 4, 4]);
  const heldParts = buildCase(cad, held);
  checkMesh(printSTL(heldParts, held, "both"), heldParts.volume);

  // A joint in the corner hole moves that corner's supports along, a cutout in the lid its peg.
  const joint = planCase(measure({...strip, wires: [{from: [0, 0], to: [4, 4], color: "#ff0000"}]}), DEFAULT_ENCLOSURE);
  assert.equal(joint.corners, 4);
  assert.ok(joint.supports[0].x0 > bare.supports[0].x0 + 2);
  const [peg] = bare.pegs;
  const cut = {face: "lid", shape: "round", width: 5, height: 5, u: peg.x + 1, v: peg.z + 3};
  const moved = planCase(board, {...DEFAULT_ENCLOSURE, closure: "rim", openings: [cut]});
  assert.equal(moved.errors[0], "");
  assert.ok(moved.pegs.every(p => Math.hypot(p.x - cut.u, p.z - cut.v) >= 5));

  // The pegs keep their gap to the board's top, whatever its thickness.
  const thin = planCase(board, {...DEFAULT_ENCLOSURE, boardThickness: 1});
  assert.ok(Math.abs(bare.boardY - thin.boardY - 0.6) < 1e-6);
  assert.ok(Math.abs(bare.height - thin.height - 0.6) < 0.011);
  assert.equal(readEnclosure({boardThickness: 1}).boardThickness, 1);
  assert.equal(readEnclosure({}).boardThickness, 1.6);

  for (const [closure, boardThickness] of [["rim", 1.6], ["screws", 1.6], ["screws", 0.8], ["rim", 2.4]]) {
    const plan = planCase(board, {...DEFAULT_ENCLOSURE, closure, boardThickness});
    const parts = buildCase(cad, plan);
    checkMesh(printSTL(parts, plan, "both"), parts.volume);
    assert.ok(Math.abs(checkMesh(printSTL(parts, plan, "lid")) - printLayout(plan, "lid").height) < 0.001);
  }
});

test("Linked lens fits through a matching aperture and stays inside if the aperture moves", () => {
  const board = measure({...stock, placedStandardComponents: [
    {definitionId: "led", ref: "D1", instanceId: "lamp", from: [10, 8], to: [11, 8]},
  ]});
  const hole = {face: "lid", shape: "round", u: 0, v: 0, width: 5.5, height: 5.5, follow: "lamp"};
  const fitted = planCase(board, {...DEFAULT_ENCLOSURE, openings: [hole]});
  const moved = planCase(board, {...DEFAULT_ENCLOSURE, openings: [{...hole, u: 2}]});
  assert.equal(fitted.errors[0], "");
  assert.ok(fitted.reach[0].distance > 0);
  assert.ok(moved.reach[0].distance < 0);
  assert.equal(moved.height, planCase(board, DEFAULT_ENCLOSURE).height);
});

// The catalog's corrected parts, and the same ones on boards from before (footprint-corrections.ts).
test("Linked cutouts follow a part's own footprint, and its shaft goes through though it shares a mesh with its body", () => {
  const port = (definitionId, footprint) => {
    const board = measure({...stock, version: 18, board: {type: "perfboard", cols: 60, rows: 60}, placedAdvancedComponents: [
      {definitionId, ref: "X1", instanceId: "x", rotation: 0, at: [30, 30], rows: 1, cols: 1, ...(footprint ? {footprint} : {})},
    ]});
    return {board, port: board.ports[0]};
  };
  assert.deepEqual([port("phone-jack-mono").port.face, port("phone-jack-mono", 2).port.face], ["right", "left"]);
  assert.deepEqual([port("potentiometer").port.y, port("potentiometer", 2).port.y], [6.76, 9.7]);
  for (const footprint of [undefined, 2]) {
    const {port: pot} = port("potentiometer", footprint);
    const tip = Math.max(...pot.meshSizes.map(solid => solid.reach));
    const through = pot.meshSizes.filter(solid => solid.radius < 3.85);
    // All that reaches the tip fits an 8 mm hole. The can and the plate behind it don't.
    assert.ok(through.some(solid => solid.reach === tip));
    assert.ok(pot.meshSizes.every(solid => solid.radius < 3.85 || solid.reach < tip - 5));
  }
});

test("Fit includes off-board parts and rejects unsafe panel cuts", () => {
  const file = JSON.parse(readFileSync("tests/fixtures/simulation/new-components-case-parts.json", "utf8"));
  const board = measure(file);
  const cut = {shape: "rectangle", face: "front", u: 0, v: 10, width: 12, height: 4};
  const plan = planCase(board, {...DEFAULT_ENCLOSURE, openings: [cut, {...cut, u: 5}, {...cut, v: 0}]});
  assert.ok(board.offBoard > 0);
  assert.ok(plan.depth > board.depth + 20);
  assert.ok(plan.errors.every(Boolean));
});

const {editPanels} = await vite.ssrLoadModule("/src/project-file/edit-panels.ts");
const {enclosureBoard} = await vite.ssrLoadModule("/src/viewer-3d/enclosure/panel.ts");
const {breadboardProject} = await vite.ssrLoadModule("/src/project-file/layouts.ts");
const addDisplay = project => editPanels(project, {action: "add", name: "Display", type: "stripboard", x: 34, y: 3, cols: 14, rows: 11});
const controllerCase = {...DEFAULT_ENCLOSURE, wall: 2.6};
const displayCase = {...DEFAULT_ENCLOSURE, widthOffset: 3, depthOffset: 1, color: "#123456", openings: [
  {face: "lid", shape: "rectangle", width: 8, height: 6, u: 2, v: -1},
  {face: "right", shape: "round", width: 4, height: 4, u: 1, v: 6},
]};

test("Board designs follow panel IDs through renaming, moving, rotating, removal and reuse", () => {
  const pair = addDisplay({...stock, enclosure: controllerCase});
  assert.equal(pair.enclosure, undefined);
  assert.deepEqual(pair.enclosures, {A: controllerCase});
  pair.enclosures.B = displayCase;
  const moved = editPanels(pair, {action: "update", id: "B", x: 52, name: "Screen"});
  assert.deepEqual(moved.enclosures, pair.enclosures);
  const rotate = p => editPanels(p, {action: "update", id: "B", rotate: true});
  const rotated = rotate(moved);
  assert.equal(rotated.enclosures.B.widthOffset, 1);
  assert.deepEqual(rotated.enclosures.B.openings, [
    {face: "lid", shape: "rectangle", width: 6, height: 8, u: 1, v: 2},
    {face: "front", shape: "round", width: 4, height: 4, u: -1, v: 6},
  ]);
  assert.deepEqual(rotate(rotate(rotate(rotated))).enclosures, pair.enclosures);
  const single = editPanels(pair, {action: "remove", id: "A"});
  assert.equal(single.enclosures, undefined);
  assert.deepEqual(single.enclosure, displayCase);
  assert.deepEqual(addDisplay(single).enclosures, {A: displayCase});
  const three = editPanels(pair, {action: "add"});
  const removed = editPanels(three, {action: "remove", id: "B"});
  assert.deepEqual(addDisplay(removed).enclosures, {A: controllerCase});
  assert.deepEqual(pair.enclosures, {A: controllerCase, B: displayCase});
});

test("The reader keeps only valid panel designs, migrates legacy files and excludes breadboard views", () => {
  const pair = addDisplay(stock);
  const read = raw => readProjectFile(JSON.parse(JSON.stringify(raw))).project;
  assert.deepEqual(read({...pair, enclosure: controllerCase}).enclosures, {A: controllerCase});
  assert.equal(read({...pair, enclosures: {A: null, B: [1], C: controllerCase}}).enclosures, undefined);
  const opened = read({...pair, enclosures: {A: {wall: 500}, B: displayCase, C: controllerCase}});
  assert.equal(opened.version, 19);
  assert.deepEqual(opened.enclosures, {A: {...DEFAULT_ENCLOSURE, wall: 6}, B: displayCase});
  assert.deepEqual(read(opened).enclosures, opened.enclosures);
  assert.equal(breadboardProject(opened).enclosures, undefined);
  assert.equal(read({...stock, enclosures: opened.enclosures}).enclosures, undefined);
});

test("Preview and printable solids use only the selected panel, with local parts, cuts and bends", () => {
  const pair = addDisplay(stock);
  const [a, b] = pair.board.panels;
  b.cuts.push([3, 5]);
  pair.pads.push({at: [36, 4], note: "Input"});
  pair.placedStandardComponents.push(
    {ref: "D1", instanceId: "led-a", definitionId: "led", from: [2, 1], to: [3, 1]},
    {ref: "D2", instanceId: "led-b", definitionId: "led", from: [40, 8], to: [41, 8]});
  pair.placedAdvancedComponents.push({ref: "J1", definitionId: "header-pins", at: [35, 10], cols: 3, rows: 1, rotation: 0});
  pair.placedIcs.push({ref: "U1", name: "test", instanceId: "ic", at: [35, 4], pinDescription: {}, widthPin: 4, heightPin: 4, rotation: 0});
  pair.wires.push({from: [2, 2], to: [36, 4]}, {from: [35, 3], via: [[36, 3]], to: [36, 4], side: "bottom"});
  const left = enclosureBoard(pair, a);
  const right = enclosureBoard(pair, b);
  assert.equal(left.external, 1);
  assert.equal(right.external, 1);
  assert.deepEqual(left.board.wires, []);
  assert.deepEqual(right.board.wires, [{from: [1, 0], via: [[2, 0]], to: [2, 1], side: "bottom"}]);
  assert.deepEqual(right.board.pads, [{at: [2, 1], note: "Input"}]);
  assert.deepEqual(right.board.board.cuts, [[3, 5]]);
  assert.deepEqual(right.board.placedIcs[0].at, [1, 1]);
  assert.deepEqual(right.board.placedAdvancedComponents[0].at, [1, 7]);
  assert.deepEqual(right.board.placedStandardComponents[0].from, [6, 5]);
  assert.deepEqual(pair.placedIcs[0].at, [35, 4]);
  for (const [view, id] of [[left, "led-a"], [right, "led-b"]]) {
    const layout = measure(view.board);
    assert.deepEqual(layout.ports.map(port => port.id), [id]);
    const plan = planCase(layout, DEFAULT_ENCLOSURE);
    const parts = buildCase(cad, plan);
    checkMesh(printSTL(parts, plan, "both"), parts.volume);
    parts.base.dispose();
    parts.lid.dispose();
  }
});

test("The editor saves a session in one undo step and restores both designs on undoing board removal", async () => {
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {getItem: () => null, setItem() {}, removeItem() {}}});
  globalThis.matchMedia = () => ({matches: false});
  globalThis.window = {clearTimeout, setTimeout};
  const load = name => vite.ssrLoadModule(`/src/features/${name}.ts`);
  const {loadProject} = await load("project/load-project");
  const {getSaveJson, boardSnapshot} = await load("project/save-project");
  const {saveEnclosures} = await load("project/enclosure");
  const {undo, redo} = await load("project/undo-redo");
  const {changePanels} = await load("panels");
  const {switchLayout} = await load("layouts");
  const designs = {A: controllerCase, B: displayCase};
  loadProject(addDisplay(stock));
  saveEnclosures(designs);
  undo();
  assert.equal(getSaveJson().enclosures, undefined);
  redo();
  assert.deepEqual(getSaveJson().enclosures, designs);
  assert.equal(changePanels({action: "remove", id: "A"}), undefined);
  assert.deepEqual(getSaveJson().enclosure, displayCase);
  assert.equal(getSaveJson().enclosures, undefined);
  undo();
  assert.deepEqual(getSaveJson().enclosures, designs);
  assert.equal(getSaveJson().enclosure, undefined);
  switchLayout("breadboard");
  assert.equal(boardSnapshot().enclosures, undefined);
  assert.deepEqual(getSaveJson().enclosures, designs);
  saveEnclosures({B: displayCase});
  assert.deepEqual(getSaveJson().enclosures, {B: displayCase});
  undo();
  const saved = JSON.parse(JSON.stringify(getSaveJson()));
  loadProject(stock);
  assert.equal(getSaveJson().enclosures, undefined);
  assert.equal(getSaveJson().enclosure, undefined);
  loadProject(saved);
  assert.deepEqual(getSaveJson().enclosures, designs);
});

test("Snap-fit prints two connected solids that seat without overlap and catch when lifted", () => {
  const layouts = [
    [measure(stock), {}],
    [measure({...stock, board: {type: "stripboard", cols: 13, rows: 24}}), {wall: 1.2, tolerance: 0.05, engagement: 0.35, gap: 0.5}],
    [measure({...stock, board: {type: "stripboard", cols: 1, rows: 1}}), {wall: 6, tolerance: 0.8, engagement: 0.7, radius: 20, vents: 24}],
  ];
  const plans = layouts.flatMap(([board, options]) => {
    const settings = {...DEFAULT_ENCLOSURE, closure: "snap", ...options};
    return [planCase(board, settings), snapTestPlan(settings)];
  });
  for (const plan of plans) {
    assert.equal(plan.snapError, "");
    assert.equal(plan.posts.length, 0);
    assert.equal(plan.snaps.length, 2);
    assert.equal(plan.snaps[0].u, plan.snaps[1].u);
    const parts = buildCase(cad, plan);
    checkMesh(printSTL(parts, plan, "both"), parts.volume);
    assert.ok(Math.abs(checkMesh(printSTL(parts, plan, "lid")) - printLayout(plan, "lid").height) < 0.001);
    assert.ok(Math.abs(checkMesh(printSTL(parts, plan, "base")) - plan.seam) < 0.001);

    // Check the actual printable triangles. A freely lifting lid means a missing
    // hook or an oversized window. The unflexed tabs must catch on both sides.
    const solid = mesh => new cad.Manifold(new cad.Mesh({
      numProp: 3, vertProperties: mesh.attributes.position.array, triVerts: mesh.index.array,
    }));
    const base = solid(parts.base), lid = solid(parts.lid);
    const seated = base.intersect(lid);
    const lifted = lid.translate(0, 0, plan.settings.tolerance + 0.5);
    const caught = base.intersect(lifted);
    const basePieces = base.decompose(), lidPieces = lid.decompose(), hooks = caught.decompose();
    try {
      assert.equal(basePieces.length, 1);
      assert.equal(lidPieces.length, 1);
      assert.ok(Math.abs(seated.volume()) < 0.0001);
      assert.equal(hooks.length, 2);
      assert.ok(hooks.every(piece => piece.volume() > 1));
    } finally {
      for (const item of [base, lid, seated, lifted, caught, ...basePieces, ...lidPieces, ...hooks]) item.delete();
      parts.base.dispose();
      parts.lid.dispose();
    }
  }
});

test("Snap test box reproduces the chosen hook reach and leaves travel before each stop", () => {
  for (const engagement of [0.35, 0.5, 0.7]) {
    const plan = snapTestPlan({...DEFAULT_ENCLOSURE, engagement, openings: [
      {shape: "rectangle", face: "front", u: 0, v: 10, width: 40, height: 10},
    ]});
    assert.deepEqual(plan.openings, []);
    assert.deepEqual(plan.snaps.map(tab => tab.face), ["front", "back"]);
    assert.ok(printLayout(plan, "both").depth < 45);
    const parts = buildCase(cad, plan);
    const lid = new cad.Manifold(new cad.Mesh({
      numProp: 3, vertProperties: parts.lid.attributes.position.array, triVerts: parts.lid.index.array,
    }));
    // Measure the actual horizontal sections on either side of the catch.
    const section = depth => {
      const slice = lid.slice(plan.seam - depth);
      const pieces = slice.decompose();
      try { return pieces.map(piece => piece.bounds()).sort((a, b) => a.min[1] - b.min[1]); }
      finally { for (const item of [slice, ...pieces]) item.delete(); }
    };
    try {
      const [front, back] = section(SNAP.shoulder + 0.5);
      const wall = plan.depth / 2 - plan.settings.wall;
      assert.ok(Math.abs(-front.min[1] - wall - engagement) < 0.001);
      assert.ok(Math.abs(back.max[1] - wall - engagement) < 0.001);
      const [first, stop1, stop2, last] = section(SNAP.shoulder - 0.01);
      for (const travel of [stop1.min[1] - first.max[1], last.min[1] - stop2.max[1]]) {
        assert.ok(Math.abs(travel - engagement - 0.4) < 0.002);
      }
      const [root] = section(2.1);
      assert.ok(root.max[1] - root.min[1] > first.max[1] - first.min[1]);
    } finally {
      lid.delete();
      parts.base.dispose();
      parts.lid.dispose();
    }
  }
});

test("Snap tabs move around cutouts and export stops if all opposing pairs are blocked", () => {
  const board = measure(stock);
  const cut = face => ({face, shape: "rectangle", width: 10, height: 6, u: 0, v: 14});
  const snap = openings => planCase(board, {...DEFAULT_ENCLOSURE, closure: "snap", openings});
  assert.deepEqual(snap([]).snaps.map(tab => tab.face), ["front", "back"]);
  assert.deepEqual(snap([cut("front")]).snaps.map(tab => tab.face), ["left", "right"]);
  const shifted = snap([cut("front"), cut("right")]);
  assert.ok(shifted.snaps.every(tab => Math.abs(tab.u) >= 12));
  assert.equal(shifted.snaps.length, 2);
  const parts = buildCase(cad, shifted);
  checkMesh(printSTL(parts, shifted, "both"), parts.volume);
  const blocked = snap([{...cut("front"), width: 65}, {...cut("right"), width: 46}]);
  assert.deepEqual(blocked.errors, ["", ""]);
  assert.equal(blocked.snaps.length, 0);
  assert.match(blocked.snapError, /opposing tabs/);
  assert.throws(() => printSTL(buildCase(cad, blocked), blocked, "both"), /opposing tabs/);
});

test("Snap closures, clearances and hook depths round-trip independently, including older files", () => {
  const design = {...DEFAULT_ENCLOSURE, closure: "snap", tolerance: 0.35, engagement: 0.45};
  const read = raw => readProjectFile(JSON.parse(JSON.stringify(raw))).project;
  assert.deepEqual(read({...stock, enclosure: design}).enclosure, design);
  const pair = addDisplay({...stock, enclosure: design});
  pair.enclosures.B = {...DEFAULT_ENCLOSURE, closure: "rim"};
  assert.deepEqual(read(pair).enclosures, pair.enclosures);
  assert.equal(readEnclosure({closure: "snap"}).engagement, 0.5);
  assert.equal(readEnclosure({engagement: 0}).engagement, 0.35);
  assert.equal(readEnclosure({engagement: 50}).engagement, 0.7);
  assert.equal(readEnclosure({closure: "unknown"}).closure, "screws");
});

test("Sliding lid clears the removable frame throughout travel and prints three closed parts", () => {
  const board = measure(stock);
  for (const options of [{}, {widthOffset: 29.9, depthOffset: 1.57}, {wall: 1.2, tolerance: 0.05}, {wall: 6, tolerance: 0.8, radius: 20}]) {
    const settings = {...DEFAULT_ENCLOSURE, closure: "slide", edges: true, ...options};
    assert.deepEqual(readEnclosure(settings), settings);
    const plan = planCase(board, settings);
    assert.equal(plan.slideError, "");
    if (!options.widthOffset) {
      const bed = printLayout(plan, "both");
      assert.ok(Math.max(bed.width, bed.depth) < 200);
    }
    assert.equal(plan.pegs.length, 4);
    assert.equal(plan.mounts.length, 0);
    const parts = buildCase(cad, plan);
    const all = [];
    const keep = item => { all.push(item); return item; };
    try {
      checkMesh(printSTL(parts, plan, "both"), parts.volume);
      const [base, lid, frame] = ["base", "lid", "frame"].map(key => {
        const mesh = parts[key];
        assert.ok(Math.abs(checkMesh(printSTL(parts, plan, key)) - printLayout(plan, key).height) < 0.001);
        const solid = keep(new cad.Manifold(new cad.Mesh({
          numProp: 3, vertProperties: mesh.attributes.position.array, triVerts: mesh.index.array,
        })));
        assert.equal(solid.decompose().map(keep).length, 1);
        return solid;
      });
      const overlap = (a, b) => Math.abs(keep(a.intersect(b)).volume());
      for (const fraction of [0, 0.1, 0.5, 0.9, 1]) {
        const moving = keep(lid.translate(0, -plan.depth * fraction, 0));
        assert.ok(overlap(base, moving) < 0.001);
        assert.ok(overlap(frame, moving) < 0.001);
        assert.ok(overlap(base, keep(frame.translate(0, 0, plan.height * fraction))) < 0.001);
      }
      assert.ok(overlap(base, keep(lid.translate(0, 0, 1.9))) > 1, "rails capture the panel");
      assert.ok(overlap(base, keep(lid.translate(0, 1, 0))) > 1, "rear wall stops the panel");
      assert.ok(overlap(lid, keep(frame.translate(0, 0, 0.5))) > 1, "panel captures the frame");
    } finally {
      all.forEach(item => item.delete());
      parts.base.dispose(); parts.lid.dispose(); parts.frame.dispose();
    }
  }
});

test("Sliding cases skip the frame on standoffs and reject an unsupported frame", () => {
  const board = measure(stock);
  const settings = {...DEFAULT_ENCLOSURE, closure: "slide"};
  const plan = planCase(board, settings);
  assert.equal(plan.frame, undefined);
  assert.equal(plan.mounts.length, 4);
  const parts = buildCase(cad, plan);
  checkMesh(printSTL(parts, plan, "both"), parts.volume);
  assert.throws(() => printSTL(parts, plan, "frame"), /No retaining frame/);
  const blocked = planCase({...board, obstacles: {...board.obstacles,
    above: [{x0: -100, x1: 100, z0: -100, z1: 100}]}}, {...settings, edges: true});
  assert.match(blocked.slideError, /feet/);
  assert.throws(() => printSTL(parts, blocked, "both"), /feet/);
  parts.base.dispose(); parts.lid.dispose();
});

test("Frame arms move around lid holes and linked lenses stay below the sliding panel", () => {
  const board = measure({...stock, placedStandardComponents: [
    {definitionId: "led", ref: "D1", instanceId: "lamp", from: [10, 8], to: [11, 8]},
  ]});
  const settings = {...DEFAULT_ENCLOSURE, closure: "slide", edges: true, gap: 12, headroom: 1};
  const empty = planCase(board, settings);
  const lens = {face: "lid", shape: "round", u: 0, v: 0, width: 5.5, height: 5.5, follow: "lamp"};
  const cut = {face: "lid", shape: "round", u: 39, v: 22.5, width: 2, height: 2};
  const fitted = planCase(board, {...settings, openings: [lens, cut]});
  assert.deepEqual(fitted.errors, ["", ""]);
  assert.equal(fitted.slideError, "");
  assert.equal(fitted.seam, empty.seam);
  assert.ok(fitted.seam >= fitted.boardY + board.above + 3 - 0.001);
  assert.equal(fitted.pegs.length, 4);
  const blocks = arm => arm.x0 < cut.u + 1 && arm.x1 > cut.u - 1 && arm.z0 < cut.v + 1 && arm.z1 > cut.v - 1;
  assert.ok(empty.frame.arms.some(blocks));
  assert.ok(!fitted.frame.arms.some(blocks));
});

test("Sliding print preview matches the exact STL footprint for individual and combined parts", () => {
  for (const [cols, rows] of [[24, 18], [50, 8], [8, 50]]) {
    const board = measure({...stock, board: {type: "stripboard", cols, rows}});
    const plan = planCase(board, {...DEFAULT_ENCLOSURE, closure: "slide", edges: true});
    const parts = buildCase(cad, plan);
    try {
      for (const key of ["both", "base", "lid", "frame"]) {
        const bed = printLayout(plan, key);
        const data = new DataView(printSTL(parts, plan, key));
        for (const [axis, size] of [[0, bed.width], [4, bed.depth]]) {
          let min = Infinity, max = -Infinity;
          for (let t = 0; t < data.getUint32(80, true); t++) {
            for (const offset of [12, 24, 36]) {
              const value = data.getFloat32(84 + 50 * t + offset + axis, true);
              min = Math.min(min, value);
              max = Math.max(max, value);
            }
          }
          assert.ok(Math.abs(max - min - size) < 0.001);
          assert.ok(Math.abs(max + min) < 0.001);
        }
      }
    } finally {
      parts.base.dispose(); parts.lid.dispose(); parts.frame.dispose();
    }
  }
});

test("Board screw presets and custom pilots cut the selected diameters, with an intact floor", () => {
  const board = measure(stock);
  const design = {...DEFAULT_ENCLOSURE, postDiameter: 6, lift: 7};
  const empty = buildCase(cad, planCase(board, {...design, supports: false}));
  for (const [boardScrew, pilot] of [["M2", 1.6], ["M2.5", 2.05], ["M3", 2.5], [2.28, 2.28]]) {
    const plan = planCase(board, {...design, boardScrew});
    assert.equal(plan.mountError, "");
    assert.equal(plan.mounts.length, 4);
    const parts = buildCase(cad, plan);
    const added = parts.volume - empty.volume;
    // The modeller uses inscribed 40-sided cylinders for both bores.
    const expected = 4 * plan.lift * 20 * Math.sin(Math.PI / 20) * (3 ** 2 - (pilot / 2) ** 2);
    assert.ok(Math.abs(added - expected) < 0.001);
    assert.deepEqual(parts.lid.attributes.position.array, empty.lid.attributes.position.array);
    checkMesh(printSTL(parts, plan, "both"), parts.volume);
    parts.base.dispose(); parts.lid.dispose();
  }
  empty.base.dispose(); empty.lid.dispose();
});

test("Standoffs move and disable independently, follow measured spacing and rotate with their board", () => {
  const board = measure(stock);
  const standoffs = DEFAULT_ENCLOSURE.standoffs.map((post, i) => ({
    enabled: i !== 1, dx: i === 3 ? 5 : 0, dz: i === 3 ? 4 : 0,
  }));
  const design = {...DEFAULT_ENCLOSURE, standoffs, boardScrew: 2.1, postDiameter: 5.2, closure: "slide"};
  const plan = planCase(board, design);
  assert.deepEqual(plan.mounts, [{x: 32.6, z: 22.6}, {x: 32.6, z: -22.6}, {x: -27.6, z: -18.6}]);
  assert.equal(planCase(board, {...design, holeWidthOffset: -2}).mounts[2].x, -26.6);
  assert.equal(planCase(board, {...design, edges: true}).mounts.length, 0);
  const parts = buildCase(cad, plan);
  checkMesh(printSTL(parts, plan, "base"));
  parts.base.dispose(); parts.lid.dispose();
  const pair = addDisplay({...stock, enclosure: design});
  pair.enclosures.B = {...DEFAULT_ENCLOSURE, boardScrew: "M2.5"};
  assert.deepEqual(readProjectFile(JSON.parse(JSON.stringify(pair))).project.enclosures, pair.enclosures);
  const rotate = p => editPanels(p, {action: "update", id: "A", rotate: true});
  const turned = rotate(pair);
  assert.deepEqual(turned.enclosures.A.standoffs[2], {enabled: true, dx: -4, dz: 5});
  assert.equal(turned.enclosures.A.standoffs[3].enabled, false);
  assert.deepEqual(rotate(rotate(rotate(turned))).enclosures, pair.enclosures);
});

test("Post validation blocks invalid geometry, respects occupied locations and ignores disabled posts", () => {
  const board = measure(stock);
  const custom = (dx, dz, enabled = true) => DEFAULT_ENCLOSURE.standoffs.map((p, i) => i ? p : {dx, dz, enabled});
  for (const patch of [{postDiameter: 4, boardScrew: 4}, {standoffs: custom(-65.2, 0)},
    {standoffs: custom(6, 0)}, {postDiameter: 10, gap: 0.5}]) {
    const plan = planCase(board, {...DEFAULT_ENCLOSURE, ...patch});
    assert.ok(plan.mountError);
    assert.throws(() => printSTL({}, plan, "both"), /standoff|diameter/);
  }
  const off = planCase(board, {...DEFAULT_ENCLOSURE, standoffs: custom(6, 0, false)});
  assert.equal(off.mountError, "");
  assert.equal(off.mounts.length, 3);
  const near = {...board, obstacles: {above: [], below: [{x0: 29.6, x1: 29.8, z0: 22, z1: 23}]}};
  assert.equal(planCase(near, DEFAULT_ENCLOSURE).mounts.length, 4);
  assert.equal(planCase(near, {...DEFAULT_ENCLOSURE, postDiameter: 6}).mounts.length, 3);
  assert.equal(planCase(near, {...DEFAULT_ENCLOSURE, standoffs: custom(-3, 0)}).sites[0].occupied, true);
  assert.deepEqual(readEnclosure({closure: "screws"}), DEFAULT_ENCLOSURE);
  const parsed = readEnclosure({boardScrew: 100, postDiameter: -5, standoffs: [null, {enabled: false, dx: 9000, dz: NaN}, {}, {}, {}]});
  assert.deepEqual([parsed.boardScrew, parsed.postDiameter, parsed.standoffs.length], [8, 3, 4]);
  assert.deepEqual(parsed.standoffs[1], {enabled: false, dx: 1500, dz: 0});
});
