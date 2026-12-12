import * as THREE from 'three';

export function createHeroAric() {
  const root = new THREE.Group();

  const armorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.65,
    roughness: 0.35
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.8,
    roughness: 0.25
  });
  const tunicMat = new THREE.MeshStandardMaterial({
    color: 0x0f766e,
    roughness: 0.65
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x7f1d1d,
    emissiveIntensity: 0.35,
    roughness: 0.5,
    side: THREE.DoubleSide
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 1.4,
    roughness: 0.2
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.1,
    metalness: 0.9,
    roughness: 0.15
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.72, 10), armorMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  root.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 10), trimMat);
  belt.position.y = 0.74;
  root.add(belt);

  // Head + Crested Helm
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.56;
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.23, 14, 12), armorMat);
  helm.castShadow = true;
  headGroup.add(helm);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.22), visorMat);
  visor.position.set(0.11, 0.02, 0);
  headGroup.add(visor);

  const crest = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 6), trimMat);
  crest.position.set(-0.04, 0.26, 0);
  crest.rotation.z = 0.35;
  headGroup.add(crest);
  root.add(headGroup);

  // Flowing Scarf (4 articulated segments)
  const scarfSegments = [];
  let scarfParent = headGroup;
  for (let i = 0; i < 4; i++) {
    const segGroup = new THREE.Group();
    segGroup.position.set(i === 0 ? -0.18 : -0.22, i === 0 ? -0.12 : 0, 0);
    const segMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.06, 0.16 - i * 0.02),
      scarfMat
    );
    segMesh.position.x = -0.11;
    segGroup.add(segMesh);
    scarfParent.add(segGroup);
    scarfSegments.push(segGroup);
    scarfParent = segGroup;
  }

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(0, 1.32, -0.32);
  const lPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), trimMat);
  leftArm.add(lPauldron);
  const lLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 6, 8), tunicMat);
  lLimb.position.y = -0.24;
  lLimb.castShadow = true;
  leftArm.add(lLimb);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0, 1.32, 0.32);
  const rPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), trimMat);
  rightArm.add(rPauldron);
  const rLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 6, 8), tunicMat);
  rLimb.position.y = -0.24;
  rLimb.castShadow = true;
  rightArm.add(rLimb);

  // Glowing Runic Blade
  const bladeGroup = new THREE.Group();
  bladeGroup.position.set(0.08, -0.44, 0);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 8), trimMat);
  hilt.rotation.z = Math.PI / 2;
  bladeGroup.add(hilt);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.08), trimMat);
  guard.position.x = 0.1;
  bladeGroup.add(guard);
  const blade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.95, 4), bladeMat);
  blade.rotation.z = -Math.PI / 2;
  blade.position.x = 0.58;
  bladeGroup.add(blade);
  rightArm.add(bladeGroup);
  root.add(rightArm);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0, 0.68, -0.14);
  const lLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 6, 8), armorMat);
  lLegMesh.position.y = -0.28;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0, 0.68, 0.14);
  const rLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.42, 6, 8), armorMat);
  rLegMesh.position.y = -0.28;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  // Shield Dome (for Shield Power)
  const shieldDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 18, 14),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7,
      transparent: true,
      opacity: 0.28,
      wireframe: true
    })
  );
  shieldDome.position.y = 0.95;
  shieldDome.visible = false;
  root.add(shieldDome);

  root.userData = {
    torso,
    headGroup,
    scarfSegments,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    blade,
    bladeMat,
    shieldDome
  };

  return root;
}

export function animateHero(hero, animState, time, vx = 0) {
  const { torso, headGroup, scarfSegments, leftArm, rightArm, leftLeg, rightLeg } = hero.userData;

  // Flowing scarf wave
  const speedFactor = Math.min(1.5, Math.abs(vx) / 6 + 0.35);
  scarfSegments.forEach((seg, idx) => {
    seg.rotation.z = Math.sin(time * 10 - idx * 0.9) * 0.18 * speedFactor - 0.1;
  });

  if (animState === 'run') {
    const s = Math.sin(time * 14);
    leftLeg.rotation.z = s * 0.75;
    rightLeg.rotation.z = -s * 0.75;
    leftArm.rotation.z = -s * 0.6;
    rightArm.rotation.z = s * 0.45 - 0.3;
    torso.position.y = 1.05 + Math.abs(Math.cos(time * 14)) * 0.06;
    headGroup.rotation.z = -0.08;
  } else if (animState === 'jump' || animState === 'doubleJump') {
    leftLeg.rotation.z = 0.45;
    rightLeg.rotation.z = -0.35;
    leftArm.rotation.z = 0.8;
    rightArm.rotation.z = animState === 'doubleJump' ? -1.4 : 0.5;
    headGroup.rotation.z = 0.08;
  } else if (animState === 'slash') {
    rightArm.rotation.z = -1.6 + Math.sin(time * 28) * 0.9;
    leftArm.rotation.z = 0.4;
    torso.rotation.y = 0.25;
  } else if (animState === 'power') {
    leftArm.rotation.z = 1.25;
    rightArm.rotation.z = 1.25;
    torso.position.y = 1.1;
  } else if (animState === 'hurt') {
    torso.rotation.z = 0.25;
    headGroup.rotation.z = 0.25;
  } else {
    // idle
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

export function createThornCrawler() {
  const g = new THREE.Group();
  const shellMat = new THREE.MeshStandardMaterial({
    color: 0x3f6212,
    roughness: 0.45,
    metalness: 0.25
  });
  const spikeMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.5
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 10), shellMat);
  body.scale.set(1.3, 0.8, 0.95);
  body.position.y = 0.42;
  body.castShadow = true;
  g.add(body);

  for (let i = -1; i <= 1; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.35, 6), spikeMat);
    spike.position.set(i * 0.26, 0.8, 0);
    g.add(spike);
  }

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xeab308, emissiveIntensity: 1.5 });
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
  eye.position.set(-0.46, 0.48, 0.16);
  g.add(eye);

  return g;
}

export function createCanopyWisp() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.35, 1),
    new THREE.MeshStandardMaterial({
      color: 0xa855f7,
      emissive: 0x9333ea,
      emissiveIntensity: 1.4,
      roughness: 0.2
    })
  );
  g.add(core);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.04, 8, 20),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.1
    })
  );
  g.add(ring);
  g.userData = { core, ring };
  return g;
}

export function createSylvanGolem() {
  const g = new THREE.Group();
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const mossMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.7 });
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    emissive: 0x22c55e,
    emissiveIntensity: 1.6
  });

  const torso = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), rockMat);
  torso.position.y = 2.0;
  torso.castShadow = true;
  g.add(torso);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.1, 0.45, 7), mossMat);
  crown.position.y = 3.1;
  g.add(crown);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), coreMat);
  core.position.set(-0.85, 2.0, 0);
  g.add(core);

  const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.8, 7), rockMat);
  leftArm.position.set(-0.3, 1.7, -1.25);
  leftArm.castShadow = true;
  g.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 1.8, 7), rockMat);
  rightArm.position.set(-0.3, 1.7, 1.25);
  rightArm.castShadow = true;
  g.add(rightArm);

  g.userData = { torso, core, leftArm, rightArm };
  return g;
}

export function createPowerChest(colorHex = 0xf59e0b) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.52, 6),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.6 })
  );
  base.position.y = 0.26;
  base.castShadow = true;
  g.add(base);

  const gem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 1.4
    })
  );
  gem.position.y = 0.72;
  g.add(gem);
  g.userData = { gem };
  return g;
}

export function createCheckpointFlag() {
  const g = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 2.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 })
  );
  pole.position.y = 1.2;
  g.add(pole);

  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.55),
    new THREE.MeshStandardMaterial({
      color: 0x22c55e,
      emissive: 0x16a34a,
      emissiveIntensity: 0.8,
      side: THREE.DoubleSide
    })
  );
  banner.position.set(0.45, 2.0, 0);
  g.add(banner);
  g.userData = { banner };
  return g;
}
