export function downloadScenePackage(space, licenceNote) {
  const scene = space?.scene || {};
  const pkg = {
    format: "imaginable.space.package",
    version: 1,
    units: scene.units || "m",
    upAxis: "Y",
    name: space?.title || scene.name || "Untitled scene",
    creator: space?.creator_handle || space?.creator_name || "",
    licence: licenceNote || space?.licence || "Studio licence",
    revision: space?.revision || 1,
    exported_at: new Date().toISOString(),
    scene,
    rooms: (scene.rooms || []).map((room) => ({
      id: room.id,
      label: room.label,
      origin: [room.x, 0, room.y],
      size: [room.w, room.h ?? 3, room.d],
    })),
    placements: (scene.placements || []).map((p) => ({
      asset: p.asset,
      room: p.room,
      position: [p.x, 0, p.y],
      rotation: [0, p.rotation || 0, 0],
    })),
  };

  const blob = new Blob([JSON.stringify(pkg, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${String(space?.title || "scene").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "scene"}.space.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}