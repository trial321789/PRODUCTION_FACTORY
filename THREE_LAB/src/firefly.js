import * as THREE from 'three';
import { softDotTexture } from './sprites.js';

export function createFirefly(scene) {
  const group = new THREE.Group();
  const dot = softDotTexture();

  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffdf7a, emissive: 0xffc933, emissiveIntensity: 2.2, roughness: 0.4,
  });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.048, 12, 10), glowMat);
  group.add(body);

  // Halo sprite so the glow reads at distance (a bare 5cm sphere vanishes).
  const haloMat = new THREE.SpriteMaterial({
    map: dot, color: 0xffc94d, transparent: true, opacity: 0.85,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(0.6, 0.6, 1);
  group.add(halo);

  const light = new THREE.PointLight(0xffcc55, 0.7, 6, 2);
  group.add(light);

  // Wings lie flat (XZ plane) as soft ellipses on pivots, so flapping
  // rotates them around the body axis instead of waving rectangles.
  const wingMat = new THREE.MeshBasicMaterial({
    color: 0xccb98a, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false,
  });
  function makeWing(side) {
    const pivot = new THREE.Group();
    const geo = new THREE.CircleGeometry(0.06, 12);
    geo.rotateX(-Math.PI / 2);
    geo.scale(1.35, 1, 0.6);
    geo.translate(side * 0.075, 0.015, 0);
    const wing = new THREE.Mesh(geo, wingMat);
    pivot.add(wing);
    group.add(pivot);
    return pivot;
  }
  const wingL = makeWing(-1);
  const wingR = makeWing(1);

  const trailCount = 22;
  const trailPos = new Float32Array(trailCount * 3);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const trailMat = new THREE.PointsMaterial({
    color: 0xffc94d, size: 0.06, map: dot, transparent: true, opacity: 0.55,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const trail = new THREE.Points(trailGeo, trailMat);
  scene.add(trail);

  scene.add(group);

  const state = { pos: new THREE.Vector3(0, 0.5, 0), glow: 1, visible: false, pathFn: null };

  return {
    group,
    set(pos, glow, visible = true, pathFn = null) {
      state.pos.copy(pos);
      state.glow = glow;
      state.visible = visible;
      state.pathFn = pathFn;
    },
    update(t) {
      group.visible = state.visible;
      trail.visible = state.visible && state.pathFn !== null;
      group.position.copy(state.pos);

      light.intensity = 0.7 * state.glow;
      glowMat.emissiveIntensity = 0.4 + 1.3 * state.glow;
      haloMat.opacity = 0.55 * state.glow;
      const hs = 0.22 + 0.28 * state.glow;
      halo.scale.set(hs, hs, 1);

      const flap = 0.1 + Math.sin(t * 42) * 0.4;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;

      if (state.visible && state.pathFn) {
        for (let i = 0; i < trailCount; i++) {
          const past = Math.max(0, t - i * 0.07);
          const p = state.pathFn(past);
          trailPos[i * 3] = p.x;
          trailPos[i * 3 + 1] = p.y;
          trailPos[i * 3 + 2] = p.z;
        }
        trailGeo.attributes.position.needsUpdate = true;
        // Fade the trail when hovering (points would pile into a blob/loop);
        // show it when actually travelling (rise/orbit scenes).
        const pNow = state.pathFn(t);
        const pPrev = state.pathFn(Math.max(0, t - 0.07));
        const speed = pNow.distanceTo(pPrev) / 0.07;
        const speedFade = Math.min(1, Math.max(0.08, speed / 0.35));
        trailMat.opacity = 0.55 * state.glow * speedFade;
      }
    },
  };
}
