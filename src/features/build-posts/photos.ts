import {POST_LIMITS} from "../../project-file/build-post";
import {compressed, decode, PhotoError, scaled} from "./image-compression";
export {compressed, PhotoError} from "./image-compression";

// Photos made ready to publish, here in the browser: the right way up, in two sizes and compressed, so a
// phone's 12 MB picture goes as a few hundred KB. They're drawn anew, which leaves behind everything a camera
// writes into a photo, such as where it was taken: none of that is ever sent.

export interface ReadyPhoto {
  file: Blob;
  small: Blob;
  width: number;
  height: number;
}

// What the server takes at least (mcp/src/build-posts/publish.ts).
const MIN_SIDE = 200;

export async function readyPhoto(source: Blob): Promise<ReadyPhoto> {
  const image = await decode(source);
  const {naturalWidth, naturalHeight} = image;
  if (Math.min(naturalWidth, naturalHeight) < MIN_SIDE) throw new PhotoError(`That picture is too small: it needs at least ${MIN_SIDE} pixels a side.`);
  const large = scaled(image, naturalWidth, naturalHeight, POST_LIMITS.photoSide);
  const small = scaled(large, large.width, large.height, POST_LIMITS.smallPhotoSide);
  return {
    file: await compressed(large, POST_LIMITS.photoBytes), small: await compressed(small, POST_LIMITS.smallPhotoBytes),
    width: large.width, height: large.height,
  };
}
