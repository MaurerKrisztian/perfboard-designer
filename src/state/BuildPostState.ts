import type {EditablePost, OwnPosts, PostPhoto, PostText} from "../project-file/build-post";
import type {BoardPose} from "../viewer-3d/turntable";

// The builds this account has published, and the one being written (src/features/build-posts/).

// A picture of the post being written: a new one with its two copies ready to send, or one that's published already.
export interface DraftPhoto {
  // Stays the same while it's moved about.
  key: string;
  // What shows it: a blob's address, or the file's on the builds site.
  url: string;
  width: number;
  height: number;
  caption: string;
  // The editor's own 3D picture of the board: where from, and of which board (its fingerprint, if known), to take it
  // again once that has changed.
  render?: {pose?: BoardPose; board?: string};
  sent: {file: Blob; small: Blob} | {published: PostPhoto};
}

export interface PostDraft extends PostText {
  revisionNote?: string;
  // The published build being changed; absent for a new one.
  post?: EditablePost;
  // The project it's about, when that's the one that's open: its board goes with the post.
  projectId?: string;
  photos: DraftPhoto[];
  // Whether the published board is replaced by the project's as it is now.
  updateBoard: boolean;
}

export class BuildPostState {
  // What the account has published; undefined until it's been asked.
  static own?: OwnPosts;
  // Why it couldn't be asked last time.
  static problem?: string;
  static draft?: PostDraft;
  static saveStatus: "idle" | "saving" | "saved" | "error" = "idle";
  // A picture being made ready, or the 3D one being taken.
  static preparing = 0;
}
