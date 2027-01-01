import {useCallback, useEffect, useState} from "react";
import {syncNow} from "../../features/account/account-sync";
import {loadOwnPosts, loadPublishedBuild} from "../../features/build-posts/build-posts";
import {openProject} from "../../features/project/current-project";
import {
  createStoredProject, getStoredProject, listStoredProjects, readProjectPost, readSyncRecord, unusedProjectName, writeProjectPost,
} from "../../features/project/project-store";
import type {EditablePost, OwnPost} from "../../project-file/build-post";
import {AccountState} from "../../state/AccountState";
import {ProjectState} from "../../state/ProjectState";
import {Modal} from "../components/Modal";
import {GoogleButton} from "../dialogs/SignInDialog";
import {useEditor} from "../hooks/use-editor";

function original(post: OwnPost, account: string) {
  const project = post.projectId ? getStoredProject(post.projectId)
    : listStoredProjects().find(item => readProjectPost(item.id).id === post.id);
  if (!project) return;
  const sync = readSyncRecord(project.id);
  if (sync && sync.account !== account) throw new Error("This project belongs to another account in this browser.");
  return project;
}

export function OriginalBuildDialog({postId, onClose}: {postId: string; onClose: () => void}) {
  const status = useEditor(() => AccountState.status);
  const account = useEditor(() => AccountState.user?.email);
  return (
    <Modal title="Open original project" onClose={onClose}>
      {status === "signed-in" && account ? <FindProject key={account} account={account} postId={postId} onClose={onClose}/>
        : <div className="modal-body">{status === "checking" ? "Checking your account…" : <>
          <p>Sign in with the account that published this build to open the original project.</p>
          <GoogleButton source="publish"/>
        </>}</div>}
    </Modal>
  );
}

function FindProject({account, postId, onClose}: {account: string; postId: string; onClose: () => void}) {
  const [snapshot, setSnapshot] = useState<EditablePost>();
  const [error, setError] = useState<string>();
  const [attempt, retry] = useState(0);
  const fail = (err: unknown) => setError(err instanceof Error ? err.message : "Could not open this project.");
  const open = useCallback((id: string) => {
    if (ProjectState.current?.id === id || openProject(id)) onClose();
    else setError("The original project couldn’t be opened. Your current board is unchanged.");
  }, [onClose]);

  useEffect(() => {
    let active = true;
    const current = () => active && AccountState.user?.email === account;
    async function find() {
      const own = await loadOwnPosts();
      if (!current()) return;
      const post = own.posts.find(item => item.id === postId);
      if (!post) throw new Error("This build isn’t in your account. Sign in with the account that published it.");
      const local = original(post, account);
      if (local) return open(local.id);
      // A new device may still be downloading the original, including private edits.
      await syncNow();
      if (!current()) return;
      const synced = original(post, account);
      if (synced) return open(synced.id);
      if (AccountState.problem) throw new Error("Couldn’t check your synced projects. " + AccountState.problem);
      const latest = await loadPublishedBuild(postId);
      if (current()) setSnapshot(latest);
    }
    void find().catch((err: unknown) => { if (current()) fail(err); });
    return () => { active = false; };
  }, [account, postId, attempt, open]);

  const restore = (post: EditablePost) => {
    if (AccountState.user?.email !== account) return;
    try {
      const existing = original(post, account);
      if (existing) return open(existing.id);
      const project = createStoredProject(unusedProjectName(post.title), JSON.stringify(post.board), post.projectId);
      writeProjectPost(project.id, {...readProjectPost(project.id), id: post.id});
      open(project.id);
    } catch (err) {
      fail(err);
    }
  };

  if (error) return <div className="modal-body">
    <p role="alert">{error}</p>
    <button className="btn" onClick={() => { setError(undefined); setSnapshot(undefined); retry(attempt + 1); }}>Try again</button>
  </div>;
  if (!snapshot) return <div className="modal-body" role="status">Looking for your original project…</div>;
  return <>
    <div className="modal-body">
      <strong>{snapshot.title} · Published v{snapshot.revision ?? 1}</strong>
      <p>We couldn’t find the original in this browser or your synced projects. Restore the last published board as a linked project?</p>
      <p>Your public build, comments and version history stay unchanged. Private notes and unpublished edits aren’t in the published version.</p>
    </div>
    <div className="modal-footer">
      <button className="btn" onClick={onClose}>Cancel</button>
      <button className="btn-primary" onClick={() => restore(snapshot)}>Restore from published version</button>
    </div>
  </>;
}
