// (The first demo's demo/scenes/09-ai.cjs, as chapter 18.) Designing with AI: the site's MCP server page (mcp-server/), what to ask and how to connect an assistant.
const { narrator } = require("../../../lib/narrator.cjs");
const { smoothScroll } = require("../../../lib/moves.cjs");

module.exports = async (d) => {
  const { page } = d;
  // The editor first, then the page its Help menu links to, opened in this tab (a new tab isn't filmed).
  await d.blank("AI", 10, 8);
  d.opening = true;
  try {
    await page.goto(new URL("../mcp-server/", page.url()).href);
    await page.waitForLoadState("networkidle");
  } finally {
    d.opening = false;
  }
  await d.glideTo(900, 520, 1);
  await d.wait(800);
  d.rollCamera();
  const n = narrator(d, "15-ai");

  await n.chapter("Design with AI", { num: 18, sub: "Claude, ChatGPT and other assistants", atEdge: true });
  await n.line("ai_2");
  await d.wait(1600);
  await smoothScroll(page, 430, 2600);
  await d.wait(1200);
  await smoothScroll(page, 420, 2400);
  const claude = page.locator("button, [role=tab]", { hasText: "Claude Code" }).first();
  if (await claude.count()) await d.click(claude);
  await d.wait(900);
  await smoothScroll(page, 360, 2200);
  await n.finish(1200);
};
module.exports.options = { size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
