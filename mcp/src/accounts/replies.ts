// How the account routes answer (account-requests.ts, and build posts' beside them): JSON never kept
// by a cache, a failure as {error} in words for the user.

export function json(status: number, body: unknown, headers: Record<string, string> = {}): Response {
  return Response.json(body, {status, headers: {"Cache-Control": "no-store", ...headers}});
}

export const failure = (status: number, error: string, extra: Record<string, unknown> = {}) => json(status, {error, ...extra});

// A request's JSON object, or the answer that refuses it.
export async function readBody(request: Request, limit: number): Promise<Record<string, unknown> | Response> {
  if (Number(request.headers.get("Content-Length")) > limit) return failure(413, "That's too big.");
  const text = await request.text();
  if (text.length > limit) return failure(413, "That's too big.");
  try {
    const body: unknown = JSON.parse(text || "{}");
    return typeof body === "object" && body !== null && !Array.isArray(body) ? body as Record<string, unknown> : failure(400, "Send a JSON object.");
  } catch {
    return failure(400, "That isn't JSON.");
  }
}
