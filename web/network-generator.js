// The neuron network generator, cut out of spark.js unchanged (bundled names kept).
// It scatters gems inside the letters, then lays the same gems out as a network
// of hubs, satellites and tips joined by curved fibres.
function kl(e) {
	return () => {
		e |= 0, e = e + 1831565813 | 0;
		let t = Math.imul(e ^ e >>> 15, 1 | e);
		return t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t, ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
async function Al(e = "./font.woff2") {
	try {
		let t = new FontFace("IntroFont", `url(${e})`, { weight: "600" });
		return document.fonts.add(await t.load()), "IntroFont";
	} catch {
		return "system-ui";
	}
}
function jl(e, t, n, r) {
	let i = document.createElement("canvas"), a = i.getContext("2d", { willReadFrequently: !0 });
	a.font = `600 300px ${t}`;
	let o = Math.ceil(a.measureText(e).width + 80);
	i.width = o, i.height = 420, a.font = `600 300px ${t}`, a.textBaseline = "middle", a.fillStyle = "#fff", a.fillText(e, 40, 220);
	let s = a.getImageData(0, 0, o, 420).data, c = (e, t) => e >= 0 && t >= 0 && e < o && t < 420 && s[(Math.floor(t) * o + Math.floor(e)) * 4 + 3] > 128, l = (e, t, n) => {
		let r = 0;
		for (let i = 0; i < 8; i++) {
			let a = i / 8 * Math.PI * 2;
			c(e + Math.cos(a) * n, t + Math.sin(a) * n) || r++;
		}
		return r / 8;
	}, u = Infinity, d = -Infinity, f = Infinity, p = -Infinity;
	for (let e = 0; e < 420; e += 2) for (let t = 0; t < o; t += 2) c(t, e) && (u = Math.min(u, t), d = Math.max(d, t), f = Math.min(f, e), p = Math.max(p, e));
	let m = n * .7, h = /* @__PURE__ */ new Map(), g = (e, t) => `${Math.floor(e / m)},${Math.floor(t / m)}`, _ = [];
	for (let e = 0; e < 22e4; e++) {
		let e = u + r() * (d - u), t = f + r() * (p - f);
		if (!c(e, t)) continue;
		let i = l(e, t, n * .6), a = n * (i > 0 ? .78 : 1.15), o = Math.floor(e / m), s = Math.floor(t / m), v = !0;
		for (let n = -3; n <= 3 && v; n++) for (let r = -3; r <= 3 && v; r++) {
			let i = h.get(`${o + r},${s + n}`);
			if (i) {
				for (let n of i) if ((n.x - e) ** 2 + (n.y - t) ** 2 < a * a) {
					v = !1;
					break;
				}
			}
		}
		if (!v) continue;
		let y = {
			x: e,
			y: t,
			edge: i
		};
		_.push(y);
		let b = g(e, t);
		h.has(b) || h.set(b, []), h.get(b).push(y);
	}
	let v = (u + d) / 2, y = (f + p) / 2, b = 3 / (d - u);
	return _.map((e) => ({
		x: (e.x - v) * b,
		y: -(e.y - y) * b,
		edge: e.edge,
		spacing: n * b
	}));
}
function Ml({ family: e, seed: t = 3, spacing: n = 11, text: r = "Brainwave Plus" }) {
	let i = kl(t * 7919 + 1), a = (e, t) => e + (t - e) * i(), o = jl(r, e, n, i), s = o.length, c = Math.min(...o.map((e) => e.x)), l = o.map((e, t) => t), u = l.reduce((e, t) => {
		let n = o[t], r = o[e], i = (e) => Math.abs(e.x - (c + .16)) + Math.abs(e.y - .02) * .8 + e.edge * .1;
		return i(n) < i(r) ? t : e;
	}, 0), d = o[u], f = (e, t, n, r) => {
		let i = -1, a = Infinity;
		for (let c = 0; c < s; c++) {
			if (r.includes(c)) continue;
			let s = Math.hypot(o[c].x - e.x, o[c].y - e.y);
			s > t && s < n && Math.abs(s - (t + n) / 2) < a && (a = Math.abs(s - (t + n) / 2), i = c);
		}
		return i < 0 ? (u + 1) % s : i;
	}, p = f(d, .09, .14, [u]), m = f(o[p], .07, .12, [u, p]), h = new Float32Array(s), g = 0;
	for (let e = 0; e < s; e++) g = Math.max(g, Math.hypot(o[e].x - d.x, o[e].y - d.y));
	for (let e = 0; e < s; e++) {
		let t = Math.hypot(o[e].x - d.x, o[e].y - d.y) / g;
		h[e] = 3.3 + 4 * t ** .85 + a(-.25, .45);
	}
	h[u] = .9, h[p] = 1.9, h[m] = 2.6;
	let _ = new Float32Array(s * 24);
	for (let e = 0; e < s; e++) {
		let t = o[e], n = e * 24;
		_[n] = t.x, _[n + 1] = t.y, _[n + 2] = a(-.015, .015), _[n + 3] = h[e], _[n + 7] = (t.x + 3 / 2) / 3 * 1.3 + a(0, .45), _[n + 8] = t.spacing * a(.34, .46), _[n + 12] = a(-1, 1), _[n + 13] = a(-1, 1), _[n + 14] = a(-1, 1), _[n + 15] = i();
	}
	let v = [], y = v, b = (e, t, n, r, a, o, s) => y.push(e, t, n, i(), r[0], r[1], r[2], o, a[0], a[1], a[2], s), x = o[0]?.spacing ?? .02, S = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Map(), w = (e, t) => `${Math.floor(e / (x * 2))},${Math.floor(t / (x * 2))}`;
	o.forEach((e, t) => {
		let n = w(e.x, e.y);
		C.has(n) || C.set(n, []), C.get(n).push(t);
	});
	for (let e = 0; e < s; e++) {
		let t = o[e], n = Math.floor(t.x / (x * 2)), r = Math.floor(t.y / (x * 2)), i = [];
		for (let a = -1; a <= 1; a++) for (let s = -1; s <= 1; s++) for (let c of C.get(`${n + s},${r + a}`) ?? []) {
			if (c === e) continue;
			let n = Math.hypot(o[c].x - t.x, o[c].y - t.y);
			n < x * 1.9 && i.push([n, c]);
		}
		i.sort((e, t) => e[0] - t[0]);
		for (let [, t] of i.slice(0, 2)) {
			let n = e < t ? `${e}:${t}` : `${t}:${e}`;
			if (S.has(n)) continue;
			S.add(n);
			let [r, i] = h[e] <= h[t] ? [e, t] : [t, e];
			b(r, i, 0, [
				0,
				0,
				0
			], [
				0,
				0,
				0
			], 1, 0);
		}
	}
	let ee = v.length / 12;
	function T(e, n) {
		let r = kl(t * 104729 + 5), i = (e, t) => e + (t - e) * r(), a = e * 1.08, o = n * 1.04, c = Math.max(.62, Math.min(a, o) * .75), u = Math.max(2, Math.round(2 * a / c)), d = Math.max(2, Math.round(2 * o / c)), f = [];
		for (let e = 0; e < d; e++) for (let t = 0; t < u; t++) {
			let n = -a + 2 * a * (t + .5 + i(-.28, .28)) / u, s = -o + 2 * o * (e + .5 + i(-.25, .25)) / d;
			f.push([
				n,
				s,
				i(-.2, .35),
				r() < .3 ? i(.9, 1.05) : i(.55, .8)
			]);
		}
		let p = f.length, m = Math.min(Math.floor(s * .085), p * 12), h = new Uint8Array(s), g = Array(s), y = new Int32Array(s).fill(-1), b = l.slice().sort(() => r() - .5), x = b.slice(0, p), S = b.slice(p, p + m), C = b.slice(p + m);
		x.forEach((e, t) => {
			h[e] = 2, y[e] = t, g[e] = f[t].slice(0, 3);
		});
		let w = c * .55, ee = (e, t, n, r) => {
			let [a, o, s, c] = f[e], l = i(0, Math.PI * 2), u = i(t, n) * w * (.7 + c * .4);
			return [
				a + Math.cos(l) * u,
				o + Math.sin(l) * u * .9,
				s + i(-r, r)
			];
		};
		S.forEach((e, t) => {
			let n = t % p;
			h[e] = 1, y[e] = n, g[e] = ee(n, .25, .75, .2);
		}), C.forEach((e) => {
			let t = Math.floor(r() * p);
			h[e] = 0, y[e] = t, g[e] = ee(t, .2, 1.1, .3);
		});
		for (let e = 0; e < s; e++) {
			let t = e * 24, n = h[e];
			_[t + 4] = g[e][0], _[t + 5] = g[e][1], _[t + 6] = g[e][2], _[t + 9] = n === 2 ? i(.045, .055) * f[y[e]][3] : n === 1 ? i(.011, .022) : i(.0035, .006), _[t + 10] = n === 2 ? i(.55, .75) : r() < .7 ? i(0, .35) : i(.75, 1), _[t + 11] = n;
		}
		let T = v.slice(), E = (e, t, n, i, a, o) => T.push(e, t, 1, r(), n[0], n[1], n[2], a, i[0], i[1], i[2], o), D = /* @__PURE__ */ new Set();
		for (let e = 0; e < p; e++) {
			let t = f.map((t, n) => [Math.hypot(t[0] - f[e][0], t[1] - f[e][1]), n]).filter(([, t]) => t !== e).sort((e, t) => e[0] - t[0]);
			for (let [, n] of t.slice(0, r() < .5 ? 2 : 3)) {
				let t = e < n ? `${e}:${n}` : `${n}:${e}`;
				if (D.has(t)) continue;
				D.add(t);
				let r = f[e], a = f[n], o = a[0] - r[0], s = a[1] - r[1], c = Math.hypot(o, s), l = -s / c, u = o / c, d = i(-.18, .18) * c;
				for (let t = 0; t < 14; t++) {
					let t = i(-1, 1) * .12 * c, r = i(-1, 1) * .12 * c;
					E(x[e], x[n], [
						o * .35 + l * (d + t),
						s * .35 + u * (d + t),
						i(-.12, .12)
					], [
						-o * .35 + l * (d + r),
						-s * .35 + u * (d + r),
						i(-.12, .12)
					], i(.6, 1.2), i(0, .6));
				}
			}
		}
		for (let e of S) {
			let t = y[e], n = f[t], a = g[e], o = a[0] - n[0], s = a[1] - n[1], c = 2 + Math.floor(r() * 3);
			for (let n = 0; n < c; n++) E(x[t], e, [
				o * .4 + i(-.08, .08),
				s * .4 + i(-.08, .08),
				i(-.06, .06)
			], [
				-o * .3 + i(-.08, .08),
				-s * .3 + i(-.08, .08),
				i(-.06, .06)
			], i(.6, 1), i(.6, 1.3));
		}
		let O = Array.from({ length: p }, () => []);
		S.forEach((e) => O[y[e]].push(e));
		for (let e of C) {
			let t = y[e], n = r() < .35 && O[t].length ? O[t][Math.floor(r() * O[t].length)] : x[t], a = n === x[t] ? f[t] : g[n], o = g[e], s = o[0] - a[0], c = o[1] - a[1];
			E(n, e, [
				s * .45 + i(-.1, .1),
				c * .45 + i(-.1, .1),
				i(-.08, .08)
			], [
				i(-.06, .06),
				i(-.06, .06),
				i(-.05, .05)
			], i(.4, .8), i(1, 2.2));
		}
		return {
			nodes: _,
			curves: new Float32Array(T),
			curveCount: T.length / 12
		};
	}
	let E = 2600, D = new Float32Array(E * 4);
	for (let e = 0; e < E; e++) {
		let t = i() < .12 ? a(-.2, 0) : a(.05, 3.5), n = 1.2 + t * 1.1;
		D[e * 4] = a(-2.4, 2.4) * n, D[e * 4 + 1] = a(-1.4, 1.4) * n, D[e * 4 + 2] = t, D[e * 4 + 3] = i();
	}
	return {
		count: s,
		letterLinks: ee,
		layoutNetwork: T,
		dust: D,
		dustCount: E,
		start: [d.x, d.y],
		textHalf: [3 / 2, Math.max(...o.map((e) => Math.abs(e.y)))]
	};
}

export { Al as loadFont, Ml as createNetwork };
