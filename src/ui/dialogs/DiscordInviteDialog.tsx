import {useEffect, useRef} from "react";
import {Modal} from "../components/Modal";
import {readStored, writeStored} from "../lib/local-storage";
import {dialogStore, openDialog} from "./dialog-store";
import {hasSeenTour} from "./TourDialog";
import {openQuestion} from "../../features/ask-dialog";
import {reportUsage} from "../../features/analytics";

// An invitation to the Perfboard Designer Discord server, asked once (localStorage
// `discord_invite_seen`). Never on a visitor's first visit, which is the tour's, and never over
// another dialog or question: a little while after the editor opens on a later visit, or as soon
// after that as nothing else is open. Shown once is seen, however it's closed; Help › Join the
// Discord is always there.

export const DISCORD_INVITE_URL = "https://discord.gg/tYYMgDhYC2";

const SEEN_KEY = "discord_invite_seen";
// Long enough that a board opened from a link is seen first.
const DELAY_MS = 20_000;
// How often to look again while something else is open.
const RETRY_MS = 5_000;

// Starts the wait for the invitation, if it's still to be shown; the returned function stops it.
// Call it after showTourOnFirstVisit(), which marks the tour seen only once it opens.
export function offerDiscordInvite(): (() => void) | undefined {
  if (readStored(SEEN_KEY, false) || !hasSeenTour()) return;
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
