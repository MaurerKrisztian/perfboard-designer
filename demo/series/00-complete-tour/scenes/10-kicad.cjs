// From KiCad, then parts on the case: the LM386 amplifier's netlist (demo/fixtures/kicad/lm386-amplifier/, the
// circuit of demo/fixtures/lm386-amp-off-board.json) dragged onto an empty board with room round it, its parts
// matched in the import, then placed where the example has them (its knob, jacks, switch and speaker off the
// board), two told about and the rest in fast forward; the ratsnest; Autoroute, wiring every net, leads to
// the case parts and all. Then the same board in 3D, close up on the leads: plugs on the headers, wires in
// the screw terminal. C6 goes in the other way round from the example (a ceramic capacitor goes either way),
// as the netlist numbers its pins.
const fs = require("fs");
const path = require("path");
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { REPO } = require("../../../../tools/demo-video/director.cjs");
const { readExample, switchBoard, dropFile, scrollWithin, canvasMiddle, wheelAt } = require("../../../lib/moves.cjs");
const T = require("./tour.cjs");

const FAST = 8;
const NETLIST = "demo/fixtures/kicad/lm386-amplifier/lm386-amplifier.net";
const TOLD = 2;

module.exports = async (d) => {
  const { page } = d;
  const example = readExample("demo/fixtures/lm386-amp-off-board.json");
  // Off camera: the 3D board loaded once, so it shows at once later on; then an empty board of the
  // example's size, with its room round it, opened as a link opens one, so its start card shows.
  await d.blank("Setup", 10, 8);
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-dock");
  await page.click("#open3dViewBtn");
  const { cols, rows, offBoardSpace } = example.board;
  const empty = { version: 13, board: { type: "perfboard", cols, rows, offBoardSpace }, pads: [], ...T.NO_PARTS };
  await switchBoard(d, "LM386 amplifier", empty);
  await page.waitForSelector(".empty-board-card");
  // A little closer than the fit, which takes in all the room round the board.
  await wheelAt(page, await d.hole(Math.round(cols / 2), Math.round(rows / 2)), 1, 120);
  const start = { x: 1268, y: 600 };
  await d.glideTo(start.x, start.y, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "10-kicad");
  const req = () => page.evaluate(() => window.__perfboard.requirements());
  const where = T.placements(example);
  const c6 = where.get("C6");
  where.set("C6", { ...c6, holes: [...c6.holes].reverse() });

  // ---- Import from KiCad ----
  await n.chapter("Import from KiCad", { num: 11, sub: "A schematic's parts and nets" });
  await n.line("kicad_1");
  await d.wait(1000);
  const drop = await d.hole(14, 9);
  await dropFile(d, {
    name: path.basename(NETLIST),
    text: fs.readFileSync(path.join(REPO, NETLIST), "utf8"),
    from: start,
    to: drop,
    ms: 1800,
    hold: 1800,
  });
  await page.waitForSelector(".netlist-card .netlist-part");
  await d.wait(500);

  // Each KiCad part beside what it becomes here; down the list, then Import.
  await n.line("kicad_2");
  const parts = page.locator(".netlist-card .netlist-part");
  for (const i of [0, 2, 4, 6]) {
    await d.glideToElement(parts.nth(i).locator(".netlist-to select"), 14);
    await d.wait(420);
  }
  await scrollWithin(page, ".netlist-card .modal-body", 700, 1300);
  await d.wait(200);
  await d.glideToElement(parts.last().locator(".netlist-to select"), 14);
  await d.wait(500);
  const importButton = page.locator(".netlist-card .netlist-footer button[type=submit]");
  await d.glideToElement(importButton, 18);
  await n.leaving(1300);
  await importButton.click();
  await page.waitForSelector(".netlist-card", { state: "detached" });
  await d.settled();

  // The parts in To place, placed one after another; the case parts round the board.
  await n.line("kicad_3");
  await d.glideToElement(page.locator(".reqs-to-place-list"), 18);
  await d.wait(900);
  const card = page.locator(".empty-board-choice.is-primary");
  if (await card.isVisible()) await d.click(card);
  else await d.click(page.locator(".reqs-to-place-head button", { hasText: "Place them" }));
  await d.wait(300);
  for (let i = 0; i < TOLD; i++) await T.placeNext(d, where);
  await ov.fast(page, "Fast forward");
  n.speed(FAST);
  while ((await req()).placing) await T.placeNext(d, where, 10);
  await d.key("Escape", 300);
  await d.glideTo(560, 620, 12);
  await d.settled();
  n.speed(1);
  await ov.unfast(page);
  const placed = await req();
  if (placed.toPlace.length || placed.problems.length) throw new Error(`Not every part is placed as planned: ${JSON.stringify(placed)}`);

  // The connections still to wire: the ratsnest, one dashed line each.
  await n.line("kicad_4");
  const ratsnest = page.locator(".reqs-ratsnest input");
  if (!(await ratsnest.isChecked())) await d.click(".reqs-ratsnest");
  await d.wait(400);
  for (const [c, r] of [[6, 6], [12, 3], [20, 8]]) {
    const at = await d.hole(c, r);
    await d.glideTo(at.x, at.y, 26);
    await d.wait(350);
  }
  await n.done();

  // Autoroute: every net, the leads to the case parts too.
  await n.line("kicad_5");
  const autoroute = page.locator(".reqs-route .btn-accent", { hasText: "Autoroute" });
  await d.glideToElement(autoroute, 22);
  await n.leaving(1500);
  await autoroute.click();
  await page.waitForSelector(".reqs-route-result");
  await d.settled();
  const routed = await req();
  if (routed.status !== "match") throw new Error(`Autoroute left the board's nets unmatched: ${JSON.stringify(routed)}`);
  const middle = await d.hole(12, 15);
  await d.glideTo(middle.x, middle.y, 22);
  await d.wait(1400);
  await n.done();

  // ---- Parts on the case, close up in 3D ----
  await n.chapter("Parts on the case", { num: 12, sub: "Knobs, jacks, plugs and terminals" });
  await n.line("big_2");
  // Keep the 2D board in place while the 3D camera fits the board. Dissolve between
  // them once the camera settles so the viewer never sees the initial close-up.
  const transition = await page.addStyleTag({ content: `
    #canvas-container[hidden] { display: flex; position: absolute; inset: 0; }
    .board3d { opacity: 0; transition: opacity .45s }
  ` });
  await d.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-host canvas");
  await d.wait(500);
  await page.locator(".board3d-dock [data-view=angled]").click();
  await d.wait(550);
  await page.locator(".board3d").evaluate(el => el.style.opacity = "1");
  await d.wait(1600);
  await transition.evaluate(style => style.remove());
  // Closer in on the right edge: the speaker's JST plug and the power wires in the screw terminal.
  const mid = await canvasMiddle(page, ".board3d-host canvas");
  await d.glideTo(mid.x, mid.y, 12);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(mid.x - 140, mid.y + 10, { steps: 40 });
  await page.mouse.up({ button: "right" });
  await d.wait(400);
  const at = await page.evaluate(() => window.__perfboard.holeToScreen(22, 4));
  await d.glideTo(at.x, at.y, 14);
  await page.mouse.down({ button: "middle" });
  await page.mouse.move(mid.x, mid.y, { steps: 40 });
  await page.mouse.up({ button: "middle" });
  await d.wait(300);
  await wheelAt(page, mid, 4, 170, 120);
  await d.glideTo(mid.box.x + mid.box.width - 120, mid.box.y + mid.box.height - 60, 16);
  await n.done(900);
  await d.click(page.locator(".board3d-dock [data-view=angled]"));
  await n.finish(900);
};
module.exports.options = { verify3d: true, size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
