# Testing: which tool says what, and how to hunt a fault

1. [The tools](#1-the-tools)
2. [When to run what](#2-when-to-run-what)
3. [Good numbers](#3-good-numbers)
4. [Looking without seeing the film move](#4-looking-without-seeing-the-film-move)
5. [Hunting a fault](#5-hunting-a-fault)
6. [What the tools cannot tell](#6-what-the-tools-cannot-tell)

## 1. The tools

Run them in the project folder. Each prints its options at the top of its file. They start their own invisible Chrome and close it again.

| Command | Shows | Time for 90 s of film |
| --- | --- | --- |
| `node tools/build.mjs [--no-packs]` | joins the sources; names file and line of typing errors, missing sounds, doubled names, wrong curves | 1 s, first time 10 s |
| `node tools/poses.mjs 'jab*' --out p.png` | poses as black figures, side and three-quarter view | 5 s |
| `node tools/poses.mjs --strip 7.3:7.9:.04 --view side` | motion strip without camera, light, effects | 5 s |
| `node tools/frames.mjs --shots [--tall]` | first and last picture of every shot | 1 to 2 min |
| `node tools/frames.mjs 7.5:7.8:.0333` | single pictures of a stretch | 5 s |
| `node tools/events.mjs` | list of hits, footsteps, cuts for the sound | 5 s |
| `node tools/check.mjs [draw body sound licences]` | errors while drawing, short blows, sliding feet, a desk that does not play, twin sounds, missing licences | 20 to 60 s |
| `node tools/sound.mjs [--balance]` | soundtrack as WAV, loudness, music against effects | 20 s |
| `node tools/loudest.mjs 58 62` | what is loudest, half second by half second | 1 s |
| `node tools/test.mjs [play file missing slow phone lost]` | the page as a viewer uses it | 3 min |
| `node tools/speed.mjs [0-90] [--tall]` | frames per second in real time | as long as the film |
| `node tools/flash.mjs [video ...]` | flashes per second in all finished videos | 20 s to 1 min each |

`FAIL` must be fixed. `note` is a hint: look at the moment, often it is intended.

## 2. When to run what

- **After each scene:** `build --no-packs`, `poses --strip` for the new moves, `frames --shots --first n --last m`, `check draw body`.
- **After the sound of a scene:** `check sound`, `sound --from --to`, `loudest`.
- **Before you show it to anybody:** `check`, `test play file`, `speed`.
- **Before you hand it over:** everything, both formats, `flash` on every video, `licenses --check`.

At most two test browsers at the same time, `speed` always alone. A running video call or a second film window falsifies it.

## 3. Good numbers

Measured with THE LAST LIMIT on a PC from 2017 (Intel i7-7700T, HD 630 graphics, no graphics card), so newer machines have room:

| | Value | Worry when |
| --- | --- | --- |
| time between two frames | 16.7 ms, 95 % within 16.8 | more than 5 % above 20 |
| frames per second, worst 5 s | 57 | below 50 |
| picture against sound | under 15 ms (99 %) | over 40 ms: one sees it |
| loudness, true peak | -13.9 LUFS, -1.0 dBTP (phone copy -.7) | off by more than 1 LU, peak above -.5 |
| blows above the music | 3 to 15 dB | under 2 |
| flashes per second | 2 wide, 3 tall | above 3: must be changed |
| page start, new browser window | ready after 3 to 4.5 s, film runs 1 s after the click, all sounds after 5 to 7 s | a white page for more than half a second |
| page start at 8 Mbit/s | plays 20 s after the click, no sound late | sounds "too late" |

## 4. Looking without seeing the film move

An assistant sees stills. These habits replace the moving picture:

- **Contact sheets, not single pictures.** Weak poses, cropped heads and wrong screen direction show up side by side.
- **Dense strips round each contact:** every second or third frame from .1 s before to .3 s after. Ask of every strip: where is the wind-up, is
  the contact visible, does the other body react in the next frame?
- **Read a strip from right to left** once. If it looks just as good backwards, the timing has no attack.
- **Black figures on grey** for body language, the finished picture for light and focus.
- **Numbers for motion:** speed of the fist at contact, distance fist to target, frames of the freeze, frames until the head moves.
- **Compare versions by difference:** old picture, new picture, difference times six in one image. The eye forgives, subtraction does not.

And say it: "checked in stills and by measurement, not seen in motion, not heard". The person should watch it once at full speed.

## 5. Hunting a fault

| What you see | Look here first |
| --- | --- |
| page stays black | `build.mjs`, then `check.mjs draw`: both name file and line of the fault |
| a change has no effect | did the build fail? The tools refuse an old page, an open browser tab shows it until you reload |
| one effect is missing | did it throw inside `pj(...)` behind the camera? wrong layer (0 is behind the bodies)? `add()` without `norm()` before it? |
| figure stands still or flies | the key before or after lies at the wrong second; `check.mjs body` prints jerks with the time |
| fist does not reach | `poses.mjs --strip` round the hit with `--view top`, then the table of distances in `animation.md` |
| head cropped | `frames.mjs --shots`, raise `y` towards the head (more negative) or lower `z` |
| sound comes late or early | landing point in `data/sounds.json`; `test.mjs play` measures picture against sound |
| a hit is not heard | `loudest.mjs`, then remove what covers it |
| pictures come back empty after a freeze | the graphics card was lost: `FILM.lost`, `mistakes.md` section 6 |
| tools report "no Chrome" | set `CHROME` to the program |
| two runs differ slightly in the sound | normal: in some runs Chrome closes the loop of the echo one block (2.7 ms) later, a difference of about -50 dB. Compare sound with a tolerance |

The working method that found the hard faults of this project:

1. **Reproduce it on purpose** before you change anything. If it needs luck, repeat the suspicious stretch hundreds of times.
2. **Halve.** Half the effects, half the outlines, half the file, until one thing is left.
3. **Write down what your theory forbids** and test exactly that. One theory here explained all known cases and was still wrong.
4. **Change one thing,** measure again with the same command.
5. **Repair the test too,** so that it would have found the fault, and run it on the broken version to see it fail.

## 6. What the tools cannot tell

Whether the fight is exciting, whether a pose has attitude, whether the music moves anybody. Go through the hand-over list in `SKILL.md` with
your own eyes, and ask the person to look at three named moments rather than "is it good?".
