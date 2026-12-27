# Mistakes to avoid

Every entry here really happened while THE LAST LIMIT was made, and cost time. Read the section that belongs to what you are
about to do. Form: **what went wrong**, why, what to do instead. "Solved in the engine" means the shipped code already handles
it: do not undo it by accident.

1. [Direction and body language](#1-direction-and-body-language)
2. [Choreography and contact](#2-choreography-and-contact)
3. [Camera and picture](#3-camera-and-picture)
4. [Effects](#4-effects)
5. [Speed](#5-speed)
6. [The graphics card disappears](#6-the-graphics-card-disappears)
7. [Sound effects](#7-sound-effects)
8. [Music and mix](#8-music-and-mix)
9. [Sound in the browser](#9-sound-in-the-browser)
10. [Sources and licences](#10-sources-and-licences)
11. [Video export](#11-video-export)
12. [Tall format](#12-tall-format)
13. [Code and build](#13-code-and-build)
14. [Testing that lies](#14-testing-that-lies)
15. [Publishing](#15-publishing)
16. [Working with the person who ordered the film](#16-working-with-the-person-who-ordered-the-film)

## 1. Direction and body language

- **The first version "felt like a programming demo".** Small figures in flat side view, limbs moving in one plane, the same easing
  everywhere, tiny reactions, blows hidden behind glow, the camera always equally far away. Particles do not repair that. Fix in this
  order: poses, timing, reactions, framing, cutting. Effects come last and stay small.
- **Adding more glow and particles when a scene feels weak.** The answer to "it does not hit hard" is a bigger wind-up, a dead stop
  on contact, a body that is really thrown, a closer camera and a sound with silence in front of it.
- **Poses that are only correct, not readable.** Look at every pose as a black figure on grey (`tools/poses.mjs`) before it goes into
  the film. If you cannot tell in half a second what the figure is doing, no effect will save it.
- **Hands on hips by accident.** Hands near waist height with a large elbow angle (`ea`/`eb` over 40 to 50) read as a pose of
  boredom. For power poses put the hands at -4 to -6 and the elbow angle at about 46, for relaxed arms hands at -12 to -17 and the
  angle at about 10.
- **Everything arrives at the same time.** Real bodies start in the hips; the fist is last. The rig gives every part its own lead
  (pelvis 42 ms, chest 20 ms, upper limbs 12 to 16 ms). Do not flatten that by placing extra keys for all parts at once.
- **Smooth easing into a hit.** Contact is not an ease-out. Use `hit: 1` on the strike key: it arrives at speed and stops dead.
- **No recoil on the one who hits.** Heavy blows throw both bodies. Use `rc` for the target and `back` for the striker.
- **Hits without a pause before them.** Leave .08 to .15 s of visible wind-up for a fast blow, .3 s and more for a heavy one, and slow
  motion only before contact, never after it: after contact the film must accelerate.
- **Walking with pointed toes.** A toe angle of more than about 45 degrees in the passing pose lets the swinging foot glide high while
  its toes dip under the road.

## 2. Choreography and contact

- **Blows that end in the air.** From most camera angles you do not see it, in the profile shot everybody does. Move the fighters
  closer until `node tools/check.mjs body` reports no short blow; within 2 units of 175 is good. Do not stretch the arm.
- **The next key of the victim lies inside the freeze.** The blow stops time for `stop` seconds. A reaction key that is closer than
  `stop + .08` after the hit is swallowed or fights the contact solver.
- **Fighters standing inside each other** after spins and long steps. Check with a motion strip from above:
  `node tools/poses.mjs --strip 17.4:18:.05 --view top`.
- **A key in the air without `y`.** The figure used to drop to standing height. The rig now holds the last height, but say where you
  want it.
- **Head flips on a wall run or a flip.** The look-at target lies parallel to the axis of the body. Give the pose a low `lk` (.12).
- **Every exchange has the same rhythm.** One, two, three equal beats feel mechanical. Shorten the gaps towards the peak
  (.42, .38, .38, .34, .30, then .40 before the last blow), then hold.
- **Everybody hits all the time.** The best moments are the ones where somebody misses by a hand's breadth or waits.
- **Contact computed with the wrong joint.** Kicks land with the toes, punches with the hand: the effect must sit there, not at the hip
  and not at the ankle. `hit()` does this; own effects must do it too.
- **Swords that do not cross on screen.** Depth hides a gap of 40 to 120 units until the camera turns. `blade()` measures the real
  crossing point; look at `gap` if the sparks float.

## 3. Camera and picture

- **Figures too small.** In a fight they fill 60 to 85 % of the picture height. The visible height between the bars is 804 / z units,
  a fighter is about 175 tall: z = 3 gives 66 %, z = 4 gives 88 %.
- **Cropped heads.** The most frequent fault of all. Go through every shot with `node tools/frames.mjs --shots` after each change of
  camera or choreography, first and last frame of each shot.
- **Wide lens for normal exchanges.** Close up it bends the figures. Use f 2200 to 3500 for exchanges, 900 to 1100 only for low,
  heroic angles.
- **Camera follows with a delay for everything.** Track the body for the run, but let the blow leave the frame: that is what gives it
  force.
- **Random shake.** Shake is a damped swing in the direction of the blow, six to nine per second, gone in half a second. Noise in all
  directions looks like an earthquake and hides the pose.
- **Motion blur over everything.** Blur the scenery with the speed of the camera, never the performers' bodies; only fast limbs streak.
  That is why scenery and performers have separate canvases.
- **Too many impact frames.** Two or three drawn frames at the strongest blows only. Each one is a flash: more than three large flashes
  in any second can trigger seizures. Always run `node tools/flash.mjs` on the finished video. THE LAST LIMIT touches the limit of 3
  at its last blow (85.5 s) in the tall version: add nothing bright there.
- **Dark figures on a dark city.** Without a rim light towards the moon they vanish. Do not lighten the bodies, lighten the edge.
- **Foreground that covers the fight.** Silhouettes near the lens only during travel, never during contact.
- **A second character left in an insert.** Cutaways of a hand or an eye need `no: VOID` or a frame that really excludes the other one.
- **Focus on the wrong plane.** The far actor stays sharp only if the focus point is on him; use `zb`/`vb` to soften one performer.
- **A dark head in front of its own dark cape.** The engine repaints the head over the cloth, but only if no hand is near it. Keep hands
  low and wide in such a pose (see `REEL` in the starter).
- **Poster with lettering over the face.** Choose the still so that the title has empty sky.
- **S-curve before clamping.** Bright parts turned green and dark. Compress and clamp first, then contrast.

## 4. Effects

- **Perfect circles everywhere.** Drawn rings on every blow look like a program. Use the refraction (`shock`), at most a faint ring on
  the two or three biggest moments.
- **Stars and flashes that cover the contact.** The viewer must see the fist on the jaw. Keep the star short (.034 s plus part of the
  freeze) and smaller than a head.
- **Orbs, beams and auras brighter than the figure in them.** Dark core, thin bright rim, short streaks. Shrink energy in close shots.
- **Beaded trails.** Strokes with round ends overlap at every joint. Draw a tapering polygon (`taper`, `ribbon`).
- **Flat triangles as debris.** They read as paper. Use `rock()`.
- **A cape out of separate strips.** Shards. One notched sheet works.
- **A drawn arc for a shock wave on the ground.** Looks like a white line. A rolling wall of dust works.
- **Puffs cut off at the edge of their picture.** Offset plus radius must stay inside the small canvas, or smoke gets straight edges.
- **Thick angular rings in close shots of a vortex.** Hide large painted structures when the camera is closer than about z = 3.
- **Effects without a cause.** Everything on screen must be started by an action: footstep, blow, landing, spell. Random dust reads as
  noise.

## 5. Speed

Target: 60 frames per second on an ordinary PC from 2017 without a graphics card of its own (measured on Intel HD 630).

- **Testing speed while something else runs.** A second browser, a video call or a render halves the result. Measure alone:
  `node tools/speed.mjs`.
- **Thousands of strokes with round ends.** Filled outlines cost far less. Straight sparks are four corners.
- **One `fill()` for each of 170 thin trails.** Collect them: `bundle(() => { ... taper(...) ... })` paints all trails of one colour in one go.
- **Blur of the whole canvas for one soft figure.** Blur only its bounding box, at reduced size (`soften`).
- **Gradients created every frame.** Paint them once into small canvases (`SPR`) and draw those.
- **Repainting structures that never change** (cracks, rings of a vortex). Bake them, map them with an affine transform.
- **All lights in every frame.** Sort by area times strength, take the strongest few.
- **Soundtrack synthesised at load time.** 74 s of waiting. Recorded files load in one to three seconds.
- **A white page while everything is prepared.** Paint title and progress first, compile shaders in the background.
- **Resolution fixed at 1080p.** The player lowers the inner resolution when more than a third of the frames come late, and never
  touches the size on screen.

## 6. The graphics card disappears

The strangest fault of the project: about once in ten minutes the picture froze for two thirds of a second and all painted sprites
came back empty.

- **Cause.** Chrome's graphics library cuts filled shapes that are not convex and have 100 commands or fewer into triangles, and that
  step can crash the process of the graphics card. Two kinds of outline do it: those that **cross themselves** (about 1 in 50,000
  random ones) and **hair-thin slivers** such as tapering trails (about 1 in a million, but 1 in 500 close to a bad one). Seen on
  Windows with Intel graphics. Never with strokes, convex shapes, wide shapes or outlines of more than 100 commands.
- **Do:** paint every polygon of your own with `outline(points); ctx.fill();`. It recognises risky shapes and puts a hundred points of
  zero size in front, which sends them down another road in the library. For many thin trails use `bundle(() => { ... })`. For outlines
  with curves call `safe(x, y)` right after `beginPath()`.
- **Do not guard everything blindly.** The other road costs more: with it on every single crack the final combo fell from 56 to 45
  frames per second. One shared outline for many small shapes of one colour (`cracks`, `bundle`) is safe *and* fastest.
- **Guards in place:** `check.mjs draw` reports unguarded risky outlines, `test.mjs lost` takes the card away on purpose. The player
  redraws everything when it returns, the sound plays on.
- **Whatever a film paints in advance must live in `SPR` and be painted on demand.** After a loss `SPR` is emptied; a picture kept in a
  constant stays blank for ever.
- **I removed a guard because of a theory that was only half true** ("only self-crossing outlines are dangerous"). The trails crashed
  the card a day later. A theory that explains all known cases is not proven; the test that would refute it is.
- **How it was found, for the next strange fault:** do not play and wait, draw the suspicious moments again and again. The deadly window
  was only *microseconds* of film time wide: a grid of 60 and even of 3000 moments per second missed it. What worked: play for real, write
  down the exact time of every drawn frame, and redraw exactly those moments, a few microseconds to either side. The loss is reported
  several frames late, so the first suspect is the wrong one: wait after each frame. Then replay the recorded outlines one by one on an
  empty canvas, halve the list until one is left, shrink that one point by point. Prove the search tool first on a build that is known to
  be broken: mine was blind three times (it skipped the scenery canvas, it swallowed late reports, it ignored short outlines).

## 7. Sound effects

- **The same punch sound again.** The ear notices the third time. Each of the 76 blows has its own recipe: two or three layers for a
  light one, five to nine for a heavy one (contact, body, bone, sub, air, debris). `check.mjs sound` lists recipes and recordings that repeat.
- **Synthesised beeps and noise as effects.** They sound cheap at once. Use recordings; synthesis only as a stand-in for missing files.
- **A wall of sound.** The first mix had effects at -13 LUFS all the time and blows at only -11: nothing hit. Long tails were stacked
  six to nine deep. Give every blow one target loudness, let every layer die quickly (20 to 34 dB per second) and allow one tail.
- **No silence.** The strongest effect in the film is 50 to 75 ms of nothing before a heavy blow, and whole passages without music.
  The ear measures contrast, not level.
- **Three subs at the same time.** They cancel or mask each other. One owner of the low end per moment, tuned to the root of the score.
- **A riser as loud as the drop.** Then there is no drop. Swallow it .18 s before the blow.
- **Everything at the start of the file.** Each recording has a landing point: the moment that must meet the picture. A whoosh lands at
  its loudest moment, a riser at its end, a hit at its start.
- **Speech, birds and clicks in archive recordings.** Film-studio tapes carry spoken slates, wind recordings carry crows. Listen to
  every cut, or let a tagging model scan it. Long tapes: cut one take, not the reel.
- **A late second punch disappears under the tail of the first.** `node tools/loudest.mjs 58 62` shows what hides it.
- **Whooshes on everything.** Only on movements the camera shows, quieter than the blow they lead to by 8 to 12 dB.
- **Footsteps by hand.** 144 of them. `tools/events.mjs` reads them from the finished animation with strength and place.

## 8. Music and mix

- **Music as loud as the effects.** In this kind of film it sits clearly below: in fights 8 to 15 dB under the blows, and it steps back
  for each one (`duck`).
- **Music that never stops.** It must be absent where the story holds its breath: the stand-off before the first blow, frozen time, the
  second of silence before the transformation, the last punch until its shock wave.
- **Cutting music by the clock instead of by the beat.** Find the beats, put downbeats on blows, warp the tempo a little (under 30 ms is
  inaudible).
- **Filter automation without a hold point** made the music dull long before the scene change: a curve ramps from the last point you
  gave it. Set a point right before the change.
- **NaN from a fractional power of a tiny negative number** in a gain curve: clip first.
- **Judging the mix at one volume.** Phones have no bass: check that music stays under the effects between 300 Hz and 4 kHz as well.
- **Tail cut off by the end of the film, or music returning straight after the final blast.** Let the ending breathe.
- **A finished commercial track in the film.** "Free download" is not a licence, and platforms recognise the recording. Ask where it is
  from, say so if it is unclear, and never pass the file on.

## 9. Sound in the browser

- **Sound starts only after a click.** Prepare everything, start it from the play button.
- **Compressor look-ahead.** Three compressors in a row delay everything by 24 ms (`LAG`); the picture must wait for the sound, not the
  other way round.
- **Chrome adds make-up gain to every compressor.** Cancel it with a gain of `.6 * (threshold - threshold / ratio)` dB (a
  negative number: threshold -9 dB and ratio 1.6 give -2 dB).
- **MP3 has a start delay that differs between decoders.** Every compressed file carries a click .15 s before its first sample; the
  engine finds it and cuts there.
- **Seeking with old reverb in the room.** Close the gate over 14 ms, then replace the convolvers.
- **`file://` pages cannot read neighbouring files.** For the double click the same recordings are also stored as script files
  (`assets/audio/pack`). Build without `--no-packs` before you give the folder away.
- **A missing file must not stop the film.** The engine plays a stand-in and says so.
- **Loudness by peak.** Two files with the same peak can differ by 15 dB. Everything is levelled by the loudest tenth of a second,
  weighted like the ear, with a limit for pure sub bass.
- **A cue list that is not sorted plays nothing** and every file check still says "ok". Test that something is *audible*, not only
  that files load.

## 10. Sources and licences

- **"Free" is not "free to pass on".** Mixkit, Pixabay, Sonniss, 99Sounds, Zapsplat and similar allow use in a video but forbid handing
  the sound files on. In a public project folder that is exactly what happens.
- **Order of preference:** CC0, own recording, CC BY with credit. Never NC, ND, SA or "Sampling+" for a film that may earn money.
- **Unclear licence means no.** Archives contain uploads whose uploader had no rights (names of films, studios, "best of" collections).
- **Sites that forbid automated access** (Freesound search, OpenGameArt, BigSoundBank): do not work round it. FSD50K contains 51,000
  Freesound clips with a licence for each one, legally downloadable from Zenodo.
- **Credits collected at the end.** Impossible to reconstruct. `add-sound.mjs` refuses a file without source and licence and writes it
  into `data/credits.json` at once.
- **CC BY needs the change named too** ("re-pitched, layered").

## 11. Video export

- **Recording the screen.** Drops frames, shows the browser, wrong length. Draw every frame at exactly i / 60 s, however long it takes.
- **Failure after 388 frames.** Chrome keeps posted blobs until garbage is collected, up to 2 GB. Start it with
  `--js-flags=--expose-gc` and call `gc()` every 40 frames.
- **Frames sent without a number.** One retry and everything is shifted. Number them, keep-alive timeouts off, retry on failure.
- **One segment, one crash, all gone.** Render in segments that start at cuts; finished segments are kept.
- **RGB to YUV in the program.** Slow. The graphics card packs 4:2:0, ffmpeg gets it raw.
- **1080p for YouTube.** 1440p gets a better codec there and survives dark scenes with grain far better.
- **Cropping the wide film to 9:16.** Half the fight is outside. Frame it again (section 12).
- **`-ss` exactly on a frame** can skip it. Seek half a frame earlier.
- **Loudness.** -14 LUFS, true peak -1 dB. Measure the finished file, not the mix.
- **The first drawing of a frame can differ** (textures painted on demand). Draw it twice, use the second.
- **Files over 30 MB** do not go through many messengers: `--phone` makes a two-pass copy that fits.

## 12. Tall format

- **Framing from every joint** pulls the window after a swinging blade. Use head, trunk, arms and legs only.
- **Smoothing across a cut** makes the picture drift after each cut. Smooth inside shots only.
- **Width that follows every step** pumps. It opens as far as the widest moment nearby.
- **Two fighters 1700 units apart** do not fit side by side: roll the camera about .4 rad so that the axis runs from corner to corner.
- **Letters from the wide version** are too wide. Stack the words, keep clear of the areas where apps draw buttons (bottom fifth, right
  edge).
- **An end card centred for the wide picture** stood off-centre: the tall window during the card is fixed (x 420 to 1500).

## 13. Code and build

- **The same name twice.** All files share one scope. Two constants with one name leave the page blank; two *functions* with one name
  are worse: the later one wins without a word, and an effect is simply missing. `build.mjs` now refuses both.
- **A fighter's colour written in twenty places.** "Make him green" gave a green edge with a blue headband, a blue beam, and in stopped time a
  grey hero, because the grade kept only blue. Now `PAINT` holds one colour for each and `dye()` derives the rest.
- **Film seconds inside engine files.** Then the engine works for one film only. Everything a film decides goes through `STAGE`,
  `GRADE`, `HOOK` or `src/film`.
- **Length of the film written in five places.** It lives in `05_facts.js` only.
- **`Math.random()` or accumulated state in drawing code.** Pausing, seeking and exporting break. Everything is a function of film time;
  "random" comes from `h2(i, seed)`.
- **Order of `fx()` calls is the order of painting.** Moving a block changes what covers what.
- **Optional parts that were not optional.** A new film without the curve of the music filter had no sound at all, one without a place for the
  moon no picture, because only two films had ever run on the engine and both said everything. Now every curve and every value of a shot has a
  default. If you add a setting, build the barest film you can think of and see it run.
- **Lettering in a font that lacks the letter** disappears silently. The drawn alphabet reports missing letters in `LOST`.
- **Text replacement scripts that do not count.** Windows line ends, a changed line, and the patch does nothing. Assert the exact number
  of matches.
- **Checking a stale picture or an old page** after a failed command in a chain: everything looks fine because nothing has changed. The tools
  now refuse a page that is older than its sources. For pictures look at the time of the file, or delete it first.
- **Errors that show a page of program text.** "Cannot read properties of undefined" in line 1990 of a page that nobody has written costs an hour.
  The tools translate such lines into file and line of the source and name the wrong word.
- **Generated files compared with their line ends.** The licence list was "up to date" here and "out of date" in every fresh clone, because Git
  stores other line ends. Compare without them, and test from a clone, not from your own folder.
- **`node --check` on one source file** fails by design for the player: its last brace closes a block opened in the page head.

## 14. Testing that lies

- **"All files load" is not "one hears something".** Twice a film was silent and every test was green. Now `test.mjs` measures the level at the
  strongest blow without music, and `check.mjs sound` runs the real mixing desk instead of only reading the cue sheet.
- **A test that has never failed is not proven.** Break the thing on purpose once.
- **Reading a level right after a fade** measures the fade. Wait longer; do not loosen the limit.
- **Sampling on a grid** misses what happens between. Use fine steps where it matters, or better the exact moments of a real run.
- **"Same picture" by eye after a clean-up of the code.** Compare numerically with the version before, over the whole film and in both
  formats, and look at the frames that differ most. That is how the missing trails behind the last punch were noticed.
- **Counting flashes in short windows that merge** reported 4.5 flashes where there were 2. Count opposite changes per second over the
  area.
- **Two or three test browsers at once** make each other fail ("Target crashed", slow frames). Two at most, speed tests alone.
- **A picture that differs once.** Repeat the same sequence before you believe it, or explain it away.
- **One reading is not a measurement.** A check that looked once failed on a single late frame, and would have passed with a real fault that
  comes and goes. Take several readings and judge the middle one. Do not repeat a red test until it is green: find out why it was red.
- **A time that includes starting the test browser** says nothing about the page. Measure inside the page.
- **Examples in the instructions that nobody has tried.** Do every example of a guide once, from a fresh copy, before you hand it over. Making one
  new film with nothing but the guides found more faults in an hour than all tests of the finished film.
- **Not listening.** An assistant cannot hear. Say so, measure what can be measured (loudness per scene, distance of blows to music,
  onset against picture), and ask the person to listen to three named moments.

## 15. Publishing

- **Page plus 270 sound files** exceed what some hosts take in one upload (256 files per call for Claude artifacts). Sounds first, page
  last, so that nobody opens a page whose sounds are missing.
- **M4A in artifacts** is not reviewed for sharing: MP3 or WAV.
- **Private things in the project** (home folder paths, names, mail addresses, music of unclear origin). Search before the first push,
  history keeps everything.
- **Nothing is posted without being asked.** Videos, descriptions and uploads are for the owner to publish.

## 16. Working with the person who ordered the film

- **Deliver a file they can use.** They asked for a page; what they needed was an MP4 for YouTube and Instagram. Offer both.
- **"More impact" is not "more effects".** Ask or look what they really miss: body, camera, sound.
- **Keep old versions.** New videos get new names.
- **Report limits plainly:** what was measured, what was not heard, what the licence of their music is.
- **Give them the credit line** ready to paste into the description.
