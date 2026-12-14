// Draw it from a board: the stripboard blinker (examples/stripboard-555-blinker.json), built without a
// drawing, as the stripboard chapter (08-stripboard.cjs) leaves it. The header's Schematic offers to draw it
// from the board; the drawing comes, every part a symbol, connected as the board wires it; the panel's
// progress then checks the board against it: every part placed, every connection wired.
const assert = require("node:assert/strict");
const { narrator } = require("../../../lib/narrator.cjs");
const { readExample } = require("../../../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("Stripboard blinker", readExample("examples/stripboard-555-blinker.json"));
  await d.glideTo(780, 470, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "09-from-board");

  await n.chapter("Draw it from a board", { num: 10, sub: "A schematic for a board you built" });
  await n.line("fromboard_1");
  await d.wait(1200);
  await d.click("#showSchematicBtn");
  const button = page.getByRole("button", { name: /Draw it from the/ }).first();
  await button.waitFor();
  await d.glideToElement(button, 30);
  await n.leaving(4200);
  await button.click();
  await page.locator(".schematic-empty").waitFor({ state: "hidden" });
  await d.wait(400);
  const sheet = await page.evaluate(() => window.__perfboard.schematic());
  assert.equal(sheet.symbols.length, 11, `${sheet.symbols.length} symbols drawn, not 11`);
  const center = await page.evaluate(() => {
    const canvas = document.querySelector(".schematic-host canvas, .schematic-canvas, .schematic-view canvas");
    const box = (canvas ?? document.body).getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  });
  await d.glideTo(center.x, center.y, 26);
  await n.done(200);

  // The drawing and the board checked against each other: the panel's progress.
  await n.line("fromboard_2");
  const progress = page.locator(".schematic-progress-rows").first();
  await progress.waitFor();
  await d.glideToElement(progress, 26);
  await d.wait(600);
  const status = await page.evaluate(() => window.__perfboard.requirements()?.status);
  assert.equal(status, "match", `The board doesn't match its drawing: ${status}`);
  await n.finish(1300);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
