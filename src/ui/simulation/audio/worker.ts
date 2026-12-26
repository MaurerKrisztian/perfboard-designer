import {render, type Job, type Reply} from "./render";

const reply = (message: Reply, transfer: Transferable[] = []) => self.postMessage(message, {transfer});

self.onmessage = ({data}: MessageEvent<Job>) => {
  try {
    let last = 0;
    const result = render(data, progress => {
      const now = performance.now();
      if (now - last < 100) return;
      last = now;
      reply({progress});
    });
    reply({result}, [result.samples.buffer]);
  } catch (error) {
    reply({error: error instanceof Error ? error.message : "The circuit could not be rendered."});
  }
};
