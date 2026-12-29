import type {ProjectFile} from "../project-file/project-file";
import type {NetworkAsk, SimulationCircuit, SimulationFrame, SimulationMemory, SimulationSettings, SimulationSource} from "../simulation";
import type {NetworkNews, ProbeSpec, Recording, SerialNews, SimulationReply, SimulationRequest, SimulationTold} from "./messages";
import SimulationWorker from "./worker?worker";

// The page's end of one running circuit. It's asked to run on at each of the screen's frames, one ask
// at a time: a circuit too much for the machine then runs slower than asked and says by how much
// (`pace`), rather than falling behind or stopping the page.

export interface RunnerListener {
  // A circuit's been built, and this is how it starts.
  built(circuit: SimulationCircuit, project: ProjectFile): void;
  ran(frame: SimulationFrame, recordings: Recording[], serial: SerialNews[], network: NetworkNews[]): void;
  failed(message: string): void;
}

// How long it may work at each of the screen's frames, in ms: in a worker nearly all of one at sixty a
// second, on the page as much as leaves it time to draw.
const WITHIN = {worker: 12, page: 7};
// It isn't asked to catch up more than this much of the screen's time (the tab was away).
const MOST_AT_ONCE = 0.1;

type Build = Extract<SimulationRequest, {type: "build"}>;

/** Where a circuit goes on from: the one before it, or what's in `before`; the programs of the parts in
 *  `restart` begin again, and with `fresh` all of it does. */
export interface BuildOptions {
  before?: SimulationMemory;
  fresh?: boolean;
  restart?: string[];
}

export class SimulationRunner {
  circuit?: SimulationCircuit;
  // What `circuit` was built from.
  project?: ProjectFile;
  settings?: SimulationSettings;
  frame?: SimulationFrame;
  told: SimulationTold = {statuses: [], notices: []};
  // Why there's no circuit running, when building it or running it failed.
  error?: string;
  // How much of what it's asked it gets done: 1 is all of it.
  pace = 1;

  private worker?: Worker;
  private send: (request: SimulationRequest) => void;
  private within = WITHIN.worker;
  private builds = 0;
  // The build it's waiting for, and the one to ask for after that.
  private building?: Build;
  private next?: Build;
  private lastBuild?: Build;
  private probes: ProbeSpec[] = [];
  // What the screen's clock has passed since it was last asked, and what it's been asked now.
  private wanted = 0;
  private asked?: number;
  private readonly asking: ((memory: SimulationMemory | undefined) => void)[] = [];
  private stopped = false;

  constructor(private readonly on: RunnerListener) {
    this.send = this.start();
  }

  private start(): (request: SimulationRequest) => void {
    try {
      const worker = this.worker = new SimulationWorker({name: "simulation"});
      worker.onmessage = (event: MessageEvent<SimulationReply>) => this.hear(event.data);
      worker.onerror = event => {
        console.error("The simulator's worker failed, so it runs on the page", event.message);
        event.preventDefault();
        this.runHere();
      };
      return request => worker.postMessage(request);
    } catch (err) {
      console.error("No worker for the simulator, so it runs on the page", err);
      return this.here();
    }
  }

  // No worker to be had: the simulator is loaded on the page instead, only then.
  private here(): (request: SimulationRequest) => void {
    this.within = WITHIN.page;
    const loading = import("./host").then(({SimulationHost}) => new SimulationHost());
    return request => void loading.then(host => {
      const reply = host.handle(request);
      if (reply) this.hear(reply);
    }).catch((err: unknown) => this.hear({type: "failed", build: this.builds, message: String(err)}));
  }

  private runHere() {
    this.worker?.terminate();
    this.worker = undefined;
    if (this.stopped) return;
    this.send = this.here();
    this.asked = undefined;
    this.building = undefined;
    if (this.probes.length) this.send({type: "probes", probes: this.probes});
    const build = this.next ?? this.lastBuild;
    this.next = undefined;
    if (build) this.ask({...build, build: ++this.builds});
  }

  private hear(reply: SimulationReply) {
    if (this.stopped) return;
    switch (reply.type) {
      case "built": {
        const build = this.building;
        this.building = undefined;
        this.circuit = reply.circuit;
        this.project = build?.project ?? this.project;
        this.settings = build?.settings ?? this.settings;
        this.frame = reply.frame;
        this.told = reply.told;
        this.error = undefined;
        this.pace = 1;
        if (this.project) this.on.built(reply.circuit, this.project);
        this.askNext();
        return;
      }
      case "ran": {
        const {asked = 0} = this;
        this.asked = undefined;
        this.frame = reply.frame;
        if (reply.told) this.told = reply.told;
        if (asked > 0) this.pace += (Math.min(1, reply.frame.seconds / asked) - this.pace) * 0.12;
        this.on.ran(reply.frame, reply.recordings, reply.serial, reply.network);
        return;
      }
      case "memory":
        this.asking.shift()?.(reply.memory);
        return;
      case "failed":
        this.asked = undefined;
        this.building = undefined;
        this.circuit = undefined;
        this.frame = undefined;
        this.told = {statuses: [], notices: []};
        this.error = reply.message;
        console.error("The simulator can't run this circuit:", reply.message);
        this.on.failed(reply.message);
        this.askNext();
    }
  }

  private ask(build: Build) {
    this.building = this.lastBuild = build;
    this.send(build);
  }

  private askNext() {
    const {next} = this;
    this.next = undefined;
    if (next) this.ask(next);
  }

  /** Runs this from here on. While one's being built, only the last of those asked for meanwhile. */
  build(project: ProjectFile, source: SimulationSource, settings: SimulationSettings, {before, fresh, restart = []}: BuildOptions = {}) {
    const again = [...restart, ...this.next?.restart ?? []];
    const build: Build = {
      type: "build", build: ++this.builds, project, source, settings: JSON.parse(JSON.stringify(settings)) as SimulationSettings,
      ...(before ? {before} : {}), ...(fresh || this.next?.fresh ? {fresh: true} : {}), ...(again.length ? {restart: again} : {}),
    };
    if (this.building) this.next = build;
    else this.ask(build);
  }

  get isBuilding(): boolean {
    return !!this.building;
  }

  /** So many seconds of the screen's time have passed, for which it runs so much faster or slower. */
  run(seconds: number, speed: number) {
    if (!this.circuit || this.building) return;
    this.wanted = Math.min(MOST_AT_ONCE, this.wanted + seconds);
    if (this.asked !== undefined || this.wanted <= 0) return;
    this.asked = this.wanted * speed;
    this.wanted = 0;
    this.send({type: "advance", seconds: this.asked, within: this.within});
  }

  /** Runs on for just so many seconds of the circuit's time, while it's paused. */
  step(seconds: number) {
    if (!this.circuit || this.building || this.asked !== undefined) return;
    this.asked = seconds;
    this.send({type: "advance", seconds, within: 400});
  }

  control(part: string, control: string, value: number) {
    this.send({type: "control", part, control, value});
  }

  supply(supply: string, change: {volts?: number; on?: boolean}) {
    // What the page shows of it doesn't wait for the next build.
    const own = this.circuit?.supplies.find(({id}) => id === supply);
    if (own) Object.assign(own, change);
    this.send({type: "supply", supply, ...change});
  }

  /** Types something into the serial monitor of a part's program. */
  type(part: string, bytes: number[]) {
    this.send({type: "type", part, bytes});
  }

  /** Does something on the network of a part's program. */
  net(part: string, ask: NetworkAsk) {
    this.send({type: "network", part, ask});
  }

  record(probes: ProbeSpec[]) {
    this.probes = probes;
    this.send({type: "probes", probes});
  }

  records(id: string): boolean {
    return this.probes.some(probe => probe.id === id);
  }

  /** What it remembers, for another to carry on from: nothing if that takes too long. */
  memory(): Promise<SimulationMemory | undefined> {
    if (!this.circuit) return Promise.resolve(undefined);
    return new Promise(resolve => {
      const timer = setTimeout(() => resolve(undefined), 300);
      this.asking.push(memory => {
        clearTimeout(timer);
        resolve(memory);
      });
      this.send({type: "memory"});
    });
  }

  stop() {
    this.stopped = true;
    this.worker?.terminate();
    this.worker = undefined;
    this.send = () => undefined;
    for (const resolve of this.asking.splice(0)) resolve(undefined);
  }
}
