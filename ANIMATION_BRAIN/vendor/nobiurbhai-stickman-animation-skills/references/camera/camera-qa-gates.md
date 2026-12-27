# Camera QA Gates — pass / fail checklist

Run this end to end on every camera plan before calling it done. Any gate that fails is a rebuild of that beat, not a note to fix later.

## Rig gates

- [ ] `Camera`, `CamTarget`, and `FocusTarget` are all keyframed on every beat — never one alone.
- [ ] No linear moves, unless the subject is mechanical.
- [ ] Turns stay at or below about 2° per frame; orbits arc around the subject, never cut through it.

## Speed gates

- [ ] Camera is already moving at frame 1.
- [ ] First problem area is visibly larger within 0.5–0.9 s.
- [ ] Every simple move is 0.55–0.95 s; every snap reframe 0.35–0.60 s; every complex reveal 0.9–1.4 s.
- [ ] No simple dolly / punch-in over 1.2 s. No complex reveal over 1.6 s.
- [ ] No dead hold over 0.35 s (absolute max 0.4 s). No fully static hold ≥ 4 frames.
- [ ] No single move longer than 2.5 s — a longer beat has a second move.
- [ ] No continuous visible handheld shake — tiny drift on tracking shots and decaying impact shake only.
- [ ] Camera moving in ≥ 65% of frames. A meaningful visual change every 1.5–2.5 s.

## Move gates

- [ ] Every beat uses a **different** move from the recipe table.
- [ ] Move starts 2–4 frames before its trigger word; settles on the part name or result word.
- [ ] Hold after settle is micro-motion only (0.15–0.35% per frame drift).
- [ ] Dolly-zoom appears 1–2 times, 0.7–1.1 s each, hero height change < ~8%.
- [ ] Whip / pan appears at most once per Short (6–10 frames).
- [ ] Orbit angle 15–35° (max 35–55° only for a hidden side); neighbouring shots differ by ≥ 8° azimuth.
- [ ] Physical dolly used for build beats, not a plain zoom.

## Framing gates

- [ ] Build beat hero: 35–65% of frame height. Close-up hero: 60–70%.
- [ ] Hero under 25% in a build beat: REJECT. Hero over 80% in a build beat: REJECT.
- [ ] Hero near centre or a thirds intersection; headroom above the hero; bottom band clear.
- [ ] Foreground, midground, and background present in every shot.
- [ ] Focus lands on the contact point for every insert / punch-in.

## Anti-slideshow gate

- [ ] No camera move runs over a frozen scene — every move has subject or part motion during it.
- [ ] No beat passes with zero meaningful change (no camera arrival, no part motion, no focus change, no light change, no contact).
- [ ] If a preview feels slow: the move was shortened 25–40% before the scene was changed.
- [ ] If a preview feels flat: the zoom was replaced with a dolly and parallax layers were added.
- [ ] If a preview feels slideshow-like: part motion was added during the camera move.
