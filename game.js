import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";

// ==================================
// CONSTANTS
// ==================================
const MOVE_SPEED = 5;
const JUMP_VELOCITY = 8.5;
const GRAVITY = 22;
const FIRE_COST = 10;
const FIRE_COOLDOWN = 0.5;
const ATTACK_DURATION = 0.25;

// ==================================
// DOM
// ==================================
const $ = id => document.getElementById(id);
const gameContainer = $("game-container");
const healthEl = $("health");
const energyEl = $("energy");
const messageEl = $("message");

// ==================================
// RENDERER + SCENE + CAMERA
// ==================================
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

gameContainer.innerHTML = "";
gameContainer.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b18);
scene.fog = new THREE.Fog(0x070b18, 20, 55);

const camera = new THREE.PerspectiveCamera(
  60,
  innerWidth / innerHeight,
  0.1,
  100
);
camera.position.set(0, 4.5, 9);

// ==================================
// LIGHTS
// ==================================
scene.add(new THREE.AmbientLight(0x8ba4cc, 1.2));

const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
mainLight.position.set(5, 12, 8);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
Object.assign(mainLight.shadow.camera, {
  left: -25, right: 25, top: 25, bottom: -25
});
scene.add(mainLight);

const rimLight = new THREE.DirectionalLight(0x00aaff, 1.5);
rimLight.position.set(-8, 6, -10);
scene.add(rimLight);

const reactorLight = new THREE.PointLight(0x00dfff, 12, 8);
scene.add(reactorLight);

// ==================================
// ARENA
// ==================================
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(35, 35),
  new THREE.MeshStandardMaterial({
    color: 0x182438,
    metalness: 0.6,
    roughness: 0.5
  })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(35, 35, 0x00aaff, 0x263b55);
grid.position.y = 0.02;
scene.add(grid);

const wallMat = new THREE.MeshStandardMaterial({
  color: 0x253a55,
  metalness: 0.7
});

function createWall(x, z, w, d) {
  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 2, d), wallMat);
  wall.position.set(x, 1, z);
  wall.castShadow = true;
  wall.receiveShadow = true;
  scene.add(wall);
}

createWall(0, -17.5, 35, 0.5);
createWall(0, 17.5, 35, 0.5);
createWall(-17.5, 0, 0.5, 35);
createWall(17.5, 0, 0.5, 35);

for (let x of [-14, 14]) {
  for (let z of [-14, 14]) {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.25, 4, 12),
      new THREE.MeshBasicMaterial({ color: 0x0088ff })
    );
    pillar.position.set(x, 2, z);
    scene.add(pillar);
  }
}

// ==================================
// MATERIALS
// ==================================
const red = new THREE.MeshStandardMaterial({
  color: 0xb51220,
  metalness: 0.8,
  roughness: 0.25
});
const gold = new THREE.MeshStandardMaterial({
  color: 0xf0b52c,
  metalness: 0.85,
  roughness: 0.2
});
const dark = new THREE.MeshStandardMaterial({
  color: 0x252b38,
  metalness: 0.7
});
const glowMat = new THREE.MeshBasicMaterial({ color: 0x00dfff });

// ==================================
// IRON MAN — ROUNDED ARMOR
// ==================================
const ironMan = new THREE.Group();
scene.add(ironMan);

// Body
const body = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.45, 0.6, 6, 16),
  red
);
body.position.y = 1.5;
body.castShadow = true;
ironMan.add(body);

// Chest plate
const chest = new THREE.Mesh(
  new THREE.BoxGeometry(0.75, 0.5, 0.12),
  gold
);
chest.position.set(0, 1.65, 0.35);
chest.castShadow = true;
ironMan.add(chest);

// Arc reactor
const reactor = new THREE.Mesh(
  new THREE.CircleGeometry(0.18, 32),
  glowMat
);
reactor.position.set(0, 1.65, 0.42);
ironMan.add(reactor);

// Helmet
const head = new THREE.Mesh(
  new THREE.SphereGeometry(0.32, 24, 16),
  gold
);
head.position.y = 2.35;
head.castShadow = true;
ironMan.add(head);

// Face plate
const facePlate = new THREE.Mesh(
  new THREE.BoxGeometry(0.42, 0.32, 0.05),
  dark
);
facePlate.position.set(0, 2.3, 0.28);
ironMan.add(facePlate);

// Eyes
for (let x of [-0.12, 0.12]) {
  const eye = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.04, 0.03),
    glowMat
  );
  eye.position.set(x, 2.38, 0.31);
  ironMan.add(eye);
}

// Arms
const arms = [];
for (let x of [-0.65, 0.65]) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 1.85, 0);
  ironMan.add(pivot);

  const arm = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.15, 0.55, 6, 12),
    red
  );
  arm.position.y = -0.4;
  arm.castShadow = true;
  pivot.add(arm);

  const hand = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 16, 16),
    gold
  );
  hand.position.y = -0.85;
  hand.castShadow = true;
  pivot.add(hand);

  arms.push(pivot);
}

// Legs
const legs = [];
for (let x of [-0.25, 0.25]) {
  const pivot = new THREE.Group();
  pivot.position.set(x, 0.95, 0);
  ironMan.add(pivot);

  const leg = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.17, 0.55, 6, 12),
    red
  );
  leg.position.y = -0.45;
  leg.castShadow = true;
  pivot.add(leg);

  const boot = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.42),
    dark
  );
  boot.position.set(0, -0.85, 0.06);
  boot.castShadow = true;
  pivot.add(boot);

  legs.push(pivot);
}

// Thruster glow
const thrusterL = new THREE.PointLight(0x00dfff, 0, 4);
thrusterL.position.set(-0.25, 0.1, 0);
ironMan.add(thrusterL);

const thrusterR = new THREE.PointLight(0x00dfff, 0, 4);
thrusterR.position.set(0.25, 0.1, 0);
ironMan.add(thrusterR);

// ==================================
// REPULSOR BEAM
// ==================================
const repulsorBeam = new THREE.Mesh(
  new THREE.CylinderGeometry(0.08, 0.02, 4, 8),
  new THREE.MeshBasicMaterial({
    color: 0x00dfff,
    transparent: true,
    opacity: 0.85
  })
);
repulsorBeam.visible = false;
repulsorBeam.rotation.x = Math.PI / 2;
scene.add(repulsorBeam);

const repulsorLight = new THREE.PointLight(0x00dfff, 0, 8);
scene.add(repulsorLight);

// ==================================
// POST-PROCESSING
// ==================================
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(
  new UnrealBloomPass(
    new THREE.Vector2(innerWidth, innerHeight),
    0.5, 0.4, 0.85
  )
);
composer.addPass(new OutputPass());
composer.setSize(innerWidth, innerHeight);

// ==================================
// GAME STATE
// ==================================
const keys = {};
let velocityY = 0;
let isJumping = false;
let walkTime = 0;
let idleTime = 0;
let attackTimer = 0;
let attackCooldown = 0;
let shake = 0;

const clock = new THREE.Clock();

const playerState = {
  health: 100,
  energy: 100,
  position: ironMan.position,
  isJumping: false,
  isAttacking: false
};

function updateHUD() {
  healthEl.textContent = playerState.health;
  energyEl.textContent = playerState.energy;
}

function damagePlayer(amount) {
  playerState.health = Math.max(0, playerState.health - amount);
  updateHUD();
  shake = 0.2;

  if (playerState.health <= 0) {
    messageEl.textContent = "GAME OVER";
  }
}

function spendEnergy(amount) {
  if (playerState.energy >= amount) {
    playerState.energy -= amount;
    updateHUD();
    return true;
  }
  return false;
}

function updateEnemies(delta) {
  // Member 2 will implement here
}

function updateAIPartner(delta) {
  // Member 3 will implement here
}

updateHUD();

// ==================================
// INPUT
// ==================================
window.addEventListener("keydown", e => {
  keys[e.key.toLowerCase()] = true;

  if (
    e.code === "Space" ||
    e.code.startsWith("Arrow")
  ) {
    e.preventDefault();
  }

  if (e.key.toLowerCase() === "f") tryAttack();
});

window.addEventListener("keyup", e => {
  keys[e.key.toLowerCase()] = false;
});

window.addEventListener("contextmenu", e => {
  e.preventDefault();
  tryAttack();
});

function tryAttack() {
  if (attackCooldown > 0) return;
  if (playerState.isAttacking) return;
  if (!spendEnergy(FIRE_COST)) return;

  playerState.isAttacking = true;
  attackTimer = ATTACK_DURATION;
  attackCooldown = FIRE_COOLDOWN;

  repulsorBeam.visible = true;
  repulsorLight.intensity = 30;

  if (typeof damageEnemy === "function") {
    damageEnemy(15);
  }
}

// ==================================
// CAMERA FOLLOW
// ==================================
const cameraTarget = new THREE.Vector3();
const cameraOffset = new THREE.Vector3(0, 4.5, 8);

// ==================================
// ANIMATION
// ==================================
function animate() {
  requestAnimationFrame(animate);

  const delta = Math.min(clock.getDelta(), 0.05);
  const speed = MOVE_SPEED * delta;

  let moving = false;

  // WASD + Arrow keys
  const up = keys["w"] || keys["arrowup"];
  const down = keys["s"] || keys["arrowdown"];
  const left = keys["a"] || keys["arrowleft"];
  const right = keys["d"] || keys["arrowright"];

  if (up) { ironMan.position.z -= speed; moving = true; }
  if (down) { ironMan.position.z += speed; moving = true; }
  if (left) { ironMan.position.x -= speed; moving = true; }
  if (right) { ironMan.position.x += speed; moving = true; }

  // Diagonal fix
  if (moving) {
    const length = Math.sqrt(
      (up ? 1 : 0) + (down ? 1 : 0) +
      (left ? 1 : 0) + (right ? 1 : 0)
    );

    if (length > 1) {
      const correction = speed / Math.sqrt(2);
      const cx = (right ? 1 : 0) - (left ? 1 : 0);
      const cz = (down ? 1 : 0) - (up ? 1 : 0);
      ironMan.position.x += cx * (correction - speed);
      ironMan.position.z += cz * (correction - speed);
    }
  }

  // Smooth rotation
  let targetRotation = ironMan.rotation.y;
  if (up) targetRotation = 0;
  if (down) targetRotation = Math.PI;
  if (left) targetRotation = -Math.PI / 2;
  if (right) targetRotation = Math.PI / 2;
  if (up && right) targetRotation = Math.PI / 4;
  if (up && left) targetRotation = -Math.PI / 4;
  if (down && right) targetRotation = (Math.PI * 3) / 4;
  if (down && left) targetRotation = -(Math.PI * 3) / 4;

  let diff = targetRotation - ironMan.rotation.y;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  ironMan.rotation.y += diff * Math.min(1, delta * 12);

  // Jump
  if (keys[" "] && !isJumping) {
    velocityY = JUMP_VELOCITY;
    isJumping = true;
    playerState.isJumping = true;
  }

  if (isJumping) {
    velocityY -= GRAVITY * delta;
    ironMan.position.y += velocityY * delta;

    if (ironMan.position.y <= 0) {
      ironMan.position.y = 0;
      velocityY = 0;
      isJumping = false;
      playerState.isJumping = false;
    }
  }

  // Thruster glow during jump
  const thrusterIntensity = isJumping ? 8 : 0;
  thrusterL.intensity += (thrusterIntensity - thrusterL.intensity) * 0.2;
  thrusterR.intensity += (thrusterIntensity - thrusterR.intensity) * 0.2;

  // Boundary
  ironMan.position.x = THREE.MathUtils.clamp(ironMan.position.x, -13, 13);
  ironMan.position.z = THREE.MathUtils.clamp(ironMan.position.z, -13, 13);

  // Walk animation
  if (moving && !isJumping) {
    walkTime += delta * 10;
    idleTime = 0;
    const swing = Math.sin(walkTime) * 0.65;
    legs[0].rotation.x = swing;
    legs[1].rotation.x = -swing;
    arms[0].rotation.x = -swing * 0.8;
    arms[1].rotation.x = swing * 0.8;
    ironMan.position.y = Math.abs(Math.sin(walkTime * 2)) * 0.05;
  } else if (!isJumping) {
    idleTime += delta;
    const breathe = Math.sin(idleTime * 2) * 0.02;
    legs.forEach(l => {
      l.rotation.x = THREE.MathUtils.lerp(l.rotation.x, 0, 0.15);
    });
    arms.forEach(a => {
      a.rotation.x = THREE.MathUtils.lerp(a.rotation.x, 0, 0.15);
    });
    ironMan.position.y = breathe;
  }

  // Jump arm pose
  if (isJumping) {
    arms[0].rotation.x = THREE.MathUtils.lerp(arms[0].rotation.x, -0.9, 0.2);
    arms[1].rotation.x = THREE.MathUtils.lerp(arms[1].rotation.x, -0.9, 0.2);
  }

  // Attack
  if (attackCooldown > 0) attackCooldown -= delta;

  if (playerState.isAttacking) {
    attackTimer -= delta;

    const handPos = new THREE.Vector3();
    arms[1].getWorldPosition(handPos);
    handPos.y -= 0.85;

    repulsorBeam.position.copy(handPos);
    repulsorBeam.rotation.y = ironMan.rotation.y;

    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(
      new THREE.Vector3(0, 1, 0),
      ironMan.rotation.y
    );
    repulsorBeam.position.add(forward.clone().multiplyScalar(2));

    repulsorLight.position.copy(handPos);
    repulsorLight.intensity =
      30 + Math.sin(clock.elapsedTime * 40) * 10;

    arms[1].rotation.x = THREE.MathUtils.lerp(
      arms[1].rotation.x, -1.4, 0.3
    );
    repulsorBeam.material.opacity = 0.6 + Math.random() * 0.3;

    if (attackTimer <= 0) {
      playerState.isAttacking = false;
      repulsorBeam.visible = false;
      repulsorLight.intensity = 0;
    }
  }

  // Camera follow + shake
  cameraTarget.set(
    ironMan.position.x + cameraOffset.x,
    ironMan.position.y + cameraOffset.y,
    ironMan.position.z + cameraOffset.z
  );
  camera.position.lerp(cameraTarget, 0.08);

  if (shake > 0) {
    camera.position.x += (Math.random() - 0.5) * shake;
    camera.position.y += (Math.random() - 0.5) * shake;
    shake = Math.max(0, shake - delta);
  }

  camera.lookAt(
    ironMan.position.x,
    ironMan.position.y + 1.2,
    ironMan.position.z
  );

  // Arc reactor pulse
  const pulse = 1 + Math.sin(clock.elapsedTime * 5) * 0.15;
  reactor.scale.setScalar(pulse);
  reactorLight.position.copy(reactor.getWorldPosition(new THREE.Vector3()));
  reactorLight.intensity = 12 + Math.sin(clock.elapsedTime * 5) * 4;

  updateEnemies(delta);
  updateAIPartner(delta);

  composer.render();
}

animate();

// ==================================
// RESIZE
// ==================================
window.addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});