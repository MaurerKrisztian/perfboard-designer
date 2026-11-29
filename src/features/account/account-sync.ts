import {AccountState} from "../../state/AccountState";
import {notifyEditorChanged} from "../editor-events";
import {tell} from "../ask-dialog";
import {ProjectState} from "../../state/ProjectState";
import {deleteProjects, reloadOpenProject, saveNow} from "../project/current-project";
import {
  createStoredProject, deletedForAccount, forgetDeletion, getStoredProject, listStoredProjects, onStoredProjectsChanged,
  readStoredProjectFile, readSyncRecord, SyncRecord, unusedProjectName, writeProjectFromAccount, writeSyncRecord,
} from "../project/project-store";
import {
  AccountError, deleteRemoteProject, fetchRemoteProject, listRemoteProjects, putRemoteProject, RemoteProject, SignedOutError,
} from "./account-api";

// Keeping the projects of this browser that are linked to the signed-in account (project-store.ts's
// sync records) the same as the account's. This browser's storage stays the working copy, so the
// editor never waits on the network: a change is saved here first and sent a few seconds later, and
// projects saved from other devices are fetched when the editor starts, after signing in, and when
// the tab comes back into view. Each project has a revision on the account that goes up with every
// save; one changed both here and elsewhere since it was last in step keeps both versions, the
// other as a new project, rather than losing either. One tab syncs at a time (Web Locks).

const PUSH_DELAY_MS = 3000;
const REFRESH_AFTER_MS = 60_000;
const LOCK = "perfboard-account-sync";

let pushTimer: number | undefined;
let running: Promise<void> = Promise.resolve();
let onRefused: (err: SignedOutError) => void = () => undefined;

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
    AccountState.problem = undefined;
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
  }
}

// Sends one project over the revision it last had. Its record says it's still changed if it was
// edited while on its way.
async function send(id: string, record: SyncRecord): Promise<"sent" | "conflict" | "gone"> {
  const json = readStoredProjectFile(id);
  const meta = getStoredProject(id);
  if (json === null || !meta) return "gone";
  const result = await putRemoteProject(id, meta.name, JSON.parse(json), record.revision);
  if ("conflict" in result) return "conflict";
  const unchanged = readStoredProjectFile(id) === json && getStoredProject(id)?.name === meta.name;
  writeSyncRecord(id, {...(readSyncRecord(id) ?? record), revision: result.revision, changed: !unchanged});
  return "sent";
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
  void tell(`Two versions of "${getStoredProject(id)?.name ?? held.name}"`,
    `It was changed here and on another device since they were last in step. Both are kept: the other one as "${name}".`);
}

async function reconcile(email: string) {
  const remote = new Map((await listRemoteProjects()).map(project => [project.id, project]));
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
