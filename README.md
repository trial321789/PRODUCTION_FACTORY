# PRODUCTION FACTORY

One repository for all animation / content production projects.

Three major folders:

```
PRODUCTION_FACTORY/
├── content-factory/      # auto video maker + hybrid film pipeline (browser)
├── 2d-vector-engine/     # procedural 2D cartoon reel engine (browser)
└── godot/                # Godot 4.8 projects
    ├── 2d/               # reserved - project is on the office PC
    └── 3d/               # CARTOON FACTORY, FOX, STICK MAN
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
cd content-factory/engines/hybrid-core
npm install
npm run dev
```

## 2. 2d-vector-engine

Procedural cartoon story production in the browser (Canvas 2D, 9:16 reels,
Character Builder, WebM export). No build step.

```powershell
cd 2d-vector-engine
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

## Repo notes

- Renders are kept inside each project folder (`<project>/renders/`), not in a separate top-level folder. They are gitignored.
- `.env` is local only (see `content-factory/.env.example`).
- `node_modules`, `.godot` caches, outputs, backups and rendered media are gitignored.
- English Learning and Daily Tracker are separate projects, not part of this repo.
