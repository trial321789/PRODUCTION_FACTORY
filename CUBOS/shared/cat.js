import * as THREE from 'three';

// ---------------------------------------------------------------------------
// Giant cute cartoon cat (procedural, same toy style as the city) and the
// tiny mouse of the final punchline. Fully parametric + deterministic:
// set() resets every param, update(t) is a pure function of t and params.
// Cat local frame: faces +Z. Front-left leg is the "actor paw" that presses
// down on the park in Scene 7.
// ---------------------------------------------------------------------------

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const std = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });

export function createCat(scene) {
  const fur = std(0xf2a65a, 0.95);
  const furDark = std(0xd97b2f, 0.95);
  const cream = std(0xfff1dc, 0.95);
  const pink = std(0xf49ac1, 0.7);
  const darkMat = std(0x241610, 0.35);
  const whiteMat = std(0xffffff, 0.4);

  const g = new THREE.Group();

  // Body.
  const bodyG = new THREE.Group();
  g.add(bodyG);
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.7, 24, 18), fur);
  body.scale.set(1.05, 0.9, 1.35);
  body.position.y = 1.78;
  bodyG.add(body);
  const chest = new THREE.Mesh(new THREE.SphereGeometry(1.15, 20, 14), cream);
  chest.scale.set(0.8, 0.85, 0.7);
  chest.position.set(0, 1.55, 1.55);
  bodyG.add(chest);
  // Tabby back stripes (flattened dark patches hugging the body).
  for (let i = 0; i < 3; i++) {
    const stripe = new THREE.Mesh(new THREE.SphereGeometry(1.72, 20, 10), furDark);
    stripe.scale.set(1.02, 0.28, 0.34);
    stripe.position.set(0, 2.72 - i * 0.16, 0.85 - i * 0.85);
    stripe.rotation.x = -0.25 - i * 0.18;
    bodyG.add(stripe);
  }

  // Legs. Actor paw = front-left (index 0). Pivot at shoulder/hip.
  const legs = [];
  const legPos = [
    [-0.92, 1.62, 1.15], // FL actor
    [0.92, 1.62, 1.15],  // FR
    [-0.98, 1.62, -1.35], // BL
    [0.98, 1.62, -1.35],  // BR
  ];
  for (let i = 0; i < 4; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(legPos[i][0], legPos[i][1], legPos[i][2]);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.38, 1.55, 12), fur);
    leg.position.y = -0.78;
    pivot.add(leg);
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12), fur);
    paw.scale.set(1.12, 0.55, 1.3);
    paw.position.set(0, -1.58, 0.08);
    pivot.add(paw);
    if (i === 0) {
      // Pink pads on the actor paw (visible when raised).
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), pink);
      pad.scale.set(1.15, 0.45, 1.25);
      pad.position.set(0, -1.72, 0.18);
      pivot.add(pad);
      for (let k = -1; k <= 1; k++) {
        const toe = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), pink);
        toe.scale.set(1, 0.5, 1.2);
        toe.position.set(k * 0.24, -1.74, 0.42);
        pivot.add(toe);
      }
    }
    bodyG.add(pivot);
    legs.push(pivot);
  }

  // Tail: thick torus arc at the back-right, wagged by update.
  const tailG = new THREE.Group();
  tailG.position.set(0.7, 2.1, -2.1);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.26, 10, 20, 2.1), fur);
  tail.rotation.set(0.4, 0.5, 0.6);
  tailG.add(tail);
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), cream);
  tailTip.position.set(1.05, 0.85, -0.55);
  tailG.add(tailTip);
  bodyG.add(tailG);

  // Head group (pitch/yaw/forward driven by timeline).
  const headG = new THREE.Group();
  headG.position.set(0, 3.05, 1.85);
  bodyG.add(headG);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(1.3, 28, 22), fur);
  skull.scale.set(1.05, 0.92, 0.92);
  headG.add(skull);
  // Head stripes.
  for (let i = -1; i <= 1; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(1.32, 20, 8), furDark);
    s.scale.set(0.16, 0.5, 0.8);
    s.position.set(i * 0.42, 0.95, 0.15);
    s.rotation.z = -i * 0.15;
    headG.add(s);
  }
  // Muzzle + nose + mouth.
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.62, 18, 14), cream);
  muzzle.scale.set(1.25, 0.72, 0.8);
  muzzle.position.set(0, -0.42, 0.95);
  headG.add(muzzle);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), pink);
  nose.scale.set(1.3, 0.75, 0.7);
  nose.position.set(0, -0.22, 1.42);
  headG.add(nose);
  const mouthDark = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), std(0x6b2a35, 0.6));
  mouthDark.scale.set(1.1, 0.5, 0.5);
  mouthDark.position.set(0, -0.62, 1.32);
  headG.add(mouthDark);

  // Ears (cones with pink inners), perk by params.
  const ears = [];
  for (const s of [-1, 1]) {
    const earG = new THREE.Group();
    earG.position.set(s * 0.82, 1.02, -0.1);
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.48, 1.05, 8), fur);
    ear.position.y = 0.42;
    earG.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.62, 8), pink);
    inner.scale.set(1, 1, 0.45);
    inner.position.set(0, 0.38, 0.14);
    earG.add(inner);
    earG.rotation.z = s * -0.22;
    headG.add(earG);
    ears.push(earG);
  }

  // Eyes: white + pupil group (dilate + look-down by params). Blink scales Y.
  const eyeGroups = [];
  const pupilGroups = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.55, 0.28, 1.08);
    headG.add(eg);
    const white = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), whiteMat);
    white.scale.set(1, 1.15, 0.55);
    eg.add(white);
    const pg = new THREE.Group();
    pg.position.set(0, -0.03, 0.17);
    eg.add(pg);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 12), darkMat);
    pupil.scale.set(1, 1.25, 0.55);
    pg.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    glint.position.set(0.06, 0.08, 0.1);
    pg.add(glint);
    eyeGroups.push(eg);
    pupilGroups.push(pg);
  }

  // Whiskers: 3 per side, thin white cylinders fanned from the muzzle.
  const whiskerMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 1.15, 5), whiskerMat);
      w.position.set(s * (0.75 + Math.abs(i - 1) * 0.1), -0.35 - i * 0.13, 1.25);
      w.rotation.set(0.25 - i * 0.12, 0, s * (Math.PI / 2 - 0.35 - i * 0.14));
      headG.add(w);
    }
  }

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.visible = false;
  scene.add(g);

  const state = {
    pos: [0, 0, -7], yaw: 0, walk: 0, bodyDip: 0,
    headPitch: 0, headYaw: 0, headForward: 0,
    pawLift: 0, pawPress: 0, pawTremble: 0,
    interest: 0, mouthOpen: 0, earPerk: 0,
  };
  const headBase = new THREE.Vector3(0, 3.05, 1.85);

  return {
    group: g,
    set(params = {}) {
      Object.assign(state, {
        pos: [0, 0, -7], yaw: 0, walk: 0, bodyDip: 0,
        headPitch: 0, headYaw: 0, headForward: 0,
        pawLift: 0, pawPress: 0, pawTremble: 0,
        interest: 0, mouthOpen: 0, earPerk: 0,
      });
      for (const k of Object.keys(state)) {
        if (params[k] !== undefined) state[k] = params[k];
      }
    },
    update(t) {
      const p = state;
      g.position.set(p.pos[0], Math.abs(Math.sin(t * 2.2)) * 0.06 * p.walk, p.pos[2]);
      g.rotation.y = p.yaw;

      // Anticipation dip: body lowers and legs bend before the paw press.
      bodyG.position.y = -p.bodyDip * 0.16;
      legs.forEach((leg) => { leg.rotation.x = p.bodyDip * 0.22; });

      // Legs: walk swing (diagonal pairs); actor paw overrides leg 0.
      const ph = t * 2.2;
      const amp = 0.38 * p.walk;
      legs[0].rotation.x += Math.sin(ph) * amp;
      legs[1].rotation.x += -Math.sin(ph) * amp;
      legs[2].rotation.x += -Math.sin(ph) * amp * 0.9;
      legs[3].rotation.x += Math.sin(ph) * amp * 0.9;
      // Actor paw: planted pose is -0.55 (paw forward on the ground);
      // lift adds up to -0.95 more so the paw rises high over the rooftops.
      legs[0].rotation.x += -0.55 - p.pawLift * 0.95 + Math.sin(t * 31) * 0.02 * p.pawTremble;
      const pawMesh = legs[0].children[1];
      if (pawMesh) {
        const sq = p.pawPress;
        pawMesh.scale.set(1.12 * (1 + sq * 0.18), 0.55 * (1 - sq * 0.35), 1.3 * (1 + sq * 0.12));
      }

      tailG.rotation.y = Math.sin(t * 1.7) * 0.22 * (0.4 + p.interest);
      tailG.rotation.z = Math.sin(t * 2.3 + 1) * 0.08;

      // Head: pitch down at the city, yaw glance, nose-forward approach.
      headG.position.set(
        headBase.x,
        headBase.y - p.headPitch * 0.55 - p.headForward * 0.35,
        headBase.z + p.headForward * 0.95
      );
      headG.rotation.set(p.headPitch * 0.55, p.headYaw, Math.sin(t * 0.8) * 0.02);

      // Ears perk forward with interest.
      ears[0].rotation.x = ears[1].rotation.x = -p.earPerk * 0.35;
      ears[0].rotation.z = 0.22 - p.earPerk * 0.12;
      ears[1].rotation.z = -0.22 + p.earPerk * 0.12;

      // Blink (periodic, slower when interested) + pupils dilate/look down.
      const blinkCycle = p.interest > 0.5 ? 5.2 : 3.4;
      const bp = t % blinkCycle;
      const blink = bp < 0.13 ? 1 - Math.abs(bp / 0.065 - 1) : 0;
      for (const eg of eyeGroups) eg.scale.y = 1 - blink * 0.88;
      const pupilScale = 1 + p.interest * 0.45;
      for (const pg of pupilGroups) {
        pg.scale.setScalar(pupilScale);
        pg.position.y = -0.03 - p.interest * 0.05 - Math.max(0, p.headPitch) * 0.04;
      }

      mouthDark.scale.set(1.1, 0.5 + p.mouthOpen * 1.3, 0.5);
    },
  };
}

// Tiny mouse for the final punchline. Built facing +X.
export function createMouse(scene) {
  const g = new THREE.Group();
  const grey = std(0x9aa0a8, 0.9);
  const pink = std(0xf49ac1, 0.7);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), grey);
  body.scale.set(1.35, 0.8, 0.9);
  body.position.y = 0.075;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), grey);
  head.scale.set(1.15, 0.85, 0.85);
  head.position.set(0.11, 0.08, 0);
  g.add(head);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), pink);
  nose.position.set(0.185, 0.075, 0);
  g.add(nose);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), grey);
    ear.scale.set(0.7, 1, 1);
    ear.position.set(0.06, 0.145, s * 0.045);
    g.add(ear);
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 6), pink);
    inner.scale.set(0.5, 1, 1);
    inner.position.set(0.075, 0.145, s * 0.05);
    g.add(inner);
  }
  const tailG = new THREE.Group();
  tailG.position.set(-0.11, 0.07, 0);
  const tail = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.011, 6, 14, Math.PI * 0.95), pink);
  tail.rotation.set(Math.PI / 2, 0, 0.4);
  tailG.add(tail);
  g.add(tailG);

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.visible = false;
  scene.add(g);

  const state = { pos: [0, 0, 0], yaw: 0, scurry: 0 };
  return {
    group: g,
    set(params = {}) {
      state.pos = params.pos ?? [0, 0, 0];
      state.yaw = params.yaw ?? 0;
      state.scurry = params.scurry ?? 0;
    },
    update(t) {
      g.position.set(
        state.pos[0],
        state.pos[1] + Math.abs(Math.sin(t * 34)) * 0.02 * state.scurry,
        state.pos[2]
      );
      g.rotation.y = state.yaw;
      g.rotation.z = Math.sin(t * 34) * 0.06 * state.scurry;
      tailG.rotation.y = Math.sin(t * 13) * 0.35 * state.scurry;
    },
  };
}
