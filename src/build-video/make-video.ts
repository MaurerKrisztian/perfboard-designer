import type {LayoutKind} from "../project-file/layouts";
import {layoutProject} from "../project-file/layouts";
import {partList} from "../project-file/part-list";
import type {ProjectFile} from "../project-file/project-file";
import type {SimulationSettings} from "../simulation";
import {Film} from "./film";
import type {VideoOptions} from "./options";
import {FRAMES_PER_SECOND, pictureOf} from "./picture";
import {recordable, Recorder} from "./record";
import {soundtrack} from "./soundtrack";
import {schematicFrame} from "./schematic";
import {canFilm, storyboard, videoTiming} from "./storyboard";
import {type Take, takeOf} from "./take";
import {loadTypeface, Titles} from "./titles";

// Makes a project's build video, all on the page: the film (film.ts) and its words (titles.ts) are put
// together on a canvas a frame at a time, as fast as the machine can, and each is handed to the recorder
// (record.ts). The circuit runs meanwhile in a worker of its own (take.ts), as nothing needs it until
// everything is on the board.

export interface VideoWish {
  project: ProjectFile;
  /** Which of its builds. */
  layout: LayoutKind;
  /** What to call it, at the start and on the end card. */
  name: string;
  /** How its circuit is set up: what its supplies give, what's been turned. */
  settings: SimulationSettings;
  options: VideoOptions;
}

export interface VideoProgress {
  /** From 0 to 1. */
  share: number;
  /** How much longer it takes, in s, once that can be said. */
  left?: number;
  doing: "building" | "running" | "finishing";
}

export interface BuildVideo {
  file: Blob;
  /** "mp4", or "webm" from a browser that can't make one. */
  extension: string;
  seconds: number;
  width: number;
  height: number;
  /** Its circuit is seen running: it was asked to, and could be simulated. */
  powered: boolean;
  /** It has a sound, which not every browser can make. */
  sound: boolean;
}

/** Why there's no video, in a sentence for whoever asked for it. */
export class VideoError extends Error {}

const NOTHING_THERE = "There's nothing on the board to film yet. Place some parts first.";
const CANT_RECORD = "This browser can't record videos. Try a current Chrome, Edge, Safari or Firefox.";
const CANT_DRAW = "This browser can't show 3D graphics (WebGL), which the video needs.";
const LOST = "The browser ran out of graphics memory. Close other tabs with 3D in them, then try again.";

// Lets the page draw and hear its user, without waiting as long as a timer in a tab behind others does.
function breather(): Promise<void> {
  return new Promise(resolve => {
    const {port1, port2} = new MessageChannel();
    port1.onmessage = () => {
      port1.close();
      resolve();
    };
    port2.postMessage(undefined);
  });
}

/** "9 parts · 14 wires". */
function countedIn(project: ProjectFile): string {
  const parts = partList(project).length, wires = project.wires.length;
  const counted = (count: number, what: string) => count ? [`${count} ${what}${count > 1 ? "s" : ""}`] : [];
  return [...counted(parts, "part"), ...counted(wires, "wire")].join(" · ");
}

/** Makes the video, drawn on `canvas` as it's made. `onProgress` hears how it's getting on. Throws a VideoError
 *  that says why when it can't be made, and `signal`'s reason once that's aborted. */
export async function makeBuildVideo(
  {project, layout, name, settings, options}: VideoWish, canvas: HTMLCanvasElement, signal: AbortSignal, onProgress: (progress: VideoProgress) => void,
): Promise<BuildVideo> {
  signal.throwIfAborted();
  const board = layoutProject(project, layout);
  if (!canFilm(board)) throw new VideoError(NOTHING_THERE);
  const picture = pictureOf(options);
  const kind = await recordable(picture, options.size);
  signal.throwIfAborted();
  if (!kind) throw new VideoError(CANT_RECORD);
  if (options.text !== "none") await loadTypeface(name + options.by);
  signal.throwIfAborted();

  canvas.width = kind.width;
  canvas.height = kind.height;
  const ctx = canvas.getContext("2d", {alpha: false});
  if (!ctx) throw new VideoError(CANT_DRAW);

  const {power} = options;
  let plan = storyboard(board, power, options);
  let timing = videoTiming(board, options, plan);
  const sheet = timing.duration && board.schematic ? await schematicFrame(board.schematic, kind.width, kind.height) : undefined;
  signal.throwIfAborted();
  const stop = new AbortController(), stopping = () => stop.abort();
  signal.addEventListener("abort", stopping);
  let film: Film | undefined, recorder: Recorder | undefined;
  try {
    try {
      film = new Film(board, plan, options, kind.width);
    } catch (error) {
      console.error(error);
      throw new VideoError(CANT_DRAW);
    }
    let lost = false;
    film.canvas.addEventListener("webglcontextlost", () => { lost = true; });
    // A circuit that can't be run is a board that's only shown.
    const running = power ? takeOf(project, layout, settings, {seconds: plan.seconds - plan.on, card: plan.card - plan.on}, stop.signal).catch((error): undefined => {
      console.error(error);
    }) : undefined;
    recorder = await Recorder.start(canvas, kind, options.sound);
    signal.throwIfAborted();

    const counted = countedIn(board);
    let titles = new Titles(ctx, {name, counted}, plan, options, {powered: power, touches: []});
    let take: Take | undefined, decided = false;
    const began = performance.now();
    let waited = 0;
    for (let frame = 0; frame < Math.round(timing.seconds * FRAMES_PER_SECOND); frame++) {
      const elapsed = frame / FRAMES_PER_SECOND;
      const t = elapsed - (elapsed >= timing.start + timing.duration ? timing.duration : 0);
      const showingSheet = sheet && elapsed >= timing.start && elapsed < timing.start + timing.duration;
      if (!showingSheet && !decided && t >= plan.built) {
        // Everything's on the board: from here on it matters whether it runs.
        const from = performance.now();
        onProgress({share: elapsed / timing.seconds, doing: "running"});
        take = await running;
        signal.throwIfAborted();
        waited = performance.now() - from;
        decided = true;
        plan = storyboard(board, !!take, options);
        timing = videoTiming(board, options, plan);
        titles = new Titles(ctx, {name, counted}, plan, options, {powered: !!take, touches: take?.touches ?? []});
        film.follow(plan, take);
      }
      if (showingSheet) {
        sheet(ctx, elapsed - timing.start, timing.duration);
      } else {
        film.draw(t);
        if (lost) throw new VideoError(LOST);
        ctx.resetTransform();
        ctx.drawImage(film.canvas, 0, 0, canvas.width, canvas.height);
        ctx.setTransform(canvas.width / picture.width, 0, 0, canvas.width / picture.width, 0, 0);
        titles.draw(t);
      }
      await recorder.frame();
      const share = elapsed / timing.seconds, spent = performance.now() - began - waited;
      onProgress({share, ...(frame > 20 ? {left: spent / 1000 * (1 - share) / share} : {}), doing: "building"});
      await breather();
      signal.throwIfAborted();
    }
    onProgress({share: 1, doing: "finishing"});
    if (recorder.hasSound) {
      const audio = await soundtrack(plan, take, options.text !== "none", timing);
      signal.throwIfAborted();
      await recorder.sound(audio);
    }
    signal.throwIfAborted();
    const file = await recorder.finish();
    signal.throwIfAborted();
    return {file, extension: recorder.file, seconds: timing.seconds, width: canvas.width, height: canvas.height, powered: !!take, sound: recorder.hasSound};
  } catch (error) {
    await recorder?.cancel().catch(() => undefined);
    throw error;
  } finally {
    signal.removeEventListener("abort", stopping);
    stop.abort();
    film?.dispose();
  }
}
