// Tour clip: Build shows the board a step at a time, lowest parts first; clicking a part on the board
// ticks it off, and the step's last tick moves on to the next.
module.exports = async (d) => {
  await d.open("555 blinker", "examples/perfboard-555-blinker.json");
  await d.glideTo(640, 400, 1);
  d.rollCamera();
  await d.wait(600);
  await d.click("#buildModeBtn");
  await d.wait(1300);
  // Step 1: the resistors and the diode appear; each ticked by a click on its lead.
  await d.clickHole(15, 2);
  await d.clickHole(15, 7);
  await d.clickHole(8, 10);
  await d.clickHole(3, 4);
  await d.wait(1600);
  // Step 2: the empty socket, with the red link that shares its pin 4 hole. Step done in the bar
  // ticks them off; then the small capacitors.
  await d.click(d.page.locator(".build-bar button.is-primary"));
  await d.wait(1400);
  await d.click(d.page.locator(".build-bar button.is-primary"));
  await d.wait(2200);
};
module.exports.options = { size: "1280x800", width: 960, crf: 28 };
