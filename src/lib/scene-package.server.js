import { ASSET_BY_ID } from "@/lib/assetCatalog";

const MAX_ROOMS = 40;
const MAX_PLACEMENTS = 200;

export function validateSceneShape(scene) {
  const errors = [];
  if (!scene || typeof scene !== "object" || Array.isArray(scene)) return ["The scene must be a JSON object."];

  const rooms = Array.isArray(scene.rooms) ? scene.rooms : [];
  if (!rooms.length) errors.push("Add at least one room before saving.");
  if (rooms.length > MAX_ROOMS) errors.push(`A scene can hold at most ${MAX_ROOMS} rooms.`);

  const ids = new Set();
  rooms.forEach((room, i) => {
    const label = room?.label || `Room ${i + 1}`;
    if (!room || typeof room !== "object") {
      errors.push(`Room ${i + 1} is not a valid room.`);
      return;
    }
    if (!room.id) errors.push(`${label}: missing an id.`);
    else if (ids.has(room.id)) errors.push(`Duplicate room id "${room.id}".`);
    ids.add(room.id);
    ["x", "y", "w", "d"].forEach((key) => {
      if (!Number.isFinite(Number(room[key]))) errors.push(`${label}: ${key} must be a number.`);
    });
    if (!(Number(room.w) > 0) || !(Number(room.d) > 0)) errors.push(`${label}: width and depth must be above zero.`);
    if (room.h != null && !(Number(room.h) > 0)) errors.push(`${label}: height must be above zero.`);
  });

  const placements = Array.isArray(scene.placements) ? scene.placements : [];
  if (placements.length > MAX_PLACEMENTS) errors.push(`A scene can hold at most ${MAX_PLACEMENTS} placements.`);
  placements.forEach((p, i) => {
    const label = `Placement ${i + 1}`;
    if (!p || typeof p !== "object") {
      errors.push(`${label} is not a valid placement.`);
      return;
    }
    if (!p.asset) errors.push(`${label}: pick an asset.`);
    else if (!ASSET_BY_ID[p.asset]) errors.push(`${label}: unknown asset "${p.asset}".`);
    if (p.room && !ids.has(p.room)) errors.push(`${label}: points at a room that is not in the scene.`);
    if (!Number.isFinite(Number(p.x)) || !Number.isFinite(Number(p.y))) errors.push(`${label}: position must be numeric.`);
  });

  return errors;
}

// Deterministic serialization: the same declarative scene always produces the same digest,
// so a revision's identity can be checked without storing the whole document twice.
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(",")}]`;
  if (value && typeof value === "object") {
    return `{${Object.keys(value)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`)
      .join(",")}}`;
  }
  return JSON.stringify(value ?? null);
}

export function sceneDigest(scene) {
  const serialized = canonical(scene);
  let hash = 5381;
  for (let i = 0; i < serialized.length; i += 1) hash = ((hash * 33) ^ serialized.charCodeAt(i)) >>> 0;
  return hash.toString(16).padStart(8, "0");
}

export function sceneStats(scene) {
  const rooms = Array.isArray(scene?.rooms) ? scene.rooms : [];
  const placements = Array.isArray(scene?.placements) ? scene.placements : [];
  const assets = new Set(placements.map((p) => p.asset).filter(Boolean));
  return { rooms: rooms.length, placements: placements.length, assets: assets.size };
}