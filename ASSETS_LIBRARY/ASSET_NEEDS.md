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

## Status update — factory upgrade (2026-12-27, factory pass)

Done (verified in repo + `ASSET_INVENTORY.xlsx`):
- **C1** Camera presets wired into the library shot player (`camera/cameraPresets.js` + `shotPlayer.js` preset resolution, directional impact punch). **C2** lead-room helper (`leadRoomLookAt`). **C3** auto-frame helpers (`autoFrameTwo`, `impactPunchOffset`). **C4** `cameraSpeed` velocity helper + continuous-drift modifier. All backward-compatible with existing shot lists.
- **C5** `camera/scripts/validate-shot-list.mjs`; **C6** `camera/scripts/physics-lint.mjs`; tests in `camera/tests/camera-systems.test.mjs` (13 pass).
- **Props (code, not GLB):** `props/3d/index.js` — cake, candle, chair, door, phone, flashlight + beam cone, wall clock, framed picture, bowl, cup, book, hanging lamp. (A3 GLB packs still optional.)
- **Characters:** archetype presets as data (`characters3d/presets.js`, 13 presets), faceless silhouette builder (`characters3d/silhouette/`), expression/pose library (`characters3d/expressions.js`). (A4 GLB rigs still optional/user style call.)
- **A1** HDR downloaded: `textures/hdris/art_studio_1k.hdr` (CC0, not yet wired — B1). **A2** PBR sets downloaded: `anti_slip_concrete`, `blue_plaster_wall`, `brick_4`, `oak_wood_planks` (1k diff/nor_gl/rough, CC0).
- **Static paper grain** extracted to `materials/paperGrain.js`; horror film now uses library presets/clock/silhouette/grain.
- **A7 (partial):** `references/breakdowns/stickmans-explain-r3-study.md` written from the 2 verified R3 frames. Media files still user-supplied.
- **Moebius license:** `moebius-core` package.json says UNLICENSED but the repo carries a LICENSE file in the package — conflict noted here; do not redistribute the package until upstream clarifies. Internal/prototype use only is the current factory position.

## Status update — inheritance round (2026-12-27, gait/IK/trauma)

- **Gait/IK:** `characters3d/gait.js` — planted-foot gait (world-fixed stance, duty factor, late-settle swing) + analytic 2-bone IK, concepts from confusionlab (no license, rewritten ours) and paprika3d procedural-ik (Apache-2.0). Verified by `characters3d/tests/gait.test.mjs` (stance drift 0.0000m). Horror stair descent + parents' burst now use it.
- **Trauma shake:** `shotPlayer.js traumaShake` (trauma², linear decay, cap 1.0, deterministic noise) from majidmanzarpour game-feel (MIT) + paprika3d shake-last/rest-rig rules (Apache-2.0). Horror shots 5/12/15 use trauma punches.
- **Vendor copies:** `ANIMATION_BRAIN/vendor/paprika3d/` (Apache-2.0, selective), `vendor/threejs-game-skills/` (MIT, game-feel only). Full log in `INHERITED_SOURCES.md` Round 7.
- **Stickman Archer GLB (MIT)** inherited into `characters3d/stickman-archer/` (base + 5 variants, Idle/Walk/Run/Jump) — first skinned GLB character in the library; not yet rigged into a film (evaluation pending).
- **Moebius license (resolved documentation):** LICENSE file is MIT (© zlZayn); package.json UNLICENSED is stale metadata. Keep the LICENSE notice with redistributions.

## Status update — Tamil Nadu village batch (2026-12-27, animation still held)

- **Characters:** 17 TN archetypes as presets (19 keys incl. tn_naattukootam_farmer / tn_kalai_teacher aliases) + `createTnCharacter` attire accessories (moustache, towel, jasmine garland, plaits+ribbons, pottu, nose ring/stud, glasses, bun, cane, sacred thread, vibhuti, turban/head-towel, whistle + ticket bundle, snake basket with cobra, school bag/backpack, book in hand); elders get the new `hunched` pose.
- **Expressions/poses:** +8 TN expressions (respectful_namaste … praying_eyes_closed) → 23; +9 TN poses (+2 alias names) → 26 keys.
- **Props:** `props/3d/tn-village.js` — 73 builders + teashop alias (daily life 13, food 15, transport 10, trees 13, temple 13, rural 9) with TN palette and handles (steam, flicker, sway, wheel roll, water flow, bell swing). Library total now 143 prop builders.
- **Proof:** TEST_LAB gallery re-run — **164 items, 0 errors** (143 props · 6 creatures · 13 characters · 2 archers; 130 with update+trigger); contact sheet refreshed. Registry `tnVillage` key added; inventory regenerated. Midnight-rule scene/camera untouched this pass.

## Status update — TN refinement pass (2026-12-27, drape/geometry correction)

TN builders refined in place (not rebuilt): veshti = tapered wrap + front kattu pleat strip + hem/waistband + bare feet (shoe boxes recoloured skin); saree = pleated lower cone with fan lines + gold hem + diagonal pallu band; pavadai flared skirt; kurti tunic; elders ~8° whole-body lean + hunched pose + cane; pujari topknot + wider vibhuti lines; snake-charmer layered turban bands + bead necklace; conductor navy shirt + ticket pouch. Props: coconut palm ringed segmented trunk + bent drooping fronds + crown clusters; gopuram plinth + painted tiers + barrel vault + kalasam finials + niche; bullock/ther spoked wheels on pivots (spin around axle, 10 spokes); auto canopy segmented slabs + windshield frame; uruli rolled rim; chatti belly band + darker clay; kudam incised bands; kolam thicker loops + outer petals; charpai over-under weave; paddy golden-tip option. TN_PALETTE updated to exact hexes (terracotta B85C38, mustard D4A017, coconut 4A7C59, brass C5A059, vermilion D9381E, indigo 1F3A5F, vibhuti F2F2F2). Gallery TN samples expanded to all 17 archetypes (176 items, 0 errors); TN pack view is the contact sheet.

Still open: film-integration of TN/Archer/creature assets into shots, environments beyond the two sets, B1 wiring, music, reference media, Blender templates (A8).

## Status update — character & prop population (2026-12-27, animation held)

Midnight-rule animation frozen this pass (no scene/camera changes). Library populated instead:
- **Characters:** 28 bighead presets (family/horror: grandma, grandpa, toddler, teenager, twins pair, masked_intruder, ghost_child; action: ninja, samurai, boxer, thug, cop, soldier, assassin, crowd_unit + originals), 6 creature builders (dog, cat, bird, rat, shadow_hound, spider_creature), expressions 15 + poses 15, Stickman Archer loader wired (`loadStickmanArcher`, 6 variants).
- **Props:** 56 new builders added to `props/3d/index.js` (69 total) — horror, everyday, action/VFX and environment-linked sets, each returning `{group, mesh, state, update(t), trigger(), ...handles}` where animated.
- **Proof:** `ASSETS_LIBRARY/viewer/index.html` instantiates all 85 items (69 props · 6 creatures · 8 sampled characters · 2 archers) with 0 errors; contact sheet in `asset-gallery-contact.jpg`. `registry.json` gained threeJsCharacters/creatures/archerGLB/expressions/poses/threeJsProps/gait keys; `ASSET_INVENTORY.xlsx` regenerated.

Still open: film-integration of Archer/creatures into a shot, environments beyond night-room/stairwell, B1 texture/HDR wiring, music beds, reference media files, Blender templates (A8).

Still needed: B1 wire HDR/textures into scenes · B2 composer post chain · B3 instancing pass · B4 Blender GI test (needs A8) · A3 GLB prop packs (optional) · A6 more music beds · A7 1–2 Shorts files from user · A8 Blender starter templates · B6 narration decision (**user**).
