# Content Factory

Main factory application for animated content production.

```
content-factory/
├── dashboard/            web UI to preview and render videos
├── controller/           batch scripts (reads a week plan)
├── engines/
│   ├── video-engine/     canvas renderer, timeline, exporter, templates
│   └── hybrid-core/      Three.js + PixiJS + GSAP hybrid film pipeline
├── projects/             plans + generated specs
├── docs/                 workflow notes
├── SYSTEM/               shared patch / backup / logs tooling
├── PATCHES/              patch history
├── package.json
└── .env.example
```

## Engines

### video-engine (canvas)

Lightweight, template-driven motion-graphics video maker (HTML/CSS/JS + Canvas)
used by the dashboard for 9:16 kinetic caption videos.

### hybrid-core (Three.js + PixiJS + GSAP)

Config-driven pipeline for vertical animated story videos. Layered output:
2D (PixiJS particles, typography, grading), 2.5D (parallax paper layers),
3D (Three.js characters, props, environment). See
`engines/hybrid-core/PIPELINE.md`.

## Quick start

```powershell
# dashboard preview
python -m http.server 8080        # from this folder, then open /dashboard/

# hybrid-core
cd engines/hybrid-core
npm install
npm run dev
```

## Week plan workflow

1. Edit `projects/plans/week-plan.csv`.
2. Run `npm run plan:specs` (or `plan:today`) to generate specs.
3. Preview and export from the dashboard.
4. Rendered files go to the output folder; convert with FFmpeg.

See `docs/WORKFLOW.md` for details. `.env` holds local settings (never commit it).
