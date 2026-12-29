// Flynn als 3D-model, naar de foto public/chat/flynn.v2.jpg. Volledig in code opgebouwd (three.js).
// createFlynn(canvas) geeft terug:
//   mode = 'idle' | 'listen' (typen) | 'hear' (spraak) | 'think' | 'speak'
//   mouth(open 0..1, rond 0..1), look(x, y), onFrame(fn), dispose()
// Met opt.vlieg komt hij eerst van links aanvliegen en landt hij (niet bij 'minder beweging').
// Tikken op Flynn = porren (hij schrikt en veert op), ingedrukt houden = aaien (ogen dicht, leunt tegen je hand).
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const gauss = (x, y, sx, sy) => Math.exp(-(x * x) / (sx * sx) - (y * y) / (sy * sy));

/* ---------- lijf en kop uit een stuk ---------- */

const OOG = { p: [0.490, 0.880, 0.452], s: [0.305, 0.345, 0.250], r: [-0.12, 0.46, -0.10] }; // rechteroog, links is gespiegeld
const glsl = (a) => a.map((x) => x.toFixed(4)).join(', ');
const PIVOT = -0.12; // hoogte waarop de kop draait
const KOP = 1.10, BUIK = 0.74, VOET = -1.50; // grote kop, kort lijf, voetzool
const profiel = new THREE.CatmullRomCurve3([
  [0, 1.60], [0.30, 1.54], [0.58, 1.38], [0.79, 1.08], [0.90, 0.72], [0.945, 0.34], [0.985, -0.06], [1.03, -0.48],
  [1.02, -0.88], [0.86, -1.24], [0.52, -1.48], [0.22, -1.565], [0, -1.58],
].map(([x, y]) => V(x, y, 0)));

function lijfGeo(M, N) {
  const pos = [], idx = [];
  for (let j = 0; j <= N; j++) {
    const p = profiel.getPoint(j / N), w = Math.max(0, p.x);
    for (let i = 0; i <= M; i++) {
      const a = (i / M) * Math.PI * 2, x = Math.sin(a) * w, voor = Math.cos(a);
      let z = voor * w * 0.88, y = p.y;
      if (voor > 0) {
        const ax = Math.abs(x);
        z += 0.10 * gauss(x, y + 0.75, 0.9, 0.6) * voor;                       // buik
        z += 0.075 * gauss(ax - 0.60, y - 0.28, 0.25, 0.20) * smooth(0, 0.4, voor); // wangen
        z += 0.055 * gauss(ax - 0.52, y - 1.26, 0.26, 0.10) * voor;            // wenkbrauw
        z -= (0.05 * gauss(ax - 0.51, y - 0.86, 0.22, 0.24) + 0.115 * gauss(ax - 0.33, y - 0.98, 0.17, 0.24)) * voor;            // oogkas
        z -= 0.31 * gauss(x, y - 0.35, 0.31, 0.17) * voor;                     // mondholte
        z += 0.03 * gauss(x, y - 0.95, 0.16, 0.3) * voor;
      }
      pos.push(x, y, z);
    }
  }
  const n = M + 1;
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * n + i; idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // naad sluiten
  const no = g.attributes.normal;
  for (let j = 0; j <= N; j++) {
    const a = j * n, b = a + M, v = V(no.getX(a) + no.getX(b), no.getY(a) + no.getY(b), no.getZ(a) + no.getZ(b)).normalize();
    no.setXYZ(a, v.x, v.y, v.z); no.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

// De kop draait mee in de huid: onder de nek 0, erboven volledig.
const buigGLSL = `
  uniform mat3 uKop; uniform float uOp;
  float kort(float y) { return y < -0.10 ? -0.10 + (y + 0.10) * ${BUIK.toFixed(2)} : y; }
  float kopW(float y) { return smoothstep(-0.62, 0.42, y); }
  mat3 kopM(float w) { mat3 m = mat3(1.0); m[0] = mix(m[0], uKop[0], w); m[1] = mix(m[1], uKop[1], w); m[2] = mix(m[2], uKop[2], w); return m; }`;
const buigPos = `
  { transformed.y = kort(transformed.y); float w = kopW(position.y); vec3 c = vec3(0.0, ${PIVOT.toFixed(2)}, 0.0); transformed = c + kopM(w) * (transformed - c); transformed.y += uOp * w; }`;

/* ---------- dons ---------- */

// Dons is een stapel dunne schillen om de vorm; per schil blijven alleen de hogere plukjes over.
const LANG = 0.17;
const donsV = `varying float vL; uniform float uLang; uniform float uLagen;`;
const donsF = `varying float vL; uniform sampler3D uRuis;
  // grote plukken, daarbinnen haartjes; geeft hoogte van het dons terug
  float hoogte(vec3 P) { return 0.24 * texture(uRuis, P * 0.52).r + 0.30 * texture(uRuis, P * 1.75 + 0.31).r + 0.46 * texture(uRuis, P * 3.1 + 0.63).r; }
  void dons(vec3 P, inout vec3 k, out float a) {
    float n = clamp((hoogte(P) - 0.22) / 0.50, 0.0, 1.0), d = vL * 0.92;
    a = smoothstep(d - 0.06, d + 0.16, n) * mix(1.0, 0.55, vL * vL);
    k *= mix(0.60, 1.75, vL) * mix(0.86, 1.08, n);
  }`;
let ruisT = null;
function ruis3D() { // herhalende ruis, een keer berekend zodat de telefoon er niet aan hoeft te rekenen
  if (ruisT) return ruisT;
  const N = 48, C = 12, stap = N / C; let z = 7; const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  const g = Float32Array.from({ length: C * C * C }, rnd), d = new Uint8Array(N * N * N), f = (t) => t * t * (3 - 2 * t);
  const at = (x, y, w) => g[(x % C) + (y % C) * C + (w % C) * C * C];
  for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const X = Math.floor(i / stap), Y = Math.floor(j / stap), Z = Math.floor(k / stap), u = f(i / stap - X), v = f(j / stap - Y), w = f(k / stap - Z);
    const laag = (q) => mix(mix(at(X, Y, q), at(X + 1, Y, q), u), mix(at(X, Y + 1, q), at(X + 1, Y + 1, q), u), v);
    d[i + j * N + k * N * N] = 255 * mix(laag(Z), laag(Z + 1), w);
  }
  ruisT = new THREE.Data3DTexture(d, N, N, N); Object.assign(ruisT, { format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, wrapR: THREE.RepeatWrapping, unpackAlignment: 1, needsUpdate: true });
  return ruisT;
}
const schillen = (geo, n) => { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; Object.assign(g.attributes, geo.attributes); g.instanceCount = n; return g; };
const donsOpt = { transparent: true, depthWrite: false, roughness: 0.8, envMapIntensity: 0.9 };
function donsMateriaal(kleur, schaal, lang, n) { // voor de losse bollen: vleugels en kuif
  const m = new THREE.MeshStandardMaterial({ color: kleur, ...donsOpt });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uRuis: { value: ruis3D() }, uLang: { value: lang }, uLagen: m.userData.lagen = { value: n }, uS: { value: schaal } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n varying vec3 vP; uniform vec3 uS; ${donsV}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vL = (float(gl_InstanceID) + 1.0) / uLagen; vP = position * uS;
        transformed += (normalize(normal / uS) * uLang * vL - vec3(0.0, uLang * 0.45 * vL * vL, 0.0)) / uS;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying vec3 vP; ${donsF}`)
      .replace('#include <color_fragment>', `{ float da; dons(vP, diffuseColor.rgb, da); diffuseColor.a = da; } if (diffuseColor.a < 0.02) discard;`);
  };
  return m;
}

function huidMateriaal(uni, dons = 0) {
  const m = dons ? new THREE.MeshStandardMaterial({ color: 0xffffff, ...donsOpt }) : new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, sheen: 0.24, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xff6f9e), envMapIntensity: 0.85 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, dons ? { uRuis: { value: ruis3D() }, uLang: { value: LANG }, uLagen: m.userData.lagen = { value: dons } } : {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n varying vec3 vP; ${dons ? donsV + ' varying float vV; uniform mat3 uOog;' : ''} ${buigGLSL}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n if (position.y < -0.10) objectNormal.y /= ${BUIK.toFixed(2)}; objectNormal = normalize(kopM(kopW(position.y)) * objectNormal);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vP = position;
        #ifdef DONS
          vL = (float(gl_InstanceID) + 1.0) / uLagen; // rond ogen en snavel loopt het dons uit
          vec3 oq = uOog * (vec3(abs(position.x), position.yz) - vec3(OOG_P)) / vec3(OOG_S);
          vV = smoothstep(0.05, 0.75, length(oq) - 1.0) * max(step(position.z, 0.0), smoothstep(0.95, 1.55, length(vec2(position.x / 0.46, (position.y - 0.50) / 0.42))));
          vV *= mix(0.62, 1.0, smoothstep(0.85, 1.05, length(vec2(position.x / 0.84, (position.y + 0.76) / 0.77)) + step(position.z, 0.0)));
          transformed += (normal * vL - vec3(0.0, 0.45 * vL * vL, 0.0)) * uLang * vV;
        #endif
        ${buigPos}`.replace('OOG_P', glsl(OOG.p)).replace('OOG_S', glsl(OOG.s)));
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vP; uniform mat3 uOog; ${dons ? donsF + ' varying float vV;' : ''}
        float blad(vec2 p, vec2 c, vec2 r) { vec2 q = (p - c) / r; return 1.0 - smoothstep(0.93, 1.03, length(q)); }
        // veertjes op de borst als relief
        float borst(vec3 P) {
          vec2 p = vec2(abs(P.x), P.y);
          float h = blad(p, vec2(0.0, -0.80), vec2(0.205, 0.30));
          h = max(h, blad(p, vec2(0.215, -0.66), vec2(0.095, 0.20)));
          h = max(h, blad(p, vec2(0.335, -0.50), vec2(0.085, 0.165)));
          h = max(h, blad(p, vec2(0.0, -0.50), vec2(0.34, 0.24)));
          return h * step(0.0, P.z);
        }
        float vaag(vec3 P) { return smoothstep(-0.40, -0.56, P.y); }
        float buik(vec3 P) {
          float e = length(vec2(P.x / 0.84, (P.y + 0.76) / 0.77));
          return (1.0 - smoothstep(0.988, 1.0, e)) * step(0.0, P.z);
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 hoog = vec3(0.500, 0.011, 0.112), laag = vec3(0.440, 0.009, 0.056);
        vec3 kl = mix(laag, hoog, smoothstep(-0.9, 1.3, vP.y));
        float bk = buik(vP), br = borst(vP);
        kl = mix(kl, vec3(0.440, 0.062, 0.235), bk);
        float rand = br * (1.0 - br) * 4.0 * vaag(vP);
        kl *= 1.0 - 0.28 * rand;
        // blosjes
        float bl = length((vec2(abs(vP.x), vP.y) - vec2(0.735, 0.36)) / vec2(0.20, 0.135));
        kl = mix(kl, vec3(0.90, 0.13, 0.27), 0.62 * smoothstep(1.0, 0.25, bl) * step(0.0, vP.z));
        float mk = 1.0 - pow(min(1.0, abs(vP.x) / 0.40), 1.9);
        float mond = smoothstep(0.0, 0.02, vP.y - (0.55 - 0.41 * pow(max(mk, 0.0), 0.8))) * (1.0 - smoothstep(0.52, 0.54, vP.y - 0.16 * max(mk, 0.0))) * step(0.0, vP.z) * step(0.001, mk);
        kl = mix(kl, vec3(0.045, 0.004, 0.012), mond);
        // donkere rand waar de huid het oog raakt
        vec3 oq = uOog * (vec3(abs(vP.x), vP.yz) - vec3(OOG_P)) / vec3(OOG_S);
        kl = mix(vec3(0.030, 0.003, 0.016), kl, smoothstep(0.045, 0.085, length(oq) - 1.0 + step(vP.z, 0.0)));
        diffuseColor.rgb = kl;
        #ifdef DONS
          { float da; dons(vP, diffuseColor.rgb, da); diffuseColor.a = da * smoothstep(0.02, 0.10, vV) * (1.0 - 0.35 * br); } if (diffuseColor.a < 0.02) discard;
        #endif`.replace('OOG_P', glsl(OOG.p)).replace('OOG_S', glsl(OOG.s)))
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          float e = 0.012;
          float hx = borst(vP + vec3(e, 0.0, 0.0)) - borst(vP - vec3(e, 0.0, 0.0)), hy = borst(vP + vec3(0.0, e, 0.0)) - borst(vP - vec3(0.0, e, 0.0));
          normal = normalize(normal - vec3(hx, hy, 0.0) * 0.42 * vaag(vP));
        }`);
  };
  if (dons) m.defines = { ...m.defines, DONS: 1 };
  return m;
}
function diepteMateriaal(uni) {
  const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${buigGLSL}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${buigPos}`);
  };
  return m;
}

/* ---------- oog ---------- */

function oogMateriaal(uni) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.7 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n varying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vO = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vO; uniform vec2 uBlik; uniform float uPupil;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 o = normalize(vO); vec2 q = (o.xy - uBlik) * vec2(0.88, 0.98);
        float r = length(q), f = fwidth(r) + 0.006;
        vec3 wit = vec3(0.90, 0.88, 0.90) * mix(0.72, 1.0, smoothstep(0.95, 0.1, o.y));
        vec3 ir = mix(vec3(0.150, 0.026, 0.135), vec3(0.060, 0.010, 0.058), smoothstep(-0.35, 0.45, q.y));
        ir *= 1.0 - 0.55 * smoothstep(0.66, 0.75, r);
        vec3 k = mix(ir, wit, smoothstep(0.75 - f, 0.75 + f, r));
        k = mix(vec3(0.004, 0.003, 0.006), k, smoothstep(uPupil - f, uPupil + f, r));
        diffuseColor.rgb = k * smoothstep(-0.05, 0.25, o.z);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        {
          vec3 o2 = normalize(vO); vec2 g = o2.xy - uBlik * 0.75;
          totalEmissiveRadiance += vec3(0.95) * (1.0 - smoothstep(0.155, 0.18, length((g - vec2(0.18, 0.27)) * vec2(1.0, 0.82))));
          totalEmissiveRadiance += vec3(0.70) * (1.0 - smoothstep(0.055, 0.075, length(g - vec2(-0.20, -0.16))));
          totalEmissiveRadiance += vec3(0.16, 0.05, 0.15) * (1.0 - smoothstep(0.0, 0.30, length((g - vec2(-0.12, -0.34)) * vec2(0.7, 1.4))));
          totalEmissiveRadiance += diffuseColor.rgb * 0.16;
        }`);
  };
  return m;
}

/* ---------- snavel ---------- */

// vlak tussen twee randen met een bolling ertussen; f(u, v) => punt, u -1..1, v 0..1
function vlak(f, nu, nv, om) {
  const pos = [], idx = [], n = nu + 1;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = f((i / nu) * 2 - 1, j / nv); pos.push(p.x, p.y, p.z); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * n + i; om ? idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n) : idx.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
const bez = (a, b, c, t) => a.clone().multiplyScalar((1 - t) * (1 - t)).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(c, t * t);
const SN = 0.84;
const HOEK = { x: 0.505, y: 0.535, z: 0.62 };
const rondU = (u, p) => 1 - Math.pow(Math.abs(u), p);
const randBoven = (u) => V(HOEK.x * u, HOEK.y - 0.185 * rondU(u, 1.7) + 0.02 * Math.pow(Math.abs(u), 6), HOEK.z + 0.60 * Math.pow(rondU(u, 2.1), 0.85));
const randOnder = (u) => V(HOEK.x * 0.985 * u, HOEK.y - 0.205 * rondU(u, 1.8) + 0.012 * Math.pow(Math.abs(u), 6), HOEK.z - 0.005 + 0.535 * Math.pow(rondU(u, 2.1), 0.85));

/* ---------- omgeving ---------- */

function studio(renderer) {
  const s = new THREE.Scene(); s.background = new THREE.Color(0x8a8488);
  const box = (x, y, z, w, h, i, c = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(-5, 5, 6, 4, 4, 7); box(6, 2.5, 3, 1.8, 5, 4.5, 0xffe3cf); box(0, 8, 0, 9, 9, 1.7); box(-6, 1, -3, 2, 6, 4, 0xffd9e6); box(0, -7, 0, 14, 14, 0.5, 0xf0dfe0);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.03).texture; g.dispose();
  return t;
}

export function createFlynn(canvas, opt = {}) {
  const lite = opt.lite ?? (matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.94;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.environment = studio(renderer); scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 60);

  const key = new THREE.DirectionalLight(0xfff4ea, 2.5); key.position.set(-3.4, 5.2, 6.4); key.castShadow = true;
  key.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.8, near: 1, far: 18 });
  key.shadow.normalBias = 0.035; key.shadow.bias = -0.0005; key.shadow.radius = 6;
  const rimR = new THREE.DirectionalLight(0xffd2b8, 3.0); rimR.position.set(5, 2.6, -3.4);
  const rimL = new THREE.DirectionalLight(0xffc6dc, 2.6); rimL.position.set(-5, 2.2, -3.6);
  const fill = new THREE.DirectionalLight(0xffffff, 0.5); fill.position.set(4, 0, 6);
  scene.add(key, key.target, rimR, rimL, fill);
  const zon = key.position.clone();

  const bol = (sx, sy, sz, mat, seg = 32) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), mat); m.scale.set(sx, sy, sz); m.castShadow = m.receiveShadow = true; return m; };
  const lin = (r, g, b) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);
  const roze = new THREE.MeshPhysicalMaterial({ color: lin(0.47, 0.010, 0.085), roughness: 0.5, sheen: 0.28, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff6f9e), envMapIntensity: 0.85 });
  const veer = roze.clone(); veer.color = lin(0.37, 0.008, 0.065);
  const lidMat = roze.clone(); lidMat.color = lin(0.42, 0.009, 0.075); lidMat.side = THREE.DoubleSide;
  const hoorn = new THREE.MeshPhysicalMaterial({ color: 0x574c60, roughness: 0.60, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.55, side: THREE.DoubleSide });
  hoorn.onBeforeCompile = (s) => { // binnenkant van de snavel is mond
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.085, 0.012, 0.022);');
  };
  const poot = new THREE.MeshPhysicalMaterial({ color: 0x554a5b, roughness: 0.5, clearcoat: 0.15 });
  const donker = new THREE.MeshStandardMaterial({ color: 0x2a0a1b, roughness: 0.55 });

  const flynn = new THREE.Group(); scene.add(flynn);
  const uni = { uKop: { value: new THREE.Matrix3() }, uOp: { value: 0 }, uOog: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...OOG.r, 'YXZ')).transpose()) } };
  const lijf = new THREE.Mesh(lijfGeo(lite ? 120 : 176, lite ? 96 : 140), huidMateriaal(uni));
  lijf.customDepthMaterial = diepteMateriaal(uni); lijf.castShadow = lijf.receiveShadow = true; lijf.frustumCulled = false;
  flynn.add(lijf);
  const LAGEN = lite ? 14 : 22, donzen = [];
  const plak = (geo, mat, ouder) => { const d = new THREE.Mesh(schillen(geo, LAGEN), mat); d.frustumCulled = false; d.receiveShadow = true; d.renderOrder = donzen.length; ouder.add(d); donzen.push(d); return d; };
  plak(lijfGeo(lite ? 72 : 96, lite ? 60 : 76), huidMateriaal(uni, LAGEN), lijf);
  const rond = new THREE.SphereGeometry(1, 26, 18), pluis = (m, lang) => plak(rond, donsMateriaal(m.material.color, m.scale.clone(), lang, LAGEN), m);

  const kop = new THREE.Group(); kop.position.y = PIVOT; kop.scale.setScalar(KOP); flynn.add(kop);
  const K = new THREE.Group(); K.position.y = -PIVOT; kop.add(K); // inhoud in lijfmaten

  /* kuif */
  const kuif = new THREE.Group(); kuif.position.set(-0.01, 1.47, 0.0); kuif.scale.setScalar(1.22); K.add(kuif);
  for (const [x, rz, l, b] of [[-0.045, 0.12, 0.185, 0.078], [0.03, -0.66, 0.20, 0.074], [0.05, -1.02, 0.18, 0.060]]) {
    const g = new THREE.Group(), m = bol(b, l, b * 0.85, roze); m.position.y = l * 0.78; g.add(m); pluis(m, 0.050); g.position.x = x; g.rotation.z = rz; kuif.add(g);
  }

  /* ogen */
  const ogen = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * OOG.p[0], OOG.p[1], OOG.p[2]); g.rotation.set(OOG.r[0], s * OOG.r[1], s * OOG.r[2], 'YXZ'); g.scale.set(...OOG.s); K.add(g);
    const u = { uBlik: { value: new THREE.Vector2() }, uPupil: { value: 0.54 } };
    const bal = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), oogMateriaal(u)); bal.receiveShadow = true; g.add(bal);
    const lid = (d) => {
      const p = new THREE.Group(); p.rotation.order = 'ZXY';
      const cap = new THREE.Mesh(new THREE.SphereGeometry(1.035, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), lidMat); cap.rotation.z = d < 0 ? Math.PI : 0; cap.castShadow = cap.receiveShadow = true;
      const rand = new THREE.Mesh(new THREE.TorusGeometry(1.033, 0.022, 10, 60, 2.2), donker); rand.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.1);
      p.add(cap, rand); g.add(p); return p;
    };
    return { g, u, s, op: lid(1), neer: lid(-1) };
  });

  /* snavel */
  const boven = new THREE.Group(), kaak = new THREE.Group();
  const S = new THREE.Group(); S.position.set(0, HOEK.y * (1 - SN), HOEK.z * (1 - SN) + 0.03); S.scale.setScalar(SN); K.add(S); // kleiner, rond de mondhoek
  for (const g of [boven, kaak]) { g.position.set(0, HOEK.y, HOEK.z); S.add(g); }
  const los = (p) => p.sub(V(0, HOEK.y, HOEK.z));
  const bovenF = (u, v) => {
    const a = V(HOEK.x * u * 0.90, HOEK.y + 0.385 * Math.pow(rondU(u, 1.55), 1.05), HOEK.z - 0.06 + 0.17 * rondU(u, 2)), c = randBoven(u);
    const k = rondU(u, 2);
    return los(bez(a, V(HOEK.x * u * 0.93, mix(HOEK.y, HOEK.y + 0.15, k), HOEK.z + 0.02 + 0.56 * Math.pow(k, 0.9)), c, v));
  };
  const onderF = (u, v) => {
    const a = randOnder(u), k = rondU(u, 1.9), c = V(HOEK.x * u * 0.86, HOEK.y - 0.02 - 0.42 * Math.pow(k, 0.8), HOEK.z - 0.12 + 0.05 * k);
    return los(bez(a, V(HOEK.x * u * 0.97, HOEK.y - 0.02 - 0.40 * Math.pow(k, 0.85), HOEK.z + 0.50 * Math.pow(k, 0.9)), c, v));
  };
  const lip = (f, r) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...Array(41).keys()].map((i) => f(i / 20 - 1))), 80, r, 10), hoorn);
  for (const m of [new THREE.Mesh(vlak(bovenF, 72, 36), hoorn), lip((u) => los(randBoven(u)), 0.011)]) { m.castShadow = m.receiveShadow = true; boven.add(m); }
  for (const m of [new THREE.Mesh(vlak(onderF, 72, 30), hoorn), lip((u) => los(randOnder(u)), 0.014)]) { m.castShadow = m.receiveShadow = true; kaak.add(m); }
  for (const s of [-1, 1]) { const p = bovenF(s * 0.30, 0.40), n = bol(0.017, 0.034, 0.014, donker, 16); n.position.copy(p).add(V(0, 0.004, 0.004)); n.rotation.set(-0.7, 0, s * 0.35); n.castShadow = false; boven.add(n); }
  const holte = bol(1, 1, 1, new THREE.MeshStandardMaterial({ color: 0x33060d, roughness: 0.8 })); holte.castShadow = false; S.add(holte);
  const tong = bol(0.19, 0.045, 0.24, new THREE.MeshPhysicalMaterial({ color: 0xc2496a, roughness: 0.4, clearcoat: 0.6 })); tong.castShadow = false;
  const tongP = new THREE.Group(); tongP.add(tong); tong.position.set(0, -0.135, 0.20); kaak.add(tongP);

  /* vleugels */
  const vleugels = [-1, 1].map((s) => {
    const piv = new THREE.Group(); piv.position.set(s * 0.92, -0.02, -0.02); piv.scale.set(0.95, 0.74, 0.86); flynn.add(piv);
    const v = new THREE.Group(); v.rotation.z = s * 0.17; piv.add(v);
    const deel = (x, y, z, a, b, c, rz, mat = roze) => { const m = bol(a, b, c, mat, 40); m.position.set(s * x, y, z); m.rotation.z = s * rz; v.add(m); pluis(m, 0.060); };
    deel(0.10, -0.52, 0, 0.175, 0.62, 0.40, 0);
    deel(0.05, -1.02, 0.02, 0.115, 0.42, 0.24, -0.05, veer);
    deel(0.13, -0.98, -0.10, 0.10, 0.36, 0.21, 0.10, roze);
    deel(0.205, -0.86, -0.06, 0.085, 0.30, 0.20, 0.17, veer);
    deel(0.225, -0.66, 0.0, 0.080, 0.27, 0.21, 0.20, roze);
    return { piv, s, v: 0, t: 0, h: 0 };
  });

  /* poten */
  const poten = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group(); g.position.set(s * 0.36, VOET + 0.38, 0.10); g.scale.set(1.12, 0.76, 1.05); flynn.add(g); poten.push(g);
    const been = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.44, 20), poot); been.position.y = -0.20; been.castShadow = been.receiveShadow = true; g.add(been);
    for (const [a, l] of [[-0.95, 0.30], [0.0, 0.30], [0.95, 0.30], [Math.PI, 0.20]]) {
      const t = new THREE.Group(); t.position.y = -0.445; t.rotation.y = a + s * 0.22; g.add(t);
      const lid1 = bol(0.062, 0.056, l * 0.55, poot, 20), top = bol(0.052, 0.050, 0.085, poot, 20);
      lid1.position.z = l * 0.42; lid1.rotation.x = 0.12; top.position.z = l * 0.95; top.position.y = -0.006; t.add(lid1, top);
    }
  }

  /* ---------- uitsnede ---------- */
  let W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, lite ? 2 : 2);
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h;
    // de voeten staan precies op de onderrand; --vul is hoeveel van de hoogte hij beslaat, de rest is vliegruimte
    const vul = parseFloat(getComputedStyle(canvas).getPropertyValue('--vul')) || 0.77, y0 = VOET - 0.02;
    const vis = Math.max(3.72 / vul, 3.0 / camera.aspect);
    camera.position.set(0, y0 + vis / 2, vis / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + 0.8);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(fit); ro.observe(canvas);

  /* ---------- beweging ---------- */
  const st = { open: 0, round: 0, tOpen: 0, tRound: 0, lx: 0, ly: 0, hx: 0, hy: 0, hz: 0, ex: 0, ey: 0, blink: 0, nextBlink: 1.5, sx: 0, sy: 0, nextSac: 1, tilt: 0, nextTilt: 3, energy: 0, gest: 1, wijd: 0, blij: 0, por: 0, porV: 0, porZ: 0, schrik: 0, aai: 0, aaiX: 0, aaiY: 0 };
  const hooks = [], damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  const M4 = new THREE.Matrix4();
  let T = 0;
  const api = {
    mode: 'idle', look(x, y) { st.lx = clamp(x, -1, 1); st.ly = clamp(y, -1, 1); },
    mouth(o, r = 0) { st.tOpen = clamp(o); st.tRound = clamp(r); },
    onFrame(f) { hooks.push(f); }, render: (dt = 0.016) => step(dt),
    dispose() { cancelAnimationFrame(raf); stopAai(); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };

  /* aanvliegen: plek en grootte in beeld (x, y, schaal), daarna omgerekend naar diepte */
  const DUUR = 2.7;
  let vlucht = opt.vlieg && !calm ? { t: 0, x: 0, y: 0, yaw: 0, rol: 0, slag: 0 } : null;
  const baan = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)], false, 'centripetal');
  function vlieg(dt) {
    const f = vlucht; f.t += dt; const t = Math.min(1, f.t / DUUR), half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    const uit = half + 1.0, bocht = Math.min(half * 0.42, 1.35), p = baan.points;
    p[0].set(-uit, 1.60, 0.36); p[1].set(-uit * 0.42, 0.45, 0.46); p[2].set(bocht, 0.95, 0.62); p[3].set(bocht * 0.35, 0.75, 0.86); p[4].set(0, 0, 1);
    const u = mix(t, 1 - Math.pow(1 - t, 2), 0.55), a = baan.getPoint(u), k = a.z, C = camera.position;
    const vx = dt ? (a.x - f.x) / dt : 0; f.x = a.x;
    const land = smooth(0.70, 0.97, t), neer_ = smooth(0.90, 1, t); // afremmen, dan voeten op de grond
    f.slag += dt * mix(23, 34, land); const s = Math.sin(f.slag), los = 1 - neer_;
    flynn.position.set(C.x + (a.x - C.x) / k, C.y + (a.y - s * 0.05 * los - C.y) / k, C.z * (1 - 1 / k));
    f.yaw = damp(f.yaw, clamp(vx * 0.42, -0.95, 0.95) * los, 7, dt); f.rol = damp(f.rol, clamp(-vx * 0.10, -0.34, 0.34) * los, 6, dt);
    flynn.rotation.set(mix(0.50, -0.30, land) * los, f.yaw, f.rol, 'YXZ');
    for (const w of vleugels) w.piv.rotation.set(-0.25 * los, w.s * 0.25 * Math.cos(f.slag) * los, w.s * (1.42 + 0.78 * s) * mix(1, 0.35, neer_));
    for (const [i, g] of poten.entries()) g.rotation.x = mix(1.0 + 0.10 * Math.sin(f.slag * 0.5 + i * 2), -0.45, land) * los;
    if (t === 1) { // landen: door de knieen en terugveren
      vlucht = null; flynn.position.set(0, 0, 0); for (const g of poten) g.rotation.x = 0;
      st.porV = -11; st.porZ = 0; st.nextBlink = 0.45; for (const w of vleugels) { w.v = 0.5; w.t = 0.45; w.h = 0.22; }
    }
    key.position.copy(zon).add(flynn.position); key.target.position.copy(flynn.position);
  }

  /* aanraken */
  let druk = null, aait = false;
  const punt = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r }; };
  const raak = (e) => { if (vlucht) return null; // zit de vinger op Flynn zelf, niet op de lege ruimte ernaast?
    const p = punt(e), vis = 2 * (camera.position.z - 0.5) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const x = (p.x - 0.5) * vis * camera.aspect, y = camera.position.y + (0.5 - p.y) * vis;
    if (y > 2.2 || y < VOET - 0.05) return null;
    return Math.abs(x) < (y > 1.5 ? 0.65 : y > 0 ? 1.08 : y > -1.2 ? 1.4 : 0.7) ? { x, y } : null;
  };
  const stopAai = () => { if (druk) clearTimeout(druk.t); druk = null; aait = false; canvas.style.cursor = ''; };
  const por = (p) => { st.porV = 9; st.porZ = clamp(-p.x * 0.9, -0.5, 0.5) || 0.25; st.schrik = 1; st.blink = 0; st.nextBlink = 0.75; for (const w of vleugels) { w.t = 0.75; w.h = 0.32; } };
  const neer = (e) => {
    if (e.button || !e.isPrimary) return; const p = raak(e); if (!p) return;
    stopAai(); try { canvas.setPointerCapture(e.pointerId); } catch {}
    druk = { p, t: setTimeout(() => { aait = true; st.aaiX = p.x; st.aaiY = p.y; canvas.style.cursor = 'grabbing'; }, 280) };
  };
  const beweeg = (e) => {
    if (aait) { const p = punt(e); st.aaiX = clamp((p.x - 0.5) * 3.2, -1.2, 1.2); }
    else if (e.pointerType === 'mouse' && !druk) canvas.style.cursor = raak(e) ? 'grab' : '';
  };
  const op_ = () => { if (druk && !aait) por(druk.p); stopAai(); };
  const menu = (e) => e.preventDefault();
  canvas.addEventListener('pointerdown', neer); canvas.addEventListener('pointermove', beweeg);
  canvas.addEventListener('pointerup', op_); canvas.addEventListener('pointercancel', stopAai); canvas.addEventListener('contextmenu', menu);
  Object.assign(canvas.style, { touchAction: 'pan-y', userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none', webkitTapHighlightColor: 'transparent', pointerEvents: 'auto' });

  function step(dt) {
    // por: gedempte veer; aai: rustig in en uit
    st.porV += (-190 * st.por - 11 * st.porV) * dt; st.por += st.porV * dt;
    st.schrik = Math.max(0, st.schrik - dt / 0.7); st.aai = damp(st.aai, aait ? 1 : 0, aait ? 5 : 3, dt);
    T += dt; for (const f of hooks) f(dt);
    const talk = api.mode === 'speak', think = api.mode === 'think', typt = api.mode === 'listen', listen = typt || api.mode === 'hear', mv = calm ? 0.25 : 1;

    // mond: in rust een lichte glimlach, tijdens praten sluit hij echt bij m, b en p
    const rust = Math.max(talk ? 0 : think ? 0.05 : 0.17, 0.62 * smooth(0.25, 0.8, st.schrik) * (talk ? 0.4 : 1), talk ? 0 : 0.26 * st.aai, vlucht ? 0.42 : 0);
    const doel = Math.max(rust, st.tOpen);
    st.open = damp(st.open, doel, talk ? (doel > st.open ? 34 : 26) : 8, dt);
    st.round = damp(st.round, st.tRound, 18, dt); st.energy = damp(st.energy, talk ? st.open : 0, 5, dt);
    const o = st.open, smal = 1 - st.round * 0.17;
    kaak.rotation.x = o * 0.46; kaak.position.z = HOEK.z + o * 0.05; boven.rotation.x = -o * 0.09;
    kaak.scale.set(smal, 1, 1 + st.round * 0.05); boven.scale.set(mix(1, smal, 0.7), 1, 1 + st.round * 0.04);
    holte.position.set(0, HOEK.y - 0.10 - 0.06 * o, HOEK.z + 0.02); holte.scale.set(0.36 * smal, 0.03 + 0.10 * o, 0.10);
    tongP.rotation.x = -o * 0.20 + Math.sin(T * 13) * 0.04 * o;

    // kijken
    if ((st.nextSac -= dt) < 0) { st.nextSac = 0.6 + Math.random() * 2; st.sx = (Math.random() - 0.5) * 0.09; st.sy = (Math.random() - 0.5) * 0.06; }
    let gx = st.lx, gy = st.ly;
    if (think) { gx = 0.55 + 0.25 * Math.sin(T * 0.8); gy = 0.8; }
    if (typt) { gx *= 0.3; gy = -0.6; }
    if (talk) { gx *= 0.45; gy *= 0.3; }
    if (st.aai > 0.05) { gx = mix(gx, 0, st.aai); gy = mix(gy, 0.1, st.aai); }
    st.ex = damp(st.ex, gx * 0.20 + st.sx, 15, dt); st.ey = damp(st.ey, gy * 0.20 + st.sy, 15, dt);
    if ((st.nextTilt -= dt) < 0) { st.nextTilt = 2.5 + Math.random() * 4; st.tilt = (Math.random() - 0.5) * (talk ? 0.20 : 0.24); }
    st.hy = damp(st.hy, gx * 0.42 + (talk ? Math.sin(T * 1.3) * 0.07 : 0), 4.2, dt);
    st.hx = damp(st.hx, -gy * 0.15 + (talk ? Math.sin(T * 2.1) * 0.03 - st.energy * 0.05 : 0), 5, dt);
    st.hz = damp(st.hz, listen ? 0.13 : think ? -0.11 : st.tilt, 3.2, dt);
    // bij aaien leunt de kop tegen de hand en wiegt mee
    const leun = st.aai * (-st.aaiX * 0.20 + Math.sin(T * 2.6) * 0.045 * mv);
    kop.rotation.set(st.hx * mv - st.aai * 0.05 - st.por * 0.10, st.hy + st.aai * st.aaiX * 0.10, st.hz * mv * (1 - st.aai) + leun + st.porZ * st.por * 0.55, 'YXZ');
    const op = Math.sin(T * 1.6) * 0.008 * mv + st.energy * 0.022 + st.por * 0.05; kop.position.y = PIVOT + op;
    uni.uKop.value.setFromMatrix4(M4.makeRotationFromEuler(kop.rotation).scale(kop.scale)); uni.uOp.value = op;
    kuif.rotation.set(-st.energy * 0.12, 0, Math.sin(T * 2.3) * 0.03 * mv - st.hz * 0.35 - st.porZ * st.por * 1.6);

    // knipperen
    if ((st.nextBlink -= dt) < 0) { st.blink = 1; st.nextBlink = Math.random() < 0.18 ? 0.28 : 2 + Math.random() * 3.6; }
    st.blink = Math.max(0, st.blink - dt / 0.22);
    const dicht = Math.max(Math.pow(Math.sin(Math.PI * clamp(st.blink)), 0.7), smooth(0.1, 0.9, st.aai));
    st.wijd = damp(st.wijd, st.schrik > 0.3 ? 0.34 : think ? 0.10 : listen ? 0.12 : 0, 6, dt); st.blij = damp(st.blij, talk ? 0.5 + 0.3 * Math.sin(T * 0.9) : 0.25, 3, dt);
    for (const e of ogen) {
      e.u.uBlik.value.set(clamp(-e.s * 0.20 + st.ex, -0.34, 0.34), clamp(st.ey + 0.07, -0.24, 0.26));
      e.u.uPupil.value = damp(e.u.uPupil.value, 0.54 - 0.12 * smooth(0.2, 0.8, st.schrik) + (listen ? 0.05 : think ? -0.04 : 0) + st.energy * 0.02, 4, dt);
      // gesloten bij aaien: de naad ligt hoog, als een lachend oog
      const naad = mix(0, 0.34, st.aai);
      e.op.rotation.x = mix(-1.00 - st.wijd * 1.6 - st.ey * 0.5, 0.30 - naad, dicht); e.neer.rotation.x = mix(1.42 - st.blij * 0.42, 0.26 - naad, dicht);
      e.op.rotation.z = -e.s * 0.10 * (1 - dicht); e.neer.rotation.z = -e.s * 0.10 * (1 - dicht);
    }

    // ademen en gebaren
    const br = Math.sin(T * 1.6) * mv;
    lijf.scale.set(1 + br * 0.006, 1, 1 + br * 0.012 + st.energy * 0.012);
    flynn.scale.set(1 - st.por * 0.10, 1 + st.por * 0.11, 1 - st.por * 0.10); flynn.position.set(0, -VOET * (flynn.scale.y - 1), 0); // voeten blijven staan
    flynn.rotation.set(0, st.hy * 0.10, Math.sin(T * 0.55) * 0.010 * mv + st.aai * -st.aaiX * 0.03 + st.porZ * st.por * 0.10);
    if (talk && (st.gest -= dt) < 0) { st.gest = 1.3 + Math.random() * 2; const w = vleugels[(Math.random() * 2) | 0]; w.t = 0.30 + Math.random() * 0.45; w.h = 0.7 + Math.random() * 0.6; }
    for (const w of vleugels) {
      if ((w.h -= dt) < 0) w.t = 0;
      w.v = damp(w.v, w.t * mv, 5, dt);
      w.piv.rotation.set(-w.v * 0.45, 0, w.s * (br * 0.012 + st.aai * 0.06 + w.v * (1 + 0.12 * Math.sin(T * 9))));
    }
    if (vlucht) vlieg(dt);
    renderer.render(scene, camera);
  }

  // WebGL kan wegvallen op telefoons; dan niet blijven tekenen
  let raf = 0, last = 0, lost = false, seen = true, slow = 0, cnt = 0;
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }); io.observe(canvas);
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!seen || lost || document.hidden || !W) { for (const f of hooks) f(dt); return; }
    step(dt);
    slow += dt; if (++cnt === 50) { if (slow / 50 > 0.030 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); fit(); } else if (slow / 50 > 0.045) for (const d of donzen) { // eerst minder lagen, dan pas glad
      if (d.geometry.instanceCount > 8) { d.geometry.instanceCount = 8; d.material.userData.lagen.value = 8; } else d.visible = false; } slow = cnt = 0; }
  }
  fit(); if (!opt.manual) raf = requestAnimationFrame(loop);
  return api;
}
