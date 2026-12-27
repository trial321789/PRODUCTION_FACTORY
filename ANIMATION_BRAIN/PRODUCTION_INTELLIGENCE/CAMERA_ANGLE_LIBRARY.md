# CAMERA ANGLE LIBRARY — preset catalog for all films

Machine-readable presets: `ASSETS_LIBRARY/camera/angles.json`.
Every shot in a shot list references a preset id here + its own pos/look/fov
(the preset is the *intent*; the shot supplies exact numbers). Sources
synthesised in our own words from the vendor copies (stickman-action-film,
stickman-animation, stickman-vs-world, stickman-kino, YTA study) and the
no-license repos' concepts (free_stick_man_video_skill, stickman-render,
Stickman-Draw-Skill — concepts only, nothing copied). See
`ANIMATION_BRAIN/INHERITED_SOURCES.md`.

FOV below is **vertical degrees at 540×960** unless stated. Pitch: degrees
down from horizontal (90 = straight down). Fill = subject height % of frame.

## Presets

| ID | Framing | FOV | Pitch | Fill | Move inside shot | Cut-in | Use |
|---|---|---|---|---|---|---|---|
| `establish_high` | Whole diorama/city | 44 | 35–45° down | world | Slow push 5% | fade-in only (opening) | Opening/closing bookend, scale |
| `establish_wide` | Long-lens city compression | 30–36 | 10–20° down | 30–50% | Slow lateral drift | cut | Place feel, skyline |
| `street_push` | Street-level medium wide | 46 | 0–10° down | 40% | Push-in 8% | hard cut | Entering character world |
| `hero_low` | Low angle looking up | 36–40 | −10° (up) | 60–75% | Push-in + breathing 0.008 | hard cut | Hero intro, tower/core threat |
| `face_closeup` | Head + shoulders | 36 | 0° | 65–80% | Locked (tripod) or ≤3% push | cut on reaction | Freeze/surprise/decision beats |
| `ecu_eyes` | Eyes/face detail | 28–32 | 0° | face 90%+ | Locked | cut | Shock peak, last 0.5–1 s of a beat |
| `prop_insert` | Hand/screen/light detail | 38–42 | 15–30° down | 50–70% | Locked or snap focus | cut on action | Traffic light, screen, hand, weapon |
| `top_down` | Near-plan view | 40 | 70–85° down | world pattern | Slow rotate/push ≤5% | hard cut | Control/system moments, maps |
| `dutch_glitch` | Normal shot + roll | 40 | varies | varies | Roll ±0.10–0.25 rad max, glitch frames only | smash cut | Disruption beat ONLY |
| `ots_screen` | Over-shoulder, screen sharp | 38 | 5° down | screen 60% | Slow creep push | cut | Someone reading/using a device |
| `pov_drone` | Fast forward POV | 52–60 | −5° | world rushes | Continuous forward, banking roll | cut on move | Drone/chase energy |
| `whip_react` | Pan to reaction | 39 | 0° | face 50% | Whip 0.22–0.28 s, easeInOut, roll ≤0.035, land centred | whip (≤1/scene) | Attention transfer A→B |
| `snapzoom_punch` | Same framing, FOV punch | 39→33 | locked | +18% size | 0.22 s punch, settle | cut on word/beat | Comedy/discovery emphasis |
| `dollyzoom_reveal` | Vertigo | 42→31 | locked on subject | subject size locked | Dolly back + FOV narrow | cut | Realisation, threat reveal |
| `bullet_orbit` | Slow-mo orbit | 38 | 0° | head 70% | Time 0.05–0.3× while yaw sweeps | hard cut in, cut out on resume | The held moment before impact |
| `track_alongside` | Side tracking (vehicle/runner) | 44–50 | 0–5° | 50–65% | Match subject speed, foreground streaks | cut on action | Speed, journey, brake-stop |
| `continuous_drift` | Any framing + base drift | shot fov | shot pitch | shot fill | Scale 1.0→1.07 + diagonal pan over whole shot, sine.inOut; parallax layers 0.4×/1.0×/1.5× | — (modifier, combine with any preset) | Fast-paced acts: camera never fully stops |
| `leadroom_track` | Smart follow | shot fov | shot pitch | subject + lead space | Follow weight ~0.35, look-ahead = clamp(vx·0.22) ahead of subject, handheld breathing on close-ups, bounds clamp so set edges never break frame | cut on action | Walking/driving subjects |
| `autoframe_two` | Solve framing for two subjects | solved | solved | both + padding | Static solve per shot: centre = midpoint, zoom from spans+padding, clamp zoom range | cut | Two-character coverage without guessing |
| `impact_punch` | Auto-frame + punch system | solved | solved | fighters 60–85% | Punch-in + shake (by force dir) + roll on contact frame; effects placed from real contact position | cut on movement | Fight/action beats |

## Transition specs (cut across presets)

- **Velocity-matched cut**: exit velocity of shot A = entry velocity of shot B
  (same direction, equal or greater speed). Never reverse camera direction
  without an impact cause. Types: zoom-through, waterfall (vertical velocity
  carry), whip-to-cut, pan-to-tilt, push-to-cut.
- **Causal punch-in**: scale pulse 1.35–1.75× is too much for 3D — use
  snapzoom_punch (FOV) or dolly ≤8% for words/beats; reserve big punches for impacts.
- **Hard cut** default; **soft cut** = same camera path continues across the
  cut (reposition in 3D during the move); **whip cut** per preset above;
  **fade** bookends only.
- Flash safety: impact flashes count toward ≤3 flashes/second. Measure exports.

## Methods that must accompany the presets

1. **Staging study**: to learn a reference, measure each shot (timing, size,
   FOV from perspective lines, pitch, move, cut type) and rebuild the shot
   list as data with our own subjects. Story/designs are not copied.
2. **Smart camera**: keyframed path + soft follow + velocity look-ahead
   (lead room clamped) + bounds clamp + micro handheld only on reaction
   close-ups (amp ~2–3 px at 540 wide, scaled).
3. **Auto-framing**: two-point solve (midpoint + span/zoom clamp) and
   impact auto-frame (subject boxes at contact frame) replace guessed
   distances.
4. **Physics lint** (run before visual scoring): zero teleports, zero
   unintentional overlaps, feet planted in motion bursts (5-frame strips at
   walk/impact), safe zones clean (faces out of lowest fifth/right rail on
   9:16), ≥3 calm reaction beats in dialogue-free films, props never
   teleport (rest → held → thrown → landed states continuous).
5. **Self-review loop**: capture contact sheets (plus fine strips around
   cuts/impacts), read every frame, fix the single highest-impact defect,
   re-capture. A render that exists is not a render that worked — verify
   dimensions/duration/freeze-scan on the encoded file.

## Implementation status in our code

- `three-js/3d/src/systems/cameraDirector.js` — basic GSAP position/target
  shots only (needs upgrade to this library: preset ids, FOV per shot,
  lead-room follow, bounds clamp).
- `aiTakeover.js` — hand-built SHOTS list (10 shots) implementing
  establish/street/low/face-closeup/top-down/core-closeup by hand.
- Vendor code available to adapt (MIT/ISC/Apache): stickman-animation
  `cinematic.mjs` camera director, threejs-scenes `composer-setup.js` +
  camera scripts, stickman-vs-world `cameraEngine.ts` concepts.
- TODO (base, not film-specific): one `CameraDirector` upgrade implementing
  presets + smart lead-room + autoframe + whip/snap/dollyzoom moves,
  driven by the shot-list JSON schema (`ANIMATION_BRAIN/templates/`).

## Measured viral pace rules (added 2026-12-27, round 4)

Sources: nobiurbhai camera recipes + Zack measurements (vendor copy,
MIT), cross-checked with stickman-action-film and stickman-animation.
Choose a pace row per film in the shot list; do not mix randomly.

| Rule | Fast genre (Zack-style) | Standard (Ricks-style) |
|---|---|---|
| Median shot / composition | ~1.4 s | ~2.1–2.3 s |
| Camera moving on frame 1 | 99% of shots | continuous flight, new composition ~2.1 s |
| Hard cuts | several/min allowed | ≤2 per video preferred (moves/dissolves instead) |
| Meaningful visual change | every 1.5–2.5 s | every 1.5–2.5 s |

- **Dead hold max 0.35 s** (never exceed 0.4 s): dead = camera AND subject
  AND environment all still together. No fully static hold ≥4 frames unless
  subject/environment motion fills it. Micro-motion exemption: hold creep
  0.15–0.35%/frame drift + breathing/blink/tremble/particles = alive, not dead.
  Any deliberate freeze beat must be marked in the shot list with its reason
  and keep micro-motion (our AI-film freeze is such a beat — keep drift).
  A camera move over a completely frozen scene is forbidden: every move
  rides on subject or environment motion (anti-slideshow gate).
- **Speed gates**: simple emphasis 0.55–0.95 s · snap reframe 0.35–0.60 s ·
  normal reframe 0.25–0.60 s · complex reveal 0.9–1.4 s. Reject simple
  dolly/punch >1.2 s, complex reveal >1.6 s, any single move >2.5 s (add a
  second move instead). Whip 6–10 frames, max 1 per short. ~6 moves/10 s;
  camera moving in ≥65% of frames.
- **Hero fill gates**: build beats 35–65% of frame height, close-ups
  60–70%. Under 25% in a build beat = reject (camera too far), except the
  opening establishing and final wide payoff. Over 80% in a build beat =
  reject (context lost). Object-only shots allowed only when the mechanism
  itself is the evidence; hook/payoff human beats keep the hero.
- **Timing law**: move starts 2–4 frames before the trigger word, settles
  on the noun/result word, hold after settle = micro-motion only, next move
  begins at the next problem word. If a move reads slow in preview,
  shorten it 25–40% before touching the scene.
- **Dolly-zoom**: 0.7–1.1 s, hero height change <8%, 1–2 per film, keyframe
  camera + target + focus + focal length together (danger: dolly-in +
  zoom-out; scale shock: dolly-out + zoom-in).
- **Inside moves** (for INSIDE_EXPLAINER_SYSTEM): macro plunge through
  matter (one continuous move, hero size stable), slicing reveal plane
  (cross-section travels through the object), micro-tracking lock (camera
  locked to a tiny moving particle/mechanism), inside push (through the
  opening into the interior proof).
- **Motion finishing**: blur shutter ≈0.35–0.5 on fast moves; impact kick =
  7-frame sign-flip decay (not wobble); overshoot 2–4% on mechanical locks.
- **Motion layers**: ≥4 of 7 per shot — (A) story action, (B) face changes,
  (C) body idle, (D) reactors, (E) props/effects, (F) living environment,
  (G) parallax/camera glide. Fewer = unfinished shot.
- **Blind judge QA** (concept paraphrased from a PolyForm-NC source —
  no code/text copied): a fresh agent compares our contact sheet labelled
  X/Y/Z against two genre hits without knowing which is ours; fix exactly
  what it names, re-judge with a new agent, bar 8/10, stop after one fix
  round if it stalls. Complements (never replaces) the independent critic.
- **Captions v3** (pointer): max 2 words/label, never 3; line height ≤5.0%
  of frame height; no styled/highlighted word inside the caption band —
  big numbers live on the objects they count. Full rules in
  CONTENT_INTELLIGENCE/CAPTION_DESIGN.md + vendor copies.
- Unverified candidate (source link 404 at audit, 2026-12-27):
  "snap then creep" (snap-zoom onto subject, then slow creep push) and
  soft dissolves — recorded as candidate presets only, pending a working
  source link from the user. Do not cite as measured until verified.
- **Camera-line vocabulary** (vidarc, MIT vendor copy): every shot written as
  name + seconds + easing + target; speed words slow/medium/fast by
  size-change %/s; easing law — **first shot never ease-in (hook = ease-out,
  fastest on frame 0)**, inertia (35% linear + 65% smoothstep) as the
  in-sequence default; transitions named per shot (hard/match/whip/dissolve/
  iris/wipe/smash/J/L-cuts) with cut seams inside motion at matched velocity;
  spend dolly-zoom/freeze/smash once — rarity is what makes them land.
