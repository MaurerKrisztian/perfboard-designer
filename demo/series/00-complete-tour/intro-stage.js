// Title shot only. Use the same meshes as the live viewer, with a tracking camera and
// an animated light following the ten outputs of the decade counter.
import { verifiedRender } from "../../lib/verified-render.js";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildBoardScene } from "../../../src/viewer-3d/build-scene";
import { readProjectFile } from "../../../src/project-file/read-project-file";
import { checkBoard } from "../../../src/project-file/board-checks";
import file from "./led-chaser.json";

export function prepare() {
  const { project, skipped } = readProjectFile(file);
  const problems = checkBoard(project).filter(issue => issue.level !== "note");
  if (skipped || problems.length) throw new Error("Check the opening board: " + JSON.stringify(problems));

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(devicePixelRatio);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.domElement.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:10000";
  document.body.append(renderer.domElement);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#0b1411");
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  pmrem.dispose();
  const key = new THREE.DirectionalLight("#fff1da", 3.2);
  key.position.set(-65, 110, 30);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, far: 240 });
  key.shadow.normalBias = 0.04;
  const rim = new THREE.DirectionalLight("#87dfff", 2);
  rim.position.set(45, 28, -65);
  const light = new THREE.PointLight(0xffffff, 0, 20);
  scene.add(key, rim, light, new THREE.HemisphereLight("#dfe9ff", "#1a2230", 0.6));

  const { root } = buildBoardScene(project);
  root.getObjectByName("Board").children[0].material.color.set("#053937");
  scene.add(root);
  root.updateMatrixWorld();
  const leds = project.placedStandardComponents.filter(p => p.definitionId === "led" && p.ref !== "D12").map(p => {
    const group = root.getObjectByName("Parts").children.find(g => g.name.startsWith(p.ref + " "));
    let lens;
    group.traverse(mesh => { if (mesh.material?.isMeshPhysicalMaterial) lens = mesh; });
    lens.material.envMapIntensity = 0.18;
    lens.material.opacity = 0.96;
    lens.material.roughness = 0.28;
    lens.material.clearcoat = 0.3;
    lens.material.color.multiplyScalar(0.52);
    const center = lens.getWorldPosition(new THREE.Vector3());
    center.y += 4;
    return { center, material: lens.material };
  });

  // A soft glow at the lit lens, fading as the next output turns on.
  const halo = document.createElement("canvas");
  halo.width = halo.height = 128;
  const ctx = halo.getContext("2d");
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, "#fff");
  glow.addColorStop(0.28, "#ffffff66");
  glow.addColorStop(1, "#ffffff00");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(halo);
  for (const led of leds) {
    led.glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: texture, color: led.material.emissive, blending: THREE.AdditiveBlending, depthTest: false,
    }));
    led.glow.position.copy(led.center);
    led.glow.scale.setScalar(16);
    scene.add(led.glow);
  }

  const camera = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 1, 500);
  camera.setViewOffset(innerWidth, innerHeight, 0, -94, innerWidth, innerHeight);
  function frame(seconds) {
    const angle = 0.24 - seconds * 0.027;
    camera.position.set(Math.sin(angle) * 141, 112, Math.cos(angle) * 141);
    camera.lookAt(0, 0, 0);
    const step = seconds * 4.7;
    const active = Math.floor(step) % leds.length;
    leds.forEach(({ material, glow }, i) => {
      const age = (step - i + leds.length) % leds.length;
      glow.material.opacity = Math.max(0, Math.min(1, 1.6 - age));
      material.emissiveIntensity = 0.18 + 5 * glow.material.opacity;
    });
    light.color.copy(leds[active].material.emissive);
    light.position.copy(leds[active].center);
    light.intensity = 110;
    verifiedRender(renderer, scene, camera);
  }
  frame(0);
  window.rollIntro = () => {
    const start = performance.now();
    function animate(now) {
      frame(Math.max(0, now - start) / 1000);
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  };
  return frame;
}
