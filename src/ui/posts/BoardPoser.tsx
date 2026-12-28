import {useEffect, useRef, useState} from "react";
import {setBoardPicture} from "../../features/build-posts/build-posts";
import {boardFingerprint} from "../../features/project/short-links";
import type {ProjectFile} from "../../project-file/project-file";
import type {BoardPose, Turntable} from "../../viewer-3d/turntable";

// The board in 3D, to turn until it looks its best for its picture. What the frame shows is what the picture has.

const PICTURE = {width: 1600, height: 1000};

export function BoardPoser({board, pose, onDone}: {board: ProjectFile; pose?: BoardPose; onDone: () => void}) {
  const frame = useRef<HTMLDivElement>(null);
  const turntable = useRef<Turntable>(undefined);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let closed = false;
    void import("../../viewer-3d/turntable").then(({Turntable}) => {
      if (closed || !frame.current) return;
      const made = turntable.current = new Turntable(board);
      made.canvas.tabIndex = 0;
      made.canvas.setAttribute("aria-label", "Your board in 3D. Turn it with the arrow keys, zoom with plus and minus.");
      made.mount(frame.current, {pose});
      made.canvas.focus({preventScroll: true});
      setReady(true);
    }).catch((err: unknown) => {
      console.error(err);
      if (!closed) setProblem("The 3D view needs WebGL, which this browser has turned off or doesn't support.");
    });
    return () => {
      closed = true;
      turntable.current?.dispose();
      turntable.current = undefined;
    };
    // The pose is only where it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board]);

  const use = async () => {
    const shown = turntable.current;
    if (!shown) return;
    setBusy(true);
    try {
      const at = shown.pose;
      await setBoardPicture(await shown.picture(PICTURE.width, PICTURE.height), boardFingerprint(board), at);
      onDone();
    } catch (err) {
      console.error(err);
      setProblem("That picture couldn't be taken. Try again.");
      setBusy(false);
    }
  };

  return (
    <div className="poser">
      <div className="poser-frame" ref={frame}>
        {!ready && !problem && <span className="poser-note">Loading the 3D board…</span>}
        {problem && <span className="poser-note" role="alert">{problem}</span>}
      </div>
      <div className="poser-bar">
        <span className="share-note">Drag to turn it, scroll or pinch to zoom.</span>
        <button type="button" className="btn" onClick={onDone}>Cancel</button>
        <button type="button" className="btn-primary" disabled={!ready || busy} onClick={() => void use()}>{busy ? "Taking it…" : "Use this view"}</button>
      </div>
    </div>
  );
}
