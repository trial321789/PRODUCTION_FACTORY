import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const threeEntry = path.resolve(here, 'node_modules/three/build/three.module.js');
const threeAddons = path.resolve(here, 'node_modules/three/examples/jsm');

// Phase 0 projects import reusable builders from the repo-level
// ASSETS_LIBRARY (outside this project root). Alias three/addons to the
// local install and allow serving the workspace root so library
// modules resolve their bare 'three' imports against this install.
export default {
  resolve: {
    alias: [
      { find: /^three\/addons\/(.*)$/, replacement: threeAddons + '/$1' },
      { find: /^three$/, replacement: threeEntry }
    ]
  },
  server: {
    host: '127.0.0.1',
    port: 5175,
    fs: { allow: [path.resolve(here, '../../../..')] }
  }
};
