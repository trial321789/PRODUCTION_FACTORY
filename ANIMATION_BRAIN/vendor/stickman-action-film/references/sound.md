# Sound effects and mix

Read this before you write or change `src/film/92_cues.js`, add recordings or balance the film. Music: `score.md`. Where recordings may come
from: `sources.md`.

1. [What makes a fight sound good](#1-what-makes-a-fight-sound-good)
2. [The library](#2-the-library)
3. [The cue sheet](#3-the-cue-sheet)
4. [A blow](#4-a-blow)
5. [Recipes from the film](#5-recipes-from-the-film)
6. [Lanes, ducking, gaps](#6-lanes-ducking-gaps)
7. [Adding a recording](#7-adding-a-recording)
8. [Mixing](#8-mixing)
9. [How the desk works](#9-how-the-desk-works)
10. [Checking](#10-checking)

## 1. What makes a fight sound good

The first two versions had synthesized effects. The verdict of the person who ordered the film: generic, repetitive, no emotional impact;
no basic synthesized beeps, no random whooshes, no repeated explosion, never the same punch twice. What fixed it:

- **Real recordings only.** Synthesis survives in one place: a stand-in that plays when a file cannot be loaded.
- **Every blow has its own recipe.** 76 blows, 75 recipes. A blow is a stack of recordings with different jobs: two or three
  for a light one, five to nine for a heavy one.
- **Every sound answers something visible.** A cue without a reason in the picture is removed.
- **Dynamics carry the story.** Steps -30, light punch -16, heavy blow -9, the last punch -5. If everything is loud, nothing hits.
- **Silence is an effect.** The film has seven true silences. The best blow is the one with .3 s of nothing in front of it.
- **Air before and after.** Whoosh into the blow, cloth and gravel after it, then the room.
- **The world of each fighter:** ZERO is electricity, glass, high crackle. VOID is stone, low growl, sucked-in air. You can tell with closed
  eyes who strikes.

## 2. The library

265 recordings in `film/assets/audio`, all of them free to use and to pass on (`film/LICENSES.txt`). Names in `data/sounds.json`:

| Folder and bus | What is in it |
| --- | --- |
| `combat` (68) | `punch_snap_kungfu_1-5` `punch_smack_film_1-5` `punch_face_crack_film` `kick_whack_film_1-3` `elbow_crack` `knee_crack` `body_wall` `body_boxing` `body_dull` `body_thud` `body_door` `body_big_film` `body_deep_film` `bone_crunch` `bone_snap_1-5` `neck_crack` `knock_dry` `block_forearm` `block_palm` `block_grab`, and swords: `sword_clash_1-7` `sword_body_anvil` `sword_ring_film` `sword_grind` `sword_shatter` `sword_swing_1-5` `sword_forge_ring` `sword_draw_film` |
| `energy` (57) | `arc_short_1-8` `arc_branch` `spark_pulse` `spark_shower` `zap_giant` `tesla_spark_loop` `buzz_high_loop` `buzz_low_loop` `thunder_close_1-4` `thunder_far_1-3` `thunder_strike_direct` `thunder_strike_boom` `power_pulse` `power_burst` `charge_rise_1-3` `orb_launch_1-4` `orb_flyby` `orb_touch_glass` `flame_burst` `flame_stream_loop` `jet_flyby` `beast_roar_1-3` `beast_growl` `implosion` `vortex_wind_loop` `clone_split` `dissolve_whisper` |
| `explosions` (27) | `blast_close` `blast_huge_1-3` `blast_punchy` `blast_small_1-4` `blast_air` `blast_fire` `blast_debris` `blast_film_violent` `debris_*` `tail_atomic` `tail_long_decay` |
| `impacts` (29) | `boom_cinematic_1-3` `boom_drop` `sub_thump_1-3` `sub_blast_1-4` `slab_stone_1-3` `slab_cement_film` `slab_room_film` `ground_crack_1-4` `tectonic` `metal_groan` `metal_crash` `metal_bang` `metal_pipes` |
| `foley` (41) | `whoosh_heavy_1-4` `whoosh_kick_1-5` `whoosh_light` `whoosh_spin` `cloth_move_1-5` `cloth_snap` `coat_wind_loop` `step_stone_1-4` `step_rubble_1-3` `step_low` `step_stomp` `slide_gravel` `slide_drag` `fall_body` `rubble_shift` `pebbles` `dust_fall` `breath_strained` `heartbeat` |
| `transitions` (33) | `suck_air` `suck_deep` `suck_electric` `suck_glass` `suck_cymbal` `air_pop_1-3` `air_rush_1-4` `arrive_snap_1-5` `whip_cut` `riser_wind` `riser_rumble` `riser_scifi` `slowmo_down` `time_brake` `tick_1-3` `tail_glass` `tail_sparks` |
| `ambience` (10) | `wind_distant_loop` `wind_ruins_loop` `wind_high_loop` `wind_eerie_loop` `wind_soft_dawn_loop` `rain_heavy_loop` `rain_close_loop` `earth_rumble_loop` `embers_loop` `tone_wineglass_loop` |

`node tools/check.mjs sound --unused` lists what your film does not use yet.

## 3. The cue sheet

```js
cue(1.97, 'whoosh_heavy_2', -17, { pan: [.5, 0], r: 1.2, dec: 50 });
```

Film second, recording, loudness in dB, options. **The time is the second at which the sound lands.** Each recording knows its landing
point: a riser that takes 1.4 s is started 1.4 s earlier by itself. Loudness is measured (loudest tenth of a second, weighed like the ear
hears), so -17 sounds equally loud for every recording.

| Option | Meaning |
| --- | --- |
| `pan` | -1 to 1, or `[from, to]` for a movement |
| `w` | width: the sound is played twice, left and right (0 to 1) |
| `r` | speed and with it pitch: .8 heavier, 1.2 lighter. `bend: [from, to]` glides |
| `len skip fi fo` | length in film seconds, seconds skipped in the file, fade in, fade out |
| `dec hold` | extra decay in dB per second after the landing (after `hold`, default .08 s). Keeps a busy exchange clean |
| `lp hp` | filters in Hz, or `[[second, Hz], ...]` |
| `env` | `[[second, dB], ...]` |
| `city hall deep echo` | reverb sends in dB (-14 dry street, -7 far thunder) |
| `bus` | another bus than the folder says |

Loudness ladder: last blow -5, transformations -6 to -7, heavy blows -7.5 to -10, light blows -12 to -17, whooshes -16 to -20, arcs and
cloth -20 to -28, steps -22 to -34, ambience -23 to -33. Ambience needs `len` for loops.

Place left and right from the picture: `tools/events.mjs` writes the screen position of every hit and footfall into `data/events.json`.

## 4. A blow

```js
blow(3.45, .1, P(.85), [
  ['kick_whack_film_3', 0],                       // the sharp part: what the ear takes for the hit
  ['body_wall_2', -1, { r: 1.08 }],               // the body: weight in the middle
  ['bone_snap_3', -8],                            // a detail nobody notices and everybody misses
  ['sub_thump_3', -2],                            // the low part, short
  ['arc_short_4', -8, { len: .25, fo: .12 }]      // whose blow is it
]);
duck(3.45, 4.5, .07, .3);
```

`blow(second, pan, loudness of the whole stack, [[recording, weight in dB, options], ...], options)`. `P(strength)` gives the loudness for a
strength 0 to 1 (the `power` of the hit). `blow` adds what a hit needs: fast decay per kind of layer, a little street reverb, and for loud
blows a short vacuum in front.

Rules: one sharp part, one body, one low part, then what the place adds. Only **one** layer has a long tail (give it a small `dec`).
Two consecutive blows never share their sharp part. Change `r` a little when a recording returns. Do not stack two sub layers.

## 5. Recipes from the film

| Moment | Recipe |
| --- | --- |
| Jab into the palm | `block_palm_1`, `punch_snap_kungfu_3` -5 |
| Cross on the forearms | `block_forearm_1`, `body_dull_1` -1, `punch_snap_kungfu_2` -4 |
| Spinning elbow | whoosh_spin, cloth_snap; `elbow_crack_1`, `body_door_1` -1, `bone_snap_5` -8, `sub_thump_1` -4 |
| Hammer on a guard, ground cracks | `body_big_film_1`, `body_wall_2`, `punch_smack_film_4`, `slab_stone_1`, `ground_crack_2`, `boom_cinematic_3`, `sub_thump_2` |
| Electric side kick that ends a phrase | `punch_snap_kungfu_5`, `kick_whack_film_1`, `body_wall_2` r .9, `boom_cinematic_1`, `thunder_close_1`, `zap_giant_2`, `bone_crunch_1` |
| Through a wall | `blast_debris_1`, `slab_room_film`, `sub_blast_1`, `boom_hits_low`, `metal_crash_1`; then `debris_crash_long`, `metal_groan`, `dust_fall`, `pebbles` |
| Sword clash n | `sword_clash_n`, `sword_body_anvil`, `sword_ring_film`, one arc; pan and speed change with every clash |
| Teleport | `blink(second, panFrom, panTo, n)`: air sucked in and ending exactly there, pop, rush across, snap of arrival, electricity settles; number n picks another combination |
| Slow motion begins | `slowmo_down`, `lane('musicFilter')` closes to 900 Hz, ambience -8 dB, `heartbeat` |
| Time stops | everything cut in .02 s, `tone_wineglass_loop` and single ticks, steps in the deep reverb |
| Charging | `charge_rise` ending on the release, loops of his own world rising, everything sucked away for the last .2 s |
| Aftermath | long tail of the blast, wind returns before the music does |

The cue sheets of both films (`src/film/92_cues.js`, `starter/src/film/92_cues.js`) are the best examples; read the scene that resembles
yours.

## 6. Lanes, ducking, gaps

- `duck(second, dB, hold, release, shareOfAmbience)`: music steps back. 2.5 dB for light blows, 5 for heavy, 8 to 12 for the turning points.
- `gap(second, dB, length)`: everything but combat and impacts drops for a moment before the blow. `blow` sets it for loud ones.
- `lane(name, [[second, dB], ...])` with `'music'` (all stems), one stem by its name, `'ambience'`, `'master'`; `'musicFilter'` in Hz.
  Write only the curves you need: without one the level stays at 0 dB and the filter open. A name that does not exist stops the build.
- Leave a hole in the music in front of a big hit; a drop without a hole is not a drop.

## 7. Adding a recording

```
node tools/add-sound.mjs in.wav combat/punch_new_1 --from 1.2 --to 1.9 --attack .2 --fade .15 --title "Punch 12" --creator "name" --source https://... --license "CC0 1.0"
```

Cuts, cleans, measures loudness and landing point, notes the licence and refuses licences that forbid posting or passing on. The folder
decides the bus. `--landing end` for risers, `--loop` for beds, `--mp3 128` for long files. Then `cue(T, 'punch_new_1', -16)`.

Choosing takes: listen to the attack (it must start within 5 ms of the cut), avoid room sound and music in the background, prefer dry and
close. Look at spectrum and waveform if you cannot listen: a punch needs energy at 80 to 200 Hz *and* at 2 to 5 kHz.

## 8. Mixing

| Target | Value |
| --- | --- |
| Whole film | -14 LUFS, true peak below -1 dB (YouTube and Instagram turn louder films down) |
| Blows over the music at that moment | at least 3 dB, usually 6 to 15 |
| Music that must stay in the background (`score.md`) | 9 dB under the effects or more |
| Phone range (above 300 Hz) | effects still 2.5 dB above the music; most viewers hear this range only |

`node tools/sound.mjs --balance` prints music against effects for each second and each blow, and where the music is silent.
`node tools/loudest.mjs 58 62 .25` shows what covers a blow. If a hit is weak, first take something away from the moment before it; louder is
the last resort. The film's loudness is set with `lane('master', [[0, dB]])` in front of the limiter.

## 9. How the desk works

Recordings go to the buses combat, energy, impact, foley, ambience; stems to music. Three short reverbs (street 1.9 s, hall 4.2 s, deep 7 s)
and an echo. Master: high-pass 29 Hz, gentle glue, limiter, soft ceiling. Everything is a function of film time, so pause, seek, half speed
and restart land in the right place. The videos are rendered with the same desk offline (`SOUND.bounce`), therefore page and video sound the
same.

Browser traps that are already solved here (details in `mistakes.md`, section 9): automatic make-up gain of the compressor, look-ahead of
.024 s, decoder delay of MP3 files, `file://` pages that may not read neighbours, start only after a click, late files.

## 10. Checking

```
node tools/check.mjs sound          the desk runs and plays, hits without sound, twins among the blows, overused recordings
node tools/sound.mjs                loudness and true peak of the whole film
node tools/sound.mjs --balance      music against effects
node tools/test.mjs play            synchrony of picture and sound in the running page
```

Then listen, if you can, on small speakers. Say honestly in your report when nobody has listened yet.
