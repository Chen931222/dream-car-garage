// 把整理好座標的輪圈檔（G:\Projects\dream-garage-studio\gallery\prep_wheel_v1.py 的輸出）壓成網站用的輪圈檔，並量出 RIM_LIB 要的數字（2026-12-22）
// 座標已經是：原點＝輪圈外緣平面的中心、+X 往外、公尺、節點名 rim。這支只量、縮貼圖、壓 Draco，不動形狀。
// 用法：node rim_from_glb_v1.mjs <整理好的.glb> <輸出.glb> <key> <名稱>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, prune, dedup, textureCompress } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import fs from 'fs';
const [IN, OUT, KEY, NAME] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(IN), root = doc.getRoot();
const node = root.listNodes().find(n => n.getName() === 'rim');
if (!node || !node.getMesh()) throw new Error('找不到名叫 rim 的節點');
const M = node.getWorldMatrix(), v = [0, 0, 0];
const W = p => [0, 1, 2].map(r => M[r] * p[0] + M[4 + r] * p[1] + M[8 + r] * p[2] + M[12 + r]);
let R = 0, width = 0, tris = 0; const pts = [];
for (const p of node.getMesh().listPrimitives()) { const pos = p.getAttribute('POSITION');
  for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); const q = W(v); pts.push(q); R = Math.max(R, Math.hypot(q[1], q[2])); width = Math.max(width, -q[0]); }
  tris += (p.getIndices() ? p.getIndices().getCount() : pos.getCount()) / 3; }
const depth = new Array(20).fill(0);   // depth[i]：半徑在 i×5%～(i+1)×5% R 之間最深的點（公尺）
for (const q of pts) { const b = Math.min(19, Math.floor(Math.hypot(q[1], q[2]) / R * 20)); depth[b] = Math.max(depth[b], -q[0]); }
const proud = Math.max(...pts.map(q => q[0]));   // 超出外緣平面多少（中心蓋、螺帽）
await doc.transform(dedup(), prune(), textureCompress({ encoder: sharp, resize: process.argv.includes('--tex1k') ? [1024, 1024] : [512, 512], ...(process.argv.includes('--jpeg') ? { targetFormat: 'jpeg', quality: 86 } : {}) }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
await io.write(OUT, doc);
console.log(JSON.stringify({ key: KEY, name: NAME, R: +R.toFixed(4), d: depth.map(x => +x.toFixed(3)), _width: +width.toFixed(4), _proud: +proud.toFixed(4), _tris: tris, _bytes: fs.statSync(OUT).size, _mats: root.listMaterials().map(m => m.getName()) }));
