const assert = require("node:assert/strict");
const { narrator } = require("../lib/narrator.cjs");
const { slowDrag, wheelAt } = require("../lib/moves.cjs");
const ov = require("../lib/overlays.cjs");

const { unfinished, save } = require("./project.cjs");

module.exports = async (d) => {
  const { page } = d;
  const xy = (x, y) => page.evaluate(([x, y]) => window.__perfboard.schematicToScreen(x, y), [x, y]);
  const point = async (x, y, steps = 20) => {
    const p = await xy(x, y);
    await d.glideTo(p.x, p.y, steps);
  };
  const drag = async (x, y, a, b, ms) => {
    await point(x, y);
    await d.wait(240);
    await slowDrag(page, await xy(x, y), await xy(a, b), ms);
    await d.wait(300);
  };
  await d.open("555 LED blinker", unfinished());
  await page.click("#showSchematicBtn");
  await d.wait(400);
  const mid = { x: 682, y: 395 };
  await slowDrag(page, await xy(14, 20), mid, 400, "middle");
  await wheelAt(page, mid, 4);
  await point(17, 20);
  await d.wait(500);

  d.rollCamera();
  const n = narrator(d, "01-draw");
  await n.chapter("Place a resistor");
  await d.wait(400);
  await n.line("gap");
  await point(20, 17);
  await d.wait(900);
  await point(6, 23, 35);
  await d.wait(480);
  await point(11, 16);

  await n.line("add");
  await ov.keys(page, ["A"], "Add a part");
  await d.wait(450);
  await page.keyboard.press("a");
  await page.locator(".schematic-picker input").waitFor();
  await d.glideTo(460, 353, 10);
  await page.keyboard.type("470 resistor", { delay: 115 });
  await ov.unkeys(page);
  await d.wait(500);
  await d.click(".schematic-results .is-current button:first-child");
  // Put pin 1 on the right, matching R3 on the saved board.
  await page.keyboard.press("r");
  await page.keyboard.press("r");
  await point(13, 17);
  await n.leaving(1000);
  await page.mouse.down();
  await d.wait(140);
  await page.mouse.up();
  await page.keyboard.press("Escape");
  await point(16, 20, 12);

  await n.line("wire");
  await n.chapter("Wire the LED");
  await drag(20, 17, 15, 17, 1050);
  await n.leaving(3350);
  await drag(6, 23, 11, 17, 1300);
  await point(10, 20, 12);

  await n.line("move");
  await d.wait(950);
  await drag(13, 17, 10, 17, 1100);
  await point(14, 20);
  await page.keyboard.press("Escape");
  await d.wait(450);
  await page.keyboard.press("0");
  const sheet = await page.evaluate(() => window.__perfboard.schematic());
  assert.deepEqual(sheet.problems, []);
  assert.equal(sheet.nets.length, 8);
  assert.equal(sheet.outOfStep, false);
  for (const pair of ["R3.1,U1.3", "D1.2,R3.2"]) {
    assert(sheet.nets.some((net) => net.pins.sort().join(",") === pair), "Missing connection " + pair);
  }
  await save(d, "drawing");
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
