/* Actual Day 02 GLB meshes, batched by material and articulated part.
   The preview's existing collision/route state remains authoritative. */
(()=>{'use strict';
const I=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function mul(a,b){let c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c;}
function trs(t=[0,0,0],q=[0,0,0,1],s=[1,1,1]){let[x,y,z,w]=q,x2=2*x,y2=2*y,z2=2*z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2;return new Float32Array([(1-yy-zz)*s[0],(xy+wz)*s[0],(xz-wy)*s[0],0,(xy-wz)*s[1],(1-xx-zz)*s[1],(yz+wx)*s[1],0,(xz+wy)*s[2],(yz-wx)*s[2],(1-xx-yy)*s[2],0,...t,1]);}
function rot(axis,a){return trs([0,0,0],[axis[0]*Math.sin(a/2),axis[1]*Math.sin(a/2),axis[2]*Math.sin(a/2),Math.cos(a/2)]);}
function transform(m,p,n=false){let v=[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+(n?0:m[12]),m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+(n?0:m[13]),m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+(n?0:m[14])];if(n){let l=Math.hypot(...v)||1;v=v.map(x=>x/l);}return v;}
const srgb=v=>v<=.0031308?v*12.92:1.055*Math.pow(v,1/2.4)-.055;
const parts=new Set(['Rotor_Pivot','Flag_Pivot','BellBody_Pivot','TowerBell_Pivot','DoorHinge_L','DoorHinge_R']);
function decode(base64){let raw=atob(base64),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);let dv=new DataView(bytes.buffer),jl=dv.getUint32(12,true),j=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+jl))),bin=20+jl+8;
 function acc(ai){let a=j.accessors[ai],b=j.bufferViews[a.bufferView],n={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],size={5121:1,5123:2,5125:4,5126:4}[a.componentType],step=b.byteStride||n*size,start=bin+(b.byteOffset||0)+(a.byteOffset||0),out=[];for(let i=0;i<a.count;i++)for(let k=0;k<n;k++){let p=start+i*step+k*size;out.push(a.componentType===5126?dv.getFloat32(p,true):a.componentType===5125?dv.getUint32(p,true):a.componentType===5123?dv.getUint16(p,true):dv.getUint8(p));}return out;}
 let batches=new Map(),groups={static:I()};
 function walk(index,world,parentRelative,group){let n=j.nodes[index],local=n.matrix?new Float32Array(n.matrix):trs(n.translation,n.rotation,n.scale),w=mul(world,local),relative=mul(parentRelative,local);if(parts.has(n.name)){group=n.name;groups[group]=w;relative=I();}
  if(n.mesh!=null)for(let primitive of j.meshes[n.mesh].primitives){if(primitive.mode!=null&&primitive.mode!==4)continue;let material=j.materials[primitive.material]||{},color=(material.pbrMetallicRoughness?.baseColorFactor||[1,1,1,1]).slice(0,3).map(srgb),ink=/ink|hatch/.test(material.name||''),key=group+'/'+primitive.material,positions=acc(primitive.attributes.POSITION),normals=acc(primitive.attributes.NORMAL),indices=primitive.indices!=null?acc(primitive.indices):Array.from({length:positions.length/3},(_,i)=>i),b=batches.get(key);
   if(!b){b={group,color,ink,background:/MAT_bg_/.test(material.name||''),rock:/MAT_(rock|strata)/.test(material.name||''),double:!!material.doubleSided,vertices:[],indices:[]};batches.set(key,b);}let offset=b.vertices.length/6;
   for(let i=0;i<positions.length;i+=3)b.vertices.push(...transform(relative,positions.slice(i,i+3)),...transform(relative,normals.slice(i,i+3),true));for(const i of indices)b.indices.push(i+offset);
  }
  for(let c of n.children||[])walk(c,w,relative,group);
 }
 for(let r of j.scenes[j.scene||0].nodes)walk(r,I(),I(),'static');return{groups,batches:[...batches.values()].flatMap(b=>{
 if(b.vertices.length/6<=60000)return[b];
 let out=[],map=new Map(),chunk={...b,vertices:[],indices:[]};
 const flush=()=>{if(chunk.indices.length)out.push(chunk);chunk={...b,vertices:[],indices:[]};map=new Map();};
 for(let t=0;t<b.indices.length;t+=3){if(map.size>59996)flush();for(let j=0;j<3;j++){let old=b.indices[t+j];if(!map.has(old)){map.set(old,map.size);chunk.vertices.push(...b.vertices.slice(old*6,old*6+6));}chunk.indices.push(map.get(old));}}flush();return out;
 })};
}
class YanjingArtRenderer {
 constructor(gl,pack,placements){this.gl=gl;this.placements=placements;this.models={};this.drawCalls=0;this.lastBell=false;this.bellAt=-100;this.lastComplete=false;this.completeAt=-100;this.rockReady=false;
  this.rockTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.rockTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([165,173,162,255]));
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  if(typeof Image!=='undefined'&&window.YANJING_BACKDROPS?.rockTexture){const image=new Image();image.onload=()=>{gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.rockTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);if((image.naturalWidth&(image.naturalWidth-1))===0&&(image.naturalHeight&(image.naturalHeight-1))===0){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}this.rockReady=true;};image.src=window.YANJING_BACKDROPS.rockTexture;}
  gl.getExtension("OES_standard_derivatives");const compile=(type,s)=>{let sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};let p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,`attribute vec3 aPosition,aNormal;uniform mat4 uVP,uModel;varying vec3 normal,world;void main(){vec4 p=uModel*vec4(aPosition,1.);world=p.xyz;normal=normalize(mat3(uModel)*aNormal);gl_Position=uVP*p;}`));gl.attachShader(p,compile(gl.FRAGMENT_SHADER,`#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec3 uColor;uniform float uInk,uWhite,uBackground,uRock,uRockReady;uniform sampler2D uRockTex;varying vec3 normal,world;
void main(){vec3 N=normalize(normal);float n=dot(N,normalize(vec3(-.5,.8,-.35)));
 vec3 base=uWhite>.5&&uInk<.5?vec3(.78,.80,.82):uColor;
 if(uInk>.5){gl_FragColor=vec4(base,1.);return;}
 float shade=uBackground>.5?(n>.5?1.:n>.05?.97:.88):(n>.5?1.:n>.05?.86:.68);if(uRock>.5)shade=mix(.87,1.,clamp(n*.6+.4,0.,1.));vec3 color=base*shade;
 if(uRock>.5&&uRockReady>.5&&uWhite<.5){vec3 blend=pow(abs(N),vec3(4.));blend/=max(.001,blend.x+blend.y+blend.z);vec3 tex=texture2D(uRockTex,fract(world.zy*.13)).rgb*blend.x+texture2D(uRockTex,fract(world.xz*.13)).rgb*blend.y+texture2D(uRockTex,fract(world.xy*.13)).rgb*blend.z;color*=mix(vec3(1.),clamp(tex/vec3(.647,.678,.635),vec3(.55),vec3(1.3)),.85);}
 if(n<.05&&uBackground<.5)color=mix(color,vec3(.43,.55,.64)*base,.14);
 float coord=abs(N.y)>.7?(world.x+world.z)*.8:abs(N.x)>abs(N.z)?world.y+world.z*.16:world.y+world.x*.10;
 if(uRock>.5)coord=world.y+world.x*.42+world.z*.19;
 float phase=coord*(uRock>.5?6.:14.),footprint=max(fwidth(phase),.008),distanceToLine=min(fract(phase),1.-fract(phase));
 float stroke=1.-smoothstep(.035,.035+footprint,distanceToLine),fade=1.-smoothstep(.32,.85,footprint);
 float weight=abs(N.y)>.92?0.:n>.5?.035:n>.05?.15:.36;color=mix(color,uBackground>.5?vec3(.54,.64,.65):vec3(.16,.24,.29),stroke*fade*weight*(uBackground>.5?.4:uRock>.5?.28:1.));
 gl_FragColor=vec4(color,1.);
}`));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));this.program=p;this.loc={vp:gl.getUniformLocation(p,'uVP'),model:gl.getUniformLocation(p,'uModel'),color:gl.getUniformLocation(p,'uColor'),ink:gl.getUniformLocation(p,'uInk'),white:gl.getUniformLocation(p,'uWhite'),background:gl.getUniformLocation(p,'uBackground'),rock:gl.getUniformLocation(p,'uRock'),rockReady:gl.getUniformLocation(p,'uRockReady'),rockTex:gl.getUniformLocation(p,'uRockTex'),position:gl.getAttribLocation(p,'aPosition'),normal:gl.getAttribLocation(p,'aNormal')};
  for(const id of new Set(placements.map(p=>p.asset))){let model=decode(pack.models[id]);for(let b of model.batches){if(b.vertices.length/6>65535)throw Error('Art batch exceeds 16-bit indices: '+id);b.vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.vertices),gl.STATIC_DRAW);b.ibo=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ibo);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(b.indices),gl.STATIC_DRAW);b.count=b.indices.length;delete b.vertices;delete b.indices;}this.models[id]=model;}
 }
 replaces(o){let id=o.id;if(o.bridge||id.startsWith('LION03')||id.startsWith('CUB01')||id.startsWith('WIND01')||id.startsWith('FLAG01')||id.startsWith('BELL01')||id.startsWith('WIND03')||id.startsWith('STOP03')||id==='STOP01_Plinth'||id==='GATE02_Door'||id.startsWith('SYM_')||id.startsWith('TOWER_'))return true;if(id.startsWith('SC01_EntryFrame')||id.startsWith('SC01_ExitFrame')||id.startsWith('SC02_ExitGate'))return true;return this.placements.some(p=>p.asset==='ENV_WALL_4M'&&p.id.startsWith(id+'_'));}
 render(vp,state){let gl=this.gl,l=this.loc;gl.useProgram(this.program);gl.uniformMatrix4fv(l.vp,false,vp);gl.uniform1f(l.white,state.white?1:0);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.rockTexture);gl.uniform1i(l.rockTex,3);gl.uniform1f(l.rockReady,this.rockReady?1:0);gl.frontFace(gl.CCW);gl.cullFace(gl.BACK);this.drawCalls=0;
  if(state.bell&&!this.lastBell)this.bellAt=state.clock;if(state.completed&&!this.lastComplete)this.completeAt=state.clock;this.lastBell=state.bell;this.lastComplete=state.completed;
  for(let p of this.placements){if(p.id==='P01_BRIDGE'&&!state.bridge01)continue;if(p.id.startsWith('P03_BRIDGE_')&&!p.id.endsWith('_'+state.route))continue;if(p.visible_camera_mask!=null&&!(p.visible_camera_mask&(1<<state.camIndex)))continue;
   let pos=p.position_unity.slice(),s=p.scale_blender;if(p.id==='LION03'){pos[0]+=state.lion[0];pos[2]+=state.lion[2]-36.5;}if(p.id==='CUB01'){let t=state.cubClock%12;pos[0]+=t<4?t/4*4.1:t<7?4.1:t<11?4.1*(11-t)/4:0;}
   let root=mul(trs(pos,[0,0,0,1],[s[0],s[2],-s[1]]),rot([0,1,0],p.rotation_blender_z)),model=this.models[p.asset];
   for(let b of model.batches){let group=model.groups[b.group],angle=0,axis=[0,1,0];if(b.group==='Rotor_Pivot'){angle=(p.id==='WIND01'?state.wind:state.route==='wind')?state.clock:0;axis=[0,0,-1];}else if(b.group==='Flag_Pivot')angle=state.wind?Math.sin(state.clock*2)*.08:0;else if(b.group==='BellBody_Pivot'){let age=state.clock-this.bellAt;angle=state.bell&&age<5?Math.sin(age*6)*.14*Math.exp(-age*.6):0;axis=[1,0,0];}else if(b.group==='TowerBell_Pivot'){let age=state.clock-this.completeAt;angle=state.completed&&age<6?Math.sin(age*4)*.1*Math.exp(-age*.5):0;axis=[1,0,0];}else if(b.group.startsWith('DoorHinge')){let open=p.id!=='SC02_ExitGate'||(state.wind&&state.bell);angle=open?(b.group.endsWith('L')?-1:1)*Math.PI/2:0;}
    let world=mul(root,mul(group,rot(axis,angle)));b.double?gl.disable(gl.CULL_FACE):gl.enable(gl.CULL_FACE);gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo);gl.enableVertexAttribArray(l.position);gl.enableVertexAttribArray(l.normal);gl.vertexAttribPointer(l.position,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(l.normal,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ibo);gl.uniformMatrix4fv(l.model,false,world);gl.uniform3fv(l.color,b.color);gl.uniform1f(l.ink,b.ink?1:0);gl.uniform1f(l.background,b.background?1:0);gl.uniform1f(l.rock,b.rock?1:0);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0);this.drawCalls++;
   }
  }gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CW);
 }
}
window.YanjingArtRenderer=YanjingArtRenderer;
})();
