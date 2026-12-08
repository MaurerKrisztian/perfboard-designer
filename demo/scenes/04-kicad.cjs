// From a KiCad schematic to a wired board: the 555 blinker's netlist (examples/kicad/555-blinker/, the
// circuit of the board built before) dragged onto an empty board, its parts matched in the import, then
// placed one after another from the start card where the example has them (two told about, the rest in
// fast forward), the ratsnest showing what's still to wire; then Autoroute, which its own chapter showed
// (02-autoroute.cjs), wiring every net in one click.
const fs = require("fs");
const path = require("path");
const ov = require("../lib/overlays.cjs");
const { narrator } = require("../lib/narrator.cjs");
const B = require("../lib/blinker.cjs");
const { REPO } = require("../../tools/demo-video/director.cjs");
const { switchBoard, dropFile, scrollWithin } = require("../lib/moves.cjs");

const FAST = 5;
const NETLIST = "examples/kicad/555-blinker/555-blinker.net";
// The parts told about as they're placed; the rest go in in fast forward.
const TOLD = 2;

module.exports = async (d) => {
  const { page } = d;
  // Off camera: an empty board of the blinker's size, opened as a link opens one, so its start card shows
  // (the director puts it away on the boards it opens).
  await d.blank("Setup", 10, 8);
  const empty = { version: 3, board: { type: "perfboard", cols: 20, rows: 15 }, pads: [], wires: [], ics: [], standardComponents: [], advancedComponents: [] };
  await switchBoard(d, "555 blinker from KiCad", empty);
  await page.waitForSelector(".empty-board-card");
  // The cursor waits at the right edge, where the file comes in from.
  const start = { x: 1268, y: 600 };
  await d.glideTo(start.x, start.y, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "04-kicad");

  // Each part where the example has it: a two-lead part's leads in the order the tool asks for them, a
  // fixed-pin part turned first.
  const example = B.blinkerFile();
  const where = new Map([
    ...example.placedIcs.map((p) => [p.ref, { holes: [p.at], turns: 0 }]),
    ...example.placedStandardComponents.map((p) => [p.ref, { holes: [p.from, p.to], turns: 0 }]),
    ...example.placedAdvancedComponents.map((p) => [p.ref, { holes: [p.at], turns: Math.round((p.rotation ?? 0) / 90) }]),
  ]);
  const placing = () => page.evaluate(() => window.__perfboard.requirements()?.placing);
  const placeNext = async () => {
    const ref = await placing();
    const spot = where.get(ref);
    if (!spot) throw new Error(`No place for ${ref} on the example's board`);
    const first = await d.hole(...spot.holes[0]);
    await d.glideTo(first.x, first.y, 16);
    for (let i = 0; i < spot.turns; i++) await d.key("r", 250);
    for (const [c, r] of spot.holes) await d.clickHole(c, r);
  };

  // ---- Import from KiCad ----
  await n.chapter("Import from KiCad", { num: 6, sub: "A schematic's parts and nets" });
  await n.line("kicad_1");
  await d.wait(1000);
  // Dropped as the line says to drop it: what dropping it does shows meanwhile.
  const drop = await d.hole(15, 12);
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

  // Each KiCad part beside what it becomes here; down the list to the chip, then Import.
  await n.line("kicad_2");
  const rows = page.locator(".netlist-card .netlist-part");
  for (const i of [0, 2, 4, 6]) {
    await d.glideToElement(rows.nth(i).locator(".netlist-to select"), 14);
    await d.wait(450);
  }
  await scrollWithin(page, ".netlist-card .modal-body", 400, 1100);
  await d.wait(200);
  await d.glideToElement(rows.last().locator(".netlist-to select"), 14);
  await d.wait(500);
  const importButton = page.locator(".netlist-card .netlist-footer button[type=submit]");
  await d.glideToElement(importButton, 18);
  await n.leaving(1300);
  await importButton.click();
  await page.waitForSelector(".netlist-card", { state: "detached" });
  await d.settled();

  // The parts in To place; the start card's button places them, one after another.
  await n.line("kicad_3");
  await d.glideToElement(page.locator(".reqs-to-place-list"), 18);
  await d.wait(900);
  await d.click(page.locator(".empty-board-choice.is-primary"));
  await d.wait(300);
  for (let i = 0; i < TOLD; i++) await placeNext();

  // The rest, in fast forward.
  await ov.fast(page, "Fast forward");
  n.speed(FAST);
  while (await placing()) await placeNext();
  await d.key("Escape", 300);
  await d.glideTo(560, 620, 12);
  await d.settled();
  n.speed(1);
  await ov.unfast(page);
  const req = await page.evaluate(() => window.__perfboard.requirements());
  if (req.toPlace.length || req.problems.length) throw new Error(`Not every part is placed as planned: ${JSON.stringify(req)}`);
  // The connections still to wire: the ratsnest, one dashed line each.
  await n.line("kicad_4");
  await d.wait(400);
  const along = [await d.hole(6, 9), await d.hole(12, 3), await d.hole(17, 9)];
  for (const at of along) {
    await d.glideTo(at.x, at.y, 26);
    await d.wait(350);
  }
  await n.done();

  // Autoroute, as the chapter on it showed: the whole board wired in one click.
  await n.line("kicad_5");
  const autoroute = page.locator(".reqs-route .btn-accent", { hasText: "Autoroute" });
  await d.glideToElement(autoroute, 22);
  await n.leaving(1500);
  await autoroute.click();
  await page.waitForSelector(".reqs-route-result");
  await d.settled();
  const routed = await page.evaluate(() => window.__perfboard.requirements());
  if (routed.status !== "match") throw new Error(`Autoroute left the board's nets unmatched: ${JSON.stringify(routed)}`);
  // Below the chip, on a hole nothing's in, so the readout under the board stays quiet.
  const middle = await d.hole(10, 13);
  await d.glideTo(middle.x, middle.y, 22);
  await d.wait(1600);
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
