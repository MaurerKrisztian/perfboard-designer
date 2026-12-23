import {BuildPostsEnv, Later, sitePage} from "./env";

// Tells the maintainers something is waiting for them, in a channel of theirs (docs/build-posts.md): a Discord or
// Slack webhook, whose address is a secret. Never holds up or fails what it tells of.

export const moderationUrl = (env: BuildPostsEnv) => sitePage(env, "moderate/");

export function tellMaintainers(env: BuildPostsEnv, later: Later, text: string): void {
  const hook = env.BUILDS_WEBHOOK_URL?.trim();
  if (hook) later(send(hook, text).catch(err => console.error(err)));
}

async function send(hook: string, text: string): Promise<void> {
  // Text people wrote: it may mention nobody, and Discord shows no picture of its links.
  const body = new URL(hook).hostname.endsWith("slack.com")
    ? {text: text.replace(/[<>&]/g, " ")}
    : {content: text.slice(0, 1900), allowed_mentions: {parse: []}, flags: 4};
  const response = await fetch(hook, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)});
  if (!response.ok) console.error(`The builds webhook answered ${response.status}.`);
}
