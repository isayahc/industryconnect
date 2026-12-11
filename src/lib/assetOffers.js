import { assetLabel } from '@/lib/assetCatalog';
export const placedAssets = (scene, catalog) => [...new Set((Array.isArray(scene?.placements) ? scene.placements : []).map(p => p?.asset).filter(id => Object.hasOwn(catalog, id)))];
export function offersFor(scene, catalog) {
  const ids = placedAssets(scene, catalog), prices = scene?.offers || {};
  return [...ids.map(id=>({id,title:assetLabel(catalog, id),assets:[id]})), ...(ids.length>1?[{id:'bundle',title:'Full asset bundle',assets:ids}]:[])].map(item=>({...item,cents:Math.round(Number(prices[item.id])*100)})).filter(item=>Number.isSafeInteger(item.cents)&&item.cents>=50&&item.cents<=10000000);
}