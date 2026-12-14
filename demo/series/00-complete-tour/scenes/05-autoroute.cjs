// Autoroute, on the perfboard as 04-perfboard.cjs leaves it: the example's board less the two connections
// left for it (U1.3 to R3, U1.5 to C2), the ratsnest on. Autoroute (Missing) wires only those, keeping every
// wire laid by hand; All lays the whole board out again from scratch; its settings, only jumpers, route it
// again to compare; then one Undo goes back to the wiring laid by hand.
const { narrator } = require("../../../lib/narrator.cjs");
const B = require("../../../lib/blinker.cjs");
const T = require("./tour.cjs");

const LEFT = [8, 12];

module.exports = async (d) => {
  const { page } = d;
  const project = T.blinkerProject({ breadboard: true, board: true });
  project.wires = B.blinkerFile().wires.filter((_, i) => !LEFT.includes(i));
  await d.open("555 blinker", project);
  if (!(await page.locator(".reqs[open]").count())) await page.click(".reqs > summary");
  if (!(await page.locator(".reqs-ratsnest input").isChecked())) await page.click(".reqs-ratsnest");
  await d.settled();
  await d.glideTo(760, 470, 1);
  await d.wait(500);
  d.rollCamera();
  const n = narrator(d, "05-autoroute");
  const autoroute = page.locator(".reqs-route .btn-accent", { hasText: "Autoroute" });
  // Waits for the run just started to be done, its summary saying `text`.
  const routed = async (text) => {
    await page.waitForFunction((text) => document.querySelector(".reqs-route-result")?.textContent?.includes(text), text);
    await d.settled();
  };
  // Glides along holes, resting a moment on each: over the wiring just laid.
  const glideOver = async (holes, rest = 250) => {
    for (const [c, r] of holes) {
      const at = await d.hole(c, r);
      await d.glideTo(at.x, at.y, 22);
      await d.wait(rest);
    }
  };

  await n.chapter("Autoroute", { num: 5, sub: "Wire what's missing, or all of it" });
  // What's left: the dashed lines on the board, then Autoroute.
  await n.line("route_start");
  await glideOver([[9, 9], [13, 10]], 500);
  await d.glideToElement(autoroute, 18);

  // Missing: only those connections are wired, every wire laid by hand stays.
  await n.line("route_2");
  await d.wait(700);
  await autoroute.click();
  await routed("Added");
  const handLaid = await page.evaluate(() => window.__perfboard.project().wires.length);
  await glideOver([[9, 9], [13, 10], [6, 12]]);
  await n.done(-300);

  // All: every wire off, the whole board laid out again.
  await n.line("route_3");
  await d.click(page.locator("#autorouteScope button", { hasText: "All" }));
  await d.wait(200);
  await d.glideToElement(autoroute, 12);
  await d.wait(150);
  await autoroute.click();
  await routed("Took off");
  await glideOver([[12, 3], [16, 8], [7, 11]], 300);
  await n.done(-300);

  // The settings: only jumpers, saved, and it routes again.
  await n.line("route_4");
  await d.click(".reqs-route-settings");
  await page.waitForSelector(".autoroute-card");
  await d.glideToElement(page.locator("#autorouteWires"), 14);
  await n.leaving(4800);
  await d.click(page.locator("#autorouteWires button", { hasText: "Jumpers" }));
  await n.leaving(3300);
  await d.click(page.locator(".autoroute-card button", { hasText: "Save and route again" }));
  await routed("jumpers");
  await glideOver([[11, 4], [15, 9]], 300);
  await n.done(-200);

  // One Undo: back to the wiring laid by hand.
  await n.line("route_5");
  await d.wait(1500);
  await T.keycaps(page, ["Ctrl", "Z"], "Undo", 1800);
  await d.wait(700);
  await d.key("Control+z", 300);
  await d.settled();
  const back = await page.evaluate(() => ({ wires: window.__perfboard.project().wires.length, status: window.__perfboard.requirements()?.status }));
  if (back.wires !== handLaid || back.status !== "match")
    throw new Error(`Undo didn't go back to the wiring laid by hand: ${JSON.stringify(back)}`);
  await glideOver([[8, 12]], 300);
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
