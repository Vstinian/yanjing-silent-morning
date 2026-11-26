// Orthographic packed-depth shadow map. Geometry and moving pivots remain authoritative.
(()=>{'use strict';
const unit=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
function lightMatrix(){const target=[0,0,29],direction=unit([-.5,.8,-.35]),p=target.map((x,i)=>x+direction[i]*85),f=direction,r=unit(cross([0,1,0],f)),u=cross(f,r);
 const view=[r[0],u[0],f[0],0,r[1],u[1],f[1],0,r[2],u[2],f[2],0,-dot(r,p),-dot(u,p),-dot(f,p),1],out=new Float32Array(16);
 for(let c=0;c<4;c++){out[c*4]=view[c*4]/40;out[c*4+1]=view[c*4+1]/32;out[c*4+2]=-2*view[c*4+2]/185;out[c*4+3]=view[c*4+3];}out[14]-=1;return out;}
class YanjingShadowRenderer{
 constructor(gl){this.gl=gl;this.size=Math.min(4096,gl.getParameter(gl.MAX_TEXTURE_SIZE));this.vp=lightMatrix();this.ready=false;this.lastKey='';
 const compile=(type,s)=>{const sh=gl.createShader(type);gl.shaderSource(sh,s);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
 this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,'attribute vec3 aPosition;uniform mat4 uModel,uVP;void main(){gl_Position=uVP*uModel*vec4(aPosition,1.);}'));
 gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,'precision highp float;void main(){vec3 enc=fract(vec3(1.,255.,65025.)*gl_FragCoord.z);enc-=enc.yzz*vec3(1./255.,1./255.,0.);gl_FragColor=vec4(enc,1.);}'));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));
 this.loc={position:gl.getAttribLocation(this.program,'aPosition'),vp:gl.getUniformLocation(this.program,'uVP'),model:gl.getUniformLocation(this.program,'uModel')};
 this.texture=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,this.size,this.size,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 this.depth=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,this.depth);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,this.size,this.size);
 this.framebuffer=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.texture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,this.depth);
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('V6 shadow framebuffer incomplete');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 render(commands,state){
 const key=[state.camIndex,state.white,state.bridge01,state.wind,state.bell,state.route,state.completed,state.lion[0].toFixed(2),state.lion[2].toFixed(2),Math.floor(state.clock*12)].join('/');
 if(key===this.lastKey)return;this.lastKey=key;const gl=this.gl,l=this.loc;
 gl.bindFramebuffer(gl.FRAMEBUFFER,this.framebuffer);gl.viewport(0,0,this.size,this.size);gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.frontFace(gl.CCW);
 gl.useProgram(this.program);gl.uniformMatrix4fv(l.vp,false,this.vp);gl.enableVertexAttribArray(l.position);
 for(const {batch:b,world} of commands){if(b.ink||b.background||b.rock)continue;b.double?gl.disable(gl.CULL_FACE):gl.enable(gl.CULL_FACE);gl.bindBuffer(gl.ARRAY_BUFFER,b.vbo);gl.vertexAttribPointer(l.position,3,gl.FLOAT,false,24,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.ibo);gl.uniformMatrix4fv(l.model,false,world);gl.drawElements(gl.TRIANGLES,b.count,gl.UNSIGNED_SHORT,0);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,gl.canvas.width,gl.canvas.height);gl.enable(gl.CULL_FACE);this.ready=true;
 }
 bind(program){const gl=this.gl;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,this.texture);gl.uniform1i(gl.getUniformLocation(program,'uShadowMap'),2);gl.uniform2f(gl.getUniformLocation(program,'uShadowTexel'),1/this.size,1/this.size);gl.uniformMatrix4fv(gl.getUniformLocation(program,'uShadowVP'),false,this.vp);gl.uniform1f(gl.getUniformLocation(program,'uShadowReady'),this.ready?1:0);}
}
window.YanjingShadowRenderer=YanjingShadowRenderer;
})();
