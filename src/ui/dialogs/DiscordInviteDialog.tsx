import {useEffect, useRef} from "react";
import {Modal} from "../components/Modal";
import {readStored, writeStored} from "../lib/local-storage";
import {dialogStore, openDialog} from "./dialog-store";
import {openQuestion} from "../../features/ask-dialog";
import {reportUsage} from "../../features/analytics";

// An invitation to the Perfboard Designer Discord server, asked once (localStorage
// `discord_invite_seen`): after six minutes in the editor, on any visit (the first one too), or as
// soon after that as nothing else is open, never over another dialog (the demo video a first visit
// opens) or question. A visit cut shorter starts the wait again next time. Shown once is seen,
// however it's closed; Help › Join the Discord is always there.

export const DISCORD_INVITE_URL = "https://discord.gg/tYYMgDhYC2";

const SEEN_KEY = "discord_invite_seen";
// Long enough to have tried the editor first.
const DELAY_MS = 6 * 60_000;
// How often to look again while something else is open.
const RETRY_MS = 5_000;

// Starts the wait for the invitation, if it's still to be shown; the returned function stops it.
export function offerDiscordInvite(): (() => void) | undefined {
  if (readStored(SEEN_KEY, false)) return;
  let timer: ReturnType<typeof setTimeout>;
  const offer = () => {
    if (readStored(SEEN_KEY, false)) return;
    if (dialogStore.get().open || openQuestion()) timer = setTimeout(offer, RETRY_MS);
    else openDialog({kind: "discord"});
  };
  timer = setTimeout(offer, DELAY_MS);
  return () => clearTimeout(timer);
}

export function DiscordInviteDialog({onClose}: {onClose: () => void}) {
  const join = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    writeStored(SEEN_KEY, true);
    reportUsage({name: "discord_invite"});
    join.current?.focus();
  }, []);

  return (
    <Modal title="Join us on Discord" className="discord-card" onClose={onClose}>
      <div className="modal-body discord-body">
        <p className="discord-text">
          Perfboard Designer has a Discord server. Show your boards and builds, ask about circuits and
          soldering, and tell us what's broken or missing in the editor.
        </p>
        <p className="discord-note">You'll find it in the Help menu too.</p>
      </div>
      <div className="modal-footer">
        <button type="button" className="btn-quiet" onClick={onClose}>Not now</button>
        <a ref={join} className="btn btn-accent" href={DISCORD_INVITE_URL} target="_blank" rel="noopener"
          onClick={() => {
            reportUsage({name: "discord_join", opened_by: "popup"});
            onClose();
          }}>
          Join the Discord
        </a>
      </div>
    </Modal>
  );
}
