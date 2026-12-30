// Asset gallery v3: grid view + per-model STAGE view.
// - Click a model (grid raycast or index row) -> stage: model alone on a
//   disc at origin, drag to orbit 360°, wheel/+/- zoom, auto-rotate idle.
// - Arrow keys ←/→ (or ‹ › buttons) step models in the current pack/search.
// - Top-centre: model name. Bottom-centre: description + handles.
// - Left hamburger: numbered index (001–164) + search.
// - Right hamburger (☰ PACKS): ALL / 1 HORROR / 2 TN rows + search + pack list.
// Served by any phase0 vite dev server (fs.allow includes repo root).
import * as THREE from 'three';
import * as Props from '../props/3d/index.js';
import { CREATURES, createCreature } from '../characters3d/creatures.js';
import { createCharacter, createTnCharacter, CHARACTER_PRESETS } from '../characters3d/presets.js';
import { loadStickmanArcher } from '../characters3d/stickman-archer/index.js';
import archerRedUrl from '../characters3d/stickman-archer/models/variants/StickmanArcher_Red.glb?url';
import archerBlueUrl from '../characters3d/stickman-archer/models/variants/StickmanArcher_Blue.glb?url';
import { EXPRESSIONS, POSES, applyExpression, applyPose } from '../characters3d/expressions.js';

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(1);
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
app.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x191423);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 200);

scene.add(new THREE.HemisphereLight(0xfff2df, 0x3a3358, 1.5));
const sun = new THREE.DirectionalLight(0xffe8c8, 2.2);
sun.position.set(6, 12, 8); scene.add(sun);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshToonMaterial({ color: 0x35304a }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; scene.add(ground);

// selection ring (stage) + stage disc
const ring = new THREE.Mesh(new THREE.RingGeometry(0.82, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
ring.rotation.x = -Math.PI / 2; ring.position.y = 0.085; ring.visible = false; ring.renderOrder = 10; scene.add(ring);
const stageDisc = new THREE.Group();
{
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.07, 36), new THREE.MeshToonMaterial({ color: 0x4a4362 }));
    disc.position.y = 0.035; stageDisc.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.022, 10, 48), new THREE.MeshBasicMaterial({ color: 0xc8a44a }));
    rim.rotation.x = Math.PI / 2; rim.position.y = 0.072; stageDisc.add(rim);
    stageDisc.visible = false;
    scene.add(stageDisc);
}

const items = [];
const errors = [];
function addItem(name, wrapped, kind) {
    items.push({ name, obj: wrapped.obj, made: wrapped.made, kind, num: items.length + 1, pack: null, _pos: new THREE.Vector3(), _foot: 1 });
}

// Props: every createX builder exported from props/3d (incl. TN re-exports)
const propNames = Object.keys(Props).filter(k => /^create[A-Z]/.test(k)).sort();
for (const name of propNames) {
    try {
        const made = Props[name]();
        const obj = made.group || made.mesh;
        if (name === 'createFlashlightBeam') { made.mesh.material.opacity = 0.35; made.mesh.visible = true; }
        addItem(name.replace(/^create/, ''), { obj, made }, 'prop');
    } catch (e) { errors.push(`${name}: ${e.message}`); }
}
// Creatures
for (const name of Object.keys(CREATURES).sort()) {
    try { const made = createCreature(name); addItem(name, { obj: made.group, made }, 'creature'); }
    catch (e) { errors.push(`creature ${name}: ${e.message}`); }
}
// Sampled character presets
for (const name of ['kid', 'grandma', 'toddler', 'teenager', 'ninja', 'cop', 'masked_intruder', 'ghost_child']) {
    try { const p = createCharacter(name); addItem(name, { obj: p.group, made: p }, 'character'); }
    catch (e) { errors.push(`character ${name}: ${e.message}`); }
}
// Tamil Nadu archetype samples (all 17, with attire/accessories; showcase poses applied)
const TN_SHOWCASE = {
    tn_amma: ['namaste_pose', 'respectful_namaste'],
    tn_pujari: ['praying_pose', 'praying_eyes_closed'],
    tn_farmer: ['plow_farming', null],
    tn_ponnu: ['carry_head_load', null],
    tn_teacher: ['hold_phone', null]
};
for (const name of ['tn_thatha', 'tn_paatti', 'tn_ayya', 'tn_amma', 'tn_payan', 'tn_ponnu', 'tn_teen_boy', 'tn_teen_girl', 'tn_farmer', 'tn_vyapari', 'tn_pujari', 'tn_teacher', 'tn_snake_charmer', 'tn_bus_conductor', 'tn_auto_driver', 'tn_police_local', 'tn_kid_street']) {
    try {
        const p = createTnCharacter(name);
        const show = TN_SHOWCASE[name];
        if (show) { applyPose(p, show[0]); if (show[1]) applyExpression(p, show[1]); }
        addItem(name, { obj: p.group, made: p }, 'character');
    } catch (e) { errors.push(`tn character ${name}: ${e.message}`); }
}
// Archer GLBs (async)
const archers = [];
for (const [variant, vurl] of [['archer_red', archerRedUrl], ['archer_blue', archerBlueUrl]]) {
    try {
        const a = await loadStickmanArcher(variant, { url: vurl });
        a.play('Walk', { fade: 0.05 });
        archers.push(a);
        addItem(variant, { obj: a.group, made: a }, 'archer');
    } catch (e) { errors.push(`archer ${variant}: ${e.message}`); }
}

// ---- Packs ----
const HORROR_PROPS = new Set(['Knife', 'Bat', 'Rope', 'Key', 'Padlock', 'Mirror', 'Doll', 'Television', 'Radio',
    'Curtain', 'WindowCurtain', 'Wardrobe', 'Bed', 'Pillow', 'AlarmClock', 'Candle', 'Flashlight', 'FlashlightBeam',
    'Door', 'DoorAjar', 'DoorClosed', 'WallClock', 'HangingLamp', 'WallLamp', 'Streetlamp', 'LightSwitch',
    'ImpactSpark', 'ShockwaveRing', 'CrackDecal', 'BloodSplatSprite']);
const HORROR_NAMES = new Set([...HORROR_PROPS, 'masked_intruder', 'ghost_child', 'shadow_hound', 'spider_creature']);
let DATE_MAP = {};
try { DATE_MAP = await (await fetch('./asset-dates.json')).json(); } catch (e) { console.warn('asset-dates.json:', e.message); }
const dateNames = new Set(Object.values(DATE_MAP).flatMap(list => list.map(e => e.name)));
for (const it of items) it.pack = packOf(it);
const packCount = p => p === 'all' ? items.length : items.filter(it => it.pack === p).length;

// ---- Handles report (all items, pack-independent) ----
const report = items.map(it => {
    const m = it.made || {};
    return { num: it.num, name: it.name, kind: it.kind, pack: it.pack,
        hasGroup: !!(m.group || m.mesh || it.obj),
        hasUpdate: typeof m.update === 'function',
        hasTrigger: typeof m.trigger === 'function',
        state: m.state ?? null };
});
const byKind = {};
for (const r of report) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
window.__galleryReport = { count: report.length, byKind, errors, report };
window.__galleryItems = items.map(it => ({ num: it.num, name: it.name, kind: it.kind, pack: it.pack }));

// ---- Camera (orbit spherical, shared by grid + stage) ----
const camState = { target: new THREE.Vector3(0, 0, 0), dist: 40, fitDist: 40, yaw: 0, pitch: 1.02 };
function applyCamera() {
    const sp = Math.sin(camState.pitch);
    camera.position.set(
        camState.target.x + camState.dist * sp * Math.sin(camState.yaw),
        camState.target.y + camState.dist * Math.cos(camState.pitch),
        camState.target.z + camState.dist * sp * Math.cos(camState.yaw)
    );
    camera.lookAt(camState.target);
}
function zoomBy(k) {
    const min = state.mode === 'stage' ? 1.1 : 2.2;
    const max = state.mode === 'stage' ? 16 : 95;
    camState.dist = Math.min(max, Math.max(min, camState.dist * k));
    state.lastInteract = clock.elapsedTime;
    applyCamera();
    syncState();
}

// ---- Layout (grid mode) ----
const CELL = 1.35;
function layout(visible) {
    const n = visible.length;
    const cols = n <= 30 ? 6 : 10;
    const rows = Math.max(1, Math.ceil(n / cols));
    visible.forEach((it, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        it.obj.position.set(0, 0, 0);
        it.obj.scale.setScalar(1);
        it.obj.rotation.set(0, 0, 0);
        it.obj.updateWorldMatrix(true, true);
        let box3;
        try { box3 = new THREE.Box3().setFromObject(it.obj); }
        catch (e) { box3 = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5)); }
        const size = box3.getSize(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const fit = Math.min(1.12 / maxDim, 1);
        it.obj.scale.setScalar(fit);
        it.obj.updateWorldMatrix(true, true);
        let box2;
        try { box2 = new THREE.Box3().setFromObject(it.obj); } catch (e) { box2 = box3; }
        const cx = (box2.min.x + box2.max.x) / 2, cz = (box2.min.z + box2.max.z) / 2;
        it.obj.position.set(
            (col - (cols - 1) / 2) * CELL - cx,
            -box2.min.y,
            (row - (rows - 1) / 2) * CELL - cz
        );
        it._pos.copy(it.obj.position).add(new THREE.Vector3(cx, Math.max(0, (box2.max.y - box2.min.y) / 2), cz));
        it._foot = Math.max(box2.max.x - box2.min.x, box2.max.z - box2.min.z, 0.4);
        it.obj.visible = true;
        scene.add(it.obj);
    });
    for (const it of items) if (!visible.includes(it)) it.obj.visible = false;
    const gridW = cols * CELL, gridD = rows * CELL;
    const vHalf = THREE.MathUtils.degToRad(camera.fov) / 2;
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    camState.fitDist = Math.min(95, Math.max(gridW / (2 * Math.tan(hHalf)), gridD / (2 * Math.tan(vHalf))) * 1.3 + 4);
    camState.target.set(0, 0, 0);
    camState.yaw = 0; camState.pitch = 1.02;
    camState.dist = camState.fitDist;
    applyCamera();
}

// ---- Filter state, index menu (left), pack menu (right) ----
const today = new Date().toISOString().slice(0, 10);
const state = { pack: 'all', query: '', view: 'packs', selected: null, mode: 'grid', lastInteract: -10, dateMode: 'all', dateFrom: today, dateTo: today };
const menuEl = document.getElementById('menu');
const listEl = document.getElementById('indexList');
const crumbEl = document.getElementById('crumbBar');
const footEl = document.getElementById('menuFoot');
const reportEl = document.getElementById('report');
const stageNameEl = document.getElementById('stageName');
const stageDescEl = document.getElementById('stageDesc');
const exitBtn = document.getElementById('exitStage');
const hintEl = document.getElementById('hint');
const searchEl = document.getElementById('search');
const dateFilterEl = document.getElementById('dateFilter');
const dateModeEl = document.getElementById('dateMode');
const dateFromEl = document.getElementById('dateFrom');
const dateToEl = document.getElementById('dateTo');

function matches(it) {
    if (state.pack !== 'all' && it.pack !== state.pack) return false;
    if (state.dateMode !== 'all') {
        const dates = Object.entries(DATE_MAP).filter(([, list]) => list.some(e => e.name === it.name)).map(([d]) => d);
        if (!dates.length) return false;
        if (state.dateMode === 'today' && state.dateFrom && !dates.includes(state.dateFrom)) return false;
        if (state.dateMode === 'range' && ((state.dateFrom && dates.every(d => d < state.dateFrom)) || (state.dateTo && dates.every(d => d > state.dateTo)))) return false;
    }
    const q = state.query.trim().toLowerCase();
    return !q || it.name.toLowerCase().includes(q);
}
const currentList = () => items.filter(matches);

function tagFor(it) {
    if (it.pack === 'tn') return '<span class="idxTag tn">TN</span>';
    if (it.pack === 'home') return '<span class="idxTag horror">HOME</span>';
    return `<span class="idxTag">${it.kind.toUpperCase()}</span>`;
}
const PACK_ROWS = [
    { id: 'home', label: '1 · HOME PACK' },
    { id: 'tn', label: '2 · TN PACK' },
    { id: 'all', label: 'ALL ASSETS' }
];
function packLabel(p) {
    return p === 'home' ? '1 · HOME PACK' : p === 'tn' ? '2 · TN PACK' : 'ALL ASSETS';
}
function packOf(it) {
    return (it.name.startsWith('Tn') || it.name.startsWith('tn_')) ? 'tn' : 'home';
}
const escHtml = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Left menu v4: pack rows first (Horror row 1), drill-down lists its assets,
// sticky breadcrumb shows the open pack, search scopes to the open pack.
function renderMenu() {
    const visible = currentList();
    if (state.view === 'search') {
        crumbEl.innerHTML = `<button id="crumbBack">← BACK</button><span id="crumbText">SEARCH “${escHtml(state.query)}” · in ${packLabel(state.pack)} (${visible.length})</span><button id="crumbClear">✕ CLEAR</button>`;
    } else if (state.view === 'pack') {
        crumbEl.innerHTML = `<button id="crumbBack">← PACKS</button><span id="crumbText">${packLabel(state.pack)} (${packCount(state.pack)})</span>`;
    } else {
        crumbEl.innerHTML = `<span id="crumbText">ALL PACKS — pick 1 · HORROR or 2 · TN to drill down</span>`;
    }
    const backBtn = crumbEl.querySelector('#crumbBack');
    if (backBtn) backBtn.addEventListener('click', () => backToPacks());
    const clearBtn = crumbEl.querySelector('#crumbClear');
    if (clearBtn) clearBtn.addEventListener('click', () => clearSearch());
    listEl.innerHTML = '';
    for (const it of items) it._row = null;
    if (state.view === 'packs') {
        for (const pr of PACK_ROWS) {
            const b = document.createElement('button');
            b.className = 'packRow';
            b.dataset.packrow = pr.id;
            b.innerHTML = `<span>${pr.label}</span><span class="cnt">${packCount(pr.id)}</span><span class="arr">›</span>`;
            b.addEventListener('click', () => drillPack(pr.id));
            listEl.appendChild(b);
        }
        return;
    }
    if (!visible.length) {
        const d = document.createElement('div');
        d.style.cssText = 'padding:14px;color:#b8aee0;font:13px system-ui,sans-serif;line-height:1.6';
        d.innerHTML = `No assets match “${escHtml(state.query)}” in ${packLabel(state.pack)}.<br>Clear the search or pick another pack.`;
        listEl.appendChild(d);
        return;
    }
    visible.forEach(it => {
        const row = document.createElement('button');
        row.className = 'idxRow' + (state.selected === it ? ' sel' : '');
        row.dataset.num = it.num;
        row.innerHTML = `<span class="idxNum">${String(it.num).padStart(3, '0')}</span><span class="idxName">${it.name}</span>${tagFor(it)}`;
        row.addEventListener('click', () => enterStage(it));
        listEl.appendChild(row);
        it._row = row;
    });
}
function drillPack(pack) {
    state.pack = pack;
    state.view = 'pack';
    state.query = '';
    searchEl.value = '';
    applyFilter();
}
function backToPacks() {
    state.pack = 'all';
    state.view = 'packs';
    state.query = '';
    searchEl.value = '';
    applyFilter();
}
function clearSearch() {
    state.query = '';
    searchEl.value = '';
    state.view = state.pack === 'all' ? 'packs' : 'pack';
    applyFilter();
    searchEl.focus();
}
function syncState() {
    window.__galleryState = {
        pack: state.pack, query: state.query, view: state.view, mode: state.mode,
        visible: currentList().length, selected: state.selected?.name || null,
        dist: Math.round(camState.dist * 10) / 10,
        yaw: Math.round(camState.yaw * 100) / 100
    };
}
function applyFilter() {
    if (state.mode === 'stage') exitStage(true);
    const visible = currentList();
    layout(visible);
    renderMenu();
    const byK = {};
    for (const it of visible) byK[it.kind] = (byK[it.kind] || 0) + 1;
    reportEl.textContent =
        `ASSET GALLERY — ${visible.length}/${items.length} shown (${Object.entries(byK).map(([k, v]) => `${k} ${v}`).join(' · ')}) · pack ${state.pack.toUpperCase()}\n` +
        `props ${propNames.length} builders · creatures ${Object.keys(CREATURES).length} · presets ${Object.keys(CHARACTER_PRESETS).length} · expressions ${EXPRESSIONS.length} · poses ${POSES.length}\n` +
        (errors.length ? `ERRORS:\n${errors.join('\n')}` : 'no builder errors');
    footEl.textContent = `${visible.length} of ${items.length} shown · ${packLabel(state.pack)} · click a number to open its stage`;
    syncState();
    return visible;
}
const scrim = document.getElementById('menuScrim');
function setMenu(open) {
    menuEl.classList.toggle('open', open);
    scrim.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    renderer.domElement.style.position = open ? 'fixed' : '';
    renderer.domElement.style.left = open ? '25vw' : '';
    renderer.domElement.style.top = open ? '0' : '';
    renderer.domElement.style.width = open ? '75vw' : '';
    renderer.domElement.style.height = open ? '100vh' : '';
    renderer.domElement.style.objectFit = 'contain';
}
// mode 'home' (top ALL pill / back) shows pack rows; 'drill' opens that pack's list.
function setPack(pack, mode = 'drill') {
    state.pack = pack;
    state.view = mode === 'home' ? 'packs' : 'pack';
    if (state.query) { state.query = ''; searchEl.value = ''; }
    setPackButtons();
    applyFilter();
}
function onSearch(value) {
    state.query = value;
    state.view = value.trim() ? 'search' : (state.pack === 'all' ? 'packs' : 'pack');
    applyFilter();
}

// ---- Stage mode ----
function sourceOf(it) {
    if (it.kind === 'archer') return 'characters3d/stickman-archer (GLB, MIT)';
    if (it.kind === 'creature') return 'characters3d/creatures.js';
    if (it.kind === 'character') return it.name.startsWith('tn_') ? 'characters3d/presets.js · createTnCharacter' : 'characters3d/presets.js';
    return it.pack === 'tn' ? 'props/3d/tn-village.js' : 'props/3d/index.js';
}
function descFor(it) {
    const m = it.made || {};
    const lines = [
        `#${it.num} ${it.name}`,
        `${it.kind} · ${it.pack} pack · ${sourceOf(it)}`,
        `Handles: update ${typeof m.update === 'function' ? 'yes' : 'no'} · trigger ${typeof m.trigger === 'function' ? 'yes' : 'no'}${m.state ? ' · state ' + m.state : ''}`
    ];
    if (it.kind === 'archer' && m.clips) lines.push(`Clips: ${m.clips.join(', ')}`);
    if (m.tnAccessories?.length) lines.push(`Attire: ${m.tnAccessories.join(', ')}`);
    return lines.join('\n');
}
function enterStage(it, { keepCam = false } = {}) {
    if (!matches(it)) { state.pack = 'all'; state.query = ''; searchEl.value = ''; state.view = 'packs'; applyFilter(); }
    state.mode = 'stage';
    state.selected = it;
    for (const o of items) {
        o.obj.visible = o === it;
        if (o !== it && !o.obj.parent?.parent) { /* stays in scene, hidden */ }
    }
    scene.add(it.obj);
    it.obj.position.set(0, 0, 0);
    it.obj.scale.setScalar(1);
    it.obj.rotation.set(0, 0, 0);
    it.obj.updateWorldMatrix(true, true);
    let box3;
    try { box3 = new THREE.Box3().setFromObject(it.obj); }
    catch (e) { box3 = new THREE.Box3(new THREE.Vector3(-0.5, 0, -0.5), new THREE.Vector3(0.5, 1, 0.5)); }
    const size = box3.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z, 0.001);
    const fit = 1.5 / maxDim;
    it.obj.scale.setScalar(fit);
    it.obj.updateWorldMatrix(true, true);
    let box2;
    try { box2 = new THREE.Box3().setFromObject(it.obj); } catch (e) { box2 = box3; }
    it.obj.position.y = 0.07 - box2.min.y;
    it._foot = Math.max(size.x, size.z) * fit;
    stageDisc.visible = true;
    ring.visible = true;
    ring.position.set(0, 0.078, 0);
    ring.scale.setScalar(Math.max(0.5, it._foot * 0.62));
    const list = currentList();
    const idxInList = list.indexOf(it);
    stageNameEl.querySelector('.nm').textContent = `#${it.num} · ${it.name}`;
    stageNameEl.querySelector('.kb').textContent = `${it.kind.toUpperCase()} · ${it.pack.toUpperCase()} PACK · ${idxInList + 1} / ${list.length} in current view · ← → to browse`;
    stageNameEl.style.display = 'block';
    stageDescEl.querySelector('.txt').textContent = descFor(it);
    stageDescEl.style.display = 'flex';
    exitBtn.style.display = 'block';
    hintEl.style.display = 'none';
    for (const o of items) o._row?.classList.toggle('sel', o === it);
    renderMenu();
    if (!keepCam) {
        camState.target.set(0, 0.75, 0);
        camState.yaw = 0.55; camState.pitch = 1.02; camState.dist = 3.6;
    }
    state.lastInteract = clock.elapsedTime;
    applyCamera();
    syncState();
}
function exitStage(silent = false) {
    if (state.mode !== 'stage') return;
    state.mode = 'grid';
    state.selected = null;
    stageDisc.visible = false;
    ring.visible = false;
    stageNameEl.style.display = 'none';
    stageDescEl.style.display = 'none';
    exitBtn.style.display = 'none';
    hintEl.style.display = '';
    for (const o of items) o._row?.classList.remove('sel');
    if (!silent) applyFilter();
    else syncState();
}
function stepStage(dir) {
    const list = currentList();
    if (!list.length) return;
    let idx = state.selected ? list.indexOf(state.selected) : -1;
    if (idx < 0) idx = dir > 0 ? -1 : 0;
    const next = list[(idx + dir + list.length) % list.length];
    enterStage(next, { keepCam: state.mode === 'stage' });
}

// ---- UI wiring ----
document.getElementById('menuBtn').addEventListener('click', () => {
    const opening = !menuEl.classList.contains('open');
    setMenu(opening);
    if (opening) setTimeout(() => searchEl.focus(), 60);
});
document.getElementById('menuClose').addEventListener('click', () => setMenu(false));
scrim.addEventListener('click', () => setMenu(false));
dateFromEl.value = today;
dateToEl.value = today;
document.getElementById('calendarBtn').addEventListener('click', () => dateFilterEl.classList.toggle('open'));
document.getElementById('infoBtn').addEventListener('click', () => reportEl.classList.toggle('info-open'));
function updateDateFilter() {
    state.dateMode = dateModeEl.value;
    state.dateFrom = dateFromEl.value;
    state.dateTo = dateToEl.value;
    applyFilter();
}
document.getElementById('dateOk').addEventListener('click', () => { updateDateFilter(); dateFilterEl.classList.remove('open'); });
document.getElementById('dateClear').addEventListener('click', () => {
    dateModeEl.value = 'all'; state.dateMode = 'all'; state.dateFrom = ''; state.dateTo = '';
    dateFilterEl.classList.remove('open'); applyFilter();
});
searchEl.addEventListener('input', () => onSearch(searchEl.value));
searchEl.addEventListener('keydown', e => e.stopPropagation());
document.getElementById('zoomIn').addEventListener('click', () => zoomBy(0.78));
document.getElementById('zoomOut').addEventListener('click', () => zoomBy(1.28));
document.getElementById('zoomReset').addEventListener('click', () => {
    if (state.mode === 'stage') { camState.target.set(0, 0.75, 0); camState.yaw = 0.55; camState.pitch = 1.02; camState.dist = 3.6; }
    else { camState.target.set(0, 0, 0); camState.yaw = 0; camState.pitch = 1.02; camState.dist = camState.fitDist; }
    state.lastInteract = clock.elapsedTime;
    applyCamera(); syncState();
});
document.getElementById('prevBtn').addEventListener('click', () => stepStage(-1));
document.getElementById('nextBtn').addEventListener('click', () => stepStage(1));
exitBtn.addEventListener('click', () => exitStage());

// Orbit drag + click-to-open (raycast) + wheel zoom
const raycaster = new THREE.Raycaster();
let dragging = false, dragMoved = 0, lastX = 0, lastY = 0, downT = 0;
const canvas = renderer.domElement;
canvas.addEventListener('pointerdown', e => {
    dragging = true; dragMoved = 0; lastX = e.clientX; lastY = e.clientY; downT = performance.now();
    canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', e => {
    if (!dragging) return;
    const dx = e.clientX - lastX, dy = e.clientY - lastY;
    lastX = e.clientX; lastY = e.clientY;
    dragMoved += Math.abs(dx) + Math.abs(dy);
    if (dragMoved > 3) {
        camState.yaw -= dx * 0.0075;
        camState.pitch = Math.min(1.48, Math.max(0.15, camState.pitch + dy * 0.005));
        state.lastInteract = clock.elapsedTime;
        applyCamera();
    }
});
canvas.addEventListener('pointerup', e => {
    const wasDrag = dragMoved > 6 || performance.now() - downT > 450;
    dragging = false;
    state.lastInteract = clock.elapsedTime;
    if (wasDrag || state.mode === 'stage') return;
    const ndc = new THREE.Vector2((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(currentList().map(it => it.obj), true);
    if (hits.length) {
        let o = hits[0].object;
        while (o && !items.some(it => it.obj === o)) o = o.parent;
        const it = items.find(x => x.obj === o);
        if (it) enterStage(it);
    }
});
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.12 : 0.89); }, { passive: false });
addEventListener('keydown', e => {
    if (e.target?.tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { stepStage(1); }
    else if (e.key === 'ArrowLeft') { stepStage(-1); }
    else if (e.key === 'Escape') { if (state.mode === 'stage') exitStage(); setMenu(false); }
    else if (e.key === '+' || e.key === '=') zoomBy(0.78);
    else if (e.key === '-') zoomBy(1.28);
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); menuEl.classList.add('open'); searchEl.focus(); }
});

// ---- Go ----
applyFilter();
window.__galleryReady = true;

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;
    if (state.mode === 'stage' && !dragging && t - state.lastInteract > 3.5) {
        camState.yaw += dt * 0.22; // gentle auto-orbit when idle on stage
        applyCamera();
    }
    for (const it of items) {
        if (!it.obj.visible) continue;
        const m = it.made;
        if (m && typeof m.update === 'function') { try { m.update(t); } catch (e) { /* static gallery */ } }
    }
    if (ring.visible) ring.material.opacity = 0.65 + Math.sin(t * 5) * 0.3;
    for (const a of archers) if (a.group.visible) a.mixer.update(0.016);
    renderer.render(scene, camera);
});
