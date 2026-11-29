// Tour clip: Circuit view redraws the board like a circuit diagram, every net in its own colour; a
// net lit from the Nets panel shows where its colour runs. It ends on the circuit view, so the
// poster (the last frame) shows it. The cursor keeps off the board, along its toolbar and down the
// Nets panel, so no hole on it shows hovered.
module.exports = async (d) => {
  await d.open("555 blinker", "examples/perfboard-555-blinker.json");
  await d.glideTo(930, 140, 1);
  d.rollCamera();
  await d.wait(900);
  await d.click("#circuitViewBtn");
  await d.wait(2600);
  await d.glideTo(1150, 140);
  // TRIG/THRESH, the timing net: lit, then put out again.
  const net = d.page.locator(".nets-panel .net").nth(2);
  await d.click(net);
  await d.wait(2000);
  await d.click(net);
  await d.wait(500);
  await d.glideTo(1150, 140);
  await d.glideTo(930, 140);
  await d.wait(1300);
};
module.exports.options = { size: "1280x800", width: 960, crf: 28 };
