# The film: story, time line, and how to plan your own

Read part A when somebody wants THE LAST LIMIT again, changed or cut. Read part B before you write the first pose of a new film.

- [A1 Story and characters](#a1-story-and-characters)
- [A2 Time line](#a2-time-line)
- [A3 What keeps coming back](#a3-what-keeps-coming-back)
- [A4 Usual changes and where they are made](#a4-usual-changes-and-where-they-are-made)
- [B1 Before you start](#b1-before-you-start)
- [B2 Beat sheet](#b2-beat-sheet)
- [B3 Order of work](#b3-order-of-work)
- [B4 Lengths that work](#b4-lengths-that-work)

# A. THE LAST LIMIT

## A1. Story and characters

A ruined city at night, a giant red moon. Two fighters, no words.

**ZERO** (black figure, electric blue edge, headband): calm, exact, few movements. Waits, slips, answers. His power is lightning, his world
sounds like glass and electricity. **VOID** (12 % larger, crimson edge, torn cape): heavy, comes forward, breaks things. His power is
gravity and black fire, his world sounds like stone and low growling.

What it is about: speed beats strength, until strength learns to pull speed down. ZERO loses everything, finds that the limit was the fear of
the body and not of the power, and comes back. He wins with **one** clean punch in total silence. Then he sits on the edge of his own strength:
the last picture is a hand with one tired spark. End card: *POWER HAS NO LIMIT. THE BODY DOES.*

Every scene has one sentence it must say:

| Scene | Sentence | Means |
| --- | --- | --- |
| 1 The Arrival, 0 | Somebody dangerous is waiting | long quiet, one bolt, eyes light up, title |
| 2 The Enemy, 8 | Somebody worse arrives | he crushes the ground by landing on it, nobody moves, silence |
| 3 First Contact, 15 | They are equal | fists meet, exchange, pillar, ZERO's first real hit through a wall |
| 4 Breaking the Speed Limit, 25 | For ZERO time stands still | orbs hang in the air, he walks between them, smiles |
| 5 Aerial Combat, 35 | The ground is only one place among others | combo in the air, thrown, wall run, swords, his sword breaks |
| 6 The Fall, 47 | He has lost | crater, cannot stand up, five copies of VOID around him, silence |
| 7 Limit Break, 55 | Something in him answers | a spark, a fist, everything explodes, he stands in lightning, VOID steps back |
| 8 Godspeed, 65 | Now the other one cannot follow | seven blows from seven directions, then he waits with a raised hand |
| 9 The Final Clash, 75 | All or nothing | two beams, he goes *through* it, slow, silent, one punch |
| 10 The Aftermath, 86 | What it cost | dawn, ash, a trembling hand, two lines |

## A2. Time line

Seconds of the film. Hits marked * have drawn impact frames.

- **1:** sky flashes .5, 1.25, 2.7; bolt and ZERO 3.84; eyes 5.84; title 6.62.
- **2:** flash 8.7, VOID in the sky 8.9, drops 10.7, lands 11.3; cracks his neck 12.78 and 13.0; floating debris crushed 13.98; stand-off 14.64.
- **3:** dash 15.13; fists meet **16.0***; jab 16.94, cross 17.09, spinning elbow 17.45; sweep and jump 17.8 in slow motion; hammer 18.46*;
  push kick 18.97; pillar 19.95, punch into the pillar 20.4; electric side kick **21.62***; VOID through the wall 22.13; red eyes 24.5.
- **4:** VOID bursts out 25.04; orbs 25.98, 26.46, 26.92, seventeen at once 27.3; time slows 27.62 and stops 29.72; walks among them 30.16 to 32;
  behind VOID 32.2; time returns 32.92; uppercut **33.52***; charge 35.05; take-off 36.5.
- **5:** knee 37.15, jab, hook, uppercut, cross to 37.82; hook kick 38.2, axe kick 38.6, flash kick 38.98, each after a teleport; ankle caught
  39.32; swung and thrown 40.77; wall run 41.5 to 42.44; sword forged 42.74; blades 43.56 to 45.08; lock 45.4; sword breaks 46.0*; hammered
  down 46.56.
- **6:** comet 47.02, crater 47.88; stands up 49.1, falls to his knee 50.68; VOID lands without a sound 51.36; five copies 52.22; silence 54.02.
- **7:** spark in the chest 55.28; fist closes 56.62; VOID gives the order 57.98; **58.48** transformation; reborn 59.8; five bolts 61.9 to
  63.05; VOID steps back 63.56 and 64.4; gone 64.74.
- **8:** 65.3, 65.72, 66.1, 66.48, 66.82, 67.12, double hammer 67.52*; crater 67.72; "come" 68.22; three dodges 68.62 to 69.18; leans under the
  blade 69.54 in slow motion; tornado kick 70.1; three ruins 70.39, 70.59, 70.8; rage 72.25; vortex 72.42; ZERO's answer 74.1.
- **9:** both charge 75.72; hands 76.5 and 77.2, eyes 77.88 and 78.34; beams 80.0, meet 80.4; strain 81.32 and 82.02; ZERO pushes 82.62; pulls
  everything into one fist 83.4 to 84.04; through the beam 84.06; slow motion 84.72; **last punch 85.5***; white without sound 85.6; explosion
  85.72.
- **10:** dawn 85.98; VOID turns to ash until 87.5; tired sparks 87.55 and 88.05; two steps; black 88.32, first line, second line, end 90.

Exact numbers with strength and place on screen: `film/data/events.json`. Shot names: `node tools/frames.mjs --shots`.

## A3. What keeps coming back

- **The fist.** First contact is fist on fist; the turning point is a fist that closes; the last blow is a fist; the last picture is a hand.
- **Silence as an announcement.** Before the first contact, in stopped time, before the transformation, before the last explosion.
- **Lightning and ZERO.** He arrives with a bolt, a bolt gives him back his strength, one spark is left.
- **Who looks up, who looks down.** VOID is filmed from below until 63 s, then ZERO.
- **The moon** stands behind the one who has the power at that moment (`mo` in every shot).
- **Colour.** Grey-blue for ZERO, red creeping in with VOID, nearly black and white in stopped time, cold morning at the end.

## A4. Usual changes and where they are made

| Wish | Where |
| --- | --- |
| Other title, end lines, names | `film.json` (page title, description, file names) **and** `src/film/76_inserts.js` (lettering in the picture, drawn stroke by stroke: `HOOK.title`, `HOOK.card`, `HOOK.poster`). The names ZERO and VOID never appear in the picture |
| Other colours of the fighters | `PAINT` in `src/film/05_facts.js`, one colour each. Cloth, lightning, beam, title, impact frames, the light on the city and the grade follow. The moon and the sky stay red: a warm hero (orange, gold) stands out less, then cool the sky with `GRADE` in `42_stage.js` |
| Other size and build | `SIZE` in `src/film/05_facts.js`: height and thickness of each. Then `node tools/check.mjs body`: blows that fall short need another distance |
| Other blade, headband, cape | `src/engine/22_moves.js` (length of the blades), `50_figure.js` (drawing) |
| A shorter cut, one scene as a clip | `node tools/render.mjs tall --from 65 --to 74.9 --out out/video/godspeed.mp4` |
| Another blow, another order | `32_fight.js`, then `62_moments.js`, `72_shots.js`, `92_cues.js` for the same seconds, then `tools/events.mjs` |
| Other music, quieter music | `references/score.md`; volume of all music: `lane('music', ...)` in `92_cues.js` |
| Other sounds | `92_cues.js`, `references/sound.md` |
| More rain, less red, day instead of night | `GRADE` in `42_stage.js` |
| "More impact" | first `animation.md` section 9 and `camera.md`, then sound; not more particles |

Work on a copy (`node scripts/new-film.mjs <folder>`), never inside the skill folder, so that the original stays complete.

# B. A film of your own

## B1. Before you start

Clarify these points, take the default where the person has no wish, and say which defaults you took:

1. **What is the one moment everybody will remember?** Everything else leads there.
2. **Who are the two?** One sentence each: what they want, how they fight, colour, element. They must differ in *movement*, not only in colour.
3. **How long, and for where?** Default: 20 to 40 s for Reels and Shorts, wide and tall.
4. **Music?** Theirs (licence?), passages of the score, or none.
5. **Lettering?** Title, end line, language. The drawn alphabet has A to Z, 0 to 9 and basic punctuation.

## B2. Beat sheet

Write it before any code; show it to the person when they want to have a say. One line for each beat:

```
second   what happens                         what the viewer feels    camera              sound
0.0      two silhouettes, rain                 something is coming      wide, still          rain only
1.1      VOID charges                          fear                     low, he fills it     steps, one breath in
2.0  *   fist on crossed guard                 that hurts               close, tilts         dry crack, sub, music starts
...
7.62 **  one side kick                         release                  low, still           .3 s of nothing, then everything
8.4      he lands far behind, wall gone        that was too much        follows, then stops  long tail
9.6      one stands, rain                      respect                  wide, slow           rain only
```

Test the sheet before you go on:

- Is there a **curve**? Loud, louder, loudest is a flat line. Every peak needs a valley in front of it.
- Does each exchange change **who is winning** or how it feels? If not, delete it.
- Is every blow **caused** by the one before (he slips, therefore his side is open)?
- Can you tell the story in three sentences without the word "then"?
- Two or three marks (**) at most: only they get impact frames, silence and the big drop.

## B3. Order of work

Start: `node scripts/new-film.mjs my-film --starter --title "..."`. It gives you a complete small fight, so there is a running film at every
moment; replace it scene by scene. After each step build and look (`node tools/build.mjs`, `node tools/frames.mjs --shots`).

| Step | File | Guide | Done when |
| --- | --- | --- | --- |
| 1 Length, chapters | `05_facts.js` | this one | |
| 2 Choreography in the pose lab, without camera and effects | `32_fight.js` | `animation.md` | motion strips read clearly as black figures, `check.mjs body` has no FAIL |
| 3 Eyes, power, visibility | `34_state.js` | `animation.md` 8 | |
| 4 Camera | `72_shots.js` | `camera.md` | no cropped heads, every blow visible, screen direction kept |
| 5 Place, weather, colour | `42_stage.js` | `effects.md`, `camera.md` 7 | |
| 6 Light, dust, debris | `62_moments.js` | `effects.md` | nothing covers a contact |
| 7 Close-ups, title, end card, poster | `76_inserts.js` | `camera.md` 8 | |
| 8 Tall picture | `78_tall.js` | `camera.md` 9 | `frames.mjs --shots --tall` |
| 9 Footsteps and hits as a list | `node tools/events.mjs` | `sound.md` | |
| 10 Sound, then music, then balance | `92_cues.js` | `sound.md`, `score.md` | -14 LUFS, every blow clear |
| 11 Checks | `check.mjs`, `test.mjs` | `testing.md` | |
| 12 Video, flash test, hand-over | `render.mjs`, `flash.mjs` | `export.md` | |

**Do not skip step 2.** Effects on top of weak poses is how the first version of this film failed, and it had to be done again.

Longer films: finish one scene completely (steps 2 to 7) before the next. The style is found in the first good scene, the others follow it.

## B4. Lengths that work

| Length | Contents |
| --- | --- |
| 8 to 12 s | one exchange, one breath, one final blow (the starter) |
| 20 to 30 s | a threat, two exchanges with different ideas, a reversal, the final blow, a quiet picture |
| 45 to 60 s | plus one passage that breaks the rules: stopped time, a fall, a transformation |
| 90 s | ten scenes of 8 to 12 s as above |

Numbers from the film for orientation: 90 s, 105 shots (average .86 s; .3 s in exchanges, 3 to 4 s in quiet scenes), 36 contacts, 11 slow
motions, 7 silences in the music. The part people forget: 62 of the 90 seconds belong to
four long stretches without any contact (0 to 16, 21.6 to 33.5, 46.6 to 65.3, 70.1 to 85.5). The waiting makes the blows.
