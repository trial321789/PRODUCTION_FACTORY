import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Blocky policeman in the reference video's making style: a square head,
// box torso, cylinder limbs, flat colours — assembled from named part
// groups (legs / body / head / cap) so a build sequence can pop each part
// in one at a time, exactly like their "PART 1: THE CHARACTER" segment.
// Original character in that construction style (not their intern asset).

const std = (color, roughness = 0.85) => new THREE.MeshStandardMaterial({ color, roughness });

export function createBlockyPoliceman(scene) {
  const skin = std(0xe8b088, 0.7);
  const navy = std(0x2b3a67, 0.85);
  const dark = std(0x241610, 0.6);
  const white = std(0xffffff, 0.3);
  const gold = new THREE.MeshStandardMaterial({ color: 0xffc94d, roughness: 0.35, metalness: 0.7 });
  const silver = new THREE.MeshStandardMaterial({ color: 0xc9ccd6, roughness: 0.3, metalness: 0.85 });

  const g = new THREE.Group();
  const add = (mesh, parent, x = 0, y = 0, z = 0) => {
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  // Rounded cubes everywhere (smoothed edges like the reference), radius
  // clamped to the thinnest dimension so thin parts stay crisp.
  const box = (w, h, d, mat) =>
    new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.032, Math.min(w, h, d) * 0.3)), mat);

  // --- Legs ---
  const legsG = new THREE.Group();
  for (const s of [-1, 1]) {
    add(box(0.17, 0.5, 0.2, navy), legsG, s * 0.11, 0.3, 0);
    add(box(0.18, 0.09, 0.3, dark), legsG, s * 0.11, 0.045, 0.05);
  }
  g.add(legsG);

  // --- Body (torso, belt, arms) ---
  const bodyG = new THREE.Group();
  add(box(0.54, 0.62, 0.32, navy), bodyG, 0, 0.84, 0);
  add(box(0.56, 0.1, 0.34, dark), bodyG, 0, 0.55, 0);
  add(box(0.09, 0.06, 0.02, gold), bodyG, 0, 0.55, 0.18);
  add(box(0.09, 0.11, 0.02, gold), bodyG, -0.16, 0.98, 0.17); // badge

  function makeArm(side) {
    // Shoulder pivot sits INSIDE the torso edge (torso half-width 0.27) with
    // a joint ball overlapping the torso, so the arm grows out of the body
    // instead of floating beside it.
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.25, 1.08, 0);
    const joint = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 10), navy);
    joint.castShadow = true;
    shoulder.add(joint);
    const upper = add(box(0.14, 0.36, 0.16, navy), shoulder, side * 0.05, -0.18, 0);
    upper.castShadow = true;
    const fore = new THREE.Group();
    fore.position.set(side * 0.05, -0.36, 0);
    shoulder.add(fore);
    add(box(0.12, 0.3, 0.14, skin), fore, 0, -0.15, 0);
    add(box(0.13, 0.13, 0.15, skin), fore, 0, -0.34, 0); // hand block
    bodyG.add(shoulder);
    return { shoulder, fore };
  }
  const armL = makeArm(-1);
  const armR = makeArm(1);
  g.add(bodyG);

  // Neck: visible gap between torso top (1.15) and head bottom (1.32) —
  // the head pivots on this for tilts and funny reactions. Neck belongs to
  // the body part group so it pops in with the torso during the build.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.26, 12), skin);
  neck.castShadow = true;
  add(neck, bodyG, 0, 1.23, 0);

  // --- Head (square, like the reference) ---
  const headG = new THREE.Group();
  headG.position.set(0, 1.32, 0);
  const skull = add(box(0.54, 0.52, 0.48, skin), headG, 0, 0.26, 0);
  skull.castShadow = true;
  for (const s of [-1, 1]) add(box(0.06, 0.14, 0.12, skin), headG, s * 0.29, 0.24, 0); // ears
  const eyes = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.12, 0.3, 0.24);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), white);
    w.scale.set(1, 1.2, 0.5);
    eg.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), dark);
    p.scale.set(1, 1.25, 0.5);
    p.position.set(s * 0.004, 0.005, 0.028);
    eg.add(p);
    headG.add(eg);
    eyes.push(eg);
    const brow = add(box(0.13, 0.025, 0.02, dark), headG, s * 0.12, 0.42, 0.245);
    brow.rotation.z = -s * 0.12;
  }
  add(box(0.07, 0.07, 0.07, skin), headG, 0, 0.18, 0.26); // nose block
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), std(0x4a1f1f, 0.6));
  mouth.scale.set(1.5, 0.55, 0.35);
  add(mouth, headG, 0, 0.07, 0.245);
  // Whistle at mouth corner.
  const whistle = add(box(0.05, 0.035, 0.09, silver), headG, 0.1, 0.05, 0.27);
  whistle.rotation.y = 0.35;
  g.add(headG);

  // --- Cap (separate part for the build sequence) ---
  const capG = new THREE.Group();
  capG.position.set(0, 1.32, 0);
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.31, 0.16, 18), navy);
  add(capTop, capG, 0, 0.55, 0);
  const brim = add(box(0.42, 0.035, 0.24, dark), capG, 0, 0.48, 0.26);
  brim.rotation.x = 0.15;
  g.add(capG);

  // --- Astronaut helmet (space scene prop) ---
  const helmet = new THREE.Group();
  helmet.position.set(0, 1.58, 0);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 20, 14),
    new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.15, transparent: true, opacity: 0.28 })
  );
  helmet.add(dome);
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 20), std(0xffffff, 0.5));
  collar.rotation.x = Math.PI / 2;
  collar.position.y = -0.3;
  helmet.add(collar);
  helmet.visible = false;
  g.add(helmet);

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);

  return {
    group: g,
    parts: { legs: legsG, body: bodyG, head: headG, cap: capG },
    helmet,
    // pose: {wave, armsOut, hunch, floatY, helmet}
    update(t, pose = {}) {
      const wave = pose.wave ?? 0;
      const out = pose.armsOut ?? 0;
      const hunch = pose.hunch ?? 0;
      g.position.y = (pose.floatY ?? 0) + Math.sin(t * 2) * 0.012 * (1 - hunch);
      bodyG.rotation.x = 0.38 * hunch;
      const tilt = pose.tilt ?? 0;
      headG.rotation.x = 0.3 * hunch + Math.sin(t * 0.9) * 0.02;
      headG.rotation.z = tilt * (1 + 0.25 * Math.sin(t * 2.4)) + Math.sin(t * 0.9) * 0.02 * (1 - hunch);
      headG.rotation.y = pose.lookYaw ?? 0;
      capG.rotation.set(headG.rotation.x, headG.rotation.y, headG.rotation.z);
      helmet.visible = !!pose.helmet;
      if (helmet.visible) helmet.position.y = 1.58 - 0.1 * hunch;
      armL.shoulder.rotation.z = -1.25 * out + 0.12 * Math.sin(t * 2);
      armR.shoulder.rotation.z = 1.25 * out + 2.5 * wave;
      armR.fore.rotation.z = 0.3 * wave + Math.sin(t * 9) * 0.3 * wave;
      armL.fore.rotation.z = 0.15 * out;
      // Blink
      const bp = t % 3.2;
      const blink = bp < 0.12 ? 1 - Math.abs(bp / 0.06 - 1) : 0;
      for (const eg of eyes) eg.scale.y = 1 - blink * 0.85;
    },
  };
}
