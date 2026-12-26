// The same board, switched off: O, the notice, power. What the colours and dots mean, and reading parts.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, chaser, warm, cam, zoomable, panel } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await d.open("LED chaser", chaser());
  await warm(d);
  await d.glideTo(620, 690, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "01-power");
  await n.chapter("Press O", { num: 1, sub: "The board runs right where it's drawn", showFor: 3600 });
  await d.wait(350);
  await n.line("run_1");
  await d.wait(1500);
  await d.glideToElement(page.locator("#simulateBtn"), 30);
  await n.leaving(900);
  await ov.keys(page, ["O"], "Simulate");
  await d.wait(300);
  await page.keyboard.press("o");
  await page.waitForSelector(".simulation-notice");
  setTimeout(() => ov.unkeys(page).catch(() => {}), 900);

  await n.line("run_2");
  await d.wait(1200);
  await d.glideTo(690, 330, 30);
  await n.leaving(1300);
  await d.glideToElement(page.locator(".simulation-notice button[value=run]"), 26);
  await n.done(-250);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForSelector(".sim-player");

  await d.wait(500);
  await n.line("run_3");
  const supply = await d.hole(9, 5);
  await d.glideTo(560, 700, 14);
  await cam(d, { ...supply, scale: 2.1, ms: 1500 });
  await n.leaving(2600);
  await cam(d, { ms: 1300 });

  await n.line("run_4");
  // An LED, the resistor that times it, the counter: each read off beside the pointer.
  for (const [ref, hold] of [["R2", 950], ["U2", 1250], ["D7", 300]]) {
    const at = await page.evaluate((r) => window.__perfboard.partToScreen(r), ref);
    // An LED by its body, off its leads.
    await d.glideTo(at.x + (ref === "D7" ? 8 : 0), at.y - (ref === "D7" ? 10 : 0), 16);
    await d.wait(hold);
  }
  // Until its turn comes and it lights.
  await page.waitForFunction(() => /mA/.test(document.querySelector(".sim-tip")?.innerText ?? ""), null, { timeout: 4000 });
  if (!/counting/.test(await panel(d))) throw new Error("The counter isn't counting");
  await n.finish(1300);
};
module.exports.options = options;
