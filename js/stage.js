/* The stage: one canvas that moves to whatever screen needs it. idle = hunter, train = does your exercise, fight = weekly boss. */
import * as THREE from './lib/three.module.js';
import { Hunter, EX, VIEW, exKey, idle, guard, blend, STRIKE, RIDX } from './hunter.js';
import { Boss } from './boss.js';
import { BOSS } from './bosses.js';
import { setup } from './light.js';
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = t => t < .5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
let R, cv, sc, cam, L, H, B, host, mode = '', opt = {}, t = 0, last = 0, raf = 0, yaw = 0, yawV = 0, drag = null, queue = 0, rep = null, side = 0, shake = 0, slow = 1, stop = 0, kick = 0, pr = 2, slowN = 0, flash = 0, pulse = 0, over = 0;
const calm = matchMedia('(prefers-reduced-motion: reduce)');

function init() {
  cv = document.createElement('canvas'); cv.className = 'stage-cv'; R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); R.setClearColor(0, 0);
  sc = new THREE.Scene(); L = setup(R, sc); cam = new THREE.PerspectiveCamera(30, 1, .1, 40); H = new Hunter(); H.root.visible = false; sc.add(H.root); B = new Boss(); B.root.visible = false; sc.add(B.root); fx.init();
  cv.addEventListener('pointerdown', e => { if (mode !== 'fight') { drag = e.clientX; cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => { if (drag != null) { yawV = (e.clientX - drag) * .011; yaw += yawV; drag = e.clientX; } }); for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, () => { drag = null; });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && host) go(); });
}
/* light of a hit: crescent blade, flare, sparks */
const fx = {
  init() {
    const g = new THREE.BufferGeometry(), P = [], U = [], I = [], n = 40; for (let i = 0; i <= n; i++) for (const e of [0, 1]) { const a = -1.25 + i / n * 2.5, r = 1 - (1 - e) * .17 * Math.sin(i / n * Math.PI); P.push(Math.sin(a) * r, Math.cos(a) * r, 0); U.push(i / n, e); if (i < n && !e) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    this.arc = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, side: 2, premultipliedAlpha: true, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u; uniform float k; uniform vec3 c; void main(){ float h=k*1.7; float tail=smoothstep(h-1.05,h,u.x)*smoothstep(h+.02,h-.03,u.x); float e=pow(u.y,2.2); float edge=smoothstep(.72,.97,u.y); vec3 q=c*e*1.1+vec3(1.)*edge*.95; gl_FragColor=vec4(q*tail*(1.-smoothstep(.62,1.,k)),0.);\n#include <colorspace_fragment>\n}' })); this.arc.visible = false; this.arc.renderOrder = 6; sc.add(this.arc);
    this.fl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, premultipliedAlpha: true, blending: THREE.AdditiveBlending, uniforms: { k: { value: 1 }, r: { value: 0 }, c: { value: new THREE.Color() } }, vertexShader: 'varying vec2 u; void main(){u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u; uniform float k,r; uniform vec3 c; void main(){ float a=atan(u.y,u.x)+r,l=length(u); float s=pow(abs(cos(a*2.5+sin(a*3.)*.6)),18.)*.8+.2; float v=smoothstep(s,s*.15,l)*(1.-k); vec3 q=mix(c,vec3(1.),smoothstep(.45,.0,l/s))*v*1.6; gl_FragColor=vec4(q,0.);\n#include <colorspace_fragment>\n}' })); this.fl.visible = false; this.fl.renderOrder = 7; sc.add(this.fl);
    this.sp = new THREE.InstancedMesh(new THREE.BoxGeometry(.012, .012, 1), Object.assign(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.AdditiveBlending }), { onBeforeCompile: s => { s.fragmentShader = s.fragmentShader.replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.a=0.;'); } }), 48); this.sp.frustumCulled = false; this.sp.renderOrder = 6; sc.add(this.sp); this.s = [...Array(48)].map(() => ({ l: 0, p: V3(0, 0, 0), v: V3(0, 0, 0) })); this.i = 0; this.ka = this.kf = 1;
  },
  strike(p, i, c, big) { this.arc.visible = true; this.ka = 0; this.arc.position.copy(p).add(V3(0, 0, -.35)); this.arc.scale.setScalar(big ? 1.55 : 1.1); this.arc.lookAt(cam.position); this.arc.rotateZ([-.75, .75, Math.PI * .5][i] + (Math.random() - .5) * .3); if (i === 1) this.arc.scale.x *= -1; this.arc.translateY(-this.arc.scale.y * .86); this.arc.material.uniforms.c.value.set(c); },
  boom(p, c, big) { this.fl.visible = true; this.kf = 0; this.fl.position.copy(p); this.fl.scale.setScalar(big ? 2.5 : 1.5); this.fl.material.uniforms.r.value = Math.random() * 6; this.fl.material.uniforms.c.value.set(c); this.sp.material.color.set(c).lerp(new THREE.Color('#fff'), .45); for (let i = 0; i < (big ? 26 : 13); i++) { const q = this.s[this.i = (this.i + 1) % 48]; q.l = q.m = .25 + Math.random() * .3; q.p.copy(p); q.v.set((Math.random() - .5) * 7, Math.random() * 5 - .6, -Math.random() * 5 - .5); } },
  tick(dt) { if ((this.ka += dt / .3) >= 1) this.arc.visible = false; this.arc.material.uniforms.k.value = this.ka; if ((this.kf += dt / .17) >= 1) this.fl.visible = false; this.fl.material.uniforms.k.value = Math.min(1, this.kf); this.fl.quaternion.copy(cam.quaternion);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), z = V3(0, 0, 1); this.s.forEach((s, i) => { if (s.l > 0) { s.l -= dt; s.v.multiplyScalar(1 - dt * 3); s.v.y -= 7 * dt; s.p.addScaledVector(s.v, dt); } const k = Math.max(0, s.l / (s.m || 1)); m.compose(s.p, q.setFromUnitVectors(z, V3(0, 0, 0).copy(s.v).normalize()), V3(k, k, k * s.v.length() * .055)); this.sp.setMatrixAt(i, m); }); this.sp.instanceMatrix.needsUpdate = true; },
};
/* sound, made on the spot */
let AC, nz; const snd = {
  on: true, ctx() { AC ||= new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); if (!nz) { nz = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = nz.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return AC; },
  n(t0, f, q, len, g, type = 'bandpass', f2) { const a = AC, s = a.createBufferSource(), b = a.createBiquadFilter(), v = a.createGain(); s.buffer = nz; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t0); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t0 + len); v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(.0004, t0 + len); s.connect(b).connect(v).connect(a.destination); s.start(t0, Math.random() * .5, len + .02); },
  o(t0, f, f2, len, g, type = 'sine') { const a = AC, s = a.createOscillator(), v = a.createGain(); s.type = type; s.frequency.setValueAtTime(f, t0); s.frequency.exponentialRampToValueAtTime(f2, t0 + len); v.gain.setValueAtTime(g, t0); v.gain.exponentialRampToValueAtTime(.0004, t0 + len); s.connect(v).connect(a.destination); s.start(t0); s.stop(t0 + len + .02); },
  whoosh() { if (!this.on) return; try { const a = this.ctx(); this.n(a.currentTime, 700, 1.4, .16, .1, 'bandpass', 2600); } catch (e) {} },
  hit(big, metal) { if (!this.on) return; try { const a = this.ctx(), t0 = a.currentTime, r = 2 ** ((Math.random() - .5) * .3); this.n(t0, 4200 * r, .7, .025, .32, 'highpass'); this.n(t0 + .003, 620 * r, 1.1, big ? .22 : .13, .34, 'bandpass', 260); this.o(t0 + .003, 150 * r, 42, big ? .5 : .24, big ? .42 : .26); if (metal) for (const k of [1, 1.51, 2.74, 3.76]) this.o(t0 + .002, 640 * r * k, 632 * r * k, .34 / k, .045); if (big) this.n(t0 + .02, 900, .6, .8, .12, 'lowpass', 120); } catch (e) {} },
  fall() { if (!this.on) return; try { const a = this.ctx(), t0 = a.currentTime; this.o(t0, 92, 26, 1.5, .5); this.n(t0, 1600, .5, 1.6, .3, 'lowpass', 90); for (let i = 0; i < 9; i++) this.n(t0 + .1 + Math.random() * 1.1, 400 + Math.random() * 1200, 2, .09, .16); } catch (e) {} },
};
function look(dt) {
  const w = host.clientWidth, h = host.clientHeight; let az, y, d, off = 0, lift = .28;
  if (mode === 'fight') { const wide = over ? .5 : 0, a = Math.atan2(1.35, -4.4) + Math.sin(t * .23) * .05; const dist = 5.7 * Math.max(1, 1.02 / (w / h)) + wide; const px = Math.sin(a) * dist, pz = Math.cos(a) * dist; cam.position.set(px + (Math.random() - .5) * shake * .12, 1.75 + (Math.random() - .5) * shake * .12, pz + .5 + kick * .35); cam.lookAt(-.12, 1.32, .75); cam.fov = 36; }
  else { if (mode === 'train') { const v = VIEW[opt.ex] || VIEW.squat; az = v[0]; y = v[1]; d = v[2] * 1.16 * Math.max(1, 1.12 / (w / h) * (v[0] > 60 ? 1 : .8)); lift = .42; } else { az = 20; y = opt.y ?? .93; d = opt.d ?? 4.25; off = opt.off || 0; }
    const a = az * Math.PI / 180; cam.position.set(Math.sin(a) * d, y + lift, Math.cos(a) * d); cam.lookAt(0, y, 0); cam.fov = 30; if (drag == null) { yaw += yawV; yawV *= Math.exp(-dt * 4); yaw += (Math.round(yaw / 6.2832) * 6.2832 - yaw) * (1 - Math.exp(-dt * .9)); } H.root.rotation.y = yaw; }
  cam.aspect = w / h; if (off) cam.setViewOffset(w, h, -off * w, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
}
function trainTick(dt) {
  const f = EX[opt.ex], hold = opt.ex === 'plank' || opt.ex === 'run'; if (!rep && queue > 0) { queue--; rep = { k: 0, d: opt.ex === 'burpee' ? 1.5 : 1.05 }; }
  let d = 0; if (rep) { rep.k += dt / (rep.d / (1 + Math.min(queue, 12) * .45)); const k = Math.min(1, rep.k); d = opt.ex === 'burpee' ? k : Math.sin(k * Math.PI) ** 1.2; if (rep.k >= 1) rep = null; }
  if (hold) { pulse = Math.max(0, pulse - dt); const q = opt.busy || queue || pulse; if (queue) { queue = 0; pulse = 4; } H.apply(f(d, q || opt.ex === 'plank' ? t : t * .35), t, dt); return; }
  const settle = 1 - Math.exp(-dt * 9); H.apply(rep ? blend(H.pose, f(d, t), Math.max(settle, .55)) : blend(H.pose, f(.02 + .015 * Math.sin(t * 1.8), t), settle), t, dt);
}
function fightTick(dt) {
  if (!rep && queue > 0 && !B.dead) { const n = queue; queue = 0; side = (side + 1) % 3; rep = { k: 0, n, i: n >= 5 || opt.hp <= 0 ? 2 : side, big: n >= 5 || opt.hp <= 0, hit: false }; snd.whoosh(); }
  let z = -1.25, x = .32, p = guard(t);
  if (rep) { rep.k += dt / (rep.big ? .78 : .56); const k = rep.k, go = ez(cl(k / .24)), back = ez(cl((k - .56) / .44)), a = cl((k - .2) / .26), s = STRIKE[rep.i]; z = -1.25 + (go - back) * 1.52; x = .32 - (go - back) * .3; p = blend(blend(guard(t), s(0), cl(k / .16)), s(a), cl(k / .2)); if (k > .56) p = blend(s(1), guard(t), back); H.root.position.y = rep.i === 2 ? Math.sin(cl(k / .46) * Math.PI) * .5 : Math.sin(cl((k - .56) / .44) * Math.PI) * .16;
    if (!rep.hit && a > .42) { rep.hit = true; const c = opt.colour, w = B.hit(rep.big ? 1.2 : .5, 1 - opt.hp, rep.i === 0 ? 1 : -1); fx.strike(w, rep.i, c, rep.big); fx.boom(w, c, rep.big); snd.hit(rep.big, ['Gatekeeper of Ash', 'Iron Matriarch', 'Hollow Monarch'].includes(B.id)); stop = calm.matches ? 0 : rep.big ? .11 : .055; if (!calm.matches) { shake = rep.big ? 1.2 : .5; kick = rep.big ? 1 : .5; } opt.onHit && opt.onHit(rep.n); if (opt.hp <= 0) { B.kill(); snd.fall(); slow = .32; over = .001; opt.onKill && opt.onKill(); } }
    if (k >= 1) { rep = null; H.root.position.y = 0; } }
  if (over) { over += dt; if (!rep) p = blend(H.pose, idle(t), 1 - Math.exp(-dt * 5)); }
  H.root.position.x = x; H.root.position.z = z; H.root.rotation.y = 0; H.apply(rep ? p : blend(H.pose, p, 1 - Math.exp(-dt * 12)), t, dt); B.move(t, dt);
}
function draw(now) {
  raf = 0; if (!host || !host.isConnected || document.hidden) return; let dt = cl((now - last) / 1000, .001, .05); if (now - last > 30 && now - last < 200) { if (++slowN > 40 && pr > 1) { pr = Math.max(1, pr - .5); slowN = 0; host.dataset.w = ''; } } else slowN = Math.max(0, slowN - .2); last = now;
  const w = host.clientWidth, h = host.clientHeight; if (w && h) { const key = w + 'x' + h + '@' + pr; if (host.dataset.w !== key) { host.dataset.w = key; R.setPixelRatio(Math.min(devicePixelRatio, pr)); R.setSize(w, h, false); }
    if (stop > 0) { stop -= dt; dt = .0004; } slow += (1 - slow) * (1 - Math.exp(-dt * .9)); dt *= slow; t += dt; shake *= Math.exp(-dt * 11); kick *= Math.exp(-dt * 8);
    if (H.body) { if (mode === 'fight') fightTick(dt); else { if (mode === 'train') trainTick(dt); else H.apply(blend(H.pose, idle(t), 1 - Math.exp(-dt * 6)), t, dt); }
      if (flash > 0) { flash = Math.max(0, flash - dt * 1.6); } H.mat.userData.u.uHit.value = flash * .9; }
    look(dt); fx.tick(dt); R.render(sc, cam); }
  go();
}
function go() { if (!raf) { raf = requestAnimationFrame(draw); } }
const S = window.Stage = {
  ok: true, exKey, snd,
  /* player = {STR.., level rank letter, sex, colour} */
  async mount(el, m, o = {}) {
    if (!R) init(); const same = mode === m && opt.boss === o.boss && opt.ex === o.ex; host = el; el.prepend(cv); el.dataset.w = ''; mode = m; opt = o; if (!same) { queue = 0; rep = null; over = 0; slow = 1; yaw = yawV = 0; H.root.position.set(0, 0, 0); }
    const ri = Math.max(0, RIDX.indexOf(o.rank)); H.arm(m === 'fight'); H.colour(o.colour, .1 + ri * .105); L.colour(m === 'fight' && BOSS[o.boss] ? BOSS[o.boss].glow : o.colour, m === 'fight' ? .3 : .12 + ri * .05); L.key.shadow.camera.top = m === 'fight' ? 4 : 3; L.key.shadow.camera.updateProjectionMatrix(); L.key.position.set(...(m === 'fight' ? [-2.6, 5, -3.2] : [-2.6, 4.6, 3.4])); L.a.position.z = m === 'fight' ? 3.4 : -3.4; L.b.position.z = m === 'fight' ? 3 : -3;
    B.root.visible = m === 'fight'; go();
    const j = [H.set({ ...o.stats, rank: ri, sex: o.sex }).then(ch => { const first = !H.root.visible; H.root.visible = true; if (ch && !first) flash = 1; })];
    if (m === 'fight') { B.root.position.set(0, 0, 1.15); B.root.rotation.y = Math.PI; j.push(B.load(o.boss).then(() => { if (!same) { B.revive(); B.dmg = B.shown = 1 - o.hp; if (o.hp <= 0) { B.mesh.visible = false; over = 1; } } })); }
    await Promise.all(j); el.classList.add('live');
  },
  unmount() { host = null; if (cv) cv.remove(); },
  rep(n = 1, hp) { if (hp != null) opt.hp = hp; queue += n; if (mode === 'train' && queue > 14) queue = 14; },
  set busy(v) { opt.busy = v; },
  /* portrait of a boss as a picture, made once per boss */
  async portrait(id, w = 480, h = 300) {
    const key = 'lvl_boss_' + id; const c = S['p_' + id]; if (c) return c; if (!R) init(); const b = new Boss(); await b.load(id); b.root.rotation.y = .32; b.move(1.3); const g = BOSS[id].glow;
    const vis = [H.root.visible, B.root.visible]; H.root.visible = B.root.visible = false; fx.arc.visible = fx.fl.visible = false; sc.add(b.root); const old = [L.a.color.clone(), L.floor.material.uniforms.uP.value, L.floor.material.uniforms.uC.value.clone(), L.key.position.clone()]; L.colour(g, .5); L.key.position.set(-2.6, 4.6, 3.4);
    const c2 = new THREE.PerspectiveCamera(28, w / h, .1, 40), top = Math.min(b.h, 3); c2.position.set(0, top * .6, 7.2); c2.lookAt(0, top * .48, 0); R.setPixelRatio(1); R.setSize(w, h, false); R.render(sc, c2); const im = document.createElement('canvas'); im.width = w; im.height = h; im.getContext('2d').drawImage(cv, 0, 0); const url = im.toDataURL('image/webp', .86);
    sc.remove(b.root); b.mesh.geometry.dispose(); b.mat.dispose(); [H.root.visible, B.root.visible] = vis; L.a.color.copy(old[0]); L.b.color.copy(old[0]); L.floor.material.uniforms.uP.value = old[1]; L.floor.material.uniforms.uC.value.copy(old[2]); L.key.position.copy(old[3]); if (host) host.dataset.w = ''; return S['p_' + id] = url;
  },
  get info() { return R && { mode, queue, tris: R.info.render.triangles, calls: R.info.render.calls, pr }; },
};
try { const c = document.createElement('canvas'); if (!(c.getContext('webgl2'))) S.ok = false; } catch (e) { S.ok = false; }
if (S.ok) { document.documentElement.classList.add('has3d'); dispatchEvent(new Event('stage-ready')); }
