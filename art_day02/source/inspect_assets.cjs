const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'asset_manifest.json'),'utf8'));
const results=[];
for(const a of manifest.assets){
 const b=fs.readFileSync(path.join(root,a.file_glb));if(b.readUInt32LE(0)!==0x46546c67)throw Error(a.id+' invalid GLB');const j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 const rootNode=j.nodes.find(n=>n.name===a.id);if(!rootNode)throw Error('Missing root '+a.id);
 if(rootNode.translation&&rootNode.translation.some(v=>Math.abs(v)>.0001))throw Error('Nonzero exported root '+a.id);
 for(const part of a.animated_parts)if(!j.nodes.find(n=>n.name===part.node))throw Error('Missing animation pivot '+part.node);
 let triangles=0;for(const m of j.meshes||[])for(const p of m.primitives)triangles+=(p.indices!=null?j.accessors[p.indices].count:j.accessors[p.attributes.POSITION].count)/3;
 const colors=(j.materials||[]).map(m=>m.pbrMetallicRoughness?.baseColorFactor||[1,1,1,1]);if(colors.every(c=>c.slice(0,3).every(x=>x===0)))throw Error('Lost material colors '+a.id);
 if(!fs.existsSync(path.join(root,a.file_fbx)))throw Error('Missing FBX '+a.id);
 results.push({id:a.id,rootAtOrigin:true,pivots:a.animated_parts.map(p=>p.node),triangles,bytes:b.length});
}
const report={date:'2026-11-24',assets:results.length,checks:'GLB header, identity origin, expected pivot nodes, material colors and companion FBX',results};fs.writeFileSync(path.join(root,'docs/model_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
