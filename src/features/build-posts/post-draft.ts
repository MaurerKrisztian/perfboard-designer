import {EditablePost, POST_LIMITS, publicBoard, tidyPostText} from "../../project-file/build-post";
import type {ProjectFile} from "../../project-file/project-file";
import {readProjectFile} from "../../project-file/read-project-file";
import type {DraftPhoto, PostDraft} from "../../state/BuildPostState";
import type {ProjectPost} from "../project/project-store";

// Opening My builds needn't change the project in the editor. Only the original project
// supplies its board by default and contributes saved text or photos added while signed out.
export function editDraft(post: EditablePost, project: string | undefined, known: ProjectPost, open?: PostDraft): PostDraft {
  const own = !!project && (post.projectId === project || known.id === post.id);
  if (open?.post?.id === post.id) {
    // Following "Open project" within the dialog must keep the edits made so far.
    // Keep the draft's original snapshot and edit timestamp even if a newer post was just fetched.
    return {...open, projectId: own ? project : undefined, updateBoard: own && (!open.projectId || open.updateBoard)};
  }
  const words = tidyPostText({...post, ...(own && known.draft ? known.draft : {})});
  const published = post.photos.map(({url, smallUrl, ...photo}): DraftPhoto => ({
    key: photo.name, url: url || smallUrl, width: photo.width, height: photo.height, caption: photo.caption ?? "",
    ...(photo.render ? {render: {pose: own ? known.pose : undefined}} : {}),
    sent: {published: photo},
  }));
  const added = own && open && !open.post && open.projectId === project ? open.photos.filter(photo => !photo.render) : [];
  return {
    ...words, post, ...(own ? {projectId: project} : {}), updateBoard: own,
    photos: [...added, ...published].slice(0, POST_LIMITS.photos),
  };
}

// The board to use for previews, part mentions, suggestions and new 3D pictures.
export function draftBoard(draft: PostDraft, current: ProjectFile): ProjectFile {
  return draft.post && !draft.updateBoard ? draft.post.board : current;
}

// Compare the public snapshot using the same conversion as the server. Another device or a
// copy of the project may have updated the post since this browser last published it.
export function boardChanged(post: EditablePost, current: ProjectFile): boolean {
  return boardSnapshot(current) !== boardSnapshot(post.board);
}

export function boardSnapshot(file: ProjectFile): string {
  return JSON.stringify(normalizedBoard(file));
}

export function normalizedBoard(file: ProjectFile): ProjectFile {
  return publicBoard(readProjectFile(publicBoard(file)).project);
}

export function sendsBoard({post, updateBoard}: PostDraft, file: ProjectFile): boolean {
  return !post || (updateBoard && boardChanged(post, file));
}
