# Stickman Animation Skills

A Claude skill for making RicksClips3000-style high-quality 2D stickman explainer Shorts (1080×1920, 60–75 s) — clean 2D characters in a detailed 2D world, one continuous moving camera, word-by-word captions, and scene-matched SFX.

**Made for Claude.** This repository is a Claude skill: download the ZIP, install it as a Claude plugin/skill, and Claude follows the production rules in `SKILL.md` inside the ZIP.

## Demo

Watch the reference demo first: **[demo-great-wall-stickman.mp4](demo-great-wall-stickman.mp4)** (15.5 s, 1080×1920) — a Great Wall stickman Short made in this style, with word-by-word captions.

## What it does

- Turns one original story topic into a 60–75 second vertical stickman video.
- Builds the character sheet first (one hero, same head, limbs and colours in every shot), then the detailed 2D world, then a camera flight that never stops — a new composition every ~2 seconds.
- Times captions word by word (max 2 words per label) and picks SFX by scene, timed to the frame, under the voice.
- Runs QA gates on every shot: hero size, camera movement, caption size, detail level. A frame that reads as a cheap low-quality cartoon is a REJECT.

## What is inside the ZIP

One unified skill, five parts (107 files, 5.8 MB — under the 30 MB skill limit):

- **Part A — the 7 decoded videos** (RicksClips3000 style, high-quality 2D). Full breakdowns with original frame sheets: `references/breakdowns/01–07/report.md` + `assets/frame-sheets/01–07/`. Video #07 (Toonimation) sets the v3 caption, character and background standard.
- **Part B — the camera skill** from two reference videos: `references/camera/camera-recipes.md` (rig, speed gates, 14 move recipes, dolly-zoom, timing law, easing), `references/camera/camera-evidence.md`, `references/camera/camera-qa-gates.md`.
- **Part C — the Zack camera** from online + GitHub research (measured studies: 99% of shots moving on the first frame, median shot 1.4 s).
- **Part D — SFX by scene.** `references/sfx-by-scene.md`: every sound picked by its scene, timed to the frame, under the voice.
- **Part E — stickman character + scenario detail.** `references/stickman-character-scenario.md` (measured rig values, world detail standard) + `assets/stickman-frames/` (6 reference frames).

Start here after unzipping: `skills/stickman-animation-skills/SKILL.md`

## How to use (phone + Claude free version — no PC needed)

1. Download **[stickman-animation-skills.zip](stickman-animation-skills.zip)** from this repo.
2. Open Claude in your phone browser and upload the ZIP as a plugin/skill.
3. Ask Claude for a video on your topic. Claude writes the script first (100–135 words, hook → Problem → "But it gets weirder" → twist → payoff), shows it to you, then builds the shot plan, character sheet, world spec, camera keyframes, caption timings and sound plan.
4. Add your AI voice and the voice script, then continue with Claude — Claude makes everything itself with its own model. No outside app, no outside tool, no hand sketch.
5. Judge the finished frames against the reference frame sheets in the ZIP before delivery.

## Hard rules (from the skill)

- Claude makes everything itself with its own model — no outside app, no outside tool, no PC required. No hand sketch.
- Hero 35–65% of frame height in build beats, 60–70% in close-ups; under 25% in a build beat is a REJECT.
- Camera moves from frame 1, dead hold max 0.35 s, a camera move over a frozen scene is forbidden.
- Detail is law: low-detail cartoon look is a REJECT.
- Captions (v3): max 2 words per label, line height cap 5.0% of frame height, no styled word in the caption band.

## Repository contents

- `stickman-animation-skills.zip` — the complete skill (plugin + SKILL.md + references + templates + frame sheets).
- `demo-great-wall-stickman.mp4` — reference demo video (15.5 s, 1080×1920).
- `CREDITS.md` — where everything in the skill was collected from, with credit.
- `LICENSE` — MIT License.

## Credits

Built by Nobiur Bhai. Full credits are in [CREDITS.md](CREDITS.md): the seven decoded YouTube Shorts (Ricks Clips, Zack D. Films, Toonimation), the two user-supplied reference videos, three 2000+ star GitHub repos (kaomei/stickman-video-director, MIT; iart-ai/motion-skills; artemnovitckii/claude-animation-skills), and the published Zack camera measurements (ValueAnimate, ChannelRecipe, Saidox). All videos, channels and repos belong to their original creators. No video, audio file, story or character was copied — only measured values, rules and style notes were taken, and the characters and stories built with this skill are original.

## License

MIT License — see [LICENSE](LICENSE). Copyright (c) 2026 Nobiur Bhai.
