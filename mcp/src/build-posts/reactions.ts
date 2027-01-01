import type {BuildStanding, ReactionCounts, ReactionId} from "../editor";
import type {Statement} from "./database";
import type {Posts} from "./posts";

// The reactions to a post: one of each kind for an account, kept under its `sub`, which nobody is shown. Those from
// before it took an account are under a code of the browser that left them. They still count, and nobody can take them back.

// A post's reactions counted again, in an UPDATE of posts; `but`: which to leave out.
const recounted = (but = "") => {
  const left = `FROM reactions WHERE postId = posts.id${but}`;
  return `reactionTotal = (SELECT count(*) ${left}),
    reactions = (SELECT coalesce(json_group_object(kind, n), '{}') FROM (SELECT kind, count(*) AS n ${left} GROUP BY kind)),
    seenReactions = min(seenReactions, (SELECT count(*) ${left}))`; // One taken back is no longer among those its author has seen.
};

// How a post's reactions stand, and which are those of the account `sub`.
export async function standing(posts: Posts, id: string, sub: string | undefined): Promise<BuildStanding> {
  const [post, mine] = await Promise.all([
    posts.db.first<{reactions: string; owner: number}>(
      "SELECT reactions, authorId = (SELECT id FROM authors WHERE sub = ?) AS owner FROM posts WHERE id = ?", sub ?? null, id),
    sub ? posts.db.all<{kind: ReactionId}>("SELECT kind FROM reactions WHERE postId = ? AND visitor = ?", id, sub) : [],
  ]);
  return {...(post?.owner ? {owner: true} : {}), reactions: JSON.parse(post?.reactions ?? "{}") as ReactionCounts, mine: mine.map(({kind}) => kind), signedIn: !!sub};
}

export async function react(posts: Posts, id: string, sub: string, kind: ReactionId, on: boolean): Promise<void> {
  await posts.db.batch([
    on ? ["INSERT OR IGNORE INTO reactions (postId, visitor, kind, at) VALUES (?, ?, ?, ?)", id, sub, kind, Date.now()]
      : ["DELETE FROM reactions WHERE postId = ? AND visitor = ? AND kind = ?", id, sub, kind],
    [`UPDATE posts SET ${recounted()} WHERE id = ?`, id],
  ]);
}

// Takes back everything an account left, as it's being deleted.
export const reactionDeletion = (sub: string): Statement[] => [
  [`UPDATE posts SET ${recounted(" AND visitor != ?1")} WHERE id IN (SELECT postId FROM reactions WHERE visitor = ?1)`, sub],
  ["DELETE FROM reactions WHERE visitor = ?", sub],
];
