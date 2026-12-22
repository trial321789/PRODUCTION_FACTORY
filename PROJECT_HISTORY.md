# PROJECT HISTORY

Short record of how PRODUCTION FACTORY was built.

## Origin

Started as separate folders in `PRODUCTION HUB`:

- `2D_VECTOR_ENGINE` - browser 2D cartoon reel engine (Canvas).
- `CONTENT_FACTORY` - auto video maker (dashboard, controller, video engine).
- `CONTENT_FACTORY_HYB` - Three.js + PixiJS + GSAP hybrid film pipeline.
- `GO DOT` - Godot 4.8 3D projects (CARTOON FACTORY, FOX, STICK MAN).

## Consolidation

- Merged into one repository: **PRODUCTION_FACTORY** (`trial321789`).
- Structure: `content-factory/`, `2d-vector-engine/`, `godot/` (with `2d/` and `3d/`).
- Added shared `ANIMATION_BRAIN/` and `ASSETS_LIBRARY/`.
- Originals removed after verification; nothing duplicated.

## Animation Brain

- **v1** - bible, action spec, lifelessness diagnostic, review protocol, roles.
- **v2** - performance system (life, mechanics, face, coordination, secondary motion,
  action design, quality scorecard) and motion recipes (idle, reach, turn, walk,
  surprise, talking, interaction).
- **v3** - content intelligence (trends, hooks, scripts, storyboards, metaphors,
  retention, audio, captions, copyright), production intelligence and analytics.

## Stickman Video Director (phases 1-9)

| Phase | Delivered |
|---|---|
| 1 | Director V1.1 polish: narration fit, 8 camera presets verified |
| 2 | Character Performance V3: shoulders, wrists, feet, sitting, more emotions |
| 3 | Asset Library V1: character options, 11 environments, 16 props |
| 4 | Script-to-Scene compiler with validation and auto camera selection |
| 5 | Visual Director V2: framing continuity, tilt, handheld, dip transitions |
| 6 | Audio engine: TTS voice, SFX, music, mixing, SRT subtitles |
| 7 | Production workflow + approval-gated orchestrator (`produce.ps1`) |
| 8 | Quality control scorecards and QC report |
| 9 | 49 s explainer benchmark: "Why You Procrastinate" |

## Current state

- Godot 4.8 (GL Compatibility), GDScript only, 720x1280 at 30 FPS.
- JSON-driven scenes: action, emotion, caption, camera, environment, props, SFX.
- Deterministic rendering, no generative AI at production time.
- Runs on i5-12400 / 8 GB RAM / Intel UHD 730.

## Production Factory V2 (2026-12-19)

- **Phase 10** - adaptive story pacing: measured narration, category beats, mid-scene shot changes, manual overrides, no fixed frame count.
- **Phase 11** - Motion Intelligence intents, planar leg IK, planted feet, weight shift, prop grips.
- **Phase 12** - prop roots, blocking marks, chair contact.
- **Phase 13** - audio license register, sidechain-ducked music, timing drift check, loudness/clipping/dead-air validation.
- **Phase 14** - composition rules, framing continuity, motivated transitions, depth parallax.
- **Phase 15** - procedural VFX library (7 effects).
- **Phase 16** - 9 content formats with their own pacing grammar.
- **Phase 17** - batch queue, project validator, project template, production history and automatic backups.
- 188 headless checks across 6 suites.

## V2.2 - Seated Interaction (2026-12-19)

- Seat constraint: hips land on the chair plane, feet forward, torso settles back.
- Handheld viewing pose: the phone is raised to face height while staying eye-aligned.
- Generic prop interaction: cup / book / computer roots, front-axis aware (up vs forward).
- Interaction anchors: hand, mouth, eyes.

## V2.3 - Cinematic Acting (2026-12-19)

- Emotion arcs: one scene can act several emotions in order.
- Gaze targets: eyes find a held prop, a prop or the camera.
- Reaction blink after strong expressions.
- Prop inserts are camera-safe and acting beats face the viewer.

## V2.5 - Lighting and Mood (2026-12-19)

- Lighting director: six moods with key/fill/rim, ambient, fog and background.
- Environments pick a mood; scenes can override.
- Rim light separates the character from the backdrop.
- Confetti and smoke VFX added.

## V3.0 - Multi-Format Production (2026-12-19)

- Formats shape compiled scenes: camera habit + payoff palette.
- Queue-driven production of one script through three formats.
- Showreel assembly with FFmpeg concatenation.

## V3.2 - Advanced Performance (2026-12-19)

- Step variation, staggered finger curl, head-follows-gaze.
- Stand action and prop-weight spring.
- External-event body reaction from VFX cues.
- Two-character staging with partner performer and conversation cameras.

## V3.3 - Asset Production (2026-12-19)

- Eight characters, fifteen environments, twenty-two props, five new gestures.
- Machine-readable registry with metadata, licenses and compatibility.
- Registry validator plus a 98-check in-project asset test.

## V3.4 - Visual Storytelling (2026-12-19)

- Storytelling director: technique selection and stageable metaphors.
- Metaphor staging with prop placement, insert cameras and object arcs.
- Reaction-driven editing and parallel partner action.

## V3.5 - Content Intelligence (2026-12-19)

- Nine format story treatments with beat grammars.
- Beat and retention labels plus progression validation.
- Hook variants, script fingerprints, similarity and duplicate detection.

## V3.6 - Professional Audio (2026-12-19)

- Voice casting by role with fallbacks.
- Three music beds with per-scene selection and three new SFX.
- Audio library metadata and licenses.
- Sentence-synced subtitles and automatic audio QC in production.

## V3.7 - Commercial Production (2026-12-19)

- Export profiles: shorts, archive master and fast draft.
- Per-render QC markdown, enriched history and a time/cost production report.
- Multiple queues in the batch controller.
- Audio license cross-check in the asset validator.

## V3.8 - Animation Intelligence (2026-12-19)

- Arm IK with pole control; the hand reaches its target and the elbow follows.
- Measured seat contact and foot height.
- Partner director with timeline acting, mirroring and listening nods.
- Visual benchmark lab with baseline regression detection.

## V3.8.1 - Grip Blend and Dynamic Partner (2026-12-19)

- Arm IK weight blends in and out instead of snapping.
- Partner walk-in and walk-out with gait travel and facing.
- Frame-rate independent approach helper.

## Known limits

- Uniform 3.5 s scene pacing.
- Seated pose not fully readable.
- No foot IK.
- Placeholder TTS voice, generated music and SFX.

## CUBOS Restructure (2026-12-22)

- **CUBOS/** established as the main sacred timeline: cube_minis pilot (5s), format-copy + ours-version experiments, shared rigs/systems, CC0 GLB kit + asset library, brains (animation-brain, pixel-brain).
- **branches/**: little-city film (entry page, code in CUBOS/shared), THREE_LAB, ANT_STORY, godot, LABS and the small labs/experiments.
- Tracked renders deleted (godot render avi/mp4s, PIXEL_BRAIN/REVIDEO_LAB mp4s, .blend1 backups): git keeps sources + brains, renders regenerable via `?frame=N`.
- Name note: no cartoon/animation property named Cubos found in checks (GitHub search clean); formal trademark search still recommended before commercial release.
