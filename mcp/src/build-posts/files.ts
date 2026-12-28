import {PostsDatabase} from "./database";
import {BuildPostsOn, storageLimit} from "./env";
import {randomId} from "./random-id";

// A post's files in the bucket, each under its post's id: its photos, the board and the board's
// pictures. A file never changes once it's there: a changed post gets new files with new names, so a
// browser may keep one for good.

const TYPES = {
  jpg: "image/jpeg", webp: "image/webp", png: "image/png", svg: "image/svg+xml; charset=utf-8", json: "application/json; charset=utf-8",
} as const;
export type FileType = keyof typeof TYPES;

const FILE_NAME = /^[a-z]{3,12}-[a-z0-9]{10}\.(jpg|webp|png|svg|json)$/;
export const isFileName = (name: string) => FILE_NAME.test(name);
export const contentType = (name: string) => TYPES[name.slice(name.lastIndexOf(".") + 1) as FileType];

// Nobody can guess a name, so a file can't be found but through its post.
export const newFileName = (kind: string, type: FileType) => `${kind}-${randomId(10)}.${type}`;

export interface NewFile {
  name: string;
  data: Uint8Array | string;
}

const keyOf = (postId: string, name: string) => `${postId}/${name}`;

// How much all the posts' files take, from the sizes noted as they were stored.
export async function storedBytes(env: BuildPostsOn): Promise<number> {
  return (await new PostsDatabase(env).first<{bytes: number}>("SELECT coalesce(sum(bytes), 0) AS bytes FROM storedFiles"))?.bytes ?? 0;
}

// Stores a post's new files, or none of them and says false if that would take the site past its storage limit.
// Their sizes are noted first, checked in the same statement, so posts sent at once can't get past it together.
// What goes wrong after that can only leave too much noted, never too little.
export async function putFiles(env: BuildPostsOn, postId: string, files: NewFile[]): Promise<boolean> {
  if (!files.length) return true;
  const sizes = files.map(({name, data}) => ({name, bytes: typeof data === "string" ? new TextEncoder().encode(data).length : data.length}));
  const noted = await new PostsDatabase(env).run(
    `INSERT INTO storedFiles (postId, name, bytes) SELECT ?, json_extract(value, '$.name'), json_extract(value, '$.bytes') FROM json_each(?)
      WHERE (SELECT coalesce(sum(bytes), 0) FROM storedFiles) + ? <= ?`,
    postId, JSON.stringify(sizes), sizes.reduce((sum, {bytes}) => sum + bytes, 0), storageLimit(env));
  if (!noted) return false;
  const stored = await Promise.allSettled(files.map(({name, data}) => env.BUILDS_FILES.put(keyOf(postId, name), data, {httpMetadata: {contentType: contentType(name)}})));
  const failed = stored.find((result): result is PromiseRejectedResult => result.status === "rejected");
  if (failed) {
    await deleteFiles(env, postId, files.map(({name}) => name)).catch(() => undefined);
    throw failed.reason;
  }
  return true;
}

export const getFile = (env: BuildPostsOn, postId: string, name: string) => env.BUILDS_FILES.get(keyOf(postId, name));

export async function readTextFile(env: BuildPostsOn, postId: string, name: string): Promise<string | undefined> {
  const file = await getFile(env, postId, name);
  return file ? new Response(file.body).text() : undefined;
}

export async function deleteFiles(env: BuildPostsOn, postId: string, names: string[]): Promise<void> {
  if (!names.length) return;
  await env.BUILDS_FILES.delete(names.map(name => keyOf(postId, name)));
  await new PostsDatabase(env).run("DELETE FROM storedFiles WHERE postId = ? AND name IN (SELECT value FROM json_each(?))", postId, JSON.stringify(names));
}

// Every file of a post that's gone for good.
export async function deleteAllFiles(env: BuildPostsOn, postId: string): Promise<void> {
  let cursor: string | undefined;
  do {
    const page = await env.BUILDS_FILES.list({prefix: `${postId}/`, ...(cursor ? {cursor} : {})});
    if (page.objects.length) await env.BUILDS_FILES.delete(page.objects.map(object => object.key));
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  await new PostsDatabase(env).run("DELETE FROM storedFiles WHERE postId = ?", postId);
}
