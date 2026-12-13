// The title sits beside the actual schematic canvas, zoomed in on the output stage.
const { narrator } = require("../lib/narrator.cjs");
const { wheelAt, slowDrag } = require("../lib/moves.cjs");
const ov = require("../lib/overlays.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.open("555 LED blinker", "examples/perfboard-555-blinker.json");
  await page.click("#showSchematicBtn");
  await ov.cursor(page, false);
  await page.addStyleTag({ content: `
    #schematicCanvas { position:fixed; inset:0; width:100vw; height:100vh; z-index:9999; }
    #demoStage { background:linear-gradient(90deg,#0b1411 0%,#0b1411f7 32%,#0b141100 51%); }
    #demoTitle { left:76px; top:185px; }
    #demoTitle .demo-row { gap:12px; }
    #demoTitle svg { width:40px; height:40px; }
    #demoTitle h1 { font-size:26px; font-weight:600; }
    #demoTitle p { margin:28px 0 0; max-width:490px; font-size:92px; font-weight:700;
                   line-height:.97; letter-spacing:-.03em; color:#edf2ec; }
    #demoTitle .demo-url { font-size:28px; margin-top:32px; }
  ` });
  await d.wait(350);
  await page.keyboard.press("0");
  const center = { x: 640, y: 360 };
  await wheelAt(page, center, 2);
  const led = await page.evaluate(() => window.__perfboard.symbolToScreen("D1"));
  await slowDrag(page, center, { x: center.x + 638 - led.x, y: center.y + 515 - led.y }, 550, "middle");
  await d.wait(450);

  d.rollCamera();
  const n = narrator(d, "00-intro");
  await n.chapter("Schematic editor");
  await ov.title(page, { title: "Perfboard Designer", line: "Schematic editor", url: "555 LED blinker" });
  await d.wait(550);
  await n.line("intro");
  await slowDrag(page, center, { x: 612, y: 388 }, n.left(), "middle");
  await n.finish(350);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
