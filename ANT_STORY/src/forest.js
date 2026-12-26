import * as THREE from 'three';
import { softDotTexture } from './sprites.js';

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
  const dot = softDotTexture();

  // Camera sight-lines run along +/-Z (front wide shots, behind shot).
  // Keep a corridor clear there and keep every tree at r >= 5.2 so no
  // trunk/canopy can sit on top of a camera or block the subject.
  const inCorridor = (x, z) => Math.abs(x) < 2.1 && Math.abs(z) > 0.6;

  // Trees (instanced, two-tier pines with per-instance colour variation).
  const count = 110;
  const trunkGeo = new THREE.CylinderGeometry(0.12, 0.22, 3.4, 6);
  const canopyGeo = new THREE.ConeGeometry(1.25, 2.8, 8);
  const canopy2Geo = new THREE.ConeGeometry(0.85, 2.0, 8);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, count);
  const canopies = new THREE.InstancedMesh(canopyGeo, canopyMat, count);
  const canopies2 = new THREE.InstancedMesh(canopy2Geo, canopyMat, count);
  trunks.castShadow = true; // canopy shadows stripe the clearing; trunks + fox only
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const e = new THREE.Euler();
  const v = new THREE.Vector3();
  const scl = new THREE.Vector3();
  const col = new THREE.Color();
  const cA = new THREE.Color(0x2a6b3c), cB = new THREE.Color(0x1b4a2a);
  const tA = new THREE.Color(0x4a3220), tB = new THREE.Color(0x2e1f14);
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0, tries = 0;
    do {
      const a = rnd() * Math.PI * 2;
      const r = 5.2 + rnd() * 7.5;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
    } while (inCorridor(x, z) && ++tries < 24);
    const s = 0.7 + rnd() * 0.9;
    e.set((rnd() - 0.5) * 0.06, rnd() * Math.PI * 2, (rnd() - 0.5) * 0.06);
    q.setFromEuler(e);
    scl.set(s, s, s);
    v.set(x, 1.7 * s, z); m.compose(v, q, scl); trunks.setMatrixAt(i, m);
    v.set(x, 4.1 * s, z); m.compose(v, q, scl); canopies.setMatrixAt(i, m);
    v.set(x, 5.5 * s, z); m.compose(v, q, scl); canopies2.setMatrixAt(i, m);
    col.copy(cA).lerp(cB, rnd());
    canopies.setColorAt(i, col); canopies2.setColorAt(i, col);
    col.copy(tA).lerp(tB, rnd());
    trunks.setColorAt(i, col);
  }
  for (const im of [trunks, canopies, canopies2]) {
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
  }
  scene.add(trunks, canopies, canopies2);

  // Ground (large enough that its edge is lost in fog) + a lighter
  // clearing disc under the subject so it pops from the forest floor.
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(60, 48),
    new THREE.MeshStandardMaterial({ color: 0x1c3626, roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const clearing = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 40),
    new THREE.MeshStandardMaterial({ color: 0x2a4a32, roughness: 1 }) // close to outer ground: no hard disc edge
  );
  clearing.rotation.x = -Math.PI / 2;
  clearing.position.y = 0.015;
  clearing.receiveShadow = true;
  scene.add(clearing);

  // Grass clusters.
  const grassCount = 260;
  const grassGeo = new THREE.ConeGeometry(0.05, 0.28, 4);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x2a6138, roughness: 1 });
  const grass = new THREE.InstancedMesh(grassGeo, grassMat, grassCount);
  for (let i = 0; i < grassCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.2 + rnd() * 9;
    v.set(Math.cos(a) * r, 0.14, Math.sin(a) * r);
    scl.set(1, 1 + rnd(), 1);
    m.compose(v, q.identity(), scl);
    grass.setMatrixAt(i, m);
  }
  scene.add(grass);

  // Rocks + mushrooms.
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x4a525e, roughness: 0.9 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xa03a3a, roughness: 0.7 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 0.8 });
  for (let i = 0; i < 14; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2.2 + rnd() * 6;
    let x = Math.cos(a) * r;
    let z = Math.sin(a) * r;
    if (Math.abs(x) < 1.6 && z > 0.5) x += Math.sign(x || 1) * 1.8; // keep close-up corners clear
    if (i % 2 === 0) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + rnd() * 0.25, 0), rockMat);
      rock.position.set(x, 0.1, z);
      rock.rotation.set(rnd(), rnd(), rnd());
      rock.castShadow = rock.receiveShadow = true;
      scene.add(rock);
    } else {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.18, 6), stemMat);
      stem.position.set(x, 0.09, z);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), capMat);
      cap.position.set(x, 0.2, z);
      cap.scale.y = 0.5;
      stem.castShadow = cap.castShadow = true;
      scene.add(stem, cap);
    }
  }

  // Stars (soft round points, unfogged).
  const starCount = 380;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = rnd() * Math.PI * 2;
    const y = 4 + rnd() * 16;
    const r = 20 + rnd() * 8;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = y;
    starPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xcfe0ff, size: 0.09, map: dot, transparent: true, opacity: 0.9,
    depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
  }));
  scene.add(stars);

  // Moon + soft halo (unfogged so it does not grey into the background).
  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(1.3, 20, 14),
    new THREE.MeshBasicMaterial({ color: 0xe9efff, fog: false })
  );
  moon.position.set(-6, 7.5, -13);
  scene.add(moon);
  const moonHalo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: dot, color: 0xaac4ff, transparent: true, opacity: 0.4,
    depthWrite: false, fog: false, blending: THREE.AdditiveBlending,
  }));
  moonHalo.position.copy(moon.position);
  moonHalo.scale.set(6, 6, 1);
  scene.add(moonHalo);

  // Fog particles (soft round puffs, deterministic drift from base positions).
  const fogCount = 120;
  const fogBase = new Float32Array(fogCount * 3);
  const fogPos = new Float32Array(fogCount * 3);
  for (let i = 0; i < fogCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 2 + rnd() * 9;
    fogBase[i * 3] = Math.cos(a) * r;
    fogBase[i * 3 + 1] = 0.25 + rnd() * 1.4;
    fogBase[i * 3 + 2] = Math.sin(a) * r;
  }
  const fogGeo = new THREE.BufferGeometry();
  fogGeo.setAttribute('position', new THREE.BufferAttribute(fogPos, 3));
  const fog = new THREE.Points(fogGeo, new THREE.PointsMaterial({
    color: 0x9db4de, size: 0.3, map: dot, transparent: true, opacity: 0.05, depthWrite: false,
  }));
  scene.add(fog);

  // Firefly swarm for the finale.
  const swarmCount = 240;
  const swarmPos = new Float32Array(swarmCount * 3);
  for (let i = 0; i < swarmCount; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 1.5 + rnd() * 8;
    swarmPos[i * 3] = Math.cos(a) * r;
    swarmPos[i * 3 + 1] = 0.5 + rnd() * 4.5;
    swarmPos[i * 3 + 2] = Math.sin(a) * r;
  }
  const swarmGeo = new THREE.BufferGeometry();
  swarmGeo.setAttribute('position', new THREE.BufferAttribute(swarmPos, 3));
  const swarmMat = new THREE.PointsMaterial({
    color: 0xffcc55, size: 0.09, map: dot, transparent: true, opacity: 0,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const swarm = new THREE.Points(swarmGeo, swarmMat);
  scene.add(swarm);

  // Rain streaks (activated by setStorm). Deterministic positions via mulberry32.
  const rainCount = 360;
  const rainBase = new Float32Array(rainCount * 3);
  const rainPos = new Float32Array(rainCount * 3);
  const rainSpeed = new Float32Array(rainCount);
  for (let i = 0; i < rainCount; i++) {
    rainBase[i * 3] = (rnd() - 0.5) * 14;
    rainBase[i * 3 + 1] = 1.5 + rnd() * 6;
    rainBase[i * 3 + 2] = (rnd() - 0.5) * 14;
    rainSpeed[i] = 1.2 + rnd() * 1.6;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0xb8c8e8, size: 0.05, map: softDotTexture(), transparent: true,
    opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const rain = new THREE.Points(rainGeo, rainMat);
  scene.add(rain);

  // Flood plane: rises with setFlood(level). Blue, slightly emissive so it
  // reads as rising water against the dark ground.
  const flood = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({
      color: 0x16405e, roughness: 0.35, metalness: 0.1,
      emissive: 0x123a5c, emissiveIntensity: 0.9, transparent: true, opacity: 0,
    })
  );
  flood.rotation.x = -Math.PI / 2;
  flood.position.set(0, -0.06, 0);
  flood.receiveShadow = true;
  scene.add(flood);

  return {
    update(t) {
      for (let i = 0; i < fogCount; i++) {
        fogPos[i * 3] = fogBase[i * 3] + Math.sin(t * 0.2 + i) * 0.7;
        fogPos[i * 3 + 1] = fogBase[i * 3 + 1] + Math.sin(t * 0.13 + i * 0.7) * 0.15;
        fogPos[i * 3 + 2] = fogBase[i * 3 + 2] + Math.cos(t * 0.17 + i) * 0.7;
      }
      fogGeo.attributes.position.needsUpdate = true;

      // Rain fall (resets each drop once it passes the ground).
      if (rainMat.opacity > 0) {
        for (let i = 0; i < rainCount; i++) {
          rainPos[i * 3 + 1] = rainBase[i * 3 + 1] - (t * rainSpeed[i]) % 7.5;
          if (rainPos[i * 3 + 1] < -0.6) rainPos[i * 3 + 1] += 7.5;
          rainPos[i * 3] = rainBase[i * 3];
          rainPos[i * 3 + 2] = rainBase[i * 3 + 2];
        }
        rainGeo.attributes.position.needsUpdate = true;
      }

      swarm.rotation.y = t * 0.04;
    },
    setSwarm(alpha) {
      swarmMat.opacity = alpha;
    },
    setStorm(alpha) {
      rainMat.opacity = alpha;
    },
    setFlood(level) {
      flood.position.y = -0.06 + level * 0.75;
      flood.material.opacity = level;
    },
  };
}
