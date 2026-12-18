import {useEffect, useRef, useState} from "react";
import {signInWithGoogle} from "../../features/account/account";
import {ACCOUNTS} from "../../features/account/account-api";
import {reportUsage, SignInSource} from "../../features/analytics";
import {openQuestion} from "../../features/ask-dialog";
import {readShareFragment} from "../../project-file/share-link";
import {AccountState} from "../../state/AccountState";
import {Modal} from "../components/Modal";
import {renderGoogleButton} from "../lib/google-sign-in";
import {readStored, writeStored} from "../lib/local-storage";
import {showDemoVideoOnFirstVisit} from "./DemoVideoDialog";
import {dialogStore, openDialog} from "./dialog-store";

// Capture the fragment before startup consumes it. Shared boards open without onboarding.
const openingShare = !!readShareFragment(location.hash);
const REMINDER_DELAY = 30 * 24 * 60 * 60 * 1000;
const WELCOME_KEY = "sign_in_welcome";

export function showWelcome() {
  if (openingShare || dialogStore.get().open || openQuestion() || AccountState.status !== "signed-out") return;
  if (!ACCOUNTS) return showDemoVideoOnFirstVisit();

  const seen = readStored<{at: number; reminded: boolean} | null>(WELCOME_KEY, null);
  if (seen && (seen.reminded || Date.now() - seen.at < REMINDER_DELAY)) return;
  // Count on display so a reload or closing the tab also respects the cooldown.
  writeStored(WELCOME_KEY, {at: Date.now(), reminded: !!seen});
  // Without persistent preferences, skip the automatic prompt rather than repeat it every visit.
  if (!readStored<{at: number} | null>(WELCOME_KEY, null)) return;
  openDialog({kind: "account", source: seen ? "reminder" : "welcome"});
}

export function GoogleButton({source}: {source: SignInSource}) {
  const button = useRef<HTMLDivElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const shown = useRef<SignInSource>(undefined);

  useEffect(() => {
    const element = button.current;
    if (!element) return;
    if (shown.current !== source) {
      shown.current = source;
      reportUsage({name: "login_prompt", sign_in_source: source, prompt_action: "shown"});
    }
    const controller = new AbortController();
    const failed = (err: unknown) => {
      if (!controller.signal.aborted) {
        setBusy(false);
        setError(err instanceof Error ? err.message : "Couldn’t sign in.");
      }
    };
    void renderGoogleButton(element, credential => {
      if (controller.signal.aborted) return;
      setBusy(true);
      void signInWithGoogle(credential, source).catch(failed);
    }, () => reportUsage({name: "login_prompt", sign_in_source: source, prompt_action: "google"}), controller.signal).catch(failed);
    return () => controller.abort();
  }, [source, attempt]);

  return (
    <div className="account-google" aria-live="polite">
      <div ref={button} hidden={!!error || busy}/>
      <span className="share-note google-loading">Loading Google sign-in…</span>
      {busy && "Signing in…"}
      {error && <span className="share-note is-warning">{error}{" "}
        <button className="share-text-btn" onClick={() => { setError(""); setAttempt(attempt + 1); }}>Retry</button>
      </span>}
    </div>
  );
}

export function SignInDialog({source, onClose}: {source: SignInSource; onClose: () => void}) {
  const finish = (action: "guest" | "dismiss" | "demo") => {
    reportUsage({name: "login_prompt", sign_in_source: source, prompt_action: action});
    if (action === "demo") openDialog({kind: "demo-video", firstVisit: source === "welcome"});
    else if (source === "projects") openDialog({kind: "projects", startNew: false});
    else onClose();
  };

  return (
    <Modal title="Perfboard Designer" className="signin-card" onClose={() => finish("dismiss")}>
      <div className="modal-body">
        <SyncChip/>
        <h2>Your boards, anywhere.</h2>
        <p>Sync across devices and share live links or snapshots.</p>
        <GoogleButton source={source}/>
        <button className="signin-guest" onClick={() => finish("guest")}>Continue as guest</button>
        <div className="signin-footer">
          <button onClick={() => finish("demo")}>
            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path fill="currentColor" d="M2 1v10l9-5z"/></svg>
            Watch demo
          </button>
          <a href="../privacy/" target="_blank" rel="noopener">Privacy policy</a>
        </div>
      </div>
    </Modal>
  );
}

function SyncChip() {
  return (
    <svg className="signin-chip" viewBox="0 0 400 126" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="pin" x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#98562d"/><stop offset=".45" stopColor="#ffd19e"/><stop offset="1" stopColor="#9b5b2c"/>
        </linearGradient>
        <linearGradient id="chip" x1="0" x2=".35" y1="0" y2="1">
          <stop stopColor="#30453c"/><stop offset="1" stopColor="#111d19"/>
        </linearGradient>
      </defs>
      {[0, 180].map(angle => (
        <g key={angle} transform={`rotate(${angle} 200 63)`}>
          <path stroke="#bd804e" strokeWidth="2" d="M166 42h-30l-20-20H78m88 34h-49L99 38H56L42 52H0m166 18h-62L86 88H47l-16 16H0m166-20h-34l-22 22H72"/>
          <path stroke="#487764" strokeWidth="2" d="M92 65H62L40 87H0m150 7-22 22H98m58-84-21-21h-22"/>
          {[42, 56, 70, 84].map(y => <rect key={y} x="150" y={y-4} width="14" height="8" rx="2" fill="url(#pin)"/>)}
          {[[78,22],[72,106],[92,65],[116,56],[47,88]].map(([x,y]) =>
            <circle key={x} cx={x} cy={y} r="4" fill="#10251d" stroke="#dfa16c" strokeWidth="2.5"/>)}
        </g>
      ))}
      <rect x="160" y="21" width="80" height="87" rx="10" fill="#080f0d" stroke="#446356"/>
      <rect x="164" y="24" width="72" height="76" rx="7" fill="url(#chip)" stroke="#486054"/>
      <circle cx="174" cy="34" r="2.6" fill="#0b1512"/>
      <circle cx="226" cy="34" r="3" fill="#9affc4" style={{filter: "drop-shadow(0 0 4px #5effa6)"}}/>
      <path d="M191 76a10 10 0 0 1-3-19.6 13 13 0 0 1 25 2 9 9 0 0 1-1 17.6Z" stroke="#edf2ec" strokeWidth="3" strokeLinejoin="round"/>
      <path d="m194 63 4 4 8-9" stroke="#95e5b3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
