import * as THREE from 'three';

let cached = null;

// Soft round dot texture. THREE.PointsMaterial without a map renders hard
// squares, so every particle system needs this (or it looks like confetti).
export function softDotTexture() {
  if (cached) return cached;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.7, 'rgba(255,255,255,0.22)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  cached = new THREE.CanvasTexture(c);
  return cached;
}
