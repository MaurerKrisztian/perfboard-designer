// Draw the circuit: File › New Project, started as a schematic; the 555 and the LED placed with A (R turning
// the LED), the timing parts in fast forward, pins wired by dragging, the LED's wire run back to the timer,
// and a resistor dropped on that wire, which wires it in, then moved along it. Every symbol goes where the
// blinker example has it, so the next scene (02-labels.cjs), which opens the example's drawing, follows on.
const assert = require("node:assert/strict");
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { slowDrag, wheelAt } = require("../../../lib/moves.cjs");
const { scene } = require("../../../schematic/showcase/scene.cjs");

module.exports = async (d) => {
  const { page, point, xy, sheet, shortcut, click } = scene(d);
  // Off camera: the editor as it opens, on an empty perfboard.
  await d.blank("My first board", 20, 15);
  await d.glideTo(300, 40, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "01-draw");
  const search = async (query, delay = 150) => {
    await page.locator(".schematic-picker input").waitFor();
    await page.keyboard.type(query, { delay });
    await d.wait(450);
  };
  const choose = () => d.click(".schematic-results .is-current button:first-child");

  await n.chapter("Draw the circuit", { num: 1, sub: "Parts, wires, a resistor dropped in" });
  await d.wait(300);
  // ---- A new project: the four ways to start ----
  await n.line("draw_1");
  await d.click(page.locator(".menu-trigger", { hasText: "File" }));
  await d.wait(300);
  await d.click(page.locator(".menu-panel button", { hasText: "New Project" }));
  await page.waitForSelector(".new-project-dialog");
  const starts = page.locator("#newProjectWorkspace button");
  for (let i = 0; i < 4; i++) {
    await d.glideToElement(starts.nth(i), 16);
    await d.wait(i === 3 ? 500 : 650);
  }
  await n.line("draw_2");
  await d.click("#newProjectName");
  await page.keyboard.press("Control+a");
  await page.keyboard.type("555 blinker", { delay: 110 });
  await d.wait(250);
  await d.click(starts.nth(0));
  await d.wait(500);
  await d.click(page.locator(".new-project-dialog button[type=submit]"));
  await page.waitForSelector(".new-project-dialog", { state: "detached" });
  await d.wait(400);
  await wheelAt(page, await xy(0, 0), -2, 200);
  await n.done(150);

  // ---- Parts: A to search, a click to place, R to turn ----
  await n.line("draw_3");
  await shortcut("a", "Add a part");
  await search("555", 200);
  await choose();
  await point(24, 16, 30);
  await click();
  await shortcut("a", "Add a part", 500);
  await search("red LED");
  await choose();
  await point(6, 25, 30);
  await shortcut("r", "Turn");
  await click();
  await n.done(200);

  // The timing parts the same way, in fast forward.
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

  // ---- Wires: a drag from pin to pin ----
  await n.line("draw_4");
  for (const [x, y, a, b] of [[37, 12, 37, 18], [28, 16, 37, 16], [37, 22, 37, 24], [28, 18, 30, 24]]) {
    await point(x, y);
    await d.wait(160);
    await slowDrag(page, await xy(x, y), await xy(a, b), 820);
    await d.wait(260);
  }
  // From the LED round to the timer's output, bending on the way.
  await point(6, 23, 40);
  await d.wait(400);
  await page.mouse.down();
  await point(6, 17, 40);
  await point(20, 17, 55);
  await page.mouse.up();
  await n.done(300);

  // ---- A resistor dropped on that wire, then moved along it ----
  await n.line("draw_5");
  await shortcut("a", "Add a part", 450);
  await search("470 resistor", 120);
  await choose();
  await point(13, 17, 36);
  await ov.keys(page, ["R", "R"], "Turn twice");
  await d.key("r", 340);
  await d.key("r", 420);
  await ov.unkeys(page);
  await click();
  await d.wait(500);
  await n.leaving(2600);
  await slowDrag(page, await xy(13, 17), await xy(10, 17), 1500);
  await point(16, 22, 20);
  const drawn = await sheet();
  for (const pair of ["R3.1,U1.3", "D1.2,R3.2"])
    assert(drawn.nets.some((net) => [...net.pins].sort().join(",") === pair), `No net ${pair}: ${JSON.stringify(drawn.nets)}`);
  await n.finish(800);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
