using System;
using UnityEngine;
using UnityEngine.Events;
using UnityEngine.Rendering;

namespace BrainwaveIntro
{
    /// The network's data, exported from the web intro by tools/export-network.mjs.
    [Serializable]
    public class NetworkData
    {
        public string text;
        public int nodeCount, curveCount, dustCount;
        public float viewDistance, halfWidth, halfHeight;
        public float[] start;
        public float[] nodes;    // 16 per gem: word xyz + ignite time, network xyz + delay, sizes + hue + role, spin + seed
        public float[] curves;   // 12 per curve: ends + kind + seed, offset + width, offset + delay
        public float[] dust;     // 4 per mote: xyz + seed
    }

    /// Plays the Brainwave+ intro in 3D: one spark, the word, then the neuron network.
    /// This object sits where the word appears, with its forward (blue) axis pointing
    /// away from the viewer. The viewer stands at ViewerPosition.
    [DisallowMultipleComponent]
    [AddComponentMenu("Brainwave/Brainwave Intro")]
    public class BrainwaveIntroPlayer : MonoBehaviour
    {
        // The web intro's timeline, in seconds.
        public const float ZoomFrom = 2.5f, WordFormed = 8.2f, MorphAt = 11.2f, MorphFor = 3.6f, Settled = 16.4f;

        [Header("Playback")]
        public bool playOnStart = true;
        [Range(0.1f, 3f)] public float speed = 1f;
        [Tooltip("Stay on the word until this is turned off.")]
        public bool holdWord;

        [Header("Placement")]
        [Tooltip("Metres per intro unit. The word is 3 units wide.")]
        [Min(0.01f)] public float metresPerUnit = 2f;
        [Tooltip("How far round the viewer the network wraps, in degrees. 0 keeps it flat, as in the video.")]
        [Range(0f, 340f)] public float wrapDegrees = 220f;
        [Tooltip("Stretches the network's depth. Only used when it wraps.")]
        [Range(1f, 4f)] public float depthScale = 2f;
        [Tooltip("Copies the video's pull-back by moving the scene. Good on a monitor, likely to cause motion sickness in a headset.")]
        public bool cinematicPullBack;

        [Header("Look")]
        [Range(0f, 2f)] public float glow = 1f;
        [Tooltip("The wide halo round each gem. Lower it if you add URP's Bloom.")]
        [Range(0f, 3f)] public float bloom = 1f;
        [Range(0.2f, 3f)] public float gemScale = 1f;
        [Range(0f, 2f)] public float fibreAlpha = 1f;
        [Tooltip("Brightness of faint fibres and halos in linear colour space.")]
        [Range(0f, 1f)] public float fibreGain = 0.4f;
        [Range(0f, 4f)] public float pulseRate = 1f;
        [Range(0.2f, 3f)] public float exposure = 1.1f;
        public Color cyan = new Color32(0x3f, 0xd3, 0xff, 0xff);
        public Color azure = new Color32(0x4a, 0x74, 0xff, 0xff);
        public Color violet = new Color32(0x8b, 0x5c, 0xff, 0xff);
        public Color orchid = new Color32(0xe0, 0x7c, 0xff, 0xff);

        [Header("Surroundings")]
        [Tooltip("Purple clouds and stars all round. Turn off for passthrough or your own room.")]
        public bool showNebula = true;
        public bool showDust = true;

        [Header("Quality (read once, when enabled)")]
        [Range(4, 24)] public int fibreSegments = 16;
        [Range(0f, 1f)] public float fibreFraction = 1f;

        [Header("Events")]
        public UnityEvent onWordFormed = new UnityEvent();
        public UnityEvent onNetworkSettled = new UnityEvent();

        public float CurrentTime { get { return time; } }
        public bool IsPlaying { get { return playing; } }
        public int HubCount { get { return hubs == null ? 0 : hubs.Length; } }

        /// Where the viewer's eyes should be, in world space.
        public Vector3 ViewerPosition
        {
            get { return transform.TransformPoint(0f, 0f, -ViewDistance * metresPerUnit); }
        }

        const int TexWidth = 1024;
        float ViewDistance { get { return data != null ? data.viewDistance : 1.755f; } }

        NetworkData data;
        int[] hubs;
        Transform content;
        GameObject nebula, dust;
        Material[] materials;
        Mesh[] meshes;
        Texture2D[] textures;
        float time, clock;
        bool playing, saidWord, saidSettled;

        void OnEnable()
        {
            if (!Build()) { enabled = false; return; }
            if (playOnStart) Play();
            Apply();
        }

        void OnDisable() { TearDown(); }

        void Update()
        {
            float dt = Mathf.Min(Time.deltaTime, 0.05f);
            clock = (clock + dt) % 2000f;
            if (playing) time += dt * speed;
            if (holdWord) time = Mathf.Min(time, MorphAt - 0.01f);
            Apply();
            if (!saidWord && time >= WordFormed) { saidWord = true; onWordFormed.Invoke(); }
            if (!saidSettled && time >= Settled) { saidSettled = true; onNetworkSettled.Invoke(); }
        }

        /// Starts from the first spark.
        public void Play() { Seek(0f); playing = true; }
        public void Pause() { playing = false; }
        public void Resume() { playing = true; }

        /// Jumps to a moment, in seconds. Events at or after it will still fire.
        public void Seek(float seconds)
        {
            time = Mathf.Max(0f, seconds);
            saidWord = time > WordFormed;
            saidSettled = time > Settled;
        }

        /// Jumps to the finished network, as the web intro's Skip does.
        public void Skip()
        {
            holdWord = false;
            playing = true;
            time = Mathf.Max(time, MorphAt + MorphFor + 3f);
        }

        /// The world position of a big hub gem once the network has formed. Use it to
        /// hang a course label or a button on the hub. Follows the hub's slow drift.
        public Vector3 GetHubPosition(int hub)
        {
            if (data == null || content == null) return transform.position;
            int i = hubs[hub] * 16;
            float[] n = data.nodes;
            float seed = n[i + 15];
            Vector3 p = new Vector3(n[i + 4], n[i + 5], n[i + 6]);
            float yaw = Yaw, pitch = Pitch;
            float c = Mathf.Cos(yaw), s = Mathf.Sin(yaw);
            p = new Vector3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
            c = Mathf.Cos(pitch); s = Mathf.Sin(pitch);
            p = new Vector3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
            p += 0.014f * new Vector3(Mathf.Sin(clock * 0.55f + seed * 31f), Mathf.Cos(clock * 0.47f + seed * 17f), Mathf.Sin(clock * 0.39f + seed * 7f));
            float wrap = wrapDegrees * Mathf.Deg2Rad;
            if (wrap >= 0.001f)
            {
                float a = p.x / data.halfWidth * wrap * 0.5f;
                float r = Mathf.Max(data.viewDistance + p.z * depthScale, 0.3f);
                p = new Vector3(Mathf.Sin(a) * r, p.y, Mathf.Cos(a) * r - data.viewDistance);
            }
            return content.TransformPoint(p);
        }

        /// The radius of a hub gem in metres, for sizing a collider.
        public float GetHubRadius(int hub)
        {
            return data == null ? 0f : data.nodes[hubs[hub] * 16 + 9] * gemScale * metresPerUnit;
        }

        float Yaw { get { return 0.07f * Mathf.Sin(clock * 0.06f); } }
        float Pitch { get { return 0.05f * Mathf.Sin(clock * 0.045f); } }

        static float Ease(float v)
        {
            v = Mathf.Clamp01(v);
            return v * v * v * (v * (v * 6f - 15f) + 10f);
        }

        void Apply()
        {
            float morph = time - MorphAt;
            float toNet = Ease(morph / MorphFor);
            content.localScale = Vector3.one * metresPerUnit;
            content.localPosition = cinematicPullBack ? PullBack(toNet) * metresPerUnit : Vector3.zero;
            nebula.SetActive(showNebula);
            dust.SetActive(showDust);
            foreach (Material m in materials)
            {
                m.SetFloat("_T", time);
                m.SetFloat("_Clock", clock);
                m.SetFloat("_MorphT", morph);
                m.SetFloat("_NetT", morph - 1.1f);
                m.SetFloat("_TextFade", 1f - Ease(morph / 0.9f));
                m.SetFloat("_Yaw", Yaw);
                m.SetFloat("_Pitch", Pitch);
                m.SetFloat("_Glow", glow);
                m.SetFloat("_Bloom", bloom);
                m.SetFloat("_PulseRate", pulseRate);
                m.SetFloat("_FiberAlpha", fibreAlpha);
                m.SetFloat("_FiberGain", fibreGain);
                m.SetFloat("_GemScale", gemScale);
                m.SetFloat("_WrapRad", wrapDegrees * Mathf.Deg2Rad);
                m.SetFloat("_DepthScale", depthScale);
                m.SetFloat("_Exposure", exposure);
                m.SetFloat("_Fog", Mathf.Lerp(0.8f, 0.3f, toNet));
                m.SetFloat("_FogIn", Ease((time - 0.6f) / 5.5f));
                // SetVector, not SetColor: the shader wants the hex values unconverted.
                m.SetVector("_C0", cyan);
                m.SetVector("_C1", azure);
                m.SetVector("_C2", violet);
                m.SetVector("_C3", orchid);
            }
        }

        // Where the scene must sit for the viewer to see what the web camera saw.
        Vector3 PullBack(float toNet)
        {
            float net = data.viewDistance, word = net / 1.04f;
            float z = Ease((time - ZoomFrom) / (WordFormed - ZoomFrom));
            float from = 0.24f * (1f + 0.25f * Mathf.Clamp01(time / ZoomFrom));
            float dist = Mathf.Exp(Mathf.Lerp(Mathf.Log(from), Mathf.Log(word), z));
            dist = Mathf.Lerp(dist * (1f - 0.04f * Mathf.Clamp01((time - WordFormed) / 3f)), net, toNet);
            float centre = 1f - Ease(z * 1.15f);
            return new Vector3(-data.start[0] * centre, -data.start[1] * centre, dist - net);
        }

        // ---- Building ----

        bool Build()
        {
            TextAsset json = Resources.Load<TextAsset>("BrainwaveIntro/network");
            if (json == null) { Debug.LogError("Brainwave Intro: network.json is missing.", this); return false; }
            data = JsonUtility.FromJson<NetworkData>(json.text);

            string[] names = { "Nebula", "Dust", "Fibres", "Glows", "Gems" };
            Shader[] shaders = new Shader[names.Length];
            for (int i = 0; i < names.Length; i++)
            {
                shaders[i] = Resources.Load<Shader>("BrainwaveIntro/" + names[i]);
                if (shaders[i] == null || !shaders[i].isSupported)
                {
                    Debug.LogError("Brainwave Intro: the " + names[i] + " shader didn't load. The project must use URP.", this);
                    return false;
                }
            }

            int found = 0;
            hubs = new int[data.nodeCount];
            for (int i = 0; i < data.nodeCount; i++) if (data.nodes[i * 16 + 11] > 1.5f) hubs[found++] = i;
            Array.Resize(ref hubs, found);

            textures = new Texture2D[] { ToTexture(data.nodes), ToTexture(data.curves), ToTexture(data.dust) };
            meshes = new Mesh[] { SphereMesh(), QuadMesh(data.dustCount), FibreMesh(), QuadMesh(data.nodeCount), GemMesh(data.nodeCount) };
            materials = new Material[names.Length];

            content = NewChild("Brainwave Network", transform);
            for (int i = 0; i < names.Length; i++)
            {
                Material m = new Material(shaders[i]);
                m.hideFlags = HideFlags.HideAndDontSave;
                m.SetTexture("_BwNodes", textures[0]);
                m.SetTexture("_BwCurves", textures[1]);
                m.SetTexture("_BwDust", textures[2]);
                m.SetFloat("_ViewDist", data.viewDistance);
                m.SetFloat("_HalfWidth", data.halfWidth);
                m.SetFloat("_Segments", fibreSegments);
                m.SetVector("_Ground", new Vector4(0x07 / 255f, 0x0a / 255f, 0x24 / 255f, 1f));
                m.SetVector("_GroundEdge", new Vector4(0x02 / 255f, 0x03 / 255f, 0x10 / 255f, 1f));
                materials[i] = m;

                // The nebula is scenery: it stays put while the rest can move.
                Transform part = NewChild(names[i], i == 0 ? transform : content);
                part.gameObject.AddComponent<MeshFilter>().sharedMesh = meshes[i];
                MeshRenderer r = part.gameObject.AddComponent<MeshRenderer>();
                r.sharedMaterial = m;
                r.shadowCastingMode = ShadowCastingMode.Off;
                r.receiveShadows = false;
                r.lightProbeUsage = LightProbeUsage.Off;
                r.reflectionProbeUsage = ReflectionProbeUsage.Off;
                if (i == 0) { nebula = part.gameObject; part.localPosition = new Vector3(0f, 0f, -data.viewDistance * metresPerUnit); }
                if (i == 1) dust = part.gameObject;
            }
            return true;
        }

        Transform NewChild(string childName, Transform parent)
        {
            GameObject go = new GameObject(childName);
            go.hideFlags = HideFlags.DontSave;
            go.layer = gameObject.layer;
            go.transform.SetParent(parent, false);
            return go.transform;
        }

        void TearDown()
        {
            if (content != null) Destroy(content.gameObject);
            if (nebula != null) Destroy(nebula);
            if (materials != null) foreach (Material m in materials) if (m != null) Destroy(m);
            if (meshes != null) foreach (Mesh m in meshes) if (m != null) Destroy(m);
            if (textures != null) foreach (Texture2D t in textures) if (t != null) Destroy(t);
            content = null; nebula = null; dust = null; materials = null; meshes = null; textures = null; data = null; hubs = null;
        }

        static Texture2D ToTexture(float[] values)
        {
            int rows = Mathf.CeilToInt(values.Length / 4f / TexWidth);
            float[] padded = new float[rows * TexWidth * 4];
            Array.Copy(values, padded, values.Length);
            Texture2D t = new Texture2D(TexWidth, rows, TextureFormat.RGBAFloat, false, true);
            t.filterMode = FilterMode.Point;
            t.wrapMode = TextureWrapMode.Clamp;
            t.hideFlags = HideFlags.HideAndDontSave;
            t.SetPixelData(padded, 0);
            t.Apply(false, true);
            return t;
        }

        // The shaders place every vertex, so the bounds only need to cover everything.
        static Mesh NewMesh(Vector3[] positions, Vector4[] extra, int[] triangles)
        {
            Mesh m = new Mesh();
            m.hideFlags = HideFlags.HideAndDontSave;
            m.indexFormat = IndexFormat.UInt32;
            m.vertices = positions;
            if (extra != null) m.SetUVs(0, extra);
            m.SetTriangles(triangles, 0, false);
            m.bounds = new Bounds(Vector3.zero, Vector3.one * 60f);
            return m;
        }

        static Mesh QuadMesh(int count)
        {
            Vector3[] p = new Vector3[count * 4];
            Vector4[] d = new Vector4[count * 4];
            int[] t = new int[count * 6];
            for (int i = 0; i < count; i++)
            {
                int v = i * 4, k = i * 6;
                p[v] = new Vector3(-1f, -1f, 0f); p[v + 1] = new Vector3(1f, -1f, 0f);
                p[v + 2] = new Vector3(-1f, 1f, 0f); p[v + 3] = new Vector3(1f, 1f, 0f);
                for (int c = 0; c < 4; c++) d[v + c] = new Vector4(i, 0f, 0f, 0f);
                t[k] = v; t[k + 1] = v + 1; t[k + 2] = v + 2; t[k + 3] = v + 2; t[k + 4] = v + 1; t[k + 5] = v + 3;
            }
            return NewMesh(p, d, t);
        }

        Mesh FibreMesh()
        {
            int kept = 0;
            bool[] keep = new bool[data.curveCount];
            for (int i = 0; i < data.curveCount; i++)
            {
                // The word's own links always stay; fibres thin out evenly.
                keep[i] = data.curves[i * 12 + 2] < 0.5f || data.curves[i * 12 + 3] <= fibreFraction;
                if (keep[i]) kept++;
            }
            int across = (fibreSegments + 1) * 2, v = 0, k = 0;
            Vector3[] p = new Vector3[kept * across];
            Vector4[] d = new Vector4[kept * across];
            int[] t = new int[kept * fibreSegments * 6];
            for (int i = 0; i < data.curveCount; i++)
            {
                if (!keep[i]) continue;
                for (int s = 0; s <= fibreSegments; s++)
                {
                    float at = s / (float)fibreSegments;
                    p[v] = new Vector3(at, -1f, 0f);
                    p[v + 1] = new Vector3(at, 1f, 0f);
                    d[v] = d[v + 1] = new Vector4(i, 0f, 0f, 0f);
                    if (s < fibreSegments)
                    {
                        t[k] = v; t[k + 1] = v + 2; t[k + 2] = v + 1; t[k + 3] = v + 1; t[k + 4] = v + 2; t[k + 5] = v + 3;
                        k += 6;
                    }
                    v += 2;
                }
            }
            return NewMesh(p, d, t);
        }

        static readonly int[] IcoFaces =
        {
            0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11,
            1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8,
            3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9,
            4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1
        };

        static Vector3[] IcoCorners()
        {
            const float g = 1.618034f;
            Vector3[] v =
            {
                new Vector3(-1, g, 0), new Vector3(1, g, 0), new Vector3(-1, -g, 0), new Vector3(1, -g, 0),
                new Vector3(0, -1, g), new Vector3(0, 1, g), new Vector3(0, -1, -g), new Vector3(0, 1, -g),
                new Vector3(g, 0, -1), new Vector3(g, 0, 1), new Vector3(-g, 0, -1), new Vector3(-g, 0, 1)
            };
            for (int i = 0; i < v.Length; i++) v[i] = v[i].normalized;
            return v;
        }

        static Mesh GemMesh(int count)
        {
            Vector3[] ico = IcoCorners();
            Vector3[] p = new Vector3[count * 60];
            Vector3[] n = new Vector3[count * 60];
            Vector4[] d = new Vector4[count * 60];
            int[] t = new int[count * 60];
            for (int i = 0; i < count; i++)
            {
                for (int f = 0; f < 60; f += 3)
                {
                    Vector3 a = ico[IcoFaces[f]], b = ico[IcoFaces[f + 1]], c = ico[IcoFaces[f + 2]];
                    Vector3 normal = Vector3.Cross(b - a, c - a).normalized;
                    int v = i * 60 + f;
                    p[v] = a; p[v + 1] = b; p[v + 2] = c;
                    n[v] = n[v + 1] = n[v + 2] = normal;
                    d[v] = new Vector4(i, 1f, 0f, 0f);
                    d[v + 1] = new Vector4(i, 0f, 1f, 0f);
                    d[v + 2] = new Vector4(i, 0f, 0f, 1f);
                    t[v] = v; t[v + 1] = v + 1; t[v + 2] = v + 2;
                }
            }
            Mesh m = NewMesh(p, d, t);
            m.normals = n;
            return m;
        }

        // A ball of sky, 40 m across, seen from inside.
        static Mesh SphereMesh()
        {
            const int rings = 24, around = 48;
            Vector3[] p = new Vector3[(rings + 1) * (around + 1)];
            int[] t = new int[rings * around * 6];
            int v = 0, k = 0;
            for (int y = 0; y <= rings; y++)
            {
                for (int x = 0; x <= around; x++)
                {
                    float lat = Mathf.PI * y / rings, lon = Mathf.PI * 2f * x / around;
                    p[v] = 20f * new Vector3(Mathf.Sin(lat) * Mathf.Sin(lon), Mathf.Cos(lat), Mathf.Sin(lat) * Mathf.Cos(lon));
                    if (y < rings && x < around)
                    {
                        int below = v + around + 1;
                        t[k] = v; t[k + 1] = v + 1; t[k + 2] = below; t[k + 3] = below; t[k + 4] = v + 1; t[k + 5] = below + 1;
                        k += 6;
                    }
                    v++;
                }
            }
            return NewMesh(p, null, t);
        }

#if UNITY_EDITOR
        void OnDrawGizmos()
        {
            Gizmos.matrix = transform.localToWorldMatrix;
            Gizmos.color = new Color(0.55f, 0.36f, 1f);
            Gizmos.DrawWireCube(Vector3.zero, new Vector3(3f, 0.55f, 0.05f) * metresPerUnit);
            Gizmos.color = new Color(0.25f, 0.83f, 1f);
            Gizmos.DrawWireSphere(new Vector3(0f, 0f, -ViewDistance * metresPerUnit), 0.12f);
        }
#endif
    }
}
