// =====================================================
// materials/paperGrain.js — static paper-grain overlay
// Production Factory asset library. One deterministic grain
// tile, drawn tiled at fixed opacity (STATIC — never animated
// per frame, so it reads as paper, not noise). Extracted from
// the phase0 horror/bday composite passes.
//   const grain = makePaperGrainCanvas(180);
//   ... drawPaperGrain(outCtx, WIDTH, HEIGHT, grain, 0.18);
// =====================================================

function hash(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
}

export function makePaperGrainCanvas(size = 180) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
        const p = i / 4, v = Math.floor(hash(p % size, Math.floor(p / size)) * 255);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 64;
    }
    ctx.putImageData(img, 0, 0);
    return c;
}

export function drawPaperGrain(ctx, width, height, tile, opacity = 0.18) {
    const t = tile.width || 180;
    ctx.globalAlpha = opacity;
    for (let y = 0; y < height; y += t) for (let x = 0; x < width; x += t) ctx.drawImage(tile, x, y);
    ctx.globalAlpha = 1;
}

export default makePaperGrainCanvas;
