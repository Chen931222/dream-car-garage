// CX-5 的內裝選配零件是拼的：座椅、門板、鞍座跟 Mazda 3 同一套（平移過來），儀表台、方向盤、車頂用自己的（2026-12-24）
// node merge_int_v1.mjs <來源車_int.glb> <輸出_int.glb> <dx,dy,dz 公尺> <自己的.glb>=<零件,…> [<自己的.glb>=<零件,…> …]
//   零件名後面加 + ＝來源車那件也留著、兩邊合在一起；只取／只留儀表台範圍（BOX）內外的面。零件檔都是公尺座標（X 車右、Y 車頭、Z 上），平移就好
import { NodeIO } from '@gltf-transform/core';
import { mergeDocuments, prune } from '@gltf-transform/functions';
const [SRC, OUT, D, ...OWN] = process.argv.slice(2), d = D.split(',').map(Number), io = new NodeIO(), doc = await io.read(SRC), root = doc.getRoot(), sc = root.listScenes()[0], rep = [];
const specs = OWN.map(a => { const i = a.lastIndexOf('='); return [a.slice(0, i), a.slice(i + 1).split(',')]; }), all = specs.flatMap(s => s[1]), whole = all.filter(n => !n.endsWith('+')), mix = all.filter(n => n.endsWith('+')).map(n => n.slice(0, -1));
const BOX = [-.62, .62, .28, 1.0, .86, 1.4];   // 儀表台＋方向盤（CX-5 座標）
function crop(p, inside) { const a = p.getAttribute('POSITION'), ix = p.getIndices(), I = ix ? ix.getArray() : Uint32Array.from({ length: a.getCount() }, (_, i) => i), o = [], e = [];
  for (let i = 0; i < I.length; i += 3) { const c = [0, 0, 0]; for (let k = 0; k < 3; k++) { a.getElement(I[i + k], e); for (let j = 0; j < 3; j++) c[j] += e[j] / 3; } const q = c.every((v, j) => v > BOX[j * 2] && v < BOX[j * 2 + 1]); if (q === inside) o.push(I[i], I[i + 1], I[i + 2]); }
  p.setIndices(doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(o)).setBuffer(root.listBuffers()[0])); return o.length / 3; }
const cut = (n, inside) => { let t = 0; for (const p of n.getMesh().listPrimitives()) { const k = crop(p, inside); t += k; if (!k) { n.getMesh().removePrimitive(p); p.dispose(); } } return t; };
for (const n of sc.listChildren()) { const nm = n.getName(); if (whole.includes(nm)) { n.dispose(); continue; } const seen = new Set();
  for (const p of n.getMesh().listPrimitives()) { const a = p.getAttribute('POSITION'); if (seen.has(a)) continue; seen.add(a); const e = []; for (let i = 0; i < a.getCount(); i++) { a.getElement(i, e); a.setElement(i, e.map((x, k) => x + d[k])); } }
  rep.push(mix.includes(nm) || nm === 'deco' ? nm + ':' + cut(n, false) : nm); }
const mats = new Map(); for (const m of root.listMaterials()) if (!mats.has(m.getName())) mats.set(m.getName(), m);
for (const [file, list] of specs) { const o = await io.read(file), map = mergeDocuments(doc, o), s2 = map.get(o.getRoot().listScenes()[0]), want = new Set(list.map(n => n.replace('+', '')));
  for (const n of s2.listChildren()) { const nm = n.getName(); if (!want.delete(nm)) { n.dispose(); continue; } s2.removeChild(n);
    for (const p of n.getMesh().listPrimitives()) { const m = p.getMaterial(), k = mats.get(m.getName()); if (k) p.setMaterial(k); else mats.set(m.getName(), m); }
    if (mix.includes(nm)) { const t = cut(n, true), to = sc.listChildren().find(x => x.getName() === nm); for (const p of n.getMesh().listPrimitives()) to.getMesh().addPrimitive(p); n.dispose(); rep.push('+' + nm + ':' + t); } else { sc.addChild(n); rep.push('*' + nm); } }
  if (want.size) throw Error(file + ' 沒有 ' + [...want]); s2.dispose(); }
const b0 = root.listBuffers()[0]; for (const b of root.listBuffers().slice(1)) { for (const a of root.listAccessors()) if (a.getBuffer() === b) a.setBuffer(b0); b.dispose(); }
await doc.transform(prune({ keepAttributes: true, keepLeaves: true })); await io.write(OUT, doc); console.log(rep.length, rep.join(' '));
