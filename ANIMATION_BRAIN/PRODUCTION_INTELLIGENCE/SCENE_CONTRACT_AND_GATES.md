# SCENE CONTRACT AND GATES

Our synthesis (own words) of the diorama-contract and sceneagent methods.
Applies to every Three.js/Godot scene film in this factory.

## 1. A scene brief is a contract, not a mood

Before building, write one page with checkable facts only:

- **Promise**: one sentence — place, mood, viewer role, the discovery.
- **Deliverable**: engine + version, output size/FPS/duration, artifact path.
- **Footprint**: metres (or scene units) wide/deep, ground level = 0.
- **Landmarks**: 3–5 named subjects. Every route beat and hero camera names
  the subject it must show.
- **Palette roles**: sky / ground / hero / accent colours, value ladder.
- **Lighting logic**: one key source (direction, colour, warmth), fill, rim.
- **Story clues**: evidence of use at meso scale before tiny props.
- **Interaction / motion**: what moves, paths, speeds, lock/stop rules.
- **Budgets**: draw calls, shadow casters, texture sizes, frame target.

If a line cannot be checked by a number, a named object, a screenshot, or a
hook, rewrite it until it can. Adjectives ("stunning", "rich") are deleted.

## 2. Anti-laziness clauses

Predict how the build will cheat each hard element, forbid that exact fake,
and name the required replacement:

| Element | Forbidden fake | Required instead |
|---|---|---|
| Foliage (realism mode) | One smooth sphere per tree | Clustered canopy blobs with varied scale *or* instanced leaf clusters with a stated count. (Stylized storybook mode may keep puffball trees — that is a style choice, declared in the contract, not a shortcut.) |
| Shop windows | Flat emissive rectangles | Recessed glass + interior hint (shelves/props/light) visible through the opening |
| Cars | One painted box | Body + cabin glazing, wheels with hubs, lights; in realism mode also mirrors/plates |
| People | Static capsule with no face | Head pivot, eyes/brows/mouth parts for expression at close-up range, walk cycle with planted feet (see MOTION_RECIPES) |
| Ground wetness | Darker flat colour | Roughness variation + puddle discs with low roughness reflecting the environment |
| Shadows/AO | "grounded: true" declaration | Measured check: contact blob or cast shadow under every grounded object |

## 3. Deterministic hooks (every film page)

Our projects already expose `window.renderFrame(n)`. Standardise on:

- `window.renderFrame(n)` — render exact frame n (already in cubos/ai/city pages)
- `window.__setSceneState(opts)` — snap story state (shot, time, mode) without playing
- `window.__advanceSimulation(dt)` — advance ALL animation by dt and render one frame
- `window.__setCameraPose(pos, target)` — deterministic camera for QA frames
- `window.__getSceneMetrics()` — `{ time, shot, drawCalls, triangles, fpsEstimate }`
  (from `renderer.info.render`) so quality claims are numbers, not vibes

All animation must be a pure function of timeline time (no wall-clock
randomness), so scrubbing, capture and export show identical frames.

## 4. Priority triage (when the brief is huge)

1. Skeleton: zones, landmarks, ground, named cameras
2. Deterministic hooks + metrics (everything else becomes verifiable)
3. Hero beats: story shots, signature motion, the one interaction
4. Signature moving elements (vehicles, characters, drones)
5. Prop density and micro-detail, tier by tier, until budget runs out

Never sacrifice 1–3 to polish 5.

## 5. Gates before "done"

Run in order; a failed gate blocks the pass:

1. **Build gate**: dev server loads, zero console errors, no missing assets.
2. **Camera gate**: every contracted camera actually shows its named subject
   (not blocked, not inside geometry, subject legible against its background).
   Include the ending/look-back beat — it is the most common blank frame.
3. **Spatial gate**: grounded objects touch ground (contact shadow or shadow
   map), no floating/buried props, no interpenetration at extremes.
4. **Evidence set**: canonical views + route sweep (incl. looking back) +
   high orbit + low rooflines + one close-up per hero prop/face. Default
   artifact: ONE contact-sheet JPEG collage in `<project>/renders/`.
   Individual frames only when the user explicitly asks for detail splits.
5. **Independent critic**: builder never scores own work (self-scores run
   high). Score /100: composition 22, place 18, art direction 16,
   story/exploration 14, runtime 12, maintainability 10, performance 8.
   Acceptance ≥ 78/100, no category < 55. Report what gates cannot see.

## 6. Tech landmines (carry into every brief)

- No `MeshPhysicalMaterial` transmission + MSAA EffectComposer on Metal/ANGLE
  without testing; prefer transparent Fresnel-style glass on low-end GPUs.
- Selective bloom threshold ≥ 0.90; calibrate emissive per lighting state.
- Guard shader divisions/powers against NaN/Inf (0, pow(0,y)) — they poison bloom.
- Zero external requests at render time for shipped scenes: procedural or
  library-local assets only, licences recorded in ASSETS_LIBRARY.
- One camera writer per rig; one frame loop; dispose what you own.
