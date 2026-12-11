import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { assetLabel } from '@/lib/assetCatalog';
import { useAssetCatalog } from '@/hooks/useAssetCatalog';

export default function MeridianLayoutControls({ placements, selected, select, apply, add, remove, save, status, disabled }) {
  const catalog = useAssetCatalog();
  return <section className="panel p-4" aria-label="Layout controls">
    <label className="block text-sm font-medium">Product placement
      <select className="mt-2 w-full rounded-md border bg-background px-2 py-2 text-sm" value={selected?.id ?? ''} onChange={e => select(e.target.value)} disabled={disabled || !selected}>
        {placements.map((p, index) => <option key={p.id} value={p.id}>{index + 1}. {assetLabel(catalog, p.asset)}</option>)}
      </select>
    </label>
    {selected && <form className="mt-4 space-y-3" onSubmit={event => {
      event.preventDefault();
      const values = new FormData(event.currentTarget);
      apply({ x: Number(values.get('x')), y: Number(values.get('z')), rotation: Number(values.get('rotation')) });
    }}>
      <div className="grid grid-cols-3 gap-2">
        {[['x', 'X (m)', selected.x], ['z', 'Z (m)', selected.y], ['rotation', 'Turn (°)', selected.rotation ?? 0]].map(([name, label, value]) => (
          <label key={name} className="space-y-1 text-xs text-muted-foreground">{label}<Input name={name} type="number" step="any" required defaultValue={value} disabled={disabled} /></label>
        ))}
      </div>
      <Button type="submit" variant="secondary" className="w-full" disabled={disabled}>Apply position</Button>
    </form>}
    <div className="mt-3 flex gap-2">
      <Button type="button" variant="outline" className="flex-1" onClick={add} disabled={disabled || !selected || placements.length >= 24}>Add copy</Button>
      <Button type="button" variant="outline" className="flex-1" onClick={remove} disabled={disabled || placements.length <= 1}>Remove</Button>
    </div>
    <p className="mt-3 text-xs text-muted-foreground">Copies start at the original position. Set new coordinates to move them.</p>
    <Button type="button" className="mt-4 w-full" onClick={save} disabled={disabled}>Save layout</Button>
    <p className="mt-2 min-h-5 text-xs text-muted-foreground" role="status">{status}</p>
  </section>;
}