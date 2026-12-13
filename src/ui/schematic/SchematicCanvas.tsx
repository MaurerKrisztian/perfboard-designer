import {useEffect, useRef} from "react";
import {attachSchematic} from "../../features/schematic/schematic-editor";

// The schematic itself: a canvas filling its pane, which the editor core draws on and takes input
// from (attachSchematic), as the board's (BoardCanvas.tsx). It sizes its pixels to the pane itself.
export function SchematicCanvas() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!canvas.current) return;
    return attachSchematic(canvas.current);
  }, []);
  return <canvas id="schematicCanvas" className="schematic-canvas" ref={canvas} aria-label="Schematic"/>;
}
