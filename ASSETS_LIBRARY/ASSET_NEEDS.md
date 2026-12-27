# ASSET NEEDS — what the base still needs (2026-12-27)

Purpose: the exact shopping/build list to make the base strong. Owners:
**U** = user to provide/decide, **F** = factory fetches free (CC0/OFL/MIT) itself.

## Have (verified in library)

- Audio: 265 CC0 action SFX (`audio/sfx/action-film/`, LICENSES.txt kept) +
  3 original music WAVs + 6 original SFX.
- Textures: 2 CC0 Poly Haven 1k sets (asphalt, grass-rock) + smooth
  procedural generator (`procedural/smooth-textures.js`).
- Skills/code references: MIT/ISC/Apache vendor copies in ANIMATION_BRAIN.
- Blender 5.3.1 installed (baked lightmaps/GLB pipeline unlocked).

## Assets needed

| # | Asset | Why | Free source / action | Owner |
|---|---|---|---|---|
| A1 | HDR sky/environment equirect (1k) | Real reflections/sky vs RoomEnvironment placeholder; step-9 reflections | Poly Haven HDRIs (CC0) — fetch 1 warm + 1 overcast | F |
| A2 | More 1k PBR sets: concrete, plaster, brick, wood planks | Walls/roofs/floors currently flat colour + procedural only | Poly Haven CC0 (diff/nor_gl/rough/arm) | F |
| A3 | GLB prop library (furniture, city props, vehicles) | Props folder is empty; scenes hand-build every box | Kenney (CC0) + KayKit (CC0) official packs — fetch individually, log license per pack | F |
| A4 | Humanoid character rigs (GLB, animated) | Characters folders empty; close-up faces need a real rig or our IK spec built in code | Option 1: Quaternius CC0 animated characters (fetch). Option 2: build to TWO_BONE_IK spec. **User picks style direction** | U decides, F fetches/builds |
| A5 | Caption/display font files (OFL) | Fonts folder empty; burned captions need a licensed bold font | OFL fonts (e.g. Inter/Poppins) with LICENSE kept in `fonts/` | F |
| A6 | Music tracks with license log | Only 3 original WAVs; action-film score excluded (CC-BY choir stem) | Fetch CC0 loops or record series under library music/ + update AUDIO_LICENSES.md; or user supplies tracks | F fetch / U supply |
| A7 | Reference frames/videos for staging studies | `references/REFERENCE_VIDEOS.md`: R1 tutorial (no GitHub skill), R2 TikTok unverified (unreachable), R3 Instagram reel @stickmans.explain verified frames (49.8s, 106.6K likes). Still want 1 Rick's Clips original Short link for exact-channel measurement | **User supplies Short links/files** they like (pace/camera) | U |
| A8 | Blender starter assets (.blend templates) | Baked GI + GLB inner parts need a clean template scene | Factory builds: diorama template + inside-explainer template in Blender 5.3 | F |

## Camera code needed (base, engine-agnostic specs done)

| # | Item | Spec source | Owner |
|---|---|---|---|
| C1 | `CameraDirector` upgrade in `three-js/3d/src/systems/`: preset ids from `camera/angles.json`, per-shot FOV, hard-cut shot list, micro drift | CAMERA_ANGLE_LIBRARY.md | F |
| C2 | Smart lead-room follow (velocity look-ahead + bounds clamp + handheld breathing) | same | F |
| C3 | Auto-frame solvers: two-subject framing + impact punch controller | same | F |
| C4 | Velocity-matched transitions (zoom-through / waterfall / whip-to-cut) | same | F |
| C5 | Shot-list enforcement: validate `shot-list.template.json`, gate cameras by named subject | SCENE_CONTRACT_AND_GATES.md | F |
| C6 | Physics lint script (teleports, overlaps, foot-slide bursts, safe zones) | same | F |

## Brain/code base tasks remaining

| # | Item | Owner |
|---|---|---|
| B1 | Wire CC0 textures + HDR into scenes (load paths, anisotropy, sRGB/linear split) | F |
| B2 | Real composer post chain (selective bloom ≥0.90, grade in linear, OutputPass ACES once), theme-gated for UHD 730 | F |
| B3 | Batching/instancing pass (trees, lamps, windows, dashes) + bench/diff measurements on real GPU | F |
| B4 | Blender baked-GI test on one locked scene (city diorama) incl. re-bake rules | F (needs A8 first) |
| B5 | Registry completeness: every library file indexed in `registry.json` with license | F (textures done 2026-12-27; props/characters as they land) |
| B6 | Narration decision (record / free TTS / silent) + language — blocks lip-sync/caption timing design | **U decides** |

Nothing on this list needs paid assets. Every fetch above is CC0/OFL/MIT/Apache
with the licence kept next to the file.
