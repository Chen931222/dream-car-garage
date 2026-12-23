// 重算壞掉的法線（2026-12-23）：有些模型零件的法線跟面對不上，打光會出現放射狀陰影、對角兩顆輪胎一黑一灰（W202 的輪圈和輪胎）
//   不給輸出檔＝只掃描：列出「法線跟面夾角超過 60 度」的角佔多少；給輸出檔＝把比例超過門檻的零件重算（相鄰面夾角 40 度內才平滑，稜線保持銳利）。
// 用法：node fix_normals_v1.mjs <輸入.glb> [輸出.glb] [門檻 0.2] [只處理名稱符合的零件：正規式，比對「節點 材質」]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
const [IN, OUT, TH = '.2', RE = '.'] = process.argv.slice(2), only = new RegExp(RE, 'i'), COS = Math.cos(40 * Math.PI / 180);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(IN), root = doc.getRoot(), buf = root.listBuffers()[0]; let done = 0; const seen = new Set();
for (const node of root.listNodes()) for (const p of node.getMesh() ? node.getMesh().listPrimitives() : []) { if (seen.has(p)) continue; seen.add(p); const aP = p.getAttribute('POSITION'), aN = p.getAttribute('NORMAL'), I = p.getIndices(); if (!aP || !aN || !I || p.getMode() !== 4) continue;
  const V = aP.getCount(), n = I.getCount() / 3, P = new Float64Array(V * 3), N = new Float64Array(V * 3), e = []; for (let i = 0; i < V; i++) { aP.getElement(i, e); P.set(e, i * 3); aN.getElement(i, e); N.set(e, i * 3); }
  const F = new Float64Array(n * 3), A = new Float64Array(n), ix = I.getArray(); let bad = 0, all = 0;
  for (let t = 0; t < n; t++) { const [a, b, c] = [ix[t * 3] * 3, ix[t * 3 + 1] * 3, ix[t * 3 + 2] * 3], u = [0, 1, 2].map(d => P[b + d] - P[a + d]), v = [0, 1, 2].map(d => P[c + d] - P[a + d]), f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...f); if (!l) continue; A[t] = l; F.set(f.map(k => k / l), t * 3);
    for (const q of [a, b, c]) { all += l; if (Math.abs(N[q] * F[t * 3] + N[q + 1] * F[t * 3 + 1] + N[q + 2] * F[t * 3 + 2]) < .5) bad += l; } }
  const mat = p.getMaterial(), nm = node.getName() + ' ' + (mat ? mat.getName() : ''), r = all ? bad / all : 0; if (r < +TH || !only.test(nm) || n < 60) continue;
  console.log((r * 100).toFixed(0).padStart(3) + '%', String(n).padStart(6), '面', nm); if (!OUT) continue;
  // 焊起同位置的點，再照夾角決定哪些面一起平滑；兩面朝向相反的（捲反的面）先轉成同一邊
  const mn = [1e99, 1e99, 1e99], mx = [-1e99, -1e99, -1e99]; for (let i = 0; i < V * 3; i++) { mn[i % 3] = Math.min(mn[i % 3], P[i]); mx[i % 3] = Math.max(mx[i % 3], P[i]); } const q = Math.max(...mx.map((k, d) => k - mn[d])) / 60000, id = new Map(), W = new Uint32Array(V), adj = [];
  for (let i = 0; i < V; i++) { const k = [0, 1, 2].map(d => Math.round(P[i * 3 + d] / q)).join(); let v = id.get(k); if (v === undefined) { v = id.size; id.set(k, v); adj.push([]); } W[i] = v; }
  for (let t = 0; t < n; t++) if (A[t]) for (let k = 0; k < 3; k++) adj[W[ix[t * 3 + k]]].push(t);
  const sem = p.listSemantics(), key = new Map(), src = [], nor = [], out = [];
  for (let t = 0; t < n; t++) { if (!A[t]) continue; for (let k = 0; k < 3; k++) { const i = ix[t * 3 + k], s = [0, 0, 0]; for (const o of adj[W[i]]) { const d = F[o * 3] * F[t * 3] + F[o * 3 + 1] * F[t * 3 + 1] + F[o * 3 + 2] * F[t * 3 + 2]; if (Math.abs(d) >= COS) for (let c = 0; c < 3; c++) s[c] += Math.sign(d) * F[o * 3 + c] * A[o]; } const l = Math.hypot(...s) || 1, m = s.map(c => c / l), h = i + '|' + m.map(c => c.toFixed(2)).join(); if (!key.has(h)) { key.set(h, src.length); src.push(i); nor.push(...m); } out.push(key.get(h)); } }
  for (const s of sem) { const a = p.getAttribute(s), z = a.getElementSize(), B = new Float32Array(src.length * z); src.forEach((i, j) => { if (s === 'NORMAL') B.set(nor.slice(j * 3, j * 3 + 3), j * 3); else { a.getElement(i, e); B.set(e.slice(0, z), j * z); } }); p.setAttribute(s, doc.createAccessor().setType(a.getType()).setArray(B).setBuffer(buf)); }
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(out)).setBuffer(buf)); done++; }
if (OUT && done) { await doc.transform(prune({ keepAttributes: true, keepIndices: true, keepLeaves: true }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 })); await io.write(OUT, doc); console.log('重算', done, '個零件 →', OUT); }
