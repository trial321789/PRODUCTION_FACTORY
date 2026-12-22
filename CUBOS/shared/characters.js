import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Tiny cartoon human rig with a fully procedural exaggerated face.
//
// One rig, many characters: config changes proportions colours/props only.
// set() RESETS every parameter each call (timeline calls it every frame), so
// expressions never leak between shots and ?frame=N capture is deterministic.
// All motion is a pure function of t and the current params: no per-frame
// allocation, no accumulated state.
// ---------------------------------------------------------------------------

// Shared geometries (built once, reused by every character).
const GEO = {
  leg: new THREE.CylinderGeometry(0.021, 0.024, 0.16, 8),
  shoe: new THREE.SphereGeometry(0.03, 10, 8),
  arm: new THREE.CylinderGeometry(0.019, 0.017, 0.15, 8),
  hand: new THREE.SphereGeometry(0.027, 10, 8),
  torso: new THREE.SphereGeometry(0.085, 18, 14),
  head: new THREE.SphereGeometry(0.115, 22, 18),
  hairCap: new THREE.SphereGeometry(0.122, 18, 12),
  bun: new THREE.SphereGeometry(0.045, 10, 8),
  tuft: new THREE.ConeGeometry(0.028, 0.07, 6),
  ear: new THREE.SphereGeometry(0.028, 10, 8),
  eyeWhite: new THREE.SphereGeometry(0.031, 14, 12),
  pupil: new THREE.SphereGeometry(0.0145, 10, 8),
  glint: new THREE.SphereGeometry(0.005, 6, 5),
  brow: new THREE.BoxGeometry(0.05, 0.011, 0.012),
  nose: new THREE.SphereGeometry(0.013, 8, 6),
  mouth: new THREE.SphereGeometry(0.032, 14, 10),
  tongue: new THREE.SphereGeometry(0.021, 10, 8),
  teeth: new THREE.BoxGeometry(0.034, 0.015, 0.006),
  chin: new THREE.SphereGeometry(0.05, 14, 10),
  blush: new THREE.SphereGeometry(0.02, 8, 6),
  capTop: new THREE.CylinderGeometry(0.108, 0.115, 0.055, 18),
  capBrim: new THREE.BoxGeometry(0.13, 0.012, 0.07),
  glasses: new THREE.TorusGeometry(0.034, 0.0045, 6, 18),
  whistle: new THREE.BoxGeometry(0.028, 0.018, 0.05),
  badge: new THREE.BoxGeometry(0.028, 0.034, 0.008),
  apron: new THREE.BoxGeometry(0.125, 0.17, 0.018),
};

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

const DEFAULTS = {
  pos: [0, 0, 0], yaw: 0,
  walk: 0, run: 0, jump: 0, squash: 0, crouch: 0,
  fall: 0, spin: 0, lean: 0,
  fear: 0, shock: 0, scream: 0, panic: 0,
  happy: 0, anger: 0, confused: 0, relief: 0,
  look: [0, 0.4, 1],
  armRaise: 0, armWave: 0, point: 0,
  headTilt: 0, whistle: 0, whistleDrop: 0,
};

export function createCharacter(scene, config = {}) {
  const skin = new THREE.MeshStandardMaterial({ color: config.skin ?? 0xf2c79b, roughness: 0.7 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: config.shirt ?? 0x2ec4b6, roughness: 0.85 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: config.pants ?? 0x35507a, roughness: 0.9 });
  const hairMat = new THREE.MeshStandardMaterial({ color: config.hair ?? 0x6b4226, roughness: 0.9 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: config.shoes ?? 0xd64545, roughness: 0.6 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x241610, roughness: 0.35 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: 0x4a1f1f, roughness: 0.6 });
  const tongueMat = new THREE.MeshStandardMaterial({ color: 0xe87a8a, roughness: 0.7 });

  const root = new THREE.Group();
  const bodyG = new THREE.Group();
  root.add(bodyG);

  // Legs (pivots at hips).
  const legs = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.045, 0.17, 0);
    const leg = new THREE.Mesh(GEO.leg, pantsMat);
    leg.position.y = -0.08;
    pivot.add(leg);
    const shoe = new THREE.Mesh(GEO.shoe, shoeMat);
    shoe.scale.set(1, 0.6, 1.45);
    shoe.position.set(0, -0.155, 0.015);
    pivot.add(shoe);
    bodyG.add(pivot);
    legs.push(pivot);
  }

  // Torso.
  const torso = new THREE.Mesh(GEO.torso, shirtMat);
  torso.scale.set(1, 1.18, 0.82);
  torso.position.y = 0.26;
  bodyG.add(torso);
  if (config.apron) {
    // Rounded bib patch (sphere intersecting the torso) — a flat box
    // looked like a hand-held sign board.
    const apron = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 12), whiteMat);
    apron.scale.set(0.95, 1.12, 0.55);
    apron.position.set(0, 0.245, 0.033);
    bodyG.add(apron);
  }
  if (config.badge) {
    const badge = new THREE.Mesh(GEO.badge, new THREE.MeshStandardMaterial({ color: 0xffc94d, roughness: 0.35, metalness: 0.6 }));
    badge.position.set(-0.045, 0.315, 0.068);
    bodyG.add(badge);
  }

  // Arms (pivots at shoulders).
  const arms = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(s * 0.1, 0.335, 0);
    const arm = new THREE.Mesh(GEO.arm, shirtMat);
    arm.position.y = -0.07;
    pivot.add(arm);
    const hand = new THREE.Mesh(GEO.hand, skin);
    hand.position.y = -0.15;
    pivot.add(hand);
    bodyG.add(pivot);
    arms.push(pivot);
  }

  // Head.
  const headG = new THREE.Group();
  headG.position.set(0, 0.466, 0);
  bodyG.add(headG);

  // Longer neck: visible skin band between torso top (0.36) and skull
  // bottom (0.39) so head tilts pivot naturally instead of grinding the torso.
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.04, 0.13, 10), skin);
  neck.position.y = -0.055;
  headG.add(neck);

  const skull = new THREE.Mesh(GEO.head, skin);
  skull.scale.set(1, 1.05, 0.95);
  skull.position.y = 0.045;
  headG.add(skull);

  // Hat/hair parts get follow-through bounce in update. trackHat MUST be
  // called after position.set() so baseY is the real resting height.
  const hatParts = [];
  const trackHat = (mesh) => { hatParts.push({ mesh, baseY: mesh.position.y }); return mesh; };

  // Hair / hat by style.
  const hairStyle = config.hairStyle ?? 'tuft';
  if (hairStyle === 'cap') {
    const capMat = new THREE.MeshStandardMaterial({ color: config.capColor ?? 0x2b3a67, roughness: 0.8 });
    const top = new THREE.Mesh(GEO.capTop, capMat);
    top.position.set(0, 0.145, 0.005);
    headG.add(trackHat(top));
    const brim = new THREE.Mesh(GEO.capBrim, darkMat);
    brim.position.set(0, 0.118, 0.115);
    headG.add(trackHat(brim));
  } else {
    const cap = new THREE.Mesh(GEO.hairCap, hairMat);
    cap.scale.set(1.02, 0.68, 1.0);
    cap.position.set(0, 0.115, -0.02);
    headG.add(trackHat(cap));
    if (hairStyle === 'tuft') {
      const tuft = new THREE.Mesh(GEO.tuft, hairMat);
      tuft.position.set(0.02, 0.165, 0.03);
      tuft.rotation.z = -0.35;
      headG.add(trackHat(tuft));
    } else if (hairStyle === 'bun') {
      const bun = new THREE.Mesh(GEO.bun, hairMat);
      bun.position.set(0, 0.155, -0.085);
      headG.add(trackHat(bun));
    }
  }

  // Ears.
  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(GEO.ear, skin);
    ear.position.set(s * 0.112, 0.04, 0);
    ear.scale.set(0.55, 1, 0.8);
    headG.add(ear);
    ears.push(ear);
  }

  // Eyes: white ball + pupil child (blink scales both) + glint.
  const eyeGroups = [];
  const pupils = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.userData.s = s;
    eg.position.set(s * 0.045, 0.048, 0.088);
    headG.add(eg);
    const white = new THREE.Mesh(GEO.eyeWhite, whiteMat);
    white.scale.set(1, 1.18, 0.72);
    eg.add(white);
    const pupil = new THREE.Group();
    pupil.position.set(0, 0, 0.02);
    eg.add(pupil);
    const p = new THREE.Mesh(GEO.pupil, darkMat);
    p.scale.set(1, 1.25, 0.6);
    pupil.add(p);
    const glint = new THREE.Mesh(GEO.glint, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(0.006, 0.007, 0.011);
    pupil.add(glint);
    pupils.push(pupil);
    eyeGroups.push(eg);
    if (config.glasses) {
      const lens = new THREE.Mesh(GEO.glasses, darkMat);
      lens.position.set(s * 0.045, 0.048, 0.108);
      headG.add(lens);
    }
  }

  // Brows.
  const brows = [];
  for (const s of [-1, 1]) {
    const brow = new THREE.Mesh(GEO.brow, darkMat); // near-black so brows read on any hair/skin
    brow.position.set(s * 0.045, 0.108, 0.108);
    headG.add(brow);
    brows.push(brow);
  }

  const nose = new THREE.Mesh(GEO.nose, skin);
  nose.position.set(0, 0.005, 0.112);
  headG.add(nose);

  // Mouth + jaw + tongue + teeth.
  const mouthDark = new THREE.Mesh(GEO.mouth, mouthMat);
  mouthDark.position.set(0, -0.048, 0.092);
  headG.add(mouthDark);

  const tongue = new THREE.Mesh(GEO.tongue, tongueMat);
  tongue.position.set(0, -0.058, 0.1);
  headG.add(tongue);

  const teeth = new THREE.Mesh(GEO.teeth, whiteMat);
  teeth.position.set(0, -0.028, 0.104);
  headG.add(teeth);

  // NOTE: no chin sphere — it read as a strange oval bulge under the head.
  // The expanding mouth ellipse + tongue carry the jaw-drop on their own.

  // Blush (happy/relief only).
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xf28b82, roughness: 0.9, transparent: true, opacity: 0.75 });
  const blushes = [];
  for (const s of [-1, 1]) {
    const b = new THREE.Mesh(GEO.blush, blushMat);
    b.position.set(s * 0.072, -0.018, 0.09);
    b.scale.set(1, 0.7, 0.35);
    headG.add(b);
    blushes.push(b);
  }

  // Whistle (policeman), scaled in/out at the mouth.
  let whistleMesh = null;
  if (config.whistle) {
    whistleMesh = new THREE.Mesh(GEO.whistle, new THREE.MeshStandardMaterial({ color: 0xd8d8e0, roughness: 0.3, metalness: 0.7 }));
    whistleMesh.position.set(0.015, -0.052, 0.135);
    whistleMesh.rotation.y = 0.3;
    whistleMesh.scale.setScalar(0.001);
    headG.add(whistleMesh);
  }

  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  if (config.scale) root.scale.setScalar(config.scale);
  scene.add(root);

  const state = { ...DEFAULTS, pos: [0, 0, 0], look: [0, 0.4, 1] };
  const headWorld = new THREE.Vector3();

  return {
    group: root,
    set(params = {}) {
      Object.assign(state, DEFAULTS);
      for (const k of Object.keys(DEFAULTS)) {
        if (params[k] !== undefined) state[k] = params[k];
      }
      if (!params.pos) state.pos = [0, 0, 0];
      if (!params.look) state.look = [0, 0.4, 1];
    },
    update(t) {
      const p = state;
      const walkAmt = clamp(p.walk + p.run, 0, 1.2);
      const phase = t * 5.2;
      const swing = Math.sin(phase);

      // Legs: walk/run swing, jump split, panic knee tremble.
      legs[0].rotation.x = swing * 0.65 * walkAmt + p.jump * 0.75 + Math.sin(t * 55) * 0.05 * p.panic;
      legs[1].rotation.x = -swing * 0.65 * walkAmt - p.jump * 0.35 + Math.sin(t * 61 + 1) * 0.05 * p.panic;
      legs[0].rotation.z = Math.sin(t * 57) * 0.04 * p.panic;
      legs[1].rotation.z = Math.sin(t * 63 + 2) * 0.04 * p.panic;

      // Arms: swing opposite legs; raise sideways for shock; wave panic;
      // point forward (hero pose); greet wave.
      const armSwing = -swing * 0.55 * walkAmt;
      arms[0].rotation.x = armSwing + Math.sin(t * 42) * 0.07 * p.panic;
      arms[1].rotation.x = -armSwing - p.point * 1.45 + Math.sin(t * 47 + 1) * 0.07 * p.panic;
      arms[0].rotation.z = -p.armRaise * 2.35 - p.armWave * 0.3 - Math.sin(t * 17) * 0.05 * p.armRaise;
      arms[1].rotation.z = p.armRaise * 2.35 + p.armWave * (1.9 + Math.sin(t * 11) * 0.45) + p.point * 0.55 + Math.sin(t * 17 + 1) * 0.05 * p.armRaise;

      // Body: bob, run lean, squash & stretch, crouch, tremble.
      const sy = 1 + p.shock * 0.2 + p.scream * 0.1 - p.fear * 0.07 - p.crouch * 0.3 + p.squash * 0.28;
      bodyG.scale.set(1 - (sy - 1) * 0.55, sy, 1 - (sy - 1) * 0.55);
      const tremble = clamp(p.fear * 0.7 + p.panic * 0.9 + p.shock * 0.3, 0, 1.4);
      bodyG.position.set(
        Math.sin(t * 67) * 0.0035 * tremble,
        Math.abs(Math.sin(phase)) * 0.02 * walkAmt - p.crouch * 0.1 + Math.sin(t * 59) * 0.002 * tremble,
        0
      );
      bodyG.rotation.x = p.run * 0.32 + p.crouch * 0.25 + p.lean;

      root.position.set(p.pos[0], p.pos[1] + p.jump * 0.24 + p.fall * 0.02, p.pos[2]);
      root.rotation.set(p.fall * 1.35, p.yaw + p.spin * Math.PI * 2, 0);

      // --- Head look-at (eyes + head turn toward the target) ---
      headWorld.set(p.pos[0], p.pos[1] + p.jump * 0.24 + 0.51, p.pos[2]);
      const dx = p.look[0] - headWorld.x;
      const dy = p.look[1] - headWorld.y;
      const dz = p.look[2] - headWorld.z;
      const yawTo = Math.atan2(dx, dz);
      const pitchTo = Math.atan2(dy, Math.hypot(dx, dz));
      // Head yaw is LOCAL: subtract body yaw, wrap to [-PI,PI], then clamp.
      let localYaw = yawTo - p.yaw;
      while (localYaw > Math.PI) localYaw -= Math.PI * 2;
      while (localYaw < -Math.PI) localYaw += Math.PI * 2;
      headG.rotation.y = clamp(localYaw, -0.55, 0.55) * 0.85;
      headG.rotation.x = clamp(-pitchTo, -0.35, 0.45) * 0.85 + p.crouch * 0.3 - p.shock * 0.18;
      headG.rotation.z = p.headTilt + p.confused * 0.16 + Math.sin(t * 0.9) * 0.015 + Math.sin(t * 23) * 0.02 * clamp(p.fear + p.panic, 0, 1);
      headG.position.z = -p.shock * 0.028 - p.fear * 0.01; // head pulls back
      headG.scale.set(
        1 + p.shock * 0.04,
        1 + p.shock * 0.15 + p.scream * 0.08 - p.crouch * 0.1,
        1 + p.shock * 0.04
      );

      // --- Eyes ---
      const blinkPhase = t % 2.8;
      const blink = (blinkPhase < 0.11 ? 1 - Math.abs(blinkPhase / 0.055 - 1) : 0) * (1 - clamp(p.fear + p.shock, 0, 1));
      const eyeScale = clamp(1 + p.fear * 0.35 + p.shock * 0.5 + p.scream * 0.18 - p.panic * 0.05, 0.5, 1.85);
      const eyeScaleY = eyeScale * (1 - p.anger * 0.38) * (1 - blink * 0.85);
      for (const eg of eyeGroups) {
        eg.scale.set(eyeScale, eyeScaleY, eyeScale);
        eg.position.z = 0.088 + p.shock * 0.02 + p.scream * 0.008; // bulge
        // Spread eyes apart as they grow so the whites never merge into one blob.
        eg.position.x = eg.userData.s * (0.045 + (eyeScale - 1) * 0.016);
      }
      const pupilScale = clamp(1 - p.fear * 0.5 - p.shock * 0.45 + p.scream * 0.12, 0.22, 1.3);
      for (const pupil of pupils) {
        pupil.scale.setScalar(pupilScale);
        if (p.panic > 0.05) {
          pupil.position.x = clamp(localYaw, -0.55, 0.55) * 0.018 + Math.sin(t * 23) * 0.011 * p.panic;
          pupil.position.y = clamp(pitchTo, -0.4, 0.4) * 0.024 + Math.cos(t * 19) * 0.008 * p.panic;
        } else {
          pupil.position.x = clamp(localYaw, -0.55, 0.55) * 0.018;
          pupil.position.y = clamp(pitchTo, -0.4, 0.4) * 0.024;
        }
      }

      // --- Brows ---
      const browY = 0.108 + p.fear * 0.02 + p.shock * 0.03 + p.scream * 0.014 - p.anger * 0.017 - p.happy * 0.005;
      const browIn = p.fear * 0.01 + p.anger * 0.007;
      brows[0].position.set(-0.045 + browIn, browY + p.confused * 0.018, 0.108);
      brows[1].position.set(0.045 - browIn, browY, 0.108);
      brows[0].rotation.z = clamp(-(p.fear * 0.32 + p.anger * 0.55) + p.confused * 0.55, -0.9, 0.9);
      brows[1].rotation.z = clamp((p.fear * 0.32 + p.anger * 0.55) - p.confused * 0.08, -0.9, 0.9);

      // --- Mouth / jaw / tongue / teeth ---
      const open = clamp(p.fear * 0.45 + p.scream * 1.15 + p.shock * 0.8 + p.panic * 0.35, 0, 1.7);
      mouthDark.scale.set(
        0.85 + p.fear * 0.4 + p.scream * 0.35 + p.shock * 0.2 - p.happy * 0.1 - p.relief * 0.05,
        clamp(0.28 + open * 1.15 - p.happy * 0.45 - p.relief * 0.1, 0.14, 3),
        0.45
      );
      mouthDark.position.y = -0.048 - open * 0.01;
      const tongueK = clamp(open * 1.8, 0.02, 1);
      tongue.scale.set(1.1 * tongueK, Math.max(0.05, (0.3 + open * 0.85) * tongueK), 0.5);
      tongue.position.y = -0.056 - open * 0.01;
      teeth.scale.set(1, clamp(open * 1.5, 0.02, 1), 1);

      // Ears react + blush.
      const earS = 1 + p.fear * 0.2 + p.shock * 0.3;
      ears[0].scale.set(0.55 * earS, earS, 0.8 * earS);
      ears[1].scale.set(0.55 * earS, earS, 0.8 * earS);
      ears[0].rotation.z = Math.sin(t * 41) * 0.12 * tremble;
      ears[1].rotation.z = -Math.sin(t * 41 + 1) * 0.12 * tremble;
      const blushS = Math.max(0.02, p.happy * 1 + p.relief * 0.6);
      for (const b of blushes) b.scale.set(blushS, 0.7 * blushS, 0.35 * blushS);

      if (whistleMesh) {
        whistleMesh.scale.setScalar(Math.max(0.001, p.whistle));
        whistleMesh.position.y = -0.052 - p.whistleDrop * 0.3; // falls to the chest
      }

      // Hat/hair follow-through: rides squash/stretch + walk bob with a lag wobble.
      const hatLift = p.squash * 0.018 + Math.abs(Math.sin(phase)) * 0.007 * walkAmt + Math.sin(t * 23 + 0.7) * 0.0025 * clamp(p.fear + p.panic, 0, 1);
      for (const hp of hatParts) hp.mesh.position.y = hp.baseY + hatLift;
    },
  };
}
