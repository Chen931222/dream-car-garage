// 改裝零件檔壓縮（2026-12-23）：node pack_opts_v1.mjs <build 資料夾> <輸出資料夾> <ext|int|mats> [車,...]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { draco, weld, dedup } from '@gltf-transform/functions';
import draco3d from 'draco3dgltf';
import fs from 'fs';
const [IN, OUT, KIND, ONLY] = process.argv.slice(2);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'draco3d.decoder': await draco3d.createDecoderModule(), 'draco3d.encoder': await draco3d.createEncoderModule() });
fs.mkdirSync(OUT, { recursive: true });
const cars = ONLY ? ONLY.split(',') : ['w202', 'mx5', 'macan', 'x5', 'q50', 'mazda3', 'mustang', 'gt43', 'cx5'];
for (const c of cars) {
  const src = `${IN}/${c}_${KIND}.glb`; if (!fs.existsSync(src)) { console.log(c, 'missing'); continue; }
  const doc = await io.read(src);
  await doc.transform(dedup(), weld(), draco({ quantizePosition: 14, quantizeNormal: 10, quantizeTexcoord: 12 }));
  const dst = `${OUT}/${c}-${KIND}.glb`; await io.write(dst, doc); console.log(c, KIND, (fs.statSync(src).size / 1024 | 0) + ' KB →', (fs.statSync(dst).size / 1024 | 0) + ' KB');
}
