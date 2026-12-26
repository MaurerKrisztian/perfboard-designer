import AudioWorker from "./worker?worker";
import type {Job, Reply, Result} from "./render";

// A separate, disposable solver. Even a single step stuck in a very large circuit
// can be cancelled. There is deliberately no main-thread fallback.
export function startJob(job: Job, progress: (fraction: number) => void, finish: (result: Result | string) => void) {
  const worker = new AudioWorker({name: "audio-preview"});
  const stalled = () => done("Rendering stalled. Try a simpler circuit or a shorter clip.");
  let watchdog = window.setTimeout(stalled, 15000);
  const limit = window.setTimeout(() => done("Rendering stopped after two minutes. Try a shorter clip."), 120000);

  function cancel() {
    clearTimeout(watchdog);
    clearTimeout(limit);
    worker.onmessage = worker.onerror = worker.onmessageerror = null;
    worker.terminate();
  }

  function done(value: Result | string) {
    cancel();
    finish(value);
  }

  worker.onmessage = ({data}: MessageEvent<Reply>) => {
    if ("progress" in data) {
      clearTimeout(watchdog);
      watchdog = window.setTimeout(stalled, 15000);
      progress(data.progress);
    } else done("result" in data ? data.result : data.error);
  };
  worker.onerror = worker.onmessageerror = () => done("The audio worker failed. Close the preview and try again.");
  try {
    // The dialog hands us a dedicated slice. Transfer it without another copy.
    worker.postMessage(job, [job.samples.buffer]);
  } catch (error) {
    cancel();
    throw error;
  }
  return cancel;
}
