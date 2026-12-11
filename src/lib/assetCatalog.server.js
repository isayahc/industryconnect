export async function loadAssetCatalog(base44) {
  const catalog = {};
  let cursor;
  do {
    const page = await base44.entities.Asset.list({ sort: 'sort_order', limit: 50, cursor });
    for (const { key, label, footprint, parts } of page.items) {
      if (/^[a-z0-9][a-z0-9-]{0,63}$/.test(key) && key !== 'bundle' && !Object.hasOwn(catalog, key)) {
        catalog[key] = { key, label, footprint, parts };
      }
    }
    cursor = page.has_more ? page.next_cursor : undefined;
  } while (cursor);
  return catalog;
}

export async function findCatalogAsset(base44, key) {
  const { items } = await base44.entities.Asset.filter({ key }, { sort: 'sort_order', limit: 1 });
  return items[0];
}