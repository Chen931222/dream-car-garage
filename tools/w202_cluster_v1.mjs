// W202 的儀表板歸位（2026-12-23）：原模型把錶板放在方向盤後面、低了 16 公分，儀表罩裡面反而是空的。縮成 0.70 倍放進儀表罩的凹槽。
// 用法：node w202_cluster_v1.mjs <輸入.glb> <輸出.glb>
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { draco } from '@gltf-transform/functions'; import draco3d from 'draco3dgltf'; import fs from 'fs';
const [IN, OUT] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const F = JSON.parse(/var OPT_FIT = (\{.*?\});/.exec(fs.readFileSync(new URL('../web-deploy/opts.js', import.meta.url), 'utf8'))[1]).w202, s2 = F[0]**2 + F[1]**2 + F[2]**2;
const canon = p => { const d = [p[0]-F[12], p[1]-F[13], p[2]-F[14]]; return [0,1,2].map(k => (F[4*k]*d[0] + F[4*k+1]*d[1] + F[4*k+2]*d[2])/s2); }, world = c => [0,1,2].map(r => F[r]*c[0] + F[4+r]*c[1] + F[8+r]*c[2] + F[12+r]);
const mul = (m, p) => [0,1,2].map(i => m[i]*p[0] + m[4+i]*p[1] + m[8+i]*p[2] + m[12+i]);
const inv = m => { const A = [[m[0],m[4],m[8]],[m[1],m[5],m[9]],[m[2],m[6],m[10]]], c = (i, j) => { const r = [0,1,2].filter(x => x !== i), s = [0,1,2].filter(x => x !== j); return ((i+j)%2 ? -1 : 1)*(A[r[0]][s[0]]*A[r[1]][s[1]] - A[r[0]][s[1]]*A[r[1]][s[0]]); }, D = A[0][0]*c(0,0) + A[0][1]*c(0,1) + A[0][2]*c(0,2); return p => { const d = [p[0]-m[12], p[1]-m[13], p[2]-m[14]]; return [0,1,2].map(i => (c(0,i)*d[0] + c(1,i)*d[1] + c(2,i)*d[2])/D); }; };
const doc = await io.read(IN), root = doc.getRoot(), buf = root.listBuffers()[0]; let n = 0;
for(const node of root.listNodes()){ const mesh = node.getMesh(); if(!mesh) continue; const M = node.getWorldMatrix(), I = inv(M);
  for(const p of mesh.listPrimitives()){ if(p.getMaterial()?.getName() !== 'interior_gauges') continue; const pos = p.getAttribute('POSITION'), P = [], v = [0,0,0]; for(let i = 0; i < pos.getCount(); i++){ pos.getElement(i, v); P.push(canon(mul(M, v))); }
    const mn = [0,1,2].map(k => Math.min(...P.map(q => q[k]))), mx = [0,1,2].map(k => Math.max(...P.map(q => q[k]))), C = mn.map((a, k) => (a + mx[k])/2); console.log('原位', mn.map(x => x.toFixed(3)), mx.map(x => x.toFixed(3))); if(C[2] > .9){ console.log('已經歸位過'); process.exit(0); }
    const arr = new Float32Array(P.length*3); P.forEach((q, i) => arr.set(I(world([-.360 + (q[0]-C[0])*.70, .5365 + (q[1]-C[1])*.70, .954 + (q[2]-C[2])*.70])), i*3)); p.setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(arr).setBuffer(buf)); n++; } }
if(!n) throw new Error('no gauges'); await doc.transform(draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })); await io.write(OUT, doc); console.log('W202 儀表板歸位', n);
