import { Plus, Trash2 } from "lucide-react";
import { useAssetCatalog } from "@/hooks/useAssetCatalog";
import { newPlacementId, newRoomId } from "@/lib/sceneDefaults";

const cell =
  "h-8 w-full rounded-md border border-border bg-background px-1.5 font-mono text-[11px] outline-none focus:border-primary/40";

export default function SceneEditor({ scene, onChange }) {
  const assets = Object.values(useAssetCatalog());
  const rooms = scene.rooms || [];
  const placements = scene.placements || [];
  const patch = (next) => onChange({ ...scene, ...next });

  const updateRoom = (index, values) => {
    patch({ rooms: rooms.map((room, i) => (i === index ? { ...room, ...values } : room)) });
  };

  const updatePlacement = (index, values) => {
    patch({ placements: placements.map((p, i) => (i === index ? { ...p, ...values } : p)) });
  };

  const removeRoom = (index) => {
    const room = rooms[index];
    patch({
      rooms: rooms.filter((_, i) => i !== index),
      placements: placements.filter((p) => p.room !== room.id),
    });
  };

  return (
    <div className="panel p-5">
      <div className="flex items-center justify-between">
        <p className="mono-label">scene · rooms</p>
        <button
          onClick={() => patch({ rooms: [...rooms, { id: newRoomId(rooms), label: `Room ${rooms.length + 1}`, x: 0, y: 0, w: 8, d: 8, h: 3 }] })}
          className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[10.5px] text-muted-foreground hover:border-primary/40 hover:text-foreground"
        >
          <Plus className="h-3 w-3" /> Room
        </button>
      </div>

      <div className="mt-3 grid grid-cols-[1.4fr_repeat(5,minmax(0,0.55fr))_auto] gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-muted-foreground/60">
        <span>label</span>
        <span>x</span>
        <span>y</span>
        <span>w</span>
        <span>d</span>
        <span>h</span>
        <span />
      </div>

      <div className="mt-1.5 space-y-1.5">
        {rooms.map((room, index) => (
          <div key={room.id || index} className="grid grid-cols-[1.4fr_repeat(5,minmax(0,0.55fr))_auto] items-center gap-1.5">
            <input value={room.label} onChange={(e) => updateRoom(index, { label: e.target.value })} className={cell} />
            {["x", "y", "w", "d", "h"].map((key) => (
              <input
                key={key}
                type="number"
                step="0.5"
                value={room[key] ?? 0}
                onChange={(e) => updateRoom(index, { [key]: Number(e.target.value) })}
                className={cell}
              />
            ))}
            <button
              onClick={() => removeRoom(index)}
              className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:border-destructive/50 hover:text-destructive"
              aria-label="Remove room"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border/70 pt-4">
        <p className="mono-label">placements</p>
        <button
          disabled={!assets.length}
          onClick={() =>
            patch({
              placements: [
                ...placements,
                { id: newPlacementId(placements), asset: assets[0].key, room: rooms[0]?.id, x: 1, y: 1, rotation: 0 },
              ],
            })
          }
          className="flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-[10.5px] text-muted-foreground hover:border-primary/40 hover:text-foreground"
        >
          <Plus className="h-3 w-3" /> Asset
        </button>
      </div>

      <div className="mt-3 space-y-1.5">
        {placements.map((placement, index) => (
          <div key={placement.id || index} className="grid grid-cols-[1.5fr_1.2fr_repeat(3,minmax(0,0.55fr))_auto] items-center gap-1.5">
            <select value={placement.asset} onChange={(e) => updatePlacement(index, { asset: e.target.value })} className={cell}>
              {!assets.some(asset => asset.key === placement.asset) && <option value={placement.asset}>{placement.asset} (not in catalog)</option>}
              {assets.map((asset) => (
                <option key={asset.key} value={asset.key} className="bg-card">
                  {asset.label}
                </option>
              ))}
            </select>
            <select value={placement.room || ""} onChange={(e) => updatePlacement(index, { room: e.target.value })} className={cell}>
              <option value="" className="bg-card">
                no room
              </option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id} className="bg-card">
                  {room.label}
                </option>
              ))}
            </select>
            {["x", "y", "rotation"].map((key) => (
              <input
                key={key}
                type="number"
                step={key === "rotation" ? "15" : "0.5"}
                value={placement[key] ?? 0}
                onChange={(e) => updatePlacement(index, { [key]: Number(e.target.value) })}
                className={cell}
              />
            ))}
            <button
              onClick={() => patch({ placements: placements.filter((_, i) => i !== index) })}
              className="grid h-8 w-8 place-items-center rounded-md border border-border text-muted-foreground hover:border-destructive/50 hover:text-destructive"
              aria-label="Remove placement"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        ))}
        {placements.length === 0 && (
          <p className="py-3 text-[11.5px] text-muted-foreground">No placements yet — add an asset to furnish the scene.</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-border/70 pt-4">
        <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
          Accent
          <input
            type="color"
            value={scene.palette?.accent || "#d4ff3f"}
            onChange={(e) => patch({ palette: { ...(scene.palette || {}), accent: e.target.value } })}
            className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent"
          />
        </label>
        <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
          Floor
          <input
            type="color"
            value={scene.palette?.floor || "#0e1219"}
            onChange={(e) => patch({ palette: { ...(scene.palette || {}), floor: e.target.value } })}
            className="h-7 w-10 cursor-pointer rounded border border-border bg-transparent"
          />
        </label>
        <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground/60">
          {rooms.length} rooms · {placements.length} assets
        </span>
      </div>
    </div>
  );
}