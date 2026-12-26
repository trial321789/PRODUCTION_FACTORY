import * as THREE from 'three';

export const FPS = 30;
export const DURATION = 40;
const LEN = 4; // 10 scenes x 4s = 40s

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// Varied eases per shot (per ANIMATION_BIBLE: smoothstep on everything is
// the classic robotic signature; each beat gets its own timing).
const smooth = (u) => u * u * (3 - 2 * u);
const easeInCubic = (u) => u * u * u;
const easeOutCubic = (u) => 1 - Math.pow(1 - u, 3);
const easeInOutCubic = (u) => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const easeInBack = (u) => u * u * (2.7 * u - 1.7);
const easeOutBack = (u) => 1 - Math.pow(1 - u, 2) * (2.7 * (1 - u) - 1.7);

// "BENEATH THE ROOTS" - 40s horror.
// First half (0-20s): the colony at peace. Second half (20-40s): storm, flood,
// then the spider predator. Each scene sets a lighting mood + weather/flood.
const SCENES = [
  // ---------------- PEACEFUL HALF ----------------
  {
    name: 'dawn',
    cam: [[0, 1.1, 3.4], [0, 1.0, 2.9], [0, 0.35, 0], [0, 0.35, 0], 44],
    ease: smooth,
    ant: () => ({ walk: 1, happy: 1, carry: 1, look: [0, 0.4, 1], scared: 0 }),
    spider: () => ({ visible: 0 }),
    mood: 'peaceful',
    caption: (u) => ['At dawn the colony stirs.', Math.min(1, u * 1.5)],
  },
  {
    name: 'nest',
    cam: [[0.7, 0.6, 1.5], [0.55, 0.55, 1.3], [0.2, 0.45, 0.15], [0.2, 0.45, 0.15], 40],
    ease: easeOutCubic,
    ant: () => ({ walk: 0, happy: 1, carry: 0, look: [0.2, 0.5, 0.2], scared: 0 }),
    spider: () => ({ visible: 0 }),
    mood: 'peaceful',
    caption: (u) => ['A thousand lives, one nest.', Math.min(1, (u - 0.2) * 1.6)],
  },
  {
    name: 'forage',
    cam: [[1.4, 0.5, 2.0], [0.9, 0.45, 1.6], [0.2, 0.35, 0.5], [0.2, 0.35, 0.5], 42],
    ease: smooth,
    ant: () => ({ walk: 0.9, happy: 1, carry: 1, look: [-0.3, 0.4, 0.8], scared: 0 }),
    spider: () => ({ visible: 0 }),
    mood: 'peaceful',
    caption: (u) => ['Every crumb is a feast.', Math.min(1, u * 1.4)],
  },
  {
    name: 'community',
    cam: [[0.4, 0.7, 1.8], [0.3, 0.65, 1.5], [0, 0.5, 0.1], [0, 0.5, 0.1], 38],
    ease: easeInOutCubic,
    ant: () => ({ walk: 0.3, happy: 1, carry: 0, look: [0.1, 0.55, -0.2], scared: 0 }),
    spider: () => ({ visible: 0 }),
    mood: 'peaceful',
    caption: (u) => ['Safe beneath the roots.', Math.min(1, u * 1.5)],
  },
  {
    name: 'omen',
    cam: [[0, 0.9, 2.6], [0, 1.1, 2.2], [0, 0.5, 0], [0, 0.7, -0.4], 46],
    ease: easeInCubic,
    ant: () => ({ walk: 0, happy: 0, carry: 0, look: [0, 0.8, -0.5], scared: 0.5 }),
    spider: () => ({ visible: 0 }),
    mood: 'storm',
    caption: (u) => ['Then the sky turns.', Math.min(1, u * 2)],
  },
  // ---------------- DISASTER + PREDATOR HALF ----------------
  {
    name: 'flood',
    cam: [[1.6, 0.6, 1.9], [0.7, 0.4, 1.4], [0.1, 0.45, 0.3], [0.1, 0.6, 0.2], 40],
    ease: easeInBack,
    ant: () => ({ walk: 0.4, happy: 0, carry: 0, look: [0.1, 0.7, -0.3], scared: 1 }),
    spider: () => ({ visible: 0 }),
    mood: 'storm',
    storm: 1, flood: 0.5,
    caption: (u) => ['The flood comes.', Math.min(1, u * 1.8)],
  },
  {
    name: 'alone',
    cam: [[0.9, 0.35, 1.2], [0.5, 0.3, 1.0], [0, 0.35, 0], [0, 0.5, -0.2], 36],
    ease: smooth,
    ant: () => ({ walk: 0, happy: 0, carry: 0, look: [0, 0.6, -0.4], scared: 1 }),
    spider: () => ({ visible: 0 }),
    mood: 'storm',
    storm: 1, flood: 1.0,
    caption: (u) => ['The nest is gone.', Math.min(1, (u - 0.15) * 1.5)],
  },
  {
    name: 'predator',
    cam: [[2.0, 0.5, 2.2], [1.2, 0.4, 1.7], [0.2, 0.5, -0.2], [0.15, 0.55, -0.4], 44],
    ease: easeOutBack,
    ant: () => ({ walk: 0.6, happy: 0, carry: 0, look: [-0.6, 0.5, 0.5], scared: 1 }),
    spider: () => ({ visible: 1, pos: [0.15, 0.55, -0.4], lunge: 0 }),
    mood: 'predator',
    storm: 0.6, flood: 1.0,
    caption: (u) => ['And something is hunting.', Math.min(1, u * 2)],
  },
  {
    name: 'chase',
    cam: [[1.0, 0.45, 1.6], [0.3, 0.35, 1.1], [0, 0.4, 0.1], [-0.1, 0.45, 0.2], 40],
    ease: easeInCubic,
    ant: () => ({ walk: 1, happy: 0, carry: 0, look: [-1, 0.5, 0], scared: 1 }),
    spider: () => ({ visible: 1, pos: [-0.4, 0.45, 0.1], lunge: 1 }),
    mood: 'predator',
    storm: 0.4, flood: 1.0,
    caption: (u) => ['Run.', u < 0.6 ? 1 : (1 - u) * 2.5],
  },
  {
    name: 'tragedy',
    cam: [[0.5, 0.4, 1.3], [0.3, 0.38, 1.1], [0, 0.4, 0], [0, 0.45, 0.05], 38],
    ease: easeInOutCubic,
    ant: () => ({ walk: 0, happy: 0, carry: 0, look: [0, 0.5, -0.2], scared: 1 }),
    spider: () => ({ visible: 1, pos: [0.05, 0.42, 0.02], lunge: 1 }),
    mood: 'dark',
    storm: 0.2, flood: 1.0,
    caption: (u) => ['No one is safe.', Math.min(1, u * 1.8)],
  },
];

export function buildTimeline(ctx) {
  const { ant, spider, forest, lights, director, setCaption } = ctx;

  const MIN_DIST = 1.6;
  function pull(p, l) {
    const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
    if (d >= MIN_DIST || d < 0.001) return p;
    const k = MIN_DIST / d;
    return [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k];
  }

  return {
    update(t) {
      const idx = Math.min(SCENES.length - 1, Math.floor(t / LEN));
      const u = (t - idx * LEN) / LEN;
      const s = SCENES[idx];
      const ease = s.ease || smooth;
      const sU = ease(u);

      const [rawAp, rawBp, al, bl, fov] = s.cam;
      director.shot(pull(rawAp, al), pull(rawBp, bl), al, bl, sU, fov);

      ant.set(s.ant ? s.ant(u, t) : {});
      spider.set(s.spider ? s.spider(u, t) : { visible: 0 });

      // Mood / weather / flood applied every frame so transitions are driven
      // by the scene (setters are cheap idempotent assignments).
      lights.setMood(s.mood);
      forest.setStorm(s.storm !== undefined ? s.storm : 0);
      forest.setFlood(s.flood !== undefined ? s.flood : 0);

      if (s.caption) {
        const [text, alpha] = s.caption(u);
        setCaption(text, alpha);
      } else {
        setCaption('', 0);
      }
    },
  };
}
