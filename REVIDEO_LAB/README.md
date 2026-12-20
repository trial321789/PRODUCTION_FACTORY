# REVIDEO LAB

A minimal Revideo (TypeScript + Vite + Chrome + FFmpeg) test, built to answer:
does this stack run on this PC?

## Setup

```powershell
npm.cmd install
npm.cmd install @revideo/vite-plugin @revideo/ui --no-audit --no-fund
node render.mjs
```

- `npm.ps1` is blocked by the execution policy on this PC; use `npm.cmd`.
- Revideo drives the installed Chrome via `puppeteer.executablePath`
  (`C:/Program Files/Google/Chrome/Application/chrome.exe`).
- Output goes to `output/renders/revideo-test.mp4`.
- npm blocks Puppeteer's browser download, so the system Chrome is used.

## Files

- `src/project.tsx` - project + 720x1280 settings.
- `src/scenes/stickman.tsx` - stickman walk + surprise + camera zoom.
- `vite.config.ts` - Revideo vite plugin.
- `render.mjs` - headless render call.

## Verdict

It runs: 720x1280, 30 FPS, MP4 with an audio stream. The animation quality is
limited by the scene code we write, not by the renderer.
