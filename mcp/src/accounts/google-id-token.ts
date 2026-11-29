// Checks a Google ID token: the signed JWT that Sign in with Google (Google Identity Services)
// hands the editor's page when someone signs in. The Worker trusts nothing in it until its
// signature checks out against Google's published keys and it was made for this site's client id.
// Only WebCrypto, which Workers have, so no SDK.

const GOOGLE_CERTS_URL = "https://www.googleapis.com/oauth2/v3/certs";
const ISSUERS = new Set(["accounts.google.com", "https://accounts.google.com"]);
// Clocks drift: a token a little early or late still counts.
const LEEWAY_S = 300;
// Unknown key ids make the keys be fetched again, but at most this often.
const REFETCH_AFTER_MS = 60_000;

export interface GoogleIdentity {
  // Google's id for the account: it never changes, unlike the email.
  sub: string;
  email: string;
  name?: string;
  picture?: string;
}

interface Keys {
  byKid: Map<string, CryptoKey>;
  expiresAt: number;
  fetchedAt: number;
}

let keys: Keys | undefined;

async function fetchKeys(): Promise<Keys> {
  const response = await fetch(GOOGLE_CERTS_URL);
  if (!response.ok) throw new Error(`Google's keys couldn't be fetched (error ${response.status}).`);
  const {keys: jwks} = await response.json() as {keys: (JsonWebKey & {kid: string})[]};
  const byKid = new Map<string, CryptoKey>();
  for (const jwk of jwks) {
    if (jwk.kty !== "RSA" || typeof jwk.kid !== "string") continue;
    byKid.set(jwk.kid, await crypto.subtle.importKey("jwk", jwk, {name: "RSASSA-PKCS1-v1_5", hash: "SHA-256"}, false, ["verify"]));
  }
  const maxAge = Number(/max-age=(\d+)/.exec(response.headers.get("Cache-Control") ?? "")?.[1] ?? 3600);
  return {byKid, expiresAt: Date.now() + maxAge * 1000, fetchedAt: Date.now()};
}

async function googleKey(kid: string): Promise<CryptoKey | undefined> {
  const now = Date.now();
  if (!keys || keys.expiresAt < now || (!keys.byKid.has(kid) && now - keys.fetchedAt > REFETCH_AFTER_MS)) keys = await fetchKeys();
  return keys.byKid.get(kid);
}

export function base64UrlToBytes(text: string): Uint8Array<ArrayBuffer> {
  const base64 = text.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "=")), c => c.charCodeAt(0));
}

const decodeJson = (part: string): unknown => JSON.parse(new TextDecoder().decode(base64UrlToBytes(part)));

// The account a token stands for, if it's a valid, current Google ID token for `clientId` with a
// verified email; undefined for anything else.
export async function verifyGoogleIdToken(token: string, clientId: string): Promise<GoogleIdentity | undefined> {
  const parts = token.split(".");
  if (parts.length !== 3 || token.length > 8000) return undefined;
  let header: {alg?: unknown; kid?: unknown};
  let claims: Record<string, unknown>;
  try {
    header = decodeJson(parts[0]) as typeof header;
    claims = decodeJson(parts[1]) as typeof claims;
  } catch {
    return undefined;
  }
  if (header.alg !== "RS256" || typeof header.kid !== "string") return undefined;
  const key = await googleKey(header.kid);
  if (!key) return undefined;
  const signed = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);
  let signature: Uint8Array<ArrayBuffer>;
  try {
    signature = base64UrlToBytes(parts[2]);
  } catch {
    return undefined;
  }
  if (!await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, signature, signed)) return undefined;

  const now = Date.now() / 1000;
  const {iss, aud, exp, iat, sub, email, email_verified: verified, name, picture} = claims;
  if (typeof iss !== "string" || !ISSUERS.has(iss) || aud !== clientId) return undefined;
  if (typeof exp !== "number" || exp < now - LEEWAY_S || (typeof iat === "number" && iat > now + LEEWAY_S)) return undefined;
  if (typeof sub !== "string" || !sub || typeof email !== "string" || (verified !== true && verified !== "true")) return undefined;
  return {
    sub,
    email: email.toLowerCase(),
    ...(typeof name === "string" && name ? {name: name.slice(0, 200)} : {}),
    ...(typeof picture === "string" && picture.startsWith("https://") ? {picture: picture.slice(0, 1000)} : {}),
  };
}
