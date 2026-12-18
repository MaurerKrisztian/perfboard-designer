import {useEffect, useRef} from "react";
import {Modal} from "../components/Modal";
import {readStored, writeStored} from "../lib/local-storage";
import {openDialog} from "./dialog-store";
import {reportUsage} from "../../features/analytics";

// The demo video: a narrated tour of the whole editor, the one the landing page and watch/ play
// (assets/video/perfboard-designer-demo.*, made by `node demo/make.cjs web --series 00` from
// demo/series/00-complete-tour/). It opens from the welcome card, or directly on first visit
// when accounts are off, and from Help › Demo Video. It waits to be played, as it's long and
// has sound; the slide tour (TourDialog) is a click away for the short version.
//
// Seen is kept as localStorage `demo_video_seen`, not the slide tour's old `tour_seen`, so
// visitors who saw the slides before this video was made get it once too.

const SEEN_KEY = "demo_video_seen";
const VIDEO = "../video/perfboard-designer-demo";

// Opens the demo video once, on the first visit to the editor (since it was made).
export function showDemoVideoOnFirstVisit() {
  if (!readStored(SEEN_KEY, false)) openDialog({kind: "demo-video", firstVisit: true});
}

interface DemoVideoProps {
  // Opened by itself, not from Help.
  firstVisit?: boolean;
  onClose: () => void;
}

export function DemoVideoDialog({firstVisit = false, onClose}: DemoVideoProps) {
  const start = useRef<HTMLButtonElement>(null);
  const played = useRef(false);

  // Shown once is seen: it doesn't open by itself again, however it's closed.
  useEffect(() => {
    writeStored(SEEN_KEY, true);
    reportUsage({name: "demo_video_open", opened_by: firstVisit ? "first_visit" : "help"});
    start.current?.focus();
  }, [firstVisit]);

  const onPlay = () => {
    if (played.current) return;
    played.current = true;
    reportUsage({name: "demo_video_play", opened_by: firstVisit ? "first_visit" : "help"});
  };

  return (
    <Modal title={firstVisit ? "Welcome to Perfboard Designer" : "Demo video"} className="demo-video-card" onClose={onClose}>
      <div className="demo-video">
        <div className="demo-video-media">
          <video controls preload="metadata" playsInline poster={`${VIDEO}.webp`} onPlay={onPlay}
            aria-label="Perfboard Designer demo video, with English captions">
            <source src={`${VIDEO}.mp4`} type="video/mp4"/>
            <track kind="captions" src={`${VIDEO}.vtt`} srcLang="en" label="English"/>
          </video>
        </div>
        <div className="modal-body demo-video-body">
          <p className="demo-video-text">
            A narrated tour of the editor: a 555 LED blinker drawn as a schematic, tried on a breadboard, laid
            out on a perfboard, autorouted, checked, seen in 3D and built step by step, then a quick look at
            everything else.
          </p>
          <p className="demo-video-note">
            {firstVisit ? "You can watch it again any time from the Help menu, or " : "Its own page has "}
            <a href="../watch/" target="_blank" rel="noopener">{firstVisit ? "on its own page" : "the chapters and a transcript"}</a>
            {firstVisit ? ", with chapters and a transcript." : "."}
          </p>
        </div>
        <div className="modal-footer demo-video-footer">
          <button type="button" className="btn-quiet" onClick={() => openDialog({kind: "tour", chapter: "basics", openedBy: "demo_video"})}>
            Take the quick tour
          </button>
          <button ref={start} type="button" className="btn-accent" onClick={onClose}>Start designing</button>
        </div>
      </div>
    </Modal>
  );
}
