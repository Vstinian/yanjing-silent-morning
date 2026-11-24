Shader "Yanjing/Day02Surface" {
 Properties { _Color("Color",Color)=(1,1,1,1) _InkOnly("Geometry ink",Float)=0 }
 SubShader {Tags{"RenderType"="Opaque"} Pass { Cull Back
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float4 _Color;float _InkOnly;
 struct appdata{float4 vertex:POSITION;float3 normal:NORMAL;};
 struct v2f{float4 position:SV_POSITION;float3 normal:TEXCOORD0;float3 world:TEXCOORD1;};
 v2f vert(appdata v){v2f o;o.position=UnityObjectToClipPos(v.vertex);o.normal=UnityObjectToWorldNormal(v.normal);o.world=mul(unity_ObjectToWorld,v.vertex).xyz;return o;}
 fixed4 frag(v2f i):SV_Target{float n=dot(normalize(i.normal),normalize(float3(-.5,.8,-.35)));float shade=_InkOnly>.5?1:(n>.5?1:n>.05?.84:.65);float hatch=(_InkOnly<.5&&n<.05)?(.94+.06*step(.15,frac((i.world.x+i.world.y+i.world.z*.4)*12))):1;return float4(_Color.rgb*shade*hatch,1);}
 ENDCG
 }} Fallback "Unlit/Color"
}
