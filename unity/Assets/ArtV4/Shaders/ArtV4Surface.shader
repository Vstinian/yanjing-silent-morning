Shader "Yanjing/ArtV4Surface" {
 Properties { _Color("Flat color",Color)=(1,1,1,1) _InkOnly("Geometry ink",Float)=0 _Background("Distant art",Float)=0 _Rock("Rock hatching",Float)=0 }
 SubShader { Tags {"RenderType"="Opaque"} Pass { Cull Back
 CGPROGRAM
 #pragma target 3.0
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float4 _Color; float _InkOnly; float _Background; float _Rock;
 struct appdata {float4 vertex:POSITION;float3 normal:NORMAL;};
 struct v2f {float4 position:SV_POSITION;float3 normal:TEXCOORD0;float3 world:TEXCOORD1;};
 v2f vert(appdata v){v2f o;o.position=UnityObjectToClipPos(v.vertex);o.normal=UnityObjectToWorldNormal(v.normal);o.world=mul(unity_ObjectToWorld,v.vertex).xyz;return o;}
 fixed4 frag(v2f i):SV_Target {
  if(_InkOnly>.5)return _Color;
  float3 normal=normalize(i.normal);
  float n=dot(normal,normalize(float3(-.5,.8,-.35)));
  float shade=_Background>.5?(n>.5?1:n>.05?.97:.88):(n>.5?1:n>.05?.86:.68);
  float3 color=_Color.rgb*shade;
  if(n<.05&&_Background<.5)color=lerp(color,float3(.43,.55,.64)*_Color.rgb,.14);
  // Surface-aligned world-space strokes: fixed to the building, with pixel antialiasing.
  float coord=abs(normal.y)>.7?(i.world.x+i.world.z)*.8:
      abs(normal.x)>abs(normal.z)?i.world.y+i.world.z*.16:i.world.y+i.world.x*.10;
  if(_Rock>.5)coord=i.world.y+i.world.x*.42+i.world.z*.19;float phase=coord*(_Rock>.5?6:14);
  float footprint=max(fwidth(phase),.008);
  float distanceToLine=min(frac(phase),1-frac(phase));
  float stroke=1-smoothstep(.035,.035+footprint,distanceToLine);
  float fade=1-smoothstep(.32,.85,footprint);
  float weight=abs(normal.y)>.92?0:n>.5?.035:n>.05?.15:.36;
  color=lerp(color,_Background>.5?float3(.54,.64,.65):float3(.16,.24,.29),stroke*fade*weight*(_Background>.5?.4:_Rock>.5?.28:1));
  return float4(color,1);
 }
 ENDCG
 }} Fallback "Unlit/Color"
}
