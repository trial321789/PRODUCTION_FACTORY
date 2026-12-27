// =====================================================
// characters3d/expressions.js — expression & pose library
// Production Factory asset library. Reusable facial states and
// body poses for any bighead character (see bighead/index.js
// for the part handles). apply* sets absolute values — callers
// own transitions/timing (hold-on-twos, easing) and group
// transforms. Eyes lead (ANIMATION_BRAIN): transition the face
// over 4–8 frames in the caller, never pop strings.
// =====================================================

const REST = { browL: { y: 0.36, z: 0.31 }, browR: { y: 0.36, z: 0.31 } };

function setArms(person, l, r) {
    if (person.arms?.[0]) { person.arms[0].pivot.rotation.x = l.x ?? 0; person.arms[0].pivot.rotation.z = l.z ?? 0; }
    if (person.arms?.[1]) { person.arms[1].pivot.rotation.x = r.x ?? 0; person.arms[1].pivot.rotation.z = r.z ?? 0; }
}

export function applyExpression(person, name) {
    const { eyes, eyeArcs, browL, browR, mouthO, smile } = person;
    // reset to builder rest
    browL.position.y = REST.browL.y; browL.rotation.z = REST.browL.z;
    browR.position.y = REST.browR.y; browR.rotation.z = REST.browR.z;
    if (smile) { smile.position.x = 0; smile.rotation.z = Math.PI; smile.scale.setScalar(1); }
    const setEyes = (sx, sy) => eyes.forEach(e => e.scale.set(sx, Math.max(0.001, sy), 0.5));
    const setArcs = (s, vis) => eyeArcs.forEach(e => { e.scale.set(Math.max(0.001, s), Math.max(0.001, s), 1); e.visible = vis; });
    const setMouth = (sx, sy) => { mouthO.scale.set(Math.max(0.001, sx), Math.max(0.001, sy), 0.5); mouthO.visible = sx > 0.04; };
    switch (name) {
        case 'neutral':
            setEyes(0.75, 1.0); setArcs(0, false); setMouth(0, 0); smile.visible = false; break;
        case 'happy':
            setEyes(0.75, 0.001); setArcs(1, true); setMouth(0, 0); smile.visible = true; break;
        case 'shock':
            setEyes(0.95, 1.5); setArcs(0, false); setMouth(0.9, 1.3); smile.visible = false;
            browL.position.y = 0.42; browR.position.y = 0.40; browL.rotation.z = 0.05; browR.rotation.z = 0.55; break;
        case 'forcedSmile':
            setEyes(0.8, 1.1); setArcs(0, false); setMouth(0, 0);
            smile.visible = true; smile.scale.setScalar(0.85); smile.rotation.z = Math.PI + 0.16; smile.position.x = 0.02;
            browL.position.y = 0.39; browR.position.y = 0.375; break;
        case 'cry':
            setEyes(0.8, 0.9); setArcs(0, false); setMouth(0.7, 0.9); smile.visible = false;
            browL.position.y = 0.41; browR.position.y = 0.41; browL.rotation.z = 0.55; browR.rotation.z = 0.07; break;
        case 'angry':
            setEyes(0.85, 0.55); setArcs(0, false); setMouth(1.1, 0.5); smile.visible = false;
            browL.position.y = 0.325; browR.position.y = 0.325; browL.rotation.z = -0.3; browR.rotation.z = 0.92; break;
        case 'deadpan':
            setEyes(0.8, 0.6); setArcs(0, false); setMouth(1.7, 0.22); smile.visible = false;
            browL.position.y = 0.345; browR.position.y = 0.345; break;
        case 'worried':
            setEyes(0.85, 1.15); setArcs(0, false); setMouth(0.55, 0.7); smile.visible = false;
            browL.position.y = 0.41; browR.position.y = 0.39; browL.rotation.z = 0.5; browR.rotation.z = 0.12; break;
        case 'terrified':
            setEyes(1.0, 1.6); setArcs(0, false); setMouth(1.15, 1.5); smile.visible = false;
            browL.position.y = 0.44; browR.position.y = 0.42; browL.rotation.z = 0.45; browR.rotation.z = 0.17; break;
        case 'suspicious':
            setEyes(0.8, 0.7); setArcs(0, false); setMouth(0.9, 0.3); smile.visible = false;
            browL.position.y = 0.40; browR.position.y = 0.35; browL.rotation.z = 0.6; browR.rotation.z = 0.05; break;
        case 'relieved':
            setEyes(0.75, 0.001); setArcs(0.9, true); setMouth(0, 0);
            smile.visible = true; smile.scale.setScalar(0.8);
            browL.position.y = 0.345; browR.position.y = 0.345; break;
        case 'furious':
            setEyes(0.9, 0.5); setArcs(0, false); setMouth(1.3, 0.9); smile.visible = false;
            browL.position.y = 0.315; browR.position.y = 0.315; browL.rotation.z = -0.45; browR.rotation.z = 1.05; break;
        case 'crying':
            setEyes(0.8, 0.9); setArcs(0, false); setMouth(0.7, 0.9); smile.visible = false;
            browL.position.y = 0.41; browR.position.y = 0.41; browL.rotation.z = 0.55; browR.rotation.z = 0.07; break;
        case 'blank_stare':
            setEyes(0.85, 0.85); setArcs(0, false); setMouth(1.5, 0.18); smile.visible = false;
            browL.position.y = 0.345; browR.position.y = 0.345; break;
        case 'evil_smile':
            setEyes(0.85, 0.65); setArcs(0, false); setMouth(0, 0);
            smile.visible = true; smile.scale.setScalar(1.15); smile.rotation.z = Math.PI + 0.34; smile.position.x = 0.03;
            browL.position.y = 0.35; browL.rotation.z = -0.15; browR.rotation.z = 0.75; break;
        case 'respectful_namaste':
            setEyes(0.75, 0.001); setArcs(0.85, true); setMouth(0, 0);
            smile.visible = true; smile.scale.setScalar(0.7);
            browL.position.y = 0.345; browR.position.y = 0.345; break;
        case 'fearful_shiver':
            setEyes(0.95, 1.45); setArcs(0, false); setMouth(0.8, 1.0); smile.visible = false;
            browL.position.y = 0.43; browR.position.y = 0.41; browL.rotation.z = 0.5; browR.rotation.z = 0.12; break;
        case 'suspicious_squint':
            setEyes(0.9, 0.45); setArcs(0, false); setMouth(0.8, 0.25); smile.visible = false;
            browL.position.y = 0.33; browR.position.y = 0.36; browL.rotation.z = -0.2; browR.rotation.z = 0.31; break;
        case 'village_curious':
            setEyes(0.85, 1.2); setArcs(0, false); setMouth(0.5, 0.6); smile.visible = false;
            browL.position.y = 0.42; browR.position.y = 0.38; browL.rotation.z = 0.45; browR.rotation.z = 0.2; break;
        case 'laughing_heartily':
            setEyes(0.75, 0.001); setArcs(1.25, true); setMouth(1.1, 0.9);
            smile.visible = true; smile.scale.setScalar(1.35);
            browL.position.y = 0.40; browR.position.y = 0.40; break;
        case 'angry_shout':
            setEyes(0.95, 0.55); setArcs(0, false); setMouth(1.5, 1.2); smile.visible = false;
            browL.position.y = 0.31; browR.position.y = 0.31; browL.rotation.z = -0.5; browR.rotation.z = 1.1; break;
        case 'sad_tears':
            setEyes(0.85, 0.8); setArcs(0, false); setMouth(0.9, 0.55); smile.visible = false;
            browL.position.y = 0.42; browR.position.y = 0.42; browL.rotation.z = 0.6; browR.rotation.z = 0.02; break;
        case 'praying_eyes_closed':
            setEyes(0.75, 0.001); setArcs(0.8, true); setMouth(0, 0);
            smile.visible = true; smile.scale.setScalar(0.45);
            browL.position.y = 0.34; browR.position.y = 0.34; break;
        default:
            throw new Error(`unknown expression '${name}' (neutral|happy|shock|forcedSmile|cry|crying|angry|deadpan|worried|terrified|suspicious|relieved|furious|blank_stare|evil_smile|respectful_namaste|fearful_shiver|suspicious_squint|village_curious|laughing_heartily|angry_shout|sad_tears|praying_eyes_closed)`);
    }
    return person;
}

export function applyPose(person, name) {
    const { headPivot, arms, legs } = person;
    headPivot.rotation.set(0, 0, 0);
    if (legs?.[0]) legs[0].pivot.rotation.x = 0;
    if (legs?.[1]) legs[1].pivot.rotation.x = 0;
    setArms(person, { x: -0.15, z: 0 }, { x: -0.15, z: 0 });
    switch (name) {
        case 'idle': break;
        case 'point':
            setArms(person, { x: -0.2 }, { x: -1.5 }); headPivot.rotation.y = -0.2; break;
        case 'shrug':
            setArms(person, { x: -0.4, z: -0.55 }, { x: -0.4, z: 0.55 }); headPivot.rotation.z = 0.12; headPivot.rotation.x = 0.15; break;
        case 'cower':
            setArms(person, { x: -1.1, z: 0.3 }, { x: -1.1, z: -0.3 }); headPivot.rotation.x = 0.45;
            if (legs?.[0]) legs[0].pivot.rotation.x = 0.25;
            if (legs?.[1]) legs[1].pivot.rotation.x = 0.25; break;
        case 'leanIn':
            setArms(person, { x: -0.9 }, { x: -0.9 }); headPivot.rotation.x = -0.28; break;
        case 'midStep':
            if (legs?.[0]) legs[0].pivot.rotation.x = 0.55;
            if (legs?.[1]) legs[1].pivot.rotation.x = -0.45;
            setArms(person, { x: -0.5 }, { x: 0.3 }); break;
        case 'crouch':
            setArms(person, { x: -0.7 }, { x: -0.7 }); headPivot.rotation.x = 0.5;
            if (legs?.[0]) legs[0].pivot.rotation.x = -0.5;
            if (legs?.[1]) legs[1].pivot.rotation.x = 0.35; break;
        case 'hide_behind':
            setArms(person, { x: -1.2, z: 0.3 }, { x: -1.2, z: -0.3 });
            headPivot.rotation.x = 0.35; headPivot.rotation.y = 0.4; break;
        case 'point_back':
            setArms(person, { x: -0.3 }, { x: -1.5 });
            headPivot.rotation.y = 2.6; break;
        case 'cover_ears':
            setArms(person, { x: -2.7, z: -0.45 }, { x: -2.7, z: 0.45 });
            headPivot.rotation.x = 0.3; break;
        case 'hold_phone':
            setArms(person, { x: -0.3 }, { x: -0.9, z: 0.15 });
            headPivot.rotation.x = 0.38; break;
        case 'swing_weapon':
            setArms(person, { x: 0.3 }, { x: -2.2, z: -0.3 });
            headPivot.rotation.y = -0.3;
            if (legs?.[0]) legs[0].pivot.rotation.x = 0.3;
            if (legs?.[1]) legs[1].pivot.rotation.x = -0.3; break;
        case 'run_pose':
            setArms(person, { x: 0.9 }, { x: -0.9 });
            if (legs?.[0]) legs[0].pivot.rotation.x = -0.85;
            if (legs?.[1]) legs[1].pivot.rotation.x = 0.85;
            headPivot.rotation.x = -0.15; break;
        case 'sit_pose':
            setArms(person, { x: -0.5 }, { x: -0.5 });
            if (legs?.[0]) legs[0].pivot.rotation.x = -1.35;
            if (legs?.[1]) legs[1].pivot.rotation.x = -1.35; break;
        case 'fall_pose':
            setArms(person, { x: -2.4, z: -0.8 }, { x: -2.4, z: 0.8 });
            if (legs?.[0]) legs[0].pivot.rotation.x = -0.6;
            if (legs?.[1]) legs[1].pivot.rotation.x = 0.6;
            headPivot.rotation.x = -0.4; break;
        case 'namaste_pose':
            setArms(person, { x: -0.85, z: 0.35 }, { x: -0.85, z: -0.35 });
            headPivot.rotation.x = 0.18; break;
        case 'praying_pose':
            setArms(person, { x: -1.9, z: 0.3 }, { x: -1.9, z: -0.3 });
            headPivot.rotation.x = -0.15; break;
        case 'squat_chai': case 'squat_smoke_or_chai':
            setArms(person, { x: -0.4 }, { x: -0.9, z: -0.2 });
            if (legs?.[0]) legs[0].pivot.rotation.x = -1.25;
            if (legs?.[1]) legs[1].pivot.rotation.x = -1.05;
            headPivot.rotation.x = 0.3; break;
        case 'carry_head_load':
            setArms(person, { x: -0.2 }, { x: -2.9, z: -0.4 });
            headPivot.rotation.x = -0.08;
            if (legs?.[0]) legs[0].pivot.rotation.x = 0.3;
            if (legs?.[1]) legs[1].pivot.rotation.x = -0.3; break;
        case 'plow_farming':
            setArms(person, { x: -0.8 }, { x: -0.8 });
            headPivot.rotation.x = 0.45;
            if (legs?.[0]) legs[0].pivot.rotation.x = 0.5;
            if (legs?.[1]) legs[1].pivot.rotation.x = -0.5; break;
        case 'scooter_sit':
            setArms(person, { x: -1.1, z: 0.12 }, { x: -1.1, z: -0.12 });
            if (legs?.[0]) legs[0].pivot.rotation.x = -1.3;
            if (legs?.[1]) legs[1].pivot.rotation.x = -1.3; break;
        case 'temple_bow':
            setArms(person, { x: 0.15 }, { x: 0.15 });
            headPivot.rotation.x = 0.85; break;
        case 'sit_veranda': case 'sit_on_porch_veranda':
            setArms(person, { x: -0.45 }, { x: -0.45 });
            if (legs?.[0]) legs[0].pivot.rotation.x = -1.3;
            if (legs?.[1]) legs[1].pivot.rotation.x = -0.5;
            headPivot.rotation.z = 0.08; break;
        case 'hunched':
            setArms(person, { x: -0.55 }, { x: -0.55 });
            headPivot.rotation.x = 0.36;
            if (legs?.[0]) legs[0].pivot.rotation.x = -0.35;
            if (legs?.[1]) legs[1].pivot.rotation.x = 0.2; break;
        default:
            throw new Error(`unknown pose '${name}' (idle|point|shrug|cower|leanIn|midStep|crouch|hide_behind|point_back|cover_ears|hold_phone|swing_weapon|run_pose|sit_pose|fall_pose|namaste_pose|praying_pose|squat_chai|squat_smoke_or_chai|carry_head_load|plow_farming|scooter_sit|temple_bow|sit_veranda|sit_on_porch_veranda|hunched)`);
    }
    return person;
}

export const EXPRESSIONS = ['neutral', 'happy', 'shock', 'forcedSmile', 'cry', 'crying', 'angry', 'deadpan', 'worried', 'terrified', 'suspicious', 'relieved', 'furious', 'blank_stare', 'evil_smile', 'respectful_namaste', 'fearful_shiver', 'suspicious_squint', 'village_curious', 'laughing_heartily', 'angry_shout', 'sad_tears', 'praying_eyes_closed'];
export const POSES = ['idle', 'point', 'shrug', 'cower', 'leanIn', 'midStep', 'crouch', 'hide_behind', 'point_back', 'cover_ears', 'hold_phone', 'swing_weapon', 'run_pose', 'sit_pose', 'fall_pose', 'namaste_pose', 'praying_pose', 'squat_chai', 'squat_smoke_or_chai', 'carry_head_load', 'plow_farming', 'scooter_sit', 'temple_bow', 'sit_veranda', 'sit_on_porch_veranda', 'hunched'];
