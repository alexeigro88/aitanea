// Static batching: merge meshes that never move into one mesh per material.
// Cuts draw calls a lot, which matters on school laptops.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Merge all static descendant meshes of `root` (in root-local space). Subtrees for which `skip` is true are left alone. */
export function bake(root: THREE.Object3D, skip: (o: THREE.Object3D) => boolean) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map<string, { mat: THREE.Material; cast: boolean; receive: boolean; geos: THREE.BufferGeometry[] }>();
  const remove: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D) => {
    for (const c of o.children) {
      if (skip(c) || !c.visible) continue;
      const m = c as THREE.Mesh;
      if (m.isMesh && !Array.isArray(m.material) && !m.material.transparent && m.renderOrder === 0 && !(m.material as any).isShaderMaterial && m.geometry.attributes.uv && m.geometry.attributes.normal) {
        const key = m.material.uuid + (m.castShadow ? 'c' : '') + (m.receiveShadow ? 'r' : '');
        let b = buckets.get(key);
        if (!b) buckets.set(key, (b = { mat: m.material, cast: m.castShadow, receive: m.receiveShadow, geos: [] }));
        const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
        for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
        g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
        b.geos.push(g);
        if (m.children.length === 0) remove.push(m);
        else {
          // keep the node for its children, but draw nothing
          m.geometry = new THREE.BufferGeometry();
        }
      }
      walk(c);
    }
  };
  walk(root);
  for (const m of remove) m.parent?.remove(m);
  let made = 0;
  for (const b of buckets.values()) {
    if (!b.geos.length) continue;
    const merged = b.geos.length === 1 ? b.geos[0] : mergeGeometries(b.geos, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, b.mat);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.receive;
    mesh.userData.baked = true;
    root.add(mesh);
    made++;
  }
  return made;
}
