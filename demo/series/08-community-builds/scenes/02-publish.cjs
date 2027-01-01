// Share › Community, and everything a post is made of, filled in beside its own preview, then published.
const { narrator } = require("../../../lib/narrator.cjs");
const { site, options, ready, press, type, lookAt, scrollTo, realAddress } = require("./community.cjs");

module.exports = async (d) => {
  const { page } = d;
  await ready(d, "sam");
  await site.remove("june", "Green LED heart");
  await site.remove("sam", site.HEART.title);
  await d.open("LED heart", site.project("heart-v1"));
  // The 3D view's code, loaded before it's wanted.
  await page.evaluate(() => import("/src/viewer-3d/turntable.ts"));
  await realAddress(d);
  await d.wait(900);
  await d.glideTo(520, 700, 1);
  d.rollCamera();
  const n = narrator(d, "02-publish");
  await n.chapter("Share, then Community", { num: 1, sub: "From the board to a page of its own", showFor: 4200 });
  await d.wait(300);
  // The same circuit three times: drawn, on a breadboard, and on the board it's for.
  await n.line("share_1");
  await d.glideToElement(page.locator("#showSchematicBtn"), 34);
  await n.leaving(1350);
  await press(d, "#showSchematicBtn", 1);
  await d.glideTo(620, 640, 30);
  await n.done(500);
  await n.line("share_1b");
  await press(d, "#showBreadboardBtn", 20);
  await d.glideTo(1060, 680, 26);
  await n.done(500);
  await n.line("share_1c");
  await press(d, "#showBoardBtn", 18);
  // The LEDs, the chip, and turned over for all that solder.
  const leds = await d.hole(6, 8);
  await d.glideTo(leds.x, leds.y, 34);
  const last = await d.hole(21, 8);
  await d.glideTo(last.x, last.y, 44);
  const chip = await page.evaluate(() => window.__perfboard.partToScreen("U1"));
  await n.leaving(4400);
  await d.glideTo(chip.x, chip.y, 30);
  await n.leaving(2900);
  await d.glideToElement(page.locator("#solderViewBtn"), 30);
  await n.leaving(2250);
  await press(d, "#solderViewBtn", 1);
  await n.leaving(250);
  await press(d, "#layoutViewBtn", 14);
  await d.glideToElement(page.locator("button[title='Share this board']"), 26);
  await n.line("share_2");
  await press(d, "button[title='Share this board']", 2);
  await page.waitForSelector("#shareKind, .share-card, [role=dialog]");
  await d.wait(350);
  await d.glideToElement(page.getByRole("button", { name: "Community", exact: true }).or(page.getByRole("radio", { name: "Community" })).first(), 20);
  await d.wait(900);
  const preview = page.getByRole("button", { name: /Preview my build/ });
  await d.glideToElement(preview, 24);
  await n.done(150);
  await press(d, preview, 1);
  n.speed(3);
  await page.waitForSelector("#postTitle");
  await page.waitForSelector(".post-customize small:has-text('1 picture')");
  await d.wait(900);
  n.speed(2.5);
  await page.locator("#postSummary").click({ clickCount: 3 });
  await type(d, site.HEART.summary, 2600);
  await d.wait(300);
  n.speed(1);

  // Where it is.
  await n.chapter("Finished or not", { num: 2, sub: "Say where you are, and ask for help", showFor: 3800, atEdge: true });
  await n.line("status_1");
  await lookAt(d, 500, 330, 1.45, 900);
  await d.wait(600);
  for (const [stage, hold] of [["progress", 750], ["ready", 700], ["built", 1500]]) {
    await d.glideToElement(page.locator(`.stage-${stage}`), 12);
    await d.wait(hold);
  }
  await n.leaving(1250);
  await press(d, ".stage-ready", 14);
  await n.line("status_2");
  await d.wait(700);
  await press(d, ".stage-feedback", 16);
  await page.waitForSelector("#postQuestion");
  await press(d, "#postQuestion", 14);
  await type(d, site.HEART.question, 2300);

  // What it says.
  await n.done(-150);
  await n.chapter("Your story", { num: 3, sub: "Words, pictures and tags, all optional", showFor: 3800, atEdge: true });
  await n.line("story_1");
  await lookAt(d, 330, 520, 1.45, 600);
  await press(d, ".post-customize", 14);
  await d.wait(500);
  await scrollTo(d, "#postStory", { at: 150, ms: 700, box: ".publish-form" });
  await press(d, "#postStory", 14);
  await type(d, site.HEART.story, 5600);
  await n.done(-100);
  await n.line("story_2");
  await scrollTo(d, "#postPhotos", { at: 110, ms: 700, box: ".publish-form" });
  await d.glideToElement(page.locator(".post-picture-add"), 18);
  await d.wait(1300);
  const turn = page.getByRole("button", { name: /Turn it/ });
  await lookAt(d);
  await page.locator(".post-picture").first().hover();
  await press(d, turn, 12);
  await page.waitForSelector(".poser canvas");
  await d.wait(500);
  await d.glideTo(660, 560, 12);
  await page.mouse.down();
  for (let i = 1; i <= 45; i++) {
    const e = i / 45 < 0.5 ? 2 * (i / 45) ** 2 : 1 - (2 - (2 * i) / 45) ** 2 / 2;
    await page.mouse.move(660 + 50 * e, 560 + 78 * e);
    await d.wait(26);
  }
  await page.mouse.up();
  await d.wait(500);
  await press(d, page.getByRole("button", { name: /Use this view/ }), 20);
  await page.waitForSelector(".poser", { state: "detached" });
  await n.done(-100);
  await n.line("story_3");
  await lookAt(d, 330, 480, 1.45, 500);
  await scrollTo(d, "#postTags", { at: 520, ms: 600, box: ".publish-form" });
  await press(d, "#postTags", 12);
  for (const tag of ["heart", "gift"]) {
    await type(d, tag, 380);
    await page.keyboard.press("Enter");
    await d.wait(180);
  }

  // How it will look.
  await n.done(-100);
  await n.chapter("The live preview", { num: 4, sub: "On a desktop, on a phone, in the gallery", showFor: 3800, atEdge: true });
  await n.line("prev_1");
  await lookAt(d);
  await scrollTo(d, "#postTitle", { at: 130, ms: 600, box: ".publish-form" });
  await press(d, "#postTitle", 14);
  await page.keyboard.press("End");
  await type(d, " that beats", 1100);
  const views = page.locator(".preview-tools button");
  await press(d, views.filter({ hasText: "Mobile" }), 16);
  await d.wait(1500);
  await press(d, views.filter({ hasText: "Gallery card" }), 14);
  await n.line("pub_1", { gap: 200 });
  await d.wait(700);
  await d.glideToElement(page.locator(".publish-btn"), 30);
  await n.done(-500);
  await press(d, ".publish-btn", 1);
  await page.waitForSelector(".publish-btn", { state: "detached", timeout: 20000 });
  await d.wait(2600);
  await n.finish(600);
};
module.exports.options = options;
