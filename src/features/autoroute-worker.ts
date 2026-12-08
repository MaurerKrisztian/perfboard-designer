import {autoroute} from "../project-file/autoroute/autoroute";
import type {AutorouteJob, AutorouteReply} from "./autoroute";

// The autorouter off the page's thread, so the editor stays responsive while it works: one job per
// message, answered with its progress and then its result. features/autoroute.ts starts it (Vite
// bundles it as a worker, `?worker`) and stops it by terminating it.

const reply = (message: AutorouteReply) => self.postMessage(message);

self.onmessage = (event: MessageEvent<AutorouteJob>) => {
  const {project, options, nets, seed} = event.data;
  try {
    const result = autoroute(project, options, {nets, seed, onProgress: done => reply({type: "progress", done})});
    reply({type: "result", result});
  } catch (err) {
    reply({type: "error", message: err instanceof Error ? err.message : String(err)});
  }
};
