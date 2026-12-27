// =====================================================
// smoothTextures.js — smooth, tileable procedural noise maps
// Original Production Factory code (free to use in our projects).
// Library copy: ASSETS_LIBRARY/procedural/smooth-textures.js
//
// Why: the old cell-hash noise (Math.floor per pixel block)
// rendered as visible pixels/blocks when repeated. This keeps
// the same idea but INTERPOLATES between lattice points
// (smoothstep value noise, fBm octaves, lattice wrapped per
// octave) so repeats tile seamlessly with soft gradients —
// smooth like the base diorama, not pixelated.
//
// Usage:
//   makeSmoothNoiseTexture({ min: 215, max: 255, scale: 0.03, srgb: true, anisotropy: 8 })
//   min/max  output value range 0..255 (colour maps: high min = subtle)
//   scale    base cells across the texture (0.02 soft blotches, 0.08 fine grain)
// =====================================================

import * as THREE from 'three';

function latticeHash(ix, iy, seed) {
    let h = (ix * 374761393 + iy * 668265263 + seed * 974634211) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

const smooth1 = t => t * t * (3 - 2 * t);
const lerpN = (a, b, t) => a + (b - a) * t;

function valueNoise(u, v, cells, seed) {
    // u, v in [0,1); lattice wraps modulo cells -> seamless tile
    const x = u * cells, y = v * cells;
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth1(x - ix), fy = smooth1(y - iy);
    const x0 = ((ix % cells) + cells) % cells, x1 = (x0 + 1) % cells;
    const y0 = ((iy % cells) + cells) % cells, y1 = (y0 + 1) % cells;
    const a = latticeHash(x0, y0, seed), b = latticeHash(x1, y0, seed);
    const c = latticeHash(x0, y1, seed), d = latticeHash(x1, y1, seed);
    return lerpN(lerpN(a, b, fx), lerpN(c, d, fx), fy);
}

export function fbmSmooth(u, v, baseCells, octaves, seed) {
    let sum = 0, ampSum = 0;
    for (let o = 0; o < octaves; o++) {
        const amp = Math.pow(0.5, o);
        sum += valueNoise(u, v, baseCells * Math.pow(2, o), seed + o * 131) * amp;
        ampSum += amp;
    }
    return sum / ampSum;
}

export function makeSmoothNoiseTexture({
    min = 180, max = 255, scale = 0.05, octaves = 4, size = 512,
    srgb = false, anisotropy = 4, seed = 7
} = {}) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    const baseCells = Math.max(2, Math.round(scale * size));
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const g = Math.floor(lerpN(min, max, fbmSmooth(x / size, y / size, baseCells, octaves, seed)));
            const i = (y * size + x) * 4;
            img.data[i] = img.data[i + 1] = img.data[i + 2] = g;
            img.data[i + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if (anisotropy) tex.anisotropy = anisotropy;
    tex.needsUpdate = true;
    return tex;
}

export default makeSmoothNoiseTexture;
