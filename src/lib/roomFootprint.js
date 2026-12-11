// Room shells are previews, not solid boxes. Only edges facing empty space are walls.
export function roomFootprint(rooms) {
  const inside = (x, z) => rooms.some(r => x >= r.x && x <= r.x + r.w && z >= r.z && z <= r.z + r.d);
  const xs = [...new Set(rooms.flatMap(r => [r.x, r.x + r.w]))].sort((a, b) => a - b);
  const zs = [...new Set(rooms.flatMap(r => [r.z, r.z + r.d]))].sort((a, b) => a - b);
  const filled = xs.slice(1).map((x, i) => zs.slice(1).map((z, j) => inside((xs[i] + x) / 2, (zs[j] + z) / 2)));
  const walls = [];
  filled.forEach((column, i) => column.forEach((occupied, j) => {
    if (!occupied) return;
    const x = xs[i], nx = xs[i + 1], z = zs[j], nz = zs[j + 1];
    if (!filled[i - 1]?.[j]) walls.push([x, z, x, nz]);
    if (!filled[i + 1]?.[j]) walls.push([nx, z, nx, nz]);
    if (!column[j - 1]) walls.push([x, z, nx, z]);
    if (!column[j + 1]) walls.push([x, nz, nx, nz]);
  }));
  return { inside, walls };
}

export function distanceToRectSquared(x, z, minX, minZ, maxX, maxZ) {
  const dx = Math.max(minX - x, x - maxX, 0);
  const dz = Math.max(minZ - z, z - maxZ, 0);
  return dx * dx + dz * dz;
}