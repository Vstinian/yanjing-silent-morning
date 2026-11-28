// Reference-matched adult proportions and hierarchical locomotion. Distances are metres.
(()=>{'use strict';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),smooth=t=>t*t*(3-2*t),TAU=Math.PI*2;
function leg(phase,pelvisDrop){
 const u=((phase/TAU)%1+1)%1,stance=.62;let forward,lift,pitch;
 if(u<stance){const t=u/stance;forward=.29-.58*t;lift=0;pitch=t<.18?.15*(1-t/.18):t>.76?-.30*smooth((t-.76)/.24):0;}
 else{const t=(u-stance)/(1-stance);forward=-.29+.58*smooth(t);lift=.10*Math.pow(Math.sin(Math.PI*t),1.25);pitch=-.30+.45*smooth(t);}
 const ankle=.13*Math.cos(pitch)+Math.max(0,Math.sin(pitch)*.08,-Math.sin(pitch)*.17)+lift;
 const down=.94+pelvisDrop-ankle,L=.405,d=clamp(Math.hypot(down,forward),.10,2*L-.0005);
 const hip=Math.atan2(forward,down)+Math.acos(clamp(d/(2*L),-1,1));
 const knee=-2*Math.acos(clamp(d/(2*L),-1,1));
 return {hip,knee,foot:pitch-hip-knee,lift,forward,pitch,stance:u<stance};
}
class PainterMotion {
 constructor(){this.reset();}
 reset(){this.last=null;this.yaw=Math.PI;this.phase=0;this.walk=0;this.pen=0;}
 update(dt,position,drawing,strokeActive,clock){
  dt=clamp(dt,0,.05);let distance=0;
  if(this.last){const dx=position[0]-this.last[0],dz=position[2]-this.last[2];distance=Math.hypot(dx,dz);
   if(distance>.0001&&distance<1){const target=Math.atan2(dx,dz),delta=Math.atan2(Math.sin(target-this.yaw),Math.cos(target-this.yaw));this.yaw+=delta*(1-Math.exp(-dt*12));}else distance=0;
  }
  this.last=position.slice();this.phase+=distance*3.6;
  this.walk+=((distance>.0001?1:0)-this.walk)*(1-Math.exp(-dt*12));
  this.pen+=((drawing?1:0)-this.pen)*(1-Math.exp(-dt*10));
  const w=this.walk,p=this.pen,s=Math.cos(this.phase),drop=-.055+Math.abs(Math.sin(this.phase))*.008;
  const left=leg(this.phase,drop),right=leg(this.phase+Math.PI,drop);
  return {yaw:this.yaw,bob:0,walk:w,phase:this.phase,drawing:p,clock,feet:{left,right},groups:{
   Painter_Pelvis:{y:drop*w,px:-s*.012*w,z:Math.sin(this.phase)*.012*w,ry:s*.035*w},
   Painter_Body:{x:.025*w,z:-Math.sin(this.phase)*.020*w,ry:-s*.055*w,y:Math.sin(clock*1.6)*.002*(1-w)},
   Painter_Head:{x:p*.07-.015*w,ry:s*.016*w,z:Math.sin(this.phase)*.008*w},
   Painter_Arm_L:{x:-s*.20*w*(1-p),z:-.018},
   Painter_Arm_R:{x:s*.18*w*(1-p)+p*.70,z:.018},
   Painter_Elbow_L:{x:.06+(.08+Math.max(0,s)*.14)*w},
   Painter_Elbow_R:{x:.06+(.08+Math.max(0,-s)*.14)*w*(1-p)+p*.55},
   Painter_Wrist_R:{x:-.05+p*(-.32+(strokeActive?Math.sin(clock*4.5)*.035:0))},
   Painter_Leg_L:{x:left.hip*w},Painter_Knee_L:{x:left.knee*w},Painter_Foot_L:{x:left.foot*w},
   Painter_Leg_R:{x:right.hip*w},Painter_Knee_R:{x:right.knee*w},Painter_Foot_R:{x:right.foot*w},
   Painter_Scarf:{x:.018+Math.sin(this.phase-.7)*.023*w,z:Math.sin(this.phase-.4)*.018*w},
   Painter_Bag:{x:Math.sin(this.phase-.6)*.035*w,z:Math.sin(this.phase-.6)*.045*w}
  }};
 }
 static deform(group,bind,pose,out){
  out=out||new Float32Array(bind.length);out.set(bind);const w=pose.walk||0,t=pose.phase||0;
  for(let i=0;i<out.length;i+=6){const x=bind[i],y=bind[i+1];
   if(group==='Painter_Body'){const f=clamp((-y-.16)/.53,0,1);out[i]+=Math.sin(t-.7)*.009*w*f*f;out[i+2]+=(Math.sin(t)*Math.tanh(x*14)*.035+Math.tanh(bind[i+2]*25)*.06)*w*f*f;}
   if(group==='Painter_Scarf'){const f=clamp(-y/.3,0,1);out[i]+=Math.sin(t-.9)*.015*w*f;out[i+2]+=Math.sin(t-.4)*.014*w*f;}
  }return out;
 }
}
window.PainterMotion=PainterMotion;
})();
