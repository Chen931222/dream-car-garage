// CX-5 換輪圈後原車輪轂蓋住輪輻（2026-12-23）
//   原檔的輪轂、螺帽、碟盤、卡鉗跟輪胎合在同一塊（節點 Index_0_1_BD_WHEEL、材質 Index_0_1），換輪圈時沒人收它。
//   拆成連通的零件後：靠近輪軸的（輪轂蓋、螺帽）和輪圈唇邊的小字搬去新節點 stock_rim_hub，換輪圈時跟原廠輪圈一起藏；
//   碟盤、卡鉗換成材質 brake_disc，跟別台一樣會往車內移；輪胎留在原地。外觀沒有改變。
// 用法：node hub_split_v1.mjs <輸入.glb> <輸出.glb|-> <WHEEL_FIT 的 w（json 檔）>      輸出給 - 只列出零件
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, compactPrimitive, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf'; import fs from 'fs';
const [IN, OUT, FIT] = process.argv.slice(2), F = JSON.parse(fs.readFileSync(FIT, 'utf8'));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(IN), root = doc.getRoot(), buf = root.listBuffers()[0], v = [0, 0, 0];
const W = (M, p) => [0, 1, 2].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]);
const node = root.listNodes().find(n => n.getMesh() && n.getMesh().listPrimitives().some(p => p.getMaterial()?.getName() === 'rim') && n.getMesh().listPrimitives().some(p => p.getMaterial()?.getName() === 'Index_0_1')) || root.listNodes().find(n => n.getName() === 'Index_0_1_BD_WHEEL' && n.getMesh());
const M = node.getWorldMatrix(), prim = node.getMesh().listPrimitives().find(p => p.getMaterial()?.getName() === 'Index_0_1'), pos = prim.getAttribute('POSITION'), idx = prim.getIndices(), n = pos.getCount();
const P = []; for (let i = 0; i < n; i++) { pos.getElement(i, v); P.push(W(M, v)); }
const key = new Map(), weld = new Int32Array(n); P.forEach((w, i) => { const k = w.map(a => Math.round(a / 2e-4)).join(','); if (!key.has(k)) key.set(k, i); weld[i] = key.get(k); });
const par = new Int32Array(n).map((_, i) => i), f = i => { while (par[i] !== i) { par[i] = par[par[i]]; i = par[i]; } return i; };
const T = idx.getCount(), g = t => idx.getScalar(t);
for (let t = 0; t < T; t += 3) { const a = f(weld[g(t)]), b = f(weld[g(t + 1)]); par[b] = a; par[f(weld[g(t + 2)])] = f(a); }
const C = new Map(); for (let t = 0; t < T; t += 3) { const r = f(weld[g(t)]); if (!C.has(r)) C.set(r, []); C.get(r).push(t); }
const rows = [], hub = [], brk = [], keep = [];
for (const ts of C.values()) { let best = null;
  for (const w of F.w) { let rmin = 1e9, rmax = 0, d0 = 1e9, d1 = -1e9; for (const t of ts) for (let k = 0; k < 3; k++) { const p = P[g(t + k)], r = Math.hypot(p[F.up] - w.c[F.up], p[F.ln] - w.c[F.ln]) / w.R / F.k, d = (w.o - p[F.lat]) * w.s / F.k; rmin = Math.min(rmin, r); rmax = Math.max(rmax, r); d0 = Math.min(d0, d); d1 = Math.max(d1, d); } if (d0 > -.1 && d1 < .6 && (!best || rmax < best.rmax)) best = { w: F.w.indexOf(w), rmin, rmax, d0, d1 }; }
  const to = !best || best.rmax > 1.02 ? keep : best.rmax < .35 || best.rmin > .75 ? hub : brk; for (const t of ts) to.push(g(t), g(t + 1), g(t + 2)); if (best) rows.push({ n: ts.length, ...best, to: to === hub ? 'hub' : to === brk ? 'brake' : 'keep' }); }
const S = new Map(); for (const r of rows.filter(r => r.w === 0)) { const k = [r.to, r.rmin.toFixed(2), r.rmax.toFixed(2), r.d0.toFixed(3), r.d1.toFixed(3)].join(' '); S.set(k, (S.get(k) || 0) + r.n); }
console.log([...S].sort((a, b) => b[1] - a[1]).slice(0, 40).map(([k, c]) => k + '  tris ' + c).join('\n')); console.log('三角形 hub', hub.length / 3, 'brake', brk.length / 3, 'keep', keep.length / 3);
if (OUT !== '-') { const A = a => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(a)).setBuffer(buf), mk = (a, name) => { const q = prim.clone().setIndices(A(a)); if (name) q.setMaterial(prim.getMaterial().clone().setName(name)); return q; };
  const nd = doc.createNode('stock_rim_hub').setMesh(doc.createMesh('stock_rim_hub').addPrimitive(mk(hub))).setMatrix(node.getMatrix()); node.getParentNode().addChild(nd);
  const bd = doc.createNode('brake_disc').setMesh(doc.createMesh('brake_disc').addPrimitive(mk(brk, 'brake_disc'))).setMatrix(node.getMatrix()); node.getParentNode().addChild(bd);
  prim.setIndices(A(keep)); for (const m of [nd.getMesh(), bd.getMesh(), node.getMesh()]) m.listPrimitives().forEach(p => compactPrimitive(p));
  await doc.transform(prune({ keepAttributes: true, keepIndices: true, keepLeaves: true }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })); await io.write(OUT, doc); console.log('wrote', OUT); }
