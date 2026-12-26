// Keeping and sharing, on the blinker with its drawing and breadboard: the Projects dialog's shelf of boards
// (opened off camera, so there are a few), File › Export PDF and File › Component List; then a description
// written, a part named in it found on the board; the Share dialog's link, opened: the view page, its picture
// shown as the schematic and the breadboard too, a part named in the description lit up on it, and its
// build guide.
const { narrator } = require("../../../lib/narrator.cjs");
const { smoothScroll } = require("../../../lib/moves.cjs");
const T = require("./tour.cjs");

const DESCRIPTION = [
  "# 555 LED blinker",
  "",
  "U1 flashes D1 about once a second, from a 9 V battery on J1.",
  "",
  "- R1, R2 and C1 set the speed.",
  "- R3 keeps the LED's current near 10 mA.",
].join("\n");

module.exports = async (d) => {
  const { page } = d;
  // Off camera: some boards opened, each kept in the browser as a project, the blinker last.
  for (const [name, file] of [
    ["Stereo amplifier", "demo/fixtures/stereo-tda2030a-amplifier.json"],
    ["Greenhouse controller", "demo/fixtures/greenhouse-controller.json"],
    ["555 metronome", "demo/fixtures/555-metronome-off-board.json"],
    ["LM386 amplifier", "demo/fixtures/lm386-amp-off-board.json"],
    ["Stripboard blinker", "examples/stripboard-555-blinker.json"],
  ])
    await d.open(name, file);
  await d.open("555 blinker", T.blinkerProject({ breadboard: true, board: true }));
  await d.glideTo(760, 420, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "13-share");
  const fileMenu = async (item) => {
    await d.click(page.locator(".menu-trigger", { hasText: "File" }));
    await d.wait(350);
    await d.click(page.locator(".menu-panel button", { hasText: item }));
  };

  // ---- Projects, the PDF, the parts list ----
  await n.chapter("Save, print and export", { num: 15, sub: "Projects, PDF, parts list" });
  await n.line("share_1");
  await fileMenu("Open Project");
  await d.glideTo(640, 420, 14);
  await d.wait(1300);
  await d.key("Escape", 400);

  await n.line("share_2");
  await fileMenu("Export PDF");
  await d.glideTo(640, 400, 14);
  await d.wait(1400);
  await d.key("Escape", 300);
  await fileMenu("Component List");
  await d.glideTo(640, 400, 14);
  await d.wait(1800);
  await d.key("Escape", 300);
  await n.done(100);

  // ---- A description, a part named in it found on the board ----
  await n.chapter("Describe and share", { num: 16, sub: "A link, and a page to build from" });
  await n.line("desc_1");
  await d.click("#descriptionBtn");
  await page.waitForSelector(".description-input");
  await page.keyboard.type(DESCRIPTION, { delay: 18 });
  await d.wait(300);
  await d.click(page.locator("#descriptionMode button", { hasText: "Read" }));
  await d.wait(700);
  const r3 = page.locator(".description-text .part-ref", { hasText: "R3" }).first();
  await d.glideToElement(r3, 20);
  await n.leaving(1200);
  await r3.click();
  await d.wait(900);
  await d.key("Escape", 300);

  // ---- The link, opened: the page to read and build from ----
  await n.line("share_3");
  await d.click(page.locator(".header-actions button", { hasText: "Share" }));
  const link = page.locator(".share-link-input").first();
  await link.waitFor();
  const url = await link.inputValue();
  // The address as the site makes it, not the dev server's.
  await link.evaluate((el, url) => (el.value = url), url.replace(new URL(url).origin, "https://perfboarddesigner.com"));
  await d.wait(900);
  await d.glideToElement(link, 16);
  await n.done(-100);
  await n.line("share_page");
  d.opening = true;
  try {
    await page.goto(url);
    await page.waitForLoadState("networkidle");
  } finally {
    d.opening = false;
  }
  await d.glideTo(700, 330, 1);
  await d.wait(900);
  // The picture as the drawing and as the breadboard.
  for (const view of ["Schematic", "Breadboard", "Top"]) {
    const button = page.locator("button", { hasText: new RegExp(`^${view}$`) }).first();
    if (!(await button.count())) continue;
    await d.click(button);
    await d.wait(1100);
  }
  // Down to the description: a part's name in it, pointed at, lights the part up on the picture.
  await smoothScroll(page, 380, 1300);
  await d.wait(200);
  const mention = page.locator(".part-ref", { hasText: "R3" }).first();
  if (await mention.isVisible()) {
    await d.glideToElement(mention, 20);
    await d.wait(1200);
  }
  const guide = page.locator("button, a", { hasText: "Build it step by step" }).first();
  if (await guide.count()) {
    await smoothScroll(page, -380, 1000);
    await d.click(guide);
    await d.wait(1500);
  }
  await n.finish(800);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
