import * as THREE from 'three';

// ---------------------------------------------------------------------------
// FULL FILM timeline: 30s, 10 shots x 3s, deterministic pure functions of t.
//   S1  0-3   aerial establishing, city wakes up
//   S2  3-6   street tracking: resident walks, giant shadow sweeps the road
//   S3  6-9   scream extreme close-up, jump back, bin tips
//   S4  9-12  overhead panic: cyclist crash, slip, collision pile-up
//   S5 12-15  policeman hero low-angle (shadow passes behind him)
//   S6 15-18  policeman turns, whistle falls, dives behind the car
//   S7 18-21  giant paw presses into the park (vibration + dust)
//   S8 21-24  giant cat face tilts down, nose approaches the city
//   S9 24-27  wide reveal: ordinary cat walks away, crowd emerges sheepish
//   S10 27-30 policeman proud again -> mouse crosses -> scream -> FREEZE
// Freeze frame: actor time is clamped at 29.4s so every pose holds.
// ---------------------------------------------------------------------------

export const FPS = 30;
export const DURATION = 30;
const FREEZE_T = 29.4;

const clamp01 = (n) => Math.min(1, Math.max(0, n));
const seg = (t, a, b) => { const u = clamp01((t - a) / (b - a)); return u * u * (3 - 2 * u); };
const bump = (t, a, b, c) => seg(t, a, b) * (1 - seg(t, b, c));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);

// Ground height by zone (sidewalk 0.035, roads ~0.026, park lawn 0.03, grass 0).
function groundY(x, z) {
  if (z > 0.55 && z < 1.85 && Math.abs(x) < 3.8) return 0.026;
  if (x > 1.4 && x < 2.6) return 0.026;
  if (z > 0.0 && z < 0.56) return 0.035;
  if (x > -3.75 && x < -0.65 && z > -4.55 && z < -2.25) return 0.03;
  return 0.005;
}

// Keyframed ground path: keys [[t,x,z],...] -> {x,z,yaw,speed} at time t.
// Yaw blends between segment directions (zero-length segments inherit the
// previous direction, so stopped characters keep facing the way they came).
function makePath(keys) {
  const segYaws = [];
  for (let i = 0; i < keys.length - 1; i++) {
    const dx = keys[i + 1][1] - keys[i][1];
    const dz = keys[i + 1][2] - keys[i][2];
    segYaws.push(Math.hypot(dx, dz) > 0.01 ? Math.atan2(dx, dz) : null);
  }
  for (let i = 0; i < segYaws.length; i++) {
    if (segYaws[i] === null) segYaws[i] = i > 0 ? segYaws[i - 1] : 0;
  }
  for (let i = segYaws.length - 2; i >= 0; i--) {
    // yaw 0 from a leading zero segment may be wrong; backfill nonzero
    if (segYaws[i] === 0) segYaws[i] = segYaws[i + 1];
  }
  const lerpAngle = (a, b, k) => {
    let d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * k;
  };
  const at = (t) => {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
    const [t0, x0, z0] = keys[i];
    const [t1, x1, z1] = keys[i + 1];
    const u = t1 > t0 ? seg(t, t0, t1) : 1;
    return { x: lerp(x0, x1, u), z: lerp(z0, z1, u), i, u };
  };
  return (t) => {
    const p = at(t);
    const pa = at(Math.max(0, t - 0.06));
    const pb = at(Math.min(30, t + 0.06));
    const dist = Math.hypot(pb.x - pa.x, pb.z - pa.z);
    const prevYaw = p.i > 0 ? segYaws[p.i - 1] : segYaws[p.i];
    const yaw = lerpAngle(prevYaw, segYaws[p.i], p.u);
    return { x: p.x, z: p.z, yaw, speed: dist / 0.12 };
  };
}

// Giant shadow paths: A covers the resident for the scream (S2-S3),
// B sweeps behind the policeman (S5).
function shadowAt(t) {
  if (t < 11.5) {
    const s = seg(t, 3.5, 8.5);
    return { x: 3.4 - 6.8 * s, z: 0.5 + 0.8 * s, opacity: 0.42 * seg(t, 3.5, 4.2) * (1 - seg(t, 8.2, 9.2)), angle: Math.atan2(-0.8, -6.8) };
  }
  if (t >= 11.5 && t < 16) {
    const s = seg(t, 12, 15);
    return { x: 3.4 - 6.8 * s, z: 1.05, opacity: 0.4 * seg(t, 12, 12.7) * (1 - seg(t, 14.6, 15.5)), angle: Math.PI };
  }
  return { x: 0, z: 0, opacity: 0, angle: 0 };
}

// Camera keys: [t, pos, look, fov]. Duplicate times = hard cut.
const CAM_KEYS = [
  [0, [0, 10.5, 12.5], [0, 0, -0.6], 46],
  [3, [0, 6.2, 8.2], [0, 0.2, -0.3], 46],
  [3, [-1.6, 0.85, 2.6], [-0.35, 0.45, 0.3], 42],
  [6, [0.55, 0.68, 2.0], [-0.2, 0.45, 0.32], 42],
  [6, [0.85, 0.72, 2.05], [-0.35, 0.48, 0.34], 40],
  [9, [0.8, 0.7, 1.95], [-0.45, 0.44, 0.34], 40],
  [9, [0.6, 4.4, 3.6], [0, 0.2, 0.6], 48],
  [12, [-0.3, 3.6, 3.0], [-0.6, 0.2, 0.35], 48],
  [12, [-0.3, 0.5, 2.55], [0.6, 0.6, 0.45], 44],
  [15, [0.2, 0.62, 2.35], [0.6, 0.55, 0.45], 44],
  [15, [1.55, 1.1, 2.85], [0.45, 0.45, 0.4], 40],
  [18, [2.0, 1.3, 3.3], [0.75, 0.35, 0.75], 42],
  [18, [-1.2, 0.7, 2.4], [-2.05, 0.85, -2.2], 48],
  [21, [-1.1, 0.65, 2.45], [-2.05, 0.9, -2.3], 48],
  [21, [-0.1, 0.5, 2.6], [-0.95, 2.0, -2.8], 46],
  [24, [-0.15, 0.55, 2.5], [-1.0, 2.15, -3.0], 46],
  [24, [0, 3.4, 9.5], [0, 1.0, -2.2], 46],
  [27, [0.3, 2.6, 8.2], [0.8, 1.2, -3.5], 46],
  [27, [1.25, 0.7, 2.15], [0.62, 0.5, 0.5], 40],
  [30, [1.25, 0.7, 2.15], [0.62, 0.5, 0.5], 40],
];
const _look = new THREE.Vector3();
function cameraAt(t, camera) {
  let i = 0;
  while (i < CAM_KEYS.length - 2 && t >= CAM_KEYS[i + 1][0]) i++;
  const [t0, p0, l0, f0] = CAM_KEYS[i];
  const [t1, p1, l1, f1] = CAM_KEYS[i + 1];
  const u = t1 > t0 ? seg(t, t0, t1) : 1;
  camera.position.set(lerp(p0[0], p1[0], u), lerp(p0[1], p1[1], u), lerp(p0[2], p1[2], u));
  _look.set(lerp(l0[0], l1[0], u), lerp(l0[1], l1[1], u), lerp(l0[2], l1[2], u));
  const amp =
    bump(t, 6.9, 7.2, 7.8) * 0.008 +
    bump(t, 10.55, 10.8, 11.3) * 0.01 +
    bump(t, 20.25, 20.5, 21.2) * 0.016 +
    bump(t, 6.3, 6.6, 7.1) * 0.006;
  camera.position.x += Math.sin(t * 83) * amp;
  camera.position.y += Math.sin(t * 79 + 1) * amp * 0.7;
  camera.lookAt(_look);
  const fov = lerp(f0, f1, u);
  if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
}

// Actor ground paths.
const residentPath = makePath([
  [0, -2.6, 0.28], [3.6, -0.15, 0.28], [6.3, -0.15, 0.28], [7.05, -0.5, 0.36],
  [8.2, -0.5, 0.36], [10.8, -3.1, 0.3], [26, -3.1, 0.3], [26.8, -2.25, 0.32], [30, -2.25, 0.32],
]);
const policemanPath = makePath([
  [0, 0.55, 0.45], [16.8, 0.55, 0.45], [17.6, 1.3, 1.05], [26.5, 1.3, 1.05], [27.5, 0.62, 0.5], [30, 0.62, 0.5],
]);
const cyclistPath = makePath([
  [8.8, 4.1, 1.55], [9.8, 3.0, 1.52], [10.6, 1.62, 1.5], [11.1, -0.1, 1.3], [30, -0.1, 1.3],
]);
const bikePath = makePath([
  [8.8, 4.1, 1.55], [9.8, 3.0, 1.52], [10.62, 1.55, 1.48], [30, 1.55, 1.48],
]);
const ped1Path = makePath([
  [0, 3.3, 0.3], [9.0, 2.2, 0.3], [10.4, -0.7, 0.3], [10.8, -0.78, 0.32],
  [13.8, -0.75, 0.32], [15, -1.8, 0.3], [30, -1.8, 0.3],
]);
const ped2Path = makePath([
  [0, -3.2, 1.0], [9.0, -3.0, 1.0], [11.0, -0.2, 0.9], [14, -0.2, 0.9], [15.2, -1.3, 0.45], [30, -1.3, 0.45],
]);
const ped3Path = makePath([
  [0, -2.4, 0.72], [9.2, -2.2, 0.72], [11.0, -0.28, 0.88], [14.2, -0.28, 0.88], [15.4, -0.9, 0.5], [30, -0.9, 0.5],
]);
const ped4Path = makePath([
  [0, -3.2, -3.0], [8, -2.3, -2.85], [9.5, -2.3, -2.85], [11, -1.3, -1.3],
  [19, -1.3, -1.3], [19.8, -2.85, -3.05], [25, -2.85, -3.05], [26, -2.5, -2.7], [30, -2.5, -2.7],
]);
const kidPath = makePath([
  [0, -0.35, -0.15], [9.5, -0.35, -0.15], [10.6, 1.5, 0.6], [25, 1.5, 0.6], [26, 1.2, 0.5], [30, 1.2, 0.5],
]);

export function buildTimeline(ctx) {
  const { resident, policeman, shopkeeper, cyclist, ped1, ped2, ped3, ped4, kid, city, camera, cat, mouse } = ctx;

  function update(tAbs) {
    const t = Math.min(tAbs, FREEZE_T); // freeze-frame hold after 29.4s
    const sh = shadowAt(t);
    const rp = residentPath(t);

    // ---------- Resident (main character) ----------
    const jumpWin = t > 6.3 && t < 7.05 ? Math.sin(Math.PI * clamp01((t - 6.3) / 0.75)) : 0;
    let squashP = bump(t, 6.3, 6.5, 6.8) * 0.7;
    if (t > 7.05 && t < 7.55) squashP -= Math.sin(clamp01((t - 7.05) / 0.5) * Math.PI) * 0.9;
    const resRelief = seg(t, 25, 26.5);
    const aheadPt = [rp.x + 1.2, 0.45, 0.65];
    const lookMix = seg(t, 4.4, 5.4);
    const resLook = t > 25.5
      ? [0.62, 0.5, 0.5]
      : [lerp(aheadPt[0], sh.x, lookMix), lerp(aheadPt[1], 0.95, lookMix), lerp(aheadPt[2], sh.z, lookMix)];
    resident.set({
      pos: [rp.x, groundY(rp.x, rp.z), rp.z],
      yaw: rp.yaw,
      walk: clamp01(rp.speed * 1.5) * (1 - jumpWin),
      run: seg(t, 8.2, 8.8) * (1 - seg(t, 10.6, 11.4)),
      jump: jumpWin,
      squash: squashP,
      fear: (0.65 * seg(t, 4.6, 6.2) + 0.35 * seg(t, 6.3, 6.8)) * (1 - resRelief * 0.7),
      shock: bump(t, 6.25, 6.55, 7.4),
      scream: seg(t, 6.3, 6.6) * (1 - seg(t, 7.1, 7.7)),
      panic: seg(t, 7.9, 8.4) * (1 - seg(t, 10.8, 11.8)),
      happy: resRelief * 0.6,
      relief: resRelief,
      crouch: seg(t, 18.5, 19.5) * (1 - seg(t, 25, 26)) * 0.85,
      headTilt: seg(t, 26, 27) * 0.22,
      look: resLook,
      armRaise: bump(t, 6.25, 6.6, 7.3) + seg(t, 7.9, 8.4) * (1 - seg(t, 10.8, 11.8)) * 0.5,
    });
    resident.update(t);

    // ---------- Policeman ----------
    const pp = policemanPath(t);
    const heroK = seg(t, 12.8, 13.3) * (1 - seg(t, 14.8, 15.3));
    const proudK = seg(t, 27.6, 28.1) * (1 - seg(t, 29.2, 29.4));
    let polSquash = bump(t, 16.8, 17.0, 17.4) * 0.7; // takeoff stretch for the dive
    if (t > 17.6 && t < 18.1) polSquash -= Math.sin(clamp01((t - 17.6) / 0.5) * Math.PI) * 0.8; // land squash
    const polTurn = seg(t, 15.2, 16.0);
    policeman.set({
      pos: [pp.x, groundY(pp.x, pp.z), pp.z],
      yaw: 0.95 - 2.3 * polTurn + 2.05 * seg(t, 16.8, 17.6) - 0.25 * seg(t, 26.5, 27.5) + Math.sin(t * 0.7) * 0.1 * (1 - heroK) * (1 - polTurn),
      walk: clamp01(pp.speed * 1.5),
      point: Math.max(heroK, proudK),
      whistle: seg(t, 12.3, 12.8) * (1 - seg(t, 14.6, 15.0)),
      whistleDrop: seg(t, 16.2, 16.9),
      fear: Math.max(seg(t, 15.8, 16.8) * 0.9 * (1 - seg(t, 25, 26) * 0.5), seg(t, 29.15, 29.35) * 0.95, seg(t, 9.8, 10.6) * 0.35 * (1 - seg(t, 11.5, 12.5))),
      shock: seg(t, 29.15, 29.35) * 0.9,
      scream: seg(t, 29.2, 29.38) * 0.85,
      panic: seg(t, 16.2, 16.8) * (1 - seg(t, 17.8, 18.6)),
      happy: Math.max(proudK * 0.55, seg(t, 25.5, 26.5) * 0.3),
      relief: seg(t, 25.5, 26.8) * 0.7,
      crouch: seg(t, 17.4, 18.2) * 0.75 * (1 - seg(t, 25.2, 26.2)),
      lean: -0.12 * heroK - 0.1 * proudK,
      headTilt: seg(t, 26, 27) * 0.12,
      armRaise: seg(t, 29.2, 29.38) * 0.9 + bump(t, 9.8, 10.3, 11.5) * 0.6,
      squash: polSquash,
      jump: bump(t, 16.8, 17.2, 17.7) * 0.8,
      look: t < 15.2 ? [sh.x, 0.9, sh.z] : t < 26 ? [-1.4, 0.6, 0.9] : [rp.x, 0.45, rp.z],
    });
    policeman.update(t);

    // ---------- Shopkeeper ----------
    const skDuck = seg(t, 9.4, 10.1) * (1 - seg(t, 24.8, 25.8));
    const skConf = seg(t, 25.5, 26.5) * 0.8;
    shopkeeper.set({
      pos: [-1.15, 0, -0.78],
      yaw: 0.12,
      armWave: bump(t, 1.2, 1.7, 2.6) + seg(t, 27.8, 28.4) * (1 - seg(t, 29.2, 29.4)) * 0.7,
      crouch: skDuck,
      fear: seg(t, 9.3, 10.0) * 0.6 * (1 - seg(t, 25, 26)) + seg(t, 18.8, 19.6) * 0.5 * (1 - seg(t, 24.8, 25.8)),
      confused: skConf,
      headTilt: skConf * 0.45,
      look: t < 24 ? [rp.x, 0.4, rp.z] : [-0.5, 1.6, -3.5],
    });
    shopkeeper.update(t);

    // ---------- Cyclist ----------
    const cp = cyclistPath(t);
    const bp = bikePath(t);
    const riding = t >= 8.8 && t < 11.15;
    const cycJump = t > 10.6 && t < 11.2 ? Math.sin(Math.PI * clamp01((t - 10.6) / 0.6)) : 0;
    cyclist.group.visible = t >= 8.8;
    cyclist.set({
      pos: [cp.x, groundY(cp.x, cp.z) + (riding ? 0.16 : 0), cp.z],
      yaw: cp.yaw,
      walk: riding ? 0.9 : 0,
      lean: riding ? 0.45 : 0,
      jump: cycJump,
      spin: seg(t, 10.62, 11.15),
      fall: seg(t, 11.15, 11.75) * (1 - seg(t, 25.5, 26.5)),
      scream: bump(t, 10.6, 10.95, 11.9) * 0.8,
      fear: seg(t, 10.6, 11.4) * 0.8 * (1 - seg(t, 25.5, 26.5)),
      armRaise: bump(t, 10.55, 10.85, 11.4) * 0.9,
      confused: seg(t, 25.8, 26.6) * 0.7,
      headTilt: seg(t, 25.8, 26.6) * 0.3,
      look: [bp.x, 0.35, bp.z],
    });
    cyclist.update(t);
    city.setBike(bp.x, bp.z, bp.yaw, seg(t, 10.62, 11.05),
      t < 10.62 ? -t * 9 : -10.62 * 9, t >= 8.8);

    // ---------- Crowd ----------
    const p1 = ped1Path(t);
    const slipFall = seg(t, 10.4, 10.8) * (1 - seg(t, 13.0, 13.9));
    ped1.set({
      pos: [p1.x, groundY(p1.x, p1.z), p1.z], yaw: p1.yaw,
      walk: clamp01(p1.speed * 1.5) * (1 - slipFall),
      run: seg(t, 9.3, 9.8) * (1 - seg(t, 10.3, 10.9)),
      fall: slipFall,
      fear: seg(t, 9.3, 10.0) * 0.7 * (1 - seg(t, 13.5, 14.5)) + seg(t, 18.8, 19.6) * 0.6 * (1 - seg(t, 25, 26)),
      panic: seg(t, 9.4, 10.0) * (1 - seg(t, 10.4, 11.0)) * 0.7,
      armRaise: seg(t, 9.4, 10.0) * (1 - seg(t, 10.4, 11.0)) * 0.6,
      crouch: seg(t, 18.5, 19.5) * (1 - seg(t, 25, 26)) * 0.9,
      look: t < 18 ? [sh.x, 0.7, sh.z] : [-0.5, 2.0, -3.2],
    });
    ped1.update(t);

    const p2 = ped2Path(t);
    const p3 = ped3Path(t);
    const collFall2 = seg(t, 11.0, 11.45) * (1 - seg(t, 14.0, 15.0));
    const collFall3 = seg(t, 11.0, 11.5) * (1 - seg(t, 14.3, 15.3));
    ped2.set({
      pos: [p2.x, groundY(p2.x, p2.z), p2.z], yaw: p2.yaw,
      walk: clamp01(p2.speed * 1.5) * (1 - collFall2),
      run: seg(t, 9.4, 10.0) * (1 - seg(t, 10.9, 11.4)),
      fall: collFall2,
      fear: seg(t, 9.4, 10.2) * 0.7 + seg(t, 18.8, 19.6) * 0.6 * (1 - seg(t, 25, 26)),
      panic: seg(t, 9.5, 10.1) * (1 - seg(t, 11.0, 11.5)) * 0.8,
      armRaise: seg(t, 9.5, 10.1) * (1 - seg(t, 11.0, 11.5)) * 0.7,
      confused: seg(t, 15.2, 16) * 0.7,
      crouch: seg(t, 18.5, 19.5) * (1 - seg(t, 25, 26)) * 0.9,
      look: t >= 15.2 && t < 24 ? [p3.x, 0.45, p3.z] : [sh.x, 0.7, sh.z],
    });
    ped2.update(t);
    ped3.set({
      pos: [p3.x, groundY(p3.x, p3.z), p3.z], yaw: p3.yaw,
      walk: clamp01(p3.speed * 1.5) * (1 - collFall3),
      run: seg(t, 9.4, 10.0) * (1 - seg(t, 10.9, 11.4)),
      fall: collFall3,
      fear: seg(t, 9.4, 10.2) * 0.7 + seg(t, 18.8, 19.6) * 0.6 * (1 - seg(t, 25, 26)),
      panic: seg(t, 9.5, 10.1) * (1 - seg(t, 11.0, 11.5)) * 0.8,
      armRaise: seg(t, 9.5, 10.1) * (1 - seg(t, 11.0, 11.5)) * 0.7,
      confused: seg(t, 15.2, 16) * 0.7,
      crouch: seg(t, 18.5, 19.5) * (1 - seg(t, 25, 26)) * 0.9,
      look: t >= 15.2 && t < 24 ? [p2.x, 0.45, p2.z] : [sh.x, 0.7, sh.z],
    });
    ped3.update(t);

    const p4 = ped4Path(t);
    ped4.set({
      pos: [p4.x, groundY(p4.x, p4.z), p4.z], yaw: p4.yaw,
      walk: clamp01(p4.speed * 1.5),
      run: seg(t, 9.5, 10.2) * (1 - seg(t, 10.8, 11.6)) * 0.8,
      lean: 0.18,
      fear: seg(t, 9.5, 10.5) * 0.5 + seg(t, 19.0, 20.0) * 0.6 * (1 - seg(t, 25, 26)),
      crouch: seg(t, 11.5, 12.5) * (1 - seg(t, 18.8, 19.6)) + seg(t, 19.3, 20.0) * (1 - seg(t, 25, 26)),
      look: t < 24 ? [sh.x, 0.8, sh.z] : [-0.5, 1.8, -3.5],
    });
    ped4.update(t);

    const kp = kidPath(t);
    kid.set({
      pos: [kp.x, groundY(kp.x, kp.z), kp.z], yaw: kp.yaw,
      walk: clamp01(kp.speed * 1.5),
      run: seg(t, 9.5, 10.1) * (1 - seg(t, 10.5, 11.1)),
      jump: t < 9 ? Math.abs(Math.sin(t * 7)) * 0.12 : 0,
      happy: t < 9 ? 0.45 : 0,
      fear: seg(t, 9.4, 10.2) * 0.7 * (1 - seg(t, 25.2, 26.2)),
      panic: seg(t, 9.5, 10.1) * (1 - seg(t, 10.5, 11.1)) * 0.6,
      armRaise: seg(t, 9.5, 10.1) * (1 - seg(t, 10.5, 11.1)) * 0.5,
      crouch: seg(t, 10.6, 11.3) * (1 - seg(t, 25.2, 26.2)) * 0.95,
      look: t < 24 ? [sh.x, 0.7, sh.z] : [-0.5, 1.8, -3.5],
    });
    kid.update(t);

    // ---------- Giant cat ----------
    cat.group.visible = t >= 18 && t < 27.2;
    if (cat.group.visible) {
      const walkK = seg(t, 25, 27);
      cat.set({
        pos: [lerp(-1.15, 3.2, walkK), 0, lerp(lerp(-3.55, -5.2, seg(t, 21, 22.5)), -6.4, walkK)],
        yaw: seg(t, 24.8, 25.8) * 2.21,
        walk: walkK,
        headPitch: seg(t, 18.5, 20) * 0.5 + seg(t, 21.5, 23) * 0.35,
        headYaw: seg(t, 24.3, 25.2) * 0.75 - seg(t, 26.1, 26.7) * 1.4 + seg(t, 26.9, 27.2) * 0.65,
        headForward: seg(t, 21.5, 23) * (1 - seg(t, 24, 24.8)),
        pawLift: seg(t, 18, 18.9) * (1 - seg(t, 19.7, 20.35)),
        bodyDip: seg(t, 19, 19.7) * (1 - seg(t, 20.35, 20.9)),
        pawTremble: bump(t, 18.9, 19.4, 19.8),
        pawPress: bump(t, 20.3, 20.5, 21.0),
        interest: clamp01(seg(t, 18.5, 19.5) + seg(t, 21.5, 22.5) * 0.6) * (1 - seg(t, 24, 25)),
        mouthOpen: seg(t, 22.3, 23.2) * 0.8 * (1 - seg(t, 24, 24.7)),
        earPerk: clamp01(seg(t, 18.5, 19.5) + seg(t, 21.5, 22.5) * 0.6) * (1 - seg(t, 24, 25)),
      });
      cat.update(t);
    }

    // ---------- Mouse punchline ----------
    mouse.group.visible = t >= 27.8;
    if (mouse.group.visible) {
      const mx = lerp(0.0, 1.55, seg(t, 28.2, 29.15));
      mouse.set({
        pos: [mx, groundY(mx, 0.74), 0.74],
        yaw: 0,
        scurry: seg(t, 28.2, 28.5) * (1 - seg(t, 29.1, 29.35)),
      });
      mouse.update(t);
    }

    // ---------- Environment ----------
    city.setShadow(sh.x, sh.z, sh.opacity, sh.angle);
    let binAngle = 1.3 * seg(t, 7.0, 7.4);
    if (t > 7.4) binAngle += Math.sin((t - 7.4) * 14) * 0.1 * Math.exp(-(t - 7.4) * 2.5);
    city.setBin(binAngle);
    let bin2Angle = 1.35 * seg(t, 10.6, 10.95);
    if (t > 10.95) bin2Angle += Math.sin((t - 10.95) * 15) * 0.12 * Math.exp(-(t - 10.95) * 2.5);
    city.setBin2(bin2Angle);

    city.setVibrate(bump(t, 20.25, 20.5, 21.3) + bump(t, 19.7, 20.1, 20.35) * 0.35, t);
    city.setRingCar(t * 0.35);

    // Dust: resident landing (7.05), cyclist landing (11.1), paw press cycles.
    if (t > 7.05 && t < 8.1) city.setDust((t - 7.05) / 0.9, -0.5, 0.36);
    else if (t > 11.1 && t < 12.15) city.setDust((t - 11.1) / 0.9, -0.1, 1.3);
    else if (t > 20.3 && t < 22.3) city.setDust(((t - 20.3) % 0.85) / 0.85, -2.0, -1.2); // visible at the shop's front corner
    else city.setDust(0, 0, 0);

    cameraAt(tAbs, camera);
  }

  return { update };
}
