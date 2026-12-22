import {defineConfig} from 'vite';
import pluginModule from '@motion-canvas/vite-plugin';
import fs from 'node:fs';
import path from 'node:path';

// The plugin is published as CommonJS with a default export,
// so unwrap the namespace when Vite loads this config as ESM.
const motionCanvas = (pluginModule as any).default ?? pluginModule;

// Saves every frame the headless renderer exports, so FFmpeg can encode them.
function frameCapture() {
  const framesDir = path.resolve(process.cwd(), 'render/frames');
  return {
    name: 'pf-frame-capture',
    configureServer(server: any) {
      server.middlewares.use('/capture', (req: any, res: any, next: any) => {
        if (req.method !== 'POST') return next();
        const url = new URL(req.url ?? '/', 'http://localhost');
        if (url.pathname === '/start') {
          fs.rmSync(framesDir, {recursive: true, force: true});
          fs.mkdirSync(framesDir, {recursive: true});
          res.end('ok');
          return;
        }
        if (url.pathname === '/frame') {
          const n = (url.searchParams.get('n') ?? '0').padStart(4, '0');
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            fs.writeFileSync(path.join(framesDir, `frame_${n}.png`), Buffer.concat(chunks));
            res.end('ok');
          });
          return;
        }
        res.end('ok');
      });
    },
  };
}

export default defineConfig({
  plugins: [(motionCanvas as any)(), frameCapture()],
});
