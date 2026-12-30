// A camera for the flat editor: moves in on a detail while the picture stays live and sharp, and leaves
// titles, labels and the cursor at their size. `zoomable(d)` before the scene's first d.open(), then
// `moveIn(d, {x, y, scale})` and `moveOut(d)`.
//
// It scales the editor's own elements. What the editor lays over its canvases (the running circuit) is
// placed by where they are on the page, so while it's moved in the page is told where everything would be
// without the camera: elements' boxes and the pointer's place are given to it unscaled.

function camera(density) {
  const cam = (window.__camera = { s: 1, x: 0, y: 0 });
  const on = () => cam.s !== 1;
  const inside = (el) => el instanceof Element && !!el.closest("#root");
  // Canvases are drawn this many pixels to a page pixel, so they stay sharp moved in on.
  if (density) Object.defineProperty(window, "devicePixelRatio", { get: () => density });

  const boxOf = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    const box = boxOf.call(this);
    if (!on() || !inside(this)) return box;
    return new DOMRect((box.x - cam.x) / cam.s, (box.y - cam.y) / cam.s, box.width / cam.s, box.height / cam.s);
  };
  // (An SVG's way from its own units to the page goes with them.)
  const matrixOf = SVGGraphicsElement.prototype.getScreenCTM;
  SVGGraphicsElement.prototype.getScreenCTM = function () {
    const matrix = matrixOf.call(this);
    if (!matrix || !on() || !inside(this)) return matrix;
    return new DOMMatrix([1 / cam.s, 0, 0, 1 / cam.s, -cam.x / cam.s, -cam.y / cam.s]).multiply(matrix);
  };
  const real = {};
  for (const axis of ["x", "y"]) {
    for (const name of [axis, `client${axis.toUpperCase()}`]) {
      const { get } = Object.getOwnPropertyDescriptor(MouseEvent.prototype, name);
      real[axis] = get;
      Object.defineProperty(MouseEvent.prototype, name, {
        configurable: true,
        get() {
          const at = get.call(this);
          return on() && inside(this.target) ? (at - cam[axis]) / cam.s : at;
        },
      });
    }
  }
  // Places on the page as they're seen, from where they'd be without the camera, and back.
  cam.seen = (at) => at && { ...at, x: at.x * cam.s + cam.x, y: at.y * cam.s + cam.y };
  cam.plain = (at) => ({ x: (at.x - cam.x) / cam.s, y: (at.y - cam.y) / cam.s });

  const place = () => {
    for (const el of document.getElementById("root").children) {
      if (!on()) {
        el.style.transform = el.style.transformOrigin = "";
        continue;
      }
      // Each about the page's corner, wherever it lies itself, so they move as one.
      if (!el.style.transformOrigin) {
        const box = boxOf.call(el);
        el.style.transformOrigin = `${-box.left}px ${-box.top}px`;
      }
      el.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`;
    }
  };
  cam.move = (to, ms) =>
    new Promise((done) => {
      const from = { s: cam.s, x: cam.x, y: cam.y };
      const began = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, (now - began) / ms));
        const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
        for (const key of ["s", "x", "y"]) cam[key] = t === 1 ? to[key] : from[key] + (to[key] - from[key]) * e;
        place();
        if (t < 1) requestAnimationFrame(step);
        else done();
      };
      requestAnimationFrame(step);
    });
  addEventListener("DOMContentLoaded", () => {
    // The page moved in on is bigger than the window: nothing on it may scroll the window to itself.
    const style = document.createElement("style");
    style.textContent = "html { overflow: hidden !important; } body { overflow: clip !important; height: 100vh !important; }";
    document.head.appendChild(style);
    // The director's cursor (tools/demo-video/director.cjs) goes where the pointer is seen.
    addEventListener(
      "mousemove",
      (e) => {
        const dot = document.getElementById("demoCursor");
        if (!dot || !on()) return;
        dot.style.left = `${real.x.call(e)}px`;
        dot.style.top = `${real.y.call(e)}px`;
      },
      true
    );
  });
}

/** Lets this scene's camera move; canvases drawn `density` px to a page px. */
const zoomable = (d, density = 2) => d.page.addInitScript(camera, density);

// The board's own helpers say where things are seen, moved in or not.
const seenPlaces = () => {
  const { __perfboard: board, __camera: cam } = window;
  if (cam.wrapped === board) return;
  for (const name of ["holeToScreen", "partToScreen", "symbolToScreen"]) {
    const plain = board[name];
    if (plain) board[name] = (...args) => cam.seen(plain(...args));
  }
  cam.wrapped = board;
};

/** Moves in `scale` times on {x, y}, a place as it's seen now, in `ms`. */
async function moveIn(d, { x, y, scale, ms = 900 }) {
  await d.page.evaluate(seenPlaces);
  await d.page.evaluate(
    ({ x, y, scale, ms }) => {
      const cam = window.__camera;
      const at = cam.plain({ x, y });
      const shift = (at, size) => Math.min(0, Math.max(size * (1 - scale), size / 2 - at * scale));
      return cam.move({ s: scale, x: shift(at.x, innerWidth), y: shift(at.y, innerHeight) }, ms);
    },
    { x, y, scale, ms }
  );
}

/** Back out to the whole editor. */
const moveOut = (d, ms = 900) => d.page.evaluate((ms) => window.__camera.move({ s: 1, x: 0, y: 0 }, ms), ms);

module.exports = { zoomable, moveIn, moveOut };
