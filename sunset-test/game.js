/* SurpriseGames · Sunset Bay Savings Run · the 3D city, driving, missions and the daily light-up. The savings flow lives in flow.js. */
import * as THREE from 'three';
import { mergeGeometries } from './BufferGeometryUtils.js';
import { buildLandmarks, makeFireworks, LM_BLOCKS, SEGS, DISTRICTS } from './landmarks.js?v=12161922';
import { makeRoute } from './route.js?v=12161922';
import { EffectComposer } from './addons/postprocessing/EffectComposer.js';
import { RenderPass } from './addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from './addons/postprocessing/OutputPass.js';

const $ = id => document.getElementById(id);

// ---------- world layout ----------
const N = 10, BLOCK = 44, ROAD = 14, CELL = BLOCK + ROAD;
const SIZE = N * CELL + ROAD;            // city spans 0..SIZE on x and z
const PROM = SIZE + 6, BEACH = SIZE + 42; // promenade, then beach, then sea
const GAR = { x: PROM + 8.5, z: 548 };   // your Garage, on the sand by the promenade, near where you start
let seed = 11; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
const pick = a => a[Math.floor(rnd() * a.length)];

// ---------- renderer ----------
const canvas = $('gl');
const ren = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(62, 1, 0.3, 520);

let quality = localStorage.getItem('sg-sunset-q') || 'auto', autoLevel = 2; // 2 high, 1 mid, 0 low
// glow on the bright lights (windows, bulbs, neon), only on phones fast enough for it
let composer = null, bloom = null, useBloom = false, fogFar = 230;
function render() { if (useBloom && composer) composer.render(); else ren.render(scene, cam); }
function applyQuality() {
  const lvl = quality === 'high' ? 2 : quality === 'low' ? 0 : autoLevel;
  const dpr = Math.min(window.devicePixelRatio || 1, [1, 1.5, 2][lvl]);
  ren.setPixelRatio(dpr);
  ren.shadowMap.enabled = lvl > 0; sun.castShadow = lvl > 0; useBloom = lvl === 2;
  fogFar = [170, 230, 300][lvl]; scene.fog.far = fogFar; cam.far = scene.fog.far + 40; cam.updateProjectionMatrix();
  scene.traverse(o => { if (o.material) o.material.needsUpdate = true; });
  resize();
}
function resize() {
  const w = innerWidth, h = innerHeight;
  ren.setSize(w, h, false); cam.aspect = w / h;
  if (composer) { composer.setPixelRatio(Math.min(ren.getPixelRatio(), 1.5)); composer.setSize(w, h); }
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
  uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() }, c: { value: new THREE.Color() }, sd: { value: new THREE.Vector3(.85, .1, -.42).normalize() }, sc: { value: new THREE.Color('#ffe08a') }, ss: { value: 1 }, cc: { value: new THREE.Color('#ffffff') }, uT: { value: 0 }, night: { value: 0 } },
  vertexShader: 'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  // gradient, sun or moon, soft drifting clouds lit from the sun's side, and stars at night
  fragmentShader: `uniform vec3 a,b,c,sc,sd,cc;uniform float ss,uT,night;varying vec3 p;
float h2(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}
float fbm(vec2 q){float s=0.,w=.5;for(int i=0;i<5;i++){s+=w*n2(q);q=q*2.03+vec2(1.7,9.2);w*=.5;}return s;}
void main(){float h=p.y;vec3 col=h>0.16?mix(b,a,smoothstep(.16,.6,h)):mix(c,b,smoothstep(-.02,.16,h));
 vec3 g=floor(p*300.);float r=h2(g.xy+g.z*7.31);col+=night*step(.9962,r)*smoothstep(.06,.35,h)*(.7+.5*sin(uT*2.+r*90.));
 float d=dot(normalize(p),sd);col+=sc*ss*(smoothstep(.9965,.9975,d)*1.2+pow(max(d,0.),60.)*.35);
 if(h>0.){vec2 q=p.xz/(h+.18)*1.3+vec2(uT*.006,uT*.002);float f=fbm(q);float cl=smoothstep(.5,.78,f)*smoothstep(.0,.2,h)*(1.-smoothstep(.55,.9,h));
  float lit=.75+.45*pow(max(d,0.),3.)+.15*(f-.5);col=mix(col,cc*lit,cl*.82);}
 gl_FragColor=vec4(col,1.);
#include <colorspace_fragment>
}`
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), skyMat); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);
scene.fog = new THREE.Fog('#ff9a8a', 70, 230);
const hemi = new THREE.HemisphereLight('#fff', '#444', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff', 2); scene.add(sun); scene.add(sun.target);
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 1, far: 300 });
sun.shadow.bias = -0.0008;
const fill = new THREE.DirectionalLight('#ffe6f0', 1.1); scene.add(fill);
// reflections: cars, the boat and glass pick up the colours of the sky (rebuilt when the time of day changes)
const pmrem = new THREE.PMREMGenerator(ren), envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));
let envRT = null;
function updateEnv() { const old = envRT; envRT = pmrem.fromScene(envScene, 0, .1, 200); scene.environment = envRT.texture; if (old) old.dispose(); }
scene.environmentIntensity = .5;
composer = new EffectComposer(ren); composer.addPass(new RenderPass(scene, cam));
bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .3, .35, .9);
// a single bad pixel (NaN) must never spread into a black box through the glow blur
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );', 'vec4 texel = texture2D( tDiffuse, vUv ); if ( any( isnan( texel ) ) || any( isinf( texel ) ) ) texel = vec4( 0.0 );'); bloom.materialHighPassFilter.needsUpdate = true; composer.addPass(bloom); composer.addPass(new OutputPass());


// ---------- ground, roads, sea ----------
const ground = [];
ground.push(boxAt(SIZE + 900, .2, SIZE + 1100, SIZE / 2 - 300, -.14, SIZE / 2, '#78b86a'), boxAt(SIZE, .2, SIZE, SIZE / 2, -.1, SIZE / 2, '#4a4258'));   // green hills country round the town, asphalt in it
const sandGeo = [boxAt(BEACH - PROM + 4, .3, SIZE + 400, (PROM + BEACH) / 2, .02, SIZE / 2, '#ffe2a6')];
const lanes = [];
const flatQuad = (w, d, x, z, col) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-Math.PI / 2); g.translate(x, .035, z); return tint(g, col); };
// zebra crossings on every leg of every crossing
for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
  const cx = i * CELL + ROAD / 2, cz = j * CELL + ROAD / 2, o = ROAD / 2 + 1.7;
  for (let k = -5.6; k <= 5.61; k += 1.4) {
    if (j > 0) lanes.push(flatQuad(.72, 2.6, cx + k, cz - o, '#fff6e6')); if (j < N) lanes.push(flatQuad(.72, 2.6, cx + k, cz + o, '#fff6e6'));
    if (i > 0) lanes.push(flatQuad(2.6, .72, cx - o, cz + k, '#fff6e6')); if (i < N) lanes.push(flatQuad(2.6, .72, cx + o, cz + k, '#fff6e6'));
  }
}
for (let i = 0; i <= N; i++) {
  const c = i * CELL + ROAD / 2;
  for (let t = 2; t < SIZE; t += 9) {
    const inX = (t % CELL) < ROAD + 4.5 || (t % CELL) > CELL - 3; if (inX) continue;
    lanes.push(boxAt(.35, .05, 3.6, c, .02, t, '#fff6d0'));   // dashes along z
    lanes.push(boxAt(3.6, .05, .35, t, .02, c, '#fff6d0'));   // along x
  }
}
const asphaltMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 });
// cheap world-space detail: worn asphalt patches, paving tiles on the sidewalks
function worldDetail(mat, key, code) {
  mat.customProgramCacheKey = () => key;
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = (modelMatrix * vec4(position, 1.)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;\nfloat hh(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}').replace('#include <color_fragment>', '#include <color_fragment>\n' + code);
  };
  return mat;
}
worldDetail(asphaltMat, 'asphalt', 'diffuseColor.rgb *= .9 + .1 * hh(floor(vWp.xz / 1.3)) + .08 * (hh(floor(vWp.xz / 11.)) - .5);')
addMerged(ground, asphaltMat, false);
addMerged(lanes, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, polygonOffset: true, polygonOffsetFactor: -1 }), false);
addMerged(sandGeo, worldDetail(flat(), 'sand', 'diffuseColor.rgb *= .95 + .07 * hh(floor(vWp.xz / .9)) + .05 * sin(vWp.x * 1.3 + sin(vWp.z * .21) * 2.);'), false);   // grainy sand with wind ripples
// the edge of town: a hedge, grass with trees and little villas, then rolling hills (the town ends here, the beach and the sea go on)
{
  const edge = [], hills = [];
  edge.push(boxAt(1.4, 1.1, SIZE + 2, -1.3, .55, SIZE / 2, '#3f8f4e'), boxAt(SIZE + 1.4, 1.1, 1.4, SIZE / 2 - .7, .55, -1.3, '#3f8f4e'), boxAt(SIZE + 1.4, 1.1, 1.4, SIZE / 2 - .7, .55, SIZE + 1.3, '#3f8f4e'));
  const out = () => { // a spot on the grass round the town, never on the beach side
    for (;;) { const x = -260 + rnd() * (SIZE + 270), z = -260 + rnd() * (SIZE + 520); const inTown = x > -6 && z > -6 && z < SIZE + 6; if (!inTown && x < SIZE - 4) return { x, z, d: Math.max(-x, -z, z - SIZE, 0) }; } };
  for (let k = 0; k < 34; k++) { const p = out(); if (p.d < 70) { k--; continue; } const r = 30 + rnd() * 50, g = new THREE.IcosahedronGeometry(r, 1); g.scale(1, .28 + rnd() * .25, .8 + rnd() * .4); g.translate(p.x, -2, p.z); hills.push(tint(g, pick(['#6fb562', '#5fa856', '#7cc06a', '#88c470']))); }
  for (let k = 0; k < 18; k++) { const p = out(); if (p.d < 14 || p.d > 60) { k--; continue; } const w = 6 + rnd() * 4, h = 3.5 + rnd() * 2; edge.push(boxAt(w, h, w * .8, p.x, h / 2, p.z, pick(['#ffffff', '#ffe9d6', '#ffd9e2'])));
    const roof = new THREE.ConeGeometry(w * .78, 2.4, 4); roof.rotateY(Math.PI / 4); roof.scale(1, 1, .8); roof.translate(p.x, h + 1.2, p.z); edge.push(tint(roof, pick(['#e0604a', '#c94f5c', '#f08a5d']))); }
  addMerged(edge, flat(), true); addMerged(hills, flat(), false);
  const treeGeo = mergeGeometries([(() => { const g = new THREE.CylinderGeometry(.25, .35, 2.4, 6); g.translate(0, 1.2, 0); return tint(g, '#7a5236'); })(), (() => { const g = new THREE.IcosahedronGeometry(2.1, 0); g.translate(0, 3.6, 0); return tint(g, '#3f9a52'); })(), (() => { const g = new THREE.IcosahedronGeometry(1.5, 0); g.translate(.6, 4.9, .3); return tint(g, '#52ad5e'); })()].map(g => g.index ? g.toNonIndexed() : g));
  const trees = []; for (let k = 0; k < 220; k++) { const p = out(); if (p.d > 3 && p.d < 90) trees.push(p); }
  const tm = new THREE.InstancedMesh(treeGeo, flat(), trees.length); trees.forEach((p, i) => tm.setMatrixAt(i, new THREE.Matrix4().compose(new THREE.Vector3(p.x, 0, p.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6), new THREE.Vector3(1, 1, 1).multiplyScalar(.8 + rnd() * .6)))); tm.castShadow = true; scene.add(tm);
}
// the sea: moving waves, a glittering path under the sun, turquoise shallows and white foam on the sand
const seaMat = new THREE.ShaderMaterial({
  fog: true,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, deep: { value: new THREE.Color('#2fb3d6') }, shallow: { value: new THREE.Color('#5fe3d4') }, skyc: { value: new THREE.Color('#ffb36b') }, sunc: { value: new THREE.Color('#ffe08a') }, sd: { value: new THREE.Vector3(.85, .1, -.42).normalize() }, shore: { value: 0 } }]),
  vertexShader: `#include <fog_pars_vertex>
varying vec3 wp; void main(){ vec4 w = modelMatrix * vec4(position, 1.); wp = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;
#include <fog_vertex>
}`,
  fragmentShader: `uniform float uT, shore; uniform vec3 deep, shallow, skyc, sunc, sd; varying vec3 wp;
#include <fog_pars_fragment>
void main(){
  vec2 p = wp.xz; float t = uT;
  float dx = .09 * cos(p.x * .21 + t * 1.3) + .05 * cos(p.x * .53 + p.y * .31 - t * 1.9) * 1.7 + .035 * cos(dot(p, vec2(1.1, 1.7)) + t * 2.7) * 2.;
  float dz = .07 * cos(p.y * .17 - t * 1.1) + .05 * cos(p.x * .53 + p.y * .31 - t * 1.9) + .035 * cos(dot(p, vec2(1.1, 1.7)) + t * 2.7) * 3.4 + .03 * cos(p.y * .9 + p.x * .2 + t * 3.1) * 2.;
  float far = 1. / (1. + length(cameraPosition.xz - p) * .025);   // calmer far away: no shimmering stripes
  vec3 n = normalize(vec3(-dx * far, 1., -dz * far));
  vec3 V = normalize(cameraPosition - wp);
  float fres = pow(1. - max(dot(n, V), 0.), 3.);
  float d = wp.x - shore;
  vec3 col = mix(shallow, deep, smoothstep(2., 70., d));
  col = mix(col, skyc, .06 + fres * .4);
  vec3 Rf = reflect(-V, n); float s = max(dot(Rf, sd), 0.);
  col += sunc * (pow(s, 220.) * 3. + pow(s, 14.) * .22);
  float edge = 2.2 + .9 * sin(p.y * .13 + t * 1.1) + .5 * sin(p.y * .41 - t * 1.7);
  float foam = smoothstep(edge, edge - 1.6, d) + smoothstep(edge + 5.5, edge + 4.6, d) * smoothstep(edge + 3.4, edge + 4.4, d) * (.5 + .5 * sin(t * 1.3 + p.y * .07));
  col = mix(col, vec3(1.), clamp(foam, 0., 1.) * .85);
  gl_FragColor = vec4(col, 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`
});
seaMat.uniforms.shore.value = BEACH; seaMat.uniforms.sd.value = skyMat.uniforms.sd.value;
const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 1400), seaMat); sea.rotation.x = -Math.PI / 2; sea.position.set(BEACH + 450, .12, SIZE / 2); scene.add(sea);

// ---------- window textures ----------
function winTex(lit) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = lit ? '#000' : '#fff'; x.fillRect(0, 0, 128, 128);
  const looks = [[0, '#ffcf7a', 0], [1, '#ffe2b0', 1], [2, '#000000', 0], [3, '#ffb86b', 2]];   // per window: id, lit colour, curtain
  for (let k = 0; k < 4; k++) {
    const ox = (k % 2) * 64, oy = Math.floor(k / 2) * 64, [, lc, cur] = looks[k];
    if (lit) { const g = x.createLinearGradient(0, oy + 16, 0, oy + 50); g.addColorStop(0, lc); g.addColorStop(1, lc === '#000000' ? '#000' : '#7a4a20'); x.fillStyle = g; x.fillRect(ox + 12, oy + 16, 40, 34); if (cur) { x.fillStyle = '#000'; x.fillRect(ox + 12, oy + 16, cur === 1 ? 12 : 40, cur === 1 ? 34 : 9); } continue; }
    x.fillStyle = '#00000022'; x.fillRect(ox + 9, oy + 13, 46, 41);                       // recess
    const g = x.createLinearGradient(0, oy + 16, 0, oy + 50); g.addColorStop(0, '#9fb8dc'); g.addColorStop(1, '#5f7aa8'); x.fillStyle = g; x.fillRect(ox + 12, oy + 16, 40, 34);
    x.fillStyle = '#ffffff55'; x.beginPath(); x.moveTo(ox + 14, oy + 48); x.lineTo(ox + 30, oy + 18); x.lineTo(ox + 36, oy + 18); x.lineTo(ox + 20, oy + 48); x.fill();   // glint
    if (cur) { x.fillStyle = cur === 1 ? '#ffd9e2' : '#fff1b8'; x.fillRect(ox + 12, oy + 16, cur === 1 ? 12 : 40, cur === 1 ? 34 : 9); }
    x.fillStyle = '#ffffff'; x.fillRect(ox + 31, oy + 16, 2, 34); x.fillRect(ox + 12, oy + 31, 40, 2);   // frame cross
    x.fillStyle = '#e8e0ec'; x.fillRect(ox + 9, oy + 50, 46, 4);                                         // sill
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = lit ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  t.anisotropy = 4; return t;
}
const bMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: winTex(false), emissiveMap: winTex(true), emissive: '#ffb84a', emissiveIntensity: 0, roughness: .75 });

// ---------- city blocks ----------
const pal = ['#ff8fab', '#ffc46b', '#8ad6c9', '#c9a7ff', '#ffd9e2', '#f7a072', '#a6e3ff', '#fff1b8', '#ffffff'];
const neonCols = ['#ff2fa8', '#2ad4c4', '#ffcf3f', '#8f6bff'];
const solids = [];   // AABB: {x0,x1,z0,z1}
const circles = [];  // palm trunks {x,z,r}
const bGeos = [], walkGeos = [], curbGeos = [], neonGeos = [], parkGeos = [], palms = [], parks = [], lampSpots = [];
const shopGeos = [], roofGeos = [];
function tiledBox(w, h, d, x, y, z, col, base = .8) { // windows: one texture tile = 2 x 2 windows (8 m by 2 floors)
  const g = new THREE.BoxGeometry(w, h, d); const uv = g.attributes.uv;
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; let u = uv.getX(i), v = uv.getY(i);
    if (f === 2 || f === 3) { u = .5; v = .99; }
    else { const span = (f < 2 ? d : w); u = u * Math.max(1, Math.round(span / 4)) / 2; v = v * Math.max(1, Math.round(h / 3.4)) / 2; }
    uv.setXY(i, u, v);
  }
  g.translate(x, y, z); tint(g, col);
  const P = g.attributes.position, C = g.attributes.color;   // darker at street level, like ambient occlusion
  for (let k = 0; k < P.count; k++) if (P.getY(k) < y) { C.setXYZ(k, C.getX(k) * base, C.getY(k) * base, C.getZ(k) * base); }
  return g;
}
function building(x, z, w, d, h, col) {
  bGeos.push(tiledBox(w, h - 3.1, d, x, (h - 3.1) / 2 + 3.4, z, col, .86));
  solids.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  // ground floor: a shop front all round, glass that glows warm at night, a ledge above
  { const g = new THREE.BoxGeometry(w - .2, 3.1, d - .2), uv = g.attributes.uv; for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; if (f === 2 || f === 3) uv.setXY(i, .02, .02); else uv.setXY(i, uv.getX(i) * Math.max(1, Math.round((f < 2 ? d : w) / 3.2)), uv.getY(i)); }
    g.translate(x, 1.85, z); shopGeos.push(tint(g, pick(['#ffd9a8', '#ffc0d8', '#bde8ff', '#ffe9b0']))); }
  bGeos.push(boxAt(w + .5, .4, d + .5, x, 3.5, z, '#f4eaf8'), boxAt(w + .1, .22, d + .1, x, .41, z, '#3a3150'));
  let top = h + .3;
  if (h > 26 && rnd() < .7) { const th = 4 + rnd() * 8, tw = w * (.62 + rnd() * .15), td = d * (.62 + rnd() * .15); bGeos.push(boxAt(w + .4, .5, d + .4, x, top + .1, z, '#e9e2f0'), tiledBox(tw, th, td, x, top + th / 2, z, col, .9)); top += th; w = tw; d = td; }
  bGeos.push(boxAt(w + .6, .7, d + .6, x, top + .3, z, '#e9e2f0'));          // roof rim
  // roof clutter: air-con boxes, a water tank, an antenna on the tall ones
  for (let k = 0; k < 1 + Math.floor(rnd() * 3); k++) { const ax = x + (rnd() - .5) * (w - 4), az = z + (rnd() - .5) * (d - 4); roofGeos.push(boxAt(1.6, 1, 1.2, ax, top + .9, az, '#cfd3dc'), boxAt(1.1, .12, .9, ax, top + 1.46, az, '#9aa0ad')); }
  if (rnd() < .35) { const tx = x + (rnd() - .5) * (w - 5), tz = z + (rnd() - .5) * (d - 5); const c2 = new THREE.CylinderGeometry(1.2, 1.2, 2.2, 10); c2.translate(tx, top + 2.4, tz); roofGeos.push(tint(c2, '#a87a56')); const r2 = new THREE.ConeGeometry(1.35, .8, 10); r2.translate(tx, top + 3.9, tz); roofGeos.push(tint(r2, '#7a5a40')); for (const [lx, lz] of [[-.8, -.8], [.8, -.8], [-.8, .8], [.8, .8]]) roofGeos.push(boxAt(.14, 1.3, .14, tx + lx, top + .7, tz + lz, '#5a4a40')); }
  if (top > 30) { roofGeos.push(boxAt(.16, 6, .16, x + w * .25, top + 3.3, z, '#d8d4e6'), boxAt(.4, .4, .4, x + w * .25, top + 6.4, z, '#ff3b4e')); }
  if (rnd() < .5) { const n = pick(neonCols), side = rnd() < .5 ? 1 : -1; neonGeos.push(boxAt(.25, 1.3, d * .6, x + side * (w / 2 + .15), Math.min(h - 1, 5 + rnd() * 5), z, n)); }
  if (h < 16 && rnd() < .4) bGeos.push(boxAt(w * .85, .25, 2.6, x, 3.4, z + d / 2 + 1.2, pick(['#ffffff', '#ff8fab', '#2ad4c4'])));
}
for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++) {
  const x0 = ROAD + bi * CELL, z0 = ROAD + bj * CELL, cx = x0 + BLOCK / 2, cz = z0 + BLOCK / 2;
  walkGeos.push(boxAt(BLOCK, .3, BLOCK, cx, .15, cz, '#f2d7c2'));
  for (const [ex, ez, ew, ed] of [[0, -BLOCK / 2 + .25, BLOCK, .5], [0, BLOCK / 2 - .25, BLOCK, .5], [-BLOCK / 2 + .25, 0, .5, BLOCK], [BLOCK / 2 - .25, 0, .5, BLOCK]]) curbGeos.push(boxAt(ew, .34, ed, cx + ex, .17, cz + ez, '#fbf2ea'));
  if (!LM_BLOCKS.has(bi + ',' + bj)) for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) lampSpots.push([cx + lx * (BLOCK / 2 - 1.1), cz + lz * (BLOCK / 2 - 1.1), Math.atan2(lx, lz)]);
  const beachfront = bi === N - 1;
  if (LM_BLOCKS.has(bi + ',' + bj)) continue;   // a landmark goes here
  if (!beachfront && rnd() < .14) {               // a park
    parkGeos.push(boxAt(BLOCK - 6, .12, BLOCK - 6, cx, .36, cz, '#7fd38a'));
    parks.push({ x: cx, z: cz });
    for (let k = 0; k < 6; k++) palms.push([cx - 14 + rnd() * 28, cz - 14 + rnd() * 28, .9 + rnd() * .3]);
    continue;
  }
  const bankBlock = bi === N - 1 && bj === 7, keep = [bGeos.length, solids.length, shopGeos.length, roofGeos.length, neonGeos.length, palms.length];   // the Savings Bank goes here
  for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    if (rnd() < .08) { palms.push([cx + lx * 11, cz + lz * 11, 1]); continue; }
    const w = 13 + rnd() * 6, d = 13 + rnd() * 6;
    const h = beachfront ? 22 + rnd() * 40 : (bi + bj < 4 ? 6 : 6) + rnd() * (8 + (bi + bj) * 3.2);
    building(cx + lx * 11, cz + lz * 11, w, d, h, pick(pal));
  }
  if (bankBlock) { bGeos.length = keep[0]; solids.length = keep[1]; shopGeos.length = keep[2]; roofGeos.length = keep[3]; neonGeos.length = keep[4]; palms.length = keep[5]; }
}
// promenade + palms along the beach road
walkGeos.push(boxAt(PROM - SIZE + 1, .3, SIZE + 200, (SIZE + PROM) / 2, .15, SIZE / 2, '#f6e3d3'));
for (let z = -60; z < SIZE + 80; z += 13) if (Math.abs(z - 290) > 16 && Math.abs(z - 178) > 16 && Math.abs(z - 365) > 14 && Math.abs(z - GAR.z) > 14 && Math.abs(z - 470) > 12 && Math.abs(z - 215) > 9) palms.push([PROM + 1.4, z, 1.15]);   // gaps where the light-up cameras look out
for (let z = 6; z < SIZE; z += 26) { const pz = z + rnd() * 8, px = BEACH - 16 + rnd() * 10; if (Math.abs(pz - 335) > 34 && Math.abs(pz - 160) > 26 && Math.abs(pz - 280) > 18) palms.push([px, pz, 1.05]); }
const bMesh = addMerged(bGeos, bMat);
const shopTex = lit => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  if (lit) { x.fillStyle = '#000'; x.fillRect(0, 0, 64, 64); const g = x.createLinearGradient(0, 10, 0, 64); g.addColorStop(0, '#fff'); g.addColorStop(1, '#996'); x.fillStyle = g; x.fillRect(5, 12, 54, 52); }
  else { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#9fb3d6'); g.addColorStop(1, '#5d7099'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#ffffff40'; x.beginPath(); x.moveTo(10, 60); x.lineTo(30, 14); x.lineTo(38, 14); x.lineTo(18, 60); x.fill();
    x.fillStyle = '#3a3150'; x.fillRect(0, 0, 5, 64); x.fillRect(59, 0, 5, 64); x.fillRect(0, 0, 64, 12); x.fillRect(0, 0, 4, 4); }
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.colorSpace = lit ? THREE.NoColorSpace : THREE.SRGBColorSpace; return t; };
const shopMat = new THREE.MeshStandardMaterial({ vertexColors: true, map: shopTex(false), emissiveMap: shopTex(true), roughness: .25, metalness: .2, emissive: '#ffb45a', emissiveIntensity: .2 });
addMerged(shopGeos, shopMat, false); addMerged(roofGeos, flat(), true);
addMerged(walkGeos, worldDetail(flat(), 'walk', 'if (vWp.y > .2) { vec2 gq = fract(vWp.xz / 2.2); diffuseColor.rgb *= (1. - .1 * step(.93, max(gq.x, gq.y))) * (.96 + .06 * hh(floor(vWp.xz / 2.2))); }'), false).castShadow = false;
addMerged(curbGeos, flat(), false);
// street lamps on every corner: they glow at night
const lampPostGeo = mergeGeometries([(() => { const g = new THREE.CylinderGeometry(.1, .14, 5.2, 8); g.translate(0, 2.6, 0); return tint(g, '#3a3150'); })(), boxAt(.1, .1, 1.3, 0, 5.15, .6, '#3a3150'), boxAt(.42, .14, .42, 0, .1, 0, '#3a3150')].map(g => g.index ? g.toNonIndexed() : g));
const lampHeadGeo = boxAt(.5, .22, .7, 0, 5.05, 1.15, '#ffffff');
const lampHeadMat = new THREE.MeshBasicMaterial({ color: '#f2eee8', toneMapped: false });
const cornerPosts = new THREE.InstancedMesh(lampPostGeo, flat({ roughness: .5 }), lampSpots.length), cornerHeads = new THREE.InstancedMesh(lampHeadGeo, lampHeadMat, lampSpots.length);
lampSpots.forEach(([x, z, a], i) => { const m = new THREE.Matrix4().compose(new THREE.Vector3(x, .3, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a + Math.PI), new THREE.Vector3(1, 1, 1)); cornerPosts.setMatrixAt(i, m); cornerHeads.setMatrixAt(i, m); circles.push({ x, z, r: .35 }); });
cornerPosts.castShadow = true; scene.add(cornerPosts, cornerHeads);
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
  const x = PROM + 6 + rnd() * 18, z = rnd() * SIZE, c = pick(['#ff2fa8', '#2ad4c4', '#ffcf3f', '#ffffff']); if (Math.abs(z - 330) < 28 || Math.abs(z - 150) < 14 || Math.abs(z - GAR.z) < 16 || Math.abs(z - 470) < 12 || Math.abs(z - 215) < 10) continue;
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
const palmT = { value: 0 }, palmMat = flat();
palmMat.customProgramCacheKey = () => 'palm';
palmMat.onBeforeCompile = sh => { sh.uniforms.uT = palmT;   // fronds sway in the sea breeze
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat sw = max(position.y - 3., 0.) / 7.; vec2 ip = vec2(instanceMatrix[3][0], instanceMatrix[3][2]); transformed.x += sin(uT * 1.3 + ip.x * .07 + ip.y * .05) * sw * sw * .45; transformed.z += cos(uT * 1.05 + ip.y * .06) * sw * sw * .3;'); };
const palmMesh = new THREE.InstancedMesh(palmGeo(), palmMat, palms.length);
palmMesh.castShadow = true;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
palms.forEach((p, i) => {
  tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * 6.28); tmpS.setScalar(p[2]); tmpP.set(p[0], .3, p[1]);
  tmpM.compose(tmpP, tmpQ, tmpS); palmMesh.setMatrixAt(i, tmpM); circles.push({ x: p[0], z: p[1], r: .6 });
});
scene.add(palmMesh);

// ---------- vehicles & people ----------
function carGeo(col) { // a rounded little city car: body, glasshouse, roof, bumpers, wheels with rims
  const prof = (pts, depth, bevel, c) => { const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4 }); g.translate(0, 0, -depth / 2); g.rotateY(Math.PI / 2); return tint(g, c); };
  const p = [prof([[2.1, .38], [2.2, .74], [1.3, .92], [-1.9, .96], [-2.15, .82], [-2.18, .38]], 1.86, .12, col),
    prof([[1.05, .94], [.35, 1.52], [-1.25, 1.54], [-1.85, .96]], 1.62, .07, '#4c6795'),
    prof([[.33, 1.5], [-1.22, 1.52], [-1.24, 1.62], [.3, 1.6]], 1.5, .05, col),
    boxAt(2.06, .26, .22, 0, .5, -2.28, '#2a2638'), boxAt(2.06, .26, .22, 0, .5, 2.28, '#2a2638'), boxAt(2.02, .1, 3.6, 0, .36, 0, '#2a2638'),
    boxAt(2.12, .06, 3.2, 0, .98, -.1, '#ffffff')];
  for (const [x, z] of [[-1.02, 1.4], [1.02, 1.4], [-1.02, -1.4], [1.02, -1.4]]) { const w = new THREE.CylinderGeometry(.42, .42, .36, 14); w.rotateZ(Math.PI / 2); w.translate(x, .42, z); p.push(tint(w, '#151515')); const r = new THREE.CylinderGeometry(.22, .22, .38, 10); r.rotateZ(Math.PI / 2); r.translate(x, .42, z); p.push(tint(r, '#c9ced8')); }
  return mergeGeometries(p.map(g => g.index ? g.toNonIndexed() : g));
}
// head- and tail-lights glow by themselves, so the car is visible at night
const lightGeo = mergeGeometries([boxAt(.55, .26, .1, -.7, .85, 2.23, '#ff2a4a'), boxAt(.55, .26, .1, .7, .85, 2.23, '#ff2a4a'),
  boxAt(.5, .24, .1, -.7, .8, -2.23, '#fff6c8'), boxAt(.5, .24, .1, .7, .8, -2.23, '#fff6c8')]);
const lightMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false });
const carMat = flat({ roughness: .38, metalness: .12 });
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
for (const i of [1, 3, 5, 7, N]) for (const dir of [1, -1]) {
  const m = makeCar(pick(tCols)); const x = i * CELL + ROAD / 2 + dir * 3.3;
  traffic.push({ m, axis: 'z', line: i * CELL + ROAD / 2, fixed: x, t: rnd() * SIZE, dir, v: 9 + rnd() * 5 });
}
for (const j of [2, 4, 6, 8]) for (const dir of [1, -1]) {
  const m = makeCar(pick(tCols)); const z = j * CELL + ROAD / 2 - dir * 3.3;
  traffic.push({ m, axis: 'x', line: j * CELL + ROAD / 2, fixed: z, t: rnd() * SIZE, dir, v: 9 + rnd() * 5 });
}
// pedestrians strolling along the promenade and sidewalks
const peds = [];
for (let k = 0; k < 18; k++) {
  const m = new THREE.Mesh(personGeo(pick(['#ff8fab', '#8ad6c9', '#ffffff', '#ffcf3f', '#c9a7ff', '#1f6fe0']), pick(['#ffffff', '#2a2f45', '#ff2fa8'])), flat());
  scene.add(m);   // too small to need a shadow
  const onProm = k < 8;
  const fixed = onProm ? SIZE + 1.5 + rnd() * 3 : pick([1, 2, 3, 4, 5, 6, 7, 8, 9]) * CELL + (rnd() < .5 ? 1.4 : ROAD - 1.4) - 0;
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
function carNight(k) { const n = k === 'night' || k === 'dusk' ? 1 : 0; headBeam.material.opacity = .75 * n; underGlow.material.opacity = 1 * n; carLamp.intensity = k === 'night' || k === 'dusk' ? 40 : k === 'sunset' ? 12 : 0; }

// ---------- mission rides: the yellow supercar plus a boat, a red sports car, Rosa's motorbike, the lamp van, a beach buggy and a seaplane ----------
const ride = new THREE.Group(); ride.rotation.order = 'YXZ'; scene.add(ride);
scene.remove(car); ride.add(car); car.remove(headBeam); car.remove(underGlow); car.remove(carLamp); ride.add(headBeam); ride.add(underGlow); ride.add(carLamp);
function riderGeo(shirt, y, z) { // a seated rider, for the open vehicles
  const h = new THREE.SphereGeometry(.26, 10, 8); h.translate(0, y + 1.05, z);
  return [boxAt(.66, .78, .38, 0, y + .45, z, shirt), tint(h, '#c98a62'), boxAt(.52, .13, .52, 0, y + 1.3, z - .05, '#ffcf3f'), boxAt(.5, .28, .8, 0, y - .05, z - .35, '#2b3c6e')];
}
function wheel(x, y, z, r, w, col = '#151515') { const g = new THREE.CylinderGeometry(r, r, w, 14); g.rotateZ(Math.PI / 2); g.translate(x, y, z); return tint(g, col); }
const RIDE_GEO = {
  bike: () => [boxAt(.5, .46, 1.9, 0, .78, 0, '#ff2fa8'), boxAt(.62, .62, .8, 0, 1.08, -.72, '#ff2fa8'), boxAt(.52, .32, .08, 0, 1.5, -1.0, '#7f9fd8'),
    boxAt(.66, .1, .9, 0, .62, -.1, '#2a1f4a'), boxAt(.46, .16, .8, 0, 1.12, .32, '#2a1f4a'), boxAt(.44, .34, .55, 0, 1.12, .95, '#ff2fa8'), boxAt(.5, .06, .12, 0, 1.06, -.36, '#ffffff'),
    wheel(0, .38, -.86, .38, .24), wheel(0, .38, .88, .4, .28), boxAt(.6, .42, .48, 0, 1.5, 1.1, '#a0683e'),
    ...[[-.15, 1.05, '#ffcf3f'], [.15, 1.18, '#ff2fa8'], [0, 1.0, '#ffffff'], [.12, 1.25, '#c9a7ff']].map(([x, z, c]) => { const f = new THREE.SphereGeometry(.13, 6, 5); f.translate(x, 1.78, z); return tint(f, c); }),
    ...riderGeo('#2ad4c4', 1.0, .15)],
  plane: () => [boxAt(1.15, 1.15, 6.2, 0, 1.75, 0, '#ffffff'), boxAt(1.17, .3, 6.22, 0, 1.55, 0, '#2ad4c4'), boxAt(.95, .95, .7, 0, 1.75, -3.4, '#ff2fa8'),
    boxAt(.3, .3, .3, 0, 1.75, -3.85, '#3a2f55'), boxAt(2.6, .22, .06, 0, 1.75, -4.0, '#2a1f4a'), boxAt(1.0, .55, 1.3, 0, 2.5, -1.5, '#7f9fd8'),
    boxAt(10, .16, 1.7, 0, 2.4, -.9, '#ffffff'), boxAt(1.2, .18, 1.72, -4.4, 2.41, -.9, '#ff2fa8'), boxAt(1.2, .18, 1.72, 4.4, 2.41, -.9, '#ff2fa8'),
    boxAt(3.4, .12, 1.0, 0, 2.0, 2.8, '#2ad4c4'), boxAt(.12, 1.5, 1.1, 0, 2.75, 2.9, '#ff2fa8'),
    boxAt(.5, .45, 5.2, -1.35, .32, -.4, '#ffffff'), boxAt(.5, .45, 5.2, 1.35, .32, -.4, '#ffffff'),
    ...[[-1.35, -1.6], [1.35, -1.6], [-1.35, .7], [1.35, .7]].map(([x, z]) => boxAt(.1, 1.1, .1, x, 1.0, z, '#d8d4e6'))],
  van: () => [boxAt(2.3, 2.3, 5.2, 0, 1.55, .2, '#ffffff'), boxAt(2.32, .34, 5.22, 0, 1.2, .2, '#ff8a3d'), boxAt(2.1, .7, .1, 0, 2.05, -2.42, '#7f9fd8'),
    boxAt(.12, .12, 4, -.7, 2.82, .6, '#9a94ad'), boxAt(.12, .12, 4, .7, 2.82, .6, '#9a94ad'), ...[-1, -.2, .6, 1.4, 2.2].map(z => boxAt(1.5, .1, .12, 0, 2.86, z, '#9a94ad')),
    boxAt(.5, .6, .5, 0, 3.05, -1.6, '#3a2f55'), (() => { const c = new THREE.SphereGeometry(.32, 10, 8); c.translate(0, 3.5, -1.6); return tint(c, '#ffe08a'); })(),
    wheel(-1.1, .45, -1.6, .46, .4), wheel(1.1, .45, -1.6, .46, .4), wheel(-1.1, .45, 1.9, .46, .4), wheel(1.1, .45, 1.9, .46, .4)],
  buggy: () => [boxAt(1.8, .32, 3.3, 0, .82, 0, '#ffb36b'), boxAt(1.7, .5, .9, 0, 1.05, -1.25, '#ffb36b'), boxAt(.9, .5, .5, 0, 1.15, .9, '#2a1f4a'),
    ...[[-.8, -.3], [.8, -.3], [-.8, 1.1], [.8, 1.1]].map(([x, z]) => boxAt(.1, 1.5, .1, x, 1.7, z, '#2ad4c4')), boxAt(1.7, .1, .1, 0, 2.45, -.3, '#2ad4c4'), boxAt(1.7, .1, .1, 0, 2.45, 1.1, '#2ad4c4'),
    boxAt(.1, .1, 1.5, -.8, 2.45, .4, '#2ad4c4'), boxAt(.1, .1, 1.5, .8, 2.45, .4, '#2ad4c4'),
    wheel(-1.05, .6, -1.15, .6, .5), wheel(1.05, .6, -1.15, .6, .5), wheel(-1.05, .6, 1.2, .62, .55), wheel(1.05, .6, 1.2, .62, .55), ...riderGeo('#ff2fa8', 1.2, .35)],
  boat: () => { // the speedboat: deep-V hull, raked windscreen, twin outboards, chrome rails, racing stripes
    const plan = (w, len) => { const sh = new THREE.Shape(); sh.moveTo(0, len * .58); sh.bezierCurveTo(w * .22, len * .5, w * .5, len * .22, w * .5, -len * .05); sh.lineTo(w * .47, -len * .42); sh.lineTo(-w * .47, -len * .42); sh.lineTo(-w * .5, -len * .05); sh.bezierCurveTo(-w * .5, len * .22, -w * .22, len * .5, 0, len * .58); return sh; };
    const hull = (w, len, h, y, col, vee = 0) => { const g = new THREE.ExtrudeGeometry(plan(w, len), { depth: h, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
      if (vee) { const P = g.attributes.position; for (let k = 0; k < P.count; k++) if (P.getY(k) < y + .01) { P.setX(k, P.getX(k) * vee); P.setY(k, P.getY(k) - .25 * (1 - Math.min(1, Math.abs(P.getZ(k)) / len))); } g.computeVertexNormals(); }
      return tint(g, col); };
    const tilt = (w, h, d, x, y, z, a, col) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(a); g.translate(x, y, z); return tint(g, col); };
    const rail = (x0, z0, x1, z1, y) => { const L = Math.hypot(x1 - x0, z1 - z0), g = new THREE.CylinderGeometry(.045, .045, L, 6); g.rotateX(Math.PI / 2); g.rotateY(Math.atan2(x1 - x0, z1 - z0)); g.translate((x0 + x1) / 2, y, (z0 + z1) / 2); return tint(g, '#e8ecf4'); };
    const W = 2.7, LEN = 7.6;
    return [hull(W, LEN, .85, -.25, '#ffffff', .3), hull(W * 1.01, LEN * 1.01, .14, .08, '#1d2a5c'), hull(W * 1.015, LEN * 1.012, .2, .3, '#ff2fa8'), hull(W * 1.016, LEN * 1.013, .07, .52, '#2ad4c4'),
      hull(W * .94, LEN * .95, .12, .62, '#ffffff'), boxAt(W * .78, .1, 3.2, 0, .72, .95, '#c98f5a'),
      ...[-1.1, -.55, 0, .55, 1.1, 1.65, 2.2].map(z => boxAt(W * .78, .02, .03, 0, .78, z, '#8a5a34')),
      boxAt(W * .84, .5, .9, 0, .95, -.95, '#f4f2fa'), tilt(W * .8, .06, 1.0, 0, 1.45, -1.25, -.75, '#7fd0ff'), tilt(W * .82, .08, .08, 0, 1.78, -.92, 0, '#e8ecf4'),
      boxAt(.62, .55, .6, -.48, 1.0, .25, '#ff2fa8'), boxAt(.62, .7, .14, -.48, 1.3, .55, '#ff2fa8'), boxAt(.62, .55, .6, .48, 1.0, .25, '#2a1f4a'), boxAt(.62, .7, .14, .48, 1.3, .55, '#2a1f4a'),
      boxAt(.5, .32, .18, -.48, 1.28, -.6, '#14121c'), (() => { const g = new THREE.TorusGeometry(.2, .04, 6, 14); g.rotateX(-.9); g.translate(-.48, 1.5, -.48); return tint(g, '#14121c'); })(),
      ...[-.62, .62].flatMap(x => [boxAt(.5, .95, .6, x, .8, 3.15, '#1a1a2a'), boxAt(.52, .14, .62, x, 1.12, 3.15, '#ff2fa8'), boxAt(.22, .9, .22, x, .12, 3.3, '#2a2a3a'), boxAt(.4, .14, .5, x, -.35, 3.35, '#2a2a3a')]),
      rail(-W * .4, -2.2, -W * .44, 1.6, 1.0), rail(W * .4, -2.2, W * .44, 1.6, 1.0), rail(-W * .4, -2.2, 0, -3.9, 1.0), rail(W * .4, -2.2, 0, -3.9, 1.0),
      boxAt(.12, .12, .12, -W * .5, .72, -1.6, '#ff3b4e'), boxAt(.12, .12, .12, W * .5, .72, -1.6, '#3bff8a'), boxAt(.08, .9, .08, 0, 1.25, 2.5, '#e8ecf4'), boxAt(.5, .3, .03, .25, 1.6, 2.5, '#ff2fa8'),
      ...riderGeo('#2ad4c4', .82, .2).map(g => g.translate(-.48, 0, 0))];
  }
};
const RIDES = { car };
for (const k of Object.keys(RIDE_GEO)) { const m = new THREE.Mesh(mergeGeometries(RIDE_GEO[k]().map(ni)), flat(k === 'boat' || k === 'plane' ? { roughness: .32, metalness: .12, flatShading: false } : { roughness: .55 })); m.castShadow = true; m.visible = false;
  if (k !== 'boat' && k !== 'plane') { const l = new THREE.Mesh(lightGeo, lightMat); l.scale.set(k === 'bike' ? .3 : 1, 1, k === 'van' ? 1.2 : k === 'bike' ? .4 : .75); m.add(l); }
  ride.add(m); RIDES[k] = m; }
// Mia's red sports car: the same shape as yours, in red
{ const m = new THREE.Mesh(sportsGeo('#ff3b4e'), carMat); m.add(new THREE.Mesh(sportsLights, lightMat)); m.castShadow = true; m.visible = false; ride.add(m); RIDES.sports = m; }
// how each one drives
const VEH = {
  car: { name: 'your supercar', max: 21, acc: 8.5, r0: 6, r1: 9, r: 1.9 },
  sports: { name: 'Mia\'s red sports car', max: 28, acc: 12.5, r0: 6, r1: 10.5, r: 1.9 },
  bike: { name: 'Rosa\'s fast motorbike', max: 26, acc: 13, r0: 5, r1: 8.5, r: 1.2 },
  plane: { name: 'Captain Jo\'s seaplane', max: 32, acc: 7, r0: 16, r1: 26, r: 3, air: true },
  van: { name: 'the lamp van', max: 16, acc: 6.5, r0: 7.5, r1: 10, r: 2.1 },
  buggy: { name: 'Kai\'s beach buggy', max: 18, acc: 9, r0: 6, r1: 9, r: 1.6, sand: true },
  boat: { name: 'the speedboat', max: 24, acc: 10, r0: 9, r1: 16, r: 2.6, water: true }
};
// ---------- bonus rides: won with lost stars, kept in your Garage on the seafront ----------
const lampsAt = (zf, yf, zb, yb, xs = .62, w = .42) => mergeGeometries([boxAt(w, .2, .1, -xs, yf, zf, '#fff6c8'), boxAt(w, .2, .1, xs, yf, zf, '#fff6c8'), boxAt(w, .2, .1, -xs, yb, zb, '#ff2a4a'), boxAt(w, .2, .1, xs, yb, zb, '#ff2a4a')].map(ni));
const tiltBox = (w, h, d, x, y, z, a, col) => { const g = new THREE.BoxGeometry(w, h, d); g.rotateX(a); g.translate(x, y, z); return tint(g, col); };
const whitewalls = (pts, r, y = r) => pts.flatMap(([x, z]) => [wheel(x, y, z, r, .34), wheel(x * 1.01, y, z, r * .66, .36, '#ffffff'), wheel(x * 1.02, y, z, r * .3, .38, '#e8ecf4')]);
function convGeo() {   // a 1950s-style open-top cruiser in mint, with tail fins and chrome
  const c = '#7fe0c4', cr = '#e8ecf4', cream = '#f4ead6';
  return mergeGeometries([profile([[2.45, .32], [2.52, .62], [2.2, .8], [.9, .86], [-1.7, .86], [-2.45, .98], [-2.6, .78], [-2.6, .32]], 1.96, .14, c),
    boxAt(1.7, .12, 2.5, 0, .92, .35, cream), boxAt(1.6, .55, .3, 0, 1.2, .1, cream), boxAt(1.6, .55, .3, 0, 1.2, 1.5, cream),
    tiltBox(1.8, .5, .05, 0, 1.15, -.78, -.5, '#bfe6ff'), boxAt(1.85, .05, .05, 0, 1.38, -.9, cr),
    boxAt(2.12, .2, .2, 0, .45, -2.62, cr), boxAt(2.12, .2, .2, 0, .45, 2.66, cr), boxAt(2.26, .05, 4.7, 0, .7, 0, cr),
    boxAt(.12, .32, 1.0, -.92, 1.08, 2.1, c), boxAt(.12, .32, 1.0, .92, 1.08, 2.1, c),
    ...riderGeo('#ff2fa8', .95, .55), ...whitewalls([[-1.02, 1.55], [1.02, 1.55], [-1.02, -1.6], [1.02, -1.6]], .46)].map(ni));
}
function woodyGeo() {   // a surf wagon with wooden sides and two boards on the roof
  const c = '#fff1d6', wd = '#b0703f', cr = '#e8ecf4';
  const board = (x, col) => { const g = new THREE.SphereGeometry(1, 14, 6); g.scale(.3, .07, 1.5); g.translate(x, 1.98, -.55); return tint(g, col); };
  return mergeGeometries([profile([[2.4, .35], [2.46, .82], [1.3, .98], [-2.4, .98], [-2.5, .35]], 1.94, .12, c),
    profile([[1.15, .98], [.55, 1.7], [-2.3, 1.72], [-2.4, .98]], 1.84, .08, wd),
    boxAt(2.04, .36, 2.5, 0, 1.38, -.55, '#5f7fbf'), boxAt(2.04, .36, .7, 0, 1.38, 1.65, '#5f7fbf'), tiltBox(1.72, .06, .95, 0, 1.37, -.88, .86, '#7fa4d8'),
    boxAt(2.06, .1, 4.4, 0, .98, 0, '#8a5530'), boxAt(1.6, .07, 2.6, 0, 1.84, -.55, '#3a3150'),
    board(-.42, '#ff2fa8'), board(.42, '#ffcf3f'),
    boxAt(2.1, .2, .2, 0, .45, -2.6, cr), boxAt(2.1, .2, .2, 0, .45, 2.64, cr),
    ...whitewalls([[-1.02, 1.55], [1.02, 1.55], [-1.02, -1.55], [1.02, -1.55]], .46)].map(ni));
}
function iceGeo() {   // the ice-cream truck: a pink cab, a sweet-shop box and a giant cone on the roof
  const cone = new THREE.ConeGeometry(.45, 1.2, 12); cone.rotateX(Math.PI); cone.translate(0, 3.35, .7);
  const scoop = new THREE.SphereGeometry(.55, 14, 10); scoop.translate(0, 4.1, .7); const cherry = new THREE.SphereGeometry(.14, 8, 6); cherry.translate(0, 4.7, .7);
  return mergeGeometries([boxAt(2.1, .3, 5.0, 0, .55, 0, '#2a2638'), boxAt(2.1, 1.35, 1.5, 0, 1.2, -1.85, '#ff9fc8'), boxAt(1.9, .55, .06, 0, 1.55, -2.61, '#7fa4d8'), boxAt(2.12, .5, .9, 0, 1.55, -1.85, '#7fa4d8'),
    boxAt(2.3, 2.3, 3.3, 0, 1.75, .8, '#fff3f8'), boxAt(2.32, .32, 3.32, 0, 1.0, .8, '#ff8fc0'), boxAt(2.32, .14, 3.32, 0, 2.8, .8, '#8ad6c9'),
    boxAt(2.34, .8, 1.7, 0, 1.95, .55, '#3a2a4a'), boxAt(2.34, .1, 1.7, 0, 1.52, .55, '#ffcf3f'), boxAt(3.1, .08, 1.9, 0, 2.5, .55, '#ff2fa8'),
    ...[-.3, .3].map(z => boxAt(3.12, .09, .3, 0, 2.52, .55 + z * 2, '#ffffff')),
    tint(cone, '#e0a85a'), tint(scoop, '#ffb3d9'), tint(cherry, '#ff3b4e'),
    boxAt(2.2, .22, .2, 0, .5, -2.62, '#e8ecf4'), boxAt(2.2, .22, .2, 0, .5, 2.48, '#e8ecf4'),
    wheel(-1.06, .48, -1.75, .48, .4), wheel(1.06, .48, -1.75, .48, .4), wheel(-1.06, .48, 1.6, .48, .4), wheel(1.06, .48, 1.6, .48, .4)].map(ni));
}
function busGeo() {   // the Sunset Party Bus: only for savers
  const p = [boxAt(2.4, 2.5, 7.2, 0, 1.85, 0, '#fff3e0'), boxAt(2.42, .5, 7.22, 0, .85, 0, '#ff8fc0'), boxAt(2.46, .85, 5.4, 0, 2.45, .5, '#5f7fbf'), boxAt(2.2, 1.0, .08, 0, 2.3, -3.62, '#7fa4d8'),
    boxAt(2.25, .16, 6.9, 0, 3.17, 0, '#ff2fa8'), boxAt(2.4, .3, .2, 0, .55, -3.66, '#e8ecf4'), boxAt(2.4, .3, .2, 0, .55, 3.66, '#e8ecf4')];
  ['#ff3b4e', '#ff9f3f', '#ffcf3f', '#3bd17a', '#2ad4c4', '#7a6bff'].forEach((c, i) => p.push(boxAt(2.44, .11, 7.24, 0, 1.2 + i * .11, 0, c)));
  [-2.6, -1.3, 0, 1.3, 2.6].forEach((z, i) => p.push(boxAt(.35, .25, .35, 0, 3.37, z, ['#ff3b4e', '#ffcf3f', '#3bd17a', '#2ad4c4', '#c94cff'][i])));
  for (const [x, z] of [[-1.16, -2.4], [1.16, -2.4], [-1.16, 2.4], [1.16, 2.4]]) p.push(wheel(x, .52, z, .52, .42), wheel(x * 1.01, .52, z, .24, .44, '#e8ecf4'));
  return mergeGeometries(p.map(ni));
}
const goldMat = flat({ roughness: .3, metalness: .35, emissive: '#3a2400', emissiveIntensity: .25 });
const HOME = { id: 'super', name: 'Yellow Supercar', blurb: 'Your own car. Quick and easy to drive.', col: '#ffcf3f', need: 0, geo: car.geometry, lights: sportsLights, mat: carMat, stats: { ...VEH.car } };
const BONUS = [HOME,
  { id: 'conv', name: 'Mint Convertible', blurb: 'Open top, sea breeze and whitewall tyres. Turns the sharpest.', col: '#7fe0c4', need: 10, geo: convGeo(), lights: lampsAt(-2.62, .62, 2.62, .78), mat: carMat, stats: { max: 22, acc: 9.5, r0: 5.2, r1: 8, r: 1.9 } },
  { id: 'woody', name: 'Surf Wagon', blurb: 'Wooden sides and two surfboards on the roof. Steady and smooth.', col: '#b0703f', need: 20, geo: woodyGeo(), lights: lampsAt(-2.6, .66, 2.6, .78), mat: carMat, stats: { max: 21, acc: 9, r0: 6, r1: 9, r: 2.0 } },
  { id: 'ice', name: 'Ice-Cream Truck', blurb: 'A giant cone on the roof. Slow, tall and the happiest ride in town.', col: '#ff9fc8', need: 30, geo: iceGeo(), lights: lampsAt(-2.62, .75, 2.5, .8, .7), mat: carMat, stats: { max: 17, acc: 7.5, r0: 7, r1: 10, r: 2.1 } },
  { id: 'gold', name: 'Golden Supercar', blurb: 'The top prize: your supercar in shining gold, and faster.', col: '#ffd76a', need: 40, geo: sportsGeo('#ffd23a'), lights: sportsLights, mat: goldMat, stats: { max: 25, acc: 11.5, r0: 6, r1: 10, r: 1.9 } },
  { id: 'bus', name: 'Sunset Party Bus', blurb: 'Rainbow stripes and roof lights. Only for savers: save 7 days in a row.', col: '#ff8fc0', need: 0, streak: 7, geo: busGeo(), lights: lampsAt(-3.66, .95, 3.66, .95, .85), mat: carMat, stats: { max: 18, acc: 7.5, r0: 7.5, r1: 10.5, r: 2.2 } }];
let homeRide = HOME;
const WON = new Set(JSON.parse(localStorage.getItem('sg-sunset-won') || 'null') || BONUS.filter(b => b.need && b.need <= +(localStorage.getItem('sg-sunset-stars') || 0)).map(b => b.id)); WON.add('super');   // won rides stay won
const saveWon = () => localStorage.setItem('sg-sunset-won', JSON.stringify([...WON]));
function nextBonus() { return BONUS.find(b => b.need && !WON.has(b.id)); }
function useRide(id) {
  const b = BONUS.find(o => o.id === id) || HOME; homeRide = b;
  for (const m of [car, parked]) { m.geometry = b.geo; m.material = b.mat; m.children[0].geometry = b.lights; }
  VEH.car = { name: b === HOME ? 'your supercar' : 'your ' + b.name, ...b.stats }; localStorage.setItem('sg-sunset-ride', b.id);
}
// a wake behind the boat
const foamTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  for (let i = 0; i < 1400; i++) { const y = Math.pow(Math.random(), 1.6) * 256, a = Math.pow(1 - y / 256, 1.5) * (.15 + Math.random() * .45); x.fillStyle = `rgba(255,255,255,${a})`; x.beginPath(); x.ellipse(Math.random() * 64, y, 1 + Math.random() * 3, .6 + Math.random() * 1.4, 0, 0, 7); x.fill(); }
  const g = x.createLinearGradient(0, 0, 64, 0); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.25, 'rgba(0,0,0,0)'); g.addColorStop(.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 0, 64, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapT = THREE.RepeatWrapping; return t; })();
const wakeMat = new THREE.MeshBasicMaterial({ map: foamTex, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
const wake = new THREE.Group(); ride.add(wake);
for (const [a, x, w] of [[.42, -1.0, 1.6], [-.42, 1.0, 1.6], [0, 0, 2.0]]) { const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2); g.translate(0, 0, .5); const m = new THREE.Mesh(g, wakeMat); m.position.set(x, .05, 3.0); m.rotation.y = a; m.scale.set(w, 1, 18); wake.add(m); }
// bow spray: a small pool of white droplets
const SPN = 70, spray = { p: new Float32Array(SPN * 3), v: new Float32Array(SPN * 3), life: new Float32Array(SPN), i: 0 };
const sprayGeo = new THREE.BufferGeometry(); sprayGeo.setAttribute('position', new THREE.BufferAttribute(spray.p, 3));
const sprayPts = new THREE.Points(sprayGeo, new THREE.PointsMaterial({ color: '#f2fbff', size: .26, transparent: true, opacity: .9, depthWrite: false, map: (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const g = x.createRadialGradient(16, 16, 1, 16, 16, 15); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })() })); sprayPts.frustumCulled = false; scene.add(sprayPts);
for (let k = 0; k < SPN; k++) spray.p[k * 3 + 1] = -99;
function sprayStep(dt, on, sp) {
  if (on) for (let n = 0; n < (sp > 14 ? 3 : 1); n++) { const k = spray.i = (spray.i + 1) % SPN, side = n % 2 ? 1 : -1, ch = Math.cos(S.h), sh = Math.sin(S.h);
    const lx = side * 1.2, lz = -1.6; spray.p[k * 3] = S.x + lx * ch + lz * sh; spray.p[k * 3 + 1] = .3; spray.p[k * 3 + 2] = S.z - lx * sh + lz * ch;
    const out = 2 + Math.random() * 2.5; spray.v[k * 3] = side * out * ch - sh * sp * .3; spray.v[k * 3 + 1] = 2.5 + Math.random() * 2.5; spray.v[k * 3 + 2] = -side * out * sh - ch * sp * .3; spray.life[k] = .55; }
  for (let k = 0; k < SPN; k++) { if (spray.life[k] <= 0) { spray.p[k * 3 + 1] = -99; continue; } spray.life[k] -= dt; spray.v[k * 3 + 1] -= 14 * dt; for (let a = 0; a < 3; a++) spray.p[k * 3 + a] += spray.v[k * 3 + a] * dt; }
  sprayGeo.attributes.position.needsUpdate = true;
}
// the seaplane's shadow on the ground when it flies
const planeShadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, 'rgba(20,10,40,.55)'); g.addColorStop(1, 'rgba(20,10,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false }));
planeShadow.visible = false; scene.add(planeShadow);
// the yellow car waits, parked, while you ride something else
const parked = new THREE.Mesh(car.geometry, carMat); parked.add(new THREE.Mesh(sportsLights, lightMat)); parked.castShadow = true; parked.visible = false; scene.add(parked);
{ const id = localStorage.getItem('sg-sunset-ride'), b = BONUS.find(o => o.id === id); if (b && b !== HOME && WON.has(b.id)) useRide(id); }
// the Garage: open to the promenade, a turntable inside shows your newest bonus ride
const garage = new THREE.Group(); scene.add(garage);
{ const x0 = PROM + 1.5, x1 = PROM + 15.5, z0 = GAR.z - 9, z1 = GAR.z + 9, cx = (x0 + x1) / 2, W = '#fff6ec';
  const g = [boxAt(x1 - x0, .2, z1 - z0, cx, .1, GAR.z, '#3a3150'), boxAt(.5, 5.4, z1 - z0, x1, 2.7, GAR.z, W), boxAt(x1 - x0, 5.4, .5, cx, 2.7, z0, W), boxAt(x1 - x0, 5.4, .5, cx, 2.7, z1, W),
    boxAt(x1 - x0 + .6, .5, z1 - z0 + .6, cx, 5.6, GAR.z, '#2ad4c4'), boxAt(.6, 1.2, z1 - z0, x0, 4.8, GAR.z, W), boxAt(x1 - x0 + .1, .5, .55, cx, 1.2, z0, '#ff2fa8'), boxAt(x1 - x0 + .1, .5, .55, cx, 1.2, z1, '#ff2fa8'),
    boxAt(.62, .35, z1 - z0 + .1, x0, 4.35, GAR.z, '#ff2fa8'), boxAt(6, .06, 14, SIZE + 3.5, .33, GAR.z, '#ff8fc0'),
    ...[-4.5, -1.5, 1.5, 4.5].map(z => boxAt(6, .07, .5, SIZE + 3.5, .34, GAR.z + z, '#ffffff'))];
  const tt = new THREE.CylinderGeometry(4, 4, .25, 28); tt.translate(cx + .5, .3, GAR.z); g.push(tint(tt, '#c9a7ff'));
  const m = new THREE.Mesh(mergeGeometries(g.map(ni)), flat()); m.castShadow = m.receiveShadow = true; garage.add(m);
  solids.push({ x0, x1: x1 + .3, z0: z0 - .3, z1: z1 + .3 });
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#2a1240'; x.fillRect(0, 0, 512, 128); x.font = '700 84px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = '#ff2fa8'; x.shadowBlur = 18; x.fillStyle = '#ffe9a0'; x.fillText('★ GARAGE ★', 256, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(12, 3), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); sign.position.set(x0 - .35, 7.4, GAR.z); sign.rotation.y = -Math.PI / 2; garage.add(sign);
}
const garShow = new THREE.Mesh(HOME.geo, carMat); garShow.add(new THREE.Mesh(HOME.lights, lightMat)); garShow.position.set(PROM + 9, .42, GAR.z); garShow.castShadow = true; scene.add(garShow);
const mysteryMat = new THREE.MeshStandardMaterial({ color: '#2a1f4a', roughness: .6 });
{ const won = [...BONUS].reverse().find(b => b.id !== 'super' && WON.has(b.id)), next = nextBonus();   // newest prize on show, or the next one under wraps
  const b = won || next; if (b) { garShow.geometry = b.geo; garShow.material = won ? b.mat : mysteryMat; garShow.children[0].geometry = b.lights; garShow.children[0].visible = !!won; } }
// ---------- the savings side of town: the Savings Bank, billboards, the piggy bank and the treat stand ----------
const BANK = { x: ROAD + (N - 1) * CELL + BLOCK / 2, z: ROAD + 7 * CELL + BLOCK / 2 }, DBOX = { x: BANK.x + 19.6, z: BANK.z };
const TREAT = { x: PROM + 5.5, z: 215 }, GOALB = { x: PROM + 7, z: 470 };
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const redraw = (...a) => { draw(c.getContext('2d'), w, h, ...a); t.needsUpdate = true; }; redraw(); return { t, redraw }; }
const signMat = t => new THREE.MeshStandardMaterial({ map: t, emissiveMap: t, emissive: '#ffffff', emissiveIntensity: .28, roughness: .8 });
function billboard(x, z, ry, w, h, tex, postH = 4.5) {   // the face looks along (sin ry, cos ry)
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const fr = new THREE.Mesh(mergeGeometries([boxAt(.4, postH + h / 2, .4, -w * .3, (postH + h / 2) / 2, -.35, '#3a3150'), boxAt(.4, postH + h / 2, .4, w * .3, (postH + h / 2) / 2, -.35, '#3a3150'), boxAt(w + .6, h + .6, .3, 0, postH + h / 2, -.17, '#2a1f4a')].map(ni)), flat());
  fr.castShadow = true; g.add(fr);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), signMat(tex)); face.position.set(0, postH + h / 2, .01); g.add(face);
  for (const lx of [-w * .3, w * .3]) circles.push({ x: x + lx * Math.cos(ry), z: z - lx * Math.sin(ry), r: .45 });
  return g;
}
const roundBox = (x, X, Y, w, h, r) => { x.beginPath(); x.roundRect(X, Y, w, h, r); };
// the Savings Bank: white stone, columns, steps down to the seafront road, and the deposit box at the kerb
{ const x0 = BANK.x - 17, x1 = BANK.x + 12, z0 = BANK.z - 15, z1 = BANK.z + 15, H = 12, st = '#f4efe6', tr = '#e6d9c2', cx = (x0 + x1) / 2;
  const g = [boxAt(x1 - x0, H, z1 - z0, cx, H / 2 + .3, BANK.z, st), boxAt(x1 - x0 + 1, .8, z1 - z0 + 1, cx, H + .7, BANK.z, tr), boxAt(x1 - x0 + .5, .6, z1 - z0 + .5, cx, .6, BANK.z, tr),
    boxAt(5.6, .9, 22, x1 + 2.8, 10.4, BANK.z, tr), boxAt(.1, 5.2, 3.6, x1 + .05, 2.9, BANK.z, '#3a2a4a'), boxAt(.12, .5, 4.2, x1 + .06, 5.7, BANK.z, '#d9b44a')];
  for (let k = 0; k < 3; k++) g.push(boxAt(5.6 - k * 1.6, .32, 20 - k * 1.4, x1 + 2.8 - k * .8, .46 + k * .32, BANK.z, '#efe6d8'));
  for (const z of [-9, -5.4, -1.8, 1.8, 5.4, 9]) { const c = new THREE.CylinderGeometry(.55, .62, 8.6, 12); c.translate(x1 + 4.6, 5.9, BANK.z + z); g.push(tint(c, '#fbf8f2')); g.push(boxAt(1.5, .35, 1.5, x1 + 4.6, 1.6, BANK.z + z, tr), boxAt(1.5, .35, 1.5, x1 + 4.6, 10.1, BANK.z + z, tr)); }
  for (const z of [-11, -7, 7, 11]) for (const y of [3.4, 8]) g.push(boxAt(.1, 2.6, 2, x1 + .05, y, BANK.z + z, '#5d7099'));
  const ped = new THREE.Shape(); ped.moveTo(-11.4, 0); ped.lineTo(11.4, 0); ped.lineTo(0, 3.2); ped.closePath();
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 5.6, bevelEnabled: false }); pg.rotateY(Math.PI / 2); pg.translate(x1, 10.85, BANK.z); g.push(tint(pg, st));
  const m = new THREE.Mesh(mergeGeometries(g.map(ni)), flat()); m.castShadow = m.receiveShadow = true; scene.add(m);
  solids.push({ x0, x1: x1 + 5.6, z0, z1 });
  const name = canvasTex(1024, 128, (x, w, h) => { x.fillStyle = '#e6d9c2'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a3d1a'; x.font = '700 66px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SUNSET BAY SAVINGS BANK', w / 2, h / 2 + 4); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(19, 2.3), new THREE.MeshStandardMaterial({ map: name.t, roughness: .8 })); nm.position.set(x1 + 5.62, 10.4, BANK.z); nm.rotation.y = Math.PI / 2; scene.add(nm);
  // the deposit box: navy steel, a gold slot that glows
  const db = [boxAt(1.7, 2.1, 1.9, DBOX.x, 1.35, DBOX.z, '#1f3f8a'), boxAt(1.9, .25, 2.1, DBOX.x, 2.5, DBOX.z, '#173170'), boxAt(1.5, .3, 1.7, DBOX.x, .45, DBOX.z, '#173170'),
    boxAt(.06, .9, 1.4, DBOX.x + .86, 1.2, DBOX.z, '#d9b44a')];
  const dome = new THREE.CylinderGeometry(.95, .95, 1.9, 16, 1, false, 0, Math.PI); dome.rotateX(Math.PI / 2); dome.rotateY(Math.PI / 2); dome.translate(DBOX.x, 2.6, DBOX.z); db.push(tint(dome, '#1f3f8a'));
  scene.add(new THREE.Mesh(mergeGeometries(db.map(ni)), flat({ roughness: .35, metalness: .3 })));
  const slot = new THREE.Mesh(new THREE.BoxGeometry(.08, .16, 1.1), new THREE.MeshBasicMaterial({ color: '#ffcf3f', toneMapped: false })); slot.position.set(DBOX.x + .88, 2.0, DBOX.z); scene.add(slot);
  const lab = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#d9b44a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1f2a5c'; x.font = '700 50px Anton, Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DEPOSIT', w / 2, h / 2 + 3); });
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .68), new THREE.MeshStandardMaterial({ map: lab.t })); lb.position.set(DBOX.x + .9, 1.2, DBOX.z); lb.rotation.y = Math.PI / 2; scene.add(lb);
  circles.push({ x: DBOX.x, z: DBOX.z, r: 1.1 });
}
// the saving streak sign on the bank roof
const streakTex = canvasTex(1024, 320, (x, w, h, n = 0, best = 0) => {
  x.fillStyle = '#1c1233'; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = '#b9a9e6'; x.font = '700 50px DMS, sans-serif'; x.fillText('SAVING STREAK', w / 2, 52);
  x.shadowColor = '#ff8a00'; x.shadowBlur = 24; x.fillStyle = '#ffcf3f'; x.font = '400 120px Anton, Impact, sans-serif'; x.fillText(n === 1 ? '1 DAY' : `${n} DAYS`, w / 2, 150); x.shadowBlur = 0;
  for (let i = 0; i < 7; i++) { x.fillStyle = i < Math.min(7, n) ? '#ffcf3f' : '#3a2f55'; x.beginPath(); x.arc(w / 2 + (i - 3) * 96, 262, 30, 0, 7); x.fill(); }
});
billboard(BANK.x + 6, BANK.z, Math.PI / 2, 15, 4.7, streakTex.t, 13.1);
// the goal billboard on the sand: it fills up as you save
const goalTex = canvasTex(1024, 448, (x, w, h, o) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff7eb6'); g.addColorStop(1, '#7a4cc8'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff3c4'; x.font = '700 46px DMS, sans-serif'; x.fillText('SAVING FOR', w / 2, 54);
  const name = (o && o.name ? o.name : 'YOUR DREAM').toUpperCase(); let fs = 150; x.font = `400 ${fs}px Anton, Impact, sans-serif`; while (x.measureText(name).width > w - 80 && fs > 50) { fs -= 8; x.font = `400 ${fs}px Anton, Impact, sans-serif`; }
  x.shadowColor = '#2a1240'; x.shadowBlur = 16; x.fillStyle = '#ffffff'; x.fillText(name, w / 2, 170); x.shadowBlur = 0;
  const p = o && o.goal ? Math.min(1, o.saved / o.goal) : 0;
  x.fillStyle = '#2a1240'; roundBox(x, 60, 268, w - 120, 64, 32); x.fill(); if (p > 0) { x.fillStyle = '#ffcf3f'; roundBox(x, 66, 274, Math.max(52, (w - 132) * p), 52, 26); x.fill(); }
  for (const m of [.25, .5, .75]) { x.fillStyle = p >= m ? '#fff' : '#ffffff55'; x.fillRect(66 + (w - 132) * m - 2, 262, 4, 76); }
  x.fillStyle = '#fff'; x.font = '700 44px DMS, sans-serif'; x.fillText(o && o.goal ? `${o.money(o.saved)} of ${o.money(o.goal)}  ·  ${Math.floor(p * 100)}%` : 'Your savings fill this sign', w / 2, 390);
});
billboard(GOALB.x, GOALB.z, -Math.PI / 2, 17, 7.4, goalTex.t, 4.2);
// SurpriseGames billboards around the edge of town: the shop's other games
const ADS = [['CHORE QUEST', 'Chores become quests.', '#2ad4c4'], ['READING EXPEDITION', 'Every book is an expedition.', '#7a6bff'], ['TREASURE MAP', 'Save your way to the X.', '#ff9f3f'],
  ['THE SAVINGS FISHBOWL', 'A surprise note for every day.', '#3bb4ff'], ['COUNTDOWN SAVINGS', 'Count down to your goal.', '#ff3b8a'], ['DECK OF DAYS', 'Draw a card, save the day.', '#3bd17a'],
  ['WEATHER FORECAST SAVER', "Today's forecast: savings.", '#ffb000'], ['ARE WE NEARLY THERE?', 'Save up for the big trip.', '#ff5f5f'], ['THE SAVINGS SLOT MACHINE', "Spin for today's saving.", '#c94cff'], ['SAVINGS ROULETTE', 'Spin the wheel, save the amount.', '#ff7a2f']];
const adDraw = (x, w, h, k = 0) => { const [t, s, c] = ADS[k % ADS.length];
  x.fillStyle = '#1c1233'; x.fillRect(0, 0, w, h); x.fillStyle = c; x.fillRect(0, 0, w, 18); x.fillRect(0, h - 18, w, 18);
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#b9a9e6'; x.font = '700 34px DMS, sans-serif'; x.fillText('MORE GAMES FROM SURPRISEGAMES', w / 2, 62);
  let fs = 110; x.font = `400 ${fs}px Anton, Impact, sans-serif`; while (x.measureText(t).width > w - 70 && fs > 50) { fs -= 6; x.font = `400 ${fs}px Anton, Impact, sans-serif`; }
  x.fillStyle = c; x.fillText(t, w / 2, 165); x.fillStyle = '#fff'; x.font = '700 46px DMS, sans-serif'; x.fillText(s, w / 2, 262); x.fillStyle = '#ffcf3f'; x.font = '700 32px DMS, sans-serif'; x.fillText('Find them in the SurpriseGames shop on Etsy', w / 2, 345); };
const adBoards = [[-16, 120, Math.PI / 2], [-16, 430, Math.PI / 2], [170, -16, 0], [450, -16, 0], [140, SIZE + 16, Math.PI], [430, SIZE + 16, Math.PI]].map(([x, z, ry], i) => { const tx = canvasTex(1024, 400, (c, w, h, k = i) => adDraw(c, w, h, k)); billboard(x, z, ry, 15, 5.9, tx.t, 4); return tx; });
let adT = 0, adK = 0;
// a glass piggy bank in your Garage: it fills with coins as you save
const PIG = { x: PROM + 12.4, z: GAR.z + 5.6 }, PIGN = 80;
const piggy = new THREE.Group(); piggy.position.set(PIG.x, 0, PIG.z); piggy.rotation.y = .5; scene.add(piggy);
{ const pink = '#ff8fc0', solid = [];
  for (const [x, z] of [[-.8, -.6], [.8, -.6], [-.8, .6], [.8, .6]]) { const l = new THREE.CylinderGeometry(.3, .34, .8, 10); l.translate(x, .4, z); solid.push(tint(l, pink)); }
  const sn = new THREE.CylinderGeometry(.5, .5, .4, 16); sn.rotateZ(Math.PI / 2); sn.translate(-1.95, 2, 0); solid.push(tint(sn, '#ff6fa8'));
  for (const z of [-.5, .5]) { const e = new THREE.ConeGeometry(.32, .6, 8); e.translate(-1.1, 3.25, z); solid.push(tint(e, pink)); }
  solid.push(boxAt(.08, .1, .12, -2.16, 2.05, -.15, '#5a2040'), boxAt(.08, .1, .12, -2.16, 2.05, .15, '#5a2040'), boxAt(.6, .06, .14, 0, 3.24, 0, '#5a2040'));
  piggy.add(new THREE.Mesh(mergeGeometries(solid.map(ni)), flat()));
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16).scale(1.85, 1.3, 1.45).translate(0, 2, 0), new THREE.MeshStandardMaterial({ color: '#ffb6d6', transparent: true, opacity: .42, roughness: .1, metalness: .1, depthWrite: false }));
  body.renderOrder = 2; piggy.add(body);
}
const pigCoins = new THREE.InstancedMesh(new THREE.CylinderGeometry(.26, .26, .08, 14), new THREE.MeshStandardMaterial({ color: '#ffcf3f', metalness: .7, roughness: .3, emissive: '#5a3a00', emissiveIntensity: .3 }), PIGN);
piggy.add(pigCoins); pigCoins.count = 0;
{ const m = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1), r = (() => { let a = 7; return () => (a = (a * 9301 + 49297) % 233280) / 233280; })();
  for (let i = 0; i < PIGN; i++) { const layer = Math.floor(i / 13), y = .95 + layer * .17, rr = Math.sqrt(Math.max(.05, 1 - Math.pow((y - 2) / 1.3, 2))) * .8, a = i * 2.39 + r() * .4, d = Math.sqrt((i % 13 + .5) / 13);
    q.setFromEuler(new THREE.Euler((r() - .5) * .5, 0, (r() - .5) * .5)); v.set(Math.cos(a) * d * rr * 1.8, y, Math.sin(a) * d * rr * 1.4); m.compose(v, q, sc); pigCoins.setMatrixAt(i, m); } }
function setPiggy(p) { pigCoins.count = Math.round(Math.max(0, Math.min(1, p)) * PIGN); }
// the treat stand on the sand: spend some stars now, or keep them
{ const g = [boxAt(4.2, 2.6, 5.4, TREAT.x, 1.3, TREAT.z, '#fff3f8'), boxAt(4.24, .5, 5.44, TREAT.x, .5, TREAT.z, '#ff8fc0'), boxAt(.1, 1, 3.6, TREAT.x - 2.12, 1.9, TREAT.z, '#3a2a4a'), boxAt(1.2, .15, 4, TREAT.x - 2.6, 1.35, TREAT.z, '#ffcf3f')];
  for (let k = 0; k < 6; k++) { const a = new THREE.BoxGeometry(2.2, .1, .92); a.rotateZ(-.35); a.translate(TREAT.x - 2.9, 3.0, TREAT.z - 2.3 + k * .92); g.push(tint(a, k % 2 ? '#ffffff' : '#ff2fa8')); }
  const cone = new THREE.ConeGeometry(.9, 2.4, 14); cone.rotateX(Math.PI); cone.translate(TREAT.x, 4.0, TREAT.z); g.push(tint(cone, '#e0a85a'));
  const sc = new THREE.SphereGeometry(1.05, 16, 12); sc.translate(TREAT.x, 5.5, TREAT.z); g.push(tint(sc, '#ffb3d9'));
  const ch = new THREE.SphereGeometry(.25, 8, 6); ch.translate(TREAT.x, 6.6, TREAT.z); g.push(tint(ch, '#ff3b4e'));
  const m = new THREE.Mesh(mergeGeometries(g.map(ni)), flat()); m.castShadow = true; scene.add(m); solids.push({ x0: TREAT.x - 2.2, x1: TREAT.x + 2.2, z0: TREAT.z - 2.8, z1: TREAT.z + 2.8 }); }
// a cone on your roof after a treat
const roofCone = new THREE.Mesh(mergeGeometries([(() => { const c = new THREE.ConeGeometry(.35, .9, 10); c.rotateX(Math.PI); c.translate(0, 1.75, .3); return tint(c, '#e0a85a'); })(), (() => { const s = new THREE.SphereGeometry(.4, 12, 8); s.translate(0, 2.3, .3); return tint(s, '#ffb3d9'); })()].map(ni)), flat());
roofCone.visible = false; ride.add(roofCone); let treatOn = false;
const START = { x: N * CELL + ROAD / 2 + 3.3, z: SIZE - 20, h: 0 };
const ALT = 38;   // how high the seaplane flies, above every roof
const S = { alt: 0, veh: 'car', walkT: 0, stopping: false, sHold: 0, sDir: 0, idle: 1, mode: 'car', x: START.x, z: START.z, h: 0, v: 0, px: 0, pz: 0, py: 0, pvy: 0, ph: 0, run: false, camYaw: 0 };


// ---------- landmarks, route, sparks, fireworks ----------
const LMK = buildLandmarks(scene, { SIZE, PROM, BEACH, solids, circles, flatMat: flat() });
const LINES = []; for (let i = 0; i <= N; i++) LINES.push(i * CELL + ROAD / 2);
const RT = makeRoute(scene, { LINES, N, CELL, collide });
const FW = makeFireworks(scene);

// ---------- mission markers ----------
let target = null, busy = true, MS = null, mt = 0, cruising = false;
const beamMat = new THREE.MeshBasicMaterial({ color: '#ff2fa8', transparent: true, opacity: .38, side: THREE.DoubleSide, depthWrite: false, fog: false });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 70, 24, 1, true), beamMat); scene.add(beam);
const ring = new THREE.Mesh(new THREE.TorusGeometry(3.4, .25, 8, 40), new THREE.MeshBasicMaterial({ color: '#ff2fa8' })); ring.rotation.x = Math.PI / 2; scene.add(ring);
const arrowGeo = (() => { const sh = new THREE.Shape(); sh.moveTo(0, 1); sh.lineTo(.85, -.45); sh.lineTo(0, -.05); sh.lineTo(-.85, -.45); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: .18, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return g; })();
const arrow = new THREE.Group(); const arrowIn = new THREE.Mesh(arrowGeo, new THREE.MeshBasicMaterial({ color: '#ff2fa8', toneMapped: false })); arrowIn.rotation.x = .7; arrowIn.scale.setScalar(1.25); arrow.add(arrowIn); scene.add(arrow);
arrow.material = arrowIn.material;

// ---------- mission actors ----------
function vanGeo() { return mergeGeometries([boxAt(2.2, 1.7, 5, 0, 1.35, 0, '#3a3a48'), boxAt(2.22, .3, 5.02, 0, 1.2, 0, '#e8383f'), boxAt(2, .5, .1, 0, 1.6, -2.52, '#7f9fd8'),
  ...[[-1.05, 1.7], [1.05, 1.7], [-1.05, -1.7], [1.05, -1.7]].map(([x, z]) => { const w = new THREE.CylinderGeometry(.46, .46, .4, 12); w.rotateZ(Math.PI / 2); w.translate(x, .46, z); return tint(w, '#151515'); })].map(ni)); }
const van = new THREE.Mesh(vanGeo(), carMat); van.castShadow = true; van.add(new THREE.Mesh(lightGeo, lightMat)); van.visible = false; scene.add(van);
function policeGeo() { return mergeGeometries([boxAt(2.1, .8, 4.4, 0, .75, 0, '#ffffff'), boxAt(2.12, .3, 2.2, 0, .8, 0, '#1f3c88'), boxAt(1.84, .56, 1.95, 0, 1.43, .25, '#7f9fd8'), boxAt(1.9, .14, 1.85, 0, 1.76, .25, '#ffffff')].map(ni)); }
const police = new THREE.Mesh(policeGeo(), carMat); police.visible = false; scene.add(police);
const sirenR = new THREE.Mesh(new THREE.BoxGeometry(.6, .25, .4), new THREE.MeshBasicMaterial({ color: '#ff2a4a', toneMapped: false })); sirenR.position.set(-.35, 1.95, .25); police.add(sirenR);
const sirenB = new THREE.Mesh(new THREE.BoxGeometry(.6, .25, .4), new THREE.MeshBasicMaterial({ color: '#2a6aff', toneMapped: false })); sirenB.position.set(.35, 1.95, .25); police.add(sirenB);
const grandma = new THREE.Mesh(personGeo('#b48ad6', '#f4f4f4'), flat()); grandma.scale.setScalar(.88); grandma.castShadow = true; grandma.visible = false; scene.add(grandma);
const npc = new THREE.Mesh(personGeo('#2ad4c4', '#ffffff'), flat()); npc.castShadow = true; npc.visible = false; scene.add(npc);
const dog = (() => { const m = new THREE.Mesh(mergeGeometries([boxAt(.7, .6, 1.4, 0, .75, 0, '#d9a066'), boxAt(.55, .55, .6, 0, 1.2, -.85, '#d9a066'), boxAt(.3, .2, .3, 0, 1.05, -1.25, '#3a2a20'),
  boxAt(.14, .3, .14, -.2, 1.55, -.8, '#8a5a36'), boxAt(.14, .3, .14, .2, 1.55, -.8, '#8a5a36'), boxAt(.1, .1, .6, 0, 1.1, .85, '#d9a066'),
  ...[[-.25, -.5], [.25, -.5], [-.25, .5], [.25, .5]].map(([x, z]) => boxAt(.16, .5, .16, x, .25, z, '#c98f58'))].map(ni)), flat()); m.castShadow = true; m.visible = false; scene.add(m); return m; })();
const paws = (() => { const g = new THREE.CircleGeometry(.32, 8); g.rotateX(-Math.PI / 2); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#3a2a3e', transparent: true, opacity: .75, depthWrite: false }), 24); m.visible = false; m.frustumCulled = false; scene.add(m); return m; })();
const lanterns = (() => { const g = mergeGeometries([(() => { const c = new THREE.CylinderGeometry(.55, .55, 1.1, 10); c.translate(0, 0, 0); return tint(c, '#ff9a3d'); })(), boxAt(.7, .12, .7, 0, .62, 0, '#ffcf3f'), boxAt(.7, .12, .7, 0, -.62, 0, '#ffcf3f')].map(ni));
  const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), 6); m.visible = false; m.frustumCulled = false; scene.add(m); return m; })();
const lamps = (() => { const post = new THREE.InstancedMesh(mergeGeometries([boxAt(.3, 5.4, .3, 0, 2.7, 0, '#3a2f55'), boxAt(1.4, .25, .3, -.55, 5.4, 0, '#3a2f55')].map(ni)), flat(), 10);
  const head = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.5, 0), new THREE.MeshBasicMaterial({ toneMapped: false }), 10);
  post.visible = head.visible = false; post.frustumCulled = head.frustumCulled = false; scene.add(post); scene.add(head); return { post, head }; })();
const bay = (() => { const parts = [boxAt(3.4, .05, .25, 0, .05, -3.2, '#ffffff'), boxAt(3.4, .05, .25, 0, .05, 3.2, '#ffffff'), boxAt(.25, .05, 6.6, -1.7, .05, 0, '#ffffff'), boxAt(.25, .05, 6.6, 1.7, .05, 0, '#ffffff')];
  const g = new THREE.Group(); g.add(new THREE.Mesh(mergeGeometries(parts.map(ni)), new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false })));
  const fillM = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 6.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ff2fa8', transparent: true, opacity: .3, depthWrite: false })); fillM.position.y = .06; g.add(fillM); g.userData.fill = fillM;
  g.visible = false; scene.add(g); return g; })();
const zebra = (() => { const parts = []; for (let k = -2; k <= 2; k++) parts.push(boxAt(ROAD - 1, .04, .7, 0, 0, k * 1.4, '#ffffff')); const m = new THREE.Mesh(mergeGeometries(parts.map(ni)), new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85 })); m.visible = false; scene.add(m); return m; })();
function signSprite(text, col, w = 3.2) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
  g.font = '700 56px sans-serif'; const tw = Math.min(480, g.measureText(text).width + 60);
  g.fillStyle = col; g.beginPath(); g.roundRect(256 - tw / 2, 8, tw, 88, 44); g.fill(); g.beginPath(); g.moveTo(236, 94); g.lineTo(256, 122); g.lineTo(276, 94); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 54);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthTest: false, toneMapped: false, fog: false })); sp.scale.set(w * 2, w / 2, 1); sp.renderOrder = 5; sp.visible = false; scene.add(sp); return sp;
}
const helpSign = signSprite('HELP!', '#ff7a2f');
const M = { chase: null, gm: null };

// ---------- placing things ----------
function clearSpot(x, z, r) { return !collide(x, z, r).hit; }
function lineNear(v) { let b = 0; for (let i = 1; i < LINES.length; i++) if (Math.abs(LINES[i] - v) < Math.abs(LINES[b] - v)) b = i; return b; }
function nodeAway(px, pz, lo, hi) { // a street crossing between lo and hi metres away
  let best = null;
  for (let tries = 0; tries < 60; tries++) {
    const x = LINES[Math.floor(rnd() * (N + 1))], z = LINES[Math.floor(rnd() * (N + 1))], d = Math.hypot(x - px, z - pz);
    if (d > lo && d < hi) return { x, z };
    if (!best || Math.abs(d - (lo + hi) / 2) < Math.abs(Math.hypot(best.x - px, best.z - pz) - (lo + hi) / 2)) best = { x, z };
  }
  return best;
}
function midAway(px, pz, lo, hi) { // the middle of a street between two crossings
  for (let tries = 0; tries < 80; tries++) {
    const along = rnd() < .5, i = Math.floor(rnd() * (N + 1)), j = Math.floor(rnd() * N);
    const x = along ? LINES[i] : (LINES[j] + LINES[j + 1]) / 2, z = along ? (LINES[j] + LINES[j + 1]) / 2 : LINES[i];
    const d = Math.hypot(x - px, z - pz); if (d > lo && d < hi && clearSpot(x, z, 2)) return { x, z, axis: along ? 'z' : 'x' };
  }
  return { x: LINES[3], z: (LINES[3] + LINES[4]) / 2, axis: 'z' };
}
function goldenAround(px, pz, lo = 30, hi = 110) { // for missions without a fixed route
  const out = [];
  for (let tries = 0; tries < 200 && out.length < 3; tries++) {
    const p = midAway(px, pz, lo, hi); if (out.every(o => Math.hypot(o.x - p.x, o.z - p.z) > 35)) out.push(p);
  }
  RT.setGolden(out);
}
function routeTo(x, z, sparks = true, golden = true) {
  const from = me.visible ? { x: S.px, z: S.pz } : { x: S.x, z: S.z };
  const r = RT.plan(from, { x, z }, me.visible ? undefined : S.h);
  RT.show(r.pts, MS ? MS.col : '#ff2fa8');
  if (sparks) RT.sparksAlong(r.pts);
  if (golden) RT.goldenNear(r.pts, from);
  return r.pts;
}

// ---------- missions ----------
// The bottom note shows for 10 s when its message changes, then fades away (number-only updates don't bring it back).
let popKey = '', popT = 0;
function setPop(text, title, tag) {
  $('popText').textContent = text; if (title !== undefined) $('popTitle').textContent = title; if (tag !== undefined) $('popTag').textContent = tag;
  const k = ($('popTag').textContent + '|' + $('popTitle').textContent + '|' + text).replace(/[0-9▮▯]+/g, '#');
  if (k !== popKey) { popKey = k; $('pop').classList.remove('gone'); clearTimeout(popT); popT = setTimeout(() => $('pop').classList.add('gone'), 10000); }
  // shown in the top bar: one yellow line, with a short flash when the message really changes
  const n = $('noteLbl'), was = n.textContent; n.textContent = text; n.hidden = !text;
  n.style.borderLeftColor = $('pop').style.background || '';
  try { placeUnderHud(); } catch (e) { }
  const k2 = text.replace(/[▮▯]+/g, ''); if (k2 !== n.dataset.k2) { n.dataset.k2 = k2; if (text) try { hudShow(Math.min(9000, Math.max(4500, text.length * 65))); } catch (e) { } }   // new news: show the bar for a few seconds
  if (k !== n.dataset.k) { n.dataset.k = k; if (was) { n.classList.remove('new'); void n.offsetWidth; n.classList.add('new'); } }
}
// ---------- free drive: lost stars to find around the bay ----------
const STARN = 40, STARSET = 10;   // 40 stars are out at once: any 10 win the next bonus ride
const starGeo = (() => { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? .48 : 1.15, a = i / 10 * Math.PI * 2 + Math.PI / 2, x = Math.cos(a) * r, y = Math.sin(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const g = new THREE.ExtrudeGeometry(sh, { depth: .3, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 1 }); g.translate(0, 0, -.15); return g; })();
const starMesh = new THREE.InstancedMesh(starGeo, new THREE.MeshStandardMaterial({ color: '#ffcf3f', emissive: '#ffa800', emissiveIntensity: 1.1, roughness: .3, metalness: .4 }), STARN);
starMesh.visible = false; starMesh.frustumCulled = false; scene.add(starMesh);
const stars = []; let starsTotal = +(localStorage.getItem('sg-sunset-stars') || 0), cruiseText = '', cruiseCarHint = false, cruiseT = 0, lastCruisePop = '', garArmed = true, garGuide = false;
let starsSpent = +(localStorage.getItem('sg-sunset-spent') || 0);
const wallet = () => starsTotal - starsSpent;   // stars you still have: spending some at the treat stand slows the next prize, never takes one back
function addStars(n) { starsTotal += n; localStorage.setItem('sg-sunset-stars', starsTotal); const nb = nextBonus(); if (nb && wallet() >= nb.need) { WON.add(nb.id); saveWon(); return nb; } return null; }
function starSpot(px, pz, minD) {   // a spot along a street (or the promenade), clear of the other stars
  for (let t = 0; t < 80; t++) {
    let p;
    if (rnd() < .1) p = { x: SIZE + 3, z: 20 + rnd() * (SIZE - 40) };
    else { p = midAway(8 + rnd() * (SIZE - 16), 8 + rnd() * (SIZE - 16), 0, 70); if (!p) continue; const along = Math.abs((p.x - 7) % CELL) < 1; if (along) p.z += (rnd() - .5) * 20; else p.x += (rnd() - .5) * 20; }
    if (Math.abs(p.z - GAR.z) < 14 && p.x > SIZE - 2) continue;
    if (stars.every(o => !o.on || Math.hypot(o.x - p.x, o.z - p.z) > 40) && Math.hypot(p.x - px, p.z - pz) > minD) return { x: p.x, z: p.z, on: true };
  }
  return null;
}
function spawnStars() {
  stars.length = 0; const px = px_(), pz = pz_();
  for (let k = 0; k < STARN; k++) { const s = starSpot(px, pz, 20); if (s) stars.push(s); }
  starMesh.count = stars.length; starMesh.visible = true;
}
function refillStars() {   // taken stars come back far away, so there are always plenty to find
  const px = px_(), pz = pz_();
  stars.forEach((st, i) => { if (!st.on && (st.t || 0) > 25) { const s = starSpot(px, pz, 140); if (s) stars[i] = s; } });
}
function cruiseStep(dt, ax, az) {
  cruiseT += dt;
  const R = S.mode === 'car' ? 4.2 : 2.4;
  let near = null, nd = 1e9;
  stars.forEach((st, i) => {
    if (!st.on) st.t = (st.t || 0) + dt;
    if (st.on && Math.hypot(ax - st.x, az - st.z) < R) {
      st.on = false; st.t = 0; window.SBFeel.gold(); FW.show(st.x, 6, st.z, 30, 5);
      const won = addStars(1);
      if (won) { FW.show(st.x, 14, st.z, 90, 14); setTimeout(() => showUnlock(won), 900); }
      else { const nb = nextBonus(); flashMsg(nb ? `★ ${wallet()} of ${nb.need}` : `★ ${wallet()} stars!`); }
    }
    if (st.on) { const d = Math.hypot(ax - st.x, az - st.z); if (d < nd) { nd = d; near = st; } }
    tmpM.compose(tmpP.set(st.x, 2 + Math.sin(total * 2 + i) * .3, st.z), tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), total * 1.8 + i), tmpS.setScalar(st.on ? 1 : 0)); starMesh.setMatrixAt(i, tmpM);
  });
  starMesh.instanceMatrix.needsUpdate = true; garShow.rotation.y += dt * .5;
  if (stars.filter(o => o.on).length < STARN - 8) refillStars();
  // the Garage: stop on the pink stripes in front of it
  let zone = null;   // the Garage, the Savings Bank, the treat stand: stop there to go in
  for (const Z of ZONES) { const inside = Z.in(ax, az); if (!inside && Math.hypot(ax - Z.x, az - Z.z) > 18) Z.armed = true; if (inside) zone = Z;
    if (inside && Z.armed && !CIN && !anySheet() && (S.mode === 'foot' || Math.abs(S.v) < 5)) { Z.armed = false; Z.open(); } }
  const inGar = !!zone;
  // the day's message stays until you're in your car (or a few seconds), then the stars
  if (cruiseText && (cruiseCarHint ? S.mode === 'car' && S.veh === 'car' : cruiseT > 6)) cruiseText = '';
  target = cruiseText && cruiseCarHint ? { x: S.x, z: S.z } : garGuide ? { x: SIZE + 3, z: GAR.z } : near && !inGar ? { x: near.x, z: near.z } : null;
  const nb = nextBonus(), more = nb ? nb.need - wallet() : 0;
  const t = cruiseText && cruiseCarHint ? cruiseText
    : zone && !zone.armed ? zone.here
    : zone ? zone.slow
    : garGuide ? `Your ${homeRide === HOME && WON.size > 1 ? 'new ride is' : 'Garage is'} on the seafront: follow the arrow to the G.`
    : `${cruiseText ? cruiseText + ' ' : ''}${nb ? `★ ${wallet()} of ${nb.need}: find ${more} more star${more === 1 ? '' : 's'} to win the ${nb.name}! The arrow shows the nearest one.` : `★ You have ${wallet()} stars. Every star prize is in your Garage (G on the map).`}`;
  if (t !== lastCruisePop) { setPop(t); lastCruisePop = t; }
}
// a new bonus ride: tell them what they won and where it waits
function showUnlock(b) {
  releaseAll(); S.v = Math.min(S.v, 6);
  $('unlockBody').innerHTML = `<p class="k">${b.streak ? `★ ${b.streak} SAVING DAYS IN A ROW` : `★ ${b.need} STARS`}</p><h1>You won the ${b.name}!</h1><div class="garPic" style="background:${b.col}"></div><p>${b.blurb}</p><p>It's waiting in your <b>Garage</b> on the seafront: the pink <b>G</b> on your map. Stop on the pink stripes in front to swap your car.</p>`;
  const nb = nextBonus(); $('unlockNext').textContent = nb ? `Next prize: the ${nb.name}, for ${STARSET} more stars.` : 'That was the last bonus ride. Well done!';
  $('unlockSheet').hidden = false; garShow.geometry = b.geo; garShow.material = b.mat; garShow.children[0].geometry = b.lights; garShow.children[0].visible = true;
}
$('unlockGo').onclick = () => { $('unlockSheet').hidden = true; garGuide = true; ZONES[0].armed = true; };
$('unlockLater').onclick = () => { $('unlockSheet').hidden = true; };
function openGarage() {
  releaseAll(); if (S.mode === 'car') S.v = 0;
  const L = $('garList'); L.innerHTML = '';
  for (const b of BONUS) {
    const open = WON.has(b.id), on = homeRide === b, el = document.createElement('button'), more = b.need - wallet();
    el.className = 'gr' + (on ? ' on' : '') + (open ? '' : ' lock');
    el.innerHTML = `<i style="background:${open ? b.col : '#4a3f66'}">${open ? '' : '?'}</i><span><b>${open ? b.name : 'Locked'}</b><small>${open ? (on ? 'Driving now. ' : '') + b.blurb : b.streak ? `Only for savers: save ${b.streak} days in a row to win it.` : `Find ${more} more star${more === 1 ? '' : 's'} to win it.`}</small></span>`;
    if (open && !on) el.onclick = () => { $('garSheet').hidden = true; fade(() => { useRide(b.id); parkCar(); setRide('car', SIZE + 3, GAR.z - 2, 0); garShow.geometry = b.geo; garShow.material = b.mat; garShow.children[0].geometry = b.lights; flashMsg(`Now driving: ${b.name}`); }); };
    L.appendChild(el);
  }
  $('garNote').hidden = !nextBonus(); $('garSheet').hidden = false;
}
$('garClose').onclick = () => { $('garSheet').hidden = true; };
// ---------- the savings side: what the flow tells us about the real savings ----------
let SAV = null, busWaiting = false;
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dayKey = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const niceDate = k => { const [y, m, d] = k.split('-').map(Number); return d + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]; };
const sMoney = n => (SAV ? SAV.unit : '') + fmtN(n) + (SAV ? SAV.unitS : '');
function setSavings(o) {
  SAV = o;
  goalTex.redraw(o && o.setup ? { name: o.name, saved: o.saved, goal: o.goal, money: sMoney } : null);
  setPiggy(o && o.goal ? o.saved / o.goal : 0);
  streakTex.redraw(o ? o.streak : 0, o ? o.best : 0);
  const bus = BONUS.find(b => b.id === 'bus');
  if (o && o.best >= bus.streak && !WON.has('bus')) { WON.add('bus'); saveWon(); busWaiting = true; }
}
// Panels: the buttons at the end of a panel go into a footer that never scrolls away, and the rest scrolls above it.
// Runs again whenever a panel's content is replaced (bank, coin game, day screens…).
function splitCard(card) {
  for (const w of [...card.children]) if (w.classList.contains('scr') || w.classList.contains('foot')) w.replaceWith(...w.childNodes);
  const kids = [...card.children]; let e = kids.length;
  while (e > 0 && kids[e - 1].matches('p.small')) e--;   // a small note after the buttons stays in the scrolling part
  let i = e;
  while (i > 0 && kids[i - 1].matches('.big,.row2')) i--;
  if (i === e || i === 0) { card.classList.remove('split'); return; }
  const scr = document.createElement('div'), foot = document.createElement('div'); scr.className = 'scr'; foot.className = 'foot';
  const nodes = [...card.childNodes], cut = nodes.indexOf(kids[i]), end = e < kids.length ? nodes.indexOf(kids[e]) : nodes.length;
  nodes.slice(0, cut).forEach(n => scr.appendChild(n)); nodes.slice(end).forEach(n => scr.appendChild(n)); nodes.slice(cut, end).forEach(n => foot.appendChild(n));
  card.append(scr, foot); card.classList.add('split');
}
const cardObs = new MutationObserver(recs => { const done = new Set(); for (const r of recs) { const c = r.target; if (done.has(c)) continue; done.add(c); cardObs.takeRecords(); splitCard(c); cardObs.takeRecords(); } });
document.querySelectorAll('.sheet:not(#garSheet) .card').forEach(c => { splitCard(c); cardObs.observe(c, { childList: true }); });
// Full screen: a button where the browser allows it (Android, iPad), a tip where it doesn't (iPhone). Hidden when already full screen.
{
  const fsOK = document.fullscreenEnabled || document.webkitFullscreenEnabled, req = el => (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
  const app = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone;
  const sync = () => { const fs = document.fullscreenElement || document.webkitFullscreenElement; $('fullBtn').hidden = !fsOK || !!fs || app(); $('homeTip').hidden = !!fsOK || app(); $('startTip').hidden = $('homeTip').hidden; };
  $('fullBtn').onclick = () => { try { Promise.resolve(req(document.documentElement)).catch(() => {}); } catch (e) {} };
  document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync); sync();
}
const anySheet = () => ['garSheet', 'unlockSheet', 'xSheet', 'menuSheet', 'doneSheet'].some(id => !$(id).hidden);
function xOpen(html) { releaseAll(); if (S.mode === 'car') S.v = 0; $('xBody').innerHTML = html; $('xSheet').hidden = false; $('xBody').scrollTop = 0; }
function xClose() { $('xSheet').hidden = true; if (xAfter) { const f = xAfter; xAfter = null; f(); } }
let xAfter = null;
// the Savings Bank: your deposit box, every deposit, the streak
function openBank() {
  const o = SAV; let h = '<p class="k">SUNSET BAY SAVINGS BANK</p><h2>Your deposit box</h2>';
  if (!o || !o.setup) h += '<div class="dbox"><div class="slot"></div><i style="height:0"></i><b>Empty</b></div><p>Once you set your goal, every saving goes in here.</p>';
  else {
    const seen = Math.min(+(localStorage.getItem('sg-sunset-bankseen') || 0), o.deposits.length), fresh = o.deposits.slice(seen), freshAmt = fresh.reduce((a, d) => a + d.u, 0);
    const rows = o.deposits.slice(-8).reverse().map(d => `<li><span>Day ${d.day}${d.date ? ' · ' + niceDate(d.date) : ''}</span><b>+${sMoney(d.u)}</b></li>`).join('');
    const busWon = WON.has('bus'), more = Math.max(1, 7 - o.streak);
    h += `<div class="dbox${fresh.length ? ' new' : ''}"><div class="slot"></div>${fresh.length ? '<s></s><s></s><s></s>' : ''}<i style="height:${Math.min(100, o.pct)}%"></i><b>${sMoney(o.saved)}</b><small>of ${sMoney(o.goal)}</small></div>
      ${fresh.length ? `<p class="fresh">+${sMoney(freshAmt)} deposited since your last visit!</p>` : ''}
      <p>Saving for <b>${escH(o.name)}</b>: <b>${o.pct}%</b> there, ${sMoney(Math.max(0, o.goal - o.saved))} to go.</p>
      <p>${o.done ? 'Goal reached. Well done!' : o.todayDone ? '✓ Today\'s deposit is in.' : 'Today\'s deposit is still to come: play today\'s mission, then save.'}</p>
      <p class="lbl">SAVING STREAK</p><p><b>${o.streak} day${o.streak === 1 ? '' : 's'} in a row</b> · best ${o.best}. ${busWon ? 'You won the Sunset Party Bus!' : `Save ${more} more day${more === 1 ? '' : 's'} in a row to win the Sunset Party Bus.`}</p>
      <p class="lbl">LATEST DEPOSITS</p><ul class="dep">${rows || '<li><span>No deposits yet</span></li>'}</ul>`;
    localStorage.setItem('sg-sunset-bankseen', o.deposits.length);
  }
  const left = coinLeft();
  h += `<button class="big" id="xCoin" style="background:#ffcf3f;color:#2a1240">Coin Counter game${left ? ` · win ★ (${left} left today)` : ''}</button><button class="big ghost" id="xClose">Drive on</button>`;
  xOpen(h); $('xCoin').onclick = () => coinGame(); $('xClose').onclick = xClose;
}
// the treat stand: spend 3 stars now, or keep them and get a bonus star
function openTreat() {
  const used = localStorage.getItem('sg-sunset-treat') === dayKey(), w = wallet(), nb = nextBonus(), cost = 3;
  let h = '<p class="k">THE TREAT STAND</p><h2>Save it or spend it?</h2>';
  if (used) h += '<p>The treat stand is closed for today. Come back tomorrow!</p>';
  else if (w < cost) h += `<p>An ice cream costs <b>${cost} ★</b> and you have <b>${w} ★</b>. Find a few more stars and come back!</p>`;
  else h += `<p>An ice cream costs <b>${cost} ★</b>. You have <b>${w} ★</b>.</p><p>Or keep your stars: savers who wait get <b>+1 bonus star</b>${nb ? `, one step closer to the ${nb.name}` : ''}.</p>
    <button class="big" id="tSpend">Buy an ice cream (−${cost} ★)</button><button class="big" id="tKeep" style="background:#1fae6a">Keep my stars (+1 ★)</button>`;
  h += '<button class="big ghost" id="xClose">Drive on</button>';
  xOpen(h); $('xClose').onclick = xClose;
  if ($('tSpend')) $('tSpend').onclick = () => {
    starsSpent += cost; localStorage.setItem('sg-sunset-spent', starsSpent); localStorage.setItem('sg-sunset-treat', dayKey()); treatOn = true; window.SBFeel.gold(); FW.show(TREAT.x, 4, TREAT.z, 4, 10);
    const n2 = nextBonus();
    xOpen(`<p class="k">THE TREAT STAND</p><h1>Yum!</h1><p>Enjoy your ice cream: it's on your roof now!</p><p>Treats are part of life. Spending ${cost} ★ means ${n2 ? `you need <b>${n2.need - wallet()} more stars</b> for the ${n2.name}` : 'fewer stars in your pocket'}. Saving them next time gets you there sooner.</p><button class="big" id="xClose">OK</button>`); $('xClose').onclick = xClose;
  };
  if ($('tKeep')) $('tKeep').onclick = () => {
    localStorage.setItem('sg-sunset-treat', dayKey()); const won = addStars(1); window.SBFeel.done(); FW.show(TREAT.x, 6, TREAT.z, 3, 12);
    xOpen(`<p class="k">THE TREAT STAND</p><h1>Smart saver!</h1><p>Waiting paid off: <b>+1 bonus star</b>. You have <b>${wallet()} ★</b> now.</p><p>That's how saving works: money you keep can grow a little, like this bonus.</p><button class="big" id="xClose">OK</button>`);
    $('xClose').onclick = xClose; if (won) xAfter = () => showUnlock(won);
  };
}
// ---------- the Coin Counter: make the exact amount with real coins ----------
const COINS = [[1, '1', 'cu'], [2, '2', 'cu'], [5, '5', 'ag'], [10, '10', 'ag'], [20, '20', 'au'], [50, '50', 'au'], [100, '100', 'bi'], [200, '200', 'bi']];   // plain numbers, no currency
const cFmtX = v => String(v);
function minCoins(v, set) { const d = new Array(v + 1).fill(1e9); d[0] = 0; for (let a = 1; a <= v; a++) for (const [c] of set) if (c <= a && d[a - c] + 1 < d[a]) d[a] = d[a - c] + 1; return d[v]; }
const coinLeft = () => { const c = JSON.parse(localStorage.getItem('sg-sunset-coin') || 'null'); return 3 - (c && c.d === dayKey() ? c.n : 0); };
let CG = null;
function coinGame(level) {
  const all = COINS, kid = !SAV || SAV.kid;
  const lvl = level || (CG ? CG.lvl : kid ? 1 : 2), cap = [0, 20, 100, 1000][lvl], set = all.filter(([c]) => c <= cap || c === all[0][0]);
  const lo = [0, 3, 21, 101][lvl], hi = [0, 20, 99, 499][lvl], target = lo + Math.floor(Math.random() * (hi - lo + 1));
  CG = { set, lvl, target, put: [], best: minCoins(target, set) };
  drawCoins();
}
function drawCoins(msg = '') {
  const g = CG, sum = g.put.reduce((a, c) => a + c, 0), over = sum > g.target;
  const pile = g.put.map(v => { const c = g.set.find(x => x[0] === v); return `<em class="c ${c[2]} mini">${c[1]}</em>`; }).join('');
  xOpen(`<p class="k">COIN COUNTER · LEVEL ${g.lvl}</p><h2>Make ${cFmtX(g.target)}</h2>
    <p>Tap coins to drop them in the deposit box. Use as few coins as you can!</p>
    <div class="cbox"><div class="slot"></div><div class="pile">${pile || '<span>empty</span>'}</div><b class="${over ? 'over' : sum === g.target ? 'ok' : ''}">${cFmtX(sum)}</b></div>
    <p class="cmsg">${msg || (over ? 'Too much! Take a coin back out.' : sum === g.target ? 'Exactly right? Tap CHECK.' : `${cFmtX(g.target - sum)} to go.`)}</p>
    <div class="coins">${g.set.map(([v, l, k]) => `<button class="c ${k}" data-v="${v}">${l}</button>`).join('')}</div>
    <div class="row2"><button class="big ghost" id="cgBack">Take one out</button><button class="big" id="cgCheck">Check</button></div>
    <button class="big ghost" id="xClose">Back to the bank</button>`);
  document.querySelectorAll('.coins .c').forEach(b => b.onclick = () => { if (CG.put.length < 40) { CG.put.push(+b.dataset.v); window.SBFeel.tick && window.SBFeel.tick(.5); drawCoins(); } });
  $('cgBack').onclick = () => { CG.put.pop(); drawCoins(); };
  $('cgCheck').onclick = checkCoins; $('xClose').onclick = openBank;
}
function checkCoins() {
  const g = CG, sum = g.put.reduce((a, c) => a + c, 0);
  if (sum !== g.target) { drawCoins(sum < g.target ? `Not yet: ${cFmtX(g.target - sum)} still missing.` : 'Too much! Take a coin back out.'); return; }
  const perfect = g.put.length === g.best, left = coinLeft(); let won = null, star = false;
  if (left > 0) { const c = JSON.parse(localStorage.getItem('sg-sunset-coin') || 'null'), d = dayKey(); localStorage.setItem('sg-sunset-coin', JSON.stringify({ d, n: (c && c.d === d ? c.n : 0) + 1 })); won = addStars(1); star = true; }
  window.SBFeel.done();
  const up = perfect && g.lvl < 3;
  xOpen(`<p class="k">COIN COUNTER</p><h1>${perfect ? 'Perfect!' : 'Correct!'}</h1>
    <p>You made <b>${cFmtX(g.target)}</b> with ${g.put.length} coin${g.put.length === 1 ? '' : 's'}.${perfect ? ' That\'s the fewest possible!' : ` It can be done with just <b>${g.best}</b>. Try bigger coins first!`}</p>
    ${star ? `<p class="fresh">+1 ★ for the bank! You have ${wallet()} ★.</p>` : '<p class="small">You\'ve won today\'s 3 coin stars. Play on just for fun!</p>'}
    <button class="big" id="cgNext">${up ? `Next: level ${g.lvl + 1}` : 'Another amount'}</button><button class="big ghost" id="xClose">Back to the bank</button>`);
  $('cgNext').onclick = () => coinGame(up ? g.lvl + 1 : g.lvl); $('xClose').onclick = openBank;
  if (won) xAfter = () => showUnlock(won);
}
// 25%, 50%, 75%: a celebration over the bay, right after the light-up
async function milestone(m) {
  const t = { 25: ['25% SAVED!', 'A quarter of the way there!'], 50: ['HALFWAY THERE!', 'Half your goal is saved. Brilliant!'], 75: ['75% SAVED!', 'Three quarters done. Nearly there!'] }[m];
  if (!t) return;
  const own = !document.body.classList.contains('cine'); if (own) document.body.classList.add('cine');   // keep the bar and buttons out of the way
  $('lu').classList.remove('done'); $('luAmt').textContent = ''; $('luTitle').textContent = t[0]; $('luNote').textContent = t[1];
  for (let k = 0; k < 4; k++) { FW.show(camLook.x, camLook.y, camLook.z, 4, 40); LMK.list.forEach(x => FW.show(x.center.x, x.center.y, x.center.z, 1, 18)); window.SBFeel.done(); await wait(1100); }
  $('lu').classList.add('done');
  if (own) document.body.classList.remove('cine');
}
// places you can stop at in free drive
const ZONES = [
  { id: 'gar', x: SIZE + 3, z: GAR.z, in: (x, z) => Math.abs(z - GAR.z) < 7.5 && x > SIZE - 1.5 && x < PROM + 2, open: () => { garGuide = false; openGarage(); }, slow: 'Slow down on the pink stripes to open your Garage.', here: 'Your Garage. Pick a ride any time you stop here.' },
  { id: 'bank', x: DBOX.x + 3, z: BANK.z, in: (x, z) => Math.abs(z - BANK.z) < 7 && x > DBOX.x - 4 && x < DBOX.x + 9, open: openBank, slow: 'Slow down by the deposit box to open the Savings Bank.', here: 'The Savings Bank: stop by the deposit box any time.' },
  { id: 'treat', x: SIZE + 3, z: TREAT.z, in: (x, z) => Math.abs(z - TREAT.z) < 6 && x > SIZE - 1.5 && x < PROM + 2, open: openTreat, slow: 'Slow down at the treat stand: save it or spend it?', here: 'The treat stand. Come back tomorrow for another choice.' }];
ZONES.forEach(Z => Z.armed = true);
function clearActors() {
  M.chase = null; M.gm = null; [van, police, grandma, zebra, helpSign, npc, dog, paws, lanterns, lamps.post, lamps.head, bay, starMesh].forEach(o => o.visible = false);
  RT.hide(); RT.clearSparks(); target = null;
}
function px_() { return S.mode === 'car' ? S.x : S.px; }
function pz_() { return S.mode === 'car' ? S.z : S.pz; }
const DOCK = { x: BEACH + 7, z: 352 }, PIER_SWITCH = { x: BEACH - 20, z: 323 };

const TYPES = {
  arrival: { // day 1: you arrive by boat at sunset, step onto the beach and flip the pier switch; your car waits on the promenade
    setup(m) {
      setRide('boat', BEACH + 175, 368, Math.PI / 2); parkCar(LINES[N] + 3.3, 352, 0); MS.noReplan = true;
      m.phase = 'sail'; target = { ...DOCK };
      RT.show([[S.x, S.z], [BEACH + 60, 362], [DOCK.x, DOCK.z]], m.col); RT.sparksAlong([[S.x, S.z], [BEACH + 60, 362], [DOCK.x, DOCK.z]], 7, 14, 8);
      RT.setGolden([{ x: BEACH + 128, z: 392 }, { x: BEACH + 92, z: 343 }, { x: BEACH + 34, z: 388 }]);
    },
    step(m, dt, ax, az) {
      if (m.phase === 'sail') {
        const d = Math.hypot(ax - DOCK.x, az - DOCK.z);
        if (S.mode === 'car') {
          if (!m.moved) { if (S.v > 5) m.moved = 1; setPop('Hold GAS to sail to the beach.', m.title); }
          else if (d > 90) setPop('Steer with ◀ ▶. Grab the sparks on the water!', m.title);
          else if (d > 16) setPop(m.lines[0], m.title);
          else setPop('Tap STEP OFF onto the beach.', m.title);
        } else { m.phase = 'walk'; target = { ...PIER_SWITCH }; RT.show([[S.px, S.pz], [PIER_SWITCH.x, S.pz], [PIER_SWITCH.x, PIER_SWITCH.z]], m.col); }
      } else {
        setPop(m.lines[1], m.title);
        if (S.mode === 'foot' && Math.hypot(S.px - target.x, S.pz - target.z) < 3) return true;
      }
    }
  },
  delivery: {
    setup(m) { m.left = m.stops || 1; const far = m.stops > 1 ? [70, 150] : [110, 240]; const p = nodeAway(px_(), pz_(), far[0], far[1]); target = p; routeTo(p.x, p.z); m.seen = 0; },
    step(m, dt, ax, az) {
      if (m.gentle && (m.bumps || 0) > m.seen) { m.seen = m.bumps; flashMsg(m.gentle); }   // careful with the cargo (a reminder, never a fail)
      if (m.stops > 1) setPop(`${m.lines[1] || 'Next stop!'} ${m.stops - m.left} of ${m.stops}`, m.title);
      const d = Math.hypot(ax - target.x, az - target.z);
      if (d < (S.mode === 'car' ? 9 : 6)) { if (--m.left <= 0) return true; window.SBFeel.gold(); const p = nodeAway(target.x, target.z, 70, 150); target = p; RT.clearSparks(); routeTo(p.x, p.z); }
    }
  },
  foot: {
    setup(m) {
      const sandX = () => PROM + 12 + rnd() * (m.far ? 30 : 18);
      let best = null; for (let k = 0; k < 40; k++) { const z = 30 + rnd() * (SIZE - 60), x = sandX(), d = Math.hypot(x - px_(), z - pz_()); if (clearSpot(x, z, 2.5) && d > 70 && (!best || rnd() < .4)) best = { x, z }; }
      best = best || { x: PROM + 18, z: 120 }; m.goal = best; m.park = { x: LINES[N], z: best.z };
      m.more = [];   // a second thing to find further along the sand
      if (m.goals > 1) for (let k = 0; k < 40 && !m.more.length; k++) { const z = best.z + (rnd() < .5 ? -1 : 1) * (25 + rnd() * 25), x = sandX(); if (z > 20 && z < SIZE - 20 && clearSpot(x, z, 2.5)) m.more.push({ x, z }); }
      target = { ...m.park }; const pts = routeTo(m.park.x, m.park.z); RT.sparksAlong([[m.park.x, m.park.z], [best.x, best.z]], 4, 3, 2);
      m.phase = 'drive';
    },
    step(m, dt, ax, az) {
      if (m.phase === 'drive') {
        if (S.mode === 'foot' || Math.hypot(ax - m.park.x, az - m.park.z) < 10) { m.phase = 'run'; target = { ...m.goal }; RT.show([[m.park.x, m.park.z], [m.goal.x, m.goal.z]], m.col); }
      } else {
        if (S.mode === 'car') setPop('This one is on foot: tap GET OUT and run.', m.title);
        else if (Math.hypot(S.px - target.x, S.pz - target.z) < 5) { const nx = m.more.shift(); if (!nx) return true; window.SBFeel.gold(); flashMsg(m.found || 'Found one! One more…'); RT.show([[target.x, target.z], [nx.x, nx.z]], m.col); target = { ...nx }; }
        else setPop(m.lines[1] || 'Hold WALK. You speed up into a run!', m.title);
      }
    }
  },
  escort: {
    setup(m) {
      let best = null;
      for (let i = 1; i < N; i++) for (let j = 0; j < N; j++) {
        const gx = i * CELL - .7, gz = j * CELL + ROAD + 10 + rnd() * 24, d = Math.hypot(gx - px_(), gz - pz_());
        if (d > (m.dMin || 40) && d < (m.dMax || 140) && clearSpot(gx, gz, .8) && clearSpot(i * CELL + ROAD + .7, gz, .8) && (!best || rnd() < .35)) best = { gx, gz, tx: i * CELL + ROAD + .7 };
      }
      if (!best) { const i = Math.min(N - 1, Math.max(1, lineNear(px_()))); best = { gx: i * CELL - .7, gz: CELL + ROAD + 22, tx: i * CELL + ROAD + .7 }; }
      M.gm = { x: best.gx, z: best.gz, tx: best.tx, tz: best.gz, follow: false };
      grandma.visible = true; grandma.position.set(best.gx, .3, best.gz); grandma.rotation.y = -Math.PI / 2;
      zebra.visible = true; zebra.position.set(best.gx + ROAD / 2 + .7, .02, best.gz);
      target = { x: best.gx, z: best.gz }; routeTo(best.gx + ROAD / 2 + .7, best.gz);
    },
    step(m, dt, ax, az) {
      const g = M.gm;
      if (!g.follow) {
        const d = Math.hypot(ax - g.x, az - g.z);
        helpSign.visible = true; helpSign.position.set(g.x, 3.4 + Math.sin(total * 4) * .15, g.z);
        if (S.mode === 'car' && d < 16) setPop(`Tap GET OUT and walk to ${m.who || 'Grandma Lou'}.`, m.title);
        if (S.mode === 'foot' && d < 4.5) { g.follow = true; target = { x: g.tx, z: g.tz }; RT.show([[g.x, g.z], [g.tx, g.tz]], m.col); setPop('Walk her slowly to the ring on the other side. Cars are waiting.'); }
      } else {
        const bx = S.px - Math.sin(S.ph) * 1.3, bz = S.pz - Math.cos(S.ph) * 1.3;
        const dx = bx - g.x, dz = bz - g.z, L = Math.hypot(dx, dz);
        if (L > .2) { const st = Math.min(L, (m.slow ? 2.6 : 5) * dt); g.x += dx / L * st; g.z += dz / L * st; grandma.rotation.y = Math.atan2(-dx, -dz); }
        if (m.slow) setPop(L > 3.5 ? m.slow : (m.lines[1] || 'Nice and slow to the ring.'), m.title);   // she walks slowly: wait for her
        helpSign.visible = false;
        grandma.position.set(g.x, ((g.x % CELL) > ROAD || g.x > SIZE ? .3 : 0) + Math.abs(Math.sin(total * 5)) * .04, g.z);
        if (Math.hypot(g.x - g.tx, g.z - g.tz) < 4) return true;
      }
    }
  },
  find: {
    setup(m) {
      let z0 = nodeAway(px_(), pz_(), 100, 200), p;
      if (m.beach) {   // on the sand by the promenade
        const zz = Math.max(40, Math.min(SIZE - 40, z0.z)); z0 = { x: LINES[N], z: zz };
        let q = null; for (let k = 0; k < 40 && !q; k++) { const x = PROM + 10 + rnd() * 16, z = zz + (rnd() < .5 ? -1 : 1) * (16 + rnd() * 16); if (Math.abs(z - GAR.z) > 16 && Math.abs(z - 330) > 14 && [0, .25, .5, .75, 1].every(f => clearSpot(PROM - 2 + (x - PROM + 2) * f, z, 2))) q = { x, z, axis: 'x' }; }   // clear straight run from the promenade, away from the Garage and pier
        p = q || { x: PROM + 20, z: Math.abs(zz + 24 - GAR.z) > 16 ? zz + 24 : zz - 24, axis: 'x' };
      } else p = midAway(z0.x, z0.z, 14, 34);
      m.zone = z0; m.dog = p; dog.visible = true; dog.position.set(p.x + (p.axis === 'z' ? 3 : 0), 0, p.z + (p.axis === 'x' ? 3 : 0)); m.dog = { x: dog.position.x, z: dog.position.z };
      // paw prints from the crossing towards the dog
      paws.visible = true; const n = 24;
      for (let i = 0; i < n; i++) { const t = (i + 1) / (n + 2), x = z0.x + (m.dog.x - z0.x) * t + (i % 2 ? .4 : -.4), z = z0.z + (m.dog.z - z0.z) * t + (i % 2 ? .4 : -.4); tmpM.makeTranslation(x, .37, z); paws.setMatrixAt(i, tmpM); }
      paws.instanceMatrix.needsUpdate = true;
      target = { x: z0.x, z: z0.z }; m.phase = 'go'; m.inZone = 0; routeTo(z0.x, z0.z);
    },
    step(m, dt, ax, az) {
      dog.rotation.y = total * .8; dog.position.y = Math.abs(Math.sin(total * 6)) * .15;
      const dz = Math.hypot(ax - m.zone.x, az - m.zone.z);
      if (m.phase === 'go' && dz < 24) { m.phase = 'sniff'; RT.hide(); target = null; setPop(`Follow the paw prints to find ${m.pet || 'Biscuit'}!`, m.title); }
      if (m.phase === 'sniff') { m.inZone += dt; if (m.inZone > (m.hint || 18)) { target = { ...m.dog }; setPop(`${m.pet || 'Biscuit'} is close! Follow the arrow.`, m.title); } }
      if (Math.hypot(ax - m.dog.x, az - m.dog.z) < 6.5) return true;
    }
  },
  gather: {
    setup(m) {
      const px = px_(), pz = pz_(); m.items = [];
      if (m.veh === 'plane') { // sky lanterns drifting over the town and the bay
        MS.noReplan = true;
        for (let tries = 0; tries < 600 && m.items.length < 5; tries++) {
          const x = 30 + rnd() * (BEACH + 70), z = Math.max(-40, Math.min(SIZE + 40, pz - 170 + rnd() * 300));
          if (m.items.every(o => Math.hypot(o.x - x, o.z - z) > 55) && Math.hypot(x - px, z - pz) > 90) m.items.push({ x, z, on: true, air: true });
        }
        const order = []; let cx = px, cz = pz - 60; const left = [...m.items];
        while (left.length) { left.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); const n = left.shift(); order.push(n); cx = n.x; cz = n.z; }
        m.items = order; lanterns.visible = true; m.got = 0;
        RT.sparksAlong([[px, pz], [px, pz - 60], ...order.map(o => [o.x, o.z])], 9, 64, 6);
        const gs = []; let a = { x: px, z: pz - 60 };
        for (const o of order) { if (gs.length < 3) { const dx = o.x - a.x, dz = o.z - a.z, L = Math.hypot(dx, dz) || 1, sd = gs.length % 2 ? 1 : -1; gs.push({ x: (a.x + o.x) / 2 - dz / L * 26 * sd, z: (a.z + o.z) / 2 + dx / L * 26 * sd }); } a = o; }
        RT.setGolden(gs); m.T.next(m); return;
      }
      if (m.veh === 'boat') { // lanterns floating in the bay
        MS.noReplan = true;
        for (let tries = 0; tries < 400 && m.items.length < 4; tries++) {
          const x = BEACH + 30 + rnd() * 130, z = pz - 120 + rnd() * 240;
          if (Math.abs(z - 330) < 16 && x < BEACH + 80 || Math.hypot(x - BEACH - 16, z + 34) < 18) continue;
          if (m.items.every(o => Math.hypot(o.x - x, o.z - z) > 45) && Math.hypot(x - px, z - pz) > 30) m.items.push({ x, z, on: true, water: true });
        }
        const order = []; let cx = px, cz = pz; const left = [...m.items];
        while (left.length) { left.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); const n = left.shift(); order.push(n); cx = n.x; cz = n.z; }
        m.items = order; lanterns.visible = true; m.got = 0;
        RT.sparksAlong([[px, pz], ...order.map(o => [o.x, o.z])], 8, 8, 4);
        const gs = []; for (let t = 0; t < 200 && gs.length < 3; t++) { const x = BEACH + 30 + rnd() * 140, z = pz - 110 + rnd() * 220; if (!(Math.abs(z - 330) < 16 && x < BEACH + 80) && gs.every(g => Math.hypot(g.x - x, g.z - z) > 40) && order.every(o => Math.hypot(o.x - x, o.z - z) > 20)) gs.push({ x, z }); }
        RT.setGolden(gs); m.T.next(m); return;
      }
      for (let tries = 0; tries < 200 && m.items.length < 4; tries++) { const p = midAway(px, pz, 25, 105); if (m.items.every(o => Math.hypot(o.x - p.x, o.z - p.z) > 40)) m.items.push({ x: p.x, z: p.z, on: true }); }
      // visit them nearest first
      const order = []; let cx = px, cz = pz; const left = [...m.items];
      while (left.length) { left.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); const n = left.shift(); order.push(n); cx = n.x; cz = n.z; }
      m.items = order; lanterns.visible = true; m.got = 0;
      let from = { x: px, z: pz }; for (const it of order) { RT.sparksAlong(RT.plan(from, it).pts, 9, 8, 5); from = it; }
      goldenAround(px, pz, 30, 120); m.T.next(m);
    },
    next(m) { const it = m.items.find(i => i.on); if (it && it.air) { target = { x: it.x, z: it.z }; RT.hide(); return; } if (it && it.water) { target = { x: it.x, z: it.z }; RT.show([[S.x, S.z], [it.x, it.z]], m.col); return; } if (it) { target = { x: it.x, z: it.z }; const r = RT.plan(m.got ? { x: px_(), z: pz_() } : { x: S.x, z: S.z }, it, S.mode === 'car' ? S.h : undefined); RT.show(r.pts, m.col); } },
    step(m, dt, ax, az) {
      m.items.forEach((it, i) => { tmpM.compose(tmpP.set(it.x, (it.air ? ALT + 1 : it.water ? .9 : 1.6) + Math.sin(total * 2 + i) * .3, it.z), tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), total), tmpS.setScalar(it.on ? (it.air ? 4.5 : 1.3) : 0)); lanterns.setMatrixAt(i, tmpM); });
      lanterns.instanceMatrix.needsUpdate = true;
      for (const it of m.items) if (it.on && Math.hypot(ax - it.x, az - it.z) < (S.mode === 'car' ? (it.air ? (S.alt > ALT - 8 ? 8 : 0) : it.water ? 5.5 : 4.5) : 2.6)) { it.on = false; m.got++; window.SBFeel.gold(); m.T.next(m); }
      setPop(m.veh === 'plane' && S.alt < 30 ? 'Hold GAS to speed up and take off!' : `${m.lines[1] || 'Collect the festival lanterns.'} ${m.got} of ${m.items.length}`, m.title);
      if (m.got >= m.items.length) return true;
    }
  },
  follow: {
    setup(m) {
      const px = px_(), pz = pz_(); let best = null;
      for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const d = Math.hypot(LINES[i] - px, LINES[j] - pz); if (d > 35 && d < 80 && (!best || rnd() < .3)) best = { i, j }; }
      if (!best) best = { i: lineNear(px), j: Math.max(0, lineNear(pz) - 2) };
      M.chase = { x: LINES[best.i], z: LINES[best.j], axis: rnd() < .5 ? 'x' : 'z', dir: rnd() < .5 ? 1 : -1, v: 10, meter: 0, need: m.need || 6, caught: 0, bumpT: 0 };
      van.visible = true; target = { x: M.chase.x, z: M.chase.z }; goldenAround(px, pz, 30, 100);
    },
    step(m, dt, ax, az) {
      const c = M.chase; chaseStep(c, dt); target = { x: c.x, z: c.z };
      const d = Math.hypot(ax - c.x, az - c.z);
      c.bumpT = Math.max(0, c.bumpT - dt);
      if (S.mode === 'car' && d < 4.6) {
        const dx = S.x - c.x, dz = S.z - c.z, L = Math.hypot(dx, dz) || 1; S.x = c.x + dx / L * 4.6; S.z = c.z + dz / L * 4.6; S.v = Math.max(S.v * .7, 6);
        if (!c.caught && c.bumpT <= 0) { c.meter = Math.min(c.need, c.meter + 2); c.bumpT = .8; S.hop = .25; S.trauma = Math.min(1, (S.trauma || 0) + .5); window.SBFeel.bump(); }
      }
      if (!c.caught) {
        const top = (S.veh === 'sports' || S.veh === 'bike' ? 15 : 10) * (m.fast || 1); c.v = Math.max(5, top - c.meter * .08 * top);
        if (d < 22) c.meter = Math.min(c.need, c.meter + dt * 1.5);
        const pct = Math.round(100 * c.meter / c.need), bars = Math.round(pct / 10);
        setPop(d < 22 ? `Great! Bump it or stay close. ${m.meter || 'Police'}: ${'▮'.repeat(bars)}${'▯'.repeat(10 - bars)} ${pct}%` : `${m.chase || 'Catch the van (red light).'} ${Math.round(d)} m away. ${m.meter || 'Police'}: ${pct}%`, m.title);
        if (c.meter >= c.need) { c.caught = total; c.v = 0; if (!m.noPolice) police.visible = true; police.position.set(c.x + (c.axis === 'x' ? -9 * c.dir : 3), 0, c.z + (c.axis === 'z' ? -9 * c.dir : 3)); police.rotation.y = van.rotation.y; setPop(m.caughtMsg || 'Got them! The police are here.'); }
      } else if (total - c.caught > 1.8) return true;
      if (police.visible) { const f = Math.sin(total * 18) > 0; sirenR.visible = f; sirenB.visible = !f; }
    }
  },
  passenger: {
    setup(m) {
      const a = midAway(px_(), pz_(), 60, 140); m.a = { x: a.x + (a.axis === 'z' ? 4.5 : 0), z: a.z + (a.axis === 'x' ? 4.5 : 0) };
      npc.visible = true; npc.position.set(m.a.x, .3, m.a.z); m.phase = 'pick'; m.li = 0; m.lt = 0;
      target = { ...m.a }; routeTo(a.x, a.z);
    },
    step(m, dt, ax, az) {
      if (m.phase === 'pick') {
        npc.rotation.y = Math.atan2(S.x - m.a.x, S.z - m.a.z) + Math.PI;
        const d = Math.hypot(ax - m.a.x, az - m.a.z);
        if (d < 9 && S.mode === 'car' && S.v < 6) { npc.visible = false; m.phase = 'ride'; const b = m.toSea ? { x: LINES[N], z: Math.max(30, Math.min(SIZE - 30, m.a.z + (m.a.z < SIZE / 2 ? 1 : -1) * (90 + rnd() * 60))) } : nodeAway(m.a.x, m.a.z, 120, 230); target = b; RT.clearSparks(); routeTo(b.x, b.z); window.SBFeel.gold(); }
        else setPop(d < 25 ? `Slow down next to ${m.who || 'them'}.` : (m.lines[0] || 'Pick up your passenger.'), m.title);
      } else {
        m.lt += dt; const talk = m.talk || [];
        if (talk.length && m.lt > 6.5 && m.li < talk.length - 1) { m.li++; m.lt = 0; }
        setPop(talk.length ? talk[m.li] : 'Drive to the ring.', `${m.who || 'Your passenger'} says`);
        if (Math.hypot(ax - target.x, az - target.z) < 9) return true;
      }
    }
  },
  parking: {
    setup(m) {
      const p = midAway(px_(), pz_(), 90, 200), off = 3.3; m.bay = { x: p.x + (p.axis === 'z' ? off : 0), z: p.z + (p.axis === 'x' ? off : 0), axis: p.axis };
      bay.visible = true; bay.position.set(m.bay.x, .32, m.bay.z); bay.rotation.y = p.axis === 'z' ? 0 : Math.PI / 2; m.still = 0; m.tol = m.tight ? 2.5 : 3.4; bay.scale.setScalar(m.tight ? .78 : 1);
      target = { x: m.bay.x, z: m.bay.z }; routeTo(m.bay.x, m.bay.z);
    },
    step(m, dt, ax, az) {
      const d = Math.hypot(ax - m.bay.x, az - m.bay.z);
      bay.userData.fill.material.opacity = d < m.tol ? .55 + Math.sin(total * 10) * .2 : .3;
      if (S.mode === 'car' && d < m.tol && Math.abs(S.v) < 1.2) m.still += dt; else m.still = 0;
      if (d < 20) setPop(S.v > 1.2 ? 'Let go of GAS to roll to a stop inside the box.' : 'Nearly… stop inside the box.', m.title);
      if (m.still > .5) return true;
    }
  },
  photo: {
    setup(m) {
      if (m.veh === 'buggy') { // a lookout on the sand, next to one of the beach landmarks
        const sand = [[BEACH - 10, 120], [BEACH - 10, 182], [BEACH - 9, 250], [BEACH - 9, 300], [BEACH - 10, 30], [BEACH - 10, 395]].map(([x, z]) => ({ x, z })).filter(p => clearSpot(p.x, p.z, 3));
        sand.sort((a, b) => Math.hypot(b.x - px_(), b.z - pz_()) - Math.hypot(a.x - px_(), a.z - pz_()));
        const p = sand[Math.floor(rnd() * Math.min(3, sand.length))]; target = { ...p }; m.still = 0;
        const r = RT.plan({ x: S.x, z: S.z }, { x: LINES[N], z: p.z }, S.h); const pts = [...r.pts, [p.x, p.z]]; RT.show(pts, m.col); RT.sparksAlong(pts); RT.goldenNear(r.pts, { x: S.x, z: S.z });
        return;
      }
      const spots = [{ x: LINES[N], z: 96 }, { x: LINES[N], z: 210 }, { x: LINES[N], z: 300 }, { x: LINES[N], z: 20 }, { x: LINES[6], z: LINES[2] }, { x: LINES[3], z: LINES[6] }, { x: LINES[1], z: LINES[3] }];
      spots.sort((a, b) => Math.hypot(b.x - px_(), b.z - pz_()) - Math.hypot(a.x - px_(), a.z - pz_()));
      const p = spots[Math.floor(rnd() * 3)]; target = { ...p }; routeTo(p.x, p.z); m.still = 0;
    },
    step(m, dt, ax, az) {
      const d = Math.hypot(ax - target.x, az - target.z);
      if (d < 9) { setPop(m.veh === 'buggy' ? 'Stop on the sand for the photo.' : 'Stop here for the photo.', m.title); if (Math.abs(S.v) < 2.2 || S.mode === 'foot') { m.still += dt; if (m.still > .3 && !S.snap) { S.snap = true; return 'snap'; } } }
    }
  },
  lamprun: {
    setup(m) {
      const NL = m.n || 6, b = m.prom ? { x: LINES[N], z: pz_() < SIZE / 2 ? SIZE - 20 : 20 } : nodeAway(px_(), pz_(), 160, 260); target = { ...b }; const pts = routeTo(b.x, b.z, true, true);
      // dark street lamps along the way (6, or more on harder days)
      let total = 0; for (let s = 0; s < pts.length - 1; s++) total += Math.hypot(pts[s + 1][0] - pts[s][0], pts[s + 1][1] - pts[s][1]);
      m.lamps = []; let acc = 0, k = 1;
      for (let s = 0; s < pts.length - 1 && m.lamps.length < NL; s++) {
        const [x0, z0] = pts[s], [x1, z1] = pts[s + 1], L = Math.hypot(x1 - x0, z1 - z0);
        while (k <= NL && acc + L >= total * k / (NL + 1)) { const t = (total * k / (NL + 1) - acc) / L, nx = -(z1 - z0) / L, nz = (x1 - x0) / L; m.lamps.push({ x: x0 + (x1 - x0) * t + nx * 6.2, z: z0 + (z1 - z0) * t + nz * 6.2, rx: x0 + (x1 - x0) * t, rz: z0 + (z1 - z0) * t, on: false }); k++; }
        acc += L;
      }
      lamps.post.visible = lamps.head.visible = true; lamps.post.count = lamps.head.count = m.lamps.length;
      m.lamps.forEach((l, i) => { tmpM.makeTranslation(l.x, .3, l.z); lamps.post.setMatrixAt(i, tmpM); tmpM.makeTranslation(l.x - .9, 5.4, l.z); lamps.head.setMatrixAt(i, tmpM); lamps.head.setColorAt(i, new THREE.Color('#3b3552')); });
      lamps.post.instanceMatrix.needsUpdate = true; lamps.head.instanceMatrix.needsUpdate = true; lamps.head.instanceColor.needsUpdate = true;
      m.got = 0;
    },
    step(m, dt, ax, az) {
      m.lamps.forEach((l, i) => { if (!l.on && Math.hypot(ax - l.rx, az - l.rz) < 8) { l.on = true; m.got++; lamps.head.setColorAt(i, new THREE.Color('#ffe08a')); lamps.head.instanceColor.needsUpdate = true; window.SBFeel.gold(); } });
      setPop(`${m.lines[1] || 'Drive past the street lamps to switch them on.'} ${m.got} of ${m.lamps.length}`, m.title);
      const nxt = m.lamps.find(l => !l.on);
      target = nxt ? { x: nxt.rx, z: nxt.rz } : target;
      if (!nxt) return true;
    }
  },
  finale: {
    setup(m) {
      // the festival parade: past every landmark you lit, nearest first
      const gates = LMK.list.map((L, i) => ({ i, x: Math.min(L.view.c[0], LINES[N]), z: L.view.c[2] }));
      const order = []; let cx = px_(), cz = pz_(); const left = [...gates];
      while (left.length) { left.sort((a, b) => Math.hypot(a.x - cx, a.z - cz) - Math.hypot(b.x - cx, b.z - cz)); const n = left.shift(); order.push(n); cx = n.x; cz = n.z; }
      m.gates = order; m.k = 0; m.labels = []; m.T.next(m);
    },
    next(m) { const g = m.gates[m.k]; if (!g) return; target = { x: g.x, z: g.z }; RT.clearSparks(); routeTo(g.x, g.z, true, false); },
    step(m, dt, ax, az) {
      const g = m.gates[m.k];
      if (g && Math.hypot(ax - g.x, az - g.z) < 12) {
        const L = LMK.list[g.i]; FW.show(L.center.x, L.center.y, L.center.z, 3, 16);
        const lab = signSprite((m.lmLabels && m.lmLabels[g.i]) || L.name, '#ff2fa8', 6); lab.visible = true; lab.position.set(L.center.x, L.center.y + L.size * .25 + 4, L.center.z); m.labels.push(lab);
        m.k++; window.SBFeel.done(); m.T.next(m);
      }
      setPop(`${m.k} of ${m.gates.length} places. ${m.k < m.gates.length ? 'Follow the parade route!' : ''}`, m.title);
      if (m.k >= m.gates.length) return true;
    }
  }
};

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

let onDone = null;
function startMission(def, cb) {
  clearActors(); cruising = false; busy = false; onDone = cb;
  MS = Object.assign({ col: '#ff2fa8', lines: [], title: '' }, def);
  const T = TYPES[MS.type]; MS.T = T;
  beamMat.color.set(MS.col); ring.material.color.set(MS.col); arrow.material.color.set(MS.col);
  $('pop').style.background = MS.col;
  setPop(MS.lines[0] || '', MS.title, MS.tag || '');
  const want = MS.veh || 'car';
  if (MS.type !== 'arrival' && (want !== S.veh || S.mode === 'foot' && want !== 'car')) {
    const x = px_(), z = pz_();
    if (want === 'boat') setRide('boat', BEACH + 18, Math.max(0, Math.min(SIZE, z)), -Math.PI / 2);
    else if (want === 'plane') setRide('plane', PLANE_X, Math.max(60, Math.min(SIZE, z)), 0);
    else if (S.veh === 'boat' || S.veh === 'plane' || x > PROM - 1) setRide(want, LINES[N] + 3.3, Math.max(0, Math.min(SIZE, z)), 0);
    else setRide(want, x, z, S.mode === 'car' ? S.h : S.ph);
    if (want !== 'car') flashMsg(`Today you ride ${VEH[want].name}!`);
  }
  T.setup(MS);
  if (MS.tod || tod !== (todMode === 'auto' ? clockTod() : todMode)) worldTodIfFree();   // some missions happen at night or at sunset
  mt = 0; syncButtons(); hud();
}
function cruise(text) {
  clearActors(); const hadTod = MS && MS.tod; MS = null; cruising = true; busy = false; if (hadTod) worldTodIfFree();
  cruiseText = text || 'Cruise the bay. Your lights stay on.'; cruiseCarHint = /GET IN/.test(cruiseText) && !(S.mode === 'car' && S.veh === 'car'); cruiseT = 0; lastCruisePop = '';
  $('pop').style.background = '#3a2a6e'; setPop(cruiseText, 'FREE DRIVE', 'TODAY IS DONE'); spawnStars(); beamMat.color.set('#ffcf3f'); ring.material.color.set('#ffcf3f'); arrow.material.color.set('#ffcf3f'); if (busWaiting) { busWaiting = false; setTimeout(() => showUnlock(BONUS.find(b => b.id === 'bus')), 1500); }
  syncButtons(); hud();
}
function missionStep(dt, ax, az) {
  if (!MS || busy) return;
  if (!$('menuSheet').hidden) return;
  mt += dt;
  const r = MS.T.step(MS, dt, ax, az);
  if (r === 'snap') return;   // the photo is taken right after the next frame is drawn
  if (r) finish();
}
function finish(photo) {
  busy = true; S.stopping = false; window.SBFeel.done(); syncButtons();
  const res = { type: MS.type, secs: mt, sparks: RT.got, gold: RT.gotG, goldTotal: RT.goldTotal, photo };
  const m = MS; MS = null;
  setTimeout(() => { clearActors(); if (m.labels) m.labels.forEach(l => { l.visible = false; }); if (onDone) onDone(res); }, 700);
}

// ---------- HUD ----------
let HUD = { name: 'Sunset Bay', saved: 0, goal: 0, day: 1, days: 30, wait: 0, unit: '', unitS: '' };
function hud() {
  setTimeout(hudWatch);
  $('goalLbl').textContent = HUD.name;
  $('barFill').style.width = (HUD.goal ? Math.min(100, 100 * HUD.saved / HUD.goal) : 0) + '%';
  const mo = n => HUD.unit + fmtN(n) + HUD.unitS;
  $('savedLbl').textContent = HUD.goal ? `${mo(HUD.saved)} of ${mo(HUD.goal)} saved${HUD.wait ? ` · ${mo(HUD.wait)} waiting for a tick` : ''}` : 'Your savings light up the city';
  $('dayLbl').textContent = HUD.goal ? `DAY ${Math.min(HUD.day, HUD.days)} OF ${HUD.days}` : 'WELCOME';
  $('sparkLbl').textContent = MS ? `✦ ${RT.got}   ★ ${RT.gotG}/${RT.goldTotal}` : '';
}
// The top bar folds into a thin progress strip after 12 s. It opens again when the savings change, or on a tap.
// the top bar only shows for a few seconds when something new happens, then fades away (tap the map to see it again)
let hudKey = '', hudT = 0;
function hudShow(ms) { const h = $('hud'); h.classList.remove('away'); clearTimeout(hudT); hudT = setTimeout(() => { h.classList.add('away', 'thin'); }, ms); }
function hudOpen() { $('hud').classList.remove('thin'); try { placeUnderHud(); } catch (e) { } hudShow(7000); }
function hudWatch() { const k = [HUD.name, HUD.saved, HUD.goal, HUD.day, HUD.wait].join('|'); if (k !== hudKey) { hudKey = k; hudOpen(); } }
$('hud').addEventListener('click', hudOpen); $('mapc').addEventListener('click', hudOpen);
// Menu, map and GET OUT sit just under the top bar, which grows and shrinks (mission note, folding).
// Sideways phones use their own fixed row layout from the CSS instead.
const sideways = matchMedia('(orientation:landscape) and (max-height:560px)');
function placeUnderHud() {
  const els = [$('menuBtn'), $('mapc'), $('carBtn')];
  if (sideways.matches) { [...els, $('flashMsg')].forEach(e => { e.style.top = ''; }); return; }
  const hr = $('hud').getBoundingClientRect(); if (!hr.height) return;
  const m = $('menuBtn'); m.style.top = '100px'; const f = m.getBoundingClientRect().top / 100 || 1;   // tablets draw these bigger (zoom)
  const top = hr.bottom + 10, mapH = $('mapc').getBoundingClientRect().height || 92 * f;
  m.style.top = $('mapc').style.top = (top / f) + 'px';
  $('carBtn').style.top = ((top + mapH + 12) / f) + 'px';
  // short yellow messages appear under the map and buttons, never on the bar
  const cb = $('carBtn').getBoundingClientRect(), below = Math.max(top + mapH, cb.height ? cb.bottom : 0) + 12;
  $('flashMsg').style.top = (below / f) + 'px';
}
new ResizeObserver(placeUnderHud).observe($('hud'));
addEventListener('resize', placeUnderHud); sideways.addEventListener('change', placeUnderHud);
const fmtN = n => { const r = Math.round(n * 100) / 100; return r.toLocaleString('en-GB', Number.isInteger(r) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };

// ---------- time of day: follows the clock, the light-up is always at dusk ----------
const TOD = {
  day: { a: '#2f8fe0', b: '#7cc8ff', c: '#d8f1ff', fog: '#bfe6ff', sun: '#fff4d6', si: 2.4, hemi: ['#dff3ff', '#6b8f5a', 1.2], fill: .7, sea: '#2fb3d6', win: 0, disk: false, exp: 1.0, n: 0 },
  sunset: { a: '#3b2a7a', b: '#ff6f91', c: '#ffb36b', fog: '#ff9a8a', sun: '#ffd27a', si: 2.2, hemi: ['#ffb9a0', '#4a3170', 1.0], fill: 1.1, sea: '#3fa6d0', win: .25, disk: '#ffe08a', exp: 1.05, n: .35 },
  dusk: { a: '#140f45', b: '#6a2c8f', c: '#ff7a6b', fog: '#6a3a86', sun: '#ffb38a', si: .9, hemi: ['#a58cff', '#2a1640', .95], fill: .7, sea: '#3a56b8', win: .9, disk: '#ffd9a0', exp: 1.1, n: .85 },
  night: { a: '#0b0a26', b: '#2a1a5e', c: '#b03a9a', fog: '#4a2a7a', sun: '#8fa0ff', si: .45, hemi: ['#7a6cff', '#1a0f30', 1.0], fill: .6, sea: '#3a5fd0', win: 1.4, disk: '#f4f0ff', exp: 1.15, n: 1 }
};
let todMode = localStorage.getItem('sg-sunset-tod') || 'auto', tod = 'sunset', todNight = .35;
function clockTod() { const h = new Date().getHours() + new Date().getMinutes() / 60; return h >= 6.5 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'sunset' : 'night'; }
function setTod(k) {
  const t = TOD[k]; tod = k; todNight = t.n;
  skyMat.uniforms.a.value.set(t.a); skyMat.uniforms.b.value.set(t.b); skyMat.uniforms.c.value.set(t.c);
  scene.fog.color.set(t.fog); sun.color.set(t.sun); sun.intensity = t.si;
  hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2]; fill.intensity = t.fill;
  const su = seaMat.uniforms; su.deep.value.set(t.sea).multiplyScalar(.62); su.shallow.value.set(t.sea).lerp(new THREE.Color('#2fd6c4'), t.n > .5 ? .2 : .5); su.skyc.value.set(t.c); su.sunc.value.set(t.disk || t.sun).multiplyScalar(t.disk ? 1 - .6 * t.n : .6);
  if (bloom) { bloom.strength = .12 + .3 * t.n; bloom.threshold = 1.05 - .22 * t.n; }
  updateEnv(); carNight(k); bMat.emissiveIntensity = t.win; ren.toneMappingExposure = t.exp;
  skyMat.uniforms.cc.value.set({ day: '#ffffff', sunset: '#ffc9b0', dusk: '#b77ab8', night: '#3b2d6e' }[k]); skyMat.uniforms.night.value = t.n > .5 ? t.n : 0;
  lampHeadMat.color.set(t.n > .5 ? '#ffd27a' : '#f2eee8').multiplyScalar(t.n > .5 ? 2.2 : 1); shopMat.emissiveIntensity = .15 + t.win * .9;
  skyMat.uniforms.ss.value = t.disk ? 1 : 0; if (t.disk) skyMat.uniforms.sc.value.set(t.disk);
}
function worldTod() { setTod(MS && MS.tod ? MS.tod : todMode === 'auto' ? clockTod() : todMode); document.querySelectorAll('#todSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === todMode)); }

// ---------- input ----------
const pad = { steer: 0, gas: false };
function holdBtn(el, on, off) {
  el.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); el.setPointerCapture(e.pointerId); on(e); el.classList.add('on'); });
  const end = e => { if (e.pointerType === 'touch') return; off(); el.classList.remove('on'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
}
holdBtn($('gasBtn'), () => pad.gas = true, () => pad.gas = false);
// one steering pad: left half steers left, right half steers right, slide across without lifting
const sp = $('steerPad');
function steerFrom(e) { const r = sp.getBoundingClientRect(); pad.steer = e.clientX < r.left + r.width / 2 ? -1 : 1; $('lBtn').classList.toggle('on', pad.steer < 0); $('rBtn').classList.toggle('on', pad.steer > 0); }
sp.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; e.preventDefault(); sp.setPointerCapture(e.pointerId); steerFrom(e); });
sp.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' && sp.hasPointerCapture(e.pointerId)) steerFrom(e); });
const steerEnd = e => { if (e && e.pointerType === 'touch') return; pad.steer = 0; $('lBtn').classList.remove('on'); $('rBtn').classList.remove('on'); };
sp.addEventListener('pointerup', steerEnd); sp.addEventListener('pointercancel', steerEnd); sp.addEventListener('lostpointercapture', steerEnd);
function touchCtl(e) {
  // A finger on an open panel or the start screen is for scrolling and tapping it, never for driving.
  if (e.target.closest && e.target.closest('.sheet,.startIn,.start')) { if (pad.steer || pad.gas) releaseAll(); return; }
  const box = el => { if (el.hidden || el.closest('[hidden]')) return null; const r = el.getBoundingClientRect(); return r.width ? r : null; };
  const inB = (r, t, p) => r && t.clientX >= r.left - p && t.clientX <= r.right + p && t.clientY >= r.top - p && t.clientY <= r.bottom + p;
  const rs = box(sp), rg = box($('gasBtn'));
  let steer = 0, gas = false;
  for (const t of e.touches) {
    if (inB(rs, t, 14)) steer = t.clientX < rs.left + rs.width / 2 ? -1 : 1;
    else if (inB(rg, t, 14)) gas = true;
  }
  pad.steer = steer; pad.gas = gas;
  $('lBtn').classList.toggle('on', steer < 0); $('rBtn').classList.toggle('on', steer > 0); $('gasBtn').classList.toggle('on', gas);
  if (e.type !== 'touchend' && e.type !== 'touchcancel' && e.cancelable && [...e.changedTouches].some(t => inB(rs, t, 14) || inB(rg, t, 14))) e.preventDefault();
}
['touchstart', 'touchmove', 'touchend', 'touchcancel'].forEach(n => document.addEventListener(n, touchCtl, { passive: false }));
const keys = {};
function releaseAll() { pad.steer = 0; pad.gas = false; for (const k in keys) keys[k] = false; ['lBtn', 'rBtn', 'gasBtn'].forEach(i => $(i).classList.remove('on')); }
addEventListener('blur', releaseAll); addEventListener('pagehide', releaseAll);
// keep the screen on while you play: Wake Lock, or a tiny silent looping video on older phones; a tip if neither works
let awLock = null, awVideo = null, awWanted = false, awHow = '', awTipped = false;
async function awake() {
  awWanted = true;
  if ('wakeLock' in navigator) {
    try { if (!awLock && document.visibilityState === 'visible') { awLock = await navigator.wakeLock.request('screen'); awLock.addEventListener('release', () => { awLock = null; }); } awHow = 'lock'; return; } catch (e) { awLock = null; }
  }
  try {
    if (!awVideo) { awVideo = document.createElement('video'); awVideo.src = 'keepawake.mp4'; awVideo.muted = true; awVideo.loop = true; awVideo.setAttribute('playsinline', ''); awVideo.setAttribute('muted', ''); awVideo.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:0;top:0'; document.body.appendChild(awVideo); }
    await awVideo.play(); awHow = 'video';
  } catch (e) {
    awHow = 'none';
    if (!awTipped) { awTipped = true; setTimeout(() => flashMsg('Tip: turn off auto-lock in your settings for a while, so the screen stays on.', 6000), 2500); }
  }
}
// after the screen comes back: ask again (the browser drops the lock when you leave), and retry the video on the next tap
document.addEventListener('pointerdown', () => { if (awWanted && awHow !== 'lock' && awVideo && awVideo.paused) awake(); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { releaseAll(); window.SBFeel.pause(); } else { window.SBFeel.resume(); clock.getDelta(); worldTodIfFree(); if (awWanted) awake(); } });
addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input')) return; keys[e.code] = true; if (e.code === 'KeyE') toggleCar(); });
addEventListener('keyup', e => { keys[e.code] = false; });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
let lastTouchEnd = 0;   // iOS Safari zooms on a quick second tap even with user-scalable=no
document.addEventListener('touchend', e => { const n = Date.now(); if (n - lastTouchEnd < 350 && !e.target.closest('.card,.startIn,input,button')) e.preventDefault(); lastTouchEnd = n; }, { passive: false });

function getOut() { S.mode = 'foot'; S.v = 0; S.stopping = false; if (S.veh === 'boat') { S.px = BEACH - 3; S.pz = S.z; S.ph = Math.PI / 2; S.camYaw = S.ph; S.walkT = 0; me.visible = true; syncButtons(); return; } S.px = S.x + Math.cos(S.h) * -2.6; S.pz = S.z - Math.sin(S.h) * -2.6; S.ph = S.h; S.camYaw = S.h; S.py = 0; S.walkT = 0; me.visible = true; syncButtons(); }
function toggleCar() {
  if (busy) return;
  if (S.mode === 'car') { if (S.veh === 'plane') return; if (S.veh === 'boat' && S.x > BEACH + 16) { flashMsg('Steer to the beach first'); return; } if (Math.abs(S.v) > 1.5) { S.stopping = true; syncButtons(); return; } getOut(); }   // moving: the car stops by itself, then you get out
  else { if (Math.hypot(S.px - S.x, S.pz - S.z) > (S.veh === 'boat' ? 9 : 6)) return; S.mode = 'car'; me.visible = false; syncButtons(); }
}
$('carBtn').onclick = toggleCar;
function syncButtons() {
  const near = S.mode === 'foot' && Math.hypot(S.px - S.x, S.pz - S.z) < (S.veh === 'boat' ? 9 : 6);
  $('carBtn').textContent = S.mode === 'car' ? (S.stopping ? 'STOPPING…' : S.veh === 'boat' ? 'STEP OFF' : 'GET OUT') : (near ? 'GET IN' : S.veh === 'car' ? 'CAR' : 'RIDE');
  $('carBtn').hidden = S.mode === 'car' && (S.veh === 'plane' || S.veh === 'boat' && S.x > BEACH + 16);
  $('carBtn').style.opacity = S.mode === 'foot' && !near ? .45 : 1;
  $('gasBtn').textContent = S.mode === 'car' ? 'GAS' : 'WALK';
}

// ---------- collisions ----------
function collide(x, z, r, car, SL = solids, CL = circles) {
  let hit = false, nx = 0, nz = 0;
  for (const b of SL) {
    if (x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue;
    const cx = Math.max(b.x0, Math.min(x, b.x1)), cz = Math.max(b.z0, Math.min(z, b.z1));
    let dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d < 1e-4) {
        const opts = [[b.x0 - r - x, 0], [b.x1 + r - x, 0], [0, b.z0 - r - z], [0, b.z1 + r - z]].sort((p, q) => Math.abs(p[0] + p[1]) - Math.abs(q[0] + q[1]));
        x += opts[0][0]; z += opts[0][1];
      } else { x = cx + dx / d * r; z = cz + dz / d * r; nx += dx / d; nz += dz / d; }
      hit = true;
    }
  }
  for (const c of CL) {
    const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz), m = (car ? 1.2 : r) + c.r;
    if (d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; hit = true; nx += dx / d; nz += dz / d; }
  }
  const nl = Math.hypot(nx, nz) || 1; return { x, z, hit, nx: nx / nl, nz: nz / nl };
}

// in the water: the pier and the lighthouse rock
const PLANE_X = BEACH + 92;   // the seaplane waits on the water, clear of the pier
const W_SOLIDS = [{ x0: BEACH - 16, x1: BEACH + 72.5, z0: 325, z1: 335 }, { x0: BEACH + 59.5, x1: BEACH + 72.5, z0: 323, z1: 337 }], W_CIRCLES = [{ x: BEACH + 16, z: -34, r: 10.5 }];

// ---------- switching rides ----------
function setRide(kind, x, z, h, keepFoot) {
  for (const k in RIDES) RIDES[k].visible = k === kind;
  S.veh = kind; S.alt = 0; S.x = x; S.z = z; S.h = h; S.v = 0; S.ch = h; S.yr = 0; S.steer = 0; S.stopping = false; S.cy = 0;
  if (!keepFoot) { S.mode = 'car'; me.visible = false; }
  ride.position.set(x, 0, z); ride.rotation.set(0, h, 0); S.camCut = true; syncButtons();
}
function parkCar(x, z, h) { if (x === undefined) { parked.visible = false; return; } parked.visible = true; parked.position.set(x, 0, z); parked.rotation.y = h; }
function fade(fn) { const f = $('fade'); f.hidden = false; f.classList.add('on'); setTimeout(() => { fn(); f.classList.remove('on'); setTimeout(() => f.hidden = true, 380); }, 380); }
// back to the yellow car where you are (from the boat: on the beach road)
function backToCar() {
  if (S.veh === 'car' && !parked.visible) return;
  if (parked.visible && S.veh === 'boat') { const p = parked.position, h = parked.rotation.y; parkCar(); setRide('car', p.x, p.z, h, S.mode === 'foot'); return; }
  parkCar();
  const x = S.mode === 'foot' ? S.px : S.x, z = S.mode === 'foot' ? S.pz : S.z;
  if (S.veh === 'boat' || S.veh === 'plane' || x > PROM - 1) setRide('car', LINES[N] + 3.3, Math.max(0, Math.min(SIZE, z)), 0); else setRide('car', x, z, S.h);
}

// ---------- minimap ----------
const mapBase = document.createElement('canvas'); const MS_ = 2;
mapBase.width = (BEACH + 60) * MS_; mapBase.height = (SIZE + 160) * MS_;
const MAPZ = 80;
(() => {
  const x = mapBase.getContext('2d');
  x.fillStyle = '#78b86a'; x.fillRect(0, 0, mapBase.width, mapBase.height);
  x.fillStyle = '#4a4258'; x.fillRect(0, MAPZ * MS_, SIZE * MS_, SIZE * MS_);
  x.fillStyle = '#f6e3d3'; x.fillRect(SIZE * MS_, 0, (PROM - SIZE) * MS_, mapBase.height);
  x.fillStyle = '#f2d7c2';
  for (let bi = 0; bi < N; bi++) for (let bj = 0; bj < N; bj++) x.fillRect((ROAD + bi * CELL) * MS_, (ROAD + bj * CELL + MAPZ) * MS_, BLOCK * MS_, BLOCK * MS_);
  x.fillStyle = '#ff9cc0'; for (const b of solids) x.fillRect(b.x0 * MS_, (b.z0 + MAPZ) * MS_, (b.x1 - b.x0) * MS_, (b.z1 - b.z0) * MS_);
  x.fillStyle = '#7fd38a'; for (const p of parks) x.fillRect((p.x - 19) * MS_, (p.z - 19 + MAPZ) * MS_, 38 * MS_, 38 * MS_);
  x.fillStyle = '#ffe2a6'; x.fillRect(PROM * MS_, 0, (BEACH - PROM) * MS_, mapBase.height);
  x.fillStyle = '#2fb3d6'; x.fillRect(BEACH * MS_, 0, 60 * MS_, mapBase.height);
})();
const mctx = $('mapc').getContext('2d');
function drawMap(px, pz, heading) {
  const W = 184, z = 1.1; mctx.save(); mctx.clearRect(0, 0, W, W);
  mctx.beginPath(); mctx.arc(W / 2, W / 2, W / 2, 0, 7); mctx.clip();
  mctx.fillStyle = '#78b86a'; mctx.fillRect(0, 0, W, W);
  mctx.translate(W / 2, W / 2); mctx.scale(z, z);
  mctx.fillStyle = '#2fb3d6'; mctx.fillRect((BEACH - px) * MS_, -4000, 8000, 8000);
  mctx.fillStyle = '#ffe2a6'; mctx.fillRect((PROM - px) * MS_, -4000, (BEACH - PROM) * MS_, 8000);
  mctx.drawImage(mapBase, -px * MS_, -(pz + MAPZ) * MS_);
  const lim = W / 2 / z - 8, clampP = (x, y) => { const L = Math.hypot(x, y); return L > lim ? [x * lim / L, y * lim / L] : [x, y]; };
  // landmarks: gold when lit, grey when dark
  for (const L of LMK.list) { const [x, y] = clampP((L.o.x - px) * MS_, (L.o.z - pz) * MS_); mctx.fillStyle = L.complete ? '#ffcf3f' : L.lit > 0 ? '#ff9fd0' : '#6b6280'; mctx.beginPath(); mctx.arc(x, y, 5, 0, 7); mctx.fill(); }
  for (const [bx, bz, col, tc, l] of [[GAR.x, GAR.z, '#ff2fa8', '#fff', 'G'], [BANK.x, BANK.z, '#ffcf3f', '#2a1240', 'B'], [TREAT.x, TREAT.z, '#8ad6c9', '#2a1240', 'T']]) {   // Garage, Bank, treat stand: always on the map
    const [gx, gy] = clampP((bx - px) * MS_, (bz - pz) * MS_); mctx.fillStyle = col; mctx.strokeStyle = '#fff'; mctx.lineWidth = 2; mctx.beginPath(); mctx.roundRect(gx - 8, gy - 8, 16, 16, 4); mctx.fill(); mctx.stroke();
    mctx.fillStyle = tc; mctx.font = '700 12px DMS, sans-serif'; mctx.textAlign = 'center'; mctx.textBaseline = 'middle'; mctx.fillText(l, gx, gy + 1); }
  if (cruising) for (const st of stars) if (st.on) { const [x, y] = clampP((st.x - px) * MS_, (st.z - pz) * MS_); mctx.fillStyle = '#ffe9a0'; mctx.strokeStyle = '#ff8a00'; mctx.lineWidth = 2; mctx.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.6 : 6, a = i / 10 * Math.PI * 2 - Math.PI / 2; i ? mctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : mctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } mctx.closePath(); mctx.fill(); mctx.stroke(); }
  for (const g of RT.golds) if (g.on) { const [x, y] = clampP((g.x - px) * MS_, (g.z - pz) * MS_); mctx.fillStyle = '#ffcf3f'; mctx.strokeStyle = '#2a1240'; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(x, y, 5, 0, 7); mctx.fill(); mctx.stroke(); }
  if (target) {
    const [tx, tz] = clampP((target.x - px) * MS_, (target.z - pz) * MS_);
    mctx.fillStyle = beamMat.color.getStyle(); mctx.strokeStyle = '#fff'; mctx.lineWidth = 3; mctx.beginPath(); mctx.arc(tx, tz, 9, 0, 7); mctx.fill(); mctx.stroke();
  }
  mctx.rotate(-heading); mctx.fillStyle = '#ffcf3f'; mctx.strokeStyle = '#fff'; mctx.lineWidth = 3; mctx.beginPath(); mctx.moveTo(0, -11); mctx.lineTo(8, 9); mctx.lineTo(0, 4); mctx.lineTo(-8, 9); mctx.closePath(); mctx.fill(); mctx.stroke();
  mctx.restore();
}

// ---------- the light-up: one scene, always at dusk ----------
let CIN = null;   // { look, cam, t, ... }
const cinPos = new THREE.Vector3(), cinLook = new THREE.Vector3();
function flyTo(L, dur = 1.4) {
  const c = L.view.c, l = L.view.l;
  CIN = { L, t: 0, dur, fromP: camPos.clone(), fromL: camLook.clone(), toP: new THREE.Vector3(c[0], c[1], c[2]), toL: new THREE.Vector3(l[0], l[1], l[2]) };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
function screenOf(v) { const p = v.clone().project(cam); return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight]; }
let lit = { total: 0, ready: 0 };
function setLights(total, ready = 0) { lit = { total, ready }; LMK.setUnits(total, ready); }
/* from/to: lit units before and after. ready: of `to`, how many are waiting for a tick. */
async function lightUp({ from, to, ready = 0, amt, unit = HUD.unit, unitS = HUD.unitS, note = '', welcome = false, title = '', party = false }) {
  busy = true; releaseAll(); clearActors(); setTod('dusk');
  const lu = $('lu'); lu.hidden = false; lu.classList.remove('done'); $('luAmt').textContent = ''; $('luTitle').textContent = ''; $('luNote').textContent = '';
  document.body.classList.add('cine');
  let L = LMK.at(Math.max(0, from + .001)); flyTo(L);
  await wait(1300);
  // 1. the day's coins count up big, in gold
  if (amt !== undefined) {
    // whole steps only (halves in Grown-up), so no in-between number like 1.94 ever shows
    const steps = 18, st = amt % 1 ? .5 : 1; for (let k = 1; k <= steps; k++) { $('luAmt').textContent = `+${unit}${fmtN(Math.max(st, Math.round(amt * k / steps / st) * st))}${unitS}`; window.SBFeel.tick(k / steps); await wait(45); }
    $('luAmt').textContent = `+${unit}${fmtN(amt)}${unitS}`; $('luAmt').classList.add('pop');
  }
  await wait(500);
  // 2. coins fly out of the jar into the landmark, and each one switches bulbs on
  const delta = to - from, coins = Math.max(3, Math.min(10, Math.round(delta * 3)));
  let cur = from;
  for (let k = 1; k <= coins; k++) {
    const next = from + delta * k / coins, Lk = LMK.at(Math.max(0, next - .001));
    if (Lk !== L) { L = Lk; flyTo(L, 1.1); await wait(1100); }
    const [sx, sy] = screenOf(L.center);
    const coin = document.createElement('i'); coin.className = 'coin'; lu.appendChild(coin);
    const jar = $('luJar').getBoundingClientRect(); coin.style.left = (jar.left + jar.width / 2) + 'px'; coin.style.top = (jar.top + 6) + 'px';
    requestAnimationFrame(() => { coin.style.transform = `translate(${sx - jar.left - jar.width / 2}px, ${sy - jar.top - 6}px) scale(.5)`; coin.style.opacity = '.2'; });
    await wait(420);
    coin.remove();
    const wasComplete = L.complete;
    LMK.setUnits(next, Math.max(0, ready - (to - next)), [cur, next]); window.SBFeel.light(k / coins);
    await wait(140); LMK.setUnits(next, Math.max(0, ready - (to - next)));
    cur = next;
    if (!wasComplete && L.complete) { // a whole place is back
      FW.show(L.center.x, L.center.y, L.center.z, 3, 14); window.SBFeel.done();
      $('luTitle').textContent = `${L.name} IS BACK!`; await wait(1400);
      const d = L.district, all = LMK.list.filter(x => x.district === d);
      if (all.every(x => x.complete)) { all.forEach(x => FW.show(x.center.x, x.center.y, x.center.z, 4, 20)); $('luTitle').textContent = `${DISTRICTS.find(x => x.id === d).name} IS GLOWING!`; await wait(2600); }
    } else await wait(220);
  }
  setLights(to, ready);
  if (party) { // the finale: fireworks over every place you lit
    for (let k = 0; k < 3; k++) { LMK.list.forEach(x => FW.show(x.center.x, x.center.y, x.center.z, 2, 18)); $('luTitle').textContent = title; await wait(1500); }
  }
  const Lnow = LMK.at(Math.max(0, to - .001)), pct = Math.round(100 * Math.min(SEGS, Math.max(0, to - Lnow.idx * SEGS)) / SEGS);
  if (title) $('luTitle').textContent = title;
  else if (!$('luTitle').textContent) $('luTitle').textContent = welcome ? `${Lnow.name} IS BACK!` : `${Lnow.name}: ${pct}% LIT`;
  $('luNote').textContent = note;
  await wait(note ? 2600 : 1200);
  lu.classList.add('done');
  return { name: Lnow.name, pct, complete: Lnow.complete };
}
function endScene() {   // back to the player, back to the real time of day
  $('lu').hidden = true; [...$('lu').querySelectorAll('.coin')].forEach(c => c.remove()); $('luAmt').classList.remove('pop');
  document.body.classList.remove('cine'); CIN = null; backToCar(); S.camCut = true; worldTod();
}
function worldTodIfFree() { if (!CIN) worldTod(); }

// ---------- loop ----------
const clock = new THREE.Clock(); let autoT = 0, autoFrames = 0, started = false, total = 0;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(), tmpV1 = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function step(dt) {
  total += dt; seaMat.uniforms.uT.value = total; skyMat.uniforms.uT.value = total; palmT.value = total; adT += dt; if (adT > 9) { adT = 0; adK++; adBoards.forEach((b, i) => b.redraw(adK + i)); } roofCone.visible = treatOn && S.veh === 'car';
  let ix = 0, iy = 0;
  if (keys.ArrowLeft || keys.KeyA) ix = -1; if (keys.ArrowRight || keys.KeyD) ix = 1;
  if (keys.ArrowUp || keys.KeyW) iy = -1; if (keys.ArrowDown || keys.KeyS) iy = 1;
  ix = pad.steer || ix; if (pad.gas) iy = -1;
  if (busy || !started) { ix = iy = 0; }
  if (S.stopping) iy = 1;   // GET OUT while moving: brake, then step out
  if (S.mode === 'car') {
    const dir = Math.sign(ix);
    if (dir && dir === S.sDir) S.sHold += dt; else { S.sHold = 0; S.sDir = dir; }
    const ramp = Math.min(1, S.sHold / .3), want = ix * (.75 + .25 * ramp);   // a tap turns at once, holding turns harder
    S.steer = (S.steer || 0) + (want - (S.steer || 0)) * Math.min(1, dt * (dir ? 10 : 12)); ix = S.steer;
    S.idle = dir ? 0 : (S.idle || 0) + dt;
    const V = VEH[S.veh], thr = -iy, MAX = V.max;
    if (thr > .05) S.v += (S.v < 0 ? 30 : V.acc) * thr * dt;
    else if (thr < -.05) S.v += (S.v > 0 ? (S.stopping ? -28 : -34) : -10) * -thr * dt;
    else S.v -= Math.sign(S.v) * Math.min(Math.abs(S.v), 8 * dt);   // letting go of GAS rolls to a stop
    S.v = Math.max(0, Math.min(MAX, S.v));
    if (V.air) { if (S.v > 12 || S.alt > .5) S.alt = Math.min(ALT, S.alt + dt * Math.max(1.5, (ALT - S.alt) * .55)); if (S.alt > 2) S.v = Math.max(13, S.v); }   // the seaplane lifts off at speed and never stalls
    const air = !!V.air && S.alt > 2, wet = V.water || (V.air && !air);
    if (S.stopping && S.v < 1.5) getOut();
    if (S.veh === 'boat' && $('carBtn').hidden !== (S.x > BEACH + 16)) syncButtons();
    // turning circle: tight when slow, wider when fast, and always narrower than a street (cars), wider for the boat and the plane
    const sp = Math.abs(S.v), Rr = V.r0 + (V.r1 - V.r0) * Math.min(1, sp / MAX);
    const yr = ix * Math.min(2.6, Math.max(sp, 5) / Rr) * Math.min(1, sp / 1.5);
    S.yr = (S.yr || 0) + (yr - (S.yr || 0)) * Math.min(1, dt * 14); S.h -= S.yr * dt;
    if (Math.abs(ix) > .5 && sp > MAX * .75) S.v -= 6 * Math.abs(ix) * dt;   // ease off a little in a hard turn
    if (!wet && !air && S.idle > .5 && sp > 4) { const axis = Math.round(S.h / (Math.PI / 2)) * (Math.PI / 2), d = S.h - axis; if (Math.abs(d) < .14) S.h -= d * Math.min(1, dt * 1.2); }   // gently straighten along the street
    let nx = S.x - Math.sin(S.h) * S.v * dt, nz = S.z - Math.cos(S.h) * S.v * dt;
    const X0 = air ? -140 : wet ? BEACH + 4 : 2, X1 = air ? BEACH + 220 : wet ? BEACH + 320 : V.sand ? BEACH - 3 : PROM - 1, Z0 = air ? -180 : wet ? -260 : V.sand ? -55 : 2, Z1 = air ? SIZE + 180 : wet ? SIZE + 260 : V.sand ? SIZE + 55 : SIZE - 2;
    if (air && (nx < X0 + 40 || nx > X1 - 40 || nz < Z0 + 40 || nz > Z1 - 40)) { let d = Math.atan2(-(SIZE / 2 + 60 - nx), -(SIZE / 2 - nz)) - S.h; d = Math.atan2(Math.sin(d), Math.cos(d)); S.h += d * Math.min(1, dt * 1.1); }   // near the edge the plane turns back by itself
    const ex = nx < X0 ? 1 : nx > X1 ? -1 : 0, ez = nz < Z0 ? 1 : nz > Z1 ? -1 : 0;   // the edge of where this vehicle can go counts as a wall
    nx = Math.max(X0, Math.min(X1, nx)); nz = Math.max(Z0, Math.min(Z1, nz));
    const r = air ? { x: nx, z: nz, hit: false } : wet ? collide(nx, nz, V.r, false, W_SOLIDS, W_CIRCLES) : collide(nx, nz, V.r, true);
    if (ex || ez) { const ax = (r.hit ? r.nx : 0) + ex, az = (r.hit ? r.nz : 0) + ez, al = Math.hypot(ax, az) || 1; r.hit = true; r.nx = ax / al; r.nz = az / al; }
    if (r.hit && (S.bounceT || 0) <= 0) {
      const fx = -Math.sin(S.h), fz = -Math.cos(S.h), dot = fx * r.nx + fz * r.nz;
      const imp = -dot * S.v;   // how hard we hit, not just whether we touched
      if (dot < -.05 && S.v > 0 && imp < 5.5) {   // a graze: slide along the wall, no crash
        const t1x = -r.nz, t1z = r.nx, pk = t1x * fx + t1z * fz, tx = pk >= 0 ? t1x : -t1x, tz = pk >= 0 ? t1z : -t1z;
        let d = Math.atan2(-tx, -tz) - S.h; d = Math.atan2(Math.sin(d), Math.cos(d)); S.h += d * Math.min(1, dt * 6);
        S.v *= 1 - Math.min(.5, dt * 2.5 * -dot); r.x += r.nx * .15; r.z += r.nz * .15;
      } else if (dot < -.05 && S.v > 0) {
        const st = S.steer || 0, wx = -Math.sin(S.h - st * .8), wz = -Math.cos(S.h - st * .8);
        const t1x = -r.nz, t1z = r.nx;
        const pk = (t1x * wx + t1z * wz) + (Math.abs(st) < .1 ? (t1x * fx + t1z * fz) * .5 : 0);
        const tx = pk >= 0 ? t1x : -t1x, tz = pk >= 0 ? t1z : -t1z;
        const dx = tx * .9 + r.nx * .45, dz = tz * .9 + r.nz * .45;
        S.bounceH = Math.atan2(-dx, -dz); S.bounceT = .35;
        S.v = Math.max(S.v * (dot < -.7 ? .6 : .85), S.stopping ? 0 : Math.min(S.v, 7));
        r.x += r.nx * .7; r.z += r.nz * .7;
        S.hop = .25; S.trauma = Math.min(1, (S.trauma || 0) + .35); window.SBFeel.wall(); if (MS) MS.bumps = (MS.bumps || 0) + 1;
      }
    }
    if ((S.bounceT || 0) > 0) { S.bounceT -= dt; let d = S.bounceH - S.h; d = Math.atan2(Math.sin(d), Math.cos(d)); S.h += d * Math.min(1, dt * 14); }
    if (!wet && !air) for (const t of traffic) { const dx = r.x - t.m.position.x, dz = r.z - t.m.position.z, d = Math.hypot(dx, dz); if (d < 4 && d > .01) { r.x = t.m.position.x + dx / d * 4; r.z = t.m.position.z + dz / d * 4; S.v *= .8; if ((S.tHit || 0) < total) { S.tHit = total + .6; S.trauma = Math.min(1, (S.trauma || 0) + .3); window.SBFeel.wall(); } } }
    S.x = r.x; S.z = r.z;
    const curb = wet ? -.28 + Math.sin(total * 1.7) * .12 : (S.x > SIZE - .5 || ((S.x % CELL) > ROAD && (S.z % CELL) > ROAD)) ? .3 : 0;
    S.cy = wet ? curb : (S.cy || 0) + (curb - (S.cy || 0)) * Math.min(1, dt * 12);
    S.hop = Math.max(0, (S.hop || 0) - dt);
    ride.position.set(S.x, S.cy + S.alt + Math.sin(S.hop / .25 * Math.PI) * .25, S.z); ride.rotation.y = S.h;
    ride.rotation.z = -ix * Math.min(1, Math.abs(S.v) / 20) * (air ? .5 : wet ? .1 : S.veh === 'bike' ? .2 : .04);
    ride.rotation.x = air ? (S.alt < ALT - 1 ? .13 : 0) : wet ? Math.min(1, S.v / V.max) * .085 + Math.sin(total * 1.3) * .02 : 0;
    wakeMat.opacity = wet ? Math.min(.7, S.v / 14) : 0; wake.visible = wakeMat.opacity > .01; wake.position.y = .13 - ride.position.y; wake.rotation.x = -ride.rotation.x;
    sprayStep(dt, wet && S.v > 7, S.v);
    planeShadow.visible = air; if (air) { const sc = 9 - S.alt * .06; planeShadow.position.set(S.x + S.alt * .35, S.x > BEACH ? .2 : .25, S.z + S.alt * .15); planeShadow.scale.set(sc * 1.3, 1, sc); planeShadow.rotation.y = S.h; }
  } else {
    // ◀ ▶ turn, WALK goes forward; keep holding and you speed up into a run
    S.fs = (S.fs || 0) + (ix - (S.fs || 0)) * Math.min(1, dt * 8);
    S.ph -= S.fs * 2.6 * dt;
    const go = Math.max(0, -iy); S.walkT = go ? S.walkT + dt : 0;
    const spd = M.gm && M.gm.follow ? 4.5 : 6 + 5 * Math.min(1, Math.max(0, S.walkT - .9) / .8);
    let c = S.ph - S.camYaw; c = Math.atan2(Math.sin(c), Math.cos(c)); S.camYaw += c * Math.min(1, dt * 5);
    if (go > .08) {
      let nx = S.px - Math.sin(S.ph) * spd * dt, nz = S.pz - Math.cos(S.ph) * spd * dt;
      nx = Math.max(1, Math.min(BEACH + 6, nx)); nz = nx > SIZE ? Math.max(-55, Math.min(SIZE + 55, nz)) : Math.max(1, Math.min(SIZE - 1, nz));
      const r = collide(nx, nz, .45); S.px = r.x; S.pz = r.z;
      const run = spd > 8.5, sw = Math.sin(total * (run ? 14 : 9)) * (run ? .9 : .55);
      me.userData.legs[0].rotation.x = sw; me.userData.legs[1].rotation.x = -sw; me.userData.arms[0].rotation.x = -sw; me.userData.arms[1].rotation.x = sw;
    } else { me.userData.legs.forEach(l => l.rotation.x *= .8); me.userData.arms.forEach(l => l.rotation.x *= .8); }
    const onWalk = S.px > SIZE - .5 || ((S.px % CELL) > ROAD && (S.pz % CELL) > ROAD) ? .3 : 0;
    me.position.set(S.px, onWalk, S.pz); me.rotation.y = S.ph;
    ride.userData.near = Math.hypot(S.px - S.x, S.pz - S.z) < 6; if (ride.userData.near !== ride.userData.wasNear) { ride.userData.wasNear = ride.userData.near; syncButtons(); }
  }
  if (S.stopping !== S.wasStopping) { S.wasStopping = S.stopping; syncButtons(); }
  // traffic & pedestrians
  for (const t of traffic) {
    if (M.gm && M.gm.follow && Math.hypot(t.m.position.x - grandma.position.x, t.m.position.z - grandma.position.z) < 26) continue;
    // stop for you if you're just ahead in the lane, U-turn at the edge of town
    { const px = S.mode === 'car' ? S.x : S.px, pz = S.mode === 'car' ? S.z : S.pz, along = (t.axis === 'z' ? pz : px) - t.t, side = Math.abs((t.axis === 'z' ? px : pz) - t.fixed);
      t.cur = (t.cur ?? t.v) + (((along * t.dir > 0 && along * t.dir < 11 && side < 2.6) ? 0 : t.v) - (t.cur ?? t.v)) * Math.min(1, dt * 4); }
    t.t += t.cur * t.dir * dt;
    if (t.t > SIZE - 4 || t.t < 4) { t.dir = t.t > SIZE / 2 ? -1 : 1; t.t = Math.max(4, Math.min(SIZE - 4, t.t)); t.fixed = t.axis === 'z' ? t.line + t.dir * 3.3 : t.line - t.dir * 3.3; }
    if (t.axis === 'z') { t.m.position.set(t.fixed, 0, t.t); t.m.rotation.y = t.dir > 0 ? Math.PI : 0; }
    else { t.m.position.set(t.t, 0, t.fixed); t.m.rotation.y = t.dir > 0 ? -Math.PI / 2 : Math.PI / 2; }
  }
  for (const p of peds) {
    p.t += p.v * p.dir * dt; if (p.t > SIZE) p.dir = -1; if (p.t < 0) p.dir = 1;
    p.m.position.set(p.fixed, .3 + Math.abs(Math.sin(total * 6 + p.ph)) * .06, p.t); p.m.rotation.y = p.dir > 0 ? Math.PI : 0;
  }
  const ax = px_(), az = pz_();
  // sparks
  const got = RT.update(dt, total, ax, az, S.mode === 'car', S.mode === 'car' ? S.alt : 0);
  if (got.s1) { window.SBFeel.spark(RT.got); }
  if (got.g1) { window.SBFeel.gold(); flashMsg(`★ Golden spark ${RT.gotG} of ${RT.goldTotal}!`); }
  if (got.s1 || got.g1) hud();
  // re-plan the glowing route if you wander off it
  if (MS && RT.pts.length && !MS.noReplan && target) { if (RT.distTo(ax, az) > 18) { S.off = (S.off || 0) + dt; if (S.off > 1.2) { S.off = 0; const r = RT.plan({ x: ax, z: az }, target, S.mode === 'car' ? S.h : undefined); RT.show(r.pts, MS.col); } } else S.off = 0; }
  if (started) missionStep(dt, ax, az);
  if (cruising && !busy && !CIN) cruiseStep(dt, ax, az);
  const showT = target && !busy && !CIN;
  beam.visible = !!showT && !(M.chase && police.visible); ring.visible = !!showT && !M.chase && !(MS && MS.type === 'parking');
  if (target) { beam.position.set(target.x, 35, target.z); ring.position.set(target.x, .5, target.z); }
  const tdx = target ? target.x - ax : 0, tdz = target ? target.z - az : 0, tdist = Math.hypot(tdx, tdz);
  arrow.visible = !!showT && tdist > 12;
  arrow.position.set(ax, (S.mode === 'car' ? 3.6 + S.alt : 3.3) + Math.sin(total * 4) * .12, az);
  arrow.rotation.y = Math.atan2(-tdx, -tdz);
  ring.rotation.z += dt; ring.scale.setScalar(1 + Math.sin(total * 3) * .08);
  // camera
  let tx, tz, ty, lx, lz, ly, h;
  if (S.mode === 'car') {
    if (S.ch === undefined) S.ch = S.h; { let d = S.h - S.ch; d = Math.atan2(Math.sin(d), Math.cos(d)); S.ch += d * Math.min(1, dt * 5.5); }
    h = S.ch; const back = 13.5 + Math.abs(S.v) * .12, up = 7.4 + Math.abs(S.v) * .04;
    const al = S.alt, bk = back + al * .3;
    tx = S.x + Math.sin(h) * bk; tz = S.z + Math.cos(h) * bk; ty = up + al * 1.2;
    lx = S.x - Math.sin(h) * (8 + al * .5); lz = S.z - Math.cos(h) * (8 + al * .5); ly = -.2 + al * .5;
    { const fb = (innerWidth > innerHeight ? 55 : 64) + Math.min(7, Math.abs(S.v) * .3), df = fb - cam.fov; if (Math.abs(df) > .05) { cam.fov += df * Math.min(1, dt * 3); cam.updateProjectionMatrix(); } }   // the view widens a little with speed
    { const ff = Math.round(fogFar + al * 6); if (scene.fog.far !== ff) { scene.fog.far = ff; scene.fog.near = 70 + al * 3; cam.far = ff + 40; cam.updateProjectionMatrix(); } }   // see the whole bay from the plane
  } else {
    h = S.camYaw; tx = S.px + Math.sin(h) * 13.5; tz = S.pz + Math.cos(h) * 13.5; ty = 8.4;
    lx = S.px - Math.sin(h) * 6; lz = S.pz - Math.cos(h) * 6; ly = .6;
  }
  {
    const fx0 = ax, fz0 = az;
    const inWall = (x, z) => solids.some(b => x > b.x0 - .3 && x < b.x1 + .3 && z > b.z0 - .3 && z < b.z1 + .3);
    let safe = 1; for (let i = 1; i <= 14 && (S.mode !== 'car' || S.alt < 15); i++) { const t = i / 14; if (inWall(fx0 + (tx - fx0) * t, fz0 + (tz - fz0) * t)) { safe = (i - 1) / 14; break; } }
    if (safe < 1) { const k2 = Math.max(.25, safe); tx = fx0 + (tx - fx0) * k2; tz = fz0 + (tz - fz0) * k2; ty += (1 - k2) * 7; }
  }
  if (CIN) { // light-up camera: glide over, then a slow push in
    CIN.t += dt; const u = Math.min(1, CIN.t / CIN.dur), e = u * u * (3 - 2 * u), push = Math.min(1, Math.max(0, CIN.t - CIN.dur) / 12) * .18;
    cinPos.lerpVectors(CIN.fromP, CIN.toP, e); cinPos.lerp(CIN.toL, push); cinLook.lerpVectors(CIN.fromL, CIN.toL, e);
    camPos.copy(cinPos); camLook.copy(cinLook);
  } else {
    const cut = !started || S.camCut; S.camCut = false;
    const k = cut ? 1 : 1 - Math.exp(-5 * dt), k2 = cut ? 1 : 1 - Math.exp(-7 * dt);
    camPos.lerp(tmpV1.set(tx, ty, tz), k); camLook.lerp(tmpV2.set(lx, ly, lz), k2);
  }
  cam.position.copy(camPos);
  S.trauma = Math.max(0, (S.trauma || 0) - dt * 1.8);
  if (S.trauma > 0 && window.SBFeel.shake && !CIN) { const sh = S.trauma * S.trauma * .45, q = total * 32; cam.position.x += Math.sin(q * 1.7) * sh; cam.position.y += Math.sin(q * 2.3) * sh * .6; cam.position.z += Math.sin(q * 1.3) * sh; }
  cam.lookAt(camLook);
  const fovBase = innerWidth > innerHeight ? 55 : 64, fovWant = fovBase + (S.mode === 'car' && !CIN ? Math.min(1, Math.abs(S.v) / 21) * 6 : 0);
  if (Math.abs(cam.fov - fovWant) > .05) { cam.fov += (fovWant - cam.fov) * (1 - Math.exp(-3 * dt)); cam.updateProjectionMatrix(); }
  window.SBFeel.engine(S.mode === 'car' ? S.v : 0, S.mode === 'car' && started && !busy);
  LMK.update(dt, total, todNight); FW.update(dt);
  const fx = CIN ? camLook.x : ax, fz = CIN ? camLook.z : az;
  sun.position.set(fx + 70, 60, fz - 90); sun.target.position.set(fx, 0, fz);
  fill.position.set(cam.position.x, 30, cam.position.z + 20);
  sky.position.copy(cam.position);
  if (window.__cam) { cam.position.set(...window.__cam.p); cam.lookAt(...window.__cam.l); sky.position.copy(cam.position); }
  drawMap(ax, az, S.mode === 'car' ? S.h : S.ph);
}
let flashT = 0;
function flashMsg(t, ms = 1800) { const f = $('flashMsg'); f.textContent = t; f.hidden = false; f.classList.toggle('long', ms > 1800); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); clearTimeout(flashT); flashT = setTimeout(() => f.hidden = true, ms); }
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 1 / 20);
  step(dt); render();
  if (S.snap && MS) { // the photo mission: a postcard shot of the nearest landmark from the lookout
    S.snap = false; let url = null;
    const L = LMK.list.reduce((a, b) => Math.hypot(b.center.x - target.x, b.center.z - target.z) < Math.hypot(a.center.x - target.x, a.center.z - target.z) ? b : a);
    const pc = new THREE.PerspectiveCamera(50, 4 / 3, .3, 600); pc.position.set(L.view.c[0], L.view.c[1] + 4, L.view.c[2]); pc.lookAt(L.view.l[0], L.view.l[1] + 2, L.view.l[2]);
    const W0 = ren.domElement.width, H0 = ren.domElement.height, pr = ren.getPixelRatio();
    ren.setPixelRatio(1); ren.setSize(640, 480, false); sky.position.copy(pc.position); ren.render(scene, pc); sky.position.copy(cam.position);
    try { url = ren.domElement.toDataURL('image/jpeg', .8); } catch (e) {}
    ren.setPixelRatio(pr); ren.setSize(innerWidth, innerHeight, false); render();
    MS.photoOf = L.name;
    const f = $('camFlash'); f.hidden = false; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); setTimeout(() => f.hidden = true, 700);
    window.SBFeel.snap && window.SBFeel.snap(); finish(url);
  }
  if (started && quality === 'auto' && autoLevel > 0) {
    autoT += dt; autoFrames++;
    if (autoT > 4) { const f = autoFrames / autoT; autoT = 0; autoFrames = 0; if (f < 40) { autoLevel--; applyQuality(); } }
  }
}

// ---------- menu (sound, shake, test tools) ----------
$('menuBtn').onclick = () => { $('menuSheet').hidden = false; window.SBFlow && window.SBFlow.menuOpen(); };
$('closeMenu').onclick = () => { $('menuSheet').hidden = true; };
function markFeel() { document.querySelectorAll('#sndSeg button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'on') === window.SBFeel.sound)); document.querySelectorAll('#shkSeg button').forEach(b => b.classList.toggle('on', (b.dataset.v === 'on') === window.SBFeel.shake)); }
$('sndSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; window.SBFeel.unlock(); window.SBFeel.setSound(v === 'on'); markFeel(); };
$('shkSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; window.SBFeel.setShake(v === 'on'); markFeel(); };
markFeel();
$('todSeg').onclick = e => { const v = e.target.dataset.v; if (!v) return; todMode = v; localStorage.setItem('sg-sunset-tod', v); worldTodIfFree(); };
function respawn() { if (MS && MS.type === 'arrival') return startMission(MS, onDone); if (S.veh === 'boat') { setRide('boat', BEACH + 18, Math.max(0, Math.min(SIZE, pz_())), -Math.PI / 2); return; } if (S.veh === 'plane') { setRide('plane', PLANE_X, Math.max(60, Math.min(SIZE, pz_())), 0); return; } const z = Math.max(LINES[0], Math.min(LINES[N], pz_())); setRide(S.veh, LINES[lineNear(px_())] + 3.3, LINES[lineNear(z)], 0); }
$('respawnBtn').onclick = () => { $('menuSheet').hidden = true; respawn(); };

// ---------- go ----------
worldTod(); applyQuality(); syncButtons(); hud();
ride.position.set(S.x, 0, S.z);
loop();
window.SBGame = {
  begin() { window.SBFeel.unlock(); awake(); document.body.classList.remove('starting'); started = true; clock.getDelta(); S.camCut = true; },
  startMission, cruise, lightUp, endScene, setLights, respawn, backToCar,
  setHud(o) { Object.assign(HUD, o); hud(); }, setSavings, milestone,
  get busy() { return busy; }, set busy(v) { busy = v; },
  landmarks: LMK.list.map(L => ({ name: L.name, district: L.district })), SEGS, TOTAL: LMK.TOTAL, DISTRICTS
};
window.__sb = { S, ren, scene, solids, cam, get target() { return target; }, dbg: { pad, setRide, parked, VEH, toggleCar, toCar() { S.mode = 'car'; me.visible = false; syncButtons(); }, get mt() { return mt; }, get busy() { return busy; }, get MS() { return MS; }, M, ring, arrow, grandma, dog, START, SIZE, PROM, BEACH, CELL, ROAD, N, LINES, RT, LMK, FW, collide, stars, GAR, BONUS, useRide, openGarage, get homeRide() { return homeRide.id; }, setStars(n) { starsTotal = n; localStorage.setItem('sg-sunset-stars', n); BONUS.forEach(b => { if (b.need && b.need <= n) WON.add(b.id); }); saveWon(); }, get wallet() { return wallet(); }, WON, openBank, openTreat, coinGame, milestone, setSavings, get SAV() { return SAV; }, BANK, DBOX, TREAT, GOALB, CG() { return CG; }, get starsTotal() { return starsTotal; }, get CIN() { return CIN; } } };
if (window.SBFlow) window.SBFlow.boot(window.SBGame);
