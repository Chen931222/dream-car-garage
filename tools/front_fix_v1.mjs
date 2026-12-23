// Macan 車頭的攝影機鏡片、引擎蓋盾牌在原模型是死白，正面看是兩顆白點（2026-12-23）
//   只把那兩小塊三角形改用新材質：鏡片 front_lens（深色玻璃）、盾牌 front_crest（金屬灰）。
//   位置照「整台縮成 4.6 m、車頭正中間」判斷，跟首頁轉盤、車款頁照片（car_side_v1.py 的 FRONT_FIX）同一條規則。
// 用法：node front_fix_v1.mjs <輸入.glb> <輸出.glb|->
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, compactPrimitive, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
const [IN, OUT] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(IN), root = doc.getRoot(), buf = root.listBuffers()[0], v = [0, 0, 0];
const W = (M, p) => [0, 1, 2].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]);
const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], L = [];
for (const n of root.listNodes()) { const me = n.getMesh(); if (!me) continue; const M = n.getWorldMatrix(); for (const p of me.listPrimitives()) { const pos = p.getAttribute('POSITION'), P = []; for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); const w = W(M, v); P.push(w); for (let d = 0; d < 3; d++) { mn[d] = Math.min(mn[d], w[d]); mx[d] = Math.max(mx[d], w[d]); } } L.push({ n, me, p, P }); } }
const s = 4.6 / (mx[0] - mn[0]), cx = (mn[0] + mx[0]) / 2, cz = (mn[2] + mx[2]) / 2;       // 車頭朝 -X
const A = a => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(a)).setBuffer(buf);
const mk = (name, col, metal, rough) => doc.createMaterial(name).setBaseColorFactor([...col, 1]).setMetallicFactor(metal).setRoughnessFactor(rough);
let lens = null, crest = null;
for (const { n, me, p, P } of L) { const idx = p.getIndices(); if (!idx) continue; const mat = p.getMaterial(), nm = mat ? mat.getName() : '', a = [], b = [], keep = [];
  for (let t = 0; t < idx.getCount(); t += 3) { const k = [0, 1, 2].map(q => idx.getScalar(t + q)), c = [0, 1, 2].map(d => (P[k[0]][d] + P[k[1]][d] + P[k[2]][d]) / 3), x = (c[0] - cx) * s, z = (c[2] - cz) * s, y = (c[1] - mn[1]) * s; (Math.abs(z) < .07 && x < -2.1 ? (y > .72 ? b : a) : keep).push(...k); }
  if (a.length + b.length) { const f = mat.getBaseColorFactor().map(q => +q.toFixed(2)); console.log(n.getName(), '|', nm, f.join(','), '| 鏡片區', a.length / 3, '盾牌區', b.length / 3, '| 其餘', keep.length / 3);
    if (OUT !== '-' && nm === (process.env.MAT || '')) { lens ||= mk('front_lens', [.012, .013, .015], 0, .08); crest ||= mk('front_crest', [.42, .42, .43], 1, .3);
      for (const [q, m] of [[a, lens], [b, crest]]) if (q.length) { const r = p.clone().setIndices(A(q)).setMaterial(m); me.addPrimitive(r); compactPrimitive(r); } p.setIndices(A(keep)); compactPrimitive(p); } } }
if (OUT !== '-') { await doc.transform(prune({ keepAttributes: true, keepIndices: true, keepLeaves: true }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })); await io.write(OUT, doc); console.log('wrote', OUT); }
