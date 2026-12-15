/* Sunset Bay · the glowing route on the road, the light sparks along it and the 3 golden sparks just off it. */
import * as THREE from 'three';

export function makeRoute(scene, W) {
  const { LINES, N, CELL, collide } = W;
  // ---- route ribbon: one mesh, scrolling chevrons ----
  const chev = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d');
    x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(0, 0, 64, 64);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(8, 44); x.lineTo(32, 18); x.lineTo(56, 44); x.lineTo(46, 50); x.lineTo(32, 34); x.lineTo(18, 50); x.closePath(); x.fill();
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const ribMat = new THREE.MeshBasicMaterial({ map: chev, color: '#ff2fa8', transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const rib = new THREE.Mesh(new THREE.BufferGeometry(), ribMat); rib.frustumCulled = false; rib.renderOrder = 2; scene.add(rib);
  let pts = [];

  function nearestNode(x, z, hx, hz) {
    let best = null, bd = 1e9;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      const dx = LINES[i] - x, dz = LINES[j] - z, d = Math.hypot(dx, dz);
      const ahead = hx === undefined ? 0 : (dx * hx + dz * hz) / (d || 1);
      const score = d - ahead * 18;   // prefer the crossing ahead of the car
      if (score < bd) { bd = score; best = { i, j }; }
    }
    return best;
  }
  // a simple street route: to a nearby crossing, along one street, turn once, then to the goal
  function plan(from, to, heading) {
    const hx = heading === undefined ? undefined : -Math.sin(heading), hz = heading === undefined ? undefined : -Math.cos(heading);
    const A = nearestNode(from.x, from.z, hx, hz), Bn = nearestNode(to.x, to.z);
    const P = [[from.x, from.z]];
    const onRoad = (x, z) => LINES.some(L => Math.abs(L - x) < 5) || LINES.some(L => Math.abs(L - z) < 5);
    const direct = Math.hypot(to.x - from.x, to.z - from.z) < 40 && (Math.abs(to.x - from.x) < 5 || Math.abs(to.z - from.z) < 5);
    if (!direct) {
      // snap onto the street we're on
      const ax = LINES[A.i], az = LINES[A.j];
      if (Math.abs(from.x - ax) < 7) P.push([ax, from.z]); else if (Math.abs(from.z - az) < 7) P.push([from.x, az]);
      P.push([ax, az]);
      const bx = LINES[Bn.i], bz = LINES[Bn.j];
      // turn first along the way the car faces if possible
      const xFirst = hx !== undefined ? Math.abs(hx) > Math.abs(hz) : Math.abs(bx - ax) > Math.abs(bz - az);
      if (ax !== bx && az !== bz) P.push(xFirst ? [bx, az] : [ax, bz]);
      P.push([bx, bz]);
      if (Math.abs(to.x - bx) > 1 && Math.abs(to.z - bz) > 1) P.push(Math.abs(to.x - bx) < Math.abs(to.z - bz) ? [bx, to.z] : [to.x, bz]);
    }
    P.push([to.x, to.z]);
    // start on the street, not with a sideways step from the car
    if (P.length > 2 && Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1]) < 6) P.shift();
    // drop repeats
    const out = []; for (const p of P) { const l = out[out.length - 1]; if (!l || Math.hypot(l[0] - p[0], l[1] - p[1]) > .5) out.push(p); }
    return { pts: out, nodes: { A, B: Bn } };
  }
  function show(points, col) {
    pts = points; ribMat.color.set(col);
    const pos = [], uv = [], idx = []; let acc = 0, w = .75;
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, z0] = pts[s], [x1, z1] = pts[s + 1], L = Math.hypot(x1 - x0, z1 - z0); if (L < .1) continue;
      const dx = (x1 - x0) / L, dz = (z1 - z0) / L, nx = -dz * w, nz = dx * w, b = pos.length / 3;
      const y = .36;
      pos.push(x0 + nx, y, z0 + nz, x0 - nx, y, z0 - nz, x1 + nx, y, z1 + nz, x1 - nx, y, z1 - nz);
      uv.push(0, -acc / 2.2, 1, -acc / 2.2, 0, -(acc + L) / 2.2, 1, -(acc + L) / 2.2); acc += L;
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    rib.geometry.dispose(); rib.geometry = g; rib.visible = pos.length > 0;
  }
  function hide() { rib.visible = false; pts = []; }
  function distTo(x, z) { // distance from a point to the route line
    let best = 1e9;
    for (let s = 0; s < pts.length - 1; s++) {
      const [x0, z0] = pts[s], [x1, z1] = pts[s + 1], dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / L2)); best = Math.min(best, Math.hypot(x - x0 - dx * t, z - z0 - dz * t));
    }
    return best;
  }

  // ---- sparks ----
  const MAXS = 160;
  const sGeo = new THREE.OctahedronGeometry(.42, 0);
  const sMat = new THREE.MeshBasicMaterial({ color: '#ffd9f0', toneMapped: false });
  const sparks = new THREE.InstancedMesh(sGeo, sMat, MAXS); sparks.frustumCulled = false; scene.add(sparks);
  const gGeo = new THREE.OctahedronGeometry(1.05, 0);
  const gMat = new THREE.MeshBasicMaterial({ color: '#ffcf3f', toneMapped: false });
  const golds = new THREE.InstancedMesh(gGeo, gMat, 3); golds.frustumCulled = false; scene.add(golds);
  const pGeo = new THREE.CylinderGeometry(.55, .9, 26, 10, 1, true); pGeo.translate(0, 13, 0);
  const pMat = new THREE.MeshBasicMaterial({ color: '#ffcf3f', transparent: true, opacity: .28, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false });
  const pillars = new THREE.InstancedMesh(pGeo, pMat, 3); pillars.frustumCulled = false; scene.add(pillars);
  const S = [], G = []; let got = 0, gotG = 0;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(), yAx = new THREE.Vector3(0, 1, 0);

  function clearSparks() { S.length = 0; G.length = 0; got = 0; gotG = 0; }
  function sparksAlong(points, gap = 6.5, skipStart = 9, skipEnd = 6) {
    let acc = 0, next = skipStart, total = 0;
    for (let s = 0; s < points.length - 1; s++) total += Math.hypot(points[s + 1][0] - points[s][0], points[s + 1][1] - points[s][1]);
    for (let s = 0; s < points.length - 1 && S.length < MAXS; s++) {
      const [x0, z0] = points[s], [x1, z1] = points[s + 1], L = Math.hypot(x1 - x0, z1 - z0);
      while (next <= acc + L && S.length < MAXS) { if (next > total - skipEnd) break; const t = (next - acc) / L; S.push({ x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, on: true, fly: 0 }); next += gap; }
      acc += L;
    }
  }
  function addSpark(x, z) { if (S.length < MAXS) S.push({ x, z, on: true, fly: 0 }); }
  function clear(x, z, r) { return !collide(x, z, r).hit; }
  // golden sparks: half a block down a side street at 3 points of the route, so there is a real choice
  function goldenNear(points, from, extra = []) {
    const used = new Set(), cand = [];
    const onPath = (x, z) => { for (let s = 0; s < points.length - 1; s++) { const [x0, z0] = points[s], [x1, z1] = points[s + 1]; const dx = x1 - x0, dz = z1 - z0, L2 = dx * dx + dz * dz || 1; const t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / L2)); if (Math.hypot(x - x0 - dx * t, z - z0 - dz * t) < 8) return true; } return false; };
    // every crossing the route passes
    const nodes = [];
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) if (onPath(LINES[i], LINES[j])) nodes.push([i, j]);
    for (const [i, j] of nodes) for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii > N || jj > N) continue;
      const x = (LINES[i] + LINES[ii]) / 2, z = (LINES[j] + LINES[jj]) / 2;
      if (onPath(x, z) || !clear(x, z, 1.5)) continue;
      const d = Math.hypot(x - from.x, z - from.z); if (d < 25) continue;
      cand.push({ x, z, d });
    }
    extra.forEach(e => cand.push(e));
    cand.sort((a, b) => a.d - b.d);
    // spread them out: early, middle, late along the route
    const pickN = [];
    if (cand.length) {
      for (const f of [.15, .5, .85]) {
        let k = Math.min(cand.length - 1, Math.floor(f * cand.length));
        for (let tries = 0; tries < cand.length && (used.has(k) || pickN.some(p => Math.hypot(p.x - cand[k].x, p.z - cand[k].z) < 30)); tries++) k = (k + 1) % cand.length;
        if (!used.has(k)) { used.add(k); pickN.push(cand[k]); }
      }
    }
    G.length = 0; pickN.forEach(p => G.push({ x: p.x, z: p.z, on: true, fly: 0 }));
    // short routes: top up with side streets around the start and the goal, so there are always 3
    const end = points[points.length - 1];
    for (let tries = 0; tries < 300 && G.length < 3; tries++) {
      const base = tries % 2 ? end : [from.x, from.z], i = Math.floor(Math.random() * (N + 1)), j = Math.floor(Math.random() * N), along = Math.random() < .5;
      const x = along ? LINES[i] : (LINES[j] + LINES[j + 1]) / 2, z = along ? (LINES[j] + LINES[j + 1]) / 2 : LINES[i];
      const d = Math.hypot(x - base[0], z - base[1]);
      if (d < 22 || d > 75 || onPath(x, z) || !clear(x, z, 1.5) || Math.hypot(x - from.x, z - from.z) < 20) continue;
      if (G.some(g => Math.hypot(g.x - x, g.z - z) < 30)) continue;
      G.push({ x, z, on: true, fly: 0 });
    }
  }
  function setGolden(list) { G.length = 0; list.slice(0, 3).forEach(p => G.push({ x: p.x, z: p.z, on: true, fly: 0 })); }

  /* each frame: spin, magnet and collect. returns {spark, gold} counts collected this frame */
  function update(dt, t, px, pz, inCar, py = 0) {
    let s1 = 0, g1 = 0; const R = inCar ? 3.2 : 1.8, MAG = inCar ? 5.5 : 3.2;
    q.setFromAxisAngle(yAx, t * 2.2);
    for (let i = 0; i < MAXS; i++) {
      const s = S[i];
      if (!s || !s.on) { sc.setScalar(0); m4.compose(v.set(0, -50, 0), q, sc); sparks.setMatrixAt(i, m4); continue; }
      const d = Math.hypot(px - s.x, pz - s.z);
      if (d < MAG) { s.fly += dt * 6; const k = Math.min(1, dt * (8 + s.fly * 6)); s.x += (px - s.x) * k; s.z += (pz - s.z) * k; }
      if (d < R) { s.on = false; got++; s1++; }
      sc.setScalar(s.on ? 1 : 0); m4.compose(v.set(s.x, 1.25 + Math.sin(t * 3 + i) * .2 + py, s.z), q, sc); sparks.setMatrixAt(i, m4);
    }
    sparks.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < 3; i++) {
      const g = G[i];
      if (!g || !g.on) { sc.setScalar(0); m4.compose(v.set(0, -50, 0), q, sc); golds.setMatrixAt(i, m4); pillars.setMatrixAt(i, m4); continue; }
      const d = Math.hypot(px - g.x, pz - g.z);
      if (d < MAG + 1) { const k = Math.min(1, dt * 7); g.x += (px - g.x) * k; g.z += (pz - g.z) * k; }
      if (d < R + .8) { g.on = false; gotG++; g1++; }
      sc.setScalar(1 + Math.sin(t * 5) * .1); m4.compose(v.set(g.x, 1.9 + Math.sin(t * 2.5 + i) * .35 + py, g.z), q, sc); golds.setMatrixAt(i, m4);
      sc.set(1, 1 + py / 26, 1); m4.compose(v.set(g.x, 0, g.z), new THREE.Quaternion(), sc); pillars.setMatrixAt(i, m4);
    }
    golds.instanceMatrix.needsUpdate = true; pillars.instanceMatrix.needsUpdate = true;
    chev.offset.y = (chev.offset.y - dt * .9) % 1;
    return { s1, g1 };
  }
  return {
    plan, show, hide, distTo, sparksAlong, addSpark, goldenNear, setGolden, clearSparks, update,
    get pts() { return pts; }, get got() { return got; }, get gotG() { return gotG; }, get goldTotal() { return G.length; },
    get golds() { return G; }, get sparks() { return S; }
  };
}
