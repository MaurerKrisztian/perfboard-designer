// The optional editor API. Provider credentials and all model/tool choices stay on the server.
export type Task = "help" | "find" | "debug" | "design";
export interface Context {
  edit?: boolean;
  board: "perfboard" | "stripboard" | "breadboard" | "schematic";
  selection: {ref: string; name: string; value?: string}[];
  nets: {name: string; pins: string[]}[];
  issues: string[];
}
export interface Entry {
  role: "user" | "assistant";
  text: string;
}
export interface Profile {
  editorFeedback?: boolean;
  webSearch?: boolean;
  plan: "disabled" | "starter" | "pro";
  limitNano: number;
  costNano: number;
  heldNano: number;
  trial?: "live" | "mock";
  email: string;
}
export interface Results {
  exact: boolean;
  parts: {id: string; name: string}[];
}
export interface EditorStep {tool: string; args: Record<string, unknown>}
export interface ReviewData {
  draft: string;
  image?: string;
  schematic?: boolean;
  editor?: {changed: boolean; final: boolean};
}
export interface Reply {
  steps?: EditorStep[];
  text: string;
  searching?: boolean;
  sources?: string[];
  results?: Results;
  proposal?: unknown;
  layout?: unknown;
  usage?: {costNano: number; heldNano: number; webSearchSkipped?: boolean};
}

const errors: Record<string, string> = {
  invalid_body: "The service didn’t accept this request. Check that the editor and AI service are up to date.",
  sign_in_required: "Sign in to use the assistant.",
  access_required: "Ask an administrator to enable this AI feature for your account.",
  design_budget_exceeded: "The next call would exceed the spending limit for this message.",
  monthly_budget_exceeded: "There isn’t enough AI budget left for this request.",
  provider_paused: "The administrator has paused OpenAI.",
  task_disabled: "The administrator has turned off this task.",
  duplicate_request: "This question was already submitted.",
  assistant_unavailable: "The assistant couldn’t finish. Check the provider and API credit.",
  settlement_unconfirmed: "Usage couldn’t be confirmed. Check your budget before sending again.",
  interrupted: "The reply was interrupted. The request may still count toward your budget.",
  body_too_large: "Shorten the question or turn off circuit details.",
  context_too_large: "Try a smaller selection or a shorter question.",
};
class AssistantError extends Error {}

function failure(code: string) {
  return new AssistantError(Object.prototype.hasOwnProperty.call(errors, code)
    ? errors[code] : "The assistant couldn’t complete the request.");
}

export function errorMessage(error: unknown) {
  return error instanceof AssistantError ? error.message : "Can’t reach the assistant. Check that the AI service is running.";
}

async function request(path: string, options: RequestInit) {
  const base = __PERFBOARD_AI_URL__.replace(/\/+$/, "");
  const response = await fetch(base + path, {credentials: "include", redirect: "error", ...options});
  if (!response.ok) {
    const data = await response.json().catch(() => undefined);
    throw failure(data?.error);
  }
  return response;
}

export async function profile(signal: AbortSignal): Promise<Profile> {
  const data = await (await request("/me", {signal})).json();
  if (typeof data.email !== "string" || !["pro", "starter", "disabled"].includes(data.plan)
    || ![data.limitNano, data.costNano, data.heldNano].every(Number.isSafeInteger)) throw new Error("Invalid profile");
  return data;
}

// Keep recent pairs together. Unicode and JSON escapes can cost more than one byte per character.
export function chatBody(task: Task, message: string, entries: Entry[], context?: Context, newDesign = false, budgetNano?: number, review?: ReviewData, webSearch?: boolean) {
  const history = entries.slice(-12).map(({role, text}) => ({role, text: text.slice(0, 1200)}));
  const limit = review ? Math.min(150000, 24576 + (review.image?.length ?? 0)) : 16384;
  for (;;) {
    const body = JSON.stringify({task, message, context, history, budgetNano, review, webSearch, ...(newDesign ? {newDesign: true} : {})});
    if (new TextEncoder().encode(body).length <= limit) return body;
    if (!history.length) throw failure("body_too_large");
    history.splice(0, 2);
  }
}

export async function chat(key: string, body: string, signal: AbortSignal, update: (reply: Reply) => void, review = false) {
  // Give each stream its own deadline. Stop still cancels the entire message.
  const deadline = AbortSignal.timeout(130_000);
  const response = await request(review ? "/review" : "/chat", {
    method: "POST", signal: AbortSignal.any([signal, deadline]), body,
    headers: {"Content-Type": "application/json", "Idempotency-Key": key},
  });
  if (!response.body || !response.headers.get("content-type")?.startsWith("text/event-stream")) {
    throw failure("interrupted");
  }
  return readReply(response.body, update);
}

// The service emits one JSON data line per SSE frame. Network reads can split even a single character.
export async function readReply(stream: ReadableStream<Uint8Array>, update: (reply: Reply) => void) {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  const reply: Reply = {text: ""};
  let pending = "";
  try {
    for (;;) {
      const {value, done} = await reader.read();
      if (done) throw failure("interrupted");
      pending += decoder.decode(value, {stream: true});
      const frames = pending.split(/\r?\n\r?\n/);
      pending = frames.pop() ?? "";
      for (const frame of frames) {
        const name = /^event: *(\S+)/m.exec(frame)?.[1];
        const raw = /^data: *(.+)$/m.exec(frame)?.[1];
        if (!name || !raw || name === "start") continue;
        const data = JSON.parse(raw);
        if (name === "error") throw failure(data.code);
        if (name === "done") return reply;
        if (name === "search") reply.searching = true;
        else if (reply.searching) reply.searching = false;
        if (name === "citations" && typeof data.text === "string" && Array.isArray(data.urls)) {
          reply.text = data.text;
          const urls = data.urls.filter((url: unknown) => {
            if (typeof url !== "string" || !/^https?:\/\//i.test(url) || !URL.canParse(url)) return false;
            const source = new URL(url);
            return !source.username && !source.password;
          });
          reply.sources = [...new Set([...(reply.sources ?? []), ...urls])];
        }
        if (name === "delta" && typeof data.text === "string") reply.text += data.text;
        if (name === "editor_tools" && Array.isArray(data.steps) && data.steps.length && data.steps.length <= 8 &&
          data.steps.every((s: EditorStep) => s && typeof s.tool === "string" && s.args && typeof s.args === "object")) {
          reply.steps = data.steps;
        }
        if (name === "proposal") {reply.proposal = data.changes; reply.layout = data.layout;}
        if (name === "parts" && Array.isArray(data.parts)) {
          reply.results = {exact: data.exact === true, parts: data.parts.slice(0, 8).filter(
            (part: Results["parts"][number]) => typeof part?.id === "string" && typeof part.name === "string")};
        }
        if (name === "usage" && Number.isSafeInteger(data.costNano) && data.costNano >= 0 &&
          Number.isSafeInteger(data.heldNano) && data.heldNano >= 0) {
          reply.usage = {costNano: data.costNano, heldNano: data.heldNano};
          if (data.webSearchSkipped === true) reply.usage.webSearchSkipped = true;
        }
        update({...reply});
      }
    }
  } finally {
    await reader.cancel().catch(() => undefined);
  }
}
