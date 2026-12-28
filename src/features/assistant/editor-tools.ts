import EditorWorker from "./tools-worker";
import {hasLayoutItems, layoutProject} from "../../project-file/layouts";
import type {ProjectFile} from "../../project-file/project-file";
import type {EditorStep, Reply, ReviewData} from "./api";
import {boardImage, schematicImage} from "./review-image";
import {checkLayoutConnections, layoutPlan} from "./schematic-layout";

export interface EditorSnapshot {
  project: ProjectFile;
  breadboard: boolean;
  name?: string;
  expectNets?: string[][];
}

export interface EditorOutput extends EditorSnapshot {
  changed: boolean;
  schematicOnly: boolean;
  picture?: ProjectFile;
  view?: string;
  share?: string;
  reports: {tool: string; text: string}[];
}

export interface EditorRequest extends EditorSnapshot {
  stamp: string;
  steps: EditorStep[];
  result?: EditorOutput;
}

// A fresh worker isolates each batch. Only a fully successful batch becomes the next draft.
export async function executeTools(snapshot: EditorSnapshot, steps: EditorStep[], signal: AbortSignal, link?: string) {
  signal.throwIfAborted();
  const worker = new EditorWorker();
  const {project, breadboard, name, expectNets} = snapshot;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let cancel: (() => void) | undefined;
  try {
    return await new Promise<EditorOutput>((resolve, reject) => {
      timer = setTimeout(() => reject(new Error("Editor tools timed out.")), 45000);
      cancel = () => reject(signal.reason);
      signal.addEventListener("abort", cancel, {once: true});
      worker.onerror = () => reject(new Error("Could not start editor tools."));
      worker.onmessage = ({data}) => data.error ? reject(new Error(data.error)) : resolve(data.result);
      worker.postMessage({project, steps, breadboard, name, expectNets, link});
    });
  } finally {
    clearTimeout(timer);
    if (cancel) signal.removeEventListener("abort", cancel);
    worker.terminate();
  }
}

// Explicit renders take priority. Otherwise inspect the last visual edit, which
// can be in a different workspace from the one the user started in.
export function draftView(output: EditorOutput, steps: EditorStep[], schematic: boolean) {
  if (!output.changed || output.picture) return;
  for (const {tool, args} of [...steps].reverse()) {
    const board = (args.layout ? args.layout === "breadboard" : output.breadboard) ? "breadboard" : "board";
    if (tool === "create_circuit") return "schematic";
    if ((tool === "autoplace" || tool === "autoroute") && !args.dryRun) return board;
    if (tool !== "edit_project" || !Array.isArray(args.ops)) continue;
    for (const {op, solder} of [...args.ops].reverse()) {
      if (op === "set_description" || op === "set_build_order") continue;
      // Ops only one of the builds has are made on it, whichever is in front.
      if (op === "set_breadboard") return "breadboard";
      if (op === "set_board" || op === "set_panel" || op === "add_cuts" || op === "remove_cuts" || (op === "add_wire" && solder)) return "board";
      if (output.project.schematic && (["set_schematic", "add_symbol", "update_symbol", "remove_symbols",
        "connect", "disconnect", "rename_net", "set_unused", "set_schematic_text", "auto_layout"].includes(op)
        || (op === "update_part" && (schematic || !hasLayoutItems(layoutProject(output.project, board)))))) {
        return "schematic";
      }
      return board;
    }
  }
}

// Bound the serialized feedback in bytes too. Divide space between results so a large
// first lookup cannot crowd out checks, errors or the next tool's result.
function clipped(text: string, limit: number) {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(text);
  return bytes.length <= limit ? text : new TextDecoder().decode(bytes.subarray(0, limit)) + "… (truncated)";
}

export function toolFeedback(steps: EditorStep[], result: EditorOutput | undefined, error: string,
  previous: string, image: string | undefined, changed: boolean, final: boolean): ReviewData {
  const reports = result?.reports ?? [];
  const sheet = image && result?.view === "schematic" ? result.picture?.schematic : undefined;
  const limit = Math.floor((sheet ? 3900 : 5300) / Math.max(1, reports.length));
  const argumentsUsed = steps.filter(s => Object.keys(s.args).length);
  const batch = [
    steps.map(s => s.tool).join(" → "),
    error ? "Failed, batch discarded: " + clipped(error, 700) : "Completed",
    argumentsUsed.length ? clipped(JSON.stringify(argumentsUsed), error ? 2400 : 950) : "",
    result?.view ? result.view + (image ? " image attached" : " rendered locally only") : "",
    sheet ? "Symbol grid [ref,x,y,rotation,locked] " + clipped(JSON.stringify(sheet.symbols.slice(0, 60)
      .map(s => [s.ref, ...s.at, s.rotation, !!s.locked])), 1350) : "",
    ...reports.map(r => r.tool + " " + clipped(r.text, limit)),
  ].filter(Boolean).join("\n");
  const draft = "Latest batch:\n" + batch + (previous ? "\nEarlier results:\n" + clipped(previous, 2500) : "");
  return {draft, image, editor: {changed, final}};
}

interface Options {
  snapshot: EditorSnapshot & {stamp: string};
  signal: AbortSignal;
  visuals: boolean;
  schematic: boolean;
  shared: boolean;
  consent: (actions: string) => Promise<boolean>;
  stage: (message: string) => void;
  next: (review: ReviewData) => Promise<Reply | string>;
}

export function placementRequest(steps: EditorStep[]) {
  return steps.length === 1 && steps[0].tool === "get_schematic" &&
    steps[0].args.format === "drawing" && steps[0].args.reviewPlacement === true;
}

export async function followTools(reply: Reply, options: Options) {
  const {snapshot, signal, visuals, consent, stage, next} = options;
  let shared = options.shared;
  let draft: EditorOutput | undefined;
  let previous = "";
  let lastPlan = "";
  let problem = "";
  const completed: EditorStep[] = [];
  let tools: EditorRequest | undefined;
  let link: EditorRequest | undefined;
  for (let round = 1; reply.steps; round++) {
    signal.throwIfAborted();
    const steps = reply.steps;
    // The dedicated layout path checks connectivity before allowing in-place edits.
    if (!draft?.changed && snapshot.project.schematic && (layoutPlan(steps) ||
      (shared && visuals && options.schematic && placementRequest(steps)))) break;
    reply = {...reply, steps: undefined};
    if (steps.some(s => s.tool === "read_share_link" || s.tool === "make_share_link")) {
      // Links always need a separate user action. Never forward the result to the model.
      const source = draft ?? snapshot;
      link = {project: source.project, breadboard: source.breadboard, name: source.name,
        expectNets: source.expectNets, stamp: snapshot.stamp, steps};
      break;
    }
    const plan = JSON.stringify(steps);
    const actions = steps.map(s => s.tool.replace(/_/g, " ")).join(" → ");
    const repeated = plan === lastPlan;
    lastPlan = plan;
    let batch: EditorOutput | undefined;
    problem = "";
    if (repeated) {
      problem = "The assistant repeated the same actions. The duplicate batch was skipped.";
    } else {
      stage("Running " + actions + "…");
      try {
        batch = await executeTools(draft ?? snapshot, steps, signal);
        signal.throwIfAborted();
        const layout = !!draft?.project.schematic && layoutPlan(steps);
        if (layout && draft?.project.schematic) {
          if (!batch.project.schematic) throw new Error("Missing schematic after layout.");
          checkLayoutConnections(draft.project.schematic, batch.project.schematic);
        }
        const view = draftView(batch, steps, options.schematic);
        if (view) {
          batch.view = view;
          batch.picture = layoutProject(batch.project, view === "breadboard" ? "breadboard" : "board");
        }
        completed.push(...steps);
        draft = {
          ...batch,
          changed: batch.changed || !!draft?.changed,
          schematicOnly: !batch.changed || layout ? !!draft?.schematicOnly : batch.schematicOnly && !draft?.changed,
          reports: [...(draft?.reports ?? []), ...batch.reports],
          picture: batch.picture ?? (batch.changed ? undefined : draft?.picture),
          view: batch.view ?? (batch.changed ? undefined : draft?.view),
        };
        tools = {...snapshot, steps: completed, result: draft};
      } catch (error) {
        signal.throwIfAborted();
        batch = undefined;
        problem = error instanceof Error ? error.message : "The editor rejected these actions.";
      }
    }
    if (!shared) {
      if (draft?.changed || !await consent(actions)) break;
      shared = true;
    }
    signal.throwIfAborted();
    let image: string | undefined;
    if (visuals && batch?.picture) {
      stage("Reviewing " + batch.view + " layout…");
      const sheet = batch.view === "schematic" && batch.picture.schematic;
      image = await (sheet ? schematicImage(sheet) : boardImage(batch.picture)).catch(() => undefined);
    } else {
      stage("Reviewing editor results · " + round + "…");
    }
    signal.throwIfAborted();
    const review = toolFeedback(steps, batch, problem, previous, image, !!draft?.changed, repeated);
    previous = review.draft;
    const result = await next(review);
    signal.throwIfAborted();
    if (typeof result === "string") {
      problem = [problem, result].filter(Boolean).join(" ");
      break;
    }
    reply = result;
    if (repeated) {
      reply = {...reply, steps: undefined};
      break;
    }
  }
  if (!reply.steps && !reply.proposal && !reply.text && !tools && !link && !problem) {
    problem = "The assistant returned no answer. No changes were made.";
  }
  return {reply, tools, link, problem};
}
