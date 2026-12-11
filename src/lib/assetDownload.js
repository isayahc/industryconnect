import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireUser} from '@/lib/auth-middleware';
import {findCatalogAsset} from '@/lib/assetCatalog.server';
import {modelFile} from '@/lib/modelFile.server';
export const downloadAsset=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({purchaseId:z.string().min(1).max(100),assetId:z.string().min(1).max(64)})).handler(async({data,context})=>{
 const base44=context.getBase44(), u=context.user;
 const p=await base44.entities.Purchase.get(data.purchaseId);
 if(!(p.buyer_user_id?p.buyer_user_id===u.id:!!u.email&&p.buyer_email===u.email)||p.status!=='paid'||!p.granted||!p.asset_ids?.includes(data.assetId))throw new Error('This model is not available for download.');
 const asset=await findCatalogAsset(base44,data.assetId);
 if(!asset)throw new Error('This model is not available for download.');
 return modelFile(asset,p.model_accent,p.licence);
});