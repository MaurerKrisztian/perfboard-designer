// One take on the 555 blinker: an empty board sized, the chip, two resistors and their values, a link and
// a solder path, told about; the rest of the build in fast forward, ending on exactly the example's
// board; then checking it: the Nets panel, Circuit view, Solder side, an LED put in backwards and turned
// round, the ratsnest showing a connection taken away, which the next scene (02-autoroute.cjs) wires back.
const ov = require("../lib/overlays.cjs");
const { narrator } = require("../lib/narrator.cjs");
const B = require("../lib/blinker.cjs");
const { zoomAtHole } = require("../lib/moves.cjs");

const FAST = 5;

module.exports = async (d) => {
  const { page } = d;
  const parts = B.partSteps();
  const wires = B.wireSteps();
  const step = (ref) => parts.find((p) => p.ref === ref);
  const wire = (i) => wires.find((w) => w.index === i);
  const keycaps = async (caps, label, ms = 1600) => {
    await ov.keys(page, caps, label);
    setTimeout(() => ov.unkeys(page).catch(() => {}), ms);
  };

  await d.blank("555 blinker", 14, 10);
  await d.glideTo(760, 400, 1);
  await d.wait(800);
  d.rollCamera();
  const n = narrator(d, "01-blinker");

  // ---- Design ----
  await n.chapter("Design a board", { num: 1, sub: "Parts, values and wires" });
  await d.wait(300);
  await n.line("design_1");
  for (const [id, size] of [["#dotMatrixWidth", "20"], ["#dotMatrixHeight", "15"]]) {
    await d.click(id);
    await page.keyboard.press("Control+a");
    await page.keyboard.type(size, { delay: 150 });
    await d.wait(200);
  }
  await d.click("#resizeGridBtn");
  await d.glideTo(760, 420, 14);

  await n.line("design_2");
  await keycaps(["/"], "Search parts");
  await page.keyboard.press("/");
  await d.wait(450);
  await page.keyboard.type("555", { delay: 230 });
  await d.wait(500);
  const result = page.locator(".catalog-result-row").first();
  await d.glideToElement(result);
  await d.wait(250);
  await result.click();
  const chip = await d.hole(10, 6);
  await d.glideTo(chip.x, chip.y, 22);
  await n.leaving(1900);
  await d.clickHole(10, 6);
  await d.key("Escape", 300);
  // Closer in round the chip and the resistors' holes for the details to come.
  await zoomAtHole(d, [13, 6], 2);

  await n.line("design_3");
  await d.pickPart("resistor");
  await d.clickHole(15, 2);
  await d.clickHole(15, 6);
  await d.click("#selectionBar [data-action=value]");
  await page.keyboard.press("Control+a");
  await page.keyboard.type("1k", { delay: 200 });
  await d.wait(300);
  await d.key("Enter", 900);
  await d.key("Escape", 200);
  await B.placePart(d, step("R2"), { fast: true });

  await n.line("design_4");
  await keycaps(["W"], "Wire");
  await B.drawWire(d, wire(7));

  await n.line("design_5");
  await keycaps(["S"], "Solder path");
  await B.drawWire(d, wire(10));
  await n.done();

  // ---- The rest, in fast forward ----
  await d.key("0", 400);
  await ov.fast(page, "Fast forward");
  n.speed(FAST);
  await n.line("fast_1");
  for (const p of parts.filter((p) => !B.DESIGN_PARTS.includes(p.ref))) await B.placePart(d, p, { fast: true });
  for (const w of wires.filter((w) => !B.DESIGN_WIRES.includes(w.index))) await B.drawWire(d, w);
  for (const note of B.noteSteps()) await B.addNote(d, note, { fast: true });
  await B.tidyUp(d);
  await d.glideTo(760, 640, 12);
  await d.settled();
  const off = await B.differences(d);
  if (off.length) throw new Error(`The board built isn't the example's:\n${off.join("\n")}`);
  n.speed(1);
  await ov.unfast(page);
  await d.wait(300);
  await n.line("fast_2");
  await n.done();

  // ---- Check it ----
  await n.chapter("Check your wiring", { num: 2, sub: "Nets, circuit view, solder side" });
  await n.line("check_1");
  const nets = page.locator(".nets-panel .net");
  for (const i of [0, 1, 2]) {
    await d.click(nets.nth(i));
    await d.wait(1300);
  }
  await d.click(nets.nth(2));

  await n.line("check_2");
  await d.click("#circuitViewBtn");
  await d.wait(1600);
  await d.click(nets.nth(3));
  await d.wait(1500);
  await d.click(nets.nth(3));
  await n.done(-200);

  await n.line("check_3");
  await d.click("#solderViewBtn");
  await d.glideTo(700, 650, 16);
  await n.done(300);
  await d.click("#layoutViewBtn");

  // The Nets panel back to its top, where a warning shows.
  await page.locator(".nets-panel").evaluate((el) => {
    let s = el;
    while (s && !(s.scrollHeight > s.clientHeight + 1 && getComputedStyle(s).overflowY !== "visible")) s = s.parentElement;
    s?.scrollTo({ top: 0, behavior: "smooth" });
  });
  await n.line("check_4");
  await d.clickPart("D1");
  await d.click("#selectionBar [data-action=turn-round]");
  await d.key("Escape", 500);
  const warning = page.locator(".polarity-item").first();
  await warning.scrollIntoViewIfNeeded();
  await d.glideToElement(warning);
  await n.leaving(2600);
  await d.click(page.locator(".polarity-fix").first());
  await d.key("Escape", 300);

  await n.line("check_5");
  await d.click(".reqs > summary");
  await d.wait(500);
  await d.click(page.locator(".reqs-actions button", { hasText: "Use current wiring" }));
  await d.wait(500);
  await d.click(".reqs-ratsnest");
  await d.wait(400);
  // The red link from the chip's reset to +9 V, taken away: a dashed line shows it's still needed, and
  // the next scene (02-autoroute.cjs) wires it back.
  await d.clickBetween([9, 4], [9, 5]);
  await d.key("Delete", 300);
  await d.glideTo(560, 420, 16);
  await n.finish(1200);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
