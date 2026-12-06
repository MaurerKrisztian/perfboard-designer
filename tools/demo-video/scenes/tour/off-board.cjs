// Tour clip: parts on the case. Off-board parts, in the Board panel, keeps room round the board; a
// pot placed there, turned to face out of the case, is wired to the board's pin header, and each
// wire's end on the header becomes a dupont plug. Then the 3D board shows them plugged on, which the
// clip ends on, so the poster (its last frame) shows it. Record it with the GPU (README.md).
const fs = require("fs");
const path = require("path");
const { REPO } = require("../../director.cjs");

// The 555 metronome example before its case parts: the board alone, with no room round it.
function bareBoard() {
  const file = JSON.parse(fs.readFileSync(path.join(REPO, "examples/555-metronome-off-board.json"), "utf8"));
  const on = ([c, r]) => c >= 0 && r >= 0 && c < file.board.cols && r < file.board.rows;
  delete file.board.offBoardSpace;
  file.wires = file.wires.filter((w) => [w.from, w.to, ...(w.via ?? [])].every(on));
  file.placedStandardComponents = file.placedStandardComponents.filter((p) => on(p.from) && on(p.to));
  file.placedAdvancedComponents = file.placedAdvancedComponents.filter((p) => on(p.at));
  return file;
}

module.exports = async (d) => {
  await d.open("555 metronome", bareBoard());
  // The 3D board loads once off camera, so it shows at once later on.
  await d.page.click("#open3dViewBtn");
  await d.page.waitForSelector(".board3d-dock");
  await d.page.click("#open3dViewBtn");
  await d.glideTo(330, 560, 1);
  d.rollCamera();
  await d.wait(400);
  await d.click("#offBoardSwitch");
  await d.wait(900);
  // Closer in on the right of the board: the space there, where the pot goes, stays in view.
  const near = await d.hole(30, 7);
  await d.glideTo(near.x, near.y, 14);
  for (let i = 0; i < 2; i++) {
    await d.page.mouse.wheel(0, -100);
    await d.wait(200);
  }
  await d.wait(300);
  // The pot, turned to face out of the case (R while it's being placed), off the board.
  await d.pickPart("pot");
  const spot = await d.hole(29, 9);
  await d.glideTo(spot.x, spot.y, 16);
  for (let i = 0; i < 3; i++) await d.key("r", 180);
  await d.clickHole(29, 9);
  // Its wiper and one end to the header: each wire's end there is a dupont plug.
  await d.click('#quickSwatches button[title="#eab308"]');
  await d.wire([24, 7], [29, 7]);
  await d.click('#quickSwatches button[title="#10b981"]');
  await d.wire([24, 6], [27, 6], [27, 5], [29, 5]);
  await d.glideTo(spot.x - 60, spot.y + 150, 12);
  await d.wait(800);
  // In 3D, the plugs on the header and the wires arching from them to the pot: turned (a right-drag)
  // to look along the board's edge, the header panned (a middle-drag) to the middle, then closer.
  await d.click("#open3dViewBtn");
  await d.wait(700);
  const box = await d.page.locator(".board3d-host canvas").boundingBox();
  const mid = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await d.glideTo(mid.x, mid.y, 15);
  await d.page.mouse.down({ button: "right" });
  await d.page.mouse.move(mid.x + 120, mid.y + 10, { steps: 30 });
  await d.page.mouse.up({ button: "right" });
  await d.wait(300);
  const header = await d.page.evaluate(() => window.__perfboard.holeToScreen(27, 8));
  await d.glideTo(header.x, header.y, 15);
  await d.page.mouse.down({ button: "middle" });
  await d.page.mouse.move(mid.x, mid.y, { steps: 30 });
  await d.page.mouse.up({ button: "middle" });
  for (let i = 0; i < 4; i++) {
    await d.page.mouse.wheel(0, -120);
    await d.wait(150);
  }
  // The cursor comes to rest by the setting it started with.
  const setting = await d.page.locator("#offBoardSwitch").boundingBox();
  await d.glideTo(setting.x + 70, setting.y + 8, 22);
  await d.wait(2400);
};
module.exports.options = { size: "1280x800", width: 960, crf: 30, speed: 1.2 };
