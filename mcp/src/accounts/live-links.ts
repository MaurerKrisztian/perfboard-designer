import {DurableObject, DurableObjectNamespace} from "cloudflare:workers";

// Which account a live link's key belongs to: one small Durable Object per key, named by it, so a
// live link can be just its key (`#live=<key>`, /live/<key>.json) without naming the account, and
// opening one never waits on anything shared by every link. The account (account-holder.ts) sets it
// when a project is shared and clears it when it's made private or deleted, or the account is.
// What a key may show is still the account's to say: a stale entry finds nothing there.

export class LiveLinkHolder extends DurableObject {
  async set(sub: string): Promise<void> {
    await this.ctx.storage.put("sub", sub);
  }

  async owner(): Promise<string | undefined> {
    return this.ctx.storage.get<string>("sub");
  }

  async clear(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}

export interface LiveLinkEnv {
  LIVE_LINKS: DurableObjectNamespace<LiveLinkHolder>;
}

export const liveLink = (env: LiveLinkEnv, key: string) => env.LIVE_LINKS.get(env.LIVE_LINKS.idFromName(key));

// A live link's key: 16 characters from 32 that can't be mistaken for each other (no l, o, 0, 1),
// 80 random bits, so links can't be guessed.
const KEY_ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";

export function newLiveKey(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => KEY_ALPHABET[byte & 31]).join("");
}
