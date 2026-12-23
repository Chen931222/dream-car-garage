// 把車模裡現成的零件切成獨立材質（2026-12-23）：座椅、方向盤握把、儀表板、門板、車尾標誌、尾管、MX-5 軟頂。
// 分區在 G:\Projects\dream-garage-studio\options\zones.py 決定（輸出每個三角形的中心點），這支只負責對回 GLB 切開。
// 新材質叫 iv_<區>|<原材質名> 或 rear_badge|…：原廠外觀不變，garage.html 用原材質名比對時會先去掉前綴。
// 量測檔是 Blender 在第 1 格讀的，會升降的車身比原位低 1.67 mm（40 mm／24 格），所以對不到時往下移再找一次。
// 用法：node iv_split_v1.mjs <輸入.glb> <輸出.glb> <車代號> <zones.py 的 maps 資料夾>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, compactPrimitive, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import fs from 'fs';
const [IN, OUT, CAR, MAPS] = process.argv.slice(2);
const FIT = JSON.parse(/var OPT_FIT = (\{.*?\});/.exec(fs.readFileSync(new URL('../web-deploy/opts.js', import.meta.url), 'utf8'))[1])[CAR];
// 反矩陣（旋轉＋等比縮放）：模型座標 → 公尺座標
const s2 = FIT[0] ** 2 + FIT[1] ** 2 + FIT[2] ** 2, canon = p => { const d = [p[0] - FIT[12], p[1] - FIT[13], p[2] - FIT[14]]; return [0, 1, 2].map(k => (FIT[4 * k] * d[0] + FIT[4 * k + 1] * d[1] + FIT[4 * k + 2] * d[2]) / s2); };
const info = JSON.parse(fs.readFileSync(`${MAPS}/${CAR}_z.json`)), f32 = b => new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), i32 = b => new Int32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
const C = f32(fs.readFileSync(`${MAPS}/${CAR}_zc.bin`)), I = i32(fs.readFileSync(`${MAPS}/${CAR}_zi.bin`)), Q = 0.0008, grid = new Map(), used = new Uint8Array(I.length / 2);
for (let i = 0; i < I.length / 2; i++) { const k = [0, 1, 2].map(d => Math.round(C[3 * i + d] / Q)).join(','); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
function find(p, mat) { const b = p.map(a => Math.round(a / Q)); let best = -1, bd = Q * Q;
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) for (const i of grid.get(`${b[0] + x},${b[1] + y},${b[2] + z}`) || []) { if (info.mats[I[2 * i]] !== mat) continue; const d = (C[3 * i] - p[0]) ** 2 + (C[3 * i + 1] - p[1]) ** 2 + (C[3 * i + 2] - p[2]) ** 2; if (d < bd) { bd = d; best = i; } }
  return best; }
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
const doc = await io.read(IN), root = doc.getRoot(), buf = root.listBuffers()[0], v = [0, 0, 0], newM = {}, rep = {}; let hit = 0;
const LOOK = { iv_trim: [[.40, .41, .43, 1], .85, .36], iv_shade: [[.022, .022, .024, 1], 0, .85], iv_disc: [[.16, .16, .17, 1], .9, .42], iv_screen: [[.008, .009, .011, 1], .1, .16] };   // Macan：車內一片死白的零件改成霧銀、深灰
for (const n of root.listNodes()) { const me = n.getMesh(); if (!me) continue; const M = n.getWorldMatrix();
  for (const prim of me.listPrimitives().slice()) { const src = prim.getMaterial(), nm = src ? src.getName() : ''; if (!info.mats.includes(nm) || prim.getMode() !== 4) continue;
    const pos = prim.getAttribute('POSITION'), idx = prim.getIndices(), cnt = idx ? idx.getCount() : pos.getCount(), g = i => idx ? idx.getScalar(i) : i, wp = new Float64Array(pos.getCount() * 3);
    for (let i = 0; i < pos.getCount(); i++) { pos.getElement(i, v); const w = canon([0, 1, 2].map(r => M[r] * v[0] + M[4 + r] * v[1] + M[8 + r] * v[2] + M[12 + r])); wp.set(w, 3 * i); }
    // 有些區的邊界要切直：三角形跨過平面就切開，界內歸 zi、界外歸 zo
    const extra = [], ek = new Map(), W3 = i => i < pos.getCount() ? [wp[3 * i], wp[3 * i + 1], wp[3 * i + 2]] : extra[i - pos.getCount()][3];
    const mid = (i, j, di, dj, pl) => { const k = i < j ? `${i},${j},${pl}` : `${j},${i},${pl}`; if (ek.has(k)) return ek.get(k); const f = di / (di - dj), A = W3(i), B = W3(j), id = pos.getCount() + extra.length; extra.push([i, j, f, A.map((x, d) => x + (B[d] - x) * f)]); ek.set(k, id); return id; };
    const fan = (P, z, by) => { for (let i = 1; i + 1 < P.length; i++) (by[z] = by[z] || []).push(P[0], P[i], P[i + 1]); };
    // 區名寫成「區:界外歸誰」，可以一層包一層（iv_cons:iv_dash:）；# 後面是同一區的另一組平面
    const put = (P, z, by) => { if (P.length < 3) return; const k = z.indexOf(':'); if (k < 0) return fan(P, z, by); const zi = z.slice(0, k), zo = z.slice(k + 1); (info.cut[zi] || []).forEach((pl, n) => { if (P.length < 3) return; const d = P.map(i => { const w = W3(i); return pl[0] * w[0] + pl[1] * w[1] + pl[2] * w[2] + pl[3]; }), I2 = [], O2 = []; for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; (d[i] <= 0 ? I2 : O2).push(P[i]); if (d[i] <= 0 !== d[j] <= 0) { const m = mid(P[i], P[j], d[i], d[j], pl.join()); I2.push(m); O2.push(m); } } put(O2, zo, by); P = I2; }); if (P.length > 2) fan(P, zi.split('#')[0], by); };
    const by = {}; for (let t = 0; t < cnt; t += 3) { const a = g(t), b = g(t + 1), c = g(t + 2), p = [0, 1, 2].map(k => (wp[3 * a + k] + wp[3 * b + k] + wp[3 * c + k]) / 3), i0 = find(p, nm), i = i0 >= 0 ? i0 : find([p[0], p[1], p[2] - 0.0016667], nm), z = i < 0 ? '' : info.zones[I[2 * i + 1]]; if (i >= 0) { used[i] = 1; hit++; }
      put([a, b, c], z, by); }
    if (extra.length) { const n0 = pos.getCount(), tmp = []; for (const s of prim.listSemantics()) { const ac = prim.getAttribute(s), k = ac.getElementSize(), old = ac.getArray(), arr = new old.constructor((n0 + extra.length) * k); arr.set(old); const na = ac.clone().setArray(arr), A = [], B = []; extra.forEach(([i, j, f], q) => { na.getElement(i, A); na.getElement(j, B); na.setElement(n0 + q, A.slice(0, k).map((x, d) => x + (B[d] - x) * f)); }); tmp.push([s, na]); } for (const [s, na] of tmp) prim.setAttribute(s, na); }
    const zs = Object.keys(by).filter(z => z); if (!zs.length) continue;
    for (const z of zs) { const key = z === 'iv_screen' ? z : z + '|' + nm;   // 螢幕不帶原材質名，內裝色才不會染到它
      if (!newM[key]) { newM[key] = src.clone().setName(key); if (LOOK[z]) newM[key].setBaseColorFactor(LOOK[z][0]).setMetallicFactor(LOOK[z][1]).setRoughnessFactor(LOOK[z][2]); } const q = prim.clone().setMaterial(newM[key]); q.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(by[z])).setBuffer(buf)); me.addPrimitive(q); compactPrimitive(q); rep[z] = (rep[z] || 0) + by[z].length / 3; }
    if (by['']) { prim.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(by[''])).setBuffer(buf)); compactPrimitive(prim); } else { me.removePrimitive(prim); prim.dispose(); }
  } }
// Mustang 的車漆貼圖整片是藍的，選什麼車色都會被乘上藍；把那塊藍改成白，選的顏色才會準（原本的藍改由 garage.html 的 realColor 給）
if (CAR === 'mustang') { const sharp = (await import('sharp')).default, t = root.listMaterials().find(m => /PaintA_Material$/.test(m.getName())).getBaseColorTexture(), { data, info: im } = await sharp(t.getImage()).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); let n = 0;
  for (let i = 0; i < data.length; i += 4) if (Math.abs(data[i] - 90) < 26 && Math.abs(data[i + 1] - 131) < 26 && Math.abs(data[i + 2] - 171) < 26) { data[i] = data[i + 1] = data[i + 2] = 255; n++; }
  t.setImage(new Uint8Array(await sharp(data, { raw: { width: im.width, height: im.height, channels: 4 } }).webp({ lossless: true }).toBuffer())); console.log('  車漆貼圖改白', n, '/', data.length / 4); }
let miss = 0; for (const u of used) if (!u) miss++;
await doc.transform(prune({ keepAttributes: true, keepIndices: true, keepLeaves: true }), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
await io.write(OUT, doc); console.log(CAR, JSON.stringify(rep), 'unmatched', miss, '/', used.length, (fs.statSync(IN).size / 1024 | 0) + '→' + (fs.statSync(OUT).size / 1024 | 0) + ' KB');
