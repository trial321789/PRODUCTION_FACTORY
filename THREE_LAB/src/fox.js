import * as THREE from 'three';

export function createFox(scene) {
  const g = new THREE.Group();
  const orange = new THREE.MeshStandardMaterial({ color: 0xd9772f, roughness: 0.85 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xf2e0c4, roughness: 0.85 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.6 });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 12), orange);
  body.scale.set(0.85, 0.75, 1.05);
  body.position.set(0, 0.55, 0);
  g.add(body);

  const head = new THREE.Group();
  head.position.set(0, 0.95, 0.18);
  g.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 14), orange);
  skull.scale.set(1, 0.95, 0.9);
  head.add(skull);

  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), cream);
  muzzle.position.set(0, -0.1, 0.32);
  muzzle.scale.set(1.15, 0.75, 1.0);
  head.add(muzzle);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), dark);
  nose.position.set(0, -0.08, 0.5);
  head.add(nose);

  const ears = [];
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.28, 4), orange);
    ear.position.set(s * 0.22, 0.36, -0.02);
    ear.rotation.z = s * -0.15;
    head.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 4), cream);
    inner.position.set(0, -0.02, 0.03);
    ear.add(inner);
    ears.push(ear);
  }

  const eyes = [];
  const pupils = [];
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), cream);
    eye.position.set(s * 0.15, 0.06, 0.33);
    head.add(eye);
    eyes.push(eye);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), dark);
    pupil.position.set(s * 0.15, 0.06, 0.4);
    head.add(pupil);
    pupils.push(pupil);
  }

  const brows = [];
  for (const s of [-1, 1]) {
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.03), dark);
    brow.position.set(s * 0.15, 0.17, 0.36);
    head.add(brow);
    brows.push(brow);
  }

  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), dark);
  mouth.position.set(0, -0.18, 0.4);
  mouth.scale.set(1.2, 0.5, 0.5);
  head.add(mouth);

  const legs = [];
  for (const x of [-0.22, 0.22]) {
    for (const z of [-0.24, 0.24]) {
      const pivot = new THREE.Group();
      pivot.position.set(x, 0.32, z);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.34, 8), orange);
      leg.position.y = -0.17;
      pivot.add(leg);
      g.add(pivot);
      legs.push(pivot);
    }
  }

  const tail = new THREE.Group();
  tail.position.set(0, 0.55, -0.5);
  const tailMain = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.6, 8), orange);
  tailMain.rotation.x = -Math.PI / 2.4;
  tailMain.position.z = -0.25;
  tail.add(tailMain);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), cream);
  tip.position.set(0, 0.12, -0.5);
  tail.add(tip);
  g.add(tail);

  scene.add(g);

  const state = { walk: 0, earRaise: 0, headTilt: 0, look: new THREE.Vector3(0, 0.9, 1), paws: 0, sit: 0, happy: 0, worried: 0 };

  return {
    group: g,
    set(params) {
      if (params.walk !== undefined) state.walk = params.walk;
      if (params.earRaise !== undefined) state.earRaise = params.earRaise;
      if (params.headTilt !== undefined) state.headTilt = params.headTilt;
      if (params.look) state.look.fromArray(params.look);
      if (params.paws !== undefined) state.paws = params.paws;
      if (params.sit !== undefined) state.sit = params.sit;
      if (params.happy !== undefined) state.happy = params.happy;
      if (params.worried !== undefined) state.worried = params.worried;
    },
    update(t) {
      const phase = t * 7.0 * state.walk;
      const swing = Math.sin(phase);
      legs[0].rotation.x = swing * 0.6 * state.walk;
      legs[1].rotation.x = -swing * 0.6 * state.walk;
      legs[2].rotation.x = -swing * 0.5 * state.walk + state.paws * -1.2;
      legs[3].rotation.x = swing * 0.5 * state.walk + state.paws * -1.2;

      g.position.y = Math.abs(Math.sin(phase)) * 0.05 * state.walk - state.sit * 0.18;

      tail.rotation.y = Math.sin(t * 2.2) * 0.25;
      tail.rotation.x = 0.1 + state.happy * 0.2 - state.worried * 0.2;

      ears[0].rotation.z = 0.15 + state.earRaise * 0.4;
      ears[1].rotation.z = -0.15 - state.earRaise * 0.4;

      head.rotation.z = state.headTilt + Math.sin(t * 0.9) * 0.02;
      head.rotation.y = Math.atan2(state.look.x, state.look.z) * 0.4;
      head.rotation.x = -state.look.y * 0.15;

      const blinkPhase = t % 3.4;
      const blinkAmount = blinkPhase < 0.12 ? 1 - Math.abs(blinkPhase / 0.06 - 1) : 0;
      for (const eye of eyes) eye.scale.y = 1 - blinkAmount * 0.9;

      brows[0].rotation.z = -state.worried * 0.4 + state.happy * 0.15;
      brows[1].rotation.z = state.worried * 0.4 - state.happy * 0.15;
      mouth.scale.y = 0.5 + state.happy * 0.6 + state.worried * 0.2;

      body.rotation.x = state.sit * -0.25;
    },
  };
}
