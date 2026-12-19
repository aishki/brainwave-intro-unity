// The Unity side: properties, data textures, stereo, and colour output.
#ifndef BRAINWAVE_UNITY_INCLUDED
#define BRAINWAVE_UNITY_INCLUDED
#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"

// The data sits in float textures rather than buffers, so it also works on
// mobile GPUs that can't read buffers in a vertex shader.
Texture2D<float4> _BwNodes;
Texture2D<float4> _BwCurves;
Texture2D<float4> _BwDust;
#define BW_WIDTH 1024
#define BW_FETCH(tex, i) tex.Load(int3((i) % BW_WIDTH, (i) / BW_WIDTH, 0))
#define BW_NODE(i) BW_FETCH(_BwNodes, i)
#define BW_CURVE(i) BW_FETCH(_BwCurves, i)
#define BW_DUST(i) BW_FETCH(_BwDust, i)
#ifndef BW_OCTAVES
#define BW_OCTAVES 4
#endif

CBUFFER_START(UnityPerMaterial)
float4 _C0; float4 _C1; float4 _C2; float4 _C3;
float4 _Ground; float4 _GroundEdge;
float _T; float _Clock; float _MorphT; float _NetT; float _TextFade;
float _Yaw; float _Pitch; float _Glow; float _PulseRate; float _FiberAlpha; float _GemScale;
float _WrapRad; float _DepthScale; float _ViewDist; float _HalfWidth;
float _Fog; float _FogIn; float _Exposure; float _Segments; float _FiberGain; float _Bloom;
CBUFFER_END

#ifdef UNITY_COLORSPACE_GAMMA
#define BW_GAMMA_SPACE
#endif
#include "BrainwaveCore.hlsl"

float3 BwCamera() { return TransformWorldToObject(GetCameraPositionWS()); }

#define BW_HIDDEN float4(2.0, 2.0, 2.0, 1.0)
#endif
