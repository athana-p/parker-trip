// ================= 3D SAMPLE: Parker's yard, built from soft rounded shapes (Three.js, no model files) =================
// A look test only: one corner of the yard, Parker walking / sitting / sniffing / napping, 4 times of day, 3 weathers.
// The world bends away behind the fence like a rolling log, so the sky shows above the horizon on a tall phone screen.
import * as THREE from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u;
const rand = (a, b) => a + Math.random() * (b - a), damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const DEV = new URLSearchParams(location.search);

// ---------- renderer, scene, camera ----------
const cv = document.getElementById('c');
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: DEV.has('shot') });
R.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(30, 1, 0.5, 140); scene.add(cam);

// the rolling-log world: everything behind BEND_Z sinks away (a vertex-shader tweak shared by every ground-level material)
const BEND = { value: 0.085 }, BEND_Z = { value: -3.0 };
function bent(m) {
  m.onBeforeCompile = sh => {
    sh.uniforms.uBend = BEND; sh.uniforms.uBendZ = BEND_Z;
    sh.vertexShader = 'uniform float uBend;\nuniform float uBendZ;\n' + sh.vertexShader.replace('#include <project_vertex>', `
      vec4 mvPosition = vec4( transformed, 1.0 );
      #ifdef USE_INSTANCING
        mvPosition = instanceMatrix * mvPosition;
      #endif
      vec4 bw = modelMatrix * mvPosition;
      float bd = max( 0.0, uBendZ - bw.z );
      bw.y -= uBend * bd * bd;
      mvPosition = viewMatrix * bw;
      gl_Position = projectionMatrix * mvPosition;`);
  };
  m.customProgramCacheKey = () => 'bent';
  return m;
}
const lam = (color, o = {}) => bent(new THREE.MeshLambertMaterial({ color, ...o }));
const lamV = (o = {}) => bent(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }));
// soft two-colour shading baked into a shape: `top` where it faces up, `bot` underneath (fur, leaves, roofs)
function tint(geo, top, bot, lo = -0.3, hi = 0.9) {
  const n = geo.attributes.normal, c = new Float32Array(n.count * 3), A = new THREE.Color(top), B = new THREE.Color(bot), C = new THREE.Color();
  for (let i = 0; i < n.count; i++) { C.copy(B).lerp(A, smooth(n.getY(i), lo, hi)); c[i * 3] = C.r; c[i * 3 + 1] = C.g; c[i * 3 + 2] = C.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo;
}
function put(parent, geo, material, p = [0, 0, 0], s = null, r = null, shadow = true) {
  const m = new THREE.Mesh(geo, material); m.position.set(...p); if (s) Array.isArray(s) ? m.scale.set(...s) : m.scale.setScalar(s); if (r) m.rotation.set(...r);
  m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m;
}
const SPH = new THREE.SphereGeometry(1, 28, 20), SPH_LO = new THREE.SphereGeometry(1, 16, 12);
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function noise2(x, y) {    // smooth value noise, 0..1
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return lerp(lerp(h(xi, yi), h(xi + 1, yi), u), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), u), v);
}

// ---------- the yard ----------
const world = new THREE.Group(); scene.add(world);
const SNOWY = [];          // things only shown while it snows (caps on roofs, trees, the fence)
const NOT_SNOWY = [];      // things hidden under the snow (grass tufts, flowers)

// ground: a big bent plane with soft patches of two greens (and snow colours to switch to)
const GROUND = (() => {
  const g = new THREE.PlaneGeometry(60, 60, 90, 90); g.rotateX(-Math.PI / 2);
  const p = g.attributes.position, n = p.count, grass = new Float32Array(n * 3), snow = new Float32Array(n * 3);
  const G1 = new THREE.Color('#a4d47f'), G2 = new THREE.Color('#8cc56c'), G3 = new THREE.Color('#b8df92'), S1 = new THREE.Color('#f4f7fb'), S2 = new THREE.Color('#e2eaf3'), C = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const x = p.getX(i), z = p.getZ(i), a = noise2(x * 0.45 + 3, z * 0.45), b = noise2(x * 1.3, z * 1.3 + 7);
    C.copy(G1).lerp(G2, smooth(a, 0.45, 0.75)).lerp(G3, smooth(b, 0.72, 0.95) * 0.35); grass.set([C.r, C.g, C.b], i * 3);
    C.copy(S1).lerp(S2, smooth(a, 0.4, 0.8)); snow.set([C.r, C.g, C.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(grass.slice(), 3));
  const m = put(world, g, lamV(), [0, 0, 0], null, null, false);
  return { mesh: m, grass, snow, geo: g };
})();
function groundSnow(on) { GROUND.geo.attributes.color.array.set(on ? GROUND.snow : GROUND.grass); GROUND.geo.attributes.color.needsUpdate = true; }

// stepping stones up to his door
const stoneMat = lam('#e6dfd0');
for (const [x, z, s] of [[0.55, 3.3, 1], [0.15, 2.55, 0.92], [-0.35, 1.8, 1.05], [-0.8, 1.05, 0.95], [-1.15, 0.35, 0.9]]) {
  const st = put(world, new THREE.CylinderGeometry(0.24, 0.26, 0.05, 20), stoneMat, [x, 0.015, z], [s * 1.15, 1, s * 0.85], [0, rand(0, 3), 0], false);
}

// his doghouse: cream planks, red roof, a round-topped door with the paw sign above it
const HOUSE = { x: -1.55, z: -1.45, ry: 0.32, door: null };
(() => {
  const g = new THREE.Group(); g.position.set(HOUSE.x, 0, HOUSE.z); g.rotation.y = HOUSE.ry; world.add(g);
  const planks = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f6e2b8'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(176,128,80,0.28)'; c.fillRect(0, y, w, 3); c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, y + 3, w, 2); } });
  planks.wrapS = planks.wrapT = THREE.RepeatWrapping; planks.repeat.set(1.6, 1.6);
  const W = 1.5, D = 1.25, WH = 0.95, AP = 1.62;
  const sh = new THREE.Shape(); sh.moveTo(-W / 2, 0); sh.lineTo(W / 2, 0); sh.lineTo(W / 2, WH); sh.lineTo(0, AP); sh.lineTo(-W / 2, WH); sh.closePath();
  const body = new THREE.ExtrudeGeometry(sh, { depth: D, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 3 }); body.translate(0, 0, -D / 2);
  put(g, body, lam('#ffffff', { map: planks }));
  // roof: two slabs meeting at the ridge, a little overhang all round
  const roofM = lam('#e2604c'), slope = Math.atan2(AP - WH, W / 2), len = Math.hypot(W / 2, AP - WH) + 0.28;
  const slab = new RoundedBoxGeometry(len, 0.1, D + 0.4, 3, 0.04);
  for (const sgn of [-1, 1]) {
    const r = put(g, slab, roofM, [sgn * (W / 4 + 0.08), (WH + AP) / 2 + 0.07, 0], null, [0, 0, -sgn * slope]);
    const cap = put(g, new RoundedBoxGeometry(len - 0.04, 0.06, D + 0.36, 3, 0.03), lam('#fbfdff'), [sgn * (W / 4 + 0.1), (WH + AP) / 2 + 0.15, 0], null, [0, 0, -sgn * slope]); SNOWY.push(cap);
  }
  put(g, new RoundedBoxGeometry(0.14, 0.14, D + 0.44, 3, 0.05), lam('#c94f3e'), [0, AP + 0.1, 0]);      // ridge
  // door: a dark arch, a step of light inside at night
  const ds = new THREE.Shape(), dw = 0.27, dh = 0.42; ds.moveTo(-dw, 0); ds.lineTo(-dw, dh); ds.absarc(0, dh, dw, Math.PI, 0, true); ds.lineTo(dw, 0); ds.closePath();
  put(g, new THREE.ExtrudeGeometry(ds, { depth: 0.04, bevelEnabled: false }), lam('#3d2b29'), [0.05, 0.03, D / 2 + 0.02], null, null, false);
  const rim = new THREE.Shape(), rw = 0.33, rh = 0.42; rim.moveTo(-rw, 0); rim.lineTo(-rw, rh); rim.absarc(0, rh, rw, Math.PI, 0, true); rim.lineTo(rw, 0); rim.closePath();
  rim.holes.push(ds);
  put(g, new THREE.ExtrudeGeometry(rim, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 2 }), lam('#e7c99b'), [0.05, 0.03, D / 2 + 0.02]);
  const paw = canvasTex(128, 128, (c) => { c.fillStyle = '#fff6e4'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#c98b6b'; c.beginPath(); c.ellipse(64, 78, 24, 20, 0, 0, TAU); c.fill(); for (const [x, y] of [[34, 48], [52, 34], [76, 34], [94, 48]]) { c.beginPath(); c.ellipse(x, y, 10, 12, 0, 0, TAU); c.fill(); } });
  const plaque = put(g, new RoundedBoxGeometry(0.3, 0.24, 0.05, 3, 0.03), [lam('#e9c89a'), lam('#e9c89a'), lam('#e9c89a'), lam('#e9c89a'), lam('#ffffff', { map: paw }), lam('#e9c89a')], [0.05, 1.12, D / 2 + 0.05]);
  HOUSE.group = g;
})();

// his water bowl
(() => {
  const g = new THREE.Group(); g.position.set(-0.45, 0, -0.55); world.add(g);
  put(g, new THREE.CylinderGeometry(0.2, 0.16, 0.1, 24), lam('#4f8fd0'), [0, 0.05, 0]);
  put(g, new THREE.CylinderGeometry(0.16, 0.16, 0.02, 24), lam('#bfe3f7'), [0, 0.095, 0], null, null, false);
})();

// the red mailbox on its post
const MAILBOX = { x: 1.75, z: -1.05 };
(() => {
  const g = new THREE.Group(); g.position.set(MAILBOX.x, 0, MAILBOX.z); g.rotation.y = -0.25; world.add(g);
  put(g, new RoundedBoxGeometry(0.13, 0.95, 0.13, 2, 0.03), lam('#a07650'), [0, 0.47, 0]);
  const red = lam('#dc4b3e');
  put(g, new RoundedBoxGeometry(0.5, 0.32, 0.62, 3, 0.06), red, [0, 1.07, 0]);
  const top = new THREE.CylinderGeometry(0.25, 0.25, 0.62, 24, 1, false, 0, Math.PI); top.rotateZ(Math.PI / 2); top.rotateY(Math.PI / 2);
  put(g, top, red, [0, 1.22, 0], null, [0, Math.PI / 2, 0]);
  const cap = new THREE.CylinderGeometry(0.265, 0.265, 0.6, 24, 1, false, 0.5, Math.PI - 1); cap.rotateZ(Math.PI / 2); cap.rotateY(Math.PI / 2);
  SNOWY.push(put(g, cap, lam('#fbfdff'), [0, 1.225, 0], null, [0, Math.PI / 2, 0]));
  const paw = canvasTex(128, 128, (c) => { c.fillStyle = '#c63e33'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#fff3e0'; c.beginPath(); c.ellipse(64, 80, 22, 18, 0, 0, TAU); c.fill(); for (const [x, y] of [[36, 52], [52, 38], [76, 38], [92, 52]]) { c.beginPath(); c.ellipse(x, y, 9, 11, 0, 0, TAU); c.fill(); } });
  put(g, new THREE.CircleGeometry(0.15, 24), lam('#ffffff', { map: paw }), [0, 1.13, 0.315], null, null, false);
  MAILBOX.flag = put(g, new RoundedBoxGeometry(0.04, 0.3, 0.04, 2, 0.015), lam('#8a6a4a'), [0.28, 1.2, -0.1]);
  put(MAILBOX.flag, new RoundedBoxGeometry(0.02, 0.12, 0.18, 2, 0.01), lam('#f2c14e'), [0, 0.1, 0.08]);
})();

// lamp post by the fence
const LAMP = { x: 2.55, z: -2.45 };
(() => {
  const g = new THREE.Group(); g.position.set(LAMP.x, 0, LAMP.z); world.add(g);
  const dark = lam('#3f4c49');
  put(g, new THREE.CylinderGeometry(0.06, 0.08, 1.9, 12), dark, [0, 0.95, 0]);
  put(g, new THREE.CylinderGeometry(0.14, 0.16, 0.08, 12), dark, [0, 0.04, 0]);
  put(g, new THREE.CylinderGeometry(0.17, 0.12, 0.08, 4), dark, [0, 2.17, 0], null, [0, Math.PI / 4, 0]);
  LAMP.glass = put(g, new THREE.CylinderGeometry(0.12, 0.09, 0.22, 4), bent(new THREE.MeshLambertMaterial({ color: '#fff1c8', emissive: '#ffd27a', emissiveIntensity: 0 })), [0, 2.0, 0], null, [0, Math.PI / 4, 0], false);
  LAMP.light = new THREE.PointLight('#ffd590', 0, 7, 1.3); LAMP.light.position.set(LAMP.x, 2.0, LAMP.z + 0.1); world.add(LAMP.light);
})();

// white picket fence along the back
(() => {
  const n = 26, x0 = -3.9, dx = 0.31, z = -2.95, white = lam('#fbf8f1');
  const pk = new THREE.InstancedMesh(new RoundedBoxGeometry(0.15, 0.66, 0.05, 2, 0.025), white, n), tip = new THREE.InstancedMesh(new THREE.ConeGeometry(0.105, 0.11, 4), white, n);
  const snow = new THREE.InstancedMesh(new RoundedBoxGeometry(0.17, 0.05, 0.08, 2, 0.02), lam('#ffffff'), n), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
  for (let i = 0; i < n; i++) {
    const x = x0 + i * dx;
    pk.setMatrixAt(i, M4.makeTranslation(x, 0.33, z));
    tip.setMatrixAt(i, M4.compose(new THREE.Vector3(x, 0.71, z), Q.setFromEuler(E.set(0, Math.PI / 4, 0)), new THREE.Vector3(1, 1, 0.34)));
    snow.setMatrixAt(i, M4.makeTranslation(x, 0.79, z));
  }
  for (const m of [pk, tip]) { m.castShadow = true; m.receiveShadow = true; world.add(m); }
  world.add(snow); SNOWY.push(snow);
  for (const y of [0.2, 0.5]) put(world, new RoundedBoxGeometry(n * dx, 0.07, 0.04, 2, 0.02), white, [x0 + (n - 1) * dx / 2, y, z - 0.04]);
})();

// trees and bushes: puffy, round, a little lumpy — and spring blossoms
const leafTop = '#79bd6a', leafBot = '#4f9156';
function tree(x, z, s = 1, blossom = true) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g);
  put(g, new THREE.CylinderGeometry(0.13, 0.19, 1.1, 10), lam('#9a7452'), [0, 0.55, 0]);
  const leaves = lamV(), G = tint(SPH.clone(), leafTop, leafBot, -0.5, 0.8);
  const puffs = [[0, 1.55, 0, 0.78], [0.45, 1.35, 0.15, 0.5], [-0.45, 1.38, 0.1, 0.52], [0.1, 1.95, -0.1, 0.5], [0.05, 1.3, 0.45, 0.46], [-0.15, 1.45, -0.4, 0.5]];
  for (const [px, py, pz, r] of puffs) put(g, G, leaves, [px, py, pz], r);
  const capG = tint(SPH.clone(), '#ffffff', '#dfe7f0');
  for (const [px, py, pz, r] of puffs.slice(0, 4)) SNOWY.push(put(g, capG, lamV(), [px, py + r * 0.42, pz], [r * 0.9, r * 0.5, r * 0.9], null, false));
  if (blossom) { const bm = lam('#f6b3c3'); for (let i = 0; i < 9; i++) { const a = rand(0, TAU), b = rand(0.2, 1.2), r = 0.8; const p = puffs[i % puffs.length]; const bl = put(g, SPH_LO, bm, [p[0] + Math.cos(a) * Math.sin(b) * p[3], p[1] + Math.cos(b) * p[3], p[2] + Math.sin(a) * Math.sin(b) * p[3]], 0.06, null, false); NOT_SNOWY.push(bl); } }
  return g;
}
function bush(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); world.add(g);
  const G = tint(SPH.clone(), '#8ccb72', '#5a9a58', -0.4, 0.8), m = lamV();
  for (const [px, py, pz, r] of [[0, 0.28, 0, 0.36], [0.32, 0.22, 0.05, 0.27], [-0.32, 0.22, 0.04, 0.28], [0.05, 0.42, -0.1, 0.25]]) put(g, G, m, [px, py, pz], r);
  SNOWY.push(put(g, tint(SPH.clone(), '#ffffff', '#dfe7f0'), lamV(), [0, 0.5, 0], [0.42, 0.14, 0.32], null, false));
}
tree(-3.0, -4.2, 1.05); tree(0.6, -4.9, 1.2); tree(3.4, -4.0, 0.95, false); tree(-4.6, -6.5, 1.3, false); tree(4.9, -6.8, 1.4); tree(-1.6, -7.4, 1.5, false); tree(2.6, -8.5, 1.6, false);
bush(-3.35, -2.4, 0.9); bush(3.25, -2.35, 0.85); bush(-0.2, -3.45, 0.8); bush(3.6, 2.6, 1.0); bush(-3.6, 2.2, 1.05);
// far hills
for (const [x, z, r, c] of [[-9, -18, 9, '#a9d68e'], [6, -20, 11, '#9ccc8a'], [16, -16, 8, '#a9d68e'], [-18, -14, 8, '#9ccc8a']]) put(world, tint(SPH.clone(), c, '#86b878', -0.2, 1), lamV(), [x, -r * 0.35, z], [r, r * 0.6, r * 0.7], null, false);

// grass tufts and little flowers (hidden under snow)
(() => {
  const n = 130, tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.035, 0.13, 4), lam('#88c167'), n * 3), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const x = rand(-4.5, 4.5), z = rand(-2.8, 5.5); if (Math.abs(x - HOUSE.x) < 1 && Math.abs(z - HOUSE.z) < 1) continue;
    for (let j = 0; j < 3; j++) { tuft.setMatrixAt(k++, M4.compose(V.set(x + rand(-0.05, 0.05), 0.06, z + rand(-0.05, 0.05)), Q.setFromEuler(E.set(rand(-0.3, 0.3), 0, rand(-0.3, 0.3))), S.setScalar(rand(0.7, 1.2)))); }
  }
  tuft.count = k; world.add(tuft); NOT_SNOWY.push(tuft);
  const cols = ['#f4a3b5', '#fffaf0', '#c9a8e8', '#ffd36b'], spots = [[-2.9, -2.3], [2.9, -2.0], [-3.3, 1.2], [3.1, 1.4], [2.2, 3.6], [-2.2, 3.9], [0.9, -2.5], [-0.9, -2.55]];
  const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 10, 8), lam('#ffffff'), spots.length * 7), lf = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), lam('#6fb15c'), spots.length * 7), C = new THREE.Color();
  k = 0;
  for (const [sx, sz] of spots) for (let j = 0; j < 7; j++) {
    const x = sx + rand(-0.35, 0.35), z = sz + rand(-0.25, 0.25), h = rand(0.1, 0.2);
    fl.setMatrixAt(k, M4.compose(V.set(x, h, z), Q.identity(), S.setScalar(rand(0.8, 1.2)))); fl.setColorAt(k, C.set(cols[(j + Math.floor(sx * 3)) & 3]));
    lf.setMatrixAt(k, M4.compose(V.set(x, h * 0.4, z), Q.setFromEuler(E.set(0, rand(0, 3), 0)), V.clone().set(0.04, h * 0.45, 0.04))); k++;
  }
  for (const m of [fl, lf]) { m.castShadow = true; world.add(m); NOT_SNOWY.push(m); }
})();

// puddles (rain only)
const PUDDLES = [];
for (const [x, z, s] of [[1.2, 1.4, 1], [-2.2, 2.6, 0.8], [2.4, 0.2, 0.7]]) { const p = put(world, new THREE.CircleGeometry(0.4, 28), lam('#b9cfe0', { transparent: true, opacity: 0.75 }), [x, 0.012, z], [s * 1.3, s, 1], [-Math.PI / 2, 0, 0], false); p.visible = false; PUDDLES.push(p); }

// ---------- dandelions to collect ----------
const DANDY = [], DANDY_SPOTS = [[0.9, 0.6], [-2.4, 0.9], [2.3, 1.9], [-0.6, 3.0], [1.4, 3.8], [-1.8, 2.0], [2.6, -1.3], [-0.2, -1.8], [0.5, 2.0], [-2.9, -0.6]];
const dStem = lam('#6aa951'), dHead = lam('#ffd23f', { emissive: '#ffb800', emissiveIntensity: 0.12 }), dPet = lam('#ffc81f', { emissive: '#ffb000', emissiveIntensity: 0.1 });
function makeDandy(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  for (let i = 0; i < 3; i++) put(g, SPH_LO, dStem, [Math.cos(i * 2.1) * 0.08, 0.02, Math.sin(i * 2.1) * 0.08], [0.1, 0.025, 0.04], [0, -i * 2.1, 0], false);
  const stem = put(g, new THREE.CylinderGeometry(0.012, 0.016, 0.26, 6), dStem, [0, 0.13, 0]);
  const head = new THREE.Group(); head.position.set(0, 0.28, 0); g.add(head);
  put(head, SPH_LO, dHead, [0, 0, 0], [0.07, 0.045, 0.07]);
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; put(head, SPH_LO, dPet, [Math.cos(a) * 0.075, -0.005, Math.sin(a) * 0.075], [0.04, 0.018, 0.022], [0, -a, 0.25], false); }
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 0.2; g.add(hit);
  const d = { g, head, hit, x, z, t: Math.random() * 10, gone: false, grow: 1 }; hit.userData.dandy = d; DANDY.push(d); return d;
}
for (const [x, z] of DANDY_SPOTS.slice(0, 7)) makeDandy(x, z);

// ---------- Parker: a white Shiba, chibi proportions ----------
const PK = (() => {
  const C = { fur: '#fdf9f1', cream: '#f2dfc2', ear: '#e8bb8a', earIn: '#eeb0a2', nose: '#7d5044', eye: '#2a1c17', line: '#5b3a32', tongue: '#ea8899', mouth: '#6e3436', blush: '#f3a3a6',
    hYellow: '#e3ad3a', hGreen: '#86a54b', hNavy: '#2f3b62', hRed: '#c45e4b', hKhaki: '#cbbb8a', hBlue: '#62a0c6', metal: '#d8d4cc' };
  const root = new THREE.Group(); root.scale.setScalar(1.55); world.add(root);
  const furM = lamV(), white = lam(C.fur);
  const pivot = new THREE.Group(); root.add(pivot);                 // the rear hips: sitting tips the body up around here
  put(pivot, tint(SPH.clone(), C.cream, C.fur, 0.25, 0.95), furM, [0, 0.06, 0.19], [0.235, 0.215, 0.33]);               // body
  put(pivot, tint(SPH.clone(), C.fur, C.fur), furM, [0, 0.07, 0.39], [0.18, 0.18, 0.14]);                                 // chest
  for (const sx of [-1, 1]) put(pivot, tint(SPH.clone(), C.cream, C.fur, 0.3, 1), furM, [sx * 0.12, 0.0, 0.04], [0.1, 0.13, 0.15]);   // haunches
  // harness: yellow + green neck loop, navy strap down the back, red / khaki girth, light-blue chest strap
  const ring = (r, arc) => new THREE.TorusGeometry(r, 0.032, 8, 22, arc);
  const neckLoop = new THREE.Group(); neckLoop.position.set(0, 0.24, 0.4); neckLoop.rotation.x = -1.0; pivot.add(neckLoop);
  put(neckLoop, ring(0.165, Math.PI), lam(C.hYellow), [0, 0, 0], [1, 1.1, 1], [0, 0, Math.PI / 2]);
  put(neckLoop, ring(0.165, Math.PI), lam(C.hGreen), [0, 0, 0], [1, 1.1, 1], [0, 0, -Math.PI / 2]);
  const girth = new THREE.Group(); girth.position.set(0, 0.06, 0.2); pivot.add(girth);
  const gr = new THREE.TorusGeometry(1, 0.09, 8, 28, Math.PI);
  put(girth, gr, lam(C.hRed), [0, 0, 0], [0.245, 0.225, 0.28], [0, 0, 0]);
  put(girth, gr, lam(C.hKhaki), [0, 0, 0], [0.245, 0.225, 0.28], [0, 0, Math.PI]);
  put(pivot, new RoundedBoxGeometry(0.06, 0.03, 0.2, 2, 0.012), lam(C.hNavy), [0, 0.278, 0.29], null, [0.12, 0, 0]);
  const chestS = new THREE.Group(); chestS.position.set(0, 0.07, 0.39); chestS.rotation.y = -Math.PI / 2; pivot.add(chestS);      // light-blue strap hugging the chest
  put(chestS, new THREE.TorusGeometry(1, 0.1, 8, 20, 1.7), lam(C.hBlue), [0, 0, 0], [0.152, 0.19, 0.3], [0, 0, -1.25]);
  put(pivot, new THREE.TorusGeometry(0.03, 0.009, 6, 14), lam(C.metal), [0, 0.3, 0.2], null, [0, Math.PI / 2, 0]);
  // tail: a fluffy curl over the back
  const tail = new THREE.Group(); tail.position.set(0, 0.22, -0.06); pivot.add(tail);
  put(tail, tint(new THREE.TorusGeometry(0.085, 0.055, 12, 24, Math.PI * 1.55), C.cream, C.fur, 0.2, 1), furM, [0, 0.07, 0.03], null, [0, Math.PI / 2, -0.6]);
  // legs: little rounded posts, pivot at the top
  const legG = tint(new THREE.CapsuleGeometry(0.062, 0.15, 6, 12).translate(0, -0.137, 0), C.fur, '#f3ece0', -1, 1), legs = {};
  for (const [k, sx, front] of [['fl', 1, 1], ['fr', -1, 1], ['hl', 1, 0], ['hr', -1, 0]]) { const L = new THREE.Group(); root.add(L); put(L, legG, furM); legs[k] = Object.assign(L, { sx, front }); }
  // head (pivots at the neck; its contents sit around the head centre)
  const neck = new THREE.Group(); pivot.add(neck);
  const head = new THREE.Group(); head.position.set(0, 0.17, 0.08); neck.add(head);
  const skull = put(head, tint(SPH.clone(), '#f8ecd8', C.fur, 0.55, 1), furM, [0, 0, 0], [0.27, 0.245, 0.25]);
  for (const sx of [-1, 1]) put(head, tint(SPH.clone(), C.fur, C.fur), furM, [sx * 0.15, -0.08, 0.06], [0.12, 0.1, 0.11]);    // fluffy cheeks
  const muzzle = put(head, tint(SPH.clone(), '#fffdf8', '#f6efe4', -0.5, 1), furM, [0, -0.075, 0.2], [0.125, 0.09, 0.11]);
  put(muzzle, SPH, lam(C.nose), [0, 0.55, 0.86], [0.34, 0.3, 0.26]);
  // ears: thick soft triangles, apricot outside, pink inside
  const ear = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.quadraticCurveTo(-w * 0.55, h * 0.75, 0, h); s.quadraticCurveTo(w * 0.55, h * 0.75, w, 0); s.quadraticCurveTo(0, -h * 0.12, -w, 0); return s; };
  const earG = new THREE.ExtrudeGeometry(ear(0.1, 0.2), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.018, bevelSegments: 3 }), earIn = new THREE.ExtrudeGeometry(ear(0.06, 0.13), { depth: 0.01, bevelEnabled: false });
  const ears = [];
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.14, 0.16, -0.04); e.rotation.set(-0.12, 0, -sx * 0.32); head.add(e); put(e, earG, lam(C.ear)); put(e, earIn, lam(C.earIn), [0, 0.03, 0.045], null, null, false); ears.push(e); }
  // face: eyes / brows / blush painted on a thin shell over the front of the head, mouth on a shell over the muzzle
  const faceC = document.createElement('canvas'); faceC.width = faceC.height = 256; const faceT = new THREE.CanvasTexture(faceC); faceT.colorSpace = THREE.SRGBColorSpace;
  const mouthC = document.createElement('canvas'); mouthC.width = mouthC.height = 128; const mouthT = new THREE.CanvasTexture(mouthC); mouthT.colorSpace = THREE.SRGBColorSpace;
  const decal = t => bent(new THREE.MeshLambertMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  put(skull, new THREE.SphereGeometry(1.01, 40, 24, Math.PI / 2 - 0.85, 1.7, 0.7, 1.2), decal(faceT), [0, 0, 0], null, null, false);
  put(muzzle, new THREE.SphereGeometry(1.02, 32, 20, Math.PI / 2 - 0.9, 1.8, 1.15, 1.2), decal(mouthT), [0, 0, 0], null, null, false);
  function drawFace(ex) {
    const c = faceC.getContext('2d'), K = 1.4; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 256, 256); c.setTransform(1 / K, 0, 0, 1, 0, 0);
    const cx = 179, ey = 96;
    c.fillStyle = 'rgba(243,163,166,0.55)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * 108, ey + 40, 22, 12, 0, 0, TAU); c.fill(); }     // blush
    c.fillStyle = '#eed1aa'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(cx + s * 60, ey - 44, 13, 7, s * 0.2, 0, TAU); c.fill(); }             // little brow dots
    c.strokeStyle = C.eye; c.fillStyle = C.eye; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      const x = cx + s * 76;
      if (ex === 'open') { c.beginPath(); c.ellipse(x, ey, 13, 16, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 4, ey - 6, 4.6, 0, TAU); c.fill(); c.beginPath(); c.arc(x + 4, ey + 6, 2, 0, TAU); c.fill(); c.fillStyle = C.eye; }
      else if (ex === 'happy') { c.lineWidth = 7; c.beginPath(); c.arc(x, ey + 8, 13, Math.PI * 1.12, Math.PI * 1.88); c.stroke(); }
      else { c.lineWidth = 6; c.beginPath(); c.arc(x, ey - (ex === 'sleep' ? 2 : 6), 13, Math.PI * 0.15, Math.PI * 0.85); c.stroke(); }     // blink / sleep: soft closed lids
    }
    faceT.needsUpdate = true;
  }
  function drawMouth(ex) {
    const c = mouthC.getContext('2d'), K = 1.75; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 128, 128); c.setTransform(1 / K, 0, 0, 1, 0, 0);
    const cx = 112; c.strokeStyle = C.line; c.lineCap = 'round'; c.lineJoin = 'round';
    if (ex === 'happy') {
      c.fillStyle = C.mouth; c.beginPath(); c.moveTo(cx - 34, 24); c.quadraticCurveTo(cx, 120, cx + 34, 24); c.quadraticCurveTo(cx, 40, cx - 34, 24); c.fill();
      c.fillStyle = C.tongue; c.beginPath(); c.ellipse(cx, 82, 19, 22, 0, 0, TAU); c.fill();
      c.lineWidth = 6; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, 26); c.stroke();
    } else {
      const r = ex === 'sleep' ? 10 : 14;
      c.lineWidth = 6; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, 26); c.arc(cx - r, 26, r, 0, Math.PI, false); c.moveTo(cx, 26); c.arc(cx + r, 26, r, Math.PI, 0, true); c.stroke();
    }
    mouthT.needsUpdate = true;
  }
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  const hit = new THREE.Mesh(new THREE.SphereGeometry(0.62, 10, 8), new THREE.MeshBasicMaterial({ visible: false })); hit.position.set(0, 0.5, 0.1); root.add(hit);
  const P = { root, pivot, neck, head, tail, legs, ears, hit, drawFace, drawMouth,
    x: 0.4, z: 1.2, heading: 0.4, speed: 0, faceTo: null, mode: 'idle', until: 2, target: null, then: null,
    sit: 0, lie: 0, walk: 0, phase: 0, wag: 0.6, wagT: 0, hop: 0, hopV: 0, yaw: 0, pitch: 0, tilt: 0, drop: 0,
    face: '', mouth: '', blinkAt: 2, blinkUntil: 0, happyUntil: 0, zAt: 0 };
  return P;
})();

// ---------- sprites: hearts, Zs, sun, moon, clouds, falling snow / rain, fireflies ----------
const heartTex = canvasTex(64, 64, c => { c.fillStyle = '#ff7f96'; c.beginPath(); c.moveTo(32, 54); c.bezierCurveTo(4, 34, 8, 8, 32, 20); c.bezierCurveTo(56, 8, 60, 34, 32, 54); c.fill(); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(22, 22, 6, 4, -0.6, 0, TAU); c.fill(); });
const zTex = canvasTex(64, 64, c => { c.font = 'bold 44px system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#fff'; c.strokeText('z', 32, 34); c.fillStyle = '#7c86c8'; c.fillText('z', 32, 34); });
const glowTex = canvasTex(128, 128, c => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
const dotTex = canvasTex(32, 32, c => { const g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); });
const FX = [];
function spriteFx(tex, x, y, z, { s = 0.3, life = 1.4, vy = 0.6, vx = 0 } = {}) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false })); sp.position.set(x, y, z); sp.scale.setScalar(s); scene.add(sp);
  FX.push({ sp, t: 0, life, vy, vx, s });
}
// sky things live in camera space, so they stay put on screen whatever the phone shape
const SKY = new THREE.Group(); cam.add(SKY);
const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff3c6', transparent: true, depthWrite: false, fog: false })); SKY.add(sun);
const moon = new THREE.Group(); SKY.add(moon);
moon.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#c8d2ff', transparent: true, opacity: 0.5, depthWrite: false, fog: false })));
const moonDisc = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), new THREE.MeshBasicMaterial({ color: '#fff2c4', fog: false })); moon.add(moonDisc);
const CLOUDS = [];
for (let i = 0; i < 4; i++) {
  const g = new THREE.Group(), m = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.55, fog: false });
  for (const [x, y, r] of [[0, 0, 0.7], [0.75, -0.12, 0.55], [-0.75, -0.15, 0.5], [0.3, 0.3, 0.5], [-0.35, 0.22, 0.45]]) { const p = new THREE.Mesh(SPH_LO, m); p.position.set(x, y, 0); p.scale.set(r, r * 0.85, r * 0.6); g.add(p); }
  g.userData = { m, speed: rand(0.05, 0.12), y: [3.8, 5.6, 4.6, 6.4][i] }; g.position.set(-4 + i * 2.7, g.userData.y, -30); g.scale.setScalar(rand(0.8, 1.2)); SKY.add(g); CLOUDS.push(g);
}
const FALL = (() => {
  const n = 500, pos = new Float32Array(n * 3), spd = new Float32Array(n);
  for (let i = 0; i < n; i++) { pos[i * 3] = rand(-5, 5); pos[i * 3 + 1] = rand(0, 7); pos[i * 3 + 2] = rand(-3, 6); spd[i] = rand(0.6, 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const snow = new THREE.Points(g, new THREE.PointsMaterial({ map: dotTex, color: '#ffffff', size: 0.15, transparent: true, depthWrite: false }));
  const rainG = new THREE.BufferGeometry(), rp = new Float32Array(n * 6); rainG.setAttribute('position', new THREE.BufferAttribute(rp, 3));
  const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: '#dfe9f5', transparent: true, opacity: 0.55 }));
  scene.add(snow, rain); snow.visible = rain.visible = false;
  return { n, pos, spd, snow, rain, rp };
})();
const FLIES = (() => {
  const n = 14, pos = new Float32Array(n * 3), seed = [];
  for (let i = 0; i < n; i++) seed.push([rand(-3.6, 3.6), rand(0.3, 1.3), rand(-2.6, 3), rand(0, TAU)]);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: glowTex, color: '#fff3a0', size: 0.22, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(p);
  return { n, pos, seed, p };
})();

// ---------- light, sky colours, time of day, weather ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#9ec27f', 1.3); scene.add(hemi);
const sunL = new THREE.DirectionalLight('#fff6e0', 2.3); sunL.castShadow = true; sunL.shadow.mapSize.set(1024, 1024);
Object.assign(sunL.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 30 }); sunL.shadow.bias = -0.0006; sunL.shadow.normalBias = 0.02; sunL.shadow.radius = 3;
scene.add(sunL, sunL.target); sunL.target.position.set(0, 0, 0);
scene.fog = new THREE.Fog('#cfe8ef', 34, 70);
const TODS = {
  morning: { sky: ['#9fcfee', '#b7dcef', '#d2e9ee', '#f1e6d4', '#fbdcc0'], sun: ['#ffe7c4', 2.1, [-7, 5, 5]], hemi: ['#fff3e6', '#a7c48c', 1.25], orb: 'sun', orbAt: [-1.9, 3.6], lamp: 0 },
  day: { sky: ['#62b6ee', '#7cc4f0', '#97d1f1', '#b4def2', '#d3edf0'], sun: ['#fff6e0', 2.3, [-4, 9, 6]], hemi: ['#ffffff', '#9ec27f', 1.3], orb: 'sun', orbAt: [2.1, 6.2], lamp: 0 },
  dusk: { sky: ['#7a6fb2', '#ad7fb4', '#e091a6', '#f3ae90', '#f8cd92'], sun: ['#ffb47c', 2.0, [7, 3.5, 3]], hemi: ['#f4b9c0', '#7d6a8c', 1.15], orb: 'sun', orbAt: [2.0, 3.2], lamp: 0.6 },
  night: { sky: ['#1d2452', '#262f67', '#313d7b', '#40498a', '#545b98'], sun: ['#a9bcff', 0.75, [4, 8, 4]], hemi: ['#7482d0', '#343a66', 1.2], orb: 'moon', orbAt: [2.0, 5.8], lamp: 1, stars: true },
};
const STATE = { tod: DEV.get('tod') || todNow(), wx: DEV.get('wx') || 'sunny' };
function todNow() { const h = new Date().getHours(); return h >= 5 && h < 10 ? 'morning' : h < 16 ? 'day' : h < 19 ? 'dusk' : 'night'; }
let skyTex = null;
function applyLook() {
  const T = TODS[STATE.tod], wx = STATE.wx, night = STATE.tod === 'night';
  const veil = wx === 'rain' ? (night ? '#2c3244' : '#9aa5b2') : wx === 'snow' ? (night ? '#4a5378' : '#dfe6ee') : null, vk = wx === 'rain' ? 0.55 : 0.4;
  const sky = T.sky.map(c => veil ? '#' + new THREE.Color(c).lerp(new THREE.Color(veil), vk).getHexString() : c);
  // sky: a tall gradient (the band near the horizon is what shows behind the hills), stars at night
  if (skyTex) skyTex.dispose();
  skyTex = canvasTex(256, 1024, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); sky.forEach((col, i) => g.addColorStop([0, 0.12, 0.22, 0.3, 0.4][i], col)); g.addColorStop(1, sky[4]); c.fillStyle = g; c.fillRect(0, 0, w, h);
    if (T.stars && wx === 'sunny') for (let i = 0; i < 90; i++) { const x = Math.random() * w, y = Math.random() * h * 0.36, r = rand(0.6, 1.8); c.fillStyle = `rgba(255,246,214,${rand(0.4, 0.95)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  });
  scene.background = skyTex; scene.fog.color.set(sky[4]);
  const dim = wx === 'rain' ? 0.38 : wx === 'snow' ? 0.65 : 1;
  sunL.color.set(T.sun[0]); sunL.intensity = T.sun[1] * dim; sunL.position.set(...T.sun[2]);
  hemi.color.set(veil ? '#' + new THREE.Color(T.hemi[0]).lerp(new THREE.Color(veil), 0.4).getHexString() : T.hemi[0]); hemi.groundColor.set(wx === 'snow' ? (night ? '#59618a' : '#d7dfe8') : T.hemi[1]); hemi.intensity = T.hemi[2] * (wx === 'rain' ? 1.05 : 1);
  sun.visible = T.orb === 'sun' && wx === 'sunny'; moon.visible = T.orb === 'moon' && wx === 'sunny';
  sun.material.color.set(STATE.tod === 'dusk' ? '#ffcf8c' : STATE.tod === 'morning' ? '#fff0cf' : '#fff6d8'); sun.position.set(T.orbAt[0], T.orbAt[1], -30); sun.scale.setScalar(STATE.tod === 'day' ? 3.4 : 4.2);
  moon.position.set(T.orbAt[0], T.orbAt[1], -30); moon.children[0].scale.setScalar(3);
  const cloudCol = wx === 'rain' ? (night ? '#454c66' : '#c3cad3') : night ? '#5b6299' : STATE.tod === 'dusk' ? '#f6b8b4' : '#ffffff';
  for (const g of CLOUDS) { g.userData.m.color.set(cloudCol); g.userData.m.emissive.set(cloudCol); g.userData.m.emissiveIntensity = night ? 0.25 : 0.55; g.visible = wx !== 'snow' || g === CLOUDS[0]; }
  LAMP.light.intensity = T.lamp * 3.2; LAMP.glass.material.emissiveIntensity = T.lamp * 1.4;
  const snowy = wx === 'snow'; groundSnow(snowy); for (const o of SNOWY) o.visible = snowy; for (const o of NOT_SNOWY) o.visible = !snowy;
  for (const p of PUDDLES) p.visible = wx === 'rain';
  FALL.snow.visible = snowy; FALL.rain.visible = wx === 'rain'; FLIES.p.visible = night && wx === 'sunny';
  dHead.emissiveIntensity = night ? 0.45 : 0.12; dPet.emissiveIntensity = night ? 0.4 : 0.1;
  for (const b of document.querySelectorAll('#tods button')) b.classList.toggle('on', b.dataset.v === STATE.tod);
  for (const b of document.querySelectorAll('#wxs button')) b.classList.toggle('on', b.dataset.v === STATE.wx);
  // the music and weather sounds from the real game (js/music.js + js/audio.js)
  window.TOD = STATE.tod;
  if (typeof SFX !== 'undefined') { const season = snowy ? 'winter' : 'spring'; SFX.weather({ season, kind: wx, heavy: false, hot: false, look: season, key: `${season}|${wx}|0|0` }); }
  if (night && wx !== 'rain') { if (PK.mode !== 'sleep' && PK.mode !== 'stir') goSleep(); } else if (PK.mode === 'sleep' || PK.mode === 'stir') wake();
}

// ---------- Parker's little life ----------
const BLOCK = [{ x: HOUSE.x, z: HOUSE.z, r: 1.05 }, { x: MAILBOX.x, z: MAILBOX.z, r: 0.45 }, { x: LAMP.x, z: LAMP.z, r: 0.35 }, { x: -0.45, z: -0.55, r: 0.3 }];
const SLEEP_SPOT = { x: HOUSE.x + Math.sin(HOUSE.ry) * 1.0, z: HOUSE.z + Math.cos(HOUSE.ry) * 1.0 };
const free = (x, z, pad = 0.5) => x > -3.3 && x < 3.3 && z > -2.45 && z < 3.6 && BLOCK.every(b => Math.hypot(x - b.x, z - b.z) > b.r + pad);
function clearPath(x0, z0, x1, z1) { for (let i = 1; i <= 10; i++) { const u = i / 10; if (!free(lerp(x0, x1, u), lerp(z0, z1, u), 0.2)) return false; } return true; }
function setMode(m, dur) { PK.mode = m; PK.until = T + dur; }
function walkTo(x, z, then) { PK.target = { x, z }; PK.then = then; PK.mode = 'walk'; PK.until = T + 12; }
function pickNext() {
  const r = Math.random(), live = DANDY.filter(d => !d.gone);
  if (r < 0.42) {           // wander somewhere new
    for (let i = 0; i < 20; i++) { const x = rand(-3, 3), z = rand(-2.2, 3.3); if (free(x, z) && clearPath(PK.x, PK.z, x, z) && Math.hypot(x - PK.x, z - PK.z) > 1) return walkTo(x, z, () => setMode('idle', rand(1.5, 3))); }
  }
  if (r < 0.62 && live.length) {    // go and sniff a dandelion
    const d = live[Math.floor(Math.random() * live.length)], a = Math.atan2(PK.x - d.x, PK.z - d.z), x = d.x + Math.sin(a) * 0.55, z = d.z + Math.cos(a) * 0.55;
    if (free(x, z, 0.2) && clearPath(PK.x, PK.z, x, z)) return walkTo(x, z, () => { PK.sniffAt = d; setMode('sniff', rand(2.2, 3.4)); });
  }
  if (r < 0.85) return setMode('sit', rand(4, 7));
  setMode('look', rand(2.5, 4));
}
function goSleep() { walkTo(SLEEP_SPOT.x, SLEEP_SPOT.z, () => { PK.faceTo = HOUSE.ry + Math.PI * 0.15; setMode('sleep', 1e9); }); }
function wake() { setMode('idle', 1.5); PK.faceTo = null; }
function tapParker() {
  if (typeof SFX !== 'undefined') SFX.pop();
  if (PK.mode === 'sleep') { setMode('stir', 2.2); spriteFx(heartTex, PK.x, 1.05, PK.z, { s: 0.22 }); return; }
  if (PK.mode === 'stir') return;
  PK.happyUntil = T + 1.6; PK.hopV = 2.4; PK.target = null; setMode('happy', 1.6);
  spriteFx(heartTex, PK.x + 0.1, 1.15, PK.z, { s: 0.3 });
}

// ---------- the frame ----------
let T = 0, last = performance.now();
const camV = new THREE.Vector3();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  updateParker(dt);
  for (const d of DANDY) {
    d.t += dt; d.head.rotation.z = Math.sin(d.t * 1.7) * 0.08; d.head.rotation.x = Math.sin(d.t * 1.3 + 1) * 0.06;
    if (d.grow < 1) { d.grow = Math.min(1, d.grow + dt * 1.5); d.g.scale.setScalar(1 - Math.pow(1 - d.grow, 3)); }
    if (d.pop != null) { d.pop += dt; const k = d.pop / 0.25; d.g.scale.setScalar(k < 0.4 ? 1 + k * 0.6 : Math.max(0.001, (1 - k) * 2)); if (k >= 1) { d.g.visible = false; d.pop = null; } }
  }
  for (let i = FX.length - 1; i >= 0; i--) { const f = FX[i]; f.t += dt; f.sp.position.y += f.vy * dt; f.sp.position.x += f.vx * dt + Math.sin(f.t * 5) * 0.003; f.sp.material.opacity = 1 - smooth(f.t, f.life * 0.6, f.life); f.sp.scale.setScalar(f.s * (0.6 + 0.4 * smooth(f.t, 0, 0.2))); if (f.t > f.life) { scene.remove(f.sp); f.sp.material.dispose(); FX.splice(i, 1); } }
  for (const g of CLOUDS) { g.position.x += g.userData.speed * dt; if (g.position.x > 6) g.position.x = -6; }
  // falling snow / rain around the yard
  if (FALL.snow.visible) { const p = FALL.pos; for (let i = 0; i < FALL.n; i++) { p[i * 3 + 1] -= dt * 0.55 * FALL.spd[i]; p[i * 3] += Math.sin(T * 1.3 + i) * dt * 0.12; if (p[i * 3 + 1] < 0) p[i * 3 + 1] += 7; } FALL.snow.geometry.attributes.position.needsUpdate = true; }
  if (FALL.rain.visible) { const p = FALL.pos, r = FALL.rp; for (let i = 0; i < FALL.n; i++) { p[i * 3 + 1] -= dt * 7 * FALL.spd[i]; if (p[i * 3 + 1] < 0) { p[i * 3 + 1] += 7; } const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; r.set([x, y, z, x - 0.03, y + 0.28, z], i * 6); } FALL.rain.geometry.attributes.position.needsUpdate = true; }
  if (FLIES.p.visible) { for (let i = 0; i < FLIES.n; i++) { const [x, y, z, s] = FLIES.seed[i]; FLIES.pos.set([x + Math.sin(T * 0.4 + s) * 0.5, y + Math.sin(T * 0.9 + s * 2) * 0.2, z + Math.cos(T * 0.3 + s) * 0.4], i * 3); } FLIES.p.geometry.attributes.position.needsUpdate = true; FLIES.p.material.opacity = 0.6 + 0.4 * Math.sin(T * 2); }
  if (MAILBOX.flag) MAILBOX.flag.rotation.z = 0;
  R.render(scene, cam);
  requestAnimationFrame(tick);
}

function updateParker(dt) {
  const P = PK;
  // decide
  if (P.mode === 'walk') {
    const dx = P.target.x - P.x, dz = P.target.z - P.z, d = Math.hypot(dx, dz);
    if (d < 0.06 || T > P.until) { P.target = null; const f = P.then; P.then = null; f ? f() : setMode('idle', 1.5); }
    else { const want = Math.atan2(dx, dz); P.heading = angDamp(P.heading, want, 8, dt); const sp = 0.85 * smooth(d, 0, 0.25) * clamp(1 - Math.abs(angDiff(P.heading, want)) / 1.6, 0.15, 1); P.x += Math.sin(P.heading) * sp * dt; P.z += Math.cos(P.heading) * sp * dt; P.speed = sp; }
  } else { P.speed = damp(P.speed, 0, 10, dt); if (P.faceTo != null && /sleep|stir/.test(P.mode)) P.heading = angDamp(P.heading, P.faceTo, 4, dt); if (T > P.until && !/sleep/.test(P.mode)) { if (P.mode === 'stir') setMode('sleep', 1e9); else pickNext(); } }
  // pose targets
  const m = P.mode, sitT = m === 'sit' ? 1 : 0, lieT = /sleep|stir/.test(m) ? 1 : 0;
  P.sit = damp(P.sit, sitT, 5, dt); P.lie = damp(P.lie, lieT, 3.5, dt); P.walk = damp(P.walk, P.speed > 0.05 ? 1 : 0, 8, dt);
  P.phase += dt * (4 + P.speed * 11);
  // where he looks: around, at the camera, down at a dandelion, resting on his paws when asleep
  let yawT = 0, pitchT = 0, tiltT = 0, dropT = 0;
  if (m === 'look' || m === 'happy' || (m === 'sit' && Math.sin(T * 0.4) > 0.2)) { camV.copy(cam.position); const a = Math.atan2(camV.x - P.x, camV.z - P.z); yawT = clamp(angDiff(a, P.heading), -0.9, 0.9); pitchT = -0.12; tiltT = m === 'look' ? 0.28 * Math.sin(T * 0.8) : 0; }
  else if (m === 'idle') yawT = Math.sin(T * 0.7) * 0.6;
  if (m === 'sniff') { pitchT = 0.62; yawT = Math.sin(T * 6) * 0.08; }
  if (/sleep|stir/.test(m)) { dropT = m === 'stir' ? 0.08 : 0.24; pitchT = m === 'stir' ? -0.1 : 0.3; yawT = m === 'stir' ? 0.4 : 0.25; }
  P.yaw = damp(P.yaw, yawT, 4, dt); P.pitch = damp(P.pitch, pitchT, 4, dt); P.tilt = damp(P.tilt, tiltT, 4, dt); P.drop = damp(P.drop, dropT, 3, dt);
  // hop
  P.hopV -= 9.8 * dt; P.hop = Math.max(0, P.hop + P.hopV * dt); if (P.hop === 0) P.hopV = Math.max(P.hopV, 0); if (m === 'happy' && P.hop === 0 && T < P.until - 0.5 && Math.random() < 0.08) P.hopV = 1.8;
  // tail
  const wagK = m === 'happy' ? 1 : /sleep/.test(m) ? 0.05 : m === 'stir' ? 0.6 : m === 'walk' ? 0.5 : 0.35, wagF = m === 'happy' ? 18 : 9;
  P.wag = damp(P.wag, wagK, 6, dt); P.wagT += dt * wagF;
  // face
  let face = 'open', mouth = 'smile';
  if (T > P.blinkAt) { P.blinkUntil = T + 0.14; P.blinkAt = T + rand(2.2, 5); }
  if (T < P.blinkUntil) face = 'blink';
  if (m === 'happy' || T < P.happyUntil) { face = 'happy'; mouth = 'happy'; }
  if (m === 'walk' && P.speed > 0.5) mouth = 'happy';
  if (m === 'sleep') { face = 'sleep'; mouth = 'sleep'; if (T > P.zAt) { P.zAt = T + 1.4; spriteFx(zTex, P.x + 0.15, 0.75, P.z, { s: 0.22, life: 2, vy: 0.3, vx: 0.08 }); } }
  if (face !== P.face) { P.face = face; P.drawFace(face); } if (mouth !== P.mouth) { P.mouth = mouth; P.drawMouth(mouth); }
  pose(P);
}
const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const angDamp = (a, b, k, dt) => a + angDiff(b, a) * (1 - Math.exp(-k * dt));

// the rig: body tips up to sit, sinks to lie; legs follow the shoulders and hips; head stays level
function pose(P) {
  const { sit, lie, walk } = P, s = Math.sin(P.phase), bob = Math.abs(Math.cos(P.phase)) * 0.025 * walk;
  P.root.position.set(P.x, P.hop, P.z); P.root.rotation.y = P.heading;
  const phi = -0.62 * sit, py = 0.30 - 0.08 * sit - 0.145 * lie + bob, pz = -0.17 + 0.05 * sit;
  P.pivot.position.set(0, py, pz); P.pivot.rotation.x = phi; P.pivot.rotation.z = Math.sin(P.phase) * 0.03 * walk;
  P.neck.position.set(0, 0.2 - P.drop, 0.36 + P.drop * 0.25); P.neck.rotation.set(-phi + P.pitch, P.yaw, P.tilt);
  P.tail.rotation.set(0, 0, Math.sin(P.wagT) * 0.45 * P.wag);
  for (const e of P.ears) e.rotation.x = -0.12 - (P.face === 'happy' ? 0.25 : 0) + Math.sin(T * 3) * 0.02;
  const c = Math.cos(phi), sn = Math.sin(phi), L0 = 0.274;
  for (const k in P.legs) {
    const L = P.legs[k], ly = -0.026, lz = L.front ? 0.34 : 0.0;
    const y = py + ly * c - lz * sn, z = pz + ly * sn + lz * c;
    L.position.set(L.sx * (L.front ? 0.1 : 0.115), y, z);
    const sw = (L.front ? (L.sx > 0 ? s : -s) : (L.sx > 0 ? -s : s)) * 0.6 * walk;
    if (L.front) { L.rotation.set(sw - 1.45 * lie, 0, 0); L.scale.y = lerp(clamp(y / L0, 0.6, 1.6), 0.85, lie); }
    else { L.rotation.set(sw - 1.25 * Math.max(sit, lie), 0, L.sx * 0.35 * lie); L.scale.y = lerp(clamp(y / L0, 0.6, 1.4), 0.8, Math.max(sit, lie)); }
  }
}

// ---------- taps ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
cv.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; if (typeof SFX !== 'undefined') SFX.unlock(); });
cv.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 12) return; down = null;
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, cam);
  const hits = ray.intersectObjects([PK.hit, ...DANDY.filter(d => !d.gone).map(d => d.hit)], false);
  if (!hits.length) return;
  const o = hits[0].object;
  if (o === PK.hit) tapParker(); else if (o.userData.dandy) collect(o.userData.dandy);
  hint();
});
let coins = 0;
function collect(d) {
  d.gone = true; d.pop = 0; if (typeof SFX !== 'undefined') SFX.collect();
  const v = new THREE.Vector3(d.x, 0.3, d.z).project(cam), sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight;
  const f = document.createElement('div'); f.className = 'fly'; f.style.left = sx + 'px'; f.style.top = sy + 'px'; document.body.append(f);
  const to = document.querySelector('#coins i').getBoundingClientRect();
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.left = (to.left + to.width / 2) + 'px'; f.style.top = (to.top + to.height / 2) + 'px'; f.style.transform = 'scale(0.7)'; }));
  setTimeout(() => { f.remove(); coins++; document.getElementById('count').textContent = coins; const c = document.getElementById('coins'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }, 700);
  setTimeout(() => {      // a new one grows somewhere else
    d.g.removeFromParent(); DANDY.splice(DANDY.indexOf(d), 1);
    const taken = DANDY.map(o => [o.x, o.z]), spots = DANDY_SPOTS.filter(([x, z]) => !taken.some(([a, b]) => Math.hypot(a - x, b - z) < 0.5) && Math.hypot(x - PK.x, z - PK.z) > 0.8);
    const [x, z] = spots[Math.floor(Math.random() * spots.length)] || DANDY_SPOTS[0]; const n = makeDandy(x, z); n.grow = 0; n.g.scale.setScalar(0.001);
  }, 6000);
}
let hinted = 0; function hint() { if (++hinted === 3) document.getElementById('hint').style.opacity = 0; }

// ---------- buttons ----------
document.getElementById('tods').onclick = e => { const v = e.target.dataset && e.target.dataset.v; if (v) { STATE.tod = v; applyLook(); } };
document.getElementById('wxs').onclick = e => { const v = e.target.dataset && e.target.dataset.v; if (v) { STATE.wx = v; applyLook(); } };
const muteB = document.getElementById('mute');
const drawMute = () => { muteB.textContent = typeof SFX !== 'undefined' && SFX.muted ? '🔇' : '🔊'; };
muteB.onclick = () => { if (typeof SFX === 'undefined') return; SFX.unlock(); SFX.setMuted(!SFX.muted); drawMute(); }; drawMute();
for (const ev of ['touchend', 'click']) addEventListener(ev, () => { if (typeof SFX !== 'undefined') SFX.unlock(); }, true);

// ---------- camera: frame the yard for any screen shape ----------
function resize() {
  const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h;
  const wantW = 5.3, tanV = Math.tan(cam.fov / 2 * Math.PI / 180), tanH = tanV * cam.aspect;
  const D = clamp(wantW / 2 / tanH, 16, 40), pitch = 0.54, tgt = new THREE.Vector3(0, 0.4, -0.25 + (h / w > 1.9 ? 0.35 : 0));
  cam.position.set(tgt.x, tgt.y + Math.sin(pitch) * D, tgt.z + Math.cos(pitch) * D); cam.lookAt(tgt); cam.updateProjectionMatrix();
  if (DEV.has('close')) { const t = new THREE.Vector3(PK.x, 0.6, PK.z), d = +DEV.get('close') || 4, a = +(DEV.get('ang') || 0); cam.position.set(t.x + Math.sin(a) * d, t.y + d * 0.35, t.z + Math.cos(a) * d); cam.lookAt(t); cam.updateProjectionMatrix(); }
  // keep the sky things where they belong on screen: their positions are in camera space at 30 units away
  const top = 30 * tanV, side = 30 * tanH;
  for (const k in TODS) TODS[k].orbAt = [{ morning: -0.55, day: 0.55, dusk: 0.6, night: 0.55 }[k] * side, { morning: 0.6, day: 0.8, dusk: 0.55, night: 0.78 }[k] * top];
  CLOUDS.forEach((g, i) => { g.userData.y = top * [0.62, 0.86, 0.72, 0.95][i]; g.position.y = g.userData.y; });
  if (STATE.ready) applyLook();
}
addEventListener('resize', resize);
resize(); STATE.ready = true; applyLook();
PK.drawFace('open'); PK.drawMouth('smile');
requestAnimationFrame(tick);
window.__P = { PK, STATE, applyLook, tapParker, setMode, cam, R, DANDY, get coins() { return coins; } };
