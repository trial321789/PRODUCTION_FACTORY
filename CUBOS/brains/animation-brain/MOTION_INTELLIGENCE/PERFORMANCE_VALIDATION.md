# PERFORMANCE VALIDATION

A performance is validated on frames, with numbers, before it is called done.

## Gate

1. Headless self-tests pass (`tools/test_all.ps1`).
2. Project dependencies check (`tools/validate_project.ps1`).
3. Preview render: 3-10 s, 720x1280, 30 FPS, full character.
4. One contact-sheet collage JPEG in the project's `renders/`.
5. Critic review with the scorecard - from the frames, not the code.
6. User approval.

## Scorecard

Use `PERFORMANCE_SYSTEM/QUALITY_SCORECARD.md` (8 criteria, 1-5).
Pass: average >= 3.5 and no criterion below 2.

## Report

```
ANIMATION REVIEW
Overall: PASS / NEEDS REVISION / INSUFFICIENT VISUAL EVIDENCE
Findings:
1. Issue - time/frame - symptom - cause - fix
Scores: life 4, mechanics 3, face 3, timing 4, secondary 3, poses 4, camera 4, emotion 4
Decision: approve / correct / reject
```

A successful build is not a visual pass. No score without frame evidence.
