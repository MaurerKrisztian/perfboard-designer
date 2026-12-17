import type {Camera} from "three";
import {partList} from "../project-file/part-list";
import type {ProjectFile} from "../project-file/project-file";
import {BoardLabelsLayer} from "./board-labels";
import {BoardMarksLayer} from "./board-marks";
import type {BoardModel} from "./board-model";

export interface LiveRevision {
  name: string;
  revision: number;
  summary: string;
  bottom: boolean;
  refs: string[];
  wireIndexes: number[];
}

// Glows are attached to the model's meshes. Detach them before a revision replaces
// any of those meshes. Only the latest revision can be replayed.
export class LiveHighlights {
  private readonly marks: BoardMarksLayer;
  private readonly labels: BoardLabelsLayer;
  private timer?: number;
  private below = false;
  private allLabels = false;
  private project?: ProjectFile;
  private latest?: LiveRevision;

  constructor(model: BoardModel, host: HTMLElement, private readonly redraw: () => void) {
    this.marks = new BoardMarksLayer(model);
    this.labels = new BoardLabelsLayer(model, redraw);
    host.append(this.labels.element);
  }

  clear() {
    window.clearTimeout(this.timer);
    this.timer = undefined;
    this.marks.forgetGlows();
  }

  update(project: ProjectFile, latest: LiveRevision) {
    this.project = project;
    this.latest = latest;
    this.replay();
  }

  replay() {
    this.clear();
    if (this.latest && (this.latest.refs.length || this.latest.wireIndexes.length)) {
      this.timer = window.setTimeout(() => {
        this.clear();
        this.updateLabels();
      }, 3000);
      this.light();
    }
    this.updateLabels();
  }

  private light() {
    if (!this.latest) return;
    this.marks.update({selected: [
      ...this.latest.refs.map(ref => ({kind: "part" as const, ref})),
      ...this.latest.wireIndexes.map(index => ({kind: "wire" as const, index})),
    ]}, this.below);
  }

  showLabels(show: boolean) {
    this.allLabels = show;
    this.updateLabels();
  }

  private updateLabels() {
    if (!this.project) return;
    const refs = new Set(this.timer ? this.latest?.refs : []);
    const rows = this.allLabels || refs.size ? partList(this.project) : [];
    this.labels.update(this.project, rows.filter(row => !row.offBoard && (this.allLabels || refs.has(row.ref)))
      .map(({ref, value}) => ({ref, text: value ? `${ref} · ${value}` : ref, strong: refs.has(ref)})), []);
    this.redraw();
  }

  beforeRender(below: boolean) {
    if (this.below === below) return;
    this.below = below;
    if (this.timer) this.light();
  }

  place(camera: Camera, width: number, height: number) {
    this.labels.place(camera, width, height, this.below, true);
  }

  setVisible(visible: boolean) {
    this.marks.setVisible(visible);
  }

  dispose() {
    this.clear();
    this.marks.dispose();
    this.labels.dispose();
  }
}
