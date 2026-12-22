# LIFELESSNESS DIAGNOSTIC

Use on rendered frames - not on code. Symptom -> likely cause -> fix.

## Whole-character symptoms

| Symptom | Likely cause | Fix |
|---|---|---|
| Moves like a robot | Same easing everywhere, constant speed | Vary timing per action; slow-in/out; overshoot + settle |
| No personality | No intention or emotion in the poses | Write the acting beat first; pose the attitude |
| Scary/uncanny | No blink, no breath, dead eyes | Add idle layer: blink, breathing, gaze shifts |
| Looks like sliding | Feet not planted, no weight shift | Lock contacts, move hips over support foot |
| Stiff torso | Everything parented rigidly to one node | Counter-rotate hips/shoulders, overlap by 1-4 frames |
| Floating | Character rises without effort | Drop on impact, rise on push, ground the feet |
| Pops between poses | Linear interpolation or instant switches | Ease with anticipation, transition expressions over frames |
| Feels slow but not heavy | Uniform spacing across the move | Fast action, long settle; uneven spacing |
| Ends abruptly | No recovery/settle | Add follow-through and a moving hold |

## Face and eyes

- Blink missing or perfectly periodic -> randomize 2-6 s, add double blinks.
- Eyes move together with the head -> eyes should lead by 2-4 frames.
- Expression switches instantly -> cross-fade over 4-8 frames.
- Symmetric eyebrows/mouth -> break symmetry.
- Staring with no micro-moves -> add gaze drift during holds.

## Timing

- All actions same duration -> assign different timings per beat.
- No holds -> add pauses before/after the main action.
- Holds are frozen -> add a moving hold (drift, breath).
- Constant acceleration -> keyframe the spacing, not just the endpoints.

## 2D specific

- Silhouette unreadable -> exaggerate the pose, test as solid black.
- Parts move together -> separate layers, offset their keys.
- Jittery lines/scale -> snap to pixel grid, avoid scale on outlines.

## 3D specific

- Mesh intersecting at extremes -> adjust joint limits / corrective shapes.
- Camera cuts limbs -> reframe; check safe area for 9:16.
- Lighting flattens the pose -> rim light, contrast, depth of field (light).

## The one-question test

Play the preview at normal speed, then frame by frame:

> Where is the character's attention, and what is it feeling right now?

If the answer is unclear in any segment, that segment is lifeless.
