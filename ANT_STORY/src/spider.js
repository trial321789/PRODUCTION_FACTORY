import * as THREE from 'three';

// Menacing spider predator: eight legs, hanging thread, and glowing red eyes
// that read in the dark. Lunge = a quick forward dash then settle.
export function createSpider(scene) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0x2e1c26, roughness: 0.45 });

  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), mat);
  abdomen.position.set(0, 0.42, -0.16);
  abdomen.scale.set(1, 0.85, 1.25);
  g.add(abdomen);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), mat);
  head.position.set(0, 0.38, 0.2);
  g.add(head);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff3322 });
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), eyeMat);
    eye.position.set(s * 0.06, 0.44, 0.31);
    g.add(eye);
    // Red glow behind each eye so the predator reads in total darkness.
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      color: 0xff2211, transparent: true, opacity: 0.55,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    }));
    glow.position.set(s * 0.06, 0.44, 0.27);
    glow.scale.set(0.16, 0.16, 1);
    g.add(glow);
  }

  const legs = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.16, 0.36, 0.12 - i * 0.12);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.008, 0.5, 5), mat);
      leg.position.set(side * 0.13, -0.16, 0);
      leg.rotation.z = side * 1.15;
      pivot.add(leg);
      g.add(pivot);
      legs.push(pivot);
    }
  }

  const thread = new THREE.Mesh(
    new THREE.CylinderGeometry(0.004, 0.004, 4, 3),
    new THREE.MeshBasicMaterial({ color: 0x9aa3b5, transparent: true, opacity: 0.5 })
  );
  thread.position.set(0, 2.2, 0);
  g.add(thread);

  g.position.set(0, 0, -2);
  scene.add(g);

  const state = { visible: 0, pos: new THREE.Vector3(0, 0, -2), lunge: 0, lungePhase: 0 };
  const target = new THREE.Vector3();

  return {
    group: g,
    set(params) {
      if (params.pos) target.fromArray(params.pos);
      if (params.visible !== undefined) state.visible = params.visible;
      if (params.lunge !== undefined) {
        state.lunge = params.lunge;
        if (params.lunge > 0.5) state.lungePhase = 0; // trigger a lunge dash
      }
    },
    update(t) {
      if (state.lunge > 0.5) {
        // Quick forward dash (lunge) then settle back.
        state.lungePhase = Math.min(1, state.lungePhase + 0.14);
        const lungeZ = Math.sin(state.lungePhase * Math.PI) * 1.5;
        g.position.lerp(target, 0.3);
        g.position.z += lungeZ;
      } else {
        g.position.lerp(target, 0.18);
        state.lungePhase = 0;
      }
      g.visible = state.visible > 0.5;
      g.position.y = Math.abs(Math.sin(t * 3)) * 0.03 + state.lunge * 0.04;
      legs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(t * (4 + state.lunge * 10) + i * 0.8) * (0.12 + state.lunge * 0.5);
      });
      thread.visible = g.position.y > -0.5;
    },
  };
}
