// A greenhouse alarm: the sensor warmed on the board, and the text it sends, on the phone in the panel.
const { narrator } = require("../../../lib/narrator.cjs");
const { options, projects, startWithCode, cam, zoomable, control, dial, scrollPanel, middle } = require("./code.cjs");

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await d.open("Greenhouse alarm", projects.text());
  await startWithCode(d, { code: false });
  await scrollPanel(d, ".sim-talk", 220);
  await d.glideTo(560, 740, 1);
  await d.wait(4500);
  d.rollCamera();
  const n = narrator(d, "07-text");
  await n.chapter("It sends texts", { num: 7, sub: "A phone module, and the phone", showFor: 3800 });
  await d.wait(300);
  await n.line("text_1");
  await n.leaving(2300);
  await cam(d, { x: 480, y: 330, scale: 1.5, ms: 1000 });
  const { x, y } = await control(d, "text", "U2.temperature");
  await d.glideTo(x, y, 24);
  await n.done(-150);
  await n.line("text_2");
  await dial(d, { x, y }, 29, 1100, { glide: 0 });
  const phone = await middle(d, ".sim-talk");
  await cam(d, { x: phone.x, y: phone.y, scale: 1.8, ms: 900 });
  await d.glideTo(1180, 640, 10);
  await page.waitForFunction(() => /Greenhouse/.test(document.querySelector(".sim-talk")?.innerText ?? ""), null, { timeout: 9000 });
  await n.finish(1900);
};
module.exports.options = options;
