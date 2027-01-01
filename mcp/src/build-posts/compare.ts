import {failure, json} from "../accounts/replies";
import {changesBetween, readProjectFile} from "../editor";
import type {BuildPostsOn} from "./env";
import {readTextFile} from "./files";
import type {Posts} from "./posts";

export async function compare(env: BuildPostsOn, posts: Posts, id: string, from: unknown, to: unknown) {
  const post = await posts.post(id);
  if (!post || post.hidden || post.status === "removed") return failure(404, "Build unavailable.");
  if (typeof from !== "number" || typeof to !== "number" || !Number.isInteger(from) || !Number.isInteger(to)
    || from < 1 || from >= to || to > post.revision) return failure(400, "Pick two different versions.");
  async function load(version: number) {
    const name = version === post!.revision ? post!.files.board : (await posts.db.first<{board: string}>(
      "SELECT board FROM boardRevisions WHERE postId = ? AND revision = ?", id, version))?.board;
    const text = name && await readTextFile(env, id, name);
    return text ? readProjectFile(JSON.parse(text)).project : undefined;
  }
  const [before, after] = await Promise.all([load(from), load(to)]);
  if (!before || !after) return failure(404, "Version unavailable.");
  return json(200, changesBetween(before, after, icon => COMPONENT_ICONS[icon]));
}
