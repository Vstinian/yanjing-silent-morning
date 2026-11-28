(()=>{'use strict';
const canvas=document.querySelector('#view'),gl=canvas.getContext('webgl',{antialias:true,preserveDrawingBuffer:true});
const renderer=new YanjingArtRenderer(gl,ART_DAY02,[]),motion=new PainterMotion();let heading=.65,mode='idle',last=0,clock=0,virtual=0,timeScale=1,paused=false;
const norm=a=>{const d=Math.hypot(...a);return a.map(v=>v/d);},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function vp(){let p=[0,1.65,5],target=[0,1,0],f=norm(p.map((v,i)=>v-target[i])),r=norm(cross(f,[0,1,0])),u=cross(r,f);const view=new Float32Array([r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,p),-dot(u,p),-dot(f,p),1]);let h=1.22,w=h*canvas.width/canvas.height;const proj=[1/w,1/h,-2/30];for(let c=0;c<4;c++)for(let row=0;row<3;row++)view[c*4+row]*=proj[row];view[14]-=1;return view;}
document.querySelectorAll('[data-yaw]').forEach(b=>b.onclick=()=>heading=+b.dataset.yaw);document.querySelector('#motion').onchange=e=>mode=e.target.value;
document.querySelector('#slow').onclick=e=>{timeScale=timeScale===1?.4:1;e.target.textContent=timeScale===1?'慢动作':'正常速度';};
document.querySelector('#pause').onclick=e=>{paused=!paused;e.target.textContent=paused?'继续':'暂停';};
function frame(t){const dt=paused?0:Math.min(.05,(t-last)/1000)*timeScale;last=t;clock+=dt;if(mode==='walk')virtual+=dt*1.8;
 const width=Math.round(innerWidth*Math.min(devicePixelRatio,2)),height=Math.round(innerHeight*Math.min(devicePixelRatio,2));if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}gl.viewport(0,0,canvas.width,canvas.height);gl.enable(gl.DEPTH_TEST);gl.clearColor(.953,.894,.784,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const pose=motion.update(dt,[0,0,virtual],mode==='draw',mode==='draw',clock);pose.yaw=heading;
 renderer.render(vp(),{camIndex:0,clock,white:false,player:[0,0,0],avatar:pose,lion:[0,0,0],cubClock:0});
 window.__painter={pose,mode,heading,ready:!!renderer.models.CHR_PAINTER,groups:Object.keys(renderer.models.CHR_PAINTER.groups),joints:renderer.characterJoints};requestAnimationFrame(frame);
}requestAnimationFrame(frame);
})();
