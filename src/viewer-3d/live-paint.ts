import {
  AdditiveBlending, BackSide, BufferAttribute, BufferGeometry, CanvasTexture, DynamicDrawUsage, IUniform, MeshBasicMaterial, Points, ShaderMaterial,
  SpriteMaterial, SRGBColorSpace, Vector3,
} from "three";

// What a running circuit is painted with on the 3D board (live-circuit.ts): an edge round a wire, a trace
// on the board, the dots of a current, a lens lit from inside, a lamp's glow. Their colours come out as
// they're given, however the board round them is lit.

/** Red, green and blue, each from 0 to 255. */
export type LiveRgb = readonly [number, number, number];
/** A colour several paints have in common. */
export type SharedColor = IUniform<Vector3>;

export const sharedColor = (): SharedColor => ({value: new Vector3(1, 1, 1)});
export const setColor = ({value}: SharedColor, [r, g, b]: LiveRgb) => { value.set(r / 255, g / 255, b / 255); };

/** How big things look: how many CSS px a mm takes a mm from the camera, and how many of the canvas's
 *  own px one of those is. */
export const viewScale = () => ({perMm: {value: 1}, ratio: {value: 1}});
export type ViewScale = ReturnType<typeof viewScale>;

/** An edge round whatever wears it, `wide` mm, but never thinner on screen than a line. */
export function edgePaint(color: SharedColor, view: ViewScale, wide: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {color, perMm: view.perMm, wide: {value: wide}},
    vertexShader: `
      uniform float perMm;
      uniform float wide;
      void main() {
        vec4 at = modelViewMatrix * vec4(position, 1.0);
        at.xyz += normalize(normalMatrix * normal) * max(wide, 1.7 * -at.z / perMm);
        gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: `
      uniform vec3 color;
      void main() { gl_FragColor = vec4(color, 0.92); }`,
    // Its far side only, so it shows past the wire's outline and never over it.
    side: BackSide, transparent: true, depthWrite: false,
  });
}

/** A flat trace on the board's face. */
export function tracePaint(color: SharedColor, opacity: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {color, opacity: {value: opacity}},
    vertexShader: "void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 color; uniform float opacity; void main() { gl_FragColor = vec4(color, opacity); }",
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  });
}

/** A lens lit from inside: `hot`, from 0 to 1, where it faces the camera, white for 1, its own colour
 *  toward its edge. While it's off it's darkened by `dark`, or it would look half lit beside one that's on. */
export function lensPaint(color: SharedColor, level: IUniform<number>, {hot, dark}: {hot: number; dark: number}): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {color, level, hot: {value: hot}, dark: {value: dark}},
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        vec4 at = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalMatrix * normal;
        vView = -at.xyz;
        gl_Position = projectionMatrix * at;
      }`,
    fragmentShader: `
      uniform vec3 color;
      uniform float level;
      uniform float hot;
      uniform float dark;
      varying vec3 vNormal;
      varying vec3 vView;
      void main() {
        float facing = abs(dot(normalize(vNormal), normalize(vView)));
        float lit = min(level, 1.0);
        vec3 glowing = mix(color, vec3(1.0), hot * (0.2 + 0.65 * lit) * facing * facing * facing);
        gl_FragColor = vec4(mix(vec3(0.02, 0.03, 0.04), glowing, lit), mix(dark, 0.62 + 0.38 * facing, lit));
      }`,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
  });
}

/** A light or a segment of a digit, flat on a part whose model has none of its own there. */
export const spotPaint = () => new MeshBasicMaterial({toneMapped: false, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4});

/** The glow round a light or a segment lying on a part, on that part: it follows its shape, a bar `half`
 *  mm to either side of its middle along x, and fades out `reach` mm from it. */
export function haloPaint(color: SharedColor, level: IUniform<number>, half: number, reach: number): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {color, level, half_: {value: half}, reach: {value: reach}},
    vertexShader: "varying vec2 at; void main() { at = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `
      uniform vec3 color;
      uniform float level;
      uniform float half_;
      uniform float reach;
      varying vec2 at;
      void main() {
        float near = max(0.0, 1.0 - length(vec2(max(0.0, abs(at.x) - half_), at.y)) / reach);
        gl_FragColor = vec4(color, 0.75 * min(level, 1.0) * near * near * near);
      }`,
    blending: AdditiveBlending, transparent: true, depthWrite: false,
  });
}

// Light fades from its middle: strong in it, then a wide faint ring.
const FADES: [number, number][] = [[0, 1], [0.22, 0.62], [0.5, 0.22], [0.75, 0.06], [1, 0]];

export function glowTexture(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, strength] of FADES) fade.addColorStop(at, `rgba(255, 255, 255, ${strength})`);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, 128, 128);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/** The glow round a lamp: light in the eye rather than on the board, so nothing cuts it off. */
export const glowPaint = (map: CanvasTexture) => new SpriteMaterial({map, blending: AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, toneMapped: false});

const DOT: LiveRgb = [255, 233, 158];
const DOT_EDGE: LiveRgb = [20, 14, 4];
const DOT_RADIUS = 0.33;

/** The dots of every current, drawn at once. Each is nudged toward the camera, to show on the wire it's
 *  in (`lift` mm out from the middle of it, the farther the more it's looked along), and never gets too
 *  small to see. */
export class Dots {
  readonly points: Points<BufferGeometry, ShaderMaterial>;
  private room = 0;
  private count = 0;

  constructor(view: ViewScale) {
    const [color, edge] = [sharedColor(), sharedColor()];
    setColor(color, DOT);
    setColor(edge, DOT_EDGE);
    this.points = new Points(new BufferGeometry(), new ShaderMaterial({
      uniforms: {...view, color, edge, radius: {value: DOT_RADIUS}},
      vertexShader: `
        attribute float strength;
        attribute vec4 along;
        uniform float perMm;
        uniform float ratio;
        uniform float radius;
        varying float vStrength;
        varying float vSize;
        void main() {
          vec4 at = modelViewMatrix * vec4(position, 1.0);
          float scale = perMm / -at.z;
          vec3 sight = normalize(at.xyz);
          at.xyz -= sight * along.w / max(0.3, length(cross(sight, normalize(mat3(modelViewMatrix) * along.xyz))));
          gl_Position = projectionMatrix * at;
          vStrength = strength;
          vSize = 2.0 * max(1.9, radius * (0.75 + 0.4 * strength) * scale) * ratio;
          gl_PointSize = vSize;
        }`,
      fragmentShader: `
        uniform vec3 color;
        uniform vec3 edge;
        varying float vStrength;
        varying float vSize;
        void main() {
          float far = 2.0 * length(gl_PointCoord - 0.5);
          float soft = 2.0 / vSize;
          float whole = 1.0 - smoothstep(1.0 - soft, 1.0, far);
          float inside = 1.0 - smoothstep(0.74 - soft, 0.74, far);
          gl_FragColor = vec4(mix(edge, color, inside), whole * mix(0.5, 1.0, inside) * (0.35 + 0.65 * vStrength));
        }`,
      transparent: true, depthWrite: false,
    }));
    this.points.frustumCulled = false;
  }

  clear() {
    this.count = 0;
  }

  /** One so much of the way from `a` to `b`, along the wire it's in. */
  add(a: Vector3, b: Vector3, share: number, strength: number, lift: number) {
    if (this.count === this.room) this.grow();
    const {position, strength: strengths, along} = this.points.geometry.attributes as Record<string, BufferAttribute>;
    const [x, y, z] = [b.x - a.x, b.y - a.y, b.z - a.z];
    position.setXYZ(this.count, a.x + x * share, a.y + y * share, a.z + z * share);
    strengths.setX(this.count, strength);
    along.setXYZW(this.count++, x, y, z, lift);
  }

  // Twice the room, with what's there already.
  private grow() {
    const {geometry} = this.points;
    const room = Math.max(256, this.room * 2);
    const next = new BufferGeometry();
    for (const [name, size] of [["position", 3], ["strength", 1], ["along", 4]] as const) {
      const values = new Float32Array(room * size);
      const before = geometry.getAttribute(name) as BufferAttribute | undefined;
      if (before) values.set(before.array);
      next.setAttribute(name, new BufferAttribute(values, size).setUsage(DynamicDrawUsage));
    }
    geometry.dispose();
    this.points.geometry = next;
    this.room = room;
  }

  done() {
    const {geometry} = this.points;
    this.points.visible = this.count > 0;
    geometry.setDrawRange(0, this.count);
    for (const name of Object.keys(geometry.attributes)) geometry.attributes[name].needsUpdate = true;
  }

  dispose() {
    this.points.geometry.dispose();
    this.points.material.dispose();
  }
}
