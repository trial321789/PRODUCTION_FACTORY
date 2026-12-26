# PRODUCTION FACTORY - CUMULATIVE REPORT

## A. PROJECT IDENTITY

- Repository: `PRODUCTION_FACTORY` (github.com/trial321789/PRODUCTION_FACTORY).
- Current version: **V3.8.1 - Grip Blend and Dynamic Partner** (V3.8 pushed at `9fba42c`; V3.8.1 awaiting approval).
- Main objective: deterministic, automated animated short-form video production.
- Technology stack: Godot 4.8 (GDScript, GL Compatibility), browser HTML/CSS/JS (Canvas, Three.js, PixiJS, GSAP), FFmpeg, PowerShell, Windows SAPI TTS.
- Hardware constraints: Intel i5-12400, 8 GB RAM, Intel UHD 730, Windows 10.
- Production restrictions: no generative AI at render time; 720x1280 at 30 FPS; deterministic renders.

## B. PROJECT HISTORY

| Phase | Feature | One-line explanation | Status |
|---|---|---|---|
| 1-9 | Stickman Video Director | JSON scenes, action library, camera direction, audio, QC, orchestrator, 49 s benchmark | Done |
| V1-V3 | Animation Brain | Shared animation standards, performance system, content/production intelligence | Done |
| Consolidation | PRODUCTION_FACTORY repo | Four project folders merged into three projects plus brain and asset library | Done |
| V2 Phase 10 | Adaptive pacing | Scene length comes from the narration and the beat, not a timer | Done |
| V2 Phase 11 | Motion Intelligence | Intents are coordinated multi-beat plans, not single actions | Done |
| V2 Phase 12 | Contact system | Prop roots, grip windows, blocking marks, leg IK | Done |
| V2 Phase 13 | Audio quality | License register, ducked mix, loudness/clipping/dead-air checks | Done |
| V2 Phase 14 | Cinematic direction | Composition rules, continuity, motivated transitions, parallax | Done |
| V2 Phase 15 | VFX library | Seven lightweight procedural effects | Done |
| V2 Phase 16 | Format factory | Nine production formats with their own pacing grammar | Done |
| V2 Phase 17 | Production automation | Batch queue, validator, template, history, backups | Done |
| V2.1 | Spatial intelligence | Distance-driven gait, planted feet, independent prop orientations | Done, awaiting approval |

## C. ENGINE INVENTORY

- `content-factory/engines/video-engine` - canvas kinetic-caption renderer; vanilla JS; WebM export; working.
- `content-factory/engines/hybrid-core` - Three.js + PixiJS + GSAP film pipeline; Vite; frame-exact WebCodecs export; working.
- `2d-vector-engine` - procedural 2D cartoon reel engine with timeline editor and character builder; Canvas 2D; working.
- `godot/3d/STICK MAN/TEST PROJECT` - the main production director; Godot 4.8 GDScript; JSON scenes, motion intelligence, gait, IK, VFX; working.
- `godot/3d/CARTOON FACTORY` - 30 s Piggy Bank cartoon demo; Godot; working prototype.
- `godot/3d/FOX` - 60 s "The Little Star" storybook film; Godot; working prototype.
- `godot/2d` - reserved; the KING/SILHOUETTE projects live on the office PC.

## D. ANIMATION BRAIN

- `ANIMATION_BIBLE` - principles that make motion feel alive.
- `PERFORMANCE_SYSTEM` - life, mechanics, face, coordination, secondary motion, scorecard.
- `MOTION_RECIPES` - designed sequences per action.
- `MOTION_INTELLIGENCE` - planning, contacts, planting, balance, anticipation, follow-through, overlap, variation, validation.
- `CONTENT_INTELLIGENCE` - trends, hooks, scripts, storyboards, retention, audio, captions, copyright.
- `PRODUCTION_INTELLIGENCE` - workflow, camera, editing, shot planning, shorts export.
- `QUALITY_CONTROL` - four scorecards, QC template and dated reports.
- `ANALYTICS` - retention, format experiments, video performance.
- `TEST_LAB` - benchmark slots by capability.

## E. ASSET LIBRARY

- Characters: 2D and 3D slots (empty, ready).
- Environments: 2D/3D slots.
- Props: slot.
- Audio: generated soft pad + pop/whoosh/tick SFX; voice slot.
- Fonts, textures and references: slots.
- `AUDIO_LICENSES.md` - the register every audio asset must appear in.

## F. VIDEO DIRECTOR

- Script compilation: `compile_script.gd` validates and emits directed scenes.
- Scene planning: adaptive pacing with six beat categories and manual overrides.
- Camera direction: presets, auto selection, shot lists, composition rules, front/side/three-quarter/OTS/insert views.
- Transitions: cut and dip, chosen by beat.
- Captions: lower third with fades, SRT export.
- Audio: SAPI TTS or recorded voice, SFX, ducked music bed, loudness normalization.
- Rendering: Godot Movie Maker -> AVI -> FFmpeg H.264/AAC.

## G. RECENT CHANGES (V3.8.1)

- Grip blend - the arm IK weight eases in and out instead of snapping.
- Dynamic partner blocking - walk-in and walk-out with gait travel and facing.
- Frame-rate independent approach helper - tested.

## PREVIOUS CHANGES (V3.8)

- Arm IK - two bones in 3D with a pole; exact hand target, natural elbow.
- Seat contact measurement - hip-to-seat and foot height are numbers now.
- Partner director - timeline acting, emotional mirroring, listening nods.
- Visual benchmark lab - suites, contacts, loudness, baseline regression.
- Payoff guarantee - scarce scene counts still reach the payoff beat.

## PREVIOUS CHANGES (V3.7)

- Export profiles - shorts, archive master, fast draft.
- Per-render QC file - duration, profile, wall time, audio result.
- Enriched history - profile, wall time and QC per job.
- Production report - time and estimated cost.
- Multiple queues - the batch controller runs several queues.
- License cross-check - audio assets must be in the register.

## PREVIOUS CHANGES (V3.6)

- Voice casting - roles map to voices with fallbacks.
- Music beds - three original moods, selected per scene.
- SFX library - six curated sounds.
- Audio metadata - moods and licenses in one JSON.
- Sentence-synced SRT - one cue per sentence, timed by length.
- Automatic audio QC - every production is loudness/clipping/dead-air checked.

## PREVIOUS CHANGES (V3.5)

- Format treatments - each format has its own beat grammar.
- Beat and retention labels - every compiled scene gets both.
- Progression validation - missing payoff, bad opening, repeated beats.
- Hook variants - five styles per topic.
- Originality - fingerprints, word-set similarity, duplicate detection.
- Production history - finished scripts feed the next check.

## PREVIOUS CHANGES (V3.4)

- Storytelling director - chooses literal, metaphor, comparison, reaction or punchline.
- Four stageable metaphors - time pressure, money drain, growth, two paths.
- Metaphor staging - props, insert cameras, VFX and object arcs resolved into scenes.
- Prop placement - metaphor props sit near the body that reads them.
- Reaction-driven editing - the cut lands on the emotion turn.
- Object arcs - props shrink or grow through a shot.
- Parallel storytelling - the partner mirrors the main action.

## PREVIOUS CHANGES (V3.3)

- Six new characters - scientist, executive, kid, artist, mechanic, teacher.
- Four new environments - cafe, gym, library, rooftop.
- Six new props - door, window, sofa, TV, bottle, backpack.
- Five new gestures - wave hello, thumbs up, facepalm, nod, shake head.
- Asset registry - metadata, licenses, compatibility in one JSON.
- Registry validator - cross-checks the registry against the engine sources.
- Asset self-test - 98 checks over characters, actions, environments and moods.

## PREVIOUS CHANGES (V3.2)

- Walking variation - seeded stride/lift per step.
- Finger articulation - staggered curl driven by grip.
- Head follows gaze - eyes lead, head supports.
- Stand action - weight forward, push, straighten.
- Prop weight - held props lag the hand with a spring.
- External-event reaction - VFX cues can shake the body.
- Two-character staging - partner performer and conversation cameras.

## PREVIOUS CHANGES (V3.1)

- Version reconciliation - git state, approvals and roadmap corrected in this report.
- Caption safe zones - tight shots keep captions off the feet.
- Beat-aware dip length - transitions scale with scene duration and emotion.
- Wider prop inserts - composition-aware framing.
- VFX anchors - effects attach to head, mouth, feet or a named prop.
- Micro-expressions - seeded brow/mouth offsets keep holds alive.
- Distinct format content - three different scripts instead of one repeated.

## PREVIOUS CHANGES (V3.0)

- Format grammar applied to scenes - camera habit + payoff palette.
- Multi-format queue - one script produced through three formats.
- Showreel assembly - finished clips concatenated in queue order.

## PREVIOUS CHANGES (V2.5)

- Lighting director - six moods: key/fill/rim, ambient, fog, background.
- Environment-to-mood mapping with per-scene override.
- Rim light - separates the character from the backdrop.
- Confetti and smoke VFX - two more reusable effects.
- Per-effect VFX colours - a cue can still override.

## PREVIOUS CHANGES (V2.3)

- Emotion arcs - a scene acts multiple emotions in order.
- Gaze targets - eyes lock to a held prop, a prop or the camera.
- Reaction blink - face answers a strong expression change.
- Camera-safe prop inserts - the body never blocks the prop.
- Acting beats face the viewer; travel beats face the destination.

## PREVIOUS CHANGES (V2.2)

- Seat constraint - hips land on the seat plane; feet forward; torso settles back.
- Handheld viewing pose - `view_phone` raises the phone to face height.
- Generic prop interaction - cup/book/computer roots with up or forward front axes.
- Interaction anchors - hand, mouth (sip), eyes (closer look).
- `sip_seated` intent - stays seated while the arm acts.
- Finger grip - fingers curl around a held prop.
- Enclosed backdrop - a lit curved shell removes the side-view void.

## PREVIOUS CHANGES (V2.1)

- `gait.gd` - distance-driven walk cycle; stance foot cancels body travel exactly.
- `spatial_orientation.gd` - four independent prop orientations.
- `leg_ik.gd` - reach-aware planted legs and level soles.
- Motion intents added: hold, put down, turn, walk home.
- Camera views added: front, side, three-quarter, prop insert; shots track the subject.
- Blocking now accelerates, brakes and turns instead of sliding at constant speed.
- Walk contact integration test measures planted-foot drift.

## H. CURRENT DEFECTS

Confirmed (V3.1 audit):
- Sitting contact is stylized: the seat plane is a mark, not a constraint.
- Cup sip anchors the prop to the mouth but the elbow does not follow.
- Captions can still overlap the feet on some shots (safe zones added in V3.1).
- VFX default to the character position (anchors added in V3.1).
- Confetti is single-coloured per burst.
- Lighting snaps on hard cuts.
- Format scene budgets warn on very short scripts.

Fixed since V2.1:
- Side-view void (curved lit backdrop).
- Phone viewing height (view_phone + grip orientation).
- Gaze one frame late (resolved before the pose).
- Smoke colour (per-effect defaults).
- Insert obstruction (camera placed opposite the character).
- Godot exit-code false failures (output validation).

Suspected:
- Short stride caused by hip-to-leg proportions.

## I. BENCHMARK HISTORY

| Video | Duration | Resolution | FPS | Tested | Result | Defects |
|---|---|---|---|---|---|---|
| final-explainer-49s | 49.00 s | 720x1280 | 30 | Full explainer pipeline | PASS with caveats | Uniform pacing, seated pose |
| benchmark2-missed-opportunity | 25.83 s | 720x1280 | 30 | Intents, grips, VFX, format | PASS with caveats | Chair contact, captions |
| v21-test-a | 7.90 s | 720x1280 | 30 | Walking, turning, stopping | PASS | Short stride |
| v21-test-b | 14.73 s | 720x1280 | 30 | Phone grip and orientation | PASS | Viewing pose |
| v21-test-c | 11.23 s | 720x1280 | 30 | Sitting and standing | PASS with caveats | Seat contact |
| v21-test-d | 12.94 s | 720x1280 | 30 | Front/side/three-quarter consistency | PASS | Side void |
| v21-acceptance | 28.10 s | 720x1280 | 30 | Continuous spatial interaction | PASS with caveats | See QC V21 |
| v22-acceptance | 24.23 s | 720x1280 | 30 | Seated phone, sip, generic grips | PASS with caveats | Arm does not follow the cup; side void |
| v23-acceptance | 23.27 s | 720x1280 | 30 | Emotion arcs, gaze, reaction, inserts | PASS with caveats | Gaze one frame late; tight insert |
| v25-acceptance | 15.27 s | 720x1280 | 30 | Six lighting moods, new VFX | PASS with caveats | Smoke colour (fixed in code); effect origin |
| v30-showreel | 34.42 s | 720x1280 | 30 | Multi-format batch + concat | PASS with caveats | Repeated base script; short dip |
| v31-showreel | 32.19 s | 720x1280 | 30 | Distinct scripts, safe zones, anchors, micro-expression | PASS with caveats | Seat contact; sip arm |
| v32-two-char | 9.37 s | 720x1280 | 30 | Partner staging, reaction, head-lead gaze, finger grip | PASS with caveats | Static partner; one-cue reaction |
| v33-assets | 13.57 s | 720x1280 | 30 | New character, environments, props, gestures, registry | PASS with caveats | Counts below targets; some props unframed |
| v34-storytelling | 17.03 s | 720x1280 | 30 | Metaphors, placements, insert cameras, object arcs, reaction cuts | PASS with caveats | Two-paths money hidden; insert crowding |
| v35-content | 12.13 s | 720x1280 | 30 | Format treatments, beats, retention, hooks, originality | PASS with caveats | Beats are labels; similarity is lexical |
| v36-audio | 11.37 s | 720x1280 | 30 | Voice roles, music beds, SFX, sentence SRT, auto QC | PASS with caveats | -15.99 LUFS at tolerance edge |
| v36-audio-draft | 11.37 s | 720x1280 | 30 | Export profile, QC file, history, report | PASS with caveats | Profile size not enforced |
| v38-acceptance | 17.17 s | 720x1280 | 30 | Arm IK, seat metrics, partner timeline, benchmark lab | PASS with caveats | No grip blend; static partner offset |
| v381-partner | 8.27 s | 720x1280 | 30 | Grip blend, partner walk-in/out | PASS with caveats | Exit point does not follow the main |

## J. NEXT DEVELOPMENT ROADMAP

- **V2.1-V2.5, V3.0** - completed, pushed (latest `3113309`).
- **V3.1** - production quality: defect stabilization, micro-expressions, caption safe zones, VFX anchors, distinct format content. (In progress.)
- **V3.2** - advanced animation and acting (remaining).
- **V3.3** - asset production studio.
- **V3.4** - cinematic storytelling director.
- **V3.5** - content intelligence and originality.
- **V3.6** - professional audio and editing.
- **V3.7** - commercial production factory.

## K. IMPORTANT FILES

- `godot/3d/STICK MAN/TEST PROJECT/scripts/main.gd` - director: scenes, blocking, camera, contacts, VFX.
- `.../scripts/stickman.gd` - character rig and performance.
- `.../scripts/gait.gd` - distance-driven walk.
- `.../scripts/leg_ik.gd` - two-bone leg solver.
- `.../scripts/motion_intelligence.gd` - intent plans.
- `.../scripts/spatial_orientation.gd` - prop orientation modes.
- `.../scripts/pacing.gd` - adaptive timing.
- `.../scripts/composition.gd` - framing rules.
- `.../scripts/vfx.gd` - procedural effects.
- `.../scripts/format_library.gd` - format loader.
- `.../tools/compile_script.gd` - script-to-scene compiler.
- `.../tools/test_all.ps1` - runs every suite.
- `.../tools/produce_batch.ps1` - queue production.
- `tools/produce.ps1` - approval-gated orchestrator.
- `tools/make_audio.ps1` - narration, music, mix, SRT.

## L. CURRENT VERSION SUMMARY

Production Factory turns a written JSON script into a directed, voiced,
subtitled vertical video with deterministic rendering: a scene compiler with
adaptive pacing, a Motion Intelligence planner, a stickman rig with a
distance-driven gait and planted feet, prop interactions with independent
orientation modes, a composition-aware camera, procedural VFX, nine content
formats, and a batch production controller - all validated by headless tests
and reviewed through rendered benchmarks before anything ships.
