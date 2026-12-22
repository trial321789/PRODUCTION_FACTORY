import * as THREE from 'three';

export function createFox(scene) {
  const g = new THREE.Group();    // position / yaw / walk bob
  const rig = new THREE.Group();  // sit + paws lean (rotates the whole body)
  g.add(rig);

  const orange = new THREE.MeshStandardMaterial({ color: 0xe07b2a, roughness: 0.85 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf2e0c4, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.3 }); // pupils/brows
  const noseMat = new THREE.MeshStandardMaterial({ color: 0x241610, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 18), orange);
  body.scale.set(0.85, 0.75, 1.05);
  body.position.set(0, 0.55, 0);
  rig.add(body);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), cream);
  chest.scale.set(0.68, 0.9, 0.5);
  chest.position.set(0, 0.5, 0.37);
  rig.add(chest);

  const head = new THREE.Group();
  head.position.set(0, 0.95, 0.18);
  rig.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), orange);
  skull.scale.set(0.95, 0.95, 0.9);
  head.add(skull);

  const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), cream);
  cheek.scale.set(1.05, 0.72, 0.62);
  cheek.position.set(0, -0.2, 0.22);
  head.add(cheek);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.19, 16, 12), cream);
  muzzle.position.set(0, -0.13, 0.3);
  muzzle.scale.set(1.12, 0.72, 1.05);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), noseMat);
  nose.scale.set(1.25, 0.8, 0.7);
  nose.position.set(0, -0.09, 0.47);
  head.add(nose);

  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.36, 6), orange);
    ear.position.set(s * 0.23, 0.4, -0.02);
    ear.rotation.y = 0.3;
    head.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 6), cream);
    inner.position.set(0, -0.03, 0.04);
    inner.scale.z = 0.45;
    ear.add(inner);
    ears.push(ear);
  }

  // Pupil is a child of the eye so blinking scales both together
  // (previously the pupil stayed behind as a floating dot).
  const eyeGroups = [];
  const pupils = [];
  for (const s of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(s * 0.16, 0.05, 0.275);
    head.add(eg);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), cream);
    eg.add(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), dark);
    pupil.position.set(0, 0, 0.045);
    eg.add(pupil);
    pupils.push(pupil);
    eyeGroups.push(eg);
  }

  const brows = [];
  for (const s of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.018, 0.025), dark);
    brow.position.set(s * 0.15, 0.185, 0.315);
    brow.rotation.x = -0.35; // hug the forehead curve instead of floating
    head.add(brow);
    brows.push(brow);
  }

  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), noseMat);
  mouth.position.set(0, -0.24, 0.42);
  mouth.scale.set(1.2, 0.45, 0.5);
  head.add(mouth);

  // Leg pivots: [back-left, front-left, back-right, front-right]
  const legs = [];
  for (const x of [-0.22, 0.22]) {
    for (const z of [-0.24, 0.24]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.34, z);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.34, 8), orange);
      leg.position.y = -0.17;
      pivot.add(leg);
      const paw = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), cream);
      paw.scale.set(1, 0.55, 1.35);
      paw.position.set(0, -0.32, 0.03);
      pivot.add(paw);
      rig.add(pivot);
      legs.push(pivot);
    }
  }
  // Reorder to [BL, FL, BR, FR] (loops above produced [FL? no: x-major] ->
  // actual creation order is (-x,-z),(-x,+z),(+x,-z),(+x,+z) which is
  // exactly [BL, FL, BR, FR]. Good as-is.)

  const tail = new THREE.Group();
  tail.position.set(0, 0.58, -0.48);
  const tailMain = new THREE.Mesh(new THREE.ConeGeometry(0.23, 0.85, 10), orange);
  tailMain.rotation.x = -Math.PI / 2.6;
  tailMain.position.set(0, 0.02, -0.28);
  tail.add(tailMain);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), cream);
  tip.rotation.x = -Math.PI / 2.6;
  tip.scale.set(0.9, 1.5, 0.9);
  tip.position.set(0, 0.145, -0.6);
  tail.add(tip);
  rig.add(tail);

  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  scene.add(g);

  const clamp = (v2, a, b) => Math.min(b, Math.max(a, v2));
  const DEFAULT_LOOK = [0, 0.9, 1];
  const state = {
    walk: 0, earRaise: 0, headTilt: 0, look: new THREE.Vector3(...DEFAULT_LOOK),
    paws: 0, sit: 0, happy: 0, worried: 0, pos: [0, 0, 0], yaw: 0,
  };
  const headWorld = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);

  return {
    group: g,
    set(params = {}) {
      // Reset every frame: expressions/poses must not leak into later
      // scenes (previously headTilt / paws / worried stuck forever).
      state.walk = params.walk ?? 0;
      state.earRaise = params.earRaise ?? 0;
      state.headTilt = params.headTilt ?? 0;
      if (params.look) state.look.fromArray(params.look);
      else state.look.fromArray(DEFAULT_LOOK);
      state.paws = params.paws ?? 0;
      state.sit = params.sit ?? 0;
      state.happy = params.happy ?? 0;
      state.worried = params.worried ?? 0;
      state.pos = params.pos ?? [0, 0, 0];
      state.yaw = params.yaw ?? 0;
    },
    update(t) {
      const phase = t * 7.0;
      const swing = Math.sin(phase);
      const { walk, paws, sit } = state;
      // Trot: diagonal pairs (BL+FR, FL+BR) swing together.
      legs[0].rotation.x = swing * 0.55 * walk + sit * 0.8;             // BL folds when sitting
      legs[1].rotation.x = -swing * 0.55 * walk - paws * 1.12 + sit * 0.48; // FL
      legs[2].rotation.x = -swing * 0.5 * walk + sit * 0.8;             // BR folds when sitting
      legs[3].rotation.x = swing * 0.5 * walk - paws * 1.12 + sit * 0.48;   // FR

      g.position.set(
        state.pos[0],
        Math.abs(Math.sin(phase)) * 0.045 * walk,
        state.pos[2]
      );
      g.rotation.y = state.yaw;

      // Whole-rig sit (pivot at the hips) + slight lean-back for paws.
      rig.rotation.x = -sit * 0.48 - paws * 0.08;
      rig.position.set(0, -sit * 0.2, -sit * 0.3);

      tail.rotation.y = Math.sin(t * 2.2) * 0.22 * (1 + state.happy * 0.3);
      tail.rotation.x = state.happy * 0.15 - state.worried * 0.1;

      ears[0].rotation.z = 0.15 + state.earRaise * 0.35;
      ears[1].rotation.z = -0.15 - state.earRaise * 0.35;
      ears[0].rotation.x = ears[1].rotation.x = -state.earRaise * 0.22;

      // Look-at: yaw/pitch from head world position to the look target
      // (the firefly), clamped so the head turns like a real head.
      headWorld.set(0, 0.95, 0.18).applyAxisAngle(UP, state.yaw).add(g.position);
      const dx = state.look.x - headWorld.x;
      const dy = state.look.y + state.pos[1] - headWorld.y;
      const dz = state.look.z - headWorld.z;
      const horiz = Math.hypot(dx, dz);
      const yawTo = Math.atan2(dx, dz);
      const pitchTo = Math.atan2(dy, horiz);
      head.rotation.y = clamp(yawTo, -0.6, 0.6) * 0.9;
      head.rotation.x = clamp(-pitchTo, -0.38, 0.42) * 0.85;
      head.rotation.z = state.headTilt + Math.sin(t * 0.9) * 0.02;

      for (const pupil of pupils) {
        pupil.position.x = clamp(yawTo, -0.6, 0.6) * 0.02;
        pupil.position.y = clamp(pitchTo, -0.4, 0.4) * 0.015;
      }

      const blinkPhase = t % 3.4;
      const blinkAmount = blinkPhase < 0.12 ? 1 - Math.abs(blinkPhase / 0.06 - 1) : 0;
      for (const eg of eyeGroups) eg.scale.y = 1 - blinkAmount * 0.88;

      brows[0].position.set(-0.15 + state.worried * 0.045, 0.185 + state.worried * 0.035 - state.happy * 0.012, 0.315);
      brows[1].position.set(0.15 - state.worried * 0.045, 0.185 + state.worried * 0.035 - state.happy * 0.012, 0.315);
      brows[0].rotation.z = -state.worried * 0.4 + state.happy * 0.15;
      brows[1].rotation.z = state.worried * 0.4 - state.happy * 0.15;
      mouth.scale.y = Math.max(0.3, 0.45 + state.happy * 0.75 - state.worried * 0.1);
      mouth.position.y = -0.24 - state.worried * 0.02 + state.happy * 0.01;

      body.scale.y = 0.75 + Math.sin(t * 1.6) * 0.015;
    },
  };
}
