// =====================================================
// camera/cameraPresets.js — machine-readable angle presets (C1)
// Production Factory asset library. Mirrors camera/angles.json
// exactly (kept in sync by tests/camera-systems.test.mjs) so the
// shot player can resolve preset intentions without a fetch.
// The preset is the INTENT (fov/pitch/fill/move/cut-in); each
// shot still supplies its own pos/look (+ optional fov override).
// Spec: ANIMATION_BRAIN/PRODUCTION_INTELLIGENCE/CAMERA_ANGLE_LIBRARY.md
// =====================================================

export const PRESETS = [
    { id: "establish_high", use: "Whole diorama/city opening or closing bookend", fovDeg: 44, pitchDeg: 40, fillHeightPct: 100, move: "slow push 5%", cutIn: "fade-bookend" },
    { id: "establish_wide", use: "Long-lens place compression", fovDeg: 33, pitchDeg: 15, fillHeightPct: 40, move: "slow lateral drift", cutIn: "cut" },
    { id: "street_push", use: "Street-level medium wide, entering character world", fovDeg: 46, pitchDeg: 5, fillHeightPct: 40, move: "push-in 8%", cutIn: "cut" },
    { id: "hero_low", use: "Low angle hero/tower/core", fovDeg: 38, pitchDeg: -10, fillHeightPct: 68, move: "push-in with breathing", cutIn: "cut" },
    { id: "face_closeup", use: "Freeze/surprise/decision reaction", fovDeg: 36, pitchDeg: 0, fillHeightPct: 72, move: "locked tripod", cutIn: "cut-on-reaction" },
    { id: "ecu_eyes", use: "Eyes/face detail peak", fovDeg: 30, pitchDeg: 0, fillHeightPct: 95, move: "locked", cutIn: "cut" },
    { id: "prop_insert", use: "Hand/screen/light/signal detail", fovDeg: 40, pitchDeg: 22, fillHeightPct: 60, move: "locked or snap focus", cutIn: "cut-on-action" },
    { id: "top_down", use: "System/control pattern view", fovDeg: 40, pitchDeg: 78, fillHeightPct: 100, move: "slow rotate/push 5%", cutIn: "cut" },
    { id: "dutch_glitch", use: "Disruption beat only", fovDeg: 40, pitchDeg: 0, fillHeightPct: 60, move: "roll 0.10-0.25 rad + glitch frames", cutIn: "smash" },
    { id: "ots_screen", use: "Over-shoulder device/screen", fovDeg: 38, pitchDeg: 5, fillHeightPct: 60, move: "slow creep push", cutIn: "cut" },
    { id: "pov_drone", use: "Fast drone/chase POV", fovDeg: 55, pitchDeg: -5, fillHeightPct: 80, move: "continuous forward + banking roll", cutIn: "cut-on-move" },
    { id: "whip_react", use: "Attention transfer to reaction", fovDeg: 39, pitchDeg: 0, fillHeightPct: 50, move: "whip pan 0.22-0.28s land centred", cutIn: "whip" },
    { id: "snapzoom_punch", use: "Word/beat emphasis punch", fovDeg: 36, pitchDeg: 0, fillHeightPct: 55, move: "FOV 39->33 punch 0.22s", cutIn: "cut-on-beat" },
    { id: "dollyzoom_reveal", use: "Vertigo realisation", fovDeg: 36, pitchDeg: 0, fillHeightPct: 65, move: "dolly back + FOV 42->31 subject size locked", cutIn: "cut" },
    { id: "bullet_orbit", use: "Held moment before impact", fovDeg: 38, pitchDeg: 0, fillHeightPct: 70, move: "time 0.05-0.3x + orbit sweep", cutIn: "cut" },
    { id: "track_alongside", use: "Vehicle/runner side tracking", fovDeg: 47, pitchDeg: 3, fillHeightPct: 58, move: "match subject speed", cutIn: "cut-on-action" },
    { id: "continuous_drift", use: "Modifier: camera never fully stops (fast acts)", fovDeg: null, pitchDeg: null, fillHeightPct: null, move: "base scale 1.0->1.07 + diagonal pan, sine.inOut; parallax 0.4x/1.0x/1.5x layers", cutIn: "n/a modifier" },
    { id: "leadroom_track", use: "Smart follow with velocity look-ahead", fovDeg: null, pitchDeg: null, fillHeightPct: null, move: "follow weight 0.35, lead clamp, handheld breathing on close-ups, bounds clamp", cutIn: "n/a modifier" },
    { id: "autoframe_two", use: "Solve framing for two subjects", fovDeg: null, pitchDeg: null, fillHeightPct: 70, move: "static solve: midpoint + span zoom clamp", cutIn: "cut" },
    { id: "impact_punch", use: "Fight/action contact beats", fovDeg: null, pitchDeg: null, fillHeightPct: 72, move: "auto-frame + punch-in + shake by force dir + roll; FX at real contact pos", cutIn: "cut-on-movement" }
];

export const PRESET_MAP = Object.fromEntries(PRESETS.map(p => [p.id, p]));

export function getPreset(id) {
    return id ? (PRESET_MAP[id] || null) : null;
}

export function presetIdOf(shot) {
    return shot ? (shot.preset || shot.anglePreset || null) : null;
}

// FOV for a shot/key: explicit value wins, then the preset intent, then fallback.
export function resolveShotFov(fovValue, shot, fallback = 40) {
    if (typeof fovValue === 'number' && Number.isFinite(fovValue)) return fovValue;
    const preset = getPreset(presetIdOf(shot));
    if (preset && typeof preset.fovDeg === 'number') return preset.fovDeg;
    if (shot && typeof shot.fov === 'number') return shot.fov;
    return fallback;
}

export default PRESETS;
