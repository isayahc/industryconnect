import { Box3 } from 'three';
import { distanceToRectSquared, roomFootprint } from '@/lib/roomFootprint';

const RADIUS = 0.25;
const RADIUS_SQUARED = RADIUS ** 2;

export function createWalkCollision(sceneRooms) {
  const rooms = sceneRooms.map(r => ({ x: Number(r.x), z: Number(r.y), w: Number(r.w), d: Number(r.d), h: Number(r.h ?? 3) }));
  const { inside, walls } = roomFootprint(rooms);
  const obstacles = [];
  function addModel(group) {
    group.updateWorldMatrix(true, true);
    group.traverse(mesh => {
      if (mesh.isMesh) obstacles.push(new Box3().setFromObject(mesh, true));
    });
  }
  function canStand(x, z, eye) {
    if (!inside(x, z) || walls.some(w => distanceToRectSquared(x, z, ...w) < RADIUS_SQUARED)) return false;
    return !obstacles.some(({ min, max }) => max.y > 0 && min.y < eye + 0.15 &&
      distanceToRectSquared(x, z, min.x, min.z, max.x, max.z) < RADIUS_SQUARED);
  }
  function spawn() {
    for (const room of rooms) {
      const eye = Math.min(1.65, room.h * 0.75);
      const preferred = { x: room.x + room.w * 0.22, z: room.z + room.d * 0.8 };
      if (canStand(preferred.x, preferred.z, eye)) return { ...preferred, eye, yaw: -Math.atan2(room.w * 0.28, room.d * 0.3) };
      const fractions = [0.5, 0.25, 0.75, 0.125, 0.875, 0, 1, 0.375, 0.625];
      if (room.w < 2 * RADIUS || room.d < 2 * RADIUS) continue;
      for (const u of fractions) for (const v of fractions) {
        const x = room.x + RADIUS + u * (room.w - 2 * RADIUS);
        const z = room.z + RADIUS + v * (room.d - 2 * RADIUS);
        if (canStand(x, z, eye)) return { x, z, eye, yaw: -Math.atan2(room.w * 0.28, room.d * 0.3) };
      }
    }
    return null;
  }
  function move(p, dx, dz) {
    const steps = Math.ceil(Math.hypot(dx, dz) / (RADIUS / 2));
    for (let i = 0; i < steps; i++) {
      const x = p.x + dx / steps, z = p.z + dz / steps;
      if (canStand(x, z, p.y)) { p.x = x; p.z = z; }
      else {
        if (dx && canStand(x, p.z, p.y)) p.x = x;
        if (dz && canStand(p.x, z, p.y)) p.z = z;
      }
    }
  }
  return { addModel, spawn, move };
}