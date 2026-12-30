import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import type {VideoShape} from "../../build-video/options";
import {
  type BuildVideo, canShareVideo, canShowSchematic, downloadVideo, filmedLayouts, makeProjectVideo, rememberVideoOptions, shareVideo, type VideoChoices, VideoFailed, videoName,
  videoOptions, type VideoProgress, videoSeconds,
} from "../../features/build-video";
import {reportUsage} from "../../features/analytics";
import type {LayoutKind} from "../../project-file/layouts";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {cx} from "../lib/class-names";
import {VideoOptionsFields} from "./VideoOptionsFields";
import "./video-dialog.css";

// The project as a short video (src/features/build-video.ts), made as soon as this opens, as the last one was
// asked to be: it shows as it's drawn, then plays, to download or, on a phone, to hand to another app.
// Changing what it's to be (VideoOptionsFields.tsx) offers to make it again. Closing this, or Stop, stops
// the making.

type Status =
  | {kind: "making"; progress?: VideoProgress}
  | {kind: "made"; video: BuildVideo; url: string}
  | {kind: "stopped"}
  | {kind: "failed"; why: string};

const DOING: Record<VideoProgress["doing"], string> = {
  building: "Building your board",
  running: "Finishing your board",
  finishing: "Putting the video together",
};

const GOES_ON: Record<VideoShape, string> = {
  upright: "Upright, for Shorts, Reels and TikTok.",
  square: "Square, for a feed.",
  wide: "Wide, for YouTube and other sites.",
};

function leftText(seconds: number): string {
  if (seconds < 8) return "a few seconds left";
  if (seconds < 90) return `about ${Math.ceil(seconds / 5) * 5} s left`;
  return `about ${Math.round(seconds / 60)} min left`;
}

const lengthText = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

const megabytes = (bytes: number) => `${(bytes / 1e6).toFixed(bytes < 1e7 ? 1 : 0)} MB`;

export function VideoDialog({onClose}: {onClose: () => void}) {
  const [showSchematic] = useState(canShowSchematic);
  const [layouts] = useState(filmedLayouts);
  const [choices, setChoices] = useState<VideoChoices>(() => ({name: videoName(), layout: layouts[0], options: videoOptions()}));
  // What the video there is, or the one being made, was asked to be. Each asking makes a new one.
  const [asked, setAsked] = useState({choices, time: 1});
  const [status, setStatus] = useState<Status>({kind: "making"});
  // The builds whose circuits turned out not to run: nothing more is said of running them.
  const [still, setStill] = useState<LayoutKind[]>([]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const making = useRef<AbortController | undefined>(undefined);

  useEffect(() => {
    if (!canvas.current) return;
    const stop = making.current = new AbortController();
    const {choices: wanted} = asked;
    let url: string | undefined, over = false;
    setStatus({kind: "making"});
    makeProjectVideo(wanted, canvas.current, stop.signal, progress => {
      if (!stop.signal.aborted) setStatus({kind: "making", progress});
    }).then(video => {
      over = true;
      if (stop.signal.aborted) return;
      url = URL.createObjectURL(video.file);
      if (wanted.options.power && !video.powered) setStill(known => [...known, wanted.layout]);
      setStatus({kind: "made", video, url});
    }, (error: unknown) => {
      over = true;
      if (!stop.signal.aborted) setStatus({kind: "failed", why: error instanceof VideoFailed ? error.message : "Something went wrong. Try again."});
    });
    return () => {
      if (!over && !stop.signal.aborted) stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, [asked]);

  const stop = useCallback(() => {
    making.current?.abort();
    reportUsage({name: "make_video", video_result: "stopped"});
    setStatus({kind: "stopped"});
  }, []);

  const make = () => {
    rememberVideoOptions(choices.options);
    setAsked({choices, time: asked.time + 1});
    // The canvas it's drawn on is back before it begins.
    setStatus({kind: "making"});
  };

  const changed = JSON.stringify(choices) !== JSON.stringify(asked.choices);
  // Estimating the duration builds a complete storyboard. Progress updates needn't repeat it.
  const runs = !still.includes(choices.layout);
  const estimate = useMemo(() => changed ? videoSeconds(choices, runs) : undefined, [changed, choices, runs]);
  const made = status.kind === "made" ? status : undefined;
  const {shape} = asked.choices.options;
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  return (
    <Modal title="Make a video" className={cx("video-card", shape === "wide" && "wide")} onClose={onClose}>
      <div className="modal-body video-body">
        <div className="video-frame" data-shape={shape}>
          {made ? <video src={made.url} controls loop muted playsInline autoPlay={!calm} aria-label="The video of your project"/> : (
            // A canvas drawn on by a video that was stopped isn't used for the next.
            <canvas key={asked.time} ref={canvas} aria-label="The video as it's made"/>
          )}
        </div>
        <div className="video-side">
          {estimate !== undefined ? <VideoToBe seconds={estimate} shape={choices.options.shape}/> : <VideoStatus status={status} shape={shape}/>}
          <VideoOptionsFields choices={choices} onChange={setChoices} layouts={layouts} showSchematic={showSchematic} runs={runs}/>
          <p className="video-note">
            It&apos;s made here in your browser, and nothing is uploaded.
            {made?.video.powered && " The power-on is a simulation: an estimate, not a test of the real circuit."}
          </p>
        </div>
      </div>
      <div className="modal-footer video-footer">
        {status.kind === "making" && <button type="button" className="btn" onClick={stop}>Stop</button>}
        {made && <VideoButtons video={made.video} main={!changed}/>}
        {(changed || status.kind === "stopped" || status.kind === "failed") && (
          <button type="button" className="btn-accent" onClick={make}><Icon name="restart"/>Make it again</button>
        )}
      </div>
    </Modal>
  );
}

// `main`: it's what there is to do now.
function VideoButtons({video, main}: {video: BuildVideo; main: boolean}) {
  return (
    <>
      {canShareVideo(video) && <button type="button" className="btn" onClick={() => void shareVideo(video)}><Icon name="link"/>Share</button>}
      <button type="button" className={main ? "btn-accent" : "btn"} onClick={() => downloadVideo(video)}><Icon name="download"/>Download</button>
    </>
  );
}

// What the changes come to, before it's made again.
function VideoToBe({seconds, shape}: {seconds: number; shape: VideoShape}) {
  return (
    <div className="video-status" role="status">
      <strong>Make it again to see your changes</strong>
      <span>About {Math.round(seconds)} s long. {GOES_ON[shape]}</span>
    </div>
  );
}

function VideoStatus({status, shape}: {status: Status; shape: VideoShape}) {
  if (status.kind === "making") {
    const {progress} = status, percent = Math.round((progress?.share ?? 0) * 100);
    return (
      <div className="video-status" role="status">
        <strong>{progress ? DOING[progress.doing] : "Getting ready"}</strong>
        <progress value={percent} max={100} aria-label="How much of the video is made"/>
        <span>{percent}%{progress?.left !== undefined && `, ${leftText(progress.left)}`}</span>
      </div>
    );
  }
  if (status.kind === "made") {
    const {seconds, width, height, extension, file, sound} = status.video;
    return (
      <div className="video-status" role="status">
        <strong>Ready to post</strong>
        <span>{lengthText(seconds)}, {width} × {height}, {extension === "mp4" ? "MP4" : "WebM"}, {megabytes(file.size)}{!sound && ", no sound"}</span>
        <span>{GOES_ON[shape]}</span>
        {extension !== "mp4" && <span className="video-warning">This browser can&apos;t make an MP4, and some apps don&apos;t take a WebM. Chrome, Edge and Safari can make one.</span>}
      </div>
    );
  }
  return (
    <div className="video-status" role="status">
      <strong>{status.kind === "stopped" ? "Stopped" : "There's no video"}</strong>
      {status.kind === "failed" && <span>{status.why}</span>}
    </div>
  );
}
