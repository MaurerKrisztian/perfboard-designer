import {McpServer} from "@modelcontextprotocol/sdk/server/mcp.js";
import * as z from "zod";
import {svgPng} from "../board-png";
import {
  compareSources, isWiredAlike, PlanError, type ProjectFile, QUANTITIES, type Quantity, runSweep, runTest, settingsFor, simulationSources,
  type SimulationSource, type SweepPlan, type TestPlan, type TrialSettings, tryControls,
} from "../editor";
import {projectIdInput, projectInput, projectSource, readSource} from "../project-source";
import {failure, pngReply, textReply} from "../reply";
import {type Chart, chartOf, type PlotAsked} from "../simulation-plot";
import {comparisonReply, sweepReply, testReply} from "../simulation-replies";
import {joinList} from "../text";

// simulate: runs a project's circuit in the editor's circuit simulator (src/simulation/) and says
// whether it works. With nothing but a project it does what anyone would with a circuit on the bench:
// switches it on, watches until it has settled or repeats, tries its buttons and knobs, and holds a
// board that's wired otherwise than its schematic beside that. What to run is decided here;
// simulation-replies.ts words what came of it.

// How much one call may work out, in the simulator's own units of work and not in seconds, as the
// clock on Cloudflare Workers stands still while code runs. A million is a second or three; the
// circuits an agent draws take a few thousandths of that.
export const SIMULATION_WORK = {usual: 4e6, hosted: 1e6};
// How much of it the test itself gets, when its controls are tried out after.
const TEST = 0.6;

const amountInput = z.union([z.number(), z.string()]);
const sourceInput = z.enum(["board", "breadboard", "schematic"]);
const quantities = Object.keys(QUANTITIES) as [Quantity, ...Quantity[]];

const signalInput = z.strictObject({
  into: z.string().describe('Where it goes in: a pin or a net, e.g. "J1.1".'),
  back: z.string().optional().describe("Its other side. Default: the circuit's ground."),
  shape: z.enum(["sine", "square", "triangle"]).optional().describe('Default "sine".'),
  hertz: z.number().positive(),
  volts: z.number().positive().describe("How far it goes either way, in V."),
  middle: z.number().optional().describe("What it goes up and down about, in V. Default 0."),
});

const actionInput = z.strictObject({
  set: z.string().describe('A switch, button, knob or sensor ("SW1", "RV1"), a dev board\'s pin ("U1.D13") or a supply ("J1").'),
  to: z.union([z.number(), z.string(), z.boolean()]).optional()
    .describe('A position\'s name, a number ("25 °C"), a supply\'s volts, "off" or "on". For a button "pressed" (default: for 0.2 s), "held" or "released".'),
  at: z.number().min(0).optional().describe("When, in s from the start; 0 is how it starts. Left out: once the circuit has settled after the one before."),
  for: z.number().positive().optional().describe("For how long, in s; then it goes back. Left out: for good."),
});

const expectationInput = z.strictObject({
  of: z.string().describe('A part, a pin or a net: "D1", "U1.3", "OUT".'),
  what: z.enum(quantities).describe('volts, amps and watts are averages; on: the share of the time it\'s lit, sounding or turning, 0 to 1; hertz: how often it goes up and down, or blinks; duty: 0 to 1; gain, decibels and phase: of the first of `signals`; state: what a part says it\'s doing, compared with `is`.'),
  least: amountInput.optional(),
  most: amountInput.optional(),
  is: z.string().optional(),
  from: z.number().min(0).optional().describe("Between which times, in s. Default: once it has settled."),
  to: z.number().min(0).optional(),
});

const sweepInput = z.strictObject({
  set: z.string().describe('A part\'s value ("R2"), a knob or sensor ("RV1"), a supply ("J1"), or "hertz": how fast the first of `signals` is.'),
  values: z.array(amountInput).min(1).max(40).optional().describe('Each value to try, e.g. ["10k", "47k", "100k"].'),
  from: amountInput.optional().describe("Or from here to `to`, in `steps`: equal ratios over a wide range, else equal amounts."),
  to: amountInput.optional(),
  steps: z.number().int().min(2).max(40).optional(),
});

const plotInput = z.strictObject({
  of: z.array(z.string()).min(1).max(8).describe('What to draw, named as for `measure`, e.g. ["OUT", "U1.2", "I(D1)"]: a pin\'s or a net\'s voltage, a part\'s current.'),
  from: z.number().min(0).optional().describe("Between which times, in s. Default: the whole run, or the last few cycles of a fast one."),
  to: z.number().positive().optional(),
  format: z.enum(["png", "svg"]).optional().describe('"png" (default) is a picture you see, "svg" its markup.'),
});

interface Asked extends Omit<TestPlan, "plot">, TrialSettings {
  source?: SimulationSource;
  compare?: SimulationSource;
  sweep?: SweepPlan;
  plot?: PlotAsked;
}

/** `work`: the most one call may work out. */
export function registerSimulateTool(server: McpServer, work = SIMULATION_WORK.usual) {
  server.registerTool("simulate", {
    title: "Simulate",
    description: "Beta simulation. Results can be wrong or miss hazards. Verify designs independently before applying power. See https://perfboarddesigner.com/terms/. Estimates how the project's circuit behaves, the verdict first: what every light, sound, motor and relay does (\"D1 blinks 1.04 times a second, at 10.9 mA\"), what's wrong (a part that burns out or gets no supply, an LED in backwards, a short) and what to change. Give it nothing but the project: it finds the supplies, runs until the circuit settles or repeats itself, presses its buttons and turns its knobs, and says what a board that's wired otherwise than its schematic does differently, and which wire to add. Use it after drawing or changing a circuit, before saying it works. Then ask for one thing more: `measure` something, `expect` it, work the circuit with `actions`, try other `values` or `supplies`, `sweep` one of them, feed an amplifier or a filter `signals`, or `compare` the board with the schematic. Nothing is changed or saved. Names are the circuit's own: a part \"D1\", a pin \"U1.3\" or \"U1.OUT\", a net \"VCC\". Amounts are in V, A, Hz and s, or text as \"10 mA\". Dev boards run no program: set their pins with `actions`.",
    inputSchema: {
      projectId: projectIdInput,
      project: projectInput,
      source: sourceInput.optional().describe("What to run. Default: the board if it has parts, else the breadboard, else the schematic."),
      seconds: z.number().positive().max(3600).optional().describe("How long to run, in s of the circuit's own time. Default: until it has settled or repeated itself a few times."),
      supplies: z.record(z.string(), z.union([z.number(), z.string(), z.boolean()])).optional()
        .describe('What supplies it, by its connector, battery or rail: volts or "off", e.g. {"J1": 9}. On a pin or a net without a supply it puts one in. Default: what\'s written on the circuit, else what suits its parts; the reply says which.'),
      values: z.record(z.string(), amountInput).optional().describe('Other values to try for parts, e.g. {"R1": "2k2", "C1": "47u"}. To keep one, edit_project.'),
      signals: z.array(signalInput).optional().describe('Signal generators to put in, e.g. [{"into": "J1.1", "hertz": 1000, "volts": 0.05}]. With `measure` on the output it gives the gain.'),
      actions: z.array(actionInput).optional().describe('What to work while it runs, e.g. [{"set": "SW1"}, {"set": "RV1", "to": 0.2}]. The reply says what changes after each.'),
      measure: z.array(z.string()).max(24).optional().describe('What to give the numbers of: parts, pins and nets, e.g. ["D1", "U1.3", "VCC"]. "V(U1.7,U1.6)" is the voltage between two pins, "I(D1)" and "P(R1)" only a part\'s current or power.'),
      expect: z.array(expectationInput).max(24).optional().describe('What should be so, to have it checked: [{"of": "D1", "what": "hertz", "least": 0.9, "most": 1.1}].'),
      compare: sourceInput.optional().describe("Run this one as well, the same way, and say what `source` does otherwise and why. For a board wired otherwise than its schematic that's done unasked."),
      sweep: sweepInput.optional().describe('Run it once for each of several values of one thing, e.g. {"set": "R2", "from": "10k", "to": "220k"}: what it does, or what `measure` names, at each. {"set": "hertz", "from": 20, "to": 20000} gives a frequency response.'),
      plot: plotInput.optional().describe('A chart over time beside the reply, e.g. {"of": ["U1.3", "D1"]}. The reply says it all in words: this is for looking closer, or to show the user.'),
    },
    annotations: {readOnlyHint: true, destructiveHint: false, openWorldHint: false},
  }, async ({projectId, project, ...asked}) => {
    const from = await projectSource({project, projectId});
    if ("error" in from) return failure(from.error);
    const read = readSource(from.raw);
    if ("error" in read) return failure(read.error);
    let found: Simulated;
    try {
      found = simulate(read.project, asked, work);
    } catch (err) {
      // Something in what was asked that can't be done: it says what would be right.
      if (err instanceof PlanError) return failure(err.message);
      throw err;
    }
    const {text, chart} = found;
    if (!chart) return textReply(text);
    const told = `${text}\n${chart.caption}`;
    return asked.plot?.format === "svg" ? textReply(`${told}\n\n${chart.svg}`) : pngReply((await svgPng(chart.svg)).png, told);
  });
}

export interface Simulated {
  text: string;
  chart?: Chart;
}

/** Runs what was asked of a project's circuit, and says what came of it. */
export function simulate(project: ProjectFile, asked: Asked, work: number): Simulated {
  const {source: wanted, compare, sweep, supplies, values, signals, plot, ...rest} = asked;
  const plan: TestPlan = {...rest, ...(plot ? {plot: plot.of} : {})};
  const {actions = [], measure = [], expect = [], seconds} = plan;
  const trial: TrialSettings = {...(supplies ? {supplies} : {}), ...(values ? {values} : {}), ...(signals ? {signals} : {})};
  const {source, reference, isAsked} = sourcesFor(project, wanted, compare);
  if (sweep && compare) throw new PlanError("`sweep` and `compare` don't go together: ask for one at a time.");

  if (sweep && plot) throw new PlanError("`plot` draws one run over time: leave out `sweep`, or put the value to look at in `values`.");
  if (sweep) return {text: sweepReply(runSweep(project, source, settingsFor(project, source, trial), sweep, plan, work))};

  const told = {isTimed: expect.some(({from, to}) => from !== undefined || to !== undefined), isUnworked: !actions.length};
  const besides = signals?.length && !measure.length ? ["For the gain at a pin, name it in `measure`."] : [];
  // One wired otherwise than the schematic may do the same all the same: only running both tells.
  const isAlike = !!reference && !isAsked && isWiredAlike(project, source, reference);
  if (reference && !isAlike) {
    try {
      const comparison = compareSources(project, source, reference, trial, plan, work);
      const runs = [{run: comparison.here, on: source}, {run: comparison.there, on: reference}];
      return {text: comparisonReply(comparison, {...told, besides}), ...(plot ? {chart: chartOf(runs, plot)} : {})};
    } catch (err) {
      // Nobody asked for the other one, which may not have what was named.
      if (isAsked || !(err instanceof PlanError)) throw err;
      besides.push(`It isn't wired as the ${reference} is: \`compare\` says what that changes.`);
    }
  }
  if (isAlike) besides.push(`The ${reference} is wired the same.`);

  const run = runTest(project, source, settingsFor(project, source, trial), plan, work * TEST);
  // Whoever asks for something certain isn't after what its buttons do, and one that's broken has that
  // to be put right first.
  const {stopped, notices} = run.report;
  const isLeftToItself = !actions.length && !measure.length && !expect.length && !signals?.length && seconds === undefined;
  const trials = isLeftToItself && stopped !== "cut-short" && !notices.some(({level}) => level === "error") ? tryControls(run, work) : [];
  return {text: testReply(run, {...told, trials, besides}), ...(plot ? {chart: chartOf([{run}], plot)} : {})};
}

// Which of the circuit's pictures to run, and which to hold it beside: one that was asked for, else a
// board's own schematic.
function sourcesFor(project: ProjectFile, wanted?: SimulationSource, compare?: SimulationSource): {source: SimulationSource; reference?: SimulationSource; isAsked: boolean} {
  const sources = simulationSources(project);
  if (!sources.length) throw new PlanError("There's nothing to simulate: the project has no parts yet. create_circuit draws a circuit from its parts and nets.");
  const has = `What it has: ${joinList(sources.map(item => `a ${item}`))}.`;
  for (const item of [wanted, compare]) if (item && !sources.includes(item)) throw new PlanError(`The project has no ${item} with parts on it to run. ${has}`);
  const source = wanted ?? sources.find(item => item !== compare);
  if (!source || source === compare) throw new PlanError(`\`compare\` is what to hold the ${compare} beside, and that has to be another one. ${has}`);
  if (compare) return {source, reference: compare, isAsked: true};
  return {source, ...(source !== "schematic" && sources.includes("schematic") ? {reference: "schematic"} : {}), isAsked: false};
}
