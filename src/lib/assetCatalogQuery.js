import { createServerFn } from '@tanstack/react-start';
import { loadAssetCatalog } from '@/lib/assetCatalog.server';

export const getAssetCatalog = createServerFn({ method: 'GET' })
  .handler(({ context }) => loadAssetCatalog(context.getBase44()));