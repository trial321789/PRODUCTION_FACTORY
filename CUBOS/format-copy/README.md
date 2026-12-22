# Same Character, Every Scene — Copy vs Ours

Two 14-second portrait demos (720×1280 @30fps) in the format of the
reference tutorial ("How to Make 3D AI Animation for FREE", 3D Animations
Daily): build a character from code primitives, then reuse the same
character/file across swapped environments with bold kinetic captions.

## `../style_copy/` — the copy

Blocky policeman (square head, box torso, cylinder limbs) built part by
part on a teal void with pop-in labels (LEGS → BODY → HEAD → cap), hook
checklist pills ("✗ BLENDER / ✓ JUST SENTENCES + CODE"), then the same
character in **BEACH → SPACE (helmet prop) → KITCHEN → RAIN (umbrella)**
with white pill scene labels and kinetic bottom captions. Flat
`NoToneMapping` look. Original character in that construction style —
no assets or code taken from the video.

## `../ours_version/` — ours

Identical structure/timing/environments, but the character is the Little
City policeman rig (`../src/characters.js`): bulging/shrinking pupils,
brows, jaw+tongue+teeth, blush, squash-and-stretch drop-in build,
wonder face in space, fear crouch in rain. Environments reused from
`style_copy/src/envs.js` at 0.32 scale.

## Run

From the LITTLE_CITY folder: `python -m http.server 8738 --bind 127.0.0.1`

- Copy:  http://127.0.0.1:8738/style_copy/
- Ours:  http://127.0.0.1:8738/ours_version/
- Deterministic frame capture works in both: append `?frame=205`
  (t = frame/30). `window.__renderAt(t)` also exposed.

Key frames: hook f30 · build f120 · beach f205 · space f250 ·
kitchen f295 · rain f345 · finale f390.
