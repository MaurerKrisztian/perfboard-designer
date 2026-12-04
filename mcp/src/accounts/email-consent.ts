import {bytesToBase64Url, hmacKey} from "./session";

// Whether an account agreed to be emailed (docs/accounts.md): one box in the editor covers news
// (new features, tips and articles) and deals on parts, and an email's unsubscribe page can stop
// the deals alone. Never assumed: an account that was never asked has no consent at all, and one
// that said no has a record saying so, so it isn't asked again. Each record keeps when it was given,
// from where, and which wording the person saw (the editor's EMAIL_CONSENT.version), which is the
// proof consent law asks for. Service emails about the account or the site itself need none of it.

export type ConsentSource = "account" | "prompt" | "unsubscribe";

export interface EmailConsent {
  // New features, tips and articles.
  news: boolean;
  // Deals on parts: discounts from electronics shops, some of which pay a commission.
  deals: boolean;
  // When it was last changed, in ms since the epoch.
  at: number;
  // The version of the wording the person agreed to, or turned down.
  wording: string;
  source: ConsentSource;
}

export const WORDING = /^[a-z0-9-]{1,32}$/;
const SUB = /^[A-Za-z0-9_-]{1,100}$/;
const TOKEN = /^[A-Za-z0-9_-]{32}$/;

// An unsubscribe link's token: the account's id signed with SESSION_SECRET, so the link works
// without signing in and can't be made for anyone else. It never runs out.
export async function unsubscribeToken(secret: string, sub: string): Promise<string> {
  const signature = await crypto.subtle.sign("HMAC", await hmacKey(secret), new TextEncoder().encode(`unsubscribe:${sub}`));
  return bytesToBase64Url(new Uint8Array(signature)).slice(0, 32);
}

export const unsubscribeUrl = (base: string, sub: string, token: string) =>
  `${base}/unsubscribe?u=${encodeURIComponent(sub)}&t=${token}`;

// The account a link names, if its token is right.
export async function unsubscribeSub(secret: string, url: URL): Promise<string | undefined> {
  const sub = url.searchParams.get("u") ?? "";
  const token = url.searchParams.get("t") ?? "";
  if (!SUB.test(sub) || !TOKEN.test(token)) return undefined;
  const expected = await unsubscribeToken(secret, sub);
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= expected.charCodeAt(i) ^ token.charCodeAt(i);
  return difference === 0 ? sub : undefined;
}

// What the unsubscribe page can do to an account's consent.
export type UnsubscribeAction = "all" | "deals";

export interface UnsubscribeState {
  news: boolean;
  deals: boolean;
}

// The unsubscribe page, self-contained, with nothing from the account on it but which emails are on.
// Changing anything takes a POST: mail scanners open (GET) every link in an email.
export function unsubscribePage(state: UnsubscribeState | "gone" | "bad-link", action: string, editorUrl: string, done?: UnsubscribeAction): Response {
  let body: string;
  if (state === "bad-link") {
    body = `<h1>This link isn't right</h1><p>Copy the whole unsubscribe link from the email, or turn emails off in your account in <a href="${editorUrl}">Perfboard Designer</a>.</p>`;
  } else if (state === "gone") {
    body = "<h1>Nothing to unsubscribe from</h1><p>There's no account for this link any more, so no emails are sent to it.</p>";
  } else if (!state.news && !state.deals) {
    body = `<h1>${done ? "You're unsubscribed" : "You're not subscribed"}</h1><p>Perfboard Designer won't email you news, tips or deals. Emails about your account itself, if any are ever needed, still come.</p>
      <p>Changed your mind? Tick the emails box in your account in <a href="${editorUrl}">Perfboard Designer</a>.</p>`;
  } else {
    const now = state.deals ? "news, tips and articles, and deals on parts" : "news, tips and articles, without deals on parts";
    body = `<h1>${done === "deals" ? "No more deals" : "Perfboard Designer emails"}</h1>
      <p>You get ${now}.</p>
      <form method="post" action="${action}">
        ${state.deals ? '<button name="action" value="deals">Stop deals only</button>' : ""}
        <button name="action" value="all" class="primary">Unsubscribe from all</button>
      </form>`;
  }
  const status = state === "bad-link" ? 400 : 200;
  return new Response(`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Unsubscribe · Perfboard Designer</title>
<style>
  /* The editor's colours (src/style.css's tokens), written out: this page reads nothing of the site's. */
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b1411; color: #edf2ec; font: 16px/1.5 system-ui, sans-serif; }
  main { max-width: 30rem; margin: 2rem; padding: 2rem; border: 1px solid #2c4038; border-radius: 10px; background: #101b17; }
  h1 { margin: 0 0 0.75rem; font-size: 1.4rem; }
  p { color: #a5b4ab; }
  a { color: #eaa96a; }
  form { display: flex; flex-wrap: wrap; gap: 0.6rem; margin-top: 1.25rem; }
  button { padding: 0.55rem 1rem; border: 1px solid #2c4038; border-radius: 6px; background: #16241f; color: #edf2ec; font: inherit; cursor: pointer; }
  button:hover { background: #1e3029; }
  button.primary { border-color: #d08c4c; background: #d08c4c; color: #1f1206; font-weight: 600; }
</style>
</head>
<body><main>${body}</main></body>
</html>`, {status, headers: {"Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex"}});
}
