// Move in on a detail between interactions. Keep the viewport edges out of frame.
async function closeUp(d, x, y, scale, hold, stay = false) {
  await d.page.evaluate(({ x, y, scale }) => {
    const offset = (center, point) =>
      Math.max(-center * (scale - 1), Math.min(center * (scale - 1), (center - point) * scale));
    const dx = offset(innerWidth / 2, x);
    const dy = offset(innerHeight / 2, y);
    const { style } = document.body;
    style.transition = "transform .8s cubic-bezier(.3,0,.2,1)";
    style.transform = `translate(${dx}px,${dy}px) scale(${scale})`;
  }, { x, y, scale });
  await d.wait(800 + Math.max(hold, 350));
  if (stay) return;
  await d.page.evaluate(() => { document.body.style.transform = "none"; });
  await d.wait(850);
}

module.exports = { closeUp };
