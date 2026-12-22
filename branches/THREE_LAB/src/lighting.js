import * as THREE from 'three';

export function setupLights(scene) {
  const ambient = new THREE.AmbientLight(0x40557a, 1.0);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0x4a6ea3, 0x1c2a1a, 0.85);
  scene.add(hemi);

  // Key moonlight from the camera side / front-top-left so faces read.
  // (Previously from behind-top, so every front shot was muddy brown-black.)
  const moon = new THREE.DirectionalLight(0xbdd2ff, 2.4);
  moon.position.set(-5, 9, 7);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera;
  // Wide bounds: a tight +-8 box drew a visible straight shadow-edge
  // line across the clearing in wide/behind shots.
  sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 40;
  moon.shadow.bias = -0.0006;
  moon.shadow.normalBias = 0.02;
  scene.add(moon);
  scene.add(moon.target);

  // Gentle warm fill from front-right, and a cool rim from behind.
  const fill = new THREE.DirectionalLight(0xffd9a8, 0.55);
  fill.position.set(5, 3, 8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0x8fb4ff, 0.7);
  rim.position.set(3, 6, -7);
  scene.add(rim);

  const warm = new THREE.PointLight(0xffcc66, 0.0, 7, 2);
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
