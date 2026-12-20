# 08 - VISUAL COMEDY (NO WORDS)

Reference: silent stickman gag loops (Instagram / Shorts visual comedy trends).

## Goal

A funny story told with zero narration: body language, props and timing only.

## Rules

- No captions except maybe a final punctuation frame.
- Readable silhouette in every pose.
- Setup - twist - reaction, in 8-12 s.
- Exaggeration and holds are the jokes.
- Must make sense muted.

## Spec

- Engine: 2D renderer in TEST PROJECT (`scenes/guests_2d.tscn` +
  `scripts/guests_2d.gd`), driven by `story_mop.json` - no captions, no words.
- Gag: the mop-dance. He mops, runs, slips, the mess returns, he shrugs and laughs.
- Length: 12 s, 6 beats.

## Status

- [x] Spec
- [x] Scene (`story_mop.json`)
- [x] Render (`visual_comedy_mop.mp4` in this folder)

## Honest notes

- The mop is thin and hard to read at small sizes.
- The gag relies on the mess shrinking and returning; a clearer cause-effect
  (mop stuck to foot) would make it funnier.
