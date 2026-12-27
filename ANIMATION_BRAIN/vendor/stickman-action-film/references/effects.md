# Effects, the city's answer, light

Read this before you write or change `src/film/62_moments.js` or `42_stage.js`.

**The rule above all others:** an effect shows what a body did. If you remove the figure and the effect still looks interesting, it is too
much. Viewers of the first version asked for better movement and explicitly *not* for more particles or glow.

1. [What a hit brings by itself](#1-what-a-hit-brings-by-itself)
2. [Building blocks](#2-building-blocks)
3. [What the fight does to the city](#3-what-the-fight-does-to-the-city)
4. [Hooks](#4-hooks)
5. [Writing your own effect](#5-writing-your-own-effect)
6. [Sizes that worked](#6-sizes-that-worked)
7. [Cost](#7-cost)

## 1. What a hit brings by itself

`hit()` creates star, small flash, sparks along the force, recoil of both bodies, shake, push-in, colour fringe, light on the scenery and,
if asked, refraction ring, lightning, ground dust, impact frames. Add something in `62_moments.js` only when the place answers: stones,
dust, water, glass, a wall.

Footsteps raise dust and splash on a wet road by themselves; landings do it more strongly.

## 2. Building blocks

All in `engine/60_effects.js`. `pos` is `[x, y, z]` (y up is negative) or a function that returns it. `life` in seconds.

```js
sparks(t, pos, dir, { n, sp, spread, col, life, w })          // streaks that fall and bounce
debris(t, pos, { n, sp, up, size, dir, life, sx })            // stones with gravity
dustPuff(t, pos, { n, vx, vy, size, life, a, sp })            // a cloud pushed in a direction
dustRing(t, x, z, { R, n, life, size })                       // dust running outwards on the road
groundRing(t, x, z, { R, life, col, w, dust, amp })           // the same with a faint light and refraction
ring(t, pos, { R, life, amp })                                // refraction of the air, no drawn circle
shock(t, pos, R, life, amp)                                   // refraction only
flash(t, pos, r, col, life)   star(t, pos, dir, r, col)       // short, small
zaps(t, pos, { n, R, life, w, dir })                          // short lightning round a point
boom(t, pos, r, col)                                          // explosion of an energy ball
light(t0, t1, T => [x, y, z, radius, colour, strength])       // light on scenery, not on the figures
shake(t, pixels, dir, decay, frequency)
teleport({ t })                                               // slit of light, sparks, dust
ghosts([ZERO], t0, t1, step, life, alpha)                     // after-images; only for dashes
CA.push({ t, a, d })   SKYF.push([t, strength, x])   SPEED.push({ t0, t1, a, ang })
```

Bigger energy: `beam(a, b, r, col, T, seed)`, `chargeOrb`, `drawOrb`, `shot(tf, hand, target, tHit, tEnd, size)` (a thrown ball that
follows world time and so freezes with it), `hole` (black sphere), `swirl` (vortex), `groundBlast` (rolling wall of dust).

Colours: `COL.z zh zd` ZERO's colour, bright, deep; `COL.v vh vd` VOID's; `COL.w` white; `DUST SMOKE HAZE`. Mix any other colour of a fighter as if he were
still blue or red and write `dye('z', [20, 84, 150])` or `dye('v', '#1a0309')`: it follows `PAINT`. A fixed blue is the reason why a recoloured hero stays half blue.

## 3. What the fight does to the city

In `42_stage.js`:

```js
quake(t, x, strength, radius)                         // stones hop and roll, lamp posts whip, cloth and rain are pushed
fissure(t, x, z, length, rays, seed, col, life, { grow, hot })   // cracks that glow and stay
buckle(t, x, z, R, plates, seed, strength)            // plates of road lift, rock back and stay tilted
SLABS.push(new Slab(x, width, height, z0, z1, seed, crossT(VOID, xThrough, t0, t1), direction))
                                                      // a wall that breaks in the moment the body passes xThrough
LIFT.push([strengthCurve, x, radius, height])         // rubble floats
STAGE.crater = T => radius    STAGE.glass = [[t, x, strength]]    STAGE.wet = T => true
STAGE.tower = { x0, x1, h, z0, z1, until }            // a high block, its face can be run up
STAGE.shaking  STAGE.falling  STAGE.razed  STAGE.cleared  STAGE.noRock  STAGE.dust
```

Consequences stay: cracks, tilted plates and broken walls remain visible in later shots. That gives the fight a history.

## 4. Hooks

`engine/12_slots.js` lists all of them with neutral defaults. The most useful:

- `HOOK.look(ch, T)` returns `{ inside: 1 }` (dark against a light behind him) or `{ gone: 0..1 }` (dissolves)
- `HOOK.extras(T)` more performers, for example clones: `[{ J: joints, draw() }]`. Joints from a hidden `Char` with one pose
- `HOOK.lens(T, lens)` bends light round a point, `HOOK.skyHole` tears a vortex into the clouds
- `HOOK.tremor(T)` continuous trembling of the camera while power builds up
- `HOOK.ink(T)` your own impact frames, `HOOK.insert(T, shot)` a painted close-up, `HOOK.heat(T)` whose body makes the air shimmer

## 5. Writing your own effect

```js
fx(7.62, .3, 0, (T, a, u) => {                       // start, life, layer 0 behind / 1 in front, painter; a seconds, u 0..1
  const p = ZERO.pos(7.62, AA);                      // joint in world units, never a fixed screen position
  if (!pj(p[0] + 30, p[1], p[2])) return;            // project: PX PY on screen, PS size, false behind the camera
  add(); glow(PX, PY, 190 * PS * (1 + u), COL.z, .4 * (1 - u)); norm();
});
```

- `add()` switches to additive light, `norm()` back. Always end with `norm()`.
- Everything from `T`, `a`, `u` and `h2(i, seed)` / `rr(seed, i, from, to)` / `noise(T, seed)`. No `Math.random()`, no state between frames.
- The fifth argument `true` makes the effect run in film time; without it, it slows down with the world.
- Effects are painted in the order in which they are written.
- Paint every polygon with `outline(points); ctx.fill();`, never with your own `moveTo`/`lineTo` loop: thin or folded outlines can take
  the graphics card down (`mistakes.md`, section 6). Outlines with curves: `ctx.beginPath(); safe(x, y);` and then the path.
- Many thin trails in a loop: `bundle(() => { for (...) taper(points, width, colour, alpha); });` paints them together, safe and faster.
- Pictures painted in advance go into `SPR` on demand: `const s = SPR.mine || (SPR.mine = paintIt())`.

## 6. Sizes that worked

| Thing | Size | Life |
| --- | --- | --- |
| star at contact | radius 17 + 23 x strength units (a head has 12) | .034 s + 40 % of the freeze |
| flash | 20 + 26 x strength | .06 s + 40 % of the freeze |
| sparks | 7 to 22, 800 to 1700 units/s | .25 to .5 s |
| dust of a landing | radius 140 light, 300 heavy, 1350 the arrival of VOID | .9 to 2 s |
| energy ball | radius 12 to 20 | follows its flight |
| lightning on the body | 2 to 3 arcs, new every 1/30 s | while power is over .8 |

Rain, embers and dust motes run all the time at low strength; they give depth and are never noticed.

## 7. Cost

On an integrated graphics chip a frame has about 16 ms. Cheap: `drawImage` of small sprites, filled polygons, a few strokes. Expensive:
gradients created per frame, wide strokes with round ends, `shadowBlur`, `filter`, blur of the whole canvas, clip regions, hundreds of
`save`/`restore`. After adding something, measure the scene: `node tools/speed.mjs 80-86`.
