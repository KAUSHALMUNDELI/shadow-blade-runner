import * as THREE from 'three';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { sound } from './audio.js';
import {
  createHeroAric,
  animateHero,
  applyHeroStageSuit,
  createThornCrawler,
  createCanopyWisp,
  createBeastEnemy,
  createBulletMesh,
  createSylvanGolem,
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

const POWERS = ['FIRE', 'ICE', 'SHIELD', 'DOUBLE_JUMP', 'LIGHTNING'];
const POWER_COLORS = {
  FIRE: 0xf97316,
  ICE: 0x38bdf8,
  SHIELD: 0x22d3ee,
  DOUBLE_JUMP: 0xa855f7,
  LIGHTNING: 0xfacc15
};

const STAGES = [
  {
    name: 'Shrine Grove',
    suit: 'Spider-Agile',
    bg: 0x52b788,
    fog: 0x52b788,
    ambient: 0xd8f3dc,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x2d6a4f,
    dir: 0xfffbeb,
    mountain: 0x2d6a4f,
    trunk: 0x6b4f35,
    leaf: 0x40916c
  },
  {
    name: 'Snow Mountain / Pahad',
    suit: 'Iron-Armored',
    bg: 0x93c5fd,
    fog: 0xbfdbfe,
    ambient: 0xe0f2fe,
    hemiSky: 0xffffff,
    hemiGround: 0x64748b,
    dir: 0xf8fafc,
    mountain: 0x64748b,
    trunk: 0x475569,
    leaf: 0xe2e8f0
  },
  {
    name: 'Jwalamukhi Volcano',
    suit: 'Hulk-Titan',
    bg: 0x7f1d1d,
    fog: 0x991b1b,
    ambient: 0xfed7aa,
    hemiSky: 0xfb923c,
    hemiGround: 0x450a0a,
    dir: 0xfde68a,
    mountain: 0x450a0a,
    trunk: 0x292524,
    leaf: 0xea580c
  },
  {
    name: 'Sky Shrine Citadel',
    suit: 'Overdrive',
    bg: 0x38bdf8,
    fog: 0x7dd3fc,
    ambient: 0xf3e8ff,
    hemiSky: 0xfaf5ff,
    hemiGround: 0x6b21a8,
    dir: 0xffffff,
    mountain: 0x4c1d95,
    trunk: 0x312e81,
    leaf: 0xc084fc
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
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(STAGES[0].bg);
scene.fog = new THREE.FogExp2(STAGES[0].fog, 0.015);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 160);
camera.position.set(0, 4.2, 14.5);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Lights
const ambientLight = new THREE.AmbientLight(STAGES[0].ambient, 0.85);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(STAGES[0].hemiSky, STAGES[0].hemiGround, 1.15);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(STAGES[0].dir, 1.85);
dirLight.position.set(8, 18, 12);
dirLight.castShadow = true;
dirLight.shadow.mapSize.width = 1024;
dirLight.shadow.mapSize.height = 1024;
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 50;
const d = 18;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);
scene.add(dirLight.target);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
rimLight.position.set(-10, 6, -8);
scene.add(rimLight);

// Parallax Background Layers
const parallaxGroup = new THREE.Group();
scene.add(parallaxGroup);

const mountainMat = new THREE.MeshStandardMaterial({ color: STAGES[0].mountain, roughness: 0.85 });
const trunkMat = new THREE.MeshStandardMaterial({ color: STAGES[0].trunk, roughness: 0.8 });
const leafMat = new THREE.MeshStandardMaterial({ color: STAGES[0].leaf, roughness: 0.7 });

function buildParallax() {
  for (let i = -20; i <= 140; i += 14) {
    const mHeight = 9 + ((Math.abs(i) * 7) % 8);
    const m = new THREE.Mesh(new THREE.ConeGeometry(8, mHeight, 6), mountainMat);
    m.position.set(i, mHeight / 2 - 2, -26 - (Math.abs(i) % 5));
    parallaxGroup.add(m);
  }

  for (let i = -15; i <= 140; i += 7) {
    const h = 5 + (Math.abs(i * 3) % 4);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, h, 7), trunkMat);
    trunk.position.set(i, h / 2 - 1, -9 - (Math.abs(i) % 4));
    const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.75, 1), leafMat);
    crown.position.set(i, h - 0.6, trunk.position.z);
    parallaxGroup.add(trunk, crown);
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
const checkpoints = [];
const enemies = [];
const projectiles = [];
const particles = [];

const platMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.75 });
const grassMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.55 });
const goldMat = new THREE.MeshStandardMaterial({
  color: 0xfbbf24,
  emissive: 0x92400e,
  emissiveIntensity: 0.3,
  metalness: 0.6,
  roughness: 0.3
});
const vineMat = new THREE.MeshStandardMaterial({
  color: 0x10b981,
  emissive: 0x047857,
  emissiveIntensity: 0.45,
  roughness: 0.5
});

function addPlatform(x, y, w, h, isGold = false) {
  const grp = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(w, h, 3.2), isGold ? goldMat : platMat);
  base.receiveShadow = true;
  base.castShadow = true;
  grp.add(base);

  if (!isGold) {
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.24, 3.3), grassMat);
    top.position.y = h / 2 - 0.08;
    top.receiveShadow = true;
    grp.add(top);
  }

  grp.position.set(x, y, 0);
  worldGroup.add(grp);
  platforms.push({ x, y, w, h, left: x - w / 2, right: x + w / 2, top: y + h / 2, bottom: y - h / 2, mesh: grp });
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
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, h, 8), vineMat);
  pole.position.y = h / 2;
  grp.add(pole);
  for (let i = 0.6; i < h; i += 0.9) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.06, 6, 12), goldMat);
    ring.position.y = i;
    ring.rotation.x = Math.PI / 2;
    grp.add(ring);
  }
  grp.position.set(x, y, 0);
  worldGroup.add(grp);
  climbables.push({ x, y, w: 0.9, h, mesh: grp });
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

function spawnEnemy(x, y, kind = 'crawler', stage = 0) {
  let mesh;
  if (kind === 'wisp') {
    mesh = createCanopyWisp();
  } else if (kind === 'sher' || kind === 'kutta' || kind === 'monkey') {
    mesh = createBeastEnemy(kind);
  } else {
    mesh = createThornCrawler();
  }
  mesh.position.set(x, y, 0);
  worldGroup.add(mesh);

  const extraHp = stage >= 2 ? 1 : 0;
  const speedScale = stage >= 2 ? 1.25 : 1.0;

  let hp = 2 + extraHp;
  let speed = 2.6 * speedScale;
  let scoreVal = 80;
  if (kind === 'wisp') {
    hp = 1 + extraHp;
    speed = 2.2 * speedScale;
    scoreVal = 70;
  } else if (kind === 'sher') {
    hp = 3 + extraHp;
    speed = 4.0 * speedScale;
    scoreVal = 150;
  } else if (kind === 'kutta') {
    hp = 2 + extraHp;
    speed = 5.2 * speedScale;
    scoreVal = 120;
  } else if (kind === 'monkey') {
    hp = 2 + extraHp;
    speed = 4.4 * speedScale;
    scoreVal = 130;
  }

  enemies.push({
    kind,
    mesh,
    x,
    y,
    baseX: x,
    baseY: y,
    vx: -speed,
    speed,
    hp,
    range: 4.5,
    scoreVal,
    hitFlash: 0
  });
}

let boss = null;
let nextBossX = 485;
function spawnBoss(arenaX = 485, stage = 1) {
  const mesh = createSylvanGolem();
  mesh.position.set(arenaX, 0, 0);
  worldGroup.add(mesh);
  const maxHp = 22 + stage * 8;
  boss = {
    mesh,
    x: arenaX,
    y: 0,
    hp: maxHp,
    maxHp,
    attackTimer: 1.5,
    phase: 1,
    hitFlash: 0,
    arenaX
  };
  if (bossNameEl) bossNameEl.textContent = stage > 1 ? 'ELDER GOLEM - GUARDIAN OF THE CORE' : 'SYLVAN GOLEM - GUARDIAN OF CANOPY';
  if (bossBarWrap) bossBarWrap.style.display = 'block';
  if (bossHpFill) bossHpFill.style.width = '100%';
  showBanner('BOSS APPROACHES!');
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

// Procedural Level Generator
let generatedUntilX = 0;

function generateChunk() {
  while (generatedUntilX < player.x + 52) {
    const segLen = 10 + Math.floor(Math.random() * 6);
    const stage = Math.floor(generatedUntilX / 250);
    const isBossArena = Math.abs(generatedUntilX - nextBossX) < 25;

    if (isBossArena) {
      addPlatform(generatedUntilX + 18, -1, 38, 2, true);
      spawnBoss(nextBossX + 8, stage);
      generatedUntilX += 38;
      nextBossX += 500;
      continue;
    }

    const gap = generatedUntilX > 20 ? (Math.random() < (stage >= 2 ? 0.5 : 0.35) ? 2.4 : 0) : 0;
    const startX = generatedUntilX + gap;
    addPlatform(startX + segLen / 2, -1, segLen, 2);

    // Elevated platforms + climbables
    if (Math.random() < 0.72) {
      const pY = 2.1 + Math.random() * 1.8;
      const pW = 4.2 + Math.random() * 2.5;
      const pX = startX + segLen * 0.5;
      addPlatform(pX, pY, pW, 0.6);
      if (Math.random() < 0.45) {
        addClimbable(pX - pW / 2 - 0.6, 0, pY + 1.4);
      }
      if (Math.random() < 0.42) {
        spawnChest(pX, pY + 0.3);
      }
    }

    // Wall / pillar obstacle (can also be impacted for power charge)
    if (generatedUntilX > 18 && Math.random() < (stage >= 2 ? 0.45 : 0.28)) {
      const wallH = 2.0 + Math.random() * 1.2;
      addPlatform(startX + segLen * 0.3, wallH / 2, 1.3, wallH);
    }

    // Hazards
    if (generatedUntilX > 15 && Math.random() < (stage >= 2 ? 0.6 : 0.4)) {
      addSpike(startX + segLen * 0.7, 0, stage >= 2 ? 4 : 3);
    }

    // Enemies
    if (generatedUntilX > 12) {
      const r = Math.random();
      if (stage >= 1) {
        const pool = stage >= 2 ? ['sher', 'kutta', 'monkey', 'wisp'] : ['sher', 'kutta', 'monkey', 'crawler', 'wisp'];
        const kind = pool[Math.floor(Math.random() * pool.length)];
        spawnEnemy(startX + segLen * 0.6, kind === 'wisp' ? 2.2 : 0, kind, stage);
      } else {
        if (r < 0.55) {
          spawnEnemy(startX + segLen * 0.6, 0, 'crawler', stage);
        } else if (r < 0.85) {
          spawnEnemy(startX + segLen * 0.6, 2.2, 'wisp', stage);
        } else {
          spawnEnemy(startX + segLen * 0.6, 0, 'kutta', stage);
        }
      }
    }

    // Checkpoints every ~110m
    if (Math.floor(startX / 110) > Math.floor((startX - segLen) / 110) && startX > 50) {
      spawnCheckpoint(startX + 2, 0);
    }

    generatedUntilX = startX + segLen;
  }
}

// Player & Game State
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
  wallChargeCooldown: 0,
  powerCharge: 0,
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
  mountainMat.color.setHex(s.mountain);
  trunkMat.color.setHex(s.trunk);
  leafMat.color.setHex(s.leaf);
  applyHeroStageSuit(hero, stageIdx);
}

function resetWorld() {
  while (worldGroup.children.length > 0) worldGroup.remove(worldGroup.children[0]);
  for (const p of particles) scene.remove(p.mesh);
  for (const pr of projectiles) scene.remove(pr.mesh);

  platforms.length = 0;
  hazards.length = 0;
  climbables.length = 0;
  chests.length = 0;
  checkpoints.length = 0;
  enemies.length = 0;
  projectiles.length = 0;
  particles.length = 0;
  boss = null;
  if (bossBarWrap) bossBarWrap.style.display = 'none';

  generatedUntilX = 0;
  nextBossX = 485;
  addPlatform(0, -1, 24, 2);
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
  player.wallChargeCooldown = 0;
  player.powerCharge = 0;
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
    } else if (player.powerCharge > 0) {
      hudPower.textContent = 'CHG ' + player.powerCharge + '%';
    } else {
      hudPower.textContent = 'NONE';
    }
  }
}

function addPowerCharge(amount, px, py) {
  player.powerCharge = Math.min(100, player.powerCharge + amount);
  if (player.powerCharge >= 100) {
    player.powerCharge = 0;
    const chosen = POWERS[Math.floor(Math.random() * POWERS.length)];
    player.activePower = chosen;
    player.powerTimer = 15;
    sound.playChest();
    spawnParticles(px, py, POWER_COLORS[chosen] || 0x38bdf8, 16, 6);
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
  if (player.climbing) return;
  if (player.grounded || player.jumpsLeft > 0) {
    player.vy = player.activePower === 'DOUBLE_JUMP' ? 14.2 : 13.0;
    if (!player.grounded) {
      spawnParticles(player.x, player.y, 0xa855f7, 8, 3);
    }
    player.grounded = false;
    player.jumpsLeft = Math.max(0, player.jumpsLeft - 1);
    sound.playJump();
  }
}

function triggerAttack() {
  if (!gameState.running || gameState.paused || player.attackCooldown > 0) return;
  player.attackTimer = 0.22;
  player.attackCooldown = 0.34;
  sound.playSlash();

  // Sword hitbox
  const hitX = player.x + player.facing * 1.15;
  const hitY = player.y + 0.9;
  for (let i = enemies.length - 1; i >= 0; i--) {
    const en = enemies[i];
    if (Math.abs(en.x - hitX) < 1.5 && Math.abs(en.y + 0.5 - hitY) < 1.5) {
      damageEnemy(i, player.activePower === 'FIRE' ? 2 : 1);
    }
  }
  if (boss && Math.abs(boss.x - hitX) < 2.2 && Math.abs(boss.y + 1.8 - hitY) < 2.5) {
    damageBoss(player.activePower === 'FIRE' ? 2 : 1);
  }
}

function triggerShoot() {
  if (!gameState.running || gameState.paused || player.shootCooldown > 0) return;
  player.shootCooldown = 0.24;
  player.shootTimer = 0.16;
  sound._tone(740, 320, 0.06, 'square', 0.12);

  const mesh = createBulletMesh();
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
  if (player.activePower === 'FIRE' || player.activePower === 'ICE') {
    const color = POWER_COLORS[player.activePower];
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 10, 10),
      new THREE.MeshBasicMaterial({ color })
    );
    mesh.position.set(player.x + player.facing * 0.8, player.y + 1, 0);
    scene.add(mesh);
    projectiles.push({
      type: 'wave',
      power: player.activePower,
      mesh,
      x: mesh.position.x,
      y: mesh.position.y,
      vx: player.facing * 16,
      vy: 0,
      life: 1.5
    });
    sound.playChest();
  } else if (player.activePower === 'LIGHTNING') {
    sound.playChest();
    spawnParticles(player.x, player.y + 1.5, 0xfacc15, 22, 8);
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (Math.abs(enemies[i].x - player.x) < 9) {
        damageEnemy(i, 3);
      }
    }
    if (boss && Math.abs(boss.x - player.x) < 10) {
      damageBoss(3);
    }
  }
}

function damageEnemy(idx, dmg) {
  const en = enemies[idx];
  en.hp -= dmg;
  en.hitFlash = 0.18;
  sound.playEnemyHit();
  spawnParticles(en.x, en.y + 0.6, 0xf43f5e, 10, 4);
  if (en.hp <= 0) {
    gameState.score += en.scoreVal || 80;
    addPowerCharge(25, en.x, en.y + 0.6);
    worldGroup.remove(en.mesh);
    enemies.splice(idx, 1);
  }
}

function damageBoss(dmg) {
  if (!boss) return;
  boss.hp -= dmg;
  boss.hitFlash = 0.2;
  sound.playEnemyHit();
  spawnParticles(boss.x, boss.y + 1.8, 0x34d399, 14, 5);
  if (bossHpFill) bossHpFill.style.width = Math.max(0, (boss.hp / boss.maxHp) * 100) + '%';
  if (boss.hp <= 0) {
    gameState.score += 1000;
    addPowerCharge(50, boss.x, boss.y + 2);
    spawnParticles(boss.x, boss.y + 2, 0xfbbf24, 40, 9);
    worldGroup.remove(boss.mesh);
    boss = null;
    if (bossBarWrap) bossBarWrap.style.display = 'none';
    sound.playVictory();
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
// UI Buttons
function startGame() { const now = Date.now(); if (now - lastStartTap < 300) return; lastStartTap = now;
  sound._ensureCtx();
  if (overlay) overlay.classList.add('hidden');
  if (btnResume) btnResume.style.display = 'none';
  resetWorld();
  gameState.running = true;
  gameState.paused = false;
  showBanner('ZONE 1: SHRINE GROVE');
}

if (btnStart) {
  btnStart.addEventListener('click', startGame);
  btnStart.addEventListener('touchend', (e) => {
    e.preventDefault();
    startGame();
  }, { passive: false }); btnStart.addEventListener('pointerup', (e) => { e.preventDefault(); startGame(); });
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
  if (modalTitle) modalTitle.textContent = victory ? 'FOREST SAVED!' : 'FALLEN IN BATTLE';
  if (modalSub) {
    modalSub.innerHTML = victory
      ? 'You defeated the Sylvan Golem &amp; reached <b>' + Math.floor(gameState.maxDist) + ' m</b>! Score: <b>' + gameState.score + '</b>'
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

  if (!gameState.running || gameState.paused) {
    renderer.render(scene, camera);
    return;
  }

  const time = now / 1000;

  // Cooldowns & timers
  if (player.invuln > 0) player.invuln -= dt;
  if (player.attackTimer > 0) player.attackTimer -= dt;
  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.shootTimer > 0) player.shootTimer -= dt;
  if (player.shootCooldown > 0) player.shootCooldown -= dt;
  if (player.wallChargeCooldown > 0) player.wallChargeCooldown -= dt;

  if (input.shoot && player.shootCooldown <= 0) {
    triggerShoot();
  }

  if (player.powerTimer > 0) {
    player.powerTimer -= dt;
    if (player.powerTimer <= 0) {
      player.activePower = null;
    }
  }

  // Climb check
  let nearClimbable = null;
  for (const c of climbables) {
    if (Math.abs(player.x - c.x) < 0.75 && player.y >= c.y - 0.4 && player.y <= c.y + c.h) {
      nearClimbable = c;
      break;
    }
  }

  if (nearClimbable && (input.up || input.jump)) {
    player.climbing = true;
    player.grounded = false;
    player.crouching = false;
  } else if (!nearClimbable) {
    player.climbing = false;
  }

  // Crouch check
  player.crouching = player.grounded && !player.climbing && input.down;

  // Horizontal movement
  const baseSpeed = player.crouching ? 4.4 : 7.6;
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

  // Vertical movement & gravity
  if (player.climbing) {
    if (input.up || input.jump) {
      player.vy = 6.2;
    } else if (input.down) {
      player.vy = -5.0;
    } else {
      player.vy = 0;
    }
  } else {
    player.vy -= 25 * dt;
  }

  const prevX = player.x;
  const prevY = player.y;
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  // Arena bounds when boss active
  if (boss) {
    player.x = Math.max(boss.arenaX - 14, Math.min(boss.arenaX + 14, player.x));
  } else {
    player.x = Math.max(-8, player.x);
  }

  // Platform collisions
  player.grounded = false;
  for (const p of platforms) {
    if (player.x + 0.35 > p.left && player.x - 0.35 < p.right) {
      if (player.vy <= 0 && prevY >= p.top - 0.2 && player.y <= p.top) {
        player.y = p.top;
        player.vy = 0;
        player.grounded = true;
        player.jumpsLeft = player.activePower === 'DOUBLE_JUMP' ? 3 : 2;
      } else if (player.vy > 0 && prevY + 1.6 <= p.bottom + 0.15 && player.y + 1.6 > p.bottom) {
        player.y = p.bottom - 1.6;
        player.vy = 0;
      } else if (player.y < p.top - 0.08 && player.y + 1.6 > p.bottom) {
        // Horizontal wall impact
        if (prevX <= p.x && player.x + 0.35 > p.left) {
          player.x = p.left - 0.35;
          if (player.wallChargeCooldown <= 0) {
            player.wallChargeCooldown = 0.8;
            addPowerCharge(15, player.x, player.y + 0.8);
            spawnParticles(player.x, player.y + 0.8, 0xfbbf24, 8, 4);
          }
        } else if (prevX > p.x && player.x - 0.35 < p.right) {
          player.x = p.right + 0.35;
          if (player.wallChargeCooldown <= 0) {
            player.wallChargeCooldown = 0.8;
            addPowerCharge(15, player.x, player.y + 0.8);
            spawnParticles(player.x, player.y + 0.8, 0xfbbf24, 8, 4);
          }
        }
      }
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

  // Track max distance, score & multi-stage progression every 250m
  if (player.x > gameState.maxDist) {
    gameState.score += Math.floor((player.x - gameState.maxDist) * 10);
    gameState.maxDist = player.x;
  }
  const newStage = Math.floor(Math.max(0, player.x) / 250);
  if (newStage !== gameState.stage) {
    gameState.stage = newStage;
    applyStageTheme(newStage);
    sound.playChest();
    spawnParticles(player.x, player.y + 1.2, 0xfbbf24, 24, 7);
  }

  generateChunk();

  // Hazards
  for (const h of hazards) {
    if (Math.abs(player.x - h.x) < h.w / 2 + 0.25 && Math.abs(player.y - h.y) < 0.7) {
      if (player.wallChargeCooldown <= 0) {
        player.wallChargeCooldown = 0.8;
        addPowerCharge(15, player.x, player.y + 0.6);
        spawnParticles(player.x, player.y + 0.6, 0xfbbf24, 8, 4);
      }
      damagePlayer(1);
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
        player.powerTimer = 15;
        gameState.score += 150;
        sound.playChest();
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

  // Enemies update
  for (let i = enemies.length - 1; i >= 0; i--) {
    const en = enemies[i];
    if (en.kind === 'wisp') {
      en.x += en.vx * dt;
      en.y = en.baseY + Math.sin(time * 3 + en.baseX) * 0.5;
      if (Math.abs(en.x - en.baseX) > en.range) en.vx *= -1;
      en.mesh.rotation.y += dt * 2;
    } else {
      en.x += en.vx * dt;
      if (Math.abs(en.x - en.baseX) > en.range) en.vx *= -1;
      en.mesh.rotation.y = en.vx < 0 ? 0 : Math.PI;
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
    boss.attackTimer -= dt;
    if (boss.attackTimer <= 0) {
      boss.attackTimer = 2.1;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xf43f5e })
      );
      orb.position.set(boss.x - 1, boss.y + 1.8, 0);
      scene.add(orb);
      const dir = player.x < boss.x ? -1 : 1;
      projectiles.push({
        type: 'boss',
        mesh: orb,
        x: orb.position.x,
        y: orb.position.y,
        vx: dir * 9.5,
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

    if (Math.abs(player.x - boss.x) < 1.4 && Math.abs(player.y - boss.y) < 2.8) {
      damagePlayer(1);
    }
  }

  // Projectiles update
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.mesh.position.set(pr.x, pr.y, 0);

    let remove = pr.life <= 0;
    if (pr.type === 'boss') {
      if (Math.abs(pr.x - player.x) < 0.65 && Math.abs(pr.y - (player.y + 1)) < 0.9) {
        damagePlayer(1);
        remove = true;
      }
    } else if (pr.type === 'wave' || pr.type === 'bullet') {
      const dmg = pr.damage || 2;
      for (let j = enemies.length - 1; j >= 0; j--) {
        if (Math.abs(pr.x - enemies[j].x) < 0.9 && Math.abs(pr.y - (enemies[j].y + 0.5)) < 1.1) {
          damageEnemy(j, dmg);
          remove = true;
          break;
        }
      }
      if (!remove && boss && Math.abs(pr.x - boss.x) < 1.6 && Math.abs(pr.y - (boss.y + 1.8)) < 2.2) {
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
  const targetCamY = Math.max(3.6, player.y + 2.8);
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
