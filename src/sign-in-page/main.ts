import {ACCOUNTS, type AccountUser, fetchAccount, SignedOutError, signInWithCredential, signOutOnServer} from "../features/account/account-api";
import {BUILDS_SITE} from "../features/project/hosted-project";
import {forgetGoogleChoice, renderGoogleButton} from "../ui/lib/google-sign-in";
import "./sign-in.css";

// Signing in for the builds site, which has no accounts of its own (docs/build-posts.md). Its pages open this one in a small
// window, which tells them and closes, or come here with #return=<their address>, to be sent back to. Opened by itself
// it says who's signed in, and signs them out. The designer isn't signed in by it: that would sync their projects.

const element = (id: string) => document.getElementById(id) as HTMLElement;
const status = element("status");
const words = (err: unknown) => err instanceof Error ? err.message : "Something went wrong. Try again in a minute.";

// Only to a page of the builds site, whatever the address asks for.
function returnAddress(): string | undefined {
  try {
    const {href} = new URL(new URLSearchParams(location.hash.slice(1)).get("return") ?? "");
    return BUILDS_SITE && href.startsWith(`${BUILDS_SITE}/`) ? href : undefined;
  } catch {
    return undefined;
  }
}

function signedIn(user: AccountUser) {
  const back = returnAddress();
  if (back) {
    location.replace(back);
    return;
  }
  if (window.opener && BUILDS_SITE) {
    (window.opener as Window).postMessage("signed-in", new URL(BUILDS_SITE).origin);
    window.close();
  }
  element("email").textContent = user.email;
  show("account");
}

function show(section: "guest" | "account", said = "") {
  for (const id of ["guest", "account"]) element(id).hidden = id !== section;
  status.textContent = said;
}

function askToSignIn(said = "") {
  show("guest", said);
  const failed = (err: unknown) => void (status.textContent = words(err));
  void renderGoogleButton(element("googleButton"), credential => {
    status.textContent = "Signing in…";
    void signInWithCredential(credential).then(signedIn).catch(failed);
  }, () => void (status.textContent = ""), new AbortController().signal).catch(failed);
}

element("signOut").addEventListener("click", () => {
  signOutOnServer(false).then(() => {
    forgetGoogleChoice();
    askToSignIn("You're signed out.");
  }).catch((err: unknown) => void (status.textContent = words(err)));
});

if (ACCOUNTS) {
  fetchAccount().then(signedIn, (err: unknown) => askToSignIn(err instanceof SignedOutError && err.reason === "signed-out" ? "" : words(err)));
} else {
  status.textContent = "Accounts are turned off in this copy of Perfboard Designer.";
}
