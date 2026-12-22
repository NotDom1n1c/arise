/* Bodies are built in a background thread and kept, so the page never stops. */
import * as THREE from './lib/three.module.js';
const got = new Map(), wait = new Map(); let W, n = 0;
async function local(m) { return m.kind === 'boss' ? (await import('./bosses.js')).buildBoss(m.id) : (await import('./bodies.js')).buildHunter(m.p); }
export function forge(m) {
  const k = JSON.stringify(m); if (got.has(k)) return got.get(k);
  const p = new Promise((ok, no) => {
    try { W ||= Object.assign(new Worker(new URL('./forge-worker.js', import.meta.url), { type: 'module' }), { onmessage: e => { const w = wait.get(e.data.n); wait.delete(e.data.n); w && w.ok(e.data.r); }, onerror: () => { W = 0; const l = [...wait.values()]; wait.clear(); for (const w of l) local(w.m).then(w.ok, w.no); } }); }
    catch (e) { W = 0; }
    if (!W) return local(m).then(ok, no);
    wait.set(++n, { ok, no, m }); W.postMessage({ ...m, n });
  });
  got.set(k, p); if (got.size > 6) got.delete(got.keys().next().value); return p;
}
export function geo(a) { const g = new THREE.BufferGeometry(); for (const [k, s] of [['position', 3], ['normal', 3], ['color', 3], ['mat', 3], ['skinIndex', 4], ['skinWeight', 4]]) g.setAttribute(k, new THREE.BufferAttribute(a[k], s)); g.setIndex(new THREE.BufferAttribute(a.index, 1)); return g; }
