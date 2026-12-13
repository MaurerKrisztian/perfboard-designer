const assert = require("node:assert/strict");
const { slowDrag, wheelAt } = require("../../lib/moves.cjs");
const { narrator } = require("../../lib/narrator.cjs");
const ov = require("../../lib/overlays.cjs");
const { scene } = require("./scene.cjs");

module.exports = async (d) => {
  const { page, point, xy, sheet, shortcut, click } = scene(d);
  await d.blank("555 LED blinker", 20, 15);
  await d.glideTo(663, 405, 1);
  d.rollCamera();
  const n = narrator(d, "build");
  await n.chapter("Start a schematic", {num: 1, atEdge: true});
  await d.wait(550);
  await n.line("open");
  await n.leaving(3600);
  await d.click("#showSchematicBtn");
  await n.leaving(1650);
  await d.click(".schematic-empty .is-primary");
  await d.wait(500);
  await wheelAt(page, await xy(0, 0), -2, 200);
  const search = async (query, delay = 160) => {
    await page.locator(".schematic-picker input").waitFor();
    await page.keyboard.type(query, { delay });
    await d.wait(480);
  };
  const choose = () => d.click(".schematic-results .is-current button:first-child");
  await n.done(250);
  await n.line("add");
  const add = page.locator('button[title="Add a part (A)"]');
  await d.glideToElement(add, 42);
  await d.wait(1320);
  await add.click();
  await d.wait(1100);
  await search("555", 235);
  await n.leaving(3850);
  await choose();
  await point(24, 16, 38);
  await n.leaving(1150);
  await click();

  await n.done(420);
  await n.line("led");
  await d.wait(1890);
  await shortcut("a", "Add a part");
  await search("red LED");
  await choose();
  await point(6, 25, 38);
  await shortcut("r", "Rotate");
  await n.leaving(990);
  await click();

  // Only repeated library placements run fast. Return to real time before wiring.
  await n.done(400);
  await n.line("timing");
  await ov.fast(page, "3×");
  n.speed(3);
  for (const [query, x, y] of [["1k", 37, 10], ["68k", 37, 20], ["electrolytic", 37, 26], ["10nF", 30, 26]]) {
    await page.keyboard.press("a");
    await search(query, 90);
    await d.key("Enter", 150);
    await point(x, y, 22);
    await d.key("r", 250);
    await click();
  }
  n.speed(1);
  await ov.unfast(page);
  await n.chapter("Connect the pins");
  for (const [x, y, a, b] of [[37,12,37,18], [28,16,37,16], [37,22,37,24], [28,18,30,24]]) {
    await point(x, y);
    await d.wait(180);
    await slowDrag(page, await xy(x, y), await xy(a, b), 870);
    await d.wait(330);
  }
  await n.line("output");
  await point(6, 23, 50);
  await d.wait(820);
  await page.mouse.down();
  await point(6, 17, 47);
  await point(20, 17, 62);
  await page.mouse.up();
  await n.done(640);

  await n.chapter("Insert and move a resistor");
  await n.line("insert");
  await d.wait(1320);
  await shortcut("a", "Add a part", 440);
  await search("470 resistor", 132);
  await choose();
  await point(13, 17, 42);
  await ov.keys(page, ["R", "R"], "Turn twice");
  await d.key("r", 360);
  await d.key("r", 450);
  await ov.unkeys(page);
  await n.leaving(1050);
  await click();
  await n.done(450);
  await n.line("drag");
  await n.leaving(2840);
  await slowDrag(page, await xy(13, 17), await xy(10, 17), 1590);
  await point(16, 21);
  const design = await sheet();
  for (const pair of ["R3.1,U1.3", "D1.2,R3.2"]) {
    assert(design.nets.some(net => net.pins.sort().join(",") === pair), pair);
  }
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
