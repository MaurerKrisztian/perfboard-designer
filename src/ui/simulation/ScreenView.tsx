import {useEffect, useRef} from "react";
import {shownSide} from "../../features/simulation/simulation-sides";
import type {ScreenLook} from "../../parts/screens";
import type {SimulationCircuit} from "../../simulation";
import {drawScreen} from "../../simulation-view";

// What a display shows, as large as the panel is wide: easier to read here than on the board, and the only
// place it's any size when the schematic shows. It keeps up with the circuit, a picture a frame.
export function ScreenView({circuit, screen, look}: {circuit: SimulationCircuit; screen: number; look: ScreenLook}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const {part, behind, columns, rows} = circuit.screens[screen];
  const {ref, name} = circuit.parts[part];
  useEffect(() => {
    const light = circuit.lights.findIndex(item => item.part === part && item.id === behind);
    let shown: unknown, next = 0;
    const draw = () => {
      next = requestAnimationFrame(draw);
      const frame = shownSide()?.runner.frame, ctx = canvas.current?.getContext("2d");
      const picture = frame?.screens[screen];
      if (!canvas.current || !ctx || !frame || !picture) return;
      const width = Math.round(canvas.current.clientWidth * devicePixelRatio);
      if (picture === shown && width === canvas.current.width) return;
      shown = picture;
      const scale = width / look.width;
      if (canvas.current.width !== width) {
        canvas.current.width = width;
        canvas.current.height = Math.round(look.height * scale);
      }
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      drawScreen(ctx, look, {columns, rows}, picture.dots, light < 0 ? 1 : frame.lights[light], scale);
    };
    draw();
    return () => cancelAnimationFrame(next);
  }, [behind, circuit, columns, look, part, rows, screen]);
  return <canvas ref={canvas} className="sim-display" style={{aspectRatio: `${look.width} / ${look.height}`}} role="img" aria-label={`What ${ref} (${name}) shows`}/>;
}
