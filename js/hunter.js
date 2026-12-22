/* The hunter: body from the player's stats, gear from the rank, poses by hand and foot targets. */
import * as THREE from './lib/three.module.js';
import { S35, C35, UA, FA, TH, SHN, sh, elb, wr, hipJ, kn, an, RIDX, grow } from './bodies.js';
import { forge, geo } from './forge.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export { RIDX, grow };

/* uniforms shared by one material */
export function material(o = {}) {
  const u = { uT: { value: 0 }, uRim: { value: new THREE.Color(o.rim || '#79d0ff') }, uRimP: { value: o.rimP ?? .9 }, uDmg: { value: 0 }, uHit: { value: 0 }, uDis: { value: 0 }, uGlow: { value: new THREE.Color(o.glow || '#79d0ff') }, uGlowP: { value: 1 }, uGrain: { value: o.grain ?? .5 }, uFace: { value: 0 }, uSuit: { value: 0 }, uEye: { value: .3 } };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: o.env ?? 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = 'attribute vec3 mat; varying vec3 vMat; varying vec3 vR;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vMat=mat; vR=position;');
    s.fragmentShader = `varying vec3 vMat; varying vec3 vR; uniform float uT,uRimP,uDmg,uHit,uDis,uGlowP,uGrain,uFace,uSuit,uEye; float eyeG=0.; uniform vec3 uRim,uGlow;
      float h3(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      vec2 cell(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 o=vec3(h3(i+g),h3(i+g+31.7),h3(i+g+71.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        float gr=n3(vR*38.)*.6+n3(vR*95.)*.4; diffuseColor.rgb*=1.-uGrain*.45+uGrain*.9*gr;
        if(uFace>.5 && vR.z>.035 && vR.y>1.555 && vR.y<1.69 && diffuseColor.r>.2){ vec2 p=vec2(abs(vR.x)-.0325,vR.y-1.626); float q=clamp(1.-p.x*p.x/3.4e-4,0.,1.); float up=.0088*pow(q,.7)+p.x*.12, lo=-.0062*q+p.x*.12; float aa=.0009;
          float in1=smoothstep(-aa,aa,up-p.y)*smoothstep(-aa,aa,p.y-lo)*step(.001,q); float ir=length(p*vec2(1.,.86)+vec2(.0015,-.0008)); vec3 e=mix(vec3(.72,.75,.8),mix(uGlow*.55,vec3(.05,.09,.16),.55-.4*min(uEye,1.)),smoothstep(.0082,.0072,ir)); e=mix(e,vec3(.004),smoothstep(.0036,.0028,ir)); e=mix(e,vec3(1.),smoothstep(.0022,.0014,length(p-vec2(-.0038,.0038)))); e*=.55+.45*smoothstep(0.,.006,up-p.y);
          eyeG=in1*smoothstep(.0084,.007,ir)*smoothstep(.0028,.0038,ir)*uEye; diffuseColor.rgb=mix(diffuseColor.rgb,e,in1);
          float lid=smoothstep(.0021,.0009,abs(p.y-up-.0009))*step(abs(p.x),.0195); float br=smoothstep(.0032,.0016,abs(p.y-.0185-p.x*.24+p.x*p.x*9.)-.0012*(1.-abs(p.x+.004)/.024))*step(abs(p.x-.001),.0225); float mo=smoothstep(.0016,.0007,abs(vR.y-1.5785-vR.x*vR.x*1.5))*step(abs(vR.x),.0195); float ll=smoothstep(.0013,.0005,abs(p.y-lo+.0004))*step(abs(p.x),.015)*.45;
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.011,.015),max(max(lid,br),max(mo*.75,ll))); }
        if(uSuit>.5 && vMat.y<.09 && diffuseColor.r<.12 && vR.y>1.06 && vR.y<1.5){ float ax=abs(vR.x), f=step(0.,vR.z); float l=mix(9.,ax,f); l=min(l,abs(vR.y-1.262-ax*.42+ax*ax*2.2)); l=min(l,abs(ax-.105-(1.3-vR.y)*(1.3-vR.y)*.5)*step(vR.y,1.3)); l=min(l,abs(vR.y-1.43+ax*.35)*step(ax,.15)); float ln=smoothstep(.0045,.0025,l); diffuseColor.rgb*=1.-.75*ln; diffuseColor.rgb*=1.+.9*smoothstep(.0085,.006,l)*(1.-ln); }
        if(uSuit>1.5 && vMat.y<.09 && diffuseColor.r<.12 && vR.y>1.04 && vR.y<1.56){ float o=.042+(vR.y-1.04)*.16; float ed=vR.z>0.?abs(vR.x)-o:.05; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.018,.027),smoothstep(-.002,.001,ed)); diffuseColor.rgb+=uGlow*.35*smoothstep(.0035,.0015,abs(ed-.006)); }
        float dz=0.; if(uDis>0.){ float q=n3(vR*6.)*.65+n3(vR*22.)*.35; if(q<uDis*1.15) discard; dz=smoothstep(uDis*1.15+.09,uDis*1.15,q); }`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=clamp(vMat.x+(gr-.5)*.25*uGrain,.05,1.);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMat.y;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float fr=pow(1.-clamp(dot(normalize(vNormal),normalize(vViewPosition)),0.,1.),3.);
        totalEmissiveRadiance+=uRim*fr*uRimP*(1.-vMat.z)+uGlow*vMat.z*uGlowP*2.6+uGlow*eyeG*1.8;
        if(uDmg>0.){ vec2 c=cell(vR*3.4+n3(vR*5.)*.5); float e=c.y-c.x, on=smoothstep(uDmg*1.25,uDmg*1.25-.3,n3(vR*1.7+4.)); float ln=smoothstep(.035+.05*uDmg,.0,e)*on;
          diffuseColor.rgb*=1.-.75*smoothstep(.12,.0,e)*on; totalEmissiveRadiance+=uGlow*ln*(2.+1.2*sin(uT*3.+vR.y*4.)); }
        totalEmissiveRadiance+=uGlow*(dz*4.)+vec3(1.)*uHit*(.25+fr*1.4);`);
  };
  m.userData.u = u; return m;
}

const J = { hips: [0, .985, 0], spine: [0, 1.12, 0], chest: [0, 1.26, 0], neck: [0, 1.5, -.008] };
const REST = [J.hips, J.spine, J.chest, J.neck, sh, elb, wr, [-sh[0], sh[1], sh[2]], [-elb[0], elb[1], elb[2]], [-wr[0], wr[1], wr[2]], hipJ, kn, an, [-hipJ[0], hipJ[1], 0], [-kn[0], kn[1], kn[2]], [-an[0], an[1], an[2]]].map(a => V(...a));

/* pose = 27 numbers so any two can be blended */
const D = Math.PI / 180;
const P = o => ({ hp: [0, .97, 0], r: [0, 0, 0], sp: [0, 0], hd: [0, 0], hL: [.3, .9, .06], hR: [-.3, .9, .06], fL: [.12, .09, .03], fR: [-.13, .09, -.05], fp: [0, 0], el: [.6, -.1, -1], kp: 0, ...o });
export const blend = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t); return o; };
const up = q => [0, Math.cos(q), Math.sin(q)];
function plankAt(h, zS = .52) { const b = Math.asin(cl((h - .12) / 1.34, -.2, .9)), q = Math.PI / 2 - b, u = up(q), z = zS - 1.34 * u[2]; return { q, hp: [0, .12 + u[1] * .9, z + u[2] * .9], z }; }
export const EX = {
  'push-up': d => { const k = plankAt(lerp(.6, .2, d)); return P({ hp: k.hp, r: [k.q, 0, 0], hd: [-.5, 0], hL: [.25, .06, .5], hR: [-.25, .06, .5], fL: [.1, .1, k.z], fR: [-.1, .1, k.z], fp: [1.35, 1.35], el: [1, .3, -.9] }); },
  'plank': (d, t) => { const k = plankAt(.33 + Math.sin(t * 1.6) * .006); return P({ hp: k.hp, r: [k.q, 0, 0], hd: [-.35, 0], hL: [.1, .05, .74], hR: [-.1, .05, .74], fL: [.1, .1, k.z], fR: [-.1, .1, k.z], fp: [1.35, 1.35], el: [.5, -1, -1] }); },
  'mountain climber': d => { const k = plankAt(.6), a = Math.sin(d * Math.PI); return P({ hp: [0, k.hp[1] + .06, k.hp[2]], r: [k.q, 0, 0], hd: [-.5, 0], hL: [.2, .06, .5], hR: [-.2, .06, .5], fL: [.1, .1 + a * .12, lerp(k.z, k.z + .72, a)], fR: [-.1, .1, k.z], fp: [1.35, 1.35], el: [1, .3, -.9] }); },
  'squat': d => P({ hp: [0, lerp(.96, .47, d), -.02 - .27 * d], r: [.05 + .62 * d, 0, 0], sp: [-.12 * d, 0], hd: [-.4 * d, 0], hL: [.1, lerp(1.22, 1.08, d), .42], hR: [-.1, lerp(1.22, 1.08, d), .42], fL: [.19, .09, .02], fR: [-.19, .09, .02], el: [1, -.6, -.2], kp: .45 }),
  'pistol squat': d => P({ hp: [-.03, lerp(.96, .42, d), -.02 - .2 * d], r: [.05 + .7 * d, 0, 0], hd: [-.4 * d, 0], hL: [.12, lerp(1.25, 1, d), .5], hR: [-.12, lerp(1.25, 1, d), .5], fL: [.1, lerp(.2, .34, d), lerp(.3, .62, d)], fR: [-.08, .09, 0], fp: [-.2, 0], el: [1, -.6, -.2], kp: .15 }),
  'lunge': d => P({ hp: [0, lerp(.95, .56, d), 0], r: [.06, 0, 0], hL: [.2, lerp(.98, .62, d), .05], hR: [-.2, lerp(.98, .62, d), .05], fL: [.11, .09, lerp(.12, .42, d)], fR: [-.11, .12, lerp(-.12, -.5, d)], fp: [0, .9 * d], el: [1, 0, -.6] }),
  'sit-up': d => { const q = lerp(-86, -8, d) * D; return P({ hp: [0, .13, -.12], r: [q, 0, 0], sp: [.45 * d, 0], hd: [.15, 0], head: 1, fL: [.13, .09, .42], fR: [-.13, .09, .42], el: [1, .3, .2], kp: 0 }); },
  'burpee': d => { const a = d < .5 ? d * 2 : 1, j = d < .5 ? 0 : Math.sin((d - .5) * 2 * Math.PI); return d < .5 ? blend(EX.squat(0), EX['push-up'](Math.max(0, a * 2 - 1)), Math.min(1, a * 1.6)) : P({ hp: [0, .96 + j * .34, 0], hL: [.2, 1.5 + j * .75, .04], hR: [-.2, 1.5 + j * .75, .04], fL: [.1, .09 + j * .32, -.02], fR: [-.1, .09 + j * .32, -.02], fp: [j * .8, j * .8], el: [1, 0, .2] }); },
  'pull-up': d => P({ hp: [0, lerp(1.12, 1.5, d), 0], r: [-.08 - .12 * d, 0, 0], hd: [-.25 * d, 0], hL: [.3, 2.08, .04], hR: [-.3, 2.08, .04], fL: [.07, lerp(.4, .78, d), -.28], fR: [-.07, lerp(.4, .78, d), -.28], fp: [.9, .9], el: [1, -.8, -.1], bar: 1 }),
  'hanging leg raise': d => P({ hp: [0, 1.1, -.06 * d], r: [-.05 - .2 * d, 0, 0], hL: [.24, 2.08, .04], hR: [-.24, 2.08, .04], fL: [.06, lerp(.26, 1.12, d), lerp(.02, .82, d)], fR: [-.06, lerp(.26, 1.12, d), lerp(.02, .82, d)], fp: [.7, .5], el: [1, -.5, -.3], bar: 1 }),
  'dip': d => P({ hp: [0, lerp(1.2, .92, d), -.02], r: [.12 + .25 * d, 0, 0], hL: [.29, 1.02, .06], hR: [-.29, 1.02, .06], fL: [.05, lerp(.5, .3, d), -.34], fR: [-.05, lerp(.5, .3, d), -.34], fp: [.9, .9], el: [.35, .1, -1], bar: 2 }),
  'curl': d => P({ hL: [.25, lerp(.88, 1.33, d), lerp(.08, .2, d)], hR: [-.25, lerp(.88, 1.33, d), lerp(.08, .2, d)], el: [.25, -.4, -1], bell: 1 }),
  'press': d => P({ hL: [.27, lerp(1.46, 2.0, d), .08], hR: [-.27, lerp(1.46, 2.0, d), .08], hd: [-.12, 0], el: [.7, -1, .2], bell: 2 }),
  'row': d => P({ hp: [0, .86, -.2], r: [.95, 0, 0], hd: [-.5, 0], hL: [.25, lerp(.62, .98, d), lerp(.34, .16, d)], hR: [-.25, lerp(.62, .98, d), lerp(.34, .16, d)], el: [.45, .6, -1], bell: 2 }),
  'deadlift': d => P({ hp: [0, lerp(.96, .62, d), -.03 - .3 * d], r: [.02 + .95 * d, 0, 0], hd: [-.5 * d, 0], hL: [.24, lerp(.86, .28, d), .15], hR: [-.24, lerp(.86, .28, d), .15], fL: [.12, .09, .02], fR: [-.12, .09, .02], el: [1, 0, -.5], bell: 2 }),
  'bench': d => P({ hp: [0, .5, .1], r: [-88 * D, 0, 0], hL: [.28, lerp(1.13, .72, d), -.32], hR: [-.28, lerp(1.13, .72, d), -.32], fL: [.22, .09, .5], fR: [-.22, .09, .5], el: [1, -.8, .3], bell: 2, bench: 1 }),
  'run': (d, t) => { const a = t * 9.5, s = Math.sin(a), c = Math.cos(a); const ft = p => [Math.max(.09, .22 + .22 * -Math.cos(p)), .4 * Math.sin(p) - .02]; const l = ft(a), r = ft(a + Math.PI); return P({ hp: [0, .95 + Math.abs(c) * .05, 0], r: [.2, s * .12, 0], hL: [.24, 1.14 - s * .1, .14 - s * .3], hR: [-.24, 1.14 + s * .1, .14 + s * .3], fL: [.08, ...l], fR: [-.08, ...r], fp: [.6 - s * .7, .6 + s * .7], el: [.3, -.3, -1] }); },
};
export function exKey(name = '') { const n = name.toLowerCase(); if (/hammer|curl/.test(n)) return 'curl'; if (/bench/.test(n)) return 'bench'; if (/overhead|shoulder|military/.test(n)) return 'press'; if (/row/.test(n)) return 'row'; if (/run|jog|sprint|walk/.test(n)) return 'run'; return Object.keys(EX).sort((a, b) => b.length - a.length).find(k => n.includes(k) || n.replace(/[- ]/g, '').includes(k.replace(/[- ]/g, ''))) || 'squat'; }
/* where to look from: azimuth, height of the look point, distance */
export const VIEW = { 'push-up': [72, .42, 3.5], plank: [72, .34, 3.4], 'mountain climber': [72, .46, 3.5], 'sit-up': [70, .42, 3.4], burpee: [55, .85, 4.8], 'pull-up': [28, 1.28, 4.6], 'hanging leg raise': [58, 1.28, 4.6], dip: [38, 1.05, 4], bench: [62, .7, 3.7], run: [62, .92, 3.9], row: [55, .82, 3.8], deadlift: [50, .85, 3.9], squat: [42, .88, 3.9], lunge: [66, .82, 3.9], 'pistol squat': [55, .85, 3.9], curl: [28, .95, 3.8], press: [24, 1.1, 4.4] };
export const idle = (t, a = 0) => { const b = Math.sin(t * 1.7) * .006, s = Math.sin(t * .45) * .012; return P({ hp: [s - .012, .966 + b, 0], r: [0, .1, .015], sp: [-.02 + b * 1.5, -.1], hd: [.03, -.12 + Math.sin(t * .33) * .12], hL: [.29 + b, .885 + b, .07], hR: [-.3 - b, .9 + b, .02], fL: [.13, .09, .07], fR: [-.12, .09, -.05], el: [.55, -.1, -1], kp: .25 }); };
export const guard = t => { const b = Math.sin(t * 3.2) * .012; return P({ hp: [0, .84 + b, -.04], r: [.24, .42, 0], sp: [.1, -.12], hd: [-.2, -.25], hL: [.24, 1.16 + b, .44], hR: [-.3, 1.02 + b, .12], fL: [.17, .09, .28], fR: [-.2, .1, -.34], fp: [0, .35], el: [.8, -.8, -.4], kp: .5 }); };
/* three strikes, k 0..1: wind up, cut, follow through */
export const STRIKE = [
  k => P({ hp: [0, .8, .1 + k * .1], r: [.3, lerp(-.8, .75, k), 0], sp: [.1, lerp(-.35, .45, k)], hd: [-.2, lerp(.6, -.5, k)], hL: [.3, .95, -.1], hR: [lerp(-.62, .42, k), lerp(1.6, .85, k), lerp(-.05, .3, k) + Math.sin(k * Math.PI) * .45], fL: [.18, .09, .42], fR: [-.2, .13, -.42], fp: [0, .8], el: [1, .2, -.5], kp: .5 }),
  k => P({ hp: [0, .84, .1 + k * .1], r: [.2, lerp(.8, -.75, k), 0], sp: [.05, lerp(.35, -.45, k)], hd: [-.2, lerp(-.6, .5, k)], hR: [-.3, .95, -.1], hL: [lerp(.62, -.42, k), lerp(.7, 1.45, k), lerp(-.05, .3, k) + Math.sin(k * Math.PI) * .45], fL: [.2, .13, -.38], fR: [-.18, .09, .4], fp: [.8, 0], el: [1, .2, -.5], kp: .5 }),
  k => P({ hp: [0, lerp(1.25, .66, k), .1 + k * .2], r: [lerp(-.25, .7, k), 0, 0], hd: [-.3, 0], hL: [.16, lerp(2.05, .62, k), lerp(-.1, .55, k) + Math.sin(k * Math.PI) * .35], hR: [-.16, lerp(2.05, .62, k), lerp(-.1, .55, k) + Math.sin(k * Math.PI) * .35], fL: [.18, lerp(.4, .09, k), .36], fR: [-.2, lerp(.35, .1, k), -.3], fp: [0, .7], el: [1, .3, -.2], kp: .5 }),
];

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(), X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1);
const frame = (dir, pole) => { const y = dir.clone().negate(), x = V(0, 0, 0).crossVectors(y, pole).normalize(), z = V(0, 0, 0).crossVectors(x, y); return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(x, y, z)); };
const armRest = s => frame(V(S35 * s, -C35, 0), Z).invert(), legRest = V(0, -1, 0), legR = frame(legRest, Z).invert();
function ik(a, t, l1, l2, pole) {
  const d = t.clone().sub(a); let L = d.length(); const mx = (l1 + l2) * .998; if (L > mx) { d.multiplyScalar(mx / L); L = mx; } if (L < .06) L = .06; const n = d.clone().normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), p = pole.clone().addScaledVector(n, -pole.dot(n)); if (p.lengthSq() < 1e-6) p.set(0, 0, 1).addScaledVector(n, -n.z); p.normalize();
  return { mid: a.clone().addScaledVector(n, x).addScaledVector(p, h), end: a.clone().addScaledVector(n, L), p };
}

export class Hunter {
  constructor(p) { this.root = new THREE.Group(); this.mat = material({ rimP: .55, grain: .35 }); this.bones = REST.map(() => { const b = new THREE.Bone(); this.root.add(b); return b; });
    this.skel = new THREE.Skeleton(this.bones, REST.map(r => new THREE.Matrix4().makeTranslation(-r.x, -r.y, -r.z))); this.pose = idle(0); if (p) this.set(p); }
  arm(on) { this.armed = on; this.blades?.forEach(b => b.visible = on); }
  /* resolves true once the new body stands there, false when nothing changed */
  async set(p) {
    const q = { STR: p.STR, VIT: p.VIT, AGI: p.AGI, INT: p.INT, PER: p.PER, rank: p.rank, sex: p.sex }, key = JSON.stringify(q); if (key === this.key) return false; this.key = key;
    const g = await forge({ kind: 'hunter', p: q }); if (this.key !== key) return false;
    this.p = q; const R = q.rank, U = this.mat.userData.u; U.uFace.value = 1; U.uSuit.value = R >= 4 ? 2 : R >= 2 ? 1 : 0; U.uEye.value = .12 + .88 * grow(q.PER) + (R >= 2 ? .25 : 0);
    for (const m of [this.body, this.head, this.shell]) if (m) { this.root.remove(m); m.geometry.dispose(); }
    const mk = a => { const m = new THREE.SkinnedMesh(geo(a), this.mat); m.bind(this.skel, new THREE.Matrix4()); m.frustumCulled = false; m.castShadow = true; this.root.add(m); return m; };
    this.body = mk(g.body); this.head = mk(g.head);
    if (!this.blades) { const b = geo(g.blade); this.blades = [0, 1].map(() => { const m = new THREE.Mesh(b, this.mat2 = this.mat2 || material({ rimP: .5, grain: .1 })); m.castShadow = true; m.visible = !!this.armed; this.root.add(m); return m; }); this.props(); }
    // aura skin around the body
    if (!this.auraM) { const u = this.au = { uT: { value: 0 }, uC: { value: new THREE.Color() }, uP: { value: .5 } }; const a = this.auraM = new THREE.MeshBasicMaterial({ transparent: true, premultipliedAlpha: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide });
      a.onBeforeCompile = s => { Object.assign(s.uniforms, u); const N = 'float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));} float nn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}';
        s.vertexShader = 'uniform float uT,uP; varying float vH; varying vec3 vP,vN2,vV2; ' + N + '\n' + s.vertexShader.replace('#include <project_vertex>', `float q=nn(vec3(transformed.x*6.,transformed.y*4.5-uT*2.2,transformed.z*6.)); float q2=nn(vec3(transformed.x*11.,transformed.y*8.-uT*3.4,transformed.z*11.)); float up=max(0.,q-.34); transformed+=objectNormal*(.03+uP*(.045+.05*q2)); transformed.y+=up*up*uP*1.15; vH=up; vP=transformed;\n#include <project_vertex>\n vN2=normalize(normalMatrix*objectNormal); vV2=normalize(-mvPosition.xyz); mvPosition.z-=.42; gl_Position=projectionMatrix*mvPosition;`);
        s.fragmentShader = 'uniform float uT,uP; uniform vec3 uC; varying float vH; varying vec3 vP,vN2,vV2; ' + N + '\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float n=nn(vec3(vP.x*14.,vP.y*8.-uT*3.4,vP.z*14.)); float ed=abs(dot(normalize(vN2),normalize(vV2))); float a=(.35+.65*smoothstep(.2,.8,n))*(.22+uP*.75)*smoothstep(.0,.35,vP.y)*smoothstep(.0,.75,ed)*ed; vec3 c=mix(uC*uC*.7,uC*1.1,smoothstep(.45,.95,n)); gl_FragColor=vec4(c*a,0.);`).replace('#include <premultiplied_alpha_fragment>', ''); }; }
    this.shell = new THREE.SkinnedMesh(geo(g.hull), this.auraM); this.shell.bind(this.skel, new THREE.Matrix4()); this.shell.frustumCulled = false; this.shell.renderOrder = 3; this.root.add(this.shell);
    if (R >= 4 && !this.coat) this.mkCoat(); if (this.coat) this.coat.visible = R >= 4;
    this.mkShards(Math.round(grow(q.INT) * 9)); if (this.col) this.colour(...this.col); this.apply(this.pose); return true;
  }
  colour(c, power) { this.col = [c, power]; if (!this.body) return; this.mat2.userData.u.uGlow.value.set(c); this.mat2.userData.u.uRim.value.set(c); this.mat.userData.u.uRim.value.set(c); this.mat.userData.u.uGlow.value.set(c); this.au.uC.value.set(c); this.au.uP.value = power; for (const s of this.shards) s.material.color.set(c); }
  mkShards(n) { for (const s of this.shards || []) this.root.remove(s); const g = this.sg ||= new THREE.OctahedronGeometry(.035).scale(.55, 1.5, .55), m = this.sm ||= new THREE.MeshStandardMaterial({ color: '#79d0ff', roughness: .15, metalness: .1, emissive: '#1c3a55', transparent: true, opacity: .9 }); this.shards = [...Array(n)].map(() => { const s = new THREE.Mesh(g, m); this.root.add(s); return s; }); }
  props() {
    const st = new THREE.MeshStandardMaterial({ color: '#8d95a5', roughness: .3, metalness: 1 }), rub = new THREE.MeshStandardMaterial({ color: '#17191f', roughness: .65 }), red = new THREE.MeshStandardMaterial({ color: '#7d1f28', roughness: .5 });
    const cyl = (r, l, m, seg = 24) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, seg), m); c.rotation.z = Math.PI / 2; c.castShadow = true; return c; };
    const plate = (r, w, m) => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2); const h = new THREE.Path(); h.absarc(0, 0, .02, 0, Math.PI * 2, true); s.holes.push(h); const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelSize: .006, bevelThickness: .006, curveSegments: 28 }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); const o = new THREE.Mesh(g, m); o.castShadow = true; return o; };
    this.bar = new THREE.Group(); this.bar.add(cyl(.016, 1.5, st)); for (const s of [-1, 1]) { const p = cyl(.025, 2.12, rub); p.rotation.z = 0; p.position.set(.75 * s, -1.02, 0); this.bar.add(p); } this.bar.position.set(0, 2.08, .04);
    this.dips = new THREE.Group(); for (const s of [-1, 1]) { const b = cyl(.018, .7, st); b.rotation.set(Math.PI / 2, 0, 0); b.position.set(.29 * s, .96, 0); this.dips.add(b); for (const z of [-.32, .32]) { const p = cyl(.018, .96, rub); p.rotation.z = 0; p.position.set(.29 * s, .48, z); this.dips.add(p); } }
    this.barbell = new THREE.Group(); this.barbell.add(cyl(.013, 1.6, st)); for (const s of [-1, 1]) { const a = plate(.21, .034, rub), b = plate(.17, .026, red), c = cyl(.024, .05, st); a.position.x = .55 * s; b.position.x = .6 * s; c.position.x = .65 * s; this.barbell.add(a, b, c); }
    this.db = [0, 1].map(() => { const g = new THREE.Group(), h = cyl(.014, .16, st); g.add(h); for (const s of [-1, 1]) { const a = plate(.062, .05, rub); a.position.x = .1 * s; g.add(a); } return g; });
    this.bench = new THREE.Group(); const pad = new THREE.Mesh(new THREE.BoxGeometry(.3, .07, 1.25), rub); pad.position.set(0, .355, -.3); this.bench.add(pad); for (const z of [-.8, .2]) { const p = cyl(.02, .33, st); p.rotation.z = 0; p.position.set(0, .165, z); this.bench.add(p); }
    for (const o of [this.bar, this.dips, this.barbell, ...this.db, this.bench]) { o.visible = false; this.root.add(o); }
  }
  mkCoat() { const c = this.CN = 30, r = this.RN = 13, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((c + 1) * (r + 1) * 3), 3)); const I = []; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const a = j * (c + 1) + i; I.push(a, a + c + 1, a + 1, a + 1, a + c + 1, a + c + 2); } g.setIndex(I);
    this.coat = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#0b0d14', roughness: .55, metalness: .15, side: THREE.DoubleSide })); this.coat.castShadow = true; this.coat.frustumCulled = false; this.root.add(this.coat); this.lag = V(0, 0, 0); this.lastR = V(0, 0, 0); }
  tickCoat(t, dt, Qh, hp) {
    if (!this.coat?.visible) return; const wp = this.root.position; const vel = wp.clone().sub(this.lastR).divideScalar(Math.max(dt, .008)); this.lastR.copy(wp); vel.applyQuaternion(_q.copy(this.root.quaternion).invert()).clampLength(0, 7); this.lag.lerp(vel, 1 - Math.exp(-dt * 7));
    const p = this.coat.geometry.attributes.position, c = this.CN, r = this.RN, v = V(0, 0, 0), wd = 1 + .16 * grow(this.p.VIT);
    for (let j = 0; j <= r; j++) for (let i = 0; i <= c; i++) { const k = j / r, a = .42 + (i / c) * (Math.PI * 2 - .84), fl = 1 + k * .75 + .05 * Math.sin(a * 7) * k; const sw = Math.sin(t * 1.9 + a * 1.4 - k * 3) * .035 * k + Math.sin(t * 3.7 + a * 3 - k * 5) * .012 * k;
      v.set(Math.sin(a) * .162 * wd * fl, .17 - k * .74, Math.cos(a) * .128 * wd * fl - .012 - sw * 1.5 - k * k * .05).applyQuaternion(Qh).add(hp); v.x += sw * .5 - this.lag.x * k * k * .1; v.z -= this.lag.z * k * k * .1; v.y += Math.min(.3, this.lag.length() * k * k * .05); if (v.y < .02) v.y = .02 + k * .01; p.setXYZ(j * (c + 1) + i, v.x, v.y, v.z); }
    p.needsUpdate = true; this.coat.geometry.computeVertexNormals();
  }
  /* writes a pose into the bones */
  apply(o, t = 0, dt = .016) {
    this.pose = o; if (!this.body) return; const B = this.bones, hp = V(...o.hp), Qh = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.r[0], o.r[1], o.r[2], 'YXZ'));
    const Qs = Qh.clone().multiply(_q.setFromEuler(new THREE.Euler(o.sp[0] * .5, o.sp[1] * .5, 0))), Qc = Qh.clone().multiply(_q.setFromEuler(new THREE.Euler(o.sp[0], o.sp[1], 0)));
    const put = (i, pos, q) => { B[i].position.copy(pos); B[i].quaternion.copy(q); };
    const sp = V(0, .135, 0).applyQuaternion(Qh).add(hp), ch = V(0, .14, 0).applyQuaternion(Qs).add(sp), nk = V(0, .24, -.008).applyQuaternion(Qc).add(ch);
    put(0, hp, Qh); put(1, sp, Qs); put(2, ch, Qc); put(3, nk, Qc.clone().multiply(_q2.setFromEuler(new THREE.Euler(o.hd[0], o.hd[1], 0, 'YXZ'))));
    const arm = (s, i, h) => { const a = V(sh[0] * s, sh[1] - J.chest[1], sh[2]).applyQuaternion(Qc).add(ch), pole = V(o.el[0] * s, o.el[1], o.el[2]); if (!o.head) pole.applyQuaternion(_q.setFromAxisAngle(Y, o.r[1])); else pole.applyQuaternion(Qc);
      const tg = o.head ? V(.1 * s, .4, .02).applyQuaternion(Qc).add(ch) : V(...h), k = ik(a, tg, UA, FA, pole), R = armRest(s), pl = k.p.clone().negate();
      const d1 = k.mid.clone().sub(a).normalize(), d2 = k.end.clone().sub(k.mid).normalize(); put(i, a, frame(d1, pl).multiply(R)); const q2 = frame(d2, pl).multiply(R); put(i + 1, k.mid, q2); put(i + 2, k.end, q2); return k; };
    const kL = arm(1, 4, o.hL), kR = arm(-1, 7, o.hR);
    const leg = (s, i, f, fp) => { const a = V(hipJ[0] * s, hipJ[1] - J.hips[1], 0).applyQuaternion(Qh).add(hp), pole = V(o.kp * s, .0, 1).applyQuaternion(Qh); if (o.head) pole.set(0, 1, .2); if (o.bench) pole.set(0, 1, .6); const k = ik(a, V(...f), TH, SHN, pole);
      put(i, a, frame(k.mid.clone().sub(a).normalize(), k.p).multiply(legR)); put(i + 1, k.mid, frame(k.end.clone().sub(k.mid).normalize(), k.p).multiply(legR)); put(i + 2, k.end, _q.setFromEuler(new THREE.Euler(fp, o.r[1] * .5 + o.kp * s * .7, 0, 'YXZ'))); };
    leg(1, 10, o.fL, o.fp[0]); leg(-1, 13, o.fR, o.fp[1]);
    // things in the hands
    this.blades.forEach((m, i) => { if (!m.visible) return; const b = B[i ? 9 : 6]; m.position.copy(b.position).add(V(S35 * (i ? -1 : 1), -C35, 0).multiplyScalar(.06).applyQuaternion(b.quaternion)); m.quaternion.copy(b.quaternion).multiply(_q.setFromEuler(new THREE.Euler(1.45, 0, 0))); });
    this.bar.visible = o.bar === 1; this.dips.visible = o.bar === 2; this.barbell.visible = o.bell === 2; this.bench.visible = !!o.bench; this.db.forEach((d, i) => { d.visible = o.bell === 1; const b = B[i ? 9 : 6]; d.position.copy(b.position).add(V(S35 * (i ? -1 : 1), -C35, 0).multiplyScalar(.06).applyQuaternion(b.quaternion)); });
    if (this.barbell.visible) { this.barbell.position.copy(B[6].position).add(B[9].position).multiplyScalar(.5); this.barbell.position.y += o.r[0] > .5 || o.hL[1] < 1 ? -.05 : .05; }
    this.tickCoat(t, dt, Qh, hp);
    this.shards.forEach((s, i) => { const n = this.shards.length, a = t * .7 + i / n * 6.283; s.position.set(hp.x + Math.sin(a) * .56, hp.y + .35 + Math.sin(t * 1.3 + i * 2.1) * .16, hp.z + Math.cos(a) * .56); s.rotation.set(.3, a, .2); });
    this.mat.userData.u.uT.value = t; this.au.uT.value = t; this.root.updateMatrixWorld(true);
  }
}
