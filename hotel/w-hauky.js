/* =====================================================================
   HẬU KỲ ĐIỆN ẢNH cho phim trong game (v10): xoá phông như ống kính thật, sáng loang quanh đèn, tối góc, màu ấm.
   Chỉ chạy khi đang chiếu phim trên máy đủ khoẻ; máy yếu (low) hoặc không vẽ được ảnh nổi thì world.js vẽ thẳng như cũ.
     const hk = taoHauKy(renderer);  hk.ve(scene, cam, { net: khoảng cách tới người đang quay, xoa: 0–1, xua: 0–1 })
   ===================================================================== */
import * as THREE from 'three';
export function taoHauKy(R) {
  const gl = R.getContext(); if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float')) return null;
  const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, Object.assign({ type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false }, o));
  const goc = T(4, 4, { depthBuffer: true, samples: 4 }); goc.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
  const nua = T(4, 4), mo = T(4, 4), l1 = T(4, 4), l2 = T(4, 4), cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), man = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(); man.frustumCulled = false; sc.add(man);
  const chung = { a: { value: null }, z: { value: goc.depthTexture }, px: { value: new THREE.Vector2() }, ong: { value: new THREE.Vector4() }, xua: { value: 0 }, t: { value: 0 } };
  const S = (f, u) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: Object.assign({}, chung, u), vertexShader: 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `varying vec2 v; uniform sampler2D a, z; uniform vec2 px; uniform vec4 ong; uniform float xua, t;
    /* ong: gần, xa, lấy nét, độ xoá */
    float xa(vec2 p) { float d = texture2D(z, p).x; return ong.x * ong.y / (ong.y - d * (ong.y - ong.x)); }
    float nhoe(float k) { return smoothstep(.10, 1.0, (k - ong.z) / (ong.z * 1.15 + .6)) * ong.w; }\n` + f });
  const mNua = S('void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = 0; i < 4; i++) { vec2 q = v + px * (vec2(float(i - i / 2 * 2), float(i / 2)) - .5); float k = nhoe(xa(q)) + .0015; vec3 m = min(texture2D(a, q).rgb, vec3(6.)); c += m * k; w += k; } gl_FragColor = vec4(c, w) * .25; }');
  const mMo = S('void main(){ vec4 s = texture2D(a, v); float r = ong.w * 13.; for (int i = 1; i < 34; i++) { float f = float(i), g = f * 2.39996, d = sqrt(f / 34.) * r; vec4 m = texture2D(a, v + vec2(cos(g), sin(g)) * d * px); float l = dot(m.rgb, vec3(.33)) / max(m.a, .001); s += m * (1. + 2.2 * smoothstep(.8, 1.6, l)); } gl_FragColor = s; }');
  const mSang = S('void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) c += min(texture2D(a, v + px * (vec2(float(i - i / 2 * 2), float(i / 2)) * 2. - 1.)).rgb, vec3(3.)); c *= .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(.86, 1.35, l), 1.); }');
  const mLoang = S('uniform vec2 h; void main(){ vec3 c = vec3(0.); float w = 0.; for (int i = -7; i <= 7; i++) { float f = float(i), k = exp(-f * f / 22.); c += texture2D(a, v + h * px * f * 1.35).rgb * k; w += k; } gl_FragColor = vec4(c / w, 1.); }', { h: { value: new THREE.Vector2(1, 0) } });
  const mGop = S(`uniform sampler2D b, c; void main(){ vec3 m = texture2D(a, v).rgb; vec4 q = texture2D(b, v); float k = nhoe(xa(v)); m = mix(m, q.rgb / max(q.a, .0005), smoothstep(.02, .55, k));
    m += texture2D(c, v).rgb * .55; float g = dot(m, vec3(.2126, .7152, .0722)); m = mix(vec3(g), m, 1.07);
    vec2 o = v - .5; float goc = 1. - dot(o, o) * .62; m *= mix(1., goc, .9);
    m = mix(m, m * vec3(1.12, .99, .80) * .84 + vec3(g * 1.14, g * .97, g * .74) * .24, xua * .78); m = m / (1. + max(m - .78, 0.) * .72);
    gl_FragColor = vec4(m, 1.);\n#include <colorspace_fragment>\n float hat = fract(sin(dot(gl_FragCoord.xy + t * 61., vec2(12.9898, 78.233))) * 43758.5453) - .5; gl_FragColor.rgb += hat * (.012 + xua * .03); }`, { b: { value: mo.texture }, c: { value: l1.texture } });
  const cu = new THREE.Vector2(), k = new THREE.Vector2();
  const ve = (m, tu, dich) => { man.material = m; chung.a.value = tu.texture; m.uniforms.a.value = tu.texture; R.setRenderTarget(dich); R.render(sc, cam2); };
  return {
    ve(scene, cam, o) {
      R.getDrawingBufferSize(k); if (!k.equals(cu)) { cu.copy(k); const w = k.x, h = k.y; goc.setSize(w, h); nua.setSize(w >> 1, h >> 1); mo.setSize(w >> 1, h >> 1); l1.setSize(w >> 2, h >> 2); l2.setSize(w >> 2, h >> 2); }
      chung.ong.value.set(cam.near, cam.far, o.net || 8, o.xoa == null ? 1 : o.xoa); chung.xua.value = o.xua || 0; chung.t.value = (chung.t.value + .37) % 10;
      const tu = R.info.autoReset; R.info.autoReset = false; R.info.reset(); const bong = R.shadowMap.autoUpdate; R.setRenderTarget(goc); R.render(scene, cam); R.shadowMap.autoUpdate = false;
      chung.px.value.set(1 / k.x, 1 / k.y); if (o.xoa !== 0) { ve(mNua, goc, nua); chung.px.value.set(2 / k.x, 2 / k.y); ve(mMo, nua, mo); }
      chung.px.value.set(2 / k.x, 2 / k.y); ve(mSang, goc, l1); chung.px.value.set(4 / k.x, 4 / k.y); mLoang.uniforms.h.value.set(1, 0); ve(mLoang, l1, l2); mLoang.uniforms.h.value.set(0, 1); ve(mLoang, l2, l1);
      ve(mGop, goc, null); R.shadowMap.autoUpdate = bong; R.info.autoReset = tu;
    },
    bo() { for (const t of [goc, nua, mo, l1, l2]) t.dispose(); }
  };
}
