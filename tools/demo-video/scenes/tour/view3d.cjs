// Tour clip: the 3D board, shown with 3D view and turned round by dragging the bench beside it, a
// part picked there as on the flat board (it lights up, with the selection bar, and its pins'
// names show by its pins), then the Bottom view's copper side (its solder paths and joints), where
// the pointer resting on one of the chip's joints names its pins there, and back to the angled
// view. Record it on a machine with a GPU: in software WebGL (SwiftShader) the headless browser
// draws the 3D board too slowly and the clip stutters.
module.exports = async (d) => {
  await d.open("555 blinker", "examples/perfboard-555-blinker.json");
  await d.glideTo(900, 300, 1);
  d.rollCamera();
  await d.wait(500);
  await d.click("#open3dViewBtn");
  await d.wait(1500);
  const box = await d.page.locator(".board3d-host canvas").boundingBox();
  // The bench above the board: a drag there turns it.
  const [x, y] = [box.x + box.width * 0.45, box.y + box.height * 0.14];
  await d.glideTo(x, y, 15);
  await d.page.mouse.down();
  await d.page.mouse.move(x + 260, y + 30, { steps: 60 });
  await d.page.mouse.move(x - 60, y - 10, { steps: 60 });
  await d.page.mouse.up();
  await d.wait(600);
  // The chip, picked: it lights up, its pins are named, and the selection bar says what can be
  // done to it.
  const chip = await d.page.evaluate(() => window.__perfboard.partToScreen("U1"));
  await d.glideTo(chip.x, chip.y, 20);
  await d.wait(300);
  await d.page.mouse.down();
  await d.page.mouse.up();
  await d.wait(1600);
  await d.page.keyboard.press("Escape");
  await d.click(d.page.locator(".board3d-dock [data-view=bottom]"));
  await d.wait(1200);
  // One of the chip's joints from below (pin 6): the pointer resting on it names the chip's pins.
  const joint = await d.page.evaluate(() => window.__perfboard.holeToScreen(13, 8));
  await d.glideTo(joint.x, joint.y, 20);
  await d.wait(2200);
  await d.click(d.page.locator(".board3d-dock [data-view=angled]"));
  await d.wait(1200);
};
module.exports.options = { size: "1280x800", width: 960, crf: 33 };
