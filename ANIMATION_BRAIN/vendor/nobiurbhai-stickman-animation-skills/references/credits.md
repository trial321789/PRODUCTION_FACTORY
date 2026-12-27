# Credits — where everything in this skill was collected from

This skill was built by nobiurbhai. Nothing in it was invented as a
source: every part below names where it was collected from. All videos,
channels and repos below belong to their original creators. No video,
audio file, story or character was copied — only measured values, rules
and style notes were taken, and the characters and stories built with
this skill are original.

## 1. Decoded YouTube Shorts (our own decode, rea-video)

Seven Shorts were downloaded and decomposed with rea-video
(github.com/rea-video, version 0.1.0, no VLM, no paid API). Full
breakdowns with original frame sheets are in
`references/breakdowns/01-07/` and `assets/frame-sheets/01-07/`.

| # | Video ID | Channel / style | What it gave this skill |
|---|---|---|---|
| 01 | i4hYq1oSXTg | Ricks Clips (@RicksClips3000) | Full breakdown, 19 shots, caption + camera values |
| 02 | TRUkQ1wbV2E | Ricks Clips (@RicksClips3000) | Full breakdown, camera + SFX candidates |
| 03 | QlDPMzGmYac | Ricks Clips (@RicksClips3000) | Full breakdown, caption + camera values |
| 04 | OrfQ9ytZTOM | Zack D. Films style | Full breakdown, camera values |
| 05 | OzOoA-_VlWg | Zack D. Films style | Full breakdown, camera values |
| 06 | tzb4kA8pWck | Zack D. Films style | Full breakdown, camera values |
| 07 | 0umFEGJdJbk | Toonimation — "Why This Wall Survives Every Earthquake" | v3 caption, character and background standard: max 2 words per label, caption cap 5.0%, egg-shaped head, painterly soft-shaded 2D world |

Credit: Ricks Clips, Zack D. Films and Toonimation for the original
videos. The channel research on @RicksClips3000 (joined 26 August
2025, about 223K subscribers read 1 December 2026) is in
`references/2d-style/ricks-research.md`.

## 2. Camera skill from two reference videos (user-supplied)

The camera rules in Part B come from two videos decoded from the
reference files the user supplied: `69L18XqgIqc` (70.7 s, 1 shot) and
`e_6l6FkDKLQ` (69.5 s, 2 shots). Tiles and storyboards are in
`assets/frame-sheets/69L18XqgIqc/` and `assets/frame-sheets/e_6l6FkDKLQ/`.
Credit: the creators of those two reference videos.

## 3. GitHub repos (2000+ stars only, verified 2026-12-09)

Star counts were read from the GitHub API on 2026-12-09. Only repos
with 2000+ stars were used. Low-star repos were checked and honestly
excluded — see `references/repo-sources.md` for the full excluded list.

| Repo | Stars | License | What was taken |
|---|---|---|---|
| kaomei/stickman-video-director | 10,743 | MIT | Camera continuity rules; character/scenario direction and quality gates; audio-library moods and SFX categories; 6 reference frames in `assets/stickman-frames/` |
| iart-ai/motion-skills | 2,823 | (see repo) | Easing curves and timing; three motion layers; character sheet method, anchor points, poses that read |
| artemnovitckii/claude-animation-skills | 2,302 | (see repo) | `zach-d-films` camera values from its shot list; `stick-figure` rig measurements (head, eyes, brows, mouth, hats, poses, IK), faces, world drawing values |

Credit: kaomei, iart-ai and artemnovitckii for their open-source work.
No rendering route, engine or tooling was taken from any repo — Claude
makes everything itself with its own model.

## 4. Online measured studies (Zack camera)

| Source | What was measured |
|---|---|
| ValueAnimate, 119 Zack Shorts measured | Script length, pace, "But" timing, hard cuts, new-view gap, music level |
| ChannelRecipe, 2,046 shots from 104 Zack Shorts | 99% moving on first frame, median shot 1.4 s, 61% push/pull at 1.8x |
| Saidox, style notes from watching his Shorts | Always moving, never shaking; one smooth move per shot; transitions on a word |
| Our own earlier decode, 13 Zack Shorts | Camera phases, fast moves, holds, arrival frames, join-hiding, focus |

Credit: ValueAnimate, ChannelRecipe and Saidox for their published
measurements. No Zack D. Films-named repo with 2000+ stars was found —
the best found had 137 stars and was excluded.

## 5. What was NOT taken

- No story, script or character from any repo or video.
- No audio files were copied. SFX and music are chosen by the tables
  in `references/sfx-by-scene.md`.
- No tool, app or engine from any source. No three-dimensional rendering anywhere in this skill.
