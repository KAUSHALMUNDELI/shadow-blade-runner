import * as THREE from 'three';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { sound } from './audio.js';
import {
  createHeroAric,
  animateHero,
  applyHeroStageSuit,
  createBrickTexture,
  createMarioPipe,
  createMysteryBlock,
  createCoinMesh,
  createThornCrawler,
  createCanopyWisp,
  createBeastEnemy,
  createPipeGuard,
  createBulletMesh,
  createAnimalBoss,
  createPowerPickup,
  createPowerChest,
  createCheckpointFlag
} from './entities.js';

// Lock landscape on mobile Capacitor
(async () => {
  try {
    await ScreenOrientation.lock({ orientation: 'landscape' });
  } catch {
    // Web browser fallback
  }
})();

const POWERS = ['FIRE', 'SHIELD', 'LIGHTNING'];
const POWER_COLORS = {
  FIRE: 0xf97316,
  SHIELD: 0x22d3ee,
  LIGHTNING: 0xfacc15
};

const STAGE_LEN = 450;

const STAGES = [
  {
    name: 'Emerald Valley',
    suit: 'Spider-Agile',
    bossName: 'MAHA SHER - JUNGLE KING',
    bg: 0x5c94fc,
    fog: 0x93c5fd,
    ambient: 0xe0f2fe,
    hemiSky: 0xf0f9ff,
    hemiGround: 0x15803d,
    dir: 0xfffbeb,
    mountainFar: 0x1e3a8a,
    mountainMid: 0x15803d,
    mountainNear: 0x22c55e,
    trunk: 0x78350f,
    leaf: 0x16a34a,
    water: 0x38bdf8
  },
  {
    name: 'Snow Pahad Peaks',
    suit: 'Iron-Armored',
    bossName: 'HIM-VANAR - SNOW APE',
    bg: 0x60a5fa,
    fog: 0xbfdbfe,
    ambient: 0xe0f2fe,
    hemiSky: 0xffffff,
    hemiGround: 0x475569,
    dir: 0xf8fafc,
    mountainFar: 0x334155,
    mountainMid: 0x64748b,
    mountainNear: 0x94a3b8,
    trunk: 0x475569,
    leaf: 0xe2e8f0,
    water: 0x7dd3fc
  },
  {
    name: 'Jwalamukhi Volcano',
    suit: 'Hulk-Titan',
    bossName: 'AGNI NAAG - VOLCANO BEAST',
    bg: 0x7f1d1d,
    fog: 0x991b1b,
    ambient: 0xfed7aa,
    hemiSky: 0xfb923c,
    hemiGround: 0x450a0a,
    dir: 0xfde68a,
    mountainFar: 0x450a0a,
    mountainMid: 0x7c2d12,
    mountainNear: 0x9a3412,
    trunk: 0x292524,
    leaf: 0xea580c,
    water: 0xf97316
  },
  {
    name: 'Sky Shrine Citadel',
    suit: 'Overdrive',
    bossName: 'VAJRA SHER - SKY TITAN',
    bg: 0x0ea5e9,
    fog: 0xbae6fd,
    ambient: 0xf3e8ff,
    hemiSky: 0xfaf5ff,
    hemiGround: 0x6b21a8,
    dir: 0xffffff,
    mountainFar: 0x312e81,
    mountainMid: 0x4c1d95,
    mountainNear: 0x7e22ce,
    trunk: 0x312e81,
    leaf: 0xc084fc,
    water: 0x22d3ee
  }
];

// DOM Elements
const canvas = document.getElementById('game-canvas');
const overlay = document.getElementById('overlay');
const modalTitle = document.getElementById('modal-title');
const modalSub = document.getElementById('modal-sub');
const btnStart = document.getElementById('btn-start');
const btnResume = document.getElementById('btn-resume');

const hudZone = document.getElementById('hud-zone');
const hudScore = document.getElementById('hud-score');
const hudDist = document.getElementById('hud-dist');
const hudLives = document.getElementById('hud-lives');
const hudPower = document.getElementById('hud-power');
const hudBest = document.getElementById('hud-best');

const btnGfx = document.getElementById('btn-gfx');
const btnMute = document.getElementById('btn-mute');
const btnPause = document.getElementById('btn-pause');

const bossBarWrap = document.getElementById('boss-bar-wrap');
const bossNameEl = document.getElementById('boss-name');
const bossHpFill = document.getElementById('boss-hp-fill');
const bannerMsg = document.getElementById('banner-msg');

let bestDist = 0;
try { bestDist = Number(localStorage.getItem('sbr_best_dist') || 0); } catch {}
let highGfx = true;
let bannerTimer = null;

function showBanner(text) {
  if (!bannerMsg) return;
  bannerMsg.textContent = text;
  bannerMsg.classList.add('show');
  if (bannerTimer) clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => bannerMsg.classList.remove('show'), 2200);
}

// Three.js Renderer, Scene & Camera
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;

const scene = new THREE.Scene();
scene.background = new THREE.Color(STAGES[0].bg);
scene.fog = new THREE.FogExp2(STAGES[0].fog, 0.0075);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(0, 4.4, 15.2);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Lights
const ambientLight = new THREE.AmbientLight(STAGES[0].ambient, 0.95);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(STAGES[0].hemiSky, STAGES[0].hemiGround, 1.3);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(STAGES[0].dir, 1.9);
dirLight.position.set(8, 18, 12);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 55;
const d = 20;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);
scene.add(dirLight.target);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
rimLight.position.set(-10, 6, -8);
scene.add(rimLight);

// Parallax Background Layers (Bright Blue Sky, Fluffy Clouds, Green Hills & Bushes, Waterfalls)
const parallaxGroup = new THREE.Group();
scene.add(parallaxGroup);

const mountainFarMat = new THREE.MeshStandardMaterial({ color: STAGES[0].mountainFar, roughness: 0.9 });
const mountainMidMat = new THREE.MeshStandardMaterial({ color: STAGES[0].mountainMid, roughness: 0.85 });
const mountainNearMat = new THREE.MeshStandardMaterial({ color: STAGES[0].mountainNear, roughness: 0.75 });
const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, emissive: 0xffffff, emissiveIntensity: 0.28 });
const trunkMat = new THREE.MeshStandardMaterial({ color: STAGES[0].trunk, roughness: 0.8 });
const leafMat = new THREE.MeshStandardMaterial({ color: STAGES[0].leaf, roughness: 0.6 });
const waterfallMat = new THREE.MeshStandardMaterial({
  color: STAGES[0].water,
  emissive: 0x0284c7,
  emissiveIntensity: 0.45,
  transparent: true,
  opacity: 0.86,
  roughness: 0.2
});
const foamMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.85 });

const parallaxItems = [];
const waterfalls = [];

function buildParallax() {
  const span = 180;
  // Far tall snow-capped mountains
  for (let x = -30; x < span - 30; x += 22) {
    const h = 18 + ((Math.abs(x) * 5) % 9);
    const grp = new THREE.Group();
    const peak = new THREE.Mesh(new THREE.ConeGeometry(13, h, 6), mountainFarMat);
    peak.position.y = h / 2 - 2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(4.6, h * 0.34, 6), snowCapMat);
    cap.position.y = h - h * 0.17 - 2;
    grp.add(peak, cap);
    grp.position.set(x, 0, -48 - (Math.abs(x) % 5));
    parallaxGroup.add(grp);
    parallaxItems.push({ mesh: grp, span });
  }

  // Mid layered mountains + animated waterfalls
  for (let x = -25; x < span - 25; x += 18) {
    const h = 12 + ((Math.abs(x) * 7) % 6);
    const grp = new THREE.Group();
    const m = new THREE.Mesh(new THREE.ConeGeometry(9.5, h, 7), mountainMidMat);
    m.position.y = h / 2 - 2;
    grp.add(m);

    if (Math.abs(Math.round(x / 18)) % 2 === 1) {
      const wfGroup = new THREE.Group();
      const stream = new THREE.Mesh(new THREE.BoxGeometry(2.1, h * 0.78, 0.5), waterfallMat);
      stream.position.set(0, h * 0.39 - 1.5, 4.2);
      const streaks = [];
      for (let s = 0; s < 4; s++) {
        const streak = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.3, 0.6), foamMat);
        streak.position.set((s - 1.5) * 0.48, (s * 2.1) % (h * 0.7), 4.35);
        wfGroup.add(streak);
        streaks.push(streak);
      }
      const splash = new THREE.Mesh(new THREE.SphereGeometry(1.35, 10, 8), foamMat);
      splash.scale.set(1.5, 0.55, 0.9);
      splash.position.set(0, -1.3, 4.4);
      wfGroup.add(stream, splash);
      grp.add(wfGroup);
      waterfalls.push({ streaks, splash, maxH: h * 0.75 });
    }

    grp.position.set(x, 0, -31 - (Math.abs(x) % 4));
    parallaxGroup.add(grp);
    parallaxItems.push({ mesh: grp, span });
  }

  // Near Mario-style green hills, bushes & rounded trees
  for (let x = -20; x < span - 20; x += 10) {
    const hill = new THREE.Mesh(new THREE.SphereGeometry(5.8, 14, 10), mountainNearMat);
    hill.scale.set(1.55, 0.82, 0.7);
    hill.position.set(x, -1.3, -16);
    parallaxGroup.add(hill);
    parallaxItems.push({ mesh: hill, span });

    // Multi-puff Mario green bush
    const bush = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(1.15, 10, 8), leafMat);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), leafMat);
    b2.position.set(0.95, -0.2, 0);
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), leafMat);
    b3.position.set(-0.95, -0.2, 0);
    bush.add(b1, b2, b3);
    bush.position.set(x + 1.5, 0.25, -7.5 - (Math.abs(x) % 3));
    parallaxGroup.add(bush);
    parallaxItems.push({ mesh: bush, span });

    const h = 4.6 + (Math.abs(x * 3) % 3);
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, h, 7), trunkMat);
    trunk.position.y = h / 2 - 1;
    const crown = new THREE.Mesh(new THREE.SphereGeometry(1.75, 10, 10), leafMat);
    crown.position.y = h - 0.3;
    tree.add(trunk, crown);
    tree.position.set(x + 4.8, 0, -11 - (Math.abs(x) % 3));
    parallaxGroup.add(tree);
    parallaxItems.push({ mesh: tree, span });
  }

  // Fluffy Mario-style white clouds
  for (let x = -20; x < span - 20; x += 14) {
    const cloud = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 8), cloudMat);
    const c2 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 8), cloudMat);
    c2.position.set(1.25, -0.2, 0);
    const c3 = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), cloudMat);
    c3.position.set(-1.2, -0.22, 0);
    const c4 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 10, 8), cloudMat);
    c4.position.set(0.2, 0.55, 0);
    cloud.add(c1, c2, c3, c4);
    cloud.position.set(x, 8.8 + (Math.abs(x) % 4), -19 - (Math.abs(x) % 6));
    parallaxGroup.add(cloud);
    parallaxItems.push({ mesh: cloud, span });
  }
}
buildParallax();

// Game World State
const worldGroup = new THREE.Group();
scene.add(worldGroup);

const hero = createHeroAric();
scene.add(hero);

const platforms = [];
const hazards = [];
const climbables = [];
const chests = [];
const powerPickups = [];
const mysteryBlocks = [];
const floatingCoins = [];
const checkpoints = [];
const enemies = [];
const projectiles = [];
const particles = [];

const brickTex = createBrickTexture();
const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.65 });
const grassMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.45 });
const goldMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  emissive: 0x92400e,
  emissiveIntensity: 0.3,
  metalness: 0.6,
  roughness: 0.3
});
const ladderWoodMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 });
const ladderRungMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.4 });

function addPlatform(x, y, w, h, isGold = false, isWall = false) {
  const grp = new THREE.Group();
  let mat = isGold ? goldMat : brickMat;
  if (!isGold) {
    const tex = brickTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(Math.max(1, Math.round(w / 1.8)), Math.max(1, Math.round(h / 1.2)));
    mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.65 });
  }
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.2), mat);
  base.receiveShadow = true;
  base.castShadow = true;
  grp.add(base);

  if (!isGold && !isWall && h >= 1.5) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.28, 3.35), grassMat);
    top.position.y = h / 2 - 0.06;
    top.receiveShadow = true;
    grp.add(top);
  }

  grp.position.set(x, y, 0);
  worldGroup.add(grp);
  platforms.push({
    x,
    y,
    w,
    h,
    left: x - w / 2,
    right: x + w / 2,
    top: y + h / 2,
    bottom: y - h / 2,
    isWall,
    mesh: grp
  });
}

function addPipe(x, h = 2.4) {
  const mesh = createMarioPipe(h, 0.65);
  mesh.position.set(x, h / 2, 0);
  worldGroup.add(mesh);
  platforms.push({
    x,
    y: h / 2,
    w: 1.55,
    h,
    left: x - 0.775,
    right: x + 0.775,
    top: h,
    bottom: 0,
    isWall: true,
    isPipe: true,
    mesh
  });
}

function addBrickStaircase(startX, baseY, steps = 3, stepDir = 1) {
  const stepW = 1.25;
  const stepH = 0.85;
  for (let i = 0; i < steps; i++) {
    const sx = startX + stepDir * i * stepW;
    const sh = (i + 1) * stepH;
    addPlatform(sx, baseY + sh / 2, stepW, sh, false, false);
  }
}

function addMysteryBlock(x, y, reward = 'AUTO') {
  const mesh = createMysteryBlock();
  mesh.position.set(x, y, 0);
  worldGroup.add(mesh);
  const mb = {
    x,
    y,
    baseY: y,
    used: false,
    bounceTimer: 0,
    reward,
    mesh
  };
  mysteryBlocks.push(mb);
  platforms.push({
    x,
    y,
    w: 1.05,
    h: 1.05,
    left: x - 0.525,
    right: x + 0.525,
    top: y + 0.525,
    bottom: y - 0.525,
    isWall: false,
    mysteryRef: mb,
    mesh
  });
}

function addSpike(x, y, count = 3) {
  const grp = new THREE.Group();
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 0.6
  });
  for (let i = 0; i < count; i++) {
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 6), spikeMat);
    s.position.set((i - (count - 1) / 2) * 0.46, 0.36, 0);
    grp.add(s);
  }
  grp.position.set(x, y, 0);
  worldGroup.add(grp);
  hazards.push({ x, y, w: count * 0.45, h: 0.7, mesh: grp });
}

function addClimbable(x, y, h = 4.5) {
  const grp = new THREE.Group();
  const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, h, 8), ladderWoodMat);
  railL.position.set(-0.34, h / 2, 0.35);
  const railR = railL.clone();
  railR.position.x = 0.34;
  grp.add(railL, railR);

  for (let ry = 0.45; ry < h - 0.15; ry += 0.62) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.68, 6), ladderRungMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, ry, 0.35);
    grp.add(rung);
  }

  grp.position.set(x, y, 0);
  worldGroup.add(grp);
  climbables.push({ x, y, w: 1.0, h, mesh: grp });
}

function spawnPowerPickup(x, y, kind) {
  const mesh = createPowerPickup(kind);
  mesh.position.set(x, y, 0);
  worldGroup.add(mesh);
  powerPickups.push({ x, y, kind, collected: false, mesh });
}

function spawnChest(x, y) {
  const mesh = createPowerChest();
  mesh.position.set(x, y, 0);
  worldGroup.add(mesh);
  chests.push({ x, y, opened: false, mesh });
}

function spawnCheckpoint(x, y) {
  const mesh = createCheckpointFlag();
  mesh.position.set(x, y, 0);
  worldGroup.add(mesh);
  checkpoints.push({ x, y, reached: false, mesh });
}

function isInsideWall(x, y) {
  for (const p of platforms) {
    if (p.isWall && x + 0.6 > p.left && x - 0.6 < p.right && y < p.top) {
      return true;
    }
  }
  return false;
}

function spawnEnemy(x, y, kind = 'monkey', stage = 0) {
  if (isInsideWall(x, y)) return;
  let mesh;
  if (kind === 'wisp') {
    mesh = createCanopyWisp();
  } else if (kind === 'pipe_guard') {
    mesh = createPipeGuard();
  } else if (kind === 'sher' || kind === 'snake' || kind === 'monkey' || kind === 'kutta') {
    mesh = createBeastEnemy(kind);
  } else {
    mesh = createThornCrawler();
  }
  mesh.position.set(x, y, 0);
  worldGroup.add(mesh);

  const extraHp = stage >= 2 ? 1 : 0;
  const speedScale = 1.0 + Math.min(0.65, stage * 0.16);

  let hp = 2 + extraHp;
  let speed = 3.6 * speedScale;
  let scoreVal = 90;
  let range = 4.8;
  if (kind === 'wisp') {
    hp = 1 + extraHp;
    speed = 2.8 * speedScale;
    scoreVal = 70;
  } else if (kind === 'sher') {
    hp = 3 + extraHp;
    speed = 5.2 * speedScale;
    scoreVal = 180;
    range = 5.5;
  } else if (kind === 'snake') {
    hp = 2 + extraHp;
    speed = 4.5 * speedScale;
    scoreVal = 150;
    range = 5.0;
  } else if (kind === 'monkey') {
    hp = 2 + extraHp;
    speed = 5.4 * speedScale;
    scoreVal = 140;
    range = 5.2;
  } else if (kind === 'pipe_guard') {
    hp = 2 + extraHp;
    speed = 4.0 * speedScale;
    scoreVal = 160;
    range = 3.0;
  }

  enemies.push({
    kind,
    mesh,
    x,
    y,
    baseX: x,
    baseY: y,
    vx: -speed,
    vy: 0,
    speed,
    hp,
    range,
    scoreVal,
    hitFlash: 0,
    hopTimer: 1.0 + Math.random() * 1.4,
    shootTimer: 1.2 + Math.random() * 1.3
  });
}

let boss = null;
let nextBossX = STAGE_LEN - 20;
function spawnBoss(arenaX = STAGE_LEN - 20, stage = 0) {
  const mesh = createAnimalBoss(stage);
  mesh.position.set(arenaX, 0, 0);
  worldGroup.add(mesh);
  const maxHp = 26 + stage * 10;
  const s = STAGES[Math.min(Math.max(0, stage), STAGES.length - 1)];
  boss = {
    mesh,
    x: arenaX,
    y: 0,
    hp: maxHp,
    maxHp,
    attackTimer: 1.4,
    phase: 1,
    hitFlash: 0,
    arenaX,
    stage
  };
  if (bossNameEl) bossNameEl.textContent = s.bossName;
  if (bossBarWrap) bossBarWrap.style.display = 'block';
  if (bossHpFill) bossHpFill.style.width = '100%';
  showBanner('BOSS: ' + s.bossName + '!');
  sound.playBossSlam();
}

function spawnParticles(x, y, color, count = 10, speed = 4) {
  const mat = new THREE.MeshBasicMaterial({ color });
  const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, (Math.random() - 0.5) * 0.6);
    scene.add(m);
    particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * speed * 2,
      vy: Math.random() * speed * 1.4 + 1,
      life: 0.45 + Math.random() * 0.35
    });
  }
}

// Procedural Level Generator (Mario Pipes, Brick Platforms/Stairs, '?' Mystery Blocks, Challenging Enemies)
let generatedUntilX = 0;
let powerSpawnIdx = 0;

function generateChunk() {
  while (generatedUntilX < player.x + 56) {
    const segLen = 15 + Math.floor(Math.random() * 6);
    const stage = Math.floor(generatedUntilX / STAGE_LEN);
    const isBossArena = Math.abs(generatedUntilX - nextBossX) < 28;

    if (isBossArena) {
      addPlatform(generatedUntilX + 18, -1, 38, 2, true);
      spawnBoss(nextBossX + 8, stage);
      generatedUntilX += 38;
      nextBossX += STAGE_LEN;
      continue;
    }

    const gap = generatedUntilX > 22 ? (Math.random() < (stage >= 1 ? 0.52 : 0.38) ? 2.4 : 0) : 0;
    const startX = generatedUntilX + gap;
    addPlatform(startX + segLen / 2, -1, segLen, 2);

    // Green Mario Pipe obstacle (replaces plain grey pillars)
    let hasPipe = false;
    const pipeX = startX + segLen * 0.32;
    const pipeH = 2.1 + Math.random() * 1.1;
    if (generatedUntilX > 15 && Math.random() < (stage >= 1 ? 0.68 : 0.55)) {
      hasPipe = true;
      addPipe(pipeX, pipeH);

      // Brick staircase before tall pipes so hero must climb/step up
      if (pipeH > 2.45 && Math.random() < 0.72) {
        addBrickStaircase(pipeX - 4.2, 0, 3, 1);
      }

      // Pipe-guard enemy patrolling right beside the pipe
      if (Math.random() < 0.65) {
        spawnEnemy(pipeX + 2.2, 0, 'pipe_guard', stage);
      }
    }

    // Yellow '?' Mystery Blocks (coins or power-ups when hit from below)
    if (generatedUntilX > 12 && Math.random() < 0.75) {
      const mbX = startX + segLen * 0.48;
      addMysteryBlock(mbX, 3.1, Math.random() < 0.4 ? 'POWER' : 'COIN');
      if (Math.random() < 0.45) {
        addMysteryBlock(mbX + 1.15, 3.1, 'COIN');
      }
    }

    // Mid-level brown Brick platform + Ladder + Brick Staircase
    if (Math.random() < 0.82) {
      const pY = 2.25 + Math.random() * 0.65;
      const pW = 4.8 + Math.random() * 2.6;
      const pX = startX + segLen * 0.64;
      addPlatform(pX, pY, pW, 0.6);

      // Climbable ladder to reach elevated brick platform
      const ladderX = pX - pW / 2 - 0.55;
      addClimbable(ladderX, 0, pY + 1.0);

      // Spawn Monkey or Snake on the elevated brick platform too
      if (Math.random() < 0.62) {
        const platKind = Math.random() < 0.55 ? 'monkey' : 'snake';
        spawnEnemy(pX, pY + 0.3, platKind, stage);
      }

      // Upper-route high brick platform + second ladder + Mystery/Chest
      if (Math.random() < 0.55) {
        const highY = pY + 2.4;
        const highW = 4.0 + Math.random() * 2.0;
        const highX = pX + 1.1;
        addPlatform(highX, highY, highW, 0.6);
        addClimbable(pX + pW / 2 - 0.4, pY + 0.3, 2.8);

        if (Math.random() < 0.6) {
          addMysteryBlock(highX, highY + 2.7, 'POWER');
        } else {
          spawnChest(highX, highY + 0.3);
        }
      } else if (Math.random() < 0.45) {
        spawnChest(pX, pY + 0.3);
      }

      if (hasPipe && Math.random() < 0.4) {
        const pKind = POWERS[powerSpawnIdx % POWERS.length];
        powerSpawnIdx++;
        spawnPowerPickup(pipeX + 1.5, 0.1, pKind);
      }
    }

    // Hazards
    if (generatedUntilX > 16 && Math.random() < (stage >= 1 ? 0.55 : 0.38)) {
      addSpike(startX + segLen * 0.78, 0, stage >= 2 ? 4 : 3);
    }

    // Ground Enemies between pipes & platforms: Monkey, Sher, Snake, Pipe Guard
    if (generatedUntilX > 14) {
      const pool = ['monkey', 'sher', 'snake', 'pipe_guard', 'wisp'];
      const kind = pool[Math.floor(Math.random() * pool.length)];
      const ex = startX + segLen * 0.68;
      spawnEnemy(ex, kind === 'wisp' ? 2.6 : 0, kind, stage);

      if (Math.random() < (stage >= 1 ? 0.55 : 0.35)) {
        const kind2 = ['monkey', 'sher', 'snake'][Math.floor(Math.random() * 3)];
        spawnEnemy(startX + segLen * 0.88, 0, kind2, stage);
      }
    }

    // Checkpoints every ~140m
    if (Math.floor(startX / 140) > Math.floor((startX - segLen) / 140) && startX > 60) {
      spawnCheckpoint(startX + 2, 0);
    }

    generatedUntilX = startX + segLen;
  }
}

// Player & Game State (Start with NO power-up: activePower = null)
const player = {
  x: 0,
  y: 0.5,
  vx: 0,
  vy: 0,
  facing: 1,
  hp: 5,
  maxHp: 5,
  grounded: false,
  crouching: false,
  climbing: false,
  jumpsLeft: 2,
  invuln: 0,
  attackTimer: 0,
  attackCooldown: 0,
  shootTimer: 0,
  shootCooldown: 0,
  activePower: null,
  powerTimer: 0,
  checkpointX: 0,
  checkpointY: 1
};

const gameState = {
  running: false,
  paused: false,
  score: 0,
  maxDist: 0,
  stage: 0
};

function applyStageTheme(stageIdx) {
  const s = STAGES[Math.min(Math.max(0, stageIdx), STAGES.length - 1)];
  scene.background.setHex(s.bg);
  scene.fog.color.setHex(s.fog);
  ambientLight.color.setHex(s.ambient);
  hemiLight.color.setHex(s.hemiSky);
  hemiLight.groundColor.setHex(s.hemiGround);
  dirLight.color.setHex(s.dir);
  mountainFarMat.color.setHex(s.mountainFar);
  mountainMidMat.color.setHex(s.mountainMid);
  mountainNearMat.color.setHex(s.mountainNear);
  trunkMat.color.setHex(s.trunk);
  leafMat.color.setHex(s.leaf);
  waterfallMat.color.setHex(s.water);
  applyHeroStageSuit(hero, stageIdx);
}

function resetWorld() {
  while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
  for (const p of particles) scene.remove(p.mesh);
  for (const pr of projectiles) scene.remove(pr.mesh);
  for (const fc of floatingCoins) scene.remove(fc.mesh);

  platforms.length = 0;
  hazards.length = 0;
  climbables.length = 0;
  chests.length = 0;
  powerPickups.length = 0;
  mysteryBlocks.length = 0;
  floatingCoins.length = 0;
  checkpoints.length = 0;
  enemies.length = 0;
  projectiles.length = 0;
  particles.length = 0;
  boss = null;
  if (bossBarWrap) bossBarWrap.style.display = 'none';

  generatedUntilX = 0;
  powerSpawnIdx = 0;
  nextBossX = STAGE_LEN - 20;
  addPlatform(0, -1, 24, 2);
  addMysteryBlock(5.5, 3.0, 'COIN');
  addMysteryBlock(6.65, 3.0, 'POWER');
  addPipe(10.5, 2.2);
  generatedUntilX = 12;

  player.x = 0;
  player.y = 0.5;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.hp = 5;
  player.grounded = false;
  player.crouching = false;
  player.climbing = false;
  player.jumpsLeft = 2;
  player.invuln = 0;
  player.attackTimer = 0;
  player.attackCooldown = 0;
  player.shootTimer = 0;
  player.shootCooldown = 0;
  player.activePower = null;
  player.powerTimer = 0;
  player.checkpointX = 0;
  player.checkpointY = 1;

  gameState.score = 0;
  gameState.maxDist = 0;
  gameState.stage = 0;
  applyStageTheme(0);

  generateChunk();
  updateHUD();
}

function updateHUD() {
  const s = STAGES[Math.min(gameState.stage, STAGES.length - 1)];
  if (hudZone) hudZone.textContent = 'Zone ' + (gameState.stage + 1) + ': ' + s.name + ' (' + s.suit + ')';
  if (hudScore) hudScore.textContent = String(gameState.score);
  const distM = Math.floor(gameState.maxDist);
  if (hudDist) hudDist.textContent = distM + ' m';
  if (distM > bestDist) {
    bestDist = distM;
    try { localStorage.setItem('sbr_best_dist', String(bestDist)); } catch {}
  }
  if (hudBest) hudBest.textContent = bestDist + ' m';
  if (hudLives) hudLives.textContent = player.hp > 0 ? '❤️'.repeat(player.hp) : '💀';
  if (hudPower) {
    if (player.activePower && player.powerTimer > 0) {
      hudPower.textContent = player.activePower + ' ' + Math.ceil(player.powerTimer) + 's';
    } else {
      hudPower.textContent = 'NONE';
    }
  }
}
// Input Handling
const input = { left: false, right: false, up: false, down: false, jump: false, attack: false, shoot: false, power: false };

window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'ArrowUp' || e.code === 'KeyW') input.up = true;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') input.down = true;
  if (e.code === 'Space') {
    input.jump = true;
    triggerJump();
  }
  if (e.code === 'KeyJ' || e.code === 'KeyK') {
    input.attack = true;
    triggerAttack();
  }
  if (e.code === 'KeyL' || e.code === 'KeyF') {
    input.shoot = true;
    triggerShoot();
  }
  if (e.code === 'KeyE' || e.code === 'ShiftLeft') {
    input.power = true;
    triggerPower();
  }
  if (e.code === 'Escape' && gameState.running) togglePause();
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
  if (e.code === 'ArrowUp' || e.code === 'KeyW') input.up = false;
  if (e.code === 'ArrowDown' || e.code === 'KeyS') input.down = false;
  if (e.code === 'Space') input.jump = false;
  if (e.code === 'KeyJ' || e.code === 'KeyK') input.attack = false;
  if (e.code === 'KeyL' || e.code === 'KeyF') input.shoot = false;
  if (e.code === 'KeyE' || e.code === 'ShiftLeft') input.power = false;
});

function bindBtn(selector, action) {
  const el = document.querySelector(selector);
  if (!el) return;
  let lastTouch = 0;
  const press = () => {
    el.classList.add('active');
    if (action === 'jump') {
      if (!input[action]) triggerJump();
    } else if (action === 'attack') {
      triggerAttack();
    } else if (action === 'shoot') {
      triggerShoot();
    } else if (action === 'power') {
      triggerPower();
    }
    input[action] = true;
  };
  const release = () => {
    input[action] = false;
    el.classList.remove('active');
  };
  el.addEventListener('touchstart', (e) => {
    e.preventDefault();
    lastTouch = Date.now();
    press();
  }, { passive: false });
  el.addEventListener('touchend', (e) => {
    e.preventDefault();
    lastTouch = Date.now();
    if (e.targetTouches && e.targetTouches.length > 0) return;
    release();
  }, { passive: false });
  el.addEventListener('touchcancel', (e) => {
    e.preventDefault();
    if (e.targetTouches && e.targetTouches.length > 0) return;
    release();
  }, { passive: false });
  el.addEventListener('mousedown', (e) => {
    if (Date.now() - lastTouch < 500) return;
    e.preventDefault();
    press();
  });
  el.addEventListener('mouseup', (e) => {
    if (Date.now() - lastTouch < 500) return;
    e.preventDefault();
    release();
  });
  el.addEventListener('mouseleave', release);
}

bindBtn('[data-action="left"]', 'left');
bindBtn('[data-action="right"]', 'right');
bindBtn('[data-action="up"]', 'up');
bindBtn('[data-action="down"]', 'down');
bindBtn('[data-action="jump"]', 'jump');
bindBtn('[data-action="attack"]', 'attack');
bindBtn('[data-action="shoot"]', 'shoot');
bindBtn('[data-action="power"]', 'power');

function triggerJump() {
  if (!gameState.running || gameState.paused) return;
  if (player.climbing) {
    player.climbing = false;
    player.vy = 9.5;
    sound.playJump();
    return;
  }
  if (player.grounded || player.jumpsLeft > 0) {
    const isFirstJump = player.grounded;
    player.vy = isFirstJump ? 10.8 : 9.0;
    if (!isFirstJump) {
      spawnParticles(player.x, player.y, 0x38bdf8, 8, 3);
      sound.playDoubleJump();
    } else {
      sound.playJump();
    }
    player.grounded = false;
    player.jumpsLeft = Math.max(0, player.jumpsLeft - 1);
  }
}

function triggerAttack() {
  if (!gameState.running || gameState.paused || player.attackCooldown > 0) return;
  player.attackTimer = 0.22;
  player.attackCooldown = 0.34;
  sound.playSlash();

  const hitX = player.x + player.facing * 1.15;
  const hitY = player.y + 0.9;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const en = enemies[i];
    if (Math.abs(en.x - hitX) < 1.5 && Math.abs(en.y + 0.5 - hitY) < 1.5) {
      damageEnemy(i, player.activePower === 'FIRE' ? 2 : 1);
    }
  }
  if (boss && Math.abs(boss.x - hitX) < 2.4 && Math.abs(boss.y + 1.8 - hitY) < 2.6) {
    damageBoss(player.activePower === 'FIRE' ? 2 : 1);
  }
}

function triggerShoot() {
  if (!gameState.running || gameState.paused || player.shootCooldown > 0) return;
  player.shootCooldown = 0.24;
  player.shootTimer = 0.16;
  sound._tone(740, 320, 0.06, 'square', 0.12);

  const mesh = createBulletMesh(false);
  const bx = player.x + player.facing * 0.75;
  const by = player.y + (player.crouching ? 0.65 : 1.05);
  mesh.position.set(bx, by, 0);
  scene.add(mesh);

  projectiles.push({
    type: 'bullet',
    mesh,
    x: bx,
    y: by,
    vx: player.facing * 24,
    vy: 0,
    life: 1.4,
    damage: player.activePower === 'FIRE' ? 2 : 1
  });
  spawnParticles(bx, by, 0x38bdf8, 5, 3);
}

function triggerPower() {
  if (!gameState.running || gameState.paused || !player.activePower) return;
  if (player.activePower === 'FIRE') {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 10, 10),
      new THREE.MeshBasicMaterial({ color: POWER_COLORS.FIRE })
    );
    mesh.position.set(player.x + player.facing * 0.8, player.y + 1, 0);
    scene.add(mesh);
    projectiles.push({
      type: 'wave',
      power: 'FIRE',
      mesh,
      x: mesh.position.x,
      y: mesh.position.y,
      vx: player.facing * 17,
      vy: 0,
      life: 1.5,
      damage: 3
    });
    sound.playPower('FIRE');
  } else if (player.activePower === 'LIGHTNING') {
    sound.playPower('LIGHTNING');
    spawnParticles(player.x, player.y + 1.5, 0xfacc15, 22, 8);
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (Math.abs(enemies[i].x - player.x) < 10) {
        damageEnemy(i, 3);
      }
    }
    if (boss && Math.abs(boss.x - player.x) < 11) {
      damageBoss(3);
    }
  }
}

function hitMysteryBlock(mb) {
  if (!mb || mb.used) return;
  mb.used = true;
  mb.bounceTimer = 0.22;
  if (mb.mesh && mb.mesh.userData && mb.mesh.userData.box) {
    mb.mesh.userData.box.material = mb.mesh.userData.usedMat;
  }

  const dropPower = mb.reward === 'POWER' || (mb.reward === 'AUTO' && Math.random() < 0.4);
  if (dropPower) {
    const pKind = POWERS[powerSpawnIdx % POWERS.length];
    powerSpawnIdx++;
    spawnPowerPickup(mb.x, mb.y + 0.72, pKind);
    sound.playChest();
    showBanner('MYSTERY POWER: ' + pKind + '!');
    spawnParticles(mb.x, mb.y + 0.8, POWER_COLORS[pKind] || 0xfacc15, 14, 5);
  } else {
    const coinMesh = createCoinMesh();
    coinMesh.position.set(mb.x, mb.y + 0.75, 0);
    scene.add(coinMesh);
    floatingCoins.push({
      mesh: coinMesh,
      x: mb.x,
      y: mb.y + 0.75,
      vy: 6.5,
      life: 0.55
    });
    gameState.score += 100;
    sound._tone(988, 1319, 0.08, 'square', 0.14);
    spawnParticles(mb.x, mb.y + 0.8, 0xfacc15, 10, 4);
  }
}

function damageEnemy(idx, dmg) {
  const en = enemies[idx];
  en.hp -= dmg;
  en.hitFlash = 0.18;
  sound.playEnemyHit();
  spawnParticles(en.x, en.y + 0.6, 0xf43f5e, 10, 4);
  if (en.hp <= 0) {
    gameState.score += en.scoreVal || 90;
    worldGroup.remove(en.mesh);
    enemies.splice(idx, 1);
  }
}

function damageBoss(dmg) {
  if (!boss) return;
  boss.hp -= dmg;
  boss.hitFlash = 0.2;
  sound.playEnemyHit();
  spawnParticles(boss.x, boss.y + 1.8, 0xfbbf24, 14, 5);
  if (bossHpFill) bossHpFill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
  if (boss.hp <= 0) {
    gameState.score += 1200;
    spawnParticles(boss.x, boss.y + 2, 0xfbbf24, 42, 9);
    worldGroup.remove(boss.mesh);
    boss = null;
    if (bossBarWrap) bossBarWrap.style.display = 'none';
    sound.playVictory();
    showBanner('BOSS DEFEATED! +1200');
  }
}

function damagePlayer(amount = 1) {
  if (player.invuln > 0) return;
  if (player.activePower === 'SHIELD') {
    player.activePower = null;
    player.powerTimer = 0;
    player.invuln = 1.0;
    spawnParticles(player.x, player.y + 1, 0x22d3ee, 18, 6);
    sound.playEnemyHit();
    updateHUD();
    return;
  }
  player.hp -= amount;
  player.invuln = 1.2;
  player.vy = 6.5;
  sound.playHit();
  spawnParticles(player.x, player.y + 1, 0xef4444, 14, 5);
  updateHUD();
  if (player.hp <= 0) {
    endGame(false);
  }
}

let lastStartTap = 0;
function startGame() {
  const now = Date.now();
  if (now - lastStartTap < 300) return;
  lastStartTap = now;
  sound._ensureCtx();
  sound.startBGM();
  if (overlay) overlay.classList.add('hidden');
  if (btnResume) btnResume.style.display = 'none';
  resetWorld();
  gameState.running = true;
  gameState.paused = false;
  showBanner('ZONE 1: ' + STAGES[0].name.toUpperCase());
}

if (btnStart) {
  btnStart.addEventListener('click', startGame);
  btnStart.addEventListener('touchend', (e) => {
    e.preventDefault();
    startGame();
  }, { passive: false });
  btnStart.addEventListener('pointerup', (e) => {
    e.preventDefault();
    startGame();
  });
}

function togglePause() {
  if (!gameState.running) return;
  gameState.paused = !gameState.paused;
  if (gameState.paused) {
    if (modalTitle) modalTitle.textContent = 'PAUSED';
    if (modalSub) modalSub.textContent = 'Distance: ' + Math.floor(gameState.maxDist) + ' m · Score: ' + gameState.score;
    if (btnStart) btnStart.textContent = 'RESTART';
    if (btnResume) btnResume.style.display = 'inline-block';
    if (overlay) overlay.classList.remove('hidden');
  } else {
    if (overlay) overlay.classList.add('hidden');
    if (btnResume) btnResume.style.display = 'none';
  }
}

if (btnPause) btnPause.addEventListener('click', togglePause);
if (btnResume) {
  btnResume.addEventListener('click', () => {
    if (gameState.paused) togglePause();
  });
  btnResume.addEventListener('touchend', (e) => {
    e.preventDefault();
    if (gameState.paused) togglePause();
  }, { passive: false });
}

if (btnMute) {
  btnMute.addEventListener('click', () => {
    const nextMuted = !sound.isMuted();
    sound.setMuted(nextMuted);
    btnMute.textContent = nextMuted ? 'SFX: OFF' : 'SFX: ON';
  });
}

if (btnGfx) {
  btnGfx.addEventListener('click', () => {
    highGfx = !highGfx;
    renderer.shadowMap.enabled = highGfx;
    renderer.setPixelRatio(highGfx ? Math.min(window.devicePixelRatio, 2) : 1);
    btnGfx.textContent = highGfx ? 'GFX: HIGH' : 'GFX: LOW';
  });
}

function endGame(victory) {
  gameState.running = false;
  sound.stopBGM();
  if (modalTitle) modalTitle.textContent = victory ? 'REALM SAVED!' : 'FALLEN IN BATTLE';
  if (modalSub) {
    modalSub.innerHTML = victory
      ? 'You defeated the Animal Bosses &amp; reached <b>' + Math.floor(gameState.maxDist) + ' m</b>! Score: <b>' + gameState.score + '</b>'
      : 'Distance: <b>' + Math.floor(gameState.maxDist) + ' m</b> · Score: <b>' + gameState.score + '</b><br/>Aric will rise again from the shadows.';
  }
  if (btnStart) btnStart.textContent = 'PLAY AGAIN';
  if (btnResume) btnResume.style.display = 'none';
  if (overlay) overlay.classList.remove('hidden');
  if (victory) sound.playVictory();
}

updateHUD();

// Main 60 FPS Loop
let lastTime = performance.now();

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  const time = now / 1000;

  // Animate Waterfalls even on title screen
  for (const wf of waterfalls) {
    for (let i = 0; i < wf.streaks.length; i++) {
      const st = wf.streaks[i];
      st.position.y -= dt * 5.2;
      if (st.position.y < -1.0) st.position.y = wf.maxH;
    }
    wf.splash.scale.x = 1.45 + Math.sin(time * 8) * 0.15;
  }

  // Wrap parallax items so background never runs out
  for (const item of parallaxItems) {
    if (item.mesh.position.x < camera.position.x - 65) {
      item.mesh.position.x += item.span;
    } else if (item.mesh.position.x > camera.position.x + item.span - 50) {
      item.mesh.position.x -= item.span;
    }
  }

  if (!gameState.running || gameState.paused) {
    renderer.render(scene, camera);
    return;
  }

  // Cooldowns & timers
  if (player.invuln > 0) player.invuln -= dt;
  if (player.attackTimer > 0) player.attackTimer -= dt;
  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.shootTimer > 0) player.shootTimer -= dt;
  if (player.shootCooldown > 0) player.shootCooldown -= dt;

  if (input.shoot && player.shootCooldown <= 0) {
    triggerShoot();
  }

  if (player.powerTimer > 0) {
    player.powerTimer -= dt;
    if (player.powerTimer <= 0) {
      player.activePower = null;
    }
  }

  // Ladder Climb check
  let nearClimbable = null;
  for (const c of climbables) {
    if (Math.abs(player.x - c.x) < 0.85 && player.y >= c.y - 0.5 && player.y <= c.y + c.h + 0.3) {
      nearClimbable = c;
      break;
    }
  }

  if (nearClimbable && (input.up || (input.down && !player.grounded))) {
    player.climbing = true;
    player.grounded = false;
    player.crouching = false;
  } else if (!nearClimbable) {
    player.climbing = false;
  }

  // Crouch check
  player.crouching = player.grounded && !player.climbing && input.down;

  // Horizontal movement
  const baseSpeed = player.crouching ? 4.4 : 7.8;
  if (input.left) {
    player.vx = -baseSpeed;
    player.facing = -1;
  } else if (input.right) {
    player.vx = baseSpeed;
    player.facing = 1;
  } else {
    player.vx *= 0.75;
    if (Math.abs(player.vx) < 0.1) player.vx = 0;
  }

  // Vertical movement & gravity (~26 for tight Mario-style jump)
  if (player.climbing) {
    if (input.up) {
      player.vy = 6.4;
    } else if (input.down) {
      player.vy = -5.4;
    } else {
      player.vy = 0;
    }
  } else {
    player.vy -= 26 * dt;
  }

  const prevX = player.x;
  const prevY = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Arena bounds when boss active
  if (boss) {
    player.x = Math.max(boss.arenaX - 15, Math.min(boss.arenaX + 15, player.x));
  } else {
    player.x = Math.max(-8, player.x);
  }

  // Platform, Pipe & Mystery Block collisions
  player.grounded = false;
  for (const p of platforms) {
    if (player.x + 0.35 > p.left && player.x - 0.35 < p.right) {
      if (player.vy <= 0 && prevY >= p.top - 0.2 && player.y <= p.top) {
        player.y = p.top;
        player.vy = 0;
        player.grounded = true;
        player.climbing = false;
        player.jumpsLeft = 2;
      } else if (player.vy > 0 && prevY + 1.6 <= p.bottom + 0.2 && player.y + 1.6 > p.bottom) {
        player.y = p.bottom - 1.6;
        player.vy = 0;
        if (p.mysteryRef) {
          hitMysteryBlock(p.mysteryRef);
        }
      } else if (player.y < p.top - 0.08 && player.y + 1.6 > p.bottom) {
        if (prevX <= p.x && player.x + 0.35 > p.left) {
          player.x = p.left - 0.35;
        } else if (prevX > p.x && player.x - 0.35 < p.right) {
          player.x = p.right + 0.35;
        }
      }
    }
  }

  // Animate hit mystery blocks & popping coins
  for (const mb of mysteryBlocks) {
    if (mb.bounceTimer > 0) {
      mb.bounceTimer -= dt;
      mb.mesh.position.y = mb.baseY + Math.sin((mb.bounceTimer / 0.22) * Math.PI) * 0.28;
    } else {
      mb.mesh.position.y = mb.baseY;
    }
  }
  for (let i = floatingCoins.length - 1; i >= 0; i--) {
    const fc = floatingCoins[i];
    fc.life -= dt;
    fc.vy -= 14 * dt;
    fc.y += fc.vy * dt;
    fc.mesh.position.set(fc.x, fc.y, 0);
    fc.mesh.rotation.y += dt * 10;
    if (fc.life <= 0) {
      scene.remove(fc.mesh);
      floatingCoins.splice(i, 1);
    }
  }

  // Fall into pit -> respawn at checkpoint
  if (player.y < -8) {
    damagePlayer(1);
    if (player.hp > 0) {
      player.x = player.checkpointX;
      player.y = player.checkpointY + 1;
      player.vy = 0;
    }
  }

  // Track max distance, score & stage progression
  if (player.x > gameState.maxDist) {
    gameState.score += Math.floor((player.x - gameState.maxDist) * 10);
    gameState.maxDist = player.x;
  }
  const newStage = Math.floor(Math.max(0, player.x) / STAGE_LEN);
  if (newStage !== gameState.stage) {
    gameState.stage = newStage;
    applyStageTheme(newStage);
    sound.playChest();
    const s = STAGES[Math.min(newStage, STAGES.length - 1)];
    showBanner('ZONE ' + (newStage + 1) + ': ' + s.name.toUpperCase());
    spawnParticles(player.x, player.y + 1.2, 0xfbbf24, 24, 7);
  }

  generateChunk();

  // Hazards
  for (const h of hazards) {
    if (Math.abs(player.x - h.x) < h.w / 2 + 0.25 && Math.abs(player.y - h.y) < 0.7) {
      damagePlayer(1);
    }
  }

  // Power-Up Pickups
  for (const pk of powerPickups) {
    if (!pk.collected) {
      pk.mesh.userData.orb.rotation.y += dt * 2.4;
      pk.mesh.userData.ring.rotation.x += dt * 1.8;
      pk.mesh.position.y = pk.y + Math.sin(time * 3.5 + pk.x) * 0.16;
      if (Math.abs(player.x - pk.x) < 1.0 && Math.abs(player.y + 0.6 - (pk.y + 0.7)) < 1.3) {
        pk.collected = true;
        pk.mesh.visible = false;
        player.activePower = pk.kind;
        player.powerTimer = 18;
        gameState.score += 200;
        sound.playPower(pk.kind);
        showBanner('POWER: ' + pk.kind + '!');
        spawnParticles(pk.x, pk.y + 0.8, POWER_COLORS[pk.kind] || 0xfbbf24, 20, 6);
      }
    }
  }

  // Power Chests
  for (const c of chests) {
    if (!c.opened) {
      c.mesh.userData.gem.rotation.y += dt * 2.5;
      if (Math.abs(player.x - c.x) < 1.0 && Math.abs(player.y - c.y) < 1.4) {
        c.opened = true;
        c.mesh.userData.gem.visible = false;
        const chosen = POWERS[Math.floor(Math.random() * POWERS.length)];
        player.activePower = chosen;
        player.powerTimer = 18;
        gameState.score += 150;
        sound.playChest();
        showBanner('CHEST POWER: ' + chosen + '!');
        spawnParticles(c.x, c.y + 1, POWER_COLORS[chosen], 18, 6);
      }
    }
  }

  // Checkpoints
  for (const cp of checkpoints) {
    if (!cp.reached && player.x >= cp.x) {
      cp.reached = true;
      cp.mesh.userData.flagMat.color.setHex(0x22c55e);
      cp.mesh.userData.flagMat.emissive.setHex(0x15803d);
      player.checkpointX = cp.x;
      player.checkpointY = cp.y;
      player.hp = Math.min(player.maxHp, player.hp + 1);
      sound.playCheckpoint();
      spawnParticles(cp.x, cp.y + 2, 0x22c55e, 15, 5);
    }
  }

  // Enemies update (fast patrol between pipes & brick platforms, Sher charge, Monkey hop, Pipe-Guard & Snake shooting)
  for (let i = enemies.length - 1; i >= 0; i--) {
    const en = enemies[i];
    const prevEnX = en.x;

    if (en.kind === 'wisp') {
      en.x += en.vx * dt;
      en.y = en.baseY + Math.sin(time * 3.5 + en.baseX) * 0.55;
      if (Math.abs(en.x - en.baseX) > en.range) en.vx *= -1;
      en.mesh.rotation.y += dt * 2.4;
    } else {
      // Sher charges faster when player is nearby on same level
      let moveVx = en.vx;
      if (en.kind === 'sher' && Math.abs(player.x - en.x) < 9 && Math.abs(player.y - en.y) < 1.6) {
        const dir = player.x < en.x ? -1 : 1;
        moveVx = dir * en.speed * 1.45;
        en.vx = dir * en.speed;
      }

      en.x += moveVx * dt;
      if (Math.abs(en.x - en.baseX) > en.range) en.vx *= -1;

      // Monkey periodic hop
      if (en.kind === 'monkey') {
        en.hopTimer -= dt;
        if (en.hopTimer <= 0 && en.y <= en.baseY + 0.05) {
          en.vy = 6.2;
          en.hopTimer = 1.2 + Math.random() * 1.2;
        }
        en.vy -= 20 * dt;
        en.y += en.vy * dt;
        if (en.y <= en.baseY) {
          en.y = en.baseY;
          en.vy = 0;
        }
      }

      // Pipe/Wall/Brick collision for enemies
      for (const p of platforms) {
        if (p.top > en.y + 0.25 && p.bottom < en.y + 1.2) {
          if (en.x + 0.55 > p.left && en.x - 0.55 < p.right) {
            en.x = prevEnX <= p.x ? p.left - 0.55 : p.right + 0.55;
            en.vx *= -1;
            break;
          }
        }
      }

      en.mesh.rotation.y = en.vx < 0 ? 0 : Math.PI;
      if (en.kind === 'snake' && en.mesh.userData.segments) {
        en.mesh.userData.segments.forEach((seg, idx) => {
          seg.position.z = Math.sin(time * 9 + idx * 0.9) * 0.14;
        });
      }
    }

    // Monkey, Snake & Pipe Guard shoot fast enemy projectiles when player is nearby
    if ((en.kind === 'monkey' || en.kind === 'snake' || en.kind === 'pipe_guard') && Math.abs(player.x - en.x) < 12) {
      en.shootTimer -= dt;
      if (en.shootTimer <= 0) {
        en.shootTimer = 1.35 + Math.random() * 1.0;
        const dir = player.x < en.x ? -1 : 1;
        const bMesh = createBulletMesh(true);
        const bx = en.x + dir * 0.7;
        const by = en.y + 0.85;
        bMesh.position.set(bx, by, 0);
        scene.add(bMesh);
        projectiles.push({
          type: 'enemy',
          mesh: bMesh,
          x: bx,
          y: by,
          vx: dir * 13,
          vy: 0,
          life: 2.2
        });
      }
    }

    en.mesh.position.set(en.x, en.y, 0);

    if (en.hitFlash > 0) {
      en.hitFlash -= dt;
      en.mesh.visible = Math.floor(time * 30) % 2 === 0;
    } else {
      en.mesh.visible = true;
    }

    const playerHitH = player.crouching ? 0.65 : 1.05;
    if (Math.abs(player.x - en.x) < 0.78 && Math.abs(player.y + playerHitH * 0.5 - (en.y + 0.5)) < 0.85) {
      damagePlayer(1);
    }
  }

  // Boss AI
  if (boss) {
    boss.mesh.userData.core.rotation.y += dt * 2.5;
    boss.mesh.userData.armL.rotation.z = Math.sin(time * 4) * 0.35;
    boss.mesh.userData.armR.rotation.z = -Math.sin(time * 4) * 0.35;
    boss.attackTimer -= dt;
    if (boss.attackTimer <= 0) {
      boss.attackTimer = 1.9;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.42, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      const dir = player.x < boss.x ? -1 : 1;
      orb.position.set(boss.x + dir * 1.2, boss.y + 1.8, 0);
      scene.add(orb);
      projectiles.push({
        type: 'boss',
        mesh: orb,
        x: orb.position.x,
        y: orb.position.y,
        vx: dir * 10.5,
        vy: 0,
        life: 3.0
      });
    }

    if (boss.hitFlash > 0) {
      boss.hitFlash -= dt;
      boss.mesh.visible = Math.floor(time * 30) % 2 === 0;
    } else {
      boss.mesh.visible = true;
    }

    if (Math.abs(player.x - boss.x) < 1.5 && Math.abs(player.y - boss.y) < 3.0) {
      damagePlayer(1);
    }
  }

  // Projectiles update (ALL bullets blocked by pipes/walls/brick platforms)
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.mesh.position.set(pr.x, pr.y, 0);

    let remove = pr.life <= 0;

    if (!remove) {
      for (const p of platforms) {
        if (pr.x + 0.16 > p.left && pr.x - 0.16 < p.right && pr.y + 0.16 > p.bottom && pr.y - 0.16 < p.top) {
          remove = true;
          spawnParticles(pr.x, pr.y, 0xfbbf24, 5, 2.5);
          break;
        }
      }
    }

    if (!remove && (pr.type === 'boss' || pr.type === 'enemy')) {
      const hitH = player.crouching ? 0.65 : 1.05;
      if (Math.abs(pr.x - player.x) < 0.65 && Math.abs(pr.y - (player.y + hitH)) < 0.85) {
        damagePlayer(1);
        remove = true;
      }
    } else if (!remove && (pr.type === 'wave' || pr.type === 'bullet')) {
      const dmg = pr.damage || 2;
      for (let j = enemies.length - 1; j >= 0; j--) {
        if (Math.abs(pr.x - enemies[j].x) < 0.9 && Math.abs(pr.y - (enemies[j].y + 0.5)) < 1.1) {
          damageEnemy(j, dmg);
          remove = true;
          break;
        }
      }
      if (!remove && boss && Math.abs(pr.x - boss.x) < 1.7 && Math.abs(pr.y - (boss.y + 1.8)) < 2.4) {
        damageBoss(dmg);
        remove = true;
      }
    }

    if (remove) {
      scene.remove(pr.mesh);
      projectiles.splice(i, 1);
    }
  }

  // Particles
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    pt.life -= dt;
    pt.vy -= 12 * dt;
    pt.mesh.position.x += pt.vx * dt;
    pt.mesh.position.y += pt.vy * dt;
    pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 2));
    if (pt.life <= 0) {
      scene.remove(pt.mesh);
      particles.splice(i, 1);
    }
  }

  // Hero Visuals & Animation
  hero.position.set(player.x, player.y, 0);
  hero.rotation.y = player.facing === 1 ? 0 : Math.PI;
  hero.visible = player.invuln > 0 ? Math.floor(time * 24) % 2 === 0 : true;
  hero.userData.shieldDome.visible = player.activePower === 'SHIELD';

  let anim = 'idle';
  if (player.attackTimer > 0) anim = 'attack';
  else if (player.shootTimer > 0) anim = 'shoot';
  else if (player.climbing) anim = 'climb';
  else if (player.crouching) anim = 'crouch';
  else if (!player.grounded) anim = 'jump';
  else if (Math.abs(player.vx) > 0.3) anim = 'run';
  animateHero(hero, anim, time, player.vx);

  // Camera follow
  const targetCamX = boss ? boss.arenaX : player.x + 3.2;
  const targetCamY = Math.max(3.8, player.y + 2.8);
  camera.position.x += (targetCamX - camera.position.x) * 0.1;
  camera.position.y += (targetCamY - camera.position.y) * 0.08;
  camera.lookAt(camera.position.x, camera.position.y - 0.8, 0);

  // Move directional light with player
  dirLight.position.set(player.x + 8, 18, 12);
  dirLight.target.position.set(player.x, 0, 0);

  updateHUD();
  renderer.render(scene, camera);
}

requestAnimationFrame(loop);

