import * as THREE from 'three';

export const FPS = 30;
export const DURATION = 30;
const LEN = 3;

const v = (x, y, z) => new THREE.Vector3(x, y, z);

// "The Crumb" - an ant risks everything for one meal.
// cam = [startPos, endPos, startLook, endLook, fov]
const SCENES = [
  {
    cam: [[0, 0.55, 2.8], [0, 0.45, 2.2], [0, 0.24, 0], [0, 0.24, 0], 45],
    ant: () => ({ walk: 1, look: [0, 0.2, 1] }),
    spider: () => ({ visible: 0 }),
    caption: (u) => ['The forest floor is a battlefield.', Math.min(1, u * 2) * Math.min(1, (1 - u) * 3)],
  },
  {
    cam: [[0.8, 0.5, 1.6], [0.5, 0.4, 1.2], [0.2, 0.25, 0.4], [0.2, 0.25, 0.4], 42],
    ant: () => ({ walk: 0.2, happy: 1, look: [0.2, 0.3, 0.4] }),
    spider: () => ({ visible: 0 }),
    light: () => [0.8, v(0.2, 0.4, 0.4)],
  },
  {
    cam: [[1.0, 0.35, 1.5], [0.9, 0.85, 1.25], [0.2, 0.9, -0.5], [0.2, 0.9, -0.5], 42],
    ant: () => ({ walk: 0, scared: 1, look: [0.2, 0.9, -0.45] }),
    spider: () => ({ visible: 1, pos: [0.2, 1.0, -0.5] }),
    caption: (u) => ['Predator.', Math.min(1, u * 3)],
  },
  {
    cam: [[0.5, 0.5, 1.4], [0.4, 0.45, 1.15], [0, 0.3, 0.2], [0, 0.3, 0.2], 38],
    ant: () => ({ walk: 0, scared: 1, look: [0.15, 0.7, -0.3] }),
    spider: () => ({ visible: 1, pos: [0.15, 0.7, -0.3] }),
  },
  {
    cam: [[1.6, 0.55, 1.9], [0.8, 0.5, 1.4], [0.2, 0.25, 0.2], [0.2, 0.25, 0.2], 44],
    ant: () => ({ walk: 0.5, scared: 1, look: [-0.4, 0.3, 0.6] }),
    spider: () => ({ visible: 1, pos: [0.2, 0.35, 0.3], lunge: 1 }),
    caption: (u) => ['Run!', u < 0.7 ? 1 : (1 - u) * 3],
  },
  {
    cam: [[1.8, 0.4, 1.2], [-1.2, 0.4, 1.2], [0, 0.3, 0], [0, 0.3, 0], 42],
    ant: () => ({ walk: 1, scared: 0.6, look: [-1, 0.3, 0] }),
    spider: () => ({ visible: 1, pos: [0.1, 0.35, 0.1] }),
  },
  {
    cam: [[0.6, 0.4, 1.1], [0.5, 0.35, 0.95], [0, 0.2, 0], [0, 0.2, 0], 40],
    ant: () => ({ hidden: 1, scared: 1 }),
    spider: () => ({ visible: 1, pos: [-0.8, 0.4, 0.2] }),
    caption: (u) => ['...', Math.min(1, u * 2)],
  },
  {
    cam: [[0.9, 0.5, 1.6], [0.6, 0.45, 1.3], [0.2, 0.25, 0.4], [0.2, 0.25, 0.4], 42],
    ant: () => ({ carry: 1, happy: 1, walk: 0.6, look: [0.2, 0.25, 0.4] }),
    spider: () => ({ visible: 0 }),
  },
  {
    cam: [[0, 0.8, 3.2], [0, 2.2, 4.6], [0, 0.6, 0], [0, 0.6, 0], 46],
    ant: () => ({ carry: 1, walk: 0.8, happy: 1 }),
    spider: () => ({ visible: 0 }),
  },
  {
    cam: [[0.7, 0.5, 1.4], [0.5, 0.4, 1.1], [0, 0.2, 0.3], [0, 0.2, 0.3], 40],
    ant: () => ({ carry: 0, happy: 1, walk: 0 }),
    spider: () => ({ visible: 0 }),
    caption: (u) => ['Every meal is a battle.', Math.min(1, u * 2)],
  },
];

export function buildTimeline(ctx) {
  const { ant, spider, forest, lights, director, setCaption } = ctx;

  // Never let a shot get closer than this to its subject.
  const MIN_DIST = 2.0;
  function pull(p, l) {
    const d = Math.hypot(p[0] - l[0], p[1] - l[1], p[2] - l[2]);
    if (d >= MIN_DIST || d < 0.001) return p;
    const k = MIN_DIST / d;
    return [l[0] + (p[0] - l[0]) * k, l[1] + (p[1] - l[1]) * k, l[2] + (p[2] - l[2]) * k];
  }

  function update(t) {
    const idx = Math.min(SCENES.length - 1, Math.floor(t / LEN));
    const u = (t - idx * LEN) / LEN;
    const s = SCENES[idx];

    const [rawAp, rawBp, al, bl, fov] = s.cam;
    director.shot(pull(rawAp, al), pull(rawBp, bl), al, bl, u, fov);

    ant.set(s.ant ? s.ant(u, t) : {});
    spider.set(s.spider ? s.spider(u, t) : { visible: 0 });

    if (s.light) {
      const [intensity, pos] = s.light();
      lights.setWarm(intensity, pos);
    } else {
      lights.setWarm(0, null);
    }

    forest.setSwarm(0);

    if (s.caption) {
      const [text, alpha] = s.caption(u);
      setCaption(text, alpha);
    } else {
      setCaption('', 0);
    }
  }

  return { update };
}
