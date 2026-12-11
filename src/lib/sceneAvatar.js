import * as THREE from 'three';

export function createSceneAvatar(name, id) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  const color = new THREE.Color().setHSL(parseInt(id.slice(0, 4), 16) / 65535, 0.72, 0.65);
  const shell = new THREE.MeshBasicMaterial({ color });
  const dark = new THREE.MeshBasicMaterial({ color: 0x101923 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.62, 4, 12), shell);
  torso.position.y = 0.69;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.21, 12, 10), shell);
  head.position.y = 1.45;
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.11, 0.08), dark);
  visor.position.set(0, 1.46, -0.18);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.34, 0.37, 24), shell);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.035;
  body.add(torso, head, visor, ring);
  root.add(body);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  canvas.width = 512;
  canvas.height = 88;
  ctx.font = '600 34px system-ui';
  const width = Math.min(512, Math.ceil(ctx.measureText(name).width) + 40);
  ctx.fillStyle = '#0d1622';
  ctx.fillRect(0, 0, width, 88);
  ctx.fillStyle = `#${color.getHexString()}`;
  ctx.fillRect(0, 0, 7, 88);
  ctx.fillStyle = '#f3f5f7';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, 23, 44, width - 40);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.x = width / canvas.width;
  const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true }));
  tag.scale.set(width / 176, 0.5, 1);
  root.add(tag);

  return { root, body, tag, dispose() {
    root.removeFromParent();
    for (const part of body.children) part.geometry.dispose();
    shell.dispose(); dark.dispose(); tag.material.dispose(); map.dispose();
  } };
}