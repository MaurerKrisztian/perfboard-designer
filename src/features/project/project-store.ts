// Projects kept in this browser's localStorage. Each has keys of its own, so tabs working on
// different projects never write the same key:
//   project:<id>        its project file, as Save Project to File would write it
//   project-meta:<id>   {name, updatedAt}
//   project-links:<id>  the short links made for it, newest first (only once there are some)
//   project-sync:<id>   for a project kept in an account too (account/account-sync.ts): which
//                       account, the revision it last had from there, and whether it's changed since
//   project-deleted:<id> a project of an account deleted here, until the account hears of it
//   project-build:<id>  build mode's progress on it (build-mode.ts): whether it's on, the step
//                       showing and what's been ticked off (only once it's been built a bit)
//   project-see-through:<id>  the parts shown see-through (see-through.ts), by instanceId (only
//                       while some are)
//   project-simulation:<id>  what's set of its circuit in Simulate mode (simulation/): supplies' voltages,
//                       switches' and knobs' places, what the scope is on (only once something is)
//   project-post:<id>   the build published from it (build-posts/build-posts.ts): which one, the board it
//                       has, and what's been written for it and not sent yet
// "current-project" holds the id of the project open last, to reopen on the next visit.
// Storage only, no editor state. Writes throw when storage is turned off or full.

import {writeDraft} from "../build-posts/draft-store";
import {STORED_ID} from "../../project-file/share-link";
import type {SimulationRecord} from "../simulation/simulation-state";

export interface StoredProject {
  id: string;
  name: string;
  // When its file was last written, in ms since the epoch.
  updatedAt: number;
}

const DATA_PREFIX = "project:";
const META_PREFIX = "project-meta:";
const LINKS_PREFIX = "project-links:";
const SYNC_PREFIX = "project-sync:";
const DELETED_PREFIX = "project-deleted:";
const BUILD_PREFIX = "project-build:";
const SEE_THROUGH_PREFIX = "project-see-through:";
const SIMULATION_PREFIX = "project-simulation:";
const POST_PREFIX = "project-post:";
const LAST_OPEN_KEY = "current-project";
// Where the one board was kept before there were projects.
const LEGACY_SAVE_KEY = "save";

// A short link made for a project (short-links.ts). Kept beside the project rather than in its file,
// as they're this browser's notes on it: a share link or a saved file shouldn't pass them on.
export interface SavedShortLink {
  // The stored project's id, which the link names.
  id: string;
  // The project's name the link opens it as.
  name?: string;
  // When it was made, in ms since the epoch.
  madeAt: number;
  // A fingerprint of the board it's a copy of (boardFingerprint), to tell when that board has changed.
  board: string;
}

function readMeta(id: string): StoredProject | undefined {
  const raw = localStorage.getItem(META_PREFIX + id);
  if (raw === null) return undefined;
  try {
    const meta = JSON.parse(raw);
    if (typeof meta?.name !== "string") return undefined;
    return {id, name: meta.name, updatedAt: typeof meta.updatedAt === "number" ? meta.updatedAt : 0};
  } catch {
    return undefined;
  }
}

function writeMeta({id, name, updatedAt}: StoredProject) {
  localStorage.setItem(META_PREFIX + id, JSON.stringify({name, updatedAt}));
}

export function getStoredProject(id: string): StoredProject | undefined {
  return readMeta(id);
}

// Most recently edited first. Empty when storage is turned off.
export function listStoredProjects(): StoredProject[] {
  const projects: StoredProject[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      const meta = key?.startsWith(META_PREFIX) ? readMeta(key.slice(META_PREFIX.length)) : undefined;
      if (meta) projects.push(meta);
    }
  } catch (e) {
    console.error("Can't list the projects in local storage.", e);
  }
  return projects.sort((a, b) => b.updatedAt - a.updatedAt);
}

export function readStoredProjectFile(id: string): string | null {
  return localStorage.getItem(DATA_PREFIX + id);
}

// Writes a project's file and marks it edited now. Keeps the stored name, which another tab may
// have changed; `name` is only for a project deleted in another tab meanwhile, which comes back.
export function writeStoredProjectFile(id: string, json: string, name: string) {
  localStorage.setItem(DATA_PREFIX + id, json);
  writeMeta({id, name: readMeta(id)?.name ?? name, updatedAt: Date.now()});
  markChanged(id);
}

export function createStoredProject(name: string, json: string, restoredId?: string): StoredProject {
  // A restored build keeps its original ID so it stays linked across devices. Never replace a file or a pending sync.
  if (restoredId && (!/^[a-z0-9]{4,40}$/.test(restoredId) ||
    [DATA_PREFIX, META_PREFIX, SYNC_PREFIX, DELETED_PREFIX].some(prefix => localStorage.getItem(prefix + restoredId) !== null))) {
    throw new Error("This project already exists or is still syncing. Try opening it again.");
  }
  const project = {id: restoredId || Date.now().toString(36) + Math.random().toString(36).slice(2, 8), name, updatedAt: Date.now()};
  try {
    localStorage.setItem(DATA_PREFIX + project.id, json);
    writeMeta(project);
  } catch (e) {
    localStorage.removeItem(DATA_PREFIX + project.id);
    throw e;
  }
  // Made while signed in: kept in the account too.
  if (linkNewTo) writeSyncRecord(project.id, {account: linkNewTo, revision: 0, changed: true});
  changed();
  return project;
}

export function renameStoredProject(id: string, name: string) {
  const meta = readMeta(id);
  if (!meta) return;
  writeMeta({...meta, name});
  markChanged(id);
}

// `forAccount`: a project of an account deleted here, so the account deletes it too; false when
// it's being removed from this browser only (signing out), or the account has deleted it already.
export function deleteStoredProject(id: string, forAccount = true) {
  const sync = readSyncRecord(id);
  localStorage.removeItem(META_PREFIX + id);
  localStorage.removeItem(DATA_PREFIX + id);
  localStorage.removeItem(LINKS_PREFIX + id);
  localStorage.removeItem(SYNC_PREFIX + id);
  localStorage.removeItem(BUILD_PREFIX + id);
  localStorage.removeItem(SEE_THROUGH_PREFIX + id);
  localStorage.removeItem(SIMULATION_PREFIX + id);
  if (localStorage.getItem(POST_PREFIX + id)) {
    void writeDraft("project:" + id).catch(() => undefined);
    localStorage.removeItem(POST_PREFIX + id);
  }
  if (sync && forAccount && sync.revision > 0) {
    try {
      localStorage.setItem(DELETED_PREFIX + id, JSON.stringify({account: sync.account}));
    } catch (e) {
      console.error("Can't note the deletion for the account in local storage.", e);
    }
  }
  changed();
}

// A project as it comes from an account: written without counting as changed here.
export function writeProjectFromAccount(id: string, name: string, json: string, record: SyncRecord) {
  localStorage.setItem(DATA_PREFIX + id, json);
  writeMeta({id, name, updatedAt: Date.now()});
  writeSyncRecord(id, record);
}

// Which account a project is kept in too, and how it stands with it.
export interface SyncRecord {
  // The account's email.
  account: string;
  // The revision it last had from the account (or sent there); 0 until it's first been sent.
  revision: number;
  // Changed here since then.
  changed: boolean;
  // Its live link's key while it's shared (account-sync.ts): the link is `#live=<key>`.
  shareKey?: string;
}

export function readSyncRecord(id: string): SyncRecord | undefined {
  try {
    const record = JSON.parse(localStorage.getItem(SYNC_PREFIX + id) ?? "null") as Partial<SyncRecord> | null;
    if (typeof record?.account !== "string" || typeof record.revision !== "number") return undefined;
    return {account: record.account, revision: record.revision, changed: record.changed === true, ...(typeof record.shareKey === "string" ? {shareKey: record.shareKey} : {})};
  } catch {
    return undefined;
  }
}

export function writeSyncRecord(id: string, record: SyncRecord | undefined) {
  if (record) localStorage.setItem(SYNC_PREFIX + id, JSON.stringify(record));
  else localStorage.removeItem(SYNC_PREFIX + id);
}

// The projects deleted here that `account` still has.
export function deletedForAccount(account: string): string[] {
  const ids: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(DELETED_PREFIX)) continue;
    try {
      if ((JSON.parse(localStorage.getItem(key) ?? "null") as {account?: string} | null)?.account === account) ids.push(key.slice(DELETED_PREFIX.length));
    } catch {
      // Not one of ours.
    }
  }
  return ids;
}

export function forgetDeletion(id: string) {
  localStorage.removeItem(DELETED_PREFIX + id);
}

// The account new projects are kept in too, while someone's signed in (account-sync.ts).
let linkNewTo: string | undefined;

export function linkNewProjectsTo(account: string | undefined) {
  linkNewTo = account;
}

function markChanged(id: string) {
  const record = readSyncRecord(id);
  if (record && !record.changed) writeSyncRecord(id, {...record, changed: true});
  changed();
}

const listeners: (() => void)[] = [];

// Called after any project is written, created, renamed or deleted, for sending changes on.
export function onStoredProjectsChanged(listener: () => void) {
  listeners.push(listener);
}

function changed() {
  listeners.forEach(listener => listener());
}

// A project's short links, newest first. Whatever can't be read as one is left out, and storage
// being turned off means none.
export function readShortLinks(projectId: string): SavedShortLink[] {
  try {
    const links: unknown = JSON.parse(localStorage.getItem(LINKS_PREFIX + projectId) ?? "[]");
    return Array.isArray(links) ? links.filter(isShortLink) : [];
  } catch (e) {
    console.error("Can't read the project's short links from local storage.", e);
    return [];
  }
}

function isShortLink(value: unknown): value is SavedShortLink {
  const link = value as Partial<SavedShortLink> | null;
  return typeof link?.id === "string" && STORED_ID.test(link.id) && typeof link.madeAt === "number" && typeof link.board === "string"
    && (link.name === undefined || typeof link.name === "string");
}

export function writeShortLinks(projectId: string, links: SavedShortLink[]) {
  if (links.length) localStorage.setItem(LINKS_PREFIX + projectId, JSON.stringify(links));
  else localStorage.removeItem(LINKS_PREFIX + projectId);
}

export function getLastOpenProjectId(): string | null {
  return localStorage.getItem(LAST_OPEN_KEY);
}

export function setLastOpenProjectId(id: string) {
  try {
    localStorage.setItem(LAST_OPEN_KEY, id);
  } catch (e) {
    console.error("Can't remember the open project in local storage.", e);
  }
}

// `base`, else `base 2`, `base 3`... whichever no stored project is called yet.
export function unusedProjectName(base: string): string {
  const taken = new Set(listStoredProjects().map(p => p.name));
  if (!taken.has(base)) return base;
  let n = 2;
  while (taken.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

// Turns the board stored before there were projects into one, and makes it the one to open.
export function migrateLegacySave(name: string) {
  const legacy = localStorage.getItem(LEGACY_SAVE_KEY);
  if (legacy === null) return;
  const project = createStoredProject(unusedProjectName(name), legacy);
  setLastOpenProjectId(project.id);
  localStorage.removeItem(LEGACY_SAVE_KEY);
}

// How far building a project has got (build-mode.ts). Kept beside the project rather than in its
// file, as it's this browser's own: a share link or a saved file shouldn't pass on someone's ticks.
export interface BuildProgress {
  on: boolean;
  step: number;
  // What's ticked off, by buildTickKey().
  done: string[];
  showNext?: boolean;
}

export function readBuildProgress(id: string): BuildProgress | undefined {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(BUILD_PREFIX + id) ?? "null");
    if (!raw || typeof raw !== "object") return undefined;
    const {on, step, done, showNext} = raw as Partial<BuildProgress>;
    return {
      on: on === true,
      step: typeof step === "number" && Number.isInteger(step) && step >= 0 ? step : 0,
      done: Array.isArray(done) ? done.filter((key): key is string => typeof key === "string") : [],
      showNext: showNext === true,
    };
  } catch {
    return undefined;
  }
}

// Nothing ticked and build mode off: nothing worth keeping.
export function writeBuildProgress(id: string, progress: BuildProgress) {
  if (!progress.on && !progress.done.length && !progress.showNext) localStorage.removeItem(BUILD_PREFIX + id);
  else localStorage.setItem(BUILD_PREFIX + id, JSON.stringify(progress));
}

// The parts of a project shown see-through (see-through.ts), by instanceId: how someone looks at the
// board, so it's this browser's and not in the file.
export function readSeeThroughParts(id: string): string[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SEE_THROUGH_PREFIX + id) ?? "[]");
    return Array.isArray(raw) ? raw.filter((part): part is string => typeof part === "string") : [];
  } catch {
    return [];
  }
}

export function writeSeeThroughParts(id: string, parts: string[]) {
  if (parts.length) localStorage.setItem(SEE_THROUGH_PREFIX + id, JSON.stringify(parts));
  else localStorage.removeItem(SEE_THROUGH_PREFIX + id);
}

// What's set of a project's circuit in Simulate mode (simulation/simulate-mode.ts): not in the file, as
// the project's circuit is the same however its switches stand.
export function readSimulationRecord(id: string): SimulationRecord {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(SIMULATION_PREFIX + id) ?? "null");
    if (!raw || typeof raw !== "object") return {};
    const {settings, channels} = raw as SimulationRecord;
    return {
      ...(settings && typeof settings === "object" ? {settings} : {}),
      ...(Array.isArray(channels) ? {channels} : {}),
    };
  } catch {
    return {};
  }
}

// Nothing set: nothing worth keeping.
export function writeSimulationRecord(id: string, {settings = {}, channels = []}: SimulationRecord) {
  const some = channels.length > 0 || Object.values(settings).some(part => part && Object.keys(part).length > 0);
  if (some) localStorage.setItem(SIMULATION_PREFIX + id, JSON.stringify({settings, channels}));
  else localStorage.removeItem(SIMULATION_PREFIX + id);
}

// What this browser knows of the build published from a project (docs/build-posts.md). Kept beside the
// project rather than in its file: a shared copy of the board isn't its author's post.
export interface ProjectPost {
  remixOf?: string;
  // The post's id, once it's published.
  id?: string;
  // Fingerprint of the public snapshot and the revision it describes.
  revision?: number;
  board?: string;
  // Where its 3D picture was taken from, to take it again from there once the board has changed.
  pose?: {polar: number; azimuth: number; zoom?: number};
  // What's been written for it and not sent yet, by field (tidyPostText() reads it). Photos live in IndexedDB.
  draft?: Record<string, unknown>;
}

export function readProjectPost(id: string): ProjectPost {
  try {
    const raw = JSON.parse(localStorage.getItem(POST_PREFIX + id) ?? "null") as ProjectPost | null;
    return {
      ...(typeof raw?.revision === "number" ? {revision: raw.revision} : {}),
      ...(typeof raw?.remixOf === "string" ? {remixOf: raw.remixOf} : {}),
      ...(typeof raw?.id === "string" ? {id: raw.id} : {}), ...(typeof raw?.board === "string" ? {board: raw.board} : {}),
      ...(Number.isFinite(raw?.pose?.polar) && Number.isFinite(raw?.pose?.azimuth) ? {pose: raw?.pose} : {}),
      ...(raw?.draft && typeof raw.draft === "object" ? {draft: raw.draft} : {}),
    };
  } catch {
    return {};
  }
}

export function writeProjectPost(id: string, post: ProjectPost) {
  if (post.id || post.draft || post.remixOf) localStorage.setItem(POST_PREFIX + id, JSON.stringify(post));
  else localStorage.removeItem(POST_PREFIX + id);
}
