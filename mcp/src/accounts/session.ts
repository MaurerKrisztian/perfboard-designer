import {base64UrlToBytes} from "./google-id-token";

// The signed-in session: once Google's token checks out, the Worker hands the browser its own
// token in an HttpOnly cookie, signed with SESSION_SECRET (HMAC-SHA-256), so a request proves who
// it's from without Google being asked again. It holds only the account's id and email, and when it
// was made: an account can end every session made before a time (signing out everywhere, a ban,
// deleting the account), which its AccountHolder checks.
//
// A second cookie says who's signed in to Perfboard Designer's services on other subdomains
// (SHARED_COOKIE_DOMAIN), which the first never reaches. Every host of the domain receives it, so its
// token is good for nothing but GET /account/identity and their own reactions and comments on the builds site
// (siteVisitor()): it can't open or change the account.

export const SESSION_COOKIE = "pd_session";
export const IDENTITY_COOKIE = "pd_identity";
export const SESSION_DAYS = 30;

export interface Session {
  sub: string;
  email: string;
  // When it was made and when it runs out, in seconds since the epoch.
  iat: number;
  exp: number;
  // What its token is limited to; everything the account can do when unset.
  use?: "identity";
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export const hmacKey = (secret: string) => crypto.subtle.importKey(
  "raw", new TextEncoder().encode(secret), {name: "HMAC", hash: "SHA-256"}, false, ["sign", "verify"],
);

export function newSession(who: {sub: string; email: string}): Session {
  const now = Math.floor(Date.now() / 1000);
  return {sub: who.sub, email: who.email, iat: now, exp: now + SESSION_DAYS * 24 * 3600};
}

export const makeSessionToken = (secret: string, who: {sub: string; email: string}) => signSession(secret, newSession(who));

// The identity token of a session: the same one each time, and over when the session is.
export const makeIdentityToken = (secret: string, session: Session) => signSession(secret, {...session, use: "identity"});

export async function signSession(secret: string, session: Session): Promise<string> {
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(session)));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret), new TextEncoder().encode(payload)));
  return `${payload}.${bytesToBase64Url(signature)}`;
}

// The session a token stands for, if it's signed with `secret`, made for this `use` and hasn't run out.
export async function readSessionToken(secret: string, token: string, use?: Session["use"]): Promise<Session | undefined> {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined || token.length > 2000) return undefined;
  try {
    const valid = await crypto.subtle.verify("HMAC", await hmacKey(secret), base64UrlToBytes(signature), new TextEncoder().encode(payload));
    if (!valid) return undefined;
    const session = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as Session;
    if (typeof session.sub !== "string" || typeof session.email !== "string" || typeof session.iat !== "number" || typeof session.exp !== "number") return undefined;
    if (session.use !== use) return undefined;
    return session.exp > Date.now() / 1000 ? session : undefined;
  } catch {
    return undefined;
  }
}

export const sessionCookieFrom = (request: Request) => cookieFrom(request, SESSION_COOKIE);
export const identityCookieFrom = (request: Request) => cookieFrom(request, IDENTITY_COOKIE);

function cookieFrom(request: Request, cookie: string): string | undefined {
  for (const part of (request.headers.get("Cookie") ?? "").split(";")) {
    const [name, ...value] = part.trim().split("=");
    if (name === cookie) return value.join("=");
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

// The same for the identity cookie, for all of `domain`. Undefined where there's none to set: no
// domain given, or a server that isn't on it (a local Worker, a copy's own address).
export function identityCookie(request: Request, domain: string | undefined, token?: string, session?: Session): string | undefined {
  const {hostname, protocol} = new URL(request.url);
  const shared = domain?.trim().toLowerCase();
  if (!shared || protocol !== "https:" || !(hostname === shared || hostname.endsWith("." + shared))) return undefined;
  const age = token && session ? Math.max(0, session.exp - Math.floor(Date.now() / 1000)) : 0;
  return `${IDENTITY_COOKIE}=${token ?? ""}; Domain=${shared}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}; Secure`;
}
