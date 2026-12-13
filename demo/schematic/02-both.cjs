const assert = require("node:assert/strict");
const { narrator } = require("../lib/narrator.cjs");
const ov = require("../lib/overlays.cjs");

async function trace(d, board, tour) {
  const { page } = d;
  await d.open("555 LED blinker", board);
  await page.click("#showSchematicBtn");
  await d.wait(450);
  await d.glideTo(685, 480, 1);
  const status = await page.evaluate(() => window.__perfboard.requirements());
  assert.equal(status.status, "match");
  assert.equal(status.nets.filter((net) => net.wired).length, 8);

  d.rollCamera();
  const n = narrator(d, tour ? "04-trace" : "02-both");
  await n.chapter("Compare schematic and board", tour ? { num: 4, atEdge: true } : {});
  await d.wait(400);
  await n.line(tour ? "linked" : "both");
  await d.wait(tour ? 350 : 1250);
  await d.click("#showSplitBtn");
  await d.wait(600);
  await d.glideTo(481, 248);
  await n.line(tour ? "trace" : "find");
  if (tour) await d.wait(850);
  await d.click('button[title^="Find part or net"]');
  await page.keyboard.type("timing", { delay: 145 });
  const result = page.locator(".schematic-results .is-current button");
  assert.match(await result.innerText(), /TIMING/);
  await d.wait(450);
  await d.glideToElement(result);
  await d.wait(200);
  await result.click();
  await ov.cursor(page, false);
  await page.keyboard.press("0");
  await page.locator(".schematic-nets .selected").filter({ hasText: "TIMING" }).waitFor();
  // Frame the two canvases together as the highlighted connection comes into view.
  await page.addStyleTag({ content: `
    @keyframes traceNet { to { transform:translate(-52px,-100px) scale(1.72); } }
    body { animation:traceNet 1.25s cubic-bezier(.3,0,.2,1) forwards; }
  ` });
  await n.finish(1300);
}
module.exports = (d) => trace(d, "examples/perfboard-555-blinker.json", false);
module.exports.trace = trace;
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
