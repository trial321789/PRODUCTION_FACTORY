import * as THREE from 'three';

// Mood palettes. Each mood drives ALL lights plus the scene background/fog so
// the color grade reads clearly. Horror moods stay dark but keep the ant and
// spider silhouettes readable (the previous versions were near-blackout).
const MOODS = {
  peaceful: {
    bg: 0x3a4228,
    ambient: 0xb8a878, ambientI: 1.8,
    hemiSky: 0xe8d090, hemiGround: 0x5a4428, hemiI: 1.4,
    moon: 0xffe7b4, moonI: 3.2,
    fill: 0xffd9a8, fillI: 1.2,
    rim: 0xa8c8ff, rimI: 0.6,
    warm: 0xffd97a, warmI: 0.6,
  },
  storm: {
    bg: 0x2a3648,
    ambient: 0x8292a4, ambientI: 1.7,
    hemiSky: 0x9aacbe, hemiGround: 0x34445a, hemiI: 1.2,
    moon: 0xd0dae8, moonI: 2.2,
    fill: 0x9aacbe, fillI: 0.85,
    rim: 0x8a9ac0, rimI: 0.7,
    warm: 0xff4444, warmI: 0.0,
  },
  predator: {
    bg: 0x301c1c,
    ambient: 0x9a5a52, ambientI: 1.6,
    hemiSky: 0x9a5a52, hemiGround: 0x2e1414, hemiI: 1.1,
    moon: 0xe0bfa8, moonI: 1.9,
    fill: 0xac6a54, fillI: 0.8,
    rim: 0x9a4a4a, rimI: 0.7,
    warm: 0xff2211, warmI: 0.2,
  },
  dark: {
    bg: 0x1c1010,
    ambient: 0x6a3a3a, ambientI: 1.4,
    hemiSky: 0x583838, hemiGround: 0x1c1010, hemiI: 0.9,
    moon: 0xc0a088, moonI: 1.4,
    fill: 0x7a4a4a, fillI: 0.6,
    rim: 0x4a2a2a, rimI: 0.5,
    warm: 0xff0000, warmI: 0.15,
  },
};

export function setupLights(scene) {
  const ambient = new THREE.AmbientLight(0x9a8858, 1.15);
  scene.add(ambient);

  const hemi = new THREE.HemisphereLight(0xd8c080, 0x4a3820, 0.85);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(0xffe7b4, 2.0);
  moon.position.set(-5, 9, 7);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  const sc = moon.shadow.camera;
  sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 40;
  moon.shadow.bias = -0.0006;
  moon.shadow.normalBias = 0.02;
  scene.add(moon);
  scene.add(moon.target);

  const fill = new THREE.DirectionalLight(0xffd9a8, 0.9);
  fill.position.set(5, 3, 8);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xa8c8ff, 0.45);
  rim.position.set(3, 6, -7);
  scene.add(rim);

  const warm = new THREE.PointLight(0xffd97a, 0.6, 7, 2);
  warm.position.set(0, 0.8, 0);
  scene.add(warm);

  function apply(mood) {
    const m = MOODS[mood] || MOODS.peaceful;
    ambient.color.set(m.ambient); ambient.intensity = m.ambientI;
    hemi.color.set(m.hemiSky); hemi.groundColor.set(m.hemiGround); hemi.intensity = m.hemiI;
    moon.color.set(m.moon); moon.intensity = m.moonI;
    fill.color.set(m.fill); fill.intensity = m.fillI;
    rim.color.set(m.rim); rim.intensity = m.rimI;
    warm.color.set(m.warm); warm.intensity = m.warmI;
    // Background + fog follow the mood so distance haze matches the grade.
    if (scene.background && scene.background.set) scene.background.set(m.bg);
    if (scene.fog && scene.fog.color) scene.fog.color.set(m.bg);
  }

  return {
    warm,
    update() {},
    setWarm(intensity, pos) {
      warm.intensity = intensity;
      if (pos) warm.position.copy(pos);
    },
    setMoon(intensity) { moon.intensity = intensity; },
    setAmbient(intensity) { ambient.intensity = intensity; },
    setMood(name) { apply(name); },
  };
}
