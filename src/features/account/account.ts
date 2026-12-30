import {AccountState, AccountUser} from "../../state/AccountState";
import {notifyEditorChanged} from "../editor-events";
import {askConfirm, openQuestion, tell} from "../ask-dialog";
import {reportUsage, SignInSource} from "../analytics";
import {deleteProjects} from "../project/current-project";
import {forgetShortLink} from "../project/short-links";
import {linkNewProjectsTo, listStoredProjects, readShortLinks, readSyncRecord, writeSyncRecord} from "../project/project-store";
import {
  ACCOUNTS, deleteAccountOnServer, fetchAccount, setEmailsOnServer, shareRemoteProject, signInWithCredential, signOutOnServer,
  deleteSnapshotOnServer, fetchSnapshots, SignedOutError, storeSnapshot,
} from "./account-api";
import {EMAIL_CONSENT} from "./email-consent";
import {accountFull, allSent, linkedProjectIds, sendChangesNow, startSync, syncNow} from "./account-sync";

// Signing in with Google, an optional extra (docs/accounts.md): signed in, the projects in this
// browser that are linked to the account are kept there too (account-sync.ts) and can be shared by
// a live link. Without an account nothing changes, and the editor never contacts the account
// server for someone who hasn't signed in on this browser. Google's own sign-in button is the UI's
// (src/ui/account/), which hands its credential to signInWithGoogle().

// How long after startup an account that was never asked about emails is asked: after whatever the
// page opened with (a shared link's questions) has settled.
const ASK_EMAILS_AFTER_MS = 4000;

// Who was signed in on this browser last, so the next visit starts signed in without waiting.
const USER_KEY = "account_user";

function rememberedUser(): AccountUser | undefined {
  try {
    const user = JSON.parse(localStorage.getItem(USER_KEY) ?? "null") as AccountUser | null;
    return typeof user?.email === "string" ? user : undefined;
  } catch {
    return undefined;
  }
}

function remember(user: AccountUser | undefined) {
  try {
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
    else localStorage.removeItem(USER_KEY);
  } catch (e) {
    console.error("Can't remember the account in local storage.", e);
  }
}

// `fromOtherTab`: another tab signed in or out and already wrote it down; this one only follows.
function setSignedIn(user: AccountUser, fromOtherTab = false) {
  AccountState.user = user;
  AccountState.status = "signed-in";
  AccountState.problem = undefined;
  if (!fromOtherTab) remember(user);
  linkNewProjectsTo(user.email);
  notifyEditorChanged();
}

function setSignedOut(fromOtherTab = false) {
  AccountState.user = undefined;
  AccountState.status = "signed-out";
  AccountState.syncedAt = undefined;
  AccountState.problem = undefined;
  if (!fromOtherTab) remember(undefined);
  linkNewProjectsTo(undefined);
  notifyEditorChanged();
}

// Another tab of the editor signed in, out, or as someone else: this one follows, so a project made
// here goes where that tab's do. That tab asked any questions and sent what had changed; the session
// cookie is shared, so there's nothing to check with the server.
function followOtherTabs() {
  window.addEventListener("storage", e => {
    // A null key: that tab cleared all of this site's storage.
    if (e.key !== USER_KEY && e.key !== null) return;
    const user = rememberedUser();
    if (!user) {
      if (AccountState.status !== "signed-out") setSignedOut(true);
      return;
    }
    if (user.email === AccountState.user?.email && AccountState.status === "signed-in") return;
    setSignedIn(user, true);
    void syncNow();
  });
}

// The account turned this session away. Its projects stay in this browser, still linked, so their
// changes are sent once they sign in again.
function refused(err: SignedOutError) {
  setSignedOut();
  void tell(err.reason === "banned" ? "This account has been banned" : "You've been signed out",
    err.reason === "banned"
      ? "It can't sign in any more. Its projects are still in this browser."
      : "Sign in again to keep your projects in step with your account. They're still in this browser, and changes made meanwhile are sent when you do.");
}

// At startup, before the projects (so one made then is linked): if someone was signed in here last
// time, carries on as them and checks with the account (offline, it carries on regardless, and
// syncs once it can).
export function startAccount() {
  if (!ACCOUNTS) return;
  startSync(refused);
  followOtherTabs();
  const user = rememberedUser();
  if (!user) return;
  AccountState.user = user;
  AccountState.status = "checking";
  linkNewProjectsTo(user.email);
  notifyEditorChanged();
  fetchAccount().then(fresh => {
    setSignedIn(fresh);
    void syncNow();
    // Signed in before emails were asked about: asked once, unless something else is being asked.
    if (!fresh.emails) {
      window.setTimeout(() => {
        if (!openQuestion() && AccountState.user?.email === fresh.email && !AccountState.user.emails) void askAboutEmails();
      }, ASK_EMAILS_AFTER_MS);
    }
  }, err => {
    if (err instanceof SignedOutError) {
      refused(err);
      return;
    }
    // Can't tell (offline, the server down): carry on as them, saved in this browser meanwhile.
    AccountState.status = "signed-in";
    AccountState.problem = err instanceof Error ? err.message : String(err);
    notifyEditorChanged();
  });
}

// With the credential Google's button handed over. Offers to keep the projects already in this
// browser (and in no account) in the account too, then syncs. Throws with what went wrong.
export async function signInWithGoogle(credential: string, source: SignInSource) {
  const user = await signInWithCredential(credential);
  setSignedIn(user);
  reportUsage({name: "sign_in", sign_in_source: source});
  const unlinked = listStoredProjects().filter(project => !readSyncRecord(project.id));
  if (unlinked.length > 0) {
    const projects = unlinked.length === 1 ? "this project" : `these ${unlinked.length} projects`;
    const keep = await askConfirm(`Sync ${projects} to your account?`,
      "You can also add individual projects later from Projects.",
      "Sync now", false, "Not now");
    if (keep) unlinked.forEach(project => writeSyncRecord(project.id, {account: user.email, revision: 0, changed: true}));
  }
  const synced = syncNow();
  if (!user.emails) await askAboutEmails();
  await synced;
}

// Asks once whether they'd like emails. Either answer is kept, so it isn't asked again; closing
// the question is a no. Changed any time in the Account dialog.
async function askAboutEmails() {
  const yes = await askConfirm(`${EMAIL_CONSENT.label}?`, `${EMAIL_CONSENT.details} You can change this in your account at any time.`,
    "Yes, email me", false, "No thanks");
  try {
    await saveEmailChoice(yes, "prompt");
  } catch (e) {
    // Asked again next time instead.
    console.error("Couldn't save the email choice.", e);
  }
}

// Saves whether they'd like emails (news and deals together, as the one box asks). Throws with what
// went wrong.
export async function setEmailConsent(on: boolean) {
  await saveEmailChoice(on, "account");
}

async function saveEmailChoice(on: boolean, source: "account" | "prompt") {
  const {news, deals, at} = await setEmailsOnServer({news: on, deals: on, wording: EMAIL_CONSENT.version, source});
  const user = AccountState.user;
  if (!user) return;
  setSignedIn({...user, emails: {news, deals, at}});
  reportUsage({name: "email_consent", email_choice: on ? "yes" : "no", asked_in: source});
}

// Signs out, after sending what's changed. On a computer that isn't theirs they can take their
// projects off this browser too; they stay in the account.
export async function signOut(everywhere = false) {
  const email = AccountState.user?.email;
  if (!email) return;
  await sendChangesNow();
  const mine = linkedProjectIds(email);
  let remove = false;
  if (mine.length > 0) {
    remove = await askConfirm("Remove your projects from this browser?",
      `${mine.length === 1 ? "Your project stays" : `Your ${mine.length} projects stay`} in your account either way. On a computer that isn't yours, remove them. On your own, keep them: they open without signing in, and changes are sent when you next sign in.`,
      "Remove them", true, "Keep them");
  }
  if (remove && !allSent(email)) {
    remove = false;
    void tell("Your projects were kept here", "Some changes haven't reached your account yet (it couldn't be reached), so nothing was removed from this browser. Sign in again later to send them.");
  }
  try {
    await signOutOnServer(everywhere);
  } catch (e) {
    // The cookie may outlive this; the account's own sign-out everywhere ends it.
    console.error("Couldn't sign out on the account server.", e);
  }
  setSignedOut();
  if (remove) deleteProjects(mine, false);
}

// Deletes the account and everything in it, once they've agreed. This browser's copies stay, as
// projects of this browser only.
export async function deleteAccount() {
  const email = AccountState.user?.email;
  if (!email) return;
  if (!await askConfirm("Delete your account?",
    "Your account, synced projects, live links, published builds, reactions and comments will be deleted. Local projects stay in this browser. Public snapshots stay online and you’ll lose access to delete them. Remove any you want to take down in My shared links first.",
    "Delete my account", true)) return;
  try {
    await deleteAccountOnServer();
  } catch (err) {
    void tell("Couldn't delete the account", err instanceof Error ? err.message : String(err));
    return;
  }
  linkedProjectIds(email).forEach(id => writeSyncRecord(id, undefined));
  setSignedOut();
  void tell("Your account is deleted", "Its projects are still in this browser, saved here only.");
}

// Asks the account for something as whoever is signed in. If it turns the session away, they're signed out here too.
// Signed out already, throws `signInFirst`.
export async function accountRequest<T>(action: () => Promise<T>, signInFirst: string): Promise<T> {
  const account = AccountState.user;
  if (!account || AccountState.status !== "signed-in") throw new Error(signInFirst);
  try {
    return await action();
  } catch (err) {
    if (err instanceof SignedOutError && account === AccountState.user) refused(err);
    throw err;
  }
}

const snapshotRequest = <T>(action: () => Promise<T>) => accountRequest(action, "Sign in to manage snapshot links.");
export const createSnapshot = (...args: Parameters<typeof storeSnapshot>) => snapshotRequest(() => storeSnapshot(...args));
export const listSnapshots = (cursor?: string) => snapshotRequest(() => fetchSnapshots(cursor));

export async function deleteSnapshot(id: string) {
  await snapshotRequest(() => deleteSnapshotOnServer(id));
  // One snapshot may have been saved beside several copies of the board.
  for (const project of listStoredProjects()) {
    if (readShortLinks(project.id).some(link => link.id === id)) forgetShortLink(project.id, id);
  }
}

// Shares a project of the account by a live link (anyone with it sees the board as it's saved, as
// it changes) or makes it private again. Resolves with the live link's key (the link is
// `#live=<key>`), or undefined.
export async function shareProject(id: string, shared: boolean): Promise<string | undefined> {
  const email = AccountState.user?.email;
  if (!email || AccountState.status !== "signed-in") throw new Error("Sign in to share by a live link.");
  if (readSyncRecord(id)?.account !== email) {
    if (accountFull()) {
      throw new Error(`Your account holds up to ${AccountState.projectLimit} projects, so this one can't go there to be shared. Delete projects you no longer need first.`);
    }
    writeSyncRecord(id, {account: email, revision: 0, changed: true});
  }
  await sendChangesNow();
  // Its latest changes didn't reach the account (a problem with another project doesn't matter).
  if (AccountState.problem && readSyncRecord(id)?.changed) throw new Error(AccountState.problem);
  // Not taken by the account after all (account-sync.ts's refuse() said why).
  if (readSyncRecord(id)?.account !== email) throw new Error("Your account didn't take this project, so it can't be shared by a live link.");
  const {shareKey} = await shareRemoteProject(id, shared);
  const record = readSyncRecord(id);
  if (record) writeSyncRecord(id, {...record, shareKey});
  if (shared) reportUsage({name: "share", method: "live_link"});
  notifyEditorChanged();
  return shareKey;
}

// Whether a project of this browser is kept in the signed-in account too.
export function inAccount(id: string): boolean {
  const email = AccountState.user?.email;
  return !!email && readSyncRecord(id)?.account === email;
}

// A shared project's live link key, as last heard from the account.
export const liveLinkOf = (id: string): string | undefined => (inAccount(id) ? readSyncRecord(id)?.shareKey : undefined);
