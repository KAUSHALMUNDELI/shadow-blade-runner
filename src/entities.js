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
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.5,
    roughness: 0.2
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.25,
    metalness: 0.9,
    roughness: 0.15
  });
  const gunBodyMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    metalness: 0.8,
    roughness: 0.25
  });
  const gunGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.6,
    roughness: 0.2
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.42), tunicMat);
  torso.position.y = 0.72;
  torso.castShadow = true;
  root.add(torso);

  // Chest Plate
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.42, 0.48), armorMat);
  chest.position.y = 0.84;
  chest.castShadow = true;
  root.add(chest);

  // Belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.46), trimMat);
  belt.position.y = 0.42;
  root.add(belt);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.46), armorMat);
  head.position.y = 1.38;
  head.castShadow = true;
  root.add(head);

  // Visor
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.48), visorMat);
  visor.position.set(0.12, 1.4, 0);
  root.add(visor);

  // Scarf (flowing backward)
  const scarfGroup = new THREE.Group();
  scarfGroup.position.set(-0.22, 1.12, 0);
  const scarf1 = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.14, 0.34), scarfMat);
  scarf1.position.set(-0.24, -0.04, 0);
  scarfGroup.add(scarf1);
  const scarf2 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.11, 0.28), scarfMat);
  scarf2.position.set(-0.62, -0.14, 0);
  scarfGroup.add(scarf2);
  root.add(scarfGroup);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0, 0.34, -0.14);
  const lLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.22), armorMat);
  lLegMesh.position.y = -0.18;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0, 0.34, 0.14);
  const rLegMesh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.22), armorMat);
  rLegMesh.position.y = -0.18;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(0, 0.88, -0.30);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.2), armorMat);
  lArmMesh.position.y = -0.18;
  leftArm.add(lArmMesh);

  // Plasma Blaster on Left Arm
  const gunGroup = new THREE.Group();
  gunGroup.position.set(0.16, -0.34, -0.02);
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.13, 0.1), gunBodyMat);
  gunBody.position.set(0.12, 0, 0);
  gunGroup.add(gunBody);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.042, 0.32, 8), trimMat);
  gunBarrel.rotation.z = Math.PI / 2;
  gunBarrel.position.set(0.36, 0.02, 0);
  gunGroup.add(gunBarrel);
  const gunCore = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.12), gunGlowMat);
  gunCore.position.set(0.14, 0.04, 0);
  gunGroup.add(gunCore);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), gunGlowMat);
  muzzle.position.set(0.54, 0.02, 0);
  gunGroup.add(muzzle);
  leftArm.add(gunGroup);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0, 0.88, 0.30);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.48, 0.2), armorMat);
  rArmMesh.position.y = -0.18;
  rightArm.add(rArmMesh);

  // Glowing Runic Blade
  const bladeGroup = new THREE.Group();
  bladeGroup.position.set(0.1, -0.38, 0.05);
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.08), trimMat);
  bladeGroup.add(hilt);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.07, 0.12), trimMat);
  guard.position.y = 0.12;
  bladeGroup.add(guard);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.05, 0.04), bladeMat);
  blade.position.y = 0.68;
  bladeGroup.add(blade);
  bladeGroup.rotation.z = -Math.PI / 4;
  rightArm.add(bladeGroup);
  root.add(rightArm);

  root.userData = {
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    scarf: scarfGroup,
    blade: bladeGroup,
    gun: gunGroup,
    muzzle
  };
  return root;
}

export function createEnemyMesh(type) {
  const root = new THREE.Group();

  if (type === 'slime') {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      emissive: 0x16a34a,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92
    });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), mat);
    body.scale.set(1.15, 0.78, 1.05);
    body.position.y = 0.38;
    body.castShadow = true;
    root.add(body);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
    const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
    e1.position.set(-0.32, 0.46, 0.18);
    const e2 = e1.clone();
    e2.position.z = -0.18;
    root.add(e1, e2);
    root.userData = { body, type };
  } else if (type === 'goblin') {
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xa3e635, roughness: 0.5 });
    const armorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.6 });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.38), armorMat);
    torso.position.y = 0.55;
    torso.castShadow = true;
    root.add(torso);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.4), skinMat);
    head.position.y = 1.06;
    root.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.28), eyeMat);
    eye.position.set(-0.18, 1.08, 0);
    root.add(eye);

    const club = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.12, 0.7, 8),
      new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.75 })
    );
    club.position.set(-0.32, 0.62, 0.24);
    club.rotation.z = Math.PI / 3;
    root.add(club);
    root.userData = { body: torso, type };
  } else if (type === 'golem') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.8 });
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 1.25
    });
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.7), stoneMat);
    torso.position.y = 0.85;
    torso.castShadow = true;
    root.add(torso);

    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), coreMat);
    core.position.set(-0.38, 0.9, 0);
    root.add(core);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.52), stoneMat);
    head.position.y = 1.64;
    root.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.36), coreMat);
    visor.position.set(-0.24, 1.66, 0);
    root.add(visor);
    root.userData = { body: torso, type };
  } else {
    // wraith / shadow stalker
    const wraithMat = new THREE.MeshStandardMaterial({
      color: 0x6b21a8,
      emissive: 0x9333ea,
      emissiveIntensity: 0.7,
      roughness: 0.35
    });
    const body = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 8), wraithMat);
    body.position.y = 0.75;
    body.castShadow = true;
    root.add(body);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.28), eyeMat);
    eyes.position.set(-0.22, 1.12, 0);
    root.add(eyes);
    root.userData = { body, type };
  }

  return root;
}

export function createBossMesh(level) {
  const root = new THREE.Group();
  const isLvl1 = level === 1;
  const isLvl2 = level === 2;

  const mainColor = isLvl1 ? 0x22c55e : isLvl2 ? 0x64748b : 0xef4444;
  const glowColor = isLvl1 ? 0xa3e635 : isLvl2 ? 0x38bdf8 : 0xfbbf24;

  const bodyMat = new THREE.MeshStandardMaterial({
    color: mainColor,
    roughness: 0.45,
    metalness: 0.35
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: glowColor,
    emissive: glowColor,
    emissiveIntensity: 1.5
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.0, 1.2), bodyMat);
  torso.position.y = 1.4;
  torso.castShadow = true;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.9, 0.95), bodyMat);
  head.position.y = 2.85;
  head.castShadow = true;
  root.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.65), glowMat);
  visor.position.set(-0.44, 2.9, 0);
  root.add(visor);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), glowMat);
  core.position.set(-0.72, 1.55, 0);
  root.add(core);

  // Shoulders / Wings
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.3, 0.35), glowMat);
  wingL.position.set(0.25, 2.2, -0.95);
  wingL.rotation.x = -0.35;
  const wingR = wingL.clone();
  wingR.position.z = 0.95;
  wingR.rotation.x = 0.35;
  root.add(wingL, wingR);

  root.userData = { torso, core, wingL, wingR, isBoss: true };
  return root;
}

export function createCollectibleMesh(kind) {
  const root = new THREE.Group();
  const isGem = kind === 'gem';
  const isOrb = kind === 'orb';
  const color = isGem ? 0x38bdf8 : isOrb ? 0xfbbf24 : 0x4ade80;

  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 1.1,
    roughness: 0.2,
    metalness: 0.5
  });

  const geom = isGem
    ? new THREE.OctahedronGeometry(0.32)
    : isOrb
      ? new THREE.TorusKnotGeometry(0.22, 0.07, 32, 8)
      : new THREE.SphereGeometry(0.26, 12, 12);

  const mesh = new THREE.Mesh(geom, mat);
  root.add(mesh);
  return root;
}
