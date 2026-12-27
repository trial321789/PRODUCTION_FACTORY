# INHERITED SOURCES — license-checked imports (2026-12-27)

Rule: only permissively licensed material is copied verbatim. Unlicensed
repos contribute **concepts only**, rewritten in our own words, with the
source named. Nothing below was copied from a no-license repo.

## Copied verbatim (permissive license, notice kept with the copy)

| Source | License | Copied to | What |
|---|---|---|---|
| sceneagent (JoshTheMenace) | MIT | `ANIMATION_BRAIN/vendor/sceneagent/` (+ `LICENSE`) | `build-stylized-threejs-scene` skill (SKILL, references, starter, gate scripts) and `scene-quality-loop` skill. Evidence images in `docs/` not copied. |
| claude-skills (saad-git-007) | MIT | `ANIMATION_BRAIN/vendor/claude-skills/` (+ `LICENSE`) | Only `web3d-realism-performance` skill (SKILL, references, scripts). The other 7 skills are off-topic for this factory and were not copied. |
| threejs-scenes-skill (tuomashatakka) | ISC (declared in its `package.json`; no LICENSE file in repo root — see `vendor/threejs-scenes-skill/NOTICE.md`) | `ANIMATION_BRAIN/vendor/threejs-scenes-skill/skill/` | `SKILL.md`, all `references/*.md`, and 16 selected `scripts/*.js` (noise, rng, composer, grain, glitch, holographic, instancing, disposal). The 1,184-file docs digests, lib build, templates and showcase were not copied. |

## Concepts only — NOT copied (no license = all rights reserved by default)

| Source | Why not copied | What we took (rewritten ours) |
|---|---|---|
| museum-diorama-prompt-skill | No LICENSE file | Engineering-contract paradigm, anti-laziness clauses, deterministic QA hooks, priority triage → `PRODUCTION_INTELLIGENCE/SCENE_CONTRACT_AND_GATES.md` |
| killian-dv/realistic-render-threejs | No LICENSE file; bundled HDR/model/texture assets have unknown rights | Nothing copied. Equivalent skills already covered by the photorealistic workflow + Poly Haven CC0 sourcing. **Do not copy its `public/` assets.** |
| Zer0-red/yesbrainer | No LICENSE file | Ideas only: smooth simplex-noise displacement for organic forms, fresnel rim shader pattern (used for hologram glow), instanced-mesh culling gotcha, r163+ per-material envMapIntensity workaround |

## Assets fetched free (CC0)

| Asset | License | Location |
|---|---|---|
| Poly Haven `aerial_asphalt_01` 1k (diffuse / nor_gl / roughness) | CC0 | `ASSETS_LIBRARY/textures/cc0-polyhaven/aerial_asphalt_01/` |
| Poly Haven `aerial_grass_rock` 1k (diffuse / nor_gl / roughness) | CC0 | `ASSETS_LIBRARY/textures/cc0-polyhaven/aerial_grass_rock/` |

Poly Haven publishes all assets under CC0. Record source + modifications per
asset in the texture folder README before shipping in a film.

## Our own code added to the library

- `ASSETS_LIBRARY/procedural/smooth-textures.js` — smooth tileable
  interpolated value-noise texture factory (original Production Factory
  code). Project copy: `three-js/3d/src/systems/smoothTextures.js`.
  Replaces the old blocky cell-noise that rendered pixelated.

## Round 2 — 2026-12-27 evening: stickman / camera repos + Blender

| Source | License | Copied to | What |
|---|---|---|---|
| stickman-action-film (fuzailakhteransari) | MIT (code/guides/score) | `ANIMATION_BRAIN/vendor/stickman-action-film/` (SKILL, README, LICENSE, `references/`) | Camera/cutting/impact-frame system, pose/contact discipline, flash-safety and export checks. The complete example film project was not copied. |
| stickman-animation (Dyl4nweb; nested skill MIT, thuann-vn + mromidev upstream) | MIT (engine/characters/sets/skill) | `ANIMATION_BRAIN/vendor/stickman-animation/` (SKILL, README, LICENSE, references, `engine-styx/*.mjs`) | Camera director moves (heroPushIn/snapZoom/whipPan/dollyZoom), 9:16 composition rules, grounded-feet QA. KayKit prop GLTFs in the source repo were not copied. |
| YTA (longaquitkennethroy-code) | ISC (package.json; see vendor NOTICE) | `ANIMATION_BRAIN/vendor/YTA/` | Toon/ink materials + palette, acting/timeline types, shot-by-shot staging-study format. Rendered MP4s and voice audio not copied. |
| awesome-codex-plugins → vargHQ stickman-video | Apache-2.0 (repo LICENSE) | `ANIMATION_BRAIN/vendor/awesome-stickman-video/` | Fixed-bone two-bone-IK rig reference, layered idle/walk, face channels, script-format templates. Only the stickman-video plugin files were extracted; the rest of that large repo was not copied. |
| yesbrainer (Zer0-red) | **None — concepts only** | — (not copied) | Adopted as reference model for inside-things explainer films → our own spec in `PRODUCTION_INTELLIGENCE/INSIDE_EXPLAINER_SYSTEM.md`. |

Assets taken with the stickman-action-film inheritance:

- `ASSETS_LIBRARY/audio/sfx/action-film/` — 265 CC0 sound effects +
  ambience (combat, impacts, foley, energy, explosions, transitions),
  with `LICENSES.txt` kept beside them. The film's `music/` folder was
  **excluded** (its choir stem is CC BY 4.0 and needs attribution; the
  rest is original score). CC0 credit is not required but the source
  record travels with the files.

Tooling verified the same day:

- **Blender 5.3.1** at `C:\Program Files\Blender Foundation\Blender 5.3\blender.exe`
  (CLI headless test passes) — baked-lightmap / GLB pipeline is unlocked.

## Round 3 — 2026-12-27 evening: camera/stickman round 2

| Source | License | Copied to | What |
|---|---|---|---|
| stickman-kino (dsauce) | MIT | `ANIMATION_BRAIN/vendor/stickman-kino/` | README/AGENTS/docs/engine (`sm-*`) — director pipeline: film.json + scenes.js, deterministic snapshot self-review loop, focus/push/follow/whip/shake camera, 15 transitions, 22 effects. Brand/sample media not copied. |
| stickman-vs-world (Nathann-12) | MIT | `ANIMATION_BRAIN/vendor/stickman-vs-world/skills/stickman-vs-world/` | SKILL + references + engine (cameraEngine smart lead-room, ik, poseEngine zero-slide, auditChoreography lint concepts). Examples folder (media) not copied. Its 29 studio samples are fetched by its own script from external sources — not copied here; verify each source licence before any fetch. |
| claude-animation-skills → stick-figure (artemnovitckii) | MIT | `ANIMATION_BRAIN/vendor/claude-animation-skills/skills/stick-figure/` | Explainer-reel skill + template engine (shots.js whip transitions, captions, synth audio). The `kit/` voice-model setup was not copied. |
| free_stick_man_video_skill (i-amraj) | **None — concepts only** | — (not copied) | Continuous-drift camera laws, causal punch-in, velocity-matched momentum handoff, parallax ratios → CAMERA_ANGLE_LIBRARY.md. Repo is 854 files/~209 MB; nothing vendored. |
| stickman-render (DALI951) | **None — concepts only** | — (not copied) | Seeded determinism, director-not-physics fight staging, auto-frame impact punch, supersample AA, verify-before-ship gates → CAMERA_ANGLE_LIBRARY.md / gates. |
| Stickman-Draw-Skill-CLAUDE- (ashtypa) | **None — concepts only** | — (not copied) | Symmetric wide→push→hard-cut rhythm, shake+flash impact, foreground blur, tone-coded captions idea → CAMERA_ANGLE_LIBRARY.md. |
| vargHQ stickman-video | Apache-2.0 | Already inherited Round 2 (duplicate listing) | — |

New specs from this round: `PRODUCTION_INTELLIGENCE/CAMERA_ANGLE_LIBRARY.md`,
`ASSETS_LIBRARY/camera/angles.json`, `ANIMATION_BRAIN/templates/shot-list.template.json`,
`ASSETS_LIBRARY/ASSET_NEEDS.md`.

## Round 4 — 2026-12-27 late: nobiurbhai baseline + NC/dead-link checks

| Source | License | Copied to | What |
|---|---|---|---|
| nobiurbhai/stickman-animation-skills | MIT | `ANIMATION_BRAIN/vendor/nobiurbhai-stickman-animation-skills/` (33 files, 227 KB) | SKILL, README, CREDITS, camera references (recipes/evidence/QA/Zack), sfx-by-scene, character-scenario, 2d-style docs, 7 breakdown reports, templates. Extracted from the repo ZIP; frame-sheet **images** and the demo MP4 were **not** copied (third-party video stills / media). Verified claims: 14 camera recipes exist, speed gates incl. dead-hold ≤0.35 s, Zack measurements (99% moving frame 1, median shot 1.4 s). Zip contains 80 files on extraction (README says 107 — count drift noted). |
| Ishaan-Gpt/ishaan-stickmen | **PolyForm Noncommercial 1.0.0** | — (not copied) | Concepts only, paraphrased: blind-judge QA (fresh agent, X/Y/Z vs genre hits, bar 8/10), study-hits-first method, premise-openness search, pure `seek(t)` canvas. NC licence bars commercial use, so no code/kit/text was copied. |
| eden-lab-x/Stikman-3D | **Link 404 / private at audit** | — (nothing) | Repository not found on GitHub (git + web both 404). Claimed features (ultra-wide close lens, snap-then-creep, dissolves, 129 assets) are **unverified**; recorded as candidates in CAMERA_ANGLE_LIBRARY.md pending a working link from the user. |
| ashtypa/Stickman-Draw-Skill-CLAUDE- | None (Round 3) | — | Duplicate listing in this round's table; already concepts-only. |
| hashgraph-online awesome-codex-plugins (vargHQ stickman-video) | Apache-2.0 (Round 2) | Already inherited | Duplicate listing; no change. |

## Round 5 — 2026-12-27 late: camera-vocabulary + cinematic post repos

| Source | License | Copied to | What |
|---|---|---|---|
| wj-sidiss/vidarc | MIT | `ANIMATION_BRAIN/vendor/vidarc/` (3 files) | `camera-moves.md` named vocabulary (camera line, easing law incl. ease-out hook, whip/match/zoom-through transitions, cut seams) + README + LICENSE. The 733-file toolkit was not copied. |
| michaelheina/threejs-cinematic-skill-for-agents | MIT | `ANIMATION_BRAIN/vendor/threejs-cinematic-skill/` (14 files) | `skills/threejs-cinematic-scenes/` (SKILL + references: film-lens post chain, per-shot lenses, rack focus, dolly zoom, offline render) + README + LICENSE. Example demo projects (10 MB) not copied. |

## Round 6 — 2026-12-27 late: NPR (toon/ink/paper) repos

| Source | License | Copied to | What |
|---|---|---|---|
| Checkpoint-Forge/moebius-core | **MIT LICENSE file, but package.json says UNLICENSED/private — conflict** | **Not vendored as source** (avoid redistributing under a conflicting licence). Used as a local npm git dependency in `three-js/3d` (`moebius-core/src/engine/`), not copied into the library. Resolve with the author before any commercial redistribution of the project. | Ink-and-paper pipeline adopted in nightStairs.js: Sobel ink (depth+normals), sun-keyed tonal bands (`shadowType=1`, thresholds lowered so faces stay flat), paper grain, wiggle jitter. Params tuned in `src/nightStairs.js` via `RENDER_PARAMS` + `applyParams()`; heads exempted via `userData.noNormal`. |
| VelkinaStudio/inkwell | MIT | `ANIMATION_BRAIN/vendor/inkwell/` (13 files) | Posterize→InkOutline→Halftone→Misregister pass stack + `onTwos` stepped-time utilities. Not adopted as dependency this round (needs the `postprocessing` package; our on-twos is implemented directly). Available for a future composer-based NPR pass. |
| xymeow/three-anime-style | MIT (peer three ~0.186) | `ANIMATION_BRAIN/vendor/three-anime-style/` (5 files: SKILL, effects ref, API doc, README, LICENSE) | Three-tone cel + pen outlines + grain concepts. Not adopted as dependency (peer three version mismatch + TS build); our toon gradient follows the same recipe. |

## Round 7 — 2026-12-27: gait/IK/trauma inheritance (contact-sheet fixes)

| Source | License (verified via GitHub license API/files) | Copied to | What |
|---|---|---|---|
| confusionlab/000397-procedural-animation | **No LICENSE file (404) — all rights reserved by default** | — (nothing copied) | **Concepts only.** Contact-authority gait model read and rewritten in our own words/code: planted feet are world-space hard constraints with fixed ground pivots, duty factor (walk ~0.64→0.56), double support above 0.5, swing foot regains full authority before touchdown with a late-settling trajectory + early clearance arc, analytic law-of-cosines IK with reach clamps. Implemented as original code in `ASSETS_LIBRARY/characters3d/gait.js` (with numeric stance-drift test). No code, data, profiles, BVH or models taken. |
| Keeno-Corp/paprika3d | **Apache-2.0** (LICENSE + NOTICE in repo) | `ANIMATION_BRAIN/vendor/paprika3d/` (7 files: LICENSE, NOTICE, `skills/procedural-ik/` SKILL+LICENSE+`templates/ik-creature.js`, `docs/guides/threejs-camera-shake-hit-feedback.md`, `docs/guides/procedural-ik-creatures-threejs.md`) | Selective copy only; the 1,200-file repo was not vendored. Used: analytic 2-bone IK approach (our `solveTwoBoneIK`), and the camera-shake rules — shake executes LAST after camera placement, decay by elapsed time, shake from a resting-place rig (our deterministic shot player recomputes the rest pose per frame, then adds punch). |
| majidmanzarpour/threejs-game-skills | **MIT** (© 2026 Majid Manzarpour) | `ANIMATION_BRAIN/vendor/threejs-game-skills/` (LICENSE + `skills/threejs-gameplay-systems/references/game-feel.md` only) | Trauma-based screenshake: shake = trauma² (cap 1.0), linear decay 1.4/s, deterministic accumulated-time noise, per-event trauma (pickup 0.15 / hit 0.4 / explosion 0.7). Implemented as `traumaShake` + object-punch `trauma` in `camera/shotPlayer.js`, rewritten for our deterministic frame capture. |
| Abolfazlsoltan/Stickman-Archer | **MIT** (© 2026 Abolfazl Soltan) | `ASSETS_LIBRARY/characters3d/stickman-archer/` (LICENSE + README + `models/StickmanArcher.glb` + 5 colour variants, ~1.74 MB each) | Skinned stickman archer GLB: 30 joints, 27 meshes, Idle/Walk/Run/Jump clips, ~1.68m, feet rest on ground (verified by parsing the GLB JSON chunk). Unity C# scripts in the repo were NOT copied (older 2D sketch, unrelated to the GLB). Blender rebuild script stays upstream. |
| Checkpoint-Forge/moebius-core | **MIT LICENSE file (© 2026 zlZayn) vs package.json UNLICENSED** | Already in use as npm git dependency (Round 6) | Conflict resolved as a documentation matter: the LICENSE file text is a standard MIT grant and governs; the `UNLICENSED` package.json field is stale metadata in the published package. Keep the LICENSE notice with any redistribution/copy; do not publish the npm package metadata as-is. Local use continues. |
| ashtypa/Stickman-Draw-Skill-CLAUDE- | **No LICENSE (404 at audit — Round 7 re-check)** | — (nothing copied) | Concepts only (already Round 3): flat-2D-in-3D-scene staging, tone codes, wide→push→close-up rhythm. Remotion/React/SVG route — not adopted; our 2D route stays Godot. |
| TheAISignalShow/stickman-shorts-kit | **MIT for the kit's own code** (Remotion keeps its own licence; Inter font OFL) | — (not copied, reference only) | Reference only per factory decision: story.json format, real-knee/elbow planted-foot motion library and counter formats noted as concepts for a future silent-stickman pipeline. No Remotion adoption this round. |
