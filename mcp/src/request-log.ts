// What the hosted server writes to Workers Logs about a request to /mcp (wrangler.toml's
// observability), beside Cloudflare's own log of it, which gives its path, CPU time and outcome: the
// JSON-RPC methods it holds and, for a tool call, the tool's name. Never anything else from the body:
// arguments hold boards, and a projectId grants write access to its project.

export interface McpRequestSummary {
  // Each message's method, with the tool's name for a tool call ("tools/call autoroute"), "response"
  // for a client's answer, "unreadable" for what isn't JSON-RPC.
  calls: string[];
  // The body's length, in characters: a whole project sent as `project` makes it long.
  bytes: number;
}

// Names are logged only when they look like one, so a client can't put anything else in the log.
const NAME = /^[a-z][a-z0-9_/]{0,63}$/i;

export function summarizeMcpRequest(body: string): McpRequestSummary {
  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return {calls: ["unreadable"], bytes: body.length};
  }
  const calls = (Array.isArray(parsed) ? parsed : [parsed]).map(message => {
    if (!message || typeof message !== "object") return "unreadable";
    const {method, params} = message as {method?: unknown; params?: {name?: unknown}};
    if (method === undefined) return "response";
    if (typeof method !== "string" || !NAME.test(method)) return "unreadable";
    const tool = params?.name;
    return method === "tools/call" && typeof tool === "string" && NAME.test(tool) ? `${method} ${tool}` : method;
  });
  return {calls, bytes: body.length};
}
