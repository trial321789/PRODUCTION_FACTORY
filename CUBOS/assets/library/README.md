# ASSETS LIBRARY

One shared asset store for every project in this repo. Projects reference
these files; they never copy them in. This keeps each project lightweight.

```
ASSETS_LIBRARY/
├── characters/
│   ├── 2d/          sprite sheets, part layers, expressions
│   └── 3d/          models, rigs, materials
├── environments/
│   ├── 2d/          backgrounds, parallax layers
│   └── 3d/          scenes, HDRIs, environment meshes
├── props/           reusable objects (book, star, hat, ...)
├── audio/
│   ├── music/
│   ├── sfx/
│   └── voice/
├── fonts/
├── textures/
└── references/
    ├── videos/      reference footage
    ├── frames/      extracted frames
    └── breakdowns/  shot and motion notes
```

## Rules

- Folder structure per asset type. One asset = one file, clear name.
- Naming: `character_fox_3d_rig_v01.glb`, `sfx_whoosh_short_01.wav`.
- Version with `_v01`, `_v02` - never overwrite an approved asset.
- No project-specific junk here. Only reusable assets.
- Small assets can be committed. Large video/audio/3D files stay local
  (or use Git LFS later) so the repo does not become heavy.
- A project that needs an asset references its path in a config or loads it
  from this library; it does not duplicate it into its own folder.
