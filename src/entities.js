import * as THREE from 'three';

export function createHeroAric() {
  const root = new THREE.Group();

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.65,
    roughness: 0.3
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.8,
    roughness: 0.2
  });
  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0x14b8a6,
    roughness: 0.55
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xf87171,
    emissive: 0x991b1b,
    emissiveIntensity: 0.55,
    roughness: 0.45,
    side: THREE.DoubleSide
  });

  // Torso
  const torso = new THREE.Group();
  torso.position.y = 1.05;
  root.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.72, 0.36), armorMat);
  chest.castShadow = true;
  torso.add(chest);

  const sash = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.38), tunicMat);
  sash.position.y = -0.22;
  torso.add(sash);

  const chestEmblem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    trimMat
  );
  chestEmblem.position.set(0.16, 0.12, 0.2);
  torso.add(chestEmblem);

  // Head & Hood
  const headGroup = new THREE.Group();
  headGroup.position.y = 0.56;
  torso.add(headGroup);

  const hood = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 1), armorMat);
  hood.castShadow = true;
  headGroup.add(hood);

  const face = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.22, 0.24),
    new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.65 })
  );
  face.position.set(0.08, -0.02, 0);
  headGroup.add(face);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.04), eyeMat);
  eyeL.position.set(0.2, 0.02, 0.06);
  const eyeR = eyeL.clone();
  eyeR.position.z = -0.06;
  headGroup.add(eyeL, eyeR);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.28), trimMat);
  visor.position.set(0.06, 0.12, 0);
  headGroup.add(visor);

  // Legs
  const legGeo = new THREE.BoxGeometry(0.18, 0.58, 0.18);
  const leftLeg = new THREE.Mesh(legGeo, armorMat);
  leftLeg.position.set(0, 0.42, 0.12);
  leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(legGeo, armorMat);
  rightLeg.position.set(0, 0.42, -0.12);
  rightLeg.castShadow = true;
  root.add(leftLeg, rightLeg);

  // Left Arm + Runic Blaster
  const leftArm = new THREE.Group();
  leftArm.position.set(0, 0.24, 0.28);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.15), tunicMat);
  lArmMesh.position.y = -0.22;
  leftArm.add(lArmMesh);

  const gunGroup = new THREE.Group();
  gunGroup.position.set(0.16, -0.4, 0);
  const gunBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.14, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.85, roughness: 0.2 })
  );
  gunBody.position.x = 0.14;
  const gunCore = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.07, 0.14),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  gunCore.position.x = 0.22;
  gunGroup.add(gunBody, gunCore);
  leftArm.add(gunGroup);
  torso.add(leftArm);

  // Right Arm + Sword
  const rightArm = new THREE.Group();
  rightArm.position.set(0, 0.24, -0.28);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.5, 0.15), tunicMat);
  rArmMesh.position.y = -0.22;
  rightArm.add(rArmMesh);

  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), trimMat);
  hilt.rotation.z = Math.PI / 2;
  hilt.position.set(0.16, -0.42, 0);
  rightArm.add(hilt);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.9,
    metalness: 0.5,
    roughness: 0.15
  });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.04), bladeMat);
  blade.position.set(0.62, -0.42, 0);
  rightArm.add(blade);
  torso.add(rightArm);

  // Scarf
  const scarf = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.22), scarfMat);
  scarf.position.set(-0.42, 0.25, 0);
  scarf.rotation.y = Math.PI / 2;
  torso.add(scarf);

  // Shield dome (power mode)
  const shieldDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.95, 16, 12),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      wireframe: true
    })
  );
  shieldDome.position.y = 1.05;
  shieldDome.visible = false;
  root.add(shieldDome);

  root.userData = {
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    torso,
    scarf,
    bladeMat,
    shieldDome,
    gunGroup,
    armorMat,
    trimMat,
    tunicMat,
    scarfMat
  };

  return root;
}

export function applyHeroStageSuit(hero, stageIdx) {
  const d = hero.userData;
  if (!d || !d.armorMat) return;
  const suits = [
    {
      armor: 0x1d4ed8,
      trim: 0xef4444,
      tunic: 0xdc2626,
      scarf: 0xf87171,
      scarfEmissive: 0x991b1b,
      blade: 0x38bdf8,
      bladeEmissive: 0x0284c7,
      scale: [1, 1, 1]
    },
    {
      armor: 0xb91c1c,
      trim: 0xfbbf24,
      tunic: 0xf59e0b,
      scarf: 0xfde047,
      scarfEmissive: 0x92400e,
      blade: 0xfbbf24,
      bladeEmissive: 0xd97706,
      scale: [1.04, 1.04, 1.04]
    },
    {
      armor: 0x15803d,
      trim: 0x86efac,
      tunic: 0x4c1d95,
      scarf: 0x4ade80,
      scarfEmissive: 0x166534,
      blade: 0x22c55e,
      bladeEmissive: 0x15803d,
      scale: [1.14, 1.12, 1.14]
    },
    {
      armor: 0x0f172a,
      trim: 0x38bdf8,
      tunic: 0xa855f7,
      scarf: 0x22d3ee,
      scarfEmissive: 0x0284c7,
      blade: 0xf472b6,
      bladeEmissive: 0xc026d3,
      scale: [1.08, 1.08, 1.08]
    }
  ];
  const s = suits[Math.min(Math.max(0, stageIdx), suits.length - 1)];
  d.armorMat.color.setHex(s.armor);
  d.trimMat.color.setHex(s.trim);
  d.tunicMat.color.setHex(s.tunic);
  d.scarfMat.color.setHex(s.scarf);
  d.scarfMat.emissive.setHex(s.scarfEmissive);
  d.bladeMat.color.setHex(s.blade);
  d.bladeMat.emissive.setHex(s.bladeEmissive);
  hero.scale.set(s.scale[0], s.scale[1], s.scale[2]);
}

export function animateHero(hero, animState, time, vx = 0) {
  const { leftLeg, rightLeg, leftArm, rightArm, torso, headGroup, scarf } = hero.userData;
  scarf.rotation.z = Math.sin(time * 12) * 0.25 - 0.15;

  if (animState === 'crouch') {
    leftLeg.rotation.z = 0.55;
    rightLeg.rotation.z = -0.55;
    leftArm.rotation.z = 0.45;
    rightArm.rotation.z = -0.5;
    torso.position.y = 0.72;
    torso.rotation.z = -0.25;
    torso.rotation.y = 0;
    headGroup.rotation.z = 0.18;
  } else if (animState === 'climb') {
    const cl = Math.sin(time * 14);
    leftArm.rotation.z = 2.0 + cl * 0.5;
    rightArm.rotation.z = 2.0 - cl * 0.5;
    leftLeg.rotation.z = cl * 0.45;
    rightLeg.rotation.z = -cl * 0.45;
    torso.position.y = 1.05;
    torso.rotation.z = -0.08;
    torso.rotation.y = 0;
    headGroup.rotation.z = 0;
  } else if (animState === 'run') {
    const speed = Math.max(8, Math.abs(vx) * 1.6);
    const swing = Math.sin(time * speed) * 0.75;
    leftLeg.rotation.z = swing;
    rightLeg.rotation.z = -swing;
    leftArm.rotation.z = -swing * 0.65;
    rightArm.rotation.z = swing * 0.65 - 0.35;
    torso.position.y = 1.05 + Math.abs(Math.sin(time * speed)) * 0.07;
    torso.rotation.z = -0.14;
    torso.rotation.y = 0;
    headGroup.rotation.z = 0.06;
  } else if (animState === 'jump') {
    leftLeg.rotation.z = 0.4;
    rightLeg.rotation.z = -0.35;
    leftArm.rotation.z = 0.7;
    rightArm.rotation.z = -0.6;
    torso.position.y = 1.1;
    torso.rotation.z = -0.1;
    torso.rotation.y = 0;
    headGroup.rotation.z = 0;
  } else if (animState === 'attack') {
    rightArm.rotation.z = 1.45;
    leftArm.rotation.z = -0.55;
    torso.rotation.y = 0.35;
    torso.rotation.z = -0.2;
    torso.position.y = 1.05;
    headGroup.rotation.z = 0;
  } else if (animState === 'shoot') {
    leftArm.rotation.z = 1.55;
    rightArm.rotation.z = -0.35;
    torso.rotation.y = -0.2;
    torso.rotation.z = -0.05;
    torso.position.y = 1.05;
    headGroup.rotation.z = 0;
  } else if (animState === 'hurt') {
    torso.rotation.z = 0.25;
    headGroup.rotation.z = 0.25;
  } else {
    const breathe = Math.sin(time * 3);
    leftLeg.rotation.z = 0;
    rightLeg.rotation.z = 0;
    leftArm.rotation.z = breathe * 0.06;
    rightArm.rotation.z = -0.25 - breathe * 0.06;
    torso.position.y = 1.05 + breathe * 0.02;
    torso.rotation.y = 0;
    torso.rotation.z = 0;
    headGroup.rotation.z = 0;
  }
}

export function createBrickTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 0, 128, 128);

  const brickH = 32;
  const brickW = 64;
  for (let row = 0; row < 4; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < 3; col++) {
      const bx = col * brickW + offset;
      const by = row * brickH;
      ctx.fillStyle = '#c2410c';
      ctx.fillRect(bx + 2, by + 2, brickW - 4, brickH - 4);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(bx + 2, by + 2, brickW - 4, 5);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx, by + brickH - 3, brickW, 3);
      ctx.fillRect(bx + brickW - 3, by, 3, brickH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createMarioPipe(height = 2.4, radius = 0.65) {
  const root = new THREE.Group();
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.32,
    metalness: 0.18
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.28,
    metalness: 0.22
  });
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });

  const rimH = 0.42;
  const bodyH = Math.max(0.4, height - rimH);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, bodyH, 16),
    pipeMat
  );
  shaft.position.y = -rimH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  root.add(shaft);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.2, radius * 1.2, rimH, 16),
    rimMat
  );
  rim.position.y = height / 2 - rimH / 2;
  rim.castShadow = true;
  rim.receiveShadow = true;
  root.add(rim);

  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.04, 16),
    innerMat
  );
  hole.position.y = height / 2 + 0.005;
  root.add(hole);

  return root;
}

export function createMysteryBlock() {
  const root = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);
  // Corner rivets
  ctx.fillStyle = '#92400e';
  for (const [rx, ry] of [[14, 14], [114, 14], [14, 114], [114, 114]]) {
    ctx.fillRect(rx - 4, ry - 4, 8, 8);
  }
  // Bold '?'
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 6;
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('?', 64, 68);
  ctx.fillText('?', 64, 68);

  const qTex = new THREE.CanvasTexture(canvas);
  const activeMat = new THREE.MeshStandardMaterial({
    map: qTex,
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    roughness: 0.35,
    metalness: 0.25
  });
  const usedMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.75,
    metalness: 0.1
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), activeMat);
  box.castShadow = true;
  box.receiveShadow = true;
  root.add(box);

  root.userData = { box, activeMat, usedMat };
  return root;
}

export function createCoinMesh() {
  const grp = new THREE.Group();
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
      metalness: 0.85,
      roughness: 0.2
    })
  );
  coin.rotation.x = Math.PI / 2;
  grp.add(coin);
  return grp;
}

export function createThornCrawler() {
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.55 });
  const thornMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0x9f1239,
    emissiveIntensity: 0.75,
    roughness: 0.35
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), bodyMat);
  body.scale.set(1.3, 0.85, 1);
  body.position.y = 0.46;
  body.castShadow = true;
  root.add(body);

  for (let i = -1; i <= 1; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 6), thornMat);
    spike.position.set(i * 0.28, 0.92, 0);
    spike.rotation.z = -i * 0.25;
    root.add(spike);
  }
  const eye = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  eye.position.set(-0.48, 0.52, 0.18);
  const eye2 = eye.clone();
  eye2.position.z = -0.18;
  root.add(eye, eye2);
  return root;
}

export function createCanopyWisp() {
  const root = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 1),
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x059669,
      emissiveIntensity: 1.1,
      roughness: 0.2
    })
  );
  core.position.y = 0.5;
  root.add(core);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.05, 8, 20),
    new THREE.MeshBasicMaterial({ color: 0xa7f3d0 })
  );
  ring.position.y = 0.5;
  ring.rotation.x = Math.PI / 2;
  root.add(ring);
  return root;
}

export function createBeastEnemy(kind) {
  const root = new THREE.Group();
  if (kind === 'sher') {
    // 3D Sher (Lion)
    const furMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });
    const maneMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.7 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 0.56), furMat);
    body.position.y = 0.68;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), furMat);
    head.position.set(-0.62, 0.9, 0);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.22), furMat);
    snout.position.set(-0.88, 0.84, 0);
    const mane = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.15, 8, 14), maneMat);
    mane.position.set(-0.56, 0.9, 0);
    mane.rotation.y = Math.PI / 2;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.65, 6), furMat);
    tail.position.set(0.68, 0.82, 0);
    tail.rotation.z = -0.8;
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 6), eyeMat);
    e1.position.set(-0.88, 0.96, 0.14);
    const e2 = e1.clone();
    e2.position.z = -0.14;
    root.add(body, head, snout, mane, tail, e1, e2);
    for (const lx of [-0.38, 0.38]) {
      for (const lz of [-0.18, 0.18]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.44, 0.16), furMat);
        leg.position.set(lx, 0.22, lz);
        root.add(leg);
      }
    }
  } else if (kind === 'snake') {
    // 3D Snake (Saanp)
    const scaleMat = new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.4, metalness: 0.15 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 });
    const segments = [];
    for (let i = 0; i < 6; i++) {
      const r = 0.24 - i * 0.024;
      const seg = new THREE.Mesh(
        new THREE.SphereGeometry(r, 10, 8),
        i % 2 === 0 ? scaleMat : stripeMat
      );
      seg.position.set(-0.35 + i * 0.28, 0.25 + (i === 0 ? 0.42 : Math.sin(i) * 0.06), 0);
      seg.castShadow = true;
      root.add(seg);
      segments.push(seg);
    }
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.52), scaleMat);
    hood.position.set(-0.42, 0.68, 0);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.32), scaleMat);
    head.position.set(-0.56, 0.84, 0);
    const tongue = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.03, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    tongue.position.set(-0.84, 0.79, 0);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 6), eyeMat);
    e1.position.set(-0.7, 0.9, 0.12);
    const e2 = e1.clone();
    e2.position.z = -0.12;
    root.add(hood, head, tongue, e1, e2);
    root.userData = { segments };
  } else if (kind === 'pipe_guard') {
    // Mario-style Pipe Guard Sentinel (Spiked Red/Green Chomper Guard)
    const shellMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4, metalness: 0.2 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
    const spikeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 10), shellMat);
    body.scale.set(1.05, 0.95, 1.0);
    body.position.y = 0.62;
    body.castShadow = true;
    root.add(body);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.26, 12), trimMat);
    collar.position.y = 0.22;
    root.add(collar);

    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.44), trimMat);
    jaw.position.set(-0.34, 0.56, 0);
    root.add(jaw);

    for (let i = -1; i <= 1; i++) {
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), spikeMat);
      horn.position.set(i * 0.24, 1.15, 0);
      horn.rotation.z = -i * 0.3;
      root.add(horn);
    }

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    e1.position.set(-0.46, 0.78, 0.18);
    const e2 = e1.clone();
    e2.position.z = -0.18;
    root.add(e1, e2);
  } else if (kind === 'kutta') {
    // Hound
    const coatMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.45, 0.42), coatMat);
    body.position.y = 0.54;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.3), coatMat);
    head.position.set(-0.56, 0.72, 0);
    const earGeo = new THREE.ConeGeometry(0.08, 0.22, 4);
    const ear1 = new THREE.Mesh(earGeo, coatMat);
    ear1.position.set(-0.5, 0.94, 0.1);
    const ear2 = ear1.clone();
    ear2.position.z = -0.1;
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const e1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.05), eyeMat);
    e1.position.set(-0.76, 0.76, 0.08);
    const e2 = e1.clone();
    e2.position.z = -0.08;
    root.add(body, head, ear1, ear2, e1, e2);
    for (const lx of [-0.32, 0.32]) {
      for (const lz of [-0.14, 0.14]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.12), coatMat);
        leg.position.set(lx, 0.19, lz);
        root.add(leg);
      }
    }
  } else {
    // 3D Bandar (Monkey)
    const furMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.6 });
    const faceMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 10), furMat);
    body.scale.set(0.95, 1.15, 0.9);
    body.position.y = 0.72;
    body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), furMat);
    head.position.set(-0.15, 1.24, 0);
    const ear1 = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), faceMat);
    ear1.position.set(-0.08, 1.26, 0.26);
    const ear2 = ear1.clone();
    ear2.position.z = -0.26;
    const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), faceMat);
    muzzle.position.set(-0.34, 1.2, 0);
    const arm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.55, 6), furMat);
    arm1.position.set(-0.22, 0.72, 0.36);
    arm1.rotation.z = 0.55;
    const arm2 = arm1.clone();
    arm2.position.z = -0.36;
    const leg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.42, 6), furMat);
    leg1.position.set(0, 0.22, 0.18);
    const leg2 = leg1.clone();
    leg2.position.z = -0.18;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 6), furMat);
    tail.position.set(0.44, 0.92, 0);
    tail.rotation.z = -0.65;
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 6, 6),
      new THREE.MeshBasicMaterial({ color: 0xfacc15 })
    );
    eye.position.set(-0.36, 1.3, 0.1);
    const eye2 = eye.clone();
    eye2.position.z = -0.1;
    root.add(body, head, ear1, ear2, muzzle, arm1, arm2, leg1, leg2, tail, eye, eye2);
  }
  return root;
}

export function createBulletMesh(isEnemy = false) {
  const grp = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 10),
    new THREE.MeshBasicMaterial({ color: isEnemy ? 0xef4444 : 0x38bdf8 })
  );
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshBasicMaterial({
      color: isEnemy ? 0xfca5a5 : 0xe0f2fe,
      transparent: true,
      opacity: 0.45
    })
  );
  grp.add(core, halo);
  return grp;
}

export function createSylvanGolem() {
  return createAnimalBoss(0);
}

export function createAnimalBoss(stageIdx = 0) {
  const root = new THREE.Group();
  const themes = [
    { body: 0xd97706, accent: 0x78350f, core: 0xfbbf24, eye: 0xef4444 }, // Maha Sher
    { body: 0xe2e8f0, accent: 0x475569, core: 0x38bdf8, eye: 0x22d3ee }, // Him-Vanar (Snow Ape)
    { body: 0x991b1b, accent: 0xf97316, core: 0xfacc15, eye: 0xfef08a }, // Agni Naag / Flame Beast
    { body: 0x4c1d95, accent: 0xfbbf24, core: 0x22d3ee, eye: 0xf472b6 }  // Vajra Beast
  ];
  const t = themes[Math.min(Math.max(0, stageIdx), themes.length - 1)];

  const bodyMat = new THREE.MeshStandardMaterial({ color: t.body, roughness: 0.55 });
  const accentMat = new THREE.MeshStandardMaterial({ color: t.accent, roughness: 0.65 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: t.core,
    emissive: t.core,
    emissiveIntensity: 0.85
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(2.3, 2.3, 1.7), bodyMat);
  torso.position.y = 2.0;
  torso.castShadow = true;
  root.add(torso);

  const mane = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.38, 10, 18), accentMat);
  mane.position.set(-0.75, 3.25, 0);
  mane.rotation.y = Math.PI / 2;
  root.add(mane);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.92, 14, 12), bodyMat);
  head.position.set(-0.95, 3.3, 0);
  head.castShadow = true;
  root.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.68), accentMat);
  snout.position.set(-1.62, 3.1, 0);
  root.add(snout);

  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.75, 5), coreMat);
  crown.position.set(-0.95, 4.35, 0);
  root.add(crown);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), coreMat);
  core.position.set(-1.18, 2.1, 0);
  root.add(core);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.72, 1.95, 0.68), bodyMat);
  armL.position.set(-0.3, 1.75, 1.25);
  const armR = armL.clone();
  armR.position.z = -1.25;
  root.add(armL, armR);

  for (const lx of [-0.65, 0.65]) {
    for (const lz of [-0.55, 0.55]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.52, 1.0, 0.52), accentMat);
      leg.position.set(lx, 0.5, lz);
      root.add(leg);
    }
  }

  const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.8, 8), accentMat);
  tail.position.set(1.5, 2.1, 0);
  tail.rotation.z = -0.75;
  root.add(tail);

  const eyeMat = new THREE.MeshBasicMaterial({ color: t.eye });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), eyeMat);
  eyeL.position.set(-1.65, 3.55, 0.36);
  const eyeR = eyeL.clone();
  eyeR.position.z = -0.36;
  root.add(eyeL, eyeR);

  root.userData = { core, armL, armR, head };
  return root;
}

export function createPowerPickup(kind = 'FIRE') {
  const colors = {
    FIRE: 0xf97316,
    SHIELD: 0x22d3ee,
    LIGHTNING: 0xfacc15,
    ICE: 0x38bdf8
  };
  const col = colors[kind] || 0xf97316;
  const root = new THREE.Group();

  const orb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.38, 1),
    new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.4
    })
  );
  orb.position.y = 0.7;
  root.add(orb);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.06, 8, 20),
    new THREE.MeshBasicMaterial({ color: col })
  );
  ring.position.y = 0.7;
  root.add(ring);

  root.userData = { orb, ring };
  return root;
}

export function createPowerChest() {
  const root = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.72, 0.72),
    new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.4, roughness: 0.5 })
  );
  box.position.y = 0.36;
  box.castShadow = true;
  const band = new THREE.Mesh(
    new THREE.BoxGeometry(1.0, 0.16, 0.78),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 })
  );
  band.position.y = 0.5;
  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.24, 0),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  gem.position.y = 1.05;
  root.add(box, band, gem);
  root.userData = { gem };
  return root;
}

export function createCheckpointFlag() {
  const root = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.08, 3.2, 8),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6 })
  );
  pole.position.y = 1.6;
  const flagMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    side: THREE.DoubleSide
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.65), flagMat);
  flag.position.set(0.55, 2.8, 0);
  root.add(pole, flag);
  root.userData = { flagMat, flag };
  return root;
}
export function createCoinMesh() {
  const grp = new THREE.Group();
  const coin = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 14),
    new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
      metalness: 0.85,
      roughness: 0.2
    })
  );
  coin.rotation.x = Math.PI / 2;
  grp.add(coin);
  return grp;
}
export function createBrickTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#92400e';
  ctx.fillRect(0, 0, 128, 128);

  const brickH = 32;
  const brickW = 64;
  for (let row = 0; row < 4; row++) {
    const offset = (row % 2) * (brickW / 2);
    for (let col = -1; col < 3; col++) {
      const bx = col * brickW + offset;
      const by = row * brickH;
      ctx.fillStyle = '#b45309';
      ctx.fillRect(bx + 2, by + 2, brickW - 4, brickH - 4);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(bx + 2, by + 2, brickW - 4, 5);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(bx, by + brickH - 3, brickW, 3);
      ctx.fillRect(bx + brickW - 3, by, 3, brickH);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createMarioPipe(height = 2.4, radius = 0.65) {
  const root = new THREE.Group();
  const pipeMat = new THREE.MeshStandardMaterial({
    color: 0x16a34a,
    roughness: 0.32,
    metalness: 0.18
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.28,
    metalness: 0.22
  });
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x052e16 });

  const rimH = 0.42;
  const bodyH = Math.max(0.4, height - rimH);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, bodyH, 16),
    pipeMat
  );
  shaft.position.y = -rimH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  root.add(shaft);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.2, radius * 1.2, rimH, 16),
    rimMat
  );
  rim.position.y = height / 2 - rimH / 2;
  rim.castShadow = true;
  rim.receiveShadow = true;
  root.add(rim);

  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, 0.04, 16),
    innerMat
  );
  hole.position.y = height / 2 + 0.005;
  root.add(hole);

  return root;
}

export function createMysteryBlock() {
  const root = new THREE.Group();

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 128, 128);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 120, 120);
  ctx.fillStyle = '#92400e';
  for (const [rx, ry] of [[14, 14], [114, 14], [14, 114], [114, 114]]) {
    ctx.fillRect(rx - 4, ry - 4, 8, 8);
  }
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 6;
  ctx.font = 'bold 84px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.strokeText('?', 64, 68);
  ctx.fillText('?', 64, 68);

  const qTex = new THREE.CanvasTexture(canvas);
  const activeMat = new THREE.MeshStandardMaterial({
    map: qTex,
    emissive: 0xd97706,
    emissiveIntensity: 0.25,
    roughness: 0.35,
    metalness: 0.25
  });
  const usedMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    roughness: 0.75,
    metalness: 0.1
  });

  const box = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), activeMat);
  box.castShadow = true;
  box.receiveShadow = true;
  root.add(box);

  root.userData = { box, activeMat, usedMat };
  return root;
}

export function createPipeGuard() {
  const root = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.4,
    metalness: 0.2
  });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.5 });
  const spikeMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.3 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 10), shellMat);
  body.scale.set(1.05, 0.95, 1.0);
  body.position.y = 0.6;
  body.castShadow = true;
  root.add(body);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.24, 12), trimMat);
  collar.position.y = 0.22;
  root.add(collar);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.2, 0.42), trimMat);
  jaw.position.set(-0.34, 0.55, 0);
  root.add(jaw);

  for (let i = -1; i <= 1; i++) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.34, 6), spikeMat);
    horn.position.set(i * 0.22, 1.12, 0);
    horn.rotation.z = -i * 0.3;
    root.add(horn);
  }

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
  e1.position.set(-0.45, 0.76, 0.17);
  const e2 = e1.clone();
  e2.position.z = -0.17;
  root.add(e1, e2);

  return root;
}
