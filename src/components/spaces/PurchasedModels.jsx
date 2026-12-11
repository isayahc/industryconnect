import {useState} from 'react';
import {useServerFn} from '@tanstack/react-start';
import {downloadAsset} from '@/lib/assetDownload';
import {assetLabel} from '@/lib/assetCatalog';
import {useAssetCatalog} from '@/hooks/useAssetCatalog';
export default function PurchasedModels({purchase:p}){
 const catalog=useAssetCatalog();
 const get=useServerFn(downloadAsset),[busy,setBusy]=useState(''),[error,setError]=useState('');
 async function save(id){setBusy(id);setError('');try{const data=await get({data:{purchaseId:p.id,assetId:id}});const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'model/gltf-binary'}));const a=document.createElement('a');a.href=url;a.download=`${id}.glb`;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}catch(e){setError(e.message||'Download failed.');}finally{setBusy('');}}
 return <article className="panel p-5"><p className="mono-label">{p.product_id==='bundle'?'Asset bundle':'Individual asset'}</p><h2 className="mt-2 text-lg font-semibold">{p.product_title}</h2><p className="mt-1 text-sm text-muted-foreground">{p.space_title} · {p.licence}</p><div className="mt-4 divide-y border-t">{p.asset_ids.map(id=><button key={id} disabled={!!busy} onClick={()=>save(id)} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm"><span>{assetLabel(catalog,id)}</span><span className="text-xs text-primary">{busy===id?'Preparing…':'Download GLB'}</span></button>)}</div>{error&&<p role="alert" className="text-sm text-destructive">{error}</p>}</article>;
}