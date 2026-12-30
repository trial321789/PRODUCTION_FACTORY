# Factory Structure (keep this shape)

Root = `PRODUCTION_FACTORY/`. Nothing moves without updating this file + AGENTS.md.

| Path | What lives there | Rule |
|---|---|---|
| `ANIMATION_BRAIN/` | Animation Bible, review protocol, diagnostics, `THREEJS_GIRL_ANIMATION.md` | Canon. Read before animating. |
| `ASSETS_LIBRARY/` | Reusable GLB characters (`characters3d/tn-girl`, `stickman-archer`, `bighead`), registry | **All new characters/props go here as GLB first**, then get used by projects. Never copy assets into a project. |
| `three-js/3d/src/` | Active Three.js scenes (pond, night stairs, story board…) | Main making ground. Renders to `three-js/3d/renders/` (mp4 + ≤1 contact JPEG; frames regenerable via `?frame=N` — do not hoard). |
| `three-js/3d/scripts/` | Capture/export tooling | — |
| `godot/` | Godot projects | — |
| `branches/` | Experiments + older stories (Godot labs, THREE_LAB) | Archive; don't build new stories here unless testing. |
| `three-js/3d/phase0/` | Old vendored-library experiments (bday, horror) | Frozen archive (~150MB vendored three copies). Don't add to it. |
| `DOCUMENTATION/`, root `*.md` | Reports/history | — |

## New-story recipe (Lego blocks)
1. Character/prop as GLB in `ASSETS_LIBRARY/characters3d/<name>/` (Blender builder script beside it) — license: CC0/MIT only.
2. Scene in `three-js/3d/src/` using the GLB (`GLTFLoader` + `AnimationMixer`, deterministic `renderAt(t)`).
3. Beats written first (Bible §1), clips mapped per beat; faces via morphs/extra meshes on head bone.
4. Preview frames → critic review (Bible §15) → user approval → render (mp4 + 1 contact sheet).

## External CC0 packs (license-free, in library)
- `ASSETS_LIBRARY/characters3d/external/kayquer-characters/` — CC0, 55 rigged+animated low-poly people (clips: walk/run/idle/wave/jump/sit…). Boyfriend in pond story = `crowd_mechanic_man_navy_overalls.glb`.
- `ASSETS_LIBRARY/characters3d/external/pocket-hearth-props/` — CC0, 118 GLB props (café/farm/dungeon).
- `ASSETS_LIBRARY/tools/avatar-stage/` — MIT toolkit (procedural actions for GLBs) + CC0 Quaternius demo man.
- Runtime copies for the dev server live in `three-js/3d/public/` (`tn-girl.glb`, `boy-mechanic.glb`) — canonical files stay in `ASSETS_LIBRARY/`.

## Cleanup log
- 2026-12-30: deleted regenerable junk — `renders/frames` (742MB, 750 capture PNGs), `renders/city-steps`, `.vite`, `three-js/3d/dist`, spike scaffolding (`spike-*.html`, `public/spike-*`). Kept: all source, `ASSETS_LIBRARY`, mp4s, contact sheets, `phase0`, `branches`, `node_modules` (delete+reinstall if disk is tight).
