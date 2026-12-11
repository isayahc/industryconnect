export const DEFAULT_SCENE = {
  name: "Untitled space",
  units: "m",
  grid: { size: 32 },
  palette: { floor: "#0e1219", wall: "#1b2130", accent: "#d4ff3f" },
  rooms: [
    { id: "hall", label: "Main Hall", x: 0, y: 0, w: 14, d: 10, h: 4.5 },
    { id: "annex", label: "Service Bay", x: 14, y: 0, w: 7, d: 10, h: 3.2 },
    { id: "mezz", label: "Mezzanine", x: 0, y: 10, w: 10, d: 4, h: 2.6 },
  ],
  placements: [
    { id: "p1", asset: "conveyor", room: "hall", x: 3, y: 3, rotation: 0 },
    { id: "p2", asset: "press", room: "hall", x: 9, y: 6, rotation: 90 },
    { id: "p3", asset: "reactor", room: "annex", x: 17, y: 5, rotation: 0 },
    { id: "p4", asset: "terminal", room: "mezz", x: 4, y: 12, rotation: 0 },
  ],
};

export function cloneScene(scene) {
  return JSON.parse(JSON.stringify(scene || DEFAULT_SCENE));
}

export function newRoomId(rooms) {
  let i = rooms.length + 1;
  while (rooms.some((r) => r.id === `room-${i}`)) i += 1;
  return `room-${i}`;
}

export function newPlacementId(placements) {
  let i = placements.length + 1;
  while (placements.some((p) => p.id === `pl-${i}`)) i += 1;
  return `pl-${i}`;
}