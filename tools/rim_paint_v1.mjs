// 輪圈烤漆面獨立成材質（2026-12-24）：有些輪圈的圈面、螺帽、輪胎共用一張深色貼圖，選的顏色乘上去還是黑的，結果只有螺帽變色。
//   把圈面那幾塊切出來，掛上沒有貼圖的材質（名稱 body，garage.html 優先拿它上色），其他照舊。
// 用法：node tools/rim_paint_v1.mjs [key …]　　直接改 web-deploy/wheels/<key>.glb；已經切過的跳過
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { prune, draco, compactPrimitive } from '@gltf-transform/functions'; import { MeshoptDecoder } from 'meshoptimizer'; import draco3d from 'draco3dgltf'; import fs from 'fs'; import { fileURLToPath } from 'url';

/* 把 prim 裡 test(塊) 為真的面切到新材質。塊＝相連的面，給 { n 面數, r0, r1 離輪軸半徑, uv(t) 該面貼圖座標 }；test 可以再回傳逐面函式 */
export function splitPaint(doc, mesh, prim, test, mat, center = null) {
  const P = prim.getAttribute('POSITION'), T = prim.getAttribute('TEXCOORD_0'), I = prim.getIndices().getArray(), id = new Map(), par = [], v = [], of = new Int32Array(P.getCount());
  const lo = P.getMin([]), hi = P.getMax([]), q = Math.max(...hi.map((x, i) => x - lo[i])) / 2e4; const find = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let i = 0; i < of.length; i++) { P.getElement(i, v); const k = v.map(x => Math.round(x / q)).join(); if (!id.has(k)) { id.set(k, par.length); par.push(par.length); } of[i] = id.get(k); }
  for (let t = 0; t < I.length; t += 3) { const a = find(of[I[t]]); par[find(of[I[t + 1]])] = a; par[find(of[I[t + 2]])] = a; }
  const G = new Map(); for (let t = 0; t < I.length; t += 3) { const g = find(of[I[t]]); if (!G.has(g)) G.set(g, []); G.get(g).push(t); }
  const uv = t => { const s = [0, 0], e = []; for (let k = 0; k < 3; k++) { T.getElement(I[t + k], e); s[0] += e[0] / 3; s[1] += e[1] / 3; } return s.map(x => (x % 1 + 1) % 1); };
  const A = [], B = []; for (const L of G.values()) { let r1 = 0, r0 = 9; for (const t of L) for (let k = 0; k < 3; k++) { P.getElement(I[t + k], v); const r = Math.hypot(v[1], v[2]); r1 = Math.max(r1, r); r0 = Math.min(r0, r); } const w = test({ n: L.length, r0, r1 }); for (const t of L) (w && (typeof w !== 'function' || w(uv(t))) ? A : B).push(I[t], I[t + 1], I[t + 2]); }
  if (!A.length || !B.length) { if (A.length) prim.setMaterial(mat); return A.length / 3; }
  const buf = doc.getRoot().listBuffers()[0], ac = a => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(a)).setBuffer(buf), np = prim.clone().setMaterial(mat).setIndices(ac(A)); prim.setIndices(ac(B)); mesh.addPrimitive(np); compactPrimitive(np); compactPrimitive(prim); return A.length / 3;
}
export const paint = (doc, name, rgb, metal, rough) => doc.createMaterial(name).setBaseColorFactor([...rgb, 1]).setMetallicFactor(metal).setRoughnessFactor(rough);

const JOBS = {
  'oem-mustang':   { from: /Wheel1A/, test: g => g.n > 3000,      mat: [[.012, .012, .013], .6, .34] },              // 原廠就是亮黑
  'ar39':          { from: /^ar39$/,  test: g => g.n > 3000,      noAO: true, mat: [[.62, .63, .65], .9, .36] },                 // 原檔的貼圖、陰影圖都有一大塊純黑，暗棚裡看不到形狀：改成銀色。法線也反了四成，另外用 rim_normals_v1.mjs --fix 修
  'spoon-sw388':   { from: /^Spoon$/, test: g => g.n > 3000 && (u => !(u[0] > .73 && u[1] < .27)), mat: [[.014, .014, .015], .35, .42] },   // 中心蓋（SPOON 字樣）留在原材質
  'ssr-longchamp': { from: /^xr4_silver$/, test: g => g.n > 600 && g.n < 2000, mat: [[.8, .8, .8], .98, .38] },     // 只有星形面盤；螺帽、鉚釘、氣嘴、內筒不跟著變
  'gkn-kent':      { rename: /^rim\.001$/ },
};
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await MeshoptDecoder.ready; const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
  for (const key of process.argv.length > 2 ? process.argv.slice(2) : Object.keys(JOBS)) { const f = fileURLToPath(new URL(`../web-deploy/wheels/${key}.glb`, import.meta.url)), J = JOBS[key], doc = await io.read(f), root = doc.getRoot();
    if (root.listMaterials().some(m => m.getName() === 'body')) { console.log(key, '已經切過'); continue; }
    let n = 0; if (J.rename) root.listMaterials().filter(m => J.rename.test(m.getName())).forEach(m => { m.setName('body'); n++; });
    else { const mat = paint(doc, 'body', ...J.mat); for (const me of root.listMeshes()) for (const p of me.listPrimitives()) if (J.from.test(p.getMaterial().getName())) { const o = p.getMaterial(); if (o.getNormalTexture()) mat.setNormalTexture(o.getNormalTexture()).setNormalScale(o.getNormalScale()); if (o.getOcclusionTexture() && !J.noAO) mat.setOcclusionTexture(o.getOcclusionTexture()); n += splitPaint(doc, me, p, J.test, mat); } }   // 凹凸和陰影貼圖要跟著
    await doc.transform(prune({ keepAttributes: true, keepIndices: true, keepLeaves: true }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })); const a = fs.statSync(f).size; await io.write(f, doc); console.log(key, 'body', n, (a / 1024 | 0) + '→' + (fs.statSync(f).size / 1024 | 0) + ' KB'); }
}
