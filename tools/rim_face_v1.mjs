// 量每顆輪圈「輪輻正面」和「輪輻背面」離外緣平面多深（2026-12-22）。給 garage.html 的 RIM_LIB 用（f、k 兩欄）。
// 為什麼要這支：原本的 d（每段半徑最深的點）會把筒身、輪轂深處、零星的點都算進去，避卡鉗時幾乎每顆都被壓到底。
// 做法：不看面的朝向（有些模型的面是反的）。從正面看過去，把輪圈切成 20 段半徑 × 180 個角度的格子，每格記最靠外的那一點；
//       每段半徑取「有東西的格子」裡第 35 百分位的深度＝輪輻正面（鏤空處後面的東西排在後段，不會被選到）。負值＝凸出外緣平面。
// 用法：node rim_face_v1.mjs ../web-deploy/wheels/<key>.glb [...]   印出 {key, f}
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
import path from 'path';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
for (const file of process.argv.slice(2)) {
  const doc = await io.read(file), node = doc.getRoot().listNodes().find(n => n.getName() === 'rim');
  const tri = [];
  const walk = n => { const M = n.getWorldMatrix(), W = p => [0, 1, 2].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]);
    if (n.getMesh()) for (const p of n.getMesh().listPrimitives()) { const pos = p.getAttribute('POSITION'), idx = p.getIndices(), v = [0, 0, 0], P = [];
      for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); P.push(W(v)); }
      const cnt = idx ? idx.getCount() : pos.getCount();
      for (let i = 0; i < cnt; i += 3) tri.push([0, 1, 2].map(j => P[idx ? idx.getScalar(i + j) : i + j])); }
    n.listChildren().forEach(walk); };
  walk(node);
  let R = 0; for (const t of tri) for (const q of t) R = Math.max(R, Math.hypot(q[1], q[2]));
  const G = Array.from({ length: 20 }, () => new Float32Array(180).fill(Infinity));
  for (const [a, b, c] of tri) { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = Math.max(1, Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...w)) / 0.002));   // 每 2 mm 取一點
    for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const s = i / n, t = j / n, x = a[0] + u[0] * s + w[0] * t, y = a[1] + u[1] * s + w[1] * t, z = a[2] + u[2] * s + w[2] * t;
      const g = G[Math.min(19, Math.floor(Math.hypot(y, z) / R * 20))], th = Math.floor((Math.atan2(z, y) + Math.PI) / (2 * Math.PI) * 180) % 180; if (-x < g[th]) g[th] = -x; } }
  const f = G.map(g => { const a = Array.from(g).filter(Number.isFinite).sort((x, y) => x - y); return a.length < 18 ? null : +a[Math.floor(a.length * 0.35)].toFixed(3); });
  console.log(JSON.stringify({ key: path.basename(file, '.glb'), f }));
}
