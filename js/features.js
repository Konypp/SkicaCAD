/* Kóta feature engine: replays the timeline (feature list) into bodies. Pure JS on top of K. */
const Engine = (() => {
'use strict';
const KK = (typeof K !== 'undefined') ? K : require('./kernel.js');
const PLANES = {
  XY: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] },
  XZ: { o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] },
  YZ: { o: [0, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [1, 0, 0] }
};
const FEATURE_LABEL = { spring: 'Pružina', buckle: 'Spona', articulate: 'Kloubový model', blob: 'Měkké spojení', skin: 'Kostra', sweep: 'Tažení po křivce', loft: 'Přechod profilů', deform: 'Deformace', lattice: 'Mřížka', softmove: 'Měkký posun', subdiv: 'Vyhlazení dělením', sculpt: 'Sochání', remesh: 'Přesíťování', hollow: 'Vydutění', flatbase: 'Plochá podstava', pegsplit: 'Konektory', puzzle: 'Rozdělit na díly', libpart: 'Vložený díl', ribs: 'Žebra', jointpart: 'Kloubový spoj', curvecut: 'Rozříznout křivkou', text3d: 'Text', movefaces: 'Posunout plochy', boxpose: 'Poloha krabičky', latch: 'Západka', hinge: 'Pant', shell: 'Skořepina', hole: 'Díra', sketch: 'Skica', extrude: 'Vysunutí', revolve: 'Rotace', box: 'Krychle', cylinder: 'Válec', sphere: 'Koule', cone: 'Kužel', torus: 'Torus',
  fillet: 'Zaoblení', chamfer: 'Zkosení', combine: 'Kombinovat', move: 'Přesunout', rotate: 'Otočit', center: 'Zarovnat', offsetface: 'Upravit plochu', faceedit: 'Modelovat plochy', splitface: 'Rozdělit plochu', mergefaces: 'Sloučit plochy', bendface: 'Ohnout plochu', splitbody: 'Rozříznout', thread: 'Závit', texture: 'Textura povrchu', bolt: 'Šroub', nut: 'Matice', scale: 'Měřítko', mirror: 'Zrcadlit', pattern: 'Pole', import: 'Import', del: 'Odstranit těleso' };
let blobResolver = () => null;
const blobCache = new Map();
/* ready-made parts (js/partslib.js): packed meshes, unpacked once */
const LIB_PARTS = { link: 'Článek s háčkem', two: 'Dva spojené články', hook: 'Háček', neg: 'Kapsa – negativ' };
const libCache = new Map();
function libPolys(f) {
  const key = f.key || (f.part in LIB_PARTS ? f.part : 'link');
  let base = libCache.get(key);
  if (!base) { const L = typeof PARTS_LIB !== 'undefined' ? PARTS_LIB : (typeof window !== 'undefined' ? window.PARTS_LIB : null); if (!L || !L[key]) throw new Error('Knihovna dílů chybí'); base = KK.unpack(L[key]); libCache.set(key, base); }
  const s = (Number(f.scale) > 0 ? Number(f.scale) : 100) / 100, a = (Number(f.rot) || 0) * Math.PI / 180, c = Math.cos(a) * s, sn = Math.sin(a) * s, p = (f.pos || [0, 0, 0]).map(Number);
  return KK.transform(base, [c, sn, 0, 0, -sn, c, 0, 0, 0, 0, s, 0, p[0], p[1], p[2], 1]);
}
/* ready-made joints: a short bar (a block or a lying cylinder) cut in the middle by the chosen joint of the jointed
   model, printed in place; the user joins each half to a model of their own */
const JOINT_PARTS = { disc: 'Kotoučový kloub', hinge: 'Pantový kloub', flex: 'Kloub nahoru/dolů', flexi: 'Kloub Flexi' };
const jointCache = new Map();
function jointParts(f) {
  const style = f.style in JOINT_PARTS ? f.style : 'disc', round = f.shape === 'round';
  const L = Math.max(10, Math.min(400, Number(f.len) || 60)), H = Math.max(3, Math.min(200, Number(f.h) || 14)), W = round ? H : Math.max(3, Math.min(200, Number(f.w) || 20));
  const opt = { style, axis: 'x', n: 1, at: [0], gap: Number(f.gap) || (style === 'hinge' ? 0.5 : 0.4), angle: Number(f.angle) || 30, ...(f.snap && style === 'flex' ? { snap: true } : {}) };
  const key = JSON.stringify([round, L, W, H, opt]);
  let segs = jointCache.get(key);
  if (!segs) {
    const bar = round ? KK.transform(KK.primitive('cylinder', { r: H / 2, h: L }), [0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, H / 2, 1])
      : KK.translate(KK.primitive('box', { w: L, d: W, h: H }), [0, 0, H / 2]);
    segs = articulate(bar, opt);
    if (jointCache.size > 24) jointCache.clear();
    jointCache.set(key, segs);
  }
  const a = (Number(f.rot) || 0) * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a), p = (f.pos || [0, 0, 0]).map(Number);
  return segs.map(P => KK.transform(P, [c, sn, 0, 0, -sn, c, 0, 0, 0, 0, 1, 0, p[0], p[1], p[2], 1]));
}
function blobPolys(id) {
  if (blobCache.has(id)) return blobCache.get(id);
  const b = blobResolver(id); if (!b) return null;
  const polys = KK.unpack(b); blobCache.set(id, polys); return polys;
}
const PRIM = {
  box: { lift: p => p.h / 2 }, cylinder: { lift: p => p.h / 2 }, cone: { lift: p => p.h / 2 }, sphere: { lift: p => p.r }, torus: { lift: p => p.t }
};

/* ---------- sketch loops and regions ---------- */
function closedLoops(sk) {
  const out = [];
  (sk.ents || []).forEach((e, i) => {
    if (e.cons) return; /* construction (helper) elements never form a profile */
    if (e.t === 'rect' && Math.abs(e.w) > 1e-6 && Math.abs(e.h) > 1e-6) out.push({ ei: i, pts: KK.profilePoints(e) });
    else if ((e.t === 'circle' || e.t === 'ngon') && e.r > 1e-6) out.push({ ei: i, pts: KK.profilePoints(e) });
    else if (e.t === 'slot' && Math.abs(e.w) > 1e-6) out.push({ ei: i, pts: KK.profilePoints(e) });
    else if (e.t === 'ellipse' && e.rx > 1e-6 && e.ry > 1e-6) out.push({ ei: i, pts: KK.profilePoints(e) });
    else if (e.t === 'spline' && e.closed && e.pts.length >= 3) { const pts = KK.profilePoints(e); if (Math.abs(KK.area2D(pts)) > 1e-6) out.push({ ei: i, pts }); }
    else if (e.t === 'poly' && e.closed && e.pts.length >= 3) { const pts = KK.profilePoints(e); if (Math.abs(KK.area2D(pts)) > 1e-6) out.push({ ei: i, pts }); }
    else if (e.t === 'text' && typeof skicaTextLoops === 'function') for (const pts of skicaTextLoops(e)) if (Math.abs(KK.area2D(pts)) > 1e-6) out.push({ ei: i, pts, txt: true });
  });
  return out;
}
function regions(sk) {
  const L = closedLoops(sk).map(l => { let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const q of l.pts) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; } return { ...l, a: Math.abs(KK.area2D(l.pts)), bb: [x0, y0, x1, y1] }; });
  /* a loop can only lie in a bigger one whose box holds its box (checked first: quick with many loops, e.g. an SVG) */
  const holds = (B, A) => B.bb[0] <= A.bb[0] + 1e-9 && B.bb[1] <= A.bb[1] + 1e-9 && B.bb[2] >= A.bb[2] - 1e-9 && B.bb[3] >= A.bb[3] - 1e-9;
  L.forEach(A => { A.parents = L.filter(B => B !== A && B.a > A.a && holds(B, A) && A.pts.every(p => KK.inPoly2D(p, B.pts))).sort((s, t) => s.a - t.a); });
  /* the inside of a letter (the hole of an "o") is not a profile of its own */
  return L.filter(A => !A.txt || A.parents.filter(B => B.ei === A.ei).length % 2 === 0)
    .map(A => ({ ei: A.ei, pts: A.pts, holes: L.filter(C => C.parents[0] === A).map(C => ({ ei: C.ei, pts: C.pts })), depth: A.parents.length }));
}

/* ---------- small math ---------- */
function eulerMatrix(c, t, rdeg) {
  const [x, y, z] = rdeg.map(d => d * Math.PI / 180);
  const a = Math.cos(x), b = Math.sin(x), cc = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z);
  const ae = a * e, af = a * f, be = b * e, bf = b * f;
  /* THREE 'XYZ' order, row-major rows */
  const R = [[cc * e, -cc * f, d], [af + be * d, ae - bf * d, -b * cc], [bf - ae * d, be + af * d, a * cc]];
  const T = [0, 1, 2].map(i => c[i] + t[i] - (R[i][0] * c[0] + R[i][1] * c[1] + R[i][2] * c[2]));
  return [R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, T[0], T[1], T[2], 1];
}
/* rotation (3x3, row-major) turning unit vector a onto unit vector b */
function rotBetween(a, b) {
  const c = KK.vdot(a, b);
  if (c > 1 - 1e-12) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  let ax;
  if (c < -1 + 1e-12) { ax = KK.vnorm(Math.abs(a[0]) < 0.9 ? KK.cross(a, [1, 0, 0]) : KK.cross(a, [0, 1, 0])); }
  else ax = KK.vnorm(KK.cross(a, b));
  const th = Math.acos(Math.max(-1, Math.min(1, c))), s = Math.sin(th), t = 1 - Math.cos(th), [x, y, z] = ax;
  return [[t * x * x + Math.cos(th), t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + Math.cos(th), t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + Math.cos(th)]];
}
const mulRv = (R, v) => [0, 1, 2].map(i => R[i][0] * v[0] + R[i][1] * v[1] + R[i][2] * v[2]);
/* face to face: src {kind:'plane', n, c} lands on dst plane (normals opposite, or the same with flip);
   axis to axis: src {kind:'cyl', a, c} becomes coaxial with dst. centerOn also matches the centres. */
/* Zarovnat k hraně: a straight edge onto a straight edge (turned parallel unless rot is off, then slid along it so the
   middles, starts or ends meet), or a round edge onto a round edge (same axis, centres together, gap along the axis) */
function alignEdgeMatrix(src, dst, f) {
  if (!src || !dst) throw new Error('Vyberte obě hrany');
  if (src.kind !== dst.kind) throw new Error('Přímou hranu lze zarovnat jen s přímou hranou, kruhovou jen s kruhovou');
  if (src.kind === 'circ') return alignFaceMatrix({ kind: 'cyl', a: src.ax, c: src.c }, { kind: 'cyl', a: dst.ax, c: dst.c }, !!f.flip, true, Number(f.gap) || 0);
  const su = KK.vnorm(KK.vsub(src.b, src.a)), du = KK.vnorm(KK.vsub(dst.b, dst.a)), sm = KK.vmul(KK.vadd(src.a, src.b), 0.5);
  let R = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  if (f.rot !== false) R = rotBetween(su, (KK.vdot(su, du) >= 0) !== !!f.flip ? du : KK.vmul(du, -1));
  const rp = q => { const d = KK.vsub(q, sm); return KK.vadd(sm, [0, 1, 2].map(i => R[i][0] * d[0] + R[i][1] * d[1] + R[i][2] * d[2])); };
  const a2 = rp(src.a), b2 = rp(src.b), P = q => KK.vdot(q, du);
  const foot = KK.vadd(dst.a, KK.vmul(du, KK.vdot(KK.vsub(sm, dst.a), du)));
  const tp = KK.vsub(foot, sm), pos = f.pos || 'mid';
  const along = pos === 'start' ? Math.min(P(dst.a), P(dst.b)) - Math.min(P(a2), P(b2))
    : pos === 'end' ? Math.max(P(dst.a), P(dst.b)) - Math.max(P(a2), P(b2))
      : pos === 'mid' ? (P(dst.a) + P(dst.b)) / 2 - (P(a2) + P(b2)) / 2 : 0;
  const t = KK.vadd(KK.vsub(tp, KK.vmul(du, KK.vdot(tp, du))), KK.vmul(du, along));
  const T = [0, 1, 2].map(i => sm[i] + t[i] - (R[i][0] * sm[0] + R[i][1] * sm[1] + R[i][2] * sm[2]));
  return [R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, T[0], T[1], T[2], 1];
}
function alignFaceMatrix(src, dst, flip, centerOn, gap) {
  if (!src || !dst) throw new Error('Vyberte obě plochy');
  if (src.kind !== dst.kind) throw new Error('Rovnou plochu lze zarovnat jen s rovnou plochou, válcovou jen s válcovou');
  const sa = KK.vnorm(src.kind === 'plane' ? src.n : src.a), da = KK.vnorm(dst.kind === 'plane' ? dst.n : dst.a);
  let target;
  if (src.kind === 'plane') target = flip ? da : KK.vmul(da, -1);
  else target = (KK.vdot(sa, da) >= 0) !== !!flip ? da : KK.vmul(da, -1);
  const R = rotBetween(sa, target), c = src.c, c2 = c; /* rotation about the source centre keeps it in place */
  let t;
  if (src.kind === 'plane') {
    const off = KK.vdot(KK.vsub(dst.c, c2), da) + gap;
    if (centerOn) { const inPlane = KK.vsub(KK.vsub(dst.c, c2), KK.vmul(da, KK.vdot(KK.vsub(dst.c, c2), da))); t = KK.vadd(inPlane, KK.vmul(da, off)); }
    else t = KK.vmul(da, off);
  } else {
    const d = KK.vsub(c2, dst.c), along = KK.vdot(d, da), foot = KK.vadd(dst.c, KK.vmul(da, centerOn ? 0 : along));
    t = KK.vadd(KK.vsub(foot, c2), KK.vmul(da, centerOn ? gap : 0));
  }
  const T = [0, 1, 2].map(i => c[i] + t[i] - (R[i][0] * c[0] + R[i][1] * c[1] + R[i][2] * c[2]));
  return [R[0][0], R[1][0], R[2][0], 0, R[0][1], R[1][1], R[2][1], 0, R[0][2], R[1][2], R[2][2], 0, T[0], T[1], T[2], 1];
}
function overlaps(a, b) {
  const A = KK.bbox(a), B = KK.bbox(b);
  for (let k = 0; k < 3; k++) if (A.max[k] < B.min[k] - 1e-3 || B.max[k] < A.min[k] - 1e-3) return false;
  return true;
}

/* ---------- edge descriptors ---------- */
function describe(ch) {
  if (ch.kind === 'line') return { k: 'line', a: ch.line.p0.map(r4), b: ch.line.p1.map(r4) };
  if (ch.kind === 'arc') return { k: 'arc', c: ch.circle.c.map(r4), r: r4(ch.circle.r), ax: ch.circle.axis.map(r4), a: ch.pts[0].map(r4), b: ch.pts[ch.pts.length - 1].map(r4) };
  if (ch.kind === 'circle') return { k: 'circle', c: ch.circle.c.map(r4), r: r4(ch.circle.r), ax: ch.circle.axis.map(r4) };
  return null;
}
const r4 = x => Math.round(x * 1e4) / 1e4;
const near = (p, q, t) => Math.abs(p[0] - q[0]) < t && Math.abs(p[1] - q[1]) < t && Math.abs(p[2] - q[2]) < t;
/* rounding / bevelling edges, as the step does it. The result is remembered per body (a few at a time): the dialog's
   preview computes exactly this, and OK then takes it over instead of computing the same again */
const edgeMemo = new WeakMap();
function edgeModify(polys, sel, mode, r) {
  const key = mode + '|' + r + '|' + sel.map(ch => JSON.stringify(describe(ch))).join(';');
  let m = edgeMemo.get(polys);
  if (m && m.has(key)) return m.get(key);
  const res = KK.modifyEdges(polys, sel, mode, r);
  /* hairline gaps (a few thousandths of a mm) where a rounding swept round an earlier bevel meets the floor are closed */
  const out = res.err ? { err: res.err } : { polys: fillSmallHoles(sealCracks(res.polys), 8 * r + 4) };
  if (!m) edgeMemo.set(polys, m = new Map());
  if (m.size >= 4) m.delete(m.keys().next().value);
  m.set(key, out);
  return out;
}
function matchEdge(chains, d) {
  const T = 0.02;
  return chains.find(ch => {
    if (d.k === 'line' && ch.kind === 'line') return (near(ch.line.p0, d.a, T) && near(ch.line.p1, d.b, T)) || (near(ch.line.p0, d.b, T) && near(ch.line.p1, d.a, T));
    if (d.k === 'arc' && ch.kind === 'arc') {
      const e0 = ch.pts[0], e1 = ch.pts[ch.pts.length - 1];
      return near(ch.circle.c, d.c, 0.05) && Math.abs(ch.circle.r - d.r) < 0.05 && ((near(e0, d.a, T) && near(e1, d.b, T)) || (near(e0, d.b, T) && near(e1, d.a, T)));
    }
    if (d.k === 'circle' && ch.kind === 'circle') return near(ch.circle.c, d.c, T) && Math.abs(ch.circle.r - d.r) < T && Math.abs(Math.abs(KK.vdot(ch.circle.axis, d.ax)) - 1) < 1e-3;
    return false;
  });
}

/* ---------- applying features ---------- */
function toolForExtrude(f, sketches) {
  const sk = sketches.get(f.sketch);
  if (!sk) throw new Error('Skica neexistuje');
  const regs = regions(sk), sel = (f.regions && f.regions.length ? f.regions : regs.map(r => r.ei));
  const B = sk.plane, d = Number(f.dist) || 0;
  if (Math.abs(d) < 1e-6) throw new Error('Nulová vzdálenost');
  const z0 = f.sym ? -Math.abs(d) / 2 : Math.min(0, d), z1 = f.sym ? Math.abs(d) / 2 : Math.max(0, d);
  let tool = [];
  for (const ei of sel) {
    for (const r of regs.filter(x => x.ei === ei)) { /* a text element has one region per letter */
    const solid = KK.extrudeProfiles([{ t: 'poly', pts: r.pts }, ...r.holes.map(h => ({ t: 'poly', pts: h.pts }))], B, z0, z1);
    tool = tool.length ? KK.boolean(tool, solid, 'union') : solid;
  } }
  if (!tool.length) throw new Error('Vyberte profil');
  return tool;
}
function revolveAxis(f, sk) {
  if (f.axis === 'v') return { p: [0, 0], d: [0, 1] };
  if (f.axis === 'u' || f.axis === undefined) return { p: [0, 0], d: [1, 0] };
  const e = (sk.ents || [])[f.axis];
  if (!e || e.t !== 'poly' || e.pts.length < 2) throw new Error('Osa rotace neexistuje');
  const a = e.pts[0], b = e.pts[e.pts.length - 1];
  if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1e-9) throw new Error('Osa rotace má nulovou délku');
  return { p: a, d: [b[0] - a[0], b[1] - a[1]] };
}
function toolForRevolve(f, sketches) {
  const sk = sketches.get(f.sketch);
  if (!sk) throw new Error('Skica neexistuje');
  const ang = Number(f.angle) || 0;
  if (Math.abs(ang) < 0.01) throw new Error('Nulový úhel');
  const ax = revolveAxis(f, sk), regs = regions(sk), sel = f.regions && f.regions.length ? f.regions : regs.map(r => r.ei);
  let tool = [];
  for (const ei of sel) {
    for (const r of regs.filter(x => x.ei === ei)) {
    const solid = KK.revolveProfiles([{ t: 'poly', pts: r.pts }, ...r.holes.map(h => ({ t: 'poly', pts: h.pts }))], sk.plane, ax, Math.max(-360, Math.min(360, ang)) * Math.PI / 180);
    tool = tool.length ? KK.boolean(tool, solid, 'union') : solid;
  } }
  if (!tool.length) throw new Error('Vyberte profil');
  return tool;
}
function importPolys(f) {
  const base = blobPolys(f.blob);
  if (!base) throw new Error('Data importu chybí');
  const s = Number(f.scale) > 0 ? Number(f.scale) : 1, bb = KK.bbox(base);
  const t = [0, 0, 0];
  if (f.center) { t[0] = -(bb.min[0] + bb.max[0]) / 2 * s; t[1] = -(bb.min[1] + bb.max[1]) / 2 * s; }
  if (f.ground) t[2] = -bb.min[2] * s;
  if (s === 1 && !t[0] && !t[1] && !t[2]) return base;
  return KK.transform(base, [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, t[0], t[1], t[2], 1]);
}
/* ISO metric sizes with their coarse pitch (26, 28, 32: fine-only sizes, given with their usual 1.5 mm pitch) */
const THREADS = [[1.6, 0.35], [2, 0.4], [2.5, 0.45], [3, 0.5], [4, 0.7], [5, 0.8], [6, 1], [8, 1.25], [10, 1.5], [12, 1.75], [14, 2], [16, 2], [18, 2.5], [20, 2.5], [22, 2.5], [24, 3], [26, 1.5], [27, 3], [28, 1.5], [30, 3.5], [32, 1.5], [33, 3.5], [36, 4], [39, 4], [42, 4.5], [45, 4.5], [48, 5],
  /* above M68 ISO 261 has no coarse series: the largest standard pitch (6, or 4 for the in-between sizes) stands for it */
  [50, 3], [52, 5], [55, 4], [56, 5.5], [58, 4], [60, 5.5], [62, 4], [64, 6], [65, 4], [68, 6], [70, 6], [72, 6], [75, 4], [76, 6], [80, 6], [85, 6], [90, 6], [95, 6],
  [100, 6], [105, 6], [110, 6], [115, 6], [120, 6], [125, 6], [130, 6], [140, 6], [150, 6]];
/* ISO fine pitches for sizes from M8 up (ISO 261) */
const FINE_PITCHES = [0.75, 1, 1.25, 1.5, 2, 3, 4];
/* best ISO metric thread for a cylinder: outer diameter for a pin, minor diameter for a hole. wall: how thick the material
   is behind the face (a tube's wall); the thread must leave at least minWall of it, so on a thin wall a fine pitch is
   taken (shallower), and a hole may get a size whose minor diameter is a little under the hole (crests slightly cut) */
function suggestThread(r, internal, wall, tol = 0) {
  const minWall = Math.max(0.8, 0.4 * (wall || 0)), cands = [];
  for (const [d, pc] of THREADS) { cands.push([d, pc, 0]); if (d >= 8) for (const p of FINE_PITCHES) if (p < pc - 1e-9 && p >= Math.min(d / 40, 1.5)) cands.push([d, p, 1]); }
  const depthOf = (d, p) => (internal ? (d + tol) / 2 - r : r - ((d - tol) / 2 - 0.6134 * p)); /* how deep the thread goes into the wall */
  let best = null, bs = Infinity;
  for (const [d, p, fine] of cands) {
    const ref = internal ? d - 1.0825 * p : d, miss = Math.abs(ref - 2 * r);
    if (internal && ref < 2 * r - 0.9 * 1.0825 * p) continue; /* the hole too big for it: hardly any thread left */
    const fits = !(wall > 0) || depthOf(d, p) <= wall - minWall;
    const score = miss + (fits ? 0 : 1000 + depthOf(d, p)) + fine * 0.3 + 0.01 / p; /* the coarser pitch of equals */
    if (score < bs) { bs = score; best = [d, p]; }
  }
  if (!best) best = THREADS[0];
  return { d: best[0], p: best[1], left: wall > 0 ? wall - depthOf(best[0], best[1]) : null, fits: !(wall > 0) || depthOf(best[0], best[1]) <= wall - minWall };
}
function threadTool(f) {
  const P = Number(f.pitch), d = Number(f.size), r = Number(f.r), L = Number(f.len);
  if (!(P > 0.05) || !(d > 0) || !(r > 0)) throw new Error('Neplatné parametry závitu');
  const start = Math.max(0, Math.min(L, Number(f.start) || 0));
  const len = f.full ? L - start : Math.max(0, Math.min(L - start, Number(f.length) || 0));
  if (len < P / 2) throw new Error('Závit je příliš krátký');
  const z0 = f.fromEnd ? L - start - len : start;
  const ax = KK.vnorm(f.ax), o = KK.vadd(f.c, KK.vmul(ax, z0)), inner = r * Math.cos(Math.PI / 40);
  const tol = Math.max(0, Math.min(1, Number(f.tol) || 0)); /* 3D-print clearance on the diameter (Thread command only; bolts and nuts pass an adjusted size) */
  let sp;
  if (f.internal) {
    /* clearance enlarges the whole profile (the minor diameter too, even when the hole was drawn at the nominal D1) */
    const D = d + tol;
    sp = { rConst: inner - 0.05, rCrest: Math.max(r, (D - 1.0825 * P) / 2) + 0.02, rRoot: D / 2, crestF: 0.25, rootF: 0.125 };
    if (sp.rRoot < sp.rCrest + 0.02) throw new Error('Díra je pro zvolenou velikost závitu příliš velká');
  } else {
    /* ISO 68-1 external profile: crest flat P/8, root at d3 = d - 1.2269 P; flanks kept at 60° all the way down, which leaves a root flat of P/6 (approximates the rounded root R = H/6) */
    /* clearance shrinks the whole profile (the crests too, even on a pin drawn at the nominal d) */
    const de = d - tol;
    sp = { rConst: r + 0.05, rCrest: Math.min(inner, de / 2) - 0.02, rRoot: de / 2 - 0.6134 * P, crestF: 0.125, rootF: 1 - 0.125 - 2 * 0.6134 * Math.tan(Math.PI / 6) };
    if (sp.rRoot > sp.rCrest - 0.02) throw new Error('Válec je pro zvolenou velikost závitu příliš tenký');
    if (sp.rRoot <= 0.05) throw new Error('Stoupání je pro tento průměr příliš velké');
  }
  return KK.threadGroove({ ...sp, o, ax, len, pitch: P, left: !!f.left, z0, segs: Math.max(36, Math.min(72, Math.round(Math.PI * d / 0.6))) });
}
/* ---------- Twist-off (TO) closure: lugs inside a lid's skirt, short steep thread starts on a jar's neck ----------
   Sizes by the lid's inner diameter (TO 82 = a lid of about 83 mm inside). The lid's lugs are flat (no lead): an upper flank at 45°
   (printable with the lid upside down) rising from the wall at D below the lid's inside top to the depth h, a short tip and a steeper
   lead-in towards the rim. The jar gets N thread starts, each a ridge of the same height running A degrees round and falling by
   `drop` (towards the jar) the way the lid turns shut, so a lug that dropped in between two starts is drawn down onto the rim.
   The ridge's lower flank is the lug's upper flank mirrored: at the closed end it meets the lug with the rim on the lid's top. */
/* where angle 0 points round the axis: the world X (or Y for an axis along X), turning counter-clockwise seen from the rim,
   so Natočení reads like a compass on the model; closures made before Natočení existed keep their old start */
function closureE0(ax, f) {
  if (f.rot === undefined) return KK.vnorm(Math.abs(ax[2]) < 0.9 ? KK.cross([0, 0, 1], ax) : KK.cross([1, 0, 0], ax));
  const w = Math.abs(ax[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0];
  return KK.vnorm(KK.vsub(w, KK.vmul(ax, KK.vdot(w, ax))));
}
const TO_SIZES = [38, 43, 48, 53, 58, 63, 66, 70, 77, 82, 89, 100, 110];
function toDefaults(Dn) {
  const n = Dn < 60 ? 4 : Dn < 95 ? 6 : 8, h = Math.round(Math.max(1.2, Math.min(3, 0.03 * Dn)) * 10) / 10;
  const drop = Math.round(Math.max(0.8, Math.min(2, 0.6 * h)) * 10) / 10, w = Math.round(0.36 * 360 / n * 2) / 2;
  const a = Math.round(Math.max(15, 360 / n - w - 6) * 2) / 2, d = Math.round(Math.max(0.067 * Dn, drop + h + 1.4) * 10) / 10;
  return { n, h, w, a, drop, d };
}
/* the TO size a face belongs to: a lid's skirt by its inside, a neck by its core (lid inside less the ridge and the clearance) */
function suggestTO(r, internal, tol = 0) {
  let best = TO_SIZES[0], bs = Infinity;
  for (const Dn of TO_SIZES) {
    const want = internal ? Dn / 2 + 0.5 : Dn / 2 + 0.5 - toDefaults(Dn).h - tol, miss = Math.abs(want - r);
    if (miss < bs) { bs = miss; best = Dn; }
  }
  return { size: best, ...toDefaults(best) };
}
function twistTool(f) {
  /* refOff: how far the rim (a lid: its inside top) lies beyond the face's end (a chamfer, a rounding); t counts from there */
  const off = Math.max(0, Math.min(20, Number(f.refOff) || 0)), rot = (Number(f.rot) || 0) * Math.PI / 180;
  const R = Number(f.r), L = Number(f.len) + off, n = Math.round(Number(f.toN)), h = Number(f.toH), D = Number(f.toD), tol = Math.max(0, Math.min(1, Number(f.tol) || 0));
  if (!(R > 1) || !(n >= 1 && n <= 24) || !(h > 0.2) || !(D >= 0)) throw new Error('Neplatné parametry twist-off závitu');
  if (h > 0.25 * R) throw new Error('Výstupky jsou na tento průměr příliš hluboké');
  const ax = KK.vnorm(f.ax.map(Number)), out = f.fromEnd ? ax : KK.vmul(ax, -1); /* out: from the face towards the reference end */
  const e0 = closureE0(ax, f), e1 = KK.cross(out, e0);
  const c = f.c.map(Number), sg = f.internal ? -1 : 1, ov = 0.3, tip = Math.max(0.4, 0.2 * h);
  /* t: distance from the reference end along the face; d: height off the face (into the lid's hollow / out of the neck) */
  const P = (t, d, th) => { const z = f.fromEnd ? L - t : t - off, rr = R + sg * d, cs = Math.cos(th) * rr, sn = Math.sin(th) * rr; return [0, 1, 2].map(k => c[k] + ax[k] * z + e0[k] * cs + e1[k] * sn); };
  const polys = [];
  const quad = (a, b, cc, d) => { const t1 = KK.mkPoly([a, b, cc]), t2 = KK.mkPoly([a, cc, d]); if (t1) polys.push(t1); if (t2) polys.push(t2); }; /* triangles: a helical band's quads are not flat */
  /* the flanks run straight on into the wall (no corner on the face itself, where it would meet the face's facets edge-on) */
  /* one closed band: section(u) gives the profile (t, d) at the step u in [0, 1], swept over the angles th(u) */
  const band = (section, th, steps) => {
    const rings = [];
    for (let i = 0; i <= steps; i++) { const u = i / steps, S = section(u), a = th(u); rings.push(S.map(([t, d]) => P(t, d, a))); }
    const m = rings[0].length;
    for (let i = 0; i < steps; i++) for (let j = 0; j < m; j++) { const j2 = (j + 1) % m; quad(rings[i][j], rings[i][j2], rings[i + 1][j2], rings[i + 1][j]); }
    const c0 = KK.mkPoly(rings[0].slice().reverse()), c1 = KK.mkPoly(rings[steps].slice()); if (c0) polys.push(c0); if (c1) polys.push(c1);
  };
  /* the ends taper over `ta` (rad): the profile shrinks to a fifth of its height */
  const taper = (u, span, ta) => { const e = Math.min(u, 1 - u) * span; return 0.2 + 0.8 * Math.min(1, e / ta); };
  const rad = Math.PI / 180, period = 2 * Math.PI / n;
  if (f.internal) {
    const W = Number(f.toW) * rad; if (!(W > 0.5 * rad) || W > period * 0.9) throw new Error('Neplatná šířka výstupku');
    const H = h + tip + 0.6 * h; if (D + H > L + 1e-6) throw new Error(`Výstupky se na plochu nevejdou (potřebují ${Math.round((D + H) * 10) / 10} mm od víčka)`);
    const ta = Math.min(W / 3, 1.5 * h / R), steps = Math.max(8, Math.ceil(W / (1.5 * rad)));
    for (let k = 0; k < n; k++) {
      const a0 = k * period + rot - W / 2;
      band(u => { const s = taper(u, W, ta), hh = h * s; return [[D - ov, -ov], [D + hh, hh], [D + hh + tip, hh], [D + hh + tip + 0.6 * (hh + ov), -ov]]; }, u => a0 + W * u, steps);
    }
  } else {
    const A = Number(f.toA) * rad, drop = Number(f.toDrop) || 0, dir = f.left ? 1 : -1;
    if (!(A > 2 * rad) || A > 2 * Math.PI) throw new Error('Neplatná délka chodu');
    if (!(drop >= 0) || drop > 3 * h + 5) throw new Error('Neplatný pokles chodu');
    /* tl: where the lower flank leaves the tip; at the closed end the lug (upper flank from D on the lid) meets it */
    const tl1 = D + tol, tl0 = tl1 - drop, top = tl0 - tip - h;
    if (top < off + 0.3) throw new Error(`Závit se k okraji hrdla nevejde – zvětšete vzdálenost od okraje alespoň na ${Math.round((D + off + 0.3 - top) * 10) / 10} mm`);
    if (tl1 + h > L + 1e-6) throw new Error(`Závit se na plochu nevejde (potřebuje ${Math.round((tl1 + h) * 10) / 10} mm od okraje)`);
    const ta = Math.min(A / 4, 2 * h / R), steps = Math.max(10, Math.ceil(A / (1.5 * rad)));
    for (let k = 0; k < n; k++) {
      const a0 = k * period + rot;
      band(u => { const s = taper(u, A, ta), hh = h * s, tl = tl0 + drop * u; return [[tl + hh + ov, -ov], [tl, hh], [tl - tip, hh], [tl - tip - hh - ov, -ov]].reverse(); }, u => a0 + dir * A * u, steps);
    }
  }
  return KK.fixOrientation(polys);
}
/* ---------- Bayonet and snap-on lid: the same cylinder frame as the twist-off ----------
   cylPt(f)(t, d, th, wall): t from the reference end along the face, th round the axis (about the way out at the reference end),
   d off the face into the air (wall = false: out of a pin, into a lid's hollow) or into the wall behind it (wall = true) */
function cylFrame(f) {
  const off = Math.max(0, Math.min(20, Number(f.refOff) || 0)), L = Number(f.len) + off, ax = KK.vnorm(f.ax.map(Number)), out = f.fromEnd ? ax : KK.vmul(ax, -1);
  const e0 = closureE0(ax, f), e1 = KK.cross(out, e0), c = f.c.map(Number);
  /* at(t, rr, th): the point at radius rr; t from the reference end (negative: beyond it) */
  const at = (t, rr, th) => { const z = f.fromEnd ? L - t : t - off, cs = Math.cos(th) * rr, sn = Math.sin(th) * rr; return [0, 1, 2].map(k => c[k] + ax[k] * z + e0[k] * cs + e1[k] * sn); };
  return { at, ax, out, e0, e1 };
}
function cylPt(f) {
  const R = Number(f.r), { at } = cylFrame(f);
  return (t, d, th, wall) => at(t, R + (f.internal ? -1 : 1) * (wall ? -1 : 1) * d, th);
}
/* a round pocket along the axis at radius rr, angle th, from t0 to t1 (t from the reference end) */
function axialPrism(f, rr, th, rad, t0, t1) {
  const { at, e0, e1 } = cylFrame(f), c0 = at(t0, rr, th), c1 = at(t1, rr, th);
  const u = KK.vadd(KK.vmul(e0, Math.cos(th)), KK.vmul(e1, Math.sin(th))), v = KK.vadd(KK.vmul(e0, -Math.sin(th)), KK.vmul(e1, Math.cos(th))), m = 28, A = [], B = [], polys = [];
  for (let i = 0; i < m; i++) { const a = 2 * Math.PI * i / m, o = KK.vadd(KK.vmul(u, Math.cos(a) * rad), KK.vmul(v, Math.sin(a) * rad)); A.push(KK.vadd(c0, o)); B.push(KK.vadd(c1, o)); }
  for (let i = 0; i < m; i++) { const j = (i + 1) % m; const q = KK.mkPoly([A[i], A[j], B[j], B[i]]); if (q) polys.push(q); }
  const a = KK.mkPoly(A.slice().reverse()), b = KK.mkPoly(B.slice()); if (a) polys.push(a); if (b) polys.push(b);
  return KK.fixOrientation(polys);
}
/* a closed band swept round the axis: section(u) = profile [[t, d]], th(u) = angle; ring: all the way round (no ends) */
function bandSolid(P, section, th, steps, wall, ring) {
  const polys = [], rings = [];
  const tri = (a, b, c) => { const q = KK.mkPoly([a, b, c]); if (q) polys.push(q); };
  const n = ring ? steps : steps + 1;
  for (let i = 0; i < n; i++) { const u = i / steps, a = th(u); rings.push(section(u).map(([t, d]) => P(t, d, a, wall))); }
  const m = rings[0].length;
  for (let i = 0; i < steps; i++) { const A = rings[i], B = rings[(i + 1) % n]; for (let j = 0; j < m; j++) { const j2 = (j + 1) % m; tri(A[j], A[j2], B[j2]); tri(A[j], B[j2], B[j]); } }
  if (!ring) { const c0 = KK.mkPoly(rings[0].slice().reverse()), c1 = KK.mkPoly(rings[n - 1].slice()); if (c0) polys.push(c0); if (c1) polys.push(c1); }
  return KK.fixOrientation(polys);
}
/* returns { add: polys or null, cuts: [polys] } (the cuts are taken away one after another) */
function closureTool(f) {
  const R = Number(f.r), L = Number(f.len) + Math.max(0, Math.min(20, Number(f.refOff) || 0)), D = Number(f.cD) || 0, rot = (Number(f.rot) || 0) * Math.PI / 180, tl = Math.max(0, Math.min(1, Number(f.tol) || 0)), ov = 0.3, P = cylPt(f), rad = Math.PI / 180;
  if (!(R > 1) || !(D >= 0)) throw new Error('Neplatné parametry uzávěru');
  const r1 = x => Math.round(x * 10) / 10;
  if (f.kind === 'bay') {
    const n = Math.round(Number(f.cN)), wp = Number(f.cW), zp = Number(f.cZ), hp = Number(f.cH), A = Number(f.cA) * rad, dir = f.left ? 1 : -1;
    if (!(n >= 1 && n <= 12) || !(wp > 0.5) || !(hp > 0.2) || !(zp > hp + 0.2)) throw new Error('Neplatné rozměry čepu (výška čepu musí být větší než jeho přesah)');
    if (hp > 0.3 * R) throw new Error('Čepy jsou na tento průměr příliš velké');
    const period = 2 * Math.PI / n, aw = wp / R, we = (wp + 2 * tl) / R;
    if (!(A > 2 * rad) || A + we > period - 2 * rad) throw new Error('Pootočení je na tento počet čepů příliš velké');
    if (!f.internal) {
      if (D + zp + ov > L + 1e-6) throw new Error(`Čepy se na plochu nevejdou (potřebují ${r1(D + zp)} mm od okraje)`);
      const prof = [[D, -ov], [D, hp], [D + zp - hp, hp], [D + zp + ov, -ov]], polys = [];
      for (let k = 0; k < n; k++) polys.push(...bandSolid(P, () => prof, u => k * period + rot - aw / 2 + aw * u, Math.max(2, Math.ceil(aw / (3 * rad))), false));
      return { add: polys, cuts: [] };
    }
    /* the lid: an entry slot from the rim, then a slot round by A with a bump the pin clicks over just before its end */
    if (D - tl < 0.3) throw new Error(`Drážka by se dotkla dna víčka – zvětšete vzdálenost od dna alespoň na ${r1(0.3 + tl)} mm`);
    if (D + zp + tl + 0.5 > L + 1e-6) throw new Error(`Drážky se na plochu nevejdou (potřebují ${r1(D + zp + tl + 0.5)} mm od dna)`);
    const hc = hp, bump = Math.min(0.6, 0.5 * hc), bw = 0.6 * aw, phiB = A - aw / 2 - tl / R - bw / 2, span = A + we / 2, cuts = [];
    for (let k = 0; k < n; k++) {
      const te = k * period + rot;
      cuts.push(bandSolid(P, () => [[D - tl - 0.03, -ov], [D - tl - 0.03, hc + 0.03], [L + 1, hc + 0.03], [L + 1, -ov]], u => te - we / 2 + we * u, Math.max(2, Math.ceil(we / (3 * rad))), true));
      cuts.push(bandSolid(P, u => {
        const phi = span * u, b = Math.max(0, 1 - Math.abs(phi - phiB) / (bw / 2)), h = hc - bump * b;
        return [[D - tl, -ov], [D - tl, h], [D + zp + tl - h, h], [D + zp + tl + ov, -ov]];
      }, u => te + dir * span * u, Math.max(12, Math.ceil(span / (0.5 * rad))), true));
    }
    return { add: null, cuts };
  }
  if (f.kind === 'snap') {
    const hb = Number(f.cH), fl = 0.3; if (!(hb > 0.1) || hb > 0.1 * R) throw new Error('Neplatná výška lemu');
    const steps = Math.max(48, Math.min(240, Math.round(2 * Math.PI * R / 0.8)));
    if (!f.internal) {
      if (D - fl - hb - ov < 0.2) throw new Error(`Lem je moc blízko okraje – zvětšete vzdálenost alespoň na ${r1(0.5 + fl + hb + ov)} mm`);
      if (D + fl + hb + ov > L + 1e-6) throw new Error('Lem se na plochu nevejde');
      return { add: bandSolid(P, () => [[D - fl - hb - ov, -ov], [D - fl, hb], [D + fl, hb], [D + fl + hb + ov, -ov]], u => 2 * Math.PI * u, steps, false, true), cuts: [] };
    }
    const hg = hb + 0.1, g0 = D - fl - tl - hg - ov, g1 = D + fl + tl + hg + ov;
    if (g0 < 0.2) throw new Error(`Drážka by se dotkla dna víčka – zvětšete vzdálenost alespoň na ${r1(D + 0.2 - g0)} mm`);
    if (g1 > L + 1e-6) throw new Error('Drážka se na plochu nevejde');
    const cuts = [bandSolid(P, () => [[g0, -ov], [D - fl - tl, hg], [D + fl + tl, hg], [g1, -ov]], u => 2 * Math.PI * u, steps, true, true)];
    /* slits from the rim past the groove: the skirt springs open over the bead */
    const ns = Math.round(Number(f.cSl) || 0), ws = 1.2 / R, dw = (Number(f.wall) || 3) + 0.5, t0 = Math.max(0.5, D - fl - hb - 3);
    for (let k = 0; k < ns; k++) { const a = (k + 0.5) * 2 * Math.PI / ns + rot; cuts.push(bandSolid(P, () => [[t0, -ov], [t0, dw], [L + 1, dw], [L + 1, -ov]], u => a - ws / 2 + ws * u, 1, true)); }
    return { add: null, cuts };
  }
  if (f.kind === 'tabs') {
    /* the box: a bead round (as the snap lid); the lid: hooks on tabs cut free by two slits each, springing out over the bead */
    const hb = Number(f.cH), fl = 0.3; if (!(hb > 0.1) || hb > 0.1 * R) throw new Error('Neplatná výška háčku');
    if (!f.internal) return closureTool({ ...f, kind: 'snap' });
    const n = Math.round(Number(f.cN)), wt = Number(f.cW); if (!(n >= 2 && n <= 12) || !(wt > 2) || n * (wt + 2.4) > 2 * Math.PI * R * 0.9) throw new Error('Neplatný počet nebo šířka jazýčků');
    const tA = D + fl + hb, tEnd = tA + 2 * hb + fl + ov;
    if (tEnd > L - 0.2) throw new Error(`Háček se na plochu nevejde – plocha musí být aspoň ${r1(tEnd + 0.2)} mm dlouhá`);
    const aw = wt / R, ws = 1.2 / R, t0 = Math.max(0.5, D - 2), dw = (Number(f.wall) || 3) + 0.5, add = [], cuts = [];
    for (let k = 0; k < n; k++) {
      const a = k * 2 * Math.PI / n + rot;
      add.push(...bandSolid(P, () => [[tA - ov, -ov], [tA + hb, hb], [tA + hb + fl, hb], [tA + 2 * hb + fl + ov, -ov]], u => a - aw / 2 + aw * u, Math.max(2, Math.ceil(aw / (3 * rad))), false));
      for (const sd of [-1, 1]) { const a0 = a + sd * (aw / 2 + ws / 2); cuts.push(bandSolid(P, () => [[t0, -ov - hb - 1], [t0, dw], [L + 1, dw], [L + 1, -ov - hb - 1]], u => a0 - ws / 2 + ws * u, 1, true)); }
    }
    return { add, cuts };
  }
  if (f.kind === 'mag') {
    /* round pockets in the box's rim (opening at the rim) and in the lid's top (opening inside it), on one circle */
    const n = Math.round(Number(f.cN)), dm = Number(f.cW), hm = Number(f.cZ), rm = Number(f.cA) / 2, hidden = !!f.cHid;
    if (!(n >= 1 && n <= 24) || !(dm > 1) || !(hm > 0.3) || !(rm > dm / 2)) throw new Error('Neplatné rozměry magnetů');
    const rad2 = (dm + 0.2) / 2, depth = hm + 0.2, skin = hidden ? 0.6 : -0.5, cuts = [];
    if (2 * Math.PI * rm / n < dm + 1) throw new Error('Magnety se na kružnici nevejdou');
    /* t grows into the box from its rim; on the lid the top lies beyond the reference end (t < 0) */
    const sg = f.internal ? -1 : 1;
    for (let k = 0; k < n; k++) { const th = (k + 0.5) * 2 * Math.PI / n + rot, a = sg * skin, b = sg * (Math.max(0, skin) + depth); cuts.push(axialPrism(f, rm, th, rad2, Math.min(a, b), Math.max(a, b))); }
    return { add: null, cuts };
  }
  throw new Error('Neznámý druh uzávěru');
}
function closureDefaults(kind, R, wall) {
  if (kind === 'tabs') { const h = Math.round(Math.max(0.6, Math.min(1.2, 0.025 * R)) * 10) / 10; return { n: R < 15 ? 3 : 4, w: Math.round(Math.max(5, Math.min(12, 0.25 * R))), z: 0, h, a: 0, d: Math.round((1.5 + 2 * h) * 10) / 10, sl: 0 }; }
  if (kind === 'mag') { /* 6 × 3 mm discs on the middle of the box's wall (a lid: of a wall that holds them) */
    const dm = R < 12 ? 4 : 6, hm = R < 12 ? 2 : 3, mid = wall > 0 ? R - wall / 2 : R - 0.3 - (dm / 2 + 0.8);
    return { n: R < 15 ? 3 : 4, w: dm, z: hm, h: 0, a: Math.round(2 * mid * 10) / 10, d: 0, sl: 0 }; }
  if (kind === 'bay') {
    const n = R < 20 ? 2 : R < 45 ? 3 : 4, h = Math.round(Math.max(1, Math.min(2, 0.04 * R)) * 10) / 10, w = Math.round(Math.max(3, Math.min(8, 0.22 * R)) * 2) / 2;
    const a = Math.min(45, Math.floor(360 / n - (w + 0.6) / R * 180 / Math.PI - 15));
    return { n, w, z: Math.round((2 * h + 1) * 10) / 10, h, a, d: 2.5, sl: 0 };
  }
  const h = Math.round(Math.max(0.5, Math.min(1, 0.02 * R)) * 10) / 10;
  return { n: 0, w: 0, z: 0, h, a: 0, d: Math.round((1.5 + 2 * h) * 10) / 10, sl: R < 12 ? 0 : 4 };
}
/* ---------- Textura povrchu: a pattern wrapped onto a cylindrical face ----------
   Everything is built flat, in unrolled coordinates (s along the circumference, z along the axis, h out from the surface),
   cut into narrow strips along s (so no facet spans much of the curve) and wrapped onto the cylinder (r + h). */
function texFrame(f) {
  const a = KK.vnorm(f.ax.map(Number)), u = KK.vnorm(Math.abs(a[0]) < 0.9 ? KK.cross(a, [1, 0, 0]) : KK.cross(a, [0, 1, 0])), v = KK.cross(a, u);
  return { a, u, v, c: f.c.map(Number), R: Number(f.r) };
}
function texWrap(tris, f, raw) {
  const F = texFrame(f), R = F.R, C = 2 * Math.PI * R, dS = C / Math.max(8, Math.round(C / Math.max(0.6, Math.min(4, Math.sqrt(0.24 * R))))), arr = []; /* a facet this wide sags at most 0.03 mm; a whole number of strips round, so the cuts match across the seam */
  /* the cut point of an edge is worked out from its ends in a fixed order, so both triangles sharing it agree */
  const cmp = (p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2];
  const at = (p, q, x) => { if (cmp(p, q) > 0) [p, q] = [q, p]; const t = (x - p[0]) / (q[0] - p[0]); return [x, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]; };
  const clip = (P, x, keepAbove) => {
    const out = [], inside = q => (keepAbove ? q[0] >= x - 1e-9 : q[0] <= x + 1e-9);
    for (let i = 0; i < P.length; i++) {
      const p = P[(i + P.length - 1) % P.length], q = P[i], pi = inside(p), qi = inside(q);
      if (qi) { if (!pi) out.push(at(p, q, x)); out.push(q); } else if (pi) out.push(at(p, q, x));
    }
    return out;
  };
  /* s is taken round to [0, C) and rounded first, so a cell's corner across the seam and its neighbour's land on the very same point */
  const rnd = x => Math.round(x * 1e7) / 1e7, canon = x => { let s = rnd(((x % C) + C) % C); if (s >= C - 5e-8) s = 0; return s; };
  const put = q => { const th = canon(q[0]) / R, rr = R + rnd(q[2]), cs = Math.cos(th) * rr, sn = Math.sin(th) * rr; const zq = rnd(q[1]); for (let k = 0; k < 3; k++) arr.push(Math.round((F.c[k] + F.a[k] * zq + F.u[k] * cs + F.v[k] * sn) * 1e6) / 1e6 + 0); }; /* + 0: no -0 (a different key) */
  const tri = (a, b, c) => { put(a); put(b); put(c); };
  for (const T of tris) {
    const mn = Math.min(T[0][0], T[1][0], T[2][0]), mx = Math.max(T[0][0], T[1][0], T[2][0]);
    const k0 = Math.floor(mn / dS + 1e-9), k1 = Math.ceil(mx / dS - 1e-9);
    if (k1 - k0 <= 1) { tri(T[0], T[1], T[2]); continue; }
    for (let k = k0; k < k1; k++) {
      let P = clip(T, k * dS, true); if (P.length < 3) continue;
      P = clip(P, (k + 1) * dS, false); if (P.length < 3) continue;
      for (let i = 1; i < P.length - 1; i++) tri(P[0], P[i], P[i + 1]);
    }
  }
  if (raw) { const out = []; for (let i = 0; i + 8 < arr.length; i += 9) { const q = KK.mkPoly([[arr[i], arr[i + 1], arr[i + 2]], [arr[i + 3], arr[i + 4], arr[i + 5]], [arr[i + 6], arr[i + 7], arr[i + 8]]]); if (q) out.push(q); } return out; }
  return KK.fromTriangles(arr).polys;
}
/* flat solids (polys in x = s, y = z, z = h) to triangles */
function texTris(polys) {
  const out = [];
  for (const p of polys) {
    if (p.v.length === 3) { out.push(p.v); continue; }
    /* faces left by the booleans need not be convex: ear-clipped, each triangle turned the face's way */
    for (const t of KK.capTris(p.v)) { const n = KK.cross(KK.vsub(t[1], t[0]), KK.vsub(t[2], t[0])); out.push(KK.vdot(n, p.n) >= 0 ? t : [t[0], t[2], t[1]]); }
  }
  return out;
}
function texRng(seed) { let a = (Number(seed) || 1) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* keep the part of a convex polygon (CCW) where (p - a)·n >= d */
function halfClip(P, a, n, d) {
  const out = [], f = q => (q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1] - d;
  for (let i = 0; i < P.length; i++) {
    const p = P[(i + P.length - 1) % P.length], q = P[i], fp = f(p), fq = f(q);
    if (fq >= 0) { if (fp < 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } out.push(q); }
    else if (fp >= 0) { const t = fp / (fp - fq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
  }
  return out;
}
/* edgeD(a, b): another inset for some edges (an edge on the end of the range keeps only a hair's width) */
function insetConvex(P, d, edgeD) {
  let Q = P;
  for (let i = 0; i < P.length && Q.length >= 3; i++) {
    const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-12) continue;
    const dd = edgeD ? edgeD(a, b, d) : d;
    Q = halfClip(Q, a, [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], dd);
  }
  return Q.length >= 3 && Math.abs(KK.area2D(Q)) > 1e-6 ? Q : null;
}
/* the cells of a pattern (convex polygons, CCW, in s / z), seamless round the circumference: a whole number of them fits */
const TEX_PATTERNS = ['pebbles', 'hex', 'diamond', 'triangles', 'bricks', 'squares', 'dots', 'ribs', 'chevron', 'basket', 'octagons'];
function texCellsOf(f, C, z0, z1) {
  const a = Math.max(1, Number(f.size) || 6), pat = TEX_PATTERNS.includes(f.pattern) ? f.pattern : 'pebbles', cells = [];
  const jit = Math.max(0, Math.min(1, (f.rand === undefined || f.rand === '' ? 60 : Number(f.rand)) / 100)), rnd = texRng(f.seed || 1);
  const whole = f.whole === true;
  const grid = (cw, rhOf, off, mk) => { /* columns across C (a whole number of them); the rows are stretched a little so
       they fit the range exactly: whole cells from edge to edge (Jen celé buňky), or rows centred on both edges, so the
       cut cells there are halves and the pattern runs right up to the edge */
    const ns = Math.max(3, Math.round(C / cw)), w = C / ns, rh = typeof rhOf === 'function' ? rhOf(w) : rhOf;
    const many = P => (typeof P[0][0] === 'number' ? [P] : P); /* mk gives one cell or several (a tile of the pattern) */
    const smp = many(mk(0, 0, w, rh)).flat(), ch = Math.max(...smp.map(q => q[1])) - Math.min(...smp.map(q => q[1])), Z = z1 - z0;
    let n, sY, yc0;
    if (whole) { n = Math.max(1, Math.round((Z - ch) / rh) + 1); sY = Z / ((n - 1) * rh + ch); yc0 = z0 + ch * sY / 2; }
    else { n = Math.max(1, Math.round(Z / rh)); sY = Z / (n * rh); yc0 = z0; }
    const j0 = -Math.ceil(ch / rh) - 1, j1 = n + Math.ceil(ch / rh);
    if (ns * (j1 - j0 + 1) > (f._lim || 8000)) throw new Error('Vzor by měl příliš mnoho buněk; zvětšete jejich velikost');
    const sc = (P, y) => { const Q = P.map(q => [q[0], y + (q[1] - y) * sY]); if (P.dot) Q.dot = P.dot.map(q => [q[0], y + (q[1] - y) * sY]); return Q; };
    for (let j = j0; j <= j1; j++) for (let i = 0; i < ns; i++) { const y = yc0 + j * rh * sY; for (const P of many(mk((i + 0.5 + (off && (j & 1) ? 0.5 : 0)) * w, y, w, rh))) cells.push(sc(P, y)); }
  };
  const ngon = (cx, cy, r, n, a0) => Array.from({ length: n }, (_, k) => [cx + r * Math.cos(a0 + 2 * Math.PI * k / n), cy + r * Math.sin(a0 + 2 * Math.PI * k / n)]);
  if (pat === 'pebbles') {
    const ns = Math.max(3, Math.round(C / a)), ds = C / ns, nz = Math.max(1, Math.round((z1 - z0) / (a * 0.87))), dz = (z1 - z0) / nz;
    if (ns * nz > 6000) throw new Error('Kamínků by bylo příliš mnoho; zvětšete jejich velikost');
    const sites = [];
    for (let j = 0; j < nz; j++) for (let i = 0; i < ns; i++) sites.push([(i + 0.5 + (j % 2) * 0.5) * ds + (rnd() - 0.5) * jit * ds, z0 + (j + 0.5) * dz + (rnd() - 0.5) * jit * dz * 0.9]);
    const all = sites.concat(sites.map(p => [p[0] - C, p[1]]), sites.map(p => [p[0] + C, p[1]])), reach = 2.6 * Math.max(ds, dz);
    for (const p of sites) {
      let P = [[p[0] - reach, p[1] - reach], [p[0] + reach, p[1] - reach], [p[0] + reach, p[1] + reach], [p[0] - reach, p[1] + reach]];
      for (const q of all) {
        if (q === p) continue; const dx = q[0] - p[0], dy = q[1] - p[1]; if (Math.abs(dx) > reach || Math.abs(dy) > reach || (dx === 0 && dy === 0)) continue;
        const l = Math.hypot(dx, dy); P = halfClip(P, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [-dx / l, -dy / l], 0); if (P.length < 3) break;
      }
      if (P.length >= 3) cells.push(P);
    }
  } else if (pat === 'hex') grid(a, w => w * Math.sqrt(3) / 2, true, (x, y, w) => ngon(x, y, w / Math.sqrt(3), 6, Math.PI / 2)); /* honeycomb */
  else if (pat === 'diamond') grid(a, a * 0.6, true, (x, y, w) => [[x, y - a * 0.6], [x + w / 2, y], [x, y + a * 0.6], [x - w / 2, y]]); /* knurling */
  else if (pat === 'triangles') { /* rows of triangles pointing up and down in turn */
    const ns = Math.max(3, Math.round(C / a)), w = C / ns, nt = Math.max(1, Math.round((z1 - z0) / (w * Math.sqrt(3) / 2))), th = (z1 - z0) / nt, pad = 0, j1 = nt + 1; /* rows stretched to fill the range exactly */
    if (ns * 2 * (j1 + 2) > (f._lim || 8000)) throw new Error('Vzor by měl příliš mnoho buněk; zvětšete jejich velikost');
    for (let j = -1; j <= j1; j++) for (let i = 0; i < ns; i++) {
      const x = (i + (j & 1 ? 0.5 : 0)) * w, y = z0 + pad + j * th;
      cells.push([[x, y], [x + w, y], [x + w / 2, y + th]], [[x + w / 2, y + th], [x + w, y], [x + 1.5 * w, y + th]]);
    }
  }
  else if (pat === 'bricks') grid(a * 2, a, true, (x, y, w) => [[x - w / 2, y - a / 2], [x, y - a / 2], [x + w / 2, y - a / 2], [x + w / 2, y + a / 2], [x, y + a / 2], [x - w / 2, y + a / 2]]); /* the middles of the long sides are corners of the bricks above and below: no T-junctions in the joint floor */
  else if (pat === 'squares') grid(a, a, false, (x, y, w) => [[x - w / 2, y - a / 2], [x + w / 2, y - a / 2], [x + w / 2, y + a / 2], [x - w / 2, y + a / 2]]);
  else if (pat === 'dots') grid(a, w => w * Math.sqrt(3) / 2, true, (x, y, w) => { const P = ngon(x, y, w / Math.sqrt(3), 6, Math.PI / 2); P.dot = ngon(x, y, w * 0.36, 18, 0); return P; }); /* round bumps, each in a honeycomb tile */
  else if (pat === 'chevron') { /* zig-zag: columns of parallelograms leaning one way and the other (a tile = two columns) */
    grid(a * 1.6, a, false, (x, y, w) => { const c = w / 4, t = c * 0.7; return [[[x - 2 * c, y - a / 2 - t], [x, y - a / 2 + t], [x, y + a / 2 + t], [x - 2 * c, y + a / 2 - t]], [[x, y - a / 2 + t], [x + 2 * c, y - a / 2 - t], [x + 2 * c, y + a / 2 - t], [x, y + a / 2 + t]]]; });
  }
  else if (pat === 'basket') { /* basket weave: squares of two planks, lying and standing in turn (a tile = 2 × 2 squares) */
    grid(a * 2, a * 2, false, (x, y, w, rh) => {
      const s = w / 2, t = rh / 2, out = [];
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const x0 = x - w / 2 + i * s, y0 = y - rh / 2 + j * t;
        /* the long sides carry the corner where the neighbouring square's planks meet (no T-junctions) */
        if ((i + j) & 1) for (const u of [0, s / 2]) out.push([[x0 + u, y0], [x0 + u + s / 2, y0], [x0 + u + s / 2, y0 + t / 2], [x0 + u + s / 2, y0 + t], [x0 + u, y0 + t], [x0 + u, y0 + t / 2]]);
        else for (const v of [0, t / 2]) out.push([[x0, y0 + v], [x0 + s / 2, y0 + v], [x0 + s, y0 + v], [x0 + s, y0 + v + t / 2], [x0 + s / 2, y0 + v + t / 2], [x0, y0 + v + t / 2]]);
      }
      return out;
    });
  }
  else if (pat === 'octagons') { /* octagons with small squares between their corners */
    grid(a, a, false, (x, y, w, rh) => {
      const k = 1 / (2 + Math.SQRT2), ex = w * k, ey = rh * k; /* the cut corner of the octagon */
      return [[[x - w / 2 + ex, y - rh / 2], [x + w / 2 - ex, y - rh / 2], [x + w / 2, y - rh / 2 + ey], [x + w / 2, y + rh / 2 - ey], [x + w / 2 - ex, y + rh / 2], [x - w / 2 + ex, y + rh / 2], [x - w / 2, y + rh / 2 - ey], [x - w / 2, y - rh / 2 + ey]],
        [[x + w / 2, y + rh / 2 - ey], [x + w / 2 + ex, y + rh / 2], [x + w / 2, y + rh / 2 + ey], [x + w / 2 - ex, y + rh / 2]]];
    });
  }
  else if (pat === 'ribs') { /* ribs along the axis, the full height of the range */
    const ns = Math.max(3, Math.round(C / a)), w = C / ns;
    for (let i = 0; i < ns; i++) cells.push([[i * w, z0 - 1], [(i + 1) * w, z0 - 1], [(i + 1) * w, z1 + 1], [i * w, z1 + 1]]);
  }
  /* keep each cell inside the range */
  const clipZ = P => { let Q = halfClip(P, [0, z0], [0, 1], 0); if (Q.length >= 3) Q = halfClip(Q, [0, z1], [0, -1], 0); return Q.length >= 3 && Math.abs(KK.area2D(Q)) > 1e-9 ? Q : null; };
  /* a cell cut by the range is marked: with whole cells only (Jen celé buňky) it stays a plain joint floor */
  return cells.map(P => { const Q = clipZ(P); if (!Q) return null; if (Math.abs(KK.area2D(Q)) < Math.abs(KK.area2D(P)) - 1e-4) Q.cut = true; if (P.dot) { const D = clipZ(P.dot); Q.dot = D || null; Q.cut = !D || Math.abs(KK.area2D(D)) < Math.abs(KK.area2D(P.dot)) - 1e-4; } return Q; }).filter(Boolean);
}
/* Natočení vzoru (f.rot, degrees). On a cylinder the pattern is really turned, but it has to meet itself round the
   seam: the circumference must be a whole step of the pattern's lattice (m columns and n rows). So the nearest such
   step is taken, and the pattern is scaled and turned a hair so that step is exactly once round (texCylLattice gives
   the angle that results). Ribs turned to ±90° become rings round the axis. Pebbles (random) are not turned.
   On a flat face the pattern is turned about the face's middle (texCellsTurned). */
function texLattice(f) {
  const a = Math.max(1, Number(f.size) || 6), pat = f.pattern, h3 = Math.sqrt(3) / 2;
  if (pat === 'hex' || pat === 'dots') return { w: a, rh: a * h3, off: true };
  if (pat === 'diamond') return { w: a, rh: a * 0.6, off: true };
  if (pat === 'bricks') return { w: 2 * a, rh: a, off: true };
  if (pat === 'squares') return { w: a, rh: a, off: false };
  if (pat === 'triangles') return { w: a, rh: a * h3, off: true };
  if (pat === 'ribs') return { w: a, rh: 0, off: false };
  if (pat === 'chevron') return { w: 1.6 * a, rh: a, off: false };
  if (pat === 'basket') return { w: 2 * a, rh: 2 * a, off: false };
  if (pat === 'octagons') return { w: a, rh: a, off: false };
  return null;
}
function texCylLattice(f, C) {
  const deg = Math.max(-90, Math.min(90, Number(f.rot) || 0)), L = texLattice(f);
  if (Math.abs(deg) < 1e-6 || !L) return null;
  const th = deg * Math.PI / 180, Vx = C * Math.cos(th), Vy = -C * Math.sin(th);
  let n, Tx, Ty;
  if (L.rh === 0) { n = Math.abs(Vy) > 1e-9 ? 1 : 0; Ty = Vy; const m = Math.round(Vx / L.w); Tx = m * L.w; } /* ribs: only the columns repeat */
  else { n = Math.round(Vy / L.rh); const ox = L.off ? L.w / 2 : 0, m = Math.round((Vx - n * ox) / L.w); Tx = m * L.w + n * ox; Ty = n * L.rh; }
  if (Math.hypot(Tx, Ty) < 1e-9) return null;
  const phi = -Math.atan2(Ty, Tx), s = C / Math.hypot(Tx, Ty);
  return { ...L, phi, s, deg: phi * 180 / Math.PI, ring: L.rh === 0 && Math.abs(Tx) < 1e-9 };
}
function texCellsCyl(f, C, z0, z1) {
  const Lt = texCylLattice(f, C); if (!Lt) return texCellsOf(f, C, z0, z1);
  if (Lt.ring) { /* rings round the axis: strips the full circumference, fitted to the range */
    const n = Math.max(1, Math.round((z1 - z0) / Lt.w)), w = (z1 - z0) / n, out = [];
    for (let k = 0; k < n; k++) { const P = [[0, z0 + k * w], [C, z0 + k * w], [C, z0 + (k + 1) * w], [0, z0 + (k + 1) * w]]; P.ring = true; out.push(P); }
    return out;
  }
  const ca = Math.cos(Lt.phi), sa = Math.sin(Lt.phi), s = Lt.s, rh = Lt.rh || Lt.w;
  const mg = 2.5 * Math.max(Lt.w, rh) * s, toP = (u, z) => [(ca * u + sa * z) / s, (-sa * u + ca * z) / s], toS = q => [s * (ca * q[0] - sa * q[1]), s * (sa * q[0] + ca * q[1])];
  const mu = mg + (Lt.rh ? 0 : (z1 - z0) * Math.abs(Math.tan(Lt.phi))); /* a slanted rib reaches far round: its whole length must be laid out */
  const cs = [toP(-mu, z0 - mg), toP(C + mu, z0 - mg), toP(C + mu, z1 + mg), toP(-mu, z1 + mg)];
  const px0 = Math.min(...cs.map(q => q[0])), px1 = Math.max(...cs.map(q => q[0])), py0 = Math.min(...cs.map(q => q[1])), py1 = Math.max(...cs.map(q => q[1]));
  const K = Math.ceil((px1 - px0) / Lt.w) + 2, N = Math.ceil((py1 - py0) / rh) + 2, X0 = Math.floor(px0 / Lt.w) * Lt.w - Lt.w, Y0 = py0 - rh;
  const raw = texCellsOf({ ...f, whole: false, _lim: 40000 }, K * Lt.w, Y0, Y0 + N * rh);
  const clipZ = P => { let Q = halfClip(P, [0, z0], [0, 1], 0); if (Q.length >= 3) Q = halfClip(Q, [0, z1], [0, -1], 0); return Q.length >= 3 && Math.abs(KK.area2D(Q)) > 1e-9 ? Q : null; };
  const out = [];
  for (const P of raw) {
    const M = P.map(q => toS([q[0] + X0, q[1]])), Q = clipZ(M); if (!Q) continue;
    const cu = Q.reduce((t, q) => t + q[0], 0) / Q.length; if (cu < 0 || cu >= C) continue; /* one of each cell round */
    if (Math.abs(KK.area2D(Q)) < Math.abs(KK.area2D(M)) - 1e-4) Q.cut = true;
    if (P.dot) { const Dm = P.dot.map(q => toS([q[0] + X0, q[1]])), D = clipZ(Dm); Q.dot = D || null; Q.cut = !D || Math.abs(KK.area2D(D)) < Math.abs(KK.area2D(Dm)) - 1e-4; }
    out.push(Q);
  }
  return out;
}
function texCellsTurned(f, x0, x1, y0, y1) {
  const deg = Number(f.rot) || 0, W = x1 - x0;
  if (Math.abs(deg) < 1e-6) return texCellsOf(f, W, y0, y1).map(Q => { const R0 = Q.map(q => [q[0] + x0, q[1]]); if (Q.dot) R0.dot = Q.dot.map(q => [q[0] + x0, q[1]]); R0.cut = Q.cut; return R0; });
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, D = Math.hypot(W, y1 - y0) + 2 * Math.max(1, Number(f.size) || 6), a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
  const tf = q => { const x = q[0] - D / 2, y = q[1] - cy; return [cx + x * ca - y * sa, cy + x * sa + y * ca]; };
  /* cells over the square, none marked as cut (the face's own outline decides which are whole) */
  return texCellsOf({ ...f, whole: false }, D, cy - D / 2, cy + D / 2).map(Q => { const R0 = Q.map(tf); if (Q.dot) R0.dot = Q.dot.map(tf); return R0; });
}
/* a pattern of cells as one closed band round the surface: underneath (inside the body) the cells themselves, on top the
   floor of the joints between them (0.06 mm above the surface) and the cells raised (rounded) or sunk into it, and a wall
   at each end of the range. The body only meets the band along its two end circles, so joining them is quick and sound
   however many cells there are. */
function texBand(f) {
  const R = Number(f.r), C = 2 * Math.PI * R, L = Number(f.len);
  const a = Math.max(1, Number(f.size) || 6), g = Math.max(0, Number(f.gap) || 0), h = Math.max(0.1, Number(f.height) || 0.8);
  const mg = Math.max(0, Number(f.margin) || 0), z0 = Math.max(mg, Math.min(L, Number(f.z0) || 0)), z1 = Math.max(z0, Math.min(L - mg, f.z1 === undefined || f.z1 === '' ? L : Number(f.z1)));
  if (z1 - z0 < Math.min(a * 0.5, 2)) throw new Error('Rozsah textury je pro tuto velikost buněk příliš malý');
  const cut = f.op === 'cut', under = [], flat = [], tris = [], e = texEmbed(R), fl = 0.06, /* the joint floor stands a little above the face, clear of the facets' sag */ hb = cut ? -(h + e) : -e;
  const rr = cut ? 0 : Math.max(0, Math.min(1, (f.round === undefined || f.round === '' ? 0 : Number(f.round)) / 100)) * h, K = rr > 0.05 ? 3 : 0, M = 12;
  const near = (x, y) => Math.abs(x - y) < 1e-6;
  for (let P of texCellsCyl(f, C, z0, z1)) {
    if (KK.area2D(P) < 0) { const d = P.dot, c = P.cut; P = P.slice().reverse(); P.dot = d; P.cut = c; }
    const pc = P.reduce((s, q) => [s[0] + q[0] / P.length, s[1] + q[1] / P.length], [0, 0]);
    /* underneath, and the end walls */
    for (let k = 0; k < P.length; k++) {
      const A = P[k], B = P[(k + 1) % P.length];
      under.push([[pc[0], pc[1], hb], [B[0], B[1], hb], [A[0], A[1], hb]]);
      flat.push([[pc[0], pc[1], fl], [A[0], A[1], fl], [B[0], B[1], fl]]);
      if ((near(A[1], z0) && near(B[1], z0)) || (near(A[1], z1) && near(B[1], z1))) under.push([[A[0], A[1], hb], [B[0], B[1], hb], [B[0], B[1], fl]], [[A[0], A[1], hb], [B[0], B[1], fl], [A[0], A[1], fl]]);
    }
    if (P.ring) { /* a ring round the axis: its profile across z swept the whole way round, no ends (it meets itself) */
      const za = Math.min(...P.map(q => q[1])), zb = Math.max(...P.map(q => q[1])), endA = !cut && near(za, z0), endB = !cut && near(zb, z1);
      const lv = [[0, fl], cut ? [0, -h] : [0, h - rr]];
      for (let k = 1; k <= K; k++) { const t = k / K * Math.PI / 2; lv.push([rr * (1 - Math.cos(t)), h - rr + rr * Math.sin(t)]); }
      const L = lv.map(([d, y]) => [za + (endA ? 0 : g / 2 + d), zb - (endB ? 0 : g / 2 + d), y]).filter(q => q[1] - q[0] > 1e-6);
      if (!L.length) continue;
      const q4 = (A, B, Cq, D) => tris.push([A, B, Cq], [A, Cq, D]);
      if (L[0][0] - za > 1e-6) q4([0, za, fl], [C, za, fl], [C, L[0][0], fl], [0, L[0][0], fl]); /* joint floor below and above */
      if (zb - L[0][1] > 1e-6) q4([0, L[0][1], fl], [C, L[0][1], fl], [C, zb, fl], [0, zb, fl]);
      for (let i = 0; i + 1 < L.length; i++) {
        const A = L[i], B = L[i + 1];
        q4([0, A[0], A[2]], [C, A[0], A[2]], [C, B[0], B[2]], [0, B[0], B[2]]); /* lower side */
        q4([0, A[1], A[2]], [0, B[1], B[2]], [C, B[1], B[2]], [C, A[1], A[2]]); /* upper side */
      }
      const T = L[L.length - 1]; q4([0, T[0], T[2]], [C, T[0], T[2]], [C, T[1], T[2]], [0, T[1], T[2]]);
      continue;
    }
    if (P.cut && f.whole === true && f.pattern !== 'pebbles') P.dot = null;
    if (P.dot === null) { for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length]; tris.push([[pc[0], pc[1], fl], [A[0], A[1], fl], [B[0], B[1], fl]]); } continue; }
    const onEnd = (A, B, d) => (f.whole !== true && !cut && ((near(A[1], z0) && near(B[1], z0)) || (near(A[1], z1) && near(B[1], z1))) ? 0 : d); /* cells cut by the range reach right to its ends */
    let F = P.dot ? (KK.area2D(P.dot) < 0 ? P.dot.slice().reverse() : P.dot) : g > 0.01 ? insetConvex(P, g / 2, onEnd) : P;
    const dg = f.whole === true || cut ? g / 2 : 0; if (F && P.dot) { F = halfClip(F, [0, z0 + dg], [0, 1], 0); if (F.length >= 3) F = halfClip(F, [0, z1 - dg], [0, -1], 0); if (F.length < 3 || Math.abs(KK.area2D(F)) < 1e-4) F = null; } /* a dot cut by the range keeps a joint's width from its end */
    if (!F) { for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length]; tris.push([[pc[0], pc[1], fl], [A[0], A[1], fl], [B[0], B[1], fl]]); } continue; }
    /* rings: on the floor, then the shoulder and the rounded top (raised) or the bottom of the recess (sunk) */
    const lv = [[0, fl], cut ? [0, -h] : [0, h - rr]];
    for (let k = 1; k <= K; k++) { const t = k / K * Math.PI / 2; lv.push([rr * (1 - Math.cos(t)), h - rr + rr * Math.sin(t)]); }
    const polys = []; for (const [d] of lv) { const Q = d > 1e-9 ? insetConvex(F, d, onEnd) : F; if (!Q) break; polys.push(Q); }
    const top = polys[polys.length - 1], gc = top.reduce((s, q) => [s[0] + q[0] / top.length, s[1] + q[1] / top.length], [0, 0]);
    /* rays from the centre in a frame stretched to the cell's proportions (a long rib samples like a square), at fixed
       angles plus the directions of the corners, so the rings match up and the corners stay sharp */
    const sx = Math.max(...F.map(q => Math.abs(q[0] - gc[0]))) || 1, sy = Math.max(...F.map(q => Math.abs(q[1] - gc[1]))) || 1;
    const angs = Array.from({ length: M }, (_, j) => 2 * Math.PI * j / M);
    for (const Q of [F, top]) for (const q of Q) angs.push((Math.atan2((q[1] - gc[1]) / sy, (q[0] - gc[0]) / sx) + 2 * Math.PI) % (2 * Math.PI));
    angs.sort((x, y) => x - y);
    const AN = angs.filter((x, i) => i === 0 || x - angs[i - 1] > 1e-3);
    const ray = (Q, ang) => { const dx = Math.cos(ang) * sx, dy = Math.sin(ang) * sy; let best = Infinity; for (let i = 0; i < Q.length; i++) { const A = Q[i], B = Q[(i + 1) % Q.length], ex = B[0] - A[0], ey = B[1] - A[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue; const t = ((A[0] - gc[0]) * ey - (A[1] - gc[1]) * ex) / den, u = ((A[0] - gc[0]) * dy - (A[1] - gc[1]) * dx) / den; if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9 && t < best) best = t; } return [gc[0] + dx * best, gc[1] + dy * best]; };
    const NA = AN.length, rings = polys.map((Q, i) => AN.map(an => { const q = ray(Q, an); return [q[0], q[1], lv[i][1]]; }));
    /* the joint floor: from the cell's edge in to its first ring, zipped round by angle */
    const I = rings[0], ang = q => Math.atan2(q[1] - gc[1], q[0] - gc[0]), b0 = ang(I[0]), rel = q => { let t = ang(q) - b0; while (t < -1e-9) t += 2 * Math.PI; while (t >= 2 * Math.PI - 1e-9) t -= 2 * Math.PI; return t; };
    if (F !== P) {
      let s0 = 0; P.forEach((q, k) => { if (rel(q) < rel(P[s0])) s0 = k; });
      const O = P.map((q, k) => P[(s0 + k) % P.length]).map(q => [q[0], q[1], fl]), aO = O.map(rel), aI = I.map(rel);
      aI[0] = 0; for (let k = 1; k < aI.length; k++) if (aI[k] < aI[k - 1]) aI[k] += 2 * Math.PI;
      for (let k = 1; k < aO.length; k++) if (aO[k] < aO[k - 1]) aO[k] += 2 * Math.PI;
      const nO = O.length, nI = I.length; let i = 0, j = 0;
      const oA = k => (k < nO ? aO[k] : aO[k - nO] + 2 * Math.PI), iA = k => (k < nI ? aI[k] : aI[k - nI] + 2 * Math.PI);
      const zt = []; let bad = false;
      while (i < nO || j < nI) {
        /* where the cell reaches the end of the range the floor has no width there: flat triangles are left out */
        const put = (A, B, Cq) => { const ar = (B[0] - A[0]) * (Cq[1] - A[1]) - (B[1] - A[1]) * (Cq[0] - A[0]); if (ar < -1e-7) bad = true; if (Math.abs(ar) > 1e-7) zt.push([A, B, Cq]); };
        if (j >= nI || (i < nO && oA(i + 1) <= iA(j + 1))) { put(O[i % nO], O[(i + 1) % nO], I[j % nI]); i++; }
        else { put(O[i % nO], I[(j + 1) % nI], I[j % nI]); j++; }
      }
      /* a sliver of a cell (cut by the end of the range on a turned pattern) does not zip cleanly: it stays joint floor */
      if (bad) { for (let k = 0; k < P.length; k++) { const A = P[k], B = P[(k + 1) % P.length]; tris.push([[pc[0], pc[1], fl], [A[0], A[1], fl], [B[0], B[1], fl]]); } continue; }
      for (const t of zt) tris.push(t);
    }
    for (let i = 0; i < rings.length - 1; i++) { const A = rings[i], B = rings[i + 1]; for (let j = 0; j < NA; j++) { const k = (j + 1) % NA; tris.push([A[j], A[k], B[k]], [A[j], B[k], B[j]]); } }
    const T = rings[rings.length - 1], ct = [gc[0], gc[1], T[0][2]];
    for (let j = 0; j < NA; j++) { const k = (j + 1) % NA; tris.push([ct, T[j], T[k]]); }
  }
  if (!tris.length) throw new Error('Do rozsahu se nevešla žádná buňka vzoru');
  return { under, flat, top: tris, tris: under.concat(tris), z0, z1, h, e, fl };
}
const texEmbed = R => 0.3 + R * (1 - Math.cos(Math.PI / 36));
/* earcut 2.2.4 – (c) 2016 Mapbox, ISC License – polygon triangulation with holes */
const earcut = (() => {
function earcut(data, holeIndices, dim) {

    dim = dim || 2;

    var hasHoles = holeIndices && holeIndices.length,
        outerLen = hasHoles ? holeIndices[0] * dim : data.length,
        outerNode = linkedList(data, 0, outerLen, dim, true),
        triangles = [];

    if (!outerNode || outerNode.next === outerNode.prev) return triangles;

    var minX, minY, maxX, maxY, x, y, invSize;

    if (hasHoles) outerNode = eliminateHoles(data, holeIndices, outerNode, dim);

    // if the shape is not too simple, we'll use z-order curve hash later; calculate polygon bbox
    if (data.length > 80 * dim) {
        minX = maxX = data[0];
        minY = maxY = data[1];

        for (var i = dim; i < outerLen; i += dim) {
            x = data[i];
            y = data[i + 1];
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
        }

        // minX, minY and invSize are later used to transform coords into integers for z-order calculation
        invSize = Math.max(maxX - minX, maxY - minY);
        invSize = invSize !== 0 ? 32767 / invSize : 0;
    }

    earcutLinked(outerNode, triangles, dim, minX, minY, invSize, 0);

    return triangles;
}

// create a circular doubly linked list from polygon points in the specified winding order
function linkedList(data, start, end, dim, clockwise) {
    var i, last;

    if (clockwise === (signedArea(data, start, end, dim) > 0)) {
        for (i = start; i < end; i += dim) last = insertNode(i, data[i], data[i + 1], last);
    } else {
        for (i = end - dim; i >= start; i -= dim) last = insertNode(i, data[i], data[i + 1], last);
    }

    if (last && equals(last, last.next)) {
        removeNode(last);
        last = last.next;
    }

    return last;
}

// eliminate colinear or duplicate points
function filterPoints(start, end) {
    if (!start) return start;
    if (!end) end = start;

    var p = start,
        again;
    do {
        again = false;

        if (!p.steiner && (equals(p, p.next) || area(p.prev, p, p.next) === 0)) {
            removeNode(p);
            p = end = p.prev;
            if (p === p.next) break;
            again = true;

        } else {
            p = p.next;
        }
    } while (again || p !== end);

    return end;
}

// main ear slicing loop which triangulates a polygon (given as a linked list)
function earcutLinked(ear, triangles, dim, minX, minY, invSize, pass) {
    if (!ear) return;

    // interlink polygon nodes in z-order
    if (!pass && invSize) indexCurve(ear, minX, minY, invSize);

    var stop = ear,
        prev, next;

    // iterate through ears, slicing them one by one
    while (ear.prev !== ear.next) {
        prev = ear.prev;
        next = ear.next;

        if (invSize ? isEarHashed(ear, minX, minY, invSize) : isEar(ear)) {
            // cut off the triangle
            triangles.push(prev.i / dim | 0);
            triangles.push(ear.i / dim | 0);
            triangles.push(next.i / dim | 0);

            removeNode(ear);

            // skipping the next vertex leads to less sliver triangles
            ear = next.next;
            stop = next.next;

            continue;
        }

        ear = next;

        // if we looped through the whole remaining polygon and can't find any more ears
        if (ear === stop) {
            // try filtering points and slicing again
            if (!pass) {
                earcutLinked(filterPoints(ear), triangles, dim, minX, minY, invSize, 1);

            // if this didn't work, try curing all small self-intersections locally
            } else if (pass === 1) {
                ear = cureLocalIntersections(filterPoints(ear), triangles, dim);
                earcutLinked(ear, triangles, dim, minX, minY, invSize, 2);

            // as a last resort, try splitting the remaining polygon into two
            } else if (pass === 2) {
                splitEarcut(ear, triangles, dim, minX, minY, invSize);
            }

            break;
        }
    }
}

// check whether a polygon node forms a valid ear with adjacent nodes
function isEar(ear) {
    var a = ear.prev,
        b = ear,
        c = ear.next;

    if (area(a, b, c) >= 0) return false; // reflex, can't be an ear

    // now make sure we don't have other points inside the potential ear
    var ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;

    // triangle bbox; min & max are calculated like this for speed
    var x0 = ax < bx ? (ax < cx ? ax : cx) : (bx < cx ? bx : cx),
        y0 = ay < by ? (ay < cy ? ay : cy) : (by < cy ? by : cy),
        x1 = ax > bx ? (ax > cx ? ax : cx) : (bx > cx ? bx : cx),
        y1 = ay > by ? (ay > cy ? ay : cy) : (by > cy ? by : cy);

    var p = c.next;
    while (p !== a) {
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 &&
            pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) &&
            area(p.prev, p, p.next) >= 0) return false;
        p = p.next;
    }

    return true;
}

function isEarHashed(ear, minX, minY, invSize) {
    var a = ear.prev,
        b = ear,
        c = ear.next;

    if (area(a, b, c) >= 0) return false; // reflex, can't be an ear

    var ax = a.x, bx = b.x, cx = c.x, ay = a.y, by = b.y, cy = c.y;

    // triangle bbox; min & max are calculated like this for speed
    var x0 = ax < bx ? (ax < cx ? ax : cx) : (bx < cx ? bx : cx),
        y0 = ay < by ? (ay < cy ? ay : cy) : (by < cy ? by : cy),
        x1 = ax > bx ? (ax > cx ? ax : cx) : (bx > cx ? bx : cx),
        y1 = ay > by ? (ay > cy ? ay : cy) : (by > cy ? by : cy);

    // z-order range for the current triangle bbox;
    var minZ = zOrder(x0, y0, minX, minY, invSize),
        maxZ = zOrder(x1, y1, minX, minY, invSize);

    var p = ear.prevZ,
        n = ear.nextZ;

    // look for points inside the triangle in both directions
    while (p && p.z >= minZ && n && n.z <= maxZ) {
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== a && p !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
        p = p.prevZ;

        if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a && n !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0) return false;
        n = n.nextZ;
    }

    // look for remaining points in decreasing z-order
    while (p && p.z >= minZ) {
        if (p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1 && p !== a && p !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, p.x, p.y) && area(p.prev, p, p.next) >= 0) return false;
        p = p.prevZ;
    }

    // look for remaining points in increasing z-order
    while (n && n.z <= maxZ) {
        if (n.x >= x0 && n.x <= x1 && n.y >= y0 && n.y <= y1 && n !== a && n !== c &&
            pointInTriangle(ax, ay, bx, by, cx, cy, n.x, n.y) && area(n.prev, n, n.next) >= 0) return false;
        n = n.nextZ;
    }

    return true;
}

// go through all polygon nodes and cure small local self-intersections
function cureLocalIntersections(start, triangles, dim) {
    var p = start;
    do {
        var a = p.prev,
            b = p.next.next;

        if (!equals(a, b) && intersects(a, p, p.next, b) && locallyInside(a, b) && locallyInside(b, a)) {

            triangles.push(a.i / dim | 0);
            triangles.push(p.i / dim | 0);
            triangles.push(b.i / dim | 0);

            // remove two nodes involved
            removeNode(p);
            removeNode(p.next);

            p = start = b;
        }
        p = p.next;
    } while (p !== start);

    return filterPoints(p);
}

// try splitting polygon into two and triangulate them independently
function splitEarcut(start, triangles, dim, minX, minY, invSize) {
    // look for a valid diagonal that divides the polygon into two
    var a = start;
    do {
        var b = a.next.next;
        while (b !== a.prev) {
            if (a.i !== b.i && isValidDiagonal(a, b)) {
                // split the polygon in two by the diagonal
                var c = splitPolygon(a, b);

                // filter colinear points around the cuts
                a = filterPoints(a, a.next);
                c = filterPoints(c, c.next);

                // run earcut on each half
                earcutLinked(a, triangles, dim, minX, minY, invSize, 0);
                earcutLinked(c, triangles, dim, minX, minY, invSize, 0);
                return;
            }
            b = b.next;
        }
        a = a.next;
    } while (a !== start);
}

// link every hole into the outer loop, producing a single-ring polygon without holes
function eliminateHoles(data, holeIndices, outerNode, dim) {
    var queue = [],
        i, len, start, end, list;

    for (i = 0, len = holeIndices.length; i < len; i++) {
        start = holeIndices[i] * dim;
        end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
        list = linkedList(data, start, end, dim, false);
        if (list === list.next) list.steiner = true;
        queue.push(getLeftmost(list));
    }

    queue.sort(compareX);

    // process holes from left to right
    for (i = 0; i < queue.length; i++) {
        outerNode = eliminateHole(queue[i], outerNode);
    }

    return outerNode;
}

function compareX(a, b) {
    return a.x - b.x;
}

// find a bridge between vertices that connects hole with an outer ring and and link it
function eliminateHole(hole, outerNode) {
    var bridge = findHoleBridge(hole, outerNode);
    if (!bridge) {
        return outerNode;
    }

    var bridgeReverse = splitPolygon(bridge, hole);

    // filter collinear points around the cuts
    filterPoints(bridgeReverse, bridgeReverse.next);
    return filterPoints(bridge, bridge.next);
}

// David Eberly's algorithm for finding a bridge between hole and outer polygon
function findHoleBridge(hole, outerNode) {
    var p = outerNode,
        hx = hole.x,
        hy = hole.y,
        qx = -Infinity,
        m;

    // find a segment intersected by a ray from the hole's leftmost point to the left;
    // segment's endpoint with lesser x will be potential connection point
    do {
        if (hy <= p.y && hy >= p.next.y && p.next.y !== p.y) {
            var x = p.x + (hy - p.y) * (p.next.x - p.x) / (p.next.y - p.y);
            if (x <= hx && x > qx) {
                qx = x;
                m = p.x < p.next.x ? p : p.next;
                if (x === hx) return m; // hole touches outer segment; pick leftmost endpoint
            }
        }
        p = p.next;
    } while (p !== outerNode);

    if (!m) return null;

    // look for points inside the triangle of hole point, segment intersection and endpoint;
    // if there are no points found, we have a valid connection;
    // otherwise choose the point of the minimum angle with the ray as connection point

    var stop = m,
        mx = m.x,
        my = m.y,
        tanMin = Infinity,
        tan;

    p = m;

    do {
        if (hx >= p.x && p.x >= mx && hx !== p.x &&
                pointInTriangle(hy < my ? hx : qx, hy, mx, my, hy < my ? qx : hx, hy, p.x, p.y)) {

            tan = Math.abs(hy - p.y) / (hx - p.x); // tangential

            if (locallyInside(p, hole) &&
                (tan < tanMin || (tan === tanMin && (p.x > m.x || (p.x === m.x && sectorContainsSector(m, p)))))) {
                m = p;
                tanMin = tan;
            }
        }

        p = p.next;
    } while (p !== stop);

    return m;
}

// whether sector in vertex m contains sector in vertex p in the same coordinates
function sectorContainsSector(m, p) {
    return area(m.prev, m, p.prev) < 0 && area(p.next, m, m.next) < 0;
}

// interlink polygon nodes in z-order
function indexCurve(start, minX, minY, invSize) {
    var p = start;
    do {
        if (p.z === 0) p.z = zOrder(p.x, p.y, minX, minY, invSize);
        p.prevZ = p.prev;
        p.nextZ = p.next;
        p = p.next;
    } while (p !== start);

    p.prevZ.nextZ = null;
    p.prevZ = null;

    sortLinked(p);
}

// Simon Tatham's linked list merge sort algorithm
// http://www.chiark.greenend.org.uk/~sgtatham/algorithms/listsort.html
function sortLinked(list) {
    var i, p, q, e, tail, numMerges, pSize, qSize,
        inSize = 1;

    do {
        p = list;
        list = null;
        tail = null;
        numMerges = 0;

        while (p) {
            numMerges++;
            q = p;
            pSize = 0;
            for (i = 0; i < inSize; i++) {
                pSize++;
                q = q.nextZ;
                if (!q) break;
            }
            qSize = inSize;

            while (pSize > 0 || (qSize > 0 && q)) {

                if (pSize !== 0 && (qSize === 0 || !q || p.z <= q.z)) {
                    e = p;
                    p = p.nextZ;
                    pSize--;
                } else {
                    e = q;
                    q = q.nextZ;
                    qSize--;
                }

                if (tail) tail.nextZ = e;
                else list = e;

                e.prevZ = tail;
                tail = e;
            }

            p = q;
        }

        tail.nextZ = null;
        inSize *= 2;

    } while (numMerges > 1);

    return list;
}

// z-order of a point given coords and inverse of the longer side of data bbox
function zOrder(x, y, minX, minY, invSize) {
    // coords are transformed into non-negative 15-bit integer range
    x = (x - minX) * invSize | 0;
    y = (y - minY) * invSize | 0;

    x = (x | (x << 8)) & 0x00FF00FF;
    x = (x | (x << 4)) & 0x0F0F0F0F;
    x = (x | (x << 2)) & 0x33333333;
    x = (x | (x << 1)) & 0x55555555;

    y = (y | (y << 8)) & 0x00FF00FF;
    y = (y | (y << 4)) & 0x0F0F0F0F;
    y = (y | (y << 2)) & 0x33333333;
    y = (y | (y << 1)) & 0x55555555;

    return x | (y << 1);
}

// find the leftmost node of a polygon ring
function getLeftmost(start) {
    var p = start,
        leftmost = start;
    do {
        if (p.x < leftmost.x || (p.x === leftmost.x && p.y < leftmost.y)) leftmost = p;
        p = p.next;
    } while (p !== start);

    return leftmost;
}

// check if a point lies within a convex triangle
function pointInTriangle(ax, ay, bx, by, cx, cy, px, py) {
    return (cx - px) * (ay - py) >= (ax - px) * (cy - py) &&
           (ax - px) * (by - py) >= (bx - px) * (ay - py) &&
           (bx - px) * (cy - py) >= (cx - px) * (by - py);
}

// check if a diagonal between two polygon nodes is valid (lies in polygon interior)
function isValidDiagonal(a, b) {
    return a.next.i !== b.i && a.prev.i !== b.i && !intersectsPolygon(a, b) && // dones't intersect other edges
           (locallyInside(a, b) && locallyInside(b, a) && middleInside(a, b) && // locally visible
            (area(a.prev, a, b.prev) || area(a, b.prev, b)) || // does not create opposite-facing sectors
            equals(a, b) && area(a.prev, a, a.next) > 0 && area(b.prev, b, b.next) > 0); // special zero-length case
}

// signed area of a triangle
function area(p, q, r) {
    return (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
}

// check if two points are equal
function equals(p1, p2) {
    return p1.x === p2.x && p1.y === p2.y;
}

// check if two segments intersect
function intersects(p1, q1, p2, q2) {
    var o1 = sign(area(p1, q1, p2));
    var o2 = sign(area(p1, q1, q2));
    var o3 = sign(area(p2, q2, p1));
    var o4 = sign(area(p2, q2, q1));

    if (o1 !== o2 && o3 !== o4) return true; // general case

    if (o1 === 0 && onSegment(p1, p2, q1)) return true; // p1, q1 and p2 are collinear and p2 lies on p1q1
    if (o2 === 0 && onSegment(p1, q2, q1)) return true; // p1, q1 and q2 are collinear and q2 lies on p1q1
    if (o3 === 0 && onSegment(p2, p1, q2)) return true; // p2, q2 and p1 are collinear and p1 lies on p2q2
    if (o4 === 0 && onSegment(p2, q1, q2)) return true; // p2, q2 and q1 are collinear and q1 lies on p2q2

    return false;
}

// for collinear points p, q, r, check if point q lies on segment pr
function onSegment(p, q, r) {
    return q.x <= Math.max(p.x, r.x) && q.x >= Math.min(p.x, r.x) && q.y <= Math.max(p.y, r.y) && q.y >= Math.min(p.y, r.y);
}

function sign(num) {
    return num > 0 ? 1 : num < 0 ? -1 : 0;
}

// check if a polygon diagonal intersects any polygon segments
function intersectsPolygon(a, b) {
    var p = a;
    do {
        if (p.i !== a.i && p.next.i !== a.i && p.i !== b.i && p.next.i !== b.i &&
                intersects(p, p.next, a, b)) return true;
        p = p.next;
    } while (p !== a);

    return false;
}

// check if a polygon diagonal is locally inside the polygon
function locallyInside(a, b) {
    return area(a.prev, a, a.next) < 0 ?
        area(a, b, a.next) >= 0 && area(a, a.prev, b) >= 0 :
        area(a, b, a.prev) < 0 || area(a, a.next, b) < 0;
}

// check if the middle point of a polygon diagonal is inside the polygon
function middleInside(a, b) {
    var p = a,
        inside = false,
        px = (a.x + b.x) / 2,
        py = (a.y + b.y) / 2;
    do {
        if (((p.y > py) !== (p.next.y > py)) && p.next.y !== p.y &&
                (px < (p.next.x - p.x) * (py - p.y) / (p.next.y - p.y) + p.x))
            inside = !inside;
        p = p.next;
    } while (p !== a);

    return inside;
}

// link two polygon vertices with a bridge; if the vertices belong to the same ring, it splits polygon into two;
// if one belongs to the outer ring and another to a hole, it merges it into a single ring
function splitPolygon(a, b) {
    var a2 = new Node(a.i, a.x, a.y),
        b2 = new Node(b.i, b.x, b.y),
        an = a.next,
        bp = b.prev;

    a.next = b;
    b.prev = a;

    a2.next = an;
    an.prev = a2;

    b2.next = a2;
    a2.prev = b2;

    bp.next = b2;
    b2.prev = bp;

    return b2;
}

// create a node and optionally link it with previous one (in a circular doubly linked list)
function insertNode(i, x, y, last) {
    var p = new Node(i, x, y);

    if (!last) {
        p.prev = p;
        p.next = p;

    } else {
        p.next = last.next;
        p.prev = last;
        last.next.prev = p;
        last.next = p;
    }
    return p;
}

function removeNode(p) {
    p.next.prev = p.prev;
    p.prev.next = p.next;

    if (p.prevZ) p.prevZ.nextZ = p.nextZ;
    if (p.nextZ) p.nextZ.prevZ = p.prevZ;
}

function Node(i, x, y) {
    // vertex index in coordinates array
    this.i = i;

    // vertex coordinates
    this.x = x;
    this.y = y;

    // previous and next vertex nodes in a polygon ring
    this.prev = null;
    this.next = null;

    // z-order curve value
    this.z = 0;

    // previous and next nodes in z-order
    this.prevZ = null;
    this.nextZ = null;

    // indicates whether this is a steiner point
    this.steiner = false;
}

// return a percentage difference between the polygon area and its triangulation area;
// used to verify correctness of triangulation
earcut.deviation = function (data, holeIndices, dim, triangles) {
    var hasHoles = holeIndices && holeIndices.length;
    var outerLen = hasHoles ? holeIndices[0] * dim : data.length;

    var polygonArea = Math.abs(signedArea(data, 0, outerLen, dim));
    if (hasHoles) {
        for (var i = 0, len = holeIndices.length; i < len; i++) {
            var start = holeIndices[i] * dim;
            var end = i < len - 1 ? holeIndices[i + 1] * dim : data.length;
            polygonArea -= Math.abs(signedArea(data, start, end, dim));
        }
    }

    var trianglesArea = 0;
    for (i = 0; i < triangles.length; i += 3) {
        var a = triangles[i] * dim;
        var b = triangles[i + 1] * dim;
        var c = triangles[i + 2] * dim;
        trianglesArea += Math.abs(
            (data[a] - data[c]) * (data[b + 1] - data[a + 1]) -
            (data[a] - data[b]) * (data[c + 1] - data[a + 1]));
    }

    return polygonArea === 0 && trianglesArea === 0 ? 0 :
        Math.abs((trianglesArea - polygonArea) / polygonArea);
};

function signedArea(data, start, end, dim) {
    var sum = 0;
    for (var i = start, j = end - dim; i < end; i += dim) {
        sum += (data[j] - data[i]) * (data[i + 1] + data[j + 1]);
        j = i;
    }
    return sum;
}

// turn a polygon in a multi-dimensional array form (e.g. as in GeoJSON) into a form Earcut accepts
earcut.flatten = function (data) {
    var dim = data[0][0].length,
        result = {vertices: [], holes: [], dimensions: dim},
        holeIndex = 0;

    for (var i = 0; i < data.length; i++) {
        for (var j = 0; j < data[i].length; j++) {
            for (var d = 0; d < dim; d++) result.vertices.push(data[i][j][d]);
        }
        if (i > 0) {
            holeIndex += data[i - 1].length;
            result.holes.push(holeIndex);
        }
    }
    return result;
};

return earcut;
})();
/* drop points closer than tol to the line through their neighbours (an SVG's curves come in very fine) */
function simplifyLoop(L, tol) {
  if (L.length <= 8) return L;
  const keep = new Uint8Array(L.length), st = [[0, L.length - 1]]; keep[0] = keep[L.length - 1] = 1;
  while (st.length) {
    const [a, b] = st.pop(); let best = -1, bd = tol;
    const A = L[a], B = L[b], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1e-12;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - A[0]) * dy - (L[i][1] - A[1]) * dx) / l; if (d > bd) { bd = d; best = i; } }
    if (best >= 0) { keep[best] = 1; st.push([a, best], [best, b]); }
  }
  const out = L.filter((q, i) => keep[i]);
  return out.length >= 3 ? out : L;
}
/* motif outlines nested in another one's hole (text inside a ring): each outline's container is the smallest hole of
   another outline that holds it; the floor of a hole leaves out the outlines standing in it */
function motifNesting(items) {
  const holes = []; items.forEach((it, i) => it.holes.forEach(H => holes.push({ i, H, a: Math.abs(KK.area2D(H)) })));
  holes.sort((x, y) => x.a - y.a);
  return items.map((it, i) => { const q = it.outer[0]; const h = holes.find(o => o.i !== i && KK.inPoly2D(q, o.H)); return h ? h.H : null; });
}
/* the motif band built directly (no booleans): the floor is the band with the motifs as holes, then the motifs' walls
   and tops (raised) or the recesses (sunk), triangulated with earcut; the band is cut at a seam that runs between the
   motifs. Returns null when it cannot be used (motifs overlapping one another, or no free place for the seam). */
function texMotifFast(regs, place, C, z0, z1, h, cut, fl, e) {
  const items = []; /* [{outer, holes}] already placed */
  for (const r of place) items.push(r);
  /* no two motif outlines may overlap (then the plain floor-with-holes is right) */
  const bb = items.map(it => { const xs = it.outer.map(q => q[0]), ys = it.outer.map(q => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; });
  const order = bb.map((b, i) => i).sort((a, b) => bb[a][0] - bb[b][0]);
  for (let x = 0; x < order.length; x++) for (let y = x + 1; y < order.length; y++) {
    const A = bb[order[x]], B = bb[order[y]]; if (B[0] > A[1]) break;
    if (B[2] <= A[3] && A[2] <= B[3]) {
      const I = items[order[x]], J = items[order[y]];
      /* inside the other's outline but in one of its holes (an island in a letter) is fine */
      const inSolid = (q, it) => KK.inPoly2D(q, it.outer) && !it.holes.some(H => KK.inPoly2D(q, H));
      if (I.outer.some(q => inSolid(q, J)) || J.outer.some(q => inSolid(q, I))) return null;
    }
  }
  /* a seam between the motifs: the middle of the widest free gap round the circumference */
  const iv = bb.map(b => [((b[0] % C) + C) % C, ((b[0] % C) + C) % C + (b[1] - b[0])]).sort((a, b) => a[0] - b[0]);
  let sA = null, gw = 0;
  for (let i = 0; i < iv.length; i++) {
    let end = iv[i][1]; for (let j = 0; j < i; j++) end = Math.max(end, iv[j][1]);
    const nx = i + 1 < iv.length ? iv[i + 1][0] : iv[0][0] + C;
    if (nx - end > gw) { gw = nx - end; sA = (end + nx) / 2; }
  }
  if (sA === null || gw < 0.05) return null;
  /* each motif moved by whole turns into [sA, sA + C] */
  const sh = it => { const x0 = Math.min(...it.outer.map(q => q[0])); const k = Math.floor((x0 - sA) / C); return k ? { outer: it.outer.map(q => [q[0] - k * C, q[1]]), holes: it.holes.map(H => H.map(q => [q[0] - k * C, q[1]])) } : it; };
  const its = items.map(sh), tris = [];
  const ccw = L => (KK.area2D(L) < 0 ? L.slice().reverse() : L), cw = L => (KK.area2D(L) > 0 ? L.slice().reverse() : L);
  const cap = (outer, holes, z, up) => { /* earcut a region at height z, facing +h (up) or -h */
    const flat = [], hi = [], pts = []; for (const q of outer) { flat.push(q[0], q[1]); pts.push(q); }
    for (const H of holes) { hi.push(pts.length); for (const q of H) { flat.push(q[0], q[1]); pts.push(q); } }
    const ix = earcut(flat, hi.length ? hi : null, 2);
    for (let i = 0; i < ix.length; i += 3) { const a = pts[ix[i]], b = pts[ix[i + 1]], c = pts[ix[i + 2]]; const A = [a[0], a[1], z], B = [b[0], b[1], z], Cc = [c[0], c[1], z]; const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); tris.push((ar > 0) === up ? [A, B, Cc] : [A, Cc, B]); }
  };
  const wall = (L, za, zb) => { /* a wall along loop L (CCW = outward) from za up to zb */
    for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; tris.push([[a[0], a[1], za], [b[0], b[1], za], [b[0], b[1], zb]], [[a[0], a[1], za], [b[0], b[1], zb], [a[0], a[1], zb]]); }
  };
  const rect = [[sA, z0], [sA + C, z0], [sA + C, z1], [sA, z1]];
  /* the floor: the band minus the motifs; inside a motif's own holes the floor shows again */
  const box = motifNesting(its);
  cap(rect, its.filter((it, i) => !box[i]).map(it => cw(it.outer)), fl, true);
  const top = cut ? -h : h;
  for (const it of its) {
    const O = ccw(it.outer), Hs = it.holes.map(cw);
    for (let k = 0; k < Hs.length; k++) cap(ccw(Hs[k]), its.filter((o, i) => box[i] === it.holes[k]).map(o => cw(o.outer)), fl, true);
    cap(O, Hs, top, true);
    /* walls: round the outline facing out (raised) or in (sunk); round a hole the other way */
    if (!cut) { wall(O, fl, top); for (const H of Hs) wall(H, fl, top); }
    else { wall(cw(O), top, fl); for (const H of Hs) wall(ccw(H), top, fl); }
  }
  return { top: tris, sA };
}
/* solids of a motif's regions: only regions that overlap are joined (most never do), the rest are just put together */
function motifSolids(loops, B, za, zb) {
  const items = loops.map(r => ({ r, bb: (() => { const xs = r.outer.map(q => q[0]), ys = r.outer.map(q => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; })() }));
  const par = items.map((x, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i])));
  const ord = items.map((x, i) => i).sort((a, b) => items[a].bb[0] - items[b].bb[0]);
  for (let x = 0; x < ord.length; x++) for (let y = x + 1; y < ord.length; y++) {
    const A = items[ord[x]].bb, Bb = items[ord[y]].bb; if (Bb[0] > A[1]) break;
    /* only outlines that really overlap are united (a letter in a ring's hole only shares the box) */
    if (Bb[2] <= A[3] && A[2] <= Bb[3] && find(ord[x]) !== find(ord[y])) {
      const ra = items[ord[x]].r, rb = items[ord[y]].r;
      if (regionsOverlap({ pts: ra.outer, holes: ra.holes, bb: [A[0], A[2], A[1], A[3]] }, { pts: rb.outer, holes: rb.holes, bb: [Bb[0], Bb[2], Bb[1], Bb[3]] })) par[find(ord[x])] = find(ord[y]);
    }
  }
  const groups = new Map(); items.forEach((it, i) => { const g = find(i); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(it.r); });
  const out = [];
  for (const g of groups.values()) {
    let acc = [];
    for (const r of g) { const sol = KK.extrudeProfiles([{ t: 'poly', pts: r.outer }, ...r.holes.map(hh => ({ t: 'poly', pts: hh }))], B, za, zb); acc = acc.length ? KK.boolean(acc, sol, 'union') : sol; }
    out.push(...acc);
  }
  return out;
}
/* the profiles of a motif: from a sketch as the sketch has them; from a file (SVG) by the even-odd rule, as the drawing
   shows them (a hole in a letter stays a hole) */
function motifRegions(sk, f) {
  const regs = regions(sk);
  return f.ents ? regs.filter(r => r.depth % 2 === 0) : regs;
}
/* outlines that overlap one another (common in SVG drawings: a stroke over a fill, letters touching) are united once,
   so the motif can be built straight in (texMotifFast) instead of by booleans for every copy. Each group of overlapping
   profiles is extruded 1 mm, united (pairwise, as a tree) and the outline of its top face read back. Returns closed loops. */
function unionOutlines(loops) {
  const regs = regions({ ents: loops.map(pts => ({ t: 'poly', pts, closed: true })) }).filter(r => r.depth % 2 === 0).map(r => { /* even-odd, as a drawing is filled */
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of r.pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { pts: KK.area2D(r.pts) > 0 ? r.pts : r.pts.slice().reverse(), holes: r.holes.map(h => (KK.area2D(h.pts) < 0 ? h.pts : h.pts.slice().reverse())), bb: [x0, y0, x1, y1] };
  });
  const par = regs.map((_, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i])));
  const ord = regs.map((_, i) => i).sort((a, b) => regs[a].bb[0] - regs[b].bb[0]);
  for (let x = 0; x < ord.length; x++) for (let y = x + 1; y < ord.length; y++) {
    const A = regs[ord[x]], B = regs[ord[y]]; if (B.bb[0] > A.bb[2]) break;
    if (find(ord[x]) !== find(ord[y]) && regionsOverlap(A, B)) par[find(ord[y])] = find(ord[x]);
  }
  const groups = new Map(); regs.forEach((r, i) => { const g = find(i); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(r); });
  const out = [], Bz = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
  let merged = 0;
  for (const g of groups.values()) {
    if (g.length === 1) { out.push(g[0].pts, ...g[0].holes); continue; }
    let solids = g.map(r => KK.extrudeProfiles([{ t: 'poly', pts: r.pts }, ...r.holes.map(h => ({ t: 'poly', pts: h }))], Bz, 0, 1));
    while (solids.length > 1) { const nx = []; for (let i = 0; i < solids.length; i += 2) nx.push(i + 1 < solids.length ? KK.boolean(solids[i], solids[i + 1], 'union') : solids[i]); solids = nx; }
    const P = KK.clean(solids[0]), top = []; P.forEach((p, i) => { if (p.n[2] > 0.999 && Math.abs(p.w - 1) < 1e-6) top.push(i); });
    for (const L of KK.faceLoops(P, top)) out.push(L.map(q => [q[0], q[1]]));
    merged += g.length;
  }
  return { loops: out, merged };
}
/* a sketch or an imported SVG / DXF laid onto the surface (scaled to a width, turned round the axis, repeated round and in
   rows): built flat as a slab the size of the motifs' range with the motifs joined to it (or cut into it), cut off at the
   seam (copies reach across it), and its top kept */
function texMotif(f, sketches) {
  const sk = f.ents ? { ents: f.ents } : sketches.get(f.sketch);
  if (!sk) throw new Error('Vyberte skicu s uzavřeným profilem');
  const regs = motifRegions(sk, f); if (!regs.length) throw new Error('Skica nemá žádný uzavřený profil');
  const R = Number(f.r), C = 2 * Math.PI * R, L = Number(f.len), cut = f.op === 'cut', h = Math.max(0.1, Number(f.height) || 0.8);
  const xs = regs.flatMap(r => r.pts.map(q => q[0])), ys = regs.flatMap(r => r.pts.map(q => q[1]));
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys), w0 = bx1 - bx0 || 1;
  const k = Number(f.width) > 0 ? Number(f.width) / w0 : 1, rep = Math.max(1, Math.min(200, Math.round(Number(f.rep) || 1)));
  const rows = Math.max(1, Math.min(200, Math.round(Number(f.rows) || 1))), pitch = (by1 - by0) * k + Math.max(0, Number(f.rowGap) || 0);
  if (rep * rows > 600) throw new Error('Příliš mnoho opakování motivu');
  if (w0 * k * rep > C + 1e-6) throw new Error(`Motiv je pro ${rep > 1 ? 'tolik opakování ' : ''}příliš široký (obvod plochy je ${(Math.round(C * 10) / 10 + '').replace('.', ',')} mm); zmenšete Šířku motivu nebo klepněte na Přizpůsobit šířku`);
  const zc = f.zc === undefined || f.zc === '' ? L / 2 : Number(f.zc), s0 = (Number(f.angle) || 0) * Math.PI / 180 * R;
  const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2, e = texEmbed(R), fl = 0.06, hb = cut ? -(h + e) : -e;
  const z0 = Math.max(0, zc - ((rows - 1) / 2) * pitch - (by1 - by0) * k / 2 - 1), z1 = Math.min(L, zc + ((rows - 1) / 2) * pitch + (by1 - by0) * k / 2 + 1);
  if (z1 - z0 < 0.5) throw new Error('Motiv leží mimo plochu');
  const mg = Math.max(0, Number(f.margin) || 0);
  if (mg > 0 && (zc - ((rows - 1) / 2) * pitch - (by1 - by0) * k / 2 < mg - 1e-6 || zc + ((rows - 1) / 2) * pitch + (by1 - by0) * k / 2 > L - mg + 1e-6)) throw new Error('Motiv zasahuje do odsazení od kraje plochy');
  /* fast: placed outlines straight into a band (simplified to 0.01 mm) */
  {
    const place = [];
    for (let rw = 0; rw < rows; rw++) for (let i = 0; i < rep; i++) {
      const off = s0 + (i + (f.stagger && (rw & 1) ? 0.5 : 0)) * C / rep, zr = zc + (rw - (rows - 1) / 2) * pitch, mp = q => [(q[0] - cx) * k + off, (q[1] - cy) * k + zr];
      for (const r of regs) place.push({ outer: simplifyLoop(r.pts.map(mp), 0.01), holes: r.holes.map(hh => simplifyLoop(hh.pts.map(mp), 0.01)) });
    }
    const fast = texMotifFast(regs, place, C, z0, z1, h, cut, fl, e);
    if (fast) return { top: fast.top, z0, z1, fl, place };
  }
  const B = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, rect = (a, b, c, d) => [{ t: 'poly', pts: [[a, c], [b, c], [b, d], [a, d]] }];
  let acc = KK.extrudeProfiles(rect(0, C, z0, z1), B, hb, fl);
  const tools = [];
  for (let rw = 0; rw < rows; rw++) for (let i = 0; i < rep; i++) {
    const off0 = s0 + (i + (f.stagger && (rw & 1) ? 0.5 : 0)) * C / rep, zr = zc + (rw - (rows - 1) / 2) * pitch;
    const off = ((off0 % C) + C) % C;
    for (const sh of [-C, 0, C]) { /* the copies across the seam too */
      const mp = q => [(q[0] - cx) * k + off + sh, (q[1] - cy) * k + zr];
      const lo = (bx0 - cx) * k + off + sh, hi = (bx1 - cx) * k + off + sh;
      if (hi < 0 || lo > C) continue;
      tools.push(...motifSolids(regs.map(r => ({ outer: simplifyLoop(r.pts.map(mp), 0.01), holes: r.holes.map(hh => simplifyLoop(hh.pts.map(mp), 0.01)) })), B, cut ? -h : -e / 2, cut ? fl + 0.5 : h)); /* the copies do not overlap one another (they fit round and the rows are a motif apart) */
    }
  }
  if (tools.length) acc = KK.boolean(acc, tools, cut ? 'subtract' : 'union');
  /* back to the band: cut at the seam and at the ends, drop its underside, ends and seam walls */
  acc = KK.boolean(acc, KK.extrudeProfiles(rect(0, C, z0, z1), B, hb - 1, h + 1), 'intersect');
  const on = (p, kk, v) => p.v.every(q => Math.abs(q[kk] - v) < 1e-6);
  const top = acc.filter(p => !on(p, 0, 0) && !on(p, 0, C) && !on(p, 1, z0) && !on(p, 1, z1) && !on(p, 2, hb));
  return { top: texTris(top), z0, z1, fl };
}
/* ---------- the same on a flat face ---------- */
/* rings of a cell (convex F) at the levels lv = [[inset, h], …], sampled along matching rays (as in texBand) */
function cellRings(F, lv, M) {
  const polys = []; for (const [d] of lv) { const Q = d > 1e-9 ? insetConvex(F, d) : F; if (!Q) break; polys.push(Q); }
  if (polys.length < 2) return null;
  const top = polys[polys.length - 1], gc = top.reduce((s, q) => [s[0] + q[0] / top.length, s[1] + q[1] / top.length], [0, 0]);
  const sx = Math.max(...F.map(q => Math.abs(q[0] - gc[0]))) || 1, sy = Math.max(...F.map(q => Math.abs(q[1] - gc[1]))) || 1;
  const angs = Array.from({ length: M }, (_, j) => 2 * Math.PI * j / M);
  for (const Q of [F, top]) for (const q of Q) angs.push((Math.atan2((q[1] - gc[1]) / sy, (q[0] - gc[0]) / sx) + 2 * Math.PI) % (2 * Math.PI));
  angs.sort((x, y) => x - y);
  const AN = angs.filter((x, i) => i === 0 || x - angs[i - 1] > 1e-3);
  const ray = (Q, ang) => { const dx = Math.cos(ang) * sx, dy = Math.sin(ang) * sy; let best = Infinity; for (let i = 0; i < Q.length; i++) { const A = Q[i], B = Q[(i + 1) % Q.length], ex = B[0] - A[0], ey = B[1] - A[1], den = dx * ey - dy * ex; if (Math.abs(den) < 1e-12) continue; const t = ((A[0] - gc[0]) * ey - (A[1] - gc[1]) * ex) / den, u = ((A[0] - gc[0]) * dy - (A[1] - gc[1]) * dx) / den; if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9 && t < best) best = t; } return [gc[0] + dx * best, gc[1] + dy * best]; };
  return { gc, rings: polys.map((Q, i) => AN.map(an => { const q = ray(Q, an); return [q[0], q[1], lv[i][1]]; })) };
}
/* a closed solid from rings (bottom first) */
function ringSolid(R0, out) {
  const { rings, gc } = R0, NA = rings[0].length;
  for (let i = 0; i < rings.length - 1; i++) { const A = rings[i], B = rings[i + 1]; for (let j = 0; j < NA; j++) { const k = (j + 1) % NA; out.push([A[j], A[k], B[k]], [A[j], B[k], B[j]]); } }
  const T = rings[rings.length - 1], Bt = rings[0], ct = [gc[0], gc[1], T[0][2]], cb = [gc[0], gc[1], Bt[0][2]];
  for (let j = 0; j < NA; j++) { const k = (j + 1) % NA; out.push([ct, T[j], T[k]], [cb, Bt[k], Bt[j]]); }
}
/* the face: its outline (outer and holes) in its own frame (u across, v up the face, n out of it) */
function texPlaneFace(polys, f) {
  const n = KK.vnorm(f.n.map(Number)), up = f._up ? f._up : Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
  const v = KK.vnorm(KK.vsub(up, KK.vmul(n, KK.vdot(up, n)))), u = KK.cross(v, n);
  const g = KK.planarFace(polys, n, Number(f.w), f.p.map(Number));
  if (!g || !g.length) throw new Error('Rovná plocha v tělese nebyla nalezena');
  const loops3 = KK.faceLoops(polys, g); if (!loops3.length) throw new Error('Obrys plochy se nepodařilo zjistit');
  const all = loops3.flat(), o = all.reduce((s, q) => KK.vadd(s, KK.vmul(q, 1 / all.length)), [0, 0, 0]);
  const to2 = q => { const w = KK.vsub(q, o); return [KK.vdot(w, u), KK.vdot(w, v)]; };
  const loops = loops3.map(l => l.map(to2)).sort((a, b) => Math.abs(KK.area2D(b)) - Math.abs(KK.area2D(a)));
  const outer = KK.area2D(loops[0]) < 0 ? loops[0].slice().reverse() : loops[0];
  let holes = loops.slice(1).filter(l => KK.inPoly2D(l[0], outer)).map(l => (KK.area2D(l) > 0 ? l.slice().reverse() : l));
  /* Odsazení: the pattern keeps this far from the face's edge (and its holes) */
  const mg = Math.max(0, Number(f.margin) || 0);
  /* Dokola: at some corners to the neighbouring textured faces the pattern keeps a distance of its own (f._edgeMargin:
     3D segments with a distance), so the cells of the two faces do not run into each other there */
  const em = (f._edgeMargin || []).map(e => ({ a: to2(e.a), b: to2(e.b), d: e.d }));
  const dOf = (p, q) => {
    let d = mg;
    for (const e of em) {
      const ab = [e.b[0] - e.a[0], e.b[1] - e.a[1]], L = Math.hypot(ab[0], ab[1]); if (L < 1e-9) continue;
      const off = r => Math.abs((r[0] - e.a[0]) * ab[1] - (r[1] - e.a[1]) * ab[0]) / L, t = r => ((r[0] - e.a[0]) * ab[0] + (r[1] - e.a[1]) * ab[1]) / L;
      if (off(p) < 2e-3 && off(q) < 2e-3 && Math.max(t(p), t(q)) > 1e-3 && Math.min(t(p), t(q)) < L - 1e-3) d = Math.max(d, e.d);
    }
    return d;
  };
  const ds = outer.map((q, i) => dOf(q, outer[(i + 1) % outer.length]));
  if (ds.some(d => d !== mg)) {
    const o2 = outer.map((q, i) => {
      const a = outer[(i + outer.length - 1) % outer.length], b = outer[(i + 1) % outer.length], d1 = ds[(i + outer.length - 1) % outer.length], d2 = ds[i];
      const n1 = KK.vnorm([-(q[1] - a[1]), q[0] - a[0], 0]), n2 = KK.vnorm([-(b[1] - q[1]), b[0] - q[0], 0]), det = n1[0] * n2[1] - n1[1] * n2[0];
      let x, y;
      if (Math.abs(det) < 1e-6) { const d = Math.max(d1, d2); x = n1[0] * d; y = n1[1] * d; }
      else { x = (d1 * n2[1] - d2 * n1[1]) / det; y = (n1[0] * d2 - n2[0] * d1) / det; const l = Math.hypot(x, y), lim = 4 * Math.max(d1, d2); if (l > lim) { x *= lim / l; y *= lim / l; } }
      return [q[0] + x, q[1] + y];
    });
    if (KK.area2D(o2) <= 1 || KK.area2D(o2) > KK.area2D(outer)) throw new Error('Odsazení je pro tuto plochu příliš velké');
    const offH = L => mg > 0 ? L.map((q, i) => {
      const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length];
      const n1 = KK.vnorm([-(q[1] - a[1]), q[0] - a[0], 0]), n2 = KK.vnorm([-(b[1] - q[1]), b[0] - q[0], 0]), m = KK.vnorm([n1[0] + n2[0], n1[1] + n2[1], 0]);
      const c = Math.max(0.25, m[0] * n1[0] + m[1] * n1[1]); return [q[0] + m[0] * mg / c, q[1] + m[1] * mg / c];
    }) : L;
    return texPlaneDone({ o, u, v, n, outer: o2, holes: holes.map(offH) });
  }
  if (mg > 0) {
    const off = L => L.map((q, i) => {
      const a = L[(i + L.length - 1) % L.length], b = L[(i + 1) % L.length];
      const n1 = KK.vnorm([-(q[1] - a[1]), q[0] - a[0], 0]), n2 = KK.vnorm([-(b[1] - q[1]), b[0] - q[0], 0]), m = KK.vnorm([n1[0] + n2[0], n1[1] + n2[1], 0]);
      const c = Math.max(0.25, m[0] * n1[0] + m[1] * n1[1]); return [q[0] + m[0] * mg / c, q[1] + m[1] * mg / c];
    });
    const o2 = off(outer);
    if (KK.area2D(o2) <= 1 || KK.area2D(o2) > KK.area2D(outer)) throw new Error('Odsazení je pro tuto plochu příliš velké');
    return texPlaneDone({ o, u, v, n, outer: o2, holes: holes.map(off) });
  }
  return texPlaneDone({ o, u, v, n, outer, holes });
}
function texPlaneDone(P) {
  const xs = P.outer.map(q => q[0]), ys = P.outer.map(q => q[1]);
  return { ...P, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}
function texPlaneTool(polys, f, sketches, preview) {
  const P = texPlaneFace(polys, f), cut = f.op === 'cut', h = Math.max(0.1, Number(f.height) || 0.8), tris = [], edge = [];
  const inside = q => KK.inPoly2D(q, P.outer) && !P.holes.some(hh => KK.inPoly2D(q, hh));
  const B = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
  if (f.mode === 'motif') {
    const sk = f.ents ? { ents: f.ents } : sketches.get(f.sketch);
    if (!sk) throw new Error('Vyberte skicu s uzavřeným profilem');
    const regs = motifRegions(sk, f); if (!regs.length) throw new Error('Skica nemá žádný uzavřený profil');
    const xs = regs.flatMap(r => r.pts.map(q => q[0])), ys = regs.flatMap(r => r.pts.map(q => q[1]));
    const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys), w0 = bx1 - bx0 || 1;
    const k = Number(f.width) > 0 ? Number(f.width) / w0 : 1, cols = Math.max(1, Math.min(200, Math.round(Number(f.rep) || 1))), rows = Math.max(1, Math.min(200, Math.round(Number(f.rows) || 1)));
    if (cols * rows > 600) throw new Error('Příliš mnoho opakování motivu');
    const gap = Math.max(0, Number(f.rowGap) || 0), px = (bx1 - bx0) * k + gap, py = (by1 - by0) * k + gap, cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
    const fc = [(P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2], an = (Number(f.angle) || 0) * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an);
    for (let rw = 0; rw < rows; rw++) for (let i = 0; i < cols; i++) {
      const ox = (i - (cols - 1) / 2 + (f.stagger && (rw & 1) ? 0.5 : 0)) * px, oy = (rw - (rows - 1) / 2) * py;
      const mp = q => { const x = (q[0] - cx) * k + ox, y = (q[1] - cy) * k + oy; return [fc[0] + x * ca - y * sa, fc[1] + x * sa + y * ca]; };
      const one = motifSolids(regs.map(r => ({ outer: simplifyLoop(r.pts.map(mp), 0.01), holes: r.holes.map(hh => simplifyLoop(hh.pts.map(mp), 0.01)) })), B, cut ? -h : -0.5, cut ? 1 : h);
      const pts = regs.flatMap(r => r.pts.map(mp));
      if (pts.every(inside)) tris.push(...texTris(one)); else if (pts.some(inside) || true) edge.push(...one);
    }
  } else {
    const a = Math.max(1, Number(f.size) || 6), g = Math.max(0.2, Number(f.gap) || 0), rr = cut ? 0 : Math.max(0, Math.min(1, (f.round === undefined || f.round === '' ? 0 : Number(f.round)) / 100)) * h, K = rr > 0.05 ? 3 : 0;
    const W = P.x1 - P.x0, cells = texCellsTurned(f, P.x0, P.x1, P.y0, P.y1); /* fitted to the face's extent, turned by Natočení vzoru */
    if (cells.length > 6000) throw new Error('Vzor by měl příliš mnoho buněk; zvětšete jejich velikost');
    for (let Q of cells) {
      if (KK.area2D(Q) < 0) { const d = Q.dot; Q = Q.slice().reverse(); Q.dot = d; }
      const nr = (x, y) => Math.abs(x - y) < 1e-6, onEnd = (A, B, d) => (f.whole !== true && ((nr(A[1], P.y0) && nr(B[1], P.y0)) || (nr(A[1], P.y1) && nr(B[1], P.y1)) || (nr(A[0], P.x0) && nr(B[0], P.x0)) || (nr(A[0], P.x1) && nr(B[0], P.x1))) ? 0 : d); /* cells cut by the face's extent reach right to its edge */
      let F = Q.dot ? (KK.area2D(Q.dot) < 0 ? Q.dot.slice().reverse() : Q.dot) : insetConvex(Q, g / 2, onEnd); if (!F) continue;
      const lv = cut ? [[0, -h], [0, 1]] : [[0, -0.5], [0, h - rr]];
      if (!cut) for (let kk = 1; kk <= K; kk++) { const t = kk / K * Math.PI / 2; lv.push([rr * (1 - Math.cos(t)), h - rr + rr * Math.sin(t)]); }
      const R0 = cellRings(F, lv, 12); if (!R0) continue;
      const ins = F.map(inside), all = ins.every(Boolean), none = !ins.some(Boolean);
      if (none && !KK.inPoly2D(R0.gc, P.outer)) continue;
      if (!all && f.whole === true && f.pattern !== 'pebbles') continue; /* only whole cells */
      const t = []; ringSolid(R0, t);
      if (all && !P.holes.some(hh => hh.some(q => KK.inPoly2D(q, F)))) tris.push(...t);
      else for (const tr of t) { const q = KK.mkPoly(tr); if (q) edge.push(q); }
    }
  }
  /* pieces crossing the outline are cut to it */
  let pieces = preview ? tris.map(t => KK.mkPoly(t)).filter(Boolean) : KK.fromTriangles(tris.flat(2)).polys;
  if (edge.length) {
    const lim = KK.extrudeProfiles([{ t: 'poly', pts: P.outer }, ...P.holes.map(hh => ({ t: 'poly', pts: hh }))], B, -h - 2, h + 2);
    pieces = pieces.concat(KK.boolean(KK.fixOrientation(edge), lim, 'intersect'));
  }
  if (!pieces.length) throw new Error('Na plochu se nevešlo nic ze vzoru');
  const m = [P.u[0], P.u[1], P.u[2], 0, P.v[0], P.v[1], P.v[2], 0, P.n[0], P.n[1], P.n[2], 0, P.o[0], P.o[1], P.o[2], 1];
  return KK.transform(pieces, m);
}
/* a motif on a flat face, built straight in (no booleans) when every motif lies wholly on the face and none overlaps
   another: the face is replaced by itself with the motifs as holes, plus their walls and tops (or recesses) */
function texPlaneMotifFast(polys, f, sketches, preview) {
  const sk = f.ents ? { ents: f.ents } : sketches.get(f.sketch); if (!sk) return null;
  const regs = motifRegions(sk, f); if (!regs.length) return null;
  const P = texPlaneFace(polys, { ...f, margin: 0, _edgeMargin: null }), Pm = Number(f.margin) > 0 || (f._edgeMargin && f._edgeMargin.length) ? texPlaneFace(polys, f) : P;
  const cut = f.op === 'cut', h = Math.max(0.1, Number(f.height) || 0.8);
  const xs = regs.flatMap(r => r.pts.map(q => q[0])), ys = regs.flatMap(r => r.pts.map(q => q[1]));
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys), w0 = bx1 - bx0 || 1;
  const k = Number(f.width) > 0 ? Number(f.width) / w0 : 1, cols = Math.max(1, Math.min(200, Math.round(Number(f.rep) || 1))), rows = Math.max(1, Math.min(200, Math.round(Number(f.rows) || 1)));
  if (cols * rows > 600) return null;
  const gap = Math.max(0, Number(f.rowGap) || 0), px = (bx1 - bx0) * k + gap, py = (by1 - by0) * k + gap, cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
  const fc = [(Pm.x0 + Pm.x1) / 2, (Pm.y0 + Pm.y1) / 2], an = (Number(f.angle) || 0) * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an);
  const items = [];
  for (let rw = 0; rw < rows; rw++) for (let i = 0; i < cols; i++) {
    const ox = (i - (cols - 1) / 2 + (f.stagger && (rw & 1) ? 0.5 : 0)) * px, oy = (rw - (rows - 1) / 2) * py;
    const mp = q => { const x = (q[0] - cx) * k + ox, y = (q[1] - cy) * k + oy; return [fc[0] + x * ca - y * sa, fc[1] + x * sa + y * ca]; };
    for (const r of regs) items.push({ outer: simplifyLoop(r.pts.map(mp), 0.01), holes: r.holes.map(hh => simplifyLoop(hh.pts.map(mp), 0.01)) });
  }
  /* motifs wholly on the face (inside the margin, clear of its holes) go straight in; those crossing its outline are cut to
     it by a boolean of their own; those off the face are left out. None may cross another. */
  const inside = q => KK.inPoly2D(q, Pm.outer) && !Pm.holes.some(H => KK.inPoly2D(q, H));
  const kind = items.map(it => { const n = it.outer.filter(inside).length; return n === it.outer.length && !P.holes.some(H => H.some(q => KK.inPoly2D(q, it.outer))) ? 'in' : n ? 'edge' : 'out'; });
  const bb = items.map(it => { const a = it.outer.map(q => q[0]), b = it.outer.map(q => q[1]); return [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)]; });
  const ord = bb.map((b, i) => i).sort((a, b) => bb[a][0] - bb[b][0]);
  const inSolid = (q, it) => KK.inPoly2D(q, it.outer) && !it.holes.some(H => KK.inPoly2D(q, H));
  for (let x = 0; x < ord.length; x++) for (let y = x + 1; y < ord.length; y++) {
    const A = bb[ord[x]], B = bb[ord[y]]; if (B[0] > A[1]) break;
    if (B[2] <= A[3] && A[2] <= B[3] && (items[ord[x]].outer.some(q => inSolid(q, items[ord[y]])) || items[ord[y]].outer.some(q => inSolid(q, items[ord[x]])))) return null;
  }
  /* the face goes; in its place the face with the motifs as holes, the motifs' walls and their tops (or recess floors) */
  const n = P.n, w = KK.vdot(P.n, P.o), g = KK.planarFace(polys, n, Number(f.w), f.p.map(Number));
  const drop = new Set(g), kept = polys.filter((p, i) => !drop.has(i)), tris = [];
  const ccw = L => (KK.area2D(L) < 0 ? L.slice().reverse() : L), cw = L => (KK.area2D(L) > 0 ? L.slice().reverse() : L);
  const cap = (outer, holes, z, up) => {
    const flat = [], hi = [], pts = []; for (const q of outer) { flat.push(q[0], q[1]); pts.push(q); }
    for (const H of holes) { hi.push(pts.length); for (const q of H) { flat.push(q[0], q[1]); pts.push(q); } }
    const ix = earcut(flat, hi.length ? hi : null, 2);
    for (let i = 0; i < ix.length; i += 3) { const a = pts[ix[i]], b = pts[ix[i + 1]], c = pts[ix[i + 2]]; const ar = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); const A = [a[0], a[1], z], Bq = [b[0], b[1], z], Cq = [c[0], c[1], z]; tris.push((ar > 0) === up ? [A, Bq, Cq] : [A, Cq, Bq]); }
  };
  const wall = (L, za, zb) => { for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; tris.push([[a[0], a[1], za], [b[0], b[1], za], [b[0], b[1], zb]], [[a[0], a[1], za], [b[0], b[1], zb], [a[0], a[1], zb]]); } };
  const all = items; { const d = items.filter((it, i) => kind[i] === 'in'); items.length = 0; items.push(...d); }
  const edgeItems = all.filter((it, i) => kind[i] === 'edge');
  const box = motifNesting(items);
  if (!preview) cap(ccw(P.outer), P.holes.map(cw).concat(items.filter((it, i) => !box[i]).map(it => cw(it.outer))), 0, true);
  const top = cut ? -h : h;
  for (const it of items) {
    const O = ccw(it.outer), Hs = it.holes.map(cw);
    for (let k = 0; k < Hs.length; k++) cap(ccw(Hs[k]), items.filter((o, i) => box[i] === it.holes[k]).map(o => cw(o.outer)), 0, true);
    cap(O, Hs, top, true);
    if (!cut) { wall(O, 0, top); for (const H of Hs) wall(H, 0, top); } else { wall(cw(O), top, 0); for (const H of Hs) wall(ccw(H), top, 0); }
  }
  const m = [P.u[0], P.u[1], P.u[2], 0, P.v[0], P.v[1], P.v[2], 0, P.n[0], P.n[1], P.n[2], 0, P.o[0], P.o[1], P.o[2], 1];
  /* the motifs crossing the outline: plain prisms reaching into the body, cut to the face by one boolean */
  let edgeTool = [];
  if (edgeItems.length) {
    const et = [], save = tris.length;
    for (const it of edgeItems) {
      const O = ccw(it.outer), Hs = it.holes.map(cw), za = cut ? -h : -0.5, zb = cut ? 1 : h;
      const tl = tris.length; cap(O, Hs, zb, true); cap(O, Hs, za, false);
      wall(O, za, zb); for (const H of Hs) wall(H, za, zb);
      et.push(...tris.splice(tl));
    }
    tris.length = save;
    const Bz = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
    const lim = KK.extrudeProfiles([{ t: 'poly', pts: Pm.outer }, ...Pm.holes.map(hh => ({ t: 'poly', pts: hh }))], Bz, -h - 2, h + 2);
    edgeTool = KK.transform(KK.boolean(KK.fixOrientation(et.map(t => KK.mkPoly(t)).filter(Boolean)), lim, 'intersect'), m);
  }
  if (preview) { /* the motifs alone, closed underneath */
    for (const it of items) cap(ccw(it.outer), it.holes.map(cw), 0, false);
    return KK.transform(tris.map(t => KK.mkPoly(t)).filter(Boolean), m).concat(edgeTool);
  }
  if (!items.length && !edgeTool.length) throw new Error('Na plochu se nevešlo nic z motivu');
  const add = KK.transform(tris.map(t => KK.mkPoly(t)).filter(Boolean), m);
  let res = KK.fixOrientation(KK.weldT(kept.concat(add))); /* welding only: merging the big holed face again would be slow */
  if (edgeTool.length) res = KK.boolean(res, edgeTool, cut ? 'subtract' : 'union');
  return res;
}
/* a pattern of cells on a flat face, built straight in: the face is replaced by itself with the cells' footprints as holes,
   plus the cells' walls and tops (raised) or recesses (sunk). No boolean, so it stays quick however many cells. */
function texPlaneCellsFast(polys, f, preview) {
  const P0 = texPlaneFace(polys, { ...f, margin: 0, _edgeMargin: null }), P = Number(f.margin) > 0 || (f._edgeMargin && f._edgeMargin.length) ? texPlaneFace(polys, f) : P0;
  const cut = f.op === 'cut', h = Math.max(0.1, Number(f.height) || 0.8), g = Math.max(0.2, Number(f.gap) || 0);
  const rr = cut ? 0 : Math.max(0, Math.min(1, (f.round === undefined || f.round === '' ? 0 : Number(f.round)) / 100)) * h, K = rr > 0.05 ? 3 : 0;
  /* Vyplnit k okraji: the pattern is laid out a cell beyond the face on every side and then cut to the face's outline,
     so it reaches every edge (a random pattern like the pebbles has no edge of its own); Jen celé buňky keeps the cells
     fitted to the face's extent */
  const a0 = Math.max(1, Number(f.size) || 6), ex = f.whole === true ? 0 : a0 * (f.pattern === 'basket' || f.pattern === 'bricks' ? 2 : 1.2);
  const cells = texCellsTurned(f, P.x0 - ex, P.x1 + ex, P.y0 - ex, P.y1 + ex);
  if (cells.length > 6000) throw new Error('Vzor by měl příliš mnoho buněk; zvětšete jejich velikost');
  const inside = q => KK.inPoly2D(q, P.outer) && !P.holes.some(hh => KK.inPoly2D(q, hh));
  const nr = (x, y) => Math.abs(x - y) < 1e-6;
  const tris = [], holes = [];
  const lvD = cut ? [[0, 0], [0, -h]] : [[0, 0], [0, h - rr]];
  if (!cut) for (let k = 1; k <= K; k++) { const t = k / K * Math.PI / 2; lvD.push([rr * (1 - Math.cos(t)), h - rr + rr * Math.sin(t)]); }
  const bbOf = L => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const q of L) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return [x0, y0, x1, y1]; };
  const hb = P.holes.map(bbOf), hc = P.holes.map(H => H.reduce((t, q) => [t[0] + q[0] / H.length, t[1] + q[1] / H.length], [0, 0]));
  const meet = (A, B) => A[0] <= B[2] && B[0] <= A[2] && A[1] <= B[3] && B[1] <= A[3];
  /* a cell crossing the face's outline (or one of its holes) is cut by straight lines just inside it: by the outline's
     edges it crosses, and by a line clear of the hole on the cell's side. The piece stays convex, so it is built like the
     whole cells (0.05 mm short of the edge); slivers are left out. */
  const trim = F => {
    let G = F; const B = bbOf(F), Bx = [B[0] - 0.1, B[1] - 0.1, B[2] + 0.1, B[3] + 0.1];
    const O = P.outer;
    for (let i = 0; i < O.length && G.length >= 3; i++) {
      const a = O[i], b = O[(i + 1) % O.length]; if (!meet(Bx, [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])])) continue;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 1e-9) continue;
      G = halfClip(G, a, [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], 0.05);
    }
    P.holes.forEach((H, k) => {
      if (G.length < 3 || !meet(Bx, hb[k])) return;
      const c0 = hc[k], gc = G.reduce((t, q) => [t[0] + q[0] / G.length, t[1] + q[1] / G.length], [0, 0]);
      let d = [gc[0] - c0[0], gc[1] - c0[1]]; const dl = Math.hypot(d[0], d[1]) || 1; d = [d[0] / dl, d[1] / dl];
      let sup = -Infinity; for (const q of H) sup = Math.max(sup, (q[0] - c0[0]) * d[0] + (q[1] - c0[1]) * d[1]);
      G = halfClip(G, c0, d, sup + Math.max(0.05, g / 2));
    });
    if (G.length < 3) return null;
    const ar = Math.abs(KK.area2D(G)); let per = 0; for (let i = 0; i < G.length; i++) per += Math.hypot(G[(i + 1) % G.length][0] - G[i][0], G[(i + 1) % G.length][1] - G[i][1]);
    /* a cut cell stays as long as it is printable: mean width 0.3 mm at least (only hairline slivers go) */
    return 2 * ar / per >= Math.min(0.3, 0.1 * a0) && G.every(inside) ? G : null;
  };
  for (let Q of cells) {
    if (KK.area2D(Q) < 0) { const d = Q.dot; Q = Q.slice().reverse(); Q.dot = d; }
    const onEnd = (A, B, d) => (f.whole !== true && ((nr(A[1], P.y0) && nr(B[1], P.y0)) || (nr(A[1], P.y1) && nr(B[1], P.y1)) || (nr(A[0], P.x0) && nr(B[0], P.x0)) || (nr(A[0], P.x1) && nr(B[0], P.x1))) ? 0 : d);
    let F = Q.dot ? (KK.area2D(Q.dot) < 0 ? Q.dot.slice().reverse() : Q.dot) : insetConvex(Q, g / 2, onEnd); if (!F) continue;
    const whole = F.every(inside) && !P.holes.some(hh => hh.some(q => KK.inPoly2D(q, F)));
    if (!whole) { if (f.whole === true && f.pattern !== 'pebbles') continue; F = trim(F); if (!F) continue; }
    const R0 = cellRings(F, lvD, 12); if (!R0) continue;
    const ring = R0.rings[0];
    holes.push(ring.map(q => [q[0], q[1]]).reverse());
    const { rings, gc } = R0, NA = ring.length;
    for (let i = 0; i < rings.length - 1; i++) { const A = rings[i], B = rings[i + 1]; for (let j = 0; j < NA; j++) { const k = (j + 1) % NA; tris.push([A[j], A[k], B[k]], [A[j], B[k], B[j]]); } }
    const T = rings[rings.length - 1], ct = [gc[0], gc[1], T[0][2]];
    for (let j = 0; j < NA; j++) tris.push([ct, T[j], T[(j + 1) % NA]]);
  }
  if (!holes.length) throw new Error('Na plochu se nevešlo nic ze vzoru');
  if (preview) { /* the preview: just the cells (with their footprints closed), placed on the face */
    const m0 = [P0.u[0], P0.u[1], P0.u[2], 0, P0.v[0], P0.v[1], P0.v[2], 0, P0.n[0], P0.n[1], P0.n[2], 0, P0.o[0], P0.o[1], P0.o[2], 1];
    for (const H of holes) for (let i = 1; i + 1 < H.length; i++) tris.push([[H[0][0], H[0][1], 0], [H[i][0], H[i][1], 0], [H[i + 1][0], H[i + 1][1], 0]]);
    return KK.transform(tris.map(t => KK.mkPoly(t)).filter(Boolean), m0);
  }
  /* the floor: the face with the cells as holes (earcut) */
  const ccw = L => (KK.area2D(L) < 0 ? L.slice().reverse() : L), cw = L => (KK.area2D(L) > 0 ? L.slice().reverse() : L);
  const flat = [], hi = [], pts = [];
  for (const q of ccw(P0.outer)) { flat.push(q[0], q[1]); pts.push(q); }
  for (const H of P0.holes.map(cw).concat(holes)) { hi.push(pts.length); for (const q of H) { flat.push(q[0], q[1]); pts.push(q); } }
  const ix = earcut(flat, hi.length ? hi : null, 2);
  for (let i = 0; i < ix.length; i += 3) {
    const a = pts[ix[i]], b = pts[ix[i + 1]], c = pts[ix[i + 2]], A = [a[0], a[1], 0], Bq = [b[0], b[1], 0], Cq = [c[0], c[1], 0];
    tris.push((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [A, Bq, Cq] : [A, Cq, Bq]);
  }
  const g0 = KK.planarFace(polys, P0.n, Number(f.w), f.p.map(Number)), drop = new Set(g0), kept = polys.filter((p, i) => !drop.has(i));
  const m = [P0.u[0], P0.u[1], P0.u[2], 0, P0.v[0], P0.v[1], P0.v[2], 0, P0.n[0], P0.n[1], P0.n[2], 0, P0.o[0], P0.o[1], P0.o[2], 1];
  return sealCracks(KK.fixOrientation(KK.weldT(kept.concat(KK.transform(tris.map(t => KK.mkPoly(t)).filter(Boolean), m)))));
}
/* Dokola (f.around): the flat faces running round the body from the picked one: those meeting it, and each other, along
   edges parallel to one axis (on a box: its four sides). The axis is the direction of the picked face's edges to its
   neighbours, the most upright one (or the longest). Narrow faces (the facets of a rounded corner) are left out. Each face
   gets the pattern in the same orientation (up = the axis), and at the corners where the cells of two faces would run
   into each other (sunk cells at an outer corner, raised ones at an inner corner) they keep the depth away. */
function texRingFaces(polys, f) {
  const n0 = KK.vnorm(f.n.map(Number)), g0 = KK.planarFace(polys, n0, Number(f.w), f.p.map(Number));
  if (!g0 || !g0.length) throw new Error('Rovná plocha v tělese nebyla nalezena');
  const E = new Map();
  polys.forEach((p, i) => { for (let k = 0; k < p.v.length; k++) E.set(KK.qk(p.v[k]) + '|' + KK.qk(p.v[(k + 1) % p.v.length]), i); });
  const gid = new Int32Array(polys.length).fill(-1), groups = [];
  const same = (p, q) => KK.vdot(p.n, q.n) > 1 - 1e-6 && Math.abs(p.w - q.w) < 1e-4;
  const groupOf = i => {
    if (gid[i] >= 0) return gid[i];
    const id = groups.length, list = [i]; gid[i] = id; groups.push(list);
    for (let t = 0; t < list.length; t++) {
      const p = polys[list[t]];
      for (let k = 0; k < p.v.length; k++) { const j = E.get(KK.qk(p.v[(k + 1) % p.v.length]) + '|' + KK.qk(p.v[k])); if (j !== undefined && gid[j] < 0 && same(p, polys[j])) { gid[j] = id; list.push(j); } }
    }
    return id;
  };
  /* the edges round a face to other faces: [a, b, neighbour polygon] */
  const rim = id => { const out = []; for (const i of groups[id]) { const p = polys[i]; for (let k = 0; k < p.v.length; k++) { const a = p.v[k], b = p.v[(k + 1) % p.v.length], j = E.get(KK.qk(b) + '|' + KK.qk(a)); if (j !== undefined && groupOf(j) !== id) out.push([a, b, j]); } } return out; };
  const start = groupOf(g0[0]);
  let axis = f._axis ? KK.vnorm(f._axis) : null;
  if (!axis) {
    const cand = [];
    for (const [a, b, j] of rim(start)) {
      if (Math.abs(KK.vdot(polys[j].n, n0)) > 1 - 1e-6) continue;
      const d = KK.vnorm(KK.vsub(b, a)), L = KK.vlen(KK.vsub(b, a)), c = cand.find(x => Math.abs(KK.vdot(x.d, d)) > 0.999);
      if (c) c.L += L; else cand.push({ d, L });
    }
    if (!cand.length) throw new Error('Plocha nemá navazující plochy, kolem kterých by vzor mohl pokračovat');
    cand.sort((x, y) => (Math.abs(y.d[2]) > 0.5) - (Math.abs(x.d[2]) > 0.5) || y.L - x.L);
    axis = cand[0].d;
  }
  const big = axis.reduce((m, x, k) => (Math.abs(x) > Math.abs(axis[m]) ? k : m), 0); if (axis[big] < 0) axis = KK.vmul(axis, -1);
  const seen = new Set([start]), order = [start];
  for (let t = 0; t < order.length; t++) for (const [a, b, j] of rim(order[t])) {
    if (Math.abs(KK.vdot(KK.vnorm(KK.vsub(b, a)), axis)) < 0.999 || Math.abs(KK.vdot(polys[j].n, axis)) > 0.02) continue;
    const id = groupOf(j); if (!seen.has(id)) { seen.add(id); order.push(id); }
  }
  const cut = f.op === 'cut', h = Math.max(0.1, Number(f.height) || 0.8), minW = f.mode === 'motif' ? 2 : Math.max(2, 0.5 * (Number(f.size) || 6));
  const faces = [];
  for (const id of order) {
    const big2 = groups[id].reduce((m, i) => (Math.abs(KK.area2D(polyFlat(polys[i]))) > Math.abs(KK.area2D(polyFlat(polys[m]))) ? i : m), groups[id][0]), p = polys[big2];
    const u = KK.cross(axis, p.n), us = groups[id].flatMap(i => polys[i].v.map(q => KK.vdot(q, u)));
    if (id !== start && Math.max(...us) - Math.min(...us) < minW) continue;
    const c = p.v.reduce((t, q) => KK.vadd(t, KK.vmul(q, 1 / p.v.length)), [0, 0, 0]);
    const em = [];
    for (const [a, b, j] of rim(id)) {
      if (!seen.has(groupOf(j)) || Math.abs(KK.vdot(KK.vnorm(KK.vsub(b, a)), axis)) < 0.999) continue;
      const q = polys[j], cq = q.v.reduce((t, r) => KK.vadd(t, KK.vmul(r, 1 / q.v.length)), [0, 0, 0]), convex = KK.vdot(p.n, cq) - p.w < 0;
      if (cut ? convex : !convex) em.push({ a, b, d: h + 0.3 });
    }
    faces.push({ n: p.n.slice(), w: p.w, p: c, em, start: id === start });
  }
  return { axis, faces };
}
const polyFlat = p => { const n = p.n, up = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0], v = KK.vnorm(KK.vsub(up, KK.vmul(n, KK.vdot(up, n)))), u = KK.cross(v, n); return p.v.map(q => [KK.vdot(q, u), KK.vdot(q, v)]); };
/* the same texture on each face of the ring in turn (a face it does not fit is left out) */
function textureRing(polys, f, sketches, each) {
  const R = texRingFaces(polys, f), errs = [];
  let P = polys, done = 0;
  for (const fc of R.faces) {
    try { P = each(P, { ...f, around: false, n: fc.n, w: fc.w, p: fc.p, _up: R.axis, _edgeMargin: fc.em }); done++; }
    catch (e) { if (fc.start) throw e; errs.push(e.message); }
  }
  if (!done) throw new Error(errs[0] || 'Na plochy se nevešlo nic ze vzoru');
  return { polys: P, faces: done, axis: R.axis };
}
/* the result on the body: a motif is joined to / cut from it; a pattern of cells comes as a band (for sunk cells the body
   first loses a ring as deep as the band reaches, which the band then fills again) */
function textureApply(polys, f, sketches) {
  if (f.kind === 'plane' && f.around) return textureRing(polys, f, sketches, (P, g) => textureApply(P, g, sketches)).polys;
  if (f.kind === 'plane') {
    if (f.mode !== 'motif') return texPlaneCellsFast(polys, f);
    const r = texPlaneMotifFast(polys, f, sketches);
    return r ? sealCracks(r) : sealCracks(KK.boolean(polys, texPlaneTool(polys, f, sketches), f.op === 'cut' ? 'subtract' : 'union'));
  }
  if (!(Number(f.r) > 0) || !f.ax || !f.c) throw new Error('Vyberte válcovou plochu');
  /* a pattern of cells (or a motif) replaces the face between the two heights: the body's faces of that cylinder are cut at both
     heights and dropped in between, the patterned surface goes in their place and a narrow ring at each end (the 0.06 mm
     the joint floor stands above the face) closes the gap. No boolean, so it stays quick and sound however many cells. */
  const B = f.mode === 'motif' ? texMotif(f, sketches) : texBand(f), F = texFrame(f), R = F.R, tol = Math.max(0.05, R * 0.02);
  const loc = q => { const w = KK.vsub(q, F.c), z = KK.vdot(w, F.a), x = KK.vdot(w, F.u), y = KK.vdot(w, F.v); return { z, r: Math.hypot(x, y), t: Math.atan2(y, x) }; };
  const onCyl = p => Math.abs(KK.vdot(p.n, F.a)) < 0.02 && p.v.every(q => Math.abs(loc(q).r - R) < tol);
  const split = (v, z, keepBelow) => { /* convex polygon against the plane at height z */
    const out = [], d = q => loc(q).z - z, ins = q => (keepBelow ? d(q) <= 1e-7 : d(q) >= -1e-7);
    for (let i = 0; i < v.length; i++) {
      const p = v[(i + v.length - 1) % v.length], q = v[i], pi = ins(p), qi = ins(q);
      const X = () => { let A = p, Bq = q; if (KK.qk(A) > KK.qk(Bq)) [A, Bq] = [Bq, A]; const da = d(A), db = d(Bq), t = da / (da - db); return [0, 1, 2].map(k => Math.round((A[k] + (Bq[k] - A[k]) * t) * 1e6) / 1e6 + 0); };
      if (qi) { if (!pi) out.push(X()); out.push(q); } else if (pi) out.push(X());
    }
    return out.length >= 3 ? KK.mkPoly(out) : null;
  };
  const kept = [];
  let hit = false;
  for (const p of polys) {
    if (!onCyl(p)) { kept.push(p); continue; }
    const zs = p.v.map(q => loc(q).z), lo = Math.min(...zs), hi = Math.max(...zs);
    if (hi <= B.z0 + 1e-7 || lo >= B.z1 - 1e-7) { kept.push(p); continue; }
    hit = true;
    if (lo < B.z0 - 1e-7) { const q = split(p.v, B.z0, true); if (q) kept.push(q); }
    if (hi > B.z1 + 1e-7) { const q = split(p.v, B.z1, false); if (q) kept.push(q); }
  }
  if (!hit) throw new Error('Válcová plocha v tělese nebyla nalezena');
  const top = texWrap(B.top, f, true);
  /* the end rings: the cut edge of the face (inner) to the pattern's edge (outer), zipped round by angle */
  const ringAt = (list, z, r, tl) => { const m = new Map(); for (const p of list) for (const q of p.v) { const l = loc(q); if (Math.abs(l.z - z) < 1e-4 && Math.abs(l.r - r) < tl) m.set(KK.qk(q), q); } return [...m.values()].map(q => ({ q, t: loc(q).t })).sort((x, y) => x.t - y.t); };
  const extra = [];
  for (const [z, down] of [[B.z0, true], [B.z1, false]]) {
    const I = ringAt(kept, z, R, tol), O = ringAt(top, z, R + B.fl, 2e-4);
    if (I.length < 3 || O.length < 3) throw new Error('Okraj textury se nepodařilo napojit');
    const nI = I.length, nO = O.length, tI = k => (k < nI ? I[k].t : I[k - nI].t + 2 * Math.PI), tO = k => (k < nO ? O[k].t : O[k - nO].t + 2 * Math.PI);
    let i = 0, j = 0; const tris = [];
    /* start both rings at the same angle */
    while (j < nO && O[j].t < I[0].t) j++;
    const jo = j % nO, Oo = O.slice(jo).concat(O.slice(0, jo)).map((x, k) => ({ q: x.q, t: k < nO - jo ? x.t : x.t + 2 * Math.PI }));
    const tO2 = k => (k < nO ? Oo[k].t : Oo[k - nO].t + 2 * Math.PI);
    i = 0; j = 0;
    while (i < nI || j < nO) {
      if (j >= nO || (i < nI && tI(i + 1) <= tO2(j + 1))) { tris.push([I[i % nI].q, I[(i + 1) % nI].q, Oo[j % nO].q]); i++; }
      else { tris.push([I[i % nI].q, Oo[(j + 1) % nO].q, Oo[j % nO].q]); j++; }
    }
    const want = down ? KK.vmul(F.a, -1) : F.a;
    for (const t of tris) { const pq = KK.mkPoly(t); if (!pq) continue; extra.push(KK.vdot(pq.n, want) >= 0 ? pq : KK.mkPoly([t[0], t[2], t[1]])); }
  }
  const all = kept.concat(top, extra.filter(Boolean));
  /* a light clean for big patterns (welding is all they need; merging faces gains nothing on a curve) */
  return sealCracks(KK.fixOrientation(KK.weldT(all)));
}
/* what the preview shows: the motif or the band */
function textureTool(f, sketches, polys) {
  if (f.kind === 'plane' && f.around) { let out = []; textureRing(polys, f, sketches, (P, g) => { out = out.concat(textureTool(g, sketches, polys)); return P; }); return out; }
  if (f.kind === 'plane') return f.mode === 'motif' ? (texPlaneMotifFast(polys, f, sketches, true) || texPlaneTool(polys, f, sketches, true)) : texPlaneCellsFast(polys, f, true);
  if (!(Number(f.r) > 0) || !f.ax || !f.c) throw new Error('Vyberte válcovou plochu');
  return texWrap(f.mode === 'motif' ? texMotif(f, sketches).top : texBand(f).top, f, true);
}
/* column-major matrix mapping local (x, y, z) to a frame with z along ax starting at o */
function frameMatrix(o, ax) {
  const a = KK.vnorm(ax), u = KK.vnorm(Math.abs(a[0]) < 0.9 ? KK.cross(a, [1, 0, 0]) : KK.cross(a, [0, 1, 0])), v = KK.cross(a, u);
  return [u[0], u[1], u[2], 0, v[0], v[1], v[2], 0, a[0], a[1], a[2], 0, o[0], o[1], o[2], 1];
}
function cylAlong(o, ax, r, len) { return KK.transform(KK.translate(KK.primitive('cylinder', { r, h: len }), [0, 0, len / 2]), frameMatrix(o, ax)); }
function basisFromPlane(n, w) {
  const o = [n[0] * w, n[1] * w, n[2] * w];
  let u, v;
  if (Math.abs(n[2]) > 0.9) { u = KK.vnorm(KK.vsub([1, 0, 0], KK.vmul(n, n[0]))); v = KK.cross(n, u); }
  else { v = KK.vnorm(KK.vsub([0, 0, 1], KK.vmul(n, n[2]))); u = KK.cross(v, n); }
  return { o, u, v, n };
}
/* ---------- split faces ----------
   A body keeps its dividing lines (seams): {n, w, a, b} = the face plane and two points of the line. The mesh itself is not cut,
   the part of a face is cut out when it is used (selection, Upravit plochu, sketch from face). */
function seamXform(seams, m) {
  if (!seams || !seams.length) return seams;
  const P = v => [m[0] * v[0] + m[4] * v[1] + m[8] * v[2] + m[12], m[1] * v[0] + m[5] * v[1] + m[9] * v[2] + m[13], m[2] * v[0] + m[6] * v[1] + m[10] * v[2] + m[14]];
  const c0 = [m[0], m[1], m[2]], c1 = [m[4], m[5], m[6]], c2 = [m[8], m[9], m[10]], det = KK.vdot(c0, KK.cross(c1, c2));
  const ca = KK.cross(c1, c2), cb = KK.cross(c2, c0), cc = KK.cross(c0, c1); /* normals transform with the inverse transpose */
  return seams.map(q => {
    let n = [0, 1, 2].map(k => q.n[0] * ca[k] + q.n[1] * cb[k] + q.n[2] * cc[k]);
    n = KK.vnorm(det < 0 ? KK.vmul(n, -1) : n);
    const A = P(q.a), B = P(q.b);
    return { ...q, n, w: KK.vdot(n, A), a: A, b: B, ...(q.pts ? { pts: q.pts.map(P) } : {}) };
  });
}
const xfBody = (x, m) => ({ ...x, polys: KK.transform(x.polys, m), seams: seamXform(x.seams, m) });
const mvBody = (x, t) => ({ ...x, polys: KK.translate(x.polys, t), seams: seamXform(x.seams, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, t[0], t[1], t[2], 1]) });
function seamPatch(polys, q) { return KK.planarFace(polys, q.n, q.w, q.a) || KK.planarFace(polys, q.n, q.w, q.b); }
function seamPlane(q) { const m = KK.vnorm(KK.cross(q.n, KK.vsub(q.b, q.a))); return { m, d: KK.vdot(m, q.a) }; }
/* half-planes cutting out the part of a planar face (polygon indices `group`) that contains point p */
function faceClip(polys, seams, n, w, group, p) {
  const out = [], gs = new Set(group);
  for (const q of seams || []) {
    if (KK.vdot(q.n, n) < 0.9999 || Math.abs(q.w - w) > 2e-3) continue;
    const g = seamPatch(polys, q); if (!g || !g.some(i => gs.has(i))) continue;
    if (q.pts) { const R = curveRegion(q); out.push(inPoly3(R, q.n, p) ? { poly: R, n: q.n } : { poly: R, n: q.n, out: true }); continue; }
    const h = seamPlane(q), sd = KK.vdot(h.m, p) - h.d;
    out.push(sd >= 0 ? h : { m: KK.vmul(h.m, -1), d: -h.d });
  }
  return out;
}
function clipConvex(v, h) {
  const out = [], E = 1e-9;
  for (let i = 0; i < v.length; i++) {
    const a = v[i], b = v[(i + 1) % v.length], da = KK.vdot(h.m, a) - h.d, db = KK.vdot(h.m, b) - h.d;
    if (da >= -E) out.push(a);
    if ((da > E && db < -E) || (da < -E && db > E)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  }
  return out;
}
/* the face polygons clipped to the half-planes (convex pieces in the face plane) */
function clipRegion(polys, group, clip) {
  const out = [], tris = new Map();
  const trisOf = h => { let t = tris.get(h); if (!t) tris.set(h, t = earTris(h.poly, h.n)); return t; };
  for (const i of group) {
    let pieces = [polys[i].v];
    for (const h of clip) {
      if (h.poly) { /* inside or outside a polygon on the face: through its triangles (convex) */
        const T = trisOf(h), next = [];
        if (!h.out) { for (const v of pieces) for (const t of T) { let w = v; for (const e of t) { w = clipConvex(w, e); if (w.length < 3) break; } if (w.length >= 3) next.push(w); } }
        else { let cur = pieces; for (const t of T) { const nx = []; for (const v of cur) for (let k = 0; k < 3; k++) { let w = clipConvex(v, { m: KK.vmul(t[k].m, -1), d: -t[k].d }); for (let j = 0; j < k && w.length >= 3; j++) w = clipConvex(w, t[j]); if (w.length >= 3) nx.push(w); } cur = nx; } next.push(...cur); }
        pieces = next;
      } else pieces = pieces.map(v => clipConvex(v, h)).filter(v => v.length >= 3);
      if (!pieces.length) break;
    }
    for (const v of pieces) { const q = { v, n: polys[i].n, w: polys[i].w }; if (KK.surfaceArea([q]) > 1e-8) out.push(q); }
  }
  return out;
}
/* a curved dividing line (Rozdělit plochu křivkou / odsazením hrany): a closed loop as it is, an open one made into the
   region on its left – its ends run on far along their directions and come back round on the left of the chord */
function curveRegion(q) {
  if (q._reg) return q._reg;
  const B = basisFromPlane(q.n, q.w), to2 = p => { const d = KK.vsub(p, B.o); return [KK.vdot(d, B.u), KK.vdot(d, B.v)]; };
  const to3 = p => KK.vadd(B.o, KK.vadd(KK.vmul(B.u, p[0]), KK.vmul(B.v, p[1])));
  let P = q.pts.map(to2);
  if (!q.closed) {
    const F = 1e4, n = P.length, dir = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(d[0], d[1]) || 1; return [d[0] / l, d[1] / l]; };
    const ds = dir(P[1], P[0]), de = dir(P[n - 2], P[n - 1]), c = dir(P[0], P[n - 1]), L = [-c[1], c[0]];
    const s0 = [P[0][0] + ds[0] * F, P[0][1] + ds[1] * F], e0 = [P[n - 1][0] + de[0] * F, P[n - 1][1] + de[1] * F];
    P = [s0, ...P, e0, [e0[0] + L[0] * 3 * F, e0[1] + L[1] * 3 * F], [s0[0] + L[0] * 3 * F, s0[1] + L[1] * 3 * F]];
  }
  Object.defineProperty(q, '_reg', { value: P.map(to3), enumerable: false });
  return q._reg;
}
/* is p (on the plane) inside the polygon R (3D points on the plane of normal n) */
function inPoly3(R, n, p) {
  const B = basisFromPlane(n, KK.vdot(n, R[0])), to2 = x => { const d = KK.vsub(x, B.o); return [KK.vdot(d, B.u), KK.vdot(d, B.v)]; };
  return KK.inPoly2D(to2(p), R.map(to2));
}
/* triangles of a simple polygon (ear clipping), each as its three inward half-planes {m, d} */
function earTris(R, n) {
  const B = basisFromPlane(n, KK.vdot(n, R[0])), P = R.map(x => { const d = KK.vsub(x, B.o); return [KK.vdot(d, B.u), KK.vdot(d, B.v)]; });
  let idx = P.map((_, i) => i); if (KK.area2D(P) < 0) idx.reverse();
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), out = [];
  const inTri = (p, a, b, c) => cr(a, b, p) > 1e-12 && cr(b, c, p) > 1e-12 && cr(c, a, p) > 1e-12;
  let guard = 0;
  while (idx.length > 3 && guard++ < 100000) {
    let found = false;
    for (let k = 0; k < idx.length; k++) {
      const i0 = idx[(k + idx.length - 1) % idx.length], i1 = idx[k], i2 = idx[(k + 1) % idx.length], a = P[i0], b = P[i1], c = P[i2];
      if (cr(a, b, c) <= 1e-12) continue;
      if (idx.some(j => j !== i0 && j !== i1 && j !== i2 && inTri(P[j], a, b, c))) continue;
      out.push([i0, i1, i2]); idx.splice(k, 1); found = true; break;
    }
    if (!found) { idx.splice(0, 1); } /* degenerate: drop a point rather than loop */
  }
  if (idx.length === 3 && cr(P[idx[0]], P[idx[1]], P[idx[2]]) > 1e-12) out.push(idx.slice());
  return out.map(t => t.map((i, k) => { const a = R[i], b = R[t[(k + 1) % 3]], c = R[t[(k + 2) % 3]]; let m = KK.vnorm(KK.cross(n, KK.vsub(b, a))); if (KK.vdot(m, c) < KK.vdot(m, a)) m = KK.vmul(m, -1); return { m, d: KK.vdot(m, a) }; }));
}
/* polyline segments (flat xyz array) where the seams cross their faces, for drawing */
function seamSegments(polys, seams) {
  const arr = [];
  for (const q of seams || []) {
    const g = seamPatch(polys, q); if (!g) continue;
    if (q.pts) { /* the curve's pieces that lie on the face */
      const on = x => g.some(i => KK.pointInConvex(x, polys[i], 1e-6)), n = q.pts.length;
      for (let k = 0; k < (q.closed ? n : n - 1); k++) { const A = q.pts[k], B = q.pts[(k + 1) % n]; if (on(KK.vmul(KK.vadd(A, B), 0.5))) arr.push(...A, ...B); }
      continue;
    }
    const h = seamPlane(q), dir = KK.vnorm(KK.vsub(q.b, q.a));
    for (const i of g) {
      const v = polys[i].v; let t0 = Infinity, t1 = -Infinity;
      for (let k = 0; k < v.length; k++) {
        const a = v[k], b = v[(k + 1) % v.length], da = KK.vdot(h.m, a) - h.d, db = KK.vdot(h.m, b) - h.d;
        if ((da >= 0) === (db >= 0) && Math.abs(da) > 1e-9 && Math.abs(db) > 1e-9) continue;
        const t = Math.abs(da - db) < 1e-12 ? 0 : da / (da - db), x = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const s = KK.vdot(KK.vsub(x, q.a), dir); t0 = Math.min(t0, s); t1 = Math.max(t1, s);
      }
      if (t1 - t0 > 1e-6) { const A = KK.vadd(q.a, KK.vmul(dir, t0)), B = KK.vadd(q.a, KK.vmul(dir, t1)); arr.push(...A, ...B); }
    }
  }
  return arr;
}
/* outline loops (2D, in basis B) of a planar face or of its part cut out by half-planes */
function faceLoops2D(polys, f, B) {
  const g = KK.planarFace(polys, f.n, f.w, f.p);
  if (!g) throw new Error('Plocha nebyla nalezena');
  const cp = f.clip && f.clip.length ? clipRegion(polys, g, f.clip) : null;
  if (cp && !cp.length) throw new Error('Část plochy nebyla nalezena');
  return (cp ? KK.faceLoops(cp, cp.map((_, i) => i)) : KK.faceLoops(polys, g)).map(l => l.map(q => { const dq = KK.vsub(q, B.o); return [KK.vdot(dq, B.u), KK.vdot(dq, B.v)]; }));
}
/* bend a planar face: the face is revolved about a line in its plane (one of its edges, moved outwards by the bend radius)
   into the space in front of it, so the body continues around a bend and ends in a tilted face that can be extruded further */
function bendFaceTool(polys, f) {
  const ang = Number(f.angle) || 0;
  if (!(Math.abs(ang) >= 0.5 && Math.abs(ang) <= 180)) throw new Error('Úhel ohybu musí být 0,5° až 180°');
  const B = basisFromPlane(f.n, f.w), loops = faceLoops2D(polys, f, B);
  if (!loops.length) throw new Error('Obrys plochy se nepodařilo určit');
  const to2 = q => { const dq = KK.vsub(q, B.o); return [KK.vdot(dq, B.u), KK.vdot(dq, B.v)]; };
  const A = to2(f.axis.a), Bp = to2(f.axis.b);
  let d = [Bp[0] - A[0], Bp[1] - A[1]]; const dl = Math.hypot(d[0], d[1]);
  if (dl < 1e-6) throw new Error('Osa ohybu není určená');
  d = [d[0] / dl, d[1] / dl];
  /* the face must lie on the left of the axis (+per side) so that a positive angle sweeps in front of the face */
  const all = loops.flat(); let side = 0;
  for (const q of all) side += (q[0] - A[0]) * -d[1] + (q[1] - A[1]) * d[0];
  if (side < 0) d = [-d[0], -d[1]];
  const per = [-d[1], d[0]];
  /* points a hair across the axis (rounded coordinates) push the axis out by that much; more means the axis cuts the face */
  let minD = Infinity; for (const q of all) minD = Math.min(minD, (q[0] - A[0]) * per[0] + (q[1] - A[1]) * per[1]);
  if (minD < -1e-3) throw new Error('Osa ohybu musí ležet na okraji plochy, ne uvnitř');
  const r = Math.max(0, Number(f.radius) || 0) + Math.max(0, -minD) + 1e-6, P0 = [A[0] - per[0] * r, A[1] - per[1] * r];
  /* the sweep starts slightly (EPS) inside the body, so the union never meets the face coplanar and the swept side walls
     never run tangent to the body's walls (that left a pinched, non-manifold rim on cylinders); the end face stays at the angle */
  const EPS = 0.5, sg = ang < 0 ? -1 : 1;
  const tool = KK.revolveProfiles(loops.map(l => ({ t: 'poly', pts: l })), B, { p: P0, d }, (ang + sg * EPS) * Math.PI / 180);
  if (!tool.length) throw new Error('Ohyb se nepodařilo vytvořit');
  const o3 = KK.vadd(B.o, KK.vadd(KK.vmul(B.u, P0[0]), KK.vmul(B.v, P0[1]))), k = KK.vnorm(KK.vadd(KK.vmul(B.u, d[0]), KK.vmul(B.v, d[1])));
  /* rotation by -EPS about the bend axis (Rodrigues), column-major; the sweep turns from the face towards +n about k x per */
  const per3 = KK.vadd(KK.vmul(B.u, -d[1]), KK.vmul(B.v, d[0])), sgnAx = KK.vdot(KK.cross(per3, B.n), k) >= 0 ? 1 : -1;
  const th = -sg * sgnAx * EPS * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), t = 1 - c, [x, y, z] = k;
  const Rm = [t * x * x + c, t * x * y + s * z, t * x * z - s * y, t * x * y - s * z, t * y * y + c, t * y * z + s * x, t * x * z + s * y, t * y * z - s * x, t * z * z + c];
  const ro = [o3[0] - (Rm[0] * o3[0] + Rm[3] * o3[1] + Rm[6] * o3[2]), o3[1] - (Rm[1] * o3[0] + Rm[4] * o3[1] + Rm[7] * o3[2]), o3[2] - (Rm[2] * o3[0] + Rm[5] * o3[1] + Rm[8] * o3[2])];
  return KK.transform(tool, [Rm[0], Rm[1], Rm[2], 0, Rm[3], Rm[4], Rm[5], 0, Rm[6], Rm[7], Rm[8], 0, ro[0], ro[1], ro[2], 1]);
}
/* Žebra (Plochy › Žebra): ribs or grooves on a selected face. A rib is a loft of its cross-section (square, rounded or
   wedge, width × height, sunk 0.4 mm into the body so it joins) along the face: on a cylinder along the axis (with an
   optional twist into a spiral) or round it as rings; on a flat face as parallel bars at a chosen angle, cut to the
   face's outline. Grooves are the same shapes going into the body. */
function loftSolid(S, closed) {
  const polys = [], m = S[0].length, ns = S.length, add = v => { const q = KK.mkPoly(v); if (q) polys.push(q); };
  for (let k = 0; k < (closed ? ns : ns - 1); k++) { const A = S[k], B = S[(k + 1) % ns]; for (let j = 0; j < m; j++) { const j2 = (j + 1) % m; add([A[j], A[j2], B[j2]]); add([A[j], B[j2], B[j]]); } }
  if (!closed) { add(S[0].slice().reverse()); add(S[ns - 1].slice()); }
  return KK.fixOrientation(polys);
}
function ribProfile(kind, w, h, e) {
  if (kind === 'tri') return [[-w / 2, -e], [w / 2, -e], [0, h]];
  if (kind === 'round') { const P = [[-w / 2, -e], [w / 2, -e]]; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; P.push([w / 2 * Math.cos(t), h * Math.sin(t)]); } return P.filter((q, i, a) => i === 0 || Math.hypot(q[0] - a[i - 1][0], q[1] - a[i - 1][1]) > 1e-6); }
  return [[-w / 2, -e], [w / 2, -e], [w / 2, h], [-w / 2, h]];
}
function ribsTool(polys, f) {
  const n = Math.max(1, Math.min(360, Math.round(Number(f.count) || 1))), w = Number(f.width), h = Number(f.height), e = 0.4;
  if (!(w > 0.05) || !(h > 0.05)) throw new Error('Šířka i výška žeber musí být větší než 0');
  const cut = f.op === 'cut', prof = ribProfile(f.profile, w, h, e), out = [];
  if (f.kind === 'cyl') {
    const ax = KK.vnorm(f.ax.map(Number)), c = f.c.map(Number), r = Number(f.r), len = Number(f.len);
    const t0 = Math.max(0, Math.min(100, Number(f.from) || 0)) / 100, t1 = Math.max(0, Math.min(100, f.to === undefined ? 100 : Number(f.to))) / 100;
    if (!(t1 > t0)) throw new Error('Rozsah Od–Do je prázdný');
    const z0 = len * t0, z1 = len * t1, tt = Math.abs(ax[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], e1 = KK.vnorm(KK.cross(ax, tt)), e2 = KK.cross(ax, e1);
    const D = (f.internal ? -1 : 1) * (cut ? -1 : 1);
    if (cut && h >= r * 0.95 && !f.internal) throw new Error('Drážky jsou hlubší než poloměr válce');
    const P = (z, ph, t, d) => { const U = KK.vadd(KK.vmul(e1, Math.cos(ph)), KK.vmul(e2, Math.sin(ph))), V = KK.vadd(KK.vmul(e1, -Math.sin(ph)), KK.vmul(e2, Math.cos(ph))); return KK.vadd(KK.vadd(c, KK.vmul(ax, z)), KK.vadd(KK.vmul(U, r + D * d), KK.vmul(V, t))); };
    /* Mřížka: both kinds at once, rings and ribs along the axis (the second count is the rings') */
    const n2 = Math.max(1, Math.min(360, Math.round(Number(f.count2) || n)));
    const set = (dir, n) => { const out = [];
    if (dir === 'ring') {
      const M = 96;
      for (let i = 0; i < n; i++) {
        const zi = z0 + (i + 0.5) * (z1 - z0) / n, S = [];
        for (let k = 0; k < M; k++) { const ph = k / M * 2 * Math.PI; S.push(prof.map(([t, d]) => P(zi + t, ph, 0, d))); }
        out.push(...loftSolid(S, true));
      }
      if (n > 1 && (z1 - z0) / n < w + 0.05) throw new Error('Prstence se do délky nevejdou, zmenšete počet nebo šířku');
    } else {
      const tw = (Number(f.twist) || 0) * Math.PI / 180, dph = Math.max(2 * Math.PI / 180, Math.min(8 * Math.PI / 180, Math.sqrt(8 * 0.03 / (r + h)))), ns = Math.abs(tw) > 1e-6 ? Math.max(2, Math.ceil(Math.abs(tw) / dph) + 1) : 2;
      if (n > 1 && 2 * Math.PI * r / n < w + 0.05) throw new Error('Žebra se po obvodu nevejdou, zmenšete počet nebo šířku');
      for (let i = 0; i < n; i++) {
        const S = [];
        for (let k = 0; k < ns; k++) { const q = k / (ns - 1), z = z0 + (z1 - z0) * q, ph = 2 * Math.PI * i / n + tw * q; S.push(prof.map(([t, d]) => P(z, ph, t, d))); }
        out.push(...loftSolid(S, false));
      }
    }
    return out; };
    if (!f.grid) return set(f.dir, n);
    return KK.boolean(set('axial', n), set('ring', n2), 'union');
  }
  /* a flat face: parallel bars across it at the angle, cut to its outline */
  const B = basisFromPlane(f.n.map(Number), Number(f.w)), loops = faceLoops2D(polys, { n: f.n, w: f.w, p: f.p, clip: f.clip }, B);
  if (!loops.length) throw new Error('Obrys plochy se nepodařilo určit');
  const all = loops.flat(), D = cut ? -1 : 1, P3 = (x, y, d) => KK.vadd(B.o, KK.vadd(KK.vadd(KK.vmul(B.u, x), KK.vmul(B.v, y)), KK.vmul(B.n, D * d)));
  /* one set of parallel bars at an angle; Mřížka adds a second set at its own angle and count, and the two are joined */
  const barsAt = (deg, n) => {
    const al = deg * Math.PI / 180, dv = [Math.cos(al), Math.sin(al)], pv = [-dv[1], dv[0]];
    const dd = all.map(q => q[0] * dv[0] + q[1] * dv[1]), pp = all.map(q => q[0] * pv[0] + q[1] * pv[1]);
    const d0 = Math.min(...dd) - 1, d1 = Math.max(...dd) + 1, p0 = Math.min(...pp), p1 = Math.max(...pp);
    if (n > 1 && (p1 - p0) / n < w + 0.05) throw new Error('Žebra se na plochu nevejdou, zmenšete počet nebo šířku');
    const out = [];
    for (let i = 0; i < n; i++) {
      const o = p0 + (i + 0.5) * (p1 - p0) / n, S = [d0, d1].map(a => prof.map(([t, d]) => P3(dv[0] * a + pv[0] * (o + t), dv[1] * a + pv[1] * (o + t), d)));
      out.push(...loftSolid(S, false));
    }
    return out;
  };
  let bars = barsAt(Number(f.angle) || 0, n);
  if (f.grid) {
    const a2 = f.angle2 === undefined ? (Number(f.angle) || 0) + 90 : Number(f.angle2), n2 = Math.max(1, Math.min(360, Math.round(Number(f.count2) || n)));
    bars = KK.boolean(bars, barsAt(a2, n2), 'union');
  }
  const lim = KK.fixOrientation(KK.extrudeProfiles(loops.map(l => ({ pts: l, closed: true })), B, -h - e - 1, h + e + 1));
  return KK.boolean(bars, lim, 'intersect');
}
/* cutting tool of Rozříznout: the whole half-space, or (a smaller cutting face) a square prism standing on the face,
   which cuts out only the part of the body in front of that square */
function cutTool(f, n, w, bb) {
  if (!f.rect) return halfSpace(n, w, bb);
  const r = f.rect, S = Number(r.size) / 2, D = Math.hypot(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) * 2 + 10;
  if (!(S > 0)) throw new Error('Velikost řezné plochy musí být větší než 0');
  const B = { o: r.c.map(Number), u: KK.vnorm(r.u.map(Number)), v: KK.vnorm(r.v.map(Number)), n };
  return KK.extrudeProfiles([{ t: 'poly', pts: [[-S, -S], [S, -S], [S, S], [-S, S]] }], B, 0, D);
}
/* half-space solid on the +n side of the plane n·x = w, large enough to contain the given bounding box */
function halfSpace(n, w, bb) {
  const c = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2), D = Math.hypot(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) * 2 + 10;
  const B = basisFromPlane(n, w), off = KK.vdot(KK.vsub(c, B.o), B.u), offv = KK.vdot(KK.vsub(c, B.o), B.v);
  return KK.extrudeProfiles([{ t: 'poly', pts: [[off - D, offv - D], [off + D, offv - D], [off + D, offv + D], [off - D, offv + D]] }], B, 0, D);
}
/* direct face edit: new diameter for a cylindrical face, or push / pull a planar face */
function offsetFaceTool(polys, f) {
  if (f.kind === 'cyl') {
    const r = Number(f.r), nr = Number(f.newR), len = Number(f.len);
    if (!(nr > 0.05)) throw new Error('Průměr musí být větší než 0,1 mm');
    if (Math.abs(nr - r) < 1e-4) throw new Error('Průměr se nezměnil');
    const outer = r / Math.cos(Math.PI / 40) + 0.02;
    if (f.internal) {
      if (nr > r) return [{ op: 'subtract', tool: cylAlong(f.c, f.ax, nr, len) }];
      return [{ op: 'union', tool: cylAlong(f.c, f.ax, outer, len) }, { op: 'subtract', tool: cylAlong(f.c, f.ax, nr, len) }];
    }
    if (nr > r) { const inner = r * Math.cos(Math.PI / 40) - 0.05; return [{ op: 'union', tool: inner > 0.1 ? KK.boolean(cylAlong(f.c, f.ax, nr, len), cylAlong(KK.vsub(f.c, KK.vmul(KK.vnorm(f.ax), 0.1)), f.ax, inner, len + 0.2), 'subtract') : cylAlong(f.c, f.ax, nr, len) }]; }
    const tube = KK.boolean(cylAlong(f.c, f.ax, outer + 0.05, len), cylAlong(f.c, f.ax, nr, len), 'subtract');
    return [{ op: 'subtract', tool: tube }];
  }
  const d = Number(f.d);
  if (!(Math.abs(d) > 1e-4)) throw new Error('Zadejte odsazení různé od nuly');
  const g = KK.planarFace(polys, f.n, f.w, f.p);
  if (!g) throw new Error('Plocha nebyla nalezena');
  const B = basisFromPlane(f.n, f.w);
  const cp = f.clip && f.clip.length ? clipRegion(polys, g, f.clip) : null;
  if (cp && !cp.length) throw new Error('Část plochy nebyla nalezena');
  const loops = (cp ? KK.faceLoops(cp, cp.map((_, i) => i)) : KK.faceLoops(polys, g)).map(l => ({ t: 'poly', pts: l.map(q => { const dq = KK.vsub(q, B.o); return [KK.vdot(dq, B.u), KK.vdot(dq, B.v)]; }) }));
  if (!loops.length) throw new Error('Obrys plochy se nepodařilo určit');
  const tool = d > 0 ? KK.extrudeProfiles(loops, B, -0.01, d) : KK.extrudeProfiles(loops, B, d, 0.01);
  return [{ op: d > 0 ? 'union' : 'subtract', tool }];
}
/* ---------- shell (skořepina): hollow a body with a given wall thickness, optionally opening chosen planar faces ----------
   Every vertex moves to the point lying t inside all faces around it (least squares over their planes); faces chosen
   as open move t outward instead, so the inner solid pokes through them and the subtraction opens them. */
function shellBody(polys, f) {
  const t = Number(f.t);
  if (!(t >= 0.1)) throw new Error('Tloušťka stěny musí být alespoň 0,1 mm');
  const open = new Set();
  for (const fd of f.faces || []) { const g = KK.planarFace(polys, fd.n, fd.w, fd.p); if (!g || !g.length) throw new Error('Otevřená plocha nebyla nalezena'); g.forEach(i => open.add(i)); }
  const vm = new Map();
  polys.forEach((p, i) => {
    const d = KK.vdot(p.n, p.v[0]) + (open.has(i) ? t : -t);
    for (const v of p.v) {
      const k = KK.qk(v); let e = vm.get(k); if (!e) vm.set(k, e = { v, pl: [] });
      const q = e.pl.find(x => KK.vdot(x.n, p.n) > 1 - 1e-7);
      if (!q) e.pl.push({ n: p.n, d }); else if (open.has(i)) q.d = d; /* an open face wins over a coplanar closed piece */
    }
  });
  const eps = 1e-6;
  for (const e of vm.values()) {
    const A = [[eps, 0, 0], [0, eps, 0], [0, 0, eps]], b = [eps * e.v[0], eps * e.v[1], eps * e.v[2]];
    for (const { n, d } of e.pl) for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) A[r][c] += n[r] * n[c]; b[r] += n[r] * d; }
    const det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D = det(A); if (Math.abs(D) < 1e-18) { e.x = e.v; continue; }
    e.x = [0, 1, 2].map(c => det(A.map((row, r) => row.map((x, j) => (j === c ? b[r] : x)))) / D);
    /* a vertex must not run far away (nearly parallel faces around a sharp edge) */
    const L = Math.hypot(e.x[0] - e.v[0], e.x[1] - e.v[1], e.x[2] - e.v[2]); if (L > t * 6) { const s = t * 6 / L; e.x = e.v.map((v, k) => v + (e.x[k] - v) * s); }
  }
  const inner = polys.map(p => KK.mkPoly(p.v.map(v => vm.get(KK.qk(v)).x))).filter(Boolean);
  const V0 = KK.signedVolume(polys), Vi = KK.signedVolume(inner);
  if (!(Vi > V0 * 1e-4) || Vi >= V0) throw new Error('Stěna je na toto těleso příliš silná');
  const out = KK.boolean(polys, inner, 'subtract'), V1 = KK.signedVolume(out);
  if (!out.length || !(V1 > 0) || V1 >= V0 - 1e-6) throw new Error('Skořepinu se nepodařilo vytvořit');
  return out;
}
/* ---------- move several faces (flat and rounded) by the same small distance along their normals, keeping the shape's
   layout: every vertex moves to the point that lies on the moved planes of its selected faces and on the planes of its other
   faces (least squares, as the shell does). Rounded faces (whole or partial cylinders) move facet by facet, so a rounded
   corner keeps its centre and its radius grows or shrinks with the distance. For clearances: the distance must stay smaller
   than the features next to the faces. f: { body, faces: [{ kind: 'plane', n, w, p } | { kind: 'cyl', c, ax, r, len }], d } */
function movedFacesPolys(polys, faces) {
  const sel = new Set();
  for (const fd of faces || []) {
    if (fd.kind === 'cyl') {
      const ax = KK.vnorm(fd.ax), c = fd.c, r = Number(fd.r), len = Number(fd.len), tol = Math.max(0.01, 0.03 * r);
      let hit = 0;
      polys.forEach((q, i) => {
        if (Math.abs(KK.vdot(q.n, ax)) > 0.02) return;
        if (!q.v.every(v => { const d = KK.vsub(v, c), t = KK.vdot(d, ax), pr = KK.vsub(d, KK.vmul(ax, t)); return t > -1e-3 && t < len + 1e-3 && Math.abs(Math.hypot(pr[0], pr[1], pr[2]) - r) < tol; })) return;
        sel.add(i); hit++;
      });
      if (!hit) throw new Error('Zaoblená plocha nebyla nalezena');
    } else {
      const g = KK.planarFace(polys, fd.n, fd.w, fd.p);
      if (!g || !g.length) throw new Error('Plocha nebyla nalezena');
      g.forEach(i => sel.add(i));
    }
  }
  /* faces running on smoothly (a flat side into a rounded corner, a corner into the next side) move with them: a face cannot
     move away from a neighbour it meets at a tangent without tearing, so the tangent chain goes along */
  const byV = new Map();
  polys.forEach((q, i) => { for (const v of q.v) { const k = KK.qk(v); let l = byV.get(k); if (!l) byV.set(k, l = []); l.push(i); } });
  const lim = Math.cos(25 * Math.PI / 180), st = [...sel];
  while (st.length) {
    const i = st.pop(), q = polys[i];
    for (const v of q.v) for (const j of byV.get(KK.qk(v))) if (!sel.has(j) && KK.vdot(polys[j].n, q.n) > lim) { sel.add(j); st.push(j); }
  }
  return sel;
}
function moveFaces(polys, f) {
  const d = Number(f.d);
  if (!(Math.abs(d) > 1e-4)) throw new Error('Zadejte posunutí různé od nuly');
  const sel = movedFacesPolys(polys, f.faces);
  const vm = new Map();
  polys.forEach((p, i) => {
    const w = KK.vdot(p.n, p.v[0]) + (sel.has(i) ? d : 0);
    for (const v of p.v) {
      const k = KK.qk(v); let e = vm.get(k); if (!e) vm.set(k, e = { v, pl: [], moved: false });
      if (sel.has(i)) e.moved = true;
      const q = e.pl.find(x => KK.vdot(x.n, p.n) > 1 - 1e-7);
      if (!q) e.pl.push({ n: p.n, d: w, s: sel.has(i) }); else if (sel.has(i) && !q.s) { q.d = w; q.s = true; }
    }
  });
  const eps = 1e-6, det = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  let far = 0;
  for (const e of vm.values()) {
    if (!e.moved) { e.x = e.v; continue; }
    const A = [[eps, 0, 0], [0, eps, 0], [0, 0, eps]], b = [eps * e.v[0], eps * e.v[1], eps * e.v[2]];
    for (const { n, d: w } of e.pl) for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) A[r][c] += n[r] * n[c]; b[r] += n[r] * w; }
    const D = det(A); if (Math.abs(D) < 1e-18) { e.x = e.v; continue; }
    e.x = [0, 1, 2].map(c => det(A.map((row, r) => row.map((x, j) => (j === c ? b[r] : x)))) / D);
    far = Math.max(far, Math.hypot(e.x[0] - e.v[0], e.x[1] - e.v[1], e.x[2] - e.v[2]));
  }
  if (far > Math.abs(d) * 6 + 1e-3) throw new Error('Posunutí je pro tvar kolem ploch příliš velké');
  const out = polys.map(p => KK.mkPoly(p.v.map(v => vm.get(KK.qk(v)).x))).filter(Boolean);
  if (!(KK.signedVolume(out) > 0)) throw new Error('Posunutí je pro tvar kolem ploch příliš velké');
  return out;
}
/* a cylindrical face to another diameter by moving its own vertices out from the axis: slots, holes and notches cut through the
   face keep their shape (their side faces are radial or across the axis and stay flat). null when it cannot be done that way
   (a neighbour face would bend or turn over); the caller falls back to adding / taking away a whole ring */
/* a flat region given by its 3D loops (outer counter-clockwise about n, holes clockwise), cut into triangles (earcut);
   null when the loops cross (the triangles do not add up to the region's area) */
function planarLoopsTris(loops, n) {
  const ref = Math.abs(n[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0], u = KK.vnorm(KK.cross(n, ref)), v = KK.cross(n, u);
  const L2 = loops.map(L => L.map(p => [KK.vdot(p, u), KK.vdot(p, v)])), A = L2.map(KK.area2D);
  const outers = [], holes = [];
  L2.forEach((L, i) => (A[i] > 0 ? outers : holes).push(i));
  const inside = (pt, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const own = new Map(outers.map(o => [o, []]));
  for (const h of holes) { let best = -1, ba = Infinity; for (const o of outers) if (inside(L2[h][0], L2[o]) && A[o] < ba) { ba = A[o]; best = o; } if (best < 0) return null; own.get(best).push(h); }
  const out = []; let want = 0, got = 0;
  for (const [o, hs] of own) {
    const flat = [], hi = [], pts = [];
    for (const k of [o, ...hs]) { if (k !== o) hi.push(pts.length); loops[k].forEach((p, m) => { flat.push(L2[k][m][0], L2[k][m][1]); pts.push(p); }); want += A[k]; }
    const ix = earcut(flat, hi.length ? hi : null, 2);
    for (let t = 0; t < ix.length; t += 3) {
      const P = [pts[ix[t]], pts[ix[t + 1]], pts[ix[t + 2]]];
      const q = KK.mkPoly(KK.vdot(KK.cross(KK.vsub(P[1], P[0]), KK.vsub(P[2], P[0])), n) > 0 ? P : [P[0], P[2], P[1]]);
      if (q) { out.push(q); got += KK.surfaceArea([q]); }
    }
  }
  return Math.abs(got - want) <= 1e-3 * Math.max(1, want) ? out : null;
}
/* a cylindrical face to another diameter by moving its own vertices out from the axis: slots, holes and notches cut through the
   face keep their shape (their side faces are radial or across the axis and stay flat); a flat neighbour whose triangles would
   fold (a base the wall stands on) is triangulated anew from its moved outline. null when it cannot be done that way (a rounded
   neighbour, outlines crossing); the caller then adds / takes away a whole ring */
function cylRadialMove(polys, f) {
  const no = w => { cylRadialMove.why = w; return null; };
  const ax = KK.vnorm(f.ax.map(Number)), c = f.c.map(Number), r = Number(f.r), nr = Number(f.newR), len = Number(f.len), s = nr / r;
  const tol = Math.max(0.01, 0.03 * r), loc = v => { const d = KK.vsub(v, c), t = KK.vdot(d, ax); return { t, pr: KK.vsub(d, KK.vmul(ax, t)) }; };
  const F = new Set();
  polys.forEach((q, i) => {
    if (Math.abs(KK.vdot(q.n, ax)) > 0.02) return;
    let mid = [0, 0, 0]; for (const v of q.v) mid = KK.vadd(mid, v); mid = KK.vmul(mid, 1 / q.v.length);
    const pm = loc(mid).pr; if ((KK.vdot(q.n, pm) > 0) === !!f.internal) return; /* facing the other way: not this face */
    if (q.v.every(v => { const { t, pr } = loc(v); return t > -1e-3 && t < len + 1e-3 && Math.abs(KK.vlen(pr) - r) < tol; })) F.add(i);
  });
  if (!F.size) return no(1);
  /* the face's border: edges used once within it; vertices of other faces lying on it (T-joints) move along */
  const ek = (a, b) => KK.qk(a) + '|' + KK.qk(b), cnt = new Map();
  for (const i of F) { const v = polys[i].v; for (let j = 0; j < v.length; j++) { const a = v[j], b = v[(j + 1) % v.length]; cnt.set(ek(a, b), [a, b]); } }
  const border = []; for (const [, e] of cnt) { const [a, b] = e; if (!cnt.has(ek(b, a))) border.push(e); }
  const mv = new Set(); for (const i of F) for (const v of polys[i].v) mv.add(KK.qk(v));
  polys.forEach((q, i) => { if (F.has(i)) return; for (const v of q.v) { const k = KK.qk(v); if (mv.has(k)) continue;
    for (const [a, b] of border) { const ab = KK.vsub(b, a), L2 = KK.vdot(ab, ab); if (L2 < 1e-18) continue; const u = KK.vdot(KK.vsub(v, a), ab) / L2; if (u < 1e-9 || u > 1 - 1e-9) continue;
      const x = KK.vadd(a, KK.vmul(ab, u)); if (KK.vlen(KK.vsub(x, v)) < 1e-6) { mv.add(k); break; } } } });
  /* where a vertex goes: out from the axis to the new radius; one on the border slides within the flat side face it shares
     (a notch's side need not point at the axis), so that side stays flat; on two different such sides it cannot move */
  const sides = new Map();
  polys.forEach((q, i) => { if (F.has(i) || Math.abs(KK.vdot(q.n, ax)) > 1 - 1e-6) return; for (const v of q.v) { const k = KK.qk(v); if (!mv.has(k)) continue; let L = sides.get(k); if (!L) sides.set(k, L = []); if (!L.some(p => KK.vdot(p.n, q.n) > 1 - 1e-7 && Math.abs(p.w - q.w) < 1e-6)) L.push(q); } });
  const pos = new Map(); let bad = false;
  const to = v => {
    const k = KK.qk(v); if (pos.has(k)) return pos.get(k);
    const { t, pr } = loc(v), base = KK.vadd(c, KK.vmul(ax, t)), L = sides.get(k) || [];
    let x;
    if (!L.length) x = KK.vadd(base, KK.vmul(pr, s));
    else if (L.length === 1) {
      /* the side's line across the axis at this height, met with the new circle (the meeting nearer the plain radial move) */
      const P = L[0], m = KK.vsub(P.n, KK.vmul(ax, KK.vdot(P.n, ax))), ml = KK.vlen(m);
      if (ml < 1e-9) { bad = true; x = v; }
      else {
        const nn = KK.vmul(m, 1 / ml), dd = (P.w - KK.vdot(P.n, base)) / ml, dir = KK.cross(ax, nn), foot = KK.vmul(nn, dd), h2 = nr * nr - dd * dd;
        if (h2 < 0) { bad = true; x = v; }
        else { const h = Math.sqrt(h2), want = KK.vmul(pr, s), a1 = KK.vadd(foot, KK.vmul(dir, h)), a2 = KK.vsub(foot, KK.vmul(dir, h));
          x = KK.vadd(base, KK.vlen(KK.vsub(a1, want)) < KK.vlen(KK.vsub(a2, want)) ? a1 : a2); }
      }
    } else { bad = true; x = v; }
    pos.set(k, x); return x;
  };
  const moveV = v => (mv.has(KK.qk(v)) ? to(v) : v);
  const out = [], done = new Set();
  for (let i = 0; i < polys.length; i++) {
    if (done.has(i)) continue;
    const q = polys[i]; if (!q.v.some(v => mv.has(KK.qk(v)))) { out.push(q); continue; }
    if (F.has(i)) { const np = KK.mkPoly(q.v.map(moveV)); if (!np || KK.vdot(np.n, q.n) < 0.99) return no(2); out.push(np); continue; }
    /* a neighbour: its whole flat face, moved; it must stay in its plane (across the axis, or along it through the axis) */
    const G = KK.planarFace(polys, q.n, q.w, q.v[0]) || [i];
    G.forEach(k => done.add(k));
    let ok = true; const moved = [];
    for (const k of G) { const P = polys[k].v.map(moveV); if (P.some(v => Math.abs(KK.vdot(q.n, v) - q.w) > 1e-4 * Math.max(1, r))) return no(3); const np = KK.mkPoly(P); if (!np) continue; if (KK.vdot(np.n, q.n) < 0.999) ok = false; moved.push(np); }
    void ok; /* always drawn anew from the outline: a point the border ran over must drop out of every face around it */
    /* an outline point the moved border ran over (it now sticks out as a spike) drops out */
    const despike = L => { let ch = true; while (ch && L.length > 3) { ch = false; for (let j = 0; j < L.length; j++) {
      const A = L[(j - 1 + L.length) % L.length], B = L[j], C = L[(j + 1) % L.length], u = KK.vsub(B, A), w = KK.vsub(C, B);
      if (KK.vlen(u) < 1e-7 || (KK.vlen(KK.cross(u, w)) < 1e-6 * (KK.vlen(u) * KK.vlen(w) + 1e-12) && KK.vdot(u, w) < 0)) { L.splice(j, 1); ch = true; break; } } } return L; };
    const loops = KK.faceLoops(polys, G).map(L => despike(L.map(moveV))), T = loops.length ? planarLoopsTris(loops, q.n) : null;
    if (!T) return no(4);
    out.push(...T);
  }
  if (bad) return no(9);
  if (!(KK.signedVolume(out) > 0)) return no(5);
  return out;
}
function offsetFace(polys, f) {
  if (f.kind === 'cyl') { const m = cylRadialMove(polys, f); if (m) return m; }
  let out = polys;
  for (const s of offsetFaceTool(polys, f)) out = KK.boolean(out, s.tool, s.op);
  if (!out.length) throw new Error('Úprava plochy by odstranila celé těleso');
  return out;
}
/* ---------- Modelovat plochy: Blender-like steps on the faces of one body, applied in turn ----------
   A face is {n, w, p, clip?} (plane, a point identifying the flat face, half-planes / outlines cutting out its part).
   Steps: ext (vytáhnout: d), inset (vsadit: t – a closed dividing line t inside the outline), move (posunout: v),
   rot (otočit: ax, ang in degrees about c), scale (velikost: s about c, optionally only along ax).
   Each step returns the faces to work on next (the top of an extrusion, the inner part of an inset, the moved faces). */
const feNeg = h => (h.poly ? { ...h, out: !h.out } : { m: KK.vmul(h.m, -1), d: -h.d });
function feGroup(polys, d) { const g = KK.planarFace(polys, d.n, d.w, d.p); if (!g || !g.length) throw new Error('Plocha nebyla nalezena'); return g; }
function feRegion(polys, d) { const g = feGroup(polys, d); return d.clip && d.clip.length ? clipRegion(polys, g, d.clip) : g.map(i => polys[i]); }
/* a point well inside a set of convex pieces: the centre of the largest one */
function feInner(pieces) {
  let best = null, ba = -1;
  for (const q of pieces) { const a = KK.surfaceArea([q]); if (a > ba) { ba = a; best = q; } }
  if (!best) return null;
  const c = [0, 0, 0]; for (const v of best.v) for (let k = 0; k < 3; k++) c[k] += v[k] / best.v.length;
  return c;
}
/* the region's centre (area weighted) */
function feCentre(pieces) {
  let A = 0; const c = [0, 0, 0];
  for (const q of pieces) for (let i = 1; i < q.v.length - 1; i++) {
    const a = KK.surfaceArea([{ v: [q.v[0], q.v[i], q.v[i + 1]], n: q.n }]); A += a;
    for (let k = 0; k < 3; k++) c[k] += a * (q.v[0][k] + q.v[i][k] + q.v[i + 1][k]) / 3;
  }
  return A > 0 ? c.map(x => x / A) : (pieces[0] ? pieces[0].v[0].slice() : [0, 0, 0]);
}
/* move a 2D outline (counter-clockwise) t to its left, i.e. inwards; null when it folds over */
function feOffsetLoop(P, t) {
  P = P.filter((p, i) => { const a = P[(i - 1 + P.length) % P.length], b = P[(i + 1) % P.length]; return Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) > 1e-9; });
  const n = P.length; if (n < 3) return null;
  const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = P[(i - 1 + n) % n], b = P[i], c = P[(i + 1) % n], n1 = nrm(a, b), n2 = nrm(b, c);
    const m = [n1[0] + n2[0], n1[1] + n2[1]], dt = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    if (dt < 0.05) return null; /* a hairpin turn */
    out.push([b[0] + m[0] * t / dt, b[1] + m[1] * t / dt]);
  }
  /* every side keeps its direction, and the outline stays simple */
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % n], A = out[i], B = out[(i + 1) % n];
    if ((b[0] - a[0]) * (B[0] - A[0]) + (b[1] - a[1]) * (B[1] - A[1]) <= 1e-9) return null;
  }
  const cr = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const a = out[i], b = out[(i + 1) % n], c = out[j], d = out[(j + 1) % n];
    if (cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0) return null;
  }
  return KK.area2D(out) > 1e-8 ? out : null;
}
/* the point transform of a move / turn / scale step */
function feXform(op) {
  if (op.op === 'move') { const v = op.v.map(Number); return p => [p[0] + v[0], p[1] + v[1], p[2] + v[2]]; }
  const c = op.c.map(Number);
  if (op.op === 'rot') {
    const a = KK.vnorm(op.ax.map(Number)), t = Number(op.ang) * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t);
    return p => { const d = KK.vsub(p, c), k = KK.vdot(a, d), x = KK.cross(a, d); return [0, 1, 2].map(i => c[i] + d[i] * cs + x[i] * sn + a[i] * k * (1 - cs)); };
  }
  const sc = Number(op.s);
  if (op.ax) { const a = KK.vnorm(op.ax.map(Number)); return p => { const d = KK.vsub(p, c), k = KK.vdot(a, d); return KK.vadd(p, KK.vmul(a, k * (sc - 1))); }; }
  return p => KK.vadd(c, KK.vmul(KK.vsub(p, c), sc));
}
/* edges and corners (Hrany, Body): {kind: 'edge', pts} – a chain of points along sharp edges – or {kind: 'vert', p} */
const feIsEl = d => d.kind === 'edge' || d.kind === 'vert';
function feOnEl(v, d) {
  if (d.kind === 'vert') return Math.hypot(v[0] - d.p[0], v[1] - d.p[1], v[2] - d.p[2]) < 1e-5;
  for (let i = 0; i + 1 < d.pts.length; i++) {
    const a = d.pts[i], b = d.pts[i + 1], ab = KK.vsub(b, a), L2 = KK.vdot(ab, ab); if (L2 < 1e-12) continue;
    const t = Math.max(0, Math.min(1, KK.vdot(KK.vsub(v, a), ab) / L2)), q = KK.vadd(a, KK.vmul(ab, t));
    if (Math.hypot(v[0] - q[0], v[1] - q[1], v[2] - q[2]) < 1e-5) return true;
  }
  return false;
}
/* split the faces' planes along the parts' outlines, so a part has its own polygons and corners to move */
function feRealize(polys, faces) {
  let out = polys; const keys = new Set();
  for (const d of faces) {
    if (feIsEl(d)) { for (const q of out) for (const v of q.v) if (feOnEl(v, d)) keys.add(KK.qk(v)); if (!keys.size) throw new Error(d.kind === 'vert' ? 'Bod nebyl nalezen' : 'Hrana nebyla nalezena'); continue; }
    const g = feGroup(out, d), gs = new Set(g);
    if (!d.clip || !d.clip.length) { for (const i of g) for (const v of out[i].v) keys.add(KK.qk(v)); continue; }
    const inner = clipRegion(out, g, d.clip); if (!inner.length) throw new Error('Část plochy nebyla nalezena');
    const outer = []; for (let k = 0; k < d.clip.length; k++) outer.push(...clipRegion(out, g, [...d.clip.slice(0, k), feNeg(d.clip[k])]));
    for (const q of inner) for (const v of q.v) keys.add(KK.qk(v));
    out = out.filter((_, i) => !gs.has(i)).concat(inner, outer).map(q => KK.mkPoly(q.v)).filter(Boolean);
  }
  return { polys: KK.weldT(out), keys };
}
/* triangles (corner indices) of a flat polygon; corners lying on a straight side stay corners of some triangle */
function feTris(V, n) {
  const B = basisFromPlane(n, KK.vdot(n, V[0])), P = V.map(x => { const d = KK.vsub(x, B.o); return [KK.vdot(d, B.u), KK.vdot(d, B.v)]; });
  let idx = P.map((_, i) => i); if (KK.area2D(P) < 0) idx.reverse();
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), out = [];
  let guard = 0;
  while (idx.length > 3 && guard++ < 10000) {
    let k0 = -1;
    for (let k = 0; k < idx.length; k++) {
      const a = P[idx[(k + idx.length - 1) % idx.length]], b = P[idx[k]], c = P[idx[(k + 1) % idx.length]];
      if (cr(a, b, c) <= 1e-10) continue;
      if (idx.some((j, m) => m !== k && m !== (k + 1) % idx.length && m !== (k + idx.length - 1) % idx.length && cr(a, b, P[j]) >= -1e-10 && cr(b, c, P[j]) >= -1e-10 && cr(c, a, P[j]) >= -1e-10)) continue;
      k0 = k; break;
    }
    if (k0 < 0) break;
    out.push([idx[(k0 + idx.length - 1) % idx.length], idx[k0], idx[(k0 + 1) % idx.length]]); idx.splice(k0, 1);
  }
  if (idx.length === 3) out.push(idx.slice());
  return out;
}
/* a duplicated face (Duplikovat / Vsadit o 0) moves on its own: it leaves its outline where it was and new walls join the
   two, so the faces around it stay as they were (Blender: extrude by 0, then move / turn / scale) */
function feNewDesc(polys, d, T) {
  const ip = feRegionPoint(polys, d), p = T(ip), B = basisFromPlane(d.n, d.w);
  let n = KK.vnorm(KK.cross(KK.vsub(T(KK.vadd(ip, B.u)), p), KK.vsub(T(KK.vadd(ip, B.v)), p)));
  if (!(Math.hypot(n[0], n[1], n[2]) > 0.5)) n = d.n.slice();
  return { n, w: KK.vdot(n, p), p };
}
function feDetach(polys, seams, faces, op) {
  const T = feXform(op); let out = polys; const sel = [];
  for (const d of faces) {
    const nd = feNewDesc(out, d, T);
    if (KK.vdot(nd.n, d.n) > 1 - 1e-9 && Math.abs(nd.w - d.w) < 1e-6) {
      /* staying in its plane (smaller, turned, moved within the face): the moved outline becomes a dividing line, like Vsadit */
      const reg = feRegion(out, d), B = basisFromPlane(d.n, d.w), to2 = x => { const q = KK.vsub(x, B.o); return [KK.vdot(q, B.u), KK.vdot(q, B.v)]; };
      const loops = KK.faceLoops(reg, reg.map((_, i) => i)); if (!loops.length) throw new Error('Obrys plochy se nepodařilo určit');
      const big = loops.reduce((x, l) => (Math.abs(KK.area2D(l.map(to2))) > Math.abs(KK.area2D(x.map(to2))) ? l : x)), sg = Math.sign(KK.area2D(big.map(to2)));
      const inside = x => reg.some(q => feInFlat(x, q) || q.v.some(v => Math.hypot(...KK.vsub(v, x)) < 1e-6));
      const made = [];
      for (const l of loops) {
        if (Math.sign(KK.area2D(l.map(to2))) !== sg) continue;
        const pts = l.map(T);
        if (!pts.every(inside)) throw new Error('Zduplikovaná plocha v rovině musí zůstat uvnitř původní plochy (zmenšit, otočit nebo posunout uvnitř)');
        made.push({ n: d.n.slice(), w: d.w, a: pts[0], b: pts[1], pts, closed: true });
      }
      seams = (seams || []).concat(made);
      const g = feGroup(out, d);
      for (const m of made) { const part = clipRegion(out, g, [...(d.clip || []), { poly: curveRegion(m), n: m.n }]), ip = feInner(part); if (ip) sel.push({ n: d.n.slice(), w: d.w, p: ip, clip: faceClip(out, seams, d.n, d.w, g, ip) }); }
      continue;
    }
    const g = feGroup(out, d), gs = new Set(g);
    let inner = g.map(i => out[i]), rest = out.filter((_, i) => !gs.has(i));
    if (d.clip && d.clip.length) {
      inner = clipRegion(out, g, d.clip); if (!inner.length) throw new Error('Část plochy nebyla nalezena');
      for (let k = 0; k < d.clip.length; k++) rest.push(...clipRegion(out, g, [...d.clip.slice(0, k), feNeg(d.clip[k])]));
    }
    inner = inner.map(q => KK.mkPoly(q.v)).filter(Boolean);
    const add = [];
    for (const loop of KK.faceLoops(inner, inner.map((_, i) => i))) for (let k = 0; k < loop.length; k++) {
      const a = loop[k], b = loop[(k + 1) % loop.length], A = T(a), Bb = T(b);
      for (const t of [[a, b, Bb], [a, Bb, A]]) { const q = KK.mkPoly(t); if (q && KK.surfaceArea([q]) > 1e-10) add.push(q); }
    }
    const moved = inner.map(q => KK.mkPoly(q.v.map(T))).filter(Boolean);
    out = KK.weldT(rest.map(q => KK.mkPoly(q.v)).filter(Boolean).concat(moved, add));
    sel.push(nd);
  }
  if (!(KK.signedVolume(out) > 0)) throw new Error('Úprava je pro tvar kolem ploch příliš velká');
  return { polys: out, seams, sel };
}
function feTransform(polys, seams, faces, op) {
  const T = feXform(op), R = feRealize(polys, faces), mv = new Map();
  for (const q of R.polys) for (const v of q.v) { const k = KK.qk(v); if (R.keys.has(k) && !mv.has(k)) mv.set(k, T(v)); }
  const out = [], flat = (vv, p) => vv.every(x => Math.abs(KK.vdot(p.n, x) - p.w) < 1e-6);
  /* a polygon in pieces: kept whole when it stays flat, else triangles */
  const put = (V0, V1, n) => {
    const p = KK.mkPoly(V1); if (p && flat(V1, p)) { out.push(p); return; }
    for (const t of feTris(V0, n)) { const tp = KK.mkPoly(t.map(i => V1[i])); if (tp) out.push(tp); }
  };
  for (const q of R.polys) {
    const m = q.v.map(x => mv.has(KK.qk(x))), v = q.v.map(x => mv.get(KK.qk(x)) || x), N = v.length;
    if (!m.some(Boolean) || m.every(Boolean)) { const p = KK.mkPoly(v); if (p) out.push(p); continue; }
    /* a side between moved and fixed corners: its fixed part stays as it was (one run of fixed corners cut off by a
       straight line), only the strip towards the moved corners bends – like the side of an extrusion in Blender */
    let runs = 0; for (let i = 0; i < N; i++) if (!m[i] && m[(i + N - 1) % N]) runs++;
    const s0 = m.findIndex((x, i) => !x && m[(i + N - 1) % N]);
    let cnt = 0; while (cnt < N && !m[(s0 + cnt) % N]) cnt++;
    if (runs === 1 && cnt >= 3) {
      const fi = [...Array(cnt)].map((_, k) => (s0 + k) % N), ri = [(s0 + cnt - 1) % N]; for (let k = cnt; k < N; k++) ri.push((s0 + k) % N); ri.push(s0);
      const F = KK.mkPoly(fi.map(i => q.v[i]));
      if (F && KK.vdot(F.n, q.n) > 0.999) { out.push(F); put(ri.map(i => q.v[i]), ri.map(i => v[i]), q.n); continue; }
    }
    put(q.v, v, q.n);
  }
  if (!(KK.signedVolume(out) > 0)) throw new Error('Úprava je pro tvar kolem ploch příliš velká');
  /* outlines lying wholly on the moved parts go with them */
  const P3 = x => T(x), ns = (seams || []).map(q => {
    if (!q.pts || !q.closed || !q.pts.every(x => R.keys.has(KK.qk(x)))) return q;
    const pts = q.pts.map(P3), a = P3(q.a), b = P3(q.b), nn = KK.mkPoly(pts);
    return nn ? { ...q, n: nn.n, w: nn.w, a, b, pts } : q;
  });
  const sel = faces.map(d => {
    if (d.kind === 'vert') return { kind: 'vert', p: T(d.p) };
    if (d.kind === 'edge') return { kind: 'edge', pts: d.pts.map(T) };
    const ip = feRegionPoint(polys, d), p = T(ip), B = basisFromPlane(d.n, d.w);
    let n = KK.vnorm(KK.cross(KK.vsub(T(KK.vadd(ip, B.u)), p), KK.vsub(T(KK.vadd(ip, B.v)), p)));
    if (!(Math.hypot(n[0], n[1], n[2]) > 0.5)) n = d.n.slice();
    const w = KK.vdot(n, p), same = KK.vdot(n, d.n) > 1 - 1e-9 && Math.abs(w - d.w) < 1e-6;
    return { n, w, p, ...(same && d.clip ? { clip: faceClip(out, ns, n, w, feGroup(out, { n, w, p }), p) } : {}) };
  });
  return { polys: out, seams: ns, sel };
}
function feRegionPoint(polys, d) { return d.ip || feInner(feRegion(polys, d)) || d.p; }
function feStep(polys, seams, op) {
  const faces = op.faces || [];
  if (!faces.length && op.op !== 'loop') throw new Error('Vyberte plochu');
  if ((op.op === 'ext' || op.op === 'inset' || op.op === 'dup') && faces.some(feIsEl)) throw new Error('Vytáhnout, Vsadit a Duplikovat pracují jen s plochami');
  if (op.op === 'ext') {
    const d = Number(op.d); if (!(Math.abs(d) > 1e-4)) throw new Error('Zadejte vzdálenost různou od nuly');
    let out = polys; const sel = [];
    for (const f of faces) {
      const ip = feRegionPoint(out, f);
      out = offsetFace(out, { n: f.n, w: f.w, p: f.p, ...(f.clip ? { clip: f.clip } : {}), d });
      sel.push({ n: f.n.slice(), w: f.w + d, p: KK.vadd(ip, KK.vmul(f.n, d)) });
    }
    return { polys: out, seams, sel };
  }
  if (op.op === 'inset') {
    const t = Number(op.t); if (!(t > 1e-4)) throw new Error('Zadejte šířku okraje');
    const ns = (seams || []).slice(), sel = [];
    for (const f of faces) {
      const reg = feRegion(polys, f), B = basisFromPlane(f.n, f.w), to2 = x => { const q = KK.vsub(x, B.o); return [KK.vdot(q, B.u), KK.vdot(q, B.v)]; };
      const to3 = q => KK.vadd(B.o, KK.vadd(KK.vmul(B.u, q[0]), KK.vmul(B.v, q[1])));
      const loops = KK.faceLoops(reg, reg.map((_, i) => i)).map(l => l.map(to2));
      if (!loops.length) throw new Error('Obrys plochy se nepodařilo určit');
      const big = loops.reduce((a, l) => (Math.abs(KK.area2D(l)) > Math.abs(KK.area2D(a)) ? l : a));
      const sg = Math.sign(KK.area2D(big)), made = [];
      for (const l of loops) {
        if (Math.sign(KK.area2D(l)) !== sg) continue; /* holes stay as they are */
        const ccw = sg > 0 ? l : l.slice().reverse(), O = feOffsetLoop(ccw, t);
        if (!O) throw new Error('Okraj je pro tuto plochu příliš široký');
        const pts = O.map(to3);
        made.push({ n: f.n.slice(), w: f.w, a: pts[0], b: pts[1], pts, closed: true });
      }
      ns.push(...made);
      for (const m of made) {
        const g = feGroup(polys, f), part = clipRegion(polys, g, [...(f.clip || []), { poly: curveRegion(m), n: m.n }]), ip = feInner(part);
        if (!ip) continue;
        sel.push({ n: f.n.slice(), w: f.w, p: ip, clip: faceClip(polys, ns, f.n, f.w, g, ip) });
      }
    }
    return { polys, seams: ns, sel };
  }
  if (op.op === 'loop') return feLoopCut(polys, seams, op);
  if (op.op === 'dup') return { polys, seams, sel: faces.map(d => ({ ...d, dup: true })) };
  if (op.op === 'move' || op.op === 'rot' || op.op === 'scale') {
    if (op.op === 'scale' && !(Number(op.s) > 1e-3)) throw new Error('Měřítko musí být větší než 0');
    /* duplicated faces first (they keep their surroundings), then the others */
    const du = faces.filter(d => d.dup), pl = faces.filter(d => !d.dup);
    let st = { polys, seams, sel: [] };
    if (du.length) st = feDetach(st.polys, st.seams, du, op);
    if (pl.length) { const r = feTransform(st.polys, st.seams, pl, op); st = { polys: r.polys, seams: r.seams, sel: st.sel.concat(r.sel) }; }
    return st;
  }
  throw new Error('Neznámý krok úpravy');
}
/* ---------- Řez smyčkou (loop cut): planes n·x = d cut the ring of faces around the body that the face at point p
   belongs to (faces joined by sides the plane crosses); the cut faces get real corners on the cut and flat ones a
   dividing line too, so each half can be picked and moved ---------- */
function feInFlat(p, q) {
  if (Math.abs(KK.vdot(q.n, p) - q.w) > 1e-4) return false;
  const B = basisFromPlane(q.n, q.w), to2 = x => { const d = KK.vsub(x, B.o); return [KK.vdot(d, B.u), KK.vdot(d, B.v)]; };
  return KK.inPoly2D(to2(p), q.v.map(to2));
}
function feConvex(q) {
  const v = q.v, m = v.length;
  for (let i = 0; i < m; i++) { const a = v[i], b = v[(i + 1) % m], c = v[(i + 2) % m]; if (KK.vdot(KK.cross(KK.vsub(b, a), KK.vsub(c, b)), q.n) < -1e-9) return false; }
  return true;
}
function feLoopRing(polys, n, d, p) {
  const side = v => KK.vdot(n, v) - d, E = 1e-7;
  const crosses = q => { let lo = false, hi = false; for (const v of q.v) { const s = side(v); if (s < -E) lo = true; else if (s > E) hi = true; } return lo && hi; };
  const S = new Set(); polys.forEach((q, i) => { if (crosses(q)) S.add(i); });
  let seed = -1; for (const i of S) if (feInFlat(p, polys[i])) { seed = i; break; }
  if (seed < 0) for (const i of S) { const q = polys[i]; if (Math.abs(KK.vdot(q.n, p) - q.w) < 1e-3) { seed = i; break; } }
  if (seed < 0) return null;
  /* polygons of the ring: joined through sides that the plane crosses */
  const byEdge = new Map(), ek = (a, b) => { const x = KK.qk(a), y = KK.qk(b); return x < y ? x + '|' + y : y + '|' + x; };
  for (const i of S) { const v = polys[i].v; for (let k = 0; k < v.length; k++) { const a = v[k], b = v[(k + 1) % v.length]; if (side(a) * side(b) >= 0) continue; const key = ek(a, b); let l = byEdge.get(key); if (!l) byEdge.set(key, l = []); l.push(i); } }
  const ring = new Set([seed]), st = [seed];
  while (st.length) {
    const i = st.pop(), v = polys[i].v;
    for (let k = 0; k < v.length; k++) { const a = v[k], b = v[(k + 1) % v.length]; if (side(a) * side(b) >= 0) continue; for (const j of byEdge.get(ek(a, b)) || []) if (!ring.has(j)) { ring.add(j); st.push(j); } }
  }
  return ring;
}
function feLoopCut(polys, seams, op) {
  const n = KK.vnorm(op.n.map(Number)), p = op.p.map(Number), ds = (op.ds || []).map(Number);
  if (!ds.length) throw new Error('Řez smyčkou nemá polohu');
  let out = polys; const ns = (seams || []).slice();
  for (const d of ds) {
    const ring = feLoopRing(out, n, d, KK.vadd(p, KK.vmul(n, d - KK.vdot(n, p))));
    if (!ring || !ring.size) throw new Error('Řez smyčkou neprotíná plochu');
    const next = [], h = { m: n, d }, hn = { m: KK.vmul(n, -1), d: -d }, groups = new Map();
    out.forEach((q, i) => {
      if (!ring.has(i)) { next.push(q); return; }
      const parts = feConvex(q) ? [q.v] : feTris(q.v, q.n).map(t => t.map(k => q.v[k]));
      for (const v of parts) for (const hh of [h, hn]) { const w = clipConvex(v, hh); const pq = w.length >= 3 ? KK.mkPoly(w) : null; if (pq && KK.surfaceArea([pq]) > 1e-9) next.push({ ...pq, n: q.n, w: q.w }); }
      const key = q.n.map(x => x.toFixed(5)).join() + '|' + q.w.toFixed(5); let g = groups.get(key); if (!g) groups.set(key, g = { n: q.n, w: q.w, pts: [], smooth: false }); 
      for (let k = 0; k < q.v.length; k++) { const a = q.v[k], b = q.v[(k + 1) % q.v.length], sa = KK.vdot(n, a) - d, sb = KK.vdot(n, b) - d; if (sa * sb < 0) { const t = sa / (sa - sb); g.pts.push(KK.vadd(a, KK.vmul(KK.vsub(b, a), t))); } }
    });
    /* flat faces (not the facets of a rounded surface) get a dividing line along the cut */
    const byV = new Map(); out.forEach((q, i) => { for (const v of q.v) { const k = KK.qk(v); let l = byV.get(k); if (!l) byV.set(k, l = []); l.push(i); } });
    for (const i of ring) {
      const q = out[i], key = q.n.map(x => x.toFixed(5)).join() + '|' + q.w.toFixed(5), g = groups.get(key);
      for (const v of q.v) for (const j of byV.get(KK.qk(v)) || []) { const c = KK.vdot(out[j].n, q.n); if (c > 0.94 && c < 1 - 1e-6) g.smooth = true; }
    }
    for (const g of groups.values()) {
      if (g.smooth || g.pts.length < 2) continue;
      let a = g.pts[0], b = g.pts[0], far = 0; for (const x of g.pts) { const L = Math.hypot(...KK.vsub(x, a)); if (L > far) { far = L; b = x; } }
      if (far < 1e-4) continue;
      ns.push({ n: g.n.slice(), w: g.w, a, b });
    }
    out = KK.weldT(next);
  }
  const fp = op.f ? [{ n: op.f.n, w: op.f.w, p: op.f.p }] : [];
  return { polys: out, seams: ns, sel: fp };
}
function faceEditRun(polys, seams, ops) {
  let st = { polys, seams: seams || [], sel: [] };
  ops.forEach((op, i) => {
    try { st = feStep(st.polys, st.seams, op); }
    catch (e) { throw new Error(`Krok ${i + 1}: ${e.message}`); }
  });
  return st;
}
/* ---------- ISO metric bolts and nuts ----------
   size: [pitch, hex across flats (ISO 4017 / 4032), hex head height, nut height, socket head diameter (ISO 4762), hex key, socket depth] */
const FASTENERS = {
  2: [0.4, 4, 1.4, 1.6, 3.8, 1.5, 1], 2.5: [0.45, 5, 1.7, 2, 4.5, 2, 1.1], 3: [0.5, 5.5, 2, 2.4, 5.5, 2.5, 1.3], 4: [0.7, 7, 2.8, 3.2, 7, 3, 2],
  5: [0.8, 8, 3.5, 4.7, 8.5, 4, 2.5], 6: [1, 10, 4, 5.2, 10, 5, 3], 8: [1.25, 13, 5.3, 6.8, 13, 6, 4], 10: [1.5, 16, 6.4, 8.4, 16, 8, 5],
  12: [1.75, 18, 7.5, 10.8, 18, 10, 6], 16: [2, 24, 10, 14.8, 24, 14, 8], 20: [2.5, 30, 12.5, 18, 30, 17, 10], 24: [3, 36, 15, 21.5, 36, 19, 12]
};
/* thin (jam) nuts ISO 4035: height m max; across flats as ISO 4032 */
const THIN_NUT = { 2: 1.2, 2.5: 1.6, 3: 1.8, 4: 2.2, 5: 2.7, 6: 3.2, 8: 4, 10: 5, 12: 6, 16: 8, 20: 10, 24: 12 };
/* screwdriver heads: slotted cheese head (ISO 1207): [dk, k, slot width, slot depth]; Phillips pan head (ISO 7045): [dk, k] (recess approximated) */
const SLOT_HEADS = { 2: [3.8, 1.3, 0.5, 0.6], 2.5: [4.5, 1.6, 0.6, 0.7], 3: [5.5, 2, 0.8, 0.85], 4: [7, 2.6, 1.2, 1.1], 5: [8.5, 3.3, 1.2, 1.3], 6: [10, 3.9, 1.6, 1.6], 8: [13, 5, 2, 2], 10: [16, 6, 2.5, 2.4], 12: [18, 7, 3, 2.8], 16: [24, 9, 4, 3.6], 20: [30, 11, 5, 4.4], 24: [36, 13, 6, 5.2] };
const PAN_HEADS = { 2: [4, 1.6], 2.5: [5, 1.75], 3: [5.6, 2.4], 4: [8, 3.1], 5: [9.5, 3.7], 6: [12, 4.6], 8: [16, 6], 10: [20, 7.5], 12: [24, 9], 16: [32, 12], 20: [40, 15], 24: [48, 18] };
const XYB = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
const hexPrism = (af, z0, z1) => KK.extrudeProfiles([{ t: 'ngon', x: 0, y: 0, r: af / Math.sqrt(3), n: 6, a: 30 }], XYB, z0, z1);
/* ---------- hole for a bolt (Díra) with an optional nut pocket ----------
   clearance holes ISO 273 medium, counterbores for socket heads DIN 974, 90° countersinks ISO 15065 */
const HOLE_CLEAR = { 2: 2.4, 2.5: 2.9, 3: 3.4, 4: 4.5, 5: 5.5, 6: 6.6, 8: 9, 10: 11, 12: 13.5, 16: 17.5, 20: 22, 24: 26 };
const HOLE_CBORE = { 2: 4.4, 2.5: 5.5, 3: 6.5, 4: 8, 5: 10, 6: 11, 8: 15, 10: 18, 12: 20, 16: 26, 20: 33, 24: 40 };
const HOLE_CSINK = { 2: 4.4, 2.5: 5.5, 3: 6.3, 4: 8.3, 5: 10.4, 6: 12.4, 8: 16.4, 10: 20.4, 12: 24.4, 16: 32.4, 20: 40.4, 24: 48.4 };
/* how deep a ray from p along a runs inside the polys: the nearest face where it leaves the material (the far side of the wall) */
/* a point inside a closed mesh: crossings along a skew ray */
function pointInside(polys, p) {
  const a = KK.vnorm([0.5378, 0.6292, 0.5612]); let cnt = 0;
  for (const q of polys) {
    const dn = KK.vdot(q.n, a); if (Math.abs(dn) < 1e-9) continue;
    const t = (q.w - KK.vdot(q.n, p)) / dn; if (!(t > 1e-6)) continue;
    const x = KK.vadd(p, KK.vmul(a, t)), ax = Math.abs(q.n[0]) > Math.abs(q.n[1]) ? (Math.abs(q.n[0]) > Math.abs(q.n[2]) ? 0 : 2) : (Math.abs(q.n[1]) > Math.abs(q.n[2]) ? 1 : 2);
    const i0 = ax === 0 ? 1 : 0, i1 = ax === 2 ? 1 : 2;
    if (KK.inPoly2D([x[i0], x[i1]], q.v.map(v => [v[i0], v[i1]]))) cnt++;
  }
  return (cnt & 1) === 1;
}
/* the nearest face along a ray, whichever way it faces (0: none) */
function rayHit(polys, p, a) {
  let best = Infinity;
  for (const q of polys) {
    const dn = KK.vdot(q.n, a); if (Math.abs(dn) < 1e-9) continue;
    const t = (q.w - KK.vdot(q.n, p)) / dn; if (!(t > 1e-4) || t >= best) continue;
    const x = KK.vadd(p, KK.vmul(a, t)), ax = Math.abs(q.n[0]) > Math.abs(q.n[1]) ? (Math.abs(q.n[0]) > Math.abs(q.n[2]) ? 0 : 2) : (Math.abs(q.n[1]) > Math.abs(q.n[2]) ? 1 : 2);
    const i0 = ax === 0 ? 1 : 0, i1 = ax === 2 ? 1 : 2;
    if (KK.inPoly2D([x[i0], x[i1]], q.v.map(v => [v[i0], v[i1]]))) best = t;
  }
  return isFinite(best) ? best : 0;
}
function rayExit(polys, p, a) {
  let best = Infinity;
  for (const q of polys) {
    const dn = KK.vdot(q.n, a); if (dn < 1e-9) continue; /* only faces the ray leaves through */
    const t = (q.w - KK.vdot(q.n, p)) / dn; if (!(t > 1e-4) || t >= best) continue;
    const x = KK.vadd(p, KK.vmul(a, t)), ax = Math.abs(q.n[0]) > Math.abs(q.n[1]) ? (Math.abs(q.n[0]) > Math.abs(q.n[2]) ? 0 : 2) : (Math.abs(q.n[1]) > Math.abs(q.n[2]) ? 1 : 2);
    const i0 = ax === 0 ? 1 : 0, i1 = ax === 2 ? 1 : 2;
    if (KK.inPoly2D([x[i0], x[i1]], q.v.map(v => [v[i0], v[i1]]))) best = t;
  }
  return isFinite(best) ? best : 0;
}
/* f: { size, kind: 'clear' | 'socket' | 'csk' | 'thread', n (face normal, out of the body), p (point on the face), through, depth, cbDepth, tol,
        nut: 'none' | 'top' | 'bottom' | 'side', nutLow, nutTol, nutDepth, nutDir (deg, in the face plane) } */
function toolForHole(f, bodies) {
  const d = Number(f.size), M = FASTENERS[d]; if (!M) throw new Error('Neznámá velikost závitu');
  const [P, s, , m0] = M, tol = Math.max(0, Math.min(1, Number(f.tol) || 0)), n = KK.vnorm(f.n), a = KK.vmul(n, -1), p = f.p;
  const B = basisFromPlane(n, KK.vdot(n, p)), U = B.u, V = KK.cross(a, U), W = KK.cross(n, U);
  const mat = [U[0], U[1], U[2], 0, V[0], V[1], V[2], 0, a[0], a[1], a[2], 0, p[0], p[1], p[2], 1];
  let depth = Number(f.depth) || 0;
  if (f.through !== false) {
    const b = (bodies || []).find(x => x.id === f.body), polys = b ? b.polys : (bodies || []).flatMap(x => x.polys);
    depth = rayExit(polys, KK.vadd(p, KK.vmul(a, -1e-3)), a);
    if (!(depth > 0.05)) throw new Error('Díra neprochází tělesem, klepněte na stěnu tělesa');
  }
  if (!(depth > 0.05)) throw new Error('Zadejte hloubku díry');
  const z1 = f.through !== false ? depth + 1 : depth, cyl = (r, za, zb) => KK.translate(KK.primitive('cylinder', { r, h: zb - za }), [0, 0, (za + zb) / 2]);
  const parts = [];
  if (f.kind === 'thread') {
    const de = d + tol, rh = (de - 1.0825 * P) / 2;
    parts.push(cyl(rh, -1, z1));
    parts.push(threadTool({ internal: true, pitch: P, size: de, r: rh, len: depth, start: 0, full: true, ax: [0, 0, 1], c: [0, 0, 0] }));
  } else {
    const rb = (HOLE_CLEAR[d] || d * 1.1) / 2 + tol / 2;
    parts.push(cyl(rb, -1, z1));
    if (f.kind === 'socket') { const rc = (HOLE_CBORE[d] || M[4] + 1) / 2 + tol / 2, cd = Number(f.cbDepth) > 0 ? Number(f.cbDepth) : d + 0.4; parts.push(cyl(rc, -1, Math.min(cd, depth))); }
    if (f.kind === 'csk') { const R = (HOLE_CSINK[d] || d * 2) / 2 + tol / 2, h = R - rb; parts.push(cyl(R, -1, 0.001)); if (h > 0.01) parts.push(KK.translate(KK.primitive('cone', { r: R, rt: rb, h }), [0, 0, h / 2])); }
  }
  if (f.nut && f.nut !== 'none') {
    const nt = Number(f.nutTol); const ntol = nt >= 0 && nt <= 1 ? nt : 0.3;
    const af = s + ntol, hN = (f.nutLow ? THIN_NUT[d] : m0) + ntol;
    /* hex flats parallel to the insertion direction (local +y after the turn) */
    const dir = (Number(f.nutDir) || 0) * Math.PI / 180, dw = KK.vadd(KK.vmul(U, Math.cos(dir)), KK.vmul(W, Math.sin(dir)));
    const lx = KK.vdot(dw, U), ly = KK.vdot(dw, V), turn = Math.atan2(ly, lx) - Math.PI / 2, c = Math.cos(turn), sn = Math.sin(turn);
    const rotZ = [c, sn, 0, 0, -sn, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    if (f.nut === 'top') parts.push(hexPrism(af, -1, hN));
    else if (f.nut === 'bottom') parts.push(hexPrism(af, depth - hN, depth + 1));
    else {
      const zc = Math.max(hN / 2 + 0.4, Math.min(depth - hN / 2 - 0.4, Number(f.nutDepth) || depth / 2)), L = 1000;
      parts.push(KK.transform(hexPrism(af, zc - hN / 2, zc + hN / 2), rotZ));
      parts.push(KK.transform(KK.translate(KK.primitive('box', { w: af, d: L, h: hN }), [0, L / 2, zc]), rotZ));
    }
  }
  let tool = parts[0]; for (const q of parts.slice(1)) tool = KK.boolean(tool, q, 'union');
  return KK.transform(tool, mat);
}
/* a bolt stands on its head (head z 0..k, shank above it), a nut lies on z = 0; tol is the 3D-printing clearance */
function toolForFastener(f) {
  const d = Number(f.size), M = FASTENERS[d]; if (!M) throw new Error('Neznámá velikost závitu');
  const [P, s, k, m0, dk, key, tk] = M, tol = Math.max(0, Math.min(1, Number(f.tol) || 0)), thread = f.thread !== false;
  let polys;
  if (f.type === 'bolt') {
    const L = Number(f.len); if (!(L >= 2 * P && L <= 500)) throw new Error('Délka šroubu musí být ' + (2 * P) + ' až 500 mm');
    const de = d - tol, r = de / 2, socket = f.head === 'socket', slotted = f.head === 'slotted', phil = f.head === 'phillips', hexSlot = f.head === 'hexslot', hexCross = f.head === 'hexcross';
    /* plain: a solid cylindrical head without any drive, the size of the socket head (ISO 4762: Ø dk, height d) */
    const SH = SLOT_HEADS[d], PH = PAN_HEADS[d], plain = f.head === 'plain';
    const hk = socket || plain ? d : slotted ? SH[1] : phil ? PH[1] : k;
    const head = socket || plain ? cylAlong([0, 0, 0], [0, 0, 1], dk / 2, hk) : slotted ? cylAlong([0, 0, 0], [0, 0, 1], SH[0] / 2, hk) : phil ? cylAlong([0, 0, 0], [0, 0, 1], PH[0] / 2, hk) : hexPrism(s, 0, hk);
    polys = KK.boolean(head, cylAlong([0, 0, hk - 0.02], [0, 0, 1], r, L + 0.02), 'union');
    /* the driving recess is in the face the bolt stands on (z = 0) */
    const slotBox = (w, l, depth, rot) => { const b = KK.translate(KK.primitive('box', { w: l, d: w, h: depth + 0.5 }), [0, 0, (depth - 0.5) / 2]); return rot ? KK.transform(b, [0, 1, 0, 0, -1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) : b; };
    if (socket) polys = KK.boolean(polys, hexPrism(key + tol, -0.5, Math.min(tk, hk - 0.6)), 'subtract');
    if (slotted) polys = KK.boolean(polys, slotBox(SH[2] + tol, SH[0] + 1, Math.min(SH[3], hk - 0.4), false), 'subtract');
    if (phil) {
      const w = Math.max(0.6, PH[0] * 0.13) + tol, l = PH[0] * 0.55, dep = Math.min(hk * 0.6, hk - 0.4);
      polys = KK.boolean(polys, KK.boolean(slotBox(w, l, dep, false), slotBox(w, l, dep, true), 'union'), 'subtract');
    }
    /* hex head with a screwdriver slot or cross as well (slot through the whole head width) */
    if (hexSlot) polys = KK.boolean(polys, slotBox(SH[2] + tol, s * 1.2 + 1, Math.min(SH[3], hk - 0.4), false), 'subtract');
    if (hexCross) {
      const w = Math.max(0.6, s * 0.13) + tol, l = s * 0.6, dep = Math.min(hk * 0.6, hk - 0.4);
      polys = KK.boolean(polys, KK.boolean(slotBox(w, l, dep, false), slotBox(w, l, dep, true), 'union'), 'subtract');
    }
    if (f.chamfer !== false) {
      /* 45° lead-in at the tip, down to the thread root diameter (cut before the thread: cleaner mesh) */
      const T = hk + L, c = Math.min(P, L / 3), rm = thread ? Math.max(0.3, de / 2 - 0.6134 * P) : Math.max(0.3, r - c), R = rm + c;
      const keep = KK.translate(KK.primitive('cone', { r: R, h: R }), [0, 0, T - c + R / 2]);
      const ring = KK.boolean(cylAlong([0, 0, T - c], [0, 0, 1], r + 1, c + 1), keep, 'subtract');
      polys = KK.boolean(polys, ring, 'subtract');
    }
    /* thread undercut (DIN 76 style): a short plain neck below the head, slightly under the thread root diameter */
    const g = thread && f.undercut ? Math.min(2.5 * P, L / 3) : 0;
    if (thread) {
      /* the thread stops 0.05 mm short of the head: ending exactly on the head face left slivers in the mesh */
      const tl = Math.min(L - g, Number(f.tlen) > 0 ? Number(f.tlen) : L, L - 0.05);
      if (tl >= P / 2) polys = KK.boolean(polys, threadTool({ pitch: P, size: de, r, len: L, start: 0, length: tl, fromEnd: true, ax: [0, 0, 1], c: [0, 0, hk] }), 'subtract');
    }
    if (g > 0) {
      const rg = Math.max(0.3, de / 2 - 0.6134 * P - 0.1), ring = KK.boolean(cylAlong([0, 0, hk], [0, 0, 1], r + 1, g), cylAlong([0, 0, hk - 0.5], [0, 0, 1], rg, g + 1), 'subtract');
      polys = KK.boolean(polys, ring, 'subtract');
    }
  } else {
    const de = d + tol, rh = thread ? (de - 1.0825 * P) / 2 : de / 2, m = f.low ? (THIN_NUT[d] || m0 * 0.6) : m0; /* f.low: thin nut ISO 4035 */
    polys = KK.boolean(hexPrism(s, 0, m), cylAlong([0, 0, -0.5], [0, 0, 1], rh, m + 1), 'subtract');
    if (thread) polys = KK.boolean(polys, threadTool({ internal: true, pitch: P, size: de, r: rh, len: m, start: 0, full: true, ax: [0, 0, 1], c: [0, 0, 0] }), 'subtract');
    if (f.chamfer !== false) {
      /* 90° countersink on both faces so the bolt finds the thread easily */
      const rc = de / 2 + 0.15, e = 0.01, cone = KK.primitive('cone', { r: rc, h: rc });
      polys = KK.boolean(polys, KK.translate(cone, [0, 0, rc / 2 - e]), 'subtract');
      polys = KK.boolean(polys, KK.translate(KK.mirror(cone, 'XY'), [0, 0, m - rc / 2 + e]), 'subtract');
    }
  }
  const pos = f.pos || [0, 0, 0];
  return KK.translate(sealCracks(polys), pos); /* the thread's hairline cracks closed */
}
function toolForPrimitive(f) {
  const p = {}; for (const k in f.p) p[k] = Math.max(k === 'rt' ? 0 : 0.01, Number(f.p[k]) || 0); /* a cone's top radius may be 0 (pointed cone) */
  if (f.type === 'torus' && p.t >= p.R) throw new Error('Trubice musí být menší než hlavní poloměr');
  const pos = f.pos || [0, 0, 0];
  return KK.translate(KK.primitive(f.type, p), [pos[0], pos[1], pos[2] + PRIM[f.type].lift(p)]);
}
/* ---------- hinge (print-in-place or for a screw), lying flat: axis along x, leaves in ±y, z up ---------- */
const HINGE_WALL = 1.2;
function hingeDims(f) {
  const L = Number(f.len), W = Number(f.w), t = Number(f.t), N = Math.round(Number(f.n)) || 3, pd = Number(f.pin), c = Math.max(0, Math.min(1.5, Number(f.tol) || 0)), screw = f.kind === 'screw';
  if (!(L >= 6 && L <= 500)) throw new Error('Délka pantu musí být 6 až 500 mm');
  if (!(pd >= 1 && pd <= 20)) throw new Error('Průměr čepu musí být 1 až 20 mm');
  if (![2, 3, 5, 7].includes(N)) throw new Error('Počet kloubů musí být 2, 3, 5 nebo 7');
  /* two knuckles: the pin ends in a bulb (double cone) caught in a cavity of knuckle A, so the leaves stay together both ways */
  const pr = pd / 2, bulb = N === 2 && !screw, be = c + 0.4, D0 = c * Math.SQRT2;
  const R = Math.max(bulb ? Math.max(pr + c + HINGE_WALL, pr + be + D0 + 0.9) : pr + c + HINGE_WALL, Number(f.rMin) || 0), zc = 0.75 * R;
  if (!(t >= 0.8)) throw new Error('Tloušťka křídla musí být alespoň 0,8 mm');
  if (t > zc + R - 0.3) throw new Error('Křídlo je na tento čep příliš silné (nejvýš ' + (Math.floor((zc + R - 0.3) * 10) / 10).toString().replace('.', ',') + ' mm), zvětšete průměr čepu');
  if (!(W >= R + c + 2)) throw new Error('Křídlo musí být široké alespoň ' + (Math.ceil((R + c + 2) * 10) / 10).toString().replace('.', ',') + ' mm');
  const k = (L - (N - 1) * c) / N, rt = Math.max(0.4, pr * 0.35), ch = pr - rt, D = c * Math.SQRT2;
  const kMin = screw ? Math.max(2, (Number(f.recDepth) || 0) + 1.5) : bulb ? HINGE_WALL + D + (pr + be - rt) + be + 1.5 : HINGE_WALL + D + ch + 1.5;
  if (k < kMin) throw new Error(f.recDepth ? 'Krajní klouby jsou na zapuštění hlavy šroubu a matice příliš krátké (potřebují alespoň ' + (Math.ceil(kMin * 10) / 10).toString().replace('.', ',') + ' mm), prodlužte pant' : 'Klouby jsou příliš krátké, prodlužte pant nebo zvolte méně kloubů');
  return { L, W, t, N, pd, pr, c, R, zc, k, rt, ch, D, screw, bulb, be };
}
const YZB = { o: [0, 0, 0], u: [0, 1, 0], v: [0, 0, 1], n: [1, 0, 0] };
/* 2D outline (y, z) of one leaf section: the knuckle (circle cut flat at z = 0 so it prints without supports) merged with the plate */
function hingeSection(H, side) {
  const { R, zc, t, W } = H, a0 = Math.asin(-zc / R), a1 = Math.PI - a0, pts = [], M = 40;
  /* arc from the right end of the flat bottom, over the top, down the left side to z = t */
  const aT = Math.PI - Math.asin(Math.max(-1, Math.min(1, (t - zc) / R)));
  for (let i = 0; i <= M; i++) { const a = a0 + (aT - a0) * i / M; pts.push([R * Math.cos(a), zc + R * Math.sin(a)]); }
  pts.push([-W, t], [-W, 0]);
  void a1;
  return side < 0 ? pts : pts.map(([y, z]) => [-y, z]).reverse();
}
function prismX(pts, x0, x1) { return KK.extrudeProfiles([{ pts, closed: true }], YZB, x0, x1); }
function coneX(o, dir, r0, r1, h) { return KK.transform(KK.translate(KK.primitive('cone', { r: r0, rt: r1, h }), [0, 0, h / 2]), frameMatrix(o, dir)); }
function hingeParts(f0) {
  const rec = f0.kind === 'screw' && f0.recess ? screwRecess(Number(f0.pin), Math.max(0, Math.min(1.5, Number(f0.tol) || 0))) : null;
  const f = rec ? { ...f0, rMin: rec.rMin, recDepth: rec.depth } : f0;
  const H = hingeDims(f), { L, W, t, N, pr, c, R, zc, k, rt, ch, D, screw } = H;
  const leaf = side => {
    let acc = prismX(side < 0 ? [[-W, 0], [-(R + c), 0], [-(R + c), t], [-W, t]] : [[R + c, 0], [W, 0], [W, t], [R + c, t]], 0, L);
    for (let i = side < 0 ? 0 : 1; i < N; i += 2) { const x0 = i * (k + c); acc = KK.boolean(acc, prismX(hingeSection(H, side), x0, x0 + k), 'union'); }
    return acc;
  };
  let A = leaf(-1), B = leaf(1);
  /* screw holes in the plates: through, countersunk from the top when the plate is thick enough */
  const nh = Math.round(Number(f.holes) || 0);
  if (nh > 0) {
    const hd = Math.max(1, Number(f.hd) || 3), hr = hd / 2 + 0.2, csk = hd > 0 && hd - hr + 0.2 < t * 0.75;
    const ym = (R + c + W) / 2;
    if (W - (R + c) < 2 * hd + 1.5) throw new Error('Křídlo je na otvory pro šrouby příliš úzké');
    for (const side of [-1, 1]) {
      let cut = null;
      for (let j = 0; j < nh; j++) {
        const x = nh === 1 ? L / 2 : 2 + hr + hd / 2 + (L - 2 * (2 + hr + hd / 2)) * j / (nh - 1), o = [x, side * ym, 0];
        let h = cylAlong([o[0], o[1], -1], [0, 0, 1], hr, t + 2);
        if (csk) h = KK.boolean(h, coneX([o[0], o[1], t - (hd - hr)], [0, 0, 1], hr, hd + 0.2, hd - hr + 0.21), 'union');
        cut = cut ? KK.boolean(cut, h, 'union') : h;
      }
      if (side < 0) A = KK.boolean(A, cut, 'subtract'); else B = KK.boolean(B, cut, 'subtract');
    }
  }
  if (screw) {
    let hole = cylAlong([-1, 0, zc], [1, 0, 0], (H.pd + c + SCREW_FREE) / 2, L + 2); /* screw free: d + clearance − 0.1 (hole test) */
    if (rec) hole = KK.boolean(hole, screwRecessTool(rec, L, zc), 'union');
    A = KK.boolean(A, hole, 'subtract'); B = KK.boolean(B, hole, 'subtract');
  } else {
    ({ A, B } = hingePin(H, A, B, zc));
  }
  return { A, B, H };
}
/* the pin belongs to leaf B; its cone tips sit in blind cone sockets in A's end knuckles, which keeps the two leaves together (axis along x at height az) */
function hingePin(H, A, B, az) {
  const { pin, sock } = pinParts(H, az);
  return { A: KK.boolean(A, sock, 'subtract'), B: KK.boolean(B, pin, 'union') };
}
function pinParts(H, az) {
  if (H.bulb) {
    /* knuckle A (x 0..k) holds the bulb; the pin runs on through knuckle B (fused to it) */
    const { L, pr, c, rt, D, be } = H, w = HINGE_WALL, rb = pr + be, x0 = w + D, x1 = x0 + (rb - rt), x2 = x1 + be;
    let pin = cylAlong([x2 - 0.01, 0, az], [1, 0, 0], pr, L - w - x2 + 0.01);
    pin = KK.boolean(pin, coneX([x1, 0, az], [-1, 0, 0], rb, rt, x1 - x0), 'union');
    pin = KK.boolean(pin, coneX([x1, 0, az], [1, 0, 0], rb, pr, be), 'union');
    const rbS = rb + D, x3 = x1 + (rbS - pr - c);
    let sock = cylAlong([x3 - 0.01, 0, az], [1, 0, 0], pr + c, L - x3 + 0.02);
    sock = KK.boolean(sock, coneX([x1, 0, az], [-1, 0, 0], rbS, rt, x1 - w), 'union');
    sock = KK.boolean(sock, coneX([x1, 0, az], [1, 0, 0], rbS, pr + c, rbS - pr - c), 'union');
    return { pin, sock };
  }
  const { L, pr, c, rt, ch, D } = H, w = HINGE_WALL, xa = w + D + ch, xb = L - w - D - ch;
  let pin = cylAlong([xa, 0, az], [1, 0, 0], pr, xb - xa);
  pin = KK.boolean(pin, coneX([xa, 0, az], [-1, 0, 0], pr, rt, ch), 'union');
  pin = KK.boolean(pin, coneX([xb, 0, az], [1, 0, 0], pr, rt, ch), 'union');
  const hs = pr + c - rt, sa = w + hs, sb = L - w - hs;
  let sock = cylAlong([sa - 0.01, 0, az], [1, 0, 0], pr + c, sb - sa + 0.02);
  sock = KK.boolean(sock, coneX([sa, 0, az], [-1, 0, 0], pr + c, rt, hs), 'union');
  sock = KK.boolean(sock, coneX([sb, 0, az], [1, 0, 0], pr + c, rt, hs), 'union');
  return { pin, sock };
}
/* ---------- box hinge: box and lid stand side by side with their rims at the same height; the axis lies on the rim
   in the middle of the gap, each leaf hangs down the facing wall on a 45° web so the whole thing prints in one piece.
   Local frame: axis along x (0..L), the box on -y with its wall face at y = -G/2, the lid on +y, rim at z = 0. */
const BOXH_GRIP = 0.8; /* how far the leaf reaches into the wall */
function boxHingeSection(H, G, side, lift) {
  const { R } = H, M = 36, gw = G / 2, pts = [], lf = Math.max(0, lift || 0);
  const zj = -R * Math.SQRT2 - gw; /* where the 45° web (tangent to the knuckle at -45°) meets the wall */
  pts.push([-gw - BOXH_GRIP, zj - 1], [-gw, zj - 1], [-gw, zj]);
  for (let i = 0; i <= M; i++) { const a = -Math.PI / 4 + (Math.PI + Math.PI / 4) * i / M; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
  /* with the axis 'lift' above the rim, the part that grips the wall stops at the rim: above it the other part's wall
     comes to rest when the lid is shut (otherwise the leaf would hold the lid up at the hinge) */
  if (lf > 1e-6) pts.push([-gw, 0], [-gw, -lf], [-gw - BOXH_GRIP, -lf]);
  else pts.push([-gw - BOXH_GRIP, 0]);
  return side < 0 ? pts : pts.map(([y, z]) => [-y, z]).reverse();
}
/* the axle hole of a hinge on a pin: free in every knuckle, or (pinTight, a piece of filament) tight in the outer
   knuckle(s), so the filament is pressed in there and cannot fall out while the inner knuckles turn on it freely.
   With an even number of knuckles the two outer ones belong to different parts, so only the first one is tight. */
/* recesses for a screw axle (d = ISO metric size): a counterbore for a socket or pan head at the start of the axle and
   a hex pocket for the nut at its end, so neither sticks out; the knuckles grow to keep 1 mm of wall around them */
function screwRecess(d, c) {
  const F = FASTENERS[d]; if (!F) return null;
  const hr = (F[4] + c) / 2, hd = d + 0.3, nr = (F[1] + c) / Math.sqrt(3), nd = F[3] + 0.3;
  return { d, hr, hd, nr, nd, rMin: Math.max(hr, nr) + 1.0, depth: Math.max(hd, nd) };
}
function screwRecessTool(rc, L, az) {
  const head = cylAlong([-1, 0, az], [1, 0, 0], rc.hr, rc.hd + 1);
  const nut = KK.translate(KK.extrudeProfiles([{ t: 'ngon', x: 0, y: 0, r: rc.nr, n: 6, a: 90 }], YZB, L - rc.nd, L + 1), [0, 0, az]); /* a corner up: the roof prints at 60° */
  return KK.boolean(head, nut, 'union');
}
function pinHoleTool(f, H) {
  if (f.recess && !f.pinTight) return KK.boolean(cylAlong([-1, 0, 0], [1, 0, 0], f.pinHole / 2, H.L + 2), screwRecessTool(f.recess, H.L, 0), 'union');
  const { L, N, k, c } = H;
  if (!f.pinTight) return cylAlong([-1, 0, 0], [1, 0, 0], f.pinHole / 2, L + 2);
  const xs = k + c / 2, xe = N % 2 ? (N - 1) * (k + c) - c / 2 : L + 1;
  return KK.boolean(cylAlong([-1, 0, 0], [1, 0, 0], f.pinTight / 2, L + 2), cylAlong([xs, 0, 0], [1, 0, 0], f.pinHole / 2, xe - xs), 'union');
}
function boxHingeLocal(f, G) {
  const H = hingeDims({ ...f, w: 1e3, t: 1, kind: f.pinHole ? 'screw' : 'print' }), { L, N, k, c, R } = H;
  if (G < 2 * (R + c) - 1e-6) throw new Error('Mezera mezi krabičkou a víkem musí být alespoň ' + (Math.ceil(2 * (R + c) * 10) / 10).toString().replace('.', ',') + ' mm (teď ' + (Math.round(G * 10) / 10).toString().replace('.', ',') + ' mm)');
  if (G > 30) throw new Error('Krabička a víko jsou od sebe příliš daleko (nejvýš 30 mm)');
  let A = null, B = null;
  for (let i = 0; i < N; i++) {
    const side = i % 2 ? 1 : -1, x0 = i * (k + c), pr = prismX(boxHingeSection(H, G, side, f.pinHole ? 0 : f.liftEff), x0, x0 + k);
    if (side < 0) A = A ? KK.boolean(A, pr, 'union') : pr; else B = B ? KK.boolean(B, pr, 'union') : pr;
  }
  if (f.pinHole) { const hole = pinHoleTool(f, H); return { H, A: KK.boolean(A, hole, 'subtract'), B: KK.boolean(B, hole, 'subtract') }; }
  return { H, ...hingePin(H, A, B, 0) };
}
/* ---------- flush box hinge: the knuckles sit on the rim, sunk into both walls, so nothing sticks out behind the box.
   Each knuckle is a teardrop (circle with a 45° point downwards) so it prints without supports; the other part's wall
   gets a teardrop pocket (radius + clearance) where the knuckle passes. Local frame as boxHingeLocal: rim at z = 0. */
function teardrop(r) {
  const pts = [], M = 40;
  for (let i = 0; i <= M; i++) { const a = -Math.PI / 4 + (1.5 * Math.PI) * i / M; pts.push([r * Math.cos(a), r * Math.sin(a)]); }
  pts.push([0, -r * Math.SQRT2]);
  return pts;
}
function boxHingeFlushLocal(f, G) {
  const H = hingeDims({ ...f, w: 1e3, t: 1, kind: f.pinHole ? 'screw' : 'print' }), { L, N, k, c, R } = H, gw = G / 2;
  if (gw > R - 0.6) throw new Error('Pro zapuštěný pant musí být krabička a víko blíž u sebe: mezera nejvýš ' + (Math.floor(2 * (R - 0.6) * 10) / 10).toString().replace('.', ',') + ' mm (teď ' + (Math.round(G * 10) / 10).toString().replace('.', ',') + ' mm)');
  if (G < Math.max(0.4, c) - 1e-6) throw new Error('Mezera mezi krabičkou a víkem musí být alespoň ' + Math.max(0.4, c).toString().replace('.', ',') + ' mm');
  /* the knuckle's underside is the teardrop's 45° edge run on down to its own wall, so no point of it hangs in the gap */
  const knuckle = side => { const zj = -R * Math.SQRT2 - gw, pts = [];
    for (let i = 0; i <= 40; i++) { const a = -Math.PI / 4 + (1.25 * Math.PI) * i / 40; pts.push([R * Math.cos(a), R * Math.sin(a)]); }
    pts.push([-R, zj], [-gw, zj]);
    return side < 0 ? pts : pts.map(([y, z]) => [-y, z]).reverse(); };
  /* the pocket prints tighter than drawn (a concave curve) and the knuckle a little fuller: 0.2 mm more room, otherwise the
     closed lid springs open at the front (test print) */
  const pc = c + 0.2, pocket = teardrop(R + pc);
  let A = null, B = null, cutA = null, cutB = null;
  const add = (acc, p) => (acc ? KK.boolean(acc, p, 'union') : p);
  for (let i = 0; i < N; i++) {
    const x0 = i * (k + c), kn = prismX(knuckle(i % 2 ? 1 : -1), x0, x0 + k), pk = prismX(pocket, x0 - c, x0 + k + c);
    if (i % 2) { B = add(B, kn); cutA = add(cutA, pk); } else { A = add(A, kn); cutB = add(cutB, pk); }
  }
  /* a rib on the inside of each back wall along the hinge, so the pocket does not cut through a thin wall;
     its underside slopes at 45° towards the wall, parallel to the pocket's point, so it prints without supports */
  const rc = R + pc, Wb = Math.max(rc + 1.2, gw + 0.8), zW = -rc * Math.SQRT2 + Wb - 1.7, z0 = zW - (Wb - gw);
  const rib = side => prismX([[gw, 0], [Wb, 0], [Wb, zW], [gw, z0]].map(([y, z]) => [side * y, z]), -c, L + c);
  const base = { H, A, cutA, cutB, addA: rib(-1), addB: rib(1), depth: -z0 };
  if (f.pinHole) { const hole = pinHoleTool(f, H); return { ...base, B, sock: hole, sockB: hole }; }
  const { pin, sock } = pinParts(H, 0);
  return { ...base, B: KK.boolean(B, pin, 'union'), sock };
}
/* height of a box's rim at one wall: the top of the wall's outer face (the plane where coordinate k = val). A lip standing on
   the rim inside the wall, or anything else higher up inside, does not count. */
function rimTop(polys, k, val) {
  let m = -Infinity;
  for (const q of polys) for (const v of q.v) if (Math.abs(v[k] - val) < 1e-3 && v[2] > m) m = v[2];
  return m > -Infinity ? m : KK.bbox(polys).max[2];
}
/* place the box hinge(s) from the two bodies: returns world-space tools for the box and for the lid */
function boxHingeTools(f, boxPolys, lidPolys) {
  const a = KK.bbox(boxPolys), b = KK.bbox(lidPolys);
  let ax = -1, G = -1, dir = 0;
  for (const k of [0, 1]) {
    const g1 = b.min[k] - a.max[k], g2 = a.min[k] - b.max[k];
    if (g1 > G) { G = g1; ax = k; dir = 1; }
    if (g2 > G) { G = g2; ax = k; dir = -1; }
  }
  if (G <= 0) throw new Error('Krabička a víko se překrývají, postavte je vedle sebe s mezerou');
  /* the rims are compared at the facing walls (a lip on the box or a recess in the lid may stand higher elsewhere) */
  const zR = f.zRim !== undefined ? f.zRim : rimTop(boxPolys, ax, dir > 0 ? a.max[ax] : a.min[ax]);
  if (f.zRim === undefined && Math.abs(zR - rimTop(lidPolys, ax, dir > 0 ? b.min[ax] : b.max[ax])) > 0.05) throw new Error('Krabička a víko musí mít horní hranu ve stejné výšce');
  const o = 1 - ax, s0 = Math.max(a.min[o], b.min[o]), s1 = Math.min(a.max[o], b.max[o]), span = s1 - s0, L = Number(f.len), cnt = Math.max(1, Math.min(4, Math.round(Number(f.count) || 1)));
  const sh = Number(f.shift) || 0;
  if (Math.abs(sh) > 1e-9 && (s0 + span * 0.5 / cnt + sh - L / 2 < s0 - 1e-6 || s0 + span * (cnt - 0.5) / cnt + sh + L / 2 > s1 + 1e-6)) throw new Error('Posunutý pant by přesahoval hranu');
  if (span < L * cnt + 2 * (cnt - 1)) throw new Error('Panty se nevejdou podél hrany (' + (Math.round(span * 10) / 10).toString().replace('.', ',') + ' mm)');
  if (f.style === 'hidden') throw new Error('Skrytý pant je jen pro krabičku navrženou zavřenou');
  const flush = f.style === 'flush';
  const lift0 = f.pinHole ? 0 : Math.max(0, Math.min(2, f.lift === undefined ? 0 : Number(f.lift) || 0));
  const P = flush ? boxHingeFlushLocal(f, G) : boxHingeLocal({ ...f, liftEff: lift0 }, G), H = P.H;
  /* how far below the rim the hinge reaches: the 45° web (R·√2 + G/2 + 1 mm grip), or the teardrop pocket; it must stay above the print bed */
  const need = flush ? P.depth + 1 : H.R * Math.SQRT2 + G / 2 + 1, low = Math.max(a.min[2], b.min[2]);
  if (zR - need < low - 1e-6) throw new Error('Krabička je na pant příliš nízká, potřebuje výšku alespoň ' + (Math.ceil(need * 10) / 10).toString().replace('.', ',') + ' mm');
  /* local y points from the box to the lid, local x along the edge, z up; keep it right-handed */
  const ey = [0, 0, 0]; ey[ax] = dir; const ex = [ey[1], -ey[0], 0], zA = zR;
  const mid = (dir > 0 ? a.max[ax] + b.min[ax] : b.max[ax] + a.min[ax]) / 2;
  const lift = f.pinHole ? 0 : Math.max(0, Math.min(2, f.lift === undefined ? 0 : Number(f.lift) || 0));
  const zA0 = zR, midA = (dir > 0 ? a.max[ax] + b.min[ax] : b.max[ax] + a.min[ax]) / 2;
  const fold = ax === 1 ? [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 2 * midA, 2 * zA0, 1] : [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 2 * midA, 0, 2 * zA0, 1];
  const out = { H, G, flush, lift, fold, zRim: zR };
  for (let j = 0; j < cnt; j++) {
    const cAlong = s0 + span * (j + 0.5) / cnt + sh, org = [0, 0, zA]; org[ax] = mid; org[o] = cAlong - ex[o] * L / 2;
    const m = [ex[0], ex[1], ex[2], 0, ey[0], ey[1], ey[2], 0, 0, 0, 1, 0, org[0], org[1], org[2], 1];
    /* the hinge itself sits 'lift' above the rims: a lid turned 180° about it then comes down 2 × lift above the box at the
       hinge side, so it closes onto its front edge first and nothing at the hinge (play, a slightly fat print) holds it open */
    const mL = m.slice(); mL[14] += lift;
    for (const key of ['A', 'B', 'cutA', 'cutB', 'sock', 'sockB', 'addA', 'addB']) if (P[key]) { const t = KK.transform(P[key], key === 'addA' || key === 'addB' ? m : mL); out[key] = out[key] ? out[key].concat(t) : t; }
  }
  return out;
}
/* sep: the knuckle parts stay separate bodies (the box and lid still get their pockets, ribs and pin holes) */
function applyBoxHinge(T, pb, pl, sep) {
  if (T.addA) pb = KK.boolean(pb, T.addA, 'union');
  if (T.addB) pl = KK.boolean(pl, T.addB, 'union');
  if (T.cutA) pb = KK.boolean(pb, T.cutA, 'subtract');
  if (T.cutB) pl = KK.boolean(pl, T.cutB, 'subtract');
  let pa = T.A, pB = T.B;
  if (sep) {
    if (T.sock) { pb = KK.boolean(pb, T.sock, 'subtract'); pa = KK.boolean(pa, T.sock, 'subtract'); }
    if (T.sockB) { pl = KK.boolean(pl, T.sockB, 'subtract'); pB = KK.boolean(pB, T.sockB, 'subtract'); }
    return { box: pb, lid: pl, partA: pa, partB: pB };
  }
  pb = KK.boolean(pb, pa, 'union'); pl = KK.boolean(pl, pB, 'union');
  if (T.sock) pb = KK.boolean(pb, T.sock, 'subtract');
  if (T.sockB) pl = KK.boolean(pl, T.sockB, 'subtract');
  return { box: pb, lid: pl };
}
/* ---------- living (film) hinge: box and lid stand side by side, open side up, rims at the same height, gap G between
   the facing walls. A thin strip (t, default 0.4 mm = two layers) bridges the gap flat, r = G/π below the rims, on the
   outer faces of both walls. Folding the lid 180° about the rim line turns the strip into an exact half circle of radius
   r round that line behind the shut box: the bend is spread evenly over the whole strip (strain t / 2r) instead of
   kinking at the rims. Printed flat as a bridge, its lines run across the gap, i.e. along the bend, the strongest way.
   Optional friction lip: the top of the box walls raised by h, minus the folded lid grown by the play (an octagon
   around each point), and left off along the hinge wall, where the lid's back wall swings in while closing.
   Needs a box wall thicker than the lid wall (e.g. 2.4 and 1.2 mm). Returns world-space tools, the fold matrix and
   the shut half circle (preview only). */
function flexHingeTools(f, boxPolys, lidPolys) {
  const a = KK.bbox(boxPolys), b = KK.bbox(lidPolys);
  let ax = -1, G = -1, dir = 0;
  for (const k of [0, 1]) {
    const g1 = b.min[k] - a.max[k], g2 = a.min[k] - b.max[k];
    if (g1 > G) { G = g1; ax = k; dir = 1; }
    if (g2 > G) { G = g2; ax = k; dir = -1; }
  }
  if (G <= 0) throw new Error('Krabička a víko se překrývají, postavte je vedle sebe s mezerou');
  if (G < 3) throw new Error('Mezera mezi krabičkou a víkem musí být aspoň 3 mm (doporučeno 10–15 mm)');
  if (G > 25) throw new Error('Mezera mezi krabičkou a víkem je moc velká (' + (Math.round(G * 10) / 10).toString().replace('.', ',') + ' mm), ohebný pant ji má nejvýš 25 mm, doporučeno 10–15 mm');
  const eA = dir > 0 ? a.max[ax] : a.min[ax], eB = dir > 0 ? b.min[ax] : b.max[ax];
  const zR = rimTop(boxPolys, ax, eA);
  if (Math.abs(zR - rimTop(lidPolys, ax, eB)) > 0.05) throw new Error('Krabička a víko musí mít horní hranu ve stejné výšce');
  const t = Math.max(0.2, Math.min(2, Number(f.ft) || 0.4));
  /* half circle when shut: its length π·r equals the gap, its centre line r below the rims */
  const r = G / Math.PI, zc = zR - r, z0 = zc - t / 2, z1 = zc + t / 2;
  if (z0 < Math.max(a.min[2], b.min[2]) + 0.6) throw new Error('Krabička je na ohebný pant příliš nízká (pásek je ' + (Math.round((r + t / 2) * 10) / 10).toString().replace('.', ',') + ' mm pod horní hranou); zmenšete mezeru');
  const o = 1 - ax, s0 = Math.max(a.min[o], b.min[o]), s1 = Math.min(a.max[o], b.max[o]), span = s1 - s0;
  const cnt = Math.max(1, Math.min(3, Math.round(Number(f.count) || 1)));
  /* length 0 = automatic: the whole edge less 3 mm at each end (rounded corners, the walls are full there) */
  let L = Number(f.len) || 0;
  if (!(L > 0)) L = cnt === 1 ? span - 6 : (span - 6 - 4 * (cnt - 1)) / cnt;
  if (L < 3) throw new Error('Hrana je na ohebný pant příliš krátká');
  const sh = Number(f.shift) || 0;
  if (span < L * cnt + 2 * (cnt - 1) - 1e-6) throw new Error('Pásky se nevejdou podél hrany (' + (Math.round(span * 10) / 10).toString().replace('.', ',') + ' mm)');
  if (Math.abs(sh) > 1e-9 && (s0 + span * 0.5 / cnt + sh - L / 2 < s0 - 1e-6 || s0 + span * (cnt - 0.5) / cnt + sh + L / 2 > s1 + 1e-6)) throw new Error('Posunutý pant by přesahoval hranu');
  const lo = Math.min(eA, eB), hi = Math.max(eA, eB), ov = 0.3; /* the strip reaches 0.3 mm into each wall to fuse with it */
  const blk = (lo3, hi3) => KK.translate(KK.primitive('box', { w: hi3[0] - lo3[0], d: hi3[1] - lo3[1], h: hi3[2] - lo3[2] }), [0, 1, 2].map(k => (lo3[k] + hi3[k]) / 2));
  let strip = [];
  for (let j = 0; j < cnt; j++) {
    const c = s0 + span * (j + 0.5) / cnt + sh, l3 = [0, 0, z0], h3 = [0, 0, z1];
    l3[ax] = lo - ov; h3[ax] = hi + ov; l3[o] = c - L / 2; h3[o] = c + L / 2;
    strip = strip.concat(blk(l3, h3));
  }
  /* the strip must lie on wall material at both ends, not over a hollow */
  const onWall = P => { const e = 0.05, l3 = [0, 0, z0], h3 = [0, 0, z1]; l3[o] = s0; h3[o] = s1;
    const side = (x0, x1) => { const q = l3.slice(), r = h3.slice(); q[ax] = x0; r[ax] = x1; return KK.signedVolume(KK.boolean(P, blk(q, r), 'intersect')); };
    return P === boxPolys ? side(dir > 0 ? eA - ov : eA + e, dir > 0 ? eA - e : eA + ov) : side(dir > 0 ? eB + e : eB - ov, dir > 0 ? eB + ov : eB - e); };
  /* the lid turned 180° about the rim line in the middle of the gap: where it lands when shut */
  const mid = (eA + eB) / 2;
  const fold = ax === 1 ? [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 2 * mid, 2 * zR, 1] : [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 2 * mid, 0, 2 * zR, 1];
  /* the strip when shut (preview): a half circle round the rim line at the box's back wall, bulging outwards */
  const arc = [], N = 24;
  for (let j = 0; j < cnt; j++) {
    const c = s0 + span * (j + 0.5) / cnt + sh, ya = c - L / 2, yb = c + L / 2;
    const P = (rho, k, y) => { const ph = -Math.PI / 2 + Math.PI * k / N, q = [0, 0, zR + rho * Math.sin(ph)]; q[ax] = eA + dir * rho * Math.cos(ph); q[o] = y; return q; };
    const quad = (p1, p2, p3, p4) => { const m = KK.mkPoly([p1, p2, p3, p4]); if (m) arc.push(m); };
    for (let k = 0; k < N; k++) {
      const ri = r - t / 2, ro = r + t / 2;
      quad(P(ro, k, ya), P(ro, k + 1, ya), P(ro, k + 1, yb), P(ro, k, yb));
      quad(P(ri, k, yb), P(ri, k + 1, yb), P(ri, k + 1, ya), P(ri, k, ya));
      quad(P(ri, k, ya), P(ri, k + 1, ya), P(ro, k + 1, ya), P(ro, k, ya));
      quad(P(ro, k, yb), P(ro, k + 1, yb), P(ri, k + 1, yb), P(ri, k, yb));
    }
  }
  const out = { strip, fold, arc, G, L, cnt, t, r, strain: t / (2 * r), zRim: zR, ax, dir };
  if (onWall(boxPolys) < 1e-3 || onWall(lidPolys) < 1e-3) throw new Error('Pásek nemá kde držet: stěny krabičky a víka u mezery musí být plné až ' + (Math.round((r + t / 2) * 10) / 10).toString().replace('.', ',') + ' mm pod horní hranu');
  if (f.lip) {
    const h = Math.max(0.5, Math.min(10, Number(f.liph) || 2)), c = Math.max(0, Math.min(1, f.tol === undefined ? 0.15 : Number(f.tol) || 0));
    const big = [a.max[0] - a.min[0] + 20, a.max[1] - a.min[1] + 20];
    const cx = (a.min[0] + a.max[0]) / 2, cy = (a.min[1] + a.max[1]) / 2;
    const slab = KK.translate(KK.primitive('box', { w: big[0], d: big[1], h }), [cx, cy, zR - h / 2]);
    let lip = KK.translate(KK.boolean(boxPolys, slab, 'intersect'), [0, 0, h]);
    /* leave it off along the hinge wall (5 mm in from it) */
    const q = [a.min[0] - 10, a.min[1] - 10, zR - 1], r = [a.max[0] + 10, a.max[1] + 10, zR + h + 1];
    if (dir > 0) q[ax] = eA - 5; else r[ax] = eA + 5;
    lip = KK.boolean(lip, blk(q, r), 'subtract');
    const Lf = KK.transform(lidPolys, fold), d = c / Math.SQRT2;
    for (const v of [[0, 0], [c, 0], [-c, 0], [0, c], [0, -c], [d, d], [-d, d], [d, -d], [-d, -d]]) {
      if (!lip.length) break;
      if (c === 0 && (v[0] || v[1])) continue;
      lip = KK.boolean(lip, v[0] || v[1] ? KK.translate(Lf, [v[0], v[1], 0]) : Lf, 'subtract');
    }
    if (!lip.length || KK.signedVolume(lip) < 0.5) throw new Error('Lem se nevešel: stěna krabičky musí být silnější než stěna víka (např. Skořepina 2,4 mm krabička, 1,2 mm víko)');
    out.lip = lip; out.lipH = h; out.lipC = c;
  }
  return out;
}
function applyFlexHinge(T, pb, pl) {
  let box = KK.boolean(pb, T.strip, 'union');
  if (T.lip) box = KK.boolean(box, T.lip, 'union');
  return KK.boolean(box, pl, 'union');
}
/* ---------- box hinge designed on the CLOSED box: the lid lies on the box, back walls flush. The axis is on the
   parting plane behind (or, flush, just outside) the chosen back wall; the lid is turned 180° about it, the hinge
   is built exactly as for the open pair, and then the lid is either left open beside the box (printed in one piece)
   or turned back closed (printed separately and joined by a filament pin or a screw). Because the open pair is
   made by turning the closed lid, the lid always closes onto the box exactly as it was designed. */
const CLOSED_PINS = { fil: 1.75, m2: 2, m3: 3 };
function closedHingeGeom(f, boxPolys, lidPolys) {
  const a = KK.bbox(boxPolys), b = KK.bbox(lidPolys);
  const side = f.side || '+y', k = side[1] === 'x' ? 0 : 1, sg = side[0] === '-' ? -1 : 1, o = 1 - k;
  const face = sg > 0 ? a.max[k] : a.min[k], lface = sg > 0 ? b.max[k] : b.min[k];
  /* the parting plane: the top of the box's back wall (a lip on the rim reaches up into the lid) */
  const zp = rimTop(boxPolys, k, face);
  /* the lid rests on the box rim (a latch tab may hang below the rim, so only its top half is checked) */
  if (b.min[2] > zp + 0.05 || b.max[2] < zp + 0.5) throw new Error('Víko musí ležet na krabičce (navrhněte krabičku zavřenou)');
  if (Math.abs(face - lface) > 0.05) throw new Error('Zadní stěna víka musí lícovat se zadní stěnou krabičky');
  if (Math.min(a.max[o], b.max[o]) - Math.max(a.min[o], b.min[o]) <= 0) throw new Error('Víko neleží nad krabičkou');
  const pinMode = f.join === 'pin', pinD = pinMode ? (CLOSED_PINS[f.pinKind] || 1.75) : Number(f.pin) || 3;
  /* filament: free hole 1.8 mm + clearance, pressed into the outer knuckles 2.0 mm (as the flip latch's axle); screw: d + clearance − 0.1 */
  const fil = pinMode && (f.pinKind || 'fil') === 'fil', tl = Math.max(0.2, Number(f.tol) || 0.4);
  const g = { ...f, pin: pinD, pinHole: pinMode ? (fil ? FIL_FREE + tl : pinD + tl + SCREW_FREE) : 0, pinTight: fil && f.pinTight ? FIL_PRESS : 0 };
  const rec = pinMode && !fil && f.recess ? screwRecess(pinD, tl) : null;
  if (rec) { g.recess = rec; g.rMin = rec.rMin; g.recDepth = rec.depth; }
  const H = hingeDims({ ...g, w: 1e3, t: 1, kind: pinMode ? 'screw' : 'print' });
  const d = f.style === 'flush' ? Math.max(0.2, (Number(f.gap) || 1) / 2) : H.R + H.c;
  const axc = face + sg * d;
  /* turning by 180° about the axis (along the other horizontal direction, on the parting plane) */
  const U = k === 1 ? [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 2 * axc, 2 * zp, 1] : [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 2 * axc, 0, 2 * zp, 1];
  return { g, U, zp, a, b, pinMode, H };
}
function closedHingeTools(f, boxPolys, lidPolys) {
  const { g, U, zp, a, b, pinMode } = closedHingeGeom(f, boxPolys, lidPolys);
  if (!pinMode && Math.abs((b.max[2] - zp) - (zp - a.min[2])) > 0.05) throw new Error('Pro tisk vcelku musí být víko stejně vysoké jako krabička; nižší víko připojte na kolík nebo šroub');
  const open = KK.transform(lidPolys, U);
  return { T: boxHingeTools({ ...g, kind: 'box', zRim: zp }, boxPolys, open), U, open, pinMode };
}
function closedHingeResult(f, boxPolys, lidPolys) {
  if (f.style === 'hidden') return hiddenHingeResult(f, boxPolys, lidPolys);
  const { T, U, open, pinMode } = closedHingeTools(f, boxPolys, lidPolys);
  const r = applyBoxHinge(T, boxPolys, open, f.out === 'new');
  const back = p => (p && pinMode ? KK.transform(p, U) : p);
  return { box: r.box, lid: back(r.lid), partA: r.partA, partB: back(r.partB), T, U, pinMode };
}
/* ---------- hidden box hinge (closed box, filament axle): the axis lies on the parting plane inside the back wall, far
   enough in that no knuckle reaches past the back face, so nothing sticks out of the closed box. Behind the axis the
   box's top edge and the lid's bottom edge are bevelled at HIDDEN_BEVEL° from the parting plane: the bevels close
   onto each other at 2 × HIDDEN_BEVEL° (the lid stops there and stays open). Knuckles alternate as usual (teardrops
   pointing into their own part, pockets in the other part); inside the back walls a rib carries the knuckles and,
   along the whole edge, the channel for the filament, which goes in through a side wall.
   Local frame: x along the edge, y = outward normal of the back wall (face at y = 0), z up, parting plane z = 0. */
const HIDDEN_BEVEL = 50;
function hiddenHingeResult(f, boxPolys, lidPolys) {
  const a = KK.bbox(boxPolys), b = KK.bbox(lidPolys);
  const side = f.side || '+y', k = side[1] === 'x' ? 0 : 1, sg = side[0] === '-' ? -1 : 1, o = 1 - k;
  const face = sg > 0 ? a.max[k] : a.min[k], lface = sg > 0 ? b.max[k] : b.min[k], zp = rimTop(boxPolys, k, face);
  if (b.min[2] > zp + 0.05 || b.max[2] < zp + 0.5) throw new Error('Víko musí ležet na krabičce (navrhněte krabičku zavřenou)');
  if (Math.abs(face - lface) > 0.05) throw new Error('Zadní stěna víka musí lícovat se zadní stěnou krabičky');
  const s0 = Math.max(a.min[o], b.min[o]), s1 = Math.min(a.max[o], b.max[o]), span = s1 - s0;
  if (span <= 0) throw new Error('Víko neleží nad krabičkou');
  const tl = Math.max(0.2, Number(f.tol) || 0.4), hole = FIL_FREE + tl;
  const g = { ...f, pin: CLOSED_PINS.fil, pinHole: hole, pinTight: f.pinTight ? FIL_PRESS : 0 };
  const H = hingeDims({ ...g, w: 1e3, t: 1, kind: 'screw' }), { L, N, k: kl, c, R } = H;
  const pc = c + 0.2, rc = R + pc, e = rc, tb = Math.tan(HIDDEN_BEVEL * Math.PI / 180), rh = hole / 2;
  const cnt = Math.max(1, Math.min(4, Math.round(Number(f.count) || 1))), sh = Number(f.shift) || 0;
  if (Math.abs(sh) > 1e-9 && (s0 + span * 0.5 / cnt + sh - L / 2 < s0 - 1e-6 || s0 + span * (cnt - 0.5) / cnt + sh + L / 2 > s1 + 1e-6)) throw new Error('Posunutý pant by přesahoval hranu');
  if (span < L * cnt + 2 * (cnt - 1)) throw new Error('Panty se nevejdou podél hrany (' + (Math.round(span * 10) / 10).toString().replace('.', ',') + ' mm)');
  /* rib under the knuckles: 1.2 mm round the pocket and the knuckle's point, the underside at 45° down to the back face */
  const yI = -e - rc - 1.2, zV = -Math.max(rc, R * Math.SQRT2) - 1.2, yC = -e - rh - 1.2, zC = -rh - 1.2;
  const fmt = v => (Math.ceil(v * 10) / 10).toString().replace('.', ',');
  if (zp - a.min[2] < -zV + 0.8) throw new Error('Krabička je na skrytý pant příliš nízká, potřebuje výšku alespoň ' + fmt(-zV + 0.8) + ' mm');
  if (b.max[2] - zp < -zV + 0.8) throw new Error('Víko je na skrytý pant příliš nízké, potřebuje výšku alespoň ' + fmt(-zV + 0.8) + ' mm');
  const ccw = pts => { let A = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; A += p[0] * q[1] - q[0] * p[1]; } return A < 0 ? pts.slice().reverse() : pts; };
  const flipZ = pts => ccw(pts.map(([y, z]) => [y, -z]));
  const at = pts => pts.map(([y, z]) => [y - e, z]); /* centred on the axis */
  const circle = r => { const p = []; for (let i = 0; i < 48; i++) { const t = 2 * Math.PI * i / 48; p.push([r * Math.cos(t), r * Math.sin(t)]); } return p; };
  const pr = (pts, x0, x1) => prismX(ccw(pts), x0, x1);
  const add = (acc, p) => (acc && acc.length ? KK.boolean(acc, p, 'union') : p);
  /* x along the edge: world coordinate along o times ex[o] */
  const ey = [0, 0, 0]; ey[k] = sg; const ex = [ey[1], -ey[0], 0], xs = ex[o];
  const xa = Math.min(a.min[o] * xs, a.max[o] * xs), xb = Math.max(a.min[o] * xs, a.max[o] * xs);
  const ribH = [[0, 0], [yI, 0], [yI, zV], [0, zV + yI]], ribC = [[0, 0], [yC, 0], [yC, zC], [0, zC + yC]];
  const bevel = [[-e, 0], [1, -(e + 1) * tb], [1, 0.5], [-e, 0.5]];
  let boxAdd = pr(ribC, xa, xb), lidAdd = pr(flipZ(ribC), xa, xb), boxCut = pr(bevel, xa - 1, xb + 1), lidCut = pr(flipZ(bevel), xa - 1, xb + 1);
  let kA = null, kB = null, holes = null;
  const spans = [];
  for (let j = 0; j < cnt; j++) {
    const x0h = (s0 + span * (j + 0.5) / cnt + sh) * xs - L / 2;
    spans.push([x0h, x0h + L]);
    boxAdd = add(boxAdd, pr(ribH, x0h - c, x0h + L + c)); lidAdd = add(lidAdd, pr(flipZ(ribH), x0h - c, x0h + L + c));
    for (let i = 0; i < N; i++) {
      const x0 = x0h + i * (kl + c), pk = pr(at(circle(rc)), x0 - c, x0 + kl + c);
      if (i % 2) { kB = add(kB, pr(flipZ(at(teardrop(R))), x0, x0 + kl)); boxCut = add(boxCut, pk); }
      else { kA = add(kA, pr(at(teardrop(R)), x0, x0 + kl)); lidCut = add(lidCut, pk); }
    }
    holes = add(holes, KK.translate(pinHoleTool(g, H), [x0h, -e, 0]));
  }
  /* the filament channel between the hinges and out through both side walls */
  spans.sort((p, q) => p[0] - q[0]);
  let x = xa - 1;
  for (const [p0, p1] of spans) { if (p0 > x + 1e-6) holes = add(holes, cylAlong([x, -e, 0], [1, 0, 0], rh, p0 - x)); x = p1; }
  holes = add(holes, cylAlong([x, -e, 0], [1, 0, 0], rh, xb + 1 - x));
  const org = [0, 0, zp]; org[k] = face;
  const M = [ex[0], ex[1], ex[2], 0, ey[0], ey[1], ey[2], 0, 0, 0, 1, 0, org[0], org[1], org[2], 1], W = p => KK.transform(p, M);
  /* the ribs stay within the parts' height */
  const blk = (z0, z1) => KK.translate(KK.primitive('box', { w: a.max[0] - a.min[0] + 40, d: a.max[1] - a.min[1] + 40, h: z1 - z0 }), [(a.min[0] + a.max[0]) / 2, (a.min[1] + a.max[1]) / 2, (z0 + z1) / 2]);
  let box = KK.boolean(boxPolys, KK.boolean(W(boxAdd), blk(a.min[2], zp), 'intersect'), 'union');
  let lid = KK.boolean(lidPolys, KK.boolean(W(lidAdd), blk(zp, b.max[2]), 'intersect'), 'union');
  box = KK.boolean(box, W(boxCut), 'subtract'); lid = KK.boolean(lid, W(lidCut), 'subtract');
  const hw = W(holes);
  let pA = KK.boolean(W(kA), hw, 'subtract'), pB = KK.boolean(W(kB), hw, 'subtract');
  box = KK.boolean(box, hw, 'subtract'); lid = KK.boolean(lid, hw, 'subtract');
  const sep = f.out === 'new';
  if (!sep) { box = KK.boolean(box, pA, 'union'); lid = KK.boolean(lid, pB, 'union'); }
  /* the lid's turn about the axis (for the simulation): 180° on the parting plane */
  const axc = face - sg * e;
  const U = k === 1 ? [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 2 * axc, 2 * zp, 1] : [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 2 * axc, 0, 2 * zp, 1];
  return { box, lid, partA: sep ? pA : undefined, partB: sep ? pB : undefined, T: { H, G: 0, lift: 0, zRim: zp }, U, pinMode: true, hidden: true, maxAngle: 2 * HIDDEN_BEVEL, filLen: Math.round(xb - xa) };
}
/* ---------- latch for a box designed closed (lid lying on the box). Local frame: u = outward normal of the chosen wall
   (wall face at u = 0), x along the edge, z up with the parting plane at z = 0 (box below, lid above).
   'out'  (on the wall): a springy tab hangs from the lid over the box wall; its hook snaps under a ridge on the box.
   'flush' (hidden): a springy lip hangs from the lid inside the box; its bump snaps into a groove in the box wall.
   Every overhang is 45° both for the box (printed upright) and for the lid (printed upside down). */
/* the latch's length below the parting plane: f.len when set (not below the shortest that works), else the default */
function latchLenOf(f, def, min) {
  const v = Number(f.len);
  if (!(f.len !== undefined && f.len !== null && f.len !== '' && v > 0)) return def;
  if (v < min - 1e-6) throw new Error('Západka je příliš krátká, nejméně ' + (Math.ceil(min * 10) / 10).toString().replace('.', ',') + ' mm');
  if (v > 200) throw new Error('Západka je příliš dlouhá (nejvýš 200 mm)');
  return v;
}
function latchParts(f) {
  const c = Math.max(0.1, Math.min(1, Number(f.tol) || 0.4)), W = Math.max(4, Number(f.width) || 12), flush = f.style === 'flush';
  const h = flush ? 0.6 : 1.0, t = flush ? 1.2 : 1.6, wall = Math.max(0.8, Number(f.wall) || 2);
  let box = [], lid = [], cut = [];
  if (!flush) {
    /* snug: the hook's upper face lies on the ridge's lower face (0.05 mm apart, so the faces never touch in the model): the closed lid has no play */
    /* length (parting plane to the tab's end): by default the ridge 4 mm below the rim; f.len moves the ridge with it */
    const dh = f.snug ? -h + c - SNUG_GAP : -h - c * (Math.SQRT2 - 1), dlt = dh - h - 1.5, lenDef = 4 - dlt, lenMin = 2.4 - dlt;
    const len = latchLenOf(f, lenDef, lenMin);
    const zr = -len - dlt, zh = zr + dh, zb = zh - h - 1.5, ui = c + h, uo = ui + t;
    box = [[[0, zr - h], [h, zr], [0, zr + h], [-0.8, zr + h + 0.8], [-0.8, zr - h - 0.8]]]; /* ridge (grips 0.8 into the wall) */
    lid = [[[ui, zb], [uo, zb], [uo, 0], [ui, 0]],                                              /* tab */
      [[ui + 0.01, zh - h], [ui + 0.01, zh + h], [c, zh]],                                      /* hook (apex c from the wall) */
      [[-0.8, 0], [uo, 0], [-0.8, uo + 0.8]]];                                                  /* 45° bracket into the lid wall */
    return { W, box, lid, cut, depth: -zb, zb, len: -zb, lenDef, lenMin };
  }
  const Hl = latchLenOf(f, 5, 3.5), ui = -(wall + c + t), uo = -(wall + c), zg = -Hl + 1.8;
  lid = [[[ui, -Hl], [uo, -Hl], [uo, 0], [ui, 0]],                                              /* lip inside the box */
    [[uo - 0.01, zg - h], [uo + h, zg], [uo - 0.01, zg + h]],                                    /* bump, 45° both ways */
    [[-wall + 0.8, 0], [ui, 0], [-wall + 0.8, (-wall + 0.8) - ui]]];                             /* 45° bracket to the lid's inner wall */
  const gz = f.snug ? SNUG_GAP - 2 * c : 0; /* snug: the groove's upper face meets the bump's, no play upwards */
  cut = [[[-wall - 0.01, zg - h - c + gz], [-wall + h + c, zg + gz], [-wall - 0.01, zg + h + c + gz]]];          /* groove in the box wall */
  return { W, box, lid, cut, depth: Hl, len: Hl, lenDef: 5, lenMin: 3.5 };
}
/* rotary latch: a lever turning on an axle (screw or a piece of filament) in the LID wall hangs down over the box;
   a notch at its lower end hooks under a stud on the box, so the lid cannot lift. Swung aside (90°) it lies on the lid
   and the lid opens. 'rot' sits on the wall, 'rotflush' sits in a pocket level with the wall. The lever is a separate
   body (print it flat). Local frame as latchParts: u out of the wall, x along the edge, z up, parting plane z = 0. */
function prismU(profiles, u0, u1) { return KK.extrudeProfiles(profiles, { o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] }, -u1, -u0); }
function rotLatchLocal(f) {
  const c = Math.max(0.1, Math.min(1, Number(f.tol) || 0.4)), flush = f.style === 'rotflush', wall = Math.max(0.8, Number(f.wall) || 2);
  const Lv = Math.max(10, Number(f.lever) || 16), wv = Math.max(5, Math.min(Lv / 2, Number(f.width) || 7)), tv = flush ? 1.6 : 2;
  /* lever: free on the axle; wall: M3 self-tapping / 1.75 mm filament pressed in (sizes from the hole test print) */
  const screw = f.axle !== 'fil', hole = screw ? (3 + c + SCREW_FREE) / 2 : (FIL_FREE + c) / 2, pilot = screw ? M3_TAP / 2 : FIL_PRESS / 2;
  const rs = 1.6, ec = rs + c + 1.6, L = Lv - wv, pz = L - ec, reach = L + wv / 2;
  if (flush && wall < tv + 0.3 + 0.8) throw new Error('Pro zapuštěnou otočnou západku musí mít stěna alespoň ' + (Math.ceil((tv + 1.1) * 10) / 10).toString().replace('.', ',') + ' mm (jinak zvolte otočnou na stěně)');
  if (pz < wv / 2 + 0.5) throw new Error('Páčka je příliš krátká');
  /* the lever hanging down (a = 0) or swung towards -x by a degrees */
  const slot = (a, ext) => { const r = a * Math.PI / 180; return { t: 'slot', x1: 0, y1: pz, x2: -Math.sin(r) * L, y2: pz - Math.cos(r) * L, w: wv + 2 * ext }; };
  const u0 = flush ? -tv - 0.1 : c, u1 = u0 + tv, floorU = flush ? -tv - 0.3 : 0;
  /* the notch: the path of the stud seen from the lever while the lever end swings towards -x (it rises on an arc
     about the axle), widened by the clearance; it opens at the lever's +x edge */
  const tMax = Math.asin(Math.min(1, (wv / 2 + rs + c + 0.6) / L)), pathPts = [];
  for (let i = 0; i <= 8; i++) { const t = tMax * i / 8; pathPts.push([L * Math.sin(t), pz - L * Math.cos(t)]); }
  const R0 = rs + c, outline = [];
  for (const [x, z] of pathPts) outline.push([x - R0 * Math.cos(Math.atan2(z - pz, x)), z - R0 * Math.sin(Math.atan2(z - pz, x))]);
  for (const [x, z] of pathPts.slice().reverse()) outline.push([x + R0 * Math.cos(Math.atan2(z - pz, x)), z + R0 * Math.sin(Math.atan2(z - pz, x))]);
  let lever = prismU([slot(0, 0), { t: 'circle', x: 0, y: pz, r: hole }], u0, u1);
  let notchP = prismU([{ t: 'circle', x: 0, y: -ec, r: R0 }], u0 - 1, u1 + 1);
  notchP = KK.boolean(notchP, prismU([{ pts: outline, closed: true }], u0 - 1, u1 + 1), 'union');
  notchP = KK.boolean(notchP, prismU([{ t: 'circle', x: pathPts[8][0], y: pathPts[8][1], r: R0 }], u0 - 1, u1 + 1), 'union');
  lever = KK.boolean(lever, notchP, 'subtract');
  /* stud on the box (grips 0.8 into the wall or the pocket floor), level with the lever face */
  const stud = prismU([{ t: 'circle', x: 0, y: -ec, r: rs }], floorU - 0.8, u1);
  /* axle: pilot hole through the lid wall into a 45° boss on the inside */
  const rb1 = pilot + 1.2, rb0 = rb1 + 2.5;
  const boss = KK.transform(KK.translate(KK.primitive('cone', { r: rb0, rt: rb1, h: 2.5 }), [0, 0, 1.25]), frameMatrix([0, -wall + 0.01, pz], [0, -1, 0]));
  let lidCut = KK.transform(KK.translate(KK.primitive('cylinder', { r: pilot, h: wall + 3.5 }), [0, 0, (wall + 3.5) / 2]), frameMatrix([0, floorU + 0.5, pz], [0, -1, 0]));
  let boxCut = null;
  if (flush) {
    const pts = [[0, pz]]; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI / 2; pts.push([-Math.sin(a) * (reach + c), pz - Math.cos(a) * (reach + c)]); }
    let pk = KK.boolean(prismU([slot(0, c)], floorU, 0.5), prismU([slot(90, c)], floorU, 0.5), 'union');
    pk = KK.boolean(pk, prismU([{ pts, closed: true }], floorU, 0.5), 'union');
    lidCut = KK.boolean(lidCut, pk, 'union'); boxCut = pk;
  }
  /* centre the swept area (from x = -reach to wv/2) on the chosen place */
  const dx = (reach - wv / 2) / 2, mv = p => (p ? KK.translate(p, [dx, 0, 0]) : p);
  return { lever: mv(lever), pivot: { p: [dx, 0, pz], d: [0, 1, 0], a: 90 }, boxAdd: mv(stud), lidAdd: mv(boss), boxCut: mv(boxCut), lidCut: mv(lidCut), W: reach + wv / 2 + 1, depth: ec + rs + c + 1, ov: pz + wv / 2 + 1.5 };
}
/* flip latch (like a spring latch on the wall, but the tab turns on an axle): a flap hangs on an axle in two lugs of the
   LID; it flips from the top down and its hook goes under a ridge on the box. The ridge's underside is undercut, so a
   pull on the lid presses the hook towards the wall (self-locking); it opens by pulling the flap's lower edge outwards.
   'flip' sits on the wall (axle: M3 screw or filament pushed through the lugs); 'flipflush' sits in a pocket level with
   the wall (filament fixed in the flap clicks into slots in the pocket ends; a bulge inside backs the pocket).
   The flap is a separate body, printed lying on its outer face. Local frame as latchParts. */
/* holes with a horizontal axis print slightly oval; from the user's test print (clearance 0.3): filament pressed in 2.0 mm,
   filament free 2.1 mm (1.8 + clearance), screw free d + clearance − 0.1 (M3: 3.2 mm) */
const FIL_PRESS = 2.0, FIL_FREE = 1.8, SCREW_FREE = -0.1, M3_TAP = 2.8;
/* the small lugs and the flap's knuckle print tighter than the test blocks (in the test boxes filament passed none of
   them), so the latch's filament holes get more: pressed in 2.15 mm, free 2.0 mm + clearance (2.3 mm) */
const LATCH_FIL_PRESS = 2.15, LATCH_FIL_FREE = 2.0;
/* snug latch (lid without play): the hook stays 0.05 mm below the ridge, so the faces never touch in the model
   (0.2 mm was tried, but the lid held open at the front in the test print was caused by the hinge, not by the latch) */
const SNUG_GAP = 0.05; /* M3 self-tapping: 2.5 too tight, 2.6 tight (lug could crack), 3.2 free */
function flipLatchLocal(f) {
  const c = Math.max(0.1, Math.min(1, Number(f.tol) || 0.4)), flush = f.style === 'flipflush', wall = Math.max(0.8, Number(f.wall) || 2);
  const W = Math.max(10, Number(f.width) || 14), inPlace = !flush && f.axle === 'print', screw = !flush && !inPlace && f.axle !== 'fil';
  /* filament holes (horizontal axis): pressed in 2.0 mm, turning freely 1.8 mm + clearance */
  const pressR = LATCH_FIL_PRESS / 2, freeR = (LATCH_FIL_FREE + c) / 2;
  const knH = flush ? pressR : screw ? (3 + c + SCREW_FREE) / 2 : freeR;        /* hole in the flap: filament pressed or glued in / free on the screw or filament */
  const lugH = flush ? freeR : screw ? M3_TAP / 2 : pressR;      /* hole in the lugs: free (snap slot) / M3 pilot / filament press fit */
  const rk = inPlace ? 3 : Math.max(knH, lugH) + 1.2, lw = screw || inPlace ? 3 : 2.5, h = 1.5, s = Math.tan(30 * Math.PI / 180);
  const ui = h + c, uA = c + rk, uo = uA + rk, zA = rk + 0.4;
  /* ridge low enough that the arc of the hook is flatter than the undercut (self-locking) */
  const Lmin = Math.max(8, (uA - (c + h) / 2) / (0.5 * s));
  /* snug: the hook's top lies on the ridge's undercut (the arc is flatter, so it slides in and touches only at the end) */
  const gv = f.snug ? SNUG_GAP : c;
  /* length below the parting plane = L + K (L = axle to ridge); a longer flap only moves the ridge down (not printed in place,
     where the lid's height sets it) */
  const tip = inPlace ? 2.0 : 1.2, K = -zA - c + s * c + gv + 1.6 + (uo - tip - c), lenDef = Lmin + K;
  /* printed in place the flap reaches down to the bed (the lid's top): the ridge and the hook move down with it, so the hook
     stays at the flap's lower end like on the other flip latches */
  const L = inPlace ? Math.max(Lmin, (Number(f._hl) || 0) - 2 * zA - K) : latchLenOf(f, lenDef, lenDef) - K, zr = zA + c - L;
  const zh = zr - s * c - gv, xf = W / 2 - lw - c - (flush ? 0.2 : 0); /* flush: 0.2 mm more room in the pocket ends (the flap prints lying, its edges spread a little) */
  /* below the hook the flap's inner face runs on along the hook's 45° underside straight to the end of the flap, which is
     a flat tip (thicker when the flap is printed in place, where the tip is the foot it stands on): a fingertip gets behind
     it, and the hook and the bevel are one line */
  let zbot = zh - 1.6 - (uo - tip - c);
  if (xf < 3) throw new Error('Západka je příliš úzká');
  /* printed in place: the flap is printed turned up 180° along the lid wall (the lid prints upside down), standing on
     the bed with its end, so it is lengthened to reach the lid's top exactly */
  if (inPlace) {
    const Hl = Number(f._hl) || 0, need = 2 * zA - zbot;
    if (Hl < need - 1e-6) throw new Error('Víko je na tisk jazýčku vcelku příliš nízké, potřebuje výšku alespoň ' + (Math.ceil(need * 10) / 10).toString().replace('.', ',') + ' mm (jinak zvolte osu ze šroubu nebo filamentu)');
    zbot = 2 * zA - Hl;
  }
  let flap = KK.extrudeProfiles([{ pts: [[ui, zbot], [uo, zbot], [uo, zA], [ui, zA]], closed: true }, { t: 'circle', x: uA, y: zA, r: rk }], YZB, -xf, xf);
  /* the hook is narrower than the ridge: at both ends of the ridge a 45° gusset carries its undercut while printing
     (the box prints standing, so the undercut alone would start in the air), and the layers bridge between the gussets */
  const gw = 1.2, xh = xf - gw - c;
  if (xh < 2) throw new Error('Západka je příliš úzká');
  flap = KK.boolean(flap, prismX([[ui + 0.02, zr - s * ui - gv], [c, zh], [c, zh - 1.6], [ui + 0.02, zh - 1.6 - (ui - c)]], -xh, xh), 'union');
  /* the line from the hook's tip to the inner edge of the flat end: 45° (printed in place it is steeper, the flap reaching
     down to the bed; the hook's underside is then filled out to the same line, so it stays one straight face) */
  const m = (zh - 1.6 - zbot) / (uo - tip - c), zl = u => zh - 1.6 - (u - c) * m;
  if (m > 1 + 1e-9) flap = KK.boolean(flap, prismX([[c, zh - 1.6], [ui + 0.02, zh - 1.6 - (ui - c)], [ui + 0.02, zl(ui + 0.02)]], -xh, xh), 'union');
  flap = KK.boolean(flap, prismX([[ui - 0.01, zl(ui - 0.01)], [ui - 0.01, zbot - 0.01], [uo - tip, zbot - 0.01], [uo - tip, zbot]], -xf - 0.1, xf + 0.1), 'subtract');
  /* axle: printed cone pins (45°) on the lugs in cone sockets of the knuckle, or a through hole for a screw or filament */
  const x0 = W / 2 - lw, rb = rk - 1.4, rt = 0.4, C2 = c * Math.SQRT2;
  if (inPlace) for (const sgn of [1, -1]) flap = KK.boolean(flap, coneX([sgn * (x0 + 0.5), uA, zA], [-sgn, 0, 0], rb + C2 + 0.5, rt, rb + C2 + 0.5 - rt), 'subtract');
  else flap = KK.boolean(flap, KK.extrudeProfiles([{ t: 'circle', x: uA, y: zA, r: knH }], YZB, -xf - 1, xf + 1), 'subtract');
  let ridge = prismX([[-0.8, zr + 0.8 * s], [h, zr - s * h], [h, zr + 0.4], [-0.8, zr + 0.4 + h + 0.8]], -xf, xf);
  const zlow = zr - s * h, gus = [[-0.8, zlow - h - 0.8], [h, zlow], [h, zlow + 0.01], [-0.8, zr + 0.8 * s]];
  for (const sg of [1, -1]) ridge = KK.boolean(ridge, prismX(gus, sg > 0 ? xf - gw : -xf, sg > 0 ? xf : -xf + gw), 'union');
  const hx = flush ? W / 2 : W / 2 + 0.5, hole = inPlace ? null : KK.extrudeProfiles([{ t: 'circle', x: uA, y: zA, r: lugH }], YZB, -hx, hx);
  let boxAdd = ridge, lidAdd = null, boxCut = null, lidCut = hole;
  const zTop = zA + rk + c;
  if (!flush) {
    const lug = KK.extrudeProfiles([{ pts: [[-0.8, zA - rk], [uA, zA - rk], [uo, zA], [-0.8, zA + uo + 0.8]], closed: true }, { t: 'circle', x: uA, y: zA, r: rk }], YZB, -W / 2, -W / 2 + lw);
    lidAdd = KK.boolean(lug, KK.translate(lug, [W - lw, 0, 0]), 'union');
    if (inPlace) for (const sgn of [1, -1]) lidAdd = KK.boolean(lidAdd, coneX([sgn * (x0 + 0.3), uA, zA], [-sgn, 0, 0], rb + 0.3, rt, rb + 0.3 - rt), 'union');
  } else {
    /* the pocket ends act as lugs: a slot (narrower than the filament) lets the axle click in from outside */
    /* below the flap a finger recess (its floor falls 45° outwards, so it prints) to get behind the flap and lift it */
    const F = uo + 0.5;
    const pkB = KK.boolean(prismX([[-0.01, zbot - c], [uo + 0.5, zbot - c], [uo + 0.5, 0.01], [-0.01, 0.01]], -(W / 2 - lw), W / 2 - lw),
      prismX([[-0.01, zbot - c + 0.01], [uo + 0.5, zbot - c - F], [uo + 0.5, zbot - c + 0.01]], -(W / 2 - lw), W / 2 - lw), 'union');
    const pkL = prismX([[-0.01, -0.5], [uo + 0.5, -0.5], [uo + 0.5, zTop], [-0.01, zTop]], -(W / 2 - lw), W / 2 - lw);
    const slotC = prismX([[uA, zA - 0.8], [uo + 0.5, zA - 0.8], [uo + 0.5, zA + 0.8], [uA, zA + 0.8]], -hx, hx); /* 1.6 mm: the 1.75 filament clicks through */
    boxCut = pkB; lidCut = KK.boolean(KK.boolean(pkL, hole, 'union'), slotC, 'union');
    const d = -uo, mv = p => (p ? KK.translate(p, [0, d, 0]) : p);
    boxAdd = mv(boxAdd); boxCut = mv(boxCut); lidCut = mv(lidCut);
    /* backing bulge on the inside where the wall is thinner than the pocket (45° towards the wall for printing) */
    const fl = d - 1, wi = -wall + 0.3, dep = wi - fl;
    if (dep > 0) {
      boxAdd = KK.boolean(boxAdd, KK.boolean(prismX([[wi, 0], [fl, 0], [fl, zbot - c - 1], [wi, zbot - c - 1 - dep]], -W / 2 - 1, W / 2 + 1), boxCut, 'subtract'), 'union');
      /* the recess goes deeper than the pocket floor only at its top, so the bulge above already backs it */
      lidAdd = prismX([[wi, 0], [fl, 0], [fl, zTop + 1], [wi, zTop + 1 + dep]], -W / 2 - 1, W / 2 + 1);
    }
    return { lever: mv(flap), pivot: { p: [0, uA + d, zA], d: [1, 0, 0], a: 90 } /* swung out level; further its end meets the lid wall above the pocket */, boxAdd, lidAdd, boxCut, lidCut, W: W + 2, depth: -zbot + c + 2 + Math.max(0, dep) + 1, ov: zTop + 1 + Math.max(0, dep), len: -zbot, lenDef, lenMin: lenDef };
  }
  if (inPlace) {
    /* stored as printed: turned 180° about the axle (rest), lying along the lid wall */
    const T = [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, -1, 0, 0, 2 * uA, 2 * zA, 1];
    return { lever: KK.transform(flap, T), pivot: { p: [0, uA, zA], d: [1, 0, 0], a: 150, rest: 180 }, boxAdd, lidAdd, boxCut, lidCut, W, depth: -zbot + 1, ov: zA + uo + 1, len: -zbot, lenDef, lenMin: lenDef };
  }
  return { lever: flap, pivot: { p: [0, uA, zA], d: [1, 0, 0], a: 150 }, boxAdd, lidAdd, boxCut, lidCut, W, depth: -zbot + 1, ov: zA + uo + 1, len: -zbot, lenDef, lenMin: lenDef };
}
function latchTools(f, boxPolys, lidPolys, zRim) {
  /* the parting plane: the box rim (hinge knuckles of a box hinge may stand above it, so the hinge passes it on) */
  const a = KK.bbox(boxPolys), b = KK.bbox(lidPolys);
  const side = f.side || '-y', k = side[1] === 'x' ? 0 : 1, sg = side[0] === '-' ? -1 : 1, o = 1 - k;
  const face = sg > 0 ? a.max[k] : a.min[k], zp = zRim !== undefined ? zRim : rimTop(boxPolys, k, face);
  if (b.min[2] > zp + 0.05 || b.max[2] < zp + 0.5) throw new Error('Víko musí ležet na krabičce (zavřená krabička)');
  const s0 = Math.max(a.min[o], b.min[o]), s1 = Math.min(a.max[o], b.max[o]), cnt = Math.max(1, Math.min(3, Math.round(Number(f.count) || 1))), sh = Number(f.shift) || 0;
  const flip = f.style === 'flip' || f.style === 'flipflush', rot = flip || f.style === 'rot' || f.style === 'rotflush';
  const P = flip ? flipLatchLocal({ ...f, _hl: b.max[2] - zp }) : rot ? rotLatchLocal(f) : latchParts(f);
  const Wx = P.W;
  if (s1 - s0 < Wx * cnt + 2) throw new Error('Západka se nevejde podél hrany');
  if (zp - a.min[2] < P.depth + 1) throw new Error('Krabička je na západku příliš nízká');
  if (rot && b.max[2] - zp < P.ov) throw new Error(flip ? 'Víko je na sklopnou západku příliš nízké' : 'Víko je na páčku příliš nízké, zkraťte páčku');
  const eu = [0, 0, 0]; eu[k] = sg; const ex = KK.cross(eu, [0, 0, 1]);
  const out = { box: null, lid: null, cut: null, cutLid: null, lever: null, levers: [] };
  const put = (key, polys) => { out[key] = out[key] ? (key === 'lever' ? out[key].concat(polys) : KK.boolean(out[key], polys, 'union')) : polys; };
  for (let j = 0; j < cnt; j++) {
    const cAlong = s0 + (s1 - s0) * (j + 0.5) / cnt + sh, org = [0, 0, zp]; org[k] = face; org[o] = cAlong;
    if (cAlong - Wx / 2 < s0 - 1e-6 || cAlong + Wx / 2 > s1 + 1e-6) throw new Error('Posunutá západka by přesahovala hranu');
    const m = [ex[0], ex[1], ex[2], 0, eu[0], eu[1], eu[2], 0, 0, 0, 1, 0, org[0], org[1], org[2], 1];
    if (rot) {
      if (P.boxAdd) put('box', KK.transform(P.boxAdd, m)); if (P.boxCut) put('cut', KK.transform(P.boxCut, m));
      if (P.lidAdd) put('lid', KK.transform(P.lidAdd, m));
      if (P.lidCut) put('cutLid', KK.transform(P.lidCut, m)); put('lever', KK.transform(P.lever, m));
      const tp = q => [m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12], m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13], m[2] * q[0] + m[6] * q[1] + m[10] * q[2] + m[14]];
      const pv = P.pivot, td = q => [m[0] * q[0] + m[4] * q[1] + m[8] * q[2], m[1] * q[0] + m[5] * q[1] + m[9] * q[2], m[2] * q[0] + m[6] * q[1] + m[10] * q[2]];
      out.levers.push({ polys: KK.transform(P.lever, m), pivot: { p: tp(pv.p), d: td(pv.d), a: pv.a, rest: pv.rest || 0 } });
    } else {
      for (const L of P.box) put('box', KK.transform(prismX(L, -P.W / 2, P.W / 2), m));
      for (const L of P.lid) put('lid', KK.transform(prismX(L, -P.W / 2, P.W / 2), m));
      for (const L of P.cut) put('cut', KK.transform(prismX(L, -P.W / 2 - 0.5, P.W / 2 + 0.5), m));
    }
  }
  return out;
}
/* length of the latch below the parting plane: the value used, the default and the shortest allowed (none for a lever
   or a flap printed in place, whose length the lever setting or the lid's height decides) */
function latchLen(f) {
  if (f.style === 'rot' || f.style === 'rotflush' || (f.style === 'flip' && f.axle === 'print')) return null;
  const P = f.style === 'flip' || f.style === 'flipflush' ? flipLatchLocal({ ...f, len: null }) : latchParts({ ...f, len: null });
  const v = Number(f.len), set = f.len !== undefined && f.len !== null && f.len !== '' && v > 0;
  return { len: set ? v : P.lenDef, lenDef: P.lenDef, lenMin: P.lenMin, set };
}
/* the latch on a box and lid; when the lid lies open beside the box (a hinge printed in one piece turned it over), the
   lid is folded shut for the latch and opened again afterwards */
function latchApply(f, bx, ld) {
  const sd = f.side || '-y', sk0 = sd[1] === 'x' ? 0 : 1, bbB = KK.bbox(bx.polys);
  const zp = ld.swing ? ld.swing.zp : rimTop(bx.polys, sk0, sd[0] === '-' ? bbB.min[sk0] : bbB.max[sk0]), lb = KK.bbox(ld.polys), onBox = lb.min[2] <= zp + 0.05 && lb.max[2] >= zp + 0.5;
  const fold = ld.fold || null; /* a lid with fold is stored open (turned over by a box hinge) */
  const lidP = fold ? KK.transform(ld.polys, fold) : ld.polys;
  if (!fold && !onBox) throw new Error('Víko musí ležet na krabičce, nebo být připojené pantem krabičky (tisk vcelku)');
  const T = latchTools(f, bx.polys, lidP, ld.swing ? ld.swing.zp : undefined), sep = f.out === 'new', back = p => (p && fold ? KK.transform(p, fold) : p);
  let pb = bx.polys, pl = lidP;
  if (T.cut) pb = KK.boolean(pb, T.cut, 'subtract');
  if (T.box && !sep) pb = KK.boolean(pb, T.box, 'union');
  if (T.lid && !sep) pl = KK.boolean(pl, T.lid, 'union');
  if (T.cutLid) pl = KK.boolean(pl, T.cutLid, 'subtract'); /* after the boss, so the axle hole goes through it */
  return { box: pb, lid: back(pl), partBox: sep ? T.box : null, partLid: sep ? back(T.lid) : null, lever: T.lever, levers: T.levers, T, fold, preview: [].concat(T.box || [], T.lid ? back(T.lid) : [], ...(T.levers || []).map(L => (L.pivot.rest ? back(L.polys) : L.polys))), previewCut: [].concat(T.cut || [], T.cutLid ? back(T.cutLid) : []) };
}
function toolForHinge(f) {
  const { A, B } = hingeParts(f), part = f.part || 'both';
  const polys = part === 'a' ? A : part === 'b' ? B : A.concat(B);
  /* the hinge is modelled centred on its axis: x from -L/2, axis at y = 0, lying on z = 0 */
  const L = Number(f.len), pos = (f.pos || [0, 0, 0]).map(Number), rz = Number(f.rot) || 0;
  return KK.transform(KK.translate(polys, [-L / 2, 0, 0]), eulerMatrix([0, 0, 0], pos, [0, 0, rz]));
}
/* ---------- text as a solid: the letters of a text (all the sketch text settings) extruded on a plane or a planar face.
   f: { s, h, bold, sp, ws, sl, lh, arc, al, mir, a, depth, n (plane normal), p (anchor on the first line's baseline),
        onFace (on a body's face: embossed slightly into it / engraved from it), op } */
/* ---------- 3D text (Text) ----------
   f: { s, h, depth, font, bold, al, sp, ws, a, sl, lh, arc, mir, cf, kern, tv, op, into, p, n, ud, cyl }
   tv 2 (texts made since Beta 2.84): cf centres on the capital-letter band (an arc on its centre), arcs are spaced at half
   the letter height. ud: the reading direction on a flat face (follows the face's long edge). cyl: {c, ax, r, internal, sag}:
   the text is wrapped round that cylinder (ax = the letters' up), anchored at p. */
function textFrame(f) {
  const n = KK.vnorm(f.n || [0, 0, 1]), p = (f.p || [0, 0, 0]).map(Number);
  if (Array.isArray(f.ud)) {
    const u0 = KK.vsub(f.ud, KK.vmul(n, KK.vdot(n, f.ud)));
    if (KK.vlen(u0) > 1e-6) { const u = KK.vnorm(u0); return { o: p, u, v: KK.cross(n, u), n }; }
  }
  const B0 = basisFromPlane(n, KK.vdot(n, p));
  return { o: p, u: B0.u, v: B0.v, n };
}
function textEnt(f) {
  const e = { t: 'text', s: String(f.s), x: 0, y: 0, h: Number(f.h), a: Number(f.a) || 0, bold: f.bold !== false, font: f.font, sp: f.sp, ws: f.ws, sl: f.sl, lh: f.lh, arc: f.arc, al: f.al, mir: f.mir };
  if (f.kern) e.kern = true;
  if (Number(f.tv) >= 2 || f.cyl) { e.tv = 2; if (f.cf || f.cyl) e.cc = true; }
  return e;
}
/* the text's loops in its own plane (mm, the anchor at 0,0), as laid out by the feature (old texts: centred on the outline) */
function textLoops2D(f) {
  const e = textEnt(f);
  let G = skicaTextGlyphs(e);
  if (f.cf && !e.cc) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const g of G) for (const l of g) for (const [x, y] of l) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 > x0) { const dx = -(x0 + x1) / 2, dy = -(y0 + y1) / 2; G = G.map(g => g.map(l => l.map(([x, y]) => [x + dx, y + dy]))); }
  }
  return G;
}
/* letters → profiles (an outline, CCW, with its holes, CW), each letter on its own; bb = the outline's box */
function textRegions(G) {
  const out = [];
  for (const g of G) {
    const L = g.map(pts => ({ pts, a: KK.area2D(pts) })).filter(l => Math.abs(l.a) > 1e-8);
    for (const A of L) A.par = L.filter(B => B !== A && Math.abs(B.a) > Math.abs(A.a) && A.pts.every(q => KK.inPoly2D(q, B.pts))).sort((s, t) => Math.abs(s.a) - Math.abs(t.a));
    for (const A of L) {
      if (A.par.length % 2) continue;
      const pts = A.a > 0 ? A.pts : A.pts.slice().reverse();
      const holes = L.filter(C => C.par[0] === A).map(C => (C.a < 0 ? C.pts : C.pts.slice().reverse()));
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      out.push({ pts, holes, bb: [x0, y0, x1, y1] });
    }
  }
  return out;
}
/* do two profiles overlap (their outlines cross, or one lies in the other's material)? Letters that only sit side by side
   are separate solids and need no boolean, which keeps long texts fast */
function regionsOverlap(A, B) {
  if (A.bb[2] < B.bb[0] || B.bb[2] < A.bb[0] || A.bb[3] < B.bb[1] || B.bb[3] < A.bb[1]) return false;
  const P = A.pts, Q = B.pts, o = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    if (Math.max(a[0], b[0]) < B.bb[0] || Math.min(a[0], b[0]) > B.bb[2] || Math.max(a[1], b[1]) < B.bb[1] || Math.min(a[1], b[1]) > B.bb[3]) continue;
    for (let j = 0; j < Q.length; j++) {
      const c = Q[j], d = Q[(j + 1) % Q.length];
      if (Math.max(c[0], d[0]) < Math.min(a[0], b[0]) || Math.min(c[0], d[0]) > Math.max(a[0], b[0]) || Math.max(c[1], d[1]) < Math.min(a[1], b[1]) || Math.min(c[1], d[1]) > Math.max(a[1], b[1])) continue;
      const d1 = o(c, d, a), d2 = o(c, d, b), d3 = o(a, b, c), d4 = o(a, b, d);
      if (((d1 > 0) !== (d2 > 0) || d1 === 0 || d2 === 0) && ((d3 > 0) !== (d4 > 0) || d3 === 0 || d4 === 0)) return true;
    }
  }
  const inside = (q, R) => KK.inPoly2D(q, R.pts) && !R.holes.some(h => KK.inPoly2D(q, h));
  return inside(P[0], B) || inside(Q[0], A);
}
/* solids of the profiles → one tool: overlapping ones united, the rest just put together */
function joinTextSolids(regs, solids) {
  const par = regs.map((_, i) => i), find = i => (par[i] === i ? i : (par[i] = find(par[i])));
  for (let i = 0; i < regs.length; i++) for (let j = i + 1; j < regs.length; j++) if (find(i) !== find(j) && regionsOverlap(regs[i], regs[j])) par[find(j)] = find(i);
  const groups = new Map(); regs.forEach((_, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(i); });
  const tool = [];
  for (const ids of groups.values()) {
    let t = solids[ids[0]];
    for (let k = 1; k < ids.length; k++) t = KK.boolean(t, solids[ids[k]], 'union');
    for (const q of t) tool.push(q);
  }
  return tool;
}
/* a profile wrapped round a cylinder: map(s, y, z) puts the point s along the circumference, y along the axis, z out of the
   face. The profile is cut by vertical lines (at every corner, and every w along s so the faces follow the curve) into
   trapezoids; every outline edge is split where those lines cross it, so the top, bottom and side faces meet without gaps.
   All faces are triangles (planar whatever the bend). Holes need no special care: the trapezoids are filled even-odd. */
function wrapProfile(reg, w, z0, z1, map, g0 = 0) {
  const loops = [reg.pts, ...reg.holes], eps = 1e-7, out = [];
  const segs = [];
  for (const L of loops) for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length]; if (a[0] !== b[0] || a[1] !== b[1]) segs.push([a, b]); }
  /* the cutting lines: every corner, and the strip lines k·w */
  let s0 = Infinity, s1 = -Infinity; for (const [a] of segs) { s0 = Math.min(s0, a[0]); s1 = Math.max(s1, a[0]); }
  /* corners closer than 0.01 mm (along s) to a strip line or to each other share one line: no sliver faces */
  const tol = 0.01, ev = [];
  for (let k = Math.floor((s0 - g0) / w); g0 + k * w < s1 + w; k++) ev.push(g0 + k * w);
  for (const x of segs.map(([a]) => a[0]).sort((p, q) => p - q)) {
    let lo = 0, hi = ev.length; while (lo < hi) { const m = (lo + hi) >> 1; if (ev[m] < x) lo = m + 1; else hi = m; }
    if ((lo < ev.length && ev[lo] - x < tol) || (lo > 0 && x - ev[lo - 1] < tol)) continue;
    ev.splice(lo, 0, x);
  }
  const snap = x => { let lo = 0, hi = ev.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ev[m] < x) lo = m + 1; else hi = m; } return lo > 0 && x - ev[lo - 1] < ev[lo] - x ? ev[lo - 1] : ev[lo]; };
  const S = segs.map(([a, b]) => { const p = [snap(a[0]), a[1]], q = [snap(b[0]), b[1]]; return p[0] <= q[0] ? { p, q, fwd: true } : { p: q, q: p, fwd: false }; });
  const yAt = (g, x) => (x === g.p[0] ? g.p[1] : x === g.q[0] ? g.q[1] : g.p[1] + (g.q[1] - g.p[1]) * (x - g.p[0]) / (g.q[0] - g.p[0]));
  /* the points on every cutting line */
  const onLine = ev.map(() => []);
  const ei = x => { let lo = 0, hi = ev.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (ev[m] < x) lo = m + 1; else hi = m; } return lo; };
  for (const g of S) for (let i = ei(g.p[0]); i < ev.length && ev[i] <= g.q[0]; i++) onLine[i].push(yAt(g, ev[i]));
  for (const L of onLine) { L.sort((p, q) => p - q); for (let i = L.length - 1; i > 0; i--) if (L[i] - L[i - 1] < 1e-9) L.splice(i, 1); }
  const tri = (P, Q, R) => { const a = KK.qk(P), b = KK.qk(Q), c = KK.qk(R); if (a === b || b === c || a === c) return; const t = KK.mkPoly([P, Q, R]); if (t) out.push(t); };
  const face = (poly) => { /* a convex 2D polygon (CCW) → top (z1) and bottom (z0) triangles round its centre */
    const T = poly.map(q => map(q[0], q[1], z1)), B = poly.map(q => map(q[0], q[1], z0));
    if (poly.length <= 4) { for (let i = 1; i + 1 < poly.length; i++) { tri(T[0], T[i], T[i + 1]); tri(B[0], B[i + 1], B[i]); } return; }
    let cx = 0, cy = 0; for (const q of poly) { cx += q[0] / poly.length; cy += q[1] / poly.length; }
    const cT = map(cx, cy, z1), cB = map(cx, cy, z0);
    for (let i = 0; i < poly.length; i++) { const j = (i + 1) % poly.length; tri(cT, T[i], T[j]); tri(cB, B[j], B[i]); }
  };
  for (let i = 0; i + 1 < ev.length; i++) {
    const xa = ev[i], xb = ev[i + 1], xm = (xa + xb) / 2;
    const cr = S.filter(g => g.p[0] <= xa && g.q[0] >= xb && g.q[0] > g.p[0]).map(g => ({ ya: yAt(g, xa), yb: yAt(g, xb), ym: yAt(g, xm) })).sort((p, q) => p.ym - q.ym);
    for (let k = 0; k + 1 < cr.length; k += 2) {
      const lo = cr[k], hi = cr[k + 1];
      if (hi.ym - lo.ym < 1e-12) continue;
      const poly = [[xa, lo.ya], [xb, lo.yb]];
      for (const y of onLine[i + 1]) if (y > lo.yb && y < hi.yb) poly.push([xb, y]);
      poly.push([xb, hi.yb], [xa, hi.ya]);
      for (const y of onLine[i].slice().reverse()) if (y < hi.ya && y > lo.ya) poly.push([xa, y]);
      const clean = poly.filter((q, j) => { const r = poly[(j + 1) % poly.length]; return q[0] !== r[0] || q[1] !== r[1]; });
      if (clean.length >= 3) face(clean);
    }
  }
  /* side faces: every outline edge split at the cutting lines it crosses (in the loop's own direction) */
  for (const g of S) {
    const pts = [g.p]; for (let i = ei(g.p[0]); i < ev.length && ev[i] < g.q[0]; i++) if (ev[i] > g.p[0]) pts.push([ev[i], yAt(g, ev[i])]);
    pts.push(g.q); if (!g.fwd) pts.reverse();
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], a0 = map(a[0], a[1], z0), b0 = map(b[0], b[1], z0), b1 = map(b[0], b[1], z1), a1 = map(a[0], a[1], z1);
      tri(a0, b0, b1); tri(a0, b1, a1);
    }
  }
  return out;
}
/* the cylinder frame of a wrapped text: the anchor's angle and height, the mapping and the strip width */
function textCylFrame(f) {
  const C = f.cyl, R = Number(C.r), ax = KK.vnorm(C.ax), c = C.c, p = (f.p || [0, 0, 0]).map(Number);
  const t0 = KK.vdot(KK.vsub(p, c), ax), rad = KK.vsub(KK.vsub(p, c), KK.vmul(ax, t0));
  const d0 = KK.vlen(rad) > 1e-9 ? KK.vnorm(rad) : KK.vnorm(Math.abs(ax[2]) < 0.9 ? KK.cross([0, 0, 1], ax) : KK.cross([1, 0, 0], ax));
  const e1 = KK.cross(ax, d0), sg = C.internal ? -1 : 1;
  /* strips of at most 4°; when the body's facets are known (nf facets, one edge towards e0) the strip lines run through
     the middles of the facets, never along the body's own edges (a text edge crossing a body edge exactly would make the
     boolean fragile), and the text's top faces lie parallel to the facets */
  let dth = 4 * Math.PI / 180, g0 = 0.5 * R * dth;
  const nf = Math.round(Number(C.nf)) || 0;
  if (nf >= 6 && Array.isArray(C.e0)) {
    const dphi = 2 * Math.PI / nf, m = Math.max(1, Math.ceil(dphi / dth)); dth = dphi / m;
    const fe = Math.atan2(KK.vdot(C.e0, e1), KK.vdot(C.e0, d0)) + dphi / (2 * m), w = R * dth;
    g0 = ((sg * R * fe) % w + w) % w;
  }
  const map = (s, y, z) => {
    const th = sg * s / R, r = R + sg * z, ct = Math.cos(th), st = Math.sin(th);
    return [0, 1, 2].map(i => c[i] + ax[i] * (t0 + y) + r * (ct * d0[i] + st * e1[i]));
  };
  return { R, ax, c, t0, d0, e1, sg, dth, w: R * dth, g0, map, len: Number(C.len) || 0 };
}
/* close the hairline cracks a boolean can leave where many small faces cross the body's own edges (a text on a faceted
   cylinder): every chain of unmatched edges that closes into a loop thinner than 0.01 mm gets a fill */
function sealCracks(P0, rounds = 3) {
  /* first drop spikes (a corner that goes out and straight back: …X, Y, X…); every corner's key is worked out once */
  const P = [], K = [];
  for (const p of P0) {
    let ks = p.v.map(KK.qk), v = p.v, ch = false;
    for (let again = true; again && v.length >= 3;) {
      again = false;
      for (let i = 0; i < v.length; i++) {
        const j = (i + 1) % v.length;
        if (ks[i] === ks[j]) { v = v.filter((_, k) => k !== j); ks = ks.filter((_, k) => k !== j); again = ch = true; break; }
        const a = (i + v.length - 1) % v.length;
        if (ks[a] === ks[j] && v.length > 3) { v = v.filter((_, k) => k !== i && k !== j); ks = ks.filter((_, k) => k !== i && k !== j); again = ch = true; break; }
      }
    }
    if (v.length < 3) continue;
    P.push(ch ? { v, n: p.n, w: p.w } : p); K.push(ks);
  }
  const dir = new Map(), pt = new Map();
  for (let pi = 0; pi < P.length; pi++) {
    const v = P[pi].v, ks = K[pi];
    for (let i = 0; i < v.length; i++) { const a = ks[i], b = ks[(i + 1) % v.length]; pt.set(a, v[i]); const k = a + '>' + b; dir.set(k, (dir.get(k) || 0) + 1); }
  }
  const next = new Map(); let open = 0;
  for (const [k, n] of dir) {
    const i = k.indexOf('>'), a = k.slice(0, i), b = k.slice(i + 1), m = n - (dir.get(b + '>' + a) || 0);
    for (let j = 0; j < m; j++) { if (!next.has(a)) next.set(a, []); next.get(a).push(b); open++; }
  }
  if (!open) return P;
  const add = [], ins = [];
  for (const [s0] of next) {
    while (next.get(s0).length) {
      const L = [s0]; let cur = next.get(s0).pop(), g = 0;
      while (cur !== s0 && g++ < 2000) { const nx = next.get(cur); if (!nx || !nx.length) break; L.push(cur); cur = nx.pop(); }
      if (cur !== s0 || L.length < 3) continue;
      const V = L.map(k => pt.get(k)).reverse();
      let per = 0; const nv = [0, 0, 0];
      for (let i = 0; i < V.length; i++) {
        const a = V[i], b = V[(i + 1) % V.length]; per += KK.vlen(KK.vsub(b, a));
        nv[0] += (a[1] - b[1]) * (a[2] + b[2]); nv[1] += (a[2] - b[2]) * (a[0] + b[0]); nv[2] += (a[0] - b[0]) * (a[1] + b[1]);
      }
      if (KK.vlen(nv) / per > 0.01) continue; /* (2 × area) / perimeter: the loop's mean width */
      if (KK.vlen(nv) / per > 1e-6) { for (let i = 1; i + 1 < V.length; i++) { const t = KK.mkPoly([V[0], V[i], V[i + 1]]); if (t) add.push(t); } continue; }
      /* a loop with no area: points along one straight edge (a T-junction): they go into the polygon owning that edge */
      let j = 0, best = -1;
      for (let i = 0; i < L.length; i++) { const d = KK.vlen(KK.vsub(pt.get(L[(i + 1) % L.length]), pt.get(L[i]))); if (d > best) { best = d; j = i; } }
      const between = []; for (let k = 2; k < L.length; k++) between.push(L[(j + k) % L.length]);
      ins.push({ a: L[j], b: L[(j + 1) % L.length], mid: between.reverse().map(k => pt.get(k)) });
    }
  }
  if (!add.length && !ins.length) return P;
  let out = P;
  if (ins.length) {
    const want = new Map(ins.map(t => [t.a + '>' + t.b, t.mid]));
    out = P.map(p => {
      let hit = false; const v = [];
      for (let i = 0; i < p.v.length; i++) {
        v.push(p.v[i]); const m = want.get(KK.qk(p.v[i]) + '>' + KK.qk(p.v[(i + 1) % p.v.length]));
        if (m) { v.push(...m); hit = true; }
      }
      return hit ? { v, n: p.n, w: p.w } : p;
    });
  }
  const res = add.length ? out.concat(add) : out;
  return rounds > 1 ? sealCracks(res, rounds - 1) : res;
}
/* small flat holes left in a mesh (e.g. the end of a bevel stopping against a wall that leans by a hair: its end triangle
   no longer lies in the wall) are filled; a hole that is not flat or longer round than maxPer is left alone */
function fillSmallHoles(P, maxPer) {
  const dir = new Map(), pt = new Map();
  for (const p of P) for (let i = 0; i < p.v.length; i++) { const a = KK.qk(p.v[i]), b = KK.qk(p.v[(i + 1) % p.v.length]); pt.set(a, p.v[i]); const k = a + '>' + b; dir.set(k, (dir.get(k) || 0) + 1); }
  const next = new Map(); let open = 0;
  for (const [k, n] of dir) { const i = k.indexOf('>'), a = k.slice(0, i), b = k.slice(i + 1); if (n - (dir.get(b + '>' + a) || 0) > 0) { if (!next.has(a)) next.set(a, []); next.get(a).push(b); open++; } }
  if (!open) return P;
  const add = [];
  for (const [s0] of next) {
    while (next.get(s0).length) {
      const L = [s0]; let cur = next.get(s0).pop(), g = 0;
      while (cur !== s0 && g++ < 500) { const nx = next.get(cur); if (!nx || !nx.length) break; L.push(cur); cur = nx.pop(); }
      if (cur !== s0 || L.length < 3) continue;
      const V = L.map(k => pt.get(k)).reverse();
      let per = 0; const nv = [0, 0, 0];
      for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length]; per += KK.vlen(KK.vsub(b, a)); nv[0] += (a[1] - b[1]) * (a[2] + b[2]); nv[1] += (a[2] - b[2]) * (a[0] + b[0]); nv[2] += (a[0] - b[0]) * (a[1] + b[1]); }
      if (per > maxPer || KK.vlen(nv) < 1e-9) continue;
      const n = KK.vnorm(nv), w = KK.vdot(n, V[0]);
      if (V.some(v => Math.abs(KK.vdot(n, v) - w) > 2e-3)) continue;
      const T = planarLoopsTris([V], n); if (T) add.push(...T);
    }
  }
  return add.length ? P.concat(add) : P;
}
function toolForText(f) {
  if (!String(f.s || '').trim()) throw new Error('Napište text');
  if (!(Number(f.h) > 0)) throw new Error('Výška písmen musí být kladná');
  const depth = Number(f.depth); if (!(depth > 0)) throw new Error((f.op === 'cut' ? 'Hloubka' : 'Výška') + ' textu musí být kladná');
  /* into: a new body reaching from the face into the material (to cut away with Kombinovat › Odečíst) */
  const cut = f.op === 'cut' || (f.into && (f.onFace || f.cyl)), regs = textRegions(textLoops2D(f));
  if (!regs.length) throw new Error('Text nemá žádná písmena');
  let solids;
  if (f.cyl) {
    const Y = textCylFrame(f), R = Y.R;
    if (!(R > 0)) throw new Error('Válec nemá poloměr');
    let s0 = Infinity, s1 = -Infinity; for (const r of regs) { s0 = Math.min(s0, r.bb[0]); s1 = Math.max(s1, r.bb[2]); }
    if (s1 - s0 > 2 * Math.PI * R * 0.97) throw new Error('Text je delší než obvod válce, zmenšete písmo');
    if (cut && !f.cyl.internal && depth >= R * 0.9) throw new Error('Hloubka vyrytí je skoro jako poloměr válce');
    /* how far the faceted body surface lies inside the true circle, and the bend of one strip */
    const sag = Math.max(0, Number(f.cyl.sag) || R * (1 - Math.cos(Math.PI / 32))), bend = R * (1 / Math.cos(Y.dth / 2) - 1);
    const out = f.cyl.internal ? bend : sag, inn = f.cyl.internal ? sag : bend; /* surface tolerance outwards / inwards */
    const z0 = cut ? -depth : -(out + 0.05), z1 = cut ? inn + 0.05 : depth; /* a raised text reaches just under the facets */
    solids = regs.map(r => wrapProfile(r, Y.w, z0, z1, Y.map, Y.g0));
  } else {
    const B = textFrame(f), z0 = cut ? -depth : (f.onFace && f.op === 'join' ? -0.02 : 0), z1 = cut ? 0.05 : depth;
    solids = regs.map(r => KK.extrudeProfiles([{ t: 'poly', pts: r.pts }, ...r.holes.map(q => ({ t: 'poly', pts: q }))], B, z0, z1));
  }
  const tool = joinTextSolids(regs, solids);
  if (!tool.length) throw new Error('Text nemá žádná písmena');
  return tool;
}
/* the matrix a Přesunout / Otočit / Měřítko step applies to the given polygons (null for a copying move or another step);
   used to show an earlier step (a text being edited) where the later steps have put it */
function xformMatrix(f, polys) {
  const bb = KK.bbox(polys), mid = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
  if (f.type === 'move') { if (f.copy) return null; return eulerMatrix(f.pc ? f.pc.map(Number) : mid, (f.t || [0, 0, 0]).map(Number), (f.r || [0, 0, 0]).map(Number)); }
  if (f.type === 'rotate') {
    const c = f.pc ? f.pc.map(Number) : f.pivot === 'origin' ? [0, 0, 0] : mid, m = eulerMatrix(c, [0, 0, 0], (f.r || [0, 0, 0]).map(Number));
    if (f.ground) { const mz = KK.bbox(KK.transform(polys, m)).min[2]; m[14] -= mz; }
    return m;
  }
  if (f.type === 'scale') {
    const s = (f.s || [1, 1, 1]).map(Number), c = f.pc ? f.pc.map(Number) : f.pivot === 'origin' ? [0, 0, 0] : f.pivot === 'base' ? [mid[0], mid[1], bb.min[2]] : mid;
    return [s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0, c[0] * (1 - s[0]), c[1] * (1 - s[1]), c[2] * (1 - s[2]), 1];
  }
  return null;
}
function applyTool(bodies, f, tool, newBody) {
  const op = f.op || 'new';
  if (op === 'new') return bodies.concat([newBody(tool)]);
  let targets = (f.targets && f.targets.length) ? bodies.filter(b => f.targets.includes(b.id)) : bodies.filter(b => b.visible !== false && !(f.skip && f.skip.includes(b.id)) && overlaps(b.polys, tool));
  if (op === 'join') {
    if (!targets.length) return bodies.concat([newBody(tool)]);
    let acc = targets[0].polys;
    for (const t of targets.slice(1)) acc = KK.boolean(acc, t.polys, 'union');
    acc = KK.boolean(acc, tool, 'union');
    const keep = targets[0].id, drop = new Set(targets.slice(1).map(t => t.id));
    return bodies.filter(b => !drop.has(b.id)).map(b => (b.id === keep ? { ...b, polys: acc } : b));
  }
  if (!targets.length) throw new Error('Nástroj nezasahuje do žádného tělesa');
  const ids = new Set(targets.map(t => t.id));
  return bodies.map(b => (ids.has(b.id) ? { ...b, polys: KK.boolean(b.polys, tool, op === 'cut' ? 'subtract' : 'intersect') } : b)).filter(b => b.polys.length);
}
/* ---------- organic modelling (js/organic.js) ---------- */
const ORGX = () => { if (typeof ORG === 'undefined') throw new Error('Organické modelování není k dispozici'); return ORG; };
/* the mirrored copy (across the YZ plane) of soft-union elements or skeleton nodes, for symmetric figures */
function mirrorElements(el) {
  const out = el.slice();
  for (const e of el) {
    if (Math.abs(Number(e.c ? e.c[0] : 0)) < 1e-6 && e.t !== 'rc') continue;
    const m = JSON.parse(JSON.stringify(e));
    if (m.c) m.c[0] = -m.c[0];
    if (m.a) { m.a[0] = -m.a[0]; m.b[0] = -m.b[0]; }
    if (m.rot) m.rot = [m.rot[0], -m.rot[1], -m.rot[2]];
    out.push(m);
  }
  return out;
}
function blobTool(f) { return ORGX().blobPolysOf({ ...f, el: f.sym ? mirrorElements(f.el || []) : (f.el || []) }); }
function skinTool(f) {
  const el = ORGX().skinElements(f);
  if (!el.length) throw new Error('Kostra nemá žádné body');
  const all = f.sym ? mirrorElements(el) : el, F = ORG.blobField(all, f.k);
  const G = ORG.fillGrid(ORG.makeGrid(F.min, F.max, 0, ORG.QUALITY[f.q] || ORG.QUALITY.mid), F.f);
  return ORG.polygonize(G, F.f);
}
/* a sketch element in 3D: an open curve (points) or a closed region (2D points in the sketch plane) */
function sketchPath(sketches, ref) {
  const sk = ref && sketches.get(ref.sketch); if (!sk) throw new Error('Skica s dráhou chybí');
  const e = sk.ents[ref.ei]; if (!e) throw new Error('Dráha ve skice chybí');
  let pts;
  if (e.t === 'poly' && !e.closed) pts = e.pts;
  else if (e.t === 'spline' && !e.closed) pts = KK.splinePoints(e.pts, false, 16, e.lin);
  else throw new Error('Dráha musí být otevřená čára nebo křivka');
  const P = sk.plane;
  return pts.map(([x, y]) => [0, 1, 2].map(i => P.o[i] + P.u[i] * x + P.v[i] * y));
}
function sketchRegion(sketches, ref) {
  const sk = ref && sketches.get(ref.sketch); if (!sk) throw new Error('Skica s profilem chybí');
  const r = regions(sk).find(x => x.ei === ref.ei); if (!r) throw new Error('Profil ve skice chybí');
  return { pts: r.pts, o: sk.plane.o, u: sk.plane.u, v: sk.plane.v };
}
/* open curves and closed profiles of all sketches (for the dialogs of Tažení po křivce and Přechod profilů) */
function sketchCurves(sk) {
  const out = [];
  (sk.ents || []).forEach((e, i) => { if (!e.cons && ((e.t === 'poly' && !e.closed && e.pts.length >= 2) || (e.t === 'spline' && !e.closed && e.pts.length >= 2))) out.push(i); });
  return out;
}
function sweepTool(f, sketches) {
  const path = sketchPath(sketches, f.path);
  let prof;
  if (f.prof && f.prof.sketch) prof = sketchRegion(sketches, f.prof).pts;
  else { const r = Math.max(0.1, Number(f.d) || 4) / 2; prof = []; for (let i = 0; i < 40; i++) prof.push([r * Math.cos(i / 40 * 2 * Math.PI), r * Math.sin(i / 40 * 2 * Math.PI)]); }
  return ORGX().sweep(path, prof, { twist: f.twist, scale: f.scale });
}
function loftTool(f, sketches) { return ORGX().loft((f.secs || []).map(r => sketchRegion(sketches, r)), f.smooth !== false); }
/* modifications of one body; the result replaces its polygons */
function orgModify(polys, f) {
  const O = ORGX();
  switch (f.type) {
    case 'deform': return O.deformSimple(polys, f);
    case 'lattice': return O.deformLattice(polys, f);
    case 'softmove': return O.softMove(polys, f);
    case 'subdiv': return O.subdivide(polys, f.levels);
    case 'remesh': return O.remesh(polys, f);
    case 'sculpt': return O.sculptPolys(polys, f);
    case 'hollow': return O.hollow(polys, f);
    case 'flatbase': return O.flatBase(polys, f);
  }
  throw new Error('Neznámý prvek');
}
/* Konektory: the body is cut by a plane (across one axis, or along a line drawn over the model) and the two parts are
   joined by a printed connector: kolík (pegs, on the lower part or loose), snap-fit (slit pins with a barb that clicks
   into an undercut), rybina (dovetail tongue that slides into a groove), kulový kloub (ball on a neck in a socket) or
   čepový kloub (knuckles round a pin, the parts swing about an axis lying in the cut). Local frame at the centroid c of
   the cut: u = the long direction across the cut, v = across it, n = the plane's normal (towards the upper part). */
function connectorPlane(polys, f) {
  const bb = KK.bbox(polys);
  if (f.cut && f.cut.a && f.cut.b && f.cut.d) {
    const a = f.cut.a.map(Number), b = f.cut.b.map(Number), d = KK.vnorm(f.cut.d.map(Number));
    let n = KK.cross(KK.vsub(b, a), d); const ln = Math.hypot(...n);
    if (!(ln > 1e-6)) throw new Error('Čára řezu je příliš krátká');
    n = KK.vmul(n, 1 / ln);
    let m = 0; for (let k = 1; k < 3; k++) if (Math.abs(n[k]) > Math.abs(n[m]) + 1e-9) m = k;
    if (n[m] < 0) n = KK.vmul(n, -1);
    return { n, w: KK.vdot(n, a), bb };
  }
  const a = { x: 0, y: 1, z: 2 }[f.axis] === undefined ? 2 : { x: 0, y: 1, z: 2 }[f.axis];
  const n = [0, 0, 0]; n[a] = 1;
  const at = f.at === undefined || f.at === null ? (bb.min[a] + bb.max[a]) / 2 : Number(f.at);
  if (!(at > bb.min[a] + 1e-3 && at < bb.max[a] - 1e-3)) throw new Error('Rovina řezu těleso neprotíná');
  return { n, w: at, bb };
}
/* a cut along a curve drawn on the view (f.curve: {pts, d}): the parts split by the curve, and the plane of the curve's
   longest straight stretch, where the connector goes */
function connectorCurve(polys, f) {
  const kind = f.kind || 'peg';
  if (kind !== 'peg' && kind !== 'snap') throw new Error('Rybina, kulový a čepový kloub potřebují rovný řez; s křivkou jde kolík nebo snap-fit');
  const pts = (f.curve.pts || []).map(p => p.map(Number)), d = KK.vnorm(f.curve.d.map(Number)), B0 = basisFromPlane(d, 0);
  const r = curveCut(polys, { mode: 'view', pts, d, gap: 0 });
  const Q = pts.map(p => [KK.vdot(p, B0.u), KK.vdot(p, B0.v)]);
  let best = -1, bl = 0; for (let i = 0; i + 1 < Q.length; i++) { const l = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]); if (l > bl) { bl = l; best = i; } }
  const A2 = Q[best], B2 = Q[best + 1], dx = (B2[0] - A2[0]) / bl, dy = (B2[1] - A2[1]) / bl;
  const n = KK.vnorm([0, 1, 2].map(k => -dy * B0.u[k] + dx * B0.v[k]));
  const w = KK.vdot(n, [0, 1, 2].map(k => A2[0] * B0.u[k] + A2[1] * B0.v[k]));
  return { n, w, bb: KK.bbox(polys), top: r.a, bot: r.b };
}
/* ---------- Orientace pro tisk: try putting the body down on each of its big flat faces and on the six axis
   directions; for each, estimate the support (overhangs steeper than 45° times their height above the bed), the bed
   contact and the height, and rank them. Returns the rotation as Přesunout angles (THREE XYZ order, about the
   body's centre) and the lift that puts it on the bed. */
function orientCandidates(polys) {
  const tris = [];
  for (const p of polys) for (let i = 1; i < p.v.length - 1; i++) {
    const a = p.v[0], b = p.v[i], c = p.v[i + 1], cr = KK.cross(KK.vsub(b, a), KK.vsub(c, a)), ar = Math.hypot(...cr) / 2;
    if (ar > 1e-9) tris.push({ a, b, c, n: KK.vmul(cr, 0.5 / ar), ar });
  }
  const bb = KK.bbox(polys), ctr = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
  /* directions to put down: the axes and the normals of the biggest flat areas (normals summed by area) */
  const dirs = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], acc = new Map();
  for (const t of tris) { const key = t.n.map(x => Math.round(x * 50)).join(','); const e = acc.get(key) || { n: [0, 0, 0], ar: 0 }; e.n = KK.vadd(e.n, KK.vmul(t.n, t.ar)); e.ar += t.ar; acc.set(key, e); }
  [...acc.values()].sort((x, y) => y.ar - x.ar).slice(0, 12).forEach(e => { const n = KK.vnorm(e.n); if (!dirs.some(d => KK.vdot(d, n) > 0.999)) dirs.push(n); });
  const rotTo = d => { /* the rotation taking d to -Z (rows) */
    const z = [0, 0, -1], cth = Math.max(-1, Math.min(1, KK.vdot(d, z)));
    if (cth > 0.999999) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    if (cth < -0.999999) return [[1, 0, 0], [0, -1, 0], [0, 0, -1]];
    const k = KK.vnorm(KK.cross(d, z)), th = Math.acos(cth), s = Math.sin(th), c = Math.cos(th), v = 1 - c;
    return [[c + k[0] * k[0] * v, k[0] * k[1] * v - k[2] * s, k[0] * k[2] * v + k[1] * s],
      [k[1] * k[0] * v + k[2] * s, c + k[1] * k[1] * v, k[1] * k[2] * v - k[0] * s],
      [k[2] * k[0] * v - k[1] * s, k[2] * k[1] * v + k[0] * s, c + k[2] * k[2] * v]];
  };
  const mul = (R, q) => [0, 1, 2].map(i => R[i][0] * q[0] + R[i][1] * q[1] + R[i][2] * q[2]);
  const out = [], lim = -Math.cos(Math.PI / 4);
  for (const d of dirs) {
    const R = rotTo(d), z = q => R[2][0] * (q[0] - ctr[0]) + R[2][1] * (q[1] - ctr[1]) + R[2][2] * (q[2] - ctr[2]);
    let zmin = Infinity, zmax = -Infinity;
    for (const t of tris) for (const q of [t.a, t.b, t.c]) { const h = z(q); if (h < zmin) zmin = h; if (h > zmax) zmax = h; }
    let support = 0, over = 0, contact = 0;
    for (const t of tris) {
      const nz = R[2][0] * t.n[0] + R[2][1] * t.n[1] + R[2][2] * t.n[2], zs = [z(t.a), z(t.b), z(t.c)], zc = (zs[0] + zs[1] + zs[2]) / 3;
      if (nz < -0.999 && Math.max(...zs) - zmin < 0.05) { contact += t.ar; continue; }
      if (nz < lim) { over += t.ar; support += t.ar * -nz * (zc - zmin); }
    }
    const R0 = R, y = Math.asin(Math.max(-1, Math.min(1, R0[0][2]))), x = Math.atan2(-R0[1][2], R0[2][2]), zr = Math.atan2(-R0[0][1], R0[0][0]);
    const r = [x, y, zr].map(a => Math.round(a * 180 / Math.PI * 1e4) / 1e4 + 0);
    /* the lift: Přesunout turns about the centre; this puts the lowest point on the bed */
    const m = eulerMatrix(ctr, [0, 0, 0], r);
    let lo = Infinity; for (const p of polys) for (const q of p.v) lo = Math.min(lo, m[2] * q[0] + m[6] * q[1] + m[10] * q[2] + m[14]);
    out.push({ dir: d, r, t: [0, 0, Math.round(-lo * 1e4) / 1e4 + 0], support, over, contact, height: zmax - zmin, score: support + (contact < 1 ? 1e6 : 0) });
  }
  /* best first: least support; a body that only touches the bed in a point or an edge comes last */
  out.sort((a, b) => a.score - b.score || a.height - b.height);
  const uniq = [];
  for (const o of out) if (!uniq.some(u => Math.abs(u.support - o.support) < 1e-3 * (1 + o.support) && Math.abs(u.height - o.height) < 0.01 && Math.abs(u.contact - o.contact) < 0.01)) uniq.push(o);
  return uniq;
}
/* ---------- Rozdělit na díly (puzzle): a model too big for the printer is cut into a grid of parts joined by the
   chosen connector (dovetail, peg, snap-fit or none). Cuts go across X, then Y, then Z; each cut gets its connector
   (where it does not fit, the cut stays plain and is counted in warn). Parts are numbered bottom-up, front to back,
   left to right: that is also the order to put them together. */
function puzzleCounts(polys, f) {
  const bb = KK.bbox(polys), size = [0, 1, 2].map(k => bb.max[k] - bb.min[k]);
  if (f.split === 'count') return [f.nx, f.ny, f.nz].map(x => Math.max(1, Math.min(8, Math.round(Number(x) || 1))));
  const bed = [f.bx, f.by, f.bz].map(x => Math.max(10, Number(x) || 200));
  return size.map((s, k) => Math.max(1, Math.min(8, Math.ceil((s - 0.01) / bed[k]))));
}
function puzzleSplit(polys, f) {
  const bb = KK.bbox(polys), counts = puzzleCounts(polys, f), kind = f.kind || 'dovetail';
  if (counts[0] * counts[1] * counts[2] > 64) throw new Error('Příliš mnoho dílů (nejvýš 64)');
  let parts = [{ polys, idx: [0, 0, 0] }], warn = 0;
  for (let ax = 0; ax < 3; ax++) {
    const n = counts[ax]; if (n < 2) continue;
    const cuts = []; for (let j = 1; j < n; j++) cuts.push(bb.min[ax] + (bb.max[ax] - bb.min[ax]) * j / n);
    const next = [];
    for (const p of parts) {
      let rest = p.polys, j0 = 0;
      for (let j = 0; j < cuts.length; j++) {
        const pb = KK.bbox(rest);
        if (!(cuts[j] > pb.min[ax] + 0.3 && cuts[j] < pb.max[ax] - 0.3)) { if (cuts[j] >= pb.max[ax] - 0.3) break; j0 = j + 1; continue; }
        let lower = null, upper = null;
        if (kind !== 'none') {
          try { const r = pegSplit(rest, { kind, axis: 'xyz'[ax], at: cuts[j], d: f.d, len: f.len, tol: f.tol, n: f.n || 1, style: 'attached', dir: f.dir || 'long' }); lower = r.lower; upper = r.upper; }
          catch (e) { warn++; }
        }
        if (!lower) {
          const { n: nn, w, bb: cb } = connectorPlane(rest, { axis: 'xyz'[ax], at: cuts[j] }), hs = cutTool({}, nn, w, cb);
          upper = KK.boolean(rest, hs, 'intersect'); lower = KK.boolean(rest, hs, 'subtract');
        }
        if (lower.length) { const idx = p.idx.slice(); idx[ax] = j0; next.push({ polys: lower, idx }); }
        rest = upper; j0 = j + 1;
        if (!rest.length) break;
      }
      if (rest.length) { const idx = p.idx.slice(); idx[ax] = j0; next.push({ polys: rest, idx }); }
    }
    parts = next;
  }
  parts.sort((a, b) => a.idx[2] - b.idx[2] || a.idx[1] - b.idx[1] || a.idx[0] - b.idx[0]);
  return { parts, counts, warn };
}
function pegSplit(polys, f) {
  const kind = f.kind || 'peg';
  let n, w, bb, top, bot;
  if (f.curve) ({ n, w, bb, top, bot } = connectorCurve(polys, f));
  else {
    ({ n, w, bb } = connectorPlane(polys, f));
    const hs = cutTool({}, n, w, bb);
    top = KK.boolean(polys, hs, 'intersect'); bot = KK.boolean(polys, hs, 'subtract');
  }
  if (!top.length || !bot.length) throw new Error('Rovina řezu těleso neprotíná');
  const cap = bot.filter(p => KK.vdot(p.n, n) > 0.999 && Math.abs(p.w - w) < 1e-3);
  if (!cap.length) throw new Error('Řez se nepodařilo najít');
  let A = 0; const c = [0, 0, 0];
  for (const p of cap) for (let i = 1; i < p.v.length - 1; i++) { const t = [p.v[0], p.v[i], p.v[i + 1]], ar = 0.5 * Math.hypot(...KK.cross(KK.vsub(t[1], t[0]), KK.vsub(t[2], t[0]))); A += ar; for (let k = 0; k < 3; k++) c[k] += ar * (t[0][k] + t[1][k] + t[2][k]) / 3; }
  for (let k = 0; k < 3; k++) c[k] /= A || 1;
  /* main direction across the cut */
  const B0 = basisFromPlane(n, w);
  let sbb = 0, scc = 0, sbc = 0;
  for (const p of cap) for (const q of p.v) { const r = KK.vsub(q, c), x = KK.vdot(r, B0.u), y = KK.vdot(r, B0.v); sbb += x * x; scc += y * y; sbc += x * y; }
  const ang = 0.5 * Math.atan2(2 * sbc, sbb - scc);
  let u = KK.vnorm(KK.vadd(KK.vmul(B0.u, Math.cos(ang)), KK.vmul(B0.v, Math.sin(ang)))), v = KK.cross(n, u);
  if (f.dir === 'cross') { const t = u; u = v; v = KK.vmul(t, -1); }
  const P = (s, t, h) => [c[0] + u[0] * s + v[0] * t + n[0] * h, c[1] + u[1] * s + v[1] * t + n[1] * h, c[2] + u[2] * s + v[2] * t + n[2] * h];
  const inCap = q => cap.some(p => KK.pointInConvex(q, p, 1e-4));
  /* how far the cut reaches from c along a direction in it, and how thick each part is above / below the cut */
  const reach = (du, dv) => { let lo = 0; while (lo < 1e4 && inCap(P(du * (lo + 0.25), dv * (lo + 0.25), 0))) lo += 0.25; return lo; };
  let hUp = 0, hDn = 0; for (const p of top) for (const q of p.v) hUp = Math.max(hUp, KK.vdot(q, n) - w); for (const p of bot) for (const q of p.v) hDn = Math.max(hDn, w - KK.vdot(q, n));
  const d = Math.max(1, Number(f.d) || 5), len = Math.max(2, Number(f.len) || 10), tol = Math.max(0, f.tol === undefined ? 0.2 : Number(f.tol)), cnt = Math.max(1, Math.min(3, Math.round(Number(f.n) || 1)));
  const cylN = (q, r, z0, z1) => cylAlong(KK.vadd(q, KK.vmul(n, z0)), n, r, z1 - z0);
  const plane = { o: c, u, v, n }, side = { o: c, u: v, v: n, n: u }; /* side: profile in (v, n), extruded along u */
  const lbox = (s0, s1, t0, t1, z0, z1) => KK.extrudeProfiles([{ t: 'poly', pts: [[s0, t0], [s1, t0], [s1, t1], [s0, t1]] }], plane, z0, z1);
  const sprism = (pts, s0, s1) => KK.extrudeProfiles([{ t: 'poly', pts: KK.area2D(pts) < 0 ? pts.slice().reverse() : pts }], side, s0, s1);
  let lower = bot, upper = top; const extra = [];
  const need = (h, what) => { if (h > hUp - 0.8 || h > hDn + 50) throw new Error(what + ' je delší než horní díl; zkraťte ho'); };
  if (kind === 'peg' || kind === 'snap') {
    const okAt = q => { for (let i = 0; i < 12; i++) { const t = i / 12 * 2 * Math.PI, r = d / 2 + 0.8 + (kind === 'snap' ? 0.6 : 0); if (!inCap(KK.vadd(q, KK.vadd(KK.vmul(u, r * Math.cos(t)), KK.vmul(v, r * Math.sin(t)))))) return false; } return inCap(q); };
    const spots = [];
    if (cnt > 1) {
      let ext = 0; for (const p of cap) for (const q of p.v) ext = Math.max(ext, Math.abs(KK.vdot(KK.vsub(q, c), u)));
      for (let s = 0.7; s > 0.05 && !spots.length; s -= 0.05) {
        for (let i = 0; i < cnt; i++) { const q = P((i / (cnt - 1) - 0.5) * 2 * s * ext, 0, 0); if (okAt(q)) spots.push(q); }
        if (spots.length !== cnt) spots.length = 0;
      }
    }
    if (!spots.length) spots.push(c.slice());
    if (!okAt(spots[0])) throw new Error((kind === 'snap' ? 'Západka' : 'Kolík') + ' se do řezu nevejde, zmenšete průměr');
    const r = d / 2, Lp = len / 2;
    need(Lp + 0.3, kind === 'snap' ? 'Západka' : 'Kolík');
    if (kind === 'peg') for (const q of spots) {
      if (f.style === 'loose') {
        lower = KK.boolean(lower, cylN(q, r + tol, -Lp - 0.3, 0.01), 'subtract');
        upper = KK.boolean(upper, cylN(q, r + tol, -0.01, Lp + 0.3), 'subtract');
        extra.push({ name: 'Kolík', polys: cylAlong([0, 0, 0], [0, 0, 1], r, len) });
      } else {
        lower = KK.boolean(lower, cylN(q, r, -0.5, Lp), 'union');
        upper = KK.boolean(upper, cylN(q, r + tol, -0.01, Lp + 0.3), 'subtract');
      }
    }
    else {
      /* snap-fit: a pin split by a slit into two springy halves, a conical barb at the tip; the hole has a narrow throat
         and an undercut chamber that the barb clicks into (the barb's flat ledge holds the parts together) */
      const e = Math.max(0.3, Math.min(0.6, d * 0.1)), hb = Math.max(1.2, Math.min(Lp * 0.35, 3)), sw = Math.max(0.8, d * 0.25);
      if (Lp < hb + 1) throw new Error('Západka je příliš krátká; prodlužte ji');
      for (const q of spots) {
        let pin = KK.boolean(cylN(q, r, -0.5, Lp - hb), coneX(KK.vadd(q, KK.vmul(n, Lp - hb)), n, r + e, r * 0.7, hb), 'union');
        pin = KK.boolean(pin, KK.extrudeProfiles([{ t: 'poly', pts: [[-sw / 2, -r - e - 1], [sw / 2, -r - e - 1], [sw / 2, r + e + 1], [-sw / 2, r + e + 1]].map(([s, t]) => [s + KK.vdot(KK.vsub(q, c), u), t + KK.vdot(KK.vsub(q, c), v)]) }], plane, Lp * 0.3, Lp + 1), 'subtract');
        lower = KK.boolean(lower, pin, 'union');
        let hole = KK.boolean(cylN(q, r + tol, -0.01, Lp - hb + 0.01), cylN(q, r + e + tol, Lp - hb, Lp + tol + 0.3), 'union');
        hole = KK.boolean(hole, coneX(KK.vadd(q, KK.vmul(n, Lp + tol + 0.29)), n, r + e + tol, r * 0.5, r + e), 'union');
        upper = KK.boolean(upper, hole, 'subtract');
      }
    }
  } else if (kind === 'dovetail') {
    /* rybina: a tongue widening upwards at 20° runs along u right across the cut; the upper part has the matching
       groove with clearance and slides on from the side */
    const hgt = Math.max(1.5, Math.min(len / 2, hUp - 1.5)), wb = d, wt = d + 2 * hgt * Math.tan(20 * Math.PI / 180);
    const half = Math.min(reach(0, 1), reach(0, -1));
    if (wt / 2 + tol + 0.8 > half) throw new Error('Rybina se do řezu nevejde, zmenšete šířku');
    let E = 0; for (const p of cap) for (const q of p.v) E = Math.max(E, Math.abs(KK.vdot(KK.vsub(q, c), u)));
    E += 2;
    const tongue = KK.boolean(sprism([[-wb / 2, -0.5], [wb / 2, -0.5], [wb / 2, 0], [wt / 2, hgt], [-wt / 2, hgt], [-wb / 2, 0]], -E, E), top, 'intersect');
    lower = KK.boolean(lower, tongue, 'union');
    upper = KK.boolean(upper, sprism([[-wb / 2 - tol, -0.01], [wb / 2 + tol, -0.01], [wt / 2 + tol, hgt + tol], [-wt / 2 - tol, hgt + tol]], -E - 1, E + 1), 'subtract');
  } else if (kind === 'ball') {
    /* kulový kloub: ball on a neck on the lower part; the upper part has a spherical socket whose mouth is a little
       narrower than the ball (it snaps in), flared below so the neck can tilt; a gap between the parts lets them turn */
    const rb = d / 2, R = rb + tol, ro = rb - 0.25, z0 = 0.8, gp = Math.max(0.8, d * 0.12), rn = Math.max(1, rb * 0.55);
    const zb = z0 + Math.sqrt(R * R - ro * ro);
    if (Math.min(reach(1, 0), reach(-1, 0), reach(0, 1), reach(0, -1)) < z0 + ro + 1) throw new Error('Kulový kloub se do řezu nevejde, zmenšete průměr');
    need(zb + R + 0.8, 'Kulový kloub');
    if (hDn < gp + 1) throw new Error('Spodní díl je na kloub příliš tenký');
    lower = KK.boolean(bot, cutTool({}, n, w - gp, bb), 'subtract');
    /* both faces at the joint slope away from the ball a little (a shallow cone), so the parts can tilt */
    const beta = Math.max(0, Math.min(25, (Number(f.angle) || 30) / 2 - 2)) * Math.PI / 180;
    if (beta > 0.01) {
      const Rb = Math.max(reach(1, 0), reach(-1, 0), reach(0, 1), reach(0, -1)) + 5, H = Rb * Math.tan(beta);
      lower = KK.boolean(lower, KK.boolean(lbox(-Rb, Rb, -Rb, Rb, -gp - H, -gp + 0.01), coneX(P(0, 0, -gp - H), n, Rb, 0.01, H), 'subtract'), 'subtract');
      upper = KK.boolean(upper, KK.boolean(lbox(-Rb, Rb, -Rb, Rb, -0.01, H), coneX(P(0, 0, 0), n, 0.01, Rb, H), 'subtract'), 'subtract');
    }
    lower = KK.boolean(lower, KK.boolean(cylN(c, rn, -gp - 0.5, zb), KK.translate(KK.primitive('sphere', { r: rb }), P(0, 0, zb)), 'union'), 'union');
    upper = KK.boolean(upper, coneX(P(0, 0, -0.01), n, ro + z0 + 0.01, ro - 0.4, z0 + 0.41), 'subtract');
    upper = KK.boolean(upper, KK.translate(KK.primitive('sphere', { r: R }), P(0, 0, zb)), 'subtract');
  } else if (kind === 'pin') {
    /* čepový kloub: knuckles round an axis along u lying in the cut (like a knee): the outer ones belong to the upper
       part, the middle one to the lower; a pin goes through all of them; V-shaped relief on both sides of the cut lets
       the parts swing by the given angle either way */
    const s0 = -reach(-1, 0), s1 = reach(1, 0), L = s1 - s0;
    let R = Math.min(reach(0, 1), reach(0, -1), hUp - 0.5, hDn - 0.5) * 0.97;
    const g = tol + 0.15, gk = tol + 0.2, rp = Math.min(d / 2, R * 0.45);
    if (R < 2 || L < 6 * gk + 3) throw new Error('Řez je na čepový kloub příliš malý');
    if (rp < 0.8) throw new Error('Čep je příliš tenký');
    const xa = s0 + L * 0.3, xb = s1 - L * 0.3, h = gk / 2, E = L + 10;
    const C = (a, b, r) => cylAlong(P(a, 0, 0), u, r, b - a);
    const beta = Math.max(5, Math.min(60, Number(f.angle) || 30)) / 2 * Math.PI / 180, Y = Math.max(reach(0, 1), reach(0, -1)) + 5, tz = Y * Math.tan(beta);
    const wedge = sg => KK.boolean(sprism([[0, -sg * 0.01], [Y, -sg * 0.01], [Y, sg * tz]], -E, E), sprism([[0, -sg * 0.01], [-Y, sg * tz], [-Y, -sg * 0.01]], -E, E), 'union');
    let up = KK.boolean(top, C(xa - h, xb + h, R + g), 'subtract'); up = KK.boolean(up, wedge(1), 'subtract');
    up = KK.boolean(up, KK.boolean(KK.boolean(C(s0 - 1, xa - h, R), C(xb + h, s1 + 1, R), 'union'), polys, 'intersect'), 'union');
    let lo = KK.boolean(bot, KK.boolean(C(s0 - 1, xa + h, R + g), C(xb - h, s1 + 1, R + g), 'union'), 'subtract'); lo = KK.boolean(lo, wedge(-1), 'subtract');
    lo = KK.boolean(lo, KK.boolean(C(xa + h, xb - h, R), polys, 'intersect'), 'union');
    const hole = C(s0 - 2, s1 + 2, rp + tol);
    upper = KK.boolean(up, hole, 'subtract'); lower = KK.boolean(lo, hole, 'subtract');
    extra.push({ name: 'Čep', polys: cylAlong([0, 0, 0], [0, 0, 1], rp, Math.max(2, L - 0.6)) });
  } else throw new Error('Neznámý typ konektoru');
  if (!lower.length || !upper.length) throw new Error('Konektor se nepodařilo vytvořit');
  return { lower, upper, pegs: extra.map(x => x.polys), extra, n, w, c, u, v };
}
/* ---------- Rozříznout křivkou: cut a body along a curve through clicked points ----------
   mode 'view': the curve is drawn on the view; the cut runs through it straight along the view direction f.d (like a
   cookie cutter), so it can zig-zag or wave across the body. mode 'around': the points lie on the body round an axis
   (f.axis through the body's middle); the cut runs from the curve straight in to the axis, so a cylinder parts into a
   top and a bottom with a shaped seam. f.smooth draws a smooth curve through the points, f.gap leaves a gap between the
   parts (the seam is moved by half of it each way). Returns the two parts and a direction to show them apart. */
function curveCut(polys, f) {
  const pts = (f.pts || []).map(p => p.map(Number)), gap = Math.max(0, Number(f.gap) || 0), bb = KK.bbox(polys);
  const span = Math.hypot(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]), BIG = span * 2 + 50;
  const c = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
  let toolA, toolB, apart;
  if (f.mode === 'around') {
    if (pts.length < 1) throw new Error('Klepněte alespoň na jeden bod na tělese');
    const ax = { x: 0, y: 1, z: 2 }[f.axis] === undefined ? 2 : { x: 0, y: 1, z: 2 }[f.axis];
    const ea = [0, 0, 0]; ea[ax] = 1;
    const e1 = [0, 0, 0]; e1[(ax + 1) % 3] = 1; const e2 = KK.cross(ea, e1);
    /* the points as angle round the axis and height along it, sorted by angle */
    let P = pts.map(p => { const d = KK.vsub(p, c); return [Math.atan2(KK.vdot(d, e2), KK.vdot(d, e1)), KK.vdot(d, ea)]; }).sort((p, q) => p[0] - q[0]);
    P = P.filter((p, i) => i === 0 || p[0] - P[i - 1][0] > 1e-3);
    const n = P.length, TAU = 2 * Math.PI;
    const at = i => { const k = ((i % n) + n) % n, wrap = Math.floor(i / n); return [P[k][0] + wrap * TAU, P[k][1]]; };
    const H = th => { /* height of the seam at angle th (periodic) */
      if (n === 1) return P[0][1];
      let i = 0; while (i < n - 1 && !(th >= at(i)[0] && th < at(i + 1)[0])) i++;
      if (!(th >= at(i)[0] && th < at(i + 1)[0])) { i = th < at(0)[0] ? -1 : n - 1; }
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2), t = (th - p1[0]) / (p2[0] - p1[0] || 1);
      if (!f.smooth) return p1[1] + (p2[1] - p1[1]) * t;
      const dt = p2[0] - p1[0], m1 = (p2[1] - p0[1]) / (p2[0] - p0[0] || 1) * dt, m2 = (p3[1] - p1[1]) / (p3[0] - p1[0] || 1) * dt;
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * p1[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * p2[1] + (t3 - t2) * m2;
    };
    const ths = []; const N = 180; for (let k = 0; k < N; k++) ths.push(-Math.PI + TAU * k / N);
    for (const p of P) ths.push(p[0]);
    ths.sort((p, q) => p - q);
    const T = ths.filter((t, i) => i === 0 || t - ths[i - 1] > 1e-4), hs = T.map(H);
    let rim = 0; for (const x of [bb.min, bb.max]) for (const y of [bb.min, bb.max]) for (const z of [bb.min, bb.max]) { const q = KK.vsub([x[0], y[1], z[2]], c), h = KK.vdot(q, ea); rim = Math.max(rim, Math.sqrt(Math.max(0, KK.vdot(q, q) - h * h))); }
    rim += 5; const r0 = Math.min(0.5, rim * 0.02), hmean = hs.reduce((s, h) => s + h, 0) / hs.length, hlo = Math.min(...hs) - BIG;
    const at3 = (r, th, h) => [0, 1, 2].map(k => c[k] + r * (Math.cos(th) * e1[k] + Math.sin(th) * e2[k]) + h * ea[k]);
    const solid = s => { /* everything below the seam, moved by s along the axis */
      const out = [], add = (v, want) => { const p = KK.mkPoly(v); if (!p) return; if (KK.vdot(p.n, want) < 0) { p.v.reverse(); p.n = p.n.map(x => -x); p.w = -p.w; } out.push(p); };
      const M = T.length, O = at3(0, 0, hmean + s);
      for (let k = 0; k < M; k++) {
        const j = (k + 1) % M, ta = T[k], tb = T[j], ha = hs[k] + s, hb = hs[j] + s, mid = ta + (((tb - ta) % TAU) + TAU) % TAU / 2;
        const Ia = at3(r0, ta, ha), Ib = at3(r0, tb, hb), Aa = at3(rim, ta, ha), Ab = at3(rim, tb, hb), Ba = at3(rim, ta, hlo), Bb = at3(rim, tb, hlo);
        add([O, Ia, Ib], ea); add([Ia, Aa, Ab], ea); add([Ia, Ab, Ib], ea);
        add([Ba, Bb, Ab, Aa], [0, 1, 2].map(i => Math.cos(mid) * e1[i] + Math.sin(mid) * e2[i]));
      }
      add(T.map(t => at3(rim, t, hlo)), ea.map(x => -x));
      return out;
    };
    toolA = solid(-gap / 2); toolB = solid(gap / 2); apart = ea.map(x => x * 6);
  } else {
    if (pts.length < 2) throw new Error('Klepněte alespoň na dva body křivky');
    const d = KK.vnorm((f.d || [0, 0, -1]).map(Number)), B0 = basisFromPlane(d, 0);
    let Q = pts.map(p => [KK.vdot(p, B0.u), KK.vdot(p, B0.v)]).filter((q, i, A) => i === 0 || Math.hypot(q[0] - A[i - 1][0], q[1] - A[i - 1][1]) > 1e-3);
    if (Q.length < 2) throw new Error('Body křivky splývají');
    if (f.smooth && Q.length > 2) Q = KK.splinePoints(Q, false, 12);
    const nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const off = s => Q.map((q, i) => { /* the polyline moved sideways by s (mitred corners) */
      const n1 = i > 0 ? nrm(Q[i - 1], q) : null, n2 = i < Q.length - 1 ? nrm(q, Q[i + 1]) : null;
      let m = n1 && n2 ? [n1[0] + n2[0], n1[1] + n2[1]] : (n1 || n2); const l = Math.hypot(m[0], m[1]) || 1; m = [m[0] / l, m[1] / l];
      const k = s / Math.max(0.35, m[0] * (n1 || n2)[0] + m[1] * (n1 || n2)[1]);
      return [q[0] + m[0] * k, q[1] + m[1] * k];
    });
    const tool = s => { /* the side on the left of the curve, through the whole body along the view */
      const R = off(s), a = R[0], b = R[R.length - 1], t0 = KK.vnorm([a[0] - R[1][0], a[1] - R[1][1], 0]), t1 = KK.vnorm([b[0] - R[R.length - 2][0], b[1] - R[R.length - 2][1], 0]);
      const D = KK.vnorm([b[0] - a[0], b[1] - a[1], 0]), L = [-D[1], D[0]];
      const E0 = [a[0] + t0[0] * BIG, a[1] + t0[1] * BIG], E1 = [b[0] + t1[0] * BIG, b[1] + t1[1] * BIG];
      let ring = [E0, ...R, E1, [E1[0] + L[0] * 3 * BIG, E1[1] + L[1] * 3 * BIG], [E0[0] + L[0] * 3 * BIG, E0[1] + L[1] * 3 * BIG]];
      if (KK.area2D(ring) < 0) ring = ring.reverse();
      const w = KK.vdot(c, d);
      return KK.extrudeProfiles([{ pts: ring, closed: true }], { o: [0, 0, 0], u: B0.u, v: B0.v, n: d }, w - BIG, w + BIG);
    };
    toolA = tool(gap / 2); toolB = tool(-gap / 2);
    const D = KK.vnorm([Q[Q.length - 1][0] - Q[0][0], Q[Q.length - 1][1] - Q[0][1], 0]);
    apart = [0, 1, 2].map(k => (-D[1] * B0.u[k] + D[0] * B0.v[k]) * 6);
  }
  const a = KK.boolean(polys, toolA, 'intersect'), b = KK.boolean(polys, toolB, 'subtract');
  if (!a.length || !b.length || Math.abs(KK.signedVolume(a)) < 1e-6 || Math.abs(KK.signedVolume(b)) < 1e-6) throw new Error('Křivka těleso nerozdělí; veďte ji přes celé těleso');
  return { a, b, apart };
}
/* ---------- Kloubový model: a body cut into segments joined by print-in-place hinges ----------
   The segments swing about vertical axes (they lie on the bed and move in the bed's plane, like an articulated snake or
   dragon). At each joint the right segment ends in a round knuckle, the left one has a matching hollow; a tongue of the
   left segment (a disc on a neck, in the middle of the height) sits in a slot of the knuckle, with a clearance all round,
   so the parts are trapped together yet print in one go without supports. */
function sectionAt(polys, a, x) {
  const mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity]; let any = false;
  for (const p of polys) for (let i = 0; i < p.v.length; i++) {
    const A = p.v[i], B = p.v[(i + 1) % p.v.length], da = A[a] - x, db = B[a] - x;
    if ((da < 0) === (db < 0) || da === db) continue;
    const t = da / (da - db); any = true;
    for (let k = 0; k < 3; k++) { const v = A[k] + (B[k] - A[k]) * t; if (v < mn[k]) mn[k] = v; if (v > mx[k]) mx[k] = v; }
  }
  return any ? { min: mn, max: mx } : null;
}
/* the section of a body by the plane (axis a) = x through the piece nearest to Q: a curved body (a snake in an S) may
   cross the plane in several places, only the one at the joint counts */
function sectionNear(polys, a, x, Q) {
  const segs = [], key = p => p.map(v => Math.round(v * 1e4)).join(',');
  for (const p of polys) {
    const pts = [];
    for (let i = 0; i < p.v.length; i++) {
      const A = p.v[i], B = p.v[(i + 1) % p.v.length], da = A[a] - x, db = B[a] - x;
      if ((da < 0) === (db < 0) || da === db) continue;
      const t = da / (da - db); pts.push([0, 1, 2].map(k => A[k] + (B[k] - A[k]) * t));
    }
    if (pts.length >= 2) segs.push([pts[0], pts[1]]);
  }
  if (!segs.length) return null;
  const parent = new Map(), find = k => { while (parent.get(k) !== k) { parent.set(k, parent.get(parent.get(k))); k = parent.get(k); } return k; };
  const add = k => { if (!parent.has(k)) parent.set(k, k); };
  for (const [p, q] of segs) { const kp = key(p), kq = key(q); add(kp); add(kq); parent.set(find(kp), find(kq)); }
  const boxes = new Map();
  for (const [p, q] of segs) {
    const r = find(key(p)); let b = boxes.get(r); if (!b) boxes.set(r, (b = { min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] }));
    for (const v of [p, q]) for (let k = 0; k < 3; k++) { if (v[k] < b.min[k]) b.min[k] = v[k]; if (v[k] > b.max[k]) b.max[k] = v[k]; }
  }
  let best = null, bd = Infinity;
  for (const b of boxes.values()) {
    let d = 0; for (let k = 0; k < 3; k++) if (k !== a) { const o = Math.max(b.min[k] - Q[k], 0, Q[k] - b.max[k]); d += o * o; }
    if (d < bd) { bd = d; best = b; }
  }
  return best;
}
/* ---------- Spona: a side release buckle (like on backpacks), both halves printed flat ----------
   Local frame: along +x from the back (x = 0, where a strap or webbing joins) to the front, bottom on z = 0, centred on
   y = 0. The female is a flat sleeve with windows in its sides near the back of the cavity; the male has a centre
   tongue and two springy prongs whose hooks snap into the windows (press them to release). The prongs bend in the
   bed's plane, which is how printed layers flex best; the sleeve's roof is one bridge. */
/* ---------- Součásti › Pružina: springs that print without supports and work ----------
   comp   – helical compression spring standing on the bed; the wire is a rhombus (its lower faces at 45°, so every
            coil prints on the one below without support) between two flat end rings
   flat   – zig-zag (serpentine) spring printed flat: it gives in its length, pulled or pushed, with pads at the ends
   spiral – flat spiral (clock) spring: a hub in the middle, an eye at the outer end; it turns back when wound */
const SPRING_GAP = 0.6; /* the least gap between coils or bends that still prints apart */
function springCircle(c, r, n = 48, flat = 0, ph = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) { const a = 2 * Math.PI * (i + ph) / n; let x = r * Math.cos(a), y = r * Math.sin(a); if (flat > 0 && y > r - flat) y = r - flat; pts.push([c[0] + x, c[1] + y]); }
  return pts;
}
/* a band of width t round a centre line (open polyline), ends cut square */
function springBand(pts, t) {
  const L = [], R = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
    let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
    L.push([pts[i][0] - dy * t / 2, pts[i][1] + dx * t / 2]); R.push([pts[i][0] + dy * t / 2, pts[i][1] - dx * t / 2]);
  }
  const loop = L.concat(R.reverse());
  return KK.area2D(loop) < 0 ? loop.reverse() : loop;
}
const SP_B = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
function springParts(f) {
  const kind = f.kind || 'comp', info = {};
  if (kind === 'comp') {
    /* the ends: one dead turn at each end filled flat – below the first turn down to the bed, above the last up to the
       top – so the spring stands on a flat ring and has a flat top, and every part still rests on the part below */
    const D = Math.max(4, Number(f.cD) || 20), d = Math.max(0.8, Number(f.cd) || 2), L = Math.max(3 * d, Number(f.cL) || 30), n = Math.max(1, Number(f.cn) || 5);
    const ends = f.cEnds !== false, rc = D / 2 - d / 2, turns = n + (ends ? 2 : 0);
    if (rc - d / 2 < 0.8) throw new Error('Drát je na tento průměr příliš silný');
    /* the wire's section: a rhombus (lower faces at 45°) with short upright sides w, so no two corners meet */
    const w = Math.min(0.1, d * 0.05), z0 = d / 2 + w, z1 = L - d / 2 - w, p = (z1 - z0) / turns;
    if (p < d + 2 * w + SPRING_GAP - 1e-9) throw new Error(`Závity by se dotýkaly – zmenšete počet závitů nebo tloušťku drátu, nebo prodlužte pružinu (nejvíc ${Math.max(1, Math.floor((z1 - z0) / (d + 2 * w + SPRING_GAP)) - (ends ? 2 : 0))} pracovních závitů)`);
    /* one sweep along the whole helix; at the ends (dead turns) the section reaches down to the bed or up to the top,
       and turns back to the plain wire over a short steep step (dl of a turn) */
    const dl = 0.03, seg = 48, N = Math.max(12, Math.ceil(turns * seg)), rings = [];
    const prof = tt => {
      const zc = z0 + p * tt;
      let lo = [zc - w, zc - w - d / 2], hi = [zc + w, zc + w + d / 2];
      if (ends && tt < 1) { const k = tt < 1 - dl ? 0 : (tt - (1 - dl)) / dl; lo = [lo[0] * k, lo[1] * k]; }
      if (ends && tt > turns - 1) { const k = tt > turns - 1 + dl ? 0 : 1 - (tt - (turns - 1)) / dl; hi = [L - (L - hi[0]) * k, L - (L - hi[1]) * k]; }
      return [[-d / 2, lo[0]], [0, lo[1]], [d / 2, lo[0]], [d / 2, hi[0]], [0, hi[1]], [-d / 2, hi[0]]];
    };
    const ts = []; for (let j = 0; j <= N; j++) ts.push(turns * j / N);
    if (ends) for (const x of [1 - dl, 1, turns - 1, turns - 1 + dl]) if (!ts.some(y => Math.abs(y - x) < 1e-9)) ts.push(x);
    ts.sort((x, y) => x - y);
    for (const tt of ts) { const th = 2 * Math.PI * tt, c = Math.cos(th), s2 = Math.sin(th); rings.push(prof(tt).map(([o, z]) => [(rc + o) * c, (rc + o) * s2, z])); }
    const out = [], add = v => { const q = KK.mkPoly(v); if (q) out.push(q); }, m = 6, R = rings.length - 1;
    for (let j = 0; j < R; j++) for (let k = 0; k < m; k++) { const k1 = (k + 1) % m, A = rings[j][k], B = rings[j][k1], C = rings[j + 1][k1], Dd = rings[j + 1][k]; add([A, B, C]); add([A, C, Dd]); }
    add(rings[0].slice().reverse()); add(rings[R].slice());
    const polys = KK.fixOrientation(out);
    Object.assign(info, { travel: n * (p - d - 2 * w), pitch: p, gap: p - d - 2 * w, L, D });
    return { polys, info };
  }
  if (kind === 'flat') {
    const Lp = Math.max(6, Number(f.fL) || 40), W = Math.max(4, Number(f.fW) || 15), t = Math.max(0.6, Number(f.ft) || 1.2), h = Math.max(0.6, Number(f.fh) || 6), n = Math.max(2, Math.round(Number(f.fn) || 6));
    const s = Lp / n, r = s / 2, A = W / 2 - r - t / 2;
    if (s - t < SPRING_GAP - 1e-9) throw new Error(`Ohyby by se dotýkaly – zmenšete počet ohybů nebo tloušťku pásku (nejvíc ${Math.max(2, Math.floor(Lp / (t + SPRING_GAP)))} ohybů)`);
    if (A < 0) throw new Error('Pružina je na tolik ohybů příliš úzká – rozšiřte ji nebo přidejte ohyby');
    /* the centre line: beams across the width, joined by half circles on alternate sides */
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const x = i * s, up = i % 2 === 0;
      pts.push([x, up ? -A : A], [x, up ? A : -A]);
      if (i < n) { const cy = up ? A : -A; for (let k = 1; k < 16; k++) { const a = Math.PI - Math.PI * k / 16; pts.push([x + r + r * Math.cos(a), cy + (up ? 1 : -1) * r * Math.sin(a)]); } }
    }
    const P = Math.max(4, t * 3, Number(f.fhole) > 0 ? Number(f.fhole) + 3 : 0), hole = Number(f.fhole) || 0, pad = f.fpad !== false;
    const prof = [{ t: 'poly', pts: springBand(pts, t), closed: true }];
    if (pad) {
      for (const [x0, x1] of [[-P, t / 2], [n * s - t / 2, n * s + P]]) {
        prof.push({ t: 'poly', pts: [[x0, -W / 2], [x1, -W / 2], [x1, W / 2], [x0, W / 2]], closed: true });
        if (hole > 0) prof.push({ t: 'poly', pts: springCircle([(x0 + x1) / 2 + (x0 < 0 ? -t / 4 : t / 4), 0], hole / 2, 32), closed: true });
      }
    }
    let polys = KK.extrudeProfiles(prof, SP_B, 0, h);
    polys = KK.translate(polys, [pad ? P : 0, 0, 0]);
    Object.assign(info, { gap: s - t, len: n * s + (pad ? 2 * P : t), W });
    return { polys, info };
  }
  /* spiral */
  const D = Math.max(10, Number(f.sD) || 40), n = Math.max(1, Number(f.sn) || 4), t = Math.max(0.6, Number(f.st) || 1.2), h = Math.max(0.6, Number(f.sh) || 6);
  const Rh = Math.max(2, (Number(f.sDh) || 10) / 2), hole = Math.max(0, Number(f.shole) || 0), eR = Math.max(2.6, t + 1.6);
  if (hole && hole / 2 > Rh - 1) throw new Error('Otvor je větší než náboj – zmenšete otvor nebo zvětšete náboj');
  /* the eye sits outside the last turn (its inner edge on the strip's inner edge), so it keeps the same gap from the
     turn below as the turns keep from each other, and nothing joins the spring to itself */
  const og = 0.3, r1 = D / 2 - 2 * eR + t / 2 - og, r0 = Rh + t / 2 + 0.5, pitch = (r1 - r0) / n;
  if (r1 <= r0) throw new Error('Náboj je na tento průměr příliš velký');
  if (pitch - t < SPRING_GAP - 1e-9) throw new Error(`Závity by se dotýkaly – zmenšete počet závitů nebo tloušťku pásku (nejvíc ${Math.max(1, Math.floor((r1 - r0) / (t + SPRING_GAP)))} závitů)`);
  const pts = [], M = Math.max(24, Math.ceil(n * 72));
  /* the strip leaves the hub and enters the eye at a slant (a short lead), never glancing along their edges */
  const ri = Math.max(hole / 2 + t / 2 + 0.4, Rh - 1.5 * t), a0 = -0.45;
  pts.push([ri * Math.cos(a0), ri * Math.sin(a0)]);
  for (let i = 0; i <= M; i++) { const th = 2 * Math.PI * n * i / M, r = r0 + (r1 - r0) * i / M; pts.push([r * Math.cos(th), r * Math.sin(th)]); }
  const thE = 2 * Math.PI * n, rE = r1 + eR - t / 2 + og, e = [rE * Math.cos(thE), rE * Math.sin(thE)], eh = Math.max(1.2, 2 * (eR - Math.max(1.2, t)));
  { const rIn = rE - eh / 2 - Math.min(0.6, (eR - eh / 2) / 2), b = thE + 0.35 * eR / rE; pts.push([rIn * Math.cos(b), rIn * Math.sin(b)]); }
  const prof = [{ t: 'poly', pts: springBand(pts, t), closed: true }, { t: 'poly', pts: springCircle([0, 0], Rh, 48), closed: true }, { t: 'poly', pts: springCircle(e, eR, 32), closed: true }];
  /* the strip starts clear of the hub's hole and ends clear of the eye's hole, so each hole is cut from its own disc */
  prof.push({ t: 'poly', pts: springCircle(e, eh / 2, 24), closed: true });
  if (hole > 0) prof.push({ t: 'poly', pts: springCircle([0, 0], hole / 2, 32, f.sflat ? hole * 0.18 : 0), closed: true });
  const polys = KK.extrudeProfiles(prof, SP_B, 0, h);
  Object.assign(info, { gap: pitch - t, D, eyeHole: eh });
  return { polys, info };
}
function buckleParts(f) {
  /* below 14 mm the buckle is the narrow kind: no centre tongue, 1.2 mm walls and prongs, smaller hooks and longer
     prongs (thin prongs bend more gently over a longer length) – it holds less, enough for a watch strap or a bracelet.
     9 mm is the least that still leaves the hooks room to spring in. */
  /* a low buckle (under 4.6 mm, e.g. on a 4 mm strap) gets a thinner floor and roof (down to 0.9 mm) and lower prongs
     (down to 1.2 mm), so it stays as high as the strap; 3.6 mm is the least */
  const Wf = Math.max(9, Number(f.w) || 25), H = Math.max(3.6, Number(f.h) || 8), g = Math.max(0.15, Number(f.gap) || 0.3), narrow = Wf < 14;
  /* centred (Součásti › Spona, f.center): the male's tongue and prongs are as high as its base (the whole height H)
     and the female is made taller to hold them, by its floor and roof and the clearance, so buckled the two are
     centred on each other (the female stands out evenly above and below). Otherwise the female is as high as the male
     (on a strap) and the prongs are lower, lying on the bed: buckled the male sits a step lower. */
  const center = !!f.center;
  const ws = narrow ? 1.2 : Math.max(1.6, Math.min(3, Wf * 0.08));
  const pw = narrow ? 1.2 : Math.max(1.6, Math.min(3, Wf * 0.1)), hk = narrow ? 1 : Math.min(ws * 0.85, 2);
  const tw0 = Math.max(1.2, Math.min(2, H * 0.16));
  const tw = center ? tw0 : (H - 2 * tw0 - 2 * g >= 1.6 ? tw0 : Math.max(0.9, Math.min(tw0, (H - 2 * g - 1.4) / 2)));
  const Hf = center ? H + 2 * (tw + g) : H; /* the female's height */
  const Wc = Wf - 2 * ws, hm = center ? H : H - 2 * tw - 2 * g, zoff = 0, zcav = tw + g;
  if (hm < 1.2 - 1e-6) throw new Error('Spona je příliš nízká; zvyšte výšku spony');
  /* the prongs' length (and so how far the male reaches into the female) can be set: f.len, at least the hook plus
     4 mm of springy prong */
  const lh = narrow ? Math.max(2.6, Wf * 0.22) : Math.max(3, Wf * 0.22);
  const Li = Number(f.len) > 0 ? Math.max(lh + 4, Math.min(80, Number(f.len))) : narrow ? Math.max(9, Wf * 0.9) : Wf * 0.75, Lc = Li + g;
  const tc = narrow ? 0 : Wc - 2 * (g + pw + hk + 0.8);
  if (narrow ? Wc / 2 - g - pw - hk < 0.4 - 1e-6 : tc < 2) throw new Error('Spona je příliš úzká; zvětšete šířku spony');
  /* the hooks' catch is undercut by 15° (a barb): a pull on the strap pushes the hooks deeper into the windows instead
     of squeezing the prongs together, so the buckle opens only by pressing the hooks */
  const ut = Math.tan(15 * Math.PI / 180);
  const slot = !!f.slot, sl = 3.5, sz = slot ? sl + 2 * 2.2 : 0; /* webbing slot zone at the back */
  const bw = Math.max(2.5, Wf * 0.3), Lf = sz + bw + Lc, Lb = sz + (narrow ? 3 : 4); /* a solid back long enough for a broad waist */
  const box = (x0, x1, y0, y1, z0, z1) => KK.translate(KK.primitive('box', { w: x1 - x0, d: y1 - y0, h: z1 - z0 }), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  const prism = (pts, z0, z1) => KK.extrudeProfiles([{ pts: KK.area2D(pts) < 0 ? pts.slice().reverse() : pts, closed: true }], { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, z0, z1);
  const rounded = (x0, x1, y0, y1, z0, z1, r) => prism(KK.profilePoints({ t: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0, fr: r }), z0, z1);
  /* female */
  /* on a strap the back (x = 0) is square, so the half meets the strap flush */
  const rc = Math.min(3, Wf * 0.12), sq = (p, h) => (f.squareBack ? KK.boolean(p, box(0, rc + 0.01, -Wf / 2, Wf / 2, 0, h), 'union') : p);
  let fem = sq(rounded(0, Lf, -Wf / 2, Wf / 2, 0, Hf, rc), Hf);
  fem = KK.boolean(fem, box(Lf - Lc, Lf + 1, -Wc / 2, Wc / 2, tw, Hf - tw), 'subtract');
  const wx0 = Lf - Lc, wx1 = Lf - Li + lh + g, yo0 = Wc / 2 - g;
  for (const sg of [-1, 1]) {
    /* the window's front edge leans like the hook's catch (wider outside) */
    const y0 = Wc / 2 - 0.1, y1 = Wf / 2 + 1, ex = y => wx1 + ut * (y - yo0);
    const wp = [[wx0, y0], [ex(y0), y0], [ex(y1), y1], [wx0, y1]].map(([x, y]) => [x, sg * y]);
    fem = KK.boolean(fem, prism(wp, tw, Hf - tw), 'subtract');
  }
  /* a broad scallop in each side over the window (the "waist" of a backpack buckle), so the hooks are easy to reach and
     press with finger and thumb. It ends exactly at the window's front edge, where the full side wall catches the hooks,
     and is a little deeper than the wall, so the hooks stand out of the scalloped side. */
  if (f.scallop !== false) {
    const hs = Math.max(3, Math.min((wx1 - wx0) * 1.1, (wx1 - sz - 1.5) / 2)), dm = ws + Math.min(1.2, hk), xs = wx1 - hs;
    const Rs = (hs * hs + dm * dm) / (2 * dm);
    for (const sg of [-1, 1]) fem = KK.boolean(fem, KK.translate(KK.primitive('cylinder', { r: Rs, h: Hf + 2 }), [xs, sg * (Wf / 2 + Rs - dm), Hf / 2]), 'subtract');
  }
  /* male: base, tongue, two prongs with hooks */
  let mal = sq(rounded(0, Lb, -Wf / 2, Wf / 2, 0, H, rc), H);
  if (!narrow) mal = KK.boolean(mal, box(Lb - 0.5, Lb + Li - 1, -tc / 2, tc / 2, zoff, zoff + hm), 'union');
  const xt = Lb + Li, xc = xt - lh;
  for (const sg of [-1, 1]) {
    const yo = Wc / 2 - g, yi = yo - pw;
    mal = KK.boolean(mal, box(Lb - 0.5, xt, sg < 0 ? -yo : yi, sg < 0 ? -yi : yo, zoff, zoff + hm), 'union');
    /* a fillet where the prong leaves the base (inner side), so the bend is not all at a sharp corner */
    const fr = Math.min(1, pw * 0.7);
    mal = KK.boolean(mal, prism([[Lb - 0.5, yi + 0.1], [Lb + fr, yi + 0.1], [Lb - 0.5, yi - fr - 0.5]].map(([x, y]) => [x, sg * y]), zoff, zoff + hm), 'union');
    /* hook: catch facing the base (undercut), a ramp towards the tip */
    const hp = [[xc + ut * 0.3, yo - 0.3], [xc - ut * hk, yo + hk], [xc + lh * 0.4, yo + hk], [xt, yo - 0.3]].map(([x, y]) => [x, sg * y]);
    const hook = prism(hp, zoff, zoff + hm);
    mal = KK.boolean(mal, hook, 'union');
  }
  if (slot) for (const part of ['f', 'm']) {
    const hole = box(2.2, 2.2 + sl, -(Wc / 2 - 0.5), Wc / 2 - 0.5, -1, Hf + 1);
    if (part === 'f') fem = KK.boolean(fem, hole, 'subtract'); else mal = KK.boolean(mal, hole, 'subtract');
  }
  return { female: fem, male: mal, Lf, Lb, H, Hf, Wf, zcav, narrow };
}
/* ---------- Jazyk a poutko: the clasp of a thin strap (like a printed watch strap) ----------
   Local frame as for the buckle. The female is a narrow upright U at the strap's end, open at the top; the male is a
   flat tongue split into three fingers. Worn, the strap's last links bend down and the tongue slides into the U, where
   it is held snugly (the slot is a touch narrower than the tongue; the fingers give). */
function tongueParts(f) {
  const W = Math.max(8, Number(f.w) || 16), h = Math.max(2, Number(f.h) || 3.5), fit = Number(f.fit === undefined ? -0.05 : f.fit);
  const tt = Math.max(1.2, Math.min(2, h * 0.5)), Lt = Math.max(8, Math.min(W * 0.9, 16)), wt = 1.5, slot = Math.max(0.6, tt + fit), hb = Math.max(h, 3);
  const Lu = 2 * wt + slot, Hu = hb + Lt + 1;
  const box = (x0, x1, y0, y1, z0, z1) => KK.translate(KK.primitive('box', { w: x1 - x0, d: y1 - y0, h: z1 - z0 }), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  let female = KK.boolean(box(0, Lu, -W / 2, W / 2, 0, Hu), box(wt, wt + slot, -W / 2 - 1, W / 2 + 1, hb, Hu + 1), 'subtract');
  /* a lead-in at the top of the slot */
  const lead = KK.extrudeProfiles([{ pts: [[wt - 0.6, Hu + 0.01], [wt, Hu - 0.8], [wt + slot, Hu - 0.8], [wt + slot + 0.6, Hu + 0.01]], closed: true }], { o: [0, 0, 0], u: [1, 0, 0], v: [0, 0, 1], n: [0, -1, 0] }, -W / 2 - 1, W / 2 + 1);
  female = KK.boolean(female, KK.fixOrientation(lead), 'subtract');
  const tw = W - 2;
  let male = box(-1, Lt, -tw / 2, tw / 2, 0, tt);
  for (const y of [-tw / 6, tw / 6]) male = KK.boolean(male, box(Lt * 0.3, Lt + 1, y - 0.4, y + 0.4, -1, tt + 1), 'subtract');
  /* rounded-off tip corners for an easy start */
  for (const sg of [-1, 1]) {
    const c = KK.extrudeProfiles([{ pts: [[Lt - 2, sg * tw / 2], [Lt + 0.1, sg * tw / 2], [Lt + 0.1, sg * (tw / 2 - 2)]].map(([x, y]) => [x, y]), closed: true }].map(q => ({ ...q, pts: KK.area2D(q.pts) < 0 ? q.pts.slice().reverse() : q.pts })), { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] }, -1, tt + 1);
    male = KK.boolean(male, c, 'subtract');
  }
  return { female, male, W, Lu, Lt };
}
/* Spojka kloubem: the two ends of a strap get the halves of an up/down joint, made to be snapped together (like the
   joints printed in parts), so the strap closes into a ring that opens again: the female (two arms with conical seats)
   at the start, the male (a tongue with cone lugs) at the end. Local frame like the buckle: back at x = 0, +x outwards. */
function jointEndParts(f) {
  const W = Math.max(5, Number(f.w) || 20), H = Math.max(2.4, Number(f.h) || 4), g = Math.max(0.15, Number(f.gap) || 0.4);
  const hz = H / 2, dp0 = Math.max(0.8, Math.min(hz * 0.6, 2)), Rr = Math.max(hz, dp0 + g * 1.42 + 1.2), Lp = Rr + g + 2.5;
  const blk = KK.translate(KK.primitive('box', { w: 2 * Lp, d: W, h: H }), [Lp, 0, H / 2]);
  const [A, B] = articulateCore(blk, { style: 'flex', axis: 'x', n: 1, at: [Lp], gap: g, angle: 30, snap: true });
  /* the male turned end for end, so its back is at x = 0 too */
  return { female: A, male: KK.transform(B, [-1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 2 * Lp, 0, 0, 1]) };
}
/* place a buckle half: local +x along dir (unit vector in the bed's plane), back at point o (z of the bed at o[2]) */
function placeLocal(polys, o, dir) {
  const c = dir[0], s2 = dir[1];
  return KK.transform(polys, [c, s2, 0, 0, -s2, c, 0, 0, 0, 0, 1, 0, o[0], o[1], o[2], 1]);
}
/* the clasp halves replace the ends of the strap (the strap keeps its length): the body is shortened at both ends by
   the length of the clasp parts, jointed, and the parts are joined on, the female at the start, the male at the end */
function articulate(polys, f) {
  const out = articulateParts(polys, f);
  if (!f.snap || f.style !== 'flex' || f.ends === 'fold') return out;
  /* printed in parts: the links are laid out apart along the chain, to be snapped together after printing */
  const a = f.axis === 'y' ? 1 : 0; let edge = -Infinity;
  return out.map(p => { const bb = KK.bbox(p), d = [0, 0, 0]; d[a] = edge === -Infinity ? 0 : Math.max(0, edge + 4 - bb.min[a]); edge = bb.max[a] + d[a]; return d[a] ? KK.translate(p, d) : p; });
}
function articulateParts(polys, f) {
  if (f.ends === 'fold') return articulateFold(polys, f);
  if (f.ends !== 'buckle' && f.ends !== 'tongue' && f.ends !== 'joint') return articulateCore(polys, f);
  const a = f.axis === 'y' ? 1 : 0, sAx = 1 - a, bb = KK.bbox(polys);
  /* the strap's section where the part joins it: a strap with rounded (or tapered) ends is narrower right at the tip,
     so the part is sized by the section at its back edge, found in two passes (the length depends on the width) */
  const Ls = bb.max[a] - bb.min[a];
  const parts = [[bb.min[a], -1], [bb.max[a], 1]].map(([xe, sg]) => {
    const secAt = d => sectionAt(polys, a, xe - sg * Math.min(d, Ls / 3));
    const make = sec => {
      const wEnd = sec.max[sAx] - sec.min[sAx], hEnd = sec.max[2] - sec.min[2];
      const B = f.ends === 'joint' ? jointEndParts({ w: Number(f.bw) || wEnd, h: hEnd, gap: f.gap })
        : f.ends === 'tongue' ? tongueParts({ w: Number(f.bw) || wEnd, h: hEnd })
        : buckleParts({ w: Number(f.bw) || Math.max(9, wEnd), h: Number(f.bh) || Math.max(3.6, hEnd), gap: f.bgap || 0.3, len: Number(f.bl) || 0, squareBack: true });
      const body = sg < 0 ? B.female : B.male;
      return { xe, sg, body, len: KK.bbox(body).max[0], sec };
    };
    let sec = null;
    for (const d of [0.6, 2, 4, 7, 10, 14, 18, 24, 30]) { const c = secAt(d); if (c && (!sec || c.max[sAx] - c.min[sAx] > sec.max[sAx] - sec.min[sAx] + 1e-6)) sec = c; }
    let P = make(sec || { min: bb.min, max: bb.max });
    const back = secAt(Math.max(0.6, P.len - 0.5));
    if (back && Math.abs((back.max[sAx] - back.min[sAx]) - (P.sec.max[sAx] - P.sec.min[sAx])) > 0.3) P = make(back);
    return P;
  });
  const L = bb.max[a] - bb.min[a], inner = L - parts[0].len - parts[1].len;
  if (inner < 6) throw new Error('Řemínek je na zapínání příliš krátký');
  /* the strap without its ends (1 mm is left under each part so they join) */
  const lo = bb.min[a] + parts[0].len - 1, hi = bb.max[a] - parts[1].len + 1, BIG = 4 * Math.max(...[0, 1, 2].map(k => bb.max[k] - bb.min[k])) + 100;
  const blo = bb.min.map(v => v - BIG), bhi = bb.max.map(v => v + BIG); blo[a] = lo; bhi[a] = hi;
  const keep = KK.translate(KK.primitive('box', { w: bhi[0] - blo[0], d: bhi[1] - blo[1], h: bhi[2] - blo[2] }), [0, 1, 2].map(k => (blo[k] + bhi[k]) / 2));
  const trimmed = KK.boolean(polys, keep, 'intersect');
  /* the end joints sit right behind the clasp parts (not a whole link's length away), so the parts swing with the
     strap; the other joints are spread evenly between them */
  let at = f.at;
  if (!(Array.isArray(f.at) && f.at.length)) {
    const n = Math.max(1, Math.min(40, Math.round(Number(f.n) || 4))), hz = Math.max(...parts.map(p => p.sec.max[2] - p.sec.min[2]));
    const hw = Math.max(...parts.map(p => p.sec.max[sAx] - p.sec.min[sAx])) / 2, st = f.style || 'disc';
    /* how far a joint reaches back from its plane: the up/down joint by its height, the others by half the width */
    const dj = Math.min((hi - lo) / (n + 1) - 1, st === 'flex' ? Math.max(3, hz * 0.75 + 1.5) : hw + 1.5), j0 = lo + 1 + dj, j1 = hi - 1 - dj;
    if (n >= 2 && j1 - j0 > (n - 1) * 4) at = Array.from({ length: n }, (_, i) => j0 + (j1 - j0) * i / (n - 1));
  }
  const out = articulateCore(trimmed, { ...f, ends: undefined, ...(at ? { at } : {}) });
  for (const [k, p] of [[0, parts[0]], [out.length - 1, parts[1]]]) {
    const o = [0, 0, p.sec.min[2]]; o[a] = p.xe - p.sg * p.len; o[sAx] = (p.sec.min[sAx] + p.sec.max[sAx]) / 2;
    const dir = [0, 0]; dir[a] = p.sg;
    out[k] = KK.boolean(out[k], placeLocal(p.body, o, dir), 'union');
  }
  return out;
}
/* Spona sklápěcí: a buckle as thin as the strap (after the printed watch straps). The male lies flat at the end; the
   female is printed standing up at the start (its thin cavity needs no bridge that way) on a narrow foot that turns in
   an up/down joint of the first link: after printing, fold it 90° outwards into the strap's line, mouth outwards. The
   foot carries diamond lugs that turn in round bores of the link's arms. */
function articulateFold(polys, f) {
  const a = f.axis === 'y' ? 1 : 0, sAx = 1 - a, bb = KK.bbox(polys), g = Math.max(0.15, Number(f.gap) || (f.style === 'hinge' ? 0.5 : 0.4));
  const ea = [0, 0, 0], es = [0, 0, 0], ez = [0, 0, 1]; ea[a] = 1; es[sAx] = 1;
  const BIG = 4 * Math.max(...[0, 1, 2].map(k => bb.max[k] - bb.min[k])) + 100;
  const P3 = (av, sv, zv) => { const p = [0, 0, zv]; p[a] = av; p[sAx] = sv; return p; };
  const boxAS = (ar, sr, zr) => { const lo = P3(ar[0], sr[0], zr[0]), hi = P3(ar[1], sr[1], zr[1]); return KK.translate(KK.primitive('box', { w: hi[0] - lo[0], d: hi[1] - lo[1], h: hi[2] - lo[2] }), [0, 1, 2].map(k => (lo[k] + hi[k]) / 2)); };
  const I = (p, q) => KK.boolean(p, q, 'intersect'), U = (p, q) => KK.boolean(p, q, 'union'), S = (p, q) => KK.boolean(p, q, 'subtract');
  const secS = sectionAt(polys, a, bb.min[a] + 0.6) || { min: bb.min, max: bb.max }, secE = sectionAt(polys, a, bb.max[a] - 0.6) || { min: bb.min, max: bb.max };
  const W = Number(f.bw) || (secS.max[sAx] - secS.min[sAx]), sc = (secS.min[sAx] + secS.max[sAx]) / 2, z0 = secS.min[2], zs = secS.max[2] - secS.min[2], zc = z0 + zs / 2, hz = zs / 2;
  /* thin buckle: cavity just thick enough for a male of ~1.6 mm */
  const T = Math.max(4.6, zs + 0.6), B = buckleParts({ w: Math.max(12, W), h: T, gap: f.bgap || 0.3 });
  const hw = W / 2, wa = Math.max(1.6, Math.min(3, hw * 0.22)), st = hw - wa - g;
  const dp = Math.max(0.8, Math.min(hz * 0.6, 2)), Rr = Math.max(hz, dp + g * 1.42 + 1.2), pd = Math.min(wa * 0.55, 1.4);
  if (st < 2 || zs < 2.4) throw new Error('Řemínek je na sklápěcí sponu příliš malý');
  const zw = zc + Rr + g, rise = Math.max(0, W / 2 - st), zb2 = zw + rise, Hup = zb2 - zc + B.Lf; /* height above the axis */
  /* the axis sits so that the folded female ends where the strap began; the male takes the strap's other end */
  const xpf = bb.min[a] + Hup, mlen = KK.bbox(B.male).max[0];
  if (bb.max[a] - mlen - xpf < 8) throw new Error('Řemínek je na zapínání příliš krátký');
  const lo = xpf - Rr - 0.5, hi = bb.max[a] - mlen + 1;
  const trimmed = I(polys, boxAS([lo, hi], [sc - BIG, sc + BIG], [z0 - BIG, z0 + BIG]));
  const out = articulateCore(trimmed, { ...f, ends: undefined });
  /* male at the end */
  { const o = [0, 0, secE.min[2]]; o[a] = bb.max[a] - mlen; o[sAx] = (secE.min[sAx] + secE.max[sAx]) / 2; const dir = [0, 0]; dir[a] = 1; out[out.length - 1] = U(out[out.length - 1], placeLocal(B.male, o, dir)); }
  /* the first link: arms round about the axis, the middle hollowed round for the female's foot, bores for its lugs */
  const Q = P3(xpf, sc, zc), along = r => { const o = Q.slice(); o[sAx] -= BIG / 2; return cylAlong(o, es, r, BIG); };
  const cylR = along(Rr), cylG = along(Rr + g);
  const halfB = boxAS([xpf + g / 2, xpf + BIG], [sc - BIG, sc + BIG], [z0 - BIG, z0 + BIG]);
  const inner = boxAS([xpf - BIG, xpf + BIG], [sc - st, sc + st], [z0 - BIG, z0 + BIG]);
  const outer = S(boxAS([xpf - BIG, xpf + BIG], [sc - BIG, sc + BIG], [z0 - BIG, z0 + BIG]), boxAS([xpf - BIG, xpf + BIG], [sc - st - g, sc + st + g], [z0 - BIG, z0 + BIG]));
  let link = out[0];
  link = U(I(link, I(S(halfB, cylG), inner)), I(link, I(U(halfB, cylR), outer)));
  for (const sg of [-1, 1]) { const o = Q.slice(); o[sAx] = sc + sg * st; link = S(link, cylAlong(o, KK.vmul(es, sg), dp + g, g + pd + g)); }
  /* the female, standing: foot (round about the axis), neck, a 45° widening, then the buckle's female, mouth up */
  const slab = boxAS([xpf - BIG, xpf + BIG], [sc - BIG, sc + BIG], [z0, z0 + BIG]);
  let fem = I(I(cylR, inner), slab);
  fem = U(fem, boxAS([xpf - T / 2, xpf + T / 2], [sc - st, sc + st], [zc, zw + 0.01]));
  { const n = KK.cross(es, ez), sgn = KK.vdot(n, ea) > 0 ? 1 : -1, pts = [[sc - st, zw], [sc + st, zw], [sc + W / 2, zb2 + 0.01], [sc - W / 2, zb2 + 0.01]];
    const tr = KK.extrudeProfiles([{ pts, closed: true }], { o: [0, 0, 0], u: es, v: ez, n }, sgn > 0 ? xpf - T / 2 : -(xpf + T / 2), sgn > 0 ? xpf + T / 2 : -(xpf - T / 2));
    fem = U(fem, KK.fixOrientation(tr)); }
  { const m = a === 0 ? [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, xpf - T / 2, sc, zb2, 1] : [0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, sc, xpf - T / 2, zb2, 1];
    fem = U(fem, KK.fixOrientation(KK.transform(B.female, m))); }
  /* diamond lugs on the foot's sides */
  { const n = KK.cross(ea, ez), sgn = KK.vdot(n, es) > 0 ? 1 : -1, d = [[xpf - dp, zc], [xpf, zc - dp], [xpf + dp, zc], [xpf, zc + dp]];
    for (const sg of [-1, 1]) {
      const s0 = sc + sg * (st - 0.3), s1 = sc + sg * (st + g + pd), lo2 = Math.min(s0, s1), hi2 = Math.max(s0, s1);
      const lug = KK.extrudeProfiles([{ pts: d, closed: true }], { o: [0, 0, 0], u: ea, v: ez, n }, sgn > 0 ? lo2 : -hi2, sgn > 0 ? hi2 : -lo2);
      fem = U(fem, KK.fixOrientation(lug));
    } }
  out[0] = link;
  out.unshift(fem);
  out.foldAxis = { Q, es, angle: (KK.vdot(KK.cross(es, ez), ea) > 0 ? -1 : 1) * Math.PI / 2 };
  return out;
}
/* joints along drawn cuts may be oblique (f.tilt: the turn of each joint's plane about the vertical, in degrees, paired
   with f.at): they are made one by one, each with the rest of the body turned so that its cut is square to the axis */
function articulateOblique(polys, f) {
  const a = f.axis === 'y' ? 1 : 0, s = 1 - a, bb = KK.bbox(polys), m = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
  /* along a curve (f.atS: the side position of each joint, in the curve's order) the joints may turn further */
  const lim = Array.isArray(f.atS) ? 80 : 60;
  let pairs = f.at.map((x, i) => [Number(x), Math.max(-lim, Math.min(lim, Number((f.tilt || [])[i]) || 0)), Array.isArray(f.atS) ? Number(f.atS[i]) : m[s]]).filter(p => p[0] > bb.min[a] + 1 && p[0] < bb.max[a] - 1);
  if (!Array.isArray(f.atS)) pairs = pairs.sort((p, q) => p[0] - q[0]);
  if (!pairs.length) throw new Error('Žádný z řezů neprotíná článkovanou část tělesa');
  const rotZ = (P, Q, deg) => { const t = deg * Math.PI / 180, c = Math.cos(t), sn = Math.sin(t); return KK.transform(P, [c, sn, 0, 0, -sn, c, 0, 0, 0, 0, 1, 0, Q[0] - c * Q[0] + sn * Q[1], Q[1] - sn * Q[0] - c * Q[1], 0, 1]); };
  const out = []; let rest = polys;
  for (const [x, t, sv] of pairs) {
    const Q = m.slice(); Q[a] = x; Q[s] = sv;
    const segs = articulateCore(rotZ(rest, Q, -t), { ...f, at: [x], tilt: undefined, atS: undefined, n: 1, near: Array.isArray(f.atS) ? Q : undefined });
    if (segs.length !== 2) throw new Error('Kloub se nepodařilo vytvořit');
    out.push(rotZ(segs[0], Q, t)); rest = rotZ(segs[1], Q, t);
  }
  out.push(rest);
  return out;
}
/* the FlexiJoint cutter with its flat faces rebuilt as whole polygons (the mesh had vertices inside them, which then
   stayed in the cut faces and folded when a neighbouring face was moved) */
let flexiCache = null;
const FLEXI_LOW = -7.7; /* the cup's lowest point below the cutter's centre: it is put 0.3 mm (scaled) under the bed, so the upright eye stands on the bed, coming out of the bottom wall */
function flexiTool() {
  if (flexiCache) return flexiCache;
  /* the flat disc is remade exactly (its own faces whole), only the middle (the cup, the ball's room and the holes the
     neck passes through, all within r 7.75) is taken from the mesh */
  const T = libPolys({ key: 'flexneg' }), h = 1.382, rc = 7.75;
  const cyl = (r, x0, x1) => cylAlong([x0, 0, 0], [1, 0, 0], r, x1 - x0);
  const disc = KK.boolean(cyl(16.99, -h, h), cyl(rc, -h - 1, h + 1), 'subtract'), mid = KK.boolean(T, cyl(rc, -10, 10), 'intersect');
  return (flexiCache = { disc, mid });
}
/* the separate shells of a solid (polygons joined through shared corners) */
function shellsOf(P) {
  const par = P.map((_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, seen = new Map();
  P.forEach((p, i) => p.v.forEach(q => { const k = KK.qk(q); if (seen.has(k)) par[find(i)] = find(seen.get(k)); else seen.set(k, i); }));
  const g = new Map(); P.forEach((p, i) => { const r = find(i); if (!g.has(r)) g.set(r, []); g.get(r).push(p); });
  return [...g.values()].filter(sh => KK.signedVolume(sh) > 1e-3);
}
/* the separate parts of a solid: its outer shells, each with the hollows (inner shells) that lie inside it; largest first */
function partsOf(P) {
  const par = P.map((_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, seen = new Map();
  P.forEach((p, i) => p.v.forEach(q => { const k = KK.qk(q); if (seen.has(k)) par[find(i)] = find(seen.get(k)); else seen.set(k, i); }));
  const g = new Map(); P.forEach((p, i) => { const r = find(i); if (!g.has(r)) g.set(r, []); g.get(r).push(p); });
  const all = [...g.values()].map(sh => ({ sh, v: KK.signedVolume(sh) })), outer = all.filter(x => x.v > 1e-3).sort((a, b) => b.v - a.v), inner = all.filter(x => x.v < -1e-3);
  if (outer.length <= 1) return [P];
  const parts = outer.map(x => ({ polys: x.sh.slice(), v: x.v, test: null }));
  for (const h of inner) {
    const q = h.sh[0].v[0];
    let best = null; for (const pt of parts) { pt.test = pt.test || insideTest(pt.polys); if (pt.test(q) && (!best || pt.v < best.v)) best = pt; }
    (best || parts[0]).polys.push(...h.sh);
  }
  return parts.map(x => x.polys);
}
/* a point-in-solid test by ray parity (one fixed skew direction) */
function insideTest(polys) {
  const dir = KK.vnorm([0.5773, 0.6131, 0.5401]), list = polys.map(p => ({ p, dn: KK.vdot(p.n, dir) }));
  return q => { let k = 0; for (const { p, dn } of list) { if (Math.abs(dn) < 1e-12) continue; const t = (p.w - KK.vdot(p.n, q)) / dn; if (t <= 1e-9) continue; if (KK.pointInConvex([q[0] + t * dir[0], q[1] + t * dir[1], q[2] + t * dir[2]], p, 1e-9)) k++; } return k % 2 === 1; };
}
function articulateCore(polys, f) {
  if (Array.isArray(f.at) && (Array.isArray(f.atS) || (Array.isArray(f.tilt) && f.tilt.some(t => Math.abs(Number(t) || 0) > 0.5)))) return articulateOblique(polys, f);
  const a = f.axis === 'y' ? 1 : 0, sAx = 1 - a, bb = KK.bbox(polys), g = Math.max(0.15, Number(f.gap) || (f.style === 'hinge' ? 0.5 : 0.4));
  const L = bb.max[a] - bb.min[a], n = Math.max(1, Math.min(40, Math.round(Number(f.n) || 4))), th = Math.max(5, Math.min(60, Number(f.angle) || 30)) * Math.PI / 180;
  const BIG = 4 * Math.max(bb.max[0] - bb.min[0], bb.max[1] - bb.min[1], bb.max[2] - bb.min[2]) + 100;
  const box = (lo, hi) => KK.translate(KK.primitive('box', { w: hi[0] - lo[0], d: hi[1] - lo[1], h: hi[2] - lo[2] }), [0, 1, 2].map(k => (lo[k] + hi[k]) / 2));
  const C = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
  const span = (k, lo, hi) => { const l = C.map(v => v - BIG / 2), h = C.map(v => v + BIG / 2); l[k] = lo; h[k] = hi; return [l, h]; };
  const vcyl = (P, r, z0, z1) => cylAlong([P[0], P[1], z0], [0, 0, 1], r, z1 - z0);
  const rotAbout = (polysR, Pc, ax, ang) => { /* rotation about the line through Pc along unit vector ax */
    const [x, y, z] = ax, c = Math.cos(ang), sn = Math.sin(ang), t = 1 - c;
    const Rm = [[t * x * x + c, t * x * y - sn * z, t * x * z + sn * y], [t * x * y + sn * z, t * y * y + c, t * y * z - sn * x], [t * x * z - sn * y, t * y * z + sn * x, t * z * z + c]];
    const tr = [0, 1, 2].map(i => Pc[i] - (Rm[i][0] * Pc[0] + Rm[i][1] * Pc[1] + Rm[i][2] * Pc[2]));
    return KK.transform(polysR, [Rm[0][0], Rm[1][0], Rm[2][0], 0, Rm[0][1], Rm[1][1], Rm[2][1], 0, Rm[0][2], Rm[1][2], Rm[2][2], 0, tr[0], tr[1], tr[2], 1]);
  };
  const rotZ = (polysR, P, ang) => { const c = Math.cos(ang), sn = Math.sin(ang); return KK.transform(polysR, [c, sn, 0, 0, -sn, c, 0, 0, 0, 0, 1, 0, P[0] - c * P[0] + sn * P[1], P[1] - sn * P[0] - c * P[1], 0, 1]); };
  const at = Array.isArray(f.at) && f.at.length ? f.at.map(Number).filter(x => x > bb.min[a] + 1 && x < bb.max[a] - 1).sort((p, q) => p - q) : Array.from({ length: n }, (_, i) => bb.min[a] + L * (i + 1) / (n + 1));
  if (!at.length) throw new Error('Žádná z čar neprotíná článkovanou část tělesa');
  const out = []; let rest = polys;
  const I = (p, q) => KK.boolean(p, q, 'intersect'), U = (p, q) => KK.boolean(p, q, 'union'), S = (p, q) => KK.boolean(p, q, 'subtract');
  /* a box given per axis: [chain axis range], [side axis range], [z range] */
  const boxAS = (ar, sr, zr) => { const lo = [0, 0, 0], hi = [0, 0, 0]; lo[a] = ar[0]; hi[a] = ar[1]; lo[sAx] = sr[0]; hi[sAx] = sr[1]; lo[2] = zr[0]; hi[2] = zr[1]; return box(lo, hi); };
  /* the ball joint was taken out of the app: an older design that has one gets the disc joint */
  const style = !f.style || f.style === 'ball' ? 'disc' : f.style;
  /* room to swing: each segment keeps only a wedge of half-angle 90° − θ/2 around the chain axis at the joint (outside
     the knuckle), so the two can turn ±θ without touching */
  const ea = [0, 0, 0], es = [0, 0, 0]; ea[a] = 1; es[sAx] = 1;
  const XY = { o: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
  const wedge = (P, dirSign, alpha) => {
    const pts = [[P[0], P[1]]], M = 24;
    for (let i = 0; i <= M; i++) {
      const ang = -alpha + 2 * alpha * i / M, u = Math.cos(ang) * dirSign * BIG, v = Math.sin(ang) * BIG;
      pts.push([P[0] + ea[0] * u + es[0] * v, P[1] + ea[1] * u + es[1] * v]);
    }
    if (KK.area2D(pts) < 0) pts.reverse();
    return KK.extrudeProfiles([{ pts, closed: true }], XY, KK.bbox(polys).min[2] - BIG, KK.bbox(polys).max[2] + BIG);
  };
  const alpha = Math.PI / 2 - th / 2 - 2 * Math.PI / 180;
  for (const xp of at) {
    const sec = f.near ? sectionNear(rest, a, xp, f.near) : sectionAt(rest, a, xp);
    if (!sec) throw new Error('Kloub mimo těleso');
    const sc = (sec.min[sAx] + sec.max[sAx]) / 2, zc = (sec.min[2] + sec.max[2]) / 2, zs = sec.max[2] - sec.min[2], hw = (sec.max[sAx] - sec.min[sAx]) / 2;
    const P = [0, 0, 0]; P[a] = xp; P[sAx] = sc;
    const z0 = zc - BIG / 2, z1 = zc + BIG / 2, far = BIG / 2;
    let A, B;
    if (style === 'flexi') {
      /* Flexi: the cutter of the FlexiJoint maker (js/partslib.js, flexneg) is taken away from the body at the joint: a
         thin disc (the gap between the segments) with a cup round a ball in its middle, so what is left is two segments
         held together by the ball in the cup, printed in one piece. The cutter stands across the chain at the joint,
         scaled to the section (up to 4×; its gaps grow with it); a body wider than its disc is cut
         through by a plain slab of the disc's thickness round it. The two parts are told apart by their shells. */
      const T0 = flexiTool(), core = 6.82, half = 1.382, disc = 16.99;
      /* it stands on the bed (the cup's bottom just under it, so the upright eye comes out of the bottom wall) when the
         cup fits the body there; on a round body (narrow at the bottom) it is lifted towards the middle, or made smaller */
      const inside = insideTest(rest), zb = sec.min[2], fitsAt = (s, tz) => {
        for (const [dx, r] of [[0, -FLEXI_LOW], [5, core], [-5, core]]) for (let i = 0; i < 24; i++) {
          const t = i / 24 * 2 * Math.PI, rr = r * s + 0.8, q = [0, 0, tz + rr * Math.sin(t)]; q[a] = xp + dx * s; q[sAx] = sc + rr * Math.cos(t);
          if (q[2] < zb + 0.05) continue; /* open to the bed on purpose */
          if (!inside(q)) return false;
        }
        return true;
      };
      let s = Math.min(4, (hw - 1) / 7.7, (zs - 1) / 15.4), tz = null;
      for (; s >= 0.35 && tz === null; s *= 0.94) {
        const low = zb - (FLEXI_LOW + 0.3) * s + (Number(f._flexiDz) || 0);
        for (const t of f.flexiBed === false ? [zc] : [low, (low + zc) / 2, zc]) if (fitsAt(s, t)) { tz = t; break; }
        if (tz !== null) break;
      }
      if (tz === null) throw new Error('Těleso je v místě kloubu na kloub Flexi příliš malé; použijte méně kloubů nebo jiný typ');
      if (Array.isArray(f._dbg)) f._dbg.push({ s, tz });
      const ez = [0, 0, 1], ey = KK.cross(ez, ea), M = [ea[0] * s, ea[1] * s, ea[2] * s, 0, ey[0] * s, ey[1] * s, ey[2] * s, 0, 0, 0, s, 0, P[0], P[1], tz, 1];
      const reach = Math.hypot(hw, Math.max(tz - sec.min[2], sec.max[2] - tz));
      let cut = S(S(rest, KK.transform(T0.disc, M)), KK.transform(T0.mid, M));
      if (reach > (disc - 0.6) * s) { /* the slab round the disc */
        const ring = S(boxAS([xp - half * s, xp + half * s], [sc - far, sc + far], [z0, z1]), cylAlong(P.map((v, k) => k === 2 ? tz : v - ea[k] * (half * s + 1)), ea, (disc - 0.5) * s, 2 * half * s + 2));
        cut = S(cut, ring);
      }
      const parts = shellsOf(cut), L = [], Rp = [];
      for (const sh of parts) { const b = KK.bbox(sh), m = (b.min[a] + b.max[a]) / 2; (m < xp ? L : Rp).push(...sh); }
      if (!L.length || !Rp.length) throw new Error('Kloub Flexi se nepodařilo vytvořit (díly se neoddělily)');
      A = KK.rebuildFaces(L); B = KK.rebuildFaces(Rp);
    } else if (style === 'ring') {
      /* Očka (after the printed chain toys): two round rings interlocked like chain links at right angles; each passes
         through the other's centre. The left segment's ring A leans back 40° (its plane holds the axis across), the
         right segment's ring B stands upright along the chain, its bottom flattened on the bed; on flat straps that
         are too low for that, A lies flat instead. The right segment turns about A's axis through A's centre PA (bends
         sideways) and about the axis across through B's centre PB (bends up and down); both turns spin the rings within
         themselves, so only the bodies' faces limit the swing. The cut-outs are as on the toys, all faces at 45° or
         steeper: a V notch in the front of the left segment along A's axis, where B passes, and a V groove across the
         back of the right segment, where A passes. */
      const zmin = sec.min[2], ez = [0, 0, 1];
      /* the rings must stay inside the body (a round body is narrower near its top and bottom): candidate layouts are
         tried, largest first, and the first whose rings (with a 0.3 mm wall) lie wholly inside the body is taken */
      const inside = (() => {
        const dir = KK.vnorm([0.5773, 0.6131, 0.5401]), list = rest.map(p => ({ p, dn: KK.vdot(p.n, dir) }));
        return q => { let k = 0; for (const { p, dn } of list) { if (Math.abs(dn) < 1e-12) continue; const t = (p.w - KK.vdot(p.n, q)) / dn; if (t <= 1e-9) continue; if (KK.pointInConvex([q[0] + t * dir[0], q[1] + t * dir[1], q[2] + t * dir[2]], p, 1e-9)) k++; } return k % 2 === 1; };
      })();
      const ringFits = (P, ax, R, r) => {
        const b1 = Math.abs(ax[2]) > 0.9 ? KK.vnorm(KK.cross(ax, [1, 0, 0])) : KK.vnorm(KK.cross(ax, [0, 0, 1])), b2 = KK.cross(ax, b1), m = r + 0.3;
        for (let i = 0; i < 36; i++) for (let j = 0; j < 8; j++) {
          const f1 = i / 36 * 2 * Math.PI, f2 = j / 8 * 2 * Math.PI, rr = R + m * Math.cos(f2);
          const q = [0, 1, 2].map(k => P[k] + rr * (Math.cos(f1) * b1[k] + Math.sin(f1) * b2[k]) + m * Math.sin(f2) * ax[k]);
          if (q[2] < zmin + 0.05) continue; /* the bed flattens it there */
          if (!inside(q)) return false;
        }
        return true;
      };
      const layout = (lean, r, mid) => {
        const R = 2 * r + g + 0.3, be = lean ? 40 * Math.PI / 180 : 0;
        const u = [0, 1, 2].map(k => ea[k] * Math.cos(be) + ez[k] * Math.sin(be)), e1 = [0, 1, 2].map(k => ez[k] * Math.cos(be) - ea[k] * Math.sin(be));
        let zb = zmin + R + (lean ? 0.5 : 1) * r;
        if (mid) { /* the pair centred on the section's height (for round bodies) */
          const top = R + r, lo = Math.min(-(R + r), -2 * R * Math.sin(be) - r); /* B round PB; A lies lower by R sin 40° */
          zb = zc - (top + lo) / 2;
        }
        const PB = [0, 0, zb]; PB[a] = xp + R * Math.cos(be) / 2; PB[sAx] = sc;
        const PA = PB.map((v, k) => v - R * u[k]);
        return { R, r, be, u, e1, PA, PB };
      };
      let L = null;
      const r0 = Math.min((hw - g - 0.6) / 3, (zs - 2 * g - 0.6) / 5.5, 2.2), r1 = Math.min((hw - 2 * g - 1.1) / 3, (zs / 2 - g - 0.3) / 3, 2.2);
      /* first with the standing ring on the bed (as on the toys), only then lifted to the widest height */
      for (const mid of [false, true]) {
        for (const [lean, rmax] of [[true, r0], [false, r1]]) {
          for (let rt = rmax; !L && rt >= 0.7; rt *= 0.88) {
            const T = layout(lean, rt, mid);
            if (ringFits(T.PA, T.e1, T.R, rt) && ringFits(T.PB, es, T.R, rt)) L = T;
          }
          if (L) break;
        }
        if (L) break;
      }
      if (!L) throw new Error('Těleso je v místě kloubu na očka příliš malé; použijte méně kloubů nebo jiný typ');
      const { R, r, be, u, e1, PA, PB } = L, e2 = es, cl = r + g + 0.4;
      if (Array.isArray(f._dbg)) f._dbg.push(L);
      const toAxis = (P, ax) => { /* a torus about axis ax */
        const t = KK.primitive('torus', { R, t: r }), c = KK.cross([0, 0, 1], ax), sn = Math.hypot(...c), cs = ax[2];
        return KK.translate(sn < 1e-9 ? t : rotAbout(t, [0, 0, 0], c.map(v => v / sn), Math.atan2(sn, cs)), P);
      };
      const bed = boxAS([xp - far, xp + far], [sc - far, sc + far], [zmin, z1]);
      const ringA = I(toAxis(PA, e1), bed), ringB = I(toAxis(PB, e2), bed);
      const frame = (ax, dir) => ({ o: [0, 0, 0], u: dir, v: KK.cross(ax, dir), n: ax });
      const prism = (B0, Q, pts, h) => { /* a prism of a 2D outline around Q in frame B0, h along its normal both ways */
        const qu = KK.vdot(Q, B0.u), qv = KK.vdot(Q, B0.v), qn = KK.vdot(Q, B0.n), P2 = pts.map(([x, y]) => [qu + x, qv + y]);
        return KK.extrudeProfiles([{ pts: KK.area2D(P2) < 0 ? P2.reverse() : P2, closed: true }], B0, qn - h, qn + h);
      };
      const wedgeAx = (Q, ax, dirSign) => { /* keeps the side dirSign within ±alpha of the chain, about axis ax */
        const pts = [[0, 0]], M = 24;
        for (let i = 0; i <= M; i++) { const t = -alpha + 2 * alpha * i / M; pts.push([Math.cos(t) * dirSign * BIG, Math.sin(t) * BIG]); }
        return prism(frame(ax, ea), Q, pts, BIG); /* the gap's bisector runs along the chain (level), not along u */
      };
      const V = (B0, Q, dist, open, h) => prism(B0, Q, [[-dist * open, 0], [-dist * open + open * BIG, BIG], [-dist * open + open * BIG, -BIG]], h);
      /* the left segment's front is upright (as on the toys): ring B reaches back past PA by R(1 − cos 40°) at most */
      const back = R * (1 - Math.cos(be)), PF = PA.slice(); PF[a] -= back;
      const notch = V(frame(ez, ea), PF, cl * Math.SQRT2, 1, BIG);       /* apex behind PA, open forwards, upright */
      const groove = V(frame(es, ea), PB, cl * Math.SQRT2, -1, R + r + g + 0.5); /* apex ahead of PB, open backwards */
      A = I(I(I(rest, boxAS([xp - far * 2, xp], [sc - far, sc + far], [z0, z1])), wedgeAx(PF, ez, -1)), wedgeAx(PB, e2, -1));
      A = U(S(A, notch), ringA);
      B = I(I(I(rest, boxAS([xp, xp + far * 2], [sc - far, sc + far], [z0, z1])), wedgeAx(PF, ez, 1)), wedgeAx(PB, e2, 1));
      B = U(S(B, groove), ringB);
    } else if (style === 'chain') {
      /* two interlocked eyes, like chain links printed flat: an upright ring of the left segment along the chain and an
         upright ring of the right segment across it, alternating orientation. Every bar that closes a ring is a short
         bridge between two posts standing on the bed, and the ring of the right segment is lifted over the bottom bar of
         the left one, so nothing hangs in the air and nothing touches. Heights: 4 bars and 3 gaps fill the section. */
      const zb = sec.min[2], w = Math.max(1, Math.min(3.5, (zs * 0.92 - 3 * g) / 4)), t = w;
      const zbb = zb + w + g, zA1 = zbb + 2 * w + g, zb1 = zA1 + g + w;
      /* room for the swing: the left eye is long enough for the crossing eye to tilt either way, and the posts of the
         crossing eye stand far enough apart for the left eye's end to swing between them */
      const tb = w; let SI = 0, SO = 0, e = 0, aR1 = 0;
      for (let tc = Math.min(th, 25 * Math.PI / 180); ; tc -= 2.5 * Math.PI / 180) { /* less swing on a narrow body */
        const sn = Math.sin(Math.max(0, tc)); SI = t / 2 + g + 0.3; SO = SI + w;
        for (let it = 0; it < 3; it++) { e = SO * sn; aR1 = xp + tb / 2 + g + e + w; SI = t / 2 + g + 0.3 + (aR1 - xp) * sn; SO = SI + w; }
        if (SO <= hw || tc <= 0) break;
      }
      if (w < 1 || SO > hw || zb1 > sec.max[2] + 1e-6) throw new Error('Těleso je v místě kloubu na očka příliš malé; použijte méně kloubů, jiný typ nebo menší natočení');
      const aA = xp - tb / 2 - g - e, aB = aR1 + g, fr = w * 0.9;
      /* a rounded ring in a plane: outer and inner rounded rectangles, extruded by its thickness */
      const ring = (Bp, ox, oy, ow, oh, ix, iy, iw, ih, d0, d1) => {
        const outer = KK.extrudeProfiles([{ pts: KK.profilePoints({ t: 'rect', x: ox, y: oy, w: ow, h: oh, fr }), closed: true }], Bp, d0, d1);
        const inner = KK.extrudeProfiles([{ pts: KK.profilePoints({ t: 'rect', x: ix, y: iy, w: iw, h: ih, fr: Math.min(fr * 0.5, iw / 3, ih / 3) }), closed: true }], Bp, d0 - 1, d1 + 1);
        return S(outer, inner);
      };
      const ea = [0, 0, 0], es = [0, 0, 0], ez = [0, 0, 1]; ea[a] = 1; es[sAx] = 1;
      /* left eye: in the plane along the chain (u = chain axis, v = up), thickness t across */
      const nA = KK.cross(ea, ez), oA = [0, 0, 0]; oA[sAx] = sc; const BA = { o: oA, u: ea, v: ez, n: nA };
      const eyeA = ring(BA, aA - 1.5, zb, aR1 - aA + 1.5, zA1 - zb, aA, zb + w, aR1 - w - aA, zA1 - zb - 2 * w, -t / 2, t / 2);
      /* right eye: in the plane across the chain (u = side axis, v = up), lifted bottom bar, open below it */
      const nB = KK.cross(es, ez), oB = [0, 0, 0]; oB[a] = xp; const BB = { o: oB, u: es, v: ez, n: nB };
      let eyeB = ring(BB, sc - SO, zb, 2 * SO, zb1 - zb, sc - SI, zbb + w, 2 * SI, zb1 - w - zbb - w, -tb / 2, tb / 2);
      eyeB = S(eyeB, boxAS([xp - tb, xp + tb], [sc - SI, sc + SI], [zb - 1, zbb]));
      /* its two posts run back to the right segment */
      for (const sg of [-1, 1]) eyeB = U(eyeB, boxAS([xp, aB + 1], sg < 0 ? [sc - SO, sc - SI] : [sc + SI, sc + SO], [zb, zb1 - fr]));
      A = U(I(I(rest, boxAS([xp - far * 2, aA], [sc - far, sc + far], [z0, z1])), wedge(P, -1, alpha)), eyeA);
      B = U(I(I(rest, boxAS([aB, xp + far * 2], [sc - far, sc + far], [z0, z1])), wedge(P, 1, alpha)), eyeB);
    } else if (style === 'flex') {
      /* bends up and down (about a horizontal axis across the chain), like a watch strap: the right segment ends in a
         tongue between two arms of the left one; diamond lugs on the tongue's sides sit in V grooves inside the arms
         (all faces at 45°, so it prints flat without supports). Seen from the side both ends are round about the axis. */
      /* the round ends reach past the grooves by a solid wall, which is what keeps the joint from pulling apart */
      const zcc = zc, hz = zs / 2, dp0 = Math.max(0.8, Math.min(hz * 0.6, 2)), Rr = Math.max(hz, dp0 + g * 1.42 + 1.2), wa = Math.max(1.6, Math.min(3, hw * 0.22)), st = hw - wa - g;
      if (st < 1.5 || zs < 2.4) throw new Error('Těleso je v místě kloubu na ohybový kloub příliš malé; použijte méně kloubů');
      const Q = P.slice(); Q[2] = zcc;
      const along = (r) => { const o = Q.slice(); o[sAx] -= BIG / 2; return cylAlong(o, es, r, BIG); };
      const cylR = along(Rr), cylG = along(Rr + g);
      const halfA = boxAS([xp - far * 2, xp - g / 2], [sc - far, sc + far], [z0, z1]), halfB = boxAS([xp + g / 2, xp + far * 2], [sc - far, sc + far], [z0, z1]);
      const inner = boxAS([xp - far, xp + far], [sc - st, sc + st], [z0, z1]);
      const outer = S(boxAS([xp - far, xp + far], [sc - far, sc + far], [z0, z1]), boxAS([xp - far, xp + far], [sc - st - g, sc + st + g], [z0, z1]));
      A = I(rest, U(S(halfA, cylG), I(U(cylR, I(cylG, halfA)), outer)));
      B = I(rest, U(S(halfB, cylG), I(U(cylR, I(cylG, halfB)), inner)));
      /* cone lugs on the tongue's sides sit in conical seats in the arms: round about the axis, so the joint turns
         smoothly through any angle, and every face is at 45°, so it prints flat without supports. Printed in parts
         (f.snap) the lugs are lower and a shallow channel leads from the arms' front ends to the seats: the tongue is
         pushed in between the arms, which spread a little until the cones click into their seats. */
      const rb = Math.min(dp0 + 0.2, hz - g * 1.42 - 0.25), rs = rb + g * Math.SQRT2;
      const pd = Math.min(f.snap ? Math.min(0.8, wa * 0.4) : Math.min(wa * 0.55, 1.4), rb - g - 0.2);
      if (pd < 0.35) throw new Error('Těleso je v místě kloubu na ohybový kloub příliš malé; použijte méně kloubů');
      for (const sg of [-1, 1]) {
        const at = s0 => { const o = Q.slice(); o[sAx] = sc + sg * s0; return o; }, dir = es.map(v => v * sg);
        B = U(B, coneX(at(st - 0.3), dir, rb + 0.3, rb - g - pd, 0.3 + g + pd));
        A = S(A, coneX(at(st - 0.01), dir, rs + 0.01, rs - 2 * g - pd, 2 * g + pd + 0.01));
        if (f.snap) { /* lead-in channel, half as deep as the seat */
          const s0 = st + g - 0.01, s1 = st + g + pd / 2;
          A = S(A, boxAS([xp, xp + Rr + g + 2], sg < 0 ? [sc - s1, sc - s0] : [sc + s0, sc + s1], [zcc - rs, zcc + rs]));
        }
      }
    } else if (style === 'hinge') {
      /* a pin hinge with an upright axis, three knuckles (odd count, no axial play): the left segment holds the top and
         bottom knuckles joined by a pin through the middle knuckle of the right segment. The pin and its bore stand
         upright, so they are round in every layer; the top knuckle bridges between the pin and its segment. */
      const Rk = hw * 0.92, T = zs * 0.34, zl = zc - T / 2, zu = zc + T / 2;
      if (Rk < 2 * g + 2 || zs < 6 * g + 2) throw new Error('Těleso je v místě kloubu na kloub příliš tenké; použijte méně kloubů');
      const cylR = vcyl(P, Rk, z0, z1), cylG = vcyl(P, Rk + g, z0, z1);
      const halfA = boxAS([xp - far * 2, xp - g / 2], [sc - far, sc + far], [z0, z1]), halfB = boxAS([xp + g / 2, xp + far * 2], [sc - far, sc + far], [z0, z1]);
      const below = boxAS([xp - far, xp + far], [sc - far, sc + far], [z0, zl - g]), above = boxAS([xp - far, xp + far], [sc - far, sc + far], [zu + g, z1]);
      const mid = boxAS([xp - far, xp + far], [sc - far, sc + far], [zl, zu]);
      const rp = Math.max(1, Math.min(Rk * 0.38, 3));
      const knA = I(rest, I(U(cylR, I(cylG, halfA)), U(below, above)));
      A = U(U(I(rest, S(halfA, cylG)), knA), vcyl(P, rp, zl - g - 0.5, zu + g + 0.5));
      B = U(I(rest, S(halfB, cylG)), I(rest, I(U(cylR, I(cylG, halfB)), mid)));
      B = S(B, vcyl(P, rp + g, zl - 1, zu + 1));
    } else {
      const Rk = hw * 0.92;
      if (Rk < 2 * g + 1.5 || zs < 6 * g + 1.5) throw new Error('Těleso je v místě kloubu na kloub příliš tenké; použijte méně kloubů');
      /* the neck must stay narrower than the mouth the disc would need to slip out, at full swing too */
      /* (on a thin body the swing is reduced as needed rather than giving up) */
      const T = zs * 0.34, rd = Rk * 0.6, thd = Math.min(th, Math.asin(Math.max(0.05, Math.min(1, (1.7 * rd - 2 * g - 1) / (2 * rd)))));
      const wn = Math.min(rd * 0.9, 1.7 * rd - 2 * rd * Math.sin(thd) - 2 * g);
      if (wn < 0.8) throw new Error('Těleso je v místě kloubu na kloub příliš tenké; použijte méně kloubů');
      const [la, ha] = span(a, xp - BIG, xp);
      const halfA = box(la, ha);
      A = S(I(rest, halfA), vcyl(P, Rk + g, z0, z1));
      B = S(rest, S(halfA, vcyl(P, Rk, z0, z1)));
      /* tongue of A: disc around the axis on a neck towards A, in the middle of the height */
      const neckLo = [0, 0, 0], neckHi = [0, 0, 0];
      neckLo[a] = xp - Rk - g - 2; neckHi[a] = xp; neckLo[sAx] = sc - wn / 2; neckHi[sAx] = sc + wn / 2; neckLo[2] = zc - T / 2; neckHi[2] = zc + T / 2;
      const tongue = I(U(vcyl(P, rd, zc - T / 2, zc + T / 2), box(neckLo, neckHi)), rest);
      A = U(A, tongue);
      /* slot in B's knuckle: the disc with clearance plus the room the neck sweeps when the joint turns */
      const sLo = neckLo.slice(), sHi = neckHi.slice(); sLo[a] = xp - Rk - 1; sLo[sAx] -= g; sHi[sAx] += g; sLo[2] -= g; sHi[2] += g; sHi[a] = xp;
      let slot = vcyl(P, rd + g, zc - T / 2 - g, zc + T / 2 + g);
      const steps = Math.max(2, Math.ceil(thd / (10 * Math.PI / 180)));
      for (let i = -steps; i <= steps; i++) slot = U(slot, rotZ(box(sLo, sHi), P, thd * i / steps));
      B = S(B, slot);
    }
    if (style === 'disc' || style === 'hinge') {
      /* the room to swing is cut from the left segment only (a V of the full swing), so the right one keeps a whole
         face: no small slivers are trimmed off the sides of a round body next to the knuckle */
      /* the V is cut away (outside the knuckle) rather than the segment rebuilt from two pieces: rebuilding left seams
         across the body's surface, which showed as dark streaks on round bodies */
      const keep = vcyl(P, hw * 0.92 + g, z0, z1), cutV = (sg, al) => S(wedge(P, sg, Math.PI - al), keep);
      A = S(A, cutV(1, Math.PI / 2 - th - 2 * Math.PI / 180));
    } else if (style !== 'chain' && style !== 'flex' && style !== 'flexi') {
      const keep = vcyl(P, hw * 0.92 + g, z0, z1), cutV = (sg, al) => S(wedge(P, sg, Math.PI - al), keep);
      A = S(A, cutV(1, alpha));
      B = S(B, cutV(-1, alpha));
    }
    if (!A.length || !B.length) throw new Error('Kloub se nepodařilo vytvořit');
    out.push(A); rest = B;
  }
  out.push(rest);
  return out;
}
function step(state, f) {
  const sketches = new Map(state.sketches), bodies = state.bodies;
  let n = state.n;
  const newBody = polys => ({ id: f.id, name: 'Těleso ' + (++n), polys, from: f.id });
  let out = bodies;
  switch (f.type) {
    case 'sketch':
      sketches.set(f.id, f); break;
    case 'extrude':
      out = applyTool(bodies, f, toolForExtrude(f, sketches), newBody); break;
    case 'revolve':
      out = applyTool(bodies, f, toolForRevolve(f, sketches), newBody); break;
    case 'box': case 'cylinder': case 'sphere': case 'cone': case 'torus':
      out = applyTool(bodies, f, toolForPrimitive(f), newBody); break;
    case 'bolt': case 'nut':
      out = applyTool(bodies, f, toolForFastener(f), polys => ({ id: f.id, name: (f.type === 'bolt' ? 'Šroub M' + f.size + '×' + f.len : 'Matice M' + f.size + (f.low ? ' nízká' : '')).replace('.', ','), polys, from: f.id })); break;
    case 'hinge': if (f.kind === 'flex') {
      const bx = bodies.find(b => b.id === f.box), ld = bodies.find(b => b.id === f.lid);
      if (!bx || !ld) throw new Error('Krabička nebo víko chybí');
      if (bx === ld) throw new Error('Krabička a víko musí být dvě různá tělesa');
      /* the box, the strip and the lid become one body (they print as one piece) */
      const T = flexHingeTools(f, bx.polys, ld.polys), polys = applyFlexHinge(T, bx.polys, ld.polys);
      out = bodies.filter(b => b !== ld).map(b => (b === bx ? { ...b, polys } : b));
      break;
    } else if (f.kind === 'box' || f.kind === 'closed') {
      const bx = bodies.find(b => b.id === f.box), ld = bodies.find(b => b.id === f.lid);
      if (!bx || !ld) throw new Error('Krabička nebo víko chybí');
      if (bx === ld) throw new Error('Krabička a víko musí být dvě různá tělesa');
      let R, fold = null;
      let swing;
      if (f.kind === 'closed') { R = closedHingeResult(f, bx.polys, ld.polys); if (!R.pinMode) fold = R.U; swing = { M: R.U, open: !R.pinMode, lift: R.T.lift, play: R.T.H.c, zp: R.T.zRim !== undefined ? R.T.zRim : KK.bbox(bx.polys).max[2], max: R.maxAngle || 180 }; }
      else { const T = boxHingeTools(f, bx.polys, ld.polys); R = applyBoxHinge(T, bx.polys, ld.polys, f.out === 'new'); fold = T.fold; swing = { M: T.fold, open: true, lift: T.lift, play: T.H.c, zp: T.zRim }; }
      /* fold: turns the open lid shut (a later latch is built on the closed box); swing: the hinge axis for the simulation
         (M = the 180° turn on the rim plane, open = the lid is stored turned open; the real axis is lift above the rim; play = radial play of the knuckles, the lid settles by it) */
      out = bodies.map(b => (b === bx ? { ...b, polys: R.box } : b === ld ? { ...b, polys: R.lid, fold, swing } : b));
      if (R.partA) out = out.concat([{ id: f.id + 'a', name: 'Pant – díl krabičky', polys: R.partA, from: f.id }, { id: f.id + 'b', name: 'Pant – díl víka', polys: R.partB, from: f.id, rides: ld.id, openPose: swing.open }]);
      break;
    } else {
      /* the two leaves interlock, so a bounding-box test would also catch the body on the other leaf: join only bodies the hinge really touches */
      const tool = toolForHinge(f);
      let ff = f;
      if ((f.op || 'new') !== 'new' && !(f.targets && f.targets.length)) {
        const e = 0.05, touches = b => [[0, 0, 0], [0, 0, -e], [0, 0, e], [-e, 0, 0], [e, 0, 0], [0, -e, 0], [0, e, 0]].some(d => KK.signedVolume(KK.boolean(b.polys, d[0] || d[1] || d[2] ? KK.translate(tool, d) : tool, 'intersect')) > 1e-4);
        const t = bodies.filter(b => b.visible !== false && !(f.skip && f.skip.includes(b.id)) && overlaps(b.polys, tool) && touches(b)).map(b => b.id);
        ff = { ...f, targets: t.length ? t : ['\u0000none'] };
      }
      out = applyTool(bodies, ff, tool, polys => ({ id: f.id, name: ('Pant ' + f.len + '×' + (2 * f.w) + (f.part === 'a' ? ' – křídlo A' : f.part === 'b' ? ' – křídlo B' : '')).replace('.', ','), polys, from: f.id })); break;
    }
    case 'latch': {
      const bx = bodies.find(b => b.id === f.box), ld = bodies.find(b => b.id === f.lid);
      if (!bx || !ld) throw new Error('Krabička nebo víko chybí');
      if (bx === ld) throw new Error('Krabička a víko musí být dvě různá tělesa');
      const R = latchApply(f, bx, ld);
      out = bodies.map(b => (b === bx ? { ...b, polys: R.box } : b === ld ? { ...b, polys: R.lid } : b));
      if (R.partBox) out.push({ id: f.id + 'a', name: 'Západka – díl krabičky', polys: R.partBox, from: f.id });
      if (R.partLid) out.push({ id: f.id + 'b', name: 'Západka – díl víka', polys: R.partLid, from: f.id, rides: ld.id, openPose: !!R.fold });
      const nm = f.style === 'flip' || f.style === 'flipflush' ? 'Západka – jazýček' : 'Západka – páčka';
      /* each lever is its own body; pivot (in the closed-lid position) lets the simulation turn it, rides: it moves with the lid */
      /* a flap printed in place belongs to the lid as printed: with a lid turned open by the hinge it is turned along (openPose) */
      (R.levers || []).forEach((L, i) => { const op = !!(R.fold && L.pivot.rest); out.push({ id: f.id + 'p' + (i ? i + 1 : ''), name: nm + (R.levers.length > 1 ? ' ' + (i + 1) : ''), polys: op ? KK.transform(L.polys, R.fold) : L.polys, from: f.id, rides: ld.id, pivot: L.pivot, ...(op ? { openPose: true } : {}) }); });
      break;
    }
    case 'boxpose': {
      /* the lid (and what rides on it) turned shut (state 'closed') or open ('open') as the simulation shows it.
         unpose: back to the position the hinge and latches were made in (kept through several of these steps);
         posed: whether the lid now stands open; fold: turns it shut for a later latch */
      const M = f.mats || {}, inv = m => { const t = [m[12], m[13], m[14]], r = [m[0], m[4], m[8], 0, m[1], m[5], m[9], 0, m[2], m[6], m[10], 0];
        return r.concat([0, 1, 2].map(i => -(r[i] * t[0] + r[4 + i] * t[1] + r[8 + i] * t[2])), [1]); };
      const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
      if (!bodies.some(b => b.id === f.lid)) throw new Error('Víko chybí');
      const open = f.state === 'open';
      out = bodies.map(b => {
        const m = M[b.id]; if (!m) return b;
        const x = xfBody(b, m); x.unpose = b.unpose ? mul(b.unpose, inv(m)) : inv(m);
        if (b.id === f.lid) {
          x.posed = open ? 'open' : 'closed';
          if (open && x.swing) x.fold = x.swing.open ? mul(x.swing.M, x.unpose) : x.unpose; else delete x.fold;
        }
        return x;
      });
      break;
    }
    case 'libpart': {
      const name = LIB_PARTS[f.part] || 'Díl';
      if (f.part === 'two') /* the two links come as two bodies, hooked into each other */
        out = bodies.concat(['two_a', 'two_b'].map((key, i) => ({ id: f.id + (i ? '_' + i : ''), name: 'Článek ' + (i + 1), polys: libPolys({ ...f, key }), from: f.id })));
      else out = bodies.concat([{ id: f.id, name, polys: libPolys(f), from: f.id }]);
      break;
    }
    case 'jointpart': {
      const name = JOINT_PARTS[f.style] || JOINT_PARTS.disc;
      out = bodies.concat(jointParts(f).map((polys, i) => ({ id: f.id + (i ? '_' + i : ''), name: name + ' – díl ' + (i + 1), polys, from: f.id })));
      break;
    }
    case 'import':
      out = applyTool(bodies, f, importPolys(f), polys => ({ id: f.id, name: f.name || ('Import ' + (++n)), polys, from: f.id })); break;
    case 'mirror': case 'pattern': {
      const sel = bodies.filter(x => (f.bodies || []).includes(x.id));
      if (!sel.length) throw new Error('Vyberte tělesa');
      const mats = [];
      if (f.type === 'mirror') mats.push(null);
      else if (f.kind === 'rect') {
        const nx = Math.max(1, Math.min(50, Math.round(f.nx) || 1)), ny = Math.max(1, Math.min(50, Math.round(f.ny) || 1));
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if (i || j) mats.push(eulerMatrix([0, 0, 0], [i * (Number(f.dx) || 0), j * (Number(f.dy) || 0), 0], [0, 0, 0]));
      } else {
        const cnt = Math.max(2, Math.min(100, Math.round(f.count) || 2)), tot = Number(f.angle) || 360;
        const stepA = Math.abs(tot) >= 360 ? tot / cnt : tot / (cnt - 1), ai = f.axis === 'x' ? 0 : f.axis === 'y' ? 1 : 2;
        for (let k = 1; k < cnt; k++) { const r = [0, 0, 0]; r[ai] = stepA * k; mats.push(eulerMatrix([0, 0, 0], [0, 0, 0], r)); }
      }
      if (!mats.length) throw new Error('Pole potřebuje alespoň dvě instance');
      let added = [], k = 0;
      const repl = new Map();
      for (const b of sel) {
        const MIR = { YZ: [-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], XZ: [1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], XY: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, -1, 0, 0, 0, 0, 1] };
        const copies = mats.map(m => (m ? KK.transform(b.polys, m) : KK.mirror(b.polys, f.plane || 'YZ')));
        const cseams = mats.map(m => seamXform(b.seams, m || MIR[f.plane || 'YZ']));
        if (f.join) {
          /* copies apart from everything joined so far are only added (no boolean); one that may touch is joined just
             with the pieces whose boxes it meets – many small copies (ribs round a cylinder) join quickly */
          const ov = (p, q) => [0, 1, 2].every(k => p.min[k] <= q.max[k] + 1e-6 && q.min[k] <= p.max[k] + 1e-6);
          let pieces = [{ p: b.polys, bb: KK.bbox(b.polys) }];
          for (const c of copies) {
            const cb = KK.bbox(c), hit = pieces.filter(x => ov(x.bb, cb));
            if (!hit.length) { pieces.push({ p: c, bb: cb }); continue; }
            let m = c; for (const x of hit) m = KK.boolean(m, x.p, 'union');
            pieces = pieces.filter(x => !hit.includes(x)); pieces.push({ p: m, bb: KK.bbox(m) });
          }
          const acc = pieces.length === 1 ? pieces[0].p : [].concat(...pieces.map(x => x.p));
          repl.set(b.id, acc); if (b.seams) repl.set(b.id + '\u0000s', [].concat(b.seams, ...cseams.filter(Boolean)));
        } else copies.forEach((c, j) => added.push({ id: f.id + '_' + (k++), name: 'Těleso ' + (++n), polys: c, from: f.id, ...(cseams[j] ? { seams: cseams[j] } : {}) }));
      }
      out = bodies.map(b => (repl.has(b.id) ? { ...b, polys: repl.get(b.id), ...(repl.has(b.id + '\u0000s') ? { seams: repl.get(b.id + '\u0000s') } : {}) } : b)).concat(added);
      break;
    }
    case 'fillet': case 'chamfer': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const r = Number(f.r);
      if (!(r > 0)) throw new Error('Neplatná hodnota');
      const chains = KK.chainsOf(b.polys), sel = [];
      for (const d of f.edges || []) { const ch = matchEdge(chains, d); if (!ch) throw new Error('Hrana nebyla nalezena'); sel.push(ch); }
      if (!sel.length) throw new Error('Vyberte hrany');
      const res = edgeModify(b.polys, sel, f.type, r);
      if (res.err) throw new Error(res.err);
      out = bodies.map(x => (x === b ? { ...x, polys: res.polys } : x));
      break;
    }
    case 'combine': {
      const t = bodies.find(x => x.id === f.target), tools = bodies.filter(x => (f.tools || []).includes(x.id) && x.id !== f.target);
      if (!t) throw new Error('Cílové těleso neexistuje');
      if (!tools.length) throw new Error('Vyberte nástrojová tělesa');
      let acc = t.polys;
      for (const tl of tools) acc = KK.boolean(acc, tl.polys, f.op === 'cut' ? 'subtract' : f.op === 'intersect' ? 'intersect' : 'union');
      acc = sealCracks(acc);
      /* Jako nové těleso: the result is added as a body of its own and the target and the tools all stay as they were */
      /* Rozdělit na samostatné díly: each separate piece of the result (e.g. the two segments left by a joint cutter) becomes a
         body of its own; the first (largest) keeps the target's place unless the result is a new body */
      const pieces = f.separate && acc.length ? partsOf(acc) : [acc];
      const extra = (k0) => pieces.slice(k0).map((polys, k) => ({ id: f.id + '_' + (k + k0), name: (t.name || 'Těleso') + ' – díl ' + (k + k0 + 1), polys, from: f.id }));
      if (f.asNew) {
        if (!acc.length) throw new Error('Výsledek kombinace je prázdný (tělesa se nepřekrývají)');
        out = bodies.concat(pieces.length > 1 ? extra(0) : [{ id: f.id, name: 'Těleso ' + (++n), polys: acc, from: f.id }]);
        break;
      }
      const drop = f.keep ? new Set() : new Set(tools.map(x => x.id));
      out = bodies.filter(x => !drop.has(x.id)).map(x => (x === t ? { ...x, polys: pieces[0] } : x)).filter(x => x.polys.length).concat(pieces.length > 1 ? extra(1) : []);
      break;
    }
    case 'texture': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const res = textureApply(b.polys, f, sketches);
      out = bodies.map(x => (x === b ? { ...x, polys: res } : x));
      break;
    }
    case 'thread': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      if (f.kind === 'bay' || f.kind === 'snap' || f.kind === 'tabs' || f.kind === 'mag') {
        const T = closureTool(f); let res = b.polys;
        if (T.add) res = KK.boolean(res, T.add, 'union');
        for (const c of T.cuts) res = KK.boolean(res, c, 'subtract');
        out = bodies.map(x => (x === b ? { ...x, polys: sealCracks(res) } : x));
        break;
      }
      const to = f.kind === 'to', tool = to ? twistTool(f) : threadTool(f);
      const res = to ? sealCracks(KK.boolean(b.polys, tool, 'union')) : KK.boolean(b.polys, tool, 'subtract');
      out = bodies.map(x => (x === b ? { ...x, polys: res } : x));
      break;
    }
    case 'scale': {
      const sel = f.all ? bodies.slice() : bodies.filter(x => (f.bodies || []).includes(x.id));
      if (!sel.length) throw new Error('Vyberte tělesa');
      const s = (f.s || [1, 1, 1]).map(Number);
      if (s.some(v => !(v > 1e-4) || v > 1e4)) throw new Error('Měřítko musí být kladné číslo');
      const bb = KK.bbox(sel.flatMap(x => x.polys)), mid = [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
      /* pc: the scaling centre as it was when the step was made, so a later edit of an earlier step (a longer text) does not
         move the scaled bodies; older documents work it out from the bodies again */
      const c = f.pc ? f.pc.map(Number) : f.pivot === 'origin' ? [0, 0, 0] : f.pivot === 'base' ? [mid[0], mid[1], bb.min[2]] : mid;
      const m = [s[0], 0, 0, 0, 0, s[1], 0, 0, 0, 0, s[2], 0, c[0] * (1 - s[0]), c[1] * (1 - s[1]), c[2] * (1 - s[2]), 1];
      const map = new Map(sel.map(x => [x.id, xfBody(x, m)]));
      out = bodies.map(x => map.get(x.id) || x);
      break;
    }
    case 'hole':
      out = applyTool(bodies, { ...f, op: 'cut' }, toolForHole(f, bodies), newBody); break;
    case 'text3d': {
      const before = new Map(bodies.map(b => [b.id, b.polys]));
      out = applyTool(bodies, f, toolForText(f), polys => ({ id: f.id, name: 'Text ' + (++n), polys, from: f.id }));
      if (f.op === 'join' || f.op === 'cut') out = out.map(b => (before.has(b.id) && before.get(b.id) !== b.polys ? { ...b, polys: sealCracks(b.polys) } : b));
      break;
    }
    case 'shell': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      out = bodies.map(x => (x === b ? { ...x, polys: shellBody(b.polys, f) } : x));
      break;
    }
    case 'movefaces': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      out = bodies.map(x => (x === b ? { ...x, polys: moveFaces(b.polys, f) } : x));
      break;
    }
    case 'faceedit': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const r = faceEditRun(b.polys, b.seams, f.ops || []);
      out = bodies.map(x => (x === b ? { ...x, polys: r.polys, seams: r.seams.length ? r.seams : undefined } : x));
      break;
    }
    case 'offsetface': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      out = bodies.map(x => (x === b ? { ...x, polys: offsetFace(b.polys, f) } : x));
      break;
    }
    case 'center': {
      /* Zarovnat (align): to the origin (original Vycentrovat), to another body per axis, or face to face / axis to axis */
      const mode = f.target || 'origin';
      if (mode === 'face' || mode === 'edge') {
        const b = bodies.find(x => x.id === f.body);
        if (!b) throw new Error('Těleso neexistuje');
        const m = mode === 'edge' ? alignEdgeMatrix(f.src, f.dst, f) : alignFaceMatrix(f.src, f.dst, !!f.flip, !!f.centerOn, Number(f.gap) || 0);
        out = bodies.map(x => (x === b ? xfBody(x, m) : x));
        break;
      }
      const sel = f.all ? bodies.slice() : bodies.filter(x => (f.bodies || []).includes(x.id));
      if (!sel.length) throw new Error('Vyberte tělesa');
      let shift;
      if (mode === 'body') {
        const ref = bodies.find(x => x.id === f.ref);
        if (!ref) throw new Error('Vyberte těleso, ke kterému se zarovná');
        if (sel.some(x => x.id === ref.id)) throw new Error('Vztažné těleso nemůže být mezi zarovnávanými');
        const R = KK.bbox(ref.polys), ax = f.ax || ['center', 'center', 'keep'];
        shift = bb => [0, 1, 2].map(k => {
          const m = ax[k];
          if (m === 'min') return R.min[k] - bb.min[k];
          if (m === 'max') return R.max[k] - bb.max[k];
          if (m === 'center') return (R.min[k] + R.max[k]) / 2 - (bb.min[k] + bb.max[k]) / 2;
          if (m === 'after') return R.max[k] - bb.min[k];
          if (m === 'before') return R.min[k] - bb.max[k];
          return 0;
        });
      } else {
        shift = bb => [f.x !== false ? -(bb.min[0] + bb.max[0]) / 2 : 0, f.y !== false ? -(bb.min[1] + bb.max[1]) / 2 : 0,
          f.z === 'center' ? -(bb.min[2] + bb.max[2]) / 2 : f.z === 'keep' ? 0 : -bb.min[2]];
      }
      const gs = shift(KK.bbox(sel.flatMap(x => x.polys)));
      const map = new Map(sel.map(x => [x.id, mvBody(x, f.each ? shift(KK.bbox(x.polys)) : gs)]));
      out = bodies.map(x => map.get(x.id) || x);
      break;
    }
    case 'rotate': {
      const sel = f.all ? bodies.slice() : bodies.filter(x => (f.bodies || []).includes(x.id));
      if (!sel.length) throw new Error('Vyberte tělesa');
      const bb = KK.bbox(sel.flatMap(x => x.polys));
      /* pc: the pivot as it was when the step was made (older documents: worked out from the bodies again) */
      const c = f.pc ? f.pc.map(Number) : f.pivot === 'origin' ? [0, 0, 0] : [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
      const m = eulerMatrix(c, [0, 0, 0], (f.r || [0, 0, 0]).map(Number));
      let moved = sel.map(x => xfBody(x, m));
      if (f.ground) {
        const mz = Math.min(...moved.map(x => KK.bbox(x.polys).min[2]));
        if (Math.abs(mz) > 1e-9) moved = moved.map(x => mvBody(x, [0, 0, -mz]));
      }
      const map = new Map(moved.map(x => [x.id, x]));
      out = bodies.map(x => map.get(x.id) || x);
      break;
    }
    case 'move': {
      const sel = bodies.filter(x => (f.bodies || []).includes(x.id));
      if (!sel.length) throw new Error('Vyberte tělesa');
      const all = sel.flatMap(x => x.polys), bb = KK.bbox(all), c = f.pc ? f.pc.map(Number) : [0, 1, 2].map(k => (bb.min[k] + bb.max[k]) / 2);
      const m = eulerMatrix(c, (f.t || [0, 0, 0]).map(Number), (f.r || [0, 0, 0]).map(Number));
      if (f.copy) {
        const cnt = Math.max(1, Math.min(100, Math.round(Number(f.count) || 1))), added = [];
        let k = 0;
        for (const x of sel) { let p = x.polys, sm = x.seams; for (let j = 1; j <= cnt; j++) { p = KK.transform(p, m); sm = seamXform(sm, m); added.push({ id: f.id + (k ? '_' + k : ''), name: 'Těleso ' + (++n), polys: p, from: f.id, ...(sm ? { seams: sm } : {}) }); k++; } }
        out = bodies.concat(added);
      }
      else out = bodies.map(x => (sel.includes(x) ? xfBody(x, m) : x));
      break;
    }
    case 'ribs': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const tool = ribsTool(b.polys, f);
      if (!tool.length) throw new Error('Žebra se nepodařilo vytvořit');
      /* Nové těleso: the ribs on their own (still sunk 0.4 mm into the face), to deform them before joining them on */
      if (f.op === 'new') { out = bodies.concat([{ id: f.id, name: 'Žebra ' + (bodies.filter(x => /^Žebra \d+$/.test(x.name)).length + 1), polys: tool, from: f.id }]); break; }
      const res = KK.boolean(b.polys, tool, f.op === 'cut' ? 'subtract' : 'union');
      if (!res.length) throw new Error('Žebra se nepodařilo vytvořit');
      out = bodies.map(x => (x === b ? { ...x, polys: res } : x));
      break;
    }
    case 'bendface': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const res = KK.boolean(b.polys, bendFaceTool(b.polys, f), 'union');
      if (!res.length) throw new Error('Ohyb se nepodařilo vytvořit');
      out = bodies.map(x => (x === b ? { ...x, polys: res } : x));
      break;
    }
    case 'splitbody': {
      const sel = bodies.filter(x => (f.bodies || []).includes(x.id));
      if (!sel.length) throw new Error('Vyberte tělesa');
      const nn = KK.vnorm(f.n.map(Number)), w = Number(f.w), keep = f.keep || 'both', added = [], repl = new Map();
      let k = 0, cut = 0;
      for (const x of sel) {
        const hs = cutTool(f, nn, w, KK.bbox(x.polys));
        const pos = KK.boolean(x.polys, hs, 'intersect'), neg = KK.boolean(x.polys, hs, 'subtract');
        const vp = pos.length ? Math.abs(KK.signedVolume(pos)) : 0, vn = neg.length ? Math.abs(KK.signedVolume(neg)) : 0;
        if (vp < 1e-6 || vn < 1e-6) continue;
        cut++;
        if (keep === 'pos') repl.set(x.id, pos);
        else if (keep === 'neg') repl.set(x.id, neg);
        else { repl.set(x.id, neg); added.push({ id: f.id + (k ? '_' + k : ''), name: 'Těleso ' + (++n), polys: pos, from: f.id, ...(x.seams ? { seams: x.seams } : {}) }); k++; }
      }
      if (!cut) throw new Error('Rovina řezu žádné vybrané těleso neprotíná');
      out = bodies.map(x => (repl.has(x.id) ? { ...x, polys: repl.get(x.id) } : x)).concat(added);
      break;
    }
    case 'splitface': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const q = { n: f.n.map(Number), w: Number(f.w), a: f.a.map(Number), b: f.b.map(Number), ...(Array.isArray(f.pts) && f.pts.length >= 2 ? { pts: f.pts.map(p => p.map(Number)), closed: !!f.closed } : {}) }, d = KK.vsub(q.b, q.a);
      if (KK.vdot(d, d) < 1e-8) throw new Error('Body dělicí čáry splývají');
      const g = seamPatch(b.polys, q);
      if (!g) throw new Error('Plocha nebyla nalezena');
      const h = q.pts ? { poly: curveRegion(q), n: q.n } : seamPlane(q), A = clipRegion(b.polys, g, [h]), B = clipRegion(b.polys, g, [q.pts ? { ...h, out: true } : { m: KK.vmul(h.m, -1), d: -h.d }]);
      if (KK.surfaceArea(A) < 1e-4 || KK.surfaceArea(B) < 1e-4) throw new Error('Čára plochu nerozdělí, musí plochou procházet');
      out = bodies.map(x => (x === b ? { ...x, seams: (x.seams || []).concat([q]) } : x));
      break;
    }
    case 'mergefaces': {
      /* Sloučit plochy: picked flat faces in one plane become one face.
         – pieces of a face split by Rozdělit plochu: the dividing lines between them go away (a line runs across the whole
           face, so pieces beyond the picked ones that it parted join too);
         – separate faces lying in one plane and touching (an import, faces meeting at T-joints, a hair off the plane):
           their corners are laid onto one common plane and the joints between them closed, so they read as one face */
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const faces = (f.faces || (f.pts || []).map(p => ({ p, n: f.n, w: f.w }))).map(q => ({ p: q.p.map(Number), n: KK.vnorm(q.n.map(Number)), w: Number(q.w) }));
      if (faces.length < 2) throw new Error('Vyberte aspoň dvě plochy');
      const groups = faces.map(q => (Math.abs(KK.vdot(q.n, q.p) - q.w) > 2e-3 ? null : KK.planarFace(b.polys, q.n, q.w, q.p)));
      if (groups.some(g => !g)) throw new Error('Plocha nebyla nalezena');
      /* the common plane: area-weighted over all picked faces */
      const all = [...new Set(groups.flat())];
      let N = [0, 0, 0], C = [0, 0, 0], A = 0;
      for (const i of all) { const q = b.polys[i], a = KK.surfaceArea([q]); N = KK.vadd(N, KK.vmul(q.n, a)); let c = [0, 0, 0]; for (const v of q.v) c = KK.vadd(c, KK.vmul(v, 1 / q.v.length)); C = KK.vadd(C, KK.vmul(c, a)); A += a; }
      N = KK.vnorm(N); C = KK.vmul(C, 1 / A); const W = KK.vdot(N, C);
      const tilt = Math.max(...faces.map(q => Math.acos(Math.min(1, KK.vdot(q.n, N))) * 180 / Math.PI));
      let off = 0; for (const i of all) for (const v of b.polys[i].v) off = Math.max(off, Math.abs(KK.vdot(N, v) - W));
      if (tilt > 2 || off > 0.2) throw new Error(`Plochy neleží v jedné rovině (odklon ${Math.round(tilt * 10) / 10}°, odstup ${Math.round(off * 100) / 100} mm)`);
      /* 1) dividing lines between the picked pieces */
      const gs = new Set(all), seams = b.seams || [];
      const side = (q, p) => (q.pts ? inPoly3(curveRegion(q), q.n, p) : KK.vdot(seamPlane(q).m, p) - seamPlane(q).d >= 0);
      const keep = seams.filter(q => {
        if (KK.vdot(q.n, N) < 0.9995 || Math.abs(q.w - W) > 0.2) return true;
        const g = seamPatch(b.polys, q); if (!g || !g.some(i => gs.has(i))) return true;
        const s0 = side(q, faces[0].p); return faces.every(x => side(q, x.p) === s0);
      });
      /* 2) separate faces: one plane, joints closed */
      const same = groups.every(g => g.length === groups[0].length && g.every(i => groups[0].includes(i)));
      let polys = b.polys;
      if (!same) {
        const onPlane = new Set(); for (const i of all) for (const v of b.polys[i].v) onPlane.add(KK.qk(v));
        const put = v => (onPlane.has(KK.qk(v)) ? KK.vsub(v, KK.vmul(N, KK.vdot(N, v) - W)) : v), moved = off > 1e-7;
        const next = [];
        b.polys.forEach((q, i) => {
          if (!moved || !q.v.some(v => onPlane.has(KK.qk(v)))) { next.push(q); return; }
          const V = q.v.map(put);
          if (gs.has(i)) { const np = KK.mkPoly(V); if (np) next.push(np); return; }
          /* a neighbour whose corner moved a hair: as triangles, so it stays flat */
          for (let k = 1; k < V.length - 1; k++) { const t = KK.mkPoly([V[0], V[k], V[k + 1]]); if (t) next.push(t); }
        });
        polys = sealCracks(KK.weldT(next)); /* the faces' edges meet at T-joints: a corner of one goes into the other's edge */
        const G = KK.planarFace(polys, N, W, KK.vsub(faces[0].p, KK.vmul(N, KK.vdot(N, faces[0].p) - W)));
        const inG = p => { const pp = KK.vsub(p, KK.vmul(N, KK.vdot(N, p) - W)); const g2 = KK.planarFace(polys, N, W, pp); return g2 && G && g2.length === G.length && g2.includes(G[0]); };
        if (!G || !faces.every(x => inG(x.p))) throw new Error('Vybrané plochy na sebe nenavazují');
      } else if (keep.length === seams.length) throw new Error('Vybrané plochy už jsou jedna plocha');
      out = bodies.map(x => (x === b ? { ...x, polys, seams: keep } : x));
      break;
    }
    case 'blob':
      out = applyTool(bodies, f, blobTool(f), polys => ({ id: f.id, name: 'Postavička ' + (++n), polys, from: f.id })); break;
    case 'skin':
      out = applyTool(bodies, f, skinTool(f), polys => ({ id: f.id, name: 'Kostra ' + (++n), polys, from: f.id })); break;
    case 'sweep':
      out = applyTool(bodies, f, sweepTool(f, sketches), newBody); break;
    case 'loft':
      out = applyTool(bodies, f, loftTool(f, sketches), newBody); break;
    case 'deform': case 'lattice': case 'softmove': case 'subdiv': case 'remesh': case 'sculpt': case 'hollow': case 'flatbase': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const polys = orgModify(b.polys, f);
      out = bodies.map(x => (x === b ? { ...x, polys, seams: undefined } : x));
      break;
    }
    case 'articulate': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const segs = articulate(b.polys, f), base = b.name || 'Těleso';
      out = bodies.map(x => (x === b ? { ...x, polys: segs[0], name: base + ' – článek 1', seams: undefined } : x))
        .concat(segs.slice(1).map((p, i) => ({ id: f.id + (i ? '_' + i : ''), name: base + ' – článek ' + (i + 2), polys: p, from: f.id })));
      break;
    }
    case 'spring': {
      const S = springParts(f), p0 = (f.pos || [0, 0, 0]).map(Number), bb = KK.bbox(S.polys);
      const nm = { comp: 'Pružina tlačná', flat: 'Pružina plochá', spiral: 'Pružina spirálová' }[f.kind || 'comp'];
      out = bodies.concat([{ id: f.id, name: nm, polys: KK.translate(S.polys, [p0[0] - (bb.min[0] + bb.max[0]) / 2, p0[1] - (bb.min[1] + bb.max[1]) / 2, p0[2] - bb.min[2]]), from: f.id }]);
      break;
    }
    case 'buckle': {
      const B = buckleParts(f), p0 = (f.pos || [0, 0, 0]).map(Number);
      out = bodies.concat([{ id: f.id, name: 'Spona – samice', polys: KK.translate(B.female, [p0[0], p0[1] - B.Wf / 2 - 3, p0[2]]), from: f.id },
        { id: f.id + '_m', name: 'Spona – samec', polys: KK.translate(B.male, [p0[0], p0[1] + B.Wf / 2 + 3, p0[2]]), from: f.id }]);
      break;
    }
    case 'curvecut': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const r = curveCut(b.polys, f);
      out = bodies.map(x => (x === b ? { ...x, polys: r.a, seams: undefined } : x)).concat([{ id: f.id, name: (b.name || 'Těleso') + ' – druhý díl', polys: r.b, from: f.id }]);
      break;
    }
    case 'pegsplit': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const r = pegSplit(b.polys, f), added = [{ id: f.id, name: (b.name || 'Těleso') + ' – horní díl', polys: r.upper, from: f.id }];
      r.extra.forEach((p, i) => added.push({ id: f.id + '_k' + (i + 1), name: p.name + (r.extra.length > 1 ? ' ' + (i + 1) : ''), polys: p.polys, from: f.id }));
      /* loose pegs lie beside the model */
      const bb = KK.bbox(b.polys); let x = bb.max[0] + 6;
      for (const q of added.slice(1)) { const pb = KK.bbox(q.polys); q.polys = KK.translate(q.polys, [x - pb.min[0], bb.min[1] - pb.min[1], -pb.min[2] + bb.min[2]]); x += (pb.max[0] - pb.min[0]) + 4; }
      out = bodies.map(x => (x === b ? { ...x, polys: r.lower, seams: undefined } : x)).concat(added);
      break;
    }
    case 'puzzle': {
      const b = bodies.find(x => x.id === f.body);
      if (!b) throw new Error('Těleso neexistuje');
      const r = puzzleSplit(b.polys, f), base = b.name || 'Těleso';
      if (r.parts.length < 2) throw new Error('Těleso se vejde celé, není co dělit');
      const made = r.parts.map((p, i) => ({ ...(i ? { id: f.id + '_d' + (i + 1), from: f.id } : b), name: base + ' – díl ' + (i + 1), polys: p.polys, seams: undefined }));
      out = bodies.flatMap(x => (x === b ? made : [x]));
      break;
    }
    case 'del': {
      const ids = new Set(f.bodies || []);
      if (!bodies.some(b => ids.has(b.id))) throw new Error('Těleso neexistuje');
      out = bodies.filter(b => !ids.has(b.id)); break;
    }
    default: throw new Error('Neznámý prvek');
  }
  return { bodies: out, sketches, n };
}

/* ---------- rebuild with prefix cache ---------- */
function makeRebuilder() {
  let cache = []; /* [{key, state, err}] */
  return function rebuild(features, upto) {
    const N = Math.min(upto === undefined ? features.length : upto, features.length);
    let state = { bodies: [], sketches: new Map(), n: 0 }, i = 0;
    const status = [];
    for (; i < N; i++) {
      const key = JSON.stringify(features[i]);
      if (cache[i] && cache[i].key === key) { state = cache[i].state; status.push(cache[i].err); continue; }
      break;
    }
    if (i < N) cache.length = i;
    for (; i < N; i++) {
      const f = features[i], key = JSON.stringify(f);
      let err = null;
      if (!f.off) {
        try { state = step(state, f); } catch (e) { err = e && e.message ? e.message : 'Chyba'; }
      }
      cache[i] = { key, state, err }; status.push(err);
    }
    return { bodies: state.bodies, sketches: state.sketches, status };
  };
}

return { unionOutlines, texCellsCyl, textLoops2D, textFrame, textCylFrame, textRegions, wrapProfile, flexHingeTools, applyFlexHinge, texPlaneFace, texRingFaces, textureTool, textureApply, texCylLattice, TEX_PATTERNS, texCellsOf, texBand, texWrap, sectionAt, faceEditRun, feStep, feLoopRing, feRegion, feCentre, feInner, ribsTool, curveRegion, inPoly3, LIB_PARTS, libPolys, JOINT_PARTS, jointParts, curveCut, tongueParts, buckleParts, springParts, articulate, orgModify, pegSplit, puzzleSplit, puzzleCounts, orientCandidates, blobTool, skinTool, sweepTool, loftTool, sketchCurves, sketchRegion, mirrorElements, bendFaceTool, halfSpace, cutTool, faceClip, clipRegion, seamSegments, seamPlane, FASTENERS, THIN_NUT, SCREW_HEADS: { slotted: SLOT_HEADS, phillips: PAN_HEADS }, toolForFastener, toolForHinge, toolForText, xformMatrix, latchTools, latchApply, latchLen, hingeDims, boxHingeTools, closedHingeTools, closedHingeResult, applyBoxHinge, CLOSED_PINS, toolForHole, rayExit, rayHit, HOLE_CLEAR, HOLE_CBORE, HOLE_CSINK, shellBody, offsetFace, offsetFaceTool, cylRadialMove, moveFaces, basisFromPlane, THREADS, suggestThread, threadTool, TO_SIZES, toDefaults, suggestTO, twistTool, pointInside, closureTool, closureDefaults, setBlobResolver: fn => { blobResolver = fn; blobCache.clear(); }, toolForRevolve, importPolys, revolveAxis, PLANES, FEATURE_LABEL, regions, closedLoops, describe, matchEdge, edgeModify, step, makeRebuilder, toolForExtrude, toolForPrimitive, eulerMatrix, overlaps };
})();




