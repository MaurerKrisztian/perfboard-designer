import {DurableObject, DurableObjectNamespace, DurableObjectState} from "cloudflare:workers";
import type {GoogleIdentity} from "./google-id-token";
import type {UserIndex} from "./user-index";
import {liveLink, LiveLinkEnv, newLiveKey} from "./live-links";
import type {ConsentSource, EmailConsent, UnsubscribeAction} from "./email-consent";

// One signed-in user's account, a Durable Object named by their Google id (`sub`): who they are,
// their projects (each a project file with a name and a revision that goes up with every save, so
// two devices saving over each other is noticed), which of them are shared, and whether the account
// is banned, and whether it agreed to be emailed (email-consent.ts). Every call but a shared project's reading takes the session's `iat`, so a session made
// before the account ended its sessions (or was banned) gets nowhere.

// Beyond anyone's real use (in December 2026 the most in one account was 115, the next 79, most
// under 10), so it only stops an account being filled without end: a busy board is under 100 kB.
// Only a new project is refused, so an account holding more than this keeps them all.
export const MAX_ACCOUNT_PROJECTS = 150;
export const MAX_ACCOUNT_BYTES = 50_000_000;
// How often the users list (UserIndex) hears how much an account holds and when it was last used,
// besides when it signs in, gains or loses a project, or shares one or stops.
const REPORT_EVERY_MS = 60 * 60 * 1000;

export interface AccountProfile extends GoogleIdentity {
  createdAt: number;
}

// The profile as the account's owner sees it: with their email choice, absent until they've made one.
export type AccountView = AccountProfile & {emails?: EmailConsent};

// How many changes to the email choice the account keeps, newest last: the record of who agreed when.
const CONSENT_LOG_SIZE = 100;

export interface AccountProjectMeta {
  id: string;
  name: string;
  // Goes up by one with every save; 1 for the first.
  revision: number;
  updatedAt: number;
  // The key of its live link while it's shared; absent when it's private.
  shareKey?: string;
}

export type PutOutcome =
  | {kind: "saved"; revision: number}
  // Saved meanwhile from somewhere else: `current` is what the account holds now.
  | {kind: "conflict"; current: AccountProjectMeta}
  | {kind: "full"; reason: FullReason; message: string};

// Why a project wasn't saved though nothing was wrong with it: the account holds as many projects
// as it may (only a new one is refused), or it's out of space. The editor keeps it in the browser.
export type FullReason = "project-limit" | "storage-full";

// Why a session gets nowhere: the account was banned, or its sessions were ended after it was made.
// Thrown inside the Durable Object, it reaches the Worker as a plain Error with the same message
// (RPC keeps only that), so it's told apart by its message: refusalOf().
export type RefusalReason = "banned" | "signed-out";
const REFUSED = "account-refused:";

export class AccountRefusal extends Error {
  constructor(reason: RefusalReason) {
    super(REFUSED + reason);
  }
}

export function refusalOf(err: unknown): RefusalReason | undefined {
  const reason = err instanceof Error && err.message.startsWith(REFUSED) ? err.message.slice(REFUSED.length) : undefined;
  return reason === "banned" || reason === "signed-out" ? reason : undefined;
}

interface ProjectRow {
  id: string;
  name: string;
  revision: number;
  updatedAt: number;
  shareKey: string | null;
}

interface Env extends LiveLinkEnv {
  USER_INDEX: DurableObjectNamespace<UserIndex>;
}

export const userIndex = (env: Env) => env.USER_INDEX.get(env.USER_INDEX.idFromName("users"));

const toMeta = ({id, name, revision, updatedAt, shareKey}: ProjectRow): AccountProjectMeta =>
  ({id, name, revision, updatedAt, ...(shareKey ? {shareKey} : {})});

export class AccountHolder extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.ensureProjectsTable();
  }

  private ensureProjectsTable() {
    this.ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, file TEXT NOT NULL, revision INTEGER NOT NULL,
        updatedAt INTEGER NOT NULL, shareKey TEXT UNIQUE
      );
    `);
  }

  private async allow(iat: number): Promise<void> {
    if (await this.ctx.storage.get<boolean>("banned")) throw new AccountRefusal("banned");
    const endedAt = await this.ctx.storage.get<number>("sessionsEndedAt") ?? 0;
    if (iat < endedAt) throw new AccountRefusal("signed-out");
  }

  // At sign-in, with who Google says they are. Refuses a banned account.
  async signIn(identity: GoogleIdentity): Promise<AccountView> {
    if (await this.ctx.storage.get<boolean>("banned")) throw new AccountRefusal("banned");
    const held = await this.ctx.storage.get<AccountProfile>("profile");
    const profile: AccountProfile = {...identity, createdAt: held?.createdAt ?? Date.now()};
    await this.ctx.storage.put("profile", profile);
    await userIndex(this.env).signedIn(profile, Date.now());
    await this.report(true);
    return this.withEmails(profile);
  }

  async profile(iat: number): Promise<AccountView | undefined> {
    await this.allow(iat);
    await this.report();
    const profile = await this.ctx.storage.get<AccountProfile>("profile");
    return profile && this.withEmails(profile);
  }

  // Private to this account lifetime. Deleting the account discards the association,
  // even if the same Google identity creates a new account later.
  async snapshotOwner(iat: number): Promise<string> {
    await this.allow(iat);
    if (!await this.ctx.storage.get("profile")) throw new AccountRefusal("signed-out");
    const existing = await this.ctx.storage.get<string>("snapshotOwner");
    if (existing) return existing;
    const owner = crypto.randomUUID();
    await this.ctx.storage.put("snapshotOwner", owner);
    return owner;
  }

  private async withEmails(profile: AccountProfile): Promise<AccountView> {
    const emails = await this.ctx.storage.get<EmailConsent>("emailConsent");
    return emails ? {...profile, emails} : profile;
  }

  // The owner's choice, from the editor: news and deals together, as one box asks for them.
  async setEmails(iat: number, choice: {news: boolean; deals: boolean; wording: string; source: ConsentSource}): Promise<EmailConsent> {
    await this.allow(iat);
    return this.recordEmails({...choice, at: Date.now()});
  }

  // From an email's unsubscribe link, which needs no session and works on a banned account too.
  // Nothing for an account that's gone (deleting it must not bring it back).
  async unsubscribe(action: UnsubscribeAction | undefined): Promise<EmailConsent | "gone"> {
    if (!await this.ctx.storage.get<AccountProfile>("profile")) return "gone";
    const held = await this.ctx.storage.get<EmailConsent>("emailConsent");
    if (!action) return held ?? {news: false, deals: false, at: 0, wording: "", source: "unsubscribe"};
    const news = action === "deals" && (held?.news ?? false);
    return this.recordEmails({news, deals: false, at: Date.now(), wording: held?.wording ?? "", source: "unsubscribe"});
  }

  private async recordEmails(consent: EmailConsent): Promise<EmailConsent> {
    const log = await this.ctx.storage.get<EmailConsent[]>("emailConsentLog") ?? [];
    await this.ctx.storage.put("emailConsent", consent);
    await this.ctx.storage.put("emailConsentLog", [...log, consent].slice(-CONSENT_LOG_SIZE));
    const sub = (await this.ctx.storage.get<AccountProfile>("profile"))?.sub;
    if (sub) await userIndex(this.env).setEmails(sub, consent);
    return consent;
  }

  async list(iat: number): Promise<AccountProjectMeta[]> {
    await this.allow(iat);
    await this.report();
    return this.ctx.storage.sql.exec<ProjectRow>("SELECT id, name, revision, updatedAt, shareKey FROM projects ORDER BY updatedAt DESC").toArray().map(toMeta);
  }

  async get(iat: number, id: string): Promise<{meta: AccountProjectMeta; file: string} | undefined> {
    await this.allow(iat);
    const row = this.ctx.storage.sql.exec<ProjectRow & {file: string}>("SELECT * FROM projects WHERE id = ?", id).toArray()[0];
    return row && {meta: toMeta(row), file: row.file};
  }

  // Saves a project over the revision the device last had (`baseRevision`, 0 for one it never had
  // from here). A project the account doesn't hold (new, or deleted on another device) is saved
  // whatever the base.
  async put(iat: number, id: string, name: string, file: string, baseRevision: number): Promise<PutOutcome> {
    await this.allow(iat);
    const held = this.ctx.storage.sql.exec<ProjectRow & {size: number}>(
      "SELECT id, name, revision, updatedAt, shareKey, length(file) AS size FROM projects WHERE id = ?", id,
    ).toArray()[0];
    if (held && held.revision !== baseRevision) return {kind: "conflict", current: toMeta(held)};
    const {count, bytes} = this.usage();
    if (!held && count >= MAX_ACCOUNT_PROJECTS) {
      return {kind: "full", reason: "project-limit", message: `An account holds up to ${MAX_ACCOUNT_PROJECTS} projects. Delete one first.`};
    }
    if (bytes - (held?.size ?? 0) + file.length > MAX_ACCOUNT_BYTES) {
      return {kind: "full", reason: "storage-full", message: "This account is full. Delete some projects first."};
    }
    const revision = (held?.revision ?? 0) + 1;
    this.ctx.storage.sql.exec(
      `INSERT INTO projects (id, name, file, revision, updatedAt) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, file = excluded.file, revision = excluded.revision, updatedAt = excluded.updatedAt`,
      id, name, file, revision, Date.now(),
    );
    // A new project changes the count the users list shows; a save of one it has waits for the hour.
    if (!held) await this.report(true);
    return {kind: "saved", revision};
  }

  async remove(iat: number, id: string): Promise<void> {
    await this.allow(iat);
    await this.forgetLiveLinks("WHERE id = ?", id);
    this.ctx.storage.sql.exec("DELETE FROM projects WHERE id = ?", id);
    await this.report(true);
  }

  // Shares a project (a new live-link key each time it's shared again, so unsharing and sharing
  // again cuts off whoever had the old link) or makes it private. The key, or undefined.
  async share(iat: number, id: string, shared: boolean): Promise<string | undefined | null> {
    await this.allow(iat);
    const row = this.ctx.storage.sql.exec<ProjectRow>("SELECT id, name, revision, updatedAt, shareKey FROM projects WHERE id = ?", id).toArray()[0];
    if (!row) return null;
    if (!shared) {
      await this.forgetLiveLinks("WHERE id = ?", id);
      this.ctx.storage.sql.exec("UPDATE projects SET shareKey = NULL WHERE id = ?", id);
      await this.report(true);
      return undefined;
    }
    if (row.shareKey) return row.shareKey;
    const sub = (await this.ctx.storage.get<AccountProfile>("profile"))?.sub;
    if (!sub) return null;
    const key = newLiveKey();
    // The key finds this account before the project is shared under it.
    await liveLink(this.env, key).set(sub);
    this.ctx.storage.sql.exec("UPDATE projects SET shareKey = ? WHERE id = ?", key, id);
    await this.report(true);
    return key;
  }

  // Takes the live links of the projects `where` picks off the keys' list.
  private async forgetLiveLinks(where: string, ...bindings: string[]): Promise<void> {
    const keys = this.ctx.storage.sql.exec<{shareKey: string}>(`SELECT shareKey FROM projects ${where} ${where ? "AND" : "WHERE"} shareKey IS NOT NULL`, ...bindings).toArray();
    await Promise.all(keys.map(({shareKey}) => liveLink(this.env, shareKey).clear()));
  }

  // A shared project's file and name, for anyone with its live link: nothing once it's private,
  // deleted or its account banned.
  async shared(shareKey: string): Promise<{name: string; file: string} | undefined> {
    if (await this.ctx.storage.get<boolean>("banned")) return undefined;
    return this.ctx.storage.sql.exec<{name: string; file: string}>("SELECT name, file FROM projects WHERE shareKey = ?", shareKey).toArray()[0];
  }

  // Signs out every device: sessions made before now stop working.
  async endSessions(): Promise<void> {
    await this.ctx.storage.put("sessionsEndedAt", Math.floor(Date.now() / 1000) + 1);
  }

  // Deletes the account and everything in it, for good, and takes it off the users list.
  async deleteAccount(iat: number): Promise<void> {
    await this.allow(iat);
    const sub = (await this.ctx.storage.get<AccountProfile>("profile"))?.sub;
    await this.forgetLiveLinks("");
    await this.ctx.storage.deleteAll();
    // deleteAll drops the schema even when this object stays warm for the next sign-in.
    this.ensureProjectsTable();
    // Sessions still out there must not bring it back: it starts again only by signing in.
    await this.endSessions();
    if (sub) await userIndex(this.env).remove(sub);
  }

  // A ban ends its sessions, stops it signing in, and turns off its live links; lifting it lets it
  // sign in again. Its projects are kept either way.
  async setBanned(banned: boolean): Promise<void> {
    if (banned) {
      await this.ctx.storage.put("banned", true);
      await this.endSessions();
    } else {
      await this.ctx.storage.put("banned", false);
    }
  }

  private usage(): {count: number; bytes: number; shared: number} {
    const row = this.ctx.storage.sql.exec<{count: number; bytes: number | null; shared: number | null}>(
      "SELECT count(*) AS count, sum(length(file)) AS bytes, sum(shareKey IS NOT NULL) AS shared FROM projects",
    ).toArray()[0];
    return {count: row?.count ?? 0, bytes: row?.bytes ?? 0, shared: row?.shared ?? 0};
  }

  // Tells the users list how much it holds and that it was used, at most once an hour.
  private async report(now = false): Promise<void> {
    const last = await this.ctx.storage.get<number>("reportedAt") ?? 0;
    if (!now && Date.now() - last < REPORT_EVERY_MS) return;
    const profile = await this.ctx.storage.get<AccountProfile>("profile");
    if (!profile) return;
    const {count, bytes, shared} = this.usage();
    await userIndex(this.env).used(profile.sub, Date.now(), count, bytes, shared);
    await this.ctx.storage.put("reportedAt", Date.now());
  }
}
