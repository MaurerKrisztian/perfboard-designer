import {PUBLISHING} from "../../features/build-posts/build-posts";
import {openDialog} from "../dialogs/dialog-store";
import {openPublishDialog} from "./PublishDialog";

// The builds site's links into the editor (mcp/src/build-posts/site/site.ts): #publish opens the Publish dialog on
// whichever project is open, #my-builds the builds of whoever is signed in.

function openAsked() {
  if (!PUBLISHING || (location.hash !== "#publish" && location.hash !== "#my-builds")) return;
  const publish = location.hash === "#publish";
  // Off the address bar, so reloading the page doesn't open it again.
  history.replaceState(null, "", location.pathname + location.search);
  if (publish) openPublishDialog("link");
  else openDialog({kind: "my-builds"});
}

export function openFromAddress(): () => void {
  openAsked();
  window.addEventListener("hashchange", openAsked);
  return () => window.removeEventListener("hashchange", openAsked);
}
