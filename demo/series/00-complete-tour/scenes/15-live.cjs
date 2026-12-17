// Replay a sequence of MCP project revisions through the real live viewer, entirely offline.
const { narrator } = require("../../../lib/narrator.cjs");
const { blinkerProject } = require("./tour.cjs");

module.exports = async (d) => {
  const { page } = d;
  await d.blank("Setup", 10, 8);
  const preview = new URL("../view/", page.url());
  preview.hash = "watch=" + "a".repeat(64) + "." + "b".repeat(32);
  // The recorder's Vite server disables project storage. Give this tab a local endpoint
  // and intercept the socket before it connects. No account or real preview key is needed.
  await page.route("**/src/features/project/project-storage.ts*", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replaceAll("__PERFBOARD_PROJECTS_URL__", JSON.stringify(preview.origin));
    await route.fulfill({ response, body });
  });
  let socket;
  await page.routeWebSocket("**/watch", (ws) => { socket = ws; });
  d.opening = true;
  try {
    await page.goto(preview.href);
    await page.waitForSelector(".preview-status");
    await page.evaluate(() => import("/src/viewer-3d/viewer-3d.ts").then(() => {}));
  } finally {
    d.opening = false;
  }

  const board = blinkerProject({ board: true });
  delete board.schematic;
  delete board.breadboard;
  let revision = 0;
  async function show(parts, wires) {
    const project = {
      ...board,
      placedStandardComponents: board.placedStandardComponents.slice(0, parts),
      wires: board.wires.slice(0, wires),
    };
    socket.send(JSON.stringify({ revision: ++revision, project, name: "555 LED blinker" }));
    await page.getByText("Revision " + revision, { exact: true }).waitFor({ timeout: 5000 });
  }

  await show(1, 1);
  await d.glideTo(990, 545, 1);
  await d.wait(1000);
  d.rollCamera();
  const n = narrator(d, "15-live");
  await n.line("ai_live");
  await d.wait(1350);
  await show(4, 4);
  await d.wait(1600);
  await show(7, 7);
  await d.wait(1600);
  await show(7, 10);
  await d.wait(1450);
  await d.click(page.getByRole("button", { name: "3D view" }));
  await page.waitForSelector(".viewer3d-canvas-host canvas", { timeout: 5000 });
  await d.glideTo(1120, 620, 12);
  await d.wait(1200);
  await show(8, 10);
  await d.wait(1300);
  await show(9, board.wires.length);
  await n.finish(1600);
};
module.exports.options = { verify3d: true, size: "1280x720", scale: 1.5, fps: 30, crf: 16 };
