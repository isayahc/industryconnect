import { placedAssets } from '@/lib/assetOffers';
import { assetLabel } from '@/lib/assetCatalog';
import { useAssetCatalog } from '@/hooks/useAssetCatalog';
export default function AssetPricing({scene,onChange}) {
 const catalog=useAssetCatalog();
 const ids=placedAssets(scene,catalog);
 return <section className="panel p-5"><p className="mono-label">Asset pricing</p><h2 className="mt-2 text-lg font-semibold">Shop this space</h2><p className="mt-1 text-xs text-muted-foreground">The space is free to explore. Set a price of $0.50 or more to sell a model, or leave it blank for display only. A bundle includes one of every placed model.</p><div className="mt-4 space-y-2">{[...ids,...(ids.length>1?['bundle']:[])].map(id=><label key={id} className="flex items-center justify-between gap-2 border-t py-2 text-sm"><span>{id==='bundle'?'Full asset bundle (optional)':assetLabel(catalog,id)}</span><span>$ <input className="w-24 rounded-md border bg-background px-2 py-1" type="number" min="0.50" step="0.01" placeholder="Not listed" value={scene.offers?.[id]??''} onChange={e=>onChange({...scene,offers:{...scene.offers,[id]:e.target.value}})}/></span></label>)}{!ids.length&&<p className="text-sm">Place a catalog asset to price it here.</p>}</div></section>;
}