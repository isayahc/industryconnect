export function assetLabel(catalog, key) {
  return catalog[key]?.label || key;
}