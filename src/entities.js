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
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xfcd5b5,
    roughness: 0.65
  });
  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0xa7f3d0,
    emissive: 0x34d399,
    emissiveIntensity: 1.35,
    metalness: 0.85,
    roughness: 0.12
  });

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.72, 0.38), armorMat);
  torso.position.y = 1.05;
  torso.castShadow = true;
  root.add(torso);

  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.42), trimMat);
  chestTrim.position.y = 1.18;
  root.add(chestTrim);

  // Flowing Scarf
  const scarf = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.22, 4, 1), scarfMat);
  scarf.position.set(-0.42, 1.32, 0);
  scarf.rotation.z = 0.15;
  root.add(scarf);

  // Head + Hood
  const headGroup = new THREE.Group();
  headGroup.position.y = 1.62;
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.38), skinMat);
  head.castShadow = true;
  headGroup.add(head);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.44), tunicMat);
  hood.position.set(-0.02, 0.12, 0);
  headGroup.add(hood);

  // Glowing Visor Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
  const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.28), eyeMat);
  eye.position.set(0.2, 0.02, 0);
  headGroup.add(eye);
  root.add(headGroup);

  // Arms
  const leftArm = new THREE.Group();
  leftArm.position.set(0, 1.32, -0.32);
  const lPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), trimMat);
  leftArm.add(lPauldron);
  const lLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 6, 8), tunicMat);
  lLimb.position.y = -0.24;
  lLimb.castShadow = true;
  leftArm.add(lLimb);

  // Glowing Runic Blaster / Gun on left hand
  const gunGroup = new THREE.Group();
  gunGroup.position.set(0.08, -0.44, 0);
  const gunBodyMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.8,
    roughness: 0.25
  });
  const gunCoreMat = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: 0x22d3ee,
    emissiveIntensity: 1.4,
    metalness: 0.6,
    roughness: 0.2
  });
  const gunBody = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.1), gunBodyMat);
  gunBody.position.x = 0.14;
  gunGroup.add(gunBody);
  const gunGrip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.08), trimMat);
  gunGrip.position.set(0.02, -0.1, 0);
  gunGroup.add(gunGrip);
  const gunBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.28, 8), gunCoreMat);
  gunBarrel.rotation.z = -Math.PI / 2;
  gunBarrel.position.set(0.34, 0.02, 0);
  gunGroup.add(gunBarrel);
  leftArm.add(gunGroup);

  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0, 1.32, 0.32);
  const rPauldron = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), trimMat);
  rightArm.add(rPauldron);
  const rLimb = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.38, 6, 8), tunicMat);
  rLimb.position.y = -0.24;
  rLimb.castShadow = true;
  rightArm.add(rLimb);

  // Glowing Runic Blade on right hand
  const bladeGroup = new THREE.Group();
  bladeGroup.position.set(0.08, -0.44, 0);
  const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.24, 8), trimMat);
  hilt.rotation.z = Math.PI / 2;
  bladeGroup.add(hilt);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 0.08), trimMat);
  guard.position.x = 0.12;
  bladeGroup.add(guard);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.04), bladeMat);
  blade.position.x = 0.62;
  bladeGroup.add(blade);
  rightArm.add(bladeGroup);
  root.add(rightArm);

  // Legs
  const leftLeg = new THREE.Group();
  leftLeg.position.set(0, 0.66, -0.14);
  const lLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 6, 8), armorMat);
  lLegMesh.position.y = -0.32;
  lLegMesh.castShadow = true;
  leftLeg.add(lLegMesh);
  root.add(leftLeg);

  const rightLeg = new THREE.Group();
  rightLeg.position.set(0, 0.66, 0.14);
  const rLegMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.44, 6, 8), armorMat);
  rLegMesh.position.y = -0.32;
  rLegMesh.castShadow = true;
  rightLeg.add(rLegMesh);
  root.add(rightLeg);

  // Shield Aura Sphere (hidden unless Shield power active)
  const shieldDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 18, 14),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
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
    gunGroup
  };
  return root;
}

export function animateHero(hero, animState, time, vx = 0) {
  const { leftLeg, rightLeg, leftArm, rightArm, headGroup, torso, scarf } = hero.userData;
  const speed = Math.min(1, Math.abs(vx) / 9);
  scarf.rotation.z = 0.15 + Math.sin(time * 12) * 0.12 + speed * 0.25;

  if (animState === 'run') {
    const swing = Math.sin(time * 14) * 0.75;
    leftLeg.rotation.z = swing;
    rightLeg.rotation.z = -swing;
    leftArm.rotation.z = -swing * 0.65;
    rightArm.rotation.z = swing * 0.45 - 0.3;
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
  } else if (animState === 'shoot') {
    leftArm.rotation.z = 1.45;
    rightArm.rotation.z = -0.25;
    torso.rotation.y = -0.15;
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
  const root = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b0764, roughness: 0.55 });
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

  for (let i = 0; i < 5; i++) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.38, 6), thornMat);
    spike.position.set(-0.3 + i * 0.16, 0.88, 0);
    spike.rotation.z = (i - 2) * -0.18;
    root.add(spike);
  }

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), eyeMat);
  eyeL.position.set(-0.48, 0.52, 0.16);
  const eyeR = eyeL.clone();
  eyeR.position.z = -0.16;
  root.add(eyeL, eyeR);

  const legs = [];
  for (let i = 0; i < 4; i++) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.1), bodyMat);
    leg.position.set(-0.28 + (i % 2) * 0.56, 0.2, i < 2 ? 0.32 : -0.32);
    root.add(leg);
    legs.push(leg);
  }
  root.userData = { legs, type: 'crawler' };
  return root;
}

export function createCanopyWisp() {
  const root = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.35, 1),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.4,
      roughness: 0.2
    })
  );
  root.add(core);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.54, 0.04, 8, 24),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  ring.rotation.x = Math.PI / 2;
  root.add(ring);
  root.userData = { core, ring, type: 'wisp' };
  return root;
}

export function createSylvanGolem() {
  const root = new THREE.Group();
  const barkMat = new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.8 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xdc2626,
    emissiveIntensity: 1.6
  });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 1.2), barkMat);
  torso.position.y = 2.0;
  torso.castShadow = true;
  root.add(torso);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), glowMat);
  core.position.set(-0.65, 2.05, 0);
  root.add(core);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.85), barkMat);
  head.position.y = 3.35;
  root.add(head);

  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.6, 0), leafMat);
  crown.position.y = 3.95;
  root.add(crown);

  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.2), glowMat);
  eyeL.position.set(-0.46, 3.4, 0.22);
  const eyeR = eyeL.clone();
  eyeR.position.z = -0.22;
  root.add(eyeL, eyeR);

  const leftArm = new THREE.Group();
  leftArm.position.set(0, 2.65, -0.9);
  const lArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.75, 0.55), barkMat);
  lArmMesh.position.y = -0.75;
  leftArm.add(lArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0, 2.65, 0.9);
  const rArmMesh = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.75, 0.55), barkMat);
  rArmMesh.position.y = -0.75;
  rightArm.add(rArmMesh);
  root.add(rightArm);

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.1, 0.5), barkMat);
  leftLeg.position.set(0, 0.55, -0.4);
  const rightLeg = leftLeg.clone();
  rightLeg.position.z = 0.4;
  root.add(leftLeg, rightLeg);

  root.userData = { leftArm, rightArm, leftLeg, rightLeg, head };
  return root;
}

export function createPowerChest(type) {
  const COLORS = {
    FIRE: 0xf97316,
    ICE: 0x38bdf8,
    LIGHTNING: 0xfacc15,
    SHIELD: 0x4ade80,
    SPEED: 0xc084fc
  };
  const c = COLORS[type] || 0xfbbf24;
  const root = new THREE.Group();
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.55, 0.7),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.55, metalness: 0.25 })
  );
  base.position.y = 0.28;
  root.add(base);

  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(0.94, 0.22, 0.74),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.75, roughness: 0.25 })
  );
  lid.position.y = 0.62;
  root.add(lid);

  const orb = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.5 })
  );
  orb.position.y = 1.05;
  root.add(orb);

  root.userData = { lid, orb, type };
  return root;
}

export function createCheckpointFlag() {
  const root = new THREE.Group();
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.06, 2.4, 8),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.7, roughness: 0.25 })
  );
  pole.position.y = 1.2;
  root.add(pole);

  const flagMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0x991b1b,
    emissiveIntensity: 0.6,
    side: THREE.DoubleSide
  });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.5), flagMat);
  flag.position.set(0.45, 2.05, 0);
  root.add(flag);

  root.userData = { flag, flagMat, activated: false };
  return root;
}
