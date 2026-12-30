// =====================================================
// characters3d/bighead/index.js — rebuilt stable character factory
// =====================================================
import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/addons/utils/BufferGeometryUtils.js';
import { toonMaterial, box, rbox, addOutline, toonGradientSoft } from '../../materials/toon.js';

export function createBigHeadPerson({
  shirt = 0x3a7bd5,
  pants = 0x333a44,
  skin = 0xf6cf9f,
  hair = 0x4a2e1e,
  scale = 0.85,
  capColor = null,
  hairStyle = 'bob'
} = {}) {
  const g = new THREE.Group();

  const matShirt = toonMaterial(shirt, { roughness: 0.85 });
  const matPants = toonMaterial(pants, { roughness: 0.9 });
  const matSkin = toonMaterial(skin, { roughness: 0.65 });
  const matHair = toonMaterial(hair, { roughness: 0.9 });
  matSkin.gradientMap = toonGradientSoft;
  matHair.gradientMap = toonGradientSoft;
  const matFace = toonMaterial(0x241a16, { roughness: 0.6 });

  // Legs
  const legs = [-0.11, 0.11].map(lx => {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.52, 0);
    g.add(pivot);

    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.05, 0.52, 10),
      matPants
    );
    leg.position.y = -0.26;
    pivot.add(leg);
    addOutline(leg, 1.12);

    box(pivot, 0.15, 0.07, 0.26, matFace, 0, -0.485, 0.05);
    return { pivot, side: lx < 0 ? -1 : 1 };
  });

  // Torso
  const torso = rbox(g, 0.54, 0.62, 0.34, 0.1, matShirt, 0, 0.85, 0);
  addOutline(torso, 1.045);

  // Arms
  const arms = [-1, 1].map(side => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.31, 1.08, 0);
    g.add(pivot);

    const upper = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.034, 0.30, 4, 8),
      matSkin
    );
    upper.position.y = -0.19;
    pivot.add(upper);
    addOutline(upper, 1.15);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), matSkin);
    hand.position.y = -0.42;
    pivot.add(hand);

    return { pivot, hand, side };
  });

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.22;
  g.add(headPivot);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.34, 24, 18),
    matSkin
  );
  head.position.y = 0.22;
  head.scale.set(1.18, 0.92, 0.95);
  headPivot.add(head);
  addOutline(head, 1.05);

  // Hair: top cap + back (merged). Forehead/eyes clear. Styles: bob/long/braid.
  if (capColor === null && (hairStyle === 'bob' || hairStyle === 'long' || hairStyle === 'braid')) {
    const hairGeo = [];
    const addGeo = (geo, pos, rot, scl) => {
      const m = new THREE.Matrix4();
      m.compose(pos, rot ? new THREE.Quaternion().setFromEuler(rot) : new THREE.Quaternion(), scl || new THREE.Vector3(1, 1, 1));
      geo.applyMatrix4(m); hairGeo.push(geo);
    };

    // Top cap: tilted back so front edge sits above forehead
    addGeo(new THREE.SphereGeometry(0.395, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.56),
      new THREE.Vector3(0, 0.255, -0.05), new THREE.Euler(-0.38, 0, 0), new THREE.Vector3(1.18, 0.98, 1.02));

    // back hair base - joined to crown (same merged mesh)
    const backLen = hairStyle === 'long' ? 0.72 : 0.52;
    addGeo(new THREE.SphereGeometry(0.34, 24, 16, Math.PI * 0.18, Math.PI * 1.64, Math.PI * 0.28, Math.PI * backLen),
      new THREE.Vector3(0, 0.18, -0.11), new THREE.Euler(0.10, 0, 0), new THREE.Vector3(1.08, 1.0, 0.92));

    const hair = new THREE.Mesh(BufferGeometryUtils.mergeGeometries(hairGeo), matHair);
    headPivot.add(hair); addOutline(hair, 1.04);

    // centre part groove on top surface (subtle)
    const part = box(headPivot, 0.014, 0.18, 0.012, matHair, 0, 0.58, 0.12);
    part.rotation.x = -0.45;

    if (hairStyle === 'long') {
      // Long natural hair falls behind the head only.
      const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.62, 6, 10), matHair);
      tail.position.set(0, -0.18, -0.33);
      tail.rotation.x = 0.18;
      tail.scale.set(1.0, 1.0, 0.55);
      headPivot.add(tail); addOutline(tail, 1.04);
    }

    if (hairStyle === 'braid') {
      // jadai / braid: tied criss-cross tail at back
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 16), matHair);
      tie.position.set(0, -0.02, -0.33);
      tie.rotation.y = Math.PI / 2;
      headPivot.add(tie); addOutline(tie, 1.06);

      const braidLen = 0.56;
      const segments = 7;
      for (let i = 0; i < segments; i++) {
        const t = i / (segments - 1);
        const y = -0.12 - t * braidLen;
        const swing = Math.sin(i * Math.PI) * 0.028;
        const bead = new THREE.Mesh(new THREE.SphereGeometry(0.062 - t * 0.012, 10, 8), matHair);
        bead.position.set(swing, y, -0.33 - t * 0.04);
        bead.scale.set(1.05, 0.78, 0.9);
        headPivot.add(bead);
      }
      // criss-cross weave overlay
      for (let i = 0; i < segments - 1; i++) {
        const t = (i + 0.5) / (segments - 1);
        const y = -0.12 - t * braidLen;
        const dir = i % 2 === 0 ? 1 : -1;
        const weave = box(headPivot, 0.11, 0.028, 0.03, matHair, 0, y, -0.33 - t * 0.04);
        weave.rotation.z = dir * 0.55;
      }
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), matHair);
      tip.position.set(0, -0.12 - braidLen - 0.03, -0.37);
      headPivot.add(tip);
    }
  } else if (capColor !== null) {
    const matCap = toonMaterial(capColor, { roughness: 0.8 });

    const crown = new THREE.Mesh(
      new THREE.SphereGeometry(0.365, 20, 10, 0, Math.PI * 2, 0, 1.05),
      matCap
    );
    crown.position.y = 0.235;
    headPivot.add(crown);

    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.2, 0.2, 0.025, 16),
      matCap
    );
    brim.position.set(0, 0.42, 0.3);
    brim.scale.set(1, 1, 1.3);
    headPivot.add(brim);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.365, 24, 12, 0, Math.PI * 2, 0, 1.15),
      matHair
    );
    hairCap.position.y = 0.22;
    hairCap.scale.set(1.18, 0.95, 0.98);
    headPivot.add(hairCap);
    addOutline(hairCap, 1.04);
  }

  // Eyes, brows, mouth
  const eyeArcGeo = new THREE.TorusGeometry(0.045, 0.011, 8, 16, Math.PI);
  const eyeArcs = [-0.13, 0.13].map(ex => {
    const eye = new THREE.Mesh(eyeArcGeo, matFace);
    eye.position.set(ex, 0.26, 0.305);
    headPivot.add(eye);
    return eye;
  });

  const eyeGeo = new THREE.SphereGeometry(0.032, 10, 8);
  const eyes = [-0.13, 0.13].map(ex => {
    const eye = new THREE.Mesh(eyeGeo, matFace);
    eye.position.set(ex, 0.26, 0.30);
    eye.scale.set(0.75, 1.25, 0.5);
    headPivot.add(eye);
    return eye;
  });

  const browGeo = new THREE.TorusGeometry(0.058, 0.010, 8, 16, Math.PI * 0.8);

  const browL = new THREE.Mesh(browGeo, matFace);
  browL.position.set(-0.13, 0.36, 0.285);
  browL.rotation.z = 0.31;
  headPivot.add(browL);

  const browR = new THREE.Mesh(browGeo, matFace);
  browR.position.set(0.13, 0.36, 0.285);
  browR.rotation.z = 0.31;
  headPivot.add(browR);

  const mouthO = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), matFace);
  mouthO.position.set(0, 0.10, 0.30);
  mouthO.scale.set(0.001, 0.001, 0.5);
  mouthO.visible = false;
  headPivot.add(mouthO);

  const smile = new THREE.Mesh(
    new THREE.TorusGeometry(0.075, 0.012, 8, 20, Math.PI),
    matFace
  );
  smile.position.set(0, 0.13, 0.31);
  smile.rotation.z = Math.PI;
  headPivot.add(smile);

  // Small, scriptable expression layer for readable short-form acting.
  const setExpression = (name = 'neutral', intensity = 1) => {
    const k = Math.max(0, Math.min(1, intensity));
    const presets = {
      neutral: { eyeY: 0.26, eyeScale: 1, brow: 0, mouth: false, smile: 0.7 },
      happy: { eyeY: 0.26, eyeScale: 0.8, brow: -0.08, mouth: false, smile: 1.15 },
      surprised: { eyeY: 0.27, eyeScale: 1.45, brow: 0.28, mouth: true, smile: 0 },
      scared: { eyeY: 0.27, eyeScale: 1.3, brow: 0.42, mouth: true, smile: 0 },
      angry: { eyeY: 0.25, eyeScale: 0.82, brow: -0.34, mouth: false, smile: 0 },
    };
    const p = presets[presets[name] ? name : 'neutral'];
    eyes.forEach(eye => { eye.position.y = p.eyeY; eye.scale.y = 1.25 * (1 + (p.eyeScale - 1) * k); });
    browL.rotation.z = 0.31 + p.brow * k;
    browR.rotation.z = 0.31 - p.brow * k;
    mouthO.visible = p.mouth;
    mouthO.scale.set(0.001 + 0.8 * k, 0.001 + 1.2 * k, 0.5);
    smile.visible = !p.mouth;
    smile.scale.setScalar(p.smile);
  };
  setExpression();

  const setAction = (name = 'idle', intensity = 1) => {
    const k = Math.max(0, Math.min(1, intensity));
    arms.forEach(({ pivot, side }) => {
      pivot.rotation.set(0, 0, side * 0.08);
    });
    legs.forEach(({ pivot, side }) => {
      pivot.rotation.set(0, 0, side * 0.02);
    });
    headPivot.rotation.set(0, 0, 0);
    const actions = {
      idle: () => setExpression('neutral', k),
      surprised: () => {
        setExpression('surprised', k);
        headPivot.rotation.z = -0.08 * k;
        arms.forEach(({ pivot, side }) => { pivot.rotation.z = side * -0.75 * k; });
      },
      scared: () => {
        setExpression('scared', k);
        headPivot.rotation.z = 0.12 * k;
        arms.forEach(({ pivot, side }) => { pivot.rotation.z = side * 0.95 * k; });
        legs.forEach(({ pivot, side }) => { pivot.rotation.z = side * 0.16 * k; });
      },
      run: () => {
        setExpression('happy', k);
        arms.forEach(({ pivot, side }) => { pivot.rotation.z = side * 0.45 * k; });
        legs.forEach(({ pivot, side }) => { pivot.rotation.z = side * 0.35 * k; });
      },
      reach: () => {
        setExpression('surprised', k);
        arms.find(a => a.side < 0).pivot.rotation.z = -1.15 * k;
        arms.find(a => a.side > 0).pivot.rotation.z = 0.2 * k;
        headPivot.rotation.z = -0.12 * k;
      },
      wave: () => {
        setExpression('happy', k);
        arms.find(a => a.side > 0).pivot.rotation.z = -1.25 * k;
        arms.find(a => a.side < 0).pivot.rotation.z = 0.1 * k;
      },
    };
    (actions[name] || actions.idle)();
  };
  setAction();

  g.scale.setScalar(scale);

  return {
    group: g,
    headPivot,
    eyes,
    eyeArcs,
    browL,
    browR,
    mouthO,
    smile,
    setExpression,
    setAction,
    arms,
    legs
  };
}

export default createBigHeadPerson;
