// Autoroute, on the blinker as the check left it (01-blinker.cjs): its required connections taken from its
// own wiring, the ratsnest on, the red link from the chip's reset to +9 V taken off. Autoroute (Missing) wires
// back only that, keeping every wire laid by hand; All lays the whole board out again from scratch; its
// settings, only jumpers, route it again to compare; then one Undo goes back to the wiring laid by hand, the
// board the 3D scene opens.
const ov = require("../lib/overlays.cjs");
const { narrator } = require("../lib/narrator.cjs");
const B = require("../lib/blinker.cjs");

module.exports = async (d) => {
  const { page } = d;
  // Off camera: the board as the blinker's scene leaves it.
  await d.open("555 blinker", B.blinkerFile());
  await page.click(".reqs > summary");
  await page.locator(".reqs-actions button", { hasText: "Use current wiring" }).click();
  await page.click(".reqs-ratsnest");
  await d.settled();
  await d.clickBetween([9, 4], [9, 5]);
  await d.key("Delete", 300);
  await d.glideTo(560, 420, 1);
  await d.settled();
  await d.wait(400);
  d.rollCamera();
  const n = narrator(d, "02-autoroute");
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

  await n.chapter("Autoroute the wiring", { num: 3, sub: "From your required connections" });
  // What it works from: the dashed line still to wire on the board, the list it's from, then Autoroute.
  await n.line("route_1");
  await glideOver([[10, 9]], 500);
  await d.glideToElement(page.locator(".reqs-net:not(.is-wired)").first(), 20);
  await n.leaving(1000);
  await d.glideToElement(autoroute, 16);

  // Missing: only that connection is wired, every wire laid by hand stays.
  await n.line("route_2");
  await d.wait(700);
  await autoroute.click();
  await routed("Added");
  await glideOver([[9, 5], [5, 12], [12, 12]]);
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
  await ov.keys(page, ["Ctrl", "Z"], "Undo");
  setTimeout(() => ov.unkeys(page).catch(() => {}), 1800);
  await d.wait(700);
  await d.key("Control+z", 300);
  await d.settled();
  const back = await page.evaluate(() => ({ wires: window.__perfboard.project().wires.length, status: window.__perfboard.requirements()?.status }));
  if (back.wires !== B.blinkerFile().wires.length || back.status !== "match")
    throw new Error(`Undo didn't go back to the wiring laid by hand: ${JSON.stringify(back)}`);
  await glideOver([[8, 12]], 300);
  await n.finish(900);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
