/* SurpriseGames · Sunset Bay Savings Run · TEST DRIVE (3D city feel test, no savings logic). */
import * as THREE from 'three';
import { mergeGeometries } from './BufferGeometryUtils.js';

const $ = id => document.getElementById(id);

// ---------- world layout ----------
const N = 7, BLOCK = 44, ROAD = 14, CELL = BLOCK + ROAD;
const SIZE = N * CELL + ROAD;            // city spans 0..SIZE on x and z
const PROM = SIZE + 6, BEACH = SIZE + 42; // promenade, then beach, then sea
let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const pick = a => a[Math.floor(rnd() * a.length)];

// ---------- renderer ----------
const canvas = $('gl');
const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(62, 1, 0.3, 520);

let quality = localStorage.getItem('sbt-q') || 'auto', autoLevel = 2; // 2 high, 1 mid, 0 low
function applyQuality() {
  const lvl = quality === 'high' ? 2 : quality === 'low' ? 0 : autoLevel;
  const dpr = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][lvl]);
  ren.setPixelRatio(dpr);
  ren.shadowMap.enabled = lvl > 0; sun.castShadow = lvl > 0;
  scene.fog.far = [170, 230, 300][lvl]; cam.far = scene.fog.far + 40; cam.updateProjectionMatrix();
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  resize();
  $('qInfo').textContent = `Now: ${['low', 'medium', 'high'][lvl]} detail · ${dpr.toFixed(2)}x pixels`;
}
function resize() {
  const w = innerWidth, h = innerHeight;
  ren.setSize(w, h, false); cam.aspect = w / h;
  cam.fov = w > h ? 55 : 64; cam.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ---------- helpers ----------
function tint(geo, hex) {
  const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
}
function boxAt(w, h, d, x, y, z, hex) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return tint(g, hex); }
const flat = (opts = {}) => new THREE.MeshStandardMaterial(Object.assign({ vertexColors: true, flatShading: true, roughness: .85 }, opts));
function addMerged(geos, mat, shadow = true) {
  const m = new THREE.Mesh(mergeGeometries(geos), mat); m.castShadow = shadow; m.receiveShadow = true; scene.add(m); return m;
}

// ---------- sky, light, fog ----------
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
  uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, sd: { value: new THREE.Vector3(.85, .1, -.42).normalize() }, sc: { value: new THREE.Color('#ffe08a') }, ss: { value: 1 } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 a,b,c,sc,sd;uniform float ss;varying vec3 p;void main(){float h=p.y;vec3 col=h>0.16?mix(b,a,smoothstep(.16,.6,h)):mix(c,b,smoothstep(-.02,.16,h));float d=dot(normalize(p),sd);col+=sc*ss*(smoothstep(.9965,.9975,d)*1.2+pow(max(d,0.),60.)*.35);gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\n}'
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
scene.fog = new THREE.Fog('#ff9a8a', 70, 230);
const hemi = new THREE.HemisphereLight('#fff', '#444', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff', 2); scene.add(sun); scene.add(sun.target);
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 300 });
sun.shadow.bias = -0.0008;
const fill = new THREE.DirectionalLight('#ffe6f0', 1.1); scene.add(fill);


// ---------- ground, roads, sea ----------
const ground = [];
ground.push(boxAt(SIZE + 400, .2, SIZE + 400, SIZE / 2 - 100, -.1, SIZE / 2, '#4a4258'));           // asphalt everywhere
const sandGeo = [boxAt(BEACH - PROM + 4, .3, SIZE + 400, (PROM + BEACH) / 2, .02, SIZE / 2, '#ffe2a6')];
const lanes = [];
for (let i = 0; i <= N; i++) {
  const c = i * CELL + ROAD / 2;
  for (let t = 2; t < SIZE; t += 9) {
    const inX = (t % CELL) < ROAD; if (inX) continue;
    lanes.push(boxAt(.35, .05, 3.6, c, .02, t, '#fff6d0'));   // dashes along z
    lanes.push(boxAt(3.6, .05, .35, t, .02, c, '#fff6d0'));   // along x
  }
}
const asphaltMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
addMerged(ground, asphaltMat, false);
addMerged(lanes, new THREE.MeshBasicMaterial({ vertexColors: true }), false);
addMerged(sandGeo, flat(), false);
const seaMat = new THREE.MeshStandardMaterial({ color: '#2fb3d6', roughness: .2, metalness: .35 });
const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 1400), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(BEACH + 450, .12, SIZE / 2); scene.add(sea);

// ---------- window textures ----------
function winTex(lit) {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  x.fillStyle = lit ? '#000' : '#fff'; x.fillRect(0, 0, 64, 64);
  if (lit) { if (rnd() < 1) { x.fillStyle = '#ffcf7a'; x.fillRect(10, 18, 44, 30); } }
  else { x.fillStyle = '#7d93b8'; x.fillRect(10, 18, 44, 30); x.fillStyle = '#ffffff'; x.fillRect(30, 18, 3, 30); x.fillStyle = '#ffffff66'; x.fillRect(12, 20, 10, 26); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = lit ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 4; return t;
}
const bMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: winTex(false), emissiveMap: winTex(true), emissive: '#ffb84a', emissiveIntensity: 0, roughness: .75 });

// ---------- city blocks ----------
const pal = ['#ff8fab', '#ffc46b', '#8ad6c9', '#c9a7ff', '#ffd9e2', '#f7a072', '#a6e3ff', '#fff1b8', '#ffffff'];
const neonCols = ['#ff2fa8', '#2ad4c4', '#ffcf3f', '#8f6bff'];
const solids = [];   // AABB: {x0,x1,z0,z1}
const circles = [];  // palm trunks {x,z,r}
const bGeos = [], walkGeos = [], neonGeos = [], parkGeos = [], palms = [], parks = [];
function building(x, z, w, d, h, col) {
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  // faces: +x,-x,+y,-y,+z,-z (4 verts each)
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; let u = uv.getX(i), v = uv.getY(i);
    if (f === 2 || f === 3) { u = .5; v = .97; }
    else { const span = (f < 2 ? d : w); u = u * Math.max(1, Math.round(span / 4)); v = v * Math.max(1, Math.round(h / 3.4)); }
    uv.setXY(i, u, v);
  }
  g.translate(x, h / 2 + .3, z); tint(g, col); bGeos.push(g);
  solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  bGeos.push(boxAt(w + .6, .7, d + .6, x, h + .6, z, '#e9e2f0'));          // roof rim
  if (rnd() < .5) { const n = pick(neonCols), side = rnd() < .5 ? 1 : -1; neonGeos.push(boxAt(.25, 1.3, d * .6, x + side * (w / 2 + .15), Math.min(h - 1, 5 + rnd() * 5), z, n)); }
  if (h < 16 && rnd() < .4) bGeos.push(boxAt(w * .85, .25, 2.6, x, 3.4, z + d / 2 + 1.2, pick(['#ffffff', '#ff8fab', '#2ad4c4'])));
}
for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++) {
  const x0 = ROAD + bi * CELL, z0 = ROAD + bj * CELL, cx = x0 + BLOCK / 2, cz = z0 + BLOCK / 2;
  walkGeos.push(boxAt(BLOCK, .3, BLOCK, cx, .15, cz, '#f2d7c2'));
  const beachfront = bi === N - 1;
  if (!beachfront && rnd() < .14) {               // a park
    parkGeos.push(boxAt(BLOCK - 6, .12, BLOCK - 6, cx, .36, cz, '#7fd38a'));
    parks.push({ x: cx, z: cz });
    for (let k = 0; k < 6; k++) palms.push([cx - 14 + rnd() * 28, cz - 14 + rnd() * 28, .9 + rnd() * .3]);
    continue;
  }
  for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    if (rnd() < .08) { palms.push([cx + lx * 11, cz + lz * 11, 1]); continue; }
    const w = 13 + rnd() * 6, d = 13 + rnd() * 6;
    const h = beachfront ? 22 + rnd() * 40 : (bi + bj < 4 ? 6 : 6) + rnd() * (8 + (bi + bj) * 3.2);
    building(cx + lx * 11, cz + lz * 11, w, d, h, pick(pal));
  }
}
// promenade + palms along the beach road
walkGeos.push(boxAt(PROM - SIZE + 1, .3, SIZE + 200, (SIZE + PROM) / 2, .15, SIZE / 2, '#f6e3d3'));
for (let z = -60; z < SIZE + 80; z += 13) palms.push([SIZE + 3, z, 1.15]);
for (let z = 6; z < SIZE; z += 26) palms.push([BEACH - 16 + rnd() * 10, z + rnd() * 8, 1.05]);
const bMesh = addMerged(bGeos, bMat);
addMerged(walkGeos, flat(), false).castShadow = false;
if (parkGeos.length) addMerged(parkGeos, flat(), false);
const neonMat = new THREE.MeshBasicMaterial({ vertexColors: true });
addMerged(neonGeos, neonMat, false);

// lifeguard towers + umbrellas on the beach
const beachGeos = [];
for (let z = 30; z < SIZE; z += 120) {
  beachGeos.push(boxAt(.4, 3, .4, BEACH - 22, 1.5, z), boxAt(.4, 3, .4, BEACH - 19, 1.5, z), boxAt(.4, 3, .4, BEACH - 22, 1.5, z + 3), boxAt(.4, 3, .4, BEACH - 19, 1.5, z + 3));
  circles.push({ x: BEACH - 20.5, z: z + 1.5, r: 2.4 });
  beachGeos.push(boxAt(4.2, 2.2, 4.2, BEACH - 20.5, 4, z + 1.5, '#ff4f5a'), boxAt(4.8, .4, 4.8, BEACH - 20.5, 5.3, z + 1.5, '#ffffff'));
}
for (let i = 0; i < 26; i++) {
  const x = PROM + 6 + rnd() * 18, z = rnd() * SIZE, c = pick(['#ff2fa8', '#2ad4c4', '#ffcf3f', '#ffffff']);
  beachGeos.push(boxAt(.15, 2.4, .15, x, 1.2, z, '#ffffff')); circles.push({ x, z, r: .35 });
  const cone = new THREE.ConeGeometry(1.8, .9, 8); cone.translate(x, 2.6, z); beachGeos.push(tint(cone, c));
  beachGeos.push(boxAt(1.2, .1, 2.2, x + 1.6, .25, z, pick(['#ffffff', '#ff8fab', '#8ad6c9'])));
}
beachGeos.forEach(g => { if (!g.attributes.color) tint(g, '#ffffff'); });
addMerged(beachGeos, flat());

// palms (instanced)
function palmGeo() {
  const parts = []; let y = 0, px = 0;
  for (let i = 0; i < 6; i++) { const t = new THREE.CylinderGeometry(.26, .34, 1.7, 6); px += .1; t.translate(px, y + .85, 0); parts.push(tint(t, i % 2 ? '#8a5a36' : '#9a6a40')); y += 1.6; }
  for (let i = 0; i < 8; i++) {
    const f = new THREE.ConeGeometry(.9, 5.2, 4); f.translate(0, 2.5, 0);
    f.rotateX(1.2 + (i % 2) * .2); f.rotateY(i * Math.PI / 4); f.translate(px, y, 0);
    parts.push(tint(f, i % 2 ? '#1f9e6a' : '#27b37a'));
  }
  return mergeGeometries(parts);
}
const palmMesh = new THREE.InstancedMesh(palmGeo(), flat(), palms.length);
palmMesh.castShadow = true;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
palms.forEach((p, i) => {
  tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28); tmpS.setScalar(p[2]); tmpP.set(p[0], .3, p[1]);
  tmpM.compose(tmpP, tmpQ, tmpS); palmMesh.setMatrixAt(i, tmpM); circles.push({ x: p[0], z: p[1], r: .6 });
});
scene.add(palmMesh);

// ---------- vehicles & people ----------
function carGeo(col) {
  const p = [boxAt(2.1, .8, 4.4, 0, .75, 0, col), boxAt(1.84, .56, 1.95, 0, 1.43, .25, '#6f8cc4'), boxAt(1.9, .14, 1.85, 0, 1.76, .25, col), boxAt(2, .12, .5, 0, 1.3, 2.05, col),
    boxAt(2.12, .1, 4.42, 0, .98, 0, '#ffffff')];
  for (const [x, z] of [[-1.05, 1.4], [1.05, 1.4], [-1.05, -1.4], [1.05, -1.4]]) { const w = new THREE.CylinderGeometry(.42, .42, .4, 10); w.rotateZ(Math.PI / 2); w.translate(x, .42, z); p.push(tint(w, '#151515')); }
  return mergeGeometries(p);
}
// head- and tail-lights glow by themselves, so the car is visible at night
const lightGeo = mergeGeometries([boxAt(.55, .26, .1, -.7, .85, 2.23, '#ff2a4a'), boxAt(.55, .26, .1, .7, .85, 2.23, '#ff2a4a'),
  boxAt(.5, .24, .1, -.7, .8, -2.23, '#fff6c8'), boxAt(.5, .24, .1, .7, .8, -2.23, '#fff6c8')]);
const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const carMat = flat({ roughness: .4, metalness: .35 });
function makeCar(col) { const m = new THREE.Mesh(carGeo(col), carMat); m.add(new THREE.Mesh(lightGeo, lightMat)); m.castShadow = true; scene.add(m); return m; }

function personGeo(shirt, cap) {
  return mergeGeometries([boxAt(.66, .8, .36, 0, 1.3, 0, shirt), boxAt(.44, .1, .2, 0, .9, 0, '#2b3c6e'), (() => { const h = new THREE.SphereGeometry(.24, 10, 8); h.translate(0, 1.95, 0); return tint(h, '#c98a62'); })(), boxAt(.5, .12, .5, 0, 2.15, -.06, cap)]);
}
function makePlayer() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(personGeo('#ff2fa8', '#ffcf3f'), flat()); body.castShadow = true; g.add(body);
  const legMat = flat(); const legs = [], arms = [];
  for (const s of [-.17, .17]) { const l = new THREE.Mesh(tint(new THREE.BoxGeometry(.22, .9, .24).translate(0, -.45, 0), '#2b3c6e'), legMat); l.position.set(s, .9, 0); l.castShadow = true; g.add(l); legs.push(l); }
  for (const s of [-.43, .43]) { const a = new THREE.Mesh(tint(new THREE.BoxGeometry(.16, .7, .18).translate(0, -.35, 0), '#c98a62'), legMat); a.position.set(s, 1.68, 0); a.castShadow = true; g.add(a); arms.push(a); }
  g.userData = { legs, arms }; scene.add(g); return g;
}

// traffic: cars driving along lanes
const traffic = [];
const tCols = ['#7fd1ff', '#ffffff', '#c9a7ff', '#a4f0c4', '#ff8fab', '#ffe07a', '#2ad4c4'];
for (const i of [1, 3, 5, N]) for (const dir of [1, -1]) {
  const m = makeCar(pick(tCols)); const x = i * CELL + ROAD / 2 + dir * 3.3;
  traffic.push({ m, axis: 'z', fixed: x, t: rnd() * SIZE, dir, v: 9 + rnd() * 5 });
}
for (const j of [2, 4, 6]) for (const dir of [1, -1]) {
  const m = makeCar(pick(tCols)); const z = j * CELL + ROAD / 2 - dir * 3.3;
  traffic.push({ m, axis: 'x', fixed: z, t: rnd() * SIZE, dir, v: 9 + rnd() * 5 });
}
// pedestrians strolling along the promenade and sidewalks
const peds = [];
for (let k = 0; k < 18; k++) {
  const m = new THREE.Mesh(personGeo(pick(['#ff8fab', '#8ad6c9', '#ffffff', '#ffcf3f', '#c9a7ff', '#1f6fe0']), pick(['#ffffff', '#2a2f45', '#ff2fa8'])), flat());
  m.castShadow = true; scene.add(m);
  const onProm = k < 8;
  const fixed = onProm ? SIZE + 1.5 + rnd() * 3 : pick([1, 2, 3, 4, 5, 6]) * CELL + (rnd() < .5 ? 1.4 : ROAD - 1.4) - 0;
  peds.push({ m, fixed, t: rnd() * SIZE, dir: rnd() < .5 ? 1 : -1, v: 1.2 + rnd() * .8, ph: rnd() * 6 });
}

// ---------- player: our own low sports car ----------
const ni = g => g.index ? g.toNonIndexed() : g;
function profile(pts, depth, bevel, col, y0 = 0) {
  const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, y0, -depth / 2); g.rotateY(Math.PI / 2); return tint(g, col); // profile drawn with the nose at +x; after turning, the nose points forward (-z)
}
function sportsGeo(col) {
  // low wedge supercar: long nose, steep windscreen, low roof, wide rear haunches, big wing
  const dark = '#14121c';
  const body = profile([[2.65, .3], [2.72, .42], [2.3, .52], [1.2, .7], [.6, .8], [-1.6, .86], [-2.45, .8], [-2.6, .62], [-2.6, .3]], 2.02, .12, col);
  const glass = profile([[.75, .78], [-.05, 1.14], [-.75, 1.15], [-1.75, .86]], 1.32, .08, '#5f7fbf');
  const roof = profile([[-.05, 1.14], [-.7, 1.15], [-.74, 1.21], [-.06, 1.2]], 1.0, .05, col);
  const haunchL = profile([[-.3, .7], [-.6, .98], [-2.3, .96], [-2.6, .7]], .34, .08, col); haunchL.translate(-.86, 0, 0);
  const haunchR = profile([[-.3, .7], [-.6, .98], [-2.3, .96], [-2.6, .7]], .34, .08, col); haunchR.translate(.86, 0, 0);
  const intakeL = profile([[.1, .4], [-.25, .72], [-1.0, .72], [-1.0, .4]], .06, .02, dark); intakeL.translate(-1.13, 0, 0);
  const intakeR = profile([[.1, .4], [-.25, .72], [-1.0, .72], [-1.0, .4]], .06, .02, dark); intakeR.translate(1.13, 0, 0);
  const parts = [body, glass, roof, haunchL, haunchR, intakeL, intakeR,
    boxAt(2.1, .16, 5.1, 0, .26, 0, dark),                        // floor / side skirts
    boxAt(2.0, .26, .14, 0, .42, 2.68, dark),                     // rear diffuser
    boxAt(2.3, .07, .55, 0, 1.36, 2.3, dark),                     // big rear wing
    boxAt(.12, .44, .16, -.62, 1.12, 2.28, dark), boxAt(.12, .44, .16, .62, 1.12, 2.28, dark),
    boxAt(.08, .3, .55, -1.15, 1.3, 2.3, col), boxAt(.08, .3, .55, 1.15, 1.3, 2.3, col),   // wing end plates
    boxAt(1.5, .06, .3, 0, .33, -2.72, dark)];                    // front splitter
  for (const [x, z, r, w] of [[-1.06, 1.62, .5, .42], [1.06, 1.62, .5, .42], [-1.04, -1.7, .45, .36], [1.04, -1.7, .45, .36]]) {
    const t = new THREE.CylinderGeometry(r, r, w, 18); t.rotateZ(Math.PI / 2); t.translate(x, r, z); parts.push(tint(t, '#101010'));
    const rim = new THREE.CylinderGeometry(r * .5, r * .5, w + .02, 12); rim.rotateZ(Math.PI / 2); rim.translate(x, r, z); parts.push(tint(rim, '#c9ced8'));
  }
  return mergeGeometries(parts.map(ni));
}
const sportsLights = mergeGeometries([
  boxAt(.55, .06, .1, -.62, .56, -2.62, '#fff6c8'), boxAt(.55, .06, .1, .62, .56, -2.62, '#fff6c8'),             // slim headlights
  ...[-.78, -.48, .48, .78].map(x => { const c = new THREE.CylinderGeometry(.15, .15, .08, 14); c.rotateX(Math.PI / 2); c.translate(x, .7, 2.63); return tint(c, '#ff2a4a'); }).map(ni).map(g => g)
].map(ni));
const car = new THREE.Mesh(sportsGeo('#ffcf3f'), carMat); car.castShadow = true; car.add(new THREE.Mesh(sportsLights, lightMat)); scene.add(car);
const me = makePlayer(); me.visible = false;
function glowTex(kind) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  if (kind === 'beam') { // bright near the car, fading out and widening forward
    const g = x.createLinearGradient(0, 128, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(44, 128); x.lineTo(84, 128); x.lineTo(128, 0); x.lineTo(0, 0); x.closePath(); x.filter = 'blur(6px)'; x.fill();
  } else { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }
  return new THREE.CanvasTexture(c);
}
const glowMat = (c, o, kind) => new THREE.MeshBasicMaterial({ color: c, map: glowTex(kind), transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
const beamGeo = new THREE.PlaneGeometry(1, 1); beamGeo.rotateX(-Math.PI / 2);
const headBeam = new THREE.Mesh(beamGeo, glowMat('#fff1c0', 0, 'beam')); headBeam.scale.set(4.6, 1, 13); headBeam.position.set(0, .06, -9.3); car.add(headBeam);
const underGlow = new THREE.Mesh(beamGeo, glowMat('#ff2fa8', 0, 'glow')); underGlow.scale.set(5, 1, 7.5); underGlow.position.set(0, .05, 0); car.add(underGlow);
const carLamp = new THREE.PointLight('#ffe6f4', 0, 14, 1.6); carLamp.position.set(0, 4.5, 1.5); car.add(carLamp);
function carNight(k) { const n = k === 'night' ? 1 : 0; headBeam.material.opacity = .75 * n; underGlow.material.opacity = 1 * n; carLamp.intensity = k === 'night' ? 40 : k === 'sunset' ? 12 : 0; }
const START = { x: N * CELL + ROAD / 2 + 3.3, z: SIZE - 20, h: 0 };
const S = { sHold: 0, sDir: 0, idle: 1, mode: 'car', x: START.x, z: START.z, h: 0, v: 0, px: 0, pz: 0, py: 0, pvy: 0, ph: 0, run: false, camYaw: 0 };

// ---------- missions ----------
const MISSIONS = [
  { kind: 'chase', col: '#e8383f', tag: 'HERO', title: 'Stop the getaway van', text: 'The bank on Palm Street was robbed! Catch the van with the red light. Bump into it or just stay close and the police will stop it.', amt: 25 },
  { kind: 'grandma', col: '#ff7a2f', tag: 'HELP', title: 'Help Grandma Lou across', text: 'Grandma Lou wants to cross the street. Park, get out and walk her across. Cars will wait.', amt: 15 },
  { kind: 'drive', col: '#ff2fa8', tag: 'DELIVERY', title: 'Flowers for Rosa', text: 'Drive to the pink light. Rosa’s café is waiting.', amt: 20 },
  { kind: 'foot', col: '#1f6fe0', tag: 'RUN', title: 'The beach run', text: 'Get out of the car and run to the blue light on the beach.', amt: 10 },
  { kind: 'night', col: '#7a4fe0', tag: 'NIGHT BONUS', title: 'Neon cruise', text: 'Cruise to the purple light under the neon signs.', amt: 30 }
];
let mi = 0, target = { x: 0, z: 0 }, saved = 0, busy = false;
const beamMat = new THREE.MeshBasicMaterial({ color: '#ff2fa8', transparent: true, opacity: .38, side: THREE.DoubleSide, depthWrite: false, fog: false });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 70, 24, 1, true), beamMat); scene.add(beam);
const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, .25, 8, 40), new THREE.MeshBasicMaterial({ color: '#ff2fa8' })); ring.rotation.x = Math.PI / 2; scene.add(ring);
// arrow above you that always points at the goal
const arrowGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 1); sh.lineTo(.85, -.45); sh.lineTo(0, -.05); sh.lineTo(-.85, -.45); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; })();
const arrow = new THREE.Group(); const arrowIn = new THREE.Mesh(arrowGeo, new THREE.MeshBasicMaterial({ color: '#ff2fa8', toneMapped: false })); arrowIn.rotation.x = .7; arrowIn.scale.setScalar(1.25); arrow.add(arrowIn); scene.add(arrow);
arrow.material = arrowIn.material;
// mission actors
const LINES = []; for (let i = 0; i <= N; i++) LINES.push(i * CELL + ROAD / 2);
function vanGeo() { return mergeGeometries([boxAt(2.2, 1.7, 5, 0, 1.35, 0, '#3a3a48'), boxAt(2.22, .3, 5.02, 0, 1.2, 0, '#e8383f'), boxAt(2, .5, .1, 0, 1.6, -2.52, '#7f9fd8'),
  ...[[-1.05, 1.7], [1.05, 1.7], [-1.05, -1.7], [1.05, -1.7]].map(([x, z]) => { const w = new THREE.CylinderGeometry(.46, .46, .4, 12); w.rotateZ(Math.PI / 2); w.translate(x, .46, z); return tint(w, '#151515'); })].map(ni)); }
const van = new THREE.Mesh(vanGeo(), carMat); van.castShadow = true; van.add(new THREE.Mesh(lightGeo, lightMat)); van.visible = false; scene.add(van);
function policeGeo() { return mergeGeometries([boxAt(2.1, .8, 4.4, 0, .75, 0, '#ffffff'), boxAt(2.12, .3, 2.2, 0, .8, 0, '#1f3c88'), boxAt(1.84, .56, 1.95, 0, 1.43, .25, '#7f9fd8'), boxAt(1.9, .14, 1.85, 0, 1.76, .25, '#ffffff')].map(ni)); }
const police = new THREE.Mesh(policeGeo(), carMat); police.visible = false; scene.add(police);
const sirenR = new THREE.Mesh(new THREE.BoxGeometry(.6, .25, .4), new THREE.MeshBasicMaterial({ color: '#ff2a4a', toneMapped: false })); sirenR.position.set(-.35, 1.95, .25); police.add(sirenR);
const sirenB = new THREE.Mesh(new THREE.BoxGeometry(.6, .25, .4), new THREE.MeshBasicMaterial({ color: '#2a6aff', toneMapped: false })); sirenB.position.set(.35, 1.95, .25); police.add(sirenB);
const grandma = new THREE.Mesh(personGeo('#b48ad6', '#f4f4f4'), flat()); grandma.scale.setScalar(.88); grandma.castShadow = true; grandma.visible = false; scene.add(grandma);
const M = { chase: null, gm: null };
const helpSign = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
  g.fillStyle = '#ff7a2f'; g.beginPath(); g.roundRect(8, 8, 240, 88, 44); g.fill(); g.beginPath(); g.moveTo(108, 94); g.lineTo(128, 122); g.lineTo(148, 94); g.fill();
  g.fillStyle = '#fff'; g.font = '700 60px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HELP!', 128, 54);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, toneMapped: false })); sp.scale.set(3.2, 1.6, 1); sp.renderOrder = 5; sp.visible = false; scene.add(sp); return sp; })();
function lineNear(v) { let b = 0; for (let i = 1; i < LINES.length; i++) if (Math.abs(LINES[i] - v) < Math.abs(LINES[b] - v)) b = i; return b; }
function setupChase(px, pz) {
  let best = null;
  for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const d = Math.hypot(LINES[i] - px, LINES[j] - pz); if (d > 35 && d < 80 && (!best || rnd() < .3)) best = { i, j }; }
  if (!best) best = { i: lineNear(px), j: Math.max(0, lineNear(pz) - 2) };
  const axis = rnd() < .5 ? 'x' : 'z';
  M.chase = { x: LINES[best.i], z: LINES[best.j], axis, dir: rnd() < .5 ? 1 : -1, v: 10, meter: 0, need: 6, caught: 0, bumpT: 0 };
  van.visible = true;
}
function chaseStep(c, dt) {
  if (c.caught) return;
  const pos = c.axis === 'x' ? 'x' : 'z', before = c[pos], after = before + c.dir * c.v * dt;
  const hit = LINES.findIndex(L => (before - L) * (after - L) <= 0 && before !== L);
  if (hit > -1) {
    c[pos] = LINES[hit];
    const other = c.axis === 'x' ? 'z' : 'x', oi = lineNear(c[other]);
    const opts = [];
    if (hit + c.dir >= 0 && hit + c.dir <= N) opts.push(['keep']);
    if (oi > 0) opts.push(['turn', -1]); if (oi < N) opts.push(['turn', 1]);
    const o = opts.length ? opts[Math.floor(rnd() * opts.length)] : ['back'];
    if (o[0] === 'turn') { c.axis = other; c.dir = o[1]; }
    else if (o[0] === 'back') c.dir *= -1;
    else c[pos] = after;
  } else c[pos] = after;
  van.position.set(c.x, 0, c.z); van.rotation.y = c.axis === 'z' ? (c.dir > 0 ? Math.PI : 0) : (c.dir > 0 ? -Math.PI / 2 : Math.PI / 2);
}
function setupGrandma(px, pz) {
  let best = null;
  for (let i = 1; i <= N; i++) for (let j = 0; j < N; j++) {
    const gx = i * CELL - .7, gz = j * CELL + ROAD + 10 + rnd() * 24; const d = Math.hypot(gx - px, gz - pz);
    if (i < N && d > 40 && d < 120 && clearSpot(gx, gz, .8) && clearSpot(i * CELL + ROAD + .7, gz, .8) && (!best || rnd() < .35)) best = { gx, gz, tx: i * CELL + ROAD + .7 };
  }
  if (!best) { const i = Math.min(N - 1, Math.max(1, lineNear(px))); best = { gx: i * CELL - .7, gz: CELL + ROAD + 22, tx: i * CELL + ROAD + .7 }; }
  M.gm = { x: best.gx, z: best.gz, tx: best.tx, tz: best.gz, follow: false };
  grandma.visible = true; grandma.position.set(best.gx, .3, best.gz); grandma.rotation.y = -Math.PI / 2;
  zebra.visible = true; zebra.position.set(best.gx + ROAD / 2 + .7, .02, best.gz);
}
function clearActors() { M.chase = null; M.gm = null; van.visible = false; police.visible = false; grandma.visible = false; zebra.visible = false; helpSign.visible = false; }
function clearSpot(x, z, r) { const c = collide(x, z, r); return !c.hit; }
const zebra = (() => { const parts = []; for (let k = -2; k <= 2; k++) parts.push(boxAt(ROAD - 1, .04, .7, 0, 0, k * 1.4, '#ffffff')); const m = new THREE.Mesh(mergeGeometries(parts.map(ni)), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); return m; })();
function curM() { return MISSIONS[mi % MISSIONS.length]; }
function setPop(text, title) { $('popText').textContent = text; if (title) $('popTitle').textContent = title; }
function placeMission() {
  clearActors();
  const m = curM();
  const px = S.mode === 'car' ? S.x : S.px, pz = S.mode === 'car' ? S.z : S.pz;
  if (m.kind === 'chase') { setupChase(px, pz); target = { x: M.chase.x, z: M.chase.z }; }
  else if (m.kind === 'grandma') { setupGrandma(px, pz); target = { x: M.gm.x, z: M.gm.z }; }
  else {
    let best = null;
    for (let tries = 0; tries < 40; tries++) {
      let x, z;
      if (m.kind === 'foot') { x = PROM + 10 + rnd() * 20; z = 20 + rnd() * (SIZE - 40); if (!clearSpot(x, z, 2.5)) continue; }
      else { x = LINES[Math.floor(rnd() * (N + 1))]; z = LINES[Math.floor(rnd() * (N + 1))]; }
      const d = Math.hypot(x - px, z - pz);
      if (d > 90 && d < 260) { best = { x, z }; break; }
      if (!best || d > Math.hypot(best.x - px, best.z - pz)) best = { x, z };
    }
    target = best;
  }
  beamMat.color.set(m.col); ring.material.color.set(m.col); arrow.material.color.set(m.col);
  ring.visible = m.kind !== 'chase';
  $('pop').style.background = m.col; $('popTag').textContent = `${m.tag} · TODAY'S DROP: SURPRISE`;
  setPop(m.text, m.title);
  if (m.kind === 'night') setTod('night');
  mt = 0; const d0 = Math.hypot(target.x - px, target.z - pz);
  par = m.kind === 'chase' ? 75 : m.kind === 'grandma' ? 55 + d0 * .35 : 25 + d0 * .3;
}
let mt = 0, par = 60;   // mission clock (only runs while you play) and the Hero Pass time
function addSaved(a) { if (a > 0) window.SBFeel.coin(); saved = Math.min(600, saved + a); $('savedLbl').textContent = `Saved ${saved} of 600 (test)`; $('barFill').style.width = (saved / 6) + '%'; }
function finishMission(line) {
  busy = true; window.SBFeel.done(); const m = curM();
  window.SBAfter.show({ m, line: line || 'Done!', amt: m.amt, secs: mt, par, onSaved: addSaved, onNext: nextMission });
}
function nextMission() { mi++; busy = false; if (MISSIONS[(mi - 1) % MISSIONS.length].kind === 'night') setTod(tod); placeMission(); }
window.SBAfter.init({ onSaved: addSaved, onReset: () => { saved = 0; addSaved(0); } });

// ---------- time of day ----------
const TOD = {
  day: { a: '#2f8fe0', b: '#7cc8ff', c: '#d8f1ff', fog: '#bfe6ff', sun: '#fff4d6', si: 2.4, hemi: ['#dff3ff', '#6b8f5a', 1.2], fill: .7, sea: '#2fb3d6', win: 0, disk: false, exp: 1.0 },
  sunset: { a: '#3b2a7a', b: '#ff6f91', c: '#ffb36b', fog: '#ff9a8a', sun: '#ffd27a', si: 2.2, hemi: ['#ffb9a0', '#4a3170', 1.0], fill: 1.1, sea: '#3fa6d0', win: .25, disk: '#ffe08a', exp: 1.05 },
  night: { a: '#0b0a26', b: '#2a1a5e', c: '#b03a9a', fog: '#4a2a7a', sun: '#8fa0ff', si: .45, hemi: ['#7a6cff', '#1a0f30', 1.0], fill: .6, sea: '#3a5fd0', win: 1.4, disk: '#f4f0ff', exp: 1.15 }
};
let tod = localStorage.getItem('sbt-tod') || 'sunset';
function setTod(k) {
  const t = TOD[k];
  skyMat.uniforms.a.value.set(t.a); skyMat.uniforms.b.value.set(t.b); skyMat.uniforms.c.value.set(t.c);
  scene.fog.color.set(t.fog); sun.color.set(t.sun); sun.intensity = t.si;
  hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2]; fill.intensity = t.fill;
  seaMat.color.set(t.sea); if (typeof carNight === 'function') carNight(k); bMat.emissiveIntensity = t.win; ren.toneMappingExposure = t.exp;
  skyMat.uniforms.ss.value = t.disk ? 1 : 0; if (t.disk) skyMat.uniforms.sc.value.set(t.disk);
  document.querySelectorAll('#todSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === (k)));
}

// ---------- input ----------
const inp = { x: 0, y: 0, active: false, id: null, ox: 0, oy: 0 };
let ctl = localStorage.getItem('sbt-ctl') || 'buttons';
const pad = { steer: 0, gas: false, brake: false };
function holdBtn(el, on, off) {
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); el.setPointerCapture(e.pointerId); on(e); el.classList.add('on'); });
  const end = e => { if (e.pointerType === 'touch') return; off(); el.classList.remove('on'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
}
holdBtn($('gasBtn'), () => pad.gas = true, () => pad.gas = false);
holdBtn($('brakeBtn'), () => pad.brake = true, () => pad.brake = false);
// one steering pad: left half steers left, right half steers right, slide across without lifting
const sp = $('steerPad');
function steerFrom(e) { const r = sp.getBoundingClientRect(); pad.steer = e.clientX < r.left + r.width / 2 ? -1 : 1; $('lBtn').classList.toggle('on', pad.steer < 0); $('rBtn').classList.toggle('on', pad.steer > 0); }
sp.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); sp.setPointerCapture(e.pointerId); steerFrom(e); });
sp.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && sp.hasPointerCapture(e.pointerId)) steerFrom(e); });
const steerEnd = e => { if (e && e.pointerType === 'touch') return; pad.steer = 0; $('lBtn').classList.remove('on'); $('rBtn').classList.remove('on'); };
sp.addEventListener('pointerup', steerEnd); sp.addEventListener('pointercancel', steerEnd); sp.addEventListener('lostpointercapture', steerEnd);
function touchCtl(e) {
  const box = el => { if (el.hidden || el.closest('[hidden]')) return null; const r = el.getBoundingClientRect(); return r.width ? r : null; };
  const inB = (r, t, p) => r && t.clientX >= r.left - p && t.clientX <= r.right + p && t.clientY >= r.top - p && t.clientY <= r.bottom + p;
  const rs = box(sp), rg = box($('gasBtn')), rb = box($('brakeBtn'));
  let steer = 0, gas = false, brake = false;
  for (const t of e.touches) {
    if (inB(rs, t, 14)) steer = t.clientX < rs.left + rs.width / 2 ? -1 : 1;
    else if (inB(rg, t, 14)) gas = true;
    else if (inB(rb, t, 10)) brake = true;
  }
  pad.steer = steer; pad.gas = gas; pad.brake = brake;
  $('lBtn').classList.toggle('on', steer < 0); $('rBtn').classList.toggle('on', steer > 0);
  $('gasBtn').classList.toggle('on', gas); $('brakeBtn').classList.toggle('on', brake);
  if (e.type !== 'touchend' && e.type !== 'touchcancel' && e.cancelable && [...e.changedTouches].some(t => inB(rs, t, 14) || inB(rg, t, 14) || inB(rb, t, 10))) e.preventDefault();
}
['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(n => document.addEventListener(n, touchCtl, { passive: false }));
const keys = {};
function releaseAll() { pad.steer = 0; pad.gas = false; pad.brake = false; for (const k in keys) keys[k] = false; inp.active = false; inp.x = inp.y = 0;
  ['lBtn', 'rBtn', 'gasBtn', 'brakeBtn'].forEach(i => $(i).classList.remove('on')); if ($('stick')) $('stick').hidden = true; }
addEventListener('blur', releaseAll); addEventListener('pagehide', releaseAll);
document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseAll(); window.SBFeel.pause(); } else { window.SBFeel.resume(); clock.getDelta(); } });
addEventListener('keydown', e => { keys[e.code] = true; if (e.code === 'KeyE') toggleCar(); if (e.code === 'Space') jump(); });
addEventListener('keyup', e => { keys[e.code] = false; });
const stick = $('stick'), knob = $('knob');
function isUi(el) { return el.closest('button,.sheet,#steerPad'); }
addEventListener('pointerdown', e => {
  if (isUi(e.target) || inp.active || e.clientX > innerWidth * .62 || ctl === 'buttons') return;
  inp.active = true; inp.id = e.pointerId; inp.ox = e.clientX; inp.oy = e.clientY;
  stick.style.left = e.clientX + 'px'; stick.style.top = e.clientY + 'px'; stick.hidden = false; $('hintL').hidden = true; $('pop').classList.add('dim');
});
addEventListener('pointermove', e => {
  if (!inp.active || e.pointerId !== inp.id) return;
  let dx = e.clientX - inp.ox, dy = e.clientY - inp.oy; const L = Math.hypot(dx, dy), R = 60;
  if (L > R) { dx *= R / L; dy *= R / L; }
  inp.x = dx / R; inp.y = dy / R; knob.style.transform = `translate(${dx}px,${dy}px)`;
});
const endStick = e => { if (e.pointerId !== inp.id) return; inp.active = false; inp.x = inp.y = 0; stick.hidden = true; knob.style.transform = ''; $('pop').classList.remove('dim'); };
addEventListener('pointerup', endStick); addEventListener('pointercancel', endStick);
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
let lastTouchEnd = 0;   // iOS Safari zooms on a quick second tap even with user-scalable=no
document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouchEnd < 350 && !e.target.closest('.card,.startIn')) e.preventDefault(); lastTouchEnd = n; }, { passive: false });

function toggleCar() {
  if (busy) return;
  if (S.mode === 'car') {
    if (Math.abs(S.v) > 4) return;
    S.mode = 'foot'; S.v = 0;
    S.px = S.x + Math.cos(S.h) * -2.6; S.pz = S.z - Math.sin(S.h) * -2.6; S.ph = S.h; S.camYaw = S.h; S.py = 0;
    me.visible = true;
  } else {
    if (Math.hypot(S.px - S.x, S.pz - S.z) > 6) return;
    S.mode = 'car'; me.visible = false;
  }
  syncButtons();
}
function jump() { if (S.mode === 'foot' && S.py <= 0.001) S.pvy = 6.5; }
$('carBtn').onclick = toggleCar;
$('actBtn').onclick = () => { if (S.mode === 'foot') { S.run = !S.run; syncButtons(); } };
let lastTap = 0;
$('actBtn').addEventListener('pointerdown', () => { const n = performance.now(); if (n - lastTap < 300) jump(); lastTap = n; });
function syncButtons() {
  const near = S.mode === 'foot' && Math.hypot(S.px - S.x, S.pz - S.z) < 6;
  $('carBtn').textContent = S.mode === 'car' ? 'GET OUT' : (near ? 'GET IN' : 'CAR');
  $('carBtn').style.opacity = (S.mode === 'car' && Math.abs(S.v) > 4) || (S.mode === 'foot' && !near) ? .45 : 1;
  $('actBtn').hidden = S.mode === 'car';
  $('actBtn').textContent = S.run ? 'RUNNING' : 'RUN';
  $('actBtn').classList.toggle('on', S.run);
  const btn = ctl === 'buttons';
  $('steerPad').hidden = !btn; $('gasBtn').hidden = !btn; $('brakeBtn').hidden = !btn || S.mode !== 'car';
  $('gasBtn').textContent = S.mode === 'car' ? 'GAS' : 'WALK';
  $('hintL').hidden = btn;
  $('hintL').textContent = S.mode === 'car' ? 'Put your thumb anywhere here and slide to drive' : 'Slide your thumb here to walk. RUN to go faster, double-tap it to jump';
  document.querySelectorAll('#ctlSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === ctl));
}

// ---------- collisions ----------
function collide(x, z, r, car) {
  let hit = false, nx = 0, nz = 0;
  for (const b of solids) {
    if (x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue;
    const cx = Math.max(b.x0, Math.min(x, b.x1)), cz = Math.max(b.z0, Math.min(z, b.z1));
    let dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d < 1e-4) { // centre inside: push out the shortest way
        const opts = [[b.x0 - r - x, 0], [b.x1 + r - x, 0], [0, b.z0 - r - z], [0, b.z1 + r - z]].sort((p, q) => Math.abs(p[0] + p[1]) - Math.abs(q[0] + q[1]));
        x += opts[0][0]; z += opts[0][1];
      } else { x = cx + dx / d * r; z = cz + dz / d * r; nx += dx / d; nz += dz / d; }
      hit = true;
    }
  }
  for (const c of circles) {
    const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = (car ? 1.2 : r) + c.r;
    if (d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; hit = true; nx += dx / d; nz += dz / d; }
  }
  const nl = Math.hypot(nx, nz) || 1; return { x, z, hit, nx: nx / nl, nz: nz / nl };
}

// ---------- minimap ----------
const mapBase = document.createElement('canvas'); const MS = 2; // px per unit
mapBase.width = (BEACH + 60) * MS; mapBase.height = (SIZE + 40) * MS;
(() => {
  const x = mapBase.getContext('2d');
  x.fillStyle = '#4a4258'; x.fillRect(0, 0, mapBase.width, mapBase.height);
  x.fillStyle = '#f2d7c2';
  for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++) x.fillRect((ROAD + bi * CELL) * MS, (ROAD + bj * CELL + 20) * MS, BLOCK * MS, BLOCK * MS);
  x.fillStyle = '#ff9cc0'; for (const b of solids) x.fillRect(b.x0 * MS, (b.z0 + 20) * MS, (b.x1 - b.x0) * MS, (b.z1 - b.z0) * MS);
  x.fillStyle = '#7fd38a'; for (const p of parks) x.fillRect((p.x - 19) * MS, (p.z - 19 + 20) * MS, 38 * MS, 38 * MS);
  x.fillStyle = '#ffe2a6'; x.fillRect(PROM * MS, 0, (BEACH - PROM) * MS, mapBase.height);
  x.fillStyle = '#2fb3d6'; x.fillRect(BEACH * MS, 0, 60 * MS, mapBase.height);
})();
const mctx = $('mapc').getContext('2d');
function drawMap(px, pz, heading) {
  const W = 184, z = 1.1; mctx.save(); mctx.clearRect(0, 0, W, W);
  mctx.beginPath(); mctx.arc(W / 2, W / 2, W / 2, 0, 7); mctx.clip();
  mctx.fillStyle = '#2fb3d6'; mctx.fillRect(0, 0, W, W);
  mctx.translate(W / 2, W / 2); mctx.scale(z, z);
  mctx.drawImage(mapBase, -px * MS, -(pz + 20) * MS);
  // target
  let tx = (target.x - px) * MS, tz = (target.z - pz) * MS; const L = Math.hypot(tx, tz), lim = W / 2 / z - 10;
  if (L > lim) { tx *= lim / L; tz *= lim / L; }
  mctx.fillStyle = beamMat.color.getStyle(); mctx.strokeStyle = '#fff'; mctx.lineWidth = 3;
  mctx.beginPath(); mctx.arc(tx, tz, 9, 0, 7); mctx.fill(); mctx.stroke();
  // player arrow
  mctx.rotate(-heading); mctx.fillStyle = '#ffcf3f'; mctx.beginPath(); mctx.moveTo(0, -11); mctx.lineTo(8, 9); mctx.lineTo(0, 4); mctx.lineTo(-8, 9); mctx.closePath(); mctx.fill(); mctx.stroke();
  mctx.restore();
}

// ---------- loop ----------
const clock = new THREE.Clock(); let fpsT = 0, fpsN = 0, autoT = 0, autoFrames = 0, started = false, total = 0;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpV1 = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function step(dt) {
  total += dt;
  let ix = inp.x, iy = inp.y;
  if (keys.ArrowLeft || keys.KeyA) ix = -1; if (keys.ArrowRight || keys.KeyD) ix = 1;
  if (keys.ArrowUp || keys.KeyW) iy = -1; if (keys.ArrowDown || keys.KeyS) iy = 1;
  if (busy) { ix = iy = 0; }
  if (S.mode === 'car' && ctl === 'buttons') { ix = pad.steer || ix; iy = pad.gas ? -1 : pad.brake ? 1 : iy; }
  if (S.mode === 'foot' && ctl === 'buttons' && !busy) { ix = pad.steer || ix; iy = pad.gas ? -1 : iy; }
  if (S.mode === 'car') {
    // smooth steering: a tap turns gently, holding builds up to a full turn, letting go straightens quickly
    const dir = Math.sign(ix);
    if (dir && dir === S.sDir) S.sHold += dt; else { S.sHold = 0; S.sDir = dir; }
    const ramp = Math.min(1, S.sHold / .7), want = ix * (.35 + .65 * ramp * ramp * (3 - 2 * ramp));
    S.steer = (S.steer || 0) + (want - (S.steer || 0)) * Math.min(1, dt * (dir ? 5 : 7)); ix = S.steer;
    S.idle = dir ? 0 : (S.idle || 0) + dt;
    const thr = -iy, MAX = 21, REV = 0;
    if (thr > .05) S.v += (S.v < 0 ? 30 : 8.5) * thr * dt;
    else if (thr < -.05) S.v += (S.v > 0 ? -34 : -10) * -thr * dt;
    else S.v -= Math.sign(S.v) * Math.min(Math.abs(S.v), 6 * dt);
    S.v = Math.max(-REV, Math.min(MAX, S.v));
    const grip = Math.min(1, Math.abs(S.v) / 7) * Math.sign(S.v);
    const yr = ix * 1.45 * grip * (1 - Math.min(.45, Math.abs(S.v) / 50));
    S.yr = (S.yr || 0) + (yr - (S.yr || 0)) * Math.min(1, dt * 7); S.h -= S.yr * dt;   // turning has a little weight to it
    if (Math.abs(ix) > .3 && S.v > 12) S.v -= 5 * Math.abs(ix) * dt;   // ease off a little while turning
    if (S.idle > .35 && Math.abs(S.v) > 4) { // road assist: gently ease the car straight along the street
      const axis = Math.round(S.h / (Math.PI / 2)) * (Math.PI / 2), d = S.h - axis;
      if (Math.abs(d) < .25) S.h -= d * Math.min(1, dt * 1.4);
    }
    let nx = S.x - Math.sin(S.h) * S.v * dt, nz = S.z - Math.cos(S.h) * S.v * dt;
    const ex = nx < 2 ? 1 : nx > PROM - 1 ? -1 : 0, ez = nz < -80 ? 1 : nz > SIZE + 80 ? -1 : 0; // town edge counts as a wall
    nx = Math.max(2, Math.min(PROM - 1, nx)); nz = Math.max(-80, Math.min(SIZE + 80, nz));
    const r = collide(nx, nz, 1.9, true);
    if (ex || ez) { const ax = (r.hit ? r.nx : 0) + ex, az = (r.hit ? r.nz : 0) + ez, al = Math.hypot(ax, az) || 1; r.hit = true; r.nx = ax / al; r.nz = az / al; }
    if (r.hit && (S.bounceT || 0) <= 0) { // bounce off walls and keep driving where the wheels point, never get stuck
      const fx = -Math.sin(S.h), fz = -Math.cos(S.h), dot = fx * r.nx + fz * r.nz;
      if (dot < -.05 && S.v > 0) {
        const st = S.steer || 0, wx = -Math.sin(S.h - st * .8), wz = -Math.cos(S.h - st * .8);
        const t1x = -r.nz, t1z = r.nx;                                   // the two ways along the wall
        const pick = (t1x * wx + t1z * wz) + (Math.abs(st) < .1 ? (t1x * fx + t1z * fz) * .5 : 0);
        const tx = pick >= 0 ? t1x : -t1x, tz = pick >= 0 ? t1z : -t1z;
        const dx = tx * .9 + r.nx * .45, dz = tz * .9 + r.nz * .45;      // along the wall, angled away from it
        S.bounceH = Math.atan2(-dx, -dz); S.bounceT = .35;
        S.v = Math.max(S.v * (dot < -.7 ? .6 : .85), 7);
        r.x += r.nx * .7; r.z += r.nz * .7;
        S.hop = .25; S.trauma = Math.min(1, (S.trauma || 0) + .35); window.SBFeel.wall();
      }
    }
    if ((S.bounceT || 0) > 0) { S.bounceT -= dt; let d = S.bounceH - S.h; d = Math.atan2(Math.sin(d), Math.cos(d)); S.h += d * Math.min(1, dt * 14); }
    for (const t of traffic) { const dx = r.x - t.m.position.x, dz = r.z - t.m.position.z, d = Math.hypot(dx, dz); if (d < 4 && d > .01) { r.x = t.m.position.x + dx / d * 4; r.z = t.m.position.z + dz / d * 4; S.v *= .5; if ((S.tHit || 0) < total) { S.tHit = total + .6; S.trauma = Math.min(1, (S.trauma || 0) + .3); window.SBFeel.wall(); } } }
    S.x = r.x; S.z = r.z;
    const curb = (S.x > SIZE - .5 || ((S.x % CELL) > ROAD && (S.z % CELL) > ROAD)) ? .3 : 0;
    S.cy = (S.cy || 0) + (curb - (S.cy || 0)) * Math.min(1, dt * 12);
    S.hop = Math.max(0, (S.hop || 0) - dt); 
    car.position.set(S.x, S.cy + Math.sin(S.hop / .25 * Math.PI) * .25, S.z); car.rotation.y = S.h;
    car.rotation.z = -ix * Math.min(1, Math.abs(S.v) / 20) * .04;
    if (Math.abs(S.v) < 4 !== (car.userData.slow)) { car.userData.slow = Math.abs(S.v) < 4; syncButtons(); }
  } else {
    const spd = M.gm && M.gm.follow ? 4.5 : (S.run ? 11 : 6);
    let mx, mz;
    if (ctl === 'buttons') { // same feel as the car: ◀ ▶ turn, WALK moves forward, camera stays behind you
      S.fs = (S.fs || 0) + (ix - (S.fs || 0)) * Math.min(1, dt * 8);
      S.ph -= S.fs * 2.6 * dt;
      const go = Math.max(0, -iy); mx = -Math.sin(S.ph) * go; mz = -Math.cos(S.ph) * go;
      let c = S.ph - S.camYaw; c = Math.atan2(Math.sin(c), Math.cos(c)); S.camYaw += c * Math.min(1, dt * 5);
    } else {
      const fx = -Math.sin(S.camYaw), fz = -Math.cos(S.camYaw), rx = Math.cos(S.camYaw), rz = -Math.sin(S.camYaw);
      mx = fx * -iy + rx * ix; mz = fz * -iy + rz * ix;
    }
    const ml = Math.hypot(mx, mz);
    if (ml > .08) {
      const k = Math.min(1, ml); mx /= ml; mz /= ml;
      let nx = S.px + mx * spd * k * dt, nz = S.pz + mz * spd * k * dt;
      nx = Math.max(1, Math.min(BEACH + 6, nx)); nz = Math.max(-80, Math.min(SIZE + 80, nz));
      const r = collide(nx, nz, .45); S.px = r.x; S.pz = r.z;
      if (ctl !== 'buttons') { const want = Math.atan2(-mx, -mz); let d = want - S.ph; d = Math.atan2(Math.sin(d), Math.cos(d)); S.ph += d * Math.min(1, dt * 12); }
      // joystick: camera slowly swings behind the runner unless running backwards
      if (ctl !== 'buttons' && -iy > -.3) { let c = S.ph - S.camYaw; c = Math.atan2(Math.sin(c), Math.cos(c)); S.camYaw += c * Math.min(1, dt * 1.6); }
      const sw = Math.sin(total * (S.run ? 14 : 9)) * (S.run ? .9 : .55) * k;
      me.userData.legs[0].rotation.x = sw; me.userData.legs[1].rotation.x = -sw; me.userData.arms[0].rotation.x = -sw; me.userData.arms[1].rotation.x = sw;
    } else { me.userData.legs.forEach(l => l.rotation.x *= .8); me.userData.arms.forEach(l => l.rotation.x *= .8); }
    S.pvy -= 18 * dt; S.py = Math.max(0, S.py + S.pvy * dt); if (S.py === 0) S.pvy = 0;
    const onWalk = S.px > SIZE - .5 || ((S.px % CELL) > ROAD && (S.pz % CELL) > ROAD) ? .3 : 0;
    me.position.set(S.px, S.py + onWalk, S.pz); me.rotation.y = S.ph;
    car.userData.near = Math.hypot(S.px - S.x, S.pz - S.z) < 6; if (car.userData.near !== car.userData.wasNear) { car.userData.wasNear = car.userData.near; syncButtons(); }
  }
  // traffic & pedestrians
  for (const t of traffic) {
    if (M.gm && M.gm.follow && Math.hypot(t.m.position.x - grandma.position.x, t.m.position.z - grandma.position.z) < 26) continue;
    t.t += t.v * t.dir * dt; if (t.t > SIZE + 60) t.t = -60; if (t.t < -60) t.t = SIZE + 60;
    if (t.axis === 'z') { t.m.position.set(t.fixed, 0, t.t); t.m.rotation.y = t.dir > 0 ? Math.PI : 0; }
    else { t.m.position.set(t.t, 0, t.fixed); t.m.rotation.y = t.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
  }
  for (const p of peds) {
    p.t += p.v * p.dir * dt; if (p.t > SIZE) p.dir = -1; if (p.t < 0) p.dir = 1;
    p.m.position.set(p.fixed, .3 + Math.abs(Math.sin(total * 6 + p.ph)) * .06, p.t); p.m.rotation.y = p.dir > 0 ? Math.PI : 0;
  }
  // mission check
  if (!busy && started && $('menuSheet').hidden) mt += dt;
  const ax = S.mode === 'car' ? S.x : S.px, az = S.mode === 'car' ? S.z : S.pz;
  const m = curM();
  if (!busy && M.chase) {
    const c = M.chase; chaseStep(c, dt); target = { x: c.x, z: c.z };
    const d = Math.hypot(ax - c.x, az - c.z);
    c.bumpT = Math.max(0, c.bumpT - dt);
    if (S.mode === 'car' && d < 4.6) { // a bump counts a lot: 3 bumps and the police have them
      const dx = S.x - c.x, dz = S.z - c.z, L = Math.hypot(dx, dz) || 1; S.x = c.x + dx / L * 4.6; S.z = c.z + dz / L * 4.6; S.v = Math.max(S.v * .7, 6);
      if (!c.caught && c.bumpT <= 0) { c.meter = Math.min(c.need, c.meter + 2); c.bumpT = .8; S.hop = .25; S.trauma = Math.min(1, (S.trauma || 0) + .5); window.SBFeel.bump(); }
    }
    if (!c.caught) {
      c.v = Math.max(5, 10 - c.meter * .8);                 // the van tires out the longer you chase it
      if (d < 22) c.meter = Math.min(c.need, c.meter + dt * 1.5);   // never drops back: progress is kept
      const pct = Math.round(100 * c.meter / c.need), bars = Math.round(pct / 10);
      setPop(d < 22 ? `Great! Bump it or stay close. Police: ${'▮'.repeat(bars)}${'▯'.repeat(10 - bars)} ${pct}%` : `Catch the van (red light). ${Math.round(d)} m away. Police: ${pct}%`);
      if (c.meter >= c.need) { c.caught = total; c.v = 0; police.visible = true; police.position.set(c.x + (c.axis === 'x' ? -9 * c.dir : 3), 0, c.z + (c.axis === 'z' ? -9 * c.dir : 3)); police.rotation.y = van.rotation.y; setPop('Got them! The police are here.'); }
    } else if (total - c.caught > 1.8) finishMission('Caught! You\'re a hero.');
    if (police.visible) { const f = Math.sin(total * 18) > 0; sirenR.visible = f; sirenB.visible = !f; }
  } else if (!busy && M.gm) {
    const g = M.gm;
    if (!g.follow) {
      const d = Math.hypot(ax - g.x, az - g.z);
      helpSign.visible = true; helpSign.position.set(g.x, 3.4 + Math.sin(total * 4) * .15, g.z);
      if (S.mode === 'car' && d < 14) setPop('Park here and tap GET OUT to help her.');
      if (S.mode === 'foot' && d < 4.5) { g.follow = true; target = { x: g.tx, z: g.tz }; setPop('Walk her slowly to the orange ring on the other side. Cars are waiting.'); }
    } else {
      const bx = S.px - Math.sin(S.ph) * 1.3, bz = S.pz - Math.cos(S.ph) * 1.3;
      const dx = bx - g.x, dz = bz - g.z, L = Math.hypot(dx, dz);
      if (L > .2) { const st = Math.min(L, 5 * dt); g.x += dx / L * st; g.z += dz / L * st; grandma.rotation.y = Math.atan2(-dx, -dz); }
      helpSign.visible = false;
      grandma.position.set(g.x, ((g.x % CELL) > ROAD || g.x > SIZE ? .3 : 0) + Math.abs(Math.sin(total * 5)) * .04, g.z);
      if (Math.hypot(g.x - g.tx, g.z - g.tz) < 4) finishMission('Thank you, dear!');
    }
  } else if (!busy && Math.hypot(ax - target.x, az - target.z) < (S.mode === 'car' ? 9 : 6)) {
    if (m.kind === 'foot' && S.mode === 'car') { $('popText').textContent = 'Nearly! This one is on foot: tap GET OUT and run.'; }
    else finishMission();
  }
  if (!M.chase || !police.visible) { beam.visible = true; beam.position.set(target.x, 35, target.z); }
  ring.position.set(target.x, .5, target.z);
  // floating arrow
  const tdx = target.x - ax, tdz = target.z - az, tdist = Math.hypot(tdx, tdz);
  arrow.visible = tdist > 12 && !busy;
  arrow.position.set(ax, (S.mode === 'car' ? 3.6 : 3.3) + Math.sin(total * 4) * .12, az);
  arrow.rotation.y = Math.atan2(-tdx, -tdz);
  ring.rotation.z += dt; ring.scale.setScalar(1 + Math.sin(total * 3) * .08);
  // camera
  let tx, tz, ty, lx, lz, ly, h;
  if (S.mode === 'car') {
    if (S.ch === undefined) S.ch = S.h; { let d = S.h - S.ch; d = Math.atan2(Math.sin(d), Math.cos(d)); S.ch += d * Math.min(1, dt * 4); }
    h = S.ch; const back = 13.5 + Math.abs(S.v) * .12, up = 7.4 + Math.abs(S.v) * .04;
    tx = S.x + Math.sin(h) * back; tz = S.z + Math.cos(h) * back; ty = up;
    lx = S.x - Math.sin(h) * 8; lz = S.z - Math.cos(h) * 8; ly = -.2;
  } else {
    h = S.camYaw; tx = S.px + Math.sin(h) * 13.5; tz = S.pz + Math.cos(h) * 13.5; ty = 8.4 + S.py * .5;
    lx = S.px - Math.sin(h) * 6; lz = S.pz - Math.cos(h) * 6; ly = .6 + S.py * .6;
  }
  { // keep the camera out of buildings: pull it in front of any wall between you and the camera
    const fx0 = S.mode === 'car' ? S.x : S.px, fz0 = S.mode === 'car' ? S.z : S.pz;
    const inWall = (x, z) => solids.some(b => x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3);
    let safe = 1; for (let i = 1; i <= 14; i++) { const t = i / 14; if (inWall(fx0 + (tx - fx0) * t, fz0 + (tz - fz0) * t)) { safe = (i - 1) / 14; break; } }
    if (safe < 1) { const k2 = Math.max(.25, safe); tx = fx0 + (tx - fx0) * k2; tz = fz0 + (tz - fz0) * k2; ty += (1 - k2) * 7; }
  }
  const cut = !started || S.camCut; S.camCut = false;
  const k = cut ? 1 : 1 - Math.exp(-5 * dt), k2 = cut ? 1 : 1 - Math.exp(-7 * dt);
  camPos.lerp(tmpV1.set(tx, ty, tz), k); camLook.lerp(tmpV2.set(lx, ly, lz), k2);
  cam.position.copy(camPos);
  S.trauma = Math.max(0, (S.trauma || 0) - dt * 1.8);
  if (S.trauma > 0 && window.SBFeel.shake) { // smooth decaying shake on the camera only, never the car
    const sh = S.trauma * S.trauma * .45, q = total * 32;
    cam.position.x += Math.sin(q * 1.7) * sh; cam.position.y += Math.sin(q * 2.3) * sh * .6; cam.position.z += Math.sin(q * 1.3) * sh;
  }
  cam.lookAt(camLook);
  const fovBase = innerWidth > innerHeight ? 55 : 64, fovWant = fovBase + (S.mode === 'car' ? Math.min(1, Math.abs(S.v) / 21) * 6 : 0);
  if (Math.abs(cam.fov - fovWant) > .05) { cam.fov += (fovWant - cam.fov) * (1 - Math.exp(-3 * dt)); cam.updateProjectionMatrix(); }
  window.SBFeel.engine(S.mode === 'car' ? S.v : 0, S.mode === 'car' && started && !busy);
  // sun follows the player so shadows stay sharp
  sun.position.set(ax + 70, 60, az - 90); sun.target.position.set(ax, 0, az);
  fill.position.set(cam.position.x, 30, cam.position.z + 20);
  sky.position.copy(cam.position);
  if (window.__cam) { cam.position.set(...window.__cam.p); cam.lookAt(...window.__cam.l); }
  drawMap(ax, az, S.mode === 'car' ? S.h : S.ph);
}
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 1 / 20);
  step(dt); ren.render(scene, cam);
  fpsN++; fpsT += dt;
  if (fpsT > 1) { $('fps').textContent = Math.round(fpsN / fpsT) + ' fps'; fpsN = 0; fpsT = 0; }
  if (started && quality === 'auto' && autoLevel > 0) {
    autoT += dt; autoFrames++;
    if (autoT > 4) { const f = autoFrames / autoT; autoT = 0; autoFrames = 0; if (f < 40) { autoLevel--; applyQuality(); } }
  }
}

// ---------- menu ----------
$('menuBtn').onclick = () => { $('menuSheet').hidden = false; };
$('closeMenu').onclick = () => { $('menuSheet').hidden = true; };
function markFeel() { document.querySelectorAll('#sndSeg button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'on') === window.SBFeel.sound)); document.querySelectorAll('#shkSeg button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'on') === window.SBFeel.shake)); }
$('sndSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; window.SBFeel.unlock(); window.SBFeel.setSound(v === 'on'); markFeel(); };
$('shkSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; window.SBFeel.setShake(v === 'on'); markFeel(); };
markFeel();
$('todSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; tod = v; localStorage.setItem('sbt-tod', v); setTod(v); };
$('qSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; quality = v; localStorage.setItem('sbt-q', v); if (v === 'auto') autoLevel = 2; markQ(); applyQuality(); };
function markQ() { document.querySelectorAll('#qSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === quality)); }
$('ctlSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; ctl = v; localStorage.setItem('sbt-ctl', v); syncButtons(); };
$('respawnBtn').onclick = () => { Object.assign(S, { mode: 'car', x: START.x, z: START.z, h: 0, v: 0, ch: 0, yr: 0, steer: 0, camCut: true }); me.visible = false; syncButtons(); $('menuSheet').hidden = true; placeMission(); };
$('goBtn').onclick = () => { window.SBFeel.unlock(); $('startSheet').hidden = true; document.body.classList.remove('starting'); started = true; clock.getDelta(); };

// ---------- go ----------
markQ(); setTod(tod); applyQuality(); syncButtons(); placeMission();
car.position.set(S.x, 0, S.z);
loop();
window.__sb = { S, ren, scene, solids, get target() { return target; }, dbg: { pad, toggleCar, get mt() { return mt; }, get par() { return par; }, get busy() { return busy; }, placeMission, collide, M, MISSIONS, ring, arrow, grandma, START, SIZE, PROM, BEACH, CELL, ROAD, N, get mi() { return mi; }, set mi(v) { mi = v; } } };
