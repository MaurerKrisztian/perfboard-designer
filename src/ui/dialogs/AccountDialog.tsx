import {useEffect, useState} from "react";
import {AccountState} from "../../state/AccountState";
import {deleteAccount, setEmailConsent, signOut} from "../../features/account/account";
import {EMAIL_CONSENT} from "../../features/account/email-consent";
import {linkedProjectIds, syncNow} from "../../features/account/account-sync";
import {newReactions, PUBLISHING} from "../../features/build-posts/build-posts";
import {useEditor} from "../hooks/use-editor";
import {Icon} from "../components/Icon";
import {Modal} from "../components/Modal";
import {cx} from "../lib/class-names";
import {forgetGoogleChoice} from "../lib/google-sign-in";
import {openDialog} from "./dialog-store";
import {MySharedLinks} from "./ShareDialog";
import {SignInDialog} from "./SignInDialog";

export function AccountDialog({source = "account", onClose}: {
  source?: "welcome" | "reminder" | "account" | "projects";
  onClose: () => void;
}) {
  const status = useEditor(() => AccountState.status);
  const automatic = source === "welcome" || source === "reminder";
  useEffect(() => {
    if (automatic && status === "signed-in") onClose();
  }, [automatic, status, onClose]);

  if (status === "signed-out") return <SignInDialog source={source} onClose={onClose}/>;
  if (automatic) return null;
  return (
    <Modal title="Your account" className="account-card" onClose={onClose}>
      <SignedIn onClose={onClose}/>
    </Modal>
  );
}

function syncText(syncing: boolean, problem: string | undefined, syncedAt: number | undefined): string {
  if (syncing) return "Saving to your account...";
  if (problem) return `Not in step with your account: ${problem} Your projects are safe in this browser, and changes are sent as soon as they can be.`;
  if (syncedAt) return `In step with your account, as of ${new Date(syncedAt).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}.`;
  return "Checking your account...";
}

function SignedIn({onClose}: {onClose: () => void}) {
  const user = useEditor(() => AccountState.user);
  const syncing = useEditor(() => AccountState.syncing);
  const problem = useEditor(() => AccountState.problem);
  const syncedAt = useEditor(() => AccountState.syncedAt);
  const kept = useEditor(() => (AccountState.user ? linkedProjectIds(AccountState.user.email).length : 0));
  // How many projects the account may hold, once a sync has asked.
  const limit = useEditor(() => (AccountState.status === "signed-in" ? AccountState.projectLimit ?? 0 : 0));
  const reactions = useEditor(newReactions);
  const [busy, setBusy] = useState(false);
  if (!user) return null;

  const run = (action: () => Promise<void>) => async () => {
    setBusy(true);
    try {
      await action();
    } finally {
      setBusy(false);
    }
  };
  const out = (everywhere: boolean) => run(async () => {
    await signOut(everywhere);
    forgetGoogleChoice();
    if (AccountState.status === "signed-out") onClose();
  });

  return (
    <>
      <div className="modal-body">
        <div className="account-who">
          <span className="account-initial is-large" aria-hidden="true">{(user.name || user.email).trim().charAt(0).toUpperCase()}</span>
          <div>
            {user.name && <strong>{user.name}</strong>}
            <span className="account-email">{user.email}</span>
          </div>
        </div>
        {PUBLISHING && (
          <button type="button" className={cx("account-builds", reactions > 0 && "has-news")} onClick={() => openDialog({kind: "my-builds"})}>
            <Icon name="sparkle"/>
            <span>
              <strong>My builds</strong>
              <span>{reactions ? `${reactions} new ${reactions === 1 ? "reaction" : "reactions"}!` : "What you've published, and the reactions it has had"}</span>
            </span>
            <Icon name="chevron-right"/>
          </button>
        )}
        <p className="share-note">
          {limit && kept >= limit
            ? `${kept} of ${limit} projects linked to your account, so it's full: new projects stay in this browser only until you delete some.`
            : `${limit ? `${kept} of ${limit} projects` : kept === 1 ? "1 project" : `${kept} projects`} linked to your account. New projects sync automatically.`}
        </p>
        <p className={problem ? "share-note is-warning" : "share-note"} aria-live="polite">{syncText(syncing, problem, syncedAt)}</p>
        <MySharedLinks key={user.email}/>
        <EmailChoice/>
        <div className="account-actions">
          <button className="btn" disabled={busy || syncing} onClick={() => void syncNow()}>Sync now</button>
          {user.admin && <button className="btn" onClick={() => openDialog({kind: "users"})}>Users and stats...</button>}
          {(user.admin || user.moderator) && PUBLISHING && <a className="btn" href="../moderate/" target="_blank" rel="noopener">Moderate builds</a>}
        </div>
        <details className="account-more">
          <summary>More</summary>
          <div className="account-actions">
            <button className="btn" disabled={busy} onClick={() => void out(true)()}
              title="Signs this account out on every device it's signed in on">Sign out everywhere</button>
            <button className="btn-danger" disabled={busy} onClick={() => void run(deleteAccount)()}>Delete account...</button>
          </div>
        </details>
      </div>
      <div className="modal-footer">
        <button className="btn" onClick={onClose}>Close</button>
        <button className="btn-primary" disabled={busy} onClick={() => void out(false)()}>Sign out</button>
      </div>
    </>
  );
}

// The one box asking whether they'd like emails: never ticked for them, saved as it's changed. It
// looks like the Export PDF dialog's section boxes, whose classes it borrows.
function EmailChoice() {
  const emails = useEditor(() => AccountState.user?.emails);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();
  const on = !!emails && (emails.news || emails.deals);

  const change = async (wanted: boolean) => {
    setBusy(true);
    try {
      await setEmailConsent(wanted);
      setProblem(undefined);
    } catch (err) {
      setProblem(`Couldn't save it: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="account-emails">
      <label className={on ? "pdf-section is-on" : "pdf-section"}>
        <input type="checkbox" checked={on} disabled={busy} onChange={e => void change(e.target.checked)}/>
        <span className="pdf-section-text">
          <strong>{EMAIL_CONSENT.label}</strong>
          <span>{EMAIL_CONSENT.details}</span>
        </span>
      </label>
      {emails?.news && !emails.deals && (
        <div className="account-emails-deals">
          <p className="share-note account-small">You stopped deals on parts from an email, so you get the news only.</p>
          <button className="btn" disabled={busy} onClick={() => void change(true)}>Get deals too</button>
        </div>
      )}
      {problem && <p className="share-note is-warning" aria-live="polite">{problem}</p>}
    </div>
  );
}
