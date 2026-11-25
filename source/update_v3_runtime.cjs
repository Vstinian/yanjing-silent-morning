const fs=require('fs'),path=require('path');const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8'),write=(p,s)=>fs.writeFileSync(path.join(root,p),s);
let src=read('source/art_models.js');
// Split large merged ink meshes at triangle boundaries, preserving 16-bit WebGL support.
src=src.replace("return{groups,batches:[...batches.values()]};",`return{groups,batches:[...batches.values()].flatMap(b=>{
 if(b.vertices.length/6<=60000)return[b];
 let out=[],map=new Map(),chunk={...b,vertices:[],indices:[]};
 const flush=()=>{if(chunk.indices.length)out.push(chunk);chunk={...b,vertices:[],indices:[]};map=new Map();};
 for(let t=0;t<b.indices.length;t+=3){if(map.size>59996)flush();for(let j=0;j<3;j++){let old=b.indices[t+j];if(!map.has(old)){map.set(old,map.size);chunk.vertices.push(...b.vertices.slice(old*6,old*6+6));}chunk.indices.push(map.get(old));}}flush();return out;
 })};`);
src=src.replace("ink=(material.name||'').includes('ink')","ink=/ink|hatch/.test(material.name||'')");
const fragment=`precision highp float;
#extension GL_OES_standard_derivatives : enable
uniform vec3 uColor;uniform float uInk,uWhite;varying vec3 normal,world;
void main(){vec3 N=normalize(normal);float n=dot(N,normalize(vec3(-.5,.8,-.35)));
 vec3 base=uWhite>.5&&uInk<.5?vec3(.78,.80,.82):uColor;
 if(uInk>.5){gl_FragColor=vec4(base,1.);return;}
 float shade=n>.5?1.:n>.05?.86:.68;vec3 color=base*shade;
 if(n<.05)color=mix(color,vec3(.43,.55,.64)*base,.14);
 float coord=abs(N.y)>.7?(world.x+world.z)*.8:abs(N.x)>abs(N.z)?world.y+world.z*.16:world.y+world.x*.10;
 float phase=coord*14.,footprint=max(fwidth(phase),.008),distanceToLine=min(fract(phase),1.-fract(phase));
 float stroke=1.-smoothstep(.035,.035+footprint,distanceToLine),fade=1.-smoothstep(.32,.85,footprint);
 float weight=abs(N.y)>.92?0.:n>.5?.035:n>.05?.15:.36;color=mix(color,vec3(.16,.24,.29),stroke*fade*weight);
 gl_FragColor=vec4(color,1.);
}`.replace('precision highp float;\n#extension GL_OES_standard_derivatives : enable','#extension GL_OES_standard_derivatives : enable\nprecision highp float;');
if(!src.includes('gl.getExtension("OES_standard_derivatives");'))src=src.replace('const compile=(type,s)=>','gl.getExtension("OES_standard_derivatives");const compile=(type,s)=>');
src=src.replace(/compile\(gl.FRAGMENT_SHADER,`[^`]+`\)/,'compile(gl.FRAGMENT_SHADER,`'+fragment+'`)');
src=src.replace("if(state.camIndex===2&&(p.id==='SC02_ExitGate'||p.id.startsWith('SC02_BackWall')||p.id.startsWith('SC03_SideWall_13')))continue;",'if(p.visible_camera_mask!=null&&!(p.visible_camera_mask&(1<<state.camIndex)))continue;');
write('source/art_models.js',src);
let preview=read('source/preview.js');
preview=preview.replace('if(original)original.position=c.position;','if(original){original.position=c.position;original.target=c.target||original.target;original.ortho=c.ortho||original.ortho;}');
if(!preview.includes('palette)Object.assign'))preview=preview.replace('const norm=v=>','if(integratedArt&&window.YANJING_ART_LAYOUT.palette)Object.assign(D.colors,window.YANJING_ART_LAYOUT.palette);\nconst norm=v=>');
if(!preview.includes("find(o=>o.id==='GATE03_Door').mat='wood'"))preview=preview.replace('const norm=v=>',"if(integratedArt)D.objects.find(o=>o.id==='GATE03_Door').mat='wood';\nconst norm=v=>");
preview=preview.replace('gl.clearColor(.514,.812,.82,1)','gl.clearColor(.651,.765,.812,1)');
preview=preview.replaceAll('第二天模型已接入','V3 高城门 · 细排线模型');
write('source/preview.js',preview);
// Larger merged GLB primitives use the standard desktop WebGL index extension in the model viewer.
if(fs.existsSync(path.join(root,'art_v3/source/viewer.js'))){
 let viewer=read('art_v3/source/viewer.js');
 viewer=viewer.replace("if(Math.max(...indices)>65535)throw Error('Mesh requires larger index buffer');","let wide=indices.some(i=>i>65535);if(wide&&!gl.getExtension('OES_element_index_uint'))throw Error('This detailed model needs 32-bit WebGL indices');");
 viewer=viewer.replace('new Uint16Array(indices)','wide?new Uint32Array(indices):new Uint16Array(indices)');
 viewer=viewer.replace('draws.push({vertices:vb,indices:ib,count:indices.length,','draws.push({vertices:vb,indices:ib,indexType:wide?gl.UNSIGNED_INT:gl.UNSIGNED_SHORT,count:indices.length,');
 viewer=viewer.replace('p.count,gl.UNSIGNED_SHORT,0','p.count,p.indexType,0');
 write('art_v3/source/viewer.js',viewer);
}
console.log('V3_RUNTIME_RENDERERS_UPDATED');
