import {autoplace} from "../project-file/autoplace/autoplace";
import type {AutoplaceJob, AutoplaceReply} from "./autoplace";

// The auto-placer off the page's thread, so the editor stays responsive while it works: one job per
// message, answered with its progress and then its result. features/autoplace.ts starts it (Vite
// bundles it as a worker, `?worker`) and stops it by terminating it.

const reply = (message: AutoplaceReply) => self.postMessage(message);

self.onmessage = (event: MessageEvent<AutoplaceJob>) => {
  const {project, options, route, ids, boards, seed} = event.data;
  try {
    const result = autoplace(project, options, {ids, boards, seed, route, onProgress: (done, breadboards) => reply({type: "progress", done, breadboards})});
    reply({type: "result", result});
  } catch (err) {
    reply({type: "error", message: err instanceof Error ? err.message : String(err)});
  }
};
