import { ASSET_BY_ID, assetLabel } from '@/lib/assetCatalog';
export const placedAssets = scene => [...new Set((scene?.placements || []).map(p=>p.asset).filter(id=>Object.hasOwn(ASSET_BY_ID,id)))];
export function offersFor(scene) {
  const ids = placedAssets(scene), prices = scene?.offers || {};
  return [...ids.map(id=>({id,title:assetLabel(id),assets:[id]})), ...(ids.length>1?[{id:'bundle',title:'Full asset bundle',assets:ids}]:[])].map(item=>({...item,cents:Math.round(Number(prices[item.id])*100)})).filter(item=>Number.isSafeInteger(item.cents)&&item.cents>=50&&item.cents<=10000000);
}