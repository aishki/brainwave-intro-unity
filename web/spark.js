// Bundles vgpu (https://github.com/vercel-labs/vgpu), MIT License, Copyright (c) 2025 Vercel, Inc.
// See THIRD_PARTY_NOTICES.md.
// node_modules/@vgpu/core/dist/errors.js
var e = class extends Error {
	code;
	severity;
	fix;
	where;
	cause;
	detail;
	constructor(e) {
		super(e.message, { cause: e.cause }), this.name = "VGPUError", this.code = e.code, this.severity = e.severity ?? "error", this.fix = e.fix, this.where = e.where, this.cause = e.cause, this.detail = e.detail;
	}
}, t = class extends e {
	constructor(e) {
		super({
			...e,
			severity: "error"
		}), this.name = "ValidationError";
	}
};
function n(t) {
	return new e({
		code: "VGPU-FEATURE-UNSUPPORTED",
		message: `Adapter does not support requested feature(s): ${t.map((e) => `"${e}"`).join(", ")}.`,
		fix: "Remove the unsupported name(s) from init({ requiredFeatures: [...] }) or run on an adapter that supports them; gate optional code paths on device.features after init.",
		where: "init"
	});
}
function r(e, t) {
	if (!e) return;
	let r = (t ?? []).filter((t) => !e.has(t));
	if (r.length) throw n(r);
}
// node_modules/@vgpu/core/dist/gpu-constants.js
var i = {
	map_read: 1,
	map_write: 2,
	copy_src: 4,
	copy_dst: 8,
	index: 16,
	vertex: 32,
	uniform: 64,
	storage: 128,
	indirect: 256,
	query_resolve: 512
};
function a(e) {
	let t = globalThis.GPUBufferUsage;
	return e.reduce((e, n) => e | o(n, t), 0);
}
function o(e, t) {
	let n = e.toUpperCase();
	return t?.[n] ?? i[e];
}
function s() {
	return globalThis.GPUMapMode?.READ ?? 1;
}
var c = {
	copy_src: 1,
	copy_dst: 2,
	texture_binding: 4,
	storage_binding: 8,
	render_attachment: 16
};
function l(e) {
	let t = globalThis.GPUTextureUsage;
	return e.reduce((e, n) => e | u(n, t), 0);
}
function u(e, t) {
	let n = e.toUpperCase();
	return t?.[n] ?? c[e];
}
// node_modules/@vgpu/core/dist/mock-gpu-storage.js
function d(e) {
	return "__vgpuMockBytes" in e;
}
function f(e) {
	return "__vgpuMockBytes" in e;
}
// node_modules/@vgpu/core/dist/resource-lifecycle.js
var p = 1;
function m(e) {
	return Object.freeze({
		kind: e,
		id: p++
	});
}
var h = class {
	callbacks = /* @__PURE__ */ new Set();
	destroyed = !1;
	onDestroy(e, t) {
		return this.destroyed ? (t(e), () => void 0) : (this.callbacks.add(t), () => {
			this.callbacks.delete(t);
		});
	}
	emit(e) {
		if (this.destroyed) return !1;
		this.destroyed = !0;
		let t = [...this.callbacks];
		this.callbacks.clear();
		let n = [];
		for (let r of t) try {
			r(e);
		} catch (e) {
			n.push(e);
		}
		if (n.length) throw n[0];
		return !0;
	}
}, g = class {
	device;
	gpu;
	options;
	ownership;
	destroySignal = new h();
	identity = m("buffer");
	destroyed = !1;
	constructor(e, t, n, r = "owned") {
		this.device = e, this.gpu = t, this.options = n, this.ownership = r, Object.defineProperty(this, "assertUsable", { value: (e, t) => this.#e(e, t) });
	}
	get resourceIdentity() {
		return this.identity;
	}
	onDestroy(e) {
		return this.destroySignal.onDestroy(this, e);
	}
	#e(e = "Buffer", n) {
		if (n && n.gpu !== this.device.gpu) throw new t({
			code: "VGPU-BUFFER-DEVICE-MISMATCH",
			message: "Buffer belongs to a different GPU device.",
			where: e
		});
		if (this.destroyed) throw new t({
			code: "VGPU-BUFFER-DISPOSED",
			message: "Buffer is destroyed.",
			where: e,
			fix: "Wrap or create a live GPUBuffer before using it."
		});
		this.device.assertUsable(e);
	}
	write(e, t = 0) {
		this.#e("Buffer.write"), this.ownership === "external" && this.validateExternalOperation("write", t, e.byteLength, "copy_dst");
		try {
			this.device.queue.writeBuffer(this.gpu, t, e);
		} catch (e) {
			throw this.ownership === "external" ? _("Buffer.write", "The external GPUBuffer rejected the write operation.", e) : e;
		}
	}
	async read(e, n = 0) {
		this.#e("Buffer.read"), this.ownership === "external" && this.validateExternalOperation("read", n, e, "copy_src");
		try {
			let t = await this.device.readback.read(this.gpu, e, n);
			return this.#e("Buffer.read"), t;
		} catch (e) {
			throw e instanceof t || this.ownership !== "external" ? e : _("Buffer.read", "The external GPUBuffer rejected the read operation.", e);
		}
	}
	destroy() {
		this.destroyed || (this.destroyed = !0, this.destroySignal.emit(this), this.ownership === "owned" && !d(this.gpu) && this.gpu.destroy());
	}
	dispose() {
		this.destroy();
	}
	validateExternalOperation(e, t, n, r) {
		if (!(Number.isSafeInteger(t) && t >= 0 && t % 4 == 0 && Number.isSafeInteger(n) && n >= 0 && n % 4 == 0 && t <= this.options.size && n <= this.options.size - t)) throw _(`Buffer.${e}`, "External buffer offsets and lengths must be non-negative, 4-byte aligned, and within the buffer size.");
		if ((this.gpu.usage & a([r])) === 0) throw _(`Buffer.${e}`, `External buffer is missing ${r.toUpperCase()} usage.`);
	}
};
function _(e, n, r) {
	return new t({
		code: "VGPU-EXTERNAL-BUFFER-VALIDATION",
		message: n,
		where: e,
		cause: r,
		fix: "Use a buffer with the required usage flags and an aligned in-range operation."
	});
}
// node_modules/@vgpu/wgsl/dist/compile.js
function v(e) {
	if (ee(e)) throw T();
	let t = {
		version: 1,
		mappings: []
	}, n = {
		version: 1,
		modules: [{
			path: "<runtime>",
			text: e
		}],
		diagnostics: [],
		sourceMap: t,
		cacheKey: y(e)
	};
	return {
		kind: "wgsl",
		wgsl: e,
		source: {
			text: e,
			path: "<runtime>",
			imports: []
		},
		ast: n,
		sourceMap: t,
		diagnostics: [],
		cacheKey: n.cacheKey,
		entryPoints: b(e),
		stats: {
			lines: e.split(/\r?\n/).length,
			bytes: new TextEncoder().encode(e).byteLength,
			bindGroups: 0
		}
	};
}
function y(e) {
	let t = 2166136261;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
	return { default: `vgpu-wgsl-1:${(t >>> 0).toString(16).padStart(8, "0")}` };
}
function b(e) {
	let t = [], n = S(e);
	for (let e = n(); e !== void 0; e = n()) {
		let r = !1;
		for (; e === "@";) if (/^(vertex|fragment|compute)$/.test(n()) && (r = !0), e = n(), e === "(") {
			if (!C(n)) return t;
			e = n();
		}
		if (e === "fn") {
			let i = n();
			e = n(), r && e === "(" && i && x.test(i) && t.push(i);
		}
		w(n, e);
	}
	return t;
}
var x = /[_\p{XID_Start}]\p{XIDC}*/uy;
function S(e) {
	let t = 0;
	return () => {
		for (; t < e.length;) {
			let n = t;
			if (/\p{Pat_WS}/u.test(e[n])) {
				t++;
				continue;
			}
			if (e.startsWith("//", n)) {
				for (; t < e.length && !/[\n-\r\u0085\u2028\u2029]/.test(e[t]);) t++;
				continue;
			}
			if (e.startsWith("/*", n)) {
				t += 2;
				let n = 1;
				for (; t < e.length && n > 0;) e.startsWith("/*", t) ? (n++, t += 2) : e.startsWith("*/", t) ? (n--, t += 2) : t++;
				continue;
			}
			x.lastIndex = n;
			let r = x.exec(e);
			return r ? (t = x.lastIndex, r[0]) : (t++, e[n]);
		}
	};
}
function C(e) {
	let t = 1;
	for (let n = e(); n !== void 0; n = e()) if (n === "(") t++;
	else if (n === ")" && --t === 0) return !0;
	return !1;
}
function w(e, t) {
	let n = 0;
	for (let r = t; r !== void 0; r = e()) if (r === "{") n++;
	else if (r === "}" && n > 0 && --n === 0) return;
	else if (r === ";" && n === 0) return;
}
function ee(e) {
	let t = e.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "").trimStart();
	return t.startsWith("import ") || t.startsWith("import{");
}
function T() {
	let e = /* @__PURE__ */ Error("Runtime WGSL strings cannot contain import statements. Use a build-time loader or @vgpu/wgsl/runtime.");
	return e.name = "VGPUWGSLRuntimeImportError", e.code = "VGPU-WGSL-RUNTIME-IMPORT", e.severity = "error", e.source = "wgsl", e;
}
// node_modules/@vgpu/core/dist/texture-read-selection.js
function E(e, t) {
	let n = 2 ** t;
	return [
		Math.max(1, Math.floor(e.width / n)),
		Math.max(1, Math.floor(e.height / n)),
		e.dimension === "3d" ? Math.max(1, Math.floor(e.depthOrArrayLayers / n)) : e.depthOrArrayLayers
	];
}
function D(e, n, r) {
	let i = (e) => {
		throw new t({
			code: "VGPU-CORE-TEXTURE-READ-INVALID",
			where: r,
			message: e,
			fix: "Select an allocated mip and an in-bounds region on a single-sample texture with usage \"copy_src\"."
		});
	};
	(!n || !Number.isSafeInteger(n.mipLevel) || n.mipLevel < 0 || n.mipLevel >= e.mipLevelCount) && i("mipLevel must select an allocated mip using a nonnegative safe integer."), e.sampleCount !== 1 && i("Texture readback requires sampleCount 1; resolve multisampled textures explicitly before reading."), e.usage & l(["copy_src"]) || i("Texture readback requires explicit \"copy_src\" usage.");
	let a = E(e, n.mipLevel), o = n.region === "all" ? [
		0,
		0,
		0
	] : n.region?.origin, s = n.region === "all" ? a : n.region?.size;
	Array.isArray(o) && o.length === 3 && Array.isArray(s) && s.length === 3 || i("region must be \"all\" or contain origin and size triples.");
	for (let e = 0; e < 3; e++) {
		let t = o[e], r = s[e];
		(!Number.isSafeInteger(t) || t < 0 || !Number.isSafeInteger(r) || r <= 0 || t > a[e] || r > a[e] - t) && i(`Read region axis ${e} is outside mip ${n.mipLevel} extent [${a}].`);
	}
	return {
		mipLevel: n.mipLevel,
		origin: [...o],
		size: [...s],
		extent: a
	};
}
function O(e, n, r) {
	let i = Math.min(n ?? 4294967295, 4294967295);
	if (!Number.isSafeInteger(e) || e <= 0 || e > i) throw new t({
		code: "VGPU-CORE-TEXTURE-READ-INVALID",
		where: r,
		message: `Readback allocation of ${e} bytes exceeds the supported limit (${i}).`,
		fix: "Read a smaller region or a higher mip level."
	});
}
// node_modules/@vgpu/core/dist/readback.js
var k = a(["copy_dst", "map_read"]), te = class {
	device;
	constructor(e) {
		this.device = e;
	}
	async read(e, t, n) {
		if (d(e)) return e.__vgpuMockBytes.slice(n, n + t).buffer;
		let r = this.device.createBuffer({
			size: t,
			usage: k
		});
		try {
			let i = this.device.createCommandEncoder();
			i.copyBufferToBuffer(e, n, r, 0, t), this.device.queue.submit([i.finish()]), await r.mapAsync(s());
			let a = r.getMappedRange().slice(0);
			return ne(r), a;
		} finally {
			A(r);
		}
	}
	async readTexture(e, t) {
		let n = j(e.format, "Readback.readTexture"), r = D(e, t, "Readback.readTexture"), [i, a, o] = r.size, c = n.bytesPerPixel, l = re(i * c, 256), u = l * a * o;
		if (O(u, this.device.limits?.maxBufferSize, "Readback.readTexture"), f(e)) {
			let t = e.__vgpuMockMips?.[r.mipLevel] ?? (r.mipLevel === 0 ? e.__vgpuMockBytes : void 0);
			if (!t) throw Error("Mock texture has no storage for the selected mip.");
			return se(t, r, n);
		}
		let d = this.device.createBuffer({
			size: u,
			usage: k
		}), p;
		try {
			let t = this.device.createCommandEncoder();
			t.copyTextureToBuffer({
				texture: e,
				mipLevel: r.mipLevel,
				origin: r.origin
			}, {
				buffer: d,
				bytesPerRow: l,
				rowsPerImage: a
			}, {
				width: i,
				height: a,
				depthOrArrayLayers: o
			}), this.device.queue.submit([t.finish()]), await d.mapAsync(s());
			let n = new Uint8Array(d.getMappedRange());
			p = new Uint8Array(i * a * o * c);
			for (let e = 0; e < a * o; e++) {
				let t = e * l, r = e * i * c;
				p.set(n.subarray(t, t + i * c), r);
			}
			ne(d);
		} finally {
			A(d);
		}
		return n.swizzle === "bgra-to-rgba" && ce(p), p;
	}
	destroy() {}
};
function ne(e) {
	try {
		e.unmap();
	} catch {}
}
function A(e) {
	try {
		e.destroy();
	} catch {}
}
function re(e, t) {
	return Math.ceil(e / t) * t;
}
var ie = {
	r8unorm: {
		bytesPerPixel: 1,
		components: 1,
		componentType: "unorm8"
	},
	rg8unorm: {
		bytesPerPixel: 2,
		components: 2,
		componentType: "unorm8"
	},
	rgba8unorm: {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8"
	},
	"rgba8unorm-srgb": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8"
	},
	bgra8unorm: {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8",
		swizzle: "bgra-to-rgba"
	},
	"bgra8unorm-srgb": {
		bytesPerPixel: 4,
		components: 4,
		componentType: "unorm8",
		swizzle: "bgra-to-rgba"
	},
	r16float: {
		bytesPerPixel: 2,
		components: 1,
		componentType: "float16"
	},
	rg16float: {
		bytesPerPixel: 4,
		components: 2,
		componentType: "float16"
	},
	rgba16float: {
		bytesPerPixel: 8,
		components: 4,
		componentType: "float16"
	},
	r32float: {
		bytesPerPixel: 4,
		components: 1,
		componentType: "float32"
	},
	rg32float: {
		bytesPerPixel: 8,
		components: 2,
		componentType: "float32"
	},
	rgba32float: {
		bytesPerPixel: 16,
		components: 4,
		componentType: "float32"
	}
};
function j(e, n) {
	let r = ie[e];
	if (r) return r;
	throw new t({
		code: "VGPU-CORE-UNSUPPORTED-FORMAT",
		message: `Texture.read does not support format ${e}. Supported formats: ${Object.keys(ie).join(", ")}.`,
		where: n
	});
}
function ae(e, t, n = "Texture.readFloats") {
	let r = j(t, n), i = r.bytesPerPixel / r.components, a = Math.floor(e.byteLength / i), o = new Float32Array(a), s = new DataView(e.buffer, e.byteOffset, e.byteLength);
	for (let e = 0; e < a; e++) r.componentType === "unorm8" ? o[e] = s.getUint8(e) / 255 : r.componentType === "float16" ? o[e] = oe(s.getUint16(e * 2, !0)) : o[e] = s.getFloat32(e * 4, !0);
	return o;
}
function oe(e) {
	let t = e & 32768 ? -1 : 1, n = e >> 10 & 31, r = e & 1023;
	return n === 0 ? t * r * 2 ** -24 : n === 31 ? r === 0 ? t * Infinity : NaN : t * (r + 1024) * 2 ** (n - 25);
}
function se(e, t, n) {
	let { size: [r, i, a], origin: [o, s, c], extent: l } = t, u = r * n.bytesPerPixel, d = new Uint8Array(u * i * a);
	for (let t = 0; t < a; t++) for (let r = 0; r < i; r++) {
		let a = (((c + t) * l[1] + s + r) * l[0] + o) * n.bytesPerPixel;
		d.set(e.subarray(a, a + u), (t * i + r) * u);
	}
	return n.swizzle === "bgra-to-rgba" && ce(d), d;
}
function ce(e) {
	for (let t = 0; t < e.length; t += 4) {
		let n = e[t];
		e[t] = e[t + 2], e[t + 2] = n;
	}
}
// node_modules/@vgpu/core/dist/mock-gpu.js
function le(e) {
	return {
		size: e,
		usage: a(["copy_src", "copy_dst"])
	};
}
// node_modules/@vgpu/core/dist/queue.js
var ue = class {
	gpu;
	guard;
	constructor(e, t = () => void 0) {
		this.gpu = e, this.guard = t;
	}
	writeBuffer(e, t, n) {
		this.guard("Queue.writeBuffer"), this.gpu.writeBuffer(e, t, n);
	}
	async flush() {
		this.guard("Queue.flush"), await this.gpu.onSubmittedWorkDone?.(), this.guard("Queue.flush");
	}
}, de = class {
	gpu;
	resolved;
	constructor(e, t) {
		this.gpu = e, this.resolved = t;
	}
	dispose() {}
	get kind() {
		return this.resolved.kind;
	}
	get source() {
		return this.resolved.source;
	}
	get code() {
		return this.resolved.wgsl;
	}
	get entryPoints() {
		return this.resolved.entryPoints;
	}
	get stats() {
		return this.resolved.stats;
	}
}, fe = /* @__PURE__ */ new Set([
	"copy_src",
	"copy_dst",
	"texture_binding",
	"storage_binding",
	"render_attachment"
]), pe = /* @__PURE__ */ new Set([
	"rgba8unorm",
	"rgba8snorm",
	"rgba8uint",
	"rgba8sint",
	"rgba16float",
	"rgba16uint",
	"rgba16sint",
	"rgba32float",
	"rgba32uint",
	"rgba32sint",
	"r32float",
	"r32uint",
	"r32sint",
	"rg32float",
	"rg32uint",
	"rg32sint"
]), me = /* @__PURE__ */ new Set([
	"r8unorm",
	"r8snorm",
	"r8uint",
	"r8sint",
	"rg8unorm",
	"rg8snorm",
	"rg8uint",
	"rg8sint",
	"r16uint",
	"r16sint",
	"r16float",
	"rg16uint",
	"rg16sint",
	"rg16float",
	"rgb10a2uint",
	"rgb10a2unorm",
	"rg11b10ufloat",
	"r16unorm",
	"r16snorm",
	"rg16unorm",
	"rg16snorm",
	"rgba16unorm",
	"rgba16snorm"
]);
function he(e) {
	return Object.freeze({
		...e,
		size: Object.freeze([...e.size]),
		usage: Object.freeze([...e.usage]),
		...e.viewFormats === void 0 ? {} : { viewFormats: Object.freeze([...e.viewFormats]) }
	});
}
function ge(e) {
	return [
		e.size[0],
		e.kind === "1d" ? 1 : e.size[1],
		e.kind === "2d-array" ? e.layers : e.kind === "3d" ? e.size[2] : 1
	];
}
function _e(e, n) {
	let r = (e, n, r) => {
		throw new t({
			code: e,
			message: n,
			fix: r,
			where: "Device.createTexture"
		});
	};
	e && [
		"1d",
		"2d",
		"3d",
		"2d-array"
	].includes(e.kind) || r("VGPU-TEXTURE-KIND-REQUIRED", "Texture kind must be explicit.", "Pass kind: \"1d\", \"2d\", \"3d\", or \"2d-array\"."), "dimension" in e && r("VGPU-TEXTURE-KIND-REQUIRED", "Texture dimension has been replaced by kind.", "Use kind and, for \"2d-array\", a separate layers count.");
	let i = e.kind === "1d" ? 1 : e.kind === "3d" ? 3 : 2;
	Array.isArray(e.size) && e.size.length === i && Array.from(e.size).every(ve) || r("VGPU-TEXTURE-SIZE-REQUIRED", `Texture ${e.kind} needs ${i} positive integer spatial dimensions.`, "Pass size with exactly the spatial dimensions of kind; put array layers in layers."), (e.kind === "2d-array" ? !ve(e.layers) : e.layers !== void 0) && r("VGPU-TEXTURE-LAYERS-INVALID", "Only 2d-array textures take a positive integer layers count.", "Use kind: \"2d-array\", size: [width, height], layers: count."), Array.isArray(e.usage) && e.usage.length !== 0 && Array.from(e.usage).every((e) => fe.has(e)) || r("VGPU-TEXTURE-USAGE-REQUIRED", "Texture usage must be a nonempty list of known capabilities.", "Pass explicit usage, such as [\"texture_binding\", \"copy_dst\"]. No capabilities are added automatically."), typeof e.format == "string" && e.format || r("VGPU-TEXTURE-FORMAT-REQUIRED", "Texture format is required.", "Pass an explicit GPUTextureFormat, such as \"rgba16float\".");
	let a = e.mipLevelCount ?? 1, o = e.kind === "1d" ? 1 : Math.floor(Math.log2(Math.max(...e.size))) + 1;
	(!ve(a) || a > o) && r("VGPU-TEXTURE-MIPS-INVALID", `mipLevelCount must be between 1 and ${o}.`, "Omit mipLevelCount for the base level, or request a valid allocation count. Contents are not generated automatically.");
	let s = e.sampleCount ?? 1;
	s !== 1 && s !== 4 && r("VGPU-TEXTURE-SAMPLES-INVALID", "sampleCount must be 1 or 4.", "Omit sampleCount for single-sample storage."), s === 4 && (e.kind !== "2d" || a !== 1 || !e.usage.includes("render_attachment") || e.usage.includes("storage_binding")) && r("VGPU-TEXTURE-SAMPLES-INVALID", "MSAA requires a 2d render attachment with one mip and no storage_binding.", "Use a single-sample texture for storage, arrays or volumes; resolve MSAA into a separate texture."), e.kind === "1d" && (e.usage.includes("render_attachment") || /^(depth|stencil|bc|etc2|eac|astc)/.test(e.format)) && r("VGPU-TEXTURE-KIND-INVALID", "1d textures cannot be render attachments or use depth/stencil/compressed formats.", "Use a 2d texture or a plain color format with non-attachment usage.");
	let c = ge(e), l = e.kind === "1d" ? "maxTextureDimension1D" : e.kind === "3d" ? "maxTextureDimension3D" : "maxTextureDimension2D", u = n.limits?.[l];
	(u !== void 0 && e.size.some((e) => e > u) || e.kind === "2d-array" && n.limits?.maxTextureArrayLayers !== void 0 && c[2] > n.limits.maxTextureArrayLayers) && r("VGPU-TEXTURE-LIMIT", "Texture dimensions or layers exceed enabled device limits.", "Reduce the allocation or request sufficient limits when initializing the device.");
	let d = (e) => n.features?.has(e) ?? !1;
	e.usage.includes("storage_binding") && !pe.has(e.format) && !(e.format === "bgra8unorm" && d("bgra8unorm-storage")) && !(me.has(e.format) && d("texture-formats-tier1")) && r("VGPU-TEXTURE-STORAGE-FORMAT", `Format ${e.format} does not support storage_binding with the enabled features.`, "Choose a supported storage format, enable the required format feature, or explicitly omit storage_binding from usage."), e.viewFormats === void 0 || Array.isArray(e.viewFormats) && Array.from(e.viewFormats).every((t) => typeof t == "string" && t.replace(/-srgb$/, "") === e.format.replace(/-srgb$/, "")) || r("VGPU-TEXTURE-VIEW-FORMAT", "viewFormats must list formats compatible with the texture format.", "Only the same format or its compatible linear/sRGB counterpart is allowed; native device restrictions also apply.");
}
function ve(e) {
	return typeof e == "number" && Number.isSafeInteger(e) && e > 0;
}
// node_modules/@vgpu/core/dist/texture.js
var ye = Symbol.for("vgpu/Texture"), be = class {
	device;
	ownership;
	[ye] = !0;
	destroySignal = new h();
	identity = m("texture");
	currentGpu;
	currentOptions;
	defaultView = null;
	destroyed = !1;
	constructor(e, t, n, r = "owned") {
		this.device = e, this.ownership = r, this.currentGpu = t, this.currentOptions = he(n);
	}
	get gpu() {
		return this.currentGpu;
	}
	get options() {
		return this.currentOptions;
	}
	get size() {
		return this.options.size;
	}
	get format() {
		return this.options.format;
	}
	get usage() {
		return this.options.usage;
	}
	get mipLevelCount() {
		return this.options.mipLevelCount ?? 1;
	}
	get sampleCount() {
		return this.options.sampleCount ?? 1;
	}
	get kind() {
		return this.options.kind;
	}
	get layers() {
		return this.options.kind === "2d-array" ? this.options.layers : 1;
	}
	get dimension() {
		return this.options.kind === "2d-array" ? "2d" : this.options.kind;
	}
	get viewFormats() {
		return this.options.viewFormats ?? [];
	}
	get label() {
		return this.options.label;
	}
	get resourceIdentity() {
		return this.identity;
	}
	onDestroy(e) {
		return this.destroySignal.onDestroy(this, e);
	}
	get view() {
		return this.assertAlive(), this.defaultView ??= this.createView(), this.defaultView;
	}
	createView(e) {
		return this.assertAlive("Texture.createView"), this.gpu.createView(this.kind === "2d-array" ? {
			...e,
			dimension: e?.dimension ?? "2d-array"
		} : e);
	}
	async read(e) {
		this.assertAlive("Texture.read");
		let t = await this.device.readback.readTexture(this.gpu, e);
		return this.assertAlive("Texture.read"), t;
	}
	async readFloats(e) {
		this.assertAlive("Texture.readFloats");
		let t = j(this.options.format, "Texture.readFloats"), { size: n } = D(this.gpu, e, "Texture.readFloats");
		return O(n[0] * n[1] * n[2] * t.components * 4, this.device.gpu.limits?.maxBufferSize, "Texture.readFloats"), ae(await this.read(e), this.options.format);
	}
	destroy() {
		if (!this.destroyed) {
			this.destroyed = !0, this.defaultView = null;
			try {
				this.destroySignal.emit(this);
			} finally {
				this.ownership !== "external" && !f(this.gpu) && this.gpu.destroy();
			}
		}
	}
	dispose() {
		this.destroy();
	}
	assertAlive(e = "Texture") {
		if (this.destroyed) throw new t({
			code: "VGPU-CORE-TEXTURE-DESTROYED",
			message: "Texture is destroyed",
			where: e
		});
		this.device.assertUsable?.(e);
	}
};
function xe(e) {
	let [t, n, r] = ge(e), i = {
		label: e.label,
		size: {
			width: t,
			height: n,
			depthOrArrayLayers: r
		},
		dimension: e.kind === "2d-array" ? "2d" : e.kind,
		format: e.format,
		usage: l(e.usage)
	};
	return e.mipLevelCount !== void 0 && (i.mipLevelCount = e.mipLevelCount), e.sampleCount !== void 0 && (i.sampleCount = e.sampleCount), e.viewFormats !== void 0 && (i.viewFormats = [...e.viewFormats]), e.kind === "2d-array" && (i.textureBindingViewDimension = "2d-array"), i;
}
// node_modules/@vgpu/core/dist/device.js
var Se = class {
	gpu;
	adapterInfo;
	queue;
	readback;
	isCompatibilityMode;
	scopes = [];
	ownership;
	state = "alive";
	lossInfo;
	observeLoss = !0;
	lossObservers = /* @__PURE__ */ new Set();
	constructor(e, t = null, n = "owned", r = {}) {
		this.gpu = e, this.adapterInfo = t, Object.defineProperty(this, "assertUsable", { value: (e) => this.#e(e) }), Object.defineProperty(this, "onObservedLoss", { value: (e) => this.state === "lost" && this.lossInfo ? (e(this.lossInfo), () => void 0) : !this.observeLoss || this.state !== "alive" ? () => void 0 : (this.lossObservers.add(e), () => {
			this.lossObservers.delete(e);
		}) }), this.ownership = typeof n == "string" ? n : "owned";
		let i = typeof n == "string" ? r : n;
		this.isCompatibilityMode = i.isCompatibilityMode ?? !1, this.queue = new ue(e.queue, (e) => this.#e(e)), this.readback = new te(e);
		let a = e.lost;
		a && typeof a.then == "function" && Promise.resolve(a).then((e) => {
			if (!this.observeLoss || this.state !== "alive") return;
			this.lossInfo = e, this.state = "lost";
			let t = [...this.lossObservers];
			this.lossObservers.clear();
			for (let n of t) try {
				n(e);
			} catch {}
		}, () => void 0);
	}
	get limits() {
		return this.#e("Device.limits"), this.gpu.limits;
	}
	get features() {
		return this.#e("Device.features"), this.gpu.features;
	}
	createShader(e) {
		this.#e("Device.createShader");
		let t = typeof e == "string" ? v(e) : e;
		return new de(this.gpu.createShaderModule({ code: t.wgsl }), t);
	}
	createTexture(e) {
		this.#e("Device.createTexture"), _e(e, this.gpu);
		let t = he(e);
		return new be(this, this.gpu.createTexture(xe(t)), t);
	}
	createBuffer(e) {
		this.#e("Device.createBuffer");
		let t = Ce(e);
		t && this.captureError(t);
		let n = t ? le(Math.max(4, e.size || 4)) : Te(e);
		return new g(this, this.gpu.createBuffer(n), e);
	}
	wrapBuffer(e) {
		if (this.#e("Device.wrapBuffer"), !De(e)) throw new t({
			code: "VGPU-EXTERNAL-BUFFER-INVALID",
			message: "Device.wrapBuffer requires a GPUBuffer with finite size and usage properties.",
			where: "Device.wrapBuffer",
			fix: "Pass a live GPUBuffer created for this GPUDevice."
		});
		let n = {
			size: e.size,
			usage: ke(e.usage),
			...e.label ? { label: e.label } : {}
		};
		return new g(this, e, n, "external");
	}
	pushErrorScope(e) {
		this.#e("Device.pushErrorScope"), this.scopes.push([]), this.gpu.pushErrorScope?.(e);
	}
	async popErrorScope() {
		this.#e("Device.popErrorScope");
		let e = this.scopes.pop(), t = await this.gpu.popErrorScope?.();
		return this.#e("Device.popErrorScope"), e?.[0] ?? Ee(t) ?? null;
	}
	#e(e) {
		if (this.state === "alive") return;
		if (this.state === "disposed") throw new t({
			code: "VGPU-DEVICE-DISPOSED",
			message: "The GPU device wrapper has been disposed.",
			where: e,
			fix: "Create a new Gpu instance before performing more work."
		});
		let n = this.lossInfo?.reason, r = this.lossInfo?.message;
		throw new t({
			code: "VGPU-DEVICE-LOST",
			message: `The GPU device was lost${n ? ` (${n})` : ""}${r ? `: ${r}` : "."}`,
			where: e,
			cause: this.lossInfo,
			fix: "Create a new Gpu with init(), then recreate its resources and restart the loop."
		});
	}
	destroy() {
		if (this.state === "disposed") return;
		let e = this.state === "lost";
		this.state = "disposed", this.observeLoss = !1, this.lossObservers.clear(), this.scopes.length = 0, this.readback.destroy(), this.ownership === "owned" && !e && this.gpu.destroy();
	}
	dispose() {
		this.destroy();
	}
	captureError(e) {
		let t = this.scopes.at(-1);
		if (t) t.push(e);
		else throw e;
	}
};
function Ce(e) {
	return !Number.isFinite(e.size) || e.size <= 0 ? we("Buffer size must be greater than zero.") : e.usage.length === 0 ? we("Buffer usage must not be empty.") : null;
}
function we(e) {
	return new t({
		code: "VGPU-CORE-INVALID-USAGE",
		message: e,
		where: "Device.createBuffer"
	});
}
function Te(e) {
	return {
		label: e.label,
		size: e.size,
		usage: a(e.usage)
	};
}
function Ee(e) {
	return e ? new t({
		code: "VGPU-CORE-VALIDATION",
		message: e.message,
		where: "GPUDevice.popErrorScope",
		cause: e
	}) : null;
}
function De(e) {
	if (typeof e != "object" && typeof e != "function" || e === null) return !1;
	let t = e;
	return Number.isSafeInteger(t.size) && (t.size ?? -1) >= 0 && Number.isSafeInteger(t.usage) && (t.usage ?? -1) >= 0 && typeof t.destroy == "function";
}
var Oe = [
	"map_read",
	"map_write",
	"copy_src",
	"copy_dst",
	"index",
	"vertex",
	"uniform",
	"storage",
	"indirect",
	"query_resolve"
];
function ke(e) {
	return Oe.filter((t) => (e & a([t])) !== 0);
}
// node_modules/@vgpu/core/dist/bind-group-metadata.js
var Ae = /* @__PURE__ */ new WeakMap(), je = /* @__PURE__ */ new WeakMap();
function Me(e, t) {
	return Ae.set(e, Fe(t)), e;
}
function Ne(e) {
	return Ae.get(e);
}
function Pe(e) {
	return je.get(e);
}
function Fe(e) {
	return { entries: e.entries.map((e) => ({ ...e })) };
}
// node_modules/vgpu/dist/errors.js
var M = class extends e {};
function Ie(e, t) {
	return new M({
		code: "VGPU-SURFACE-NOT-BINDABLE",
		message: `Binding '${t.name}' (@group(${t.group}) @binding(${t.binding})) in '${e}' cannot use a Surface as an input.`,
		where: `${e}.${t.name}`,
		fix: "Render to an offscreen target and bind that target or its texture. Use Surface only as a render destination.",
		detail: {
			binding: t.binding,
			bindingName: t.name
		}
	});
}
function Le(e, t, n = "resource") {
	return new M({
		code: "VGPU-R1-BINDING-DESTROYED",
		message: `Binding '${t.name}' (@group(${t.group}) @binding(${t.binding})) in '${e}' refers to destroyed resource '${n}'.`,
		where: `${e}.${t.name}`,
		fix: `Create a live resource and call set({ ${t.name}: replacement }). Direct attachment references do not follow target.resize(); bind the Target itself to follow replacements. Re-record bundles that captured the old resource.`,
		detail: {
			binding: t.binding,
			bindingName: t.name,
			resourceName: n
		}
	});
}
function Re(e, t, n, r, i, a) {
	let o = t === "vertex" ? "Vertex" : "Fragment", s = t === "vertex" ? "VERTEX" : "FRAGMENT", c = `maxStorageBuffersIn${o}Stage`;
	return new M({
		code: `VGPU-LIMIT-STORAGE-${s}`,
		message: `${o} entry '${n}' in '${e}' uses ${r} storage buffer(s), but device limit ${c} is ${i}.`,
		fix: t === "vertex" ? `Request init({ requiredLimits: { ${c}: ${r} } }) if the adapter supports it, or move vertex data to geometry(gpu, ...) vertex streams.` : `Request init({ requiredLimits: { ${c}: ${r} } }) if the adapter supports it, or reduce fragment storage buffers.`,
		where: `${e}.pipelineLayout`,
		detail: {
			stage: t,
			entryPoint: n,
			count: r,
			limit: i,
			bindings: a.map(({ name: e, group: t, binding: n }) => ({
				name: e,
				group: t,
				binding: n
			}))
		}
	});
}
function ze(e, t, n, r, i) {
	return new M({
		code: "VGPU-SET-TEXTURE-FILTERABILITY",
		message: `${r} (${n}) cannot satisfy filtering texture '${t.name}' @group(${t.group}) @binding(${t.binding}).`,
		fix: "Use a filterable format; request float32-filterable for rgba32float when supported; or use textureLoad without a sampler.",
		where: `${e}.set`,
		detail: {
			format: n,
			group: t.group,
			binding: t.binding,
			bindingName: t.name,
			resourceName: r,
			samplerName: i?.name,
			samplerGroup: i?.group,
			samplerBinding: i?.binding
		}
	});
}
function Be(e, t) {
	let n = Jt(e, t);
	return new M({
		code: "VGPU-R1-BINDING-NEVER-SET",
		message: `Unset \`${t.name}\` @group(${t.group}) @binding(${t.binding}) in '${e}'. Fix: ${n}; or ${e}.group(${t.group}, bindGroup).`,
		where: `${e}.draw`
	});
}
function Ve(e, t) {
	return new M({
		code: "VGPU-R1-OWNERSHIP-FLIP",
		message: `\`${e}\` is ${t === "lib" ? "lib-owned by its first JS set()" : "user-owned by its first resource set()"}; ownership cannot change. ${t === "lib" ? `Fix: pass a resource from the start: wave.set({ ${e}: new Uniform(gpu.device, { size: 4 }) }).` : `Fix: pass JS values from the first set(): wave.set({ ${e}: jsValue }).`}`,
		where: "set"
	});
}
function He(e, t) {
	return new M({
		code: "VGPU-R4-GROUP-CLAIMED",
		message: `group ${t} of '${e}' is claimed; set() cannot update it.`,
		fix: `Call set() first, or build from ${e}.layout(${t}); pass dynamic offsets to p.draw().`,
		where: `${e}.set`
	});
}
function Ue(e, t, n, r) {
	return new M({
		code: "VGPU-R4-GROUP-INCOMPATIBLE",
		message: `claimed group ${t} in '${e}' is incompatible: ${n}.`,
		fix: `Build from ${e}.layout(${t}, { dynamicOffsets? }) then call ${e}.group(${t}, bindGroup).`,
		where: `${e}.group`,
		cause: r
	});
}
function We(e, t, n) {
	return new M({
		code: "VGPU-R4-GROUP-VALIDATION",
		message: `WebGPU rejected claimed group ${t} in '${e}'.`,
		fix: `Build from ${e}.layout(${t}); pass offsets via p.draw(draw, { offsets: { ${t}: [...] } }).`,
		where: `${e}.draw`,
		cause: n,
		detail: {
			drawLabel: e,
			group: t
		}
	});
}
function Ge(e, t) {
	return new M({
		code: "VGPU-BLEND-INVALID",
		message: `Invalid blend '${String(t)}' in '${e}'.`,
		fix: "Use \"alpha\", \"additive\", \"premultiplied\", or { color, alpha? } components.",
		where: "draw"
	});
}
function Ke(e, t) {
	return new M({
		code: "VGPU-BLEND-CONSTANT-INVALID",
		message: `Invalid blendConstant in '${e}': ${t}`,
		fix: "Use [r, g, b, a] finite numbers with a blend whose color or alpha uses \"constant\"/\"one-minus-constant\"; omit it to keep the pass default (0, 0, 0, 0).",
		where: "draw"
	});
}
function qe(e, t) {
	return new M({
		code: "VGPU-DRAW-DISPOSED",
		message: `Draw '${e}' has been disposed.`,
		where: `${e}.${t}`,
		fix: "Create a new draw(gpu, ...) or effect(gpu, ...); disposed render units cannot be reused.",
		detail: { label: e }
	});
}
function Je(e, t) {
	return new M({
		code: "VGPU-COMPUTE-DISPOSED",
		message: `Compute '${e}' has been disposed.`,
		where: `${e}.${t}`,
		fix: "Create a new compute(gpu, ...); disposed computes cannot be reused.",
		detail: { label: e }
	});
}
function Ye(e, t) {
	return new M({
		code: "VGPU-WRITEMASK-INVALID",
		message: `Invalid writeMask ${t} in '${e}'.`,
		fix: "Use an array of r/g/b/a; omit it for all channels.",
		where: "draw"
	});
}
function Xe(e, t, n = "draw") {
	return new M({
		code: "VGPU-COLORS-INVALID",
		message: `Invalid colors in '${e}': ${t}`,
		fix: "Use one { blend?, writeMask? } or null entry per color attachment of the target, aligned by index; omit colors to apply the top-level blend/writeMask to every attachment.",
		where: n
	});
}
function Ze(e, t) {
	return new M({
		code: "VGPU-CULL-INVALID",
		message: `Invalid cull '${String(t)}' in '${e}'.`,
		fix: "Use \"none\", \"front\", or \"back\"; omit it for no culling.",
		where: "draw"
	});
}
function Qe(e, t) {
	return new M({
		code: "VGPU-FRONTFACE-INVALID",
		message: `Invalid frontFace '${String(t)}' in '${e}'.`,
		fix: "Use \"ccw\" or \"cw\"; omit it for counter-clockwise.",
		where: "draw"
	});
}
function $e(e, t) {
	return new M({
		code: "VGPU-UNCLIPPED-DEPTH-INVALID",
		message: `Invalid unclippedDepth in '${e}': ${t}`,
		fix: "Use a boolean. unclippedDepth: true needs the \"depth-clip-control\" device feature — request it with init({ requiredFeatures: [\"depth-clip-control\"] }) on an adapter that supports it. Omit the option to keep depth clipping.",
		where: "draw"
	});
}
function et(e, t) {
	return new M({
		code: "VGPU-DEPTH-INVALID",
		message: `Invalid depth in '${e}': ${t}`,
		fix: "Use false or { write?, compare?, bias?, biasSlopeScale?, biasClamp? }; omit it for { write: true, compare: \"less-equal\" }.",
		where: "draw"
	});
}
function tt(e, t, n = "draw") {
	return new M({
		code: "VGPU-STENCIL-INVALID",
		message: `Invalid stencil in '${e}': ${t}`,
		fix: "Use { front?, back?, readMask?, writeMask?, ref? } with GPUCompareFunction/GPUStencilOperation faces and u32 masks, against a target whose depth format has a stencil aspect (depth: \"depth24plus-stencil8\"); omit it for WebGPU's pass-through defaults.",
		where: n
	});
}
function nt(e, t, n = "draw") {
	return new M({
		code: "VGPU-MULTISAMPLE-INVALID",
		message: `Invalid multisample in '${e}': ${t}`,
		fix: "Use { alphaToCoverage?, mask? }: alphaToCoverage needs a target created with msaa: true, and mask must be an integer in [0, 0xFFFFFFFF] (bits above the target's sampleCount are ignored). Omit multisample for full-coverage defaults.",
		where: n
	});
}
function rt(e, t, n = "draw") {
	return new M({
		code: "VGPU-CONSTANTS-INVALID",
		message: `Invalid constants in '${e}': ${t}`,
		fix: "Key WGSL `override` constants by name, or by the decimal string of N when the declaration has @id(N); values are finite numbers or booleans, converted to the override's WGSL type (bool/i32/u32/f32/f16). Every override without a default value must be provided. Omit constants to keep the WGSL defaults.",
		where: n
	});
}
function it(e, t, n = "draw") {
	return new M({
		code: "VGPU-ENTRY-INVALID",
		message: `Invalid entry in '${e}': ${t}`,
		fix: "Use a matching stage name: draw { vertex?, fragment? }, effect { fragment? }, compute string. Defaults prefer vs_main/fs_main/cs_main, otherwise first-in-stage.",
		where: n
	});
}
function at(e, t, n) {
	return new M({
		code: "VGPU-INDIRECT-INVALID",
		message: `Invalid indirect in '${e}': ${t}`,
		fix: "Pass a storage buffer created with storage(gpu, bytes, { indirect: true }) — bare, or as { buffer, offset? } with a 4-aligned byte offset — sized so the GPU-read arguments fit: 16 bytes for drawIndirect, 20 for drawIndexedIndirect, 12 for dispatchWorkgroupsIndirect. Omit indirect to use CPU-side counts.",
		where: n
	});
}
function ot() {
	return new M({
		code: "VGPU-PASS-PRESERVE-MSAA",
		message: "clear:false cannot preserve MSAA; use a non-MSAA target.",
		fix: "Use non-MSAA for accumulation.",
		where: "Frame.pass"
	});
}
function st(e, t = "expected a number in [0, 1].", n = "Use 1 (default), or 0 with depth: { compare: \"greater\" } for reversed-Z.") {
	return new M({
		code: "VGPU-PASS-CLEARDEPTH-INVALID",
		message: `clearDepth received ${String(e)}; ${t}`,
		fix: n,
		where: "Frame.pass"
	});
}
function ct(e) {
	return new M({
		code: "VGPU-PASS-VIEWPORT-INVALID",
		message: `Invalid viewport: ${e}`,
		fix: "Use { x?, y?, width, height, minDepth?, maxDepth? } finite numbers within device limits; omit it for the full target.",
		where: "Frame.pass"
	});
}
function lt(e) {
	return new M({
		code: "VGPU-PASS-SCISSOR-INVALID",
		message: `Invalid scissor: ${e}`,
		fix: "Use [x, y, width, height] non-negative integers with x + width and y + height within the target's current pixel size; omit it for the full target.",
		where: "Frame.pass"
	});
}
function ut() {
	return new M({
		code: "VGPU-PASS-PRESERVE-CLEARDEPTH",
		message: "clear:false preserves depth; clearDepth cannot apply.",
		fix: "Remove clearDepth, or let the pass clear.",
		where: "Frame.pass"
	});
}
function dt(e) {
	return new M({
		code: "VGPU-PASS-CLEARSTENCIL-INVALID",
		message: `clearStencil ${e}`,
		fix: "Use an integer in [0, 0xFFFFFFFF] on a target whose depth format has a stencil aspect, e.g. depth: \"depth24plus-stencil8\"; the value is masked to the stencil aspect's bit width.",
		where: "Frame.pass"
	});
}
function ft() {
	return new M({
		code: "VGPU-PASS-PRESERVE-CLEARSTENCIL",
		message: "clear:false preserves stencil; clearStencil cannot apply.",
		fix: "Remove clearStencil, or let the pass clear.",
		where: "Frame.pass"
	});
}
function pt(e, t, n = "Frame.pass") {
	return new M({
		code: "VGPU-PASS-DEPTH-READONLY",
		message: `depthReadOnly ${e}`,
		fix: t,
		where: n
	});
}
function mt() {
	return new M({
		code: "VGPU-PASS-DEPTH-READONLY-MSAA",
		message: "depthReadOnly cannot read an MSAA target's depth: multisampled depth is stored with storeOp \"discard\", so a read-only pass tests against discarded contents.",
		fix: "Use a non-MSAA target for read-only depth, or drop depthReadOnly and let the pass own its depth.",
		where: "Frame.pass"
	});
}
function ht(e, t, n = "timer") {
	return new M({
		code: "VGPU-TIMER-INVALID",
		message: `Invalid timer use: ${e}`,
		fix: t,
		where: n
	});
}
function gt(e, t, n = "visibility") {
	return new M({
		code: "VGPU-VIS-INVALID",
		message: `Invalid visibility use: ${e}`,
		fix: t,
		where: n
	});
}
function _t() {
	return new M({
		code: "VGPU-QUERY-NO-VISIBILITY",
		message: "occlusion() needs the pass to be opened with a visibility instance; the render pass has no occlusionQuerySet to write into.",
		fix: "Open the pass with f.pass({ target, visibility: vis }, ...) using the visibility(gpu) instance that created the query handle.",
		where: "FramePass.occlusion"
	});
}
function vt() {
	return new M({
		code: "VGPU-QUERY-NESTED",
		message: "occlusion() cannot nest inside an active occlusion() body; WebGPU allows one active occlusion query per pass at a time.",
		fix: "Encode each occlusion scope sequentially: p.occlusion(a, ...); p.occlusion(b, ...).",
		where: "FramePass.occlusion"
	});
}
function yt(e = "Frame.pass") {
	return new M({
		code: "VGPU-TARGET-REQUIRED",
		message: "Target required. Fix: pass surface(gpu, canvas) or target(gpu, { size }) as { target }.",
		where: e
	});
}
function bt(e, t, n, r) {
	return new M({
		code: e,
		message: `${e}: ${n}`,
		fix: r,
		where: t
	});
}
function xt(e, t) {
	return bt("VGPU-MESH-RANGE-INVALID", e, t, "Use index ranges for indexed geometries, vertex ranges otherwise, within geometry counts.");
}
function St(e) {
	return new M({
		code: "VGPU-PIPELINE-LAYOUT-GAP",
		message: `Pipeline bind group ${e} is missing.`,
		fix: "Use consecutive @group() indices starting at 0.",
		where: "pipeline layout"
	});
}
function Ct(e, t, n) {
	return new M({
		code: "VGPU-COMPILE-FAILED",
		message: "WebGPU pipeline compilation failed.",
		fix: "Check WGSL, pipeline bindings, device limits, and render target/vertex layouts when applicable.",
		where: e,
		cause: t,
		detail: n ? { signature: n } : void 0
	});
}
function wt(e) {
	return new M({
		code: "VGPU-COMPILE-DISPOSED",
		message: "GPU disposed during pipeline compilation.",
		where: e
	});
}
function Tt(e, t) {
	return new M({
		code: "VGPU-COMPILE-SIGNATURE-INVALID",
		message: `Invalid TargetSignature: ${t}`,
		fix: "Pass { colors, depth?, sampleCount?:1|4 } or a Target.",
		where: e
	});
}
function Et(e) {
	return new M({
		code: "VGPU-TARGET-DEPTH-STENCIL-ONLY",
		message: `depth received '${e}'; stencil-only depth targets are not supported yet.`,
		fix: "Use a format with a depth aspect such as \"depth24plus\" or \"depth24plus-stencil8\".",
		where: "target"
	});
}
function Dt() {
	return new M({
		code: "VGPU-TARGET-SIZE-REQUIRED",
		message: "Target size required. Fix: target(gpu, { size: [w,h] }); update surface-derived targets in onResize.",
		where: "target"
	});
}
function Ot(e) {
	return new M({
		code: "VGPU-SURFACE-NOT-IN-FRAME",
		message: "Surface targets are only available inside frame(gpu).",
		fix: "Encode surface draws inside frame(gpu, ...); compile(surface) and bundle(gpu, { target: surface }, ...) can prepare outside a frame.",
		where: e
	});
}
function kt(e) {
	return new M({
		code: "VGPU-SURFACE-DEPTH-INVALID",
		message: "Surface depth must be false, true, or a depth-aspect texture format.",
		fix: "Use depth: true, a depth-aspect format such as \"depth24plus\", or omit depth.",
		where: "surface",
		detail: {
			actual: typeof e == "string" || typeof e == "number" ? e : void 0,
			type: typeof e
		}
	});
}
function At(e) {
	return new M({
		code: "VGPU-SURFACE-MSAA-INVALID",
		message: "Surface msaa must be false, true, or 4.",
		fix: "Use msaa: false for one sample, msaa: true or msaa: 4 for four samples, or omit msaa.",
		where: "surface",
		detail: {
			actual: typeof e == "string" || typeof e == "number" ? e : void 0,
			type: typeof e
		}
	});
}
function jt() {
	return new M({
		code: "VGPU-SURFACE-CONTEXT",
		message: "Canvas WebGPU context failed. Fix: check navigator.gpu and remove any existing 2d/webgl context.",
		where: "surface"
	});
}
function Mt(e) {
	return new M({
		code: "VGPU-SURFACE-DUPLICATE",
		message: `Canvas already has surface${e ? ` '${e}'` : ""}. Fix: reuse or dispose it.`,
		where: "surface"
	});
}
function Nt(e) {
	return new M({
		code: "VGPU-SURFACE-DISPOSED",
		message: `Surface '${e ?? "surface"}' is disposed. Fix: call surface(gpu, canvas).`,
		where: "surface"
	});
}
function Pt() {
	return new M({
		code: "VGPU-SURFACE-AUTORESIZE-UNSUPPORTED",
		message: "autoResize needs clientWidth. Fix: call surface.resize([w,h]) for OffscreenCanvas; onResize still fires.",
		where: "surface"
	});
}
function Ft(e) {
	return new M({
		code: "VGPU-SURFACE-RESIZE-REENTRANT",
		message: `Cannot resize this surface${e ? ` '${e}'` : ""} in onResize. Fix: resize derived targets only.`,
		where: "surface.resize"
	});
}
function It(e) {
	return new M({
		code: "VGPU-CLEAR-COLOR-INVALID",
		message: `Invalid ${e}: expected four finite numbers.`,
		fix: "Assign [r, g, b, a] or a GPUColor object ({ r, g, b, a }).",
		where: e
	});
}
function Lt(e) {
	return new M({
		code: "VGPU-CLOCK-DELTA-INVALID",
		message: `clock.advance() received ${String(e)}; expected a finite, non-negative number of seconds.`,
		fix: "Pass the elapsed seconds, e.g. clock(gpu).advance(1 / 60); use frame(gpu) alone to advance with wall-clock time.",
		where: "clock.advance"
	});
}
function Rt(e) {
	return new M({
		code: "VGPU-ASYNC-FRAME-CALLBACK",
		message: `${e} callbacks must be synchronous.`,
		where: e,
		fix: "Await preparation before frame()/frameLoop(); keep the frame callback synchronous."
	});
}
function zt() {
	return new M({
		code: "VGPU-FRAME-REENTRANT",
		message: "Nested frame(gpu) is invalid. Fix: queue work for the next frame.",
		where: "frame"
	});
}
function Bt(e) {
	return new M({
		code: "VGPU-FRAME-CANCELED",
		message: "the frame was canceled; its command encoder was dropped and nothing more can be encoded or submitted on it.",
		fix: "Open a new frame(gpu) for further work; cancel() is the last operation on a frame.",
		where: e
	});
}
function Vt(e) {
	return new M({
		code: "VGPU-FRAME-PASS-ACTIVE",
		message: "the frame cannot be canceled while a pass callback is active.",
		fix: "Return from the frame.pass(...) callback first, then call frame.cancel(); this keeps pass descriptor resources alive until the pass is closed.",
		where: e
	});
}
function Ht(e) {
	return new M({
		code: "VGPU-FRAME-SUBMITTED",
		message: "the frame was already submitted; submitted GPU work cannot be canceled.",
		fix: "Call cancel() only on a frame you decided not to submit; the frame you did submit needs no cleanup.",
		where: e
	});
}
function N(e, t, n) {
	return new M({
		code: "VGPU-R1-BINDING-INCOMPATIBLE-RESOURCE",
		message: `binding \`${e.name}\` @group(${e.group}) @binding(${e.binding}) needs ${t}.`,
		fix: n,
		where: "set"
	});
}
function P(e, t, n) {
	return new M({
		code: "VGPU-RING1-UNSUPPORTED",
		message: t,
		fix: n,
		where: e
	});
}
function Ut(e, t) {
	return new M({
		code: "VGPU-SET-VALUE-INVALID",
		message: `Invalid WGSL value at '${e.path}': ${t}.`,
		fix: "Pass the exact reflected structure, vector, matrix, and array shapes; use integral in-range values for i32/u32.",
		where: "set",
		detail: e
	});
}
function Wt() {
	return new M({
		code: "VGPU-SHADER-SOURCE-UNPREPARED",
		message: "The renderer requires a prepared ShaderSource v2, but received raw WGSL or a v1 artifact.",
		fix: "Use a compatible @vgpu/wgsl loader, rebuild shader assets, or call prepareShader() from @vgpu/wgsl/prepare.",
		where: "shader source"
	});
}
function Gt(e, t) {
	return new M({
		code: "VGPU-SHADER-SOURCE-VERSION",
		message: `ShaderSource version ${e} is unsupported; this runtime supports version 2${t ? ` (producer: ${t})` : ""}.`,
		fix: "Align the shader producer and vgpu runtime versions, then regenerate the artifact.",
		where: "shader source",
		detail: {
			actual: e,
			expected: 2,
			reason: t ? `producer: ${t}` : void 0
		}
	});
}
function Kt(e, t) {
	return new M({
		code: "VGPU-SHADER-SOURCE-INVALID",
		message: `Invalid ShaderSource field '${e}': ${t}.`,
		fix: "Regenerate the shader artifact with a compatible @vgpu/wgsl producer.",
		where: "shader source",
		detail: {
			path: e,
			reason: t
		}
	});
}
function qt(e) {
	return new M({
		code: "VGPU-R1-STORAGE-ALIASING",
		message: "`src` and writable `dst` alias. Fix: alternate them with pingPongStorage(gpu).",
		where: e
	});
}
function Jt(e, t) {
	switch (t.kind) {
		case "sampler": return `${e}.set({${t.name}:sampler(gpu)})`;
		case "texture": return `${e}.set({${t.name}:scene.color})`;
		case "buffer": return t.addressSpace === "uniform" ? `${e}.set({${t.name}:{ /* values */ }})` : `${e}.set({${t.name}:buffer})`;
		default: return `${e}.set({${t.name}:resource})`;
	}
}
// node_modules/vgpu/dist/lifecycle.js
function F(e, t) {
	e.assertUsable(t);
}
function Yt(e) {
	try {
		return F(e, "Device"), !0;
	} catch {
		return !1;
	}
}
function Xt(e, t, n) {
	e.assertUsable(t, n);
}
// node_modules/vgpu/dist/submitted-work-done.js
function Zt(e) {
	try {
		return e.gpu.queue.onSubmittedWorkDone?.() ?? Promise.resolve();
	} catch (e) {
		return Promise.reject(e);
	}
}
// node_modules/vgpu/dist/kernel.js
var Qt = [
	"scheduler",
	"resource",
	"service"
];
function $t(e) {
	return { name: e };
}
var en = /* @__PURE__ */ new WeakMap();
function tn(e) {
	let t = en.get(e);
	if (!t) throw new M({
		code: "VGPU-GPU-FOREIGN",
		message: "This object was not created by init(); it has no vgpu kernel.",
		fix: "Pass the gpu returned by init() from vgpu, vgpu/node or vgpu/mock.",
		where: "gpu"
	});
	return t;
}
var nn = class {
	device;
	#e = /* @__PURE__ */ new Map();
	#t = new Map(Qt.map((e) => [e, /* @__PURE__ */ new Set()]));
	#n = /* @__PURE__ */ new Set();
	#r = /* @__PURE__ */ new Set();
	#i = /* @__PURE__ */ new Set();
	#a = /* @__PURE__ */ new Set();
	#o;
	#s;
	lost;
	#c = !1;
	#l;
	constructor(e) {
		this.device = e;
		let t;
		this.lost = new Promise((e) => {
			t = e;
		}), this.#s = t, this.#o = an(e, (e) => {
			if (this.#c || this.#l) return;
			this.#l = e;
			let t = [...this.#a];
			this.#a.clear();
			for (let e of t) try {
				e();
			} catch {}
			this.#s(e);
		});
	}
	get disposed() {
		return this.#c;
	}
	service(e, t) {
		let n = this.#e.get(e);
		if (n !== void 0) return n;
		let r = t(this);
		return this.#e.set(e, r), r;
	}
	peekService(e) {
		return this.#e.get(e);
	}
	own(e, t) {
		let n = this.#t.get(e);
		return n.add(t), () => {
			n.delete(t);
		};
	}
	stopOnLoss(e) {
		return this.#l || this.#c ? (e(), () => void 0) : (this.#a.add(e), () => {
			this.#a.delete(e);
		});
	}
	addErrorListener(e) {
		return this.#n.add(e), () => {
			this.#n.delete(e);
		};
	}
	reportError(e) {
		if (this.#c) return Promise.resolve();
		let t = Promise.resolve().then(() => {
			let t = [...this.#n];
			if (!t.length) console.error(e);
			else for (let n of t) try {
				n(e);
			} catch (e) {
				console.error(e);
			}
		});
		return this.trackDelivery(t);
	}
	trackDelivery(e) {
		let t = Promise.resolve(e).then(() => void 0, (e) => {
			console.error(e);
		});
		return this.#r.add(t), t.finally(() => this.#r.delete(t)), t;
	}
	registerSettledSource(e) {
		return this.#i.add(e), () => {
			this.#i.delete(e);
		};
	}
	async settled() {
		let e = !this.#c && Yt(this.device) ? Zt(this.device) : void 0, t = [...this.#i], n = [...this.#r, ...t.flatMap((e) => {
			try {
				return e();
			} catch (e) {
				return [Promise.reject(e)];
			}
		})];
		e && n.push(e), await Promise.allSettled(n);
	}
	dispose() {
		if (!this.#c) {
			this.#c = !0, this.#o();
			for (let e of Qt) {
				let t = this.#t.get(e);
				for (let e of [...t]) e();
				t.clear();
			}
			this.#e.clear(), this.#i.clear(), this.#a.clear(), this.#n.clear(), this.device.dispose();
		}
	}
};
function rn(e) {
	let t = new nn(e), n = {
		device: e,
		gpu: e.gpu,
		lost: t.lost,
		get disposed() {
			return t.disposed;
		},
		onError: (e) => t.addErrorListener(e),
		settled: () => t.settled(),
		dispose: () => {
			t.dispose();
		}
	};
	return en.set(n, t), n;
}
function an(e, t) {
	return e.onObservedLoss(t);
}
async function on(e, t = {}, n) {
	return rn(await sn(e, t, n));
}
async function sn(e, t, n) {
	if (t.adapter || n) return (t.adapter ?? n()).requestDevice(t);
	if (e === "browser") return cn(t);
	throw P("init", `init(${e}) requires adapterFactory.`);
}
async function cn(e) {
	let t = await globalThis.navigator.gpu?.requestAdapter({ powerPreference: e.powerPreference });
	if (!t) throw P("init", "navigator.gpu.requestAdapter() returned null.");
	return r(t.features, e.requiredFeatures), new Se(await t.requestDevice({
		requiredFeatures: e.requiredFeatures,
		requiredLimits: e.requiredLimits
	}), t.info ?? null);
}
// node_modules/vgpu/dist/draw-protocols.js
var ln = Symbol("vgpu.bindingResource");
function un(e) {
	return typeof (typeof e == "object" && e ? e[ln] : void 0) == "function" ? e : void 0;
}
var dn = Symbol("vgpu.surfaceTarget");
function fn(e) {
	return typeof e == "object" && !!e && e[dn] === !0;
}
var pn = Symbol("vgpu.targetSignature");
function mn(e) {
	let t = typeof e == "object" && e ? e[pn] : void 0;
	return typeof t == "function" ? t.call(e) : void 0;
}
var hn = Symbol("vgpu.geometry.layoutResolver"), gn = Symbol("vgpu.geometry.liveness");
function _n(e) {
	return typeof (typeof e == "object" && e ? e[gn] : void 0) == "function" ? e : void 0;
}
// node_modules/vgpu/dist/live-kernel.js
function vn(e, t) {
	let n = tn(e);
	if (n.disposed) throw yn(t);
	return F(n.device, t), n;
}
function yn(e) {
	return new M({
		code: "VGPU-GPU-DISPOSED",
		message: `${e}() ran after gpu.dispose(); the device and everything it owned are gone.`,
		fix: "Create resources before disposing the gpu, or init() a new one.",
		where: e
	});
}
function bn(e, t, n, r) {
	let i = e.own("resource", () => n(t));
	return r?.(i), t;
}
// node_modules/vgpu/dist/binding-lifetime.js
var xn = 16, Sn = /* @__PURE__ */ new WeakMap();
function Cn() {
	let e = /* @__PURE__ */ new WeakMap(), t = {
		records: /* @__PURE__ */ new Map(),
		dependencies: /* @__PURE__ */ new Map(),
		markerRefs: /* @__PURE__ */ new Map(),
		markerFinalizer: new FinalizationRegistry((e) => t.markerRefs.delete(e)),
		finalizer: new FinalizationRegistry((e) => En(t, e)),
		nextRecord: 1,
		nextMarker: 1,
		maintenanceVisits: 0,
		targetedVisits: 0,
		disposed: !1
	}, n = {
		destroyEpoch: 0,
		marker(r, i, a) {
			let o = e.get(r);
			if (o) return o;
			n.maintain(), o = {
				dependency: i,
				destroyed: !1
			}, e.set(r, o);
			let s = t.nextMarker++, c = new WeakRef(o);
			t.markerRefs.set(s, c), t.markerFinalizer.register(o, s, c);
			let l = new WeakRef(n);
			return o.unsubscribe = wn(a, o, s, c, l), o;
		},
		register(e, r) {
			if (t.disposed || (n.maintain(), r.length === 0)) return;
			let i = t.nextRecord++, a = {
				id: i,
				target: new WeakRef(e),
				dependencies: [...new Set(r)],
				token: {}
			};
			Tn(t, a);
			for (let e of a.dependencies) {
				let n = t.dependencies.get(e);
				n || t.dependencies.set(e, n = /* @__PURE__ */ new Set()), n.add(i);
			}
			return t.finalizer.register(e, i, a.token), i;
		},
		unregister(e) {
			e !== void 0 && En(t, e);
		},
		invalidate(e, r) {
			n.maintain();
			let i = t.dependencies.get(e);
			if (i) for (let n of [...i]) {
				t.targetedVisits += 1;
				let i = t.records.get(n);
				if (!i) continue;
				let a = i.target.deref();
				a && r && !r(a) || (a && a.invalidateLifetime(n, e), En(t, n));
			}
		},
		maintain() {
			if (t.disposed || t.head === void 0) return;
			let e = t.cursor ?? t.head;
			for (let n = 0; n < xn && t.head !== void 0; n += 1) {
				let n = t.records.get(e);
				if (!n) {
					e = t.head;
					continue;
				}
				t.maintenanceVisits += 1;
				let r = n.next ?? t.head;
				if (n.target.deref() || En(t, e), t.head === void 0) break;
				e = t.records.has(r) ? r : t.head;
			}
			t.cursor = t.head === void 0 ? void 0 : e;
		},
		dispose() {
			if (!t.disposed) {
				t.disposed = !0, n.destroyEpoch++;
				for (let e of t.markerRefs.values()) t.markerFinalizer.unregister(e), e.deref()?.unsubscribe?.();
				t.markerRefs.clear();
				for (let e of [...t.records.keys()]) En(t, e);
				t.dependencies.clear(), t.head = void 0, t.cursor = void 0;
			}
		}
	};
	return Sn.set(n, t), n;
}
function wn(e, t, n, r, i) {
	return e(() => {
		if (t.destroyed) return;
		t.destroyed = !0;
		let e = i.deref(), a = e && Sn.get(e);
		e && a && (a.markerFinalizer.unregister(r), a.markerRefs.delete(n), e.destroyEpoch++, e.invalidate(t.dependency));
	});
}
function Tn(e, t) {
	if (e.head === void 0) t.previous = t.id, t.next = t.id, e.head = t.id, e.cursor = t.id;
	else {
		let n = e.records.get(e.head), r = e.records.get(n.previous);
		t.previous = r.id, t.next = n.id, r.next = t.id, n.previous = t.id;
	}
	e.records.set(t.id, t);
}
function En(e, t) {
	let n = e.records.get(t);
	if (n) {
		e.finalizer.unregister(n.token);
		for (let r of n.dependencies) {
			let n = e.dependencies.get(r);
			n?.delete(t), n?.size === 0 && e.dependencies.delete(r);
		}
		if (n.next === t) e.head = void 0, e.cursor = void 0;
		else {
			let r = e.records.get(n.previous), i = e.records.get(n.next);
			r && (r.next = n.next), i && (i.previous = n.previous), e.head === t && (e.head = n.next), e.cursor === t && (e.cursor = n.next);
		}
		e.records.delete(t);
	}
}
// node_modules/vgpu/dist/bind-cache.js
var Dn = "uniform-page", On = class {
	cache;
	shard;
	group;
	layout;
	key;
	capture;
	bindGroup;
	record;
	used = ++An;
	constructor(e, t, n, r, i, a, o) {
		this.cache = e, this.shard = t, this.group = n, this.layout = r, this.key = i, this.capture = a, this.bindGroup = o;
	}
	invalidateLifetime() {
		Bn(this.cache, this);
	}
}, kn = /* @__PURE__ */ new WeakMap(), An = 0;
function jn() {
	return An;
}
function Mn() {
	let e = {
		lifetime: Cn(),
		shards: /* @__PURE__ */ new WeakMap(),
		disposed: !1
	}, t = {
		lifetime: e.lifetime,
		getOrCreate(t, n, r, i, a, o, s = Rn(i)) {
			let c = e.shards.get(t);
			c || (c = {
				groups: /* @__PURE__ */ new Map(),
				lru: /* @__PURE__ */ new Map(),
				captures: /* @__PURE__ */ new Map()
			}, e.shards.set(t, c));
			let l = c.groups.get(n);
			l || c.groups.set(n, l = /* @__PURE__ */ new Map());
			let u = l.get(r);
			u || l.set(r, u = /* @__PURE__ */ new Map());
			let d = u.get(s);
			if (d) return d.used = ++An, d.bindGroup;
			let f = i.some(({ key: e }) => zn(e)), p = new On(e, new WeakRef(c), n, r, s, f, o());
			if (u.set(s, p), c.lru.set(p, !0), p.record = e.lifetime.register(p, a.map(In)), f) {
				let t = c.captures.get(n);
				t || c.captures.set(n, t = /* @__PURE__ */ new Map()), t.set(p, !0), t.size > 16 && Bn(e, Ln(t));
			}
			return c.lru.size > 64 && Bn(e, Ln(c.lru)), p.bindGroup;
		},
		marker(t, n, r) {
			return e.lifetime.marker(t, In(n), r);
		},
		evictIdentity(t, n) {
			e.lifetime.invalidate(In(t), n === void 0 ? void 0 : (e) => !(e instanceof On) || e.used <= n);
		},
		clearOwner(t, n) {
			e.lifetime.maintain();
			let r = e.shards.get(t);
			if (r) {
				for (let t of [...r.lru.keys()]) (n === void 0 || t.group === n) && Bn(e, t);
				n === void 0 && e.shards.delete(t);
			}
		},
		dispose() {
			e.disposed || (e.disposed = !0, e.shards = /* @__PURE__ */ new WeakMap(), e.lifetime.dispose());
		}
	};
	return kn.set(t, e), t;
}
var Nn = /* @__PURE__ */ new WeakMap(), Pn = 0;
function Fn(e) {
	if (typeof e == "string" || typeof e == "number") return `${typeof e}:${String(e)}`;
	let t = Nn.get(e);
	return t === void 0 && (t = `${e.kind}:${e.id}`, "offset" in e && (t += `@${e.offset}+${e.size}`), Nn.set(e, t)), t;
}
function In(e) {
	return typeof e == "string" || typeof e == "number" ? `${typeof e}:${String(e)}` : `${e.kind}:${e.id}`;
}
function Ln(e) {
	let t;
	for (let n of e.keys()) (!t || n.used < t.used) && (t = n);
	return t;
}
function Rn(e) {
	Pn++;
	let t = !0;
	for (let n = 1; n < e.length; n++) e[n - 1].binding > e[n].binding && (t = !1);
	let n = t ? e : [...e].sort((e, t) => e.binding - t.binding), r = "";
	for (let { binding: e, key: t } of n) {
		let n = Fn(t);
		r += `${e}:${n.length}:${n}`;
	}
	return r;
}
function zn(e) {
	return typeof e == "object" && e.kind === "uniform-page";
}
function Bn(e, t) {
	e.lifetime.unregister(t.record), t.record = void 0;
	let n = t.shard.deref();
	if (!n) return;
	let r = n.groups.get(t.group), i = r?.get(t.layout);
	if (i?.get(t.key) !== t) return;
	i.delete(t.key), n.lru.delete(t);
	let a = t.capture ? n.captures.get(t.group) : void 0;
	a?.delete(t), a?.size === 0 && n.captures.delete(t.group), i.size === 0 && r.delete(t.layout), r?.size === 0 && n.groups.delete(t.group);
}
// node_modules/vgpu/dist/entry-metadata.js
function Vn(e, t, n) {
	let r = e[t];
	if (!r) throw new M({
		code: "VGPU-REFLECT-ENTRY-METADATA-MISSING",
		message: `Entry point '${e.name}' has no reflected ${t}.`,
		fix: "Pass the reflection from reflectSource()/resolveShader().",
		where: n
	});
	return r;
}
// node_modules/vgpu/dist/claim-validation.js
var Hn = /* @__PURE__ */ new WeakMap();
function Un(e, t) {
	if (!e.gpu.pushErrorScope || !e.gpu.popErrorScope) return;
	e.gpu.pushErrorScope("validation");
	let n = Hn.get(e.gpu);
	n ? n.push(t) : Hn.set(e.gpu, [t]);
}
function I(e) {
	let t = Hn.get(e.gpu);
	if (!t?.length || !e.gpu.popErrorScope) return;
	let n = t.pop();
	return t.length || Hn.delete(e.gpu), {
		context: n,
		error: e.gpu.popErrorScope()
	};
}
function Wn(e) {
	let t = [], n = I(e);
	for (; n;) t.push(n), n = I(e);
	return t;
}
function Gn(e) {
	let t = I(e);
	t && Zn(t);
}
function Kn(e) {
	for (let t of Wn(e)) Zn(t);
}
function L(e) {
	for (let t of e) Zn(t);
}
function qn(e, t = [], n = {}) {
	return Xn(e, t, n.errorSink ?? Qn);
}
function Jn(e, t) {
	return {
		context: e.context,
		error: Yn(e.error, t.error)
	};
}
async function Yn(e, t) {
	let n = await Promise.allSettled([e, t]);
	for (let e of n) if (e.status === "fulfilled" && e.value) return e.value;
	let r = n.find((e) => e.status === "rejected");
	if (r?.status === "rejected") throw r.reason;
	return null;
}
async function Xn(e, t, n) {
	await Zt(e);
	for (let e of t) try {
		let t = await e.error;
		t && await n(We(e.context.label, e.context.group, t));
	} catch (t) {
		await n(We(e.context.label, e.context.group, t));
	}
}
function Zn(e) {
	e.error.catch(() => void 0);
}
function Qn(e) {
	console.error(e);
}
// node_modules/vgpu/dist/claim-validation-encode.js
function $n(e, t, n, r) {
	try {
		t.end();
	} catch (t) {
		let i = Wn(e);
		L(n), L(i), n.length = 0;
		let a = i[0]?.context ?? r;
		throw a ? We(a.label, a.group, t) : t;
	}
}
// node_modules/vgpu/dist/binding-views.js
var er = class {
	views = /* @__PURE__ */ new Map();
	registered = /* @__PURE__ */ new WeakSet();
	destroyed = !1;
	invalidateLifetime() {
		this.destroyed = !0, this.views.clear();
	}
}, tr = /* @__PURE__ */ new WeakMap();
function nr(e, t, n, r) {
	let i = rr(e, t);
	if (i.defaultEquivalent) return {
		view: e.view,
		key: i.key
	};
	e.view, r.limits;
	let a = tr.get(e);
	if (a || (a = new er(), tr.set(e, a)), !a.registered.has(n.lifetime)) {
		let t = n.marker(e, e.resourceIdentity, (t) => e.onDestroy(t));
		n.lifetime.register(a, [t.dependency]), a.registered.add(n.lifetime);
	}
	if (a.destroyed) return {
		view: e.createView(t),
		key: i.key
	};
	let o = a.views.get(i.key)?.deref();
	return o || (o = e.createView(t), a.views.set(i.key, new WeakRef(o))), {
		view: o,
		key: i.key
	};
}
function rr(e, t) {
	let n = t?.dimension ?? ir(e), r = t?.baseMipLevel ?? 0, i = t?.mipLevelCount ?? e.mipLevelCount - r, a = t?.baseArrayLayer ?? 0, o = t?.arrayLayerCount ?? ar(e, n, a), s = t?.aspect ?? "all", c = t?.usage === void 0 || t.usage === 0 ? e.gpu.usage : t.usage, l = t?.swizzle ?? "rgba", u = {
		format: t?.format ?? "@default",
		dimension: n,
		aspect: s,
		baseMipLevel: r,
		mipLevelCount: i,
		baseArrayLayer: a,
		arrayLayerCount: o,
		usage: c,
		swizzle: l
	}, d = {
		format: "@default",
		dimension: ir(e),
		aspect: "all",
		baseMipLevel: 0,
		mipLevelCount: e.mipLevelCount,
		baseArrayLayer: 0,
		arrayLayerCount: ar(e, ir(e), 0),
		usage: e.gpu.usage,
		swizzle: "rgba"
	};
	return {
		key: JSON.stringify(u),
		defaultEquivalent: JSON.stringify(u) === JSON.stringify(d)
	};
}
function ir(e) {
	return e.kind === "2d-array" ? "2d-array" : e.kind;
}
function ar(e, t, n) {
	return t === "2d-array" || t === "cube" || t === "cube-array" ? e.layers - n : 1;
}
// node_modules/vgpu/dist/set-resources.js
var or = 1, sr = /* @__PURE__ */ new WeakMap();
function cr(e) {
	return typeof e != "object" || !e || ArrayBuffer.isView(e) || e instanceof ArrayBuffer || Array.isArray(e) ? !0 : e instanceof g || e instanceof be || un(e) || Ir(e) || Fr(e) ? !1 : !Ar(e);
}
function lr(e) {
	return typeof e != "object" || !e || Array.isArray(e) || ArrayBuffer.isView(e) || e instanceof ArrayBuffer || e instanceof g || e instanceof be || un(e) || Ir(e) || Fr(e) ? !1 : !Ar(e);
}
function ur(e, t, n) {
	fr(e, t, n.sourceHint);
	try {
		return dr(e, t, n);
	} catch (r) {
		let i = r?.code;
		if (i === "VGPU-CORE-TEXTURE-DESTROYED" || i === "VGPU-BUFFER-DISPOSED") {
			let r = i === "VGPU-BUFFER-DISPOSED" ? Or(t) : t instanceof be ? t.label : kr(t)?.color.label;
			throw Le(n.sourceHint, e, r);
		}
		throw r;
	}
}
function dr(e, t, n) {
	switch (fr(e, t, n.sourceHint), e.bindingLayout?.kind) {
		case "buffer": return pr(e, t, n);
		case "texture": return _r(e, t, n);
		case "sampler": return Sr(e, t);
		case "storageTexture": return vr(e, t, n);
		case "externalTexture": throw N(e, "external texture", "Pass a compatible GPUExternalTexture.");
		default: throw N(e, "reflected resource", "Fix shader reflection bindingLayout.");
	}
}
function fr(e, t, n) {
	if (fn(t)) throw Ie(n, e);
}
function pr(e, t, n) {
	let r = un(t);
	if (r) return mr(e, r[ln](e, n.sourceHint), n);
	if (t instanceof g) return Xt(t, `${n.sourceHint}.set`), mr(e, {
		resourceLabel: t.options.label ?? t.gpu.label,
		resource: { buffer: t.gpu },
		identity: t.resourceIdentity,
		tracked: [Dr(t, t.resourceIdentity)]
	}, n);
	if (Nr(t)) return Xt(t.buffer, `${n.sourceHint}.set`), mr(e, {
		resourceLabel: t.buffer.options.label ?? t.buffer.gpu.label,
		resource: {
			buffer: t.gpu,
			offset: 0,
			size: t.size
		},
		identity: t.buffer.resourceIdentity,
		tracked: [Dr(t.buffer, t.buffer.resourceIdentity)]
	}, n);
	if (Fr(t)) return mr(e, {
		resource: t,
		identity: jr(t.buffer)
	}, n);
	if (Ir(t)) return mr(e, {
		resource: { buffer: t },
		identity: jr(t)
	}, n);
	throw N(e, "buffer", `Pass a compatible Buffer/Uniform: ${e.name}.set({ ${e.name}: gpu.device.createBuffer(...) }).`);
}
function mr(e, t, n) {
	if (!Fr(t.resource)) return t;
	let { buffer: r } = t.resource, i = t.resource.offset === void 0 ? 0 : t.resource.offset, a = t.resource.size === void 0 ? r.size - i : t.resource.size;
	return hr(e, r, i, a, n.device.limits, t.tracked !== void 0), {
		...t,
		resource: {
			buffer: r,
			offset: i,
			size: a
		},
		identity: gr(r, i, a),
		underlyingBuffer: r
	};
}
function hr(e, t, n, r, i, a) {
	let o = e.bindingLayout?.kind === "buffer" ? e.bindingLayout.buffer : void 0, s = o?.type === "storage" || o?.type === "read-only-storage", c = s ? "storage" : "uniform", l = globalThis.GPUBufferUsage?.[s ? "STORAGE" : "UNIFORM"] ?? (s ? 128 : 64), u = s ? i.minStorageBufferOffsetAlignment : i.minUniformBufferOffsetAlignment, d = s ? i.maxStorageBufferBindingSize : i.maxUniformBufferBindingSize, f = Math.max(o?.minBindingSize ?? 0, e.layout?.size ?? 0), p = `Create the buffer with ${c} usage and use a safe integer offset aligned to ${u} bytes plus a positive size from ${Math.max(1, f)} to ${d} bytes within buffer.size.`, m = (t) => {
		throw N(e, `a valid ${c} buffer range (${t})`, p);
	};
	if ((t.usage & l) === 0) {
		let t = a ? `Create with usage: ['${c}','copy_dst'].` : p;
		throw N(e, `a valid ${c} buffer range (buffer usage is missing ${c})`, t);
	}
	(!Number.isFinite(n) || !Number.isSafeInteger(n) || n < 0) && m("offset must be a non-negative safe integer"), (!Number.isFinite(r) || !Number.isSafeInteger(r) || r <= 0) && m("size must be a positive safe integer"), n > t.size && m("offset exceeds buffer.size"), r > t.size - n && m("offset + size exceeds buffer.size"), n % u !== 0 && m(`offset must be aligned to ${u} bytes`), r < f && m(`size is below the reflected minimum of ${f} bytes`), r > d && m(`size exceeds the granted maximum of ${d} bytes`), s && r % 4 != 0 && m("storage size must be a multiple of 4 bytes");
}
function gr(e, t, n) {
	return `buffer-range:${JSON.stringify([
		Fn(jr(e)),
		t,
		n
	])}`;
}
function _r(e, t, n) {
	let r = e.bindingLayout?.kind === "texture" && e.bindingLayout.texture.sampleType === "depth", i = kr(t);
	if (i) {
		if (r && !i.depth) throw N(e, "a target with a depth attachment", `Create it with target(gpu, { size, depth: true }) or bind a Texture: set({ ${e.name}: scene.depth }).`);
		let t = r ? i.depth : i.color;
		Tr(e, t, n);
		let a = nr(t, Er(t), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: a.view,
			identity: t.resourceIdentity,
			cacheIdentity: Mr(t.resourceIdentity, a.key),
			tracked: [Dr(i, i.resourceIdentity), Dr(t, t.resourceIdentity)],
			followedTarget: {
				target: i,
				depth: r
			}
		};
	}
	if (t instanceof be) {
		wr(e, t.usage), Tr(e, t, n);
		let r = nr(t, Er(t), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: r.view,
			identity: t.resourceIdentity,
			cacheIdentity: Mr(t.resourceIdentity, r.key),
			tracked: [Dr(t, t.resourceIdentity)]
		};
	}
	if (Pr(t)) return {
		resource: t.createView(),
		identity: t.resourceIdentity ?? jr(t)
	};
	if (typeof t == "object" && t) return {
		resource: t,
		identity: jr(t)
	};
	throw N(e, "texture/target", `Pass a Texture or Target: ${e.name}.set({ ${e.name}: scene.color }) or set({ ${e.name}: scene }).`);
}
function vr(e, t, n) {
	let r = e.bindingLayout?.kind === "storageTexture" ? e.bindingLayout.storageTexture : void 0, i = {
		format: r?.format,
		viewDimension: r?.viewDimension ?? "2d"
	}, a = `texture(gpu, { kind: "${i.viewDimension}", size${i.viewDimension === "2d-array" ? ", layers" : ""}, format: "${i.format ?? "rgba8unorm"}", usage: ["storage_binding"] })`;
	if (kr(t)) throw N(e, "a storage texture, not a Target", `Render targets are not storage textures. Create one with ${a} and set({ ${e.name}: texture }).`);
	if (t instanceof be) {
		yr(e, t, i, a);
		let r = nr(t, br(i.viewDimension), n.cache, n.device);
		return {
			resourceLabel: t.label,
			resource: r.view,
			identity: t.resourceIdentity,
			cacheIdentity: Mr(t.resourceIdentity, r.key),
			tracked: [Dr(t, t.resourceIdentity)]
		};
	}
	if (Pr(t)) return {
		resource: t.createView(br(i.viewDimension)),
		identity: t.resourceIdentity ?? jr(t)
	};
	if (typeof t == "object" && t) return {
		resource: t,
		identity: jr(t)
	};
	throw N(e, "a storage texture", `Pass a Texture from ${a}: set({ ${e.name}: texture }).`);
}
function yr(e, t, n, r) {
	let i = t.label ?? "texture";
	if (!t.usage.includes("storage_binding")) throw N(e, "a texture with storage_binding usage", `Create it with ${r}; include texture_binding too if you also sample it.`);
	if (n.format && t.format !== n.format) throw N(e, `format ${n.format}`, `Texture '${i}' is ${t.format}. Create it with ${r} or declare texture_storage_${n.viewDimension.replace("-", "_")}<${t.format}, ...> in WGSL.`);
	let a = xr(n.viewDimension);
	if (a && t.dimension !== a) throw N(e, `dimension "${a}"`, `Texture '${i}' has kind "${t.kind}". Create it with ${r}.`);
}
function br(e) {
	return {
		dimension: e,
		baseMipLevel: 0,
		mipLevelCount: 1
	};
}
function xr(e) {
	switch (e) {
		case "1d": return "1d";
		case "2d":
		case "2d-array": return "2d";
		case "3d": return "3d";
		default: return;
	}
}
function Sr(e, t) {
	if (Cr(t)) return {
		resource: t,
		identity: jr(t)
	};
	throw N(e, "sampler", `Use the cached sampler: set({ ${e.name}: sampler(gpu) }).`);
}
function Cr(e) {
	return typeof e != "object" || !e || e instanceof g || e instanceof be ? !1 : !Ir(e) && !Fr(e) && !Pr(e) && !kr(e);
}
function wr(e, t) {
	if (!t.includes("texture_binding") && !t.includes("render_attachment")) throw N(e, "sampled texture", "Use texture_binding usage or a sampleable Target.");
}
function Tr(e, t, n) {
	if (n.filterableTexture && !n.float32Filterable && (t.format === "r32float" || t.format === "rg32float" || t.format === "rgba32float")) throw ze(n.sourceHint, e, t.format, t.label ?? "texture", n.pairedSampler);
}
function Er(e) {
	return e.format.includes("stencil") ? { aspect: "depth-only" } : void 0;
}
function Dr(e, t) {
	return {
		resource: e,
		identity: t,
		subscribe: (t) => e.onDestroy(t)
	};
}
function Or(e) {
	try {
		let t = e instanceof g ? e : typeof e == "object" && e && "buffer" in e ? e.buffer : void 0;
		return t instanceof g ? t.options.label ?? t.gpu.label : void 0;
	} catch {
		return;
	}
}
function kr(e) {
	if (typeof e != "object" || !e) return;
	let t = e;
	if (t.resourceIdentity && t.color && typeof t.onDestroy == "function") return t;
}
function Ar(e) {
	let t = e;
	return "gpu" in t || "bindGroup" in t || "createView" in t || "resourceIdentity" in t;
}
function jr(e) {
	if (typeof e != "object" || !e) return `value:${String(e)}`;
	let t = sr.get(e);
	return t || (t = {
		kind: "external",
		id: or++
	}, sr.set(e, t)), t;
}
function Mr(e, t) {
	return `texture-view:${JSON.stringify([Fn(e), t])}`;
}
function Nr(e) {
	return typeof e == "object" && !!e && "gpu" in e && "size" in e && "buffer" in e && e.buffer instanceof g;
}
function Pr(e) {
	return typeof e == "object" && !!e && typeof e.createView == "function";
}
function Fr(e) {
	return typeof e == "object" && !!e && "buffer" in e && Ir(e.buffer);
}
function Ir(e) {
	if (typeof e != "object" || !e) return !1;
	let t = e;
	return Number.isSafeInteger(t.size) && t.size >= 0 && typeof t.usage == "number" && typeof t.destroy == "function" && typeof t.mapAsync == "function" && typeof t.getMappedRange == "function" && typeof t.unmap == "function";
}
// node_modules/vgpu/dist/bytes-equal.js
function Lr(e, t) {
	let n = e instanceof Uint8Array ? e : new Uint8Array(e), r = t instanceof Uint8Array ? t : new Uint8Array(t);
	if (n.byteLength !== r.byteLength) return !1;
	for (let e = 0; e < n.byteLength; e++) if (n[e] !== r[e]) return !1;
	return !0;
}
// node_modules/vgpu/dist/set-packing.js
function Rr(e, t) {
	zr(e), Jr(e, t, "$", 0, e.size);
	let n = new ArrayBuffer(e.size);
	return Br(new DataView(n), e, 0, t), n;
}
function zr(e) {
	if (e.size === void 0) throw P("set", `No se puede inferir byteLength para layout runtime-sized '${e.name}'.`);
}
function Br(e, t, n, r) {
	if (t.members) return Vr(e, t.members, n, r);
	Hr(e, t, n, r);
}
function Vr(e, t, n, r) {
	let i = r;
	for (let r of t) Br(e, r.layout, n + r.offset, i?.[r.name]);
}
function Hr(e, t, n, r) {
	switch (t.type.kind) {
		case "scalar": return Ur(e, n, t.type.name, r);
		case "atomic": return Wr(e, n, t.type, r);
		case "vector": return Gr(e, n, t.type, r);
		case "matrix": return Kr(e, t, n, r);
		case "array": return qr(e, t, n, r);
		default: throw P("set", `No hay writer para layout ${t.type.kind}.`);
	}
}
function Ur(e, t, n, r) {
	n === "f32" ? e.setFloat32(t, r, !0) : n === "i32" ? e.setInt32(t, r, !0) : n === "u32" || n === "bool" ? e.setUint32(t, n === "bool" ? +!!r : r, !0) : e.setUint16(t, ci(r), !0);
}
function Wr(e, t, n, r) {
	Ur(e, t, si(n.element), r);
}
function Gr(e, t, n, r) {
	let i = r, a = oi(n.element);
	for (let r = 0; r < n.width; r++) Ur(e, t + r * a, si(n.element), i?.[r] ?? 0);
}
function Kr(e, t, n, r) {
	let i = t.type, a = r, o = oi(i.element), s = t.stride ?? 16;
	for (let t = 0; t < i.columns; t++) for (let r = 0; r < i.rows; r++) Ur(e, n + t * s + r * o, si(i.element), a?.[t * i.rows + r] ?? 0);
}
function qr(e, t, n, r) {
	let i = r, a = t.stride ?? t.element?.size ?? 0;
	if (!t.element) throw P("set", "Array layout sin element layout.");
	for (let r = 0; r < i.length; r++) Br(e, t.element, n + r * a, i[r]);
}
function Jr(e, t, n, r, i) {
	if (e.members) Yr(e.members, t, n, r, i);
	else switch (e.type.kind) {
		case "scalar":
			$r(e.type.name, t, n), ni(n, r, oi(e.type), i);
			return;
		case "atomic":
			$r(si(e.type.element), t, n), ni(n, r, 4, i);
			return;
		case "vector":
			Xr(e.type, t, n, r, i);
			return;
		case "matrix":
			Zr(e, t, n, r, i);
			return;
		case "array":
			Qr(e, t, n, r, i);
			return;
		default: throw P("set", `No hay validator para layout ${e.type.kind}.`);
	}
}
function Yr(e, t, n, r, i) {
	ii(t) || R("type", n, "an object", ai(t));
	let a = new Set(e.map((e) => e.name)), o = Object.keys(t).find((e) => !a.has(e));
	o !== void 0 && R("unknown-field", `${n}.${o}`, "a declared field", o);
	for (let a of e) {
		let e = `${n}.${a.name}`;
		Object.hasOwn(t, a.name) || R("missing-field", e, "a required field", "missing"), Jr(a.layout, t[a.name], e, r + a.offset, i);
	}
}
function Xr(e, t, n, r, i) {
	let a = ei(t, n, e.width), o = si(e.element), s = oi(e.element);
	for (let t = 0; t < e.width; t++) $r(o, a[t], `${n}[${t}]`), ni(`${n}[${t}]`, r + t * s, s, i);
}
function Zr(e, t, n, r, i) {
	let a = e.type, o = ei(t, n, a.columns * a.rows), s = si(a.element), c = oi(a.element), l = e.stride;
	if (l === void 0) throw P("set", `Matrix layout '${e.name}' sin stride.`);
	for (let e = 0; e < a.columns; e++) for (let t = 0; t < a.rows; t++) {
		let u = e * a.rows + t, d = `${n}[${e}][${t}]`;
		$r(s, o[u], d), ni(d, r + e * l + t * c, c, i);
	}
}
function Qr(e, t, n, r, i) {
	let a = ti(t, n), o = e.type;
	o.count !== void 0 && a.length !== o.count && R("shape", n, o.count, a.length);
	let s = e.stride;
	if (s === void 0 || !e.element) throw P("set", `Array layout '${e.name}' sin stride o element layout.`);
	if (e.runtimeSized) {
		let t = ri(s, a.length, n), o = e.size ?? i - r;
		o !== t && R("extent", n, t, o);
	}
	for (let t = 0; t < a.length; t++) Jr(e.element, a[t], `${n}[${t}]`, r + t * s, i);
}
function $r(e, t, n) {
	e === "bool" ? typeof t != "boolean" && R("type", n, "bool", ai(t), e) : (typeof t != "number" && R("type", n, e, ai(t), e), e === "i32" && (!Number.isInteger(t) || t < -2147483648 || t > 2147483647) && R("integer-range", n, "an integer in [-2147483648, 2147483647]", String(t), e), e === "u32" && (!Number.isInteger(t) || t < 0 || t > 4294967295) && R("integer-range", n, "an integer in [0, 4294967295]", String(t), e));
}
function ei(e, t, n) {
	let r = ti(e, t);
	return r.length !== n && R("shape", t, n, r.length), r;
}
function ti(e, t) {
	if (Array.isArray(e) || ArrayBuffer.isView(e) && !(e instanceof DataView) && "length" in e) return e;
	R("type", t, "an array or typed array", ai(e));
}
function ni(e, t, n, r) {
	(!Number.isSafeInteger(t) || !Number.isSafeInteger(n) || t < 0 || n < 0 || t > r - n) && R("buffer-range", e, `${n} bytes inside ${r}`, t);
}
function ri(e, t, n) {
	let r = e * t;
	return (!Number.isSafeInteger(e) || e < 0 || !Number.isSafeInteger(r)) && R("extent", n, "a safe byte extent", String(r)), r;
}
function R(e, t, n, r, i) {
	let a = e === "shape" ? `expected exactly ${n} values, received ${r}` : e === "missing-field" ? "required field is missing" : e === "unknown-field" ? `field '${r}' is not declared by the layout` : e === "integer-range" ? `${r} is outside the exact ${i} range` : e === "extent" ? `runtime extent requires ${n} bytes, received ${r}` : e === "buffer-range" ? `write at byte ${r} exceeds ${n}` : `expected ${n}, received ${r}`;
	throw Ut(i === void 0 ? {
		reason: e,
		path: t,
		expected: n,
		actual: r
	} : {
		reason: e,
		path: t,
		expected: n,
		actual: r,
		type: i
	}, a);
}
function ii(e) {
	if (typeof e != "object" || !e || Array.isArray(e) || ArrayBuffer.isView(e)) return !1;
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
}
function ai(e) {
	return e === null ? "null" : Array.isArray(e) ? "array" : ArrayBuffer.isView(e) ? e.constructor.name : typeof e;
}
function oi(e) {
	return si(e) === "f16" ? 2 : 4;
}
function si(e) {
	if (e.kind !== "scalar") throw P("set", `Expected scalar, got ${e.kind}`);
	return e.name;
}
function ci(e) {
	let t = /* @__PURE__ */ new Float32Array(1), n = new Uint32Array(t.buffer);
	t[0] = e;
	let r = n[0], i = r >> 16 & 32768, a = r & 8388607, o = r >> 23 & 255;
	if (o === 255) return i | (a ? 32256 : 31744);
	let s = o - 127 + 15;
	if (s >= 31) return i | 31744;
	if (s <= 0) return s < -10 ? i : i | li(a | 8388608, 14 - s);
	let c = li(a, 13);
	if (c === 1024) {
		let e = s + 1;
		return e >= 31 ? i | 31744 : i | e << 10;
	}
	return i | s << 10 | c;
}
function li(e, t) {
	let n = e >>> t, r = e & (1 << t) - 1, i = 1 << t - 1;
	return r > i || r === i && (n & 1) == 1 ? n + 1 : n;
}
// node_modules/vgpu/dist/native-validation.js
function ui(e, t) {
	let n = e.gpu, r = typeof n.pushErrorScope == "function" && typeof n.popErrorScope == "function";
	r && n.pushErrorScope("validation");
	let i = r, a = () => {
		if (!i) return Promise.resolve(null);
		i = !1;
		try {
			return n.popErrorScope().then((e) => e, (e) => e);
		} catch (e) {
			return Promise.resolve(e);
		}
	};
	try {
		return {
			value: t(),
			error: a()
		};
	} catch (e) {
		throw a(), e;
	}
}
var di = /* @__PURE__ */ new WeakMap();
function fi(e, t, n = []) {
	let r;
	try {
		r = ui(e, t);
	} catch (e) {
		throw e instanceof M ? e : Ct("pipeline.setup", e);
	}
	let { value: i, error: a } = r;
	return di.set(i, {
		error: Promise.all([pi(n), a]).then((e) => e.find(Boolean) ?? null),
		claimed: !1
	}), i;
}
function pi(e) {
	return Promise.all(e.map((e) => {
		let t = di.get(e);
		return t && (t.claimed = !0), t?.error;
	})).then((e) => e.find(Boolean) ?? null);
}
async function mi(e, t, n) {
	let r = di.get(e), i = await r?.error;
	i && !r?.claimed && await n(Ct(t, i));
}
function hi(e, t, n, r, i) {
	try {
		let { value: a, error: o } = ui(e, r);
		return t.push({
			error: o,
			where: n,
			origin: i
		}), a;
	} catch (e) {
		throw e instanceof M ? e : gi(n, e);
	}
}
function gi(e, t) {
	return new M({
		code: "VGPU-COMPUTE-VALIDATION",
		message: "WebGPU compute operation failed validation.",
		where: e,
		cause: t,
		fix: "Check pipeline compilation, resource compatibility, dispatch counts, and device limits."
	});
}
async function _i(e, t) {
	let n = await Promise.all(e.map((e) => e.origin?.())), r = !1;
	for (let [i, a] of e.entries()) {
		let e = await a.error;
		n[i] ? r = !0 : e && (!r || a.origin) && (await t(gi(a.where, e)), r = !0);
	}
}
// node_modules/vgpu/dist/set-layouts.js
var vi = /* @__PURE__ */ new WeakMap();
function yi(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = new Set(e.filter((e) => e.bindingLayout?.kind === "texture" && e.bindingLayout.texture.sampleType === "depth").map((e) => `${e.group}:${e.binding}`));
	for (let e of t) {
		let t = e.stage === "vertex" ? 1 : e.stage === "fragment" ? 2 : 4;
		for (let r of Vn(e, "bindings", "visibility")) {
			let e = `${r.group}:${r.binding}`;
			n.set(e, (n.get(e) ?? 0) | t);
		}
		for (let t of Vn(e, "samplingPairs", "visibility")) {
			if (t.mode !== "filtering") continue;
			let e = `${t.texture.group}:${t.texture.binding}`;
			a.has(e) ? i.add(`${t.sampler.group}:${t.sampler.binding}`) : r.add(e);
		}
	}
	let o = (e) => n.get(`${e.group}:${e.binding}`) ?? 0;
	return Object.defineProperty(o, "filterable", { value: r }), Object.defineProperty(o, "nonFilteringSamplers", { value: i }), o;
}
function bi(e, t, n = Ei) {
	return e.flatMap((e) => {
		if (e.group !== t) return [];
		let r = n(e), i = `${e.group}:${e.binding}`;
		return r === 0 ? [] : [{
			binding: e.binding,
			visibility: r,
			...wi(e, n.filterable?.has(i) ?? !1, n.nonFilteringSamplers?.has(i) ?? !1)
		}];
	});
}
function xi(e, t, n, r = Ei) {
	let i = /* @__PURE__ */ new Map(), a = n.bindings.filter((e) => r(e) !== 0).map((e) => e.group), o = Math.max(-1, ...a);
	for (let a = 0; a <= o; a++) i.set(a, Si(e, t, n, a, r));
	return i;
}
function Si(e, t, n, r, i = Ei) {
	return Ci(e, `${t}.group${r}.bgl`, bi(n.bindings, r, i));
}
function Ci(e, t, n) {
	let r = vi.get(e.gpu);
	r || (r = /* @__PURE__ */ new Map(), vi.set(e.gpu, r));
	let i = JSON.stringify(n), a = r.get(i);
	if (a) return a;
	let o = Me(fi(e, () => e.gpu.createBindGroupLayout({
		label: t,
		entries: n
	})), { entries: n });
	return r.set(i, o), o;
}
function wi(e, t, n) {
	let r = e.bindingLayout;
	if (!r) throw P("bindGroupLayout", `Binding '${e.name}' does not have a reflected bindingLayout.`);
	return t && r.kind === "texture" && r.texture.sampleType === "unfilterable-float" && !r.texture.multisampled ? { texture: {
		...r.texture,
		sampleType: "float"
	} } : n && r.kind === "sampler" && r.sampler.type === "filtering" ? { sampler: { type: "non-filtering" } } : Ti(r);
}
function Ti(e) {
	switch (e.kind) {
		case "buffer": return { buffer: { ...e.buffer } };
		case "sampler": return { sampler: { ...e.sampler } };
		case "texture": return { texture: { ...e.texture } };
		case "storageTexture": return { storageTexture: { ...e.storageTexture } };
		case "externalTexture": return { externalTexture: {} };
	}
}
function Ei(e) {
	let t = globalThis.GPUShaderStage, n = t?.VERTEX ?? 1, r = t?.FRAGMENT ?? 2, i = t?.COMPUTE ?? 4;
	return e.kind === "buffer" ? n | r | i : r | i;
}
// node_modules/vgpu/dist/set-core.js
var Di = Object.freeze([]), Oi = /* @__PURE__ */ new WeakMap(), ki = Symbol("no cleanup failure");
function Ai(e) {
	let t = e, n = e.label, r = e.disposedError, i = Mi(e.reflection), a = [...e.bindGroupLayouts.keys()].sort((e, t) => e - t), o = /* @__PURE__ */ new Map(), s = {}, c = /* @__PURE__ */ new Map(), l = {
		fullVerifications: 0,
		groupPlanBuilds: 0
	}, u = -1, d = [], f = /* @__PURE__ */ new Map();
	_();
	function p() {
		u = -1, f.clear();
	}
	function m(e) {
		if (!t) throw r(e);
		return t;
	}
	function h(e) {
		m("set");
		let t = [];
		for (let [n, r] of Object.entries(e)) t.push(...v(n, r));
		return t;
	}
	function g(e) {
		return c.get(e.info.group)?.active.has(e.info.binding) ?? !1;
	}
	function _() {
		let e = m("layout");
		for (let [t, n] of e.bindGroupLayouts) {
			let r = c.get(t);
			if (r?.layout === n) continue;
			r && (e.cache.clearOwner(s, t), p());
			let i = new Set(Ne(n)?.entries.map((e) => e.binding) ?? []), a = e.reflection.bindings.filter((e) => e.group === t && i.has(e.binding));
			c.set(t, {
				layout: n,
				active: i,
				bindings: a
			});
		}
	}
	function v(e, t) {
		let r = i.get(e);
		if (r) return y(r, e, t);
		let a = Ni(e, i, n);
		if (!a) throw P(`${n}.set`, `Binding '${e}' does not exist in '${n}'.`);
		return b(a, e, t);
	}
	function y(e, t, r) {
		fr(e.info, r, n), j(e.info.group);
		let i = Pi(e.info, r);
		Fi(e, t, i);
		let a = Hi(e.identity);
		return i === "lib" ? x(e, Ui(e.libValue, r)) : w(e, r), e.ownership ??= i, g(e) ? Vi(e, a) : [];
	}
	function b(e, t, r) {
		j(e.info.group);
		let i = Pi(e.info, r);
		if (Fi(e, t, i), Ii(e, t, i), i !== "lib") throw P(`${n}.set`, `Member '${t}' needs a JS value; set resource '${e.info.name}' instead.`);
		let a = Hi(e.identity);
		return x(e, {
			...Wi(e.libValue ?? Gi(oe(e))),
			[t]: r
		}), e.ownership ??= i, e.memberOwnership.set(t, i), g(e) ? Vi(e, a) : [];
	}
	function x(e, t) {
		let n = oe(e), r = Rr(n, t);
		e.libValue = t, e.buffer || ae(e, n.size), e.bytes && Lr(e.bytes, r) || (e.bytes = r, e.revision = (e.revision ?? 0) + 1, e.dirtyUniform = !0), (e.liveUniform || e.info.addressSpace !== "uniform") && (e.dirtyUniform = !0, S(e, !1));
	}
	function S(e, t) {
		e.prepareUniform?.(t), e.dirtyUniform &&= (e.buffer.write(e.bytes, 0), !1), t && (e.liveUniform = !0);
	}
	function C(e) {
		let t = m("set"), r = Ne(t.bindGroupLayouts.get(e.group))?.entries.find((t) => t.binding === e.binding), i = t.reflection.entryPoints.flatMap((e) => Vn(e, "samplingPairs", n)).find((t) => t.mode === "filtering" && t.texture.group === e.group && t.texture.binding === e.binding), a = i && t.reflection.bindings.find((e) => e.group === i.sampler.group && e.binding === i.sampler.binding);
		return {
			device: t.device,
			cache: t.cache,
			sourceHint: n,
			filterableTexture: r?.texture?.sampleType === "float",
			float32Filterable: t.device.features.has("float32-filterable"),
			pairedSampler: a
		};
	}
	function w(e, t) {
		ee(e, t, ur(e.info, t, C(e.info)));
	}
	function ee(e, t, n) {
		let r = m("set");
		p(), e.resource = n.resource, e.uniformValue = n.uniformValue, e.prepareUniform = n.prepareUniform, e.identity = n.identity, e.cacheIdentity = n.cacheIdentity, e.resourceLabel = n.resourceLabel, e.sourceValue = t, e.followedTarget = n.followedTarget, e.markers = n.tracked?.map(({ resource: e, identity: t, subscribe: n }) => r.cache.marker(e, t, n)), e.dependencies = n.tracked?.map(({ identity: e }) => e) ?? [], e.underlyingBuffer = n.underlyingBuffer;
	}
	function T(e, t, r) {
		te(e), Li(n, e, t, r);
		let i = o.has(e) ? `claimed-group:${e}` : void 0;
		return o.set(e, t), p(), i;
	}
	function E(e) {
		let t = e.followedTarget;
		if (!t) return;
		if (e.markers?.[0]?.destroyed) throw Le(n, e.info, e.resourceLabel);
		let r = t.depth ? t.target.depth : t.target.color;
		r && Fn(r.resourceIdentity) !== Hi(e.identity) && ee(e, t.target, ur(e.info, t.target, C(e.info)));
	}
	function D() {
		m("bindingState");
		let e = [];
		for (let t of i.values()) if (g(t) && !o.has(t.info.group) && t.resource && (E(t), t.followedTarget && e.push(t), t.markers?.some((e) => e.destroyed))) throw Le(n, t.info, t.resourceLabel);
		return e;
	}
	function O() {
		let e = m("preflight").cache.lifetime.destroyEpoch;
		if (u === e) {
			for (let e of d) E(e);
			if (u === e) return;
		}
		l.fullVerifications++, d = D();
		for (let e of i.values()) g(e) && !o.has(e.info.group) && ie(e.info);
		u = e;
	}
	function k() {
		let e = m("resourceSnapshots");
		O();
		let t = [];
		for (let n of i.values()) g(n) && !o.has(n.info.group) && (n.info.addressSpace === "uniform" && S(n, !0), (n.markers?.length || n.followedTarget) && t.push({
			lifetime: e.cache.lifetime,
			markers: n.markers ?? [],
			group: n.info.group,
			binding: n.info.binding,
			bindingName: n.info.name,
			bindingKind: n.info.kind,
			capturedIdentity: Hi(n.identity),
			resourceLabel: n.resourceLabel,
			followedTarget: n.followedTarget
		}));
		return t;
	}
	function te(e) {
		let t = m("layout").bindGroupLayouts.get(e);
		if (!t) throw P(`${n}.layout`, `@group(${e}) does not exist in '${n}'.`);
		return t;
	}
	function ne(e) {
		return m("bindGroups"), O(), a.map((t) => A(t, e));
	}
	function A(e, t) {
		let r = m("bindGroups"), i = o.get(e);
		if (i) return {
			group: e,
			bindGroup: i,
			offsets: Di,
			claimValidation: re(i, e)
		};
		let a = f.get(e);
		if (a) return a();
		l.groupPlanBuilds++;
		let u = c.get(e)?.bindings ?? [], d = [], p = [], h = [], g = !0;
		for (let e of u) {
			let n = ie(e), i = n.uniformValue?.() ?? (n.bytes && e.addressSpace === "uniform" ? ji(n) : void 0);
			g &&= !i && !n.uniformValue && !n.prepareUniform;
			let a = t && i ? t.capture(i, r.cache) : void 0;
			a || S(n, !1), !a && n.buffer && (n.mayHaveNativeConsumers = !0), d.push(a?.resource ?? n.resource), p.push({
				binding: e.binding,
				key: a?.identity ?? n.cacheIdentity ?? n.identity
			}), a ? h.push(a.identity) : n.dependencies && h.push(...n.dependencies);
		}
		let _ = te(e), v = () => r.device.gpu.createBindGroup({
			label: `${n}.group${e}`,
			layout: _,
			entries: u.map((e, t) => ({
				binding: e.binding,
				resource: d[t]
			}))
		}), y = Rn(p), b = () => ({
			group: e,
			bindGroup: r.cache.getOrCreate(s, e, _, p, h, v, y),
			offsets: Di
		});
		return g && f.set(e, b), b();
	}
	function re(e, t) {
		return Pe(e) ? void 0 : {
			label: n,
			group: t
		};
	}
	function ie(e) {
		let t = i.get(e.name);
		if (!t?.resource || !t.identity) throw Be(n, e);
		return t;
	}
	function j(e) {
		if (o.has(e)) throw He(n, e);
	}
	function ae(e, t) {
		let r = m("set");
		p(), e.buffer = r.device.createBuffer({
			size: t,
			usage: ["uniform", "copy_dst"],
			label: `${n}.${e.info.name}`
		}), e.resource = {
			buffer: e.buffer.gpu,
			offset: 0,
			size: t
		}, e.identity = e.buffer.resourceIdentity, e.markers = [r.cache.marker(e.buffer, e.buffer.resourceIdentity, (t) => e.buffer.onDestroy(t))], e.dependencies = [e.buffer.resourceIdentity], e.underlyingBuffer = e.buffer.gpu;
	}
	function oe(e) {
		if (e.info.kind !== "buffer" || !e.info.layout?.size) throw P(`${n}.set`, `Binding '${e.info.name}' needs a compatible resource, not JS.`);
		return e.info.layout;
	}
	let se = {
		dispose() {
			let e = t;
			if (!e) return;
			t = void 0, Oi.set(se, { disposedError: r });
			let n = ki;
			try {
				e.cache.clearOwner(s);
			} catch (e) {
				n = e;
			}
			for (let e of i.values()) if (e.buffer && !e.mayHaveNativeConsumers) try {
				e.buffer.destroy();
			} catch (e) {
				n === ki && (n = e);
			}
			if (i.clear(), o.clear(), c.clear(), f.clear(), d = [], n !== ki) throw n;
		},
		assertUsable: D,
		preflight: O,
		refreshLayouts: _,
		captureResources: k,
		get groups() {
			return m("groups"), a;
		},
		set: h,
		claimGroup: T,
		layout: te,
		bindGroups: ne,
		bindingState(e) {
			m("bindingState");
			let t = i.get(e);
			if (t?.ownership && t.resource && t.identity) return t.buffer && (t.mayHaveNativeConsumers = !0), {
				info: t.info,
				ownership: t.ownership,
				resource: t.resource,
				identity: t.identity,
				underlyingBuffer: t.underlyingBuffer
			};
		}
	};
	return Oi.set(se, {
		cache: e.cache,
		owner: s,
		stats: l
	}), se;
}
function ji(e) {
	let t = e.ownedValue;
	return t && t.revision === e.revision ? t : e.ownedValue = {
		owner: e.captureToken,
		revision: e.revision,
		bytes: new Uint8Array(e.bytes)
	};
}
function Mi(e) {
	return new Map(e.bindings.map((e) => [e.name, {
		info: e,
		memberOwnership: /* @__PURE__ */ new Map(),
		captureToken: {}
	}]));
}
function Ni(e, t, n) {
	let r;
	for (let i of t.values()) if (i.info.layout?.members?.some((t) => t.name === e)) {
		if (r) throw P(`${n}.set`, `Binding member '${e}' is ambiguous in '${n}'; set the complete binding.`);
		r = i;
	}
	return r;
}
function Pi(e, t) {
	return e.bindingLayout?.kind === "buffer" && cr(t) ? "lib" : "user";
}
function Fi(e, t, n) {
	if (e.ownership && e.ownership !== n) throw Ve(t, e.ownership);
}
function Ii(e, t, n) {
	let r = e.memberOwnership.get(t);
	if (r && r !== n) throw Ve(t, r);
}
function Li(e, t, n, r) {
	let i = Pe(n);
	if (!i) return;
	let a = Ne(r);
	if (!a) return;
	let o = Ri(a.entries, i.layout.entries);
	if (o) throw Ue(e, t, o);
}
function Ri(e, t) {
	if (e.length !== t.length) return `expected ${e.length} bindings and received ${t.length}`;
	let n = zi(e), r = zi(t);
	for (let [e, t] of n) {
		let n = r.get(e);
		if (!n) return `missing @binding(${e})`;
		if (Bi(t) !== Bi(n)) return `@binding(${e}) does not match the reflected layout`;
	}
}
function zi(e) {
	return new Map(e.map((e) => [e.binding, e]));
}
function Bi(e) {
	return JSON.stringify({
		binding: e.binding,
		visibility: e.visibility,
		buffer: e.buffer,
		sampler: e.sampler,
		texture: e.texture,
		storageTexture: e.storageTexture,
		externalTexture: e.externalTexture ? {} : void 0
	});
}
function Vi(e, t) {
	let n = Hi(e.identity);
	return !n || t === n ? [] : [{
		group: e.info.group,
		binding: e.info.binding,
		bindingName: e.info.name,
		bindingKind: e.info.kind,
		previousIdentity: t,
		newIdentity: n
	}];
}
function Hi(e) {
	return e === void 0 ? void 0 : Fn(e);
}
function Ui(e, t) {
	return lr(e) && lr(t) ? {
		...e,
		...t
	} : t;
}
function Wi(e) {
	return lr(e) ? e : {};
}
function Gi(e) {
	if (e.members) return Object.fromEntries(e.members.map((e) => [e.name, Gi(e.layout)]));
	switch (e.type.kind) {
		case "scalar":
		case "atomic": return 0;
		case "vector": return Array.from({ length: e.type.width }, () => 0);
		case "matrix": return Array.from({ length: e.type.columns * e.type.rows }, () => 0);
		case "array": {
			let t = e.element;
			return e.type.count === void 0 || !t ? [] : Array.from({ length: e.type.count }, () => Gi(t));
		}
		default: return;
	}
}
var Ki = Object.freeze([
	0,
	0,
	0,
	1
]);
function qi(e, t) {
	let n = e, r = Array.isArray(e) ? e : [
		n?.r,
		n?.g,
		n?.b,
		n?.a
	];
	if (r.length !== 4 || !r.every((e) => typeof e == "number" && Number.isFinite(e))) throw It(t);
	return Ji(e);
}
function Ji(e) {
	let t = e;
	return Array.isArray(e) ? [
		e[0],
		e[1],
		e[2],
		e[3]
	] : {
		r: t.r,
		g: t.g,
		b: t.b,
		a: t.a
	};
}
function Yi(e) {
	return e.colors ?? [{ format: e.format ?? "rgba8unorm" }];
}
function Xi(e) {
	return e.depth === !0 ? "depth24plus" : e.depth || void 0;
}
function Zi(e) {
	let t = e.msaa;
	if (t === !0 || t === 4) return 4;
	if (t === void 0 || t === !1) return 1;
	let n = Dt();
	throw n.code = "VGPU-TARGET-MSAA-INVALID", n.message = `msaa received ${t}; WebGPU 1|4; use true`, n;
}
function Qi(e, t) {
	if (!Array.isArray(e?.size) || e.size.length !== 2 || !Array.from(e.size).every((e) => Number.isSafeInteger(e) && e > 0)) throw Dt();
	let n = Xi(e);
	if (n === "stencil8") throw Et(n);
	if (Zi(e) === 4) for (let n of Yi(e)) $i(n.format, t);
}
function $i(e, t) {
	if (t.isCompatibilityMode && e === "rgba16float") throw P("target", "Dawn compatibility mode does not support rgba16float+msaa.", "Use rgba8unorm for MSAA here, or disable msaa.");
}
function ea(e, t, n, r) {
	let i = {
		view: (t ?? e).createView(),
		resolveTarget: t ? e.createView() : void 0,
		loadOp: r ? "load" : "clear",
		storeOp: t ? "discard" : "store"
	};
	return r || (i.clearValue = ra(n)), i;
}
function ta(e, t, n, r, i) {
	if (i) {
		let t = {
			view: e.createView(),
			depthReadOnly: !0
		};
		return na(e.format) && (t.stencilReadOnly = !0), t;
	}
	let a = {
		view: e.createView(),
		depthLoadOp: t ? "load" : "clear",
		depthStoreOp: e.sampleCount > 1 ? "discard" : "store"
	};
	return t || (a.depthClearValue = n ?? 1), e.format && na(e.format) && (a.stencilLoadOp = t ? "load" : "clear", a.stencilStoreOp = e.sampleCount > 1 ? "discard" : "store", t || (a.stencilClearValue = r ?? 0)), a;
}
function na(e) {
	return !!e && e.includes("stencil");
}
function ra(e) {
	return Array.isArray(e) ? {
		r: e[0],
		g: e[1],
		b: e[2],
		a: e[3]
	} : e;
}
function ia(e, t) {
	return e[0] === t[0] && e[1] === t[1];
}
function aa(e) {
	return typeof e == "object" && !!e && typeof e.renderPassDescriptor == "function";
}
// node_modules/vgpu/dist/pipeline-store.js
var oa = 1, sa = 1, ca = /* @__PURE__ */ new WeakMap(), la = /* @__PURE__ */ new WeakMap();
function ua(e) {
	let t = mn(e);
	return t ? {
		colors: [...t.colors],
		depth: t.depth,
		sampleCount: t.sampleCount ?? 1
	} : aa(e) ? {
		colors: e.colors.map((e) => e.format),
		depth: e.depth?.format,
		sampleCount: e.sampleCount
	} : typeof e != "object" || !e ? { colors: [] } : {
		colors: Array.isArray(e.colors) ? [...e.colors] : e.colors ?? [],
		depth: e.depth,
		sampleCount: e.sampleCount ?? 1
	};
}
function da(e) {
	return `${e.colors.join(",")}:${e.depth ?? "none"}:${e.sampleCount ?? 1}`;
}
function fa(e, t) {
	if (!Array.isArray(e.colors) || e.colors.length === 0) throw Tt(t, "colors must be a non-empty array.");
	let n = e.colors.find((e) => typeof e != "string" || e.length === 0);
	if (n !== void 0) throw Tt(t, `colors must contain only GPUTextureFormat strings; received ${String(n)}.`);
	if (e.depth !== void 0 && (typeof e.depth != "string" || e.depth.length === 0)) throw Tt(t, "depth must be a GPUTextureFormat string.");
	let r = e.sampleCount ?? 1;
	if (r !== 1 && r !== 4) throw Tt(t, `sampleCount must be 1 or 4; received ${String(r)}.`);
}
function pa(e) {
	let t = `${Da(ca, e.vertexModule, () => oa++)}|${Da(ca, e.fragmentModule, () => oa++)}|${Da(la, e.pipelineLayout, () => sa++)}|${Oa(e.vertexBufferLayouts ?? [])}|${da(e.signature)}`;
	(e.topology || e.stripIndexFormat) && (t += `|${e.topology ?? "triangle-list"}|${e.stripIndexFormat ?? "none"}`), (e.cullMode || e.frontFace) && (t += `|${e.cullMode ?? "none"}|${e.frontFace ?? "ccw"}`), e.unclippedDepth && (t += "|unclipped");
	for (let n of [
		e.depthKey,
		e.stencilKey,
		e.multisampleKey,
		e.constantsKey,
		e.entryKey,
		e.fragmentKey
	]) n && (t += `|${n}`);
	return t;
}
function ma(e, t, n, r = "") {
	return `compute|${Da(ca, e, () => oa++)}|${Da(la, t, () => sa++)}|${n}|${r}`;
}
function ha(e, t, n, r, i) {
	if (r === void 0) {
		let e = {
			vertex: "vs_main",
			fragment: "fs_main",
			compute: "cs_main"
		}[n], r;
		for (let i of t) if (i.stage === n && (r ??= i, i.name === e)) return i;
		return r;
	}
	if (typeof r != "string") throw it(e, `${n} received ${xa(r)}; expected an entry point name string.`, i);
	let a = t.find((e) => e.name === r);
	if (!a) throw it(e, `"${r}" matches no entry point in the shader; available entry points: ${ga(t)}.`, i);
	if (a.stage !== n) throw it(e, `"${r}" is a @${a.stage} entry point, not @${n}; available entry points: ${ga(t)}.`, i);
	return a;
}
function ga(e) {
	return e.length ? e.map((e) => `"${e.name}" (@${e.stage})`).join(", ") : "none";
}
function _a(e, t, n, r) {
	if (t !== void 0 && (typeof t != "object" || !t || Array.isArray(t))) throw rt(e, `received ${xa(t)}; expected { overrideNameOrId: number | boolean }.`, r);
	let i = new Map(n.map((e) => [va(e), e])), a = {};
	for (let [o, s] of Object.entries(t ?? {})) {
		if (!i.has(o)) throw rt(e, `"${o}" matches no override in the shader; available overrides: ${ya(n)}.`, r);
		if (typeof s == "boolean") a[o] = +!!s;
		else {
			if (typeof s != "number" || !Number.isFinite(s)) throw rt(e, `"${o}" received ${xa(s)}; use a finite number or a boolean (WebGPU converts the value to the override's WGSL type, and NaN/Infinity fail that conversion).`, r);
			a[o] = s;
		}
	}
	for (let t of n) {
		let n = va(t);
		if (t.defaultValue === void 0 && !(n in a)) throw rt(e, `override '${t.name}' has no default value and must be provided; add constants: { "${n}": value }.`, r);
	}
	return Object.keys(a).length === 0 ? {} : {
		constants: a,
		constantsKey: ba(a)
	};
}
function va(e) {
	return e.id === void 0 ? e.name : String(e.id);
}
function ya(e) {
	return e.length ? e.map((e) => e.id === void 0 ? `"${e.name}"` : `"${e.id}" (@id of ${e.name})`).join(", ") : "none";
}
function ba(e) {
	return `cn~${Object.entries(e).sort(([e], [t]) => e < t ? -1 : +(e > t)).map(([e, t]) => `${e}=${t}`).join("~")}`;
}
function xa(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
function Sa(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		get(r, i) {
			let a = n.get(r);
			return a || (a = fi(e, () => e.gpu.createShaderModule({
				label: i,
				code: r
			})), n.set(r, a), t?.(a, i)), a;
		},
		dispose() {
			n.clear();
		}
	};
}
function Ca(e, t) {
	let n = /* @__PURE__ */ new Map();
	return {
		get(r) {
			let i = ka(r), a = n.get(i);
			return a || (a = fi(e, () => e.gpu.createPipelineLayout({ bindGroupLayouts: Aa(r) }), [...r.values()]), n.set(i, a), t?.(a, "pipeline.layout")), a;
		},
		dispose() {
			n.clear();
		}
	};
}
function wa(e, t = {}) {
	return new Ta(e, t);
}
var Ta = class {
	device;
	#e = /* @__PURE__ */ new Map();
	#t = /* @__PURE__ */ new Set();
	#n;
	#r;
	#i = !1;
	constructor(e, t) {
		this.device = e, this.#n = t.errorSink ?? (() => void 0), this.#r = t.registerSettledSource?.(() => [...this.#t]);
	}
	getReady(e) {
		return this.#e.get(e)?.pipeline;
	}
	async failure(e) {
		let t = this.#e.get(e);
		return await t?.validation, t?.failure ?? null;
	}
	getSync(e, t, n) {
		this.#a(n.where);
		let r = this.#e.get(e);
		if (r?.failure && !n.retry) throw r.failure;
		if (r?.pipeline) return r.pipeline;
		(!r || r.failure) && (r = { generation: 0 }, this.#e.set(e, r));
		let i = r, a = ++i.generation;
		try {
			let { value: e, error: r } = ui(this.device, t);
			i.pipeline = e;
			let o = Promise.all([pi(n.dependencies ?? []), r]).then(async (t) => {
				if (this.#i || i.generation !== a) return;
				let r = t.find(Boolean);
				if (r) {
					let e = Ct(n.where, r, n.signature);
					i.failure = e, i.pipeline = void 0, i.pending?.reject(e), i.pending = void 0, await this.#n(e);
				} else i.validated = !0, i.pending?.resolve(e), i.pending = void 0;
			});
			return i.validation = o, this.#o(o), e;
		} catch (e) {
			let t = Ct(n.where, e, n.signature);
			throw i.failure = t, i.pending?.reject(t), i.pending = void 0, t;
		}
	}
	getAsync(e, t, n) {
		this.#a(n.where);
		let r = this.#e.get(e);
		if (r?.pipeline) return r.validated ? Promise.resolve(r.pipeline) : (r.pending ??= Ea(), r.pending.promise);
		if (r?.pending) return r.pending.promise;
		r = {
			generation: 0,
			pending: Ea()
		}, this.#e.set(e, r);
		let i = r, a = i.pending, o = ++i.generation, s, c;
		try {
			let e = ui(this.device, t);
			s = e.value, c = e.error;
		} catch (e) {
			s = Promise.reject(e), c = Promise.resolve(null);
		}
		let l = Promise.all([
			s.then((e) => ({ value: e }), (e) => ({ cause: e })),
			pi(n.dependencies ?? []),
			c
		]).then(([e, t, r]) => {
			if (this.#i || i.generation !== o) return;
			let s = t ?? r ?? ("cause" in e ? e.cause : void 0);
			s || "cause" in e ? (i.failure = Ct(n.where, s, n.signature), a.reject(i.failure)) : (i.pipeline = e.value, i.validated = !0, a.resolve(i.pipeline)), i.pending = void 0;
		});
		return this.#o(l), a.promise;
	}
	dispose() {
		if (!this.#i) {
			this.#i = !0;
			for (let e of this.#e.values()) e.pending?.reject(wt("gpu.dispose"));
			this.#e.clear(), this.#t.clear(), this.#r?.();
		}
	}
	#a(e) {
		if (this.#i) throw wt(e);
	}
	#o(e) {
		this.#t.add(e), e.then(() => this.#t.delete(e), () => this.#t.delete(e));
	}
};
function Ea() {
	let e, t, n = new Promise((n, r) => {
		e = n, t = r;
	});
	return n.catch(() => void 0), {
		promise: n,
		resolve: e,
		reject: t
	};
}
function Da(e, t, n) {
	let r = e.get(t);
	return r || (r = n(), e.set(t, r)), r;
}
function Oa(e) {
	return JSON.stringify(e.map((e) => ({
		arrayStride: e.arrayStride,
		stepMode: e.stepMode ?? "vertex",
		attributes: [...e.attributes].map((e) => ({
			shaderLocation: e.shaderLocation,
			offset: e.offset,
			format: e.format
		}))
	})));
}
function ka(e) {
	return JSON.stringify([...e.entries()].map(([e, t]) => ({
		group: e,
		entries: Ma(t)
	})));
}
function Aa(e) {
	let t = Math.max(-1, ...e.keys()), n = [];
	for (let r = 0; r <= t; r++) n.push(ja(e, r));
	return n;
}
function ja(e, t) {
	let n = e.get(t);
	if (!n) throw St(t);
	return n;
}
function Ma(e) {
	return (Ne(e)?.entries ?? []).map((e) => ({
		binding: e.binding,
		visibility: e.visibility,
		buffer: e.buffer ? { ...e.buffer } : void 0,
		sampler: e.sampler ? { ...e.sampler } : void 0,
		texture: e.texture ? { ...e.texture } : void 0,
		storageTexture: e.storageTexture ? { ...e.storageTexture } : void 0,
		externalTexture: e.externalTexture ? { ...e.externalTexture } : void 0
	}));
}
// node_modules/vgpu/dist/frame-state.js
var Na = $t("frame-state");
function Pa(e) {
	return e.service(Na, Fa);
}
function Fa() {
	let e = /* @__PURE__ */ new Set(), t = Ia(), n = !1, r = !1, i = {
		time: 0,
		deltaTime: 0,
		frameCount: 0,
		advanceBy(e) {
			i.deltaTime = e, i.time += e, r = !0;
		},
		tick() {
			if (n) throw zt();
			n = !0;
			try {
				let n = Ia();
				r ? r = !1 : (i.deltaTime = Math.max(0, (n - t) / 1e3), i.time += i.deltaTime), t = n, i.frameCount += 1;
				for (let t of [...e]) t();
			} finally {
				n = !1;
			}
		},
		onAdvance(t) {
			return e.add(t), () => {
				e.delete(t);
			};
		}
	};
	return i;
}
function Ia() {
	return globalThis.performance?.now?.() ?? Date.now();
}
// node_modules/vgpu/dist/surface.js
function La(e, t, n = {}) {
	let r = vn(e, "surface"), i = za(r), a = i.get(t);
	if (a && !a.disposed) throw Mt(a.label);
	let o = new qa(r.device, t, n, (e) => {
		i.get(e.canvas) === e && i.delete(e.canvas), s(), c();
	}), s = Pa(r).onAdvance(() => o.applyAutoResize()), c = r.own("resource", () => o.dispose());
	return i.set(t, o), o;
}
var Ra = $t("surfaces");
function za(e) {
	return e.service(Ra, () => /* @__PURE__ */ new Map());
}
var Ba = 0, Va = 0;
function Ha() {
	return Ba > 0;
}
function Ua() {
	return Va > 0;
}
function Wa() {
	Va += 1;
}
function Ga() {
	--Va;
}
function Ka(e) {
	return e instanceof qa;
}
var qa = class {
	device;
	canvas;
	options;
	unregister;
	[dn] = !0;
	resourceIdentity = m("render-target");
	label;
	context;
	autoResize;
	layoutBacked;
	format;
	#e;
	#t;
	#n;
	#r = new h();
	#i = /* @__PURE__ */ new Set();
	#a = /* @__PURE__ */ new Set();
	#o;
	#s;
	#c;
	#l;
	#u = !1;
	#d = !1;
	constructor(e, t, n, r) {
		this.device = e, this.canvas = t, this.options = n, this.unregister = r, this.label = n.label, this.#s = n.clearColor === void 0 ? Ki : qi(n.clearColor, "surface.clearColor");
		let i = t.getContext("webgpu");
		if (!i) throw jt();
		if (this.context = i, this.layoutBacked = Qa(t), n.autoResize === !0 && !this.layoutBacked) throw Pt();
		this.autoResize = n.autoResize ?? (!n.size && this.layoutBacked), this.#o = io(n.dpr), this.format = n.format ?? ao(), this.#t = Ya(n.depth), this.#n = Xa(n.msaa), this.#e = Object.freeze({
			colors: Object.freeze([this.format]),
			depth: this.#t,
			sampleCount: this.#n
		});
		let a = to(t), o = $a(t, n, this.layoutBacked, this.#o);
		(n.size || this.layoutBacked) && no(t, o);
		try {
			i.configure({
				device: e.gpu,
				format: this.format,
				alphaMode: n.alphaMode ?? "premultiplied",
				colorSpace: n.colorSpace ?? "srgb",
				usage: oo()
			}), this.#c = this.#_(o), this.#l = Object.freeze([...o]);
		} catch (e) {
			try {
				i.unconfigure?.();
			} catch {}
			if (n.size || this.layoutBacked) try {
				no(t, a);
			} catch {}
			throw e;
		}
	}
	get gpu() {
		return this.context;
	}
	get size() {
		return this.#g(), to(this.canvas);
	}
	get texelSize() {
		let e = this.size;
		return [1 / e[0], 1 / e[1]];
	}
	get color() {
		return this.#g(), new be(this.device, this.context.getCurrentTexture(), {
			kind: "2d",
			size: this.size,
			format: this.format,
			usage: [
				"render_attachment",
				"texture_binding",
				"copy_src"
			],
			label: this.options.label ? `${this.options.label}.color` : "surface.color"
		}, "external");
	}
	get colors() {
		return [this.color];
	}
	get depth() {
		return this.#g(), this.#c.depth;
	}
	get sampleCount() {
		return this.#g(), this.#n;
	}
	get dpr() {
		return this.#o;
	}
	get clearColor() {
		return Ji(this.#s);
	}
	set clearColor(e) {
		this.#s = qi(e, "surface.clearColor");
	}
	get disposed() {
		return this.#u;
	}
	[pn]() {
		return this.#g(), this.#e;
	}
	resize(e) {
		if (this.#g(), this.#d) throw Ft(this.options.label);
		this.#f(ro(e), this.#o, !0);
	}
	applyAutoResize() {
		if (this.#u) return;
		if (this.autoResize && this.layoutBacked) {
			let e = io(this.options.dpr), t = eo(this.canvas, e);
			this.#f(t, e, !0);
			return;
		}
		let e = ro(to(this.canvas));
		ia(this.#l, e) || this.#f(e, this.#o, !1);
	}
	onResize(e) {
		this.#g(), this.#i.add(e);
		let t = this.#d;
		this.#d = !0, Ba += 1;
		try {
			e(this.#h());
		} finally {
			--Ba, this.#d = t;
		}
		return () => {
			this.#i.delete(e);
		};
	}
	onDestroy(e) {
		return this.#g(), this.#r.onDestroy(this, e);
	}
	onTexturesRecreated(e) {
		return this.#g(), this.#a.add(e), () => {
			this.#a.delete(e);
		};
	}
	renderPassDescriptor(e = {}) {
		let { clear: t = [
			0,
			0,
			0,
			1
		], preserve: n, clearDepth: r, clearStencil: i, depthReadOnly: a } = e;
		this.#g();
		let o = ro(to(this.canvas));
		return ia(this.#l, o) || this.#f(o, this.#o, !1), {
			colorAttachments: [ea(this.context.getCurrentTexture(), this.#c.msaaColor, t, n)],
			depthStencilAttachment: this.#c.depth ? ta(this.#c.depth, n, r, i, a) : void 0
		};
	}
	dispose() {
		if (this.#u) return;
		this.#u = !0;
		try {
			this.context.unconfigure?.();
		} catch {}
		let e = [];
		try {
			this.unregister(this);
		} catch (t) {
			e.push(t);
		}
		this.#i.clear(), this.#a.clear();
		try {
			this.#r.emit(this);
		} catch (t) {
			e.push(t);
		}
		try {
			Za(this.#c.all);
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#f(e, t, n) {
		let r = !ia(this.#l, e), i = !ia(to(this.canvas), e);
		if (!r && !i) {
			this.#o = t;
			return;
		}
		let a = Object.freeze([...e]), o = r ? this.#_(a) : this.#c, s = this.#c, c = n && (i || r && s.all.length > 0), l = this.#d;
		this.#d = !0, Ba += 1;
		try {
			i && no(this.canvas, a), this.#o = t, this.#l = a, this.#c = o;
			let e = [];
			try {
				this.#p();
			} catch (t) {
				e.push(t);
			}
			if (c) try {
				this.#m();
			} catch (t) {
				e.push(t);
			}
			if (r) try {
				Za(s.all);
			} catch (t) {
				e.push(t);
			}
			if (e.length) throw e[0];
		} finally {
			--Ba, this.#d = l;
		}
	}
	#p() {
		let e = [];
		for (let t of [...this.#a]) try {
			t();
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#m() {
		let e = this.#h(), t = [];
		for (let n of [...this.#i]) try {
			n(e);
		} catch (e) {
			t.push(e);
		}
		if (t.length) throw t[0];
	}
	#h() {
		let e = to(this.canvas);
		return {
			width: e[0],
			height: e[1],
			dpr: this.#o,
			surface: this
		};
	}
	#g() {
		if (this.#u) throw Nt(this.options.label);
	}
	#_(e) {
		let t = [], n = (e) => {
			let n = this.device.createTexture(e);
			return t.push(n), n;
		};
		try {
			return {
				msaaColor: this.#n === 4 ? n({
					kind: "2d",
					size: e,
					format: this.format,
					usage: ["render_attachment"],
					sampleCount: 4,
					label: this.options.label ? `${this.options.label}.color.msaa` : "surface.color.msaa"
				}) : void 0,
				depth: this.#t ? n({
					kind: "2d",
					size: e,
					format: this.#t,
					usage: ["render_attachment", "texture_binding"],
					sampleCount: this.#n,
					label: this.options.label ? `${this.options.label}.depth` : "surface.depth"
				}) : void 0,
				all: t
			};
		} catch (e) {
			try {
				Za(t);
			} catch {}
			throw e;
		}
	}
}, Ja = /* @__PURE__ */ new Set([
	"depth16unorm",
	"depth24plus",
	"depth24plus-stencil8",
	"depth32float",
	"depth32float-stencil8"
]);
function Ya(e) {
	if (e !== void 0 && e !== !1) {
		if (e === !0) return "depth24plus";
		if (Ja.has(e)) return e;
		throw kt(e);
	}
}
function Xa(e) {
	if (e === void 0 || e === !1) return 1;
	if (e === !0 || e === 4) return 4;
	throw At(e);
}
function Za(e) {
	let t = [];
	for (let n of e) try {
		n.destroy();
	} catch (e) {
		t.push(e);
	}
	if (t.length) throw t[0];
}
function Qa(e) {
	return typeof e.clientWidth == "number";
}
function $a(e, t, n, r) {
	return t.size ? ro(t.size) : n ? eo(e, r) : ro(to(e));
}
function eo(e, t) {
	let n = e;
	return ro([Math.round(n.clientWidth * t), Math.round(n.clientHeight * t)]);
}
function to(e) {
	let t = e;
	return [t.width, t.height];
}
function no(e, t) {
	let n = e;
	n.width = t[0], n.height = t[1];
}
function ro(e) {
	return [Math.max(1, Math.floor(e[0])), Math.max(1, Math.floor(e[1]))];
}
function io(e) {
	let t = globalThis.devicePixelRatio ?? 1;
	return Array.isArray(e) ? Math.min(e[1], Math.max(e[0], t)) : typeof e == "number" ? e : t;
}
function ao() {
	return globalThis.navigator?.gpu?.getPreferredCanvasFormat?.() ?? "bgra8unorm";
}
function oo() {
	let e = globalThis.GPUTextureUsage;
	return e ? e.RENDER_ATTACHMENT | e.TEXTURE_BINDING | e.COPY_SRC : void 0;
}
// node_modules/vgpu/dist/indirect.js
var so = {
	drawIndirect: {
		bytes: 16,
		args: "4 u32 values: vertexCount, instanceCount, firstVertex, firstInstance"
	},
	drawIndexedIndirect: {
		bytes: 20,
		args: "5 32-bit values: indexCount, instanceCount, firstIndex, baseVertex (signed), firstInstance"
	},
	dispatchWorkgroupsIndirect: {
		bytes: 12,
		args: "3 u32 values: workgroupCountX, workgroupCountY, workgroupCountZ"
	}
};
function co(e, t, n, r, i) {
	let a = typeof n == "object" && n ? n.buffer : void 0, o = lo(n) ? n : lo(a) ? a : void 0;
	if (!o) throw at(e, `received ${uo(n)}; expected a StorageBuffer or { buffer, offset? }.`, t);
	Xt(o.buffer, t, i);
	let s = o === n ? 0 : n.offset ?? 0;
	if (typeof s != "number" || !Number.isInteger(s) || s < 0) throw at(e, `offset must be an integer >= 0; received ${uo(s)}.`, t);
	if (s % 4 != 0) throw at(e, `offset must be a multiple of 4 (WebGPU requires "indirectOffset is a multiple of 4"); received ${s}.`, t);
	if (!o.buffer.options.usage.includes("indirect")) throw at(e, `the buffer lacks the "indirect" usage (WebGPU requires "indirectBuffer.usage contains INDIRECT"); create it with storage(gpu, ${o.size}, { indirect: true }).`, t);
	let { bytes: c, args: l } = so[r];
	if (s + c > o.size) throw at(e, `${r} reads ${c} bytes (${l}) at offset ${s}, but offset + ${c} = ${s + c} exceeds the buffer size ${o.size}.`, t);
	return {
		buffer: o.gpu,
		offset: s
	};
}
function lo(e) {
	return typeof e == "object" && !!e && "gpu" in e && "size" in e && e.buffer instanceof g;
}
function uo(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
// node_modules/vgpu/dist/frame-protocols.js
var fo = Symbol("vgpu.frame.drawable");
function po(e) {
	return e?.[fo];
}
var mo = Symbol("vgpu.frame.bundle");
function ho(e) {
	return e?.[mo];
}
var go = Symbol("vgpu.frame.passAttachment");
function _o(e) {
	return typeof e?.[go] == "function" ? e : void 0;
}
var vo = Symbol("vgpu.frame.compute");
function yo(e) {
	return e?.[vo];
}
// node_modules/vgpu/dist/sampler.js
function bo(e, t) {
	return To(vn(e, "sampler")).sampler(t);
}
var xo = 1;
function So(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new WeakMap();
	return {
		sampler(r = {}) {
			let i = Co(r), a = t.get(i);
			return a || (a = e.gpu.createSampler(r), t.set(i, a), n.set(a, {
				kind: "sampler",
				id: xo++
			})), a;
		},
		identity(e) {
			let t = n.get(e);
			return t || (t = {
				kind: "sampler",
				id: xo++
			}, n.set(e, t)), t;
		}
	};
}
function Co(e) {
	if (typeof e != "object" || !e) return JSON.stringify(e);
	if (Array.isArray(e)) return `[${e.map(Co).join(",")}]`;
	let t = e;
	return `{${Object.keys(t).sort().map((e) => `${JSON.stringify(e)}:${Co(t[e])}`).join(",")}}`;
}
// node_modules/vgpu/dist/render-service.js
var wo = $t("render-service");
function To(e) {
	return e.service(wo, Eo);
}
function Eo(e) {
	let t = e.device, n = Mn(), r = wa(t, {
		errorSink: (t) => e.reportError(t),
		registerSettledSource: (t) => e.registerSettledSource(t)
	}), i = wa(t, {
		errorSink: (t) => e.reportError(t),
		registerSettledSource: (t) => e.registerSettledSource(t)
	}), a = /* @__PURE__ */ new Set(), o = e.registerSettledSource(() => [...a]), s = (t, n) => {
		let r = mi(t, n, (t) => e.reportError(t));
		a.add(r), r.then(() => a.delete(r), () => a.delete(r));
	}, c = Sa(t, s), l = Ca(t, s), u = So(t);
	return e.own("service", () => {
		a.clear(), o(), r.dispose(), i.dispose(), c.dispose(), l.dispose(), n.dispose();
	}), {
		binds: n,
		pipelines: r,
		computePipelines: i,
		shaderModules: c,
		pipelineLayouts: l,
		sampler: (e) => u.sampler(e)
	};
}
// node_modules/vgpu/dist/shader-source-snapshot.js
var Do = /* @__PURE__ */ new WeakSet(), Oo = !0;
function ko(e) {
	let t = Oo;
	Oo = !0;
	try {
		return [V(e, "shader", (e) => {
			let t = U(e, "functionExports", "functionExports"), n = Mo(H(e, "reflection", "reflection"), "reflection");
			return qo(n), {
				wgsl: W(e, "wgsl", "wgsl", !0),
				reflection: n,
				sourceChecksum: W(e, "sourceChecksum", "sourceChecksum"),
				producer: W(e, "producer", "producer"),
				...t.present ? { functionExports: B(t.value, "functionExports", Uo) } : {}
			};
		}), Oo];
	} finally {
		Oo = t;
	}
}
function Ao(e) {
	try {
		return Object.isFrozen(e);
	} catch {
		return !1;
	}
}
function jo(e) {
	Ao(e) || (Oo = !1);
}
function Mo(e, t) {
	return V(e, t, (e) => ({
		bindings: B(H(e, "bindings", `${t}.bindings`), `${t}.bindings`, No),
		entryPoints: B(H(e, "entryPoints", `${t}.entryPoints`), `${t}.entryPoints`, Po),
		overrides: B(H(e, "overrides", `${t}.overrides`), `${t}.overrides`, zo),
		featuresRequired: B(H(e, "featuresRequired", `${t}.featuresRequired`), `${t}.featuresRequired`, ss),
		aliases: B(H(e, "aliases", `${t}.aliases`), `${t}.aliases`, Bo),
		structs: B(H(e, "structs", `${t}.structs`), `${t}.structs`, Vo),
		hostShareableLayouts: B(H(e, "hostShareableLayouts", `${t}.hostShareableLayouts`), `${t}.hostShareableLayouts`, Wo)
	}));
}
function No(e, t) {
	return V(e, t, (e) => {
		let n = U(e, "addressSpace", `${t}.addressSpace`), r = U(e, "access", `${t}.access`), i = U(e, "struct", `${t}.struct`), a = U(e, "layout", `${t}.layout`), o = U(e, "bindingLayout", `${t}.bindingLayout`);
		return {
			group: K(H(e, "group", `${t}.group`), `${t}.group`),
			binding: K(H(e, "binding", `${t}.binding`), `${t}.binding`),
			name: W(e, "name", `${t}.name`),
			mangledName: W(e, "mangledName", `${t}.mangledName`),
			type: z(H(e, "type", `${t}.type`), `${t}.type`),
			kind: q(H(e, "kind", `${t}.kind`), `${t}.kind`, [
				"buffer",
				"texture",
				"sampler",
				"externalTexture",
				"unknown"
			]),
			...n.present ? { addressSpace: q(n.value, `${t}.addressSpace`, [
				"function",
				"private",
				"workgroup",
				"uniform",
				"storage",
				"handle"
			]) } : {},
			...r.present ? { access: q(r.value, `${t}.access`, [
				"read",
				"write",
				"read_write"
			]) } : {},
			...i.present ? { struct: Vo(i.value, `${t}.struct`) } : {},
			...a.present ? { layout: Wo(a.value, `${t}.layout`) } : {},
			...o.present ? { bindingLayout: Ko(o.value, `${t}.bindingLayout`) } : {}
		};
	});
}
function Po(e, t) {
	return V(e, t, (e) => {
		let n = q(H(e, "stage", `${t}.stage`), `${t}.stage`, [
			"vertex",
			"fragment",
			"compute"
		]), r = U(e, "workgroupSize", `${t}.workgroupSize`), i = U(e, "inputs", `${t}.inputs`);
		n === "vertex" && !i.present && J(`${t}.inputs`, "vertex entries require input metadata"), n !== "compute" && r.present && J(`${t}.workgroupSize`, "only compute entries may declare a workgroup size");
		let a = r.present ? Fo(r.value, `${t}.workgroupSize`) : void 0;
		return n === "compute" && a === void 0 && J(`${t}.workgroupSize`, "compute entries require workgroup metadata"), {
			name: W(e, "name", `${t}.name`),
			mangledName: W(e, "mangledName", `${t}.mangledName`),
			stage: n,
			...a ? { workgroupSize: a } : {},
			bindings: B(H(e, "bindings", `${t}.bindings`), `${t}.bindings`, Lo),
			samplingPairs: B(H(e, "samplingPairs", `${t}.samplingPairs`), `${t}.samplingPairs`, Ro),
			...i.present ? { inputs: B(i.value, `${t}.inputs`, Io) } : {}
		};
	});
}
function Fo(e, t) {
	let n = B(e, t, (e, t) => e === "unresolved" ? NaN : cs(e, t));
	return n.length !== 3 && J(t, "expected exactly three workgroup axes"), n;
}
function Io(e, t) {
	return V(e, t, (e) => ({
		name: W(e, "name", `${t}.name`),
		location: K(H(e, "location", `${t}.location`), `${t}.location`),
		type: z(H(e, "type", `${t}.type`), `${t}.type`)
	}));
}
function Lo(e, t) {
	return V(e, t, (e) => ({
		group: K(H(e, "group", `${t}.group`), `${t}.group`),
		binding: K(H(e, "binding", `${t}.binding`), `${t}.binding`)
	}));
}
function Ro(e, t) {
	return V(e, t, (e) => ({
		texture: Lo(H(e, "texture", `${t}.texture`), `${t}.texture`),
		sampler: Lo(H(e, "sampler", `${t}.sampler`), `${t}.sampler`),
		mode: q(H(e, "mode", `${t}.mode`), `${t}.mode`, ["filtering", "comparison"])
	}));
}
function zo(e, t) {
	return V(e, t, (e) => {
		let n = U(e, "id", `${t}.id`), r = U(e, "defaultValue", `${t}.defaultValue`);
		return {
			name: W(e, "name", `${t}.name`),
			mangledName: W(e, "mangledName", `${t}.mangledName`),
			...n.present ? { id: K(n.value, `${t}.id`) } : {},
			...r.present ? { defaultValue: G(r.value, `${t}.defaultValue`) } : {}
		};
	});
}
function Bo(e, t) {
	return V(e, t, (e) => ({
		name: W(e, "name", `${t}.name`),
		mangledName: W(e, "mangledName", `${t}.mangledName`),
		target: z(H(e, "target", `${t}.target`), `${t}.target`)
	}));
}
function Vo(e, t) {
	return V(e, t, (e) => ({
		name: W(e, "name", `${t}.name`),
		mangledName: W(e, "mangledName", `${t}.mangledName`),
		members: B(H(e, "members", `${t}.members`), `${t}.members`, Ho)
	}));
}
function Ho(e, t) {
	return V(e, t, (e) => {
		let n = U(e, "align", `${t}.align`), r = U(e, "size", `${t}.size`);
		return {
			name: W(e, "name", `${t}.name`),
			type: z(H(e, "type", `${t}.type`), `${t}.type`),
			...n.present ? { align: us(n.value, `${t}.align`) } : {},
			...r.present ? { size: K(r.value, `${t}.size`) } : {}
		};
	});
}
function Uo(e, t) {
	return V(e, t, (e) => ({
		name: W(e, "name", `${t}.name`),
		resolvedName: W(e, "resolvedName", `${t}.resolvedName`),
		parameterNames: B(H(e, "parameterNames", `${t}.parameterNames`), `${t}.parameterNames`, ss)
	}));
}
function z(e, t) {
	return V(e, t, (e) => {
		let n = G(H(e, "kind", `${t}.kind`), `${t}.kind`);
		switch (n) {
			case "scalar": return {
				kind: n,
				name: q(H(e, "name", `${t}.name`), `${t}.name`, [
					"f32",
					"f16",
					"i32",
					"u32",
					"bool"
				])
			};
			case "atomic": return {
				kind: n,
				element: z(H(e, "element", `${t}.element`), `${t}.element`)
			};
			case "vector": return {
				kind: n,
				width: q(H(e, "width", `${t}.width`), `${t}.width`, [
					2,
					3,
					4
				]),
				element: z(H(e, "element", `${t}.element`), `${t}.element`)
			};
			case "matrix": return {
				kind: n,
				columns: q(H(e, "columns", `${t}.columns`), `${t}.columns`, [
					2,
					3,
					4
				]),
				rows: q(H(e, "rows", `${t}.rows`), `${t}.rows`, [
					2,
					3,
					4
				]),
				element: z(H(e, "element", `${t}.element`), `${t}.element`)
			};
			case "array": {
				let r = U(e, "count", `${t}.count`), i = U(e, "countExpression", `${t}.countExpression`);
				return {
					kind: n,
					element: z(H(e, "element", `${t}.element`), `${t}.element`),
					...r.present ? { count: ls(r.value, `${t}.count`) } : {},
					...i.present ? { countExpression: G(i.value, `${t}.countExpression`) } : {}
				};
			}
			case "ptr": {
				let r = U(e, "access", `${t}.access`);
				return {
					kind: n,
					addressSpace: G(H(e, "addressSpace", `${t}.addressSpace`), `${t}.addressSpace`),
					element: z(H(e, "element", `${t}.element`), `${t}.element`),
					...r.present ? { access: G(r.value, `${t}.access`) } : {}
				};
			}
			case "sampler": return {
				kind: n,
				comparison: ds(H(e, "comparison", `${t}.comparison`), `${t}.comparison`)
			};
			case "texture": {
				let r = U(e, "dimension", `${t}.dimension`), i = U(e, "sampleType", `${t}.sampleType`), a = U(e, "texelFormat", `${t}.texelFormat`), o = U(e, "access", `${t}.access`);
				return {
					kind: n,
					textureKind: G(H(e, "textureKind", `${t}.textureKind`), `${t}.textureKind`),
					...r.present ? { dimension: q(r.value, `${t}.dimension`, [
						"1d",
						"2d",
						"2d_array",
						"3d",
						"cube",
						"cube_array",
						"multisampled_2d",
						"depth_2d",
						"depth_2d_array",
						"depth_cube",
						"depth_cube_array",
						"depth_multisampled_2d"
					]) } : {},
					...i.present ? { sampleType: z(i.value, `${t}.sampleType`) } : {},
					...a.present ? { texelFormat: G(a.value, `${t}.texelFormat`) } : {},
					...o.present ? { access: q(o.value, `${t}.access`, [
						"read",
						"write",
						"read_write"
					]) } : {}
				};
			}
			case "identifier": {
				let r = U(e, "mangledName", `${t}.mangledName`);
				return {
					kind: n,
					name: W(e, "name", `${t}.name`),
					...r.present ? { mangledName: G(r.value, `${t}.mangledName`) } : {}
				};
			}
			default: return J(`${t}.kind`, `unknown WGSL type '${n}'`);
		}
	});
}
function Wo(e, t) {
	return V(e, t, (e) => {
		let n = U(e, "size", `${t}.size`), r = U(e, "stride", `${t}.stride`), i = U(e, "members", `${t}.members`), a = U(e, "element", `${t}.element`), o = U(e, "runtimeSized", `${t}.runtimeSized`), s = {
			name: W(e, "name", `${t}.name`),
			mangledName: W(e, "mangledName", `${t}.mangledName`),
			layoutMode: q(H(e, "layoutMode", `${t}.layoutMode`), `${t}.layoutMode`, ["wgsl-host-shareable-v1"]),
			type: z(H(e, "type", `${t}.type`), `${t}.type`),
			align: us(H(e, "align", `${t}.align`), `${t}.align`),
			...n.present ? { size: K(n.value, `${t}.size`) } : {},
			...r.present ? { stride: ls(r.value, `${t}.stride`) } : {},
			...i.present ? { members: B(i.value, `${t}.members`, Go) } : {},
			...a.present ? { element: Wo(a.value, `${t}.element`) } : {},
			...o.present ? { runtimeSized: ds(o.value, `${t}.runtimeSized`) } : {}
		};
		return Jo(s, t), s;
	});
}
function Go(e, t) {
	return V(e, t, (e) => {
		let n = U(e, "size", `${t}.size`), r = U(e, "explicitAlign", `${t}.explicitAlign`), i = U(e, "explicitSize", `${t}.explicitSize`);
		return {
			name: W(e, "name", `${t}.name`),
			offset: K(H(e, "offset", `${t}.offset`), `${t}.offset`),
			align: us(H(e, "align", `${t}.align`), `${t}.align`),
			...n.present ? { size: K(n.value, `${t}.size`) } : {},
			type: z(H(e, "type", `${t}.type`), `${t}.type`),
			layout: Wo(H(e, "layout", `${t}.layout`), `${t}.layout`),
			...r.present ? { explicitAlign: us(r.value, `${t}.explicitAlign`) } : {},
			...i.present ? { explicitSize: K(i.value, `${t}.explicitSize`) } : {}
		};
	});
}
function Ko(e, t) {
	return V(e, t, (e) => {
		let n = G(H(e, "kind", `${t}.kind`), `${t}.kind`);
		switch (n) {
			case "buffer": return {
				kind: n,
				buffer: V(H(e, "buffer", `${t}.buffer`), `${t}.buffer`, (e) => {
					let n = U(e, "minBindingSize", `${t}.buffer.minBindingSize`);
					return H(e, "hasDynamicOffset", `${t}.buffer.hasDynamicOffset`) !== !1 && J(`${t}.buffer.hasDynamicOffset`, "prepared layouts require false"), {
						type: q(H(e, "type", `${t}.buffer.type`), `${t}.buffer.type`, [
							"uniform",
							"storage",
							"read-only-storage"
						]),
						hasDynamicOffset: !1,
						...n.present ? { minBindingSize: K(n.value, `${t}.buffer.minBindingSize`) } : {}
					};
				})
			};
			case "sampler": return {
				kind: n,
				sampler: V(H(e, "sampler", `${t}.sampler`), `${t}.sampler`, (e) => ({ type: q(H(e, "type", `${t}.sampler.type`), `${t}.sampler.type`, [
					"filtering",
					"non-filtering",
					"comparison"
				]) }))
			};
			case "texture": return {
				kind: n,
				texture: V(H(e, "texture", `${t}.texture`), `${t}.texture`, (e) => ({
					sampleType: q(H(e, "sampleType", `${t}.texture.sampleType`), `${t}.texture.sampleType`, [
						"float",
						"unfilterable-float",
						"depth",
						"sint",
						"uint"
					]),
					viewDimension: q(H(e, "viewDimension", `${t}.texture.viewDimension`), `${t}.texture.viewDimension`, [
						"1d",
						"2d",
						"2d-array",
						"cube",
						"cube-array",
						"3d"
					]),
					multisampled: ds(H(e, "multisampled", `${t}.texture.multisampled`), `${t}.texture.multisampled`)
				}))
			};
			case "storageTexture": return {
				kind: n,
				storageTexture: V(H(e, "storageTexture", `${t}.storageTexture`), `${t}.storageTexture`, (e) => ({
					access: q(H(e, "access", `${t}.storageTexture.access`), `${t}.storageTexture.access`, [
						"write-only",
						"read-only",
						"read-write"
					]),
					format: W(e, "format", `${t}.storageTexture.format`),
					viewDimension: q(H(e, "viewDimension", `${t}.storageTexture.viewDimension`), `${t}.storageTexture.viewDimension`, [
						"1d",
						"2d",
						"2d-array",
						"cube",
						"cube-array",
						"3d"
					])
				}))
			};
			case "externalTexture": return {
				kind: n,
				externalTexture: V(H(e, "externalTexture", `${t}.externalTexture`), `${t}.externalTexture`, () => ({}))
			};
			default: return J(`${t}.kind`, `unknown binding layout '${n}'`);
		}
	});
}
function qo(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of e.bindings.entries()) {
		let e = rs(r);
		if (t.has(e) && J(`reflection.bindings[${n}]`, `duplicate binding coordinate ${e}`), t.set(e, r), r.kind === "buffer") {
			let e = `reflection.bindings[${n}]`, t = r.bindingLayout;
			t?.kind !== "buffer" && J(`${e}.bindingLayout`, "does not match binding kind 'buffer'"), r.addressSpace !== "uniform" && r.addressSpace !== "storage" && J(`${e}.addressSpace`, "buffer bindings require a uniform or storage address space"), r.layout || J(`${e}.layout`, "buffer bindings require host-shareable packing metadata");
			let i = r.addressSpace === "uniform" ? "uniform" : r.access === "read" ? "read-only-storage" : "storage";
			t.buffer.type !== i && J(`${e}.bindingLayout.buffer.type`, `does not match ${r.addressSpace}${r.access ? `/${r.access}` : ""} buffer metadata`);
		} else {
			let e = r.kind === "sampler" ? "sampler" : r.kind === "externalTexture" ? "externalTexture" : void 0;
			e && r.bindingLayout?.kind !== e && J(`reflection.bindings[${n}].bindingLayout`, `does not match binding kind '${r.kind}'`), r.kind === "texture" && r.bindingLayout && r.bindingLayout.kind !== "texture" && r.bindingLayout.kind !== "storageTexture" && J(`reflection.bindings[${n}].bindingLayout`, "does not describe a texture binding");
		}
	}
	ts(e.structs, "reflection.structs"), ts(e.aliases, "reflection.aliases"), ts(e.overrides, "reflection.overrides"), ns(e.featuresRequired, "reflection.featuresRequired");
	let n = /* @__PURE__ */ new Set();
	for (let [r, i] of e.entryPoints.entries()) {
		n.has(i.name) && J(`reflection.entryPoints[${r}].name`, `duplicate entry identity '${i.name}'`), n.add(i.name);
		let e = /* @__PURE__ */ new Set();
		for (let [n, a] of (i.bindings ?? []).entries()) {
			let i = rs(a);
			t.has(i) || J(`reflection.entryPoints[${r}].bindings[${n}]`, `dangling binding reference ${i}`), e.has(i) && J(`reflection.entryPoints[${r}].bindings[${n}]`, `duplicate binding reference ${i}`), e.add(i);
		}
		let a = /* @__PURE__ */ new Set();
		for (let [e, t] of (i.inputs ?? []).entries()) a.has(t.location) && J(`reflection.entryPoints[${r}].inputs[${e}].location`, `duplicate vertex input location ${t.location}`), a.add(t.location);
		let o = /* @__PURE__ */ new Set();
		for (let [n, a] of (i.samplingPairs ?? []).entries()) {
			let i = rs(a.texture), s = rs(a.sampler), c = t.get(i), l = t.get(s);
			e.has(i) && c || J(`reflection.entryPoints[${r}].samplingPairs[${n}].texture`, `dangling or inactive texture reference ${i}`), e.has(s) && l || J(`reflection.entryPoints[${r}].samplingPairs[${n}].sampler`, `dangling or inactive sampler reference ${s}`), c.bindingLayout?.kind !== "texture" && c.bindingLayout?.kind !== "externalTexture" && J(`reflection.entryPoints[${r}].samplingPairs[${n}].texture`, "reference is not a sampled texture"), l.bindingLayout?.kind !== "sampler" && J(`reflection.entryPoints[${r}].samplingPairs[${n}].sampler`, "reference is not a sampler"), a.mode === "comparison" != (l.bindingLayout.sampler.type === "comparison") && J(`reflection.entryPoints[${r}].samplingPairs[${n}].mode`, "does not match the referenced sampler type");
			let u = `${i}|${s}|${a.mode}`;
			o.has(u) && J(`reflection.entryPoints[${r}].samplingPairs[${n}]`, "duplicate sampling relationship"), o.add(u);
		}
	}
	let r = /* @__PURE__ */ new Map();
	for (let t of e.structs) r.set(t.name, t), r.set(t.mangledName, t);
	let i = /* @__PURE__ */ new Map();
	for (let t of e.aliases) i.set(t.name, t), i.set(t.mangledName, t);
	es(e, (e, t) => {
		e.kind === "identifier" && !r.has(e.mangledName ?? e.name) && !i.has(e.mangledName ?? e.name) && J(t, `unknown type reference '${e.mangledName ?? e.name}'`);
	});
	for (let [t, n] of e.bindings.entries()) {
		let a = `reflection.bindings[${t}]`, o = Xo(n.type, r, i, /* @__PURE__ */ new Set(), `${a}.type`);
		if (n.struct) {
			let e = r.get(n.struct.mangledName) ?? r.get(n.struct.name);
			e && is(e, n.struct) || J(`${a}.struct`, "does not match a canonical reflected struct");
			let t = o.kind === "identifier" ? r.get(o.mangledName ?? o.name) : void 0;
			t && is(t, n.struct) || J(`${a}.struct`, "does not match the alias-resolved binding type");
		}
		if (n.layout) {
			(n.layout.name !== n.name || n.layout.mangledName !== n.mangledName) && J(`${a}.layout`, "does not belong to the binding identity");
			let t = e.hostShareableLayouts.find((e) => e.name === n.layout.name && e.mangledName === n.layout.mangledName);
			t && is(t, n.layout) || J(`${a}.layout`, "does not match a canonical host-shareable layout"), is(o, n.layout.type) || J(`${a}.layout.type`, "does not match the alias-resolved binding type"), n.bindingLayout?.kind === "buffer" && n.bindingLayout.buffer.minBindingSize !== n.layout.size && J(`${a}.bindingLayout.buffer.minBindingSize`, "does not match the host-shareable layout size");
		}
	}
	e.hostShareableLayouts.forEach((e, t) => Yo(e, `reflection.hostShareableLayouts[${t}]`, r, i));
}
function Jo(e, t) {
	let n = e.element !== void 0 || e.stride !== void 0 || e.members !== void 0;
	switch (e.stride !== void 0 && (e.element || J(`${t}.element`, "stride requires element metadata"), e.stride % e.element.align !== 0 && J(`${t}.stride`, "must be aligned to the element alignment"), e.element.size !== void 0 && e.stride < e.element.size && J(`${t}.stride`, "must not be smaller than the element size")), e.runtimeSized && (e.type.kind !== "array" || e.type.count !== void 0 || e.size !== void 0 || !e.element || e.stride === void 0) && J(`${t}.runtimeSized`, "is inconsistent with runtime-sized array metadata"), (e.type.kind === "array" || e.type.kind === "matrix") && (e.element && e.stride !== void 0 || J(t, `${e.type.kind} layout requires element and stride metadata`), e.type.kind === "array" && e.type.count !== void 0 && e.size !== e.stride * e.type.count && J(`${t}.size`, "does not match array count and stride")), e.type.kind) {
		case "scalar": {
			e.type.name === "bool" && J(`${t}.type`, "bool is not host-shareable");
			let r = e.type.name === "f16" ? 2 : 4;
			Zo(e, t, r, r, n);
			break;
		}
		case "atomic":
			(e.type.element.kind !== "scalar" || e.type.element.name !== "i32" && e.type.element.name !== "u32") && J(`${t}.type.element`, "atomic layout requires i32 or u32 scalar storage"), Zo(e, t, 4, 4, n);
			break;
		case "vector": {
			let r = e.type.element;
			(r.kind !== "scalar" || r.name === "bool") && J(`${t}.type.element`, "vector layout requires a numeric scalar");
			let i = r.name === "f16" ? 2 : 4;
			Zo(e, t, e.type.width === 2 ? i * 2 : i * 4, i * e.type.width, n);
			break;
		}
		case "matrix": {
			let n = e.type.element;
			(n.kind !== "scalar" || n.name !== "f32" && n.name !== "f16") && J(`${t}.type.element`, "matrix layout requires an f32 or f16 scalar"), e.element && e.element.type.kind === "vector" && e.element.type.width === e.type.rows && is(e.element.type.element, n) || J(`${t}.element.type`, "does not match the matrix column vector");
			let r = $o(e.element.align, Qo(e.element, `${t}.element`));
			e.align !== e.element.align && J(`${t}.align`, "does not match the matrix column alignment"), e.stride !== r && J(`${t}.stride`, "does not match the matrix column stride"), e.size !== r * e.type.columns && J(`${t}.size`, "does not match matrix columns and stride"), e.members && J(`${t}.members`, "matrix layouts cannot contain struct members");
			break;
		}
		case "array": {
			e.element && is(e.element.type, e.type.element) || J(`${t}.element.type`, "does not match the array element type");
			let n = $o(e.element.align, Qo(e.element, `${t}.element`));
			e.align !== e.element.align && J(`${t}.align`, "does not match the array element alignment"), e.stride !== n && J(`${t}.stride`, "does not match the array element stride"), e.runtimeSized !== (e.type.count === void 0) && J(`${t}.runtimeSized`, "does not match the array count"), e.members && J(`${t}.members`, "array layouts cannot contain struct members");
			break;
		}
		case "identifier":
			(!e.members || e.element || e.stride !== void 0 || e.runtimeSized !== void 0) && J(t, "struct layout shape is incomplete or contains array metadata");
			break;
		default: J(`${t}.type`, `type '${e.type.kind}' cannot have a host-shareable layout`);
	}
	if (!e.members) return;
	let r = 0, i = 1;
	for (let [n, a] of e.members.entries()) {
		let o = `${t}.members[${n}]`, s = Math.max(a.layout.align, a.explicitAlign ?? 1), c = Math.max(a.layout.size ?? 0, a.explicitSize ?? 0);
		a.align !== s && J(`${o}.align`, "does not match intrinsic/explicit alignment"), a.size !== c && J(`${o}.size`, "does not match intrinsic/explicit size");
		let l = $o(a.align, r);
		a.offset !== l && J(`${o}.offset`, "does not match the aligned preceding bound"), r = a.offset + (a.size ?? 0), a.layout.runtimeSized && n !== e.members.length - 1 && J(o, "runtime-sized arrays must be the final member"), i = Math.max(i, a.align);
	}
	e.align !== i && J(`${t}.align`, "does not match the maximum member alignment"), e.size !== $o(i, r) && J(`${t}.size`, "does not match the rounded containing bound");
}
function Yo(e, t, n, r) {
	let i = Xo(e.type, n, r, /* @__PURE__ */ new Set(), `${t}.type`);
	if (i.kind === "identifier") {
		let a = n.get(i.mangledName ?? i.name);
		a || J(`${t}.type`, `unknown struct '${i.mangledName ?? i.name}'`), e.members && e.members.length === a.members.length || J(`${t}.members`, "does not match the canonical struct member count");
		for (let i = 0; i < a.members.length; i++) {
			let o = a.members[i], s = e.members[i];
			s.name === o.name && is(s.type, o.type) || J(`${t}.members[${i}]`, "does not match the canonical struct member"), s.explicitAlign !== o.align && J(`${t}.members[${i}].explicitAlign`, "does not match the canonical struct member align attribute"), s.explicitSize !== o.size && J(`${t}.members[${i}].explicitSize`, "does not match the canonical struct member size attribute"), is(Xo(o.type, n, r, /* @__PURE__ */ new Set(), `${t}.members[${i}].type`), s.layout.type) || J(`${t}.members[${i}].layout.type`, "does not match the resolved member type");
		}
	}
	e.members?.forEach((e, i) => Yo(e.layout, `${t}.members[${i}].layout`, n, r)), e.element && Yo(e.element, `${t}.element`, n, r);
}
function Xo(e, t, n, r, i) {
	switch (e.kind) {
		case "identifier": {
			let a = e.mangledName ?? e.name;
			if (t.has(a)) return e;
			let o = n.get(a);
			o || J(i, `unknown type reference '${a}'`), r.has(a) && J(i, `cyclic alias reference '${a}'`), r.add(a);
			try {
				return Xo(o.target, t, n, r, i);
			} finally {
				r.delete(a);
			}
		}
		case "array":
		case "atomic":
		case "vector":
		case "matrix":
		case "ptr": return {
			...e,
			element: Xo(e.element, t, n, r, `${i}.element`)
		};
		case "texture": return {
			...e,
			...e.sampleType ? { sampleType: Xo(e.sampleType, t, n, r, `${i}.sampleType`) } : {}
		};
		default: return e;
	}
}
function Zo(e, t, n, r, i) {
	e.align !== n && J(`${t}.align`, `expected intrinsic alignment ${n}`), e.size !== r && J(`${t}.size`, `expected intrinsic size ${r}`), (i || e.runtimeSized !== void 0) && J(t, "leaf layout contains composite metadata");
}
function Qo(e, t) {
	return e.size === void 0 && J(`${t}.size`, "element layout must have a fixed size"), e.size;
}
function $o(e, t) {
	return Math.ceil(t / e) * e;
}
function es(e, t) {
	let n = (e, r) => {
		t(e, r), "element" in e && n(e.element, `${r}.element`), e.kind === "texture" && e.sampleType && n(e.sampleType, `${r}.sampleType`);
	};
	e.bindings.forEach((e, t) => n(e.type, `reflection.bindings[${t}].type`)), e.entryPoints.forEach((e, t) => e.inputs?.forEach((e, r) => n(e.type, `reflection.entryPoints[${t}].inputs[${r}].type`))), e.aliases.forEach((e, t) => n(e.target, `reflection.aliases[${t}].target`)), e.structs.forEach((e, t) => e.members.forEach((e, r) => n(e.type, `reflection.structs[${t}].members[${r}].type`)));
	let r = (e, t) => {
		n(e.type, `${t}.type`), e.members?.forEach((e, i) => {
			n(e.type, `${t}.members[${i}].type`), r(e.layout, `${t}.members[${i}].layout`);
		}), e.element && r(e.element, `${t}.element`);
	};
	e.hostShareableLayouts.forEach((e, t) => r(e, `reflection.hostShareableLayouts[${t}]`));
}
function ts(e, t) {
	let n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let [i, a] of e.entries()) n.has(a.name) && J(`${t}[${i}].name`, `duplicate identity '${a.name}'`), r.has(a.mangledName) && J(`${t}[${i}].mangledName`, `duplicate identity '${a.mangledName}'`), n.add(a.name), r.add(a.mangledName);
}
function ns(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let [r, i] of e.entries()) n.has(i) && J(`${t}[${r}]`, `duplicate value '${i}'`), n.add(i);
}
function rs(e) {
	return `${e.group}:${e.binding}`;
}
function is(e, t) {
	if (Object.is(e, t)) return !0;
	if (typeof e != "object" || !e || typeof t != "object" || !t) return !1;
	if (Array.isArray(e) || Array.isArray(t)) return Array.isArray(e) && Array.isArray(t) && e.length === t.length && e.every((e, n) => is(e, t[n]));
	let n = Object.entries(e), r = Object.entries(t);
	return n.length === r.length && n.every(([e, n]) => Object.hasOwn(t, e) && is(n, t[e]));
}
function B(e, t, n) {
	return Array.isArray(e) || J(t, "expected an array"), jo(e), as(e, t, () => {
		let r = [];
		for (let i = 0; i < e.length; i++) {
			let a = os(e, String(i), `${t}[${i}]`);
			a || J(`${t}[${i}]`, "sparse arrays are not allowed"), "value" in a || J(`${t}[${i}]`, "accessor array elements are not allowed"), r.push(n(a.value, `${t}[${i}]`));
		}
		return r;
	});
}
function V(e, t, n) {
	(typeof e != "object" || !e || Array.isArray(e)) && J(t, "expected a plain data object"), jo(e);
	let r;
	try {
		r = Object.getPrototypeOf(e);
	} catch {
		return J(t, "could not inspect object prototype");
	}
	return r !== Object.prototype && r !== null && J(t, "expected a plain data object"), as(e, t, () => n(e));
}
function as(e, t, n) {
	Do.has(e) && J(t, "cyclic metadata is not allowed"), Do.add(e);
	try {
		return n();
	} finally {
		Do.delete(e);
	}
}
function H(e, t, n) {
	let r = os(e, t, n);
	return r || J(n, "missing required own data property"), "value" in r || J(n, "accessor properties are not allowed"), r.value === void 0 && J(n, "undefined is not JSON-compatible"), r.value;
}
function U(e, t, n) {
	let r = os(e, t, n);
	return r ? ("value" in r || J(n, "accessor properties are not allowed"), r.value === void 0 && J(n, "optional undefined properties must be omitted"), {
		present: !0,
		value: r.value
	}) : { present: !1 };
}
function os(e, t, n) {
	try {
		return Object.getOwnPropertyDescriptor(e, t);
	} catch {
		return J(n, "could not read its own property descriptor");
	}
}
function W(e, t, n, r = !1) {
	let i = H(e, t, n);
	return r && typeof i == "string" ? i : G(i, n);
}
function ss(e, t) {
	return G(e, t);
}
function G(e, t) {
	return (typeof e != "string" || e.length === 0) && J(t, "expected a nonempty string"), e;
}
function cs(e, t) {
	return typeof e == "number" && Number.isFinite(e) || J(t, "expected a finite number or 'unresolved'"), e;
}
function K(e, t) {
	return (typeof e != "number" || !Number.isSafeInteger(e) || e < 0) && J(t, "expected a non-negative safe integer"), e;
}
function ls(e, t) {
	let n = K(e, t);
	return n === 0 && J(t, "expected a positive integer"), n;
}
function us(e, t) {
	let n = ls(e, t);
	return Number.isInteger(Math.log2(n)) || J(t, "expected a positive power of two"), n;
}
function ds(e, t) {
	return typeof e != "boolean" && J(t, "expected a boolean"), e;
}
function q(e, t, n) {
	return n.includes(e) || J(t, `expected one of ${n.map(String).join(", ")}`), e;
}
function J(e, t) {
	throw Kt(e, t);
}
// node_modules/vgpu/dist/shader-source-checksum.js
var fs = 14695981039346656037n, ps = 1099511628211n, ms = 18446744073709551615n;
function hs(e) {
	let t = fs;
	for (let n = 0; n < e.length; n++) {
		let r = e.charCodeAt(n);
		t = gs(t, r & 255), t = gs(t, r >>> 8);
	}
	return `fnv1a64-utf16le-v1:${t.toString(16).padStart(16, "0")}`;
}
function gs(e, t) {
	return (e ^ BigInt(t)) * ps & ms;
}
// node_modules/vgpu/dist/shader-source.js
var _s = /* @__PURE__ */ new WeakMap();
function vs(e) {
	if (typeof e == "string") throw Wt();
	if (typeof e != "object" || !e || Array.isArray(e)) throw Kt("shader", "expected a prepared ShaderSource object");
	let t = _s.get(e);
	if (t?.snapshot) return t.snapshot;
	let n = Ao(e), r = ys(e, "version");
	if (r === 1) throw Wt();
	if (typeof r == "number" && Number.isInteger(r) && r !== 2) throw Gt(r, bs(e, "producer"));
	if (r !== 2) throw Kt("version", "expected integer artifact version 2");
	let [i, a] = ko(e);
	if (!/^fnv1a64-utf16le-v1:[0-9a-f]{16}$/.test(i.sourceChecksum)) throw Kt("sourceChecksum", "expected fnv1a64-utf16le-v1 followed by 16 lowercase hexadecimal digits");
	if (t?.wgsl !== i.wgsl && _s.set(e, t = {
		wgsl: i.wgsl,
		checksum: hs(i.wgsl)
	}), i.sourceChecksum !== t.checksum) throw Kt("sourceChecksum", "checksum does not match wgsl");
	let o = xs({
		wgsl: i.wgsl,
		reflection: i.reflection,
		...i.functionExports === void 0 ? {} : { functionExports: i.functionExports }
	});
	return n && a && (t.snapshot = o), o;
}
function ys(e, t) {
	let n;
	try {
		n = Object.getOwnPropertyDescriptor(e, t);
	} catch {
		throw Kt(t, "could not read its own property descriptor");
	}
	if (!n) throw Kt(t, "missing required own data property");
	if (!("value" in n)) throw Kt(t, "accessor properties are not allowed");
	return n.value;
}
function bs(e, t) {
	let n;
	try {
		n = Object.getOwnPropertyDescriptor(e, t);
	} catch {
		return;
	}
	return n && "value" in n && typeof n.value == "string" && n.value.length > 0 ? n.value : void 0;
}
function xs(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return e;
	for (let t of Object.values(e)) xs(t);
	return Object.freeze(e);
}
// node_modules/vgpu/dist/draw.js
function Ss(e, t) {
	let n = vn(e, "draw"), r = To(n), i = vs(t.shader), { shader: a, ...o } = t;
	return new Es(n.device, i, o, r.binds, void 0, r.pipelines, r.shaderModules, r.pipelineLayouts, (e) => n.reportError(e), (e) => {
		n.trackDelivery(e);
	});
}
var Cs = 1, ws = /* @__PURE__ */ new WeakMap(), Ts = Symbol("no cleanup failure"), Es = class {
	label;
	#e = /* @__PURE__ */ new Map();
	constructor(e, t, n, r = Mn(), i, a = wa(e), o = Sa(e), s = Ca(e), c, l, u) {
		F(e, "Draw.constructor"), this.label = n.label ?? "draw";
		let d = Cs++, f = t.reflection, p = Ks(this.label, n.entry), m = u?.entry ?? ha(this.label, f.entryPoints, "vertex", p.vertex, "draw"), h = ha(this.label, f.entryPoints, "fragment", p.fragment, "draw"), g = qs(m, h), _ = [m, h].filter((e) => !!e), v = yi(f.bindings, _);
		Ds(e, this.label, f.bindings, _, v);
		let y = n.geometry, b = m ? Vn(m, "inputs", this.label) : [], x = y && hn in y ? y[hn](b, `${this.label}.geometry`) : y?.vertexBufferLayouts, S = new Map(xi(e, this.label, f, v)), C = s.get(S), w = o.get(t.wgsl, `${this.label}.shader`), ee = u ? o.get(u.source, `${this.label}.fullscreen.shader`) : w, T = Tc(), E = {
			label: this.label,
			recordedIn: T
		}, D = Ls(this.label, n), O = Us(this.label, n, D), k = Ys(e, this.label, n), te = ic(e, this.label, n), ne = cc(this.label, n), A = mc(this.label, n), re = _a(this.label, n.constants, f.overrides, "draw"), ie = this.label, j = Ai({
			device: e,
			label: this.label,
			reflection: f,
			bindGroupLayouts: S,
			cache: r,
			disposedError: (e) => qe(ie, e)
		}), { set: ae, ...oe } = n;
		ws.set(this, {
			id: d,
			device: e,
			opts: oe,
			vertexBufferLayouts: x,
			cache: r,
			defaultTarget: i,
			reflection: f,
			visibility: v,
			vertexEntry: m?.name ?? "vs_main",
			fragmentEntry: h?.name ?? "fs_main",
			entryKey: g,
			setCore: j,
			bindGroupLayouts: S,
			pipelineLayout: C,
			vertexShaderModule: ee,
			fragmentShaderModule: w,
			pipelineStore: a,
			pipelineLayouts: s,
			errorSink: c,
			trackSettled: l,
			resolvedPipelineKeys: /* @__PURE__ */ new Set(),
			pipelineKeys: !x || hn in y ? /* @__PURE__ */ new WeakMap() : void 0,
			pipelineKeyDerivations: 0,
			lifecycle: E,
			...D,
			...O,
			...k,
			...te,
			...ne,
			...A,
			...re
		}), ae && this.set(ae);
		for (let e of n.targets ?? []) this.compileSync(e);
	}
	get gpu() {
		let e = X(this, "gpu");
		for (let t of e.resolvedPipelineKeys) {
			let n = e.pipelineStore.getReady(t);
			if (n) return n;
		}
	}
	get targets() {
		return X(this, "targets").opts.targets;
	}
	dispose() {
		let e = Cc(this);
		if ("disposed" in e) return;
		ws.set(this, {
			disposed: !0,
			label: this.label
		});
		let t = Ts;
		try {
			e.lifecycle.recordedIn.markStale({
				kind: "draw-disposed",
				drawLabel: e.lifecycle.label
			});
		} catch (e) {
			t = e;
		}
		this.#e.clear();
		try {
			e.setCore.dispose();
		} catch (e) {
			t === Ts && (t = e);
		}
		if (t !== Ts) throw t;
	}
	assertUsable(e) {
		X(this, e);
	}
	get [fo]() {
		return X(this, "drawable"), this;
	}
	writesDepth() {
		return bc(this);
	}
	stencilWritingOps() {
		return xc(this);
	}
	set(e) {
		let t = X(this, "set");
		F(t.device, `${this.label}.set`);
		for (let n of t.setCore.set(e)) t.lifecycle.recordedIn.markStale({
			kind: "binding-identity",
			drawLabel: t.lifecycle.label,
			...n
		});
		return this;
	}
	group(e, t) {
		let n = X(this, "group");
		F(n.device, `${this.label}.group`);
		let r = this.#e.get(e) ?? this.layout(e), i = n.setCore.claimGroup(e, t, r);
		return n.lifecycle.recordedIn.markStale({
			kind: "group-claim",
			drawLabel: n.lifecycle.label,
			group: e,
			previousIdentity: i,
			newIdentity: `claimed-group:${e}`
		}), this;
	}
	layout(e, t = {}) {
		let n = X(this, "layout");
		return F(n.device, `${this.label}.layout`), t.dynamicOffsets ? this.#t(e) : n.setCore.layout(e);
	}
	#t(e) {
		let t = X(this);
		t.setCore.layout(e);
		let n = this.#e.get(e);
		if (n) return n;
		let r = Dc(this, e), i = Ci(t.device, `${this.label}.group${e}.dynamic.bgl`, r);
		return this.#e.set(e, i), t.bindGroupLayouts.set(e, i), t.setCore.refreshLayouts(), t.pipelineLayout = t.pipelineLayouts.get(t.bindGroupLayouts), i;
	}
	draw(e = {}) {
		F(X(this, "draw").device, `${this.label}.draw`);
		let t = aa(e) ? { target: e } : e, n = X(this, "draw"), r = t.target ?? n.defaultTarget;
		if (!r) throw yt(`${this.label}.draw`);
		kc(r, `${this.label}.draw`), n.setCore.preflight();
		let i = n.device.gpu.createCommandEncoder(), a = i.beginRenderPass(r.renderPassDescriptor()), o = [];
		try {
			this.encode(a, r, t, (e) => o.push(e));
		} catch (e) {
			L(o), Kn(n.device);
			try {
				a.end();
			} catch {}
			throw e;
		}
		$n(n.device, a, o, o[0]?.context);
		let s, c = o[0]?.context;
		c && Un(n.device, c);
		try {
			s = i.finish();
		} catch (e) {
			let t = c ? I(n.device) : void 0;
			L(o), t && L([t]);
			let r = t?.context ?? c;
			if (r) {
				wc(n, r.label, r.group, e);
				return;
			}
			throw e;
		}
		if (c) {
			let e = I(n.device);
			e && (o[0] = o[0] ? Jn(e, o[0]) : e);
		}
		let l = o[0]?.context;
		l && Un(n.device, l);
		try {
			n.device.gpu.queue.submit([s]);
		} catch (e) {
			let t = l ? I(n.device) : void 0;
			L(o), t && L([t]);
			let r = t?.context ?? l;
			if (r) {
				wc(n, r.label, r.group, e);
				return;
			}
			throw e;
		}
		if (l) {
			let e = I(n.device);
			e && (o[0] = o[0] ? Jn(e, o[0]) : e);
		}
		if (o.length) {
			let e = qn(n.device, o, { errorSink: n.errorSink });
			n.trackSettled?.(e);
		}
	}
	encode(e, t, n = {}, r, i) {
		let a = X(this, "encode");
		F(a.device, `${this.label}.encode`), a.setCore.preflight();
		let o = this.pipelineFor(t);
		if (o) {
			e.setPipeline(o), a.blendConstant && e.setBlendConstant(a.blendConstant), a.stencilRef !== void 0 && e.setStencilReference(a.stencilRef);
			for (let t of a.setCore.bindGroups(i)) this.#n(a, e, t, n, r);
			this.#c(a, e, n);
		}
	}
	#n(e, t, n, r, i) {
		let a = Ec(r.offsets, n.group, n.offsets);
		if (!n.claimValidation || !i) {
			t.setBindGroup(n.group, n.bindGroup, a);
			return;
		}
		Un(e.device, n.claimValidation);
		try {
			t.setBindGroup(n.group, n.bindGroup, a);
		} catch (t) {
			throw Gn(e.device), We(n.claimValidation.label, n.claimValidation.group, t);
		}
		let o = I(e.device);
		o && i(o);
	}
	compile(e) {
		return this.#r("compile", e, () => this);
	}
	#r(e, t, n) {
		let r = X(this, e);
		F(r.device, `${this.label}.${e}`);
		let { key: i, signature: a, signatureKey: o } = this.#a(r, t, e);
		return r.pipelineStore.getAsync(i, () => r.device.gpu.createRenderPipelineAsync(this.#u(r, a)), {
			where: `${this.label}.${e}`,
			signature: o,
			dependencies: Js(r)
		}).then((t) => {
			let r = X(this, e);
			return F(r.device, `${this.label}.${e}`), r.resolvedPipelineKeys.add(i), n(t);
		}, (t) => {
			throw X(this, e), t;
		});
	}
	compileSync(e) {
		return this.#i("compileSync", e, !0), this;
	}
	pipelineFor(e) {
		return this.#i("pipelineFor", e);
	}
	#i(e, t, n) {
		let r = X(this, e);
		F(r.device, `${this.label}.${e}`);
		let { key: i, create: a, ctx: o } = this.#a(r, t, e), s = r.pipelineStore.getSync(i, a, n ? {
			...o,
			where: `${this.label}.${e}`,
			retry: n
		} : o);
		return s && r.resolvedPipelineKeys.add(i), s;
	}
	pipelineForAsync(e) {
		return this.#r("pipelineForAsync", e, (e) => e);
	}
	#a(e, t, n) {
		let r = t ?? e.defaultTarget, i = e.opts.geometry, a = r && e.pipelineKeys?.get(r);
		if (a && a.pipelineLayout === e.pipelineLayout && a.topology === i?.topology && a.stripIndexFormat === Ms(i) && js(r, a.signature)) return a;
		e.pipelineKeyDerivations++;
		let o = this.#o(e, t, `${this.label}.${n}`), s = da(o), c = {
			signature: o,
			signatureKey: s,
			key: this.#s(e, o),
			pipelineLayout: e.pipelineLayout,
			topology: i?.topology,
			stripIndexFormat: Ms(i),
			create: () => e.device.gpu.createRenderPipeline(this.#u(e, o)),
			ctx: {
				where: `${this.label}.pipelineFor`,
				signature: s,
				dependencies: Js(e)
			}
		};
		return e.pipelineKeys?.set(r, c), c;
	}
	#o(e, t, n) {
		let r = t ?? e.defaultTarget;
		if (!r) throw yt(n);
		let i = ua(r);
		if (fa(i, n), e.colorStates && e.colorStates.length !== i.colors.length) throw Xe(this.label, `expected one entry per color attachment; colors has ${e.colorStates.length}, but the target signature has ${i.colors.length}.`, n);
		if (e.multisampleState?.alphaToCoverageEnabled && (i.sampleCount ?? 1) <= 1) throw nt(this.label, `alphaToCoverage requires a multisampled target, but the target signature has sampleCount ${i.sampleCount ?? 1}; create the target with msaa: true.`, n);
		if ((e.stencilState || e.stencilRef !== void 0) && !na(i.depth)) throw tt(this.label, `stencil requires a depth format with a stencil aspect, but the target signature has ${i.depth ? `"${i.depth}"` : "no depth"}; create the target with depth: "depth24plus-stencil8".`, n);
		return i;
	}
	#s(e, t) {
		let n = e.opts.geometry;
		return pa({
			vertexModule: e.vertexShaderModule,
			fragmentModule: e.fragmentShaderModule,
			pipelineLayout: e.pipelineLayout,
			vertexBufferLayouts: e.vertexBufferLayouts,
			signature: t,
			fragmentKey: e.fragmentKey,
			topology: n?.topology,
			stripIndexFormat: Ms(n),
			cullMode: e.cullMode,
			frontFace: e.frontFace,
			unclippedDepth: e.unclippedDepth,
			depthKey: e.depthKey,
			stencilKey: e.stencilKey,
			multisampleKey: e.multisampleKey,
			constantsKey: e.constantsKey,
			entryKey: e.entryKey
		});
	}
	#c(e, t, n) {
		let r = e.opts.geometry;
		if (_n(r)?.[gn](`${this.label}.geometry`), r?.vertexBuffers && r.vertexBuffers.forEach((e, n) => t.setVertexBuffer(n, e)), n.indirect !== void 0) return this.#l(t, r, n);
		let i = As(this.label, r, e.opts, n);
		if (!r?.indexBuffer) return t.draw(i.vertexCount, i.instanceCount, i.firstVertex, i.firstInstance);
		t.setIndexBuffer(r.indexBuffer, r.indexFormat ?? "uint32"), t.drawIndexed(i.indexCount, i.instanceCount, i.firstIndex, i.baseVertex, i.firstInstance);
	}
	#l(e, t, n) {
		let r = `${this.label}.draw`, i = Os.find((e) => n[e] !== void 0);
		if (i !== void 0) throw at(this.label, `indirect cannot be combined with ${i} in the same call; the GPU reads the draw arguments from the buffer, so the CPU-side value would be ignored.`, r);
		let a = !!t?.indexBuffer, { buffer: o, offset: s } = co(this.label, r, n.indirect, a ? "drawIndexedIndirect" : "drawIndirect");
		if (!a) return e.drawIndirect(o, s);
		e.setIndexBuffer(t.indexBuffer, t.indexFormat ?? "uint32"), e.drawIndexedIndirect(o, s);
	}
	#u(e, t) {
		return {
			label: `${this.label}.pipeline`,
			layout: e.pipelineLayout,
			vertex: {
				module: e.vertexShaderModule,
				entryPoint: e.vertexEntry,
				buffers: [...e.vertexBufferLayouts ?? []],
				...e.vertexShaderModule === e.fragmentShaderModule && e.constants ? { constants: e.constants } : {}
			},
			fragment: {
				module: e.fragmentShaderModule,
				entryPoint: e.fragmentEntry,
				targets: ks(t, e),
				...e.constants ? { constants: e.constants } : {}
			},
			primitive: Ns(e.opts.geometry, e.cullMode, e.frontFace, e.unclippedDepth),
			depthStencil: rc(t, e),
			multisample: pc(t, e)
		};
	}
};
function Ds(e, t, n, r, i) {
	let a = e.limits;
	for (let [e, o, s] of [[
		"vertex",
		1,
		"maxStorageBuffersInVertexStage"
	], [
		"fragment",
		2,
		"maxStorageBuffersInFragmentStage"
	]]) {
		let c = r.find((t) => t.stage === e);
		if (!c) continue;
		let l = n.filter((e) => e.bindingLayout?.kind === "buffer" && e.bindingLayout.buffer.type !== "uniform" && i(e) & o), u = a[s] ?? a.maxStorageBuffersPerShaderStage;
		if (u !== void 0 && l.length > u) throw Re(t, e, c.name, l.length, u, l);
	}
}
var Os = [
	"vertices",
	"indices",
	"instances",
	"firstVertex",
	"firstIndex",
	"baseVertex",
	"firstInstance"
];
function ks(e, t) {
	return e.colors.map((e, n) => {
		let r = t.colorStates?.[n], i = r?.blendState ?? t.blendState, a = r?.writeMask ?? t.writeMask, o = { format: e };
		return i && (o.blend = i), a !== void 0 && (o.writeMask = a), o;
	});
}
function As(e, t, n, r) {
	Is(e, "DrawOptions.instances", n.instances), Is(e, "DrawOptions.vertices", n.vertices), Is(e, "DrawOptions.firstInstance", n.firstInstance), Is(e, "DrawCallOptions.instances", r.instances), Fs(e, "DrawCallOptions.vertices", r.vertices), Fs(e, "DrawCallOptions.indices", r.indices), Fs(e, "DrawCallOptions.firstVertex", r.firstVertex), Fs(e, "DrawCallOptions.firstIndex", r.firstIndex), Fs(e, "DrawCallOptions.baseVertex", r.baseVertex), Is(e, "DrawCallOptions.firstInstance", r.firstInstance), Is(e, "GeometryLike.vertexCount", t?.vertexCount), Is(e, "GeometryLike.indexCount", t?.indexCount), Is(e, "GeometryLike.instanceCount", t?.instanceCount), Fs(e, "GeometryLike.firstVertex", t?.firstVertex), Fs(e, "GeometryLike.firstIndex", t?.firstIndex), Fs(e, "GeometryLike.baseVertex", t?.baseVertex);
	let i = !!t?.indexBuffer, a = t?.geometry ?? (t && hn in t ? t : void 0), o = r.firstVertex ?? t?.firstVertex ?? 0, s = r.vertices ?? t?.vertexCount ?? n.vertices ?? 3, c = r.firstIndex ?? t?.firstIndex ?? 0, l = r.indices ?? t?.indexCount ?? 0, u = r.baseVertex ?? t?.baseVertex ?? 0;
	if (i) Ps(e, "index", c, l, a?.indexCount);
	else if (r.indices !== void 0 || r.firstIndex !== void 0 || r.baseVertex !== void 0) throw xt(`${e}.draw`, "Index range needs an indexed geometry.");
	return i || Ps(e, "vertex", o, s, a?.vertexCount), {
		instanceCount: r.instances ?? n.instances ?? t?.instanceCount ?? 1,
		firstInstance: r.firstInstance ?? n.firstInstance ?? 0,
		vertexCount: s,
		firstVertex: o,
		indexCount: l,
		firstIndex: c,
		baseVertex: u
	};
}
function js(e, t) {
	let n = mn(e), r = n ?? e, i = !n && aa(e), a = r.colors;
	if (!Array.isArray(a) || a.length !== t.colors.length) return !1;
	for (let e = 0; e < a.length; e++) if ((i ? a[e]?.format : a[e]) !== t.colors[e]) return !1;
	return (i ? r.depth?.format : r.depth) === t.depth && (i ? r.sampleCount : r.sampleCount ?? 1) === t.sampleCount;
}
function Ms(e) {
	let t = e?.topology ?? "triangle-list";
	return e?.stripIndexFormat ?? (t.endsWith("strip") ? e?.indexFormat : void 0);
}
function Ns(e, t, n, r) {
	let i = e?.topology ?? "triangle-list", a = Ms(e), o = a ? {
		topology: i,
		stripIndexFormat: a
	} : { topology: i };
	return t !== void 0 && (o.cullMode = t), n !== void 0 && (o.frontFace = n), r && (o.unclippedDepth = !0), o;
}
function Ps(e, t, n, r, i) {
	if (!(i === void 0 || n + r <= i)) throw xt(`${e}.draw`, `${t} range [${n}, ${n + r}) exceeds parent geometry ${t} count ${i}.`);
}
function Fs(e, t, n) {
	if (!(n === void 0 || Number.isInteger(n) && n >= 0)) throw xt(`${e}.draw`, `${t} must be an integer >= 0; received ${String(n)}.`);
}
function Is(e, t, n) {
	if (n !== void 0 && !(Number.isInteger(n) && n >= 0)) throw new M({
		code: "VGPU-R1-DRAW-COUNT",
		message: `${t} of '${e}' must be an integer >= 0; received ${String(n)}. Use 0 only when you want to issue a valid draw with no vertices/instances.`,
		where: `${e}.draw`
	});
}
function Ls(e, t) {
	let n = t.blend === void 0 ? void 0 : zs(e, t.blend), r = t.writeMask === void 0 ? void 0 : gc(e, t.writeMask), i = t.colors === void 0 ? void 0 : Rs(e, t.colors);
	return {
		blendState: n,
		writeMask: r,
		colorStates: i,
		fragmentKey: i ? `${_c(n, r)}@${i.map(yc).join("@")}` : n || r !== void 0 ? _c(n, r) : void 0
	};
}
function Rs(e, t) {
	if (!Array.isArray(t)) throw Xe(e, `colors must be an array; received ${Y(t)}.`);
	return t.map((t, n) => {
		if (t == null) return null;
		if (typeof t != "object" || Array.isArray(t)) throw Xe(e, `colors[${n}] must be null or { blend?, writeMask? }; received ${Y(t)}.`);
		let r = t.blend === void 0 ? void 0 : zs(`${e}.colors[${n}]`, t.blend), i = t.writeMask === void 0 ? void 0 : gc(`${e}.colors[${n}]`, t.writeMask);
		return !r && i === void 0 ? null : {
			blendState: r,
			writeMask: i
		};
	});
}
function zs(e, t) {
	if (t === "alpha") return Vs({
		src: "src-alpha",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (t === "premultiplied") return Vs({
		src: "one",
		dst: "one-minus-src-alpha"
	}, {
		src: "one",
		dst: "one-minus-src-alpha"
	});
	if (t === "additive") return Vs({
		src: "one",
		dst: "one"
	}, {
		src: "one",
		dst: "one"
	});
	if (typeof t != "object" || !t || !Bs(t.color)) throw Ge(e, t);
	let n = t.color, r = t.alpha;
	if (r !== void 0 && !Bs(r)) throw Ge(e, t);
	return Vs(n, r ?? n);
}
function Bs(e) {
	return typeof e == "object" && !!e && typeof e.src == "string" && typeof e.dst == "string";
}
function Vs(e, t) {
	return {
		color: Hs(e),
		alpha: Hs(t)
	};
}
function Hs(e) {
	return {
		srcFactor: e.src,
		dstFactor: e.dst,
		operation: e.op ?? "add"
	};
}
function Us(e, t, n) {
	if (t.blendConstant === void 0) return {};
	let r = t.blendConstant;
	if (!Array.isArray(r) || r.length !== 4 || r.some((e) => typeof e != "number" || !Number.isFinite(e))) throw Ke(e, `received ${Y(r)}; expected [r, g, b, a] finite numbers.`);
	if (!Ws(n).some((e) => e && Gs(e))) throw Ke(e, "no color target's effective blend uses a \"constant\"/\"one-minus-constant\" factor (colors[i].blend replaces the top-level blend for that target), so blendConstant would have no effect.");
	return { blendConstant: {
		r: r[0],
		g: r[1],
		b: r[2],
		a: r[3]
	} };
}
function Ws(e) {
	return e.colorStates ? e.colorStates.map((t) => t?.blendState ?? e.blendState) : [e.blendState];
}
function Gs(e) {
	return [
		e.color.srcFactor,
		e.color.dstFactor,
		e.alpha.srcFactor,
		e.alpha.dstFactor
	].some((e) => e === "constant" || e === "one-minus-constant");
}
function Ks(e, t) {
	if (t === void 0) return {};
	if (typeof t != "object" || !t || Array.isArray(t)) throw it(e, `received ${Y(t)}; expected { vertex?, fragment? } entry point names.`);
	return t;
}
function qs(e, t) {
	return `en~${e?.name ?? ""}~${t?.name ?? ""}`;
}
function Js(e) {
	return e.vertexShaderModule === e.fragmentShaderModule ? [e.vertexShaderModule, e.pipelineLayout] : [
		e.vertexShaderModule,
		e.fragmentShaderModule,
		e.pipelineLayout
	];
}
function Ys(e, t, n) {
	return {
		cullMode: n.cull === void 0 ? void 0 : Zs(t, n.cull),
		frontFace: n.frontFace === void 0 ? void 0 : Qs(t, n.frontFace),
		unclippedDepth: n.unclippedDepth === void 0 ? void 0 : Xs(e, t, n.unclippedDepth)
	};
}
function Xs(e, t, n) {
	if (typeof n != "boolean") throw $e(t, `received ${Y(n)}; expected a boolean.`);
	if (n) {
		if (!e.features.has("depth-clip-control")) throw $e(t, "the device lacks the \"depth-clip-control\" feature; request it at init: init({ requiredFeatures: [\"depth-clip-control\"] }) on an adapter that supports it.");
		return !0;
	}
}
function Zs(e, t) {
	if (t === "none" || t === "front" || t === "back") return t;
	throw Ze(e, t);
}
function Qs(e, t) {
	if (t === "ccw" || t === "cw") return t;
	throw Qe(e, t);
}
var $s = {
	depthWriteEnabled: !0,
	depthCompare: "less-equal"
}, ec = [
	"never",
	"less",
	"equal",
	"less-equal",
	"greater",
	"not-equal",
	"greater-equal",
	"always"
], tc = -2147483648, nc = 2147483647;
function rc(e, t) {
	if (e.depth) return {
		format: e.depth,
		...t.depthState ?? $s,
		...t.stencilState ?? {}
	};
}
function ic(e, t, n) {
	if (n.depth === void 0) return {};
	let r = ac(e, t, n.depth, n.geometry?.topology ?? "triangle-list");
	return {
		depthState: r,
		depthKey: oc(r)
	};
}
function ac(e, t, n, r) {
	if (n === !1) return {
		depthWriteEnabled: !1,
		depthCompare: "always"
	};
	if (typeof n != "object" || !n) throw et(t, `received ${Y(n)}.`);
	if (n.write !== void 0 && typeof n.write != "boolean") throw et(t, `write must be a boolean; received ${Y(n.write)}.`);
	if (n.compare !== void 0 && !ec.includes(n.compare)) throw et(t, `compare must be a GPUCompareFunction; received ${Y(n.compare)}.`);
	if (n.bias !== void 0 && !Number.isInteger(n.bias)) throw et(t, `bias must be an integer (WebGPU depthBias is i32); received ${Y(n.bias)}.`);
	if (n.bias !== void 0 && (n.bias < tc || n.bias > nc)) throw et(t, `bias must fit in the i32 range [${tc}, ${nc}] (WebGPU depthBias is i32); received ${Y(n.bias)}.`);
	if (n.biasSlopeScale !== void 0 && !Number.isFinite(n.biasSlopeScale)) throw et(t, `biasSlopeScale must be a finite number; received ${Y(n.biasSlopeScale)}.`);
	if (n.biasClamp !== void 0 && !Number.isFinite(n.biasClamp)) throw et(t, `biasClamp must be a finite number; received ${Y(n.biasClamp)}.`);
	let i = n.bias ?? 0, a = n.biasSlopeScale ?? 0, o = n.biasClamp ?? 0;
	if ((i !== 0 || a !== 0 || o !== 0) && !r.startsWith("triangle")) throw et(t, `bias, biasSlopeScale, and biasClamp must be 0 for "${r}" topology.`);
	if (o !== 0 && e.isCompatibilityMode) throw et(t, `biasClamp must be 0 on a compatibility-mode device; received ${Y(n.biasClamp)}.`);
	return {
		depthWriteEnabled: n.write ?? !0,
		depthCompare: n.compare ?? "less-equal",
		...i === 0 ? {} : { depthBias: i },
		...a === 0 ? {} : { depthBiasSlopeScale: a },
		...o === 0 ? {} : { depthBiasClamp: o }
	};
}
function oc(e) {
	return `${+!!e.depthWriteEnabled}~${e.depthCompare}~${e.depthBias ?? 0}~${e.depthBiasSlopeScale ?? 0}~${e.depthBiasClamp ?? 0}`;
}
var sc = [
	"keep",
	"zero",
	"replace",
	"invert",
	"increment-clamp",
	"decrement-clamp",
	"increment-wrap",
	"decrement-wrap"
];
function cc(e, t) {
	if (t.stencil === void 0) return {};
	let n = t.stencil;
	if (typeof n != "object" || !n || Array.isArray(n)) throw tt(e, `received ${Y(n)}; expected { front?, back?, readMask?, writeMask?, ref? }.`);
	let r = n.front === void 0 ? void 0 : lc(e, "front", n.front), i = n.back === void 0 ? void 0 : lc(e, "back", n.back);
	uc(e, "readMask", n.readMask), uc(e, "writeMask", n.writeMask), uc(e, "ref", n.ref);
	let a = {
		...r ? { stencilFront: r } : {},
		...i ?? r ? { stencilBack: i ?? { ...r } } : {},
		...n.readMask === void 0 ? {} : { stencilReadMask: n.readMask },
		...n.writeMask === void 0 ? {} : { stencilWriteMask: n.writeMask }
	}, o = a.stencilFront !== void 0 || a.stencilBack !== void 0 || a.stencilReadMask !== void 0 || a.stencilWriteMask !== void 0;
	return !o && n.ref === void 0 ? {} : {
		...o ? {
			stencilState: a,
			stencilKey: dc(a)
		} : {},
		...n.ref === void 0 ? {} : { stencilRef: n.ref }
	};
}
function lc(e, t, n) {
	if (typeof n != "object" || !n || Array.isArray(n)) throw tt(e, `${t} must be a { compare?, fail?, depthFail?, pass? } object; received ${Y(n)}.`);
	if (n.compare !== void 0 && !ec.includes(n.compare)) throw tt(e, `${t}.compare must be a GPUCompareFunction; received ${Y(n.compare)}.`);
	for (let [r, i] of [
		["fail", n.fail],
		["depthFail", n.depthFail],
		["pass", n.pass]
	]) if (i !== void 0 && !sc.includes(i)) throw tt(e, `${t}.${r} must be a GPUStencilOperation; received ${Y(i)}.`);
	return {
		compare: n.compare ?? "always",
		failOp: n.fail ?? "keep",
		depthFailOp: n.depthFail ?? "keep",
		passOp: n.pass ?? "keep"
	};
}
function uc(e, t, n) {
	if (n !== void 0 && (typeof n != "number" || !Number.isInteger(n) || n < 0 || n > 4294967295)) throw tt(e, `${t} must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue is u32); received ${Y(n)}.`);
}
function dc(e) {
	return `st~${fc(e.stencilFront)}~${fc(e.stencilBack)}~${e.stencilReadMask ?? 4294967295}~${e.stencilWriteMask ?? 4294967295}`;
}
function fc(e) {
	return e ? `${e.compare},${e.failOp},${e.depthFailOp},${e.passOp}` : "default";
}
function pc(e, t) {
	return {
		count: e.sampleCount ?? 1,
		...t.multisampleState ?? {}
	};
}
function mc(e, t) {
	if (t.multisample === void 0) return {};
	let n = t.multisample;
	if (typeof n != "object" || !n || Array.isArray(n)) throw nt(e, `received ${Y(n)}; expected { alphaToCoverage?, mask? }.`);
	if (n.alphaToCoverage !== void 0 && typeof n.alphaToCoverage != "boolean") throw nt(e, `alphaToCoverage must be a boolean; received ${Y(n.alphaToCoverage)}.`);
	if (n.mask !== void 0 && (typeof n.mask != "number" || !Number.isInteger(n.mask) || n.mask < 0 || n.mask > 4294967295)) throw nt(e, `mask must be an integer in [0, 0xFFFFFFFF] (WebGPU GPUSampleMask is u32); received ${Y(n.mask)}.`);
	let r = {
		...n.alphaToCoverage === void 0 ? {} : { alphaToCoverageEnabled: n.alphaToCoverage },
		...n.mask === void 0 ? {} : { mask: n.mask }
	};
	return r.alphaToCoverageEnabled === void 0 && r.mask === void 0 ? {} : {
		multisampleState: r,
		multisampleKey: hc(r)
	};
}
function hc(e) {
	return `ms~${+!!e.alphaToCoverageEnabled}~${e.mask ?? 4294967295}`;
}
function gc(e, t) {
	if (!Array.isArray(t)) throw Ye(e, Y(t));
	let n = 0;
	for (let r of t) if (r === "r") n |= 1;
	else if (r === "g") n |= 2;
	else if (r === "b") n |= 4;
	else if (r === "a") n |= 8;
	else throw Ye(e, Y(r));
	return n;
}
function _c(e, t) {
	return `${vc(e)};${t ?? 15}`;
}
function vc(e) {
	if (!e) return "none;none";
	let t = e.color, n = e.alpha;
	return `${t.srcFactor},${t.dstFactor},${t.operation};${n.srcFactor},${n.dstFactor},${n.operation}`;
}
function yc(e) {
	return e ? `${e.blendState ? vc(e.blendState) : "inherit"};${e.writeMask ?? "inherit"}` : "inherit";
}
function Y(e) {
	if (typeof e == "string") return `"${e}"`;
	try {
		return JSON.stringify(e) ?? String(e);
	} catch {
		return String(e);
	}
}
function bc(e) {
	return (X(e, "writesDepth").depthState ?? $s).depthWriteEnabled;
}
function xc(e) {
	let t = X(e, "stencilWritingOps"), n = t.stencilState;
	if (!n || n.stencilWriteMask === 0) return [];
	let r = t.cullMode ?? "none", i = [], a = (e, t) => {
		if (t) for (let [n, r] of [
			["fail", t.failOp],
			["depthFail", t.depthFailOp],
			["pass", t.passOp]
		]) r !== void 0 && r !== "keep" && i.push(`${e}.${n}: "${r}"`);
	};
	return r !== "front" && a("front", n.stencilFront), r !== "back" && a("back", n.stencilBack), i;
}
function Sc(e, t, n, r = {}, i, a) {
	e.encode(t, n, r, i, a);
}
function Cc(e) {
	let t = ws.get(e);
	if (!t) throw TypeError("Invalid Draw instance");
	return t;
}
function X(e, t = "access") {
	let n = Cc(e);
	if ("disposed" in n) throw qe(n.label, t);
	return n;
}
function wc(e, t, n, r) {
	let i = (async () => {
		await Zt(e.device), F(e.device, `${t}.validation`);
		let i = We(t, n, r);
		e.errorSink ? await e.errorSink(i) : console.error(i);
	})();
	return e.trackSettled?.(i), i;
}
function Tc() {
	let e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new WeakMap(), n;
	function r(t = 16) {
		for (let r = 0; r < t; r += 1) {
			n ??= e.values();
			let t = n.next();
			if (t.done && (n = e.values(), t = n.next(), t.done)) return;
			t.value.deref() || e.delete(t.value);
		}
	}
	function i() {
		let t = [];
		for (let n of e) {
			let r = n.deref();
			r ? t.push(r) : e.delete(n);
		}
		return n = void 0, t;
	}
	return {
		add(n) {
			if (r(), t.has(n)) return;
			let i = new WeakRef(n);
			t.set(n, i), e.add(i);
		},
		delete(n) {
			let r = t.get(n);
			r && e.delete(r), t.delete(n);
		},
		list: i,
		markStale(e) {
			let t = Ts;
			for (let n of i()) try {
				n.markStale(e);
			} catch (e) {
				t === Ts && (t = e);
			}
			if (t !== Ts) throw t;
		}
	};
}
function Ec(e, t, n) {
	return e ? Array.isArray(e) ? e : e[t] ?? n : n;
}
function Dc(e, t) {
	let n = X(e);
	return bi(n.reflection.bindings, t, n.visibility).map(Oc);
}
function Oc(e) {
	return e.buffer ? {
		...e,
		buffer: {
			...e.buffer,
			hasDynamicOffset: !0
		}
	} : e;
}
function kc(e, t) {
	if (Ka(e) && !Ua()) throw Ot(t);
}
// node_modules/vgpu/dist/fullscreen-stage.js
var Ac = "\nstruct VgpuFullscreenVertexOut {\n  @builtin(position) position: vec4f,\n  @location(0) uv: vec2f,\n};\n@vertex fn vgpu_fullscreen_vs(@builtin(vertex_index) vi: u32) -> VgpuFullscreenVertexOut {\n  var pos = array<vec2f, 3>(vec2f(-1.0, -1.0), vec2f(3.0, -1.0), vec2f(-1.0, 3.0));\n  var uv = array<vec2f, 3>(vec2f(0.0, 1.0), vec2f(2.0, 1.0), vec2f(0.0, -1.0));\n  var out: VgpuFullscreenVertexOut;\n  out.position = vec4f(pos[vi], 0.0, 1.0);\n  out.uv = uv[vi];\n  return out;\n}\n", jc = Mc({
	name: "vgpu_fullscreen_vs",
	mangledName: "vgpu_fullscreen_vs",
	stage: "vertex",
	bindings: [],
	samplingPairs: [],
	inputs: []
});
function Mc(e) {
	if (typeof e != "object" || !e || Object.isFrozen(e)) return e;
	for (let t of Object.values(e)) Mc(t);
	return Object.freeze(e);
}
// node_modules/vgpu/dist/effect.js
function Nc(e, t, n = {}) {
	if ("geometry" in n) throw P("effect", "effect() never accepts vertex buffers; use draw(gpu, { shader, geometry: geometry(gpu, descriptor) }).");
	let r = vn(e, "effect"), i = To(r);
	return new Fc(r.device, vs(t), n, i.binds, void 0, i.pipelines, i.shaderModules, i.pipelineLayouts, (e) => r.reportError(e), (e) => {
		r.trackDelivery(e);
	});
}
var Pc = /* @__PURE__ */ new WeakMap(), Fc = class {
	get gpu() {
		return Ic(this).gpu;
	}
	dispose() {
		Ic(this).dispose();
	}
	constructor(e, t, n = {}, r, i, a, o, s, c, l) {
		let u = n.entry;
		if (u && typeof u == "object" && "vertex" in u) throw it(n.label ?? "effect", "effect does not support vertex entry overrides.", "effect");
		let d = t.reflection.entryPoints.some((e) => e.stage === "vertex") ? void 0 : {
			source: Ac,
			entry: jc
		}, f = new Es(e, t, {
			entry: u,
			set: n.set,
			label: n.label ?? "effect",
			blend: n.blend,
			writeMask: n.writeMask
		}, r, i, a, o, s, c, l, d);
		Pc.set(this, f);
	}
	set(e) {
		return Ic(this).set(e), this;
	}
	draw(e = {}) {
		Ic(this).draw(e);
	}
	compile(e) {
		return Ic(this).compile(e).then(() => this);
	}
	compileSync(e) {
		return Ic(this).compileSync(e), this;
	}
	encode(e, t, n = {}, r) {
		Sc(Ic(this), e, t, n, r);
	}
	get [fo]() {
		return Ic(this)[fo];
	}
};
function Ic(e) {
	let t = Pc.get(e);
	if (!t) throw TypeError("Invalid Effect instance");
	return t;
}
// node_modules/vgpu/dist/clock.js
var Lc = $t("clock");
function Rc(e) {
	return zc(vn(e, "clock"));
}
function zc(e) {
	return e.service(Lc, (e) => {
		let t = Pa(e), n = (t) => {
			if (e.disposed) throw yn(t);
			F(e.device, t);
		};
		return {
			get time() {
				return n("clock.time"), t.time;
			},
			get deltaTime() {
				return n("clock.deltaTime"), t.deltaTime;
			},
			get frameCount() {
				return n("clock.frameCount"), t.frameCount;
			},
			advance(e) {
				if (n("clock.advance"), typeof e != "number" || !Number.isFinite(e) || e < 0) throw Lt(e);
				t.advanceBy(e);
			}
		};
	});
}
// node_modules/vgpu/dist/compute.js
function Bc(e, t, n = {}) {
	let r = vn(e, "compute"), i = To(r);
	return new Uc(r.device, vs(t), n, i.binds, i.computePipelines, i.shaderModules, i.pipelineLayouts, (e) => r.reportError(e), (e) => {
		r.trackDelivery(e);
	});
}
var Vc = 1, Hc = /* @__PURE__ */ new WeakMap(), Uc = class {
	id = Vc++;
	label;
	constructor(e, t, n = {}, r = Mn(), i = wa(e), a = Sa(e), o = Ca(e), s = (e) => console.error(e), c) {
		F(e, "Compute.constructor"), this.label = n.label ?? "compute";
		let l = this.label, u = t.reflection, d = Yc(u, l, n.entry), f = d.name, { constants: p, constantsKey: m } = _a(l, n.constants, u.overrides, "compute"), h = xi(e, l, u, yi(u.bindings, [d])), g = o.get(h), _ = a.get(t.wgsl, `${l}.shader`), v = {
			label: `${l}.pipeline`,
			layout: g,
			compute: {
				module: _,
				entryPoint: f,
				...p ? { constants: { ...p } } : {}
			}
		}, y = ma(_, g, f, m), b = Ai({
			device: e,
			label: l,
			reflection: u,
			bindGroupLayouts: h,
			cache: r,
			disposedError: (e) => Je(l, e)
		}), x = new Set(Vn(d, "bindings", l).map((e) => `${e.group}:${e.binding}`)), S = u.bindings.filter((e) => e.kind === "buffer" && e.addressSpace === "storage" && x.has(`${e.group}:${e.binding}`));
		Hc.set(this, {
			device: e,
			reflection: u,
			entryPoint: f,
			setCore: b,
			bindGroupLayouts: h,
			pipelineLayout: g,
			shaderModule: _,
			descriptor: v,
			key: y,
			entry: d,
			storageBindings: S,
			pipelines: i,
			errorSink: s,
			trackSettled: c
		}), n.set && this.set(n.set);
	}
	get device() {
		return Z(this, "device").device;
	}
	get reflection() {
		return Z(this, "reflection").reflection;
	}
	get entryPoint() {
		return Z(this, "entryPoint").entryPoint;
	}
	get setCore() {
		return Z(this, "setCore").setCore;
	}
	get bindGroupLayouts() {
		return Z(this, "bindGroupLayouts").bindGroupLayouts;
	}
	get pipelineLayout() {
		return Z(this, "pipelineLayout").pipelineLayout;
	}
	get shaderModule() {
		return Z(this, "shaderModule").shaderModule;
	}
	dispose() {
		let e = Wc(this);
		"disposed" in e || (Hc.set(this, {
			disposed: !0,
			label: this.label
		}), e.setCore.dispose());
	}
	set(e) {
		let t = Z(this, "set");
		return F(t.device, `${this.label}.set`), t.setCore.set(e), this;
	}
	get [vo]() {
		return Z(this, "frame"), this;
	}
	get pipeline() {
		let e = Z(this, "pipeline");
		return e.pipelines.getReady(e.key);
	}
	compile() {
		let e = Z(this, "compile");
		F(e.device, `${this.label}.compile`);
		let t = Gc(this.label, e), { descriptor: n, device: r, key: i, pipelines: a } = e;
		return a.getAsync(i, () => (Kc(t), r.gpu.createComputePipelineAsync(n)), this.#e(e, "compile")).then(() => (F(Z(this, "compile").device, `${this.label}.compile`), this), (e) => {
			throw Z(this, "compile"), e;
		});
	}
	compileSync() {
		let e = Z(this, "compileSync");
		return F(e.device, `${this.label}.compileSync`), qc(this.label, e), e.pipelines.getSync(e.key, () => e.device.gpu.createComputePipeline(e.descriptor), {
			...this.#e(e, "compileSync"),
			retry: !0
		}), this;
	}
	dispatch(e, t, n) {
		let r = Z(this, "dispatch");
		F(r.device, `${this.label}.dispatch`), r.setCore.preflight(), this.#n(r);
		let i = [], a = r.device.gpu.createCommandEncoder({ label: `${this.label}.encoder` }), o = hi(r.device, i, `${this.label}.begin`, () => a.beginComputePass({ label: `${this.label}.pass` }));
		try {
			this.encode(o, e, t, n, i);
		} catch (e) {
			try {
				hi(r.device, [], `${this.label}.end`, () => o.end());
			} catch {}
			throw e;
		}
		hi(r.device, i, `${this.label}.end`, () => o.end());
		let s = hi(r.device, i, `${this.label}.finish`, () => a.finish());
		hi(r.device, i, `${this.label}.submit`, () => r.device.gpu.queue.submit([s]));
		let { device: c, errorSink: l, trackSettled: u } = r, d = Promise.all([Zt(c), _i(i, l)]).then(() => void 0, (e) => l(gi(`${this.label}.completion`, e)));
		u?.(d), d.catch(() => void 0);
	}
	encode(e, t, n, r, i, a) {
		let o = Z(this, "encode");
		F(o.device, `${this.label}.dispatch`), o.setCore.preflight();
		let s = typeof t == "object" && t ? this.#t(o, t, n, r) : void 0;
		if (!s) for (let [e, i] of [
			["x", t],
			["y", n ?? 1],
			["z", r ?? 1]
		]) {
			let t = o.device.limits.maxComputeWorkgroupsPerDimension;
			if (typeof i != "number" || !Number.isInteger(i) || i < 0 || i > t) throw new M({
				code: "VGPU-COMPUTE-DISPATCH-INVALID",
				message: `Dispatch ${e} must be an integer in [0, ${t}]; received ${String(i)}.`,
				where: `${this.label}.dispatch`,
				detail: {
					label: this.label,
					entry: this.entryPoint,
					axis: e,
					limit: t
				},
				fix: "Pass workgroup counts within the granted device limit."
			});
		}
		this.#n(o), qc(this.label, o);
		let c = o.pipelines.getSync(o.key, () => o.device.gpu.createComputePipeline(o.descriptor), this.#e(o, "dispatch")), l = o.pipelines.failure(o.key);
		hi(o.device, i, `${this.label}.dispatch`, () => {
			let i = o.setCore.bindGroups(a);
			e.setPipeline(c);
			for (let t of i) e.setBindGroup(t.group, t.bindGroup, t.offsets);
			s ? e.dispatchWorkgroupsIndirect(s.buffer, s.offset) : e.dispatchWorkgroups(t, n ?? 1, r ?? 1);
		}, () => l);
	}
	#e(e, t) {
		return {
			where: `${this.label}.${t}`,
			dependencies: [e.shaderModule, e.pipelineLayout]
		};
	}
	#t(e, t, n, r) {
		let i = `${this.label}.dispatch`;
		if (n !== void 0 || r !== void 0) throw at(this.label, "indirect cannot be combined with explicit workgroup counts in the same call; the GPU reads the counts from the buffer, so the CPU-side values would be ignored.", i);
		return co(this.label, i, t.indirect, "dispatchWorkgroupsIndirect", e.device);
	}
	#n(e) {
		if (!e.storageBindings.length) return;
		let t = /* @__PURE__ */ new Map();
		for (let n of e.storageBindings) {
			let r = e.setCore.bindingState(n.name);
			if (!r) continue;
			let i = r.underlyingBuffer;
			i && (t.has(i) || t.set(i, []), t.get(i).push({ writable: n.access !== "read" }));
		}
		for (let e of t.values()) if (!(e.length < 2) && e.some((e) => e.writable)) throw qt(`${this.label}.dispatch`);
	}
};
function Wc(e) {
	let t = Hc.get(e);
	if (!t) throw TypeError("Invalid Compute instance");
	return t;
}
function Z(e, t) {
	let n = Wc(e);
	if ("disposed" in n) throw Je(n.label, t);
	return n;
}
function Gc(e, t) {
	let n = t.device.limits;
	return {
		label: e,
		entryPoint: t.entryPoint,
		size: t.entry.workgroupSize ? [...t.entry.workgroupSize] : void 0,
		limits: {
			maxComputeWorkgroupSizeX: n.maxComputeWorkgroupSizeX,
			maxComputeWorkgroupSizeY: n.maxComputeWorkgroupSizeY,
			maxComputeWorkgroupSizeZ: n.maxComputeWorkgroupSizeZ,
			maxComputeInvocationsPerWorkgroup: n.maxComputeInvocationsPerWorkgroup
		}
	};
}
function Kc(e) {
	Jc(e.label, e.entryPoint, e.size, e.limits);
}
function qc(e, t) {
	Jc(e, t.entryPoint, t.entry.workgroupSize, t.device.limits);
}
function Jc(e, t, n, r) {
	if (!n || !n.every(Number.isFinite)) return;
	let i = [
		[
			"maxComputeWorkgroupSizeX",
			n[0],
			r.maxComputeWorkgroupSizeX
		],
		[
			"maxComputeWorkgroupSizeY",
			n[1],
			r.maxComputeWorkgroupSizeY
		],
		[
			"maxComputeWorkgroupSizeZ",
			n[2],
			r.maxComputeWorkgroupSizeZ
		],
		[
			"maxComputeInvocationsPerWorkgroup",
			n[0] * n[1] * n[2],
			r.maxComputeInvocationsPerWorkgroup
		]
	];
	for (let [r, a, o] of i) if (!Number.isInteger(a) || a < 1 || a > o) throw new M({
		code: "VGPU-COMPUTE-WORKGROUP-INVALID",
		message: `Compute workgroup requires ${a} for ${r}; granted limit is ${o}.`,
		where: `${e}.compile`,
		detail: {
			label: e,
			entry: t,
			workgroupSize: [...n],
			limitName: r,
			limit: o
		},
		fix: `Reduce @workgroup_size or request a supported ${r} using init({ requiredLimits: ... }).`
	});
}
function Yc(e, t, n) {
	let r = ha(t, e.entryPoints, "compute", n, "compute");
	if (!r) throw P(`${t}.compute`, "The compute shader requires a @compute entry point.");
	return r;
}
var Xc = /* @__PURE__ */ new WeakMap(), Zc = /* @__PURE__ */ new WeakSet(), Qc = 1, $c = class {
	device;
	#e = [];
	#t = /* @__PURE__ */ new Map();
	#n = !1;
	constructor(e) {
		this.device = e;
	}
	capture(e, t) {
		let n = this.#t.get(e.owner);
		return n?.revision !== e.revision && (n = this.#r(e), this.#t.set(e.owner, n)), n.page.caches.add(t), n;
	}
	flush() {
		for (let e of this.#e) this.device.gpu.queue.writeBuffer(e.buffer, 0, e.bytes.buffer, 0, Math.ceil(e.used / 4) * 4);
	}
	release() {
		if (this.#n) return;
		this.#n = !0;
		let e = Zc.has(this.device) ? void 0 : Xc.get(this.device);
		for (let t of this.#e) if (e && e.pages.length < 256 && e.bytes + t.bytes.byteLength <= 16777216) {
			for (let e of t.caches) e.evictIdentity(el(t), t.taken);
			e.pages.push(t), e.bytes += t.bytes.byteLength;
		} else tl(t);
		this.#e.length = 0, this.#t.clear();
	}
	#r(e) {
		let t = this.device.limits.minUniformBufferOffsetAlignment || 256, n = e.bytes.byteLength, r = this.#e.at(-1), i = Math.ceil((r?.used ?? 0) / t) * t;
		(!r || i + n > r.bytes.byteLength) && (r = this.#i(n), this.#e.push(r), i = 0), r.bytes.set(e.bytes, i), r.used = i + n;
		let a = r.ranges.get(i);
		return a?.identity.size !== n && (a = {
			resource: {
				buffer: r.buffer,
				offset: i,
				size: n
			},
			identity: {
				kind: Dn,
				id: r.id,
				offset: i,
				size: n
			}
		}, r.ranges.set(i, a)), {
			revision: e.revision,
			page: r,
			resource: a.resource,
			identity: a.identity
		};
	}
	#i(e) {
		let t = Xc.get(this.device);
		!t && !Zc.has(this.device) && Xc.set(this.device, t = {
			pages: [],
			bytes: 0
		});
		let n = t?.pages.findIndex((t) => t.bytes.byteLength >= e) ?? -1, r = n >= 0 ? t.pages.splice(n, 1)[0] : this.#a(e);
		return n >= 0 && (t.bytes -= r.bytes.byteLength), r.used = 0, r.taken = jn(), r;
	}
	#a(e) {
		let t = Math.min(this.device.limits.maxBufferSize, Math.max(65536, Math.ceil(e / 4) * 4)), n = this.device.gpu.createBuffer({
			label: "vgpu.frame.uniforms",
			size: t,
			usage: 72
		});
		return {
			id: Qc++,
			buffer: n,
			bytes: new Uint8Array(t),
			used: 0,
			taken: 0,
			caches: /* @__PURE__ */ new Set(),
			ranges: /* @__PURE__ */ new Map()
		};
	}
};
function el(e) {
	return {
		kind: Dn,
		id: e.id
	};
}
function tl(e) {
	for (let t of e.caches) t.evictIdentity(el(e));
	e.caches.clear(), e.buffer.destroy();
}
function nl(e) {
	Zc.add(e);
	for (let t of Xc.get(e)?.pages ?? []) tl(t);
	Xc.delete(e);
}
// node_modules/vgpu/dist/frame.js
function rl(e, t, n = {}) {
	return ol(vn(e, "frameLoop")).loop(t, n);
}
var il, al = $t("frame-runner");
function ol(e) {
	return e.service(al, (e) => {
		let t = Pa(e);
		return e.own("service", () => nl(e.device)), new vl(() => {
			let t = () => {}, n = new sl(e.device, void 0, (t) => e.reportError(t), (t) => {
				e.trackDelivery(t);
			}, () => t());
			return t = e.own("scheduler", () => n.cancel()), n;
		}, () => t.tick(), (t) => {
			let n = e.own("scheduler", () => t.stop()), r = e.stopOnLoss(() => t.stop());
			return () => {
				n(), r();
			};
		}, (t) => F(e.device, t));
	});
}
var sl = class {
	device;
	defaultTarget;
	errorSink;
	trackSettled;
	releaseLifecycle;
	done = Promise.resolve();
	#e;
	#t = [];
	#n = [];
	#r;
	#i = { capture: (e, t) => (this.#r ??= new $c(this.device)).capture(e, t) };
	#a = /* @__PURE__ */ new Set();
	#o = /* @__PURE__ */ new Set();
	#s = !1;
	#c = !1;
	#l = !1;
	static {
		il = (e) => !(#s in e) || !e.#s && !e.#c;
	}
	constructor(e, t, n, r, i) {
		this.device = e, this.defaultTarget = t, this.errorSink = n, this.trackSettled = r, this.releaseLifecycle = i, F(e, "Frame.constructor"), this.#e = e.gpu.createCommandEncoder({ label: "vgpu.frame" });
	}
	computePass(e, t) {
		this.#u("Frame.computePass");
		let n = typeof e == "function" ? e : t;
		if (typeof n != "function") throw new M({
			code: "VGPU-COMPUTE-PASS-INVALID",
			message: "computePass requires a synchronous callback.",
			where: "Frame.computePass"
		});
		let r = typeof e == "function" ? "vgpu.computePass" : e.label ?? "vgpu.computePass", i = hi(this.device, this.#n, `${r}.begin`, () => this.#e.beginComputePass({ label: r }));
		this.#l = !0;
		let a = !0, o = { dispatch: (e, t, n, o) => {
			if (!a) throw new M({
				code: "VGPU-COMPUTE-PASS-CLOSED",
				message: "The compute pass callback has ended.",
				where: `${r}.dispatch`
			});
			F(this.device, `${r}.dispatch`);
			let s = yo(e);
			if (!s || s.device.gpu !== this.device.gpu) throw new M({
				code: "VGPU-COMPUTE-DEVICE-MISMATCH",
				message: "Expected a compute pipeline created for this frame's GPU device.",
				where: `${r}.dispatch`
			});
			s.encode(i, t, n, o, this.#n, this.#i);
		} }, s = !1;
		try {
			let e = n(o);
			if (e && typeof e.then == "function") throw Promise.resolve(e).catch(() => void 0), new M({
				code: "VGPU-COMPUTE-PASS-ASYNC",
				message: "computePass callbacks must be synchronous; await preparation before opening the frame.",
				where: "Frame.computePass"
			});
		} catch (e) {
			throw s = !0, e;
		} finally {
			a = !1, this.#l = !1;
			try {
				hi(this.device, this.#n, `${r}.end`, () => i.end());
			} catch (e) {
				if (!s) throw e;
			}
		}
	}
	#u(e) {
		if (this.#c) throw Bt(e);
		if (this.#s) throw Ht(e);
		if (F(this.device, e), this.#l) throw Vt(e);
	}
	pass(e, t) {
		if (this.#c) throw Bt("Frame.pass");
		if (F(this.device, "Frame.pass"), this.#l) throw Vt("Frame.pass");
		if (this.#s && !Ka(aa(e) ? e : e.target)) throw Ht("Frame.pass");
		let n = aa(e), r = typeof t == "function" ? t : (e) => e.draw(t), i = n ? e : e.target ?? this.defaultTarget;
		if (!i) throw yt("Frame.pass");
		if (Ka(i) && this.#s) throw Ot("Frame.pass");
		let a = n ? void 0 : e.clear, o = a === !1;
		if (o && i.sampleCount === 4) throw ot();
		let s = n ? void 0 : e.clearDepth;
		if (s !== void 0) {
			if (typeof s != "number" || !(s >= 0 && s <= 1)) throw st(s);
			if (o) throw ut();
			if (!i.depth) throw st(s, "but the target has no depth attachment, so clearDepth would have no effect.", "Create the target with depth: true (or a depth format), or drop clearDepth.");
		}
		let c = n ? void 0 : e.clearStencil;
		if (c !== void 0) {
			if (typeof c != "number" || !Number.isInteger(c) || c < 0 || c > 4294967295) throw dt(`received ${String(c)}; expected an integer in [0, 0xFFFFFFFF] (WebGPU GPUStencilValue).`);
			if (o) throw ft();
			let e = i.depth?.format;
			if (!na(e)) throw dt(`received ${String(c)}, but the target's depth format ${e ? `"${e}"` : "(none)"} has no stencil aspect, so clearStencil would have no effect.`);
		}
		let l = n ? void 0 : e.depthReadOnly;
		if (l !== void 0 && typeof l != "boolean") throw pt(`received ${gl(l)}; expected a boolean.`, "Pass depthReadOnly: true to open the pass with a read-only depth attachment, or omit it.");
		if (l) {
			if (!i.depth) throw pt("is set, but the target has no depth attachment, so there is nothing to make read-only.", "Create the target with depth: true (or a depth format), or drop depthReadOnly.");
			if (i.sampleCount === 4) throw mt();
			if (s !== void 0) throw pt("cannot be combined with clearDepth; a read-only depth aspect omits its load/store ops and is never cleared.", "Remove clearDepth, or drop depthReadOnly.");
			if (c !== void 0) throw pt("cannot be combined with clearStencil; a read-only stencil aspect omits its load/store ops and is never cleared.", "Remove clearStencil, or drop depthReadOnly.");
		}
		let u = n ? void 0 : ml(e.viewport, this.device.gpu.limits, i.size), d = n ? void 0 : hl(e.scissor, i.size), f = [], p;
		try {
			let t = n || e.timer === void 0 ? void 0 : this.#h(e.timer, i, f, fl), m = (n || e.visibility === void 0 ? void 0 : this.#h(e.visibility, i, f, pl))?.occlusion, h = i.renderPassDescriptor({
				clear: a === void 0 || a === !0 || a === !1 ? i.clearColor ?? Ki : a,
				preserve: o,
				clearDepth: s,
				clearStencil: c,
				depthReadOnly: l
			});
			t?.timestampWrites && (h = {
				...h,
				timestampWrites: t.timestampWrites
			}), m && (h = {
				...h,
				occlusionQuerySet: m.querySet
			}), p = this.#e.beginRenderPass(h), u && p.setViewport(u.x, u.y, u.width, u.height, u.minDepth, u.maxDepth), d && p.setScissorRect(d[0], d[1], d[2], d[3]), this.#l = !0;
			try {
				r(new cl(p, i, this.#t, l === !0, m, this, (e) => {
					if (F(this.device, e), this.#c) throw Bt(e);
					if (!this.#l) throw Vt(e);
				}, this.#i));
			} finally {
				this.#l = !1;
			}
		} catch (e) {
			this.#p(f), L(this.#t), this.#t.length = 0, Kn(this.device);
			try {
				p?.end();
			} catch {}
			throw e;
		}
		$n(this.device, p, this.#t);
	}
	submit() {
		if (this.#s || this.#c) return;
		if (F(this.device, "Frame.submit"), this.#l) throw Vt("Frame.submit");
		this.#s = !0, this.releaseLifecycle?.();
		try {
			for (let e of this.#m()) e.finalizeFrame(this, this.#e);
		} catch (e) {
			throw this.#r?.release(), this.#d(this.#f()), e;
		}
		try {
			this.#r?.flush();
		} catch (e) {
			throw this.#r?.release(), this.#d(this.#f()), e;
		}
		let e, t = this.#t[0]?.context;
		t && Un(this.device, t);
		try {
			e = this.#n.length ? hi(this.device, this.#n, "Frame.finish", () => this.#e.finish()) : this.#e.finish();
		} catch (e) {
			this.#d(this.#f());
			let n = t ? I(this.device) : void 0;
			L(this.#t), n && L([n]);
			let r = n?.context ?? t;
			if (!r) throw this.#r?.release(), e;
			this.done = this.#_(this.#g(r.label, r.group, e));
			return;
		}
		if (t) {
			let e = I(this.device);
			e && (this.#t[0] = this.#t[0] ? Jn(e, this.#t[0]) : e);
		}
		let n = this.#t[0]?.context;
		n && Un(this.device, n);
		try {
			this.#n.length ? hi(this.device, this.#n, "Frame.submit", () => this.device.gpu.queue.submit([e])) : this.device.gpu.queue.submit([e]);
		} catch (e) {
			this.#d(this.#f());
			let t = n ? I(this.device) : void 0;
			L(this.#t), t && L([t]);
			let r = t?.context ?? n;
			if (!r) throw this.#r?.release(), e;
			this.done = this.#_(this.#g(r.label, r.group, e));
			return;
		}
		if (n) {
			let e = I(this.device);
			e && (this.#t[0] = this.#t[0] ? Jn(e, this.#t[0]) : e);
		}
		for (let e of this.#m()) e.frameSubmitted(this);
		this.#d(this.#o), this.done = this.#_(Promise.all([qn(this.device, this.#t, { errorSink: this.errorSink }), _i(this.#n, this.errorSink ?? ((e) => console.error(e)))]).then(() => void 0));
	}
	cancel() {
		if (!this.#c) {
			if (this.#s) throw Ht("Frame.cancel");
			if (this.#l) throw Vt("Frame.cancel");
			this.#c = !0, this.#r?.release(), this.#n.length = 0, this.releaseLifecycle?.(), this.#d(this.#f()), this.#a.clear(), this.#o.clear(), L(this.#t), this.#t.length = 0;
		}
	}
	#d(e) {
		for (let t of [...e]) t.frameAbandoned(this);
	}
	#f() {
		return [...this.#a, ...this.#o];
	}
	#p(e) {
		for (let t of [...e]) this.#a.delete(t), this.#o.add(t);
	}
	#m() {
		return [...this.#a].filter((e) => !this.#o.has(e));
	}
	#h(e, t, n, r) {
		let i = _o(e);
		if (!i) throw r(e);
		let a;
		try {
			a = i[go]({
				frame: this,
				device: this.device,
				target: t
			});
		} catch (e) {
			throw this.#p(this.#a), e;
		}
		return this.#a.add(a.owner), n.push(a.owner), a;
	}
	async #g(e, t, n) {
		await Zt(this.device), F(this.device, "Frame.validation");
		let r = We(e, t, n);
		this.errorSink ? await this.errorSink(r) : console.error(r);
	}
	#_(e) {
		let t = e.catch((e) => {
			let t = e instanceof M ? e : new M({
				code: "VGPU-FRAME-COMPLETION",
				message: "GPU frame completion failed.",
				where: "Frame.done",
				cause: e
			});
			return this.errorSink ? this.errorSink(t) : console.error(t);
		}).finally(() => this.#r?.release());
		return this.trackSettled?.(t), t;
	}
}, cl = class {
	encoder;
	target;
	validations;
	depthReadOnly;
	occlusionSource;
	frame;
	assertFrameOpen;
	capture;
	#e = !1;
	constructor(e, t, n, r = !1, i, a, o, s) {
		this.encoder = e, this.target = t, this.validations = n, this.depthReadOnly = r, this.occlusionSource = i, this.frame = a, this.assertFrameOpen = o, this.capture = s;
	}
	draw(e, t = {}) {
		this.assertFrameOpen?.("FramePass.draw");
		let n = ul(e);
		this.depthReadOnly && ll(n, this.target), n.encode(this.encoder, this.target, t, (e) => this.validations.push(e), this.capture);
	}
	occlusion(e, t) {
		if (this.assertFrameOpen?.("FramePass.occlusion"), !this.occlusionSource) throw _t();
		if (this.#e) throw vt();
		let n = this.occlusionSource.beginQuery(e, this.frame);
		this.encoder.beginOcclusionQuery(n), this.#e = !0;
		try {
			typeof t == "function" ? t() : this.draw(t);
		} finally {
			this.#e = !1, this.encoder.endOcclusionQuery();
		}
	}
	bundles(...e) {
		if (this.assertFrameOpen?.("FramePass.bundles"), this.depthReadOnly) throw pt("pass cannot replay bundles: bundle records bundles with writable depth/stencil, and WebGPU only executes read-only-recorded bundles in a read-only pass.", "Encode the draws directly with pass.draw(...) inside the depthReadOnly pass.", "FramePass.bundles");
		let t = e.map((e) => ho(e) ?? dl());
		for (let e of t) e.assertReplayable(this.target);
		this.encoder.executeBundles(t.map((e) => e.gpu));
	}
};
function ll(e, t) {
	if (e.writesDepth()) throw pt(`pass cannot encode draw '${e.label}': its depth state writes depth (the default is write: true). Give the draw depth: { write: false } (or depth: false to disable depth testing).`, "Use depth: { write: false } on the draw, or open the pass without depthReadOnly.", "FramePass.draw");
	if (na(t.depth?.format)) {
		let t = e.stencilWritingOps();
		if (t.length) throw pt(`pass cannot encode draw '${e.label}': its stencil ops can write (${t.join(", ")}), and the pass's stencil aspect is read-only too.`, "Use \"keep\" for those ops or stencil writeMask: 0, or open the pass without depthReadOnly.", "FramePass.draw");
	}
}
function ul(e) {
	let t = po(e);
	if (!t) throw TypeError("Invalid Effect instance: pass.draw() expects a Draw or an Effect created by this library.");
	return t;
}
function dl() {
	throw new M({
		code: "VGPU-R3-BUNDLE-INVALID",
		message: "p.bundles() expected bundles created by bundle(gpu, { target }, cb).",
		where: "FramePass.bundles"
	});
}
function fl(e) {
	return ht(`FramePassOptions.timer received ${gl(e)}; expected a TimerSpan from timer.span(name).`, "Create const passTimer = timer(gpu) once, then pass passTimer.span(\"name\") per pass.", "Frame.pass");
}
function pl(e) {
	return gt(`FramePassOptions.visibility received ${gl(e)}; expected a Visibility from visibility(gpu).`, "Create const vis = visibility(gpu) once, then pass { target, visibility: vis } per pass.", "Frame.pass");
}
function ml(e, t, n) {
	if (e === void 0) return;
	if (typeof e != "object" || !e || Array.isArray(e)) throw ct(`received ${gl(e)}; expected { x?, y?, width, height, minDepth?, maxDepth? }.`);
	let { x: r = 0, y: i = 0, width: a, height: o, minDepth: s = 0, maxDepth: c = 1 } = e;
	for (let [e, t] of [
		["x", r],
		["y", i],
		["width", a],
		["height", o],
		["minDepth", s],
		["maxDepth", c]
	]) if (typeof t != "number" || !Number.isFinite(t)) throw ct(`${e} received ${gl(t)}; expected a finite number.`);
	let l = t.maxTextureDimension2D, u = l * 2, d = `target is ${n[0]}x${n[1]}px, device maxTextureDimension2D is ${l}`;
	if (!(a >= 0 && a <= l)) throw ct(`width ${a} is outside [0, ${l}] (${d}).`);
	if (!(o >= 0 && o <= l)) throw ct(`height ${o} is outside [0, ${l}] (${d}).`);
	if (!(r >= -u && r + a <= u - 1)) throw ct(`x ${r} with width ${a} is outside [${-u}, ${u - 1}] (${d}).`);
	if (!(i >= -u && i + o <= u - 1)) throw ct(`y ${i} with height ${o} is outside [${-u}, ${u - 1}] (${d}).`);
	if (!(s >= 0 && s <= 1)) throw ct(`minDepth ${s} is outside [0, 1].`);
	if (!(c >= 0 && c <= 1)) throw ct(`maxDepth ${c} is outside [0, 1].`);
	if (!(s <= c)) throw ct(`minDepth ${s} exceeds maxDepth ${c}.`);
	return {
		x: r,
		y: i,
		width: a,
		height: o,
		minDepth: s,
		maxDepth: c
	};
}
function hl(e, t) {
	if (e === void 0) return;
	if (!Array.isArray(e) || e.length !== 4) throw lt(`received ${gl(e)}; expected [x, y, width, height].`);
	let [n, r, i, a] = e;
	for (let [e, t] of [
		["x", n],
		["y", r],
		["width", i],
		["height", a]
	]) if (typeof t != "number" || !Number.isInteger(t) || t < 0) throw lt(`${e} received ${gl(t)}; expected a non-negative integer.`);
	let [o, s] = t;
	if (n + i > o || r + a > s) throw lt(`[${n}, ${r}, ${i}, ${a}] exceeds the target's current size ${o}x${s}px (x + width <= ${o}, y + height <= ${s}).`);
	return [
		n,
		r,
		i,
		a
	];
}
function gl(e) {
	return typeof e == "string" ? `'${e}'` : Array.isArray(e) ? `[${e.map((e) => gl(e)).join(", ")}]` : typeof e == "object" && e ? "an object" : String(e);
}
function _l(e) {
	return e !== null && (typeof e == "object" || typeof e == "function") && typeof e.then == "function";
}
var vl = class {
	createFrame;
	advance;
	trackLoop;
	assertActive;
	#e = !1;
	constructor(e, t, n, r) {
		this.createFrame = e, this.advance = t, this.trackLoop = n, this.assertActive = r;
	}
	frame(e) {
		return this.#t(e, "frame");
	}
	#t(e, t) {
		if (this.#e || Ha()) throw zt();
		this.assertActive?.(t), this.#e = !0, Wa();
		try {
			this.advance();
			let n = this.createFrame();
			if (e) {
				try {
					let r = e(n);
					if (_l(r)) throw Promise.resolve(r).catch(() => void 0), Rt(t);
				} catch (e) {
					if (il(n)) try {
						n.cancel();
					} catch {}
					throw e;
				}
				n.submit();
			}
			return n;
		} finally {
			Ga(), this.#e = !1;
		}
	}
	loop(e, t = {}) {
		let n = !1, r = globalThis.requestAnimationFrame ?? ((e) => setTimeout(() => e(performance.now()), 16)), i = globalThis.cancelAnimationFrame ?? ((e) => clearTimeout(e)), a = t.fps && t.fps > 0 ? 1e3 / t.fps : 0, o, s = 0, c, l = () => {
			n = !0, i(s), c?.(), c = void 0;
		}, u = (t) => {
			if (!n) {
				if (bl(t, o, a)) {
					o = t;
					try {
						this.#t(e, "frameLoop");
					} catch (e) {
						throw l(), e;
					}
				}
				n || (s = r(u));
			}
		};
		s = r(u);
		let d = { stop: l };
		return c = this.trackLoop?.(d), d;
	}
}, yl = 1;
function bl(e, t, n) {
	return t === void 0 || n <= 0 || e - t >= n - yl;
}
// node_modules/vgpu/dist/target-offscreen.js
function xl(e) {
	let t = [];
	for (let n of e) try {
		n.destroy();
	} catch (e) {
		t.push(e);
	}
	if (t.length) throw t[0];
}
function Sl(e, t) {
	return new Cl(vn(e, "target").device, t);
}
var Cl = class {
	device;
	resourceIdentity = m("render-target");
	#e = new h();
	#t = /* @__PURE__ */ new Set();
	#n;
	#r;
	#i;
	#a = !1;
	#o = !1;
	options;
	constructor(e, t) {
		this.device = e, Qi(t, e), this.options = Object.freeze({
			...t,
			size: Object.freeze([...t.size]),
			...t.colors ? { colors: Object.freeze(t.colors.map((e) => Object.freeze({ ...e }))) } : {}
		}), this.#i = t.clearColor === void 0 ? Ki : qi(t.clearColor, "target.clearColor"), this.#n = this.options.size, this.#r = this.#l(this.#n);
	}
	get gpu() {
		return this.color.gpu;
	}
	get size() {
		return this.#n;
	}
	get texelSize() {
		return [1 / this.#n[0], 1 / this.#n[1]];
	}
	get color() {
		return this.#r.colors[0];
	}
	get colors() {
		return this.#r.colors;
	}
	get depth() {
		return this.#r.depth;
	}
	get format() {
		return Yi(this.options)[0]?.format ?? "rgba8unorm";
	}
	get clearColor() {
		return Ji(this.#i);
	}
	set clearColor(e) {
		this.#i = qi(e, "target.clearColor");
	}
	get sampleCount() {
		return Zi(this.options);
	}
	resize(e) {
		if (this.#s("Target.resize"), this.#o) throw new M({
			code: "VGPU-TARGET-RESIZE-REENTRANT",
			message: "Cannot resize a target from its replacement callbacks.",
			where: "Target.resize"
		});
		if (Qi({
			...this.options,
			size: e
		}, this.device), !ia(this.#n, e)) {
			this.#o = !0;
			try {
				let t = Object.freeze([...e]), n = this.#l(t), r = this.#r;
				this.#n = t, this.#r = n;
				try {
					this.#c();
				} finally {
					xl(r.all);
				}
			} finally {
				this.#o = !1;
			}
		}
	}
	onDestroy(e) {
		return this.#e.onDestroy(this, e);
	}
	onTexturesRecreated(e) {
		return this.#s("Target.onTexturesRecreated"), this.#t.add(e), () => {
			this.#t.delete(e);
		};
	}
	destroy() {
		if (!this.#a) {
			this.#a = !0;
			try {
				this.#e.emit(this);
			} finally {
				this.#t.clear(), xl(this.#r.all);
			}
		}
	}
	renderPassDescriptor(e = {}) {
		this.#s("Target.renderPassDescriptor");
		let { clear: t = [
			0,
			0,
			0,
			1
		], preserve: n, clearDepth: r, clearStencil: i, depthReadOnly: a } = e;
		return {
			colorAttachments: this.colors.map((e, r) => ea(e, this.#r.msaaColors?.[r], t, n)),
			depthStencilAttachment: this.depth ? ta(this.depth, n, r, i, a) : void 0
		};
	}
	#s(e) {
		if (this.#a) throw new M({
			code: "VGPU-TARGET-DESTROYED",
			message: `Target '${this.options.label ?? "target"}' is destroyed.`,
			where: e,
			fix: "Create a new target; destroyed targets cannot be resized or rendered."
		});
		F(this.device, e);
	}
	#c() {
		let e = [];
		for (let t of [...this.#t]) try {
			t();
		} catch (t) {
			e.push(t);
		}
		if (e.length) throw e[0];
	}
	#l(e) {
		let t = [], n = (e) => {
			let n = this.device.createTexture(e);
			return t.push(n), n;
		};
		try {
			let r = this.#u(e, n), i = this.sampleCount === 4 ? this.#d(e, n) : void 0, a = this.#f(e, n);
			return {
				colors: Object.freeze(r),
				msaaColors: i && Object.freeze(i),
				depth: a,
				all: t
			};
		} catch (e) {
			try {
				xl(t);
			} catch {}
			throw e;
		}
	}
	#u(e, t) {
		return Yi(this.options).map((n, r) => t({
			kind: "2d",
			size: e,
			format: n.format,
			usage: [
				"render_attachment",
				"texture_binding",
				"copy_src"
			],
			sampleCount: 1,
			label: this.options.label ? `${this.options.label}.color${r}.resolve` : void 0
		}));
	}
	#d(e, t) {
		return Yi(this.options).map((n, r) => t({
			kind: "2d",
			size: e,
			format: n.format,
			usage: ["render_attachment"],
			sampleCount: 4,
			label: this.options.label ? `${this.options.label}.color${r}` : void 0
		}));
	}
	#f(e, t) {
		let n = Xi(this.options);
		return n ? t({
			kind: "2d",
			size: e,
			format: n,
			usage: ["render_attachment", "texture_binding"],
			sampleCount: this.sampleCount,
			label: this.options.label ? `${this.options.label}.depth` : void 0
		}) : void 0;
	}
};
// node_modules/vgpu/dist/storage.js
function wl(e, t, n = "read-write") {
	let r = vn(e, "storage"), i = typeof n == "string" ? { access: n } : n, a = El(r.device, t, i.access ?? "read-write", void 0, i.indirect ?? !1);
	return bn(r, a, (e) => e.destroy(), (e) => {
		a.onDestroy(e);
	});
}
var Tl = class e {
	size;
	access;
	buffer;
	constructor(e, t) {
		this.buffer = e, this.access = t, this.size = e.options.size;
	}
	static create(t, n, r, i, a = !1) {
		let o = a ? [
			"storage",
			"copy_dst",
			"copy_src",
			"indirect"
		] : [
			"storage",
			"copy_dst",
			"copy_src"
		], s = t.createBuffer({
			size: n,
			usage: o,
			label: i
		});
		return new e(s, r);
	}
	read() {
		return this.buffer.read(this.size);
	}
	write(e, t = 0) {
		this.buffer.write(Dl(e), t);
	}
	get gpu() {
		return this.buffer.gpu;
	}
	get resourceIdentity() {
		return this.buffer.resourceIdentity;
	}
	onDestroy(e) {
		return this.buffer.onDestroy(e);
	}
	destroy() {
		this.buffer.destroy();
	}
};
function El(e, t, n, r, i = !1) {
	return Tl.create(e, t, n, r, i);
}
function Dl(e) {
	if (e instanceof ArrayBuffer || ArrayBuffer.isView(e)) return e;
	throw TypeError("StorageBuffer.write() requires ArrayBuffer or ArrayBufferView.");
}
// node_modules/vgpu/dist/index.js
function Ol(e) {
	return on("browser", e);
}
// src/spark/gen.js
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
// src/spark/nodes.wgsl
var Nl = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(Nl), e), Pl = /* @__PURE__ */ Nl({
	version: 2,
	wgsl: "// vgsl-module: src\\spark\\nodes.wgsl\n// One thread per node: ignition, the flight from the lettering into the\r\n// network, breathing and twinkle. Writes cur and look for the draws.\r\n\r\n       \r\n\r\n@group(0) @binding(0) var<uniform> scene: _vgsl_55a5f12b__Scene;\r\n@group(0) @binding(1) var<storage, read_write> nodes: array<_vgsl_55a5f12b__Node>;\r\n\r\nfn _vgsl_86166df2__rotY(p: vec3f, a: f32) -> vec3f {\r\n  let c = cos(a); let s = sin(a);\r\n  return vec3f(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);\r\n}\r\nfn _vgsl_86166df2__rotX(p: vec3f, a: f32) -> vec3f {\r\n  let c = cos(a); let s = sin(a);\r\n  return vec3f(p.x, c * p.y - s * p.z, s * p.y + c * p.z);\r\n}\r\n\r\n@compute @workgroup_size(64)\r\nfn cs_main(@builtin(global_invocation_id) gid: vec3u) {\r\n  let i = gid.x;\r\n  if (i >= scene.count) { return; }\r\n  var n = nodes[i];\r\n  let seed = n.spin.w;\r\n  let clock = scene.clock;\r\n\r\n  // Ignition: invisible, then a bright flash that settles into a glow.\r\n  let since = scene.t - n.textPos.w;\r\n  var vis = 0.0;\r\n  var eText = 0.0;\r\n  if (since > 0.0) {\r\n    vis = smoothstep(0.0, 0.08, since);\r\n    let flash = exp(-since * 1.8) * 3.2;\r\n    let tw = 0.5 + 0.5 * sin(clock * (1.1 + seed * 2.3) + seed * 40.0);\r\n    eText = 0.32 + 0.2 * tw + flash;\r\n  }\r\n\r\n  // Flight into the network, staggered left to right, on an arc.\r\n  let k0 = clamp((scene.morphT - n.netPos.w) / 2.2, 0.0, 1.0);\r\n  let k = k0 * k0 * k0 * (k0 * (k0 * 6.0 - 15.0) + 10.0);\r\n  var np = _vgsl_86166df2__rotX(_vgsl_86166df2__rotY(n.netPos.xyz, scene.yaw), scene.pitch);\r\n  np += 0.014 * vec3f(sin(clock * 0.55 + seed * 31.0), cos(clock * 0.47 + seed * 17.0), sin(clock * 0.39 + seed * 7.0));\r\n  let tp = n.textPos.xyz + 0.002 * vec3f(sin(clock * 1.7 + seed * 50.0), cos(clock * 1.3 + seed * 23.0), 0.0);\r\n  let arcDir = normalize(vec3f(_vgsl_55a5f12b__hash11(seed * 13.0) - 0.5, _vgsl_55a5f12b__hash11(seed * 29.0) - 0.5, _vgsl_55a5f12b__hash11(seed * 7.0) - 0.2));\r\n  let pos = mix(tp, np, k) + arcDir * sin(k * 3.14159) * 0.38;\r\n\r\n  // Energy in the network by role; hubs flare now and then.\r\n  let role = n.info.w;\r\n  let tw2 = 0.5 + 0.5 * sin(clock * (0.8 + seed * 1.7) + seed * 90.0);\r\n  var eNet = 0.45 + 0.35 * tw2;\r\n  if (role > 1.5) {\r\n    eNet = 0.95 + 1.8 * pow(max(0.0, sin(clock * 0.45 + seed * 20.0)), 24.0);\r\n  } else if (role > 0.5) {\r\n    eNet = 0.8 + 0.4 * tw2 + 1.6 * pow(max(0.0, sin(clock * 0.6 + seed * 33.0)), 40.0);\r\n  }\r\n  let energy = mix(eText, eNet, k) + sin(k * 3.14159) * 0.7;\r\n\r\n  // The word is all purple, violet through to orchid; the network keeps its own mixed colours.\r\n  let hueText = 0.66 + _vgsl_55a5f12b__hash11(seed * 3.7) * 0.22;\r\n  n.cur = vec4f(pos, energy);\r\n  n.look = vec4f(mix(n.info.x, n.info.y, k), mix(hueText, n.info.z, k), k, max(vis, k));\r\n  nodes[i] = n;\r\n}\n\n// vgsl-module: src\\spark\\common.wgsl\n// Shared by every spark shader: the per-frame scene uniform, the colour ramp\n// and the camera projection. Camera sits at cam.z (negative) looking down +z.\n\n struct _vgsl_55a5f12b__Scene {\n  resolution: vec2f,\n  aspect: f32,\n  focal: f32,\n  cam: vec4f,\n  t: f32,          // intro clock, seconds\n  clock: f32,      // live clock, wrapped\n  morphT: f32,     // seconds since the word started turning into the network\n  netT: f32,       // seconds since network fibres started growing\n  textFade: f32,\n  yaw: f32,\n  pitch: f32,\n  glow: f32,\n  count: u32,\n  pulseRate: f32,\n  fiberAlpha: f32,\n  gemScale: f32,\n  c0: vec4f,       // cyan\n  c1: vec4f,       // azure\n  c2: vec4f,       // violet\n  c3: vec4f,       // orchid\n}\n\n struct _vgsl_55a5f12b__Node {\n  textPos: vec4f,  // xyz, igniteTime\n  netPos: vec4f,   // xyz, morphDelay\n  info: vec4f,     // sizeText, sizeNet, hue, role\n  spin: vec4f,     // axis xyz, seed\n  cur: vec4f,      // xyz, energy\n  look: vec4f,     // size, hue, role weight, visibility\n}\n\n \n\n// ndc.xy and the distance in front of the camera.\n \n\n// Pixels per world unit at a given depth.\n \n\n fn _vgsl_55a5f12b__hash11(x: f32) -> f32 {\n  return fract(sin(x * 127.1 + 311.7) * 43758.5453);\n}\n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "scene",
			mangledName: "scene",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Scene"
			},
			kind: "buffer",
			addressSpace: "uniform",
			struct: {
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			layout: {
				name: "scene",
				mangledName: "scene",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Scene"
				},
				align: 16,
				size: 144,
				members: [
					{
						name: "resolution",
						offset: 0,
						align: 8,
						size: 8,
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "resolution",
							mangledName: "resolution",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 8,
							size: 8
						}
					},
					{
						name: "aspect",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "aspect",
							mangledName: "aspect",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "focal",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "focal",
							mangledName: "focal",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "cam",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cam",
							mangledName: "cam",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "t",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "t",
							mangledName: "t",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "clock",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "clock",
							mangledName: "clock",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "morphT",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "morphT",
							mangledName: "morphT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "netT",
						offset: 44,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "netT",
							mangledName: "netT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "textFade",
						offset: 48,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "textFade",
							mangledName: "textFade",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "yaw",
						offset: 52,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "yaw",
							mangledName: "yaw",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pitch",
						offset: 56,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pitch",
							mangledName: "pitch",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "glow",
						offset: 60,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "glow",
							mangledName: "glow",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "count",
						offset: 64,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "count",
							mangledName: "count",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pulseRate",
						offset: 68,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pulseRate",
							mangledName: "pulseRate",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "fiberAlpha",
						offset: 72,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "fiberAlpha",
							mangledName: "fiberAlpha",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "gemScale",
						offset: 76,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "gemScale",
							mangledName: "gemScale",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "c0",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c0",
							mangledName: "c0",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c1",
						offset: 96,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c1",
							mangledName: "c1",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c2",
						offset: 112,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c2",
							mangledName: "c2",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c3",
						offset: 128,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c3",
							mangledName: "c3",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "uniform",
					hasDynamicOffset: !1,
					minBindingSize: 144
				}
			}
		}, {
			group: 0,
			binding: 1,
			name: "nodes",
			mangledName: "nodes",
			type: {
				kind: "array",
				element: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Node"
				}
			},
			kind: "buffer",
			addressSpace: "storage",
			access: "read_write",
			layout: {
				name: "nodes",
				mangledName: "nodes",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Node"
					}
				},
				align: 16,
				stride: 96,
				element: {
					name: "nodes[]",
					mangledName: "nodes[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Node"
					},
					align: 16,
					size: 96,
					members: [
						{
							name: "textPos",
							offset: 0,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "textPos",
								mangledName: "textPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "netPos",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "netPos",
								mangledName: "netPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "info",
							offset: 32,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "info",
								mangledName: "info",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "spin",
							offset: 48,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "spin",
								mangledName: "spin",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "cur",
							offset: 64,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "cur",
								mangledName: "cur",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "look",
							offset: 80,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "look",
								mangledName: "look",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						}
					]
				},
				runtimeSized: !0
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "storage",
					hasDynamicOffset: !1
				}
			}
		}],
		entryPoints: [{
			name: "cs_main",
			mangledName: "cs_main",
			stage: "compute",
			workgroupSize: [
				64,
				1,
				1
			],
			bindings: [{
				group: 0,
				binding: 0
			}, {
				group: 0,
				binding: 1
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_55a5f12b__Scene",
			mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Scene",
			members: [
				{
					name: "resolution",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "aspect",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "focal",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "cam",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "t",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "clock",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "morphT",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "netT",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "textFade",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "yaw",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "pitch",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "glow",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "count",
					type: {
						kind: "scalar",
						name: "u32"
					}
				},
				{
					name: "pulseRate",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "fiberAlpha",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "gemScale",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "c0",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "c1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "c2",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "c3",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				}
			]
		}, {
			name: "_vgsl_55a5f12b__Node",
			mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Node",
			members: [
				{
					name: "textPos",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "netPos",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "info",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "spin",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "cur",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "look",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "scene",
			mangledName: "scene",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Scene"
			},
			align: 16,
			size: 144,
			members: [
				{
					name: "resolution",
					offset: 0,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "resolution",
						mangledName: "resolution",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "aspect",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "aspect",
						mangledName: "aspect",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "focal",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "focal",
						mangledName: "focal",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "cam",
					offset: 16,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "cam",
						mangledName: "cam",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "t",
					offset: 32,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "t",
						mangledName: "t",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "clock",
					offset: 36,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "clock",
						mangledName: "clock",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "morphT",
					offset: 40,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "morphT",
						mangledName: "morphT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "netT",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "netT",
						mangledName: "netT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "textFade",
					offset: 48,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "textFade",
						mangledName: "textFade",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "yaw",
					offset: 52,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "yaw",
						mangledName: "yaw",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pitch",
					offset: 56,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pitch",
						mangledName: "pitch",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "glow",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "glow",
						mangledName: "glow",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "count",
					offset: 64,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "u32"
					},
					layout: {
						name: "count",
						mangledName: "count",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "u32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pulseRate",
					offset: 68,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pulseRate",
						mangledName: "pulseRate",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "fiberAlpha",
					offset: 72,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "fiberAlpha",
						mangledName: "fiberAlpha",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "gemScale",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "gemScale",
						mangledName: "gemScale",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "c0",
					offset: 80,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c0",
						mangledName: "c0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c1",
					offset: 96,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c1",
						mangledName: "c1",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c2",
					offset: 112,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c2",
						mangledName: "c2",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c3",
					offset: 128,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c3",
						mangledName: "c3",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				}
			]
		}, {
			name: "nodes",
			mangledName: "nodes",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "array",
				element: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Node"
				}
			},
			align: 16,
			stride: 96,
			element: {
				name: "nodes[]",
				mangledName: "nodes[]",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_c25f595a___vgsl_55a5f12b__Node"
				},
				align: 16,
				size: 96,
				members: [
					{
						name: "textPos",
						offset: 0,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "textPos",
							mangledName: "textPos",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "netPos",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "netPos",
							mangledName: "netPos",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "info",
						offset: 32,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "info",
							mangledName: "info",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "spin",
						offset: 48,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "spin",
							mangledName: "spin",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "cur",
						offset: 64,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cur",
							mangledName: "cur",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "look",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "look",
							mangledName: "look",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			runtimeSized: !0
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:6a9134405e5b294c",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "hash11",
		resolvedName: "_vgsl_55a5f12b__hash11",
		parameterNames: ["x"]
	}]
}), Fl = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(Fl), e), Il = /* @__PURE__ */ Fl({
	version: 2,
	wgsl: "// vgsl-module: src\\spark\\curves.wgsl\n// Each curve is a cubic Bezier between two nodes, drawn as a strip of SEG\r\n// segments whose joins share normals (no overlaps, so no bright beads).\r\n// Letter links draw themselves on as the cascade reaches them; fibres grow\r\n// out of the hubs once the network forms, and carry travelling pulses.\r\n\r\n          \r\n\r\nstruct _vgsl_7f696524__Curve {\r\n  a: vec4f,   // nodeA, nodeB, kind, seed\r\n  b: vec4f,   // offset at A, width\r\n  c: vec4f,   // offset at B, delay\r\n}\r\n\r\n@group(0) @binding(0) var<uniform> scene: _vgsl_55a5f12b__Scene;\r\n@group(0) @binding(1) var<storage, read> curves: array<_vgsl_7f696524__Curve>;\r\n@group(0) @binding(2) var<storage, read> nodes: array<_vgsl_55a5f12b__Node>;\r\n\r\nconst _vgsl_7f696524__SEG: f32 = 24.0;\r\n\r\nfn _vgsl_7f696524__bez(a: vec3f, b: vec3f, c: vec3f, d: vec3f, t: f32) -> vec3f {\r\n  let u = 1.0 - t;\r\n  return u * u * u * a + 3.0 * u * u * t * b + 3.0 * u * t * t * c + t * t * t * d;\r\n}\r\n\r\nstruct _vgsl_7f696524__VOut {\r\n  @builtin(position) position: vec4f,\r\n  @location(0) across: f32,\r\n  @location(1) t: f32,\r\n  @location(2) @interpolate(flat) w: f32,\r\n  @location(3) @interpolate(flat) grow: f32,\r\n  @location(4) color: vec3f,\r\n  @location(5) @interpolate(flat) info: vec4f,   // kind, seed, alpha, length\r\n}\r\n\r\n@vertex fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> _vgsl_7f696524__VOut {\r\n  var corners = array<vec2f, 6>(\r\n    vec2f(0.0, -1.0), vec2f(1.0, -1.0), vec2f(0.0, 1.0),\r\n    vec2f(0.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),\r\n  );\r\n  let cv = curves[instance];\r\n  let na = nodes[u32(cv.a.x)];\r\n  let nb = nodes[u32(cv.a.y)];\r\n  let kind = cv.a.z;\r\n  let seed = cv.a.w;\r\n  let corner = corners[vertex % 6u];\r\n  let t = (f32(vertex / 6u) + corner.x) / _vgsl_7f696524__SEG;\r\n\r\n  var out: _vgsl_7f696524__VOut;\r\n  // Visibility and draw-on progress.\r\n  var grow = 0.0;\r\n  var alpha = 0.0;\r\n  if (kind < 0.5) {\r\n    let ia = na.textPos.w; let ib = nb.textPos.w;\r\n    let start = max(ia, ib - 0.6);\r\n    grow = clamp((scene.t - start) / max(ib - start, 0.05), 0.0, 1.0);\r\n    alpha = scene.textFade * min(na.look.w, 1.0);\r\n  } else {\r\n    grow = clamp((scene.netT - cv.c.w) / 1.4, 0.0, 1.0);\r\n    grow = 1.0 - pow(1.0 - grow, 2.0);\r\n    // Fibres wait until both ends have landed.\r\n    alpha = scene.fiberAlpha * smoothstep(0.85, 1.0, min(na.look.z, nb.look.z));\r\n  }\r\n  if (alpha < 0.002 || grow <= 0.0) {\r\n    out.position = vec4f(2.0, 2.0, 0.0, 1.0);\r\n    return out;\r\n  }\r\n\r\n  let A = na.cur.xyz; let B = nb.cur.xyz;\r\n  let wob = vec3f(sin(scene.clock * 0.7 + seed * 20.0), cos(scene.clock * 0.55 + seed * 13.0), sin(scene.clock * 0.4 + seed * 5.0)) * 0.018 * kind;\r\n  let p1 = A + cv.b.xyz + wob;\r\n  let p2 = B + cv.c.xyz - wob;\r\n  let e = 0.5 / _vgsl_7f696524__SEG;\r\n  let P = _vgsl_55a5f12b__project(scene, _vgsl_7f696524__bez(A, p1, p2, B, t));\r\n  let Pa = _vgsl_55a5f12b__project(scene, _vgsl_7f696524__bez(A, p1, p2, B, max(t - e, 0.0)));\r\n  let Pb = _vgsl_55a5f12b__project(scene, _vgsl_7f696524__bez(A, p1, p2, B, min(t + e, 1.0)));\r\n  if (P.z < 0.01) {\r\n    out.position = vec4f(2.0, 2.0, 0.0, 1.0);\r\n    return out;\r\n  }\r\n  let half = scene.resolution * 0.5;\r\n  let tg = normalize((Pb.xy - Pa.xy) * half + vec2f(1e-6, 0.0));\r\n  let nrm = vec2f(-tg.y, tg.x);\r\n  let ppu = _vgsl_55a5f12b__pxPerUnit(scene, P.z);\r\n  let wpx = max(0.9, cv.b.w * 0.0016 * ppu * mix(1.0, 1.6, kind));\r\n  let ext = wpx * 0.5 + 1.5 + scene.glow * 2.5;\r\n  out.position = vec4f(P.xy + nrm * corner.y * ext / half, 0.0, 1.0);\r\n  out.across = corner.y * ext;\r\n  out.t = t;\r\n  out.w = wpx;\r\n  out.grow = grow;\r\n  let ea = na.cur.w; let eb = nb.cur.w;\r\n  out.color = _vgsl_55a5f12b__ramp(scene, mix(na.look.y, nb.look.y, t)) * min(mix(ea, eb, t), 1.3);\r\n  out.info = vec4f(kind, seed, alpha, length(B - A));\r\n  return out;\r\n}\r\n\r\n@fragment fn fs_main(in: _vgsl_7f696524__VOut) -> @location(0) vec4f {\r\n  // Draw-on: only the part already grown, with a hot head while growing.\r\n  let shown = 1.0 - smoothstep(in.grow - 0.015, in.grow, in.t);\r\n  if (shown <= 0.0) { discard; }\r\n  let x = in.across;\r\n  let w = in.w;\r\n  let core = exp(-(x * x) / (w * w * 0.45 + 0.35));\r\n  let halo = exp(-(x * x) / (w * w * 4.0 + 12.0 * scene.glow + 1.0)) * 0.22;\r\n  let kind = in.info.x;\r\n  let seed = in.info.y;\r\n\r\n  var head = 0.0;\r\n  if (in.grow < 1.0) { head = exp(-pow((in.t - in.grow) / 0.05, 2.0)) * 2.5; }\r\n\r\n  // Pulses travelling hub to tip on a share of the fibres.\r\n  var pulse = 0.0;\r\n  if (kind > 0.5) {\r\n    let per = 2.0 + seed * 3.5;\r\n    let ph = (scene.clock * scene.pulseRate + seed * per * 7.0) / per;\r\n    let cyc = floor(ph);\r\n    if (_vgsl_55a5f12b__hash11(seed * 91.0 + cyc) < 0.4) {\r\n      let pp = fract(ph) * 1.5 - 0.1;\r\n      // dx > 0 is behind the pulse (a short tail), dx < 0 ahead (sharp).\r\n      let dx = pp - in.t;\r\n      pulse = select(exp(-dx / 0.1), exp(-(dx * dx) / 0.0006), dx < 0.0) * 1.3;\r\n    }\r\n  }\r\n  let base = select(0.3, 0.075, kind > 0.5);\r\n  let light = in.color * (core + halo) * in.info.z * shown * (base + head + pulse);\r\n  return vec4f(light, 1.0);\r\n}\n\n// vgsl-module: src\\spark\\common.wgsl\n// Shared by every spark shader: the per-frame scene uniform, the colour ramp\n// and the camera projection. Camera sits at cam.z (negative) looking down +z.\n\n struct _vgsl_55a5f12b__Scene {\n  resolution: vec2f,\n  aspect: f32,\n  focal: f32,\n  cam: vec4f,\n  t: f32,          // intro clock, seconds\n  clock: f32,      // live clock, wrapped\n  morphT: f32,     // seconds since the word started turning into the network\n  netT: f32,       // seconds since network fibres started growing\n  textFade: f32,\n  yaw: f32,\n  pitch: f32,\n  glow: f32,\n  count: u32,\n  pulseRate: f32,\n  fiberAlpha: f32,\n  gemScale: f32,\n  c0: vec4f,       // cyan\n  c1: vec4f,       // azure\n  c2: vec4f,       // violet\n  c3: vec4f,       // orchid\n}\n\n struct _vgsl_55a5f12b__Node {\n  textPos: vec4f,  // xyz, igniteTime\n  netPos: vec4f,   // xyz, morphDelay\n  info: vec4f,     // sizeText, sizeNet, hue, role\n  spin: vec4f,     // axis xyz, seed\n  cur: vec4f,      // xyz, energy\n  look: vec4f,     // size, hue, role weight, visibility\n}\n\n fn _vgsl_55a5f12b__ramp(s: _vgsl_55a5f12b__Scene, h: f32) -> vec3f {\n  let x = clamp(h, 0.0, 1.0) * 3.0;\n  if (x < 1.0) { return mix(s.c0.rgb, s.c1.rgb, x); }\n  if (x < 2.0) { return mix(s.c1.rgb, s.c2.rgb, x - 1.0); }\n  return mix(s.c2.rgb, s.c3.rgb, x - 2.0);\n}\n\n// ndc.xy and the distance in front of the camera.\n fn _vgsl_55a5f12b__project(s: _vgsl_55a5f12b__Scene, p: vec3f) -> vec3f {\n  let dz = p.z - s.cam.z;\n  let k = s.focal / max(dz, 1e-3);\n  return vec3f((p.x - s.cam.x) * k / s.aspect, (p.y - s.cam.y) * k, dz);\n}\n\n// Pixels per world unit at a given depth.\n fn _vgsl_55a5f12b__pxPerUnit(s: _vgsl_55a5f12b__Scene, dz: f32) -> f32 {\n  return s.focal / max(dz, 1e-3) * s.resolution.y * 0.5;\n}\n\n fn _vgsl_55a5f12b__hash11(x: f32) -> f32 {\n  return fract(sin(x * 127.1 + 311.7) * 43758.5453);\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "scene",
				mangledName: "scene",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Scene"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Scene",
					members: [
						{
							name: "resolution",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "aspect",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "focal",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "cam",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "t",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "clock",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "morphT",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "netT",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "textFade",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "yaw",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "pitch",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "glow",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "count",
							type: {
								kind: "scalar",
								name: "u32"
							}
						},
						{
							name: "pulseRate",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "fiberAlpha",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "gemScale",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "c0",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "c1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "c2",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "c3",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						}
					]
				},
				layout: {
					name: "scene",
					mangledName: "scene",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Scene",
						mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Scene"
					},
					align: 16,
					size: 144,
					members: [
						{
							name: "resolution",
							offset: 0,
							align: 8,
							size: 8,
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "resolution",
								mangledName: "resolution",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 2,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 8,
								size: 8
							}
						},
						{
							name: "aspect",
							offset: 8,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "aspect",
								mangledName: "aspect",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "focal",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "focal",
								mangledName: "focal",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "cam",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "cam",
								mangledName: "cam",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "t",
							offset: 32,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "t",
								mangledName: "t",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "clock",
							offset: 36,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "clock",
								mangledName: "clock",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "morphT",
							offset: 40,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "morphT",
								mangledName: "morphT",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "netT",
							offset: 44,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "netT",
								mangledName: "netT",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "textFade",
							offset: 48,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "textFade",
								mangledName: "textFade",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "yaw",
							offset: 52,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "yaw",
								mangledName: "yaw",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "pitch",
							offset: 56,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "pitch",
								mangledName: "pitch",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "glow",
							offset: 60,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "glow",
								mangledName: "glow",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "count",
							offset: 64,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "u32"
							},
							layout: {
								name: "count",
								mangledName: "count",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "u32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "pulseRate",
							offset: 68,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "pulseRate",
								mangledName: "pulseRate",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "fiberAlpha",
							offset: 72,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "fiberAlpha",
								mangledName: "fiberAlpha",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "gemScale",
							offset: 76,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "gemScale",
								mangledName: "gemScale",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "c0",
							offset: 80,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "c0",
								mangledName: "c0",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "c1",
							offset: 96,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "c1",
								mangledName: "c1",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "c2",
							offset: 112,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "c2",
								mangledName: "c2",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "c3",
							offset: 128,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "c3",
								mangledName: "c3",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						}
					]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 144
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "curves",
				mangledName: "curves",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_7f696524__Curve",
						mangledName: "_vgsl_57bafb03___vgsl_7f696524__Curve"
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "curves",
					mangledName: "curves",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "identifier",
							name: "_vgsl_7f696524__Curve",
							mangledName: "_vgsl_57bafb03___vgsl_7f696524__Curve"
						}
					},
					align: 16,
					stride: 48,
					element: {
						name: "curves[]",
						mangledName: "curves[]",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "identifier",
							name: "_vgsl_7f696524__Curve",
							mangledName: "_vgsl_57bafb03___vgsl_7f696524__Curve"
						},
						align: 16,
						size: 48,
						members: [
							{
								name: "a",
								offset: 0,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "a",
									mangledName: "a",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "b",
								offset: 16,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "b",
									mangledName: "b",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "c",
								offset: 32,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "c",
									mangledName: "c",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							}
						]
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			},
			{
				group: 0,
				binding: 2,
				name: "nodes",
				mangledName: "nodes",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Node"
					}
				},
				kind: "buffer",
				addressSpace: "storage",
				access: "read",
				layout: {
					name: "nodes",
					mangledName: "nodes",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "array",
						element: {
							kind: "identifier",
							name: "_vgsl_55a5f12b__Node",
							mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Node"
						}
					},
					align: 16,
					stride: 96,
					element: {
						name: "nodes[]",
						mangledName: "nodes[]",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "identifier",
							name: "_vgsl_55a5f12b__Node",
							mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Node"
						},
						align: 16,
						size: 96,
						members: [
							{
								name: "textPos",
								offset: 0,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "textPos",
									mangledName: "textPos",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "netPos",
								offset: 16,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "netPos",
									mangledName: "netPos",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "info",
								offset: 32,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "info",
									mangledName: "info",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "spin",
								offset: 48,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "spin",
									mangledName: "spin",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "cur",
								offset: 64,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "cur",
									mangledName: "cur",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							},
							{
								name: "look",
								offset: 80,
								align: 16,
								size: 16,
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								layout: {
									name: "look",
									mangledName: "look",
									layoutMode: "wgsl-host-shareable-v1",
									type: {
										kind: "vector",
										width: 4,
										element: {
											kind: "scalar",
											name: "f32"
										}
									},
									align: 16,
									size: 16
								}
							}
						]
					},
					runtimeSized: !0
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "read-only-storage",
						hasDynamicOffset: !1
					}
				}
			}
		],
		entryPoints: [{
			name: "vs_main",
			mangledName: "vs_main",
			stage: "vertex",
			bindings: [
				{
					group: 0,
					binding: 0
				},
				{
					group: 0,
					binding: 1
				},
				{
					group: 0,
					binding: 2
				}
			],
			samplingPairs: [],
			inputs: []
		}, {
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [
			{
				name: "_vgsl_7f696524__Curve",
				mangledName: "_vgsl_57bafb03___vgsl_7f696524__Curve",
				members: [
					{
						name: "a",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "b",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_7f696524__VOut",
				mangledName: "_vgsl_57bafb03___vgsl_7f696524__VOut",
				members: [
					{
						name: "position",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "across",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "w",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "grow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "color",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "info",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_55a5f12b__Node",
				mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Node",
				members: [
					{
						name: "textPos",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "netPos",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "info",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "spin",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "cur",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "look",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			}
		],
		hostShareableLayouts: [
			{
				name: "scene",
				mangledName: "scene",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Scene"
				},
				align: 16,
				size: 144,
				members: [
					{
						name: "resolution",
						offset: 0,
						align: 8,
						size: 8,
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "resolution",
							mangledName: "resolution",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 8,
							size: 8
						}
					},
					{
						name: "aspect",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "aspect",
							mangledName: "aspect",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "focal",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "focal",
							mangledName: "focal",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "cam",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cam",
							mangledName: "cam",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "t",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "t",
							mangledName: "t",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "clock",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "clock",
							mangledName: "clock",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "morphT",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "morphT",
							mangledName: "morphT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "netT",
						offset: 44,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "netT",
							mangledName: "netT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "textFade",
						offset: 48,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "textFade",
							mangledName: "textFade",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "yaw",
						offset: 52,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "yaw",
							mangledName: "yaw",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pitch",
						offset: 56,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pitch",
							mangledName: "pitch",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "glow",
						offset: 60,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "glow",
							mangledName: "glow",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "count",
						offset: 64,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "count",
							mangledName: "count",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pulseRate",
						offset: 68,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pulseRate",
							mangledName: "pulseRate",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "fiberAlpha",
						offset: 72,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "fiberAlpha",
							mangledName: "fiberAlpha",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "gemScale",
						offset: 76,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "gemScale",
							mangledName: "gemScale",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "c0",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c0",
							mangledName: "c0",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c1",
						offset: 96,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c1",
							mangledName: "c1",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c2",
						offset: 112,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c2",
							mangledName: "c2",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c3",
						offset: 128,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c3",
							mangledName: "c3",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			{
				name: "curves",
				mangledName: "curves",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_7f696524__Curve",
						mangledName: "_vgsl_57bafb03___vgsl_7f696524__Curve"
					}
				},
				align: 16,
				stride: 48,
				element: {
					name: "curves[]",
					mangledName: "curves[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_7f696524__Curve",
						mangledName: "_vgsl_57bafb03___vgsl_7f696524__Curve"
					},
					align: 16,
					size: 48,
					members: [
						{
							name: "a",
							offset: 0,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "a",
								mangledName: "a",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "b",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "b",
								mangledName: "b",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "c",
							offset: 32,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "c",
								mangledName: "c",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						}
					]
				},
				runtimeSized: !0
			},
			{
				name: "nodes",
				mangledName: "nodes",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Node"
					}
				},
				align: 16,
				stride: 96,
				element: {
					name: "nodes[]",
					mangledName: "nodes[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_57bafb03___vgsl_55a5f12b__Node"
					},
					align: 16,
					size: 96,
					members: [
						{
							name: "textPos",
							offset: 0,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "textPos",
								mangledName: "textPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "netPos",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "netPos",
								mangledName: "netPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "info",
							offset: 32,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "info",
								mangledName: "info",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "spin",
							offset: 48,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "spin",
								mangledName: "spin",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "cur",
							offset: 64,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "cur",
								mangledName: "cur",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "look",
							offset: 80,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "look",
								mangledName: "look",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						}
					]
				},
				runtimeSized: !0
			}
		]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:8634ba5dfd45899c",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "ramp",
			resolvedName: "_vgsl_55a5f12b__ramp",
			parameterNames: ["s", "h"]
		},
		{
			name: "project",
			resolvedName: "_vgsl_55a5f12b__project",
			parameterNames: ["s", "p"]
		},
		{
			name: "pxPerUnit",
			resolvedName: "_vgsl_55a5f12b__pxPerUnit",
			parameterNames: ["s", "dz"]
		},
		{
			name: "hash11",
			resolvedName: "_vgsl_55a5f12b__hash11",
			parameterNames: ["x"]
		}
	]
}), Ll = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(Ll), e), Rl = /* @__PURE__ */ Ll({
	version: 2,
	wgsl: "// vgsl-module: src\\spark\\gems.wgsl\n// Every node is a small faceted crystal: an icosahedron, slightly stretched\r\n// per node, spinning slowly. Drawn additively with no depth test so the back\r\n// facets show through like glass. Facets shift hue with their normal, edges\r\n// glow, and grazing facets catch a rim light.\r\n\r\n         \r\n\r\n@group(0) @binding(0) var<uniform> scene: _vgsl_55a5f12b__Scene;\r\n@group(0) @binding(1) var<storage, read> nodes: array<_vgsl_55a5f12b__Node>;\r\n\r\nconst _vgsl_96fb2fad__PHI: f32 = 1.618034;\r\n\r\nfn _vgsl_96fb2fad__icoVert(i: u32) -> vec3f {\r\n  var v = array<vec3f, 12>(\r\n    vec3f(-1.0, _vgsl_96fb2fad__PHI, 0.0), vec3f(1.0, _vgsl_96fb2fad__PHI, 0.0), vec3f(-1.0, -_vgsl_96fb2fad__PHI, 0.0), vec3f(1.0, -_vgsl_96fb2fad__PHI, 0.0),\r\n    vec3f(0.0, -1.0, _vgsl_96fb2fad__PHI), vec3f(0.0, 1.0, _vgsl_96fb2fad__PHI), vec3f(0.0, -1.0, -_vgsl_96fb2fad__PHI), vec3f(0.0, 1.0, -_vgsl_96fb2fad__PHI),\r\n    vec3f(_vgsl_96fb2fad__PHI, 0.0, -1.0), vec3f(_vgsl_96fb2fad__PHI, 0.0, 1.0), vec3f(-_vgsl_96fb2fad__PHI, 0.0, -1.0), vec3f(-_vgsl_96fb2fad__PHI, 0.0, 1.0),\r\n  );\r\n  return normalize(v[i]);\r\n}\r\n\r\nfn _vgsl_96fb2fad__faceIndex(i: u32) -> u32 {\r\n  var f = array<u32, 60>(\r\n    0u, 11u, 5u, 0u, 5u, 1u, 0u, 1u, 7u, 0u, 7u, 10u, 0u, 10u, 11u,\r\n    1u, 5u, 9u, 5u, 11u, 4u, 11u, 10u, 2u, 10u, 7u, 6u, 7u, 1u, 8u,\r\n    3u, 9u, 4u, 3u, 4u, 2u, 3u, 2u, 6u, 3u, 6u, 8u, 3u, 8u, 9u,\r\n    4u, 9u, 5u, 2u, 4u, 11u, 6u, 2u, 10u, 8u, 6u, 7u, 9u, 8u, 1u,\r\n  );\r\n  return f[i];\r\n}\r\n\r\nfn _vgsl_96fb2fad__rotate(v: vec3f, axis: vec3f, a: f32) -> vec3f {\r\n  let c = cos(a); let s = sin(a);\r\n  return v * c + cross(axis, v) * s + axis * dot(axis, v) * (1.0 - c);\r\n}\r\n\r\nstruct _vgsl_96fb2fad__VOut {\r\n  @builtin(position) position: vec4f,\r\n  @location(0) bary: vec3f,\r\n  @location(1) @interpolate(flat) normal: vec3f,\r\n  @location(2) @interpolate(flat) look: vec4f,   // energy, hue, vis, role weight\r\n}\r\n\r\n@vertex fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> _vgsl_96fb2fad__VOut {\r\n  let n = nodes[instance];\r\n  var out: _vgsl_96fb2fad__VOut;\r\n  let size = n.look.x * scene.gemScale;\r\n  let C = _vgsl_55a5f12b__project(scene, n.cur.xyz);\r\n  if (n.look.w < 0.01 || C.z < 0.02 || size * _vgsl_55a5f12b__pxPerUnit(scene, C.z) < 0.8) {\r\n    out.position = vec4f(2.0, 2.0, 0.0, 1.0);\r\n    return out;\r\n  }\r\n  let face = vertex / 3u;\r\n  let corner = vertex % 3u;\r\n  let seed = n.spin.w;\r\n  let axis = normalize(n.spin.xyz + vec3f(1e-4));\r\n  let ang = scene.clock * (0.25 + seed * 0.5) + seed * 6.283;\r\n  let stretch = vec3f(1.0, 1.0 + seed * 0.35, 1.0 - seed * 0.15);\r\n  var p: array<vec3f, 3>;\r\n  for (var k = 0u; k < 3u; k++) {\r\n    p[k] = _vgsl_96fb2fad__rotate(_vgsl_96fb2fad__icoVert(_vgsl_96fb2fad__faceIndex(face * 3u + k)) * stretch, axis, ang);\r\n  }\r\n  let nrm = normalize(cross(p[1] - p[0], p[2] - p[0]));\r\n  let P = _vgsl_55a5f12b__project(scene, n.cur.xyz + p[corner] * size);\r\n  out.position = vec4f(P.xy, 0.0, 1.0);\r\n  var b = vec3f(0.0);\r\n  b[corner] = 1.0;\r\n  out.bary = b;\r\n  out.normal = nrm;\r\n  out.look = vec4f(n.cur.w, n.look.y, n.look.w, n.look.z);\r\n  return out;\r\n}\r\n\r\n@fragment fn fs_main(in: _vgsl_96fb2fad__VOut) -> @location(0) vec4f {\r\n  let n = in.normal;\r\n  let L = normalize(vec3f(-0.5, 0.7, -0.6));\r\n  let facing = abs(n.z);\r\n  let rim = pow(1.0 - facing, 2.0);\r\n  let lit = max(dot(n, L), 0.0);\r\n  // keep word gem facets purple; network gems shift hue freely as before\r\n  let hue = max(in.look.y + n.y * 0.14 + n.x * 0.07, mix(0.62, -1.0, in.look.w));\r\n  let col = _vgsl_55a5f12b__ramp(scene, hue);\r\n  let energy = in.look.x * in.look.z;\r\n  let edge = 1.0 - smoothstep(0.0, 0.08, min(in.bary.x, min(in.bary.y, in.bary.z)));\r\n  var light = col * energy * (0.1 + 0.32 * lit + 0.55 * rim);\r\n  light += mix(col, vec3f(1.0), 0.35) * energy * edge * 0.55;\r\n  return vec4f(light * 0.9, 1.0);\r\n}\n\n// vgsl-module: src\\spark\\common.wgsl\n// Shared by every spark shader: the per-frame scene uniform, the colour ramp\n// and the camera projection. Camera sits at cam.z (negative) looking down +z.\n\n struct _vgsl_55a5f12b__Scene {\n  resolution: vec2f,\n  aspect: f32,\n  focal: f32,\n  cam: vec4f,\n  t: f32,          // intro clock, seconds\n  clock: f32,      // live clock, wrapped\n  morphT: f32,     // seconds since the word started turning into the network\n  netT: f32,       // seconds since network fibres started growing\n  textFade: f32,\n  yaw: f32,\n  pitch: f32,\n  glow: f32,\n  count: u32,\n  pulseRate: f32,\n  fiberAlpha: f32,\n  gemScale: f32,\n  c0: vec4f,       // cyan\n  c1: vec4f,       // azure\n  c2: vec4f,       // violet\n  c3: vec4f,       // orchid\n}\n\n struct _vgsl_55a5f12b__Node {\n  textPos: vec4f,  // xyz, igniteTime\n  netPos: vec4f,   // xyz, morphDelay\n  info: vec4f,     // sizeText, sizeNet, hue, role\n  spin: vec4f,     // axis xyz, seed\n  cur: vec4f,      // xyz, energy\n  look: vec4f,     // size, hue, role weight, visibility\n}\n\n fn _vgsl_55a5f12b__ramp(s: _vgsl_55a5f12b__Scene, h: f32) -> vec3f {\n  let x = clamp(h, 0.0, 1.0) * 3.0;\n  if (x < 1.0) { return mix(s.c0.rgb, s.c1.rgb, x); }\n  if (x < 2.0) { return mix(s.c1.rgb, s.c2.rgb, x - 1.0); }\n  return mix(s.c2.rgb, s.c3.rgb, x - 2.0);\n}\n\n// ndc.xy and the distance in front of the camera.\n fn _vgsl_55a5f12b__project(s: _vgsl_55a5f12b__Scene, p: vec3f) -> vec3f {\n  let dz = p.z - s.cam.z;\n  let k = s.focal / max(dz, 1e-3);\n  return vec3f((p.x - s.cam.x) * k / s.aspect, (p.y - s.cam.y) * k, dz);\n}\n\n// Pixels per world unit at a given depth.\n fn _vgsl_55a5f12b__pxPerUnit(s: _vgsl_55a5f12b__Scene, dz: f32) -> f32 {\n  return s.focal / max(dz, 1e-3) * s.resolution.y * 0.5;\n}\n\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "scene",
			mangledName: "scene",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Scene"
			},
			kind: "buffer",
			addressSpace: "uniform",
			struct: {
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			layout: {
				name: "scene",
				mangledName: "scene",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Scene"
				},
				align: 16,
				size: 144,
				members: [
					{
						name: "resolution",
						offset: 0,
						align: 8,
						size: 8,
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "resolution",
							mangledName: "resolution",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 8,
							size: 8
						}
					},
					{
						name: "aspect",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "aspect",
							mangledName: "aspect",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "focal",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "focal",
							mangledName: "focal",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "cam",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cam",
							mangledName: "cam",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "t",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "t",
							mangledName: "t",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "clock",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "clock",
							mangledName: "clock",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "morphT",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "morphT",
							mangledName: "morphT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "netT",
						offset: 44,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "netT",
							mangledName: "netT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "textFade",
						offset: 48,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "textFade",
							mangledName: "textFade",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "yaw",
						offset: 52,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "yaw",
							mangledName: "yaw",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pitch",
						offset: 56,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pitch",
							mangledName: "pitch",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "glow",
						offset: 60,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "glow",
							mangledName: "glow",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "count",
						offset: 64,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "count",
							mangledName: "count",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pulseRate",
						offset: 68,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pulseRate",
							mangledName: "pulseRate",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "fiberAlpha",
						offset: 72,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "fiberAlpha",
							mangledName: "fiberAlpha",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "gemScale",
						offset: 76,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "gemScale",
							mangledName: "gemScale",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "c0",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c0",
							mangledName: "c0",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c1",
						offset: 96,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c1",
							mangledName: "c1",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c2",
						offset: 112,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c2",
							mangledName: "c2",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c3",
						offset: 128,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c3",
							mangledName: "c3",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "uniform",
					hasDynamicOffset: !1,
					minBindingSize: 144
				}
			}
		}, {
			group: 0,
			binding: 1,
			name: "nodes",
			mangledName: "nodes",
			type: {
				kind: "array",
				element: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Node"
				}
			},
			kind: "buffer",
			addressSpace: "storage",
			access: "read",
			layout: {
				name: "nodes",
				mangledName: "nodes",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Node"
					}
				},
				align: 16,
				stride: 96,
				element: {
					name: "nodes[]",
					mangledName: "nodes[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Node"
					},
					align: 16,
					size: 96,
					members: [
						{
							name: "textPos",
							offset: 0,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "textPos",
								mangledName: "textPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "netPos",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "netPos",
								mangledName: "netPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "info",
							offset: 32,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "info",
								mangledName: "info",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "spin",
							offset: 48,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "spin",
								mangledName: "spin",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "cur",
							offset: 64,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "cur",
								mangledName: "cur",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "look",
							offset: 80,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "look",
								mangledName: "look",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						}
					]
				},
				runtimeSized: !0
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "read-only-storage",
					hasDynamicOffset: !1
				}
			}
		}],
		entryPoints: [{
			name: "vs_main",
			mangledName: "vs_main",
			stage: "vertex",
			bindings: [{
				group: 0,
				binding: 0
			}, {
				group: 0,
				binding: 1
			}],
			samplingPairs: [],
			inputs: []
		}, {
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [{
				group: 0,
				binding: 0
			}],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [
			{
				name: "_vgsl_96fb2fad__VOut",
				mangledName: "_vgsl_ce213687___vgsl_96fb2fad__VOut",
				members: [
					{
						name: "position",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "bary",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "normal",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "look",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_55a5f12b__Node",
				mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Node",
				members: [
					{
						name: "textPos",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "netPos",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "info",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "spin",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "cur",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "look",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			}
		],
		hostShareableLayouts: [{
			name: "scene",
			mangledName: "scene",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Scene"
			},
			align: 16,
			size: 144,
			members: [
				{
					name: "resolution",
					offset: 0,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "resolution",
						mangledName: "resolution",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "aspect",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "aspect",
						mangledName: "aspect",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "focal",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "focal",
						mangledName: "focal",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "cam",
					offset: 16,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "cam",
						mangledName: "cam",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "t",
					offset: 32,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "t",
						mangledName: "t",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "clock",
					offset: 36,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "clock",
						mangledName: "clock",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "morphT",
					offset: 40,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "morphT",
						mangledName: "morphT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "netT",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "netT",
						mangledName: "netT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "textFade",
					offset: 48,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "textFade",
						mangledName: "textFade",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "yaw",
					offset: 52,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "yaw",
						mangledName: "yaw",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pitch",
					offset: 56,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pitch",
						mangledName: "pitch",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "glow",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "glow",
						mangledName: "glow",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "count",
					offset: 64,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "u32"
					},
					layout: {
						name: "count",
						mangledName: "count",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "u32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pulseRate",
					offset: 68,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pulseRate",
						mangledName: "pulseRate",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "fiberAlpha",
					offset: 72,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "fiberAlpha",
						mangledName: "fiberAlpha",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "gemScale",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "gemScale",
						mangledName: "gemScale",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "c0",
					offset: 80,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c0",
						mangledName: "c0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c1",
					offset: 96,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c1",
						mangledName: "c1",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c2",
					offset: 112,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c2",
						mangledName: "c2",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c3",
					offset: 128,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c3",
						mangledName: "c3",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				}
			]
		}, {
			name: "nodes",
			mangledName: "nodes",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "array",
				element: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Node"
				}
			},
			align: 16,
			stride: 96,
			element: {
				name: "nodes[]",
				mangledName: "nodes[]",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_ce213687___vgsl_55a5f12b__Node"
				},
				align: 16,
				size: 96,
				members: [
					{
						name: "textPos",
						offset: 0,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "textPos",
							mangledName: "textPos",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "netPos",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "netPos",
							mangledName: "netPos",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "info",
						offset: 32,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "info",
							mangledName: "info",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "spin",
						offset: 48,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "spin",
							mangledName: "spin",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "cur",
						offset: 64,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cur",
							mangledName: "cur",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "look",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "look",
							mangledName: "look",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			runtimeSized: !0
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:b917a33d75f83015",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "ramp",
			resolvedName: "_vgsl_55a5f12b__ramp",
			parameterNames: ["s", "h"]
		},
		{
			name: "project",
			resolvedName: "_vgsl_55a5f12b__project",
			parameterNames: ["s", "p"]
		},
		{
			name: "pxPerUnit",
			resolvedName: "_vgsl_55a5f12b__pxPerUnit",
			parameterNames: ["s", "dz"]
		}
	]
}), zl = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(zl), e), Bl = /* @__PURE__ */ zl({
	version: 2,
	wgsl: "// vgsl-module: src\\spark\\glows.wgsl\n// A soft light around every node, plus a hot core; this is what makes an\r\n// igniting node read as a spark before the bloom spreads it further.\r\n\r\n         \r\n\r\n@group(0) @binding(0) var<uniform> scene: _vgsl_55a5f12b__Scene;\r\n@group(0) @binding(1) var<storage, read> nodes: array<_vgsl_55a5f12b__Node>;\r\n\r\nstruct _vgsl_a8c5e2d4__VOut {\r\n  @builtin(position) position: vec4f,\r\n  @location(0) local: vec2f,\r\n  @location(1) @interpolate(flat) color: vec3f,\r\n  @location(2) @interpolate(flat) core: f32,\r\n}\r\n\r\n@vertex fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> _vgsl_a8c5e2d4__VOut {\r\n  var quad = array<vec2f, 6>(\r\n    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),\r\n    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),\r\n  );\r\n  let corner = quad[vertex];\r\n  let n = nodes[instance];\r\n  var out: _vgsl_a8c5e2d4__VOut;\r\n  let C = _vgsl_55a5f12b__project(scene, n.cur.xyz);\r\n  if (n.look.w < 0.01 || C.z < 0.02) {\r\n    out.position = vec4f(2.0, 2.0, 0.0, 1.0);\r\n    return out;\r\n  }\r\n  let ppu = _vgsl_55a5f12b__pxPerUnit(scene, C.z);\r\n  let sizePx = n.look.x * scene.gemScale * ppu;\r\n  let energy = n.cur.w * n.look.w;\r\n  let r = sizePx * (2.4 + scene.glow * 1.6) * (0.7 + 0.25 * min(energy, 3.0)) + 3.0;\r\n  out.position = vec4f(C.xy + corner * r / (scene.resolution * 0.5), 0.0, 1.0);\r\n  out.local = corner;\r\n  out.color = _vgsl_55a5f12b__ramp(scene, n.look.y) * energy;\r\n  // Big crystals get a tight core and a dimmer halo so their facets show.\r\n  out.core = clamp(min(sizePx * 0.4, 3.5) / r, 0.03, 0.5);\r\n  out.color *= 1.0 / (1.0 + sizePx / 14.0);\r\n  return out;\r\n}\r\n\r\n@fragment fn fs_main(in: _vgsl_a8c5e2d4__VOut) -> @location(0) vec4f {\r\n  let r2 = dot(in.local, in.local);\r\n  if (r2 > 1.0) { discard; }\r\n  let halo = exp(-r2 * 5.0) * 0.22;\r\n  let core = exp(-r2 / (in.core * in.core * 0.35)) * 0.9;\r\n  let light = in.color * halo + mix(in.color, vec3f(length(in.color)), 0.5) * core;\r\n  return vec4f(light, 1.0);\r\n}\n\n// vgsl-module: src\\spark\\common.wgsl\n// Shared by every spark shader: the per-frame scene uniform, the colour ramp\n// and the camera projection. Camera sits at cam.z (negative) looking down +z.\n\n struct _vgsl_55a5f12b__Scene {\n  resolution: vec2f,\n  aspect: f32,\n  focal: f32,\n  cam: vec4f,\n  t: f32,          // intro clock, seconds\n  clock: f32,      // live clock, wrapped\n  morphT: f32,     // seconds since the word started turning into the network\n  netT: f32,       // seconds since network fibres started growing\n  textFade: f32,\n  yaw: f32,\n  pitch: f32,\n  glow: f32,\n  count: u32,\n  pulseRate: f32,\n  fiberAlpha: f32,\n  gemScale: f32,\n  c0: vec4f,       // cyan\n  c1: vec4f,       // azure\n  c2: vec4f,       // violet\n  c3: vec4f,       // orchid\n}\n\n struct _vgsl_55a5f12b__Node {\n  textPos: vec4f,  // xyz, igniteTime\n  netPos: vec4f,   // xyz, morphDelay\n  info: vec4f,     // sizeText, sizeNet, hue, role\n  spin: vec4f,     // axis xyz, seed\n  cur: vec4f,      // xyz, energy\n  look: vec4f,     // size, hue, role weight, visibility\n}\n\n fn _vgsl_55a5f12b__ramp(s: _vgsl_55a5f12b__Scene, h: f32) -> vec3f {\n  let x = clamp(h, 0.0, 1.0) * 3.0;\n  if (x < 1.0) { return mix(s.c0.rgb, s.c1.rgb, x); }\n  if (x < 2.0) { return mix(s.c1.rgb, s.c2.rgb, x - 1.0); }\n  return mix(s.c2.rgb, s.c3.rgb, x - 2.0);\n}\n\n// ndc.xy and the distance in front of the camera.\n fn _vgsl_55a5f12b__project(s: _vgsl_55a5f12b__Scene, p: vec3f) -> vec3f {\n  let dz = p.z - s.cam.z;\n  let k = s.focal / max(dz, 1e-3);\n  return vec3f((p.x - s.cam.x) * k / s.aspect, (p.y - s.cam.y) * k, dz);\n}\n\n// Pixels per world unit at a given depth.\n fn _vgsl_55a5f12b__pxPerUnit(s: _vgsl_55a5f12b__Scene, dz: f32) -> f32 {\n  return s.focal / max(dz, 1e-3) * s.resolution.y * 0.5;\n}\n\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "scene",
			mangledName: "scene",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Scene"
			},
			kind: "buffer",
			addressSpace: "uniform",
			struct: {
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			layout: {
				name: "scene",
				mangledName: "scene",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Scene"
				},
				align: 16,
				size: 144,
				members: [
					{
						name: "resolution",
						offset: 0,
						align: 8,
						size: 8,
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "resolution",
							mangledName: "resolution",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 8,
							size: 8
						}
					},
					{
						name: "aspect",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "aspect",
							mangledName: "aspect",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "focal",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "focal",
							mangledName: "focal",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "cam",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cam",
							mangledName: "cam",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "t",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "t",
							mangledName: "t",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "clock",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "clock",
							mangledName: "clock",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "morphT",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "morphT",
							mangledName: "morphT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "netT",
						offset: 44,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "netT",
							mangledName: "netT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "textFade",
						offset: 48,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "textFade",
							mangledName: "textFade",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "yaw",
						offset: 52,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "yaw",
							mangledName: "yaw",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pitch",
						offset: 56,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pitch",
							mangledName: "pitch",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "glow",
						offset: 60,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "glow",
							mangledName: "glow",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "count",
						offset: 64,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "count",
							mangledName: "count",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pulseRate",
						offset: 68,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pulseRate",
							mangledName: "pulseRate",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "fiberAlpha",
						offset: 72,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "fiberAlpha",
							mangledName: "fiberAlpha",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "gemScale",
						offset: 76,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "gemScale",
							mangledName: "gemScale",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "c0",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c0",
							mangledName: "c0",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c1",
						offset: 96,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c1",
							mangledName: "c1",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c2",
						offset: 112,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c2",
							mangledName: "c2",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c3",
						offset: 128,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c3",
							mangledName: "c3",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "uniform",
					hasDynamicOffset: !1,
					minBindingSize: 144
				}
			}
		}, {
			group: 0,
			binding: 1,
			name: "nodes",
			mangledName: "nodes",
			type: {
				kind: "array",
				element: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Node"
				}
			},
			kind: "buffer",
			addressSpace: "storage",
			access: "read",
			layout: {
				name: "nodes",
				mangledName: "nodes",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Node"
					}
				},
				align: 16,
				stride: 96,
				element: {
					name: "nodes[]",
					mangledName: "nodes[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_55a5f12b__Node",
						mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Node"
					},
					align: 16,
					size: 96,
					members: [
						{
							name: "textPos",
							offset: 0,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "textPos",
								mangledName: "textPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "netPos",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "netPos",
								mangledName: "netPos",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "info",
							offset: 32,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "info",
								mangledName: "info",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "spin",
							offset: 48,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "spin",
								mangledName: "spin",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "cur",
							offset: 64,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "cur",
								mangledName: "cur",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "look",
							offset: 80,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "look",
								mangledName: "look",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						}
					]
				},
				runtimeSized: !0
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "read-only-storage",
					hasDynamicOffset: !1
				}
			}
		}],
		entryPoints: [{
			name: "vs_main",
			mangledName: "vs_main",
			stage: "vertex",
			bindings: [{
				group: 0,
				binding: 0
			}, {
				group: 0,
				binding: 1
			}],
			samplingPairs: [],
			inputs: []
		}, {
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [
			{
				name: "_vgsl_a8c5e2d4__VOut",
				mangledName: "_vgsl_7268cdd6___vgsl_a8c5e2d4__VOut",
				members: [
					{
						name: "position",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "local",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "color",
						type: {
							kind: "vector",
							width: 3,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "core",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}
				]
			},
			{
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			{
				name: "_vgsl_55a5f12b__Node",
				mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Node",
				members: [
					{
						name: "textPos",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "netPos",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "info",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "spin",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "cur",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "look",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			}
		],
		hostShareableLayouts: [{
			name: "scene",
			mangledName: "scene",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Scene"
			},
			align: 16,
			size: 144,
			members: [
				{
					name: "resolution",
					offset: 0,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "resolution",
						mangledName: "resolution",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "aspect",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "aspect",
						mangledName: "aspect",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "focal",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "focal",
						mangledName: "focal",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "cam",
					offset: 16,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "cam",
						mangledName: "cam",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "t",
					offset: 32,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "t",
						mangledName: "t",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "clock",
					offset: 36,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "clock",
						mangledName: "clock",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "morphT",
					offset: 40,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "morphT",
						mangledName: "morphT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "netT",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "netT",
						mangledName: "netT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "textFade",
					offset: 48,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "textFade",
						mangledName: "textFade",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "yaw",
					offset: 52,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "yaw",
						mangledName: "yaw",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pitch",
					offset: 56,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pitch",
						mangledName: "pitch",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "glow",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "glow",
						mangledName: "glow",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "count",
					offset: 64,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "u32"
					},
					layout: {
						name: "count",
						mangledName: "count",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "u32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pulseRate",
					offset: 68,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pulseRate",
						mangledName: "pulseRate",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "fiberAlpha",
					offset: 72,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "fiberAlpha",
						mangledName: "fiberAlpha",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "gemScale",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "gemScale",
						mangledName: "gemScale",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "c0",
					offset: 80,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c0",
						mangledName: "c0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c1",
					offset: 96,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c1",
						mangledName: "c1",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c2",
					offset: 112,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c2",
						mangledName: "c2",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c3",
					offset: 128,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c3",
						mangledName: "c3",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				}
			]
		}, {
			name: "nodes",
			mangledName: "nodes",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "array",
				element: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Node"
				}
			},
			align: 16,
			stride: 96,
			element: {
				name: "nodes[]",
				mangledName: "nodes[]",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Node",
					mangledName: "_vgsl_7268cdd6___vgsl_55a5f12b__Node"
				},
				align: 16,
				size: 96,
				members: [
					{
						name: "textPos",
						offset: 0,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "textPos",
							mangledName: "textPos",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "netPos",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "netPos",
							mangledName: "netPos",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "info",
						offset: 32,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "info",
							mangledName: "info",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "spin",
						offset: 48,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "spin",
							mangledName: "spin",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "cur",
						offset: 64,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cur",
							mangledName: "cur",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "look",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "look",
							mangledName: "look",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			runtimeSized: !0
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:4651cca8106afe36",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [
		{
			name: "ramp",
			resolvedName: "_vgsl_55a5f12b__ramp",
			parameterNames: ["s", "h"]
		},
		{
			name: "project",
			resolvedName: "_vgsl_55a5f12b__project",
			parameterNames: ["s", "p"]
		},
		{
			name: "pxPerUnit",
			resolvedName: "_vgsl_55a5f12b__pxPerUnit",
			parameterNames: ["s", "dz"]
		}
	]
}), Vl = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(Vl), e), Hl = /* @__PURE__ */ Vl({
	version: 2,
	wgsl: "// vgsl-module: src\\spark\\dust.wgsl\n// A deep field of faint motes. Some sit in front of the word, so the\n// pull-back has parallax.\n\n       \n\n@group(0) @binding(0) var<uniform> scene: _vgsl_55a5f12b__Scene;\n@group(0) @binding(1) var<storage, read> dust: array<vec4f>;\n\nstruct _vgsl_41901b5a__VOut {\n  @builtin(position) position: vec4f,\n  @location(0) local: vec2f,\n  @location(1) @interpolate(flat) color: vec3f,\n}\n\n@vertex fn vs_main(@builtin(vertex_index) vertex: u32, @builtin(instance_index) instance: u32) -> _vgsl_41901b5a__VOut {\n  var quad = array<vec2f, 6>(\n    vec2f(-1.0, -1.0), vec2f(1.0, -1.0), vec2f(-1.0, 1.0),\n    vec2f(-1.0, 1.0), vec2f(1.0, -1.0), vec2f(1.0, 1.0),\n  );\n  let corner = quad[vertex];\n  let d = dust[instance];\n  var out: _vgsl_41901b5a__VOut;\n  let C = _vgsl_55a5f12b__project(scene, d.xyz);\n  if (C.z < 0.03) {\n    out.position = vec4f(2.0, 2.0, 0.0, 1.0);\n    return out;\n  }\n  let seed = d.w;\n  let near = clamp(0.5 / C.z, 0.0, 3.0);\n  let r = 1.1 + near * 1.6 + seed * 0.8;\n  let tw = 0.6 + 0.4 * sin(scene.clock * (0.6 + seed * 1.8) + seed * 70.0);\n  let fadeIn = smoothstep(0.0, 3.0, scene.t);\n  out.position = vec4f(C.xy + corner * r / (scene.resolution * 0.5), 0.0, 1.0);\n  out.local = corner;\n  out.color = _vgsl_55a5f12b__ramp(scene, seed) * (0.05 + 0.12 * seed) * tw * fadeIn * (0.6 + 0.4 * min(near, 1.0));\n  return out;\n}\n\n@fragment fn fs_main(in: _vgsl_41901b5a__VOut) -> @location(0) vec4f {\n  let r2 = dot(in.local, in.local);\n  if (r2 > 1.0) { discard; }\n  return vec4f(in.color * exp(-r2 * 4.0), 1.0);\n}\n\n// vgsl-module: src\\spark\\common.wgsl\n// Shared by every spark shader: the per-frame scene uniform, the colour ramp\n// and the camera projection. Camera sits at cam.z (negative) looking down +z.\n\n struct _vgsl_55a5f12b__Scene {\n  resolution: vec2f,\n  aspect: f32,\n  focal: f32,\n  cam: vec4f,\n  t: f32,          // intro clock, seconds\n  clock: f32,      // live clock, wrapped\n  morphT: f32,     // seconds since the word started turning into the network\n  netT: f32,       // seconds since network fibres started growing\n  textFade: f32,\n  yaw: f32,\n  pitch: f32,\n  glow: f32,\n  count: u32,\n  pulseRate: f32,\n  fiberAlpha: f32,\n  gemScale: f32,\n  c0: vec4f,       // cyan\n  c1: vec4f,       // azure\n  c2: vec4f,       // violet\n  c3: vec4f,       // orchid\n}\n\n \n\n fn _vgsl_55a5f12b__ramp(s: _vgsl_55a5f12b__Scene, h: f32) -> vec3f {\n  let x = clamp(h, 0.0, 1.0) * 3.0;\n  if (x < 1.0) { return mix(s.c0.rgb, s.c1.rgb, x); }\n  if (x < 2.0) { return mix(s.c1.rgb, s.c2.rgb, x - 1.0); }\n  return mix(s.c2.rgb, s.c3.rgb, x - 2.0);\n}\n\n// ndc.xy and the distance in front of the camera.\n fn _vgsl_55a5f12b__project(s: _vgsl_55a5f12b__Scene, p: vec3f) -> vec3f {\n  let dz = p.z - s.cam.z;\n  let k = s.focal / max(dz, 1e-3);\n  return vec3f((p.x - s.cam.x) * k / s.aspect, (p.y - s.cam.y) * k, dz);\n}\n\n// Pixels per world unit at a given depth.\n \n\n \n",
	reflection: {
		bindings: [{
			group: 0,
			binding: 0,
			name: "scene",
			mangledName: "scene",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_c5d469e5___vgsl_55a5f12b__Scene"
			},
			kind: "buffer",
			addressSpace: "uniform",
			struct: {
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_c5d469e5___vgsl_55a5f12b__Scene",
				members: [
					{
						name: "resolution",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "aspect",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "focal",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "cam",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "t",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "clock",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "morphT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "netT",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "textFade",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "yaw",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "pitch",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "glow",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "count",
						type: {
							kind: "scalar",
							name: "u32"
						}
					},
					{
						name: "pulseRate",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "fiberAlpha",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "gemScale",
						type: {
							kind: "scalar",
							name: "f32"
						}
					},
					{
						name: "c0",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c2",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					},
					{
						name: "c3",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						}
					}
				]
			},
			layout: {
				name: "scene",
				mangledName: "scene",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "identifier",
					name: "_vgsl_55a5f12b__Scene",
					mangledName: "_vgsl_c5d469e5___vgsl_55a5f12b__Scene"
				},
				align: 16,
				size: 144,
				members: [
					{
						name: "resolution",
						offset: 0,
						align: 8,
						size: 8,
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "resolution",
							mangledName: "resolution",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 8,
							size: 8
						}
					},
					{
						name: "aspect",
						offset: 8,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "aspect",
							mangledName: "aspect",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "focal",
						offset: 12,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "focal",
							mangledName: "focal",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "cam",
						offset: 16,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "cam",
							mangledName: "cam",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "t",
						offset: 32,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "t",
							mangledName: "t",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "clock",
						offset: 36,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "clock",
							mangledName: "clock",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "morphT",
						offset: 40,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "morphT",
							mangledName: "morphT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "netT",
						offset: 44,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "netT",
							mangledName: "netT",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "textFade",
						offset: 48,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "textFade",
							mangledName: "textFade",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "yaw",
						offset: 52,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "yaw",
							mangledName: "yaw",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pitch",
						offset: 56,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pitch",
							mangledName: "pitch",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "glow",
						offset: 60,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "glow",
							mangledName: "glow",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "count",
						offset: 64,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "u32"
						},
						layout: {
							name: "count",
							mangledName: "count",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "u32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "pulseRate",
						offset: 68,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "pulseRate",
							mangledName: "pulseRate",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "fiberAlpha",
						offset: 72,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "fiberAlpha",
							mangledName: "fiberAlpha",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "gemScale",
						offset: 76,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "gemScale",
							mangledName: "gemScale",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					},
					{
						name: "c0",
						offset: 80,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c0",
							mangledName: "c0",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c1",
						offset: 96,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c1",
							mangledName: "c1",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c2",
						offset: 112,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c2",
							mangledName: "c2",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					},
					{
						name: "c3",
						offset: 128,
						align: 16,
						size: 16,
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						layout: {
							name: "c3",
							mangledName: "c3",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							align: 16,
							size: 16
						}
					}
				]
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "uniform",
					hasDynamicOffset: !1,
					minBindingSize: 144
				}
			}
		}, {
			group: 0,
			binding: 1,
			name: "dust",
			mangledName: "dust",
			type: {
				kind: "array",
				element: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			},
			kind: "buffer",
			addressSpace: "storage",
			access: "read",
			layout: {
				name: "dust",
				mangledName: "dust",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "array",
					element: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				align: 16,
				stride: 16,
				element: {
					name: "dust[]",
					mangledName: "dust[]",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					align: 16,
					size: 16
				},
				runtimeSized: !0
			},
			bindingLayout: {
				kind: "buffer",
				buffer: {
					type: "read-only-storage",
					hasDynamicOffset: !1
				}
			}
		}],
		entryPoints: [{
			name: "vs_main",
			mangledName: "vs_main",
			stage: "vertex",
			bindings: [{
				group: 0,
				binding: 0
			}, {
				group: 0,
				binding: 1
			}],
			samplingPairs: [],
			inputs: []
		}, {
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [],
			samplingPairs: []
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_41901b5a__VOut",
			mangledName: "_vgsl_c5d469e5___vgsl_41901b5a__VOut",
			members: [
				{
					name: "position",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "local",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "color",
					type: {
						kind: "vector",
						width: 3,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				}
			]
		}, {
			name: "_vgsl_55a5f12b__Scene",
			mangledName: "_vgsl_c5d469e5___vgsl_55a5f12b__Scene",
			members: [
				{
					name: "resolution",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "aspect",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "focal",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "cam",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "t",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "clock",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "morphT",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "netT",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "textFade",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "yaw",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "pitch",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "glow",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "count",
					type: {
						kind: "scalar",
						name: "u32"
					}
				},
				{
					name: "pulseRate",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "fiberAlpha",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "gemScale",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "c0",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "c1",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "c2",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "c3",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "scene",
			mangledName: "scene",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_55a5f12b__Scene",
				mangledName: "_vgsl_c5d469e5___vgsl_55a5f12b__Scene"
			},
			align: 16,
			size: 144,
			members: [
				{
					name: "resolution",
					offset: 0,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "resolution",
						mangledName: "resolution",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "aspect",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "aspect",
						mangledName: "aspect",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "focal",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "focal",
						mangledName: "focal",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "cam",
					offset: 16,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "cam",
						mangledName: "cam",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "t",
					offset: 32,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "t",
						mangledName: "t",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "clock",
					offset: 36,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "clock",
						mangledName: "clock",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "morphT",
					offset: 40,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "morphT",
						mangledName: "morphT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "netT",
					offset: 44,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "netT",
						mangledName: "netT",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "textFade",
					offset: 48,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "textFade",
						mangledName: "textFade",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "yaw",
					offset: 52,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "yaw",
						mangledName: "yaw",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pitch",
					offset: 56,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pitch",
						mangledName: "pitch",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "glow",
					offset: 60,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "glow",
						mangledName: "glow",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "count",
					offset: 64,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "u32"
					},
					layout: {
						name: "count",
						mangledName: "count",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "u32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "pulseRate",
					offset: 68,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "pulseRate",
						mangledName: "pulseRate",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "fiberAlpha",
					offset: 72,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "fiberAlpha",
						mangledName: "fiberAlpha",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "gemScale",
					offset: 76,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "gemScale",
						mangledName: "gemScale",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "c0",
					offset: 80,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c0",
						mangledName: "c0",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c1",
					offset: 96,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c1",
						mangledName: "c1",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c2",
					offset: 112,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c2",
						mangledName: "c2",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "c3",
					offset: 128,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "c3",
						mangledName: "c3",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				}
			]
		}, {
			name: "dust",
			mangledName: "dust",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "array",
				element: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				}
			},
			align: 16,
			stride: 16,
			element: {
				name: "dust[]",
				mangledName: "dust[]",
				layoutMode: "wgsl-host-shareable-v1",
				type: {
					kind: "vector",
					width: 4,
					element: {
						kind: "scalar",
						name: "f32"
					}
				},
				align: 16,
				size: 16
			},
			runtimeSized: !0
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:0e7ae8caad329809",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "ramp",
		resolvedName: "_vgsl_55a5f12b__ramp",
		parameterNames: ["s", "h"]
	}, {
		name: "project",
		resolvedName: "_vgsl_55a5f12b__project",
		parameterNames: ["s", "p"]
	}]
}), Ul = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(Ul), e), Wl = /* @__PURE__ */ Ul({
	version: 2,
	wgsl: "// vgsl-module: src\\spark\\composite.wgsl\n// Deep navy ground with a drifting purple nebula and fine stars, the scene,\n// two bloom levels, ACES, vignette, grain.\n\n     \n\nstruct _vgsl_2c04f9c2__Params {\n  aspect: f32,\n  time: f32,\n  bloom: f32,\n  exposure: f32,\n  ground: vec4f,\n  groundEdge: vec4f,\n  fog: f32,      // nebula strength, 0 turns it off\n  fogIn: f32,    // 0..1, fades the nebula in during the intro\n  zoom: f32,     // log of camera distance relative to the word framing; the nebula recedes as it grows\n}\n\n@group(0) @binding(0) var scene: texture_2d<f32>;\n@group(0) @binding(1) var bloomNear: texture_2d<f32>;\n@group(0) @binding(2) var bloomFar: texture_2d<f32>;\n@group(0) @binding(3) var samp: sampler;\n@group(0) @binding(4) var<uniform> params: _vgsl_2c04f9c2__Params;\n\nfn _vgsl_2c04f9c2__hash2(q: vec2f) -> f32 {\n  var p = fract(q * vec2f(123.34, 456.21));\n  p += dot(p, p + 45.32);\n  return fract(p.x * p.y);\n}\n\nfn _vgsl_2c04f9c2__vnoise(p: vec2f) -> f32 {\n  let i = floor(p);\n  var f = fract(p);\n  f = f * f * (3.0 - 2.0 * f);\n  return mix(mix(_vgsl_2c04f9c2__hash2(i), _vgsl_2c04f9c2__hash2(i + vec2f(1.0, 0.0)), f.x), mix(_vgsl_2c04f9c2__hash2(i + vec2f(0.0, 1.0)), _vgsl_2c04f9c2__hash2(i + vec2f(1.0, 1.0)), f.x), f.y);\n}\n\nfn _vgsl_2c04f9c2__fbm(q: vec2f) -> f32 {\n  var p = q;\n  var v = 0.0;\n  var a = 0.5;\n  let m = mat2x2f(1.6, 1.2, -1.2, 1.6);\n  for (var i = 0; i < 5; i++) { v += a * _vgsl_2c04f9c2__vnoise(p); p = m * p; a *= 0.5; }\n  return v;\n}\n\nfn _vgsl_2c04f9c2__stars(fc: vec2f, cell: f32, thr: f32, size: f32, t: f32) -> f32 {\n  let id = floor(fc / cell);\n  let f = fract(fc / cell);\n  let h = _vgsl_2c04f9c2__hash2(id);\n  if (h < thr) { return 0.0; }\n  let pos = vec2f(_vgsl_2c04f9c2__hash2(id + 1.7), _vgsl_2c04f9c2__hash2(id + 3.1)) * 0.8 + 0.1;\n  let d = length((f - pos) * cell);\n  let tw = 0.55 + 0.45 * sin(t * (0.5 + 1.8 * _vgsl_2c04f9c2__hash2(id + 5.0)) + h * 40.0);\n  return smoothstep(size, 0.0, d) * tw * (0.4 + 0.6 * (h - thr) / (1.0 - thr));\n}\n\nfn _vgsl_2c04f9c2__nebula(c: vec2f, pix: vec2f) -> vec3f {\n  // y up, and a slow zoom so the fog falls away behind the pull-back\n  let p = vec2f(c.x, -c.y) * exp(-params.zoom * 0.22);\n  let s = params.time * 0.018;\n  let q = vec2f(_vgsl_2c04f9c2__fbm(p * 1.1 + vec2f(0.0, s)), _vgsl_2c04f9c2__fbm(p * 1.1 + vec2f(5.2, 1.3) - s));\n  let r = vec2f(_vgsl_2c04f9c2__fbm(p * 1.2 + 2.0 * q + vec2f(1.7, 9.2) + s * 1.3), _vgsl_2c04f9c2__fbm(p * 1.2 + 2.0 * q + vec2f(8.3, 2.8)));\n  let f = _vgsl_2c04f9c2__fbm(p * 1.3 + 2.2 * r);\n  // fog gathers in a soft wavy band across the middle, thinning above and below\n  let band = exp(-pow((p.y - 0.02 - 0.12 * sin(p.x * 1.8 + 0.8)) / 0.5, 2.0));\n  let amt = params.fog * params.fogIn;\n  let d = smoothstep(0.24, 0.7, f) * band * amt;\n  var col = vec3f(0.03, 0.05, 0.16) * smoothstep(0.1, -0.55, p.y) * amt;\n  let fogc = mix(vec3f(0.34, 0.12, 0.62), vec3f(0.62, 0.26, 0.86), smoothstep(0.4, 0.8, f));\n  let e = fogc * d * 2.6 + vec3f(1.0, 0.58, 0.46) * pow(d, 3.0) * 2.2;\n  col += (1.0 - exp(-e)) * 0.92;\n  let st = _vgsl_2c04f9c2__stars(pix, 14.0, 0.93, 1.1, params.time) * 0.6 + _vgsl_2c04f9c2__stars(pix + 31.0, 41.0, 0.94, 1.8, params.time);\n  col += vec3f(0.92, 0.88, 1.0) * st * (1.0 - 0.75 * d) * params.fogIn;\n  return col;\n}\n\n@fragment fn fs_main(@builtin(position) pos: vec4f, @location(0) uv: vec2f) -> @location(0) vec4f {\n  let c = (uv - 0.5) * vec2f(params.aspect, 1.0);\n  let s = textureSampleLevel(scene, samp, uv, 0.0).rgb;\n  let near = textureSampleLevel(bloomNear, samp, uv, 0.0).rgb;\n  let far = textureSampleLevel(bloomFar, samp, uv, 0.0).rgb;\n  var light = _vgsl_8a3c8db7__tonemapAces((s + (near * 0.9 + far * 1.5) * params.bloom) * params.exposure);\n  var g = mix(params.ground.rgb, params.groundEdge.rgb, smoothstep(0.0, 1.0, length(c) * 0.9));\n  if (params.fog > 0.0) { g = 1.0 - (1.0 - g) * (1.0 - clamp(_vgsl_2c04f9c2__nebula(c, pos.xy), vec3f(0.0), vec3f(1.0))); }\n  light = 1.0 - (1.0 - light) * (1.0 - g);\n  light *= 1.0 - smoothstep(0.55, 1.25, length(c)) * 0.45;\n  let gr = fract(sin(dot(uv * 1000.0 + params.time, vec2f(12.9898, 78.233))) * 43758.5453) - 0.5;\n  return vec4f(light + gr * 0.012, 1.0);\n}\n\n// vgsl-module: node_modules\\@vgpu\\wgsl-std\\src\\color\\index.wgsl\n\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n fn _vgsl_8a3c8db7__tonemapAces(value: vec3f) -> vec3f {\n  let a = 2.51;\n  let b = 0.03;\n  let c = 2.43;\n  let d = 0.59;\n  let e = 0.14;\n  return clamp((value * (a * value + b)) / (value * (c * value + d) + e), vec3f(0.0), vec3f(1.0));\n}\n\n \n\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "scene",
				mangledName: "scene",
				type: {
					kind: "texture",
					textureKind: "texture_2d",
					dimension: "2d",
					sampleType: {
						kind: "scalar",
						name: "f32"
					}
				},
				kind: "texture",
				bindingLayout: {
					kind: "texture",
					texture: {
						sampleType: "unfilterable-float",
						viewDimension: "2d",
						multisampled: !1
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "bloomNear",
				mangledName: "bloomNear",
				type: {
					kind: "texture",
					textureKind: "texture_2d",
					dimension: "2d",
					sampleType: {
						kind: "scalar",
						name: "f32"
					}
				},
				kind: "texture",
				bindingLayout: {
					kind: "texture",
					texture: {
						sampleType: "unfilterable-float",
						viewDimension: "2d",
						multisampled: !1
					}
				}
			},
			{
				group: 0,
				binding: 2,
				name: "bloomFar",
				mangledName: "bloomFar",
				type: {
					kind: "texture",
					textureKind: "texture_2d",
					dimension: "2d",
					sampleType: {
						kind: "scalar",
						name: "f32"
					}
				},
				kind: "texture",
				bindingLayout: {
					kind: "texture",
					texture: {
						sampleType: "unfilterable-float",
						viewDimension: "2d",
						multisampled: !1
					}
				}
			},
			{
				group: 0,
				binding: 3,
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 4,
				name: "params",
				mangledName: "params",
				type: {
					kind: "identifier",
					name: "_vgsl_2c04f9c2__Params",
					mangledName: "_vgsl_0e1c0eae___vgsl_2c04f9c2__Params"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_2c04f9c2__Params",
					mangledName: "_vgsl_0e1c0eae___vgsl_2c04f9c2__Params",
					members: [
						{
							name: "aspect",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "time",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "bloom",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "exposure",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "ground",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "groundEdge",
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "fog",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "fogIn",
							type: {
								kind: "scalar",
								name: "f32"
							}
						},
						{
							name: "zoom",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "params",
					mangledName: "params",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_2c04f9c2__Params",
						mangledName: "_vgsl_0e1c0eae___vgsl_2c04f9c2__Params"
					},
					align: 16,
					size: 64,
					members: [
						{
							name: "aspect",
							offset: 0,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "aspect",
								mangledName: "aspect",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "time",
							offset: 4,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "time",
								mangledName: "time",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "bloom",
							offset: 8,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "bloom",
								mangledName: "bloom",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "exposure",
							offset: 12,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "exposure",
								mangledName: "exposure",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "ground",
							offset: 16,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "ground",
								mangledName: "ground",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "groundEdge",
							offset: 32,
							align: 16,
							size: 16,
							type: {
								kind: "vector",
								width: 4,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "groundEdge",
								mangledName: "groundEdge",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 4,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 16,
								size: 16
							}
						},
						{
							name: "fog",
							offset: 48,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "fog",
								mangledName: "fog",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "fogIn",
							offset: 52,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "fogIn",
								mangledName: "fogIn",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						},
						{
							name: "zoom",
							offset: 56,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "zoom",
								mangledName: "zoom",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						}
					]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 64
					}
				}
			}
		],
		entryPoints: [{
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [
				{
					group: 0,
					binding: 0
				},
				{
					group: 0,
					binding: 1
				},
				{
					group: 0,
					binding: 2
				},
				{
					group: 0,
					binding: 3
				},
				{
					group: 0,
					binding: 4
				}
			],
			samplingPairs: [
				{
					texture: {
						group: 0,
						binding: 0
					},
					sampler: {
						group: 0,
						binding: 3
					},
					mode: "filtering"
				},
				{
					texture: {
						group: 0,
						binding: 1
					},
					sampler: {
						group: 0,
						binding: 3
					},
					mode: "filtering"
				},
				{
					texture: {
						group: 0,
						binding: 2
					},
					sampler: {
						group: 0,
						binding: 3
					},
					mode: "filtering"
				}
			]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_2c04f9c2__Params",
			mangledName: "_vgsl_0e1c0eae___vgsl_2c04f9c2__Params",
			members: [
				{
					name: "aspect",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "time",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "bloom",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "exposure",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "ground",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "groundEdge",
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "fog",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "fogIn",
					type: {
						kind: "scalar",
						name: "f32"
					}
				},
				{
					name: "zoom",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "params",
			mangledName: "params",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_2c04f9c2__Params",
				mangledName: "_vgsl_0e1c0eae___vgsl_2c04f9c2__Params"
			},
			align: 16,
			size: 64,
			members: [
				{
					name: "aspect",
					offset: 0,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "aspect",
						mangledName: "aspect",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "time",
					offset: 4,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "time",
						mangledName: "time",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "bloom",
					offset: 8,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "bloom",
						mangledName: "bloom",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "exposure",
					offset: 12,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "exposure",
						mangledName: "exposure",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "ground",
					offset: 16,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "ground",
						mangledName: "ground",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "groundEdge",
					offset: 32,
					align: 16,
					size: 16,
					type: {
						kind: "vector",
						width: 4,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "groundEdge",
						mangledName: "groundEdge",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 4,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 16,
						size: 16
					}
				},
				{
					name: "fog",
					offset: 48,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "fog",
						mangledName: "fog",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "fogIn",
					offset: 52,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "fogIn",
						mangledName: "fogIn",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				},
				{
					name: "zoom",
					offset: 56,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "zoom",
						mangledName: "zoom",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				}
			]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:af6ce5e1fda9c2af",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "tonemapAces",
		resolvedName: "_vgsl_8a3c8db7__tonemapAces",
		parameterNames: ["value"]
	}]
}), Gl = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(Gl), e), Kl = /* @__PURE__ */ Gl({
	version: 2,
	wgsl: "// vgsl-module: src\\bright.wgsl\n// Bloom bright pass. The threshold sits low (0.08) so every star contributes a\n// little glow and the hero stars a lot; rendering into a half-resolution target\n// with a linear sampler doubles as the first downsample.\n\n     \n\nstruct _vgsl_87b456d9__Bright {\n  threshold: f32,\n  smoothing: f32,\n}\n\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\n@group(0) @binding(2) var<uniform> bright: _vgsl_87b456d9__Bright;\n\n@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let color = textureSampleLevel(src, samp, uv, 0.0).rgb;\n  let weight = smoothstep(bright.threshold, bright.threshold + bright.smoothing, _vgsl_8a3c8db7__luminance(color));\n  return vec4f(color * weight, 1.0);\n}\n\n// vgsl-module: node_modules\\@vgpu\\wgsl-std\\src\\color\\index.wgsl\nfn _vgsl_8a3c8db7__luminance(value: vec3f) -> f32 {\n  return dot(value, vec3f(0.2126, 0.7152, 0.0722));\n}\n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n\n \n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "src",
				mangledName: "src",
				type: {
					kind: "texture",
					textureKind: "texture_2d",
					dimension: "2d",
					sampleType: {
						kind: "scalar",
						name: "f32"
					}
				},
				kind: "texture",
				bindingLayout: {
					kind: "texture",
					texture: {
						sampleType: "unfilterable-float",
						viewDimension: "2d",
						multisampled: !1
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 2,
				name: "bright",
				mangledName: "bright",
				type: {
					kind: "identifier",
					name: "_vgsl_87b456d9__Bright",
					mangledName: "_vgsl_86d9c993___vgsl_87b456d9__Bright"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "_vgsl_87b456d9__Bright",
					mangledName: "_vgsl_86d9c993___vgsl_87b456d9__Bright",
					members: [{
						name: "threshold",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}, {
						name: "smoothing",
						type: {
							kind: "scalar",
							name: "f32"
						}
					}]
				},
				layout: {
					name: "bright",
					mangledName: "bright",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "_vgsl_87b456d9__Bright",
						mangledName: "_vgsl_86d9c993___vgsl_87b456d9__Bright"
					},
					align: 4,
					size: 8,
					members: [{
						name: "threshold",
						offset: 0,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "threshold",
							mangledName: "threshold",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					}, {
						name: "smoothing",
						offset: 4,
						align: 4,
						size: 4,
						type: {
							kind: "scalar",
							name: "f32"
						},
						layout: {
							name: "smoothing",
							mangledName: "smoothing",
							layoutMode: "wgsl-host-shareable-v1",
							type: {
								kind: "scalar",
								name: "f32"
							},
							align: 4,
							size: 4
						}
					}]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 8
					}
				}
			}
		],
		entryPoints: [{
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [
				{
					group: 0,
					binding: 0
				},
				{
					group: 0,
					binding: 1
				},
				{
					group: 0,
					binding: 2
				}
			],
			samplingPairs: [{
				texture: {
					group: 0,
					binding: 0
				},
				sampler: {
					group: 0,
					binding: 1
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "_vgsl_87b456d9__Bright",
			mangledName: "_vgsl_86d9c993___vgsl_87b456d9__Bright",
			members: [{
				name: "threshold",
				type: {
					kind: "scalar",
					name: "f32"
				}
			}, {
				name: "smoothing",
				type: {
					kind: "scalar",
					name: "f32"
				}
			}]
		}],
		hostShareableLayouts: [{
			name: "bright",
			mangledName: "bright",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "_vgsl_87b456d9__Bright",
				mangledName: "_vgsl_86d9c993___vgsl_87b456d9__Bright"
			},
			align: 4,
			size: 8,
			members: [{
				name: "threshold",
				offset: 0,
				align: 4,
				size: 4,
				type: {
					kind: "scalar",
					name: "f32"
				},
				layout: {
					name: "threshold",
					mangledName: "threshold",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "scalar",
						name: "f32"
					},
					align: 4,
					size: 4
				}
			}, {
				name: "smoothing",
				offset: 4,
				align: 4,
				size: 4,
				type: {
					kind: "scalar",
					name: "f32"
				},
				layout: {
					name: "smoothing",
					mangledName: "smoothing",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "scalar",
						name: "f32"
					},
					align: 4,
					size: 4
				}
			}]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:232ce2c9c4b4f97e",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: [{
		name: "luminance",
		resolvedName: "_vgsl_8a3c8db7__luminance",
		parameterNames: ["value"]
	}]
}), ql = (e) => (typeof e == "object" && e && Object.values(Object.freeze(e)).forEach(ql), e), Jl = /* @__PURE__ */ ql({
	version: 2,
	wgsl: "// Separable 9-tap Gaussian. Run twice at half resolution and twice at quarter\n// resolution, the two results approximate a mipmap bloom: tight halos around\n// the stars plus a wide, soft glow over the whole field.\n\nstruct Blur {\n  texelSize: vec2f,\n  direction: vec2f,\n  radius: f32,\n}\n\n@group(0) @binding(0) var src: texture_2d<f32>;\n@group(0) @binding(1) var samp: sampler;\n@group(0) @binding(2) var<uniform> blur: Blur;\n\n@fragment fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {\n  let weights = array<f32, 5>(0.227027, 0.1945946, 0.1216216, 0.054054, 0.016216);\n  let stride = blur.texelSize * blur.direction * blur.radius;\n  var result = textureSampleLevel(src, samp, uv, 0.0).rgb * weights[0];\n  for (var i = 1; i < 5; i++) {\n    let offset = stride * f32(i);\n    result += textureSampleLevel(src, samp, uv + offset, 0.0).rgb * weights[i];\n    result += textureSampleLevel(src, samp, uv - offset, 0.0).rgb * weights[i];\n  }\n  return vec4f(result, 1.0);\n}\n",
	reflection: {
		bindings: [
			{
				group: 0,
				binding: 0,
				name: "src",
				mangledName: "src",
				type: {
					kind: "texture",
					textureKind: "texture_2d",
					dimension: "2d",
					sampleType: {
						kind: "scalar",
						name: "f32"
					}
				},
				kind: "texture",
				bindingLayout: {
					kind: "texture",
					texture: {
						sampleType: "unfilterable-float",
						viewDimension: "2d",
						multisampled: !1
					}
				}
			},
			{
				group: 0,
				binding: 1,
				name: "samp",
				mangledName: "samp",
				type: {
					kind: "sampler",
					comparison: !1
				},
				kind: "sampler",
				bindingLayout: {
					kind: "sampler",
					sampler: { type: "filtering" }
				}
			},
			{
				group: 0,
				binding: 2,
				name: "blur",
				mangledName: "blur",
				type: {
					kind: "identifier",
					name: "Blur",
					mangledName: "_vgsl_57b3d6a6__Blur"
				},
				kind: "buffer",
				addressSpace: "uniform",
				struct: {
					name: "Blur",
					mangledName: "_vgsl_57b3d6a6__Blur",
					members: [
						{
							name: "texelSize",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "direction",
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							}
						},
						{
							name: "radius",
							type: {
								kind: "scalar",
								name: "f32"
							}
						}
					]
				},
				layout: {
					name: "blur",
					mangledName: "blur",
					layoutMode: "wgsl-host-shareable-v1",
					type: {
						kind: "identifier",
						name: "Blur",
						mangledName: "_vgsl_57b3d6a6__Blur"
					},
					align: 8,
					size: 24,
					members: [
						{
							name: "texelSize",
							offset: 0,
							align: 8,
							size: 8,
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "texelSize",
								mangledName: "texelSize",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 2,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 8,
								size: 8
							}
						},
						{
							name: "direction",
							offset: 8,
							align: 8,
							size: 8,
							type: {
								kind: "vector",
								width: 2,
								element: {
									kind: "scalar",
									name: "f32"
								}
							},
							layout: {
								name: "direction",
								mangledName: "direction",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "vector",
									width: 2,
									element: {
										kind: "scalar",
										name: "f32"
									}
								},
								align: 8,
								size: 8
							}
						},
						{
							name: "radius",
							offset: 16,
							align: 4,
							size: 4,
							type: {
								kind: "scalar",
								name: "f32"
							},
							layout: {
								name: "radius",
								mangledName: "radius",
								layoutMode: "wgsl-host-shareable-v1",
								type: {
									kind: "scalar",
									name: "f32"
								},
								align: 4,
								size: 4
							}
						}
					]
				},
				bindingLayout: {
					kind: "buffer",
					buffer: {
						type: "uniform",
						hasDynamicOffset: !1,
						minBindingSize: 24
					}
				}
			}
		],
		entryPoints: [{
			name: "fs_main",
			mangledName: "fs_main",
			stage: "fragment",
			bindings: [
				{
					group: 0,
					binding: 0
				},
				{
					group: 0,
					binding: 1
				},
				{
					group: 0,
					binding: 2
				}
			],
			samplingPairs: [{
				texture: {
					group: 0,
					binding: 0
				},
				sampler: {
					group: 0,
					binding: 1
				},
				mode: "filtering"
			}]
		}],
		overrides: [],
		featuresRequired: [],
		aliases: [],
		structs: [{
			name: "Blur",
			mangledName: "_vgsl_57b3d6a6__Blur",
			members: [
				{
					name: "texelSize",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "direction",
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					}
				},
				{
					name: "radius",
					type: {
						kind: "scalar",
						name: "f32"
					}
				}
			]
		}],
		hostShareableLayouts: [{
			name: "blur",
			mangledName: "blur",
			layoutMode: "wgsl-host-shareable-v1",
			type: {
				kind: "identifier",
				name: "Blur",
				mangledName: "_vgsl_57b3d6a6__Blur"
			},
			align: 8,
			size: 24,
			members: [
				{
					name: "texelSize",
					offset: 0,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "texelSize",
						mangledName: "texelSize",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "direction",
					offset: 8,
					align: 8,
					size: 8,
					type: {
						kind: "vector",
						width: 2,
						element: {
							kind: "scalar",
							name: "f32"
						}
					},
					layout: {
						name: "direction",
						mangledName: "direction",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "vector",
							width: 2,
							element: {
								kind: "scalar",
								name: "f32"
							}
						},
						align: 8,
						size: 8
					}
				},
				{
					name: "radius",
					offset: 16,
					align: 4,
					size: 4,
					type: {
						kind: "scalar",
						name: "f32"
					},
					layout: {
						name: "radius",
						mangledName: "radius",
						layoutMode: "wgsl-host-shareable-v1",
						type: {
							kind: "scalar",
							name: "f32"
						},
						align: 4,
						size: 4
					}
				}
			]
		}]
	},
	sourceChecksum: "fnv1a64-utf16le-v1:3445464dda9fac0c",
	producer: "@vgpu/wgsl/prepare-v2",
	functionExports: []
}), Yl = "rgba16float", Q = {
	zoomFrom: 2.5,
	zoomTo: 8.2,
	morphAt: 11.2,
	morphFor: 3.6
};
Q.settled = Q.morphAt + 5.2;
var $ = {
	text: "Brainwave+",
	spacing: 11,
	seed: 3,
	hold: !1,
	glow: 1,
	bloom: 1.1,
	exposure: 1.1,
	gemScale: 1,
	fiberAlpha: 1,
	pulseRate: 1,
	speed: 1,
	colors: [
		"#3fd3ff",
		"#4a74ff",
		"#8b5cff",
		"#e07cff"
	],
	ground: "#070a24",
	groundEdge: "#020310",
	fog: .8,
	fogNet: .3
}, Xl = (e) => {
	let t = parseInt(e.slice(1), 16);
	return [
		(t >> 16 & 255) / 255,
		(t >> 8 & 255) / 255,
		(t & 255) / 255,
		1
	];
}, Zl = (e) => Math.min(1, Math.max(0, e)), Ql = (e) => (e = Zl(e), e * e * e * (e * (e * 6 - 15) + 10)), $l = (e, t, n) => e + (t - e) * n;
async function eu(e, t = {}) {
	let n = await Al(t.fontUrl), r = await Ol({ requiredLimits: { maxStorageBuffersInVertexStage: 2 } }), i = La(r, e, { dpr: [1, 2] }), a = Ml({
		family: n,
		seed: $.seed,
		spacing: $.spacing,
		text: $.text
	}), o = 2e4, s = wl(r, a.count * 96, "read-write"), c = wl(r, o * 48, "read-write"), l = 0, u = 1.6, d = (e, t, n = .8) => Math.max(e[0] * u / (n * t), e[1] * u / .62), f = (e) => d(a.textHalf, e) * 1.04, p = 0, m = (e) => {
		if (Math.abs(e - p) < .01) return;
		p = e;
		let t = f(e), n = a.layoutNetwork(t * e / u, t / u);
		s.write(n.nodes), l = Math.min(n.curveCount, o), c.write(n.curves.subarray(0, l * 12));
	}, h = wl(r, a.dust.byteLength, "read-write");
	h.write(a.dust);
	let g = () => ({
		resolution: [1, 1],
		aspect: 1,
		focal: 1.6,
		cam: [
			0,
			0,
			-1,
			0
		],
		t: 0,
		clock: 0,
		morphT: -1,
		netT: -1,
		textFade: 1,
		yaw: 0,
		pitch: 0,
		glow: $.glow,
		count: a.count,
		pulseRate: $.pulseRate,
		fiberAlpha: $.fiberAlpha,
		gemScale: $.gemScale,
		c0: Xl($.colors[0]),
		c1: Xl($.colors[1]),
		c2: Xl($.colors[2]),
		c3: Xl($.colors[3])
	}), _ = {
		color: {
			src: "one",
			dst: "one"
		},
		alpha: {
			src: "one",
			dst: "one"
		}
	}, v = Bc(r, Pl, { set: {
		scene: g(),
		nodes: s
	} }), y = Ss(r, {
		shader: Hl,
		vertices: 6,
		instances: a.dustCount,
		blend: _,
		set: {
			scene: g(),
			dust: h
		}
	}), b = Ss(r, {
		shader: Il,
		vertices: 144,
		instances: 0,
		blend: _,
		set: {
			scene: g(),
			curves: c,
			nodes: s
		}
	}), x = Ss(r, {
		shader: Rl,
		vertices: 60,
		instances: a.count,
		blend: _,
		set: {
			scene: g(),
			nodes: s
		}
	}), S = Ss(r, {
		shader: Bl,
		vertices: 6,
		instances: a.count,
		blend: _,
		set: {
			scene: g(),
			nodes: s
		}
	}), C = [
		v,
		y,
		b,
		x,
		S
	], w = bo(r, {
		minFilter: "linear",
		magFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), ee = Nc(r, Kl, { set: {
		samp: w,
		bright: {
			threshold: .2,
			smoothing: .5
		}
	} }), T = [
		[
			1,
			0,
			1.4
		],
		[
			0,
			1,
			1.4
		],
		[
			1,
			0,
			2.6
		],
		[
			0,
			1,
			2.6
		]
	].map(([e, t, n]) => Nc(r, Jl, { set: {
		samp: w,
		blur: {
			direction: [e, t],
			radius: n,
			texelSize: [1, 1]
		}
	} })), E = Nc(r, Wl, { set: {
		samp: w,
		params: {
			aspect: 1,
			time: 0,
			bloom: $.bloom,
			exposure: $.exposure,
			ground: Xl($.ground),
			groundEdge: Xl($.groundEdge),
			fog: $.fog,
			fogIn: 0,
			zoom: 0
		}
	} }), D = null, O = [1, 1];
	i.onResize((e) => {
		O = [Math.max(1, e[0] ?? e.width ?? 1), Math.max(1, e[1] ?? e.height ?? 1)];
		let t = [Math.max(1, O[0] >> 1), Math.max(1, O[1] >> 1)], n = [Math.max(1, O[0] >> 2), Math.max(1, O[1] >> 2)], i = D;
		D = {
			acc: Sl(r, {
				size: O,
				format: Yl
			}),
			near: [Sl(r, {
				size: t,
				format: Yl
			}), Sl(r, {
				size: t,
				format: Yl
			})],
			far: [Sl(r, {
				size: n,
				format: Yl
			}), Sl(r, {
				size: n,
				format: Yl
			})]
		}, ee.set({ src: D.acc }), T[0].set({
			src: D.near[0],
			blur: { texelSize: D.near[0].texelSize }
		}), T[1].set({
			src: D.near[1],
			blur: { texelSize: D.near[1].texelSize }
		}), T[2].set({
			src: D.near[0],
			blur: { texelSize: D.near[0].texelSize }
		}), T[3].set({
			src: D.far[0],
			blur: { texelSize: D.far[0].texelSize }
		}), E.set({
			scene: D.acc,
			bloomNear: D.near[0],
			bloomFar: D.far[1]
		}), m(O[0] / O[1]), i && [
			i.acc,
			...i.near,
			...i.far
		].forEach((e) => e.destroy?.());
	});
	let k = {
		x: 0,
		y: 0,
		sx: 0,
		sy: 0
	};
	e.addEventListener("pointermove", (t) => {
		let n = e.getBoundingClientRect();
		k.x = (t.clientX - n.left) / n.width * 2 - 1, k.y = -((t.clientY - n.top) / n.height * 2 - 1);
	}), e.addEventListener("pointerleave", () => {
		k.x = 0, k.y = 0;
	});
	let te = matchMedia("(prefers-reduced-motion: reduce)").matches, ne = Q.morphAt + Q.morphFor + 3, A = te ? $.hold ? Q.zoomTo + 1 : ne : 0, re = 0, ie = !1, j = null, ae = !1, oe = Rc(r), se = rl(r, (e) => {
		if (!D || ie) return;
		let n = j === null ? Math.min(oe.deltaTime, .05) : j;
		j !== null && (j = 0), te || (A += n * $.speed, re = (re + n) % 2e3), $.hold && (A = Math.min(A, Q.morphAt - .01)), !ae && A >= Q.settled && (ae = !0, t.onSettled?.());
		let r = O[0] / O[1], o = d(a.textHalf, r), s = f(r), c = Ql((A - Q.zoomFrom) / (Q.zoomTo - Q.zoomFrom)), p = .24 * (1 + .25 * Zl(A / Q.zoomFrom)), m = Math.exp($l(Math.log(p), Math.log(o), c)), h = $l(a.start[0], 0, Ql(c * 1.15)), _ = $l(a.start[1], 0, Ql(c * 1.15)), w = A - Q.morphAt, ne = Ql(w / Q.morphFor);
		m = $l(m * (1 - .04 * Zl((A - Q.zoomTo) / 3)), s, ne), k.sx += (k.x - k.sx) * Math.min(1, n * 3), k.sy += (k.y - k.sy) * Math.min(1, n * 3), h += k.sx * .03 * m, _ += k.sy * .02 * m;
		let se = {
			...g(),
			resolution: O,
			aspect: r,
			focal: u,
			cam: [
				h,
				_,
				-m,
				0
			],
			t: A,
			clock: re,
			morphT: w,
			netT: w - 1.1,
			textFade: 1 - Ql(w / .9),
			yaw: .07 * Math.sin(re * .06) + k.sx * .1,
			pitch: .05 * Math.sin(re * .045) - k.sy * .07
		};
		for (let e of C) e.set({ scene: se });
		let ce = te ? 1 : Ql((A - .6) / 5.5);
		E.set({ params: {
			aspect: r,
			time: re,
			bloom: $.bloom,
			exposure: $.exposure,
			ground: Xl($.ground),
			groundEdge: Xl($.groundEdge),
			fog: $l($.fog, $.fogNet, ne),
			fogIn: ce,
			zoom: Math.log(m / o)
		} }), e.computePass((e) => e.dispatch(v, Math.ceil(a.count / 64))), e.pass({
			target: D.acc,
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => {
			e.draw(y), e.draw(b, { instances: l }), e.draw(S), e.draw(x);
		}), e.pass({
			target: D.near[0],
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => e.draw(ee)), e.pass({
			target: D.near[1],
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => e.draw(T[0])), e.pass({
			target: D.near[0],
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => e.draw(T[1])), e.pass({
			target: D.far[0],
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => e.draw(T[2])), e.pass({
			target: D.far[1],
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => e.draw(T[3])), e.pass({
			target: i,
			clear: [
				0,
				0,
				0,
				1
			]
		}, (e) => e.draw(E));
	});
	return r.onError?.((e) => console.error("[spark]", e)), {
		gpu: r,
		loop: se,
		get info() {
			return {
				nodes: a.count,
				curves: l
			};
		},
		get time() {
			return A;
		},
		replay: () => {
			A = 0;
		},
		seek: (e) => {
			A = e;
		},
		skip: () => {
			A = Math.max(A, ne);
		},
		pause: () => {
			ie = !0;
		},
		resume: () => {
			ie = !1;
		},
		setManual: (e) => {
			j = e ? 0 : null;
		},
		step: (e) => {
			j = e;
		},
		dispose: () => {
			se.stop(), r.dispose();
		}
	};
}
export { Q as TIMELINE, eu as createSpark, $ as settings };
