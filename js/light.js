/* The training hall: one hard light from the upper left, two coloured edges from behind, a dark floor. */
import * as THREE from './lib/three.module.js';
export function setup(r, scene) {
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.12; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const e = new THREE.Scene(); const pan = (w, h, x, y, z, c, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 1, 0); e.add(m); };
  e.add(new THREE.Mesh(new THREE.SphereGeometry(20, 16, 10), new THREE.MeshBasicMaterial({ color: '#0b111d', side: 1 })));
  pan(5, 3, -5, 7, 4, '#dfeaff', 9); pan(1.2, 7, 7, 3, 1, '#9fc4ff', 5); pan(1.2, 7, -7, 3, -3, '#9fc4ff', 4); pan(8, 1.4, 0, 5, -8, '#c9dcff', 3);
  const pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(e, .02).texture; pm.dispose(); scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight('#fff3e2', 3.1); key.position.set(-2.6, 4.6, 3.4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.0006; key.shadow.normalBias = .02; Object.assign(key.shadow.camera, { left: -2.6, right: 2.6, top: 3, bottom: -2.2, near: .5, far: 12 }); scene.add(key, key.target);
  const a = new THREE.DirectionalLight('#79d0ff', 2.6), b = new THREE.DirectionalLight('#79d0ff', 1.8); a.position.set(3.2, 2.4, -3.4); b.position.set(-3.4, 1.6, -3); scene.add(a, b);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(5.5, 48), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.lights, { uC: { value: new THREE.Color('#79d0ff') }, uP: { value: .3 } }]), lights: true,
    vertexShader: `#include <common>\n#include <shadowmap_pars_vertex>\n varying vec3 vW; void main(){ vec3 transformedNormal=normalMatrix*normal; vec4 worldPosition=modelMatrix*vec4(position,1.); vW=worldPosition.xyz;\n#include <shadowmap_vertex>\n gl_Position=projectionMatrix*viewMatrix*worldPosition; }`,
    fragmentShader: `#include <common>\n#include <packing>\n#include <lights_pars_begin>\n#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>\n varying vec3 vW; uniform vec3 uC; uniform float uP;
      float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      void main(){ float r=length(vW.xz); vec2 g=abs(fract(vW.xz*.72+.5)-.5); float j=smoothstep(.485,.497,max(g.x,g.y)); float w=n2(vW.xz*5.)*.5+n2(vW.xz*17.)*.3+n2(vW.xz*60.)*.2;
        vec3 c=vec3(.052,.06,.078)*(.55+w*.9); c*=1.-.6*j; float s=getShadowMask(); c*=mix(.22,1.,s); c*=1.5*exp(-r*r*.13); c+=uC*uP*.16*exp(-r*r*1.1);
        gl_FragColor=vec4(c,exp(-r*r*.16)*.96);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` }));
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; fl.renderOrder = -1; scene.add(fl);
  return { key, a, b, floor: fl, colour(c, p = .3) { a.color.set(c); b.color.set(c); fl.material.uniforms.uC.value.set(c); fl.material.uniforms.uP.value = p; } };
}
