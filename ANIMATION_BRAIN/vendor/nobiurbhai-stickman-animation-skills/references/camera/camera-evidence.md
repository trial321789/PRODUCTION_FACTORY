# Camera Evidence — what the two decoded reference videos measured

Source: the two reference packages the user supplied. Decode tool: rea-video 0.1.0, no VLM. The numbers below come from `breakdown.json` and `report.md` in those packages. Production-type labels from the tool (live action / AI / code render) are **not trusted** — no VLM ran, confidence was 0.648 and 0.844 on pixel statistics only — so this file uses only the measured camera facts: durations, shot counts, shot times, camera labels, framing, transitions, and change-keyframe times.

## 69L18XqgIqc

- Duration: 70.7 s, 608×1080, 30 fps, 9:16.
- Decode found: **1 shot / 1 scene / 1 camera setup**. Confidence 0.648.
- Shot 1: 0:00.0–70.7 s. Camera: **handheld shake**. Typical move: **push-in**.
- Framing: medium close-up 100% (shot size is an estimate — the subject is the in-focus region, no face).
- Rhythm: 0.0 cuts per minute, 70.7 s average shot; 0 jump cuts, 0 punch-ins within the same setup.
- Motion beats within the shot: 5.53 s.
- Change keyframes inside the single take (tool-detected visual changes): 2.533, 7.267, 24.733, 33.667, 45.633, 47.533, 58.433, 60.867, 62.533, 65.400, 70.667 s. Intervals between them: 4.73, 17.47, 8.93, 11.97, 1.90, 10.90, 2.43, 1.67, 2.87, 5.27 s (mean 6.81 s, min 1.67 s, max 17.47 s).
- Transitions: start only (no labelled transition inside the video).
- Frame sheets: `assets/frame-sheets/69L18XqgIqc/tiles_1.jpg` through `tiles_9.jpg`, plus `storyboard.jpg`.

## e_6l6FkDKLQ

- Duration: 69.5 s, 608×1080, 30 fps, 9:16.
- Decode found: **2 shots / 1 scene / 2 camera setups**. Confidence 0.844.
- Shot 1: 0:00.0–62.833 s. Camera: **handheld shake**.
- Shot 2: 62.833–69.5 s (6.667 s). Camera: **smooth move**, pull-out. Transition into it: **whip pan ×1**, 0.467 s, direction left, at 62.367–62.833 s.
- Camera overall: handheld 90%, moving camera 10%; typical move: **push-in**.
- Framing: medium close-up 100% (estimate — in-focus region, no face).
- Rhythm: 0.9 cuts per minute, 34.75 s average shot; 0 jump cuts, 0 punch-ins within the same setup.
- Change keyframes, shot 1: 5.133, 9.300, 12.300, 17.933, 27.367, 32.533, 37.000, 45.767, 52.400, 54.833, 62.800 s. Intervals: 4.17, 3.00, 5.63, 9.43, 5.17, 4.47, 8.77, 6.63, 2.43, 7.97 s (mean 5.77 s, min 2.43 s, max 9.43 s).
- Change keyframes, shot 2: 63.333, 63.833, 64.333, 64.833, 65.333, 65.833, 66.333, 67.100, 67.333, 67.633, 69.467 s. Intervals: 0.50, 0.50, 0.50, 0.50, 0.50, 0.50, 0.77, 0.23, 0.30, 1.83 s (mean 0.61 s, min 0.23 s, max 1.83 s).
- Frame sheets: `assets/frame-sheets/e_6l6FkDKLQ/tiles_1.jpg` through `tiles_9.jpg`, plus `storyboard.jpg`.

## What these two decodes prove (camera only)

1. **A whole 70-second video can be one take.** Both videos are 1–2 detector shots. The camera never sits still inside the take — it re-composes at change keyframes for the entire duration. A long take is not a still image; it is a continuous camera flight with new compositions inside it.
2. **The typical move is a push-in.** Both decodes list push-in as the typical move. The pull-out appears once, as the final shot of the second video — a payoff move, not a default.
3. **The whip pan is the only labelled transition.** One whip (0.467 s, left) joins the two shots of the second video. Everything else is a hard cut or no cut at all.
4. **The recipes are stricter than the raw decodes.** Measured change-keyframe intervals in these two videos run 1.67–17.47 s (first video) and 0.23–9.43 s (second video). The recipe rule — a meaningful visual change every 1.5–2.5 s, a shot every 2–4 s, a dead hold of at most 0.35 s — is a production target from the reference camera files, not a measurement of these two videos. Follow the recipes; use the decodes as proof that long takes work when the camera keeps moving.

## How to read the frame sheets

- Read the sheets in order before writing the beat table.
- For each beat, extract only camera grammar: stage geometry, camera distance, hero size, empty-space ratio, contact point, and the moment a new part becomes readable.
- Translate that grammar into an original topic and an original stage. Never copy the reference topic, script lines, or exact shot order.
- Keep one hero subject per beat. If a frame sheet shows many labels, copy the timing discipline, not the clutter: show the spoken part, name it after proof, then clear space for the next problem.
- If a raw report inference conflicts with what is visible in a frame sheet, trust the frame sheet.
