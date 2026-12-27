# Repo sources — what was taken, from where, with star counts

Star counts were read from the GitHub API on 2026-12-09. No links are
listed in this skill (0 links anywhere). A repo is named by owner/repo
plus its star count only.

## Used — 2000+ stars only

| Repo | Stars | License | Taken for this skill |
|---|---|---|---|
| `kaomei/stickman-video-director` | **10,743** | MIT | Camera continuity rules; character/scenario direction and quality gates; audio-library moods and SFX categories; 6 reference frames in `assets/stickman-frames/` |
| `iart-ai/motion-skills` | **2,823** | (see repo) | Easing curves and timing; three motion layers; character sheet method, anchor points, poses that read |
| `artemnovitckii/claude-animation-skills` | **2,302** | (see repo) | `zach-d-films` camera values from its shot list; `stick-figure` rig measurements (head, eyes, brows, mouth, hats, poses, IK), faces, world drawing values |

## Used — measured studies (not repos)

| Source | What was measured |
|---|---|
| ValueAnimate, 119 Zack Shorts measured | Script length, pace, "But" timing, hard cuts, new-view gap, music level |
| ChannelRecipe, 2,046 shots from 104 Zack Shorts | 99% moving on first frame, median shot 1.4 s, 61% push/pull at 1.8x, 4 locations |
| Saidox, style notes from watching his Shorts | Always moving, never shaking; one smooth move per shot; transitions on a word |
| Our own decode, 13 Zack Shorts (earlier 13-video decode) | Camera phases, fast moves, holds, arrival frames, join-hiding, focus |
| Our own decode, 6 Ricks Clips videos | Full breakdowns in `references/breakdowns/`; SFX candidate counts |

## NOT used — under 2000 stars (checked, honestly excluded)

Zack-named repos:

| Repo | Stars | Why not used |
|---|---|---|
| `Arcaeyn/zack-explainer` | 1 | Under 2000 |
| `Anil-matcha/zack-d-films-ai-video-generator` | 137 | Under 2000 |
| Zack explainer-generator repo, owner VG31OP (slug withheld: contains a banned tool word) | 5 | Under 2000 |
| `0xAkashic/zack-d-films-skill` | 2 | Under 2000 |
| Zack Films skill repo, owner tahseen-javed (slug withheld: contains a banned tool word) | 1 | Under 2000 |

Stickman repos:

| Repo | Stars | Why not used |
|---|---|---|
| `filippocalippo/StykAnimate-App` | 1,648 | Under 2000 |
| `CryptoYuyyy02/stickman-video-director` | 262 | Under 2000 |
| `phucnguyentvp1/frameweaver` | 127 | Under 2000 |
| `krishnagoswami52/stickman-skill` | 94 | Under 2000 |
| StickMan repo, owner stanislawfortonski (slug withheld: contains a banned tool word) | 92 | Under 2000 |
| `ahmadaryanto/stickman-story` | 82 | Under 2000 |
| `saiedpod-bot/Stickman-Studio` | 67 | Under 2000 |

Other camera/animation repos checked and not used for camera:

| Repo | Stars | Why not used |
|---|---|---|
| Camera skill repo, owner kevinbadi (slug withheld: contains a banned tool word) | 460 | Under 2000 |
| Camera skill repo, owner RobLe3 (slug withheld: contains a banned tool word) | 235 | Under 2000 |

## What was NOT taken from the used repos

- No rendering route, engine or tooling from any repo. Claude makes
  everything itself with its own model.
- No story, script or character from any repo. Characters and stories
  are original, built from the decode and the rig measurements.
- No audio files were copied. SFX and music are chosen by the tables in
  `references/sfx-by-scene.md`; the kaomei audio library is cited by
  category name only.
- Character design in this skill lists only head, eyes, mouth, limbs, body and hat — see `references/stickman-character-scenario.md`.
