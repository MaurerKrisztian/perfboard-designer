// Parts off the board, a showcase with captions: the 555 metronome's board alone, then room round it
// switched on and its case parts placed there and wired in, one kind of connector at a time (a pot's
// wires on a pin header, a speaker's in a JST plug, the power switch and jack's into the screw
// terminal), a part refused across the board's edge, then the finished example: the build guide's
// last stage and the 3D board, close up on each kind of lead. Record it with the GPU (README.md).
const fs = require("fs");
const path = require("path");
const { REPO } = require("../director.cjs");

const EXAMPLE = "demo/fixtures/555-metronome-off-board.json";

// The example before its case parts: the board alone, with no room round it.
function bareBoard() {
  const file = JSON.parse(fs.readFileSync(path.join(REPO, EXAMPLE), "utf8"));
  const on = ([c, r]) => c >= 0 && r >= 0 && c < file.board.cols && r < file.board.rows;
  delete file.board.offBoardSpace;
  file.wires = file.wires.filter((w) => [w.from, w.to, ...(w.via ?? [])].every(on));
  file.placedStandardComponents = file.placedStandardComponents.filter((p) => on(p.from) && on(p.to));
  file.placedAdvancedComponents = file.placedAdvancedComponents.filter((p) => on(p.at));
  return file;
}

module.exports = async (d) => {
  const { page } = d;
  const hole = (c, r) => page.evaluate(([c, r]) => window.__perfboard.holeToScreen(c, r), [c, r]);
  const color = (hex) => d.click(`#quickSwatches button[title="${hex}"]`);
  // The flat board: back to the whole of it, then closer in round a hole, the wheel there.
  const fit = async () => {
    await d.key("0", 500);
  };
  const zoomAt = async (c, r, ticks) => {
    const at = await hole(c, r);
    await d.glideTo(at.x, at.y, 16);
    for (let i = 0; i < ticks; i++) {
      await page.mouse.wheel(0, -100);
      await d.wait(220);
    }
    await d.wait(300);
  };
  // A part from the parts search, turned `turns` quarter turns while it's placed, at a hole.
  const placeAt = async (query, [c, r], turns = 0) => {
    await d.pickPart(query);
    const at = await hole(c, r);
    await d.glideTo(at.x, at.y, 18);
    for (let i = 0; i < turns; i++) await d.key("r", 200);
    await d.clickHole(c, r);
  };

  await d.open("555 metronome", bareBoard());
  // The 3D board loads once off camera, so it shows at once later on.
  await page.click("#open3dViewBtn");
  await page.waitForSelector(".board3d-dock");
  await page.click("#open3dViewBtn");
  await d.glideTo(640, 380, 1);
  d.rollCamera();

  await d.say("New in Perfboard Designer: parts off the board", 2600);
  await d.say("A board's knobs, jacks and switches go on its case, wired to it", 2800);

  await d.caption("Off-board parts keeps room round the board for them");
  await d.click("#offBoardSwitch");
  await d.wait(2400);

  // The speed knob, on a pin header.
  await d.caption("Place each one where it goes on the case");
  await zoomAt(30, 7, 2);
  await placeAt("pot", [29, 9], 3);
  await d.wait(900);
  await d.caption("Wired to a pin header, each wire ends in a dupont plug");
  await color("#eab308");
  await d.wire([24, 7], [29, 7]);
  await color("#10b981");
  await d.wire([24, 6], [27, 6], [27, 5], [29, 5]);
  await d.glideTo(980, 600, 14);
  await d.wait(2200);

  // Across the edge: refused.
  await d.caption("A part goes all on the board or all off it");
  await d.pickPart("toggle switch");
  const across = await hole(23, 11);
  await d.glideTo(across.x, across.y, 20);
  await d.wait(1200);
  // A click there places nothing.
  await page.mouse.down();
  await page.mouse.up();
  await d.wait(1600);
  const outside = await hole(28, 12);
  await d.glideTo(outside.x, outside.y, 16);
  await d.wait(1000);
  await d.key("Escape", 600);

  // The speaker, in a JST plug.
  await d.caption("A speaker's wires end in a JST plug");
  await fit();
  await zoomAt(5, 15, 2);
  await placeAt("speaker 28", [2, 17]);
  await color("#ef4444");
  await d.wire([5, 14], [5, 16], [2, 16], [2, 17]);
  await color("#3b82f6");
  await d.wire([6, 14], [6, 17], [5, 17]);
  await d.glideTo(560, 640, 14);
  await d.wait(2200);

  // The power switch and jack, into the screw terminal.
  await d.caption("Power comes in through a screw terminal, its wires clamped from in front");
  await fit();
  await zoomAt(-3, 5, 2);
  await placeAt("toggle switch", [-3, 3], 2);
  await placeAt("dc barrel", [-5, 7], 2);
  await color("#ef4444");
  await d.wire([1, 3], [-3, 3]);
  await d.wire([-5, 7], [-5, 3]);
  await color("#3b82f6");
  await d.wire([1, 5], [-2, 5], [-2, 8], [-7, 8], [-7, 7]);
  await d.glideTo(560, 640, 14);
  await d.wait(2400);

  // The finished board, opened as a share link opens it: on the same page, without a reload (the
  // recorder takes any other navigation for the dev server's reload, unless `opening` says so).
  await d.caption("Finished, with its beat light and stop switch");
  const finished = JSON.parse(fs.readFileSync(path.join(REPO, EXAMPLE), "utf8"));
  d.opening = true;
  try {
    await page.evaluate((file) => {
      location.hash = `name=${encodeURIComponent("555 metronome")}&json=${encodeURIComponent(JSON.stringify(file))}`;
    }, finished);
    await page.waitForFunction(() => window.__perfboard.parts().length === 22);
    await d.settled();
    await d.wait(600);
  } finally {
    d.opening = false;
  }
  await d.wait(2200);

  // The build guide: the case parts and their wires come last.
  await d.caption("The build guide leaves the case parts for last");
  await d.click("#buildModeBtn");
  await d.wait(1200);
  const offStep = await page.evaluate(() => window.__perfboard.build().steps.findIndex((s) => s.title === "Parts off the board"));
  while ((await page.evaluate(() => window.__perfboard.build().step)) < offStep) await d.key("ArrowRight", 320);
  await d.glideTo(1150, 300, 14);
  await d.wait(3600);
  await d.click("#buildModeBtn");
  await d.wait(600);

  // The 3D board: each kind of lead, close up.
  await d.caption("In 3D, each wire is plugged in, screwed in or soldered");
  await d.click("#open3dViewBtn");
  await d.wait(2600);
  const box = await page.locator(".board3d-host canvas").boundingBox();
  const mid = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const angled = async () => {
    await d.click(page.locator(".board3d-dock [data-view=angled]"));
    await d.wait(1300);
  };
  // Turns the board (a right-drag), brings a hole to the middle (a middle-drag), then closer in.
  const closeUp = async (turn, [c, r], ticks) => {
    await d.glideTo(mid.x, mid.y, 12);
    await page.mouse.down({ button: "right" });
    await page.mouse.move(mid.x + turn[0], mid.y + turn[1], { steps: 35 });
    await page.mouse.up({ button: "right" });
    await d.wait(500);
    const at = await hole(c, r);
    await d.glideTo(at.x, at.y, 14);
    await page.mouse.down({ button: "middle" });
    await page.mouse.move(mid.x, mid.y, { steps: 35 });
    await page.mouse.up({ button: "middle" });
    await d.wait(400);
    for (let i = 0; i < ticks; i++) {
      await page.mouse.wheel(0, -120);
      await d.wait(160);
    }
    await d.glideTo(box.x - 90, box.y + box.height - 60, 14);
  };
  await angled();
  await d.caption("Dupont plugs on a pin header");
  await closeUp([120, 10], [27, 8], 4);
  await d.wait(2600);
  await angled();
  await d.caption("Dupont pins in a female header, a JST plug in its header");
  await closeUp([-60, 40], [8, 16], 4);
  await d.wait(2800);
  await angled();
  await d.caption("Wires clamped in a screw terminal");
  await closeUp([200, 0], [0, 4], 4);
  await d.wait(2600);
  await angled();
  await d.caption("And wires soldered straight into holes");
  await closeUp([-180, 40], [7, 15], 4);
  await d.wait(2600);
  await angled();
  await d.wait(1400);

  await d.say("perfboarddesigner.com", 2800);
};
module.exports.options = { size: "1280x720" };
