// Bake walk-level solid bounds from the exact gate GLB used by the renderer.
// Keep arch openings hollow and separately represent open/closed door leaves.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const I=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mul(a,b){const c=Array(16).fill(0);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c;}
function trs(t=[0,0,0],q=[0,0,0,1],s=[1,1,1]){const[x,y,z,w]=q;return[(1-2*y*y-2*z*z)*s[0],(2*x*y+2*w*z)*s[0],(2*x*z-2*w*y)*s[0],0,(2*x*y-2*w*z)*s[1],(1-2*x*x-2*z*z)*s[1],(2*y*z+2*w*x)*s[1],0,(2*x*z+2*w*y)*s[2],(2*y*z-2*w*x)*s[2],(1-2*x*x-2*y*y)*s[2],0,...t,1];}
const rot=a=>trs([0,0,0],[0,Math.sin(a/2),0,Math.cos(a/2)]);
const point=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[i+4]*p[1]+m[i+8]*p[2]+m[i+12]);
const buffer=fs.readFileSync(path.join(root,'art_v4/models/ENV_GATE_5M.glb')),jl=buffer.readUInt32LE(12),g=JSON.parse(buffer.subarray(20,20+jl).toString()),bin=20+jl+8;
function positions(index){const a=g.accessors[index],v=g.bufferViews[a.bufferView];assert.equal(a.componentType,5126);const result=[];for(let i=0;i<a.count;i++){const offset=bin+(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||12);result.push([0,4,8].map(k=>buffer.readFloatLE(offset+k)));}return result;}
const placements=read('art_v6/scene_placements.json').placements.filter(p=>p.asset==='ENV_GATE_5M'),boxes=[];
for(const p of placements)for(const open of [false,true]){
 if(p.id!=='SC02_ExitGate'&&!open)continue;
 const s=p.scale_blender,world=mul(trs(p.position_unity,[0,0,0,1],[s[0],s[2],-s[1]]),rot(p.rotation_blender_z));
 const jambs=[[],[]];
 function walk(index,parent,hinged=false){const n=g.nodes[index];let local=n.matrix||trs(n.translation,n.rotation,n.scale);if((n.name||'').startsWith('DoorHinge')){hinged=true;if(open)local=mul(local,rot(n.name.endsWith('L')?-Math.PI/2:Math.PI/2));}
  const m=mul(parent,local),solid=/^(GateMasonryJamb|StoneJambFoot|StoneArchUpright|LongBatteredButtress|ArchedDoorLeaf)/.test(n.name||'');
  // Production exports batch static masonry by material, so recover the two
  // jamb footprints from their walk-level vertices rather than a whole-gate AABB.
  if(open&&n.mesh!=null&&/^V3_ENV_GATE_5M_MAT_(wall|stone)$/.test(n.name||''))for(const pr of g.meshes[n.mesh].primitives)for(const v of positions(pr.attributes.POSITION).map(v=>point(m,v)))if(v[1]<2.1)jambs[v[0]<p.position_unity[0]?0:1].push(v);
  if(solid&&n.mesh!=null&&(hinged||open)){
   const vertices=g.meshes[n.mesh].primitives.flatMap(pr=>positions(pr.attributes.POSITION).map(v=>point(m,v))),min=[0,1,2].map(i=>Math.min(...vertices.map(v=>v[i]))),max=[0,1,2].map(i=>Math.max(...vertices.map(v=>v[i])));
   assert(min[1]<2.1,'Gate proxy must reach walk level');
   const condition=hinged&&p.id==='SC02_ExitGate'?(open?'courtOpen':'courtClosed'):'';
   boxes.push({id:p.id+'/'+n.name+(condition?'/'+condition:''),gate:p.id,sourceNode:n.name,condition,padding:.42,pos:min.map((v,i)=>+(v+max[i]).toFixed(6)/2),size:min.map((v,i)=>+(max[i]-v).toFixed(6))});
  }
  for(const child of n.children||[])walk(child,m,hinged);
 }
 for(const index of g.scenes[g.scene||0].nodes)walk(index,world);
 if(open)for(let side=0;side<2;side++){
  const vertices=jambs[side];assert(vertices.length>0,'Both model jambs must be present');
  const min=[0,1,2].map(i=>Math.min(...vertices.map(v=>v[i]))),max=[0,1,2].map(i=>Math.max(...vertices.map(v=>v[i])));
  boxes.push({id:p.id+'/Masonry'+side,gate:p.id,sourceNode:'WalkLevelMasonry',condition:'',padding:.42,pos:min.map((v,i)=>+(v+max[i]).toFixed(6)/2),size:min.map((v,i)=>+(max[i]-v).toFixed(6))});
 }
}
const layout=read('source/layout.json');layout.architectureColliders=boxes;layout.architectureReplaces=['GATE02_Door'];
for(const p of ['source/layout.json','unity/Assets/ArtDay01/layout.json'])fs.writeFileSync(path.join(root,p),JSON.stringify(layout,null,2));
fs.writeFileSync(path.join(root,'source/layout.js'),'window.YANJING='+JSON.stringify(layout)+';\n');
fs.writeFileSync(path.join(root,'docs/gate_collision.json'),JSON.stringify({source:'art_v4/models/ENV_GATE_5M.glb',characterClearance:.42,boxes},null,2));
console.log('GATE_COLLISION_BAKED',boxes.length,'model-derived solids');
