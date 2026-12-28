// Keeping and sharing: the Projects dialog's shelf of boards (opened off camera, so there are a few), File ›
// Export PDF and File › Component List, then the Share dialog's link, opened: the view page a shared board
// is read on, its description's part names lighting up on its picture.
const { narrator } = require("../lib/narrator.cjs");
const B = require("../lib/blinker.cjs");
const { smoothScroll } = require("../lib/moves.cjs");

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
  await d.open("555 blinker", B.blinkerFile());
  await d.glideTo(760, 420, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "08-share");
  const fileMenu = async (item) => {
    await d.click(page.locator(".menu-trigger", { hasText: "File" }));
    await d.wait(350);
    await d.click(page.locator(".menu-panel button", { hasText: item }));
  };

  await n.chapter("Save, share and export", { num: 10, sub: "Projects, PDF, parts list, links" });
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

  // The Share dialog's link to the page to read, opened in this tab (a new tab isn't filmed).
  await n.line("share_3");
  await d.click(page.locator(".header-actions button", { hasText: "Share" }));
  await d.wait(900);
  const link = page.locator(".share-link-input").first();
  await d.glideToElement(link, 16);
  await n.done(-100);
  const url = await link.inputValue();
  await n.line("share_4");
  d.opening = true;
  try {
    await page.goto(url);
    await page.waitForLoadState("networkidle");
  } finally {
    d.opening = false;
  }
  await d.glideTo(700, 330, 1);
  await d.wait(1600);
  // Down to the description: a part's name in it, pointed at, lights the part up on the picture.
  await smoothScroll(page, 380, 1400);
  await d.wait(300);
  const mention = page.locator(".part-ref", { hasText: "C4" }).first();
  if (await mention.isVisible()) {
    await d.glideToElement(mention, 20);
    await d.wait(1400);
  }
  await n.finish(800);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
