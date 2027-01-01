// The editor knows the board moved on from the public one: the badge, the two side by side, version two.
const { narrator } = require("../../../lib/narrator.cjs");
const { site, options, ready, projectId, press, type, scrollTo, toFoot, realAddress } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, "sam");
  await d.open("LED heart", site.project("heart-v2"));
  const post = await site.heart(page, { asked: true, likes: { nice: 3 }, projectId: await projectId(d) });
  // The same project again, now that the editor can know it's published.
  d.opening = true;
  await page.goto("about:blank");
  await page.goto(`${site.EDITOR}/app/#open-build=${post.id}`);
  await page.waitForSelector(".build-menu.changed", { timeout: 15000 });
  await page.evaluate(() => window.__perfboard.settled());
  d.opening = false;
  await realAddress(d);
  await d.wait(700);
  await d.glideTo(720, 620, 1);
  d.rollCamera();
  const n = narrator(d, "06-diff");
  await n.chapter("Version two", { num: 8, sub: "Nothing changes in public until you say so", showFor: 3800 });
  await d.wait(200);
  await n.line("diff_1");
  await d.wait(1500);
  const badge = page.locator(".build-menu button").first();
  await d.glideToElement(badge, 44);
  await n.done(-150);
  await n.line("diff_2");
  await press(d, badge, 1);
  await d.wait(350);
  await press(d, page.getByRole("menuitem", { name: /Compare with published/ }), 14);
  await page.waitForSelector(".build-diff");
  await page.locator(".build-diff-pair img").nth(1).waitFor();
  await d.wait(900);
  // The change is at the boards' feet.
  await d.glideTo(720, 420, 12);
  await toFoot(d, ".build-diff-pair");
  for (const side of [0, 1]) {
    const box = await page.locator(".build-diff-pair img").nth(side).boundingBox();
    await d.glideTo(box.x + box.width * 0.8, box.y + box.height * 0.87, 16);
    await d.wait(500);
  }
  await n.done(900);
  await press(d, page.getByRole("button", { name: /Review update/ }), 16);
  n.speed(2.5);
  await page.waitForSelector("#postRevision");
  await d.wait(900);
  n.speed(1);
  await n.line("diff_3");
  await scrollTo(d, "#postRevision", { at: 260, ms: 400, box: ".publish-form" });
  await press(d, "#postRevision", 12);
  await type(d, site.NOTE, 1900);
  await d.wait(300);
  await press(d, ".publish-btn", 18);
  await page.waitForSelector(".publish-btn", { state: "detached", timeout: 20000 });
  await d.wait(2300);
  await n.finish(600);
};
module.exports.options = options;
