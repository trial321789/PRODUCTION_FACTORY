import * as THREE from 'three';

export const FPS = 30;
export const DURATION = 30;
const LEN = 3;

const v = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp01 = (n) => Math.min(1, Math.max(0, n));
const smooth = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };

// Firefly hover points sit in FRONT-RIGHT of the fox's face (fox faces
// +Z, muzzle front reaches z ~0.72 near (0,0.82)). They stay >= ~0.7 m
// from every fox surface (no 1/d^2 light blowout) and offset +X so the
// glow does not project onto the centre of the face from front cameras.
const HOVER_A = (t) => v(0.85 + Math.sin(t * 1.7) * 0.04, 1.45 + Math.sin(t * 2.6) * 0.05, 1.0 + Math.sin(t * 1.9) * 0.05);
const HOVER_B = (t) => v(0.82 + Math.sin(t * 2.1) * 0.04, 1.38 + Math.sin(t * 2.4) * 0.04, 0.92 + Math.cos(t * 2.2) * 0.04);
const HOVER_B5 = (t) => v(0.66 + Math.sin(t * 2.3) * 0.03, 1.26 + Math.sin(t * 2.6) * 0.03, 0.92 + Math.cos(t * 2.4) * 0.03);
const HOVER_C = (t) => v(0.6 + Math.sin(t * 2.1) * 0.03, 1.3 + Math.sin(t * 2.4) * 0.03, 0.7 + Math.cos(t * 2.2) * 0.03);
const RISE_6 = (t) => { // t in [18,21]: B -> up
  const s = smooth((t - 18) / 3);
  return v(0.82 - s * 0.02, 1.38 + s * 0.47 + Math.sin(t * 3) * 0.03, 0.92 - s * 0.04);
};
const RISE_7 = (t) => { // t in [21,24]: continue up
  const s = smooth((t - 21) / 3);
  return v(0.8 - s * 0.12, 1.85 + s * 0.55 + Math.sin(t * 3) * 0.03, 0.88 - s * 0.08);
};
const ORBIT_9 = (t) => {
  const a = t * 2.0;
  return v(0.0 + Math.cos(a) * 0.3, 1.75 + Math.sin(a * 1.7) * 0.08, 0.45 + Math.sin(a) * 0.25);
};

// Ten 3-second scenes. cam = [startPos, endPos, startLook, endLook, fov]
// Portrait 9:16 has a narrow horizontal FOV, so cameras stay >= ~2 m
// from the fox (closer shots are deliberate face close-ups at ~2 m).
const SCENES = [
  { // 0: fox walks in toward camera
    cam: [[0, 1.45, 5.4], [0, 1.25, 4.0], [0, 0.95, 0], [0, 0.95, 0], 42],
    fox: (u) => ({ walk: 1, pos: [0, 0, -1.6 + u * 1.5], look: [0, 0.8, 2.5] }),
  },
  { // 1: front-side, notices the firefly
    cam: [[2.7, 1.15, 2.7], [1.5, 1.05, 3.1], [0.2, 0.85, 0.3], [0.25, 0.9, 0.35], 40],
    fox: () => ({ earRaise: 1, look: [0.85, 1.45, 1.0] }),
    ffPath: HOVER_A,
    ffGlow: (u) => 0.55 + Math.abs(Math.sin(u * 18)) * 0.45,
  },
  { // 2: face close-up, head tilt
    cam: [[0.8, 1.25, 2.75], [0.6, 1.18, 2.4], [0.28, 1.05, 0.4], [0.3, 1.07, 0.44], 38],
    fox: () => ({ headTilt: 0.28, look: [0.6, 1.3, 0.7] }),
    ffPath: HOVER_C,
    ffGlow: () => 0.9,
  },
  { // 3: over-the-shoulder, fox walks toward the firefly
    cam: [[-0.7, 1.8, -3.35], [-0.5, 1.7, -3.1], [0.55, 0.9, 0.9], [0.58, 0.92, 0.95], 42],
    fox: (u) => ({ walk: 0.6, pos: [0, 0, -0.85 + u * 0.55], look: [0.85, 1.4, 1.0] }),
    ffPath: HOVER_A,
    ffGlow: (u) => 0.85 - u * 0.15,
  },
  { // 4: happy, paws up (both front paws)
    cam: [[1.7, 1.15, 2.9], [1.35, 1.05, 2.65], [0.18, 0.9, 0.32], [0.2, 0.92, 0.35], 40],
    fox: (u) => ({ paws: Math.min(1, u * 1.8), happy: 1, earRaise: 0.7, look: [0.82, 1.38, 0.92] }),
    ffPath: HOVER_B,
    ffGlow: () => 1.0,
  },
  { // 5: worried, glow fades (happy no longer leaks in)
    cam: [[1.35, 1.08, 2.7], [1.15, 1.02, 2.5], [0.18, 0.92, 0.38], [0.2, 0.94, 0.4], 38],
    fox: (u) => ({ worried: Math.min(1, u * 2), look: [0.66, 1.26, 0.92] }),
    ffPath: HOVER_B5,
    ffGlow: (u) => Math.max(0.12, 1 - u * 0.85),
  },
  { // 6: low angle, firefly rises
    cam: [[1.45, 0.5, 2.8], [1.2, 0.85, 2.55], [0.15, 1.0, 0.35], [0.2, 1.25, 0.45], 44],
    fox: (u) => ({ paws: 1 - u * 0.6, happy: 0.5, look: [0.82, 1.38 + u * 0.5, 0.92] }),
    ffPath: RISE_6,
    ffGlow: (u) => 0.3 + u * 0.7,
  },
  { // 7: crane up following it
    cam: [[0.95, 1.25, 3.0], [0.75, 2.05, 2.8], [0.25, 1.4, 0.45], [0.42, 1.95, 0.6], 42],
    fox: (u) => ({ happy: 0.7, earRaise: 0.6, look: [0.76, 1.9 + u * 0.5, 0.85] }),
    ffPath: RISE_7,
    ffGlow: () => 1.0,
  },
  { // 8: wide pull-back, swarm fades in
    cam: [[0, 1.7, 4.8], [0, 2.9, 6.6], [0, 1.05, 0], [0, 1.15, 0], 46],
    fox: () => ({ happy: 1, earRaise: 1, look: [0, 2.3, 0.6] }),
    swarm: (u) => Math.min(1, u * 1.5),
  },
  { // 9: finale, sitting front three-quarter watching the orbit
    cam: [[-2.35, 1.3, 2.95], [-2.7, 1.55, 3.5], [0, 0.88, -0.35], [0.05, 0.92, -0.3], 44], // look at the SITTING head (~0,0.73,-0.58)
    fox: () => ({ sit: 1, happy: 0.6, look: [0.0, 1.75, 0.45] }),
    ffPath: ORBIT_9,
    ffGlow: () => 0.85,
    swarm: () => 0.75,
    caption: (u) => ['Sometimes, letting go makes the world brighter.', Math.min(1, Math.max(0, (u - 0.3) * 2))],
  },
];

export function buildTimeline(ctx) {
  const { fox, firefly, forest, lights, director, setCaption } = ctx;

  function update(t) {
    const idx = Math.min(SCENES.length - 1, Math.floor(t / LEN));
    const u = (t - idx * LEN) / LEN;
    const s = SCENES[idx];

    const [ap, bp, al, bl, fov] = s.cam;
    director.shot(ap, bp, al, bl, u, fov);

    fox.set(s.fox ? s.fox(u, t) : {});

    if (s.ffPath) {
      const pos = s.ffPath(t);
      const glow = s.ffGlow ? s.ffGlow(u) : 1;
      firefly.set(pos, glow, true, s.ffPath);
      lights.setWarm(0.4 * glow, pos);
    } else {
      firefly.set(v(0, 0, 0), 0, false, null);
      lights.setWarm(0, null);
    }

    forest.setSwarm(s.swarm ? s.swarm(u) : 0);

    if (s.caption) {
      const [text, alpha] = s.caption(u);
      setCaption(text, alpha);
    } else {
      setCaption('', 0);
    }
  }

  return { update };
}
