# HUMAN REVIEW PROTOCOL

The user reviews every important animation milestone before work continues.

## Stage 1 - Plan

Present: objective, files to change, expected result, risks.
Wait for approval if the approach is a significant decision.

## Stage 2 - Implement

Only the approved feature. No unrelated changes.

## Stage 3 - Test

Run the scene. Check runtime errors, resource errors, performance, loading.

## Stage 4 - Render preview

- 3-10 seconds, 24 or 30 FPS.
- Lower resolution only if rendering time demands it.
- Complete character visible; critical frames included in ONE collage JPEG.
- Save to the project that produced it: `<project>/renders/`.

## Stage 5 - Critic review

Independent, read-only review of the actual frames using
`LIFELESSNESS_DIAGNOSTIC.md` and the `ANIMATION_BIBLE.md`.

Report format:

```
ANIMATION REVIEW
Overall: PASS / NEEDS REVISION / INSUFFICIENT VISUAL EVIDENCE
Findings:
1. Issue - time/frame - visual symptom - likely cause - suggested fix
Scores (1-5): life, body mechanics, facial acting, timing,
              secondary motion, pose readability, camera
```

A successful build is not a visual pass.

## Stage 6 - Present

Show: preview, what changed, what works, what is still broken, proposed fixes.

## Stage 7 - STOP

Wait for explicit approval: approve / correct / change direction / reject.
Silence is not approval.

## Stage 8 - Finalize

After approval: keep the approved version, record the decision, move to the
next milestone.
