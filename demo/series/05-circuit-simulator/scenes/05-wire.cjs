// The drawing and the board side by side, the board one wire short (the motor's to ground): the same switch
// starts the motor in the drawing only, until the wire's put in.
const ov = require("../../../lib/overlays.cjs");
const { readExample } = require("../../../lib/moves.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { options, start, cam, zoomable } = require("./sim.cjs");

const GAP = [[6, 8], [6, 7], [15, 7]];

module.exports = async (d) => {
  const { page } = d;
  const project = readExample("examples/relay-starter.json");
  const gone = project.wires.findIndex(({ from, to }) => String(from) === "6,8" && String(to) === "15,7");
  if (gone < 0) throw new Error("The example's motor wire has moved");
  project.wires.splice(gone, 1);
  await zoomable(d);
  await d.open("Relay motor starter", project);
  await page.click("#showSplitBtn");
  await d.wait(500);
  await start(d);
  await d.glideTo(560, 690, 1);
  await d.wait(900);
  // What the motor does on a side: its line in the panel, which is of the side in front.
  const motor = async () => (await page.locator(".sim-panel").innerText()).match(/M1\n[^\n]*\n(turning|still)[^\n]*/)?.[1];

  d.rollCamera();
  const n = narrator(d, "05-wire");
  await n.chapter("It runs what you wired", { num: 5, sub: "Not what you meant to wire" });
  await d.wait(250);
  await n.line("wire_1");
  await cam(d, { x: 590, y: 440, scale: 1.3, ms: 1500 });
  await ov.pill(page, "pillDrawing", "The drawing", { x: 330, y: 58 });
  await n.leaving(1500);
  await ov.pill(page, "pillBoard", "The board", { x: 1010, y: 58 });
  await n.done(-150);

  await n.line("wire_2");
  const sw = await page.evaluate(() => window.__perfboard.symbolToScreen("SW1"));
  await d.glideTo(sw.x, sw.y, 14);
  await d.wait(120);
  await page.mouse.down();
  await page.mouse.up();
  await d.wait(250);
  await d.glideTo(560, 730, 18);
  if ((await motor()) !== "turning") throw new Error("The drawing's motor should run");
  await ov.pill(page, "pillDrawing", "The drawing: motor running", { x: 330, y: 58, tone: "good" });
  await n.leaving(1700);
  await ov.pill(page, "pillBoard", "The board: nothing", { x: 1010, y: 58, tone: "bad" });

  await n.done(650);
  await n.line("wire_3");
  await ov.unpill(page, "pillDrawing");
  await ov.unpill(page, "pillBoard");
  await cam(d, { ms: 900 });
  // The board in front, so it takes the keys: a click beside it.
  const beside = await d.hole(12, 18);
  await d.glideTo(beside.x, beside.y + 60, 16);
  await page.mouse.down();
  await page.mouse.up();
  if ((await motor()) !== "still") throw new Error("The board's motor should stand still");
  await cam(d, { ...(await d.hole(12, 9)), scale: 2.2, ms: 1200 });
  // Along the gap: from the relay's ground pin to the motor's.
  const [a, b] = [await d.hole(...GAP[0]), await d.hole(...GAP[2])];
  await d.glideTo(a.x, a.y, 24);
  await d.wait(500);
  await d.glideTo(b.x, b.y, 45);
  await n.done(100);

  await n.line("wire_4", { gap: 600 });
  await d.wire(...GAP);
  await d.wait(300);
  if ((await motor()) !== "turning") throw new Error("The board's motor should run now");
  const over = await d.hole(24, 17);
  await d.glideTo(over.x, over.y, 14);
  await n.finish(2300);
};
module.exports.options = options;
