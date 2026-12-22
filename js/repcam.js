/* Counts repetitions from the camera picture, on the device, without any model or upload.
   Idea: remember the picture of the start position. A repetition is: picture moves away from it, reaches the turning
   point, and comes back. After the first repetition the counter also knows how the turning point looks, so walking
   around or waving is measured against that direction and does not count. */
export const W = 32, H = 24;
export class Counter {
  constructor(o = {}) { this.o = o; this.reset(); }
  reset() { this.state = 'move'; this.ref = null; this.bot = null; this.prev = null; this.still = 0; this.n = 0; this.s = 0; this.up = false; this.peak = 0; this.seenMove = false; this.lost = 0; this.t = 0; this.lp = null; this.g = null; this.first = 0; this.level = 1; this.cand = null; }
  static norm(px) { const n = px.length; let m = 0; for (const v of px) m += v; m /= n; let s = 0; for (const v of px) s += (v - m) ** 2; s = Math.sqrt(s / n) + 6; const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = Math.max(-2.5, Math.min(2.5, (px[i] - m) / s)); return o; }
  /* how much really changed: differences bigger than the picture noise g */
  static dist(a, b, g) { let s = 0; for (let i = 0; i < a.length; i++) s += Math.max(0, Math.abs(a[i] - b[i]) - g); return s / a.length; }
  /* noise of this camera and light: the calm third of the picture tells */
  static grain(a, b) { const q = new Float32Array(a.length); for (let i = 0; i < q.length; i++) q[i] = Math.abs(a[i] - b[i]); q.sort(); return q[Math.floor(q.length * .3)] / .385; }
  /* px = W*H grey values, t in ms. Returns 'ready', 'rep', 'lost' or '' */
  feed(px, t) {
    const raw = Counter.norm(px); if (!this.lp) this.lp = raw.slice(); else for (let i = 0; i < raw.length; i++) this.lp[i] += (raw[i] - this.lp[i]) * .55; const f = this.lp.slice(), dt = Math.min(200, t - this.t || 66); this.t = t; let d = 0; if (this.prev) { const g = Counter.grain(f, this.prev); this.g = this.g == null ? g : this.g + (g - this.g) * .15; d = Counter.dist(f, this.prev, this.g * 3.2 + .02); } this.prev = f; this.motion = d; const big = .0035;
    if (this.state === 'move' || this.state === 'hold') {       // wait for somebody to get into position, then for a second of calm
      if (d > big) { this.seenMove = true; this.still = 0; this.state = 'move'; } else if (this.seenMove) { this.state = 'hold'; this.still += dt;  }
      this.hold = Math.min(1, this.still / 1200);
      if (this.still >= 1200) { this.ref = f; this.state = 'count';  this.up = false; this.lost = 0; this.s = 0; this.bot = null; return 'ready'; } return '';
    }
    const r = Counter.dist(f, this.ref, this.g * 3.6 + .05), need = .02;
    let s, side = 0;
    if (this.bot) { let ab = 0, bb = 0; for (let i = 0; i < f.length; i++) { const b = this.bot[i] - this.ref[i]; ab += (f[i] - this.ref[i]) * b; bb += b * b; } s = ab / bb; let q = 0; for (let i = 0; i < f.length; i++) q += (f[i] - this.ref[i] - s * (this.bot[i] - this.ref[i])) ** 2; side = Math.sqrt(q / bb); }
    else s = r / (need * 1.6);
    this.s = s; this.side = side; let ev = '';
    if (!this.up) {
      if (s > .5) { this.up = true; this.t0 = t; this.peak = s; this.far = f; this.maxSide = side; this.pr = r; }
      else if (s < .25 && d < big) { for (let i = 0; i < f.length; i++) this.ref[i] += (f[i] - this.ref[i]) * .03; this.lost = 0; }   // light changes slowly, follow it
      else if (this.bot && s < -.45) this.lost += dt;
    } else {
      if (r > this.pr) { this.pr = r; this.far = f; } if (s > this.peak) this.peak = s; this.maxSide = Math.max(this.maxSide, side * (s > .4 ? 1 : 0));
      if (s < .3 && r < Math.max(need, this.pr * .5)) { const len = t - this.t0; this.up = false; this.lost = 0;
        if (len > 330 && this.peak > (this.bot ? .62 : .9) && (!this.bot || this.maxSide < 1.05)) { if (!this.bot) { this.bot = this.far; this.first = this.pr; } else for (let i = 0; i < f.length; i++) this.bot[i] += (this.far[i] - this.bot[i]) * .2; this.n++; this.lastMs = len; ev = 'rep'; }
        else if (len > 330) ev = this.maxSide >= 1.05 ? 'other' : 'short'; }
      else if (t - this.t0 > 7000) this.lost = 1e9;
    }
    if (this.lost > 2500) { const n = this.n; this.reset(); this.n = n; this.seenMove = true; return 'lost'; }
    return ev;
  }
}
let st = null;
export const RepCam = window.RepCam = {
  get on() { return !!st; },
  /* box = element for the picture. cb: rep(n), state(text, hold) */
  async open(box, cb) {
    this.close(); if (!navigator.mediaDevices?.getUserMedia) throw new Error('nocam');
    const me = st = { cb }; const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } } });
    if (st !== me) { s.getTracks().forEach(t => t.stop()); return; }
    me.s = s; const v = me.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = s; v.className = 'rc-video'; box.prepend(v); await v.play();
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), k = me.k = new Counter(), px = new Float32Array(W * H); let last = 0;
    s.getVideoTracks()[0].addEventListener('ended', () => { if (st === me) { this.close(); cb.end && cb.end(); } });
    const tick = () => { if (st !== me) return; me.id = setTimeout(tick, 55); if (v.readyState < 2 || document.hidden) return; const t = performance.now(); if (t - last < 45) return; last = t; g.drawImage(v, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; for (let i = 0; i < px.length; i++) px[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; const e = k.feed(px, t); if (e === 'rep') cb.rep(k.n); cb.state(e, k); };
    tick();
  },
  /* the page was redrawn: put the running picture into the new box */
  attach(box) { if (st?.v && st.v.parentNode !== box) { box.prepend(st.v); st.v.play().catch(() => {}); } },
  close() { if (!st) return; const o = st; st = null; clearTimeout(o.id); o.s?.getTracks().forEach(t => t.stop()); if (o.v) { o.v.srcObject = null; o.v.remove(); } },
};
