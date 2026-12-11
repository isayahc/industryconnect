import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

function model(accent) {
  const group = new THREE.Group();
  const material = (color, roughness, metalness) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const shell = material(0xe2ded2, 0.36, 0.22);
  const frame = material(0x253141, 0.46, 0.5);
  const trim = material(0x708499, 0.34, 0.55);
  const warning = material(0xf3a64e, 0.43, 0.22);
  const light = new THREE.MeshStandardMaterial({ color: accent, emissive: accent, emissiveIntensity: 0.8, roughness: 0.38 });
  const cyan = material(accent, 0.28, 0.38);
  function part(geometry, surface, x, y, z, rx = 0, ry = 0, rz = 0) {
    const mesh = new THREE.Mesh(geometry, surface);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    group.add(mesh);
    return mesh;
  }
  const box = (w, h, d, surface, x, y, z, rx = 0, ry = 0, rz = 0) => part(
    new RoundedBoxGeometry(w, h, d, 1, Math.min(w, h, d, 0.2) * 0.24), surface, x, y, z, rx, ry, rz);
  const cylinder = (r1, r2, h, segments, surface, x, y, z, rx = 0) => part(
    new THREE.CylinderGeometry(r1, r2, h, segments), surface, x, y, z, rx);
  return { group, part, box, cylinder, shell, frame, trim, warning, light, cyan };
}

function powerDisplay(accent) {
  const { group, box, cylinder, part, shell, frame, trim, light, cyan } = model(accent);
  cylinder(1.32, 1.42, 0.22, 8, frame, 0, 0.11, 0);
  cylinder(1.21, 1.3, 0.28, 8, shell, 0, 0.36, 0);
  cylinder(1.15, 1.15, 0.055, 8, light, 0, 0.5, 0);
  cylinder(0.92, 1.08, 0.16, 8, trim, 0, 0.6, 0);
  cylinder(0.37, 0.62, 1.62, 6, cyan, 0, 1.56, 0);
  part(new THREE.ConeGeometry(0.37, 0.58, 6), light, 0, 2.66, 0);
  [0.95, 1.55, 2.16].forEach(y => cylinder(0.65 - (y - 0.95) * 0.15, 0.65 - (y - 0.95) * 0.15, 0.07, 6, light, 0, y, 0));
  for (let i = 0; i < 3; i++) {
    const a = i * Math.PI * 2 / 3;
    const x = Math.sin(a) * 0.95, z = Math.cos(a) * 0.95;
    box(0.36, 1.27, 0.3, frame, x, 1.17, z, 0, a);
    box(0.23, 0.86, 0.3, shell, x * 1.12, 1.22, z * 1.12, 0, a);
    box(0.1, 0.47, 0.04, light, x * 1.3, 1.28, z * 1.3, 0, a);
  }
  return group;
}

function consoleModel(accent) {
  const { group, box, shell, frame, trim, warning, light } = model(accent);
  box(1.62, 0.14, 0.92, frame, 0, 0.07, 0);
  box(1.06, 0.89, 0.5, shell, 0, 0.56, -0.11, -0.14);
  box(0.65, 0.5, 0.045, frame, 0, 0.54, 0.15, -0.14);
  for (let i = 0; i < 4; i++) box(0.47, 0.028, 0.032, trim, 0, 0.39 + i * 0.09, 0.184 - i * 0.012);
  box(1.75, 0.22, 0.77, shell, 0, 1.05, 0.08, 0.14);
  for (const x of [-0.42, 0.42]) {
    box(0.75, 0.48, 0.14, frame, x, 1.42, -0.18, -0.35);
    box(0.65, 0.37, 0.045, trim, x, 1.43, -0.087, -0.35);
    for (let i = 0; i < 3; i++) box(0.29 - i * 0.055, 0.022, 0.035, light, x - 0.08, 1.38 + i * 0.07, -0.04 - i * 0.026, -0.35);
  }
  for (let i = 0; i < 5; i++) box(0.11, 0.043, 0.08, i === 4 ? warning : frame, -0.32 + i * 0.16, 1.13, 0.37);
  return group;
}

function cargoRack(accent) {
  const { group, box, shell, frame, trim, warning, light } = model(accent);
  for (const x of [-1.05, 1.05]) for (const z of [-0.39, 0.39]) {
    box(0.14, 2.22, 0.14, frame, x, 1.11, z);
    box(0.29, 0.08, 0.25, trim, x, 0.04, z);
  }
  for (const y of [0.27, 1.08, 1.89]) {
    box(2.2, 0.14, 0.94, frame, 0, y, 0);
    box(1.87, 0.037, 0.023, light, 0, y, 0.48);
  }
  for (const y of [0.58, 1.39]) for (const x of [-0.49, 0.49]) {
    box(0.86, 0.48, 0.67, shell, x, y, 0);
    box(0.87, 0.085, 0.68, trim, x, y + 0.11, 0);
    for (const dx of [-0.27, 0.27]) box(0.09, 0.17, 0.044, frame, x + dx, y + 0.09, 0.345);
    box(0.2, 0.05, 0.035, warning, x, y - 0.07, 0.345);
  }
  return group;
}

function transitArch(accent) {
  const { group, part, box, cylinder, shell, frame, trim, light, warning } = model(accent);
  for (const x of [-1.24, 1.24]) {
    box(0.86, 0.23, 1.3, frame, x, 0.115, 0);
    box(0.67, 0.46, 0.88, shell, x, 0.37, 0);
    box(0.31, 0.07, 0.06, warning, x, 0.38, 0.46);
    for (const dx of [-0.29, 0.29]) for (const z of [-0.53, 0.53]) cylinder(0.047, 0.052, 0.035, 6, trim, x + dx, 0.244, z);
  }
  const start = -Math.PI / 5, sweep = Math.PI * 1.4;
  const arc = (radius, width, z, surface) => part(new THREE.TorusGeometry(radius, width, 8, 48, sweep), surface, 0, 1.42, z, 0, 0, start);
  arc(1.53, 0.19, 0, frame);
  arc(1.39, 0.04, 0.19, light);
  arc(1.39, 0.04, -0.19, light);
  for (let i = 0; i < 11; i++) {
    const a = start + sweep * i / 10;
    const x = Math.cos(a), y = Math.sin(a);
    box(0.39, 0.58, 0.48, shell, x * 1.59, 1.42 + y * 1.59, 0, 0, 0, a + Math.PI / 2);
    box(0.17, 0.18, 0.035, i % 5 === 0 ? warning : trim, x * 1.65, 1.42 + y * 1.65, 0.25, 0, 0, a + Math.PI / 2);
  }
  return group;
}

export const MERIDIAN_MODELS = {
  'meridian-core': powerDisplay,
  'meridian-console': consoleModel,
  'meridian-rack': cargoRack,
  'meridian-arch': transitArch,
};