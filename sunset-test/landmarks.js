/* Sunset Bay · the 10 landmarks that savings switch back on.
   Each landmark has 6 groups of bulbs. Savings light them in order (by % of the goal saved),
   so the same city works for 14, 30 and 60 days. A finished landmark also comes "alive" by day
   (bunting, people, water, a turning wheel). Cheap: bulbs are one merged mesh per landmark
   with vertex colours, no real lights. */
import * as THREE from 'three';
import { mergeGeometries } from './BufferGeometryUtils.js';

export const SEGS = 6;
export const OFF = '#6d6585', READY = '#ff9fd0';

// blocks that hold a landmark instead of ordinary buildings: "bi,bj"
export const LM_BLOCKS = new Set(['1,5', '2,2', '0,3', '4,4', '3,6', '5,1']);

export const DISTRICTS = [
  { id: 'beach', name: 'THE BEACHFRONT' },
  { id: 'old', name: 'OLD TOWN' },
  { id: 'neon', name: 'THE NEON STRIP' }
];

const ni = g => (g.index ? g.toNonIndexed() : g);
function tint(geo, hex) {
  geo = ni(geo); const c = new THREE.Color(hex), n = geo.attributes.position.count, a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo;
}
const strip = g => { for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; };

// 5x7 dot font for the big SUNSET BAY sign
const FONT = {
  S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'],
  N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'], E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  T: ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'], ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000']
};

export function buildLandmarks(scene, W) {
  const { SIZE, PROM, BEACH, solids, circles, flatMat } = W;
  const LINE = i => i * 58 + 7;
  const baseGeos = [];
  const list = [];

  function maker(o) {
    const B = {
      o, bulbs: [], alive: [], spin: [], spinBulbs: [],
      box(w, h, d, x, y, z, col, to = baseGeos) { const g = new THREE.BoxGeometry(w, h, d); g.translate(x + (to === baseGeos ? o.x : 0), y + (to === baseGeos ? o.y : 0), z + (to === baseGeos ? o.z : 0)); to.push(strip(tint(g, col))); },
      cyl(rt, rb, h, x, y, z, col, seg = 10, to = baseGeos) { const g = new THREE.CylinderGeometry(rt, rb, h, seg); g.translate(x + (to === baseGeos ? o.x : 0), y + (to === baseGeos ? o.y : 0), z + (to === baseGeos ? o.z : 0)); to.push(strip(tint(g, col))); },
      cone(r, h, x, y, z, col, seg = 8, to = baseGeos) { const g = new THREE.ConeGeometry(r, h, seg); g.translate(x + (to === baseGeos ? o.x : 0), y + (to === baseGeos ? o.y : 0), z + (to === baseGeos ? o.z : 0)); to.push(strip(tint(g, col))); },
      bulb(x, y, z, big) { B.bulbs.push([x, y, z, big ? 1.5 : 1]); },
      line(a, b, n, sag = 0) { for (let i = 0; i <= n; i++) { const t = i / n; B.bulb(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * sag, a[2] + (b[2] - a[2]) * t); } },
      flagLine(a, b, n, cols) { // bunting: little triangles along a rope
        for (let i = 0; i < n; i++) {
          const t = (i + .5) / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * .6, z = a[2] + (b[2] - a[2]) * t;
          const g = new THREE.ConeGeometry(.32, .7, 3); g.rotateX(Math.PI); g.translate(x, y - .35, z); B.alive.push(strip(tint(g, cols[i % cols.length])));
        }
      },
      person(x, z, shirt, y = 0, to) { const t = to || B.alive; B.box(.6, .8, .34, x, y + 1.3, z, shirt, t); B.box(.44, .9, .3, x, y + .45, z, '#2b3c6e', t); const h = new THREE.SphereGeometry(.24, 8, 6); h.translate(x, y + 1.95, z); t.push(strip(tint(h, '#c98a62'))); },
      solid(x0, x1, z0, z1) { solids.push({ x0: o.x + x0, x1: o.x + x1, z0: o.z + z0, z1: o.z + z1 }); },
      circle(x, z, r) { circles.push({ x: o.x + x, z: o.z + z, r }); }
    };
    return B;
  }
  const FL = ['#ff2fa8', '#ffcf3f', '#2ad4c4', '#8f6bff', '#ffffff'];

  const defs = [
    { name: 'THE PIER', district: 'beach', glow: '#ffe08a', o: { x: BEACH, y: 0, z: 330 },
      view: { c: [BEACH - 6, 13, 362], l: [BEACH + 26, 3, 328] },
      build(B) {
        B.box(88, .5, 9, 28, 1.3, 0, '#c89a6a');
        for (let x = -12; x <= 70; x += 8) for (const z of [-4, 4]) B.box(.6, 2.6, .6, x, .1, z, '#8a6440');
        for (const z of [-4.3, 4.3]) B.box(86, .18, .18, 28, 2.4, z, '#f4efe6');
        B.box(12, 5, 13, 66, 4, 0, '#ffffff'); B.cone(10, 3.4, 66, 8.2, 0, '#ff6f91', 4);
        for (let x = -14; x <= 60; x += 6.4) for (const z of [-4.3, 4.3]) B.box(.12, 1.4, .12, x, 3.1, z, '#f4efe6');
        // bulbs: both rails, then the pavilion
        for (let x = -14; x <= 60; x += 3.2) { B.bulb(x, 3.85, -4.3); B.bulb(x, 3.85, 4.3); }
        for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; B.bulb(66 + Math.cos(t) * 6.6, 6.6, Math.sin(t) * 7.1, true); }
        B.flagLine([-14, 4.6, -4.3], [60, 4.6, -4.3], 30, FL); B.flagLine([-14, 4.6, 4.3], [60, 4.6, 4.3], 30, FL);
        B.person(20, 1.5, '#ff8fab', 1.55); B.person(36, -2, '#2ad4c4', 1.55); B.person(50, 2.2, '#ffcf3f', 1.55); B.person(64, -6.8, '#ffffff', 1.55);
        // the big switch on the sand
        B.box(1.4, 2.2, 1, -20, 1.1, -7, '#2a1f4a'); B.box(1.6, .5, 1.2, -20, 2.4, -7, '#ff2fa8');
        B.solid(-16, 6, -4.6, 4.6); B.circle(-20, -7, .9);
      } },
    { name: 'PALM CAFÉ', district: 'old', glow: '#ffd27a', o: { x: 94, y: 0, z: 326 },
      view: { c: [LINE(2), 19, 372], l: [94, 4, 332] },
      build(B) {
        B.box(22, 7.5, 13, 0, 4.05, -6, '#ffd9e2'); B.box(23, .6, 14, 0, 8.1, -6, '#ffffff');
        for (let k = 0; k < 8; k++) B.box(2.75, .3, 3.2, -9.6 + k * 2.75, 4.6, 1.8, k % 2 ? '#ffffff' : '#ff6f91');
        B.box(9, 1.6, .4, 0, 9.4, .4, '#2a1f4a');
        for (const x of [-10, 10]) B.box(.25, 5, .25, x, 2.8, 16, '#4a3a5e');
        B.box(22, .2, .2, 0, 5.2, 16, '#4a3a5e');
        // bulbs: sign, then three strings over the terrace
        for (let x = -4; x <= 4; x += .9) B.bulb(x, 9.4, .7, true);
        for (let r = 0; r < 3; r++) B.line([-10, 5.1, 2 + r * 6.5], [10, 5.1, 2 + r * 6.5], 14, .5);
        for (let k = 0; k < 5; k++) {
          const x = -8 + k * 4, z = 8 + (k % 2) * 3;
          B.cyl(.9, .9, .12, x, 1.1, z, '#ffffff', 10, B.alive); B.cyl(.08, .08, 1, x, .6, z, '#4a3a5e', 6, B.alive);
          B.cone(2, .8, x, 3.2, z, FL[k % 4], 8, B.alive); B.cyl(.05, .05, 2.4, x, 2, z, '#ffffff', 4, B.alive);
        }
        B.person(-6, 9.5, '#2ad4c4'); B.person(3, 12, '#8f6bff'); B.person(9, 7, '#ffcf3f');
        B.flagLine([-10, 5.4, 16], [10, 5.4, 16], 16, FL);
        B.solid(-11, 11, -12.5, .5); B.circle(-10, 16, .4); B.circle(10, 16, .4);
      } },
    { name: 'FOUNTAIN SQUARE', district: 'old', glow: '#a6e3ff', o: { x: 152, y: 0, z: 152 },
      view: { c: [181, 22, 181], l: [152, 2, 152] },
      build(B) {
        B.box(40, .14, 40, 0, .35, 0, '#fff1df');
        B.cyl(6.4, 6.8, 1.2, 0, .9, 0, '#e9e2f0', 24); B.cyl(5.6, 5.6, .2, 0, 1.45, 0, '#3fa6d0', 24);
        B.cyl(1, 1.4, 3, 0, 2, 0, '#e9e2f0', 12); B.cyl(2.6, 2.4, .4, 0, 3.6, 0, '#e9e2f0', 16);
        for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; B.cyl(.15, .2, 4.6, Math.cos(t) * 14, 2.6, Math.sin(t) * 14, '#3a2f55', 6); }
        // bulbs: lamp heads, then the ring of strings, then the fountain rim
        for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; B.bulb(Math.cos(t) * 14, 5.1, Math.sin(t) * 14, true); }
        for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; B.bulb(Math.cos(t) * 14, 4.6 - Math.abs(Math.sin(t * 4)) * .7, Math.sin(t) * 14); }
        for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2; B.bulb(Math.cos(t) * 6.6, 1.65, Math.sin(t) * 6.6); }
        for (let a = 0; a < 6; a++) { const t = a / 6 * Math.PI * 2; B.cone(.5, 3.4, Math.cos(t) * 2.2, 5.2, Math.sin(t) * 2.2, '#bfeaff', 6, B.alive); }
        B.cone(.8, 4.4, 0, 5.8, 0, '#d8f4ff', 8, B.alive);
        for (const [x, z] of [[-12, -16], [12, -16], [-16, 12], [16, 12]]) B.box(5, .6, 2, x, .65, z, FL[(x + z + 40) % 4 | 0], B.alive);
        B.person(-9, -6, '#ff8fab'); B.person(8, 9, '#ffcf3f'); B.person(10, -8, '#8f6bff');
        B.circle(0, 0, 6.9); for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; B.circle(Math.cos(t) * 14, Math.sin(t) * 14, .35); }
      } },
    { name: 'THE BANDSTAND', district: 'old', glow: '#ffcf7a', o: { x: 36, y: 0, z: 210 },
      view: { c: [65, 15, 238], l: [36, 4, 210] },
      build(B) {
        B.box(38, .12, 38, 0, .36, 0, '#7fd38a');
        B.cyl(7, 7.4, 1.2, 0, .9, 0, '#ffffff', 8);
        for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2 + Math.PI / 8; B.cyl(.22, .22, 4.6, Math.cos(t) * 6.3, 3.8, Math.sin(t) * 6.3, '#ffffff', 6); }
        B.cone(8.2, 3.6, 0, 7.9, 0, '#ff6f91', 8); B.cyl(.3, .3, 1.6, 0, 10.4, 0, '#ffcf3f', 6);
        // bulbs: roof edge, then down the posts, then the path
        for (let a = 0; a < 32; a++) { const t = a / 32 * Math.PI * 2; B.bulb(Math.cos(t) * 7.7, 6.2, Math.sin(t) * 7.7); }
        for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2 + Math.PI / 8; for (let y = 2; y < 6; y += 1) B.bulb(Math.cos(t) * 6.6, y, Math.sin(t) * 6.6); }
        for (let x = 10; x <= 18; x += 2) { B.bulb(x, 1.4, -2.2); B.bulb(x, 1.4, 2.2); }
        for (let k = 0; k < 10; k++) B.box(.7, .5, .7, -6 + (k % 5) * 3, .85, 11 + Math.floor(k / 5) * 2.2, '#ff8fab', B.alive);
        B.person(-1.5, 1.5, '#ffcf3f', 1.5); B.person(1.8, -1, '#2ad4c4', 1.5); B.person(-4, 14, '#ffffff'); B.person(5, 13, '#8f6bff');
        for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; B.flagLine([0, 10, 0], [Math.cos(t) * 7.7, 6.4, Math.sin(t) * 7.7], 5, FL); }
        B.circle(0, 0, 7.6);
      } },
    { name: 'THE NEON ARCADE', district: 'neon', glow: '#ff2fa8', o: { x: 268, y: 0, z: 268 },
      view: { c: [LINE(4), 20, LINE(5)], l: [268, 9, 274] },
      build(B) {
        B.box(32, 13, 22, 0, 6.8, -5, '#2a1f4a'); B.box(33, .7, 23, 0, 13.6, -5, '#4a3a6e');
        B.box(10, 6, .4, 0, 3.3, 6.2, '#7f9fd8');
        // bulbs: marquee frame, then a big star on the roof
        for (let x = -15; x <= 15; x += 1.2) { B.bulb(x, 12.4, 6.4); B.bulb(x, 1.6, 6.4); }
        for (let y = 2.8; y < 12.4; y += 1.2) { B.bulb(-15, y, 6.4); B.bulb(15, y, 6.4); }
        for (let a = 0; a < 40; a++) { const t = a / 40, k = Math.floor(t * 10), f = t * 10 - k, r0 = k % 2 ? 2.4 : 5.6, r1 = k % 2 ? 5.6 : 2.4, ang0 = k / 10 * Math.PI * 2, ang1 = (k + 1) / 10 * Math.PI * 2;
          const x0 = Math.sin(ang0) * r0, y0 = Math.cos(ang0) * r0, x1 = Math.sin(ang1) * r1, y1 = Math.cos(ang1) * r1; B.bulb(x0 + (x1 - x0) * f, 20 + y0 + (y1 - y0) * f, 4, true); }
        B.box(.3, 6, .3, 0, 16.5, 4, '#4a3a6e');
        for (let k = 0; k < 4; k++) B.box(1.4, 2.4, 1, -12 + k * 3, 1.4, 9, FL[k], B.alive);
        B.person(-4, 10, '#ffcf3f'); B.person(5, 9, '#2ad4c4'); B.person(9, 12, '#ffffff');
        B.flagLine([-16, 13, 7], [16, 13, 7], 20, FL);
        B.solid(-16, 16, -16, 6.5);
      } },
    { name: 'THE SKATE PARK', district: 'neon', glow: '#2ad4c4', o: { x: 210, y: 0, z: 384 },
      view: { c: [239, 17, 413], l: [210, 2, 384] },
      build(B) {
        B.box(40, .14, 40, 0, .35, 0, '#c9c3d6');
        const ramp = (x, z, rot, col) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(6, 0); sh.lineTo(6, 3.4); sh.quadraticCurveTo(1.5, 3, 0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 10, bevelEnabled: false, curveSegments: 6 }); g.translate(-3, 0, -5); g.rotateY(rot); g.translate(B.o.x + x, .35, B.o.z + z); baseGeos.push(strip(tint(g, col))); };
        ramp(-14, 0, 0, '#a59fbf'); ramp(14, 0, Math.PI, '#a59fbf'); B.box(8, 1.4, 4, 0, 1, -12, '#b7b1cc');
        B.solid(-17, -11, -5, 5); B.solid(11, 17, -5, 5); B.solid(-4, 4, -14, -10);
        for (const [x, z] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) { B.cyl(.25, .3, 10, x, 5, z, '#3a2f55', 6); B.box(2.4, 1, .6, x, 10.2, z, '#3a2f55'); B.circle(x, z, .5); }
        // bulbs: four floodlights, then strings between them, then the box rail
        for (const [x, z] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) for (let k = -1; k <= 1; k++) B.bulb(x + k * .7, 10.2, z + (z > 0 ? -.4 : .4), true);
        B.line([-18, 9, -18], [18, 9, -18], 18, 1.2); B.line([18, 9, -18], [18, 9, 18], 18, 1.2); B.line([18, 9, 18], [-18, 9, 18], 18, 1.2); B.line([-18, 9, 18], [-18, 9, -18], 18, 1.2);
        for (let x = -4; x <= 4; x += 1) B.bulb(x, 1.9, -10);
        for (let k = 0; k < 6; k++) B.box(.2, 3, 4, k % 2 ? -19.8 : 19.8, 1.9, -12 + k * 5, FL[k % 4], B.alive);
        B.person(-6, 4, '#ff2fa8'); B.person(4, -4, '#ffcf3f'); B.person(7, 8, '#2ad4c4');
      } },
    { name: 'THE SUNSET SIGN', district: 'neon', glow: '#ffb36b', o: { x: 326, y: 0, z: 94 },
      view: { c: [326, 13, LINE(2)], l: [326, 14.5, 84] },
      build(B) {
        const rows = ['SUNSET', ' BAY'], sp = .62, W = 6 * 6 * sp, zb = -10;
        for (const x of [-W / 2 + 1, 0, W / 2 - 1]) { B.box(.6, 15, .6, x, 7.5, zb, '#3a2f55'); B.circle(x, zb, .6); }
        B.box(W + 2, .5, .5, 0, 9.6, zb, '#3a2f55'); B.box(W + 2, .5, .5, 0, 20.4, zb, '#3a2f55');
        B.box(W + 2, 11, .3, 0, 15, zb - .5, '#241b3e');
        const dots = [];
        rows.forEach((txt, ri) => [...txt].forEach((ch, ci) => FONT[ch].forEach((row, r) => [...row].forEach((v, c) => { if (v === '1') dots.push([-W / 2 + (ci * 6 + c + .5) * sp, 19.6 - ri * 5.2 - r * sp * 1.05, zb + .1]); }))));
        dots.sort((a, b) => (a[1] < 15) - (b[1] < 15) || a[0] - b[0]).forEach(d => B.bulb(d[0], d[1], d[2]));
        B.flagLine([-W / 2, 9.2, zb + .5], [W / 2, 9.2, zb + .5], 18, FL);
        B.person(-6, -4, '#ff8fab'); B.person(4, -3, '#ffffff'); B.box(14, .4, 3, 0, .5, -4, '#ff6f91', B.alive);
      } },
    { name: 'LIFEGUARD TOWER 3', district: 'beach', glow: '#ff6f61', o: { x: BEACH - 20.5, y: 0, z: 271.5 },
      view: { c: [LINE(7), 13, 296], l: [BEACH - 20.5, 5, 271.5] },
      build(B) {
        B.cyl(.12, .12, 6, 0, 8.4, 0, '#ffffff', 6);
        // bulbs: roof edge, then four strings down to the sand, then the flag pole
        for (let a = 0; a < 20; a++) { const t = a / 20 * Math.PI * 2; B.bulb(Math.cos(t) * 2.9, 5.7, Math.sin(t) * 2.9); }
        for (const [x, z] of [[-7, -7], [7, -7], [7, 7], [-7, 7]]) { B.line([0, 11, 0], [x, .6, z], 9, .3); B.cyl(.1, .1, 1.2, x, .6, z, '#ffffff', 4); }
        for (let y = 6.4; y < 11; y += .7) B.bulb(.25, y, 0, true);
        B.box(1.8, 1.1, .05, 1, 10.8, 0, '#ff4f5a', B.alive);
        B.box(7, .1, .05, 0, 2.2, 9, '#ffffff', B.alive); B.box(.1, 2.4, .1, -3.5, 1.2, 9, '#ffffff', B.alive); B.box(.1, 2.4, .1, 3.5, 1.2, 9, '#ffffff', B.alive);
        for (let k = 0; k < 4; k++) B.box(.5, .1, 2.4, -6 + k * 1.2, 1.2, -6, FL[k], B.alive);
        B.person(-2, 9, '#ffcf3f'); B.person(2, 10, '#2ad4c4'); B.person(4, -4, '#ff8fab');
      } },
    { name: 'THE FERRIS WHEEL', district: 'beach', glow: '#c9a7ff', o: { x: BEACH - 12, y: 14, z: 150 }, spin: true,
      view: { c: [413, 9, 186], l: [BEACH - 12, 12, 150] },
      build(B) {
        for (const z of [-1.2, 1.2]) { // A-frame legs from the sand to the hub
          for (const s of [-1, 1]) { const g = new THREE.CylinderGeometry(.3, .4, 15.5, 6); g.translate(0, -7.2, 0); g.rotateX(s * .42); g.translate(B.o.x + z * 1.5, B.o.y, B.o.z); baseGeos.push(strip(tint(g, '#e9e2f0'))); }
        }
        B.box(4, .6, 14, 0, -13.7, 0, '#e9e2f0');
        B.circle(0, -6.2, 1); B.circle(0, 6.2, 1);
        const R = 11;
        for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2, n = Math.floor(a / 48 * 16); const g = new THREE.BoxGeometry(.3, .3, R * Math.PI * 2 / 48 + .1); g.rotateX(t); g.translate(0, Math.cos(t) * R, Math.sin(t) * R); B.spin.push(strip(tint(g, '#f4efe6'))); }
        for (let a = 0; a < 12; a++) { const t = a / 12 * Math.PI * 2; const g = new THREE.BoxGeometry(.18, R, .18); g.translate(0, R / 2, 0); g.rotateX(t); B.spin.push(strip(tint(g, '#f4efe6')));
          const cab = new THREE.BoxGeometry(1.6, 1.4, 1.6); cab.translate(0, Math.cos(t) * R - 1.1, Math.sin(t) * R); B.spin.push(strip(tint(cab, FL[a % 4]))); }
        { const g = new THREE.CylinderGeometry(.8, .8, 1.4, 10); g.rotateZ(Math.PI / 2); B.spin.push(strip(tint(g, '#ffcf3f'))); }
        for (let a = 0; a < 48; a++) { const t = a / 48 * Math.PI * 2; B.bulb(.35, Math.cos(t) * (R + .4), Math.sin(t) * (R + .4)); }
        for (let a = 0; a < 12; a++) { const t = a / 12 * Math.PI * 2; for (let r = 3; r < R; r += 2.6) B.bulb(.3, Math.cos(t) * r, Math.sin(t) * r); }
        B.person(4, -8, '#ffcf3f', -14); B.person(5, 6, '#ff8fab', -14); B.person(-4, 4, '#2ad4c4', -14);
        B.flagLine([0, -4, -6.5], [0, -13, -12], 8, FL); B.flagLine([0, -4, 6.5], [0, -13, 12], 8, FL);
      } },
    { name: 'THE OLD LIGHTHOUSE', district: 'beach', glow: '#fff1b0', o: { x: BEACH + 16, y: 0, z: -34 }, beam: true,
      view: { c: [428, 13, 4], l: [BEACH + 16, 15, -34] },
      build(B) {
        B.cyl(8, 10, 3, 0, 1, 0, '#6b5a7a', 10);
        for (let k = 0; k < 7; k++) B.cyl(3.9 - (k + 1) * .14, 3.9 - k * .14, 4, 0, 4.5 + k * 4, 0, k % 2 ? '#ff4f5a' : '#ffffff', 14);
        B.cyl(3.2, 3.2, .5, 0, 30.6, 0, '#2a1f4a', 14); B.cyl(2.3, 2.3, 3, 0, 32.3, 0, '#bfe6ff', 12); B.cone(2.9, 2.4, 0, 35, 0, '#ff4f5a', 12);
        B.box(26, .8, 3.5, -21, .5, 0, '#8a6440');
        // bulbs: a spiral of windows up the tower, then the lamp room
        for (let a = 0; a < 44; a++) { const t = a / 44, ang = t * Math.PI * 6; B.bulb(Math.cos(ang) * (3.95 - t * 1), 3.5 + t * 25, Math.sin(ang) * (3.95 - t * 1)); }
        for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2; B.bulb(Math.cos(t) * 3.4, 31.1, Math.sin(t) * 3.4, true); }
        B.flagLine([0, 36, 0], [-30, .8, 0], 18, FL);
        B.person(-14, -.6, '#ffcf3f', .9); B.person(-20, .5, '#ffffff', .9);
      } }
  ];

  const bulbGeo = new THREE.IcosahedronGeometry(.3, 0);
  const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const offC = new THREE.Color(OFF), readyC = new THREE.Color(READY), black = new THREE.Color(0, 0, 0);
  const glowPtsMat = new THREE.PointsMaterial({ size: 2.4, map: halo, vertexColors: true, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false });

  const sharedParts = [], sharedPts = [], sharedL = [];
  const bulbMat = new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false, fog: false });
  defs.forEach((d, idx) => {
    const B = maker(d.o); d.build(B);
    const L = { idx, name: d.name, district: d.district, o: d.o, view: d.view, glowCol: new THREE.Color(d.glow), lit: 0, ready: 0, complete: false };
    // bulbs: one merged mesh, vertex colour per bulb
    // bulbs: static landmarks share one mesh and one glow cloud (fewer draw calls); the turning wheel keeps its own
    const vpb = bulbGeo.attributes.position.count, off = d.spin ? { x: 0, y: 0, z: 0 } : d.o;
    const parts = B.bulbs.map(([x, y, z, s]) => { const g = bulbGeo.clone(); g.scale(s, s, s); g.translate(x + off.x, y + off.y, z + off.z); return g; });
    L.bulbN = B.bulbs.length; L.vpb = vpb;
    const ptsPos = B.bulbs.flatMap(b => [b[0] + off.x, b[1] + off.y, b[2] + off.z]);
    if (d.spin) {
      const bg = mergeGeometries(parts); bg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(bg.attributes.position.count * 3), 3));
      const bm = new THREE.Mesh(bg, bulbMat);
      const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(ptsPos, 3)); gp.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(L.bulbN * 3), 3));
      L.spin = new THREE.Group(); L.spin.position.set(d.o.x, d.o.y, d.o.z); scene.add(L.spin);
      const sm = new THREE.Mesh(mergeGeometries(B.spin), flatMat); sm.castShadow = true; L.spin.add(sm); L.spin.add(bm); L.spin.add(new THREE.Points(gp, glowPtsMat));
      L.col = bg.attributes.color; L.vOff = 0; L.gcol = gp.attributes.color; L.pOff = 0;
    } else {
      L.vOff = sharedParts.reduce((a, g) => a + g.attributes.position.count, 0); L.pOff = sharedPts.length / 3;
      sharedParts.push(...parts); sharedPts.push(...ptsPos); sharedL.push(L);
    }
    if (B.alive.length) { L.alive = new THREE.Mesh(mergeGeometries(B.alive), flatMat); L.alive.position.set(d.o.x, d.o.y, d.o.z); L.alive.visible = false; scene.add(L.alive); }
    // centre of the bulbs in the world, for the halo, the coins and the fireworks
    const box = new THREE.Box3(); for (let i = 0; i < ptsPos.length; i += 3) box.expandByPoint(new THREE.Vector3(ptsPos[i] + (d.spin ? d.o.x : 0), ptsPos[i + 1] + (d.spin ? d.o.y : 0), ptsPos[i + 2] + (d.spin ? d.o.z : 0)));
    const ctr = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: L.glowCol, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
    sp.position.copy(ctr); const s = Math.max(size.x, size.y, size.z) * 1.6 + 8; sp.scale.set(s, s, 1); sp.visible = false; scene.add(sp); L.halo = sp; L.center = ctr; L.size = s;
    if (d.beam) { // the lighthouse lamp: a soft turning beam once it is complete
      const g = new THREE.ConeGeometry(6, 70, 16, 1, true); g.rotateZ(Math.PI / 2); g.translate(-35, 0, 0);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#fff3c0', transparent: true, opacity: .18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false }));
      const pivot = new THREE.Group(); pivot.position.set(d.o.x, 31.1, d.o.z); pivot.add(m); pivot.visible = false; scene.add(pivot); L.beam = pivot;
    }
    list.push(L);
  });
  { const bg = mergeGeometries(sharedParts); bg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(bg.attributes.position.count * 3), 3));
    const bm = new THREE.Mesh(bg, bulbMat); bm.frustumCulled = false; scene.add(bm);
    const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.Float32BufferAttribute(sharedPts, 3)); gp.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(sharedPts.length), 3));
    const pts = new THREE.Points(gp, glowPtsMat); pts.frustumCulled = false; scene.add(pts);
    sharedL.forEach(L => { L.col = bg.attributes.color; L.gcol = gp.attributes.color; }); }
  const base = new THREE.Mesh(mergeGeometries(baseGeos), flatMat); base.castShadow = true; base.receiveShadow = true; scene.add(base);

  // lit and ready are in "units" (0..6 per landmark) and may be fractions: a small drop still lights a few bulbs
  function paint(L, flashFrom, flashTo) {
    const col = L.col, glow = L.glowCol, white = new THREE.Color(1, 1, 1);
    for (let i = 0; i < L.bulbN; i++) {
      const u = (i + 1) / L.bulbN * SEGS - 1e-6;
      let c = u <= L.lit - L.ready ? glow : u <= L.lit ? readyC : offC;
      if (flashFrom !== undefined && u > flashFrom && u <= flashTo) c = white;
      for (let v = 0; v < L.vpb; v++) col.setXYZ(L.vOff + i * L.vpb + v, c.r, c.g, c.b);
      const gc = c === offC ? black : c; L.gcol.setXYZ(L.pOff + i, gc.r * glowK, gc.g * glowK, gc.b * glowK);
    }
    col.needsUpdate = true; L.gcol.needsUpdate = true;
    L.complete = L.lit >= SEGS - 1e-6;
    if (L.alive) L.alive.visible = L.complete;
    if (L.beam) L.beam.visible = L.complete;
  }

  /* total: lit units over the whole city (landmark i owns units i*6..i*6+6). ready: how many of the newest are waiting for a grown-up tick */
  function setUnits(total, ready = 0, flash) {
    const gold = total - ready;
    list.forEach((L, i) => {
      const start = i * SEGS;
      L.lit = Math.max(0, Math.min(SEGS, total - start));
      const g = Math.max(0, Math.min(SEGS, gold - start)); L.ready = L.lit - g;
      if (flash && flash[1] > start && flash[0] < start + SEGS) paint(L, flash[0] - start, flash[1] - start); else paint(L);
    });
  }
  const at = u => list[Math.min(list.length - 1, Math.max(0, Math.floor(u / SEGS - 1e-9)))];

  let night = 0, glowK = .5;
  function update(dt, t, nightLevel) {
    night += (nightLevel - night) * Math.min(1, dt * 2);
    const gk = .35 + night * .65; if (Math.abs(gk - glowK) > .04) { glowK = gk; list.forEach(L => paint(L)); }
    for (const L of list) {
      const f = L.lit / SEGS;
      L.halo.visible = f > 0 && night > .05; L.halo.material.opacity = f * .55 * night;
      if (L.spin && L.complete) L.spin.rotation.x += dt * .18;
      if (L.beam && L.beam.visible) L.beam.rotation.y += dt * .9;
      if (L.alive && L.alive.visible && L.idx === 2) L.alive.scale.y = 1 + Math.sin(t * 6) * .04;
    }
  }
  setUnits(0);
  return { list, setUnits, at, update, SEGS, TOTAL: list.length * SEGS };
}

/* Fireworks: one point cloud, a few bursts at a time. */
export function makeFireworks(scene) {
  const MAX = 900, pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3), vel = new Float32Array(MAX * 3), life = new Float32Array(MAX);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); const gr = x.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, map: tex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false }));
  pts.frustumCulled = false; scene.add(pts);
  for (let i = 0; i < MAX; i++) pos[i * 3 + 1] = -999;
  let head = 0; const queue = [];
  const cols = ['#ff2fa8', '#ffcf3f', '#2ad4c4', '#c9a7ff', '#ffffff', '#ff8a3d'].map(c => new THREE.Color(c));
  function burst(x, y, z, n = 120) {
    const c = cols[Math.floor(Math.random() * cols.length)], c2 = cols[Math.floor(Math.random() * cols.length)];
    for (let k = 0; k < n; k++) {
      const i = head; head = (head + 1) % MAX;
      const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, s = Math.sqrt(1 - u * u), sp = 9 + Math.random() * 5;
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z; vel[i * 3] = s * Math.cos(a) * sp; vel[i * 3 + 1] = u * sp + 2; vel[i * 3 + 2] = s * Math.sin(a) * sp;
      const cc = k % 3 ? c : c2; col[i * 3] = cc.r; col[i * 3 + 1] = cc.g; col[i * 3 + 2] = cc.b; life[i] = 1.6 + Math.random() * .6;
    }
  }
  function show(x, y, z, count = 6, spread = 30) { for (let k = 0; k < count; k++) queue.push({ t: k * .45 + Math.random() * .2, x: x + (Math.random() - .5) * spread, y: y + 18 + Math.random() * 12, z: z + (Math.random() - .5) * spread }); }
  function update(dt) {
    for (let q = queue.length - 1; q >= 0; q--) { queue[q].t -= dt; if (queue[q].t <= 0) { const b = queue[q]; burst(b.x, b.y, b.z); queue.splice(q, 1); if (window.SBFeel) window.SBFeel.pop && window.SBFeel.pop(); } }
    let any = false;
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue; any = true;
      life[i] -= dt; vel[i * 3 + 1] -= 6 * dt; const drag = 1 - dt * 1.2;
      vel[i * 3] *= drag; vel[i * 3 + 1] *= drag; vel[i * 3 + 2] *= drag;
      pos[i * 3] += vel[i * 3] * dt; pos[i * 3 + 1] += vel[i * 3 + 1] * dt; pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
      if (life[i] <= 0) pos[i * 3 + 1] = -999; else if (life[i] < .5) { col[i * 3] *= .96; col[i * 3 + 1] *= .96; col[i * 3 + 2] *= .96; }
    }
    pts.visible = any || queue.length > 0;
    if (pts.visible) { g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true; }
  }
  return { show, update, get busy() { return queue.length > 0; } };
}
