import {createHash, randomUUID} from "node:crypto";
import {mkdir, readFile, rename, rm, writeFile} from "node:fs/promises";
import {basename, join} from "node:path";

// Used by pack generation and the Node compiler tests. Concurrent test processes must
// never see a partially written ZIP. Only a verified download gets its final name.
export async function download(work, {url, sha256}) {
  const dir = join(work, "downloads");
  const path = join(dir, basename(new URL(url).pathname));
  const matches = bytes => createHash("sha256").update(bytes).digest("hex") === sha256;
  await mkdir(dir, {recursive: true});
  try {
    if (matches(await readFile(path))) return path;
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const response = await fetch(url, {signal: AbortSignal.timeout(60000)});
  if (!response.ok) throw new Error(`Could not download ${url} (HTTP ${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  if (!matches(bytes)) throw new Error(`Checksum mismatch for ${url}`);
  const temp = path + "." + randomUUID();
  try {
    await writeFile(temp, bytes);
    await rename(temp, path);
  } finally {
    await rm(temp, {force: true});
  }
  return path;
}
