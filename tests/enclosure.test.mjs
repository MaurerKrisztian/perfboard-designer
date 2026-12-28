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
const {measureBoard, planCase} = await vite.ssrLoadModule("/src/viewer-3d/enclosure/fit.ts");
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
