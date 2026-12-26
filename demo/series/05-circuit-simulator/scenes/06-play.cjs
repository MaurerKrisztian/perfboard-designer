// The light theremin, played: the first phrase of In the Hall of the Mountain King (Grieg, 1875), each note a
// light level found beforehand, off camera, by reading the circuit's own pitch. What's heard is what the page
// plays (lib/sound-tap.cjs).
const ov = require("../../../lib/overlays.cjs");
const { narrator } = require("../../../lib/narrator.cjs");
const { tapSound, collectSound } = require("../../../lib/sound-tap.cjs");
const { options, start, cam, zoomable, slide, middle, scrollPanel } = require("./sim.cjs");

const NOTES = { A3: 220, B3: 246.94, C4: 261.63, D4: 293.66, "D#4": 311.13, E4: 329.63, G4: 392, A4: 440, "A#3": 233.08 };
// [note, eighths]
const TUNE = [
  ["A3", 1], ["B3", 1], ["C4", 1], ["D4", 1], ["E4", 1], ["C4", 1], ["E4", 2],
  ["D#4", 1], ["B3", 1], ["D#4", 2], ["D4", 1], ["A#3", 1], ["D4", 2],
  ["A3", 1], ["B3", 1], ["C4", 1], ["D4", 1], ["E4", 1], ["C4", 1], ["E4", 1], ["A4", 1],
  ["G4", 1], ["E4", 1], ["C4", 1], ["E4", 1], ["G4", 4],
];
// An eighth's length in ms: quicker and quicker, as the piece goes, but never so quick that the notes run
// together: a sound's pitch is taken over a quarter of a second, so it glides from each to the next.
const EIGHTH = [370, 270];

// The slider's place for each note: the pitch read at a few places, and the places between worked out.
async function tuned(d, light) {
  const read = [];
  for (let at = 220; at <= 310; at += 15) {
    await light.fill(String(at));
    await d.wait(650);
    const text = await d.page.locator(".sim-channel").first().innerText();
    read.push([at, Number(text.match(/([\d.]+) Hz/)[1])]);
  }
  return Object.fromEntries(
    Object.entries(NOTES).map(([note, hertz]) => {
      const i = read.findIndex(([, f]) => f >= hertz);
      if (i < 1) throw new Error(`${note} is out of reach: ${JSON.stringify(read)}`);
      const [[a, fa], [b, fb]] = [read[i - 1], read[i]];
      return [note, Math.round(a + ((b - a) * Math.log(hertz / fa)) / Math.log(fb / fa))];
    })
  );
}

module.exports = async (d) => {
  const { page } = d;
  await zoomable(d);
  await tapSound(d);
  await d.open("Light theremin", "examples/light-theremin.json");
  await page.click("#showSchematicBtn");
  await d.wait(400);
  await start(d);
  const sound = page.locator(".sim-shows button", { hasText: "Sound" });
  await sound.click();
  const light = page.locator(".sim-inputs input[aria-label=Light]");
  const places = await tuned(d, light);
  console.log("Tuned:", JSON.stringify(places));
  await light.fill("180");
  await scrollPanel(d, ".sim-scope-section", 135);
  await d.glideTo(620, 700, 1);
  await d.wait(900);

  d.rollCamera();
  const n = narrator(d, "06-play");
  await n.chapter("Play it", { num: 6, sub: "Buzzers and speakers make a sound" });
  await d.wait(250);
  await n.line("play_1");
  await d.wait(3300);
  await slide(d, light, 290, 1700);
  await slide(d, light, places.A3, 1100);

  await n.line("play_2", { gap: 150 });
  await scrollPanel(d, ".sim-shows", 110);
  await d.glideToElement(sound, 18);
  await n.done(-200);
  await page.mouse.down();
  await page.mouse.up();
  // It sounds from here on, on the tune's first note, until it's switched off at its end.
  const { x } = await middle(d, ".sim-screen");
  await scrollPanel(d, ".sim-scope-section", 60);
  await cam(d, { x: x - 250, y: 440, scale: 1.22, ms: 700 });
  await ov.pill(page, "pillTune", "♪  In the Hall of the Mountain King, Edvard Grieg", { x: 440, y: 728, tone: "music" });
  const steps = TUNE.map(([note, eighths], i) => ({ to: places[note], ms: eighths * (EIGHTH[0] + ((EIGHTH[1] - EIGHTH[0]) * i) / (TUNE.length - 1)) }));
  await light.evaluate(
    (el, steps) =>
      new Promise((done) => {
        const put = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
        const dot = document.getElementById("demoCursor");
        const set = (value) => {
          put.call(el, String(Math.round(value)));
          el.dispatchEvent(new Event("input", { bubbles: true }));
          const plain = el.getBoundingClientRect();
          const at = window.__camera.seen(plain.toJSON());
          const box = { left: at.x, top: at.y, width: plain.width * window.__camera.s, height: plain.height * window.__camera.s };
          const half = (8 * box.width) / el.offsetWidth;
          dot.style.left = `${box.left + half + ((box.width - 2 * half) * (value - el.min)) / (el.max - el.min)}px`;
          dot.style.top = `${box.top + box.height / 2}px`;
        };
        let from = Number(el.value);
        let i = 0;
        let began = performance.now();
        // From note to note in 35 ms, as a hand over a lamp would.
        const tick = (now) => {
          const step = steps[i];
          if (!step) return done();
          set(from + (step.to - from) * Math.min(1, (now - began) / 35));
          if (now - began >= step.ms) {
            began += step.ms;
            from = step.to;
            i++;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
    steps
  );
  // Quiet again.
  await sound.evaluate((el) => el.click());
  await d.wait(500);
  await ov.unpill(page, "pillTune");
  await n.line("play_3");
  await d.wait(500);
  await cam(d, { ms: 1100 });
  await n.done(300);
  n.sounds(await collectSound(d, "06-play"), -25);
  await n.finish(1200);
};
module.exports.options = options;
