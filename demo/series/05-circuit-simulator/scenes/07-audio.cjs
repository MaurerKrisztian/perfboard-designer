// A guitar riff through two diodes: the clipper running on its test tone, then Audio processing with a
// recording, the clean sound and the circuit's, both as the page plays them.
const path = require("path");
const { narrator } = require("../../../lib/narrator.cjs");
const { tapSound, collectSound } = require("../../../lib/sound-tap.cjs");
const { options, start, cam, zoomable, middle, scrollPanel } = require("./sim.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await tapSound(d);
  await d.open("Empty", { version: 3, board: { type: "perfboard", cols: 24, rows: 18 }, pads: [], wires: [], ics: [], standardComponents: [], advancedComponents: [] });
  await start(d);
  // The example as its own project: a 440 Hz tone on its input, the scope on both jacks.
  await page.click(".audio-open");
  const circuit = page.locator(".audio-card select").nth(1);
  await circuit.selectOption({ label: "Example · Diode clipper" });
  d.opening = true;
  await page.click(".audio-card button:has-text('Open as new project')");
  await page.waitForFunction(() => window.__perfboard.schematic()?.symbols.length === 6);
  d.opening = false;
  await d.wait(1200);
  await scrollPanel(d, ".sim-scope-section", 135);
  await d.glideTo(620, 700, 1);
  await d.wait(1200);

  d.rollCamera();
  const n = narrator(d, "07-audio");
  await n.chapter("Run a recording through it", { num: 7, sub: "Experimental, and a lot of fun" });
  await d.wait(250);
  await n.line("audio_1");
  await d.wait(900);
  const screen = await middle(d, ".sim-screen");
  await cam(d, { x: screen.x, y: screen.y + 20, scale: 2, ms: 1100 });
  await d.wait(1900);
  await cam(d, { ms: 700 });
  await page.locator(".audio-open").scrollIntoViewIfNeeded();
  await d.click(".audio-open");
  await page.waitForSelector(".audio-card");
  await page.locator(".audio-card input[type=file]").setInputFiles(path.join(__dirname, "..", "riff.wav"));
  await page.waitForFunction(() => [...document.querySelectorAll(".audio-card select")][0]?.value === "File");
  await circuit.selectOption({ label: "Example · Diode clipper" });
  // A hot signal, as from a pedal's gain stage: ten volts.
  await page.click(".audio-advanced");
  await page.locator(".audio-parameters input").first().fill("10");
  await page.click(".audio-advanced");
  await d.wait(200);
  await n.done();

  await n.line("audio_2", { gap: 50 });
  const play = page.locator(".audio-card button", { hasText: "Play original" });
  await d.glideToElement(play, 16);
  await n.done();
  await page.mouse.down();
  await page.mouse.up();
  await d.wait(2550);
  await play.or(page.locator(".audio-card button[aria-label='Pause audio']")).first().click();

  const render = page.locator(".audio-card .btn-accent", { hasText: "Render" });
  await d.glideToElement(render, 12);
  await n.line("audio_3", { gap: 100 });
  // It takes about as long to work out as the line does to say.
  await render.click();
  await page.waitForSelector(".audio-readings", { timeout: 30000 });
  // All of it as the circuit leaves it, but for a moment of the clean one, to compare.
  await d.glideToElement(page.locator(".audio-transport .board-switch button", { hasText: "Original" }), 30);
  await d.wait(900);
  const switches = [];
  for (const [name, hold] of [["Original", 1300], ["Processed", 1900]]) {
    await d.glideToElement(page.locator(".audio-transport .board-switch button", { hasText: name }), 8);
    await page.mouse.down();
    await page.mouse.up();
    switches.push(d.elapsed());
    await d.wait(hold);
  }
  n.sounds(await collectSound(d, "07-audio"), [-27, -20, -27, -20], switches);
  await n.finish(1000);
};
module.exports.options = options;
