import type {BuildVideo, VideoProgress} from "../build-video";
import {readVideoOptions, type VideoOptions} from "../build-video/options";
import {canFilm, hasVideoSchematic, storyboard, videoTiming} from "../build-video/storyboard";
import {type LayoutKind, layoutProject} from "../project-file/layouts";
import type {ProjectFile} from "../project-file/project-file";
import {LayoutState} from "../state/LayoutState";
import {ProjectState} from "../state/ProjectState";
import {reportUsage} from "./analytics";
import {readSimulationRecord} from "./project/project-store";
import {downloadFileName, getSaveJson} from "./project/save-project";

// The open project as a short video of it being built and powered on (src/build-video/), made on this page
// from a copy of its project file: nothing of it is sent anywhere. The build that's open is the one filmed
// unless the other's picked, with its circuit set up as Simulate last had it. What makes it is loaded on demand, with three.js, the
// simulator and the encoder, so none of them is part of the editor's own bundle.

export type {BuildVideo, VideoOptions, VideoProgress};

/** What a video of this project is to be. */
export interface VideoChoices {
  /** What to call the project in it. */
  name: string;
  layout: LayoutKind;
  options: VideoOptions;
}

/** A video that couldn't be made, with why, in words for whoever asked for it. */
export class VideoFailed extends Error {}

/** The builds with anything on them to make a video of, the open one first. */
export function filmedLayouts(): LayoutKind[] {
  const project = getSaveJson(), other = LayoutState.active === "board" ? "breadboard" : "board";
  return [LayoutState.active, other].filter((kind): kind is LayoutKind => canFilm(layoutProject(project, kind as LayoutKind)));
}

// The options picked last, in this browser: the next project's video is made with them at once.
const OPTIONS_KEY = "video_options";

export function videoOptions(): VideoOptions {
  try {
    return readVideoOptions(JSON.parse(localStorage.getItem(OPTIONS_KEY) ?? "null"));
  } catch (error) {
    console.error("Failed to load the video's options from localStorage", error);
    return readVideoOptions(undefined);
  }
}

export function rememberVideoOptions(options: VideoOptions) {
  try {
    localStorage.setItem(OPTIONS_KEY, JSON.stringify(options));
  } catch (error) {
    console.error("Failed to save the video's options to localStorage", error);
  }
}

/** How long it will be, in s. `runs`: whether its circuit does. */
export function videoSeconds({layout, options}: VideoChoices, runs: boolean): number {
  const board = layoutProject(getSaveJson(), layout);
  return videoTiming(board, options, storyboard(board, runs && options.power, options)).seconds;
}

export const canShowSchematic = () => hasVideoSchematic(getSaveJson());

export const videoName = () => ProjectState.current?.name.trim() || "My project";

/** Makes it, drawn on `canvas` as it's made. Throws a VideoFailed with why it couldn't be, or `signal`'s reason
 *  once that's aborted. */
export async function makeProjectVideo(
  {name, layout, options}: VideoChoices, canvas: HTMLCanvasElement, signal: AbortSignal, onProgress: (progress: VideoProgress) => void,
): Promise<BuildVideo> {
  // As it is now, whatever's changed while it's made.
  const project = JSON.parse(JSON.stringify(getSaveJson())) as ProjectFile;
  const settings = ProjectState.current ? readSimulationRecord(ProjectState.current.id).settings ?? {} : {};
  const maker = await import("../build-video").catch((error: unknown) => {
    console.error(error);
    throw new VideoFailed("The video maker couldn't be loaded. Check your connection and try again.");
  });
  try {
    const video = await maker.makeBuildVideo({project, layout, name: name.trim() || videoName(), settings, options}, canvas, signal, onProgress);
    reportUsage({name: "make_video", video_result: "made"});
    return video;
  } catch (error) {
    if (signal.aborted) throw error;
    reportUsage({name: "make_video", video_result: "failed"});
    if (error instanceof maker.VideoError) throw new VideoFailed(error.message);
    console.error(error);
    throw new VideoFailed("Something went wrong while making the video. Try again.");
  }
}

const videoFile = ({file, extension}: BuildVideo) => new File([file], downloadFileName(extension), {type: file.type});

export function downloadVideo(video: BuildVideo) {
  const link = document.createElement("a");
  const url = URL.createObjectURL(video.file);
  link.href = url;
  link.download = downloadFileName(video.extension);
  document.body.append(link);
  link.click();
  link.remove();
  // Not before the browser has taken it.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  reportUsage({name: "export", export_format: "video"});
}

/** Whether the device has a way to hand a video to another app: a phone's share sheet. */
export const canShareVideo = (video: BuildVideo) => !!navigator.canShare?.({files: [videoFile(video)]});

export async function shareVideo(video: BuildVideo) {
  try {
    await navigator.share({files: [videoFile(video)]});
    reportUsage({name: "export", export_format: "video"});
  } catch (error) {
    // Closed without picking an app.
    if (!(error instanceof DOMException && error.name === "AbortError")) downloadVideo(video);
  }
}
