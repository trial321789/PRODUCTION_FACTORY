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

## Keypose version - "The Banana Peel" (V1 rig)

The fully rigged version: a bone hierarchy posed frame by frame
(`TEST PROJECT/scripts/keypose_2d.gd`, scene `keypose_2d.tscn`).

Story (14 s, silent):
1. Eats a banana.
2. Tosses the peel.
3. Walks, slips - catches himself.
4. Relief.
5. Steps again, slips on the same peel, falls.
6. Dizzy on the floor, peel lands on his head.
7. Holds the peel, shrugs.

Render: `TEST PROJECT/renders/08_visual_comedy/banana-slip-14s.mp4`
(+ one collage JPEG in the same folder).

## Honest notes

- The mop is thin and hard to read at small sizes.
- The gag relies on the mess shrinking and returning; a clearer cause-effect
  (mop stuck to foot) would make it funnier.
- In the keypose version the "lying" pose reads more like a deep crouch, and
  the banana is a small blob at the mouth. Both are fixable in the pose data.
