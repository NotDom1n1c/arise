/* Soft shapes -> one smooth mesh with bone weights. Runs once per body, nothing here is per frame. */
const { abs, max, min, sqrt } = Math;
const hypot = (a, b, c) => sqrt(a * a + b * b + c * c);

/* tips thinner than the grid would break into crumbs */
let MINR = 0; export const setMin = v => { MINR = v; };
/* round cone from a to b */
export function rc(a, b, ra, rb, bone, col, k = .04) {
  ra = max(ra, MINR); rb = max(rb, MINR);
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], l2 = bx * bx + by * by + bz * bz || 1e-9;
  const d = (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * bx + py * by + pz * bz) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
    return hypot(px - bx * t, py - by * t, pz - bz * t) - (ra + (rb - ra) * t); };
  const r = max(ra, rb);
  return { d, bone, col, k, lo: [min(a[0], b[0]) - r, min(a[1], b[1]) - r, min(a[2], b[2]) - r], hi: [max(a[0], b[0]) + r, max(a[1], b[1]) + r, max(a[2], b[2]) + r] };
}
/* inverse of an XYZ turn */
const rotInv = ([a, b, c]) => { const A = Math.cos(a), B = Math.sin(a), C = Math.cos(b), D = Math.sin(b), E = Math.cos(c), F = Math.sin(c);
  const m = [C * E, A * F + B * E * D, B * F - A * E * D, -C * F, A * E - B * F * D, B * E + A * F * D, D, -B * C, A * C];
  return (x, y, z) => [m[0] * x + m[1] * y + m[2] * z, m[3] * x + m[4] * y + m[5] * z, m[6] * x + m[7] * y + m[8] * z]; };
/* ellipsoid */
export function el(c, r, bone, col, k = .04, rot) {
  const R = rot && rotInv(rot), m = max(...r), mn = min(...r);
  const d = (x, y, z) => { let p = x - c[0], q = y - c[1], s = z - c[2]; if (R) [p, q, s] = R(p, q, s);
    const k0 = hypot(p / r[0], q / r[1], s / r[2]), k1 = hypot(p / r[0] ** 2, q / r[1] ** 2, s / r[2] ** 2); return k1 < 1e-6 ? -mn : k0 * (k0 - 1) / k1; };
  return { d, bone, col, k, lo: c.map((v, i) => v - (R ? m : r[i])), hi: c.map((v, i) => v + (R ? m : r[i])) };
}
/* rounded box */
export function bx(c, h, r, bone, col, k = .01, rot) {
  const R = rot && rotInv(rot), m = hypot(...h);
  const d = (x, y, z) => { let p = x - c[0], q = y - c[1], s = z - c[2]; if (R) [p, q, s] = R(p, q, s);
    const a = abs(p) - h[0] + r, b = abs(q) - h[1] + r, e = abs(s) - h[2] + r;
    return hypot(max(a, 0), max(b, 0), max(e, 0)) + min(max(a, b, e), 0) - r; };
  return { d, bone, col, k, lo: c.map((v, i) => v - (R ? m : h[i])), hi: c.map((v, i) => v + (R ? m : h[i])) };
}
/* bent tube through points, thickness from r0 to r1 */
export function tube(pts, r0, r1, bone, col, k = .03) {
  const o = [], n = pts.length - 1;
  for (let i = 0; i < n; i++) o.push(rc(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, Array.isArray(bone) ? bone[min(i, bone.length - 1)] : bone, col, k));
  return o;
}
export const cut = p => (p.sub = true, p);
export const post = p => (p.post = true, p);   // stands inside a cut (eyes in their sockets)
export function mirror(list, boneMap) {   // x -> -x
  return list.map(p => ({ ...p, d: (x, y, z) => p.d(-x, y, z), bone: boneMap ? boneMap(p.bone) : p.bone, lo: [-p.hi[0], p.lo[1], p.lo[2]], hi: [-p.lo[0], p.hi[1], p.hi[2]] }));
}
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967295; };
export function noise(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let a = x - X, b = y - Y, c = z - Z; a *= a * (3 - 2 * a); b *= b * (3 - 2 * b); c *= c * (3 - 2 * c);
  const L = (p, q, t) => p + (q - p) * t;
  return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), a), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), a), b), L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), a), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), a), b), c) * 2 - 1;
}

/* pal: name -> [r,g,b, rough, metal, glow]; opt.rock = [amount, scale] pushes the surface in and out */
export function build(prims, pal, cell = .02, opt = {}) {
  prims.forEach((p, i) => { p.ord = i; }); const adds = prims.filter(p => !p.sub), subs = prims.filter(p => p.sub), B = 5;
  const pad = cell * 3 + (opt.rock ? opt.rock[0] : 0);
  const lo = [0, 1, 2].map(i => min(...adds.map(p => p.lo[i])) - pad), hi = [0, 1, 2].map(i => max(...adds.map(p => p.hi[i])) + pad);
  const N = [0, 1, 2].map(i => Math.ceil((hi[i] - lo[i]) / cell / B) * B + 1), nx = N[0], ny = N[1], nz = N[2];
  const F = new Float32Array(nx * ny * nz).fill(1), act = new Map(), bs = B * cell, rad = bs * .87;
  const boxD = (p, x, y, z) => hypot(max(p.lo[0] - x, 0, x - p.hi[0]), max(p.lo[1] - y, 0, y - p.hi[1]), max(p.lo[2] - z, 0, z - p.hi[2]));
  const field = (l, x, y, z) => {
    let d = 9, d2 = 9; for (const p of l.a) { if (p.post) { d2 = min(d2, p.d(x, y, z)); continue; } const e = p.d(x, y, z), k = p.k, h = max(k - abs(d - e), 0) / (k || 1); d = min(d, e) - h * h * k * .25; }
    if (opt.rock) { const s = opt.rock[1]; d += noise(x * s, y * s, z * s) * opt.rock[0]; }
    for (const p of l.s) { const e = -p.d(x, y, z), k = p.k, h = max(k - abs(d - e), 0) / (k || 1); d = max(d, e) + h * h * k * .25; }
    return min(d, d2); };
  const nb = N.map(n => (n - 1) / B);
  for (let k = 0; k < nb[2]; k++) for (let j = 0; j < nb[1]; j++) for (let i = 0; i < nb[0]; i++) {
    const cx = lo[0] + (i + .5) * bs, cy = lo[1] + (j + .5) * bs, cz = lo[2] + (k + .5) * bs;
    // only shapes that can touch this block take part: keep those not much farther away than the nearest one
    const da = []; let dm = 9; for (const p of adds) { const v = boxD(p, cx, cy, cz) > rad * 2.2 + .05 ? 9 : p.d(cx, cy, cz); da.push(v); if (v < dm) dm = v; }
    if (dm > rad * 1.25 + (opt.rock ? opt.rock[0] : 0) + .012) continue;
    const l = { a: adds.filter((p, q) => da[q] < max(dm, -.02) + rad * 2 + p.k), s: subs.filter(p => boxD(p, cx, cy, cz) < rad + p.k) };
    if (!l.a.length) continue;
    act.set(i + j * nb[0] + k * nb[0] * nb[1], l);
    for (let z = k * B; z <= k * B + B; z++) for (let y = j * B; y <= j * B + B; y++) for (let x = i * B; x <= i * B + B; x++)
      F[x + y * nx + z * nx * ny] = field(l, lo[0] + x * cell, lo[1] + y * cell, lo[2] + z * cell);
  }
  /* surface nets */
  const id = new Int32Array(F.length).fill(-1), P = [], Ls = [], I = [];
  const at = (x, y, z) => x + y * nx + z * nx * ny;
  for (const [key, l] of act) {
    const bi = key % nb[0], bj = Math.floor(key / nb[0]) % nb[1], bk = Math.floor(key / nb[0] / nb[1]);
    for (let z = bk * B; z < bk * B + B; z++) for (let y = bj * B; y < bj * B + B; y++) for (let x = bi * B; x < bi * B + B; x++) {
      const v = []; let neg = 0; for (let c = 0; c < 8; c++) { const f = F[at(x + (c & 1), y + (c >> 1 & 1), z + (c >> 2))]; v.push(f); if (f < 0) neg++; }
      if (!neg || neg === 8) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (let c = 0; c < 8; c++) for (const b of [1, 2, 4]) if (!(c & b)) { const q = v[c], w = v[c | b]; if (q < 0 === w < 0) continue; const t = q / (q - w);
        sx += (c & 1) + (b === 1 ? t : 0); sy += (c >> 1 & 1) + (b === 2 ? t : 0); sz += (c >> 2) + (b === 4 ? t : 0); n++; }
      id[at(x, y, z)] = P.length / 3; P.push(lo[0] + (x + sx / n) * cell, lo[1] + (y + sy / n) * cell, lo[2] + (z + sz / n) * cell); Ls.push(l);
    }
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const o = at(x, y, z), s = F[o] < 0;
    if (id[o] < 0 && id[o - 1] < 0 && id[o - nx] < 0 && id[o - nx * ny] < 0) continue;
    if (s !== F[o + 1] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[o], id[at(x, y - 1, z)], s);
    if (s !== F[o + nx] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[o], id[at(x, y, z - 1)], !s ? false : true);
    if (s !== F[o + nx * ny] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[o], id[at(x - 1, y, z)], s);
  }
  /* normals, colours, weights */
  const n = Ls.length, Nn = new Float32Array(n * 3), C = new Float32Array(n * 3), M = new Float32Array(n * 3), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), e = cell * .6;
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], l = Ls[i];
    const q0 = field(l, x + e, y - e, z - e), q1 = field(l, x - e, y - e, z + e), q2 = field(l, x - e, y + e, z - e), q3 = field(l, x + e, y + e, z + e);
    const gx = q0 - q1 - q2 + q3, gy = -q0 - q1 + q2 + q3, gz = -q0 + q1 - q2 + q3; const g = hypot(gx, gy, gz) || 1; Nn[i * 3] = gx / g; Nn[i * 3 + 1] = gy / g; Nn[i * 3 + 2] = gz / g;
    let dm = 9, who = l.a[0]; const inCut = l.s.some(s => s.d(x, y, z) < cell); const ds = l.a.map(p => { let q = p.d(x, y, z); if (p.post && q < cell * .8) q = -1 - p.ord * .01; else if (inCut && !p.post) q = max(q, 0); if (q < dm) { dm = q; who = p; } return q; });
    for (const s of l.s) if (s.col && dm > -.9 && abs(s.d(x, y, z)) < cell * .9) who = s;
    if (who.sub) { const c = pal[who.col]; for (let q = 0; q < 3; q++) { C[i * 3 + q] = c[q]; M[i * 3 + q] = c[q + 3]; } }
    else { let W = 0; l.a.forEach((p, q) => { const v = Math.exp(-(ds[q] - dm) / .0022); if (v < .02) return; const c = pal[p.col] || [1, 0, 1, .5, 0, 0]; W += v; for (let r = 0; r < 3; r++) { C[i * 3 + r] += c[r] * v; M[i * 3 + r] += c[r + 3] * v; } }); for (let r = 0; r < 3; r++) { C[i * 3 + r] /= W; M[i * 3 + r] /= W; } }
    const w = {}; let sum = 0; l.a.forEach((p, q) => { const v = Math.exp(-(ds[q] - dm) / (opt.soft || .022)); w[p.bone] = max(w[p.bone] || 0, v); });
    const top = Object.entries(w).sort((a, b) => b[1] - a[1]).slice(0, 4); top.forEach(t => sum += t[1]);
    top.forEach((t, q) => { SI[i * 4 + q] = +t[0]; SW[i * 4 + q] = t[1] / sum; });
  }
  return { position: new Float32Array(P), normal: Nn, color: C, mat: M, skinIndex: SI, skinWeight: SW, index: new Uint32Array(I) };
}
