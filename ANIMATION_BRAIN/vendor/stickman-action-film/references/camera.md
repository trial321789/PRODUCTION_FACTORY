# Camera, cutting, look, lettering

Read this before you write or change `src/film/72_shots.js`, `76_inserts.js`, `78_tall.js` or the picture grade.

1. [A shot](#1-a-shot)
2. [Framing numbers](#2-framing-numbers)
3. [Moves that work](#3-moves-that-work)
4. [Cutting](#4-cutting)
5. [Impact frames, shake, push-in](#5-impact-frames-shake-push-in)
6. [Focus, motion blur, layers](#6-focus-motion-blur-layers)
7. [Colour and weather](#7-colour-and-weather)
8. [Title, inserts, end card, poster](#8-title-inserts-end-card-poster)
9. [The tall version](#9-the-tall-version)
10. [Checking](#10-checking)

## 1. A shot

```js
S(7.34, 'chamber', (T, u, a) => ({ x: L_(-36, -6, E_.inQ(u)), y: -122, z: L_(3.4, 3.8, u), f: 1250, eye: -44,
                                   yaw: L_(-.5, -.28, u), r: .06, mo: [1300, 400, 340] }));
```

`T` film second, `u` 0 to 1 through the shot, `a` seconds since its start. A shot lasts until the next one starts. The first
one starts at 0, the list has to run forwards. Every value has a default, so `() => ({ x: 200, z: 2 })` is a complete shot.

| Value | Meaning |
| --- | --- |
| `x y tz` | the point the camera looks at. **Here y up is negative**: a chest is at -120, a head at -165, the road at 0 |
| `z` | size: 804 / z units of height fit between the cinema bars |
| `f` | lens. 900 to 1100 wide, 1400 normal, 2200 to 3500 long, 5000 for eyes |
| `eye` | height of the camera (-14 lies on the road, -110 chest height). Or `hz`: horizon in pixels below the middle |
| `yaw` | orbit in radians: + moves the camera to the right side. -1.2 looks over ZERO's shoulder at a VOID who stands to the right |
| `r` | tilt in radians (.03 to .12; more only on the wall run) |
| `mo` | place and size of the moon `[x, y, radius]` in the 1920 x 1080 frame (default `[960, 330, 200]`: small and in the middle, so say it) |
| `hh` | strength of the hand-held movement in pixels (default 4, 0 = tripod, 10 = running operator) |
| `dof` | blur of the distance; default grows with z. `zb` `vb` soften ZERO or VOID |
| `fg` | dark foreground passes the lens; only while travelling |
| `no` | leave one fighter out: `no: VOID` |
| `qb` | depth of the wall behind a tracking shot (about 640), so that it streaks with the right speed |
| `rb` | radial blur, for zooms |
| `pro` | near ruins at the edges |

Helpers: `L_` linear mix, `E_` easings, `ss(a, b, T)` soft step, `C([second, value, easing], ...)` curve, `cv({...})` a shot out of curves,
`zs(T)`/`vs(T)` smoothed place of ZERO/VOID, `midOf(T)` middle of both, `headOf(ch, T)`, `ZERO.pos(T, HA)` any joint.

## 2. Framing numbers

| Picture | z | f | eye |
| --- | --- | --- | --- |
| Whole city, two tiny figures | .6 to 1 | 1400 | -150 to -400 |
| Both fighters, tension | 1.6 to 2.4 | 1900 to 2400 | -34 to -60 |
| Exchange of blows | 3.0 to 3.8 | 2200 to 2800 | -85 to -110 |
| Heavy blow, low and wide | 3.4 to 4 | 1000 to 1300 | -14 to -44 |
| Waist up, waiting | 4.5 to 5.5 | 2600 to 3600 | -90 to -120 |
| Head | 8 to 9 | 5000 | via `headOf` |
| Eyes | 15 to 20 | 6000 | via `headOf` |

A fighter should fill 60 to 85 % of the height in a fight. Leave a little more room in the direction of the blow than behind it.

## 3. Moves that work

- **Push in slowly while somebody waits** (z + .3 to .6 over the shot). Stillness with a tiny move is stronger than a still frame.
- **One take for one exchange:** `cv` with curves for z, f, eye and yaw, so that the camera drifts round while the blows fall.
- **Low and wide for the big blow,** long lens for the technical exchange before it. The change of lens is felt as a change of danger.
- **Run with him:** `x: vs(T, .06)[0] - 30` with yaw -1.2 looks straight at the runner.
- **Stop following at the blow.** Let the thrown body leave the frame, cut to a shot that catches it.
- **Bullet time:** the world runs at 5 %, the camera orbits from yaw -.3 to 2.35 around the head.
- **The wall as road:** roll the camera to -1.24 while he runs up the tower.
- **Two figures far apart:** extreme wide (z .62), then hands, eyes, hands, eyes, then a pull-out.

## 4. Cutting

- Cut on the movement: the next shot starts while the move of the last one is still going on, at the same place in the picture.
- Keep one side: ZERO enters from the left, VOID from the right. If you cross the line, do it inside a camera move.
- Shot length: exchanges .5 to 1.1 s, heavy single blows 1 to 1.6 s, quiet pictures 2 to 4 s. A series of seven teleport strikes takes one
  angle for every two or three blows, not one for each.
- Never two shots with nearly the same size and angle in a row.
- `whip(second, x, y, length)` joins two shots by a whip pan (`whip(1.1, 1300, 0, .06)`): the first is thrown out of the frame, the next
  arrives still moving. One per scene is enough.
- `SPEED.push({ t0, t1, a: .3, ang })` adds speed lines along a direction (`ang` in radians; `rad: 1` = towards the viewer). Short.
- `WIPES.push({ t, d, s })` lets a dark column pass and hides a cut.

## 5. Impact frames, shake, push-in

`hit(..., { frame: 1 | 2 | 3 })`: 1 = light then colour, 2 = dark then colour, 3 = colour only. They last 34 to 70 ms, are cropped around
both bodies and drawn as cut-outs with brush strokes along the force. In 90 seconds the film has nine. Each one counts as a flash.

`shake(second, pixels, [x, y], decay, frequency)`: 15 for a good blow, 26 for a landing, direction = direction of the force. `hit` already
does it. `ZOOMP` (short push-in) and `CA` (colour fringe) are set by `hit` from its strength.

## 6. Focus, motion blur, layers

Scenery and performers are painted on two canvases. The finishing shader smears the scenery with the speed of the camera during 1/62 s,
softens the distance, adds heat, refraction, bloom, grain and the cinema bars. Performers stay sharp; fast limbs are painted with seven
sub-frames (`smear`). Consequences:

- What belongs to the performers (dust they raise, stones they throw) goes to effect layer 1, light and dust behind them to layer 0.
- A tracking shot along a wall needs `qb`, otherwise the wall streaks too slowly.
- With `dof` and `vb` the camera can pull focus from one fighter to the other: see shot `cast`.

## 7. Colour and weather

`GRADE` in `42_stage.js` (or `72_shots.js`), all of them curves over film time: `red sat dawn cool fade white storm moon rain`. Rules from the
film: violet night with a red moon as the base; blue comes only from ZERO, red only from VOID; when one of them dominates a scene, the
whole picture leans his way (`red`, `cool`). Take the colour out (`sat` .05) when time stops and keep the hero blue. Let the storm grow
towards the end. Rain makes everything heavier, use it for one stretch.

`SKYF.push([second, strength, x])` lightning in the clouds, `STAGE.*` for what the fight does to the city (see `effects.md`).

## 8. Title, inserts, end card, poster

- `HOOK.title = T => titleLine(T, [from, to], 'ONE STRIKE', height, gap, centreX, top, halo, stroke)`: drawn letters that tear in and out.
  A to Z, 0 to 9 and simple punctuation exist. A letter that is missing is reported by the build check.
- `HOOK.insert = (T, shot) => { if (shot.fist) ... }`: a close-up painted over the scene (a closing fist, a hand). Give it its own shot with a
  flag.
- `HOOK.card = T => cardPage(T, [[text, y, second, height, gap, colour], ...], fadeOut)` from `CREDITS` on.
- `HOOK.poster = { t, draw }`: the still behind the play button. Choose a frame with sky where the title goes.
- In the tall version stack the words: `VIEW` is the visible window; see the starter.

Text: few words. A title of one second, one thought at the end.

## 9. The tall version

The same film is framed again for 9:16, frame by frame, from where the fighters really are. No cropping. Directions per shot name in `FR`
(`78_tall.js`); without an entry both fighters are kept in the window automatically.

```js
Object.assign(FR, { charge: { who: 'v', w: 960 }, open: { wmax: 1560 }, release: { r: -.42, wmax: 1560 } });
```

`who` whom to keep (`z`, `v`, or a letter from `HOOK.points`), `w` width of the window in units of the wide frame (a number or
`[from, to]`; 780 close, 1080 normal, 1560 very wide), `wmax` automatic but not wider, `cx cy` fixed centre, `dx` shift, `an` how far down the
subject sits, `r` extra roll, `sx sy sw` smoothing in frames.

Decide for each shot with a lot of distance: follow one (`who: 'z'`), or roll the camera so that both fit on the diagonal. Keep faces and
contacts out of the lowest fifth and the right edge: apps draw their buttons there.

## 10. Checking

```
node tools/frames.mjs --shots                 two frames of every shot
node tools/frames.mjs --shots --tall          the same in 9:16
node tools/frames.mjs 7.3:8.2:.05 --cols 6    fine steps round a blow
node tools/frames.mjs 7.62 --width 1600       one frame large
```

Ask of every frame: Where do I look first? Are both heads in the picture? Do I see the contact? Which way does the force go? Is there a
reason for this angle? Look at the sheet as a whole too: sizes and angles must alternate.
