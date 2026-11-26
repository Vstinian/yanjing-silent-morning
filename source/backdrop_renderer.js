// Authored plates registered to each orthographic game camera, with a shared city plan.
(()=>{'use strict';
class YanjingBackdropRenderer {
 constructor(gl,definition){
  this.gl=gl;this.definition=definition;this.frames=definition.frames.map(f=>({...f,texture:null}));this.loaded=0;this.errors=[];this.camera=-1;this.previous=-1;this.switchedAt=0;
  const compile=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
  const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,'attribute vec2 aPosition;varying vec2 uv;void main(){uv=aPosition*.5+.5;gl_Position=vec4(aPosition,0.,1.);}'));
  gl.attachShader(p,compile(gl.FRAGMENT_SHADER,'precision highp float;uniform sampler2D uCurrent,uPrevious;uniform float uRatio,uPreviousRatio,uBlend;uniform vec2 uAtmosphere;varying vec2 uv;vec3 plate(sampler2D tex,float ratio){vec2 q=vec2((uv.x-.5)*ratio+.5,uv.y);return texture2D(tex,clamp(q,vec2(0.),vec2(1.))).rgb;}void main(){vec3 c=mix(plate(uPrevious,uPreviousRatio),plate(uCurrent,uRatio),uBlend);c=mix(c,vec3(dot(c,vec3(.299,.587,.114))),uAtmosphere.x);c=mix(c,vec3(.65,.765,.812),uAtmosphere.y);gl_FragColor=vec4(c,1.);}'));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));this.program=p;
  this.loc={position:gl.getAttribLocation(p,'aPosition'),current:gl.getUniformLocation(p,'uCurrent'),previous:gl.getUniformLocation(p,'uPrevious'),ratio:gl.getUniformLocation(p,'uRatio'),previousRatio:gl.getUniformLocation(p,'uPreviousRatio'),atmosphere:gl.getUniformLocation(p,'uAtmosphere'),blend:gl.getUniformLocation(p,'uBlend')};
  this.vertices=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.vertices);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1]),gl.STATIC_DRAW);
  for(const frame of this.frames){const image=new Image();image.onload=()=>{const tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);frame.texture=tex;frame.aspect=image.naturalWidth/image.naturalHeight;this.loaded++;};image.onerror=()=>this.errors.push(frame.src);image.src=frame.src;}
 }
 get ready(){return this.loaded===this.frames.length;}
 render(index,aspect,time){const frame=this.frames[index];if(!frame?.texture)return;
  if(this.camera!==index){this.previous=this.camera;this.camera=index;this.switchedAt=time;}
  const previous=this.frames[this.previous]?.texture?this.frames[this.previous]:frame,gl=this.gl,l=this.loc;
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(false);gl.useProgram(this.program);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,frame.texture);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,previous.texture);
  gl.uniform2fv(l.atmosphere,this.definition.atmosphere||[.18,.06]);gl.uniform1i(l.current,0);gl.uniform1i(l.previous,1);gl.uniform1f(l.ratio,aspect/frame.aspect);gl.uniform1f(l.previousRatio,aspect/previous.aspect);gl.uniform1f(l.blend,Math.min(1,(time-this.switchedAt)/.18));
  gl.bindBuffer(gl.ARRAY_BUFFER,this.vertices);gl.enableVertexAttribArray(l.position);gl.vertexAttribPointer(l.position,2,gl.FLOAT,false,8,0);gl.drawArrays(gl.TRIANGLES,0,6);
  gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
 }
}
window.YanjingBackdropRenderer=YanjingBackdropRenderer;
})();
