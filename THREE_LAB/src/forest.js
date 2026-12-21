import * as THREE from 'three';

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createForest(scene) {
  const rnd = mulberry32(42);

  // Trees (instanced).
  const count = 90;
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.2, 3.2, 6);
  const canopyGeo = new THREE.ConeGeometry(1.15, 2.6, 7);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x2b1d16, roughness: 0.9 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x14351f, roughness: 0.9 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const scl = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2.6 + rnd() * 9;
    const s = 0.7 + rnd() * 0.9;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    v.set(x, 1.6 * s, z);
    scl.set(s, s, s);
    q.identity();
    m.compose(v, q, scl);
    trunks.setMatrixAt(i, m);
    v.set(x, 4.0 * s, z);
    m.compose(v, q, scl);
    canopies.setMatrixAt(i, m);
  }
  scene.add(trunks, canopies);

  // Ground.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(30, 40),
    new THREE.MeshStandardMaterial({ color: 0x0e2417, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  scene.add(ground);

  // Grass clusters.
  const grassCount = 260;
  const grassGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x1d4a2c, roughness: 1 });
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  for (let i = 0; i < grassCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.5 + rnd() * 8;
    v.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
    scl.set(1, 1 + rnd(), 1);
    m.compose(v, q.identity(), scl);
    grass.setMatrixAt(i, m);
  }
  scene.add(grass);

  // Rocks + mushrooms.
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x3a4048, roughness: 0.9 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x8a2f2f, roughness: 0.7 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 0.8 });
  for (let i = 0; i < 14; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2 + rnd() * 6;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (i % 2 === 0) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + rnd() * 0.25, 0), rockMat);
      rock.position.set(x, 0.12, z);
      rock.rotation.set(rnd(), rnd(), rnd());
      scene.add(rock);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 6), stemMat);
      stem.position.set(x, 0.09, z);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), capMat);
      cap.position.set(x, 0.2, z);
      cap.scale.y = 0.5;
      scene.add(stem, cap);
    }
  }

  // Stars.
  const starCount = 420;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = rnd() * Math.PI * 2;
    const y = 3 + rnd() * 14;
    const r = 16 + rnd() * 8;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = y;
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xcfd8ff, size: 0.08, transparent: true, opacity: 0.8 }));
  scene.add(stars);

  // Moon.
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xdfe6ff }));
  moon.position.set(-9, 12, -14);
  scene.add(moon);

  // Fog particles (deterministic drift from base positions).
  const fogCount = 140;
  const fogBase = new Float32Array(fogCount * 3);
  const fogPos = new Float32Array(fogCount * 3);
  for (let i = 0; i < fogCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2 + rnd() * 9;
    fogBase[i * 3] = Math.cos(a) * r;
    fogBase[i * 3 + 1] = 0.2 + rnd() * 1.2;
    fogBase[i * 3 + 2] = Math.sin(a) * r;
  }
  const fogGeo = new THREE.BufferGeometry();
  fogGeo.setAttribute('position', new THREE.BufferAttribute(fogPos, 3));
  const fog = new THREE.Points(fogGeo, new THREE.PointsMaterial({ color: 0x8fa8d8, size: 0.12, transparent: true, opacity: 0.28 }));
  scene.add(fog);

  // Firefly swarm for the finale.
  const swarmCount = 240;
  const swarmPos = new Float32Array(swarmCount * 3);
  for (let i = 0; i < swarmCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.5 + rnd() * 9;
    swarmPos[i * 3] = Math.cos(a) * r;
    swarmPos[i * 3 + 1] = 0.4 + rnd() * 4.5;
    swarmPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const swarmGeo = new THREE.BufferGeometry();
  swarmGeo.setAttribute('position', new THREE.BufferAttribute(swarmPos, 3));
  const swarmMat = new THREE.PointsMaterial({ color: 0xffcc55, size: 0.06, transparent: true, opacity: 0 });
  const swarm = new THREE.Points(swarmGeo, swarmMat);
  scene.add(swarm);

  return {
    update(t) {
      for (let i = 0; i < fogCount; i++) {
        fogPos[i * 3] = fogBase[i * 3] + Math.sin(t * 0.2 + i) * 0.7;
        fogPos[i * 3 + 1] = fogBase[i * 3 + 1] + Math.sin(t * 0.13 + i * 0.7) * 0.15;
        fogPos[i * 3 + 2] = fogBase[i * 3 + 2] + Math.cos(t * 0.17 + i) * 0.7;
      }
      fogGeo.attributes.position.needsUpdate = true;
      swarm.rotation.y = t * 0.04;
    },
    setSwarm(alpha) {
      swarmMat.opacity = alpha;
    },
  };
}
