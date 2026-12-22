import * as THREE from 'three';
import { makePill } from './caption.js';
import { softDotTexture } from '../../shared/sprites.js';

// Four swap-in environments in the reference style (flat colours, primitive
// props, bold pill label). Each builder returns { group, bg, update? }.
// The SAME character file/group is reused across all of them — that is the
// whole consistency trick from the tutorial video.

function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const std = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });

function label(text, y = 1.72) {
  const pill = makePill(text, { bg: '#ffffff', fg: '#141414' });
  pill.position.set(0, y, 0.55); // overlay plane in front of the character, like the reference
  return pill;
}

function groundPlane(color, size = 30) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), std(color, 1));
  m.rotation.x = -Math.PI / 2;
  m.receiveShadow = true;
  return m;
}

function palm(x, z, s, tilt) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 1.9, 8), std(0x9a6b42, 1));
  trunk.position.y = 0.95;
  trunk.rotation.z = tilt;
  trunk.castShadow = true;
  g.add(trunk);
  const top = new THREE.Group();
  top.position.set(Math.sin(tilt) * -1.7, 1.88, 0);
  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.y = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.15, 6), std(0x43a047, 1));
    frond.scale.set(1, 1, 0.3);
    frond.rotation.z = 1.9;
    frond.position.set(0.5, 0.08, 0);
    frond.castShadow = true;
    pivot.add(frond);
    top.add(pivot);
  }
  g.add(top);
  g.position.set(x, 0, z);
  g.scale.setScalar(s);
  return g;
}

export function createEnvironments(scene) {
  const dot = softDotTexture();

  // ---- BEACH ----
  const beach = new THREE.Group();
  beach.add(groundPlane(0xf2d492));
  const sea = new THREE.Mesh(new THREE.BoxGeometry(30, 1.1, 0.4), std(0x29b6f6, 0.7));
  sea.position.set(0, 0.55, -6);
  beach.add(sea);
  beach.add(palm(-1.15, -1.2, 1.0, 0.16));
  beach.add(palm(1.25, -1.5, 0.85, -0.12));
  const ball = new THREE.Group();
  const ballCore = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), std(0xe23b3b, 0.5));
  ball.add(ballCore);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 24), std(0xffffff, 0.5));
  band.rotation.x = Math.PI / 2.4;
  ball.add(band);
  ball.position.set(0.72, 0.22, 0.75);
  ball.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  beach.add(ball);
  const sunBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xffd23f })
  );
  sunBall.position.set(1.5, 2.2, -4);
  beach.add(sunBall);
  beach.add(label('BEACH'));

  // ---- SPACE ----
  const space = new THREE.Group();
  const moonGround = new THREE.Mesh(new THREE.CircleGeometry(9, 36), std(0xb8bcc4, 1));
  moonGround.rotation.x = -Math.PI / 2;
  moonGround.receiveShadow = true;
  space.add(moonGround);
  const rndS = mulberry32(11);
  for (let i = 0; i < 7; i++) {
    const crater = new THREE.Mesh(new THREE.CylinderGeometry(0.2 + rndS() * 0.35, 0.24 + rndS() * 0.35, 0.03, 14), std(0x9aa0a8, 1));
    const a = rndS() * Math.PI * 2;
    const r = 1.2 + rndS() * 3.2;
    crater.position.set(Math.cos(a) * r, 0.015, Math.sin(a) * r - 0.5);
    space.add(crater);
  }
  const starCount = 160;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const a = rndS() * Math.PI * 2;
    const y = rndS() * 7;
    const r = 7 + rndS() * 6;
    starPos[i * 3] = Math.cos(a) * r;
    starPos[i * 3 + 1] = y + 0.5;
    starPos[i * 3 + 2] = Math.sin(a) * r - 2;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xffffff, size: 0.09, map: dot, transparent: true, opacity: 0.9, depthWrite: false, fog: false,
    blending: THREE.AdditiveBlending,
  }));
  space.add(stars);
  const planet = new THREE.Group();
  const planetBall = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), std(0xf2994a, 0.8));
  planet.add(planetBall);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.07, 8, 40), std(0xf2c078, 0.8));
  ring.rotation.set(1.2, 0, 0.3);
  planet.add(ring);
  planet.position.set(1.9, 2.3, -5);
  space.add(planet);
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.1, 6), std(0xd8d8d8, 0.4));
  flagPole.position.set(0.95, 0.55, -0.9);
  space.add(flagPole);
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.36), std(0x14b8a6, 0.8));
  flag.material.side = THREE.DoubleSide;
  flag.position.set(1.26, 0.92, -0.9);
  space.add(flag);
  space.add(label('SPACE'));

  // ---- KITCHEN ----
  const kitchen = new THREE.Group();
  const checkCanvas = document.createElement('canvas');
  checkCanvas.width = checkCanvas.height = 256;
  const cx = checkCanvas.getContext('2d');
  cx.fillStyle = '#f5f5f5'; cx.fillRect(0, 0, 256, 256);
  cx.fillStyle = '#23262b';
  cx.fillRect(0, 0, 128, 128); cx.fillRect(128, 128, 128, 128);
  const checkTex = new THREE.CanvasTexture(checkCanvas);
  checkTex.wrapS = checkTex.wrapT = THREE.RepeatWrapping;
  checkTex.repeat.set(7, 7);
  checkTex.colorSpace = THREE.SRGBColorSpace;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ map: checkTex, roughness: 0.7 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  kitchen.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(20, 5), std(0xd8eef7, 1));
  wall.position.set(0, 2.5, -4.2);
  kitchen.add(wall);
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.92, 0.75), std(0x2f9ec4, 0.8));
  counter.position.set(1.05, 0.46, -1.7);
  counter.castShadow = counter.receiveShadow = true;
  kitchen.add(counter);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.07, 0.9), std(0xf5f5f5, 0.6));
  counterTop.position.set(1.05, 0.96, -1.7);
  kitchen.add(counterTop);
  const fridge = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.95, 0.85), std(0xf2f2f2, 0.5));
  fridge.position.set(1.55, 0.98, -1.8);
  fridge.castShadow = true;
  kitchen.add(fridge);
  const fridgeLine = new THREE.Mesh(new THREE.BoxGeometry(0.97, 0.03, 0.87), std(0x9aa0a8, 0.6));
  fridgeLine.position.set(1.55, 1.35, -1.8);
  kitchen.add(fridgeLine);
  [[-1.7, 0xe23b3b], [-1.35, 0xffd23f], [-1.0, 0x14b8a6]].forEach(([x, c], i) => {
    const dotMesh = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8), std(c, 0.6));
    dotMesh.position.set(x, 2.15 - i * 0.18, -4.05);
    kitchen.add(dotMesh);
  });
  kitchen.add(label('KITCHEN'));

  // ---- RAIN ----
  const rain = new THREE.Group();
  const rainGround = groundPlane(0x46587a, 30);
  rain.add(rainGround);
  const puddle = new THREE.Mesh(
    new THREE.CircleGeometry(0.85, 24),
    new THREE.MeshStandardMaterial({ color: 0x8fb8dd, roughness: 0.15, metalness: 0.2 })
  );
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1.5, 0.8, 1);
  puddle.position.set(0.55, 0.012, 0.9);
  rain.add(puddle);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 2.3, 8), std(0x2a2f38, 0.6));
  lampPole.position.set(-0.95, 1.15, -0.8);
  lampPole.castShadow = true;
  rain.add(lampPole);
  const lampBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 14, 10),
    new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffdf8a, emissiveIntensity: 1.2 })
  );
  lampBall.position.set(-0.95, 2.38, -0.8);
  rain.add(lampBall);
  // Umbrella held over the character spot (red canopy + stick).
  const umbrella = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.32, 10, 1, true), std(0xe23b3b, 0.8));
  canopy.material.side = THREE.DoubleSide;
  canopy.position.y = 0.16;
  umbrella.add(canopy);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.95, 6), std(0x3a3f48, 0.6));
  stick.position.set(0.42, -0.32, 0.1);
  stick.rotation.z = 0.18;
  umbrella.add(stick);
  umbrella.position.set(0.45, 1.82, 0.15);
  umbrella.rotation.z = 0.1;
  rain.add(umbrella);
  // Falling rain streaks (deterministic from t).
  const dropCount = 170;
  const rainPos = new Float32Array(dropCount * 6);
  const rndR = mulberry32(23);
  const drops = [];
  for (let i = 0; i < dropCount; i++) {
    drops.push({ x: -4 + rndR() * 8, y: rndR() * 4, z: -3 + rndR() * 6, s: 2.6 + rndR() * 1.2 });
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainLines = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: 0x9fc4e8, transparent: true, opacity: 0.55 }));
  rain.add(rainLines);
  rain.add(label('RAIN'));
  const rainUpdate = (t) => {
    for (let i = 0; i < dropCount; i++) {
      const d = drops[i];
      const y = 4 - ((d.y + t * d.s) % 4);
      rainPos[i * 6] = d.x;
      rainPos[i * 6 + 1] = y;
      rainPos[i * 6 + 2] = d.z;
      rainPos[i * 6 + 3] = d.x + 0.035;
      rainPos[i * 6 + 4] = y + 0.2;
      rainPos[i * 6 + 5] = d.z;
    }
    rainGeo.attributes.position.needsUpdate = true;
  };

  for (const g of [beach, space, kitchen, rain]) {
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    g.visible = false;
    scene.add(g);
  }

  return {
    beach: { group: beach, bg: new THREE.Color(0x7fd4f2) },
    space: { group: space, bg: new THREE.Color(0x0b1030) },
    kitchen: { group: kitchen, bg: new THREE.Color(0xd8eef7) },
    rain: { group: rain, bg: new THREE.Color(0x16263f), update: rainUpdate },
  };
}
