const CATEGORIES = [
  { id: "manufacturing", label: "Futuristic manufacturing" },
  { id: "game-worlds", label: "Game worlds" },
  { id: "sci-fi", label: "Sci-fi environments" },
  { id: "asset-packs", label: "Asset packs" },
];

const field =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-[13px] outline-none focus:border-primary/40";

export default function SpaceMetaForm({ meta, onChange }) {
  const set = (key) => (event) => onChange({ ...meta, [key]: event.target.value });

  return (
    <div className="panel p-5">
      <p className="mono-label">listing</p>
      <div className="mt-4 space-y-4">
        <div>
          <label className="text-[11.5px] text-muted-foreground">Title</label>
          <input value={meta.title} onChange={set("title")} placeholder="Foundry Nine" className={`mt-1.5 ${field}`} />
        </div>
        <div>
          <label className="text-[11.5px] text-muted-foreground">Tagline</label>
          <input
            value={meta.tagline}
            onChange={set("tagline")}
            placeholder="A lights-out fabrication hall that runs itself."
            className={`mt-1.5 ${field}`}
          />
        </div>
        <div>
          <label className="text-[11.5px] text-muted-foreground">Description</label>
          <textarea
            value={meta.description}
            onChange={set("description")}
            rows={4}
            placeholder="What a buyer gets, how it was authored, what it is for."
            className="mt-1.5 w-full rounded-lg border border-border bg-background px-3 py-2 text-[13px] outline-none focus:border-primary/40"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="text-[11.5px] text-muted-foreground">Category</label>
            <select value={meta.category} onChange={set("category")} className={`mt-1.5 ${field}`}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id} className="bg-card">
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[11.5px] text-muted-foreground">Price (USD)</label>
            <input
              type="number"
              min="0"
              step="1"
              value={meta.price}
              onChange={set("price")}
              className={`mt-1.5 ${field} font-mono`}
            />
          </div>
        </div>
        <div>
          <label className="text-[11.5px] text-muted-foreground">Licence</label>
          <input value={meta.licence} onChange={set("licence")} className={`mt-1.5 ${field}`} />
        </div>
      </div>
    </div>
  );
}