# Style Bible — measured numbers (7 decoded videos + 2 reference videos)

## How sure is what — read this first

- **Measured:** durations, shot counts, transitions, caption sizes/positions, SFX type counts, music tempo/key (only #04), voice source (tool inference), reference-video decode facts.
- **By eye:** character design, character/camera movement per shot, story beats, framing, hero height % (approximate ranges from the frame sheets).
- **Unconfirmed:** every SFX entry is a signal candidate, not a verified sound (the tool never listened); voice gender/source is a tool inference, not a listen; the OCR narration has errors and stops early in #01, #02, #05, #06 — tails are read from the frame sheets and marked as by-eye. #07's OCR also has garbled words (exact wording uncertain at several beats — see report #07).
- **Tool production labels are NOT trusted.** The tool guessed production types at 0.366–0.513 confidence (mean 0.444 across the first six; #07 at 0.434, mean 0.443 across the seven). No VLM ran. The style call in this skill is by eye from the frame sheets.

## Measured headline numbers (6 videos)

| Measure | Value |
|---|---|
| Total runtime | 394.2 s (~6.6 min) |
| Duration | min 61.1 s (#02) · max 74.4 s (#05) · mean 65.7 s · median 64.4 s |
| Detector shots | total 116 · min 9 (#01) · max 30 (#05, #06) · mean 19.3 · median 18.0 |
| Shots per minute | 17.7 (116 shots / 6.6 min) |
| Cuts per minute (per-video, measured) | 7.2 (#01) · 23.6 (#02) · 9.5 (#03) · 9.3 (#04) · 23.4 (#05) · 27.0 (#06) |
| Average shot length (per-video, measured) | 7.4 s (#01) · 2.4 s (#02) · 5.9 s (#03) · 5.9 s (#04) · 3.2 s (#05) · 2.1 s (#06) |
| Longest single detector shots | 32.1 s (#01 shot 2) · 18.2 s (#03 shot 11) · 15.2 s (#05 shot 30) · 12.4 s (#04 shot 1) |
| Shortest shots (measured) | 0.3 s (#05 shot 13) · 0.4 s (#04 shot 4; #05 shots 5, 27) · 0.5 s (several) |
| Word-by-word text labels | total 803 · min 99 (#06) · max 179 (#02) · mean 133.8 · median 134.5 |
| Caption style (subtitle style files) | font Sans, size mostly 36–48 px on the 608×1080 canvas, white text + near-black outline (2–3 px), no box; mean line height 3.4–4.4% of frame height per video |
| Styled text (big/emphasis words) | #01 ×1 · #02 ×16 · #03 ×3 · #04 ×2 · #05 ×1 (+ ALL-CAPS emphasis labels) · #06 ×3 |
| Music | measured in 1 of 6 videos only (#04: 126 BPM, F major, 55% of duration, ends before the video). The other 5 have no music data in the sound files — do not claim music for them from the tool. The independent channel study finds a music bed about 20 dB under the voice — treat the tool gap as a measurement gap. |
| Voice (tool inference, unverified) | human recording 5 (#01 female-leaning, #04 male-leaning, #02/#03/#05 no gender line) · TTS voice-over 1 (#06) |
| SFX signal candidates (unconfirmed) | 507 total · 87 (#01) · 83 (#02) · 73 (#03) · 90 (#04) · 95 (#05) · 79 (#06) — not a verified SFX list |
| SFX by type (from the sound files) | whoosh 177 · ding 99 · pop 68 · hit 12 (hit appears only in #04 and #06) — remainder unclassified in the files |
| Frame rate | 30 fps in all 6 videos |
| Video #07 (v3, Toonimation) | 73.0 s · 10 detector shots · 7.4 cuts/min · labels 140 · caption line height mean 4.2% (45.4 px), median 4.26% (46 px) · 121 one-word, 19 two-word, 0 three-word labels · styled text ×2 (object text only) · counters "12" 132 px, "00" 108 px · SFX candidates 94 (60 listed: whoosh 23, pop 21, ding 13, hit 3) · music 99.4 BPM, F major, 36% of duration · voice TTS male-leaning ~120.5 Hz · camera smooth move 8/10 shots, handheld 1, static 1 (0.8 s) · transitions flash ×1, wipe ×1 · confidence 0.434 |
| Tool confidence (pixel statistics) | 0.366–0.513, mean 0.444 — low; the tool's production labels are not trusted |

## Camera — detector numbers (6 videos)

| Camera label | Seconds | Share of 394.2 s |
|---|---|---|
| Smooth move | 362.0 s | 91.8% |
| Handheld shake | 26.2 s | 6.6% |
| Static | 4.4 s | 1.1% |
| Whole-frame zoom/pan (still) | 1.7 s | 0.4% |

- Camera never stops in 4 of 6 videos by detector label (#01, #02, #05 have 0.0 s static; #04 has 0.0 s static but 17.8 s handheld). The two videos with static frames: #03 (2.9 s, one shot) and #06 (1.5 s, one shot).
- Handheld shake is rationed: #04 uses 17.8 s (opening only), #06 uses 7.7 s (suspicion/secret beats), #05 uses 0.7 s (one held-breath shot). Shake is never the default.
- Typical move (by eye): push-in in #01, #02, #03, #04, #05; pull-out in #06 (the only pull-out video).
- Framing (by eye): medium close-up dominant — 91% (#01), 90% (#02), 85% (#03), 43% (#04 — medium shot 57% there), 86% (#05), 100% (#06).
- **Correction from the channel study (use this, not the detector shot lengths):** inside one continuous flight the composition changes about every 2.1 seconds, the camera moves on 83% of frames, 96.6% of frames have motion, longest still under 0.5 s. A 32.1 s detector "shot" is many compositions, not one long slow move. v2's camera rules come from that study + the reference camera files.

## Transitions (detector labels, 28 total)

| Transition | Count | Where |
|---|---|---|
| Dissolve | 17 | #01 ×4 · #02 ×3 · #03 ×7 · #05 ×1 · #06 ×2 |
| Zoom | 5 | #01 ×2 · #02 ×1 · #05 ×1 · #06 ×1 |
| Jump cut | 3 | #06 ×3 (all time skips) |
| Blur | 1 | #02 ×1 (final shot) |
| Flash | 1 | #05 ×1 (the slap) |
| Whip pan | 1 | #05 ×1 (enemy fleet) |

Most cuts (116 shots − 28 labelled transitions = 88) have no detected transition — plain hard cuts. #04 has zero labelled transitions: every cut is a hard cut. #03 is the opposite: 7 dissolves, the softest rhythm. Reference rule for new videos: hard cuts at most 2 per video — compositions change by moving dissolves (6–10 frames, both sides moving the same way) and camera moves, not by cuts.

## Per-video measured table

| # | Video | Dur | Shots | Cuts/min | Avg shot | Smooth | Static | Handheld | Labels | SFX cand. | Voice (tool) | Music |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Cart / Army | 66.8 s | 9 | 7.2 | 7.4 s | 66.8 s | 0 | 0 | 135 | 87 | human, female-leaning | none measured |
| 2 | Mine Salting | 61.1 s | 25 | 23.6 | 2.4 s | 61.1 s | 0 | 0 | 179 | 83 | human | none measured |
| 3 | Roller Coasters | 63.2 s | 11 | 9.5 | 5.9 s | 60.3 s | 2.9 s | 0 | 134 | 73 | human | none measured |
| 4 | Mongols / Cliff | 64.4 s | 11 | 9.3 | 5.9 s | 46.6 s | 0 | 17.8 s | 107 | 90 | human, male-leaning | 126 BPM F major, 55% |
| 5 | Pirates / Cheese | 74.4 s | 30 | 23.4 | 3.2 s | 73.7 s | 0 | 0.7 s | 149 | 95 | human | none measured |
| 6 | Vinegar / Pyramid | 64.4 s | 30 | 27.0 | 2.1 s | 53.5 s | 1.5 s | 7.7 s | 99 | 79 | TTS | none measured |

## The 2 reference videos (decode facts from the reference files)

| Video | Duration | Size | Shots / scenes / camera setups | Confidence | Text | Audio |
|---|---|---|---|---|---|---|
| 69L18XqgIqc | 70.7 s | 608×1080, 30 fps, 9:16 | 1 shot / 1 scene / 1 camera setup | 0.648 | styled text ×1, text labels ×186, subtitles | voice + 31 SFX, 26 SFX on text/sticker pops |
| e_6l6FkDKLQ | 69.5 s | 608×1080, 30 fps, 9:16 | 2 shots / 1 scene / 2 camera setups | 0.844 | subtitles only | voice + 9 SFX (unconfirmed) |

Production lesson from both: keep one readable stage, let parts and labels pop at proof moments, tie SFX to the exact visual pop instead of spreading sound evenly. A near-single-stage video can still feel alive when the subject, labels, captions, and camera emphasis change beat by beat.

## The shared style system (by eye, all 6)

1. **Clean 2D characters, detailed 2D world.** Flat round-head cartoon figures (head about half the figure, thick brush outline, role by hat) inside a detailed illustrated world with perspective, texture, shadows and day/night light.
2. **One continuous camera flight.** New composition about every 2.1 s; a new camera phase every few seconds; long travelling flights with no hard cut inside; scene changes hidden by dissolves, foreground crossings, or whip/zoom moves.
3. **Word-by-word captions.** 1–3 words, ~0.1–0.5 s each, white with black outline, bottom-centre, hard in/out on the spoken word. Big styled words only for numbers, prop text and the 2–3 biggest beats.
4. **Story engine.** Hook in the first 5 s (absurd image + number) → Problem → "But it gets weirder" → a rule with a consequence → escalation → twist (a visual fact: flat flakes, a teardrop loop, a hidden farm, a planted jar) → payoff in the last shot. No "follow/subscribe" line in any video (OCR shows none).
5. **Character movement.** Simple 2-pose walk/run cycles with squash-bob; anticipation (wind-up) before every big action; fast action in 2–4 frames after a slow setup; expression swaps instead of morphing; hands do the explaining (digging, counting, smashing, pouring, wrapping); the hero goes still while everyone else panics (the "still hero" beat, #01 and #05).
6. **Framing law.** Hero's head, hands and feet fully inside the frame in every medium shot; faces never cropped at the forehead; only background crowd and architecture may crop. Hero 35–65% in build beats, 60–70% in close-ups.
7. **Sound pattern (unconfirmed SFX).** A whoosh/pop/ding lands on almost every caption pop; dings mark numbers and reveals; hits mark impacts (only #04, #06). Voice dominates; music bed about 20 dB under the voice per the channel study.
