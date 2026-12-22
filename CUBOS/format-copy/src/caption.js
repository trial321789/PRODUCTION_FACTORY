import * as THREE from 'three';

// In-canvas kinetic captions (burned into every captured frame, like the
// reference video's big bold words) + pill-shaped text labels.
// Deterministic: everything is a pure function of t and the set() calls.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapWords(ctx, words, maxW) {
  const lines = [];
  let line = [];
  let w = 0;
  for (const word of words) {
    const ww = ctx.measureText(word).width;
    if (w + ww > maxW && line.length) { lines.push(line); line = [word]; w = ww; }
    else { line.push(word); w += ww + ctx.measureText(' ').width; }
  }
  if (line.length) lines.push(line);
  return lines;
}

export class Caption {
  constructor(camera) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = 1024;
    this.canvas.height = 256;
    this.tex = new THREE.CanvasTexture(this.canvas);
    this.tex.colorSpace = THREE.SRGBColorSpace;
    this.mat = new THREE.SpriteMaterial({ map: this.tex, transparent: true, depthWrite: false, depthTest: false, fog: false });
    this.sprite = new THREE.Sprite(this.mat);
    this.sprite.position.set(0, -0.6, -2); // camera space, -Z is forward
    this.sprite.scale.set(0.78, 0.195, 1);
    this.sprite.renderOrder = 999;
    camera.add(this.sprite);
    this.key = '';
    this.setT = -10;
  }

  set(text, highlights = [], t = 0) {
    const key = text + '|' + highlights.join(',');
    if (key === this.key) return;
    this.key = key;
    this.setT = t;
    const ctx = this.canvas.getContext('2d');
    ctx.clearRect(0, 0, 1024, 256);
    if (!text) { this.tex.needsUpdate = true; return; }
    ctx.font = '800 62px Arial, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    const hl = new Set(highlights.map((h) => h.toUpperCase()));
    const lines = wrapWords(ctx, text.split(' '), 920);
    const lineH = 76;
    let y = 128 - ((lines.length - 1) * lineH) / 2;
    for (const line of lines) {
      const widths = line.map((w) => ctx.measureText(w).width);
      const total = widths.reduce((a, b) => a + b, 0) + ctx.measureText(' ').width * (line.length - 1);
      let x = 512 - total / 2;
      for (let i = 0; i < line.length; i++) {
        const word = line[i];
        const isHl = hl.has(word.replace(/[^A-Z0-9]/gi, '').toUpperCase());
        ctx.strokeStyle = 'rgba(0,0,0,0.9)';
        ctx.lineWidth = 12;
        ctx.strokeText(word, x, y);
        ctx.fillStyle = isHl ? '#ffd23f' : '#ffffff';
        ctx.fillText(word, x, y);
        x += widths[i] + ctx.measureText(' ').width;
      }
      y += lineH;
    }
    this.tex.needsUpdate = true;
  }

  update(t) {
    const dt = t - this.setT;
    const pop = dt < 0.6 ? 1 + 0.22 * Math.sin(dt * 20) * Math.exp(-dt * 7) : 1;
    this.sprite.scale.set(0.78 * pop, 0.195 * pop, 1);
    // dt==0 happens in single-frame capture (set+update in same instant):
    // treat near-zero dt as fully visible so ?frame= captures show captions.
    this.mat.opacity = dt < 0.15 ? (dt < 0.02 ? 1 : dt / 0.15) : 1;
    this.sprite.visible = this.key !== '' && this.mat.opacity > 0.02;
  }
}

// Rounded-rectangle pill label sprite (scene names, checklist items).
export function makePill(text, { bg = '#ffffff', fg = '#141414', w = 512, h = 144, fontPx = 68 } = {}) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  roundRect(ctx, 6, 6, w - 12, h - 12, (h - 12) / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(0,0,0,0.85)';
  ctx.stroke();
  ctx.font = `800 ${fontPx}px Arial, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = fg;
  ctx.fillText(text, w / 2, h / 2 + 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sprite.scale.set(1.1, 1.1 * (h / w), 1);
  return sprite;
}
