# PRODUCTION WORKFLOW

The repeatable path from idea to final MP4. Human review is mandatory.

```
1. Topic or script            (user)
2. Validate script            compile_script.gd  -> errors stop here
3. Generate scene plan        compile_script.gd  -> directed JSON
4. User reviews scene plan    (approval gate)
5. User approves              -Approve
6. Create animation           Godot render
7. Render preview             AVI -> MP4 + collage
8. User reviews video         (approval gate)
9. Fix approved defects       one focused change, re-render
10. Final MP4 export          audio mix + SRT + mux
```

## Tools

| Step | Command |
|---|---|
| Compile / validate | `godot --headless -s res://tools/compile_script.gd -- --input <script> --output <scenes>` |
| Render | `godot --write-movie <avi> --fixed-fps 30 --quit-after <frames> -- --scene <scenes>` |
| Audio + subtitles | `tools\make_audio.ps1` |
| Orchestrator | `tools\produce.ps1 -Stage plan` then `-Stage all -Approve` |

## Rules

- No final render without approval of the preview.
- One defect fix per iteration.
- Every render produces exactly one collage JPEG.
- Renders stay in the project's `renders/` folder.
- Report real defects; never claim a pass without visual evidence.
