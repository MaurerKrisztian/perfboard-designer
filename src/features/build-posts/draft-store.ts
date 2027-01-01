import {tidyPostText} from "../../project-file/build-post";
import type {DraftPhoto, PostDraft} from "../../state/BuildPostState";

// Keep files in this browser. Never persist object URLs or an unrelated open board.
type SavedDraft = {
  words: ReturnType<typeof tidyPostText>;
  photos: Omit<DraftPhoto, "url">[];
  revision?: number;
  updateBoard: boolean;
  revisionNote?: string;
};

let database: Promise<IDBDatabase> | undefined;
function store() {
  database ??= new Promise<IDBDatabase>((resolve, reject) => {
    const open = indexedDB.open("perfboard-build-drafts", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("drafts");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => resolve(open.result);
  });
  return database;
}

export function draftKey({post, projectId}: Pick<PostDraft, "post" | "projectId">) {
  return post ? "post:" + post.id : projectId ? "project:" + projectId : undefined;
}

export async function writeDraft(key: string, draft?: PostDraft) {
  const db = await store();
  return new Promise<void>((resolve, reject) => {
    const tx = db.transaction("drafts", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    const drafts = tx.objectStore("drafts");
    if (!draft) drafts.delete(key);
    else {
      const saved: SavedDraft = {
        revision: draft.post?.updatedAt, revisionNote: draft.revisionNote, words: tidyPostText(draft), updateBoard: draft.updateBoard,
        photos: draft.photos.map(({key, width, height, caption, render, sent}) => ({key, width, height, caption, render, sent})),
      };
      drafts.put(saved, key);
    }
  });
}

export async function restoreDraft(draft: PostDraft): Promise<PostDraft> {
  const key = draftKey(draft);
  if (!key) return draft;
  const db = await store();
  const saved = await new Promise<SavedDraft | undefined>((resolve, reject) => {
    const read = db.transaction("drafts").objectStore("drafts").get(key);
    read.onerror = () => reject(read.error);
    read.onsuccess = () => resolve(read.result);
  });
  if (!saved || saved.revision !== draft.post?.updatedAt) return draft;
  const photos = saved.photos.flatMap(photo => {
    if ("file" in photo.sent) return [{...photo, url: URL.createObjectURL(photo.sent.file)}];
    const existing = draft.photos.find(item => item.key === photo.key);
    return existing ? [{...photo, url: existing.url}] : [];
  });
  // Only the original project may supply a replacement snapshot after a reload.
  const words = draft.post ? saved.words : draft;
  return {...draft, ...words, photos, revisionNote: saved.revisionNote, updateBoard: draft.updateBoard && saved.updateBoard};
}
