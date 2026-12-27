# REALISM-PERFORMANCE LOOP

Our synthesis of the web3d-realism-performance method, adapted to our
hardware target (Intel i5-12400 / 8 GB / Intel UHD 730, Windows) and free
models only. Photorealism and frame time are measured, never guessed.

## The loop (set up before optimising anything)

1. **Pin determinism.** Every animation is a pure function of timeline time
   (`renderFrame(n)`), so two runs of the same code produce the same pixels.
2. **Benchmark fixed poses on a real GPU.** Pick 3–5 named poses/cameras.
   Force-render each K times, wait for GPU completion (readPixels), take the
   median ms. Software/headless WebGL (SwiftShader/llvmpipe) numbers are
   meaningless — if the GPU is unreachable, say so and stop claiming gains.
3. **Diff the images.** Lossless PNG per pose; mean absolute difference + SSIM
   vs baseline. Budget example: mean diff < 1% and SSIM ≥ 0.99 for a
   "no visible change" optimisation; a deliberate look-change is shown
   side-by-side to the user instead.
4. **Alternate A/B.** On a noisy machine run baseline/candidate in balanced
   pairs (A,B,B,A) and compare medians. Single runs lie.
5. **One change per iteration**, kept only if faster *and* within the visual
   budget. Record the measured gain in the commit message. Stop after ~5
   consecutive iterations under 5% gain.
6. **Look at it.** Side-by-side renders to the user. Tests cannot see a
   floating prop or a wrong reflection.

## Texture rules (the smooth-texture fix)

- **Never ship blocky cell-noise.** Procedural maps must use interpolated
  (value/simplex) noise, tileable, at 512px minimum for ground surfaces:
  `ASSETS_LIBRARY/procedural/smooth-textures.js`
  (project copy `three-js/3d/src/systems/smoothTextures.js`).
- Colour/albedo maps: `SRGBColorSpace`. Data maps (normal, roughness,
  metalness, AO): linear (default NoColorSpace).
- Real CC0 PBR sets (Poly Haven / ambientCG) at 1k on UHD 730, 2k only for a
  single hero surface. `nor_gl` normal maps for three.js (flip green for dx).
- RepeatWrapping with a repeat that matches real-world scale; anisotropy up
  to 8 on ground/road seen at grazing angles.
- **Roughness variation sells realism more than colour detail.** A flat
  roughness value reads as plastic; vary it (dust = rough matte patches,
  wet = smooth dark patches) per theme.
- Keep colour multipliers bright: a map multiplied over material colour
  should sit in 0.75–1.0 range, never near-black.

## Where frame time usually goes (in payoff order)

1. **Overdraw**: large background/terrain/sky drawn first, then painted over.
   Draw big surfaces last (renderOrder), sky at far plane with depth test,
   covering surfaces before what they hide.
2. **Lights that add nothing**: out-of-range/behind-surface lights still run
   full BRDF + shadow taps. Fewer, motivated lights: 1 key + 1 fill + rim.
3. **Draw calls**: merge static meshes by material after construction; fold
   per-object base colours into vertex colours; share materials (a material
   created in a loop can never batch). Repeat props → InstancedMesh.
4. **Resolution**: cap buffer pixels, not DPR hope. Our films render fixed
   720p/540p at pixelRatio 1 — keep it.
5. **Per-frame garbage**: no allocations in the loop; DOM/caption writes only
   when the value changes.

## Lighting realism rules

- **One sun**: same direction/colour in sky, key light and baked rig.
  Mismatched suns are what make a scene look composited.
- Environment reflections must match the scene: a scene-baked probe beats
  an unrelated HDRI. Low-res env is fine (PMREM-blurred anyway).
- Since three r163, `scene.environmentIntensity` overrides per-material
  `envMapIntensity`; when per-material values matter, pass the env texture
  as the material's own `envMap`.
- Emissive surfaces (screens, lamps) should also light their surroundings
  (a cheap point light) or they look pasted on.

## Baked light (phase 2, biggest win per ms)

Real-time lights cannot do soft bounce + contact darkening at our budget.
Free Blender Cycles can: bake irradiance (surface colour divided out) into
lightmaps on UV2; runtime diffuse comes from the bake, real-time lights add
specular + moving elements only. +~3% frame time for bounce light in the
reference experience. Setup cost is real (Blender + scripted bake + re-bake
on every geometry/light change) — do it only for a locked, shipping scene.

## Recording rule

Films are rendered frame-by-frame from the deterministic timeline
(`renderFrame(n)` → PNG sequence → ffmpeg H.264), never screen-recorded.
Frame-exact whatever the GPU manages; scripted camera shots and captions
burned per frame.
