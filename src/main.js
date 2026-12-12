import * as THREE from 'three';
import { ScreenOrientation } from '@capacitor/screen-orientation';
import { sound } from './audio.js';
import {
  createHeroAric,
  animateHero,
  createThornCrawler,
  createCanopyWisp,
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
  DOUBLE_JUMP: 0x4ade80,
  LIGHTNING: 0xfacc15
};

// DOM Elements
const canvas = document.getElementById('game-canvas');
const hudDist = document.getElementById('hud-dist');
const hudLives = document.getElementById('hud-lives');
const hudPower = document.getElementById('hud-power');
const hudBest = document.getElementById('hud-best');
const hudZone = document.getElementById('hud-zone');
const bossBarWrap = document.getElementById('boss-bar-wrap');
const bossHpFill = document.getElementById('boss-hp-fill');
const bannerMsg = document.getElementById('banner-msg');
const overlay = document.getElementById('overlay');
const modalTitle = document.getElementById('modal-title');
const modalSub = document.getElementById('modal-sub');
const btnStart = document.getElementById('btn-start');
const btnCheckpoint = document.getElementById('btn-checkpoint');
const btnGfx = document.getElementById('btn-gfx');
const btnMute = document.getElementById('btn-mute');
const btnPause = document.getElementById('btn-pause');

// Three.js Setup
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x071a11);
scene.fog = new THREE.FogExp2(0x071a11, 0.022);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(0, 4.2, 13.5);

// Lights
const hemiLight = new THREE.HemisphereLight(0x86efac, 0x064e3b, 0.75);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfef3c7, 1.35);
dirLight.position.set(8, 16, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 45;
const d = 18;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);
scene.add(dirLight.target);

const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
rimLight.position.set(-10, 6, -8);
scene.add(rimLight);

// Graphics Mode
let lowGfx = false;
function applyGraphicsMode() {
  const dpr = lowGfx ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !lowGfx;
  dirLight.castShadow = !lowGfx;
  bgFarGroup.visible = !lowGfx;
  btnGfx.textContent = lowGfx ? 'GFX: LOW' : 'GFX: HIGH';
}

// Parallax 3D Depth Layers
const bgFarGroup = new THREE.Group();
const bgMidGroup = new THREE.Group();
scene.add(bgFarGroup);
scene.add(bgMidGroup);

function buildParallax() {
  const mountainMat = new THREE.MeshStandardMaterial({ color: 0x062c1b, roughness: 0.95 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.8 });

  for (let i = -2; i < 45; i++) {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(5 + (i % 3) * 1.5, 11 + (i % 4) * 2, 6), mountainMat);
    hill.position.set(i * 14, 1.5, -22 - (i % 2) * 5);
    bgFarGroup.add(hill);

    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.45, 5, 7), trunkMat);
    trunk.position.y = 2.5;
    tree.add(trunk);
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.5, 7), leafMat);
    canopy.position.y = 5.6;
    tree.add(canopy);
    tree.position.set(i * 11 + 3, -1, -8 - (i % 3) * 3);
    bgMidGroup.add(tree);
  }
}
buildParallax();

// Game State
let running = false;
let paused = false;
let time = 0;
let bestDist = Number(localStorage.getItem('sbr_best_dist') || 0);
let checkpointReached = false;

const hero = createHeroAric();
scene.add(hero);

const player = {
  x: 0,
  y: 2,
  vx: 0,
  vy: 0,
  facing: 1,
  grounded: false,
  jumpsLeft: 1,
  lives: 3,
  invulnTimer: 0,
  slashTimer: 0,
  powerTimer: 0,
  activePower: null,
  hasShield: false,
  dashTimer: 0
};

// Level Collections
let platforms = [];
let hazards = [];
let chests = [];
let enemies = [];
let projectiles = [];
let particles = [];
let boss = null;
let checkpointObj = null;
let generatedUntilX = 0;
let worldGroup = new THREE.Group();
scene.add(worldGroup);

// Materials
const platMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.75 });
const dirtMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.9 });
const moveMat = new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.45, metalness: 0.3 });
const crumbleMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
const spikeMat = new THREE.MeshStandardMaterial({ color: 0xe11d48, metalness: 0.6, roughness: 0.3 });
const lavaMat = new THREE.MeshStandardMaterial({
  color: 0xf97316,
  emissive: 0xea580c,
  emissiveIntensity: 1.5,
  roughness: 0.3
});

function showBanner(text) {
  bannerMsg.textContent = text;
  bannerMsg.classList.add('show');
  setTimeout(() => bannerMsg.classList.remove('show'), 2200);
}

function spawnParticles(x, y, colorHex, count = 10) {
  const actualCount = lowGfx ? Math.max(3, Math.floor(count / 2)) : count;
  const geo = new THREE.OctahedronGeometry(0.1, 0);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < actualCount; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, (Math.random() - 0.5) * 0.6);
    worldGroup.add(m);
    particles.push({
      mesh: m,
      vx: (Math.random() - 0.5) * 7,
      vy: Math.random() * 5 + 1,
      life: 0.45 + Math.random() * 0.25
    });
  }
}

function addPlatform(x, y, w, type = 'normal') {
  const g = new THREE.Group();
  const topMat = type === 'moving' ? moveMat : type === 'crumble' ? crumbleMat : platMat;
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, 2.6), topMat);
  top.receiveShadow = true;
  top.castShadow = true;
  g.add(top);

  const under = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.42, w * 0.28, 1.4, 6), dirtMat);
  under.position.y = -0.9;
  g.add(under);

  g.position.set(x, y, 0);
  worldGroup.add(g);

  platforms.push({
    mesh: g,
    x,
    y,
    w,
    h: 0.45,
    type,
    baseY: y,
    phase: Math.random() * Math.PI * 2,
    crumbleTimer: -1,
    fallen: false
  });
}

function addSpike(x, y) {
  const g = new THREE.Group();
  for (let i = -1; i <= 1; i++) {
    const s = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 5), spikeMat);
    s.position.set(i * 0.35, 0.28, 0);
    g.add(s);
  }
  g.position.set(x, y + 0.22, 0);
  worldGroup.add(g);
  hazards.push({ mesh: g, x, y: y + 0.4, r: 0.55, type: 'spike' });
}

function addLavaPit(x, w) {
  const lava = new THREE.Mesh(new THREE.BoxGeometry(w, 0.5, 2.8), lavaMat);
  lava.position.set(x, -2.5, 0);
  worldGroup.add(lava);
  hazards.push({ mesh: lava, x, y: -2.2, w, type: 'lava' });
}

function addChest(x, y, powerType) {
  const mesh = createPowerChest(POWER_COLORS[powerType]);
  mesh.position.set(x, y + 0.22, 0);
  worldGroup.add(mesh);
  chests.push({ mesh, x, y: y + 0.5, powerType, opened: false });
}

function addEnemy(x, y, kind) {
  const mesh = kind === 'wisp' ? createCanopyWisp() : createThornCrawler();
  mesh.position.set(x, y + (kind === 'wisp' ? 1.6 : 0.22), 0);
  worldGroup.add(mesh);
  enemies.push({
    mesh,
    kind,
    x,
    y: y + (kind === 'wisp' ? 1.6 : 0.22),
    baseX: x,
    baseY: y + (kind === 'wisp' ? 1.6 : 0.22),
    hp: kind === 'wisp' ? 2 : 2,
    dir: -1,
    shootTimer: 1.5 + Math.random(),
    frozenTimer: 0
  });
}

function generateChunk() {
  while (generatedUntilX < player.x + 48 && generatedUntilX < 500) {
    const distM = generatedUntilX;
    const isEasy = distM < 200;
    const gap = isEasy ? 1.6 + Math.random() * 1.4 : 2.2 + Math.random() * 2.1;
    const width = isEasy ? 6 + Math.random() * 4 : 4.2 + Math.random() * 3.8;
    const nextX = generatedUntilX + gap + width / 2;
    const nextY = Math.max(-0.5, Math.min(3.2, (Math.random() - 0.45) * (isEasy ? 1.5 : 2.6)));

    if (gap > 2.4) {
      addLavaPit(generatedUntilX + gap / 2, gap + 0.8);
    }

    let platType = 'normal';
    if (!isEasy) {
      const r = Math.random();
      if (r < 0.2) platType = 'moving';
      else if (r < 0.35) platType = 'crumble';
    }

    addPlatform(nextX, nextY, width, platType);

    // 250m Checkpoint
    if (distM < 250 && nextX >= 250 && !checkpointObj) {
      checkpointObj = createCheckpointFlag();
      checkpointObj.position.set(nextX, nextY + 0.22, 0);
      worldGroup.add(checkpointObj);
    }

    // Power Chests
    if (Math.random() < 0.32) {
      const pType = POWERS[Math.floor(Math.random() * POWERS.length)];
      addChest(nextX, nextY, pType);
    }

    // Hazards & Enemies
    if (platType === 'normal' && width > 5) {
      if (Math.random() < (isEasy ? 0.22 : 0.45)) {
        addSpike(nextX + (Math.random() - 0.5) * 1.5, nextY);
      }
      if (Math.random() < (isEasy ? 0.35 : 0.65)) {
        addEnemy(nextX + 1.0, nextY, Math.random() < 0.45 ? 'wisp' : 'crawler');
      }
    }

    generatedUntilX = nextX + width / 2;
  }

  // 500m Boss Arena
  if (generatedUntilX >= 500 && !boss) {
    addPlatform(510, 0, 22, 'normal');
    const bossMesh = createSylvanGolem();
    bossMesh.position.set(517, 0.22, 0);
    worldGroup.add(bossMesh);
    boss = {
      mesh: bossMesh,
      x: 517,
      y: 0.22,
      hp: 18,
      maxHp: 18,
      actionTimer: 2.0,
      active: false,
      defeated: false
    };
  }
}

function resetWorld(fromCheckpoint = false) {
  scene.remove(worldGroup);
  worldGroup = new THREE.Group();
  scene.add(worldGroup);

  platforms = [];
  hazards = [];
  chests = [];
  enemies = [];
  projectiles = [];
  particles = [];
  boss = null;
  checkpointObj = null;

  const startX = fromCheckpoint && checkpointReached ? 250 : 0;
  generatedUntilX = startX + 8;
  addPlatform(startX, 0, 16, 'normal');

  player.x = startX;
  player.y = 1.5;
  player.vx = 0;
  player.vy = 0;
  player.facing = 1;
  player.lives = 3;
  player.invulnTimer = 1.0;
  player.slashTimer = 0;
  player.powerTimer = 0;
  player.activePower = null;
  player.hasShield = false;
  player.dashTimer = 0;
  hero.userData.shieldDome.visible = false;

  bossBarWrap.style.display = 'none';
  generateChunk();
  updateHUD();
}

function updateHUD() {
  const dist = Math.max(0, Math.floor(player.x));
  hudDist.textContent = `${dist} m`;
  if (dist > bestDist) {
    bestDist = dist;
    localStorage.setItem('sbr_best_dist', String(bestDist));
  }
  hudBest.textContent = `${bestDist} m`;
  hudLives.textContent = '❤️'.repeat(Math.max(0, player.lives)) || '💀';
  hudPower.textContent = player.activePower ? player.activePower.replace('_', ' ') : 'NONE';
  hudZone.textContent = dist >= 500 ? 'BOSS: SYLVAN GOLEM' : 'ZONE 1: EMERALD CANOPY';
}

// Input Handling (Keyboard + Multi-Pointer Touch)
const input = { left: false, right: false, jump: false, attack: false, power: false };
const activePointers = new Map();

function syncTouchButtons() {
  const counts = { left: false, right: false, jump: false, attack: false, power: false };
  document.querySelectorAll('.touch-btn').forEach(btn => btn.classList.remove('active'));
  activePointers.forEach(action => {
    counts[action] = true;
    const btn = document.querySelector(`.touch-btn[data-action="${action}"]`);
    if (btn) btn.classList.add('active');
  });
  Object.assign(input, counts);
}

document.querySelectorAll('.touch-btn').forEach(btn => {
  const action = btn.dataset.action;
  btn.addEventListener('pointerdown', e => {
    e.preventDefault();
    activePointers.set(e.pointerId, action);
    syncTouchButtons();
    if (action === 'jump') triggerJump();
    if (action === 'attack') triggerAttack();
    if (action === 'power') triggerPower();
  });
  const endPointer = e => {
    if (activePointers.has(e.pointerId)) {
      activePointers.delete(e.pointerId);
      syncTouchButtons();
    }
  };
  btn.addEventListener('pointerup', endPointer);
  btn.addEventListener('pointercancel', endPointer);
  btn.addEventListener('pointerleave', endPointer);
});

window.addEventListener('keydown', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = true;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = true;
  if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
    if (!e.repeat) triggerJump();
  }
  if (e.code === 'KeyJ') {
    if (!e.repeat) triggerAttack();
  }
  if (e.code === 'KeyK') {
    if (!e.repeat) triggerPower();
  }
  if (e.code === 'KeyP' && running) togglePause();
});

window.addEventListener('keyup', e => {
  if (e.code === 'ArrowLeft' || e.code === 'KeyA') input.left = false;
  if (e.code === 'ArrowRight' || e.code === 'KeyD') input.right = false;
});

function triggerJump() {
  if (!running || paused) return;
  if (player.grounded) {
    player.vy = 11.5;
    player.grounded = false;
    player.jumpsLeft = player.activePower === 'DOUBLE_JUMP' ? 1 : 0;
    sound.playJump();
    spawnParticles(player.x, player.y, 0x86efac, 6);
  } else if (player.jumpsLeft > 0) {
    player.vy = 11.0;
    player.jumpsLeft = 0;
    sound.playDoubleJump();
    spawnParticles(player.x, player.y, 0x4ade80, 12);
  }
}

function triggerAttack() {
  if (!running || paused || player.slashTimer > 0) return;
  player.slashTimer = 0.24;
  sound.playSlash();

  // Hit enemies in slash arc
  const reachX = player.x + player.facing * 1.6;
  enemies.forEach(en => {
    if (Math.abs(en.x - reachX) < 1.5 && Math.abs(en.y - (player.y + 0.8)) < 1.5) {
      en.hp -= 2;
      sound.playEnemyHit();
      spawnParticles(en.x, en.y, 0xfbbf24, 8);
    }
  });

  if (boss && boss.active && !boss.defeated) {
    if (Math.abs(boss.x - reachX) < 2.4 && Math.abs(boss.y + 1.5 - player.y) < 2.5) {
      damageBoss(2);
    }
  }
}

function triggerPower() {
  if (!running || paused || !player.activePower || player.powerTimer > 0) return;
  const p = player.activePower;
  player.powerTimer = 0.45;
  sound.playPower(p.toLowerCase());

  if (p === 'FIRE' || p === 'ICE') {
    const color = POWER_COLORS[p];
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 10, 10),
      new THREE.MeshBasicMaterial({ color })
    );
    orb.position.set(player.x + player.facing * 0.8, player.y + 0.9, 0);
    worldGroup.add(orb);
    projectiles.push({
      mesh: orb,
      x: orb.position.x,
      y: orb.position.y,
      vx: player.facing * 15,
      vy: 0,
      fromPlayer: true,
      kind: p,
      life: 1.8
    });
  } else if (p === 'SHIELD') {
    player.hasShield = true;
    hero.userData.shieldDome.visible = true;
    showBanner('SHIELD ACTIVE — BLOCKS 1 HIT');
  } else if (p === 'LIGHTNING') {
    player.dashTimer = 0.22;
    player.invulnTimer = Math.max(player.invulnTimer, 0.35);
    player.vx = player.facing * 24;
    spawnParticles(player.x, player.y + 0.8, 0xfacc15, 14);
    enemies.forEach(en => {
      if (Math.abs(en.x - player.x) < 4.5) {
        en.hp -= 2;
        spawnParticles(en.x, en.y, 0xfacc15, 8);
      }
    });
  } else if (p === 'DOUBLE_JUMP') {
    triggerJump();
  }
}

function damageBoss(dmg) {
  if (!boss || boss.defeated) return;
  boss.hp = Math.max(0, boss.hp - dmg);
  bossHpFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
  sound.playEnemyHit();
  spawnParticles(boss.x, boss.y + 1.8, 0x4ade80, 12);

  if (boss.hp <= 0) {
    boss.defeated = true;
    worldGroup.remove(boss.mesh);
    bossBarWrap.style.display = 'none';
    sound.playVictory();
    showBanner('SYLVAN GOLEM DEFEATED! ZONE 1 CLEAR!');
    setTimeout(() => {
      running = false;
      modalTitle.textContent = 'ZONE 1 COMPLETE!';
      modalSub.textContent = `You defeated the Sylvan Golem at ${Math.floor(player.x)}m! Stage 2 (Crystal Caverns) ready next.`;
      btnStart.textContent = 'PLAY AGAIN';
      btnCheckpoint.style.display = checkpointReached ? 'inline-block' : 'none';
      overlay.classList.remove('hidden');
    }, 1400);
  }
}

function hurtPlayer() {
  if (player.invulnTimer > 0) return;
  if (player.hasShield) {
    player.hasShield = false;
    hero.userData.shieldDome.visible = false;
    player.invulnTimer = 1.0;
    sound.playPower('shield');
    showBanner('SHIELD ABSORBED HIT!');
    return;
  }

  player.lives -= 1;
  player.invulnTimer = 1.3;
  player.vy = 6.5;
  sound.playHit();
  spawnParticles(player.x, player.y + 0.8, 0xef4444, 14);
  updateHUD();

  if (player.lives <= 0) {
    running = false;
    modalTitle.textContent = 'FALLEN IN THE CANOPY';
    modalSub.textContent = `Distance: ${Math.floor(player.x)}m • Best: ${bestDist}m`;
    btnStart.textContent = 'RETRY';
    btnCheckpoint.style.display = checkpointReached ? 'inline-block' : 'none';
    overlay.classList.remove('hidden');
  }
}

function togglePause() {
  paused = !paused;
  btnPause.textContent = paused ? 'RESUME' : 'PAUSE';
  if (paused) {
    modalTitle.textContent = 'PAUSED';
    modalSub.textContent = 'Shadow Blade Runner — Emerald Canopy';
    btnStart.textContent = 'RESUME';
    btnCheckpoint.style.display = 'none';
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
  }
}

// UI Buttons
btnStart.addEventListener('click', () => {
  if (paused) {
    togglePause();
    return;
  }
  overlay.classList.add('hidden');
  running = true;
  paused = false;
  resetWorld(false);
});

btnCheckpoint.addEventListener('click', () => {
  overlay.classList.add('hidden');
  running = true;
  paused = false;
  resetWorld(true);
});

btnGfx.addEventListener('click', () => {
  lowGfx = !lowGfx;
  applyGraphicsMode();
});

btnMute.addEventListener('click', () => {
  sound.setMuted(!sound.isMuted());
  btnMute.textContent = sound.isMuted() ? 'SFX: OFF' : 'SFX: ON';
});

btnPause.addEventListener('click', () => {
  if (running) togglePause();
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  applyGraphicsMode();
});

// Main 60 FPS Loop
let lastTs = performance.now();
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - lastTs) / 1000);
  lastTs = now;

  if (!running || paused) {
    renderer.render(scene, camera);
    return;
  }

  time += dt;
  generateChunk();

  // Player movement
  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
  } else {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    player.vx = moveDir * 7.8;
    if (moveDir !== 0) player.facing = moveDir;
  }

  player.vy -= 26 * dt;
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  if (player.x < -4) player.x = -4;

  // Platform collisions & updates
  player.grounded = false;
  platforms.forEach(p => {
    if (p.type === 'moving') {
      p.y = p.baseY + Math.sin(time * 2 + p.phase) * 1.15;
      p.mesh.position.y = p.y;
    } else if (p.type === 'crumble' && p.crumbleTimer > 0) {
      p.crumbleTimer -= dt;
      p.mesh.position.x = p.x + Math.sin(time * 45) * 0.06;
      if (p.crumbleTimer <= 0) p.fallen = true;
    }
    if (p.fallen) {
      p.y -= 10 * dt;
      p.mesh.position.y = p.y;
      return;
    }

    const halfW = p.w / 2 + 0.25;
    const topY = p.y + p.h / 2;
    if (
      player.vy <= 0 &&
      player.x >= p.x - halfW &&
      player.x <= p.x + halfW &&
      player.y >= topY - 0.55 &&
      player.y <= topY + 0.35
    ) {
      player.y = topY;
      player.vy = 0;
      player.grounded = true;
      player.jumpsLeft = player.activePower === 'DOUBLE_JUMP' ? 1 : 0;
      if (p.type === 'crumble' && p.crumbleTimer < 0) p.crumbleTimer = 0.55;
    }
  });

  // Fall into pit
  if (player.y < -4.5) {
    hurtPlayer();
    if (player.lives > 0) {
      player.y = 4.5;
      player.vy = 0;
    }
  }

  // Checkpoint check
  if (!checkpointReached && player.x >= 250) {
    checkpointReached = true;
    sound.playCheckpoint();
    showBanner('250m CHECKPOINT REACHED!');
  }

  // Chests
  chests.forEach(c => {
    if (c.opened) return;
    c.mesh.userData.gem.rotation.y += dt * 2.5;
    if (Math.abs(player.x - c.x) < 1.1 && Math.abs(player.y + 0.6 - c.y) < 1.2) {
      c.opened = true;
      worldGroup.remove(c.mesh);
      player.activePower = c.powerType;
      sound.playChest();
      spawnParticles(c.x, c.y, POWER_COLORS[c.powerType], 14);
      showBanner(`POWER ACQUIRED: ${c.powerType.replace('_', ' ')}!`);
      if (c.powerType === 'SHIELD') {
        player.hasShield = true;
        hero.userData.shieldDome.visible = true;
      }
      updateHUD();
    }
  });

  // Hazards
  hazards.forEach(h => {
    if (h.type === 'spike') {
      if (Math.abs(player.x - h.x) < 0.7 && Math.abs(player.y - h.y) < 0.75) hurtPlayer();
    } else if (h.type === 'lava') {
      if (Math.abs(player.x - h.x) < h.w / 2 && player.y < -1.8) hurtPlayer();
    }
  });

  // Enemies
  for (let i = enemies.length - 1; i >= 0; i--) {
    const en = enemies[i];
    if (en.hp <= 0) {
      worldGroup.remove(en.mesh);
      enemies.splice(i, 1);
      continue;
    }
    const speedMul = en.frozenTimer > 0 ? 0.35 : 1;
    if (en.frozenTimer > 0) en.frozenTimer -= dt;

    if (en.kind === 'crawler') {
      const distToPlayer = Math.abs(player.x - en.x);
      const speed = distToPlayer < 5 ? 3.4 : 1.5;
      en.x += en.dir * speed * speedMul * dt;
      if (Math.abs(en.x - en.baseX) > 2.0) en.dir *= -1;
      en.mesh.position.x = en.x;
      en.mesh.rotation.y = en.dir > 0 ? Math.PI : 0;
    } else {
      en.y = en.baseY + Math.sin(time * 3 + en.baseX) * 0.45;
      en.mesh.position.y = en.y;
      en.mesh.userData.ring.rotation.x += dt * 2;
      en.mesh.userData.ring.rotation.y += dt * 1.5;
      en.shootTimer -= dt * speedMul;
      if (en.shootTimer <= 0 && Math.abs(player.x - en.x) < 14) {
        en.shootTimer = 2.4;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.18, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xc084fc })
        );
        orb.position.set(en.x, en.y, 0);
        worldGroup.add(orb);
        const dir = player.x < en.x ? -1 : 1;
        projectiles.push({ mesh: orb, x: en.x, y: en.y, vx: dir * 7.5, vy: 0, fromPlayer: false, life: 2.2 });
      }
    }

    if (Math.abs(player.x - en.x) < 0.8 && Math.abs(player.y + 0.7 - en.y) < 0.9) {
      hurtPlayer();
    }
  }

  // Boss Logic (500m)
  if (boss && !boss.defeated) {
    if (!boss.active && player.x >= 496) {
      boss.active = true;
      bossBarWrap.style.display = 'block';
      showBanner('BOSS: SYLVAN GOLEM AWAKENS!');
    }
    if (boss.active) {
      boss.mesh.userData.core.rotation.y += dt * 2;
      boss.actionTimer -= dt;
      if (boss.actionTimer <= 0) {
        boss.actionTimer = 2.2;
        if (Math.random() < 0.5) {
          sound.playBossSlam();
          spawnParticles(boss.x - 1, boss.y + 0.3, 0x4ade80, 14);
          const wave = new THREE.Mesh(
            new THREE.ConeGeometry(0.35, 0.9, 6),
            new THREE.MeshBasicMaterial({ color: 0x22c55e })
          );
          wave.position.set(boss.x - 1.2, 0.5, 0);
          worldGroup.add(wave);
          projectiles.push({ mesh: wave, x: wave.position.x, y: 0.5, vx: -8.5, vy: 0, fromPlayer: false, life: 2.5 });
        } else {
          const rock = new THREE.Mesh(
            new THREE.DodecahedronGeometry(0.34, 0),
            new THREE.MeshStandardMaterial({ color: 0x64748b })
          );
          rock.position.set(boss.x - 1, 2.2, 0);
          worldGroup.add(rock);
          projectiles.push({ mesh: rock, x: rock.position.x, y: 2.2, vx: -7.5, vy: 4.5, gravity: true, fromPlayer: false, life: 3 });
        }
      }
      if (Math.abs(player.x - boss.x) < 1.3 && Math.abs(player.y - boss.y) < 2.2) {
        hurtPlayer();
      }
    }
  }

  // Projectiles
  for (let i = projectiles.length - 1; i >= 0; i--) {
    const pr = projectiles[i];
    pr.life -= dt;
    if (pr.gravity) pr.vy -= 14 * dt;
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.mesh.position.set(pr.x, pr.y, 0);

    let hit = false;
    if (pr.fromPlayer) {
      enemies.forEach(en => {
        if (Math.abs(pr.x - en.x) < 0.9 && Math.abs(pr.y - en.y) < 0.9) {
          en.hp -= 2;
          if (pr.kind === 'ICE') en.frozenTimer = 2.5;
          spawnParticles(en.x, en.y, POWER_COLORS[pr.kind] || 0xffffff, 8);
          hit = true;
        }
      });
      if (boss && boss.active && !boss.defeated && Math.abs(pr.x - boss.x) < 1.5 && Math.abs(pr.y - (boss.y + 1.5)) < 2) {
        damageBoss(2);
        hit = true;
      }
    } else {
      if (Math.abs(pr.x - player.x) < 0.7 && Math.abs(pr.y - (player.y + 0.8)) < 0.9) {
        hurtPlayer();
        hit = true;
      }
    }

    if (hit || pr.life <= 0) {
      worldGroup.remove(pr.mesh);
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
    pt.mesh.scale.setScalar(Math.max(0.01, pt.life * 1.8));
    if (pt.life <= 0) {
      worldGroup.remove(pt.mesh);
      particles.splice(i, 1);
    }
  }

  // Timers & Hero Visuals
  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  if (player.slashTimer > 0) player.slashTimer -= dt;
  if (player.powerTimer > 0) player.powerTimer -= dt;

  hero.position.set(player.x, player.y, 0);
  hero.rotation.y = player.facing > 0 ? 0 : Math.PI;
  hero.visible = player.invulnTimer > 0 ? Math.floor(time * 20) % 2 === 0 : true;

  let animState = 'idle';
  if (player.slashTimer > 0) animState = 'slash';
  else if (player.powerTimer > 0) animState = 'power';
  else if (!player.grounded) animState = player.jumpsLeft === 0 ? 'doubleJump' : 'jump';
  else if (Math.abs(player.vx) > 0.5) animState = 'run';
  animateHero(hero, animState, time, player.vx);

  // Camera & Light follow
  camera.position.x += (player.x + 3.5 - camera.position.x) * Math.min(1, dt * 6);
  camera.position.y += (Math.max(2.6, player.y + 2.4) - camera.position.y) * Math.min(1, dt * 4);
  camera.lookAt(camera.position.x, camera.position.y - 0.8, 0);

  dirLight.position.set(player.x + 8, 16, 10);
  dirLight.target.position.set(player.x, 0, 0);

  updateHUD();
  renderer.render(scene, camera);
}

applyGraphicsMode();
hudBest.textContent = `${bestDist} m`;
requestAnimationFrame(loop);
