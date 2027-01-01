// Back to the original project, the resistor out and a knob in, and the heart running faster.
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { start } = require("../../05-circuit-simulator/scenes/sim.cjs");
const { dial } = require("../../06-microcontrollers/scenes/code.cjs");
const { moveIn, moveOut } = require("../../../lib/camera.cjs");
const { site, options, ready, go, editorReady, projectId, press, type, scrollTo } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, "sam");
  await d.open("LED heart", site.project("heart-v1"));
  const post = await site.heart(page, { asked: true, likes: { nice: 3 }, projectId: await projectId(d) });
  // The simulator, loaded before it's wanted.
  await start(d);
  await page.keyboard.press("o");
  // Sam has ticked "Don't show this again" on the simulator's notice.
  await page.evaluate(() => localStorage.setItem("skipSimulationNotice", "1"));
  await go(d, post.url);
  await page.waitForSelector("[data-original]:visible");
  await scrollTo(d, "[data-original]", { at: 330, ms: 1 });
  await d.glideTo(560, 640, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "05-fix");
  await n.chapter("Make it better", { num: 7, sub: "One click back to the original", showFor: 3800, atEdge: true });
  await d.wait(200);
  await n.line("fix_1");
  await d.glideToElement(page.locator("[data-original]"), 40);
  await d.wait(1100);
  await page.mouse.down();
  await page.mouse.up();
  n.speed(10);
  d.opening = true;
  await page.waitForURL(/app\//);
  await editorReady(d);
  await page.waitForSelector(".build-menu");
  await page.evaluate(() => window.__perfboard.settled());
  await d.wait(500);
  d.opening = false;
  n.speed(1);
  await d.glideToElement(page.locator(".build-menu button").first(), 24);
  await n.done(-200);

  // On the schematic first: the knob's symbol goes in the gap the resistor's leaves, on the same two wire ends.
  const sheet = (x, y) => page.evaluate((at) => window.__perfboard.schematicToScreen(...at), [x, y]);
  const click = async ({ x, y }, steps = 12) => {
    await d.glideTo(x, y, steps);
    await page.mouse.down();
    await page.mouse.up();
  };
  await n.line("fix_2");
  await press(d, "#showSchematicBtn", 14);
  await d.wait(300);
  // Closer, with the editor's own zoom: the sheet pulled to the right, then the wheel over the resistor.
  await d.glideTo(560, 660, 12);
  await page.mouse.down();
  for (let i = 1; i <= 12; i++) {
    await page.mouse.move(560 + 27 * i, 660 - 7 * i);
    await d.wait(16);
  }
  await page.mouse.up();
  const old = await sheet(8, 25);
  await d.glideTo(old.x, old.y, 12);
  for (let i = 0; i < 10; i++) {
    await page.mouse.wheel(0, -60);
    await d.wait(30);
  }
  await d.wait(200);
  await click(await sheet(8, 25), 4);
  await d.wait(300);
  await page.keyboard.press("Delete");
  await d.wait(450);
  await page.keyboard.press("a");
  await d.wait(250);
  await type(d, "potentio", 450);
  await d.wait(250);
  await page.keyboard.press("Enter");
  await d.wait(100);
  const gap = await sheet(8, 25);
  await d.glideTo(gap.x + 110, gap.y - 30, 8);
  await page.keyboard.press("x");
  await page.keyboard.press("r");
  await d.wait(150);
  await click(gap, 14);
  await d.wait(450);
  // Its value, and the wire from its middle leg.
  n.speed(3);
  await press(d, page.getByPlaceholder("Value").first(), 10);
  await type(d, "100k", 300);
  await page.keyboard.press("Enter");
  await d.wait(250);
  await page.evaluate(() => document.activeElement?.blur());
  await page.keyboard.press("w");
  for (const [x, y] of [[6, 25], [5, 25], [5, 31], [8, 31]]) {
    await click(await sheet(x, y), 8);
    await d.wait(150);
  }
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  n.speed(1);
  await d.wait(500);
  const drawn = await page.evaluate(() => window.__perfboard.schematic());
  if (!drawn.nets.some(({ pins }) => ["RV1.1", "RV1.2", "U1.6", "C1.2"].every((pin) => pins.some((p) => p.startsWith(pin)))) || drawn.problems.length)
    throw new Error(`The knob isn't drawn right: ${JSON.stringify([drawn.nets.map((net) => net.pins.join(" ")), drawn.problems])}`);
  await n.done(-300);

  // Then on the board, where the resistor was.
  await n.line("fix_2b");
  await press(d, "#showBoardBtn", 14);
  await d.wait(250);
  const r2 = await page.evaluate(() => window.__perfboard.partToScreen("R2"));
  await moveIn(d, { ...r2, scale: 2.6, ms: 700 });
  await click(await page.evaluate(() => window.__perfboard.partToScreen("R2")));
  await d.wait(250);
  await page.keyboard.press("Delete");
  await d.wait(350);
  await moveOut(d, 400);
  await press(d, page.locator(".reqs-to-place").getByText("RV1").first(), 14);
  await d.wait(150);
  await moveIn(d, { ...(await d.hole(22, 35)), scale: 2.6, ms: 600 });
  await click(await d.hole(22, 35));
  await d.wait(500);
  // The blob of solder from its middle leg to the next.
  n.speed(2);
  await page.keyboard.press("Escape");
  await page.keyboard.press("s");
  for (const col of [22, 24]) {
    const pin = await d.hole(col, 35);
    await d.glideTo(pin.x, pin.y, 10);
    await page.mouse.down();
    await page.mouse.up();
    await d.wait(200);
  }
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await d.wait(300);
  n.speed(1);
  const made = await page.evaluate(() => window.__perfboard.nets().map((net) => net.pins.join(" ")));
  if (!made.some((pins) => /RV1\.1/.test(pins) && /RV1\.2/.test(pins) && /U1\.6/.test(pins))) throw new Error(`The knob isn't wired: ${made.join(" | ")}`);
  await moveOut(d, 700);
  await n.line("fix_3");
  await ov.keys(page, ["O"], "Simulate");
  await page.keyboard.press("o");
  await page.waitForTimeout(200);
  const run = page.locator(".simulation-notice button[value=run]");
  if (await run.count()) await run.click();
  await page.waitForSelector(".sim-player");
  setTimeout(() => ov.unkeys(page).catch(() => {}), 900);
  await page.locator(".sim-shows button", { hasText: "Values" }).click();
  await d.wait(700);
  // The knob on the board itself, from half way to nearly all the way: from 84 beats a minute to over 180.
  const [left, right] = [await d.hole(24, 34), await d.hole(25, 34)];
  await dial(d, { x: (left.x + right.x) / 2, y: left.y }, 45, 1900);
  await d.wait(300);
  await moveIn(d, { ...(await d.hole(14, 12)), scale: 1.5, ms: 1000 });
  await d.wait(2200);
  await n.finish(1900);
};
module.exports.options = options;
