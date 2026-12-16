import {STORAGE_URL} from "../features/project/project-storage";
import {ProjectFile} from "../project-file/project-file";
import {readProjectFile} from "../project-file/read-project-file";
import {MAX_SHARED_PROJECT_BYTES} from "../project-file/share-link";

export interface Preview {
  project: ProjectFile;
  revision: number;
  name: string;
}

type Connection = "Connecting" | "Live" | "Reconnecting" | "Disconnected";

// Each connection starts with the latest whole file, so an interrupted connection never needs
// to replay edits. Only contact the configured Worker, never an address from the link.
export function watchProject(key: string, receive: (preview: Preview) => Promise<void>,
  status: (state: Connection, error?: string) => void): () => void {
  if (!STORAGE_URL || !/^[a-f0-9]{64}\.[a-f0-9]{32}$/.test(key)) {
    status("Disconnected", STORAGE_URL ? "This preview link is incomplete. Ask for the full link." : "Live previews are disabled on this site.");
    return () => undefined;
  }
  const url = new URL(`${STORAGE_URL}/watch`);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  let socket: WebSocket | undefined;
  let retry: number | undefined;
  let heartbeat: number | undefined;
  let attempts = 0;
  let connected = false;

  function disconnect() {
    window.clearTimeout(retry);
    window.clearInterval(heartbeat);
    const previous = socket;
    socket = undefined;
    previous?.close();
  }

  function reconnect() {
    disconnect();
    if (!connected && attempts >= 3) {
      status("Disconnected", "Couldn’t open the preview. Check your connection or ask for a new link.");
      return;
    }
    status("Reconnecting");
    retry = window.setTimeout(connect, Math.min(15000, 750 * 2 ** attempts++));
  }

  function connect() {
    disconnect();
    try {
      socket = new WebSocket(url, `watch.${key}`);
    } catch {
      status("Disconnected", "This browser couldn’t start a live connection.");
      return;
    }
    const current = socket;
    let responsive = false;
    // The Worker's automatic pong doesn't need to wake up the sleeping project.
    heartbeat = window.setInterval(() => {
      if (!responsive || current.readyState !== WebSocket.OPEN) return reconnect();
      responsive = false;
      current.send("ping");
    }, 25000);
    current.onclose = event => {
      if (current !== socket) return;
      if (event.code === 4004) {
        disconnect();
        status("Disconnected", "This preview has expired.");
      } else reconnect();
    };
    current.onmessage = async ({data}) => {
      if (current !== socket) return;
      responsive = true;
      if (data === "pong") return;
      try {
        if (typeof data !== "string" || data.length > MAX_SHARED_PROJECT_BYTES) throw new Error();
        const {project, revision, name} = JSON.parse(data);
        const read = readProjectFile(project);
        if (!Number.isSafeInteger(revision) || read.skipped) throw new Error();
        if (!connected || attempts) status("Live");
        connected = true;
        attempts = 0;
        await receive({project: read.project, revision, name: typeof name === "string" && name.trim() ? name : "Untitled project"});
      } catch {
        if (current !== socket) return;
        disconnect();
        status("Disconnected", "Couldn’t display the latest project. Reload to try again.");
      }
    };
  }

  function resume(event: PageTransitionEvent) {
    if (event.persisted) connect();
  }
  status("Connecting");
  connect();
  window.addEventListener("pagehide", disconnect);
  window.addEventListener("pageshow", resume);
  return () => {
    disconnect();
    window.removeEventListener("pagehide", disconnect);
    window.removeEventListener("pageshow", resume);
  };
}
