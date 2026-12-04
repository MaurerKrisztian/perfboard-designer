import {useEffect, useRef, useState} from "react";
import {AccountState} from "../../state/AccountState";
import {deleteAccount, setEmailConsent, signInWithGoogle, signOut} from "../../features/account/account";
import {EMAIL_CONSENT} from "../../features/account/email-consent";
import {linkedProjectIds, syncNow} from "../../features/account/account-sync";
import {useEditor} from "../hooks/use-editor";
import {Modal} from "../components/Modal";
import {forgetGoogleChoice, renderGoogleButton} from "../lib/google-sign-in";
import {openDialog} from "./dialog-store";

// The account: signed out, why one might sign in and Google's button; signed in, who as, how the
// projects stand with the account, whether they'd like emails, and signing out or deleting it. For the site's maintainers, the
// users list too.

export function AccountDialog({onClose}: {onClose: () => void}) {
  const status = useEditor(() => AccountState.status);
  return (
    <Modal title={status === "signed-out" ? "Sign in" : "Your account"} className="account-card" onClose={onClose}>
      {status === "signed-out" ? <SignIn/> : <SignedIn onClose={onClose}/>}
    </Modal>
  );
}

function SignIn() {
  const button = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState<{text: string; warning?: boolean}>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!button.current) return;
    renderGoogleButton(button.current, credential => {
      setBusy(true);
      setNote({text: "Signing in..."});
      signInWithGoogle(credential).then(() => setNote(undefined), (err: unknown) => {
        console.error(err);
        setNote({text: `Couldn't sign in: ${err instanceof Error ? err.message : String(err)}`, warning: true});
      }).finally(() => setBusy(false));
    }).catch((err: unknown) => setNote({text: err instanceof Error ? err.message : String(err), warning: true}));
  }, []);

  return (
    <div className="modal-body">
      <p className="share-note">
        An account is optional: everything works without one, with your projects saved in this browser.
        Signed in, they're also kept in your account, so they open on any device you sign in on,
        and you can share one by a live link that shows it as you change it.
      </p>
      <div ref={button} className="account-google" aria-busy={busy}/>
      {note && <p className={note.warning ? "share-note is-warning" : "share-note"} aria-live="polite">{note.text}</p>}
      <p className="share-note account-small">
        Signing in shares your name, email address and profile picture from Google with Perfboard Designer. Nothing
        else is read from your Google account, and you can delete your account here at any time.{" "}
        <a href="../privacy/" target="_blank" rel="noopener">Privacy policy</a>
      </p>
    </div>
  );
}

function syncText(syncing: boolean, problem: string | undefined, syncedAt: number | undefined): string {
  if (syncing) return "Saving to your account...";
  if (problem) return `Not in step with your account: ${problem} Your projects are safe in this browser, and are sent once it can be reached.`;
  if (syncedAt) return `In step with your account, as of ${new Date(syncedAt).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}.`;
  return "Checking your account...";
}

function SignedIn({onClose}: {onClose: () => void}) {
  const user = useEditor(() => AccountState.user);
  const syncing = useEditor(() => AccountState.syncing);
  const problem = useEditor(() => AccountState.problem);
  const syncedAt = useEditor(() => AccountState.syncedAt);
  const kept = useEditor(() => (AccountState.user ? linkedProjectIds(AccountState.user.email).length : 0));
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
        <p className="share-note">
          {kept === 1 ? "1 project in this browser is" : `${kept} projects in this browser are`} kept in your account too.
          New projects are kept there as you make them; others can be added from the Projects dialog.
        </p>
        <p className={problem ? "share-note is-warning" : "share-note"} aria-live="polite">{syncText(syncing, problem, syncedAt)}</p>
        <EmailChoice/>
        <div className="account-actions">
          <button className="btn" disabled={busy || syncing} onClick={() => void syncNow()}>Sync now</button>
          {user.admin && <button className="btn" onClick={() => openDialog({kind: "users"})}>Users and stats...</button>}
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
