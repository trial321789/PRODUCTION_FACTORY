# INSIDE EXPLAINER SYSTEM — cutaway films about hidden insides

For explainer films about the inside of things: a brain, a body, an engine,
a computer/AI core, a city's infrastructure. Reference model: the
yesbrainer neuroanatomy atlas (concepts only — that repo has no license,
so no code/text was copied; everything below is our own system spec).

## When to use

The subject has (a) an outer shell the audience knows, and (b) named inner
parts whose *positions and connections* are the lesson. If the lesson is
only "what it looks like outside", use a normal diorama film instead.

## Structure contract

- **Region registry** (data, like our asset registry): every inner part gets
  `{ id, name, group/lobe, one-line function, anchor position }`.
  The scene code only talks to the model through this registry:
  meshes tagged `userData.region = id`, one anchor point per region.
- **Shell vs inners**: shell mesh(es) separate from inner region meshes.
  Inners must be real geometry inside the shell volume (visible in x-ray/
  isolate), not decals.
- **Pedestal/stage**: turntable ring + polar grid + soft glow disc under the
  subject; HUD frame (title, scale/version line, live readout).
- **Pathways**: functional connections between regions drawn as curved
  tubes/lines anchor→anchor, with moving pulses travelling along them.
  Pulses: `InstancedMesh` with `frustumCulling = false` (newer three.js
  culls instanced meshes by a stale bounding sphere — known gotcha).

## The four views (modes)

1. **Orbit (default)**: full shell, slow auto-rotate within distance limits,
   damped controls. Audience orients here first.
2. **Isolate**: chosen region (or pathway group) pulls out of the shell and
   rotates on its own; everything else dims. Camera tweens to a dedicated
   framing. This is the teaching shot — one idea per isolate.
3. **X-ray**: shell goes transparent (opacity/depth trick, inners stay lit)
   so deep structures show through. Use for "hidden inside" reveals.
4. **Medial/side cut**: clipped/cutaway view for layered subjects
   (use clipping planes or a half-shell mesh, never a fake texture).

HUD readout updates per mode: selected region name + its one-line function,
mode label, scale bar. Hover/selection highlights the region neon; list↔model
selection stays in sync.

## Lighting/styling for insides

- Studio room environment (PMREM) + key/rim/fill; ACES tone mapping.
- Fresnel rim shader on shell/pedestal edges for the holographic edge glow
  (own implementation; plain ShaderMaterial needs manual colour-space
  handling or it will look too bright/washed vs the rest).
- Per-region atlas colours, harmonious within a group, distinct between
  groups; fold/depth shading (darker + tinted in crevices) sells volume.
- Since three r163 `scene.environmentIntensity` overrides per-material
  `envMapIntensity`: when materials need individual intensities, pass the
  env texture as each material's own `envMap`.

## Short-form explainer cut (30–60 s, vertical)

Shot rhythm (see CINEMATIC_VIDEO_LANGUAGE.md):
wide establish (shell, slow orbit) → **isolate** hero region (push-in) →
**x-ray** reveal of the hidden layer → follow one **pathway pulse** on a
traveling close camera → return wide with all labels/pathways lit → end
card question. One claim per shot; every claim sourced (names, numbers,
quotes verified — dramatised dialogue labelled as such).

## Blender pipeline (we have Blender 5.3 installed)

1. Model shell + inners in Blender; **name meshes by region id**
   (`region_<id>`) so the engine contract survives export.
2. Clean UVs where surface detail matters; bake normal/AO/roughness only
   where the camera gets close (isolate shots).
3. Export GLB, optimise (meshopt + WebP textures, simplify within budget),
   keep triangle count honest for UHD 730.
4. In three.js: load GLB, split meshes by name into shell/inners/pickables,
   compute anchors from registry, wire isolate/x-ray/pathways above.
   A procedural fallback (noise-displaced spheres) stays acceptable for
   abstract subjects (energy cores, networks) — smooth interpolated noise,
   never blocky cell noise.

## Anti-patterns

- Flat glowing rectangles pretending to be interiors (see anti-laziness
  clauses in SCENE_CONTRACT_AND_GATES.md).
- Labels that overlap/hide faces of the subject — collision-avoid or drop.
- Claiming anatomy/facts from memory: every consequential claim sourced.
- Orbit distance limits missing: audience gets lost inside the mesh.
