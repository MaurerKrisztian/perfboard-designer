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
    return {...open, post, projectId: own ? project : undefined, updateBoard: own && (!open.projectId || open.updateBoard)};
  }
  const {title, summary, story, tags, author, built} = {...post, ...(own && known.draft ? tidyPostText(known.draft) : {})};
  const published = post.photos.map(({url, smallUrl, ...photo}): DraftPhoto => ({
    key: photo.name, url: smallUrl || url, width: photo.width, height: photo.height, caption: photo.caption ?? "",
    ...(photo.render ? {render: {pose: own ? known.pose : undefined}} : {}),
    sent: {published: photo},
  }));
  const added = own && open && !open.post && open.projectId === project ? open.photos.filter(photo => !photo.render) : [];
  return {
    title, summary, story, tags, author, built, post, ...(own ? {projectId: project} : {}), updateBoard: own,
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
  const snapshot = (file: ProjectFile) => JSON.stringify(publicBoard(readProjectFile(publicBoard(file)).project));
  return snapshot(current) !== snapshot(post.board);
}

export function sendsBoard({post, updateBoard}: PostDraft, file: ProjectFile): boolean {
  return !post || (updateBoard && boardChanged(post, file));
}
