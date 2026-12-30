// The set for the video's 3D shots: the designer's own cases (the same planCase() and buildCase() its preview
// and STL come from) round the 3D board's own model, with a camera, lights and moves a preview has no use for.
// The scenes (../scenes/) drive it through window.studio. Everything moves by performance.now(), so filmed frame by
// frame (demo/lib/stepped.cjs) it keeps perfect time.
import { verifiedRender } from "../../../lib/verified-render.js";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { DEFAULT_ENCLOSURE, pilotDiameter } from "/src/project-file/enclosure.ts";
import { readProjectFile } from "/src/project-file/read-project-file.ts";
import { BoardModel } from "/src/viewer-3d/board-model.ts";
import { measureBoard, planCase, snapTestPlan } from "/src/viewer-3d/enclosure/fit.ts";
import { buildCase } from "/src/viewer-3d/enclosure/solids.ts";
import { SNAP } from "/src/viewer-3d/enclosure/snap-fit.ts";
import { kernel } from "/src/viewer-3d/enclosure/kernel.ts";

const { Vector3, Color } = THREE;
const cad = await kernel;
await document.fonts.ready;

// ---- The stage ----------------------------------------------------------------------------------

const canvas = document.getElementById("view");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.max(2, devicePixelRatio));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.7;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const BACK = new Color("#0a1210");
scene.background = BACK;
scene.fog = new THREE.Fog(BACK, 600, 1600);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(renderer), 0.04).texture;
scene.environmentIntensity = 0.38;
const camera = new THREE.PerspectiveCamera(28, 16 / 9, 5, 4000);

const key = new THREE.DirectionalLight("#fff1df", 2.7);
key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
key.shadow.bias = -0.0003;
key.shadow.normalBias = 0.05;
key.shadow.radius = 5;
const rim = new THREE.DirectionalLight("#9fd6ff", 1.5);
rim.position.set(-1, 0.7, -1.2);
const under = new THREE.DirectionalLight("#cfd8e6", 0.35);
under.position.set(-0.4, -1, 0.6);
scene.add(key, key.target, rim, under);

// The bench: a pool of light under the subject, falling off into the dark, with a faint 10 mm grid.
const bench = new THREE.Mesh(
  new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2),
  new THREE.ShaderMaterial({
    uniforms: { centre: { value: new Vector3() }, reach: { value: 150 } },
    vertexShader: `varying vec3 w; void main() { w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.); }`,
    fragmentShader: `
      varying vec3 w; uniform vec3 centre; uniform float reach;
      void main() {
        float r = length(w.xz - centre.xz) / reach;
        float pool = exp(-r * r * .9);
        vec2 p = w.xz / 10.;
        vec2 g = abs(fract(p - .5) - .5) / fwidth(p);
        float line = (1. - min(min(g.x, g.y), 1.)) * exp(-r * r * 1.6) * clamp(1. - max(fwidth(p.x), fwidth(p.y)) * 3., 0., 1.);
        vec3 c = mix(vec3(.0395, .0705, .0627), vec3(.098, .165, .145), pool) + vec3(.12, .17, .155) * line * .35;
        gl_FragColor = vec4(c, 1.);
      }`,
  })
);
bench.position.y = -0.06;
const shade = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.55 }));
shade.position.y = -0.04;
shade.receiveShadow = true;
scene.add(bench, shade);

// ---- Moves --------------------------------------------------------------------------------------

const EASE = {
  inOut: (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2),
  out: (t) => 1 - (1 - t) ** 3,
  in: (t) => t ** 2.4,
  linear: (t) => t,
  soft: (t) => t * t * (3 - 2 * t),
  back: (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2,
};
let tweens = [];
/** Moves `target`'s numbers (and "#rrggbb" colours) to `to` over `ms`, after `delay`. */
function animate(target, to, ms = 1000, { ease = "inOut", delay = 0 } = {}) {
  const start = performance.now() + delay;
  for (const [name, end] of Object.entries(to)) tweens.push({ target, name, end, start, ms, ease: EASE[ease] });
}
function runTweens(now) {
  const mixed = new Color();
  tweens = tweens.filter((tw) => {
    if (now < tw.start) return true;
    // A later move of the same thing takes over from an earlier one.
    if (tw.from === undefined) {
      tw.from = tw.target[tw.name];
      for (const other of tweens) if (other !== tw && other.target === tw.target && other.name === tw.name && other.start < tw.start) other.over = true;
    }
    if (tw.over) return false;
    const t = tw.ms ? Math.min(1, (now - tw.start) / tw.ms) : 1;
    const e = tw.ease(t);
    if (typeof tw.end === "string") tw.target[tw.name] = `#${mixed.set(tw.from).lerp(new Color(tw.end), t).getHexString()}`;
    else tw.target[tw.name] = t === 1 ? tw.end : tw.from + (tw.end - tw.from) * e;
    return t < 1;
  });
}

const cam = { az: 30, el: 28, dist: 260, x: 0, y: 14, z: 0, fov: 28, shiftX: 0, shiftY: 0, spin: 0 };
const light = { x: 0, z: 0, size: 110, led: 0 };
let spinFrom = performance.now();

// ---- Printed plastic ----------------------------------------------------------------------------

// The case's material: the preview's plastic, with the layer lines a printer leaves on it. A case cut open
// shows its cut face lighter.
function plastic() {
  const material = new THREE.MeshStandardMaterial({ roughness: 0.56, metalness: 0.02 });
  material.userData.uniforms = { cutAt: { value: 1e6 }, cutAxis: { value: 0 }, hot: { value: -1e6 } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, material.userData.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCad; varying vec3 vCadN; varying vec3 vUp;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvCad = position; vCadN = normal; vUp = normalize(normalMatrix * vec3(0., 0., 1.));");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vCad; varying vec3 vCadN; varying vec3 vUp; uniform float cutAt; uniform float cutAxis; uniform float hot;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float onCut = cutAxis < .5 ? abs(vCad.x - cutAt) : abs(vCad.y - cutAt);
        float facing = cutAxis < .5 ? abs(vCadN.x) : abs(vCadN.y);
        bool cutFace = onCut < .03 && facing > .95;
        if (cutFace) {
          float hatch = abs(fract((vCad.x + vCad.y + vCad.z) / 1.5) - .5) * 2.;
          float w = fwidth((vCad.x + vCad.y + vCad.z) / 1.5) * 2.;
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .62, .28), .62) * mix(.8, 1.08, smoothstep(.5 - w, .5 + w, hatch));
        }`
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        if (!cutFace) {
          float level = abs(vCadN.z);
          float p = vCad.z / .28;
          normal = normalize(normal + vUp * sin(6.2832 * p) * (1. - smoothstep(.12, .42, fwidth(p))) * .2 * (1. - smoothstep(.6, .9, level)));
          float q = (vCad.x + vCad.y) * .7071 / .5;
          vec3 along = normalize(cross(vUp, vec3(.3, 1., .2)));
          normal = normalize(normal + along * sin(6.2832 * q) * (1. - smoothstep(.12, .42, fwidth(q))) * .07 * smoothstep(.9, .99, level));
        }`
      )
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(1., .42, .1) * 2.4 * (1. - smoothstep(0., .55, abs(hot - vCad.z)));`);
  };
  return material;
}

const steel = new THREE.MeshStandardMaterial({ color: "#c9ced3", roughness: 0.28, metalness: 1 });
const darkSteel = new THREE.MeshStandardMaterial({ color: "#33383d", roughness: 0.42, metalness: 0.85 });

// An M3 machine screw, its head's underside at y 0.
function screw(length) {
  const group = new THREE.Group();
  const head = new THREE.Mesh(new THREE.CylinderGeometry(2.55, 2.75, 1.9, 40), steel);
  head.position.y = 0.95;
  const hex = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.1, 6), darkSteel);
  hex.position.y = 1.91;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, length, 24), steel);
  shaft.position.y = -length / 2;
  group.add(head, hex, shaft);
  for (let y = 0.4; y < length; y += 0.55) {
    const thread = new THREE.Mesh(new THREE.TorusGeometry(1.27, 0.17, 8, 24), steel);
    thread.rotation.x = Math.PI / 2;
    thread.position.y = -y;
    group.add(thread);
  }
  group.traverse((o) => (o.castShadow = true));
  return group;
}

// ---- A case -------------------------------------------------------------------------------------

const projects = new Map();
async function load(name) {
  if (!projects.has(name)) {
    const raw = await (await fetch(`/examples/${name}.json`)).json();
    projects.set(name, readProjectFile(raw).project);
  }
  return projects.get(name);
}

const CASE_KEYS = ["wall", "radius", "gap", "headroom", "lift", "boardThickness", "widthOffset", "depthOffset", "holeWidthOffset", "holeDepthOffset", "tolerance",
  "engagement", "clearance", "vents", "postDiameter"];
const cases = new Map();

class Case {
  constructor(id, project, { linked = true, test = false, lenient = false, openings = [], closure = "screws", mount = "standoffs", ...rest } = {}) {
    this.id = id;
    this.test = test;
    this.lenient = lenient;
    this.project = project;
    this.closure = closure;
    this.mount = mount;
    this.model = new BoardModel();
    this.model.update(project);
    this.board = measureBoard(project, this.model);
    this.openings = [
      ...(linked ? this.board.ports.map((p) => ({ shape: p.width === p.height ? "round" : "rectangle", face: p.face, width: p.width, height: p.height, follow: p.id, u: 0, v: 0 })) : []),
      ...openings,
    ];
    // What the scenes move. `lid`, `board`, `frame`, `screws`, `pins` are mm above where each belongs, `slide` how far
    // a sliding lid is out at the front. `x0`, `z0` and `on0` to `on3` move standoffs, or take them out.
    this.p = {
      ...DEFAULT_ENCLOSURE, x: 0, y: 0, z: 0, ry: 0, scale: 1, lid: 0, slide: 0, frame: 0, lidTilt: 0, board: 0, boardTilt: 0, screws: 90, pins: 60, press: 0, color: "#536880",
      showBase: 1, showLid: 1, showBoard: 1, showFrame: 1, x0: 0, z0: 0, on0: 1, x1: 0, z1: 0, on1: 1, x2: 0, z2: 0, on2: 1, x3: 0, z3: 0, on3: 1, cut: 1e6, grow: 1e6, glass: 1, ports: 1, ...rest,
    };
    this.group = new THREE.Group();
    this.material = plastic();
    this.base = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    this.lid = new THREE.Mesh(new THREE.BufferGeometry(), plastic());
    this.lidPivot = new THREE.Group();
    this.lidPivot.add(this.lid);
    // The sliding lid's retaining frame, gold as the designer shows it.
    this.frame = new THREE.Mesh(new THREE.BufferGeometry(), plastic());
    this.frame.material.color.set("#e9a356");
    for (const mesh of [this.base, this.lid, this.frame]) {
      mesh.rotation.x = -Math.PI / 2;
      mesh.castShadow = mesh.receiveShadow = true;
    }
    this.boardPivot = new THREE.Group();
    this.boardPivot.add(this.model.root);
    this.model.root.traverse((o) => (o.castShadow = o.receiveShadow = true));
    this.screws = [0, 1, 2, 3].map(() => screw(10));
    this.pins = [0, 1, 2, 3].map(() => screw(6));
    this.group.add(this.base, this.lidPivot, this.frame, this.boardPivot, ...this.screws, ...this.pins);
    scene.add(this.group);
    this.slab();
    this.place();
  }

  // The board's own solid, to draw it at its measured size as the designer's preview does.
  slab() {
    this.model.root.getObjectByName("Board")?.traverse((child) => {
      if (!(child instanceof THREE.Mesh) || !(child.geometry instanceof THREE.ExtrudeGeometry)) return;
      const positions = child.geometry.getAttribute("position");
      this.solid = { positions, original: positions.array.slice() };
    });
  }

  measured(p) {
    if (!this.solid) return;
    const { positions, original } = this.solid;
    const { width, depth, gridWidth, gridDepth } = this.model.frame;
    const near = (a, b) => Math.abs(a - b) < 0.01;
    for (let i = 0; i < positions.count; i++) {
      const x = original[3 * i], z = original[3 * i + 2];
      const drill = this.board.holes && Math.hypot(Math.abs(x) - this.board.holeWidth / 2, Math.abs(z) - this.board.holeDepth / 2) < 1.51;
      const grid = near(Math.abs(x), gridWidth / 2) && near(Math.abs(z), gridDepth / 2) && !(near(width, gridWidth) && near(depth, gridDepth));
      positions.setX(i, x + (Math.sign(x) * (drill ? p.realHoleW : grid ? 0 : p.realW)) / 2);
      positions.setZ(i, z + (Math.sign(z) * (drill ? p.realHoleD : grid ? 0 : p.realD)) / 2);
    }
    positions.needsUpdate = true;
  }

  settings() {
    const s = { closure: this.closure, supports: this.mount !== "none", edges: this.mount === "edges", color: this.p.color, openings: this.openings.map((o) => ({ ...o })),
      boardScrew: this.p.boardScrew, standoffs: [0, 1, 2, 3].map((i) => ({ enabled: this.p[`on${i}`] > 0.5, dx: this.p[`x${i}`], dz: this.p[`z${i}`] })) };
    for (const k of CASE_KEYS) s[k] = k === "vents" ? Math.round(this.p[k]) : Math.round(this.p[k] * 100) / 100;
    // Linked cutouts open from nothing as `ports` goes from 0 to 1.
    if (this.p.ports < 1) s.openings = s.openings.filter(() => this.p.ports > 0.02).map((o) => ({ ...o, width: Math.max(0.3, o.width * this.p.ports), height: Math.max(0.3, o.height * this.p.ports) }));
    return s;
  }

  build() {
    const settings = this.settings();
    const { cut, grow } = this.p;
    const want = JSON.stringify([settings, cut, Math.min(grow, 1e5), this.cutAxis]);
    if (want === this.built) return;
    this.built = want;
    const solidKey = JSON.stringify(settings);
    if (solidKey !== this.solidKey) {
      this.solidKey = solidKey;
      this.plan = this.test ? snapTestPlan(settings) : planCase(this.board, settings);
      const fault = this.plan.snapError || this.plan.slideError || this.plan.mountError;
      if (fault) throw new Error(`${this.id}: ${fault}`);
      const wrong = this.plan.errors.filter(Boolean);
      if (wrong.length && this.p.ports === 1 && !this.lenient) throw new Error(`${this.id}: ${wrong.join(", ")}`);
      this.raw?.base.dispose();
      this.raw?.lid.dispose();
      this.raw?.frame?.dispose();
      this.raw = buildCase(cad, this.plan);
    }
    for (const [mesh, raw, upsideDown] of [[this.base, this.raw.base, false], [this.lid, this.raw.lid, true], [this.frame, this.raw.frame, true]]) {
      if (!raw) continue;
      mesh.geometry.dispose();
      const planes = [];
      if (cut < 1e5) planes.push([this.cutAxis === "y" ? [0, 1, 0] : [-1, 0, 0], this.cutAxis === "y" ? cut : -cut]);
      const height = this.plan.height;
      if (grow < 1e5) planes.push(upsideDown ? [[0, 0, 1], height - Math.max(0.05, grow)] : [[0, 0, -1], -Math.max(0.05, grow)]);
      mesh.geometry = toCreasedNormals(planes.length ? trimmed(raw, planes) : raw.clone(), 0.55);
      mesh.userData.rest = mesh === this.lid && this.plan.snaps.length ? mesh.geometry.getAttribute("position").array.slice() : undefined;
      const u = mesh.material.userData.uniforms;
      u.cutAt.value = cut;
      u.cutAxis.value = this.cutAxis === "y" ? 1 : 0;
    }
    this.bent = 0;
  }

  // How far the wall holds the hooks in with the lid `h` mm up: they ride down the wall on their ramps, and spring
  // out once they reach their windows.
  hookBend(h) {
    const { engagement, tolerance } = this.p;
    const windowTop = SNAP.shoulder - tolerance;
    if (h > SNAP.drop) return 0;
    let most = 0;
    for (let s = SNAP.shoulder; s <= SNAP.drop; s += 0.05) {
      if (s <= h || s - h >= windowTop) continue;
      const ramp = s < SNAP.shoulder + 0.15 ? engagement * 0.7 : s <= SNAP.shoulder + 3.5 ? engagement
        : engagement + ((s - SNAP.shoulder - 3.5) / (SNAP.drop - 0.3 - SNAP.shoulder - 3.5)) * (-tolerance - engagement);
      most = Math.max(most, ramp);
    }
    return most;
  }

  bend(by) {
    const { rest } = this.lid.userData;
    if (!rest || Math.abs(by - this.bent) < 1e-4) return;
    this.bent = by;
    const { width, depth, seam, settings } = this.plan;
    const position = this.lid.geometry.getAttribute("position");
    for (let i = 0; i < position.count; i++) {
      let x = rest[3 * i], y = rest[3 * i + 1];
      const drop = seam - rest[3 * i + 2];
      for (const { face, u } of this.plan.snaps) {
        const end = face === "left" || face === "right";
        const sign = face === "right" || face === "back" ? 1 : -1;
        const out = end ? sign * x - (width / 2 - settings.wall) : sign * y - (depth / 2 - settings.wall);
        const along = end ? -y - u : x - u;
        // The arm: in front of the stop behind it, wherever it tapers to.
        if (drop <= 0.6 || Math.abs(along) > SNAP.width / 2 + 0.05 || out < -settings.tolerance - SNAP.root - 0.35) continue;
        const shift = (-sign * by * (drop - 0.6)) / (SNAP.shoulder - 0.6);
        if (end) x += shift;
        else y += shift;
      }
      position.setXY(i, x, y);
    }
    position.needsUpdate = true;
  }

  place() {
    const { p } = this;
    this.build();
    const { plan } = this;
    this.group.position.set(p.x, p.y, p.z);
    this.group.rotation.y = (p.ry * Math.PI) / 180;
    this.group.scale.setScalar(p.scale);
    this.group.visible = p.scale > 0.002;
    this.base.visible = p.showBase > 0.5;
    this.lidPivot.visible = p.showLid > 0.5;
    this.lidPivot.position.set(p.lidX ?? 0, p.lid, (p.lidZ ?? 0) + p.slide);
    this.frame.visible = !!this.raw.frame && p.showFrame > 0.5;
    this.frame.position.y = p.frame;
    // Turned over about its own middle, for printing.
    this.lidPivot.rotation.x = (p.lidTilt * Math.PI) / 180;
    const middle = plan.height / 2;
    this.lid.position.y = -middle;
    this.lidPivot.position.y += middle;
    this.bend(Math.max(p.press, p.lid < 25 ? this.hookBend(p.lid) : 0));
    for (const m of [this.base.material, this.lid.material]) {
      m.color.set(p.color);
      m.transparent = p.glass < 1;
      m.opacity = p.glass;
      m.depthWrite = p.glass >= 1;
    }
    this.base.material.userData.uniforms.hot.value = p.grow < plan.seam ? p.grow : -1e6;
    this.lid.material.userData.uniforms.hot.value = p.grow < plan.height ? plan.height - p.grow : -1e6;
    // The board is cut where its case is.
    if (p.cut < 1e5 !== !!this.clipped) {
      this.clipped = p.cut < 1e5 ? new THREE.Plane() : undefined;
      this.model.root.traverse((o) => {
        for (const m of o.material ? [o.material].flat() : []) m.clippingPlanes = this.clipped ? [this.clipped] : null;
      });
    }
    if (this.clipped) this.clipped.setFromNormalAndCoplanarPoint(this.cutAxis === "y" ? new Vector3(0, 0, -1) : new Vector3(-1, 0, 0),
      this.cutAxis === "y" ? new Vector3(0, 0, p.z - p.cut) : new Vector3(p.x + p.cut, 0, 0));
    this.boardPivot.visible = p.showBoard > 0.5 && !this.test;
    this.boardPivot.position.set(plan.x + (p.boardX ?? 0), plan.boardY + p.board, plan.z + (p.boardZ ?? 0));
    this.boardPivot.rotation.set(((p.boardTilt ?? 0) * Math.PI) / 180, 0, ((p.boardRoll ?? 0) * Math.PI) / 180);
    const slab = this.model.root.getObjectByName("Board");
    if (slab) slab.scale.y = (p.realT ?? p.boardThickness) / 1.6;
    if (p.realW !== undefined) {
      const at = JSON.stringify([p.realW, p.realD, p.realHoleW, p.realHoleD]);
      if (at !== this.sized) this.measured(p);
      this.sized = at;
    }
    this.screws.forEach((s, i) => {
      const at = plan.posts[i];
      // One after another: `screws` going from 90 to 0 drives all four.
      const up = Math.min(90, Math.max(0, p.screws * 1.9 - i * 27));
      s.visible = !!at && up < 60 && p.showLid > 0.5;
      if (!at) return;
      s.position.set(at.x, plan.height + p.lid + up, at.z);
      s.rotation.y = Math.min(up, 14) * -2.6;
    });
    const size = pilotDiameter(p.boardScrew) / pilotDiameter("M3");
    this.pins.forEach((s, i) => {
      const site = plan.sites[i];
      const at = site?.enabled && !site.occupied ? { x: plan.x + site.x, z: plan.z + site.z } : undefined;
      // With the board away, `hover` holds all four over their posts.
      const loose = p.hover !== undefined;
      const up = loose ? p.hover : Math.min(60, Math.max(0, p.pins * 1.9 - i * 18));
      s.visible = !!at && (loose || (up < 45 && p.showBoard > 0.5));
      if (!at) return;
      s.scale.set(size, Math.sqrt(size), size);
      s.position.set(at.x, plan.boardY + (loose ? 0 : p.board) + up, at.z);
      s.rotation.y = Math.min(up, 9) * -2.6;
    });
  }

  dispose() {
    this.group.removeFromParent();
    this.model.dispose();
  }
}

// A solid cut by planes, its cut faces closed.
function trimmed(raw, planes) {
  const mesh = new cad.Mesh({ numProp: 3, vertProperties: new Float32Array(raw.getAttribute("position").array), triVerts: new Uint32Array(raw.index.array) });
  let solid = new cad.Manifold(mesh);
  for (const [normal, offset] of planes) {
    const next = solid.trimByPlane(normal, offset);
    solid.delete();
    solid = next;
  }
  const out = solid.getMesh();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(out.vertProperties, 3));
  geometry.setIndex(new THREE.BufferAttribute(out.triVerts, 1));
  solid.delete();
  return geometry;
}

// ---- Calipers -----------------------------------------------------------------------------------

// Digital calipers lying flat: the beam runs along x, the jaws reach towards +z. The fixed jaw's face is at x 0, the
// sliding one's at `open`.
function makeCalipers() {
  const group = new THREE.Group();
  const flat = (points, thick, material, bevel = 0.35) => {
    const shape = new THREE.Shape(points.map(([x, z]) => new THREE.Vector2(x, -z)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: thick, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 2 });
    g.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(g, material);
    mesh.castShadow = mesh.receiveShadow = true;
    return mesh;
  };
  const satin = new THREE.MeshStandardMaterial({ color: "#aab1b7", roughness: 0.36, metalness: 0.95 });
  const black = new THREE.MeshStandardMaterial({ color: "#1b1f22", roughness: 0.55 });
  const beam = flat([[-14, -8], [150, -8], [150, 8], [-14, 8]], 3.5, satin);
  const fixed = flat([[-14, 6], [0, 6], [0, 40], [-3, 40], [-11, 20], [-14, 14]], 3.5, satin);
  const upper = flat([[-9, -8], [-1, -8], [-1, -22], [-2.5, -22]], 3.5, satin);
  const slider = new THREE.Group();
  const jaw = flat([[0, 6], [14, 6], [14, 14], [11, 20], [3, 40], [0, 40]], 3.5, satin);
  const jawUp = flat([[1, -8], [9, -8], [2.5, -22], [1, -22]], 3.5, satin);
  const body = flat([[0, -11], [62, -11], [62, 11], [0, 11]], 7, black, 0.8);
  body.position.y = -0.8;
  slider.add(jaw, jawUp, body);
  // The scale along the beam.
  const tick = new THREE.MeshBasicMaterial({ color: "#2a3035" });
  for (let mm = 0; mm < 148; mm++) {
    const long = mm % 10 === 0 ? 5 : mm % 5 === 0 ? 3.6 : 2.4;
    const line = new THREE.Mesh(new THREE.PlaneGeometry(0.16, long).rotateX(-Math.PI / 2), tick);
    line.position.set(mm, 3.87, 8 - long / 2 - 0.5);
    group.add(line);
  }
  const lcd = document.createElement("canvas");
  lcd.width = 640;
  lcd.height = 240;
  const texture = new THREE.CanvasTexture(lcd);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const display = new THREE.Mesh(new THREE.PlaneGeometry(37, 13.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }));
  display.position.set(23, 7.1, 0);
  slider.add(display);
  for (const [z, color] of [[-5.5, "#d9483b"], [0, "#c9ced3"], [5.5, "#c9ced3"]]) {
    const button = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 1.4, 28), new THREE.MeshStandardMaterial({ color, roughness: 0.5 }));
    button.position.set(50, 7.2, z);
    button.castShadow = true;
    slider.add(button);
  }
  group.add(beam, fixed, upper, slider);
  scene.add(group);
  const p = { x: 0, y: 0, z: 0, ry: 0, up: 0, open: 60, show: 0, zero: 0 };
  let shown;
  return {
    p, group,
    place() {
      group.visible = p.show > 0.5;
      group.position.set(p.x, p.y, p.z);
      // Lying flat, or standing up with its jaws towards +x and its display to the front.
      if (p.up > 0.5) group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new Vector3(0, 1, 0), new Vector3(0, 0, 1), new Vector3(1, 0, 0)));
      else group.rotation.set(0, (p.ry * Math.PI) / 180, 0);
      slider.position.x = p.open;
      const text = Math.max(0, p.open).toFixed(2);
      if (text === shown) return;
      shown = text;
      const c = lcd.getContext("2d");
      c.fillStyle = "#b9c7b4";
      c.fillRect(0, 0, 640, 240);
      c.fillStyle = "#141a16";
      c.font = "700 176px Barlow";
      c.textAlign = "right";
      c.textBaseline = "alphabetic";
      c.fillText(text, 520, 182);
      c.font = "600 56px Barlow";
      c.fillText("mm", 622, 182);
      texture.needsUpdate = true;
    },
  };
}
const calipers = makeCalipers();

// ---- The nozzle ---------------------------------------------------------------------------------

const nozzle = (() => {
  const group = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: "#c69a4c", roughness: 0.3, metalness: 1 });
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(3, 0.5, 4, 32), brass);
  tip.position.y = 2;
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 3.4, 6), brass);
  nut.position.y = 5.7;
  const block = new THREE.Mesh(new THREE.BoxGeometry(19, 10, 14), new THREE.MeshStandardMaterial({ color: "#6d757b", roughness: 0.45, metalness: 0.8 }));
  block.position.set(3, 12.4, 0);
  const sink = new THREE.Group();
  for (let i = 0; i < 8; i++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 1, 40), steel);
    fin.position.y = 21 + i * 2.6;
    sink.add(fin);
  }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(4, 4, 26, 24), steel);
  core.position.y = 29;
  const glow = new THREE.PointLight("#ff8a3c", 60, 60, 1.6);
  glow.position.y = 1;
  group.add(tip, nut, block, sink, core, glow);
  group.traverse((o) => (o.castShadow = true));
  scene.add(group);
  const p = { show: 0, y: 0, x: 0, z: 0, w: 60, d: 40, speed: 1, ox: 0, oz: 0 };
  let phase = 0;
  let last = performance.now();
  return {
    p,
    place(now) {
      phase += ((now - last) / 1000) * p.speed;
      last = now;
      group.visible = p.show > 0.5;
      // Round the outline, corner to corner.
      const round = ((phase % 1) + 1) % 1;
      const long = p.w / (2 * (p.w + p.d)), short = 0.5 - long;
      const at = round < long ? [round / long, 0] : round < 0.5 ? [1, (round - long) / short] : round < 0.5 + long ? [1 - (round - 0.5) / long, 1] : [0, 1 - (round - 0.5 - long) / short];
      group.position.set(p.ox + (at[0] - 0.5) * p.w, p.y, p.oz + (at[1] - 0.5) * p.d);
    },
  };
})();

// ---- The LED ------------------------------------------------------------------------------------

// The example's LED lit: a glow and a light where the case's own cutout says its lens is.
const glowMap = (() => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.12, "rgba(255,255,255,.62)");
  g.addColorStop(0.4, "rgba(255,255,255,.14)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
})();
const leds = [];
function lightUp(id, colors, size = 46) {
  const item = cases.get(id);
  for (const port of item.board.ports.filter((p) => p.face === "lid")) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: true, toneMapped: false, transparent: true }));
    const lamp = new THREE.PointLight("#fff", 0, 90, 1.7);
    const box = item.model.partBounds(port.ref);
    sprite.position.set(port.x, (box?.max.y ?? port.y + 8) + 0.6, port.z);
    lamp.position.copy(sprite.position);
    item.model.root.add(sprite, lamp);
    leds.push({ item, port, sprite, lamp, colors, size, home: sprite.position.y, i: leds.length });
  }
}

// ---- Words over the picture ---------------------------------------------------------------------

const hud = document.getElementById("hud");
const made = new Map();
function element(id, className, html) {
  let el = made.get(id);
  if (!el) {
    el = document.createElement("div");
    hud.appendChild(el);
    made.set(id, el);
  }
  if (className !== undefined) el.className = className;
  if (html !== undefined) el.innerHTML = html;
  return el;
}
const turnOn = (el) => {
  el.getBoundingClientRect();
  requestAnimationFrame(() => el.classList.add("on"));
};
const tags = new Map();
const lines = new Map();
const rings = new Map();
const LIDS = [["screws", "M3 screws"], ["rim", "Inset rim"], ["snap", "Snap-fit"], ["slide", "Sliding lid"]];
const MOUNTS = [["standoffs", "Standoffs"], ["edges", "Edges"], ["none", "None"]];

// Where a place in a case is on the page.
function project(caseId, [x, y, z]) {
  const v = new Vector3(x, y, z);
  const item = cases.get(caseId);
  if (item) v.applyMatrix4(item.group.matrixWorld);
  v.project(camera);
  return [((v.x + 1) * innerWidth) / 2, ((1 - v.y) * innerHeight) / 2];
}

let dial;
function drawWords() {
  if (dial) dial.el.textContent = `${cases.get(dial.id).p[dial.key].toFixed(dial.digits)}${dial.unit}`;
  for (const { el, caseId, at, dx, dy } of tags.values()) {
    const [x, y] = project(caseId, typeof at === "function" ? at() : at);
    el.style.left = `${x + dx}px`;
    el.style.top = `${y + dy}px`;
  }
  let svg = "";
  for (const l of lines.values()) {
    const a = project(l.caseId, l.a), b = project(l.caseId, l.b);
    const t = Math.min(1, (performance.now() - l.since) / 450);
    const e = 1 - (1 - t) ** 3;
    const end = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
    const n = [-(b[1] - a[1]), b[0] - a[0]].map((v) => (v / Math.hypot(b[0] - a[0], b[1] - a[1])) * 9);
    const stroke = `stroke="${l.color}" stroke-width="3" stroke-linecap="round"`;
    svg += `<path d="M${a}L${end}" ${stroke}/>`;
    for (const q of l.ends === false ? [] : [a, end]) svg += `<path d="M${q[0] - n[0]},${q[1] - n[1]}L${q[0] + n[0]},${q[1] + n[1]}" ${stroke}/>`;
  }
  document.getElementById("lines").innerHTML = svg;
}

// ---- Each frame ---------------------------------------------------------------------------------

function frame() {
  requestAnimationFrame(frame);
  const now = performance.now();
  runTweens(now);
  for (const item of cases.values()) item.place();
  calipers.place();
  nozzle.place(now);
  const [w, h] = [innerWidth, innerHeight];
  if (canvas.width !== Math.round(w * renderer.getPixelRatio())) renderer.setSize(w, h, false);
  const az = ((cam.az + (cam.spin * (now - spinFrom)) / 1000) * Math.PI) / 180, el = (cam.el * Math.PI) / 180;
  const target = new Vector3(cam.x, cam.y, cam.z);
  camera.position.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(cam.dist).add(target);
  camera.fov = cam.fov;
  camera.aspect = w / h;
  camera.near = Math.max(1, cam.dist * 0.05);
  camera.far = cam.dist * 12;
  // The subject off centre, to leave room for words: a shift in parts of the picture's width.
  camera.setViewOffset(w, h, -cam.shiftX * w, -cam.shiftY * h, w, h);
  camera.lookAt(target);
  camera.updateMatrixWorld();
  scene.fog.near = cam.dist * 1.8;
  scene.fog.far = cam.dist * 5;
  bench.material.uniforms.centre.value.set(light.x, 0, light.z);
  bench.material.uniforms.reach.value = light.size * 1.7;
  key.target.position.set(light.x, 0, light.z);
  key.position.set(light.x + light.size * 0.9, light.size * 2.1, light.z + light.size * 1.0);
  Object.assign(key.shadow.camera, { left: -light.size, right: light.size, top: light.size, bottom: -light.size, near: 1, far: light.size * 6 });
  key.shadow.camera.updateProjectionMatrix();
  leds.forEach(({ item, sprite, lamp, colors, size, home, i }) => {
    const t = now / 900 + i * 0.6;
    const [a, b] = [colors[Math.floor(t) % colors.length], colors[(Math.floor(t) + 1) % colors.length]];
    const c = new Color(a).lerp(new Color(b), EASE.soft(t % 1));
    const on = light.led * (item.p.showBoard > 0.5 ? 1 : 0);
    sprite.material.color.copy(c).multiplyScalar(0.95 * on);
    // With the lid on, its light comes out of the lid's hole.
    const shut = item.p.showLid > 0.5 ? Math.max(0, 1 - Math.max(0, item.p.lid + item.p.board + item.p.slide) / 25) : 0;
    sprite.position.y = home + (item.plan.height + 0.8 - item.plan.boardY - home) * (shut > 0.9 ? 1 : 0);
    sprite.scale.setScalar(size * (1 - 0.5 * shut));
    lamp.color.copy(c);
    lamp.intensity = 420 * on * (1 - 0.6 * shut);
  });
  verifiedRender(renderer, scene, camera);
  drawWords();
}

window.studio = {
  cases, cam, light, calipers, nozzle, tweens: () => tweens,
  async add(id, name, options) {
    const project = structuredClone(await load(name));
    cases.get(id)?.dispose();
    cases.set(id, new Case(id, project, options));
  },
  remove(id) {
    cases.get(id)?.dispose();
    cases.delete(id);
  },
  /** Sets or moves a case's numbers. */
  set: (id, values) => Object.assign(cases.get(id).p, values),
  to: (id, values, ms, options) => animate(cases.get(id).p, values, ms, options),
  /** Only this case on the set: the others shrink away, it comes back. */
  only(id, ms = 600) {
    for (const [other, item] of cases) animate(item.p, { scale: other === id ? 1 : 0.001 }, ms, { ease: other === id ? "out" : "in" });
  },
  look: (values, ms = 0, options) => (ms ? animate(cam, values, ms, options) : Object.assign(cam, values)),
  lit: (values, ms = 0, options) => (ms ? animate(light, values, ms, options) : Object.assign(light, values)),
  measure: (values, ms = 0, options) => (ms ? animate(calipers.p, values, ms, options) : Object.assign(calipers.p, values)),
  print: (values, ms = 0, options) => (ms ? animate(nozzle.p, values, ms, options) : Object.assign(nozzle.p, values)),
  /** Moves one of a case's own cutouts. */
  hole: (id, i, values, ms, options) => animate(cases.get(id).openings[i], values, ms, options),
  kind(id, closure, mount) {
    Object.assign(cases.get(id), { closure, ...(mount ? { mount } : {}) });
  },
  slice(id, axis) {
    cases.get(id).cutAxis = axis;
  },
  lightUp,
  plan: (id) => cases.get(id).plan,
  facts: (id) => ({ ...cases.get(id).board, ports: cases.get(id).board.ports }),

  label(kicker, name, sub, low = false) {
    dial = undefined;
    const old = made.get("big");
    if (old) {
      old.classList.add("gone");
      old.classList.remove("on");
      setTimeout(() => old.remove(), 300);
      made.delete("big");
    }
    if (!name) return;
    turnOn(element("big", `big${low ? " low" : ""}`, `${kicker ? `<div class="kicker">${kicker}</div>` : ""}<div class="name">${name}</div>${sub ? `<div class="sub">${sub}</div>` : ""}`));
  },
  /** The label's name follows a number of a case's: "3.4 mm". */
  dial(kicker, id, key, digits = 1, unit = " mm", sub = "") {
    studio.label(kicker, "0", sub);
    dial = { el: made.get("big").querySelector(".name"), id, key, digits, unit };
  },
  /** The twelve combinations as a little table: `lid` and `mount` light a row, a column, or one cell. */
  matrix(lid, mount) {
    const on = lid !== undefined || mount !== undefined;
    const lit = (l, m) => (lid === "all" ? "lit" : lid && mount ? (l === lid && m === mount ? "now" : "") : l === lid || m === mount ? "lit" : "");
    const el = element("matrix", undefined, undefined);
    if (!el.innerHTML)
      el.innerHTML = `<table><tr><th></th>${MOUNTS.map(([m, n]) => `<th data-m="${m}">${n}</th>`).join("")}</tr>${LIDS.map(
        ([l, n]) => `<tr><th class="row" data-l="${l}">${n}</th>${MOUNTS.map(([m]) => `<td data-l="${l}" data-m="${m}"></td>`).join("")}</tr>`
      ).join("")}</table>`;
    if (!el.className) el.className = "matrix";
    el.querySelectorAll("td").forEach((td) => (td.className = lit(td.dataset.l, td.dataset.m)));
    el.querySelectorAll("th[data-l]").forEach((th) => th.classList.toggle("lit", lid === "all" || th.dataset.l === lid));
    el.querySelectorAll("th[data-m]").forEach((th) => th.classList.toggle("lit", lid === "all" || th.dataset.m === mount));
    if (on) turnOn(el);
    else el.classList.remove("on");
  },
  tag(id, text, caseId, at, { dx = 0, dy = 0, tone = "" } = {}) {
    if (!text) {
      made.get(`tag:${id}`)?.classList.remove("on");
      return;
    }
    const el = element(`tag:${id}`, `tag ${tone}`, text);
    tags.set(id, { el, caseId, at, dx, dy });
    turnOn(el);
  },
  line(id, caseId, a, b, { color = "#eaa96a", ends = true } = {}) {
    if (!a) lines.delete(id);
    else lines.set(id, { caseId, a, b, color, ends, since: performance.now() });
  },
  /** A ring lying on the case at a point, seen through whatever is over it; without a point, taken away. */
  ring(id, caseId, at, { r = 1.6, width = 0.35, color = "#ff6b57" } = {}) {
    rings.get(id)?.removeFromParent();
    rings.delete(id);
    if (!at) return;
    const mesh = new THREE.Mesh(new THREE.RingGeometry(r, r + width, 64), new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, toneMapped: false }));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(...at);
    mesh.renderOrder = 50;
    cases.get(caseId).group.add(mesh);
    rings.set(id, mesh);
  },
  /** Something dark inside an empty case, so that its cutouts read as holes. */
  fill(id) {
    const item = cases.get(id), { width, depth, height } = item.plan, wall = item.p.wall + 1.5;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width - 2 * wall, height - 2 * wall, depth - 2 * wall), new THREE.MeshStandardMaterial({ color: "#0b1210", roughness: 0.35 }));
    mesh.position.y = height / 2;
    item.group.add(mesh);
  },
  /** The board's measurements along the bottom, each filled in by tick(i). */
  sheet(rows) {
    turnOn(element("sheet", "sheet", rows.map(([name, was, is], i) => `<div class="line" data-i="${i}" data-is="${is}" style="transition-delay:${i * 0.05}s">` +
      `<div class="name">${name}</div><div class="is">\u2013\u2013<small>mm</small></div><div class="was">Layout: ${was} mm</div></div>`).join("")));
  },
  tick(i) {
    const line = made.get("sheet").querySelector(`[data-i="${i}"]`);
    line.style.transitionDelay = "0s";
    line.classList.add("on");
    line.querySelector(".is").innerHTML = `${line.dataset.is}<small>mm</small>`;
  },
  unsheet: () => made.get("sheet")?.classList.remove("on"),
  steps(list) {
    element("steps", "steps", list.map((s, i) => `<div class="step"><b>${i + 1}</b>${s}</div>`).join(""));
  },
  step: (i) => made.get("steps").children[i].classList.add("on"),
  unsteps: () => [...made.get("steps").children].forEach((s) => s.classList.remove("on")),
};
frame();
document.documentElement.dataset.studioReady = "true";
