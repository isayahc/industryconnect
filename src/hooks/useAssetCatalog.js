import { getRouteApi } from '@tanstack/react-router';

const root = getRouteApi('__root__');
export function useAssetCatalog() {
  return root.useLoaderData();
}