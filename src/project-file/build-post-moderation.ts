import {BuildLabels, CommentStatus, PostPhoto, PostStatus, ReactionCounts, ReportReason} from "./build-post";

// Looking after build posts (docs/build-posts.md): what the moderation page (moderate/) and the server
// send each other. Pure, like the rest of this folder, and separate from build-post.ts as only the
// site's maintainers ever load it.

// What the server notices about a post, or a comment on one, by itself, for a moderator to weigh. None of it stops either.
export const POST_FLAGS = {
  links: "Links to other sites",
  words: "Words spam often uses",
  contact: "An email address or phone number",
  posing: "A name that looks official",
  duplicate: "The same board as another build",
  shouting: "Written in capitals",
  "no-photo": "No photo",
  short: "Little text",
  "new-author": "First build by this author",
} as const;
export type PostFlagKind = keyof typeof POST_FLAGS;

export interface PostFlag {
  kind: PostFlagKind;
  // The links, the words, the name, or the other build's address.
  detail?: string;
}

// Flags that make a post wait even when only suspicious ones do (BuildSettings.approval).
export const SUSPICIOUS_FLAGS: readonly PostFlagKind[] = ["links", "words", "contact", "posing", "duplicate", "shouting"];
export const isSuspicious = (flags: PostFlag[]) => flags.some(flag => SUSPICIOUS_FLAGS.includes(flag.kind));

export interface BuildSettings {
  // Whether people can publish and change builds. What's there stays as it is.
  open: boolean;
  // Which builds wait for a moderator: everyone's but trusted authors' ("all"), or only those a
  // suspicious flag is on ("flagged"), the others going live by themselves, to be looked at whenever.
  approval: "all" | "flagged";
  // How many readers' reports take a build, or a comment, off the site until a moderator has looked; 0 for never.
  reportLimit: number;
  // Which comments wait for a moderator: "none", or as `approval` says of builds; "off": nobody can write one. What's
  // there stays.
  comments: CommentRule;
}

export const COMMENT_RULES = ["none", "flagged", "all", "off"] as const;
export type CommentRule = typeof COMMENT_RULES[number];
export const isCommentRule = (value: unknown): value is CommentRule => COMMENT_RULES.includes(value as CommentRule);

// What all the builds' files take on the server, in bytes, and how much they may before nothing more is stored.
export interface BuildStorage {
  used: number;
  limit: number;
}

export const DEFAULT_BUILD_SETTINGS: BuildSettings = {open: true, approval: "flagged", reportLimit: 3, comments: "none"};

export interface PostReport {
  reason: ReportReason;
  note?: string;
  at: number;
}

export interface ModeratedAuthor {
  id: string;
  // Only admins see account identifiers and email addresses.
  sub?: string;
  email?: string;
  name: string;
  url: string;
  // Goes live without waiting.
  trusted: boolean;
  // Can't publish or comment, what they have hidden: here, or by the whole account's ban.
  blocked: boolean;
  banned: boolean;
  createdAt: number;
  // How many builds are live, and how many were taken down.
  live: number;
  removed: number;
  posts: number;
  // How many comments they've left.
  comments: number;
}

export interface ModeratedPost extends BuildLabels {
  id: string;
  url: string;
  title: string;
  summary: string;
  story: string;
  revisionNote?: string;
  tags: string[];
  built: boolean;
  photos: (PostPhoto & {url: string; smallUrl: string})[];
  // The board from above.
  board?: string;
  // The picture shown where its link is pasted.
  preview?: string;
  // "Stripboard, 24 × 18 holes".
  boardText: string;
  parts: number;
  wires: number;
  status: PostStatus;
  note?: string;
  flags: PostFlag[];
  // Changed since a moderator last looked.
  changed: boolean;
  featured: boolean;
  createdAt: number;
  updatedAt: number;
  publishedAt?: number;
  reviewedAt?: number;
  reports: PostReport[];
  reactions: ReactionCounts;
  views: number;
  opened: number;
  author: ModeratedAuthor;
}

// Which builds a list holds.
//   queue     waiting, and the ones on the site already that nobody has looked at since they were changed
//   reported  with reports nobody has dealt with
export const MODERATION_LISTS = ["queue", "reported", "live", "unlisted", "removed", "all"] as const;
export type ModerationList = typeof MODERATION_LISTS[number];

// How the builds stand: how many each list holds, how many of the queue's wait, and what readers did in all.
export interface ModerationCounts extends Record<ModerationList, number> {
  waiting: number;
  views: number;
  reactions: number;
  opened: number;
  // Comments to look at: waiting, or reported.
  comments: number;
}

export interface ModeratedPosts {
  posts: ModeratedPost[];
  // How many the list holds in all.
  total: number;
  counts: ModerationCounts;
  settings: BuildSettings;
}

// What a moderator does with one build or several (POST /admin/builds): each of these that's there.
export interface ModerationChange {
  ids: string[];
  status?: PostStatus;
  // A word to the author, shown with a build that's taken down.
  note?: string;
  featured?: boolean;
  // The reports are dealt with.
  closeReports?: boolean;
  // From now on this author's builds go live without waiting.
  trust?: boolean;
}

// How the builds were before a change, for taking it back (POST /admin/builds/undo).
export interface ModerationUndo {
  // When it was made: the reports it closed carry the same time.
  at: number;
  posts: {
    id: string;
    status: PostStatus;
    note: string | null;
    publishedAt: number | null;
    reviewedAt: number | null;
    featuredAt: number | null;
    // Whether their author was trusted, if the change touched that.
    trusted?: boolean;
  }[];
}

export interface ModerationResult {
  posts: ModeratedPost[];
  counts: ModerationCounts;
  undo?: ModerationUndo;
}

// ---- Comments

export interface ModeratedComment {
  images: string[];
  id: string;
  text: string;
  status: CommentStatus;
  flags: PostFlag[];
  createdAt: number;
  // When a moderator last looked.
  reviewedAt?: number;
  reports: PostReport[];
  // The build it's on, with the comment's own address there.
  post: {id: string; title: string; url: string};
  author: ModeratedAuthor;
}

// Which comments a list holds; "queue": waiting, or reported.
export const COMMENT_LISTS = ["queue", "live", "removed", "all"] as const;
export type CommentList = typeof COMMENT_LISTS[number];

export interface ModeratedComments {
  comments: ModeratedComment[];
  // How many the list holds in all.
  total: number;
  counts: ModerationCounts;
}

// What a moderator does with one comment or several (POST /admin/build-comments). Either answers its reports too, so
// one that's fine as it is, is put on the site again.
export interface CommentChange {
  ids: string[];
  status: "live" | "removed";
}

export type CommentChanged = Omit<ModeratedComments, "total">;

export interface ModerationLogEntry {
  at: number;
  who: string;
  action: string;
  postId?: string;
  title?: string;
  detail?: string;
}
