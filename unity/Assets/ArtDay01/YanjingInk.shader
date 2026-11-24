Shader "Yanjing/Day01InkToon" {
 Properties { _Color("Base Color", Color)=(1,1,1,1) _Ink("Ink",Color)=(.08,.12,.16,1) _Outline("Outline metres",Float)=.014 _Hatch("Shadow hatch",Range(0,1))=.28 }
 SubShader { Tags {"RenderType"="Opaque"} LOD 100
 Pass { Cull Front ZWrite On
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 float _Outline; fixed4 _Ink;
 struct appdata {float4 vertex:POSITION;float3 normal:NORMAL;};
 float4 vert(appdata v):SV_POSITION {v.vertex.xyz+=normalize(v.normal)*_Outline;return UnityObjectToClipPos(v.vertex);}
 fixed4 frag():SV_Target{return _Ink;}
 ENDCG
 }
 Pass { Cull Back
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 fixed4 _Color;float _Hatch;
 struct appdata {float4 vertex:POSITION;float3 normal:NORMAL;};
 struct v2f {float4 pos:SV_POSITION;float3 n:TEXCOORD0;float3 wp:TEXCOORD1;};
 v2f vert(appdata v){v2f o;o.pos=UnityObjectToClipPos(v.vertex);o.n=UnityObjectToWorldNormal(v.normal);o.wp=mul(unity_ObjectToWorld,v.vertex).xyz;return o;}
 fixed4 frag(v2f i):SV_Target{float n=dot(normalize(i.n),normalize(float3(-.5,.8,-.35)));float shade=n>.50?1:n>.05?.84:.66;float pattern=step(.12,frac((i.wp.x+i.wp.y+i.wp.z*.45)*12));float hatch=lerp(1,lerp(1,pattern*.25+.75,_Hatch),step(n,.05));return fixed4(_Color.rgb*shade*hatch,1);}
 ENDCG
 }
 } Fallback "Unlit/Color"
}
