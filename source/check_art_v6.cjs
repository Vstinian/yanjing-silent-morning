// V6 uses the approved palette and the actual replacement GLB foundation.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');let calls=0;const constants={};
const gl=new Proxy({createBuffer:()=>({}),createShader:()=>({}),createProgram:()=>({}),getShaderParameter:()=>true,getProgramParameter:()=>true,getAttribLocation:()=>0,getUniformLocation:(_,n)=>n,drawElements:()=>calls++,uniformMatrix4fv:(_,__,matrix)=>assert([...matrix].every(Number.isFinite),'Finite matrix')},{get:(o,k)=>o[k]||(typeof k==='string'&&k===k.toUpperCase()?(constants[k]??=Object.keys(constants).length+1):()=>{})});
const sandbox={console,Float32Array,Uint8Array,Uint16Array,DataView,TextDecoder,Math,Set,Map,atob:s=>Buffer.from(s,'base64').toString('binary')};sandbox.window=sandbox;vm.createContext(sandbox);
for(const f of['art_v4/source/assets_data.js','art_v6/source/assets_patch.js','characters/painter/assets.js','characters/painter/runtime.js','source/art_layout.js','source/art_backdrops.js','source/visual_style.js','source/art_models.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),sandbox);
const r=new sandbox.YanjingArtRenderer(gl,sandbox.ART_DAY02,sandbox.YANJING_ART_LAYOUT.placements);
assert.equal(Object.keys(r.models).length,14);
assert.equal(Object.keys(r.models.CHR_PAINTER.groups).filter(k=>k.startsWith('Painter_')).length,16);
for(const[id,group]of[['ENV_GATE_5M','DoorHinge_L'],['PROP_WINDWHEEL','Rotor_Pivot'],['PROP_BELL_SMALL','BellBody_Pivot'],['ENV_BELLTOWER','TowerBell_Pivot']])assert(r.models[id].groups[group]);
assert(r.rockReady,'Flat rock surfaces need no albedo texture');
const matrix=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),state={camIndex:0,white:false,bridge01:false,wind:false,bell:false,route:'',completed:false,lion:[0,0,36.5],lionState:'sleep',clock:0,cubClock:0};
r.render(matrix,state);const baseline=calls;assert(baseline>0&&baseline<500);calls=0;r.render(matrix,{...state,bridge01:true});assert(calls>baseline);calls=0;r.render(matrix,{...state,camIndex:2});assert(calls<baseline);
const nearRoof=r.models.ENV_GATE_5M.batches.find(b=>b.color.every((v,i)=>Math.abs(v-[72,84,109][i]/255)<.001));assert(nearRoof,'Runtime roof matches shared V6 palette');
assert.equal(sandbox.YANJING_ART_LAYOUT.version,'v6-flat-mountain-city');assert.equal(sandbox.YANJING_BACKDROPS.frames.length,3);
const revision=JSON.parse(fs.readFileSync(path.join(root,'art_v6/docs/model_revision.json')));assert(revision.flattenedRockFaces>400&&revision.foundationBottom===-52);
calls=0;r.render(matrix,{...state,player:[0,0,0],avatar:new sandbox.PainterMotion().update(.016,[0,0,0],false,false,0)});assert(calls>baseline,'Painter adds actual visible mesh batches');assert(r.models.CHR_PAINTER.batches.every(b=>!b.double),'Inverted outlines require backface culling');
const report={date:'2026-11-27',passed:11,baselineDrawCalls:baseline,checks:['14 actual models decode including new painter and replacement foundation','Painter has sixteen hierarchical joints','Animated door, wind and bell pivots retained','Flat surfaces do not require old tiled albedo','Finite visible/dynamic model matrices','Draw calls below 500','Real bridge adds geometry','Final camera cutaway retained','Shared approved palette used in real GLB batches','510 rock faces flattened without raising playable floor','Actual painter renders with correct contour culling']};
fs.writeFileSync(path.join(root,'art_v6/docs/model_validation.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));

