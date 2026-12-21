import * as THREE from 'three';

export function setupLights(scene) {
  const ambient = new THREE.AmbientLight(0x223355, 0.9);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0x2a3f6b, 0x0a0a12, 0.7);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(0x9db8ff, 1.5);
  moon.position.set(-4, 8, -6);
  scene.add(moon);

  const warm = new THREE.PointLight(0xffcc66, 0.0, 7);
  warm.position.set(0, 0.8, 0);
  scene.add(warm);

  return {
    warm,
    update() {},
    setWarm(intensity, pos) {
      warm.intensity = intensity;
      if (pos) warm.position.copy(pos);
    },
    setMoon(intensity) { moon.intensity = intensity; },
    setAmbient(intensity) { ambient.intensity = intensity; },
  };
}
