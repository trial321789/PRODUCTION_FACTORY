import {bootstrap, Renderer} from '@motion-canvas/core';
import projectConfig from '../src/project';
import {CaptureExporter} from './capture-exporter';

declare global {
  interface Window {
    __result: string;
  }
}

// The editor normally creates the project metadata. Headlessly we bootstrap it
// with in-memory meta files and then set the output we want.
const memoryMeta = {attach() {}};
const project = bootstrap(
  'motion-canvas-test',
  {} as any,
  [],
  projectConfig as any,
  memoryMeta as any,
  memoryMeta as any,
);

project.meta.shared.size.set({x: 720, y: 1280});
project.meta.shared.range.set([0, 300]);
project.meta.rendering.fps.set(30);

// Register a frame-capturing exporter on the project.
const exporterClass = {
  id: 'pf-capture',
  displayName: 'PF Capture',
  create: async () => new CaptureExporter() as any,
  meta: () => null,
};
(project.meta.rendering.exporter as any).exporters.push(exporterClass);

// Use the project's own rendering settings (size, fps, range, colour space).
const settings = project.meta.getFullRenderingSettings();
window.__result = 'running';

const renderer = new Renderer(project);
renderer
  .render({
    ...settings,
    name: 'motion-canvas-test',
    exporter: {name: 'pf-capture', options: {}},
  })
  .then(() => {
    window.__result = 'done';
  })
  .catch((error: any) => {
    window.__result = 'error: ' + (error?.message ?? error);
    console.error(error);
  });
