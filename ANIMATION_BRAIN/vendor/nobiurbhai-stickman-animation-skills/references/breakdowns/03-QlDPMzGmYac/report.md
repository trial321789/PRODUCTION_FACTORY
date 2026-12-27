# #03 — This Shape Saved Roller Coasters (Ricks Clips)

- **Video ID:** QlDPMzGmYac · **Channel (download metadata):** Ricks Clips · **Views (download metadata):** 14,970,346
- **Duration (measured):** 63.2 s · **Size:** 608×1080 (9:16) · **FPS:** 30.0 · **Detector shots:** 11
- **Decompose:** rea-video 0.1.0, commit 658aa69, no VLM. Tool production labels are not trusted. Style call is by eye from the frame sheet.
- **Evidence in this skill:** `frame-sheet.jpg` (original rea-video frame sheet, compressed) · `assets/frame-sheets/03-QlDPMzGmYac/frame-sheet-9tile.jpg` (9 real frames, evenly spaced, compressed) · `storyboard.jpg` (compressed). Per-shot first/last frames, the audio image and the per-shot rea-video notes were left out to keep this skill under the 30 MB limit; the shot-by-shot table below carries the same information.

## Style, by eye (this video)

- **Characters:** clean 2D, big round white heads, red-cap hero, rival with slick hair and a smug grin. Faces swap (proud → annoyed → worried → smug → horrified).
- **World:** detailed 2D illustration — amusement park with coaster tracks, ferris wheel, red carpet, night sky with moon, road with a car. Day park vs night rebuild vs morning opening.
- **Colour:** bright park blue and green by day, deep night blue with moonlight, red carpet + red cart as the accent.

## Story — hook, chain, twist, payoff (OCR + frames)

- **Hook (0–5 s):** the loop cost him everything — hero standing on the coaster track, the loop towering behind him.
- **Problem:** the rival copies it bolt by bolt (the only static shot, 2.9 s — stillness marks the copying).
- **Escalation:** test dummy in the cart; the crushed soda can; "OPENING TOMORROW" banner. Night: hero rebuilds the loop bottom into a long, lazy curve.
- **But:** the rival laughs, sneaks in, cranks the loop sides until it is tall and skinny; the first cart snaps like a twig.
- **Twist (visual fact):** the teardrop loop shape works; the rival's perfect circle fails. Shown with the car-on-a-hairpin analogy acted out on the road.
- **Payoff:** the loop shape, the dummy, the hammer, the gentle bottom; final wide of the park with the perfect loop. The owner rides it; the rival's circle is the joke.
- **Loop:** ends on the park wide. No "follow/subscribe" line.

## Shot-by-shot table (measured times + by-eye movement + hero height %)

Hero height % is by eye from the frame sheet (approximate). **V2 gate:** build beat 35–65%, close-up 60–70%, under 25% in a build beat = REJECT. **V2 camera:** the detector's long shots (9.4 s, 18.2 s) are re-composed every ~2.1 s in v2.

| # | Time | Dur | Shot size | Camera — v2 recipe (duration) | Character action + hero height % | Face | Background / world | Transition in | V2 gate |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.0–7.0 | 7.0 s | Medium → close | Establish push 0.5–0.9 s, then tilt up (loop), re-compose at ~2.1 s | Stands with arms out (presenting the loop), then walks a few steps along the track; head turns to look up at the loop. Hero ~50% | Proud grin, eyes up at the loop | Coaster track, loop towering behind | — | PASS |
| 2 | 7.0–9.9 | 2.9 s | Medium | Static (detector) — the ONLY locked shot; v2 keeps it only with its meaning (the copying) and max 0.35 s still is NOT met here, so in v2: hold with micro-motion + a slow drift, never a frozen 2.9 s | Hero points at the board (arm extends, finger taps the loop drawing). Hero ~45% | Annoyed, mouth flat | Blueprint board, rival's loop behind | — | NOTE: v2 forbids a 2.9 s frozen hold — rebuild as a breathing hold with micro-motion and a slow drift |
| 3 | 9.9–16.2 | 6.3 s | Medium → close | Problem push 0.6–1.0 s, then insert punch-in on the crushed can | Dummy sits limp (no movement — that is the point: a dummy), then the cart jolts and the can crushes (squash flat in 2–3 frames); hero picks up the can and stares at it. Hero ~40% | Worried, eyebrows down | Test track, "OPENING TOMORROW" banner | — | PASS |
| 4 | 16.2–21.0 | 4.8 s | Medium | Problem push 0.6–1.0 s + slight tilt, re-compose at ~2.1 s | Hammer swings (wind-up, strike, recover); hero crouches to check the curve with his hands. Hero ~45% | Concentrated, eyes narrowed, mouth small | Night, moon, hammer, sparks | dissolve 1.0 s | PASS |
| 5 | 21.0–22.2 | 1.2 s | Close-up | Insert punch-in 0.15–0.35 s on the laughing face | Head thrown back laughing (body shakes), then a crouched sneak-walk (knees bent, arms out, tiptoe steps). Rival ~60% | Laughing (eyes squeezed shut, mouth wide) → sly | Telescope, night park, loop lights | — | PASS |
| 6 | 22.2–31.6 | 9.4 s | Travelling flight | Travelling flight, re-compose every ~2.1 s: fix dolly (crank), orbit reveal, insert punch-in (snap) | Rival turns the crank (circular arm motion, body leaning into it); the cart snaps (sudden jolt, pieces separate); crowd files in (walk cycle, small steps). Rival ~35% | Rival: gleeful; crowd: excited, looking up | Loop sides, cart, red carpet, morning town | — | PASS |
| 7 | 31.6–34.0 | 2.4 s | Medium | Problem push 0.6–1.0 s | Climbs in (leg up, settles, arms spread wide in a show-off pose). Rival ~50% | Smug, chin up | Front cart, "FIRST!" | dissolve 0.2 s | PASS |
| 8 | 34.0–35.2 | 1.2 s | Medium | Snap reframe 0.35–0.60 s | Same climb, slower, hesitant (hand on the rail, looks up at the loop). Owner ~50% | Worried, mouth tight | Cart, loop | dissolve 0.3 s | PASS |
| 9 | 35.2–44.3 | 9.1 s | Travelling flight | Tracking shot with the cart, then micro-tracking lock on the car; re-compose every ~2.1 s | Cart rolls (wheels turn, bodies sway); the owner grips the rail; the car creeps around the hairpin (slow), then flips (fast spin, 3–4 frames). Owner ~40% | Owner: dawning horror (eyes widen over 3 frames); driver: calm → panic | Coaster, road, hairpin, car | — | PASS |
| 10 | 44.3–45.0 | 0.7 s | Close-up | Insert punch-in 0.15–0.35 s on the flipping car | The flip itself: car rotates 180° with motion blur, dust puff on landing. Car fills frame, no face | — (no face visible) | Road, dust | — | PASS (macro of the named action) |
| 11 | 45.0–63.2 | 18.2 s | Travelling flight → final wide | Travelling flight, re-compose every ~2.1 s; payoff pull-back 0.8–1.4 s to the wide | Hero explains with hand gestures (drawing the teardrop shape in the air); the dummy sits in the cart; the hammer taps the track; final wide: crowd cheering, arms up. Hero ~35% in the explanation, ~15–25% in the final wide | Hero: teacher-mode, calm and certain; crowd: delighted | Loop shape, dummy, hammer, park wide | — | PASS — final wide is the one allowed small-hero shot |

## Captions / text (measured)

- **Word-by-word labels:** 134. 1–3 words per label, ~0.1–0.5 s each, hard in/out.
- **Style:** Sans 36–48 px, white + near-black outline, no box, bottom-centre.
- **Styled text:** ×3 (numbers, prop text, big beats). **Static shot:** 2.9 s (shot 2, the copying) — see the v2 note in the table.

## Sound (tool measurements — SFX are unconfirmed signal candidates)

- **Voice (tool inference):** human recording. **SFX candidates:** 73 total. **Music:** none measured (treat as a measurement gap).
