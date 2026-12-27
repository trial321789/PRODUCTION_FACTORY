// =====================================================
// characters3d/stickman-archer/index.js — GLB archer loader
// Production Factory asset library. Loads the MIT-licensed
// skinned Stickman Archer GLB (Abolfazl Soltan, LICENSE kept
// beside the models) with its Idle/Walk/Run/Jump clips.
// Variant ids match ARCHER_VARIANTS in ../presets.js so shot
// lists can name "archer_red" etc. Async by nature (GLTFLoader);
// bighead presets stay synchronous via createCharacter().
// =====================================================
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ARCHER_VARIANTS } from '../presets.js';

const loader = new GLTFLoader();

export function archerUrl(variant = 'archer') {
    const rel = ARCHER_VARIANTS[variant];
    if (!rel) throw new Error(`unknown archer variant '${variant}' (have: ${Object.keys(ARCHER_VARIANTS).join(', ')})`);
    // rel is relative to characters3d/; this file sits in characters3d/stickman-archer/
    return new URL(`../${rel}`, import.meta.url).href;
}

export async function loadStickmanArcher(variant = 'archer', { url: urlOverride } = {}) {
    // urlOverride: pass a Vite ?url asset import when the dev server
    // will not serve the raw /@fs/ .glb path (SPA fallback returns HTML).
    const url = urlOverride || archerUrl(variant);
    const gltf = await loader.loadAsync(url);
    const animations = gltf.animations || [];
    const clips = animations.map(a => a.name);
    const mixer = new THREE.AnimationMixer(gltf.scene);
    function play(name, { fade = 0.15, loop = true } = {}) {
        const clip = animations.find(a => a.name === name);
        if (!clip) throw new Error(`archer has no clip '${name}' (have: ${clips.join(', ')})`);
        const action = mixer.clipAction(clip);
        action.reset().setEffectiveWeight(1).fadeIn(fade).play();
        action.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
        return action;
    }
    return { group: gltf.scene, animations, clips, mixer, variant, url, play };
}

export default loadStickmanArcher;
