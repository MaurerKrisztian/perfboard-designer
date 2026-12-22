import {ProjectFile} from "../../project-file/project-file";
import {STORAGE_URL} from "../project/project-storage";
import type {AccountUser} from "../../state/AccountState";

export type {AccountUser};

// The account HTTP API on Perfboard Designer's project storage (docs/accounts.md). The editor knows
// only this API, never the server behind it. Every call carries the session cookie the storage set
// at sign-in, which this page can't read.

// The OAuth client id this editor was built with (vite.config.ts), "" or "off" for none.
const configured = __PERFBOARD_GOOGLE_CLIENT_ID__.trim();
const CLIENT_ID = configured === "off" ? "" : configured;

// Whether this editor offers accounts at all: only with a client id and the project storage on.
export const ACCOUNTS = !!CLIENT_ID && STORAGE_URL !== undefined;
export const GOOGLE_CLIENT_ID = CLIENT_ID;

export interface LiveAddresses {
  file: string;
  svg: string;
  png: string;
}

export interface RemoteProject {
  id: string;
  name: string;
  revision: number;
  updatedAt: number;
  shareKey?: string;
  live?: LiveAddresses;
}

export interface UserEntry {
  sub: string;
  email: string;
  name?: string;
  createdAt: number;
  lastSeenAt: number;
  projects: number;
  bytes: number;
  banned: boolean;
  emails?: {news: boolean; deals: boolean; at: number};
}

export interface UserList {
  users: UserEntry[];
  total: number;
  matching: number;
  banned: number;
  // Who gets emails, banned accounts left out.
  subscribed: number;
}

// Someone who agreed to be emailed, with the link that unsubscribes them, for each email sent.
export interface Subscriber {
  sub: string;
  email: string;
  name?: string;
  news: boolean;
  deals: boolean;
  at: number;
  wording: string;
  unsubscribe: string;
}

// The account said no: not signed in (or signed out everywhere), or banned.
export class SignedOutError extends Error {
  constructor(message: string, readonly reason: "signed-out" | "banned") {
    super(message);
  }
}

// Any other failure, with the server's own words when it gave some.
export class AccountError extends Error {
  constructor(message: string, readonly status: number, readonly body?: Record<string, unknown>) {
    super(message);
  }
}

const HOST = STORAGE_URL ? new URL(STORAGE_URL).host : "";

async function call<T>(method: string, path: string, body?: unknown): Promise<T> {
  if (!STORAGE_URL) throw new AccountError("Accounts are turned off in this copy of Perfboard Designer.", 0);
  let response: Response;
  try {
    response = await fetch(`${STORAGE_URL}${path}`, {
      method,
      credentials: "include",
      headers: body === undefined ? undefined : {"Content-Type": "application/json"},
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new AccountError(`${HOST} couldn't be reached.`, 0);
  }
  let answer: Record<string, unknown> = {};
  try {
    answer = await response.json() as Record<string, unknown>;
  } catch {
    // Not JSON: the status says enough.
  }
  const message = typeof answer.error === "string" ? answer.error : `${HOST} answered with error ${response.status}.`;
  if (response.status === 401) throw new SignedOutError(message, answer.reason === "banned" ? "banned" : "signed-out");
  if (!response.ok) throw new AccountError(message, response.status, answer);
  return answer as T;
}

export const signInWithCredential = (credential: string) => call<{user: AccountUser}>("POST", "/account/sign-in", {credential}).then(a => a.user);
export const fetchAccount = () => call<{user: AccountUser}>("GET", "/account").then(a => a.user);
export const signOutOnServer = (everywhere: boolean) => call<unknown>("POST", "/account/sign-out", {everywhere});
export const deleteAccountOnServer = () => call<unknown>("DELETE", "/account");
export const setEmailsOnServer = (choice: {news: boolean; deals: boolean; wording: string; source: "account" | "prompt"}) =>
  call<{emails: NonNullable<AccountUser["emails"]>}>("PUT", "/account/emails", choice).then(a => a.emails);

export const storeSnapshot = (project: ProjectFile, wanted: {id?: string; name?: string}) =>
  call<{id: string}>("POST", "/projects", {project, ...wanted}).then(a => a.id);

export interface OwnedSnapshot {
  id: string;
  name?: string;
  storedAt: number;
}

export const fetchSnapshots = (cursor?: string) =>
  call<{projects: OwnedSnapshot[]; nextCursor: string | null}>("GET",
    "/account/snapshots" + (cursor ? "?cursor=" + encodeURIComponent(cursor) : ""));
export const deleteSnapshotOnServer = (id: string) => call<unknown>("DELETE", "/account/snapshots/" + encodeURIComponent(id));

// The account's projects, and how many it may hold (`limit`: absent from servers before it was said).
export const listRemoteProjects = () => call<{projects: RemoteProject[]; limit?: number}>("GET", "/account/projects").then(a => ({
  projects: a.projects,
  limit: typeof a.limit === "number" && a.limit > 0 ? a.limit : undefined,
}));
export const fetchRemoteProject = (id: string) => call<RemoteProject & {project: ProjectFile}>("GET", `/account/projects/${id}`);
export const deleteRemoteProject = (id: string) => call<unknown>("DELETE", `/account/projects/${id}`);
export const shareRemoteProject = (id: string, shared: boolean) =>
  call<{shared: boolean; shareKey?: string; live?: LiveAddresses}>("POST", `/account/projects/${id}/share`, {shared});

// Why the account wouldn't take a project (a 413 from saving one): it holds as many projects as it
// may, it's out of space, or the project is too big. "other" for a server that didn't say.
export type RefusedReason = "project-limit" | "storage-full" | "too-big" | "other";

export function refusedReason(err: AccountError): RefusedReason {
  const reason = err.body?.reason;
  return reason === "project-limit" || reason === "storage-full" || reason === "too-big" ? reason : "other";
}

// Saves a project over `baseRevision`. Resolves with its new revision, or with what the account
// holds now when it was saved meanwhile from elsewhere. A project the account won't take throws an
// AccountError with status 413 (refusedReason() says why).
export async function putRemoteProject(id: string, name: string, project: unknown, baseRevision: number): Promise<{revision: number} | {conflict: RemoteProject}> {
  try {
    return await call<{revision: number}>("PUT", `/account/projects/${id}`, {name, project, baseRevision});
  } catch (err) {
    if (err instanceof AccountError && err.status === 409 && err.body?.current) return {conflict: err.body.current as RemoteProject};
    throw err;
  }
}

// A count per week (UTC, the Monday it starts), oldest first; weeks without any are left out.
export interface WeekCount {
  week: string;
  count: number;
}

// Counts for the site's maintainers (`/admin/stats`): nothing about anyone in particular.
export interface SiteStats {
  users: {total: number; banned: number; new7: number; new30: number; active7: number; active30: number};
  projects: {total: number; bytes: number; shared: number};
  signupsByWeek: WeekCount[];
  // The totals at the end of each day (UTC) they changed, oldest first.
  daily: {day: string; users: number; projects: number; bytes: number; shared: number}[];
  shortLinks: {total: number; byWeek: WeekCount[]};
}

export const fetchStats = () => call<SiteStats>("GET", "/admin/stats");

export const listUsers = (query: string, offset: number) =>
  call<UserList>("GET", `/admin/users?q=${encodeURIComponent(query)}&offset=${offset}`);
export const listSubscribers = () => call<{subscribers: Subscriber[]}>("GET", "/admin/subscribers").then(a => a.subscribers);
export const setUserBanned = (sub: string, banned: boolean) =>
  call<{sub: string; banned: boolean}>("POST", `/admin/users/${encodeURIComponent(sub)}`, {banned});
