import {createServerFn} from '@tanstack/react-start';
import {z} from 'zod';
import {requireUser} from '@/lib/auth-middleware';
import {ASSET_BY_ID} from '@/lib/assetCatalog';
import {modelFile} from '@/lib/modelFile.server';
export const downloadAsset=createServerFn({method:'POST'}).middleware([requireUser]).validator(z.object({purchaseId:z.string().min(1).max(100),assetId:z.string().min(1).max(64)})).handler(async({data,context})=>{
 const p=await context.getBase44().entities.Purchase.get(data.purchaseId), u=context.user;
 if(!(p.buyer_user_id?p.buyer_user_id===u.id:!!u.email&&p.buyer_email===u.email)||p.status!=='paid'||!p.granted||!Object.hasOwn(ASSET_BY_ID,data.assetId)||!p.asset_ids?.includes(data.assetId))throw new Error('This model is not available for download.');
 return modelFile(data.assetId,p.model_accent,p.licence);
});