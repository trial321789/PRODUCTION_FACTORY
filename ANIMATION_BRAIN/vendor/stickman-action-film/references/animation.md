# Animation: body, poses, choreography, contact

Read this before you write or change `src/film/32_fight.js`, `34_state.js` or a pose.

1. [How the figures work](#1-how-the-figures-work)
2. [Pose notation](#2-pose-notation)
3. [Keys: `k(second, pose, options)`](#3-keys-ksecond-pose-options)
4. [Ready-made moves](#4-ready-made-moves)
5. [Hits](#5-hits)
6. [Distances that work](#6-distances-that-work)
7. [Slow motion, freezes, two clocks](#7-slow-motion-freezes-two-clocks)
8. [Acting: eyes, breath, power](#8-acting-eyes-breath-power)
9. [Choreographing a fight](#9-choreographing-a-fight)
10. [Pose library by use](#10-pose-library-by-use)
11. [Checking](#11-checking)

## 1. How the figures work

A figure is a real three-dimensional skeleton (pelvis, three-part spine, collarbones, ball joints, hinges, heel, ball of the foot,
toes), drawn as a flat dark silhouette with a rim light. You write key poses; the rig computes the joints, moves hips before chest
before hands, keeps planted feet on the road, bends arms and legs so that contacts really touch, and adds springs for drag, overshoot
and recoil. The result is baked at 120 poses per second when the page loads (1 to 2 seconds for 90 seconds of film) and is a pure
function of film time: pausing, seeking and exporting always give the same picture.

- Units: a fighter is about 175 units tall (`S` = 1). ZERO has `S` 1, VOID 1.12. `SIZE` and `PAINT` in
  `film/05_facts.js` change height, thickness and colour of both, `engine/22_moves.js` the blades. .88 against 1.34 is a
  small one against a giant. Decide it before the choreography: distances depend on it.
- World: `x` right, `y` height (in keys: positive up), `z` depth (positive away from the viewer). The road is y = 0.
- `yaw` 0 looks right, 180 looks left, 90 looks at the viewer, 270 away.
- Side **A is the right hand side of the body, B the left**. ZERO leads with B, VOID with A (southpaw), so they face each other with open
  stances.

## 2. Pose notation

A pose is an object. Hands and feet are placed in **body space `[forward, up, side]`**, measured from the pelvis; side + is towards A.
Angles in degrees: `[turn, lean, tilt]`, turn + towards side A, lean + forward, tilt + towards side A.

| Key | Meaning |
| --- | --- |
| `h` | height of the pelvis: 105 standing, 90 guard, 60 deep, 32 on the ground |
| `hp` `ch` `hd` | hips, ribcage, head `[turn, lean, tilt]`. The difference between hips and ribcage is the power of a pose |
| `FA` `FB` | planted foot `[forward, side, toes out, heel lift]` |
| `LA` `LB` | free leg by direction `[thigh, shin, toe angle, knee direction?]`, each direction `[f, u, s]` |
| `la` `lb` + `ka` `kb` + `toe` | free leg by ankle position, knee direction, `[toe A, toe B]` |
| `a` `b` + `ea` `eb` | hand position, and how far the elbow is swung out (28 normal, 10 hanging, 60 to 90 hooks) |
| `aa` `bb` | arm by direction `[upper arm, forearm]` |
| `g` | grip `[A, B]`: 0 fist, 1 open, 2 palm pushed forward |
| `sa` `sb` | direction of the blades |
| `sq` | squash and stretch of the spine (1 normal, .9 squashed) |
| `lk` | how much the head follows the opponent (1 fully, .1 hardly) |
| `tn` | muscle tone: .8 normal, .3 limp, 1 rigid |

A pose reference in a key is `'name'`, `'~name'` (mirrored) or `['name', { changes }]`. Setting a leg or arm in the changes replaces the
other way of describing it. New poses: `defP({ myPose: { ... } })` in `32_fight.js`.

A straight punch ends about 98 forward of the pelvis at shoulder height (`a: [98, 79, 0]`), a stretched kicking leg about 110.

Try a pose before you use it:

```
node tools/poses.mjs --try "['guard',{ch:[20,-10,0],a:[60,40,10]}]"
node tools/poses.mjs guard 'jab*' '~cross'
```

## 3. Keys: `k(second, pose, options)`

```js
ZERO
  .k(2.87, 'crossW', { x: -26 })                      // wind-up
  .k(2.94, 'cross', { x: -8, hit: 1, step: 'B' })     // contact: arrives fast, stops dead, front foot steps in
  .k(3.0, 'crossP', { x: -4 });                       // follow-through
```

Values hold until they are given again. Between keys the motion flows (cubic curves, flat at turning points).

| Option | Meaning |
| --- | --- |
| `x z y yaw ln tl tw` | place, height of the pelvis (only in the air), facing, whole-body lean, roll, twist |
| `dx turn flip roll twist` | the same relative to the key before: `flip: 360` is a somersault, `turn: -360` a spin |
| `hit: 1` | arrive at full speed and stop: for every strike. A number other than 1 sets the arrival slope |
| `d: .3` | hold the previous pose until .3 s before this key, then move |
| `step: 'A'` `'B'` `'AB'` | these feet take a real step to their new place |
| `pin: 'A'` `'B'` | this foot stays nailed down and the body travels over it (kicks, push-off) |
| `sk: 1` | feet slide (being pushed back, braking) |
| `keep: 15` | a planted foot stays where it is if the new place is closer than this |
| `air: 1` | leaves the flight path alone; `nofoot` feet do not stick to the ground; `land` height comes from the pose again |
| `cut: 1` | jump to this place without motion (camera cut); `tp: 1` the same as a visible teleport |
| `e ex ey ez er` | named easing for pose, x, height, depth, rotation: `'inQ' 'outC' 'ioS' 'inE' 'outE' 'back' 'anti'` |
| `i o` | slope in and out of this key (1 = straight on, 0 = flat, over 1 = overshoot) |
| `arc` | extra height of the path between two keys |
| `sw` | how high the stepping foot is lifted |

`ZERO.over.push([from, to, (T, f) => { ... }])` changes the body root in every frame (trembling, being swung round).

## 4. Ready-made moves

```js
run(VOID, 1.1, 1.84, 560, 205, { n: 2 });        // sprint from x 560 to 205 in two strides
walk(ZERO, 30.16, .47, 4, -352, -1);             // from second 30.16, .47 s a step, 4 steps, from x -352 to the left
wallRun(ZERO, 41.52, 42.44, 2250, 3090, 4);      // up the face of STAGE.tower
```

`run` needs a key right before it (a dash pose) and right after it. One stride covers about 340 units; .3 to .4 s per stride is a sprint.

## 5. Hits

`hit(second, who, limb, target, direction, options)` is the heart of the engine. One line gives the freeze, moves the limb exactly onto
the target, throws the other body, starts sparks, shake, light, impact frames and tells the sound list what happened.

```js
hit(2.94, ZERO, 'HA', MID, [1, -.1], { pw: .5, stop: .035, snd: 'punch' });
hit(7.62, ZERO, 'FA', LOW, [1, -.15], { pw: 1, stop: .11, frame: 1, snd: 'kick', col: 'b', ring: 1, zap: 1, pre: .08, post: .3, rc: 1.2 });
```

- limb: `HA HB` hands, `FA FB` feet, `EA EB` elbows, `KA KB` knees. target: joint of the other one (`HEAD NECK MID LOW HIP`), a function
  `T => [x, y, z]` (for example `mid(ZERO, WA, WB)` between the crossed wrists) or `null` with `point: [x, y, z]`.
- `pw` strength 0 to 1, `stop` freeze in seconds (.03 jab, .05 punch, .07 to .11 heavy), `frame` 1, 2 or 3 = which impact frames,
  `ring` refraction ring, `zap` lightning, `ground` dust ring and stones, `col` `'b'` blue `'r'` red `'w'` white, `rc` how hard the target
  is thrown (default `pw`), `back` recoil of the striker, `pre`/`post` how long the limb is guided before and after, `off` distance kept
  from the target joint, `snd` kind (`punch jab kick heavy clash sword grab shatter`).
- `blade(second, direction, { vb: 'A' | 'B' })` for sword contact; the clash point is where the blades really cross.

A blow that works has five keys: **wind-up, contact, follow-through** for one body and **contact pose, thrown pose** for the other. The
first reaction key of the victim lies at least `stop + .08` s after the hit.

## 6. Distances that work

Place both pelvises, then let the contact solver do the last units. `x` of the striker, `x` of the target (both on z = 0):

| Blow | Striker | Target | Gap |
| --- | --- | --- | --- |
| cross to the chest | `cross` -8 | `vhookF` 108 | 116 |
| hook to the head | `hook` 16 | `vgasp` 108 | 92 |
| jab into a palm | `jab` 156 | `vparry` 300 | 144 |
| cross on forearms | `cross` 176 | `vblock` 304 | 128 |
| spinning elbow | `elbowS` 246 | `vblockR` 340 | 94 |
| roundhouse to the head | `rh` 34 | `vopen` 120 | 86 |
| side kick to the belly | `sideK` -72 | `vgasp` 54 | 126 |
| side kick, long | `sideK` -284 (yaw 180) | `vgasp` -404 | 120 |
| push kick | `vteep` 352 | `xguard` 226 | 126 |
| hammer on crossed arms | `vham` 338 | `xblock` 238 | 100 |
| fist against fist | `cross` 150 | `vcross` 366 | 216 |

VOID is 12 % larger: add that when you swap roles. If `check.mjs body` says "short 6.3", move the striker 6 to 8 units closer.

## 7. Slow motion, freezes, two clocks

- `SLOW.push([from, to, speed, ramp])`: `[7.38, 7.56, .3, .05]` runs at 30 %. A fifth value 1 slows only the world and VOID, ZERO keeps
  moving: that is how time stops around him.
- Every `hit` with `stop` freezes both bodies for that long. Heavy blows want .07 to .12 s, a jab .03 s.
- Keys are written in **film seconds**, not in body time. Leave room: during slow motion less happens per second.

## 8. Acting: eyes, breath, power

`34_state.js` holds ten curves (`C([second, value, easing?], ...)`): visibility `zVis vVis`, power `zPow vPow` (aura, veins), glow of the
eyes `zEye vEye`, final form `zUlt vUlt`, blades `zSword vSword`; and the moods: `[second, openness, slant, blend]` with openness .3
nearly shut to 1.5 wide open, slant -.2 sad, .3 calm, 1.4 furious.

Eyes narrow before a blow and go wide with surprise within .05 s. `ZERO.breath = C([0, .7], [5, 1.8])`: calm .7, exhausted 2.4. `lookAt`
and `lk` let a figure look away from the opponent: at the ground, at its hand, into the distance. Small things carry the quiet scenes.

## 9. Choreographing a fight

1. **Write down what each side wants and how they fight.** ZERO is precise, waits, slips and answers. VOID is heavy, comes forward,
   breaks things. If you can swap the two and nothing changes, there is no choreography yet.
2. **Set the accents on the time line first** (they become the accents of the music), then fill the way there.
3. **One idea per exchange,** never the same way of coming together twice: straight clash, slip, sweep, wall, throw, chase, waiting.
4. **Phrase it:** tension, attack, answer, consequence, breath. After three to six blows somebody must be out of balance, on the ground
   or far away, and the picture needs a second of rest.
5. **Use the place.** Somebody steps on a pillar, flies through a wall, stands in the rain. The surroundings answer with cracks, dust,
   glass, swinging lamps.
6. **Let blows miss.** Two misses make the third count.
7. **End it with the cleanest blow,** not with the busiest one: long wait, short contact, silence, consequence.
8. **Then the quiet picture** that says what it meant.

Tempo from the film: a fast exchange has a contact every .15 to .4 s and lasts under 1.5 s. Heavy single blows need .4 s of wind-up and
.8 s of consequence. A 12 second film carries one exchange, one breath, one final blow. 90 seconds carry ten scenes of 8 to 12 seconds.

## 10. Pose library by use

241 poses; see them all in `docs/poses.png` or with `node tools/poses.mjs all --out poses.png`. Names starting with `v` are VOID's build
and temper, but any figure can take any pose.

- **Standing, waiting:** stand guard low ready calm weary stag, vguard vlow vtall vrise vlook vglance
- **Challenging:** beckon beckonF smirk glare, vneckA vneckB vcrush vraise vrage vorder vcomm
- **Running, walking, starting:** runA runAo runAf, vrunA vrunAo vrunAf, dashW dashO vdashO, wkA wkP wkO, vstep
- **Punches:** jabW jab crossW cross crossP hook upW up elbowS spinT ajab across aup ahook (a = in the air), vcrossW vcross vcrossP vhookW
  vhook vhookF vbackW vbackF
- **Kicks:** sideW sideC sideK sideF rhW rh bkickW bkick hookKW hookK axeW axe flashW flash torW tor fkneeW fknee kneeB sweepW sweep,
  vteepW vteep vrhW vrh
- **Two-handed blows:** hamW ham, vhamW vham vland vthree vdhW vdh
- **Blocking, evading:** xblock xblockK xguard slip slipW duck leanM leanE dodgeS dodgeD dodgeB limbo, vparry vblock vblockR vshield
- **Air:** launchW launch rocket hopW aerial flipT flipO tuck flyW flyP, vjump vairG vhover vlaunch vascend descend vdrop
- **Being hit, falling:** caught swung thrown limpA limpB prone, vgasp vfold vfly vlie vopen vhitL vhitR vhitB vtumb
- **Getting up, on the ground:** push1 knees rise1 rise2 kneel kneelL kneelR kneelD kneelF kneelU, vkneelD
- **Walls:** wallA wallB wallP wland wpush
- **Energy:** gather powerup charge beamW beam beamH burstI burst ultra ultraU ultraS, vcharge vbeam vthW vth vpush vcast vshock
- **Swords:** swL swD swS swP swB swF swE swK, vbl0 vbl1 vxg vpar vthr vsl vlock vsc vswipe

Endings: `W` wind-up, `P` or `F` follow-through, `o` push-off, `f` flight, `K` kneeling or strained variant.

## 11. Checking

```
node tools/poses.mjs --strip 2.4:3.7:.06                       motion strip, side view
node tools/poses.mjs --strip 2.4:3.7:.06 --view frontV         from the front, following VOID
node tools/check.mjs body                                      blows that miss, sliding or sinking feet, jerks
```

Look at strips of every exchange before you place a camera. Read `body` like this: `FAIL short 12.4` must be repaired; a `note` about a
sliding foot is often wanted (being pushed) and about a jerk usually sits exactly on a contact.
