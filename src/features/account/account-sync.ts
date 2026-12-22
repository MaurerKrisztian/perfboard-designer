import {AccountState} from "../../state/AccountState";
import {notifyEditorChanged} from "../editor-events";
import {openQuestion, tell} from "../ask-dialog";
import {ProjectState} from "../../state/ProjectState";
import {deleteProjects, reloadOpenProject, saveNow} from "../project/current-project";
import {
  createStoredProject, deletedForAccount, forgetDeletion, getStoredProject, listStoredProjects, onStoredProjectsChanged,
  readStoredProjectFile, readSyncRecord, SyncRecord, unusedProjectName, writeProjectFromAccount, writeSyncRecord,
} from "../project/project-store";
import {
  AccountError, deleteRemoteProject, fetchRemoteProject, listRemoteProjects, putRemoteProject, RefusedReason, refusedReason,
  RemoteProject, SignedOutError,
} from "./account-api";

// Keeping the projects of this browser that are linked to the signed-in account (project-store.ts's
// sync records) the same as the account's. This browser's storage stays the working copy, so the
// editor never waits on the network: a change is saved here first and sent a few seconds later, and
// projects saved from other devices are fetched when the editor starts, after signing in, and when
// the tab comes back into view. Each project has a revision on the account that goes up with every
// save; one changed both here and elsewhere since it was last in step keeps both versions, the
// other as a new project, rather than losing either. One tab syncs at a time (Web Locks). A project
// the account won't take (it holds as many as it may, or the project's too big) never holds up the
// others: one it doesn't have stays in this browser only, and the user is told (refuse()).

const PUSH_DELAY_MS = 3000;
const REFRESH_AFTER_MS = 60_000;
const LOCK = "perfboard-account-sync";

let pushTimer: number | undefined;
let running: Promise<void> = Promise.resolve();
let onRefused: (err: SignedOutError) => void = () => undefined;

// A project the account wouldn't take in the sync running (syncs run one at a time).
interface Refusal {
  name: string;
  reason: RefusedReason;
  // The server's own words, for a reason it didn't name.
  message: string;
  // It wasn't in the account, so it's now in this browser only; else the account keeps the version
  // it had, and the changes wait here.
  keptHere: boolean;
}

let refusals: Refusal[] = [];

const signedInAs = () => (AccountState.status === "signed-in" ? AccountState.user?.email : undefined);

// From startAccount(): sends changes as they're made and fetches others' when the tab is back in
// view. `refused` is told when the account turns this session away (signed out elsewhere, banned).
export function startSync(refused: (err: SignedOutError) => void) {
  onRefused = refused;
  onStoredProjectsChanged(pushSoon);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" || !signedInAs()) return;
    if (!AccountState.syncedAt || Date.now() - AccountState.syncedAt > REFRESH_AFTER_MS) void syncNow();
  });
  window.addEventListener("online", () => {
    if (signedInAs()) void syncNow();
  });
}

// Timed from the first change after a send, so editing without pause can't keep putting it off.
function pushSoon() {
  if (!signedInAs() || pushTimer !== undefined) return;
  pushTimer = window.setTimeout(() => {
    pushTimer = undefined;
    void sync(false);
  }, PUSH_DELAY_MS);
}

// Brings this browser and the account into step: everything both ways. Resolves once done, whether
// it worked or not (AccountState.problem says why not).
export function syncNow(): Promise<void> {
  return sync(true);
}

// Sends this browser's changes only, at once: before signing out, or sharing.
export function sendChangesNow(): Promise<void> {
  window.clearTimeout(pushTimer);
  pushTimer = undefined;
  return sync(false);
}

// The projects of this browser linked to `account`.
export function linkedProjectIds(account: string): string[] {
  return listStoredProjects().filter(project => readSyncRecord(project.id)?.account === account).map(project => project.id);
}

// Links a project of this browser alone to the signed-in account, to be sent there.
export function keepInAccount(id: string) {
  const email = signedInAs();
  if (!email || readSyncRecord(id)?.account === email) return;
  writeSyncRecord(id, {account: email, revision: 0, changed: true});
  void sendChangesNow();
}

// How many projects the account holds and may hold, as far as this browser knows: undefined until a
// sync has asked how many it may.
export function accountRoom(): {count: number; limit: number} | undefined {
  const email = signedInAs();
  const limit = AccountState.projectLimit;
  return email && limit ? {count: linkedProjectIds(email).length, limit} : undefined;
}

// Whether the account holds as many projects as it may, so a new one would be refused.
export function accountFull(): boolean {
  const room = accountRoom();
  return !!room && room.count >= room.limit;
}

// Whether every change of this browser's linked projects has reached the account.
export function allSent(account: string): boolean {
  return linkedProjectIds(account).every(id => !readSyncRecord(id)?.changed) && deletedForAccount(account).length === 0;
}

function sync(full: boolean): Promise<void> {
  running = running.then(async () => {
    const email = signedInAs();
    if (!email) return;
    const work = () => syncAs(email, full);
    if (navigator.locks) await navigator.locks.request(LOCK, work);
    else await work();
  });
  return running;
}

async function syncAs(email: string, full: boolean) {
  // What's on the board now is in storage, so it counts as changed.
  saveNow();
  AccountState.syncing = true;
  notifyEditorChanged();
  refusals = [];
  try {
    for (const id of deletedForAccount(email)) {
      await deleteRemoteProject(id).catch(err => {
        if (!(err instanceof AccountError && err.status === 404)) throw err;
      });
      forgetDeletion(id);
    }
    let needsFull = full;
    if (!full) {
      for (const id of linkedProjectIds(email)) {
        const record = readSyncRecord(id);
        if (record?.changed && await send(id, record) === "conflict") needsFull = true;
      }
    }
    if (needsFull) await reconcile(email);
    AccountState.syncedAt = Date.now();
    AccountState.problem = waitingChanges();
  } catch (err) {
    if (err instanceof SignedOutError) {
      onRefused(err);
    } else {
      console.error("Couldn't sync with the account.", err);
      AccountState.problem = err instanceof Error ? err.message : String(err);
    }
  } finally {
    AccountState.syncing = false;
    notifyEditorChanged();
    tellKeptHere();
  }
}

// Sends one project over the revision it last had. Its record says it's still changed if it was
// edited while on its way.
async function send(id: string, record: SyncRecord): Promise<"sent" | "conflict" | "gone" | "refused"> {
  const json = readStoredProjectFile(id);
  const meta = getStoredProject(id);
  if (json === null || !meta) return "gone";
  let result: Awaited<ReturnType<typeof putRemoteProject>>;
  try {
    result = await putRemoteProject(id, meta.name, JSON.parse(json), record.revision);
  } catch (err) {
    if (!(err instanceof AccountError && err.status === 413)) throw err;
    refuse(id, meta.name, record, err);
    return "refused";
  }
  if ("conflict" in result) return "conflict";
  const unchanged = readStoredProjectFile(id) === json && getStoredProject(id)?.name === meta.name;
  writeSyncRecord(id, {...(readSyncRecord(id) ?? record), revision: result.revision, changed: !unchanged});
  return "sent";
}

// The account wouldn't take a project. One it doesn't hold (sent from revision 0) is unlinked: it's
// kept in this browser only, its card offers Keep in account again, and the user is told why once
// this sync is done. One it holds keeps its changes here, sent again with the next sync, and the
// account's button says so meanwhile (waitingChanges()).
function refuse(id: string, name: string, record: SyncRecord, err: AccountError) {
  const keptHere = record.revision === 0;
  if (keptHere) writeSyncRecord(id, undefined);
  const limit = err.body?.limit;
  if (typeof limit === "number" && limit > 0) AccountState.projectLimit = limit;
  refusals.push({name, reason: refusedReason(err), message: err.message, keptHere});
}

function whyRefused(refusal: Refusal, one: boolean): string {
  const limit = AccountState.projectLimit;
  if (refusal.reason === "project-limit" && limit) return `Your account holds up to ${limit} projects.`;
  if (refusal.reason === "storage-full") return "Your account is full.";
  if (refusal.reason === "too-big") return one ? "It's too big to keep in an account." : "They're too big to keep in an account.";
  return refusal.message;
}

// What AccountState.problem says while changes to projects the account holds won't fit there.
function waitingChanges(): string | undefined {
  const waiting = refusals.filter(refusal => !refusal.keptHere);
  if (!waiting.length) return undefined;
  const one = waiting.length === 1;
  return `${one ? `Changes to "${waiting[0].name}" aren't` : `Changes to ${waiting.length} projects aren't`} saved there. ${whyRefused(waiting[0], one)}`;
}

// Tells which new projects stayed in this browser only, and how to keep them in the account too.
// Those of one sync were nearly always refused for one reason: the first one's is said.
function tellKeptHere() {
  const kept = refusals.filter(refusal => refusal.keptHere);
  if (!kept.length) return;
  const one = kept.length === 1;
  const it = one ? "it" : "them";
  const {reason} = kept[0];
  const advice = reason === "project-limit" || reason === "storage-full"
    ? ` To keep ${it} there too, delete projects you no longer need, then choose Keep in account on ${it} in Projects.`
    : reason === "too-big" ? ` ${one ? "It stays" : "They stay"} here, and Download file in Projects saves a copy.` : "";
  tellWhenFree(one ? `"${kept[0].name}" is saved in this browser only` : `${kept.length} projects are saved in this browser only`,
    `${whyRefused(kept[0], one)}${advice}`);
}

// Tells the user something from a sync, which runs in the background, once they've answered any
// question that's open: asking anything closes an open question (ask-dialog.ts), which would lose
// what they're typing or answer it for them. A notice waits its turn behind another anyway.
function tellWhenFree(title: string, message: string) {
  const question = openQuestion();
  if (question && question.kind !== "notice") window.setTimeout(() => tellWhenFree(title, message), 1000);
  else void tell(title, message);
}

// Writes the account's version of a project over this browser's (or as a new one here).
async function fetchInto(email: string, remote: RemoteProject) {
  const held = await fetchRemoteProject(remote.id);
  // Edited here while it was on its way: that's a conflict for the next sync, not to be overwritten.
  if (readSyncRecord(remote.id)?.changed) return;
  writeProjectFromAccount(remote.id, held.name, JSON.stringify(held.project), {
    account: email, revision: held.revision, changed: false, ...(held.shareKey ? {shareKey: held.shareKey} : {}),
  });
  if (ProjectState.current?.id === remote.id) reloadOpenProject();
}

// Changed here and elsewhere: the other version comes in as a new project (sent to the account as
// one too), and this one goes over it.
async function keepBoth(id: string, remote: RemoteProject) {
  const held = await fetchRemoteProject(remote.id);
  const name = unusedProjectName(`${held.name} (saved elsewhere)`);
  createStoredProject(name, JSON.stringify(held.project));
  const record = readSyncRecord(id);
  if (record) await send(id, {...record, revision: remote.revision});
  tellWhenFree(`Two versions of "${getStoredProject(id)?.name ?? held.name}"`,
    `It was changed here and on another device since they were last in step. Both are kept: the other one as "${name}".`);
}

async function reconcile(email: string) {
  const {projects, limit} = await listRemoteProjects();
  if (limit) AccountState.projectLimit = limit;
  const remote = new Map(projects.map(project => [project.id, project]));
  for (const id of linkedProjectIds(email)) {
    const record = readSyncRecord(id);
    if (!record) continue;
    const there = remote.get(id);
    remote.delete(id);
    if (!there) {
      // Deleted from the account elsewhere, unless it never got there or has changed here since.
      if (record.revision > 0 && !record.changed) deleteProjects([id], false);
      else await send(id, {...record, revision: 0});
      continue;
    }
    if (there.shareKey !== record.shareKey) writeSyncRecord(id, {...record, shareKey: there.shareKey});
    if (there.revision === record.revision) {
      if (record.changed && await send(id, readSyncRecord(id) ?? record) === "conflict") await keepBoth(id, there);
    } else if (there.revision > record.revision) {
      if (record.changed) await keepBoth(id, there);
      else await fetchInto(email, there);
    } else {
      // The account is behind what this browser had from it: send this one.
      await send(id, {...record, revision: there.revision});
    }
  }
  // Saved from another device, and not here yet. An id this browser holds unlinked stays as it is.
  for (const there of remote.values()) {
    if (!getStoredProject(there.id)) await fetchInto(email, there);
  }
}
