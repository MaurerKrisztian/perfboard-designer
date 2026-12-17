// On your phone: the editor in a phone-sized frame (390 × 844, the page's phone layout), the blinker open in
// it: its bottom toolbar; Add sliding the parts up; a resistor picked and placed with two taps (clicks, as
// the recorder has no touch); the Nets sheet; then the view page's build guide at a phone's size. The video
// stays the size of the others: the frame stands in the middle of a dark page made for it.
const { narrator } = require("../../../lib/narrator.cjs");
const T = require("./tour.cjs");

const PHONE = { width: 390, height: 844 };
const SCALE = 0.8;

// The page holding the phone: the frame, scaled, in the middle, and the recorder's cursor dot, drawn here
// since this page isn't one the recorder loaded.
const html = (src) => `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  html, body { margin: 0; height: 100%; background: radial-gradient(ellipse at 50% 40%, #1b2a24 0%, #0b1411 70%); overflow: hidden; }
  #phone { position: absolute; left: 50%; top: 50%; width: ${PHONE.width}px; height: ${PHONE.height}px;
    transform: translate(-50%, -50%) scale(${SCALE}); border-radius: 46px; padding: 14px; background: #050807;
    box-shadow: 0 0 0 2px #2c4038, 0 30px 80px rgba(0,0,0,.6); }
  #phone iframe { width: 100%; height: 100%; border: 0; border-radius: 34px; background: #0b1411; }
  #demoCursor { position: fixed; z-index: 99999; width: 18px; height: 18px; border-radius: 50%; background: rgba(255,200,60,.6);
    border: 2px solid #fff; pointer-events: none; transform: translate(-50%,-50%); left: -50px; top: -50px; transition: transform .1s; }
</style></head><body><div id="phone"><iframe src="${src}" allow="clipboard-write"></iframe></div><div id="demoCursor"></div>
<script>
  const dot = document.getElementById("demoCursor");
  addEventListener("mousemove", (e) => { dot.style.left = e.clientX + "px"; dot.style.top = e.clientY + "px"; }, true);
  addEventListener("mousedown", () => (dot.style.transform = "translate(-50%,-50%) scale(.6)"), true);
  addEventListener("mouseup", () => (dot.style.transform = "translate(-50%,-50%)"), true);
  // Over the phone its own page draws the cursor, so this one would be a second one, left at its edge.
  const phone = document.querySelector("#phone iframe");
  phone.addEventListener("mouseenter", () => (dot.style.visibility = "hidden"));
  phone.addEventListener("mouseleave", () => (dot.style.visibility = ""));
</script></body></html>`;

module.exports = async (d) => {
  const { page } = d;
  // Off camera: the editor first (the dev server's page, so the frame is on its origin), then the phone.
  await d.blank("Setup", 10, 8);
  const project = T.blinkerProject({ breadboard: true, board: true, description: true });
  const src = `${new URL(page.url()).origin}/app/#name=${encodeURIComponent("555 blinker")}&json=${encodeURIComponent(JSON.stringify(project))}`;
  d.opening = true;
  try {
    await page.setContent(html(src));
    const frame = await (await page.waitForSelector("#phone iframe")).contentFrame();
    await frame.waitForFunction(() => document.documentElement.dataset.editorReady === "true" && window.__perfboard);
    await frame.evaluate(() => window.__perfboard.settled());
  } finally {
    d.opening = false;
  }
  const frame = await (await page.$("#phone iframe")).contentFrame();
  const dismiss = frame.locator(".empty-board-card .empty-board-close");
  if (await dismiss.count()) await dismiss.click();
  // Page coordinates of hole [c, r] in the phone.
  const box = await page.locator("#phone iframe").boundingBox();
  const k = box.width / PHONE.width;
  const hole = async (c, r) => {
    const at = await frame.evaluate(([c, r]) => window.__perfboard.holeToScreen(c, r), [c, r]);
    return { x: box.x + at.x * k, y: box.y + at.y * k };
  };
  const tap = async (at, steps = 18) => {
    await d.glideTo(at.x, at.y, steps);
    await d.wait(220);
    await page.mouse.down();
    await d.wait(90);
    await page.mouse.up();
    await d.wait(450);
  };
  const tapElement = async (locator, steps) => {
    const b = await locator.boundingBox();
    await tap({ x: b.x + b.width / 2, y: b.y + b.height / 2 }, steps);
  };
  await d.glideTo(box.x + box.width + 120, box.y + box.height * 0.6, 1);
  await d.wait(600);
  d.rollCamera();
  const n = narrator(d, "14-phone");

  await n.chapter("On your phone", { num: 17, sub: "The same editor, by touch", atEdge: true });
  await n.line("phone_1");
  await d.wait(600);
  // Add: the parts slide up; a resistor, placed with two taps.
  await tapElement(frame.locator("#mobileNav .nav-add"));
  await d.wait(700);
  const resistor = frame.locator(".catalog-row", { hasText: /^Resistor$/ }).first();
  await resistor.waitFor();
  await tapElement(resistor);
  await d.wait(500);
  for (const [c, r] of [[17, 13], [17, 9]]) await tap(await hole(c, r));
  await d.wait(600);
  // The Nets sheet.
  await tapElement(frame.locator("#mobileNav button", { hasText: "Nets" }));
  await d.wait(1600);
  await tapElement(frame.locator("#mobileNav button", { hasText: "Nets" }));
  await d.wait(500);
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
