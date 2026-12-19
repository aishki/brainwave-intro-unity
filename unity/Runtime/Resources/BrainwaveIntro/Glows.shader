Shader "Brainwave/Glows"
{
    // Set by BrainwaveIntroPlayer.
    Properties
    {
        [HideInInspector] _BwNodes ("BwNodes", 2D) = "black" {}
        [HideInInspector] _BwCurves ("BwCurves", 2D) = "black" {}
        [HideInInspector] _BwDust ("BwDust", 2D) = "black" {}
        [HideInInspector] _C0 ("C0", Vector) = (0, 0, 0, 0)
        [HideInInspector] _C1 ("C1", Vector) = (0, 0, 0, 0)
        [HideInInspector] _C2 ("C2", Vector) = (0, 0, 0, 0)
        [HideInInspector] _C3 ("C3", Vector) = (0, 0, 0, 0)
        [HideInInspector] _Ground ("Ground", Vector) = (0, 0, 0, 0)
        [HideInInspector] _GroundEdge ("GroundEdge", Vector) = (0, 0, 0, 0)
        [HideInInspector] _T ("T", Float) = 0
        [HideInInspector] _Clock ("Clock", Float) = 0
        [HideInInspector] _MorphT ("MorphT", Float) = 0
        [HideInInspector] _NetT ("NetT", Float) = 0
        [HideInInspector] _TextFade ("TextFade", Float) = 0
        [HideInInspector] _Yaw ("Yaw", Float) = 0
        [HideInInspector] _Pitch ("Pitch", Float) = 0
        [HideInInspector] _Glow ("Glow", Float) = 0
        [HideInInspector] _PulseRate ("PulseRate", Float) = 0
        [HideInInspector] _FiberAlpha ("FiberAlpha", Float) = 0
        [HideInInspector] _GemScale ("GemScale", Float) = 0
        [HideInInspector] _WrapRad ("WrapRad", Float) = 0
        [HideInInspector] _DepthScale ("DepthScale", Float) = 0
        [HideInInspector] _ViewDist ("ViewDist", Float) = 0
        [HideInInspector] _HalfWidth ("HalfWidth", Float) = 0
        [HideInInspector] _Fog ("Fog", Float) = 0
        [HideInInspector] _FogIn ("FogIn", Float) = 0
        [HideInInspector] _Exposure ("Exposure", Float) = 0
        [HideInInspector] _Segments ("Segments", Float) = 0
        [HideInInspector] _FiberGain ("FiberGain", Float) = 0
        [HideInInspector] _Bloom ("Bloom", Float) = 0
    }
    SubShader
    {
        Tags { "RenderPipeline" = "UniversalPipeline" "RenderType" = "Transparent" "Queue" = "Transparent+1" "IgnoreProjector" = "True" }
        Pass
        {
            Blend One One
            ZWrite Off
            Cull Off
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex vert
            #pragma fragment frag
            #pragma multi_compile_instancing
            #include "BrainwaveUnity.hlsl"

            struct A { float3 corner : POSITION; float4 data : TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID };
            struct V
            {
                float4 pos : SV_POSITION;
                float2 local : TEXCOORD0;
                float3 color : TEXCOORD1;
                nointerpolation float3 shape : TEXCOORD2;
                UNITY_VERTEX_OUTPUT_STEREO
            };
            V vert(A i)
            {
                V o = (V)0;
                UNITY_SETUP_INSTANCE_ID(i);
                UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);
                float3 p; float3 color; float3 shape;
                bool on = BwGlowVertex((int)(i.data.x + 0.5), i.corner.xy, BwCamera(), p, color, shape);
                o.pos = on ? TransformObjectToHClip(p) : BW_HIDDEN;
                o.local = i.corner.xy;
                o.color = color;
                o.shape = shape;
                return o;
            }
            float4 frag(V i) : SV_Target
            {
                UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(i);
                return float4(BwOutputFaint(BwGlowColor(i.local, i.color, i.shape)), 0.0);
            }
            ENDHLSL
        }
    }
}
