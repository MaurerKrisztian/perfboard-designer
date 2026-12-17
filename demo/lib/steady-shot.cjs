// During a slow continuous orbit a WebGL mesh can disappear for a frame. Compare
// small luma images on both sides: motion or a fade continues, a dropout reverses.
// Only use on uninterrupted title shots, never UI actions or chapter transitions.
const { execFileSync } = require("child_process");

function dropoutFrames(clip, fps, threshold) {
  const size = 160 * 90;
  const raw = execFileSync("ffmpeg", [
    "-v", "error", "-threads", "3", "-i", clip, "-vf", `fps=${fps},scale=160:90:flags=area,format=gray`,
    "-f", "rawvideo", "pipe:1",
  ], { maxBuffer: size * fps * 60 });
  function difference(a, b) {
    let sum = 0;
    for (let i = 0; i < size; i++) sum += Math.abs(raw[a * size + i] - raw[b * size + i]);
    return sum / size;
  }

  const count = raw.length / size;
  const changes = Array.from({ length: count - 1 }, (_, i) => difference(i, i + 1));
  const drop = [];
  for (let i = 1; i < changes.length; i++) {
    // Both jumps must be larger than the movement across the gap.
    const jump = Math.min(changes[i - 1], changes[i]);
    if (jump > threshold && jump - difference(i - 1, i + 1) > threshold) drop.push(i);
  }
  return drop;
}

module.exports = { dropoutFrames };
