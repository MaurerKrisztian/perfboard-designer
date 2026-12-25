import type {ProjectFile} from "../project-file/project-file";
import type {SimulationCircuit, SimulationFrame} from "../simulation";
import {type PictureView, type SimulationFocus, type SimulationLook, SimulationPainter, simulationScene} from "../simulation-view";

// The two canvases a running circuit is drawn on, laid over its picture: kept the size of the box
// they fill, and painted with whatever the runner has. It's told where the picture is under them each
// time, so scrolling and zooming need nothing more.

interface Point {
  x: number;
  y: number;
}

// Sharper than this can't be told apart while it moves, and it's a lot more to fill.
const SHARPEST = 2;

export class SimulationPicture {
  painter?: SimulationPainter;
  private width = 0;
  private height = 0;
  private ratio = 1;
  // What was painted last, to leave a still picture be.
  private painted = "";
  private readonly observer: ResizeObserver;

  constructor(readonly marks: HTMLCanvasElement, readonly light: HTMLCanvasElement) {
    this.observer = new ResizeObserver(() => this.fit());
    this.observer.observe(marks);
    this.fit();
  }

  private fit() {
    this.ratio = Math.min(SHARPEST, window.devicePixelRatio || 1);
    this.width = Math.max(1, Math.round(this.marks.clientWidth * this.ratio));
    this.height = Math.max(1, Math.round(this.marks.clientHeight * this.ratio));
    for (const canvas of [this.marks, this.light]) {
      if (canvas.width !== this.width) canvas.width = this.width;
      if (canvas.height !== this.height) canvas.height = this.height;
    }
    this.painted = "";
  }

  /** From here on it's this circuit's; what moved goes on from where it was. */
  show(circuit: SimulationCircuit, project: ProjectFile) {
    this.painter = new SimulationPainter(simulationScene(project, circuit), circuit, this.painter);
    this.painted = "";
  }

  clear() {
    if (this.painted === "nothing") return;
    this.painted = "nothing";
    for (const canvas of [this.marks, this.light]) canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
  }

  /** Lays over a picture in 3D what goes over it. `seen`: where a place on the board is on the page, and
   *  how many of the page's px one of the board's takes there. */
  paintOver(frame: SimulationFrame, seen: (place: Point, part?: number) => Point & {scale: number}, look: SimulationLook, focus: SimulationFocus) {
    const marks = this.marks.getContext("2d"), light = this.light.getContext("2d");
    if (!this.painter || !marks || !light) return;
    const {width, height, ratio} = this;
    const box = this.marks.getBoundingClientRect();
    this.painted = "";
    this.painter.paintOver({marks, light, width, height, ratio}, (place, part) => {
      const {x, y, scale} = seen(place, part);
      return {x: (x - box.left) * ratio, y: (y - box.top) * ratio, scale: scale * ratio};
    }, frame, look, focus);
  }

  /** `at`: where the picture is in the page's px, as `scale` of them to one of its own, from its (0, 0).
   *  `seconds`: how long since the last time, 0 while it's paused. */
  paint(frame: SimulationFrame, seconds: number, at: {scale: number; left: number; top: number; mirrored?: number}, look: SimulationLook, focus: SimulationFocus) {
    const marks = this.marks.getContext("2d"), light = this.light.getContext("2d");
    if (!this.painter || !marks || !light) return;
    const {width, height, ratio} = this;
    const box = this.marks.getBoundingClientRect();
    const view: PictureView = {
      scale: at.scale * ratio, x: (at.left - box.left) * ratio, y: (at.top - box.top) * ratio, ...(at.mirrored !== undefined ? {mirrored: at.mirrored} : {}),
    };
    if (seconds <= 0) {
      const now = JSON.stringify([view, width, height, look, focus, frame.time, Array.from(frame.controls)]);
      if (now === this.painted) return;
      this.painted = now;
    } else {
      this.painted = "";
    }
    this.painter.step(frame, seconds);
    this.painter.paint({marks, light, width, height, ratio}, view, frame, look, focus);
  }

  close() {
    this.observer.disconnect();
  }
}
