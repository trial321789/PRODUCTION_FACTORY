# CUBOS — Main Sacred Timeline

The canonical storyline of this factory. Everything canon lives here;
everything else in the repo is a **branch** (experiment or older story).

**Name check:** no cartoon/animation property named "Cubos" was found
(GitHub search clean; web search was unavailable during the check —
run a formal trademark search (USPTO/EUIPO/INPI) before commercial
release). "Cubos" = "cubes" in Spanish/Portuguese: our people are
built from rounded cubes with real neck gaps for tilts and reactions.

## Structure

```
CUBOS/
  cube_minis/      Episode 00 (pilot): 5s panic scene, cube minis
  format-copy/     Experiment: reference-video format (build pops ->
                   BEACH/SPACE/KITCHEN/RAIN, kinetic captions)
  ours-version/    Same format with the expressive Little City rig
  blender-example/ Policeman modelled natively in Blender (.blend + script)
  shared/          Canonical rigs/systems (characters, city, cat, timeline)
  assets/
    kit/           CC0 GLB kit (kayquer/kit-cidade-lowpoly, see LICENSE.txt)
    library/       Shared reusable assets (ex-ASSETS_LIBRARY)
  brains/
    animation-brain/  Animation standards + review protocol (ex-ANIMATION_BRAIN)
    pixel-brain/      Pixel-art knowledge base (ex-PIXEL_BRAIN)
branches/          Everything else: experiments & older stories
  little-city/     The 30s "Great Panic" city film (entry page; code in CUBOS/shared)
  THREE_LAB/       Fox & firefly short
  ant-story/       Ant story (WIP)
  godot/  LABS/  ...labs and experiments
```

## Canon rules

- New CUBOS episodes go in `CUBOS/` as numbered folders; they reuse
  `shared/` rigs and `assets/` — never copy rig code into an episode.
- Promoting a branch into canon = move it under `CUBOS/` and log it below.
- Renders/exports are not kept in git (frames are reproducible with
  `?frame=N`); sources and brains only.

## Run

From the PRODUCTION_FACTORY folder (serves CUBOS + branches):

```
python -m http.server 8742 --bind 127.0.0.1
```

- Pilot:        http://127.0.0.1:8742/CUBOS/cube_minis/
- Format copy:  http://127.0.0.1:8742/CUBOS/format-copy/
- Ours:         http://127.0.0.1:8742/CUBOS/ours-version/
- City film:    http://127.0.0.1:8742/branches/little-city/

All support deterministic capture: append `?frame=90` (t = frame/30),
or scrub with `window.__renderAt(t)` in the console.

## History

- 2026-12-22: CUBOS established as the main timeline. Cube minis pilot
  (5s), format-copy and ours-version experiments merged in from
  LITTLE_CITY; shared rigs/systems and CC0 kit assets carried over.
  Tracked renders (godot/PIXEL_BRAIN/REVIDEO_LAB mp4/avi + .blend1
  backups) deleted from git. THREE_LAB, ANT_STORY, godot, LABS and
  the small labs became branches.
