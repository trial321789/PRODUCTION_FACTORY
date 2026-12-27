# Staging Study — R3 @stickmans.explain reel (49.8s)

Source index: `../REFERENCE_VIDEOS.md` (R3). **Evidence level: 2 verified
frames only** (~10% and ~45% seek positions, logged-out web player,
2026-12-27). No frames/video are stored in this repo (no downloaded
media); every claim below traces to those two frames or is marked
as a hypothesis to verify with a full 1fps pass. Do not cite this
study as measured timing until a full pass is done.

## Observed (verified frames)

| # | Position | Shot | What is in frame | Caption visible |
|---|---|---|---|---|
| F1 | ~10% (~5s) | Medium interior | Big-round-head cartoon kid (blue shirt, closed smiling eyes, small open mouth) at a table with teapot + food bowl; red polka-dot curtain, framed picture, patterned wallpaper; window shows night apartment block | "WATCHING A" |
| F2 | ~45% (~22s) | Extreme low close-up insert | Cropped torsos of two grey-uniformed authority figures (buttons, belts, moustache on one), glowing round lights/flashlights low in frame, boots on a mat, snowy steps | "THE STAIRS." |

## Interpretation (ours, from those frames + brain specs)

- **Scale alternation is the engine:** medium → extreme-low insert
  seconds apart. Our shot lists formalise this as preset alternation
  (`face_closeup`/`prop_insert` ↔ `hero_low`) — see
  `ASSETS_LIBRARY/camera/angles.json`.
- **Bold cropping is intentional:** subjects bleed out of frame in the
  insert (torsos only). 9:16-safe staging in our films keeps faces in
  the upper 60% and out of the bottom-fifth caption zone (physics-lint
  safe-zone gate).
- **Painterly set density:** wallpaper/curtain/window clutter, not a
  flat void — our `night-room` builder was modelled on this frame.
- **Captions:** bold white + black outline, lower third, one/two words
  visible per frame (word-by-word narration). Our horror film uses
  whole-phrase fire captions instead — a deliberate format variant,
  documented in `CONTENT_INTELLIGENCE/CAPTION_DESIGN.md`.
- **Palette:** warm interior (F1) vs dark blue night (F2) — contrast
  cut between acts, matched by our lighting-level ramps.

## Improvement / how we use it

1. Rebuild shot rhythms as data (preset ids + measured timing) with
   our own subjects — never copy frames, characters, or captions.
2. Next step when the user supplies the file (or a screen recording):
   1fps contact sheet → per-shot FOV/pitch/move table → update
   `CAMERA_ANGLE_LIBRARY.md` measured rules. Until then, pace rules
   come from the vendor measurements already in the brain.
3. Still wanted: 1 Rick's Clips original Short link/file for exact
   channel study (ASSET_NEEDS A7, owner: user).

## NOT verified

Audio content (browser was muted), duration-internal cut timing,
shot count, narration text beyond the two burned captions, ending.
