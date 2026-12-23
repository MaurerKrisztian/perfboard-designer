import type {BuildPostsEnv} from "./env";
import {sha256} from "./random-id";

// Who's reading, as little of it as it takes to count somebody once. Neither code can be turned back into who it
// stands for, nor does it say what else they did: the post is part of it.

const KEY_LENGTH = 32;

// Whoever reacts: a random key their browser made.
export const reactionKey = async (postId: string, visitor: string) => (await sha256(`${postId} ${visitor}`)).slice(0, KEY_LENGTH);

// Whoever reports: their network, as a browser makes itself a new key too easily for somebody who wants a build gone.
// The server's secret is part of it, since there are few enough addresses to try them all.
export const reportKey = async (postId: string, request: Request, env: BuildPostsEnv) =>
  (await sha256(`${postId} ${networkOf(request)} ${env.SESSION_SECRET ?? ""}`)).slice(0, KEY_LENGTH);

// The network a request came from: its IPv4 address, or the first half of its IPv6 one, as one person has all of the
// rest to pick from.
export function networkOf(request: Request): string {
  const address = request.headers.get("CF-Connecting-IP") ?? "";
  if (!address.includes(":")) return address;
  const [start, end] = address.split("::").map(part => part.split(":").filter(Boolean));
  const groups = end ? [...start, ...Array<string>(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end] : start;
  return groups.slice(0, 4).join(":");
}
