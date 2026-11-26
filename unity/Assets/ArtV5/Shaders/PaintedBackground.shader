Shader "Yanjing/PaintedBackground" {
 Properties {_MainTex("Registered plate",2D)="white"{} _Ratio("Height-locked crop",Float)=1 _Desaturation("Desaturation",Float)=.18 _Haze("Atmosphere",Float)=.06}
 SubShader {Tags {"Queue"="Background" "RenderType"="Opaque" "IgnoreProjector"="True"}
 Pass {ZWrite Off ZTest Always Cull Off Lighting Off
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "UnityCG.cginc"
 sampler2D _MainTex;float _Ratio;float _Desaturation,_Haze;
 struct appdata {float4 vertex:POSITION;float2 uv:TEXCOORD0;};
 struct v2f {float4 vertex:SV_POSITION;float2 uv:TEXCOORD0;};
 v2f vert(appdata v){v2f o;o.vertex=UnityObjectToClipPos(v.vertex);o.uv=v.uv;return o;}
 fixed4 frag(v2f i):SV_Target {float2 uv=float2((i.uv.x-.5)*_Ratio+.5,i.uv.y);float3 c=tex2D(_MainTex,saturate(uv)).rgb;c=lerp(c,dot(c,float3(.299,.587,.114)).xxx,_Desaturation);c=lerp(c,float3(.65,.765,.812),_Haze);return float4(c,1);}
 ENDCG
 }}
}
