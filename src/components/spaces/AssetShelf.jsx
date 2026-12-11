import { Link } from '@tanstack/react-router';
import { offersFor } from '@/lib/assetOffers';
import { assetLabel } from '@/lib/assetCatalog';
import BuyButton from '@/components/payments/BuyButton';
import { useAssetCatalog } from '@/hooks/useAssetCatalog';
export default function AssetShelf({space,access}) {
 const catalog=useAssetCatalog();
 const offers=offersFor(space.scene,catalog);
 return <section><p className="mono-label">Asset shop</p><h2 className="mt-2 text-xl font-semibold">Inside this space</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">Explore freely. Buy only the models you want, delivered as individual GLB files.</p>{offers.length===0&&<p className="mt-5 rounded-lg border p-3 text-sm text-muted-foreground">No assets are priced for sale yet.</p>}{offers.map(offer=><div key={offer.id} className="mt-4 border-t pt-4"><div className="flex items-baseline justify-between gap-2"><h3 className="text-sm font-semibold">{offer.title}</h3><span className="font-mono text-sm">${(offer.cents/100).toFixed(2)}</span></div>{offer.id==='bundle'&&<p className="my-1 text-xs text-muted-foreground">{offer.assets.map(id=>assetLabel(catalog,id)).join(' · ')}</p>}<div className="mt-2">{offer.assets.every(id=>access.assets?.includes(id))?<Link to="/library" className="text-sm text-primary">Owned · Open library</Link>:<BuyButton space={space} offer={offer} disabledReason={access.isOwner?'This is your own listing.':undefined}/>}</div></div>)}</section>;
}