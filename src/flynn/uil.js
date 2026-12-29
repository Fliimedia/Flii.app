// De uil van flii.app: volledig in code opgebouwd 3D-model (three.js).
// createOwl(canvas, opties) geeft een object terug met:
//   mode = 'idle' | 'listen' (typen) | 'hear' (spraak) | 'think' | 'speak'
//   mouth(open 0..1, rond 0..1)   mondstand, elke frame te zetten
//   look(x, y)                    kijkrichting, -1..1
//   frame('full' | 'bust')        uitsnede
//   onFrame(fn), dispose()
import * as THREE from 'three';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

function rng(seed) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- veren ---------- */

// Een veer als gebogen vlak: wortel op y=0, punt op y=1.
function featherGeo(rows, cols, pointy) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows;
    const w = pointy
      ? Math.pow(Math.sin(Math.PI * Math.pow(mix(0.08, 1, t), 0.62)), 0.8) + 0.02
      : Math.min(1, 0.35 + t * 1.6) * Math.sqrt(Math.max(0, 1 - Math.pow(t, 5))) + 0.015;
    for (let i = 0; i <= cols; i++) {
      const s = (i / cols) * 2 - 1;
      const x = s * 0.5 * w;
      const y = t - Math.abs(s) * 0.05 * t;
      const z = -0.16 * t * t - 0.5 * x * x + 0.05 * Math.sin(t * Math.PI);
      pos.push(x, y, z);
      uv.push(i / cols, t);
    }
  }
  const n = cols + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const a = j * n + i;
    idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function featherMaterial(uniforms) {
  const m = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.82, side: THREE.DoubleSide,
    sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xfff6ea), envMapIntensity: 0.8,
  });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        attribute vec3 aCol; attribute vec4 aSpot; attribute float aBars;
        varying vec3 vCol; varying vec4 vSpot; varying float vBars; varying vec2 vF;
        uniform float uTime; uniform float uSway;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vCol = aCol; vSpot = aSpot; vBars = aBars; vF = uv;
        float ph = instanceMatrix[3].x * 5.1 + instanceMatrix[3].y * 3.7 + instanceMatrix[3].z * 4.3;
        transformed.z += uv.y * uv.y * uSway * (0.035 * sin(uTime * 1.7 + ph) + 0.02 * sin(uTime * 3.1 + ph * 2.3));`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vCol; varying vec4 vSpot; varying float vBars; varying vec2 vF;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float cx = abs(vF.x - 0.5) * 2.0;
        float barb = 0.5 + 0.5 * sin((vF.y * 1.6 - cx * 0.55) * 95.0);
        float fine = 1.0 - smoothstep(0.35, 1.4, fwidth(vF.y * 152.0) / 3.1416);
        float shaft = (1.0 - smoothstep(0.0, 0.10, cx)) * (1.0 - vF.y * 0.7);
        vec3 fc = vCol * (1.0 - 0.13 * barb * fine);
        float by = vF.y + cx * cx * 0.10;
        float mask;
        if (vBars < 1.5) {
          mask = 1.0 - smoothstep(0.75, 1.05, length(vec2(cx / 0.80, (by - 0.80) / 0.095)));
        } else {
          float f = abs(fract(by * vBars) - 0.5);
          mask = (1.0 - smoothstep(0.13, 0.19, f)) * smoothstep(1.0, 0.72, cx) * step(0.2, vF.y);
        }
        fc = mix(fc, vSpot.rgb * (0.85 + 0.15 * barb), mask * vSpot.a);
        fc *= 1.0 - 0.10 * shaft;
        fc *= mix(vec3(0.44, 0.42, 0.42), vec3(1.0), smoothstep(0.02, 0.62, vF.y));
        diffuseColor.rgb = fc;`);
  };
  return m;
}

const _m = new THREE.Matrix4(), _x = V(), _y = V(), _z = V();
function buildFeathers(list, geo, mat) {
  const g = geo.clone(), n = list.length;
  const col = new Float32Array(n * 3), spot = new Float32Array(n * 4), bars = new Float32Array(n);
  const mesh = new THREE.InstancedMesh(g, mat, n);
  list.forEach((f, i) => {
    _y.copy(f.flow).addScaledVector(f.n, -f.flow.dot(f.n)).normalize();
    _y.multiplyScalar(Math.cos(f.lift)).addScaledVector(f.n, Math.sin(f.lift)).normalize();
    _x.crossVectors(_y, f.n).normalize();
    _z.crossVectors(_x, _y).normalize();
    _m.makeBasis(_x.clone().multiplyScalar(f.wid), _y.clone().multiplyScalar(f.len), _z.clone().multiplyScalar(f.len));
    _m.setPosition(f.p);
    mesh.setMatrixAt(i, _m);
    col.set([f.col.r, f.col.g, f.col.b], i * 3);
    const s = f.spot;
    spot.set(s ? [s.r, s.g, s.b, f.spotA ?? 1] : [0, 0, 0, 0], i * 4);
    bars[i] = f.bars || 1;
  });
  g.setAttribute('aCol', new THREE.InstancedBufferAttribute(col, 3));
  g.setAttribute('aSpot', new THREE.InstancedBufferAttribute(spot, 4));
  g.setAttribute('aBars', new THREE.InstancedBufferAttribute(bars, 1));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
}

// Strooit veren gelijkmatig over een oppervlak surf(richting) => punt.
function scatter(n, surf, spec, rand) {
  const out = [], grid = new Map(), cell = 0.09;
  const order = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) { const j = (rand() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  const d = V(), t1 = V(), t2 = V(), e = 0.01;
  for (const i of order) {
    const y = 1 - 2 * (i + 0.5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963 + rand() * 0.02;
    d.set(Math.cos(a) * r, y, Math.sin(a) * r);
    const p = surf(d.clone());
    t1.set(-d.z, 0, d.x).normalize(); t2.crossVectors(d, t1);
    const pa = surf(d.clone().addScaledVector(t1, e).normalize()).sub(p);
    const pb = surf(d.clone().addScaledVector(t2, e).normalize()).sub(p);
    const nor = V().crossVectors(pb, pa).normalize();
    if (nor.dot(d) < 0) nor.negate();
    const f = spec(p, nor, d);
    if (!f) continue;
    const gap = f.gap ?? f.wid * 0.5;
    const kx = Math.floor(p.x / cell), ky = Math.floor(p.y / cell), kz = Math.floor(p.z / cell);
    let ok = true;
    for (let ax = -1; ax <= 1 && ok; ax++) for (let ay = -1; ay <= 1 && ok; ay++) for (let az = -1; az <= 1 && ok; az++) {
      const b = grid.get(`${kx + ax},${ky + ay},${kz + az}`);
      if (b) for (const q of b) if (q.distanceToSquared(p) < gap * gap) { ok = false; break; }
    }
    if (!ok) continue;
    const k = `${kx},${ky},${kz}`;
    (grid.get(k) || grid.set(k, []).get(k)).push(p);
    out.push({ p, n: nor, ...f });
  }
  return out;
}

function skin(surf, color, shrink = 0.985) {
  const g = new THREE.SphereGeometry(1, 64, 48), a = g.attributes.position, v = V();
  for (let i = 0; i < a.count; i++) {
    v.fromBufferAttribute(a, i).normalize();
    const p = surf(v.clone()).multiplyScalar(shrink);
    a.setXYZ(i, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 1 }));
  m.castShadow = m.receiveShadow = true;
  return m;
}

/* ---------- snavel ---------- */

// Buisvormig oppervlak langs een kromme met een boog als doorsnede.
function mandible(curve, width, top, bottom) {
  const L = 36, R = 28, pos = [], idx = [];
  for (let j = 0; j <= L; j++) {
    const t = j / L, c = curve.getPoint(t), tan = curve.getTangent(t);
    const up = V(0, tan.z, -tan.y).normalize();
    for (let i = 0; i <= R; i++) {
      const a = (i / R) * Math.PI * 2, s = Math.sin(a), h = s > 0 ? top(t) : bottom(t);
      const x = Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.85) * width(t);
      pos.push(x, c.y + up.y * s * h, c.z + up.z * s * h);
    }
  }
  const n = R + 1;
  for (let j = 0; j < L; j++) for (let i = 0; i < R; i++) {
    const a = j * n + i;
    idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- oog ---------- */

function eyeMaterial(uPupil) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.9 });
  m.onBeforeCompile = (s) => {
    s.uniforms.uPupil = uPupil;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vO; varying vec3 vE;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vO = normalize(position);
        vE = normalize((inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz - position);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vO; varying vec3 vE; uniform float uPupil;
        float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
        float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 o = normalize(vO);
        vec2 q = o.xy - (vE.xy - o.xy * vE.z) * 0.10 * smoothstep(1.0, 0.3, length(o.xy));
        float r = length(q) / 0.86;
        float an = atan(q.y, q.x) + 3.14159;
        float k = an / 6.28318;
        float fib = n1(k * 90.0 + sin(r * 9.0) * 0.6) * 0.6 + n1(k * 210.0) * 0.4;
        vec3 iris = mix(vec3(1.0, 0.70, 0.07), vec3(0.93, 0.36, 0.015), smoothstep(uPupil, 1.0, r));
        iris *= 0.66 + 0.58 * fib;
        iris += vec3(0.32, 0.20, 0.02) * (1.0 - smoothstep(0.0, 0.16, abs(r - uPupil - 0.10)));
        iris *= 1.0 - 0.9 * smoothstep(0.84, 1.0, r);
        iris *= 1.0 - 0.38 * smoothstep(0.1, 0.8, o.y);
        float e = 0.02 + fwidth(r);
        diffuseColor.rgb = mix(vec3(0.004), iris, smoothstep(uPupil - e, uPupil + e, r)) * smoothstep(0.42, 0.56, o.z);`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += diffuseColor.rgb * 0.20;
        vec3 vo = normalize(vO);
        totalEmissiveRadiance += vec3(1.1) * (1.0 - smoothstep(0.085, 0.105, length((vo.xy - vec2(-0.27, 0.30)) * vec2(1.0, 0.88))));
        totalEmissiveRadiance += vec3(0.55) * (1.0 - smoothstep(0.03, 0.05, length(vo.xy - vec2(0.27, -0.27))));`);
  };
  return m;
}

/* ---------- omgeving ---------- */

function studio(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color(0x8f9196);
  const box = (x, y, z, w, h, i, c = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m);
  };
  box(-5, 5, 6, 3.4, 3.4, 9);
  box(6, 2.5, 4, 1.4, 4.5, 3.5);
  box(0, 8, 0, 9, 9, 1.6);
  box(0, -7, 0, 14, 14, 0.55, 0xefe6d8);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.02).texture;
  g.dispose();
  return t;
}

/* ---------- de uil ---------- */

export function createOwl(canvas, opt = {}) {
  const lite = opt.lite ?? (matchMedia('(max-width: 700px)').matches || (navigator.hardwareConcurrency || 8) <= 4);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rand = rng(11);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.99;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = studio(renderer);
  scene.environmentIntensity = 0.62;
  const camera = new THREE.PerspectiveCamera(20, 1, 1, 40);

  const key = new THREE.DirectionalLight(0xfffaf2, 2.75);
  key.position.set(-3.6, 5.4, 5.6);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(lite ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -2.2, near: 1, far: 16 });
  key.shadow.normalBias = 0.025; key.shadow.bias = -0.0006; key.shadow.radius = 5;
  const rim = new THREE.DirectionalLight(0xdfe9ff, 1.7); rim.position.set(4.5, 3, -4);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35); fill.position.set(4, 0.5, 5);
  scene.add(key, rim, fill);

  const uni = { uTime: { value: 0 }, uSway: { value: calm ? 0 : 1 } };
  const fMat = featherMaterial(uni);
  const soft = featherGeo(5, 2, false), blade = featherGeo(4, 2, true), long = featherGeo(12, 4, false);

  const C = (h) => new THREE.Color(h);
  const white = C(0xfdfbf7), cream = C(0xf1eeea), ink = C(0x17161a), grey = C(0x4a474b), red = C(opt.accent || 0xe5231b);
  const tint = () => white.clone().lerp(cream, rand()).multiplyScalar(0.93 + rand() * 0.07);
  const dot = (pRed) => (rand() < pRed ? red : rand() < 0.75 ? ink : grey);

  const owl = new THREE.Group(); scene.add(owl);
  const torso = new THREE.Group(); owl.add(torso);

  /* lijf */
  const bodyS = (d) => {
    const top = smooth(0.1, 1, d.y), low = smooth(-0.2, -1, d.y);
    const w = 0.90 * (1 - 0.10 * top) * (1 - 0.10 * low);
    const z = (d.z > 0 ? 0.80 : 0.70) * (1 - 0.14 * top);
    return V(d.x * w, d.y * 1.22 - 0.02, d.z * z + 0.10 * Math.max(0, d.z) * (1 - Math.pow(d.y - 0.05, 2)));
  };
  torso.add(skin(bodyS, 0xcfc8be, 0.97));
  const D = lite ? 0.72 : 1;
  const bodyF = scatter(9000, bodyS, (p, n) => {
    if (p.y > 0.98) return null;
    const front = smooth(-0.1, 0.5, n.z), k = smooth(0.9, -0.9, p.y);
    const len = mix(0.20, 0.31, k) * (0.9 + rand() * 0.2);
    const spotted = rand() < mix(0.8, 0.62, front) * smooth(0.62, -0.15, p.y);
    return {
      len, wid: len * 0.62, gap: len * 0.225 / Math.sqrt(D), lift: 0.20 + rand() * 0.13,
      flow: V(p.x * 0.18 + (rand() - 0.5) * 0.18, -1, p.z * 0.1), col: tint(),
      spot: spotted ? dot(0.10) : null, spotA: mix(0.8, 0.97, rand()),
    };
  }, rand);
  torso.add(buildFeathers(bodyF, soft, fMat));

  const puff = scatter(lite ? 2600 : 5200, bodyS, (p, n) => p.y > 0.95 ? null : {
    len: 0.17 + rand() * 0.10, wid: 0.05, gap: 0.035, lift: 0.42 + rand() * 0.25, col: white.clone(),
    flow: V(p.x * 0.4 + (rand() - 0.5) * 0.7, -1, (rand() - 0.5) * 0.5),
  }, rand).filter((f) => f.p.y > 0.42 || rand() < 0.16);
  const down = buildFeathers(puff, blade, fMat); down.castShadow = false; torso.add(down);

  /* staart */
  const tail = [];
  for (let i = -4; i <= 4; i++) tail.push({
    p: V(i * 0.075, -0.72 - Math.abs(i) * 0.01, -0.52 - Math.abs(i) * 0.012), n: V(i * 0.08, 0.35, -1).normalize(), flow: V(i * 0.06, -1, -0.35),
    len: 0.92, wid: 0.23, lift: 0, col: tint(), spot: ink, spotA: 0.85, bars: 5,
  });
  torso.add(buildFeathers(tail, long, fMat));

  /* vleugels */
  const wings = [-1, 1].map((s) => {
    const piv = new THREE.Group(); piv.position.set(s * 0.71, 0.60, 0.02);
    const wS = (d) => {
      const y = d.y * 0.86, k = (1 - d.y) / 2;
      return V(s * (0.12 + 0.10 * Math.sin(k * Math.PI)) + d.x * 0.155, y - 0.62, d.z * 0.50 * (1 - 0.35 * k * k) - 0.05 - 0.20 * k);
    };
    piv.add(skin(wS, 0xbdb6ac, 0.99));
    const list = scatter(4200, wS, (p, n) => {
      const k = clamp((0.24 - p.y) / 1.7);
      const len = mix(0.17, 0.42, smooth(0.05, 0.85, k)) * (0.92 + rand() * 0.16);
      return {
        len, wid: Math.min(0.17, len * 0.60), gap: len * 0.235 / Math.sqrt(D), lift: 0.13 + rand() * 0.08,
        flow: V(-s * 0.05, -1, -0.32 * k + (rand() - 0.5) * 0.08), col: tint(),
        spot: rand() < 0.86 ? dot(0.09) : null, spotA: 0.92, bars: k > 0.55 ? 3 : 1,
      };
    }, rand);
    piv.add(buildFeathers(list, soft, fMat));
    const prim = [];
    for (let i = 0; i < 9; i++) {
      const u = i / 8;
      prim.push({
        p: V(s * (0.17 - u * 0.05), -0.80 - u * 0.12, 0.10 - u * 0.52), n: V(s, 0, 0.28 - u * 0.5).normalize(),
        flow: V(-s * 0.16, -1, -0.30 - u * 0.10), len: 0.74 + 0.16 * Math.sin(u * 2.4), wid: 0.17, lift: 0.02,
        col: tint(), spot: ink, spotA: 0.92, bars: 5,
      });
    }
    piv.add(buildFeathers(prim, long, fMat));
    torso.add(piv);
    return { piv, s, v: 0, t: 0 };
  });

  /* poten */
  const horn = new THREE.MeshPhysicalMaterial({ color: 0x141317, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 1.1, side: THREE.DoubleSide });
  for (const s of [-1, 1]) for (const a of [-0.42, 0, 0.42]) {
    const g = new THREE.Group();
    g.position.set(s * 0.34 + a * 0.26, -1.17, 0.42 - Math.abs(a) * 0.10); g.rotation.y = a * 0.9 + s * 0.12;
    const tS = (d) => V(d.x * 0.075, d.y * 0.068, d.z * 0.23 + 0.10);
    g.add(skin(tS, 0xd8d1c6));
    g.add(buildFeathers(scatter(900, tS, (p, n) => ({
      len: 0.085 + rand() * 0.03, wid: 0.034, gap: 0.016, lift: 0.35, flow: V(0, -0.25, 1), col: tint(),
    }), rand), blade, fMat));
    const cl = new THREE.CubicBezierCurve3(V(0, 0.0, 0.28), V(0, 0.02, 0.40), V(0, -0.05, 0.47), V(0, -0.17, 0.465));
    const claw = new THREE.Mesh(mandible(cl, (t) => 0.034 * (1 - t) + 0.002, (t) => 0.034 * (1 - t) + 0.002, (t) => 0.026 * (1 - t) + 0.002), horn);
    claw.castShadow = true; g.add(claw);
    owl.add(g);
  }

  /* kop */
  const neck = new THREE.Group(); neck.position.set(0, 0.94, 0.02); torso.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.29, 0.07); neck.add(head);
  const EYE = V(0.300, 0.055, 0.405), ER = 0.245, BEAK = V(0, -0.115, 0.50);
  const headS = (d) => {
    const p = V(d.x * 0.80 * (1 - 0.07 * Math.max(0, d.y)), d.y * (d.y > 0 ? 0.70 : 0.60), d.z * (d.z > 0 ? 0.60 : 0.68));
    if (d.z > 0) {
      p.z += 0.055 * Math.exp(-(p.x * p.x) / 0.02) * smooth(0.45, -0.1, p.y) * d.z; // neusbrug
      const ex = Math.abs(p.x) - EYE.x, ey = p.y - EYE.y;
      p.z -= 0.07 * Math.exp(-(ex * ex + ey * ey) / 0.055) * d.z;                       // oogkas
      p.z += 0.05 * Math.exp(-(ex * ex) / 0.07 - Math.pow(ey - 0.27, 2) / 0.008) * d.z; // wenkbrauw
    }
    return p;
  };
  head.add(skin(headS, 0xf1ece5, 0.975));
  const jawF = [];
  const headF = scatter(lite ? 16000 : 24000, headS, (p, n, d) => {
    const ax = Math.abs(p.x), sx = Math.sign(p.x) || 1;
    const er = Math.hypot(ax - EYE.x, p.y - EYE.y), face = d.z > 0.05;
    if (face && er < 0.202) return null;
    const bk = V(p.x, p.y - BEAK.y, p.z - BEAK.z), br = Math.hypot(p.x * 1.25, p.y - BEAK.y + 0.02);
    if (face && br < 0.085) return null;
    const eyeFlow = V(p.x - sx * EYE.x, p.y - EYE.y, -0.12).normalize();
    const back = bk.clone().normalize().add(V(0, -0.25 * smooth(0.3, -0.4, d.z), 0));
    const wE = face ? smooth(0.52, 0.26, er) * smooth(0.06, 0.22, br) : 0;
    const flow = back.lerp(eyeFlow, wE).normalize();
    flow.x += (rand() - 0.5) * 0.16; flow.y += (rand() - 0.5) * 0.16;
    const far = face ? smooth(0.22, 0.60, Math.min(er, br + 0.10)) : 1;
    const len = mix(0.078, 0.185, far) * (0.85 + rand() * 0.3);
    const crown = d.y > 0.32 && far > 0.55;
    const disc = face ? Math.exp(-Math.pow((er - 0.47) / 0.035, 2)) * smooth(-0.1, 0.25, ax - 0.25) : 0;
    const col = tint(); if (disc > 0.3) col.lerp(C(0xcfc6bb), disc * 0.55);
    const f = {
      len, wid: len * mix(0.40, 0.60, far), gap: len * mix(0.16, 0.215, far) / Math.sqrt(D), lift: mix(0.32, 0.22, far) + rand() * 0.12, flow, col,
      blade: far < 0.5, spot: crown && rand() < 0.62 ? dot(0.08) : null, spotA: 0.85,
    };
    if (face && ax < 0.19 && p.y < BEAK.y - 0.03 && p.y > -0.46) {
      jawF.push({ p, n, ...f, blade: true });
      return { ...f, hide: ax < 0.125 && p.y > BEAK.y - 0.20 };
    }
    return f;
  }, rand);
  head.add(buildFeathers(headF.filter((f) => f.blade && !f.hide), blade, fMat));
  head.add(buildFeathers(headF.filter((f) => !f.blade && !f.hide), soft, fMat));

  /* wenkbrauwen, los beweegbaar */
  const brows = [-1, 1].map((s) => {
    const g = new THREE.Group(), o = V(s * 0.27, 0.285, 0.50); g.position.copy(o);
    const l = [];
    for (let i = 0; i < (lite ? 90 : 150); i++) {
      const u = rand(), x = mix(-0.21, 0.20, u), y = 0.075 * Math.sin(u * Math.PI * 0.9) + (rand() - 0.5) * 0.05;
      l.push({
        p: V(s * x, y, 0.045 - 0.42 * Math.max(0, x) * Math.max(0, x) * 4 * 0.5 - y * 0.35 - (rand() * 0.02)), n: V(s * 0.2 * u, 0.45, 1).normalize(),
        flow: V(s * mix(0.25, 1, u), mix(0.75, 0.12, u) + (rand() - 0.5) * 0.3, -0.1), len: 0.12 + rand() * 0.07, wid: 0.042, lift: 0.28 + rand() * 0.2, col: white.clone(),
      });
    }
    g.add(buildFeathers(l, blade, fMat)); head.add(g);
    return { g, s, y: o.y };
  });

  /* ogen */
  const uPupil = { value: 0.56 };
  const eMat = eyeMaterial(uPupil);
  const lidMat = new THREE.MeshPhysicalMaterial({ color: 0xb9b0a8, roughness: 0.8, sheen: 0.6, sheenRoughness: 0.5, side: THREE.DoubleSide });
  const rimMat = new THREE.MeshPhysicalMaterial({ color: 0x100f12, roughness: 0.38, clearcoat: 0.5 });
  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * EYE.x, EYE.y, EYE.z); g.rotation.y = s * 0.13; head.add(g);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(ER, 64, 48), eMat); ball.receiveShadow = true; g.add(ball);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.209, 0.012, 16, 72), rimMat); ring.position.z = 0.142; ring.receiveShadow = true; g.add(ring);
    const lid = (dir) => {
      const p = new THREE.Group(), r = ER * 1.016;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), lidMat);
      cap.rotation.z = dir < 0 ? Math.PI : 0; cap.castShadow = cap.receiveShadow = true;
      const edge = new THREE.Mesh(new THREE.TorusGeometry(r - 0.001, 0.0065, 10, 72, 2.05), rimMat); edge.rotation.set(Math.PI / 2, 0, Math.PI / 2 - 1.025);
      p.add(cap, edge); p.rotation.order = 'ZXY'; p.rotation.z = -s * 0.13 * dir; g.add(p); return p;
    };
    return { g, ball, up: lid(1), low: lid(-1), s };
  });

  /* snavel en mond */
  const beak = new THREE.Group(); beak.position.copy(BEAK); head.add(beak);
  const upper = new THREE.Group(), jaw = new THREE.Group(); beak.add(upper, jaw);
  const uC = new THREE.CubicBezierCurve3(V(0, 0.015, -0.06), V(0, 0.055, 0.16), V(0, 0.035, 0.34), V(0, -0.155, 0.315));
  const uM = new THREE.Mesh(mandible(uC, (t) => 0.128 * Math.pow(1 - Math.pow(t, 1.7), 0.9) + 0.004, (t) => 0.125 * Math.pow(1 - t, 0.62) + 0.006, (t) => 0.012 * (1 - t) + 0.002), horn);
  const lC = new THREE.CubicBezierCurve3(V(0, 0.0, -0.06), V(0, 0.012, 0.10), V(0, -0.01, 0.22), V(0, -0.075, 0.275));
  const lM = new THREE.Mesh(mandible(lC, (t) => 0.114 * Math.pow(1 - Math.pow(t, 2.4), 0.8) + 0.004, (t) => -0.026 * Math.sin(Math.PI * Math.min(1, t * 1.05)), (t) => 0.066 * Math.pow(1 - t, 0.5) + 0.005), horn);
  const flesh = new THREE.MeshPhysicalMaterial({ color: 0xc01a14, roughness: 0.42, clearcoat: 0.7, clearcoatRoughness: 0.25, side: THREE.DoubleSide });
  const lining = new THREE.Mesh(mandible(lC, (t) => 0.098 * Math.pow(1 - Math.pow(t, 2.2), 0.8) + 0.002, (t) => 0.004 - 0.018 * Math.sin(Math.PI * Math.min(1, t * 1.05)), () => 0.02), new THREE.MeshStandardMaterial({ color: 0x7a0f0c, roughness: 0.6, side: THREE.DoubleSide }));
  jaw.add(lining);
  uM.castShadow = lM.castShadow = uM.receiveShadow = lM.receiveShadow = true;
  upper.add(uM); jaw.add(lM);
  const cavity = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshStandardMaterial({ color: 0x4a0706, roughness: 0.7 }));
  cavity.position.set(0, -0.015, 0.0); beak.add(cavity);
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), flesh);
  tongue.scale.set(0.060, 0.020, 0.125); tongue.receiveShadow = true;
  const tPiv = new THREE.Group(); tPiv.position.set(0, -0.012, 0.0); tongue.position.z = 0.09; tPiv.add(tongue); jaw.add(tPiv);
  const chin = new THREE.Group(); chin.position.copy(BEAK);
  jawF.forEach((f) => f.p.sub(BEAK).add(V(0, 0, 0.012)));
  chin.add(buildFeathers(jawF, blade, fMat)); head.add(chin);
  // zachte veertjes over de snavelwortel
  const bris = [];
  for (let i = 0; i < (lite ? 110 : 190); i++) {
    const a = mix(-0.25, Math.PI + 0.25, rand()), r = 0.125 + rand() * 0.03;
    bris.push({ p: V(Math.cos(a) * r, Math.sin(a) * r * 0.95 + 0.012, 0.035 + rand() * 0.03), n: V(Math.cos(a) * 0.5, Math.sin(a) * 0.4, 1).normalize(),
      flow: V(Math.cos(a) * 1.0, Math.sin(a) * 0.9 - 0.12, 0.35), len: 0.10 + rand() * 0.06, wid: 0.028, lift: 0.3 + rand() * 0.25, col: white.clone() });
  }
  beak.add(buildFeathers(bris, blade, fMat));

  /* ---------- uitsnede ---------- */
  let shot = opt.frame || 'full', W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, lite ? 1.75 : 2);
  function fit() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = w; H = h;
    renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // onderkant van beeld, benodigde hoogte en breedte in modelmaten
    const [y0, hh, ww] = shot === 'bust' ? [0.02, 2.12, 2.05] : [-1.52, 3.68, 2.95];
    const vis = Math.max(hh, ww / camera.aspect);
    camera.position.set(0, y0 + vis / 2, vis / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) + 0.5);
    camera.updateProjectionMatrix();
  }
  const ro = new ResizeObserver(fit); ro.observe(canvas);

  /* ---------- beweging ---------- */
  const st = { open: 0, round: 0, tOpen: 0, tRound: 0, lx: 0, ly: 0, hx: 0, hy: 0, hz: 0, ex: 0, ey: 0, bUp: 0, blink: 0, nextBlink: 1.5, sac: V(), nextSac: 1, tilt: 0, nextTilt: 3, joy: 0, energy: 0, gest: 1 };
  const api = {
    mode: 'idle', look(x, y) { st.lx = clamp(x, -1, 1); st.ly = clamp(y, -1, 1); },
    mouth(o, r = 0) { st.tOpen = clamp(o); st.tRound = clamp(r); },
    frame(f) { shot = f; fit(); }, onFrame(f) { hooks.push(f); }, render: () => step(0.016),
    dispose() { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
  const hooks = [];
  const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
  let T = 0;

  function step(dt) {
    T += dt; uni.uTime.value = T;
    for (const f of hooks) f(dt);
    const talk = api.mode === 'speak', think = api.mode === 'think', type = api.mode === 'listen', listen = type || api.mode === 'hear', mv = calm ? 0.25 : 1;

    // mond
    st.open = damp(st.open, st.tOpen, st.tOpen > st.open ? 34 : 24, dt);
    st.round = damp(st.round, st.tRound, 18, dt);
    st.energy = damp(st.energy, st.open, 5, dt);
    const o = st.open;
    jaw.rotation.x = 0.015 + o * 0.74; upper.rotation.x = -o * 0.15;
    jaw.scale.set(1 - st.round * 0.20, 1, 1 + st.round * 0.05);
    cavity.scale.set(0.104 * (1 - st.round * 0.15), 0.018 + 0.075 * o, 0.115); cavity.position.y = -0.012 - 0.05 * o;
    tPiv.rotation.x = -o * 0.24 + Math.sin(T * 13) * 0.05 * o;
    chin.rotation.x = o * 0.30; chin.position.y = BEAK.y - o * 0.135; chin.position.z = BEAK.z - o * 0.02;

    // kijken
    if ((st.nextSac -= dt) < 0) { st.nextSac = 0.5 + Math.random() * 2; st.sac.set((Math.random() - 0.5) * 0.10, (Math.random() - 0.5) * 0.07, 0); }
    let gx = st.lx, gy = st.ly;
    if (think) { gx = 0.55 + 0.25 * Math.sin(T * 0.8); gy = 0.75; }
    if (type) { gx = gx * 0.3; gy = -0.55; }
    if (talk) { gx *= 0.45; gy = gy * 0.3 - 0.05; }
    st.ex = damp(st.ex, gx * 0.30 + st.sac.x, 16, dt); st.ey = damp(st.ey, gy * 0.20 + st.sac.y, 16, dt);

    if ((st.nextTilt -= dt) < 0) { st.nextTilt = 2.5 + Math.random() * 4; st.tilt = (Math.random() - 0.5) * (talk ? 0.22 : 0.30); }
    const tz = listen ? 0.20 : think ? -0.16 : st.tilt;
    st.hy = damp(st.hy, gx * 0.52 + (talk ? Math.sin(T * 1.3) * 0.08 : 0), 4.2, dt);
    st.hx = damp(st.hx, -gy * 0.24 + (talk ? Math.sin(T * 2.1) * 0.035 - st.energy * 0.07 : 0), 5, dt);
    st.hz = damp(st.hz, tz, 3.2, dt);
    neck.rotation.set(st.hx * mv, st.hy, st.hz * mv, 'YXZ');
    head.position.y = 0.29 + Math.sin(T * 1.6) * 0.006 * mv + st.energy * 0.018;

    // knipperen, tweede oog een fractie later
    if ((st.nextBlink -= dt) < 0) { st.blink = 1; st.nextBlink = Math.random() < 0.18 ? 0.28 : 2 + Math.random() * 3.6; }
    st.blink = Math.max(0, st.blink - dt / 0.24);
    const shut = Math.pow(Math.sin(Math.PI * clamp(st.blink)), 0.7);
    st.joy = damp(st.joy, talk ? 0.35 + 0.25 * Math.sin(T * 0.9) : listen ? 0.12 : 0, 3, dt);
    for (const e of eyes) {
      e.ball.rotation.set(-st.ey, st.ex - e.s * 0.10, 0);
      const wide = think ? 0.10 : listen ? 0.12 : 0;
      e.up.rotation.x = mix(-0.70 - wide * 1.3 - st.ey * 0.45, 0.40, shut);
      e.up.rotation.z = -e.s * 0.13 * (1 - shut); e.low.rotation.z = e.s * 0.13 * (1 - shut);
      e.low.rotation.x = mix(1.02 - st.joy * 0.42 - st.ey * 0.25, 0.36, shut);
    }
    uPupil.value = damp(uPupil.value, 0.55 + (listen ? 0.08 : think ? -0.07 : 0) + Math.sin(T * 0.7) * 0.012 + st.energy * 0.03, 4, dt);

    // wenkbrauwen
    st.bUp = damp(st.bUp, (listen ? 0.030 : think ? 0.024 : talk ? 0.008 + st.energy * 0.045 : 0) - shut * 0.02, 9, dt);
    for (const b of brows) {
      b.g.position.y = b.y + st.bUp + (think && b.s > 0 ? 0.02 : 0);
      b.g.rotation.z = b.s * (-0.10 - st.bUp * 3.2);
    }

    // ademen en gebaren
    const br = Math.sin(T * 1.6) * mv;
    torso.scale.set(1 + br * 0.006, 1 + br * 0.004, 1 + br * 0.011 + st.energy * 0.010);
    torso.rotation.set(talk ? 0.02 : 0, st.hy * 0.10, Math.sin(T * 0.55) * 0.012 * mv);
    if (talk && (st.gest -= dt) < 0) { st.gest = 1.5 + Math.random() * 2.2; const w = wings[(Math.random() * 2) | 0]; w.t = 0.28 + Math.random() * 0.38; w.h = 0.7 + Math.random() * 0.5; }
    for (const w of wings) {
      if ((w.h = (w.h || 0) - dt) < 0 || !talk) w.t = 0;
      w.v = damp(w.v, w.t * mv, 5, dt);
      w.piv.rotation.set(-w.v * 0.35 , 0, w.s * (-0.035 + br * 0.008 + w.v * (1 + 0.10 * Math.sin(T * 9))));
    }
    renderer.render(scene, camera);
  }

  // WebGL kan wegvallen op telefoons; dan niet blijven tekenen
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; });
  canvas.addEventListener('webglcontextrestored', () => { lost = false; });
  let raf = 0, last = 0, lost = false, seen = true, slow = 0, cnt = 0;
  const io = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting; }); io.observe(canvas);
  function loop(now) {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    if (!seen || lost || document.hidden || !W) { for (const f of hooks) f(dt); return; }
    step(dt);
    // te traag toestel: resolutie stapsgewijs omlaag
    slow += dt; if (++cnt === 50) { if (slow / 50 > 0.030 && dpr > 1 && !opt.fixed) { dpr = Math.max(1, dpr - 0.35); fit(); } slow = cnt = 0; }
  }
  fit();
  if (!opt.manual) raf = requestAnimationFrame(loop);
  return api;
}
