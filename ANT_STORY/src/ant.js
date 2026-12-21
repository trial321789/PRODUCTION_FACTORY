import * as THREE from 'three';

// Tiny ant: three body segments, six legs, antennae, carryable crumb.
export function createAnt(scene) {
  const g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0x4a1f18, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x24100c, roughness: 0.5 });
  const crumbMat = new THREE.MeshStandardMaterial({ color: 0xe8c56a, roughness: 0.8 });

  const abdomen = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), shell);
  abdomen.scale.set(1, 0.9, 1.3);
  abdomen.position.set(0, 0.22, -0.28);
  g.add(abdomen);

  const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), shell);
  thorax.position.set(0, 0.22, 0.02);
  g.add(thorax);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), shell);
  head.position.set(0, 0.24, 0.22);
  g.add(head);

  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), dark);
    eye.position.set(s * 0.08, 0.28, 0.32);
    g.add(eye);
  }

  const antennae = [];
  for (const s of [-1, 1]) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 5), dark);
    a.position.set(s * 0.06, 0.4, 0.33);
    a.rotation.z = s * 0.4;
    a.rotation.x = -0.3;
    g.add(a);
    antennae.push(a);
  }

  const legs = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.1, 0.2, 0.08 - i * 0.12);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.18, 5), dark);
      leg.position.set(side * 0.05, -0.08, 0);
      leg.rotation.z = side * 0.9;
      pivot.add(leg);
      g.add(pivot);
      legs.push(pivot);
    }
  }

  const crumb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.12), crumbMat);
  crumb.position.set(0, 0.52, 0.2);
  crumb.visible = false;
  g.add(crumb);

  scene.add(g);

  const state = {
    walk: 0, scared: 0, carry: 0, happy: 0, hidden: 0,
    look: new THREE.Vector3(0, 0.2, 1),
  };

  return {
    group: g,
    set(params) {
      if (params.look) state.look.fromArray(params.look);
      for (const k of ['walk', 'scared', 'carry', 'happy', 'hidden']) {
        if (params[k] !== undefined) state[k] = params[k];
      }
    },
    update(t) {
      const phase = t * 12 * Math.max(state.walk, 0.25);
      legs.forEach((leg, i) => {
        leg.rotation.x = Math.sin(phase + i * 1.2) * 0.5 * Math.max(state.walk, 0.15);
      });
      g.position.y = Math.abs(Math.sin(phase)) * 0.02 * state.walk;

      antennae.forEach((a, i) => {
        a.rotation.x = -0.3 + Math.sin(t * 6 + i) * 0.15 + state.scared * 0.3;
      });

      g.rotation.y = Math.atan2(state.look.x, state.look.z) * 0.45;
      g.rotation.z = state.scared * Math.sin(t * 30) * 0.06;
      g.visible = state.hidden < 0.5;
      crumb.visible = state.carry > 0.5;
    },
  };
}
