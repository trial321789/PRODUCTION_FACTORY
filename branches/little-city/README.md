# LITTLE CITY — THE GREAT PANIC

A 30-second miniature-city cartoon short: 720×1280, 30fps, 10 shots × 3s,
procedural Three.js geometry only — no external assets, no licences to worry
about. Same deterministic pipeline as `../THREE_LAB`: `renderAt(t)` timeline,
`?frame=N` single-frame capture, `window.__renderAt(t)` console scrubbing,
`window.__dbg` with all actors for debugging.

## The film

| Shot | Beat |
|---|---|
| S1 0–3s | Aerial establishing: the whole toy city wakes up (crowd strolls, ring-road car loops the park) |
| S2 3–6s | Street tracking: resident walks, a giant shadow sweeps the road, he freezes |
| S3 6–9s | **Scream close-up**: eyes bulge, pupils shrink, jaw drops, jumps backward, bin tips |
| S4 9–12s | Overhead panic: cyclist crashes over a bin, pedestrian slips, two collide and pile up |
| S5 12–15s | Policeman hero low-angle: points, blows whistle — shadow passes behind him |
| S6 15–18s | He turns, jaw drops, whistle falls, dives behind the parked car |
| S7 18–21s | Giant paw raises over the rooftops and presses into the park (buildings vibrate, lamps shake, dust) |
| S8 21–24s | Giant cat face tilts down over the city, nose approaching, pupils dilated |
| S9 24–27s | Wide reveal: it's an ordinary cat — walks away; crowd sheepishly emerges |
| S10 27–30s | Policeman proud again → tiny mouse runs past his feet → scream → **freeze frame** (actors clamp at t=29.4) |

## Hybrid assets (CC0)

Background buildings, cars, bins and street props (traffic light, hydrant,
stop sign, bus stop, park trees) come from the **CC0 GLB kit**
`kayquer/kit-cidade-lowpoly` cloned from GitHub into `assets/kit/models/`
(123 models, 6.3 MB; licence in `assets/kit/LICENSE.txt`). They are fitted
into the original procedural lots (height/footprint normalisation) with
procedural fallbacks on any load failure. The hero shop corner, roads,
lamps, trees, all characters, cat and mouse stay procedural — the
expression rig and paw-press staging depend on them. `city.ready` (GLB
loads) is awaited before the first frame so capture stays deterministic.

Tools evaluated for further improvement (see discussion): GSAP (free —
rejected: stateful tweens vs our exact-seek pure functions), physics
engines (rejected: authored cartoon timing > simulation chaos),
post-processing bloom (rejected: bright day scene + perf), MediaPipe
mocap repos (`motionbridge` MIT, `blender-kiln` MIT — parked: needs
filming/Blender, retarget mismatch for chibi rigs), Mixamo clip merging
(rejected: generic clips, static faces).

## Systems

- **Character rig** (`src/characters.js`): one reusable tiny-human rig —
  separate eye-whites/pupils (bulge, shrink, panic-dart), brows
  (fear/anger/one-brow confusion), mouth+jaw+tongue+teeth
  (scream/shock-O), head stretch/pull-back, body squash & stretch,
  tremble, freeze, arms shoot up / wave / point, walk/run/jump/fall/spin,
  crouch. Every param resets per `set()` call: expressions never leak
  between shots and capture is deterministic.
- **City** (`src/city.js`): seeded procedural diorama (7.6×10 base) —
  hero shop corner, ~16 buildings with instanced windows, crossroads,
  park with ring road + fountain, playground, moving ring car, parked
  cars, bicycle, lamps, benches, bins, trees, flowers, clouds, plus the
  giant shadow blob, landing dust, and building-vibration/lamp-shake.
- **Cat & mouse** (`src/cat.js`): procedural giant cute cat (actor paw
  with pink toe beans, whiskers, dilated pupils, blink, walk-away with
  glance-back) and the punchline mouse.
- **Timeline** (`src/timeline.js`): pure function of time — keyframed
  ground paths with finite-difference speed/yaw, per-scene camera keys
  with hard cuts, impact shake, freeze-frame clamp.

## Run / capture

```
python -m http.server 8735 --bind 127.0.0.1   # from this folder
# http://127.0.0.1:8735/            live looping preview
# http://127.0.0.1:8735/?frame=195  deterministic frame (t = frame / 30)
```

Key frames: aerial f45 · shadow freeze f150 · scream f195 ·
crash pile-up f320 · hero f405 · policeman fear f495 ·
paw raised f585 · paw press f620 · cat face f675 ·
reveal f765 · mouse f855 · freeze f885.

Performance: ~600 low-poly meshes + instanced windows/flowers, one
shadow-casting light (2048 map), shared geometries/materials, no
per-frame allocations in the hot path. Runs fine on integrated graphics
at 720×1280 capture.
