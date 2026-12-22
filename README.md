# PRODUCTION FACTORY

One repository for all animation / content production projects.

Three major projects plus two shared folders:

```
PRODUCTION_FACTORY/
├── CUBOS/                # MAIN sacred timeline (canon storyline, see CUBOS/README.md)
│   ├── cube_minis/       # Ep.00 pilot (5s cube-mini scene)
│   ├── format-copy/      # reference-format experiment (+ ours-version/)
│   ├── shared/           # canonical rigs/systems (characters, city, cat, timeline)
│   ├── assets/           # CC0 GLB kit + shared asset library
│   └── brains/           # animation-brain + pixel-brain
└── branches/             # experiments & older stories (little-city film, THREE_LAB,
                          # ANT_STORY, godot, LABS, content-factory, 2d-vector-engine, ...)
```

## 1. content-factory

The main factory application. Two engines share one app shell, dashboard and
SYSTEM patch/backup tooling:

- `engines/video-engine/` - canvas renderer, timeline, exporter, templates
  (kinetic caption videos driven by a week plan)
- `engines/hybrid-core/` - Three.js + PixiJS + GSAP hybrid film pipeline
  (2D + 2.5D + 3D layers, Vite build)

```powershell
# dashboard (static web UI)
python -m http.server 8080        # open http://localhost:8080/dashboard/

# hybrid-core
cd branches/content-factory/engines/hybrid-core
npm install
npm run dev
```

## 2. 2d-vector-engine

Procedural cartoon story production in the browser (Canvas 2D, 9:16 reels,
Character Builder, WebM export). No build step.

```powershell
cd branches/2d-vector-engine
python -m http.server 8080
```

## 3. godot

Godot 4.8 (GL Compatibility) projects.

| Folder | Project |
|---|---|
| `godot/2d/` | reserved - coming from the office PC |
| `godot/3d/CARTOON FACTORY` | CARTOON FACTORY |
| `godot/3d/FOX` | THE LITTLE STAR |
| `godot/3d/STICK MAN/TEST PROJECT` | STICK MAN TEST |

Open each project folder directly in Godot.

## CUBOS/brains/animation-brain

The shared backbone for every animation, in Godot and in the browser engines:

- `ANIMATION_BIBLE.md` - the principles that make motion feel alive
- `ACTION_SPEC_TEMPLATE.md` - fill before animating any action
- `LIFELESSNESS_DIAGNOSTIC.md` - robotic-motion symptom -> fix checklist
- `REVIEW_PROTOCOL.md` - preview -> critic -> user approval
- `REFERENCE_ANALYSIS_TEMPLATE.md` - study references without copying defects
- `ROLES.md` - director, motion engineer, visual artist, cinematographer, critic

## CUBOS/assets/library

One shared asset store (characters, environments, props, audio, fonts,
textures, references) used by all projects. Projects reference it instead of
copying files in, so they stay lightweight.

## Repo notes

- Tracked renders were removed in the 2026-12-22 CUBOS restructure: git keeps sources + brains only; renders are regenerable (`?frame=N` capture) and stay local.
- `.env` is local only (see `content-factory/.env.example`).
- `node_modules`, `.godot` caches, outputs, backups and rendered media are gitignored.
- English Learning and Daily Tracker are separate projects, not part of this repo.
