// 盤點一台車模的零件（2026-12-23）：每個 primitive 的材質、三角形數、位置範圍（公尺，車身座標），給「哪個部位能換」判斷用。
// 用法：node part_inventory_v1.mjs <glb> <模型單位縮放（CARS.scale，沒寫是 1）>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import draco3d from 'draco3dgltf';
const [IN, SCALE = '1'] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule() });
const doc = await io.read(IN), root = doc.getRoot(), v = [0, 0, 0], rows = [];
for (const n of root.listNodes()) { const m = n.getMesh(); if (!m) continue; const M = n.getWorldMatrix();
  for (const p of m.listPrimitives()) { const pos = p.getAttribute('POSITION'), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); for (let r = 0; r < 3; r++) { const q = (M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r]) * +SCALE; mn[r] = Math.min(mn[r], q); mx[r] = Math.max(mx[r], q); } }
    const mat = p.getMaterial(); rows.push({ mat: mat ? mat.getName() : '-', tris: Math.round((p.getIndices() ? p.getIndices().getCount() : pos.getCount()) / 3), mn, mx, tex: mat && mat.getBaseColorTexture() ? 'T' : '', alpha: mat ? mat.getAlphaMode()[0] : '', node: n.getName() }); } }
const by = {}; for (const r of rows) { const b = by[r.mat] = by[r.mat] || { mat: r.mat, tris: 0, prims: 0, mn: [1e9, 1e9, 1e9], mx: [-1e9, -1e9, -1e9], tex: r.tex, alpha: r.alpha }; b.tris += r.tris; b.prims++; for (let i = 0; i < 3; i++) { b.mn[i] = Math.min(b.mn[i], r.mn[i]); b.mx[i] = Math.max(b.mx[i], r.mx[i]); } }
const f = a => a.map(x => x.toFixed(2)).join(',');
for (const b of Object.values(by).sort((a, b) => b.tris - a.tris)) console.log(`${b.mat.padEnd(52).slice(0, 52)} ${String(b.tris).padStart(7)} x${String(b.prims).padStart(3)} ${b.tex.padEnd(1)}${b.alpha} [${f(b.mn)}]..[${f(b.mx)}]`);
