import * as THREE from 'three';

export const FPS = 30;
export const DURATION = 30;
const LEN = 3;

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Ten 3-second scenes. cam = [startPos, endPos, startLook, endLook, fov]
const SCENES = [
  {
    cam: [[0, 1.5, 6.0], [0, 1.1, 4.2], [0, 0.8, 0], [0, 0.8, 0], 45],
    fox: () => ({ walk: 1, look: [0, 0.8, 2] }),
  },
  {
    cam: [[2.6, 0.4, 1.5], [-1.4, 0.45, 1.6], [0, 0.5, 0], [0, 0.5, 0], 40],
    fox: (u) => ({ walk: u < 0.4 ? 1 : 0, earRaise: 1, look: [0.7, 0.45, -0.3] }),
    ffPath: (t) => v(0.7, 0.45 + Math.sin(t * 3) * 0.06, -0.3),
    ffGlow: (u) => 0.5 + Math.abs(Math.sin(u * 20)) * 0.5,
  },
  {
    cam: [[0.4, 1.1, 1.15], [0.15, 1.0, 0.8], [0, 0.95, 0.2], [0, 0.95, 0.2], 38],
    fox: () => ({ headTilt: 0.3, look: [0.35, 0.6, 0.4] }),
    ffPath: (t) => v(0.35 + Math.sin(t * 2.2) * 0.15, 0.6, 0.4),
    ffGlow: () => 0.9,
  },
  {
    cam: [[0, 1.35, -1.7], [0.25, 1.2, -1.25], [0.4, 0.5, -0.2], [0.4, 0.5, -0.2], 42],
    fox: (u) => ({ walk: u < 0.7 ? 0.5 : 0, look: [0.4, 0.5, -0.2] }),
    ffPath: (t) => v(0.4, 0.5 + Math.sin(t * 4) * 0.04, -0.2),
    ffGlow: (u) => 0.8 - u * 0.2,
  },
  {
    cam: [[1.8, 0.9, 1.6], [0.4, 0.9, 2.2], [0, 0.7, 0], [0, 0.7, 0], 40],
    fox: (u) => ({ paws: Math.min(1, u * 2), happy: 1, look: [0.1, 0.6, 0.6] }),
    ffPath: () => v(0.25, 0.62, 0.55),
    ffGlow: () => 1.0,
  },
  {
    cam: [[0.6, 0.62, 0.7], [0.45, 0.58, 0.45], [0.25, 0.6, 0.5], [0.25, 0.6, 0.5], 36],
    fox: (u) => ({ worried: Math.min(1, u * 2), look: [0.25, 0.6, 0.5] }),
    ffPath: () => v(0.25, 0.62, 0.55),
    ffGlow: (u) => Math.max(0.1, 1 - u),
  },
  {
    cam: [[1.0, 0.2, 1.9], [0.9, 0.95, 1.6], [0, 0.9, 0.1], [0, 1.05, 0.1], 44],
    fox: (u) => ({ paws: 1 - u * 0.7, happy: 0.4, look: [0.1, 1.2, 0.2] }),
    ffPath: (t) => v(0.25, 0.7 + Math.sin(t) * 0.03, 0.55),
    ffGlow: (u) => 0.2 + u * 0.8,
  },
  {
    cam: [[0.7, 0.9, 2.0], [0.4, 1.75, 1.7], [0.2, 0.8, 0.6], [0.2, 1.7, 0.4], 40],
    fox: (u) => ({ look: [0.2, 1.0 + u, 0.5], happy: 0.7, earRaise: 0.6 }),
    ffPath: (t) => {
      const k = Math.max(0, (t - 21) / 3);
      return v(0.25, 0.7 + k * 1.6, 0.55 - k * 0.15);
    },
    ffGlow: () => 1.0,
  },
  {
    cam: [[0, 1.3, 4.2], [0, 2.6, 6.0], [0, 1.1, 0], [0, 1.2, 0], 46],
    fox: () => ({ happy: 1, look: [0, 2.2, 0], earRaise: 1 }),
    swarm: (u) => Math.min(1, u * 1.6),
  },
  {
    cam: [[0, 1.0, -2.4], [0, 1.3, -4.0], [0, 0.8, 0.2], [0, 0.9, 0.2], 44],
    fox: () => ({ sit: 1, look: [0, 1.0, 0.5], happy: 0.6 }),
    ffPath: (t) => {
      const a = t * 2.2;
      return v(Math.cos(a) * 0.45, 1.35 + Math.sin(a * 1.3) * 0.08, 0.3 + Math.sin(a) * 0.35);
    },
    ffGlow: () => 0.8,
    swarm: () => 0.8,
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
      lights.setWarm(0.8 * glow, pos);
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
