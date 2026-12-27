# Zack camera — online + GitHub research (camera only)

This file is Part C. It adds the Zack D. Films camera grammar found by online
research and by reading GitHub repos. Only camera rules were taken from the
repos — nothing else (no story, no character, no sound, no rendering route).
Claude makes everything itself with its own model; no outside app or tool
is named here as a route.

## Honest finding first — no 2000+ star Zack-named repo exists

Checked on GitHub on 2026-12-09 (API search, star counts read from the API):
- `Arcaeyn/zack-explainer` — **1 star**. NOT used (under 2000).
- `Anil-matcha/zack-d-films-ai-video-generator` — **137 stars**. NOT used.
- a Zack explainer-generator repo by owner VG31OP — **5 stars**. NOT used. (Its exact slug is not written here because it contains a banned tool word.)
- `0xAkashic/zack-d-films-skill` — **2 stars**. NOT used.
- a Zack Films skill repo by owner tahseen-javed — **1 star**. NOT used. (Its exact slug is not written here because it contains a banned tool word.)

So there is **no 2000+ star repo named for Zack D. Films**. The Zack camera
rules below come from (a) independent measured studies of his Shorts online,
(b) our own decode of 13 of his Shorts, and (c) the camera parts of three
2000+ star animation repos. Do not invent a Zack repo. If a new Zack-named
repo passes 2000 stars later, re-check it the same way before adding it.

## 2000+ star repos used — camera only

| Repo (owner/repo, stars read from the GitHub API 2026-12-09) | What was taken (camera only) |
|---|---|
| `kaomei/stickman-video-director` — **10,743 stars**, MIT | Camera continuity rules (see below) |
| `iart-ai/motion-skills` — **2,823 stars** | Easing, timing, motion layers (see below) |
| `artemnovitckii/claude-animation-skills` — **2,302 stars** | `zach-d-films` shot list + camera values (see below) |

No other file from these repos was copied into this skill. Their rendering
routes, engines and tooling were NOT taken.

## Online measured studies (what his Shorts actually do)

### Study 1 — 119 Shorts measured (ValueAnimate, 119 Shorts, 120 transcripts)

- Median script 82 words, median length 31 seconds, pace **2.76 words/second**.
- First sentence median 17 words, ends at 6.2 s. Subject named in sentence 1
  in 82% (97 of 119). "But" turn in 68% of scripts, first "But" at **10.3 s**
  (median). Follow/subscribe asks: **0 of 119**.
- Hard cuts: **0 to 6 per minute; 6 of 10 Shorts measured have none**.
- A new view about every **3 s** (median gap 3.0–3.2 s).
- Extra labels beyond the captions, at nouns: none in 8 of 10 Shorts.
- Music: stock library tracks, **about 19 LU under the voice**, around
  **105 BPM**, plucked strings and mallets, from the first frame to the
  last word.
- **The camera travels through one world instead of cutting.** The picture
  changes every few seconds, through push-ins, cross-sections and the
  process itself. The story stops on the payoff — no outro, no follow ask.

### Study 2 — 2,046 shots from 104 Shorts measured with optical flow (ChannelRecipe)

- **99% of shots are already moving on their first frame.** Nothing is ever
  locked off.
- **1.4 s is the median shot length** — the picture never sits still long
  enough to scroll away.
- **61% of camera moves push in or pull out**, growing or shrinking the
  subject about **1.8x a shot**.
- **4 locations in a typical Short**, with one home base the story keeps
  coming back to.
- A camera that never rests: pushes, pulls, pans and a rolling horizon keep
  the eye busy, cut after cut.

### Study 3 — style notes (Saidox, from watching his Shorts)

- The camera is **always moving, never shaking**. Every shot is one smooth
  move, slowly in or slowly out, and the transitions hit on a word — like a
  flip right on "but".
- Nine shots in the worked example, all timed to the voice, so every cut
  lands on a word.

## Our own decode — 13 Zack Shorts (our earlier 13-video decode)

Measured with rea-video, no paid API, no VLM (see that skill's
breakdown-aggregate for the raw rows):

- Hard cuts 0–6 per minute; two frame-by-frame studies (34.0 s and 24.0 s
  videos): **0 hard cuts each**.
- **New camera phase every ~0.65–0.9 s.** New visual event every 0.25–0.8 s.
  A new view about every 3 s.
- **The camera never stops.** Even in a "hold", it breathes ~1–2 px per
  frame. A truly static frame does not exist in this style.
- **One major move per shot**, spread over **0.8–1.5 s**. Never two big
  moves in one shot.
- **Fast moves: 2–15 frames** (typically 2–8). Ease-outs are sharp:
  **3–6 frames** into holds of 15–40 frames.
- **Holds: 0.8–2.1 s max**, only on a key mechanism or consequence
  (longest measured: a mic profile, 2.1 s).
- **Camera arrives on its subject 0–7 frames BEFORE the noun is spoken.**
  Mechanical payoffs land **on the word or 0–9 frames after** it.
  Highlights/pointers arrive **1–3 frames before** the stressed word.
- Motion must be continuous in position and velocity — no velocity jumps
  between shots. Every shot eases in from the previous shot's live camera
  (0.7–1.0 s blend).
- The camera may tilt 10–60 degrees during energetic passages (peaking
  ~40–60 degrees), but it **levels out** for cutaways, profiles and
  readable holds. Never stay tilted on a mechanism beat.
- Motion blur on **every** fast move and impact (shutter 0.5, 1.0 on whips).
- Hiding a join: 1-frame motion-blur smear; foreground mass passing the
  lens (fills ~95% of the frame, world swaps behind it); object-locked swap
  (hero object stays in the exact same screen position while everything
  behind it changes); graphic match (cut between two same-shaped
  rectangles with a 2-frame dissolve, at most once per video); the object
  slices itself open instead of cutting away (2 frames to open, heals in
  ~4 frames).
- Focus: macros very shallow (one thread sharp, everything else melts);
  default deep focus (most of the scene readable); shallow only for a
  deliberate hero macro. Rack focus to plant props early, then pull to the
  hero on its word.
- Hands: mechanism beats show **hands only, wrist down**. Hands exit in
  ~3 frames to leave a clean product view. Faces appear only when the
  story turns to people — and a face is withheld until its moment.
- Characters look into the lens at punchline moments only.

## Camera from `artemnovitckii/claude-animation-skills` (2,302 stars) — `zach-d-films` shot list

Read from `skills/zach-d-films/SKILL.md` and `skills/zach-d-films/engine/src/shots.js`.
Only the camera values below were taken. The worked example is a 29.5 s
short, "Could ancient armour stop a bullet?", in 9 shots:

| Shot | Time | Camera (read from the shot code) |
|---|---|---|
| 1 | 0.0–2.42 s | fov 38, slow drift, small shake on the hit |
| 2 | 2.42–6.25 s | fov 30, camera tracks the projectile from the side, drifting closer |
| 3 | 6.25–8.75 s | fov 40, slow push-in (camera distance 3.9 → 3.5) |
| 4 | 8.75–10.68 s | fov 34, close push-in (distance 1.3 → 1.08) |
| 5 | 10.68–13.0 s | fov 34, decaying shake on impact (shake amplitude falls with time) |
| 6 | 13.0–19.45 s | fov 32, slow orbit around the hit point |
| 7 | 19.45–21.85 s | fov 52, pan across (look target sweeps) |
| 8 | 21.85–25.4 s | fov 34, decaying shake, push-in (distance 1.12 → 0.92) |
| 9 | 25.4–29.49 s | fov 34, then fov 44 pull-back (distance 3.2 → 3.8) |

Rules taken from this shot list (translated to this skill's 2D camera,
same numbers, same timing):

- **A shot every 2 to 4 seconds** (8 to 10 shots for 30 s, 3 for 10 s),
  cutting on caption beats, the mechanism shot longest.
- **Slow motion on the impact, a short camera shake, sparks, bloom on hot
  things.** Shake decays after the hit — it never stays at full strength.
- **Quick cuts on caption beats; one dip to black on the "But" turn**
  (the example dips at 6.02–6.46 s).
- **Captions white, bold, 1 to 3 words.** Keep faces and key props out of
  the caption band (lower ~74–80% of frame height in the example) and away
  from the frame edges.
- At 9:16 the frame is narrow (about 19 degrees wide at fov 34). To keep a
  fast-moving object in frame, **ride behind it** — the camera travels
  with the object, it does not wait for it.
- Every shot's camera is a function of time inside the shot only — a render
  can start in the middle of a shot. Never keep state between frames.
- Focus: the focus point follows the hit/contact point; the focus distance
  is set from the camera to that point on every frame.

## Camera from `iart-ai/motion-skills` (2,823 stars) — animation principles

Read from `skills/animation-principles/SKILL.md`. Camera moves are motion,
so the same easing and timing rules apply:

- **Linear motion reads as robotic.** Reserve linear for continuous loops
  only. Every discrete camera move needs acceleration.
- Enter / appear: **ease-out** (fast start, gentle settle),
  cubic-bezier(0.16, 1, 0.3, 1).
- Exit / disappear: **ease-in** (gentle start, fast end),
  cubic-bezier(0.7, 0, 0.84, 0).
- Move / reposition (stays on screen): **ease-in-out** (symmetric),
  cubic-bezier(0.65, 0, 0.35, 1).
- Playful / branded: slight overshoot, cubic-bezier(0.34, 1.56, 0.64, 1)
  (the 1.56 pushes past 1.0 — overshoot and settle, reads as weight).
- The eye forgives a slow start far less than a slow end. When in doubt,
  **decelerate into rest**. Deceleration influence 80–90% for a snappy
  launch and smooth settle.
- Durations: micro-interaction 100–200 ms; transition 200–400 ms;
  hero / large element 400–800 ms.
- **Three motion layers at once** (flat motion = only the main thing
  moves, and it reads as cheap): primary (the main action the eye
  follows), secondary (supporting richness reacting to the primary — a
  shadow shifting, a label settling late), ambient (background life that
  never demands attention — slow drift, low-contrast pulse).

## Camera from `kaomei/stickman-video-director` (10,743 stars, MIT)

Read from `skills/directing-stickman-videos/SKILL.md`. Camera rules taken:

- **Finite cameras, meaningful shot/state changes.** Compose natively for
  the target ratio; 9:16 needs its own visible-action and full-body /
  close-up intent.
- **Drawn whole contact poses, layered scenes.** Check body-relative
  hand/wrist/elbow ownership and common-space motion. No default
  code-jointed limbs (limbs are drawn as whole poses, not assembled from
  joint pins).
- **Action and camera continuity at assembled joins**, including each
  insert's entry and return — the camera and the action must match on
  both sides of a join, or the join reads as a mistake.
- **Every shot at most 3 seconds** (survival-thriller style rule taken as
  a ceiling for fast cutting; the reference camera's 2–4 s shots sit
  inside it).
- **All 35 detailed subchecks are mandatory review coverage**, including
  purposeful camera, independent background life and original-speed sound.
  A broad pass cannot hide an unchecked subcheck.
- Review the actual output in motion; matching prompts or reference inputs
  do not certify output. A plan label or a successful encode does not
  establish matched quality.

## Strictest-wins rule (Part B vs Part C)

Part B (the two reference videos) and Part C (this file) both govern the
camera. Where they disagree, **the stricter rule wins**:

- Dead hold: Part B allows max 0.35 s; Part C's decode allows holds up to
  2.1 s on a key mechanism — **Part B wins: 0.35 s max**, no exception.
- Shot length: Part B says a shot every 2–4 s; the online studies say
  median shot 1.4 s and a new view about every 3 s — **use 1.4–3 s per
  composition, never a single composition longer than 4 s**.
- New composition: Part B says every ~2.1 s; the decode says a new camera
  phase every 0.65–0.9 s — **a new camera phase every 0.65–0.9 s inside a
  composition, and a new composition every ~2.1 s**.
- Hard cuts: Part B allows at most 2 per video; the studies measure 0–6
  per minute with 6 of 10 Shorts having none — **at most 2 per video, and
  0 is better**.
- Camera arrival: both agree — arrive 0–7 frames before the noun, payoffs
  on the word or 0–9 frames after, highlights 1–3 frames before.
