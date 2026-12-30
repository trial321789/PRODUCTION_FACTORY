# ANIMATION BIBLE

Shared animation intelligence for 2D and 3D. The same principles apply to
Godot, Canvas and Three.js; only the implementation changes.

## 0. The only test that matters

Does the character look like it is **thinking, feeling and choosing** - or like
a puppet executing coordinates? If you cannot read the emotion with the sound
off, it is not finished.

## 1. Every action is acting

Before a single keyframe, answer:

- What does the character **want**?
- What did it **notice**?
- What is it **feeling**?
- What is it **about to do about it**?
- Where should the viewer **look**?

Motion without intention is the root cause of lifeless animation.

## 2. The six-beat action model

```
INTENTION -> ANTICIPATION -> ACTION -> FOLLOW-THROUGH -> RECOVERY -> REACTION
```

- **Anticipation**: the body prepares, opposite to the main action.
- **Action**: the main movement.
- **Follow-through**: loose parts keep moving.
- **Recovery**: the body regains balance.
- **Reaction**: the emotional response after the action.

Tiny actions can skip beats. They can never skip intention.

## 3. Timing and spacing - the heart of life

- **Timing** = how long something takes. **Spacing** = where the in-betweens sit.
- Use slow-in / slow-out, uneven spacing, holds and **moving holds**.
- Arrive fast, settle slow. Depart slow, accelerate.
- Add overshoot, then settle back.
- Never use one easing curve for everything. `smoothstep` on every value is
  the classic robotic signature.

In Godot: keyframe curves in `AnimationPlayer`, `Tween` with distinct
transitions, or custom easing functions. `ease()` is a starting point, not a
default. Linear is for machines, not for characters.

## 4. Weight and balance

- The center of gravity shifts before a step, push or turn.
- Feet stay planted; no sliding or floating.
- Hips lead, shoulders counter-rotate, head stabilizes.
- Lean into a push, drop on impact, rise on effort.

If a walk looks like gliding, the problem is usually contact + weight, not speed.

## 5. Arcs and overlapping action

- Limbs travel on arcs, not straight lines.
- Body parts move in a **sequence**, not together:
  `eyes -> head -> neck -> torso -> arms -> accessories`.
- Offset keyframes by 1-4 frames per part to create overlap.
- Nothing in a body stops instantly except on impact.

## 6. Secondary motion

- Hair, hat, tail, cloth, antennae, ears: delayed, damped, overshooting.
- Drive it with a spring/damper or delayed copy of the primary motion.
- It must support the main action, never distract from it.

## 7. Facial acting and the eyes

- The **eyes lead** the reaction; eyebrows anticipate; the mouth reacts after
  the body.
- Use asymmetry - both eyebrows at once looks artificial.
- Transition expressions over several frames; never pop between strings.
- Add micro-holds: the face settles, then reacts again.

## 8. The always-alive layer (idle)

Even when "doing nothing", a character:

- breathes (chest/shoulders, 2-4 s cycle),
- blinks (random every 2-6 s, with occasional double blinks),
- shifts weight,
- makes small head and gaze movements,
- adjusts its pose with a **moving hold**.

If the idle is a frozen frame, the character is dead before the action starts.

## 9. Holds are not still

During a hold, keep a tiny drift, breath or eye move. A completely still frame
reads as a bug.

## 10. Exaggeration and appeal

- Push the key poses; make the silhouette readable at a glance.
- Avoid perfect symmetry.
- Exaggerate timing as much as pose: fast snap, long settle.
- Appeal = simple shapes, clear attitude, asymmetry.

## 11. Staging and camera

- One primary idea per shot.
- Compose for 9:16 vertical: subject centered, headroom controlled,
  foreground/background separation.
- Camera moves need a storytelling reason. A slow push is not automatically
  cinematic.

## 12. 2D specifics

- Build characters from separate parts/layers so they can move independently.
- Design key poses first, then spacing charts.
- Use silhouette tests: fill the character black - can you read the pose?
- Frame-by-frame for organic motion; bones/parts for cutout motion.

## 13. 3D specifics

- Respect the rig hierarchy and joint limits.
- Root motion for travel; keep feet locked to the ground.
- Add facial controls and eye targets early.
- Use procedural motion for secondary parts and springs, not for acting.
- Check mesh deformation and intersections at extreme poses.
- Three.js girl/big-head rig implementation: see `THREEJS_GIRL_ANIMATION.md`
  (same folder) — mandatory before animating Three.js characters.

## 14. Reference policy

Separate three things in every note:

1. **Observed** - what is actually visible in the footage.
2. **Interpretation** - what you think it means.
3. **Improvement** - what you will do better.

Copy the intent and the visual language; never copy stiffness or errors.

## 15. The 60-second final check

Watch the render with no sound, then ask:

- Can I read the emotion without explanation?
- Does anything move at constant speed?
- Do the feet slide or float?
- Does the torso stay rigid the whole time?
- Do the eyes or face react before the body?
- Is there any overlap or secondary motion?
- Does it settle, or does it stop abruptly?
- Would I watch it twice?

Any "no" goes back to the diagnostic checklist.
