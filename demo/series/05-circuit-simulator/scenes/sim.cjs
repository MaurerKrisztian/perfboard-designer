// What the simulator's scenes share: starting it, moving in on a detail, its sliders, labels over the
// picture. (Not a scene: make.cjs films only files named NN-name.cjs.)
const { readExample } = require("../../../lib/moves.cjs");
const ov = require("../../../lib/overlays.cjs");
const { zoomable, moveIn, moveOut } = require("../../../lib/camera.cjs");

// 1920x1080 of the editor laid out as on a 1440x810 screen, where its header has room for everything.
const options = { size: "1440x810", scale: 4 / 3, fps: 30, crf: 16, endsOnTime: true };

/**
 * The LED chaser (the complete tour's, with wiring of its own), its clock's resistor R2 changed to `r2`. Only
 * its board: the file has its schematic and breadboard too, which these scenes don't show.
 */
function chaser(r2) {
  const { schematic, breadboard, requirements, ...project } = readExample("demo/series/05-circuit-simulator/led-chaser.json");
  if (r2) project.placedStandardComponents.find((p) => p.ref === "R2").value = r2;
  return project;
}

/** Starts the simulator off camera: O, then its notice's Run. */
async function start(d) {
  const { page } = d;
  await page.keyboard.press("o");
  await page.click(".simulation-notice button[value=run]");
  await page.waitForSelector(".sim-player");
  await d.wait(600);
}

/** Loads the simulator once and stops it again, so it starts at once on camera. */
async function warm(d) {
  await start(d);
  await d.page.keyboard.press("o");
  await d.page.waitForSelector(".sim-player", { state: "detached" });
  await d.wait(300);
}

/** Moves in on {x, y} (as it's seen now), `scale` times closer, over `ms`; `cam(d)` goes back out. */
const cam = (d, { x, y, scale = 1, ms = 900 } = {}) => (scale === 1 ? moveOut(d, ms) : moveIn(d, { x, y, scale, ms }));

/** The middle of an element, in page px. */
async function middle(d, selector) {
  const box = await (typeof selector === "string" ? d.page.locator(selector).first() : selector).boundingBox();
  if (!box) throw new Error(`Not on screen: ${selector}`);
  return { x: box.x + box.width / 2, y: box.y + box.height / 2, box };
}

// Where a range input's thumb stands at `value`, in page px.
async function thumb(d, slider, value) {
  const [{ box }, { min, max }] = [
    await middle(d, slider),
    await slider.evaluate((el) => ({ min: Number(el.min), max: Number(el.max) })),
  ];
  const half = 8;
  return { x: box.x + half + (box.width - 2 * half) * ((value - min) / (max - min)), y: box.y + box.height / 2 };
}

/** Drags a slider's thumb to `to` over `ms`, as a hand does. */
async function slide(d, slider, to, ms = 900) {
  const from = await thumb(d, slider, Number(await slider.inputValue()));
  const end = await thumb(d, slider, to);
  await d.glideTo(from.x, from.y, 16);
  await d.wait(120);
  await d.page.mouse.down();
  const steps = Math.max(8, Math.round(ms / 33));
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    await d.page.mouse.move(from.x + (end.x - from.x) * e, from.y);
    await d.wait(28);
  }
  await d.page.mouse.up();
}

/** Puts the scope on the wires at these holes, in that order: the first is drawn in orange, the next in blue. */
async function probe(d, holes) {
  for (const [col, row] of holes) {
    await d.page.click(".sim-tool[aria-label='Add a probe']");
    const at = await d.hole(col, row);
    await d.page.mouse.click(at.x, at.y);
    await d.wait(250);
  }
}

/** The panel's words, to check a scene shows what it says. */
const panel = (d) => d.page.locator(".sim-panel").innerText();

/** Scrolls the running circuit's panel until `selector` is `below` px under its top. */
async function scrollPanel(d, selector, below = 120) {
  await d.page.locator(selector).first().evaluate((el, below) => {
    let box = el.parentElement;
    while (box && !(box.scrollHeight > box.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(box).overflowY))) box = box.parentElement;
    box?.scrollTo({ top: box.scrollTop + el.getBoundingClientRect().top - box.getBoundingClientRect().top - below, behavior: "smooth" });
  }, below);
  await d.wait(500);
}

/** Hides everything round the 3D board: for a shot of the board alone. */
const bare = (page, on = true) =>
  page.evaluate((on) => {
    let style = document.getElementById("demoBare");
    if (!style) {
      style = document.createElement("style");
      style.id = "demoBare";
      document.head.appendChild(style);
    }
    style.textContent = on
      ? "#boardBar, .stage-foot, .tool-rail { display: none !important; }" +
        ".app-header, .sim-mini, .board3d-dock, .board3d-hint, .sim-tip { visibility: hidden !important; }" +
        ".board3d-host, .board3d-host * { cursor: none !important; }"
      : "";
  }, on);

/** The running 3D board on its own, no panel beside it, its wires' voltages in colour but not in figures. */
async function boardAlone(d, closer = 3) {
  const { page } = d;
  await page.locator(".sim-shows button", { hasText: "Values" }).click();
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-host canvas");
  await d.wait(900);
  await page.keyboard.press("f");
  await bare(page);
  await ov.cursor(page, false);
  await d.wait(900);
  const { x, y } = await middle(d, ".board3d-host canvas");
  await page.mouse.move(x, y);
  for (let i = 0; i < closer; i++) {
    await page.mouse.wheel(0, -120);
    await d.wait(160);
  }
  await d.wait(600);
  return { x, y };
}

/**
 * Turns the 3D board, from this moment on, by dragging from one point to the other in `ms`: the scene goes on
 * meanwhile. For a scene filmed frame by frame (stepped.cjs).
 */
async function turn(d, from, to, ms) {
  const { page } = d;
  await page.mouse.move(from.x, from.y);
  await page.mouse.down({ button: "right" });
  const start = d.elapsed();
  const end = d.eachFrame(async (now) => {
    const t = Math.min(1, (now - start) / ms);
    const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    await page.mouse.move(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e);
    if (t < 1) return;
    end();
    await page.mouse.up({ button: "right" });
  });
}

module.exports = { options, chaser, start, warm, zoomable, cam, middle, thumb, slide, probe, panel, scrollPanel, bare, boardAlone, turn };
