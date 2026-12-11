import * as THREE from "three";
import { MERIDIAN_MODELS } from '@/lib/meridianModels';

const METAL = 0x2b333f;
const DARK = 0x1a202a;

function mat(color = METAL, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0.55, ...extra });
}

function glowMat(accent) {
  return new THREE.MeshStandardMaterial({
    color: accent,
    emissive: new THREE.Color(accent),
    emissiveIntensity: 1.6,
    roughness: 0.4,
  });
}

function box(w, h, d, material, y = 0) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.y = y + h / 2;
  mesh.castShadow = true;
  return mesh;
}

function cyl(rt, rb, h, material, y = 0, seg = 20) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  mesh.position.y = y + h / 2;
  return mesh;
}

const BUILDERS = {
  conveyor: (a) => {
    const g = new THREE.Group();
    g.add(box(4, 0.25, 1.2, mat(DARK), 0.5));
    for (let i = 0; i < 7; i += 1) {
      const r = cyl(0.09, 0.09, 1.1, mat(0x59667a), 0.78, 8);
      r.rotation.z = Math.PI / 2;
      r.position.x = -1.7 + i * 0.55;
      g.add(r);
    }
    g.add(box(0.18, 0.55, 0.18, mat(METAL)));
    return g;
  },
  press: (a) => {
    const g = new THREE.Group();
    g.add(box(2.4, 0.4, 2.4, mat(DARK)));
    [-0.9, 0.9].forEach((x) => g.add(box(0.3, 2.6, 0.3, mat(METAL), 0.4).translateX(x)));
    g.add(box(2.2, 0.5, 1.2, mat(METAL), 2.4));
    g.add(box(1.2, 0.35, 1.2, glowMat(a), 1.2));
    return g;
  },
  crane: (a) => {
    const g = new THREE.Group();
    [-1.4, 1.4].forEach((x) => g.add(box(0.25, 4, 0.25, mat(METAL)).translateX(x)));
    g.add(box(3.2, 0.3, 0.3, mat(METAL), 3.7));
    g.add(box(0.12, 1.4, 0.12, mat(0x6b7a90), 2.3));
    g.add(box(0.5, 0.25, 0.5, glowMat(a), 2.05));
    return g;
  },
  reactor: (a) => {
    const g = new THREE.Group();
    g.add(cyl(0.5, 0.7, 2.2, mat(METAL)));
    g.add(cyl(0.2, 0.2, 3.1, glowMat(a), 0.1));
    [0.8, 1.5, 2.2].forEach((y) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.07, 8, 28), mat(0x4a5768));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = y;
      g.add(ring);
    });
    return g;
  },
  tank: (a) => {
    const g = new THREE.Group();
    g.add(cyl(1, 1, 3, mat(0x33404f)));
    g.add(cyl(1.05, 1.05, 0.16, glowMat(a), 1.6));
    return g;
  },
  crate: () => {
    const g = new THREE.Group();
    g.add(box(1.6, 1.6, 1.6, mat(0x3a4453)));
    g.add(box(1.66, 0.12, 1.66, mat(0x59667a), 1.5));
    return g;
  },
  terminal: (a) => {
    const g = new THREE.Group();
    g.add(box(0.6, 1.1, 0.5, mat(DARK)));
    g.add(box(1.1, 0.7, 0.1, glowMat(a), 1.1));
    return g;
  },
  lamp: (a) => {
    const g = new THREE.Group();
    g.add(cyl(0.07, 0.09, 2.6, mat(METAL)));
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 16), glowMat(a));
    bulb.position.y = 2.7;
    g.add(bulb);
    return g;
  },
  portal: (a) => {
    const g = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.16, 12, 40), glowMat(a));
    ring.position.y = 1.6;
    g.add(ring);
    g.add(box(2.6, 0.2, 0.6, mat(DARK)));
    return g;
  },
  silo: (a) => {
    const g = new THREE.Group();
    g.add(cyl(1, 1, 3.4, mat(0x39434f)));
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1, 0.9, 20), mat(0x2b333f));
    cone.position.y = 3.85;
    g.add(cone);
    g.add(cyl(1.02, 1.02, 0.12, glowMat(a), 2.2));
    return g;
  },
  turbine: (a) => {
    const g = new THREE.Group();
    g.add(cyl(0.5, 0.6, 1.4, mat(METAL)));
    for (let i = 0; i < 6; i += 1) {
      const blade = box(1.5, 0.1, 0.34, mat(0x59667a), 1.35);
      blade.rotation.y = (i * Math.PI) / 3;
      g.add(blade);
    }
    g.add(cyl(0.16, 0.16, 0.4, glowMat(a), 1.5));
    return g;
  },
};

export function buildAsset(id, accent = "#d4ff3f") {
  const builder = Object.hasOwn(MERIDIAN_MODELS, id) ? MERIDIAN_MODELS[id] :
    Object.hasOwn(BUILDERS, id) ? BUILDERS[id] : BUILDERS.crate;
  return builder(accent);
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