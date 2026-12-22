# 01 - STICKMAN COMEDY

Reference: relatable 10-second stickman joke shorts (e.g. youtube.com/shorts/75m6GSYts3Q).

## Goal

A tiny relatable joke with a clean setup, an overreaction and a punchline.
Expression and timing do the work, not complex motion.

## Rules

- One joke, one character, one location.
- Setup in 2 s, escalation in 4 s, punchline at the end.
- Big facial reactions, small body movement.
- No robotic walk if the joke does not need walking.
- Caption = the spoken line.
- 9:16, 30 FPS, 10 s.

## Spec

- Engine: 2D flat renderer in TEST PROJECT (`scripts/guests_2d.gd`), driven by
  `story_guests.json` in this folder (beats, actions, emotions, captions,
  shout title, character move, prop, mess amount), using
  `TEST PROJECT/scripts/action_library.gd` and the Animation Brain rules.
- Scene file: `story_guests.json` (this folder).

## Reference analysis

Source: youtube.com/shorts/75m6GSYts3Q
("When Your Parents Say Guests Are Coming!").

Honest limit: YouTube only exposed the title, channel and thumbnail to the
agent; the video frames themselves cannot be watched here. From the
thumbnail/title the format is clear: a messy living room, a stickman in a
frantic cleaning panic, fast messy-to-tidy transformation gags.

So this is an **original recreation of that format**, not a frame-by-frame
copy: living room (sofa, cushions, wardrobe, lamp, coffee table, clothes
piles, scattered papers), announcement -> shock -> panic -> mop cleaning ->
run with laundry -> hide the mess -> doorbell freeze -> fake-calm innocent
pose. Script lines and all art are ours.

## Story (12 s)

1. "GUESTS ARE COMING!" - Mom: Guests are coming in 5 minutes!
2. "WHAT?!"
3. "The house is a MESS!"
4. "Clean! Clean! Clean!" (mop, mess shrinks)
5. "Hide everything!!" (runs with laundry)
6. "Perfect..."
7. "DING DONG!"
8. "We were just relaxing." (fake calm, sparkles)

## Status

- [x] Spec
- [x] Scene (`story_guests.json`, driven by `guests_2d.gd`)
- [x] Render (`guests_are_coming.mp4` in this folder + collage JPEG)
