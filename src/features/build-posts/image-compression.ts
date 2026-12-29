// A photo that can't be used, and why, in words for whoever picked it.
export class PhotoError extends Error {}

export async function decode(source: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(source);
  try {
    // An <img> turns a photo the right way up by itself, and reads whatever this browser can (HEIC in Safari).
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } catch {
    throw new PhotoError("This browser can't read that picture. Save it as a JPEG or PNG and try again.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

function drawn(source: CanvasImageSource, width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoError("This browser couldn't make the picture smaller.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// Scaled so its longer side is at most `side`. By halves on the way down: one big step loses fine detail,
// which on a photo of a board is most of it.
export function scaled(source: CanvasImageSource, width: number, height: number, side: number): HTMLCanvasElement {
  const scale = Math.min(1, side / Math.max(width, height));
  const [toWidth, toHeight] = [width * scale, height * scale];
  let from = source;
  while (width > toWidth * 2) {
    width /= 2;
    height /= 2;
    from = drawn(from, width, height);
  }
  return drawn(from, toWidth, toHeight);
}

const encoded = (canvas: HTMLCanvasElement, type: string, quality: number) => new Promise<Blob>((resolve, reject) => {
  canvas.toBlob(blob => blob ? resolve(blob) : reject(new PhotoError("This browser couldn't save the picture.")), type, quality);
});

// As a file of at most `most` bytes: WebP, or JPEG from a browser that can't write that (it hands back a PNG).
export async function compressed(canvas: HTMLCanvasElement, most: number, type = "image/webp"): Promise<Blob> {
  for (let quality = 0.86; ; quality -= 0.12) {
    let blob = await encoded(canvas, type, quality);
    if (blob.type !== type) blob = await encoded(canvas, "image/jpeg", quality);
    if (blob.size <= most) return blob;
    if (quality < 0.4) throw new PhotoError("That picture is too big, even made smaller.");
  }
}

