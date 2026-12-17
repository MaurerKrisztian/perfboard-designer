// Recording only. WebGL can occasionally omit a whole batch of meshes from a
// captured frame. Render the same camera pose until two readbacks agree, before
// returning control to the browser compositor. Leave the editor itself untouched.
const buffers = new WeakMap();

export function verifiedRender(renderer, scene, camera) {
  const gl = renderer.getContext();
  const width = gl.drawingBufferWidth;
  const height = gl.drawingBufferHeight;
  const size = width * height;
  let pair = buffers.get(renderer);
  if (!pair || pair[0].length !== size) {
    pair = [new Uint32Array(size), new Uint32Array(size)];
    buffers.set(renderer, pair);
  }
  for (let pass = 0; pass < 25; pass++) {
    renderer.render(scene, camera);
    const pixels = pair[pass % 2];
    gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(pixels.buffer));
    if (!pass) continue;
    const previous = pair[1 - pass % 2];
    // Allow isolated antialiasing differences.
    let changed = 0;
    for (let i = 0; i < size; i++) {
      if (pixels[i] !== previous[i] && ++changed > 60) break;
    }
    if (changed <= 60) return;
  }
  throw new Error("Could not verify the rendered 3D frame");
}
