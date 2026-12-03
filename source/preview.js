(()=>{'use strict';
const D=window.YANJING,canvas=document.querySelector('#view'),ink=document.querySelector('#ink'),ctx=ink.getContext('2d');
const gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:true});if(!gl){document.querySelector('#error').style.display='block';return;}
const shader=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,`attribute vec3 aPosition,aNormal;uniform mat4 uVP;uniform vec3 uPos,uScale;uniform float uRot,uOutline;varying vec3 vNormal,vWorld;void main(){float c=cos(uRot),s=sin(uRot);vec3 p=aPosition*uScale;vec3 n=normalize(aNormal);p=vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);n=vec3(c*n.x-s*n.y,s*n.x+c*n.y,n.z);vec3 w=p+uPos+n*uOutline;vNormal=n;vWorld=w;gl_Position=uVP*vec4(w,1.);}`));
gl.attachShader(program,shader(gl.FRAGMENT_SHADER,window.YANJING_VISUAL_STYLE.legacyFragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);
const uni=Object.fromEntries(['VP','Pos','Scale','Rot','Outline','Color','Line','White'].map(k=>[k,gl.getUniformLocation(program,'u'+k)]));const ap=gl.getAttribLocation(program,'aPosition'),an=gl.getAttribLocation(program,'aNormal');
const integratedArt=window.YanjingArtRenderer&&window.ART_DAY02&&window.YANJING_ART_LAYOUT?new window.YanjingArtRenderer(gl,window.ART_DAY02,window.YANJING_ART_LAYOUT.placements):null;
const paintedBackground=window.YanjingBackdropRenderer&&window.YANJING_BACKDROPS?new window.YanjingBackdropRenderer(gl,window.YANJING_BACKDROPS):null;
if(integratedArt)for(const c of window.YANJING_ART_LAYOUT.cameras){const original=D.cameras.find(x=>x.id===c.id);if(original){original.position=c.position;original.target=c.target||original.target;original.ortho=c.ortho||original.ortho;}}
if(integratedArt&&window.YANJING_ART_LAYOUT.palette)Object.assign(D.colors,window.YANJING_ART_LAYOUT.palette);
if(integratedArt)D.objects.find(o=>o.id==='GATE03_Door').mat='wood';
const norm=v=>{let l=Math.hypot(...v)||1;return v.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),sub=(a,b)=>a.map((x,i)=>x-b[i]);
function multiply(a,b){let o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function vpMatrix(cam,aspect){const f=norm(sub(cam.position,cam.target)),r=norm(cross(f,[0,1,0])),u=cross(r,f),p=cam.position;let view=new Float32Array([r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,p),-dot(u,p),-dot(f,p),1]);let hh=cam.ortho/3.2,ww=hh*aspect;return multiply(new Float32Array([1/ww,0,0,0,0,1/hh,0,0,0,0,-2/250,0,0,0,-1,1]),view);}
const meshes={};function addMesh(name,vertices){let b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);meshes[name]={b,count:vertices.length/6};}
function tri(out,a,b,c,n){n=n||norm(cross(sub(b,a),sub(c,a)));for(const v of[a,b,c])out.push(...v,...n);}
let v=[];for(const[n,a,b,c,d]of[[[0,0,1],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]],[[0,0,-1],[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]],[[1,0,0],[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]],[[-1,0,0],[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]],[[0,1,0],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]],[[0,-1,0],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]]){tri(v,a,b,c,n);tri(v,a,c,d,n);}addMesh('cube',v);
v=[];for(let i=0;i<16;i++){let a=i*Math.PI/8,b=(i+1)*Math.PI/8,p=[Math.cos(a),-.5,Math.sin(a)],q=[Math.cos(b),-.5,Math.sin(b)],r=[q[0],.5,q[2]],s=[p[0],.5,p[2]];tri(v,p,r,q);tri(v,p,s,r);tri(v,[0,.5,0],r,s,[0,1,0]);tri(v,[0,-.5,0],p,q,[0,-1,0]);}addMesh('cylinder',v);
v=[];const sp=(a,b)=>[Math.sin(a)*Math.cos(b)*.5,Math.cos(a)*.5,Math.sin(a)*Math.sin(b)*.5];for(let j=0;j<8;j++)for(let i=0;i<16;i++){let a=j*Math.PI/8,b=(j+1)*Math.PI/8,c=i*Math.PI/8,d=(i+1)*Math.PI/8;tri(v,sp(a,c),sp(b,d),sp(b,c));tri(v,sp(a,c),sp(a,d),sp(b,d));}addMesh('sphere',v);
for(const o of D.objects.filter(o=>o.type==='roof')){let[w,h,d]=o.size,points=[];for(const z of[-d/2,d/2])for(const[x,y]of[[-w/2,h*.18],[-w*.38,0],[0,h],[w*.38,0],[w/2,h*.18]])points.push([x,y,z]);let out=[];for(let i=0;i<4;i++){tri(out,points[i],points[i+5],points[i+1]);tri(out,points[i+1],points[i+5],points[i+6]);tri(out,[0,-h*.12,-d/2],points[i+1],points[i],[0,0,-1]);tri(out,[0,-h*.12,d/2],points[i+5],points[i+6],[0,0,1]);}addMesh(o.id,out);}
let camIndex=0,autoCam=true,white=false,bridge01=false,wind=false,bell=false,route='',completed=false,lionState='sleep',lion=[0,0,36.5],lionTarget=0,wait=0,stroke=[],drawing=false,activePointer=null,keys={},last=0,clock=0,moveTime=0,stopSeen=false,cubClock=0,lastZone=-1;
let crossedBridge=false;
const player=[0,0,0];let vp=vpMatrix(D.cameras[0],1.6);const msg=s=>document.querySelector('#message').textContent=s;
const painterMotion=window.PainterMotion?new window.PainterMotion():null;let avatar=null;
function stageMessage(){if(camIndex===0)return bridge01?'桥已经连通。走过断桥，进入听风院。':'目标：补上断桥。点“落笔模式”，用左键从一枚红点拖到另一枚红点。';if(camIndex===1)return wind&&bell?'院门已开。看小石兽在符号前停下，再穿过院门去钟庭。':'目标：唤醒风轮和小铜钟。点“落笔模式”，用左键围住各机关中心画一圈，松开生效。';return completed?'钟楼门已开。收笔后沿桥走进钟楼。':'目标：让石狮去敲钟。先观察符号，再连接一条支路，最后画圈唤醒石狮。';}
function cancelStroke(){const pointer=activePointer;activePointer=null;stroke=[];if(pointer!==null&&canvas.hasPointerCapture(pointer))canvas.releasePointerCapture(pointer);}
function setDrawing(value){cancelStroke();drawing=value;msg(drawing?'落笔中：只需按住左键拖画，松开提交。按 P 或 Esc 收笔后移动。':stageMessage());}
function setCam(i,teleport=false){cancelStroke();camIndex=i;autoCam=false;if(teleport&&i<3){player[0]=0;player[2]=[0,16,34][i];}document.querySelectorAll('[data-cam]').forEach(x=>x.classList.toggle('active',+x.dataset.cam===i));msg(stageMessage());}
document.querySelectorAll('[data-cam]').forEach(b=>b.onclick=()=>setCam(+b.dataset.cam,true));document.querySelector('#mode').onclick=()=>white=!white;document.querySelector('#restart').onclick=()=>session ? session.open('confirm') : reset(true);document.querySelector('#brush').onclick=()=>setDrawing(!drawing);
const session = typeof Day3Session === 'undefined' ? null : new Day3Session({
  release() { cancelStroke(); drawing = false; keys = {}; },
  message: msg,
  overlook() { setCam(3); document.body.classList.add('dawn'); },
  reset() { document.body.classList.remove('dawn'); reset(true); session.restart(); }
});
if (session) {
  if (location.search.includes('inspect')) session.open(null);
  else document.body.classList.add('play');
}
function reset(all=false){cancelStroke();if(all){crossedBridge=false;lastZone=-1;white=false;bridge01=wind=bell=completed=stopSeen=false;cubClock=0;player[0]=player[2]=0;camIndex=0;autoCam=true;}route='';lionState='sleep';lion=[0,0,36.5];wait=0;drawing=false;msg(stageMessage());}
function screen(p){let a=[...p,1],o=[0,0,0,0];for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[r]+=vp[c*4+r]*a[c];return[(o[0]/o[3]*.5+.5)*ink.width,(.5-o[1]/o[3]*.5)*ink.height];}
function hex(h){return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);}
function resetPuzzle(){
  if(completed){msg('钟楼已经醒来。收笔后走进钟楼。');return;}
  const zone=player[2]<14?0:player[2]<32?1:2;
  cancelStroke();drawing=false;keys={};
  if(zone===0 && !crossedBridge)bridge01=false;
  if(zone===1 && !(wind&&bell)){wind=false;bell=false;}
  if(zone===2){route='';lionState='sleep';lion=[0,0,36.5];lionTarget=0;wait=0;}
  player[0]=0;player[2]=[0,16,34][zone];
  msg(stageMessage());
}
function visible(o){if(o.bridge)return o.id==='P01_BRIDGE'?bridge01:o.route===route;if(o.id==='GATE02_Door')return!(wind&&bell);if(o.id==='GATE03_Door')return!completed;return true;}
function objectPos(o){let p=o.pos.slice();if(o.group==='LION03'){p[0]+=lion[0];p[2]+=lion[2]-36.5;}if(o.group==='CUB01'){let phase=cubClock%12,offset=phase<4?phase/4*4.1:phase<7?4.1:phase<11?4.1*(11-phase)/4:0;p[0]+=offset;}if(wind&&o.group==='WIND01'){let x=p[0]+6,y=p[1]-2.8,c=Math.cos(clock),s=Math.sin(clock);p[0]=-6+x*c-y*s;p[1]=2.8+x*s+y*c;}return p;}
function draw(o){let mesh=meshes[o.type==='roof'?o.id:o.type];if(!mesh)return;gl.bindBuffer(gl.ARRAY_BUFFER,mesh.b);gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(an);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);let sc=o.type==='roof'?[1,1,1]:o.type==='cylinder'?[o.size[0],o.size[1],o.size[2]]:o.size;gl.uniform3fv(uni.Pos,objectPos(o));gl.uniform3fv(uni.Scale,sc);gl.uniform1f(uni.Rot,o.rotation?(o.rotation[2]||0)*Math.PI/180+(wind&&o.group==='WIND01'?clock:0):0);gl.uniform3fv(uni.Color,white?(o.id.includes('Floor')?[.92,.93,.94]:[.75,.78,.81]):hex(D.colors[o.mat]));
 gl.cullFace(gl.FRONT);gl.uniform1f(uni.Line,1);gl.uniform1f(uni.Outline,.014);gl.drawArrays(gl.TRIANGLES,0,mesh.count);gl.cullFace(gl.BACK);gl.uniform1f(uni.Line,0);gl.uniform1f(uni.Outline,0);gl.drawArrays(gl.TRIANGLES,0,mesh.count);
}
function validGround(x,z){return D.objects.some(o=>o.type==='cube'&&(o.id.includes('Floor')||o.id.includes('Pier')||(o.bridge&&visible(o)))&&Math.abs(x-o.pos[0])<=o.size[0]/2+.1&&Math.abs(z-o.pos[2])<=o.size[2]/2+.1);}
function blocked(x,z){return (D.architectureColliders||[]).some(o=>(o.condition==='courtOpen'?wind&&bell:o.condition==='courtClosed'?!(wind&&bell):true)&&Math.abs(x-o.pos[0])<o.size[0]/2+o.padding&&Math.abs(z-o.pos[2])<o.size[2]/2+o.padding)||D.objects.some(o=>!(D.architectureReplaces||[]).includes(o.id)&&o.type==='cube'&&o.collider!==false&&!o.bridge&&!o.node&&o.pos[1]-o.size[1]/2<1.6&&o.pos[1]+o.size[1]/2>.4&&visible(o)&&Math.abs(x-o.pos[0])<o.size[0]/2+.24&&Math.abs(z-o.pos[2])<o.size[2]/2+.24);}
function movePlayer(dt){let forward=norm([D.cameras[camIndex].target[0]-D.cameras[camIndex].position[0],0,D.cameras[camIndex].target[2]-D.cameras[camIndex].position[2]]),right=[forward[2],0,-forward[0]],f=(keys.w?1:0)-(keys.s?1:0),r=(keys.d?1:0)-(keys.a?1:0),v=norm([forward[0]*f+right[0]*r,0,forward[2]*f+right[2]*r]);if(!(f||r)||drawing)return;let speed=3.5*dt,x=player[0]+v[0]*speed,z=player[2]+v[2]*speed;if(validGround(x,player[2])&&!blocked(x,player[2]))player[0]=x;if(!(player[2]<32 && z>=32 && !stopSeen) && validGround(player[0],z)&&!blocked(player[0],z))player[2]=z;moveTime+=dt;}
const activeCircle=p=>{if(stroke.length<8)return false;let min=[Infinity,Infinity],max=[-Infinity,-Infinity];for(let q of stroke)for(let i=0;i<2;i++){min[i]=Math.min(min[i],q[i]);max[i]=Math.max(max[i],q[i]);}if(Math.hypot(...sub(stroke[0],stroke[stroke.length-1]))>Math.hypot(...sub(max,min))*.4)return false;let inside=false;for(let i=0,j=stroke.length-1;i<stroke.length;j=i++)if(((stroke[i][1]>p[1])!==(stroke[j][1]>p[1]))&&(p[0]<(stroke[j][0]-stroke[i][0])*(p[1]-stroke[i][1])/(stroke[j][1]-stroke[i][1])+stroke[i][0]))inside=!inside;return inside;};
function near(a,p){let b=screen(p);return Math.hypot(a[0]-b[0],a[1]-b[1])<Math.max(20,ink.height*.035);}
function submit(){let a=stroke[0],b=stroke[stroke.length-1];if(!a||!b)return;const connect=(p,q)=>(near(a,p)&&near(b,q))||(near(a,q)&&near(b,p));
 if(completed && player[2]>=32) return;
 if(player[2]<14&&connect([0,.15,3.85],[0,.15,7.15])){if(!bridge01)session?.sound('build');bridge01=true;msg('桥已生成。沿桥进入小院，观察风轮与铜钟。');return;}
 if(player[2]>=32){for(const id of['wind','ring','stop']){let x=id==='wind'?-8:id==='stop'?8:0;if(connect([x,.15,41.6],[x,.15,44.4])){if(!['sleep','waiting'].includes(lionState)){msg('石狮行走中不可改桥，按 R 可重置。');return;}route=id;session?.sound('build');if(lionState==='waiting'){lionState='walk';lionTarget=0;}msg('支路已连接。围住中央石狮，唤醒它。');return;}}if(activeCircle(screen([0,1.2,36.5]))){if(!route){if(lionState==='sleep'){lionState='approach';session?.sound('wake');}msg('石狮在等一条路，先连接一处分支断口。');return;}if(lionState==='sleep'){lionState='walk';session?.sound('wake');lionTarget=0;msg('石狮正在前进……');}return;}}
 if(player[2]>=14&&player[2]<32){if(activeCircle(screen([-6,2.8,22]))){if(!wind){session?.sound('windwheel');if(bell)session?.sound('gate');}wind=true;msg(bell?'两座机关已醒，院门打开。':'风轮转了，布旗随之摆动。再看看小铜钟。');return;}if(activeCircle(screen([6,2.1,23]))){session?.sound('bell');if(!bell&&wind)session?.sound('gate');bell=true;msg(wind?'两座机关已醒，院门打开。':'铜钟摆了，鸣声与它的符号对应。再看看风轮。');return;}}
 msg('这一笔没有生效。连接成对墨点，或画闭合圈围住机关。');}
function updateLion(dt){if(['sleep','waiting','stopped'].includes(lionState)||completed)return;
 if(lionState==='approach'){lion[2]=Math.min(39,lion[2]+dt*3.5);if(lion[2]>=39)lionState='waiting';return;}let x=route==='wind'?-8:route==='stop'?8:0,targets=lionState==='return'?[[x,40.5],[0,36.5]]:[[x,40.5],[x,route==='ring'?52:46.4]];if(lionState==='feedback'){wait-=dt;if(wait<=0){lionState='return';lionTarget=0;}return;}let t=targets[lionTarget],dx=t[0]-lion[0],dz=t[1]-lion[2],d=Math.hypot(dx,dz);if(d>.04){let s=Math.min(d,dt*3.5);lion[0]+=dx/d*s;lion[2]+=dz/d*s;}else if(++lionTarget>=targets.length){if(lionState==='return'){lionState='sleep';msg('石狮回到中央。可以重新选择路线。');}else if(route==='ring'){session?.sound('morning');session?.sound('gate');completed=true;lionState='sleep';msg('晨钟响起。按 P 收笔后，沿桥走进钟楼。');}else{lionState=route==='stop'?'stopped':'feedback';wait=1.5;msg(route==='wind'?'风亭响应了，但钟楼门没有开。石狮即将返回。':'石狮停在止步台。回到中央石狮起点附近，按 E 召回。');}}}
function symbol(o){let p=screen([o.pos[0],o.pos[1]+.15,o.pos[2]-.15]),s=Math.max(9,ink.height/D.cameras[camIndex].ortho*.50);ctx.save();ctx.translate(...p);ctx.strokeStyle='#293747';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();if(o.symbol==='wind'){for(let i=0;i<60;i++){let a=i/59*Math.PI*3,r=(.15+i/59*.65)*s;let x=Math.cos(a)*r,y=Math.sin(a)*r;i?ctx.lineTo(x,y):ctx.moveTo(x,y);}}else if(o.symbol==='ring'){ctx.moveTo(-s*.7,-s*.7);ctx.lineTo(0,0);ctx.lineTo(s*.7,-s*.7);ctx.moveTo(0,0);ctx.lineTo(0,s*.8);}else{ctx.rect(-s*.7,-s*.7,s*1.4,s*1.4);ctx.moveTo(-s*.45,0);ctx.lineTo(s*.45,0);}ctx.stroke();ctx.restore();}
function callout(p,text,done=false){let q=screen(p),dpr=ink.width/innerWidth;ctx.save();ctx.font=`${13*dpr}px Microsoft YaHei,sans-serif`;let w=ctx.measureText(text).width+20*dpr,h=27*dpr;let y=q[1]-40*dpr,x=q[0]-w/2;if(x/dpr<374&&(x+w)/dpr>24&&y/dpr<190)y=198*dpr;ctx.fillStyle=done?'#e4eddf':'#fff4db';ctx.strokeStyle=done?'#74917e':'#d95756';ctx.lineWidth=dpr;ctx.fillRect(x,y,w,h);ctx.strokeRect(x,y,w,h);ctx.fillStyle='#293747';ctx.textBaseline='middle';ctx.fillText(text,x+10*dpr,y+h/2);ctx.beginPath();ctx.moveTo(q[0],y>q[1]?y:y+h);ctx.lineTo(q[0],q[1]-6*dpr);ctx.stroke();ctx.beginPath();ctx.arc(q[0],q[1],(done?7:12+Math.sin(clock*3)*2)*dpr,0,Math.PI*2);ctx.stroke();ctx.restore();}
function resize(){cancelStroke();let dpr=Math.min(devicePixelRatio,1.5);canvas.width=ink.width=Math.floor(innerWidth*dpr);canvas.height=ink.height=Math.floor(innerHeight*dpr);gl.viewport(0,0,canvas.width,canvas.height);}
window.addEventListener('resize',resize);resize();
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey||e.target?.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName||''))return;let k=e.key.toLowerCase();if(session){
  if(session.page){
    if(k==='escape'&&session.page==='confirm'){e.preventDefault();session.open('pause');return;}
    if(!e.repeat && (k==='tab' || k==='escape') && ['journal','pause'].includes(session.page)){e.preventDefault();session.open(null);}
    return;
  }
  if(['tab','h','e'].includes(k)||(k==='escape'&&!drawing)){
    e.preventDefault();if(e.repeat)return;
    if(k==='tab'||k==='escape')session.open(k==='tab'?'journal':'pause');
    if(k==='h')session.hint();
    if(k==='e'&&lionState==='stopped'&&Math.hypot(player[0],player[2]-36.5)<4){lionState='return';lionTarget=0;msg('石狮正在返回。');}
    return;
  }
 }
 if(!['w','a','s','d','b','p','r','f','escape'].includes(k))return;e.preventDefault();keys[k]=true;if(e.repeat)return;if(k==='b' && !document.body?.classList.contains('play'))white=!white;if(k==='p')setDrawing(!drawing);if(k==='escape')setDrawing(false);if(k==='r'){resetPuzzle();}if(k==='f')autoCam=true;});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);window.addEventListener('blur',()=>{keys={};setDrawing(false);});
// Use a single primary pointer. Right-button gestures belong to the browser and never activate the brush.
const stopDefault=e=>{e.preventDefault();e.stopPropagation();};
canvas.addEventListener('contextmenu',stopDefault);
canvas.addEventListener('wheel',stopDefault,{passive:false});
canvas.addEventListener('dragstart',stopDefault);
function pointerPoint(e){const rect=canvas.getBoundingClientRect();return[(e.clientX-rect.left)*ink.width/rect.width,(e.clientY-rect.top)*ink.height/rect.height];}
function appendPoint(e){const p=pointerPoint(e);if(!stroke.length||Math.hypot(...sub(p,stroke[stroke.length-1]))>3)stroke.push(p);}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0){if(e.button===2)stopDefault(e);return;}if(!drawing||e.isPrimary===false||activePointer!==null)return;stopDefault(e);canvas.focus({preventScroll:true});session?.sound('draw');activePointer=e.pointerId;canvas.setPointerCapture(activePointer);stroke=[pointerPoint(e)];});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==activePointer)return;stopDefault(e);if(!(e.buttons&1)){cancelStroke();return;}appendPoint(e);});
canvas.addEventListener('pointerup',e=>{if(e.pointerId!==activePointer)return;stopDefault(e);if(e.button===0){appendPoint(e);submit();}cancelStroke();});
canvas.addEventListener('pointercancel',e=>{if(e.pointerId===activePointer)cancelStroke();});
canvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===activePointer)cancelStroke();});
gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.frontFace(gl.CW);function frame(t){let dt=Math.min((t-last)/1000,.05);last=t;if(session?.page && lastZone!==-1){requestAnimationFrame(frame);return;}clock+=dt;movePlayer(dt);if(player[2]>=14 && bridge01)crossedBridge=true;updateLion(dt);if(autoCam)camIndex=player[2]<14?0:player[2]<32?1:2;if(lastZone!==camIndex){lastZone=camIndex;msg(stageMessage());}if(camIndex===1){cubClock+=dt;if(cubClock%12>4&&cubClock%12<7)stopSeen=true;}session?.tick(dt,{z:player[2],bridge:bridge01,wind,bell,stop:stopSeen,route,lion:lionState,done:completed});vp=vpMatrix(D.cameras[camIndex],canvas.width/canvas.height);gl.uniformMatrix4fv(uni.VP,false,vp);gl.clearColor(.651,.765,.812,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(paintedBackground){paintedBackground.render(camIndex,canvas.width/canvas.height,clock);gl.useProgram(program);}if(integratedArt?.shadow)integratedArt.shadow.bind(program);for(const o of D.objects)if(visible(o)&&(!integratedArt||!integratedArt.replaces(o)))draw(o);
 avatar=painterMotion?.update(dt,player,drawing,activePointer!==null,clock)||null;
 if(integratedArt){integratedArt.render(vp,{camIndex,white,bridge01,wind,bell,route,completed,lion,lionState,clock,cubClock,player,avatar});gl.useProgram(program);}
 if(!integratedArt?.models.CHR_PAINTER){draw({id:'PLAYER',type:'cylinder',pos:[player[0],.65,player[2]],size:[.25,1.3,.25],mat:'accent'});draw({id:'HEAD',type:'sphere',pos:[player[0],1.52,player[2]],size:[.4,.4,.4],mat:'paper'});}
 ctx.clearRect(0,0,ink.width,ink.height);for(const o of D.objects)if(o.symbol&&(!integratedArt||!integratedArt.replaces(o)))symbol(o);if(drawing){for(const o of D.objects.filter(x=>x.node)){let p=screen([o.pos[0],o.pos[1]+.08,o.pos[2]]);ctx.beginPath();ctx.arc(...p,10,0,Math.PI*2);ctx.strokeStyle='#fff4db';ctx.lineWidth=2;ctx.stroke();}}
 if(camIndex===1){callout([-6,2.8,22],wind?'✓ 风轮已唤醒':'风轮：围住中心画圈',wind);callout([6,2.1,23],bell?'✓ 铜钟已唤醒':'铜钟：围住钟身画圈',bell);callout([-1.1,.7,28.3],stopSeen?'✓ 记住让它停下的符号':'观察：小石兽会在这里停下',stopSeen);callout([0,2,31.5],wind&&bell?'门已打开 → 钟庭':'开启条件：风轮 ＋ 铜钟',wind&&bell);}
 if(session?.highlight>0){
   const point=camIndex===0?[0,.15,3.85]:camIndex===1?(!wind?[-6,2.8,22]:[6,2.1,23]):[3.1,1.4,48.8];
   callout(point,'观察这里');
 }
 if(stroke.length>1){ctx.beginPath();ctx.moveTo(...stroke[0]);for(const p of stroke)ctx.lineTo(...p);ctx.strokeStyle='#293747';ctx.lineWidth=4;ctx.stroke();}
 let task=camIndex===1?`<b>当前目标：打开小院出口</b><br>${wind?'✓':'○'} 唤醒风轮<br>${bell?'✓':'○'} 唤醒小铜钟<br>${stopSeen?'✓':'○'} 观察石兽停步`:camIndex===0?`<b>当前目标：跨过断桥</b><br>${bridge01?'✓':'○'} 连接两枚红色墨点`:`<b>当前目标：石狮叩钟</b><br>${route?'✓':'○'} 选择支路并搭桥<br>${completed?'✓':'○'} 引石狮敲响铜钟`;
 document.querySelector('#status').innerHTML=`<span class="badge">${white?'WHITEBOX':'COLOR / INK'} · CAM 0${camIndex+1}</span><br>${task}<br><span style="color:#789;font-size:10px">${integratedArt?'V6 平涂山城 · 冷色阴影':'美术第一天'} · 交互验收预览</span>`;const brush=document.querySelector('#brush');brush.classList.toggle('active',drawing);brush.textContent=drawing?'收笔 P / Esc':'落笔模式 P';requestAnimationFrame(frame);}
requestAnimationFrame(frame);
window.__day01={getState:()=>({player:player.slice(),bridge01,wind,bell,route,completed,lionState,camIndex,stopSeen,drawing,strokeActive:activePointer!==null}),screen,layout:D,getArtStatus:()=>({backgroundReady:paintedBackground?.ready||false,backgroundCount:paintedBackground?.loaded||0,backgroundCamera:paintedBackground?.camera??-1,backgroundErrors:paintedBackground?.errors||[],rockReady:integratedArt?.rockReady||false,shadowReady:integratedArt?.shadow?.ready||false,version:window.YANJING_ART_LAYOUT?.version})};
window.__day01.getCharacterStatus=()=>({id:integratedArt?.models.CHR_PAINTER?'CHR_PAINTER':null,groups:Object.keys(integratedArt?.models.CHR_PAINTER?.groups||{}),pose:avatar});
})();
