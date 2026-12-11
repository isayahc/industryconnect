import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireUser } from '@/lib/auth-middleware';
import { assetDraftSchema } from '@/lib/assetDraftSchema';

function adminEntities(context) {
  if (context.user.role !== 'admin') throw Object.assign(new Error('Admins only.'), { status: 403 });
  return context.getBase44().entities;
}

export const listAssetDrafts = createServerFn({ method: 'GET' }).middleware([requireUser])
  .validator(z.object({ cursor: z.string().max(4096).optional() }))
  .handler(({ data, context }) => adminEntities(context).AssetDraft.filter({ status: 'pending' }, { sort: '-created_date', limit: 20, cursor: data.cursor }));

export const reviewAssetDraft = createServerFn({ method: 'POST' }).middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(100), decision: z.enum(['approved', 'rejected']) }))
  .handler(async ({ data, context }) => {
    const { Asset, AssetDraft } = adminEntities(context);
    const draft = await AssetDraft.get(data.id);
    if (draft.status === data.decision) return { ok: true };
    if (draft.status !== 'pending') throw new Error('This draft has already been reviewed.');
    if (data.decision === 'approved') {
      const asset = assetDraftSchema.parse(draft);
      if (await Asset.count({ key: asset.key })) throw new Error('A live asset already uses this key. Existing assets are never overwritten.');
      await Asset.create({ ...asset, sort_order: 1000 });
    }
    await AssetDraft.update(draft.id, { status: data.decision });
    return { ok: true };
  });