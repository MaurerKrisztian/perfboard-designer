import {base64UrlToBytes} from "./google-id-token";

// The signed-in session: once Google's token checks out, the Worker hands the browser its own
// token in an HttpOnly cookie, signed with SESSION_SECRET (HMAC-SHA-256), so a request proves who
// it's from without Google being asked again. It holds only the account's id and email, and when it
// was made: an account can end every session made before a time (signing out everywhere, a ban,
// deleting the account), which its AccountHolder checks.

export const SESSION_COOKIE = "pd_session";
export const SESSION_DAYS = 30;

export interface Session {
  sub: string;
  email: string;
  // When it was made and when it runs out, in seconds since the epoch.
  iat: number;
  exp: number;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const hmacKey = (secret: string) => crypto.subtle.importKey(
  "raw", new TextEncoder().encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign", "verify"],
);

export async function makeSessionToken(secret: string, who: {sub: string; email: string}): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const session: Session = {sub: who.sub, email: who.email, iat: now, exp: now + SESSION_DAYS * 24 * 3600};
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(session)));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret), new TextEncoder().encode(payload)));
  return `${payload}.${bytesToBase64Url(signature)}`;
}

// The session a token stands for, if it's signed with `secret` and hasn't run out.
export async function readSessionToken(secret: string, token: string): Promise<Session | undefined> {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined || token.length > 2000) return undefined;
  try {
    const valid = await crypto.subtle.verify("HMAC", await hmacKey(secret), base64UrlToBytes(signature), new TextEncoder().encode(payload));
    if (!valid) return undefined;
    const session = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as Session;
    if (typeof session.sub !== "string" || typeof session.email !== "string" || typeof session.iat !== "number" || typeof session.exp !== "number") return undefined;
    return session.exp > Date.now() / 1000 ? session : undefined;
  } catch {
    return undefined;
  }
}

export function sessionCookieFrom(request: Request): string | undefined {
  for (const part of (request.headers.get("Cookie") ?? "").split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === SESSION_COOKIE) return value.join("=");
  }
  return undefined;
}

// The Set-Cookie header that keeps `token`, or with none clears it. Secure but on plain http, which
// is only ever a local Worker (wrangler dev).
export function sessionCookie(request: Request, token: string | undefined): string {
  const secure = new URL(request.url).protocol === "https:" ? "; Secure" : "";
  const age = token ? SESSION_DAYS * 24 * 3600 : 0;
  return `${SESSION_COOKIE}=${token ?? ""}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${secure}`;
}
