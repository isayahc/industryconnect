import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const shapes = {
  box: THREE.BoxGeometry,
  roundBox: RoundedBoxGeometry,
  cylinder: THREE.CylinderGeometry,
  cone: THREE.ConeGeometry,
  sphere: THREE.SphereGeometry,
  torus: THREE.TorusGeometry,
};

export function buildAsset(asset, accent = "#d4ff3f") {
  const group = new THREE.Group();
  const resolveColor = value => value === 'accent' ? accent : value;
  for (const part of asset.parts) {
    const Geometry = shapes[part.shape];
    const mesh = new THREE.Mesh(new Geometry(...part.args), new THREE.MeshStandardMaterial({
      ...part.surface,
      color: resolveColor(part.surface.color),
      emissive: resolveColor(part.surface.emissive),
    }));
    mesh.position.fromArray(part.position);
    mesh.rotation.fromArray(part.rotation);
    mesh.castShadow = Boolean(part.cast_shadow);
    group.add(mesh);
  }
  return group;
}

export function disposeTree(object) {
  object.traverse((node) => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) {
      if (Array.isArray(node.material)) node.material.forEach((m) => m.dispose());
      else node.material.dispose();
    }
  });
}