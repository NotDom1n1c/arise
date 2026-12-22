/* A boss on stage: sways on its joints, cracks open with the damage, flinches, sheds pieces, falls apart. */
import * as THREE from './lib/three.module.js';
import { forge, geo } from './forge.js';
import { BOSS } from './bosses.js';
import { material } from './hunter.js';
const E = new THREE.Euler(), W = new THREE.Vector3();
export class Boss {
  constructor() { this.root = new THREE.Group(); this.hurt = 0; this.dead = 0; this.dmg = 0; this.shown = 0; this.side = 1;
    const g = new THREE.IcosahedronGeometry(.05, 0); this.bits = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: .8 }), 60); this.bits.frustumCulled = false; this.bits.castShadow = true; this.pt = [...Array(60)].map(() => ({ l: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1 })); this.nb = 0; this.root.add(this.bits); this.move(0); }
  async load(id) {
    if (this.id === id) return; this.id = id; const a = await forge({ kind: 'boss', id }); if (this.id !== id) return; const b = this.def = BOSS[id];
    if (this.mesh) { this.root.remove(this.mesh, ...this.bones); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
    this.mat = material({ glow: b.glow, rim: b.glow, rimP: .28, grain: b.grain, env: 1.1 }); this.u = this.mat.userData.u;
    this.bones = b.joints.map(([p]) => { const o = new THREE.Bone(); o.position.set(...p); this.root.add(o); return o; });
    this.mesh = new THREE.SkinnedMesh(geo(a), this.mat); this.mesh.bind(new THREE.Skeleton(this.bones, b.joints.map(([p]) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2]))), new THREE.Matrix4()); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.root.add(this.mesh);
    this.mesh.geometry.computeBoundingBox(); this.h = this.mesh.geometry.boundingBox.max.y; const c = b.pal.a; this.bits.material.color.setRGB(c[0], c[1], c[2]); this.pos = a.position; this.nor = a.normal; this.dead = 0; this.mesh.visible = true;
  }
  /* a point on the front of the body, for sparks and pieces */
  spot(out = new THREE.Vector3()) { if (!this.pos) return out.set(0, 1.4, .4).add(this.root.position); for (let i = 0; i < 40; i++) { const k = Math.floor(Math.random() * this.pos.length / 3) * 3; if (this.nor[k + 2] > .55 && this.pos[k + 1] > .7 && this.pos[k + 1] < 2.3 && Math.abs(this.pos[k]) < .6) return this.root.localToWorld(out.set(this.pos[k], this.pos[k + 1], this.pos[k + 2])); } return this.root.localToWorld(out.set(0, 1.5, .4)); }
  hit(power, dmg, side) { this.hurt = Math.min(1.4, .55 + power * .6); this.side = side; this.dmg = dmg; const p = this.spot(); this.chip(p, 3 + Math.round(power * 9), 2.4); return p; }
  chip(w, n, v) { const p = this.root.worldToLocal(w.clone()); for (let i = 0; i < n; i++) { const b = this.pt[this.nb = (this.nb + 1) % 60]; b.l = 1.6; b.s = .4 + Math.random() * 1.1; b.p.copy(p).add(W.set(Math.random() - .5, Math.random() - .5, 0).multiplyScalar(.2)); b.v.set((Math.random() - .5) * v * 1.6, Math.random() * v * 1.1 + .6, Math.random() * v); } }
  kill() { if (this.dead) return; this.dead = .001; for (let i = 0; i < 5; i++) this.chip(this.spot(), 11, 3.4); }
  revive() { this.dead = 0; this.dmg = this.shown = 0; if (this.mesh) this.mesh.visible = true; }
  move(t, dt = .016) {
    this.hurt = Math.max(0, this.hurt - dt * 3.8); this.shown += (this.dmg - this.shown) * (1 - Math.exp(-dt * 6)); if (this.dead) this.dead = Math.min(1.2, this.dead + dt / 1.9);
    const M = this.mm ||= new THREE.Matrix4(), Q = this.qq ||= new THREE.Quaternion(), Sx = this.ss ||= new THREE.Vector3();
    this.pt.forEach((b, i) => { if (b.l > 0) { b.l -= dt; b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt); if (b.p.y < .03) { b.p.y = .03; b.v.y *= -.3; b.v.x *= .6; b.v.z *= .6; } } const s = b.l > 0 ? b.s * Math.min(1, b.l * 3) : 0; M.compose(b.p, Q.setFromEuler(E.set(b.p.x * 9 + i, b.p.y * 11, b.p.z * 7)), Sx.setScalar(s)); this.bits.setMatrixAt(i, M); }); this.bits.instanceMatrix.needsUpdate = true;
    if (!this.mesh) return; const k = this.hurt, f = this.def.float || 0, tired = this.shown * .5, u = this.u, heavy = 1 + tired;
    this.bones.forEach((b, i) => { const [p, s] = this.def.joints[i], a = t * s[4] * 1.5 * heavy + i * .9, w = Math.sin(a); const arm = p[0] ? Math.sign(p[0]) : 0;
      b.position.set(p[0], p[1] + s[3] * Math.sin(t * s[4] * 1.5) + f * .08 * Math.sin(t * 1.1) - this.dead * .25 * p[1], p[2] - k * k * .1); b.rotation.set(s[0] * w - k * .22 * (i === 1 ? 1.5 : 1) + (i === 1 ? tired * .35 : 0) + this.dead * .5, s[1] * Math.sin(a * .7) + this.side * k * .2, s[2] * w + arm * k * .22, 'YXZ'); });
    u.uT.value = t; u.uDmg.value = this.shown; u.uHit.value = Math.max(0, k - .55) * .42; u.uDis.value = Math.min(1, this.dead); u.uGlowP.value = (this.dead ? 1.6 : 1) * (.8 + .3 * Math.sin(t * 2.2)) + k; if (this.dead >= 1.1) this.mesh.visible = false;
  }
}
