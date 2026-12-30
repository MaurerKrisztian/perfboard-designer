import {CanvasTexture, DoubleSide, Mesh, PlaneGeometry, ShadowMaterial, SRGBColorSpace, Texture} from "three";
import {BENCH_COLOR} from "./board-stage";
import type {BoardFrame} from "./scene-kit";

// What a board that's only to be looked at stands before (turntable.ts, and the build video's film,
// src/build-video/): light behind it, and a table under it for its shadow to fall on.

// How far below the board its shadow falls, in mm: the board floats a little over it, so there's a shadow to see.
const SHADOW_DROP = 16;

/** The light behind the board, from its middle out: brighter there, the bench's own colour at the edges.
 *  `across`: where the board is, from 0 at the left to 1. */
export function backdrop(width: number, height: number, [middle, between, edge] = ["#34564a", "#1a2f26", BENCH_COLOR], across = 0.5): Texture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return new CanvasTexture(canvas);
  const glow = ctx.createRadialGradient(width * across, height * 0.47, 10, width * across, height / 2, Math.max(width, height) * 0.645);
  glow.addColorStop(0, middle);
  glow.addColorStop(0.5, between);
  glow.addColorStop(1, edge);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The table a board floats over, of which only its shadow shows. */
export function shadowTable({width, depth}: BoardFrame): Mesh<PlaneGeometry, ShadowMaterial> {
  const size = Math.hypot(width, depth) * 4;
  const table = new Mesh(new PlaneGeometry(size, size), new ShadowMaterial({opacity: 0.5, side: DoubleSide}));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -SHADOW_DROP;
  table.receiveShadow = true;
  return table;
}
