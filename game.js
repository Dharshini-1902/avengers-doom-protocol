import * as THREE from "three";

// ==================================
// 1. SCENE
// ==================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070b18);
scene.fog = new THREE.Fog(0x070b18, 20, 55);

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 5, 10);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

document.getElementById("game-container").innerHTML = "";
document.getElementById("game-container").appendChild(renderer.domElement);

// ==================================
// 2. LIGHTING
// ==================================

scene.add(new THREE.AmbientLight(0x8ba4cc, 1.5));

const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
mainLight.position.set(5, 12, 8);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 2048;
mainLight.shadow.mapSize.height = 2048;
mainLight.shadow.camera.left = -25;
mainLight.shadow.camera.right = 25;
mainLight.shadow.camera.top = 25;
mainLight.shadow.camera.bottom = -25;
scene.add(mainLight);

const blueLight = new THREE.PointLight(0x0088ff, 25, 15);
blueLight.position.set(-5, 4, -5);
scene.add(blueLight);

// ==================================
// 3. ARENA
// ==================================

const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(35, 35),
    new THREE.MeshStandardMaterial({
        color: 0x182438,
        metalness: 0.5,
        roughness: 0.6
    })
);

floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);

const grid = new THREE.GridHelper(35, 35, 0x00aaff, 0x263b55);
grid.position.y = 0.02;
scene.add(grid);

// Arena walls
const wallMaterial = new THREE.MeshStandardMaterial({
    color: 0x253a55,
    metalness: 0.7
});

function createWall(x, z, width, depth) {
    const wall = new THREE.Mesh(
        new THREE.BoxGeometry(width, 2, depth),
        wallMaterial
    );

    wall.position.set(x, 1, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    scene.add(wall);
}

createWall(0, -17.5, 35, 0.5);
createWall(0, 17.5, 35, 0.5);
createWall(-17.5, 0, 0.5, 35);
createWall(17.5, 0, 0.5, 35);

// Decorative energy pillars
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
// 4. MATERIALS
// ==================================

const red = new THREE.MeshStandardMaterial({
    color: 0xb51220,
    metalness: 0.75,
    roughness: 0.25
});

const gold = new THREE.MeshStandardMaterial({
    color: 0xf0b52c,
    metalness: 0.75,
    roughness: 0.2
});

const dark = new THREE.MeshStandardMaterial({
    color: 0x252b38,
    metalness: 0.7
});

const glow = new THREE.MeshBasicMaterial({
    color: 0x00dfff
});

// ==================================
// 5. IRON MAN MODEL
// ==================================

const ironMan = new THREE.Group();
scene.add(ironMan);

// Body
const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 1.15, 0.55),
    red
);
body.position.y = 1.45;
body.castShadow = true;
ironMan.add(body);

// Chest armour
const chest = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.55, 0.12),
    gold
);
chest.position.set(0, 1.65, 0.31);
chest.castShadow = true;
ironMan.add(chest);

// Arc reactor
const reactor = new THREE.Mesh(
    new THREE.CircleGeometry(0.19, 32),
    glow
);
reactor.position.set(0, 1.65, 0.38);
ironMan.add(reactor);

// Head
const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.65, 0.58),
    gold
);
head.position.y = 2.42;
head.castShadow = true;
ironMan.add(head);

// Face plate
const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.43, 0.3, 0.04),
    dark
);
face.position.set(0, 2.36, 0.3);
ironMan.add(face);

// Glowing eyes
for (let x of [-0.13, 0.13]) {
    const eye = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.05, 0.03),
        glow
    );
    eye.position.set(x, 2.43, 0.33);
    ironMan.add(eye);
}

// Animated arms
const arms = [];

for (let x of [-0.65, 0.65]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 1.85, 0);
    ironMan.add(pivot);

    const arm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.19, 0.85, 12),
        red
    );
    arm.position.y = -0.4;
    arm.castShadow = true;
    pivot.add(arm);

    const hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 16, 16),
        gold
    );
    hand.position.y = -0.85;
    hand.castShadow = true;
    pivot.add(hand);

    arms.push(pivot);
}

// Animated legs
const legs = [];

for (let x of [-0.25, 0.25]) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.95, 0);
    ironMan.add(pivot);

    const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.14, 0.85, 12),
        red
    );
    leg.position.y = -0.42;
    leg.castShadow = true;
    pivot.add(leg);

    const boot = new THREE.Mesh(
        new THREE.BoxGeometry(0.3, 0.18, 0.45),
        dark
    );
    boot.position.set(0, -0.83, 0.08);
    boot.castShadow = true;
    pivot.add(boot);

    legs.push(pivot);
}

// ==================================
// 6. REPULSOR BEAM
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

let attackTimer = 0;
const ATTACK_DURATION = 0.25;
const ATTACK_COOLDOWN = 0.5;
let attackCooldownTimer = 0;

// ==================================
// 7. MOVEMENT CONTROLS
// ==================================

const keys = {};

window.addEventListener("keydown", (e) => {
    keys[e.key.toLowerCase()] = true;

    if (e.code === "Space") e.preventDefault();
});

window.addEventListener("keyup", (e) => {
    keys[e.key.toLowerCase()] = false;
});

let velocityY = 0;
let isJumping = false;
let walkTime = 0;
let idleTime = 0;

const clock = new THREE.Clock();

// ==================================
// 8. SMOOTH CAMERA
// ==================================

const cameraTarget = new THREE.Vector3();
const cameraOffset = new THREE.Vector3(0, 4.5, 8);

// ==================================
// 9. SHARED STATE (M2 & M3 connect panna)
// ==================================

const playerState = {
    health: 100,
    energy: 100,
    position: ironMan.position,
    isJumping: isJumping,
    isAttacking: false
};

function updateHUD() {
    document.getElementById("health").textContent = playerState.health;
    document.getElementById("energy").textContent = playerState.energy;
}

function damagePlayer(amount) {
    playerState.health = Math.max(0, playerState.health - amount);
    updateHUD();

    if (playerState.health <= 0) {
        document.getElementById("message").textContent = "GAME OVER";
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

// M2 & M3 call panna functions (empty now, they will fill)
function updateEnemies(delta) {
    // Member 2 will implement here
}

function updateAIPartner(delta) {
    // Member 3 will implement here
}

updateHUD();

// ==================================
// 10. ATTACK INPUT
// ==================================

window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "f") {
        tryAttack();
    }
});

window.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    tryAttack();
});

function tryAttack() {
    if (attackCooldownTimer > 0) return;
    if (playerState.isAttacking) return;
    if (!spendEnergy(10)) return;

    playerState.isAttacking = true;
    attackTimer = ATTACK_DURATION;
    attackCooldownTimer = ATTACK_COOLDOWN;

    repulsorBeam.visible = true;
    repulsorLight.intensity = 30;

    // M2 hook — enemy damage
    if (typeof damageEnemy === "function") {
        damageEnemy(15);
    }
}

// ==================================
// 11. GAME ANIMATION
// ==================================

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const speed = 5 * delta;

    let moving = false;

    // Forward and backward
    if (keys["w"]) {
        ironMan.position.z -= speed;
        moving = true;
    }

    if (keys["s"]) {
        ironMan.position.z += speed;
        moving = true;
    }

    // Left and right
    if (keys["a"]) {
        ironMan.position.x -= speed;
        moving = true;
    }

    if (keys["d"]) {
        ironMan.position.x += speed;
        moving = true;
    }

    // Normalize diagonal movement
    if (moving) {
        const length = Math.sqrt(
            (keys["w"] ? 1 : 0) +
            (keys["s"] ? 1 : 0) +
            (keys["a"] ? 1 : 0) +
            (keys["d"] ? 1 : 0)
        );

        if (length > 1) {
            const correction = speed / Math.sqrt(2);
            const cx = (keys["d"] ? 1 : 0) - (keys["a"] ? 1 : 0);
            const cz = (keys["s"] ? 1 : 0) - (keys["w"] ? 1 : 0);

            ironMan.position.x += cx * (correction - speed);
            ironMan.position.z += cz * (correction - speed);
        }
    }

    // Smooth rotation toward movement direction
    let targetRotation = ironMan.rotation.y;

    if (keys["w"]) targetRotation = 0;
    if (keys["s"]) targetRotation = Math.PI;
    if (keys["a"]) targetRotation = -Math.PI / 2;
    if (keys["d"]) targetRotation = Math.PI / 2;

    if (keys["w"] && keys["d"]) targetRotation = Math.PI / 4;
    if (keys["w"] && keys["a"]) targetRotation = -Math.PI / 4;
    if (keys["s"] && keys["d"]) targetRotation = (Math.PI * 3) / 4;
    if (keys["s"] && keys["a"]) targetRotation = -(Math.PI * 3) / 4;

    let diff = targetRotation - ironMan.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;

    ironMan.rotation.y += diff * Math.min(1, delta * 12);

    // Jump
    if (keys[" "] && !isJumping) {
        velocityY = 8.5;
        isJumping = true;
        playerState.isJumping = true;
    }

    if (isJumping) {
        velocityY -= 22 * delta;
        ironMan.position.y += velocityY * delta;

        if (ironMan.position.y <= 0) {
            ironMan.position.y = 0;
            velocityY = 0;
            isJumping = false;
            playerState.isJumping = false;
        }
    }

    // Arena boundary
    ironMan.position.x = THREE.MathUtils.clamp(
        ironMan.position.x, -15, 15
    );

    ironMan.position.z = THREE.MathUtils.clamp(
        ironMan.position.z, -15, 15
    );

    // Walking animation
    if (moving && !isJumping) {
        walkTime += delta * 10;
        idleTime = 0;

        const swing = Math.sin(walkTime) * 0.65;

        legs[0].rotation.x = swing;
        legs[1].rotation.x = -swing;

        arms[0].rotation.x = -swing * 0.8;
        arms[1].rotation.x = swing * 0.8;

        ironMan.position.y = Math.abs(Math.sin(walkTime * 2)) * 0.06;
    } else if (!isJumping) {
        idleTime += delta;

        const breathe = Math.sin(idleTime * 2) * 0.02;

        legs.forEach(leg => {
            leg.rotation.x = THREE.MathUtils.lerp(
                leg.rotation.x, 0, 0.15
            );
        });

        arms.forEach(arm => {
            arm.rotation.x = THREE.MathUtils.lerp(
                arm.rotation.x, 0, 0.15
            );
        });

        ironMan.position.y = breathe;
    }

    // Jump arm pose
    if (isJumping) {
        arms[0].rotation.x = THREE.MathUtils.lerp(
            arms[0].rotation.x, -0.9, 0.2
        );
        arms[1].rotation.x = THREE.MathUtils.lerp(
            arms[1].rotation.x, -0.9, 0.2
        );
    }

    // Attack timer + cooldown
    if (attackCooldownTimer > 0) {
        attackCooldownTimer -= delta;
    }

    if (playerState.isAttacking) {
        attackTimer -= delta;

        // Beam position — right hand
        const handPos = new THREE.Vector3();
        arms[1].getWorldPosition(handPos);
        handPos.y -= 0.85;

        repulsorBeam.position.copy(handPos);

        // Beam faces forward (Iron Man rotation)
        repulsorBeam.rotation.y = ironMan.rotation.y;

        // Beam forward offset
        const forward = new THREE.Vector3(0, 0, -1)
            .applyAxisAngle(new THREE.Vector3(0, 1, 0), ironMan.rotation.y);

        repulsorBeam.position.add(forward.clone().multiplyScalar(2));

        // Light
        repulsorLight.position.copy(handPos);
        repulsorLight.intensity = 30 + Math.sin(clock.elapsedTime * 40) * 10;

        // Arm raise
        arms[1].rotation.x = THREE.MathUtils.lerp(
            arms[1].rotation.x, -1.4, 0.3
        );

        // Beam flicker
        repulsorBeam.material.opacity = 0.6 + Math.random() * 0.3;

        if (attackTimer <= 0) {
            playerState.isAttacking = false;
            repulsorBeam.visible = false;
            repulsorLight.intensity = 0;
        }
    }

    // Smooth camera follow
    cameraTarget.set(
        ironMan.position.x + cameraOffset.x,
        ironMan.position.y + cameraOffset.y,
        ironMan.position.z + cameraOffset.z
    );

    camera.position.lerp(cameraTarget, 0.08);

    camera.lookAt(
        ironMan.position.x,
        ironMan.position.y + 1.2,
        ironMan.position.z
    );

    // Arc reactor pulse
    const pulse = 1 + Math.sin(clock.elapsedTime * 5) * 0.15;
    reactor.scale.setScalar(pulse);

    // Update M2 & M3 logic
    updateEnemies(delta);
    updateAIPartner(delta);

    renderer.render(scene, camera);
}

animate();

// ==================================
// 12. RESPONSIVE WINDOW
// ==================================

window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(window.innerWidth, window.innerHeight);
});