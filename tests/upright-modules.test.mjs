import assert from "node:assert/strict";
import {after, test} from "node:test";
import {Box3} from "three";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {ADVANCED_COMPONENT_DEFINITIONS} = await load("parts/advanced-component-definitions");
const {advancedPartShape} = await load("parts/part-geometry");
const {readProjectFile} = await load("project-file/read-project-file");
const {partPins} = await load("project-file/pin-positions");
const {checkBoard} = await load("project-file/board-checks");
const {prepareRoute} = await load("project-file/autoroute/route-model");
const {readAutorouteOptions} = await load("project-file/autoroute/options");
const {forWholeLayout} = await load("project-file/autoplace/from-scratch");
const {autoplace} = await load("project-file/autoplace/autoplace");
const {billOfMaterials} = await load("project-file/part-list");
const {buildSteps, describeBuildSteps} = await load("project-file/build-order");
const {gridToPx} = await load("project-file/grid");
const {BoardFrame, SceneKit, FEMALE_HEADER_HEIGHT} = await load("viewer-3d/scene-kit");
const {buildAdvancedPart} = await load("viewer-3d/build-advanced-parts");
const {viewerAdvancedPart} = await load("viewer-3d/project-data");

function board(overrides = {}) {
  const part = {ref: "M1", instanceId: "m1", definitionId: "hc-05", at: [6, 15], rotation: 0, rows: 1, cols: 1, ...overrides};
  return readProjectFile({
    version: 16, board: {type: "perfboard", cols: 20, rows: 20}, pads: [], wires: [],
    placedIcs: [], placedStandardComponents: [], placedAdvancedComponents: [part], customIcs: [],
  }).project;
}

test("Upright is opt-in, limited to supported modules and keeps all numbered pins in place", () => {
  for (const options of [{}, {upright: "true"}, {definitionId: "esp-01", upright: true}, {definitionId: "hc-sr04", upright: true}]) {
    assert.equal(board(options).placedAdvancedComponents[0].upright, undefined);
  }
  for (const def of ADVANCED_COMPONENT_DEFINITIONS.filter(def => def.uprightBody)) {
    assert.ok(def.pinOffsets.every(({dx, dy}, i) => dx === i && dy === 0), def.id);
    for (const rotation of [0, 90, 180, 270]) {
      const placement = {at: [20, 20], rotation, rows: 1, cols: 1};
      const flat = advancedPartShape(def, placement);
      const vertical = advancedPartShape(def, {...placement, upright: true});
      assert.deepEqual(vertical.pins, flat.pins);
      const depth = box => rotation % 180 ? box.right - box.left : box.bottom - box.top;
      assert.ok(depth(vertical.body) < depth(flat.body), def.id);
    }
  }
});

test("Standing up frees the old body and reserves room in front for the battery", () => {
  const project = board({definitionId: "ds3231-module"});
  const rtc = project.placedAdvancedComponents[0];
  const options = readAutorouteOptions({});
  const covered = row => prepareRoute(project, options).covered[row * 20 + 8] >= 0;
  assert.ok(covered(6));
  const other = {ref: "J1", definitionId: "header-pins", at: [8, 6], rotation: 0, rows: 1, cols: 1};
  project.placedAdvancedComponents.push(other);
  const overlap = () => checkBoard(project).some(issue => issue.kind === "parts-overlap");
  assert.ok(overlap());
  const pins = partPins(project)[0].pins;
  rtc.upright = true;
  assert.deepEqual(partPins(project)[0].pins, pins);
  assert.ok(!overlap());
  assert.ok(!covered(7));
  assert.ok(covered(17));
  other.at = [8, 17];
  assert.ok(overlap());
});

test("Whole layout uses the upright footprint on a board too small for a flat HC-05", () => {
  const project = board({upright: true, at: [2, 1]});
  project.board = {type: "perfboard", cols: 10, rows: 6};
  project.requirements = {
    components: [{id: "m1", ref: "M1", name: "HC-05", pins: partPins(project)[0].pins,
      part: {kind: "advanced-component", definitionId: "hc-05"}}], nets: [], unused: [],
  };
  const result = autoplace(forWholeLayout(project), {effort: "fast", spacing: "compact"});
  assert.equal(result.parts[0].entry.upright, true);
});

test("The BOM and guide distinguish right-angle pins, sockets and bent legs", () => {
  for (const mounting of ["headers", "removable", "wire-legs"]) {
    const project = board({mounting, upright: true});
    const rows = billOfMaterials(project).map(row => row.part);
    const words = [...describeBuildSteps(buildSteps(project), project).values()].map(item => item.what).join(" ");
    assert.match(words, /upright/);
    assert.equal(rows.some(name => name.startsWith("Right-angle male")), mounting !== "wire-legs");
    assert.equal(rows.some(name => name.startsWith("Female header")), mounting === "removable");
    assert.match(words, mounting === "wire-legs" ? /wire legs bent/ : /right-angle male/);
  }
});

test("An upright module plugged into an existing socket needs just one male strip", () => {
  const project = board({upright: true, mounting: "removable"});
  project.placedAdvancedComponents.push({ref: "J1", definitionId: "female-header", at: [6, 15], rotation: 0, rows: 1, cols: 6});
  const hardware = billOfMaterials(project).filter(row => row.hardwareIcon);
  assert.equal(hardware.length, 1);
  assert.match(hardware[0].part, /Right-angle male/);
  const words = describeBuildSteps(buildSteps(project), project);
  assert.match(words.get("chip:m1").what, /upright.*J1/);
});

test("The populated 3D board stands inside its footprint and lifts by one socket when removable", t => {
  // Label textures can be blank when measuring the meshes outside a browser.
  globalThis.document = {createElement: () => ({getContext: () => null})};
  const kit = new SceneKit(new BoardFrame(board().board));
  t.after(() => { delete globalThis.document; kit.dispose(); });
  for (const def of ADVANCED_COMPONENT_DEFINITIONS.filter(def => def.uprightBody)) {
    const project = board({definitionId: def.id, upright: true});
    const part = project.placedAdvancedComponents[0];
    const {body} = partPins(project)[0];
    const bounds = mounting => new Box3().setFromObject(buildAdvancedPart(kit, viewerAdvancedPart({...part, mounting})));
    const standing = bounds("headers");
    assert.ok(standing.max.y > 10, def.id);
    assert.ok(standing.min.z >= kit.frame.z(gridToPx(body.top)) - 0.01, def.id);
    assert.ok(standing.max.z <= kit.frame.z(gridToPx(body.bottom)) + 0.01, def.id);
    assert.ok(standing.min.x >= kit.frame.x(gridToPx(body.left)) - 0.01, def.id);
    assert.ok(standing.max.x <= kit.frame.x(gridToPx(body.right)) + 0.01, def.id);
    assert.ok(Math.abs(bounds("removable").max.y - standing.max.y - FEMALE_HEADER_HEIGHT) < 0.01, def.id);
  }
});
