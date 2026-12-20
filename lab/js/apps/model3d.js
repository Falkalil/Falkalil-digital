/* تطبيق: التصميم ثلاثي الأبعاد (يشبه تينكركاد) — LAB.model3d: واجهة التصحيح
   مساحة عمل شبكية، أشكال أساسية، تحريك/تحجيم/تدوير بالمقابض أو الحقول، تجميع وطرح بالمفرغ، محاذاة، عرض من زوايا
   تصميم: أ. فهد الشيخي */
(function () {
const { $, $$, el, AR } = LAB;
let T = null, OC = null;
const U = p => new URL(p, document.baseURI).href;
async function loadThree() { if (T) return; T = await import(U('lib/three.module.min.js')); OC = (await import(U('lib/three-addons/controls/OrbitControls.js'))).OrbitControls; }

/* ═════════ محرّك الطرح والدمج (BSP) ═════════ */
class Vx { constructor(p, n, c) { this.p = p; this.n = n; this.c = c; }
  clone() { return new Vx(this.p.slice(), this.n.slice(), this.c.slice()); }
  lerp(o, t) { const L = (a, b) => a.map((v, i) => v + (b[i] - v) * t); return new Vx(L(this.p, o.p), L(this.n, o.n), L(this.c, o.c)); } }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
class Pl { constructor(n, w) { this.n = n; this.w = w; }
  flipped() { return new Pl(this.n.map(v => -v), -this.w); } }
function planeOf(v) { const a = v[0].p, b = v[1].p, c = v[2].p; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  let n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...n); if (l < 1e-12) return null; n = n.map(x => x / l); return new Pl(n, dot(n, a)); }
class Poly { constructor(v, pl) { this.v = v; this.pl = pl; }
  clone() { return new Poly(this.v.map(x => x.clone()), this.pl); }
  flip() { this.v.reverse(); this.v.forEach(x => { x.n = x.n.map(q => -q); }); this.pl = this.pl.flipped(); } }
const EPS = 1e-5;
function split(pl, poly, cf, cb, front, back) {
  let pt = 0; const types = poly.v.map(v => { const t = dot(pl.n, v.p) - pl.w; const ty = t < -EPS ? 2 : t > EPS ? 1 : 0; pt |= ty; return ty; });
  if (pt === 0) (dot(pl.n, poly.pl.n) > 0 ? cf : cb).push(poly);
  else if (pt === 1) front.push(poly); else if (pt === 2) back.push(poly);
  else { const f = [], b = [], n = poly.v.length;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, ti = types[i], tj = types[j], vi = poly.v[i], vj = poly.v[j];
      if (ti !== 2) f.push(vi); if (ti !== 1) b.push(ti !== 2 ? vi.clone() : vi);
      if ((ti | tj) === 3) { const t = (pl.w - dot(pl.n, vi.p)) / dot(pl.n, [vj.p[0] - vi.p[0], vj.p[1] - vi.p[1], vj.p[2] - vi.p[2]]); const v = vi.lerp(vj, t); f.push(v); b.push(v.clone()); } }
    if (f.length >= 3) front.push(new Poly(f, poly.pl)); if (b.length >= 3) back.push(new Poly(b, poly.pl)); } }
class Node { constructor(polys) { this.plane = null; this.front = null; this.back = null; this.polygons = []; if (polys) this.build(polys); }
  invert() { this.polygons.forEach(p => p.flip()); if (this.plane) this.plane = this.plane.flipped(); this.front && this.front.invert(); this.back && this.back.invert(); const t = this.front; this.front = this.back; this.back = t; }
  clipPolygons(polys) { if (!this.plane) return polys.slice(); let f = [], b = []; polys.forEach(p => split(this.plane, p, f, b, f, b)); if (this.front) f = this.front.clipPolygons(f); b = this.back ? this.back.clipPolygons(b) : []; return f.concat(b); }
  clipTo(bsp) { this.polygons = bsp.clipPolygons(this.polygons); this.front && this.front.clipTo(bsp); this.back && this.back.clipTo(bsp); }
  allPolygons() { let r = this.polygons.slice(); if (this.front) r = r.concat(this.front.allPolygons()); if (this.back) r = r.concat(this.back.allPolygons()); return r; }
  build(polys) { const st = [[this, polys]]; while (st.length) { const [nd, ps] = st.pop(); if (!ps.length) continue; if (!nd.plane) nd.plane = ps[ps.length >> 1].pl; const f = [], b = []; ps.forEach(p => split(nd.plane, p, nd.polygons, nd.polygons, f, b)); if (f.length) { nd.front = nd.front || new Node(); st.push([nd.front, f]); } if (b.length) { nd.back = nd.back || new Node(); st.push([nd.back, b]); } } } }
const cl = P => P.map(p => p.clone());
function csgSub(A, B) { const a = new Node(cl(A)), b = new Node(cl(B)); a.invert(); a.clipTo(b); b.clipTo(a); b.invert(); b.clipTo(a); b.invert(); a.build(b.allPolygons()); a.invert(); return a.allPolygons(); }
function csgUni(A, B) { const a = new Node(cl(A)), b = new Node(cl(B)); a.clipTo(b); b.clipTo(a); b.invert(); b.clipTo(a); b.invert(); a.build(b.allPolygons()); return a.allPolygons(); }
function unionAll(L) { if (L.length === 1) return L[0]; const tot = L.reduce((s, x) => s + x.length, 0); if (tot > 3500) return [].concat(...L); return L.reduce((a, b) => csgUni(a, b)); }
function polysToGeom(P) {
  const pos = [], nor = [], col = [];
  P.forEach(p => { for (let i = 1; i < p.v.length - 1; i++) [p.v[0], p.v[i], p.v[i + 1]].forEach(v => { pos.push(...v.p); const l = Math.hypot(...v.n) || 1; nor.push(v.n[0] / l, v.n[1] / l, v.n[2] / l); col.push(...v.c); }); });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); return g; }

/* ═════════ الأشكال ═════════ */
const KINDS = {
  box: { ar: 'مكعب', mk: () => new T.BoxGeometry(1, 1, 1) },
  cyl: { ar: 'أسطوانة', mk: () => new T.CylinderGeometry(.5, .5, 1, 40) },
  sphere: { ar: 'كرة', mk: () => new T.SphereGeometry(.5, 32, 20) },
  pyramid: { ar: 'هرم', mk: () => new T.ConeGeometry(Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4) },
  cone: { ar: 'مخروط', mk: () => new T.ConeGeometry(.5, 1, 40) },
  text: { ar: 'نص' }, group: { ar: 'مجموعة' },
};
const COLORS = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#00acc1', '#1e88e5', '#8e24aa', '#ec407a', '#8d6e63', '#9e9e9e', '#ffffff', '#212121'];
const DEF = { w: 20, d: 20, h: 20 };
const geomCache = {};
function primGeom(kind) { if (!geomCache[kind]) { let g = KINDS[kind].mk().toNonIndexed(); g.deleteAttribute('uv'); g.computeBoundingBox(); geomCache[kind] = g; } return geomCache[kind]; }
function textGeom(txt) {
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'); const H = 34, f = `700 ${H * 1.1}px Tajawal, Arial`; cx.font = f; const W = Math.max(8, Math.ceil(cx.measureText(txt).width) + 4); cv.width = W; cv.height = H;
  cx.font = f; cx.fillStyle = '#000'; cx.textBaseline = 'middle'; cx.direction = 'rtl'; cx.textAlign = 'center'; cx.fillText(txt, W / 2, H / 2 + 1);
  const d = cx.getImageData(0, 0, W, H).data, pos = [], nor = [], boxes = [];
  for (let y = 0; y < H; y++) { let x = 0; while (x < W) { if (d[(y * W + x) * 4 + 3] > 110) { let x2 = x; while (x2 < W && d[(y * W + x2) * 4 + 3] > 110) x2++; boxes.push([x, x2, y]); x = x2; } else x++; } }
  if (!boxes.length) boxes.push([0, 1, 0]);
  const mnx = Math.min(...boxes.map(b => b[0])), mxx = Math.max(...boxes.map(b => b[1])), mny = Math.min(...boxes.map(b => b[2])), mxy = Math.max(...boxes.map(b => b[2])) + 1, sw = mxx - mnx, sh = mxy - mny;
  const bg = new T.BoxGeometry(1, 1, 1).toNonIndexed(); const bp = bg.attributes.position.array, bn = bg.attributes.normal.array;
  boxes.forEach(([x1, x2, y]) => { const cx_ = ((x1 + x2) / 2 - mnx) / sw - .5, w_ = (x2 - x1) / sw, cz_ = (y + .5 - mny) / sh - .5, d_ = 1 / sh; for (let i = 0; i < bp.length; i += 3) { pos.push(bp[i] * w_ + cx_, bp[i + 1], bp[i + 2] * d_ + cz_); nor.push(bn[i], bn[i + 1], bn[i + 2]); } });
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.aspect = sw / sh; return g; }
function baseGeom(it) { if (it.kind === 'group') return it._geom; if (it.kind === 'text') { if (!it._tg || it._tt !== it.text) { it._tg = textGeom(it.text); it._tt = it.text; } return it._tg; } return primGeom(it.kind); }
function matOf(it) { const m = new T.Matrix4(); const q = new T.Quaternion().setFromEuler(new T.Euler(it.rx * Math.PI / 180, it.rz * Math.PI / 180, it.ry * Math.PI / 180, 'YXZ')); const b = it.kind === 'group' ? it._bs : [1, 1, 1]; return m.compose(new T.Vector3(it.x, it.z + it.h / 2, -it.y), q, new T.Vector3(it.w / b[0], it.h / b[1], it.d / b[2])); }
function worldPolys(it, ov) {
  const g = baseGeom(it), M = matOf(it), NM = new T.Matrix3().getNormalMatrix(M), P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color ? g.attributes.color.array : null;
  const base = new T.Color(ov || it.color), out = [], v = new T.Vector3(), n = new T.Vector3();
  for (let i = 0; i < P.length; i += 9) { const vs = []; for (let k = 0; k < 3; k++) { const j = i + k * 3; v.set(P[j], P[j + 1], P[j + 2]).applyMatrix4(M); n.set(N[j], N[j + 1], N[j + 2]).applyMatrix3(NM).normalize();
      vs.push(new Vx([v.x, v.y, v.z], [n.x, n.y, n.z], (it.kind === 'group' && C && !it.uniform && !ov) ? [C[j], C[j + 1], C[j + 2]] : [base.r, base.g, base.b])); }
    const pl = planeOf(vs); if (pl) out.push(new Poly(vs, pl)); }
  return out; }
function bake(members) {
  const sol = [], hol = []; const fill = (members.find(m => !m.hole) || {}).color; members.forEach(m => (m.hole ? hol : sol).push(worldPolys(m, m.hole ? fill : null)));
  let res, isHole = false; if (sol.length) { res = unionAll(sol); hol.forEach(h => { if (res.length) res = csgSub(res, h); }); } else { res = unionAll(hol); isHole = true; }
  if (!res.length) return null; const g = polysToGeom(res); g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(new T.Vector3()), s = bb.getSize(new T.Vector3()); g.translate(-c.x, -c.y, -c.z);
  return { geom: g, size: [s.x, s.y, s.z], center: c, hole: isHole }; }

/* ═════════ الحالة ═════════ */
let items = [], sel = [], uid = 1, hist = [], hpos = -1, dirty = false, curFile = null, M3 = null, extraAligned = false;
const draftLight = () => { const d = LAB.st('draft', null); return d && d.items ? d : null; };
const strip = it => { const o = {}; Object.keys(it).forEach(k => { if (k[0] !== '_') o[k] = k === 'members' ? it.members.map(strip) : it[k]; }); return o; };
const serialize = () => items.map(strip);
function revive(it) { if (it.kind === 'group') { it.members.forEach(revive); const b = bake(it.members); if (b) { it._geom = b.geom; it._bs = b.size; } } if (!it.id) it.id = uid++; uid = Math.max(uid, (it.id || 0) + 1); return it; }
function mk(kind, o = {}) { const it = Object.assign({ id: uid++, kind, hole: false, color: ['#e53935', '#1e88e5', '#43a047', '#fb8c00', '#8e24aa', '#00acc1'][uid % 6], x: 0, y: 0, z: 0, w: DEF.w, d: DEF.d, h: DEF.h, rx: 0, ry: 0, rz: 0 }, o); if (kind === 'text') { it.text = it.text || 'نص'; const g = baseGeom(it); const a = g.aspect || 2; it.d = o.d || 15; it.w = o.w || Math.round(it.d * a); it.h = o.h || 10; } return it; }
const byId = id => items.find(i => i.id === id);
const snapshot = () => items.map(function c(i) { const o = Object.assign({}, i); delete o._obj; if (i.members) o.members = i.members.map(c); return o; });
function commit() { hist = hist.slice(0, hpos + 1); hist.push(snapshot()); if (hist.length > 60) hist.shift(); hpos = hist.length - 1; dirty = true; LAB.st('draft', { items: serialize() }, 1); onChange(); }
function restore(s) { items.forEach(i => disposeObj(i)); items = s.map(function c(i) { const o = Object.assign({}, i); delete o._obj; if (i.members) o.members = i.members.map(c); return o; }); sel = sel.filter(id => byId(id)); items.forEach(syncItem); onChange(); }
const undo = () => { if (hpos > 0) { hpos--; restore(hist[hpos]); dirty = true; LAB.st('draft', { items: serialize() }, 1); } };
const redo = () => { if (hpos < hist.length - 1) { hpos++; restore(hist[hpos]); dirty = true; LAB.st('draft', { items: serialize() }, 1); } };

/* ═════════ المشهد ═════════ */
let scene, cam, ren, ctl, raf = 0, needs = true, root, hgrp, selBox, ray, wrap, cv, cube;
function disposeObj(it) { if (it._obj) { it._obj.parent && it._obj.parent.remove(it._obj); it._obj.traverse(o => { if (o.geometry && o.geometry._own) o.geometry.dispose(); if (o.material) o.material.dispose && o.material.dispose(); }); it._obj = null; } }
function syncItem(it) {
  const geomKey = it.kind + (it.text || '') + (it._geom ? it._geom.uuid : '');
  if (!scene) return;
  if (it._obj && it._obj.userData.gk !== geomKey) disposeObj(it);
  if (!it._obj) {
    const g = baseGeom(it), mat = new T.MeshStandardMaterial({ roughness: .55, metalness: .05 }); const m = new T.Mesh(g, mat);
    const eg = new T.EdgesGeometry(g, 28), ln = new T.LineSegments(eg, new T.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: .28 })); eg._own = true; m.add(ln); m.userData = { id: it.id, gk: geomKey, ln }; root.add(m); it._obj = m; }
  const m = it._obj, mat = m.material; m.userData.id = it.id; mat.flatShading = false;
  if (it.hole) { mat.color.set('#7a8791'); mat.transparent = true; mat.opacity = .42; mat.depthWrite = false; mat.vertexColors = false; m.userData.ln.material.color.set('#455'); }
  else { mat.transparent = false; mat.opacity = 1; mat.depthWrite = true; const vc = it.kind === 'group' && !it.uniform; mat.vertexColors = vc; mat.color.set(vc ? '#ffffff' : it.color); m.userData.ln.material.color.set('#000'); }
  mat.needsUpdate = true; m.matrixAutoUpdate = false; m.matrix.copy(matOf(it)); m.matrixWorldNeedsUpdate = true; m.updateMatrixWorld(true);
  const on = sel.includes(it.id); mat.emissive.set(on ? '#1a56b0' : '#000000'); mat.emissiveIntensity = on ? .18 : 0; needs = true; }
function syncAll() { items.forEach(syncItem); updateHandles(); needs = true; }
function onChange() { if (!scene) { LAB.check(); return; } syncAll(); renderInspector(); renderList(); LAB.check(); }

/* مقابض التحكم */
let hnd = {}, drag = null;
function updateHandles() {
  while (hgrp.children.length) { const c = hgrp.children[0]; hgrp.remove(c); } hgrp.userData = {}; hnd = {};
  if (sel.length !== 1) return; const it = byId(sel[0]); if (!it || !it._obj) return;
  const q = new T.Quaternion().setFromEuler(new T.Euler(it.rx * Math.PI / 180, it.rz * Math.PI / 180, it.ry * Math.PI / 180, 'YXZ')), c = new T.Vector3(it.x, it.z + it.h / 2, -it.y);
  const fr = new T.Group(); fr.position.copy(c); fr.quaternion.copy(q); hgrp.add(fr); fr.userData.it = it.id;
  const bx = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(it.w, it.h, it.d)), new T.LineBasicMaterial({ color: 0x1565c0, depthTest: false })); bx.renderOrder = 9; fr.add(bx);
  const hm = col => new T.MeshBasicMaterial({ color: col, depthTest: false });
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz], i) => { const h = new T.Mesh(new T.BoxGeometry(1, 1, 1), hm(0xffffff)); h.position.set(sx * it.w / 2, -it.h / 2, sz * it.d / 2); h.userData = { hk: 'corner', sx, sz, base: 1 }; h.renderOrder = 10; fr.add(h); const e = new T.LineSegments(new T.EdgesGeometry(h.geometry), new T.LineBasicMaterial({ color: 0x1565c0, depthTest: false })); e.renderOrder = 11; h.add(e); });
  const top = new T.Mesh(new T.ConeGeometry(.7, 1.6, 4), hm(0x111111)); top.position.set(0, it.h / 2 + 0, 0); top.userData = { hk: 'height', base: 1 }; top.renderOrder = 10; fr.add(top);
  const rot = new T.Mesh(new T.TorusGeometry(1, .22, 6, 14, Math.PI * 1.1), hm(0xf9a825)); rot.position.set(it.w / 2 + 2, -it.h / 2, it.d / 2 + 2); rot.rotation.x = Math.PI / 2; rot.userData = { hk: 'rotate', base: 1 }; rot.renderOrder = 10; fr.add(rot);
  hgrp.userData = { fr }; scaleHandles(); needs = true; }
function scaleHandles() { if (!hgrp.userData.fr) return; const k = cam.position.distanceTo(ctl.target) * .018; hgrp.userData.fr.children.forEach(h => { if (h.userData.hk) { if (h.userData.hk === 'corner') h.scale.setScalar(k * .9); else if (h.userData.hk === 'height') { h.scale.setScalar(k); h.position.y = byId(hgrp.userData.fr.userData.it).h / 2 + k * 1.2; } else h.scale.setScalar(k * 1.4); } }); }

/* ═════════ التفاعل مع المشهد ═════════ */
const ndc = (e) => { const r = cv.getBoundingClientRect(); return new T.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
const planeAt = y => new T.Plane(new T.Vector3(0, 1, 0), -y);
function hitPlane(e, y) { ray.setFromCamera(ndc(e), cam); const p = new T.Vector3(); return ray.ray.intersectPlane(planeAt(y), p) ? p : null; }
function pick(e) {
  ray.setFromCamera(ndc(e), cam);
  if (hgrp.userData.fr) { const hs = hgrp.userData.fr.children.filter(h => h.userData.hk); const r = ray.intersectObjects(hs, false); if (r.length) return { h: r[0].object }; }
  const ms = items.map(i => i._obj).filter(Boolean); const r = ray.intersectObjects(ms, false); if (r.length) return { it: byId(r[0].object.userData.id) };
  return null; }
const sn = (v, s = 1) => Math.round(v / s) * s;
function down(e) {
  if (e.button > 0 && e.pointerType === 'mouse') return;
  if (e.target.closest && e.target.closest('.m3-vc,.m3-vbtn')) return;
  const p = pick(e); const multi = e.shiftKey || (M3 && M3.multi);
  if (!p) { drag = { empty: true, x: e.clientX, y: e.clientY, multi }; return; }
  ctl.enabled = false; cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
  if (p.h) { const it = byId(hgrp.userData.fr.userData.it), k = p.h.userData.hk; drag = { k, it, snap: Object.assign({}, it), moved: false }; if (k === 'rotate') { const c = new T.Vector3(it.x, 0, -it.y); const h = hitPlane(e, it.z); drag.a0 = h ? Math.atan2(h.x - c.x, h.z - c.z) : 0; drag.r0 = it.rz; } if (k === 'corner') drag.hd = p.h.userData; return; }
  const it = p.it; if (multi) { sel = sel.includes(it.id) ? sel.filter(i => i !== it.id) : sel.concat(it.id); } else if (!sel.includes(it.id)) sel = [it.id];
  syncAll(); renderInspector(); renderList();
  const h = hitPlane(e, it.z); drag = { k: 'move', it, h0: h, snap: sel.map(id => Object.assign({}, byId(id))), moved: false }; }
function move(e) {
  if (!drag) return; if (drag.empty) return;
  const it = drag.it; const s0 = drag.snap;
  if (drag.k === 'move') { const h = hitPlane(e, it.z); if (!h || !drag.h0) return; const dx = sn(h.x - drag.h0.x), dy = sn(-(h.z - drag.h0.z)); if (!drag.moved && !dx && !dy) return; drag.moved = true; drag.snap.forEach(s => { const o = byId(s.id); o.x = s.x + dx; o.y = s.y + dy; }); }
  else if (drag.k === 'height') { ray.setFromCamera(ndc(e), cam); const c = new T.Vector3(s0.x, s0.z, -s0.y), nrm = cam.getWorldDirection(new T.Vector3()); nrm.y = 0; if (nrm.lengthSq() < 1e-6) nrm.set(0, 0, 1); nrm.normalize(); const pl = new T.Plane().setFromNormalAndCoplanarPoint(nrm, c), p = new T.Vector3(); if (!ray.ray.intersectPlane(pl, p)) return; const nh = Math.max(1, sn(p.y - s0.z)); drag.moved = true; if (LAB.model3d.lock()) { const f = nh / s0.h; it.w = Math.max(1, Math.round(s0.w * f)); it.d = Math.max(1, Math.round(s0.d * f)); } it.h = nh; }
  else if (drag.k === 'corner') { const h = hitPlane(e, s0.z); if (!h) return; const th = s0.rz * Math.PI / 180, c = Math.cos(th), s = Math.sin(th); const R = (x, z) => [x * c + z * s, -x * s + z * c]; const hd = drag.hd; const aOff = R(-hd.sx * s0.w / 2, -hd.sz * s0.d / 2), ax = s0.x + aOff[0], az = -s0.y + aOff[1]; const vx = h.x - ax, vz = h.z - az; const lx = vx * c - vz * s, lz = vx * s + vz * c; let nw = Math.max(1, sn(Math.abs(lx))), nd = Math.max(1, sn(Math.abs(lz)));
    if (e.shiftKey || LAB.model3d.lock()) { const f = Math.max(nw / s0.w, nd / s0.d); nw = Math.max(1, Math.round(s0.w * f)); nd = Math.max(1, Math.round(s0.d * f)); it.h = Math.max(1, Math.round(s0.h * f)); }
    const mx = hd.sx * nw / 2, mz = hd.sz * nd / 2; const off = R(mx, mz); it.w = nw; it.d = nd; it.x = ax + off[0]; it.y = -(az + off[1]); drag.moved = true; }
  else if (drag.k === 'rotate') { const c = new T.Vector3(it.x, 0, -it.y), h = hitPlane(e, it.z); if (!h) return; const a = Math.atan2(h.x - c.x, h.z - c.z); let d = (a - drag.a0) * 180 / Math.PI; it.rz = ((sn(drag.r0 + d, 15) % 360) + 360) % 360; drag.moved = true; }
  syncAll(); renderInspector(true); }
function up(e) {
  if (!drag) return; const d = drag; drag = null; ctl.enabled = true;
  if (d.empty) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4 && !d.multi) { sel = []; syncAll(); renderInspector(); renderList(); } return; }
  if (d.moved) { LAB.event('m3:' + (d.k === 'move' ? 'move' : d.k === 'rotate' ? 'rotate' : 'resize')); commit(); } }

/* ═════════ عمليات ═════════ */
function place(kind, o = {}) {
  const spots = [[0, 0], [30, 0], [-30, 0], [0, 30], [0, -30], [30, 30], [-30, -30], [30, -30], [-30, 30], [60, 0], [-60, 0]]; let sp = spots[0];
  if (o.x === undefined) { for (const s of spots) { if (!items.some(i => !i.z && Math.abs(i.x - s[0]) < 8 && Math.abs(i.y - s[1]) < 8)) { sp = s; break; } } o.x = sp[0]; o.y = sp[1]; }
  Object.keys(o).forEach(k => o[k] === undefined && delete o[k]); const it = mk(kind, o); items.push(it); sel = [it.id]; commit(); LAB.event('m3:add'); LAB.event('m3:add:' + kind); if (it.hole) LAB.event('m3:addhole'); return it; }
const selItems = () => sel.map(byId).filter(Boolean);
function dup() { const s = selItems(); if (!s.length) return; const n = []; s.forEach(i => { const c = Object.assign({}, strip(i)); if (c.members) c.members = JSON.parse(JSON.stringify(c.members)); c.id = uid++; c.x += 12; c.y -= 12; const r = revive(c); if (i.kind === 'text') r._tt = null; n.push(r); }); items.push(...n); sel = n.map(i => i.id); commit(); LAB.event('m3:dup'); }
function del() { if (!sel.length) return; items.filter(i => sel.includes(i.id)).forEach(disposeObj); items = items.filter(i => !sel.includes(i.id)); sel = []; commit(); LAB.event('m3:del'); }
function group() {
  const s = selItems(); if (s.length < 2) return LAB.toast('حدّد شكلين أو أكثر أولًا (اضغط Shift أو زر «تحديد متعدد»)');
  const b = bake(s.map(i => i)); if (!b) return LAB.toast('لم يبقَ أي جسم بعد الطرح!');
  const members = s.map(i => strip(i)); const solids = s.filter(i => !i.hole), col = (solids[0] || s[0]).color;
  const bb = b.size, g = { id: uid++, kind: 'group', hole: b.hole, color: col, uniform: false, x: b.center.x, y: -b.center.z, z: b.center.y - bb[1] / 2, w: bb[0], d: bb[2], h: bb[1], rx: 0, ry: 0, rz: 0, members, _geom: b.geom, _bs: bb, m0: [b.center.x, b.center.y, b.center.z] };
  members.forEach(revive); s.forEach(disposeObj); items = items.filter(i => !sel.includes(i.id)); items.push(g); sel = [g.id]; commit(); LAB.event('m3:group'); if (s.some(i => i.hole) && s.some(i => !i.hole)) LAB.event('m3:subtract'); LAB.toast('✔ تم التجميع'); }
function ungroup() {
  const gs = selItems().filter(i => i.kind === 'group'); if (!gs.length) return LAB.toast('حدّد مجموعة لفك تجميعها'); const out = [];
  gs.forEach(g => { const Mg = matOf(g), M0 = new T.Matrix4().makeTranslation(g.m0 ? g.m0[0] : g.x, g.m0 ? g.m0[1] : g.z + g.h / 2, g.m0 ? g.m0[2] : -g.y); const D = Mg.clone().multiply(M0.invert());
    g.members.forEach(m => { const mm = new T.Matrix4().multiplyMatrices(D, matOf(m)), p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); mm.decompose(p, q, s); const e = new T.Euler().setFromQuaternion(q, 'YXZ'), b = m.kind === 'group' ? m._bs : [1, 1, 1];
      const n = Object.assign({}, m); n.w = b[0] * s.x; n.h = b[1] * s.y; n.d = b[2] * s.z; n.x = p.x; n.y = -p.z; n.z = p.y - n.h / 2; n.rx = e.x * 180 / Math.PI; n.rz = e.y * 180 / Math.PI; n.ry = e.z * 180 / Math.PI; ['w', 'h', 'd', 'x', 'y', 'z', 'rx', 'ry', 'rz'].forEach(k => n[k] = +n[k].toFixed(2)); n.id = uid++; delete n._obj; out.push(n); }); disposeObj(g); });
  items = items.filter(i => !gs.includes(i)); items.push(...out); sel = out.map(i => i.id); commit(); LAB.event('m3:ungroup'); }
function setColor(c) { selItems().forEach(i => { i.color = c; if (i.kind === 'group') i.uniform = true; }); commit(); LAB.event('m3:color'); }
function setHole(h) { selItems().forEach(i => { i.hole = h; }); commit(); LAB.event('m3:hole'); }
function bbOf(it) { return new T.Box3().setFromObject(it._obj); }
function align(axis, mode) {
  const s = selItems(); if (s.length < 2) return LAB.toast('حدّد شكلين أو أكثر للمحاذاة'); const bs = s.map(bbOf), u = new T.Box3(); bs.forEach(b => u.union(b));
  const ax = { X: 'x', Y: 'z', Z: 'y' }[axis]; const tgt = mode === 'min' ? u.min[ax] : mode === 'max' ? u.max[ax] : (u.min[ax] + u.max[ax]) / 2;
  s.forEach((it, i) => { const b = bs[i], cur = mode === 'min' ? b.min[ax] : mode === 'max' ? b.max[ax] : (b.min[ax] + b.max[ax]) / 2, dl = tgt - cur; if (axis === 'X') it.x += dl; else if (axis === 'Y') it.y -= dl; else it.z += dl; });
  s.forEach(i => ['x', 'y', 'z'].forEach(k => i[k] = +i[k].toFixed(2))); commit(); extraAligned = true; LAB.event('m3:align'); }
function drop() { selItems().forEach(i => { i.z = 0; }); commit(); }

/* ═════════ حفظ وتصدير ═════════ */
function stlText() {
  const P = []; items.filter(i => !i.hole).forEach(i => P.push(...worldPolys(i))); let s = 'solid model\n';
  P.forEach(p => { for (let k = 1; k < p.v.length - 1; k++) { const a = p.v[0].p, b = p.v[k].p, c = p.v[k + 1].p; const m = k => [k[0], -k[2], k[1]]; const A = m(a), B = m(b), C = m(c); s += `facet normal ${p.pl.n[0]} ${-p.pl.n[2]} ${p.pl.n[1]}\n outer loop\n  vertex ${A.join(' ')}\n  vertex ${B.join(' ')}\n  vertex ${C.join(' ')}\n endloop\nendfacet\n`; } }); return s + 'endsolid model\n'; }
function exportSTL() { if (!items.length) return LAB.toast('لا توجد أشكال للتصدير'); const nm = (curFile || 'نموذجي'); const a = el('a', { href: URL.createObjectURL(new Blob([stlText()], { type: 'model/stl' })), download: nm + '.stl' }); document.body.appendChild(a); a.click(); a.remove(); LAB.event('m3:export'); LAB.toast('⬇️ تم تصدير ملف STL'); }
function saveAs(name) { name = (name || '').trim(); if (!name) return; LAB.fs.save({ name, ext: 'stl', app: 'model3d', items: serialize() }); curFile = name; dirty = false; M3.title.textContent = name + ' - التصميم ثلاثي الأبعاد'; LAB.toast('✔ تم حفظ «' + name + '» في المستندات'); LAB.beep(880, .1); LAB.check(); }
function doSave() { if (!items.length) return LAB.toast('صمّم شيئًا أولًا ثم احفظه'); if (curFile) saveAs(curFile); else LAB.prompt2('اسم التصميم', 'مركز المملكة', saveAs); }
function loadFile(f) { const x = f.items ? f : LAB.fs.get(f.name, 'stl'); if (!x) return; items.forEach(disposeObj); items = JSON.parse(JSON.stringify(x.items)).map(revive); sel = []; curFile = x.name; dirty = false; hist = []; hpos = -1; commit(); dirty = false; if (M3) M3.title.textContent = x.name + ' - التصميم ثلاثي الأبعاد'; fitView(); }
function newDoc() { if (dirty && items.length && !confirm('هل تريد بدء تصميم جديد؟ ستفقد التغييرات غير المحفوظة.')) return; items.forEach(disposeObj); items = []; sel = []; curFile = null; hist = []; hpos = -1; commit(); dirty = false; if (M3) M3.title.textContent = 'تصميم جديد - التصميم ثلاثي الأبعاد'; }

/* ═════════ الكاميرا وزاوية العرض ═════════ */
const HOME = [120, 95, 165];
function setView(v) { const t = ctl.target.clone(), d = Math.max(60, cam.position.distanceTo(t)); const D = { front: [0, .0001, 1], back: [0, .0001, -1], right: [1, .0001, 0], left: [-1, .0001, 0], top: [0, 1, .0001], bottom: [0, -1, .0001] }[v]; if (v === 'home') { ctl.target.set(0, 25, 0); cam.position.set(...HOME); } else { const dir = new T.Vector3(...D).normalize(); cam.position.copy(t).addScaledVector(dir, d); } cam.lookAt(ctl.target); ctl.update(); needs = true; LAB.event('m3:view'); M3.views = (M3.views || 0) + 1; }
function fitView() { if (!items.length) return setView('home'); const b = new T.Box3(); items.forEach(i => i._obj && b.union(bbOf(i))); const c = b.getCenter(new T.Vector3()), r = Math.max(30, b.getSize(new T.Vector3()).length()); ctl.target.copy(c); const dir = cam.position.clone().sub(ctl.target).normalize(); cam.position.copy(c).addScaledVector(dir, r * 1.4 + 40); ctl.update(); needs = true; }

/* ═════════ الواجهة ═════════ */
const CSS = `
.m3{background:#eef2f6;font-size:13px;color:#233}
.m3-bar{height:42px;flex:none;display:flex;gap:3px;align-items:center;padding:0 8px;background:#fff;border-bottom:1px solid #d5dbe1;overflow-x:auto}
.m3-bar button{height:30px;border:1px solid #cfd6dd;border-radius:6px;background:#f7f9fb;padding:0 7px;font-size:12px;white-space:nowrap;display:flex;align-items:center;gap:4px;color:#233}
.m3-bar button:hover{background:#e3eef9;border-color:#6aa4d8}.m3-bar button.on{background:#cfe4fa;border-color:#2b7be4}.m3-bar button:disabled{opacity:.4}
.m3-bar i{width:1px;height:22px;background:#d5dbe1;margin:0 3px;flex:none}
.m3-main{flex:1;min-height:0;display:flex}
.m3-lib{width:150px;flex:none;background:#fff;border-left:1px solid #d5dbe1;overflow:auto;padding:8px 6px}
.m3-lib h4{margin:6px 2px;font-size:12px;color:#567}
.m3-g{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.m3-t{border:1px solid #d5dbe1;border-radius:8px;background:#f7f9fb;padding:6px 2px 4px;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:11.5px;touch-action:none;user-select:none;-webkit-user-select:none}
.m3-t:hover{border-color:#2b7be4;background:#eaf3fd}.m3-t svg{width:38px;height:38px}
.m3-t.hole svg *{fill:url(#m3h)!important;stroke:#667!important}
.m3-view{flex:1;min-width:0;position:relative;background:#fff}
.m3-view canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:0}
.m3-vc{position:absolute;left:12px;top:12px;width:60px;height:60px;perspective:300px;z-index:3}
.m3-cube{position:absolute;inset:0;transform-style:preserve-3d}
.m3-cube div{position:absolute;inset:0;border:1px solid #6a8fb4;background:#dbe9f7e6;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:#18405f;backface-visibility:hidden;cursor:pointer}
.m3-cube div:hover{background:#9cc8f0}
.m3-vbtn{position:absolute;left:12px;top:84px;z-index:3;display:flex;flex-direction:column;gap:4px}
.m3-vbtn button{border:1px solid #cfd6dd;background:#fffffff0;border-radius:6px;height:28px;padding:0 8px;font-size:12px}
.m3-vbtn button:hover{background:#e3eef9}
.m3-hint{position:absolute;right:10px;bottom:8px;font-size:11.5px;color:#678;background:#ffffffd0;padding:2px 8px;border-radius:10px;z-index:2;pointer-events:none}
.m3-ins{width:208px;flex:none;background:#fff;border-right:1px solid #d5dbe1;overflow:auto;padding:8px}
.m3-ins h3{margin:0 0 6px;font-size:14px;color:#15445a}
.m3-ins .sub{font-size:11.5px;color:#678;margin:8px 0 3px;font-weight:700}
.m3-row{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.m3-row label{display:flex;flex-direction:column;font-size:11px;color:#567;gap:1px}
.m3-row input{width:100%;height:27px;border:1px solid #c8d0d8;border-radius:5px;padding:0 4px;font:12.5px Tajawal,sans-serif;text-align:center;direction:ltr}
.m3-row input:focus{border-color:#2b7be4;outline:0}
.m3-sw{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
.m3-sw button{height:22px;border:1px solid #0003;border-radius:4px;padding:0}
.m3-sw button.on{outline:2px solid #2b7be4;outline-offset:1px}
.m3-seg{display:flex;border:1px solid #c8d0d8;border-radius:6px;overflow:hidden}
.m3-seg button{flex:1;height:28px;border:0;background:#f7f9fb;font-size:12px}.m3-seg button.on{background:#2b7be4;color:#fff}
.m3-list{margin-top:10px;border-top:1px solid #e3e8ed;padding-top:6px}
.m3-list div[data-id]{padding:4px 6px;border-radius:5px;font-size:12px;cursor:pointer;display:flex;gap:6px;align-items:center}
.m3-list div[data-id]:hover{background:#eef4fb}.m3-list div.on{background:#cfe4fa;font-weight:700}
.m3-list i{width:10px;height:10px;border-radius:3px;border:1px solid #0004;flex:none}
.m3-empty{color:#789;font-size:12.5px;line-height:1.7;padding:6px 2px}
.m3-ghost{position:fixed;z-index:9999;pointer-events:none;opacity:.85;transform:translate(-50%,-50%)}
.m3-al{display:grid;grid-template-columns:auto 1fr 1fr 1fr;gap:6px;align-items:center;margin:10px 0}
.m3-al button{height:34px;border:1px solid #c8d0d8;border-radius:6px;background:#f7f9fb;font-size:13px}.m3-al button:hover{background:#cfe4fa;border-color:#2b7be4}
`;
const ICON = {
  box: '<svg viewBox="0 0 40 40"><path d="M6 14 L20 7 L34 14 L34 28 L20 35 L6 28Z" fill="#e53935" stroke="#7f1d1d"/><path d="M6 14 L20 21 L34 14 M20 21 V35" fill="none" stroke="#7f1d1d"/></svg>',
  cyl: '<svg viewBox="0 0 40 40"><ellipse cx="20" cy="10" rx="12" ry="5" fill="#fb8c00" stroke="#7a4300"/><path d="M8 10 V30 A12 5 0 0 0 32 30 V10" fill="#fb8c00" stroke="#7a4300"/><ellipse cx="20" cy="10" rx="12" ry="5" fill="#ffb74d" stroke="#7a4300"/></svg>',
  sphere: '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="14" fill="#1e88e5" stroke="#0d3c73"/><ellipse cx="20" cy="20" rx="14" ry="5" fill="none" stroke="#0d3c73" stroke-opacity=".5"/></svg>',
  pyramid: '<svg viewBox="0 0 40 40"><path d="M20 5 L35 28 L20 35 L5 28Z" fill="#43a047" stroke="#1b5e20"/><path d="M20 5 L20 35 M5 28 L35 28" stroke="#1b5e20" fill="none"/></svg>',
  cone: '<svg viewBox="0 0 40 40"><path d="M20 5 L33 29 A13 5 0 0 1 7 29Z" fill="#8e24aa" stroke="#4a148c"/></svg>',
  text: '<svg viewBox="0 0 40 40"><text x="20" y="29" font-size="26" font-weight="800" text-anchor="middle" fill="#1e88e5" font-family="Tajawal,Arial">أب</text></svg>',
};
const ORDER = ['box', 'cyl', 'sphere', 'pyramid', 'cone', 'text'];
let insEl = null, listEl = null;
function renderList() { if (!listEl) return; listEl.innerHTML = items.length ? items.map(i => `<div data-id="${i.id}" class="${sel.includes(i.id) ? 'on' : ''}"><i style="background:${i.hole ? '#9aa' : i.color}"></i>${i.hole ? 'مفرغ: ' : ''}${KINDS[i.kind].ar}${i.kind === 'group' ? ' (' + AR(i.members.length) + ')' : ''}</div>`).join('') : '<div style="color:#89a;cursor:default">لا توجد أشكال بعد</div>';
  $$('div[data-id]', listEl).forEach(d => d.onclick = e => { const id = +d.dataset.id; sel = (e.shiftKey || M3.multi) ? (sel.includes(id) ? sel.filter(x => x !== id) : sel.concat(id)) : [id]; syncAll(); renderInspector(); renderList(); }); }
let lock = false;
function fld(k, lab, v, step) { return `<label>${lab}<input data-k="${k}" type="number" step="${step || 1}" value="${+(+v).toFixed(2)}"></label>`; }
function renderInspector(light) {
  if (!insEl) return; const s = selItems();
  if (light && s.length === 1) { $$('input[data-k]', insEl).forEach(i => { if (document.activeElement !== i) i.value = +(+s[0][i.dataset.k]).toFixed(2); }); return; }
  if (!s.length) { insEl.innerHTML = `<h3>مفتش الشكل</h3><div class="m3-empty">اسحب شكلًا من القائمة إلى <b>مساحة العمل</b> الشبكية (أو اضغط عليه)، ثم حدّده لتغيير <b>موقعه</b> و<b>قياساته</b> و<b>لونه</b>.</div>`; return; }
  const one = s.length === 1, it = s[0], allHole = s.every(i => i.hole), allSolid = s.every(i => !i.hole);
  insEl.innerHTML = `<h3>${one ? KINDS[it.kind].ar + (it.hole ? ' (مفرغ)' : '') : 'تم تحديد ' + AR(s.length) + ' أشكال'}</h3>
  <div class="sub">النوع</div><div class="m3-seg"><button data-hole="0" class="${allSolid ? 'on' : ''}">جسم صلب</button><button data-hole="1" class="${allHole ? 'on' : ''}">مفرغ</button></div>
  <div class="sub">اللون</div><div class="m3-sw">${COLORS.map(c => `<button data-c="${c}" style="background:${c}" title="${c}" class="${one && it.color === c && !it.hole ? 'on' : ''}"></button>`).join('')}</div>
  ${one ? `${it.kind === 'text' ? `<div class="sub">النص</div><input id="m3txt" class="p2" style="height:30px;font-size:13px" value="${it.text}">` : ''}
  <div class="sub">الموقع (مم)</div><div class="m3-row">${fld('x', 'X', it.x)}${fld('y', 'Y', it.y)}${fld('z', 'Z', it.z)}</div>
  <div class="sub">الحجم (مم)</div><div class="m3-row">${fld('w', 'الطول', it.w)}${fld('d', 'العرض', it.d)}${fld('h', 'الارتفاع', it.h)}</div>
  <label style="display:flex;gap:6px;align-items:center;margin-top:5px;font-size:12px"><input type="checkbox" id="m3lk" ${lock ? 'checked' : ''}> الحفاظ على النسب</label>
  <div class="sub">الدوران (درجة)</div><div class="m3-row">${fld('rx', 'حول X', it.rx, 15)}${fld('ry', 'حول Y', it.ry, 15)}${fld('rz', 'حول Z', it.rz, 15)}</div>` : '<div class="m3-empty">يمكنك تجميع الأشكال المحددة أو محاذاتها من الشريط العلوي.</div>'}
  <div class="m3-list" id="m3ls2"></div>`;
  $$('[data-hole]', insEl).forEach(b => b.onclick = () => setHole(b.dataset.hole === '1'));
  $$('[data-c]', insEl).forEach(b => b.onclick = () => setColor(b.dataset.c));
  const lk = $('#m3lk', insEl); if (lk) lk.onchange = () => { lock = lk.checked; };
  const tx = $('#m3txt', insEl); if (tx) tx.onchange = () => { it.text = tx.value.trim() || 'نص'; const o = baseGeom(it); const a = o.aspect || 2; it.w = Math.round(it.d * a); commit(); };
  $$('input[data-k]', insEl).forEach(i => i.onchange = () => { const k = i.dataset.k; let v = parseFloat(i.value); if (isNaN(v)) return renderInspector(); const o = Object.assign({}, it);
    if (['w', 'd', 'h'].includes(k)) { v = Math.min(1000, Math.max(1, v)); if (lock) { const f = v / o[k]; ['w', 'd', 'h'].forEach(q => it[q] = Math.max(1, +(o[q] * f).toFixed(2))); } else it[k] = v; LAB.event('m3:resizefield'); }
    else { it[k] = v; if (k === 'x' || k === 'y' || k === 'z') LAB.event('m3:movefield'); else LAB.event('m3:rotfield'); }
    commit(); }); }
function alignDlg() { if (selItems().length < 2) return LAB.toast('حدّد شكلين أو أكثر للمحاذاة (Shift + نقر)'); LAB.modal(`<h2>⇔ محاذاة الأشكال المحددة</h2><p style="font-size:13px;margin:0">اختر كيف تُحاذى الأشكال على كل محور:</p><div class="m3-al"><b>الأفقي X</b><button data-a="X|min">يسار</button><button data-a="X|mid">وسط</button><button data-a="X|max">يمين</button><b>أمام-خلف Y</b><button data-a="Y|min">أمام</button><button data-a="Y|mid">وسط</button><button data-a="Y|max">خلف</button><b>الرأسي Z</b><button data-a="Z|min">أسفل</button><button data-a="Z|mid">وسط</button><button data-a="Z|max">أعلى</button></div><div style="text-align:left"><button class="sbtn" onclick="LAB.modal()">إغلاق</button></div>`); $$('[data-a]', $('#mbox')).forEach(b => b.onclick = () => { const [a, m] = b.dataset.a.split('|'); align(a, m); }); }

function openApp(W, arg) {
  M3 = W; W.el.classList.add('m3'); W.title.textContent = 'تصميم جديد - التصميم ثلاثي الأبعاد';
  W.body.innerHTML = `<div class="m3-bar"><button id="b-save">💾 حفظ</button><button id="b-exp">⬇️ STL</button><i></i><button id="b-undo">↶ تراجع</button><button id="b-redo">↷ إعادة</button><i></i><button id="b-dup">⧉ تكرار</button><button id="b-del">🗑️ حذف</button><button id="b-all">☑ الكل</button><button id="b-mul">⊞ متعدد</button><i></i><button id="b-grp">🔗 تجميع</button><button id="b-ung">✂ فك التجميع</button><button id="b-aln">⇔ محاذاة</button><button id="b-drop">⤓ إنزال</button><i></i><button id="b-new">📄 جديد</button></div>
  <div class="m3-main"><div class="m3-lib"><svg width="0" height="0" style="position:absolute"><defs><pattern id="m3h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#d9dee3"/><rect width="3" height="6" fill="#9aa4ad"/></pattern></defs></svg>
  <h4>أشكال أساسية</h4><div class="m3-g">${ORDER.map(k => `<div class="m3-t" data-k="${k}" data-h="0" title="${KINDS[k].ar}">${ICON[k]}${KINDS[k].ar}</div>`).join('')}</div>
  <h4>أشكال مفرغة</h4><div class="m3-g">${['box', 'cyl', 'sphere', 'cone', 'pyramid'].map(k => `<div class="m3-t hole" data-k="${k}" data-h="1" title="${KINDS[k].ar} مفرغ">${ICON[k]}${KINDS[k].ar}</div>`).join('')}</div>
  <div class="m3-list" style="margin-top:12px"><b style="font-size:12px;color:#567">الأشكال في المشهد</b><div id="m3ls"></div></div></div>
  <div class="m3-view" id="m3v"><canvas></canvas><div class="m3-vc"><div class="m3-cube"></div></div><div class="m3-vbtn"><button data-v="home">🏠 الرئيسية</button><button data-v="fit">⊡ ملاءمة</button></div><div class="m3-hint">مساحة العمل · اسحب للتدوير · عجلة الفأرة للتقريب</div></div>
  <div class="m3-ins" id="m3i"></div></div>`;
  insEl = $('#m3i', W.body); listEl = $('#m3ls', W.body); wrap = $('#m3v', W.body); cv = $('canvas', W.body);
  const cb = $('.m3-cube', W.body); cube = cb;
  [['front', 'أمام', 'translateZ(30px)'], ['back', 'خلف', 'rotateY(180deg) translateZ(30px)'], ['right', 'يمين', 'rotateY(90deg) translateZ(30px)'], ['left', 'يسار', 'rotateY(-90deg) translateZ(30px)'], ['top', 'أعلى', 'rotateX(90deg) translateZ(30px)'], ['bottom', 'أسفل', 'rotateX(-90deg) translateZ(30px)']].forEach(([v, t, tr]) => { const d = el('div', { 'data-v': v }, t); d.style.transform = tr; cb.appendChild(d); });
  $$('[data-v]', W.body).forEach(b => b.onclick = () => b.dataset.v === 'fit' ? fitView() : setView(b.dataset.v));
  const B = id => $('#' + id, W.body); B('b-save').onclick = doSave; B('b-exp').onclick = exportSTL; B('b-undo').onclick = undo; B('b-redo').onclick = redo; B('b-dup').onclick = dup; B('b-del').onclick = del; B('b-grp').onclick = group; B('b-ung').onclick = ungroup; B('b-aln').onclick = alignDlg; B('b-drop').onclick = drop; B('b-new').onclick = newDoc;
  B('b-all').onclick = () => { sel = items.map(i => i.id); syncAll(); renderInspector(); renderList(); };
  B('b-mul').onclick = () => { W.multi = !W.multi; B('b-mul').classList.toggle('on', W.multi); LAB.toast(W.multi ? 'التحديد المتعدد مفعّل: اضغط على عدة أشكال' : 'التحديد المتعدد متوقف'); };
  // مكتبة الأشكال: اسحب أو اضغط
  $$('.m3-t', W.body).forEach(t => { t.addEventListener('pointerdown', e => { if (e.button > 0 && e.pointerType === 'mouse') return; e.preventDefault(); const x0 = e.clientX, y0 = e.clientY; let ghost = null; const kind = t.dataset.k, hole = t.dataset.h === '1';
    const mv = ev => { if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) > 6) { ghost = el('div', { class: 'm3-ghost' }, ICON[kind]); ghost.style.width = ghost.style.height = '54px'; $('svg', ghost).style.cssText = 'width:54px;height:54px'; document.body.appendChild(ghost); } if (ghost) { ghost.style.left = ev.clientX + 'px'; ghost.style.top = ev.clientY + 'px'; } };
    const upf = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upf); removeEventListener('pointercancel', upf); if (ghost) { ghost.remove(); const r = cv.getBoundingClientRect(); if (ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom) { const h = hitPlane(ev, 0); if (h) place(kind, { hole, x: sn(h.x), y: sn(-h.z), color: hole ? '#7a8791' : undefined }); LAB.event('m3:dragdrop'); } } else place(kind, { hole }); };
    addEventListener('pointermove', mv); addEventListener('pointerup', upf); addEventListener('pointercancel', upf); }); });
  W.onArg = f => loadFile(f); W.onResize = () => resize();
  W.onClose = () => { if (dirty && items.length && !confirm('لم تحفظ التصميم. هل تريد إغلاق البرنامج؟')) return false; stop(); M3 = null; insEl = listEl = null; };
  renderInspector(); renderList();
  loadThree().then(() => { if (!M3) return; initScene(); if (arg && arg.items) loadFile(arg); else if (!items.length) { const d = draftLight(); if (d && d.items.length) { items = JSON.parse(JSON.stringify(d.items)).map(revive); hist = []; hpos = -1; commit(); dirty = false; } else { hist = [snapshot()]; hpos = 0; } } syncAll(); renderInspector(); renderList(); LAB.check(); }).catch(e => { console.error(e); W.body.innerHTML = '<div style="padding:30px">تعذّر تحميل محرك الرسم ثلاثي الأبعاد</div>'; });
}
function initScene() {
  scene = new T.Scene(); scene.background = new T.Color('#f6f8fb'); cam = new T.PerspectiveCamera(42, 1, 1, 3000);
  ren = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true }); ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  scene.add(new T.HemisphereLight(0xffffff, 0x9aa8b8, 1.05)); const dl = new T.DirectionalLight(0xffffff, 1.4); dl.position.set(80, 160, 100); scene.add(dl); const dl2 = new T.DirectionalLight(0xffffff, .5); dl2.position.set(-100, 60, -80); scene.add(dl2);
  const pl = new T.Mesh(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xcfe6f7, transparent: true, opacity: .55 })); pl.position.y = -.05; scene.add(pl);
  const g1 = new T.GridHelper(200, 40, 0x6aaed6, 0x9ccbe6), g2 = new T.GridHelper(200, 10, 0x2f7fb5, 0x2f7fb5); g1.material.transparent = g2.material.transparent = true; g1.material.opacity = .7; g2.material.opacity = .9; scene.add(g1, g2);
  const ed = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(200, 200).rotateX(-Math.PI / 2)), new T.LineBasicMaterial({ color: 0x1f6aa5 })); scene.add(ed);
  root = new T.Group(); scene.add(root); hgrp = new T.Group(); scene.add(hgrp); ray = new T.Raycaster();
  ctl = new OC(cam, cv); ctl.enableDamping = false; ctl.minDistance = 25; ctl.maxDistance = 900; ctl.maxPolarAngle = Math.PI * .995; ctl.target.set(0, 25, 0); ctl.mouseButtons = { LEFT: T.MOUSE.ROTATE, MIDDLE: T.MOUSE.DOLLY, RIGHT: T.MOUSE.PAN }; ctl.addEventListener('change', () => { needs = true; });
  cam.position.set(...HOME); cam.lookAt(ctl.target); ctl.update();
  wrap.addEventListener('pointerdown', down, true); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  M3.keyf = e => { if (!M3 || LAB.front !== 'model3d') return; if (/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || ''))) return; const k = e.key;
    if (k === 'Delete' || k === 'Backspace') { del(); e.preventDefault(); } else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'z') { undo(); e.preventDefault(); } else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'y') { redo(); e.preventDefault(); }
    else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'd') { dup(); e.preventDefault(); } else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'g') { e.shiftKey ? ungroup() : group(); e.preventDefault(); } else if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'a') { sel = items.map(i => i.id); syncAll(); renderInspector(); renderList(); e.preventDefault(); }
    else if (k.toLowerCase() === 'd' && !e.ctrlKey) drop(); else if (k.startsWith('Arrow') && sel.length) { const s = e.shiftKey ? 10 : 1; selItems().forEach(i => { if (k === 'ArrowLeft') i.x -= s; if (k === 'ArrowRight') i.x += s; if (k === 'ArrowUp') i.y += s; if (k === 'ArrowDown') i.y -= s; }); commit(); e.preventDefault(); } };
  addEventListener('keydown', M3.keyf);
  M3.ro = new ResizeObserver(resize); M3.ro.observe(wrap); resize(); loop(); }
function resize() { if (!ren || !wrap) return; const w = wrap.clientWidth, h = wrap.clientHeight; if (!w || !h) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); needs = true; }
function cubeCss() { const e = cam.matrixWorldInverse.elements, s = [1, -1, 1], m = []; for (let c = 0; c < 3; c++) { for (let r = 0; r < 3; r++) m.push(e[c * 4 + r] * s[r] * s[c]); m.push(0); } m.push(0, 0, 0, 1); cube.style.transform = `matrix3d(${m.join(',')})`; }
function loop() { raf = requestAnimationFrame(loop); if (!ren || !M3) return; ctl.update(); if (needs) { needs = false; cam.updateMatrixWorld(); scaleHandles(); ren.render(scene, cam); cubeCss(); } }
function stop() { cancelAnimationFrame(raf); if (M3 && M3.keyf) removeEventListener('keydown', M3.keyf); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); if (M3 && M3.ro) M3.ro.disconnect(); items.forEach(i => { i._obj = null; }); if (ren) { ren.dispose(); ren.forceContextLoss && ren.forceContextLoss(); } scene = ren = ctl = null; hnd = {}; }

/* ═════════ واجهة التصحيح ═════════ */
function lightItems() { return items.length || !draftLight() ? items.map(strip) : draftLight().items; }
function walk(L, f) { L.forEach(i => { f(i); if (i.members) walk(i.members, f); }); }
function flat(L) { const r = []; walk(L, i => r.push(i)); return r; }
LAB.model3d = {
  lock: () => lock, items: () => lightItems(), flat: () => flat(lightItems()),
  count() { return lightItems().length; },
  has(kind, hole) { return flat(lightItems()).some(i => i.kind === kind && !!i.hole === !!hole); },
  solidShapes() { return flat(lightItems()).filter(i => !i.hole && i.kind !== 'group' && i.kind !== 'text'); },
  groups() { return lightItems().filter(i => i.kind === 'group'); },
  /* مجموعة فيها فراغ وجسم صلب معًا */
  groupWithHole() { return lightItems().some(g => g.kind === 'group' && flat(g.members).some(i => i.hole && i.kind !== 'group') && flat(g.members).some(i => !i.hole && i.kind !== 'group')); },
  resized() { return flat(lightItems()).some(i => i.kind !== 'group' && (Math.abs(i.w - DEF.w) > .01 || Math.abs(i.d - DEF.d) > .01 || Math.abs(i.h - DEF.h) > .01) && i.kind !== 'text'); },
  tallest() { const L = lightItems(); let best = null; L.forEach(i => { if (i.hole) return; if (!best || i.h > best.h) best = i; }); return best; },
  /* أطول جسم ارتفاعه ≥ ضعف أكبر بعديه الأفقيين */
  tallRatio() { const t = this.tallest(); return t ? t.h / Math.max(t.w, t.d) : 0; },
  aligned: () => extraAligned, saved: () => curFile, dirty: () => dirty, selected: () => sel.slice(),
  select(ids) { sel = ids.slice(); syncAll(); renderInspector(); renderList(); },
  ready: () => !!scene,
  screenOf(id) { const it = byId(id); if (!it || !it._obj) return null; const b = bbOf(it), c = b.getCenter(new T.Vector3()).project(cam), r = cv.getBoundingClientRect(); return { x: r.left + (c.x + 1) / 2 * r.width, y: r.top + (1 - c.y) / 2 * r.height }; },
  handleScreen(k) { const f = hgrp && hgrp.userData.fr; if (!f) return null; const h = f.children.find(c => c.userData.hk === k && (k !== 'corner' || (c.userData.sx === 1 && c.userData.sz === 1))); if (!h) return null; const p = h.getWorldPosition(new T.Vector3()).project(cam), r = cv.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; },
  add: (k, o) => place(k, o || {}), undo, redo, group, ungroup, setView, stl: () => stlText(), freeze() { cancelAnimationFrame(raf); }, render() { needs = true; if (ren) { ctl.update(); cam.updateMatrixWorld(); scaleHandles(); ren.render(scene, cam); cubeCss(); } },
};
LAB.registerApp('model3d', { n: 'التصميم ثلاثي الأبعاد', ar: 'التصميم ثلاثي الأبعاد (تينكركاد)', ic: '🧊', c: '#0da9a6', w: 880, h: 680, css: CSS, open: openApp });
})();
