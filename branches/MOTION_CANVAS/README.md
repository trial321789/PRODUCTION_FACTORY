# MOTION CANVAS ENGINE

A Motion Canvas test project for the Production Factory.

## What works

- 10 s test scene: titles, hero dot pop, sequenced dots, caption, spin, fade.
- Editor preview and headless MP4 render.

## Commands

```powershell
npm install

# preview in the Motion Canvas editor
npm run serve            # then open http://127.0.0.1:5173/

# headless render -> output/motion-canvas-test.mp4
# (the dev server must already be running on port 5173)
npm run render
```

## How the headless render works

- `render/harness.ts` bootstraps the project metadata, registers a capture
  exporter and drives the Motion Canvas `Renderer`.
- `render/capture-exporter.ts` posts every rendered frame to the dev server.
- The `frameCapture` Vite middleware writes frames to `render/frames/`.
- `render/render.mjs` opens the harness in headless Edge (Playwright),
  waits for the render to finish, then encodes the frames with FFmpeg.

No browser download is needed - it drives the installed Microsoft Edge.
