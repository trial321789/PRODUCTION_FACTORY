import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Cube-style mini people (reference-video construction): rounded cubes for
// every body part, a REAL NECK GAP between torso and head so the head can
// tilt/yaw/wobble on its pivot for funny actions, and shoulder joints
// embedded in the torso so arms never float.

const std = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export function createCubeMini(scene, cfg = {}) {
  const skin = std(cfg.skin ?? 0xe8b088, 0.7);
  const shirt = std(cfg.shirt ?? 0x2ec4b6, 0.85);
  const pants = std(cfg.pants ?? 0x35507a, 0.9);
  const hairMat = std(cfg.hair ?? 0x6b4226, 0.9);
  const dark = std(0x241610, 0.5);
  const white = std(0xffffff, 0.3);
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc94d, roughness: 0.35, metalness: 0.7 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xc9ccd6, roughness: 0.3, metalness: 0.85 });

  const RB = (w, h, d, mat, r = 0.032) =>
    new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, Math.min(w, h, d) * 0.3)), mat);
  const add = (mesh, parent, x = 0, y = 0, z = 0) => { mesh.position.set(x, y, z); parent.add(mesh); return mesh; };

  const g = new THREE.Group();

  // Legs on hip pivots (walk swing) + shoes
  const legs = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.11, 0.55, 0);
    add(RB(0.17, 0.5, 0.2, pants), pivot, 0, -0.25, 0);
    add(RB(0.18, 0.09, 0.3, dark, 0.02), pivot, 0, -0.51, 0.05);
    g.add(pivot);
    legs.push(pivot);
  }

  // Torso group (lean/hunch pivot at ground)
  const bodyG = new THREE.Group();
  g.add(bodyG);
  add(RB(0.54, 0.62, 0.32, shirt, 0.05), bodyG, 0, 0.84, 0);
  add(RB(0.56, 0.1, 0.34, dark, 0.02), bodyG, 0, 0.55, 0); // belt
  add(RB(0.09, 0.06, 0.02, gold, 0.008), bodyG, 0, 0.55, 0.18); // buckle
  if (cfg.badge) add(RB(0.09, 0.11, 0.02, gold, 0.008), bodyG, -0.16, 0.98, 0.17);

  // Neck (belongs to body, head pivots on top of it)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 12), skin);
  neck.castShadow = true;
  add(neck, bodyG, 0, 1.23, 0);

  // Arms with shoulder joints embedded in the torso
  function makeArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.25, 1.08, 0);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), shirt);
    joint.castShadow = true;
    shoulder.add(joint);
    add(RB(0.14, 0.36, 0.16, shirt), shoulder, side * 0.05, -0.18, 0);
    const fore = new THREE.Group();
    fore.position.set(side * 0.05, -0.36, 0);
    shoulder.add(fore);
    add(RB(0.12, 0.3, 0.14, skin), fore, 0, -0.15, 0);
    add(RB(0.13, 0.13, 0.15, skin), fore, 0, -0.34, 0); // hand block
    bodyG.add(shoulder);
    return { shoulder, fore };
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);

  // Head group (pivot at neck top y1.32)
  const headG = new THREE.Group();
  headG.position.set(0, 1.32, 0);
  bodyG.add(headG);
  add(RB(0.54, 0.52, 0.48, skin, 0.07), headG, 0, 0.26, 0);
  for (const s of [-1, 1]) add(RB(0.06, 0.14, 0.12, skin, 0.02), headG, s * 0.29, 0.24, 0); // ears

  const eyeGroups = [];
  const pupils = [];
  const brows = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.12, 0.3, 0.24);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), white);
    w.scale.set(1, 1.2, 0.5);
    eg.add(w);
    const pg = new THREE.Group();
    pg.position.set(0, 0, 0.028);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), dark);
    p.scale.set(1, 1.25, 0.5);
    pg.add(p);
    eg.add(pg);
    headG.add(eg);
    eyeGroups.push(eg);
    pupils.push(pg);
    const brow = add(RB(0.13, 0.025, 0.02, dark, 0.008), headG, s * 0.12, 0.42, 0.245);
    brow.rotation.z = -s * 0.12;
    brows.push({ mesh: brow, baseY: 0.42, baseRot: -s * 0.12, s });
  }
  add(RB(0.07, 0.07, 0.07, skin, 0.02), headG, 0, 0.18, 0.26); // nose block
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), std(0x4a1f1f, 0.6));
  mouth.scale.set(1.5, 0.55, 0.35);
  add(mouth, headG, 0, 0.07, 0.245);
  const mouthBase = mouth.scale.clone();
  if (cfg.whistle) {
    const wh = add(RB(0.05, 0.035, 0.09, silver, 0.01), headG, 0.1, 0.05, 0.27);
    wh.rotation.y = 0.35;
  }

  // Cap or hair (separate group mirroring head rotations)
  const capG = new THREE.Group();
  capG.position.set(0, 1.32, 0);
  bodyG.add(capG);
  if (cfg.hairStyle === 'cap') {
    const capMat = std(cfg.capColor ?? 0x2b3a67, 0.85);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.16, 18), capMat);
    add(capTop, capG, 0, 0.55, 0);
    const brim = add(RB(0.42, 0.035, 0.24, dark, 0.012), capG, 0, 0.48, 0.26);
    brim.rotation.x = 0.15;
  } else {
    add(RB(0.56, 0.13, 0.5, hairMat, 0.04), capG, 0, 0.53, -0.02);
    if (cfg.hairStyle === 'tuft') {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 6), hairMat);
      add(tuft, capG, 0.05, 0.63, 0.05);
      capG.children[capG.children.length - 1].rotation.z = -0.3;
    } else if (cfg.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), hairMat);
      add(bun, capG, 0, 0.58, -0.26);
    }
  }

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  if (cfg.scale) g.scale.setScalar(cfg.scale);
  scene.add(g);

  return {
    group: g,
    // pose: {pos[x,z], yaw, walk, jumpY, hunch, headX, headY, headZ,
    //        fear, scream, armRaise, wave, point}
    update(t, pose = {}) {
      const walk = pose.walk ?? 0;
      const phase = t * 7;
      const swing = Math.sin(phase);
      const jump = pose.jumpY ?? 0;
      const fear = pose.fear ?? 0;
      const scream = pose.scream ?? 0;
      const tremble = clamp(fear + scream * 0.6, 0, 1.2);

      legs[0].rotation.x = swing * 0.55 * walk + jump * 0.7;
      legs[1].rotation.x = -swing * 0.55 * walk - jump * 0.35;

      const raise = pose.armRaise ?? 0;
      const wave = pose.wave ?? 0;
      armL.shoulder.rotation.x = swing * 0.45 * walk;
      armR.shoulder.rotation.x = -swing * 0.45 * walk - (pose.point ?? 0) * 1.4;
      armL.shoulder.rotation.z = -2.3 * raise + Math.sin(t * 17) * 0.06 * raise;
      armR.shoulder.rotation.z = 2.3 * raise + 2.5 * wave + Math.sin(t * 17 + 1) * 0.06 * raise;
      armR.fore.rotation.z = 0.3 * wave + Math.sin(t * 9) * 0.3 * wave;

      bodyG.rotation.x = 0.38 * (pose.hunch ?? 0) + walk * 0.08;
      const px = pose.pos ? pose.pos[0] : 0;
      const pz = pose.pos ? pose.pos[1] : 0;
      g.position.set(
        px + Math.sin(t * 67) * 0.006 * tremble,
        (pose.baseY ?? 0) + jump + Math.abs(Math.sin(phase)) * 0.03 * walk,
        pz
      );
      g.rotation.y = pose.yaw ?? 0;

      // Head on its neck pivot: tilt (Z), pitch (X), yaw (Y) + fear wobble
      headG.rotation.x = pose.headX ?? 0;
      headG.rotation.y = pose.headY ?? 0;
      headG.rotation.z = (pose.headZ ?? 0) * (1 + 0.3 * Math.sin(t * 2.4)) + Math.sin(t * 23) * 0.03 * tremble;
      capG.rotation.set(headG.rotation.x, headG.rotation.y, headG.rotation.z);

      // Eyes bulge/shrink pupils with fear+scream; blink when calm
      const bp = t % 3.2;
      const blink = (bp < 0.12 ? 1 - Math.abs(bp / 0.06 - 1) : 0) * (1 - clamp(fear + scream, 0, 1));
      const eyeS = clamp(1 + fear * 0.35 + scream * 0.3, 1, 1.8);
      for (const eg of eyeGroups) {
        eg.scale.set(eyeS, eyeS * (1 - blink * 0.85), eyeS);
        eg.position.z = 0.24 + scream * 0.025; // bulge forward
      }
      const pupilS = clamp(1 - fear * 0.45 - scream * 0.25, 0.3, 1);
      for (const pg of pupils) pg.scale.set(pupilS, pupilS, pupilS);

      // Brows rise/angle with fear
      for (const b of brows) {
        b.mesh.position.y = b.baseY + fear * 0.035 + scream * 0.02;
        b.mesh.rotation.z = b.baseRot - b.s * fear * 0.35;
      }

      // Mouth opens wide for the scream
      mouth.scale.set(
        mouthBase.x * (1 + fear * 0.25),
        Math.max(0.12, mouthBase.y * (0.5 + scream * 2.6 + fear * 0.5)),
        mouthBase.z
      );
    },
  };
}
