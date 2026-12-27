# Stickman Action Film

**A skill for Claude Code that makes cinematic stickman fights**: drawn live in the browser, with real recorded sound and an orchestral score,
and exported as video for YouTube, Instagram, TikTok and Shorts.

![Stills from THE LAST LIMIT](docs/film.jpg)

It contains the complete project of **THE LAST LIMIT**, a 90 second film without a single image or video file in it: ZERO, electric blue, against VOID,
crimson, in a ruined city under a red moon. You can make exactly this film again, change it, or start your own from a 12 second fight. Everything that went wrong
while it was made is written down, so that you (and Claude) do not have to find out again.

## Install

**With Git** (recommended, works everywhere):

```
git clone https://github.com/fuzailakhteransari/stickman-action-film ~/.claude/skills/stickman-action-film
```

On Windows PowerShell:

```powershell
git clone https://github.com/fuzailakhteransari/stickman-action-film "$HOME\.claude\skills\stickman-action-film"
```

**As a plugin**, inside Claude Code:

```
/plugin marketplace add fuzailakhteransari/stickman-action-film
/plugin install stickman-action-film@stickman-action-film
```

The download is about 40 MB because the recordings are included. If a slow connection stops the plugin command after two minutes, use the first way.

**You also need:** [Node.js](https://nodejs.org) 22 or newer, Chrome or Edge, and [FFmpeg](https://ffmpeg.org/download.html) for video files. No npm
packages, no API keys, no paid services.

## Use it

Start Claude Code in an empty folder and say what you want:

> Make THE LAST LIMIT for me, as a video for YouTube and for Instagram.

> Make a 12 second fight in the rain: a small green one against an orange giant. He swings twice and misses, one single kick ends it.

> Take the film, make ZERO green, call him KAI, use my song (file attached) quietly under the sound effects.

> My stick figure animation feels stiff and the punches have no impact. Here is the code. What is wrong?

The second one, made from the starter with nothing but the guides in this repository:

![TOO SLOW, a new film made from the starter](docs/example.jpg)

You can also call the skill by name: `/stickman-action-film`.

## Use it without Claude

```
node scripts/new-film.mjs my-film                 the whole film as your own project, or
node scripts/new-film.mjs my-film --starter       the 12 second starter fight
cd my-film
node tools/render.mjs tall --phone                video for Instagram, TikTok, Shorts (+ a copy under 30 MB)
node tools/render.mjs wide                        video for YouTube, 2560 x 1440
```

`out/the-last-limit.html` opens with a double click: play, pause, scrub, quarter speed, separate volume for music, effects and ambience.
The guides in [`references/`](references) explain every step for people too.

## What is inside

| Part | What it does |
| --- | --- |
| **Figures** | articulated 3D skeleton with weight, wind-up, follow-through, recoil; 241 poses; contacts that really touch |
| **Camera** | 105 shots, lenses, orbit, whip pans, impact frames, focus, motion blur of the scenery only |
| **World** | ruined city that takes damage: cracks, craters, walls to break, rain, dust, lightning |
| **Picture** | WebGL grade with bloom, heat, shock waves, grain; simpler fallback without WebGL |
| **Sound** | 265 effects out of 219 real recordings, 76 blows in 75 different recipes, mixer with reverbs and limiter |
| **Music** | original score in five parts that follows the scenes, silences included; tools to use your own |
| **9:16** | framed again for the tall picture, not cropped |
| **Export** | every frame at exactly 1/60 s through FFmpeg, no screen recording |
| **Checks** | typing errors with file and line, blows that miss, sliding feet, repeated sounds, missing licences, loudness, flashes per second, real-time speed |
| **Guides** | animation, camera, effects, sound, music, sources, export, testing, engine, and the list of mistakes |

![The starter fight](docs/starter.jpg)

The pose library: [`docs/poses.png`](docs/poses.png)

## Good to know

- The film contains **flashing lights**. It stays within the limit of three flashes per second; `tools/flash.mjs` measures your own version.
- It runs with 60 frames per second on a 2017 PC with Intel HD 630 graphics. Rendering the videos takes longer than watching them.
- Tested on Windows 10 with Chrome and Edge. The tools are written for macOS and Linux as well, but have not been run there yet. Reports are welcome.
- Claude cannot hear, and sees stills only. Watch your film once at full speed with sound before you post it.

## Licences and credit

- Code, guides, animation and score: [MIT](LICENSE).
- The recordings in `film/assets/audio` keep the licences of their sources. All sound effects are CC0. The choir in the score comes from
  VocalSet, CC BY 4.0. Every file with title, creator and address: [`film/LICENSES.txt`](film/LICENSES.txt).

**If you post a film that uses the score, add this to the description:**

```
Choir voices: VocalSet by Julia Wilkins, Prem Seetharaman, Alison Wahl and Bryan Pardo,
https://doi.org/10.5281/zenodo.1193957, CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/),
re-pitched, layered and mixed.
```

Made with [Claude Code](https://claude.com/claude-code).
