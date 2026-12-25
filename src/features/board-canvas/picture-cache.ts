// The parts' pictures as pixels, for a canvas that draws the same ones over and over. A picture is an
// SVG, drawn shape by shape each time it's put on a canvas; from the second time it's asked for at one
// size and turn, it's drawn once onto a canvas of its own and copied from there.

// Bigger pictures than this are drawn afresh: one 2000 pixels square takes 16 MB.
const MAX_PICTURE_PIXELS = 4_000_000;
// All of them together, in pixels, and how many. What was asked for longest ago goes first.
const MAX_PIXELS = 24_000_000;
const MAX_PICTURES = 400;
const SQUARE = 1e-6;

// How a picture lies on the canvas, on whole device pixels: its box there, and the picture's own size
// and the turn (and mirroring) that puts it in that box.
interface Placed {
  left: number;
  top: number;
  width: number;
  height: number;
  size: [number, number];
  turn: [number, number, number, number, number, number];
}

function placed(t: DOMMatrix, x: number, y: number, w: number, h: number): Placed | undefined {
  const upright = Math.abs(t.b) < SQUARE && Math.abs(t.c) < SQUARE;
  // At any other angle its pixels fall between the canvas's.
  if (!upright && (Math.abs(t.a) > SQUARE || Math.abs(t.d) > SQUARE)) return undefined;
  const [x1, y1] = [t.a * x + t.c * y + t.e, t.b * x + t.d * y + t.f];
  const [x2, y2] = [t.a * (x + w) + t.c * (y + h) + t.e, t.b * (x + w) + t.d * (y + h) + t.f];
  const width = Math.max(1, Math.round(Math.abs(x2 - x1))), height = Math.max(1, Math.round(Math.abs(y2 - y1)));
  const [across, down] = [Math.sign(x2 - x1) || 1, Math.sign(y2 - y1) || 1];
  const [fromX, fromY] = [across > 0 ? 0 : width, down > 0 ? 0 : height];
  return {
    left: Math.round(Math.min(x1, x2)), top: Math.round(Math.min(y1, y2)), width, height,
    size: upright ? [width, height] : [height, width],
    turn: upright ? [across, 0, 0, down, fromX, fromY] : [0, down, across, 0, fromX, fromY],
  };
}

function drawPlaced(ctx: CanvasRenderingContext2D, img: HTMLImageElement, {size, turn: [a, b, c, d, e, f]}: Placed, left: number, top: number) {
  ctx.setTransform(a, b, c, d, e + left, f + top);
  ctx.drawImage(img, 0, 0, size[0], size[1]);
}

export class PictureCache {
  // By picture, size and turn. Undefined: asked for once so far.
  private readonly kept = new Map<string, HTMLCanvasElement | undefined>();
  private pixels = 0;

  /** Draws `img` (known by `name`) into the box at `x`, `y`, under the canvas's transform. */
  draw(ctx: CanvasRenderingContext2D, name: string, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
    const place = placed(ctx.getTransform(), x, y, w, h);
    if (!place) {
      ctx.drawImage(img, x, y, w, h);
      return;
    }
    const copy = this.copyOf(name, img, place);
    ctx.save();
    // On the same pixels either way, so a picture doesn't shift when its copy takes over.
    if (copy) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(copy, place.left, place.top);
    } else {
      drawPlaced(ctx, img, place, place.left, place.top);
    }
    ctx.restore();
  }

  private copyOf(name: string, img: HTMLImageElement, place: Placed): HTMLCanvasElement | undefined {
    const {width, height, turn} = place;
    if (width * height > MAX_PICTURE_PIXELS) return undefined;
    const key = [name, width, height, ...turn.slice(0, 4)].join(" ");
    const known = this.kept.has(key);
    let copy = this.kept.get(key);
    if (known && !copy) {
      copy = document.createElement("canvas");
      copy.width = width;
      copy.height = height;
      drawPlaced(copy.getContext("2d") as CanvasRenderingContext2D, img, place, 0, 0);
      this.pixels += width * height;
    }
    // Last in the map is the one asked for last.
    this.kept.delete(key);
    this.kept.set(key, copy);
    this.dropOldest();
    return copy;
  }

  private dropOldest() {
    for (const [key, copy] of this.kept) {
      if (this.pixels <= MAX_PIXELS && this.kept.size <= MAX_PICTURES) return;
      this.kept.delete(key);
      if (copy) this.pixels -= copy.width * copy.height;
    }
  }
}
