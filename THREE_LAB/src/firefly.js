import * as THREE from 'three';

export function createFirefly(scene) {
  const group = new THREE.Group();

  const glowMat = new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xffcc33, emissiveIntensity: 2.0 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), glowMat);
  group.add(body);

  const light = new THREE.PointLight(0xffcc55, 1.5, 6);
  group.add(light);

  const wingMat = new THREE.MeshBasicMaterial({ color: 0xfff3c0, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
  const wingGeo = new THREE.PlaneGeometry(0.14, 0.07);
  const wingL = new THREE.Mesh(wingGeo, wingMat);
  wingL.position.set(-0.08, 0.03, 0);
  const wingR = new THREE.Mesh(wingGeo, wingMat);
  wingR.position.set(0.08, 0.03, 0);
  group.add(wingL, wingR);

  const trailCount = 36;
  const trailPos = new Float32Array(trailCount * 3);
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const trailMat = new THREE.PointsMaterial({ color: 0xffcc55, size: 0.035, transparent: true, opacity: 0.7 });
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

      light.intensity = 1.6 * state.glow;
      glowMat.emissiveIntensity = 0.4 + 2.2 * state.glow;

      const flap = Math.sin(t * 42) * 0.7;
      wingL.rotation.z = flap;
      wingR.rotation.z = -flap;

      if (state.visible && state.pathFn) {
        for (let i = 0; i < trailCount; i++) {
          const past = Math.max(0, t - i * 0.045);
          const p = state.pathFn(past);
          trailPos[i * 3] = p.x;
          trailPos[i * 3 + 1] = p.y;
          trailPos[i * 3 + 2] = p.z;
        }
        trailGeo.attributes.position.needsUpdate = true;
        trailMat.opacity = 0.7 * state.glow;
      }
    },
  };
}
