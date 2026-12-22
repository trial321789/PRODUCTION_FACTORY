# 07 - HISTORY STICKMAN

Reference: history shorts with stickman narration (e.g. youtube.com/shorts/HDYkNKZmqLI).

## Goal

Teach one historical moment in 15-30 s with simple stickman acting, a clear
timeline and one strong visual metaphor.

## Rules

- One event, three beats: before, event, after.
- Facts must be checkable. No invented numbers.
- Visual metaphor for the abstract part (time, power, money).
- Period-appropriate simple props, not detailed sets.
- Narration short enough to fit each scene.

## Spec

- Engine: 2D renderer in TEST PROJECT (`scenes/guests_2d.tscn` +
  `scripts/guests_2d.gd`), workshop room preset, driven by
  `story_printing.json` in this folder.
- Topic: the printing press (Gutenberg, around 1440).
- Length: 14 s, 7 beats.

## Story

1. "Before 1440, one book took months."
2. "Monks copied every page by hand."
3. "Then Gutenberg had an idea."
4. "Reusable letters. A press."
5. "Hundreds of books at once."
6. "Ideas spread faster than ever."
7. "That changed history."

## Status

- [x] Spec
- [x] Scene (`story_printing.json`)
- [x] Render (`history_printing.mp4` in this folder + collage JPEG)

## Honest notes

- The press prop reads as a wooden cabinet; it needs a visible screw/lever.
- Some V3.8 actions (thumbs_up, nod) are not yet mapped by the 2D renderer,
  so a few beats read as idle.
