import { Buffer } from 'node:buffer';
import { buildAsset, disposeTree } from '@/lib/sceneGeometry';

// A model file contains only the selected catalog mesh, never rooms or other placements.
export function modelFile(asset, accent, licence) {
 const id=asset.key;
 const model=buildAsset(asset,accent), chunks=[], materials=[], primitives=[], accessors=[], bufferViews=[];
 let offset=0;
 function attribute(attr,extra={}) {
   const bytes=Buffer.from(attr.array.buffer,attr.array.byteOffset,attr.array.byteLength);
   bufferViews.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target:34962}); chunks.push(bytes);offset+=bytes.length;
   return accessors.push({bufferView:bufferViews.length-1,componentType:5126,count:attr.count,type:'VEC3',...extra})-1;
 }
 model.updateMatrixWorld(true);
 model.traverse(node=>{if(!node.isMesh)return;
   const geo=node.geometry.index?node.geometry.toNonIndexed():node.geometry.clone(); geo.applyMatrix4(node.matrixWorld);geo.computeBoundingBox();
   const m=node.material; const material=materials.push({pbrMetallicRoughness:{baseColorFactor:[...m.color.toArray(),1],roughnessFactor:m.roughness,metallicFactor:m.metalness},emissiveFactor:m.emissive.toArray()})-1;
   primitives.push({attributes:{POSITION:attribute(geo.attributes.position,{min:geo.boundingBox.min.toArray(),max:geo.boundingBox.max.toArray()}),NORMAL:attribute(geo.attributes.normal)},material});geo.dispose();
 });disposeTree(model);
 const json=Buffer.from(JSON.stringify({asset:{version:'2.0',extras:{licence}},scene:0,scenes:[{nodes:[0]}],nodes:[{name:id,mesh:0}],meshes:[{primitives}],buffers:[{byteLength:offset}],bufferViews,accessors,materials}));
 const jlen=Math.ceil(json.length/4)*4,total=28+jlen+offset,result=Buffer.alloc(total);result.write('glTF');result.writeUInt32LE(2,4);result.writeUInt32LE(total,8);result.writeUInt32LE(jlen,12);result.write('JSON',16);result.fill(32,20,20+jlen);json.copy(result,20);result.writeUInt32LE(offset,20+jlen);result.writeUInt32LE(0x004e4942,24+jlen);Buffer.concat(chunks).copy(result,28+jlen);return result.toString('base64');
}