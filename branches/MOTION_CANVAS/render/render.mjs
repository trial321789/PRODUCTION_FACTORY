// Headless render driver:
//  1. open the capture harness in headless Edge (Playwright drives it)
//  2. wait for the Motion Canvas Renderer to finish writing every frame
//  3. encode the PNG sequence with FFmpeg
import {chromium} from 'playwright-core';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const edge = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(candidate => fs.existsSync(candidate));
if (!edge) throw new Error('Microsoft Edge not found');

const url = process.env.MC_URL ?? 'http://127.0.0.1:5173/render.html';
const browser = await chromium.launch({executablePath: edge, headless: true});
const page = await browser.newPage();
page.on('console', message => console.log('[page]', message.text()));
page.on('pageerror', error => console.error('[page error]', error.message));

await page.goto(url);
await page.waitForFunction(() => window.__result && window.__result !== 'running', null, {timeout: 600000});
const result = await page.evaluate(() => window.__result);
await browser.close();

if (result !== 'done') {
  console.error('Render failed:', result);
  process.exit(1);
}

const frames = path.resolve('render/frames');
const count = fs.readdirSync(frames).filter(file => file.endsWith('.png')).length;
if (count === 0) throw new Error('No frames were captured');

const out = path.resolve('output/motion-canvas-test.mp4');
fs.mkdirSync(path.dirname(out), {recursive: true});
const encode = spawnSync('ffmpeg', [
  '-y', '-framerate', '30',
  '-i', path.join(frames, 'frame_%04d.png'),
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18',
  out,
], {stdio: 'inherit'});
if (encode.status !== 0) process.exit(1);

console.log(`Wrote ${out} from ${count} frames`);

// Frames are only an intermediate - keep the video, drop the PNGs.
fs.rmSync(frames, {recursive: true, force: true});
