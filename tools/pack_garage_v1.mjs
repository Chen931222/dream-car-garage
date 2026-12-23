// 車庫場景打包（2026-12-23）：node pack_garage_v1.mjs <garage/out> <輸出資料夾> [atlas 寬]
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, KHRMaterialsUnlit } from '@gltf-transform/extensions'; import { draco, weld, prune } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf'; import sharp from 'sharp'; import fs from 'fs';
const [IN, OUT, AW = '4096'] = process.argv.slice(2), K = JSON.parse(fs.readFileSync(IN + '/k.json')); fs.mkdirSync(OUT, { recursive: true });
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
for (const [tag, w] of [['', +AW], ['-m', 2048]]) {   // -m：手機版，貼圖減半
  const doc = await io.read(IN + '/garage_raw.glb'), root = doc.getRoot(), un = doc.createExtension(KHRMaterialsUnlit);
  for (const m of root.listMaterials()) { m.setExtension('KHR_materials_unlit', un.createUnlit()).setDoubleSided(false).setBaseColorFactor([1, 1, 1, 1]);
    const n = { garage_bake: 'atlas', garage_floor: 'floor' }[m.getName()]; if (!n) continue; m.setExtras({ k: K[n] });
    const buf = await sharp(IN + '/' + n + '.png').resize(n === 'atlas' ? w : tag ? 1024 : 2048).webp({ quality: n === 'atlas' ? 88 : 80, smartSubsample: true }).toBuffer(); m.setBaseColorTexture(doc.createTexture(n).setImage(buf).setMimeType('image/webp')); console.log(tag, n, (buf.length / 1024 | 0) + ' KB'); }
  await doc.transform(prune({ keepLeaves: true, keepExtras: true }), weld(), draco({ quantizePosition: 14, quantizeTexcoord: 14 })); const f = `${OUT}/garage${tag}.glb`; await io.write(f, doc); console.log(f, (fs.statSync(f).size / 1024 | 0) + ' KB');
}
