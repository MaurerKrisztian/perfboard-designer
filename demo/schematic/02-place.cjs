const assert = require("node:assert/strict");
const { narrator } = require("../lib/narrator.cjs");
const { readExample } = require("../lib/moves.cjs");
const ov = require("../lib/overlays.cjs");
const { closeUp } = require("./camera.cjs");
const { load, save, options } = require("./project.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("555 LED blinker", load("drawing"));
  await page.click("#showSchematicBtn");
  await d.wait(450);
  await d.glideTo(667, 448, 1);
  // Only the hole locations come from the example. Place them supplies the parts and their values.
  const example = readExample("examples/perfboard-555-blinker.json");
  const parts = [...example.placedIcs, ...example.placedStandardComponents, ...example.placedAdvancedComponents];
  const req = () => page.evaluate(() => window.__perfboard.requirements());
  const point = async (hole, steps = 18) => {
    const p = await d.hole(...hole);
    await d.glideTo(p.x, p.y, steps);
  };
  const place = async (ref, preview = 0) => {
    assert.equal((await req()).placing, ref);
    const part = parts.find((p) => p.ref === ref);
    for (const hole of part.at ? [part.at] : [part.from, part.to]) {
      await point(hole);
      await d.wait(180 + preview);
      await page.mouse.down();
      await page.mouse.up();
      await d.wait(300);
    }
    assert(!(await req()).toPlace.includes(ref), "Could not place " + ref);
  };
  assert.equal((await req()).toPlace.length, 11);
  d.rollCamera();
  const n = narrator(d, "02-place");
  await n.chapter("Place the parts", { num: 2, sub: "From schematic to perfboard", atEdge: true });
  await d.wait(450);
  await n.line("transfer");
  await d.glideToElement(page.locator(".schematic-progress-rows"), 30);
  await d.wait(900);
  await d.glideTo(995, 265, 12);
  await n.leaving(3750);
  await closeUp(d, 1040, 226, 1.65, 1850);
  await n.line("timer");
  await d.click(".schematic-progress .reqs-to-place-head button");
  await point([7, 4], 20);
  await d.wait(500);
  await point([10, 6], 20);
  await n.leaving(1700);
  await place("U1", 250);

  await n.line("capacitor");
  await d.wait(400);
  await point([17, 9]);
  await d.wait(550);
  await place("C1", 650);
  await d.glideToElement(page.locator(".reqs-to-place-list"), 18);
  // Let the music come forward for the placement montage.
  await n.done(1250);
  await ov.fast(page, "4×");
  n.speed(4);
  for (const ref of (await req()).toPlace) await place(ref);
  n.speed(1);
  await ov.unfast(page);
  await page.keyboard.press("Escape");
  await d.settled();
  assert.equal((await req()).toPlace.length, 0);
  await n.line("rats");
  await d.click(".reqs-ratsnest");
  assert(await page.locator(".reqs-ratsnest input").isChecked());
  for (const hole of [[16, 11], [10, 7], [8, 10], [4, 11]]) {
    await point(hole, 21);
    await d.wait(360);
  }

  await n.line("route");
  await n.chapter("Route the connections");
  const route = page.locator(".reqs-route .btn-accent", { hasText: "Autoroute" });
  await d.wait(950);
  await d.glideToElement(route, 28);
  await n.leaving(2350);
  await route.click();
  await page.waitForSelector(".reqs-route-result");
  await d.settled();
  const wired = await req();
  assert.equal(wired.status, "match");
  assert.equal(wired.nets.filter((net) => net.wired).length, 8);
  await save(d, "board");
  await n.line("complete");
  await d.glideTo(982, 230);
  await closeUp(d, 921, 300, 1.46, n.left() - 1810);
  await n.finish(650);
};
module.exports.options = options;
