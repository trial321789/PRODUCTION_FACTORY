import {defineConfig} from 'vite';
import pluginModule from '@motion-canvas/vite-plugin';

// The plugin is published as CommonJS with a default export,
// so unwrap the namespace when Vite loads this config as ESM.
const motionCanvas = (pluginModule as any).default ?? pluginModule;

export default defineConfig({
  plugins: [(motionCanvas as any)()],
});
