import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { softDotTexture } from './sprites.js';

// ---------------------------------------------------------------------------
// Full miniature city on a 7.6 x 10 diorama base (top y=0).
// Hero corner (shop + counter at x-1.15, sidewalk z0.28, road z1.2, tip-bin,
// peek tree) keeps the exact prototype coordinates so close-up staging from
// the prototype still works. Roads cross at (2.0, 1.2). Park with a ring
// road fills the back-left block. Everything seeded/deterministic.
// Timeline-driven actors live here: giant shadow blob, two tipping bins,
// landing dust, ring-road car, bicycle, building vibration + lamp shake.
// ---------------------------------------------------------------------------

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

export function createCity(scene) {
  const rnd = mulberry32(7);
  const dot = softDotTexture();
  const root = new THREE.Group();
  scene.add(root);

  const add = (mesh, x = 0, y = 0, z = 0, parent = root) => {
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  };
  const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);

  const vibratables = []; // {obj, x, z, i}
  const lamps = [];
  const lots = []; // generic building lots, in creation order (for GLB swaps)

  // Diorama base: wooden sides, grass top.
  const baseSide = std(0xa9805a, 0.95);
  const baseTop = std(0x74bd4a, 1);
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.4, 10),
    [baseSide, baseSide, baseTop, baseSide, baseSide, baseSide]
  );
  base.position.y = -0.2;
  base.receiveShadow = true;
  root.add(base);

  // Roads: horizontal (top 0.026) + vertical (top 0.025, avoids z-fighting).
  const roadMat = std(0x50565f, 0.95);
  const roadH = add(box(7.6, 0.026, 1.3, roadMat), 0, 0.013, 1.2);
  roadH.receiveShadow = true;
  const roadV = add(box(1.2, 0.025, 10, roadMat), 2.0, 0.0125, 0);
  roadV.receiveShadow = true;
  const dashMat = std(0xf5f2e8, 0.9);
  for (let x = -3.4; x <= 3.4; x += 0.85) add(box(0.38, 0.006, 0.07, dashMat), x, 0.029, 1.2);
  for (let z = -4.6; z <= 4.6; z += 0.85) {
    if (Math.abs(z - 1.2) < 0.85) continue;
    add(box(0.07, 0.006, 0.38, dashMat), 2.0, 0.028, z);
  }

  // Sidewalks.
  const walkMat = std(0xd6d0c2, 0.95);
  const walkH = add(box(7.6, 0.035, 0.55, walkMat), 0, 0.0175, 0.28);
  walkH.receiveShadow = true;
  add(box(7.6, 0.035, 0.5, walkMat), 0, 0.0175, 2.12);
  add(box(0.34, 0.035, 3.4, walkMat), 1.32, 0.0175, -3.2);
  add(box(0.34, 0.035, 3.2, walkMat), 1.32, 0.0175, 3.5);
  add(box(0.34, 0.035, 10, walkMat), 2.68, 0.0175, 0);

  // Park lawn (back-left) + ring road + fountain.
  const park = add(box(3.1, 0.03, 2.3, std(0x8fd45e, 1)), -2.2, 0.015, -3.4);
  park.receiveShadow = true;
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.18, 40), roadMat);
  ring.rotation.x = -Math.PI / 2;
  ring.scale.set(1.4, 0.98, 1);
  ring.position.set(-2.2, 0.032, -3.4);
  ring.receiveShadow = true;
  root.add(ring);
  {
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.18, 18), std(0xd8d3c8, 0.85));
    basin.position.set(-2.2, 0.09, -3.4);
    basin.castShadow = basin.receiveShadow = true;
    root.add(basin);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.4, 18), new THREE.MeshStandardMaterial({ color: 0x7fd4f2, roughness: 0.25 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set(-2.2, 0.19, -3.4);
    root.add(water);
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 0.42, 10), std(0xd8d3c8, 0.85));
    spire.position.set(-2.2, 0.32, -3.4);
    root.add(spire);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), std(0x7fd4f2, 0.4));
    orb.position.set(-2.2, 0.56, -3.4);
    root.add(orb);
  }

  // ---------- Buildings ----------
  const winMatsList = [];
  const _qm = new THREE.Matrix4();
  const _q = new THREE.Quaternion();
  const _e = new THREE.Euler();
  const _s = new THREE.Vector3(1, 1, 1);
  const FACE_ROT = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };
  function winMatrix(x, y, z, rotY) {
    _e.set(0, rotY, 0);
    _q.setFromEuler(_e);
    return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), _q.clone(), _s.clone());
  }
  function addWindowsFace(cx, cz, planeOff, y0, cols, rows, dx, dy, face) {
    const rotY = FACE_ROT[face];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const along = (c - (cols - 1) / 2) * dx;
        const y = y0 + r * dy;
        let x, z;
        if (face === '+z') { x = cx + along; z = planeOff; }
        else if (face === '-z') { x = cx - along; z = planeOff; }
        else if (face === '+x') { x = planeOff; z = cz - along; }
        else { x = planeOff; z = cz + along; }
        _qm.copy(winMatrix(x, y, z, rotY));
        winMatsList.push(_qm.clone());
      }
    }
  }

  function pitchRoof(w, d, color) {
    const geo = new THREE.CylinderGeometry(0.74, 0.74, 1, 3);
    geo.rotateZ(Math.PI / 2);
    const roof = new THREE.Mesh(geo, std(color, 0.9));
    roof.scale.set(w + 0.18, 0.62, d * 0.82);
    roof.castShadow = true;
    return roof;
  }

  function building({ x, z, w, d, h, color, roof = 'flat', roofColor = 0x8a6b4a, faces = ['+z'], cols = 3, rows = 3 }) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(color, 0.92));
    body.position.y = h / 2;
    body.castShadow = body.receiveShadow = true;
    g.add(body);
    if (roof === 'pitch') {
      const r = pitchRoof(w, d, roofColor);
      r.position.y = h + 0.22;
      g.add(r);
    } else {
      const par = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, 0.08, d + 0.09), std(roofColor, 0.92));
      par.position.y = h + 0.04;
      par.castShadow = true;
      g.add(par);
    }
    g.position.set(x, 0, z);
    root.add(g);
    vibratables.push({ obj: g, x, z, i: vibratables.length });
    lots.push({ group: g, x, z, w, d, h });
    for (const f of faces) {
      const off = (f === '+z' ? z + d / 2 + 0.008 : f === '-z' ? z - d / 2 - 0.008 : f === '+x' ? x + w / 2 + 0.008 : x - w / 2 - 0.008);
      const plane = (f === '+z' || f === '-z') ? off : off;
      addWindowsFace(x, z, plane, 0.42, cols, rows, (w / Math.max(cols, 1)) * 0.72, (h - 0.7) / Math.max(rows - 1, 1) || 0.3, f);
      // fix along-axis for side faces uses cz param correctly via addWindowsFace signature
    }
    return g;
  }

  // Generic city blocks (seeded variety, hand-placed lots).
  building({ x: -0.5, z: -4.2, w: 1.6, d: 1.2, h: 2.6, color: 0xf6c8a8, roofColor: 0xb0563a, faces: ['+z'], cols: 3, rows: 5 });
  building({ x: 0.35, z: -3.3, w: 1.3, d: 1.1, h: 1.7, color: 0xa8d8c8, roofColor: 0x3f8a63, faces: ['+x', '+z'], cols: 3, rows: 3 });
  building({ x: 3.15, z: -3.6, w: 1.2, d: 1.2, h: 2.0, color: 0x9fc4ec, roofColor: 0x5a7bb8, faces: ['-x', '+z'], cols: 3, rows: 4 });
  building({ x: 3.15, z: -2.5, w: 1.2, d: 1.0, h: 1.6, color: 0xd8b8e8, roofColor: 0x8a6bb8, faces: ['-x'], cols: 2, rows: 3 });
  building({ x: -3.0, z: -4.35, w: 1.3, d: 1.0, h: 1.9, color: 0x9fb4d8, roofColor: 0x5a6b9a, faces: ['+z', '+x'], cols: 3, rows: 4 });
  building({ x: -3.3, z: -0.55, w: 0.9, d: 0.9, h: 1.0, color: 0xf6d8a8, roof: 'pitch', roofColor: 0xb0563a, faces: ['+x', '+z'], cols: 2, rows: 2 });
  building({ x: -0.25, z: -1.45, w: 0.8, d: 0.9, h: 1.35, color: 0xb8e0f6, roofColor: 0x5a7bb8, faces: ['+z'], cols: 2, rows: 3 });
  building({ x: 3.15, z: -1.25, w: 1.1, d: 1.0, h: 0.95, color: 0xf6b8c8, roof: 'pitch', roofColor: 0xb0563a, faces: ['-x'], cols: 2, rows: 2 });
  building({ x: 3.15, z: 0.25, w: 1.2, d: 1.1, h: 1.3, color: 0xf6d0a8, roofColor: 0xb0563a, faces: ['-x', '+z'], cols: 2, rows: 2 });
  building({ x: 3.15, z: 3.15, w: 1.2, d: 1.1, h: 0.95, color: 0xb8e6c8, roof: 'pitch', roofColor: 0x3f8a63, faces: ['-z'], cols: 2, rows: 2 });
  building({ x: -3.25, z: 3.0, w: 1.1, d: 1.0, h: 0.9, color: 0xa8c8ec, roofColor: 0x5a7bb8, faces: ['-z', '+x'], cols: 2, rows: 2 });
  building({ x: -2.55, z: -1.4, w: 1.1, d: 1.0, h: 1.5, color: 0xb8e6c8, roofColor: 0x3f8a63, faces: ['+z', '+x'], cols: 3, rows: 3 });
  building({ x: 0.65, z: -1.5, w: 1.3, d: 1.1, h: 2.3, color: 0xa8c8ec, roofColor: 0x5a7bb8, faces: ['+z', '+x'], cols: 4, rows: 5 });

  // Pink house door (west face toward the vertical road).
  add(box(0.03, 0.44, 0.24, std(0x8a5a3a, 0.9)), 3.15 - 0.56, 0.22, -1.0);

  // Hero shop (prototype corner, kept at the same coordinates).
  {
    const x = -1.15, z = -1.35, w = 1.5, h = 1.15, d = 1.0;
    const shop = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), std(0xf6e3c5, 0.92));
    body.position.y = h / 2;
    body.castShadow = body.receiveShadow = true;
    shop.add(body);
    vibratables.push({ obj: shop, x, z, i: vibratables.length });
    const par = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, 0.08, d + 0.09), std(0xff8c66, 0.92));
    par.position.y = h + 0.04;
    par.castShadow = true;
    shop.add(par);
    shop.position.set(x, 0, z);
    root.add(shop);
    const glass = add(box(1.15, 0.5, 0.03, new THREE.MeshStandardMaterial({ color: 0x9fd8ef, roughness: 0.2, metalness: 0.1, emissive: 0x3a6a8a, emissiveIntensity: 0.35 })), x, 0.38, z + d / 2 + 0.01);
    glass.castShadow = false;
    const sign = add(box(1.25, 0.2, 0.05, std(0xffc94d, 0.8)), x, 0.95, z + d / 2 + 0.03);
    sign.castShadow = true;
    const awning = add(box(1.65, 0.035, 0.52, std(0xff7a66, 0.85)), x, 0.72, z + d / 2 + 0.24);
    awning.rotation.x = -0.38;
    awning.castShadow = true;
    addWindowsFace(x, z, z + d / 2 + 0.008, 0.84, 4, 1, 0.32, 0.2, '+z');

    const counter = add(box(1.1, 0.3, 0.35, std(0xb07a4e, 0.9)), x, 0.15, -0.5);
    counter.castShadow = counter.receiveShadow = true;
    add(box(1.2, 0.04, 0.45, std(0xe8d3ae, 0.9)), x, 0.32, -0.5);
    const fruitColors = [0xff8c42, 0xe23b3b, 0x7ec850, 0xffd23f];
    for (let ci = 0; ci < 2; ci++) {
      const cx = x - 0.78 + (ci === 0 ? 0 : 1.56);
      add(box(0.34, 0.14, 0.3, std(0x9a6b42, 0.95)), cx, 0.07, -0.42);
      for (let i = 0; i < 5; i++) {
        const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), std(fruitColors[(ci * 5 + i) % 4], 0.6));
        f.position.set(cx - 0.1 + (i % 3) * 0.1, 0.16 + Math.floor(i / 3) * 0.06, -0.42 + (i % 2) * 0.08 - 0.04);
        f.castShadow = true;
        root.add(f);
      }
    }
  }

  // Instanced windows (all faces, one draw call).
  {
    const winGeo = new THREE.PlaneGeometry(0.13, 0.17);
    const winInst = new THREE.InstancedMesh(
      winGeo,
      new THREE.MeshStandardMaterial({ color: 0xbfe6ff, roughness: 0.25, metalness: 0.1, emissive: 0x5a7a99, emissiveIntensity: 0.3 }),
      winMatsList.length
    );
    winMatsList.forEach((m2, i) => winInst.setMatrixAt(i, m2));
    root.add(winInst);
  }

  // Toy trees.
  const trunkMat = std(0x8a5a3a, 0.95);
  const leafMats = [std(0x4caf50, 1), std(0x66bb6a, 1), std(0x43a047, 1)];
  function tree(x, z, s) {
    const g = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.052, 0.38, 8), trunkMat);
    trunk.position.y = 0.19;
    trunk.castShadow = true;
    g.add(trunk);
    const blobs = [[0, 0.62, 0, 0.3], [0.2, 0.5, 0.08, 0.21], [-0.19, 0.52, -0.06, 0.22], [0.02, 0.82, -0.03, 0.22]];
    blobs.forEach(([bx, by, bz, br], i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(br, 14, 10), leafMats[i % 3]);
      b.position.set(bx, by, bz);
      b.castShadow = true;
      g.add(b);
    });
    g.scale.setScalar(s);
    g.position.set(x, 0, z);
    root.add(g);
    return g;
  }
  tree(-2.15, 0.02, 1.3);   // peek tree (hero corner)
  tree(-3.35, -2.75, 1.1); tree(-1.05, -2.8, 1.0); tree(-3.3, -4.2, 1.2); tree(-1.05, -4.25, 1.1);
  tree(-3.4, 0.62, 0.9); tree(2.85, -0.75, 0.95); tree(0.55, -0.72, 0.8); tree(-1.95, -0.8, 0.85);
  tree(-3.35, 2.7, 1.1); tree(2.95, 2.35, 1.0); tree(-2.95, 2.45, 0.85); tree(-3.5, -1.9, 0.9);
  tree(3.45, -2.2, 0.9); tree(1.15, -4.5, 1.0);

  // Street lamps (shake registry).
  function lamp(x, z, rotY = 0) {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.03, 0.8, 8), std(0x3a4048, 0.6));
    pole.position.y = 0.4;
    pole.castShadow = true;
    g.add(pole);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), std(0x3a4048, 0.6));
    arm.rotation.x = Math.PI / 2;
    arm.position.set(0, 0.78, 0.16);
    g.add(arm);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xfff3c0, emissive: 0xffdf8a, emissiveIntensity: 0.35, roughness: 0.4 })
    );
    bulb.position.set(0, 0.74, 0.32);
    g.add(bulb);
    g.position.set(x, 0.035, z);
    g.rotation.y = rotY;
    root.add(g);
    lamps.push(g);
    return g;
  }
  lamp(2.3, 0.48, Math.PI); lamp(-2.7, -0.3); lamp(1.45, -0.25, Math.PI);
  lamp(2.68, -1.6, -Math.PI / 2); lamp(2.68, 2.9, -Math.PI / 2);
  lamp(-3.3, 0.55); lamp(0.4, 2.05, Math.PI);

  // Benches.
  function bench(x, z, rotY) {
    const g = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.2), std(0xb0563a, 0.9));
    seat.position.y = 0.16;
    seat.castShadow = true;
    g.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.03), std(0xb0563a, 0.9));
    back.position.set(0, 0.3, -0.1);
    back.castShadow = true;
    g.add(back);
    for (const s of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.18), std(0x3a4048, 0.6));
      leg.position.set(s * 0.26, 0.08, 0);
      g.add(leg);
    }
    g.position.set(x, 0.035, z);
    g.rotation.y = rotY;
    root.add(g);
  }
  bench(1.65, 0.44, 0);
  bench(-2.95, -3.0, 0.6);
  bench(-1.35, -3.95, -0.5);

  // Trash bins on base-edge pivots (timeline tips them).
  function makeBin(x, z) {
    const pivot = new THREE.Group();
    pivot.position.set(x, 0.035, z);
    const binMat = std(0x5a9a8a, 0.7);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.078, 0.24, 14), binMat);
    body.position.y = 0.12;
    body.castShadow = true;
    pivot.add(body);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 14), std(0x3f7a6a, 0.7));
    lid.position.y = 0.255;
    lid.castShadow = true;
    pivot.add(lid);
    root.add(pivot);
    return pivot;
  }
  const bin1 = makeBin(-0.55, 0.47);   // hero bin (resident jump-back)
  const bin2 = makeBin(1.45, 1.42);    // cyclist crash bin (roadside)

  // Cars.
  function makeCar(color) {
    const car = new THREE.Group();
    const paint = std(color, 0.45);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.42), paint);
    body.position.y = 0.21;
    body.castShadow = true;
    car.add(body);
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.38), paint);
    cabin.position.set(-0.04, 0.39, 0);
    cabin.castShadow = true;
    car.add(cabin);
    const glassBand = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.085, 0.4), new THREE.MeshStandardMaterial({ color: 0x7fb2d9, roughness: 0.25, metalness: 0.15 }));
    glassBand.position.set(-0.04, 0.385, 0);
    car.add(glassBand);
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.035, 0.4), paint);
    roofCap.position.set(-0.04, 0.475, 0);
    car.add(roofCap);
    const wheelMat = std(0x24262a, 0.9);
    for (const wx of [-0.32, 0.32]) {
      for (const wz of [-0.21, 0.21]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.06, 14), wheelMat);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.095, wz);
        wheel.castShadow = true;
        car.add(wheel);
      }
    }
    for (const s of [-1, 1]) {
      const light = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), std(0xfff3c0, 0.4));
      light.position.set(0.48, 0.22, s * 0.14);
      car.add(light);
    }
    return car;
  }
  const heroCar = makeCar(0xff6b5e);
  heroCar.position.set(1.6, 0.026, 1.6);
  heroCar.scale.setScalar(0.9);
  root.add(heroCar);
  const blueCar = makeCar(0x4a90d9);
  blueCar.position.set(-2.7, 0.026, 1.55);
  blueCar.rotation.y = Math.PI;
  blueCar.scale.setScalar(0.9);
  root.add(blueCar);
  const ringCar = makeCar(0xffd23f);
  ringCar.scale.setScalar(0.82);
  root.add(ringCar);
  const RING_C = { x: -2.2, z: -3.4, rx: 1.47, rz: 1.03 };
  function setRingCar(theta) {
    const x = RING_C.x + Math.cos(theta) * RING_C.rx;
    const z = RING_C.z + Math.sin(theta) * RING_C.rz;
    const dx = -Math.sin(theta) * RING_C.rx;
    const dz = Math.cos(theta) * RING_C.rz;
    ringCar.position.set(x, 0.032, z);
    ringCar.rotation.y = Math.atan2(-dz, dx); // car model faces +X locally
  }
  setRingCar(0);

  // Bicycle (cyclist's). Yaw group -> tip group -> meshes. Faces +X locally.
  const bikeYaw = new THREE.Group();
  const bikeTip = new THREE.Group();
  bikeYaw.add(bikeTip);
  const bikeWheels = [];
  {
    const frameMat = std(0xd64545, 0.5);
    const tireMat = std(0x24262a, 0.9);
    for (const wx of [-0.21, 0.21]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.02, 8, 18), tireMat);
      wheel.position.set(wx, 0.115, 0);
      wheel.castShadow = true;
      bikeTip.add(wheel);
      bikeWheels.push(wheel);
    }
    function tube(x1, y1, x2, y2) {
      const len = Math.hypot(x2 - x1, y2 - y1);
      const t = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len, 6), frameMat);
      t.position.set((x1 + x2) / 2, (y1 + y2) / 2, 0);
      t.rotation.z = Math.atan2(y2 - y1, x2 - x1) - Math.PI / 2;
      bikeTip.add(t);
      return t;
    }
    tube(-0.21, 0.115, -0.02, 0.3);
    tube(-0.02, 0.3, -0.21, 0.115);
    tube(-0.02, 0.3, 0.16, 0.28);
    tube(0.16, 0.28, 0.21, 0.115);
    tube(-0.02, 0.3, 0.02, 0.12);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.05), std(0x24262a, 0.8));
    seat.position.set(-0.03, 0.315, 0);
    bikeTip.add(seat);
    const bars = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 6), std(0x9aa0a8, 0.5));
    bars.rotation.x = Math.PI / 2;
    bars.position.set(0.17, 0.33, 0);
    bikeTip.add(bars);
  }
  bikeYaw.visible = false;
  root.add(bikeYaw);
  function setBike(x, z, yawChar, tipK, wheelAngle, visible) {
    bikeYaw.visible = visible;
    if (!visible) return;
    bikeYaw.position.set(x, 0.026, z);
    bikeYaw.rotation.y = yawChar - Math.PI / 2;
    bikeTip.rotation.x = tipK * 1.45;
    for (const w of bikeWheels) w.rotation.z = wheelAngle;
  }

  // Bushes + flower dots.
  const bushMat = std(0x43a047, 1);
  for (const [bx, bz, bs] of [[-0.2, -0.8, 0.16], [1.7, -0.85, 0.19], [-2.6, -0.75, 0.15], [3.0, -0.7, 0.17], [-3.4, -2.2, 0.18], [0.9, -2.2, 0.16]]) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(bs, 12, 9), bushMat);
    b.scale.y = 0.7;
    b.position.set(bx, bs * 0.55, bz);
    b.castShadow = true;
    root.add(b);
  }
  {
    const flowerGeo = new THREE.SphereGeometry(0.028, 8, 6);
    const flowerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 });
    const flowers = new THREE.InstancedMesh(flowerGeo, flowerMat, 48);
    const fc = new THREE.Color();
    const palette = [0xff6b9d, 0xffd23f, 0xffffff, 0xff8c42];
    const fm = new THREE.Matrix4();
    for (let i = 0; i < 48; i++) {
      const zone = i % 3;
      let x, z;
      if (zone === 0) { x = -3.6 + rnd() * 7.2; z = 2.3 + rnd() * 1.2; }
      else if (zone === 1) { x = -3.6 + rnd() * 7.2; z = -0.9 - rnd() * 0.5; }
      else { x = -3.6 + rnd() * 2.8; z = -4.6 + rnd() * 2.4; }
      fm.makeTranslation(x, 0.04, z);
      flowers.setMatrixAt(i, fm);
      flowers.setColorAt(i, fc.setHex(palette[i % 4]));
    }
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    root.add(flowers);
  }

  // Toy clouds.
  const cloudMat = std(0xffffff, 1);
  function cloud(x, y, z, s) {
    const g = new THREE.Group();
    for (const [cx, cy, cz, r] of [[0, 0, 0, 0.5], [0.45, -0.06, 0.05, 0.38], [-0.44, -0.05, -0.04, 0.4], [0.1, 0.14, 0, 0.36]]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), cloudMat);
      b.position.set(cx, cy, cz);
      b.scale.y = 0.62;
      g.add(b);
    }
    g.scale.setScalar(s);
    g.position.set(x, y, z);
    root.add(g);
  }
  cloud(-3.4, 3.6, -3.4, 1.2);
  cloud(3.5, 3.9, -2.4, 1.0);
  cloud(3.6, 5.0, -5.2, 1.0);
  cloud(-3.6, 3.3, 1.5, 0.9);

  // Front-lawn playground (fills the foreground of wide shots).
  {
    const path = add(box(0.8, 0.02, 1.5, std(0xe8d3ae, 1)), -2.0, 0.01, 2.85);
    path.receiveShadow = true;
    // Slide: platform + angled chute + ladder rungs.
    const plat = add(box(0.42, 0.5, 0.42, std(0x4a90d9, 0.8)), -2.75, 0.25, 3.45);
    plat.castShadow = true;
    const chute = add(box(0.34, 0.04, 1.15, std(0xff6b5e, 0.6)), -2.75, 0.28, 4.15);
    chute.rotation.x = 0.62;
    chute.castShadow = true;
    for (let i = 0; i < 3; i++) add(box(0.3, 0.03, 0.05, std(0xd8d3c8, 0.8)), -2.75, 0.14 + i * 0.16, 3.12);
    // Swing set: two A-frames + bar + two seats.
    const frameMat = std(0x3a9a8a, 0.7);
    for (const fx of [-1.85, -1.15]) {
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.85, 8), frameMat);
        leg.position.set(fx + s * 0.14, 0.4, 3.55);
        leg.rotation.z = s * 0.34;
        leg.castShadow = true;
        root.add(leg);
      }
    }
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), frameMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(-1.5, 0.8, 3.55);
    bar.castShadow = true;
    root.add(bar);
    for (const sx of [-1.68, -1.32]) {
      for (const s of [-1, 1]) {
        const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.42, 5), std(0x9aa0a8, 0.5));
        chain.position.set(sx + s * 0.09, 0.59, 3.55);
        root.add(chain);
      }
      add(box(0.24, 0.03, 0.12, std(0xffd23f, 0.8)), sx, 0.38, 3.55);
    }
    // Sandbox.
    add(box(0.85, 0.1, 0.85, std(0xb0563a, 0.95)), -2.0, 0.05, 4.35);
    add(box(0.72, 0.06, 0.72, std(0xf2dfae, 1)), -2.0, 0.09, 4.35);
  }

  // Giant soft shadow blob.
  const shadowMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 3.0),
    new THREE.MeshBasicMaterial({ map: dot, color: 0x000000, transparent: true, opacity: 0, depthWrite: false })
  );
  shadowMesh.rotation.set(-Math.PI / 2, 0, 0.5);
  shadowMesh.position.y = 0.045;
  shadowMesh.renderOrder = 2;
  root.add(shadowMesh);

  // Landing / impact dust.
  const dustCount = 26;
  const dustPos = new Float32Array(dustCount * 3);
  const dustDirs = [];
  for (let i = 0; i < dustCount; i++) dustDirs.push([rnd() * Math.PI * 2, 0.5 + rnd() * 0.9, rnd()]);
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xe8dcc0, size: 0.16, map: dot, transparent: true, opacity: 0, depthWrite: false,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  dust.visible = false;
  root.add(dust);

  // ---------- CC0 GLB kit inheritance (kayquer/kit-cidade-lowpoly) ----------
  // Background buildings, cars, bins and a few street props are swapped to
  // GLB models (fit into the same lots/footprints). The hero shop corner,
  // roads, lamps and trees stay procedural (staging is tuned to them).
  // Any load failure silently keeps the procedural version.
  const gltfLoader = new GLTFLoader();
  const kitJobs = [];
  function fitModel(obj3d, targetH, maxW, maxD, rotY = 0) {
    obj3d.rotation.y = rotY;
    obj3d.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj3d);
    const size = new THREE.Vector3();
    bb.getSize(size);
    const center = new THREE.Vector3();
    bb.getCenter(center);
    let s = targetH / Math.max(size.y, 0.001);
    s = Math.min(s, maxW / Math.max(size.x, 0.001), maxD / Math.max(size.z, 0.001));
    obj3d.position.set(-center.x, -bb.min.y, -center.z);
    const wrap = new THREE.Group();
    wrap.scale.setScalar(s);
    wrap.add(obj3d);
    wrap.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return wrap;
  }
  function fitCar(obj3d, targetLen) {
    obj3d.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(obj3d);
    const size = new THREE.Vector3();
    bb.getSize(size);
    const center = new THREE.Vector3();
    bb.getCenter(center);
    const len = Math.max(size.x, size.z);
    const s = targetLen / Math.max(len, 0.001);
    obj3d.position.set(-center.x, -bb.min.y, -center.z);
    const wrap = new THREE.Group();
    wrap.scale.setScalar(s);
    wrap.add(obj3d);
    if (size.z > size.x) wrap.rotation.y = Math.PI / 2; // long axis -> local X
    wrap.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return wrap;
  }
  function loadKit(path, apply) {
    kitJobs.push(
      gltfLoader.loadAsync(new URL('../assets/kit/models/' + path, import.meta.url).href).then(apply).catch((e) => {
        console.warn('GLB kit load failed, keeping procedural:', path, e);
      })
    );
  }
  function swapGroup(group, path, fit) {
    loadKit(path, (gltf) => {
      for (const c of group.children) c.visible = false;
      group.add(fit(gltf.scene));
    });
  }
  // Background building lots (creation order) -> GLB models.
  const GLB_LOTS = [
    ['residencial/predio_apartamentos.glb', 0],
    ['comercial/restaurante.glb', 0],
    ['comercial/hotel.glb', -Math.PI / 2],
    ['residencial/conjunto_habitacional.glb', -Math.PI / 2],
    ['publicos/escola.glb', 0],
    ['residencial/casa_simples.glb', 0],
    ['comercial/loja_simples.glb', 0],
    ['residencial/casa_sobrado.glb', -Math.PI / 2],
    ['comercial/mercado.glb', -Math.PI / 2],
    ['residencial/casa_economica.glb', Math.PI],
    ['residencial/casa_media.glb', Math.PI],
    ['publicos/policia.glb', 0],
    ['residencial/predio_alto.glb', 0],
  ];
  GLB_LOTS.forEach(([file, rotY], i) => {
    const lot = lots[i];
    if (!lot) return;
    swapGroup(lot.group, file, (obj) => fitModel(obj, lot.h, lot.w * 1.15, lot.d * 1.15, rotY));
  });
  // Cars.
  swapGroup(heroCar, 'veiculos/carro.glb', (obj) => fitCar(obj, 0.92));
  swapGroup(blueCar, 'veiculos/carro_eletrico.glb', (obj) => fitCar(obj, 0.88));
  swapGroup(ringCar, 'veiculos/taxi.glb', (obj) => fitCar(obj, 0.85));
  // Bins (same tip pivots).
  swapGroup(bin1, 'mobiliario/lixeira.glb', (obj) => fitModel(obj, 0.28, 0.3, 0.3, 0));
  swapGroup(bin2, 'mobiliario/lixeira_seletiva.glb', (obj) => fitModel(obj, 0.28, 0.3, 0.3, 0));
  // Standalone street props.
  function addProp(path, x, z, y, targetH, rotY) {
    loadKit(path, (gltf) => {
      const wrap = fitModel(gltf.scene, targetH, 10, 10, rotY);
      wrap.position.set(x, y, z);
      root.add(wrap);
    });
  }
  addProp('mobiliario/semaforo.glb', 1.3, 0.5, 0.035, 0.85, Math.PI);
  addProp('mobiliario/hidrante.glb', 0.98, 0.48, 0.035, 0.22, 0.4);
  addProp('mobiliario/placa_pare.glb', 2.62, 0.62, 0, 0.75, 0.5);
  addProp('mobiliario/ponto_onibus.glb', 2.78, 0.55, 0.035, 0.85, -Math.PI / 2);
  addProp('vegetacao/ipe_amarelo.glb', -3.45, -2.7, 0, 1.7, 0.7);
  addProp('vegetacao/ipe_amarelo.glb', -1.0, -4.3, 0, 1.45, 2.2);
  const ready = Promise.all(kitJobs);

  return {
    root,
    ready,
    setShadow(x, z, opacity, angle = 0.5) {
      shadowMesh.position.x = x;
      shadowMesh.position.z = z;
      shadowMesh.material.opacity = opacity;
      shadowMesh.rotation.z = angle;
      shadowMesh.visible = opacity > 0.01;
    },
    setBin(angle) { bin1.rotation.z = angle; },
    setBin2(angle) { bin2.rotation.z = angle; },
    setRingCar,
    setBike,
    setVibrate(k, t) {
      for (const b of vibratables) {
        b.obj.position.x = b.x + Math.sin(t * 71 + b.i * 1.7) * 0.012 * k;
        b.obj.position.z = b.z + Math.cos(t * 67 + b.i * 2.3) * 0.01 * k;
      }
      lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * 63 + i * 2.1) * 0.055 * k; });
    },
    setDust(k, cx, cz) {
      if (k <= 0 || k >= 1.15) { dust.visible = false; return; }
      dust.visible = true;
      for (let i = 0; i < dustCount; i++) {
        const [a, sp, h] = dustDirs[i];
        dustPos[i * 3] = cx + Math.cos(a) * 0.42 * sp * k;
        dustPos[i * 3 + 1] = 0.05 + Math.sin(Math.min(k, 1) * Math.PI) * 0.22 * (0.4 + h * 0.8);
        dustPos[i * 3 + 2] = cz + Math.sin(a) * 0.42 * sp * k;
      }
      dustGeo.attributes.position.needsUpdate = true;
      dustMat.opacity = Math.max(0, (1 - k * 0.75)) * 0.55;
    },
  };
}
