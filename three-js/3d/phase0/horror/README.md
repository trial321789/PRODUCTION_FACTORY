# PHASE 0 / HORROR — "MIDNIGHT RULE"

30 s · 540×960 · 30 FPS · 900 frames · 18 shots · silent captioned film
(YouTube Shorts style). Story: a kid sneaks a midnight snack at 3:12 AM
under one rule — *never let them see you awake*. Footsteps approach, the
kid freezes mid-smile, and a faceless silhouette is standing behind the
chair **before** the real parents arrive. Hard cut to black:
`IT WAS NEVER THEM`. Loop hook: `WATCH IT AGAIN`.

This is a completely different story from `../bday/` ("Don't Look Back"):
no birthday cake, no candles, no smiling parents reveal, no loop-tail
replay. New acting beats (forced-smile hold, teapot-reflection dread,
two-frame lunge, mom dropping her flashlight), new captions every shot,
new ending (single push into black, captions after the fade).

## Assets used (ASSETS_LIBRARY — referenced, never copied in)

| Asset | Used for |
|---|---|
| `characters3d/bighead/index.js` | kid, mom, dad (all acting) |
| `environments/night-room/index.js` | room, window, teapot, steam, lamp |
| `environments/stairwell/index.js` | stairs, boots, stair actors (shots 4–6) |
| `camera/shotPlayer.js` | 18-shot camera player (punches on 5/12/15) |
| `materials/toon.js` | toon materials, ink outlines |
| `fonts/poppins/Poppins-Variable.ttf` | captions (local copy in `public/fonts/`, same as bday) |
| `moebius-core` (npm dep) | NPR ink/paper post pipeline |

Story-only props live in `src/main.js`: faceless silhouette + ink-bleed
sprite, teapot-reflection miniature, flashlight beam cones, mom's dropped
flashlight, doorway on the back wall, 3:12 wall clock.

## Run

```powershell
cd three-js\3d\phase0\horror
node_modules\.bin\vite.cmd --host 127.0.0.1 --port 5177
# open http://127.0.0.1:5177/  (live loop)
# deterministic single frame: http://127.0.0.1:5177/?frame=450
```

Frame capture sink (final render, after approval):

```powershell
node scripts\capture-frames.mjs   # listens on 127.0.0.1:5178, writes renders/frames/
```

## Shot / caption table

| Shot | Time | Caption | Beat |
|---|---|---|---|
| 1 | 0.0–1.3 | `3:12 AM` | Steam ECU on teapot, whip reveal to kid |
| 2 | 1.3–2.6 | `ONE RULE: DON'T GET CAUGHT` | Low medium, micro-drift |
| 3 | 2.6–4.0 | `SO WHY ARE THEY AWAKE?` | Window, one light flickers off |
| 4 | 4.0–5.2 | `FOOTSTEPS.` | Stairs, flashlight orbs ignite |
| 5 | 5.2–6.6 | `STAY STILL. KEEP SMILING.` | Low CU boots/coats, impact punch |
| 6 | 6.6–8.0 | `THEY'RE GETTING CLOSER` | Wide to doorway, beams sweep the wall |
| 7 | 8.0–9.4 | `DON'T TURN AROUND` | Dolly zoom on the forced smile |
| 8 | 9.4–10.8 | `HOLD YOUR BREATH` | Doorway POV toward the kid |
| 9 | 10.8–12.2 | `WAIT...` | Teapot reflection: glow behind the chair |
| 10 | 12.2–13.8 | `WHO'S BEHIND YOU?` | Snap zoom, empty doorway, footsteps stop |
| 11 | 13.8–15.4 | `THAT'S NOT MOM` | Whip pan: faceless silhouette revealed |
| 12 | 15.4–17.0 | `IT HAS NO FACE` | Impact punch + ink bleed |
| 13 | 17.0–18.8 | `MOM?! DAD?!` | Real parents burst in with flashlights |
| 14 | 18.8–20.6 | `THEY SEE IT TOO` | Beams land on the thing; mom drops her light |
| 15 | 20.6–22.4 | `RUN.` | Kid turns, silhouette lunges (2 frames), punch |
| 16 | 22.4–24.2 | `IT WAS NEVER THEM` | Snap to black, line over black |
| 17 | 24.2–26.2 | `CHECK YOUR DOOR` | Dark room push-in, door ajar, hallway orbs |
| 18 | 26.2–30.0 | `WATCH IT AGAIN` | Single slow push into black (loop hook) |

## Audio plan (mixed at encode time, −14 LUFS, exact 30.000 s)

All SFX from `ASSETS_LIBRARY/audio/` — no new audio files in this project.

| Time | Cue | Asset |
|---|---|---|
| 0–22.4 | clock tick bed, 1 tick/sec | `sfx/tick.wav` (scheduled per second) |
| 4.0, 4.7, 5.4, 6.1 | boot thuds on stairs | `sfx/action-film/combat/body_thud_1.wav` |
| shot cuts (whip pans 1, 11) | whoosh | `sfx/whoosh.wav` / `transitions/whip_cut_1.wav` |
| 5.2, 15.4, 20.6 | impact punches / snaps | `sfx/impact.wav`, `transitions/arrive_snap_1.wav` |
| 15.4–17.0 | tension rise | `sfx/rise.wav` |
| 20.6–22.4 | heartbeat ×4 | `combat/body_deep_film_1.wav` |
| 22.4–26.2 | silence (black beat + dark room) | — |
| 26.2–30.0 | soft tick returns | `sfx/tick.wav` at low volume |

Final encode = render 900 frames → silent MP4 → mux this cue table →
`renders/midnight-rule-30s.mp4` + one contact-sheet JPEG + ffprobe check.
Per `ANIMATION_BRAIN/REVIEW_PROTOCOL.md`, the final render waits for
user approval of the preview.
