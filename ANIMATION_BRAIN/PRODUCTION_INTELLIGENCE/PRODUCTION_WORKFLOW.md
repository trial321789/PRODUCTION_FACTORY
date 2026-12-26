# PRODUCTION WORKFLOW

The repeatable path from idea to final MP4. Human review is mandatory.

```
1. Topic or script            (user)
2. Measure narration         measure_narration.ps1 -> timing JSON (SAPI)
3. Validate script            compile_script.gd  -> errors stop here
4. Generate scene plan        compile_script.gd  -> directed JSON (adaptive pacing)
5. User reviews scene plan    (approval gate)
6. User approves              -Approve
7. Create animation           Godot render
8. Render preview             AVI -> MP4 + collage
9. User reviews video         (approval gate)
10. Fix approved defects      one focused change, re-render
11. Final MP4 export          audio mix + SRT + mux
```

## Tools

| Step | Command |
|---|---|
| Narration timing | `tools\measure_narration.ps1 -ScriptFile <script> -OutFile <timing.json>` |
| Compile / validate | `godot --headless -s res://tools/compile_script.gd -- --input <script> --output <scenes> [--timing <timing.json>]` |
| Render | `godot --write-movie <avi> --fixed-fps 30 --quit-after <frames> -- --scene <scenes>` |
| Audio + subtitles | `tools\make_audio.ps1` |
| Orchestrator | `tools\produce.ps1 -Stage plan` then `-Stage all -Approve` |

## Rules

- No final render without approval of the preview.
- One defect fix per iteration.
- Every render produces exactly one collage JPEG.
- Renders stay in the project's `renders/` folder.
- Report real defects; never claim a pass without visual evidence.
