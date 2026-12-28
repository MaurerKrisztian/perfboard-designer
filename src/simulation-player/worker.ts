import {handedOver, SimulationHost} from "./host";
import type {SimulationRequest} from "./messages";

// A running circuit off the page's thread (Vite bundles this as a worker, `?worker`), started and
// ended by runner.ts.

const host = new SimulationHost();

self.onmessage = (event: MessageEvent<SimulationRequest>) => {
  const reply = host.handle(event.data);
  if (reply) self.postMessage(reply, {transfer: handedOver(reply)});
};
