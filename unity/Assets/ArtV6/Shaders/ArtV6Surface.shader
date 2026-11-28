Shader "Yanjing/ArtV6Surface" {
 Properties {_Color("Flat color",Color)=(1,1,1,1) _InkOnly("Geometry ink",Float)=0 _Background("Distant art",Float)=0 _Rock("Mountain planes",Float)=0 _TintFloor("Warm material visibility",Float)=0 _PainterGarmentClip("Hide body inside robe",Float)=0 _PainterHemPlane("Robe hem",Vector)=(0,1,0,-10000)}
 SubShader {Tags {"RenderType"="Opaque"}
 Pass { Tags {"LightMode"="ForwardBase"} Cull Back
 CGPROGRAM
 #pragma target 3.0
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile_fwdbase
 #include "UnityCG.cginc"
 #include "AutoLight.cginc"
 float4 _Color,_PainterHemPlane;float _InkOnly,_TintFloor,_PainterGarmentClip;
 struct appdata {float4 vertex:POSITION;float3 normal:NORMAL;};
 struct v2f {float4 pos:SV_POSITION;float3 normal:TEXCOORD0;float3 world:TEXCOORD1;SHADOW_COORDS(2)};
 v2f vert(appdata v){v2f o;o.pos=UnityObjectToClipPos(v.vertex);o.normal=UnityObjectToWorldNormal(v.normal);o.world=mul(unity_ObjectToWorld,v.vertex).xyz;TRANSFER_SHADOW(o);return o;}
 fixed4 frag(v2f i):SV_Target{
  if(_PainterGarmentClip>.5)clip(-dot(_PainterHemPlane,float4(i.world,1)));
  if(_InkOnly>.5)return _Color;
  float3 base=_Color.rgb;float n=dot(normalize(i.normal),normalize(float3(-.5,.8,-.35)));
  float band=n>.55?1:n>.025?.86:0;
  float cast=SHADOW_ATTENUATION(i);if(cast<.5)band=0;
  float3 shadow=lerp(base*.65,float3(.36,.38,.50),.72);
  float originalLuma=dot(base,float3(.299,.587,.114));
  shadow*=min(1,originalLuma*.72/max(.001,dot(shadow,float3(.299,.587,.114))));
  float3 color=lerp(shadow,base,band);
  if(_TintFloor>0){float brightness=dot(color,float3(.299,.587,.114))/max(.001,originalLuma);color=base*max(_TintFloor,min(1,brightness));}
  return float4(color,1);
 }
 ENDCG
 }
 UsePass "Legacy Shaders/VertexLit/SHADOWCASTER"
 }
 Fallback "Diffuse"
}
