---
name: stickman-action-film
description: Make a cinematic stickman action film (anime-style stick-figure fight) that plays live in the browser, and export it as video for YouTube, Instagram, TikTok or Shorts. Contains the complete working project of THE LAST LIMIT (90 s, ZERO against VOID) with 3D skeletons, 241 poses, 105 camera shots, effects, 265 recorded sound effects, an orchestral score, a native 9:16 version, frame-exact video export and automatic checks, plus a 12-second starter fight and every mistake already made and solved. Use it whenever the user wants a stickman or stick-figure animation, a fight scene, an action short, an HTML5 or Canvas animation that should feel like a film, "the same animation" again, a remix of The Last Limit, or wants to fix stiff animation, weak impacts, generic sound effects, too loud music, a stuttering canvas page, or turn a canvas animation into an MP4, even if they do not mention a skill.
---

# Stickman action film

This skill holds a finished film and everything that was learned while making it. The hard parts are solved and tested: skeleton, contact,
camera, picture, sound desk, player, export. So **copy the project and spend your time on direction**: story, poses, timing, framing, sound.
Rebuilding the engine from nothing costs days and repeats known mistakes.

`<skill>` below stands for the folder of this file: `${CLAUDE_SKILL_DIR}`

## Set up once

| Needed | Check | For |
| --- | --- | --- |
| Node.js 22 or newer | `node --version` | everything (no npm packages) |
| Chrome or Edge | installed in the usual place, or `CHROME=/path/to/chrome` | looking, testing, rendering |
| FFmpeg | `ffmpeg -version` | videos, cutting sounds. Not needed for the page |

Ask before you install anything. Work in a project folder of the person, **never inside the skill folder**: it stays the clean original.

## Which job is it?

**1. The same film.** Done in a few commands:

```
node <skill>/scripts/new-film.mjs the-last-limit        copies the project and builds the page
cd the-last-limit
node tools/render.mjs tall --phone                      Instagram, TikTok, Shorts (+ small copy for the phone)
node tools/render.mjs wide                              YouTube
```

`out/the-last-limit.html` opens with a double click. Rendering takes a while: run it in the background, see `references/export.md`.

**2. A new film** (other fighters, story, length, place): `new-film.mjs <folder> --starter --title "..."`, then "Working order" below.

**3. A change** (names, colours, end line, other music, shorter cut, other blow): copy the film, find the place in `references/film.md`, section A4.

**4. Somebody's own animation is weak** (stiff, no impact, dull sound, stutters): read `references/mistakes.md` first, then the guide for that
part. The engine files can be taken over one at a time; the diagnosis usually matters more than the code.

**5. Only sound, music, or video export:** `sound.md`, `score.md`, `export.md` stand on their own.

## Before you write anything

Settle these; propose a default instead of asking five questions:

- What is the **one moment** people will remember? Who are the two, and how does each of them *move*?
- Length and place of publication (default 20 to 40 s, wide and tall).
- Music: theirs (which licence?), passages of the included score, or none.
- Words on screen, language.

Write the beat sheet from `references/film.md` B2 and show it if the person wants a say. Do not read the engine sources up front (470 KB). Read the
starter film (`film/starter/src/film/*.js`, 25 KB, commented) and the guide for the step you are on.

## Working order

Every step ends with looking at pictures. Tools print sheets as PNG: open and really look at them.

| Step | File in `src/film` | Guide | Look with |
| --- | --- | --- | --- |
| 1 Story, beats, length, sizes | `05_facts.js` | `film.md` | |
| 2 Choreography as bare black figures | `32_fight.js`, `34_state.js` | `animation.md` | `poses.mjs --strip a:b:.04`, `check.mjs body` |
| 3 Camera and cuts | `72_shots.js` | `camera.md` | `frames.mjs --shots` |
| 4 Place, weather, damage, colour | `42_stage.js`, `PAINT` in `05_facts.js` | `effects.md`, `camera.md` | `frames.mjs` |
| 5 Light, dust, debris | `62_moments.js` | `effects.md` | `frames.mjs 7.5:7.9:.0333` |
| 6 Close-ups, title, end card, poster | `76_inserts.js` | `camera.md` | |
| 7 Tall picture | `78_tall.js` | `camera.md` | `frames.mjs --shots --tall` |
| 8 Sound of every action | `92_cues.js` | `sound.md` | `events.mjs`, `check.mjs sound`, `loudest.mjs` |
| 9 Music and balance | `92_cues.js`, `data/music.json` | `score.md` | `sound.mjs --balance` |
| 10 Checks | | `testing.md` | `check.mjs`, `test.mjs`, `speed.mjs` |
| 11 Videos | | `export.md` | `render.mjs`, `flash.mjs` |

Build after each change: `node tools/build.mjs --no-packs` (before you give the folder away: without `--no-packs`); mistakes are named with file and line. Finish one scene through step 6
before you start the next; the style is found in the first good scene. Step 2 comes before all effects, always.

The whole language of a film in one breath:

```js
ZERO.k(2.87, 'crossW', { x: -26 }).k(2.94, 'cross', { x: -8, hit: 1, step: 'B' });            // wind-up, punch that stops dead
hit(2.94, ZERO, 'HA', MID, [1, -.1], { pw: .5, stop: .035, snd: 'punch' });                    // contact, freeze, recoil, sparks
SLOW.push([7.38, 7.56, .3, .05]);                                                              // slow motion, only before a blow
S(2.46, 'answer', (T, u) => ({ x: midOf(T, .2)[0], y: -120, z: L_(3.3, 3.6, u), f: 2400, eye: -90, yaw: .2 })); // a shot
blow(2.94, .06, P(.5), [['body_deep_film_1', 0], ['punch_snap_kungfu_4', -3], ['body_dull_1', -3]]);            // its sound
```

## What makes it good

The first version of this film was technically fine and got the verdict "feels like a programming demo". What changed that, in this order:

1. **Bodies tell it.** Hips start, fist arrives last. Wind-up, dead stop on contact, follow-through; the one who is hit is really thrown.
   Every pose must read as a black figure in half a second.
2. **Contrast.** Waiting makes the blow, silence makes the bang, a wide still shot makes the close one. In the 90 s film, 62 s have no contact.
3. **Two characters, two ways to move.** Swap them and it must look wrong.
4. **Close camera, short shots, clear direction.** Figures fill 60 to 85 % of the height in a fight. Cut on movement. Screen direction stays.
5. **One idea per exchange,** never the same way of coming together twice; let blows miss.
6. **Consequences.** Road, walls, rain, cape answer to a blow, and the scars stay.
7. **Every hit sounds different,** out of real recordings: sharp part, body, low part, detail. Air is pulled away just before.
8. **Music steps back** for blows and is gone where the story holds its breath.
9. **Effects come last** and never cover the contact. If something is weak, fix pose, timing, camera, sound. Not more glow, not more particles.
10. **The quiet last picture** says what the fight meant.

## The costliest mistakes

Full list with reasons and fixes: `references/mistakes.md`. Read the section that belongs to your step *before* you work on it.

1. Adding particles and glow where the choreography was weak.
2. Reaction keys inside the freeze of the hit, blows that end in the air (`check.mjs body` finds them).
3. Cropped heads and figures too small. Look at every shot after every change.
4. Synthetic or repeated punch sounds; everything equally loud.
5. Music as loud as the effects, or never silent. Default: clearly under them.
6. "Free" sounds and songs without a licence that allows posting *and* passing on. `add-sound.mjs` and `add-music.mjs` refuse them.
7. Randomness or counters in drawing code. Everything must be a function of film time, or pause, seek and export break.
8. Own polygons without `outline(points)`: thin or folded ones can crash the graphics card of the viewer.
9. Screen recording instead of frame-exact export; cropping the wide film to 9:16 instead of framing it again.
10. Skipping the flash test. More than three large flashes in a second can trigger seizures.

## Hand-over

- [ ] `check.mjs` and `test.mjs` pass, `speed.mjs` 50 frames per second or more
- [ ] Every shot seen in wide **and** tall, first and last picture
- [ ] Every contact seen as a dense strip
- [ ] `sound.mjs`: about -14 LUFS, peak -1 dB or lower; `--balance`: blows at least 3 dB above the music
- [ ] `flash.mjs` on every video file
- [ ] `LICENSES.txt` lies next to the page; the required credit is pasted into your message
- [ ] New versions have new names, older files are untouched
- [ ] Your report says what was only measured and not watched or heard, and names two or three moments the person should look at
- [ ] Nothing was uploaded or posted without being asked

With the included score the video description needs this credit (choir, CC BY 4.0):
"Choir voices: VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo, https://doi.org/10.5281/zenodo.1193957, CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/), re-pitched, layered and mixed."

## Guides

| File | Read it when |
| --- | --- |
| `references/film.md` | the story and time line of THE LAST LIMIT, changing it, planning a new film |
| `references/animation.md` | poses, keys, hits, distances, slow motion, acting, choreography |
| `references/camera.md` | shots, framing, cuts, impact frames, colour, title, tall format |
| `references/effects.md` | what a hit brings by itself, dust, energy, destruction, own effects |
| `references/sound.md` | cue sheet, layers of a blow, adding recordings, mixing |
| `references/score.md` | passages of the score, somebody's own music, composing |
| `references/sources.md` | licences, where to find sounds, the credit |
| `references/export.md` | video files, flash test, upload, web page |
| `references/testing.md` | all tools, good numbers, hunting faults |
| `references/engine.md` | files, load order, slots, going beyond the film folder |
| `references/mistakes.md` | everything that went wrong and what to do instead |

`docs/poses.png` shows the pose library, `docs/film.jpg` and `docs/starter.jpg` the two films as contact sheets, `docs/example.jpg` a film made from the starter.
