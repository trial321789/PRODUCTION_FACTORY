import * as THREE from 'three';

export function createCameraDirector(camera) {
  const p = new THREE.Vector3();
  const l = new THREE.Vector3();
  const pa = new THREE.Vector3(), pb = new THREE.Vector3();
  const la = new THREE.Vector3(), lb = new THREE.Vector3();

  const smooth = (u) => {
    const c = Math.min(1, Math.max(0, u));
    return c * c * (3 - 2 * c);
  };

  return {
    // Shot = start/end position + look target, interpolated with smoothstep.
    shot(aPos, bPos, aLook, bLook, u, fov = 45) {
      const s = smooth(u);
      pa.fromArray(aPos); pb.fromArray(bPos);
      la.fromArray(aLook); lb.fromArray(bLook);
      p.copy(pa).lerp(pb, s);
      l.copy(la).lerp(lb, s);
      camera.position.copy(p);
      camera.lookAt(l);
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    },
  };
}
