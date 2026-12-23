// Macan 前葉子板在網站版模型上有皺摺（2026-12-23）：當初壓縮面數壓出來的，反光變清楚後看得到折線
//   把「前門縫以前、中央飾條以外」的車身外殼，換回原始檔（macan-raw.glb）同一塊的細度。兩個檔座標一樣，沿同一個平面切開再接。
//   格柵、車門、輪拱飾條這些不跟外殼相連的零件不動。
// 用法：node macan_fender_v1.mjs <原始.glb> <輸入.glb> <輸出.glb|->
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, compactPrimitive, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
const [RAW, IN, OUT = '-'] = process.argv.slice(2), S = 4.6 / 17.96, O = [-18.20, 1.14, -48.862], CX = 1.46, CZ = .2982, MAT = 'Color1Mtl';   // 世界座標 → 公尺（車頭 x=0、地面附近 y=0、正中間 z=0）
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(IN), raw = await io.read(RAW), buf = doc.getRoot().listBuffers()[0];
const pt = (M, v) => [0, 1, 2].map(r => (M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r] - O[r]) * S), nrm = a => { const l = Math.hypot(...a) || 1; return a.map(k => k / l); }, dir = (M, v) => nrm([0, 1, 2].map(r => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2]));
// 讀出某材質的所有三角形，焊起來後只留「外殼」那一大片（左右兩半在網站版是分開的兩片）
function shell(root) { const V = [], T = [], L = []; for (const n of root.listNodes()) for (const p of n.getMesh() ? n.getMesh().listPrimitives() : []) { if (!p.getMaterial() || p.getMaterial().getName() !== MAT) continue; const M = n.getWorldMatrix(), P = p.getAttribute('POSITION'), N = p.getAttribute('NORMAL'), a = [0, 0, 0], b = [0, 0, 0], o = V.length, I = p.getIndices(), k = L.push({ n, p }) - 1;
    for (let i = 0; i < P.getCount(); i++) { P.getElement(i, a); N.getElement(i, b); V.push({ p: pt(M, a), n: dir(M, b) }); } for (let t = 0; t < I.getCount(); t += 3) T.push({ v: [0, 1, 2].map(q => o + I.getScalar(t + q)), k, t, o }); }
  const id = new Map(), W = V.map(v => { const k = v.p.map(q => Math.round(q * 2000)).join(); if (!id.has(k)) id.set(k, id.size); return id.get(k); }), par = [...id.values()], f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (const { v } of T) { const a = f(W[v[0]]); par[f(W[v[1]])] = a; par[f(W[v[2]])] = a; }
  const c = new Map(); for (const t of T) { t.r = f(W[t.v[0]]); c.set(t.r, (c.get(t.r) || 0) + 1); } const big = new Set([...c].filter(q => q[1] > 4000).map(q => q[0])); console.log('外殼', [...c].filter(q => q[1] > 4000).map(q => q[1]).join(' + '), '面'); return { V, T, L, big }; }
const mix = (a, b, t) => ({ p: a.p.map((k, i) => k + (b.p[i] - k) * t), n: nrm(a.n.map((k, i) => k + (b.n[i] - k) * t)) });
function clip(poly, d) { const out = []; poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], x = d(a), y = d(b); if (x >= 0) out.push(a); if (x * y < 0) out.push(mix(a, b, x / (x - y))); }); return out; }   // d >= 0 的留下
const fan = q => q.length < 3 ? [] : q.slice(2).map((_, i) => [q[0], q[i + 1], q[i + 2]]);
const A = shell(raw.getRoot()), B = shell(doc.getRoot()), add = [], drop = B.L.map(() => new Set()); let nOld = 0;
for (const t of A.T) if (A.big.has(t.r)) for (const sg of [1, -1]) add.push(...fan(clip(clip(t.v.map(i => A.V[i]), v => CX - v.p[0]), v => sg * v.p[2] - CZ)));
const nNew = add.length;
for (const t of B.T) if (B.big.has(t.r)) { const v = t.v.map(i => B.V[i]); if (Math.min(...v.map(q => q.p[0])) >= CX) continue; drop[t.k].add(t.t); nOld++; add.push(...fan(clip(v, q => q.p[0] - CX))); }
console.log('換掉', nOld, '面 → 補上', nNew, '面（切口另補', add.length - nNew, '面）');
if (OUT !== '-') { B.L.forEach(({ p }, k) => { const I = p.getIndices(), keep = []; for (let t = 0; t < I.getCount(); t += 3) if (!drop[k].has(t)) keep.push(I.getScalar(t), I.getScalar(t + 1), I.getScalar(t + 2)); p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(keep)).setBuffer(buf)); });
  const { n, p } = B.L.reduce((a, b) => b.p.getIndices().getCount() > a.p.getIndices().getCount() ? b : a), M = n.getWorldMatrix(), s2 = M[0] ** 2 + M[1] ** 2 + M[2] ** 2, inv = (v, sc) => [0, 1, 2].map(c => (M[c * 4] * v[0] + M[c * 4 + 1] * v[1] + M[c * 4 + 2] * v[2]) / sc);   // 節點只有旋轉和等比縮放
  compactPrimitive(p); const sem = p.listSemantics(), n0 = p.getAttribute('POSITION').getCount(), key = new Map(), Q = [], ix = [];
  for (const t of add) { const w = t.map(v => { const k = v.p.map(q => q.toFixed(5)).join() + '|' + v.n.map(q => q.toFixed(2)).join(); if (!key.has(k)) { key.set(k, Q.length); Q.push(v); } return key.get(k); }); if (w[0] !== w[1] && w[1] !== w[2] && w[0] !== w[2]) ix.push(...w.map(q => q + n0)); }
  for (const s of sem) { const a = p.getAttribute(s), z = a.getElementSize(), F = new Float32Array((n0 + Q.length) * z), e = []; for (let i = 0; i < n0; i++) { a.getElement(i, e); F.set(e.slice(0, z), i * z); }
    Q.forEach((v, i) => { if (s === 'POSITION') F.set(inv(v.p.map((k, d) => k / S + O[d] - M[12 + d]), s2), (n0 + i) * z); else if (s === 'NORMAL') F.set(nrm(inv(v.n, 1)), (n0 + i) * z); }); p.setAttribute(s, doc.createAccessor().setType(a.getType()).setArray(F).setBuffer(buf)); }
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array([...p.getIndices().getArray(), ...ix])).setBuffer(buf)); console.log('欄位', sem.join(), '| 車身', p.getIndices().getCount() / 3, '面');
  for (const { n, p } of B.L) if (!p.getIndices().getCount()) { n.getMesh().removePrimitive(p); }
  await doc.transform(prune({ keepAttributes: true, keepIndices: true, keepLeaves: true }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })); await io.write(OUT, doc); console.log('寫入', OUT); }
