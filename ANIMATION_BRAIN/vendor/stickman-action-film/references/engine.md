# Engine: how the project is built

Read this when you change something outside `src/film`, when something is missing on screen, or when a tool complains.

1. [Files](#1-files)
2. [How a page is made](#2-how-a-page-is-made)
3. [One rule above all](#3-one-rule-above-all)
4. [What a film may set](#4-what-a-film-may-set)
5. [Names a film uses all the time](#5-names-a-film-uses-all-the-time)
6. [How one frame is painted](#6-how-one-frame-is-painted)
7. [Talking to the running page](#7-talking-to-the-running-page)
8. [Going further](#8-going-further)

## 1. Files

```
film/
  film.json            title, file name, description, credit line of the page
  src/engine/          the reusable part. Contains no film second and no name of a scene
    00_head.html       page, buttons, style         50_figure.js    silhouettes, eyes, cloth, blades, trails
    10_core.js         maths, colours, lettering     60_effects.js   particles, beams, orbs, shocks, shake
    12_slots.js        STAGE GRADE HOOK with defaults 64_weather.js  rain, motes, glass, splashes
    14_picture.js      WebGL picture chain           66_letters.js   title, end card, poster
    20_rig.js          skeleton, keys, clocks        70_camera.js    S(), cv(), whip()
    22_moves.js        ZERO, VOID, run, hit, blade   74_compose.js   camera at work, light, impact frames, layers
    30_poses.js        241 poses                     79_tall.js      framing for 9:16
    36_bake.js         computes the whole motion     90_sound.js     recordings, buses, reverb, master
    40_world.js        city, road, craters, walls    91_desk.js      cue(), blow(), duck(), lane()
                                                     99_player.js    clock, controls, resolution, recovery
  src/film/            this film. Same numbers, so every file lands in the right place between the engine files
    05_facts.js        length, colours, sizes        62_moments.js   light, dust, debris by the second
    32_fight.js        choreography and hits         72_shots.js     camera list
    34_state.js        eyes, power, who is visible   76_inserts.js   close-ups, title, end card, poster
    42_stage.js        damage, weather, colour       78_tall.js      directions for 9:16
                                                     92_cues.js      cue sheet of the sound
  data/                sounds.json, music.json, events.json, credits.json, licenses-head.txt
  assets/audio/        the recordings, by folder = bus
  tools/               build, look, check, measure, export. Every tool prints its options when called without a name
  starter/             the 12 second film that scripts/new-film.mjs uses
  out/                 what the build makes. Never edit here
```

Nothing has to be installed from npm. Node 22 or newer runs the tools, Chrome or Edge draws, FFmpeg writes videos and cuts sounds. If Chrome is
in an unusual place, set the environment variable `CHROME`; `FFMPEG` and `FFPROBE` work the same way; `CHROME_ARGS` adds switches.

## 2. How a page is made

`node tools/build.mjs` joins all files of both folders in the order of their numbers into **one script with one scope**, puts it into the page and
places the used recordings next to it in `out/`. Consequences:

- Any file may use any name of an earlier file; names have to be unique (the build refuses doubles).
- A mistake is answered with its place: `ERROR src/film/72_shots.js:14  missing ) ...` by the build, `the film does not start: ... (src/film/72_shots.js:14)` by
  the tools that open the page. They refuse a page that is older than its sources. `DEBUG=1` adds the way through the tool itself.
- `const` at top level is computed when the page loads, in file order. A film file can only change engine values that are objects or lists
  (`Object.assign(GRADE, {...})`, `SKYF.push(...)`), or call engine functions.
- When a page is opened by double click, browsers forbid it to read neighbouring files. So the build also writes the sounds as scripts
  (`out/assets/audio/pack`, about 43 MB). `--no-packs` skips that while you work and for web servers.
- `data/events.json` (footsteps) comes from the finished animation. After changes in `32_fight.js`: `tools/events.mjs`, then build again.

## 3. One rule above all

**Everything on screen and in the loudspeaker is a pure function of film time.** No counters, no "last frame", no `Math.random()`, no
particles that live on. That is why you can pause, jump, play at quarter speed, export frame by frame, and why two runs give the same picture.
Randomness comes from fixed numbers: `h2(i, seed)` 0 to 1, `rr(seed, i, from, to)`, `noise(t, seed)`, `flick(T, seed)`.

The body motion is the only thing computed in advance: `36_bake.js` runs the springs once at 120 steps per second and stores the result.

## 4. What a film may set

**Must be there** (the build names what is missing): `DUR CREDITS PAINT STORE SCENES` in `05_facts.js`, the curves
`zVis vVis zPow vPow zEye vEye zUlt vUlt zSword vSword` and the moods `zMood vMood` in `34_state.js`, keys for ZERO and VOID, one shot.
Everything else may be left out: a film without hits, stage, inserts, tall directions and cue sheet runs, too.

- `STAGE` the place: `tower crater wet glass shaking falling razed cleared ...`
- `GRADE` curves of the picture: `red sat dawn cool fade white storm moon rain`
- `HOOK` functions the engine calls: `insert title card poster extras heat lens skyHole ink tremor look points`

All with defaults and one line of explanation in `12_slots.js`. Add a new slot there rather than a
film second in an engine file.

## 5. Names a film uses all the time

| | |
| --- | --- |
| `C([t, value, easing?], ...)` | curve over film time |
| `ss(a, b, T)` `inv(a, b, T)` `L_(a, b, u)` `clamp(x)` | smooth step, straight step, mix, 0 to 1 |
| `E_.ioS outC inQ ...` | easings |
| `ZERO.pos(T, HA)` | joint in the world: `HEAD NECK MID LOW HIP`, `SA SB EA EB WA WB HA HB` shoulder, elbow, wrist, hand, `KA KB AA AB FA FB TA TB` knee, ankle, ball, toes |
| `ZERO.raw(T)` `ZERO.at(T)` | all joints, exact / with the freeze of the hits |
| `zs(T, w)` `vs(T, w)` `headOf(ZERO, T)` `midOf(T, w)` | smoothed place of a fighter, head, middle between both: for cameras |
| `pj(x, y, z)` then `PX PY PS` | world point to picture; false when behind the camera |
| `W(T)` `Winv(w)` | film time to world time (slow motion, freezes) and back |
| `COL.z zh zd v vh vd` | colours, made from `PAINT` in `05_facts.js`; `dye('z', c)` `rgba(c, a)` `mixc(a, b, k)` |
| `ctx` `KX` | the canvas being painted, pixels per picture unit |

The picture is always 1920 x 1080 units, whatever the real resolution. Up is negative in the picture and for cameras, positive in poses.

## 6. How one frame is painted

1. `shotAt(T)` finds the shot, `direct()` turns it into a camera (hand-held movement, shake, push-in, tall window).
2. Impact frame? Then only ink on paper. Otherwise the scenery goes on the canvas `back`: road, buildings, fog, wreckage, craters, lighting.
3. The performers go on the canvas `layer`: effects behind, after-images, trails, fighters by depth, effects in front, rain, foreground.
4. `HOOK.insert`, speed lines, whip wipes, `HOOK.title`, end card.
5. The graphics card adds sky and moon, shutter blur of the scenery, focus, heat and shock waves, bloom, colours, grain, bars.
   Without WebGL a simpler chain (`Post2D`) takes over; the film still plays.

The player chooses the inner resolution between 720 and 1080 lines by the time the frames need. The export asks for exact sizes.

## 7. Talking to the running page

In the browser console, or from a tool with `openFilm()` (`tools/lib/open.mjs`):

```js
FILM.seek(33.4); FILM.pause(); FILM.draw(33.52);          // look at one moment
FILM.shots; FILM.hits; FILM.lost; FILM.resolution;         // lists, lost graphics cards, current height
```

Options in the address: `?format=tall` shows the 9:16 version in the browser. `window.FILM_OPTIONS = { tall, debug, silent }` before the script
does the same for programs; with `debug`, `FILM.run('code')` reaches the names inside the script, which is how the tools look into the film.

A small test of your own:

```js
import { openFilm } from './tools/lib/open.mjs';
const f = await openFilm({ silent: true, debug: true, size: { width: 1280, height: 720 } });
console.log(await f.page.eval(() => { FILM.draw(7.62); return FILM.run('JSON.stringify(ZERO.pos(7.62, FA))'); }), f.page.errors);
await f.close();
```

## 8. Going further

- **A third fighter:** `HOOK.extras` paints more bodies from joint lists (that is how the five copies of VOID work, `CLONES` in
  `62_moments.js`). A third one with own choreography is `new Char('NAME', {...})` plus two lines in `36_bake.js`; contacts know two bodies
  only, so aim the hits by `point`.
- **Another place:** `buildCity`, `buildGround`, `buildFG` in `40_world.js` paint the parts once when the page loads. Keep the functions,
  replace what they paint. Large pictures go into canvases, small ones into `SPR` (see `mistakes.md` 6).
- **Less detailed figures, other style:** `drawFig` in `50_figure.js` gets the joints of a frame and paints one body. Everything else stays.
- **Reusing only the engine for another short:** empty `src/film` step by step along the starter, not the 90 second film.
- **Moving the film into another page:** the built HTML has no outside dependencies. An iframe needs `allow="autoplay; fullscreen"`.
