// Inside a scoop of ice cream, thousands of times larger. Ice crystals, air bubbles, drops of fat, and the cold light of a freezer.
import * as T from 'three'
import { builder, S, P, steel, tex, canvas, r0 } from './stage.js'
const N = 1050, SP = [15, 8.5, 13]
const glass = (o = {}) => new T.ShaderMaterial({
  uniforms: { fog: { value: new T.Color('#9fd0e6') }, lit: { value: new T.Color('#ffffff') }, a: { value: new T.Color(o.a ?? '#7fc3ee') }, b: { value: new T.Color(o.b ?? '#f4fcff') }, rim: { value: o.rim ?? 2.4 }, near: { value: 5 }, far: { value: 21 }, facet: { value: o.facet ?? 1 } },
  vertexShader: `varying vec3 n,p,w;varying float d;void main(){vec4 q=vec4(position,1.);mat3 m=mat3(1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix);
#endif
n=normalize(normalMatrix*(m*normal));w=position;vec4 v=modelViewMatrix*q;p=v.xyz;d=-v.z;gl_Position=projectionMatrix*v;}`,
  fragmentShader: `uniform vec3 fog,lit,a,b;uniform float rim,near,far,facet;varying vec3 n,p,w;varying float d;
void main(){vec3 fn=cross(dFdx(p),dFdy(p));float fl=length(fn);vec3 N=normalize(mix(normalize(n),fl>1e-9?fn/fl:normalize(n),facet)),V=normalize(-p);float f=pow(clamp(1.-dot(N,V),.0001,1.),rim);vec3 R=refract(-V,N,.76);float g=.5+.5*R.y,s=pow(clamp(dot(reflect(-normalize(vec3(.45,.8,.5)),N),V),.0001,1.),46.),s2=pow(clamp(dot(reflect(-normalize(vec3(-.6,.3,.5)),N),V),.0001,1.),16.);
float vein=.5+.5*sin(w.x*7.+w.y*5.+sin(w.z*9.)*1.6);vec3 c=mix(a,b,smoothstep(.15,.95,g))*lit;c=mix(c,c*1.18,vein*.35);c=mix(c,vec3(1.)*lit*1.12,f*.85);c+=(s*1.3+s2*.22)*lit;float k=smoothstep(near,far,d);gl_FragColor=vec4(mix(c,fog,k),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}` })
export function scoop() {
  const scene = new T.Scene(), room = new T.Group(), b = builder(room); scene.add(room); const bg = new T.Color('#9fd0e6'); scene.background = bg; scene.fog = new T.Fog(bg, 6, 22)
  const ice = glass({ a: '#5fb0ea', b: '#f2fbff' }), air = glass({ a: '#f6d9e6', b: '#ffffff', rim: 1.5, facet: 0 }), fat = glass({ a: '#f0a93a', b: '#ffe7a0', facet: 0, rim: 3 }), mats = [ice, air, fat]
  // crystal shape: a lumpy block
  const geo = new T.IcosahedronGeometry(1, 2), pa = geo.attributes.position; for (let i = 0; i < pa.count; i++) { const v = new T.Vector3().fromBufferAttribute(pa, i), m = Math.max(Math.abs(v.x), Math.abs(v.y) * 1.12, Math.abs(v.z) * .94), k = .62 + .38 / m * .86; v.multiplyScalar(k * (1 + .05 * Math.sin(v.x * 5 + v.z * 4))); pa.setXYZ(i, v.x * 1.12, v.y * .88, v.z) } geo.computeVertexNormals()
  // bubbles first, then crystals around them
  const bub = []; for (const [x, y, z, r] of [[3.9, .9, -1.4, 1.75], [-1.4, 2.7, -4.6, 1.55], [-5.4, -1.6, -3.2, 1.7], [6.6, -2.6, -5, 1.6], [1.2, -3.0, -1.8, 1.25], [8.4, 2.9, -6.5, 2.0], [-8.2, 2.4, -6, 1.9], [-3.4, 4.6, -8, 1.8], [3.2, 4.3, -7.6, 1.5], [-2.0, -1.0, -9, 1.9], [4.6, -.6, -10, 2.1]]) { const o = b.add(new T.SphereGeometry(r, 48, 32), air, x, y, z, room, false); bub.push([x, y, z, r, o]) }
  const F = 900, fm = new T.InstancedMesh(new T.SphereGeometry(1, 14, 10), fat, F), M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), W = new T.Vector3(); fm.frustumCulled = false; room.add(fm); for (let i = 0; i < F; i++) { const [x, y, z, r] = bub[i % bub.length], t = 6.283 * r0(i), u = 2 * r0(i * 3) - 1, q = Math.sqrt(1 - u * u), s = .045 + .085 * r0(i * 7); V.set(x + r * q * Math.cos(t), y + r * u, z + r * q * Math.sin(t)); M.compose(V, Q, W.set(s, s, s)); fm.setMatrixAt(i, M) }
  const im = new T.InstancedMesh(geo, ice, N); im.frustumCulled = false; room.add(im); const C = []; let seed = 1; while (C.length < N) { seed++; const x = (r0(seed) - .5) * SP[0] * 1.45, y = (r0(seed * 3) - .5) * SP[1] * 1.25, z = 1.2 - r0(seed * 5) * SP[2]; if (Math.hypot(x, y, z - 5.6) < 3.2) continue; if (bub.some(q => Math.hypot(x - q[0], y - q[1], z - q[2]) < q[3] + .22)) continue; E.set(r0(seed * 7) * 6, r0(seed * 9) * 6, r0(seed * 11) * 6); C.push({ x, y, z, q: new T.Quaternion().setFromEuler(E), r: (C.length + .5) / N, s: 0, v: .75 + .5 * r0(seed * 13), sp: r0(seed * 17) * 6 }) }
  // thermometer probe and a ruler
  const pr = new T.Group(); pr.position.set(.95, -1.22, 1.35); pr.rotation.z = .1; pr.rotation.y = -.25; room.add(pr); b.bar(.13, 5.4, steel('#dfe4e8'), 3.0, 0, 0, 'x', pr, 28); b.add(new T.SphereGeometry(.13, 24, 16), steel('#dfe4e8'), .3, 0, 0, pr, false); b.box(1.62, .78, .2, P('#3a2f63', { roughness: .3 }), 2.35, .42, 0, pr, .1); const tag = b.sheet(1.44, .6, 432, 180, 2.35, .42, .112, 0, pr, 1.25)
  const ru = new T.Group(); ru.position.set(-.75, -.98, 2.0); room.add(ru); const wh = new T.MeshBasicMaterial({ color: '#ffffff' }), U = 50 / 60; b.box(U, .022, .022, wh, 0, 0, 0, ru); for (const x of [-U / 2, U / 2]) b.box(.022, .13, .022, wh, x, 0, 0, ru); const rl = b.sheet(1.1, .24, 330, 72, 0, -.2, 0, 0, ru, 1.1); rl.o.material.transparent = true; rl.g.fillStyle = '#fff'; rl.g.textAlign = 'center'; rl.g.font = '600 46px Head'; rl.g.fillText('0.05 mm', 165, 38); rl.up()
  scene.add(new T.HemisphereLight('#ffffff', '#b7a8d8', 1.6)); const sun = b.spot('#ffffff', 120, [4, 7, 8], [0, 0, 0], .8, .8, 0, room, 1.4, 30)
  // colour by temperature: deep cold blue, freezer blue, warm peach
  const ramp = [[-26, '#5d86d6', '#dfe9ff'], [-19, '#8cc3ea', '#ffffff'], [-14, '#c9c3ea', '#fff4fb'], [-7, '#f7b79a', '#ffe9d2']].map(q => [q[0], new T.Color(q[1]), new T.Color(q[2])]), tone = (x, i, out) => { let k = 0; while (k < ramp.length - 2 && x > ramp[k + 1][0]) k++; const a = Math.max(0, Math.min(1, (x - ramp[k][0]) / (ramp[k + 1][0] - ramp[k][0]))); return out.copy(ramp[k][i]).lerp(ramp[k + 1][i], a) }
  let L = 25, tL = 25, tp = -25, tT = -25, last = '', rate = 1.6; const lit = new T.Color(), paint = () => { tone(tp, 1, bg); tone(tp, 2, lit); mats.forEach(m => { m.uniforms.fog.value.copy(bg); m.uniforms.lit.value.copy(lit) }); scene.fog.color.copy(bg); const s = `${tp < 0 ? '−' : ''}${Math.abs(tp).toFixed(0)} °C`; if (s !== last) { last = s; const g = tag.g; g.fillStyle = '#17122e'; g.fillRect(0, 0, 432, 180); g.fillStyle = tp > -11 ? '#ff9a7a' : '#9fe3ff'; g.textAlign = 'center'; g.font = '600 118px Head'; g.fillText(s, 216, 98); tag.up() } }
  const lay = n => { const keep = (25 / L) ** 3 * .95 + .05; for (let i = 0; i < N; i++) { const c = C[i], z = (keep - c.r) / (.12 * keep), a = Math.max(0, Math.min(1, z)), s = L / 60 * .5 * c.v * (.45 + .55 * Math.sqrt(1 - c.r / Math.max(keep, c.r + 1e-6) * .7)) * 1.42 * a; W.set(s, s, s); V.set(c.x + .05 * Math.sin(n / 2600 + c.sp), c.y + .07 * Math.sin(n / 2100 + c.sp * 2), c.z); im.setMatrixAt(i, M.compose(V, c.q, W)) } im.instanceMatrix.needsUpdate = true }
  paint(); lay(0)
  return { scene, room, live: false, get size() { return L }, set(s) { pr.visible = s.probe !== 0; if (s.size !== undefined) tL = s.size; if (s.temp !== undefined) tT = s.temp; rate = s.rate ?? 1.6; if (s.now) { L = tL; tp = tT; paint(); lay(0) } }, frame(n, dt, calm) { const k = calm ? 1 : Math.min(1, dt * rate); L += (tL - L) * k; tp += (tT - tp) * Math.min(1, k * 2); paint(); lay(n); bub.forEach((q, i) => q[4].position.y = q[1] + .04 * Math.sin(n / 1900 + i)); room.rotation.y = .035 * Math.sin(n / 7000); room.rotation.x = .015 * Math.sin(n / 5200) } }
}
