const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../art_v3'),manifest=JSON.parse(fs.readFileSync(path.join(root,'asset_manifest.json'))),results=[];
for(const a of manifest.assets){
 const bytes=fs.readFileSync(path.join(root,a.file_glb));assert.equal(bytes.readUInt32LE(0),0x46546c67);
 const j=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12))),roots=j.scenes[j.scene||0].nodes.map(i=>j.nodes[i]);
 assert.equal(roots.length,1,a.id+' has stray scene roots: '+roots.map(r=>r.name).join(','));assert.equal(roots[0].name,a.id);
 assert(!roots[0].translation||roots[0].translation.every(v=>Math.abs(v)<.0001),a.id+' root origin');
 for(const part of a.animated_parts)assert(j.nodes.some(n=>n.name===part.node),a.id+' missing pivot '+part.node);
 assert(fs.statSync(path.join(root,a.file_fbx)).size>1000);
 assert(j.materials.some(m=>m.pbrMetallicRoughness?.baseColorFactor?.slice(0,3).some(c=>c>0)));
 let triangles=0;for(const m of j.meshes)for(const p of m.primitives)triangles+=(p.indices!=null?j.accessors[p.indices].count:j.accessors[p.attributes.POSITION].count)/3;
 results.push({id:a.id,triangles,bytes:bytes.length,dimensions:a.dimensions_unity,renderers:a.renderers});
}
const report={date:'2026-11-26',assets:results.length,checks:'Only expected root exported, origin, original animation pivots, nonzero material colors, GLB/FBX pairs',results};
fs.writeFileSync(path.join(root,'docs/model_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
