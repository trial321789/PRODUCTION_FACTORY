# Music

Read this before you place, cut or compose music.

1. [What music has to do here](#1-what-music-has-to-do-here)
2. [Three ways to get music](#2-three-ways-to-get-music)
3. [Passages of the film's score](#3-passages-of-the-films-score)
4. [Music somebody gives you](#4-music-somebody-gives-you)
5. [How loud](#5-how-loud)
6. [How the score of the film was made](#6-how-the-score-of-the-film-was-made)
7. [Mistakes](#7-mistakes)

## 1. What music has to do here

It tells what the picture cannot: who is stronger, what is at stake, when hope turns. So it changes with the scene, it lands on the blows, and
it is **absent** where the moment needs air. A track that starts at 0 and runs to the end makes the best choreography look like a clip.

Rules that proved themselves:

- One musical idea per fighter. ZERO: D A E F, clear and rising. VOID: D Eb D Ab, low brass, heavy. When both fight for the last time, both
  ideas sound together.
- The beat belongs to the cut. Lay the tempo so that the big blows fall on downbeats; do not move the blows for the music.
- Silence before the turning points: .4 s before the first contact, 2.5 s while time stands still, 1.4 s before the transformation, .1 s before
  the drop, .4 s before the last explosion.
- After the climax the music does not come back at once. First the wind, then one soft piano line.
- Under effects, never above them, wherever bodies meet.

## 2. Three ways to get music

| | When | How |
| --- | --- | --- |
| Passages of the score in this project | New film, no music given. Free to use, needs the credit for the choir | `node tools/add-music.mjs --score 58.3-64.7 drop --beat 58.48 --at 7.62` |
| Music of the person | "add this BGM" | section 4 |
| Composed for the film | Highest quality, a day of work | section 6 |

Never take a track from a streaming site, and never one "free for non-commercial use": posting with ads is commercial, and a video with
unlicensed music is muted or blocked.

## 3. Passages of the film's score

Seconds are film seconds of THE LAST LIMIT; the score runs from .3 to 90.6. `--beat` is the second to put on your blow.

| Passage | Character | Good beats |
| --- | --- | --- |
| 0.3-8 | almost nothing: drone, low strings, then an electric motif and one bass hit | 5.84 motif, 6.62 hit |
| 8-14.64 | menace arrives: low brass, a sliding cluster into a landing | 11.3 landing, 13.98 stab |
| 15.07-23.5 | fight at 147 bpm, drums and brass stabs | 16.0 first blow, 18.46, 20.4, 21.62 big accent, 22.13 |
| 25.04-27.6 | machine rhythm that accelerates, ends in a tape stop | 25.04 |
| 32.92-36.46 | burst after silence, theme climbs, tension winds up | 32.92, end at 36.46 |
| 36.5-46.5 | air battle, driving, three tempos | 36.5, 41.52, 43.56 |
| 46.7-54.02 | the fall, then piano, solo violin, distant choir | 47.88 crash |
| 55.45-58.38 | single notes, slow riser with choir | 55.92, 56.62, 57.3, ends into 58.48 |
| 58.48-64.73 | the drop and the hero theme, full orchestra and choir | 58.48 |
| 65.28-68.2 | seven hits with holes in front of the fourth and the last | 65.3, 65.72, 66.1, 66.48, 66.82, 67.12, 67.52 |
| 72.2-75 | three braams, then the hero motif as an answer | 72.25, 72.83, 73.12, 74.1 |
| 75-80 | wind-up of the last duel | end at 80.02 |
| 80.4-85.32 | both themes against each other, key lift, last hit after a hole | 80.4, 82.62, 85.72 |
| 86.9-90.6 | solo piano, hopeful | 86.98, 89.1 last note |

Use one to three passages. Cut at the silences or at a beat, `--fade` 1 to 3 s where a passage ends in the open. The starter does it with
the five parts of the score directly: `data/music.json` with a shifted `start`, so that 16.0 of the score lands on its first blow at 2.0.
With the parts separate you can take the drums out alone: `lane('drums', [[0, -80]])`.

## 4. Music somebody gives you

1. **Licence.** Ask where the track comes from. Stock libraries such as Pixabay allow use in videos but often not passing the file on, so it
   may be in the video, not in a public repository. Note what you found in the licence option.
2. **Listen or look.** `node tools/add-music.mjs song.mp3 --look` lists the strongest entries of the track.
3. **Cut it to the scenes.** One call per part, each under its own name, the strongest entry on the strongest blow:

   ```
   node tools/add-music.mjs song.mp3 fight --from 15.5 --to 30 --beat 16.43 --at 2.0 --fade .05 --alone --title "..." --creator "..." --source https://... --license "Licensed: ..."
   node tools/add-music.mjs song.mp3 finale --from 58 --to 66 --beat 60.12 --at 7.62 --fade 1.5 --title ...
   ```

   Cut on bar lines. If the parts have different sections, start the new one on a blow: the hit hides the cut.
4. **Leave the quiet scenes empty.** Waiting, eyes, stopped time, the breath before the last blow. Fade before, return with an impact.
5. **Set the level** with `lane('music', ...)` and check with `node tools/sound.mjs --balance` (section 5). In slow motion close the filter:
   `lane('musicFilter', ...)` to 850 to 1000 Hz and back within .1 s.

The file is brought to -16 LUFS for you and starts exact to the sample.

## 5. How loud

"Low, not more than the sound effects" was the instruction for background music, and it is a good default. Numbers that satisfied it:

- **Background music:** 9 dB or more under the effects in every 3 s window (14 dB on average), and still 2.5 dB under them above 300 Hz, the
  range a phone plays. Under single blows a further dip of up to 8 dB with .2 s recovery (`duck`).
- **A score that carries scenes:** alone about as loud as the effects alone (-16 LUFS both), but every blow at least 3 dB above it, thanks
  to `duck`, `gap` and holes in the arrangement. In solemn scenes without contact it may lead.

If the music disappears completely between blows on a phone, raise it in the pauses, not under the hits.

## 6. How the score of the film was made

For those who want to compose. It was written in Python (numpy, scipy) as a list of notes and played by recorded instruments:

- **Libraries, all free:** VSCO 2 Community Edition, Versilian Community Sample Library, War Tuba (CC0), choir built from VocalSet (CC BY 4.0).
  Addresses in `sources.md`.
- **Sampler:** nearest recorded note, shifted by at most three semitones, layers by loudness, round robin, small random timing (up to 12 ms) and
  loudness. Tune every sample by measured pitch: some library files are off by more than a quarter tone.
- **Beat map first.** Film events with their seconds, a tempo per scene that puts the big ones on beats (147 bpm: 16.0 is beat 0, 18.46 beat 6,
  21.62 beat 13.75), then harmony, then melody, drums last.
- **Harmony:** D minor, Dm Bb F C under the hero theme D4 A4 E5 F5, A5 G5 F5 E5; the end turns to D major with one F sharp in the piano.
  The sad scene plays the theme backwards.
- **Five groups** as separate files (drums, low, orchestra, choir, synth), so that the desk can duck them differently and the film can take the
  drums away.
- **True silence** in the arrangement, reverb tails included. A gate on a wet mix sounds like a fault.
- **Check by numbers when you cannot listen:** spectrum per scene, loudness curve, tuning, onset times against the event list.

Export each group as WAV or MP3 and bring it in with `add-music.mjs` (it writes the start marker the page needs).

## 7. Mistakes

- Music as loud as the effects: every hit becomes a decoration of the song.
- Side-chain so deep that the music pumps: more than about 8 dB on every light punch is audible as breathing. Keep deep ducks for turning points.
- One tempo for the whole film. Fights breathe; change it at the scene border.
- A crescendo that ends *after* the picture's blow. Risers end on the frame.
- Ordinary MP3 files started directly: encoders add up to 50 ms in front. Use the tool.
