import { Link } from '@tanstack/react-router';
import { Box } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import BuyButton from '@/components/payments/BuyButton';
import { useAssetCatalog } from '@/hooks/useAssetCatalog';
import { offersFor } from '@/lib/assetOffers';

export default function AssetDetailsDialog({ space, selection, access, onClose }) {
  const catalog = useAssetCatalog();
  const asset = catalog[selection.assetId];
  const offers = space.status === 'published' ? offersFor(space.scene, catalog) : [];
  const offer = offers.find(({ id }) => id === selection.assetId);
  const inBundle = offers.some(({ id, assets }) => id === 'bundle' && assets.includes(selection.assetId));
  const owned = access.assets?.includes(selection.assetId);
  const availability = space.status !== 'published'
    ? 'This space isn’t published, so its assets can’t be purchased.'
    : inBundle
      ? 'This asset is only available as part of the Full asset bundle in the asset shop.'
      : 'The creator hasn’t listed this asset for sale, either individually or in a bundle.';

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent portalContainer={selection.container} className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl bg-card" onCloseAutoFocus={(event) => {
        event.preventDefault();
        selection.trigger?.focus({ preventScroll: true });
      }}>
        <div className="flex size-11 items-center justify-center rounded-xl border bg-primary/10 text-primary"><Box size={22} aria-hidden="true" /></div>
        <div>
          <p className="mono-label mb-2">3D asset</p>
          <DialogTitle className="text-2xl">{asset?.label || selection.assetId}</DialogTitle>
          <DialogDescription className="mt-2">From {space.title}{space.creator_name ? ` by ${space.creator_name}` : ''}.</DialogDescription>
        </div>
        {asset && <dl className="grid grid-cols-2 gap-3 rounded-xl border bg-background/60 p-4 text-sm">
          <div><dt className="mono-label">File format</dt><dd className="mt-1">GLB</dd></div>
          <div><dt className="mono-label">Licence</dt><dd className="mt-1">{space.licence || 'Studio licence'}</dd></div>
        </dl>}
        {owned ? <Link to="/library" className="text-sm font-semibold text-primary hover:underline">Owned · Open library</Link> : offer ? (
          <div>
            <div className="mb-3 flex items-center justify-between"><span className="mono-label">Price</span><span className="font-mono text-lg">${(offer.cents / 100).toFixed(2)}</span></div>
            <BuyButton space={space} offer={offer} disabledReason={access.isOwner ? 'This is your own listing.' : undefined} />
          </div>
        ) : <p className="text-sm text-muted-foreground">{availability}</p>}
      </DialogContent>
    </Dialog>
  );
}