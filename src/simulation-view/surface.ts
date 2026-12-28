import type {Point, Rect} from "../board-render";

// What a running circuit is drawn on: two see-through canvases over its picture. The marks go on one
// (the dots, the voltages' colours, the knobs), the light on the other, which the page lays over the
// rest as light falls: added, never covering ("screen").

export interface SimulationCanvases {
  marks: CanvasRenderingContext2D;
  light: CanvasRenderingContext2D;
  // In their own pixels, and how many of those make one of the screen's.
  width: number;
  height: number;
  ratio: number;
}

/** Where the picture is under the canvases: its px times `scale`, from (`x`, `y`), in theirs. */
export interface PictureView {
  scale: number;
  x: number;
  y: number;
  // It's turned over, as the solder side is: the width it's mirrored in.
  mirrored?: number;
  // It's seen in 3D: where a place of it is on the canvases (or the top of a part there, by its place
  // among the circuit's), and how many of their px one of its own takes there. The rest is nothing then.
  seen?(place: Point, part?: number): Point & {scale: number};
}

/** The canvases as the picture sees them: drawn on in the picture's own px. */
export class Surface {
  // The part of the picture that shows, with room for what reaches past its place.
  readonly shown: Rect;

  constructor(readonly canvases: SimulationCanvases, readonly view: PictureView) {
    const {width, height} = canvases;
    const [a, b] = [this.toPicture(0, 0), this.toPicture(width, height)];
    this.shown = {x: Math.min(a.x, b.x), y: a.y, w: Math.abs(b.x - a.x), h: b.y - a.y};
  }

  private toPicture(x: number, y: number): Point {
    const {scale, mirrored} = this.view;
    const across = (x - this.view.x) / scale;
    return {x: mirrored === undefined ? across : mirrored - across, y: (y - this.view.y) / scale};
  }

  /** A place of the picture, in the screen's px from the canvases' corner. */
  toScreen(place: Point): Point {
    const {scale, mirrored, seen} = this.view;
    const {ratio} = this.canvases;
    if (seen) {
      const {x, y} = seen(place);
      return {x: x / ratio, y: y / ratio};
    }
    const {x, y} = place;
    return {x: ((mirrored === undefined ? x : mirrored - x) * scale + this.view.x) / ratio, y: (y * scale + this.view.y) / ratio};
  }

  /** How many of the screen's px one of the picture's takes. */
  get zoom(): number {
    return this.view.scale / this.canvases.ratio;
  }

  clear() {
    const {marks, light, width, height} = this.canvases;
    for (const ctx of [marks, light]) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, width, height);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
    }
  }

  /** From here on, what's drawn is in the picture's px. */
  inPicture() {
    const {scale, x, y, mirrored} = this.view;
    for (const ctx of [this.canvases.marks, this.canvases.light]) {
      if (mirrored === undefined) ctx.setTransform(scale, 0, 0, scale, x, y);
      else ctx.setTransform(-scale, 0, 0, scale, x + mirrored * scale, y);
    }
  }

  /** What's drawn next is at a place on a part. On a flat picture it needs nothing; on one in 3D it's drawn
   *  facing whoever looks, where that place is seen. */
  about(place: Point, part?: number) {
    const {seen} = this.view;
    if (!seen) return;
    const {x, y, scale} = seen(place, part);
    for (const ctx of [this.canvases.marks, this.canvases.light]) ctx.setTransform(scale, 0, 0, scale, x - place.x * scale, y - place.y * scale);
  }

  /** From here on, in the screen's px: for words, which keep their size however far it's zoomed. */
  onScreen() {
    const {marks, light, ratio} = this.canvases;
    for (const ctx of [marks, light]) ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  /** Whether a box of the picture, and so far round it, shows. */
  shows({x, y, w, h}: Rect, room = 0): boolean {
    const {shown} = this;
    if (this.view.seen) return true;
    return x + w + room >= shown.x && x - room <= shown.x + shown.w && y + h + room >= shown.y && y - room <= shown.y + shown.h;
  }
}
