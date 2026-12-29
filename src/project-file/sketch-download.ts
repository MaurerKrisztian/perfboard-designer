import type {Program} from "./programs";
import {zipped} from "./zip";

// A program as the Arduino IDE opens it, to load it into the real board: its sketch, or with other files a
// zip of the folder they're in. The IDE wants the sketch and its folder to have one name.

export interface SketchDownload {
  name: string;
  type: string;
  data: string | Uint8Array;
}

/** `project`: what the project is called, `ref` the part's. */
export function sketchDownload({code, files}: Program, project: string, ref: string): SketchDownload {
  const title = project.normalize("NFKD").replace(/[^A-Za-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  const base = `${title || "sketch"}_${ref.replace(/[^A-Za-z0-9]+/g, "")}`;
  let name = base;
  const taken = new Set(files?.map(file => file.name.toLowerCase()));
  for (let suffix = 2; taken.has(`${name.toLowerCase()}.ino`); suffix++) name = `${base}_${suffix}`;
  if (!files?.length) return {name: `${name}.ino`, type: "text/plain", data: code};
  const all = new Map([[`${name}/${name}.ino`, code], ...files.map(file => [`${name}/${file.name}`, file.code] as const)]);
  return {name: `${name}.zip`, type: "application/zip", data: zipped(all)};
}
