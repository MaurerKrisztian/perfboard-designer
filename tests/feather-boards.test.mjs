import assert from "node:assert/strict";
import {after, test} from "node:test";
import {createServer} from "vite";

// Adafruit's Feathers share one shape: 16 pins down the left, 12 up the right that start four holes lower,
// 0.8″ apart. Where a pin is on a real one, by the name printed there.

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: "**/*"}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {ADVANCED_COMPONENT_DEFINITIONS} = await load("parts/advanced-component-definitions");
const {isPowerName} = await load("project-file/nets");
const {datasheetFor} = await load("parts/datasheets");
const {BREAKOUT_LOOKS} = await load("viewer-3d/parts/breakout-module");
const FEATHERS = ADVANCED_COMPONENT_DEFINITIONS.filter(({id}) => id.startsWith("feather-"));

test("Every Feather has the shared 28-pin layout, its power pins in the same places", () => {
  assert.equal(FEATHERS.length, 8);
  for (const {id, pinOffsets, pinLabels} of FEATHERS) {
    assert.equal(pinOffsets.length, 28, id);
    assert.equal(pinLabels.length, 28, id);
    assert.deepEqual(pinOffsets, [
      ...Array.from({length: 16}, (_, dy) => ({dx: 0, dy})),
      ...Array.from({length: 12}, (_, i) => ({dx: 8, dy: 15 - i})),
    ], id);
    const holes = pinOffsets.map(({dx, dy}) => `${dx},${dy}`);
    assert.equal(new Set(holes).size, 28, id);
    const at = (dx, dy) => pinLabels[holes.indexOf(`${dx},${dy}`)];
    assert.deepEqual([at(0, 0), at(0, 1), at(0, 3), at(0, 4)], ["RST", "3V3", "GND", "A0"], id);
    assert.deepEqual([at(8, 4), at(8, 5), at(8, 6), at(8, 7)], ["VBAT", "EN", "VBUS", "D13"], id);
    assert.equal(at(8, 3), undefined, id);
    assert.ok(["3V3", "GND", "VBAT", "VBUS"].every(isPowerName), id);
  }
});

test("Every Feather has its 3D look and a guide with its pins", () => {
  for (const {id} of FEATHERS) {
    assert.ok(BREAKOUT_LOOKS[id], id);
    assert.ok(datasheetFor({kind: "advanced-component", definitionId: id}), id);
  }
});
