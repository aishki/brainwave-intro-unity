// The spark intro's maths, ported from web/spark.js. Everything here works in the
// intro's own units (the word is 3 units wide), in the object's local space.
// "Pixels" in the original become reference pixels: a 900-pixel-tall view at the
// original lens, so the look doesn't depend on the headset's resolution.
#ifndef BRAINWAVE_CORE_INCLUDED
#define BRAINWAVE_CORE_INCLUDED

#define BW_REF_PX 720.0   // reference pixels per unit, one unit away (1.6 * 900 / 2)
#define BW_PI 3.14159265

struct BwNode {
    float3 flatPos;  // before wrapping round the viewer
    float3 pos;      // where it is drawn
    float energy;
    float size;
    float hue;
    float k;         // 0 in the word, 1 in the network
    float vis;
    float seed;
    float3 axis;
};

float BwHash11(float x) { return frac(sin(x * 127.1 + 311.7) * 43758.5453); }

float3 BwRamp(float h) {
    float x = clamp(h, 0.0, 1.0) * 3.0;
    if (x < 1.0) { return lerp(_C0.rgb, _C1.rgb, x); }
    if (x < 2.0) { return lerp(_C1.rgb, _C2.rgb, x - 1.0); }
    return lerp(_C2.rgb, _C3.rgb, x - 2.0);
}

float3 BwRotY(float3 p, float a) {
    float c = cos(a); float s = sin(a);
    return float3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}

float3 BwRotX(float3 p, float a) {
    float c = cos(a); float s = sin(a);
    return float3(p.x, c * p.y - s * p.z, s * p.y + c * p.z);
}

// Not in the original: bends the flat network round a viewer who stands
// _ViewDist in front of the word.
float3 BwWrap(float3 p, float k) {
    if (_WrapRad < 0.001) { return p; }
    float a = p.x / _HalfWidth * _WrapRad * 0.5;
    float r = max(_ViewDist + p.z * _DepthScale, 0.3);
    return lerp(p, float3(sin(a) * r, p.y, cos(a) * r - _ViewDist), k);
}

// nodes.wgsl: ignition, the flight from the lettering into the network, twinkle.
BwNode BwGetNode(int i) {
    float4 textPos = BW_NODE(i * 4);
    float4 netPos = BW_NODE(i * 4 + 1);
    float4 info = BW_NODE(i * 4 + 2);   // size in word, size in network, hue, role
    float4 spin = BW_NODE(i * 4 + 3);
    float seed = spin.w;

    float since = _T - textPos.w;
    float vis = 0.0;
    float eText = 0.0;
    if (since > 0.0) {
        vis = smoothstep(0.0, 0.08, since);
        float tw = 0.5 + 0.5 * sin(_Clock * (1.1 + seed * 2.3) + seed * 40.0);
        eText = 0.32 + 0.2 * tw + exp(-since * 1.8) * 3.2;
    }

    float k0 = clamp((_MorphT - netPos.w) / 2.2, 0.0, 1.0);
    float k = k0 * k0 * k0 * (k0 * (k0 * 6.0 - 15.0) + 10.0);
    float3 np = BwRotX(BwRotY(netPos.xyz, _Yaw), _Pitch);
    np += 0.014 * float3(sin(_Clock * 0.55 + seed * 31.0), cos(_Clock * 0.47 + seed * 17.0), sin(_Clock * 0.39 + seed * 7.0));
    float3 tp = textPos.xyz + 0.002 * float3(sin(_Clock * 1.7 + seed * 50.0), cos(_Clock * 1.3 + seed * 23.0), 0.0);
    float3 arcDir = normalize(float3(BwHash11(seed * 13.0) - 0.5, BwHash11(seed * 29.0) - 0.5, BwHash11(seed * 7.0) - 0.2));
    float arc = sin(k * BW_PI);

    float role = info.w;
    float tw2 = 0.5 + 0.5 * sin(_Clock * (0.8 + seed * 1.7) + seed * 90.0);
    float eNet = 0.45 + 0.35 * tw2;
    if (role > 1.5) {
        eNet = 0.95 + 1.8 * pow(max(0.0, sin(_Clock * 0.45 + seed * 20.0)), 24.0);
    } else if (role > 0.5) {
        eNet = 0.8 + 0.4 * tw2 + 1.6 * pow(max(0.0, sin(_Clock * 0.6 + seed * 33.0)), 40.0);
    }

    BwNode n;
    n.flatPos = lerp(tp, np, k) + arcDir * arc * 0.38;
    n.pos = BwWrap(n.flatPos, k);
    n.energy = lerp(eText, eNet, k) + arc * 0.7;
    n.size = lerp(info.x, info.y, k) * _GemScale;
    n.hue = lerp(0.66 + BwHash11(seed * 3.7) * 0.22, info.z, k);
    n.k = k;
    n.vis = max(vis, k);
    n.seed = seed;
    n.axis = normalize(spin.xyz + float3(0.0001, 0.0001, 0.0001));
    return n;
}

float3 BwRotate(float3 v, float3 axis, float a) {
    float c = cos(a); float s = sin(a);
    return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);
}

// ---- Gems ----
// corner and faceNormal come from a unit icosahedron. Returns false to hide it.
bool BwGemVertex(int index, float3 corner, float3 faceNormal, float3 cam,
                 out float3 pos, out float3 normal, out float4 look) {
    BwNode n = BwGetNode(index);
    pos = n.pos; normal = faceNormal; look = float4(0.0, 0.0, 0.0, 0.0);
    float dist = length(n.pos - cam);
    if (n.vis < 0.01 || dist < 0.02 || n.size * BW_REF_PX / dist < 0.8) { return false; }
    float ang = _Clock * (0.25 + n.seed * 0.5) + n.seed * 6.283;
    float3 stretch = float3(1.0, 1.0 + n.seed * 0.35, 1.0 - n.seed * 0.15);
    pos = n.pos + BwRotate(corner * stretch, n.axis, ang) * n.size;
    normal = normalize(BwRotate(faceNormal / stretch, n.axis, ang));
    look = float4(n.energy, n.hue, n.vis, n.k);
    return true;
}

// toCam: unit vector from the gem to the viewer.
float3 BwGemColor(float3 bary, float3 n, float3 toCam, float4 look) {
    float facing = abs(dot(n, toCam));
    float rim = pow(1.0 - min(facing, 1.0), 2.0);
    // The original key light sits up and to the left of the viewer.
    float3 right = normalize(cross(toCam, float3(0.0, 1.0, 0.001)));
    float3 L = normalize(-0.5 * right + 0.7 * float3(0.0, 1.0, 0.0) + 0.6 * toCam);
    float lit = max(dot(n, L), 0.0);
    float hue = max(look.y + n.y * 0.14 + n.x * 0.07, lerp(0.62, -1.0, look.w));
    float3 col = BwRamp(hue);
    float energy = look.x * look.z;
    float edge = 1.0 - smoothstep(0.0, 0.08, min(bary.x, min(bary.y, bary.z)));
    float3 light = col * energy * (0.1 + 0.32 * lit + 0.55 * rim);
    light += lerp(col, float3(1.0, 1.0, 1.0), 0.35) * energy * edge * 0.55;
    return light * 0.9;
}

// ---- Camera-facing quads: gem glows and dust ----
float3 BwBillboard(float3 centre, float2 corner, float radius, float3 cam) {
    float3 toCam = normalize(cam - centre);
    float3 right = normalize(cross(toCam, float3(0.0, 1.0, 0.001)));
    float3 up = cross(right, toCam);
    return centre + (right * corner.x + up * corner.y) * radius;
}

bool BwGlowVertex(int index, float2 corner, float3 cam, out float3 pos, out float3 color, out float3 shape) {
    BwNode n = BwGetNode(index);
    pos = n.pos; color = float3(0.0, 0.0, 0.0); shape = float3(0.1, 1.0, 0.0);
    float dist = length(n.pos - cam);
    if (n.vis < 0.01 || dist < 0.02) { return false; }
    float ppu = BW_REF_PX / dist;
    float sizePx = n.size * ppu;
    float energy = n.energy * n.vis;
    float r = sizePx * (2.4 + _Glow * 1.6) * (0.7 + 0.25 * min(energy, 3.0)) + 3.0;
    // The original blurs the whole picture for its bloom. That is too costly on a
    // headset, so each gem carries its own wide halo instead.
    float wide = r + _Glow * (6.0 + sizePx * 3.5);
    pos = BwBillboard(n.pos, corner, wide / ppu, cam);
    color = BwRamp(n.hue) * energy / (1.0 + sizePx / 14.0);
    shape = float3(clamp(min(sizePx * 0.4, 3.5) / r, 0.03, 0.5), wide / r, _Bloom * min(0.1 + sizePx / 20.0, 1.3));
    return true;
}

// shape: size of the hot core, how much wider the quad is than the glow, bloom strength.
float3 BwGlowColor(float2 local, float3 color, float3 shape) {
    float w2 = dot(local, local);
    float bloom = (exp(-w2 * 14.0) + 0.22 * exp(-w2 * 4.0)) * (1.0 - smoothstep(0.5, 1.0, w2)) * shape.z;
    float r2 = w2 * shape.y * shape.y;
    float halo = exp(-r2 * 5.0) * 0.22 * (1.0 - smoothstep(0.8, 1.0, r2));
    float hot = exp(-r2 / (shape.x * shape.x * 0.35)) * 0.9;
    float l = length(color);
    return color * (halo + bloom) + lerp(color, float3(l, l, l), 0.5) * hot;
}

bool BwDustVertex(int index, float2 corner, float3 cam, out float3 pos, out float3 color) {
    float4 d = BW_DUST(index);
    float3 p = d.xyz;
    if (_WrapRad >= 0.001) {
        // Spread the motes round the viewer by the same angle as the network.
        float a = p.x / (2.4 * (1.2 + p.z * 1.1)) * _WrapRad * 0.5;
        float r = _ViewDist + p.z;
        p = float3(sin(a) * r, p.y, cos(a) * r - _ViewDist);
    }
    pos = p; color = float3(0.0, 0.0, 0.0);
    float dist = length(p - cam);
    if (dist < 0.03) { return false; }
    float seed = d.w;
    float near = clamp(0.5 / dist, 0.0, 3.0);
    float r = 1.1 + near * 1.6 + seed * 0.8;
    float tw = 0.6 + 0.4 * sin(_Clock * (0.6 + seed * 1.8) + seed * 70.0);
    pos = BwBillboard(p, corner, r * dist / BW_REF_PX, cam);
    color = BwRamp(seed) * (0.05 + 0.12 * seed) * tw * smoothstep(0.0, 3.0, _T) * (0.6 + 0.4 * min(near, 1.0));
    return true;
}

// ---- Fibres ----
float3 BwBezier(float3 a, float3 b, float3 c, float3 d, float t) {
    float u = 1.0 - t;
    return u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d;
}

// strip: x along the curve 0..1, y -1 or 1 across it.
// shape: across (px), t, width (px), grow. info: kind, seed, alpha.
bool BwFibreVertex(int index, float2 strip, float segments, float3 cam,
                   out float3 pos, out float3 color, out float4 shape, out float3 info) {
    float4 ca = BW_CURVE(index * 3);       // node A, node B, kind, seed
    float4 cb = BW_CURVE(index * 3 + 1);   // offset at A, width
    float4 cc = BW_CURVE(index * 3 + 2);   // offset at B, delay
    pos = float3(0.0, 0.0, 0.0); color = pos; info = pos; shape = float4(0.0, 0.0, 1.0, 0.0);
    int ia = int(ca.x + 0.5);
    int ib = int(ca.y + 0.5);
    float kind = ca.z;
    float seed = ca.w;
    BwNode na = BwGetNode(ia);
    BwNode nb = BwGetNode(ib);

    float grow = 0.0;
    float alpha = 0.0;
    if (kind < 0.5) {
        float ta = BW_NODE(ia * 4).w;
        float tb = BW_NODE(ib * 4).w;
        float start = max(ta, tb - 0.6);
        grow = clamp((_T - start) / max(tb - start, 0.05), 0.0, 1.0);
        alpha = _TextFade * min(na.vis, 1.0);
    } else {
        grow = clamp((_NetT - cc.w) / 1.4, 0.0, 1.0);
        grow = 1.0 - (1.0 - grow) * (1.0 - grow);
        alpha = _FiberAlpha * smoothstep(0.85, 1.0, min(na.k, nb.k));
    }
    if (alpha < 0.002 || grow <= 0.0) { return false; }

    float3 wob = float3(sin(_Clock * 0.7 + seed * 20.0), cos(_Clock * 0.55 + seed * 13.0), sin(_Clock * 0.4 + seed * 5.0)) * 0.018 * kind;
    float3 p1 = na.flatPos + cb.xyz + wob;
    float3 p2 = nb.flatPos + cc.xyz - wob;
    float t = strip.x;
    float e = 0.5 / segments;
    float k = lerp(na.k, nb.k, t);
    float3 P = BwWrap(BwBezier(na.flatPos, p1, p2, nb.flatPos, t), k);
    float3 Pa = BwWrap(BwBezier(na.flatPos, p1, p2, nb.flatPos, max(t - e, 0.0)), k);
    float3 Pb = BwWrap(BwBezier(na.flatPos, p1, p2, nb.flatPos, min(t + e, 1.0)), k);
    float3 view = P - cam;
    float dist = length(view);
    if (dist < 0.01) { return false; }
    float3 side = cross(Pb - Pa, view);
    side = side / max(length(side), 0.0000001);
    float ppu = BW_REF_PX / dist;
    float wpx = max(0.9, cb.w * 0.0016 * ppu * lerp(1.0, 1.6, kind));
    float ext = wpx * 0.5 + 1.5 + _Glow * 2.5;
    pos = P + side * strip.y * ext / ppu;
    color = BwRamp(lerp(na.hue, nb.hue, t)) * min(lerp(na.energy, nb.energy, t), 1.3);
    shape = float4(strip.y * ext, t, wpx, grow);
    info = float3(kind, seed, alpha);
    return true;
}

float3 BwFibreColor(float3 color, float4 shape, float3 info) {
    float x = shape.x; float t = shape.y; float w = shape.z; float grow = shape.w;
    float kind = info.x; float seed = info.y;
    // A finished curve shows its whole length; a growing one has a soft cut.
    float shown = grow >= 0.9999 ? 1.0 : 1.0 - smoothstep(grow - 0.015, grow, t);
    float core = exp(-(x * x) / (w * w * 0.45 + 0.35));
    float halo = exp(-(x * x) / (w * w * 4.0 + 12.0 * _Glow + 1.0)) * 0.22;
    float head = 0.0;
    if (grow < 0.9999) { float q = (t - grow) / 0.05; head = exp(-q * q) * 2.5; }
    // Pulses travelling hub to tip on a share of the fibres.
    float pulse = 0.0;
    if (kind > 0.5) {
        float per = 2.0 + seed * 3.5;
        float ph = (_Clock * _PulseRate + seed * per * 7.0) / per;
        if (BwHash11(seed * 91.0 + floor(ph)) < 0.4) {
            float dx = frac(ph) * 1.5 - 0.1 - t;
            pulse = (dx < 0.0 ? exp(-(dx * dx) / 0.0006) : exp(-dx / 0.1)) * 1.3;
        }
    }
    float base = kind > 0.5 ? 0.075 : 0.3;
    return color * (core + halo) * info.z * shown * (base + head + pulse);
}

// ---- Nebula ----
// composite.wgsl's fog, sampled by direction so it has no seam all the way round.
// Its thresholds are higher than the original's, whose noise is darker by chance.
float BwHash3(float3 q) {
    float3 p = frac(q * float3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yzx + float3(33.33, 33.33, 33.33));
    return frac((p.x + p.y) * p.z);
}

float BwNoise(float3 p) {
    float3 i = floor(p);
    float3 f = frac(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = lerp(BwHash3(i), BwHash3(i + float3(1.0, 0.0, 0.0)), f.x);
    float b = lerp(BwHash3(i + float3(0.0, 1.0, 0.0)), BwHash3(i + float3(1.0, 1.0, 0.0)), f.x);
    float c = lerp(BwHash3(i + float3(0.0, 0.0, 1.0)), BwHash3(i + float3(1.0, 0.0, 1.0)), f.x);
    float d = lerp(BwHash3(i + float3(0.0, 1.0, 1.0)), BwHash3(i + float3(1.0, 1.0, 1.0)), f.x);
    return lerp(lerp(a, b, f.y), lerp(c, d, f.y), f.z);
}

float BwFbm(float3 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < BW_OCTAVES; i++) {
        v += a * BwNoise(p);
        p = float3(1.6 * p.x - 1.2 * p.y, 1.2 * p.x + 1.6 * p.y, 2.0 * p.z) + float3(3.1, 1.7, 5.3);
        a *= 0.5;
    }
    return v / (1.0 - 2.0 * a) * 0.97;   // same range at any octave count
}

float BwStars(float3 dir, float cell, float thr, float size) {
    float3 q = dir * cell;
    float3 id = floor(q);
    float h = BwHash3(id);
    if (h < thr) { return 0.0; }
    float3 at = float3(BwHash3(id + float3(1.7, 1.7, 1.7)), BwHash3(id + float3(3.1, 3.1, 3.1)), BwHash3(id + float3(7.9, 7.9, 7.9))) * 0.6 + 0.2;
    float tw = 0.55 + 0.45 * sin(_Clock * (0.5 + 1.8 * BwHash3(id + float3(5.0, 5.0, 5.0))) + h * 40.0);
    return (1.0 - smoothstep(0.0, size, length(frac(q) - at))) * tw * (0.4 + 0.6 * (h - thr) / (1.0 - thr));
}

float3 BwNebula(float3 dir) {
    float3 p = dir * 0.8;
    float s = _Clock * 0.018;
    float3 q = float3(BwFbm(p * 1.1 + float3(0.0, s, 0.0)), BwFbm(p * 1.1 + float3(5.2 - s, 1.3 - s, 2.0)), 0.0);
    float3 r = float3(BwFbm(p * 1.2 + 2.0 * q + float3(1.7 + s * 1.3, 9.2, 0.0)), BwFbm(p * 1.2 + 2.0 * q + float3(8.3, 2.8, 4.0)), 0.0);
    float f = BwFbm(p * 1.3 + 2.2 * r);
    float wave = (p.y - 0.02 - 0.12 * sin(p.x * 1.8 + 0.8)) / 0.5;
    float amt = _Fog * _FogIn;
    float d = smoothstep(0.43, 0.86, f) * exp(-wave * wave) * amt;
    // The original happens to be clear in the middle, which keeps the word readable.
    float3 ahead = (dir - float3(0.0, 0.0, 1.0)) * float3(1.0, 1.6, 1.0);
    d *= 1.0 - 0.85 * exp(-dot(ahead, ahead) * 2.2);
    float3 col = float3(0.03, 0.05, 0.16) * (1.0 - smoothstep(-0.55, 0.1, p.y)) * amt;
    float3 fogc = lerp(float3(0.34, 0.12, 0.62), float3(0.62, 0.26, 0.86), smoothstep(0.4, 0.8, f));
    float3 e = fogc * d * 2.6 + float3(1.0, 0.58, 0.46) * pow(d, 3.0) * 2.2;
    col += (float3(1.0, 1.0, 1.0) - exp(-e)) * 0.92;
    float st = BwStars(dir, 70.0, 0.9, 0.15) * 0.7 + BwStars(dir + float3(2.0, 2.0, 2.0), 34.0, 0.93, 0.11);
    col += float3(0.92, 0.88, 1.0) * st * (1.0 - 0.75 * d) * _FogIn;
    float3 g = lerp(_Ground.rgb, _GroundEdge.rgb, smoothstep(0.0, 1.0, length(p.xy) * 0.9));
    return 1.0 - (1.0 - g) * (1.0 - clamp(col, 0.0, 1.0));
}

float3 BwAces(float3 v) {
    return clamp((v * (2.51 * v + 0.03)) / (v * (2.43 * v + 0.59) + 0.14), 0.0, 1.0);
}

// The original mixes light in display space. Unity's linear mode needs linear values.
float3 BwDisplay(float3 c) {
#ifdef BW_GAMMA_SPACE
    return c;
#else
    return pow(max(c, float3(0.0, 0.0, 0.0)), float3(2.2, 2.2, 2.2));
#endif
}

float3 BwOutput(float3 c) { return BwDisplay(BwAces(c * _Exposure)); }

// Dozens of faint layers overlap here. A plain conversion to linear would make them
// vanish, so the hue is converted and faint brightness is kept up by a gain.
float3 BwOutputFaint(float3 c) {
#ifdef BW_GAMMA_SPACE
    return BwOutput(c);
#else
    c = c * _Exposure;
    float m = max(max(c.x, max(c.y, c.z)), 0.00001);
    float3 bright = BwAces(c);
    return max(BwDisplay(bright), BwDisplay(c / m) * min(m, 1.0) * _FiberGain);
#endif
}
#endif
