const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.blank("LED chaser", 10, 8);
  await ov.cursor(page, false);
  await page.evaluate(async () => (await import("/demo/series/00-complete-tour/intro-stage.js")).prepare());
  await d.wait(1000);
  d.rollCamera();
  await page.evaluate(() => window.rollIntro());
  const n = narrator(d, "00-intro");
  await n.chapter("Intro");
  await d.wait(500);
  await ov.shade(page, "top");
  await ov.title(page, {
    title: "Perfboard Designer",
    line: "Draw it, try it on a breadboard, build it on perfboard or stripboard",
    tagList: ["Free", "Open source", "Runs in your browser"],
    tagsLater: true,
  });
  await d.wait(700);
  await n.line("intro_1", { gap: 250 });
  await n.line("intro_2");
  await n.line("intro_3");
  await ov.showTags(page);
  await n.leaving(300);
  await ov.untitle(page);
  await ov.unshade(page, "top");
  await n.finish(1100);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
