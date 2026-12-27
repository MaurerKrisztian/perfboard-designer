import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {getIcDefinition} = await load("parts/ic-definitions");
const {HOLE_PITCH_MM} = await load("parts/pitch");
const {partPins} = await load("project-file/pin-positions");
const {partList} = await load("project-file/part-list");
const {readProjectFile} = await load("project-file/read-project-file");
const {headerPitch} = await load("project-file/breadboard-modules");
const {boardPicture} = await load("board-render/artists/ic-package/module-shape");
const {datasheetFor} = await load("parts/datasheets");

// Header centres in mm, measured across and from first to last pin. Sources in docs/component-footprints.md.
// The legacy V1 is a compatibility check. The asymmetric Feather headers have their own tests.
const boards = [
  ["esp32-devkit-v1-30", 25.40, 35.56, 30],
  ["esp32-devkit-v1-30-narrow", 22.86, 35.56, 30],
  ["esp32-devkitc-38", 25.40, 45.72, 38],
  ["esp32-s3-devkitc", 22.86, 53.34, 44],
  ["esp32-c3-devkitm", 22.86, 35.56, 30],
  ["seeed-xiao", 15.24, 15.24, 14],
];

test("ESP32 headers land on every specified hole in all four orientations", () => {
  assert.equal(HOLE_PITCH_MM, 2.54);
  for (const [id, width, length, count] of boards) {
    const {name, category, widthPin, heightPin, pinDescription} = getIcDefinition(id);
    const across = widthPin - 1, along = heightPin - 1;
    const mm = steps => Number((steps * HOLE_PITCH_MM).toFixed(2));
    assert.deepEqual([mm(across), mm(along), 2 * heightPin], [width, length, count], id);
    assert.equal(Object.keys(pinDescription).length, count, id);
    for (const rotation of [0, 90, 180, 270]) {
      const ic = {
        ref: "U1", name, category, pinDescription, at: [3, 5], rotation,
        widthPin: rotation % 180 ? heightPin : widthPin, heightPin: rotation % 180 ? widthPin : heightPin,
      };
      assert.equal(headerPitch(ic, "half"), across, id);
      assert.equal(boardPicture(ic)?.id, id);
      const [{pins}] = partPins({placedIcs: [ic], placedAdvancedComponents: [], placedStandardComponents: []});
      assert.equal(pins.length, count, id);
      for (let i = 0; i <= along; i++) {
        const [left, right] = [
          [[0, i], [across, i]], [[along - i, 0], [along - i, across]],
          [[across, along - i], [0, along - i]], [[i, across], [i, 0]],
        ][rotation / 90];
        for (const [pin, [x, y]] of [[i + 1, left], [count - i, right]]) {
          assert.deepEqual(pins[pin - 1], {pin, label: pinDescription[pin], at: [3 + x, 5 + y]}, `${id} pin ${pin} at ${rotation}°`);
        }
      }
    }
  }
});

test("An existing 30-pin V1 keeps its header holes, labels, picture and datasheet", () => {
  const {pinDescription} = getIcDefinition("esp32-devkit-v1-30");
  assert.deepEqual(getIcDefinition("esp32-devkit-v1-30-narrow").pinDescription, pinDescription);
  const {project} = readProjectFile({
    version: 17, board: {type: "perfboard", cols: 20, rows: 20},
    placedIcs: [{ref: "U1", name: "ESP32 DevKit V1 (30-pin)", at: [1, 2], widthPin: 10, heightPin: 15, rotation: 0, pinDescription}],
  });
  const [ic] = project.placedIcs;
  const [{pins}] = partPins(project);
  assert.deepEqual(pins[15], {pin: 16, label: "3V3", at: [10, 16]});
  assert.deepEqual(pins[29], {pin: 30, label: "D23", at: [10, 2]});
  assert.equal(partList(project)[0].category, "modules.dev-boards");
  assert.equal(boardPicture(ic)?.id, "esp32-devkit-v1-30-narrow");
  assert.equal(datasheetFor({kind: "ic", name: ic.name})?.about, "ESP32-WROOM-32");
});

const {checkBoard, problemPlaces} = await load("project-file/board-checks");
const {resolveEsp32Width} = await load("project-file/esp32-width");
const {emptyBreadboard} = await load("project-file/layouts");
const widthError = project => checkBoard(project).find(p => p.kind === "esp32-header-width");

function legacy(rotation = 0) {
  const {pinDescription, category} = getIcDefinition("esp32-devkit-v1-30");
  return readProjectFile({
    version: 17, board: {type: "perfboard", cols: 24, rows: 24},
    placedIcs: [{ref: "U1", instanceId: "v1", name: "ESP32 DevKit V1 (30-pin)", at: [3, 4], rotation,
      widthPin: rotation % 180 ? 15 : 10, heightPin: rotation % 180 ? 10 : 15, category, pinDescription}],
  }).project;
}

test("Legacy V1 error offers persistent narrow confirmation or widening with attached wires", () => {
  for (const rotation of [0, 90, 180, 270]) {
    const project = legacy(rotation);
    const [{pins}] = partPins(project);
    project.wires.push({from: pins[29].at, to: [[21, 4], [17, 21], [1, 18], [3, 1]][rotation / 90], color: "#123456"});
    const error = widthError(project);
    assert.equal(error.level, "error");
    assert.equal(problemPlaces(error, project).holes.length, 30);
    const kept = resolveEsp32Width(project, "v1", 10);
    assert.deepEqual(partPins(kept)[0].pins, pins);
    assert.equal(widthError(readProjectFile(kept).project), undefined);
    const wider = resolveEsp32Width(project, "v1", 11);
    const [part] = partPins(wider);
    assert.deepEqual(part.pins[0], pins[0]);
    assert.notDeepEqual(part.pins[29].at, pins[29].at);
    assert.deepEqual(wider.wires[0].from, part.pins[29].at);
    assert.equal(widthError(readProjectFile(wider).project), undefined);
    assert.equal(resolveEsp32Width(wider, "v1", 11), undefined);
    assert.deepEqual(widthError(project), error);
  }
});

test("Widening tries the opposite side and refuses to merge unrelated wiring", () => {
  const project = legacy();
  project.wires.push({from: [13, 4], to: [20, 4], color: "#123456"});
  assert.deepEqual(resolveEsp32Width(project, "v1", 11).placedIcs[0].at, [2, 4]);
  project.wires.push({from: [2, 4], to: [1, 4], color: "#123456"});
  assert.equal(resolveEsp32Width(project, "v1", 11), undefined);
  assert.equal(project.placedIcs[0].widthPin, 10);
});

test("Both layouts and future placements change together", () => {
  const project = legacy();
  project.breadboard = {...emptyBreadboard("half"), placedIcs: legacy(90).placedIcs};
  const {name, widthPin, heightPin, pinDescription} = project.placedIcs[0];
  const part = {kind: "ic", name, widthPin, heightPin, pinDescription};
  const component = {id: "v1", ref: "U1", name, part, pins: []};
  project.requirements = {components: [component], nets: [], unused: []};
  project.schematic = {symbols: [component], wires: []};
  const fixed = resolveEsp32Width(project, "v1", 11);
  assert.equal(fixed.placedIcs[0].widthPin, 11);
  assert.equal(fixed.breadboard.placedIcs[0].heightPin, 11);
  assert.equal(fixed.schematic.symbols[0].part.widthPin, 11);
  assert.equal(fixed.requirements.components[0].part.widthPin, 11);
  project.breadboard.placedIcs[0].name = "Another board";
  assert.equal(resolveEsp32Width(project, "v1", 11), undefined);
  assert.equal(project.placedIcs[0].widthPin, 10);
});

test("One editor action changes both placements and wires, with undo and redo", async () => {
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {getItem: () => null, setItem() {}, removeItem() {}}});
  globalThis.matchMedia = () => ({matches: false});
  globalThis.window = {clearTimeout, setTimeout};
  const {loadProject} = await load("features/project/load-project");
  const {getSaveJson} = await load("features/project/save-project");
  const {fixEsp32Width} = await load("features/esp32-width");
  const {undo, redo} = await load("features/project/undo-redo");
  const project = legacy();
  project.breadboard = {...emptyBreadboard("half"), placedIcs: legacy(90).placedIcs};
  project.wires.push({from: [12, 4], to: [21, 4], color: "#123456"});
  loadProject(project);
  const {catalogItems} = await load("ui/catalog/catalog-items");
  const v1Names = () => catalogItems().filter(item => item.name.startsWith("ESP32 DevKit V1")).map(item => item.name);
  const available = ["ESP32 DevKit V1 (30-pin, 11×15)"];
  const boards = catalogItems().filter(item => item.categoryId === "modules.dev-boards");
  for (const board of boards) assert.match(board.name, /\d+×\d+\)$/, board.name);
  for (const name of ["ESP32 DevKitC (38-pin, 11×19)", "ESP32-S3 DevKitC-1 (44-pin, 10×22)",
    "ESP32-C3 DevKitM-1 (30-pin, 10×15)", "Adafruit Feather ESP32-S3 (9×16)", "Arduino Pro Mini (7×12)"]) {
    assert.ok(boards.some(board => board.name === name), name);
  }
  const v1 = boards.find(board => board.name === available[0]);
  assert.equal(v1.plan().name, getIcDefinition("esp32-devkit-v1-30").name);
  const {searchCatalog} = await load("ui/catalog/catalog-search");
  assert.ok(searchCatalog("11x15", boards).some(result => result.item === v1));
  assert.deepEqual(v1Names(), available);
  const original = getSaveJson();
  fixEsp32Width("v1", 11);
  const fixed = getSaveJson();
  assert.equal(fixed.placedIcs[0].widthPin, 11);
  assert.equal(fixed.breadboard.placedIcs[0].heightPin, 11);
  assert.deepEqual(fixed.wires[0].from, [13, 4]);
  undo();
  assert.deepEqual(getSaveJson(), original);
  redo();
  assert.deepEqual(getSaveJson(), fixed);
  undo();
  fixEsp32Width("v1", 10);
  loadProject(getSaveJson());
  assert.equal(getSaveJson().placedIcs[0].name, getIcDefinition("esp32-devkit-v1-30-narrow").name);
  assert.deepEqual(v1Names(), available);
});

test("The dedicated female header follows its ESP32 pin row", () => {
  const project = legacy();
  project.placedAdvancedComponents = [3, 12].map((x, i) => ({
    ref: "J" + (i + 1), definitionId: "female-header", at: [x, 4], rotation: 0, rows: 15, cols: 1,
  }));
  const fixed = resolveEsp32Width(project, "v1", 11);
  assert.deepEqual(fixed.placedAdvancedComponents.map(p => p.at), [[3, 4], [13, 4]]);
});
