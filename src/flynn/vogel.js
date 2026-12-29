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
const LANG = 0.055, HAAR = 0.215; // onderdons en losse haartjes
const donsV = `varying float vL; uniform float uLang; uniform float uLagen;`;
const donsF = `varying float vL; uniform sampler3D uRuis;
  uniform float uFijn;
  // grote plukken, daarbinnen haartjes; elke laag ruis staat anders gedraaid, zodat er geen strepen ontstaan
  const mat3 R1 = mat3(0.36, 0.48, -0.80, -0.80, 0.60, 0.0, 0.48, 0.64, 0.60), R2 = mat3(0.70, -0.50, 0.51, 0.10, 0.78, 0.62, -0.71, -0.38, 0.59);
  void dons(vec3 P, vec3 N, vec3 Z, inout vec3 k, out float a) {
    P *= uFijn; vec3 g = R1 * P;
    float groot = texture(uRuis, g * 0.55).r, krul = texture(uRuis, g * 0.80 + 0.5).r - 0.5;
    P += vec3(krul, 0.0, -krul) * 0.10 * vL;
    float h = 0.26 * groot + 0.36 * texture(uRuis, R2 * P * 1.55 + 0.31).r + 0.38 * texture(uRuis, R1 * R2 * P * 2.9 + 0.63).r;
    float n = clamp((h - 0.22) / 0.50, 0.0, 1.0), d = vL * 0.92;
    a = smoothstep(d - 0.08, d + 0.18, n) * mix(1.0, 0.45, vL * vL);
    float nv = clamp(abs(dot(normalize(N), normalize(Z))), 0.0, 1.0), rand = pow(1.0 - nv, 2.5);
    a *= mix(1.0, smoothstep(0.10, 0.48, nv), smoothstep(0.0, 0.25, vL));
    float zacht = step(1.4, uFijn); k *= mix(mix(0.72, 1.15, vL), mix(0.92, 1.28, vL), zacht) * mix(mix(0.88, 1.08, n), 1.0, zacht); k += vec3(0.30, 0.045, 0.13) * rand * vL;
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
function donsMateriaal(kleur, schaal, lang, n, fijn) { // voor losse delen: vleugels, kuif en oogleden
  const m = new THREE.MeshStandardMaterial({ color: kleur, ...donsOpt });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uRuis: { value: ruis3D() }, uFijn: { value: fijn }, uLang: { value: lang }, uLagen: m.userData.lagen = { value: n }, uS: { value: schaal } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n varying vec3 vP; uniform vec3 uS; ${donsV}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vL = (float(gl_InstanceID) + 1.0) / uLagen; vP = position * uS;
        transformed += (normalize(normal / uS) * uLang * vL - vec3(0.0, uLang * 0.45 * vL * vL, 0.0)) / uS;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying vec3 vP; ${donsF}`)
      .replace('#include <color_fragment>', `{ float da; dons(vP, vNormal, vViewPosition, diffuseColor.rgb, da); diffuseColor.a = da; } if (diffuseColor.a < 0.02) discard;`);
  };
  return m;
}

// lengte van het dons per plek: kort bij ogen en snavel, iets korter op de buik
const vrijGLSL = `
  uniform mat3 uOog;
  float vrij(vec3 P) {
    vec3 oq = uOog * (vec3(abs(P.x), P.yz) - vec3(OOG_P)) / vec3(OOG_S); float vV;
    float achter = step(P.z, 0.0), eo = length(oq) - 1.0 + achter * 9.0, eb = length(vec2(P.x / 0.47, (P.y - 0.50) / 0.42)) + achter * 9.0;
    vV = smoothstep(0.01, 0.07, eo) * mix(0.22, 1.0, smoothstep(0.06, 0.85, eo)) * smoothstep(0.66, 0.80, eb) * mix(0.26, 1.0, smoothstep(0.85, 1.85, eb));
    vV *= mix(0.62, 1.0, smoothstep(0.85, 1.05, length(vec2(P.x / 0.84, (P.y + 0.76) / 0.77)) + step(P.z, 0.0)));
    return vV;
  }`.replace('OOG_P', glsl(OOG.p)).replace('OOG_S', glsl(OOG.s));

// hoe de vacht meebeweegt: verplaatsing van de punt, in haarlengtes
const zwaaiGLSL = `
  uniform vec3 uZwaai, uHand; uniform vec2 uDraai; uniform float uT, uWind;
  vec3 zwaai(vec3 P) {
    vec3 z = uZwaai + vec3(P.z, 0.0, -P.x) * mix(uDraai.x, uDraai.y, smoothstep(-0.62, 0.42, P.y));
    z += uWind * vec3(sin(uT * 1.7 + P.y * 2.6 + P.x * 1.4), 0.35 * sin(uT * 2.3 + P.x * 3.1), cos(uT * 1.3 + P.y * 2.1));
    vec2 h = P.xy - uHand.xy; float d = exp(-dot(h, h) * 2.6) * uHand.z * step(0.0, P.z); // de hand duwt de haartjes opzij en plat
    return z + vec3(h * 1.5, -0.5) * d;
  }`;

// losse haartjes: verspreid over een vorm, in plukjes die samen een kant op vallen
function sprietGeo(basis, aantal, plukken, H = 4) {
  const P = basis.attributes.position, N = basis.attributes.normal, I = basis.index, A = V(), B = V(), C = V(), som = [0]; let z = 99;
  const rnd = () => (z = (z * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < I.count; i += 3) { A.fromBufferAttribute(P, I.getX(i)); B.fromBufferAttribute(P, I.getX(i + 1)).sub(A); C.fromBufferAttribute(P, I.getX(i + 2)).sub(A); som.push(som[som.length - 1] + B.cross(C).length()); }
  const tot = som[som.length - 1], prik = () => {
    const q = rnd() * tot; let lo = 0, hi = som.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; som[m] <= q ? lo = m : hi = m; }
    let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = [1 - u - v, u, v];
    A.set(0, 0, 0); C.set(0, 0, 0); for (let k = 0; k < 3; k++) { const i = I.getX(lo * 3 + k); A.addScaledVector(B.fromBufferAttribute(P, i), w[k]); C.addScaledVector(B.fromBufferAttribute(N, i), w[k]); }
    C.normalize();
  };
  const pk = []; for (let n = 0; n < plukken; n++) { prik(); pk.push([A.x, A.y, A.z, rnd(), rnd() - 0.5]); }
  const aB = new Float32Array(aantal * 3), aN = new Float32Array(aantal * 3), aR = new Float32Array(aantal * 3), aP = new Float32Array(aantal * 4);
  for (let n = 0; n < aantal; n++) {
    prik(); let best = pk[0], dm = 1e9; for (const k of pk) { const d = (k[0] - A.x) ** 2 + (k[1] - A.y) ** 2 + (k[2] - A.z) ** 2; if (d < dm) { dm = d; best = k; } }
    aB.set([A.x, A.y, A.z], n * 3); aN.set([C.x, C.y, C.z], n * 3); aR.set([rnd(), rnd() - 0.5, rnd() - 0.5], n * 3); aP.set([best[0] - A.x, best[1] - A.y, best[2] - A.z, best[3]], n * 4);
  }
  const g = new THREE.InstancedBufferGeometry(), pos = [], idx = [];
  for (let j = 0; j <= H; j++) for (const x of [-0.5, 0.5]) pos.push(x, j / H, 0);
  for (let j = 0; j < H; j++) { const a = j * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.instanceCount = aantal;
  for (const [n, a, k] of [['aB', aB, 3], ['aN', aN, 3], ['aR', aR, 3], ['aP', aP, 4]]) g.setAttribute(n, new THREE.InstancedBufferAttribute(a, k));
  return g;
}
// deel: null = het lijf, anders { kleur, lang, kam, eind } voor schouder en veren
function sprietMateriaal(uni, breed, deel = null) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, envMapIntensity: 0.9, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, { uBreed: breed }, deel ? { uKleur: { value: deel.kleur }, uKam: { value: deel.kam }, uLH: { value: deel.lang }, uEind: { value: deel.eind } } : {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n attribute vec3 aB, aN, aR; attribute vec4 aP; varying vec3 vB; varying vec3 vT; uniform float uBreed; ${deel ? 'uniform vec3 uKam; uniform float uLH, uEind;' : ''} ${vrijGLSL} ${zwaaiGLSL} ${buigGLSL}`)
      .replace('#include <beginnormal_vertex>', deel ? 'vec3 objectNormal = aN;' : `vec3 objectNormal = aN; if (aB.y < -0.10) objectNormal.y /= ${BUIK.toFixed(2)}; objectNormal = normalize(kopM(kopW(aB.y)) * objectNormal);`)
      .replace('#include <begin_vertex>', `
        float t = position.y; vB = aB; vT = vec3(t, aR.x, aP.w);
        ${deel ? `
        float lv = mix(1.0, 0.30, smoothstep(0.15, 0.85, aB.y * uEind)), lang = uLH * lv * (0.65 + 0.55 * aR.x); vec3 kam = uKam, mee = uZwaai * 0.35;`
        : `
        // voller op borst en wangen, korter op de kruin; per pluk verschillend
        float voor = smoothstep(-0.2, 0.5, aB.z), lv = vrij(aB), vol = 0.80 + 0.36 * voor * exp(-pow((aB.y + 0.18) / 0.34, 2.0)) + 0.26 * exp(-pow((aB.y - 0.22) / 0.28, 2.0)) * smoothstep(0.5, 0.8, abs(aB.x)) - 0.16 * smoothstep(1.1, 1.5, aB.y);
        float lang = ${HAAR.toFixed(3)} * lv * vol * (0.62 + 0.40 * aP.w + 0.34 * aR.x);
        vec3 kam = normalize(vec3(aB.x * 0.45, -1.0, 0.0) + vec3(aP.w - 0.5, 0.0, 0.0) * 1.1), mee = zwaai(aB);`}
        kam -= aN * dot(kam, aN); // langs de huid
        vec3 as1 = ${deel ? 'aN * 0.26 + kam * 0.80' : 'aN * 0.62 + kam * 0.45'} + vec3(aR.y, aR.z, aR.y) * 0.34, as2 = kam * 0.42 - aN * 0.16 + mee;
        vec3 weg = as1 * t + as2 * t * t; float wl = length(weg); weg *= min(1.0, 1.15 / max(wl, 0.001));
        vec3 transformed = aB + weg * lang + aP.xyz * 0.62 * t * t * min(1.0, lv * 1.4);
        ${deel ? '' : buigPos.replace('kopW(position.y)', 'kopW(aB.y)')}`)
      .replace('#include <project_vertex>', `
        vec4 mvPosition = modelViewMatrix * vec4(transformed, 1.0); vec3 kijk = normalize(-mvPosition.xyz), nn = normalize(normalMatrix * objectNormal);
        vec3 zij = cross(normalize((modelViewMatrix * vec4(as1 + 2.0 * as2 * t, 0.0)).xyz), kijk); zij /= max(length(zij), 0.02);
        mvPosition.xyz += zij * position.x * uBreed * ${deel ? '0.6' : '1.0'} * mix(0.55, 1.0, lv) * step(0.05, lv) * smoothstep(-0.55, -0.20, dot(nn, kijk)) * pow(1.0 - t, 0.7) * (0.8 + 0.5 * aR.x);
        gl_Position = projectionMatrix * mvPosition;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n varying vec3 vB; varying vec3 vT; ${deel ? 'uniform vec3 uKleur;' : ''}`)
      .replace('#include <color_fragment>', `${deel ? 'vec3 k = uKleur;' : `
        vec3 k = mix(vec3(0.420, 0.008, 0.078), vec3(0.480, 0.010, 0.128), smoothstep(-0.9, 1.3, vB.y));
        k = mix(k, vec3(0.440, 0.062, 0.235), (1.0 - smoothstep(0.96, 1.02, length(vec2(vB.x / 0.84, (vB.y + 0.76) / 0.77)))) * step(0.0, vB.z));
        k = mix(k, vec3(0.90, 0.13, 0.27), 0.55 * smoothstep(1.05, 0.25, length((vec2(abs(vB.x), vB.y) - vec2(0.735, 0.36)) / vec2(0.20, 0.135))) * step(0.0, vB.z));`}
        diffuseColor.rgb = k * mix(0.62, 1.42, vT.x) * (0.84 + 0.18 * vT.y + 0.16 * vT.z) + vec3(0.13, 0.02, 0.06) * vT.x * vT.x;`)
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); // niet omklappen op de achterkant
  };
  m.customProgramCacheKey = () => (deel ? 'spriet-deel' : 'spriet-lijf');
  return m;
}

function huidMateriaal(uni, dons = 0) {
  const m = dons ? new THREE.MeshStandardMaterial({ color: 0xffffff, ...donsOpt }) : new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, sheen: 0.24, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xff6f9e), envMapIntensity: 0.85 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uni, dons ? { uRuis: { value: ruis3D() }, uFijn: { value: 1 }, uLang: { value: LANG }, uLagen: m.userData.lagen = { value: dons } } : {});
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\n varying vec3 vP; ${dons ? donsV + ' varying float vV;' + vrijGLSL + zwaaiGLSL : ''} ${buigGLSL}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n if (position.y < -0.10) objectNormal.y /= ${BUIK.toFixed(2)}; objectNormal = normalize(kopM(kopW(position.y)) * objectNormal);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n vP = position;
        #ifdef DONS
          vL = (float(gl_InstanceID) + 1.0) / uLagen; // rond ogen en snavel loopt het dons uit
          vV = vrij(position);
          transformed += (normal * vL + (zwaai(position) * 0.6 - vec3(0.0, 0.45, 0.0)) * vL * vL) * uLang * vV;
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
        vec3 hoog = vec3(0.480, 0.010, 0.128), laag = vec3(0.420, 0.008, 0.078);
        vec3 kl = mix(laag, hoog, smoothstep(-0.9, 1.3, vP.y));
        float bk = buik(vP), br = borst(vP);
        kl = mix(kl, vec3(0.440, 0.062, 0.235), bk);
        float rand = br * (1.0 - br) * 4.0 * vaag(vP);
        kl *= 1.0 - 0.28 * rand;
        // blosjes
        float bl = length((vec2(abs(vP.x), vP.y) - vec2(0.735, 0.36)) / vec2(0.20, 0.135));
        kl = mix(kl, vec3(0.90, 0.13, 0.27), 0.62 * smoothstep(1.0, 0.25, bl) * step(0.0, vP.z));
        float mk = 1.0 - pow(min(1.0, abs(vP.x) / 0.43), 1.9);
        float mond = smoothstep(0.0, 0.02, vP.y - (0.55 - 0.41 * pow(max(mk, 0.0), 0.8))) * (1.0 - smoothstep(0.52, 0.54, vP.y - 0.16 * max(mk, 0.0))) * step(0.0, vP.z) * step(0.001, mk);
        kl = mix(kl, vec3(0.045, 0.004, 0.012), mond);
        // donkere rand waar de huid het oog raakt
        vec3 oq = uOog * (vec3(abs(vP.x), vP.yz) - vec3(OOG_P)) / vec3(OOG_S);
        kl = mix(vec3(0.030, 0.003, 0.016), kl, smoothstep(0.045, 0.085, length(oq) - 1.0 + step(vP.z, 0.0)));
        diffuseColor.rgb = kl;
        #ifdef DONS
          { float da; dons(vP, vNormal, vViewPosition, diffuseColor.rgb, da); diffuseColor.a = da * smoothstep(0.02, 0.16, vV) * (1.0 - 0.35 * br); } if (diffuseColor.a < 0.02) discard;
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

// veer vanaf de oorsprong omhoog: smal begin, ronde punt, naar achteren gebogen
function veerGeo(l, b, dik, buig, M = 28, N = 26) {
  const pos = [], idx = [], n = M + 1;
  for (let j = 0; j <= N; j++) {
    const t = j / N, w = b * 1.86 * Math.pow(t, 0.62) * Math.pow(1 - t, 0.44);
    for (let i = 0; i <= M; i++) { const a = (i / M) * Math.PI * 2, c = Math.cos(a); pos.push(Math.sin(a) * w, l * t, c * w * dik + (c > 0 ? 0.10 * w * (1 - Math.abs(Math.sin(a))) : 0) - buig * t * t); }
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * n + i; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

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
  const roze = new THREE.MeshPhysicalMaterial({ color: lin(0.46, 0.010, 0.108), roughness: 0.5, sheen: 0.28, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xff6f9e), envMapIntensity: 0.85 });
  const veer = roze.clone(); veer.color = lin(0.33, 0.006, 0.078);
  const lidMat = roze.clone(); lidMat.color = lin(0.46, 0.010, 0.115); lidMat.side = THREE.DoubleSide;
  const hoorn = new THREE.MeshPhysicalMaterial({ color: 0x574c60, roughness: 0.60, clearcoat: 0.12, clearcoatRoughness: 0.5, envMapIntensity: 0.55, side: THREE.DoubleSide });
  hoorn.onBeforeCompile = (s) => { // binnenkant van de snavel is mond
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n if (!gl_FrontFacing) diffuseColor.rgb = vec3(0.085, 0.012, 0.022);');
  };
  const poot = new THREE.MeshPhysicalMaterial({ color: 0x554a5b, roughness: 0.5, clearcoat: 0.15 });
  const donker = new THREE.MeshStandardMaterial({ color: 0x2a0a1b, roughness: 0.55 });

  const flynn = new THREE.Group(); scene.add(flynn);
  const uni = { uZwaai: { value: V(0, 0, 0) }, uHand: { value: V(0, 0, 0) }, uDraai: { value: new THREE.Vector2() }, uT: { value: 0 }, uWind: { value: calm ? 0 : 0.10 }, uKop: { value: new THREE.Matrix3() }, uOp: { value: 0 }, uOog: { value: new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...OOG.r, 'YXZ')).transpose()) } };
  const lijf = new THREE.Mesh(lijfGeo(lite ? 120 : 176, lite ? 96 : 140), huidMateriaal(uni));
  lijf.customDepthMaterial = diepteMateriaal(uni); lijf.castShadow = lijf.receiveShadow = true; lijf.frustumCulled = false;
  flynn.add(lijf);
  const LAGEN = lite ? 5 : 8, donzen = [];
  const plak = (geo, mat, ouder) => { const d = new THREE.Mesh(schillen(geo, LAGEN), mat); d.frustumCulled = false; d.receiveShadow = true; d.renderOrder = donzen.length; ouder.add(d); donzen.push(d); return d; };
  plak(lijfGeo(lite ? 72 : 96, lite ? 60 : 76), huidMateriaal(uni, LAGEN), lijf);
  const breed = { value: lite ? 0.050 : 0.036 }, haren = [];
  const beplant = (ouder, geo, n, plukken, deel) => { const h = new THREE.Mesh(sprietGeo(geo, n, plukken, lite ? 3 : 4), sprietMateriaal(uni, breed, deel)); h.frustumCulled = false; h.receiveShadow = true; ouder.add(h); haren.push(h); };
  beplant(lijf, lijfGeo(72, 60), lite ? 13000 : 30000, lite ? 700 : 1100, null);
  const EEN = V(1, 1, 1), pluis = (m, lang, fijn = 1.5, schaal = EEN, geo = m.geometry) => plak(geo, donsMateriaal(m.material.color, schaal, lang, LAGEN, fijn), m);
  const veertje = (g, l, b, dik, buig, mat, lang) => { const m = new THREE.Mesh(veerGeo(l, b, dik, buig), mat); m.castShadow = m.receiveShadow = true; g.add(m); beplant(m, m.geometry, lite ? 260 : 620, 34, { kleur: mat.color, lang: 0.12, kam: V(0, 1, 0), eind: 1 / l }); return m; };

  const kop = new THREE.Group(); kop.position.y = PIVOT; kop.scale.setScalar(KOP); flynn.add(kop);
  const K = new THREE.Group(); K.position.y = -PIVOT; kop.add(K); // inhoud in lijfmaten

  /* kuif */
  const kuif = new THREE.Group(); kuif.position.set(-0.01, 1.47, 0.0); kuif.scale.setScalar(1.22); K.add(kuif);
  for (const [x, z, rz, l, b, buig] of [[-0.05, 0.00, 0.46, 0.42, 0.098, 0.12], [0.0, 0.05, 0.02, 0.50, 0.112, 0.15], [0.05, 0.01, -0.46, 0.48, 0.102, 0.14]]) {
    const g = new THREE.Group(); g.position.set(x, -0.06, z); g.rotation.z = rz; kuif.add(g); veertje(g, l, b, 0.55, buig, roze, 0.018);
  }

  /* ogen */
  const ogen = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * OOG.p[0], OOG.p[1], OOG.p[2]); g.rotation.set(OOG.r[0], s * OOG.r[1], s * OOG.r[2], 'YXZ'); g.scale.set(...OOG.s); K.add(g);
    const u = { uBlik: { value: new THREE.Vector2() }, uPupil: { value: 0.54 } };
    const bal = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), oogMateriaal(u)); bal.receiveShadow = true; g.add(bal);
    const lid = (d) => {
      const p = new THREE.Group(); p.rotation.order = 'ZXY';
      const cap = new THREE.Mesh(new THREE.SphereGeometry(1.035, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), lidMat); cap.rotation.z = d < 0 ? Math.PI : 0; cap.castShadow = cap.receiveShadow = true; pluis(cap, 0.022, 1.25, V(...OOG.s));
      const rand = new THREE.Mesh(new THREE.TorusGeometry(1.085, 0.040, 10, 60, 2.2), donker); rand.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.1);
      p.add(cap, rand); g.add(p); return p;
    };
    return { g, u, s, op: lid(1), neer: lid(-1) };
  });

  /* snavel */
  const boven = new THREE.Group(), kaak = new THREE.Group();
  const S = new THREE.Group(); S.position.set(0, HOEK.y * (1 - SN), HOEK.z * (1 - SN) + 0.03); S.scale.set(SN * 1.11, SN, SN); K.add(S); // kleiner, rond de mondhoek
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
    const schouder = bol(0.155, 0.42, 0.33, roze, 40); schouder.position.set(s * 0.09, -0.38, 0); v.add(schouder);
    { const sg = new THREE.SphereGeometry(1, 28, 20).scale(0.155, 0.42, 0.33), h = new THREE.Group(); h.position.copy(schouder.position); v.add(h); beplant(h, sg, lite ? 900 : 2200, 110, { kleur: roze.color, lang: 0.19, kam: V(0, -1, 0), eind: 0 }); }
    for (const [x, y, z, l, b, rz, mat] of [
      [0.03, -0.50, 0.10, 0.98, 0.150, -0.06, veer], [0.10, -0.50, 0.03, 0.96, 0.150, 0.08, roze], [0.155, -0.46, -0.05, 0.88, 0.142, 0.22, veer], [0.19, -0.40, -0.12, 0.76, 0.128, 0.37, roze],
      [0.075, -0.34, 0.17, 0.66, 0.145, -0.02, roze], [0.15, -0.32, 0.09, 0.62, 0.135, 0.16, roze],
    ]) { const g = new THREE.Group(); g.position.set(s * x, y, z); g.rotation.set(0, 0, Math.PI + s * rz); v.add(g); veertje(g, l, b, 0.60, -0.03, mat, 0.016); }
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

  /* de vacht hangt aan een veer: hij blijft achter bij elke beweging en zwiept na */
  const vv = { p: V(0, 0, 0), v: V(0, 0, 0), d: [0, 0], dv: [0, 0], x: null, yaw: 0, kop: 0 }, nu_ = V(0, 0, 0), doel_ = V(0, 0, 0);
  function vacht(dt) {
    if (dt <= 0) return; const kr = calm ? 0.25 : 1;
    nu_.set(flynn.position.x + flynn.rotation.z * -0.8, flynn.position.y + st.por * 0.16 + kop.position.y, flynn.position.z);
    const yaw = flynn.rotation.y, ky = yaw + kop.rotation.y - kop.rotation.z * 0.5;
    if (!vv.x) { vv.x = nu_.clone(); vv.yaw = yaw; vv.kop = ky; }
    doel_.copy(nu_).sub(vv.x).multiplyScalar(-0.24 * kr / dt).clampLength(0, 0.95); // achterblijven
    const c = Math.cos(yaw), sn = Math.sin(yaw), wx = doel_.x; doel_.x = wx * c - doel_.z * sn; doel_.z = wx * sn + doel_.z * c;
    const td = [clamp(-0.22 * kr * (yaw - vv.yaw) / dt, -0.8, 0.8), clamp(-0.26 * kr * (ky - vv.kop) / dt, -0.8, 0.8)];
    vv.x.copy(nu_); vv.yaw = yaw; vv.kop = ky;
    for (let i = 0, n = Math.ceil(dt / 0.012), h = dt / n; i < n; i++) {
      for (const a of ['x', 'y', 'z']) { vv.v[a] += (210 * (doel_[a] - vv.p[a]) - 9 * vv.v[a]) * h; vv.p[a] += vv.v[a] * h; }
      for (const k of [0, 1]) { vv.dv[k] += (210 * (td[k] - vv.d[k]) - 9 * vv.dv[k]) * h; vv.d[k] += vv.dv[k] * h; }
    }
    uni.uZwaai.value.copy(vv.p); uni.uDraai.value.set(vv.d[0], vv.d[1]); uni.uT.value = T;
    uni.uHand.value.set(st.aaiX, clamp(st.aaiY + Math.sin(T * 2.6) * 0.12, -1.3, 1.5), st.aai * 1.7);
  }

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
    vacht(dt);
    renderer.render(scene, camera);
  }

  // te traag: eerst minder haartjes, dan zonder onderdons, dan pas glad
  let trap = 0;
  function lichter() {
    trap++;
    if (trap === 1) { breed.value *= 1.4; for (const h of haren) h.geometry.instanceCount = Math.ceil(h.geometry.instanceCount / 2); }
    else if (trap === 2) for (const d of donzen) d.visible = false;
    else for (const h of haren) h.visible = false;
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
    slow += dt; if (++cnt === 50) { if (slow / 50 > 0.030 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); fit(); } else if (slow / 50 > 0.045) lichter(); slow = cnt = 0; }
  }
  fit(); if (!opt.manual) raf = requestAnimationFrame(loop);
  return api;
}
