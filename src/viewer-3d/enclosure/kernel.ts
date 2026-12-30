import Module from "manifold-3d";
import wasmUrl from "manifold-3d/manifold.wasm?url";

export const kernel = Module({locateFile: () => wasmUrl}).then(cad => {
  cad.setup();
  return cad;
});
