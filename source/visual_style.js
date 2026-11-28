// Shared flat palette lighting for the V6 foreground, including real cast shadows.
(()=>{'use strict';
const lightUniforms=`
uniform sampler2D uShadowMap; uniform mat4 uShadowVP; uniform float uShadowReady;uniform vec2 uShadowTexel;
float shadowVisibility(vec3 w,vec3 N){
 if(uShadowReady<.5)return 1.;
 vec4 p=uShadowVP*vec4(w+N*.035,1.);vec3 q=p.xyz/p.w*.5+.5;
 if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z<0.||q.z>1.)return 1.;
 float lit=0.;float bias=.0007;vec2 pixel=uShadowTexel;
 for(int x=0;x<2;x++)for(int y=0;y<2;y++){
  vec3 encoded=texture2D(uShadowMap,q.xy+(vec2(float(x),float(y))-.5)*pixel).rgb;
  float depth=dot(encoded,vec3(1.,1./255.,1./65025.));
  lit+=q.z-bias<=depth?1.:0.;
 }
 return lit*.25;
}
vec3 flatSurface(vec3 base,vec3 N,vec3 w){
 float n=dot(normalize(N),normalize(vec3(-.5,.8,-.35)));
 float band=n>.55?1.:n>.025?.86:0.;
 float visibility=shadowVisibility(w,normalize(N));
 if(visibility<.5)band=0.;
 vec3 shadow=mix(base*.65,vec3(.36,.38,.50),.72);
 float originalLuma=dot(base,vec3(.299,.587,.114));
 shadow*=min(1.,originalLuma*.72/max(.001,dot(shadow,vec3(.299,.587,.114))));
 return mix(shadow,base,band);
}`;
window.YANJING_VISUAL_STYLE={
 lightUniforms,
 fragment:`precision highp float;uniform vec3 uColor;uniform float uInk,uWhite,uTintFloor,uGarmentClip;uniform vec4 uHemPlane;varying vec3 normal,world;`+lightUniforms+`
 void main(){if(uGarmentClip>.5&&dot(uHemPlane,vec4(world,1.))>0.)discard;vec3 base=uWhite>.5&&uInk<.5?vec3(.78,.80,.82):uColor;
 if(uInk>.5){gl_FragColor=vec4(base,1.);return;}
 vec3 color=flatSurface(base,normal,world);
 if(uTintFloor>0.){float brightness=dot(color,vec3(.299,.587,.114))/max(.001,dot(base,vec3(.299,.587,.114)));color=base*max(uTintFloor,min(1.,brightness));}
 gl_FragColor=vec4(color,1.);}`,
 legacyFragment:`precision highp float;uniform vec3 uColor;uniform float uLine,uWhite;varying vec3 vNormal,vWorld;`+lightUniforms+`
 void main(){if(uLine>.5){gl_FragColor=vec4(.16,.19,.26,1.);return;}
 gl_FragColor=vec4(flatSurface(uColor,vNormal,vWorld),1.);}`
};
})();
