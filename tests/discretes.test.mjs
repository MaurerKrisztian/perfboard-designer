import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {after, test} from "node:test";
import {Box3, Vector3} from "three";
import {createServer} from "vite";

const vite = await createServer({configFile: false, server: {middlewareMode: true, hmr: false, watch: {ignored: ["**/demo/**"]}}, optimizeDeps: {disabled: true}});
after(() => vite.close());
const load = name => vite.ssrLoadModule(`/src/${name}.ts`);
const {DISCRETES} = await load("parts/discretes");
const {getAdvancedComponentDefinition} = await load("parts/advanced-component-definitions");
const {PART_ART} = await load("board-render/artists/part-art");
const {buildCatalogPart} = await load("viewer-3d/build-catalog-parts");
const {BoardFrame, SceneKit, PITCH, LEAD_TIP_Y} = await load("viewer-3d/scene-kit");
const {symbolReversed} = await load("parts/part-symbols");

test("Through-hole packages have artwork and a model with a lead at each declared hole", t => {
  globalThis.document = {createElement: () => ({getContext: () => null})};
  const kit = new SceneKit(new BoardFrame({cols: 30, rows: 20, type: "perfboard"}));
  t.after(() => { delete globalThis.document; kit.dispose(); });
  assert.equal(DISCRETES.length, 15);
  for (const def of DISCRETES) {
    const {id, pinOffsets, bodyOutline} = def;
    assert.equal(getAdvancedComponentDefinition(id), def);
    assert.ok(PART_ART[id + ".svg"], id);
    const svg = readFileSync(`assets/icons/components/${id}.svg`, "utf8");
    assert.match(svg, /<svg/);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/);
    const model = buildCatalogPart(kit, {definitionId: id}, def, pinOffsets);
    assert.ok(model, id);
    const bounds = new Box3().setFromObject(model, true);
    assert.ok(bounds.min.x >= bodyOutline[0].dx * PITCH - 0.1 && bounds.max.x <= bodyOutline[1].dx * PITCH + 0.1, id);
    assert.ok(Math.max(-bounds.min.z, bounds.max.z) <= bodyOutline[2].dy * PITCH + 0.1, id);
    if (id === "toroidal-inductor-upright") {
      assert.deepEqual(pinOffsets, [{dx: 0, dy: 0}, {dx: 2, dy: 0}]);
      assert.ok(Math.abs(bounds.max.y - 16.8) < 0.1);
      assert.ok(Math.abs(bounds.max.z - bounds.min.z - 6.06) < 0.1);
    }
    const tips = [];
    model.traverse(mesh => {
      if (!mesh.isMesh) return;
      const positions = mesh.geometry.getAttribute("position");
      const point = new Vector3();
      for (let i = 0; i < positions.count; i++) {
        point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
        if (point.y <= LEAD_TIP_Y + 0.01) tips.push(point.clone());
      }
    });
    for (const {dx, dy} of pinOffsets) {
      assert.ok(Number.isInteger(dx) && Number.isInteger(dy));
      assert.ok(tips.some(p => Math.hypot(p.x - dx * PITCH, p.z - dy * PITCH) < 0.5), id);
    }
  }
});

test("Polarized symbols follow package markings", () => {
  for (const [id, reverse] of [["ir-led", true], ["photodiode", true], ["tvs-diode", false], ["supercapacitor", true], ["tantalum-capacitor", false]]) {
    const def = getAdvancedComponentDefinition(id);
    assert.equal(symbolReversed(def.symbol, def.pinLabels[0]), reverse, id);
  }
});
