// Check before you solder, on the finished blinker (examples/perfboard-555-blinker.json): the Nets panel's
// nets lit one by one, Circuit view, the solder side, the LED put in backwards and turned round from its
// warning, a wire taken off (its connection missing, a dashed line where it goes) and put back; then the
// board of deliberate mistakes (demo/fixtures/board-checks-perfboard.json) and its Problems. Its jumpers are moved to
// the solder side: on the top nearly every one ends in a pin's hole, a problem of its own (wire-end-on-pin)
// that would bury the mistakes the line names.
const { narrator } = require("../../../lib/narrator.cjs");
const { readExample, switchBoard, wheelAt } = require("../../../lib/moves.cjs");
const B = require("../../../lib/blinker.cjs");
const T = require("./tour.cjs");

function mistakes() {
  const file = readExample("demo/fixtures/board-checks-perfboard.json");
  const { cols, rows } = file.board;
  const onBoard = ([c, r]) => c >= 0 && r >= 0 && c < cols && r < rows;
  for (const w of file.wires) if (w.kind !== "solder" && onBoard(w.from) && onBoard(w.to)) w.side = "bottom";
  return file;
}

module.exports = async (d) => {
  const { page } = d;
  await d.open("555 blinker", { ...T.blinkerProject({ breadboard: true, board: true }), wires: B.blinkerFile().wires });
  if (!(await page.locator(".reqs-ratsnest input").isChecked())) await page.click(".reqs-ratsnest");
  await d.settled();
  await d.glideTo(760, 470, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "06-check");
  const nets = page.locator(".nets-panel .net");
  // The Nets panel scrolled back to its top, where its warnings show.
  const panelToTop = () =>
    page.locator(".nets-panel").evaluate((el) => {
      let s = el;
      while (s && !(s.scrollHeight > s.clientHeight + 1 && getComputedStyle(s).overflowY !== "visible")) s = s.parentElement;
      s?.scrollTo({ top: 0, behavior: "smooth" });
    });

  await n.chapter("Check before you solder", { num: 6, sub: "Nets, circuit view, board checks" });
  // ---- The Nets panel: a net clicked lights up ----
  await n.line("check_1");
  await nets.first().scrollIntoViewIfNeeded();
  for (const i of [0, 1, 2]) {
    await d.click(nets.nth(i));
    await d.wait(1200);
  }
  await d.click(nets.nth(2));

  // ---- Circuit view ----
  await n.line("check_2");
  await d.click("#circuitViewBtn");
  await d.wait(1500);
  await d.click(nets.nth(3));
  await d.wait(1400);
  await d.click(nets.nth(3));
  await n.done(-200);

  // ---- The solder side ----
  await n.line("check_3");
  await d.click("#solderViewBtn");
  await d.glideTo(700, 650, 16);
  await n.done(300);
  await d.click("#layoutViewBtn");
  await panelToTop();

  // ---- An LED in backwards, turned round from its warning ----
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

  // ---- A wire missed: its connection missing, a dashed line where it goes ----
  await n.line("check_missing");
  await d.clickBetween([9, 4], [9, 5]);
  await d.key("Delete", 400);
  const missing = page.locator(".reqs-net:not(.is-wired)").first();
  await missing.scrollIntoViewIfNeeded();
  await d.glideToElement(missing, 20);
  await d.wait(900);
  const dashed = await d.hole(9, 5);
  await d.glideTo(dashed.x, dashed.y, 22);
  await n.leaving(1300);
  await T.keycaps(page, ["Ctrl", "Z"], "Undo", 1300);
  await d.key("Control+z", 400);
  await d.settled();
  const back = await page.evaluate(() => window.__perfboard.requirements().status);
  if (back !== "match") throw new Error(`The blinker isn't back to its wiring: ${back}`);
  await n.done(100);

  // ---- The board checks: a board of deliberate mistakes ----
  await n.line("check_rules");
  await switchBoard(d, "Board checks", mistakes());
  await d.key("0", 300);
  // Closer in on the board itself (the 9 V battery beside it, off the board, makes the fit small).
  await wheelAt(page, await d.hole(18, 12), 2, 140);
  await panelToTop();
  const problems = page.locator(".problems-fold .polarity-item");
  await problems.first().waitFor();
  // The ones the line names, in its order.
  for (const text of ["Two parts in hole", "is shorted out", "ends in an empty hole", "+9V and 0V are joined"]) {
    const item = problems.filter({ hasText: text }).first();
    await item.scrollIntoViewIfNeeded();
    await d.glideToElement(item, 16);
    await d.wait(450);
  }
  // One lit up on the board, a click on it.
  const shorted = problems.filter({ hasText: "shorted" }).first();
  await shorted.scrollIntoViewIfNeeded();
  await d.click(shorted.locator(".polarity-show"));
  await d.wait(1200);
  await n.done(600);
  await d.click(shorted.locator(".polarity-show"));
  await n.finish(500);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
