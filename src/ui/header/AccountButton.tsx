import {AccountState} from "../../state/AccountState";
import {ACCOUNTS} from "../../features/account/account-api";
import {newReactions} from "../../features/build-posts/build-posts";
import {useEditor} from "../hooks/use-editor";
import {Icon} from "../components/Icon";
import {cx} from "../lib/class-names";
import {openDialog} from "../dialogs/dialog-store";

// The header's account button, where accounts are on: Sign in, or the signed-in account (its
// initial), with a dot while projects are being sent, a warning colour when they can't be, and how many
// reactions their published builds have had since they last looked.
export function AccountButton() {
  const status = useEditor(() => AccountState.status);
  const email = useEditor(() => AccountState.user?.email);
  const name = useEditor(() => AccountState.user?.name);
  const syncing = useEditor(() => AccountState.syncing);
  const problem = useEditor(() => AccountState.problem);
  const reactions = useEditor(newReactions);
  if (!ACCOUNTS) return null;

  if (status === "signed-out" || !email) {
    return (
      <button className="btn btn-quiet" title="Optional: sign in with Google to keep your projects in an account and share them"
        onClick={() => openDialog({kind: "account"})}>
        <Icon name="user"/><span className="btn-label">Sign in</span>
      </button>
    );
  }
  const state = problem ? `Signed in as ${email}. Not in step with your account: ${problem}`
    : syncing ? `Signed in as ${email}. Saving to your account...` : `Signed in as ${email}. Projects are saved to your account.`;
  const title = reactions ? `${reactions} new ${reactions === 1 ? "reaction" : "reactions"} to your builds. ${state}` : state;
  return (
    <button className={cx("account-btn", problem && "has-problem", syncing && "is-syncing")} title={title} aria-label={title}
      onClick={() => openDialog({kind: "account"})}>
      <span className="account-initial" aria-hidden="true">{(name || email).trim().charAt(0).toUpperCase()}</span>
      {reactions > 0 && <span className="account-news" aria-hidden="true">{reactions > 99 ? "99+" : reactions}</span>}
    </button>
  );
}
