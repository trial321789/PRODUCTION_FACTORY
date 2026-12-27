// =====================================================
// environments/night-room/index.js — night living-room set builder
// Production Factory asset library. Extracted from the v5/v6
// night-stairs films: floral wallpaper, fold-shaded curtain,
// night window (moon + apartment block), picture, hanging lamp,
// wood-grain table + green counter front, teapot + bowl, steam,
// contact-shadow blobs. Caller animates bulbMat/paneMat/steam.
// =====================================================
import * as THREE from 'three';
import { toonMaterial, toonGradient, outlineMat, box, hash2, makeCanvasTex, makeRadialTexture } from '../../materials/toon.js';
import { makeSmoothNoiseTexture } from '../../procedural/smooth-textures.js';

const wallTex = makeCanvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a79a68'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,250,230,0.07)';
    for (let x = 0; x < w; x += 64) ctx.fillRect(x, 0, 22, h);
    for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
        const big = (row % 2 === 0);
        const fx = col * 32 + (row % 2) * 16 + 8 + (hash2(col * 3 + row, 5) - 0.5) * 5;
        const fy = row * 32 + 16 + (hash2(row, col * 7 + 1) - 0.5) * 5;
        const pr = big ? 3.6 : 2.3, off = big ? 4.6 : 3.0;
        ctx.fillStyle = big ? 'rgba(112,92,52,0.34)' : 'rgba(112,92,52,0.22)';
        for (let p = 0; p < 4; p++) {
            const a = p * Math.PI / 2 + 0.4;
            ctx.beginPath(); ctx.arc(fx + Math.cos(a) * off, fy + Math.sin(a) * off, pr, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = 'rgba(210,170,90,0.45)';
        ctx.beginPath(); ctx.arc(fx, fy, big ? 2.0 : 1.4, 0, Math.PI * 2); ctx.fill();
    }
});
wallTex.repeat.set(3, 1.5);
const floorTex = makeSmoothNoiseTexture({ min: 200, max: 255, scale: 0.05, srgb: true, anisotropy: 8 });
floorTex.repeat.set(4, 3);
const woodTex = makeCanvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 3) {
        const v = 0.5 + 0.5 * Math.sin(y * 0.35 + Math.sin(y * 0.07) * 2.4);
        ctx.fillStyle = `rgba(${40 + v * 60},${22 + v * 30},${8 + v * 16},${0.25 + v * 0.3})`;
        ctx.fillRect(0, y, w, 2);
    }
    ctx.strokeStyle = 'rgba(50,28,14,0.5)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) {
        const y = 24 + i * 34;
        ctx.beginPath(); ctx.moveTo(0, y);
        for (let x = 0; x <= w; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.02 + i * 2.3) * 3);
        ctx.stroke();
    }
});
woodTex.repeat.set(1.6, 1);
const curtainTex = makeCanvasTex(256, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c23a28'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8853a';
    for (let y = 24; y < h; y += 64) for (let x = (y % 128 === 24 ? 32 : 64); x < w; x += 64) {
        ctx.beginPath(); ctx.ellipse(x, y, 13, 22, 0, 0, Math.PI * 2); ctx.fill();
    }
    for (let x = 0; x < w; x += 3) {
        const sh = 0.13 + 0.24 * (0.5 + 0.5 * Math.sin(x * 0.16));
        ctx.fillStyle = `rgba(60,10,5,${sh})`;
        ctx.fillRect(x, 0, 3, h);
    }
});
const windowTex = makeCanvasTex(256, 320, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#101c3a'); g.addColorStop(1, '#24355e');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e8eef8';
    ctx.beginPath(); ctx.arc(198, 52, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0d1526';
    [[8, 120, 74, 200], [88, 84, 66, 236], [160, 140, 88, 180]].forEach(([x, y, bw, bh]) => ctx.fillRect(x, y, bw, bh));
    ctx.fillStyle = '#ffd98a';
    for (let i = 0; i < 42; i++) {
        const x = 14 + hash2(i, 3) * (w - 28), y = 96 + hash2(i, 7) * (h - 120);
        ctx.fillRect(x, y, 7, 10);
    }
});
const pictureTex = makeCanvasTex(256, 160, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#b8d4e8'); g.addColorStop(0.6, '#e8d9b0'); g.addColorStop(1, '#8aa86a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#5a6a4a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 105); ctx.quadraticCurveTo(70, 55, 140, 95); ctx.quadraticCurveTo(200, 120, 256, 80); ctx.stroke();
    ctx.strokeStyle = '#3a4a34'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(20, 160); ctx.quadraticCurveTo(90, 110, 150, 135); ctx.quadraticCurveTo(210, 150, 256, 125); ctx.stroke();
});
const steamTexShared = makeRadialTexture('rgba(255,255,255,0.55)', 'rgba(255,255,255,0.18)');

export function buildNightRoom(scene) {
    const room = new THREE.Group(); scene.add(room);
    const matFloor = toonMaterial(0x8a5a3a, { map: floorTex });
    const matWall = toonMaterial(0xa89a68, { map: wallTex });
    const matWallSide = toonMaterial(0x7c7050, { map: wallTex });
    const matDarkWood = toonMaterial(0x5a3a26, { roughness: 0.7 });
    const matTableWood = toonMaterial(0xffffff, { map: woodTex });
    const matCurtain = new THREE.MeshToonMaterial({ map: curtainTex, gradientMap: toonGradient, side: THREE.DoubleSide });
    const matFaceDark = toonMaterial(0x241a16, { roughness: 0.6 });
    const matWhite = toonMaterial(0xf4efe4, { roughness: 0.35 });
    const matTealDark = toonMaterial(0x1f3a4a, { roughness: 0.6 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), matFloor);
    floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, 0.6); floor.receiveShadow = true; room.add(floor);
    const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 28), toonMaterial(0x8f4837, { roughness: 1 }));
    rug.rotation.x = -Math.PI / 2; rug.scale.set(1.35, 1, 1); rug.position.set(0, 0.012, 0.7); rug.receiveShadow = true; room.add(rug);
    const blobTexC = makeCanvasTex(128, 128, (ctx2, w2, h2) => {
        const gg = ctx2.createRadialGradient(64, 64, 4, 64, 64, 62);
        gg.addColorStop(0, 'rgba(10,8,10,0.5)'); gg.addColorStop(1, 'rgba(10,8,10,0)');
        ctx2.fillStyle = gg; ctx2.fillRect(0, 0, w2, h2);
    });
    [[0, 0.1, 1.5, 0.9], [-1.18, -0.25, 1.0, 1.3], [1.12, -1.1, 1.0, 1.3]].forEach(([bx, bz, bw, bd]) => {
        const blob = new THREE.Mesh(new THREE.PlaneGeometry(bw, bd), new THREE.MeshBasicMaterial({ map: blobTexC, transparent: true, depthWrite: false, opacity: 0.85 }));
        blob.rotation.x = -Math.PI / 2; blob.position.set(bx, 0.02, bz); room.add(blob);
    });
    box(room, 8.4, 3.4, 0.15, matWall, 0, 1.7, -2.2);
    box(room, 8.4, 0.95, 0.05, toonMaterial(0x3f6a4a, { roughness: 0.95 }), 0, 0.48, -2.1);
    box(room, 0.15, 3.4, 6.5, matWallSide, -3.4, 1.7, 0.4);
    box(room, 0.15, 3.4, 6.5, matWallSide, 3.4, 1.7, 0.4);
    box(room, 8.4, 0.15, 6.5, toonMaterial(0xe8dcc4), 0, 3.35, 0.4);
    // window + night view (left of curtain)
    box(room, 1.7, 1.95, 0.08, matDarkWood, -1.7, 2.0, -2.1);
    const paneMat = new THREE.MeshBasicMaterial({ map: windowTex });
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.75), paneMat);
    pane.position.set(-1.7, 2.0, -2.05); room.add(pane);
    box(room, 0.06, 1.75, 0.04, matDarkWood, -1.7, 2.0, -2.03);
    box(room, 1.5, 0.06, 0.04, matDarkWood, -1.7, 2.0, -2.03);
    // curtain with fold geometry shading
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 2.5, 12, 1), matCurtain);
    const cp = curtain.geometry.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 9) * 0.09);
    curtain.geometry.computeVertexNormals();
    curtain.position.set(-0.95, 1.85, -2.02); room.add(curtain);
    // framed picture
    box(room, 1.15, 0.78, 0.06, matDarkWood, 1.95, 2.05, -2.12);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.63), new THREE.MeshBasicMaterial({ map: pictureTex }));
    pic.position.set(1.95, 2.05, -2.08); room.add(pic);
    // hanging lamp
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), matFaceDark);
    cord.position.set(0.3, 3.0, 0.4); room.add(cord);
    const bulbMat = toonMaterial(0xfff2cf, { emissive: 0xffcf7a, emissiveIntensity: 2.0, roughness: 0.3 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 10), bulbMat);
    bulb.position.set(0.3, 2.62, 0.4); room.add(bulb);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 20, 1, true), toonMaterial(0xe8b45a, { side: THREE.DoubleSide, roughness: 0.7 }));
    lampShade.position.set(0.3, 2.72, 0.4); room.add(lampShade);

    // table + counter front + teapot + bowl
    const tableY = 0.74;
    box(room, 2.3, 0.08, 0.95, matTableWood, 0, tableY, 0.62);
    box(room, 2.3, 0.62, 0.06, toonMaterial(0x4a6a52, { roughness: 0.9 }), 0, 0.39, 1.06);
    [[-1.0, 0.28], [1.0, 0.28], [-1.0, 0.95], [1.0, 0.95]].forEach(([x, z]) => box(room, 0.09, tableY, 0.09, matDarkWood, x, tableY / 2, z));
    {
        const pot = new THREE.Group(); pot.position.set(-0.82, tableY + 0.04, 0.78); pot.scale.setScalar(1.35); room.add(pot);
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.17, 18, 12), matWhite);
        body.scale.set(1.15, 0.82, 1); body.position.y = 0.10; pot.add(body);
        const potOutline = new THREE.Mesh(body.geometry, outlineMat);
        potOutline.scale.set(1.22, 0.88, 1.06); potOutline.position.y = 0.10; pot.add(potOutline);
        const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.05, 0.22, 10), matWhite);
        spout.position.set(0.22, 0.14, 0); spout.rotation.z = -0.9; pot.add(spout);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.045, 12), matTealDark);
        lid.position.y = 0.235; pot.add(lid);
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.13, 18), toonMaterial(0x2a6aa8, { roughness: 0.4 }));
        bowl.position.set(0.85, tableY + 0.105, 0.72); bowl.scale.setScalar(1.25); room.add(bowl);
        for (let i = 0; i < 5; i++) {
            const f = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), toonMaterial(i % 2 ? 0xf2994a : 0xe8c84a, { roughness: 0.7 }));
            f.position.set(0.85 + (hash2(i, 4) - 0.5) * 0.22, tableY + 0.18, 0.72 + (hash2(i, 8) - 0.5) * 0.16);
            room.add(f);
        }
    }
    const steamSprites = [];
    for (let i = 0; i < 3; i++) {
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTexShared, transparent: true, opacity: 0.3, depthWrite: false }));
        sp.position.set(-0.38, tableY + 0.35, 0.62);
        room.add(sp); steamSprites.push(sp);
    }
    box(room, 0.62, 0.75, 0.07, matDarkWood, 0, 0.72, -0.42); // chair back

    return { group: room, bulbMat, paneMat, steamSprites, tableY };
}

export default buildNightRoom;
