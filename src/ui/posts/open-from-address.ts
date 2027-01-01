import {POST_ID} from "../../project-file/build-post";
import {PUBLISHING} from "../../features/build-posts/build-posts";
import {openDialog} from "../dialogs/dialog-store";
import {openPublishDialog} from "./PublishDialog";

// The builds site's links into the editor (mcp/src/build-posts/site/site.ts): #publish opens the Publish dialog on
// the open project, #my-builds lists your posts and #edit-build=<id> opens one for editing.

function openAsked() {
  if (!PUBLISHING) return;
  const original = location.hash.match(/^#open-build=(.+)$/)?.[1];
  if (original && POST_ID.test(original)) {
    history.replaceState(null, "", location.pathname + location.search);
    openDialog({kind: "original-build", postId: original});
    return;
  }
  const id = location.hash.match(/^#edit-build=(.+)$/)?.[1];
  const edit = id && POST_ID.test(id) ? id : undefined;
  if (!edit && location.hash !== "#publish" && location.hash !== "#my-builds") return;
  const publish = location.hash === "#publish";
  // Off the address bar, so reloading the page doesn't open it again.
  history.replaceState(null, "", location.pathname + location.search);
  if (publish || edit) openPublishDialog("link", edit);
  else openDialog({kind: "my-builds"});
}

export function openFromAddress(): () => void {
  openAsked();
  window.addEventListener("hashchange", openAsked);
  return () => window.removeEventListener("hashchange", openAsked);
}
